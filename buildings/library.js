// Main Library (OSM 1839028). Photos, reading left to right from Lime Grove: a plain brick block with sash windows;
// the 1930s library, with curved brick ends, tall windows in white stone frames and two rows of small lights in a
// Portland stone base; a dark glazed link; the blank tower with a glazed studio at its head; then the 1981 extension,
// where tall fins stand forward of brick panels, over a raked concrete canopy with the purple entrance sign.
import { Kit, Face, footprint, solidRing, box4 } from './kit'
import { T, pi, rand, post, rect } from '../world'

const old = '#8e5340', new_ = '#944a39', stone = '#ddd7ca', shade = '#c4bcab', white = '#f2efe7', coping = '#6a5a4e'

// Flat-arched panel, for the heads of the tall windows
function segment(b, color, f, u, y, out, w, h, d, rise) {
  let s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0)])
  for (let i = 0; i <= 8; i++) {
    let t = 1 - i / 4
    s.lineTo((t * w) / 2, h - rise * t * t)
  }
  let [x, z] = f.at(u, out)
  b.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), color, x, y, z, 1, 1, 1, 0, f.ry)
}
// Block standing in front of a wall, with quarter-round corners
function bow(f, u0, u1, out, r, back) {
  let p = [f.at(u0, back)]
  for (let i = 0; i <= 7; i++) p.push(f.at(u0 + r - r * Math.cos((i * pi) / 14), out - r + r * Math.sin((i * pi) / 14)))
  for (let i = 7; i >= 0; i--) p.push(f.at(u1 - r + r * Math.cos((i * pi) / 14), out - r + r * Math.sin((i * pi) / 14)))
  p.push(f.at(u1, back))
  return p
}

export default function library() {
  let k = new Kit(), { flat, brick, glass } = k
  solidRing(1839028, 20)
  const BASE = 5.7, H = 17

  // White-framed window with small panes
  let sash = (f, u, y, w, h, out = 0.05, nx = 4, ny = 5) => {
    f.box(flat, white, u, y + h / 2, out, w + 0.2, h + 0.2, 0.14)
    f.box(glass, '#4a5962', u, y + h / 2, out + 0.07, w, h, 0.08)
    for (let i = 1; i < nx; i++) f.box(flat, white, u - w / 2 + (i * w) / nx, y + h / 2, out + 0.13, 0.05, h, 0.05)
    for (let i = 1; i < ny; i++) f.box(flat, white, u, y + (i * h) / ny, out + 0.13, w, i == Math.ceil(ny / 2) ? 0.1 : 0.05, 0.05)
  }
  // Tall reading-room window: stone frame, flat arched head, long upper light, carved panel, short lower light
  let tall = (f, u, out = 0) => {
    segment(flat, stone, f, u, BASE + 0.35, out + 0.02, 2.5, 8.75, 0.22, 0.32)
    segment(flat, shade, f, u, BASE + 0.6, out + 0.1, 1.72, 8.2, 0.18, 0.2)
    segment(glass, '#45545d', f, u, BASE + 3.45, out + 0.22, 1.36, 5.2, 0.08, 0.16)
    f.box(glass, '#45545d', u, BASE + 1.62, out + 0.24, 1.36, 1.9, 0.08)
    f.box(flat, stone, u, BASE + 3, out + 0.24, 1.6, 0.72, 0.12)
    f.box(flat, white, u, BASE + 0.62, out + 0.3, 1.9, 0.16, 0.4)
    for (let i = 0; i <= 4; i++) {
      let x = u - 0.68 + i * 0.34
      f.box(flat, white, x, BASE + 5.98, out + 0.32, 0.055, 5, 0.06)
      f.box(flat, white, x, BASE + 1.62, out + 0.31, 0.055, 1.9, 0.06)
    }
    for (let i = 0; i <= 8; i++) f.box(flat, white, u, BASE + 3.5 + i * 0.62, out + 0.32, 1.36, i == 4 ? 0.12 : 0.055, 0.06)
    for (let i = 0; i <= 3; i++) f.box(flat, white, u, BASE + 0.7 + i * 0.62, out + 0.31, 1.36, 0.055, 0.06)
  }
  // Small light in the stone base, sunk into a chamfered surround
  let light = (f, u, y, w, out = 0.1) => {
    f.box(flat, shade, u, y, out, w + 0.24, 1.34, 0.1)
    f.box(glass, '#3f4c54', u, y, out + 0.05, w, 1.1, 0.08)
    for (let i = 1; i < Math.round(w / 0.28); i++) f.box(flat, white, u - w / 2 + i * 0.28, y, out + 0.1, 0.04, 1.1, 0.04)
    for (let j of [-0.18, 0.18]) f.box(flat, white, u, y + j, out + 0.1, w, 0.04, 0.04)
  }
  // Stone base, ledges and brick upper wall shared by the whole 1930s building
  let dressed = (walls, y0 = 0) => {
    for (let f of walls) {
      f.box(flat, stone, f.len / 2, (y0 + BASE) / 2, 0.06, f.len + 0.12, BASE - y0, 0.14)
      f.band(flat, shade, y0, y0 + 0.45, 0.12, 0.26)
      f.band(flat, white, BASE - 0.22, BASE + 0.16, 0.2, 0.42)
      f.band(flat, coping, H - 0.2, H + 0.1, 0.12, 0.5)
      f.band(flat, '#a65d46', H - 1.5, H - 1.38, 0.03, 0.1)
      for (let y of [1.65, 3.05, 4.4]) f.band(flat, shade, y, y + 0.035, 0.14, 0.02)
    }
  }

  // Lime Grove front
  let F = new Face(-111.2, -139.9, -73, -132.5), L = F.len
  let body = k.prism('brick', old, [F.at(0), F.at(L), [-72.6, -192.6], [-116, -194.6], [-116, -140.8]], 0, H, '#5f6266')
  dressed(body.filter((f) => f.len > 3 && f.nz > 0.5))
  let bays = 7, a0 = 1.2, a1 = L - 8.1
  for (let i = 0; i < bays; i++) {
    let w = (a1 - a0) / bays, u = a0 + (i + 0.5) * w
    tall(F, u)
    for (let y of [1.7, 4.15]) {
      for (let j of [-0.86, 0, 0.86]) light(F, u + j, y, 0.66)
      if (i) light(F, u - w / 2, y, 0.4)
    }
  }
  F.band(flat, white, 2.78, 2.98, 0.26, 0.5, 0, L - 7.6)
  // Low terrace wall and planting under the windows
  F.box(flat, stone, L / 2 - 4, 0.32, 1.7, L - 9, 0.64, 0.3)
  F.steps(0.95, (u, w, i) => {
    let [x, z] = F.at(u, 1.05)
    flat.orb(['#5f8f3c', '#7ba544', '#4e7d3a', '#a9b46b'][i % 4], x, 0.55, z, 0.66, 0.42 + rand() * 0.36, 0.56, rand(), rand() * 3)
    if (i % 3 == 0) flat.orb('#f1dfe6', x + 0.2, 1.02, z + 0.2, 0.2, 0.14, 0.2)
  }, 1.4, L - 9.4)

  // Curved pavilions at either end
  let W = new Face(-118.6, -139.4, -111, -138.1)
  let ends = [[W, 0, W.len, 0.55, -3.2], [F, L - 7.7, L, 1.7, -1]]
  for (let [f, u0, u1, out, back] of ends) {
    let m = (u0 + u1) / 2
    dressed(k.prism('brick', old, bow(f, u0, u1, out, 2.1, back), 0, H + 0.35, '#5f6266'))
    tall(f, m, out)
    // Oak door in a stepped stone frame under a carved crest
    f.box(flat, white, m, 1.95, out + 0.14, 2.7, 3.9, 0.2)
    f.box(flat, shade, m, 1.75, out + 0.22, 2.1, 3.5, 0.1)
    f.box(flat, '#8a5330', m, 1.6, out + 0.26, 1.6, 3.2, 0.1)
    for (let i of [-0.4, 0, 0.4]) f.box(flat, '#5f361e', m + i, 1.6, out + 0.32, 0.04, 3.2, 0.03)
    f.box(flat, white, m, 4, out + 0.3, 2.9, 0.22, 0.4)
    f.box(flat, white, m, 4.75, out + 0.18, 0.6, 1, 0.2)
    f.box(flat, shade, m, 4.75, out + 0.3, 0.34, 0.6, 0.08)
    f.box(flat, shade, m, 0.12, out + 0.7, 2.8, 0.24, 1.1)
  }
  for (let y of [1.7]) for (let s of [-1, 1]) light(W, W.len / 2 + s * 1.62, y, 0.34, 0.65)

  // Block of three plain storeys to the west, with sash windows and rubbed brick heads
  let side = k.prism('brick', '#9d5540', [[-118, -142], [-127.8, -142.8], [-126.9, -155.2], [-124.8, -168.4], [-126.4, -192.6], [-116, -194.6], [-116, -142]], 0, 14.4, '#5f6266')
  for (let f of side) {
    if (f.nx > 0.5) continue
    f.band(flat, stone, 4.9, 5.5, 0.1, 0.26), f.band(flat, coping, 14.1, 14.5, 0.12, 0.5), f.band(flat, stone, 0, 0.8, 0.1, 0.24)
    if (f.len < 6) continue
    f.steps(4.6, (u) => {
      for (let [y, h, n] of [[1.3, 2.9, 6], [6.5, 2.2, 5], [10.5, 2.1, 5]]) {
        sash(f, u, y, 1.45, h, 0.04, 4, n)
        f.box(flat, stone, u, y - 0.16, 0.14, 1.9, 0.16, 0.3)
        f.box(flat, '#b8694f', u, y + h + 0.3, 0.02, 1.9, 0.42, 0.08)
      }
    })
  }
  // Back of the 1930s and 1950s wings
  for (let f of body) if (f.nz < -0.5) {
    f.band(flat, stone, 4.9, 5.5, 0.1, 0.26), f.band(flat, coping, H - 0.2, H + 0.1, 0.12, 0.5)
    f.steps(4.4, (u) => { for (let y of [1.3, 6.7, 11.2]) sash(f, u, y, 1.5, 2.6, 0.04, 4, 5) })
  }
  // Tent-roofed octagon between the two courtyards
  flat.cyl('#8c4a38', -95.5, H + 1.2, -165.5, 11, 2.4, 11, 8, pi / 8)
  flat.cyl('#59636b', -95.5, H + 4.4, -165.5, 11.8, 4, 1.4, 8, pi / 8)
  glass.cyl('#8fa7b1', -95.5, H + 7, -165.5, 1.4, 1.4, 1.4, 8, pi / 8)

  // Dark glazed link
  let link = new Face(-73.2, -136.2, -69.5, -137.2)
  k.prism('flat', '#2a2724', [link.at(0), link.at(link.len), [-69.5, -150], [-73.2, -150]], 0, 13.4)
  link.curtain(k, '#4a5458', '#231f1d', 0.1, 13.2, 0.92, [2.6, 3.4, 5.6, 6.4, 8.6, 9.4, 11.6], 0.06)
  rect(-71.3, -141.5, 3.8, 9.5, 14)

  // Tower: blank brick below, glazed studio with louvres above, side walls carried up as cheeks
  let tw = box4(-69.6, -156, -64.3, -134.3)
  k.prism('brick', new_, tw, 0, 24.4)
  let t = new Face(-69.6, -134.3, -64.3, -134.3)
  for (let [u, h] of [[0.25, 28.6], [t.len - 0.25, 27.6]]) {
    t.box(brick, new_, u, 24.4 + (h - 24.4) / 2, -5.5, 0.5, h - 24.4, 11)
    t.box(flat, coping, u, h + 0.06, -5.5, 0.62, 0.14, 11.2)
  }
  t.box(flat, '#2a2523', t.len / 2, 24.4, -0.3, t.len - 1, 5.8, 0.5)
  t.curtain(k, '#a3adb0', '#3a302b', 21.7, 25.9, 0.54, [23.75], 0.02, 0.55, t.len - 0.55)
  for (let i = 0; i < 6; i++) t.box(flat, i % 2 ? '#4a3d36' : '#6a5a50', t.len / 2, 26.15 + i * 0.2, 0.08, t.len - 1.1, 0.14, 0.2)
  t.box(flat, '#4a4744', t.len / 2, 27.4, -5.6, t.len - 0.8, 0.16, 11, 0)
  for (let y of [6.1, 12.2, 18.3]) t.band(flat, '#7d3527', y, y + 0.08, 0.02, 0.06)
  t.box(flat, '#d8d2c6', 2.7, 4.5, 0.2, 0.34, 0.42, 0.3)
  // Lift and stair block behind it, with its maintenance ladder
  k.prism('brick', '#8f4131', [[-64.2, -141], [-59.9, -141], [-59.9, -158], [-64.2, -158]], 0, 20.4)
  let st = new Face(-64.2, -141, -59.9, -141)
  st.box(flat, coping, st.len / 2, 20.5, -8, st.len + 0.2, 0.18, 17.2)
  for (let u of [1.1, 1.6]) st.box(flat, '#8a8d8f', u, 17.5, 0.3, 0.05, 7, 0.05)
  for (let y = 14.2; y < 21; y += 0.45) st.box(flat, '#8a8d8f', 1.35, y, 0.3, 0.5, 0.04, 0.04)

  // 1981 extension: every bay is a fin, two dark slots and a brick panel
  let E = new Face(-60, -157.3, -18.9, -157.9), PH = 17.6
  k.prism('brick', new_, [E.at(0), E.at(E.len), [-19, -205.5], [-59.3, -205.5]], 0, PH - 1.4, '#77736d')
  k.prism('brick', new_, [[-19, -191.7], [-13.1, -191.8], [-13.1, -183.7], [-19, -183.6]], 0, 19)
  let slot = (f, u, w, y0 = 0.3, y1 = PH - 1.5) => {
    f.box(flat, '#26211f', u, (y0 + y1) / 2, 0.03, w + 0.14, y1 - y0, 0.1)
    for (let y = y0 + 0.4; y < y1 - 1; y += 1.32) {
      f.box(glass, Math.round(y * 7) % 3 ? '#56636a' : '#b39a6a', u, y + 0.5, 0.1, w * 0.86, 0.98, 0.06)
      f.box(flat, '#3a322e', u, y + 1.15, 0.12, w, 0.24, 0.1)
    }
  }
  let bay = (f, u, w, fin) => {
    // u is the middle of the fin. Panel to its right.
    let p = w - fin - 1.5
    slot(f, u - fin / 2 - 0.42, 0.72)
    slot(f, u + fin / 2 + 0.34, 0.56)
    f.box(brick, '#9b503e', u + fin / 2 + 0.68 + p / 2, PH / 2, 0.3, p, PH, 1)
    f.box(flat, coping, u + fin / 2 + 0.68 + p / 2, PH + 0.06, 0.3, p + 0.1, 0.14, 1.15)
    // Fin runs back over the roof as a rooflight, falling to the rear
    f.box(brick, new_, u, 9, 0.75, fin, 18, 2)
    let g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(14, 0), new T.Vector2(14, 1), new T.Vector2(0, 5)]), { depth: fin, bevelEnabled: false })
    let [x, z] = f.at(u - fin / 2, 1.75)
    brick.add(g, new_, x, 17.4, z, 1, 1, 1, 0, f.ry + pi / 2)
    // Ribbed buff cladding on the upper right of each fin
    f.box(flat, '#a8987f', u + fin * 0.26, 20.1, 1.78, fin * 0.46, 4.1, 0.1)
    for (let i = 0; i < 5; i++) f.box(flat, '#84765f', u + fin * 0.07 + i * fin * 0.095, 20.1, 1.85, 0.06, 4.1, 0.06)
    let [sx, sz] = f.at(u + fin / 2 + 0.05, -2.2)
    flat.box('#a8987f', sx, 19.5, sz, 0.1, 3, 7.4, 0, f.ry)
    f.box(flat, coping, u, 22.44, 1.6, fin + 0.12, 0.14, 0.5)
    f.box(flat, '#a8987f', u + fin / 2 + 0.68 + p / 2, PH + 0.8, -1.6, p + 1.4, 1.6, 0.3)
  }
  for (let x of [-57.4, -47.5, -37.7, -27.8]) bay(E, x + 60, 9.86, 2.7)
  let R = new Face(-18.95, -157.9, -19, -183.6)
  for (let i = 0; i < 3; i++) bay(R, 2 + i * 8.4, 8.4, 2.4)
  let B = new Face(-19, -205.5, -59.3, -205.5)
  for (let i = 0; i < 4; i++) bay(B, 2 + i * 9.8, 9.8, 2.6)

  // Entrance. Concrete canopy with a raked underside, over warm glazing.
  let C = 16.3, c0 = 4.2, c1 = 40.6
  E.box(flat, '#e2b56f', (c0 + c1) / 2, 1.8, 1.32, c1 - c0, 3.3, 0.1)
  for (let u = c0 + 0.8; u < c1; u += 1.7) {
    E.box(flat, ['#7b3f2c', '#e9dcc0', '#3f6c74', '#c9a14a'][Math.floor(rand() * 4)], u, 0.9, 1.4, 1, 1.5 + rand() * 0.6, 0.06)
    E.box(flat, '#fff4d2', u, 3.1, 1.4, 0.9, 0.09, 0.06)
  }
  E.curtain(k, '#65706c', '#241f1d', 0.12, 3.5, 1.55, [2.5], 1.5, c0, c1)
  let canopy = (u0, u1, y, out, h = 1.15) => {
    let g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(out, 0.62), new T.Vector2(out, h), new T.Vector2(0, h)]), { depth: u1 - u0, bevelEnabled: false })
    let [x, z] = E.at(u1, 0.5)
    flat.add(g, '#bdb6a8', x, y, z, 1, 1, 1, 0, E.ry - pi / 2)
    E.box(flat, '#d3cdc0', (u0 + u1) / 2, y + h * 0.78, out + 0.52, u1 - u0, h * 0.46, 0.06)
    for (let u = u0 + 0.6; u < u1; u += 1.2) E.box(flat, '#a39c8e', u, y + h * 0.78, out + 0.56, 0.05, h * 0.46, 0.03)
  }
  canopy(c0 - 1, C - 4.3, 3.4, 3)
  canopy(C + 4.3, c1 + 0.8, 3.4, 3)
  canopy(C - 4.3, C + 4.3, 3.3, 4.2, 1.35)
  E.box(flat, '#7b2d9b', C, 4.32, 4.8, 8.5, 0.98, 0.1)
  E.sign('Main Library', C, 4.32, 4.88, 6, 0.94, '#7b2d9b', '#ffffff', 'bold 78px Arial')
  // Revolving doors between dark brick piers
  for (let s of [-1, 1]) {
    E.box(brick, '#6b3529', C + s * 3.9, 1.7, 2.3, 0.7, 3.4, 1.8)
    let [px, pz] = E.at(C + s * 5.3, 4.2)
    flat.box('#3a332f', px, 0.35, pz, 1, 0.7, 1)
    flat.cyl('#3d6b38', px, 1.4, pz, 0.5, 1.5, 0.06, 7)
    post(px, pz, 0.6)
  }
  E.box(flat, '#1f1b1a', C, 3.25, 2.4, 7.1, 0.5, 1.7)
  for (let s of [-1.55, 1.55]) {
    let [dx, dz] = E.at(C + s, 2.3)
    glass.cyl('#8fa3a3', dx, 1.5, dz, 1.15, 2.9, 1.15, 14)
    for (let i = 0; i < 6; i++) flat.box('#1f1b1a', dx + 1.16 * Math.cos((i * pi) / 3), 1.5, dz + 1.16 * Math.sin((i * pi) / 3), 0.08, 2.9, 0.08)
    for (let i of [0, 1]) flat.box('#1f1b1a', dx, 1.5, dz, 2.2, 2.8, 0.05, 0, (i * pi) / 2 + 0.4)
  }
  // Cycle shelter beside the tower
  for (let x of [-58.6, -54.6, -50.6]) for (let z of [-152.6, -149.9]) {
    flat.cyl('#77706a', x, 1.3, z, 0.07, 2.6, 0.07, 8)
    post(x, z, 0.12)
  }
  flat.box('#8f8675', -54.6, 2.85, -151.2, 9.2, 0.62, 3.7)
  flat.box('#5d564c', -54.6, 3.2, -151.2, 9.4, 0.1, 3.9)
  for (let i = 0; i < 7; i++) {
    let x = -58 + i * 1.12
    for (let s of [-0.36, 0.36]) flat.box('#aab0b4', x, 0.42, -151.2 + s, 0.05, 0.84, 0.05)
    flat.box('#aab0b4', x, 0.84, -151.2, 0.05, 0.05, 0.76)
    if (i % 3 != 1) {
      let c = ['#c0392b', '#2b6ca3', '#2e8b57', '#e0a92e'][i % 4]
      for (let s of [-0.5, 0.5]) flat.add(new T.TorusGeometry(0.31, 0.03, 5, 14), '#1d1c22', x + 0.14, 0.34, -151.2 + s, 1, 1, 1, 0, pi / 2)
      flat.box(c, x + 0.14, 0.6, -151.2, 0.05, 0.06, 0.9)
      flat.box(c, x + 0.14, 0.48, -151.35, 0.05, 0.5, 0.05, 0.3)
    }
  }
  // Curved bed with grasses in front of the tower
  for (let i = 0; i < 30; i++) {
    let a = 0.3 + (i % 10) * 0.28, r = 2 + Math.floor(i / 10) * 1.05, x = -67.2 + r * Math.cos(a) * 1.5, z = -132.6 + r * Math.sin(a) * 0.8
    flat.orb(['#6f9a40', '#c9b878', '#4e7d3a', '#8db04d'][i % 4], x, 0.35, z, 0.62, 0.42 + rand() * 0.4, 0.58, 0, i)
    if (i % 4 == 0) flat.orb('#fbeef2', x, 0.95, z, 0.18, 0.14, 0.18)
  }
  k.finish()
}
