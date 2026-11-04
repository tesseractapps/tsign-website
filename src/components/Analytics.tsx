'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/Button'

/**
 * Countries whose cookie laws need consent before analytics: the EU and EEA (ePrivacy) and the UK
 * (PECR). Visitors from these, or whose country is unknown, are asked first.
 */
const CONSENT_COUNTRIES = new Set(
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB'.split(
    ' ',
  ),
)

/** The visitor's answer, kept for 12 months. An essential cookie, so it needs no consent itself. */
const CONSENT_COOKIE = 'tsign_consent'
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365
/** Fired by "Cookie settings" in the footer to show the banner again. */
const OPEN_COOKIE_SETTINGS = 'tsign:cookie-settings'
/** Fired after the choice is saved, so the component re-reads the cookie. */
const CONSENT_CHANGED = 'tsign:consent-changed'

type Choice = 'granted' | 'denied'

/** `none` before the visitor answers; `unknown` on the server, which can't read the cookie. */
function readChoice(): Choice | 'none' {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(granted|denied)`))
  return (match?.[1] as Choice | undefined) ?? 'none'
}

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_CHANGED, onChange)
  return () => window.removeEventListener(CONSENT_CHANGED, onChange)
}

function saveChoice(choice: Choice) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`
  window.dispatchEvent(new Event(CONSENT_CHANGED))
}

/** Google Analytics' cookies (`_ga`, `_ga_…`, `_gid`, `_gat`), removed when analytics is turned off. */
function clearAnalyticsCookies() {
  const domains = ['', location.hostname, `.${location.hostname.split('.').slice(-2).join('.')}`]
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0]!)) {
    if (!/^(_ga|_gid|_gat)/.test(name)) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`
    }
  }
}

/**
 * Google Analytics 4 with the consent each visitor's country needs. EU, EEA and UK visitors (and
 * anyone whose country can't be told) see a banner at the bottom of the page, and GA loads only
 * after they accept. Everyone else gets GA straight away. "Cookie settings" in the footer reopens
 * the banner for anyone; turning analytics off removes its cookies and reloads, so it stops.
 */
export function Analytics({ gaId }: { gaId: string }) {
  const choice = useSyncExternalStore(subscribe, readChoice, () => 'unknown' as const)
  // Whether the visitor's country needs consent first; null until /api/visitor-country answers.
  const [needsConsent, setNeedsConsent] = useState<boolean | null>(null)
  // Opened again from the footer's "Cookie settings".
  const [reopened, setReopened] = useState(false)

  useEffect(() => {
    // Only asked when no choice is saved: a saved choice decides on its own.
    if (readChoice() !== 'none') return
    let cancelled = false
    fetch('/api/visitor-country')
      .then((res) => (res.ok ? (res.json() as Promise<{ country?: string | null }>) : null))
      .then((body) => {
        if (cancelled) return
        const country = body?.country
        setNeedsConsent(!country || CONSENT_COUNTRIES.has(country))
      })
      .catch(() => !cancelled && setNeedsConsent(true))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const reopen = () => setReopened(true)
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen)
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen)
  }, [])

  const load = choice === 'granted' || (choice === 'none' && needsConsent === false)
  const open = reopened || (choice === 'none' && needsConsent === true)

  function decide(next: Choice) {
    setReopened(false)
    saveChoice(next)
    // Analytics was running (accepted, or on by default): clear it and reload so it stops.
    if (next === 'denied' && load) {
      clearAnalyticsCookies()
      location.reload()
    }
  }

  return (
    <>
      {load && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}
          </Script>
        </>
      )}
      {open && (
        <section aria-label="Cookie choices" className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4">
          <div className="mx-auto flex max-w-4xl flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-float sm:flex-row sm:items-center sm:gap-6 sm:p-6">
            <p className="text-sm leading-relaxed text-body">
              We use essential cookies to make our site work. With your permission, we’d also use
              analytics cookies to understand how it’s used and improve it. See our{' '}
              <Link
                href="/privacy#cookies-and-tracking-technologies"
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => decide('denied')}
                className="flex-1 sm:flex-none"
              >
                Reject
              </Button>
              <Button size="sm" onClick={() => decide('granted')} className="flex-1 sm:flex-none">
                Accept
              </Button>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

/** "Cookie settings" in the footer: shows the banner so the visitor can change their choice. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}
      className={className}
    >
      Cookie settings
    </button>
  )
}
