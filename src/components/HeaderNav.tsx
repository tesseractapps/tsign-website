'use client'

import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/lib/cn'

import { ButtonLink } from './ui/Button'
import { Icon } from './ui/Icon'
import { Logo } from './ui/Logo'
import { linkTarget, newTab } from '@/lib/links'

type NavLink = { label: string; href: string }
type NavIndustry = { name: string; slug: string; icon?: string | null }

/** The nav link whose menu lists every industry. */
const INDUSTRIES_HREF = '/industries'

/** Click-to-open menu of industry pages, closed by Escape, an outside click or choosing a link. */
function IndustriesMenu({
  label,
  industries,
  active,
}: {
  label: string
  industries: NavIndustry[]
  active: boolean
}) {
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors hover:text-primary',
          active || open ? 'text-primary' : 'text-navy',
        )}
      >
        {label}
        <ChevronDown
          className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      <div
        id={menuId}
        hidden={!open}
        className="absolute top-full left-1/2 mt-3 w-[min(760px,calc(100vw-4rem))] -translate-x-1/2 rounded-[var(--radius-card)] border border-line bg-white p-3 shadow-float"
      >
        <ul className="grid grid-cols-3 gap-1">
          {industries.map((industry) => (
            <li key={industry.slug}>
              <Link
                href={`/industries/${industry.slug}`}
                onClick={() => setOpen(false)}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy transition-colors hover:bg-primary-50"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon icon={industry.icon} className="size-4" />
                </span>
                {industry.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={INDUSTRIES_HREF}
          onClick={() => setOpen(false)}
          className="mt-2 flex items-center justify-between rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-navy transition-colors hover:text-primary"
        >
          View all industries
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  )
}

export function HeaderNav({
  links,
  loginUrl,
  industries,
}: {
  links: NavLink[]
  loginUrl: string
  industries: NavIndustry[]
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [industriesOpen, setIndustriesOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Watch a 1px sentinel at the top of the page instead of listening to every scroll event.
  useEffect(() => {
    const sentinel = document.getElementById('top-sentinel')
    if (!sentinel) return
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  const isActive = (href: string) =>
    !href.includes('#') && href !== '/' && pathname.startsWith(href)

  return (
    <header
      // A hero that runs under the header (home Showcase) makes it transparent until the page
      // scrolls or the mobile menu opens; see `globals.css`.
      data-site-header
      data-scrolled={scrolled}
      data-menu-open={open}
      className={cn(
        'sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-[background-color,backdrop-filter,box-shadow,border-color] duration-300',
        scrolled ? 'border-line shadow-card' : 'border-transparent',
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-6 md:h-[72px]">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((link) =>
            link.href === INDUSTRIES_HREF && industries.length ? (
              <IndustriesMenu
                key={link.href}
                label={link.label}
                industries={industries}
                active={isActive(link.href)}
              />
            ) : (
              <Link
                key={link.href}
                href={link.href}
                {...linkTarget(link.href)}
                className={cn(
                  'rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors hover:text-primary',
                  isActive(link.href) ? 'text-primary' : 'text-navy',
                )}
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ButtonLink href={loginUrl} {...newTab} variant="ghost" size="sm">
            Sign In
          </ButtonLink>
          <ButtonLink href="/start-free-trial" size="sm">
            Start Free 7-Day Trial
          </ButtonLink>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex size-10 items-center justify-center rounded-full text-navy lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-line bg-white lg:hidden"
      >
        <nav aria-label="Mobile" className="container-x flex flex-col py-4">
          {links.map((link) =>
            link.href === INDUSTRIES_HREF && industries.length ? (
              <div key={link.href}>
                <button
                  type="button"
                  aria-expanded={industriesOpen}
                  aria-controls="mobile-industries"
                  onClick={() => setIndustriesOpen((v) => !v)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-base font-medium text-navy hover:bg-surface"
                >
                  {link.label}
                  <ChevronDown
                    className={cn(
                      'size-5 transition-transform duration-200',
                      industriesOpen && 'rotate-180',
                    )}
                    aria-hidden
                  />
                </button>
                <ul
                  id="mobile-industries"
                  hidden={!industriesOpen}
                  className="grid gap-0.5 pb-2 pl-2 sm:grid-cols-2"
                >
                  {industries.map((industry) => (
                    <li key={industry.slug}>
                      <Link
                        href={`/industries/${industry.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-2 py-2 text-[15px] text-navy hover:bg-surface"
                      >
                        <Icon icon={industry.icon} className="size-4 text-primary" />
                        {industry.name}
                      </Link>
                    </li>
                  ))}
                  <li className="sm:col-span-2">
                    <Link
                      href={INDUSTRIES_HREF}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-[15px] font-semibold text-primary"
                    >
                      View all industries
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </li>
                </ul>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                {...linkTarget(link.href)}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-base font-medium text-navy hover:bg-surface"
              >
                {link.label}
              </Link>
            ),
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <ButtonLink href={loginUrl} {...newTab} variant="outline">
              Sign In
            </ButtonLink>
            <ButtonLink href="/start-free-trial">Start Free 7-Day Trial</ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  )
}
