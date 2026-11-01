import type { Media } from '@/payload-types'

/**
 * Payload prefixes upload URLs with `serverURL`, but media is served by this same app.
 * Return a root-relative path so `next/image` treats it as a local image (see `images.localPatterns`).
 */
export function mediaSrc(media: Pick<Media, 'url'> | null | undefined): string | null {
  const url = media?.url
  if (!url) return null
  if (url.startsWith('/')) return url
  try {
    const { pathname, search } = new URL(url)
    return pathname + search
  } catch {
    return null
  }
}
