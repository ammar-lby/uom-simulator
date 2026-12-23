// Alliance Manchester Business School (OSM 369586586).
// Seen in photos: glazed box to Oxford Road under purple, magenta and amber glass fins; dark recessed ground floor of
// shops; brick-banded cantilever over tall glazed units facing University Green; 1970s brick slabs with round glazed
// stairs on Booth Street West. The school's own entrance is at the far end, under more fins, facing the hotel plaza.
import { Kit, Face, box4, solidRing } from './kit'
import { shopfront, tables } from './shops'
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
  base.find((f) => f.nx > 0.9).curtain(k, '#38565b', dark, 0.1, 4.5, 2.2, [3.1])
  // Units 8 to 12 along Oxford Road, by x position
  for (let [a, b, name, o] of [
    [267.5, 284.5, 'PRET A MANGER', { bg: '#6d1a2b' }],
    [286, 295, 'INSOMNIA COOKIES', { bg: '#4b2a78' }],
    [295.8, 305, 'YOYO', { bg: '#20242a', fg: '#ffd35c' }],
    [306.5, 321, 'CO-OP FOOD', { bg: '#0d8fae' }],
  ]) shopfront(k, shop, a - 258.5, b - 258.5, name, { y: 3.75, ...o })
  for (let u of [8.2, 26.8, 47.2]) shop.box(k.brick, brick, u, 2.3, 0.1, 1.1, 4.4, 0.35)
  for (let f of [front, east]) {
    f.curtain(k, pane, '#2b3339', 4.6, 17.3, 1.62, [5.7, 8.7, 13])
    f.band(flat, '#1f4446', 4.62, 5.66, 0.1, 0.08)
    f.band(flat, dark, 17.2, 17.62, 0.1, 0.5)
    f.steps(8.1, (u) => f.box(flat, '#54595c', u - 3.8, 2.3, -1.2, 0.34, 4.6, 0.34))
  }
  // Fins run in loose colour clusters, as on the real front
  let hues = ['#8f2f86', '#6d2c82', '#b0408f', '#c9762a', '#a23d7c', '#7b3a96', '#8a3b2c', '#d08a35']
  let fins = (f, u0, u1, y0, y1, skip = () => false) => {
    let hue = 0, h = (y1 - y0) / 3
    for (let u = u0, n = 0; u < u1; u += 0.54, n++) {
      if (n % 3 == 0) hue = Math.floor(rand() * hues.length)
      if (skip(u)) continue
      let c = hues[(hue + (rand() < 0.16 ? 1 : 0)) % hues.length]
      for (let j = 0; j < 3; j++) f.box(flat, c, u, y0 + (j + 0.5) * h, 0.52, 0.055, h - 0.06, 0.62)
    }
  }
  fins(front, 3.6, front.len - 1.2, 8.7, 17.35)

  // Main entrance on the plaza side
  solidRing(369586586, 15)
  let back = k.prism('glass', pane, [[269.6, -146], [324.4, -154], [324.4, -138], [269.3, -136.5]], 0, 14.6, '#4c5055').find((f) => f.nz < -0.9)
  back.curtain(k, pane, '#2b3339', 0.1, 14.6, 1.7, [3.2, 6.2, 10.4])
  back.band(flat, dark, 14.4, 14.9, 0.1, 0.5)
  let mid0 = back.len / 2
  fins(back, 1.4, back.len - 1.2, 6.4, 14.4, (u) => Math.abs(u - mid0) < 6)
  back.box(flat, '#17191d', mid0, 4.7, 0.3, 17, 1.4, 0.5)
  back.sign('Alliance Manchester Business School', mid0, 4.7, 0.57, 15.4, 1.12, '#17191d', '#f4f2ee', 'bold 70px Arial')
  for (let u of [mid0 - 3, mid0 + 3]) {
    let [x, z] = back.at(u, 1.1)
    flat.cyl('#14161a', x, 3.4, z, 2, 0.95, 2, 20)
    glass.cyl('#5c8488', x, 1.5, z, 1.8, 3, 1.8, 20)
    for (let i = 0; i < 8; i++)
      flat.box('#14161a', x + 1.82 * Math.cos((i * pi) / 4), 1.5, z + 1.82 * Math.sin((i * pi) / 4), 0.1, 3, 0.1)
  }
  for (let u of [7, 16, 39, 48]) {
    let [x, z] = back.at(u, 6.5)
    flat.box('#5b5f62', x, 0.25, z, 5, 0.5, 1.6, 0, back.ry)
    for (let i = 0; i < 9; i++) flat.orb(['#5d8f3b', '#7fa544', '#8a5aa8'][i % 3], x - 2 + i * 0.5, 0.65, z + (i % 2) * 0.4 - 0.2, 0.42, 0.34, 0.42, 0, i)
  }

  // South side: tall glass base, three brick bands with ribbon glazing hanging over it
  k.prism('flat', dark, box4(254.9, 9.4, 257.3, 14.6), 0, 17.4)
  // u runs from the far end (z = -80) towards Oxford Road
  let green = new Face(258.8, -80, 258.8, 9.4)
  k.prism('flat', '#26292d', [[259, 9.4], [259, -80], [266, -80], [266, 9.4]], 0, 8.2)
  green.curtain(k, pane, dark, 0.1, 8.1, 1.75, [3.3])
  green.band(flat, '#4a4640', 5.3, 6.5, 0.16, 0.2)
  for (let y = 5.4; y < 6.5; y += 0.18) green.band(flat, '#6b655c', y, y + 0.05, 0.28, 0.05)
  let at = (z) => z + 80
  for (let [a, b, name, o] of [
    [-5, 8.6, 'JAPES', { bg: null, inside: '#c7793f' }],
    [-21, -6, 'BOLD STREET COFFEE', { bg: null, inside: '#e2c79a' }],
    [-44.5, -23, 'NAVARRO LOUNGE', { bg: null, fg: '#cdeedd', inside: '#5a7d4c' }],
    [-59.5, -46, 'BLACKWELL’S BOOKSHOP', { bg: null, inside: '#274a72', font: 'bold 74px Georgia' }],
    [-69.5, -60, 'CAFFÈ NERO', { bg: '#2f86b5', inside: '#6f4a33' }],
  ]) shopfront(k, green, at(a), at(b), name, { y: 4.35, h: 1, ...o })
  // Tables outside, café windbreaks and planting along the green
  tables(k, green, at(-43), at(-25), 2.6, '#eceae2')
  tables(k, green, at(-20), at(-8), 2.6, '#33363b')
  tables(k, green, at(-69), at(-57), 2.6, '#6b4a34')
  for (let z of [-68, -64.4, -60.8]) {
    green.box(flat, '#2f86b5', at(z), 0.62, 4.2, 2.9, 0.95, 0.06)
    green.sign('CAFFÈ NERO', at(z), 0.66, 4.25, 2.4, 0.62, '#2f86b5', '#ffffff')
  }
  green.box(flat, '#8d2f2a', at(-31), 0.55, 4.4, 0.75, 1.1, 0.1)
  for (let z = -76; z < 4; z += 11.5) {
    green.box(flat, '#5b5f62', at(z), 0.22, 6.6, 8.6, 0.44, 1.7)
    for (let i = 0; i < 15; i++) {
      let [x, zz] = green.at(at(z) - 3.9 + i * 0.56, 6.6 + ((i * 7) % 5) * 0.2 - 0.4)
      flat.orb(['#5d8f3b', '#7fa544', '#b9975a', '#8a5aa8'][i % 4], x, 0.62, zz, 0.42, 0.3 + (i % 3) * 0.1, 0.42, 0, i)
    }
  }
  let wing = k.prism('flat', '#2b2f35', [[255.2, 9.4], [256.3, -36], [268, -36], [268, 9.4]], 8.2, 17.2)
  for (let f of wing) {
    if (f.nx > 0.9) continue
    for (let [a, b] of [[8.2, 9.6], [11.6, 12.9], [15.2, 17.4]]) f.band(k.brick, brick, a, b, 0.12, 0.3)
    for (let [a, b] of [[9.6, 11.6], [12.9, 15.2]]) f.curtain(k, '#4c7076', white, a, b, 1.6)
  }

  // Middle of the block: brick decks with ribbons
  k.prism('brick', brick, [[259, -36], [259, -80], [268, -80], [268, -36]], 8.2, 12.6).filter((f) => f.nx < -0.9).forEach((f) => f.curtain(k, '#40545c', white, 9.4, 11.2, 1.7))
  let mid = k.prism('brick', brick, [[266, -4], [266, -80], [267.9, -80.2], [268.9, -120], [269.4, -137], [305, -137], [305, -4]], 0, 12.6)
  for (let f of mid) {
    if (f.nx > 0.7 || f.len < 6 || f.x < 266.5) continue
    for (let y of [1.4, 5.3, 9.2]) f.curtain(k, '#40545c', white, y, y + 1.6, 1.7)
    f.band(flat, '#8d8a84', 12.4, 12.8, 0.1, 0.4)
  }

  // Booth Street West slabs, stepping down towards the hotel
  for (let [z0, z1, h] of [[-4, -70, 31.5], [-78, -112, 28], [-119, -139, 25]]) {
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
