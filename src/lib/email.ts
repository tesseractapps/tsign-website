import 'server-only'

import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import type { SerializedEditorState } from 'lexical'
import type { Payload } from 'payload'

import type { EmailSetting, EmailTemplate } from '@/payload-types'

import {
  defaultEmailBody,
  defaultEmailFooter,
  defaultNoReplyNotice,
  defaultSupportEmail,
  emailTemplates,
  type EmailTemplateKey,
} from './email-defaults'
import { site } from './site'

type RenderedEmail = { subject: string; html: string; text: string }

/** Inbox → Email settings: the footer. */
export const getEmailSettings = (payload: Payload) =>
  payload.findGlobal({ slug: 'email-settings', depth: 0, overrideAccess: true })

/** The active template for an email (the latest edited, if somehow several are), or null. */
async function getActiveTemplate(payload: Payload, purpose: EmailTemplateKey) {
  const { docs } = await payload.find({
    collection: 'email-templates',
    where: { purpose: { equals: purpose }, active: { equals: true } },
    sort: '-updatedAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return docs[0] ?? null
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** Inline styles, since most email clients ignore `<style>` blocks. */
const tagStyles: Record<string, string> = {
  p: 'margin:0 0 14px',
  h1: 'margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:600;color:#0b2d5b',
  h2: 'margin:0 0 16px;font-size:20px;line-height:1.3;font-weight:600;color:#0b2d5b',
  h3: 'margin:0 0 12px;font-size:17px;line-height:1.3;font-weight:600;color:#0b2d5b',
  ul: 'margin:0 0 14px;padding-left:22px',
  ol: 'margin:0 0 14px;padding-left:22px',
  li: 'margin:0 0 6px',
  a: 'color:#1b6fe0;text-decoration:underline',
  strong: 'color:#0b2d5b',
  blockquote: 'margin:0 0 14px;padding:4px 0 4px 14px;border-left:3px solid #d4dce8;color:#64748b',
}

const inlineStyles = (html: string) =>
  html.replace(
    /<(p|h1|h2|h3|ul|ol|li|a|strong|blockquote)(\s|>)/g,
    (_, tag: string, next: string) => `<${tag} style="${tagStyles[tag]}"${next}`,
  )

/** How a placeholder's value appears in the HTML version. */
function htmlValue(key: string, value: string) {
  if (key === 'code') {
    return `<span style="display:inline-block;margin:4px 0;font-size:32px;font-weight:700;letter-spacing:8px;color:#0b2d5b">${escapeHtml(value)}</span>`
  }
  if (key === 'message') {
    return `<span style="display:block;padding:12px 14px;border-radius:8px;background:#f4f7fb;color:#26303f">${escapeHtml(value).replace(/\n/g, '<br>')}</span>`
  }
  if (key === 'email') {
    return `<a href="mailto:${escapeHtml(value)}" style="${tagStyles.a}">${escapeHtml(value)}</a>`
  }
  return escapeHtml(value)
}

const fill = (
  template: string,
  values: Record<string, string>,
  format: (key: string, value: string) => string,
) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? format(key, values[key] || '–') : match,
  )

type FooterSettings = Pick<EmailSetting, 'footer' | 'noReplyNotice' | 'supportEmail'>

/**
 * The footer's lines: the no-reply notice (unless the email can be replied to), where to get help,
 * the small print, and the website.
 */
function footerParts(settings: FooterSettings | null | undefined, replyable: boolean) {
  const notice = replyable ? '' : settings?.noReplyNotice?.trim() || defaultNoReplyNotice
  const support = settings?.supportEmail?.trim() || defaultSupportEmail
  const small = settings?.footer?.trim() || defaultEmailFooter
  const website = site.url.replace(/^https?:\/\//, '')
  const text = [notice, `For any issues, write to ${support}.`, '', small, site.url]
    .filter((line, i) => line || i === 2)
    .join('\n')
  const html = [
    notice && escapeHtml(notice).replace(/\n/g, '<br>'),
    `For any issues, write to <a href="mailto:${escapeHtml(support)}" style="color:#1b6fe0">${escapeHtml(support)}</a>.`,
  ]
    .filter(Boolean)
    .join('<br>')
    .concat(
      `<br><br>${escapeHtml(small).replace(/\n/g, '<br>')}<br><a href="${escapeHtml(site.url)}" style="color:#1b6fe0">${escapeHtml(website)}</a>`,
    )
  return { text, html }
}

/** The branded frame every email shares. */
function layout(body: string, footer: string) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f4f7fb">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:32px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e3e8f0;border-radius:14px;overflow:hidden;font-family:Inter,'Segoe UI',Arial,sans-serif">
<tr><td style="background:#0b2d5b;padding:20px 32px"><img src="${site.url}/assets/email-logo.png" width="113" height="48" alt="T sign" style="display:block;border:0"></td></tr>
<tr><td style="padding:32px;color:#4d525f;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid #e3e8f0;color:#8a93a3;font-size:12px;line-height:1.5">${footer}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}

type TemplateContent = Pick<EmailTemplate, 'subject' | 'body'>

/**
 * An email from a template (Inbox → Email templates) with the placeholders filled in, inside the
 * shared frame. With no template, or an empty subject or body, the default wording for `key` is used.
 */
export function renderEmail({
  template,
  key,
  values,
  settings,
}: {
  template: Partial<TemplateContent> | null
  key: EmailTemplateKey
  values: Record<string, string>
  settings?: FooterSettings | null
}): RenderedEmail {
  const subject = template?.subject?.trim() || emailTemplates[key].subject
  const hasBody = Boolean(
    (template?.body as SerializedEditorState | undefined)?.root?.children?.some(
      (node) => 'children' in node && Array.isArray(node.children) && node.children.length,
    ),
  )
  const body = (hasBody
    ? template!.body
    : defaultEmailBody(key)) as unknown as SerializedEditorState
  // The team's contact alert is sent with the visitor as reply-to, so it can be answered.
  const footer = footerParts(settings, key === 'contactAlert')

  const html = fill(
    inlineStyles(convertLexicalToHTML({ data: body, disableContainer: true })),
    values,
    htmlValue,
  )
  const text = fill(convertLexicalToPlaintext({ data: body }), values, (_, value) => value)

  return {
    subject: fill(subject, values, (_, value) => value)
      .replace(/\s+/g, ' ')
      .trim(),
    html: layout(html, footer.html),
    text: `${text}\n\n--\n${footer.text}`,
  }
}

type ContactMessage = {
  name: string
  email: string
  company?: string
  enquiryType: string
  message: string
}

/**
 * The emails a new contact message triggers: the team alert, to the addresses on its template, and
 * the sender's copy, to the address they entered. Each only when its template is active.
 * Failures are logged, never shown to the visitor, whose message is already saved.
 */
export async function sendContactEmails(payload: Payload, contact: ContactMessage) {
  const [settings, alert, confirmation] = await Promise.all([
    getEmailSettings(payload),
    getActiveTemplate(payload, 'contactAlert'),
    getActiveTemplate(payload, 'contactConfirmation'),
  ])
  const values = {
    ...contact,
    company: contact.company ?? '',
    date: new Date().toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' }),
  }

  const recipients = (alert?.recipients ?? []).map((row) => row.email).filter(Boolean)
  if (alert && recipients.length) {
    await payload
      .sendEmail({
        to: recipients,
        replyTo: contact.email,
        ...renderEmail({ template: alert, key: 'contactAlert', values, settings }),
      })
      .catch((err: unknown) => payload.logger.error({ err }, 'Sending the contact alert failed'))
  }

  if (confirmation) {
    await payload
      .sendEmail({
        to: contact.email,
        ...renderEmail({ template: confirmation, key: 'contactConfirmation', values, settings }),
      })
      .catch((err: unknown) =>
        payload.logger.error({ err }, 'Sending the contact confirmation failed'),
      )
  }
}

/** A one-time code email (sign-up or billing sign-in), from its active template or the default wording. */
export async function renderCodeEmail(
  payload: Payload,
  key: 'verificationCode' | 'billingCode',
  email: string,
  code: string,
  minutes: number,
) {
  const [settings, template] = await Promise.all([
    getEmailSettings(payload),
    getActiveTemplate(payload, key),
  ])
  return renderEmail({
    template,
    key,
    values: { email, code, minutes: String(minutes) },
    settings,
  })
}
