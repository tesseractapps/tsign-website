import Link from 'next/link'

import { ButtonLink } from '@/components/ui/Button'
import { Mascot } from '@/components/ui/Mascot'
import { Reveal } from '@/components/ui/Reveal'
import type { CtaBlock } from '@/payload-types'
import { newTab } from '@/lib/links'

/** "Already T signing? Sign in →": the sign-in path for existing users, kept quieter than the trial. */
function SignInLine({ dark }: { dark?: boolean }) {
  return (
    <p className={dark ? 'text-white/70' : 'text-body'}>
      Already T signing?{' '}
      <Link
        href="/sign-in"
        {...newTab}
        className={`font-semibold underline-offset-4 hover:underline ${dark ? 'text-sky' : 'text-primary'}`}
      >
        Sign in →
      </Link>
    </p>
  )
}

/** Closing call to action: Start Free 7-Day Trial for new users, a sign-in line for existing ones. */
export function Cta({ block }: { block: CtaBlock }) {
  if (block.variant === 'light') {
    return (
      <section className="section">
        <div className="container-x">
          <Reveal className="grid items-center gap-8 border-y border-line py-14 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-3xl font-semibold md:text-[2.5rem] md:leading-[1.15]">
                {block.heading}
              </h2>
              {block.body && <p className="measure mt-4 text-lg leading-relaxed">{block.body}</p>}
            </div>
            <div className="flex flex-col items-start gap-4 lg:items-end">
              {block.mascot && (
                // Waving you on, just above the trial button.
                <Mascot pose="pair-hello" className="hidden w-[150px] lg:mr-6 lg:block" />
              )}
              <ButtonLink href="/start-free-trial" size="lg" arrow>
                Start Free 7-Day Trial
              </ButtonLink>
              <SignInLine />
            </div>
          </Reveal>
        </div>
      </section>
    )
  }

  return (
    <section className="pt-6 pb-20 md:pb-28">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-[24px] bg-navy px-6 py-16 text-center md:px-16 md:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_100%_0%,rgba(45,140,255,0.4),transparent_70%),radial-gradient(50%_70%_at_0%_100%,rgba(220,201,255,0.18),transparent_70%)]"
          />
          {block.mascot && (
            // Standing on the band's bottom edge, beside the centered copy.
            <Mascot
              pose="pair-hello"
              className="absolute right-6 bottom-0 hidden w-[200px] lg:block xl:right-10 xl:w-[240px]"
            />
          )}
          <h2 className="relative text-3xl font-semibold text-white md:text-5xl">
            {block.heading}
          </h2>
          {block.body && (
            <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/75">{block.body}</p>
          )}
          <div className="relative mt-9 flex flex-col items-center gap-5">
            <ButtonLink href="/start-free-trial" size="lg" arrow>
              Start Free 7-Day Trial
            </ButtonLink>
            <SignInLine dark />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
