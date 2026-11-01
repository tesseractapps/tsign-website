import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import { getIndustries, getProductPages } from '@/lib/payload'
import type { Industry, LinksBlock, ProductPage } from '@/payload-types'

type LinkItem = {
  id: number | string
  title: string
  summary: string
  icon?: string | null
  href: string
}

export function LinkCard({ item }: { item: LinkItem }) {
  return (
    <Link
      href={item.href}
      className="group flex h-full gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5 transition-[border-color,background-color,box-shadow] duration-200 hover:border-primary hover:bg-primary-50/60 hover:shadow-card"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
        <Icon icon={item.icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-semibold text-navy">
          {item.title}
          <ArrowRight
            className="size-4 -translate-x-1 text-primary opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100"
            aria-hidden
          />
        </span>
        <span className="mt-1 block text-sm leading-relaxed">{item.summary}</span>
      </span>
    </Link>
  )
}

const isDoc = <T,>(value: T | number | string | null | undefined): value is T =>
  typeof value === 'object' && value !== null

/** When no industries are chosen, show this many, starting after the current one. */
const AUTO_INDUSTRIES = 6

/**
 * Links to other industries or product pages: the chosen ones, or otherwise every product page
 * (except this one) or the next few industries after this one, with a link to the full list.
 */
export async function Links({ block, currentSlug }: { block: LinksBlock; currentSlug?: string }) {
  let items: LinkItem[]
  if (block.variant === 'products') {
    const chosen = (block.products ?? []).filter(isDoc<ProductPage>).filter((p) => !p.hidden)
    const pages = chosen.length ? chosen : await getProductPages()
    items = pages.map((p) => ({
      id: p.id,
      title: p.title,
      summary: p.summary,
      icon: p.icon,
      href: `/${p.slug}`,
    }))
  } else {
    const chosen = (block.industries ?? []).filter(isDoc<Industry>).filter((i) => !i.hidden)
    let industries: Pick<Industry, 'id' | 'name' | 'summary' | 'icon' | 'slug'>[] = chosen
    if (!chosen.length) {
      const all = await getIndustries()
      const start = all.findIndex((i) => i.slug === currentSlug) + 1
      // Rotate so each page links to a different set of neighbours.
      industries = [...all.slice(start), ...all.slice(0, start)]
        .filter((i) => i.slug !== currentSlug)
        .slice(0, AUTO_INDUSTRIES)
    }
    items = industries.map((i) => ({
      id: i.id,
      title: i.name,
      summary: i.summary,
      icon: i.icon,
      href: `/industries/${i.slug}`,
    }))
  }
  items = items.filter((item) => !item.href.endsWith(`/${currentSlug}`))
  if (!items.length) return null
  const showAll = block.variant !== 'products'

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
        <ul
          className={cn(
            'mt-12 grid gap-4 md:grid-cols-2',
            // Three per row whenever two per row would leave an empty slot.
            (items.length === 3 || items.length > 4) && 'lg:grid-cols-3',
          )}
        >
          {items.map((item, i) => (
            <Reveal as="li" key={item.id} delay={(i % 3) * 60}>
              <LinkCard item={item} />
            </Reveal>
          ))}
        </ul>
        {showAll && (
          <Link
            href="/industries"
            className="mt-8 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
          >
            View all industries
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </section>
  )
}
