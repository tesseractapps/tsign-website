import type { CollectionConfig } from 'payload'

/**
 * One-time email codes: for the pre-checkout form (`signup`, /api/verify-email) and for signing in
 * to the billing page (`billing`, /api/billing/code). Written only via the Local API
 * (`lib/email-codes.ts`). Codes are stored as HMACs, never in plain text. Hidden from the admin and closed over REST.
 */
export const EmailVerifications: CollectionConfig = {
  slug: 'email-verifications',
  admin: { hidden: true },
  access: {
    read: () => false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'email', type: 'email', required: true, index: true },
    {
      name: 'purpose',
      type: 'select',
      options: ['signup', 'billing'],
      defaultValue: 'signup',
      required: true,
      index: true,
    },
    { name: 'codeHash', type: 'text', required: true },
    { name: 'expiresAt', type: 'date', required: true },
    { name: 'attempts', type: 'number', defaultValue: 0 },
    { name: 'verifiedAt', type: 'date' },
  ],
}
