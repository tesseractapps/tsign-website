import 'server-only'

import { createHmac } from 'node:crypto'

import { after } from 'next/server'
import type { Payload } from 'payload'

const HOUR_MS = 60 * 60 * 1000
const KEEP_MS = 24 * HOUR_MS

/** The visitor's IP as Vercel or a proxy reports it, or null when unknown (local requests). */
function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || request.headers.get('x-real-ip')?.trim() || null
}

/**
 * Counts one email check against the visitor's IP and says whether they're over `perHour`.
 * IPs are stored only as keyed hashes. With no IP to go on, there's no limit.
 */
export async function overEmailCheckLimit(payload: Payload, request: Request, perHour: number) {
  const ip = clientIp(request)
  if (!ip) return false
  const ipHash = createHmac('sha256', process.env.PAYLOAD_SECRET ?? '')
    .update(`ip:${ip}`)
    .digest('base64url')

  const { totalDocs } = await payload.count({
    collection: 'email-checks',
    where: {
      ipHash: { equals: ipHash },
      createdAt: { greater_than: new Date(Date.now() - HOUR_MS).toISOString() },
    },
  })
  if (totalDocs >= perHour) return true

  await payload.create({ collection: 'email-checks', data: { ipHash } })
  // Housekeeping, after the response is sent.
  after(() =>
    payload
      .delete({
        collection: 'email-checks',
        where: { createdAt: { less_than: new Date(Date.now() - KEEP_MS).toISOString() } },
      })
      .catch(() => undefined),
  )
  return false
}
