/**
 * Splits Lexical rich text into sections at each Heading 2, for pages with an "On this page" list
 * (legal pages and blog posts).
 */

/** The parts of Lexical's serialized nodes these helpers read. */
export type LexicalNode = {
  type: string
  tag?: string
  text?: string
  format?: number | string
  children?: LexicalNode[]
  [key: string]: unknown
}

export type Section = { id: string; title: string; body: LexicalNode[] }

export const textOf = (node: LexicalNode): string =>
  node.text ?? (node.children ?? []).map(textOf).join('')

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Wraps nodes back into an editor state, so each piece renders with the normal rich text. */
export const asState = (children: LexicalNode[]) => ({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
})

const rootNodes = (content: unknown) =>
  ((content as { root?: LexicalNode } | null)?.root?.children ?? []) as LexicalNode[]

/**
 * The content before the first Heading 2 (`lead`) and one section per Heading 2. `keepNumbers`
 * keeps each heading exactly as typed; otherwise a typed number ("1.") is dropped, for pages that
 * number their sections themselves.
 */
export function sectionsOf(
  content: unknown,
  keepNumbers = false,
): { lead: LexicalNode[]; sections: Section[] } {
  const lead: LexicalNode[] = []
  const sections: Section[] = []
  const used = new Set<string>()
  for (const node of rootNodes(content)) {
    if (node.type === 'heading' && node.tag === 'h2') {
      const typed = textOf(node).trim()
      const title = keepNumbers ? typed : typed.replace(/^\s*\d+[.)]?\s+/, '').trim()
      let id = slugify(title) || `section-${sections.length + 1}`
      while (used.has(id)) id += '-2'
      used.add(id)
      sections.push({ id, title, body: [] })
    } else if (sections.length) sections.at(-1)!.body.push(node)
    else lead.push(node)
  }
  return { lead, sections }
}

/** Minutes to read, at about 200 words a minute. */
export function readingMinutes(content: unknown): number {
  const words = rootNodes(content)
    .map(textOf)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
