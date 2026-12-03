import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { copyText } from '../lib/clipboard'
import { cx } from '../lib/cx'
import { toast } from '../lib/toast'

/** Copy button with a confirm state, plus a toast for screen-reader feedback. */
export function CopyButton({
  value,
  label,
  className,
  compact = false,
}: {
  value: string
  label: string
  className?: string
  compact?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const handleCopy = async () => {
    const ok = await copyText(value)
    if (!ok) {
      toast('Copy failed — select the address and copy it manually.', 'error')
      return
    }
    setCopied(true)
    toast(`${label} copied to clipboard`)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1900)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}: ${value}`}
      className={cx(
        'group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border font-semibold transition-colors duration-200',
        copied
          ? 'border-emerald-400/40 bg-emerald-400/12 text-emerald-300'
          : 'border-line bg-white/[0.05] text-muted hover:border-line-strong hover:bg-white/[0.1] hover:text-fg',
        compact ? 'size-8' : 'h-9 px-3 text-[11px] tracking-[0.12em] uppercase',
        className,
      )}
    >
      {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      {compact ? null : <span>{copied ? 'Copied' : 'Copy'}</span>}
    </button>
  )
}

/** Labelled address row with its own copy button. */
export function CopyField({
  label,
  value,
  display,
  hint,
}: {
  label: string
  value: string
  display?: string
  hint?: string
}) {
  return (
    <div className="relative rounded-card-sm border border-line bg-black/25 px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold tracking-[0.24em] text-faint uppercase">{label}</span>
        {hint ? <span className="text-[10px] text-faint">{hint}</span> : null}
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate font-mono text-[13px] leading-6 text-fg sm:text-sm" title={value}>
          {display ?? value}
        </code>
        <CopyButton value={value} label={label} compact />
      </div>
    </div>
  )
}
