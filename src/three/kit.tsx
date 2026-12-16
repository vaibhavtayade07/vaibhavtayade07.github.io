import { createContext, useContext, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import { useFrame, type GroupProps, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import baloo from '../assets/baloo.typeface.json'
import { CHAPTERS } from '../story'
import { reduced, scroll } from '../store'
import { clay, type Blob } from './clay'

export type V3 = [number, number, number]
export const INK = '#1B2150'
export const WHITE = '#FFFFFF'
export const RED = '#FF4B3E'
export const YELLOW = '#FFC928'
export const SKY = '#3DB5FF'
export const MINT = '#19C98B'
export const PINK = '#FF7AB8'
export const ORANGE = '#FF8A1F'
export const LIME = '#8EDB3A'
export const PAINT = [RED, YELLOW, SKY, MINT, PINK, ORANGE, LIME]
export const SKIN = '#C98A55'

/* Shared materials and geometries: hundreds of toys, a handful of GPU programs. */
const mats = new Map<string, THREE.MeshStandardMaterial>()
export function mat(c: string, glow = 0, opacity = 1) {
  const key = c + glow + '/' + opacity
  let m = mats.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, transparent: opacity < 1, opacity, depthWrite: opacity === 1 })
    if (glow) (m.emissive = new THREE.Color(c)), (m.emissiveIntensity = glow)
    mats.set(key, m)
  }
  return m
}
const clayMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })
const geos = new Map<string, THREE.BufferGeometry>()
export function geo<T extends THREE.BufferGeometry>(key: string, make: () => T) {
  if (!geos.has(key)) geos.set(key, make())
  return geos.get(key) as T
}

type Part = Omit<GroupProps, 'children'> & { p?: V3; rot?: V3; c?: string; glow?: number; opacity?: number; shadow?: boolean }
function Solid({ g, p, rot, c = WHITE, glow, opacity, shadow = true, ...rest }: Part & { g: THREE.BufferGeometry }) {
  return (
    <mesh geometry={g} material={mat(c, glow, opacity)} position={p} rotation={rot} castShadow={shadow && !opacity} receiveShadow dispose={null} {...(rest as object)} />
  )
}
/** Rounded box */
export const Box = ({ s, r = 0.08, ...o }: Part & { s: V3; r?: number }) => (
  <Solid g={geo(`b${s}/${r}`, () => new RoundedBoxGeometry(...s, 3, Math.min(r, Math.min(...s) / 2.01)))} {...o} />
)
/** Cylinder or cone */
export const Cyl = ({ r, r2 = r, h, n = 32, ...o }: Part & { r: number; r2?: number; h: number; n?: number }) => (
  <Solid g={geo(`c${r}/${r2}/${h}/${n}`, () => new THREE.CylinderGeometry(r2, r, h, n))} {...o} />
)
export const Ball = ({ r, ...o }: Part & { r: number }) => (
  <Solid g={geo(`s${r}`, () => new THREE.SphereGeometry(r, 24, 18))} {...o} />
)
export const Ring = ({ r, t, ...o }: Part & { r: number; t: number }) => (
  <Solid g={geo(`t${r}/${t}`, () => new THREE.TorusGeometry(r, t, 12, 40))} {...o} />
)
export const Clay = ({ id, blobs, k, cell, p, rot }: { id: string; blobs: Blob[]; k?: number; cell?: number; p?: V3; rot?: V3 }) => {
  const g = useMemo(() => clay(id, blobs, k, cell), [id])
  return <mesh geometry={g} material={clayMat} position={p} rotation={rot} castShadow receiveShadow dispose={null} />
}

const font = new FontLoader().parse(baloo as never)
export function word(text: string, size: number, depth: number) {
  return geo(`w${text}/${size}/${depth}`, () => {
    const bevel = Math.min(depth * 0.25, size * 0.04)
    const g = new TextGeometry(text, {
      font, size, depth, curveSegments: 5,
      bevelEnabled: depth > 0.1, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3,
    } as never)
    g.center()
    return g
  })
}
/** Solid letters, centred on p */
export const Word = ({ children, size = 0.5, depth = 0.06, ...o }: Part & { children: string; size?: number; depth?: number }) => (
  <Solid g={word(children, size, depth)} {...o} />
)

/** Small drawn textures for screens and paper. */
export function drawn(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const t = new THREE.CanvasTexture(el)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  draw(el.getContext('2d')!)
  return t
}

/** Sheet when flat, dart when folded. Five columns, front row and back row. */
export const FLAT: V3[] = [-0.5, -0.17, 0, 0.17, 0.5].flatMap((x): V3[] => [[x, 0, -0.7], [x, 0, 0.7]])
export const DART: V3[] = [
  [-0.05, 0.1, -1], [-0.72, 0.2, 0.7],
  [-0.03, 0.1, -1], [-0.09, 0.14, 0.7],
  [0, 0.04, -1.02], [0, -0.26, 0.66],
  [0.03, 0.1, -1], [0.09, 0.14, 0.7],
  [0.05, 0.1, -1], [0.72, 0.2, 0.7],
]
export function paperGeometry(points = FLAT) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(FLAT.flatMap(([x, , z]) => [x + 0.5, 0.5 - z / 1.4]), 2))
  g.setIndex([0, 2, 4, 6].flatMap((c) => [c, c + 1, c + 2, c + 2, c + 1, c + 3]))
  g.computeVertexNormals()
  return g
}
export const dart = () => geo('dart', () => paperGeometry(DART))

/* ---------- Island context and motion ---------- */

export const Isle = createContext<{ i: number; open: MutableRefObject<number> }>(null!)
const clamp = THREE.MathUtils.clamp

/** Every island sits further down the path, swinging left and right. */
export const place = (i: number) => new THREE.Vector3(Math.sin(i * 0.9) * 9, Math.sin(i * 1.7) * 1.6, -i * 32)

/** Runs each frame, only while this island is on stage. dt is huge with reduced motion so moves land at once. */
export function useStage(tick: (t: number, dt: number) => void) {
  const { open } = useContext(Isle)
  const still = useMemo(reduced, [])
  useFrame(({ clock }, dt) => {
    if (open.current > 0.01) tick(still ? 0 : clock.elapsedTime, still ? 10 : Math.min(dt, 0.05))
  })
}

const back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2

/** Pops its content up from the card, like a pop up book. `at` from 0 to 1 sets the order. */
export function Pop({ at = 0, children, ...rest }: GroupProps & { at?: number }) {
  const ref = useRef<THREE.Group>(null!)
  const { open } = useContext(Isle)
  useFrame(() => {
    const t = clamp((open.current - at * 0.55) / 0.45, 0, 1)
    ref.current.visible = t > 0.01
    ref.current.scale.setScalar(Math.max(back(t), 0.001))
  })
  return <group {...rest}><group ref={ref}>{children}</group></group>
}

/** Glides to whatever p, rot and s say. Scenes change state, this does the moving. */
export function Glide({ p = [0, 0, 0], rot = [0, 0, 0], s = 1, from, speed = 5, hop = 0, children, ...rest }: Omit<GroupProps, 'scale'> & {
  p?: V3; rot?: V3; s?: number; from?: V3; speed?: number; hop?: number
}) {
  const ref = useRef<THREE.Group>(null!)
  const now = useRef({ v: new THREE.Vector3(...(from ?? p)), s: from ? 0.001 : s })
  const goal = useMemo(() => new THREE.Vector3(), [])
  useStage((_, dt) => {
    const { damp } = THREE.MathUtils
    const { v } = now.current
    goal.set(...p)
    const far = v.distanceTo(goal)
    v.set(damp(v.x, p[0], speed, dt), damp(v.y, p[1], speed, dt), damp(v.z, p[2], speed, dt))
    ref.current.position.copy(v)
    ref.current.position.y += hop * Math.sin(Math.min(far, 1) * Math.PI * 0.5)
    ref.current.rotation.set(
      damp(ref.current.rotation.x, rot[0], speed, dt),
      damp(ref.current.rotation.y, rot[1], speed, dt),
      damp(ref.current.rotation.z, rot[2], speed, dt),
    )
    now.current.s = damp(now.current.s, s, speed * 1.4, dt)
    ref.current.scale.setScalar(Math.max(now.current.s, 0.001))
    ref.current.visible = now.current.s > 0.01
  })
  return <group ref={ref} position={from ?? p} rotation={rot} scale={from ? 0.001 : s} {...rest}>{children}</group>
}

/** Pointer cursor plus a tap handler that ignores drags and scrolls. */
export const tap = (run: () => void) => ({
  onClick: (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8) return
    e.stopPropagation()
    run()
  },
  onPointerOver: (e: ThreeEvent<PointerEvent>) => (e.stopPropagation(), void ((e.nativeEvent.target as HTMLElement).style.cursor = 'pointer')),
  onPointerOut: (e: ThreeEvent<PointerEvent>) => void ((e.nativeEvent.target as HTMLElement).style.cursor = ''),
})

/** A storyboard frame: white card, coloured picture, caption in the margin. The scene pops out of it. */
export function Island({ i, children }: { i: number; children: ReactNode }) {
  const open = useRef(0)
  const all = useRef<THREE.Group>(null!)
  const scene = useRef<THREE.Group>(null!)
  const c = CHAPTERS[i]
  const at = useMemo(() => place(i), [i])
  useFrame(() => {
    const d = Math.abs(scroll.p - i)
    open.current = clamp((0.66 - d) / 0.42, 0, 1)
    all.current.visible = d < 2.2
    scene.current.visible = open.current > 0.01
  })
  return (
    <Isle.Provider value={{ i, open }}>
      <group ref={all} position={at}>
        <Box s={[15, 0.4, 12.2]} r={0.2} p={[0, -0.32, 0.9]} />
        <Box s={[14, 0.16, 9.4]} r={0.08} p={[0, -0.08, 0]} c={c.ground} />
        <Word p={[-6.9 + c.short.length * 0.21, -0.1, 5.7]} rot={[-Math.PI / 2, 0, 0]} size={0.62} depth={0.04} c={INK}>{c.short.toUpperCase()}</Word>
        <group ref={scene}>{children}</group>
      </group>
    </Isle.Provider>
  )
}

/* ---------- The cast ---------- */

/** An AI agent. */
export function Bot({ c = SKY, wave = false, carry = false, look = 0, jump = 0, ...rest }: GroupProps & {
  c?: string; wave?: boolean; carry?: boolean; look?: number; jump?: number
}) {
  const body = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const eyes = useRef<THREE.Group>(null!)
  const l = useRef<THREE.Group>(null!)
  const r = useRef<THREE.Group>(null!)
  const seed = useMemo(() => Math.random() * 10, [])
  const hop = useRef({ n: jump, v: 0, y: 0 })
  useStage((t, dt) => {
    const h = hop.current
    if (h.n !== jump) (h.n = jump), (h.v = 5.5)
    h.v -= 18 * dt
    h.y = Math.max(0, h.y + h.v * dt)
    body.current.position.y = h.y + Math.sin(t * 2.4 + seed) * 0.035
    head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, look + Math.sin(t * 0.7 + seed) * 0.25, 4, dt)
    eyes.current.scale.y = (t + seed) % 3.7 < 0.12 ? 0.1 : 1
    const up = carry ? -1.35 : 0
    l.current.rotation.set(up, 0, wave ? -2.5 + Math.sin(t * 9) * 0.35 : -0.15)
    r.current.rotation.set(up, 0, h.y > 0.05 ? 2.4 : 0.15)
  })
  return (
    <group {...rest}>
      <group ref={body}>
        <Box s={[0.34, 0.24, 0.5]} p={[-0.24, 0.12, 0.04]} c={INK} />
        <Box s={[0.34, 0.24, 0.5]} p={[0.24, 0.12, 0.04]} c={INK} />
        <Box s={[0.94, 0.78, 0.72]} r={0.2} p={[0, 0.62, 0]} c={c} />
        <Cyl r={0.1} h={0.05} p={[0, 0.66, 0.36]} rot={[Math.PI / 2, 0, 0]} c={WHITE} />
        <group ref={head} position={[0, 1.36, 0]}>
          <Box s={[1.12, 0.8, 0.82]} r={0.24} c={c} />
          <Box s={[0.88, 0.5, 0.1]} r={0.05} p={[0, 0, 0.4]} c={INK} />
          <group ref={eyes}>
            <Box s={[0.14, 0.24, 0.06]} r={0.03} p={[-0.19, 0, 0.45]} glow={0.6} />
            <Box s={[0.14, 0.24, 0.06]} r={0.03} p={[0.19, 0, 0.45]} glow={0.6} />
          </group>
          <Cyl r={0.035} h={0.3} p={[0, 0.5, 0]} c={INK} />
          <Ball r={0.11} p={[0, 0.7, 0]} c={c === YELLOW ? RED : YELLOW} />
        </group>
        <group ref={l} position={[-0.54, 0.86, 0]}><Box s={[0.2, 0.56, 0.24]} r={0.1} p={[0, -0.24, 0]} c={INK} /></group>
        <group ref={r} position={[0.54, 0.86, 0]}><Box s={[0.2, 0.56, 0.24]} r={0.1} p={[0, -0.24, 0]} c={INK} /></group>
      </group>
    </group>
  )
}

export const HAIR = '#20141C'
const head = (y: number, z = 0): Blob[] => [
  { a: [0, y, z], r: 0.3, c: SKIN, q: [1, 1.08, 1] },
  { a: [0, y + 0.16, z - 0.07], r: 0.3, c: HAIR, q: [1.04, 0.86, 1.02] },
  { a: [-0.13, y + 0.32, z + 0.14], b: [0.16, y + 0.35, z + 0.1], r: 0.1, c: HAIR },
]
const standing: Blob[] = [
  { a: [-0.15, 0.1, 0.06], b: [-0.15, 0.1, 0.16], r: 0.12, c: WHITE },
  { a: [0.15, 0.1, 0.06], b: [0.15, 0.1, 0.16], r: 0.12, c: WHITE },
  { a: [-0.15, 0.22, 0], b: [-0.13, 0.72, 0], r: 0.13, r2: 0.16, c: INK },
  { a: [0.15, 0.22, 0], b: [0.13, 0.72, 0], r: 0.13, r2: 0.16, c: INK },
  { a: [0, 0.84, 0], b: [0, 1.2, 0], r: 0.3, r2: 0.25, c: RED, q: [1, 1, 0.8] },
  { a: [0, 1.38, 0], r: 0.11, c: SKIN },
  ...head(1.72),
]
const sitting: Blob[] = [
  { a: [-0.16, 0.16, 0.08], b: [-0.16, 0.16, 0.6], r: 0.16, r2: 0.13, c: INK },
  { a: [0.16, 0.16, 0.08], b: [0.16, 0.16, 0.6], r: 0.16, r2: 0.13, c: INK },
  { a: [-0.16, 0.06, 0.66], b: [-0.16, -0.36, 0.68], r: 0.12, c: INK },
  { a: [0.16, 0.06, 0.66], b: [0.16, -0.36, 0.68], r: 0.12, c: INK },
  { a: [-0.16, -0.46, 0.74], r: 0.14, c: WHITE },
  { a: [0.16, -0.46, 0.74], r: 0.14, c: WHITE },
  { a: [0, 0.3, 0], b: [0, 0.68, 0], r: 0.3, r2: 0.25, c: RED, q: [1, 1, 0.8] },
  { a: [0, 0.86, 0], r: 0.11, c: SKIN },
  ...head(1.2, 0.02),
]
const arm: Blob[] = [
  { a: [0, 0, 0], b: [0, -0.42, 0], r: 0.11, r2: 0.1, c: RED },
  { a: [0, -0.54, 0], r: 0.1, c: SKIN },
]

/** Vaibhav, in the red hoodie. Find him on every card. */
export function Me({ pose = 'stand', ...rest }: GroupProps & { pose?: 'stand' | 'wave' | 'aim' | 'read' | 'point' }) {
  const sit = pose === 'read'
  const l = useRef<THREE.Group>(null!)
  const r = useRef<THREE.Group>(null!)
  const all = useRef<THREE.Group>(null!)
  useStage((t, dt) => {
    const { damp } = THREE.MathUtils
    all.current.scale.y = 1 + Math.sin(t * 2) * 0.012
    const [lx, lz, rx, rz] = {
      stand: [0, -0.22, 0, 0.22],
      wave: [0, -0.22, 0, 2.6 + Math.sin(t * 8) * 0.3],
      aim: [-1.5, 0.5, -1.45, -0.15],
      read: [-1.0, 0.25, -1.0, -0.25],
      point: [0, -0.22, -1.5, 0.1],
    }[pose]
    l.current.rotation.set(damp(l.current.rotation.x, lx, 8, dt), 0, damp(l.current.rotation.z, lz, 8, dt))
    r.current.rotation.set(damp(r.current.rotation.x, rx, 8, dt), 0, damp(r.current.rotation.z, rz, 12, dt))
  })
  const y = sit ? 0.74 : 1.24
  const eyes = sit ? 1.2 : 1.72
  return (
    <group {...rest}>
      <group ref={all}>
        <Clay id={sit ? 'sit' : 'stand'} blobs={sit ? sitting : standing} k={0.05} cell={0.036} />
        {[-0.11, 0.11].map((x) => <Ball key={x} r={0.042} p={[x, eyes, 0.285]} c={INK} />)}
        <group ref={l} position={[-0.31, y, 0]}><Clay id="arm" blobs={arm} k={0.05} cell={0.04} /></group>
        <group ref={r} position={[0.31, y, 0]}><Clay id="arm" blobs={arm} k={0.05} cell={0.04} /></group>
      </group>
    </group>
  )
}

const crown = (c: string): Blob[] => [
  { a: [0, 1.9, 0], r: 0.85, c },
  { a: [-0.5, 1.6, 0.15], r: 0.55, c },
  { a: [0.55, 1.65, -0.1], r: 0.58, c },
  { a: [0.1, 2.5, 0.05], r: 0.55, c },
  { a: [0, 0, 0], b: [0, 1.4, 0], r: 0.2, r2: 0.14, c: '#8A4B2A' },
]
export const Tree = ({ c = MINT, ...rest }: GroupProps & { c?: string }) => (
  <group {...rest}><Clay id={'tree' + c} blobs={crown(c)} k={0.25} cell={0.11} /></group>
)

/** A stack of paper, slightly untidy. */
export const Stack = ({ n = 8, ...rest }: GroupProps & { n?: number }) => (
  <group {...rest}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} s={[1.1, 0.13, 1.42]} r={0.03} p={[Math.sin(i * 5.1) * 0.06, 0.07 + i * 0.145, Math.cos(i * 3.3) * 0.05]}
        rot={[0, Math.sin(i * 2.7) * 0.14, 0]} c={i % 4 === 3 ? PAINT[(i + 1) % PAINT.length] : WHITE} />
    ))}
  </group>
)
