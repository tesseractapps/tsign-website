import { revalidatePath } from 'next/cache'

/**
 * Revalidate cached pages after CMS edits. Public pages live under the hidden `[currency]` segment,
 * so `/pricing` revalidates `/[currency]/pricing` for every currency. `/` clears the whole site.
 * Outside the Next.js runtime (seed and setup scripts) there is no cache, so errors are ignored.
 */
export function revalidate(...paths: string[]) {
  for (const path of paths) {
    try {
      if (path === '/') revalidatePath('/', 'layout')
      else if (path.endsWith('.xml') || path.endsWith('.txt')) revalidatePath(path)
      else revalidatePath(`/[currency]${path}`, 'page')
    } catch {
      // Not running inside Next.js.
    }
  }
}

/** The currency list the proxy reads (`/api/currency-map`), after a currency is added, changed or removed. */
export function revalidateCurrencies() {
  try {
    revalidatePath('/api/currency-map')
  } catch {
    // Not running inside Next.js.
  }
}
