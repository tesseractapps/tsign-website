import 'server-only'

import { cookies } from 'next/headers'

import { readToken, signToken } from './email-otp'
import { site } from './site'

/**
 * The /billing sign-in: after the emailed code checks out, a signed HttpOnly cookie holds the
 * email (and nothing else) for half an hour. `SameSite=Lax` keeps other sites' forms from using it.
 */
export const BILLING_COOKIE = 'tsign_billing'
const BILLING_SESSION_MINUTES = 30
const KIND = 'billing'

export const billingCookie = (email: string) => ({
  name: BILLING_COOKIE,
  value: signToken(KIND, email, BILLING_SESSION_MINUTES * 60_000),
  httpOnly: true,
  secure: site.url.startsWith('https://'),
  sameSite: 'lax' as const,
  path: '/',
  maxAge: BILLING_SESSION_MINUTES * 60,
})

/** The signed-in billing email, or null. */
export async function readBillingEmail() {
  return readToken(KIND, (await cookies()).get(BILLING_COOKIE)?.value)
}
