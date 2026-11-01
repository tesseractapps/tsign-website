import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { faqItems, RenderBlocks } from '@/components/blocks/RenderBlocks'
import { JsonLd } from '@/components/JsonLd'
import { getIndustries, getIndustry, currencyFromParams } from '@/lib/payload'
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo'

export const revalidate = 60

type Props = { params: Promise<{ slug: string; currency: string }> }

export async function generateStaticParams() {
  const industries = await getIndustries()
  return industries.filter((i) => i.slug).map((i) => ({ slug: i.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [industry, currency] = await Promise.all([getIndustry(slug), currencyFromParams(params)])
  if (!industry) return {}
  return pageMetadata({
    path: `/industries/${slug}`,
    currency,
    meta: industry.meta,
    title: `eSignatures for ${industry.name}`,
    description: industry.summary,
  })
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params
  const [industry, currency] = await Promise.all([getIndustry(slug), currencyFromParams(params)])
  if (!industry) notFound()

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <li>
          <Link
            href="/industries"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Industries
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="size-3.5" />
        </li>
        <li aria-current="page" className="font-medium text-navy">
          {industry.name}
        </li>
      </ol>
    </nav>
  )

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Industries', path: '/industries' },
          { name: industry.name, path: `/industries/${slug}` },
        ])}
      />
      <JsonLd data={faqJsonLd(faqItems(industry.layout))} />
      <RenderBlocks
        blocks={industry.layout}
        currency={currency}
        currentSlug={slug}
        heroBefore={breadcrumb}
      />
    </>
  )
}
