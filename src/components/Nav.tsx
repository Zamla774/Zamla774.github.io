import { ArrowRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { navLinks, server } from '../content'
import { cx } from '../lib/cx'
import { go } from '../lib/router'
import { Button } from './Button'
import { CopyButton } from './CopyField'
import { Logo } from './Logo'

export function Nav({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [path])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const isActive = (href: string) => (href === '/about' ? path === '/about' : href === '/' && path === '/')

  return (
    <>
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300',
          scrolled || open
            ? 'glass border-b border-line shadow-[0_18px_50px_-30px_rgba(0,0,0,1)]'
            : 'border-b border-transparent',
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-3 px-5 sm:h-[72px] sm:px-7 lg:px-8">
        <Logo onNavigate={() => setOpen(false)} />

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault()
                go(link.href)
              }}
              className={cx(
                'relative rounded-control px-3 py-2 text-[13px] font-medium transition-colors duration-200',
                isActive(link.href) ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              {link.label}
              <span
                className={cx(
                  'absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-accent via-accent-2 to-accent-3 transition-opacity duration-200',
                  isActive(link.href) ? 'opacity-100' : 'opacity-0',
                )}
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button href="/#connect" size="sm" className="hidden uppercase tracking-[0.1em] sm:inline-flex">
            Join now
            <ArrowRight />
          </Button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            className="grid size-10 place-items-center rounded-control border border-line bg-white/[0.04] text-fg transition-colors hover:bg-white/[0.09] lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise become the
          containing block for this fixed panel and collapse it. */}
      {open ? (
        <div
          id="mobile-nav"
          className="animate-page-in fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-line bg-[#07060e]/98 px-5 pt-5 pb-8 backdrop-blur-xl sm:top-[72px] sm:px-7 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {navLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault()
                  setOpen(false)
                  go(link.href)
                }}
                style={{ animationDelay: `${index * 35}ms` }}
                className={cx(
                  'animate-page-in flex items-center justify-between border-b border-line/70 py-4 font-display text-[17px] font-semibold transition-colors',
                  isActive(link.href) ? 'text-accent-2' : 'text-fg',
                )}
              >
                {link.label}
                <ArrowRight className="size-4 text-faint" aria-hidden="true" />
              </a>
            ))}
          </nav>

          <Button
            href="/#connect"
            size="lg"
            className="mt-6 w-full uppercase tracking-[0.1em]"
            onClick={() => setOpen(false)}
          >
            Join now
            <ArrowRight />
          </Button>

          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between gap-3 rounded-control border border-line bg-white/[0.03] px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.22em] text-faint uppercase">Java</p>
                <p className="truncate font-mono text-[12px] text-fg">{server.java.address}</p>
              </div>
              <CopyButton value={server.java.address} label="Java server address" compact />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-control border border-line bg-white/[0.03] px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.22em] text-faint uppercase">Bedrock</p>
                <p className="truncate font-mono text-[12px] text-fg">
                  {server.bedrock.host} · {server.bedrock.port}
                </p>
              </div>
              <CopyButton value={server.bedrock.host} label="Bedrock server address" compact />
            </div>
            </div>
          </div>
      ) : null}
    </>
  )
}
