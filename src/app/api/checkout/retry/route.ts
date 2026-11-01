import { NextResponse, type NextRequest } from 'next/server'
import type Stripe from 'stripe'

import {
  createSubscriptionCheckout,
  planCheckoutPrice,
  readCheckoutCookies,
  verifyRetryToken,
} from '@/lib/checkout-session'
import { currencyForCountry } from '@/lib/currencies'
import { getCurrencies, getPayloadClient, getSignupCountries } from '@/lib/payload'
import { site } from '@/lib/site'
import { getStripe } from '@/lib/stripe'

/** Subscription statuses where the first checkout worked, so a retry must not start another one. */
const LIVE_STATUSES: Stripe.Subscription.Status[] = [
  'trialing',
  'active',
  'past_due',
  'unpaid',
  'paused',
]

const toPricing = () => NextResponse.redirect(`${site.url}/pricing`, 303)

/**
 * "Try again": opens a new Checkout Session for the same plan and the same Stripe customer, so the
 * account form doesn't have to be filled in again. Reached from the status page after a failed
 * payment (`?from=success`, using the session cookie) or from the cancel page (`?from=cancel`,
 * using the signed retry cookie). See /api/checkout/return for the cookies.
 */
export async function GET(request: NextRequest) {
  const cookies = await readCheckoutCookies()
  const fromCancel = request.nextUrl.searchParams.get('from') === 'cancel'
  const sessionId = fromCancel ? null : cookies.sessionId
  const tokenId = fromCancel ? verifyRetryToken(cookies.retry) : null
  if (!sessionId && !tokenId) return toPricing()

  const payload = await getPayloadClient()
  const {
    docs: [checkoutRequest],
  } = await payload.find({
    collection: 'checkout-requests',
    where: sessionId ? { stripeSessionId: { equals: sessionId } } : { id: { equals: tokenId } },
    limit: 1,
    depth: 0,
  })
  if (!checkoutRequest?.stripeCustomerId || !checkoutRequest.plan || !checkoutRequest.interval)
    return toPricing()

  const stripe = getStripe()

  // If the last attempt actually succeeded (or is still clearing), show that instead of charging twice.
  if (checkoutRequest.stripeSessionId) {
    const previous = await stripe.checkout.sessions
      .retrieve(checkoutRequest.stripeSessionId, { expand: ['subscription'] })
      .catch(() => null)
    const subscription = typeof previous?.subscription === 'object' ? previous.subscription : null
    if (
      previous?.status === 'complete' &&
      (!subscription || LIVE_STATUSES.includes(subscription.status))
    ) {
      return NextResponse.redirect(`${site.url}/api/checkout/return?session_id=${previous.id}`, 303)
    }
    // An abandoned session is still open for up to 24 hours: close it so only the new one can be paid.
    if (previous?.status === 'open')
      await stripe.checkout.sessions.expire(previous.id).catch(() => undefined)
  }

  const plan = await payload.findByID({
    collection: 'plans',
    id: checkoutRequest.plan as number,
    depth: 0,
    disableErrors: true,
  })
  if (!plan || plan.active === false) return toPricing()

  // Billed in the currency of the form's country, as in /api/checkout. A country that can no
  // longer sign up starts again from pricing.
  const country = checkoutRequest.address?.country
  if (!country || !(await getSignupCountries()).includes(country)) return toPricing()
  const { price, currency } = planCheckoutPrice(
    plan,
    checkoutRequest.interval,
    currencyForCountry(await getCurrencies(), country),
  )
  if (!price) return toPricing()

  // The customer's metadata already holds every form field (set by /api/checkout).
  const customer = await stripe.customers.retrieve(checkoutRequest.stripeCustomerId)
  if (customer.deleted) return toPricing()

  const trialDays = checkoutRequest.trial ? (plan.trialDays ?? 7) : 0
  // `market` is the pre-currencies key on older customers.
  const { market: _market, ...customerMetadata } = customer.metadata
  const metadata = {
    ...customerMetadata,
    planId: String(plan.id),
    interval: checkoutRequest.interval,
    currency: currency.toUpperCase(),
    trial: trialDays > 0 ? 'true' : 'false',
    teamSize: String(checkoutRequest.teamSize ?? 1),
    checkoutRequestId: String(checkoutRequest.id),
  }

  try {
    const session = await createSubscriptionCheckout({
      price,
      currency,
      quantity: checkoutRequest.teamSize ?? 1,
      trialDays,
      customerId: customer.id,
      isOrganisation: checkoutRequest.accountType === 'organisation',
      checkoutRequestId: checkoutRequest.id,
      metadata,
    })
    await payload.update({
      collection: 'checkout-requests',
      id: checkoutRequest.id,
      data: { status: 'pending', failureReason: null, stripeSessionId: session.id },
    })
    return NextResponse.redirect(session.url!, 303)
  } catch (error) {
    payload.logger.error(
      { err: error, checkoutRequestId: checkoutRequest.id },
      'Checkout retry failed',
    )
    return toPricing()
  }
}
