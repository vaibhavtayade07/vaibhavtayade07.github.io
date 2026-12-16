import { useEffect, useRef, useSyncExternalStore } from 'react'
import { play, unlock } from './sound'

type State = {
  active: number
  /** Last line each scene said, shown as a speech bubble. */
  said: Record<string, string>
  played: Record<string, true>
  sound: boolean
}

let state: State = { active: 0, said: {}, played: {}, sound: false }
const subs = new Set<() => void>()
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch }
  subs.forEach((f) => f())
}

export const useStory = <T,>(pick: (s: State) => T) =>
  useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => pick(state))

export const setActive = (i: number) => i !== state.active && set({ active: i })
export const say = (id: string, text: string) => set({ said: { ...state.said, [id]: text } })

export const toggleSound = () => {
  unlock()
  set({ sound: !state.sound })
}

const actors: Record<string, (act: string) => void> = {}
/** Called by the page buttons and by taps on the 3D objects. */
export const act = (id: string, name: string) => {
  if (!actors[id]) return
  if (!state.played[id]) set({ played: { ...state.played, [id]: true } })
  if (state.sound) play(`${id}/${name}`)
  actors[id](name)
}

export function useActor(id: string, handler: (act: string) => void) {
  const latest = useRef(handler)
  latest.current = handler
  useEffect(() => {
    actors[id] = (a) => latest.current(a)
    return () => void delete actors[id]
  }, [id])
}

/** Timed steps. Starting a new run cancels the one before. */
export function useSteps() {
  const timers = useRef<number[]>([])
  const clear = () => timers.current.forEach(clearTimeout)
  useEffect(() => clear, [])
  return (steps: [ms: number, run: () => void][]) => {
    clear()
    timers.current = steps.map(([ms, run]) => window.setTimeout(run, ms))
  }
}

/** Scroll position in chapters, written by the camera rig every frame. 3.5 is halfway from 3 to 4. */
export const scroll = { p: -0.75 }
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
