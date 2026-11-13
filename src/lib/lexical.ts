/**
 * Tiny builder for Lexical rich-text JSON, used for default email wording.
 * Each block is `## Heading`, `### Subheading`, `- list item` (consecutive items group into a list),
 * or a paragraph. Inside a block, `**bold**` is bold, `[text](url)` is a link, and a newline is a
 * line break. A paragraph that is only a link becomes the email's button.
 */
type Node = Record<string, unknown>

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

const text = (value: string, bold = false): Node => ({
  type: 'text',
  text: value,
  format: bold ? 1 : 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})

/** Inline content: text, **bold**, [links](url) and line breaks. */
function inline(value: string): Node[] {
  const nodes: Node[] = []
  const pattern = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)|\n/g
  let last = 0
  for (const match of value.matchAll(pattern)) {
    if (match.index > last) nodes.push(text(value.slice(last, match.index)))
    if (match[1] !== undefined) nodes.push(text(match[1], true))
    else if (match[2] !== undefined) {
      nodes.push({
        ...base,
        type: 'link',
        version: 3,
        fields: { linkType: 'custom', newTab: false, url: match[3] },
        children: [text(match[2])],
      })
    } else nodes.push({ type: 'linebreak', version: 1 })
    last = match.index + match[0].length
  }
  if (last < value.length) nodes.push(text(value.slice(last)))
  return nodes
}

const paragraph = (value: string): Node => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: inline(value),
})

export function richText(blocks: string[]) {
  const children: Node[] = []
  let list: Node[] | null = null

  for (const block of blocks) {
    if (block.startsWith('- ')) {
      if (!list) {
        list = []
        children.push({
          ...base,
          type: 'list',
          listType: 'bullet',
          start: 1,
          tag: 'ul',
          children: list,
        })
      }
      list.push({
        ...base,
        type: 'listitem',
        value: list.length + 1,
        children: inline(block.slice(2)),
      })
      continue
    }
    list = null
    const heading = /^(#{2,3}) (.*)$/.exec(block)
    if (heading) {
      const tag = heading[1] === '##' ? 'h2' : 'h3'
      children.push({ ...base, type: 'heading', tag, children: inline(heading[2]!) })
    } else {
      children.push(paragraph(block))
    }
  }

  return { root: { ...base, type: 'root', children } }
}
