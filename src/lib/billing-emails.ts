import 'server-only'

import type { Payload } from 'payload'
import type Stripe from 'stripe'

import {
  emailState,
  endDate,
  formatDate,
  paymentEmailKey,
  paymentValues,
  primaryStatusEmail,
  resumeNote,
  stateBefore,
  statusEmails,
  statusNote,
  subscriptionValues,
  type EmailState,
} from './billing-email-content'
import { findPlanId, idOf } from './billing'
import { sendBillingEmail } from './email'
import type { BillingEmailKey } from './email-defaults'
import { planAndSubscriptionMetadata } from './salesforce-metadata'
import { site } from './site'
import { logBodies, logDetails } from './webhook-log'
import { getStripe } from './stripe'

/**
 * Payment and subscription emails to customers, from the Stripe webhook. Each is claimed in
 * Inbox → Billing emails (`billing-email-log`) before sending, so a repeated or late delivery never
 * sends it twice, and a failed one is sent on Stripe's retry. Stripe's own receipt emails should be
 * off (Settings → Customer emails), since these replace them.
 */

/** A send still marked `sending` after this long is treated as failed (its request died). */
const STALE_MS = 2 * 60 * 1000

type Row = { id: number | string; status: string; updatedAt: string; attempts?: number | null }

const findByKey = async (payload: Payload, key: string) =>
  (
    await payload.find({
      collection: 'billing-email-log',
      where: { key: { equals: key } },
      limit: 1,
      depth: 0,
    })
  ).docs[0] as (Row & { state?: unknown }) | undefined

/** The customer's email and name: the Payload customer (just synced), else Stripe's customer. */
async function customerContact(payload: Payload, subscription: Stripe.Subscription) {
  const customerId = idOf(subscription.customer)
  if (!customerId) return { email: '', name: '' }
  const { docs } = await payload.find({
    collection: 'customers',
    where: { stripeCustomerId: { equals: customerId } },
    limit: 1,
    depth: 0,
  })
  const saved = docs[0]
  if (saved?.email && !saved.email.endsWith('@unknown.invalid')) {
    return { email: saved.email, name: saved.name ?? '' }
  }
  const customer = await getStripe().customers.retrieve(customerId)
  return customer.deleted
    ? { email: '', name: '' }
    : { email: customer.email ?? '', name: customer.name ?? '' }
}

async function planName(payload: Payload, subscription: Stripe.Subscription) {
  const id = await findPlanId(payload, subscription)
  const plan = id
    ? await payload.findByID({ collection: 'plans', id, depth: 0, disableErrors: true })
    : null
  return { plan, name: plan?.name ?? '' }
}

/**
 * Claims the key and sends. Returns false when it was already sent (or is being sent right now).
 * A failure is recorded and rethrown, so the webhook answers 500 and Stripe retries.
 */
async function sendOnce(
  payload: Payload,
  entry: {
    key: string
    purpose: BillingEmailKey
    email: string
    subscriptionId: string
    stripeEventId: string
    values: Record<string, string>
  },
) {
  const data = {
    key: entry.key,
    purpose: entry.purpose,
    status: 'sending' as const,
    attempts: 1,
    email: entry.email,
    stripeSubscriptionId: entry.subscriptionId,
    stripeEventId: entry.stripeEventId,
    values: entry.values,
  }
  const tag = {
    stripeEventId: entry.stripeEventId,
    purpose: entry.purpose,
    key: entry.key,
    to: entry.email,
  }
  const line = (what: string) => `[WEBSITE → EMAIL] ${entry.purpose} to ${entry.email}: ${what}`
  let row: Row
  try {
    row = (await payload.create({ collection: 'billing-email-log', data })) as Row
  } catch (error) {
    const existing = await findByKey(payload, entry.key)
    if (!existing) throw error
    if (existing.status === 'sent') {
      logDetails('info', tag, line('already sent, skipped'))
      return false
    }
    if (existing.status === 'sending' && Date.now() - Date.parse(existing.updatedAt) < STALE_MS) {
      logDetails('info', tag, line('being sent by another delivery, skipped'))
      return false
    }
    row = (await payload.update({
      collection: 'billing-email-log',
      id: existing.id,
      data: { ...data, attempts: (existing.attempts ?? 0) + 1, error: null },
    })) as Row
  }
  try {
    await sendBillingEmail(payload, entry.purpose, entry.email, entry.values)
    logDetails('info', { ...tag, ...(logBodies() && { values: entry.values }) }, line('sent'))
    await payload.update({
      collection: 'billing-email-log',
      id: row.id,
      data: { status: 'sent', error: null },
    })
    return true
  } catch (error) {
    logDetails(
      'warn',
      { ...tag, error: error instanceof Error ? error.message : String(error) },
      line('failed, Stripe will retry'),
    )
    await payload.update({
      collection: 'billing-email-log',
      id: row.id,
      data: { status: 'failed', error: error instanceof Error ? error.message : String(error) },
    })
    throw error
  }
}

/** Remembers what the customer now knows about a subscription, for the next status change. */
async function saveState(payload: Payload, subscriptionId: string, state: EmailState) {
  const key = `state:${subscriptionId}`
  const existing = await findByKey(payload, key)
  const data = {
    key,
    purpose: 'state' as const,
    status: 'state' as const,
    stripeSubscriptionId: subscriptionId,
    state,
  }
  if (existing) {
    await payload.update({ collection: 'billing-email-log', id: existing.id, data })
  } else {
    await payload.create({ collection: 'billing-email-log', data }).catch(async () => {
      // Created by a concurrent delivery: update that one.
      const raced = await findByKey(payload, key)
      if (raced) await payload.update({ collection: 'billing-email-log', id: raced.id, data })
    })
  }
}

/**
 * The payment email for a paid invoice: trial started, purchase confirmed, trial converted, renewal
 * or other payment. Once per invoice. The subscription must be retrieved with
 * `items.data.price.currency_options` expanded (for the trial's upcoming charge).
 */
export async function sendPaymentEmail(
  payload: Payload,
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription,
  stripeEventId: string,
) {
  const contact = await customerContact(payload, subscription)
  const email = invoice.customer_email || contact.email
  if (!email) return 'no email'
  const { plan, name: planLabel } = await planName(payload, subscription)
  const key = paymentEmailKey(invoice, subscription)
  const total = planAndSubscriptionMetadata(subscription, plan).totalPrice
  const shared = subscriptionValues({
    subscription,
    name: contact.name,
    email,
    planName: planLabel,
    siteUrl: site.url,
  })
  // A status change that came with this payment goes in the same email, never a second one.
  const current = emailState(subscription)
  const saved = (await findByKey(payload, `state:${subscription.id}`))?.state as
    EmailState | undefined
  const changes = saved ? statusEmails(saved, current, stripeEventId).map((e) => e.key) : []
  const values = {
    ...paymentValues(invoice, shared, subscription, total ? Number(total) : null),
    statusNote: statusNote(changes, {
      endDate: endDate(subscription, current),
      resumeNote: resumeNote(subscription),
    }),
  }
  const sent = await sendOnce(payload, {
    key: `${key}:${invoice.id}`,
    purpose: key,
    email,
    subscriptionId: subscription.id,
    stripeEventId,
    values,
  })
  // The customer now knows the subscription as it is, so its own change event sends nothing.
  await saveState(payload, subscription.id, current)
  return sent ? key : 'already sent'
}

/** How long after a paid invoice a status change waits for that invoice's email to carry it. */
const PAYMENT_WINDOW_S = 10 * 60

/**
 * Whether a change came with a payment whose email hasn't gone yet (Stripe sends the subscription
 * and invoice events separately, in either order). The payment email then carries the change. The
 * subscription must be retrieved with `latest_invoice` expanded.
 */
async function paymentEmailPending(payload: Payload, subscription: Stripe.Subscription) {
  const invoice =
    typeof subscription.latest_invoice === 'object' ? subscription.latest_invoice : null
  if (!invoice || invoice.status !== 'paid') return false
  const paidAt = invoice.status_transitions?.paid_at ?? invoice.created
  if (Date.now() / 1000 - paidAt > PAYMENT_WINDOW_S) return false
  const { docs } = await payload.find({
    collection: 'billing-email-log',
    where: { key: { like: `:${invoice.id}` } },
    limit: 1,
    depth: 0,
  })
  return docs.length === 0
}

/**
 * The status email for a subscription change: cancellation scheduled or undone, ended, paused or
 * resumed. Compares the subscription as it is now with what the customer was last told, so a late
 * or repeated delivery sends nothing. One email per change: several changes at once go in one
 * email, and a change that came with a payment is left to the payment email.
 */
export async function sendStatusEmails(
  payload: Payload,
  subscription: Stripe.Subscription,
  event: { id: string; data: { previous_attributes?: object } },
) {
  const current = emailState(subscription)
  const saved = (await findByKey(payload, `state:${subscription.id}`))?.state as
    EmailState | undefined
  const last =
    saved ??
    stateBefore(subscription, event.data.previous_attributes as Partial<Stripe.Subscription>)
  const { primary, others } = primaryStatusEmail(statusEmails(last, current, event.id))
  if (!primary) {
    await saveState(payload, subscription.id, current)
    return null
  }
  // Left unsaved, so the payment email sees the change and includes it.
  if (await paymentEmailPending(payload, subscription)) return 'waiting for the payment email'

  const contact = await customerContact(payload, subscription)
  if (contact.email) {
    const { name: planLabel } = await planName(payload, subscription)
    const shared = subscriptionValues({
      subscription,
      name: contact.name,
      email: contact.email,
      planName: planLabel,
      siteUrl: site.url,
    })
    const dates = {
      endDate: endDate(subscription, current.status === 'canceled' ? last : current),
      resumeNote: resumeNote(subscription),
      // When the customer asked to cancel (Stripe sets canceled_at then, also for a scheduled end).
      cancellationDate: formatDate(subscription.canceled_at ?? Math.floor(Date.now() / 1000)),
    }
    await sendOnce(payload, {
      key: `${primary.key}:${subscription.id}:${primary.unique}`,
      purpose: primary.key,
      email: contact.email,
      subscriptionId: subscription.id,
      stripeEventId: event.id,
      values: { ...shared, ...dates, statusNote: statusNote(others, dates) },
    })
  }
  await saveState(payload, subscription.id, current)
  return primary.key
}
