// Engineering view: live frame graph, renderer counters and the collision shapes around the player.
import { T, scene, pi, nearby, cullables } from './world'

export function inspector({ renderer, pos, auto, reach }) {
  const $ = (id) => document.getElementById(id),
    frames = new Float32Array(150),
    lines = new T.LineSegments(
      new T.BufferGeometry(),
      new T.LineBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.95 }),
    )
  let on = false,
    head = 0,
    next = 0,
    shapes = 0,
    at = { x: 1e9, z: 0 }
  lines.frustumCulled = false
  lines.visible = false
  scene.add(lines)

  // Footprints in yellow, round posts in cyan, both standing at their collision height
  function outline() {
    let p = [],
      c = [],
      seg = (a, b, col) => {
        p.push(...a, ...b)
        c.push(...col, ...col)
      },
      list = nearby(pos.x, pos.z, 40)
    shapes = list.length
    for (let o of list) {
      let top = Math.min(o.h, 3),
        rings = o.c
          ? [Array.from({ length: 10 }, (_, i) => [o.x + o.c * Math.cos((i * pi) / 5), o.z + o.c * Math.sin((i * pi) / 5)])]
          : o.r,
        col = o.c ? [0.1, 0.95, 1] : [1, 0.85, 0.1]
      for (let r of rings)
        r.forEach(([x, z], i) => {
          let [X, Z] = r[(i + 1) % r.length]
          for (let y of [0.08, top]) seg([x, y, z], [X, y, Z], col)
          if (!o.c || i % 5 == 0) seg([x, 0.08, z], [x, top, z], col)
        })
    }
    lines.geometry.dispose()
    lines.geometry = new T.BufferGeometry()
    lines.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    lines.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  }
  function graph() {
    let c = $('labGraph').getContext('2d'),
      w = c.canvas.width,
      h = c.canvas.height,
      y = (ms) => h - Math.min(1, ms / 50) * h
    c.clearRect(0, 0, w, h)
    c.fillStyle = '#ffffff40'
    for (let ms of [16.7, 33.3]) c.fillRect(0, y(ms), w, 1)
    for (let i = 0; i < frames.length; i++) {
      let ms = frames[(head + i) % frames.length]
      c.fillStyle = ms > 34 ? '#ff6b5e' : ms > 20 ? '#ffc629' : '#5fe08a'
      c.fillRect((i * w) / frames.length, y(ms), w / frames.length - 0.5, h)
    }
  }
  return {
    get on() {
      return on
    },
    toggle(v = !on) {
      on = v
      $('lab').hidden = !on
      lines.visible = on
      at.x = 1e9
    },
    frame(ms, now) {
      if (!on) return
      frames[head] = ms
      head = (head + 1) % frames.length
      if (Math.hypot(pos.x - at.x, pos.z - at.z) > 8) {
        at = { x: pos.x, z: pos.z }
        outline()
      }
      if (now < next) return
      next = now + 250
      graph()
      let r = renderer.info.render,
        sorted = [...frames].filter(Boolean).sort((a, b) => a - b),
        shown = cullables.filter((c) => c.o.visible).length
      $('labText').innerHTML = [
        ['Frame', (sorted[sorted.length >> 1] || 0).toFixed(1) + ' ms median, ' + (sorted[Math.floor(sorted.length * 0.95)] || 0).toFixed(1) + ' ms p95'],
        ['Draw calls', r.calls],
        ['Triangles', r.triangles.toLocaleString('en-GB')],
        ['Render size', renderer.domElement.width + ' × ' + renderer.domElement.height + (auto.tier ? ', tier ' + auto.tier : '')],
        ['Mesh tiles', shown + ' of ' + cullables.length + ' within ' + reach.far + ' m'],
        ['Colliders', shapes + ' within 40 m'],
        ['Position', pos.x.toFixed(1) + ', ' + pos.z.toFixed(1) + ' m'],
      ]
        .map(([k, v]) => '<dt>' + k + '</dt><dd>' + v + '</dd>')
        .join('')
    },
  }
}
