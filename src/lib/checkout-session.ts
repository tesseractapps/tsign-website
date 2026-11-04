import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'

import { cookies } from 'next/headers'

import type { Plan } from '@/payload-types'

import type { Currency } from './currencies'
import { planPrice, type Interval } from './pricing'
import { site } from './site'
import { getStripe } from './stripe'

/** Tags sessions so the trial and buy-now flows can be compared in the Stripe Dashboard. */
const integrationIdentifier = {
  trial: 'tsign_pricing_trial_xwqokxoq',
  buy: 'tsign_pricing_buy_xwqokxoq',
}

/** How long the "Try again" link on the cancel page keeps working. */
const RETRY_TTL_MS = 7 * 24 * 60 * 60 * 1000

/**
 * The completed Checkout Session (status page, billing portal, retry) and the cancel page's retry
 * token live in HttpOnly cookies set by /api/checkout/return, so they never appear in a URL that
 * could be shared, bookmarked or left in browser history.
 */
export const CHECKOUT_SESSION_COOKIE = 'tsign_checkout_session'
export const CHECKOUT_RETRY_COOKIE = 'tsign_checkout_retry'
export const CHECKOUT_SESSION_TTL_SECONDS = 60 * 60 * 24
export const CHECKOUT_RETRY_TTL_SECONDS = RETRY_TTL_MS / 1000

export async function readCheckoutCookies() {
  const jar = await cookies()
  return {
    sessionId: jar.get(CHECKOUT_SESSION_COOKIE)?.value ?? null,
    retry: jar.get(CHECKOUT_RETRY_COOKIE)?.value ?? null,
  }
}

const hmac = (value: string) => {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret) throw new Error('PAYLOAD_SECRET is not set')
  return createHmac('sha256', secret).update(value).digest('base64url')
}

/**
 * Signed, expiring reference to a checkout request for the cancel page's "Try again" link. Signed
 * so nobody can reopen checkout for someone else's request (and see their prefilled details).
 */
function retryToken(checkoutRequestId: number | string) {
  const body = `${checkoutRequestId}.${Date.now() + RETRY_TTL_MS}`
  return `${body}.${hmac(`retry:${body}`)}`
}

export function verifyRetryToken(token: unknown): number | null {
  if (typeof token !== 'string') return null
  const [id, expires, signature] = token.split('.')
  if (!id || !expires || !signature) return null
  const expected = Buffer.from(hmac(`retry:${id}.${expires}`))
  const actual = Buffer.from(signature)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
  if (Number(expires) < Date.now()) return null
  return Number(id) || null
}

/**
 * The Stripe Price and currency for a plan, charging exactly what the site shows in the visitor's
 * currency. The currency is always explicit, so Stripe never converts the amount.
 */
export function planCheckoutPrice(plan: Plan, interval: Interval, currency: Currency) {
  const price = interval === 'year' ? plan.stripeYearlyPriceId : plan.stripeMonthlyPriceId
  return { price, currency: planPrice(plan, currency, interval).currency.toLowerCase() }
}

/**
 * Creates the subscription Checkout Session for a customer we've already created from the account
 * form. Used by /api/checkout and by "Try again" (/api/checkout/retry).
 */
export function createSubscriptionCheckout({
  price,
  currency,
  quantity,
  trialDays,
  customerId,
  isOrganisation,
  checkoutRequestId,
  metadata,
}: {
  price: string
  /** Lowercase ISO code: the currency the site showed. */
  currency: string
  /** Users billed: the team size for per-user plans, otherwise 1. */
  quantity: number
  trialDays: number
  customerId: string
  isOrganisation: boolean
  checkoutRequestId: number | string
  metadata: Record<string, string>
}) {
  return getStripe().checkout.sessions.create({
    mode: 'subscription',
    integration_identifier: trialDays > 0 ? integrationIdentifier.trial : integrationIdentifier.buy,
    line_items: [{ price, quantity }],
    currency,
    // Charge the price the site showed, never a converted local-currency estimate.
    adaptive_pricing: { enabled: false },
    // Collect a payment method even for trials so the subscription converts automatically.
    // payment_method_types is deliberately omitted: Stripe picks eligible methods from the Dashboard.
    payment_method_collection: 'always',
    allow_promotion_codes: true,
    // The customer carries everything from our form, so Checkout opens with the email locked and
    // the phone prefilled. Card name and billing address only prefill from a saved card.
    customer: customerId,
    // Collect only what the card needs, and keep the full address from our form on the customer
    // (Checkout's partial billing address would otherwise replace it).
    billing_address_collection: 'auto',
    customer_update: { address: 'never', name: isOrganisation ? 'auto' : 'never' },
    // Prefilled from customer.phone. Stripe returns it in E.164 format.
    phone_number_collection: { enabled: true },
    // Business tax ID for invoices. Checkout skips this step when the customer already has the tax
    // IDs from our form, and asks for one when it doesn't (no identifier given, or Stripe rejected it).
    ...(isOrganisation && { tax_id_collection: { enabled: true } }),
    // The full T sign logo and name on the payment page, instead of the account's branding (the
    // Tesseract icon). Stripe fetches the logo itself, so only from a public https address.
    branding_settings: {
      display_name: site.name,
      ...(site.url.startsWith('https://') && {
        logo: { type: 'url', url: `${site.url}/assets/logo.png` },
      }),
    },
    client_reference_id: String(checkoutRequestId),
    metadata,
    subscription_data: {
      metadata,
      ...(trialDays > 0 && {
        trial_period_days: trialDays,
        trial_settings: { end_behavior: { missing_payment_method: 'cancel' } },
      }),
    },
    // Both land on /api/checkout/return, which moves the IDs into cookies and redirects to a clean URL.
    success_url: `${site.url}/api/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site.url}/api/checkout/return?retry=${encodeURIComponent(retryToken(checkoutRequestId))}`,
  })
}
