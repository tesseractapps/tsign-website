import type { CollectionConfig } from 'payload'

import { billing, developers } from '../access'

export const salesforceEvents = ['signup', 'payment', 'subscription'] as const
export type SalesforceEvent = (typeof salesforceEvents)[number]

export const salesforceLogStatuses = ['sending', 'sent', 'failed', 'covered'] as const
export type SalesforceLogStatus = (typeof salesforceLogStatuses)[number]

/**
 * Billing → Salesforce log: one row per message to Salesforce, written by the Stripe webhook only
 * (Local API). Its unique `key` is what makes each event go once (`lib/salesforce-events.ts`), and
 * `state` is what Salesforce last knew about a subscription. Read-only in the admin.
 */
export const SalesforceLog: CollectionConfig = {
  slug: 'salesforce-log',
  labels: { singular: 'Salesforce log entry', plural: 'Salesforce log' },
  admin: {
    useAsTitle: 'key',
    defaultColumns: [
      'event',
      'status',
      'email',
      'stripeSubscriptionId',
      'responseStatus',
      'updatedAt',
    ],
    group: 'Billing',
    description:
      'What the site sent to Salesforce: 1 the first buy, 2 each renewal payment, 3 each subscription change. Failed sends are retried by Stripe for about 3 days.',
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
          name: 'event',
          type: 'select',
          required: true,
          options: [
            { label: '1 · First buy', value: 'signup' },
            { label: '2 · Payment', value: 'payment' },
            { label: '3 · Subscription change', value: 'subscription' },
          ],
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [
            { label: 'Sending', value: 'sending' },
            { label: 'Sent', value: 'sent' },
            { label: 'Failed', value: 'failed' },
            { label: 'Not sent (covered by a payment)', value: 'covered' },
          ],
        },
        { name: 'attempts', type: 'number', defaultValue: 0 },
      ],
    },
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'What makes this message unique, so it is never sent twice.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'stripeSubscriptionId', type: 'text', index: true },
        { name: 'stripeEventId', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'method', type: 'text' },
        { name: 'path', type: 'text' },
        { name: 'responseStatus', type: 'number' },
      ],
    },
    { name: 'request', type: 'json', admin: { description: 'What was sent.' } },
    { name: 'response', type: 'textarea', admin: { description: 'Salesforce’s reply.' } },
    { name: 'error', type: 'textarea' },
    {
      name: 'state',
      type: 'json',
      admin: {
        description: 'The subscription as Salesforce knows it after this message (events 1 and 3).',
      },
    },
  ],
}
