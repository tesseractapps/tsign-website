/**
 * Client for TesseractApps' email relay, the service Salesforce sends T sign email through
 * (`EmailRelayService` in Apex). Same endpoints and payloads:
 *
 * - `addClient` registers a sender (organisation, from address, display name); the relay then
 *   emails that address a confirmation link.
 * - `checkStatus` and `resendVerification` follow up on that confirmation.
 * - `sendEmail` sends one email from a confirmed sender; `sendBulkEmails` uploads many at once.
 *
 * Settings: `EMAIL_RELAY_URL` (the relay's base URL, Apex's `Tesseract_Domain` label) and
 * `EMAIL_RELAY_API_KEY` (Apex's `EmailRelayServiceAPIKey`), sent as the `x-api-key` header.
 *
 * No `server-only` import, so Payload hooks and scripts can use it, but never import it into a
 * client component: the API key must stay on the server.
 */

/** The relay's JSON reply, as it sent it. */
export type RelayResponse = Record<string, unknown>

type RelayEmail = {
  fromEmail: string
  toEmail: string[]
  subject: string
  /** HTML body. */
  body: string
  attachment?: string[]
  ccEmail?: string[]
  bccEmail?: string[]
  /** Where replies go. The relay defaults to the sender. (Not in the Apex version; the relay takes it.) */
  replyTo?: string
}

/** Thrown for a missing setting, a timeout, a network error or a non-2xx reply. */
export class EmailRelayError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly response?: unknown,
  ) {
    super(message)
    this.name = 'EmailRelayError'
  }
}

export const emailRelayConfigured = () =>
  Boolean(process.env.EMAIL_RELAY_URL && process.env.EMAIL_RELAY_API_KEY)

function settings() {
  const url = process.env.EMAIL_RELAY_URL?.trim().replace(/\/+$/, '')
  const apiKey = process.env.EMAIL_RELAY_API_KEY?.trim()
  if (!url || !apiKey) throw new EmailRelayError('Set EMAIL_RELAY_URL and EMAIL_RELAY_API_KEY.')
  return { url, apiKey }
}

/** Sends a request and reads the JSON reply; errors carry the relay's own message when it has one. */
async function request(
  method: 'GET' | 'POST',
  path: string,
  init: { json?: unknown; form?: FormData; timeoutMs?: number } = {},
): Promise<RelayResponse> {
  const { url, apiKey } = settings()
  const headers: Record<string, string> = { 'x-api-key': apiKey, Accept: 'application/json' }
  let body: BodyInit | undefined
  if (init.json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(init.json)
  } else if (init.form) {
    // fetch sets the multipart boundary itself.
    body = init.form
  }

  let res: Response
  try {
    res = await fetch(`${url}${path}`, {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(init.timeoutMs ?? 30_000),
      cache: 'no-store',
    })
  } catch (error) {
    const reason =
      error instanceof Error && error.name === 'TimeoutError'
        ? 'timed out'
        : error instanceof Error
          ? error.message
          : String(error)
    throw new EmailRelayError(`Email relay ${method} ${path} failed: ${reason}`)
  }

  const text = await res.text()
  let parsed: unknown = text
  try {
    parsed = text ? JSON.parse(text) : {}
  } catch {
    // Not JSON: keep the text for the error.
  }
  if (!res.ok) {
    const detail =
      parsed && typeof parsed === 'object'
        ? ((parsed as Record<string, unknown>).message ?? (parsed as Record<string, unknown>).error)
        : parsed
    throw new EmailRelayError(
      `Email relay ${method} ${path} returned ${res.status}${detail ? `: ${String(detail).slice(0, 300)}` : ''}`,
      res.status,
      parsed,
    )
  }
  return parsed && typeof parsed === 'object' ? (parsed as RelayResponse) : { body: parsed }
}

/** Registers a sender; the relay emails `fromEmail` a link to confirm it. */
export const addClient = (clientName: string, fromEmail: string, fromName: string) =>
  request('POST', '/relay/client/register', { json: { clientName, fromEmail, fromName } })

/** Sends one email from a confirmed sender. Empty attachment, CC and BCC lists are left out. */
export function sendEmail(email: RelayEmail) {
  const { attachment, ccEmail, bccEmail, replyTo, ...required } = email
  return request('POST', '/relay/dispatch', {
    json: {
      ...required,
      ...(attachment?.length && { attachment }),
      ...(ccEmail?.length && { ccEmail }),
      ...(bccEmail?.length && { bccEmail }),
      ...(replyTo && { replyTo }),
    },
  })
}

/** Uploads many emails at once, as a `bulk-email.json` file. Allows two minutes, as Apex does. */
export function sendBulkEmails(emails: unknown[]) {
  const form = new FormData()
  form.append(
    'file',
    new Blob([JSON.stringify(emails)], { type: 'application/json' }),
    'bulk-email.json',
  )
  return request('POST', '/bulk-email/upload', { form, timeoutMs: 120_000 })
}

/** Whether a sender has confirmed its address yet. */
export const checkStatus = (fromEmail: string) =>
  request('GET', `/relay/client/verify-status/${encodeURIComponent(fromEmail)}`)

/** Sends the sender confirmation email again. */
export const resendVerification = (fromEmail: string) =>
  request('POST', '/relay/client/resend-confirm', { json: { fromEmail } })
