/**
 * Tiny builder for Lexical rich-text JSON, used for seed content.
 * Each block is `## Heading`, `- list item` (consecutive items group into a list), or a paragraph.
 */
type Node = Record<string, unknown>

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

const text = (value: string): Node => ({
  type: 'text',
  text: value,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})

const paragraph = (value: string): Node => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: [text(value)],
})

export function richText(blocks: string[]) {
  const children: Node[] = []
  let list: Node[] | null = null

  for (const block of blocks) {
    if (block.startsWith('- ')) {
      if (!list) {
        list = []
        children.push({ ...base, type: 'list', listType: 'bullet', start: 1, tag: 'ul', children: list })
      }
      list.push({ ...base, type: 'listitem', value: list.length + 1, children: [text(block.slice(2))] })
      continue
    }
    list = null
    if (block.startsWith('## ')) {
      children.push({ ...base, type: 'heading', tag: 'h2', children: [text(block.slice(3))] })
    } else {
      children.push(paragraph(block))
    }
  }

  return { root: { ...base, type: 'root', children } }
}
