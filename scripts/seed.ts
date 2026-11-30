/**
 * Loads `seed/snapshot.json` (written by `npm run seed:export`) into the database: content, globals,
 * email templates, currencies, plans and countries, plus the files in `seed/media/`. Documents are
 * matched by their natural key (slug, name, code, country or filename): existing ones are
 * overwritten and missing ones created. Safe to re-run.
 *
 * Stripe is left alone (plans are saved without syncing): run `npm run stripe:setup` afterwards.
 * Users are never touched; create the first admin at /admin.
 *
 *   npm run seed            # create and update; documents not in the snapshot are kept
 *   npm run seed -- prune   # also delete documents that aren't in the snapshot
 */
import config from '@payload-config'
import { existsSync } from 'fs'
import { readFile, rm } from 'fs/promises'
import path from 'path'
import { getPayload } from 'payload'

import {
  collectionFields,
  globalFields,
  isRef,
  mapRefs,
  withoutRowIds,
  MEDIA_DIR,
  SNAPSHOT_COLLECTIONS,
  SNAPSHOT_FILE,
  SNAPSHOT_GLOBALS,
  type Snapshot,
  type SnapshotSlug,
} from './snapshot'

if (!existsSync(SNAPSHOT_FILE))
  throw new Error('No seed/snapshot.json. Run `npm run seed:export` first.')
const snapshot = JSON.parse(await readFile(SNAPSHOT_FILE, 'utf8')) as Snapshot
// `payload run` passes the script only plain words, not flags.
const prune = process.argv.slice(2).includes('prune')

const payload = await getPayload({ config })
// Plans are synced with Stripe by `npm run stripe:setup` afterwards, once everything is in place.
const context = { skipStripeSync: true }

// The target database's IDs, by collection and natural key.
const ids = new Map<string, Map<string, number>>()
for (const { slug, key } of SNAPSHOT_COLLECTIONS) {
  const { docs } = await payload.find({
    collection: slug,
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  })
  ids.set(
    slug,
    new Map(
      docs.map((doc) => [
        String((doc as unknown as Record<string, unknown>)[key]),
        doc.id as number,
      ]),
    ),
  )
}

if (prune) {
  // Dependents first: pages, then countries and plans, then the currencies and files they use.
  for (const { slug, key } of [...SNAPSHOT_COLLECTIONS].reverse()) {
    const wanted = new Set(snapshot.collections[slug].map((doc) => String(doc[key])))
    for (const [value, id] of ids.get(slug)!) {
      if (wanted.has(value)) continue
      try {
        await payload.delete({ collection: slug, id, overrideAccess: true, context })
        ids.get(slug)!.delete(value)
        payload.logger.info(`${slug} "${value}": deleted (not in the snapshot)`)
      } catch (error) {
        payload.logger.warn(`${slug} "${value}": not deleted: ${(error as Error).message}`)
      }
    }
  }
}

/** Turns refs back into this database's IDs; `unresolved` notes ones whose target isn't in yet. */
let unresolved = false
const toId = (_collection: string, value: unknown) => {
  if (!isRef(value)) return value
  const id = ids.get(value.$ref)?.get(value.key)
  if (id === undefined) unresolved = true
  return id
}

// Documents saved with references to documents created later (pages linking each other).
const retry: { slug: SnapshotSlug; id: number; doc: Record<string, unknown> }[] = []

for (const { slug, key } of SNAPSHOT_COLLECTIONS) {
  const fields = collectionFields(payload, slug)
  for (const doc of snapshot.collections[slug]) {
    const value = String(doc[key])
    unresolved = false
    // New row ids, so rows can't collide with another document's (see `withoutRowIds`).
    const data = withoutRowIds(payload, fields, mapRefs(payload, fields, doc, toId))
    const existing = ids.get(slug)!.get(value)
    let id = existing

    if (slug === 'media' && existing === undefined) {
      const filePath = path.join(MEDIA_DIR, value)
      if (!existsSync(filePath)) {
        payload.logger.warn(`media "${value}": no file in seed/media, skipped`)
        continue
      }
      // A file of that name with no document (left by a wiped database) would make Payload rename
      // the upload, and the next run wouldn't find it by filename.
      await rm(path.resolve(process.cwd(), 'assets', value), { force: true })
      const { filename: _filename, ...rest } = data
      id = (
        await payload.create({
          collection: 'media',
          data: rest as never,
          filePath,
          overrideAccess: true,
        })
      ).id as number
    } else if (existing !== undefined) {
      const { filename: _filename, ...rest } = data
      await payload.update({
        collection: slug,
        id: existing,
        data: (slug === 'media' ? rest : data) as never,
        overrideAccess: true,
        context,
      })
    } else {
      id = (
        await payload.create({
          collection: slug,
          data: data as never,
          overrideAccess: true,
          context,
        })
      ).id as number
    }

    ids.get(slug)!.set(value, id!)
    if (unresolved) retry.push({ slug, id: id!, doc })
    payload.logger.info(`${slug} "${value}": ${existing === undefined ? 'created' : 'updated'}`)
  }
}

for (const { slug, id, doc } of retry) {
  unresolved = false
  const fields = collectionFields(payload, slug)
  const data = withoutRowIds(payload, fields, mapRefs(payload, fields, doc, toId))
  await payload.update({ collection: slug, id, data: data as never, overrideAccess: true, context })
  if (unresolved)
    payload.logger.warn(`${slug} ${id}: some links point to documents that aren't in the snapshot`)
}

for (const slug of SNAPSHOT_GLOBALS) {
  unresolved = false
  const data = mapRefs(payload, globalFields(payload, slug), snapshot.globals[slug], toId)
  await payload.updateGlobal({ slug, data: data as never, overrideAccess: true, context })
  if (unresolved)
    payload.logger.warn(`${slug}: some links point to documents that aren't in the snapshot`)
  payload.logger.info(`${slug}: updated`)
}

payload.logger.info(
  `Seed complete (snapshot from ${snapshot.exportedAt}). Next: npm run stripe:setup`,
)
process.exit(0)
