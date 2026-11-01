import { NextResponse } from 'next/server'

import { isAdminUser } from '@/access'
import { getEmailSettings, renderEmail } from '@/lib/email'
import { sampleEmailValues } from '@/lib/email-defaults'
import { getPayloadClient } from '@/lib/payload'

/**
 * A saved email template rendered with sample values, for Inbox → Email templates. Admins only.
 * Returns null when not allowed or the template doesn't exist.
 */
async function renderSaved(request: Request, id: unknown) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user || !isAdminUser(user) || (typeof id !== 'string' && typeof id !== 'number')) return null

  const [template, settings] = await Promise.all([
    payload.findByID({ collection: 'email-templates', id, depth: 0, disableErrors: true }),
    getEmailSettings(payload),
  ])
  if (!template) return null
  const email = renderEmail({
    template,
    key: template.purpose,
    values: sampleEmailValues,
    footer: settings.footer,
  })
  return { payload, user, email }
}

/** The preview shown under the template. */
export async function GET(request: Request) {
  const result = await renderSaved(request, new URL(request.url).searchParams.get('id'))
  if (!result) return new NextResponse('Not found.', { status: 404 })
  return new NextResponse(result.email.html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

/** Sends the saved template, with sample values, to the signed-in admin. */
export async function POST(request: Request) {
  const { id } = ((await request.json().catch(() => null)) ?? {}) as { id?: unknown }
  const result = await renderSaved(request, id)
  if (!result?.user.email) return NextResponse.json({ error: 'Not allowed.' }, { status: 403 })

  const { payload, user, email } = result
  try {
    await payload.sendEmail({ to: user.email, ...email, subject: `[Test] ${email.subject}` })
  } catch (err) {
    payload.logger.error({ err }, 'Sending a test email failed')
    return NextResponse.json({ error: 'Sending failed. Check the email relay settings.' }, { status: 502 })
  }
  return NextResponse.json({ ok: true, to: user.email })
}
