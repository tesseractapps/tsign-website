'use client'

import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

const control =
  'flex size-10 items-center justify-center rounded-full border border-white/70 bg-white/75 text-navy shadow-card backdrop-blur-md transition-colors hover:bg-white'

/** The frosted frame around a video, with its sound and pause buttons. */
export function VideoFrame({
  children,
  playing,
  muted,
  onTogglePlay,
  onToggleSound,
  className,
}: {
  children: ReactNode
  playing: boolean
  muted: boolean
  onTogglePlay: () => void
  onToggleSound: () => void
  className?: string
}) {
  return (
    <div className={cn('card-glass relative mx-auto w-full max-w-5xl p-2 sm:p-3', className)}>
      <div className="relative overflow-hidden rounded-[14px] bg-primary-50">
        {children}
        <div className="absolute right-3 bottom-3 flex gap-2 sm:right-4 sm:bottom-4">
          <button
            type="button"
            onClick={onToggleSound}
            className={control}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
          >
            {muted ? (
              <VolumeX className="size-[18px]" aria-hidden />
            ) : (
              <Volume2 className="size-[18px]" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className={control}
            aria-label={playing ? 'Pause video' : 'Play video'}
          >
            {playing ? (
              <Pause className="size-[18px]" aria-hidden />
            ) : (
              <Play className="size-[18px] translate-x-px" aria-hidden />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
