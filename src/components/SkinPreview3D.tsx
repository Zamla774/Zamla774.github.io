import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import * as THREE from 'three'

import { cx } from '../lib/cx'
import type { Model } from '../lib/skin'
import { buildSkinGeometry, createGlowTexture } from '../lib/skinMesh'

export const MIN_ZOOM = 0.65
export const MAX_ZOOM = 2.4

export type SkinView = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'

/** Fixed camera angles for the six named views, so they are always exact. */
const VIEW_ANGLES: Record<SkinView, [yaw: number, pitch: number]> = {
  front: [0, 0],
  back: [Math.PI, 0],
  right: [Math.PI / 2, 0],
  left: [-Math.PI / 2, 0],
  top: [0, 1.45],
  bottom: [0, -1.45],
}

// The character is 32 units tall and 16 wide (8 deep), centred on the origin,
// so the camera is pulled back just far enough to fit it in the panel.
const MODEL_HALF_HEIGHT = 17.5
const MODEL_HALF_WIDTH = 10
const REST_YAW = 0.55
const REST_PITCH = 0.04

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const damp = (current: number, target: number, speed: number, delta: number) =>
  current + (target - current) * Math.min(1, delta * speed)

type Engine = ReturnType<typeof createEngine>

export type SkinPreviewHandle = {
  /** Push repainted skin pixels to the GPU and draw a frame immediately. */
  refresh: () => void
  resetView: () => void
  /** Snap the camera to one of the six named views. */
  setView: (view: SkinView) => void
}

function createShadowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(8, 4, 20, 0.55)')
    gradient.addColorStop(0.55, 'rgba(8, 4, 20, 0.22)')
    gradient.addColorStop(1, 'rgba(8, 4, 20, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createEngine(
  mount: HTMLDivElement,
  skin: HTMLCanvasElement,
  getZoom: () => number,
  requestZoom: (zoom: number) => void,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const canvas = renderer.domElement
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab'
  canvas.setAttribute('aria-hidden', 'true')
  mount.appendChild(canvas)

  const scene = new THREE.Scene()
  const fov = 34
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 500)
  camera.position.set(0, 0, 80)

  scene.add(new THREE.AmbientLight(0xffffff, 0.78))
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.48)
  keyLight.position.set(6, 14, 16)
  scene.add(keyLight)
  const rimLight = new THREE.DirectionalLight(0x9d7bff, 0.55)
  rimLight.position.set(-12, 5, -10)
  scene.add(rimLight)
  const bounceLight = new THREE.DirectionalLight(0x38d6ff, 0.16)
  bounceLight.position.set(2, -10, 12)
  scene.add(bounceLight)

  const glowTexture = createGlowTexture()
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshBasicMaterial({
      map: glowTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.5,
    }),
  )
  glow.position.set(0, 3, -20)
  scene.add(glow)

  // A soft ground shadow makes the character read as standing still.
  const shadowTexture = createShadowTexture()
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 16),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, -16.05, 0)
  scene.add(shadow)

  const texture = new THREE.CanvasTexture(skin)
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.colorSpace = THREE.SRGBColorSpace

  const materials = {
    base: new THREE.MeshLambertMaterial({ map: texture }),
    outer: new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide }),
  }

  const pivot = new THREE.Group()
  scene.add(pivot)

  let baseMesh: THREE.Mesh | null = null
  let outerMesh: THREE.Mesh | null = null
  let baseDistance = 80
  let needsRender = true

  const renderNow = () => {
    renderer.render(scene, camera)
    needsRender = false
  }

  const setModel = (model: Model) => {
    if (baseMesh) {
      pivot.remove(baseMesh)
      baseMesh.geometry.dispose()
    }
    if (outerMesh) {
      pivot.remove(outerMesh)
      outerMesh.geometry.dispose()
    }
    baseMesh = new THREE.Mesh(buildSkinGeometry(model, 'base'), materials.base)
    outerMesh = new THREE.Mesh(buildSkinGeometry(model, 'outer'), materials.outer)
    pivot.add(baseMesh, outerMesh)
    renderNow()
  }

  let yaw = REST_YAW
  let pitch = REST_PITCH
  let currentYaw = yaw
  let currentPitch = pitch
  let distance = baseDistance

  const resize = () => {
    const width = mount.clientWidth
    const height = mount.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height

    // Fit the character to both the vertical and the horizontal field of view.
    const halfV = THREE.MathUtils.degToRad(fov / 2)
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect)
    baseDistance = Math.max(MODEL_HALF_HEIGHT / Math.tan(halfV), MODEL_HALF_WIDTH / Math.tan(halfH)) * 1.06
    distance = baseDistance / clamp(getZoom(), 0.3, 4)
    camera.position.set(0, 0, distance)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    renderNow()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(mount)
  resize()

  const pointers = new Map<number, { x: number; y: number }>()
  let pinchStart = 0
  let pinchZoom = 1

  const pointerDistance = () => {
    const [a, b] = [...pointers.values()]
    if (!a || !b) return 1
    return Math.hypot(a.x - b.x, a.y - b.y) || 1
  }

  const onPointerDown = (event: PointerEvent) => {
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    canvas.style.cursor = 'grabbing'
    if (pointers.size === 2) {
      pinchStart = pointerDistance()
      pinchZoom = getZoom()
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointers.size >= 2) {
      if (pinchStart > 0) requestZoom(clamp(pinchZoom * (pointerDistance() / pinchStart), MIN_ZOOM, MAX_ZOOM))
      return
    }

    // Absolute rotation state only: nothing accumulates into the model position.
    yaw += (event.clientX - previous.x) * 0.012
    pitch = clamp(pitch + (event.clientY - previous.y) * 0.006, -1.5, 1.5)
    needsRender = true
  }

  const onPointerUp = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    if (pointers.size < 2) pinchStart = 0
    if (pointers.size === 0) canvas.style.cursor = 'grab'
  }

  const onWheel = (event: WheelEvent) => {
    event.preventDefault()
    requestZoom(clamp(getZoom() - event.deltaY * 0.0016, MIN_ZOOM, MAX_ZOOM))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = 0.2
    switch (event.key) {
      case 'ArrowLeft':
        yaw -= step
        break
      case 'ArrowRight':
        yaw += step
        break
      case 'ArrowUp':
        pitch = clamp(pitch - 0.14, -1.5, 1.5)
        break
      case 'ArrowDown':
        pitch = clamp(pitch + 0.14, -1.5, 1.5)
        break
      case '+':
      case '=':
        requestZoom(clamp(getZoom() + 0.15, MIN_ZOOM, MAX_ZOOM))
        break
      case '-':
      case '_':
        requestZoom(clamp(getZoom() - 0.15, MIN_ZOOM, MAX_ZOOM))
        break
      default:
        return
    }
    event.preventDefault()
    needsRender = true
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  mount.addEventListener('keydown', onKeyDown)

  let frame = 0
  let last = performance.now()

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    const delta = Math.min((now - last) / 1000, 0.05)
    last = now

    const yawDelta = yaw - currentYaw
    const pitchDelta = pitch - currentPitch
    if (Math.abs(yawDelta) > 0.0004 || Math.abs(pitchDelta) > 0.0004) {
      currentYaw = damp(currentYaw, yaw, 14, delta)
      currentPitch = damp(currentPitch, pitch, 14, delta)
      needsRender = true
    } else {
      currentYaw = yaw
      currentPitch = pitch
    }

    const target = baseDistance / clamp(getZoom(), 0.3, 4)
    if (Math.abs(target - distance) > 0.05) {
      distance = damp(distance, target, 10, delta)
      needsRender = true
    } else {
      distance = target
    }

    if (!needsRender) return

    // The model never moves: it sits on the origin and only rotates.
    pivot.position.set(0, 0, 0)
    pivot.rotation.set(currentPitch, currentYaw, 0)
    camera.position.set(0, 0, distance)
    camera.lookAt(0, 0, 0)
    renderNow()
  }
  frame = requestAnimationFrame(loop)

  return {
    setModel,
    refresh: () => {
      texture.needsUpdate = true
      renderNow()
    },
    resetView: () => {
      yaw = REST_YAW
      pitch = REST_PITCH
      requestZoom(1)
      needsRender = true
    },
    setView: (view: SkinView) => {
      const [nextYaw, nextPitch] = VIEW_ANGLES[view]
      yaw = nextYaw
      pitch = nextPitch
      needsRender = true
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      mount.removeEventListener('keydown', onKeyDown)
      baseMesh?.geometry.dispose()
      outerMesh?.geometry.dispose()
      materials.base.dispose()
      materials.outer.dispose()
      texture.dispose()
      glowTexture.dispose()
      shadowTexture.dispose()
      glow.geometry.dispose()
      ;(glow.material as THREE.MeshBasicMaterial).dispose()
      shadow.geometry.dispose()
      ;(shadow.material as THREE.MeshBasicMaterial).dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}

/**
 * Interactive 3D Minecraft player model rendered with Three.js. Drag to rotate,
 * pinch or scroll to zoom; arrow keys and +/- work when the viewer is focused.
 *
 * The model is anchored to the origin and only ever rotates, so it cannot drift,
 * slide or fall. Idle frames are skipped unless something actually changed.
 */
export function SkinPreview3D({
  skin,
  model,
  zoom,
  onZoom,
  ref,
  className,
}: {
  skin: HTMLCanvasElement
  model: Model
  zoom: number
  onZoom: (zoom: number) => void
  ref?: Ref<SkinPreviewHandle>
  className?: string
}) {
  const mountRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const zoomRef = useRef(zoom)
  const onZoomRef = useRef(onZoom)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  useEffect(() => {
    onZoomRef.current = onZoom
  }, [onZoom])

  useImperativeHandle(
    ref,
    () => ({
      refresh: () => engineRef.current?.refresh(),
      resetView: () => engineRef.current?.resetView(),
      setView: (view: SkinView) => engineRef.current?.setView(view),
    }),
    [],
  )

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    let engine: Engine
    try {
      engine = createEngine(mount, skin, () => zoomRef.current, (next) => onZoomRef.current(next))
    } catch {
      setFailed(true)
      return
    }
    engineRef.current = engine
    return () => {
      engine.dispose()
      engineRef.current = null
    }
    // `model` is synced by its own effect; the engine is keyed on the canvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skin])

  useEffect(() => {
    engineRef.current?.setModel(model)
  }, [model])

  return (
    <div className="relative h-full w-full">
      <div
        ref={mountRef}
        tabIndex={0}
        role="img"
        aria-label="Live 3D preview of your Minecraft skin. Drag or use the arrow keys to rotate it, and pinch or scroll to zoom."
        className={cx(
          'h-full w-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-inset',
          className,
        )}
      />
      {failed ? (
        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          <p className="max-w-xs text-[12px] leading-relaxed text-muted">
            This browser could not start WebGL, so the 3D preview is unavailable. Pixel editing, upload and PNG
            download all still work.
          </p>
        </div>
      ) : null}
    </div>
  )
}
