import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type {
  DefaultNodeTypes,
  SerializedTableCellNode,
  SerializedTableRowNode,
} from '@payloadcms/richtext-lexical'
import {
  RichText as LexicalRichText,
  type JSXConverters,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'

import { cn } from '@/lib/cn'

/** Lexical's header flags: a cell in a header row, and a cell in a header column. */
const HEADER_ROW = 1
const HEADER_COLUMN = 2

const cellsOf = (row: SerializedTableRowNode) => row.children as SerializedTableCellNode[]

/** A row is a header row when every cell in it is marked as one. */
const isHeaderRow = (row: SerializedTableRowNode) =>
  cellsOf(row).length > 0 && cellsOf(row).every((cell) => (cell.headerState & HEADER_ROW) !== 0)

/**
 * Tables in the site's style instead of Payload's inline grey borders: header rows go in a
 * `<thead>`, cell colours picked in the editor are left out, and a wide table scrolls inside its
 * frame so the page never scrolls sideways.
 */
const tableConverters: JSXConverters<DefaultNodeTypes> = {
  table: ({ node, nodesToJSX }) => {
    const rows = node.children as SerializedTableRowNode[]
    const headCount = rows.findIndex((row) => !isHeaderRow(row))
    const head = headCount === -1 ? rows : rows.slice(0, headCount)
    const body = headCount === -1 ? [] : rows.slice(headCount)
    return (
      <div
        role="region"
        aria-label="Table"
        tabIndex={0}
        className="not-prose my-5 overflow-x-auto rounded-xl border border-line focus-visible:outline-2 focus-visible:outline-primary"
      >
        <table className="w-full border-collapse text-left text-sm leading-6 text-body">
          {head.length > 0 && (
            <thead className="bg-surface text-navy">{nodesToJSX({ nodes: head, parent: node })}</thead>
          )}
          {body.length > 0 && (
            <tbody className="[&>tr:nth-child(even)]:bg-surface/60">
              {nodesToJSX({ nodes: body, parent: node })}
            </tbody>
          )}
        </table>
      </div>
    )
  },
  tablerow: ({ node, nodesToJSX }) => (
    <tr className="border-b border-line last:border-b-0">{nodesToJSX({ nodes: node.children })}</tr>
  ),
  tablecell: ({ node, nodesToJSX }) => {
    const inHeadRow = (node.headerState & HEADER_ROW) !== 0
    const inHeadColumn = (node.headerState & HEADER_COLUMN) !== 0
    const Tag = inHeadRow || inHeadColumn ? 'th' : 'td'
    return (
      <Tag
        scope={inHeadRow ? 'col' : inHeadColumn ? 'row' : undefined}
        colSpan={node.colSpan && node.colSpan > 1 ? node.colSpan : undefined}
        rowSpan={node.rowSpan && node.rowSpan > 1 ? node.rowSpan : undefined}
        className={cn(
          'min-w-32 border-r border-line px-4 py-3 align-top last:border-r-0 [&_a]:text-primary [&_a]:underline [&_p:not(:first-child)]:mt-2 [&_strong]:text-navy',
          Tag === 'th' && 'font-semibold text-navy',
        )}
      >
        {nodesToJSX({ nodes: node.children })}
      </Tag>
    )
  },
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...tableConverters,
})

export function RichText({ data, className }: { data?: unknown; className?: string }) {
  if (!data) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      className={cn(
        'prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-navy prose-a:text-primary prose-strong:text-navy',
        className,
      )}
    />
  )
}
