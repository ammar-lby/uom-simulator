// Alan Turing Building (OSM 334619210). Photo: grey metal-clad blocks with thin ribbon windows, darker
// recessed base, glazed gaps and a tilted white steel frame of solar louvres flying over the roof.
import { Kit, solidRing, box4 } from './kit'
export default function turing() {
  let k = new Kit(), { flat } = k, H = 17.5
  solidRing(334619210, H)
  k.prism('glass', '#4e7d80', box4(170, 219, 188, 279), 0, 14.5, '#9fb0b5')
  for (let [x0, z0, x1, z1] of [[159.9, 210, 173, 284.6], [175, 219.4, 183.6, 279], [185.4, 207.7, 198.3, 283.8]]) {
    for (let f of k.prism('flat', '#2b2d31', box4(x0 + 0.9, z0 + 0.9, x1 - 0.9, z1 - 0.9), 0, 3.9))
      f.curtain(k, '#3f7472', '#23262a', 0.1, 3.7, 1.8, [2.8])
    for (let f of k.prism('flat', '#777b81', box4(x0, z0, x1, z1), 3.9, H, '#5d6166')) {
      for (let y = 4.4; y < H; y += 0.52) f.band(flat, y % 1.04 < 0.52 ? '#868a90' : '#6d7177', y, y + 0.44, 0.05, 0.1)
      for (let y of [6.2, 10.3, 14.4]) {
        f.band(k.glass, '#38505e', y, y + 0.95, 0.09, 0.1, 0.8, f.len - 0.8)
        f.steps(2.6, (u) => f.box(flat, '#2b2f34', u, y + 0.47, 0.15, 0.1, 0.95, 0.08))
        f.band(flat, '#4b4f55', y - 0.1, y, 0.14, 0.2)
      }
    }
  }
  // Solar roof
  let white = '#e7e9e8'
  for (let z of [212, 230, 248, 266, 284]) {
    flat.box(white, 179, 21.6, z, 47, 0.42, 0.42, 0, 0, 0.09)
    for (let x of [163, 179, 195]) flat.box('#c9cdcd', x, 19 + (x - 179) * 0.045, z, 0.24, 5, 0.24)
  }
  for (let i = 0; i < 24; i++) {
    let x = 156.5 + i * 1.95
    flat.box(i % 8 ? '#40506b' : white, x, 21.75 + (x - 179) * 0.09, 248, i % 8 ? 1.15 : 0.35, 0.12, 74, 0, 0, 0.38)
  }
  let end = k.prism('flat', '#2b2d31', box4(174, 217.5, 184.5, 219.2), 0, 4.6).find((f) => f.nz < -0.9)
  end.curtain(k, '#5f9490', '#23262a', 0.1, 3.4, 1.5)
  end.sign('ALAN TURING BUILDING', end.len / 2, 4.05, 0.3, 8.4, 0.9, '#2b2d31', '#f1f1ee')
  k.finish()
}
