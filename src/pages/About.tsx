import { ArrowRight } from 'lucide-react'

import { about, team } from '../content'
import { Button } from '../components/Button'
import { Container, Section } from '../components/Container'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { Cta } from '../sections/Cta'
import { cx } from '../lib/cx'

export function About() {
  return (
    <>
      <section className="relative isolate overflow-hidden pt-28 pb-14 sm:pt-32 lg:pt-36">
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_75%_0%,rgba(124,92,255,0.22),transparent_65%)]" />
          <div className="grid-lines absolute inset-0 opacity-30" />
        </div>

        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <Reveal>
                <p className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.28em] text-accent-2 uppercase">
                  <span className="h-px w-6 bg-gradient-to-r from-accent to-transparent" />
                  About us
                </p>
              </Reveal>
              <Reveal delay={70}>
                <h1 className="mt-4 font-display text-[clamp(1.85rem,5.4vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-fg">
                  MORE THAN JUST A SERVER. <span className="text-gradient">IT’S A COMMUNITY.</span>
                </h1>
              </Reveal>
              <Reveal delay={130}>
                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">{about.intro}</p>
              </Reveal>
              <Reveal delay={190}>
                <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                  <Button href="/#connect" size="lg" className="uppercase tracking-[0.08em]">
                    Join the server
                    <ArrowRight />
                  </Button>
                  <Button href="/#skin" size="lg" variant="secondary" className="uppercase tracking-[0.08em]">
                    Create your skin
                  </Button>
                </div>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <figure className="relative overflow-hidden rounded-card border border-line-strong">
                <img
                  src="/images/about.jpg"
                  alt="A blocky Minecraft-style village at sunset with lit windows and market stalls"
                  className="aspect-[3/2] w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
                <div
                  className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(6,5,11,0.85))]"
                  aria-hidden="true"
                />
                <figcaption className="absolute inset-x-0 bottom-0 px-4 py-3.5">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-iris uppercase">Where it starts</p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    A world built for exploring, trading and staying a while.
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </Container>
      </section>

      <Section className="pt-6 sm:pt-8">
        <Container>
          <SectionHeading
            eyebrow="Inside Dopamine"
            title={
              <>
                What makes the world <span className="text-gradient">worth logging into</span>
              </>
            }
            description="Seven things we care about more than adding another plugin."
          />

          <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {about.sections.map((section, index) => (
              <Reveal
                key={section.title}
                delay={(index % 2) * 70}
                className={cx('h-full', index === about.sections.length - 1 && 'sm:col-span-2')}
              >
                <article
                  className={cx(
                    'group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface/70 p-5 transition-colors duration-300 hover:border-line-strong hover:bg-surface-2/70 sm:p-6',
                    index === about.sections.length - 1 && 'sm:flex-row sm:items-center sm:gap-6',
                  )}
                >
                  <div
                    className={cx(
                      'pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-accent/15 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100',
                    )}
                    aria-hidden="true"
                  />
                  <div className={cx(index === about.sections.length - 1 && 'sm:flex-1')}>
                    <div className="relative flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-[10px] border border-line bg-[linear-gradient(140deg,rgba(124,92,255,0.32),rgba(56,214,255,0.08))] text-iris">
                        <Icon name={section.icon} className="size-[18px]" />
                      </span>
                      <h3 className="font-display text-[16.5px] font-bold text-fg">{section.title}</h3>
                    </div>
                    <p className="relative mt-3 text-[13.5px] leading-relaxed text-muted">{section.body}</p>
                  </div>

                  {index === about.sections.length - 1 ? (
                    <div className="mt-4 sm:mt-0 sm:w-56 sm:shrink-0">
                      <Button href="/#support" size="sm" variant="secondary" className="w-full uppercase tracking-[0.08em]">
                        Contact support
                        <ArrowRight />
                      </Button>
                    </div>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-line bg-[linear-gradient(180deg,transparent,rgba(124,92,255,0.06),transparent)]">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Our administration team"
                title="Looked after by people, not just plugins"
                description="Dopamine SMP is run by an attentive staff team of owners, administrators, moderators and a dedicated support crew. They keep the world running, handle reports fairly and answer players directly."
              />
              <p className="mt-4 max-w-xl text-[12.5px] leading-relaxed text-faint">{team.note}</p>
              <Button href="/#team" size="md" variant="secondary" className="mt-6 uppercase tracking-[0.08em]">
                Meet the team
                <ArrowRight />
              </Button>
            </div>

            <Reveal delay={100}>
              <div className="grid grid-cols-2 gap-2.5">
                {team.members.map((member, index) => (
                  <div
                    key={member.id}
                    className={cx(
                      'rounded-card-sm border border-line bg-surface/70 p-4 transition-colors hover:border-accent/40 hover:bg-surface-2/70',
                      index === team.members.length - 1 && 'col-span-2',
                    )}
                  >
                    <Icon name={member.roleIcon} className="size-4 text-accent-2" />
                    <p className="mt-2.5 font-display text-[13px] font-bold text-fg">{member.role}</p>
                    <a
                      href={member.discordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-[9.5px] tracking-[0.14em] text-faint uppercase transition-colors hover:text-accent-2"
                    >
                      Discord profile
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      <Cta />
    </>
  )
}
