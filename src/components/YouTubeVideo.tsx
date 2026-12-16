'use client'

import { useEffect, useRef, useState } from 'react'

import { VideoFrame } from '@/components/VideoFrame'

/** The parts of YouTube's IFrame Player API used here. */
type Player = {
  playVideo(): void
  pauseVideo(): void
  mute(): void
  unMute(): void
  destroy(): void
}
type YouTubeApi = {
  Player: new (
    element: HTMLElement,
    options: {
      host: string
      videoId: string
      width: string
      height: string
      playerVars: Record<string, string | number>
      events: {
        onReady: () => void
        onStateChange: (event: { data: number }) => void
        onError: () => void
        onAutoplayBlocked: () => void
      }
    },
  ) => Player
}
declare global {
  interface Window {
    YT?: Partial<YouTubeApi>
    onYouTubeIframeAPIReady?: () => void
  }
}

const ENDED = 0
const PLAYING = 1
const PAUSED = 2

let api: Promise<YouTubeApi> | undefined

/** Loads YouTube's player script once per page; a failed load can be tried again. */
function loadApi() {
  api ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT as YouTubeApi)
    window.onYouTubeIframeAPIReady = () => resolve(window.YT as YouTubeApi)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = undefined
      script.remove()
      reject(new Error('YouTube player failed to load'))
    }
    document.head.append(script)
  })
  return api
}

/** The video id in a watch, youtu.be, embed, shorts or live link. */
function youTubeId(url: string) {
  return url.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^#]*&)?v=))([\w-]{11})/,
  )?.[1]
}

type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error'

/**
 * A YouTube video in the home page video's frame, with the same sound and play buttons. It plays
 * once, with sound, when the visitor clicks it or presses play; nothing loads from YouTube before
 * that. The poster covers the player before it starts and after it ends.
 */
export function YouTubeVideo({
  url,
  title,
  poster,
  className,
}: {
  /** Any YouTube link to the video. */
  url: string
  title: string
  /** A 16:9 image in /public. */
  poster: string
  className?: string
}) {
  const id = youTubeId(url)
  const host = useRef<HTMLDivElement>(null)
  /** Set once the player is ready for commands. */
  const player = useRef<Player | null>(null)
  const mounted = useRef(false)
  const mutedRef = useRef(false)
  const [status, setStatus] = useState<Status>('idle')
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      player.current?.destroy()
      player.current = null
    }
  }, [])

  if (!id) return null

  const applyMuted = (next: boolean) => {
    mutedRef.current = next
    setMuted(next)
    if (next) player.current?.mute()
    else player.current?.unMute()
  }

  const start = async () => {
    setStatus('loading')
    try {
      const YT = await loadApi()
      if (!mounted.current || !host.current) return
      // The API replaces the element it's given with an iframe, so give it one React doesn't own.
      const target = document.createElement('div')
      host.current.replaceChildren(target)
      const instance = new YT.Player(target, {
        host: 'https://www.youtube-nocookie.com',
        videoId: id,
        width: '100%',
        height: '100%',
        playerVars: { controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            if (!mounted.current) return
            player.current = instance
            const iframe = host.current?.querySelector('iframe')
            if (iframe) {
              iframe.title = title
              iframe.tabIndex = -1 // our own buttons control it
            }
            if (mutedRef.current) instance.mute()
            instance.playVideo()
          },
          onStateChange: ({ data }) => {
            if (data === PLAYING) setStatus('playing')
            else if (data === PAUSED) setStatus('paused')
            else if (data === ENDED) setStatus('ended')
          },
          // Some browsers (notably on iOS) only allow a muted start.
          onAutoplayBlocked: () => {
            applyMuted(true)
            instance.playVideo()
          },
          onError: () => setStatus('error'),
        },
      })
    } catch {
      if (mounted.current) setStatus('error')
    }
  }

  const togglePlay = () => {
    if (status === 'loading') return
    if (status === 'error')
      window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener')
    else if (!player.current) void start()
    else if (status === 'playing') player.current.pauseVideo()
    else player.current.playVideo()
  }

  return (
    <VideoFrame
      playing={status === 'playing'}
      muted={muted}
      onTogglePlay={togglePlay}
      onToggleSound={() => applyMuted(!muted)}
      className={className}
    >
      <div className="relative aspect-video w-full">
        <div ref={host} className="absolute inset-0" />
        {/* Keeps the pointer off YouTube's player. Keyboard users have the play button. */}
        <div className="absolute inset-0 cursor-pointer" onClick={togglePlay} aria-hidden>
          {status !== 'playing' && status !== 'paused' && (
            // eslint-disable-next-line @next/next/no-img-element -- a plain poster, like <video poster>
            <img src={poster} alt="" loading="lazy" className="size-full object-cover" />
          )}
        </div>
        {status === 'error' && (
          <p
            role="alert"
            className="absolute inset-x-3 top-3 rounded-xl bg-white/90 px-4 py-3 text-sm text-navy shadow-card"
          >
            This video can’t be played here.{' '}
            <a
              href={`https://www.youtube.com/watch?v=${id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              Watch on YouTube
            </a>
          </p>
        )}
      </div>
    </VideoFrame>
  )
}
