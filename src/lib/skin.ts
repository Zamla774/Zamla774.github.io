/*
  Minecraft skin engine.

  A skin is a 64x64 PNG. Each body part is an "unwrapped box" of six faces laid
  out on that texture; the layout below follows the standard Java/Bedrock
  64x64 format, including the narrower 3px arms of the slim ("Alex") model.
*/

export const SKIN_SIZE = 64

export type Model = 'classic' | 'slim'
export type PartId = 'head' | 'body' | 'rightArm' | 'leftArm' | 'rightLeg' | 'leftLeg'
export type Layer = 'base' | 'outer'
export type Face = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'
export type Rect = { x: number; y: number; w: number; h: number }

export const PART_IDS: PartId[] = ['head', 'body', 'rightArm', 'leftArm', 'rightLeg', 'leftLeg']
export const FACE_ORDER: Face[] = ['front', 'back', 'left', 'right', 'top', 'bottom']
export const LAYERS: Layer[] = ['base', 'outer']

/**
 * Lay out the six faces of a box w x h x d whose unwrap starts at (x, y).
 * Top and bottom are w wide and d deep, matching the standard 64x64 layout
 * (e.g. the body's top face is 8x4 at (20,16), not 4x8).
 */
function unwrap(x: number, y: number, w: number, h: number, d: number): Record<Face, Rect> {
  return {
    top: { x: x + d, y, w, h: d },
    bottom: { x: x + d + w, y, w, h: d },
    right: { x, y: y + d, w: d, h },
    front: { x: x + d, y: y + d, w, h },
    left: { x: x + d + w, y: y + d, w: d, h },
    back: { x: x + d + w + d, y: y + d, w, h },
  }
}

const armWidth = (model: Model) => (model === 'slim' ? 3 : 4)

/** Body-part size and centre inside the 32-unit-tall character (feet at y=0). */
export function boxOf(part: PartId, model: Model) {
  const aw = armWidth(model)
  switch (part) {
    case 'head':
      return { w: 8, h: 8, d: 8, x: 0, y: 28, z: 0 }
    case 'body':
      return { w: 8, h: 12, d: 4, x: 0, y: 18, z: 0 }
    case 'rightArm':
      return { w: aw, h: 12, d: 4, x: -(4 + aw / 2), y: 18, z: 0 }
    case 'leftArm':
      return { w: aw, h: 12, d: 4, x: 4 + aw / 2, y: 18, z: 0 }
    case 'rightLeg':
      return { w: 4, h: 12, d: 4, x: -2, y: 6, z: 0 }
    case 'leftLeg':
      return { w: 4, h: 12, d: 4, x: 2, y: 6, z: 0 }
  }
}

/** UV rectangles on the base layer. */
export function baseRects(part: PartId, model: Model): Record<Face, Rect> {
  const aw = armWidth(model)
  switch (part) {
    case 'head':
      return unwrap(0, 0, 8, 8, 8)
    case 'body':
      return unwrap(16, 16, 8, 12, 4)
    case 'rightArm':
      return unwrap(40, 16, aw, 12, 4)
    case 'leftArm':
      return unwrap(32, 48, aw, 12, 4)
    case 'rightLeg':
      return unwrap(0, 16, 4, 12, 4)
    case 'leftLeg':
      return unwrap(16, 48, 4, 12, 4)
  }
}

/** UV rectangles on the outer (hat / jacket / sleeve) layer. */
export function outerRects(part: PartId, model: Model): Record<Face, Rect> {
  const aw = armWidth(model)
  switch (part) {
    case 'head':
      return unwrap(32, 0, 8, 8, 8)
    case 'body':
      return unwrap(16, 32, 8, 12, 4)
    case 'rightArm':
      return unwrap(40, 32, aw, 12, 4)
    case 'leftArm':
      return unwrap(48, 48, aw, 12, 4)
    case 'rightLeg':
      return unwrap(0, 32, 4, 12, 4)
    case 'leftLeg':
      return unwrap(0, 48, 4, 12, 4)
  }
}

export function rectsFor(part: PartId, model: Model, layer: Layer): Record<Face, Rect> {
  return layer === 'base' ? baseRects(part, model) : outerRects(part, model)
}

/* ------------------------------------------------------------------ *
 * Editable regions: the ten targets in the body-part selector.
 * Each is a set of texture rectangles used for highlighting and clearing;
 * painting itself is never limited to them.
 * ------------------------------------------------------------------ */

export type RegionId =
  | 'head'
  | 'face'
  | 'hair'
  | 'hat'
  | 'torso'
  | 'leftArm'
  | 'rightArm'
  | 'leftLeg'
  | 'rightLeg'
  | 'outer'

export type RegionDef = {
  id: RegionId
  label: string
  note: string
  rects: (model: Model) => Rect[]
}

const faces = (part: PartId, model: Model, layer: Layer) => Object.values(rectsFor(part, model, layer))

export const REGIONS: RegionDef[] = [
  { id: 'head', label: 'Head', note: 'All six head faces', rects: (m) => faces('head', m, 'base') },
  { id: 'face', label: 'Face', note: 'Front of the head', rects: (m) => [baseRects('head', m).front] },
  {
    id: 'hair',
    label: 'Hair',
    note: 'Top, back and sides',
    rects: (m) => {
      const head = baseRects('head', m)
      return [head.top, head.back, head.left, head.right]
    },
  },
  { id: 'hat', label: 'Hat / Outer Head', note: 'Outer head layer', rects: (m) => faces('head', m, 'outer') },
  { id: 'torso', label: 'Torso', note: 'Body base layer', rects: (m) => faces('body', m, 'base') },
  { id: 'rightArm', label: 'Right Arm', note: 'Character right arm', rects: (m) => faces('rightArm', m, 'base') },
  { id: 'leftArm', label: 'Left Arm', note: 'Character left arm', rects: (m) => faces('leftArm', m, 'base') },
  { id: 'rightLeg', label: 'Right Leg', note: 'Character right leg', rects: (m) => faces('rightLeg', m, 'base') },
  { id: 'leftLeg', label: 'Left Leg', note: 'Character left leg', rects: (m) => faces('leftLeg', m, 'base') },
  {
    id: 'outer',
    label: 'Outer Body Layer',
    note: 'Jacket, sleeves and pants shells',
    rects: (m) => [
      ...faces('body', m, 'outer'),
      ...faces('rightArm', m, 'outer'),
      ...faces('leftArm', m, 'outer'),
      ...faces('rightLeg', m, 'outer'),
      ...faces('leftLeg', m, 'outer'),
    ],
  },
]

export function regionById(id: RegionId): RegionDef {
  return REGIONS.find((region) => region.id === id) ?? REGIONS[0]
}

/* ------------------------------------------------------------------ *
 * Colour helpers
 * ------------------------------------------------------------------ */

export function shadeHex(hex: string, factor: number): string {
  const raw = hex.replace('#', '')
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  if ([r, g, b].some((n) => Number.isNaN(n))) return hex
  const scale = (v: number) => Math.max(0, Math.min(255, Math.round(v * factor)))
  return `#${[scale(r), scale(g), scale(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

/** Accepts #abc, #aabbcc, abc or aabbcc and returns #aabbcc, or null. */
export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw.split('').map((c) => (c + c).toLowerCase()).join('')}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toLowerCase()}`
  return null
}

export function hexToRgba(hex: string): [number, number, number, number] {
  const parsed = normalizeHex(hex) ?? '#000000'
  return [
    parseInt(parsed.slice(1, 3), 16),
    parseInt(parsed.slice(3, 5), 16),
    parseInt(parsed.slice(5, 7), 16),
    255,
  ]
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`
}

/* ------------------------------------------------------------------ *
 * Pixel operations (operate on the 64x64 working canvas)
 * ------------------------------------------------------------------ */

export function createSkinCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = SKIN_SIZE
  canvas.height = SKIN_SIZE
  // Readback-heavy by design (undo snapshots, eyedropper, flood fill).
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (ctx) ctx.imageSmoothingEnabled = false
  return canvas
}

export function setPixel(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, 1, 1)
}

export function clearPixel(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.clearRect(x, y, 1, 1)
}

export function samplePixel(ctx: CanvasRenderingContext2D, x: number, y: number): string | null {
  const data = ctx.getImageData(x, y, 1, 1).data
  if (data[3] === 0) return null
  return rgbToHex(data[0], data[1], data[2])
}

/** Bresenham line, so a fast drag paints every pixel it crosses. */
export function linePixels(x0: number, y0: number, x1: number, y1: number): Array<[number, number]> {
  const points: Array<[number, number]> = []
  let x = x0
  let y = y0
  const dx = Math.abs(x1 - x0)
  const dy = Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1
  const sy = y0 < y1 ? 1 : -1
  let err = dx - dy

  for (let guard = 0; guard < 256; guard++) {
    points.push([x, y])
    if (x === x1 && y === y1) break
    const e2 = 2 * err
    if (e2 > -dy) {
      err -= dy
      x += sx
    }
    if (e2 < dx) {
      err += dx
      y += sy
    }
  }
  return points
}

/** Flood fill a contiguous region of identical pixels. */
export function floodFill(ctx: CanvasRenderingContext2D, sx: number, sy: number, color: string) {
  const { width, height } = ctx.canvas
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const start = (sy * width + sx) * 4
  const target = [data[start], data[start + 1], data[start + 2], data[start + 3]]
  const fill = hexToRgba(color)
  if (target.every((value, index) => value === fill[index])) return

  const stack: number[] = [sx, sy]
  while (stack.length) {
    const y = stack.pop() as number
    const x = stack.pop() as number
    if (x < 0 || y < 0 || x >= width || y >= height) continue
    const i = (y * width + x) * 4
    if (data[i] !== target[0] || data[i + 1] !== target[1] || data[i + 2] !== target[2] || data[i + 3] !== target[3]) {
      continue
    }
    data[i] = fill[0]
    data[i + 1] = fill[1]
    data[i + 2] = fill[2]
    data[i + 3] = fill[3]
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1)
  }
  ctx.putImageData(image, 0, 0)
}

export function clearRects(ctx: CanvasRenderingContext2D, rects: Rect[]) {
  for (const rect of rects) ctx.clearRect(rect.x, rect.y, rect.w, rect.h)
}

/** Which part / layer / face a texture pixel belongs to. */
export type PixelLocation = { part: PartId; layer: Layer; face: Face; rect: Rect }

export function locatePixel(x: number, y: number, model: Model): PixelLocation | null {
  for (const part of PART_IDS) {
    for (const layer of LAYERS) {
      const rects = rectsFor(part, model, layer)
      for (const face of FACE_ORDER) {
        const rect = rects[face]
        if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
          return { part, layer, face, rect }
        }
      }
    }
  }
  return null
}

const PARTNER: Partial<Record<PartId, PartId>> = {
  rightArm: 'leftArm',
  leftArm: 'rightArm',
  rightLeg: 'leftLeg',
  leftLeg: 'rightLeg',
}

/**
 * Mirror-painting target. Limb pixels mirror onto the opposite limb (same face,
 * mirrored offset); everything else mirrors within its own face.
 */
export function mirrorTarget(x: number, y: number, model: Model): { x: number; y: number } | null {
  const location = locatePixel(x, y, model)
  if (!location) return null

  const { rect, part, layer, face } = location
  const mirroredOffset = rect.w - 1 - (x - rect.x)
  const partner = PARTNER[part]

  if (partner) {
    const partnerRect = rectsFor(partner, model, layer)[face]
    return { x: partnerRect.x + mirroredOffset, y: partnerRect.y + (y - rect.y) }
  }
  return { x: rect.x + mirroredOffset, y }
}

/* ------------------------------------------------------------------ *
 * Skin collection
 * ------------------------------------------------------------------ */

export {
  TEMPLATES,
  drawTemplate,
  prefetchTemplates,
  type SkinCategory,
  type SkinTemplate,
} from './skinTemplates'

/** Load a 64x64 (or legacy 64x32) skin PNG into the working canvas. */
export async function loadSkinFile(
  canvas: HTMLCanvasElement,
  file: File,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!file.type.startsWith('image/')) return { ok: false, error: 'That file is not an image.' }

  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return { ok: false, error: 'That image could not be opened.' }

  const valid = bitmap.width === 64 && (bitmap.height === 64 || bitmap.height === 32)
  if (!valid) {
    const size = `${bitmap.width}×${bitmap.height}`
    bitmap.close()
    return { ok: false, error: `Minecraft skins are 64×64 pixels. That file is ${size}.` }
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    return { ok: false, error: 'Your browser blocked canvas access.' }
  }
  ctx.clearRect(0, 0, SKIN_SIZE, SKIN_SIZE)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  return { ok: true }
}

/** Save the working canvas as a real 64x64 PNG skin. */
export function downloadSkin(canvas: HTMLCanvasElement, filename = 'dopamine-smp-skin.png') {
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  }, 'image/png')
}
