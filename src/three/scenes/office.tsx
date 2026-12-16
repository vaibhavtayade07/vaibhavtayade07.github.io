import { useState } from 'react'
import * as THREE from 'three'
import { act, say, useActor, useSteps } from '../../store'
import { LEVELS, judge } from '../../rules'
import { Ball, Bot, Box, Cyl, Glide, INK, Me, MINT, ORANGE, PAINT, PINK, Pop, RED, Ring, SKY, WHITE, Word, YELLOW, geo, mat, tap, type V3 } from '../kit'

const GOLD = '#FFB800'

/* ---------- Treta: nothing moves until a human presses ---------- */
const PLAN = [1, 3, 4] // piles that grow when a plan is approved
const START = [5, 7, 6, 10, 9, 13]
export function Treta() {
  const [piles, setPiles] = useState(START)
  const [bin, setBin] = useState(0)
  const [press, setPress] = useState('')
  const steps = useSteps()
  useActor('treta', (a) => {
    setPress(a)
    steps([[260, () => setPress('')]])
    if (a === 'yes') {
      setPiles(Math.max(...piles) > 17 ? START : piles.map((n, i) => n + (PLAN.includes(i) ? 2 : 0)))
      say('treta', 'Approved. Written to the audit trail, ready for you to place.')
    } else {
      setBin(Math.min(bin + 1, 6))
      say('treta', 'Rejected. No money moved.')
    }
  })
  return (
    <>
      {piles.map((n, i) => (
        <Pop key={i} at={i * 0.07} position={[i * 1.75 - 3.6, 0, -2.5 + (i % 2) * 0.35]}>
          {Array.from({ length: n }, (_, k) => (
            <Glide key={k} p={[Math.sin(k * 7 + i) * 0.05, 0.13 + k * 0.245, Math.cos(k * 5) * 0.05]} from={k < START[i] ? undefined : [0, 7 + k * 0.2, 0]} speed={5}>
              <Cyl r={0.72} h={0.21} c={k % 2 ? GOLD : '#FFD34D'} />
            </Glide>
          ))}
        </Pop>
      ))}
      <Pop at={0.35} position={[0.1, 0, 1.9]}><Bot c={SKY} carry scale={1.15} /></Pop>
      <Pop at={0.5} position={[3.6, 0, 2.2]} rotation={[0, -0.15, 0]}>
        <Box s={[3.5, 0.95, 1.5]} r={0.18} p={[0, 0.48, 0]} c={INK} />
        {([['yes', MINT, -0.8], ['no', RED, 0.8]] as const).map(([a, c, x]) => (
          <group key={a} position={[x, 0.95, 0]} {...tap(() => act('treta', a))}>
            <Cyl r={0.62} h={0.14} p={[0, 0.06, 0]} />
            <Glide p={[0, press === a ? 0.12 : 0.3, 0]} speed={26}><Cyl r={0.5} h={0.34} c={c} glow={press === a ? 0.5 : 0.12} /></Glide>
          </group>
        ))}
        <Word size={0.24} depth={0.04} p={[-0.8, 0.48, 0.77]}>APPROVE</Word>
        <Word size={0.24} depth={0.04} p={[0.85, 0.48, 0.77]}>REJECT</Word>
      </Pop>
      <Pop at={0.6} position={[5.9, 0, 1.4]}><Me pose="point" rotation={[0, -0.9, 0]} scale={1.2} /></Pop>
      <Pop at={0.7} position={[-3.6, 0, 2.2]}>
        <Cyl r={0.62} r2={0.8} h={1.2} p={[0, 0.6, 0]} c={RED} />
        <Cyl r={0.7} h={0.06} p={[0, 1.2, 0]} c={INK} />
        {Array.from({ length: bin }, (_, i) => (
          <Glide key={i} p={[Math.cos(i * 2.4) * 0.34, 1.32 + Math.floor(i / 3) * 0.26, Math.sin(i * 2.4) * 0.34]} from={[3.6, 2.4, 0.6]} hop={1.6} speed={4}>
            <mesh geometry={geo('crumple', () => new THREE.IcosahedronGeometry(0.28))} material={mat(WHITE)} castShadow dispose={null} />
          </Glide>
        ))}
      </Pop>
    </>
  )
}

/* ---------- The library: every answer points at its pages ---------- */
const QA = [
  { hits: [4, 21, 37], a: 'How are customers kept apart? The server adds a tenant filter to every search, and a test attacks it to prove it.' },
  { hits: [12, 30, 8], a: 'How do you find the right page? Vector search and BM25 together, fused, then reranked.' },
  { hits: [26, 2, 40], a: 'How do you know it works? 133 offline tests and a retrieval benchmark that must pass.' },
]
const CASES = [{ x: -4.5, z: -1.9, r: 0.42 }, { x: 0, z: -2.9, r: 0 }, { x: 4.5, z: -1.9, r: -0.42 }]
const PER = 14
/** Book n: which shelf, where on it, how tall. */
const slot = (n: number) => ({ shelf: Math.floor(n / PER) % 3, x: (n % PER) * 0.265 - 1.72, h: 0.92 + ((n * 37) % 10) / 30 })
export function Library() {
  const [q, setQ] = useState(-1)
  const [out, setOut] = useState(false)
  const steps = useSteps()
  useActor('library', () => {
    const next = (q + 1) % QA.length
    setOut(false)
    say('library', 'Searching the shelves.')
    steps([
      [out ? 600 : 250, () => setQ(next)],
      [out ? 900 : 550, () => (setOut(true), say('library', QA[next].a))],
    ])
  })
  const hits = q < 0 ? [] : QA[q].hits
  return (
    <>
      {CASES.map((k, c) => (
        <Pop key={c} at={c * 0.12} position={[k.x, 0, k.z]} rotation={[0, k.r, 0]}>
          <Box s={[4.2, 4.9, 0.14]} p={[0, 2.45, -0.45]} c={'#B5622E'} />
          {[-2.05, 2.05].map((x) => <Box key={x} s={[0.18, 4.9, 1]} r={0.05} p={[x, 2.45, 0]} c={'#D07A3C'} />)}
          {[0.12, 1.68, 3.24, 4.84].map((y) => <Box key={y} s={[4.2, 0.16, 1]} r={0.05} p={[0, y, 0]} c={'#D07A3C'} />)}
          {Array.from({ length: PER * 3 }, (_, n) => {
            if ((c === 1 && hits.includes(n)) || (n * 13 + c * 5) % 17 === 0) return null
            const b = slot(n)
            return <Box key={n} s={[0.23, Number(b.h.toFixed(2)), 0.7]} r={0.03} p={[b.x, 0.2 + b.shelf * 1.56 + b.h / 2, 0.05]} c={PAINT[(n * 5 + c * 3 + (n % 3)) % PAINT.length]} />
          })}
        </Pop>
      ))}
      {hits.map((n, i) => {
        const b = slot(n)
        const home: V3 = [b.x, 0.2 + b.shelf * 1.56 + b.h / 2, -2.85]
        return (
          <Pop key={q + '/' + n}>
            <Glide p={out ? [(i - 1) * 2.2 - 0.6, 3 + (i === 1 ? 0.4 : 0), 1.2] : home} rot={out ? [0.05, (1 - i) * 0.16 - Math.PI * 2, 0] : [0, 0, 0]} s={out ? 1 : 0.6} speed={4.5}>
              <Box s={[1.6, 2.1, 0.34]} r={0.06} c={PAINT[(n * 5) % PAINT.length]} />
              <Box s={[1.48, 1.96, 0.26]} r={0.02} p={[0.08, 0, 0]} />
              <Box s={[1.02, 0.9, 0.06]} r={0.02} p={[0, 0.1, 0.17]} />
              <Word size={0.62} depth={0.06} p={[0, 0.1, 0.23]} c={INK}>{String(i + 1)}</Word>
            </Glide>
          </Pop>
        )
      })}
      <Pop at={0.5} position={[3.4, 0, 2.3]}><Bot c={YELLOW} carry={!out} wave={out} rotation={[0, -0.35, 0]} scale={1.1} jump={q} /></Pop>
      <Pop at={0.6} position={[-4.6, 0, 2.3]}><Me pose="point" rotation={[0, 0.5, 0]} scale={1.2} /></Pop>
      <Pop at={0.7} position={[-2.4, 0, 2.9]}>
        <Box s={[1.2, 0.24, 0.9]} p={[0, 0.12, 0]} c={RED} />
        <Box s={[1.1, 0.24, 0.85]} p={[0.05, 0.36, 0]} rot={[0, 0.3, 0]} c={YELLOW} />
        <Box s={[1.1, 0.2, 0.8]} p={[0, 0.58, 0]} rot={[0, -0.2, 0]} />
      </Pop>
    </>
  )
}

/* ---------- Three way match ---------- */
const DOCS = [SKY, MINT, PINK] // order, receipt, invoice
type Stage = 'idle' | 'feed' | 'in' | 'paid' | 'human' | 'watch'
export function ThreePapers() {
  const [level, setLevel] = useState(1)
  const [{ n, clean, stage }, setRun] = useState<{ n: number; clean: boolean; stage: Stage }>({ n: 0, clean: true, stage: 'idle' })
  const steps = useSteps()
  useActor('three-papers', (a) => {
    if (a === 'dial') {
      const l = (level + 1) % LEVELS.length
      setLevel(l)
      return say('three-papers', `Level ${l}. ${LEVELS[l]}.`)
    }
    const clean = a === 'clean', v = judge(level, clean), next = n + 1
    say('three-papers', 'Reading all three.')
    setRun({ n: next, clean, stage: 'feed' })
    steps([
      [1100, () => setRun({ n: next, clean, stage: 'in' })],
      [2000, () => (setRun({ n: next, clean, stage: v.to }), say('three-papers', v.line))],
    ])
  })
  const light = { paid: MINT, human: RED, watch: SKY, idle: YELLOW, feed: YELLOW, in: YELLOW }[stage]
  const docX = (i: number) =>
    ({ idle: -5, feed: -4.9 + i * 1.15, in: -0.6, paid: 3.2 + i * 0.12, human: 2.2 + i * 1.05, watch: -5 + i * 1.1 })[stage]
  return (
    <>
      <Pop position={[-0.6, 0, 1.1]}>
        <Box s={[11.4, 0.5, 1.9]} r={0.22} p={[0, 0.75, 0]} c={INK} />
        {Array.from({ length: 14 }, (_, i) => <Cyl key={i} r={0.14} h={1.96} n={16} p={[i * 0.8 - 5.2, 1, 0]} rot={[Math.PI / 2, 0, 0]} c={'#8FA2E0'} />)}
        {[-4.6, 0, 4.6].map((x) => <Box key={x} s={[0.4, 0.6, 1.5]} p={[x, 0.3, 0]} c={RED} />)}
      </Pop>
      <Pop at={0.2} position={[-0.6, 0, 1.1]}>
        <Box s={[3, 1.4, 2.7]} r={0.2} p={[0, 3.2, 0]} c={RED} />
        <Box s={[3, 2.7, 0.3]} r={0.1} p={[0, 1.35, -1.2]} c={RED} />
        <Box s={[3, 2.7, 0.3]} r={0.1} p={[0, 1.35, 1.2]} c={RED} opacity={0.35} />
        <Box s={[2.2, 0.8, 0.12]} r={0.06} p={[0, 3.2, 1.36]} c={INK} />
        <Word size={0.46} depth={0.06} p={[0, 3.2, 1.44]} c={YELLOW}>MATCH</Word>
        <Cyl r={0.2} h={0.5} p={[0, 4.1, 0]} c={INK} />
        <Ball r={0.42} p={[0, 4.55, 0]} c={light} glow={light === YELLOW ? 0.2 : 0.7} />
      </Pop>
      {n > 0 && DOCS.map((c, i) => (
        <Pop key={n + c}>
          <Glide p={[docX(i), stage === 'human' ? 1.7 : 1.28 + i * 0.05, stage === 'human' ? 2.2 : 1.1]} from={[-4.9 + i * 1.15, 5.5, 1.1]} rot={[stage === 'human' ? 0.9 : 0.06, 0, 0]} speed={4}>
            <Box s={[0.95, 0.07, 1.3]} r={0.02} />
            <Box s={[0.95, 0.08, 0.34]} r={0.02} p={[0, 0.01, -0.47]} c={c} />
            <Box s={[0.66, 0.08, 0.09]} r={0.02} p={[0, 0.01, 0]} c={'#C6D0EA'} />
            <Box s={[0.66, 0.08, 0.16]} r={0.02} p={[0, 0.012, 0.3]} c={i === 2 && !clean ? RED : INK} />
          </Glide>
        </Pop>
      ))}
      <Pop><Glide p={[3.4, stage === 'paid' ? 1.62 : 4, 1.1]} s={stage === 'paid' ? 1 : 0} rot={[-Math.PI / 2 + 0.5, 0, 0.2]} speed={9}><Word size={0.7} depth={0.16} c={MINT}>PAID</Word></Glide></Pop>
      <Pop at={0.5} position={[3.9, 0, -2.5]} rotation={[0, -0.12, 0]}>
        <group {...tap(() => act('three-papers', 'dial'))}>
          <Box s={[0.5, 2, 0.5]} p={[0, 1, 0]} c={INK} />
          <Cyl r={1.85} h={0.4} n={48} p={[0, 3.2, 0]} rot={[Math.PI / 2, 0, 0]} />
          <Ring r={1.85} t={0.14} p={[0, 3.2, 0.1]} c={INK} />
          {LEVELS.map((_, l) => {
            const a = Math.PI * (0.86 - l * 0.24)
            return <Word key={l} size={0.42} depth={0.06} p={[Math.cos(a) * 1.3, 3.2 + Math.sin(a) * 1.25, 0.24]} c={l === level ? RED : INK}>{String(l)}</Word>
          })}
          <Glide p={[0, 3.2, 0.3]} rot={[0, 0, Math.PI * (0.36 - level * 0.24)]} speed={7}>
            <Box s={[0.16, 0.95, 0.1]} r={0.04} p={[0, 0.42, 0]} c={RED} /><Ball r={0.22} c={RED} />
          </Glide>
          <Word size={0.26} depth={0.05} p={[0, 2.2, 0.24]} c={INK}>AUTONOMY</Word>
        </group>
      </Pop>
      <Pop at={0.65} position={[5.8, 0, 2.5]}><Me pose={stage === 'human' ? 'wave' : 'stand'} rotation={[0, -0.6, 0]} scale={1.2} /></Pop>
      {[-5.6, -3.9, -2.2].map((x, i) => (
        <Pop key={x} at={0.4 + i * 0.08} position={[x, 0, -2.2]}><Bot c={[SKY, MINT, ORANGE][i]} jump={stage === 'in' ? n : 0} rotation={[0, 0.3, 0]} /></Pop>
      ))}
    </>
  )
}
