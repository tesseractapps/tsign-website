/**
 * Sets up a Stripe account for the site, from the plans in the database. Run it after `npm run seed`
 * on a new account, and again whenever you want to repair things. Safe to re-run.
 *
 * 1. Plans: syncs every plan's Stripe product and Prices with its CMS prices and saves the Price IDs
 *    back onto the plan (saving a plan in the admin does the same for one plan). Switched-off plans
 *    are archived. See `src/lib/stripe-prices.ts`.
 * 2. Webhook: creates the endpoint for `SITE_URL/api/stripe/webhook` with the events the site
 *    handles, and prints its signing secret for `STRIPE_WEBHOOK_SECRET` (Stripe shows it only
 *    once). Skipped when SITE_URL isn't https (local dev uses `npm run stripe:listen`).
 * 3. Customer Portal: the configuration /billing opens. See `src/lib/stripe-account.ts`.
 *
 * The key needs write access to Products, Prices, Webhook Endpoints and Customer portal.
 *
 *   npm run stripe:setup
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { ensurePortal, ensureWebhook } from '../src/lib/stripe-account'
import {
  archivePlan,
  loadCurrencies,
  stripeFromEnv,
  syncPlanPrices,
} from '../src/lib/stripe-prices'

const stripe = stripeFromEnv()
if (!stripe) throw new Error('STRIPE_SECRET_KEY is not set')
const siteUrl = (process.env.SITE_URL || '').replace(/\/$/, '')
if (!siteUrl) throw new Error('SITE_URL is not set')

const payload = await getPayload({ config })
// Restricted keys may not read the account; the mode is enough to catch a wrong key.
const account = await stripe.accounts.retrieveCurrent().catch(() => null)
const mode = process.env.STRIPE_SECRET_KEY!.includes('_test_') ? 'test' : 'live'
payload.logger.info(
  `Stripe account: ${account?.settings?.dashboard?.display_name ?? account?.id ?? 'unknown'} (${mode} mode)`,
)

// 1. Plans
const { docs: plans } = await payload.find({
  collection: 'plans',
  sort: 'order',
  limit: 20,
  depth: 0,
})
if (!plans.length) throw new Error('No plans found. Run `npm run seed` first.')
const currencies = await loadCurrencies({ payload })

for (const plan of plans) {
  if (plan.active === false) {
    await archivePlan(stripe, plan.name)
    payload.logger.info(`Plan ${plan.name}: switched off, archived in Stripe`)
    continue
  }
  const ids = await syncPlanPrices(stripe, plan, currencies)
  // Skip the hook: it would sync the same prices again.
  await payload.update({
    collection: 'plans',
    id: plan.id,
    data: { stripeMonthlyPriceId: ids.month, stripeYearlyPriceId: ids.year },
    context: { skipStripeSync: true },
  })
  payload.logger.info(`Plan ${plan.name}: monthly ${ids.month}, yearly ${ids.year}`)
}

// 2. Webhook
let webhookSecret: string | undefined
if (siteUrl.startsWith('https://')) {
  const webhook = await ensureWebhook(stripe, siteUrl)
  webhookSecret = webhook.secret
  payload.logger.info(`Webhook ${webhook.url}: ${webhook.status}`)
  if ('versionNote' in webhook && webhook.versionNote)
    payload.logger.warn(`Webhook: ${webhook.versionNote}`)
} else {
  payload.logger.info(
    `Webhook: skipped, SITE_URL (${siteUrl}) isn't https. Use npm run stripe:listen locally.`,
  )
}

// 3. Customer Portal
const portal = await ensurePortal(stripe, siteUrl)
payload.logger.info(`Customer portal ${portal.id}: ${portal.status}`)

payload.logger.info('Stripe setup complete.')
if (webhookSecret) {
  // Printed plainly (not through the logger) so it's easy to copy. Stripe won't show it again.
  console.log(
    `\nNew webhook signing secret. Set it as STRIPE_WEBHOOK_SECRET and restart the app:\n\n  ${webhookSecret}\n`,
  )
}
process.exit(0)
