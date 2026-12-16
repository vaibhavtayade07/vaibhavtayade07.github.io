import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { GroupProps } from '@react-three/fiber'
import { mat, tap, useStage, WHITE, type V3 } from '../kit'

/** Jumps and spins each time n changes, or when tapped. */
export function Hop({ n = 0, onTap, children, ...rest }: GroupProps & { n?: number; onTap?: () => void }) {
  const ref = useRef<THREE.Group>(null!)
  const h = useRef({ n, v: 0, y: 0, spin: 0 })
  const go = () => ((h.current.v = 8), (h.current.spin += Math.PI * 2))
  useStage((_, dt) => {
    const o = h.current
    if (o.n !== n) (o.n = n), go()
    o.v -= 22 * dt
    o.y = Math.max(0, o.y + o.v * dt)
    if (!o.y) o.v = 0
    ref.current.position.y = o.y
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, o.spin, 6, dt)
  })
  return (
    <group {...rest} {...tap(() => (go(), onTap?.()))}>
      <group ref={ref}>{children}</group>
    </group>
  )
}

/** Throws instances from a point each time n changes. Gravity brings them down. */
export function Burst({ n, from, dir, count = 40, spread = 1, g = 9, size = 1, geometry, colors = [WHITE], life = 2.2 }: {
  n: number; from: V3; dir: V3; count?: number; spread?: number; g?: number; size?: number
  geometry: THREE.BufferGeometry; colors?: string[]; life?: number
}) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const st = useRef({ n, t: 99 })
  const v = useMemo(
    () => Array.from({ length: count }, () => ({
      d: new THREE.Vector3(...dir).add(new THREE.Vector3().randomDirection().multiplyScalar(spread * Math.cbrt(Math.random()))),
      w: Math.random() * 0.35,
      r: Math.random() * 6,
    })),
    [],
  )
  const o = useMemo(() => new THREE.Object3D(), [])
  const paint = (m: THREE.InstancedMesh | null) => {
    if (!m) return
    ref.current = m
    v.forEach((_, i) => m.setColorAt(i, new THREE.Color(colors[i % colors.length])))
  }
  useStage((_, dt) => {
    const s = st.current
    if (s.n !== n) (s.n = n), (s.t = 0)
    ref.current.visible = s.t < life
    if (!ref.current.visible) return
    s.t += dt
    v.forEach((p, i) => {
      const t = Math.max(0, s.t - p.w)
      o.position.set(from[0] + p.d.x * t, from[1] + p.d.y * t - (g * t * t) / 2, from[2] + p.d.z * t)
      o.rotation.set(p.r + t * 3, p.r * 2 + t * 2, 0)
      o.scale.setScalar(t === 0 || o.position.y < 0 ? 0.0001 : size * Math.min(1, (life - s.t) * 3))
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={paint} args={[geometry, mat(WHITE), count]} frustumCulled={false} castShadow />
}

/** Runs a callback on a group every frame, for wheels, rotors and other idle motion. */
export function Live({ run, children, ...rest }: GroupProps & { run: (g: THREE.Group, t: number, dt: number) => void; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null!)
  useStage((t, dt) => run(ref.current, t, dt))
  return <group ref={ref} {...rest}>{children}</group>
}
