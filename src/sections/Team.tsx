import { ArrowUpRight } from 'lucide-react'

import { team, type TeamMember } from '../content'
import { Container, Section } from '../components/Container'
import { DiscordIcon } from '../components/DiscordIcon'
import { Icon } from '../components/Icon'
import { MinecraftHead } from '../components/MinecraftHead'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { cx } from '../lib/cx'
import { toast } from '../lib/toast'

const discordButton =
  'group/discord inline-flex h-10 items-center justify-center gap-2 rounded-control border border-[#5865F2]/35 bg-[#5865F2]/12 px-3.5 text-[12px] font-semibold text-fg transition-[background-color,border-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-[#5865F2]/70 hover:bg-[#5865F2]/20 hover:shadow-[0_14px_34px_-18px_rgba(88,101,242,0.95)]'

function DiscordProfileButton({
  member,
  label = 'Discord profile',
  className,
}: {
  member: TeamMember
  label?: string
  className?: string
}) {
  return (
    <a
      href={member.discordUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${member.role} Discord profile in a new tab`}
      className={cx(discordButton, className)}
    >
      <DiscordIcon className="size-4 text-[#9aa6ff]" />
      <span className="truncate">{label}</span>
      <ArrowUpRight className="size-3.5 shrink-0 text-faint transition-transform duration-200 group-hover/discord:translate-x-0.5" />
    </a>
  )
}

function TeamAvatar({ member, large = false }: { member: TeamMember; large?: boolean }) {
  return (
    <div
      className={cx(
        'relative shrink-0 rounded-2xl bg-[linear-gradient(140deg,rgba(168,85,247,0.85),rgba(124,92,255,0.35)_45%,rgba(56,214,255,0.55))] p-px shadow-[0_0_30px_-10px_rgba(168,85,247,0.8)] transition-transform duration-300 group-hover:-translate-y-0.5',
        large ? 'size-[94px]' : 'size-[68px]',
      )}
    >
      <div
        className={cx(
          'relative size-full overflow-hidden bg-[linear-gradient(160deg,#1c1440,#0c0918)]',
          large ? 'rounded-[19px]' : 'rounded-[15px]',
        )}
      >
        <MinecraftHead {...member.avatar} className="size-full" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent"
        />
      </div>
      <span
        aria-hidden="true"
        className={cx(
          'absolute grid place-items-center rounded-full border border-[#0b0914] bg-[linear-gradient(135deg,#7c5cff,#a855f7)] text-white shadow-[0_0_16px_-2px_rgba(168,85,247,0.9)]',
          large ? '-right-1.5 -bottom-1.5 size-8' : '-right-1 -bottom-1 size-7',
        )}
      >
        <Icon name={member.roleIcon} className={large ? 'size-4' : 'size-3.5'} />
      </span>
    </div>
  )
}

function RoleChip({ member, className }: { member: TeamMember; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-[3px] text-[9px] font-semibold tracking-[0.2em] text-accent-2 uppercase',
        className,
      )}
    >
      <span aria-hidden="true" className="size-1 rounded-full bg-accent-2" />
      {member.role}
    </span>
  )
}

/** The owner gets a full-width, lit card so leadership reads at a glance. */
function OwnerCard({ member }: { member: TeamMember }) {
  return (
    <Reveal className="h-full">
      <article className="group relative h-full overflow-hidden rounded-card bg-[linear-gradient(135deg,rgba(168,85,247,0.6),rgba(124,92,255,0.16)_42%,rgba(56,214,255,0.5))] p-px shadow-[0_40px_100px_-60px_rgba(168,85,247,0.95)]">
        <div className="relative h-full overflow-hidden rounded-[17px] bg-[#0a0716] p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.32),transparent_65%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
          />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            <TeamAvatar member={member} large />
            <div className="min-w-0 flex-1">
              <RoleChip member={member} className="border-accent/45 bg-accent/15 text-iris" />
              <h3 className="mt-2.5 font-display text-[24px] leading-tight font-extrabold text-fg sm:text-[28px]">
                {member.name}
              </h3>
              <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">{member.description}</p>
            </div>
            <div className="sm:w-[218px] sm:shrink-0">
              <DiscordProfileButton member={member} label="Open Discord profile" className="w-full" />
              <p className="mt-2 font-mono text-[9.5px] tracking-[0.16em] text-faint uppercase">Server leadership</p>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface/70 p-5 transition-[transform,border-color,background-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/45 hover:bg-surface-2/80 hover:shadow-[0_30px_70px_-45px_rgba(168,85,247,0.95)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 size-44 rounded-full bg-accent/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative flex items-start gap-4">
        <TeamAvatar member={member} />
        <div className="min-w-0 flex-1 pt-0.5">
          <RoleChip member={member} />
          <h3 className="mt-2 font-display text-[18px] leading-tight font-bold text-fg">{member.name}</h3>
        </div>
      </div>
      <p className="relative mt-3.5 text-[12.5px] leading-relaxed text-muted">{member.description}</p>
      <div className="relative mt-auto pt-4">
        <DiscordProfileButton member={member} className="w-full" />
      </div>
    </article>
  )
}

function GroupLabel({ children }: { children: string }) {
  return (
    <p className="mb-2 flex items-center gap-2 text-[9.5px] font-semibold tracking-[0.24em] text-faint uppercase">
      <span aria-hidden="true" className="h-px w-4 bg-gradient-to-r from-accent/70 to-transparent" />
      {children}
    </p>
  )
}

function DiscordCommunity() {
  const invite = team.discord.inviteUrl.trim()
  const ctaClasses =
    'inline-flex h-12 items-center justify-center gap-2.5 rounded-control bg-[linear-gradient(100deg,#5865F2_0%,#7c5cff_60%,#a855f7_100%)] px-5 text-[12px] font-bold tracking-[0.08em] whitespace-nowrap text-white uppercase shadow-[0_16px_40px_-18px_rgba(91,110,255,0.95)] transition-[filter,transform] duration-200 hover:-translate-y-px hover:brightness-110'

  return (
    <Reveal delay={120} className="mt-4">
      <div className="relative overflow-hidden rounded-card border border-[#5865F2]/30 bg-[linear-gradient(100deg,rgba(88,101,242,0.2),rgba(124,92,255,0.13)_48%,rgba(10,7,22,0.35))] px-5 py-6 sm:px-7 sm:py-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 size-56 rounded-full bg-[radial-gradient(circle,rgba(88,101,242,0.35),transparent_65%)]"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-[9.5px] font-semibold tracking-[0.24em] text-accent-2 uppercase">
              <DiscordIcon className="size-3.5" />
              Community hub
            </p>
            <h3 className="mt-2 font-display text-[20px] leading-tight font-extrabold text-fg sm:text-[23px]">
              {team.discord.title}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{team.discord.description}</p>
          </div>

          <div className="shrink-0 lg:text-right">
            {invite ? (
              <a href={invite} target="_blank" rel="noopener noreferrer" className={ctaClasses}>
                <DiscordIcon className="size-[18px]" />
                Join our Discord community
                <ArrowUpRight className="size-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => toast('The Discord invite link is coming soon — check back shortly.')}
                className={ctaClasses}
              >
                <DiscordIcon className="size-[18px]" />
                Join our Discord community
              </button>
            )}
            <p className="mt-2 font-mono text-[9.5px] tracking-[0.16em] text-faint uppercase">
              {invite ? 'Opens in a new tab' : 'Invite link coming soon'}
            </p>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

export function Team() {
  const owner = team.members.find((member) => member.role === 'Owner') ?? team.members[0]
  const coOwners = team.members.filter((member) => member.role === 'Co-Owner')
  const supporters = team.members.filter((member) => member.role !== 'Owner' && member.role !== 'Co-Owner')

  return (
    <Section
      id="team"
      labelledBy="team-heading"
      className="border-y border-line bg-[linear-gradient(180deg,transparent,rgba(124,92,255,0.055),transparent)]"
    >
      <Container>
        <SectionHeading
          align="center"
          eyebrow={team.eyebrow}
          id="team-heading"
          title={
            <span className="uppercase">
              Meet the team behind <span className="text-gradient">Dopamine</span>
            </span>
          }
          description={team.subtitle}
        />

        <Reveal delay={150}>
          <p className="mx-auto mt-4 max-w-xl text-center text-[11.5px] leading-relaxed text-faint">{team.note}</p>
        </Reveal>

        <div className="mt-10 space-y-5 sm:mt-12">
          {owner ? <OwnerCard member={owner} /> : null}

          {coOwners.length ? (
            <div>
              <GroupLabel>Co-owners</GroupLabel>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {coOwners.map((member, index) => (
                  <Reveal key={member.id} delay={index * 80} className="h-full">
                    <MemberCard member={member} />
                  </Reveal>
                ))}
              </div>
            </div>
          ) : null}

          {supporters.length ? (
            <div>
              <GroupLabel>Associated team &amp; partners</GroupLabel>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {supporters.map((member, index) => (
                  <Reveal key={member.id} delay={index * 80} className="h-full">
                    <MemberCard member={member} />
                  </Reveal>
                ))}
              </div>
            </div>
          ) : null}

          <DiscordCommunity />
        </div>
      </Container>
    </Section>
  )
}
