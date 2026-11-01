import type { Access, CollectionConfig, SelectFieldSingleValidation, Where } from 'payload'

import { adminsField, isAdminUser, isDeveloperUser, roleLabels, roles } from '../access'

const notDeveloper: Where = { role: { not_equals: 'developer' } }

/** Developers see everyone, admins everyone (but can't edit developers), other roles only themselves. */
const readUsers: Access = ({ req: { user } }) => {
  if (isAdminUser(user)) return true
  return user ? { id: { equals: user.id } } : false
}

const updateUsers: Access = ({ req: { user } }) => {
  if (isDeveloperUser(user)) return true
  if (isAdminUser(user)) return notDeveloper
  // Editors and billing testers can change their own name and password from the account page.
  return user ? { id: { equals: user.id } } : false
}

const deleteUsers: Access = ({ req: { user } }) => {
  if (isDeveloperUser(user)) return true
  if (isAdminUser(user)) return notDeveloper
  return false
}

// Field access already stops editors; this stops admins from promoting anyone to developer.
const validateRole: SelectFieldSingleValidation = (value, { req: { user }, previousValue }) => {
  // Scripts (no user) and developers may assign any role.
  if (!user || isDeveloperUser(user)) return true
  if (value === 'developer' && previousValue !== 'developer') {
    return 'Only developers can give someone the Developer role.'
  }
  return true
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
    group: 'Admin',
    // Editors have no Users screen; they reach their own profile through the account page.
    hidden: ({ user }) => !isAdminUser({ role: user?.role }),
  },
  auth: true,
  access: {
    admin: ({ req: { user } }) => Boolean(user),
    read: readUsers,
    create: ({ req: { user } }) => isAdminUser(user),
    update: updateUsers,
    delete: deleteUsers,
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      options: roles.map((value) => ({ label: roleLabels[value], value })),
      admin: {
        position: 'sidebar',
        description:
          'Developer: everything. Admin: everything except developer accounts and technical settings. Editor: site content only. Billing tester: plans, countries, currencies, customers and checkout requests, plus the home and legal pages.',
      },
      access: { create: adminsField, update: adminsField },
      hooks: {
        beforeChange: [
          // The very first account (created from the admin's setup screen) is always a developer.
          async ({ operation, value, req }) => {
            if (operation !== 'create') return value
            const { totalDocs } = await req.payload.count({ collection: 'users', req })
            return totalDocs === 0 ? 'developer' : value
          },
        ],
      },
      validate: validateRole,
    },
  ],
}
