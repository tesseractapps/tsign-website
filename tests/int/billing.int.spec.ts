// @vitest-environment node
import type { Payload } from 'payload'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
process.env.PAYLOAD_SECRET ??= 'test-secret'

const { hashCode, readToken, signToken, signEmailToken, verifyEmailToken } = await import(
  '@/lib/email-otp'
)
const { checkCode, issueCode } = await import('@/lib/email-codes')

afterEach(() => vi.useRealTimers())

describe('signed email tokens', () => {
  it('prove the email, only for their own use, until they expire', () => {
    vi.useFakeTimers()
    const token = signToken('billing', 'Ann@Example.com', 60_000)
    expect(readToken('billing', token)).toBe('ann@example.com')
    // A billing session isn't a checkout proof, and the reverse.
    expect(readToken('token', token)).toBeNull()
    expect(verifyEmailToken(token, 'ann@example.com')).toBe(false)
    expect(readToken('billing', signEmailToken('ann@example.com'))).toBeNull()

    vi.advanceTimersByTime(60_001)
    expect(readToken('billing', token)).toBeNull()
  })

  it('reject tampered or malformed tokens', () => {
    const token = signToken('billing', 'ann@example.com', 60_000)
    const [body, signature] = token.split('.')
    const other = Buffer.from(JSON.stringify({ e: 'bob@example.com', x: Date.now() + 60_000 }))
      .toString('base64url')
    expect(readToken('billing', `${other}.${signature}`)).toBeNull()
    expect(readToken('billing', `${body}.x${signature!.slice(1)}`)).toBeNull()
    expect(readToken('billing', 'nonsense')).toBeNull()
    expect(readToken('billing', undefined)).toBeNull()
  })

  it('keep checkout tokens working as before', () => {
    expect(verifyEmailToken(signEmailToken('Ann@Example.com'), 'ann@example.com')).toBe(true)
  })
})

/** A Payload stand-in holding email-verifications rows in memory. */
function fakePayload(rows: Record<string, unknown>[] = []) {
  const calls = { find: [] as unknown[], deleted: [] as unknown[] }
  const payload = {
    logger: { error: vi.fn() },
    find: vi.fn(async (args: { where: unknown; limit: number }) => {
      calls.find.push(args.where)
      return { docs: rows.slice(0, args.limit) }
    }),
    create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
      const row = { id: rows.length + 1, createdAt: new Date().toISOString(), ...data }
      rows.unshift(row)
      return row
    }),
    update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => Object.assign(rows[0]!, data)),
    delete: vi.fn(async ({ id }: { id: unknown }) => {
      calls.deleted.push(id)
      return {}
    }),
  }
  return { payload: payload as unknown as Payload, rows, calls }
}

describe('one-time codes', () => {
  it('sends a code for the purpose, and keeps sign-up and billing codes apart', async () => {
    const { payload, rows, calls } = fakePayload()
    const send = vi.fn(async () => undefined)
    const result = await issueCode(payload, 'ann@example.com', 'billing', send)
    expect(result).toEqual({ ok: true, length: 6, resendIn: 30 })
    expect(rows[0]).toMatchObject({ email: 'ann@example.com', purpose: 'billing' })
    expect(send).toHaveBeenCalledWith(expect.stringMatching(/^\d{6}$/), 10)
    expect(JSON.stringify(calls.find[0])).toContain('"purpose":{"equals":"billing"}')
  })

  it('makes people wait before resending, and drops the code when the email fails', async () => {
    const { payload } = fakePayload([{ id: 1, createdAt: new Date().toISOString() }])
    const waiting = await issueCode(payload, 'ann@example.com', 'billing', async () => undefined)
    expect(waiting).toMatchObject({ ok: false, status: 429 })

    const failing = fakePayload()
    const result = await issueCode(failing.payload, 'ann@example.com', 'billing', async () => {
      throw new Error('relay down')
    })
    expect(result).toMatchObject({ ok: false, status: 502 })
    expect(failing.calls.deleted).toEqual([1])
  })

  it('checks the latest code, counting wrong tries', async () => {
    const row = {
      id: 1,
      email: 'ann@example.com',
      purpose: 'billing',
      codeHash: hashCode('ann@example.com', '123456'),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      attempts: 0,
    }
    const { payload, rows } = fakePayload([row])
    expect(await checkCode(payload, 'ann@example.com', '000000', 'billing')).toMatchObject({
      ok: false,
      error: 'That code isn’t right. 4 tries left.',
    })
    expect(await checkCode(payload, 'ann@example.com', '123456', 'billing')).toEqual({ ok: true })
    expect(rows[0]).toMatchObject({ attempts: 2, verifiedAt: expect.any(String) })
  })

  it('refuses expired codes and too many tries', async () => {
    const expired = fakePayload([
      { id: 1, codeHash: 'x', expiresAt: new Date(Date.now() - 1).toISOString() },
    ])
    expect(await checkCode(expired.payload, 'ann@example.com', '123456', 'billing')).toMatchObject({
      ok: false,
      error: 'That code has expired. Request a new one.',
    })
    const spent = fakePayload([
      { id: 1, codeHash: 'x', attempts: 5, expiresAt: new Date(Date.now() + 60_000).toISOString() },
    ])
    expect(await checkCode(spent.payload, 'ann@example.com', '123456', 'billing')).toMatchObject({
      ok: false,
      status: 429,
    })
  })
})
