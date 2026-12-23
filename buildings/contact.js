// Contact (OSM 136502886). Photo: grey zinc front block with CONTACT in tall letters and scalloped louvre bands
// over a red foyer, brick wings with pierced screens, and clusters of tall H-shaped ventilation chimneys.
// Inferred from the map: which edge the zinc front stands on (Devas Street, at the rounded bay).
import { Kit, footprint, solidRing, box4 } from './kit'
export default function contact() {
  let k = new Kit(), { flat, brick } = k
  solidRing(136502886, 11)
  for (let f of k.prism('brick', '#8f4f3a', footprint(136502886).r[0], 0, 10.4, '#57585c')) {
    f.band(flat, '#4a4d52', 10.2, 10.7, 0.3, 0.9)
    if (f.len < 8) continue
    f.steps(4.2, (u) => {
      f.window(k, u, 7.2, 1.6, 2, '#33302f', [1, 0], '#65808c')
      for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) f.box(flat, '#3a2620', u + i * 0.6, 1.5 + j * 0.62, 0.04, 0.32, 0.32, 0.1)
    })
  }
  let zinc = k.prism('flat', '#7d838a', box4(-299.5, -36, -286.2, -23.6), 0, 16, '#565b61')
  for (let f of zinc) f.steps(0.75, (u) => f.box(flat, '#8f959b', u, 10, 0.06, 0.06, 11.6, 0.12))
  let f = zinc.find((e) => e.nz > 0.9), L = f.len
  f.box(flat, '#b3261f', L / 2, 2.1, 0.06, L - 1.4, 4.2, 0.1)
  f.curtain(k, '#a35048', '#33363a', 0.1, 4, 1.5, [2.8], 0.14, 1, 6)
  f.box(flat, '#5d636a', L / 2, 16.2, 0.4, L + 1.4, 0.5, 1.4)
  ;['#7c3fa0', '#c13b34', '#d98a2c'].forEach((c, i) => {
    let y = 5.8 + i * 2.35
    f.band(flat, '#444a50', y - 0.5, y + 0.55, 0.16, 0.2, 1, L - 1)
    f.steps(1.5, (u, w, j) => {
      f.box(flat, j % 2 ? c : '#969ca2', u, y + 0.72, 0.3, w * 0.9, 0.85, 0.3)
      f.box(k.glass, '#5f7480', u, y, 0.28, w * 0.6, 0.7, 0.06)
    }, 1, L - 1)
  })
  ;[...'CONTACT'].forEach((c, i) => f.sign(c, 1.7 + (i * (L - 3.4)) / 6, 13.7, 0.2, 1.4, 2.1, '#7d838a', '#fbf7ea', 'bold 118px Arial'))
  // Chimney clusters
  for (let [x, z, h] of [[-296, -41, 24], [-289, -41, 24], [-296, -50, 25.5], [-289, -50, 25.5], [-312, -47, 19], [-319, -58, 19]]) {
    brick.box('#a8674a', x, h / 2, z, 3.6, h, 3.6)
    for (let [w, d, o] of [[1.3, 5, -1.7], [1.3, 5, 1.7], [4, 1.3, 0]]) flat.box('#c8c9c2', x + o, h + 1.5, z, w, 3, d)
    flat.box('#5d6064', x, h + 0.1, z, 5, 0.25, 5.2)
  }
  k.finish()
}
