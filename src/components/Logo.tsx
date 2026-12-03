import { useId } from 'react'

import { go } from '../lib/router'
import { cx } from '../lib/cx'

export function Logo({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const id = useId().replace(/:/g, '')
  return (
    <a
      href="/"
      onClick={(event) => {
        event.preventDefault()
        onNavigate?.()
        go('/')
      }}
      aria-label="Dopamine SMP — home"
      className={cx('group flex items-center gap-2.5 outline-offset-4', className)}
    >
      <span className="relative grid size-10 shrink-0 place-items-center rounded-[11px] border border-white/10 bg-[#0d0a18] shadow-[0_6px_20px_-8px_rgba(124,92,255,0.9)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#d8c8ff" />
              <stop offset="1" stopColor="#8b6bff" />
            </linearGradient>
            <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#38d6ff" />
              <stop offset="1" stopColor="#2b64d8" />
            </linearGradient>
          </defs>
          <path d="M16 3 L28.5 9.6 L16 16.2 L3.5 9.6 Z" fill={`url(#${id}-top)`} />
          <path d="M3.5 9.6 L16 16.2 L16 29 L3.5 22.4 Z" fill="#6b47e6" />
          <path d="M28.5 9.6 L28.5 22.4 L16 29 L16 16.2 Z" fill={`url(#${id}-side)`} />
        </svg>
      </span>
      <span className="flex flex-col justify-center leading-none">
        <span className="font-display text-[15px] font-extrabold tracking-[0.14em] text-fg">DOPAMINE</span>
        <span className="mt-[3px] flex items-center gap-1.5">
          <span className="h-[1px] w-3 bg-gradient-to-r from-accent to-accent-3" />
          <span className="text-[9px] font-semibold tracking-[0.36em] text-accent-2">SMP</span>
        </span>
      </span>
    </a>
  )
}
