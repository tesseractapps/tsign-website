import { ArrowRight, Check } from 'lucide-react'
import Link from 'next/link'

import { PlanIcon } from '@/components/pricing/PlanIcon'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { Currency } from '@/lib/currencies'
import { getPlans } from '@/lib/payload'
import { formatPlanPrice, planPrice, priceNote } from '@/lib/pricing'
import type { PricingPreviewBlock } from '@/payload-types'

/** The home page's pricing moment: two clear plan cards, the trial CTA and a link to /pricing. */
export async function PricingPreview({
  block,
  currency,
}: {
  block: PricingPreviewBlock
  currency: Currency
}) {
  const plans = await getPlans()
  if (!plans.length) return null
  const prices = plans.map((plan) => ({ plan, price: planPrice(plan, currency, 'year') }))

  return (
    <section className="section bg-airy">
      <div className="container-x">
        {block.heading && (
          <Reveal>
            <SectionHeading
              align="left"
              title={block.heading}
              description={block.intro ?? undefined}
            />
          </Reveal>
        )}

        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {prices.map(({ plan, price }, i) => (
            <Reveal as="li" key={plan.id} delay={i * 80} className="card flex flex-col p-7 md:p-8">
              <div className="flex items-center gap-3">
                <PlanIcon perUser={Boolean(plan.perUser)} />
                <h3 className="text-xl font-semibold">{plan.name}</h3>
              </div>
              <p className="mt-3 text-sm">
                {plan.perUser ? 'For teams and organisations.' : 'For one account user.'}
              </p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="text-4xl font-bold tracking-tight text-navy tabular-nums">
                  {formatPlanPrice(price)}
                </span>
                <span className="text-sm text-muted">
                  {plan.perUser ? '/ user / month' : '/ month'}
                </span>
              </p>
            </Reveal>
          ))}
        </ul>

        {!!block.trialPoints?.length && (
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {block.trialPoints.map((point) => (
              <li key={point.id ?? point.text} className="flex gap-2.5">
                <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
                <span>{point.text}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
          <ButtonLink href="/start-free-trial" size="lg" arrow>
            Start Free 7-Day Trial
          </ButtonLink>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
          >
            View full pricing
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <p className="mt-6 text-xs text-muted">
          Billed yearly.{' '}
          {priceNote(
            currency,
            prices.every((p) => p.price.local),
          )}
        </p>
      </div>
    </section>
  )
}
