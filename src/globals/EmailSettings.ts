import type { GlobalConfig } from 'payload'

import { admins, isAdminUser } from '../access'
import {
  defaultEmailFooter,
  defaultNoReplyNotice,
  defaultSupportEmail,
} from '../lib/email-defaults'

/**
 * Inbox → Email settings: the footer of every email (the notice, the support address, the small
 * print and a link to the website). Each email's wording and recipients live in
 * Inbox → Email templates.
 */
export const EmailSettings: GlobalConfig = {
  slug: 'email-settings',
  label: 'Email settings',
  admin: {
    group: 'Inbox',
    hidden: ({ user }) => !isAdminUser({ role: user?.role as string | undefined }),
    description:
      'Emails go out through the TesseractApps email relay (EMAIL_RELAY_* in the environment settings). Without it, they are only written to the server log.',
  },
  access: { read: admins, update: admins },
  fields: [
    {
      name: 'noReplyNotice',
      type: 'textarea',
      defaultValue: defaultNoReplyNotice,
      admin: {
        description:
          'The first line of the footer. Left out of the contact alert to the team, whose replies go to the person who wrote in.',
      },
    },
    {
      name: 'supportEmail',
      type: 'email',
      defaultValue: defaultSupportEmail,
      admin: { description: 'Shown as "For support, please contact us at …".' },
    },
    {
      name: 'footer',
      type: 'textarea',
      defaultValue: defaultEmailFooter,
      admin: {
        description:
          'Small print under those, followed by a link to the website (its address comes from SITE_URL).',
      },
    },
  ],
}
