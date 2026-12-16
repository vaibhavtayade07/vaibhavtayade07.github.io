import { useRef, useState } from 'react'
import * as THREE from 'three'
import { act, say, useActor, useSteps } from '../../store'
import {
  Ball, Bot, Box, Clay, Cyl, Glide, HAIR, INK, LIME, Me, MINT, ORANGE, PAINT, PINK, Pop, RED, Ring, SKIN, SKY, Stack, Tree, WHITE, Word, YELLOW,
  geo, mat, tap, type V3,
} from '../kit'
import type { Blob } from '../clay'
import { Burst, Hop, Live } from './parts'

/* ---------- Hello ---------- */
export function Start() {
  const [n, setN] = useState(0)
  return (
    <>
      {[...'VAIBHAV'].map((l, i) => (
        <Pop key={i} at={i * 0.1} position={[(i - 3) * 1.84, 2.35, -2.5 + Math.abs(i - 3) * 0.2]} rotation={[0, (3 - i) * 0.07, 0]}>
          <Hop n={0}><Word size={2.75} depth={0.85} c={[RED, WHITE, SKY, MINT, PINK, WHITE, SKY][i]}>{l}</Word></Hop>
        </Pop>
      ))}
      {[0, 1, 2, 3].map((i) => <Pop key={i} at={i * 0.04}><Box s={[13.3 - i * 0.12, 0.24, 2.6]} r={0.05} p={[Math.sin(i * 9) * 0.08, 0.13 + i * 0.26, -2.5]} rot={[0, Math.sin(i * 5) * 0.012, 0]} c={i === 1 ? YELLOW : WHITE} /></Pop>)}
      <Pop at={0.5} position={[-3.6, 0, 1.6]}><Me pose="wave" scale={1.25} /></Pop>
      <Pop at={0.6} position={[-0.9, 0, 1.9]}>
        <group {...tap(() => setN(n + 1))}>
          <Bot c={YELLOW} carry jump={n} rotation={[0, 0.2, 0]} />
          <Stack n={3} position={[0.1, 0.72, 0.75]} scale={0.8} />
        </group>
      </Pop>
      <Pop at={0.75} position={[2.4, 0, 2.2]}><Stack n={9} /></Pop>
      <Pop at={0.8} position={[4.2, 0, 1.6]}><Stack n={4} rotation={[0, 0.4, 0]} /></Pop>
      <Pop at={0.9} position={[5.8, 0, 2.5]}><Stack n={2} rotation={[0, -0.3, 0]} /></Pop>
      <Pop at={0.95} position={[4.25, 0.66, 1.6]}><Bot c={SKY} scale={0.8} rotation={[0, -0.35, 0]} wave /></Pop>
    </>
  )
}

/* ---------- About me: a head you can open ---------- */
const bowl = () => geo('bowl', () => new THREE.SphereGeometry(1.6, 48, 32, 0, Math.PI * 2, 1.08, Math.PI - 1.08))
const lid = () => geo('lid', () => new THREE.SphereGeometry(1.7, 48, 20, 0, Math.PI * 2, 0, 1.12))
const nape = () => geo('nape', () => new THREE.SphereGeometry(1.69, 40, 16, Math.PI - 0.1, Math.PI + 0.2, 1.08, 0.75))
const BRAIN: Blob[] = Array.from({ length: 30 }, (_, i) => {
  const side = i % 2 ? 1 : -1, n = i >> 1
  const y = 0.12 + (n / 15) * 0.86, w = Math.sqrt(1 - y * y), a = n * 2.4
  return { a: [side * 0.5 + Math.cos(a) * w * 0.5, y * 0.85, Math.sin(a) * w * 0.95], r: 0.31, c: n % 3 ? '#FF8FC2' : '#FF6FAE' }
})
const THOUGHTS = [
  ['cap', 'COEP Pune, Computer Science, class of 2027.'],
  ['bot', 'I build AI agents and AI systems.'],
  ['column', 'Philosophy fascinates me. My shelf has Dostoevsky, Camus and Nietzsche.'],
  ['psi', 'Psychology fascinates me. How people think, and how they feel.'],
]
export function AboutMe() {
  const [on, setOn] = useState(-1)
  const [n, setN] = useState(0)
  useActor('me', (what) => {
    const hit = THOUGHTS.findIndex(([id]) => id === what)
    const next = hit < 0 ? (on + 1) % THOUGHTS.length : hit
    setOn(next)
    setN(n + 1)
    say('me', THOUGHTS[next][1])
  })
  const thought = (i: number) => ({ s: on === i ? 1.3 : 1, speed: 6 })
  const pick = (i: number) => ({ n: on === i ? n : 0, onTap: () => act('me', THOUGHTS[i][0]) })
  return (
    <>
      <Pop position={[0, 0, -1.4]} rotation={[0, -0.12, 0]}>
        <Clay id="bust" blobs={[
          { a: [-1.15, 0.42, 0], b: [1.15, 0.42, 0], r: 0.72, c: RED, q: [1, 1, 0.95] },
          { a: [-0.75, 1.02, -0.3], b: [0.75, 1.02, -0.3], r: 0.36, c: '#E23C30' },
          { a: [0, 0.9, 0.05], b: [0, 1.5, 0.05], r: 0.5, c: SKIN },
        ]} k={0.16} cell={0.08} />
        {[-0.3, 0.3].map((x) => <Cyl key={x} r={0.05} h={0.6} p={[x, 0.62, 0.74]} rot={[-0.1, 0, 0]} />)}
        <Live position={[0, 2.75, 0]} run={(g, t) => void (g.rotation.set(Math.sin(t * 0.9) * 0.03, Math.sin(t * 0.6) * 0.12, 0))}>
          <group {...tap(() => act('me', 'open'))}>
            <mesh geometry={bowl()} material={mat(SKIN)} castShadow receiveShadow dispose={null} />
            <mesh geometry={nape()} material={mat(HAIR)} castShadow dispose={null} />
            <Cyl r={1.4} h={0.04} n={48} p={[0, 0.76, 0]} c={'#7A2E55'} />
            <Live position={[0, 0.62, 0]} run={(g, t) => void g.scale.setScalar(1 + Math.sin(t * 2.2) * 0.02)}>
              <Clay id="brain" blobs={BRAIN} k={0.05} cell={0.055} />
            </Live>
            <Glide p={[0, 0.74, -1.5]} rot={[on < 0 ? -0.62 : -0.95, 0, 0]} speed={5}>
              <group position={[0, -0.74, 1.5]}>
                <mesh geometry={lid()} material={mat(HAIR)} castShadow dispose={null} />
                <Cyl r={1.52} h={0.05} n={48} p={[0, 0.77, 0]} c={'#7A2E55'} />
                <Clay id="quiff" blobs={[{ a: [-0.75, 1.3, 0.85], b: [0.85, 1.5, 0.7], r: 0.42, c: HAIR }, { a: [0.2, 1.55, 0.9], b: [1.05, 1.25, 0.65], r: 0.34, c: HAIR }]} k={0.2} cell={0.09} />
              </group>
            </Glide>
            <Live position={[0, 0.02, 0]} run={(g, t) => void (g.scale.y = (t + 1) % 4.1 < 0.13 ? 0.1 : 1)}>
              {[-0.56, 0.56].map((x) => <group key={x}><Ball r={0.2} p={[x, 0, 1.45]} c={INK} /><Ball r={0.065} p={[x + 0.07, 0.08, 1.63]} glow={0.5} /></group>)}
            </Live>
            {[-1, 1].map((x) => <Box key={x} s={[0.5, 0.11, 0.14]} r={0.05} p={[x * 0.56, 0.42, 1.5]} rot={[0, x * 0.35, x * -0.1]} c={HAIR} />)}
            {[-1, 1].map((x) => <Clay key={x} id={`ear${x}`} blobs={[{ a: [x * 1.6, -0.1, 0], r: 0.34, c: SKIN, q: [0.6, 1.1, 0.9] }]} cell={0.07} />)}
            <Ball r={0.17} p={[0, -0.3, 1.6]} c={'#BD7C48'} />
            <mesh geometry={geo('smile', () => new THREE.TorusGeometry(0.42, 0.055, 10, 24, Math.PI * 0.8))} material={mat(INK)} position={[0, -0.48, 1.42]} rotation={[0.28, 0, Math.PI * 1.1]} dispose={null} />
          </group>
        </Live>
      </Pop>

      {([[-1.9, 4.1, -1.2, 0.11], [-2.4, 4.2, -1.1, 0.16], [2, 4.1, -1.3, 0.11], [2.5, 4.2, -1.3, 0.16]] as const).map(([x, y, z, r]) => (
        <Pop key={x} at={0.5} position={[x, y, z]}><Ball r={r} /></Pop>
      ))}
      <Pop at={0.55} position={[-3.9, 3.9, -1]}>
        <Live run={(g, t) => void (g.position.y = Math.sin(t * 1.3) * 0.12)}><Glide {...thought(0)}><Hop {...pick(0)}>
          <group rotation={[0.42, 0.5, 0]}>
            <Cyl r={0.62} r2={0.56} h={0.5} p={[0, -0.28, 0]} c={'#2A3276'} />
            <Box s={[1.8, 0.12, 1.8]} r={0.04} c={INK} />
            <Ball r={0.1} p={[0, 0.1, 0]} c={YELLOW} />
            <Box s={[0.07, 0.05, 1]} r={0.02} p={[0, 0.09, 0.46]} c={YELLOW} />
            <Cyl r={0.12} r2={0.05} h={0.55} p={[0, -0.2, 0.96]} c={YELLOW} />
          </group>
        </Hop></Glide></Live>
      </Pop>
      <Pop at={0.65} position={[3.9, 3.8, -1.4]}>
        <Live run={(g, t) => void (g.position.y = Math.sin(t * 1.3 + 2) * 0.12)}><Glide {...thought(3)}><Hop {...pick(3)}>
          <Cyl r={1} h={0.22} n={48} rot={[Math.PI / 2, 0, 0]} c={PINK} />
          <Ring r={1} t={0.1} p={[0, 0, 0.06]} />
          <group position={[0, 0.08, 0.2]}>
            <mesh geometry={geo('psi', () => new THREE.TorusGeometry(0.42, 0.09, 12, 28, Math.PI))} material={mat(WHITE)} rotation={[0, 0, Math.PI]} dispose={null} />
            {[-0.42, 0.42].map((x) => <Cyl key={x} r={0.09} h={0.36} p={[x, 0.17, 0]} />)}
            <Cyl r={0.09} h={1.1} p={[0, -0.12, 0]} />
          </group>
        </Hop></Glide></Live>
      </Pop>
      <Pop at={0.75} position={[3, 0, 2.3]}>
        <Glide {...thought(1)}><group {...tap(() => act('me', 'bot'))}><Bot c={SKY} wave={on === 1} jump={on === 1 ? n : 0} rotation={[0, -0.25, 0]} /></group></Glide>
      </Pop>
      <Pop at={0.8} position={[5.2, 0, 0.2]}>
        <Glide {...thought(2)}><group {...tap(() => act('me', 'column'))}>
          <Box s={[1.3, 0.2, 1.3]} p={[0, 0.1, 0]} /><Cyl r={0.44} r2={0.38} h={1.5} n={12} p={[0, 0.9, 0]} c={'#EDF1FF'} /><Box s={[1.2, 0.22, 1.2]} p={[0, 1.72, 0]} />
          {[-1, 1].map((x) => <group key={x} position={[x * 0.36, 1.94, 0.05]} rotation={[0.25, 0, x * 0.16]}><Box s={[0.74, 0.08, 0.95]} r={0.03} c={ORANGE} /><Box s={[0.66, 0.1, 0.86]} r={0.03} p={[0, 0.06, 0]} /></group>)}
          <Hop n={on === 2 ? n : 0}><Word size={0.85} depth={0.26} p={[0, 2.8, 0]} c={ORANGE}>?</Word></Hop>
        </group></Glide>
      </Pop>
      <Pop at={0.5} position={[-4.6, 0, 1.7]}><Me pose="point" rotation={[0, 0.9, 0]} scale={1.15} /></Pop>
      <Burst n={n} from={[0, 4, -1.4]} dir={[0, 5, 1]} spread={3} count={36} colors={PAINT} geometry={geo('spark', () => new THREE.IcosahedronGeometry(0.11, 1))} />
    </>
  )
}

/* ---------- The rifle range ---------- */
const TARGETS = [-3.7, -0.4, 2.9]
const RINGS: [number, string][] = [[1.25, WHITE], [1, INK], [0.75, SKY], [0.5, RED], [0.22, YELLOW]]
type Shot = { t: number; x: number; y: number; score: number }
const flag = [RED, '#2438A8', SKY] // the NCC colours
export function Range() {
  const [shots, setShots] = useState<Shot[]>([])
  const aim = useRef<[number, number, number] | null>(null)
  useActor('bronze', () => {
    const old = shots.length === 3 ? [] : shots
    const a = Math.random() * 7, d = Math.random() * 0.55
    const [t, x, y] = aim.current ?? [2 - old.length, Math.cos(a) * d, Math.sin(a) * d]
    aim.current = null
    const score = Math.max(1, 10 - Math.floor(Math.hypot(x, y) / 0.125))
    const all = [...old, { t, x, y, score }]
    setShots(all)
    const sum = all.reduce((s, h) => s + h.score, 0)
    say('bronze', all.length === 3 ? `${all.map((h) => h.score).join(', ')}. That is ${sum} out of 30.` : `You hit the ${score} ring. ${3 - all.length} to go.`)
  })
  const last = shots[shots.length - 1]
  return (
    <>
      {TARGETS.map((x, t) => (
        <Pop key={x} at={t * 0.15} position={[x, 0, -2.9]}>
          <Box s={[0.18, 2.4, 0.18]} p={[-0.8, 1.1, -0.2]} c={'#A8612F'} />
          <Box s={[0.18, 2.4, 0.18]} p={[0.8, 1.1, -0.2]} c={'#A8612F'} />
          <group
            position={[0, 2.2, 0]}
            {...tap(() => act('bronze', 'shoot'))}
            onPointerDown={(e) => {
              const l = e.eventObject.worldToLocal(e.point.clone())
              aim.current = [t, l.x, l.y]
            }}
          >
            {RINGS.map(([r, c], i) => <Cyl key={r} r={r} h={0.14} n={48} p={[0, 0, i * 0.035]} rot={[Math.PI / 2, 0, 0]} c={c} />)}
            {shots.filter((h) => h.t === t).map((h, i) => (
              <Glide key={i + '/' + h.x} p={[h.x, h.y, 0.24]} from={[(-5 - x) * 0.75, -0.3, 4.4]} speed={16}><Ball r={0.09} c={INK} /></Glide>
            ))}
          </group>
        </Pop>
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <Pop key={i} at={0.3 + i * 0.02} position={[i * 1.02 - 6.1, 4.25 - Math.sin((i / 12) * Math.PI) * 0.6, -3.9]}>
          <Cyl r={0} r2={0.4} h={0.75} n={3} rot={[0, Math.PI / 6, 0]} c={flag[i % 3]} />
        </Pop>
      ))}
      {[-6.6, 6.6].map((x) => <Pop key={x} at={0.2} position={[x, 2.3, -3.9]}><Cyl r={0.1} h={4.6} c={INK} /><Ball r={0.2} p={[0, 2.4, 0]} c={YELLOW} /></Pop>)}
      <Pop at={0.5} position={[-5, 0, 2.5]}>
        <Glide rot={[0, Math.atan2(-5 - TARGETS[2 - (shots.length % 3)], 5.4), 0]} speed={4}>
        <Me pose="aim" rotation={[0, Math.PI, 0]} scale={1.3} />
        <group position={[0.16, 1.9, -0.75]} rotation={[0.02, 0, 0]}>
          <Box s={[0.14, 0.2, 1.1]} p={[0, -0.04, 0.35]} c={'#A8612F'} />
          <Cyl r={0.05} h={1.7} p={[0, 0.02, -0.7]} rot={[Math.PI / 2, 0, 0]} c={INK} />
          <Box s={[0.06, 0.12, 0.06]} r={0.02} p={[0, 0.12, -1.4]} c={RED} />
        </group>
        </Glide>
      </Pop>
      {[-2.5, -1.4, 0.95, 2.05].map((x, i) => (
        <Pop key={x} at={0.4 + i * 0.05} position={[x, 0, 1.5]} rotation={[0, i * 0.13 - 0.2, 0]}>
          <Clay id="bag" blobs={[{ a: [-0.3, 0.24, 0], b: [0.3, 0.24, 0], r: 0.27, c: '#E8A552', q: [1, 0.85, 1] }]} k={0.1} cell={0.07} />
          {i % 2 === 0 && <group position={[0.5, 0.42, 0]}><Clay id="bag" blobs={[]} /></group>}
        </Pop>
      ))}
      <Pop at={0.75} position={[5, 0, 1]} rotation={[0, -0.1, 0]}>
        <Hop n={shots.length === 3 ? 1 : 0}>
          {flag.map((c, i) => <Box key={c} s={[0.3, 1.7, 0.08]} r={0.02} p={[(i - 1) * 0.3, 3.1, 0]} c={c} />)}
          <Cyl r={0.95} h={0.2} n={48} p={[0, 1.5, 0]} rot={[Math.PI / 2, 0, 0]} c={'#C9702B'} />
          <Ring r={0.86} t={0.08} p={[0, 1.5, 0.1]} c={'#F0A45C'} />
          <Word size={0.85} depth={0.14} p={[0, 1.5, 0.14]} c={'#F7BE80'}>3</Word>
        </Hop>
        <Box s={[1.6, 0.3, 1]} p={[0, 0.15, 0]} c={INK} />
        <Word size={0.24} depth={0.04} p={[0, 0.15, 0.52]}>BRONZE</Word>
      </Pop>
      <Burst n={last && shots.length === 3 ? 1 : 0} from={[5, 2, 1.2]} dir={[0, 6, 1]} spread={3.4} count={50} colors={flag.concat(YELLOW)} geometry={geo('conf', () => new THREE.BoxGeometry(0.2, 0.03, 0.14))} />
    </>
  )
}

/* ---------- The studio: robots shipped in boxes ---------- */
const QUEUE: V3[] = [[1.6, 0, 1.5], [3.1, 0, 2.1], [4.6, 0, 1.6], [5.7, 0, 0.2], [4.4, 0, -0.6], [0.3, 0, 2.7]]
const JOBS = ['answers customers', 'sorts the inbox', 'fills the forms', 'chases the leads', 'writes the report', 'books the calls']
export function Studio() {
  const [bots, setBots] = useState([{ id: 0, out: true }, { id: 1, out: true }])
  const steps = useSteps()
  useActor('studio', () => {
    const id = bots.length === QUEUE.length ? 0 : bots.length
    const old = id === 0 ? [] : bots.map((b) => ({ ...b, out: true }))
    setBots([...old, { id, out: false }])
    say('studio', 'Packing one up.')
    steps([[900, () => {
      setBots([...old, { id, out: true }])
      say('studio', `Delivered. This one ${JOBS[id]}.`)
    }]])
  })
  return (
    <>
      <Pop position={[-1.9, 0, -2.2]} rotation={[0, 0.1, 0]}>
        <Box s={[6.4, 3.5, 3]} r={0.16} p={[0, 1.75, 0]} c={SKY} />
        <Box s={[6.8, 0.35, 3.4]} r={0.12} p={[0, 3.6, 0]} />
        <Box s={[5.6, 0.95, 0.22]} r={0.1} p={[0, 4.35, 1.1]} c={INK} />
        <Word size={0.6} depth={0.14} p={[0, 4.36, 1.26]} c={YELLOW}>SERICAWAY</Word>
        {Array.from({ length: 9 }, (_, i) => (
          <Box key={i} s={[0.71, 0.12, 1.25]} r={0.04} p={[(i - 4) * 0.71, 2.75, 1.95]} rot={[0.42, 0, 0]} c={i % 2 ? WHITE : RED} />
        ))}
        <Box s={[1.5, 2.2, 0.1]} p={[1.9, 1.1, 1.5]} c={INK} />
        <Box s={[2.9, 1.5, 0.1]} p={[-1.2, 1.45, 1.5]} c={'#FFF3B0'} glow={0.35} />
        <Box s={[0.1, 1.5, 0.14]} r={0.02} p={[-1.2, 1.45, 1.52]} />
        <Bot c={PINK} scale={0.7} position={[-1.9, 0.62, 1.75]} wave />
        <Box s={[3.2, 0.2, 0.6]} p={[-1.2, 0.62, 1.7]} />
      </Pop>
      <Pop at={0.4} position={[-5.2, 0, 2.2]} rotation={[0, 0.35, 0]}>
        <Box s={[2.4, 0.18, 1.3]} p={[0, 1.02, 0]} c={'#A8612F'} />
        {[-1, 1].map((x) => <Box key={x} s={[0.18, 1, 1.1]} p={[x, 0.5, 0]} c={INK} />)}
        <Box s={[1.9, 0.5, 0.08]} p={[0, 0.66, 0.6]} c={WHITE} />
        <Word size={0.28} depth={0.04} p={[0, 0.66, 0.66]} c={INK}>AVQUINT</Word>
        <Live run={(g, t) => void (g.rotation.y = Math.sin(t) * 0.6)} position={[0.7, 1.5, 0]}>
          <Box s={[0.86, 0.62, 0.64]} r={0.18} c={ORANGE} /><Box s={[0.66, 0.38, 0.1]} p={[0, 0, 0.3]} c={INK} /><Ball r={0.07} p={[0, 0, 0.36]} c={YELLOW} glow={0.6} />
        </Live>
      </Pop>
      <Pop at={0.5} position={[-3.1, 0, 2.3]}><Me pose="point" rotation={[0, 0.7, 0]} scale={1.15} /></Pop>
      {bots.map((b) => (
        <Pop key={b.id} at={b.id < 2 ? 0.6 + b.id * 0.15 : 0}>
          <Glide p={QUEUE[b.id]} from={b.id < 2 ? undefined : [0, 0, -0.4]} speed={4.5} hop={0.9}>
            {b.out ? (
              <Glide s={1} from={[0, 0, 0]} speed={7}><Bot c={PAINT[(b.id + 1) % PAINT.length]} wave={b.id === bots.length - 1} rotation={[0, -0.3, 0]} jump={bots.length} /></Glide>
            ) : (
              <><Box s={[1.4, 1.3, 1.3]} r={0.06} p={[0, 0.65, 0]} c={'#E0A15A'} /><Box s={[0.3, 1.32, 1.32]} r={0.02} p={[0, 0.66, 0]} c={YELLOW} /></>
            )}
          </Glide>
        </Pop>
      ))}
      <Pop at={0.8} position={[6, 0, -3.2]}><Tree c={LIME} scale={1.2} /></Pop>
    </>
  )
}

/* ---------- The hackathon: one page, four agents ---------- */
const CREW = [
  { c: SKY, n: '8', line: 'Agent one found 8 mining companies.' },
  { c: MINT, n: '17', line: 'Agent two found 17 people to talk to.' },
  { c: YELLOW, n: '8', line: 'Agent three wrote 8 research briefs.' },
  { c: PINK, n: '14', line: 'Agent four wrote and sent 14 emails. 8 were confirmed delivered.' },
]
const crewX = (i: number) => -3.9 + i * 2.9
export function OneDay() {
  const [step, setStep] = useState(-1)
  const steps = useSteps()
  useActor('one-day', () => {
    setStep(-1)
    say('one-day', 'Brief received.')
    steps(CREW.map((a, i) => [500 + i * 1300, () => (setStep(i), say('one-day', a.line))]))
  })
  return (
    <>
      {[4.6, 3.7, 2.8, 1.9, 1].map((r, i) => (
        <Pop key={r} at={i * 0.08} position={[0.4, 0, -1.9]}><Cyl r={r} r2={r - 0.18} h={0.62} n={9} p={[0, 0.31 + i * 0.6, 0]} rot={[0, i * 0.2, 0]} c={['#E8582C', '#FF8F3F', '#F9683A', '#FFB45C', '#FF8F3F'][i]} /></Pop>
      ))}
      {([[-3.3, 1, -0.5], [3.4, 0.5, 0.2], [2.1, 1.6, -0.5], [-1.5, 2.2, -0.6], [0.4, 3.3, -1.9]] as V3[]).map((p, i) => (
        <Pop key={i} at={0.4 + i * 0.05} position={p}>
          <Live run={(g, t) => void (g.rotation.y = t * 0.6 + i)}>
            <mesh geometry={geo('ore', () => new THREE.OctahedronGeometry(0.34))} castShadow><meshStandardMaterial color="#25E0CF" emissive="#25E0CF" emissiveIntensity={0.35} roughness={0.2} flatShading /></mesh>
          </Live>
        </Pop>
      ))}
      <Pop at={0.4}>
        <Live run={(g, t) => void (g.position.set(0.4 + Math.cos(t * 0.6) * 4, 4.6 + Math.sin(t * 1.7) * 0.25, -1.9 + Math.sin(t * 0.6) * 2.4), (g.rotation.z = Math.sin(t * 0.6) * 0.15))}>
          <Box s={[0.9, 0.34, 0.7]} r={0.15} c={WHITE} /><Ball r={0.16} p={[0, -0.16, 0.26]} c={INK} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
            <group key={x + '' + z} position={[x * 0.72, 0.14, z * 0.58]}>
              <Box s={[0.5, 0.07, 0.07]} r={0.03} p={[-x * 0.2, -0.05, -z * 0.1]} rot={[0, -x * z * 0.6, 0]} c={INK} />
              <Live run={(g, t) => void (g.rotation.y = t * 30)}><Box s={[0.86, 0.03, 0.1]} r={0.01} p={[0, 0.08, 0]} c={RED} /></Live>
            </group>
          ))}
          <Cyl r={1.1} r2={0.05} h={2.6} p={[0, -1.5, 0]} c={'#FFF6A0'} opacity={0.25} />
        </Live>
      </Pop>
      {CREW.map((a, i) => (
        <Pop key={i} at={0.45 + i * 0.12} position={[crewX(i), 0, 2.7]}>
          <Bot c={a.c} carry={step === i} jump={step >= i ? 1 : 0} rotation={[0, 0.1, 0]} />
          <Glide p={[0, 2.75, 0]} from={[0, 1.6, 0]} s={step >= i ? 1 : 0} speed={7}>
            <Box s={[1.15, 0.85, 0.2]} r={0.1} /><Word size={0.5} depth={0.06} p={[0, 0, 0.12]} c={INK}>{a.n}</Word>
          </Glide>
        </Pop>
      ))}
      <Glide p={[step < 0 ? crewX(0) - 1.6 : crewX(step), 1.1, 3.5]} s={step < 0 ? 0 : 1} hop={1} speed={6}><Box s={[0.6, 0.06, 0.8]} r={0.02} rot={[0.6, 0, 0]} /></Glide>
      <Pop at={0.7} position={[-6.1, 0, 1.4]}><Me pose="point" rotation={[0, 0.9, 0]} scale={1.1} /></Pop>
    </>
  )
}
