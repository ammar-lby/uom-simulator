// The Booth Street music college and the pool, both on map footprints.
import { Kit, Face, footprint, solidRing } from './kit'
import { T } from '../world'

// Royal Northern College of Music (OSM 79819312). Photo: pale concrete box lettered RNCM over a glass foyer, dark
// framed glass corner box with a red entrance panel.
export function rncm() {
  let k = new Kit(), { flat, glass } = k, r = footprint(79819312).r[0]
  solidRing(79819312, 14)
  k.prism('flat', '#b1aca2', r.map(([x, z]) => [x, Math.min(z, 6)]), 0, 10.6, '#8f8b84').forEach((f) => {
    if (f.len < 7) return
    for (let y of [1, 4.6, 8]) f.curtain(k, '#435660', '#53524e', y, y + 1.9, 2.4)
  })
  for (let f of k.prism('glass', '#4a6a74', [[353, 0], [408.8, 0], [408.8, 14.9], [353, 14.4]], 0, 7.6)) f.curtain(k, '#4a6a74', '#24282c', 0.1, 7.6, 2.1, [3.6, 4.4])
  let top = k.prism('flat', '#c6c2b8', [[362, -14], [409.2, -14], [409.2, 16.2], [362, 15.8]], 7.6, 16.4, '#9b978f')
  for (let f of top) {
    f.steps(3.9, (u, w) => f.box(flat, '#a9a59b', u - w / 2, 12, 0.02, 0.05, 8.8, 0.06))
    f.band(flat, '#a9a59b', 12, 12.06, 0.02, 0.06)
    if (f.nz > 0.9) [...'RNCM'].forEach((c, i) => f.sign(c, 5 + i * 2.7, 11.4, 0.12, 2.6, 3.4, null, '#1d2126', 'bold 122px Arial'))
  }
  for (let f of k.prism('glass', '#3f6b6d', [[350.8, 0], [362.4, 0], [362.4, 17], [350.8, 17]], 5.4, 13.2, '#2c3135')) {
    f.curtain(k, '#3f6b6d', '#262b30', 5.4, 13.2, 1.7, [7.2, 9.2, 11.2])
    for (let y of [5.4, 9.2, 13]) f.band(flat, '#262b30', y - 0.3, y + 0.35, 0.15, 0.4)
  }
  let d = new Face(352.8, 14.6, 362, 14.6)
  d.box(flat, '#b3221f', 3, 2.7, 0.4, 5, 5.4, 0.4)
  d.sign('RNCM', 2.2, 3.4, 0.64, 2, 0.9, '#17181b', '#ffffff')
  void glass
  k.finish()
}

// Manchester Aquatics Centre (OSM 187024712). Photo: one long roof sweeping down from a high ridge, standing-seam
// metal, glazed gable to the road crossed by sunshades, brick base.
export function aquatics() {
  let k = new Kit(), { flat, glass, brick } = k
  solidRing(187024712, 12)
  let prof = [[0, 0], [2.6, 12], [6.5, 20.4]]
  for (let i = 1; i <= 12; i++) prof.push([6.5 + (51.4 * i) / 12, 20.4 - 13.4 * (1 - (1 - i / 12) ** 1.75)])
  prof.push([57.9, 0])
  let shape = new T.Shape(prof.map((p) => new T.Vector2(...p)))
  let g = new T.ExtrudeGeometry(shape, { depth: 101, bevelEnabled: false })
  flat.add(g, '#9aa3aa', 414.4, 0, 42.2)
  for (let z = 44; z < 143; z += 2.4)
    for (let i = 2; i < prof.length - 2; i++) {
      let [a, b] = [prof[i], prof[i + 1]]
      flat.box('#7f8990', 414.4 + (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, z, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.12, 0.12, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]))
    }
  // Gable to Oxford Road looks towards -z, so u runs from high x to low x
  let f = new Face(472.3, 41.6, 414.4, 41.6)
  let gl = new T.Shape(prof.slice(1, -2).map(([x, y]) => new T.Vector2(x + 1.4, Math.max(3.4, y - 1.6))).concat([new T.Vector2(50, 3.4), new T.Vector2(5, 3.4)]))
  glass.add(new T.ExtrudeGeometry(gl, { depth: 0.3, bevelEnabled: false }), '#4d7f94', 414.4, 0, 41.7)
  let roofAt = (x) => {
    for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return prof[i - 1][1] + ((prof[i][1] - prof[i - 1][1]) * (x - prof[i - 1][0])) / (prof[i][0] - prof[i - 1][0])
    return 0
  }
  for (let u = 3; u < 54; u += 2.3) {
    let top = roofAt(57.9 - u) - 1.4
    if (top > 4) f.box(flat, '#39434b', u, (3.4 + top) / 2, 0.05, 0.12, top - 3.4, 0.2)
  }
  for (let y of [6.4, 9.4, 12.4, 15.4]) {
    let u0 = 57.9 - prof.findLast((p) => p[1] > y + 1.6)[0]
    f.band(flat, '#c3cacd', y, y + 0.1, 0.7, 1.2, Math.max(1, u0), 53)
  }
  f.box(brick, '#a25641', 28.9, 1.7, 0.2, 57.8, 3.4, 0.6)
  f.curtain(k, '#4d6a75', '#2a3036', 0.1, 3.1, 1.8, [], 0.55, 30, 46)
  f.sign('MANCHESTER AQUATICS CENTRE', 17, 2.2, 0.56, 13, 1, '#a25641', '#ffffff')
  k.finish()
}
