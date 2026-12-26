import {
  T,
  scene,
  rand,
  mesh,
  canvas,
  texture,
  Batch,
  pi,
  TAU,
  solid,
  sign,
  rect,
  post,
  data,
  roadZ,
  onRoad,
  mat,
  env,
  sunAt,
  cullable,
  rng,
} from './world'
export const sunlight = new T.DirectionalLight(0xffe1b4, 2.24),
  skyLight = new T.HemisphereLight(0xf6f9ff, 0xeadfce, 1.58)
export function sky(shadowSize = 2048) {
  scene.add(skyLight, sunlight, sunlight.target)
  sunlight.castShadow = true
  let sh = sunlight.shadow
  Object.assign(sh.camera, {
    left: -91,
    right: 91,
    top: 91,
    bottom: -91,
    near: 1,
    far: 395,
  })
  sh.camera.updateProjectionMatrix()
  sh.mapSize.set(shadowSize, shadowSize)
  sh.normalBias = 0.07
  sh.bias = -0.00021
  sh.radius = 1
  let dome = new T.Mesh(
    new T.SphereGeometry(560, 48, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { high: env.high, mid: env.mid, low: env.low, sun: env.sun, at: { value: sunAt.clone().normalize() } },
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir; uniform vec3 high,mid,low,sun,at;void main(){
 vec3 d=normalize(dir);float y=d.y;
 vec3 c=mix(mix(low,mid,smoothstep(.0,.26,y)),high,smoothstep(.16,.78,y));
 // Warm glow round the sun, cooler sky opposite it
 float s=dot(d,at);c=mix(c,mix(mid,high,.45),.34*smoothstep(.1,-.9,s)*(1.-smoothstep(0.,.5,y)));
 c=mix(c,low,.75*pow(max(s,0.),7.));c=mix(c,sun,.8*pow(max(s,0.),90.));
 c=mix(c,vec3(1.,.97,.84),smoothstep(.99885,.99905,s)*smoothstep(.65,.95,sun.r)); // no disc behind rain clouds
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  dome.renderOrder = 2 // after everything solid, so hidden sky costs nothing
  scene.add(dome)
  scene.fog = new T.FogExp2('#d6ecff', 0.0042)
  let cloud = new T.Group(),
    puff = rng(29)
  scene.add(cloud)
  for (let i = 0; i < 17; i++) {
    let c = canvas(512, 192),
      a = i * 2.4
    // Soft puffs on a flat base, then sunset colour from below and cool shade on top
    for (let j = 0; j < 60; j++) {
      let x = 256 + (puff() + puff() + puff() - 1.5) * 165,
        r = (30 + puff() * 38) * (1 - Math.min(0.6, Math.abs(x - 256) / 330)),
        y = 150 - r * (0.75 + puff() * 0.6),
        g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, '#ffffffc0')
      g.addColorStop(0.55, '#ffffff66')
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    c.globalCompositeOperation = 'source-atop'
    let glow = c.createLinearGradient(0, 40, 0, 165)
    glow.addColorStop(0, '#b98fc0')
    glow.addColorStop(0.45, '#f3a7a6')
    glow.addColorStop(1, '#ffd9a0')
    c.fillStyle = glow
    c.fillRect(0, 0, 512, 192)
    let o = new T.Sprite(
      new T.SpriteMaterial({
        map: texture(c),
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
        fog: false,
      }),
    )
    for (let j = 0; j < 42; j++) rand() // keeps the rest of the city's random choices where they were
    let y = 24 + rand() * 188
    if (y > 45 && y < 150) y += 105 // leaves a clear band for the sun
    o.position.set(Math.sin(a) * 310, y, Math.cos(a) * 310)
    o.scale.set(132, 49, 1).multiplyScalar(0.55 + rand())
    cloud.add(o)
  }
  return { dome, cloud }
}
const ico = new T.IcosahedronGeometry(1, 0)
// Full trees close by, light ones further out. Call when the viewer has moved a few metres.
let forests = []
export function sortTrees(x, z, near = 42, far = 400) {
  for (let f of forests) {
    let a = 0,
      b = 0
    for (let t of f.list) {
      let d = Math.hypot(t.x - x, t.z - z)
      if (d < near) f.near.setMatrixAt(a++, t.m)
      else if (d < far) f.far.setMatrixAt(b++, t.m)
    }
    f.near.count = a
    f.far.count = b
    f.near.instanceMatrix.needsUpdate = f.far.instanceMatrix.needsUpdate = true
  }
}
export function scenery() {
  let trees = [],
    b = new Batch()
  function tree(x, z, h) {
    if (solid(x, z) || Math.abs(roadZ(x) - z) < 4.8) return
    let color = [
      '#7aad44',
      '#539947',
      '#579845',
      '#7eb047',
      '#94bb3e',
      '#669e42',
      '#bccc54',
      '#eb9558',
    ][~~(rand() * 8)]
    let parts = new Batch(),
      far = new Batch()
    far.cyl('#794838', 0, 0.29, 0, 0.029, 0.58, 0.016, 5)
    for (let i = 0; i < 8; i++) {
      let a = i * 2.4,
        s = i < 5 ? 0.17 : 0.09,
        y = i < 5 ? 0.62 + 0.03 * i : 0.85
      far.add(ico, new T.Color(color).multiplyScalar(0.44 + y * 0.72), Math.sin(a) * s, y, Math.cos(a) * s, 0.2, 0.17, 0.2, i, a)
    }
    parts.cyl('#794838', 0, 0.29, 0, 0.029, 0.58, 0.016, 7)
    for (let j of [-1, 1])
      parts.box(
        '#764435',
        j * 0.061,
        0.414,
        0,
        0.018,
        0.28,
        0.025,
        0,
        0,
        -j * 0.58,
      )
    // Clustered leaf masses on a lopsided crown: dark inside and below, bright on top
    for (let i = 0; i < 30; i++) {
      let a = i * 2.4 + rand() * 0.5,
        q = (i + 0.5) / 30,
        y = 0.49 + q * 0.42 + rand() * 0.05,
        r = 0.29 * Math.sqrt(Math.max(0.04, 1 - (2 * q - 0.86) ** 2)) * (0.72 + rand() * 0.42)
      parts.orb(
        new T.Color(color).multiplyScalar(0.42 + y * 0.72 + rand() * 0.22),
        Math.sin(a) * r,
        y,
        Math.cos(a) * r,
        0.1 + rand() * 0.055,
        0.085 + rand() * 0.05,
        0.1 + rand() * 0.055,
        rand(),
        a,
        0,
      )
    }
    trees.push([parts, far])
  }
  // Reuse leafy crowns across the campus
  let list = data.trees.concat([
    [0.8, 41],
    [-51, 41],
    [-56, 14],
    [-63, 13],
    [47, 12],
    [59, 11],
    [-51, 29],
    [69, 25],
    [-95, 33],
    [-129, 38],
    [161, 31],
    [-27, -48],
    [34, -39],
    [20, -26],
  ])
  for (let x = -560; x < 690; x += 10 + rand() * 12)
    if (Math.abs(x) > 75) list.push([x, roadZ(x) + (rand() < 0.5 ? 9.4 : -9.4)])
  for (let i = 0; i < 9; i++) tree(0, 40, 9)
  // Keep the main doors and photo views clear
  let doors = [
    [-196, 42, 11],
    [-162, 30, 10],
    [-246, 36, 9],
    [277, 22, 9],
    [-100, -69, 14],
    [84, 10, 16],
    [74, 24, 11],
    // Title screen cameras
    [-27, 61, 13],
    [-14, 44, 11],
    [64, 32, 9],
    [229, -65, 11],
    [246, -52, 10],
    [-220, 23, 9],
    [-208, 40, 10],
    [-62, -107, 9],
    [-56, -122, 10],
    [-52, -138, 10],
    [-90, -126, 9],
    [-2, -28, 8],
    [8, -42, 10],
    [31, -44, 8],
  ]
  let entries = list.filter(
    ([x, z]) =>
      doors.every(([a, b, r]) => Math.hypot(x - a, z - b) > r) &&
      Math.hypot(x + 25, z - 60) > 9 &&
      Math.hypot(x + 9, z - 59) > 7 &&
      !solid(x, z) &&
      !onRoad(x, z, 0.9) &&
      !(x > -33 && x < 15 && z > 23 && z < 41),
  )
  trees.forEach(([parts, far], k) => {
    let list = entries
      .filter((v, i) => i % trees.length == k)
      .map(([x, z]) => {
        let h = 6 + rand() * 5.4
        if (z == 41) h = 13
        if (Math.abs(x) < 50 && z < 0) h *= 0.78
        let m = new T.Matrix4().makeRotationY(rand() * 6)
        m.scale(new T.Vector3(h, h, h))
        m.setPosition(x, 0, z)
        return { x, z, m }
      })
    let make = (b) => {
      let o = new T.InstancedMesh(b.finish(new T.Group()).geometry, mat, list.length)
      o.frustumCulled = false
      o.castShadow = o.receiveShadow = true
      scene.add(o)
      return o
    }
    forests.push({ list, near: make(parts), far: make(far) })
  })
  for (let [x, z] of entries) post(x, z)
  let charcoal = '#32405b'
  let pools = []
  function lamp(x, z, flag) {
    pools.push([x, z])
    b.cyl(charcoal, x, 3.45, z, 0.096, 6.9, 0.064)
    b.cyl(charcoal, x, 0.48, z, 0.19, 0.96, 0.15)
    b.box(charcoal, x, 6.96, z, 0.2, 0.15, 1.15)
    b.box('#fffbe0', x, 6.88, z, 0.19, 0.1, 1)
    if (flag) {
      b.box(charcoal, x + 0.69, 6.48, z, 1.62, 0.082, 0.085)
      b.box('#572290', x + 0.76, 4.97, z, 1.27, 2.94, 0.068)
      b.box('#ffc746', x + 0.76, 3.55, z, 1.27, 0.1, 0.092)
      for (let s of [1, -1]) {
        sign(
          'M',
          x + 0.76,
          5.51,
          z + s * 0.04,
          1.17,
          1.24,
          '#572290',
          '#fff',
          s < 0 ? pi : 0,
          scene,
          'bold 126px Georgia',
        )
        sign(
          '1824',
          x + 0.76,
          4.72,
          z + s * 0.04,
          1,
          0.48,
          '#572290',
          '#ffd94c',
          s < 0 ? pi : 0,
          scene,
          'bold 93px Georgia',
        )
      }
    }
  }
  for (let x = -545; x < 690; x += 24) {
    let far = roadZ(x + 10) + 6
    if (!onRoad(x, roadZ(x) - 6.2, 0.6)) lamp(x, roadZ(x) - 6.2, Math.abs(x) < 215)
    if (x % 2 && !onRoad(x + 10, far, 0.6)) lamp(x + 10, far, false)
  }
  // Pools of lamplight on the pavement, in one draw call
  {
    let c = canvas(128),
      g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffd08aa8')
    g.addColorStop(0.45, '#ffb65c4d')
    g.addColorStop(1, '#ffb65c00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    let o = new T.InstancedMesh(
      new T.PlaneGeometry(11, 11).rotateX(-pi / 2),
      new T.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0.55 }),
      pools.length,
    )
    pools.forEach(([x, z], i) => o.setMatrixAt(i, new T.Matrix4().setPosition(x, 0.045, z)))
    o.frustumCulled = false
    scene.add(o)
  }
  for (let [x, z] of data.benches.concat([
    [-14, -29],
    [21, -32],
    [31, 29],
    [-30, 29],
    [54, 39],
    [-42, 53],
    [-10, 57],
    [-12, 12],
    [28, 11],
  ])) {
    if (solid(x, z)) continue
    for (let i = 0; i < 3; i++) {
      b.box('#ae5d37', x, 0.5, z + i * 0.19, 2.6, 0.095, 0.17)
      b.box('#c47846', x, 0.69 + i * 0.17, z - 0.07, 2.6, 0.15, 0.076)
    }
    for (let u of [-1, 1]) {
      b.box(charcoal, x + u, 0.27, z + 0.16, 0.12, 0.54, 0.53)
      b.box(charcoal, x + u, 0.67, z - 0.14, 0.14, 0.82, 0.12)
    }
  }
  for (let [x, z, w] of [
    [-3, 41, 14],
    [-38, 36, 19],
    [34, 34, 20],
    [11, 55, 16],
    [-27, 56, 12],
    [22, -36, 12],
    [-103, 8, 5],
    [106, 33.5, 6],
    [67, 34, 8],
    [-12, -17, 7],
  ]) {
    for (let i = 0; i < w; i++) {
      b.orb(
        i % 3 ? '#609337' : '#7da037',
        x + i - w / 2,
        0.45,
        z,
        0.94,
        0.48 + rand() * 0.48,
        0.98,
        0,
        rand(),
        0,
      )
      for (let j = 0; j < 3; j++)
        b.orb(
          ['#fff6df', '#ff8f90', '#eeb0ff'][j],
          x + i - w / 2 + rand() * 0.6,
          1 + rand() * 0.24,
          z + 0.38,
          0.119,
          0.13,
          0.115,
        )
    }
  }
  b.finish()
  let bus = new T.Group()
  scene.add(bus)
  b = new Batch()
  b.box('#ffc827', 0, 2.27, 0, 10.7, 4.05, 2.55)
  for (let y of [1.64, 3.48]) {
    b.box('#273656', 0, y, 0, 10.8, 1.34, 2.63)
    for (let i = -4; i <= 4; i++)
      for (let s of [-1, 1])
        b.box('#53718d', i * 1.12, y, s * 1.32, 1.02, 1.12, 0.03)
  }
  for (let x of [-3.5, 3.6])
    for (let s of [-1, 1]) {
      b.orb('#242739', x, 0.54, s * 1.22, 0.61, 0.61, 0.24)
      b.orb('#cccddd', x, 0.54, s * 1.4, 0.32, 0.32, 0.1)
    }
  for (let s of [-1, 1]) {
    b.box('#30304b', 3.27, 1.22, s * 1.325, 1.37, 1.95, 0.093)
    b.box('#525674', 3.27, 1.22, s * 1.389, 0.035, 1.95, 0.04)
    b.box('#ffecab', 5.38, 0.62, s * 0.88, 0.13, 0.24, 0.47)
    b.box('#29273e', 5.38, 0.33, 0, 0.11, 0.18, 2.52)
  }
  b.finish(bus).castShadow = false
  sign(
    '42   Piccadilly',
    5.42,
    2.85,
    0,
    2.45,
    0.5,
    '#222135',
    '#ffca37',
    pi / 2,
    bus,
  )
  return [0, 1, 2, 3, 4, 5].map((i) => (i ? scene.add(bus.clone()) && scene.children.at(-1) : bus))
}
export function bee() {
  let b = new Batch()
  for (let i = -2; i <= 2; i++)
    b.cyl(
      i % 2 ? '#372442' : '#ffb616',
      0,
      i * 0.155,
      0,
      0.41 - i * i * 0.03,
      0.157,
      0.41 - i * i * 0.03,
      12,
    )
  for (let i of [-1, 1]) {
    b.orb('#fff9e1', i * 0.4, 0.21, -0.09, 0.31, 0.41, 0.1, 0, 0, -i * 0.58)
    b.orb('#382845', i * 0.13, 0.27, 0.324, 0.053, 0.067, 0.045)
    b.orb('#ffca20', 0, i * 0.38, 0, 0.27, 0.095, 0.27)
  }
  let token = b.finish()
  token.castShadow = false
  return token
}
export const colors = [
    '#743fbd',
    '#ef784c',
    '#3f8db7',
    '#229376',
    '#ffc842',
    '#ed7397',
  ],
  skins = ['#ffdaa5', '#edac76', '#c78351', '#965435', '#623425'],
  hair = ['#402938', '#251e32', '#934d32', '#e9af55', '#974370']
export function person(style, extra = true) {
  let root = new T.Group(),
    torso = new T.Group(),
    arms = [],
    legs = []
  scene.add(root)
  root.add(torso)
  let b = new Batch(),
    skin = skins[style[1]],
    top = colors[style[0]],
    h = hair[style[2]],
    navy = '#27314f'

  // Stepped silhouette, two-tone fringe and embroidered bee backpack.
  const box = (...args) => b.box(...args)
  box(top, 0, 1.02, 0, 0.55, 0.61, 0.45)
  box(top, 0, 1.25, 0, 0.61, 0.19, 0.5)
  box(new T.Color(top).multiplyScalar(0.73), 0, 0.75, 0, 0.56, 0.084, 0.46)
  box(skin, 0, 1.63, 0, 0.609, 0.535, 0.536)
  box(skin, 0, 1.379, 0, 0.456, 0.092, 0.473)
  box(h, 0, 1.928, -0.023, 0.681, 0.193, 0.664)
  box(h, 0, 2.032, -0.023, 0.527, 0.073, 0.51)
  box(h, 0, 1.691, -0.245, 0.654, 0.384, 0.19)
  let hi = new T.Color(h).multiplyScalar(1.68)
  for (let s of [-1, 1]) {
    box(h, 0.283 * s, 1.772, -0.013, 0.112, 0.28, 0.54)
    box(hi, 0.284 * s, 1.755, -0.341, 0.078, 0.124, 0.01)
    box(skin, s * 0.319, 1.552, -0.001, 0.071, 0.126, 0.125)
    box('#311c39', s * 0.135, 1.594, 0.273, 0.057, 0.093, 0.018)
    box('#fffbe5', s * 0.134, 1.617, 0.284, 0.027, 0.027, 0.01)
    box('#df856b', s * 0.221, 1.519, 0.272, 0.084, 0.046, 0.014)
    box('#fff2cc', s * 0.078, 1.181, 0.262, 0.025, 0.169, 0.022)
    box('#492a51', s * 0.194, 1.098, 0.241, 0.063, 0.452, 0.055)
    box(top, s * 0.314, 1.244, 0, 0.151, 0.139, 0.237)
  }
  box(navy, 0, 1.486, 0.273, 0.093, 0.021, 0.02)
  for (let i = -2; i <= 2; i++) {
    box(
      h,
      i * 0.109,
      1.819,
      0.273,
      0.112,
      [0.192, 0.139, 0.07, 0.165, 0.194][i + 2],
      0.081,
    )
    box(
      i % 2 ? h : hi,
      i * 0.103,
      1.86,
      -0.355,
      0.103,
      i % 2 ? 0.12 : 0.063,
      0.012,
    )
  }
  if (style[3] == 1) {
    box(h, 0, 1.488, -0.236, 0.64, 0.32, 0.238)
    box(h, 0, 2.117, -0.198, 0.327, 0.222, 0.342)
    box(top, 0, 2.044, -0.202, 0.359, 0.07, 0.351)
    box(h, 0, 2.24, -0.19, 0.217, 0.086, 0.238)
  }
  if (style[3] == 2) {
    box(top, 0, 1.987, -0.03, 0.717, 0.185, 0.684)
    box(top, 0, 2.089, -0.03, 0.588, 0.076, 0.558)
    box(top, 0, 1.916, 0.39, 0.675, 0.068, 0.292)
    box('#fff7df', 0, 2.004, 0.315, 0.136, 0.093, 0.017)
    box('#ffbf32', 0, 2.15, -0.013, 0.081, 0.04, 0.082)
  }
  if (style[3] == 3) {
    // Mortarboard, tassel and gown
    let gown = '#231b30'
    box(gown, 0, 1.96, -0.02, 0.69, 0.17, 0.67)
    box(gown, 0, 2.08, 0, 0.98, 0.05, 0.98)
    box('#ffc746', 0.4, 1.95, 0.4, 0.05, 0.28, 0.05)
    box('#ffc746', 0.2, 2.115, 0.2, 0.5, 0.02, 0.04, 0, -pi / 4)
    for (let s of [-1, 1]) {
      box(gown, s * 0.23, 0.92, 0.02, 0.2, 0.92, 0.56)
      box('#6b2c91', s * 0.13, 1.1, 0.29, 0.06, 0.5, 0.03)
    }
    box(gown, 0, 0.86, -0.24, 0.62, 1.02, 0.14)
  }
  if (extra) {
    box(top, 0, 1.263, -0.202, 0.578, 0.17, 0.229)
    box('#482758', 0, 1.028, -0.314, 0.494, 0.558, 0.248)
    box('#ffac30', 0, 1.04, -0.341, 0.446, 0.487, 0.245)
    box('#e5792a', 0, 0.912, -0.466, 0.36, 0.151, 0.04)
    box('#ffcf42', 0, 0.963, -0.49, 0.364, 0.047, 0.012)
    for (let s of [-1, 1])
      box('#fffbea', s * 0.066, 1.185, -0.473, 0.088, 0.078, 0.018)
    for (let i = -2; i <= 2; i++)
      box(
        i % 2 ? '#ffc533' : '#392449',
        i * 0.036,
        1.128,
        -0.475,
        0.036,
        Math.abs(i) == 2 ? 0.05 : 0.097,
        0.025,
      )
  }
  b.finish(torso).castShadow = false
  for (let s of [-1, 1]) {
    let arm = new T.Group(),
      leg = new T.Group()
    torso.add(arm, leg)
    arms.push(arm)
    legs.push(leg)
    arm.position.set(s * 0.313, 1.22, 0)
    leg.position.set(s * 0.137, 0.753, 0)
    b = new Batch()
    b.box(top, 0, -0.192, 0, 0.186, 0.459, 0.224)
    b.box(skin, 0, -0.477, 0.017, 0.16, 0.162, 0.178)
    b.finish(arm).castShadow = false
    b = new Batch()
    b.box(navy, 0, -0.294, 0, 0.22, 0.62, 0.222)
    b.box('#f8f2e6', 0, -0.642, 0.045, 0.214, 0.175, 0.348)
    b.box(navy, 0, -0.712, 0.044, 0.218, 0.04, 0.355)
    b.finish(leg).castShadow = false
  }
  let blob = mesh(
    new T.CircleGeometry(0.44, 16).rotateX(-pi / 2),
    new T.MeshBasicMaterial({
      color: 0x36223c,
      transparent: true,
      opacity: 0.26,
    }),
    root,
  )
  blob.castShadow = false
  blob.position.y = 0.022
  root.userData.blob = blob
  root.userData.pose = (t, rate, jump = 0) => {
    let a = Math.sin(t) * rate
    torso.position.y = 0.041 * Math.abs(Math.sin(t)) * rate + jump
    torso.rotation.x = 0.12 * rate
    torso.position.z = -0.09 * rate
    for (let i = 0; i < 2; i++) {
      let f = i ? -1 : 1
      arms[i].rotation.x = f * (jump ? 0.93 : a * 0.82)
      legs[i].rotation.x = -f * (jump ? 0.46 : a * 0.76)
    }
  }
  root.userData.look = style.join()
  // Seated on the bike: hands on the bars, feet turning the pedals
  root.userData.ride = (t) => {
    torso.rotation.x = 0.3
    torso.position.z = -0.24
    for (let i = 0; i < 2; i++) {
      arms[i].rotation.x = -1.15
      legs[i].rotation.x = -0.95 + 0.42 * Math.sin(t + i * pi)
    }
  }
  return root
}

// Hire bike in the city's cycle-scheme yellow. Local +z is forwards.
export function bicycle() {
  let root = new T.Group(),
    b = new Batch(),
    wheels = []
  scene.add(root)
  let bar = (c, y0, z0, y1, z1, t = 0.055, x = 0) =>
    b.box(c, x, (y0 + y1) / 2, (z0 + z1) / 2, t, Math.hypot(y1 - y0, z1 - z0), t, Math.atan2(z1 - z0, y1 - y0))
  let frame = '#ffc21f',
    dark = '#2b2a33'
  bar(frame, 0.37, -0.52, 0.42, 0, 0.05)
  bar(frame, 0.42, 0, 0.92, -0.22, 0.08)
  bar(frame, 0.42, 0, 0.88, 0.42, 0.1)
  bar(frame, 0.78, -0.18, 0.86, 0.42, 0.06)
  bar(frame, 0.37, -0.52, 0.8, -0.2, 0.05)
  bar(dark, 0.37, 0.56, 1.08, 0.38, 0.06)
  b.box(dark, 0, 0.95, -0.24, 0.17, 0.07, 0.3)
  b.box(dark, 0, 1.09, 0.36, 0.58, 0.045, 0.045)
  b.box('#6b2c91', 0, 0.9, 0.6, 0.38, 0.24, 0.26)
  for (let z of [-0.52, 0.56]) b.box(frame, 0, 0.71, z, 0.08, 0.03, 0.5)
  b.box('#fff5c5', 0, 0.98, 0.76, 0.09, 0.09, 0.04)
  b.box('#e23b3b', 0, 0.78, -0.8, 0.09, 0.07, 0.03)
  b.finish(root)
  for (let z of [-0.52, 0.56]) {
    let g = new T.Group(),
      w = new Batch()
    w.add(new T.TorusGeometry(0.33, 0.032, 6, 22), '#1d1c22', 0, 0, 0, 1, 1, 1, 0, pi / 2)
    for (let i = 0; i < 4; i++)
      w.box('#c9ccd2', 0, 0, 0, 0.012, 0.64, 0.012, (i * pi) / 4)
    w.finish(g)
    g.position.set(0, 0.36, z)
    root.add(g)
    wheels.push(g)
  }
  root.userData.spin = (d) => wheels.forEach((w) => (w.rotation.x = d / 0.36))
  return root
}
// Streaks tile every 12 m, so sliding the group down and wrapping looks endless.
export function rain() {
  let p = []
  for (let i = 0; i < 1500; i++) {
    let x = (rand() - 0.5) * 44,
      y = rand() * 12,
      z = (rand() - 0.5) * 44
    for (let k of [-12, 0, 12]) p.push(x, y + k, z, x + 0.05, y + k + 0.55, z)
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  let o = new T.LineSegments(
    g,
    new T.LineBasicMaterial({ color: '#e4edf5', transparent: true, opacity: 0.42, depthWrite: false }),
  )
  o.frustumCulled = false
  o.visible = false
  scene.add(o)
  return o
}

// Everyone strolling about, in a single draw call. Limbs swing in the vertex shader.
export function crowd(n) {
  let all = { p: [], n: [], c: [], l: [], i: [] },
    feet = new T.InstancedMesh(
      new T.CircleGeometry(0.4, 12).rotateX(-pi / 2),
      new T.MeshBasicMaterial({ color: 0x36223c, transparent: true, opacity: 0.26 }),
      n,
    )
  for (let k = 0; k < n; k++) {
    let o = person([k % 6, k % 5, (k * 3) % 5, k % 3], false)
    scene.remove(o)
    let torso = o.children[0]
    torso.traverse((q) => {
      if (!q.isMesh) return
      let limb = q.parent === torso ? 0 : 1,
        at = limb ? q.parent.position : { x: 0, y: 0, z: 0 },
        leg = limb && at.y < 1,
        // swing amount, signed as in person().pose
        f = !limb ? 0 : (at.x < 0 ? 1 : -1) * (leg ? -0.76 : 0.82),
        g = q.geometry.attributes,
        base = all.p.length / 3
      for (let i = 0; i < g.position.count; i++) {
        all.p.push(g.position.getX(i) + at.x, g.position.getY(i), g.position.getZ(i))
        all.n.push(g.normal.getX(i), g.normal.getY(i), g.normal.getZ(i))
        all.c.push(g.color.getX(i), g.color.getY(i), g.color.getZ(i))
        all.l.push(k, f, at.y)
      }
      for (let i of q.geometry.index.array) all.i.push(base + i)
    })
  }
  let g = new T.BufferGeometry()
  for (let [name, a, s] of [['position', all.p, 3], ['normal', all.n, 3], ['color', all.c, 3], ['limb', all.l, 3]])
    g.setAttribute(name, new T.Float32BufferAttribute(a, s))
  g.setIndex(all.i)
  let at = Array.from({ length: n }, () => new T.Vector4()),
    size = new Float32Array(n),
    m = new T.MeshLambertMaterial({ vertexColors: true })
  m.onBeforeCompile = (s) => {
    s.uniforms.at = { value: at }
    s.uniforms.size = { value: size }
    s.vertexShader =
      `attribute vec3 limb;uniform vec4 at[${n}];uniform float size[${n}];
mat3 turn(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 tip(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
` +
      s.vertexShader
        .replace('#include <beginnormal_vertex>', 'int w=int(limb.x+.5);float sw=sin(at[w].w)*.56*limb.y;vec3 objectNormal=turn(at[w].z)*tip(sw)*normal;')
        .replace(
          '#include <begin_vertex>',
          'vec3 transformed=tip(sw)*position;transformed.y+=limb.z;transformed=tip(.067)*transformed;transformed.y+=.023*abs(sin(at[w].w));transformed.z-=.05;transformed=turn(at[w].z)*transformed*size[w]+vec3(at[w].x,0.,at[w].y);',
        )
  }
  let body = mesh(g, m)
  body.castShadow = false
  body.frustumCulled = feet.frustumCulled = false
  scene.add(feet)
  let mx = new T.Matrix4()
  return {
    set(i, x, z, turn, phase, scale) {
      at[i].set(x, z, turn, phase)
      size[i] = scale
      feet.setMatrixAt(i, mx.makeScale(scale, 1, scale).setPosition(x, 0.024, z))
      feet.instanceMatrix.needsUpdate = true
    },
  }
}
