import 'server-only'

import Stripe from 'stripe'

let client: Stripe | null = null

/** Lazily created so pages that don't touch billing work without Stripe keys. */
export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
    client = new Stripe(key, { appInfo: { name: 'tsign-website' } })
  }
  return client
}
