'use client'

import { Button, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

import { emailTemplates, sentToTeam, type EmailTemplateKey } from '@/lib/email-defaults'

/**
 * Inbox → Email templates: the placeholders this email can use, and the saved template rendered
 * with sample values the way recipients see it, plus a button that sends it to the signed-in user.
 */
export function EmailPreview() {
  const { id, lastUpdateTime } = useDocumentInfo()
  const purpose = useFormFields(([fields]) => fields.purpose?.value as EmailTemplateKey | undefined)
  const [status, setStatus] = useState('')
  const placeholders = purpose ? emailTemplates[purpose]?.placeholders : undefined

  async function sendTest() {
    setStatus('Sending…')
    const res = await fetch('/api/email-preview', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    }).catch(() => null)
    const body = (await res?.json().catch(() => null)) as { to?: string; error?: string } | null
    setStatus(res?.ok ? `Sent to ${body?.to}.` : (body?.error ?? 'Sending failed.'))
  }

  const note = { margin: 0, fontSize: 13, color: 'var(--theme-elevation-500)' }

  return (
    <div style={{ marginBottom: 32 }}>
      {purpose && !sentToTeam(purpose) && (
        <p style={{ ...note, marginBottom: 8 }}>
          Sent to the person’s own address, the one they entered ({'{email}'}).
        </p>
      )}
      {placeholders && (
        <p style={{ ...note, marginBottom: 20 }}>
          Placeholders you can use in the subject and body:{' '}
          {placeholders.map((p) => `{${p}}`).join(', ')}
        </p>
      )}
      {!id ? (
        <p style={note}>Save the template to see a preview.</p>
      ) : (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <p style={note}>Preview of the saved version, with sample details.</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {status && <span style={{ fontSize: 13 }}>{status}</span>}
              <Button buttonStyle="secondary" size="small" margin={false} onClick={sendTest}>
                Send me a test
              </Button>
            </div>
          </div>
          <iframe
            key={lastUpdateTime}
            title="Email preview"
            src={`/api/email-preview?id=${id}&v=${lastUpdateTime}`}
            style={{
              width: '100%',
              height: 600,
              marginTop: 12,
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 8,
              background: '#f4f7fb',
            }}
          />
        </>
      )}
    </div>
  )
}
