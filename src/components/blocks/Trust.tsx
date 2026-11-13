import Image from 'next/image'
import type { CSSProperties } from 'react'

import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import { mediaSrc } from '@/lib/media'
import type { TrustBlock } from '@/payload-types'

type Logo = NonNullable<TrustBlock['logos']>[number]

/** A client's uploaded logo, with its name as the alt text; the monogram until one is uploaded. */
function ClientLogo({ logo }: { logo: Logo }) {
  const media = typeof logo.logo === 'object' ? logo.logo : null
  const src = mediaSrc(media)
  if (!media || !src) return <Monogram name={logo.name} />
  return (
    <span className="flex h-12 items-center justify-center md:h-14">
      <Image
        src={src}
        alt={logo.name}
        width={media.width ?? 220}
        height={media.height ?? 56}
        sizes="220px"
        className="h-full w-auto max-w-[220px] object-contain"
      />
    </span>
  )
}

/** Monogram mark for a client without an uploaded logo. */
function Monogram({ name }: { name: string }) {
  const letters = name
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
  return (
    <span className="flex items-center justify-center gap-3 text-navy/45 transition-colors duration-300 hover:text-navy/75">
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-current text-sm font-bold tracking-tight"
      >
        {letters}
      </span>
      <span className="text-base leading-tight font-semibold tracking-tight whitespace-nowrap md:text-lg">
        {name}
      </span>
    </span>
  )
}

/** Customer logo strip and security badges, directly under the home hero. */
export function Trust({ block }: { block: TrustBlock }) {
  const { logos, badges } = block
  return (
    <section className="pt-20 pb-24 md:pt-24 md:pb-32">
      <div className="container-x">
        {!!logos?.length && (
          <div>
            {block.logosHeading && (
              <h2 className="text-center text-sm font-medium tracking-normal text-muted">
                {block.logosHeading}
              </h2>
            )}
            {/* Auto-scrolling strip: the list twice in a row, slid by half its width so it loops
                seamlessly. Pauses on hover; with reduced motion it's one still, centred list. */}
            <div className="group relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:[mask-image:none]">
              <div
                className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none"
                style={
                  { '--marquee-duration': `${Math.max(logos.length * 6, 24)}s` } as CSSProperties
                }
              >
                {[0, 1].map((copy) => (
                  <ul
                    key={copy}
                    aria-hidden={copy === 1 || undefined}
                    className={cn(
                      'flex shrink-0 items-center gap-x-14 pr-14',
                      copy === 1
                        ? 'motion-reduce:hidden'
                        : 'motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-10 motion-reduce:pr-0',
                    )}
                  >
                    {logos.map((logo) => (
                      <li key={logo.id ?? logo.name} className="shrink-0">
                        <ClientLogo logo={logo} />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        )}

        {!!badges?.length && (
          <div className="mt-24 grid gap-12 md:mt-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <Reveal>
              {block.badgesHeading && (
                <SectionHeading
                  align="left"
                  title={block.badgesHeading}
                  description={block.badgesIntro ?? undefined}
                />
              )}
            </Reveal>
            <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
              {badges.map((badge, i) => (
                <Reveal as="li" key={badge.id ?? badge.title} delay={i * 70} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                    <Icon icon={badge.icon} className="size-4.5" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{badge.title}</h3>
                    {badge.description && (
                      <p className="mt-1 text-[15px] leading-relaxed">{badge.description}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
