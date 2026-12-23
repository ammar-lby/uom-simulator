// Pure motion maths: no rendering and no DOM, so it runs under `npm test`.

// Share of the remaining distance to cover this frame. The result is the same at 30, 60 or 144 frames a second.
export const follow = (rate, dt) => 1 - Math.exp(-rate * dt)

export const BUS = { speed: 8.8, loop: 1360, start: -560, spacing: 227, lane: 1.99, length: 5.65, width: 1.62, height: 4 }

// Where bus i is at a given time. Even buses head for the city, odd ones come back, each keeping left.
export function busAt(i, clock, roadZ) {
  let dir = i % 2 ? -1 : 1,
    s = (clock * BUS.speed + i * BUS.spacing + (i ? 0 : 578)) % BUS.loop,
    x = dir > 0 ? s + BUS.start : BUS.start + BUS.loop - s
  return { x, z: roadZ(x) - BUS.lane * dir, dir, slope: (roadZ(x + 4) - roadZ(x - 4)) / 8 }
}
// Position of a point relative to a bus: `ahead` along its travel, `side` across it.
export function relative(bus, x, z) {
  let dx = x - bus.x
  return { ahead: dx * bus.dir, side: z - bus.z - bus.slope * dx }
}
// null for a miss, otherwise the launch velocity.
export function impact(bus, x, z, height = 0) {
  let { ahead, side } = relative(bus, x, z)
  if (Math.abs(ahead) > BUS.length || Math.abs(side) > BUS.width || height > BUS.height) return null
  let front = ahead > 4.2,
    out = side < 0 ? -1 : 1
  return { front, out, vx: bus.dir * (front ? 12 : 4), vz: out * (front ? 3.4 : 6), vy: front ? 8.2 : 4.4 }
}
