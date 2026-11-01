export const formatDate = (value?: string | null, locale = 'en-AU') =>
  value ? new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : null
