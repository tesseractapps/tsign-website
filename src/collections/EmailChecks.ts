import type { CollectionConfig } from 'payload'

/**
 * One row per email check (/api/verify-email), keyed by a hash of the visitor's IP, for the per-IP
 * limit. Stored in the database because serverless instances don't share memory. Rows older than a
 * day are deleted as new ones come in. Hidden from the admin and closed over REST.
 */
export const EmailChecks: CollectionConfig = {
  slug: 'email-checks',
  admin: { hidden: true },
  access: {
    read: () => false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [{ name: 'ipHash', type: 'text', required: true, index: true }],
}
