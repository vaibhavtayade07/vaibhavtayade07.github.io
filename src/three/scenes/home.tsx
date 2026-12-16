import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { PLAYABLE } from '../../story'
import { act, say, useActor, useStory } from '../../store'
import type { Blob } from '../clay'
import { Ball, Bot, Box, Clay, Cyl, Glide, INK, LIME, Me, MINT, ORANGE, PAINT, PINK, Pop, RED, SKY, Tree, WHITE, Word, YELLOW, dart, geo, mat, tap, useStage } from '../kit'
import { Burst, Hop, Live } from './parts'

/* ---------- Off the clock ---------- */
const GREY = '#8FA6D4'
const PINE = '#0FA36F'
const elephant: Blob[] = [
  { a: [0, 2.05, -0.55], b: [0, 2.15, 0.45], r: 1.12, r2: 1.02, c: GREY },
  { a: [0, 2.85, 1.45], r: 0.8, c: GREY, q: [0.95, 1.08, 1] },
  { a: [0, 2.6, 1.95], b: [0, 2.2, 2.2], r: 0.46, r2: 0.36, c: GREY },
  ...([[-0.6, 0.65], [0.6, 0.65], [-0.6, -1.05], [0.6, -1.05]] as const).flatMap(([x, z]): Blob[] => [
    { a: [x, 1.4, z], b: [x, 0.3, z], r: 0.42, r2: 0.36, c: GREY },
    { a: [x, 0.16, z + 0.16], r: 0.26, c: '#DCE6FB', q: [1.2, 0.55, 1] },
  ]),
  { a: [0, 2.3, -1.6], b: [0, 1.4, -1.95], r: 0.08, r2: 0.06, c: GREY },
  { a: [0, 1.3, -1.98], r: 0.13, c: INK },
  { a: [-0.42, 2.35, 1.95], b: [-0.5, 1.95, 2.5], r: 0.11, r2: 0.05, c: WHITE },
  { a: [0.42, 2.35, 1.95], b: [0.5, 1.95, 2.5], r: 0.11, r2: 0.05, c: WHITE },
]
const ear: Blob[] = [
  { a: [0.8, -0.1, 0], r: 0.95, c: GREY, q: [1, 1.2, 0.13] },
  { a: [0.8, -0.14, 0.1], r: 0.68, c: '#FFA9CF', q: [1, 1.2, 0.1] },
]
const FUR = '#E08A42'
const BARK = '#8A4B2A'
const deer: Blob[] = [
  { a: [0, 1.05, -0.4], b: [0, 1.08, 0.35], r: 0.32, r2: 0.28, c: FUR },
  { a: [0, 1.2, 0.42], b: [0, 1.75, 0.66], r: 0.17, r2: 0.13, c: FUR },
  { a: [0, 1.86, 0.72], b: [0, 1.78, 1], r: 0.18, r2: 0.1, c: FUR },
  ...([[-0.17, 0.3], [0.17, 0.3], [-0.17, -0.42], [0.17, -0.42]] as const).map(([x, z]): Blob => ({ a: [x, 0.95, z], b: [x, 0.07, z], r: 0.1, r2: 0.065, c: '#B5622E' })),
  ...[-1, 1].flatMap((s): Blob[] => [
    { a: [s * 0.1, 2, 0.66], b: [s * 0.3, 2.5, 0.5], r: 0.045, c: BARK },
    { a: [s * 0.22, 2.3, 0.58], b: [s * 0.42, 2.42, 0.72], r: 0.04, c: BARK },
    { a: [s * 0.17, 1.93, 0.64], b: [s * 0.32, 1.96, 0.58], r: 0.06, c: FUR },
  ]),
  { a: [0, 1.22, -0.72], r: 0.1, c: WHITE },
]
/** Bottom of the pile first. */
const READING = [
  ['THE PRINCE', 'The Prince, Niccolò Machiavelli', RED],
  ['CRIME AND PUNISHMENT', 'Crime and Punishment, Fyodor Dostoevsky', INK],
  ['BEYOND GOOD AND EVIL', 'Beyond Good and Evil, Friedrich Nietzsche', MINT],
  ['GREAT SHORT WORKS', 'Great Short Works, Fyodor Dostoevsky', ORANGE],
  ['THE STRANGER', 'The Stranger, Albert Camus', SKY],
  ['THE METAMORPHOSIS', 'The Metamorphosis, Franz Kafka', PINK],
  ['MEDITATIONS', 'Meditations, Marcus Aurelius', YELLOW],
]

const LINKS = 26
function Elephant({ splash }: { splash: number }) {
  const trunk = useRef<THREE.InstancedMesh>(null!)
  const ears = useRef<THREE.Group>(null!)
  const st = useRef({ n: splash, t: 99, up: 0 })
  const o = useMemo(() => new THREE.Object3D(), [])
  useStage((t, dt) => {
    const s = st.current
    if (s.n !== splash) (s.n = splash), (s.t = 0)
    s.t += Math.min(dt, 0.05)
    s.up = THREE.MathUtils.damp(s.up, s.t < 2.2 ? 1 : 0, 5, dt)
    // The trunk is a chain: each link turns a little more than the one before it.
    let y = 2.25, z = 2.2, a = -1.2
    for (let i = 0; i < LINKS; i++) {
      a += THREE.MathUtils.lerp(i > 16 ? 0.118 : -0.022, i > 15 ? 0.025 : 0.125, s.up) + Math.sin(t * 1.5 + i * 0.25) * 0.008
      y += Math.sin(a) * 0.115
      z += Math.cos(a) * 0.115
      o.position.set(Math.sin(t * 0.9 + i * 0.12) * 0.004 * i, y, z)
      o.scale.setScalar(0.36 - i * 0.0085)
      o.updateMatrix()
      trunk.current.setMatrixAt(i, o.matrix)
    }
    trunk.current.instanceMatrix.needsUpdate = true
    const flap = Math.sin(t * (s.up > 0.3 ? 9 : 1.8)) * 0.14 + 0.2
    ears.current.children[0].rotation.y = flap
    ears.current.children[1].rotation.y = Math.PI - flap
  })
  return (
    <>
      <Clay id="elephant" blobs={elephant} k={0.28} cell={0.085} />
      {[-0.6, 0.6].map((x) => <group key={x} position={[x, 3.05, 1.98]}><Ball r={0.1} c={INK} /><Ball r={0.035} p={[x * 0.06, 0.04, 0.08]} glow={0.5} /></group>)}
      <instancedMesh ref={trunk} args={[geo('trunk', () => new THREE.SphereGeometry(1, 18, 14)), mat(GREY), LINKS]} castShadow frustumCulled={false} dispose={null} />
      <group ref={ears} position={[0, 3, 1.2]}>
        <group position={[0.6, 0, 0]}><Clay id="ear" blobs={ear} k={0.08} cell={0.06} /></group>
        <group position={[-0.6, 0, 0]}><Clay id="ear" blobs={ear} k={0.08} cell={0.06} /></group>
      </group>
    </>
  )
}

export function Forest() {
  const [splash, setSplash] = useState(0)
  const [book, setBook] = useState(-1)
  useActor('forest', (a) => {
    if (a === 'splash') {
      setSplash(splash + 1)
      return say('forest', 'Bath time.')
    }
    const b = book <= 0 ? READING.length - 1 : book - 1
    setBook(b)
    say('forest', READING[b][1])
  })
  return (
    <>
      <Pop at={0.15} position={[2.2, 0, -0.9]} rotation={[0, 0.35, 0]}>
        <group {...tap(() => act('forest', 'splash'))}><Elephant splash={splash} /></group>
        <Burst n={splash} from={[0, 4.5, 4.1]} dir={[0, 5, 1.2]} spread={2.6} count={90} life={2.6} colors={[SKY, WHITE, '#8BD6FF']} geometry={geo('drop', () => new THREE.SphereGeometry(0.11, 8, 6))} />
      </Pop>
      <Pop at={0.35} position={[-3.6, 0, 0.6]} rotation={[0, 0.12, 0]}>
        {READING.map(([t, , c], i) => (
          <Glide key={t} p={[Math.sin(i * 4.2) * 0.12, 0.25 + i * 0.47, book === i ? 1.2 : 0]} rot={[0, Math.sin(i * 2.9) * 0.1, 0]} speed={6}>
            <group {...tap(() => act('forest', 'book'))}>
              <Box s={[3.7, 0.44, 2.3]} r={0.1} c={c} />
              <Word size={0.25} depth={0.03} p={[0, 0, 1.16]} c={c === YELLOW ? INK : WHITE}>{t}</Word>
            </group>
          </Glide>
        ))}
        <Me pose="read" position={[-0.2, 3.26, -0.1]} rotation={[0, 0.15, 0]} scale={1.15} />
        <group position={[-0.1, 3.92, 0.62]} rotation={[-0.7, 0.15, 0]}>
          <Box s={[0.5, 0.06, 0.62]} r={0.02} p={[-0.25, 0, 0]} rot={[0, 0, -0.22]} /><Box s={[0.5, 0.06, 0.62]} r={0.02} p={[0.25, 0, 0]} rot={[0, 0, 0.22]} />
        </group>
      </Pop>
      {([[-6, -3.4, 1.35, MINT], [-3.6, -3.9, 1.6, PINE], [-0.9, -3.8, 1.3, LIME], [5.4, -3.8, 1.5, PINE], [6.3, -1.4, 1.1, LIME]] as const).map(([x, z, s, c], i) => (
        <Pop key={i} at={0.3 + i * 0.06} position={[x, 0, z]}><Tree c={c} scale={s} rotation={[0, i, 0]} /></Pop>
      ))}
      <Pop at={0.6} position={[-0.6, 0, 3]}><Cyl r={1.15} h={0.08} n={40} p={[0, 0.02, 0]} c={SKY} /><Cyl r={0.8} h={0.08} n={40} p={[0.1, 0.03, 0]} c={'#8BD6FF'} /></Pop>
      <Pop at={0.65} position={[5.6, 0, 2.2]} rotation={[0, -0.8, 0]}><Hop><Clay id="deer" blobs={deer} k={0.08} cell={0.05} /></Hop></Pop>
      {Array.from({ length: 16 }, (_, i) => (
        <Pop key={i} at={0.5 + i * 0.02} position={[Math.sin(i * 12.9) * 6.4, 0, 2 + Math.cos(i * 7.7) * 2.2]}>
          <Cyl r={0.03} h={0.34} p={[0, 0.17, 0]} c={PINE} /><Ball r={0.13} p={[0, 0.4, 0]} c={PAINT[i % 5]} />
        </Pop>
      ))}
      {[0, 1, 2].map((i) => (
        <Live key={i} run={(g, t) => {
          const a = t * 0.45 + i * 0.5
          g.position.set(Math.cos(a) * (4 + i), 6 + Math.sin(t + i) * 0.4, -1 + Math.sin(a) * 2.6)
          g.rotation.y = -a - Math.PI
        }}><mesh geometry={dart()} material={mat(WHITE, 0.3)} scale={0.5} dispose={null} /></Live>
      ))}
    </>
  )
}

/* ---------- Your turn ---------- */
export function Contact() {
  const [n, setN] = useState(0)
  const all = useStory((s) => Object.keys(s.played).length === PLAYABLE)
  useActor('contact', () => {
    setN(n + 1)
    say('contact', 'One of those could be yours.')
  })
  return (
    <>
      {[...'HELLO'].map((l, i) => (
        <Pop key={i} at={i * 0.08} position={[(i - 2) * 2.1 - 1, 2.35, -2.6 + Math.abs(i - 2) * 0.15]} rotation={[0, (2 - i) * 0.07, 0]}>
          <Hop n={n}><Word size={2.75} depth={0.85} c={[SKY, WHITE, MINT, PINK, WHITE][i]}>{l}</Word></Hop>
        </Pop>
      ))}
      {[0, 1, 2, 3].map((i) => <Pop key={i} at={i * 0.04}><Box s={[11.4 - i * 0.12, 0.24, 2.6]} r={0.05} p={[Math.sin(i * 9) * 0.08 - 1, 0.13 + i * 0.26, -2.6]} c={i === 1 ? SKY : WHITE} /></Pop>)}
      <Pop at={0.4} position={[5.2, 0, 0.6]} rotation={[0, -0.2, 0]}>
        <group {...tap(() => act('contact', 'throw'))}>
          <Box s={[0.4, 1.3, 0.4]} p={[0, 0.65, 0]} c={'#A8612F'} />
          <Box s={[1.7, 1, 2.1]} r={0.1} p={[0, 1.7, 0]} c={RED} />
          <Cyl r={0.85} h={2.1} p={[0, 2.15, 0]} rot={[Math.PI / 2, 0, 0]} c={RED} />
          <Box s={[1.1, 0.14, 0.1]} r={0.04} p={[0, 2.15, 1.06]} c={INK} />
          <Glide p={[0.92, 2.1, -0.3]} rot={[n % 2 ? 0 : -1.3, 0, 0]} speed={7}><Box s={[0.12, 1, 0.14]} p={[0, 0.4, 0]} c={YELLOW} /><Box s={[0.12, 0.4, 0.5]} p={[0, 0.8, 0.2]} c={YELLOW} /></Glide>
        </group>
      </Pop>
      <Pop at={0.5} position={[0.7, 0, 2.4]}><Me pose="wave" scale={1.3} /></Pop>
      {([[-3.9, 3.3, SKY], [-2.3, 2.2, MINT], [-0.8, 1, YELLOW], [3, 2.6, PINK]] as const).map(([x, z, c], i) => (
        <Pop key={i} at={0.5 + i * 0.07} position={[x, 0, z]}><Bot c={c} wave jump={n} rotation={[0, x * -0.06, 0]} /></Pop>
      ))}
      {all && <Pop><Glide p={[-5.5, 0, 1.2]} from={[-5.5, 9, 1.2]} speed={4}><group rotation={[0, 0.45, 0]} scale={0.72}><Elephant splash={n} /></group></Glide></Pop>}
      <Burst n={n} from={[5.2, 3, 0.6]} dir={[-0.6, 9, 0.6]} spread={6} g={7} count={46} life={3.2} size={0.62} colors={PAINT} geometry={dart()} />
    </>
  )
}
