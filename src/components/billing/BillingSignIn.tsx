'use client'

import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { fieldClass } from '@/components/pricing/form'
import { Button } from '@/components/ui/Button'
import { isEmail } from '@/lib/account-details'
import { cn } from '@/lib/cn'

const CODE_LENGTH = 6

/**
 * /billing sign-in: the billing email, then the 6-digit code emailed to it (/api/billing/code and
 * /api/billing/verify). Once the code checks out, the server sets the session cookie and the page
 * reloads signed in.
 */
export function BillingSignIn() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'send' | 'confirm' | null>(null)
  const [message, setMessage] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const codeRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  async function post(url: string, body: object) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = (await res.json().catch(() => ({}))) as { error?: string; resendIn?: number }
    return { ok: res.ok, data }
  }

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault()
    const value = email.trim()
    if (!isEmail(value)) {
      setMessage('Enter an email like name@company.com.')
      return
    }
    setBusy('send')
    setMessage('')
    try {
      const { ok, data } = await post('/api/billing/code', { email: value })
      if (data.resendIn) setResendIn(data.resendIn)
      if (!ok) throw new Error(data.error || 'We couldn’t send the code. Please try again.')
      setStep('code')
      setCode('')
      requestAnimationFrame(() => codeRef.current?.focus())
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'We couldn’t send the code. Please try again.')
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
      const { ok, data } = await post('/api/billing/verify', { email: email.trim(), code: value })
      if (!ok) throw new Error(data.error || 'That code isn’t right.')
      router.refresh()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'That code isn’t right.')
      setBusy(null)
    }
  }

  if (step === 'email') {
    return (
      <form onSubmit={sendCode} noValidate>
        <label htmlFor="billing-email" className="text-sm font-semibold text-navy">
          Billing email
        </label>
        <input
          id="billing-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="name@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setMessage('')
          }}
          aria-invalid={Boolean(message)}
          aria-describedby="billing-message"
          className={fieldClass(message || undefined)}
        />
        <p className="mt-2 text-sm text-muted">
          The email you used when you subscribed. We&apos;ll send you a sign-in code.
        </p>
        <Message text={message} />
        <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy !== null}>
          {busy === 'send' && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {busy === 'send' ? 'Sending…' : 'Send code'}
        </Button>
      </form>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void confirmCode()
      }}
      noValidate
    >
      <label htmlFor="billing-code" className="text-sm text-body">
        If <strong className="text-navy">{email.trim()}</strong> has a T-Sign subscription,
        we&apos;ve sent it a {CODE_LENGTH}-digit code. It expires in 10 minutes.
      </label>
      <input
        ref={codeRef}
        id="billing-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        placeholder="000000"
        value={code}
        onChange={(e) => {
          const value = e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH)
          setCode(value)
          setMessage('')
          // Confirm once all digits are in (also covers paste and autofill).
          if (value.length === CODE_LENGTH) void confirmCode(value)
        }}
        aria-invalid={Boolean(message)}
        aria-describedby="billing-message"
        className={cn(
          fieldClass(message || undefined),
          'text-center text-lg font-semibold tracking-[0.5em] tabular-nums',
        )}
      />
      <Message text={message} />
      <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy !== null}>
        {busy === 'confirm' && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {busy === 'confirm' ? 'Signing in…' : 'Sign in'}
      </Button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={() => {
            setStep('email')
            setMessage('')
          }}
        >
          Use a different email
        </button>
        <button
          type="button"
          className="font-medium text-primary hover:underline disabled:text-muted disabled:no-underline"
          onClick={() => sendCode()}
          disabled={busy !== null || resendIn > 0}
        >
          {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend code'}
        </button>
      </div>
    </form>
  )
}

function Message({ text }: { text: string }) {
  return (
    <p
      id="billing-message"
      role={text ? 'alert' : undefined}
      className="mt-2 text-sm text-accent empty:hidden"
    >
      {text}
    </p>
  )
}
