import { AlertTriangle, CreditCard, ExternalLink, FileText, LogOut, Mail, UserRound } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

import { BillingSignIn } from '@/components/billing/BillingSignIn'
import { PlanIcon } from '@/components/pricing/PlanIcon'
import { Button, ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { loadBillingAccount, type BillingSubscription, type Money } from '@/lib/billing-account'
import { readBillingEmail } from '@/lib/billing-session'
import { cn } from '@/lib/cn'
import { accountStatus } from '@/lib/existing-account'
import { formatDate } from '@/lib/format'
import { newTab } from '@/lib/links'
import { currencyFromParams, getPayloadClient, getSeo } from '@/lib/payload'
import { formatMoney } from '@/lib/pricing'

// Signed-in, per-customer data read live from Stripe: never cached.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Billing',
  robots: { index: false },
}

type Props = {
  params: Promise<{ currency: string }>
  searchParams: Promise<{ error?: string }>
}

export default async function BillingPage({ params, searchParams }: Props) {
  const [currency, query, email] = await Promise.all([
    currencyFromParams(params),
    searchParams,
    readBillingEmail(),
  ])

  if (!email) {
    return (
      <>
        <PageHero
          label="Billing"
          title="Manage your billing"
          description="Update your card, download invoices or cancel your T sign subscription."
        />
        <section className="bg-surface pb-16 md:pb-24">
          <div className="container-x relative -mt-10 max-w-lg md:-mt-14">
            <div className="card p-6 shadow-float sm:p-9">
              <h2 className="text-2xl font-semibold">Sign in to billing</h2>
              <div className="mt-6">
                <BillingSignIn />
              </div>
            </div>
            <p className="mt-6 text-center text-sm">
              Looking for your documents?{' '}
              <Link
                href="/sign-in"
                {...newTab}
                prefetch={false}
                className="font-semibold text-primary hover:underline"
              >
                Sign in to T sign →
              </Link>
            </p>
          </div>
        </section>
      </>
    )
  }

  const payload = await getPayloadClient()
  const [{ subscriptions, invoices }, account, seo] = await Promise.all([
    loadBillingAccount(payload, email),
    accountStatus(payload, email),
    getSeo(),
  ])
  const date = (value: string) => formatDate(value, currency.locale) ?? ''
  const money = ({ amount, currency: code }: Money) => formatMoney(amount, code, currency.locale)

  return (
    <>
      <PageHero
        label="Billing"
        title="Your billing"
        description={
          <>
            Signed in as{' '}
            <span className="font-semibold text-white [overflow-wrap:anywhere]">{email}</span>.
          </>
        }
      >
        <form action="/api/billing/sign-out" method="post" className="mt-7">
          <Button type="submit" variant="outline-white" size="sm">
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Button>
        </form>
      </PageHero>

      <section className="bg-surface pb-16 md:pb-24">
        <div className="container-x relative -mt-10 max-w-3xl space-y-6 md:-mt-14">
          {query.error === 'portal' && (
            <p role="alert" className="card flex items-start gap-3 p-5 text-sm text-navy">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              We couldn&apos;t open billing just now. Please try again in a moment.
            </p>
          )}

          {account && (
            <AccountCard
              status={account.status}
              name={account.name}
              email={email}
              supportEmail={seo.contactEmail}
            />
          )}

          {subscriptions.length === 0 ? (
            <div className="card p-6 shadow-float sm:p-9">
              <h2 className="text-2xl font-semibold">No subscription found</h2>
              <p className="mt-3 [overflow-wrap:anywhere]">
                We couldn&apos;t find a T sign subscription for {email}. If you subscribed with
                another email, sign out and use that one.
              </p>
              <ButtonLink href="/pricing" className="mt-6" arrow>
                View plans
              </ButtonLink>
            </div>
          ) : (
            subscriptions.map((subscription, i) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                date={date}
                money={money}
                className={i === 0 && !account ? 'shadow-float' : undefined}
              />
            ))
          )}

          {invoices.length > 0 && (
            <div className="card p-6 sm:p-9">
              <h2 className="text-xl font-semibold">Invoices</h2>
              <ul className="mt-4 divide-y divide-line">
                {invoices.map((invoice) => (
                  <li key={invoice.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
                    <FileText className="size-5 shrink-0 text-muted" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-navy">{date(invoice.date)}</p>
                      <p className="text-sm text-muted">{invoice.number ?? 'Invoice'}</p>
                    </div>
                    <p className="font-semibold text-navy tabular-nums">{money(invoice.total)}</p>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                        invoice.status === 'paid'
                          ? 'bg-success/10 text-success'
                          : 'bg-accent/10 text-accent',
                      )}
                    >
                      {invoice.status === 'paid' ? 'Paid' : 'Due'}
                    </span>
                    <span className="flex gap-4 text-sm">
                      {invoice.url && (
                        <a href={invoice.url} {...newTab} className="font-medium text-primary hover:underline">
                          {invoice.status === 'paid' ? 'View' : 'Pay'}
                        </a>
                      )}
                      {invoice.pdf && (
                        <a href={invoice.pdf} {...newTab} className="font-medium text-primary hover:underline">
                          PDF
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

const accountStates = {
  active: {
    badge: { label: 'Active', tone: 'bg-success/10 text-success' },
    text: (email: string) => `Your T sign account for ${email} is active.`,
  },
  inactive: {
    badge: { label: 'Not active', tone: 'bg-accent/10 text-accent' },
    text: () =>
      "Your T sign account isn't active, so you can't sign in right now. Contact our support team and we'll help you get back in.",
  },
  // Salesforce answers the same for an inactive account and no account at all.
  not_found: {
    badge: { label: 'Not active', tone: 'bg-accent/10 text-accent' },
    text: (email: string) =>
      `There's no active T sign account for ${email}, so you can't sign in right now. If you've just subscribed, your login details may still be on their way. Otherwise, contact our support team and we'll help you get in.`,
  },
  unknown: {
    badge: null,
    text: () => "We couldn't check your account just now. Please try again in a moment.",
  },
} as const

/** The T sign account (in Salesforce) for the signed-in email, with support details if it isn't active. */
function AccountCard({
  status,
  name,
  email,
  supportEmail,
}: {
  status: keyof typeof accountStates
  name: string | null
  email: string
  supportEmail?: string | null
}) {
  const { badge, text } = accountStates[status]
  const needsHelp = status === 'inactive' || status === 'not_found'
  return (
    <section aria-labelledby="account-heading" className="card p-6 shadow-float sm:p-9">
      <div className="flex flex-wrap items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary">
          <UserRound className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="account-heading" className="text-xl font-semibold">
            Your <span className="whitespace-nowrap">T sign</span> account
          </h2>
          {/* Long emails wrap rather than run off narrow screens. */}
          <p className="mt-0.5 text-sm text-muted [overflow-wrap:anywhere]">
            {name && (
              <>
                <span className="whitespace-nowrap">{name}</span> ·{' '}
              </>
            )}
            {email}
          </p>
        </div>
        {badge && (
          <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', badge.tone)}>
            {badge.label}
          </span>
        )}
      </div>
      <p className="mt-5 [overflow-wrap:anywhere]">{text(email)}</p>

      {status === 'active' && (
        <ButtonLink href="/sign-in" {...newTab} prefetch={false} variant="outline" className="mt-6">
          Sign in to T sign
          <ExternalLink className="size-4" aria-hidden />
        </ButtonLink>
      )}
      {needsHelp && (
        <div className="mt-6 rounded-xl bg-surface p-5">
          <p className="font-semibold text-navy">Contact support</p>
          <p className="mt-1 text-sm">
            Tell us the email above and what happened, and we&apos;ll get back to you.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/contact" size="sm">
              Send us a message
            </ButtonLink>
            {supportEmail && (
              <a
                href={`mailto:${supportEmail}?subject=${encodeURIComponent('T sign account help')}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <Mail className="size-4" aria-hidden />
                {supportEmail}
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

const badges: Record<BillingSubscription['state']['kind'], { label: string; tone: string }> = {
  trialing: { label: 'Free trial', tone: 'bg-primary-50 text-primary' },
  active: { label: 'Active', tone: 'bg-success/10 text-success' },
  ending: { label: 'Cancelled', tone: 'bg-navy/[0.06] text-navy' },
  canceled: { label: 'Ended', tone: 'bg-navy/[0.06] text-navy' },
  payment_issue: { label: 'Payment failed', tone: 'bg-accent/10 text-accent' },
  failed: { label: 'Payment failed', tone: 'bg-accent/10 text-accent' },
  processing: { label: 'Processing', tone: 'bg-primary-50 text-primary' },
  paused: { label: 'Paused', tone: 'bg-navy/[0.06] text-navy' },
}

function SubscriptionCard({
  subscription: s,
  date,
  money,
  className,
}: {
  subscription: BillingSubscription
  date: (value: string) => string
  money: (value: Money) => string
  className?: string
}) {
  const { state } = s
  const badge = badges[state.kind]
  const per = s.interval === 'year' ? 'year' : 'month'

  const status =
    state.kind === 'trialing'
      ? `Free trial until ${date(state.until)}. You won't be charged before then.`
      : state.kind === 'ending'
        ? `Cancelled. You keep access until ${date(state.until)}, and won't be charged again.`
        : state.kind === 'canceled'
          ? s.endedAt
            ? `Ended on ${date(s.endedAt)}.`
            : 'Ended.'
          : state.kind === 'payment_issue'
            ? "We couldn't take your last payment. Pay the open invoice or update your card to keep using T sign."
            : state.kind === 'processing'
              ? 'Your payment is still clearing.'
              : state.kind === 'paused'
                ? "Paused. You won't be charged while it's paused."
                : state.kind === 'failed'
                  ? "The first payment didn't go through."
                  : null

  const live = state.kind !== 'canceled' && state.kind !== 'failed'
  const canCancel = state.kind === 'trialing' || state.kind === 'active'

  return (
    <article className={cn('card p-6 sm:p-9', className)}>
      <div className="flex flex-wrap items-start gap-4">
        <PlanIcon perUser={s.perUser} />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold">{s.planName}</h2>
          <p className="mt-0.5 text-sm text-muted">
            {[
              `Billed ${s.interval === 'year' ? 'yearly' : 'monthly'}`,
              s.seats !== null && `${s.seats} ${s.seats === 1 ? 'user' : 'users'}`,
              `Since ${date(s.startedAt)}`,
            ]
              .filter(Boolean)
              .map((part, i) => (
                // Each part stays whole; lines break at the separators.
                <Fragment key={i}>
                  {i > 0 && ' · '}
                  <span className="whitespace-nowrap">{part}</span>
                </Fragment>
              ))}
          </p>
        </div>
        <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', badge.tone)}>
          {badge.label}
        </span>
      </div>

      {status && <p className="mt-5">{status}</p>}

      <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-3">
        {s.price && (
          <Detail label="Price">
            <span className="tabular-nums">{money(s.price)}</span> per {per}
          </Detail>
        )}
        {s.nextPayment && (
          <Detail label="Next payment">
            <span className="tabular-nums">{money(s.nextPayment)}</span> on {date(s.nextPayment.date)}
          </Detail>
        )}
        {s.card && live && (
          <Detail label="Card">
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="size-4 text-muted" aria-hidden />
              <span className="capitalize">{s.card.brand}</span>
              <span className="tabular-nums">•••• {s.card.last4}</span>
            </span>
            <span className="block text-sm text-muted">Expires {s.card.expires}</span>
          </Detail>
        )}
      </dl>

      <div className="mt-7 flex flex-wrap gap-3">
        {state.kind === 'payment_issue' && state.invoiceUrl && (
          <ButtonLink href={state.invoiceUrl} {...newTab} prefetch={false}>
            Pay now
            <ExternalLink className="size-4" aria-hidden />
          </ButtonLink>
        )}
        {state.kind === 'ending' && (
          <PortalButton subscription={s.id} action="details" primary>
            Keep my subscription
          </PortalButton>
        )}
        {live && (
          <PortalButton subscription={s.id} action="card" primary={canCancel}>
            Update card
          </PortalButton>
        )}
        <PortalButton subscription={s.id} action="details">
          Billing details
        </PortalButton>
        {canCancel && (
          <PortalButton subscription={s.id} action="cancel" subtle>
            Cancel subscription
          </PortalButton>
        )}
        {state.kind === 'canceled' && (
          <ButtonLink href="/pricing" variant="outline" arrow>
            View plans
          </ButtonLink>
        )}
      </div>
    </article>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-semibold text-navy">{children}</dd>
    </div>
  )
}

/** A button that opens the Stripe portal at one step, for one subscription (a form POST). */
function PortalButton({
  subscription,
  action,
  primary,
  subtle,
  children,
}: {
  subscription: string
  action: 'card' | 'cancel' | 'details'
  primary?: boolean
  subtle?: boolean
  children: ReactNode
}) {
  return (
    <form action="/api/billing/portal" method="post">
      <input type="hidden" name="subscription" value={subscription} />
      <input type="hidden" name="action" value={action} />
      <Button type="submit" variant={primary ? 'primary' : subtle ? 'ghost' : 'outline'}>
        {children}
      </Button>
    </form>
  )
}
