import { NextResponse } from 'next/server'

import { checkCode } from '@/lib/email-codes'
import { normalizeEmail, signEmailToken } from '@/lib/email-otp'
import { getPayloadClient } from '@/lib/payload'

/** Checks a one-time code and returns a short-lived token that /api/checkout accepts as proof. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown
    code?: unknown
  } | null
  const email = typeof body?.email === 'string' ? normalizeEmail(body.email) : ''
  const code = typeof body?.code === 'string' ? body.code.replace(/\D/g, '') : ''

  const result = email
    ? await checkCode(await getPayloadClient(), email, code, 'signup')
    : ({ ok: false, status: 400, error: 'Enter your email first.' } as const)
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ ok: true, token: signEmailToken(email) })
}
