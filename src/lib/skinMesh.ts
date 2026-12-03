import * as THREE from 'three'

import { FACE_ORDER, PART_IDS, SKIN_SIZE, baseRects, boxOf, outerRects, type Face, type Model, type PartId } from './skin'

type Vec3 = [number, number, number]
/** Corners in order: bottom-left, bottom-right, top-right, top-left (seen from outside). */
type Quad = [Vec3, Vec3, Vec3, Vec3]

const NORMALS: Record<Face, Vec3> = {
  front: [0, 0, 1],
  back: [0, 0, -1],
  right: [-1, 0, 0],
  left: [1, 0, 0],
  top: [0, 1, 0],
  bottom: [0, -1, 0],
}

function faceQuad(face: Face, hw: number, hh: number, hd: number): Quad {
  switch (face) {
    case 'front':
      return [
        [-hw, -hh, hd],
        [hw, -hh, hd],
        [hw, hh, hd],
        [-hw, hh, hd],
      ]
    case 'back':
      return [
        [hw, -hh, -hd],
        [-hw, -hh, -hd],
        [-hw, hh, -hd],
        [hw, hh, -hd],
      ]
    case 'right':
      return [
        [-hw, -hh, -hd],
        [-hw, -hh, hd],
        [-hw, hh, hd],
        [-hw, hh, -hd],
      ]
    case 'left':
      return [
        [hw, -hh, hd],
        [hw, -hh, -hd],
        [hw, hh, -hd],
        [hw, hh, hd],
      ]
    case 'top':
      return [
        [-hw, hh, hd],
        [hw, hh, hd],
        [hw, hh, -hd],
        [-hw, hh, -hd],
      ]
    case 'bottom':
      return [
        [-hw, -hh, -hd],
        [hw, -hh, -hd],
        [hw, -hh, hd],
        [-hw, -hh, hd],
      ]
  }
}

/** Build one merged geometry for a whole body layer, UV-mapped onto the skin. */
export function buildSkinGeometry(model: Model, layer: 'base' | 'outer'): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const inflate = layer === 'outer' ? 0.5 : 0

  for (const part of PART_IDS as PartId[]) {
    const box = boxOf(part, model)
    const hw = (box.w + inflate * 2) / 2
    const hh = (box.h + inflate * 2) / 2
    const hd = (box.d + inflate * 2) / 2
    const rects = layer === 'base' ? baseRects(part, model) : outerRects(part, model)

    for (const face of FACE_ORDER) {
      const rect = rects[face]
      const quad = faceQuad(face, hw, hh, hd)
      const normal = NORMALS[face]
      const start = positions.length / 3

      for (let corner = 0; corner < 4; corner++) {
        const [px, py, pz] = quad[corner]
        positions.push(px + box.x, py + (box.y - 16), pz + box.z)
        normals.push(normal[0], normal[1], normal[2])
        const u = corner === 0 || corner === 3 ? 0 : 1
        const v = corner === 0 || corner === 1 ? 0 : 1
        uvs.push((rect.x + u * rect.w) / SKIN_SIZE, 1 - (rect.y + (1 - v) * rect.h) / SKIN_SIZE)
      }

      indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

/** Soft radial sprite used for the violet halo behind the character. */
export function createGlowTexture(): THREE.Texture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(150, 112, 255, 0.65)')
    gradient.addColorStop(0.45, 'rgba(110, 70, 235, 0.22)')
    gradient.addColorStop(1, 'rgba(80, 40, 190, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
