import { Box, Download, Layers, Wand2 } from 'lucide-react'
import { Suspense, lazy } from 'react'

import { Container, Section } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'

// Three.js is only needed once this section is near the viewport threshold, so
// it is split out of the initial bundle.
const SkinStudio = lazy(() =>
  import('../components/SkinStudio').then((module) => ({ default: module.SkinStudio })),
)

const badges = [
  { icon: Layers, label: 'Steve & Alex models' },
  { icon: Wand2, label: 'Pixel-level painting' },
  { icon: Box, label: 'Live 3D preview' },
  { icon: Download, label: 'Export a real 64×64 PNG' },
]

function StudioFallback() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]" aria-busy="true">
      <div className="h-[340px] animate-pulse-soft rounded-card border border-line bg-surface/60 sm:h-[420px] lg:h-[540px]" />
      <div className="h-[380px] animate-pulse-soft rounded-card border border-line bg-surface/60 lg:h-[540px]" />
      <span className="sr-only">Loading the 3D skin editor…</span>
    </div>
  )
}

export function SkinSection() {
  return (
    <Section id="skin" className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(124,92,255,0.16),transparent_70%)]"
        aria-hidden="true"
      />
      <Container className="relative">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Skin customizer"
            title={
              <>
                CREATE YOUR OWN <span className="text-gradient">MINECRAFT SKIN</span>
              </>
            }
            description="A real pixel editor, not a preview image. Paint any single pixel of the 64 × 64 texture with a pencil, fill, eraser and eyedropper, mirror limbs, undo anything, and watch the 3D character update as you paint. Upload a skin you already own or start from the built-in collection, then download a file Minecraft accepts."
          />
          <Reveal delay={140}>
            <ul className="flex flex-wrap gap-1.5">
              {badges.map((badge) => (
                <li
                  key={badge.label}
                  className="flex items-center gap-1.5 rounded-full border border-line bg-white/[0.03] px-2.5 py-1.5 text-[10.5px] font-medium text-muted"
                >
                  <badge.icon className="size-3.5 text-accent-2" aria-hidden="true" />
                  {badge.label}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="mt-8">
          <Suspense fallback={<StudioFallback />}>
            <SkinStudio />
          </Suspense>
        </div>
      </Container>
    </Section>
  )
}
