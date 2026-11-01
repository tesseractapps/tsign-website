import { NextResponse, type NextRequest } from 'next/server'

import {
  CHECKOUT_RETRY_COOKIE,
  CHECKOUT_RETRY_TTL_SECONDS,
  CHECKOUT_SESSION_COOKIE,
  CHECKOUT_SESSION_TTL_SECONDS,
  verifyRetryToken,
} from '@/lib/checkout-session'
import { site } from '@/lib/site'

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: site.url.startsWith('https://'),
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
})

/**
 * Stripe Checkout's success and cancel URLs. Moves the session ID (or the signed retry token) into
 * an HttpOnly cookie and redirects to a clean status URL. The 303 redirect replaces this entry, so
 * it never appears in browser history.
 *
 * - `?session_id=cs_…` → `/checkout/success`
 * - `?retry=<token>`   → `/checkout/cancel`
 */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const sessionId = params.get('session_id')
  const retry = params.get('retry')

  if (sessionId && /^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    const response = NextResponse.redirect(`${site.url}/checkout/success`, 303)
    response.cookies.set(
      CHECKOUT_SESSION_COOKIE,
      sessionId,
      cookieOptions(CHECKOUT_SESSION_TTL_SECONDS),
    )
    // The checkout completed, so the cancel page's retry link no longer applies.
    response.cookies.delete(CHECKOUT_RETRY_COOKIE)
    return response
  }

  const response = NextResponse.redirect(`${site.url}/checkout/cancel`, 303)
  if (retry && verifyRetryToken(retry) !== null) {
    response.cookies.set(CHECKOUT_RETRY_COOKIE, retry, cookieOptions(CHECKOUT_RETRY_TTL_SECONDS))
  }
  return response
}
