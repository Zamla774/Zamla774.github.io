import { ArrowRight } from 'lucide-react'

import { server } from '../content'
import { Button } from '../components/Button'
import { Container, Section } from '../components/Container'
import { CopyButton } from '../components/CopyField'
import { Reveal } from '../components/Reveal'

export function Cta() {
  return (
    <Section className="pb-16 sm:pb-20">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[24px] border border-line-strong">
            <img
              src="/images/spawn.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45"
            />
            <div
              className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(6,5,11,0.96)_0%,rgba(6,5,11,0.78)_48%,rgba(6,5,11,0.35)_100%)]"
              aria-hidden="true"
            />
            <div className="noise absolute inset-0 -z-10" aria-hidden="true" />

            <div className="px-6 py-12 sm:px-10 sm:py-16">
              <p className="font-mono text-[10.5px] tracking-[0.26em] text-accent-2 uppercase">Your next world</p>
              <h2 className="mt-3 max-w-xl font-display text-[clamp(1.7rem,4.6vw,2.7rem)] leading-[1.05] font-extrabold text-fg">
                Ready to spawn in?
              </h2>
              <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-muted sm:text-[15px]">
                Copy an address, open Minecraft and claim your first patch of land. Bring a friend — the world is better
                with one.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Button href="/#connect" size="lg" className="uppercase tracking-[0.08em]">
                  Join the server
                  <ArrowRight />
                </Button>
                <Button href="/#skin" size="lg" variant="secondary" className="uppercase tracking-[0.08em]">
                  Create your skin
                </Button>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-2 sm:max-w-xl sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-control border border-line bg-black/45 px-3 py-2 backdrop-blur">
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-semibold tracking-[0.2em] text-faint uppercase">Java</p>
                    <p className="truncate font-mono text-[11.5px] text-fg">{server.java.address}</p>
                  </div>
                  <CopyButton value={server.java.address} label="Java server address" compact />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-control border border-line bg-black/45 px-3 py-2 backdrop-blur">
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-semibold tracking-[0.2em] text-faint uppercase">Bedrock</p>
                    <p className="truncate font-mono text-[11.5px] text-fg">
                      {server.bedrock.host} · {server.bedrock.port}
                    </p>
                  </div>
                  <CopyButton value={server.bedrock.host} label="Bedrock server address" compact />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  )
}
