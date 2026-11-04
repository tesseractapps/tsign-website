import { NextResponse } from 'next/server'

import { EMAIL_EXISTS, isEmail } from '@/lib/account-details'
import { renderCodeEmail } from '@/lib/email'
import { issueCode } from '@/lib/email-codes'
import { normalizeEmail } from '@/lib/email-otp'
import { emailHasAccount } from '@/lib/existing-account'
import { getPayloadClient } from '@/lib/payload'
import { overEmailCheckLimit } from '@/lib/rate-limit'

/** Email checks allowed per IP per hour: each one also says whether an email has an account. */
const CHECKS_PER_IP_PER_HOUR = 10

/**
 * Emails a one-time code to verify the address entered in the pre-checkout form, unless the email
 * already has a T sign account (409 `email_exists`: the form offers sign-in instead).
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null
  const email = typeof body?.email === 'string' ? normalizeEmail(body.email).slice(0, 320) : ''
  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Enter an email like name@company.com.' }, { status: 400 })
  }

  const payload = await getPayloadClient()
  if (await overEmailCheckLimit(payload, request, CHECKS_PER_IP_PER_HOUR)) {
    return NextResponse.json(
      { error: 'Too many emails checked. Try again in an hour.' },
      { status: 429 },
    )
  }
  if (await emailHasAccount(payload, email)) {
    return NextResponse.json({ error: EMAIL_EXISTS, code: 'email_exists' }, { status: 409 })
  }

  const result = await issueCode(payload, email, 'signup', async (code, minutes) => {
    await payload.sendEmail({
      to: email,
      ...(await renderCodeEmail(payload, 'verificationCode', email, code, minutes)),
    })
  })
  if (!result.ok) {
    const { status, ok: _ok, ...rest } = result
    return NextResponse.json(rest, { status })
  }
  return NextResponse.json({ ok: true, length: result.length, resendIn: result.resendIn })
}
