/**
 * The Stripe account settings the site depends on, besides plan prices (`stripe-prices.ts`):
 * the webhook endpoint and the Customer Portal configuration. `npm run stripe:setup` creates or
 * updates both, so a new Stripe account only needs the dashboard settings the API can't reach
 * (branding, business details, payment methods, customer emails).
 *
 * No `server-only` import: the setup script uses it, and the billing portal route reads
 * `portalConfigurationId`.
 */
import Stripe from 'stripe'

/** Events `/api/stripe/webhook` handles. Keep in step with `npm run stripe:listen` in package.json. */
const WEBHOOK_EVENTS: Stripe.WebhookEndpointCreateParams.EnabledEvent[] = [
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
  'checkout.session.expired',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
  'invoice.paid',
  'invoice.payment_failed',
]

/** Marks the portal configuration this site manages, so it's found again in any account. */
const PORTAL_METADATA = { app: 'tsign-website' }

/**
 * Creates the webhook endpoint for `${siteUrl}/api/stripe/webhook`, or brings an existing one's
 * events, API version and status up to date. Stripe shows a signing secret only when it creates the
 * endpoint, so `secret` is set only then.
 */
export async function ensureWebhook(stripe: Stripe, siteUrl: string) {
  const url = `${siteUrl}/api/stripe/webhook`
  if (!url.startsWith('https://')) {
    throw new Error(`Stripe webhooks need a public https address; SITE_URL gives ${url}`)
  }
  const description = 'T sign website: checkout and subscription sync'
  const endpoints = await stripe.webhookEndpoints.list({ limit: 100 })
  const existing = endpoints.data.find((endpoint) => endpoint.url === url)
  if (!existing) {
    const created = await stripe.webhookEndpoints.create({
      url,
      enabled_events: WEBHOOK_EVENTS,
      api_version: Stripe.API_VERSION,
      description,
    })
    return { url, id: created.id, status: 'created' as const, secret: created.secret }
  }
  const sameEvents =
    existing.enabled_events.length === WEBHOOK_EVENTS.length &&
    WEBHOOK_EVENTS.every((event) => existing.enabled_events.includes(event))
  if (!sameEvents || existing.status !== 'enabled') {
    await stripe.webhookEndpoints.update(existing.id, {
      enabled_events: WEBHOOK_EVENTS,
      disabled: false,
      description,
    })
  }
  // An endpoint's API version can't be changed; a new endpoint is needed for that.
  const versionNote =
    existing.api_version && existing.api_version !== Stripe.API_VERSION
      ? `its API version is ${existing.api_version}, not ${Stripe.API_VERSION}: delete it in Stripe and run this again`
      : undefined
  return {
    url,
    id: existing.id,
    status:
      sameEvents && existing.status === 'enabled' ? ('unchanged' as const) : ('updated' as const),
    secret: undefined,
    versionNote,
  }
}

/**
 * Creates or updates the Customer Portal configuration that /billing (and the checkout success
 * page's "Manage billing") opens: invoice history, card, name, address, phone and tax ID, and
 * cancelling at the end of the period with a reason. Plans and team sizes can't be changed there,
 * and neither can the email: it's how customers sign in to /billing and how the T sign app knows
 * them.
 */
export async function ensurePortal(stripe: Stripe, siteUrl: string) {
  const settings = {
    business_profile: {
      privacy_policy_url: `${siteUrl}/privacy`,
      terms_of_service_url: `${siteUrl}/terms`,
    },
    default_return_url: `${siteUrl}/billing`,
    features: {
      customer_update: {
        enabled: true,
        allowed_updates: ['name', 'address', 'phone', 'tax_id'],
      },
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: {
        enabled: true,
        mode: 'at_period_end',
        proration_behavior: 'none',
        cancellation_reason: {
          enabled: true,
          options: ['too_expensive', 'switched_service', 'unused', 'other'],
        },
      },
      subscription_update: { enabled: false },
    },
    metadata: PORTAL_METADATA,
  } satisfies Stripe.BillingPortal.ConfigurationCreateParams

  const id = await portalConfigurationId(stripe, { fresh: true })
  if (id) {
    await stripe.billingPortal.configurations.update(id, settings)
    return { id, status: 'updated' as const }
  }
  const created = await stripe.billingPortal.configurations.create({
    ...settings,
    name: 'T sign website',
  })
  cachedPortalId = created.id
  return { id: created.id, status: 'created' as const }
}

let cachedPortalId: string | undefined

/**
 * The portal configuration `ensurePortal` manages, or undefined (the account's default is used).
 * Cached for the life of the server.
 */
export async function portalConfigurationId(stripe: Stripe, { fresh = false } = {}) {
  if (cachedPortalId && !fresh) return cachedPortalId
  for await (const config of stripe.billingPortal.configurations.list({
    active: true,
    limit: 100,
  })) {
    if (config.metadata?.app === PORTAL_METADATA.app) {
      cachedPortalId = config.id
      return config.id
    }
  }
  return undefined
}
