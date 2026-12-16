// npm test (Node 22.18 or newer reads the TypeScript file directly)
import assert from 'node:assert/strict'
import { STANDS, judge, pickStand } from '../src/rules.ts'

// Stands: bridge first, then the smallest that fits, then by id. Never too small, never taken.
assert.equal(pickStand('S', new Set()).id, 'C05')
assert.equal(pickStand('M', new Set()).id, 'C03')
assert.equal(pickStand('L', new Set(['C01', 'C02'])).id, 'R01')
for (const size of ['S', 'M', 'L']) {
  const busy = new Set()
  for (let s; (s = pickStand(size, busy)); busy.add(s.id)) {
    assert.ok(!busy.has(s.id))
    assert.ok('SML'.indexOf(s.size) >= 'SML'.indexOf(size))
  }
  assert.equal(busy.size, STANDS.filter((s) => 'SML'.indexOf(s.size) >= 'SML'.indexOf(size)).length)
}

// Invoices: a wrong price is never paid, and agents only pay from level 2 up.
for (const level of [0, 1, 2, 3]) {
  assert.notEqual(judge(level, false).to, 'paid')
  assert.equal(judge(level, true).to === 'paid', level >= 2)
}
console.log('rules ok')
