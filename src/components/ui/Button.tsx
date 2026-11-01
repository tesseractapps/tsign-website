import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

type Variant = 'primary' | 'outline' | 'white' | 'outline-white' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white shadow-cta hover:opacity-85',
  outline: 'border-[1.5px] border-navy/25 text-navy hover:border-navy/50 hover:bg-navy/[0.03]',
  white: 'bg-white text-navy hover:opacity-90',
  'outline-white': 'border-[1.5px] border-white/40 text-white hover:border-white/70',
  ghost: 'text-navy hover:text-primary',
}

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-[13.5px]',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-[15px]',
}

const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  cn(
    'group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[opacity,background-color,border-color,color,transform] duration-200 ease-(--ease-spring) active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60',
    variants[variant],
    sizes[size],
    className,
  )

type Common = { variant?: Variant; size?: Size }

/** Trailing arrow in its own circle, nudged on hover. */
export function ButtonArrow({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <span
      aria-hidden
      className={cn(
        '-mr-2 flex size-7 items-center justify-center rounded-full transition-transform duration-300 ease-(--ease-spring) group-hover/btn:translate-x-0.5',
        tone === 'light' ? 'bg-white/20' : 'bg-navy/[0.06]',
      )}
    >
      <ArrowRight className="size-3.5" />
    </span>
  )
}

export function ButtonLink({
  variant,
  size,
  className,
  arrow = false,
  children,
  ...props
}: Common & { arrow?: boolean } & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {children}
      {arrow && <ButtonArrow tone={variant === 'primary' || variant === undefined ? 'light' : 'dark'} />}
    </Link>
  )
}

export function Button({ variant, size, className, ...props }: Common & ComponentProps<'button'>) {
  return <button className={buttonClass(variant, size, className)} {...props} />
}
