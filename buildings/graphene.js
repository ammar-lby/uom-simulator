// National Graphene Institute (OSM 172821442). Photo: black mirror-finish steel veil, two long slot windows
// wrapping the corner, bright glazed first floor over a dark band, perforated crown sloping to the south.
import { Kit, solidRing, box4 } from './kit'
export default function graphene() {
  let k = new Kit(), { flat } = k, H = 21
  const steel = '#474c52'
  solidRing(172821442, H)
  for (let f of k.prism('flat', '#25282c', box4(280.6, 148.6, 325.7, 189.4), 0, 8.2)) {
    f.curtain(k, '#6f8f86', '#2b2e32', 0.1, 3.4, 1.7)
    f.curtain(k, '#a8b9bb', '#23262a', 4.6, 8, 1.7)
  }
  for (let f of k.prism('flat', steel, box4(279.7, 147.8, 326.5, 190.2), 8.2, H, '#4a4e53')) {
    f.steps(2.35, (u, w) => {
      for (let y = 8.2; y < H + 2; y += 2.15) f.box(flat, '#5a6067', u, y, 0.03, w, 0.05, 0.1)
      f.box(flat, '#5a6067', u - w / 2, 14.6, 0.03, 0.05, 12.8, 0.1)
      for (let y = 9.3; y < H; y += 2.15) if ((Math.round(y) * 5 + Math.round(u)) % 3) f.plane(flat, (Math.round(y + u) % 2) ? '#4f555c' : '#41464b', u, y, 0.02, w, 2.1)
      // Perforated crown
      for (let j = -2; j <= 2; j++) f.box(flat, '#6a7078', u + j * 0.45, H + 0.9, -0.05, 0.13, 1.8, 0.1)
    })
    f.band(flat, '#7a8088', H + 1.75, H + 1.95, 0, 0.25)
    let side = f.len > 45
    for (let [y, a, b] of [[10.4, 0.6, side ? 26 : 15], [15.4, 0.6, side ? 22 : 17], [10.4, f.len - 9, f.len - 3], [15.4, f.len - 9, f.len - 3]]) {
      f.band(flat, '#111316', y - 0.35, y + 2.45, 0.05, 0.12, a, b)
      f.curtain(k, '#8d93b4', '#15171a', y, y + 2, 1.5, [], 0.1, a + 0.4, b - 0.4)
    }
    for (let i = 0; i < 9; i++) f.box(flat, '#14161a', f.len * 0.62 + i * 0.75 - 3, 13.4, 0.25, 0.22, 7, 0.5)
  }
  let front = k.prism('flat', '#25282c', box4(279.5, 147.2, 292, 148.6), 3.5, 4.7).find((f) => f.nz < -0.9)
  front.sign('NATIONAL GRAPHENE INSTITUTE', front.len / 2, 4.1, 0.08, 11.6, 0.9, '#25282c', '#eef0f0')
  for (let i = 0; i < 4; i++) flat.box('#767c83', 288 + i * 9, H + 1.2, 168, 5, 2.4, 12)
  k.finish()
}
