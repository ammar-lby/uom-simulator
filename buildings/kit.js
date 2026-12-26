// Shared parts for hand-built landmarks: real footprints in, merged meshes out.
// A Kit holds one batch per material, so each landmark costs at most three draw calls.
import { T, Batch, data, mat, env, pi, sign, scene, block, cube, cullable } from '../world'

export const footprint = (id) => data.b.find((b) => b.id === id)
const common = {
  vertex: (s) =>
    'varying vec3 wP,wN;\n' +
    s.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nwP=position;wN=normal;',
    ),
  hash: 'float cell(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n',
}

// Brick bond drawn in world space, fading out before it can shimmer.
export const brickMat = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
brickMat.onBeforeCompile = (s) => {
  s.vertexShader = common.vertex(s.vertexShader)
  s.fragmentShader =
    'varying vec3 wP,wN;\n' +
    common.hash +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
{ float u=abs(wN.x)>abs(wN.z)?wP.z:wP.x;
  vec2 q=vec2(u/.46,wP.y/.155); float row=floor(q.y); q.x+=.5*mod(row,2.);
  vec2 f=fract(q), w=fwidth(q);
  float near=(1.-smoothstep(.25,.75,max(w.x,w.y)))*step(abs(wN.y),.5);
  float joint=max(smoothstep(.93-w.x,.95,f.x),smoothstep(.84-w.y,.88,f.y));
  float tone=.86+.26*cell(vec2(floor(q.x),row));
  diffuseColor.rgb*=mix(1.,mix(tone,1.22,joint),near);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(1.12,1.,.9),.16);
  diffuseColor.rgb*=.98+.1*cell(floor(vec2(u,wP.y)/3.1)); }`,
    )
}

// Ashlar for the sandstone fronts: large courses with fine joints and a little weathering. Skips lit windows, slate and tiles.
export const stoneMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
stoneMat.onBeforeCompile = (s) => {
  s.vertexShader = common.vertex(s.vertexShader)
  s.fragmentShader =
    'varying vec3 wP,wN;\n' +
    common.hash +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
{ vec3 C=diffuseColor.rgb; float isStone=step(.4,C.r)*step(C.r,.9)*step(C.r*.18,C.b)*step(C.b,C.r*.75)*step(C.r*.38,C.g)*step(C.g,C.r*.9)*step(abs(wN.y),.5);
  float u=abs(wN.x)>abs(wN.z)?wP.z:wP.x;
  vec2 q=vec2(u/.95,wP.y/.42); float row=floor(q.y); q.x+=.5*mod(row,2.)+.2*cell(vec2(row,7.));
  vec2 f=fract(q), w=fwidth(q);
  float near=isStone*(1.-smoothstep(.2,.7,max(w.x,w.y)));
  float joint=max(1.-smoothstep(.012,.02+w.x,min(f.x,1.-f.x)),1.-smoothstep(.025,.04+w.y,min(f.y,1.-f.y)));
  float tone=.88+.2*cell(vec2(floor(q.x),row));
  diffuseColor.rgb*=mix(1.,tone*(1.-.26*joint),near);
  diffuseColor.rgb*=mix(1.,.93+.12*cell(floor(vec2(u,wP.y)/2.7)),isStone); }`,
    )
}

// Glazing: sky reflection that rises with viewing angle, a slight tilt per pane, lit rooms after dark.
export const glassMat = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
glassMat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, env)
  s.vertexShader = common.vertex(s.vertexShader)
  s.fragmentShader =
    'varying vec3 wP,wN;uniform vec3 high,low;uniform float night;\n' +
    common.hash +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{ vec3 V=normalize(wP-cameraPosition), N=normalize(wN); if(dot(V,N)>0.)N=-N;
  float u=abs(N.x)>abs(N.z)?wP.z:wP.x; float h=cell(floor(vec2(u/1.55,wP.y/3.7)));
  vec3 R=reflect(V,normalize(N+vec3(0.,(h-.5)*.05,0.)));
  float skyline=.045+.05*cell(vec2(floor(atan(R.x,R.z)*9.),3.));
  vec3 city=mix(vec3(.13,.14,.17),low*.55,.25);
  vec3 c=mix(city,mix(low,high,smoothstep(-.02,.6,R.y)),smoothstep(skyline,skyline+.012,R.y));
  float k=.24+.62*pow(1.-abs(dot(V,N)),2.6);
  outgoingLight=mix(outgoingLight*(.82+.36*h),c,k);
  outgoingLight+=vec3(1.,.66,.3)*night*step(.42,h)*(.35+.5*h); }
#include <opaque_fragment>`,
    )
}

// Thin pieces (glazing bars, mullions, sills) go in separate 40 m tiles, each drawn only close up.
class Split extends Batch {
  constructor() {
    super()
    this.thin = {}
  }
  add(g, c, x, y, z, w = 1, h = 1, d = 1, ...rest) {
    let small = g === cube && [w, h, d].sort((a, b) => a - b)[1] < 0.42
    if (small) (this.thin[Math.floor(x / 40) + '_' + Math.floor(z / 40)] ??= new Batch()).add(g, c, x, y, z, w, h, d, ...rest)
    else super.add(g, c, x, y, z, w, h, d, ...rest)
  }
}
export class Kit {
  constructor() {
    this.flat = new Split()
    this.brick = new Batch()
    this.glass = new Batch()
  }
  finish() {
    for (let [b, m] of [[this.flat, mat], [this.brick, brickMat], [this.glass, glassMat]]) {
      let o = b.finish(scene, m)
      if (o) cullable(o, 'far')
    }
    for (let b of Object.values(this.flat.thin)) {
      let thin = b.finish()
      cullable(thin, 'detail')
      thin.castShadow = false
    }
  }
  // Straight-sided volume from a map ring. Returns its outward faces.
  prism(layer, color, ring, y0, y1, roof = '#6f7074') {
    let list = faces(ring)
    for (let f of list) f.plane(this[layer], color, f.len / 2, (y0 + y1) / 2, 0, f.len, y1 - y0)
    let g = new T.ShapeGeometry(
      new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z))),
    )
    this.flat.add(g, roof, 0, y1, 0, 1, 1, 1, -pi / 2)
    if (y0 > 0.5) this.flat.add(g, '#3d4046', 0, y0, 0, 1, 1, 1, -pi / 2)
    return list
  }
}
const plane = new T.PlaneGeometry(1, 1)

// One wall. u runs along it, y is height, out is distance in front of it.
export class Face {
  constructor(x0, z0, x1, z1) {
    this.len = Math.hypot(x1 - x0, z1 - z0)
    this.x = x0
    this.z = z0
    this.ex = (x1 - x0) / this.len
    this.ez = (z1 - z0) / this.len
    this.nx = -this.ez
    this.nz = this.ex
    this.ry = -Math.atan2(this.ez, this.ex)
  }
  at(u, out = 0) {
    return [
      this.x + this.ex * u + this.nx * out,
      this.z + this.ez * u + this.nz * out,
    ]
  }
  box(b, color, u, y, out, w, h, d, rz = 0) {
    let [x, z] = this.at(u, out)
    b.box(color, x, y, z, w, h, d, 0, this.ry, rz)
  }
  plane(b, color, u, y, out, w, h) {
    let [x, z] = this.at(u, out)
    b.add(plane, color, x, y, z, w, h, 1, 0, this.ry)
  }
  // Horizontal course from u0 to u1.
  band(b, color, y0, y1, out = 0.06, d = 0.16, u0 = 0, u1 = this.len) {
    this.box(b, color, (u0 + u1) / 2, (y0 + y1) / 2, out, u1 - u0, y1 - y0, d)
  }
  // Evenly spaced centres between u0 and u1.
  steps(gap, fn, u0 = 0, u1 = this.len) {
    let n = Math.max(1, Math.round((u1 - u0) / gap)),
      w = (u1 - u0) / n
    for (let i = 0; i < n; i++) fn(u0 + (i + 0.5) * w, w, i, n)
  }
  // Curtain wall: glass sheet, vertical mullions, transoms.
  curtain(k, tint, frame, y0, y1, gap, rows = [], out = 0.05, u0 = 0, u1 = this.len) {
    this.box(k.glass, tint, (u0 + u1) / 2, (y0 + y1) / 2, out, u1 - u0, y1 - y0, 0.08)
    let n = Math.max(1, Math.round((u1 - u0) / gap))
    for (let i = 0; i <= n; i++)
      this.box(k.flat, frame, u0 + (i * (u1 - u0)) / n, (y0 + y1) / 2, out + 0.08, 0.09, y1 - y0, 0.16)
    for (let y of [y0, ...rows, y1])
      this.box(k.flat, frame, (u0 + u1) / 2, y, out + 0.08, u1 - u0, 0.11, 0.18)
  }
  // Punched window with a real reveal: surround, sill, dark glass, glazing bars.
  window(k, u, y, w, h, frame = '#f0ebe0', bars = [1, 1], tint = '#4b5b6c') {
    this.box(k.flat, frame, u, y, 0.05, w + 0.34, h + 0.34, 0.14)
    this.box(k.glass, tint, u, y, 0.1, w, h, 0.09)
    this.box(k.flat, frame, u, y - h / 2 - 0.2, 0.16, w + 0.55, 0.16, 0.36)
    for (let i = 1; i <= bars[0]; i++)
      this.box(k.flat, frame, u - w / 2 + (i * w) / (bars[0] + 1), y, 0.17, 0.06, h, 0.07)
    for (let i = 1; i <= bars[1]; i++)
      this.box(k.flat, frame, u, y - h / 2 + (i * h) / (bars[1] + 1), 0.17, w, 0.06, 0.07)
  }
  sign(text, u, y, out, w, h, bg, fg, font) {
    let [x, z] = this.at(u, out)
    return sign(text, x, y, z, w, h, bg, fg, this.ry, scene, font)
  }
}
export function faces(ring) {
  let a = 0,
    r = ring
  r.forEach(([x, z], i) => {
    let [X, Z] = r[(i + 1) % r.length]
    a += x * Z - X * z
  })
  if (a > 0) r = [...r].reverse()
  return r
    .map((p, i) => [p, r[(i + 1) % r.length]])
    .filter(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05)
    .map(([p, q]) => new Face(...p, ...q))
}
export const box4 = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
// Triangular prism along a face, for gables and pediments.
export function gable(b, color, f, u, y, out, w, h, d) {
  let g = new T.ExtrudeGeometry(
    new T.Shape([
      new T.Vector2(-w / 2, 0),
      new T.Vector2(w / 2, 0),
      new T.Vector2(0, h),
    ]),
    { depth: d, bevelEnabled: false },
  )
  let [x, z] = f.at(u, out - d)
  b.add(g, color, x, y, z, 1, 1, 1, 0, f.ry)
}
// Pointed (or round, k = 0.5) arch panel on a face.
export function arched(b, color, f, u, y, out, w, h, d, k = 1) {
  let s = new T.Shape(),
    R = w * k,
    rise = Math.sqrt(R * R - (R - w / 2) ** 2)
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  let a = Math.asin(rise / R)
  if (k == 0.5) a = pi / 2
  for (let i = 0; i <= 6; i++)
    s.lineTo(w / 2 - R + R * Math.cos((i * a) / 6), h - rise + R * Math.sin((i * a) / 6))
  for (let i = 6; i >= 0; i--)
    s.lineTo(-w / 2 + R - R * Math.cos((i * a) / 6), h - rise + R * Math.sin((i * a) / 6))
  let [x, z] = f.at(u, out)
  b.add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), color, x, y, z, 1, 1, 1, 0, f.ry)
}
export const solidRing = (id, h) => block(footprint(id).r, h)
