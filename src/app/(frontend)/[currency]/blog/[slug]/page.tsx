import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Cta } from '@/components/blocks/Cta'
import { PostCard, PostMeta } from '@/components/blog/PostCard'
import { JsonLd } from '@/components/JsonLd'
import { OnThisPage } from '@/components/OnThisPage'
import { RichText } from '@/components/RichText'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { visible } from '@/fields/hidden'
import { coverOf } from '@/lib/blog'
import { currencyFromParams, getHomePage, getPost, getPosts } from '@/lib/payload'
import { asState, sectionsOf } from '@/lib/rich-text-sections'
import { blogPostingJsonLd, breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import type { CtaBlock } from '@/payload-types'

export const revalidate = 60

type Props = { params: Promise<{ slug: string; currency: string }> }

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.filter((post) => post.slug).map((post) => ({ slug: post.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [post, currency] = await Promise.all([getPost(slug), currencyFromParams(params)])
  if (!post) return {}
  return pageMetadata({
    path: `/blog/${slug}`,
    currency,
    meta: post.meta,
    title: post.title,
    description: post.summary,
    image: coverOf(post.coverImage)?.media,
    openGraph: {
      type: 'article',
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
    },
  })
}

const proseClasses =
  'prose-base max-w-none text-[17px] leading-8 prose-p:my-4 prose-ul:my-4 prose-ol:my-4 prose-li:my-1 prose-li:marker:text-brand prose-h3:mt-9 prose-h3:mb-3 prose-h3:text-xl prose-h3:font-semibold prose-h3:leading-snug'

/** The home page's closing call to action, so every article ends in the same next step. */
async function closingCta(): Promise<CtaBlock> {
  const home = await getHomePage()
  const block = visible(home.layout).find((b): b is CtaBlock => b.blockType === 'cta')
  return block ?? { blockType: 'cta', variant: 'navy', heading: 'Got a document? T sign it.' }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const [posts, cta] = await Promise.all([getPosts(), closingCta()])
  const cover = coverOf(post.coverImage)
  const { lead, sections } = sectionsOf(post.content, true)
  const more = posts.filter((other) => other.id !== post.id).slice(0, 3)

  const breadcrumb = (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/60">
        <li>
          <Link href="/blog" className="font-medium text-sky underline-offset-4 hover:underline">
            Blog
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="size-3.5" />
        </li>
        <li aria-current="page" className="line-clamp-1">
          {post.title}
        </li>
      </ol>
    </nav>
  )

  return (
    <>
      <JsonLd
        data={blogPostingJsonLd({
          path: `/blog/${slug}`,
          title: post.title,
          description: post.meta?.description || post.summary,
          image: cover?.src,
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${slug}` },
        ])}
      />

      <PageHero as="header" before={breadcrumb} title={post.title} description={post.summary}>
        <PostMeta post={post} className="mt-6 text-white/60" />
      </PageHero>

      {cover && (
        <div className="container-x max-w-5xl">
          <Image
            src={cover.src}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            sizes="(min-width: 1024px) 1024px, 100vw"
            priority
            className="-mt-8 w-full rounded-2xl border border-line shadow-lg md:-mt-12"
          />
        </div>
      )}

      <div className="container-x max-w-6xl py-12 md:py-16 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-14">
        {sections.length > 1 && (
          <OnThisPage items={sections.map(({ id, title }) => ({ id, title }))} />
        )}

        <article className="max-w-[72ch] min-w-0 lg:col-start-2">
          {lead.length > 0 && <RichText data={asState(lead)} className={proseClasses} />}
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="mt-12 scroll-mt-28"
            >
              <h2
                id={`${section.id}-heading`}
                className="text-2xl font-semibold text-navy md:text-[1.75rem] md:leading-tight"
              >
                {section.title}
              </h2>
              <RichText data={asState(section.body)} className={`mt-4 ${proseClasses}`} />
            </section>
          ))}
        </article>
      </div>

      {more.length > 0 && (
        <section className="border-t border-line bg-surface py-16 md:py-20">
          <div className="container-x">
            <h2 className="text-2xl font-semibold md:text-3xl">More from the blog</h2>
            <ul
              className={`mt-8 grid gap-6 ${more.length === 1 ? 'max-w-xl' : 'md:grid-cols-2'} ${more.length === 3 ? 'lg:grid-cols-3' : ''}`}
            >
              {more.map((other, i) => (
                <Reveal as="li" key={other.id} delay={i * 60}>
                  <PostCard post={other} headingLevel="h3" />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <div className="pt-16 md:pt-20">
        <Cta block={cta} />
      </div>
    </>
  )
}
