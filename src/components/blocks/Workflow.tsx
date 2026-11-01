import { Check, Copy, FileCheck2, Mail, PenLine } from 'lucide-react'

import { Mascot } from '@/components/ui/Mascot'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { WorkflowBlock } from '@/payload-types'

type Participant = NonNullable<WorkflowBlock['participants']>[number]

const chips = [
  'bg-primary-50 text-primary',
  'bg-amber-100 text-amber-800',
  'bg-emerald-100 text-emerald-800',
  'bg-sky/15 text-navy',
  'bg-rose-100 text-rose-800',
]

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
}

function ActionTag({ action }: { action: Participant['action'] }) {
  const signs = action === 'signs'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
        signs ? 'bg-primary-50 text-primary' : 'bg-surface text-muted',
      )}
    >
      {signs ? <PenLine className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
      {signs ? 'Signs' : 'Gets a copy'}
    </span>
  )
}

/** A worked example of one document moving between people, in order or all at once. */
export function Workflow({ block }: { block: WorkflowBlock }) {
  const participants = block.participants ?? []
  if (!participants.length) return null
  const sequential = block.variant !== 'parallel'
  const signers = participants.filter((p) => p.action === 'signs')
  const copies = participants.filter((p) => p.action === 'copy')

  return (
    <section className="section bg-surface">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          {block.heading && (
            <SectionHeading
              align="left"
              title={block.heading}
              description={block.intro ?? undefined}
            />
          )}
          {!!block.points?.length && (
            <ul className="mt-8 space-y-3">
              {block.points.map((point) => (
                <li key={point.id ?? point.text} className="flex gap-3">
                  <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
                  <span>{point.text}</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={120}>
          <figure className="relative mx-auto w-full max-w-[520px]">
            {/* You, the sender, standing beside the document you sent (wide screens only). */}
            <Mascot
              pose="neutral"
              className="absolute bottom-10 -left-16 z-10 hidden w-[72px] lg:block"
            />
            <div className="rounded-[22px] bg-white/60 p-1.5 shadow-float ring-1 ring-navy/5">
              <div className="overflow-hidden rounded-[17px] border border-line bg-white">
                <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
                  <FileCheck2 className="size-4 shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0 truncate text-xs font-medium text-navy">
                    {block.documentName}
                  </span>
                  <span className="ml-auto shrink-0 rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-semibold text-primary">
                    {sequential ? 'One by one' : 'All at once'}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  {sequential ? (
                    <ol>
                      {[...signers, ...copies].map((person, i, all) => (
                        <li
                          key={person.id ?? person.name}
                          className="relative flex items-center gap-3 py-2.5"
                        >
                          {i < all.length - 1 && (
                            <span
                              aria-hidden
                              className="absolute top-11 left-[15px] h-[calc(100%-1.75rem)] w-px bg-line-strong"
                            />
                          )}
                          <span
                            className={cn(
                              'relative flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                              chips[i % chips.length],
                            )}
                          >
                            {initials(person.name)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-navy">
                              {person.action === 'signs' ? `${i + 1}. ` : ''}
                              {person.name}
                            </span>
                            {person.role && (
                              <span className="block truncate text-xs text-muted">
                                {person.role}
                              </span>
                            )}
                          </span>
                          {/* The first signer: it's their turn. */}
                          {i === 0 && person.action === 'signs' && (
                            <Mascot pose="lavender-neutral" className="-my-3 w-10 shrink-0" />
                          )}
                          <ActionTag action={person.action} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <>
                      <p className="flex items-center justify-center gap-2 rounded-xl bg-surface py-2.5 text-xs font-semibold text-navy">
                        <Mail className="size-4 text-primary" aria-hidden />
                        Sent to every signer at the same time
                        {/* Everyone gets it at once. */}
                        <Mascot pose="lavender-excited" className="-my-4 w-11" />
                      </p>
                      <ul
                        className={cn(
                          'mt-4 grid gap-2.5',
                          signers.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2',
                        )}
                      >
                        {signers.map((person, i) => (
                          <li
                            key={person.id ?? person.name}
                            className="rounded-xl border border-line p-3 text-center"
                          >
                            <span
                              className={cn(
                                'mx-auto flex size-9 items-center justify-center rounded-full text-[11px] font-bold',
                                chips[i % chips.length],
                              )}
                            >
                              {initials(person.name)}
                            </span>
                            <p className="mt-2 truncate text-xs font-semibold text-navy">
                              {person.name}
                            </p>
                            {person.role && (
                              <p className="truncate text-[11px] text-muted">{person.role}</p>
                            )}
                          </li>
                        ))}
                      </ul>
                      {copies.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {copies.map((person) => (
                            <li
                              key={person.id ?? person.name}
                              className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2"
                            >
                              <span className="min-w-0 flex-1 truncate text-xs text-navy">
                                <span className="font-semibold">{person.name}</span>
                                {person.role && <span className="text-muted">, {person.role}</span>}
                              </span>
                              <ActionTag action={person.action} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
            <figcaption className="mt-4 text-center text-sm text-muted">
              {sequential
                ? 'Each person is asked only when it is their turn.'
                : 'Everyone can sign at once. Copies go out when it is complete.'}
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  )
}
