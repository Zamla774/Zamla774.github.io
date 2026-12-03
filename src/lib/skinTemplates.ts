/*
  The skin collection shipped with the site.

  Every preset is a real 64×64 Minecraft texture stored in /public/skins, so it
  is Java- and Bedrock-compatible and fully editable: choosing a preset draws
  the texture into the editor canvas, where it can be painted, previewed in 3D,
  saved in the browser and downloaded as a PNG. Uploaded skins sit alongside
  these presets; the presets are only a starting point, never a restriction.
*/

import type { Model } from './skin'

export type SkinCategory = 'PvP' | 'Anime' | 'Dark' | 'Fantasy' | 'Medieval'

export type SkinTemplate = {
  id: string
  name: string
  model: Model
  category: SkinCategory
  /** Texture under /public/skins. */
  src: string
  /** Accent colour used for small UI hints. */
  swatch: string
}

export const TEMPLATES: SkinTemplate[] = [
  {
    id: 'camo-reaper',
    name: 'Camo Reaper',
    model: 'classic',
    category: 'PvP',
    src: '/skins/camo-reaper.png',
    swatch: '#4a5a34',
  },
  {
    id: 'sakura-idol',
    name: 'Sakura Idol',
    model: 'classic',
    category: 'Anime',
    src: '/skins/sakura-idol.png',
    swatch: '#f472b6',
  },
  {
    id: 'crimson-rogue',
    name: 'Crimson Rogue',
    model: 'classic',
    category: 'PvP',
    src: '/skins/crimson-rogue.png',
    swatch: '#b91c1c',
  },
  {
    id: 'split-venom',
    name: 'Split Venom',
    model: 'classic',
    category: 'PvP',
    src: '/skins/split-venom.png',
    swatch: '#2563eb',
  },
  {
    id: 'onyx-demon',
    name: 'Onyx Demon',
    model: 'classic',
    category: 'Dark',
    src: '/skins/onyx-demon.png',
    swatch: '#e5e7eb',
  },
  {
    id: 'neon-ember',
    name: 'Neon Ember',
    model: 'classic',
    category: 'PvP',
    src: '/skins/neon-ember.png',
    swatch: '#22d3ee',
  },
  {
    id: 'runebound-mage',
    name: 'Runebound Mage',
    model: 'classic',
    category: 'Medieval',
    src: '/skins/runebound-mage.png',
    swatch: '#2dd4bf',
  },
  {
    id: 'abyss-warden',
    name: 'Abyss Warden',
    model: 'classic',
    category: 'Dark',
    src: '/skins/abyss-warden.png',
    swatch: '#1e40af',
  },
]

const imageCache = new Map<string, Promise<HTMLImageElement>>()

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src)
  if (cached) return cached
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
  imageCache.set(src, promise)
  return promise
}

/** Draw a preset texture into the 64×64 working canvas, nearest-neighbour. */
export async function drawTemplate(ctx: CanvasRenderingContext2D, template: SkinTemplate) {
  const image = await loadImage(template.src)
  const { width, height } = ctx.canvas
  ctx.clearRect(0, 0, width, height)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(image, 0, 0, width, height)
}

/** Warm the browser cache so switching presets feels instant. */
export function prefetchTemplates() {
  for (const template of TEMPLATES) void loadImage(template.src).catch(() => undefined)
}
