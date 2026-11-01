/**
 * Writes the database's current content and billing setup to `seed/snapshot.json` (plus uploaded
 * files to `seed/media/`), for `npm run seed` to load into another database. See `snapshot.ts` for
 * what's included. Read-only: it changes nothing in the database.
 *
 *   npm run seed:export
 */
import config from '@payload-config'
import { copyFile, mkdir, rm, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import {
  collectionFields,
  globalFields,
  mapRefs,
  MEDIA_DIR,
  SNAPSHOT_COLLECTIONS,
  SNAPSHOT_FILE,
  SNAPSHOT_GLOBALS,
  stripDoc,
  type Snapshot,
} from './snapshot'

const payload = await getPayload({ config })

// Every exported document's natural key, by collection and ID, to turn relationships into refs.
const keys = new Map<string, Map<unknown, string>>()
const docs = new Map<string, Record<string, unknown>[]>()
for (const { slug, key } of SNAPSHOT_COLLECTIONS) {
  const { docs: found } = await payload.find({
    collection: slug,
    depth: 0,
    limit: 0,
    pagination: false,
    sort: 'id',
    overrideAccess: true,
  })
  docs.set(slug, found as unknown as Record<string, unknown>[])
  keys.set(
    slug,
    new Map(found.map((doc) => [doc.id, String((doc as unknown as Record<string, unknown>)[key])])),
  )
}

const dropped: string[] = []
const toRef = (collection: string, value: unknown) => {
  const id = value && typeof value === 'object' && 'id' in value ? value.id : value
  const key = keys.get(collection)?.get(id)
  if (key === undefined) {
    // A collection that isn't exported (users, customers) or a document that no longer exists.
    dropped.push(`${collection} ${String(id)}`)
    return undefined
  }
  return { $ref: collection, key }
}

const snapshot: Snapshot = {
  exportedAt: new Date().toISOString(),
  collections: {} as Snapshot['collections'],
  globals: {} as Snapshot['globals'],
}

for (const { slug } of SNAPSHOT_COLLECTIONS) {
  const fields = collectionFields(payload, slug)
  snapshot.collections[slug] = docs
    .get(slug)!
    .map((doc) => mapRefs(payload, fields, stripDoc(doc, slug === 'media'), toRef))
}

for (const slug of SNAPSHOT_GLOBALS) {
  const global = await payload.findGlobal({ slug, depth: 0, overrideAccess: true })
  snapshot.globals[slug] = mapRefs(
    payload,
    globalFields(payload, slug),
    stripDoc(global as unknown as Record<string, unknown>),
    toRef,
  )
}

// Uploaded files go next to the snapshot, so the import can upload them again.
const staticDir = path.resolve(process.cwd(), 'assets')
await rm(MEDIA_DIR, { recursive: true, force: true })
await mkdir(MEDIA_DIR, { recursive: true })
for (const doc of snapshot.collections.media) {
  const filename = String(doc.filename)
  const source = path.join(staticDir, filename)
  if (existsSync(source)) await copyFile(source, path.join(MEDIA_DIR, filename))
  else payload.logger.warn(`Media "${filename}": no file in ./assets, so the import will skip it`)
}

await writeFile(SNAPSHOT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`)

for (const { slug } of SNAPSHOT_COLLECTIONS) {
  payload.logger.info(`${slug}: ${snapshot.collections[slug].length}`)
}
if (dropped.length) {
  payload.logger.warn(
    `Left out references to documents that aren't exported: ${[...new Set(dropped)].join(', ')}`,
  )
}
payload.logger.info(`Snapshot written to ${path.relative(process.cwd(), SNAPSHOT_FILE)}`)
process.exit(0)
