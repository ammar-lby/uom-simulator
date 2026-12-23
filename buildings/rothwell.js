// Nancy Rothwell Building, formerly MECD (OSM 419460176). Photo: a very long black block, dense vertical black
// fins at two depths, floor lines behind them, recessed entrance, purple university sign high on the end.
import { Kit, solidRing, box4 } from './kit'
export default function rothwell() {
  let k = new Kit(), { flat } = k, H = 36
  solidRing(419460176, H)
  for (let f of k.prism('flat', '#1c1e21', box4(358.5, 150, 549, 190), 0, 5.2)) f.curtain(k, '#5b7075', '#17191c', 0.1, 5, 2.6, [3.4])
  for (let f of k.prism('glass', '#262c31', box4(356.5, 148, 551, 192), 5.2, H, '#8b8f90')) {
    for (let y = 5.2; y < H; y += 3.85) f.band(flat, '#1f2225', y - 0.35, y + 0.35, 0.08, 0.2)
    f.steps(0.98, (u, w, i) => {
      f.box(flat, '#1b1d20', u, 21, 0.45, 0.24, 32, 0.8)
      if (i % 3 == 0) f.box(flat, '#101214', u + w / 2, 20.4, 0.6, 0.36, 32, 1.05)
    })
    f.steps(11.7, (u) => f.box(flat, '#141618', u, 2.6, -0.4, 0.8, 5.2, 0.8))
    f.band(flat, '#141618', H, H + 1.3, 0.35, 0.6)
    if (f.nz < -0.9) {
      f.sign('MANCHESTER 1824', 10, H - 3.6, 1.12, 13, 4.4, '#6b2c91', '#ffffff', 'bold 62px Georgia')
      f.sign('NANCY ROTHWELL BUILDING', f.len - 100, 4.55, 0.7, 17, 1, '#17191c', '#f1f1ee')
    }
    if (f.nx < -0.9) f.sign('MANCHESTER 1824', 34, H - 3.6, 1.12, 13, 4.4, '#6b2c91', '#ffffff', 'bold 62px Georgia')
  }
  for (let i = 0; i < 12; i++) flat.box(i % 3 ? '#a9adad' : '#6f7476', 372 + i * 14.5, H + 1.4, 170 + (i % 2) * 6, 8, 2.8, 12)
  k.finish()
}
