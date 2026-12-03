import { features } from '../content'
import { Container, Section } from '../components/Container'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'

export function Features() {
  return (
    <Section id="features">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Features"
            title={
              <>
                Everything a survival world <span className="text-gradient">should be</span>
              </>
            }
            description="The details you notice in your first hour, and the ones that keep you coming back in your hundredth."
          />
          <Reveal delay={120}>
            <p className="max-w-xs text-[12px] leading-relaxed text-faint lg:text-right">
              Built by players, for players — and looked after by a staff team that is actually present.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 60} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface/70 p-5 transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-line-strong hover:bg-surface-2/80">
                <div
                  className="pointer-events-none absolute -top-16 -right-14 size-40 rounded-full bg-accent/18 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden="true"
                />
                <div className="relative flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-[11px] border border-line bg-[linear-gradient(140deg,rgba(124,92,255,0.32),rgba(56,214,255,0.08))] text-iris">
                    <Icon name={feature.icon} className="size-5" />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-faint">0{index + 1}</span>
                </div>
                <h3 className="relative mt-4 font-display text-[17px] font-bold text-fg">{feature.title}</h3>
                <p className="relative mt-1.5 text-[13.5px] leading-relaxed text-muted">{feature.description}</p>
                <p className="relative mt-2 text-[12px] leading-relaxed text-faint">{feature.detail}</p>
                <span
                  className="relative mt-5 h-px w-full bg-gradient-to-r from-line-strong to-transparent opacity-60 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}
