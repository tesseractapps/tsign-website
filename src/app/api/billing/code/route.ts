import { NextResponse } from 'next/server'

import { isEmail } from '@/lib/account-details'
import { customerIdsFor } from '@/lib/billing-account'
import { renderCodeEmail } from '@/lib/email'
import { issueCode } from '@/lib/email-codes'
import { normalizeEmail, OTP_LENGTH, OTP_RESEND_MS } from '@/lib/email-otp'
import { getPayloadClient } from '@/lib/payload'
import { overEmailCheckLimit } from '@/lib/rate-limit'

/** Sign-in attempts allowed per IP per hour. */
const ATTEMPTS_PER_IP_PER_HOUR = 10

/**
 * Emails a one-time code for signing in to /billing. The answer is the same whether or not the
 * email has a subscription, so the page can't be used to find out who's a customer; only emails
 * with one are actually sent a code.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null
  const email = typeof body?.email === 'string' ? normalizeEmail(body.email).slice(0, 320) : ''
  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Enter an email like name@company.com.' }, { status: 400 })
  }

  const payload = await getPayloadClient()
  if (await overEmailCheckLimit(payload, request, ATTEMPTS_PER_IP_PER_HOUR)) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Try again in an hour.' },
      { status: 429 },
    )
  }

  const sent = { ok: true, length: OTP_LENGTH, resendIn: OTP_RESEND_MS / 1000 }
  const customers = await customerIdsFor(payload, email).catch((error: unknown) => {
    payload.logger.error({ err: error }, 'Billing sign-in: looking up the customer failed')
    return null
  })
  if (customers === null) {
    return NextResponse.json(
      { error: 'We couldn’t check your email just now. Please try again.' },
      { status: 502 },
    )
  }
  if (!customers.length) return NextResponse.json(sent)

  const result = await issueCode(payload, email, 'billing', async (code, minutes) => {
    await payload.sendEmail({
      to: email,
      ...(await renderCodeEmail(payload, 'billingCode', email, code, minutes)),
    })
  })
  if (!result.ok) {
    const { status, ok: _ok, ...rest } = result
    return NextResponse.json(rest, { status })
  }
  return NextResponse.json(sent)
}
