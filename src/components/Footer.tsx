import Link from 'next/link'

import { CookieSettingsButton } from '@/components/Analytics'

import { visible } from '@/fields/hidden'
import { getFooter, getHiddenPaths, linksToHidden } from '@/lib/payload'
import { gaMeasurementId } from '@/lib/analytics'
import { linkTarget } from '@/lib/links'

import { Logo } from './ui/Logo'
import { SocialIcon } from './ui/SocialIcon'

const socialLabels: Record<string, string> = {
  linkedin: 'LinkedIn',
  x: 'X',
  youtube: 'YouTube',
  facebook: 'Facebook',
  instagram: 'Instagram',
}

export async function Footer() {
  const [footer, hiddenPaths] = await Promise.all([getFooter(), getHiddenPaths()])

  return (
    <footer className="bg-navy text-white/70">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Logo inverted />
          {footer.tagline && (
            <p className="mt-5 max-w-xs text-sm leading-relaxed">{footer.tagline}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
          {visible(footer.columns).map((column) => (
            <div key={column.id ?? column.title}>
              <h3 className="text-sm font-semibold text-white">{column.title}</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {visible(column.links)
                  .filter((link) => !linksToHidden(link.href, hiddenPaths))
                  .map((link) => (
                    <li key={link.id ?? link.href}>
                      <Link
                      href={link.href}
                      {...linkTarget(link.href)}
                      className="transition-colors hover:text-white"
                    >
                        {link.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-start justify-between gap-4 py-6 text-xs sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              © {new Date().getFullYear()} TesseractApps. All rights reserved.
            </p>
            {/* With analytics on, anyone can change their cookie choice. */}
            {gaMeasurementId() && <CookieSettingsButton className="cursor-pointer hover:text-white" />}
          </div>
          <ul className="flex gap-2">
            {visible(footer.socials).map((social) => (
              <li key={social.id ?? social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`T sign on ${socialLabels[social.platform] ?? social.platform}`}
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <SocialIcon platform={social.platform} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
