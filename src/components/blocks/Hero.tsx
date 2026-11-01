import type { ReactNode } from 'react'

import { BrandVideo } from '@/components/BrandVideo'
import { Preview } from '@/components/previews'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { HeroBlock } from '@/payload-types'

import { newTab } from '@/lib/links'

/** Page hero. Always the trial CTA plus pricing, so every page ends in the same next step. */
export function Hero({
  block,
  before,
  hideActions,
}: {
  block: HeroBlock
  before?: ReactNode
  /** For pages that are themselves the next step (e.g. Start Free Trial). */
  hideActions?: boolean
}) {
  const dark = block.variant === 'navy'
  // Centered copy with the intro film underneath (home page).
  const showcase = block.variant === 'showcase'
  const withPreview = block.variant !== 'statement' && !showcase && Boolean(block.preview)

  const copy = (
    <div className={cn('animate-fade-up', showcase && 'mx-auto max-w-3xl text-center')}>
      {before && (
        <div
          className={cn(
            dark && '[&_a]:text-sky [&_ol]:text-white/60 [&_[aria-current]]:text-white',
          )}
        >
          {before}
        </div>
      )}
      {block.eyebrow &&
        (dark ? (
          <p className="tag tag-light">{block.eyebrow}</p>
        ) : (
          <p className="eyebrow inline-flex rounded-full bg-white px-3 py-1.5 shadow-card">
            {block.eyebrow}
          </p>
        ))}
      <h1
        className={cn(
          'font-semibold tracking-[-0.025em]',
          block.eyebrow && 'mt-6',
          block.variant === 'statement'
            ? 'max-w-4xl text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem]'
            : showcase
              ? 'text-[2.6rem] leading-[1.05] sm:text-5xl lg:text-[3.75rem]'
              : 'text-[2.5rem] leading-[1.08] sm:text-5xl lg:text-[3.4rem]',
          dark && 'text-white',
        )}
      >
        {block.heading}
      </h1>
      {block.subheading && (
        <p
          className={cn(
            'measure mt-6 text-lg leading-relaxed md:text-xl',
            dark && 'text-white/75',
            showcase && 'mx-auto',
          )}
        >
          {block.subheading}
        </p>
      )}
      {!hideActions && (
        <div className={cn('mt-9 flex flex-wrap items-center gap-3', showcase && 'justify-center')}>
          <ButtonLink href="/start-free-trial" size="lg" arrow>
            Start Free 7-Day Trial
          </ButtonLink>
          {block.secondary === 'signin' ? (
            <ButtonLink
              href="/sign-in"
              {...newTab}
              size="lg"
              variant={dark ? 'outline-white' : 'outline'}
            >
              Sign In
            </ButtonLink>
          ) : block.secondary !== 'none' ? (
            <ButtonLink href="/pricing" size="lg" variant={dark ? 'outline-white' : 'outline'}>
              See pricing
            </ButtonLink>
          ) : null}
        </div>
      )}
    </div>
  )

  return (
    <section
      // The Showcase hero starts under the transparent header, so the sky runs to the top.
      data-hero-under-header={showcase || undefined}
      className={cn(
        'relative overflow-hidden',
        showcase && '-mt-16 md:-mt-[72px]',
        dark
          ? 'bg-navy-hero'
          : showcase
            ? 'bg-sky'
            : block.variant === 'split'
              ? 'bg-airy'
              : 'bg-white',
      )}
    >
      <div
        className={cn(
          'container-x',
          showcase
            ? 'pt-24 pb-4 md:pt-[140px] md:pb-4'
            : withPreview
              ? 'grid items-center gap-14 pt-14 pb-20 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-28'
              : 'pt-16 pb-16 md:pt-24 md:pb-20',
        )}
      >
        {copy}
        {showcase && (
          <div className="mt-14 animate-fade-up [animation-delay:150ms] md:mt-16">
            <BrandVideo />
          </div>
        )}
        {withPreview && (
          <div className="animate-fade-up [animation-delay:150ms]">
            <Preview name={block.preview} />
          </div>
        )}
      </div>
      {block.variant === 'statement' && (
        <div aria-hidden className="container-x">
          <div className="h-px bg-gradient-to-r from-primary/40 via-line to-transparent" />
        </div>
      )}
    </section>
  )
}
