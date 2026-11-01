'use client'

import { Check } from 'lucide-react'
import { useState } from 'react'

import { useCurrency } from '@/components/CurrencyProvider'
import { Button } from '@/components/ui/Button'
import { Mascot } from '@/components/ui/Mascot'
import { cn } from '@/lib/cn'
import { formatPlanPrice, planPrice, priceNote, teamSizeRange, type Interval } from '@/lib/pricing'
import type { Plan } from '@/payload-types'

import { CheckoutDialog, type CheckoutSelection } from './CheckoutDialog'
import { PlanIcon } from './PlanIcon'

type PlanCard = Pick<
  Plan,
  | 'id'
  | 'name'
  | 'tagline'
  | 'monthlyPrice'
  | 'yearlyPrice'
  | 'currencyPrices'
  | 'features'
  | 'highlighted'
  | 'trialDays'
  | 'perUser'
  | 'minUsers'
  | 'maxUsers'
>

export function PricingTable({
  plans,
  trialOnly = false,
  planHeading: PlanHeading = 'h3',
}: {
  plans: PlanCard[]
  trialOnly?: boolean
  /** h2 when the plans are the page's main sections (pricing), h3 under another heading. */
  planHeading?: 'h2' | 'h3'
}) {
  const currency = useCurrency()
  const [interval, setBillingInterval] = useState<Interval>('year')
  const [selection, setSelection] = useState<CheckoutSelection | null>(null)

  const choose = (plan: PlanCard, trial: boolean) =>
    setSelection({
      planId: plan.id,
      planName: plan.name,
      interval,
      trial,
      trialDays: plan.trialDays ?? 7,
      plan,
      teamSize: teamSizeRange(plan),
      accountType: plan.perUser ? 'organisation' : 'individual',
    })

  const maxSaving = Math.max(
    0,
    ...plans.map((p) => {
      const monthly = planPrice(p, currency, 'month').amount
      return Math.round((1 - planPrice(p, currency, 'year').amount / monthly) * 100)
    }),
  )

  return (
    <div>
      <div className="flex justify-center">
        <div
          role="radiogroup"
          aria-label="Billing period"
          className="inline-flex rounded-full border border-line bg-white p-1 shadow-card"
        >
          {(
            [
              ['month', 'Monthly'],
              ['year', 'Yearly'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={interval === value}
              onClick={() => setBillingInterval(value)}
              className={cn(
                'rounded-full px-5 py-2 text-sm font-semibold transition-colors',
                interval === value ? 'bg-navy text-white' : 'text-navy hover:text-primary',
              )}
            >
              {label}
              {value === 'year' && maxSaving > 0 && (
                <span
                  className={cn(
                    'ml-2 rounded-full px-2 py-0.5 text-[11px]',
                    interval === 'year' ? 'bg-white/15 text-white' : 'bg-success/10 text-success',
                  )}
                >
                  Save {maxSaving}%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          'mx-auto mt-20 grid items-stretch gap-x-6 gap-y-20',
          plans.length === 2 ? 'max-w-4xl md:grid-cols-2' : 'lg:grid-cols-3',
        )}
      >
        {plans.map((plan) => {
          const price = planPrice(plan, currency, interval)
          const trialDays = plan.trialDays ?? 7
          return (
            <div
              key={plan.id}
              className={cn(
                'card group relative flex flex-col p-8 transition-[border-color,background-color,box-shadow] duration-200 hover:border-primary hover:bg-primary-50/60 focus-within:border-primary',
                // The recommended plan: a lavender wash and a soft brand-blue glow.
                plan.highlighted &&
                  'border-primary/40 bg-[linear-gradient(180deg,var(--color-lavender-100),var(--color-primary-50)_35%,#fff_70%)] shadow-[0_18px_50px_-12px_rgb(45_140_255/0.35)] ring-1 ring-primary/30',
              )}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-8 rounded-full border border-white bg-blush px-3 py-1 text-xs font-semibold text-navy shadow-card">
                  Most popular
                </span>
              )}
              {/* Standing on the card: one buddy for a personal plan, the pair for a team plan. */}
              <Mascot
                pose={plan.perUser ? 'pair-hello' : 'neutral'}
                className={cn(
                  'absolute top-0 right-7 -translate-y-[94%]',
                  plan.perUser ? 'w-[104px]' : 'w-[52px]',
                )}
              />
              <div className="flex items-center gap-3">
                <PlanIcon
                  perUser={Boolean(plan.perUser)}
                  className="group-hover:bg-primary group-hover:text-white group-focus-within:bg-primary group-focus-within:text-white"
                />
                <PlanHeading className="text-xl font-semibold">{plan.name}</PlanHeading>
              </div>
              {plan.tagline && (
                <p className="mt-2 min-h-12 text-sm leading-relaxed">{plan.tagline}</p>
              )}

              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="text-5xl font-bold tracking-tight text-navy tabular-nums">
                  {formatPlanPrice(price)}
                </span>
                <span className="text-sm text-muted">
                  {plan.perUser ? '/ user / month' : '/ month'}
                </span>
              </p>
              <p className="mt-1 h-5 text-xs text-muted tabular-nums">
                {interval === 'year'
                  ? `Billed ${formatPlanPrice({ ...price, amount: price.amount * 12 })}${plan.perUser ? ' per user' : ''} yearly`
                  : 'Billed monthly'}
              </p>

              <div className="mt-7 space-y-2.5">
                <Button type="button" className="w-full" onClick={() => choose(plan, true)}>
                  Start {trialDays}-day free trial
                </Button>
                {!trialOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => choose(plan, false)}
                  >
                    Buy now
                  </Button>
                )}
              </div>

              <ul className="mt-8 space-y-3 border-t border-line pt-7 text-sm">
                {plan.features?.map((f) => (
                  <li key={f.id ?? f.feature} className="flex gap-3">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>{f.feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      <p className="mt-8 text-center text-sm text-muted">
        {priceNote(
          currency,
          plans.every((p) => planPrice(p, currency, interval).local),
        )}{' '}
        You’re billed in the currency of your billing country.
      </p>

      <CheckoutDialog
        selection={selection}
        currency={currency}
        onClose={() => setSelection(null)}
      />
    </div>
  )
}
