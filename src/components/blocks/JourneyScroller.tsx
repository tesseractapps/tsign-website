'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Step = {
  id: string
  heading: string
  body?: string | null
  /** A short product moment, e.g. "Nice. It’s in." */
  note?: string | null
  preview: ReactNode
  /** A mascot that says the note in a speech bubble; without one the note is a plain line. */
  speaker?: ReactNode
}

/**
 * One document's journey. On large screens the product preview stays in view and changes as each
 * step reaches the middle of the screen; on small screens every step shows its own preview.
 * Without JS (or before it runs) the first preview is shown, and reduced motion drops the fades.
 */
export function JourneyScroller({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index))
        }
      },
      // A thin band across the middle of the viewport: whichever step crosses it is active.
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="grid grid-cols-1 gap-x-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <ol className="relative">
        {/* Progress rail */}
        <span
          aria-hidden
          className="absolute top-3 bottom-3 left-[7px] hidden w-px bg-line-strong lg:block"
        />
        {steps.map((step, i) => (
          <li
            key={step.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            data-index={i}
            className="relative py-10 lg:flex lg:min-h-[58vh] lg:items-center lg:py-0 lg:pl-12"
          >
            <span
              aria-hidden
              className={cn(
                'absolute top-1/2 left-0 hidden size-[15px] -translate-y-1/2 rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none lg:block',
                i === active ? 'border-primary bg-primary' : 'border-line-strong bg-white',
              )}
            />
            <div
              className={cn(
                'transition-opacity duration-300 motion-reduce:transition-none',
                i === active ? 'lg:opacity-100' : 'lg:opacity-35',
              )}
            >
              <h3 className="text-3xl font-semibold md:text-[2.5rem] md:leading-[1.15]">
                {step.heading}
              </h3>
              {step.body && <p className="measure mt-4 text-lg leading-relaxed">{step.body}</p>}
              {step.note &&
                (step.speaker ? (
                  <div className="mt-5 flex items-end gap-1.5">
                    {step.speaker}
                    <p className="mb-10 rounded-[18px_18px_18px_4px] border border-primary-100 bg-primary-50 px-4 py-2.5 font-semibold text-navy">
                      {step.note}
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 font-semibold text-primary">{step.note}</p>
                ))}
              <div className="mt-8 lg:hidden">{step.preview}</div>
            </div>
          </li>
        ))}
      </ol>

      <div aria-hidden className="hidden lg:block">
        <div className="sticky top-[calc(50vh-17rem)] h-[34rem]">
          {steps.map((step, i) => (
            <div
              key={step.id}
              className={cn(
                'absolute inset-0 flex items-center transition-[opacity,transform] duration-500 ease-(--ease-out-soft) motion-reduce:transition-none',
                i === active
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-3 opacity-0',
              )}
            >
              {step.preview}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
