'use client'

import { Loader2, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { Button, ButtonArrow } from '@/components/ui/Button'
import { RequiredMark, RequiredNote } from '@/components/ui/Required'
import {
  addressFormat,
  businessTypes,
  identifiersFor,
  parseAccountDetails,
  validateAccountDetails,
  type AccountErrors,
  type AccountType,
  type BusinessType,
} from '@/lib/account-details'
import { cn } from '@/lib/cn'
import { useCurrencies, useSignupCountries } from '@/components/CurrencyProvider'
import { currencyForCountry, type Currency } from '@/lib/currencies'
import { checkPhone, diallingCode, phoneExample } from '@/lib/phone'
import { subdivisionsFor } from '@/lib/subdivisions'
import {
  formatPlanPrice,
  parseTeamSize,
  planPrice,
  priceNote,
  teamSizeError,
  type Interval,
  type PricedPlan,
  type TeamSizeRange,
} from '@/lib/pricing'

import { rememberPricingEntry } from './CheckoutBackGuard'
import { EmailVerificationField } from './EmailVerificationField'
import { formatInput } from './formatInput'
import { fieldClass } from './form'
import { PlanIcon } from './PlanIcon'

export type CheckoutSelection = {
  planId: number | string
  planName: string
  interval: Interval
  trial: boolean
  trialDays: number
  /** The plan's prices: the form shows them in the currency of the chosen country. */
  plan: PricedPlan
  /** Set for per-user plans: the form asks for a team size within this range. */
  teamSize: TeamSizeRange | null
  /** Individual plans collect personal details; per-user (team) plans collect organisation details. */
  accountType: AccountType
}

/** Label, control and error message for one form field. `children` receives the a11y props. */
function Field({
  name,
  label,
  optional,
  error,
  className,
  children,
}: {
  name: string
  label: ReactNode
  optional?: boolean
  error?: string
  className?: string
  children: (props: {
    id: string
    name: string
    'aria-invalid': boolean
    'aria-describedby'?: string
    'aria-required'?: boolean
    className: string
  }) => ReactNode
}) {
  const id = `checkout-${name}`
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold text-navy">
        {label}
        {optional ? <span className="font-normal text-muted"> (optional)</span> : <RequiredMark />}
      </label>
      {children({
        id,
        name,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
        'aria-required': !optional || undefined,
        className: fieldClass(error),
      })}
      <p id={`${id}-error`} className="mt-2 text-sm text-accent empty:hidden">
        {error}
      </p>
    </div>
  )
}

/** A group of fields. Without a visible `title`, `label` names it for screen readers only. */
function Section({
  title,
  label,
  children,
}: {
  title?: string
  label?: string
  children: ReactNode
}) {
  return (
    <fieldset className="border-t border-line pt-6 first-of-type:border-t-0 first-of-type:pt-0">
      {title ? (
        <legend className="float-left mb-4 w-full text-sm font-bold tracking-wide text-navy uppercase">
          {title}
        </legend>
      ) : (
        <legend className="sr-only">{label}</legend>
      )}
      <div className="clear-both grid gap-x-5 gap-y-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

/**
 * Collects the account details for the chosen plan (personal for Individual, organisation for
 * per-user plans) and sends them with the plan to /api/checkout, which creates the Stripe customer
 * and Checkout Session.
 */
export function CheckoutDialog({
  selection,
  currency,
  onClose,
}: {
  selection: CheckoutSelection | null
  currency: Currency
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  // Set on submit, so focus moves to the first error then, but not when a single field is checked.
  const focusErrorRef = useRef(false)
  // The only countries that can buy (Billing → Countries in the CMS).
  const allowedCountries = useSignupCountries()
  const currencies = useCurrencies()
  // Until their location arrives (below), guess from the currency: the only sign-up country using it.
  const [country, setCountry] = useState(() => {
    const local = currency.countries.filter((c) => allowedCountries.includes(c))
    return local.length === 1 ? local[0] : ''
  })
  // The initial guess, so the located country can replace it but not a country the visitor chose.
  const guessRef = useRef(country)
  // A country found from the currency or location can't be changed (it sets the billing currency);
  // the dropdown stays open only when neither found one, so nobody is stuck.
  const [countryLocked, setCountryLocked] = useState(Boolean(country))
  const countryRef = useRef(country)
  useEffect(() => {
    countryRef.current = country
  }, [country])
  // Controlled so it resets when the country (and so the list of states) changes.
  const [state, setState] = useState('')
  const [businessType, setBusinessType] = useState<BusinessType | ''>('')
  const [teamSize, setTeamSize] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<AccountErrors>({})
  const [serverError, setServerError] = useState('')
  // Proof from /api/verify-email/confirm that the email was verified; cleared when it changes.
  const [emailToken, setEmailToken] = useState<string | null>(null)

  const countries = useMemo(() => {
    const names = new Intl.DisplayNames(['en'], { type: 'region' })
    return allowedCountries
      .map((code) => ({ code, name: names.of(code) ?? code }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [allowedCountries])

  // Preselect the visitor's country, once, if they can sign up from there and haven't chosen one.
  const locatedRef = useRef(false)
  useEffect(() => {
    if (!selection || locatedRef.current) return
    locatedRef.current = true
    fetch('/api/visitor-country')
      .then((res) => (res.ok ? (res.json() as Promise<{ country?: string | null }>) : null))
      .then((body) => {
        const located = body?.country
        if (!located || !allowedCountries.includes(located)) return
        const current = countryRef.current
        // Only replace the currency-based guess, never a country the visitor picked.
        if (current === located || (current && current !== guessRef.current)) return
        setCountry(located)
        setCountryLocked(true)
        setState('')
      })
      .catch(() => undefined)
  }, [selection, allowedCountries])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selection && !dialog.open) {
      setTeamSize(String(selection.teamSize?.min ?? ''))
      setEmailToken(null)
      setErrors({})
      setServerError('')
      dialog.showModal()
    } else if (!selection && dialog.open) {
      dialog.close()
    }
  }, [selection])

  // Back from Stripe can restore this page from the back/forward cache with the modal still open
  // and stuck on "Opening checkout…". Reset it.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      setLoading(false)
      dialogRef.current?.close()
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  // After a submit finds errors (in the browser or on the server), move focus to the first one.
  useEffect(() => {
    if (!focusErrorRef.current || Object.keys(errors).length === 0) return
    focusErrorRef.current = false
    dialogRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  // While the form is open the page behind it doesn't scroll.
  useEffect(() => {
    if (!selection) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [selection])

  /**
   * Checks one field as the visitor leaves it, the same way the server will, so a mistyped phone,
   * ABN or GSTIN is flagged straight away. Empty fields wait for the submit.
   */
  function checkField(name: string) {
    const form = formRef.current
    if (!form || !selection) return
    const data = new FormData(form)
    const value = String(data.get(name) ?? '').trim()
    const found = validateAccountDetails(
      parseAccountDetails(
        { ...Object.fromEntries(data), accountType: selection.accountType, acceptTerms: true },
        allowedCountries,
      ),
    )
    setErrors((current) => {
      const next = { ...current }
      if (value && found[name]) next[name] = found[name]
      else delete next[name]
      return next
    })
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selection) return
    const { accountType } = selection
    const data = new FormData(event.currentTarget)
    const fields = {
      ...Object.fromEntries(data),
      accountType,
      acceptTerms: data.get('acceptTerms') === 'on',
    }
    const found = validateAccountDetails(parseAccountDetails(fields, allowedCountries))
    if (!found.email && !emailToken) found.email = 'Verify this email to continue.'
    if (selection.teamSize && !parseTeamSize(teamSize, selection.teamSize))
      found.teamSize = teamSizeError(selection.teamSize)
    focusErrorRef.current = true
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selection.planId,
          interval: selection.interval,
          trial: selection.trial,
          // What the form showed; the server bills the country's currency and checks they match.
          currency: billed.code,
          teamSize: selection.teamSize ? Number(teamSize) : undefined,
          // Raw fields: the server parses and validates them again.
          details: fields,
          emailToken,
          website: data.get('website'),
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        url?: string
        error?: string
        code?: string
        errors?: AccountErrors
      }
      if (body.errors) {
        focusErrorRef.current = true
        setErrors(body.errors)
      }
      // The verification expired or didn't match, or the email turned out to have an account.
      if (body.errors?.email) setEmailToken(null)
      // The message and sign-in link show under the email field instead.
      if (body.code === 'email_exists') {
        setLoading(false)
        return
      }
      if (!res.ok || !body.url) throw new Error(body.error || 'Could not start checkout.')
      // Lets Back on the status page return here, past the Stripe pages (see CheckoutBackGuard).
      rememberPricingEntry()
      window.location.assign(body.url)
    } catch (error) {
      setServerError(
        error instanceof Error && error.message !== 'Failed to fetch'
          ? error.message
          : 'Connection failed. Check your internet connection and try again.',
      )
      setLoading(false)
    }
  }

  const isOrg = selection?.accountType === 'organisation'
  const seats = selection?.teamSize ? parseTeamSize(teamSize, selection.teamSize) : null
  // Billed in the chosen country's currency (Billing → Countries); the page's until one is chosen.
  const billed = country ? currencyForCountry(currencies, country) : currency
  const price = selection ? planPrice(selection.plan, billed, selection.interval) : null
  const identifiers = isOrg && country ? identifiersFor(country) : []
  const format = addressFormat(country)
  const states = subdivisionsFor(country)
  const dialCode = diallingCode(country)
  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="checkout-title"
      aria-describedby="checkout-summary"
      // Closes only from the X, Cancel or Escape, never on a backdrop click, so a stray click
      // doesn't throw away a half-filled form.
      onClose={onClose}
      // Fixed height, with only the body scrolling.
      className="m-auto h-[min(780px,calc(100dvh-2rem))] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-[14px] bg-white p-0 text-body shadow-card-hover backdrop:bg-navy/60 open:flex open:flex-col"
    >
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-8">
        <div>
          <div className="flex items-center gap-3">
            <PlanIcon perUser={isOrg} />
            <h2 id="checkout-title" className="text-2xl font-semibold">
              {selection?.planName}
            </h2>
          </div>
          <p id="checkout-summary" className="mt-3 text-sm">
            {price && (
              <span className="font-semibold text-navy tabular-nums">
                {formatPlanPrice(price)} {isOrg ? 'per user per month' : 'per month'}
              </span>
            )}
            {price ? ', billed ' : 'Billed '}
            {selection?.interval === 'year' ? 'yearly' : 'monthly'}
            {price && selection?.interval === 'year' && (
              <span className="tabular-nums">
                {' '}
                ({formatPlanPrice({ ...price, amount: price.amount * 12 })}
                {isOrg ? ' per user' : ''})
              </span>
            )}
            {selection?.trial && ` after a ${selection.trialDays}-day free trial`}. You&apos;ll add
            payment details on the next step, through our secure Stripe payment gateway.
          </p>
          {price && (
            <p className="mt-1 text-xs text-muted" aria-live="polite">
              {priceNote(billed, price.local)}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Close"
          disabled={loading}
          onClick={close}
          className="-mt-1 -mr-2 shrink-0 rounded-full p-2 text-muted transition-colors hover:bg-navy/5 hover:text-navy"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      {/* Its own compositing layer, so scrolling repaints only this panel, not the page behind. */}
      <div className="min-h-0 flex-1 transform-gpu overflow-y-auto overscroll-contain px-6 py-6 [contain:paint] sm:px-8">
        {/* Rendered only once a plan is chosen, never on the server: the country names come from
            Intl.DisplayNames, which differs between Node and browsers and would break hydration. */}
        {selection && (
          <form
            ref={formRef}
            id="checkout-form"
            onSubmit={onSubmit}
            noValidate
            className="space-y-6"
          >
            <RequiredNote />
            {selection?.teamSize && (
              <Section title="Team">
                <Field name="teamSize" label="Team size" error={errors.teamSize}>
                  {(p) => (
                    <input
                      {...p}
                      type="number"
                      inputMode="numeric"
                      min={selection.teamSize!.min}
                      max={selection.teamSize!.max}
                      step={1}
                      value={teamSize}
                      onChange={(e) => setTeamSize(e.target.value)}
                      className={cn(p.className, 'tabular-nums')}
                    />
                  )}
                </Field>
                <p className="self-end pb-3 text-sm tabular-nums" aria-live="polite">
                  {seats
                    ? `${seats} users × ${formatPlanPrice(price!)} = ${formatPlanPrice({ ...price!, amount: price!.amount * seats })} / month`
                    : `Billed per user, ${selection.teamSize.min} to ${selection.teamSize.max} users.`}
                </p>
              </Section>
            )}

            {isOrg && (
              <Section title="Organisation">
                <Field
                  name="organisationName"
                  label="Legal name"
                  error={errors.organisationName}
                  className="sm:col-span-2"
                >
                  {(p) => (
                    <input
                      {...p}
                      autoComplete="organization"
                      placeholder="Registered organisation name…"
                    />
                  )}
                </Field>
                <Field name="tradingName" label="Trading name" optional error={errors.tradingName}>
                  {(p) => <input {...p} placeholder="If different from the legal name…" />}
                </Field>
                <Field name="businessType" label="Business type" error={errors.businessType}>
                  {(p) => (
                    <select
                      {...p}
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                    >
                      <option value="" disabled>
                        Choose…
                      </option>
                      {businessTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              </Section>
            )}

            <Section title={isOrg ? 'Primary contact' : undefined} label="Your details">
              <Field name="firstName" label="First name" error={errors.firstName}>
                {(p) => <input {...p} autoComplete="given-name" placeholder="First name…" />}
              </Field>
              <Field name="lastName" label="Last name" error={errors.lastName}>
                {(p) => <input {...p} autoComplete="family-name" placeholder="Last name…" />}
              </Field>
              <EmailVerificationField
                label={isOrg ? 'Work email' : 'Email'}
                error={errors.email}
                token={emailToken}
                onTokenChange={setEmailToken}
              />
              <Field name="phone" label="Mobile" error={errors.phone}>
                {(p) => (
                  <div className="mt-2 flex">
                    {/* The country's dialling code, fixed: it follows the billing address country. */}
                    <span
                      aria-hidden
                      className="flex min-w-16 shrink-0 items-center justify-center rounded-l-xl border border-r-0 border-line-strong bg-surface px-3 text-muted tabular-nums select-none"
                    >
                      {dialCode || '+'}
                    </span>
                    <input
                      {...p}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      aria-label={`Mobile${dialCode ? `, after the dialling code ${dialCode}` : ''}`}
                      placeholder={phoneExample(country)}
                      // Joined to the dialling code: square on the left, and no top margin of its own.
                      className={cn(
                        p.className.replace('mt-2 ', '').replace('rounded-xl', 'rounded-r-xl'),
                        'min-w-0 tabular-nums',
                      )}
                      // Tidies the number once it's valid ("0412345678" → "412 345 678"), then checks it.
                      onBlur={(e) => {
                        const phone = checkPhone(e.target.value, country, true)
                        if (phone.ok) e.target.value = phone.national
                        checkField('phone')
                      }}
                    />
                  </div>
                )}
              </Field>
            </Section>

            <Section title="Billing address">
              <Field
                name="country"
                label="Country"
                error={errors.country}
                className="sm:col-span-2"
              >
                {(p) => (
                  <>
                    <select
                      {...p}
                      autoComplete="country"
                      value={country}
                      disabled={countryLocked}
                      onChange={(e) => {
                        setCountry(e.target.value)
                        setState('')
                      }}
                    >
                      <option value="" disabled>
                        Choose…
                      </option>
                      {countries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {/* A disabled field isn't submitted, so the locked country is sent from here. */}
                    {countryLocked && <input type="hidden" name="country" value={country} />}
                    {countryLocked && (
                      <p className="mt-2 text-xs text-muted">
                        Set from your location. If it’s wrong,{' '}
                        <Link
                          href="/contact"
                          className="text-primary underline-offset-2 hover:underline"
                        >
                          contact us
                        </Link>
                        .
                      </p>
                    )}
                  </>
                )}
              </Field>
              <Field
                name="line1"
                label="Street address"
                error={errors.line1}
                className="sm:col-span-2"
              >
                {(p) => (
                  <input {...p} autoComplete="address-line1" placeholder="Street and number…" />
                )}
              </Field>
              <Field
                name="line2"
                label="Apartment, suite or floor"
                optional
                error={errors.line2}
                className="sm:col-span-2"
              >
                {(p) => <input {...p} autoComplete="address-line2" placeholder="Unit, level…" />}
              </Field>
              {!format.fixedCity && (
                <Field name="city" label={format.cityLabel} error={errors.city}>
                  {(p) => (
                    <input
                      {...p}
                      autoComplete="address-level2"
                      placeholder={`${format.cityLabel}…`}
                    />
                  )}
                </Field>
              )}
              {format.hasState && (
                <Field
                  // Re-mount when the country changes, so a typed state doesn't carry over.
                  key={`state-${country}`}
                  name="state"
                  label={format.stateLabel}
                  optional={!format.stateRequired}
                  error={errors.state}
                >
                  {(p) =>
                    states ? (
                      <select
                        {...p}
                        autoComplete="address-level1"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                      >
                        <option value="" disabled>
                          Choose…
                        </option>
                        {states.map((s) => (
                          <option key={s.code} value={s.code}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input {...p} autoComplete="address-level1" placeholder="State…" />
                    )
                  }
                </Field>
              )}
              <Field
                name="postalCode"
                label={format.postalLabel}
                optional={!format.postalRequired}
                error={errors.postalCode}
              >
                {(p) => (
                  <input
                    {...p}
                    autoComplete="postal-code"
                    placeholder={format.postalPlaceholder}
                    className={cn(p.className, 'tabular-nums')}
                  />
                )}
              </Field>
            </Section>

            {identifiers.length > 0 && (
              <Section title="Registration and tax">
                {identifiers.map((id) => (
                  <Field
                    // Re-mount when the country changes so values don't carry across formats.
                    key={`${country}-${id.key}`}
                    name={`id_${id.key}`}
                    label={id.label}
                    optional={!id.required(businessType)}
                    error={errors[`id_${id.key}`]}
                  >
                    {(p) => (
                      <input
                        {...p}
                        spellCheck={false}
                        autoCapitalize="characters"
                        autoComplete="off"
                        // Number pad on phones for identifiers that are digits only (ABN, EIN…).
                        inputMode={/^[\d\s-]+$/.test(id.placeholder) ? 'numeric' : 'text'}
                        placeholder={id.placeholder}
                        onChange={id.format ? (e) => formatInput(e, id.format!) : undefined}
                        onBlur={() => checkField(`id_${id.key}`)}
                        className={cn(p.className, 'tabular-nums')}
                      />
                    )}
                  </Field>
                ))}
              </Section>
            )}

            <div>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  aria-required
                  aria-invalid={Boolean(errors.acceptTerms)}
                  aria-describedby={errors.acceptTerms ? 'checkout-acceptTerms-error' : undefined}
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                />
                <span>
                  {isOrg
                    ? 'I confirm I’m authorised to act for this organisation, and I agree'
                    : 'I agree'}{' '}
                  to the{' '}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="font-semibold text-primary underline-offset-2 hover:underline"
                  >
                    Terms and Conditions
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="font-semibold text-primary underline-offset-2 hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .<RequiredMark />
                </span>
              </label>
              <p id="checkout-acceptTerms-error" className="mt-2 text-sm text-accent empty:hidden">
                {errors.acceptTerms}
              </p>
            </div>

            {/* Honeypot: hidden from people, often filled by bots. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden
            />
          </form>
        )}
      </div>

      <footer className="shrink-0 border-t border-line bg-surface px-6 py-4 sm:px-8">
        <p
          role="alert"
          aria-live="polite"
          className="mb-3 text-center text-sm text-accent empty:hidden sm:text-right"
        >
          {serverError}
        </p>
        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            className="shrink-0"
            onClick={close}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="checkout-form"
            size="lg"
            className="min-w-0 flex-1 sm:flex-none"
            disabled={loading}
            aria-busy={loading}
          >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {loading
              ? 'Opening checkout…'
              : selection?.trial
                ? `Start ${selection.trialDays}-day free trial`
                : 'Continue to payment'}
            {!loading && (
              <span className="hidden sm:contents">
                <ButtonArrow />
              </span>
            )}
          </Button>
        </div>
      </footer>
    </dialog>
  )
}
