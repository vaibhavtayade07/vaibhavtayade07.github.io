/** Synthesised music and sound effects. Browsers keep them silent until the first click or key press. */
let ctx: AudioContext | undefined
let speaker: GainNode

function out(vol: number, len: number, at: number) {
  const g = ctx!.createGain()
  g.gain.setValueAtTime(vol, ctx!.currentTime + at)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx!.currentTime + at + len)
  g.connect(speaker)
  return g
}
function tone(from: number, to: number, len: number, type: OscillatorType = 'sine', vol = 0.14, at = 0) {
  const o = ctx!.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(from, ctx!.currentTime + at)
  o.frequency.exponentialRampToValueAtTime(to, ctx!.currentTime + at + len)
  o.connect(out(vol, len, at))
  o.start(ctx!.currentTime + at)
  o.stop(ctx!.currentTime + at + len)
}
function hiss(len: number, pitch: number, vol: number, at = 0) {
  const b = ctx!.createBuffer(1, ctx!.sampleRate * len, ctx!.sampleRate)
  b.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1))
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter()
  s.buffer = b
  f.type = 'bandpass'
  f.frequency.value = pitch
  s.connect(f).connect(out(vol, len, at))
  s.start(ctx!.currentTime + at)
}
const pop = () => tone(320, 900, 0.1)
const chime = () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.35, 'triangle', 0.1, i * 0.08))

const FX: Record<string, () => void> = {
  'sound/on': chime,
  'bronze/shoot': () => (hiss(0.16, 1500, 0.5), tone(180, 45, 0.2, 'triangle', 0.3)),
  'studio/ship': () => (tone(140, 90, 0.15, 'square', 0.06), tone(400, 1000, 0.14, 'sine', 0.14, 0.9)),
  'one-day/run': () => [0, 1, 2, 3].forEach((i) => tone(440 + i * 110, 660 + i * 110, 0.14, 'triangle', 0.12, 0.5 + i * 1.3)),
  'treta/yes': chime,
  'treta/no': () => (hiss(0.25, 900, 0.3), tone(220, 110, 0.25, 'triangle', 0.12)),
  'three-papers/dial': () => tone(900, 700, 0.05, 'square', 0.05),
  'airport/S': () => hiss(1.1, 900, 0.25),
  'airport/M': () => hiss(1.3, 600, 0.3),
  'airport/L': () => hiss(1.6, 380, 0.4),
  'bench/start': () => (tone(90, 120, 2.4, 'sawtooth', 0.03), tone(120, 180, 3.4, 'sawtooth', 0.04, 2.6)),
  'forest/splash': () => {
    tone(330, 620, 0.22, 'sawtooth', 0.07)
    tone(620, 480, 0.6, 'sawtooth', 0.07, 0.2)
    hiss(1.2, 2600, 0.2, 0.5)
  },
  'contact/throw': () => (hiss(0.5, 1800, 0.25), chime()),
}

// Background music: a slow music box, one chord per bar.
const CHORDS = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]]
const BEAT = 0.36
let bar = 0, next = 0
function music() {
  const now = ctx!.currentTime
  if (ctx!.state !== 'running' || next > now + 1) return
  const at = Math.max(0.05, next - now), chord = CHORDS[bar++ % CHORDS.length]
  tone(chord[0] / 2, chord[0] / 2, BEAT * 7, 'sine', 0.06, at)
  ;[0, 2, 1, 3, 2, 1, 3, 2].forEach((n, i) => {
    const f = chord[n] * (Math.random() < 0.3 ? 4 : 2)
    if (i % 2 === 0 || Math.random() < 0.6) tone(f, f, 1.1, 'triangle', 0.03, at + i * BEAT)
  })
  next = now + at + BEAT * 8
}

export function unlock() {
  if (!ctx) {
    ctx = new AudioContext()
    speaker = new GainNode(ctx, { gain: 1.7 })
    speaker.connect(ctx.destination)
    setInterval(music, 400)
  }
  void ctx.resume()
}
export const hush = (quiet: boolean) => void (quiet ? ctx?.suspend() : ctx?.resume())
export const play = (key: string) => void (ctx && (FX[key] ?? pop)())
