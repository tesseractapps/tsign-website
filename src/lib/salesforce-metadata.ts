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

/** Subscription fields whose change Salesforce needs to hear about. */
const STATUS_FIELDS = [
  'status',
  'cancel_at_period_end',
  'cancel_at',
  'canceled_at',
  'ended_at',
  'trial_end',
  'pause_collection',
  // Plan, team size or a renewal (each item carries its billing period).
  'items',
]

/**
 * Whether a subscription event changes something Salesforce tracks. `updated` events also fire for
 * changes it doesn't care about (metadata, default card), which are skipped.
 */
export function isStatusChange(event: { type: string; data: { previous_attributes?: object } }) {
  if (
    event.type === 'customer.subscription.deleted' ||
    event.type === 'customer.subscription.paused' ||
    event.type === 'customer.subscription.resumed'
  ) {
    return true
  }
  if (event.type !== 'customer.subscription.updated') return false
  const changed = Object.keys(event.data.previous_attributes ?? {})
  return changed.some((field) => STATUS_FIELDS.includes(field))
}
