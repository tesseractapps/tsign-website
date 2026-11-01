import type { Field, FieldAccess } from 'payload'

const formatSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Slug derived from `title` when left blank. `update` limits who can change it once set (it's the URL). */
export const slugField = (source = 'title', { update }: { update?: FieldAccess } = {}): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: true,
  ...(update && { access: { update } }),
  admin: {
    position: 'sidebar',
    description: `Auto-generated from ${source} if left blank.`,
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.length > 0) return formatSlug(value)
        const fallback = data?.[source]
        return typeof fallback === 'string' ? formatSlug(fallback) : value
      },
    ],
  },
})
