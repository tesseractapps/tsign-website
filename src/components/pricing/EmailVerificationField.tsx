'use client'

import { CheckCircle2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { RequiredMark } from '@/components/ui/Required'
import { EMAIL_EXISTS, isEmail } from '@/lib/account-details'
import { cn } from '@/lib/cn'

import { fieldClass } from './form'
import { newTab } from '@/lib/links'

const CODE_LENGTH = 6

/**
 * Email input with one-time-code verification. Sends a code via /api/verify-email, checks it via
 * /api/verify-email/confirm, and hands the resulting token to the parent for /api/checkout.
 * Changing the email after verifying clears the token. An email that already has a T sign account
 * (checked in Salesforce) gets a sign-in link instead of a code.
 */
export function EmailVerificationField({
  label,
  error,
  token,
  onTokenChange,
}: {
  label: string
  error?: string
  token: string | null
  onTokenChange: (token: string | null) => void
}) {
  const [email, setEmail] = useState('')
  const [verifiedEmail, setVerifiedEmail] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'send' | 'confirm' | null>(null)
  const [message, setMessage] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const codeRef = useRef<HTMLInputElement>(null)

  const verified = Boolean(token) && verifiedEmail === email.trim().toLowerCase()
  const shownError = message || error

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  async function post<T>(url: string, body: object) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = (await res.json().catch(() => ({}))) as T & { error?: string; resendIn?: number }
    return { ok: res.ok, data }
  }

  async function sendCode() {
    const value = email.trim()
    if (!isEmail(value)) {
      setMessage('Enter an email like name@company.com.')
      return
    }
    setBusy('send')
    setMessage('')
    try {
      const { ok, data } = await post<{ resendIn?: number; token?: string }>('/api/verify-email', {
        email: value,
      })
      if (data.resendIn) setResendIn(data.resendIn)
      if (!ok) throw new Error(data.error || 'We couldn’t send the code.')
      // The server's temporary testing bypass verifies at once, with no code to enter.
      if (data.token) {
        setVerifiedEmail(value.toLowerCase())
        onTokenChange(data.token)
        return
      }
      setCodeSent(true)
      setCode('')
      requestAnimationFrame(() => codeRef.current?.focus())
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'We couldn’t send the code.')
    } finally {
      setBusy(null)
    }
  }

  async function confirmCode(value = code) {
    if (value.length !== CODE_LENGTH) {
      setMessage(`Enter the ${CODE_LENGTH}-digit code.`)
      return
    }
    setBusy('confirm')
    setMessage('')
    try {
      const { ok, data } = await post<{ token?: string }>('/api/verify-email/confirm', {
        email: email.trim(),
        code: value,
      })
      if (!ok || !data.token) throw new Error(data.error || 'That code isn’t right.')
      setVerifiedEmail(email.trim().toLowerCase())
      setCodeSent(false)
      onTokenChange(data.token)
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'That code isn’t right.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="sm:col-span-2">
      <label htmlFor="checkout-email" className="text-sm font-semibold text-navy">
        {label}
        <RequiredMark />
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            id="checkout-email"
            name="email"
            type="email"
            aria-required
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="name@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setMessage('')
              if (token) onTokenChange(null)
              setCodeSent(false)
            }}
            aria-invalid={Boolean(shownError) && !verified}
            aria-describedby="checkout-email-error"
            className={cn(fieldClass(verified ? undefined : shownError), verified && 'pr-11')}
          />
          {verified && (
            <CheckCircle2
              className="absolute top-1/2 right-3.5 mt-1 size-5 -translate-y-1/2 text-success"
              aria-hidden
            />
          )}
        </div>
        {!verified && (
          <Button
            type="button"
            variant="outline"
            className="mt-2 shrink-0"
            onClick={sendCode}
            disabled={busy !== null || resendIn > 0}
          >
            {busy === 'send' && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {codeSent ? (resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code') : 'Send code'}
          </Button>
        )}
      </div>

      {codeSent && !verified && (
        <div className="mt-3 rounded-xl bg-primary-50/70 p-4">
          <label htmlFor="checkout-code" className="text-sm">
            We sent a {CODE_LENGTH}-digit code to{' '}
            <strong className="text-navy">{email.trim()}</strong>. It expires in 10 minutes.
          </label>
          <div className="flex gap-2">
            <input
              ref={codeRef}
              id="checkout-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={CODE_LENGTH}
              placeholder="000000"
              value={code}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH)
                setCode(value)
                setMessage('')
                // Confirm automatically once all digits are in (also covers paste and autofill).
                if (value.length === CODE_LENGTH) void confirmCode(value)
              }}
              onKeyDown={(e) => {
                // Enter would submit the whole checkout form.
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void confirmCode()
                }
              }}
              className={cn(
                fieldClass(),
                'flex-1 text-center text-lg font-semibold tracking-[0.5em] tabular-nums',
              )}
            />
            <Button
              type="button"
              className="mt-2 shrink-0"
              onClick={() => confirmCode()}
              disabled={busy !== null}
            >
              {busy === 'confirm' && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {busy === 'confirm' ? 'Checking…' : 'Verify'}
            </Button>
          </div>
        </div>
      )}

      <p
        id="checkout-email-error"
        role={shownError && !verified ? 'alert' : undefined}
        className={cn('mt-2 text-sm empty:hidden', verified ? 'text-success' : 'text-accent')}
      >
        {verified ? (
          'Email verified.'
        ) : shownError === EMAIL_EXISTS ? (
          <>
            {EMAIL_EXISTS} Already T signing?{' '}
            <Link
              href="/sign-in"
              {...newTab}
              prefetch={false}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              Sign in →
            </Link>
          </>
        ) : (
          shownError
        )}
      </p>
    </div>
  )
}
