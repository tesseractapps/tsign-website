/**
 * Product UI previews a CMS block can show (rendered by `components/previews`). Stored in the
 * database, so don't rename keys. Labels are what editors see in the admin.
 */
export const previewOptions = [
  { value: 'upload', label: 'Upload a document' },
  { value: 'choice', label: 'Sign it yourself or send it' },
  { value: 'sent', label: 'Sent confirmation' },
  { value: 'fields', label: 'Fields placed on a document' },
  { value: 'signature', label: 'Draw, type or upload a signature' },
  { value: 'sign-here', label: 'Recipient view with Sign Here guidance' },
  { value: 'recipients', label: 'Recipients and what each one does' },
  { value: 'signing-order', label: 'Signing one by one' },
  { value: 'parallel', label: 'Signing all at once' },
  { value: 'status', label: 'Document status board' },
  { value: 'reminders', label: 'Reminders and expiry' },
  { value: 'audit', label: 'Audit trail' },
  { value: 'certificate', label: 'Certificate of Completion' },
  { value: 'templates', label: 'Reusable templates' },
  { value: 'contacts', label: 'Saved contacts' },
] as const

export type PreviewName = (typeof previewOptions)[number]['value']
