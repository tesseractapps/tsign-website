import Image from 'next/image'

import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { mediaSrc } from '@/lib/media'
import type { TrustBlock } from '@/payload-types'

type Logo = NonNullable<TrustBlock['logos']>[number]

/** A client's uploaded logo, with its name as the alt text; the monogram until one is uploaded. */
function ClientLogo({ logo }: { logo: Logo }) {
  const media = typeof logo.logo === 'object' ? logo.logo : null
  const src = mediaSrc(media)
  if (!media || !src) return <Monogram name={logo.name} />
  return (
    <span className="flex h-10 items-center justify-center">
      <Image
        src={src}
        alt={logo.name}
        width={media.width ?? 160}
        height={media.height ?? 40}
        sizes="160px"
        className="h-full max-h-10 w-auto max-w-[160px] object-contain"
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
    <span className="flex items-center justify-center gap-2.5 text-navy/45 transition-colors duration-300 hover:text-navy/75">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg border-[1.5px] border-current text-[11px] font-bold tracking-tight"
      >
        {letters}
      </span>
      <span className="text-[15px] font-semibold tracking-tight whitespace-nowrap">{name}</span>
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
            <ul className="mt-8 grid grid-cols-2 items-center gap-x-6 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
              {logos.map((logo) => (
                <li key={logo.id ?? logo.name}>
                  <ClientLogo logo={logo} />
                </li>
              ))}
            </ul>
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
                      <p className="mt-1 text-[15px] leading-relaxed">
                        {badge.description}
                      </p>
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
