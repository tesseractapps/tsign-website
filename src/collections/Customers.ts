import type { CollectionConfig } from 'payload'

import { billing } from '../access'

const subscriptionStatuses = [
  'trialing',
  'active',
  'past_due',
  'unpaid',
  'canceled',
  'incomplete',
  'incomplete_expired',
  'paused',
] as const

export type SubscriptionStatus = (typeof subscriptionStatuses)[number]

/**
 * Written by the Stripe webhook only (via the Local API, which bypasses access control).
 * Read-only for admins and billing testers.
 */
export const Customers: CollectionConfig = {
  slug: 'customers',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'plan', 'interval', 'currency', 'country', 'status', 'trialEndsAt'],
    group: 'Billing',
  },
  access: {
    read: billing,
    create: () => false,
    update: () => false,
    delete: billing,
  },
  fields: [
    { name: 'email', type: 'email', required: true, index: true },
    { name: 'name', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'accountType', type: 'select', options: ['individual', 'organisation'] },
        { name: 'company', type: 'text', label: 'Organisation' },
        { name: 'phone', type: 'text' },
      ],
    },
    { name: 'stripeCustomerId', type: 'text', required: true, unique: true, index: true },
    { name: 'stripeSubscriptionId', type: 'text', index: true },
    { name: 'plan', type: 'relationship', relationTo: 'plans' },
    { name: 'interval', type: 'select', options: ['month', 'year'] },
    { name: 'seats', type: 'number', admin: { description: 'Users billed on the subscription.' } },
    {
      type: 'row',
      fields: [
        { name: 'currency', type: 'text', admin: { description: 'Currency the subscription bills in.' } },
        { name: 'country', type: 'text', admin: { description: 'Billing country (ISO code).' } },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [...subscriptionStatuses],
      index: true,
    },
    { name: 'trialEndsAt', type: 'date' },
    { name: 'currentPeriodEnd', type: 'date' },
    { name: 'cancelAtPeriodEnd', type: 'checkbox', defaultValue: false },
  ],
}
