import Image from 'next/image'

import { cn } from '@/lib/cn'

/**
 * The T sign mascots (white buddy with a tie, lavender buddy), cut from the brand character sheet
 * into `public/assets/mascot/`. Each cutout is sharp on high-density screens up to about half its
 * pixel width, so keep them small. Decorative: the copy beside them carries the meaning.
 *
 * Roles: the white buddy (with the tie) is you, the sender; the lavender buddy is the people
 * you send to.
 */
const poses = {
  /** Both waving and cheering. The largest cutout: celebrations. */
  'pair-waving': { width: 808, height: 516 },
  /** Both waving hello, standing. */
  'pair-hello': { width: 546, height: 323 },
  /** Both celebrating, with confetti (up to about 90px wide). */
  'pair-celebrating': { width: 174, height: 103 },
  /** Both, the white buddy reading a document (up to about 95px wide). */
  'pair-document': { width: 185, height: 114 },
  /** White buddy, surprised (up to about 60px wide). */
  surprised: { width: 123, height: 157 },
  /** White buddy, thinking (up to about 65px wide). */
  thinking: { width: 131, height: 164 },
  /** White buddy, arms up (up to about 90px wide). */
  excited: { width: 180, height: 164 },
  /** White buddy, waving (up to about 75px wide). */
  wave: { width: 153, height: 166 },
  /** White buddy, standing (up to about 70px wide). */
  neutral: { width: 137, height: 161 },
  /** Lavender buddy, standing (up to about 70px wide). */
  'lavender-neutral': { width: 143, height: 164 },
  /** Lavender buddy, worried (up to about 60px wide). */
  'lavender-surprised': { width: 119, height: 155 },
  /** Lavender buddy, arms up (up to about 90px wide). */
  'lavender-excited': { width: 181, height: 166 },
  /** Lavender buddy, happy (up to about 65px wide). */
  'lavender-happy': { width: 126, height: 163 },
} as const

export type MascotPose = keyof typeof poses

export function Mascot({ pose, className }: { pose: MascotPose; className?: string }) {
  return (
    <Image
      src={`/assets/mascot/${pose}.webp`}
      alt=""
      {...poses[pose]}
      unoptimized
      className={cn('pointer-events-none h-auto select-none', className)}
    />
  )
}
