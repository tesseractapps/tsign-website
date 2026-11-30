import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PostCard } from '@/components/blog/PostCard'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { cn } from '@/lib/cn'
import { currencyFromParams, getPosts, getSeo } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 60

type Props = { params: Promise<{ currency: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [seo, currency] = await Promise.all([getSeo(), currencyFromParams(params)])
  return pageMetadata({
    path: '/blog',
    currency,
    title: seo.blog?.title,
    description: seo.blog?.description,
    image: seo.blog?.image,
  })
}

/** The blog: the newest post first and wide, then the rest. Hidden until a post is shown. */
export default async function BlogPage() {
  const [posts, seo] = await Promise.all([getPosts(), getSeo()])
  if (!posts.length) notFound()
  const [newest, ...rest] = posts

  return (
    <>
      <PageHero label="Blog" title="T sign Blog" description={seo.blog?.description} />

      <section className="section pt-12 md:pt-16">
        <div className="container-x">
          <Reveal>
            <PostCard post={newest!} featured />
          </Reveal>
          {rest.length === 1 && (
            // A single older post gets the wide layout too, rather than a half-empty grid.
            <Reveal className="mt-6">
              <PostCard post={rest[0]!} featured flip />
            </Reveal>
          )}
          {rest.length > 1 && (
            <ul
              className={cn(
                'mt-6 grid gap-6 md:grid-cols-2',
                rest.length % 3 === 0 && 'lg:grid-cols-3',
              )}
            >
              {rest.map((post, i) => (
                <Reveal as="li" key={post.id} delay={(i % 3) * 60}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
