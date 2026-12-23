// Students' Union (OSM 31303112). Photo: 1950s Portland stone, a tall five-bay centre with slim piers,
// flat overhanging cornice, three storeys of dark steel windows, raised terrace, ramps and railings.
import { Kit, footprint, solidRing } from './kit'
export default function union() {
  let k = new Kit(), { flat } = k, H = 12.6
  const stone = '#cfc6b4', light = '#ddd5c5', frame = '#2d3134'
  solidRing(31303112, H)
  let ring = footprint(31303112).r[0]
  let walls = k.prism('flat', stone, ring, 0, H, '#7f7a72')
  for (let f of walls) {
    f.band(flat, light, H - 0.5, H + 0.25, 0.25, 0.8)
    f.band(flat, '#b3aa99', H - 0.75, H - 0.5, 0.1, 0.4)
    f.band(flat, '#aaa293', 0, 0.8, 0.08, 0.25)
    if (f.len < 4 || (f.nz > 0.8 && f.len < 15)) continue
    f.steps(3.3, (u) => {
      for (let [y, h] of [[2.7, 2.7], [6.5, 2.3], [10.2, 2.1]]) {
        f.box(k.glass, '#40515a', u, y, 0.05, 2.2, h, 0.1)
        for (let s of [-1.1, 0, 1.1]) f.box(flat, frame, u + s, y, 0.12, 0.09, h, 0.1)
        for (let s of [-0.5, 0.16, 0.5]) f.box(flat, frame, u, y + s * h, 0.12, 2.2, 0.08, 0.1)
      }
    })
    f.steps(3.3, (u, w) => f.box(flat, light, u - w / 2, 6, 0.22, 0.62, 12, 0.4))
  }
  // Raised centre bay on Oxford Road
  let c = walls.filter((f) => f.nz > 0.8 && f.len > 12 && f.len < 15)[0], L = c.len
  c.box(flat, stone, L / 2, 6.9, -2, L + 1.6, 13.8, 4)
  c.box(flat, light, L / 2, 13.95, -1.3, L + 3.2, 0.5, 6)
  c.box(flat, '#b7ae9d', L / 2, 13.55, -1.4, L + 2.4, 0.35, 5.4)
  for (let s of [0.4, L - 0.4]) c.box(flat, light, s, 6.8, 0.25, 1.5, 13.4, 1.1)
  c.steps(2.5, (u, w, i, n) => {
    for (let [y, h] of [[3, 3.4], [7.2, 3], [11.3, 1.9]]) {
      c.box(k.glass, '#46606a', u, y, 0.06, w - 0.5, h, 0.1)
      for (let j of [-0.5, -0.17, 0.17, 0.5]) c.box(flat, frame, u + j * (w - 0.5), y, 0.13, 0.08, h, 0.1)
      for (let j of [-0.5, 0.22, 0.5]) c.box(flat, frame, u, y + j * h, 0.13, w - 0.5, 0.08, 0.1)
    }
    if (i) c.box(flat, light, u - w / 2, 6.8, 0.42, 0.42, 13.4, 0.85)
  }, 1.1, L - 1.1)
  // Banners hung on the balcony rail
  c.band(flat, '#8c8475', 4.95, 5.35, 0.5, 1, 1, L - 1)
  c.sign("MANCHESTER STUDENTS' UNION", L / 2, 5.95, 1.04, 11, 1, '#46246f', '#ffffff')
  // Steps and terrace wall either side of the doors
  for (let i = 0; i < 3; i++) c.box(flat, i % 2 ? '#b9b0a0' : '#c6bdac', L / 2, 0.08 + i * 0.15, 2.2 - i * 0.45, 7, 0.16, 0.5)
  for (let s of [-1, 1]) {
    c.box(flat, '#b9b0a0', L / 2 + s * 8, 0.45, 2.2, 7.6, 0.9, 0.4)
    for (let i = 0; i < 8; i++) c.box(flat, '#2f3336', L / 2 + s * (4.5 + i), 1.3, 2.2, 0.06, 0.9, 0.06)
    c.box(flat, '#2f3336', L / 2 + s * 8, 1.72, 2.2, 7.4, 0.07, 0.07)
  }
  k.finish()
}
