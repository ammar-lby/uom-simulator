import {
  T,
  data,
  scene,
  buildings,
  ground,
  canvas,
  rand,
  pi,
  TAU,
  solid,
  collide,
  roadZ,
  env,
  sunAt,
  cull,
  reach,
  finishSigns,
} from './world'
import { landmarks } from './landmarks'
import { registry } from './buildings/index'
import {
  sunlight,
  skyLight,
  sky,
  scenery,
  bee,
  person,
  colors,
  skins,
  hair,
  bicycle,
  rain,
  crowd as makeCrowd,
  sortTrees,
} from './life'
import { quests } from './quests'
import { follow, busAt, relative, impact, BUS } from './motion'
import { inspector } from './inspect'
import { finisher } from './post'
const $ = (id) => document.getElementById(id),
  view = $('view'),
  show = (id, state) => ($(id).hidden = !state)
const fine = matchMedia('(pointer:fine)')
let pixels = 4,
  sensitivity = 1,
  lockMouse = true,
  firstPerson = false,
  zoom = 5.8
try {
  let prefs = JSON.parse(localStorage.mcrControls || '{}')
  pixels = prefs.v == 3 ? prefs.pixels : 4
  sensitivity = prefs.sensitivity ?? 1
  lockMouse = prefs.lockMouse ?? true
  zoom = prefs.zoom ?? 5.8
} catch {}
function savePrefs() {
  try {
    localStorage.mcrControls = JSON.stringify({
      v: 3,
      pixels,
      sensitivity,
      lockMouse,
      zoom,
    })
  } catch {}
}
// Name the graphics chip first: without one, the browser draws in software and needs a lighter setup
const gpu = (() => {
  let gl = document.createElement('canvas').getContext('webgl2'),
    e = gl?.getExtension('WEBGL_debug_renderer_info')
  let name = gl ? String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : ''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return name.replace(/^ANGLE \(/, '')
})()
const noGpu = /swiftshader|llvmpipe|basic render|software/i.test(gpu)
let renderer = new T.WebGLRenderer({
  canvas: view,
  antialias: false, // the finishing passes smooth edges themselves
  alpha: false,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.info.autoReset = false
// Software drawing skips the finishing passes
const fx = noGpu ? null : finisher(renderer)
function paint() {
  renderer.info.reset()
  if (fx) fx.render(scene, camera)
  else renderer.render(scene, camera)
}
let camera = new T.PerspectiveCamera(55, 1, 0.12, 640),
  clock = 0,
  aspect = 1,
  state = 'menu',
  wet = false
// Build the city in slices, handing back to the browser between them so the loading screen keeps moving
let lastPaint = 0
async function progress(pct, text) {
  $('load').style.setProperty('--p', pct + '%')
  $('loadPct').textContent = Math.round(pct) + '%'
  if (text) $('loadText').textContent = text
  if (performance.now() - lastPaint < 40) return
  await new Promise((go) => {
    requestAnimationFrame(() => setTimeout(go))
    setTimeout(go, 120) // background tabs get no animation frames
  })
  lastPaint = performance.now()
}
await progress(5, 'Laying out Oxford Road')
let { cloud, dome } = sky(noGpu ? 2048 : 4096)
await progress(8, 'Raising ' + data.b.length.toLocaleString('en-GB') + ' buildings')
buildings(registry.flatMap((r) => r.ids))
await progress(24, 'Building Whitworth Hall and the arch')
landmarks()
for (let [i, { build, name }] of registry.entries()) {
  await progress(28 + (46 * i) / registry.length, 'Building ' + name)
  build()
}
await progress(76, 'Painting the streets')
let base = ground()
await progress(86, 'Planting trees')
let buses = scenery()
await progress(92, 'Putting up the signs')
let style = [0, 1, 0, 0],
  found = new Set()
try {
  style = JSON.parse(localStorage.mcrLook || 'null') || style
  found = new Set(JSON.parse(localStorage.mcrBees || '[]'))
} catch {}
let actor = person(style),
  pos = new T.Vector3(0, 0, 29),
  yaw = 0,
  pitch = 0.065,
  speed = 0,
  vy = 0,
  jump = 0,
  phase = 0,
  dist = 5.8,
  face = pi
let crowd = Array.from({ length: 24 }, (_, i) => ({
  s: 0.76 + rand() * 0.16,
  offset: i < 16 ? i * 24 - 155 : i * 6,
  dir: i % 2 ? 1 : -1,
  rate: 1 + rand() * 0.54,
}))
const people = makeCrowd(24)
let stops = [
  ['Whitworth Arch', 0, -4, 0, 28, 0],
  ['Old Quadrangle', 11, -35, 7, -22, -0.2985],
  ['Manchester Museum', 79, 8, 68, 25.5, -0.62],
  ['University Place', 116, 29, 98, 28, -1.6263],
  ['Brunswick Park', 44, 59, 27, 57, -1.688],
  ['Kilburn Building', 186, 32, 166, 29, -1.72],
  ['Students’ Union', -180, 23, -161, 22, 1.6234],
  ['Main Library', -46, -147, -46, -130, 0],
]
// Extra destinations do not change the original eight-bee save format.
const destinations = stops.concat([
  ['Alan Gilbert Learning Commons', -90, 16, -88, 32, 0.124],
  ['Holy Name Church', -194, 49, -190, 38, Math.PI - 0.02],
  ['Manchester Academy', -268, 27, -267, 43, 0.06],
  ['Alan Turing Building', 179, 214, 180, 190, Math.PI],
  ['Alliance Manchester Business School', 297, -152, 284, -173, -2.54],
  ['Samuel Alexander Building', -115, -69, -92, -66, 1.45],
  ['National Graphene Institute', 303, 148, 338, 132, 0.95 + Math.PI / 2],
  ['Nancy Rothwell Building', 450, 148, 402, 138, 0.9 + Math.PI],
  ['Contact', -293, -26, -307, -13, -0.8],
  ['Royal Northern College of Music', 380, 15, 341, 36, -0.93],
  ['University Green shops', 257, -46, 238, -62, -2.27],
])
let tokens = stops.map(([name, x, z], i) => {
  let o = bee()
  o.scale.setScalar(1.22)
  o.position.set(x, 1.45, z)
  o.visible = false
  return o
})
let bike = bicycle(),
  drops = rain(),
  riding = false,
  travelled = 0
bike.visible = false
let lightAt = new T.Vector3(999, 0, 999)
function shadow(x, z) {
  if (Math.hypot(x - lightAt.x, z - lightAt.z) < 38) return
  lightAt.set(x, 0, z)
  sunlight.target.position.copy(lightAt)
  sunlight.position
    .copy(lightAt)
    .add(sunAt)
  renderer.shadowMap.needsUpdate = true
}
// Auto starts at the screen's own resolution and moves between these pixel counts to keep the frame rate up
const auto = { px: fine.matches ? 5e6 : 1.8e6, max: fine.matches ? 5e6 : 2.6e6, min: 3.2e5, slow: 0, fast: 0, hold: 0, n: 0, sum: 0, fps: 60, tier: 0, before: 0, wasted: 0, done: false, stalled: false, rises: 0, cost: Infinity, capped: 0 }
function resize() {
  aspect = innerWidth / innerHeight
  camera.aspect = aspect
  let w = innerWidth,
    h = innerHeight,
    dpr = devicePixelRatio,
    scale
  if (pixels >= 3) scale = Math.min(dpr, Math.sqrt((pixels == 3 ? 8.3e6 : auto.px) / (w * h)))
  else scale = Math.min(dpr, [216, 344, 640][pixels] / Math.min(h, w), 1280 / Math.max(w, h))
  view.style.imageRendering = pixels >= 3 ? 'auto' : 'pixelated'
  renderer.setPixelRatio(1)
  renderer.setSize(Math.round(w * scale), Math.round(h * scale), false)
  fx?.resize(view.width, view.height)
  if (fx && pixels != 4) fx.level = pixels == 3 ? 2 : 0
  camera.updateProjectionMatrix()
}
function setTier(n) {
  auto.tier = n
  reach.far = [430, 300, 210][n]
  reach.detail = [62, 40, 22][n]
  setRain(wet)
  lastCull.x = 1e9
}
// Time a few whole frames, waiting for the graphics chip. Battery savers cap browsers at 30 frames a second,
// and frames that arrive slowly but draw quickly must not cost any sharpness.
const pixel = new Uint8Array(4)
function weigh(start) {
  if (pixels != 4 || auto.n < 30 || auto.sum / auto.n < 19.5) return
  let gl = renderer.getContext()
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
  auto.cost = Math.min(auto.cost, performance.now() - start)
}
function pace(ms) {
  // Browsers slow down pages in the background, which says nothing about the graphics chip
  if (document.hidden || !document.hasFocus()) {
    auto.n = auto.sum = 0
    return
  }
  // One long frame is a tab switch or a hiccup. Several in a row are a slow machine.
  let stalled = auto.stalled
  auto.stalled = ms > 250
  if (auto.stalled && !stalled) return
  auto.sum += Math.min(ms, 400)
  if (++auto.n < 40 && auto.sum < 1500) return
  let avg = auto.sum / auto.n,
    cost = auto.cost
  auto.n = auto.sum = 0
  auto.cost = Infinity
  auto.fps = 1000 / avg
  if (pixels != 4) return
  // About 30 a second although drawing is quick: the browser is holding back, which is what battery savers do
  auto.capped = avg > 28 && avg < 40 && cost < avg * 0.8 ? auto.capped + 1 : 0
  if (auto.capped > 2 && state == 'play' && !auto.told && $('toast').hidden) {
    auto.told = true
    toast('Your browser is limiting the game to 30 fps. Plug in or turn off battery saver for smoother play.')
  }
  auto.hold--
  if (avg > 19.5 && cost > avg * 0.8) {
    auto.fast = 0
    if (auto.done) return
    // Give up effects before sharpness
    if (fx?.level) {
      fx.level = avg > 32 ? 0 : fx.level - 1
      return
    }
    // Fewer pixels only help when the graphics chip is the limit, so check that the last cut worked
    if (auto.before && avg > auto.before * 0.94) auto.wasted++
    auto.before = 0
    if (auto.px > auto.min && auto.wasted < 2) {
      auto.before = avg
      auto.px = Math.max(auto.min, Math.min(auto.px, view.width * view.height) * (avg > 32 ? 0.6 : 0.8))
      auto.hold = 25
      resize()
    } else if (auto.tier < 2) {
      if (auto.wasted > 1) auto.px = Math.max(auto.px, 7e5), resize()
      setTier(auto.tier + 1)
    } else auto.done = true
  } else if ((avg < 17.4 || cost < avg * 0.55) && auto.hold < 0 && ++auto.fast > 3) {
    // Room to spare: sharpen the picture, then bring the distance back, a limited number of times
    auto.fast = 0
    if (auto.px < auto.max && auto.px < innerWidth * innerHeight * devicePixelRatio ** 2) {
      auto.px = Math.min(auto.max, auto.px * 1.2)
      resize()
    } else if (auto.tier && auto.rises++ < 3) {
      auto.wasted = 0
      auto.done = false
      setTier(auto.tier - 1)
    } else if (fx && fx.level < 2 && auto.rises++ < 3) {
      auto.done = false
      fx.level++
    }
  }
}
// Distance switching runs only after the viewer has moved a few metres
const lastCull = { x: 1e9, z: 0 }
function survey(x, z) {
  if (Math.hypot(x - lastCull.x, z - lastCull.z) < 7) return
  lastCull.x = x
  lastCull.z = z
  cull(x, z)
  sortTrees(x, z, [42, 26, 14][auto.tier], reach.far)
}
resize()
addEventListener('resize', resize)
// The camera trails the player and the mouse slightly, which hides uneven frames and hard stops
let step = 1 / 60
const eye = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, side: 1, fov: 62 }
function ease(dt) {
  step = dt
  let k = (rate) => follow(rate, dt),
    dx = pos.x - eye.x,
    dz = pos.z - eye.z
  if (still || dx * dx + dz * dz > 60) {
    Object.assign(eye, { x: pos.x, z: pos.z, y: jump, yaw, pitch })
    return
  }
  let turn = Math.atan2(Math.sin(yaw - eye.yaw), Math.cos(yaw - eye.yaw)),
    trail = k(firstPerson ? 60 : riding ? 13 : 16)
  eye.x += dx * trail
  eye.z += dz * trail
  eye.y += (jump - eye.y) * k(18)
  eye.yaw += turn * k(34)
  eye.pitch += (pitch - eye.pitch) * k(34)
}
const still = matchMedia('(prefers-reduced-motion:reduce)').matches
let reel = 0
const shots = [
  { name: 'Whitworth Hall', from: [-34, 5, 60], to: [-20, 9, 62], look: [3, 16, 0], view: 54 },
  { name: 'Manchester Museum', from: [64, 3, 32], to: [74, 5, 34], look: [87, 11, 2], view: 58 },
  { name: 'University Green', from: [226, 3, -76], to: [230, 6, -54], look: [262, 8, -38], view: 56 },
  { name: 'Main Library', from: [-66, 3, -104], to: [-58, 6, -110], look: [-50, 11, -156], view: 60 },
  { name: 'John Owens Building', from: [-6, 3, -26], to: [2, 5, -30], look: [16, 11, -58], view: 60 },
  { name: 'Holy Name Church', from: [-226, 3, 26], to: [-214, 6, 20], look: [-196, 25, 62], view: 64 },
]
let offset = [0, 0]
// Slide the picture by a share of its size. The full size must have the window's own shape, or three.js squashes it.
const shiftView = (x, y) => camera.setViewOffset(aspect, 1, x * aspect, y, aspect, 1)
function display() {
  let fov = 55
  if (state != 'play') bike.visible = false
  if (state == 'menu') {
    actor.visible = false
    // Slow cuts between landmarks, dipping to dark at each change
    let n = still ? 0 : Math.floor(reel / 10) % shots.length,
      k = still ? 0.5 : (reel % 10) / 10,
      { name, from, to, look: at, view: f } = shots[n],
      edge = still || reel < 1 ? 1 : Math.min(1, k / 0.06, (1 - k) / 0.06)
    $('veil').style.opacity = (1 - edge).toFixed(2)
    if ($('shot').textContent !== name) $('shot').textContent = name
    camera.position.set(...from.map((v, i) => v + (to[i] - v) * k))
    camera.lookAt(...at)
    fov = aspect > 1 ? f : f + 16
    shadow((from[0] + at[0]) / 2, (from[2] + at[2]) / 2)
  } else if (state == 'custom') {
    actor.visible = true
    actor.position.set(0, 0, 29)
    actor.rotation.y = -0.23 + Math.sin(clock) * 0.19
    actor.userData.pose(clock, 0.04)
    // Stand in the larger space beside or above the panel, whatever the window's shape
    let box = $('custom').firstElementChild.getBoundingClientRect(),
      back = (w, h) => Math.max(2.6 / (0.88 * h), 1.9 / (0.9 * w * aspect)) / 2 / Math.tan((23 * pi) / 180),
      right = box.right / innerWidth,
      top = box.top / innerHeight,
      beside = back(Math.max(0.01, 1 - right), 1),
      above = back(1, Math.max(0.01, top))
    offset = beside < above ? [-right / 2, 0] : [0, (1 - top) / 2]
    camera.position.set(0, 1.16, 29 + Math.min(beside, above))
    camera.lookAt(0, 1.16, 29)
    fov = 46
    shadow(0, 0)
  } else {
    actor.visible = !firstPerson && dist > 1.15
    actor.position.copy(pos)
    actor.rotation.y = face
    actor.userData.pose(phase, riding ? 0 : speed, jump)
    bike.visible = riding && !firstPerson && dist > 1.15
    if (riding) {
      bike.position.set(pos.x, jump, pos.z)
      bike.rotation.set(0, face, lean, 'YXZ')
      bike.userData.spin(travelled)
      actor.position.y = 0.3
      actor.rotation.set(0, face, lean, 'YXZ')
      actor.userData.ride(travelled * 1.1)
    } else actor.rotation.set(0, face, 0)
    actor.userData.blob.visible = !knock
    if (knock) {
      // Turn about the waist, limbs flailing in the air
      let a = knock.spin,
        mid = jump + 1 - 0.68 * Math.min(1, knock.t * 1.5)
      actor.userData.pose(jump > 0 ? knock.t * 17 : 0.9, jump > 0 ? 1.3 : 0.5)
      actor.rotation.set(-a, face, 0, 'YXZ')
      actor.position.set(pos.x + Math.sin(a) * Math.sin(face), mid - Math.cos(a), pos.z + Math.sin(a) * Math.cos(face))
      if (riding) {
        bike.position.set(pos.x - knock.out, jump * 0.5 + 0.12, pos.z)
        bike.rotation.set(0, face + a * 0.4, 1.45, 'YXZ')
      }
    }
    let h = 1.74 + eye.y * 0.62,
      co = Math.cos(eye.pitch),
      place = () =>
        camera.position.set(
          eye.x + Math.sin(eye.yaw) * dist * co,
          h + Math.sin(eye.pitch) * dist,
          eye.z + Math.cos(eye.yaw) * dist * co,
        )
    place()
    // The camera trails the player, so check where it really is as well
    while (dist > 0.5 && solid(camera.position.x, camera.position.z, camera.position.y)) {
      dist -= 0.2
      place()
    }
    if (firstPerson) {
      camera.position.set(eye.x, 1.69 + eye.y, eye.z)
      camera.rotation.set(-eye.pitch, eye.yaw, 0, 'YXZ')
    } else camera.lookAt(eye.x, h, eye.z)
    let wide = (aspect < 1 ? 79 : firstPerson ? 74 : 62) + Math.max(0, speed - 0.6) * 11
    eye.fov += (wide - eye.fov) * (1 - Math.exp(-step * 5.6))
    fov = eye.fov
    shadow(pos.x, pos.z)
  }
  camera.fov = fov
  camera.clearViewOffset()
  // Leave room for the menu: subject to the right on wide screens, above it on tall ones
  if (state == 'custom') shiftView(...offset)
  if (state == 'menu') shiftView(aspect > 1 ? -0.15 : 0, aspect > 1 ? 0 : 0.16)
  else if ($('veil').style.opacity != 0) $('veil').style.opacity = 0
  if (state != 'menu' && state != 'custom' && !firstPerson) {
    let frac = aspect < 1 ? 0.17 : 0.091

    let shift =
      Math.min(0.178, 2 * Math.tan((fov * pi) / 360) * aspect * frac) *
      Math.min(1, dist / 4)
    let sx = Math.cos(eye.yaw) * shift * dist,
      sz = -Math.sin(eye.yaw) * shift * dist,
      open = [1, 0.75, 0.5, 0.25, 0].find(
        (k) => !k || !solid(camera.position.x + sx * k, camera.position.z + sz * k, camera.position.y),
      )
    // Slide back over the shoulder once there is room, and never into a wall
    eye.side = Math.min(open, eye.side + (open - eye.side) * (1 - Math.exp(-step * 5)))
    sx *= eye.side
    sz *= eye.side
    camera.position.x += sx
    camera.position.z += sz
    camera.lookAt(eye.x + sx * 0.53, 1.74 + eye.y * 0.62, eye.z + sz * 0.53)
  }
  if (knock && !still && knock.t < 0.45) {
    let k = (0.45 - knock.t) * 0.3
    camera.position.x += Math.sin(clock * 91) * k
    camera.position.y += Math.sin(clock * 73) * k
  }
  camera.updateProjectionMatrix()
  cloud.position.copy(camera.position)
  cloud.rotation.y = clock * 0.003
  dome.position.copy(camera.position)
  if (drops.visible)
    drops.position.set(
      camera.position.x,
      camera.position.y - ((clock * 21) % 12),
      camera.position.z,
    )
  survey(camera.position.x, camera.position.z)
  for (let [i, { s, offset, dir, rate }] of crowd.entries()) {
    let x =
      i < 16
        ? camera.position.x -
          180 +
          ((((offset + dir * clock * rate - camera.position.x) % 360) + 720) %
            360)
        : 8 + Math.sin(clock * 0.044 + offset) * 24
    let z =
      i < 16
        ? roadZ(x) + (i % 4 < 2 ? -1 : 1) * (6.95 + (i % 3) * 0.43)
        : -18 - (i % 3) * 9.2
    let show = Math.hypot(x - camera.position.x, z - camera.position.z) < 105 && !solid(x, z) && (state != 'custom' || Math.hypot(x, z - 32) > 9)
    people.set(
      i,
      x,
      z,
      ((i < 16 ? dir : Math.sign(Math.cos(clock * 0.044 + offset))) * pi) / 2,
      clock * 3.2 * rate + i,
      show ? s : 0,
    )
  }
  for (let [i, bus] of buses.entries()) {
    let { x, z, dir, slope } = busAt(i, clock, roadZ),
      dx = camera.position.x - x,
      dz = camera.position.z - z - slope * dx
    bus.position.set(x, 0, z)
    bus.rotation.y = -Math.atan(slope) + (dir < 0 ? pi : 0)
    // Not drawn while the camera itself is inside one
    bus.visible = Math.hypot(dx, dz) < reach.far && !(Math.abs(dx) < 5.8 && Math.abs(dz) < 1.7 && camera.position.y < 4.6)
  }
  for (let [i, o] of tokens.entries()) {
    o.visible = state == 'play' && !found.has(i)
    o.rotation.y = clock * 1.95
    o.position.y = 1.68 + 0.22 * Math.sin(clock * 3 + i)
    o.rotation.z = 0.18 * Math.sin(clock * 3 + i)
  }
  paint()
}

let audio,
  muted = true
function tone(f, d = 0.15, delay = 0, vol = 0.065) {
  if (!audio || muted) return
  let t = audio.currentTime + delay,
    o = audio.createOscillator(),
    v = audio.createGain()
  o.frequency.value = f
  o.type = 'sine'
  o.connect(v)
  v.connect(audio.destination)
  v.gain.setValueAtTime(0.0001, t)
  v.gain.exponentialRampToValueAtTime(vol, t + 0.012)
  v.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.start(t)
  o.stop(t + d + 0.05)
}
let hiss
function rainSound() {
  if (!audio) return
  if (!hiss) {
    let n = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
      d = n.getChannelData(0),
      src = audio.createBufferSource(),
      f = audio.createBiquadFilter()
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    hiss = audio.createGain()
    src.buffer = n
    src.loop = true
    f.type = 'lowpass'
    f.frequency.value = 2600
    src.connect(f).connect(hiss).connect(audio.destination)
    src.start()
  }
  hiss.gain.value = !muted && wet ? 0.035 : 0
}
function soundIcon() {
  $('sound').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="' +
    (muted
      ? 'M16 10L21 15M21 10L16 15'
      : 'M16 9Q19 12 16 15M19 5Q25 12 19 19') +
    '"/></svg>'
  $('sound').title = muted ? 'Enable sound' : 'Mute sound'
}
soundIcon()
$('sound').onclick = () => {
  audio ??= new AudioContext()
  audio.resume()
  muted = !muted
  rainSound()
  soundIcon()
  tone(523)
  tone(784, 0.24, 0.08)
}
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    $('full').hidden = true
  }
}
if (!document.fullscreenEnabled) show('full', false)

let returning = 'play',
  velocity = new T.Vector2(),
  lean = 0,
  sprinting = false,
  jumped = false,
  zoomTarget = zoom
let keys = new Set(),
  joy = [0, 0],
  drag = null,
  running = false,
  timeout,
  lastStep = -1
function toast(msg) {
  clearTimeout(timeout)
  $('toast').textContent = msg
  show('toast', true)
  timeout = setTimeout(() => show('toast', false), 3500)
}
function score() {
  $('score').innerHTML =
    '<svg viewBox="0 0 32 28" style="height:26px;width:31px"><ellipse fill="white" cx="10" cy="10" rx="6" ry="8"/><ellipse fill="white" cx="22" cy="10" rx="6" ry="8"/><ellipse fill="#ffc629" cx="16" cy="17" rx="13" ry="9"/><path d="M10 10Q5 16 10 24M16 9Q11 17 16 25" stroke-width="3"/><circle cx="22" cy="16" r="1"/></svg>' +
    found.size +
    ' / 8'
  $('score').title = 'Bee trail'
}
score()
function resetInput() {
  keys.clear()
  velocity.set(0, 0)
  joy = [0, 0]
  drag = null
  running = false
  $('nub').style.transform = ''
  $('run').style.background = ''
}
function mode(s) {
  if (s === 'atlas' || s === 'board')
    returning = state === 'menu' ? 'menu' : state === 'pause' ? 'pause' : 'play'
  if (s !== 'play' && document.pointerLockElement === view)
    document.exitPointerLock()
  show('toast', false)

  resetInput()
  state = s
  for (let id of ['menu', 'custom', 'atlas', 'pause', 'board', 'card', 'result'])
    show(id, id == s)
  for (let id of ['shade', 'footer']) show(id, s == 'menu')
  show('top', s == 'menu' || s == 'play')
  show('pauseBtn', s == 'play')
  show('hud', s == 'play')
  if (s == 'play') {
    view.focus()
    drawMap()
    label()
  }
  if (s == 'atlas') atlas()
  if (s == 'custom') editor()
  if (s == 'board') quest.board()
  if (s == 'pause')
    $('perf').textContent =
      Math.round(auto.fps) + ' fps · ' + (auto.capped > 2 ? 'limited by your browser, often battery saver · ' : '') + renderer.domElement.width + ' × ' + renderer.domElement.height + ' · ' + gpu.slice(0, 60)
  tone(446, 0.11)
}
function dress(look) {
  scene.remove(actor)
  actor.traverse((o) => {
    if (o.geometry) o.geometry.dispose()
  })
  actor = person(look)
}
function ride(on = !riding) {
  if (on === riding || state !== 'play') return
  riding = on
  $('bike').style.background = on ? '#ffcf45' : 'white'
  tone(on ? 1180 : 880, 0.12)
  tone(on ? 1180 : 660, 0.16, 0.12)
}
function editor() {
  $('picks').replaceChildren()
  ;[
    colors,
    skins,
    hair,
    ['Short', 'Bun', 'Cap'].concat(quest.graduated ? ['Grad'] : []),
  ].forEach((list, k) => {
    let el = document.createElement('div')
    el.className = 'pick'
    el.textContent = ['Hoodie', 'Skin tone', 'Hair colour', 'Style'][k]
    let row = document.createElement('div')
    row.className = 'row'
    el.append(row)
    list.forEach((color, i) => {
      let btn = document.createElement('button')
      if (k < 3) btn.style.background = color
      else {
        btn.innerText = color
        btn.className = 'label'
      }
      btn.setAttribute('aria-label', el.firstChild.textContent + ' ' + (i + 1))
      btn.setAttribute('aria-pressed', style[k] === i)
      if (style[k] === i) btn.classList.add('selected')
      btn.onclick = () => {
        style[k] = i
        dress(style)
        editor()
        tone(560)
        try {
          localStorage.mcrLook = JSON.stringify(style)
        } catch {}
      }
      row.append(btn)
    })
    $('picks').append(el)
  })
}
function go(i) {
  quest.stop('Mission ended')
  let [name, x, z, u, v, a] = destinations[i]
  knock = null
  pos.set(u, 0, v)
  yaw = a
  face = pi + yaw
  pitch = i === 0 ? 0.056 : i >= 8 ? 0.012 : 0.14
  dist = zoom
  vy = jump = speed = 0
  mode('play')
  toast('Teleported to ' + name)
  tone(659, 0.17, 0.08)
  tone(988, 0.26, 0.15)
  view.animate([{ opacity: 0.22 }, { opacity: 1 }], {
    duration: 260,
    easing: 'ease-out',
  })
  capture()
}
$('play').onclick = () => {
  mode('play')
  capture()
  toast(
    noGpu
      ? 'Your browser is running without graphics acceleration. Turn it on in browser settings for smooth play.'
      :
    found.size == 8
      ? 'Bee trail complete! Explore freely.'
      : found.size || pos.z != 29
        ? 'Find the golden bees marked on your map.'
        : 'Find the eight bees. The first is under the arch.',
  )
}
$('edit').onclick = () => mode('custom')
$('done').onclick = () => mode('menu')
$('home').onclick = () => {
  quest.stop()
  mode('menu')
}
$('pauseBtn').onclick = () => mode('pause')
$('reset').onclick = () => go(0)
function resume() {
  mode('play')
  cursorMode = false
  capture()
}
function closeAtlas() {
  if (returning == 'play') resume()
  else mode(returning)
}
$('resume').onclick = resume
$('closeMap').onclick = closeAtlas
$('startTravel').onclick =
  $('warp').onclick =
  $('pauseTravel').onclick =
    () => mode('atlas')
$('score').onclick = $('mapBtn').onclick = () => mode('atlas')
// It is always sunset. Rain only comes with the umbrella mission.
function setRain(on) {
  wet = on
  env.high.value.set(on ? '#5d5a86' : '#5a63bd')
  env.mid.value.set(on ? '#a78296' : '#ee8f93')
  env.low.value.set(on ? '#e0a68e' : '#ffbf70')
  env.sun.value.set(on ? '#c98f78' : '#fff0b8')
  env.night.value = on ? 0.6 : 0.42
  scene.fog.color.set(on ? '#c79a92' : '#f7b78c')
  scene.fog.density = Math.max(on ? 0.0062 : 0, 1.8 / reach.far)
  skyLight.color.set(on ? '#d9b7c4' : '#ffc9c4')
  skyLight.groundColor.set(on ? '#8a7f9c' : '#a78fc0')
  skyLight.intensity = on ? 1.5 : 1.55
  sunlight.color.set('#ff9a50')
  sunlight.intensity = on ? 0.7 : 2.35
  drops.visible = on
  for (let o of cloud.children) o.material.color.set(on ? '#a58d9f' : '#ffffff')
  rainSound()
  lightAt.x = 999
}
setRain(false)
const chart = canvas(2048),
  orient = -2.067,
  scale = 2048 / 1600
chart.drawImage(base, 0, 0, 2048, 2048)
chart.translate(1024, 1024)
chart.scale(scale, scale)
for (let { r } of data.b) {
  chart.beginPath()
  for (let ring of r) {
    for (let p of ring) chart.lineTo(...p)
    chart.closePath()
  }
  chart.fillStyle = '#ad93c1'
  chart.fill('evenodd')
  chart.lineWidth = 0.89
  chart.strokeStyle = '#f9f0df'
  chart.stroke()
}
// The big map runs from the Academy up to the Nancy Rothwell Building
const zoomed = 1.08,
  middle = [82, 28]
const mark = (x, z) => [
  480 + zoomed * (-0.476 * (x - middle[0]) + 0.87944 * (z - middle[1])),
  480 + zoomed * (-0.87944 * (x - middle[0]) - 0.476 * (z - middle[1])),
]
const streets = [
  ['OXFORD ROAD', 210, 25, 1.075],
  ['OXFORD ROAD', -170, 34, 1.18],
  ['BOOTH ST WEST', 340, -88, -0.497],
  ['BOOTH ST EAST', 340, 120, -0.497],
  ['UPPER BROOK ST', 330, 268, 1.17],
]
function drawMap(big = false) {
  let c = $(big ? 'map' : 'mini').getContext('2d'),
    w = c.canvas.width,
    s = big ? zoomed : 2.52,
    ox = big ? middle[0] : pos.x,
    oz = big ? middle[1] : pos.z
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#e8decf'
  c.fillRect(0, 0, w, w)
  c.translate(w * 0.5, w * 0.5)
  c.rotate(orient)
  c.scale(s, s)
  c.translate(-ox, -oz)
  c.drawImage(chart.canvas, -800, -800, 1600, 1600)
  function dot(x, z, r, bg, line = '#fff') {
    c.beginPath()
    c.arc(x, z, r, 0, TAU)
    c.fillStyle = bg
    c.fill()
    c.lineWidth = 1.6
    c.strokeStyle = line
    c.stroke()
  }
  ;(big ? destinations : stops).forEach(([name, x, z], i) => {
    if (!big && found.has(i)) return
    if (!big) {
      let r = Math.hypot(x - ox, z - oz)
      if (r > 67) {
        x = ox + ((x - ox) * 67) / r
        z = oz + ((z - oz) * 67) / r
      }
    }
    dot(
      x,
      z,
      big ? 12.5 / zoomed : 4.5,
      big
        ? selected === i
          ? '#e07a11'
          : i >= 8
            ? '#58516e'
            : found.has(i)
              ? '#268458'
              : '#7036c7'
        : '#ffca29',
      big ? '#fff' : '#653c39',
    )
    if (big) {
      c.save()
      c.translate(x, z)
      c.rotate(-orient)
      c.scale(1 / zoomed, 1 / zoomed)
      c.fillStyle = 'white'
      c.font = '16px Body'
      c.textAlign = 'center'
      c.fillText(i + 1, 0, 5)
      c.restore()
    }
  })
  for (let [x, z] of quest.marks()) {
    if (!big) {
      let r = Math.hypot(x - ox, z - oz)
      if (r > 66) {
        x = ox + ((x - ox) * 66) / r
        z = oz + ((z - oz) * 66) / r
      }
    }
    dot(x, z, big ? 9 / zoomed : 6, '#e94c67')
  }
  c.translate(pos.x, pos.z)
  c.rotate(yaw)
  if (big) c.scale(1.7, 1.7)
  c.beginPath()
  c.moveTo(0, -10)
  c.lineTo(7, 7)
  c.lineTo(0, 4.7)
  c.lineTo(-7, 7)
  c.closePath()
  c.fillStyle = '#e94c67'
  c.fill()
  c.strokeStyle = '#fff'
  c.lineWidth = 1.6
  c.stroke()
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#38215c'
  c.font = '26px Body'
  c.textAlign = 'center'
  c.fillText('N', w / 2, 34)
  if (big) {
    for (let [name, x, z, a] of streets) {
      c.save()
      c.translate(...mark(x, z))
      c.rotate(a)
      c.font = '12px Body'
      c.fillStyle = '#fff'
      c.lineWidth = 3
      c.strokeStyle = '#4d4260'
      c.strokeText(name, 0, 4)
      c.fillText(name, 0, 4)
      c.restore()
    }
  }
}
let selected = -1
function atlas() {
  selected = -1
  drawMap(true)
  let list = $('places')
  list.innerHTML =
    '<p>Pick a destination or press 1–9. Green means you’ve collected the bee.</p>'
  for (let [i, stop] of destinations.entries()) {
    let btn = document.createElement('button')
    btn.innerHTML = '<b>' + (i + 1) + '</b>' + stop[0]
    btn.className = i >= 8 ? 'extra' : found.has(i) ? 'found' : ''
    btn.onfocus = btn.onpointerenter = () => {
      selected = i
      drawMap(true)
    }
    btn.onpointerleave = () => {
      selected = -1
      drawMap(true)
    }
    btn.onclick = () => go(i)
    list.append(btn)
  }
  if (found.size == 8) {
    let b = document.createElement('button')
    b.textContent = 'Play bee trail again'
    b.onclick = () => {
      found.clear()
      score()
      try {
        localStorage.mcrBees = '[]'
      } catch {}
      go(0)
    }
    list.append(b)
  }
}
$('map').onclick = (e) => {
  let r = $('map').getBoundingClientRect(),
    w = Math.min(r.width, r.height),
    x = ((e.clientX - r.x - r.width / 2) * 960) / w + 480,
    y = ((e.clientY - r.y - r.height / 2) * 960) / w + 480
  let d = 30,
    k = -1
  destinations.forEach(([, u, v], i) => {
    let [a, b] = mark(u, v),
      m = Math.hypot(a - x, b - y)
    if (m < d) {
      k = i
      d = m
    }
  })
  if (k >= 0) go(k)
}
function label() {
  let d = 33,
    name = Math.abs(pos.z - roadZ(pos.x)) < 16 ? 'Oxford Road' : 'Manchester'
  for (let [n, x, z] of destinations) {
    let m = Math.hypot(pos.x - x, pos.z - z)
    if (m < d) {
      d = m
      name = n
    }
  }
  if (pos.z > 15 && Math.abs(pos.x) < 20) name = 'Oxford Road'
  $('location').textContent = name
}
function leap() {
  if (jump < 0.001 && vy <= 0 && !knock) {
    vy = riding ? 4.3 : 5.9
    jumped = true
    tone(330, 0.17)
  }
}

function prefs() {
  $('styleBtn').textContent =
    'Detail · ' + ['Chunky', 'Classic', 'Fine', 'Sharp', 'Auto'][pixels]
  $('cameraBtn').textContent = firstPerson ? 'First person' : 'Third person'
  $('lockBtn').textContent = lockMouse ? 'Mouse look' : 'Drag to look'
  $('lockBtn').hidden = !fine.matches
  $('sens').value = Math.round(sensitivity * 100)
  $('sensVal').textContent = $('sens').value + '%'
  $('lookHint').textContent =
    document.pointerLockElement === view
      ? 'Mouse look · Tab for cursor'
      : lockMouse
        ? 'Click for mouse look'
        : 'Drag to look'
}
prefs()
function toggleView() {
  firstPerson = !firstPerson
  pitch = 0.06
  prefs()
}
$('styleBtn').onclick = () => {
  pixels = (pixels + 1) % 5
  prefs()
  savePrefs()
  resize()
  display()
}
$('cameraBtn').onclick = () => {
  toggleView()
  resume()
}
$('lockBtn').onclick = () => {
  lockMouse = !lockMouse
  savePrefs()
  prefs()
}
$('sens').oninput = () => {
  sensitivity = +$('sens').value / 100
  prefs()
  savePrefs()
}
function capture(again) {
  if (!again) {
    clearTimeout(asking)
    asks = 0
  }
  if (
    state !== 'play' ||
    !fine.matches ||
    !lockMouse ||
    document.pointerLockElement === view
  )
    return
  if (!view.requestPointerLock) {
    fallback()
    return
  }
  try {
    view.requestPointerLock()?.catch(fallback)
  } catch {
    fallback()
  }
}
// Browsers refuse to take the mouse back for about a second after Esc, so keep asking for a moment
let asks = 0,
  asking = 0
function fallback() {
  if (state !== 'play' || cursorMode || document.pointerLockElement === view) return
  clearTimeout(asking)
  if (view.requestPointerLock && asks++ < 8) asking = setTimeout(() => cursorMode || capture(true), 250)
  else {
    asks = 0
    $('lookHint').textContent = 'Drag to look'
    toast('Click the game to look around with the mouse')
  }
}
document.addEventListener('pointerlockerror', fallback)
let cursorMode = false,
  hadLock = false
document.addEventListener('pointerlockchange', () => {
  let active = document.pointerLockElement === view
  if (!active && hadLock && state === 'play' && !cursorMode) mode('pause')
  if (active) {
    cursorMode = false
    asks = 0
    drag = null
    settle = 2
  }
  hadLock = active
  prefs()
})
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.code === 'Space' && state === 'play') e.preventDefault()
  if (e.repeat) return
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (state === 'play') mode('pause')
    else if (state === 'pause') resume()
    else if (state === 'atlas') closeAtlas()
    else if (state === 'custom') mode('menu')
    else if (state === 'board') closeAtlas()
    else if (state === 'card' || state === 'result') resume()
    return
  }
  if (e.code === 'KeyJ') {
    if (state === 'board') closeAtlas()
    else if (state === 'play' || state === 'pause' || state === 'menu') mode('board')
    return
  }
  if (e.code === 'KeyF' && (state === 'card' || state === 'play')) {
    if (state === 'card') resume()
    else quest.act()
    return
  }
  if ((e.code === 'KeyT' || e.code === 'KeyM') && !['play', 'pause', 'menu', 'atlas'].includes(state)) return
  if (e.code === 'KeyT' || e.code === 'KeyM') {
    if (state === 'atlas') closeAtlas()
    else if (state !== 'custom') mode('atlas')
    return
  }
  if (state === 'atlas') {
    if (/^(Digit|Numpad)[1-9]$/.test(e.code)) go(Number(e.code.at(-1)) - 1)
    return
  }
  if (state !== 'play') return
  if (e.code === 'KeyI') return lab.toggle()
  if (e.code === 'KeyC') {
    toggleView()
    toast(firstPerson ? 'First person' : 'Third person')
    return
  }
  if (e.code === 'Tab' && fine.matches) {
    e.preventDefault()
    if (document.pointerLockElement === view) {
      cursorMode = true
      document.exitPointerLock()
    } else {
      cursorMode = false
      capture()
    }
    return
  }
  if (e.code === 'Space') leap()
  if (e.code === 'KeyB') ride()
  if (e.code === 'KeyR') {
    pitch = 0.13
    yaw = face - pi
    zoom = zoomTarget = 5.8
    savePrefs()
  }
  keys.add(e.code)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', resetInput)
view.addEventListener(
  'wheel',
  (e) => {
    if (state !== 'play' || e.ctrlKey) return
    e.preventDefault()
    zoomTarget = T.MathUtils.clamp(
      zoomTarget + Math.sign(e.deltaY) * 0.68,
      3.45,
      10.8,
    )
    if (firstPerson && e.deltaY > 0) toggleView()
    zoom = zoomTarget
    savePrefs()
  },
  { passive: false },
)
function look(dx, dy, gain) {
  yaw -= dx * gain * sensitivity
  pitch = T.MathUtils.clamp(
    pitch + dy * gain * sensitivity,
    firstPerson ? -1.44 : -1.08,
    firstPerson ? 1.44 : 1.22,
  )
}
// A captured mouse sometimes reports one huge leapt, mostly as the capture starts. Leave those out.
let settle = 0,
  flow = 0
document.addEventListener('mousemove', (e) => {
  if (state !== 'play' || document.pointerLockElement !== view) return
  let far = Math.hypot(e.movementX, e.movementY),
    leapt = far > 200 + flow * 6 || (settle > 0 && far > 40)
  settle--
  flow = flow * 0.6 + Math.min(far, 200) * 0.4
  if (!leapt) look(e.movementX, e.movementY, 0.00255)
})
view.onpointerdown = (e) => {
  if (state !== 'play' || document.pointerLockElement === view) return
  drag = [e.clientX, e.clientY, e.pointerId]
  view.setPointerCapture(e.pointerId)
  if (e.pointerType === 'mouse' && e.button === 0) capture()
}
view.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag[2] || document.pointerLockElement === view)
    return
  if (e.pointerType === 'mouse' && !e.buttons) return (drag = null)
  look(
    e.clientX - drag[0],
    e.clientY - drag[1],
    e.pointerType === 'touch' ? 0.0055 : 0.004,
  )
  drag[0] = e.clientX
  drag[1] = e.clientY
}
view.onlostpointercapture = () => (drag = null)
$('stick').onpointerdown = (e) => {
  $('stick').setPointerCapture(e.pointerId)
  moveStick(e)
}
function moveStick(e) {
  if (!$('stick').hasPointerCapture(e.pointerId)) return
  let r = $('stick').getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2,
    s = Math.max(42, Math.hypot(x, y))
  joy = Math.hypot(x, y) < 5 ? [0, 0] : [x / s, y / s]
  $('nub').style.transform =
    'translate(' + joy[0] * 42 + 'px,' + joy[1] * 42 + 'px)'
}
$('stick').onpointermove = moveStick
$('stick').onlostpointercapture = () => {
  joy = [0, 0]
  $('nub').style.transform = ''
}
$('jump').onpointerdown = leap
$('run').onclick = () => {
  running = !running
  $('run').style.background = running ? '#ffcf45' : 'white'
}
const lab = inspector({ renderer, pos, auto, reach })
$('labBtn').onclick = () => {
  lab.toggle()
  resume()
}
const quest = quests({
  pos,
  camera,
  collide,
  toast,
  tone,
  mode,
  setRain,
  yaw: () => yaw,
  place([x, z, a], m) {
    pos.set(x, 0, z)
    yaw = a
    face = pi + a
    pitch = 0.1
    knock = null
    vy = jump = speed = 0
    if (m.grad) dress([style[0], style[1], style[2], 3])
    mode('play')
    ride(!!m.bike)
    capture()
  },
  release() {
    if (actor.userData.look != style.join()) dress(style)
  },
})
$('boardBtn').onclick =
  $('startBoard').onclick =
  $('pauseBoard').onclick =
    () => mode('board')
$('closeBoard').onclick = closeAtlas
$('quit').onclick = () => {
  quest.stop('Mission ended')
  resume()
}
$('closeCard').onclick = $('roam').onclick = resume
$('toBoard').onclick = () => mode('board')
$('act').onclick = () => quest.act()
$('bike').onclick = () => ride()
let nextMap = 0
// Look both ways. A bus sends you flying, then you pick yourself up on the pavement.
let knock = null,
  safe = 0,
  nextHorn = 0,
  hits = 0
try {
  hits = +localStorage.mcrBus || 0
} catch {}
function traffic() {
  if (knock || clock < safe) return
  for (let i = 0; i < buses.length; i++) {
    let b = busAt(i, clock, roadZ),
      { ahead, side } = relative(b, pos.x, pos.z)
    if (ahead > BUS.length && ahead < 30 && Math.abs(side) < 2.1 && clock > nextHorn) {
      nextHorn = clock + 5
      for (let d of [0, 0.34]) tone(370, 0.28, d, 0.09), tone(466, 0.28, d, 0.09)
    }
    let hit = impact(b, pos.x, pos.z, jump)
    if (!hit) continue
    knock = { t: 0, vx: hit.vx, vz: hit.vz, out: hit.out, turn: hit.front ? 9.5 : 5, spin: 0 }
    vy = hit.vy
    jump = Math.max(jump, 0.05)
    velocity.set(0, 0)
    face = Math.atan2(-b.dir, 0)
    tone(74, 0.34, 0, 0.3)
    tone(51, 0.5, 0.03, 0.3)
    tone(196, 0.12, 0, 0.1)
    hits++
    try {
      localStorage.mcrBus = hits
    } catch {}
    toast(
      hits == 1
        ? 'Hit by the 42 to Piccadilly. Look both ways!'
        : ['The 42 strikes again', 'The 42 stops for no one', 'You found the 42 the hard way', 'That’s one way to catch a bus'][hits % 4] + ' · Hit ' + hits + ' times',
    )
    quest.bump()
    return
  }
}
function tumble(dt) {
  knock.t += dt
  if (jump > 0) knock.spin += knock.turn * dt
  else {
    let slow = Math.exp(-dt * 5)
    knock.vx *= slow
    knock.vz *= slow
    // Settle flat on the floor
    let flat = Math.round((knock.spin - pi / 2) / TAU) * TAU + pi / 2
    knock.spin += (flat - knock.spin) * (1 - Math.exp(-dt * 14))
  }
  let n = Math.ceil((Math.hypot(knock.vx, knock.vz) * dt) / 0.2) || 1
  for (let i = 0; i < n; i++) {
    pos.x = Math.min(504, pos.x + (knock.vx * dt) / n)
    pos.z += (knock.vz * dt) / n
    collide(pos)
  }
  if (knock.t < 2.3 || jump > 0) return
  // Back on your feet at the nearest kerb
  for (let d = 5.4; d < 12 && Math.abs(pos.z - roadZ(pos.x)) < d; d += 0.4) {
    let z = roadZ(pos.x) + knock.out * d
    if (solid(pos.x, z)) continue
    pos.z = z
    break
  }
  knock = null
  safe = clock + 2.5
}
function update(dt) {
  const held = (...codes) => (codes.some((k) => keys.has(k)) ? 1 : 0)
  let x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + joy[0],
    z = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp') + joy[1]
  if (knock) x = z = 0
  let len = Math.hypot(x, z)
  let sprint = running || held('ShiftLeft', 'ShiftRight'),
    target =
      (riding ? (sprint ? 18.5 : 11.5) : sprint ? 12.6 : 5.65) /
      Math.max(1, len)
  sprinting = !!sprint && len > 0.05
  yaw += dt * 2.32 * (held('KeyQ') - held('KeyE'))
  const damp =
    1 - Math.exp(-dt * (riding ? (len > 0.05 ? 4.2 : 2.6) : len > 0.05 ? 13 : 15))
  velocity.x += (x * target - velocity.x) * damp
  velocity.y += (z * target - velocity.y) * damp
  if (velocity.length() < 0.03) velocity.set(0, 0)
  let dx = (Math.cos(yaw) * velocity.x + Math.sin(yaw) * velocity.y) * dt,
    dz = (Math.cos(yaw) * velocity.y - Math.sin(yaw) * velocity.x) * dt
  let oldX = pos.x,
    oldZ = pos.z
  if (velocity.lengthSq() > 0) {
    let dif = Math.atan2(dx, dz) - face
    dif = Math.atan2(Math.sin(dif), Math.cos(dif))
    face += dif * Math.min(1, dt * (riding ? 9 : 12))
    lean +=
      (T.MathUtils.clamp(-dif * 0.9, -0.32, 0.32) - lean) * Math.min(1, dt * 7)
    let n = Math.ceil(Math.hypot(dx, dz) / 0.21)
    for (let i = 0; i < n; i++) {
      let px = pos.x + dx / n,
        pz = pos.z + dz / n,
        E = -0.476 * px + 0.87944 * pz,
        S = -0.87944 * px - 0.476 * pz
      if (E < 379 && E > -481 && S < 432 && px < 505) {
        pos.x = px
        pos.z = pz
        collide(pos)
      } else if ($('toast').hidden)
        toast('Campus edge · Open the map to travel')
    }
  }
  if (knock) tumble(dt)
  vy -= 15.2 * dt
  jump = Math.max(0, jump + vy * dt)
  if (!jump) vy = 0
  traffic()
  const moved = Math.hypot(pos.x - oldX, pos.z - oldZ)
  speed +=
    (Math.min(1, moved / Math.max(0.0001, dt) / 9) - speed) *
    (1 - Math.exp(-dt * 14))
  travelled += moved
  if (riding && moved < velocity.length() * dt * 0.4) velocity.multiplyScalar(0.8)
  if (!jump) phase += moved * (sprint ? 1.41 : 1.99)
  if (len && Math.floor(phase / pi) != lastStep && !jump && !riding) {
    lastStep = Math.floor(phase / pi)
    tone(92, 0.075, 0, 0.036)
  }
  let desired = zoom + speed * 0.48 + (riding ? 1.1 : 0),
    co = Math.cos(pitch)
  let wall = false
  for (let t = 0.3; t < desired; t += 0.18) {
    let y = 1.74 + jump * 0.62 + t * Math.sin(pitch)
    if (
      y < 0.26 ||
      solid(pos.x + Math.sin(yaw) * co * t, pos.z + Math.cos(yaw) * co * t, y)
    ) {
      desired = t - 0.2
      wall = true
      break
    }
  }
  // Never ease through a wall: come in at once, drift back out gently
  if (wall && desired < dist) dist = desired
  else dist += (desired - dist) * (1 - Math.exp(-dt * 5))
  for (let [i, [name, x, z]] of stops.entries())
    if (!found.has(i) && Math.hypot(pos.x - x, pos.z - z) < 2.55) {
      found.add(i)
      score()
      try {
        localStorage.mcrBees = JSON.stringify([...found])
      } catch {}
      toast(
        found.size == 8
          ? 'All eight bees found! Open the map to play again.'
          : name + ' · Bee collected!',
      )
      ;[523, 659, 784, 1046].forEach((f, j) => tone(f, 0.32, j * 0.077))
    }
  quest.update(dt, { sprint: sprinting, jumped, riding, clock })
  jumped = false
  let can = state === 'play' && quest.context()
  show('act', !!can)
  if (can && $('actText').textContent !== can) $('actText').textContent = can
  if (clock >= nextMap) {
    drawMap()
    label()
    nextMap = clock + 0.16
  }
}

finishSigns()
for (let o of scene.children)
  if (o.isMesh && o !== dome) {
    o.updateMatrix()
    o.matrixAutoUpdate = false
  }
for (let o of [...buses, ...tokens, actor, bike, drops]) o.matrixAutoUpdate = true
if (noGpu) auto.px = 5e5
await progress(96, 'Switching on the lights')
// Draw everything once behind the loading screen, so no building has to load as you first walk up to it
if (!noGpu) {
  let was = []
  scene.traverse((o) => {
    was.push([o, o.visible, o.frustumCulled])
    o.visible = true
    o.frustumCulled = false
  })
  renderer.shadowMap.needsUpdate = true
  paint()
  for (let [o, visible, culled] of was) Object.assign(o, { visible, frustumCulled: culled })
  renderer.shadowMap.needsUpdate = true
}
display()
await progress(100, 'Ready')
for (let id of ['menu', 'footer', 'shade', 'top']) show(id, true)
$('load').classList.add('done')
setTimeout(() => $('load').remove(), 1100)
let last = performance.now(),
  smooth = 1 / 60
function frame(now) {
  let start = performance.now()
  if (state === 'play' || state === 'menu') pace(now - last)
  // Average out small timing wobbles between frames
  let raw = Math.min(Math.max(now - last, 0) / 1000, 0.085),
    dt = (smooth += (raw - smooth) * (Math.abs(raw - smooth) > 0.012 ? 1 : 0.2))
  last = now
  if (['menu', 'custom', 'play'].includes(state)) clock += dt
  if (state === 'menu') reel += dt
  if (state === 'play') {
    update(Math.max(dt, 1e-4))
    ease(dt)
  }
  if (
    !['atlas', 'pause', 'board', 'card', 'result'].includes(state) ||
    renderer.shadowMap.needsUpdate
  )
    display()
  if (state === 'play' || state === 'menu') weigh(start)
  if (state === 'menu' && lab.on) lab.toggle(false)
  lab.frame(raw * 1000, now)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

