import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, PauseCircle, XCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { CheckoutBackGuard } from '@/components/pricing/CheckoutBackGuard'
import { ButtonLink } from '@/components/ui/Button'
import { Mascot } from '@/components/ui/Mascot'
import { readCheckoutCookies } from '@/lib/checkout-session'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { getPayloadClient, currencyFromParams } from '@/lib/payload'
import { subscriptionState, type SubscriptionState as State } from '@/lib/subscription-state'
import { getStripe } from '@/lib/stripe'

// Always read live state: customers come back here from the billing portal after changes.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your subscription',
  robots: { index: false },
}

type Props = {
  searchParams: Promise<{ session_id?: string }>
  params: Promise<{ currency: string }>
}

function describe(state: State, date: (value: string) => string): { title: string; text: string } {
  switch (state.kind) {
    case 'trialing':
      return {
        title: 'Your free trial has started',
        text: `Your trial is active until ${date(state.until)}. You won't be charged before then.`,
      }
    case 'active':
      return {
        title: 'Thanks for your purchase',
        text: 'Your subscription is active and ready to use.',
      }
    case 'ending':
      return state.trial
        ? {
            title: 'Your trial won’t continue',
            text: `You've cancelled, so you won't be charged. You can keep using T sign until ${date(state.until)}.`,
          }
        : {
            title: 'Your subscription is cancelled',
            text: `It won't renew, and you keep full access until ${date(state.until)}. Changed your mind? You can renew from billing.`,
          }
    case 'canceled':
      return {
        title: 'Your subscription has ended',
        text: "You've cancelled, and you won't be charged again. You can choose a plan again any time.",
      }
    case 'failed':
      return {
        title: 'Your payment didn’t go through',
        text: "You haven't been charged and no subscription was started. Try again with the same details, or choose a different plan.",
      }
    case 'payment_issue':
      return {
        title: 'There’s a problem with your payment',
        text: "We couldn't take your last payment. Update your payment method to keep using T sign.",
      }
    case 'processing':
      return {
        title: 'Your payment is processing',
        text: "Bank payments can take a few business days to clear. We'll email you as soon as it's confirmed.",
      }
    case 'paused':
      return {
        title: 'Your subscription is paused',
        text: "You won't be charged while it's paused. Resume it from billing whenever you're ready.",
      }
  }
}

const icons = {
  trialing: { icon: CheckCircle2, tone: 'bg-success/10 text-success' },
  active: { icon: CheckCircle2, tone: 'bg-success/10 text-success' },
  ending: { icon: Clock, tone: 'bg-primary-50 text-primary' },
  canceled: { icon: XCircle, tone: 'bg-navy/[0.06] text-navy' },
  payment_issue: { icon: AlertTriangle, tone: 'bg-accent/10 text-accent' },
  failed: { icon: AlertTriangle, tone: 'bg-accent/10 text-accent' },
  processing: { icon: Clock, tone: 'bg-primary-50 text-primary' },
  paused: { icon: PauseCircle, tone: 'bg-navy/[0.06] text-navy' },
} as const

type Action = { label: string; href: string; primary?: boolean; external?: boolean }

export default async function CheckoutSuccessPage({ searchParams, params }: Props) {
  const [query, currency, { sessionId: session_id }] = await Promise.all([
    searchParams,
    currencyFromParams(params),
    readCheckoutCookies(),
  ])
  // Older links carried the session in the URL: move it into the cookie and clean the URL.
  if (query.session_id)
    redirect(`/api/checkout/return?session_id=${encodeURIComponent(query.session_id)}`)
  if (!session_id) redirect('/pricing')

  const stripe = getStripe()
  const session = await stripe.checkout.sessions
    .retrieve(session_id, { expand: ['subscription.latest_invoice'] })
    .catch(() => null)
  if (!session || session.status !== 'complete') redirect('/pricing')

  // The webhook records delayed payment failures (e.g. a bounced bank debit) on the request.
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'checkout-requests',
    where: { stripeSessionId: { equals: session_id } },
    limit: 1,
    depth: 0,
  })

  const subscription = typeof session.subscription === 'object' ? session.subscription : null
  const state = subscriptionState(session, subscription, docs[0]?.status === 'failed')
  const email = session.customer_details?.email
  const date = (value: string) => formatDate(value, currency.locale) ?? ''
  // Both read the session from the checkout cookie.
  const billingHref = '/api/billing-portal'
  const retryHref = '/api/checkout/retry?from=success'

  const { icon: Icon, tone } = icons[state.kind]
  const { title, text } = describe(state, date)

  const backToPricing: Action = { label: 'Back to pricing', href: '/pricing' }
  // Login details arrive by email, so there's no link to the app here. Failed states offer a retry.
  const actions: Action[] = {
    trialing: [{ label: 'Manage billing', href: billingHref }],
    active: [{ label: 'Manage billing', href: billingHref }],
    ending: [{ label: 'Renew or manage billing', href: billingHref }],
    processing: [{ label: 'Manage billing', href: billingHref }],
    payment_issue: [
      {
        label: 'Retry payment',
        // Stripe's page for the unpaid invoice retries the same payment; fall back to the portal.
        href: state.kind === 'payment_issue' && state.invoiceUrl ? state.invoiceUrl : billingHref,
        primary: true,
        external: true,
      },
      backToPricing,
    ],
    failed: [{ label: 'Try again', href: retryHref, primary: true }, backToPricing],
    canceled: [
      { label: 'View plans', href: '/pricing', primary: true },
      { label: 'Billing history', href: billingHref },
    ],
    paused: [{ label: 'Resume subscription', href: billingHref, primary: true }],
  }[state.kind]

  const links: Action[] = [
    ...(state.kind === 'payment_issue' && state.invoiceUrl
      ? [{ label: 'Update payment method', href: billingHref }]
      : []),
    ...(actions.some((a) => a.href === '/pricing') ? [] : [backToPricing]),
    { label: 'Go to home', href: '/' },
  ]

  return (
    <section className="bg-airy">
      <CheckoutBackGuard />
      <div className="container-x flex min-h-[70vh] max-w-2xl flex-col items-center justify-center py-20 text-center">
        {/* The mascots celebrate a started trial or subscription; other states keep a plain icon. */}
        {state.kind === 'trialing' || state.kind === 'active' ? (
          <Mascot pose="pair-waving" className="w-[220px] sm:w-[280px]" />
        ) : (
          <span className={cn('flex size-16 items-center justify-center rounded-full', tone)}>
            <Icon className="size-8" aria-hidden />
          </span>
        )}
        <h1 className="mt-6 text-4xl font-semibold md:text-5xl">{title}</h1>
        <p className="mt-5 text-lg">
          {text}
          {email && (state.kind === 'trialing' || state.kind === 'active') && (
            <>
              {' '}
              We&apos;ve sent your login details to <strong className="text-navy">{email}</strong>.
            </>
          )}
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {actions.map((action) => (
            <ButtonLink
              key={action.label}
              href={action.href}
              // API routes and Stripe pages must not be prefetched: they create sessions.
              prefetch={
                action.href.startsWith('/') && !action.href.startsWith('/api') ? undefined : false
              }
              size="lg"
              variant={action.primary ? 'primary' : 'outline'}
              arrow={action.primary && !action.external}
            >
              {action.label}
            </ButtonLink>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2">
          {links.map((link) => (
            <ButtonLink
              key={link.label}
              href={link.href}
              prefetch={link.href.startsWith('/api') ? false : undefined}
              variant="ghost"
              size="sm"
            >
              {link.href === '/pricing' && <ArrowLeft className="size-4" aria-hidden />}
              {link.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  )
}
