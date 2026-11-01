import { NextResponse } from 'next/server'

import { visitorCountry } from '@/lib/visitor-country'

/**
 * The visitor's country, so the checkout form can preselect it. Pages are static per currency, so
 * the form asks for it rather than having it rendered in.
 */
export function GET(request: Request) {
  return NextResponse.json(
    { country: visitorCountry(request.headers) },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
