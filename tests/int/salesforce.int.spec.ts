// @vitest-environment node
import { createVerify, generateKeyPairSync } from 'node:crypto'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()

type Call = { url: string; init: RequestInit }

function mockFetch(responses: { status: number; body: unknown }[]) {
  const calls: Call[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, init })
      const next = responses.shift() ?? { status: 500, body: {} }
      return new Response(JSON.stringify(next.body), { status: next.status })
    }),
  )
  return calls
}

const token = {
  status: 200,
  body: { access_token: '00Dtoken', instance_url: 'https://acme.my.salesforce.com' },
}

describe('salesforce', () => {
  beforeEach(() => {
    vi.resetModules()
    process.env.SALESFORCE_CONSUMER_KEY = 'consumer-key'
    process.env.SALESFORCE_USERNAME = 'integration@example.com.sandbox'
    // As stored in a single-line env var.
    process.env.SALESFORCE_PRIVATE_KEY = pem.replace(/\n/g, '\\n')
    process.env.SALESFORCE_LOGIN_URL = 'https://test.salesforce.com'
  })
  afterEach(() => vi.unstubAllGlobals())

  it('signs a fresh RS256 assertion and posts the raw Stripe event', async () => {
    const calls = mockFetch([token, { status: 200, body: {} }])
    const { sendToSalesforce } = await import('@/lib/salesforce')
    await sendToSalesforce('{"id":"evt_1","type":"checkout.session.completed"}')

    expect(calls[0].url).toBe('https://test.salesforce.com/services/oauth2/token')
    const form = new URLSearchParams(String(calls[0].init.body))
    expect(form.get('grant_type')).toBe('urn:ietf:params:oauth:grant-type:jwt-bearer')
    const [header, claims, signature] = form.get('assertion')!.split('.')
    expect(JSON.parse(Buffer.from(header, 'base64url').toString())).toEqual({
      alg: 'RS256',
      typ: 'JWT',
    })
    const payload = JSON.parse(Buffer.from(claims, 'base64url').toString())
    expect(payload).toMatchObject({
      iss: 'consumer-key',
      sub: 'integration@example.com.sandbox',
      aud: 'https://test.salesforce.com',
    })
    const now = Math.floor(Date.now() / 1000)
    expect(payload.exp).toBeGreaterThan(now)
    expect(payload.exp).toBeLessThanOrEqual(now + 300)
    const valid = createVerify('RSA-SHA256')
      .update(`${header}.${claims}`)
      .verify(publicKey, Buffer.from(signature, 'base64url'))
    expect(valid).toBe(true)

    expect(calls[1].url).toBe('https://acme.my.salesforce.com/services/apexrest/stripe/v2/')
    expect((calls[1].init.headers as Record<string, string>).Authorization).toBe('Bearer 00Dtoken')
    expect(calls[1].init.body).toBe('{"id":"evt_1","type":"checkout.session.completed"}')
  })

  it('reuses the token, and gets a new one once on a 401', async () => {
    const calls = mockFetch([
      token,
      { status: 200, body: {} },
      { status: 401, body: [{ errorCode: 'INVALID_SESSION_ID' }] },
      token,
      { status: 200, body: {} },
    ])
    const { sendToSalesforce } = await import('@/lib/salesforce')
    await sendToSalesforce('{}')
    await sendToSalesforce('{}')
    expect(calls.map((c) => c.url.split('/services/')[1])).toEqual([
      'oauth2/token',
      'apexrest/stripe/v2/',
      'apexrest/stripe/v2/',
      'oauth2/token',
      'apexrest/stripe/v2/',
    ])
  })

  it('throws with Salesforce’s reason, so Stripe retries the webhook', async () => {
    mockFetch([
      {
        status: 400,
        body: { error: 'invalid_grant', error_description: 'user hasn’t approved this consumer' },
      },
    ])
    const { sendToSalesforce } = await import('@/lib/salesforce')
    await expect(sendToSalesforce('{}')).rejects.toThrow(
      'invalid_grant user hasn’t approved this consumer',
    )
  })

  it('posts payments and patches subscription changes to updateCancelSubscription by default', async () => {
    delete process.env.SALESFORCE_STATUS_PATH
    const calls = mockFetch([
      token,
      { status: 200, body: { status: 'success' } },
      { status: 200, body: {} },
    ])
    const sf = await import('@/lib/salesforce')
    const reply = await sf.sendSubscriptionPayment({
      email: 'ann@example.com',
      invoiceAmountPaid: '24.00',
    })
    expect(reply.status).toBe(200)
    expect(calls[1].url).toBe(
      'https://acme.my.salesforce.com/services/apexrest/user/updateCancelSubscription/',
    )
    expect(calls[1].init.method).toBe('POST')
    expect(JSON.parse(String(calls[1].init.body))).toEqual({
      email: 'ann@example.com',
      invoiceAmountPaid: '24.00',
    })
    await sf.sendSubscriptionUpdate({ email: 'ann@example.com', status: 'canceled' })
    expect(calls[2].url).toBe(calls[1].url)
    expect(calls[2].init.method).toBe('PATCH')
  })

  it('uses SALESFORCE_STATUS_PATH when set (an Apex path or a full URL)', async () => {
    process.env.SALESFORCE_STATUS_PATH = 'https://acme.my.salesforce-sites.com/status'
    const calls = mockFetch([token, { status: 200, body: {} }])
    const sf = await import('@/lib/salesforce')
    await sf.sendSubscriptionUpdate({})
    expect(calls[1].url).toBe('https://acme.my.salesforce-sites.com/status')
    delete process.env.SALESFORCE_STATUS_PATH
  })

  it('throws with Salesforce’s reply when Apex refuses, for the log and a Stripe retry', async () => {
    mockFetch([
      token,
      { status: 404, body: { status: 'error', message: 'No TSign Organisation found' } },
    ])
    const sf = await import('@/lib/salesforce')
    const error = await sf.sendSubscriptionPayment({}).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(sf.SalesforceError)
    expect((error as InstanceType<typeof sf.SalesforceError>).reply?.status).toBe(404)
    expect(String(error)).toContain('No TSign Organisation found')
  })

  it('reports when it isn’t configured', async () => {
    delete process.env.SALESFORCE_PRIVATE_KEY
    const { salesforceConfigured } = await import('@/lib/salesforce')
    expect(salesforceConfigured()).toBe(false)
  })
})

describe('salesforce duplicate email check', () => {
  beforeEach(() => {
    vi.resetModules()
    process.env.SALESFORCE_CONSUMER_KEY = 'consumer-key'
    process.env.SALESFORCE_USERNAME = 'integration@example.com.sandbox'
    process.env.SALESFORCE_PRIVATE_KEY = pem.replace(/\n/g, '\\n')
    process.env.SALESFORCE_LOGIN_URL = 'https://test.salesforce.com'
  })
  afterEach(() => vi.unstubAllGlobals())

  it('asks Apex by email, and reads duplicate and not_found', async () => {
    const calls = mockFetch([
      token,
      {
        status: 200,
        body: { status: 'duplicate', message: 'An account with this email already exists.' },
      },
      { status: 200, body: { status: 'not_found' } },
    ])
    const { checkEmailExists } = await import('@/lib/salesforce')
    expect(await checkEmailExists('a+b@example.com')).toBe(true)
    expect(await checkEmailExists('new@example.com')).toBe(false)
    expect(calls[1].url).toBe(
      'https://acme.my.salesforce.com/services/apexrest/user/checkDuplicate/?email=a%2Bb%40example.com',
    )
    expect((calls[1].init.headers as Record<string, string>).Authorization).toBe('Bearer 00Dtoken')
    // The token is reused.
    expect(calls).toHaveLength(3)
  })

  it('gets a new token when the saved one is rejected', async () => {
    const calls = mockFetch([
      token,
      { status: 401, body: [{ errorCode: 'INVALID_SESSION_ID' }] },
      token,
      { status: 200, body: { status: 'not_found' } },
    ])
    const { checkEmailExists } = await import('@/lib/salesforce')
    expect(await checkEmailExists('new@example.com')).toBe(false)
    expect(calls.map((c) => c.url.split('/services/')[1]?.split('?')[0])).toEqual([
      'oauth2/token',
      'apexrest/user/checkDuplicate/',
      'oauth2/token',
      'apexrest/user/checkDuplicate/',
    ])
  })

  it('throws when Salesforce can’t answer, so sign-up can carry on', async () => {
    mockFetch([token, { status: 500, body: { status: 'error', message: 'boom' } }])
    const { checkEmailExists } = await import('@/lib/salesforce')
    await expect(checkEmailExists('new@example.com')).rejects.toThrow(
      'duplicate check failed (500)',
    )
  })
})

describe('salesforce active user check', () => {
  beforeEach(() => {
    vi.resetModules()
    process.env.SALESFORCE_CONSUMER_KEY = 'consumer-key'
    process.env.SALESFORCE_USERNAME = 'integration@example.com.sandbox'
    process.env.SALESFORCE_PRIVATE_KEY = pem.replace(/\n/g, '\\n')
    process.env.SALESFORCE_LOGIN_URL = 'https://test.salesforce.com'
  })
  afterEach(() => vi.unstubAllGlobals())

  it('reads Apex’s answers: an active user with their name, or no active user', async () => {
    const calls = mockFetch([
      token,
      {
        status: 200,
        body: {
          status: 'success',
          firstName: 'Adam',
          lastName: 'Smith',
          message: 'Active user found.',
        },
      },
      {
        status: 404,
        body: { status: 'not_found', message: 'No active user found with this email.' },
      },
      { status: 200, body: { isActive: false } },
    ])
    const { checkActiveUser } = await import('@/lib/salesforce')
    expect(await checkActiveUser('a+b@x.com')).toEqual({ status: 'active', name: 'Adam Smith' })
    expect(await checkActiveUser('a@x.com')).toEqual({ status: 'not_found', name: null })
    expect(await checkActiveUser('a@x.com')).toEqual({ status: 'inactive', name: null })
    expect(calls[1].url).toBe(
      'https://acme.my.salesforce.com/services/apexrest/user/checkActiveUser/?email=a%2Bb%40x.com',
    )
    expect(calls[1].init.method).toBe('GET')
  })

  it('throws on an answer it doesn’t know, or when the endpoint is missing', async () => {
    mockFetch([
      token,
      { status: 200, body: { status: 'maybe' } },
      {
        status: 404,
        body: [{ errorCode: 'NOT_FOUND', message: 'Could not find a match for URL' }],
      },
    ])
    const { checkActiveUser } = await import('@/lib/salesforce')
    await expect(checkActiveUser('a@x.com')).rejects.toThrow('active user check failed (200)')
    await expect(checkActiveUser('a@x.com')).rejects.toThrow('active user check failed (404)')
  })
})
