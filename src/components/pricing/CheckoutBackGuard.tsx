'use client'

import { useEffect } from 'react'

/**
 * Browser-back handling around Stripe. History after a checkout looks like:
 *
 *   pricing → Stripe Checkout → status (→ billing portal → status) → …
 *
 * Pressing Back on a status page would reopen Stripe. Instead, the status page adds a same-URL
 * "guard" entry under itself; landing on it (one Back press) jumps straight back to the pricing
 * entry the checkout started from, skipping every Stripe page in between. Back from there then
 * continues to whatever came before pricing.
 *
 * Positions come from `history.length`: a page that was just navigated to is the last entry. (The
 * Navigation API can't help, since it hides entries on the far side of Stripe's cross-origin pages.)
 */

const PRICING_ENTRY_KEY = 'tsign:pricing-entry'
const STATE_KEY = 'tsignCheckout'
const INDEX_KEY = 'tsignIndex'
/** Ignore a remembered pricing entry from an old checkout. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000

type HistoryState = Record<string, unknown> | null

/** Call on the pricing page just before redirecting to Stripe Checkout. */
export function rememberPricingEntry() {
  try {
    sessionStorage.setItem(
      PRICING_ENTRY_KEY,
      JSON.stringify({ index: window.history.length - 1, at: Date.now() }),
    )
  } catch {
    // Storage blocked: Back falls back to loading /pricing.
  }
}

function pricingIndex(): number | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PRICING_ENTRY_KEY) ?? 'null') as {
      index?: unknown
      at?: unknown
    } | null
    if (typeof saved?.index !== 'number' || typeof saved.at !== 'number') return null
    return Date.now() - saved.at < MAX_AGE_MS ? saved.index : null
  } catch {
    return null
  }
}

function backToPricing(guardIndex: unknown) {
  const target = pricingIndex()
  if (typeof guardIndex === 'number' && target !== null && target < guardIndex) {
    // Jump to the original pricing entry, past the Stripe pages.
    window.history.go(target - guardIndex)
    return
  }
  // Pricing wasn't where this checkout started (or storage is blocked): show pricing in place.
  window.location.replace('/pricing')
}

let listening = false

/** Render on pages that Stripe returns to (checkout success and cancel, and the portal's return). */
export function CheckoutBackGuard() {
  useEffect(() => {
    const state = (window.history.state ?? {}) as Record<string, unknown>
    // Coming back to this entry later (Back from home, or a reload): it's already guarded.
    if (state[STATE_KEY] !== 'top') {
      // Just navigated here, so this entry is the last one in history.
      const index = window.history.length - 1
      window.history.replaceState({ ...state, [STATE_KEY]: 'guard', [INDEX_KEY]: index }, '')
      window.history.pushState({ ...(window.history.state ?? {}), [STATE_KEY]: 'top' }, '')
    }
    if (listening) return
    listening = true
    // Stays installed for the document's lifetime: a quick double Back can arrive mid-navigation.
    window.addEventListener('popstate', (event) => {
      const entry = event.state as HistoryState
      if (entry?.[STATE_KEY] === 'guard') backToPricing(entry[INDEX_KEY])
    })
  }, [])

  return null
}
