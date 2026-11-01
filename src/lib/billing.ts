import 'server-only'

import type { Payload } from 'payload'
import type Stripe from 'stripe'

import type { AccountType } from '@/lib/account-details'
import type { CheckoutRequestStatus } from '@/collections/CheckoutRequests'
import type { SubscriptionStatus } from '@/collections/Customers'

import { getStripe } from './stripe'

const toDate = (seconds?: number | null) => (seconds ? new Date(seconds * 1000).toISOString() : null)

export const idOf = (value: string | { id: string } | null | undefined) =>
  typeof value === 'string' ? value : value?.id

/**
 * Resolve the Payload plan from the subscription's Price (Stripe's object graph), so plan
 * changes made in the Customer Portal are reflected. Checkout metadata is only a fallback.
 */
export async function findPlanId(payload: Payload, subscription: Stripe.Subscription) {
  const priceId = subscription.items.data[0]?.price.id
  if (priceId) {
    const { docs } = await payload.find({
      collection: 'plans',
      where: {
        or: [{ stripeMonthlyPriceId: { equals: priceId } }, { stripeYearlyPriceId: { equals: priceId } }],
      },
      limit: 1,
      depth: 0,
    })
    if (docs[0]) return docs[0].id
  }
  return Number(subscription.metadata?.planId) || null
}

/**
 * Upserts the Payload customer for a Stripe subscription. Safe to call repeatedly and in any
 * order, since Stripe may deliver events out of order or more than once.
 */
export async function syncSubscription(
  payload: Payload,
  subscription: Stripe.Subscription,
  contact?: { email?: string | null; name?: string | null; country?: string | null },
) {
  const stripeCustomerId = idOf(subscription.customer)
  if (!stripeCustomerId) return

  const item = subscription.items.data[0]
  const meta = subscription.metadata ?? {}
  const data = {
    stripeSubscriptionId: subscription.id,
    plan: await findPlanId(payload, subscription),
    interval: (item?.price.recurring?.interval === 'year' ? 'year' : 'month') as 'month' | 'year',
    seats: item?.quantity ?? 1,
    status: subscription.status as SubscriptionStatus,
    trialEndsAt: toDate(subscription.trial_end),
    currentPeriodEnd: toDate(item?.current_period_end),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    currency: subscription.currency.toUpperCase(),
    ...(contact?.country && { country: contact.country }),
    // Pre-checkout form details, carried on the subscription metadata by /api/checkout.
    ...(meta.accountType && {
      accountType: (meta.accountType === 'organisation' ? 'organisation' : 'individual') as AccountType,
    }),
    ...(meta.organisationName && { company: meta.organisationName }),
    ...(meta.phone && { phone: meta.phone }),
  }

  const findExisting = async () =>
    (
      await payload.find({
        collection: 'customers',
        where: { stripeCustomerId: { equals: stripeCustomerId } },
        limit: 1,
        depth: 0,
      })
    ).docs[0]

  const existing = await findExisting()
  if (existing) {
    await payload.update({
      collection: 'customers',
      id: existing.id,
      data: { ...data, ...(contact?.email && { email: contact.email }), ...(contact?.name && { name: contact.name }) },
    })
    return
  }

  let { email, name, country } = contact ?? {}
  name = name || [meta.firstName, meta.lastName].filter(Boolean).join(' ') || undefined
  if (!email || !country) {
    const customer = await getStripe().customers.retrieve(stripeCustomerId)
    if (!customer.deleted) {
      email = email || customer.email
      name = name ?? customer.name
      country = country ?? customer.address?.country
    }
  }

  try {
    await payload.create({
      collection: 'customers',
      data: {
        ...data,
        stripeCustomerId,
        email: email || `${stripeCustomerId}@unknown.invalid`,
        name,
        country: country ?? undefined,
      },
    })
  } catch (error) {
    // A concurrent event for the same customer won the race to create it: update instead.
    const raced = await findExisting()
    if (!raced) throw error
    await payload.update({ collection: 'customers', id: raced.id, data })
  }
}

/** A request that completed stays completed; a failed one can still complete (e.g. a retried card). */
function canMove(from: CheckoutRequestStatus, to: CheckoutRequestStatus) {
  if (from === to || from === 'completed') return false
  if (from === 'failed') return to === 'completed'
  return true
}

/**
 * Moves a pre-checkout form submission to a new status from a Stripe webhook. Ignores unknown
 * IDs and stale transitions, since Stripe may deliver events out of order or more than once.
 */
export async function updateCheckoutRequest(
  payload: Payload,
  checkoutRequestId: string | null | undefined,
  status: CheckoutRequestStatus,
  stripe: {
    sessionId?: string | null
    customerId?: string | null
    subscriptionId?: string | null
    failureReason?: string | null
  } = {},
) {
  const id = Number(checkoutRequestId)
  if (!id) return null
  const request = await payload.findByID({ collection: 'checkout-requests', id, depth: 0, disableErrors: true })
  if (!request || !canMove(request.status, status)) return request
  // A retry replaced this session (see /api/checkout/retry): ignore events about the old one.
  if (stripe.sessionId && request.stripeSessionId && request.stripeSessionId !== stripe.sessionId) return request

  return payload.update({
    collection: 'checkout-requests',
    id,
    data: {
      status,
      failureReason: status === 'failed' ? (stripe.failureReason ?? 'Payment failed') : null,
      ...(stripe.sessionId && { stripeSessionId: stripe.sessionId }),
      ...(stripe.customerId && { stripeCustomerId: stripe.customerId }),
      ...(stripe.subscriptionId && { stripeSubscriptionId: stripe.subscriptionId }),
    },
  })
}
