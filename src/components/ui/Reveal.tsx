'use client'

import React, { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Fades its content up the first time it scrolls into view. "Shown" lives in React state (not a
 * DOM write), so re-renders after a data refresh never reset it and replay the animation.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li'
}) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      // Both tags are HTMLElements; the union confuses ref inference.
      ref={ref as React.RefObject<HTMLDivElement & HTMLLIElement>}
      data-reveal={shown ? 'shown' : ''}
      className={className}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}
