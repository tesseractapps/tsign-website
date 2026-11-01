import { NextResponse } from 'next/server'

import { billingCookie } from '@/lib/billing-session'
import { checkCode } from '@/lib/email-codes'
import { normalizeEmail } from '@/lib/email-otp'
import { getPayloadClient } from '@/lib/payload'

/** Checks a /billing sign-in code and, if it's right, signs the browser in for half an hour. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown
    code?: unknown
  } | null
  const email = typeof body?.email === 'string' ? normalizeEmail(body.email) : ''
  const code = typeof body?.code === 'string' ? body.code.replace(/\D/g, '') : ''

  const result = email
    ? await checkCode(await getPayloadClient(), email, code, 'billing')
    : ({ ok: false, status: 400, error: 'Enter your email first.' } as const)
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })

  const response = NextResponse.json({ ok: true })
  response.cookies.set(billingCookie(email))
  return response
}
