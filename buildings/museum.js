// Manchester Museum (OSM 79819877, 65 m of frontage north of the Whitworth Building).
// Photos, reading away from the arch: carriage arch and link; battlemented 1880s gallery with a star in each end
// gable and a glazed pyramid roof with a spire; low gabled link; 1927 tower block with pointed door under a great
// arched window; then the red and white former Dental Hospital with its domed porch.
import { Kit, Face, footprint, solidRing, arched, gable } from './kit'
import { T, pi } from '../world'
const stone = '#b99a72', pale = '#d2b88f', trim = '#e2cba2', soot = '#8a6f50', tile = '#a8492f', dark = '#241f22', lead = '#4b5b69'
export default function museum() {
  let k = new Kit(), { flat, brick, glass } = k
  solidRing(79819877, 15)
  k.prism('brick', stone, footprint(79819877).r[0], 0, 11, '#7d4a3a')
  // Everything below stands on one straight Oxford Road line
  let f = new Face(57.8, 3.6, 123, 4.1)
  let mull = (u, y, w, h, n, o) => {
    for (let i = 1; i < n; i++) f.box(flat, trim, u - w / 2 + (i * w) / n, y + h * 0.42, o, 0.1, h * 0.84, 0.12)
    for (let j of [0.34, 0.68]) f.box(flat, trim, u, y + h * j, o, w, 0.1, 0.12)
  }
  let pointed = (u, y, w, h, n = 3, out = 0.05) => {
    arched(flat, trim, f, u, y - 0.15, out, w + 0.5, h + 0.45, 0.16)
    arched(glass, lead, f, u, y, out + 0.12, w, h, 0.08)
    mull(u, y, w, h, n, out + 0.24)
    f.box(flat, trim, u, y - 0.25, out + 0.2, w + 0.7, 0.2, 0.4)
  }
  let square = (u, y, w, h, n = 3, out = 0.05) => {
    f.box(flat, trim, u, y + h / 2, out, w + 0.45, h + 0.45, 0.16)
    f.box(glass, lead, u, y + h / 2, out + 0.1, w, h, 0.1)
    for (let i = 1; i < n; i++) f.box(flat, trim, u - w / 2 + (i * w) / n, y + h / 2, out + 0.18, 0.12, h, 0.14)
    f.box(flat, trim, u, y + h * 0.62, out + 0.18, w, 0.12, 0.14)
  }
  let turret = (u, y0, y1, r, spire, out = 0.3) => {
    let [x, z] = f.at(u, out)
    flat.cyl(pale, x, (y0 + y1) / 2, z, r, y1 - y0, r, 8)
    for (let y of [y1 - 2.2, y1]) flat.cyl(trim, x, y, z, r * 1.14, 0.25, r * 1.14, 8)
    flat.cyl(soot, x, y1 + spire / 2, z, r * 1.08, spire, 0.04, 8)
  }
  let roofRun = (u0, u1, y, h, depth, color = tile) => {
    // Pitched roof with its ridge parallel to the road
    let g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-depth, 0), new T.Vector2(0, 0), new T.Vector2(-depth / 2, h)]), { depth: u1 - u0, bevelEnabled: false })
    let [x, z] = f.at(u1, 0)
    flat.add(g, color, x, y, z, 1, 1, 1, 0, -pi / 2 + f.ry)
  }
  let course = (y, u0, u1, h = 0.28, out = 0.18, c = trim) => f.band(flat, c, y, y + h, out, 0.4, u0, u1)

  // Link with the carriage arch
  f.box(brick, stone, 4.8, 6.2, -2, 9.6, 12.4, 4)
  arched(flat, trim, f, 4.8, 0, 0.02, 4.7, 6.2, 0.2)
  arched(flat, dark, f, 4.8, 0, 0.2, 3.7, 5.6, 0.06)
  for (let u of [2.6, 4.8, 7]) pointed(u, 7.6, 1.2, 3.2, 2)
  course(6.7, 0, 9.6), course(12.2, 0, 9.6, 0.4, 0.25)
  roofRun(0, 9.6, 12.4, 4.6, 9)

  // Battlemented gallery, five bays
  let A = 9.9, B = 29.7, bay = (B - A) / 5
  f.box(brick, stone, (A + B) / 2, 6.6, -5, B - A, 13.2, 10.6)
  for (let i = 0; i <= 5; i++) {
    let u = A + i * bay
    f.box(flat, pale, u, 6.7, 0.6, 0.9, 13.4, 0.9)
    f.box(flat, stone, u, 2.4, 0.9, 1.15, 4.8, 1)
    for (let y of [4.8, 9, 13.4]) f.box(flat, trim, u, y, 0.75, 1.2, 0.26, 1.2)
  }
  for (let i = 0; i < 5; i++) {
    let u = A + (i + 0.5) * bay
    if (i == 1) {
      // Entrance under its black fascia
      f.box(flat, trim, u, 2.6, 0.35, 2.9, 5.2, 0.2)
      f.box(flat, '#a5642d', u, 1.85, 0.5, 2.1, 3.7, 0.1)
      f.box(flat, dark, u, 1.85, 0.56, 0.06, 3.7, 0.05)
      f.box(flat, '#17181b', u, 4.3, 0.5, 2.5, 1, 0.14)
      f.sign('MANCHESTER MUSEUM', u, 4.3, 0.6, 2.4, 0.72, '#17181b', '#ffffff')
    } else square(u, 1.3, 2.3, 3.8, 3, 0.36)
    pointed(u, 7.2, 2.2, 4.4, 3, 0.36)
    f.steps(0.62, (v) => f.box(flat, soot, v, 5.85, 0.42, 0.26, 0.5, 0.2), u - bay / 2 + 0.6, u + bay / 2 - 0.6)
  }
  course(5.3, A, B, 0.26, 0.42), course(6.3, A, B, 0.3, 0.45), course(12.6, A, B, 0.35, 0.45)
  f.band(flat, stone, 13, 14, 0.3, 0.5, A, B)
  f.steps(1.05, (u) => f.box(flat, pale, u, 14.35, 0.3, 0.62, 0.7, 0.5), A, B)
  for (let u of [A + bay / 2, B - bay / 2]) {
    gable(brick, stone, f, u, 12.9, 0.62, bay + 0.5, 4.3, 0.9)
    for (let s of [-1, 1]) f.box(flat, trim, u + (s * (bay + 0.5)) / 4, 15.1, 0.62, Math.hypot(bay / 2 + 0.25, 4.3) + 0.2, 0.3, 0.7, -s * Math.atan2(4.3, bay / 2 + 0.25))
    // The white star
    for (let i = 0; i < 4; i++) f.box(flat, '#fbfaf5', u, 14.3, 0.7, 0.24, 1.75, 0.08, (i * pi) / 4)
  }
  // Glazed pyramid roof and lantern spire
  let [px, pz] = f.at((A + B) / 2, -7.6)
  flat.add(new T.CylinderGeometry(0.16, Math.SQRT1_2, 1, 4, 1).rotateY(pi / 4), '#8b979f', px, 17.4, pz, 17, 7.6, 14)
  for (let i = -5; i <= 5; i++) {
    let o = i * 1.45
    flat.box('#aab5bc', px + o * 0.62, 17.45, pz + 4.35, 0.09, 9.1, 0.12, -Math.atan2(5.4, 7.6), 0, 0)
  }
  flat.box('#565e66', px, 21.9, pz, 2.6, 1.6, 2.2)
  flat.cyl('#4b535b', px, 24.6, pz, 1.05, 4, 0.05, 8)
  flat.cyl('#3d444b', px, 27, pz, 0.07, 2, 0.03, 6)

  // Low gabled link
  let C = B + 0.4, D = 39.2
  f.box(brick, stone, (C + D) / 2, 5, -4.2, D - C, 10, 8.4)
  roofRun(C, D, 10, 4.6, 9)
  for (let i = 0; i < 3; i++) {
    let u = C + ((i + 0.5) * (D - C)) / 3
    square(u, 1.3, 1.9, 3.6, 3)
    square(u, 6.4, 1.6, 2.2, 3)
    if (i == 1) {
      gable(brick, stone, f, u, 9.6, 0.25, 3.3, 3.1, 2.6)
      pointed(u, 9.6, 1.1, 2, 2, 0.26)
    } else f.box(flat, pale, u + (i ? -1.5 : 1.5), 5, 0.3, 0.6, 10, 0.7)
  }
  course(5.5, C, D), course(9.7, C, D, 0.35, 0.25)

  // Tower block of 1927
  let E = D + 0.3, F = 51.4, m = (E + F) / 2, W = F - E
  f.box(brick, stone, m, 10, -7.5, W, 20, 15)
  arched(flat, trim, f, m, 5.2, 0.32, 7.4, 6.6, 0.25, 0.62)
  arched(glass, lead, f, m, 5.6, 0.5, 6.6, 5.9, 0.08, 0.62)
  for (let i = -4; i <= 4; i++) f.box(flat, trim, m + i * 0.74, 8.1 + (4 - Math.abs(i)) * 0.16, 0.62, 0.13, 5.2, 0.12)
  for (let y of [7.4, 9.2]) f.box(flat, trim, m, y, 0.62, 6.5, 0.14, 0.12)
  // Gabled porch
  f.box(flat, stone, m, 2.5, 1, 4.9, 5, 1.6)
  gable(flat, pale, f, m, 4.7, 1.85, 5.5, 3.4, 1.7)
  for (let s of [-1, 1]) f.box(flat, trim, m + s * 1.38, 6.45, 1.7, 4.4, 0.32, 0.6, -s * 0.89)
  for (let [w, h, c, o] of [[3.6, 5.4, trim, 1.86], [3, 5, soot, 1.92], [2.4, 4.6, '#35474d', 1.98]]) arched(flat, c, f, m, 0, o, w, h, 0.07)
  f.box(glass, '#9fc0c2', m, 1.35, 2.08, 1.9, 2.7, 0.06)
  for (let u of [m - 3.7, m + 3.7]) square(u, 1.6, 1.5, 3, 2, 0.2)
  for (let y of [13, 16.2]) f.steps(1.62, (u) => square(u, y, 1.05, 1.9, 2, 0.2), E + 1.8, F - 1.8)
  course(12, E, F, 0.4, 0.3), course(15.3, E, F, 0.25), course(19.4, E, F, 0.45, 0.35)
  gable(brick, stone, f, m, 19.8, 0.3, 8.4, 7.2, 10)
  pointed(m, 20.4, 3, 4, 3, 0.32)
  for (let s of [-1, 1]) f.box(flat, trim, m + s * 2.1, 23.4, 0.25, Math.hypot(4.2, 7.2) + 0.2, 0.36, 0.7, -s * Math.atan2(7.2, 4.2))
  for (let u of [E + 0.7, F - 0.7]) turret(u, 0, 22.4, 1.05, 4.2)
  let [tx, tz] = f.at(m, 0)
  flat.cyl('#c9ccd0', tx, 30, tz, 0.06, 6.5, 0.04, 6)
  // Steep red roof running back, with dormers on the far side
  {
    let r = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-W / 2, 0), new T.Vector2(W / 2, 0), new T.Vector2(0, 7.4)]), { depth: 22, bevelEnabled: false })
    let [x, z] = f.at(m, -24)
    flat.add(r, tile, x, 19.8, z, 1, 1, 1, 0, f.ry)
    f.box(brick, stone, m, 10, -18, W, 20, 12)
    for (let o of [-7, -12, -17]) for (let s of [-1, 1]) {
      let [dx, dz] = f.at(m + s * 4.4, o)
      flat.box('#efe9dc', dx, 21.9, dz, 1.6, 1.7, 1.7)
      flat.box(lead, dx + s * 0.82, 21.9, dz, 0.06, 1.2, 1.2)
      flat.box('#7a3626', dx, 22.85, dz, 2, 0.24, 2)
    }
  }

  // Former Dental Hospital: red brick banded in white faience
  let G = F + 0.4, L = 65.1, M = (G + L) / 2, V = L - G, white = '#ece6da', red = '#a4432f'
  f.box(brick, red, M, 7.6, -6.3, V, 15.2, 12.6)
  f.box(flat, white, M, 2.5, 0.35, V + 0.3, 5, 0.3)
  for (let y = 0.6; y < 5; y += 0.62) f.band(flat, '#cfc8ba', y, y + 0.06, 0.52, 0.04, G, L)
  for (let u of [G + 0.5, M - 2.3, M + 2.3, L - 0.5]) for (let y = 5.3; y < 14.4; y += 1.1) f.box(flat, white, u, y, 0.36, 1.05, 0.72, 0.3)
  for (let s of [-1, 1]) for (let d of [3.7, 5.6]) {
    f.window(k, M + s * d, 2.7, 1.15, 2.5, '#fbf7ee', [2, 2], '#55656f')
    f.window(k, M + s * d, 7.7, 1.2, 2.7, '#fbf7ee', [2, 2], '#55656f')
    f.window(k, M + s * d, 11.9, 1, 1.4, '#fbf7ee', [1, 1], '#55656f')
  }
  for (let y of [7.8, 11.7]) f.window(k, M, y, 2.3, 2.8, '#fbf7ee', [3, 2], '#55656f')
  f.box(flat, white, M, 9.6, 0.02, 4.4, 9.4, 0.1)
  for (let y of [7.8, 11.7]) f.window(k, M, y, 2.3, 2.8, '#fbf7ee', [3, 2], '#55656f')
  course(5.1, G, L, 0.35, 0.4, white), course(9.8, G, L, 0.2, 0.3, white), course(14.3, G, L, 0.8, 0.45, white)
  arched(flat, white, f, M, 14.4, 0.5, 5, 2.4, 0.3, 0.5)
  f.box(flat, '#5e6066', M, 16.3, -6.3, V - 1, 2, 11)
  // Domed porch
  let [dx, dz] = f.at(M, 1.4)
  for (let a = 0; a < 6; a++) flat.cyl(white, dx + 1.75 * Math.cos((a * pi) / 5), 1.7, dz + 1.75 * Math.sin((a * pi) / 5), 0.17, 3.4, 0.15, 8)
  flat.cyl(white, dx, 3.6, dz, 2.15, 0.5, 2.15, 20)
  flat.add(new T.SphereGeometry(1, 20, 8, 0, 2 * pi, 0, pi / 2), '#66727c', dx, 3.85, dz, 2, 1.35, 2)
  f.box(flat, '#4a2b1e', M, 1.5, 0.58, 1.5, 3, 0.1)
  // Railings along the pavement
  for (let [a, b] of [[9.9, 14.2], [18.6, 41], [49.6, 56], [60.6, 65]]) {
    f.steps(0.36, (u) => f.box(flat, '#24262c', u, 0.75, 3, 0.05, 1.5, 0.05), a, b)
    for (let y of [0.35, 1.3]) f.band(flat, '#24262c', y, y + 0.06, 3, 0.06, a, b)
  }
  k.finish()
}
