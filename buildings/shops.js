// Real shops at their real addresses, checked against public listings in December 2026. Lettering is plain; no logos.
import { Kit, footprint, solidRing, Face } from './kit'

// A shopfront on a wall between u0 and u1.
export function shopfront(k, f, u0, u1, name, { bg = '#26282c', fg = '#ffffff', y = 3.55, h = 0.8, inside = '#d9a765', frame = '#1e2125', font } = {}) {
  let m = (u0 + u1) / 2, w = u1 - u0, top = y - h / 2
  f.box(k.flat, inside, m, top / 2 + 0.2, 0.02, w - 0.3, top - 0.4, 0.1)
  f.curtain(k, '#65777c', frame, 0.35, top, 1.7, [2.5], 0.16, u0 + 0.15, u1 - 0.15)
  // Counters and lights glimpsed through the glass
  for (let i = 0; i < w / 2.2; i++) f.box(k.flat, i % 2 ? '#7c4f2f' : '#efe3c8', u0 + 1 + i * 2.2, 0.95, 0.22, 1.2, 0.7, 0.05)
  f.box(k.flat, frame, m, 0.18, 0.2, w, 0.36, 0.3)
  f.box(k.flat, frame, u1 - 1.3, 1.25, 0.26, 1.25, 2.5, 0.08)
  f.box(k.glass, '#93abb0', u1 - 1.3, 1.3, 0.31, 1, 2.1, 0.05)
  if (bg) f.box(k.flat, bg, m, y, 0.3, w - 0.1, h + 0.12, 0.34)
  let tw = Math.min(w - 0.5, name.length * h * 0.62)
  if (name.trim()) f.sign(name, m, y, bg ? 0.49 : 0.34, tw, h * 0.94, null, fg, font)
  if (bg) {
    // Hanging sign
    f.box(k.flat, bg, u0 + 0.35, y - 0.1, 0.95, 0.08, 0.75, 0.85)
  }
}
export function tables(k, f, u0, u1, out, colour) {
  f.steps(2.4, (u) => {
    let [x, z] = f.at(u, out)
    k.flat.cyl('#4a4d52', x, 0.37, z, 0.05, 0.74, 0.05, 6)
    k.flat.cyl('#d9d4c8', x, 0.76, z, 0.42, 0.05, 0.42, 12)
    for (let s of [-0.72, 0.72]) {
      f.box(k.flat, colour, u + s, 0.45, out, 0.46, 0.08, 0.46)
      f.box(k.flat, colour, u + s * 1.28, 0.72, out, 0.06, 0.5, 0.46)
    }
  }, u0, u1)
}
const terrace = [
  // id, storeys, brick, [[x from, x to, name, options]]
  [136999035, 3, '#9a4a38', [[508.5, 526, 'UMAMI', { bg: '#171719', fg: '#f0c869' }]]],
  [136999043, 4, '#8d4636', []],
  [136999045, 3, '#a65440', [[576.8, 586, 'DIXY CHICKEN', { bg: '#c62330' }], [589, 596.6, 'THE GRUMPY BAKER', { bg: '#1f1a1c', fg: '#f3d7a4' }]]],
  [136999040, 2, '#b0654d', [[597.2, 603.4, 'ZAYTONI', { bg: '#40582f' }]]],
  [136999041, 2, '#93503d', []],
  [136999042, 2, '#a9583f', [[610.6, 616.6, 'BABYLON', { bg: '#7a1f2b', fg: '#f7dc9b' }]]],
  [136999047, 2, '#8a4a3b', [[617.1, 622.5, 'JOHNNY ROADHOUSE MUSIC', { bg: '#14418a' }]]],
  [136999056, 2, '#a5513c', [[623, 628.6, 'PIZZA CO.', { bg: '#c8321f' }]]],
  [136999037, 2, '#985040', [[629.2, 634.7, 'POPOLINO’S', { bg: '#1c6b3a' }]]],
  [136999053, 5, '#8c4433', [[635.6, 650, 'ARCHIE’S', { bg: '#e64f8c' }]]],
  [136999039, 5, '#a04e3b', []],
]
export const terraceIds = terrace.map((t) => t[0])
export default function shops() {
  let k = new Kit(), { flat } = k
  for (let [id, n, colour, units] of terrace) {
    let H = 4.4 + (n - 1) * 3.2 + 0.7, r = footprint(id).r[0]
    solidRing(id, H)
    let walls = k.prism('brick', colour, r, 0, H, '#5f5a58')
    for (let f of walls) {
      f.band(flat, '#d8cdb9', H - 0.35, H + 0.12, 0.12, 0.4)
      if (f.len < 3.5) continue
      let front = f.nz < -0.9 && f.z < 46
      if (front) f.band(flat, '#d8cdb9', 4.25, 4.5, 0.15, 0.36)
      f.steps(2.7, (u) => {
        for (let i = front ? 1 : 0; i < n; i++) f.window(k, u, (i ? 4.4 + (i - 1) * 3.2 : 0.7) + 1.55, 1.1, 1.75, '#ece6d9', [1, 1])
      })
      if (!front) continue
      // Walls facing the road run from high x to low x
      for (let [a, b, name, o] of units) shopfront(k, f, f.x - b, f.x - a, name, o)
      if (!units.length) shopfront(k, f, 0.4, f.len - 0.4, ' ', { bg: '#54575c', inside: '#6d7074' })
    }
  }
  // Tesco Express, in the base of Oxford House
  let t = new Face(809.4, 51.7, 769.5, 51.1)
  shopfront(k, t, 12, 27, 'TESCO EXPRESS', { bg: '#0b56a4', y: 3.6, h: 0.95 })
  k.finish()
}
