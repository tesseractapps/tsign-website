import 'server-only'

import type { Payload } from 'payload'

import {
  codeMatches,
  generateCode,
  hashCode,
  OTP_LENGTH,
  OTP_MAX_ATTEMPTS,
  OTP_MAX_PER_HOUR,
  OTP_RESEND_MS,
  OTP_TTL_MS,
} from './email-otp'

/** What a code is for. Each has its own codes, so asking for one never cancels the other. */
type CodePurpose = 'signup' | 'billing'

type Failure = { ok: false; status: number; error: string; resendIn?: number }

/**
 * Creates a one-time code for `email` and sends it with `send` (which gets the code and how many
 * minutes it lasts). Enforces the resend wait and the hourly limit per email.
 */
export async function issueCode(
  payload: Payload,
  email: string,
  purpose: CodePurpose,
  send: (code: string, minutes: number) => Promise<void>,
): Promise<{ ok: true; length: number; resendIn: number } | Failure> {
  const { docs: recent } = await payload.find({
    collection: 'email-verifications',
    where: {
      email: { equals: email },
      purpose: { equals: purpose },
      createdAt: { greater_than: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
    },
    sort: '-createdAt',
    limit: OTP_MAX_PER_HOUR,
    depth: 0,
  })

  const last = recent[0]
  const waitMs = last ? new Date(last.createdAt).getTime() + OTP_RESEND_MS - Date.now() : 0
  if (waitMs > 0) {
    const resendIn = Math.ceil(waitMs / 1000)
    return {
      ok: false,
      status: 429,
      error: `Please wait ${resendIn}s before requesting another code.`,
      resendIn,
    }
  }
  if (recent.length >= OTP_MAX_PER_HOUR) {
    return { ok: false, status: 429, error: 'Too many codes requested. Try again in an hour.' }
  }

  const code = generateCode()
  const verification = await payload.create({
    collection: 'email-verifications',
    data: {
      email,
      purpose,
      codeHash: hashCode(email, code),
      expiresAt: new Date(Date.now() + OTP_TTL_MS).toISOString(),
    },
  })

  try {
    await send(code, OTP_TTL_MS / 60_000)
  } catch (error) {
    payload.logger.error({ err: error, purpose }, 'Sending a one-time code failed')
    await payload
      .delete({ collection: 'email-verifications', id: verification.id })
      .catch(() => undefined)
    return { ok: false, status: 502, error: 'We couldn’t send the code. Please try again.' }
  }
  return { ok: true, length: OTP_LENGTH, resendIn: OTP_RESEND_MS / 1000 }
}

/**
 * Checks a code against the latest one sent for `email` and `purpose` (asking for a new code
 * invalidates the old ones). A code can be checked again after it matched, within its lifetime.
 */
export async function checkCode(
  payload: Payload,
  email: string,
  code: string,
  purpose: CodePurpose,
): Promise<{ ok: true } | Failure> {
  if (code.length !== OTP_LENGTH) {
    return { ok: false, status: 400, error: `Enter the ${OTP_LENGTH}-digit code from the email.` }
  }
  const {
    docs: [verification],
  } = await payload.find({
    collection: 'email-verifications',
    where: { email: { equals: email }, purpose: { equals: purpose } },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
  })

  if (!verification || new Date(verification.expiresAt).getTime() < Date.now()) {
    return { ok: false, status: 400, error: 'That code has expired. Request a new one.' }
  }
  if (verification.verifiedAt) return { ok: true }

  const attempts = (verification.attempts ?? 0) + 1
  if (attempts > OTP_MAX_ATTEMPTS) {
    return { ok: false, status: 429, error: 'Too many attempts. Request a new code.' }
  }

  const matches = codeMatches(email, code, verification.codeHash)
  await payload.update({
    collection: 'email-verifications',
    id: verification.id,
    data: matches ? { attempts, verifiedAt: new Date().toISOString() } : { attempts },
  })
  if (matches) return { ok: true }

  const left = OTP_MAX_ATTEMPTS - attempts
  return {
    ok: false,
    status: 400,
    error:
      left > 0
        ? `That code isn’t right. ${left} ${left === 1 ? 'try' : 'tries'} left.`
        : 'Too many attempts. Request a new code.',
  }
}
