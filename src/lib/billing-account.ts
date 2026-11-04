import 'server-only'

import type { Payload } from 'payload'
import type Stripe from 'stripe'

import { findPlanId, idOf } from './billing'
import { normalizeEmail } from './email-otp'
import { fromMinorUnits } from './pricing'
import { getStripe } from './stripe'
import { subscriptionState, type SubscriptionState } from './subscription-state'

/**
 * What /billing shows for a signed-in email, read live from Stripe: each subscription with its
 * state, next payment and card, and recent invoices. Customers are found by email in the
 * `customers` collection (kept by the webhook) and in Stripe, in case a webhook hasn't arrived.
 */

export type Money = { amount: number; currency: string }

export type BillingSubscription = {
  id: string
  customerId: string
  planName: string
  perUser: boolean
  /** Users billed; only shown for per-user plans. */
  seats: number | null
  interval: 'month' | 'year'
  /** What each period costs, before any tax Stripe adds. */
  price: Money | null
  state: SubscriptionState
  nextPayment: (Money & { date: string }) | null
  card: { brand: string; last4: string; expires: string } | null
  startedAt: string
  /** When an ended subscription stopped. */
  endedAt: string | null
}

type BillingInvoice = {
  id: string
  number: string | null
  date: string
  total: Money
  status: string
  url: string | null
  pdf: string | null
}

const iso = (seconds?: number | null) => (seconds ? new Date(seconds * 1000).toISOString() : null)

/** Stripe customer IDs for an email that still exist in Stripe. */
export async function customerIdsFor(payload: Payload, email: string) {
  const wanted = normalizeEmail(email)
  const [{ docs }, stripeCustomers] = await Promise.all([
    // `like` matches case-insensitively; the exact check below drops partial matches.
    payload.find({
      collection: 'customers',
      where: { email: { like: wanted } },
      limit: 50,
      depth: 0,
      overrideAccess: true,
    }),
    getStripe().customers.list({ email: wanted, limit: 20 }),
  ])
  const fromStripe = stripeCustomers.data.map((c) => c.id)
  // Ours can be out of date: Stripe's email filter is exact, so check the rest still exist there
  // (a deleted Stripe customer has nothing left to manage, and the portal can't open for it).
  const others = [
    ...new Set(
      docs
        .filter((doc) => normalizeEmail(doc.email) === wanted)
        .map((doc) => doc.stripeCustomerId)
        .filter((id) => !fromStripe.includes(id)),
    ),
  ]
  const stillThere = await Promise.all(
    others.map((id) =>
      getStripe()
        .customers.retrieve(id)
        .then((customer) => (customer.deleted ? null : id))
        .catch(() => null),
    ),
  )
  return [...fromStripe, ...stillThere.filter((id): id is string => id !== null)]
}

function cardOf(method: string | Stripe.PaymentMethod | null | undefined) {
  if (!method || typeof method === 'string' || !method.card) return null
  const { brand, last4, exp_month, exp_year } = method.card
  return { brand, last4, expires: `${String(exp_month).padStart(2, '0')}/${String(exp_year).slice(-2)}` }
}

/**
 * The subscription item's price in the subscription's currency (another currency is an option on
 * the USD price, so `price` must have `currency_options` expanded).
 */
function priceOf(subscription: Stripe.Subscription, price: Stripe.Price | undefined): Money | null {
  const item = subscription.items.data[0]
  const currency = subscription.currency
  const option = price?.currency === currency ? price : price?.currency_options?.[currency]
  if (typeof option?.unit_amount !== 'number') return null
  return {
    amount: fromMinorUnits(option.unit_amount * (item?.quantity ?? 1), currency),
    currency: currency.toUpperCase(),
  }
}

async function nextPaymentOf(stripe: Stripe, subscription: Stripe.Subscription) {
  const ending = subscription.cancel_at || subscription.cancel_at_period_end
  if (ending || !['active', 'trialing', 'past_due'].includes(subscription.status)) return null
  // Nothing is due when there's no upcoming invoice (Stripe then answers with an error).
  const preview = await stripe.invoices
    .createPreview({ subscription: subscription.id })
    .catch(() => null)
  const date = iso(preview?.next_payment_attempt ?? preview?.period_end)
  if (!preview || !date) return null
  return {
    amount: fromMinorUnits(preview.amount_due, preview.currency),
    currency: preview.currency.toUpperCase(),
    date,
  }
}

export async function loadBillingAccount(payload: Payload, email: string) {
  const stripe = getStripe()
  const customerIds = await customerIdsFor(payload, email)

  const perCustomer = await Promise.all(
    customerIds.map(async (customer) => {
      const [subscriptions, invoices] = await Promise.all([
        stripe.subscriptions.list({
          customer,
          status: 'all',
          limit: 10,
          expand: [
            'data.default_payment_method',
            'data.latest_invoice',
            'data.customer.invoice_settings.default_payment_method',
          ],
        }),
        stripe.invoices.list({ customer, limit: 12 }),
      ])
      return { subscriptions: subscriptions.data, invoices: invoices.data }
    }),
  )

  // Each plan price once, with its other currencies (too deep to expand in the list above).
  const priceIds = [
    ...new Set(
      perCustomer.flatMap((c) => c.subscriptions.map((s) => s.items.data[0]?.price.id)).filter(Boolean),
    ),
  ] as string[]
  const prices = new Map(
    await Promise.all(
      priceIds.map(
        async (id) => [id, await stripe.prices.retrieve(id, { expand: ['currency_options'] })] as const,
      ),
    ),
  )

  const subscriptions: BillingSubscription[] = await Promise.all(
    perCustomer
      .flatMap((c) => c.subscriptions)
      // Checkouts that never completed aren't subscriptions the customer knows about.
      .filter((s) => s.status !== 'incomplete_expired')
      .map(async (subscription) => {
        const planId = await findPlanId(payload, subscription)
        const plan = planId
          ? await payload.findByID({ collection: 'plans', id: planId, depth: 0, disableErrors: true })
          : null
        const item = subscription.items.data[0]
        const customer =
          typeof subscription.customer === 'object' && !subscription.customer.deleted
            ? subscription.customer
            : null
        return {
          id: subscription.id,
          customerId: idOf(subscription.customer) ?? '',
          planName: plan?.name ?? 'T sign',
          perUser: Boolean(plan?.perUser),
          seats: plan?.perUser ? (item?.quantity ?? 1) : null,
          interval: item?.price.recurring?.interval === 'year' ? 'year' : 'month',
          price: priceOf(subscription, prices.get(item?.price.id ?? '')),
          state: subscriptionState(null, subscription),
          nextPayment: await nextPaymentOf(stripe, subscription),
          card:
            cardOf(subscription.default_payment_method) ??
            cardOf(customer?.invoice_settings?.default_payment_method),
          startedAt: iso(subscription.start_date)!,
          endedAt: iso(subscription.ended_at),
        }
      }),
  )

  // Live subscriptions first, then ended ones, newest first within each.
  const ended = (s: BillingSubscription) => s.state.kind === 'canceled'
  subscriptions.sort((a, b) => Number(ended(a)) - Number(ended(b)))

  const invoices: BillingInvoice[] = perCustomer
    .flatMap((c) => c.invoices)
    .filter((invoice) => invoice.status === 'paid' || invoice.status === 'open')
    .sort((a, b) => b.created - a.created)
    .slice(0, 12)
    .map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      date: iso(invoice.created)!,
      total: { amount: fromMinorUnits(invoice.total, invoice.currency), currency: invoice.currency.toUpperCase() },
      status: invoice.status!,
      url: invoice.hosted_invoice_url ?? null,
      pdf: invoice.invoice_pdf ?? null,
    }))

  return { subscriptions, invoices }
}

/** Whether `subscriptionId` belongs to one of this email's customers, and which. */
export async function ownedSubscription(payload: Payload, email: string, subscriptionId: string) {
  if (!/^sub_[A-Za-z0-9]+$/.test(subscriptionId)) return null
  const subscription = await getStripe()
    .subscriptions.retrieve(subscriptionId)
    .catch(() => null)
  const customerId = idOf(subscription?.customer)
  if (!subscription || !customerId) return null
  const owned = await customerIdsFor(payload, email)
  return owned.includes(customerId) ? { subscription, customerId } : null
}
