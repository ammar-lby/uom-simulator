import * as T from 'three'
import { inside, Grid, closest, rng, area } from './campus-toolkit/src/geom.js'
import data from './data.json'
export { T, data, inside }
export const scene = new T.Scene(),
  rand = rng(5634),
  pi = Math.PI,
  TAU = 2 * pi,
  grid = new Grid(12)
// Shared by the sky and every glazed surface, so windows reflect the current light.
export const env = {
  high: { value: new T.Color('#448dea') },
  low: { value: new T.Color('#b9e9ff') },
  night: { value: 0 },
}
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
  t.anisotropy = 4
  return t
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
const cube = new T.BoxGeometry(),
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
  let c = canvas(Math.min(2048, Math.ceil((w / h) * 128)), 128)
  if (bg) {
    c.fillStyle = bg
    c.fillRect(0, 0, c.canvas.width, 128)
  }
  c.font = font
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = fg
  c.fillText(str, c.canvas.width / 2, 69, c.canvas.width * 0.92)
  let o = mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: texture(c), transparent: !bg, alphaTest: bg ? 0 : 0.3 }),
    group,
  )
  o.castShadow = false
  o.position.set(x, y, z)
  o.rotation.y = ang
  return o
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
export function solid(x, z, y = 0) {
  return grid.at(x, z).some((o) => y < o.h && inside(o.r, x, z))
}
export function collide(p) {
  for (let o of grid.at(p.x, p.z)) {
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
export function ground() {
  let c = canvas(4096),
    size = 1600
  c.translate(2048, 2048)
  c.scale(4096 / size, 4096 / size)
  c.fillStyle = '#dfd3c6'
  c.fillRect(-800, -800, 1600, 1600)
  c.lineCap = c.lineJoin = 'round'
  function draw(r, color, w) {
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
    draw(r, ['', '#9cc975', '#7ecbdb', '#afafb4', '#e7d9c2'][t])
  function lawn(x, z, w, d) {
    c.fillStyle = '#98c866'
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, Math.min(w, d) * 0.28)
    c.fill()
  }
  for (let x of [-10, 15, 29]) for (let z of [-22, -41]) lawn(x, z, 12, 11)
  for (let x of [-39, 39]) lawn(x, 33, 36, 6)
  for (let x of [-28, 18, 60]) lawn(x, 53, 35, 23)
  let roads = data.roads.sort((a, b) => a[0] - b[0])
  for (let [t, w, r] of roads)
    if (t < 2) draw(r, t ? '#b19f8e' : '#f2e3cf', w + 0.3)
  for (let [t, w, r] of roads) if (t >= 2) draw(r, '#f3e8d7', w + 0.85)
  for (let [t, w, r] of roads)
    if (t >= 2) draw(r, t == 2 ? '#b5aeb1' : '#818493', w)
  for (let [t, w, r] of roads)
    if (t >= 4) {
      c.setLineDash([2, 3])
      draw(r, '#fff3ce', 0.35)
      c.setLineDash([])
    }
  for (let x of [0, 65, -121, 151, 322, 546, 672])
    for (let z = -3; z <= 3; z += 1.4) {
      c.fillStyle = '#fdf6e2'
      c.fillRect(x - 2, z + roadZ(x), 4, 0.7)
    }
  for (let { r } of data.b) {
    draw([...r[0], r[0][0]], '#55404d18', 3)
    draw([...r[0], r[0][0]], '#251b3e22', 1)
  }
  for (let [x, z] of data.trees) {
    let g = c.createRadialGradient(x, z, 0, x, z, 4)
    g.addColorStop(0, '#21372960')
    g.addColorStop(1, '#24352100')
    c.fillStyle = g
    c.fillRect(x - 4, z - 4, 8, 8)
  }
  let tex = texture(c)
  let m = new T.MeshLambertMaterial({ map: tex })
  let tiles = canvas(512)
  for (let i = 0; i < 16; i++)
    for (let j = -1; j < 8; j++) {
      let x = j * 64 + (i % 2) * 32,
        y = i * 32
      tiles.fillStyle = 'hsl(0 0% ' + (94 + rand() * 6) + '%)'
      tiles.fillRect(x, y, 64, 32)
      tiles.strokeStyle = '#d7d7d7'
      tiles.lineWidth = 1.2
      tiles.strokeRect(x, y, 64, 32)
    }
  let stone = texture(tiles)
  m.onBeforeCompile = (s) => {
    s.uniforms.tiles = { value: stone }
    s.fragmentShader =
      'uniform sampler2D tiles;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\nvec3 tile=texture2D(tiles,vMapUv*200.).rgb; diffuseColor.rgb*=mix(vec3(1.),tile,smoothstep(.35,.68,diffuseColor.r));',
      )
  }
  let floor = mesh(new T.PlaneGeometry(size, size).rotateX(-pi / 2), m)
  floor.castShadow = false
  let beyond = mesh(new T.PlaneGeometry(3200, 3200).rotateX(-pi / 2), new T.MeshLambertMaterial({ color: '#c9beb0' }))
  beyond.castShadow = false
  beyond.position.y = -0.12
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
  let t = texture(c)
  let m = new T.MeshLambertMaterial({
    map: t,
    side: T.DoubleSide,
    vertexColors: true,
  })
  m.onBeforeCompile = (s) => {
    s.uniforms.night = env.night
    s.fragmentShader =
      'uniform float night;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          'float pane=1.-smoothstep(.24,.4,diffuseColor.r);\ndiffuseColor.rgb *= mix(vec3(1.),vColor,smoothstep(.34,.56,diffuseColor.r));',
        )
        .replace(
          '#include <opaque_fragment>',
          'vec3 q=fract(floor(vMapUv).xyx*vec3(.1031,.1130,.1377)+vColor.r);q+=dot(q,q.yzx+33.33);outgoingLight+=vec3(1.,.62,.27)*night*pane*step(.5,fract((q.x+q.y)*q.z))*.75;\n#include <opaque_fragment>',
        )
  }
  return m
}
export function buildings(replaced = []) {
  const mats = [0, 1, 2].map(facade),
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
    let key = Math.floor(ring[0][0] / 130) + '_' + Math.floor(ring[0][1] / 130)
    let chunk = (chunks[key] ??= { roof: new Batch(), walls: {} })
    let o = (chunk.walls[mode] ??= { p: [], uv: [], c: [] })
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
        for (let i = 0; i < 6; i++) o.c.push(color.r, color.g, color.b)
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
  for (let ch of Object.values(chunks)) {
    ch.roof.finish()
    for (let [mode, o] of Object.entries(ch.walls)) {
      let g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(o.uv, 2))
      g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3))
      g.computeVertexNormals()
      mesh(g, mats[mode])
    }
  }
}
