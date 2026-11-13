import type Stripe from 'stripe'

import type { BillingEmailKey } from './email-defaults'
import { fromMinorUnits } from './pricing'

/**
 * Which billing email a Stripe event calls for, and the values its placeholders get. Pure, so the
 * rules are tested on their own; `lib/billing-emails.ts` sends them once each.
 */

/** "AUD 120.00": the currency code is clearer than a symbol for customers in several countries. */
export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: currency.toUpperCase(),
    currencyDisplay: 'code',
  })
    .format(amount)
    .replace(/ /g, ' ')
}

/** "3 December 2026" from Unix seconds, or '' when there's no date. */
export function formatDate(seconds?: number | null) {
  if (!seconds) return ''
  return new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(seconds * 1000))
}

/** The invoice line for the subscription item: its period is the one this payment covers. */
const subscriptionLine = (invoice: Stripe.Invoice) =>
  invoice.lines.data.find((line) => line.parent?.type === 'subscription_item_details') ??
  invoice.lines.data[0]

/** A trial's first charge starts its first paid period on the trial's last day (within an hour). */
const startsAtTrialEnd = (start: number | undefined, subscription: Stripe.Subscription) =>
  Boolean(subscription.trial_end && start && Math.abs(start - subscription.trial_end) <= 3600)

/** Which payment email a paid invoice calls for. */
export function paymentEmailKey(
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription,
): BillingEmailKey {
  const line = subscriptionLine(invoice)
  if (invoice.billing_reason === 'subscription_create') {
    // A trial's first invoice is for nothing and covers the trial itself.
    const trial =
      invoice.amount_paid === 0 &&
      Boolean(subscription.trial_end) &&
      (line?.period.end ?? 0) <= (subscription.trial_end ?? 0) + 3600
    return trial ? 'trialStarted' : 'purchaseConfirmed'
  }
  if (invoice.billing_reason === 'subscription_cycle') {
    return startsAtTrialEnd(line?.period.start, subscription) ? 'trialConverted' : 'renewalPaid'
  }
  return 'paymentReceived'
}

/** Why a paid invoice is for nothing (trials say so in their own wording); '' when money was paid. */
export function zeroAmountNote(invoice: Stripe.Invoice) {
  if (invoice.amount_paid > 0) return ''
  const zero = formatMoney(0, invoice.currency)
  const discounted = (invoice.total_discount_amounts ?? []).some((d) => d.amount > 0)
  if (discounted && invoice.total <= 0) {
    return `This invoice is for ${zero} because a discount covered the full amount.`
  }
  if (invoice.total > 0 && invoice.starting_balance < 0) {
    return `This invoice is for ${zero} because your account credit covered it.`
  }
  return `This invoice is for ${zero} because nothing was due for this period.`
}

/** Values every billing email shares. */
export function subscriptionValues(input: {
  subscription: Stripe.Subscription
  name: string
  email: string
  planName: string
  siteUrl: string
}) {
  const item = input.subscription.items.data[0]
  const seats = item?.quantity ?? 1
  return {
    // "Hello Ann," (first name only), or the email when there's no name.
    name: input.name.trim().split(/\s+/)[0] || input.email,
    email: input.email,
    planName: input.planName || 'T sign',
    seats: String(seats),
    seatsLabel: seats === 1 ? 'user' : 'users',
    interval: item?.price.recurring?.interval ?? 'month',
    nextPaymentDate: formatDate(item?.current_period_end),
    billingUrl: `${input.siteUrl}/billing`,
    pricingUrl: `${input.siteUrl}/pricing`,
  }
}

/**
 * Values for a payment email. `nextAmount` is what the plan will charge next (in normal units), for
 * the trial email's "your card will be charged …".
 */
export function paymentValues(
  invoice: Stripe.Invoice,
  shared: ReturnType<typeof subscriptionValues>,
  subscription: Stripe.Subscription,
  nextAmount: number | null,
) {
  const line = subscriptionLine(invoice)
  return {
    ...shared,
    amount: formatMoney(fromMinorUnits(invoice.amount_paid, invoice.currency), invoice.currency),
    amountNote: zeroAmountNote(invoice),
    nextAmount: nextAmount === null ? '' : formatMoney(nextAmount, invoice.currency),
    invoiceNumber: invoice.number ?? '',
    invoiceUrl: invoice.hosted_invoice_url ?? '',
    periodStart: formatDate(line?.period.start),
    periodEnd: formatDate(line?.period.end),
    trialStart: formatDate(subscription.trial_start),
    trialEnd: formatDate(subscription.trial_end),
    trialDays:
      subscription.trial_start && subscription.trial_end
        ? String(Math.round((subscription.trial_end - subscription.trial_start) / 86400))
        : '',
    paymentDate: formatDate(invoice.status_transitions?.paid_at ?? invoice.created),
  }
}

/** What the status emails compare: is it scheduled to end, has it ended, is it paused. */
export function emailState(
  subscription: Pick<
    Stripe.Subscription,
    'status' | 'cancel_at' | 'cancel_at_period_end' | 'pause_collection' | 'items'
  >,
) {
  const ended = subscription.status === 'canceled'
  const periodEnd = subscription.items?.data[0]?.current_period_end ?? null
  const cancelAt = subscription.cancel_at ?? (subscription.cancel_at_period_end ? periodEnd : null)
  return {
    status: subscription.status,
    scheduledEnd: ended ? null : cancelAt,
    paused: !ended && (subscription.status === 'paused' || Boolean(subscription.pause_collection)),
  }
}
export type EmailState = ReturnType<typeof emailState>

/**
 * The state before an event, rebuilt from its `previous_attributes`, for subscriptions with no state
 * recorded yet (from before these emails).
 */
export function stateBefore(
  subscription: Stripe.Subscription,
  previous: Partial<Stripe.Subscription> | undefined,
) {
  return emailState({ ...subscription, ...(previous ?? {}) } as Stripe.Subscription)
}

/** Subscriptions that never really started don't get an "ended" email. */
const NEVER_STARTED = ['incomplete', 'incomplete_expired']

/**
 * The status emails a change from `last` to `current` calls for, each with what makes it unique (so
 * a repeated delivery of the same change sends nothing).
 */
export function statusEmails(last: EmailState, current: EmailState, eventId: string) {
  const emails: { key: BillingEmailKey; unique: string }[] = []
  if (current.status === 'canceled') {
    if (last.status !== 'canceled' && !NEVER_STARTED.includes(last.status)) {
      // A trial that ends without becoming paid has its own email.
      emails.push({
        key: last.status === 'trialing' ? 'trialEnded' : 'subscriptionEnded',
        unique: 'ended',
      })
    }
    return emails
  }
  if (current.scheduledEnd && current.scheduledEnd !== last.scheduledEnd) {
    emails.push({ key: 'cancellationScheduled', unique: String(current.scheduledEnd) })
  } else if (!current.scheduledEnd && last.scheduledEnd) {
    emails.push({ key: 'cancellationUndone', unique: `${last.scheduledEnd}:${eventId}` })
  }
  if (current.paused && !last.paused) emails.push({ key: 'subscriptionPaused', unique: eventId })
  if (!current.paused && last.paused) emails.push({ key: 'subscriptionResumed', unique: eventId })
  return emails
}

/** "It will resume on 3 January 2027." when a pause has an end date. */
export function resumeNote(subscription: Stripe.Subscription) {
  const resumesAt = subscription.pause_collection?.resumes_at
  return resumesAt ? `It will resume on ${formatDate(resumesAt)}.` : ''
}

/** When access ends: the cancellation date, or when it ended. */
export function endDate(subscription: Stripe.Subscription, state: EmailState) {
  return formatDate(
    state.scheduledEnd ??
      subscription.ended_at ??
      subscription.canceled_at ??
      subscription.cancel_at,
  )
}

/** The main email when one change calls for several: the others become lines in it. */
const PRIORITY: BillingEmailKey[] = [
  'trialEnded',
  'subscriptionEnded',
  'cancellationScheduled',
  'cancellationUndone',
  'subscriptionPaused',
  'subscriptionResumed',
]

/** Picks the one email to send and the other changes it should mention. */
export function primaryStatusEmail(emails: { key: BillingEmailKey; unique: string }[]) {
  const sorted = [...emails].sort((a, b) => PRIORITY.indexOf(a.key) - PRIORITY.indexOf(b.key))
  return { primary: sorted[0] ?? null, others: sorted.slice(1).map((e) => e.key) }
}

/**
 * A status change in one sentence, for an email about something else: a payment email that comes
 * with a change, or a status email covering several. One email per event, never two.
 */
export function statusNote(
  keys: BillingEmailKey[],
  values: { endDate: string; resumeNote: string },
) {
  const lines: Record<string, string> = {
    subscriptionEnded: 'Your subscription has ended, and you won’t be charged again.',
    trialEnded: 'Your free trial has ended, and you haven’t been charged.',
    cancellationScheduled: `Your subscription is set to end on ${values.endDate}, and you won’t be charged again.`,
    cancellationUndone: 'Your subscription is no longer set to end, and it will renew as usual.',
    subscriptionPaused:
      `Your subscription is paused, and you won’t be charged while it is. ${values.resumeNote}`.trim(),
    subscriptionResumed: 'Your subscription has resumed.',
  }
  return keys
    .map((key) => lines[key])
    .filter(Boolean)
    .join(' ')
}
