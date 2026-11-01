import Link from 'next/link'

/** Fallback 404 for requests that never reach a currency (normally handled by [currency]/not-found). */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-4xl font-semibold">Page not found</h1>
      <Link href="/" className="mt-6 font-semibold text-primary">
        Back home
      </Link>
    </main>
  )
}
