import type { ReactNode } from 'react'

import { cx } from '../lib/cx'
import { Reveal } from './Reveal'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  id,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  id?: string
  className?: string
}) {
  return (
    <div
      className={cx(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      {eyebrow ? (
        <Reveal>
          <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-accent-2 uppercase">
            {align === 'center' ? null : <span className="h-[1px] w-6 bg-gradient-to-r from-accent to-transparent" />}
            {eyebrow}
          </p>
        </Reveal>
      ) : null}
      <Reveal delay={60}>
        <h2
          id={id}
          className="font-display text-[clamp(1.75rem,4.4vw,2.9rem)] leading-[1.08] font-extrabold text-fg"
        >
          {title}
        </h2>
      </Reveal>
      {description ? (
        <Reveal delay={120}>
          <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">{description}</p>
        </Reveal>
      ) : null}
    </div>
  )
}
