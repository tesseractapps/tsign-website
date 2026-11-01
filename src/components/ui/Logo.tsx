import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/cn'

/** The T-Sign logo (`public/assets/logo*.svg`). `inverted` is the white version for dark backgrounds. */
export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn('inline-flex shrink-0 items-center', className)} aria-label="T-Sign home">
      <Image
        src={inverted ? '/assets/logo-white.svg' : '/assets/logo.svg'}
        alt=""
        width={937}
        height={400}
        unoptimized
        priority={!inverted}
        className="h-10 w-auto md:h-11"
      />
    </Link>
  )
}
