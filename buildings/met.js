// The Manchester Met end of Oxford Road, all on map footprints.
import { Kit, Face, footprint, solidRing, box4, arched, gable } from './kit'
import { T, pi, block } from '../world'

// Business School (OSM 136506119). Photo: tall folded mirror-glass panels over a dark stone base, with a deep
// colonnade at the corner facing All Saints Park.
export function businessSchool() {
  let k = new Kit(), { flat, glass } = k, H = 29, ring = footprint(136506119).r[0]
  solidRing(136506119, H)
  for (let f of k.prism('flat', '#3b3d42', ring, 0, 7.4)) {
    if (f.len > 5) f.curtain(k, '#4c646c', '#24262a', 0.2, 6.4, 2.6, [3.4])
    f.band(flat, '#34363b', 6.4, 7.6, 0.3, 0.7)
  }
  let up = k.prism('flat', '#5b7f99', ring, 7.4, H, '#8c9297')
  let fold = [['#8fb4cf', 0.35], ['#4f7f9f', -0.35]]
  for (let f of up)
    f.steps(3.3, (u, w) => {
      // Two leaves per bay, angled either side of a sharp nose
      fold.forEach(([c, a], i) => {
        for (let j = 0; j < 5; j++) {
          let [x, z] = f.at(u + (i ? 1 : -1) * w * 0.25, 0.42)
          glass.box(c, x, 9.6 + j * 4.32, z, w * 0.53, 4.22, 0.08, 0, f.ry - a)
        }
      })
      f.box(flat, '#e8eef2', u, 18.2, 0.86, 0.1, 21.4, 0.1)
      f.box(flat, '#c9d4da', u, H + 0.1, 0.4, w, 0.25, 1)
    })
  // Colonnade on the park corner
  for (let [x0, z0, x1, z1] of [[667.9, -132, 667.9, -101], [667.9, -101.1, 695, -101.1]]) {
    let f = new Face(x0, z0, x1, z1)
    f.box(flat, '#4a4c52', f.len / 2 + (z0 == z1 ? -2.4 : 2.4), 7.3, 2.6, f.len + 5, 1.7, 5.4)
    f.steps(5.2, (u, w) => f.box(flat, '#4a4c52', u - w / 2, 3.3, 4.8, 1.3, 6.6, 0.9))
  }
  let s = new Face(667.9, -101.1, 695, -101.1)
  s.sign('BUSINESS SCHOOL', 13, 7.3, 5.34, 13, 1.15, '#4a4c52', '#f3f4f4')
  k.finish()
}

// Sandra Burslem Building (OSM 1174022089) and the John Dalton Building (OSM 1846107). Photo of the All Saints group:
// brown brick bands, long ribbon windows with pale sills. John Dalton's front is inferred from that and its map outline.
export function brickPair() {
  let k = new Kit(), { flat, brick, glass } = k
  for (let [id, h, c] of [[1174022089, 21, '#8d4634'], [1846107, 19.5, '#9a5a44']]) {
    solidRing(id, h)
    for (let f of k.prism('brick', c, footprint(id).r[0], 0, h, '#77736d')) {
      if (f.len < 4) continue
      for (let y = 1.2; y + 2 < h; y += 3.85) {
        f.box(glass, '#4b6270', f.len / 2, y + 0.95, 0.06, f.len - 1.2, 1.9, 0.1)
        for (let e of [y - 0.12, y + 1.95]) f.band(flat, '#e3dfd2', e, e + 0.16, 0.12, 0.24, 0.5, f.len - 0.5)
        f.steps(2.1, (u, w, i) => {
          f.box(flat, i % 3 ? '#e6e3da' : '#7a4a35', u - w / 2, y + 0.95, 0.12, 0.13, 1.9, 0.14)
        }, 0.6, f.len - 0.6)
      }
      f.band(flat, '#c9c3b6', h - 0.2, h + 0.25, 0.1, 0.45)
    }
  }
  let j = new Face(763.5, 17.35, 848.9, 17.9)
  j.box(flat, '#26282d', 24, 3.6, 1.2, 16, 1, 2.8)
  j.curtain(k, '#5a7780', '#26282d', 0.1, 3.2, 1.8, [], 0.2, 16, 32)
  j.sign('JOHN DALTON BUILDING', 24, 3.6, 2.64, 12, 0.8, '#26282d', '#ffffff')
  void brick
  k.finish()
}

// Dalton (OSM 1219775403). Photo: glazed base, three storeys of pale gold fins, glass end with vertical lettering.
export function dalton() {
  let k = new Kit(), { flat } = k, H = 31, ring = footprint(1219775403).r[0]
  solidRing(1219775403, H)
  for (let f of k.prism('glass', '#30505f', ring, 0, H, '#83898c')) {
    f.curtain(k, '#30505f', '#1d2a33', 0.1, 11, 2.4, [5.4])
    for (let y = 11; y < H; y += 5) f.band(flat, '#d5c795', y - 0.2, y + 0.25, 0.3, 0.7)
    f.steps(1.25, (u, w, i) => f.box(flat, i % 9 < 6 ? '#cfc08c' : '#5d5f59', u, 21, 0.4, 0.14, 20, 0.6))
    f.band(flat, '#d5c795', H - 0.1, H + 0.4, 0.3, 0.8)
    if (f.len > 30) f.box(k.glass, '#3d6f80', 4, H / 2, 0.8, 7, H, 0.12)
  }
  k.finish()
}

// Grosvenor East, the old town hall portico and Manchester School of Art (OSM 1174037683, 1174037697).
// Images: white concrete grid tower on the corner; Doric portico beside it; Gothic art school with two great
// pointed gable windows, pinnacles and an arcade between them.
export function grosvenor() {
  let k = new Kit(), { flat, brick, glass } = k
  solidRing(1174037683, 34)
  solidRing(1174037697, 15)
  let grid = (ring, h, gap) => {
    for (let f of k.prism('glass', '#475b68', ring, 0, h, '#a9aba9')) {
      for (let y = 0, i = 0; y <= h; y += i++ ? 3.75 : 4.6) f.band(flat, '#e4e1da', Math.max(0, y - 0.45), y + 0.45, 0.25, 0.75)
      f.steps(gap, (u, w) => f.box(flat, '#ece9e2', u - w / 2, h / 2, 0.25, 0.8, h, 0.8))
      f.box(flat, '#ece9e2', f.len - 0.35, h / 2, 0.25, 0.9, h, 0.8)
      f.band(flat, '#e4e1da', h - 0.5, h + 0.9, 0.25, 0.75)
    }
  }
  grid([[526, -5.6], [552.3, -5.5], [552.5, 14.1], [526, 14.5]], 34.4, 2.9)
  grid([[500.9, -5.6], [526, -5.6], [526, 14.5], [501.4, 14.9]], 22.7, 2.9)
  k.prism('flat', '#d9d5cc', box4(500.2, -33.4, 535, -5.6), 0, 18.9)
  // Old town hall, facing the park
  let hall = k.prism('flat', '#b9ad97', [[534, -33.6], [547, -33.6], [547, -5.6], [534, -5.6]], 0, 10.4)
  let h = hall.find((f) => f.nx > 0.9), m = h.len - 16.6
  m = h.len / 2 + 2 - 4
  for (let u of [2.2, 5.2, h.len - 5.2, h.len - 2.2]) for (let y of [3, 7.4]) h.window(k, u, y, 1.4, 2.6, '#d2c7b1', [1, 2], '#4c5a63')
  h.band(flat, '#d2c7b1', 9.6, 10.6, 0.3, 0.7)
  let mid = h.len / 2
  for (let d of [-4.4, -1.5, 1.5, 4.4]) {
    let [x, z] = h.at(mid + d, 2)
    flat.cyl('#d2c7b1', x, 4.4, z, 0.62, 8, 0.5, 14)
    flat.box('#d2c7b1', x, 8.6, z, 1.4, 0.4, 1.4)
  }
  for (let i = 0; i < 3; i++) h.box(flat, '#a99e88', mid, 0.1 + i * 0.16, 1.9 - i * 0.2, 11.6 - i * 0.3, 0.2, 2.6)
  h.box(flat, '#d2c7b1', mid, 9.5, 1.4, 11.4, 1.5, 3)
  gable(flat, '#c4b9a3', h, mid, 10.2, 2.9, 12, 2.9, 3)
  h.box(flat, '#3a2f2a', mid, 2.4, 0.1, 2, 4.4, 0.12)

  // School of Art
  let stone = '#a68c66', trim = '#ccb48a', H = 11.5
  let w = k.prism('brick', stone, [[498.7, -51], [497.7, -81.6], [551.6, -80.6], [551.4, -34], [500, -33.6]], 0, H, '#5a606b')
  let f = w.find((e) => e.nx > 0.9), L = f.len
  for (let u of [6.2, L - 6.2]) {
    f.box(brick, stone, u, 6.4, 0.5, 11.4, 12.8, 1)
    gable(brick, stone, f, u, 12.8, 1, 11.4, 7.4, 14)
    for (let s of [-1, 1]) f.box(flat, trim, u + s * 2.85, 16.5, 0.9, Math.hypot(5.7, 7.4) + 0.2, 0.36, 0.7, -s * Math.atan2(7.4, 5.7))
    arched(flat, trim, f, u, 6.4, 1.02, 7.8, 9.4, 0.15, 0.7)
    for (let [d, wd, ht] of [[-2.3, 1.7, 6.4], [0, 2, 8], [2.3, 1.7, 6.4]]) {
      arched(glass, '#465560', f, u + d, 6.8, 1.18, wd, ht, 0.08)
      f.box(flat, trim, u + d, 6.8 + ht * 0.4, 1.3, 0.1, ht * 0.8, 0.08)
      f.box(glass, '#465560', u + d, 3.2, 1.05, 1.6, 3.6, 0.1)
      f.box(flat, trim, u + d, 3.4, 1.12, 1.6, 0.12, 0.08)
    }
    f.band(flat, trim, 5.6, 6, 1.1, 0.4, u - 5.7, u + 5.7)
    for (let s of [-5.4, 5.4]) {
      let [x, z] = f.at(u + s, 0.8)
      flat.cyl(trim, x, 14, z, 0.6, 3.4, 0.55, 8)
      flat.cyl(stone, x, 17.2, z, 0.62, 3.4, 0.04, 8)
    }
  }
  f.steps(3.4, (u, wd, i, n) => {
    arched(flat, trim, f, u, 0.6, 0.02, 2.8, 8.6, 0.15, 0.5)
    arched(glass, '#465560', f, u, 1, 0.18, 2.1, 7.9, 0.08, 0.5)
    f.box(flat, trim, u, 5, 0.3, 2.1, 0.5, 0.12)
    f.box(flat, trim, u, 4.2, 0.3, 0.12, 7, 0.1)
    if (i == n >> 1) arched(flat, '#3a2f2a', f, u, 0, 0.34, 2.2, 4.4, 0.1, 0.5)
  }, 12.4, L - 12.4)
  f.band(flat, trim, 10.6, 11.7, 0.25, 0.6, 11.9, L - 11.9)
  f.sign('MANCHESTER SCHOOL OF ART', L / 2, 10, 0.4, 9, 0.75, '#ccb48a', '#33261c')
  k.finish()
}

// Righton Building (OSM 136506106). Photo: Edwardian draper's shop, cream faience and buff terracotta over a black
// shopfront, shaped gables with ball finials.
export function righton() {
  let k = new Kit(), { flat, glass } = k, H = 9.6, buff = '#b98d55', cream = '#ece3cf'
  solidRing(136506106, H)
  for (let f of k.prism('flat', cream, footprint(136506106).r[0], 0, H, '#6a6863')) {
    f.box(flat, '#1f1e21', f.len / 2, 4.2, 0.2, f.len, 0.9, 0.5)
    f.curtain(k, '#51646c', '#222126', 0.2, 3.8, 1.9, [2.9], 0.08)
    if (f.len < 3) continue
    f.steps(3.4, (u, w, i) => {
      f.box(flat, buff, u, 6.7, 0.1, 2.3, 3.1, 0.2)
      f.box(glass, '#4d5c66', u, 6.6, 0.2, 1.8, 2.5, 0.1)
      for (let d of [-0.3, 0.3]) f.box(flat, buff, u + d, 6.6, 0.28, 0.12, 2.5, 0.1)
      f.box(flat, buff, u - w / 2, 7.1, 0.2, 0.5, 5, 0.4)
      if (i % 4 == 2) {
        arched(flat, buff, f, u, 9.2, 0, Math.min(5.4, f.len), 2.7, 0.4, 0.5)
        f.box(flat, cream, u, 10.3, 0.42, 2.4, 0.7, 0.06)
      }
      let [x, z] = f.at(u - w / 2, 0.1)
      flat.cyl(buff, x, 10.5, z, 0.28, 1.1, 0.2, 8)
      flat.orb(buff, x, 11.2, z, 0.3, 0.3, 0.3)
    })
    f.band(flat, buff, 4.7, 5.05, 0.25, 0.5)
    f.band(flat, buff, 9.1, 9.9, 0.25, 0.55)
  }
  k.finish()
}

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

// All Saints library site: old library cleared, replacement not yet built. Hoardings, cabins and a crane stand in.
export function site() {
  let k = new Kit(), { flat } = k, ring = [[682, -60], [724, -60], [722, 13], [682, 13]]
  block([ring], 3)
  for (let f of k.prism('flat', '#b8a78f', ring, 0, 0.12, '#b8a78f')) {
    f.box(flat, '#e9e7e3', f.len / 2, 1.25, 0, f.len, 2.5, 0.16)
    f.steps(12, (u, w, i) => f.sign(i % 2 ? 'ALL SAINTS CAMPUS' : 'MANCHESTER MET', u, 1.35, 0.12, 6.4, 1.1, i % 2 ? '#e9e7e3' : '#1d2a57', i % 2 ? '#1d2a57' : '#ffffff'))
  }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    flat.box(j ? '#dfe3e6' : '#2f6fa8', 690 + i * 7.4, 1.5 + j * 2.7, 6, 6.8, 2.6, 2.8)
    flat.box('#3e4a55', 690 + i * 7.4, 1.8 + j * 2.7, 7.45, 2, 1, 0.06)
  }
  for (let i = 0; i < 9; i++) flat.orb(['#9a8a74', '#a5563f', '#8b8379'][i % 3], 700 + (i % 5) * 4, 0.4, -34 + i * 3.6, 3.2, 1.7, 2.6, 0, i)
  let x = 704, z = -30, y = '#e8b21e'
  for (let [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) flat.box(y, x + a, 21, z + b, 0.2, 42, 0.2)
  for (let i = 0; i < 26; i++) for (let s of [-1, 1]) {
    flat.box(y, x, 1 + i * 1.6, z + s * 0.8, 0.12, 2.2, 0.1, 0, 0, i % 2 ? 0.8 : -0.8)
    flat.box(y, x + s * 0.8, 1 + i * 1.6, z, 0.1, 2.2, 0.12, i % 2 ? 0.8 : -0.8)
  }
  flat.box('#d8dadd', x + 1.6, 42.6, z, 1.8, 2, 1.8)
  for (let o of [-0.6, 0.6]) flat.box(y, x - 12, 43.6, z + o, 52, 0.2, 0.2)
  flat.box(y, x - 12, 44.8, z, 52, 0.16, 0.16)
  for (let i = 0; i < 32; i++) flat.box(y, x - 37 + i * 1.6, 44.2, z, 0.1, 1.7, 1, 0, 0, i % 2 ? 0.75 : -0.75)
  flat.box('#8b8f94', x + 12, 42.6, z, 3.2, 2.6, 1.6)
  flat.cyl(y, x, 46, z, 0.4, 7, 0.1, 6)
  flat.box('#33363b', x - 26, 32, z, 0.07, 23, 0.07)
  k.finish()
}
