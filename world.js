import * as T from 'three'
import { inside, Grid, closest, rng, area } from './campus-toolkit/src/geom.js'
import data from './data.json'
export { T, data, inside, rng }
export const scene = new T.Scene(),
  rand = rng(5634),
  pi = Math.PI,
  TAU = 2 * pi,
  grid = new Grid(12)
// Shared by the sky and every glazed surface, so windows reflect the current light.
export const env = {
  high: { value: new T.Color('#5a63bd') },
  mid: { value: new T.Color('#ee8f93') },
  low: { value: new T.Color('#ffbf70') },
  sun: { value: new T.Color('#fff0b8') },
  night: { value: 0.42 },
}
// Offset from the viewer to the setting sun. It lights the Oxford Road fronts.
export const sunAt = new T.Vector3(-118, 47, 104)
export function canvas(w, h = w) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
export function texture(c) {
  let t = new T.CanvasTexture(c.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 16
  return t
}
// Shadows: four or nine weighted taps, instead of three's 17 or 25.
{
  let c = T.ShaderChunk.shadowmap_pars_fragment,
    i = c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),
    j = c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')
  T.ShaderChunk.shadowmap_pars_fragment =
    c.slice(0, i) +
    `#if defined( SHADOWMAP_TYPE_PCF )
  vec2 q=shadowCoord.xy*shadowMapSize-.5, f=fract(q), t=1./shadowMapSize; q=(floor(q)+.5)*t;
  if(shadowMapSize.x>3000.){ // nine taps, for a smooth edge on the larger map
    vec3 a=vec3(1.-f.x,1.,f.x), b=vec3(1.-f.y,1.,f.y); shadow=0.;
    for(int i=0;i<3;i++)for(int j=0;j<3;j++)shadow+=a[i]*b[j]*texture2DCompare(shadowMap,q+vec2(float(i)-.5,float(j)-.5)*t,shadowCoord.z);
    shadow*=.25;
  } else shadow=mix(mix(texture2DCompare(shadowMap,q,shadowCoord.z),texture2DCompare(shadowMap,q+vec2(t.x,0.),shadowCoord.z),f.x),
    mix(texture2DCompare(shadowMap,q+vec2(0.,t.y),shadowCoord.z),texture2DCompare(shadowMap,q+t,shadowCoord.z),f.x),f.y);
` +
    c.slice(j)
}
// Things that switch off with distance: { o: object, x, z, r: radius, far }
export const cullables = []
export const reach = { far: 430, detail: 62 }
export function cullable(o, far) {
  let g = o.geometry
  g.computeBoundingSphere()
  let { center, radius } = g.boundingSphere
  cullables.push({ o, x: center.x, z: center.z, r: radius, far })
  return o
}
export function cull(x, z) {
  for (let c of cullables) {
    let d = Math.hypot(c.x - x, c.z - z)
    c.o.visible = d - c.r < reach[c.far]
    // Nearest first, so hidden walls behind are skipped cheaply. Ground and sky use orders 1 and 2.
    c.o.renderOrder = Math.min(0.99, Math.max(0, d - c.r * 0.7) / 600)
  }
}
export const mat = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
export function mesh(g, m = mat, parent = scene) {
  let o = new T.Mesh(g, m)
  o.castShadow = o.receiveShadow = true
  parent.add(o)
  return o
}
export const cube = new T.BoxGeometry(),
  ball = new T.DodecahedronGeometry(1),
  tmp = new T.Object3D(),
  v = new T.Vector3(),
  n = new T.Vector3(),
  nm = new T.Matrix3(),
  col = new T.Color(),
  shapes = {}
export class Batch {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.i = []
  }
  add(g, color, x, y, z, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    tmp.position.set(x, y, z)
    tmp.scale.set(w, h, d)
    tmp.rotation.set(rx, ry, rz, 'YXZ')
    tmp.updateMatrix()
    nm.getNormalMatrix(tmp.matrix)
    let k = this.p.length / 3,
      a = g.attributes
    col.set(color)
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(tmp.matrix)
      n.fromBufferAttribute(a.normal, i).applyNormalMatrix(nm)
      this.p.push(v.x, v.y, v.z)
      this.n.push(n.x, n.y, n.z)
      this.c.push(col.r, col.g, col.b)
    }
    if (g.index) for (let j of g.index.array) this.i.push(k + j)
    else for (let j = 0; j < a.position.count; j++) this.i.push(k + j)
  }
  box(...a) {
    this.add(cube, ...a)
  }
  orb(...a) {
    this.add(ball, ...a)
  }
  cyl(color, x, y, z, r, h, top = r, s = 10, rot = 0) {
    let t = top / r,
      key = s + ':' + t
    this.add(
      (shapes[key] ??= new T.CylinderGeometry(t, 1, 1, s)),
      color,
      x,
      y,
      z,
      r,
      h,
      r,
      0,
      rot,
    )
  }
  finish(parent = scene, material = mat) {
    if (!this.i.length) return
    let g = new T.BufferGeometry()
    for (let [key, arr] of [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(arr, 3))
    g.setIndex(this.i)
    return mesh(g, material, parent)
  }
}
// Fixed signs share one texture and one draw call. Signs on moving things keep their own.
const queue = []
function paint(c, { str, W, bg, fg, font }) {
  if (bg) {
    c.fillStyle = bg
    c.fillRect(0, 0, W, 128)
  }
  c.font = font
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = fg
  c.fillText(str, W / 2, 69, W * 0.92)
}
export function sign(
  str,
  x,
  y,
  z,
  w,
  h,
  bg = '#48237d',
  fg = '#fff',
  ang = 0,
  group = scene,
  font = 'bold 66px Arial',
) {
  let W = Math.min(2048, Math.ceil((w / h) * 128)),
    s = { str, x, y, z, w, h, W, bg, fg, ang, font }
  if (group === scene) {
    queue.push(s)
    return
  }
  let c = canvas(W, 128)
  paint(c, s)
  let o = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture(c) }), group)
  o.castShadow = false
  o.position.set(x, y, z)
  o.rotation.y = ang
  return o
}
export function finishSigns() {
  const k = 0.72,
    row = 100,
    size = 4096,
    cells = new Map()
  let cx = 0,
    cy = 0
  for (let s of queue) {
    let key = [s.str, s.W, s.bg, s.fg, s.font].join('|')
    if (cells.has(key)) {
      s.cell = cells.get(key)
      continue
    }
    let cw = Math.ceil(s.W * k) + 8
    if (cx + cw > size) {
      cx = 0
      cy += row
    }
    cells.set(key, (s.cell = { x: cx + 4, y: cy + 4, w: cw - 8, h: 128 * k, s }))
    cx += cw
  }
  let H = 2 ** Math.ceil(Math.log2(cy + row)),
    c = canvas(size, H)
  for (let { x, y, s } of cells.values()) {
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    c.beginPath()
    c.rect(0, 0, s.W, 128)
    c.clip()
    paint(c, s)
    c.restore()
  }
  let p = [],
    uv = [],
    ix = []
  for (let { x, y, z, w, h, ang, cell } of queue) {
    let n = p.length / 3,
      a = Math.cos(ang) * w * 0.5,
      b = -Math.sin(ang) * w * 0.5,
      u0 = (cell.x + 1) / size,
      u1 = (cell.x + cell.w - 1) / size,
      v0 = 1 - (cell.y + cell.h - 1) / H,
      v1 = 1 - (cell.y + 1) / H
    p.push(x - a, y - h / 2, z - b, x + a, y - h / 2, z + b, x + a, y + h / 2, z + b, x - a, y + h / 2, z - b)
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1)
    ix.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  let o = mesh(g, new T.MeshBasicMaterial({ map: texture(c), alphaTest: 0.35 }))
  o.castShadow = o.receiveShadow = false
  queue.length = 0
}
export function block(r, h = 25) {
  let xx = r[0].map((p) => p[0]),
    zz = r[0].map((p) => p[1])
  grid.add(
    { r, h },
    Math.min(...xx) - 1,
    Math.min(...zz) - 1,
    Math.max(...xx) + 1,
    Math.max(...zz) + 1,
  )
}
export function rect(x, z, w, d, h) {
  block(
    [
      [
        [x - w / 2, z - d / 2],
        [x + w / 2, z - d / 2],
        [x + w / 2, z + d / 2],
        [x - w / 2, z + d / 2],
      ],
    ],
    h,
  )
}
// Round posts, such as tree trunks, that you slide past instead of stopping dead.
export function post(x, z, c = 0.22, h = 2.4) {
  grid.add({ c, x, z, h }, x - 1, z - 1, x + 1, z + 1)
}
export function solid(x, z, y = 0) {
  return grid.at(x, z).some((o) => y < o.h && (o.c ? Math.hypot(o.x - x, o.z - z) < o.c : inside(o.r, x, z)))
}
// Every collision shape in the grid cells around a point, for the engineering view.
export function nearby(x, z, r) {
  let all = new Set()
  for (let i = -r; i <= r; i += 12) for (let j = -r; j <= r; j += 12) for (let o of grid.at(x + i, z + j)) all.add(o)
  return [...all]
}
export function collide(p) {
  for (let o of grid.at(p.x, p.z)) {
    if (o.c) {
      let dx = p.x - o.x,
        dz = p.z - o.z,
        d = Math.hypot(dx, dz) || 0.001,
        m = o.c + 0.36
      if (d < m) {
        // A tiny sideways nudge gets a head-on walker round the trunk
        p.x = o.x + (dx / d) * m - (dz / d) * 0.05
        p.z = o.z + (dz / d) * m + (dx / d) * 0.05
      }
      continue
    }
    let best = 1e5,
      q
    for (let r of o.r)
      for (let i = 0; i < r.length; i++) {
        let a = closest(p.x, p.z, ...r[i], ...r[(i + 1) % r.length])
        if (a[2] < best) {
          best = a[2]
          q = a
        }
      }
    let s = inside(o.r, p.x, p.z) ? -1 : 1
    if (best > 0.19 && s > 0) continue
    let d = Math.sqrt(best) || 0.001
    p.x = q[0] + (s * 0.44 * (p.x - q[0])) / d
    p.z = q[1] + (s * 0.44 * (p.z - q[1])) / d
  }
}
// Flat shapes on the ground, painted in order like a map but kept as geometry, so edges stay sharp up close.
// Kinds: 0 paving, 1 grass, 2 water, 3 tarmac, 4 paint and kerbs.
class Paint {
  p = []
  c = []
  k = []
  tri(a, b, d) {
    // Always wind upwards, so the light falls on the top
    if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0) [b, d] = [d, b]
    for (let [x, z] of [a, b, d]) {
      this.p.push(x, 0, z)
      this.c.push(col.r, col.g, col.b)
      this.k.push(this.kind)
    }
  }
  use(color, kind) {
    col.set(color)
    this.kind = kind
  }
  fill(ring) {
    let pts = ring.map(([x, z]) => new T.Vector2(x, z))
    if (pts.length > 1 && pts[0].equals(pts.at(-1))) pts.pop()
    if (pts.length < 3) return
    for (let f of T.ShapeUtils.triangulateShape(pts, [])) this.tri(...f.map((i) => [pts[i].x, pts[i].y]))
  }
  segment([x, z], [X, Z], w) {
    let d = Math.hypot(X - x, Z - z)
    if (d < 1e-4) return
    let a = ((Z - z) / d) * w * 0.5,
      b = ((X - x) / d) * w * -0.5
    this.tri([x + a, z + b], [X + a, Z + b], [X - a, Z - b])
    this.tri([x + a, z + b], [X - a, Z - b], [x - a, z - b])
  }
  // Part of a disc, from one angle round to another
  fan([x, z], r, from, turn) {
    let n = Math.ceil(Math.abs(turn) / (r > 1.5 ? 0.3 : 0.55)),
      rim = (i) => [x + Math.cos(from + (turn * i) / n) * r, z + Math.sin(from + (turn * i) / n) * r]
    for (let i = 0; i < n; i++) this.tri([x, z], rim(i), rim(i + 1))
  }
  // A line with round ends, and only the open side of each bend filled in
  stroke(points, w) {
    let line = points.filter((p, i) => !i || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 1e-4),
      heading = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])
    if (line.length < 2) return
    for (let i = 1; i < line.length; i++) {
      this.segment(line[i - 1], line[i], w)
      if (i == line.length - 1) break
      let a = heading(line[i - 1], line[i]),
        bend = heading(line[i], line[i + 1]) - a
      bend = Math.atan2(Math.sin(bend), Math.cos(bend))
      if (Math.abs(bend) > 0.01) this.fan(line[i], w / 2, a - (Math.sign(bend) * pi) / 2, bend)
    }
    this.fan(line[0], w / 2, heading(line[0], line[1]) + pi / 2, pi)
    this.fan(line.at(-1), w / 2, heading(line.at(-2), line.at(-1)) - pi / 2, pi)
  }
  dashes(line, w, on, off) {
    let t = 0
    for (let i = 1; i < line.length; i++) {
      let [x, z] = line[i - 1],
        [X, Z] = line[i],
        d = Math.hypot(X - x, Z - z),
        s = 0
      while (s < d) {
        let phase = t % (on + off),
          step = Math.min(d - s, (phase < on ? on : on + off) - phase + 1e-6)
        if (phase < on) this.segment([x + ((X - x) * s) / d, z + ((Z - z) * s) / d], [x + ((X - x) * (s + step)) / d, z + ((Z - z) * (s + step)) / d], w)
        s += step
        t += step
      }
    }
  }
}
// Slabs, tarmac grain and grass in the red, green and blue of one tiling image, 8 m across.
function groundTexture() {
  const rand = rng(71)
  let c = canvas(1024),
    img = c.createImageData(1024, 1024),
    d = img.data,
    slab = Array.from({ length: 16 * 8 }, () => 0.9 + rand() * 0.1),
    speck = (n) => Array.from({ length: n * n }, () => rand()),
    fine = speck(256),
    coarse = speck(32),
    blade = speck(128),
    smooth = (g, n, x, y) => {
      let i = Math.floor(x),
        j = Math.floor(y),
        u = x - i,
        v = y - j,
        q = (a, b) => g[(((b % n) + n) % n) * n + (((a % n) + n) % n)]
      u = u * u * (3 - 2 * u)
      v = v * v * (3 - 2 * v)
      return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
    }
  for (let y = 0; y < 1024; y++)
    for (let x = 0; x < 1024; x++) {
      let row = y >> 6,
        X = (x + (row % 2) * 64) % 1024,
        gap = Math.min(X % 128, 127 - (X % 128), y % 64, 63 - (y % 64)),
        worn = smooth(coarse, 32, x / 32, y / 32),
        grain = smooth(fine, 256, x / 4, y / 4)
      let k = (y * 1024 + x) * 4
      d[k] = 255 * (gap < 2 ? 0.7 : (gap < 4 ? 0.96 : 1) * (slab[row * 8 + (X >> 7)] - 0.05 * grain * worn))
      d[k + 1] = 255 * (0.8 + 0.12 * grain + 0.08 * worn)
      d[k + 2] = 255 * (0.72 + 0.16 * smooth(blade, 128, x / 8, y / 8) + 0.12 * worn)
      d[k + 3] = 255
    }
  c.putImageData(img, 0, 0)
  let t = texture(c)
  t.colorSpace = T.NoColorSpace
  return t
}
// Draws the campus twice: as an image for the maps, and as geometry to walk on.
export function ground() {
  let paint = new Paint()
  let c = canvas(4096),
    size = 1600
  c.translate(2048, 2048)
  c.scale(4096 / size, 4096 / size)
  c.fillStyle = '#dfd3c6'
  c.fillRect(-800, -800, 1600, 1600)
  c.lineCap = c.lineJoin = 'round'
  function draw(r, color, w, kind) {
    if (kind != null) {
      paint.use(color, kind)
      w ? paint.stroke(r, w) : paint.fill(r)
    }
    c.beginPath()
    for (let p of r) c.lineTo(...p)
    if (w) {
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  for (let [t, r] of data.land.sort((a, b) => a[0] - b[0]))
    draw(r, ['', '#9cc975', '#7ecbdb', '#afafb4', '#e7d9c2'][t], 0, [0, 1, 2, 3, 0][t])
  function lawn(x, z, w, d) {
    c.fillStyle = '#98c866'
    c.beginPath()
    let r = Math.min(w, d) * 0.28,
      ring = []
    c.roundRect(x - w / 2, z - d / 2, w, d, r)
    c.fill()
    for (let [a, sx, sz] of [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]])
      for (let i = 0; i <= 8; i++) {
        let q = ((a + i / 8) * pi) / 2
        ring.push([x + sx * (w / 2 - r) + Math.cos(q) * r, z + sz * (d / 2 - r) + Math.sin(q) * r])
      }
    paint.use('#98c866', 1)
    paint.fill(ring)
  }
  for (let x of [-10, 15, 29]) for (let z of [-22, -41]) lawn(x, z, 12, 11)
  for (let x of [-39, 39]) lawn(x, 33, 36, 6)
  for (let x of [-28, 18, 60]) lawn(x, 53, 35, 23)
  let roads = data.roads.sort((a, b) => a[0] - b[0])
  for (let [t, w, r] of roads)
    if (t < 2) draw(r, t ? '#b19f8e' : '#f2e3cf', w + 0.3, 0)
  for (let [t, w, r] of roads) if (t >= 2) draw(r, '#f3e8d7', w + 0.85, 4)
  for (let [t, w, r] of roads)
    if (t >= 2) draw(r, t == 2 ? '#b5aeb1' : '#818493', w, 3)
  for (let [t, w, r] of roads)
    if (t >= 4) {
      c.setLineDash([2, 3])
      draw(r, '#fff3ce', 0.35)
      c.setLineDash([])
      paint.use('#fff3ce', 4)
      paint.dashes(r, 0.16, 2, 3)
    }
  for (let x of [0, 65, -121, 151, 322])
    for (let z = -3; z <= 3; z += 1.4) {
      c.fillStyle = '#fdf6e2'
      c.fillRect(x - 2, z + roadZ(x), 4, 0.7)
      paint.use('#fdf6e2', 4)
      paint.segment([x - 2, z + 0.35 + roadZ(x)], [x + 2, z + 0.35 + roadZ(x)], 0.7)
    }
  // Soft shade under walls and trees is blurred by nature, so it stays a small image
  let shade = canvas(2048)
  shade.fillStyle = '#fff'
  shade.fillRect(0, 0, 2048, 2048)
  shade.setTransform(2048 / size, 0, 0, 2048 / size, 1024, 1024)
  shade.lineJoin = 'round'
  for (let { r } of data.b)
    for (let [style, w] of [['#55404d18', 3], ['#251b3e22', 1]]) {
      draw([...r[0], r[0][0]], style, w)
      shade.beginPath()
      for (let p of r[0]) shade.lineTo(...p)
      shade.closePath()
      shade.strokeStyle = style
      shade.lineWidth = w
      shade.stroke()
    }
  for (let [x, z] of data.trees)
    for (let to of [c, shade]) {
      let g = to.createRadialGradient(x, z, 0, x, z, 4)
      g.addColorStop(0, '#21372960')
      g.addColorStop(1, '#24352100')
      to.fillStyle = g
      to.fillRect(x - 4, z - 4, 8, 8)
    }
  for (let i = 0; i < 144; i++) rand() // keeps the rest of the city's random choices where they were
  let detail = { value: groundTexture() },
    soft = { value: texture(shade) }
  let surface = (options) => {
    let m = new T.MeshLambertMaterial({ vertexColors: true, ...options })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { detail, soft })
      s.vertexShader =
        'attribute float kind;varying float vKind;varying vec2 flat2;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind;flat2=position.xz;')
      s.fragmentShader =
        'uniform sampler2D detail,soft;varying float vKind;varying vec2 flat2;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
{ vec3 t=texture2D(detail,flat2/8.).rgb, far=texture2D(detail,flat2.yx/61.).rgb;
  float k=vKind<.5?t.r:vKind<1.5?t.b*(.8+.34*far.b):vKind<2.5?1.:vKind<3.5?t.g*(.84+.2*far.g):.95+.05*t.g;
  diffuseColor.rgb*=k*texture2D(soft,vec2(flat2.x,-flat2.y)/1600.+.5).rgb; }`,
        )
    }
    return m
  }
  let sheet = (p, c, k, m, order) => {
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    g.setAttribute('kind', new T.Float32BufferAttribute(k, 1))
    g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => +(i % 3 == 1)), 3))
    let o = mesh(g, m)
    o.castShadow = false
    o.renderOrder = order
  }
  // The base slab holds the depth, pushed back a little. The layers above only paint over it, in order.
  let base = new Paint()
  base.use('#dfd3c6', 0)
  base.fill([[-800, -800], [800, -800], [800, 800], [-800, 800]])
  sheet(base.p, base.c, base.k, surface({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 }), 1)
  sheet(paint.p, paint.c, paint.k, surface({ depthWrite: false }), 1.1)
  let beyond = mesh(new T.PlaneGeometry(3200, 3200).rotateX(-pi / 2), new T.MeshLambertMaterial({ color: '#c9beb0' }))
  beyond.castShadow = false
  beyond.position.y = -0.12
  beyond.renderOrder = 1
  return c.canvas
}
// Real centreline of Oxford Road from the map, so everything beside it lines up.
const line = data.roads
  .filter(([t, , r]) => t == 5 && r.every((p) => p[1] > 10 && p[1] < 65))
  .flatMap(([, , r]) => r)
  .sort((a, b) => a[0] - b[0])
export function roadZ(x) {
  if (x <= line[0][0]) return line[0][1]
  for (let i = 1; i < line.length; i++)
    if (x <= line[i][0]) {
      let [a, b] = [line[i - 1], line[i]],
        d = b[0] - a[0]
      return d < 0.01 ? b[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / d
    }
  return line.at(-1)[1]
}
// Carriageways other than Oxford Road, for keeping trees and lamps out of junctions.
const lanes = new Grid(20)
for (let [t, w, r] of data.roads)
  if (t >= 2 && t < 5)
    for (let i = 1; i < r.length; i++) {
      let [a, b] = [r[i - 1], r[i]]
      lanes.add({ a, b, w }, Math.min(a[0], b[0]) - 9, Math.min(a[1], b[1]) - 9, Math.max(a[0], b[0]) + 9, Math.max(a[1], b[1]) + 9)
    }
export function onRoad(x, z, gap = 1) {
  return (
    Math.abs(roadZ(x) - z) < 4 + gap ||
    lanes.at(x, z).some(({ a, b, w }) => Math.sqrt(closest(x, z, ...a, ...b)[2]) < w / 2 + gap)
  )
}
function facade(mode) {
  let c = canvas(256),
    f = (x, y, w, h, col) => {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    }
  f(0, 0, 256, 256, 'white')
  if (mode == 1) {
    for (let i = 0; i < 16; i++)
      for (let j = -1; j < 6; j++)
        f(
          j * 48 + (i % 2) * 24,
          i * 16,
          47,
          15.3,
          'hsl(10,30%,' + (92 + rand() * 8) + '%)',
        )
  }
  let x = mode == 2 ? 2 : mode == 1 ? 70 : 19,
    y = mode == 2 ? 2 : 44,
    w = 256 - 2 * x,
    h = mode == 2 ? 252 : 152
  f(x - 7, y - 9, w + 14, h + 21, '#cbc1bb')
  let g = c.createLinearGradient(0, 0, 100, 240)
  g.addColorStop(0, '#465276')
  g.addColorStop(0.5, '#829aba')
  g.addColorStop(0.52, '#637a9a')
  g.addColorStop(1, '#3a4663')
  f(x, y, w, h, g)
  f(x, y, w, 8, '#3f394f')
  f(125, y, 6, h, '#cfcbd0')
  f(x, y + h * 0.3, w, 5, '#d4d3d4')
  f(x - 8, y + h + 3, w + 16, 7, '#fffaf4')
  f(0, 0, 256, 8, mode == 2 ? '#334563' : '#c7bebb')
  return c.getImageData(0, 0, 256, 256).data
}
// The three wall patterns live in one texture array, so a whole block of buildings is one draw call.
function wallMaterial() {
  let px = new Uint8Array(256 * 256 * 4 * 3)
  for (let i of [0, 1, 2]) px.set(facade(i), i * 256 * 256 * 4)
  let t = new T.DataArrayTexture(px, 256, 256, 3)
  t.format = T.RGBAFormat
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 16
  t.needsUpdate = true
  let m = new T.MeshLambertMaterial({ map: texture(canvas(1)), side: T.DoubleSide, vertexColors: true })
  m.onBeforeCompile = (s) => {
    s.uniforms.night = env.night
    s.uniforms.walls = { value: t }
    s.vertexShader = 'attribute float layer;varying float vLayer;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLayer=layer;')
    s.fragmentShader =
      'uniform float night;uniform highp sampler2DArray walls;varying float vLayer;\n' +
      s.fragmentShader
        .replace('#include <map_fragment>', 'diffuseColor*=texture(walls,vec3(vMapUv.x,1.-vMapUv.y,floor(vLayer+.5)));')
        .replace(
          '#include <color_fragment>',
          'float pane=1.-smoothstep(.24,.4,diffuseColor.r);\ndiffuseColor.rgb *= mix(vec3(1.),vColor,smoothstep(.34,.56,diffuseColor.r));',
        )
        .replace(
          '#include <opaque_fragment>',
          'if(night>.01){vec3 q=fract(floor(vMapUv).xyx*vec3(.1031,.1130,.1377)+vColor.r);q+=dot(q,q.yzx+33.33);outgoingLight+=vec3(1.,.62,.27)*night*pane*step(.5,fract((q.x+q.y)*q.z))*.75;}\n#include <opaque_fragment>',
        )
  }
  return m
}
export function buildings(replaced = []) {
  const wall = wallMaterial(),
    chunks = {},
    heights = {
      79819295: 27,
      79819292: 23,
      79714496: 15,
      217171535: 15,
      217170046: 16,
      452432847: 62,
      1041087782: 17,
      135918197: 15,
      216684105: 18,
    }
  let custom = [1064044304, 217170181, 217170609, 1839024, ...replaced]
  for (let { id, n, r, h, l, type } of data.b) {
    if (custom.includes(id)) continue
    let ring = r[0],
      A = Math.abs(area(ring))
    if (A < 10) continue
    let old = [79714496, 217171535, 217170046, 79713960, 436868788].includes(id)
    let glass =
      /Graphene|Rothwell|Gilbert|Royce|Business School|Engineering Building|Place/.test(
        n,
      )
    h =
      heights[id] ||
      h ||
      (l
        ? l * 3.8 + 0.65
        : A < 60
          ? 3.4
          : A < 150
            ? 7
            : A < 400
              ? 10
              : 12 + Math.floor(rand() * 4) * 3.5)
    block(r, h)
    let mode = glass ? 2 : old || rand() < 0.52 ? 1 : 0
    let color = new T.Color(
      old
        ? '#d8a67a'
        : mode == 1
          ? ['#c97558', '#b56854', '#db9176', '#cd8063'][~~(rand() * 4)]
          : ['#e8d7c3', '#d9d8ce', '#dcc2ac'][~~(rand() * 3)],
    )
    let key = Math.floor(ring[0][0] / 170) + '_' + Math.floor(ring[0][1] / 170)
    let chunk = (chunks[key] ??= { roof: new Batch(), walls: { p: [], uv: [], c: [], l: [] } })
    let o = chunk.walls
    for (let a of r)
      for (let j = 0; j < a.length; j++) {
        let [x, z] = a[j],
          [X, Z] = a[(j + 1) % a.length],
          d = Math.hypot(X - x, Z - z),
          u =
            d < 1 ? 0.02 : Math.max(1, Math.round(d / (mode == 2 ? 2.5 : 3.6))),
          v = Math.max(1, Math.round(h / (old ? 5 : 3.8)))
        o.p.push(x, 0, z, X, 0, Z, x, h, z, X, 0, Z, X, h, Z, x, h, z)
        o.uv.push(0, 0, u, 0, 0, v, u, 0, u, v, 0, v)
        for (let i = 0; i < 6; i++) o.c.push(color.r, color.g, color.b), o.l.push(mode)
        if (d > 2 && A > 160)
          chunk.roof.box(
            old ? '#ffd9a1' : '#ede1d4',
            (x + X) / 2,
            h,
            (z + Z) / 2,
            d + 0.1,
            0.45,
            0.45,
            0,
            -Math.atan2(Z - z, X - x),
          )
      }
    let pts = r.map((a) => a.map(([x, z]) => new T.Vector2(x, -z))),
      shape = new T.Shape(pts[0])
    shape.holes = pts.slice(1).map((p) => new T.Path(p))
    chunk.roof.add(
      new T.ShapeGeometry(shape),
      old ? '#b65138' : '#817982',
      0,
      h,
      0,
      1,
      1,
      1,
      -pi / 2,
    )
  }
  for (let { roof, walls: o } of Object.values(chunks)) {
    let top = roof.finish()
    if (top) cullable(top, 'far')
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(o.uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3))
    g.setAttribute('layer', new T.Float32BufferAttribute(o.l, 1))
    g.computeVertexNormals()
    cullable(mesh(g, wall), 'far')
  }
}
