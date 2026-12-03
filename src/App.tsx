import { useEffect } from 'react'

import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { Toaster } from './components/Toaster'
import { usePath } from './lib/router'
import { About } from './pages/About'
import { Home } from './pages/Home'

const META = {
  home: {
    title: 'DOPAMINE SMP — Minecraft Survival Server for Java & Bedrock',
    description:
      'Dopamine SMP is a Minecraft community built around adventure, creativity, survival and friendship. Join on Java or Bedrock, explore a custom spawn, trade in a player-driven economy and design your own skin.',
  },
  about: {
    title: 'About Us — DOPAMINE SMP',
    description:
      'More than just a server. Dopamine SMP is a Minecraft community built around adventure, creativity, survival and friendship, with an attentive administration and support team.',
  },
} as const

export function App() {
  const path = usePath()
  const page = path === '/about' ? 'about' : 'home'

  useEffect(() => {
    const meta = META[page]
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description)
  }, [page])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-control focus:border focus:border-line-strong focus:bg-surface-2 focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-fg"
      >
        Skip to content
      </a>

      <Nav path={path} />

      <main id="main" key={page} className="animate-page-in">
        {page === 'about' ? <About /> : <Home />}
      </main>

      <Footer />
      <Toaster />
    </>
  )
}
