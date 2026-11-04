'use client'

import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/cn'

/** The T sign intro film (1280×718, H.264 with sound, about 1.9 MB). */
const SRC = '/assets/video/tsign-intro.mp4'
/** Its "signed ✓" frame, shown until it plays and to visitors who prefer reduced motion. */
const POSTER = '/assets/video/tsign-intro-poster.webp'

const control =
  'flex size-10 items-center justify-center rounded-full border border-white/70 bg-white/75 text-navy shadow-card backdrop-blur-md transition-colors hover:bg-white'

/** Enough intersection steps to notice the moment the whole video comes into view. */
const THRESHOLDS = Array.from({ length: 51 }, (_, i) => i / 50)
/** The sticky header's height: video tucked behind it doesn't count as on screen. */
const HEADER = 72

/**
 * Who is in charge of playback: `auto` plays the film only while it's fully in view; `manual`
 * (the visitor pressed play or turned the sound on) keeps playing until it's mostly scrolled
 * away; `paused` (the visitor paused, or prefers reduced motion) waits for the play button.
 */
type Mode = 'auto' | 'manual' | 'paused'

/**
 * The intro film in a frosted frame. It plays muted on a loop (browsers only autoplay muted
 * video), and only once the whole frame is on screen, so it never starts half-hidden below the
 * fold. Pause and sound buttons are always there; the loop runs longer than 5 seconds, so a pause
 * control is required. With reduced motion it waits on the poster until the visitor presses play.
 */
export function BrandVideo({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const mode = useRef<Mode>('auto')

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) mode.current = 'paused'

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Fully in view: the whole frame, or as much as fits on a screen shorter than it.
        const fullHeight = Math.min(entry.boundingClientRect.height, window.innerHeight - HEADER)
        const fullyVisible = entry.isIntersecting && entry.intersectionRect.height >= fullHeight - 2
        if (fullyVisible) {
          // Autoplay can still be refused (e.g. data saver): the play button stays available.
          if (mode.current !== 'paused') video.play().catch(() => undefined)
        } else if (mode.current === 'auto' || entry.intersectionRatio < 0.25) {
          video.pause()
        }
      },
      { threshold: THRESHOLDS, rootMargin: `-${HEADER}px 0px 0px 0px` },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  const togglePlay = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) {
      mode.current = 'manual'
      void video.play().catch(() => undefined)
    } else {
      mode.current = 'paused'
      video.pause()
    }
  }

  const toggleSound = () => {
    const video = ref.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
    // Turning the sound on is a request to hear it, so start playing too.
    if (!video.muted) {
      mode.current = 'manual'
      if (video.paused) void video.play().catch(() => undefined)
    }
  }

  return (
    <div className={cn('card-glass relative mx-auto w-full max-w-5xl p-2 sm:p-3', className)}>
      <div className="relative overflow-hidden rounded-[14px] bg-primary-50">
        <video
          ref={ref}
          className="block aspect-[1280/718] w-full object-cover"
          poster={POSTER}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          aria-label="T sign intro: one mascot struggles with a giant pen while the other signs in seconds with T sign."
        >
          <source src={SRC} type="video/mp4" />
        </video>
        <div className="absolute right-3 bottom-3 flex gap-2 sm:right-4 sm:bottom-4">
          <button
            type="button"
            onClick={toggleSound}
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
            onClick={togglePlay}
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
