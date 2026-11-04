import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/cn'

/** The T sign logo (`public/assets/logo.png`, `logo-white.png`). `inverted` is the white version for dark backgrounds. */
export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn('inline-flex shrink-0 items-center', className)} aria-label="T sign home">
      <Image
        src={inverted ? '/assets/logo-white.png' : '/assets/logo.png'}
        alt=""
        width={936}
        height={397}
        unoptimized
        priority={!inverted}
        className="h-10 w-auto md:h-11"
      />
    </Link>
  )
}
