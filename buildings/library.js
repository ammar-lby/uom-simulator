// Main Library (OSM 1839028). Photo: windowless red brick tower with a glazed top on the left, brick stacks
// split by dark slots with raised sawtooth caps, a low concrete canopy over the doors, and the older
// brick library with its pale stone base alongside.
import { Kit, footprint, solidRing, box4 } from './kit'
export default function library() {
  let k = new Kit(), { flat, brick, glass } = k
  const red = '#9c4635'
  solidRing(1839028, 20)
  // 1981 extension
  let ext = k.prism('brick', red, box4(-59.6, -191.7, -19, -158), 0, 18.5)
  k.prism('brick', red, box4(-59.3, -205.5, -19, -191), 0, 15)
  let f = ext.find((e) => e.nz > 0.9)
  for (let e of ext)
    e.steps(8.1, (u, w) => {
      let main = e == f
      e.box(brick, '#a34c39', u, 9.4, 0.5, w - 1.3, 18.8, 1)
      e.box(brick, '#ab523e', u + w * 0.22, 11.4, 0.9, w * 0.34, 22.8, 1.8)
      e.box(flat, '#c3b7a6', u + w * 0.22, 22.9, 0.9, w * 0.36, 0.25, 2)
      e.box(glass, '#33434c', u - w / 2, 10.6, 0.3, 1.15, 14.6, 0.1)
      for (let y = 4.5; y < 18; y += 2.1) e.box(flat, '#23282b', u - w / 2, y, 0.38, 1.2, 0.3, 0.12)
      if (main) e.box(flat, '#d0c5b4', u, 18.95, 0.5, w - 1.3, 0.3, 1.15)
    })
  // Entrance canopy and doors
  f.box(flat, '#b9b0a2', f.len / 2 - 2, 4, 2, 29, 0.9, 3.4)
  f.box(flat, '#8d857a', f.len / 2 - 2, 3.45, 1.9, 28, 0.25, 3)
  f.curtain(k, '#5b737a', '#24292d', 0.1, 3.4, 1.6, [2.5], 1.75, 6, f.len - 10)
  f.sign('THE UNIVERSITY OF MANCHESTER LIBRARY', f.len / 2 - 2, 4, 3.75, 19, 0.72, '#b9b0a2', '#3b2450')
  // Blank tower with the glazed studio at its head
  let tower = k.prism('brick', '#a24a38', [[-69.9, -147], [-69.6, -134.2], [-60.2, -134.6], [-59.9, -156]], 0, 27.5)
  let t = tower.find((e) => e.nz > 0.8)
  t.box(flat, '#272c30', t.len / 2, 23.9, 0.1, t.len - 1.4, 5.4, 0.3)
  t.curtain(k, '#8fa3aa', '#2b3034', 21.4, 26.4, 1.15, [24.9], 0.24, 0.9, t.len - 0.9)
  for (let e of tower) e.band(flat, '#5e3a31', 27.3, 27.7, 0.05, 0.4)
  // 1930s library
  let old = k.prism('brick', '#a5513b', [[-73, -132.6], [-110.7, -139.8], [-118.3, -138.6], [-126.4, -150], [-126.4, -192], [-73, -192]], 0, 16)
  for (let e of old) {
    e.band(flat, '#d5ccba', 0, 5.2, 0.12, 0.3)
    e.band(flat, '#e2dac9', 5.2, 5.7, 0.25, 0.6)
    e.band(flat, '#d5ccba', 14.7, 16.3, 0.18, 0.5)
    if (e.len < 7) continue
    e.steps(4.1, (u) => {
      e.window(k, u, 2.9, 1.5, 2.5, '#efe8d8', [1, 2])
      e.box(flat, '#e2dac9', u, 10.2, 0.08, 2.2, 7.6, 0.2)
      e.box(glass, '#42525b', u, 10.2, 0.2, 1.6, 7, 0.08)
      for (let j = 1; j < 6; j++) e.box(flat, '#d9d2c3', u, 6.7 + j * 1.17, 0.27, 1.6, 0.08, 0.08)
      for (let j of [-0.27, 0.27]) e.box(flat, '#d9d2c3', u + j, 10.2, 0.27, 0.07, 7, 0.08)
    })
  }
  k.finish()
}
