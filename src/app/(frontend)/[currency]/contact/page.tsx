import { Handshake, LifeBuoy, Mail, Tag } from 'lucide-react'
import type { Metadata } from 'next'

import { ContactForm } from '@/components/ContactForm'
import { PageHero } from '@/components/ui/PageHero'
import { getSeo, currencyFromParams } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ currency: string }>
}): Promise<Metadata> {
  const [seo, currency] = await Promise.all([getSeo(), currencyFromParams(params)])
  return pageMetadata({
    path: '/contact',
    currency,
    title: seo.contact?.title,
    description: seo.contact?.description,
    image: seo.contact?.image,
  })
}

const topics = [
  {
    icon: Tag,
    title: 'Plans and pricing',
    text: 'Choosing a plan, paying in your currency or moving on from a trial.',
  },
  {
    icon: LifeBuoy,
    title: 'Account support',
    text: 'Signing in, billing and payment details, or help with a document.',
  },
  {
    icon: Handshake,
    title: 'Partnerships',
    text: 'Ideas for working together, or partnering on a project.',
  },
]

export default async function ContactPage() {
  const seo = await getSeo()

  return (
    <>
      <PageHero
        label="Contact"
        title="Let's talk"
        description="Questions about plans, your account or working with us? Send us a message and we'll get back to you."
      />
      <section className="bg-surface pb-16 md:pb-24">
        <div className="container-x relative -mt-10 grid gap-10 md:-mt-14 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
          <div className="card p-6 shadow-float sm:p-9">
            <h2 className="text-2xl font-semibold">Send us a message</h2>
            <p className="mt-1.5 text-sm text-muted">
              All fields are required unless marked optional.
            </p>
            <div className="mt-7">
              <ContactForm />
            </div>
          </div>

          <aside className="lg:pt-24">
            <h2 className="text-lg font-semibold">What we can help with</h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {topics.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4 py-5">
                  <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                  <div>
                    <p className="font-semibold text-navy">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            {seo.contactEmail && (
              <p className="mt-6 flex items-center gap-3 text-sm">
                <Mail className="size-4 shrink-0 text-muted" aria-hidden />
                <span>
                  Prefer email?{' '}
                  <a
                    href={`mailto:${seo.contactEmail}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {seo.contactEmail}
                  </a>
                </span>
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  )
}
