import type { GlobalConfig } from 'payload'

import { admins, isAdminUser } from '../access'
import { defaultEmailFooter } from '../lib/email-defaults'

/**
 * Inbox → Email settings: the footer of every email. Each email's wording and recipients live in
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
      name: 'footer',
      type: 'textarea',
      defaultValue: defaultEmailFooter,
      admin: { description: 'Small print at the bottom of every email.' },
    },
  ],
}
