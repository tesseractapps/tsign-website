import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

import { FAQ } from '@/components/FAQ'
import { Reveal } from '@/components/ui/Reveal'
import { visible } from '@/fields/hidden'
import type { Currency } from '@/lib/currencies'
import type { HomePage, NoteBlock } from '@/payload-types'

import { Cta } from './Cta'
import { Documents } from './Documents'
import { Features } from './Features'
import { Hero } from './Hero'
import { IndustryShowcase } from './IndustryShowcase'
import { Journey } from './Journey'
import { Links } from './Links'
import { PricingPreview } from './PricingPreview'
import { Sections } from './Sections'
import { Statement } from './Statement'
import { Steps } from './Steps'
import { Testimonials } from './Testimonials'
import { Trust } from './Trust'
import { Workflow } from './Workflow'

/** The widest layout (the home page's), which covers product and industry pages too. */
export type Layout = HomePage['layout']

function Note({ block }: { block: NoteBlock }) {
  return (
    <section className="pb-4">
      <div className="container-x">
        <Reveal className="flex max-w-3xl gap-4 rounded-2xl border border-line bg-surface px-6 py-5">
          <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <p className="text-[15px] leading-relaxed">{block.body}</p>
        </Reveal>
      </div>
    </section>
  )
}

/** Whether the block follows the Showcase hero, which fades to white under its video. */
const afterShowcase = (blocks: Layout, i: number) => {
  const prev = blocks[i - 1]
  return prev?.blockType === 'hero' && prev.variant === 'showcase'
}

/** Renders a page's blocks in order. `heroBefore` (e.g. breadcrumbs) goes inside the hero. */
export function RenderBlocks({
  blocks,
  currency,
  currentSlug,
  heroBefore,
}: {
  blocks: Layout
  currency: Currency
  currentSlug?: string
  heroBefore?: ReactNode
}) {
  const shown = visible(blocks)
  return (
    <>
      {shown.map((block, i) => {
        const key = block.id ?? `${block.blockType}-${i}`
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} before={heroBefore} />
          case 'features':
            return <Features key={key} block={block} fadeIn={afterShowcase(shown, i)} />
          case 'sections':
            return <Sections key={key} block={block} />
          case 'steps':
            return <Steps key={key} block={block} />
          case 'documents':
            return <Documents key={key} block={block} />
          case 'workflow':
            return <Workflow key={key} block={block} />
          case 'statement':
            return <Statement key={key} block={block} />
          case 'links':
            return <Links key={key} block={block} currentSlug={currentSlug} />
          case 'note':
            return <Note key={key} block={block} />
          case 'faq':
            return (
              <div key={key} className="bg-surface">
                <FAQ items={block.items} title={block.heading ?? undefined} />
              </div>
            )
          case 'cta':
            return <Cta key={key} block={block} />
          case 'journey':
            return <Journey key={key} block={block} />
          case 'trust':
            return <Trust key={key} block={block} />
          case 'testimonials':
            return <Testimonials key={key} block={block} />
          case 'industryShowcase':
            return <IndustryShowcase key={key} block={block} />
          case 'pricingPreview':
            return <PricingPreview key={key} block={block} currency={currency} />
          default:
            return null
        }
      })}
    </>
  )
}

/** FAQ items from every shown FAQ block, for FAQPage structured data. */
export const faqItems = (blocks: Layout) =>
  visible(blocks).flatMap((block) => (block.blockType === 'faq' ? (block.items ?? []) : []))
