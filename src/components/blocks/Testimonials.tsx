import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { TestimonialsBlock } from '@/payload-types'

type Item = NonNullable<TestimonialsBlock['items']>[number]

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

function Attribution({ item, inverted }: { item: Item; inverted?: boolean }) {
  return (
    <figcaption className="mt-8 flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          'flex size-11 items-center justify-center rounded-xl text-sm font-semibold',
          inverted ? 'bg-white/10 text-white' : 'bg-primary-50 text-primary',
        )}
      >
        {initials(item.name)}
      </span>
      <span>
        <span className={cn('block text-sm font-semibold', inverted ? 'text-white' : 'text-navy')}>
          {item.name}
        </span>
        <span className={cn('block text-xs', inverted ? 'text-white/60' : 'text-muted')}>
          {[item.role, item.company].filter(Boolean).join(', ')}
        </span>
      </span>
    </figcaption>
  )
}

/** One featured quote beside two shorter ones. */
export function Testimonials({ block }: { block: TestimonialsBlock }) {
  const items = block.items
  if (!items?.length) return null
  const [featured, ...rest] = items

  return (
    <section className="section bg-surface">
      <div className="container-x">
        {block.heading && (
          <Reveal>
            <SectionHeading align="left" title={block.heading} />
          </Reveal>
        )}
        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <figure className="flex h-full flex-col justify-between rounded-[24px] bg-navy p-8 md:p-12">
              <blockquote className="text-2xl leading-snug font-semibold tracking-tight text-white md:text-[1.75rem]">
                &ldquo;{featured.quote}&rdquo;
              </blockquote>
              <Attribution item={featured} inverted />
            </figure>
          </Reveal>
          <div className="grid gap-5 lg:col-span-5">
            {rest.slice(0, 2).map((item, i) => (
              <Reveal key={item.id ?? item.name} delay={(i + 1) * 90}>
                <figure className="card-glass flex h-full flex-col justify-between p-7">
                  <blockquote className="text-lg leading-relaxed text-navy">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <Attribution item={item} />
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
