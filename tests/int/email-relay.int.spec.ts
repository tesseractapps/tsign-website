import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  addClient,
  checkStatus,
  EmailRelayError,
  resendVerification,
  sendBulkEmails,
  sendEmail,
} from '@/lib/email-relay'

/** Records each request and answers with `reply`. */
function mockRelay(reply: { status?: number; body?: string } = {}) {
  const calls: { url: string; init: RequestInit }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, init })
      return new Response(reply.body ?? '{"success":true}', { status: reply.status ?? 200 })
    }),
  )
  return calls
}

describe('email relay client (same calls as Apex EmailRelayService)', () => {
  beforeEach(() => {
    vi.stubEnv('EMAIL_RELAY_URL', 'https://relay.example.com/')
    vi.stubEnv('EMAIL_RELAY_API_KEY', 'test-key')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('registers a client', async () => {
    const calls = mockRelay()
    expect(await addClient('Acme', 'hello@acme.com', 'Acme Team')).toEqual({ success: true })
    expect(calls[0]!.url).toBe('https://relay.example.com/relay/client/register')
    expect(calls[0]!.init.method).toBe('POST')
    expect(calls[0]!.init.headers).toMatchObject({
      'x-api-key': 'test-key',
      'Content-Type': 'application/json',
    })
    expect(JSON.parse(calls[0]!.init.body as string)).toEqual({
      clientName: 'Acme',
      fromEmail: 'hello@acme.com',
      fromName: 'Acme Team',
    })
  })

  it('sends an email, leaving out empty attachment, CC and BCC lists', async () => {
    const calls = mockRelay()
    await sendEmail({
      fromEmail: 'hello@acme.com',
      toEmail: ['a@x.com', 'b@x.com'],
      subject: 'Hi',
      body: '<p>Hi</p>',
      attachment: [],
      ccEmail: ['c@x.com'],
      replyTo: 'customer@x.com',
    })
    expect(calls[0]!.url).toBe('https://relay.example.com/relay/dispatch')
    expect(JSON.parse(calls[0]!.init.body as string)).toEqual({
      fromEmail: 'hello@acme.com',
      toEmail: ['a@x.com', 'b@x.com'],
      subject: 'Hi',
      body: '<p>Hi</p>',
      ccEmail: ['c@x.com'],
      replyTo: 'customer@x.com',
    })
  })

  it('uploads bulk emails as a bulk-email.json file', async () => {
    const calls = mockRelay()
    await sendBulkEmails([{ toEmail: ['a@x.com'] }])
    const form = calls[0]!.init.body as FormData
    expect(calls[0]!.url).toBe('https://relay.example.com/bulk-email/upload')
    const file = form.get('file') as File
    expect(file.name).toBe('bulk-email.json')
    // jsdom's File has no text(), so read it the older way.
    const text = await new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.readAsText(file)
    })
    expect(JSON.parse(text)).toEqual([{ toEmail: ['a@x.com'] }])
    // fetch adds the multipart boundary, so no Content-Type is set by hand.
    expect(calls[0]!.init.headers).not.toHaveProperty('Content-Type')
  })

  it('checks status with the address URL-encoded, and resends verification', async () => {
    const calls = mockRelay()
    await checkStatus('a+b@x.com')
    expect(calls[0]!.url).toBe('https://relay.example.com/relay/client/verify-status/a%2Bb%40x.com')
    expect(calls[0]!.init.method).toBe('GET')
    await resendVerification('a@x.com')
    expect(calls[1]!.url).toBe('https://relay.example.com/relay/client/resend-confirm')
    expect(JSON.parse(calls[1]!.init.body as string)).toEqual({ fromEmail: 'a@x.com' })
  })

  it('reports the relay’s own error message', async () => {
    mockRelay({ status: 401, body: '{"message":"Invalid API key"}' })
    const error = await checkStatus('a@x.com').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(EmailRelayError)
    expect((error as EmailRelayError).status).toBe(401)
    expect((error as Error).message).toContain('401: Invalid API key')
  })

  it('needs both settings', async () => {
    vi.stubEnv('EMAIL_RELAY_API_KEY', '')
    await expect(checkStatus('a@x.com')).rejects.toThrow(
      'Set EMAIL_RELAY_URL and EMAIL_RELAY_API_KEY.',
    )
  })
})

describe('email relay as the CMS email sender', () => {
  it('reads every address format Payload and nodemailer use', async () => {
    const { addresses } = await import('@/lib/email-relay-adapter')
    expect(addresses('a@x.com')).toEqual(['a@x.com'])
    expect(addresses('a@x.com, B <b@x.com>')).toEqual(['a@x.com', 'b@x.com'])
    expect(addresses({ address: 'c@x.com', name: 'C' })).toEqual(['c@x.com'])
    expect(addresses(['a@x.com', { address: 'c@x.com', name: 'C' }])).toEqual([
      'a@x.com',
      'c@x.com',
    ])
    expect(addresses(undefined)).toEqual([])
  })
})
