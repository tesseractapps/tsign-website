import type { CollectionConfig } from 'payload'

import { billing, developers } from '../access'
import { billingEmailKeys, emailTemplates } from '../lib/email-defaults'

/**
 * Inbox → Billing emails: one row per billing email sent to a customer, written by the Stripe
 * webhook only (`lib/billing-emails.ts`). Its unique `key` makes each email go once; `state` rows
 * (`state:<subscription>`) remember what the customer was last told about a subscription.
 */
export const BillingEmailLog: CollectionConfig = {
  slug: 'billing-email-log',
  labels: { singular: 'Billing email', plural: 'Billing emails' },
  admin: {
    useAsTitle: 'key',
    defaultColumns: ['purpose', 'status', 'email', 'stripeSubscriptionId', 'updatedAt'],
    group: 'Inbox',
    description:
      'Payment and subscription emails sent to customers. A failed send is retried by Stripe for about 3 days.',
  },
  defaultSort: '-updatedAt',
  access: {
    read: billing,
    create: () => false,
    update: () => false,
    delete: developers,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'purpose',
          type: 'select',
          options: [
            ...billingEmailKeys.map((key) => ({ value: key, label: emailTemplates[key].label })),
            { value: 'state', label: 'Last known state (no email)' },
          ],
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          options: ['sending', 'sent', 'failed', 'state'].map((value) => ({ value, label: value })),
        },
        { name: 'attempts', type: 'number', defaultValue: 0 },
      ],
    },
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'stripeSubscriptionId', type: 'text', index: true },
        { name: 'stripeEventId', type: 'text' },
      ],
    },
    {
      name: 'values',
      type: 'json',
      admin: { description: 'What the placeholders were filled with.' },
    },
    { name: 'error', type: 'textarea' },
    { name: 'state', type: 'json' },
  ],
}
