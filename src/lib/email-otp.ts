import 'server-only'

import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

export const OTP_LENGTH = 6
export const OTP_TTL_MS = 10 * 60 * 1000
export const OTP_MAX_ATTEMPTS = 5
export const OTP_RESEND_MS = 30 * 1000
export const OTP_MAX_PER_HOUR = 5
/** How long a verified email stays valid for starting checkout. */
const TOKEN_TTL_MS = 60 * 60 * 1000

const secret = () => {
  const value = process.env.PAYLOAD_SECRET
  if (!value) throw new Error('PAYLOAD_SECRET is not set')
  return value
}

const hmac = (value: string) => createHmac('sha256', secret()).update(value).digest('base64url')

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export const generateCode = () => String(randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, '0')

/** Bound to the email, so a code can't be replayed for another address. */
export const hashCode = (email: string, code: string) =>
  hmac(`otp:${normalizeEmail(email)}:${code}`)

export const codeMatches = (email: string, code: string, hash: string) =>
  safeEqual(hashCode(email, code), hash)

/**
 * A stateless, signed proof that `email` was verified, for `ttlMs`. `kind` keeps tokens for one use
 * (checkout, the billing page) from being accepted for another.
 */
export function signToken(kind: string, email: string, ttlMs: number) {
  const body = Buffer.from(
    JSON.stringify({ e: normalizeEmail(email), x: Date.now() + ttlMs }),
  ).toString('base64url')
  return `${body}.${hmac(`${kind}:${body}`)}`
}

/** The email a token from `signToken(kind, …)` proves, or null if it's forged, mangled or expired. */
export function readToken(kind: string, token: unknown): string | null {
  if (typeof token !== 'string') return null
  const [body, signature] = token.split('.')
  if (!body || !signature || !safeEqual(hmac(`${kind}:${body}`), signature)) return null
  try {
    const { e, x } = JSON.parse(Buffer.from(body, 'base64url').toString()) as {
      e?: string
      x?: number
    }
    return typeof e === 'string' && typeof x === 'number' && x > Date.now() ? e : null
  } catch {
    return null
  }
}

/** A stateless proof that `email` was verified, checked again by /api/checkout. */
export const signEmailToken = (email: string) => signToken('token', email, TOKEN_TTL_MS)

export const verifyEmailToken = (token: unknown, email: string) =>
  readToken('token', token) === normalizeEmail(email)
