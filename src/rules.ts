/** Small copies of the real decision rules, so the toys behave like the projects do. */

export type Size = 'S' | 'M' | 'L'
export type Stand = { id: string; size: Size; bridge: boolean }
const RANK = { S: 1, M: 2, L: 3 }

/** aleph-stand-allocation: 5 bridge stands and 9 remote ones. */
export const STANDS: Stand[] = [
  ...(['L', 'L', 'M', 'M', 'S'] as Size[]).map((size, i) => ({ id: `C0${i + 1}`, size, bridge: true })),
  ...(['L', 'L', 'M', 'M', 'M', 'S', 'M', 'L', 'M'] as Size[]).map((size, i) => ({ id: `R0${i + 1}`, size, bridge: false })),
]

/** Bridge before remote, then the smallest stand that fits, then stand id. */
export const pickStand = (size: Size, busy: Set<string>) =>
  STANDS.filter((s) => RANK[s.size] >= RANK[size] && !busy.has(s.id)).sort(
    (a, b) => Number(b.bridge) - Number(a.bridge) || RANK[a.size] - RANK[b.size] || a.id.localeCompare(b.id),
  )[0]

/** three-way-match: what the agents may do alone at each autonomy level. */
export const LEVELS = ['Observe', 'Suggest', 'Act when clean', 'Act within policy']
export function judge(level: number, clean: boolean): { to: 'paid' | 'human' | 'watch'; line: string } {
  if (level === 0) return { to: 'watch', line: `I only watch at this level. I would have ${clean ? 'paid it' : 'stopped it'}.` }
  if (!clean) return { to: 'human', line: 'The price does not match the order. This one goes to a human.' }
  if (level === 1) return { to: 'human', line: 'All three agree. I suggest paying. Waiting for a human.' }
  return { to: 'paid', line: 'All three agree. Paid, and the owner was told.' }
}
