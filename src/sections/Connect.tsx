import { ArrowRight, Server } from 'lucide-react'
import { useState } from 'react'

import { connectGuide, server } from '../content'
import { Button } from '../components/Button'
import { Container, Section } from '../components/Container'
import { CopyField } from '../components/CopyField'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { cx } from '../lib/cx'

type Edition = 'java' | 'bedrock'

export function Connect() {
  const [edition, setEdition] = useState<Edition>('java')
  const steps = edition === 'java' ? connectGuide.java : connectGuide.bedrock

  return (
    <Section id="connect" className="border-y border-line bg-[linear-gradient(180deg,rgba(124,92,255,0.06),transparent_45%)]">
      <Container>
        <SectionHeading
          eyebrow="Server info"
          title={
            <>
              CONNECT TO <span className="text-gradient">DOPAMINE</span>
            </>
          }
          description="Two editions, one community. Copy the address for your platform and join in under a minute."
        />

        <div className="mt-10 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <Reveal className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface/75 p-5">
              <div
                className="pointer-events-none absolute -top-20 -left-16 size-48 rounded-full bg-accent/18 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.26em] text-faint uppercase">
                    <Server className="size-3.5 text-accent-2" aria-hidden="true" />
                    Java Edition
                  </p>
                  <h3 className="mt-1.5 font-display text-[19px] font-bold text-fg">Desktop Minecraft</h3>
                </div>
              </div>

              <div className="relative mt-4">
                <CopyField label="Java IP" value={server.java.address} />
              </div>

              <p className="relative mt-3 text-[11.5px] leading-relaxed text-faint">
                Paste the whole address, including the port, into Multiplayer → Add Server.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80} className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface/75 p-5">
              <div
                className="pointer-events-none absolute -top-20 -left-16 size-48 rounded-full bg-accent-3/12 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.26em] text-faint uppercase">
                    <Server className="size-3.5 text-accent-3" aria-hidden="true" />
                    Bedrock Edition
                  </p>
                  <h3 className="mt-1.5 font-display text-[19px] font-bold text-fg">Mobile, console &amp; Windows</h3>
                </div>
              </div>

              <div className="relative mt-4 grid grid-cols-1 gap-2">
                <CopyField label="Bedrock IP" value={server.bedrock.host} />
                <CopyField label="Bedrock Port" value={server.bedrock.port} />
              </div>

              <p className="relative mt-3 text-[11.5px] leading-relaxed text-faint">
                Bedrock asks for the address and the port separately — copy each one.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={140} className="mt-3.5">
          <div className="rounded-card border border-line bg-surface/60 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-[15px] font-bold tracking-[0.02em] text-fg">How to join</h3>
              <div
                role="tablist"
                aria-label="Join guide edition"
                className="inline-flex w-full rounded-control border border-line bg-black/35 p-1 sm:w-auto"
              >
                {(['java', 'bedrock'] as Edition[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="tab"
                    id={`tab-${option}`}
                    aria-selected={edition === option}
                    aria-controls="join-steps"
                    onClick={() => setEdition(option)}
                    className={cx(
                      'flex-1 rounded-[7px] px-4 py-2 text-[11.5px] font-semibold tracking-[0.1em] uppercase transition-colors sm:flex-none',
                      edition === option ? 'bg-white/[0.1] text-fg' : 'text-muted hover:text-fg',
                    )}
                  >
                    {option === 'java' ? 'Java' : 'Bedrock'}
                  </button>
                ))}
              </div>
            </div>

            <ol id="join-steps" role="tabpanel" aria-labelledby={`tab-${edition}`} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step} className="relative rounded-card-sm border border-line bg-black/20 p-3.5">
                  <span className="grid size-6 place-items-center rounded-full border border-line bg-accent/15 font-mono text-[11px] text-iris">
                    {index + 1}
                  </span>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted">{step}</p>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-[11px] leading-relaxed text-faint">
                Both editions share the same world through Geyser, so Java and Bedrock players build and trade together.
                Copy the address for your edition above — the port is part of the address and is required.
              </p>
              <Button href="/#support" variant="secondary" size="sm" className="uppercase tracking-[0.1em]">
                Need help?
                <ArrowRight />
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  )
}
