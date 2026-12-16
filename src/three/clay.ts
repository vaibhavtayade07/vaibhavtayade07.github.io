import * as THREE from 'three'

/**
 * Sculpts soft, clay looking shapes in code: describe capsules, get one smooth mesh.
 * Signed distance field with a smooth union, meshed with naive surface nets.
 */
export type Blob = {
  a: [number, number, number]
  b?: [number, number, number]
  r: number
  /** Radius at b, for tapered shapes. */
  r2?: number
  c: string
  /** Squash per axis, applied around a. */
  q?: [number, number, number]
}

const cache = new Map<string, THREE.BufferGeometry>()

export function clay(key: string, blobs: Blob[], k = 0.12, cell = 0.07) {
  const hit = cache.get(key)
  if (hit) return hit

  const parts = blobs.map((o) => {
    const b = o.b ?? o.a
    const ab = [b[0] - o.a[0], b[1] - o.a[1], b[2] - o.a[2]]
    const q = o.q ?? [1, 1, 1]
    return { ...o, ab, len: ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2, r2: o.r2 ?? o.r, q, m: Math.min(...q), col: new THREE.Color(o.c) }
  })
  const one = (s: (typeof parts)[number], x: number, y: number, z: number) => {
    const px = (x - s.a[0]) / s.q[0], py = (y - s.a[1]) / s.q[1], pz = (z - s.a[2]) / s.q[2]
    const t = s.len ? Math.min(1, Math.max(0, (px * s.ab[0] + py * s.ab[1] + pz * s.ab[2]) / s.len)) : 0
    return (Math.hypot(px - s.ab[0] * t, py - s.ab[1] * t, pz - s.ab[2] * t) - (s.r + (s.r2 - s.r) * t)) * s.m
  }
  const field = (x: number, y: number, z: number) => {
    let d = 1e9
    for (const s of parts) {
      const e = one(s, x, y, z)
      const h = Math.max(k - Math.abs(d - e), 0) / k
      d = Math.min(d, e) - (h * h * k) / 4
    }
    return d
  }

  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (const s of parts)
    for (let i = 0; i < 3; i++) {
      const R = Math.max(s.r, s.r2) * s.q[i] + k + cell * 2
      const end = s.a[i] + s.ab[i] * s.q[i]
      lo[i] = Math.min(lo[i], s.a[i] - R, end - R)
      hi[i] = Math.max(hi[i], s.a[i] + R, end + R)
    }
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / cell) + 1)
  const at = (x: number, y: number, z: number) => x + n[0] * (y + n[1] * z)
  const D = new Float32Array(n[0] * n[1] * n[2])
  for (let z = 0; z < n[2]; z++)
    for (let y = 0; y < n[1]; y++)
      for (let x = 0; x < n[0]; x++) D[at(x, y, z)] = field(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell)

  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = []
  const vert = new Int32Array(D.length).fill(-1)
  const c = new THREE.Color()
  for (let z = 0; z < n[2] - 1; z++)
    for (let y = 0; y < n[1] - 1; y++)
      for (let x = 0; x < n[0] - 1; x++) {
        let cnt = 0, sx = 0, sy = 0, sz = 0
        const v = (i: number) => D[at(x + (i & 1), y + ((i >> 1) & 1), z + ((i >> 2) & 1))]
        for (let i = 0; i < 8; i++)
          for (const bit of [1, 2, 4]) {
            if (i & bit) continue
            const d0 = v(i), d1 = v(i | bit)
            if (d0 < 0 === d1 < 0) continue
            const t = d0 / (d0 - d1)
            sx += (i & 1) + (bit === 1 ? t : 0)
            sy += ((i >> 1) & 1) + (bit === 2 ? t : 0)
            sz += ((i >> 2) & 1) + (bit === 4 ? t : 0)
            cnt++
          }
        if (!cnt) continue
        const X = lo[0] + (x + sx / cnt) * cell, Y = lo[1] + (y + sy / cnt) * cell, Z = lo[2] + (z + sz / cnt) * cell
        vert[at(x, y, z)] = pos.length / 3
        pos.push(X, Y, Z)
        const e = cell * 0.5
        const gx = field(X + e, Y, Z) - field(X - e, Y, Z)
        const gy = field(X, Y + e, Z) - field(X, Y - e, Z)
        const gz = field(X, Y, Z + e) - field(X, Y, Z - e)
        const L = Math.hypot(gx, gy, gz) || 1
        nor.push(gx / L, gy / L, gz / L)
        // Colour of the nearest part, softened where two parts meet.
        let d1 = 1e9, d2 = 1e9, c1 = parts[0].col, c2 = c1
        for (const s of parts) {
          const d = one(s, X, Y, Z)
          if (d < d1) (d2 = d1), (c2 = c1), (d1 = d), (c1 = s.col)
          else if (d < d2) (d2 = d), (c2 = s.col)
        }
        c.lerpColors(c2, c1, 0.5 + Math.min(0.5, (d2 - d1) / cell / 2))
        col.push(c.r, c.g, c.b)
      }

  const quad = (a: number, b: number, d: number, e: number, flip: boolean) =>
    flip ? idx.push(a, d, b, b, d, e) : idx.push(a, b, d, b, e, d)
  for (let z = 1; z < n[2] - 1; z++)
    for (let y = 1; y < n[1] - 1; y++)
      for (let x = 1; x < n[0] - 1; x++) {
        const s = D[at(x, y, z)] < 0
        if (s !== D[at(x + 1, y, z)] < 0)
          quad(vert[at(x, y - 1, z - 1)], vert[at(x, y, z - 1)], vert[at(x, y - 1, z)], vert[at(x, y, z)], !s)
        if (s !== D[at(x, y + 1, z)] < 0)
          quad(vert[at(x - 1, y, z - 1)], vert[at(x - 1, y, z)], vert[at(x, y, z - 1)], vert[at(x, y, z)], !s)
        if (s !== D[at(x, y, z + 1)] < 0)
          quad(vert[at(x - 1, y - 1, z)], vert[at(x, y - 1, z)], vert[at(x - 1, y, z)], vert[at(x, y, z)], !s)
      }

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  cache.set(key, g)
  return g
}
