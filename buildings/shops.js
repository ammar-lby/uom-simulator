// Shopfronts and café tables for University Green. Lettering is plain; no logos.

// A shopfront on a wall between u0 and u1.
export function shopfront(k, f, u0, u1, name, { bg = '#26282c', fg = '#ffffff', y = 3.55, h = 0.8, inside = '#d9a765', frame = '#1e2125', font } = {}) {
  let m = (u0 + u1) / 2, w = u1 - u0, top = y - h / 2
  f.box(k.flat, inside, m, top / 2 + 0.2, 0.02, w - 0.3, top - 0.4, 0.1)
  f.curtain(k, '#65777c', frame, 0.35, top, 1.7, [2.5], 0.16, u0 + 0.15, u1 - 0.15)
  // Counters and lights glimpsed through the glass
  for (let i = 0; i < w / 2.2; i++) f.box(k.flat, i % 2 ? '#7c4f2f' : '#efe3c8', u0 + 1 + i * 2.2, 0.95, 0.22, 1.2, 0.7, 0.05)
  f.box(k.flat, frame, m, 0.18, 0.2, w, 0.36, 0.3)
  f.box(k.flat, frame, u1 - 1.3, 1.25, 0.26, 1.25, 2.5, 0.08)
  f.box(k.glass, '#93abb0', u1 - 1.3, 1.3, 0.31, 1, 2.1, 0.05)
  if (bg) f.box(k.flat, bg, m, y, 0.3, w - 0.1, h + 0.12, 0.34)
  let tw = Math.min(w - 0.5, name.length * h * 0.62)
  if (name.trim()) f.sign(name, m, y, bg ? 0.49 : 0.34, tw, h * 0.94, null, fg, font)
  if (bg) {
    // Hanging sign
    f.box(k.flat, bg, u0 + 0.35, y - 0.1, 0.95, 0.08, 0.75, 0.85)
  }
}
export function tables(k, f, u0, u1, out, colour) {
  f.steps(2.4, (u) => {
    let [x, z] = f.at(u, out)
    k.flat.cyl('#4a4d52', x, 0.37, z, 0.05, 0.74, 0.05, 6)
    k.flat.cyl('#d9d4c8', x, 0.76, z, 0.42, 0.05, 0.42, 12)
    for (let s of [-0.72, 0.72]) {
      f.box(k.flat, colour, u + s, 0.45, out, 0.46, 0.08, 0.46)
      f.box(k.flat, colour, u + s * 1.28, 0.72, out, 0.06, 0.5, 0.46)
    }
  }, u0, u1)
}
