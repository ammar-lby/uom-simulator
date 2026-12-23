// Mancunian Way: the elevated motorway over Oxford Road, on its real alignment. Heights are typical clearances.
import { Kit, Face } from './kit'
import { data, block, onRoad } from '../world'
export default function mancunian() {
  let k = new Kit(), { flat } = k
  for (let [line, h0, h1] of data.flyover) {
    let main = h0 == h1, W = main ? 8.6 : 5.4, len = 0, total = 0, next = 12
    for (let i = 1; i < line.length; i++) total += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    for (let i = 1; i < line.length; i++) {
      let f = new Face(...line[i - 1], ...line[i])
      // Short steps keep ramps smooth
      let n = main ? 1 : Math.ceil(f.len / 5)
      for (let j = 0; j < n; j++) {
        let u = ((j + 0.5) * f.len) / n, w = f.len / n, t = (len + u) / total,
          y = h0 + (h1 - h0) * t, tilt = main ? 0 : Math.atan2(h1 - h0, total)
        let [x] = f.at(u)
        if (x > 830) continue
        f.box(flat, '#5f6068', u, y, 0, w + 0.7, 0.16, W, tilt)
        f.box(flat, '#b3aea4', u, y - 0.55, 0, w + 0.7, 0.95, W + 0.5, tilt)
        if (main) f.box(flat, '#99948b', u, y - 1.25, 0, w + 0.5, 0.6, W * 0.55, tilt)
        for (let s of [-1, 1]) {
          f.box(flat, '#c8c3b8', u, y + 0.35, (s * W) / 2, w + 0.7, 0.8, 0.3, tilt)
          f.box(flat, '#7d858c', u, y + 1.05, (s * W) / 2, w + 0.7, 0.09, 0.09, tilt)
        }
        if (main) for (let v = 2; v < f.len; v += 9) f.box(flat, '#efeade', v, y + 0.1, 0, 3, 0.03, 0.16)
        if (y < 2.5) {
          let c = [[-w / 2, -W / 2], [w / 2, -W / 2], [w / 2, W / 2], [-w / 2, W / 2]].map(([a, b]) => f.at(u + a, b))
          block([c], Math.max(0.6, y + 1))
          f.box(flat, '#a9a49a', u, y / 2 - 0.4, 0, w + 0.4, Math.max(0.1, y), W)
        }
      }
      while (next < len + f.len) {
        let u = next - len, t = next / total, y = h0 + (h1 - h0) * t, [x, z] = f.at(u)
        next += 21
        if (x > 830 || y < 3 || onRoad(x, z, 2.5)) continue
        f.box(flat, '#aaa59b', u, y - 1.5, 0, 1.5, 0.9, W * 0.9)
        for (let s of main ? [-1, 1] : [0]) {
          let [a, b] = f.at(u, s * W * 0.26)
          flat.cyl('#a19c92', a, (y - 1.8) / 2, b, 0.62, y - 1.8, 0.62, 12)
          block([[[a - 0.6, b - 0.6], [a + 0.6, b - 0.6], [a + 0.6, b + 0.6], [a - 0.6, b + 0.6]]], 4)
        }
      }
      len += f.len
    }
  }
  k.finish()
}
