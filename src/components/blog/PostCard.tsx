import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { coverOf, postDate } from '@/lib/blog'
import { cn } from '@/lib/cn'
import { readingMinutes } from '@/lib/rich-text-sections'
import type { Post } from '@/payload-types'

/** Date and reading time, e.g. "30 November 2026 · 4 min read". */
export function PostMeta({ post, className }: { post: Post; className?: string }) {
  return (
    <p className={cn('text-sm', className)}>
      {post.publishedAt && <time dateTime={post.publishedAt}>{postDate(post.publishedAt)}</time>}
      {post.publishedAt && <span aria-hidden> · </span>}
      {readingMinutes(post.content)} min read
    </p>
  )
}

/** A post on the blog page: cover image (or a branded panel), date, title and summary. */
export function PostCard({
  post,
  featured = false,
  flip = false,
  headingLevel: Heading = 'h2',
}: {
  post: Post
  /** The newest post: wider, with the image beside the text on large screens. */
  featured?: boolean
  /** With `featured`, the image goes on the right. */
  flip?: boolean
  headingLevel?: 'h2' | 'h3'
}) {
  const cover = coverOf(post.coverImage)
  return (
    <article
      className={cn(
        'card group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary has-[a:focus-visible]:ring-offset-2',
        featured && (flip ? 'lg:grid lg:grid-cols-[1fr_1.15fr]' : 'lg:grid lg:grid-cols-[1.15fr_1fr]'),
      )}
    >
      <div
        className={cn(
          'relative aspect-[1200/630] overflow-hidden bg-surface',
          // Covers carry words, so they're never cropped: the image keeps its shape, centred.
          featured && 'lg:self-center',
          featured && flip && 'lg:order-2',
        )}
      >
        {cover ? (
          <Image
            src={cover.src}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            sizes={featured ? '(min-width: 1024px) 640px, 100vw' : '(min-width: 1024px) 400px, 100vw'}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            priority={featured}
          />
        ) : (
          <div aria-hidden className="bg-navy-hero flex size-full items-end p-6">
            <p className="line-clamp-3 text-lg font-semibold text-white">{post.title}</p>
          </div>
        )}
      </div>
      <div className={cn('flex flex-1 flex-col p-6', featured && 'lg:justify-center lg:p-10')}>
        <PostMeta post={post} className="text-muted" />
        <Heading
          className={cn(
            'mt-3 font-semibold text-navy',
            featured ? 'text-2xl md:text-3xl md:leading-tight' : 'text-xl leading-snug',
          )}
        >
          <Link
            href={`/blog/${post.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {post.title}
          </Link>
        </Heading>
        <p className="mt-3 leading-relaxed">{post.summary}</p>
        <p className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary">
          Read article
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </p>
      </div>
    </article>
  )
}
