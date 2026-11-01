import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { StepsBlock } from '@/payload-types'

/** A short sequence: a numbered row (as on the home page) or a timeline beside a sticky heading. */
export function Steps({ block }: { block: StepsBlock }) {
  const items = block.items ?? []
  if (!items.length) return null

  if (block.variant === 'timeline') {
    return (
      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            {block.heading && (
              <SectionHeading
                align="left"
                title={block.heading}
                description={block.intro ?? undefined}
              />
            )}
          </div>
          <ol className="relative">
            {items.map((step, i) => (
              <Reveal
                as="li"
                key={step.id ?? step.title}
                delay={i * 70}
                className="relative flex gap-6 pb-10 last:pb-0"
              >
                {i < items.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-12 bottom-0 left-[1.375rem] w-px bg-line-strong"
                  />
                )}
                <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-50 text-sm font-bold text-primary tabular-nums">
                  {i + 1}
                </span>
                <div className="pt-2">
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  {step.body && <p className="measure mt-2 leading-relaxed">{step.body}</p>}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container-x">
        {block.heading && (
          <Reveal>
            <SectionHeading title={block.heading} description={block.intro ?? undefined} />
          </Reveal>
        )}
        <ol
          className={cn(
            'relative mt-16 grid gap-12 sm:grid-cols-2 lg:gap-8',
            items.length === 3
              ? 'lg:grid-cols-3'
              : items.length >= 5
                ? 'lg:grid-cols-5'
                : 'lg:grid-cols-4',
          )}
        >
          <span
            aria-hidden
            className="absolute top-[1.85rem] right-[12%] left-[12%] hidden h-px bg-line-strong lg:block"
          />
          {items.map((step, i) => (
            <Reveal as="li" key={step.id ?? step.title} delay={i * 90} className="relative">
              <span className="relative inline-flex bg-white pr-4 text-[3.5rem] leading-none font-bold text-primary/20 tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
              {step.body && <p className="mt-2 leading-relaxed">{step.body}</p>}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
