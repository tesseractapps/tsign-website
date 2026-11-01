'use client'

import { ChevronDown, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { cn } from '@/lib/cn'
import { enquiryTypes, isEnquiryType } from '@/lib/contact'

import { Button } from './ui/Button'
import { Mascot } from './ui/Mascot'

type Field = 'name' | 'email' | 'enquiryType' | 'message'
type Errors = Partial<Record<Field, string>>

const inputClass =
  'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-navy placeholder:text-muted transition-[border-color,box-shadow] duration-200 focus:ring-4 focus:outline-none'

const labelClass = 'flex text-sm font-semibold text-navy'

const fieldClass = (error?: string) =>
  cn(
    inputClass,
    error
      ? 'border-accent focus:border-accent focus:ring-accent/10'
      : 'border-line-strong focus:border-primary focus:ring-primary/10',
  )

function validate(data: FormData): Errors {
  const errors: Errors = {}
  if (!String(data.get('name') ?? '').trim()) errors.name = 'Enter your name.'
  const email = String(data.get('email') ?? '').trim()
  if (!email) errors.email = 'Enter your email.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter an email like name@company.com.'
  if (!isEnquiryType(data.get('enquiryType'))) errors.enquiryType = 'Choose an enquiry type.'
  if (String(data.get('message') ?? '').trim().length < 10) {
    errors.message = 'Tell us a little more (at least 10 characters).'
  }
  return errors
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p id={id} className="mt-2 text-sm text-accent empty:hidden">
      {message}
    </p>
  )
}

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const found = validate(data)
    setErrors(found)
    setServerError('')

    const firstInvalid = (['name', 'email', 'enquiryType', 'message'] as const).find((f) => found[f])
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setState('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      })
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(body.error || 'We couldn’t send your message. Please try again.')
      form.reset()
      setState('sent')
    } catch (err) {
      setServerError(
        err instanceof Error && err.message !== 'Failed to fetch'
          ? err.message
          : 'Connection failed. Check your internet connection and try again.',
      )
      setState('idle')
    }
  }

  if (state === 'sent') {
    return (
      <div className="flex flex-col items-center py-12 text-center" role="status">
        <Mascot pose="wave" className="w-20" />
        <h2 className="mt-5 text-2xl font-semibold">Message sent</h2>
        <p className="mt-2">Thanks for reaching out. We’ll get back to you soon.</p>
        <Button variant="outline" className="mt-8" onClick={() => setState('idle')}>
          Send another message
        </Button>
      </div>
    )
  }

  const describedBy = (field: Field) => (errors[field] ? `${field}-error` : undefined)

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          placeholder="Your name…"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy('name')}
          className={fieldClass(errors.name)}
        />
        <FieldError id="name-error" message={errors.name} />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="name@company.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy('email')}
          className={fieldClass(errors.email)}
        />
        <FieldError id="email-error" message={errors.email} />
      </div>
      <div>
        <label htmlFor="company" className={cn(labelClass, 'justify-between gap-2')}>
          Company / Organisation
          <span className="font-normal text-muted">Optional</span>
        </label>
        <input
          id="company"
          name="company"
          autoComplete="organization"
          placeholder="Organisation name…"
          className={fieldClass()}
        />
      </div>
      <div>
        <label htmlFor="enquiryType" className={labelClass}>
          Enquiry Type
        </label>
        <div className="relative">
          <select
            id="enquiryType"
            name="enquiryType"
            defaultValue=""
            aria-invalid={Boolean(errors.enquiryType)}
            aria-describedby={describedBy('enquiryType')}
            className={cn(
              fieldClass(errors.enquiryType),
              'cursor-pointer appearance-none pr-11 invalid:text-muted',
            )}
            required
          >
            <option value="" disabled>
              Choose a topic…
            </option>
            {enquiryTypes.map((type) => (
              <option key={type} value={type} className="text-navy">
                {type}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-4 mt-1 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
        </div>
        <FieldError id="enquiryType-error" message={errors.enquiryType} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className={labelClass}>
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          placeholder="How can we help? A little detail lets us reply with the right answer…"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy('message')}
          className={fieldClass(errors.message)}
        />
        <FieldError id="message-error" message={errors.message} />
      </div>
      {/* Honeypot: hidden from people, often filled by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-muted sm:max-w-xs">
          We use your details only to reply. See our{' '}
          <Link href="/privacy" className="underline hover:text-navy">
            Privacy Policy
          </Link>
          .
        </p>
        <Button type="submit" size="lg" className="w-full shrink-0 sm:w-auto" disabled={state === 'sending'}>
          {state === 'sending' && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {state === 'sending' ? 'Sending…' : 'Send Message'}
        </Button>
      </div>
      <p role="alert" aria-live="polite" className="-mt-2 text-sm text-accent empty:hidden sm:col-span-2">
        {serverError}
      </p>
    </form>
  )
}
