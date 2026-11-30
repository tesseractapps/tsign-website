import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { OnThisPage } from '@/components/OnThisPage'
import { RichText } from '@/components/RichText'
import { PageHero } from '@/components/ui/PageHero'
import { getPageBySlug, currencyFromParams } from '@/lib/payload'
import { asState, sectionsOf, type LexicalNode } from '@/lib/rich-text-sections'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ currency: string }> }

const IS_BOLD = 1

/** A paragraph that opens with bold words ending in a colon ("Free trial:") is a key term. */
const isKeyTerm = (node: LexicalNode) => {
  const first = node.children?.[0]
  return (
    node.type === 'paragraph' &&
    first?.type === 'text' &&
    typeof first.format === 'number' &&
    (first.format & IS_BOLD) === IS_BOLD &&
    /:\s*$/.test(first.text ?? '')
  )
}

const baseClasses =
  'prose-base max-w-none text-[15px] leading-7 prose-ul:my-3 prose-li:my-1 prose-li:marker:text-brand prose-h3:mt-6 prose-h3:mb-2 prose-h3:text-base prose-h3:font-semibold'
const proseClasses = `${baseClasses} prose-p:my-3`
/** Key terms and boxes hold one paragraph, so it needs no margins. */
const boxClasses = `${baseClasses} prose-p:my-0`

/** A section's body: key terms become cards, quotes become a box, the rest is rich text. */
function SectionBody({ nodes }: { nodes: LexicalNode[] }) {
  const runs: { kind: 'text' | 'terms'; nodes: LexicalNode[] }[] = []
  for (const node of nodes) {
    const kind = isKeyTerm(node) ? 'terms' : 'text'
    if (runs.at(-1)?.kind === kind && node.type !== 'quote') runs.at(-1)!.nodes.push(node)
    else runs.push({ kind, nodes: [node] })
  }
  return (
    <>
      {runs.map((run, i) => {
        if (run.kind === 'terms')
          return (
            <ul key={i} className="my-4 space-y-2.5">
              {run.nodes.map((node, j) => (
                <li
                  key={j}
                  className="rounded-r-xl border border-l-[3px] border-line border-l-primary bg-surface px-4 py-3.5"
                >
                  <RichText data={asState([node])} className={boxClasses} />
                </li>
              ))}
            </ul>
          )
        if (run.nodes[0]!.type === 'quote')
          return (
            <div
              key={i}
              className="my-4 rounded-2xl border border-line bg-surface px-6 py-5 md:px-8 md:py-6"
            >
              <RichText
                data={asState([{ ...run.nodes[0]!, type: 'paragraph', textFormat: 0 }])}
                className={boxClasses}
              />
            </div>
          )
        return <RichText key={i} data={asState(run.nodes)} className={proseClasses} />
      })}
    </>
  )
}

/** A legal page from the Pages collection, served at `/{slug}` (e.g. /privacy, /terms). */
export function legalPage(slug: string) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const [page, currency] = await Promise.all([getPageBySlug(slug), currencyFromParams(params)])
    if (!page) return {}
    return pageMetadata({
      path: `/${slug}`,
      currency,
      meta: page.meta,
      title: page.title,
      description: page.summary,
    })
  }

  async function Page() {
    const page = await getPageBySlug(slug)
    if (!page) notFound()

    const asWritten = Boolean(page.asWritten)
    const { lead, sections } = sectionsOf(page.content, asWritten)
    // Legal dates read the Australian way ("3 November 2026") wherever the visitor is.
    const date = new Intl.DateTimeFormat('en-AU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Australia/Sydney',
    }).format(new Date(page.effectiveDate ?? page.updatedAt))

    return (
      <>
        <PageHero as="header" align="center" label="Legal" title={page.title}>
          {/* A document shown as written carries its own dates in its text. */}
          {!asWritten && (
            <p className="mt-5 text-sm text-white/55">
              Effective date: {date}
              {page.appliesTo && (
                <>
                  {' '}
                  <span aria-hidden>·</span> Applies to: {page.appliesTo}
                </>
              )}
            </p>
          )}
        </PageHero>

        <div className="container-x max-w-6xl py-12 md:py-18 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-14">
          {sections.length > 1 && (
            <OnThisPage items={sections.map(({ id, title }) => ({ id, title }))} />
          )}

          <article className="min-w-0 lg:col-start-2">
            {(!!page.details?.length || page.intro || lead.length > 0) && (
              <div className="mb-12 border-b border-line pb-8">
                {!!page.details?.length && (
                  <dl className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                    {page.details.map((detail) => (
                      <div key={detail.id ?? detail.label} className="flex gap-1.5">
                        <dt className="font-semibold text-navy">{detail.label}:</dt>
                        <dd>{detail.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {page.intro && <p className="text-base leading-7 text-body">{page.intro}</p>}
                {lead.length > 0 && <RichText data={asState(lead)} className={proseClasses} />}
              </div>
            )}

            {sections.map((section, i) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="scroll-mt-28 border-b border-line pb-12 not-last:mb-12 last:border-b-0 last:pb-0"
              >
                <h2
                  id={`${section.id}-heading`}
                  className="mb-4 flex items-center gap-2.5 text-xl font-semibold text-navy"
                >
                  {!asWritten && (
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-xs font-semibold text-primary tabular-nums">
                      {i + 1}
                    </span>
                  )}
                  {section.title}
                </h2>
                <SectionBody nodes={section.body} />
              </section>
            ))}
          </article>
        </div>
      </>
    )
  }

  return { generateMetadata, Page }
}
