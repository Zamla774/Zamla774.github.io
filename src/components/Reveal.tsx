import { useEffect, useRef, useState, type ReactNode } from 'react'

import { cx } from '../lib/cx'

/** Fade-and-rise once the block scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  y,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-visible={visible}
      className={cx('reveal', className)}
      style={{ transitionDelay: `${delay}ms`, ...(y !== undefined ? { transform: visible ? undefined : `translateY(${y}px)` } : {}) }}
    >
      {children}
    </div>
  )
}
