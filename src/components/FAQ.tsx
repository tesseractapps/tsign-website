import { Plus } from 'lucide-react'
import Link from 'next/link'

import { Mascot } from './ui/Mascot'
import { Reveal } from './ui/Reveal'
import { SectionHeading } from './ui/SectionHeading'

type Item = { id?: string | null; question: string; answer: string }

export function FAQ({
  items,
  title = 'Frequently asked questions',
  eyebrow,
}: {
  items?: Item[] | null
  title?: string
  eyebrow?: string
}) {
  if (!items?.length) return null
  return (
    <section className="section">
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <SectionHeading align="left" eyebrow={eyebrow} title={title} />
          <div className="mt-4 flex items-center gap-3">
            <Mascot pose="thinking" className="w-12 shrink-0" />
            <p className="text-lg">
              Can&apos;t find your answer?{' '}
              <Link
                href="/contact"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Contact us
              </Link>
              .
            </p>
          </div>
        </Reveal>
        <div className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <details
              key={item.id ?? item.question}
              className="group [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold text-navy transition-colors hover:text-primary">
                <h3 className="text-lg font-semibold text-inherit">{item.question}</h3>
                <Plus
                  className="size-5 shrink-0 text-primary transition-transform duration-300 ease-(--ease-spring) group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="measure -mt-2 pb-6 leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
