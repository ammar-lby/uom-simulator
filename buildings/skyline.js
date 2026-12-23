// Backdrop only: hazy city blocks carry the view on towards the centre, past the end of the playable map.
// These are not real footprints and cannot be reached.
import { Kit, box4 } from './kit'
import { rand, roadZ } from '../world'
export default function skyline() {
  let k = new Kit(), { flat } = k, z0 = roadZ(800)
  flat.box('#818493', 1010, -0.03, z0, 420, 0.06, 8.6)
  for (let x = 712; x < 1060; x += 35)
    for (let z = -430; z < 430; z += 37) {
      if (Math.abs(z - z0) < 24 || rand() < 0.16) continue
      let h = 13 + rand() * 20 + (x > 780 && rand() < 0.13 ? 30 + rand() * 60 : 0), w = 22 + rand() * 9, d = 22 + rand() * 9,
        c = ['#a05a46', '#b98d6c', '#8d8f94', '#c2b8a6', '#7d8790'][Math.floor(rand() * 5)]
      for (let f of k.prism(rand() < 0.3 ? 'glass' : 'flat', c, box4(x - w / 2, z - d / 2, x + w / 2, z + d / 2), 0, h))
        if (f.nx < -0.9 || Math.abs(f.nz) > 0.9)
          for (let y = 2.4; y < h - 1; y += 3.7) f.band(k.glass, '#4b5b6a', y, y + 1.7, 0.05, 0.08, 1, f.len - 1)
    }
  k.finish()
}
