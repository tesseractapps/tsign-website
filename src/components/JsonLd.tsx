/** Renders schema.org structured data. `<` is escaped so CMS text can't close the script tag. */
export function JsonLd({ data }: { data: object | null | undefined }) {
  if (!data) return null
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
