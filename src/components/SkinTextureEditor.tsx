import { useEffect, useRef } from 'react'

import {
  clearPixel,
  floodFill,
  linePixels,
  mirrorTarget,
  samplePixel,
  setPixel,
  type Model,
  type RegionDef,
} from '../lib/skin'
import { cx } from '../lib/cx'

export type SkinTool = 'pencil' | 'eraser' | 'bucket' | 'picker'

type EditorProps = {
  skin: HTMLCanvasElement
  model: Model
  tool: SkinTool
  color: string
  /** Square brush edge in texture pixels (1 = single pixel). */
  brush: number
  zoom: number
  showGrid: boolean
  mirror: boolean
  region: RegionDef
  onPick: (hex: string) => void
  /** A pixel changed: refresh the 3D preview (throttled by the parent). */
  onPaint: () => void
  /** The change is finished: record it on the undo stack. */
  onCommit: () => void
  className?: string
}

/** Stamp a square brush of `size` pixels, centred on the pointer pixel. */
function stamp(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string | null, size: number) {
  const half = Math.floor((size - 1) / 2)
  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      const x = cx + dx - half
      const y = cy + dy - half
      if (x < 0 || y < 0 || x > 63 || y > 63) continue
      if (color) setPixel(ctx, x, y, color)
      else clearPixel(ctx, x, y)
    }
  }
}

const CHECKER =
  'linear-gradient(45deg, #1c1734 25%, transparent 25%), linear-gradient(-45deg, #1c1734 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1c1734 75%), linear-gradient(-45deg, transparent 75%, #1c1734 75%)'

/**
 * The 64x64 skin texture, pixel-editable. The canvas element it displays is the
 * same one the 3D preview samples, so every paint lands on the model instantly.
 */
export function SkinTextureEditor({
  skin,
  model,
  tool,
  color,
  brush,
  zoom,
  showGrid,
  mirror,
  region,
  onPick,
  onPaint,
  onCommit,
  className,
}: EditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const propsRef = useRef({ tool, color, brush, mirror, model, onPick, onPaint, onCommit })
  const stroke = useRef<{ painting: boolean; last: { x: number; y: number } | null; changed: boolean }>({
    painting: false,
    last: null,
    changed: false,
  })

  useEffect(() => {
    propsRef.current = { tool, color, brush, mirror, model, onPick, onPaint, onCommit }
  }, [tool, color, brush, mirror, model, onPick, onPaint, onCommit])

  const size = 64 * zoom

  // Attach the shared skin canvas and wire up painting once.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    skin.style.display = 'block'
    skin.style.width = '100%'
    skin.style.height = '100%'
    skin.style.imageRendering = 'pixelated'
    skin.style.touchAction = 'none'
    skin.style.cursor = 'crosshair'
    host.replaceChildren(skin)

    const ctx = skin.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const toPixel = (event: PointerEvent) => {
      const rect = skin.getBoundingClientRect()
      if (!rect.width || !rect.height) return null
      const x = Math.floor(((event.clientX - rect.left) / rect.width) * 64)
      const y = Math.floor(((event.clientY - rect.top) / rect.height) * 64)
      if (x < 0 || y < 0 || x > 63 || y > 63) return null
      return { x, y }
    }

    const paint = (x: number, y: number) => {
      const current = propsRef.current
      const size = Math.max(1, Math.min(8, current.brush))
      const tone = current.tool === 'eraser' ? null : current.color
      stamp(ctx, x, y, tone, size)
      if (current.mirror) {
        const target = mirrorTarget(x, y, current.model)
        if (target && (target.x !== x || target.y !== y)) stamp(ctx, target.x, target.y, tone, size)
      }
    }

    const apply = (x: number, y: number) => {
      const current = propsRef.current
      if (current.tool === 'picker') {
        const picked = samplePixel(ctx, x, y)
        if (picked) current.onPick(picked)
        return
      }
      if (current.tool === 'bucket') {
        floodFill(ctx, x, y, current.color)
        stroke.current.changed = true
        return
      }
      paint(x, y)
      stroke.current.changed = true
    }

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return
      const point = toPixel(event)
      if (!point) return
      event.preventDefault()
      try {
        skin.setPointerCapture(event.pointerId)
      } catch {
        // Synthetic or already-released pointers: painting still works.
      }
      stroke.current = { painting: true, last: point, changed: false }
      apply(point.x, point.y)

      if (propsRef.current.tool === 'bucket' || propsRef.current.tool === 'picker') {
        stroke.current.painting = false
        if (stroke.current.changed) propsRef.current.onCommit()
        stroke.current.changed = false
        return
      }
      propsRef.current.onPaint()
    }

    const onMove = (event: PointerEvent) => {
      if (!stroke.current.painting) return
      const point = toPixel(event)
      if (!point) return
      event.preventDefault()

      if (stroke.current.last) {
        const points = linePixels(stroke.current.last.x, stroke.current.last.y, point.x, point.y)
        for (let index = 1; index < points.length; index++) paint(points[index][0], points[index][1])
        stroke.current.changed = true
      } else {
        apply(point.x, point.y)
      }
      stroke.current.last = point
      propsRef.current.onPaint()
    }

    const onUp = () => {
      if (!stroke.current.painting) return
      stroke.current.painting = false
      stroke.current.last = null
      if (stroke.current.changed) propsRef.current.onCommit()
      stroke.current.changed = false
    }

    skin.addEventListener('pointerdown', onDown)
    skin.addEventListener('pointermove', onMove)
    skin.addEventListener('pointerup', onUp)
    skin.addEventListener('pointercancel', onUp)

    return () => {
      skin.removeEventListener('pointerdown', onDown)
      skin.removeEventListener('pointermove', onMove)
      skin.removeEventListener('pointerup', onUp)
      skin.removeEventListener('pointercancel', onUp)
    }
  }, [skin])

  useEffect(() => {
    if (skin) skin.style.cursor = tool === 'picker' ? 'copy' : 'crosshair'
  }, [tool, skin])

  // Grid and body-part highlighting live on a separate, non-interactive canvas
  // so the skin bitmap stays exactly 64x64.
  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    overlay.width = Math.round(size * dpr)
    overlay.height = Math.round(size * dpr)
    overlay.style.width = `${size}px`
    overlay.style.height = `${size}px`

    const ctx = overlay.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)

    ctx.fillStyle = 'rgba(124,92,255,0.13)'
    ctx.strokeStyle = 'rgba(168,85,247,0.9)'
    ctx.lineWidth = 1
    for (const rect of region.rects(model)) {
      ctx.fillRect(rect.x * zoom, rect.y * zoom, rect.w * zoom, rect.h * zoom)
      ctx.strokeRect(rect.x * zoom + 0.5, rect.y * zoom + 0.5, rect.w * zoom - 1, rect.h * zoom - 1)
    }

    if (showGrid && zoom >= 4) {
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'
      for (let i = 1; i < 64; i++) {
        if (i % 8 === 0) continue
        const p = i * zoom + 0.5
        ctx.moveTo(p, 0)
        ctx.lineTo(p, size)
        ctx.moveTo(0, p)
        ctx.lineTo(size, p)
      }
      ctx.stroke()

      ctx.beginPath()
      ctx.strokeStyle = 'rgba(168,85,247,0.26)'
      for (let i = 8; i < 64; i += 8) {
        const p = i * zoom + 0.5
        ctx.moveTo(p, 0)
        ctx.lineTo(p, size)
        ctx.moveTo(0, p)
        ctx.lineTo(size, p)
      }
      ctx.stroke()
    }
  }, [size, zoom, showGrid, region, model])

  return (
    <div
      data-skin-editor=""
      className={cx('relative shrink-0 rounded-lg ring-1 ring-line-strong/70', className)}
      style={{
        width: size,
        height: size,
        backgroundColor: '#100d1e',
        backgroundImage: CHECKER,
        backgroundSize: '12px 12px',
        backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
      }}
    >
      <div ref={hostRef} className="absolute inset-0" />
      <canvas ref={overlayRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0" />
    </div>
  )
}
