import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import { getIndustries } from '@/lib/payload'
import type { Industry, IndustryShowcaseBlock } from '@/payload-types'

/** Each panel gets its own surface so the four read as moments, not a card grid. */
const panels = [
  {
    box: 'bg-navy text-white/75 lg:row-span-2',
    title: 'text-white',
    chip: 'bg-white/10 text-sky',
    link: 'text-sky',
  },
  { box: 'bg-primary-50', title: 'text-navy', chip: 'bg-white text-primary', link: 'text-primary' },
  {
    box: 'bg-airy border border-line',
    title: 'text-navy',
    chip: 'bg-white text-primary shadow-card',
    link: 'text-primary',
  },
  {
    box: 'bg-white border border-line shadow-card',
    title: 'text-navy',
    chip: 'bg-primary-50 text-primary',
    link: 'text-primary',
  },
]

const isIndustry = (value: number | Industry | null | undefined): value is Industry =>
  typeof value === 'object' && value !== null

/** Four large industry moments, then a link to the full list. */
export async function IndustryShowcase({ block }: { block: IndustryShowcaseBlock }) {
  const chosen = (block.industries ?? []).filter(isIndustry).filter((i) => !i.hidden)
  const industries = (
    chosen.length ? chosen : (await getIndustries()).filter((i) => i.featured)
  ).slice(0, 4)
  if (!industries.length) return null

  return (
    <section className="section">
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
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:grid-rows-2">
          {industries.map((industry, i) => {
            const style = panels[i % panels.length]
            return (
              <Reveal
                as="li"
                key={industry.id}
                delay={(i % 3) * 80}
                className={cn(i === 3 && 'lg:col-span-2', i === 0 && 'lg:row-span-2')}
              >
                <Link
                  href={`/industries/${industry.slug}`}
                  className={cn(
                    'group flex h-full flex-col rounded-[24px] p-7 transition-transform duration-300 ease-(--ease-out-soft) hover:-translate-y-0.5 md:p-9',
                    style.box,
                  )}
                >
                  <span
                    className={cn(
                      'flex size-12 items-center justify-center rounded-2xl',
                      style.chip,
                    )}
                  >
                    <Icon icon={industry.icon} className="size-6" />
                  </span>
                  <h3
                    className={cn(
                      'mt-6 font-semibold',
                      i === 0 ? 'text-3xl md:text-4xl' : 'text-2xl',
                      style.title,
                    )}
                  >
                    {industry.name}
                  </h3>
                  <p className={cn('mt-3 leading-relaxed', i === 0 && 'text-lg')}>
                    {industry.summary}
                  </p>
                  <span
                    className={cn(
                      'mt-auto inline-flex items-center gap-2 pt-8 text-sm font-semibold',
                      style.link,
                    )}
                  >
                    See how it works
                    <ArrowRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </Link>
              </Reveal>
            )
          })}
        </ul>
        <div className="mt-10">
          <ButtonLink href="/industries" variant="outline" arrow>
            Explore all industries
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
