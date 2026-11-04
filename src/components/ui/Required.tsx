import { cn } from '@/lib/cn'

/**
 * The asterisk after a mandatory field's label. Hidden from screen readers, which hear
 * `aria-required` on the control instead.
 */
export function RequiredMark() {
  return (
    <span aria-hidden className="ml-0.5 text-accent">
      *
    </span>
  )
}

/** Explains the asterisk; one per form, above its fields. */
export function RequiredNote({ className }: { className?: string }) {
  return (
    <p className={cn('text-xs text-muted', className)}>
      Fields marked <span className="font-semibold text-accent">*</span> are mandatory.
    </p>
  )
}
