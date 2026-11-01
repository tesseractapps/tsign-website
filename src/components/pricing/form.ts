import { cn } from '@/lib/cn'

const inputClass =
  'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-navy placeholder:text-muted transition-[border-color,box-shadow] duration-200 focus:ring-4 focus:outline-none'

export const fieldClass = (error?: string) =>
  cn(
    inputClass,
    error
      ? 'border-accent focus:border-accent focus:ring-accent/10'
      : 'border-line-strong focus:border-primary focus:ring-primary/10',
  )
