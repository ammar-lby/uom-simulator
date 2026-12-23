// The Old Quadrangle, on map footprints. All four are modelled from photos taken in the quad and on Burlington Street.
// John Owens Building (1873): twin gabled porches, clock gable with a canted bay, spirelet behind, tall chimneys.
// Beyer Building (1887): one great gable with three storeys of large windows and autumn creeper.
// Christie Building (1898): buttressed gable, tall pointed library windows, octagonal corner turret.
// Schunck Building: buff brick, round-headed windows and a square clock turret.
import { Kit, Face, footprint, solidRing, arched, gable } from './kit'
import { T, pi, rand } from '../world'

const stone = '#bfa27a', pale = '#d3bb93', trim = '#e4cfa8', soot = '#8d7355', tile = '#a34a35', dark = '#2a2322', lead = '#465561'

// Tools for the Gothic buildings
function gothic(k) {
  let { flat, brick, glass } = k, g = {}
  // Pitched roof over a rectangle. The ridge runs along 'x' or 'z'.
  g.roof = (x0, z0, x1, z1, y, h, axis, color = tile) => {
    let w = axis == 'x' ? z1 - z0 : x1 - x0, L = axis == 'x' ? x1 - x0 : z1 - z0
    let s = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w / 2 - 0.25, 0), new T.Vector2(w / 2 + 0.25, 0), new T.Vector2(0, h)]), { depth: L, bevelEnabled: false })
    if (axis == 'x') flat.add(s, color, x0, y, (z0 + z1) / 2, 1, 1, 1, 0, pi / 2)
    else flat.add(s, color, (x0 + x1) / 2, y, z0, 1, 1, 1)
    // Ridge tiles and a few courses, so the slope is not one flat colour
    let slope = Math.atan2(h, w / 2), run = Math.hypot(h, w / 2)
    if (axis == 'x') flat.box('#7d3527', (x0 + x1) / 2, y + h, (z0 + z1) / 2, L, 0.24, 0.34)
    else flat.box('#7d3527', (x0 + x1) / 2, y + h, (z0 + z1) / 2, 0.34, 0.24, L)
    for (let t of [0.2, 0.4, 0.6, 0.8]) for (let s of [-1, 1]) {
      let o = s * (w / 2 + 0.25) * (1 - t), c = '#8f3f2d'
      if (axis == 'x') flat.box(c, (x0 + x1) / 2, y + h * t, (z0 + z1) / 2 + o, L, 0.07, 0.2, s * slope)
      else flat.box(c, (x0 + x1) / 2 + o, y + h * t, (z0 + z1) / 2, 0.2, 0.07, L, 0, 0, -s * slope)
    }
    void run
  }
  g.lancet = (f, u, y, w, h, n = 1, out = 0.04) => {
    arched(flat, trim, f, u, y - 0.12, out, w + 0.46, h + 0.4, 0.16)
    arched(glass, lead, f, u, y, out + 0.12, w, h, 0.07)
    for (let i = 1; i < n; i++) f.box(flat, trim, u - w / 2 + (i * w) / n, y + h * 0.42, out + 0.22, 0.11, h * 0.84, 0.1)
    for (let j of h > 3 ? [0.33, 0.66] : [0.55]) f.box(flat, trim, u, y + h * j, out + 0.22, w, 0.1, 0.1)
    f.box(flat, trim, u, y - 0.2, out + 0.18, w + 0.7, 0.2, 0.38)
  }
  // Square-headed mullioned window
  g.mullion = (f, u, y, w, h, n = 2, out = 0.04) => {
    f.box(flat, trim, u, y + h / 2, out, w + 0.4, h + 0.42, 0.16)
    f.box(glass, lead, u, y + h / 2, out + 0.08, w, h, 0.09)
    for (let i = 1; i < n; i++) f.box(flat, trim, u - w / 2 + (i * w) / n, y + h / 2, out + 0.16, 0.14, h, 0.12)
    if (h > 1.9) f.box(flat, trim, u, y + h * 0.64, out + 0.16, w, 0.12, 0.12)
    f.box(flat, trim, u, y - 0.18, out + 0.14, w + 0.6, 0.18, 0.34)
    f.box(flat, trim, u, y + h + 0.32, out + 0.12, w + 0.7, 0.14, 0.3)
  }
  g.buttress = (f, u, h, w = 0.85) => {
    f.box(flat, stone, u, h * 0.28, 0.6, w * 1.15, h * 0.56, 1.2)
    f.box(flat, pale, u, h * 0.5, 0.35, w, h, 0.7)
    f.box(flat, trim, u, h * 0.57, 0.5, w * 1.2, 0.22, 1.2)
    f.box(flat, trim, u, h, 0.35, w * 1.15, 0.26, 0.9)
  }
  // Gable wall with stone copings and a finial
  g.gable = (f, u, y, w, h, out = 0.25, d = 1) => {
    gable(brick, stone, f, u, y, out, w, h, d)
    let a = Math.atan2(h, w / 2), l = Math.hypot(h, w / 2)
    for (let s of [-1, 1]) {
      f.box(flat, trim, u + (s * w) / 4, y + h / 2 + 0.16, out - d / 2, l + 0.25, 0.3, d + 0.35, -s * a)
      f.box(flat, trim, u + (s * w) / 2, y + 0.1, out - d / 2, 0.8, 0.7, d + 0.45)
    }
    let [x, z] = f.at(u, out - d / 2)
    flat.cyl(trim, x, y + h + 0.7, z, 0.24, 1.3, 0.06, 6)
    flat.orb(trim, x, y + h + 1.4, z, 0.2, 0.2, 0.2)
  }
  g.chimney = (x, z, y, h = 5, n = 2) => {
    flat.box(stone, x, y + h / 2, z, 0.9 + n * 0.35, h, 1.1)
    for (let v of [0.6, h * 0.55, h]) flat.box(trim, x, y + v, z, 1.15 + n * 0.35, 0.24, 1.35)
    for (let i = 0; i < n; i++) flat.cyl('#b5553d', x + (i - (n - 1) / 2) * 0.62, y + h + 0.55, z, 0.2, 0.9, 0.16, 8)
  }
  g.course = (f, y, h = 0.26, out = 0.12, c = trim, u0 = 0, u1 = f.len) => f.band(flat, c, y, y + h, out, 0.3, u0, u1)
  // Plinth, string courses, eaves and two rows of windows on an ordinary wall
  g.dress = (f, H, gap = 4.3) => {
    f.band(flat, soot, 0, 0.9, 0.12, 0.3)
    g.course(f, 0.9, 0.16, 0.16), g.course(f, H * 0.46), g.course(f, H - 0.35, 0.4, 0.2)
    if (f.len < 3) return
    f.steps(0.8, (u) => f.box(flat, soot, u, H - 0.52, 0.16, 0.24, 0.32, 0.24))
    f.steps(gap, (u, w, i) => {
      let ww = Math.min(1.9, f.len - 1.1)
      g.mullion(f, u, 1.7, ww, H * 0.46 - 2.5, 2)
      g.mullion(f, u, H * 0.46 + 1, ww, H * 0.54 - 2.6, 2)
      if (i && f.len > 8) f.box(flat, '#4b5058', u - w / 2, H / 2, 0.14, 0.13, H - 0.6, 0.13)
    })
  }
  // Gothic doorway: orders of moulding around timber doors
  g.door = (f, u, w, h, out) => {
    for (let [i, c] of [trim, pale, soot, trim].entries()) arched(flat, c, f, u, 0, out + i * 0.05, w + 1 - i * 0.26, h + 0.7 - i * 0.18, 0.07)
    arched(flat, '#4a2a24', f, u, 0, out + 0.21, w, h, 0.06)
    f.box(flat, dark, u, h * 0.42, out + 0.29, 0.05, h * 0.84, 0.03)
    for (let y of [0.7, 1.7, 2.6]) for (let s of [-1, 1]) f.box(flat, dark, u + s * w * 0.24, y, out + 0.29, w * 0.36, 0.07, 0.03)
    for (let i = 0; i < 2; i++) f.box(flat, pale, u, 0.09 + i * 0.16, out + 0.75 - i * 0.25, w + 1.4 - i * 0.3, 0.18, 0.9)
  }
  g.clock = (f, u, y, out, r) => {
    let [x, z] = f.at(u, out)
    let disc = (c, R, o) => {
      let q = new T.CylinderGeometry(R, R, 0.1, 24).rotateX(pi / 2)
      flat.add(q, c, x + f.nx * o, y, z + f.nz * o, 1, 1, 1, 0, f.ry)
    }
    disc(trim, r * 1.22, 0), disc('#1b1d22', r, 0.06), disc('#f4efe2', r * 0.84, 0.11)
    for (let i = 0; i < 12; i++) f.box(flat, '#1b1d22', u + Math.sin((i * pi) / 6) * r * 0.7, y + Math.cos((i * pi) / 6) * r * 0.7, out + 0.18, 0.07, r * 0.16, 0.03, (-i * pi) / 6)
    f.box(flat, '#1b1d22', u + 0.16 * r, y + 0.2 * r, out + 0.2, 0.08, r * 0.56, 0.03, -0.66)
    f.box(flat, '#1b1d22', u - 0.3 * r, y + 0.08 * r, out + 0.2, 0.06, r * 0.72, 0.03, 1.3)
  }
  return g
}

export function johnOwens() {
  let k = new Kit(), { flat, brick } = k, g = gothic(k), id = 79714496, H = 10.8
  solidRing(id, 14)
  let r = footprint(id).r[0]
  // The porches are lower than the building behind them, so they come out of the main outline
  let main = r.filter((p, i) => ![8, 9, 10, 11, 27, 28, 29, 30].includes(i))
  let hidden = (f) => {
    let [x, z] = f.at(f.len / 2, 0.5)
    return (x > 40.5 && z > -56) || z < -128 || (z < -115.5 && x > -29)
  }
  for (let f of k.prism('brick', stone, main, 0, H, '#7d4a3a')) if (!hidden(f)) g.dress(f, H, f.nx < -0.9 ? 4.1 : 4.4)
  // Roofs
  g.roof(-41, -78, 52.2, -65, H, 6.8, 'x')
  g.roof(-41, -128.6, -29, -56, H, 6.4, 'z')
  g.roof(-38, -116, -12.4, -89.4, H, 6.4, 'x')
  g.roof(39.2, -101, 54.4, -56, H, 7.2, 'z')
  g.roof(-29.4, -70, -18.2, -55.8, H, 6.2, 'z')
  g.roof(4.6, -81, 18.8, -55.6, H, 8.2, 'z')
  g.roof(-11.6, -70, -1.8, -61, H, 6, 'z')
  g.roof(25, -70, 34.2, -61, H, 6, 'z')

  // Clock gable
  let c = new Face(4.6, -54.95, 18.9, -55.1), m = c.len / 2
  g.gable(c, m, H - 0.1, c.len, 8.8, 0.3, 1.2)
  g.clock(c, m, H + 5.5, 0.4, 0.85)
  for (let s of [-1, 1]) g.lancet(c, m + s * 2.9, H + 0.9, 0.8, 2, 1, 0.32)
  g.lancet(c, m, H + 0.8, 1.7, 3, 2, 0.32)
  // Canted bay: tall traceried windows over blank stone, with a carved shield
  let bay = new Face(9.8, -52.8, 13.9, -52.8)
  g.mullion(bay, 2.05, 6.2, 3, 3.7, 4, 0.12)
  for (let [a, b] of [[[7.7, -54.7], [9.8, -52.8]], [[13.9, -52.8], [15.5, -55]]]) g.mullion(new Face(...a, ...b), 1.4, 6.2, 1.7, 3.7, 2, 0.12)
  bay.box(flat, stone, 2.05, 3, 0.13, 3.8, 4.8, 0.2)
  arched(flat, trim, bay, 2.05, 3.1, 0.24, 1.3, 1.7, 0.08, 0.5)
  arched(flat, soot, bay, 2.05, 3.2, 0.33, 0.95, 1.4, 0.05, 0.5)
  bay.box(flat, '#2c2a2b', 2.05, 1.7, 0.26, 2.6, 0.9, 0.08)
  bay.sign('JOHN OWENS BUILDING', 2.05, 1.7, 0.31, 2.5, 0.42, '#2c2a2b', '#e8d8b4', 'bold 80px Georgia')
  bay.box(flat, trim, 2.05, 10.95, 0.1, 4.6, 0.4, 0.7)
  // Spirelet
  flat.box(pale, 11.7, 20, -58.6, 1.8, 2.6, 1.8)
  for (let [x, z] of [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]]) flat.cyl(trim, 11.7 + x, 21.3, -58.6 + z, 0.16, 2.6, 0.04, 6)
  for (let s of [-1, 1]) {
    flat.box(lead, 11.7 + s * 0.92, 20.2, -58.6, 0.05, 1.5, 0.8)
    flat.box(lead, 11.7, 20.2, -58.6 + s * 0.92, 0.8, 1.5, 0.05)
  }
  flat.cyl('#6d6a66', 11.7, 24.4, -58.6, 1.2, 6.4, 0.05, 8)
  flat.cyl(dark, 11.7, 28.2, -58.6, 0.05, 1.6, 0.03, 5)

  // Twin entrances
  for (let [x0, x1, z, zb, X0, X1] of [[-8.2, -5, -57.5, -61, -12.2, -1.2], [28.1, 31.7, -57.15, -61, 24.5, 34.4]]) {
    let f = new Face(x0, z, x1, z), b = new Face(X0, zb, X1, zb), w = x1 - x0, mid = (x0 + x1) / 2 - X0
    brick.box(stone, (x0 + x1) / 2, 2.7, (z + zb) / 2, w, 5.4, zb < z ? z - zb : zb - z)
    g.gable(f, w / 2, 5.3, w + 0.5, 2.7, 0.2, 3.4)
    g.door(f, w / 2, 1.8, 3.7, 0.05)
    for (let s of [0.05, w - 0.05]) f.box(flat, pale, s, 2.6, 0.2, 0.6, 5.2, 0.7)
    // Gable behind, with a stepped triple window
    g.gable(b, mid, H - 0.1, 8.4, 6.2, 0.3, 1)
    for (let j of [-1, 0, 1]) g.lancet(b, mid + j * 1.45, 8.5, 1, j ? 3.4 : 4.6, 1, 0.14)
    g.course(b, 7.6, 0.24, 0.12, trim, 2.2, X1 - X0 - 2.2)
  }
  // Paired gables of the west block, facing the quad
  let q = new Face(-41.3, -55.2, -18, -55.5)
  for (let u of [6, 17.4]) {
    g.gable(q, u, H - 0.1, 11.2, 7, 0.3, 1)
    for (let j of [-1, 0, 1]) g.lancet(q, u + j * 1.35, H + 0.7, 0.9, j ? 2.2 : 3.2, 1, 0.32)
  }
  // Wall-head gables along Lime Grove, opposite the library
  let w = new Face(-38.5, -127.5, -39.9, -78.4)
  for (let i = 0; i < 6; i++) {
    let u = 4 + i * 8.2
    g.gable(w, u, H - 0.2, 4, 4, 0.25, 0.7)
    g.lancet(w, u, H + 0.2, 1.2, 2.3, 2, 0.27)
    g.roof(-40, w.at(u)[1] - 1.9, -34.5, w.at(u)[1] + 1.9, H - 0.1, 3.8, 'x')
    if (i) g.buttress(w, u - 4.1, H - 0.9, 0.7)
  }
  for (let [x, z] of [[-35, -120], [-35, -104], [-35, -88], [-24, -71.5], [-14.6, -71.5], [1.6, -71.5], [21.8, -71.5], [37.4, -71.5], [46.8, -66], [46.8, -86]]) g.chimney(x, z, H + 4.6, 5, 3)
  k.finish()
}

export function beyer() {
  let k = new Kit(), { flat, brick } = k, g = gothic(k), id = 217171535, H = 13
  solidRing(id, 17)
  for (let f of k.prism('brick', stone, footprint(id).r[0], 0, H, '#7d4a3a')) if (Math.abs(f.nx) > 0.9) g.dress(f, H, 4)
  g.roof(41, -59.6, 57.9, -25.8, H, 7.4, 'z')
  // Great gable to the quad
  let f = new Face(41, -55.3, 41, -32.3), m = 11.5, W = 13.4, T0 = 16.2
  f.box(brick, stone, m, T0 / 2, -1.8, W, T0, 4.4)
  g.roof(41.2, -43.8 - W / 2, 50, -43.8 + W / 2, T0, 8, 'x')
  g.gable(f, m, T0 - 0.05, W + 0.3, 8.8, 0.42, 1)
  f.band(flat, soot, 0, 1, 0.5, 0.3, m - W / 2, m + W / 2)
  for (let y of [1, 5.4, 10.4, 15.9]) f.band(flat, trim, y, y + 0.26, 0.52, 0.34, m - W / 2, m + W / 2)
  for (let j of [-1, 0, 1]) {
    arched(flat, trim, f, m + j * 4, 1.7, 0.42, 2.7, 3.2, 0.14, 0.5)
    arched(k.glass, lead, f, m + j * 4, 1.85, 0.54, 2.2, 2.8, 0.07, 0.5)
    for (let s of [-0.37, 0.37]) f.box(flat, trim, m + j * 4 + s, 3, 0.64, 0.12, 2.3, 0.1)
    g.mullion(f, m + j * 4, 6.4, 2.6, 3.2, 3, 0.42)
    arched(flat, trim, f, m + j * 4, 11.1, 0.42, 3.2, 4.5, 0.14, 0.62)
    arched(k.glass, lead, f, m + j * 4, 11.3, 0.54, 2.7, 4, 0.07, 0.62)
    for (let s of [-0.45, 0.45]) f.box(flat, trim, m + j * 4 + s, 12.9, 0.64, 0.15, 3.3, 0.1)
    f.box(flat, trim, m + j * 4, 13.6, 0.64, 2.7, 0.14, 0.1)
    // Louvred lancets high in the gable
    arched(flat, trim, f, m + j * 0.95, 18.4, 0.42, 0.85, j ? 2.3 : 3.2, 0.12)
    arched(flat, '#4a4038', f, m + j * 0.95, 18.55, 0.54, 0.5, j ? 1.9 : 2.8, 0.05)
  }
  for (let s of [-1, 1]) {
    f.box(flat, pale, m + s * (W / 2 - 0.35), T0 / 2, 0.55, 0.8, T0, 0.6)
    f.box(flat, pale, m + s * 2, T0 / 2, 0.48, 0.5, T0, 0.3)
  }
  // Tall finial stack behind the apex
  flat.cyl(pale, 43.4, 26.2, -43.8, 0.7, 4, 0.55, 8), flat.cyl(trim, 43.4, 28.2, -43.8, 0.8, 0.3, 0.8, 8), flat.cyl(pale, 43.4, 30, -43.8, 0.5, 3.4, 0.05, 8)
  // Creeper, kept off the glass
  let clear = (u, y) => [-4, 0, 4].every((j) => Math.abs(u - m - j) > 1.62 || !((y > 1.4 && y < 5.2) || (y > 6 && y < 10.1) || (y > 10.9 && y < 15.7)))
  for (let i = 0; i < 4200; i++) {
    let u = m - W / 2 + rand() * W, y = Math.pow(rand(), 0.8) * 17.5
    if (!clear(u, y) || y > 11 + 6 * Math.sin(u * 1.1)) continue
    let c = y > 11 ? ['#b4502f', '#c9702f', '#a33a2c'] : ['#6d8a36', '#87983a', '#b08a35', '#58792f']
    f.box(flat, c[i % c.length], u, y, 0.48 + rand() * 0.2, 0.24 + rand() * 0.16, 0.2 + rand() * 0.16, 0.14, rand() * 3)
  }
  for (let [x, z] of [[49.5, -29], [49.5, -57]]) g.chimney(x, z, H + 5.6, 5, 3)
  k.finish()
}

export function christie() {
  let k = new Kit(), { flat, brick } = k, g = gothic(k), id = 217170046, H = 12.8
  solidRing(id, 16)
  let ring = [[-20.3, -26.2], [-51.2, -25.4], [-49.8, -39.8], [-47.7, -39.9], [-47.7, -41.5], [-20.2, -41.4]]
  for (let f of k.prism('brick', stone, ring, 0, H, '#7d4a3a')) {
    f.band(flat, soot, 0, 1, 0.14, 0.34)
    for (let y of [1, 4.7, H - 0.3]) g.course(f, y, 0.3, 0.18)
  }
  g.roof(-50, -41.4, -20.4, -25.6, H, 9, 'x')
  // Gable to Burlington Street
  let f = new Face(-49.8, -39.8, -51.2, -25.4), m = f.len / 2
  g.gable(f, m, H - 0.1, f.len, 10.4, 0.35, 1.2)
  for (let u of [0.6, 5, f.len - 5, f.len - 0.6]) g.buttress(f, u, u > 1 && u < f.len - 1 ? 16.4 : 12, 1)
  for (let u of [2.8, m, f.len - 2.8]) {
    g.mullion(f, u, 1.8, u == m ? 2.2 : 1.6, 2.1, 2)
    g.lancet(f, u, 5.6, u == m ? 2.3 : 1.6, 5.4, u == m ? 3 : 2, 0.06)
  }
  for (let j of [-1, 0, 1]) g.lancet(f, m + j * 1.3, 13.6, 0.95, j ? 3 : 4.4, 1, 0.37)
  g.lancet(f, m, 19.2, 0.6, 1.5, 1, 0.37)
  let e = new Face(-20.3, -26.2, -20.2, -41.4)
  g.gable(e, e.len / 2, H - 0.1, e.len, 10, 0.3, 1.2)
  for (let u of [3, e.len / 2, e.len - 3]) g.lancet(e, u, 5.6, 1.7, 5.4, 2), g.mullion(e, u, 1.8, 1.7, 2.1, 2)
  for (let j of [-1, 0, 1]) g.lancet(e, e.len / 2 + j * 1.3, 13.6, 0.95, j ? 3 : 4.4, 1, 0.32)
  // Library windows down both long sides
  for (let [s, a, b] of [[new Face(-20.2, -41.4, -47.7, -41.5), 0, 20], [new Face(-32.6, -25.9, -20.3, -26.2), 0, 12]])
    s.steps(4, (u, w, i) => {
      g.mullion(s, u, 1.8, 1.7, 2.1, 2)
      g.lancet(s, u, 5.6, 2, 5.2, 3)
      if (i) g.buttress(s, u - w / 2, 11.4, 0.8)
      if (i % 2 == 0) {
        g.gable(s, u, H - 0.2, 3.4, 3.2, 0.25, 0.8)
        g.lancet(s, u, H + 0.2, 0.8, 1.7, 1, 0.27)
      }
    }, a, b)
  // Octagonal turret
  let tx = -44.2, tz = -43
  flat.cyl(stone, tx, 8, tz, 3.7, 16, 3.7, 8, pi / 8)
  flat.cyl(soot, tx, 0.5, tz, 3.9, 1, 3.85, 8, pi / 8)
  for (let y of [1.1, 4.9, 10, 15.9]) flat.cyl(trim, tx, y, tz, 3.86, 0.3, 3.86, 8, pi / 8)
  flat.cyl(tile, tx, 18.6, tz, 4.15, 5, 0.1, 8, pi / 8)
  flat.cyl(dark, tx, 21.6, tz, 0.07, 1.8, 0.03, 5)
  for (let i = 0; i < 8; i++) {
    let a = (i * pi) / 4, nx = Math.sin(a), nz = Math.cos(a), cx = tx + nx * 3.42, cz = tz + nz * 3.42
    if (nz > 0.5) continue
    let t = new Face(cx - nz * 1.4, cz + nx * 1.4, cx + nz * 1.4, cz - nx * 1.4)
    for (let [y, h] of [[1.9, 2], [6, 2.9], [11.2, 3.2]]) for (let s of [-0.5, 0.5]) g.lancet(t, 1.4 + s, y, 0.6, h, 1, 0)
  }
  let n = new Face(-20.2, -41.4, -47.7, -41.5)
  n.box(flat, '#2c2a2b', 6, 4.2, 0.4, 3.8, 0.62, 0.08)
  n.sign('CHRISTIE BUILDING', 6, 4.2, 0.46, 3.6, 0.5, '#2c2a2b', '#e8d8b4', 'bold 80px Georgia')
  for (let [x, z] of [[-33, -33.5], [-24, -33.5]]) g.chimney(x, z, H + 8, 3.4, 2)
  // Links from the quad ranges to the back of the Whitworth frontage
  for (let [x0, x1, z0, z1, h] of [[-46.9, -34.7, -25.6, -12.8, 14.1], [47.9, 58.1, -26.6, -13.4, 15.1]]) {
    for (let s of [new Face(x0, z0, x0, z1), new Face(x1, z1, x1, z0)]) {
      s.box(brick, stone, s.len / 2, h / 2, -0.1, s.len, h, 0.3)
      g.dress(s, h, 4)
    }
    g.roof(x0, z0, x1, z1, h, 5, 'z')
  }
  void brick
  k.finish()
}

export function schunck() {
  let k = new Kit(), { flat, brick, glass } = k, id = 217553942, H = 9.4
  const buff = '#c8a468', dress = '#e6dcc4', cap = '#8a8f96', white = '#f5f2ea'
  solidRing(id, 11)
  let walls = k.prism('brick', buff, footprint(id).r[0], 0, H, '#6b7178')
  let round = (f, u, y, w, h) => {
    arched(flat, dress, f, u, y - 0.05, 0.02, w + 0.5, h + 0.32, 0.12, 0.5)
    arched(glass, '#46535c', f, u, y, 0.12, w, h, 0.07, 0.5)
    f.box(flat, white, u, y + h * 0.45, 0.22, 0.09, h * 0.9, 0.07)
    f.box(flat, white, u, y + h * 0.52, 0.22, w, 0.1, 0.07)
    for (let s of [-1, 1]) f.box(flat, white, u + s * (w / 2 - 0.04), y + h * 0.4, 0.22, 0.08, h * 0.8, 0.07)
    f.box(flat, dress, u, y - 0.16, 0.16, w + 0.6, 0.18, 0.32)
  }
  for (let f of walls) {
    f.band(flat, '#8d7650', 0, 1.1, 0.06, 0.2)
    f.band(flat, dress, 1.1, 1.32, 0.14, 0.3), f.band(flat, dress, 4.9, 5.12, 0.12, 0.26), f.band(flat, '#a97f48', 4.6, 4.72, 0.04, 0.1)
    f.band(flat, dress, H - 0.35, H + 0.05, 0.26, 0.6), f.band(flat, dress, H - 0.75, H - 0.6, 0.12, 0.26)
    if (f.len < 9 || Math.abs(f.nx) < 0.8) continue
    f.steps(3.9, (u, w, i, n) => {
      if (f.nx > 0 || i != n - 1) round(f, u, 1.95, 1.15, 2.2)
      round(f, u, 5.85, 1.15, 2.3)
    })
  }
  // Slate roof and the two long walls' ends
  let g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-5.4, 0), new T.Vector2(5.4, 0), new T.Vector2(0, 2.7)]), { depth: 21.6, bevelEnabled: false })
  flat.add(g, cap, -30.1, H, -151, 1, 1, 1, 0, -0.14)
  let f = new Face(-35.5, -151.7, -38.4, -129.2), L = f.len
  // Shallow pediment at the library end
  gable(flat, dress, f, 2.4, H, 0.4, 5.2, 1.3, 1), gable(brick, buff, f, 2.4, H + 0.12, 0.46, 3.9, 0.85, 0.2)
  for (let u of [0.3, 4.6]) f.box(flat, dress, u, H / 2, 0.08, 0.36, H, 0.18)
  // Clock turret at the other end
  let [x, z] = f.at(L - 2.6, -1.9), ry = f.ry
  brick.box(buff, x, H + 2.3, z, 4, 4.6, 4, 0, ry)
  for (let y of [0.2, 0.9, 4.4]) flat.box(dress, x, H + y, z, 4.5, 0.3, 4.5, 0, ry)
  flat.box(dress, x, H + 4.75, z, 5, 0.4, 5, 0, ry)
  flat.cyl(cap, x, H + 5.6, z, 3.3, 1.3, 0.2, 4, ry + pi / 4)
  flat.cyl('#33363c', x, H + 6.9, z, 0.05, 1.6, 0.03, 5)
  gothic(k).clock(f, L - 2.6, H + 2.6, 0.14, 0.95)
  // Door up a flight of steps, railings along the pavement
  let D = 16.34
  arched(flat, dress, f, D, 1.2, 0.03, 1.95, 3.5, 0.16, 0.5), arched(flat, '#26211f', f, D, 1.24, 0.18, 1.4, 3.1, 0.08, 0.5)
  f.box(flat, '#5b2f2a', D, 2.3, 0.28, 1.1, 2.1, 0.06)
  for (let i = 0; i < 6; i++) f.box(flat, '#b7ae9b', D - 1.3 - i * 0.34, 0.62 - i * 0.1, 0.75, 0.36, 1.24 - i * 0.2, 1.2)
  f.box(flat, '#b7ae9b', D, 0.62, 0.75, 2.4, 1.24, 1.2)
  f.steps(0.3, (u) => f.box(flat, '#24262c', u, 0.62, 1.5, 0.045, 1.24, 0.045), 5, L - 1)
  f.band(flat, '#24262c', 1.12, 1.18, 1.5, 0.06, 5, L - 1)
  k.finish()
}

// Coupland Building (OSM 436868788). No photo was used: windows and roofs follow its neighbours.
export function coupland() {
  let k = new Kit(), g = gothic(k), id = 436868788, H = 13.2, near = '#b98f66'
  solidRing(id, 14)
  for (let f of k.prism('brick', near, footprint(id).r[0], 0, H, '#7d4a3a')) {
    let [x, z] = f.at(f.len / 2, 0.5)
    if (z < -115.5 || x > -12) g.dress(f, H, 4.2)
  }
  for (let r of [[-28, -126.4, 0, -116, 5.4, 'x'], [-22.6, -148, 50, -131, 6.4, 'x'], [27, -207, 56, -131, 7.4, 'z'], [-8, -140, 0.2, -120, 4.6, 'z']]) g.roof(r[0], r[1], r[2], r[3], H, r[4], r[5])
  for (let [x, z] of [[-20, -121], [-4, -139.5], [14, -139.5], [41.5, -152], [41.5, -176]]) g.chimney(x, z, H + 4.4, 4.4, 3)
  k.finish()
}
