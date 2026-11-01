import type { Field } from 'payload'

/** A switch that takes an item off the site without deleting it, so it can be brought back later. */
export const hiddenField = (description: string): Field => ({
  name: 'hidden',
  type: 'checkbox',
  label: 'Hide',
  defaultValue: false,
  admin: { description },
})

/**
 * The Hide switch for a whole page (pages, product pages, industries), in the sidebar. A hidden page
 * is a draft: it isn't served (404), and it's left out of menus, links, listings and the sitemap.
 */
export const pageHiddenField: Field = {
  name: 'hidden',
  type: 'checkbox',
  label: 'Hide (draft)',
  defaultValue: false,
  index: true,
  admin: {
    position: 'sidebar',
    description:
      'Takes the page off the site: it shows “page not found”, and links to it are left out of menus, link sections and the sitemap.',
  },
}

/** The items still shown on the site. */
export const visible = <T extends { hidden?: boolean | null }>(items: T[] | null | undefined): T[] =>
  (items ?? []).filter((item) => !item.hidden)
