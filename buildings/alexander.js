// Samuel Alexander Building (OSM 14249231). Photos: red brick with white stone dressings, balustraded set-back
// upper floor, and a tall Portland stone portico with two fluted columns, FACULTY OF ARTS and a pediment.
import { Kit, Face, footprint, solidRing, gable } from './kit'
import { pi } from '../world'
export default function alexander() {
  let k = new Kit(), { flat } = k, H = 12.4
  const stone = '#ded8ca', white = '#eee9dd', brick = '#a8432f'
  solidRing(14249231, H)
  let b = footprint(14249231)
  let walls = k.prism('brick', brick, b.r[0], 0, H, '#6b6a6a')
  for (let f of walls) {
    f.band(flat, '#77756f', 0, 1.1, 0.1, 0.3)
    f.band(flat, stone, 6.6, 7.1, 0.3, 0.8)
    f.band(flat, stone, 10.7, 12.6, 0.12, 0.4)
    f.band(flat, white, 12.3, 12.75, 0.35, 0.9)
    if (f.len < 5) continue
    f.steps(3.7, (u) => {
      f.window(k, u, 3.9, 1.5, 2.6, white, [3, 3], '#54626c')
      f.window(k, u, 9.1, 1.35, 1.5, white, [2, 1], '#54626c')
      for (let i = -3; i <= 3; i++) f.box(flat, white, u + i * 0.27, 7.5, 0.5, 0.13, 0.8, 0.15)
      f.box(flat, stone, u, 7.98, 0.5, 2.3, 0.16, 0.3)
    })
  }
  // Portico facing Lime Grove
  let p = new Face(-114.7, -62.6, -114.7, -75.1), L = p.len, m = L / 2
  p.box(flat, stone, m, 7.6, -3.4, L + 1, 15.2, 7)
  for (let u of [0.9, L - 0.9]) {
    p.box(flat, white, u, 7, 1.1, 1.9, 11.6, 2.2)
    p.box(flat, stone, u, 12.6, 1.1, 2.2, 0.5, 2.5)
  }
  for (let u of [m - 2.55, m + 2.55]) {
    let [x, z] = p.at(u, 1.25)
    flat.cyl(white, x, 7, z, 0.72, 11, 0.6, 16)
    for (let i = 0; i < 16; i++) flat.box('#c8c1b1', x + 0.68 * Math.cos((i * pi) / 8), 6.8, z + 0.68 * Math.sin((i * pi) / 8), 0.07, 10.4, 0.07)
    flat.cyl(white, x, 1.35, z, 0.95, 0.4, 0.85, 16)
    flat.cyl(white, x, 12.5, z, 0.7, 0.5, 0.98, 16)
    flat.box(white, x, 12.8, z, 2, 0.3, 2)
  }
  p.box(flat, white, m, 13.7, 1, L + 0.8, 1.6, 2.7)
  p.sign('FACULTY OF ARTS', m, 13.65, 2.37, 8, 1.05, null, '#8d7444', 'bold 84px Georgia')
  p.box(flat, stone, m, 14.75, 1.1, L + 2, 0.5, 3.6)
  p.steps(0.5, (u) => p.box(flat, white, u, 14.42, 2.5, 0.24, 0.22, 0.4))
  gable(flat, '#c9c2b2', p, m, 15, 2.6, L + 1.6, 3.1, 8)
  gable(flat, white, p, m, 15.35, 2.7, L - 2, 2.2, 0.2)
  for (let s of [-1, 1]) p.box(flat, stone, m + (s * (L + 1.8)) / 4, 16.75, 2.6, Math.hypot((L + 1.8) / 2, 3.1), 0.4, 0.9, -s * Math.atan2(3.1, (L + 1.8) / 2))
  // Door, cartouche and steps
  p.box(flat, white, m, 3.9, 0.2, 3.5, 5.8, 0.5)
  p.box(flat, '#4a2c22', m, 3.5, 0.42, 2.2, 4.8, 0.1)
  for (let i of [-0.55, 0.55]) for (let y of [1.9, 3.4, 4.9]) p.box(flat, '#6b4231', m + i, y, 0.5, 0.8, 1.1, 0.06)
  p.box(flat, white, m, 6.9, 0.5, 4.2, 0.4, 0.9)
  // Niche with a statue above the door
  p.box(flat, '#cfc8b8', m, 9.6, 0.2, 1.7, 3.4, 0.24)
  p.box(flat, '#a39b8a', m, 9.5, 0.3, 1.2, 2.8, 0.1)
  p.box(flat, white, m, 9.2, 0.45, 0.46, 1.7, 0.3)
  { let [x, z] = p.at(m, 0.48); flat.orb(white, x, 10.25, z, 0.2, 0.25, 0.2) }
  p.box(flat, white, m, 11.4, 0.4, 2.1, 0.24, 0.5)
  for (let i = 0; i < 7; i++) p.box(flat, i % 2 ? '#b7b0a1' : '#c4bdad', m, 0.08 + i * 0.16, 2.3 + (6 - i) * 0.2, L + 1 - i * 0.2, 0.16, 0.6 + (i == 6 ? 1.4 : 0))
  for (let s of [-1.6, 1.6]) {
    p.box(flat, '#22252a', m + s, 1.25, 3.2, 0.07, 0.07, 2, 0)
    for (let j of [2.4, 3.2, 4]) p.box(flat, '#22252a', m + s, 0.7, j, 0.06, 1.2, 0.06)
  }
  // Rows of brick chimneys on the front and side ranges
  let stacks = Array.from({ length: 5 }, (_, i) => [-205 + i * 15, -104]).concat([-96, -87, -79, -58, -52, -45].map((z) => [-124, z]), [-140, -156, -172].map((x) => [x, -52]))
  for (let [x, z] of stacks) {
    k.brick.box(brick, x, 14.4, z, 1.1, 4, 2.2)
    flat.box(stone, x, 16.2, z, 1.4, 0.25, 2.5)
    for (let o of [-0.6, 0, 0.6]) flat.cyl('#c0664c', x, 16.8, z + o, 0.17, 0.9, 0.14, 7)
  }
  k.finish()
}
