import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { CheckoutBackGuard } from '@/components/pricing/CheckoutBackGuard'
import { ButtonLink } from '@/components/ui/Button'
import { Mascot } from '@/components/ui/Mascot'
import { readCheckoutCookies, verifyRetryToken } from '@/lib/checkout-session'

export const metadata: Metadata = {
  title: 'Checkout cancelled',
  robots: { index: false },
}

type Props = { searchParams: Promise<{ retry?: string }> }

/**
 * Stripe Checkout's back link lands here via /api/checkout/return, which keeps the signed retry
 * token in a cookie rather than the URL.
 */
export default async function CheckoutCancelPage({ searchParams }: Props) {
  const [query, { retry }] = await Promise.all([searchParams, readCheckoutCookies()])
  // Older links carried the token in the URL: move it into the cookie and clean the URL.
  if (query.retry) redirect(`/api/checkout/return?retry=${encodeURIComponent(query.retry)}`)
  const canRetry = verifyRetryToken(retry) !== null

  return (
    <section className="bg-airy">
      <CheckoutBackGuard />
      <div className="container-x flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
        <Mascot pose="thinking" className="mb-6 w-[72px]" />
        <h1 className="text-4xl font-semibold">Checkout cancelled</h1>
        <p className="mt-4 text-lg">
          No worries, you haven&apos;t been charged.{' '}
          {canRetry
            ? 'Your details are saved, so you can go straight back to payment.'
            : 'Pick up where you left off whenever you’re ready.'}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {canRetry && (
            <ButtonLink
              href="/api/checkout/retry?from=cancel"
              // Opens a new Checkout Session, so never prefetch it.
              prefetch={false}
              arrow
            >
              Try again
            </ButtonLink>
          )}
          <ButtonLink href="/pricing" variant={canRetry ? 'outline' : 'primary'}>
            <ArrowLeft className="size-4" aria-hidden />
            Back to pricing
          </ButtonLink>
          {!canRetry && (
            <ButtonLink href="/" variant="outline">
              Go to home
            </ButtonLink>
          )}
        </div>
        <p className="mt-6 text-sm">
          {canRetry && (
            <>
              <Link
                href="/"
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                Go to home
              </Link>
              {' · '}
            </>
          )}
          Questions?{' '}
          <Link
            href="/contact"
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            Contact us
          </Link>
        </p>
      </div>
    </section>
  )
}
