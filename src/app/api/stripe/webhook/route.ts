import { NextResponse } from 'next/server'
import type Stripe from 'stripe'

import { findPlanId, idOf, syncSubscription, updateCheckoutRequest } from '@/lib/billing'
import { getPayloadClient } from '@/lib/payload'
import { salesforceConfigured } from '@/lib/salesforce'
import { sendFirstBuy, sendPayment, sendSubscriptionChange } from '@/lib/salesforce-events'
import { planAndSubscriptionMetadata, withPlanAndSubscription } from '@/lib/salesforce-metadata'
import { getStripe } from '@/lib/stripe'

/** Subscriptions retrieved for Salesforce: the invoice, and the amount in the subscription's currency. */
const salesforceExpand = ['latest_invoice', 'items.data.price.currency_options']

/** The Stripe event JSON with the plan and subscription details Salesforce reads, as they are now. */
async function forSalesforce(
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  body: string,
  subscription: Stripe.Subscription,
) {
  const planId = await findPlanId(payload, subscription)
  const plan = planId
    ? await payload.findByID({ collection: 'plans', id: planId, depth: 0, disableErrors: true })
    : null
  return withPlanAndSubscription(body, planAndSubscriptionMetadata(subscription, plan))
}

/**
 * The customer's email, which Salesforce finds the organisation by: the Payload customer (just
 * synced), else Stripe's customer.
 */
async function customerEmail(
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  subscription: Stripe.Subscription,
) {
  const customerId = idOf(subscription.customer)
  if (!customerId) return ''
  const { docs } = await payload.find({
    collection: 'customers',
    where: { stripeCustomerId: { equals: customerId } },
    limit: 1,
    depth: 0,
  })
  const saved = docs[0]?.email
  if (saved && !saved.endsWith('@unknown.invalid')) return saved
  const customer = await getStripe().customers.retrieve(customerId)
  return customer.deleted ? '' : (customer.email ?? '')
}

/**
 * Stripe webhook: keeps the Payload `customers` collection in sync with subscriptions, and records
 * each checkout's outcome (completed, processing, failed, expired) on its `checkout-requests` entry.
 * Salesforce then gets three events (`lib/salesforce-events.ts`, each once, logged in
 * Billing → Salesforce log): the first buy, each renewal payment, and each subscription change.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers.get('stripe-signature')
  if (!secret || !signature) {
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 400 })
  }

  const stripe = getStripe()
  let event: Stripe.Event
  // Signature verification needs the exact raw body (also the base of what Salesforce receives).
  const body = await request.text()
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const payload = await getPayloadClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
      case 'checkout.session.async_payment_failed': {
        // Access is driven by the subscription status we store, not by payment_status here:
        // a trial or a delayed payment method can complete checkout before money moves.
        const session = event.data.object
        const subscriptionId = idOf(session.subscription)
        const customerId = idOf(session.customer)
        const requestId = session.metadata?.checkoutRequestId ?? session.client_reference_id

        // Record the outcome against the pre-checkout form submission.
        await updateCheckoutRequest(
          payload,
          requestId,
          event.type === 'checkout.session.async_payment_failed'
            ? 'failed'
            : session.payment_status === 'unpaid'
              ? 'processing'
              : 'completed',
          {
            sessionId: session.id,
            customerId,
            subscriptionId,
            failureReason: 'The delayed payment (e.g. bank debit) failed.',
          },
        )

        if (session.mode !== 'subscription' || !subscriptionId) break
        const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
          expand: salesforceExpand,
        })
        await syncSubscription(payload, subscription, {
          email: session.customer_details?.email,
          name:
            [session.metadata?.firstName, session.metadata?.lastName].filter(Boolean).join(' ') ||
            session.customer_details?.name,
          country: session.customer_details?.address?.country,
        })

        // Successful = completed and paid, or nothing to pay yet (trial). A delayed payment
        // method is sent when `async_payment_succeeded` arrives instead.
        const successful =
          event.type === 'checkout.session.async_payment_succeeded' ||
          (event.type === 'checkout.session.completed' && session.payment_status !== 'unpaid')
        if (successful) {
          if (salesforceConfigured()) {
            // Event 1. The plan and subscription go in the event's metadata, next to the form
            // details. Last step, so a failure makes Stripe retry without redoing anything twice.
            await sendFirstBuy(
              payload,
              subscription,
              session.customer_details?.email ?? (await customerEmail(payload, subscription)),
              event.id,
              await forSalesforce(payload, body, subscription),
            )
          } else {
            payload.logger.warn(
              { eventId: event.id },
              'Salesforce is not configured; checkout not sent',
            )
          }
        }
        break
      }
      case 'checkout.session.expired': {
        // Abandoned: the form details stay in Payload for follow-up.
        const session = event.data.object
        await updateCheckoutRequest(
          payload,
          session.metadata?.checkoutRequestId ?? session.client_reference_id,
          'expired',
          { sessionId: session.id },
        )
        break
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'customer.subscription.paused':
      case 'customer.subscription.resumed': {
        // Re-fetch so out-of-order deliveries can't overwrite newer state with an old snapshot.
        const subscription = await stripe.subscriptions.retrieve(event.data.object.id, {
          expand: salesforceExpand,
        })
        await syncSubscription(payload, subscription)
        // Event 3: changes after checkout (a new subscription reaches Salesforce as event 1). Sent
        // as the subscription is now, and only when it differs from what Salesforce last got, so
        // a late or repeated delivery sends nothing. Last step, so a failure makes Stripe retry.
        if (event.type !== 'customer.subscription.created' && salesforceConfigured()) {
          await sendSubscriptionChange(
            payload,
            subscription,
            await customerEmail(payload, subscription),
            event,
          )
        }
        break
      }
      case 'invoice.payment_failed':
      case 'invoice.paid': {
        const ref = event.data.object.parent?.subscription_details?.subscription
        const subscriptionId = typeof ref === 'string' ? ref : ref?.id
        if (!subscriptionId) break
        const subscription = await stripe.subscriptions.retrieve(subscriptionId)
        if (
          event.type === 'invoice.payment_failed' &&
          event.data.object.billing_reason === 'subscription_create'
        ) {
          // The first payment failed: record it on the pre-checkout form submission.
          await updateCheckoutRequest(payload, subscription.metadata?.checkoutRequestId, 'failed', {
            customerId: idOf(subscription.customer),
            subscriptionId,
            failureReason: 'The first invoice payment failed.',
          })
        }
        await syncSubscription(payload, subscription)
        // Event 2: a renewal or trial-conversion payment (other invoices are skipped inside).
        if (event.type === 'invoice.paid' && salesforceConfigured()) {
          await sendPayment(
            payload,
            event.data.object,
            subscription,
            event.data.object.customer_email || (await customerEmail(payload, subscription)),
            event.id,
          )
        }
        break
      }
      default:
        break
    }
  } catch (error) {
    payload.logger.error(
      { err: error, eventId: event.id, type: event.type },
      'Stripe webhook failed',
    )
    // Non-2xx makes Stripe retry the event later.
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
