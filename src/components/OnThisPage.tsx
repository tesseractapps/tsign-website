'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'

import { cn } from '@/lib/cn'

type Item = { id: string; title: string }

/**
 * "On this page" for long pages (legal pages, blog posts): a list that stays beside the content on
 * wide screens and highlights the section being read, and a collapsible list above it on phones.
 * Each item links to an element with the item's `id`.
 */
export function OnThisPage({ items, className }: { items: Item[]; className?: string }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!targets.length) return
    // The section crossing the upper part of the screen is the one being read.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          setActive(visible[0]!.target.id)
        }
      },
      { rootMargin: '-15% 0px -70% 0px' },
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  const list = (onPick?: (event: MouseEvent<HTMLAnchorElement>) => void) => (
    <ol className="space-y-0.5">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            onClick={onPick}
            aria-current={active === item.id ? 'location' : undefined}
            className={cn(
              'block rounded-lg px-2.5 py-1.5 text-[13px] leading-snug transition-colors hover:bg-primary-50 hover:text-primary',
              active === item.id ? 'bg-primary-50 font-medium text-primary' : 'text-muted',
            )}
          >
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <div
      className={cn(
        'lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto',
        className,
      )}
    >
      <details className="group mb-8 rounded-xl border border-line bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-navy [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown
            className="size-4 text-muted transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <nav aria-label="On this page" className="border-t border-line px-2 py-2">
          {/* Close the list after jumping to a section. */}
          {list((event) => event.currentTarget.closest('details')?.removeAttribute('open'))}
        </nav>
      </details>
      <nav aria-label="On this page" className="hidden lg:block">
        <p className="mb-3 text-[11px] font-semibold tracking-[0.1em] text-muted uppercase">
          On this page
        </p>
        {list()}
      </nav>
    </div>
  )
}
