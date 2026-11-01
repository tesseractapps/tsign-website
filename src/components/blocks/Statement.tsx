import { Check } from 'lucide-react'

import { Reveal } from '@/components/ui/Reveal'
import { cn } from '@/lib/cn'
import type { StatementBlock } from '@/payload-types'

/** One strong, mostly text-led message, e.g. "No document limits". */
export function Statement({ block }: { block: StatementBlock }) {
  const points = block.points ?? []

  if (block.variant === 'navy') {
    return (
      <section className="py-10 md:py-14">
        <div className="container-x">
          <Reveal className="relative overflow-hidden rounded-[24px] bg-navy px-6 py-14 md:px-14 md:py-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_80%_at_100%_0%,rgba(12,120,186,0.45),transparent_70%)]"
            />
            <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <h2 className="text-3xl font-semibold text-white md:text-5xl md:leading-[1.1]">
                  {block.heading}
                </h2>
                {block.body && <p className="measure mt-5 text-lg text-white/75">{block.body}</p>}
              </div>
              {points.length > 0 && (
                <ul className="space-y-3">
                  {points.map((point) => (
                    <li key={point.id ?? point.text} className="flex gap-3 text-white/85">
                      <Check className="mt-1 size-4 shrink-0 text-sky" aria-hidden />
                      {point.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    )
  }

  const tint = block.variant === 'tint'
  return (
    <section className={cn('section', tint && 'bg-primary-50')}>
      <div className="container-x">
        <Reveal className="max-w-4xl">
          <h2 className="text-4xl leading-[1.08] font-semibold md:text-6xl">{block.heading}</h2>
          {block.body && (
            <p className="measure mt-6 text-lg leading-relaxed md:text-xl">{block.body}</p>
          )}
        </Reveal>
        {points.length > 0 && (
          <ul
            className={cn('mt-10 grid gap-4 sm:grid-cols-2', points.length > 2 && 'lg:grid-cols-4')}
          >
            {points.map((point, i) => (
              <Reveal
                as="li"
                key={point.id ?? point.text}
                delay={i * 70}
                className={cn(
                  'flex gap-3 rounded-2xl px-5 py-4 font-medium text-navy',
                  tint ? 'bg-white shadow-card' : 'border border-line',
                )}
              >
                <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                {point.text}
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
