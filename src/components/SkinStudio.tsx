import {
  Box,
  Check,
  Download,
  Eraser,
  FlipHorizontal2,
  Grid3x3,
  Image as ImageIcon,
  Layers,
  Maximize2,
  PaintBucket,
  Pencil,
  Pipette,
  Redo2,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { SkinPreview3D, type SkinPreviewHandle, type SkinView } from './SkinPreview3D'
import { SkinTextureEditor, type SkinTool } from './SkinTextureEditor'
import {
  REGIONS,
  TEMPLATES,
  clearRects,
  createSkinCanvas,
  downloadSkin,
  drawTemplate,
  loadSkinFile,
  prefetchTemplates,
  normalizeHex,
  regionById,
  rgbToHex,
  type Model,
  type RegionId,
  type SkinTemplate,
} from '../lib/skin'
import { cx } from '../lib/cx'
import { toast } from '../lib/toast'

const PALETTE = [
  '#000000', '#ffffff', '#8a8f98', '#3f444d',
  '#7f1d1d', '#dc2626', '#f97316', '#f59e0b',
  '#facc15', '#a3e635', '#22c55e', '#059669',
  '#14b8a6', '#22d3ee', '#3b82f6', '#4f46e5',
  '#7c3aed', '#c026d3', '#ec4899', '#92400e',
]

const TOOLS = [
  { id: 'pencil' as const, label: 'Pencil', key: 'B', icon: Pencil },
  { id: 'eraser' as const, label: 'Eraser', key: 'E', icon: Eraser },
  { id: 'bucket' as const, label: 'Fill', key: 'G', icon: PaintBucket },
  { id: 'picker' as const, label: 'Picker', key: 'I', icon: Pipette },
]

const FAV_KEY = 'dopamine-skin-favorites'
const RECENT_KEY = 'dopamine-skin-recent'
const SAVED_KEY = 'dopamine-skin-saved'
const MAX_HISTORY = 60
const MAX_SAVED = 8

const VIEWS: Array<{ id: SkinView; label: string }> = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
]

/** A skin kept in this browser (no account, no upload, no server storage). */
type SavedSkin = { id: string; name: string; data: string; model: Model; at: number }

function readSaved(): SavedSkin[] {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((entry): entry is SavedSkin => {
      if (!entry || typeof entry !== 'object') return false
      const item = entry as Partial<SavedSkin>
      return typeof item.id === 'string' && typeof item.name === 'string' && typeof item.data === 'string'
    })
  } catch {
    return []
  }
}

function writeSaved(value: SavedSkin[]) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(value))
  } catch {
    // Storage full or blocked: the skins stay available for this session only.
  }
}

type ViewMode = 'both' | '3d' | '2d'

function readStore(key: string, fallback: string[]): string[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return fallback
    return parsed.filter((value): value is string => typeof value === 'string' && normalizeHex(value) !== null)
  } catch {
    return fallback
  }
}

function writeStore(key: string, value: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode); favourites simply stay in memory.
  }
}

function Label({ children }: { children: ReactNode }) {
  return <p className="text-[9.5px] font-semibold tracking-[0.22em] text-faint uppercase">{children}</p>
}

/** Cropped front-of-head render of a skin texture, used as a preset thumbnail. */
function SkinFace({ src, size }: { src: string; size: number }) {
  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-[3px] border border-black/40 bg-[#0d0a1a]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute max-w-none [image-rendering:pixelated]"
        style={{ width: size * 8, height: size * 8, left: -size, top: -size }}
      />
    </span>
  )
}

export function SkinStudio() {
  const skin = useMemo(() => createSkinCanvas(), [])
  const previewRef = useRef<SkinPreviewHandle>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const canvasBox = useRef<HTMLDivElement>(null)
  const refreshQueued = useRef(false)

  const [templateId, setTemplateId] = useState(TEMPLATES[0].id)
  const [model, setModel] = useState<Model>(TEMPLATES[0].model)
  const [tool, setTool] = useState<SkinTool>('pencil')
  const [brush, setBrush] = useState(1)
  const [color, setColor] = useState('#7c3aed')
  const [hexInput, setHexInput] = useState('#7c3aed')
  const [regionId, setRegionId] = useState<RegionId>('face')
  const [zoom, setZoom] = useState(6)
  const [showGrid, setShowGrid] = useState(true)
  const [mirror, setMirror] = useState(false)
  const [view, setView] = useState<ViewMode>('both')
  const [previewZoom, setPreviewZoom] = useState(1)
  const [favorites, setFavorites] = useState<string[]>(() => readStore(FAV_KEY, []))
  const [recent, setRecent] = useState<string[]>(() => readStore(RECENT_KEY, []))
  const [history, setHistory] = useState({ canUndo: false, canRedo: false })
  const [saved, setSaved] = useState<SavedSkin[]>(() => readSaved())
  const [custom, setCustom] = useState(false)
  const [busy, setBusy] = useState(false)

  const historyRef = useRef<{ stack: ImageData[]; index: number }>({ stack: [], index: 0 })
  const userZoomed = useRef(false)
  const region = regionById(regionId)
  const template = TEMPLATES.find((item) => item.id === templateId) ?? TEMPLATES[0]

  const rgb = useMemo(() => {
    const full = color.replace('#', '')
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    }
  }, [color])

  const context = useCallback(() => skin.getContext('2d', { willReadFrequently: true }), [skin])

  /* ---------------------------------------------------------------- *
   * Undo / redo
   * ---------------------------------------------------------------- */

  const commit = useCallback(() => {
    const ctx = context()
    if (!ctx) return
    const snapshot = ctx.getImageData(0, 0, 64, 64)
    const state = historyRef.current
    state.stack = state.stack.slice(0, state.index + 1)
    state.stack.push(snapshot)
    if (state.stack.length > MAX_HISTORY) state.stack.shift()
    state.index = state.stack.length - 1
    setHistory({ canUndo: state.index > 0, canRedo: false })
  }, [context])

  const restore = useCallback(
    (index: number) => {
      const ctx = context()
      const snapshot = historyRef.current.stack[index]
      if (!ctx || !snapshot) return
      ctx.putImageData(snapshot, 0, 0)
      previewRef.current?.refresh()
      setHistory({ canUndo: index > 0, canRedo: index < historyRef.current.stack.length - 1 })
    },
    [context],
  )

  const undo = useCallback(() => {
    const state = historyRef.current
    if (state.index <= 0) return
    state.index -= 1
    restore(state.index)
  }, [restore])

  const redo = useCallback(() => {
    const state = historyRef.current
    if (state.index >= state.stack.length - 1) return
    state.index += 1
    restore(state.index)
  }, [restore])

  /* ---------------------------------------------------------------- *
   * First paint
   * ---------------------------------------------------------------- */

  useEffect(() => {
    const ctx = context()
    if (!ctx) return
    let cancelled = false
    void drawTemplate(ctx, TEMPLATES[0])
      .then(() => {
        if (cancelled) return
        ctx.imageSmoothingEnabled = false
        const snapshot = ctx.getImageData(0, 0, 64, 64)
        historyRef.current = { stack: [snapshot], index: 0 }
        setHistory({ canUndo: false, canRedo: false })
        previewRef.current?.refresh()
        prefetchTemplates()
      })
      .catch(() => toast('The starting skin could not be loaded.', 'error'))
    return () => {
      cancelled = true
    }
  }, [context])

  /* ---------------------------------------------------------------- *
   * Colour helpers
   * ---------------------------------------------------------------- */

  const rememberColor = useCallback((value: string) => {
    setRecent((previous) => {
      const next = [value, ...previous.filter((entry) => entry !== value)].slice(0, 10)
      writeStore(RECENT_KEY, next)
      return next
    })
  }, [])

  const chooseColor = useCallback(
    (value: string) => {
      const parsed = normalizeHex(value)
      if (!parsed) return
      setColor(parsed)
      setHexInput(parsed)
      rememberColor(parsed)
    },
    [rememberColor],
  )

  const toggleFavorite = useCallback(() => {    setFavorites((previous) => {
      const next = previous.includes(color)
        ? previous.filter((entry) => entry !== color)
        : [color, ...previous].slice(0, 12)
      writeStore(FAV_KEY, next)
      return next
    })
  }, [color])

  /* ---------------------------------------------------------------- *
   * Saved skins (this browser only)
   * ---------------------------------------------------------------- */

  const saveSkin = useCallback(() => {
    const entry: SavedSkin = {
      id: `${Date.now()}-${Math.round(Math.random() * 1e4)}`,
      name: custom ? 'Custom skin' : `${template.name} edit`,
      data: skin.toDataURL('image/png'),
      model,
      at: Date.now(),
    }
    setSaved((previous) => {
      const next = [entry, ...previous].slice(0, MAX_SAVED)
      writeSaved(next)
      return next
    })
    toast(`Saved in this browser (${Math.min(saved.length + 1, MAX_SAVED)}/${MAX_SAVED})`, 'success')
  }, [custom, model, saved.length, skin, template.name])

  const loadSaved = useCallback(
    (entry: SavedSkin) => {
      const image = new Image()
      image.onload = () => {
        const ctx = context()
        if (!ctx) return
        ctx.clearRect(0, 0, 64, 64)
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(image, 0, 0)
        setModel(entry.model === 'slim' ? 'slim' : 'classic')
        setCustom(true)
        commit()
        previewRef.current?.refresh()
        toast(`${entry.name} loaded`, 'success')
      }
      image.onerror = () => toast('That saved skin could not be opened.', 'error')
      image.src = entry.data
    },
    [commit, context],
  )

  const removeSaved = useCallback((id: string) => {
    setSaved((previous) => {
      const next = previous.filter((entry) => entry.id !== id)
      writeSaved(next)
      return next
    })
  }, [])

  /* ---------------------------------------------------------------- *
   * Skin actions
   * ---------------------------------------------------------------- */

  const applyChannel = useCallback(
    (channel: 'r' | 'g' | 'b', raw: string) => {
      const parsed = Number.parseInt(raw, 10)
      const value = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(255, parsed))
      const full = color.replace('#', '')
      const current = {
        r: parseInt(full.slice(0, 2), 16),
        g: parseInt(full.slice(2, 4), 16),
        b: parseInt(full.slice(4, 6), 16),
      }
      const next = rgbToHex(
        channel === 'r' ? value : current.r,
        channel === 'g' ? value : current.g,
        channel === 'b' ? value : current.b,
      )
      setColor(next)
      setHexInput(next)
    },
    [color],
  )

  const queuePreview = useCallback(() => {
    if (refreshQueued.current) return
    refreshQueued.current = true
    requestAnimationFrame(() => {
      refreshQueued.current = false
      previewRef.current?.refresh()
    })
  }, [])

  const handleCommit = useCallback(() => {
    rememberColor(color)
    commit()
  }, [commit, color, rememberColor])

  const applyTemplate = useCallback(
    async (next: SkinTemplate, silent = false) => {
      const ctx = context()
      if (!ctx) return
      try {
        await drawTemplate(ctx, next)
      } catch {
        toast(`${next.name} could not be loaded.`, 'error')
        return
      }
      ctx.imageSmoothingEnabled = false
      setTemplateId(next.id)
      setModel(next.model)
      setCustom(false)
      commit()
      previewRef.current?.refresh()
      if (!silent) toast(`${next.name} applied`, 'success')
    },
    [commit, context],
  )

  const clearRegion = useCallback(() => {
    const ctx = context()
    if (!ctx) return
    clearRects(ctx, region.rects(model))
    commit()
    previewRef.current?.refresh()
    toast(`${region.label} cleared`, 'success')
  }, [commit, context, model, region])

  const onUpload = useCallback(
    async (file?: File) => {
      if (!file) return
      setBusy(true)
      const result = await loadSkinFile(skin, file)
      setBusy(false)
      if (!result.ok) {
        toast(result.error, 'error')
        return
      }
      setCustom(true)
      commit()
      previewRef.current?.refresh()
      toast('Skin loaded — paint any pixel you like', 'success')
    },
    [commit, skin],
  )

  const onDownload = useCallback(() => {
    downloadSkin(skin)
    toast('64 × 64 PNG downloaded', 'success')
  }, [skin])

  const enterPixelMode = useCallback(() => {
    setView('2d')
    window.setTimeout(() => canvasBox.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
  }, [])

  /* ---------------------------------------------------------------- *
   * Zoom fit + keyboard shortcuts
   * ---------------------------------------------------------------- */

  const fitZoom = useCallback(() => {
    const box = canvasBox.current
    if (!box) return 6
    const width = box.clientWidth - 28
    const widthRoom = width > 0 ? Math.floor(width / 64) : 0
    const heightRoom = Math.floor((window.innerHeight * 0.55 - 40) / 64)
    return Math.max(3, Math.min(12, Math.min(widthRoom || 12, heightRoom)))
  }, [])

  // Keep the texture fitted to the panel until the user zooms by hand, so a
  // phone rotation or a window resize can never push the texture off screen.
  useEffect(() => {
    const box = canvasBox.current
    if (!box) return
    const apply = () => {
      if (userZoomed.current || box.clientWidth <= 0) return
      const next = fitZoom()
      setZoom((current) => (current === next ? current : next))
    }
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(box)
    return () => observer.disconnect()
  }, [fitZoom, view])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if (typing) return

      const meta = event.metaKey || event.ctrlKey
      if (meta && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if (meta && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redo()
        return
      }
      if (meta) return

      const shortcut = TOOLS.find((item) => item.key.toLowerCase() === event.key.toLowerCase())
      if (shortcut) {
        event.preventDefault()
        setTool(shortcut.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [redo, undo])

  /* ---------------------------------------------------------------- *
   * Render
   * ---------------------------------------------------------------- */

  const zoomTo = (next: number) => {
    userZoomed.current = true
    setZoom(Math.max(2, Math.min(14, next)))
  }

  const favoriteColor = favorites.includes(color)

  return (
    <div className="overflow-hidden rounded-card border border-line-strong/70 bg-[#090613]/90 shadow-[0_50px_140px_-70px_rgba(124,92,255,0.95)]">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-line bg-white/[0.02] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-control border border-accent/30 bg-accent/12 text-accent-2">
            <Layers className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold tracking-[0.22em] text-faint uppercase">Skin studio</p>
            <p className="truncate text-[13px] font-semibold text-fg">
              {custom ? 'Custom skin' : template.name}
              <span className="ml-1.5 font-mono text-[10.5px] font-normal text-faint">64 × 64</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preview mode"
            className="flex items-center gap-0.5 rounded-control border border-line bg-black/30 p-0.5"
          >
            {(
              [
                { id: '3d' as const, label: '3D', icon: Box },
                { id: '2d' as const, label: '2D', icon: ImageIcon },
                { id: 'both' as const, label: 'Both', icon: Grid3x3 },
              ]
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={view === option.id}
                onClick={() => setView(option.id)}
                className={cx(
                  'inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-semibold transition-colors',
                  view === option.id ? 'bg-accent/20 text-fg' : 'text-muted hover:text-fg',
                )}
              >
                <option.icon className="size-3.5" aria-hidden="true" />
                <span className={option.id === 'both' ? 'hidden sm:inline' : ''}>{option.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
            className="inline-flex h-8 items-center gap-1.5 rounded-control border border-line bg-white/[0.04] px-2.5 text-[11.5px] font-semibold text-fg transition-colors hover:bg-white/[0.09] disabled:opacity-50"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            Upload
          </button>
          <button
            type="button"
            onClick={saveSkin}
            className="inline-flex h-8 items-center gap-1.5 rounded-control border border-line bg-white/[0.04] px-2.5 text-[11.5px] font-semibold text-fg transition-colors hover:bg-white/[0.09]"
          >
            <Save className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex h-8 items-center gap-1.5 rounded-control bg-[linear-gradient(100deg,#7c5cff,#a855f7_60%,#5b8dff)] px-3 text-[11.5px] font-bold text-white shadow-[0_8px_24px_-12px_rgba(124,92,255,0.95)] transition-[filter] hover:brightness-110"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download PNG
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/*"
            className="hidden"
            onChange={(event) => {
              void onUpload(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>
      </div>

      {/* Tools · preview · colours */}
      <div
        className={cx(
          'grid grid-cols-1 gap-3 p-3',
          view === '2d' ? 'md:grid-cols-2' : 'xl:grid-cols-[268px_minmax(0,1fr)_292px]',
        )}
      >
        {view !== '2d' ? (
          <div className="order-1 flex flex-col overflow-hidden rounded-card border border-line bg-[radial-gradient(circle_at_50%_18%,rgba(124,92,255,0.2),transparent_62%)] xl:order-2">
            <div className="flex items-center justify-between gap-2 px-3 pt-2.5">
              <div role="group" aria-label="Body model" className="flex items-center gap-0.5 rounded-control border border-line bg-black/30 p-0.5">
                {(
                  [
                    { id: 'classic' as const, label: 'Steve' },
                    { id: 'slim' as const, label: 'Alex' },
                  ]
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={model === option.id}
                    onClick={() => setModel(option.id)}
                    className={cx(
                      'h-7 rounded-[6px] px-2.5 text-[11px] font-semibold transition-colors',
                      model === option.id ? 'bg-accent/20 text-fg' : 'text-muted hover:text-fg',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setPreviewZoom((value) => Math.max(0.65, value - 0.15))}
                  className="grid size-7 place-items-center rounded-[7px] border border-line bg-black/30 text-muted transition-colors hover:text-fg"
                >
                  <ZoomOut className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Reset the view"
                  onClick={() => {
                    previewRef.current?.resetView()
                    setPreviewZoom(1)
                  }}
                  className="grid size-7 place-items-center rounded-[7px] border border-line bg-black/30 text-muted transition-colors hover:text-fg"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setPreviewZoom((value) => Math.min(2.4, value + 0.15))}
                  className="grid size-7 place-items-center rounded-[7px] border border-line bg-black/30 text-muted transition-colors hover:text-fg"
                >
                  <ZoomIn className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative h-[300px] sm:h-[380px] xl:h-[420px]">
              <SkinPreview3D ref={previewRef} skin={skin} model={model} zoom={previewZoom} onZoom={setPreviewZoom} />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1 px-2">
              {VIEWS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => previewRef.current?.setView(option.id)}
                  className="rounded-[6px] border border-line bg-black/30 px-2 py-1 text-[10px] font-semibold text-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="px-2.5 pt-2">
              <div className="flex items-center justify-between gap-2">
                <Label>Skin presets</Label>
                <span className="truncate font-mono text-[9.5px] text-faint">
                  {custom ? 'custom skin' : template.name}
                </span>
              </div>
              <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1">
                {TEMPLATES.map((item) => {
                  const active = !custom && templateId === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => void applyTemplate(item)}
                      className={cx(
                        'flex shrink-0 items-center gap-1.5 rounded-[7px] border px-2 py-1 text-[10.5px] font-semibold transition-colors',
                        active
                          ? 'border-accent/60 bg-accent/15 text-fg'
                          : 'border-line bg-black/30 text-muted hover:text-fg',
                      )}
                    >
                      <SkinFace src={item.src} size={18} />
                      {item.name}
                    </button>
                  )
                })}
              </div>
            </div>

            <p className="pt-1.5 text-center text-[10px] tracking-wide text-faint">
              Drag to rotate · scroll or pinch to zoom
            </p>

            <div className="p-2.5 pt-0">
              <button
                type="button"
                onClick={enterPixelMode}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-control border border-accent/40 bg-accent/12 text-[11px] font-bold tracking-[0.14em] text-fg uppercase transition-colors hover:bg-accent/20"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Enter pixel edit mode
              </button>
            </div>
          </div>
        ) : null}

        {/* Tools */}
        <div className="order-2 flex flex-col gap-3 rounded-card border border-line bg-surface/60 p-3 xl:order-1">
          <div>
            <Label>Tools</Label>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {TOOLS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={tool === item.id}
                  aria-label={`${item.label} tool (${item.key})`}
                  onClick={() => setTool(item.id)}
                  className={cx(
                    'group flex h-10 items-center gap-2 rounded-control border px-2.5 text-left text-[11.5px] font-semibold transition-colors',
                    tool === item.id
                      ? 'border-accent/60 bg-accent/15 text-fg'
                      : 'border-line bg-white/[0.02] text-muted hover:border-line-strong hover:text-fg',
                  )}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                  <kbd className="ml-auto hidden font-mono text-[9px] text-faint sm:block">{item.key}</kbd>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <Label>Brush</Label>
              <span className="font-mono text-[10px] text-faint">
                {brush} × {brush} px
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={brush}
              onChange={(event) => setBrush(Number(event.target.value))}
              aria-label="Brush size in pixels"
              className="mt-2 h-6 w-full accent-[#a855f7]"
            />
            <div className="mt-1 flex items-center gap-1">
              {[1, 2, 3, 4, 6].map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={brush === size}
                  onClick={() => setBrush(size)}
                  className={cx(
                    'h-7 flex-1 rounded-[6px] border font-mono text-[10.5px] transition-colors',
                    brush === size
                      ? 'border-accent/60 bg-accent/15 text-fg'
                      : 'border-line bg-white/[0.02] text-muted hover:text-fg',
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>History</Label>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={undo}
                disabled={!history.canUndo}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line bg-white/[0.02] text-[11.5px] font-semibold text-fg transition-colors hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:text-faint/60"
              >
                <Undo2 className="size-3.5" aria-hidden="true" />
                Undo
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!history.canRedo}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line bg-white/[0.02] text-[11.5px] font-semibold text-fg transition-colors hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:text-faint/60"
              >
                <Redo2 className="size-3.5" aria-hidden="true" />
                Redo
              </button>
            </div>
          </div>

          <div>
            <Label>Canvas</Label>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={mirror}
                onClick={() => setMirror((value) => !value)}
                className={cx(
                  'inline-flex h-9 items-center justify-center gap-1.5 rounded-control border text-[11.5px] font-semibold transition-colors',
                  mirror ? 'border-accent/60 bg-accent/15 text-fg' : 'border-line bg-white/[0.02] text-muted hover:text-fg',
                )}
              >
                <FlipHorizontal2 className="size-3.5" aria-hidden="true" />
                Mirror
              </button>
              <button
                type="button"
                aria-pressed={showGrid}
                onClick={() => setShowGrid((value) => !value)}
                className={cx(
                  'inline-flex h-9 items-center justify-center gap-1.5 rounded-control border text-[11.5px] font-semibold transition-colors',
                  showGrid ? 'border-accent/60 bg-accent/15 text-fg' : 'border-line bg-white/[0.02] text-muted hover:text-fg',
                )}
              >
                <Grid3x3 className="size-3.5" aria-hidden="true" />
                Grid
              </button>
            </div>
            <button
              type="button"
              onClick={clearRegion}
              className="mt-1.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-control border border-line bg-white/[0.02] text-[11.5px] font-semibold text-muted transition-colors hover:border-danger/40 hover:text-danger"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Clear selected area
            </button>
          </div>

          <div className="min-h-0">
            <Label>Body parts</Label>
            <ul className="mt-2 max-h-[248px] space-y-1 overflow-y-auto pr-1">
              {REGIONS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={regionId === item.id}
                    onClick={() => setRegionId(item.id)}
                    className={cx(
                      'flex w-full items-center gap-2 rounded-[7px] border px-2 py-1.5 text-left transition-colors',
                      regionId === item.id
                        ? 'border-accent/50 bg-accent/12'
                        : 'border-transparent hover:border-line hover:bg-white/[0.03]',
                    )}
                  >
                    <span
                      className={cx(
                        'size-1.5 shrink-0 rounded-full',
                        regionId === item.id ? 'bg-accent-2' : 'bg-line-strong',
                      )}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className={cx('block truncate text-[11.5px] font-medium', regionId === item.id ? 'text-fg' : 'text-muted')}>
                        {item.label}
                      </span>
                      <span className="block truncate text-[9.5px] text-faint">{item.note}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => void applyTemplate(template)}
            className="mt-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-line bg-white/[0.02] text-[11.5px] font-semibold text-muted transition-colors hover:text-fg"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset to {template.name}
          </button>
        </div>

        {/* Colours */}
        <div className="order-3 flex flex-col gap-3 rounded-card border border-line bg-surface/60 p-3">
          <div>
            <Label>Colour</Label>
            <div className="mt-2 flex items-center gap-2">
              <span
                className="size-11 shrink-0 rounded-control border border-line-strong shadow-[inset_0_0_0_1px_rgba(0,0,0,0.4)]"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    const parsed = normalizeHex(hexInput)
                    if (parsed) chooseColor(parsed)
                    else setHexInput(color)
                  }}
                >
                  <input
                    value={hexInput}
                    onChange={(event) => setHexInput(event.target.value)}
                    onBlur={() => {
                      const parsed = normalizeHex(hexInput)
                      if (parsed) chooseColor(parsed)
                      else setHexInput(color)
                    }}
                    aria-label="Hex colour"
                    spellCheck={false}
                    maxLength={7}
                    className="h-9 w-full rounded-control border border-line bg-black/35 px-2 font-mono text-[12px] text-fg uppercase focus:border-accent/60 focus:outline-none"
                  />
                </form>
                <label className="mt-1.5 flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-control border border-line bg-white/[0.03] text-[10.5px] font-semibold text-muted transition-colors hover:text-fg">
                  <input
                    type="color"
                    value={color}
                    onChange={(event) => chooseColor(event.target.value)}
                    className="sr-only"
                    aria-label="Pick a custom colour"
                  />
                  Custom picker
                </label>
              </div>
              <button
                type="button"
                onClick={toggleFavorite}
                aria-pressed={favoriteColor}
                aria-label={favoriteColor ? 'Remove colour from favourites' : 'Save colour to favourites'}
                className={cx(
                  'grid size-9 shrink-0 place-items-center self-start rounded-control border transition-colors',
                  favoriteColor
                    ? 'border-accent/60 bg-accent/15 text-accent-2'
                    : 'border-line bg-white/[0.03] text-muted hover:text-fg',
                )}
              >
                <Star className={cx('size-4', favoriteColor && 'fill-current')} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div>
            <Label>RGB</Label>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(['r', 'g', 'b'] as const).map((channel) => (
                <label
                  key={channel}
                  className="flex items-center gap-1 rounded-control border border-line bg-black/35 px-1.5 focus-within:border-accent/60"
                >
                  <span className="text-[9px] font-semibold tracking-wider text-faint uppercase">{channel}</span>
                  <input
                    value={rgb[channel]}
                    onChange={(event) => applyChannel(channel, event.target.value)}
                    inputMode="numeric"
                    min={0}
                    max={255}
                    aria-label={`${channel.toUpperCase()} channel value`}
                    className="h-8 w-full min-w-0 bg-transparent font-mono text-[11.5px] text-fg focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label>Palette</Label>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {PALETTE.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => chooseColor(swatch)}
                  aria-label={`Use ${swatch}`}
                  aria-pressed={color === swatch}
                  className={cx(
                    'relative aspect-square rounded-[6px] border transition-transform hover:scale-105',
                    color === swatch ? 'border-white/80' : 'border-black/50',
                  )}
                  style={{ backgroundColor: swatch }}
                >
                  {color === swatch ? (
                    <Check className="absolute inset-0 m-auto size-3.5 text-white drop-shadow" aria-hidden="true" />
                  ) : null}
                </button>
              ))}
            </div>
          </div>

          {favorites.length ? (
            <div>
              <Label>Favourites</Label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {favorites.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => chooseColor(swatch)}
                    aria-label={`Use favourite ${swatch}`}
                    className="size-6 rounded-[5px] border border-black/50 transition-transform hover:scale-110"
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <Label>Recent</Label>
            {recent.length ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {recent.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => chooseColor(swatch)}
                    aria-label={`Use recent ${swatch}`}
                    className="size-6 rounded-[5px] border border-black/50 transition-transform hover:scale-110"
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            ) : (
              <p className="mt-2 text-[10.5px] leading-relaxed text-faint">Colours you paint with appear here.</p>
            )}
          </div>

          <p className="mt-auto rounded-control border border-line bg-black/25 px-2.5 py-2 text-[10.5px] leading-relaxed text-faint">
            Tip: hold nothing and drag to paint a line. Every pixel you change updates the 3D model immediately.
          </p>
        </div>
      </div>

      {/* Texture map */}
      {view !== '3d' ? (
        <div ref={canvasBox} className="border-t border-line bg-[#06040d]">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Label>Skin texture</Label>
              <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.12em] text-accent-2 uppercase">
                {region.label}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Zoom out of the texture"
                onClick={() => zoomTo(zoom - 1)}
                disabled={zoom <= 2}
                className="grid size-7 place-items-center rounded-[7px] border border-line bg-white/[0.03] text-muted transition-colors hover:text-fg disabled:opacity-40"
              >
                <ZoomOut className="size-3.5" aria-hidden="true" />
              </button>
              <span className="w-9 text-center font-mono text-[10.5px] text-faint">{zoom}×</span>
              <button
                type="button"
                aria-label="Zoom into the texture"
                onClick={() => zoomTo(zoom + 1)}
                disabled={zoom >= 14}
                className="grid size-7 place-items-center rounded-[7px] border border-line bg-white/[0.03] text-muted transition-colors hover:text-fg disabled:opacity-40"
              >
                <ZoomIn className="size-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => zoomTo(fitZoom())}
                className="ml-1 inline-flex h-7 items-center gap-1 rounded-[7px] border border-line bg-white/[0.03] px-2 text-[10.5px] font-semibold text-muted transition-colors hover:text-fg"
              >
                <Maximize2 className="size-3" aria-hidden="true" />
                Fit
              </button>
            </div>
          </div>

          <div className="max-h-[58vh] overflow-auto px-2 pb-3 sm:px-3">
            <div className="mx-auto w-max pb-1">
              <SkinTextureEditor
                skin={skin}
                model={model}
                tool={tool}
                color={color}
                brush={brush}
                zoom={zoom}
                showGrid={showGrid}
                mirror={mirror}
                region={region}
                onPick={chooseColor}
                onPaint={queuePreview}
                onCommit={handleCommit}
                className="mx-auto"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2 text-[10.5px] text-faint">
            <p>
              {tool === 'picker'
                ? 'Click any pixel to sample its colour.'
                : tool === 'bucket'
                  ? 'Click to flood-fill a matching area.'
                  : mirror
                    ? 'Mirror is on — limbs paint across the body.'
                    : 'Paint with any tool; drag for continuous strokes.'}
            </p>
            <p className="font-mono">
              {history.canUndo ? 'Undo available' : 'No history'} · Ctrl/Cmd + Z
            </p>
          </div>
        </div>
      ) : null}

      {/* Template gallery */}
      <div className="border-t border-line bg-white/[0.015] px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2">
            <Label>Skin collection</Label>
            <span className="font-mono text-[10px] text-faint">{TEMPLATES.length} skins · upload your own</span>
          </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TEMPLATES.map((item) => {
            const active = !custom && templateId === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyTemplate(item)}
                className={cx(
                  'flex items-center gap-2 rounded-control border px-2 py-2 text-left transition-colors',
                  active
                    ? 'border-accent/60 bg-accent/12'
                    : 'border-line bg-white/[0.02] hover:border-line-strong hover:bg-white/[0.05]',
                )}
              >
                <SkinFace src={item.src} size={36} />
                <span className="min-w-0">
                  <span className="block text-[11.5px] leading-tight font-semibold text-fg">{item.name}</span>
                  <span className="mt-0.5 block truncate text-[9.5px] text-faint">
                    {item.category} · {item.model === 'slim' ? 'Slim' : 'Classic'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Saved skins */}
      <div className="border-t border-line bg-black/25 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <Label>Saved in this browser</Label>
          <span className="font-mono text-[10px] text-faint">
            {saved.length}/{MAX_SAVED}
          </span>
        </div>
        {saved.length ? (
          <ul className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {saved.map((entry) => (
              <li key={entry.id} className="relative">
                <button
                  type="button"
                  onClick={() => loadSaved(entry)}
                  title={`Load ${entry.name}`}
                  className="block w-full overflow-hidden rounded-control border border-line bg-[#0b0716] transition-colors hover:border-accent/60"
                >
                  <img
                    src={entry.data}
                    alt={entry.name}
                    width={64}
                    height={64}
                    className="aspect-square w-full [image-rendering:pixelated]"
                  />
                  <span className="block truncate px-1 py-1 text-[9.5px] text-muted">{entry.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeSaved(entry.id)}
                  aria-label={`Delete ${entry.name}`}
                  className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full border border-line bg-[#0b0716] text-muted transition-colors hover:text-danger"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
            Press Save to keep a skin in this browser. Nothing is uploaded or sent anywhere, and Download always gives
            you a Minecraft-ready 64 × 64 PNG.
          </p>
        )}
      </div>

      {/* Announce changes to screen readers without re-rendering on paint. */}
      <p role="status" aria-live="polite" className="sr-only">
        {`Editing ${region.label}. Tool: ${tool}. Colour ${color}.`}
      </p>
    </div>
  )
}
