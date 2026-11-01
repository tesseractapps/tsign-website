import { NextResponse } from 'next/server'

import { readCheckoutCookies } from '@/lib/checkout-session'

import { site } from '@/lib/site'
import { getStripe } from '@/lib/stripe'
import { portalConfigurationId } from '@/lib/stripe-account'

/** How long after checkout the success-page "Manage billing" link keeps working. */
const LINK_TTL_SECONDS = 60 * 60 * 24

/**
 * Opens the Stripe Customer Portal for the customer from the completed Checkout Session in the
 * checkout cookie (set by /api/checkout/return). The session ID never appears in a URL.
 * This is the POC stand-in until the signing app has real accounts and its own billing page.
 */
export async function GET() {
  const { sessionId } = await readCheckoutCookies()
  if (!sessionId) return NextResponse.redirect(`${site.url}/pricing`)

  const stripe = getStripe()
  const session = await stripe.checkout.sessions.retrieve(sessionId).catch(() => null)
  const fresh = session && Date.now() / 1000 - session.created < LINK_TTL_SECONDS
  const customer = typeof session?.customer === 'string' ? session.customer : session?.customer?.id

  if (!session || session.status !== 'complete' || !fresh || !customer) {
    return NextResponse.redirect(`${site.url}/pricing`)
  }

  const portal = await stripe.billingPortal.sessions.create({
    customer,
    // The configuration `npm run stripe:setup` made; without one, the account's default.
    configuration: await portalConfigurationId(stripe),
    return_url: `${site.url}/checkout/success`,
  })
  return NextResponse.redirect(portal.url, 303)
}
