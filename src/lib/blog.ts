import 'server-only'

import { existsSync } from 'fs'
import path from 'path'

import type { Media } from '@/payload-types'

import { mediaSrc } from './media'

export type Cover = { src: string; alt: string; width: number; height: number; media: Media }

/**
 * A post's cover image, or null when there's none or its file isn't on this server. Uploads live
 * on local disk (`./assets`), which the Vercel dev site doesn't keep, so posts there fall back to
 * the plain branded header instead of a broken image.
 */
export function coverOf(image: number | Media | null | undefined): Cover | null {
  if (!image || typeof image !== 'object' || !image.filename) return null
  if (!existsSync(path.join(process.cwd(), 'assets', image.filename))) return null
  const src = mediaSrc(image)
  if (!src) return null
  return {
    src,
    alt: image.alt,
    width: image.width ?? 1200,
    height: image.height ?? 630,
    media: image,
  }
}

/** "30 November 2026", the way the site writes dates. */
export const postDate = (iso: string) =>
  new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Australia/Sydney',
  }).format(new Date(iso))
