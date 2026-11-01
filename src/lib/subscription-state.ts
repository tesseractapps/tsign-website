import type Stripe from 'stripe'

export type SubscriptionState =
  | { kind: 'trialing'; until: string }
  | { kind: 'active' }
  | { kind: 'ending'; until: string; trial: boolean }
  | { kind: 'canceled' }
  | { kind: 'payment_issue'; invoiceUrl: string | null }
  | { kind: 'failed' }
  | { kind: 'processing' }
  | { kind: 'paused' }

const iso = (seconds?: number | null) => (seconds ? new Date(seconds * 1000).toISOString() : null)

/**
 * What the customer's subscription looks like right now. The billing portal can cancel at once
 * (status `canceled`) or at the end of the period (`cancel_at`, or `cancel_at_period_end` on older
 * API versions) while the status stays `trialing`/`active`.
 */
export function subscriptionState(
  /** The checkout that started it, when there is one (the success page); null elsewhere. */
  session: Pick<Stripe.Checkout.Session, 'payment_status'> | null,
  subscription: Stripe.Subscription | null,
  /** The webhook recorded that this checkout's payment failed (e.g. a bank debit bounced). */
  paymentFailed = false,
): SubscriptionState {
  if (!subscription) return paymentFailed ? { kind: 'failed' } : { kind: 'processing' }
  // Stripe's hosted page for the unpaid invoice, where the customer can retry the same payment.
  const invoice =
    typeof subscription.latest_invoice === 'object' ? subscription.latest_invoice : null
  const invoiceUrl = invoice?.status === 'open' ? (invoice.hosted_invoice_url ?? null) : null
  const periodEnd = subscription.items.data[0]?.current_period_end
  const endsAt = iso(
    subscription.cancel_at ?? (subscription.cancel_at_period_end ? periodEnd : null),
  )

  switch (subscription.status) {
    case 'canceled':
      return { kind: 'canceled' }
    case 'incomplete_expired':
      // The first payment never succeeded, so Stripe gave up on the subscription.
      return { kind: 'failed' }
    case 'past_due':
    case 'unpaid':
      return { kind: 'payment_issue', invoiceUrl }
    case 'paused':
      return { kind: 'paused' }
    case 'incomplete':
      // The first payment hasn't succeeded: still clearing (bank debit) or failed.
      if (paymentFailed) return { kind: 'failed' }
      return session?.payment_status === 'unpaid'
        ? { kind: 'processing' }
        : { kind: 'payment_issue', invoiceUrl }
    case 'trialing':
      return endsAt
        ? { kind: 'ending', until: endsAt, trial: true }
        : { kind: 'trialing', until: iso(subscription.trial_end) ?? iso(periodEnd)! }
    default:
      if (endsAt) return { kind: 'ending', until: endsAt, trial: false }
      if (session?.payment_status === 'unpaid')
        return paymentFailed ? { kind: 'failed' } : { kind: 'processing' }
      return { kind: 'active' }
  }
}
