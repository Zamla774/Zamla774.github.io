import { useSyncExternalStore } from 'react'

// A deliberately tiny client-side router: two pages, anchor links, no dependency.

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}

function getSnapshot() {
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, getSnapshot, () => '/')
}

function scrollToHash(hash: string, afterPaint: boolean) {
  const run = () => {
    if (!hash || hash === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const target = document.querySelector(hash)
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  if (afterPaint) window.setTimeout(run, 70)
  else window.requestAnimationFrame(run)
}

/** Navigate to an in-site href such as "/about" or "/#features". */
export function go(href: string) {
  const url = new URL(href, window.location.href)
  const path = url.pathname.replace(/\/+$/, '') || '/'

  if (path !== getSnapshot()) {
    window.history.pushState({}, '', path + url.hash)
    emit()
    scrollToHash(url.hash, true)
    return
  }

  if (url.hash) {
    window.history.replaceState({}, '', path + url.hash)
    scrollToHash(url.hash, false)
    return
  }

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function isInternalHref(href: string) {
  return href.startsWith('/') || href.startsWith('#')
}
