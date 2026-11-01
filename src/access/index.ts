import type { Access, FieldAccess } from 'payload'

/**
 * CMS roles, most to least privileged:
 * - developer: everything, including Stripe IDs, product page routes and other developers.
 * - admin: all content, billing records, the inbox and users, but can't touch developer accounts.
 * - editor: site content only (pages, media, header, footer, home, SEO copy). No users,
 *   customers, checkout requests or contact submissions, and no deleting structural pages.
 * - billingTester: everything billing (plans, countries, currencies, customers, checkout
 *   requests) plus the site content a checkout touches (the home page and legal pages), so they
 *   can test sign-up end to end. No other content, users or the inbox.
 * - billingEditor: an editor who also has full billing access (plans, countries, currencies,
 *   customers, checkout requests). No users or the inbox.
 */
export const roles = ['developer', 'admin', 'editor', 'billingEditor', 'billingTester'] as const

type Role = (typeof roles)[number]

export const roleLabels: Record<Role, string> = {
  developer: 'Developer',
  admin: 'Admin',
  editor: 'Editor',
  billingEditor: 'Billing editor',
  billingTester: 'Billing tester',
}

/** Takes `req.user` or the admin's client-side user. */
type User = { role?: string | null } | null | undefined

export const isDeveloperUser = (user: User): boolean => user?.role === 'developer'

/** Admins and developers. */
export const isAdminUser = (user: User): boolean =>
  user?.role === 'admin' || user?.role === 'developer'

const isBillingTesterUser = (user: User): boolean => user?.role === 'billingTester'

/** Admins, developers, billing editors and billing testers. */
const isBillingUser = (user: User): boolean =>
  isAdminUser(user) || user?.role === 'billingEditor' || isBillingTesterUser(user)

export const anyone: Access = () => true

/** Any signed-in CMS user (every role). */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

export const developers: Access = ({ req: { user } }) => isDeveloperUser(user)

export const admins: Access = ({ req: { user } }) => isAdminUser(user)

/** Everyone who manages billing: admins, developers, billing editors and billing testers. */
export const billing: Access = ({ req: { user } }) => isBillingUser(user)

/** Every role that edits site content, i.e. all but billing testers. */
export const siteEditors: Access = ({ req: { user } }) => Boolean(user) && !isBillingTesterUser(user)

/** `admin.hidden` for content a billing tester has no use for, so it stays out of their menu. */
export const hiddenFromBillingTesters = ({ user }: { user: unknown }) => isBillingTesterUser(user as User)

/** Pages not hidden (draft) for the public, everything for signed-in users. */
export const shownOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { hidden: { not_equals: true } }
}

export const developersField: FieldAccess = ({ req: { user } }) => isDeveloperUser(user)

export const adminsField: FieldAccess = ({ req: { user } }) => isAdminUser(user)

export const billingField: FieldAccess = ({ req: { user } }) => isBillingUser(user)
