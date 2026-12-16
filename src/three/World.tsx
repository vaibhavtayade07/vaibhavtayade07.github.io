import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CHAPTERS } from '../story'
import { reduced, scroll, setActive } from '../store'
import { Clay, DART, FLAT, Island, drawn, geo, mat, paperGeometry, place, WHITE, type V3 } from './kit'
import { SCENES } from './scenes'

const N = CHAPTERS.length
const { clamp, damp, lerp, degToRad } = THREE.MathUtils
const ease = (t: number) => t * t * (3 - 2 * t)
const mix = (p: number) => {
  const i = clamp(Math.floor(p), 0, N - 2)
  return { i, t: clamp(p - i, 0, 1) }
}

const skies = CHAPTERS.map((c) => new THREE.Color(c.sky).getHSL({ h: 0, s: 0, l: 0 }))
/** Blend sky colours the short way round the colour wheel, so mixes stay bright. */
function skyAt(p: number, out: THREE.Color) {
  const { i, t } = mix(p)
  const a = skies[i], b = skies[i + 1]
  const dh = ((b.h - a.h + 1.5) % 1) - 0.5
  return out.setHSL((a.h + dh * t + 1) % 1, lerp(a.s, b.s, t), lerp(a.l, b.l, t))
}

const rest = CHAPTERS.map((c, i) => place(i).add(new THREE.Vector3(...c.sheet.p)))
/** Flight path of the paper plane between two cards. */
function flight(i: number, t: number, out: THREE.Vector3) {
  out.lerpVectors(rest[i], rest[i + 1], t)
  const arc = Math.sin(Math.PI * t)
  out.y += arc * 6
  out.x += Math.sin(Math.PI * 2 * t) * 3.2 * (i % 2 ? 1 : -1)
  return out
}

function Rig() {
  const v = useMemo(() => ({ c: new THREE.Vector3(), q: new THREE.Vector3(), sky: new THREE.Color(), x: 0, y: 0, turn: 0, drag: false }), [])
  const canvas = useThree((s) => s.gl.domElement)
  // Drag sideways to spin the card. Let go and it swings back.
  useEffect(() => {
    const down = () => void (v.drag = true)
    const up = () => void (v.drag = false)
    const move = (e: PointerEvent) => v.drag && (v.turn = clamp(v.turn - (e.movementX / innerWidth) * 3.4, -1.1, 1.1))
    canvas.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [canvas, v])
  const sun = useRef<THREE.DirectionalLight>(null!)
  const still = useMemo(reduced, [])
  useFrame(({ camera, scene, size, pointer }, dt) => {
    const el = document.getElementById('story')!
    const u = clamp(-el.getBoundingClientRect().top / (el.offsetHeight / N), 0, N - 1)
    const i = Math.floor(u)
    // Each chapter holds still while its text is pinned, then flies to the next one.
    const goal = i + ease(clamp((u - i - 0.4) / 0.6, 0, 1))
    scroll.p = still ? Math.round(goal) : damp(scroll.p, goal, 4.5, Math.min(dt, 0.05))
    setActive(Math.round(goal))

    const { i: k, t } = mix(scroll.p)
    const A = CHAPTERS[k], B = CHAPTERS[k + 1]
    const air = Math.sin(Math.PI * t)
    const aspect = size.width / size.height
    const tall = aspect < 1
    const short = tall && size.height <= 720 // same limit as index.css
    const zoom = tall ? (short ? 1.3 : 1.22) / aspect : Math.max(1.14, 2.04 / aspect)
    const intro = Math.max(0, -scroll.p)

    v.c.lerpVectors(place(k), place(k + 1), t)
    v.c.y += lerp(A.cam.y ?? 1, B.cam.y ?? 1, t)
    if (air > 0.001) v.c.lerp(flight(k, t, v.q), air * 0.55)

    v.x = damp(v.x, still ? 0 : pointer.x, 3, dt)
    v.y = damp(v.y, still ? 0 : pointer.y, 3, dt)
    if (!v.drag) v.turn = damp(v.turn, 0, 2.2, dt)
    const az = v.turn + degToRad(lerp(A.cam.az, B.cam.az, t) + (still ? 0 : (u - goal) * 26) + v.x * 4)
    const elv = degToRad(lerp(A.cam.el, B.cam.el, t) + air * 6 - v.y * 2.5 + intro * 30)
    const dist = (lerp(A.cam.dist, B.cam.dist, t) + air * 3 + intro * 14) * zoom
    camera.position.set(
      v.c.x + Math.sin(az) * Math.cos(elv) * dist,
      v.c.y + Math.sin(elv) * dist,
      v.c.z + Math.cos(az) * Math.cos(elv) * dist,
    )
    camera.lookAt(v.c)

    // Slide the picture away from the text: sideways on wide screens, up on tall ones.
    const off = (c: typeof A) => (c.side === 'left' ? -0.205 : 0.205)
    const ox = tall ? 0 : lerp(off(A), off(B), ease(t)) * (1 - air * 0.5)
    ;(camera as THREE.PerspectiveCamera).setViewOffset(
      size.width, size.height, ox * size.width, (short ? 0.245 : tall ? 0.21 : 0.035) * size.height, size.width, size.height,
    )

    skyAt(scroll.p, v.sky)
    ;(scene.background as THREE.Color).copy(v.sky)
    const fog = scene.fog as THREE.Fog
    fog.color.copy(v.sky)
    fog.near = dist * 1.2
    fog.far = dist * 1.2 + 52
    sun.current.position.set(v.c.x + 7, v.c.y + 15, v.c.z + 9)
    sun.current.target.position.copy(v.c)
    sun.current.target.updateMatrixWorld()
  }, -1)
  return (
    <directionalLight ref={sun} intensity={2.3} color="#FFF6E5" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5}
      shadow-bias={-0.0004} shadow-normalBias={0.03}>
      <orthographicCamera attach="shadow-camera" args={[-11, 11, 11, -11, 1, 40]} />
    </directionalLight>
  )
}

function Paper() {
  const ref = useRef<THREE.Mesh>(null!)
  const g = useMemo(() => paperGeometry(), [])
  const map = useMemo(
    () =>
      drawn(256, 358, (c) => {
        c.fillStyle = '#fff'
        c.fillRect(0, 0, 256, 358)
        c.fillStyle = '#FF4B3E'
        c.fillRect(26, 30, 92, 18)
        c.fillStyle = '#B9C6E4'
        for (let y = 74; y < 320; y += 24) c.fillRect(26, y, y % 72 === 2 ? 120 : 204, 8)
      }),
    [],
  )
  const v = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), m: new THREE.Matrix4(), fly: new THREE.Quaternion(), sit: new THREE.Quaternion(), e: new THREE.Euler() }), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  useFrame(({ clock }) => {
    const { i, t } = mix(scroll.p)
    const A = CHAPTERS[i].sheet, B = CHAPTERS[i + 1].sheet
    const fold = ease(clamp(Math.min(t, 1 - t) / 0.16, 0, 1))
    flight(i, t, v.a)
    flight(i, Math.min(t + 0.02, 1), v.b)
    v.m.lookAt(v.a, v.b, up)
    v.fly.setFromRotationMatrix(v.m)
    const s = t < 0.5 ? A : B
    v.sit.setFromEuler(v.e.set(...s.r))
    ref.current.position.copy(v.a)
    ref.current.position.y += Math.sin(clock.elapsedTime * 1.6) * 0.1 * (reduced() ? 0 : 1) + Math.max(0, -scroll.p) * 9
    ref.current.quaternion.slerpQuaternions(v.sit, v.fly, fold)
    ref.current.scale.setScalar(lerp(s.s, 1.5, fold))
    const pos = g.attributes.position as THREE.BufferAttribute
    FLAT.forEach((f, n) => pos.setXYZ(n, lerp(f[0], DART[n][0], fold), lerp(f[1], DART[n][1], fold), lerp(f[2], DART[n][2], fold)))
    pos.needsUpdate = true
    g.computeVertexNormals()
  })
  return (
    <mesh ref={ref} geometry={g} castShadow frustumCulled={false}>
      <meshStandardMaterial map={map} side={THREE.DoubleSide} roughness={0.8} emissive="#ffffff" emissiveIntensity={0.18} flatShading />
    </mesh>
  )
}

const DOTS = 18
/** Dotted trail to the next storyboard frame. */
function Trail({ i }: { i: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(() => {
    const t = scroll.p - i
    // Only the way ahead is drawn. The plane rubs out each dot as it passes.
    ref.current.visible = t > -0.5 && t < 1
    if (!ref.current.visible) return
    for (let j = 0; j < DOTS; j++) {
      const at = (j + 2) / (DOTS + 3)
      flight(i, at, o.position)
      o.scale.setScalar(Math.max(0.001, clamp((at - t) * 12, 0, 1) * clamp((t + 0.5) * 3, 0, 1)))
      o.updateMatrix()
      ref.current.setMatrixAt(j, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geo('dot', () => new THREE.SphereGeometry(0.09, 10, 8)), mat(WHITE, 0.5), DOTS]} frustumCulled={false} dispose={null} />
}

const puff = [
  { a: [0, 0, 0] as V3, r: 1, c: WHITE },
  { a: [1.2, -0.15, 0.1] as V3, r: 0.75, c: WHITE },
  { a: [-1.2, -0.2, 0] as V3, r: 0.7, c: WHITE },
  { a: [0.4, 0.5, -0.2] as V3, r: 0.7, c: WHITE },
]
function Clouds({ i }: { i: number }) {
  const ref = useRef<THREE.Group>(null!)
  const at = useMemo(() => place(i), [i])
  const s = CHAPTERS[i].side === 'left' ? 1 : -1 // keep clouds off the text side
  useFrame(() => {
    // Gone before the camera passes, so they never block the next scene.
    const left = clamp((i + 0.6 - scroll.p) * 4, 0, 1)
    ref.current.visible = left > 0 && i - scroll.p < 2
    ref.current.children.forEach((c) => c.scale.setScalar(Math.max(0.001, left * (1.1 + ((i * 7) % 5) * 0.16))))
  })
  return (
    <group ref={ref} position={at}>
      <group position={[s * (7 + (i % 3) * 2), 7.5, -15]}><Clay id="cloud" blobs={puff} k={0.4} cell={0.16} /></group>
      <group position={[s * 14, -5, -11]}><Clay id="cloud" blobs={puff} k={0.4} cell={0.16} /></group>
    </group>
  )
}

export default function World({ running }: { running: boolean }) {
  return (
    <Canvas
      shadows="soft"
      flat
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 30, near: 1, far: 260 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <color attach="background" args={[CHAPTERS[0].sky]} />
      <fog attach="fog" args={[CHAPTERS[0].sky, 30, 80]} />
      <hemisphereLight args={['#FFFFFF', '#FFE3C2', 2.1]} />
      <Rig />
      <Paper />
      {CHAPTERS.slice(1).map((c, i) => <Trail key={c.id} i={i} />)}
      {CHAPTERS.map((c, i) => <Clouds key={c.id} i={i} />)}
      {CHAPTERS.map((c, i) => {
        const Scene = SCENES[c.id]
        return <Island key={c.id} i={i}><Scene /></Island>
      })}
    </Canvas>
  )
}
