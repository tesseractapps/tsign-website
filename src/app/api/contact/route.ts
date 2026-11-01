import { after, NextResponse } from 'next/server'

import { isEnquiryType } from '@/lib/contact'
import { sendContactEmails } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })

  // Honeypot filled: pretend success so bots don't retry.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true })

  const name = clean(body.name, 200)
  const email = clean(body.email, 320)
  const company = clean(body.company, 200)
  const enquiryType = clean(body.enquiryType, 50)
  const message = clean(body.message, 5000)

  if (
    !name ||
    !message ||
    !isEnquiryType(enquiryType) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json(
      { error: 'Please fill in your name, a valid email, an enquiry type and a message.' },
      { status: 400 },
    )
  }

  const payload = await getPayloadClient()
  await payload.create({
    collection: 'contact-submissions',
    data: { name, email, company: company || undefined, enquiryType, message },
  })
  // Alerts and the sender's copy (Inbox → Emails) go out after the response, so they don't slow it.
  after(() => sendContactEmails(payload, { name, email, company, enquiryType, message }))

  return NextResponse.json({ ok: true })
}
