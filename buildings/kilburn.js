// Kilburn Building (OSM 75361245). Photos: close-set red brick piers with dark slot windows between them,
// running unbroken around the block, a dark cap line and a grey projecting sign box at the corner.
import { Kit, footprint, solidRing } from './kit'
export default function kilburn() {
  let k = new Kit(), { flat, brick, glass } = k, H = 16.4
  solidRing(75361245, H)
  let r = footprint(75361245).r[0]
  let ring = [r[6], r[7], r[9], r[0].map((v, i) => (i ? 118 : 230.9))]
  let walls = k.prism('flat', '#2c2523', ring, 0, H, '#6d6761')
  for (let f of walls) {
    f.band(glass, '#39454d', 0.7, H - 0.9, 0.05, 0.08)
    f.steps(1.72, (u) => {
      f.box(brick, '#ad4a33', u, H / 2 - 0.1, 0.36, 1.12, H - 0.5, 0.72)
      f.box(flat, '#3a2c29', u, H - 0.3, 0.38, 1.2, 0.34, 0.84)
    })
    for (let y of [5.2, 10.4]) f.band(flat, '#33383b', y, y + 0.9, 0.1, 0.1)
    f.band(flat, '#4a4744', 0, 0.7, 0.4, 0.9)
  }
  let front = walls.find((f) => f.nz < -0.9), L = front.len
  // Entrance and glazed first-floor corner
  front.box(flat, '#1f2326', L - 33, 2.6, 0.75, 13, 5.2, 0.5)
  front.curtain(k, '#5f8087', '#22272b', 0.1, 4.4, 1.5, [3], 1, L - 39, L - 27)
  front.box(flat, '#8b9094', L - 33, 4.9, 1.6, 14.4, 0.6, 2.8)
  front.box(glass, '#79b7c4', 4.2, 9.3, 0.8, 5, 3.4, 0.12)
  front.box(flat, '#26282c', 4.2, 11.4, 0.8, 5.6, 0.9, 0.3)
  front.box(flat, '#858d92', L - 33, 7, 1.15, 13.2, 2, 0.8)
  front.sign('KILBURN BUILDING', L - 31.4, 7, 1.58, 8.6, 1.25, '#858d92', '#ffffff')
  front.sign('MANCHESTER 1824', L - 37.5, 7.2, 1.58, 2.6, 0.9, '#6b2c91', '#ffffff')
  for (let i = 0; i < 5; i++) flat.box('#6e7276', 178 + i * 9, H + 1, 62 + (i % 2) * 24, 5, 2, 8)
  k.finish()
}
