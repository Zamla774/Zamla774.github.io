import { ArrowRight } from 'lucide-react'

import { brand, footer, navLinks, server, support } from '../content'
import { go } from '../lib/router'
import { Button } from './Button'
import { Container } from './Container'
import { CopyButton } from './CopyField'
import { Logo } from './Logo'

function AddressLine({ label, value, display }: { label: string; value: string; display?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-faint uppercase">{label}</p>
        <p className="truncate font-mono text-[12px] text-muted">{display ?? value}</p>
      </div>
      <CopyButton value={value} label={label} compact className="ml-auto" />
    </div>
  )
}

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-8 overflow-hidden border-t border-line bg-[#07060d]">
      <div
        className="pointer-events-none absolute inset-x-0 -top-32 h-64 bg-[radial-gradient(50%_100%_at_50%_100%,rgba(124,92,255,0.18),transparent_70%)]"
        aria-hidden="true"
      />
      <Container className="relative py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] md:gap-8">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-[13px] leading-relaxed text-muted">{footer.description}</p>
            <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-accent-2 uppercase">{brand.tagline}</p>
            <Button href="/#connect" size="sm" variant="secondary" className="mt-5 uppercase tracking-[0.1em]">
              Join the server
              <ArrowRight />
            </Button>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-[10px] font-semibold tracking-[0.24em] text-faint uppercase">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault()
                      go(link.href)
                    }}
                    className="text-[13px] text-muted transition-colors hover:text-fg"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[10px] font-semibold tracking-[0.24em] text-faint uppercase">Connect</h2>
            <div className="mt-4 space-y-4">
              <AddressLine label="Java edition" value={server.java.address} />
              <AddressLine label="Bedrock edition" value={server.bedrock.host} />
              <AddressLine label="Bedrock port" value={server.bedrock.port} />
            </div>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold tracking-[0.24em] text-faint uppercase">Support</h2>
            <ul className="mt-4 space-y-2.5 text-[13px] text-muted">
              <li>
                <a
                  href="/#support"
                  onClick={(event) => {
                    event.preventDefault()
                    go('/#support')
                  }}
                  className="transition-colors hover:text-fg"
                >
                  Contact support
                </a>
              </li>
              <li>
                <a
                  href="/#team"
                  onClick={(event) => {
                    event.preventDefault()
                    go('/#team')
                  }}
                  className="transition-colors hover:text-fg"
                >
                  Meet the team
                </a>
              </li>
              <li>
                <a
                  href="/#connect"
                  onClick={(event) => {
                    event.preventDefault()
                    go('/#connect')
                  }}
                  className="transition-colors hover:text-fg"
                >
                  How to join
                </a>
              </li>
              {support.emails.map((email) => (
                <li key={email} className="flex items-center gap-2">
                  <a href={`mailto:${email}`} className="truncate transition-colors hover:text-fg">
                    {email}
                  </a>
                  <CopyButton value={email} label={`Email ${email}`} compact className="ml-auto" />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 rule-fade" aria-hidden="true" />

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <p className="text-[11.5px] text-faint">
            © {year} {brand.name}. All rights reserved.
          </p>
          <p className="max-w-2xl text-[11.5px] leading-relaxed text-faint md:text-right">{footer.disclaimer}</p>
        </div>
      </Container>
    </footer>
  )
}
