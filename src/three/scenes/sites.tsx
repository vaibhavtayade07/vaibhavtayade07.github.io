import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { act, say, useActor, useSteps } from '../../store'
import { STANDS, pickStand, type Size } from '../../rules'
import type { Blob } from '../clay'
import { Ball, Bot, Box, Clay, Cyl, Glide, INK, LIME, Me, MINT, ORANGE, PAINT, PINK, Pop, RED, Ring, SKY, Tree, WHITE, Word, YELLOW, drawn, tap, type V3 } from '../kit'
import { Live } from './parts'

/* ---------- The airport ---------- */
const at = (id: string): V3 => {
  const n = Number(id.slice(2)) - 1
  return id[0] === 'C' ? [n * 2.6 - 5.2, 0, -1.7] : n < 5 ? [n * 2.6 - 5.2, 0, 0.9] : [(n - 5) * 2.6 - 5.2, 0, 3.4]
}
const SIZE = { S: 0.62, M: 0.82, L: 1.06 }
const COAT = { S: YELLOW, M: PINK, L: RED }
const NAME = { S: 'small', M: 'medium', L: 'large' }
const jet = (c: string): Blob[] => [
  { a: [0, 0.5, -0.8], b: [0, 0.5, 0.75], r: 0.27, r2: 0.24, c: WHITE },
  { a: [0, 0.56, 0.75], b: [0, 0.72, 1.1], r: 0.2, r2: 0.07, c },
  { a: [0, 0.75, 0.95], b: [0, 1.2, 1.15], r: 0.1, r2: 0.07, c },
  { a: [-0.1, 0.45, -0.1], b: [-1.15, 0.5, 0.35], r: 0.16, r2: 0.07, c },
  { a: [0.1, 0.45, -0.1], b: [1.15, 0.5, 0.35], r: 0.16, r2: 0.07, c },
  { a: [0, 0.75, 1], b: [-0.45, 0.78, 1.15], r: 0.07, c },
  { a: [0, 0.75, 1], b: [0.45, 0.78, 1.15], r: 0.07, c },
  { a: [-0.5, 0.3, 0], b: [-0.5, 0.3, 0.2], r: 0.1, c: INK },
  { a: [0.5, 0.3, 0], b: [0.5, 0.3, 0.2], r: 0.1, c: INK },
  { a: [0, 0.62, -0.82], b: [0, 0.62, -0.72], r: 0.2, c: INK },
]
type Plane = { id: number; size: Size; stand?: string }
export function Airport() {
  const [planes, setPlanes] = useState<Plane[]>([{ id: 0, size: 'M', stand: 'C03' }, { id: 1, size: 'S', stand: 'C05' }, { id: 2, size: 'L', stand: 'R08' }])
  const next = useRef(3)
  useActor('airport', (a) => {
    const size = a as Size
    let here = planes.filter((p) => p.stand)
    // Busy morning: the plane that has waited longest leaves first.
    if (here.length > 11) here = here.map((p, i) => (i ? p : { ...p, stand: undefined }))
    const s = pickStand(size, new Set(here.flatMap((p) => p.stand ?? [])))
    setPlanes([...here, { id: next.current++, size, stand: s?.id }])
    say('airport', !s
      ? `No stand. Every stand that fits a ${NAME[size]} plane is taken.`
      : s.bridge
        ? `Stand ${s.id}, with a bridge. The smallest free one that fits.`
        : `Stand ${s.id}, remote. Every bridge that fits was taken.`)
  })
  return (
    <>
      <Pop><Box s={[13.7, 0.06, 7.7]} r={0.03} p={[0, 0.02, 0.8]} c={'#5B6BB0'} /></Pop>
      <Pop at={0.1} position={[0, 0, -4]}>
        <Box s={[13, 1.5, 1.1]} r={0.2} p={[0, 0.75, 0]} />
        <Box s={[12.4, 0.5, 0.2]} r={0.08} p={[0, 0.85, 0.5]} c={SKY} glow={0.15} />
        <Box s={[13.2, 0.2, 1.4]} r={0.08} p={[0, 1.55, 0]} c={RED} />
      </Pop>
      <Pop at={0.3} position={[5.9, 0, -4.1]}>
        <Cyl r={0.5} r2={0.36} h={3.6} p={[0, 1.8, 0]} /><Cyl r={0.6} r2={0.95} h={0.9} p={[0, 4, 0]} c={SKY} />
        <Cyl r={1} r2={0.8} h={0.2} p={[0, 4.55, 0]} c={RED} /><Ball r={0.13} p={[0, 4.85, 0]} c={YELLOW} glow={0.6} />
      </Pop>
      {STANDS.map((s, i) => {
        const [x, , z] = at(s.id)
        return (
          <Pop key={s.id} at={0.15 + i * 0.03} position={[x, 0.06, z]}>
            <Box s={[2.3, 0.04, 2.1]} r={0.02} c={s.bridge ? '#8C9BDB' : '#7483C9'} />
            <Word size={0.42} depth={0.02} p={[-0.85, 0.04, 0.78]} rot={[-Math.PI / 2, 0, 0]}>{s.size}</Word>
            {s.bridge && <Box s={[0.36, 0.4, 1.2]} r={0.08} p={[0.62, 0.72, -1.35]} c={YELLOW} />}
          </Pop>
        )
      })}
      {planes.map((p) => {
        const first = p.id < 3
        const spot = p.stand && at(p.stand)
        return (
          <Pop key={p.id} at={first ? 0.6 : 0}>
            <Glide p={spot ? [spot[0], 0.08, spot[2] + 0.05] : [-17, 9, -7]} from={first ? undefined : [15, 8, 9]} speed={spot ? 2.2 : 0.9}>
              <group scale={SIZE[p.size]}><Clay id={'jet' + p.size} blobs={jet(COAT[p.size])} k={0.1} cell={0.06} /></group>
            </Glide>
          </Pop>
        )
      })}
      <Pop at={0.7} position={[6.1, 0, 3.4]}><Me pose="wave" scale={0.9} rotation={[0, -0.4, 0]} /></Pop>
    </>
  )
}

/* ---------- Venxr People ---------- */
export function Venxr() {
  const [inside, setIn] = useState(false)
  const [time, setTime] = useState('')
  useActor('venxr', () => {
    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    setIn(!inside)
    setTime(now)
    say('venxr', inside ? `Checked out at ${now}.` : `Inside the office square. Checked in at ${now}.`)
  })
  const screen = useMemo(
    () => drawn(256, 480, (g) => {
      g.fillStyle = inside ? '#19C98B' : '#F2F6FF'
      g.fillRect(0, 0, 256, 480)
      g.textAlign = 'center'
      g.fillStyle = INK
      g.font = '800 34px "Baloo 2", sans-serif'
      g.fillText('Venxr People', 128, 70)
      g.fillStyle = inside ? '#fff' : INK
      g.beginPath()
      g.arc(128, 220, 84, 0, 7)
      g.fill()
      g.fillStyle = inside ? '#0B7A54' : '#fff'
      g.font = '800 58px "Baloo 2", sans-serif'
      g.fillText(inside ? 'IN' : 'OUT', 128, 240)
      g.fillStyle = INK
      g.font = '800 30px "Baloo 2", sans-serif'
      g.fillText(time ? `${inside ? 'In' : 'Out'} at ${time}` : 'Walk in to start', 128, 380)
    }),
    [inside, time],
  )
  const wall = inside ? MINT : WHITE
  return (
    <>
      <Pop position={[2.2, 0, -1.9]}>
        <Box s={[5.2, 4.3, 3]} r={0.18} p={[0, 2.15, 0]} c={SKY} />
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} s={[0.86, 0.8, 0.1]} r={0.04} p={[(i % 4) * 1.15 - 1.72, 3.55 - Math.floor(i / 4) * 1.1, 1.5]} c={(i * 5) % 7 < (inside ? 6 : 3) ? '#FFF3B0' : WHITE} glow={0.2} />
        ))}
        <Box s={[1.3, 1, 0.12]} p={[0, 0.5, 1.52]} c={INK} />
        <Box s={[3.4, 0.85, 0.24]} r={0.1} p={[0, 4.75, 1]} c={INK} /><Word size={0.55} depth={0.1} p={[0, 4.75, 1.17]}>VENXR</Word>
      </Pop>
      <Pop at={0.3} position={[2.2, 0, -0.5]}>
        {([[0, 3.5, 8, 0.08], [0, -3.2, 8, 0.08], [-4, 0.15, 0.08, 6.7], [4, 0.15, 0.08, 6.7]] as const).map(([x, z, w, d], i) => (
          <Box key={i} s={[w, 0.9, d]} r={0.03} p={[x, 0.45, z]} c={wall} opacity={0.5} />
        ))}
        {[[-4, 3.5], [4, 3.5], [-4, -3.2], [4, -3.2]].map(([x, z]) => <Cyl key={x + '/' + z} r={0.14} h={1.2} p={[x, 0.6, z]} c={inside ? MINT : INK} />)}
      </Pop>
      <Pop at={0.45}>
        <Glide p={inside ? [0.6, 0, 1.5] : [-3.6, 0, 3.2]} speed={2.6} hop={0.15}>
          <Me pose={inside ? 'wave' : 'stand'} scale={1.15} rotation={[0, inside ? 0 : 0.7, 0]} />
          <Live run={(g, t) => void (g.position.y = 3 + Math.abs(Math.sin(t * 2.6)) * 0.35)}>
            <Ball r={0.42} p={[0, 0.5, 0]} c={RED} /><Cyl r={0} r2={0.36} h={0.75} p={[0, 0.02, 0]} c={RED} /><Ball r={0.17} p={[0, 0.55, 0.34]} />
          </Live>
        </Glide>
      </Pop>
      <Pop at={0.2} position={[-4.9, 0, -1.2]} rotation={[-0.06, 0.28, 0]}>
        <group {...tap(() => act('venxr', 'walk'))}>
          <Box s={[2.7, 5, 0.4]} r={0.19} p={[0, 2.5, 0]} c={INK} />
          <mesh position={[0, 2.5, 0.21]}><planeGeometry args={[2.36, 4.5]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
        </group>
      </Pop>
      <Pop at={0.6} position={[4.3, 0, 1.5]}><Bot c={YELLOW} wave={inside} rotation={[0, -0.3, 0]} /><Word size={0.3} depth={0.08} p={[0, 2.5, 0]} c={INK}>PIPO</Word></Pop>
      <Pop at={0.7} position={[-2.2, 0, -3.3]}><Tree c={MINT} /></Pop>
    </>
  )
}

/* ---------- The bench: an Excel file that runs a mixing tank ---------- */
type Stage = 'idle' | 'fill' | 'mix' | 'drain'
const ROW = { idle: -1, fill: 1, mix: 2, drain: 3 }
export function Bench() {
  const [stage, setStage] = useState<Stage>('idle')
  const steps = useSteps()
  useActor('bench', () => {
    setStage('fill')
    say('bench', 'Fill until the level sensor says stop.')
    steps([
      [2600, () => (setStage('mix'), say('bench', 'Mix until the timer runs out.'))],
      [6200, () => (setStage('drain'), say('bench', 'Drain the tank.'))],
      [8600, () => (setStage('idle'), say('bench', 'Batch done. Every step came from a spreadsheet row.'))],
    ])
  })
  const level = useRef(0.12)
  const spin = useRef(0)
  const on = stage !== 'idle'
  const lamps = [[RED, !on], [YELLOW, stage === 'fill' || stage === 'drain'], [LIME, stage === 'mix']] as const
  return (
    <>
      <Pop position={[-2.5, 0, -2]} rotation={[0, 0.1, 0]}>
        <Box s={[4.4, 5, 1.5]} r={0.12} p={[0, 2.6, 0]} c={'#E7EDFB'} />
        <Box s={[3.9, 4.4, 0.1]} r={0.04} p={[0, 2.6, 0.74]} c={INK} />
        {[4.15, 3, 1.85].map((y, r) => (
          <group key={y} position={[0, y, 0.85]}>
            <Box s={[3.7, 0.14, 0.08]} r={0.02} c={'#A9B8E6'} />
            {Array.from({ length: r === 0 ? 5 : 9 }, (_, i) => (
              <group key={i} position={[r === 0 ? i * 0.72 - 1.44 : i * 0.4 - 1.6, 0, 0.12]}>
                <Box s={[r === 0 ? 0.64 : 0.34, 0.74, 0.3]} r={0.04} c={r === 0 ? (i ? WHITE : SKY) : PAINT[(i + r * 2) % 7]} />
                {r === 0 && <Live run={(g, t) => void (g.visible = on ? Math.sin(t * 9 + i * 2) > -0.2 : i === 0)}><Box s={[0.14, 0.1, 0.06]} r={0.02} p={[0, 0.2, 0.16]} c={LIME} glow={0.9} /></Live>}
              </group>
            ))}
          </group>
        ))}
        {lamps.map(([c, lit], i) => (
          <group key={c} position={[(i - 1) * 0.9, 5.3, 0]}><Cyl r={0.3} h={0.2} c={INK} /><Ball r={0.3} p={[0, 0.2, 0]} c={lit ? c : '#9AA6C9'} glow={lit ? 0.55 : 0} /></group>
        ))}
        <group position={[0, 0.85, 0.85]} {...tap(() => act('bench', 'start'))}>
          <Box s={[2.2, 0.75, 0.2]} c={YELLOW} />
          <Glide p={[-0.5, 0, on ? 0.12 : 0.2]} speed={20}><Cyl r={0.26} h={0.24} rot={[Math.PI / 2, 0, 0]} c={MINT} glow={0.2} /></Glide>
          <Cyl r={0.26} h={0.24} p={[0.5, 0, 0.2]} rot={[Math.PI / 2, 0, 0]} c={RED} />
        </group>
      </Pop>
      <Pop at={0.3} position={[3.2, 0, -1.2]}>
        {[0, 1, 2].map((i) => <Box key={i} s={[0.2, 1.1, 0.2]} p={[Math.cos(i * 2.1 + 0.5) * 1.2, 0.5, Math.sin(i * 2.1 + 0.5) * 1.2]} c={INK} />)}
        <Cyl r={1.5} h={0.2} p={[0, 1.05, 0]} c={'#E7EDFB'} />
        <Live position={[0, 1.15, 0]} run={(g, _, dt) => {
          level.current = THREE.MathUtils.damp(level.current, stage === 'fill' || stage === 'mix' ? 0.6 : 0.12, 1.5, dt)
          g.scale.y = level.current
        }}>
          <Cyl r={1.4} h={2.9} p={[0, 1.45, 0]} c={PINK} />
        </Live>
        <Cyl r={1.5} h={2.9} p={[0, 2.6, 0]} c={WHITE} opacity={0.28} />
        <Cyl r={1.6} h={0.22} p={[0, 4.1, 0]} c={'#E7EDFB'} />
        <Box s={[0.9, 0.9, 0.9]} r={0.2} p={[0, 4.65, 0]} c={ORANGE} />
        <Live run={(g, _, dt) => {
          spin.current = THREE.MathUtils.damp(spin.current, stage === 'mix' ? 11 : 0, 2, dt)
          g.rotation.y += spin.current * Math.min(dt, 0.05)
        }}>
          <Cyl r={0.08} h={3} p={[0, 2.8, 0]} c={INK} /><Box s={[2, 0.36, 0.12]} r={0.05} p={[0, 1.8, 0]} c={INK} /><Box s={[0.12, 0.36, 2]} r={0.05} p={[0, 1.8, 0]} c={INK} /><Box s={[1.5, 0.3, 0.12]} r={0.05} p={[0, 3.3, 0]} c={INK} />
        </Live>
        <Cyl r={0.16} h={2.1} p={[-2, 4.4, 0]} rot={[0, 0, Math.PI / 2]} c={SKY} />
        <Ring r={0.34} t={0.09} p={[-1.9, 4.85, 0]} rot={[Math.PI / 2, 0, 0]} c={RED} />
      </Pop>
      <Pop at={0.5} position={[-5.3, 0, 2.1]} rotation={[-0.14, 0.4, 0]}>
        <Box s={[2.3, 1.9, 0.14]} p={[0, 1.15, 0]} c={'#14A05A'} />
        {Array.from({ length: 20 }, (_, i) => {
          const row = Math.floor(i / 4)
          return <Box key={i} s={[0.44, 0.27, 0.06]} r={0.01} p={[(i % 4) * 0.5 - 0.75, 1.82 - row * 0.33, 0.08]} c={row === 0 ? '#C9F2DA' : row === ROW[stage] ? YELLOW : WHITE} />
        })}
      </Pop>
      <Pop at={0.6} position={[0.4, 0, 2]}><Me pose="point" rotation={[0, 0.5, 0]} scale={1.2} /></Pop>
      <Pop at={0.7} position={[5.3, 0, 1.9]}><Bot c={SKY} carry rotation={[0, -0.5, 0]} jump={stage === 'mix' ? 1 : 0} /></Pop>
    </>
  )
}
