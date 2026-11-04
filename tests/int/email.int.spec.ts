import { describe, expect, it, vi } from 'vitest'

import type { EmailTemplate } from '@/payload-types'

vi.mock('server-only', () => ({}))

const { renderEmail } = await import('@/lib/email')
const { sampleEmailValues } = await import('@/lib/email-defaults')
const { richText } = await import('@/lib/lexical')

describe('renderEmail', () => {
  it('uses the default wording when there is no template', () => {
    const email = renderEmail({ template: null, key: 'contactAlert', values: sampleEmailValues })
    expect(email.subject).toBe('New Pricing enquiry from Claire Donovan')
    expect(email.html).toContain('<h2 style=')
    expect(email.html).toContain('mailto:claire@haldenco.com')
    expect(email.text).toContain('Name: Claire Donovan')
  })

  it('uses the template’s subject, body and the footer, with placeholders filled in', () => {
    const email = renderEmail({
      template: {
        subject: 'Hi {name}',
        body: richText(['Thanks, {name}!']) as unknown as EmailTemplate['body'],
      },
      key: 'contactConfirmation',
      values: { name: 'Olivia Hart' },
      settings: { footer: 'Small print', supportEmail: 'help@example.com' },
    })
    expect(email.subject).toBe('Hi Olivia Hart')
    expect(email.html).toContain('Thanks, Olivia Hart!')
    expect(email.html).toContain('Small print')
  })

  it('ends with the no-reply notice, the support address and the website', () => {
    const email = renderEmail({
      template: null,
      key: 'verificationCode',
      values: { code: '123456', minutes: '10' },
      settings: { supportEmail: 'help@example.com' },
    })
    expect(email.html).toContain('automatically generated email. Please do not reply')
    expect(email.html).toContain('<a href="mailto:help@example.com"')
    expect(email.text).toContain('For any issues, write to help@example.com.')
    expect(email.html).toMatch(/<a href="https?:\/\/[^"]+"[^>]*>[^<]+<\/a><\/td>/)
    // The team's alert can be replied to (the reply goes to the visitor), so it has no notice.
    const alert = renderEmail({ template: null, key: 'contactAlert', values: sampleEmailValues })
    expect(alert.html).not.toContain('do not reply')
    expect(alert.html).toContain('For any issues, write to')
  })

  it('escapes what the sender typed and keeps their line breaks', () => {
    const email = renderEmail({
      template: null,
      key: 'contactAlert',
      values: { ...sampleEmailValues, name: '<script>x</script>', message: 'one\nline <b>two</b>' },
    })
    expect(email.html).not.toContain('<script>')
    expect(email.html).toContain('&lt;script&gt;')
    expect(email.html).toContain('one<br>line &lt;b&gt;two&lt;/b&gt;')
  })

  it('shows the verification code large, and a dash for empty values', () => {
    const code = renderEmail({
      template: null,
      key: 'verificationCode',
      values: { code: '123456', minutes: '10' },
    })
    expect(code.html).toMatch(/letter-spacing:8px[^>]*>123456</)
    const alert = renderEmail({
      template: null,
      key: 'contactAlert',
      values: { ...sampleEmailValues, company: '' },
    })
    expect(alert.text).toContain('Company / Organisation: –')
  })
})
