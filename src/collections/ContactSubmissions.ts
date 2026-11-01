import type { CollectionConfig } from 'payload'

import { admins } from '../access'
import { enquiryTypes } from '../lib/contact'

export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  labels: { singular: 'Contact submission', plural: 'Contact submissions' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'company', 'enquiryType', 'createdAt'],
    group: 'Inbox',
  },
  access: {
    // Created from /api/contact via the Local API.
    create: () => false,
    read: admins,
    update: admins,
    delete: admins,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'company', type: 'text', label: 'Company / Organisation' },
    {
      name: 'enquiryType',
      type: 'select',
      label: 'Enquiry type',
      options: enquiryTypes.map((type) => ({ label: type, value: type })),
    },
    { name: 'message', type: 'textarea', required: true },
  ],
}
