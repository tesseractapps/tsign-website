import { NextResponse } from 'next/server'

import { site } from '@/lib/site'

/** Existing users sign in on the T sign app itself. */
export function GET() {
  return NextResponse.redirect(site.appUrl, 307)
}
