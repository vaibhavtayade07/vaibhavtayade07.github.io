// Makes src/assets/baloo.typeface.json, the font behind the 3D letters. Only needed to change it:
// npm i --no-save opentype.js && node scripts/typeface.mjs Baloo2-ExtraBold.ttf src/assets/baloo.typeface.json
import opentype from 'opentype.js'; import fs from 'fs'
const [,, src, out] = process.argv
const b = fs.readFileSync(src); const f = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
// three.js wants every outer contour clockwise. A few glyphs are drawn the other way round.
function wind(cmds) {
  const cs = []; for (const c of cmds) { if (c.type === 'M') cs.push([]); if (c.type !== 'Z') cs.at(-1).push(c) }
  const area = (k) => k.reduce((a, c, i) => { const n = k[(i + 1) % k.length]; return a + c.x * n.y - n.x * c.y }, 0)
  const big = cs.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a), cs[0] ?? [])
  if (!cs.length || area(big) < 0) return cmds
  return cs.flatMap((k) => { const last = k.at(-1), r = [{ type: 'M', x: last.x, y: last.y }]
    for (let i = k.length - 1; i > 0; i--) r.push({ ...k[i], x: k[i - 1].x, y: k[i - 1].y })
    return r })
}
const glyphs = {}; const r = Math.round
for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ,.!?') {
  const g = f.charToGlyph(ch); let o = ''
  for (const c of wind(g.path.commands)) {
    if (c.type === 'M') o += `m ${r(c.x)} ${r(c.y)} `
    if (c.type === 'L') o += `l ${r(c.x)} ${r(c.y)} `
    if (c.type === 'Q') o += `q ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} `
    if (c.type === 'C') o += `b ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} `
  }
  glyphs[ch] = { ha: r(g.advanceWidth), o: o.trim() }
}
fs.writeFileSync(out, JSON.stringify({ glyphs, familyName: 'Baloo 2 ExtraBold (Ek Type, SIL OFL 1.1)', ascender: r(f.ascender), descender: r(f.descender), underlinePosition: -100, underlineThickness: 50, boundingBox: { xMin: 0, yMin: r(f.descender), xMax: 1000, yMax: r(f.ascender) }, resolution: f.unitsPerEm, original_font_information: {} }))
console.log(f.unitsPerEm, fs.statSync(out).size, glyphs.A.o.slice(0, 120))
