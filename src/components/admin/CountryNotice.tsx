'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })

type Usage = { code: string; others: string[]; activeOthers: string[] }

/**
 * Billing → Countries: says what turning this country off, or deleting it, does to the plans'
 * prices in its currency, before it's saved. Mirrors the hooks in `collections/Countries.ts`.
 */
export function CountryNotice() {
  const { id } = useDocumentInfo()
  const country = useFormFields(([fields]) => fields.country?.value as string | undefined)
  const currency = useFormFields(([fields]) => fields.currency?.value as number | undefined)
  const active = useFormFields(([fields]) => fields.active?.value as boolean | undefined)
  const wasActive = useFormFields(([fields]) => fields.active?.initialValue as boolean | undefined)
  const [usage, setUsage] = useState<Usage | null>(null)

  useEffect(() => {
    if (!currency) return
    let cancelled = false
    const others = new URLSearchParams({
      'where[currency][equals]': String(currency),
      depth: '0',
      limit: '300',
    })
    if (id) others.set('where[id][not_equals]', String(id))
    Promise.all([
      fetch(`/api/currencies/${currency}?depth=0`, { credentials: 'include' }).then((r) =>
        r.json(),
      ),
      fetch(`/api/countries?${others}`, { credentials: 'include' }).then((r) => r.json()),
    ])
      .then(
        ([doc, list]: [{ code: string }, { docs: { country: string; active?: boolean }[] }]) => {
          if (cancelled) return
          const name = (code: string) => countryNames.of(code) ?? code
          setUsage({
            code: doc.code,
            others: list.docs.map((row) => name(row.country)),
            activeOthers: list.docs.filter((row) => row.active).map((row) => name(row.country)),
          })
        },
      )
      .catch(() => !cancelled && setUsage(null))
    return () => {
      cancelled = true
    }
  }, [currency, id])

  if (!usage || !country || !currency) return null
  const place = countryNames.of(country) ?? country
  const { code } = usage

  if (code === 'USD') {
    return (
      <Notice>
        {place} uses USD, the plans’ base price, so turning it off or deleting it doesn’t change any
        plan prices.
      </Notice>
    )
  }

  const turningOff = id && wasActive && active === false
  const offText = usage.activeOthers.length
    ? `${code} prices stay on, because ${list(usage.activeOthers)} still ${usage.activeOthers.length === 1 ? 'uses' : 'use'} ${code}.`
    : `This turns off the ${code} prices on every plan: they stay saved, but aren’t shown or charged until a country using ${code} is on again.`
  const deleteText = usage.others.length
    ? `Deleting ${place} keeps the ${code} prices, because ${list(usage.others)} also ${usage.others.length === 1 ? 'uses' : 'use'} ${code}.`
    : `Deleting ${place} deletes the ${code} prices from every plan. This can’t be undone.`

  return (
    <Notice tone={turningOff ? 'warning' : 'info'}>
      {turningOff && (
        <p style={{ margin: '0 0 6px', fontWeight: 600 }}>
          Saving with {place} off: visitors from {place} will see USD and can’t sign up. {offText}
        </p>
      )}
      {id && <p style={{ margin: 0 }}>{deleteText}</p>}
      {!id && (
        <p style={{ margin: 0 }}>
          {place} can only be switched on once every active plan has a {code} price (Billing →
          Plans). Save it switched off until then.
        </p>
      )}
    </Notice>
  )
}

const list = (names: string[]) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

function Notice({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'warning'
  children: React.ReactNode
}) {
  const color = tone === 'warning' ? 'var(--theme-warning-500)' : 'var(--theme-elevation-400)'
  return (
    <div
      role={tone === 'warning' ? 'alert' : 'note'}
      style={{
        borderLeft: `4px solid ${color}`,
        background: 'var(--theme-elevation-50)',
        padding: '12px 16px',
        marginBottom: 24,
        borderRadius: 4,
        fontSize: 14,
        lineHeight: 1.5,
      }}
    >
      {children}
    </div>
  )
}
