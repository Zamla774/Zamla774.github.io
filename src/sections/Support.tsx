import { ArrowRight, Check, Copy, Mail, MessageSquare, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { support } from '../content'
import { Button } from '../components/Button'
import { Container, Section } from '../components/Container'
import { CopyButton } from '../components/CopyField'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { copyText } from '../lib/clipboard'
import { cx } from '../lib/cx'
import { toast } from '../lib/toast'

const primaryEmail = support.emails[0]
const mailto = `mailto:${primaryEmail}`

function SupportAvatar() {
  return (
    <svg viewBox="0 0 32 32" className="size-full" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <linearGradient id="support-avatar-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2a1c58" />
          <stop offset="55%" stopColor="#1a1236" />
          <stop offset="100%" stopColor="#120e26" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" fill="url(#support-avatar-bg)" />
      {/* soft pixel glow behind the head */}
      <rect x="6" y="6" width="20" height="20" fill="#7c5cff" opacity="0.14" />
      {/* head */}
      <rect x="8" y="8" width="16" height="15" fill="#c9a0ff" />
      <rect x="8" y="8" width="16" height="4" fill="#6d3fd6" />
      <rect x="8" y="8" width="2" height="15" fill="#8b5cf6" />
      <rect x="22" y="8" width="2" height="15" fill="#5b3bb8" />
      {/* eyes */}
      <rect x="11" y="14" width="3" height="3" fill="#171029" />
      <rect x="18" y="14" width="3" height="3" fill="#171029" />
      <rect x="12" y="14" width="1" height="1" fill="#e9dcff" />
      <rect x="19" y="14" width="1" height="1" fill="#e9dcff" />
      {/* mouth */}
      <rect x="13" y="19" width="6" height="1" fill="#7a5aa8" />
      {/* headset */}
      <path d="M5 14a11 11 0 0 1 22 0" fill="none" stroke="#a855f7" strokeWidth="1.6" />
      <rect x="4" y="13" width="3" height="7" rx="1" fill="#a855f7" />
      <rect x="25" y="13" width="3" height="7" rx="1" fill="#a855f7" />
      <rect x="26" y="19" width="2" height="3" fill="#7c5cff" />
    </svg>
  )
}

function SupportDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [edition, setEdition] = useState<'Java' | 'Bedrock'>('Java')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    nameRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const compose = () =>
    `Minecraft name: ${name.trim() || 'not given'}\nEdition: ${edition}\n\n${message.trim() || '(describe the issue)'}`

  const send = (event: FormEvent) => {
    event.preventDefault()
    const subject = encodeURIComponent(`[Dopamine SMP] Support request${name.trim() ? ` — ${name.trim()}` : ''}`)
    window.location.href = `${mailto}?subject=${subject}&body=${encodeURIComponent(compose())}`
    setStatus(`Your email app should open with a message to ${primaryEmail}. Press send there to reach ${support.team}.`)
  }

  const copyMessage = async () => {
    const ok = await copyText(compose())
    toast(ok ? 'Support message copied' : 'Copy failed — please select and copy manually.', ok ? 'success' : 'error')
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-dialog-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-page-in max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-card border border-line-strong bg-[#0c0917] shadow-[0_-20px_80px_-20px_rgba(0,0,0,0.9)] sm:rounded-card"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id="support-dialog-title" className="font-display text-[16px] font-bold text-fg">
              Contact {support.team}
            </h2>
            <div className="mt-1 flex flex-col gap-0.5">
              {support.emails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="inline-block truncate font-mono text-[11.5px] text-accent-2 underline decoration-accent/40 underline-offset-2 transition-colors hover:text-fg"
                >
                  {email}
                </a>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support form"
            className="grid size-8 shrink-0 place-items-center rounded-control border border-line text-muted transition-colors hover:bg-white/10 hover:text-fg"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={send} className="space-y-3.5 p-5">
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] text-faint uppercase">
              Minecraft name
            </span>
            <input
              ref={nameRef}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your in-game name"
              autoComplete="nickname"
              className="h-11 w-full rounded-control border border-line bg-black/35 px-3 text-[13px] text-fg placeholder:text-faint focus:border-accent/60 focus:outline-none"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] text-faint uppercase">Edition</span>
            <div className="grid grid-cols-2 gap-2">
              {(['Java', 'Bedrock'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={edition === option}
                  onClick={() => setEdition(option)}
                  className={cx(
                    'h-10 rounded-control border text-[12px] font-semibold transition-colors',
                    edition === option
                      ? 'border-accent/60 bg-accent/12 text-fg'
                      : 'border-line bg-white/[0.02] text-muted hover:text-fg',
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] text-faint uppercase">
              What happened?
            </span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              rows={4}
              placeholder="Tell us what you were doing and what went wrong. Screenshots help if you can attach one in your email app."
              className="w-full resize-y rounded-control border border-line bg-black/35 px-3 py-2.5 text-[13px] leading-relaxed text-fg placeholder:text-faint focus:border-accent/60 focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-control bg-[linear-gradient(100deg,#7c5cff_0%,#a855f7_58%,#5b8dff_100%)] px-4 text-[12.5px] font-bold text-white shadow-[0_10px_30px_-14px_rgba(124,92,255,0.95)] transition-[filter] hover:brightness-110"
            >
              <Mail className="size-4" aria-hidden="true" />
              Open email app
            </button>
            <button
              type="button"
              onClick={() => void copyMessage()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-control border border-line bg-white/[0.04] px-3 text-[12.5px] font-semibold text-fg transition-colors hover:bg-white/[0.09]"
            >
              <Copy className="size-4" aria-hidden="true" />
              Copy
            </button>
          </div>

          <p role="status" aria-live="polite" className="text-[11px] leading-relaxed text-faint">
            {status || support.responseNote}
          </p>
        </form>
      </div>
    </div>
  )
}

export function Support() {
  const [open, setOpen] = useState(false)

  return (
    <Section id="support">
      <Container>
        <SectionHeading
          eyebrow="Support"
          title={
            <>
              Support that <span className="text-gradient">actually answers</span>
            </>
          }
          description="One support team, one inbox, real replies. Send a message and the details you share go straight to the person who can fix it."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
          {/* Support profile */}
          <Reveal>
            <div className="rounded-card bg-[linear-gradient(140deg,rgba(168,85,247,0.55),rgba(124,92,255,0.12)_45%,rgba(56,214,255,0.45))] p-px shadow-[0_36px_90px_-50px_rgba(124,92,255,0.95)]">
              <div className="relative overflow-hidden rounded-[15px] bg-[#0a0716] p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.32),transparent_65%)]"
                />

                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative shrink-0">
                    <div className="size-[76px] overflow-hidden rounded-2xl border border-accent/40 bg-[#120e26] shadow-[0_0_28px_-6px_rgba(168,85,247,0.75)]">
                      <SupportAvatar />
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full border border-[#0a0716] bg-[linear-gradient(135deg,#7c5cff,#38d6ff)] text-white"
                    >
                      <ShieldCheck className="size-3.5" />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.24em] text-accent-2 uppercase">Support team</p>
                    <h3 className="mt-1 font-display text-[22px] leading-tight font-extrabold text-fg">
                      {support.team}
                    </h3>
                    <p className="mt-1 text-[12px] text-muted">{support.role}</p>
                  </div>
                </div>

                <div className="relative mt-5 rounded-control border border-line bg-black/30 p-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-[7px] border border-line bg-surface-2 text-accent-2">
                      <Mail className="size-4" aria-hidden="true" />
                    </span>
                    <p className="text-[9.5px] font-semibold tracking-[0.18em] text-faint uppercase">Email us</p>
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {support.emails.map((email) => (
                      <li key={email} className="flex items-center gap-2">
                        <a
                          href={`mailto:${email}`}
                          className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-fg underline decoration-accent/40 underline-offset-[3px] transition-colors hover:text-accent-2"
                        >
                          {email}
                        </a>
                        <CopyButton value={email} label={email} compact />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mt-4 flex flex-col gap-2 sm:flex-row">
                  <Button onClick={() => setOpen(true)} className="flex-1 justify-center uppercase tracking-[0.08em]">
                    <MessageSquare />
                    Contact support
                  </Button>
                  <Button
                    href={`${mailto}?subject=${encodeURIComponent('[Dopamine SMP] Support request')}`}
                    variant="secondary"
                    className="flex-1 justify-center uppercase tracking-[0.08em]"
                  >
                    <Mail />
                    Email us
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>

          {/* What we can help with */}
          <Reveal delay={90}>
            <div className="flex h-full flex-col rounded-card border border-line bg-surface/70 p-5 sm:p-6">
              <h3 className="font-display text-[14px] font-bold text-fg">What we can help with</h3>
              <ul className="mt-4 space-y-2.5">
                {support.helpItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent-2" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-auto space-y-3 border-t border-line pt-4">
                <p className="text-[11.5px] leading-relaxed text-faint">{support.responseNote}</p>
                <div className="space-y-1.5">
                  {support.emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="group flex items-center justify-between gap-3 rounded-control border border-line bg-white/[0.02] px-3 py-2.5 transition-colors hover:border-accent/40 hover:bg-white/[0.05]"
                    >
                      <span className="min-w-0">
                        <span className="block text-[9.5px] font-semibold tracking-[0.18em] text-faint uppercase">
                          Message {support.team}
                        </span>
                        <span className="block truncate font-mono text-[12px] text-fg">{email}</span>
                      </span>
                      <ArrowRight
                        className="size-4 shrink-0 text-accent-2 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>

      {open ? <SupportDialog onClose={() => setOpen(false)} /> : null}
    </Section>
  )
}
