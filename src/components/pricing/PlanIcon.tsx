import { Building2, User } from 'lucide-react'

import { cn } from '@/lib/cn'

/** The plan's icon in a tinted circle: a person for single-user plans, a building for team plans. */
export function PlanIcon({ perUser, className }: { perUser: boolean; className?: string }) {
  const Icon = perUser ? Building2 : User
  return (
    <span
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary transition-colors',
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  )
}
