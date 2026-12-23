// Holy Name Church (OSM 79713960). Photos: sandstone French Gothic; deep gabled portal, paired lancets, square
// tower turning octagonal with open tracery, corner pinnacles, lower chapels and slate roofs either side.
import { Kit, Face, box4, solidRing, arched, gable } from './kit'
import { pi } from '../world'
const stone = '#c0a06d', soot = '#97804f', edge = '#d6bc8c', slate = '#4d545f', dark = '#241f22', lead = '#4c6074'
export default function holyname() {
  let k = new Kit(), { flat } = k
  solidRing(79713960, 24)
  let pinnacle = (x, y, z, r, h) => {
    flat.cyl(stone, x, y + h * 0.2, z, r, h * 0.4, r * 0.95, 8)
    flat.cyl(soot, x, y + h * 0.7, z, r * 0.95, h * 0.6, 0.04, 8)
    flat.cyl(edge, x, y + h * 0.4, z, r * 1.2, 0.14, r * 1.2, 8)
  }
  // Nave, aisles, transepts
  let nave = k.prism('brick', stone, box4(-202, 62, -185, 104), 0, 19)
  let aisles = k.prism('brick', stone, [[-210.7, 61], [-210.5, 97.6], [-174.5, 97.6], [-178.8, 61]], 0, 9)
  k.prism('brick', stone, box4(-207, 84, -178, 95), 0, 17)
  for (let f of aisles) {
    f.band(flat, edge, 8.7, 9.2, 0.15, 0.5)
    if (Math.abs(f.nx) < 0.8) continue
    f.steps(5.4, (u, w) => {
      arched(flat, edge, f, u, 2, 0.02, 2.3, 5.2, 0.12)
      arched(k.glass, lead, f, u, 2.2, 0.12, 1.7, 4.7, 0.08)
      f.box(flat, stone, u - w / 2, 4.6, 0.5, 0.9, 9.2, 1.1)
      let [x, z] = f.at(u - w / 2, 0.6)
      pinnacle(x, 9.2, z, 0.42, 3.2)
    })
  }
  for (let f of nave) {
    if (Math.abs(f.nx) < 0.8) continue
    f.steps(5.25, (u) => {
      arched(flat, edge, f, u, 12.2, 0.02, 2.5, 5.4, 0.12)
      arched(k.glass, lead, f, u, 12.4, 0.12, 1.9, 4.9, 0.08)
    })
  }
  // Pitched roofs
  let roofZ = (x, y, w, h, z0, z1) => gable(flat, slate, new Face(x - 1, z1, x + 1, z1), 1, y, 0, w, h, z1 - z0)
  let roofX = (z, y, w, h, x0, x1) => gable(flat, slate, new Face(x1, z + 1, x1, z - 1), 1, y, 0, w, h, x1 - x0)
  roofZ(-193.5, 19, 18.4, 9.5, 62, 104.5)
  roofX(89.5, 17, 12, 7.5, -207.4, -177.6)
  flat.cyl(stone, -193.5, 8, 104, 8.6, 16, 8.6, 10)
  flat.cyl(slate, -193.5, 20, 104, 9, 8, 0.4, 10)
  // Fleche over the crossing
  flat.cyl(slate, -193.5, 32, 89.5, 1.1, 9, 0.05, 8)

  // West tower on Oxford Road, turned with the footprint
  let C = [-195.6, 62.2], a = 0.113, s = 13.4 / 2, ca = Math.cos(a), sa = Math.sin(a)
  let sq = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, z]) => [C[0] + x * ca + z * sa, C[1] - x * sa + z * ca])
  let tower = k.prism('brick', stone, sq(s), 0, 34)
  for (let f of tower) {
    for (let y of [0.6, 11.4, 23.4, 33.8]) f.band(flat, y > 30 ? edge : soot, y - 0.25, y + 0.3, 0.12, 0.5)
    for (let u of [0.6, f.len - 0.6]) {
      f.box(k.brick, stone, u, 17, 0.45, 1.9, 34, 1.3)
      for (let y of [11.4, 23.4, 34]) f.box(flat, edge, u, y, 0.5, 2.1, 0.35, 1.5)
    }
    for (let d of [-3.1, -1.15, 1.15, 3.1]) {
      arched(flat, edge, f, f.len / 2 + d, 13.4, 0.02, 1.75, 9.2, 0.2)
      arched(flat, '#3b3a3b', f, f.len / 2 + d, 13.7, 0.2, 1.25, 8.4, 0.05)
      for (let j = 0; j < 9; j++) f.box(flat, '#5d5548', f.len / 2 + d, 14.3 + j * 0.78, 0.27, 1.2, 0.2, 0.12, 0)
    }
    // Pierced parapet
    f.steps(0.95, (u) => {
      arched(flat, dark, f, u, 34.4, 0.18, 0.55, 1.5, 0.05)
    })
    f.band(flat, stone, 34, 36.2, 0, 0.35)
    f.band(flat, edge, 36.1, 36.4, 0.05, 0.55)
  }
  // Open octagon
  let O = 5.35
  for (let i = 0; i < 8; i++) {
    let t = a + (i * pi) / 4, t2 = t + pi / 8, q = O / Math.cos(pi / 8)
    let p = (r, t) => [C[0] + r * Math.sin(t), C[1] + r * Math.cos(t)]
    let [x, z] = p(q, t2)
    flat.cyl(stone, x, 45, z, 0.95, 18, 0.85, 8)
    pinnacle(x, 54, z, 0.6, 3.4)
    for (let y of [38, 46, 53.6]) flat.cyl(edge, x, y, z, 1.08, 0.3, 1.08, 8)
    let f = new Face(...p(q, t - pi / 8), ...p(q, t + pi / 8))
    f.box(flat, stone, f.len / 2, 37.4, 0, f.len, 3, 0.9)
    f.box(flat, stone, f.len / 2, 53, 0, f.len, 2, 0.9)
    f.box(flat, edge, f.len / 2, 54.1, 0, f.len, 0.35, 1.2)
    f.box(flat, stone, f.len / 2, 45, 0, 0.3, 14, 0.4)
    // Tracery wheel at the head of each opening
    for (let j = 0; j < 10; j++)
      f.box(flat, edge, f.len / 2 + 1.25 * Math.cos((j * pi) / 5), 50.2 + 1.25 * Math.sin((j * pi) / 5), 0, 0.82, 0.24, 0.35, (j * pi) / 5 + pi / 2)
    for (let j of [-1, 1]) f.box(flat, stone, f.len / 2 + j * 1.45, 51.6, 0, 1.6, 0.4, 0.6, -j * 0.85)
    f.steps(0.7, (u, w, n) => n % 2 && f.box(flat, stone, u, 54.6, 0, 0.45, 0.7, 0.5))
  }
  flat.cyl('#4a4444', C[0], 53.4, C[1], O, 0.5, O, 8, pi / 8 + a)
  for (let [x, z] of sq(s + 0.2)) pinnacle(x, 34, z, 1.05, 8.4)

  // Portal
  let front = tower.find((f) => f.nz < -0.8), m = front.len / 2
  front.box(k.brick, stone, m, 3.6, 0.9, 7.6, 7.2, 2.2)
  gable(flat, edge, front, m, 7.2, 2.15, 8.2, 5.4, 2.1)
  gable(flat, stone, front, m, 7.3, 2.25, 6.6, 4.2, 0.2)
  for (let [w, h, c, o] of [[5.8, 7.6, edge, 2], [5, 7.1, soot, 2.06], [4.3, 6.6, stone, 2.12], [3.5, 6, dark, 2.18]])
    arched(flat, c, front, m, 0, o, w, h, 0.06)
  for (let d of [-0.8, 0.8]) front.box(flat, '#5a3b2a', m + d, 1.5, 2.28, 1.45, 3, 0.08)
  flat.orb(lead, ...front.at(m, 2.2).flatMap((v, i) => (i ? [4.5, v] : [v])), 0.85, 0.85, 0.12, 0, front.ry)
  for (let d of [-4.4, 4.4]) pinnacle(...front.at(m + d, 1.6).flatMap((v, i) => (i ? [7, v] : [v])), 0.5, 4.6)
  front.sign('HOLY NAME', m + 9.4, 2.6, 0.9, 3.6, 0.9, '#3b2b33', '#f2dfb6')
  // Side chapels with conical slate roofs
  for (let [x, z] of [[-207, 60.8], [-181.6, 58.6]]) {
    flat.cyl(stone, x, 5.6, z, 3.7, 11.2, 3.7, 8)
    flat.cyl(edge, x, 11.2, z, 3.95, 0.4, 3.95, 8)
    flat.cyl(slate, x, 14.6, z, 4.1, 6.6, 0.05, 8)
    for (let i = 0; i < 8; i++) {
      let t = ((i + 0.5) * pi) / 4
      k.glass.box(lead, x + 3.43 * Math.sin(t), 6.4, z + 3.43 * Math.cos(t), 0.9, 4.2, 0.12, 0, t)
    }
  }
  k.finish()
}
