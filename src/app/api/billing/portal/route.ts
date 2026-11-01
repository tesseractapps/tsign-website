import { NextResponse } from 'next/server'
import type Stripe from 'stripe'

import { ownedSubscription } from '@/lib/billing-account'
import { readBillingEmail } from '@/lib/billing-session'
import { getPayloadClient } from '@/lib/payload'
import { site } from '@/lib/site'
import { getStripe } from '@/lib/stripe'
import { portalConfigurationId } from '@/lib/stripe-account'

/** What a /billing button opens in the Stripe portal. */
const actions = ['card', 'cancel', 'details'] as const
type Action = (typeof actions)[number]

/**
 * Opens the Stripe Customer Portal for one of the signed-in email's subscriptions, at the step the
 * button named: updating the card, cancelling, or the portal's home (billing details, invoices,
 * renewing a cancelled subscription). A form POST, answered with a redirect to Stripe; the portal
 * comes back to /billing.
 */
export async function POST(request: Request) {
  const back = NextResponse.redirect(`${site.url}/billing`, 303)
  const email = await readBillingEmail()
  if (!email) return back

  const form = await request.formData().catch(() => null)
  const subscriptionId = String(form?.get('subscription') ?? '')
  const action = String(form?.get('action') ?? '') as Action
  if (!actions.includes(action)) return back

  const payload = await getPayloadClient()
  const owned = await ownedSubscription(payload, email, subscriptionId)
  if (!owned) return back

  const returnUrl = `${site.url}/billing`
  const flow: Stripe.BillingPortal.SessionCreateParams.FlowData | undefined =
    action === 'card'
      ? {
          type: 'payment_method_update',
          after_completion: { type: 'redirect', redirect: { return_url: returnUrl } },
        }
      : action === 'cancel'
        ? {
            type: 'subscription_cancel',
            subscription_cancel: { subscription: subscriptionId },
            after_completion: { type: 'redirect', redirect: { return_url: returnUrl } },
          }
        : undefined

  const stripe = getStripe()
  try {
    const portal = await stripe.billingPortal.sessions.create({
      customer: owned.customerId,
      configuration: await portalConfigurationId(stripe),
      return_url: returnUrl,
      ...(flow && { flow_data: flow }),
    })
    return NextResponse.redirect(portal.url, 303)
  } catch (error) {
    payload.logger.error({ err: error, action }, 'Billing portal session failed')
    return NextResponse.redirect(`${site.url}/billing?error=portal`, 303)
  }
}
