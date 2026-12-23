// Campus missions, the field guide and the climb from Fresher to Graduate.
import { T, scene, roadZ, pi, Batch, mesh, sign, rand, solid } from './world'
import { person } from './life'

export const guide = [
  ['Whitworth Hall', -14, 13.5, 'The ceremonial hall on Oxford Road, designed by Paul Waterhouse and finished in 1902. Generations of Manchester students have graduated here.'],
  ['John Owens Building', 2, -47, 'Alfred Waterhouse’s Gothic building of 1873, named after the merchant whose bequest founded Owens College in 1851.'],
  ['Manchester Museum', 91, 8, 'Opened to the public in 1890 in a building by Alfred Waterhouse. It is free to visit and home to Stan the T. rex.'],
  ['Alliance Manchester Business School', 288, -157, 'Founded in 1965 as one of the UK’s first two business schools. It took the Alliance name in 2015 after a gift from Lord Alliance.'],
  ['University Green', 246, 6, 'The shops and cafés under the Business School. Blackwell’s, Caffè Nero, Navarro Lounge and Bold Street Coffee face the green, with Pret and Co-op on Oxford Road.'],
  ['Kilburn Building', 172, 34, 'Home of Computer Science, named after Tom Kilburn. In June 1948 the Manchester Baby ran the world’s first stored program.'],
  ['Alan Turing Building', 169, 204.5, 'Home of Mathematics. Alan Turing worked in Manchester from 1948 and wrote “Computing Machinery and Intelligence” here.'],
  ['University Place', 96, 30, 'Locals call the shingled drum “the tin can”. Its main lecture theatre is one of the largest on campus.'],
  ['National Graphene Institute', 296, 144.5, 'Andre Geim and Konstantin Novoselov isolated graphene in Manchester in 2004 and won the 2010 Nobel Prize in Physics.'],
  ['Nancy Rothwell Building', 396, 144.5, 'The engineering campus was named after Dame Nancy Rothwell, the first woman to lead the University.'],
  ['Alan Gilbert Learning Commons', -78, 17, 'A 24-hour study building that opened in 2012, named after the first President of the merged University.'],
  ['Main Library', -36, -150, 'One of the UK’s National Research Libraries, with more than four million printed books and manuscripts across its sites.'],
  ['Samuel Alexander Building', -106, -76, 'Opened in 1919 for the Faculty of Arts. In 2007 it was renamed after a philosophy professor who championed education for women.'],
  ['Students’ Union', -150, 21.5, 'The 1950s home of one of the largest students’ unions in the country, with music venues upstairs and down.'],
  ['Holy Name Church', -184, 48, 'Designed by Joseph Aloysius Hansom, who also gave his name to the Hansom cab. It opened in 1871.'],
  ['Manchester Academy', -239, 30, 'Opened in 1990. Nirvana, Radiohead and Oasis are among the bands that have played the Academy venues.'],
  ['Royal Northern College of Music', 366, 19.5, 'Formed in 1973 when Manchester’s two music colleges merged. Students give hundreds of public performances a year.'],
  ['Manchester Aquatics Centre', 440, 36.5, 'Built for the 2002 Commonwealth Games, with two 50-metre pools stacked one above the other.'],
  ['Manchester School of Art', 557, -50, 'One of the oldest art schools in the country, founded in 1838. L. S. Lowry took classes here.'],
  ['All Saints Park', 578, 15, 'The green heart of Manchester Met. All Saints Church stood here until the late 1940s.'],
  ['Manchester Met Business School', 661, -112, 'The faceted glass building opened in 2012. Its folded panels bounce the sky back at you from every angle.'],
  ['Mancunian Way', 728, 17, 'The city’s elevated motorway, opened in 1967. Oxford Road slips underneath it on the way into town.'],
  ['Contact', -307, -24, 'The tall chimneys ventilate the theatre naturally. Contact is known for putting young people in charge.'],
]
const M = [
  {
    id: 'lecture', name: 'Late for the 9am', icon: '⏰', start: [0, 29, 0], limit: 105, gold: 64, silver: 80,
    brief: 'Your notes are at the Learning Commons and the lecture is at the Business School. Move.',
    steps: [{ at: [-88, 19], say: 'Grab your notes at the Learning Commons' }, { at: [297, -156], say: 'Get to the Business School’s main entrance, behind the shops' }],
  },
  {
    id: 'coffee', name: 'Flat white run', icon: '☕', start: [250, -64, 2.6], limit: 130, gold: 82, silver: 105, coffee: true,
    brief: 'Carry a coffee from Caffè Nero at University Green to the Alan Turing Building. Sprinting and jumping spill it.',
    steps: [{ at: [179, 205], say: 'Deliver the coffee to the Alan Turing Building' }],
  },
  {
    id: 'books', name: 'Overdue books', icon: '📚', start: [-46, -146, pi], limit: 170, gold: 85, silver: 120, prop: 'book',
    brief: 'Six library books are scattered across campus. Find them all, then return them to the Main Library.',
    steps: [
      { any: [[20, -34], [-14, 12], [44, 57], [92, 28], [-88, 19], [-30, 40]], say: 'Collect the books' },
      { at: [-46, -148], say: 'Return them to the Main Library' },
    ],
  },
  {
    id: 'tour', name: 'Open day guide', icon: '🚩', start: [-6, 26, -1.4], limit: 130, gold: 55, silver: 80, group: 4,
    brief: 'Lead four visitors around campus. They only jog, so wait for the whole group at every stop.',
    steps: [
      { at: [0, 13], say: 'Show them Whitworth Arch', wow: '“It looks like Hogwarts!”' },
      { at: [80, 9], say: 'On to Manchester Museum', wow: '“Can we see the T. rex?”' },
      { at: [108, 27], say: 'Next, University Place', wow: '“Is that… a tin can?”' },
      { at: [178, 33], say: 'Finish at the Kilburn Building', wow: '“I’m applying here.”' },
    ],
  },
  {
    id: 'photo', name: 'Prospectus photographer', icon: '📷', start: [250, 31, -1.1], limit: 210, gold: 95, silver: 140, camera: true,
    brief: 'Photograph four buildings for the new prospectus. Stand back, frame each one and press F.',
    steps: [
      { at: [290, 33], look: [290, 7, 16], r: 0, say: 'Photograph the Business School' },
      { at: [-94, -69], look: [-111.5, 8, -69], r: 0, say: 'Photograph the Samuel Alexander portico' },
      { at: [-196, 41], look: [-196, 9, 52.5], r: 0, say: 'Photograph Holy Name Church' },
      { at: [-246, 42], look: [-245.5, 8, 27.5], r: 0, say: 'Photograph Manchester Academy' },
    ],
  },
  {
    id: 'brolly', name: 'Brolly rescue', icon: '☔', start: [0, 29, 0], limit: 85, gold: 48, silver: 64, rain: true, prop: 'student',
    brief: 'It’s Manchester, so it’s raining. Hand umbrellas to five soaked students before they catch a cold.',
    steps: [{ any: [[-40, 12], [32, 30], [-122, 37], [92, 28], [-166, 25]], say: 'Hand out umbrellas' }],
  },
  {
    id: 'corridor', name: 'Oxford Road time trial', icon: '🚲', start: [-300, 46, -1.45], limit: 115, gold: 68, silver: 84, bike: true, gates: true,
    brief: 'Ride the whole Oxford Road corridor, from the Academy to Manchester Met, one gate at a time.',
    steps: Array.from({ length: 14 }, (_, i) => {
      let x = -250 + i * 74
      return { at: [x, roadZ(x) + (i % 2 ? 2.6 : -2.6)], r: 4.2, say: 'Gate ' + (i + 1) + ' of 14' }
    }),
  },
  {
    id: 'grad', name: 'Graduation day', icon: '🎓', start: [2, -40, pi], limit: 0, grad: true, locked: true,
    brief: 'Complete every other mission to unlock your ceremony at Whitworth Hall.',
    steps: [{ at: [0, -15], say: 'Process across the Old Quadrangle' }, { at: [0, 8], say: 'Walk through Whitworth Arch' }, { at: [-25, 12.5], say: 'Collect your degree at Whitworth Hall' }],
  },
]
export const missions = M
const medals = { gold: '🥇', silver: '🥈', bronze: '🥉' }

export function quests(api) {
  const $ = (id) => document.getElementById(id)
  let save = { best: {}, medal: {}, seen: [] }
  try {
    save = Object.assign(save, JSON.parse(localStorage.mcrCampus || '{}'))
  } catch {}
  let store = () => {
    try {
      localStorage.mcrCampus = JSON.stringify(save)
    } catch {}
  }
  let run = null,
    near = null,
    hud = 0,
    flash = 0

  // Beacon over the current objective
  let beacon = new T.Group(),
    glow = new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false })
  let column = new T.Mesh(new T.CylinderGeometry(0.55, 0.9, 46, 16, 1, true), glow)
  column.position.y = 23
  let ring = new T.Mesh(new T.RingGeometry(2.2, 2.75, 36).rotateX(-pi / 2), new T.MeshBasicMaterial({ color: '#ffd23f', fog: false }))
  ring.position.y = 0.06
  beacon.add(column, ring)
  beacon.visible = false
  scene.add(beacon)

  // Black information totems, like the real ones around campus
  let b = new Batch()
  for (let [name, x, z] of guide) {
    let a = z < roadZ(x) ? 0 : pi
    b.box('#1e2024', x, 1.15, z, 0.86, 2.3, 0.16, 0, a)
    b.box('#6b2c91', x, 2.08, z, 0.88, 0.26, 0.18, 0, a)
    for (let i = 0; i < 5; i++) b.box('#c9c6cf', x - 0.06, 1.2 - i * 0.12, z, 0.56, 0.035, 0.175, 0, a)
    for (let s of [0, pi]) sign(name, x + 0.1 * Math.sin(a + s), 1.62, z + 0.1 * Math.cos(a + s), 0.78, 0.17, '#1e2024', '#ffffff', a + s, scene, 'bold 40px Arial')
  }
  b.finish()

  function prop(kind, x, z) {
    let o
    if (kind == 'student') {
      o = person([Math.floor(rand() * 6), Math.floor(rand() * 5), Math.floor(rand() * 5), 0], false)
      o.scale.setScalar(0.88)
      o.rotation.y = z < roadZ(x) ? 0 : pi
      o.userData.pose(1, 0.1)
    } else {
      o = new T.Group()
      let k = new Batch()
      ;['#a3213f', '#2b5c92', '#e0a92e'].forEach((c, i) => {
        k.box(c, 0, i * 0.17, 0, 0.72, 0.13, 0.52, 0, i * 0.4)
        k.box('#f6f0e0', 0.03, i * 0.17, 0, 0.7, 0.09, 0.54, 0, i * 0.4)
      })
      k.finish(o)
      o.position.y = 1
      scene.add(o)
    }
    o.position.x = x
    o.position.z = z
    return o
  }
  function umbrella(o) {
    let k = new Batch()
    k.cyl('#7036c7', 0, 2.75, 0, 1.05, 0.42, 0.05, 8)
    k.box('#2b2a33', 0, 2, 0, 0.04, 1.5, 0.04)
    k.finish(o)
  }
  let clear = () => {
    for (let o of run?.objs ?? []) scene.remove(o)
    for (let v of run?.group ?? []) scene.remove(v.o)
    beacon.visible = false
    $('quest').hidden = true
  }
  const unlocked = (m) => !m.locked || M.every((n) => n.locked || save.medal[n.id])
  const doneCount = () => M.filter((m) => save.medal[m.id]).length

  let q = {
    get active() {
      return run?.m
    },
    get graduated() {
      return !!save.medal.grad
    },
    get run() {
      return run
    },
    save,
    rank() {
      let n = doneCount()
      return save.medal.grad ? 'Graduate' : n >= 7 ? 'Finalist' : n >= 4 ? 'Second year' : n >= 1 ? 'First year' : 'Fresher'
    },
    start(m) {
      q.stop()
      if (!unlocked(m)) return
      run = { trail: [], m, i: 0, t: 0, coffee: 100, objs: [], group: [], light: api.light() }
      if (m.rain) api.setLight(3)
      else if (m.grad) api.setLight(1)
      api.place(m.start, m)
      for (let i = 0; i < (m.group || 0); i++) {
        let o = person([i + 1, (i * 2) % 5, i, i % 3], false)
        o.scale.setScalar(0.86)
        run.group.push({ o, x: m.start[0] + 2.4 + i * 1.2, z: m.start[1] + 1.4 * (i % 2 ? 1 : -1), p: i })
      }
      q.step()
      $('quest').hidden = false
      api.toast(m.name + ' · ' + run.m.steps[0].say)
    },
    step() {
      let s = run.m.steps[run.i]
      run.left = s.any ? s.any.map((p) => [...p]) : null
      if (s.any)
        for (let p of run.left) {
          let o = prop(run.m.prop, ...p)
          p.push(o)
          run.objs.push(o)
        }
    },
    stop(msg) {
      if (!run) return
      let { light } = run
      clear()
      run = null
      api.release()
      if (api.light() != light) api.setLight(light)
      if (msg) api.toast(msg)
    },
    finish() {
      let { m, t } = run,
        old = save.best[m.id],
        medal = m.grad || t <= m.gold ? 'gold' : t <= m.silver ? 'silver' : 'bronze',
        order = ['gold', 'silver', 'bronze'],
        prev = q.rank()
      if (!old || t < old) save.best[m.id] = t
      if (!save.medal[m.id] || order.indexOf(medal) < order.indexOf(save.medal[m.id])) save.medal[m.id] = medal
      store()
      let rank = q.rank()
      if (m.grad) q.confetti()
      q.stop()
      ;[523, 659, 784, 1046].forEach((f, i) => api.tone(f, 0.35, i * 0.09))
      $('resultTitle').textContent = m.grad ? 'You’ve graduated!' : medals[medal] + ' ' + m.name
      $('resultText').innerHTML = m.grad
        ? 'Congratulations, graduate. Your cap and gown are now in the character editor.'
        : 'Time <b>' + time(t) + '</b>' + (old && old <= t ? ' · Best ' + time(old) : ' · New best') +
          '<br>Gold ' + time(m.gold) + ' · Silver ' + time(m.silver) +
          (rank != prev ? '<br><br>You’re now a <b>' + rank + '</b>!' : '') +
          (unlocked(M.at(-1)) && !save.medal.grad ? '<br>🎓 Graduation day is unlocked.' : '')
      $('again').onclick = () => q.start(m)
      api.mode('result')
    },
    fail(why) {
      let m = run.m
      q.stop()
      api.tone(196, 0.4)
      $('resultTitle').textContent = why
      $('resultText').innerHTML = m.name + ' · Try again?'
      $('again').onclick = () => q.start(m)
      api.mode('result')
    },
    // What F does right now, or null
    context() {
      if (run?.m.camera) return 'Take photo'
      return near ? 'Read about ' + near[0] : null
    },
    act() {
      if (run?.m.camera) return q.shoot()
      if (!near) return
      let i = guide.indexOf(near)
      if (!save.seen.includes(i)) {
        save.seen.push(i)
        store()
        api.tone(880, 0.2)
      }
      $('cardTitle').textContent = near[0]
      $('cardText').textContent = near[3]
      $('cardCount').textContent = 'Field guide ' + save.seen.length + ' / ' + guide.length + (save.seen.length == guide.length ? ' · Complete!' : '')
      api.mode('card')
    },
    shoot() {
      let s = run.m.steps[run.i],
        c = api.camera,
        to = new T.Vector3(...s.look).sub(c.position),
        d = to.length(),
        off = c.getWorldDirection(new T.Vector3()).angleTo(to)
      flash = 1
      api.tone(1400, 0.05)
      api.tone(900, 0.06, 0.07)
      let blocked = false
      for (let t = 1; t < d - 3; t += 1) {
        let k = t / d
        if (solid(c.position.x + to.x * k, c.position.z + to.z * k, c.position.y + to.y * k)) blocked = true
      }
      if (d > 85) api.toast('Too far away. Get closer.')
      else if (off > 0.55) api.toast('Not in frame. Point the camera at the building.')
      else if (blocked) api.toast('Something is in the way.')
      else q.next('Great shot! ' + (run.i + 1) + ' of ' + run.m.steps.length)
    },
    next(msg) {
      let { m } = run,
        s = m.steps[run.i]
      api.tone(784, 0.18)
      api.tone(1046, 0.22, 0.08)
      if (++run.i >= m.steps.length) return q.finish()
      q.step()
      api.toast((msg || s.wow || '') + (msg || s.wow ? ' · ' : '') + m.steps[run.i].say)
    },
    confetti() {
      let g = new T.BufferGeometry(), p = [], c = [], col = new T.Color(), [x, z] = [api.pos.x, api.pos.z]
      for (let i = 0; i < 900; i++) {
        p.push(x + (rand() - 0.5) * 18, 3 + rand() * 13, z + (rand() - 0.5) * 14)
        col.set(['#7036c7', '#ffc746', '#ffffff', '#ed7397'][i % 4])
        c.push(col.r, col.g, col.b)
      }
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      let o = new T.Points(g, new T.PointsMaterial({ size: 0.2, vertexColors: true }))
      scene.add(o)
      let t0 = performance.now(),
        fall = () => {
          let t = (performance.now() - t0) / 1000
          o.position.y = -t * 1.3
          if (t < 14) requestAnimationFrame(fall)
          else (scene.remove(o), g.dispose())
        }
      fall()
    },
    marks() {
      if (!run) return []
      let s = run.m.steps[run.i]
      return run.left || (s.at ? [s.at] : [])
    },
    update(dt, { sprint, jumped, riding, clock }) {
      let { x, z } = api.pos
      near = null
      for (let g of guide) if (Math.hypot(g[1] - x, g[2] - z) < 4) near = g
      if (flash > 0) {
        flash = Math.max(0, flash - dt * 3)
        $('flash').style.opacity = flash
      }
      if (!run) return
      let m = run.m,
        s = m.steps[run.i]
      run.t += dt
      if (m.limit && run.t > m.limit) return q.fail('Out of time')
      if (m.coffee) {
        run.coffee -= (jumped ? 14 : 0) + (sprint ? (riding ? 1.8 : 3.4) : riding ? 0.7 : 0) * dt
        if (run.coffee < 25) return q.fail('You spilled the coffee')
      }
      let all = true
      // Visitors retrace the guide's own steps, so they never walk into a wall
      let trail = run.trail,
        last = trail.at(-1)
      if (!last || Math.hypot(last[0] - x, last[1] - z) > 0.8) trail.push([x, z])
      for (let [i, v] of run.group.entries()) {
        v.k ??= 0
        while (v.k < trail.length - 3 - i * 2 && Math.hypot(trail[v.k][0] - v.x, trail[v.k][1] - v.z) < 0.9) v.k++
        let [tx, tz] = trail[Math.min(v.k, trail.length - 1)],
          d = Math.hypot(tx - v.x, tz - v.z),
          far = Math.hypot(x - v.x, z - v.z),
          sp = far > 26 || (v.k >= trail.length - 3 - i * 2 && d < 1) ? 0 : 6.6
        if (d > 0.15 && sp > 0.1) {
          let nx = v.x + ((tx - v.x) / d) * sp * dt,
            nz = v.z + ((tz - v.z) / d) * sp * dt
          let at = { x: nx, z: nz }
          api.collide(at)
          v.x = at.x
          v.z = at.z
          v.o.rotation.y = Math.atan2(tx - v.x, tz - v.z)
        }
        v.p += sp * dt * 2
        v.o.position.set(v.x, 0, v.z)
        v.o.userData.pose(v.p, Math.min(0.9, sp / 6))
        if (far > 9) all = false
      }
      run.waiting = run.group.length && !all
      let target
      if (run.left) {
        run.left.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))
        for (let p of run.left) {
          if (m.prop == 'book') p[2].rotation.y = clock * 1.6
          else p[2].userData.pose(clock * 9, 0.12)
        }
        target = run.left[0]
        if (Math.hypot(target[0] - x, target[1] - z) < 2.6) {
          let [, , o] = run.left.shift(),
            n = s.any.length - run.left.length
          if (m.prop == 'book') scene.remove(o)
          else umbrella(o)
          if (!run.left.length) return q.next()
          api.tone(659 + n * 60, 0.18)
          api.toast((m.prop == 'book' ? 'Book ' : 'Umbrella ') + n + ' of ' + s.any.length)
          target = run.left[0]
        }
      } else {
        target = s.at
        let r = s.r ?? 3
        if (r && Math.hypot(target[0] - x, target[1] - z) < r) {
          if (!run.waiting) return q.next()
        }
      }
      beacon.visible = true
      beacon.position.set(target[0], 0, target[1])
      glow.opacity = 0.24 + 0.1 * Math.sin(clock * 4)
      let dist = Math.hypot(target[0] - x, target[1] - z)
      if (clock < hud && clock > hud - 0.2) return
      hud = clock + 0.08
      $('questName').textContent = m.icon + ' ' + m.name
      $('questText').textContent = run.waiting && dist < 6 ? 'Wait for the group to catch up' : s.say + (s.any ? ' · ' + (s.any.length - run.left.length) + '/' + s.any.length : '')
      $('questTime').textContent = m.limit ? time(Math.max(0, m.limit - run.t)) : ''
      $('questTime').classList.toggle('hurry', m.limit > 0 && m.limit - run.t < 12)
      $('questDist').textContent = Math.round(dist) + ' m'
      $('questArrow').style.transform = 'rotate(' + (api.yaw() - Math.atan2(-(target[0] - x), -(target[1] - z))) + 'rad)'
      $('meter').hidden = !m.coffee
      if (m.coffee) $('meterFill').style.width = run.coffee + '%'
    },
    board() {
      $('rank').innerHTML = '<b>' + q.rank() + '</b> · ' + doneCount() + ' / ' + M.length + ' missions · Field guide ' + save.seen.length + ' / ' + guide.length
      $('missions').replaceChildren(
        ...M.map((m) => {
          let el = document.createElement('button'),
            open = unlocked(m)
          el.className = 'mission'
          el.disabled = !open
          el.innerHTML = '<i>' + (open ? m.icon : '🔒') + '</i><span><b>' + m.name + '</b><small>' + (m.grad && open ? 'Your ceremony at Whitworth Hall is ready. Cap and gown provided.' : m.brief) + '</small></span><em>' +
            (save.medal[m.id] ? medals[save.medal[m.id]] + (m.limit ? '<small>' + time(save.best[m.id]) + '</small>' : '') : '') + '</em>'
          el.onclick = () => q.start(m)
          return el
        }),
      )
      $('quit').hidden = !run
    },
  }
  return q
}
const time = (t) => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0')
