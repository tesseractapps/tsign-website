import type { CollectionConfig } from 'payload'

import { billing } from '../access'
import { accountTypes, businessTypes } from '../lib/account-details'

const checkoutRequestStatuses = ['pending', 'processing', 'completed', 'failed', 'expired'] as const

export type CheckoutRequestStatus = (typeof checkoutRequestStatuses)[number]

const isOrganisation = (data: Partial<{ accountType: string }>) => data?.accountType === 'organisation'

/**
 * Account details collected by the pre-checkout form. Created by /api/checkout and moved through
 * its statuses by the Stripe webhook (both via the Local API). Read-only for admins and billing testers.
 */
export const CheckoutRequests: CollectionConfig = {
  slug: 'checkout-requests',
  labels: { singular: 'Checkout request', plural: 'Checkout requests' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'accountType', 'organisationName', 'plan', 'status', 'createdAt'],
    group: 'Billing',
  },
  access: {
    read: billing,
    create: () => false,
    update: () => false,
    delete: billing,
  },
  fields: [
    {
      name: 'accountType',
      type: 'radio',
      options: [
        { label: 'Individual', value: accountTypes[0] },
        { label: 'Organisation', value: accountTypes[1] },
      ],
      required: true,
      defaultValue: 'individual',
      index: true,
    },
    {
      type: 'collapsible',
      label: 'Organisation',
      admin: { condition: isOrganisation },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'organisationName', type: 'text', label: 'Legal name' },
            { name: 'tradingName', type: 'text' },
            { name: 'businessType', type: 'select', options: businessTypes.map((type) => ({ label: type, value: type })) },
          ],
        },
        {
          name: 'identifiers',
          type: 'array',
          labels: { singular: 'Identifier', plural: 'Identifiers' },
          admin: { description: 'Registration and tax numbers for the organisation’s country.' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'type', type: 'text', required: true, admin: { description: 'e.g. au_abn, us_ein' } },
                { name: 'label', type: 'text' },
                { name: 'value', type: 'text', required: true },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Contact',
      admin: { description: 'The individual, or the organisation’s primary contact.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'firstName', type: 'text', required: true },
            { name: 'lastName', type: 'text', required: true },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'email', type: 'email', required: true, index: true },
            { name: 'phone', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'address',
      type: 'group',
      fields: [
        { name: 'line1', type: 'text', required: true },
        { name: 'line2', type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'city', type: 'text', required: true },
            { name: 'state', type: 'text' },
            { name: 'postalCode', type: 'text' },
            { name: 'country', type: 'text', required: true, admin: { description: 'ISO code.' } },
          ],
        },
      ],
    },
    { name: 'acceptedTermsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    {
      type: 'row',
      fields: [
        { name: 'plan', type: 'relationship', relationTo: 'plans' },
        { name: 'interval', type: 'select', options: ['month', 'year'] },
        { name: 'currency', type: 'text', admin: { description: 'Currency charged, e.g. AUD.' } },
        { name: 'trial', type: 'checkbox', defaultValue: false },
        { name: 'teamSize', type: 'number', min: 1, admin: { description: 'Users billed.' } },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [...checkoutRequestStatuses],
      defaultValue: 'pending',
      required: true,
      index: true,
    },
    { name: 'failureReason', type: 'text' },
    { name: 'stripeSessionId', type: 'text', index: true },
    { name: 'stripeCustomerId', type: 'text' },
    { name: 'stripeSubscriptionId', type: 'text' },
  ],
}
