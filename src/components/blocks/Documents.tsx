import { FileText } from 'lucide-react'

import { Mascot } from '@/components/ui/Mascot'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { DocumentsBlock } from '@/payload-types'

/** The documents a team signs most: grouped columns, or one cloud of chips. */
export function Documents({ block }: { block: DocumentsBlock }) {
  const groups = (block.groups ?? []).filter((g) => g.documents?.length)
  if (!groups.length) return null

  return (
    <section className="section">
      <div className="container-x">
        {block.heading && (
          <Reveal>
            <SectionHeading
              align="left"
              title={block.heading}
              description={block.intro ?? undefined}
            />
          </Reveal>
        )}

        {block.variant === 'chips' ? (
          <Reveal className="bg-airy relative mt-16 rounded-[24px] border border-line p-6 md:p-10">
            {/* Sitting on the edge of the document cloud, reading one. */}
            <Mascot
              pose="pair-document"
              className="absolute top-0 right-8 w-[96px] -translate-y-[88%]"
            />
            <ul className="flex flex-wrap gap-2.5">
              {groups.flatMap((group) =>
                (group.documents ?? []).map((doc) => (
                  <li
                    key={`${group.id}-${doc.id ?? doc.name}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[15px] font-medium text-navy shadow-card"
                  >
                    <FileText className="size-4 text-primary" aria-hidden />
                    {doc.name}
                  </li>
                )),
              )}
            </ul>
          </Reveal>
        ) : (
          <div
            className={cn(
              'mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2',
              groups.length >= 3 && 'lg:grid-cols-3',
            )}
          >
            {groups.map((group, i) => (
              <Reveal
                key={group.id ?? group.title}
                delay={(i % 3) * 80}
                className="border-t-2 border-primary pt-6"
              >
                <h3 className="text-lg font-semibold">{group.title}</h3>
                <ul className="mt-4 space-y-3">
                  {(group.documents ?? []).map((doc) => (
                    <li key={doc.id ?? doc.name} className="flex items-start gap-3">
                      <FileText className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      <span>{doc.name}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
