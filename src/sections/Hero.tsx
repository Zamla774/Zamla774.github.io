import { ArrowRight, Sparkles } from 'lucide-react'

import { hero, highlights, server } from '../content'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { CopyField } from '../components/CopyField'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20">
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <img
          src="/images/hero-world.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full scale-[1.02] object-cover object-[50%_45%]"
        />
        {/* Readability scrim: strong on the copy side, nearly clear over the world. */}
        <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(6,5,11,0.9)_0%,rgba(6,5,11,0.62)_30%,rgba(6,5,11,0.28)_58%,rgba(6,5,11,0.04)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,5,11,0.6)_0%,rgba(6,5,11,0.3)_34%,rgba(6,5,11,0.08)_62%,rgba(6,5,11,0.5)_88%,#06050b_100%)]" />
        <div className="noise absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent via-bg/60 to-bg" />
      </div>

      <Container>
        <div className="max-w-3xl">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/[0.04] py-1.5 pr-4 pl-2 backdrop-blur">
              <span className="grid size-5 place-items-center rounded-full bg-accent/25">
                <Sparkles className="size-3 text-iris" aria-hidden="true" />
              </span>
              <span className="text-[10.5px] font-semibold tracking-[0.2em] text-iris uppercase">{hero.badge}</span>
            </span>
          </Reveal>

          <Reveal delay={70}>
            <h1 className="mt-6 font-display text-[clamp(1.85rem,6.6vw,4.9rem)] leading-[0.96] font-extrabold tracking-[-0.035em] text-fg">
              <span className="block">{hero.titleTop}</span>
              <span className="text-gradient mt-1 block sm:mt-2">{hero.titleBottom}</span>
            </h1>
          </Reveal>

          <Reveal delay={130}>
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10.5px] tracking-[0.26em] text-accent-2 uppercase">
              <span>{hero.tagline}</span>
            </p>
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#e9e4f7] [text-shadow:0_1px_12px_rgba(6,5,11,0.9)] sm:text-[16.5px]">
              {hero.description}
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <Button href={hero.primary.href} size="lg" className="w-full uppercase tracking-[0.08em] sm:w-auto">
                {hero.primary.label}
                <ArrowRight />
              </Button>
              <Button
                href={hero.secondary.href}
                size="lg"
                variant="secondary"
                className="w-full uppercase tracking-[0.08em] sm:w-auto"
              >
                {hero.secondary.label}
              </Button>
              <Button
                href={hero.tertiary.href}
                size="lg"
                variant="ghost"
                className="w-full uppercase tracking-[0.08em] sm:w-auto"
              >
                {hero.tertiary.label}
                <ArrowRight />
              </Button>
            </div>
          </Reveal>

          <Reveal delay={300} className="mt-8 max-w-2xl">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <CopyField label="Java IP" value={server.java.address} />
              <CopyField label="Bedrock IP" value={server.bedrock.host} />
              <CopyField label="Bedrock Port" value={server.bedrock.port} />
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-12 sm:grid-cols-3">
          {highlights.map((item, index) => (
            <Reveal key={item.title} delay={index * 55}>
              <div className="group flex h-full items-center gap-3 rounded-card-sm border border-line bg-surface/60 px-3 py-3 backdrop-blur-md transition-colors duration-300 hover:border-line-strong hover:bg-surface-2/70">
                <span className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-line bg-[linear-gradient(140deg,rgba(124,92,255,0.3),rgba(56,214,255,0.08))] text-iris transition-colors group-hover:text-white">
                  <Icon name={item.icon} className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-semibold text-fg">{item.title}</span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-faint">{item.note}</span>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
