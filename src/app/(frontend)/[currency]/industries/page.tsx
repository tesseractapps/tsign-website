import type { Metadata } from 'next'

import { Cta } from '@/components/blocks/Cta'
import { Hero } from '@/components/blocks/Hero'
import { LinkCard } from '@/components/blocks/Links'
import { Reveal } from '@/components/ui/Reveal'
import { getIndustries, getSeo, currencyFromParams } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 60

type Props = { params: Promise<{ currency: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [seo, currency] = await Promise.all([getSeo(), currencyFromParams(params)])
  return pageMetadata({
    path: '/industries',
    currency,
    title: seo.industries?.title,
    description: seo.industries?.description,
    image: seo.industries?.image,
  })
}

/** Industries hub. Copy from TSign_Content.docx v3.0, section 12. */
export default async function IndustriesPage() {
  const industries = await getIndustries()

  return (
    <>
      <Hero
        block={{
          blockType: 'hero',
          variant: 'statement',
          heading: 'Different work. Same need for a clear document flow.',
          subheading:
            'Every industry has its own documents, people and pace. T sign keeps signing, tracking and follow-up visible.',
          secondary: 'pricing',
        }}
      />

      <section className="section pt-14 md:pt-16">
        <div className="container-x">
          <h2 className="text-3xl font-semibold md:text-[2.5rem] md:leading-[1.15]">
            Find your industry
          </h2>
          <p className="measure mt-4 text-lg leading-relaxed">
            Each industry page shows what signing, tracking and follow-up look like in context.
            T sign is not limited to the industries listed below: it is designed for suitable
            electronic-signature and document-workflow use cases across industries. Regulated or
            specialised sectors should confirm any legal, identity, security or compliance
            requirements that apply to their use case.
          </p>
          {industries.length ? (
            <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {industries.map((industry, i) => (
                <Reveal as="li" key={industry.id} delay={(i % 3) * 60}>
                  <LinkCard
                    item={{
                      id: industry.id,
                      title: industry.name,
                      summary: industry.summary,
                      icon: industry.icon,
                      href: `/industries/${industry.slug}`,
                    }}
                  />
                </Reveal>
              ))}
            </ul>
          ) : (
            <p className="card mt-12 p-8 text-center">Industry pages are on their way.</p>
          )}
          <p className="measure mt-10 leading-relaxed">
            Each industry page uses the same T sign product, but shows the documents, workflows and
            situations most relevant to that sector.
          </p>
        </div>
      </section>

      <Cta
        block={{
          blockType: 'cta',
          variant: 'navy',
          heading: 'Got a document? T sign it.',
          body: 'Start your free 7-day trial. Set up takes minutes.',
        }}
      />
    </>
  )
}
