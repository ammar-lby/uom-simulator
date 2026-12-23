// Manchester Academy (OSM 172821403). Photo: square glass tower at the corner with yellow, green, blue and rust
// bands, teal metal hall to its right over black brick, long red brick shed to the left, steel bollards.
import { Kit, footprint, solidRing } from './kit'
export default function academy() {
  let k = new Kit(), { flat } = k
  solidRing(172821403, 9)
  let r = footprint(172821403).r[0]
  for (let f of k.prism('brick', '#a34f39', r, 0, 8.6, '#6a6a6c')) {
    f.band(flat, '#5a5450', 5.2, 5.6, 0.05, 0.15)
    f.band(flat, '#84898c', 8.3, 8.9, 0.1, 0.4)
    if (f.len > 20) f.steps(6, (u, w) => {
      f.box(k.brick, '#96452f', u - w / 2, 4.3, 0.18, 0.7, 8.6, 0.4)
      f.box(flat, '#5f666b', u, 2, 0.1, 2.6, 3.4, 0.16)
      f.box(flat, '#7a8186', u, 6.8, 0.1, 1.2, 0.8, 0.16)
    })
  }
  for (let f of k.prism('flat', '#4fa7a3', [[-242.2, 14.1], [-239.2, 12.5], [-230.4, 19.5], [-224.3, 18.7], [-225.9, 3], [-242.2, 3]], 4.4, 12, '#5d8f8c')) {
    for (let y = 4.9; y < 12; y += 0.6) f.band(flat, '#3f908d', y, y + 0.07, 0.03, 0.12)
    f.band(flat, '#cfe0de', 11.9, 12.15, 0.05, 0.25)
    if (f.len > 6) f.box(flat, '#24292c', f.len * 0.4, 8.2, 0.05, 2, 0.6, 0.12)
  }
  let bands = [[4.4, 5, '#23253a'], [6, 6.5, '#2b5c92'], [7.2, 7.6, '#58a5c2'], [8.4, 8.9, '#a65334'], [10, 10.3, '#3b2b36'], [11.2, 11.7, '#b9c14a'], [12.4, 12.7, '#2e5f9a'], [12.9, 13.7, '#4da36a'], [15, 16, '#a9b04c']]
  for (let f of k.prism('glass', '#9dbcbb', [[-249.6, 19.4], [-248.6, 26.4], [-241.8, 25.5], [-242.7, 18.4]], 0, 16, '#3a3e3a')) {
    f.curtain(k, '#9dbcbb', '#2d3133', 0.1, 15.9, 1.4, [3, 9.4, 14.3])
    for (let [a, b, c] of bands) f.band(flat, c, a, b, 0.14, 0.12)
    f.band(flat, '#26292b', 15.95, 16.2, 0.15, 0.5)
    if (f.nz > 0.8) {
      f.box(flat, '#1f2224', f.len / 2, 1.6, 0.2, 3.8, 3, 0.1)
      for (let j of [-0.9, 0.9]) f.box(k.glass, '#6d8b8f', f.len / 2 + j, 1.5, 0.27, 1.55, 2.7, 0.06)
      f.sign('MANCHESTER ACADEMY', f.len / 2, 4.7, 0.36, 6.2, 0.62, '#23253a', '#ffffff')
    }
  }
  for (let i = 0; i < 9; i++) flat.cyl('#b4b8ba', -260 + i * 3.4, 0.5, 29.6 - i * 0.42, 0.11, 1, 0.11, 8)
  k.finish()
}
