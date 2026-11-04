/**
 * Server-only settings (not NEXT_PUBLIC_): nothing in the browser needs them, and they're read when
 * pages render, so a change takes effect on the next deploy or revalidation.
 */
export const site = {
  name: 'T sign',
  description:
    'Prepare, sign, send and track documents with T sign. Simple electronic signature and document workflow software with no document limits.',
  url: (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  /** The signing app itself, where "Sign In" (/sign-in) goes. */
  appUrl: (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, ''),
}
