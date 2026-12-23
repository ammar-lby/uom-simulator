// Alliance Manchester Business School (OSM 369586586).
// Seen in photos: glazed box to Oxford Road under purple, magenta and amber glass fins; dark recessed
// ground floor; brick-banded cantilevers to the south; 1970s brick slabs with round glazed stairs on Booth Street.
import { Kit, box4, solidRing, faces } from './kit'
import { rand, pi } from '../world'
const brick = '#a94f38', dark = '#23272d', pane = '#3f6d72', white = '#d8dcda'
export default function ambs() {
  let k = new Kit(), { flat, glass } = k
  solidRing(369586586, 17)

  // Oxford Road glass box over a set-back ground floor
  let base = k.prism('flat', '#33383c', box4(258.5, -4, 321.6, 11.6), 0, 4.6)
  let up = k.prism('glass', pane, box4(257.2, -4, 323.4, 14.2), 4.6, 17.3, '#4c5055')
  let front = up.find((f) => f.nz > 0.9), east = up.find((f) => f.nx > 0.9)
  let shop = base.find((f) => f.nz > 0.9)
  shop.curtain(k, '#38565b', dark, 0.1, 4.5, 2.2, [3.1])
  base.find((f) => f.nx > 0.9).curtain(k, '#38565b', dark, 0.1, 4.5, 2.2, [3.1])
  for (let i = 0; i < 9; i++) shop.box(k.brick, brick, 4 + i * 7.2, 2.3, 0.1, 1.5, 4.4, 0.35)
  for (let f of [front, east]) {
    f.curtain(k, pane, '#2b3339', 4.6, 17.3, 1.62, [5.7, 8.7, 13])
    f.band(flat, '#1f4446', 4.62, 5.66, 0.1, 0.08)
    f.band(flat, dark, 17.2, 17.62, 0.1, 0.5)
    f.steps(8.1, (u) => f.box(flat, '#54595c', u - 3.8, 2.3, -1.2, 0.34, 4.6, 0.34))
  }
  // Fins run in loose colour clusters, as on the real front
  let hues = ['#8f2f86', '#6d2c82', '#b0408f', '#c9762a', '#a23d7c', '#7b3a96', '#8a3b2c', '#d08a35'], hue = 0
  for (let u = 3.6, n = 0; u < front.len - 1.2; u += 0.54, n++) {
    if (n % 3 == 0) hue = Math.floor(rand() * hues.length)
    let c = hues[(hue + (rand() < 0.16 ? 1 : 0)) % hues.length]
    for (let j = 0; j < 3; j++) front.box(flat, c, u, 10.15 + j * 2.88, 0.52, 0.055, 2.82, 0.62)
  }
  // Entrance: black fascia and a pair of drum doors
  front.box(flat, '#17191d', 20, 5.15, 0.3, 15, 1.3, 0.5)
  front.sign('Alliance Manchester Business School', 20, 5.15, 0.57, 13.6, 1.02, '#17191d', '#f4f2ee', 'bold 70px Arial')
  for (let u of [17.6, 22.4]) {
    let [x, z] = front.at(u, -1.4)
    flat.cyl('#14161a', x, 3.55, z, 1.9, 0.9, 1.9, 20)
    glass.cyl('#5c8488', x, 1.55, z, 1.75, 3.1, 1.75, 20)
    for (let i = 0; i < 8; i++)
      flat.box('#14161a', x + 1.77 * Math.cos((i * pi) / 4), 1.55, z + 1.77 * Math.sin((i * pi) / 4), 0.1, 3.1, 0.1)
  }

  // South side: tall glass base, three brick bands with ribbon glazing hanging over it
  k.prism('flat', dark, box4(254.9, 9.4, 257.3, 14.6), 0, 17.4)
  let low = k.prism('glass', pane, [[256.4, 9.4], [256.8, -34], [262, -34], [262, 9.4]], 0, 8.1)
  let west = low.find((f) => f.nx < -0.9)
  west.curtain(k, pane, dark, 0.1, 8, 1.7, [3.4])
  let wing = k.prism('flat', '#2b2f35', [[251.9, 9.4], [252.9, -36], [268, -36], [268, 9.4]], 8, 17.2)
  for (let f of wing) {
    if (f.nx > 0.9) continue
    for (let [a, b] of [[8, 9.5], [11.6, 12.9], [15.2, 17.4]]) f.band(k.brick, brick, a, b, 0.12, 0.3)
    for (let [a, b] of [[9.5, 11.6], [12.9, 15.2]]) f.curtain(k, '#4c7076', white, a, b, 1.6)
  }

  // Middle of the block: brick decks with ribbons
  let mid = k.prism('brick', brick, [[268, -4], [259.1, -36], [259.1, -80], [267.9, -80.2], [268.9, -120], [269.6, -146], [305, -151], [305, -4]], 0, 12.6)
  for (let f of mid) {
    if (f.nx > 0.7 || f.len < 6) continue
    for (let y of [1.4, 5.3, 9.2]) f.curtain(k, '#40545c', white, y, y + 1.6, 1.7)
    f.band(flat, '#8d8a84', 12.4, 12.8, 0.1, 0.4)
  }

  // Booth Street West slabs, stepping down towards the hotel
  for (let [z0, z1, h] of [[-4, -70, 31.5], [-78, -112, 28], [-119, -152.5, 25]]) {
    let slab = k.prism('brick', brick, box4(304.6, z1, 323.4, z0), 0, h, '#77726c')
    for (let f of slab) {
      if (Math.abs(f.nx) < 0.9) continue
      let street = f.nx > 0, u0 = street ? 5.6 : 1.5, u1 = f.len - (street ? 1 : 1.5)
      if (street) {
        f.band(flat, '#2e3134', 0.1, 4.3, 0.05, 0.2)
        f.curtain(k, '#4b6a70', dark, 0.3, 3.9, 2.6, [3], 0.1)
        f.band(flat, '#6f6a66', 4.3, 4.9, 0.2, 0.5)
        f.steps(1.05, (u, w, i) => f.box(flat, '#c9ccc9', u, 8.4, 0.2, 0.16, 1.9, 0.12, i % 2 ? 0.5 : -0.5), u0, u1)
        f.band(flat, '#4a4d50', 7.4, 9.4, 0.08, 0.1, u0, u1)
      }
      for (let y = street ? 10.7 : 13.6; y + 1.6 < h - 0.6; y += 3.02) {
        f.box(glass, '#4d6470', (u0 + u1) / 2, y + 0.8, 0.06, u1 - u0, 1.55, 0.1)
        f.steps(1.75, (u, w, i) => {
          f.box(flat, white, u - w / 2, y + 0.8, 0.13, 0.1, 1.55, 0.14)
          if ((i * 7 + Math.round(y)) % 4 == 0) f.box(flat, '#dfe3e1', u, y + 0.8, 0.1, w * 0.92, 1.45, 0.08)
        }, u0, u1)
        for (let yy of [y, y + 1.58]) f.band(flat, white, yy - 0.05, yy + 0.05, 0.13, 0.16, u0, u1)
      }
      f.band(flat, '#8f8a83', h - 0.25, h + 0.2, 0.1, 0.45)
    }
    // Stair tower: blank brick with slot windows, and the round glazed stair beside it
    let core = k.prism('brick', '#b05a41', box4(310, z0 - 4.4, 321.4, z0 + 0.5), 0, h + 4)
    let end = core.find((f) => f.nz > 0.9)
    end.box(k.brick, '#9c4833', 4.6, h / 2 + 3, 0.35, 3.4, h + 5, 0.7)
    for (let y = 19; y < h; y += 3) end.window(k, 8.9, y, 1.1, 1.5, '#2c3036', [0, 0])
    let x = 323.6, zz = z0 - 2.7
    glass.cyl('#4f7f94', x, h / 2 + 0.4, zz, 2.3, h + 0.8, 2.3, 20)
    for (let y = 2.2; y < h; y += 2.4) flat.cyl('#2d3a44', x, y, zz, 2.37, 0.13, 2.37, 20)
    for (let i = 0; i < 10; i++)
      flat.box('#2d3a44', x + 2.34 * Math.cos((i * pi) / 5), h / 2, zz + 2.34 * Math.sin((i * pi) / 5), 0.08, h, 0.08)
    flat.cyl('#24292e', x, h + 1, zz, 2.55, 0.5, 2.55, 20)
    for (let i = 0; i < 4; i++) flat.box('#6d7176', 309 + i * 3, h + 1, z1 + 8 + (i % 2) * 5, 2.2, 2, 4)
  }
  // Links between the slabs
  for (let [a, b] of [[-78, -70], [-119, -112]]) {
    let link = k.prism('brick', '#8e4230', box4(306.5, a, 321.5, b), 0, 19)
    for (let f of link) if (f.nx > 0.9) f.curtain(k, '#47666f', dark, 5, 18, 1.6, [8, 11, 14])
  }
  k.finish()
}
