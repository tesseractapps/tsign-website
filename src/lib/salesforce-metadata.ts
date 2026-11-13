import type Stripe from 'stripe'

import type { Plan } from '@/payload-types'

import { fromMinorUnits } from './pricing'

const toDate = (seconds?: number | null) => (seconds ? new Date(seconds * 1000).toISOString() : '')
const idOf = (value: string | { id: string } | null | undefined) =>
  (typeof value === 'string' ? value : value?.id) ?? ''

/**
 * Plan and subscription details for Salesforce, as Stripe-style metadata (every value a string,
 * '' when unknown, so the keys are always there). Amounts are in normal units (14.99, not 1499),
 * in the subscription's currency, and dates are ISO strings.
 *
 * The subscription must be retrieved with `latest_invoice` and `items.data.price.currency_options`
 * expanded, so the amount charged in a non-USD currency is known.
 */
export function planAndSubscriptionMetadata(
  subscription: Stripe.Subscription,
  plan: Pick<Plan, 'name' | 'trialDays' | 'perUser'> | null,
): Record<string, string> {
  const item = subscription.items.data[0]
  const price = item?.price
  const currency = subscription.currency
  // Another currency is a currency option on the USD base price.
  const option = price?.currency === currency ? price : price?.currency_options?.[currency]
  const unitAmount = option?.unit_amount
  const quantity = item?.quantity ?? 1
  const money = (amount?: number | null) =>
    typeof amount === 'number' ? String(fromMinorUnits(amount, currency)) : ''
  const invoice =
    typeof subscription.latest_invoice === 'object' ? subscription.latest_invoice : null

  return {
    planName: plan?.name ?? '',
    planTrialDays: plan?.trialDays != null ? String(plan.trialDays) : '',
    planPerUser: plan ? String(Boolean(plan.perUser)) : '',
    billingInterval: price?.recurring?.interval ?? '',
    stripePriceId: price?.id ?? '',
    currency: currency.toUpperCase(),
    unitPrice: money(unitAmount),
    quantity: String(quantity),
    totalPrice: money(typeof unitAmount === 'number' ? unitAmount * quantity : null),
    taxBehavior: option?.tax_behavior ?? '',
    stripeCustomerId: idOf(subscription.customer),
    subscriptionId: subscription.id,
    subscriptionStatus: subscription.status,
    subscriptionStartDate: toDate(subscription.start_date),
    trialStart: toDate(subscription.trial_start),
    trialEnd: toDate(subscription.trial_end),
    currentPeriodStart: toDate(item?.current_period_start),
    currentPeriodEnd: toDate(item?.current_period_end),
    cancelAtPeriodEnd: String(subscription.cancel_at_period_end),
    cancelAt: toDate(subscription.cancel_at),
    canceledAt: toDate(subscription.canceled_at),
    endedAt: toDate(subscription.ended_at),
    cancellationReason: subscription.cancellation_details?.reason ?? '',
    cancellationFeedback: subscription.cancellation_details?.feedback ?? '',
    cancellationComment: subscription.cancellation_details?.comment ?? '',
    invoiceId: invoice?.id ?? idOf(subscription.latest_invoice as string | null),
    invoiceNumber: invoice?.number ?? '',
    invoiceStatus: invoice?.status ?? '',
    invoiceAmountPaid: money(invoice?.amount_paid),
    invoiceUrl: invoice?.hosted_invoice_url ?? '',
  }
}

/**
 * The Stripe event JSON with the details above merged into `data.object.metadata`, after the
 * user's own details (which are never overwritten).
 */
export function withPlanAndSubscription(eventJson: string, extra: Record<string, string>): string {
  const event = JSON.parse(eventJson) as { data: { object: { metadata?: Record<string, string> } } }
  const existing = event.data.object.metadata ?? {}
  event.data.object.metadata = { ...existing, ...omitKeys(extra, Object.keys(existing)) }
  return JSON.stringify(event)
}

const omitKeys = (values: Record<string, string>, keys: string[]) =>
  Object.fromEntries(Object.entries(values).filter(([key]) => !keys.includes(key)))

/** Subscription fields whose change Salesforce needs to hear about (Stripe's names). */
const STATUS_FIELDS = [
  'status',
  'cancel_at_period_end',
  'cancel_at',
  'canceled_at',
  'ended_at',
  'trial_end',
  'pause_collection',
]

type SubscriptionEvent = { type: string; data: { previous_attributes?: object } }
type PreviousAttributes = { status?: string | null; items?: { data?: object[] } }

/** The tracked fields an `updated` event changed. An item counts only for a new plan or team size,
 * not the new billing period every renewal brings (renewals are event 2). */
function changedFields(event: SubscriptionEvent) {
  const previous = (event.data.previous_attributes ?? {}) as PreviousAttributes
  const fields = Object.keys(previous).filter((field) => STATUS_FIELDS.includes(field))
  const items = previous.items?.data ?? []
  if (items.some((item) => 'price' in item || 'quantity' in item)) fields.push('items')
  return fields
}

/**
 * Whether a subscription event changes something Salesforce tracks. `updated` events also fire for
 * changes it doesn't care about (metadata, default card, a renewal's new period), which are skipped.
 * Used when Salesforce's last known state isn't recorded (subscriptions from before the log).
 */
export function isStatusChange(event: SubscriptionEvent) {
  if (
    event.type === 'customer.subscription.deleted' ||
    event.type === 'customer.subscription.paused' ||
    event.type === 'customer.subscription.resumed'
  ) {
    return true
  }
  if (event.type !== 'customer.subscription.updated') return false
  return changedFields(event).length > 0
}

/** What Salesforce knows about a subscription; a change to any of these is an event 3. */
export function trackedState(subscription: Stripe.Subscription) {
  const item = subscription.items.data[0]
  return {
    status: subscription.status,
    cancel_at_period_end: subscription.cancel_at_period_end,
    cancel_at: subscription.cancel_at ?? null,
    canceled_at: subscription.canceled_at ?? null,
    ended_at: subscription.ended_at ?? null,
    trial_end: subscription.trial_end ?? null,
    pause_behavior: subscription.pause_collection?.behavior ?? null,
    pause_resumes_at: subscription.pause_collection?.resumes_at ?? null,
    price: item?.price.id ?? null,
    quantity: item?.quantity ?? 1,
  }
}
export type TrackedState = ReturnType<typeof trackedState>

const stateKeys = (a: TrackedState, b: TrackedState) =>
  (Object.keys(a) as (keyof TrackedState)[]).filter((key) => a[key] !== b[key])

export const sameState = (a: TrackedState, b: TrackedState) => stateKeys(a, b).length === 0

/**
 * A trial that became paid and nothing else: not sent as event 3, because the payment (event 2)
 * already tells Salesforce. Compared with the last state sent, or from the event when there's none.
 */
export function isTrialConversionOnly(
  current: TrackedState,
  last: TrackedState | null,
  event: SubscriptionEvent,
) {
  if (current.status !== 'active') return false
  if (last) {
    const changed = stateKeys(last, current)
    return (
      last.status === 'trialing' && changed.every((key) => key === 'status' || key === 'trial_end')
    )
  }
  const changed = changedFields(event)
  return (
    (event.data.previous_attributes as PreviousAttributes | undefined)?.status === 'trialing' &&
    changed.every((key) => key === 'status' || key === 'trial_end')
  )
}

/** Statuses a subscription can come back to active from, which count as a renewal of access. */
const LAPSED = ['past_due', 'unpaid', 'incomplete', 'paused']

/** Decimal text in normal units for Apex's `Decimal.valueOf` ("24.00", "1500" for yen). */
function amountText(minor: number, currency: string) {
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  return fromMinorUnits(minor, currency).toFixed(digits)
}

const iso = (seconds?: number | null) => (seconds ? new Date(seconds * 1000).toISOString() : null)

/**
 * Event 2, POST to `SALESFORCE_STATUS_PATH`: a renewal or trial-conversion payment. Keys are the ones
 * Apex reads (`TSignUpdateCancelSubscriptionAPI.updateSubscription`): the amount as decimal text and
 * the period as ISO dates (Apex reads the first 10 characters). The period is the invoice line's,
 * since an invoice's own period_start/period_end are the previous period for renewals.
 */
export function paymentDetails(
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription,
  email: string,
) {
  const line =
    invoice.lines.data.find((l) => l.parent?.type === 'subscription_item_details') ??
    invoice.lines.data[0]
  return {
    email,
    invoiceUrl: invoice.hosted_invoice_url ?? null,
    invoiceId: invoice.id,
    invoiceNumber: invoice.number ?? null,
    stripePriceId: subscription.items.data[0]?.price.id ?? null,
    subscriptionId: subscription.id,
    // The subscription's status now (normally `active` after a successful payment).
    status: subscription.status,
    invoiceAmountPaid: amountText(invoice.amount_paid, invoice.currency),
    currency: invoice.currency.toUpperCase(),
    currentPeriodStart: iso(line?.period.start),
    currentPeriodEnd: iso(line?.period.end),
  }
}

/**
 * Event 3, PATCH to `SALESFORCE_STATUS_PATH`: a subscription change. Stripe's field names, with
 * dates as Unix seconds as Stripe sends them (Apex reads `canceled_at` that way), or null.
 * `cancel_at_period_end` is true whenever a cancellation is scheduled: the portal schedules one with
 * `cancel_at` on this API version, and Apex only looks at this flag to tell a cancel from a resume.
 */
export function subscriptionUpdateDetails(
  subscription: Stripe.Subscription,
  email: string,
  previousStatus: string | null,
  event: { id: string; type: string; created: number },
) {
  const item = subscription.items.data[0]
  const status = subscription.status
  const renewed = status === 'active' && previousStatus !== null && LAPSED.includes(previousStatus)
  return {
    email,
    user_email: email,
    subscriptionId: subscription.id,
    customer: idOf(subscription.customer),
    status,
    previous_status: previousStatus,
    cancel_at_period_end:
      subscription.cancel_at_period_end ||
      (Boolean(subscription.cancel_at) && status !== 'canceled'),
    canceled_at: subscription.canceled_at ?? null,
    cancel_at: subscription.cancel_at ?? null,
    ended_at: subscription.ended_at ?? null,
    start_date: subscription.start_date,
    current_period_start: item?.current_period_start ?? null,
    current_period_end: item?.current_period_end ?? null,
    trial_start: subscription.trial_start ?? null,
    trial_end: subscription.trial_end ?? null,
    renewed_at: renewed ? event.created : null,
    pause_collection: subscription.pause_collection
      ? {
          behavior: subscription.pause_collection.behavior,
          resumes_at: subscription.pause_collection.resumes_at ?? null,
        }
      : null,
    cancellation_reason: subscription.cancellation_details?.reason ?? null,
    cancellation_feedback: subscription.cancellation_details?.feedback ?? null,
    cancellation_comment: subscription.cancellation_details?.comment ?? null,
    stripePriceId: item?.price.id ?? null,
    quantity: item?.quantity ?? 1,
    interval: item?.price.recurring?.interval ?? null,
    currency: subscription.currency.toUpperCase(),
    event_type: event.type,
    event_id: event.id,
  }
}

/**
 * Whether the website's checkout created this subscription or checkout session (it stores the
 * pre-checkout form's id). The T sign app also creates subscriptions in the same Stripe account
 * (in-app upgrades, with `sfUserId`/`tsignOrgId` metadata); the app reports their first purchase
 * to Salesforce itself, so the website only handles their renewals and changes.
 */
export const createdByWebsite = (object: { metadata?: Record<string, string> | null }) =>
  Boolean(object.metadata?.checkoutRequestId)
