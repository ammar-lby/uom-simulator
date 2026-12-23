// Alan Gilbert Learning Commons (OSM 216684105). Photo: recessed glazed ground floor, standing-seam zinc
// bands above and below a two-storey glass strip, magenta, plum and yellow panels, clear glazed corner.
import { Kit, footprint, solidRing } from './kit'
import { rand } from '../world'
export default function gilbert() {
  let k = new Kit(), { flat, glass } = k
  const zinc = '#a9b9c2', seam = '#8799a3'
  solidRing(216684105, 18)
  let r = footprint(216684105).r[0]
  let ring = [r[0], r[7], r[12], r[17]]
  for (let f of k.prism('flat', '#30383d', ring, 0, 4.4)) f.curtain(k, '#5a6c62', '#262c30', 0.1, 4.3, 1.9, [2.9])
  let cols = ['#a3213f', '#c22f5c', '#7c2350', '#d8b13a', '#e0d9d2', '#8e2e6b', '#5b2f66']
  for (let f of k.prism('glass', '#5d93a6', ring, 4.4, 17.8, '#77818a')) {
    for (let [a, b] of [[4.4, 7.1], [14.1, 17.9]]) {
      f.band(flat, zinc, a, b, 0.16, 0.34)
      f.steps(0.8, (u) => f.box(flat, seam, u, (a + b) / 2, 0.37, 0.07, b - a, 0.1))
    }
    f.curtain(k, '#5d93a6', '#33424a', 7.1, 14.1, 2.05, [9.5, 11.8])
    let road = f.nz > 0.9, from = road ? 1 : 1, to = f.len - (road ? 9 : 8)
    if (road) (from = 9), (to = f.len - 0.6)
    f.steps(0.68, (u) => {
      if (rand() < 0.2) return
      let c = cols[Math.floor(rand() * cols.length)]
      for (let [y, h] of [[8.3, 2.1], [10.65, 2.1], [12.95, 2.1]])
        if (rand() < 0.86) f.box(flat, c, u, y, 0.16, 0.5, h, 0.06)
    }, from, to)
    if (!road) for (let y of [9.6, 13.4]) for (let j = 0; j < 3; j++) f.band(flat, '#c4ced3', y, y + 0.05, 0.6 + j * 0.3, 0.16, from, to)
    if (road) f.sign('ALAN GILBERT LEARNING COMMONS', f.len / 2, 5.75, 0.46, 19, 1.2, '#a9b9c2', '#2c2140')
  }
  // Stair and plant tower at the back
  k.prism('flat', '#8b9aa3', [[-101.9, -44], [-101.5, -37], [-94, -37], [-94, -43.6]], 0, 23)
  k.finish()
}
