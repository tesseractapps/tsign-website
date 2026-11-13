/**
 * Log lines for the Stripe webhook and Salesforce, readable in Vercel's logs (and pm2/journal on
 * EC2), split by direction so each can be filtered on its own:
 *   [STRIPE → WEBSITE]      what Stripe sent (each delivery, its body, or why it was refused)
 *   [WEBSITE]               what the website did with it (steps, decisions, finished)
 *   [WEBSITE → SALESFORCE]  every request to Salesforce (method, endpoint, body)
 *   [SALESFORCE → WEBSITE]  every reply from Salesforce (status, body, time taken)
 *   [WEBSITE → EMAIL]       customer emails sent
 * Lines for one delivery carry its Stripe event id (`evt_…`).
 *
 * Bodies hold customer details (name, email, address): `STRIPE_WEBHOOK_LOG_BODY=false` leaves
 * them out (a failed Salesforce reply is still logged).
 */

const MAX_BODY = 8000

export const logBodies = () => process.env.STRIPE_WEBHOOK_LOG_BODY?.trim().toLowerCase() !== 'false'

/** A JSON value cut to a size Vercel shows in full. */
export function clip(value: unknown, max = MAX_BODY) {
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  return text.length > max ? `${text.slice(0, max)}… (${text.length - max} more characters)` : text
}

/**
 * One log line: the message, then its details as JSON. Plain `console`, which Vercel's logs (and
 * pm2/journal on EC2) always capture.
 */
export function logLine(level: 'info' | 'warn' | 'error', message: string, details: object = {}) {
  const extra = Object.keys(details).length ? ` ${JSON.stringify(details)}` : ''
  console[level](`${message}${extra}`)
}

/** `logLine` with the details first, the way Payload's logger takes them. */
export const logDetails = (level: 'info' | 'warn' | 'error', details: object, message: string) =>
  logLine(level, message, details)

export type WebhookLog = ReturnType<typeof webhookLog>

/** The logger for one Stripe delivery: `log.step('name', { details })`. */
export function webhookLog(event: { id: string; type: string }) {
  const tag = { stripeEventId: event.id, stripeEventType: event.type }
  const started = Date.now()
  const prefix = `[WEBSITE] ${event.type} ${event.id}`
  return {
    tag,
    /** What Stripe sent: `[STRIPE → WEBSITE]`. */
    incoming: (name: string, details: Record<string, unknown> = {}) =>
      logLine('info', `[STRIPE → WEBSITE] ${event.type} ${event.id}: ${name}`, details),
    /** What the website did with it: `[WEBSITE]`. */
    step: (name: string, details: Record<string, unknown> = {}) =>
      logLine('info', `${prefix}: ${name}`, details),
    warn: (name: string, details: Record<string, unknown> = {}) =>
      logLine('warn', `${prefix}: ${name}`, details),
    error: (name: string, details: Record<string, unknown> = {}) =>
      logLine('error', `${prefix}: ${name}`, details),
    done: (status: number) =>
      logLine('info', `${prefix}: finished with ${status} in ${Date.now() - started} ms`),
  }
}
