import { richText } from './lexical'

/**
 * The emails the site sends, with their placeholders and default wording. Editable in the CMS
 * (Inbox → Email templates); an empty subject or body falls back to these. Pure data, so collection
 * configs can use it. `to` is who receives it: `team` emails go to the addresses listed on the
 * template, `person` emails to the address the person entered (`{email}`).
 */
export const emailTemplates = {
  contactAlert: {
    label: 'New contact message (to the team)',
    to: 'team',
    placeholders: ['name', 'email', 'company', 'enquiryType', 'message', 'date'],
    subject: 'New {enquiryType} enquiry from {name}',
    body: [
      '## New contact message',
      'Name: {name}',
      'Email: {email}',
      'Company / Organisation: {company}',
      'Enquiry type: {enquiryType}',
      'Sent: {date}',
      'Message:',
      '{message}',
      'Reply to this email to answer {name} directly.',
    ],
  },
  contactConfirmation: {
    label: 'Message received (to the sender)',
    to: 'person',
    placeholders: ['name', 'email', 'enquiryType', 'message'],
    subject: 'We’ve received your message',
    body: [
      '## Thanks for getting in touch, {name}',
      'We’ve received your message about {enquiryType}, and someone from the T sign team will get back to you soon.',
      'For your records, here’s what you sent:',
      '{message}',
      'The T sign team',
    ],
  },
  verificationCode: {
    label: 'Sign-up verification code',
    to: 'person',
    placeholders: ['email', 'code', 'minutes'],
    subject: '{code} is your T sign verification code',
    body: [
      'Your T sign verification code is:',
      '{code}',
      'It expires in {minutes} minutes.',
      'If you didn’t request this, you can ignore this email.',
    ],
  },
  billingCode: {
    label: 'Billing sign-in code',
    to: 'person',
    placeholders: ['email', 'code', 'minutes'],
    subject: '{code} is your T sign billing sign-in code',
    body: [
      'Use this code to sign in and manage your T sign billing:',
      '{code}',
      'It expires in {minutes} minutes.',
      'If you didn’t try to sign in, you can ignore this email. Nobody can see your billing without this code.',
    ],
  },
} as const

export type EmailTemplateKey = keyof typeof emailTemplates

/** Emails sent to addresses listed on the template, rather than to the person. */
export const sentToTeam = (key: EmailTemplateKey | null | undefined) =>
  Boolean(key && emailTemplates[key]?.to === 'team')

export const emailTemplateKeys = Object.keys(emailTemplates) as EmailTemplateKey[]

export const defaultEmailBody = (key: EmailTemplateKey) => richText([...emailTemplates[key].body])

export const defaultEmailFooter = 'T sign · Sign it. Sort it. Move on.'
export const defaultNoReplyNotice =
  'This is an automatically generated email. Please do not reply to it.'
export const defaultSupportEmail = 'support@tsignapp.com'

/** Sample values for the CMS preview and test emails. */
export const sampleEmailValues: Record<string, string> = {
  name: 'Claire Donovan',
  email: 'claire@haldenco.com',
  company: 'Halden & Co',
  enquiryType: 'Pricing',
  message: 'Hi, we’re a team of 12 and would like to know more about the Business plan.\nThanks!',
  date: '30 Oct 2026, 4:15 pm',
  code: '482913',
  minutes: '10',
}
