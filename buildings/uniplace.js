// University Place (OSM 354359689, 354359690). Photo: windowless drum in fine horizontal silver shingles on a
// ring of green-tinted glass, raised lettering round its foot, buff brick teaching block behind.
import { Kit, footprint, solidRing } from './kit'
import { T, pi, sign, scene } from '../world'
export default function uniplace() {
  let k = new Kit(), { flat, glass } = k, X = 116.8, Z = 51.2, R = 18.6
  solidRing(354359689, 24)
  solidRing(354359690, 24)
  glass.cyl('#4d7a72', X, 2.5, Z, 17.3, 5, 17.3, 64)
  for (let i = 0; i < 48; i++) {
    let a = (i * pi) / 24
    flat.box('#cfd3d2', X + 17.4 * Math.sin(a), 2.5, Z + 17.4 * Math.cos(a), 0.12, 5, 0.2, 0, a)
  }
  flat.cyl('#565d62', X, 3.4, Z, 17.45, 0.12, 17.45, 64)
  // Each course leans out a touch over the one below, so the sun picks out every line
  let tones = ['#a7aeb2', '#adb3b7', '#a3aaaf', '#b1b7ba']
  for (let i = 0; i < 43; i++)
    flat.cyl(tones[(i * 7 + (i >> 2)) % 4], X, 5.17 + i * 0.4, Z, R, 0.4, R - 0.1, 72)
  flat.cyl('#878f95', X, 22.6, Z, R + 0.12, 0.35, R + 0.12, 72)
  flat.cyl('#3a4045', X, 5, Z, R + 0.02, 0.2, R + 0.02, 72)
  // Raised lettering, one plate per letter round the curve
  let text = 'The University of Manchester'
  ;[...text].forEach((ch, i) => {
    if (ch == ' ') return
    let a = pi - (text.length / 2 - i) * 0.052,
      o = sign(ch, X + (R + 0.12) * Math.sin(a), 6.35, Z + (R + 0.12) * Math.cos(a), 1.05, 1.5, null, '#22272c', a, scene, 'bold 118px Arial')
    o.castShadow = false
  })
  let r = footprint(354359689).r[0]
  let block = k.prism('brick', '#d3a565', [[99, 72], [138.4, 72], [143, 74.2], [143, 109.7], [99.1, 109.8]], 0, 25, '#837d74')
  for (let f of block) {
    f.band(flat, '#e6e1d6', 24.7, 25.3, 0.1, 0.45)
    if (f.len < 7) continue
    f.steps(3.6, (u) => {
      for (let y = 5.4; y < 24; y += 3.35) {
        f.box(flat, '#3a4147', u, y, 0.03, 1.55, 2, 0.12)
        f.box(glass, '#50697a', u, y, 0.08, 1.4, 1.85, 0.08)
        f.box(flat, '#d9dcda', u, y - 0.35, 0.14, 1.4, 0.09, 0.06)
      }
    })
    f.curtain(k, '#4d7a72', '#31393d', 0.1, 3.4, 1.9, [])
  }
  // Glazed link and stone seats on the forecourt
  k.prism('glass', '#5b848c', [[134.5, 45.9], [142.8, 44.2], [142.8, 74], [134, 74]], 0, 20)
  for (let i = 0; i < 6; i++) flat.box('#b9b5ab', 101 + i * 5.4, 0.28, 29.3 - Math.abs(i - 2.5) * 0.4, 2.4, 0.56, 0.8)
  k.finish()
}
