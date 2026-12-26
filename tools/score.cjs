// A small synthesised soundtrack for the trailer: 120 beats a minute, so every cut can land on a beat.
// score(seconds, events) returns a stereo WAV. Events are ['hit' | 'horn' | 'bee', time].
const RATE = 44100
module.exports = (seconds, events, drumsAt = 4) => {
  const n = Math.ceil(seconds * RATE), L = new Float32Array(n), R = new Float32Array(n), send = new Float32Array(n)
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), end = seconds - 1.6, hit = events.find((e) => e[0] == 'hit')?.[1] ?? 1e9
  let seed = 7
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1
  // The band stops dead for a moment when the bus hits
  const duck = (t) => (t > hit && t < hit + 1 ? 0 : 1)
  const play = (at, len, pan, wet, fn, music = true) => {
    for (let i = Math.max(0, Math.floor(at * RATE)), t0 = i, e = Math.min(n, i + len * RATE); i < e; i++) {
      let v = fn((i - t0) / RATE) * (music ? duck(i / RATE) : 1)
      L[i] += v * (1 - Math.max(0, pan)); R[i] += v * (1 + Math.min(0, pan)); send[i] += v * wet
    }
  }
  const sin = (f, t) => Math.sin(6.28318 * f * t), tri = (f, t) => 1 - 4 * Math.abs(((f * t) % 1) - 0.5)
  // D, A, B minor, G: one chord a bar
  const chords = [[50, 57, 62, 66, 69], [45, 57, 61, 64, 69], [47, 59, 62, 66, 71], [43, 59, 62, 67, 71]]
  for (let bar = 0; bar * 2 < end; bar++) {
    let t = bar * 2, c = chords[bar % 4], full = t >= drumsAt
    for (let [k, m] of c.slice(1).entries())
      for (let d of [-0.06, 0.06])
        play(t, 2.3, d * 9, 0.5, (x) => 0.022 * (tri(hz(m + d), x) + 0.4 * sin(hz(m + 12 + d), x)) * Math.min(1, x / 0.25) * Math.min(1, (2.3 - x) / 0.35))
    for (let s = 0; s < 8; s++) {
      let m = c[1 + [0, 2, 1, 3, 2, 3, 1, 2][s]] + 12
      if (t + s / 4 < end) play(t + s / 4, 0.7, s % 2 ? 0.35 : -0.35, 0.55, (x) => 0.075 * (tri(hz(m), x) + 0.25 * sin(hz(m) * 2, x)) * Math.exp(-x * 7) * Math.min(1, x * 400))
    }
    if (!full) continue
    for (let s of [0, 0.75, 1, 1.75]) if (t + s < end) play(t + s, 0.45, 0, 0, (x) => 0.2 * (sin(hz(c[0] - 12), x) + 0.3 * sin(hz(c[0]), x)) * Math.exp(-x * 4) * Math.min(1, x * 200))
    for (let b = 0; b < 4; b++) {
      let at = t + b / 2
      if (at >= end) break
      play(at, 0.3, 0, 0, (x) => 0.42 * Math.sin(6.28318 * (46 * x + 5.5 * (1 - Math.exp(-x * 28)))) * Math.exp(-x * 11))
      if (b % 2) play(at, 0.2, 0, 0.3, (x) => 0.1 * noise() * Math.exp(-x * 24))
      for (let h of [0, 0.25]) play(at + h, 0.06, 0.25, 0, (x) => (h ? 0.05 : 0.025) * noise() * Math.exp(-x * 70))
    }
  }
  for (let m of [50, 57, 62, 66, 69, 74]) play(end, 1.6, 0, 0.6, (x) => 0.05 * tri(hz(m), x) * Math.exp(-x * 1.8) * Math.min(1, x * 80))
  // The game's own sounds: the horn's two notes, the thud and the bee chime
  for (let [kind, at] of events) {
    if (kind == 'horn') for (let d of [0, 0.34]) play(at + d, 0.26, 0, 0.2, (x) => 0.085 * (Math.sign(sin(370, x)) + Math.sign(sin(466, x))) * 0.6 * Math.min(1, x * 90, (0.26 - x) * 60), false)
    if (kind == 'hit') play(at, 0.6, 0, 0.3, (x) => 0.75 * Math.sin(6.28318 * (48 * x + 4 * (1 - Math.exp(-x * 20)))) * Math.exp(-x * 7) + 0.2 * noise() * Math.exp(-x * 28), false)
    if (kind == 'bee') for (let [i, f] of [1175, 1480, 1760].entries()) play(at + i * 0.08, 0.5, 0, 0.5, (x) => 0.09 * sin(f, x) * Math.exp(-x * 8), false)
  }
  // A short room echo, then a soft limit so nothing clips
  for (let [ch, gaps] of [[L, [1557, 2917, 4481]], [R, [1789, 3221, 4099]]])
    for (let g of gaps) {
      let loop = new Float32Array(n)
      for (let i = g; i < n; i++) ch[i] += 0.16 * (loop[i] = send[i - g] + 0.62 * loop[i - g])
    }
  let out = Buffer.alloc(44 + n * 4)
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16)
  out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(RATE, 24); out.writeUInt32LE(RATE * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34)
  out.write('data', 36); out.writeUInt32LE(n * 4, 40)
  for (let i = 0; i < n; i++) {
    let fade = Math.min(1, (n - i) / (0.5 * RATE))
    out.writeInt16LE(Math.round(32000 * Math.tanh(L[i] * 1.25) * fade), 44 + i * 4)
    out.writeInt16LE(Math.round(32000 * Math.tanh(R[i] * 1.25) * fade), 46 + i * 4)
  }
  return out
}
