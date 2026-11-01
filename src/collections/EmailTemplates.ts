import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { admins, isAdminUser } from '../access'
import { emailTemplateKeys, emailTemplates, sentToTeam } from '../lib/email-defaults'

/** One active template per email: turning one on turns off the others for the same email. */
const oneActivePerEmail: CollectionAfterChangeHook = async ({ doc, req, context }) => {
  if (!doc.active || context.skipActiveCheck) return doc
  const { docs } = await req.payload.find({
    collection: 'email-templates',
    where: {
      purpose: { equals: doc.purpose },
      active: { equals: true },
      id: { not_equals: doc.id },
    },
    depth: 0,
    limit: 50,
    req,
  })
  for (const other of docs) {
    await req.payload.update({
      collection: 'email-templates',
      id: other.id,
      data: { active: false },
      context: { skipActiveCheck: true },
      req,
    })
  }
  return doc
}

/**
 * The emails the site sends, one row per template. The site uses the active template for each
 * email; `lib/email.ts` renders it inside the shared branded frame.
 */
export const EmailTemplates: CollectionConfig = {
  slug: 'email-templates',
  labels: { singular: 'Email template', plural: 'Email templates' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'purpose', 'active', 'updatedAt'],
    group: 'Inbox',
    hidden: ({ user }) => !isAdminUser({ role: user?.role as string | undefined }),
    description:
      'The site sends the active template for each email. Team emails go to the addresses on the template; emails to a customer go to the address they entered. Contact emails without an active template aren’t sent; sign-up and billing sign-in codes always are, using the default wording if none is active.',
  },
  access: { read: admins, create: admins, update: admins, delete: admins },
  defaultSort: 'purpose',
  hooks: { afterChange: [oneActivePerEmail] },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { description: 'For you only, e.g. “Contact alert, short”.' },
        },
        {
          name: 'purpose',
          type: 'select',
          label: 'Used for',
          required: true,
          options: emailTemplateKeys.map((key) => ({
            value: key,
            label: emailTemplates[key].label,
          })),
        },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'The site uses the active template. Turning this on turns off the other templates for the same email.',
      },
    },
    {
      name: 'recipients',
      type: 'array',
      label: 'Send to',
      labels: { singular: 'Recipient', plural: 'Recipients' },
      admin: {
        condition: (data) => sentToTeam(data?.purpose),
        description:
          'Your team’s addresses. Every alert goes to all of them, and replying answers the person who wrote in.',
      },
      validate: (
        value: unknown,
        { siblingData }: { siblingData: { purpose?: string; active?: boolean } },
      ) =>
        !siblingData?.active ||
        !sentToTeam(siblingData.purpose as never) ||
        (Array.isArray(value) && value.length > 0)
          ? true
          : 'Add at least one address to send this to, or make the template inactive.',
      fields: [{ name: 'email', type: 'email', required: true }],
    },
    { name: 'subject', type: 'text', required: true },
    { name: 'body', type: 'richText', required: true },
    {
      name: 'preview',
      type: 'ui',
      admin: { components: { Field: '/components/admin/EmailPreview#EmailPreview' } },
    },
  ],
}
