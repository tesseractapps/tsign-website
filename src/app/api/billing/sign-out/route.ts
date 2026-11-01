import { NextResponse } from 'next/server'

import { BILLING_COOKIE } from '@/lib/billing-session'
import { site } from '@/lib/site'

/** Signs the browser out of /billing. */
export function POST() {
  const response = NextResponse.redirect(`${site.url}/billing`, 303)
  response.cookies.delete(BILLING_COOKIE)
  return response
}
