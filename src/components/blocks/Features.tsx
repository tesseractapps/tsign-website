import { Preview } from '@/components/previews'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { FeaturesBlock } from '@/payload-types'

type Item = NonNullable<FeaturesBlock['items']>[number]
type Tone = 'white' | 'navy' | 'tint'

/** Bento shapes by item count, so the grid never has an empty cell. */
const bentoLayouts: Record<number, { span: string; tone: Tone }[]> = {
  3: [
    { span: 'md:col-span-2 lg:row-span-2', tone: 'white' },
    { span: '', tone: 'navy' },
    { span: '', tone: 'tint' },
  ],
  4: [
    { span: 'md:col-span-2', tone: 'white' },
    { span: '', tone: 'navy' },
    { span: '', tone: 'tint' },
    { span: 'md:col-span-2', tone: 'white' },
  ],
  5: [
    { span: 'md:col-span-2 lg:row-span-2', tone: 'white' },
    { span: '', tone: 'white' },
    { span: '', tone: 'navy' },
    { span: '', tone: 'white' },
    { span: 'lg:col-span-2', tone: 'tint' },
  ],
}

/** Frosted glass on the sky background, with one solid navy cell for contrast. */
const tones: Record<Tone, string> = {
  white: 'card-glass',
  navy: 'rounded-[var(--radius-glass)] border border-navy bg-navy text-white/75 shadow-card [&_h3]:text-white',
  tint: 'card-glass bg-lavender-100/60',
}

function Bento({ items }: { items: Item[] }) {
  const layout = bentoLayouts[items.length]
  return (
    <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => {
        const cell = layout?.[i]
        const large = Boolean(layout) && i === 0
        return (
          <Reveal key={item.id ?? item.title} delay={(i % 3) * 80} className={cell?.span}>
            <div className={cn('flex h-full flex-col p-7 lg:p-8', tones[cell?.tone ?? 'white'])}>
              <Icon
                icon={item.icon}
                className={cn(
                  large ? 'size-8' : 'size-6',
                  cell?.tone === 'navy' ? 'text-sky' : 'text-primary',
                )}
              />
              <h3
                className={cn('mt-5 font-semibold', large ? 'text-2xl tracking-tight' : 'text-lg')}
              >
                {item.title}
              </h3>
              {item.body && (
                <p className={cn('mt-2 leading-relaxed', large && 'measure text-[17px]')}>
                  {item.body}
                </p>
              )}
              {large && item.preview && (
                <div className="mt-8 lg:mt-auto lg:pt-8">
                  <Preview name={item.preview} />
                </div>
              )}
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}

function Rows({ items, titleAs: Title = 'h3' }: { items: Item[]; titleAs?: 'h2' | 'h3' }) {
  return (
    <div className={cn('space-y-20 md:space-y-28', Title === 'h3' && 'mt-16')}>
      {items.map((item, i) => (
        <div
          key={item.id ?? item.title}
          className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
        >
          <Reveal className={cn(i % 2 === 1 && 'lg:order-2')}>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
              <Icon icon={item.icon} className="size-6" />
            </span>
            <Title className="mt-6 text-2xl font-bold md:text-3xl">{item.title}</Title>
            {item.body && <p className="measure mt-3 text-lg leading-relaxed">{item.body}</p>}
          </Reveal>
          {item.preview && (
            <Reveal delay={120} className={cn(i % 2 === 1 && 'lg:order-1')}>
              <Preview name={item.preview} />
            </Reveal>
          )}
        </div>
      ))}
    </div>
  )
}

function List({ items }: { items: Item[] }) {
  return (
    <Reveal className="card mt-12 grid sm:grid-cols-2">
      {items.map((item, i) => (
        <div
          key={item.id ?? item.title}
          className={cn(
            'flex gap-4 p-7 lg:p-8',
            // Hairlines between cells only: no outer double borders.
            i > 0 && 'border-t border-line',
            i === 1 && 'sm:border-t-0',
            i % 2 === 1 && 'sm:border-l',
          )}
        >
          <Icon icon={item.icon} className="mt-0.5 size-6 shrink-0 text-primary" />
          <div>
            <h3 className="text-lg font-semibold">{item.title}</h3>
            {item.body && <p className="mt-1.5 leading-relaxed">{item.body}</p>}
          </div>
        </div>
      ))}
    </Reveal>
  )
}

export function Features({
  block,
  fadeIn,
}: {
  block: FeaturesBlock
  /** Blend the top into a section above that ends in white (the home hero). */
  fadeIn?: boolean
}) {
  const items = block.items ?? []
  if (!items.length) return null
  const bento = block.variant === 'bento'

  return (
    <section className={cn('section', bento && 'bg-airy', bento && fadeIn && 'fade-in-top')}>
      <div className="container-x">
        {block.heading && (
          <Reveal>
            <SectionHeading
              align={block.variant === 'rows' ? 'center' : 'left'}
              title={block.heading}
              description={block.intro ?? undefined}
            />
          </Reveal>
        )}
        {bento ? (
          <Bento items={items} />
        ) : block.variant === 'rows' ? (
          <Rows items={items} titleAs={block.heading ? 'h3' : 'h2'} />
        ) : (
          <List items={items} />
        )}
      </div>
    </section>
  )
}
