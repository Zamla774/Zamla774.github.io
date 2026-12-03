import type { MouseEventHandler, ReactNode } from 'react'

import { cx } from '../lib/cx'
import { go, isInternalHref } from '../lib/router'

type Variant = 'primary' | 'secondary' | 'ghost' | 'coral'
type Size = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[transform,box-shadow,background-color,color,border-color,filter] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0'

const variants: Record<Variant, string> = {
  primary:
    'rounded-control bg-[linear-gradient(100deg,#7c5cff_0%,#a855f7_58%,#5b8dff_100%)] text-white shadow-[0_10px_30px_-12px_rgba(124,92,255,0.95)] hover:brightness-110 hover:shadow-[0_16px_44px_-14px_rgba(168,85,247,1)]',
  secondary:
    'depth rounded-control border border-line bg-white/[0.04] text-fg hover:bg-white/[0.08] hover:[--depth-edge:rgba(173,148,255,0.4)]',
  ghost: 'rounded-control text-muted hover:bg-white/[0.06] hover:text-fg',
  coral:
    'depth rounded-control border border-line bg-surface-2 text-fg hover:bg-raised hover:[--depth-edge:rgba(56,214,255,0.4)]',
}

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[12.5px]',
  md: 'h-11 px-5 text-[13.5px]',
  lg: 'h-[52px] px-6 text-[14px]',
}

export function Button({
  children,
  href,
  variant = 'primary',
  size = 'md',
  className,
  onClick,
}: {
  children: ReactNode
  href?: string
  variant?: Variant
  size?: Size
  className?: string
  onClick?: MouseEventHandler<HTMLElement>
}) {
  const classes = cx(base, variants[variant], sizes[size], className)

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        onClick={(event) => {
          onClick?.(event)
          if (isInternalHref(href) && !event.defaultPrevented) {
            event.preventDefault()
            go(href)
          }
        }}
      >
        {children}
      </a>
    )
  }

  return (
    <button type="button" className={classes} onClick={onClick}>
      {children}
    </button>
  )
}
