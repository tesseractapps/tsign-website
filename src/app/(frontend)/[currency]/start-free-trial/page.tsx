import type { Metadata } from 'next'
import Link from 'next/link'

import { Hero } from '@/components/blocks/Hero'
import { Sections } from '@/components/blocks/Sections'
import { PricingTable } from '@/components/pricing/PricingTable'
import { getPlans, getSeo, currencyFromParams } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'
import { newTab } from '@/lib/links'

export const revalidate = 60

type Props = { params: Promise<{ currency: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [seo, currency] = await Promise.all([getSeo(), currencyFromParams(params)])
  return pageMetadata({
    path: '/start-free-trial',
    currency,
    title: seo.startTrial?.title,
    description: seo.startTrial?.description,
    image: seo.startTrial?.image,
  })
}

/** Trial entry point. Copy from TSign_Content.docx v3.0, section 14. */
export default async function StartFreeTrialPage() {
  const plans = await getPlans()

  return (
    <>
      <Hero
        hideActions
        block={{
          blockType: 'hero',
          variant: 'statement',
          heading: 'Start your free 7-day trial.',
          subheading:
            'Choose how you will use T-Sign, complete your account details and start exploring the core workflow.',
        }}
      />

      <section className="bg-airy">
        <div className="container-x pt-14 pb-20 md:pt-16 md:pb-24">
          <h2 className="text-3xl font-semibold md:text-[2.5rem] md:leading-[1.15]">
            Choose your account
          </h2>
          <div className="mt-10">
            {plans.length ? (
              <PricingTable plans={plans} trialOnly />
            ) : (
              <p className="card mx-auto max-w-md p-8 text-center">
                Plans aren&apos;t available right now. Please try again shortly.
              </p>
            )}
          </div>
        </div>
      </section>

      <Sections
        block={{
          blockType: 'sections',
          variant: 'editorial',
          items: [
            {
              heading: 'What you’ll need',
              body: 'Select your country, enter your account details, accept the Terms and Privacy Policy, add a valid payment method and verify your email.',
            },
            {
              heading: 'What you can try',
              body: 'Use the core document workflow with up to 5 document transactions, up to 5 recipients per document, up to 5 templates and up to 5 contacts during the trial. Business trials can add up to 5 organisation users.',
            },
            {
              heading: 'Before the trial ends',
              body: 'Your trial lasts 7 days. If you do not cancel before it ends, the selected paid subscription begins and the saved payment method is charged.',
            },
          ],
        }}
      />

      <p className="container-x pb-20 text-lg md:pb-28">
        Already T-Signing?{' '}
        <Link
          href="/sign-in"
          {...newTab}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in →
        </Link>
      </p>
    </>
  )
}
