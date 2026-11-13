import 'server-only'

import { createHash } from 'node:crypto'
import type { Payload } from 'payload'
import type Stripe from 'stripe'

import type { SalesforceEvent, SalesforceLogStatus } from '@/collections/SalesforceLog'

import {
  sendSubscriptionPayment,
  sendSubscriptionUpdate,
  sendToSalesforce,
  SalesforceError,
  salesforcePaths,
  type SalesforceReply,
} from './salesforce'
import {
  createdByWebsite,
  isStatusChange,
  isTrialConversionOnly,
  paymentDetails,
  sameState,
  subscriptionUpdateDetails,
  trackedState,
  type TrackedState,
} from './salesforce-metadata'
import { logDetails } from './webhook-log'

/**
 * The three Stripe → Salesforce events, each sent once and in a sensible order. Salesforce doesn't
 * check for duplicates, so every send claims a unique key in the Salesforce log first
 * (Billing → Salesforce log), and the log's `state` records what Salesforce last knew.
 *
 * 1. First buy (`signup:<subscription>`): the checkout event, once per subscription.
 * 2. Payment (`payment:<invoice>`): each renewal or trial-conversion invoice, once.
 * 3. Subscription change (`subscription:<id>:<last state>><new state>`): only when a tracked field
 *    differs from what Salesforce last got, so repeated or out-of-order deliveries send nothing.
 *
 * A failed send is marked failed and rethrown, so the webhook answers 500 and Stripe redelivers it.
 */

/** A send still marked `sending` after this long is treated as failed (its request died). */
const STALE_MS = 2 * 60 * 1000

const fingerprint = (state: TrackedState | null) =>
  state ? createHash('sha256').update(JSON.stringify(state)).digest('hex').slice(0, 16) : 'none'

type LogRow = {
  id: number | string
  status: SalesforceLogStatus
  updatedAt: string
  attempts?: number | null
}

const findByKey = async (payload: Payload, key: string) =>
  (
    await payload.find({
      collection: 'salesforce-log',
      where: { key: { equals: key } },
      limit: 1,
      depth: 0,
    })
  ).docs[0] as LogRow | undefined

type Entry = {
  key: string
  event: SalesforceEvent
  email: string
  subscriptionId: string
  stripeEventId: string
  method: 'POST' | 'PATCH'
  path: string
  request: unknown
  state?: TrackedState
}

/**
 * Claims a key before sending. Null when it was already sent (or is being sent right now by another
 * delivery of the same event); otherwise the row to finish. A failed or stale send is claimed again.
 */
async function claim(payload: Payload, entry: Entry): Promise<LogRow | null> {
  const data = {
    key: entry.key,
    event: entry.event,
    status: 'sending' as const,
    attempts: 1,
    email: entry.email || undefined,
    stripeSubscriptionId: entry.subscriptionId,
    stripeEventId: entry.stripeEventId,
    method: entry.method,
    path: entry.path,
    request: entry.request as Record<string, unknown>,
    state: entry.state as Record<string, unknown> | undefined,
  }
  try {
    return (await payload.create({ collection: 'salesforce-log', data })) as LogRow
  } catch (error) {
    // The key exists (unique): decide from the earlier attempt.
    const existing = await findByKey(payload, entry.key)
    if (!existing) throw error
    if (existing.status === 'sent' || existing.status === 'covered') return null
    if (existing.status === 'sending' && Date.now() - Date.parse(existing.updatedAt) < STALE_MS) {
      return null
    }
    return (await payload.update({
      collection: 'salesforce-log',
      id: existing.id,
      data: { ...data, attempts: (existing.attempts ?? 0) + 1, error: null },
    })) as LogRow
  }
}

/**
 * Claims, sends and records the outcome. Rethrows a failure so Stripe retries the event. The
 * request and Salesforce's reply are logged by the call itself (`[WEBSITE → SALESFORCE]`,
 * `[SALESFORCE → WEBSITE]`); here only the decisions are (`[WEBSITE]`).
 */
async function deliver(
  payload: Payload,
  entry: Entry,
  send: (context: Record<string, unknown>) => Promise<SalesforceReply>,
) {
  const context = {
    stripeEventId: entry.stripeEventId,
    salesforceEvent: entry.event,
    key: entry.key,
  }
  const line = (what: string) => `[WEBSITE] salesforce ${entry.event} (${entry.key}): ${what}`
  const row = await claim(payload, entry)
  if (!row) {
    logDetails('info', context, line('already sent, skipped'))
    return 'already sent' as const
  }
  try {
    const reply = await send(context)
    await payload.update({
      collection: 'salesforce-log',
      id: row.id,
      data: { status: 'sent', responseStatus: reply.status, response: reply.body, error: null },
    })
    return 'sent' as const
  } catch (error) {
    logDetails(
      'warn',
      { ...context, error: error instanceof Error ? error.message : String(error) },
      line('failed, Stripe will retry'),
    )
    await payload.update({
      collection: 'salesforce-log',
      id: row.id,
      data: {
        status: 'failed',
        responseStatus: error instanceof SalesforceError ? (error.reply?.status ?? null) : null,
        response: error instanceof SalesforceError ? (error.reply?.body ?? null) : null,
        error: error instanceof Error ? error.message : String(error),
      },
    })
    throw error
  }
}

/** What Salesforce last knew about a subscription (events 1 and 3), or null when nothing's logged. */
async function lastKnownState(payload: Payload, subscriptionId: string) {
  const { docs } = await payload.find({
    collection: 'salesforce-log',
    where: {
      stripeSubscriptionId: { equals: subscriptionId },
      event: { in: ['signup', 'subscription'] },
      status: { in: ['sent', 'covered'] },
    },
    sort: '-updatedAt',
    limit: 1,
    depth: 0,
  })
  return (docs[0]?.state as TrackedState | undefined) ?? null
}

/**
 * Whether the first buy is logged but hasn't reached Salesforce yet (failing or in flight). Later
 * events wait (the webhook answers 500 and Stripe retries) so Salesforce has the organisation first.
 * Subscriptions with no first buy logged (from before the log) go ahead.
 */
async function firstBuyPending(payload: Payload, subscription: Stripe.Subscription) {
  // App subscriptions have no website first buy to wait for (the app reports their purchase).
  if (!createdByWebsite(subscription)) return false
  const row = await findByKey(payload, `signup:${subscription.id}`)
  return Boolean(row && row.status !== 'sent')
}

class WaitingForFirstBuy extends Error {
  constructor(subscriptionId: string) {
    super(`The first buy of ${subscriptionId} hasn't reached Salesforce yet; Stripe will retry`)
  }
}

/** Event 1: the first buy, once per subscription. `eventJson` is the enriched Stripe event. */
export function sendFirstBuy(
  payload: Payload,
  subscription: Stripe.Subscription,
  email: string,
  stripeEventId: string,
  eventJson: string,
) {
  const event = JSON.parse(eventJson) as { type: string; data: { object: { metadata?: unknown } } }
  return deliver(
    payload,
    {
      key: `signup:${subscription.id}`,
      event: 'signup',
      email,
      subscriptionId: subscription.id,
      stripeEventId,
      method: 'POST',
      path: salesforcePaths().signup,
      // The event itself is large; the log keeps its type and the details Apex reads.
      request: { type: event.type, metadata: event.data.object.metadata },
      state: trackedState(subscription),
    },
    (context) => sendToSalesforce(eventJson, context),
  )
}

/** Event 2: a renewal or trial-conversion payment, once per invoice. Other invoices are skipped. */
export async function sendPayment(
  payload: Payload,
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription,
  email: string,
  stripeEventId: string,
) {
  // Renewals and the first charge after a trial. The first invoice is event 1, and a mid-period
  // top-up (subscription_update) doesn't change the period: its seats go as event 3.
  if (invoice.billing_reason !== 'subscription_cycle') return 'not a renewal' as const
  if (await firstBuyPending(payload, subscription)) throw new WaitingForFirstBuy(subscription.id)
  const details = paymentDetails(invoice, subscription, email)
  return deliver(
    payload,
    {
      key: `payment:${invoice.id}`,
      event: 'payment',
      email,
      subscriptionId: subscription.id,
      stripeEventId,
      method: 'POST',
      path: salesforcePaths().status,
      request: details,
    },
    (context) => sendSubscriptionPayment(details, context),
  )
}

/**
 * Event 3: a subscription change, sent only when a tracked field differs from what Salesforce last
 * got. A trial that just became paid is recorded but not sent (the payment covers it).
 */
export async function sendSubscriptionChange(
  payload: Payload,
  subscription: Stripe.Subscription,
  email: string,
  event: { id: string; type: string; created: number; data: { previous_attributes?: object } },
) {
  const current = trackedState(subscription)
  const last = await lastKnownState(payload, subscription.id)
  if (!last && (await firstBuyPending(payload, subscription))) {
    throw new WaitingForFirstBuy(subscription.id)
  }
  const changed = last ? !sameState(last, current) : isStatusChange(event)
  if (!changed) return 'no change' as const

  const previous = event.data.previous_attributes as { status?: string | null } | undefined
  const previousStatus = last?.status ?? previous?.status ?? null
  const key = `subscription:${subscription.id}:${fingerprint(last)}>${fingerprint(current)}`

  if (isTrialConversionOnly(current, last, event)) {
    // Recorded, so the next change is compared with the paid state.
    await payload
      .create({
        collection: 'salesforce-log',
        data: {
          key,
          event: 'subscription',
          status: 'covered',
          email: email || undefined,
          stripeSubscriptionId: subscription.id,
          stripeEventId: event.id,
          state: current as unknown as Record<string, unknown>,
        },
      })
      .catch(() => undefined) // Already recorded by an earlier delivery.
    return 'covered by the payment' as const
  }

  const details = subscriptionUpdateDetails(subscription, email, previousStatus, event)
  return deliver(
    payload,
    {
      key,
      event: 'subscription',
      email,
      subscriptionId: subscription.id,
      stripeEventId: event.id,
      method: 'PATCH',
      path: salesforcePaths().status,
      request: details,
      state: current,
    },
    (context) => sendSubscriptionUpdate(details, context),
  )
}
