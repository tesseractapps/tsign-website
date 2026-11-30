/**
 * The CMS snapshot `npm run seed:export` writes and `npm run seed` loads: the site's content and
 * billing setup, without anything tied to one database or Stripe account.
 *
 * Database IDs differ between databases, so every relationship (blocks, uploads, rich-text links,
 * plan and country currencies) is stored as a reference to its target's natural key, such as a
 * page's slug or a currency's code, and resolved back to an ID on import.
 *
 * Users, customers, checkout requests, contact submissions and the sign-up code tables are never
 * exported. Stripe price IDs are left out too: `npm run stripe:setup` creates them in the target
 * Stripe account.
 */
import path from 'path'
import type { Field, Payload } from 'payload'

const SNAPSHOT_DIR = path.resolve(process.cwd(), 'seed')
export const SNAPSHOT_FILE = path.join(SNAPSHOT_DIR, 'snapshot.json')
export const MEDIA_DIR = path.join(SNAPSHOT_DIR, 'media')

/** Exported collections, in import order, with the field that identifies a document across databases. */
export const SNAPSHOT_COLLECTIONS = [
  { slug: 'media', key: 'filename' },
  { slug: 'currencies', key: 'code' },
  { slug: 'email-templates', key: 'name' },
  { slug: 'plans', key: 'name' },
  { slug: 'countries', key: 'country' },
  { slug: 'pages', key: 'slug' },
  { slug: 'product-pages', key: 'slug' },
  { slug: 'industries', key: 'slug' },
  { slug: 'posts', key: 'slug' },
] as const

export const SNAPSHOT_GLOBALS = ['home-page', 'header', 'footer', 'seo', 'email-settings'] as const

export type SnapshotSlug = (typeof SNAPSHOT_COLLECTIONS)[number]['slug']
type SnapshotGlobal = (typeof SNAPSHOT_GLOBALS)[number]

export type Snapshot = {
  exportedAt: string
  collections: Record<SnapshotSlug, Record<string, unknown>[]>
  globals: Record<SnapshotGlobal, Record<string, unknown>>
}

/** A relationship in the snapshot: the target collection and its natural key. */
type Ref = { $ref: string; key: string }

export const isRef = (value: unknown): value is Ref =>
  Boolean(value && typeof value === 'object' && '$ref' in value)

/** Fields that belong to one database or one Stripe account. */
const STRIPPED = [
  'id',
  'createdAt',
  'updatedAt',
  'globalType',
  'stripeMonthlyPriceId',
  'stripeYearlyPriceId',
]
/** Upload fields Payload works out again from the file. */
const UPLOAD_FIELDS = ['url', 'thumbnailURL', 'filesize', 'width', 'height', 'mimeType', 'sizes']

export function stripDoc(doc: Record<string, unknown>, upload = false) {
  const skip = new Set(upload ? [...STRIPPED, ...UPLOAD_FIELDS] : STRIPPED)
  return Object.fromEntries(Object.entries(doc).filter(([name]) => !skip.has(name)))
}

/** Maps a relationship value (`id`, or `{ relationTo, value }` when polymorphic) to something else. */
type MapRef = (collection: string, value: unknown) => unknown

/** Maps the `{ relationTo, value }` references inside a Lexical rich-text value. */
function mapLexical(node: unknown, map: MapRef): unknown {
  if (Array.isArray(node)) return node.map((child) => mapLexical(child, map))
  if (!node || typeof node !== 'object') return node
  const out: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(node)) out[name] = mapLexical(value, map)
  // Upload and relationship nodes, and internal links (`fields.doc`).
  if (
    (out.type === 'upload' || out.type === 'relationship') &&
    typeof out.relationTo === 'string'
  ) {
    out.value = map(out.relationTo, out.value)
  }
  const fields = out.fields as Record<string, unknown> | undefined
  const doc = fields?.doc as { relationTo?: unknown; value?: unknown } | undefined
  if (doc && typeof doc.relationTo === 'string') {
    out.fields = { ...fields, doc: { ...doc, value: map(doc.relationTo, doc.value) } }
  }
  return out
}

/**
 * Walks `data` with its field config and maps every relationship and upload value, including those
 * in arrays, blocks, groups, tabs and rich text. Everything else is copied as it is.
 */
export function mapRefs(
  payload: Payload,
  fields: Field[],
  data: Record<string, unknown>,
  map: MapRef,
): Record<string, unknown> {
  const out = { ...data }
  for (const field of fields) {
    // Unnamed containers keep their fields at the same level.
    if (
      field.type === 'row' ||
      field.type === 'collapsible' ||
      (field.type === 'group' && !('name' in field && field.name))
    ) {
      Object.assign(out, mapRefs(payload, field.fields, out, map))
      continue
    }
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        if ('name' in tab && tab.name) {
          const value = out[tab.name]
          if (value && typeof value === 'object') {
            out[tab.name] = mapRefs(payload, tab.fields, value as Record<string, unknown>, map)
          }
        } else {
          Object.assign(out, mapRefs(payload, tab.fields, out, map))
        }
      }
      continue
    }
    if (!('name' in field) || !field.name || !(field.name in out)) continue
    const value = out[field.name]
    if (value === null || value === undefined) continue

    switch (field.type) {
      case 'relationship':
      case 'upload': {
        const one = (item: unknown) => {
          if (Array.isArray(field.relationTo)) {
            const poly = item as { relationTo: string; value: unknown }
            const mapped = map(poly.relationTo, poly.value)
            return mapped === undefined ? undefined : { relationTo: poly.relationTo, value: mapped }
          }
          return map(field.relationTo as string, item)
        }
        out[field.name] = Array.isArray(value)
          ? value.map(one).filter((item) => item !== undefined)
          : (one(value) ?? null)
        break
      }
      case 'group':
        out[field.name] = mapRefs(payload, field.fields, value as Record<string, unknown>, map)
        break
      case 'array':
        out[field.name] = (value as Record<string, unknown>[]).map((row) =>
          mapRefs(payload, field.fields, row, map),
        )
        break
      case 'blocks':
        out[field.name] = (value as Record<string, unknown>[]).map((row) => {
          const block =
            field.blocks.find((b) => b.slug === row.blockType) ??
            payload.config.blocks?.find((b) => b.slug === row.blockType)
          return block ? mapRefs(payload, block.fields, row, map) : row
        })
        break
      case 'richText':
        out[field.name] = mapLexical(value, map)
        break
    }
  }
  return out
}

/**
 * Drops the `id` of every array row and block in `data` (rich text is left alone), so Payload gives
 * them new ones. Row ids are only unique per database table, and a snapshot's rows can carry ids
 * that another document already holds in the target database, e.g. a page renamed in the CMS
 * (`terms` → `terms-old`) arrives as a new document with the old page's row ids. Nothing links
 * to row ids, so new ones are safe.
 */
export function withoutRowIds(
  payload: Payload,
  fields: Field[],
  data: Record<string, unknown>,
): Record<string, unknown> {
  const out = { ...data }
  for (const field of fields) {
    if (
      field.type === 'row' ||
      field.type === 'collapsible' ||
      (field.type === 'group' && !('name' in field && field.name))
    ) {
      Object.assign(out, withoutRowIds(payload, field.fields, out))
      continue
    }
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        if ('name' in tab && tab.name) {
          const value = out[tab.name]
          if (value && typeof value === 'object') {
            out[tab.name] = withoutRowIds(payload, tab.fields, value as Record<string, unknown>)
          }
        } else {
          Object.assign(out, withoutRowIds(payload, tab.fields, out))
        }
      }
      continue
    }
    if (!('name' in field) || !field.name || !(field.name in out)) continue
    const value = out[field.name]
    if (value === null || value === undefined) continue

    if (field.type === 'group') {
      out[field.name] = withoutRowIds(payload, field.fields, value as Record<string, unknown>)
    } else if (field.type === 'array' && Array.isArray(value)) {
      out[field.name] = (value as Record<string, unknown>[]).map(({ id: _id, ...row }) =>
        withoutRowIds(payload, field.fields, row),
      )
    } else if (field.type === 'blocks' && Array.isArray(value)) {
      out[field.name] = (value as Record<string, unknown>[]).map(({ id: _id, ...row }) => {
        const block =
          field.blocks.find((b) => b.slug === row.blockType) ??
          payload.config.blocks?.find((b) => b.slug === row.blockType)
        return block ? withoutRowIds(payload, block.fields, row) : row
      })
    }
  }
  return out
}

export const collectionFields = (payload: Payload, slug: string) =>
  payload.collections[slug as SnapshotSlug].config.fields

export const globalFields = (payload: Payload, slug: string) =>
  payload.globals.config.find((global) => global.slug === slug)!.fields
