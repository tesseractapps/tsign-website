import { NextResponse } from 'next/server'
import type Stripe from 'stripe'

import {
  accountMetadata,
  EMAIL_EXISTS,
  fullName,
  identifiersFor,
  parseAccountDetails,
  validateAccountDetails,
  type AccountDetails,
} from '@/lib/account-details'
import { verifyEmailToken } from '@/lib/email-otp'
import { createSubscriptionCheckout, planCheckoutPrice } from '@/lib/checkout-session'
import { emailHasAccount } from '@/lib/existing-account'
import { currencyForCountry } from '@/lib/currencies'
import { getCurrencies, getPayloadClient, getSignupCountries } from '@/lib/payload'
import { parseTeamSize, teamSizeError, teamSizeRange } from '@/lib/pricing'
import { getStripe } from '@/lib/stripe'

type Body = {
  planId?: unknown
  interval?: unknown
  trial?: unknown
  /** The currency the form showed for the chosen country, e.g. `AUD`. Only checked, never trusted. */
  currency?: unknown
  teamSize?: unknown
  details?: unknown
  emailToken?: unknown
  website?: unknown
}

/**
 * Creates the Stripe customer from the account form, so Checkout opens with the name, address and
 * tax IDs already filled in.
 */
async function createStripeCustomer(details: AccountDetails, metadata: Record<string, string>) {
  const isOrg = details.accountType === 'organisation'
  const { address } = details
  const params: Stripe.CustomerCreateParams = {
    email: details.email,
    name: isOrg ? details.organisationName : fullName(details),
    ...(isOrg
      ? { business_name: details.organisationName }
      : { individual_name: fullName(details) }),
    phone: details.phone,
    address: {
      line1: address.line1,
      line2: address.line2 || undefined,
      city: address.city,
      state: address.state || undefined,
      postal_code: address.postalCode || undefined,
      country: address.country,
    },
    metadata,
  }

  const taxIds = identifiersFor(address.country)
    .filter((id) => id.stripeType && details.identifiers[id.key])
    .map((id) => ({ type: id.stripeType!, value: details.identifiers[id.key]! }))

  const stripe = getStripe()
  if (taxIds.length === 0) return stripe.customers.create(params)
  try {
    return await stripe.customers.create({ ...params, tax_id_data: taxIds })
  } catch (error) {
    // Stripe rejects tax IDs it can't validate. They're still saved in Payload and metadata.
    if ((error as Stripe.errors.StripeError).type !== 'StripeInvalidRequestError') throw error
    return stripe.customers.create(params)
  }
}

/** Creates a Stripe Checkout Session for a plan, with or without the free trial. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Body
  const interval = body.interval === 'year' ? 'year' : body.interval === 'month' ? 'month' : null
  const planId =
    typeof body.planId === 'number' || typeof body.planId === 'string' ? body.planId : null

  if (!planId || !interval) {
    return NextResponse.json({ error: 'Choose a plan and billing period.' }, { status: 400 })
  }

  // Honeypot filled: a bot, so don't create anything.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json(
      { error: 'Could not start checkout. Please try again.' },
      { status: 400 },
    )
  }

  // Only active countries (Billing → Countries) can buy; others fail validation.
  const details = parseAccountDetails(body.details, await getSignupCountries())
  const errors = validateAccountDetails(details)
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', errors },
      { status: 400 },
    )
  }
  if (!verifyEmailToken(body.emailToken, details.email)) {
    return NextResponse.json(
      {
        error: 'Please verify your email address.',
        errors: { email: 'Verify this email to continue.' },
      },
      { status: 400 },
    )
  }

  const payload = await getPayloadClient()
  // Checked again here: an email can get an account after it was verified on this form.
  if (await emailHasAccount(payload, details.email)) {
    return NextResponse.json(
      { error: EMAIL_EXISTS, code: 'email_exists', errors: { email: EMAIL_EXISTS } },
      { status: 409 },
    )
  }

  const plan = await payload.findByID({ collection: 'plans', id: planId, disableErrors: true })
  if (!plan || plan.active === false)
    return NextResponse.json({ error: 'That plan is no longer available.' }, { status: 404 })

  const range = teamSizeRange(plan)
  // Individual plans are for one person; per-user (team) plans are for organisations.
  if (details.accountType !== (range ? 'organisation' : 'individual')) {
    return NextResponse.json({ error: 'Those details don’t match this plan.' }, { status: 400 })
  }
  const teamSize = range ? parseTeamSize(body.teamSize, range) : 1
  if (!teamSize) {
    const message = teamSizeError(range!)
    return NextResponse.json({ error: message, errors: { teamSize: message } }, { status: 400 })
  }

  // The form's country decides the currency (Billing → Countries), whatever the page showed.
  const billed = currencyForCountry(await getCurrencies(), details.address.country)
  if (typeof body.currency === 'string' && body.currency.toUpperCase() !== billed.code) {
    // Settings changed while the form was open: never charge an amount the form didn't show.
    return NextResponse.json(
      {
        error: `Prices for ${new Intl.DisplayNames(['en'], { type: 'region' }).of(details.address.country)} are now in ${billed.code}. Refresh the page to see them, then try again.`,
        code: 'currency_changed',
      },
      { status: 409 },
    )
  }
  const { price, currency } = planCheckoutPrice(plan, interval, billed)
  if (!price) {
    return NextResponse.json(
      { error: 'This plan is not connected to Stripe yet. Run `npm run stripe:setup`.' },
      { status: 409 },
    )
  }

  const trialDays = body.trial === true ? (plan.trialDays ?? 7) : 0
  const isOrg = details.accountType === 'organisation'
  const identifierLabels = Object.fromEntries(
    identifiersFor(details.address.country).map((id) => [id.key, id.label]),
  )

  const acceptedTermsAt = new Date().toISOString()

  // Saved before Stripe is called, so abandoned and failed checkouts keep the details too.
  const checkoutRequest = await payload.create({
    collection: 'checkout-requests',
    data: {
      accountType: details.accountType,
      firstName: details.firstName,
      lastName: details.lastName,
      email: details.email,
      phone: details.phone,
      address: details.address,
      ...(isOrg && {
        organisationName: details.organisationName,
        tradingName: details.tradingName || undefined,
        businessType: details.businessType || undefined,
        identifiers: Object.entries(details.identifiers).map(([type, value]) => ({
          type,
          label: identifierLabels[type],
          value,
        })),
      }),
      acceptedTermsAt,
      plan: plan.id,
      interval,
      currency: currency.toUpperCase(),
      trial: trialDays > 0,
      teamSize,
      status: 'pending',
    },
  })

  // On the customer, session and subscription, so every checkout, subscription and invoice webhook
  // can reach the form details. Stripe metadata values must be strings of 500 characters or fewer.
  const metadata = {
    planId: String(plan.id),
    interval,
    currency: currency.toUpperCase(),
    trial: trialDays > 0 ? 'true' : 'false',
    teamSize: String(teamSize),
    checkoutRequestId: String(checkoutRequest.id),
    ...accountMetadata(details, acceptedTermsAt),
  }

  try {
    const customer = await createStripeCustomer(details, metadata)
    const session = await createSubscriptionCheckout({
      price,
      currency,
      quantity: teamSize,
      trialDays,
      customerId: customer.id,
      isOrganisation: isOrg,
      checkoutRequestId: checkoutRequest.id,
      metadata,
    })
    await payload.update({
      collection: 'checkout-requests',
      id: checkoutRequest.id,
      data: { stripeSessionId: session.id, stripeCustomerId: customer.id },
    })
    return NextResponse.json({ url: session.url })
  } catch (error) {
    payload.logger.error({ err: error }, 'Stripe checkout session failed')
    await payload
      .update({
        collection: 'checkout-requests',
        id: checkoutRequest.id,
        data: {
          status: 'failed',
          failureReason:
            error instanceof Error ? error.message.slice(0, 500) : 'Checkout session failed',
        },
      })
      .catch(() => undefined)
    return NextResponse.json(
      { error: 'Could not start checkout. Please try again.' },
      { status: 502 },
    )
  }
}
