import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'

import { cn } from '@/lib/cn'

export function RichText({ data, className }: { data?: unknown; className?: string }) {
  if (!data) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      className={cn(
        'prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-navy prose-a:text-primary prose-strong:text-navy',
        className,
      )}
    />
  )
}
