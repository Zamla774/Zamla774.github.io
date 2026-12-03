import { Connect } from '../sections/Connect'
import { Cta } from '../sections/Cta'
import { Features } from '../sections/Features'
import { Hero } from '../sections/Hero'
import { SkinSection } from '../sections/SkinSection'
import { Support } from '../sections/Support'
import { Team } from '../sections/Team'

export function Home() {
  return (
    <>
      <Hero />
      <Features />
      <Connect />
      <SkinSection />
      <Team />
      <Support />
      <Cta />
    </>
  )
}
