/**
 * A Payload email adapter that sends through the TesseractApps email relay (`lib/email-relay.ts`),
 * so every `payload.sendEmail` (the Inbox → Email templates emails, the sign-up code, test sends)
 * goes out the way Salesforce's email does.
 *
 * Everything is sent from `EMAIL_RELAY_FROM`, which must be a sender registered and verified with
 * the relay (`checkStatus` in `email-relay.ts`). The relay shows the display name it has on record
 * for that sender. Replies go to the message's `replyTo` (the customer, on a contact
 * alert), or to the sender.
 *
 * Imported by the Payload config, so keep it free of React and server-only code.
 */
import type { EmailAdapter, SendEmailOptions } from 'payload'

import { emailRelayConfigured, sendEmail, type RelayResponse } from './email-relay'

/** `"a@x.com, B <b@x.com>"`, `{ address }` or a list of either, as plain addresses. */
export function addresses(value: SendEmailOptions['to']): string[] {
  if (!value) return []
  const list = Array.isArray(value) ? value : [value]
  return list.flatMap((item) => {
    if (typeof item === 'object' && item && 'address' in item) return [item.address]
    return String(item)
      .split(',')
      .map((part) => (/<([^>]+)>/.exec(part)?.[1] ?? part).trim())
      .filter(Boolean)
  })
}

export const emailRelayReady = () => emailRelayConfigured() && Boolean(process.env.EMAIL_RELAY_FROM)

export const emailRelayAdapter = (): EmailAdapter<RelayResponse> => {
  return ({ payload }) => {
    const fromEmail = process.env.EMAIL_RELAY_FROM!.trim()
    return {
      name: 'email-relay',
      defaultFromAddress: fromEmail,
      defaultFromName: 'T sign',
      sendEmail: async (message) => {
        const toEmail = addresses(message.to)
        if (!toEmail.length) throw new Error('An email needs at least one recipient.')
        // The relay takes attachments as strings: pass ones given as a URL or path, skip the rest.
        const files: { path?: unknown }[] = message.attachments ?? []
        const attachment = files
          .map((file) => (typeof file.path === 'string' ? file.path : null))
          .filter((path): path is string => Boolean(path))
        if (attachment.length !== files.length) {
          payload.logger.warn('Email relay: attachments without a URL were left out.')
        }
        const reply = await sendEmail({
          fromEmail,
          toEmail,
          subject: message.subject ?? '',
          // The relay sends HTML; plain-text-only emails are wrapped so line breaks survive.
          body:
            typeof message.html === 'string'
              ? message.html
              : `<p>${String(message.text ?? '')
                  .replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/\n/g, '<br>')}</p>`,
          ccEmail: addresses(message.cc),
          bccEmail: addresses(message.bcc),
          attachment,
          replyTo: addresses(message.replyTo)[0],
        })
        if (reply.success === false) {
          throw new Error(
            `Email relay didn't send it: ${String(reply.message ?? reply.error ?? 'no reason given')}`,
          )
        }
        const skipped = reply.skippedRecipients
        if (Array.isArray(skipped) && skipped.length) {
          payload.logger.warn(`Email relay skipped ${skipped.join(', ')}`)
        }
        return reply
      },
    }
  }
}
