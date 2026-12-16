import { Check } from 'lucide-react'
import type { Metadata } from 'next'

import { Cta } from '@/components/blocks/Cta'
import { FAQ } from '@/components/FAQ'
import { JsonLd } from '@/components/JsonLd'
import { PricingTable } from '@/components/pricing/PricingTable'
import { CurrencyNote } from '@/components/pricing/CurrencyNote'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { YouTubeVideo } from '@/components/YouTubeVideo'
import { currencyName } from '@/lib/currencies'
import { currencyFromParams, getPlans, getSeo, getSignupCountries } from '@/lib/payload'
import { faqJsonLd, pageMetadata, productJsonLd } from '@/lib/seo'

/** The "Try the workflow first." section (what the trial includes). Hidden for now. */
const SHOW_TRIAL_ALLOWANCES = false

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ currency: string }>
}): Promise<Metadata> {
  const [seo, currency] = await Promise.all([getSeo(), currencyFromParams(params)])
  return pageMetadata({
    path: '/pricing',
    currency,
    title: seo.pricing?.title,
    description: seo.pricing?.description,
    image: seo.pricing?.image,
  })
}

/** What the 7-day trial includes (launch allowances). */
const trialAllowances = [
  'Up to 5 document transactions',
  'Up to 5 recipients per document',
  'Up to 5 templates',
  'Up to 5 contacts',
  'Business trials can add up to 5 organisation users',
  'Reports unlock after upgrade',
]

/** Countries whose English name takes "the" in a sentence. */
const TAKES_THE = [
  'US',
  'GB',
  'AE',
  'NL',
  'PH',
  'BS',
  'GM',
  'CZ',
  'DO',
  'CF',
  'KM',
  'MV',
  'MH',
  'SB',
]

/** "the United States, India and Canada", from the sign-up countries. */
function countryList(codes: string[]) {
  const names = new Intl.DisplayNames(['en'], { type: 'region' })
  return new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(
    codes.map((code) => `${TAKES_THE.includes(code) ? 'the ' : ''}${names.of(code) ?? code}`),
  )
}

const pricingFaqs = [
  { question: 'Is the trial free?', answer: 'Yes. The trial is free for 7 days.' },
  {
    question: 'Is a payment method required?',
    answer: 'Yes. A valid payment method is required before the trial begins.',
  },
  {
    question: 'What happens when the trial ends?',
    answer:
      'If you do not cancel before the trial ends, the selected paid subscription begins and the saved payment method is charged.',
  },
  {
    question: 'What currency will I be charged in?',
    answer:
      'You’re charged in the currency for the country in your billing address where T sign offers one, otherwise in US dollars. The sign-up form shows the exact amount before you continue to payment. The currency on this page is for browsing prices only. Payments are processed securely by Stripe.',
  },
  {
    question: 'Are there document limits after upgrade?',
    answer: 'Paid Individual and Business plans are designed with no document limits.',
  },
  {
    question: 'Is Business priced per user?',
    answer:
      'Yes. Business pricing is per paid account user, and you choose your team size when you sign up. Document recipients are separate from paid account users.',
  },
]

export default async function PricingPage({ params }: { params: Promise<{ currency: string }> }) {
  const [plans, currency, launchCountries] = await Promise.all([
    getPlans(),
    currencyFromParams(params),
    getSignupCountries(),
  ])

  return (
    <>
      <JsonLd data={await productJsonLd(currency)} />
      <JsonLd data={faqJsonLd(pricingFaqs)} />
      <PageHero
        align="center"
        label="Pricing"
        title="Simple pricing. Start free for 7 days."
        description="Two options. One clear workflow. Choose Individual or Business and try T sign for 7 days before the paid subscription begins."
        stats={[
          { value: '7 days', label: 'Free trial on both plans' },
          { value: currency.code, label: `Prices in ${currencyName(currency.code)}` },
          { value: 'No limits', label: 'On documents, on paid plans' },
        ]}
      >
        <CurrencyNote />
      </PageHero>

      <section className="bg-airy">
        <div className="container-x pt-14 pb-20 md:pt-16 md:pb-28">
          {plans.length ? (
            <PricingTable plans={plans} planHeading="h2" />
          ) : (
            <p className="card mx-auto max-w-md p-8 text-center">
              Plans haven&apos;t been set up yet. Run <code>npm run seed</code> or add them in the
              CMS.
            </p>
          )}
          <Reveal className="mt-14 md:mt-16">
            <YouTubeVideo
              url="https://www.youtube.com/watch?v=5x3yEkBYFmo"
              title="Meet T sign: smarter, faster and secure electronic signatures"
              poster="/assets/video/meet-tsign-poster.webp"
            />
          </Reveal>
        </div>
      </section>

      {/* "Try the workflow first." (trial allowances), hidden for now; set to true to show it again. */}
      {SHOW_TRIAL_ALLOWANCES && (
        <section className="section">
          <div className="container-x">
            <Reveal className="max-w-3xl">
              <h2 className="text-3xl font-semibold md:text-[2.5rem] md:leading-[1.15]">
                Try the workflow first.
              </h2>
              <p className="mt-4 text-lg leading-relaxed">
                The 7-day trial lets you try the core T sign workflow before the paid subscription
                starts.
              </p>
            </Reveal>
            <ul className="mt-10 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {trialAllowances.map((item, i) => (
                <Reveal as="li" key={item} delay={(i % 3) * 60} className="flex gap-3">
                  <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
                  <span className="font-medium text-navy">{item}</span>
                </Reveal>
              ))}
            </ul>
            <p className="measure mt-10 leading-relaxed">
              A valid payment method is required to start the trial. If the subscription is not
              cancelled before the trial ends, the selected paid subscription begins and the saved
              payment method is charged.
            </p>
          </div>
        </section>
      )}

      <section className={SHOW_TRIAL_ALLOWANCES ? 'pb-20 md:pb-28' : 'py-20 md:py-28'}>
        {launchCountries.length > 0 && (
          <div className="container-x">
            <Reveal className="grid gap-4 border-y border-line py-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16 md:py-12">
              <h2 className="text-2xl font-semibold md:text-[1.75rem] md:leading-tight">
                Available at launch
              </h2>
              <p className="measure text-lg leading-relaxed">
                T sign onboarding is available in {countryList(launchCountries)}. Registration and
                address fields adapt to the country you select.
              </p>
            </Reveal>
          </div>
        )}
      </section>

      <div className="bg-surface">
        <FAQ items={pricingFaqs} title="Pricing FAQs" />
      </div>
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
