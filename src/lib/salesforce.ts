import 'server-only'

import { createSign } from 'node:crypto'

import { clip, logBodies, logLine } from './webhook-log'

/**
 * Salesforce integration: after a successful checkout, the Stripe webhook forwards the event to an
 * Apex REST endpoint (the first buy). Renewal payments (POST) and subscription changes (PATCH) go
 * as small JSON objects to a second endpoint (`lib/salesforce-events.ts`). Authentication is the OAuth 2.0 JWT bearer flow with an External Client App:
 * we sign a short-lived JWT with our private key (Salesforce holds the matching certificate) and
 * exchange it for an access token. No user interaction, and the key never leaves the server.
 *
 * Env:
 *   SALESFORCE_CONSUMER_KEY   the External Client App's consumer key (JWT `iss`)
 *   SALESFORCE_USERNAME       the pre-authorised Salesforce user to act as (JWT `sub`)
 *   SALESFORCE_PRIVATE_KEY    PEM private key (server.key); `\n` escapes are accepted
 *   SALESFORCE_LOGIN_URL      https://test.salesforce.com (sandbox) or https://login.salesforce.com
 *   SALESFORCE_APEX_PATH      optional, defaults to /services/apexrest/stripe/v2/
 *   SALESFORCE_DUPLICATE_PATH optional, defaults to /services/apexrest/user/checkDuplicate/
 *   SALESFORCE_ACTIVE_USER_PATH optional, defaults to /services/apexrest/user/checkActiveUser/
 *   SALESFORCE_STATUS_PATH    optional, defaults to /services/apexrest/user/updateCancelSubscription/:
 *                             renewal payments (POST) and subscription changes (PATCH). An Apex
 *                             path or a full https URL in the same org.
 */

type Token = { accessToken: string; instanceUrl: string; expires: number }

/** Salesforce sessions last at least 2 hours by default; refresh well before that (and on a 401). */
const TOKEN_TTL_MS = 60 * 60 * 1000
/** Salesforce rejects assertions whose `exp` is more than a few minutes out. */
const ASSERTION_TTL_S = 180

let cached: Token | null = null

function config() {
  const consumerKey = process.env.SALESFORCE_CONSUMER_KEY
  const username = process.env.SALESFORCE_USERNAME
  const privateKey = process.env.SALESFORCE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  if (!consumerKey || !username || !privateKey) return null
  return {
    consumerKey,
    username,
    privateKey,
    loginUrl: (process.env.SALESFORCE_LOGIN_URL || 'https://test.salesforce.com').replace(
      /\/$/,
      '',
    ),
    apexPath: process.env.SALESFORCE_APEX_PATH || '/services/apexrest/stripe/v2/',
    duplicatePath:
      process.env.SALESFORCE_DUPLICATE_PATH || '/services/apexrest/user/checkDuplicate/',
    activeUserPath:
      process.env.SALESFORCE_ACTIVE_USER_PATH || '/services/apexrest/user/checkActiveUser/',
    statusPath:
      process.env.SALESFORCE_STATUS_PATH?.trim() ||
      '/services/apexrest/user/updateCancelSubscription/',
  }
}

export const salesforceConfigured = () => config() !== null

/** Where each event goes, for the Salesforce log. */
export const salesforcePaths = () => {
  const settings = config()
  return { signup: settings?.apexPath ?? '', status: settings?.statusPath ?? '' }
}

const base64url = (value: string | Buffer) => Buffer.from(value).toString('base64url')

/** An RS256 JWT for the bearer flow, expiring in a few minutes (computed now, never by hand). */
function signAssertion({
  consumerKey,
  username,
  privateKey,
  loginUrl,
}: NonNullable<ReturnType<typeof config>>) {
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = base64url(
    JSON.stringify({
      iss: consumerKey,
      sub: username,
      aud: loginUrl,
      exp: Math.floor(Date.now() / 1000) + ASSERTION_TTL_S,
    }),
  )
  const signature = createSign('RSA-SHA256').update(`${header}.${claims}`).sign(privateKey)
  return `${header}.${claims}.${base64url(signature)}`
}

async function getToken(force = false): Promise<Token> {
  if (!force && cached && cached.expires > Date.now()) return cached
  const settings = config()
  if (!settings) throw new Error('Salesforce is not configured')

  const res = await fetch(`${settings.loginUrl}/services/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: signAssertion(settings),
    }),
    signal: AbortSignal.timeout(15_000),
  })
  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string
    instance_url?: string
    error?: string
    error_description?: string
  }
  if (!res.ok || !data.access_token || !data.instance_url) {
    throw new Error(
      `Salesforce token request failed (${res.status}): ${data.error ?? ''} ${data.error_description ?? ''}`.trim(),
    )
  }
  cached = {
    accessToken: data.access_token,
    instanceUrl: data.instance_url,
    expires: Date.now() + TOKEN_TTL_MS,
  }
  return cached
}

/**
 * Calls the org with an access token: the cached one, or a new one when there's none or it has
 * expired. If Salesforce rejects the token (revoked, or the session ended early), it gets a fresh
 * one and tries once more.
 */
async function callSalesforce(
  path: string,
  init: RequestInit,
  timeoutMs: number,
  /** What the call is for, in the logs: e.g. the Stripe event id. */
  context: Record<string, unknown> = {},
) {
  const method = init.method ?? 'GET'
  // Logged without the query (it holds the email) only when bodies are off.
  const shown = logBodies() ? path : path.split('?')[0]
  logLine('info', `[WEBSITE → SALESFORCE] ${method} ${shown}`, {
    ...context,
    ...(logBodies() && typeof init.body === 'string' && { body: clip(init.body) }),
  })
  const started = Date.now()
  for (const force of [false, true]) {
    const token = await getToken(force)
    // A path on the org, or a full URL Salesforce gave us.
    const url = /^https:\/\//.test(path) ? path : `${token.instanceUrl}${path}`
    let res: Response
    try {
      res = await fetch(url, {
        ...init,
        headers: { ...init.headers, Authorization: `Bearer ${token.accessToken}` },
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      logLine('warn', `[SALESFORCE → WEBSITE] no answer to ${method} ${shown}`, {
        ...context,
        error: error instanceof Error ? error.message : String(error),
        ms: Date.now() - started,
      })
      throw error
    }
    if (res.status === 401 && !force) {
      logLine(
        'info',
        `[SALESFORCE → WEBSITE] 401 to ${method} ${shown}: new token, trying again`,
        context,
      )
      continue
    }
    const text = await res
      .clone()
      .text()
      .catch(() => '')
    logLine(
      res.ok ? 'info' : 'warn',
      `[SALESFORCE → WEBSITE] ${res.status} to ${method} ${shown}`,
      {
        ...context,
        ms: Date.now() - started,
        ...(logBodies() || !res.ok ? { body: clip(text, 2000) } : {}),
      },
    )
    return res
  }
  throw new Error('unreachable')
}

/** Salesforce's reply to a call, kept in the Salesforce log. */
export type SalesforceReply = { status: number; body: string }

/** A call Salesforce refused or failed; carries its reply for the log. */
export class SalesforceError extends Error {
  constructor(
    message: string,
    readonly reply?: SalesforceReply,
  ) {
    super(message)
    this.name = 'SalesforceError'
  }
}

/** Sends JSON. Throws on failure, so the webhook fails and Stripe redelivers the event. */
async function sendJson(
  path: string,
  method: 'POST' | 'PATCH',
  json: string,
  context: Record<string, unknown> = {},
): Promise<SalesforceReply> {
  const res = await callSalesforce(
    path,
    { method, headers: { 'Content-Type': 'application/json' }, body: json },
    20_000,
    context,
  )
  const reply = { status: res.status, body: (await res.text().catch(() => '')).slice(0, 2000) }
  if (!res.ok) {
    throw new SalesforceError(
      `Salesforce Apex call failed (${res.status}): ${reply.body.slice(0, 500)}`,
      reply,
    )
  }
  return reply
}

function settingsOrThrow() {
  const settings = config()
  if (!settings) throw new SalesforceError('Salesforce is not configured')
  return settings
}

/** Event 1: a successful checkout (the Stripe event, with plan and subscription details). */
export async function sendToSalesforce(stripeEventJson: string, context?: Record<string, unknown>) {
  return sendJson(settingsOrThrow().apexPath, 'POST', stripeEventJson, context)
}

/** Event 2: a renewal or trial-conversion payment (`SALESFORCE_STATUS_PATH`, POST). */
export async function sendSubscriptionPayment(details: object, context?: Record<string, unknown>) {
  return sendJson(settingsOrThrow().statusPath, 'POST', JSON.stringify(details), context)
}

/** Event 3: a subscription change: cancelled, resumed, paused, plan or seats (PATCH). */
export async function sendSubscriptionUpdate(details: object, context?: Record<string, unknown>) {
  return sendJson(settingsOrThrow().statusPath, 'PATCH', JSON.stringify(details), context)
}

/**
 * Whether a T sign account already uses this email (the Apex duplicate check, which ignores case).
 * Throws when Salesforce can't answer; callers decide what that means for the visitor.
 */
export async function checkEmailExists(email: string): Promise<boolean> {
  const settings = config()
  if (!settings) throw new Error('Salesforce is not configured')

  const res = await callSalesforce(
    `${settings.duplicatePath}?${new URLSearchParams({ email })}`,
    { method: 'GET' },
    8_000,
    { purpose: 'does this email already have a T sign account (sign-up)' },
  )
  const data = (await res.json().catch(() => ({}))) as { status?: string; message?: string }
  if (res.ok && data.status === 'duplicate') return true
  if (res.ok && data.status === 'not_found') return false
  throw new Error(
    `Salesforce duplicate check failed (${res.status}): ${data.status ?? ''} ${data.message ?? ''}`.trim(),
  )
}

export type AccountStatus = 'active' | 'inactive' | 'not_found'

const inactiveWords = ['inactive', 'deactivated', 'disabled', 'suspended', 'frozen', 'locked']

/**
 * Whether the email has an active T sign account (Apex `/user/checkActiveUser/`, by email).
 * Apex answers 200 `{ status: "success", firstName, lastName, message }` for an active user, and
 * 404 `{ status: "not_found", message }` when there's no active user (inactive or no account at
 * all). An `inactive`-style status or an `active`/`isActive` boolean are read too. Throws when
 * Salesforce can't answer or says something else, so callers can say the status is unknown.
 */
export async function checkActiveUser(
  email: string,
): Promise<{ status: AccountStatus; name: string | null }> {
  const settings = config()
  if (!settings) throw new Error('Salesforce is not configured')

  const res = await callSalesforce(
    `${settings.activeUserPath}?${new URLSearchParams({ email })}`,
    { method: 'GET' },
    8_000,
    { purpose: 'is the T sign account active (/billing)' },
  )
  const data = (await res.json().catch(() => ({}))) as {
    status?: unknown
    firstName?: unknown
    lastName?: unknown
    active?: unknown
    isActive?: unknown
  }
  const status = typeof data.status === 'string' ? data.status.trim().toLowerCase() : ''
  const name =
    [data.firstName, data.lastName]
      .filter((part) => typeof part === 'string' && part.trim())
      .join(' ') || null
  // A 404 with `not_found` is Apex's answer, not a missing endpoint (that has no `status`).
  if (status === 'not_found' || status === 'notfound') return { status: 'not_found', name: null }
  if (res.ok) {
    if (status === 'success' || status === 'active') return { status: 'active', name }
    if (inactiveWords.includes(status)) return { status: 'inactive', name }
    const flag = typeof data.active === 'boolean' ? data.active : data.isActive
    if (typeof flag === 'boolean') return { status: flag ? 'active' : 'inactive', name }
  }
  throw new Error(
    `Salesforce active user check failed (${res.status}): ${JSON.stringify(data).slice(0, 300)}`,
  )
}
