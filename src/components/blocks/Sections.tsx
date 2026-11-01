import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { SectionsBlock } from '@/payload-types'

/**
 * Headed paragraphs for long-form product and industry copy, laid out without cards. Item headings
 * are page sections (H2) unless the block has its own heading, which makes them sub-headings (H3).
 */
export function Sections({ block }: { block: SectionsBlock }) {
  const items = block.items ?? []
  if (!items.length) return null
  const Title = block.heading ? 'h3' : 'h2'

  if (block.variant === 'stacked') {
    return (
      <section className="section">
        <div className="container-x max-w-3xl">
          {block.heading && <SectionHeading align="left" title={block.heading} />}
          <div className={cn('space-y-12', block.heading && 'mt-12')}>
            {items.map((item) => (
              <Reveal key={item.id ?? item.heading}>
                <Title className="text-2xl font-bold md:text-3xl">{item.heading}</Title>
                <p className="mt-4 text-lg leading-relaxed">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (block.variant === 'grid') {
    return (
      <section className="section">
        <div className="container-x">
          {block.heading && <SectionHeading align="left" title={block.heading} />}
          <div className={cn('grid gap-x-16 gap-y-12 md:grid-cols-2', block.heading && 'mt-12')}>
            {items.map((item, i) => (
              <Reveal
                key={item.id ?? item.heading}
                delay={(i % 2) * 80}
                className="border-t-2 border-primary pt-6"
              >
                <Title className="text-2xl font-bold">{item.heading}</Title>
                <p className="measure mt-3 text-lg leading-relaxed">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container-x">
        {block.heading && <SectionHeading align="left" title={block.heading} />}
        <div className={cn('divide-y divide-line border-y border-line', block.heading && 'mt-12')}>
          {items.map((item) => (
            <Reveal
              key={item.id ?? item.heading}
              className="grid gap-4 py-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16 md:py-12"
            >
              <Title className="text-2xl font-bold md:text-[1.75rem] md:leading-tight">
                {item.heading}
              </Title>
              <p className="measure text-lg leading-relaxed">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
