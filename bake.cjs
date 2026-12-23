const fs = require('fs'),
  e = require('./map.json').elements,
  N = {},
  W = {},
  R = [],
  b = [],
  trees = [],
  roads = [],
  land = [],
  flyover = [],
  benches = [],
  lamps = []
for (const o of e)
  if (o.type == 'node') N[o.id] = o
  else if (o.type == 'way') W[o.id] = o
  else R.push(o)
let a = N[2264646596],
  c = N[9772802179],
  lon = (a.lon + c.lon) / 2,
  lat = (a.lat + c.lat) / 2
const round = (v) => Math.round(v * 10) / 10
function xy(n) {
  let E = (n.lon - lon) * 66420,
    S = (lat - n.lat) * 111300
  return [round(-0.476 * E - 0.87944 * S), round(0.87944 * E - 0.476 * S)]
}
for (const n of Object.values(N)) {
  let t = n.tags || {}
  if (t.natural == 'tree') trees.push(xy(n))
  if (t.amenity == 'bench') benches.push(xy(n))
  if (t.highway == 'street_lamp') lamps.push(xy(n))
}
let used = new Set()
function join(list) {
  let result = []
  while (list.length) {
    let w = list.pop().nodes.slice()
    while (w[0] != w.at(-1)) {
      let i = list.findIndex(
        (a) => a.nodes[0] == w.at(-1) || a.nodes.at(-1) == w.at(-1),
      )
      if (i < 0) break
      let l = list.splice(i, 1)[0].nodes.slice()
      if (l[0] != w.at(-1)) l.reverse()
      w.push(...l.slice(1))
    }
    if (w[0] == w.at(-1)) result.push(w.slice(1).map((n) => xy(N[n])))
  }
  return result
}
function building(id, t, rings) {
  if (
    !rings.length ||
    rings[0].length < 3 ||
    t.building == 'roof' ||
    t.building == 'construction' ||
    +t.layer < 0
  )
    return
  b.push({
    id,
    n: t.name || '',
    r: rings,
    h: parseFloat(t.height) || 0,
    l: parseFloat(t['building:levels']) || 0,
    type: t.building,
  })
}
for (let o of R)
  if (o.tags?.building && o.tags.type == 'multipolygon') {
    let g = (role) =>
      join(
        o.members
          .filter((m) => m.role == role && W[m.ref])
          .map((m) => W[m.ref]),
      )
    let outer = g('outer'),
      inner = g('inner')
    for (let r of outer) building(o.id, o.tags, [r, ...inner])
    if (outer.length) o.members.forEach((m) => used.add(m.ref))
  }
for (const w of Object.values(W)) {
  let t = w.tags
  if (!t) continue
  let r = w.nodes.map((n) => xy(N[n])),
    loop = w.nodes[0] == w.nodes.at(-1)
  if (t.building && !used.has(w.id) && loop) building(w.id, t, [r.slice(1)])
  else if (
    loop &&
    (t.leisure ||
      t.landuse ||
      t.natural ||
      t.area == 'yes' ||
      t.amenity == 'parking')
  ) {
    let k = t.leisure || t.landuse || t.natural
    let type =
      /^(park|garden|recreation_ground|grass|meadow|wood|forest|village_green|pitch|shrubbery|grassland|scrub)$/.test(
        k,
      )
        ? 1
        : k == 'water'
          ? 2
          : t.amenity == 'parking'
            ? 3
            : t.highway
              ? 4
              : 0
    if (type) land.push([type, r])
  } else if (/^motorway/.test(t.highway) || t.highway == 'trunk_link') {
    // Mancunian Way. Slip roads need their start and end heights checked by hand.
    flyover.push([r, 6.4, 6.4])
  } else if (
    t.highway &&
    !t.indoor &&
    +t.layer !== -1 &&
    t.access != 'private'
  ) {
    let cls =
      t.name == 'Oxford Road' && /primary|secondary|tertiary/.test(t.highway)
        ? 5
        : /^(primary|secondary|tertiary|trunk)$/.test(t.highway)
          ? 4
          : /^(residential|unclassified|living_street)$/.test(t.highway)
            ? 3
            : t.highway == 'service'
              ? 2
              : t.highway == 'cycleway'
                ? 1
                : 0
    roads.push([
      cls,
      parseFloat(t.width) ||
        [t.highway == 'pedestrian' ? 6 : 2.5, 1.9, 4, 6, 9, 8][cls],
      r,
    ])
  }
}
for (let o of b) {
  let [x, z] = o.r[0][0]
  if (
    /Whitworth|University [Pp]lace|John Owens|Beyer Building|Christie Building|Students' Union|Gilbert|Library|Kilburn|Holy Name|Nancy Rothwell|Alan Turing|Graphene|Stopford|Academy/.test(
      o.n,
    ) ||
    Math.hypot(x, z) < 90
  )
    console.log(
      o.n,
      o.id,
      o.r[0].map((p) => p.map(Math.round).join(',')).join(' '),
    )
}
console.log(
  lon,
  lat,
  b.length,
  roads.length,
  trees.length,
  benches.length,
  lamps.length,
)
console.log(
  'trees',
  trees.filter(([x, z]) => Math.hypot(x, z) < 80),
)
console.log(
  'road',
  roads.filter(([t, w, r]) => t == 5 && Math.abs(r[0][0]) < 100),
)
fs.writeFileSync(
  'data.json',
  JSON.stringify({ b, trees, roads, land, benches, lamps, flyover }),
)
