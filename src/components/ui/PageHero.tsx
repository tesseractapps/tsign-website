import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Stat = { value: string; label: string }

/**
 * Navy hero for inner pages, after the tesseractapps.com.au platform and capability pages.
 * The home page keeps its Showcase hero with the intro film.
 */
export function PageHero({
  label,
  title,
  description,
  align = 'left',
  narrow = false,
  badges,
  stats,
  before,
  children,
  as: Tag = 'section',
}: {
  label?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  /** Match the reading width of article and legal pages. */
  narrow?: boolean
  badges?: string[]
  /** Glass strip along the bottom edge of the hero. */
  stats?: Stat[]
  /** Rendered above the label, e.g. a back link. */
  before?: ReactNode
  children?: ReactNode
  as?: 'section' | 'header'
}) {
  const center = align === 'center'
  return (
    <Tag className="bg-navy-hero relative overflow-hidden">
      <div className={cn('container-x pt-14 md:pt-20', narrow && 'max-w-3xl', stats?.length ? 'pb-12 md:pb-14' : 'pb-16 md:pb-24')}>
        <div className={cn('animate-fade-up max-w-2xl', center && 'mx-auto text-center')}>
          {before && <div className="mb-8">{before}</div>}
          {label && <p className="tag tag-light">{label}</p>}
          <h1 className={cn('text-4xl font-semibold text-white md:text-5xl md:leading-[1.1]', label && 'mt-5')}>{title}</h1>
          {description && <p className="mt-5 text-lg leading-relaxed text-white/72">{description}</p>}
          {!!badges?.length && (
            <ul className={cn('mt-7 flex flex-wrap gap-2.5', center && 'justify-center')}>
              {badges.map((badge) => (
                <li key={badge} className="rounded border border-white/15 bg-white/8 px-2.5 py-1 text-xs font-medium text-white/75">
                  {badge}
                </li>
              ))}
            </ul>
          )}
          {children}
        </div>
      </div>
      {!!stats?.length && (
        <div className="container-x">
          <dl className="grid border-t border-white/10 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse border-white/10 bg-white/5 px-6 py-4 backdrop-blur-sm not-last:border-b sm:not-last:border-r sm:not-last:border-b-0 md:px-8 md:py-6"
              >
                {/* Label first in the DOM for screen readers, shown under the value. */}
                <dt className="mt-1 text-[13px] font-medium text-white/55">{stat.label}</dt>
                <dd className="text-xl font-bold tracking-tight text-white tabular-nums md:text-2xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Tag>
  )
}
