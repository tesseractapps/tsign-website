import { ButtonLink } from '@/components/ui/Button'
import { Mascot } from '@/components/ui/Mascot'

export default function NotFound() {
  return (
    <section className="bg-airy">
      <div className="container-x flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
        <Mascot pose="surprised" className="mb-6 w-[72px]" />
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-4xl font-semibold">Page not found</h1>
        <p className="mt-4 text-lg">
          This page has wandered off. It doesn&apos;t exist, or it has moved.
        </p>
        <ButtonLink href="/" className="mt-8">
          Back home
        </ButtonLink>
      </div>
    </section>
  )
}
