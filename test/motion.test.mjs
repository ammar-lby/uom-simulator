import test from 'node:test'
import assert from 'node:assert/strict'
import { follow, busAt, relative, impact, BUS } from '../motion.js'

const straight = () => 40

test('easing ends in the same place at any frame rate', () => {
  let run = (fps) => {
    let x = 0
    for (let i = 0; i < fps; i++) x += (1 - x) * follow(3, 1 / fps)
    return x
  }
  for (let fps of [24, 30, 60, 144]) assert.ok(Math.abs(run(fps) - (1 - Math.exp(-3))) < 1e-9, fps + ' fps')
})
test('buses keep left, and opposite directions use opposite lanes', () => {
  for (let t = 0; t < 400; t += 17) {
    assert.ok(busAt(0, t, straight).z < 40)
    assert.ok(busAt(1, t, straight).z > 40)
  }
})
test('buses move at their stated speed and stay on the loop', () => {
  let a = busAt(1, 10, straight), b = busAt(1, 11, straight)
  assert.ok(Math.abs(Math.abs(a.x - b.x) - BUS.speed) < 1e-9)
  for (let i = 0; i < 6; i++) for (let t = 0; t < 2000; t += 13) {
    let { x } = busAt(i, t, straight)
    assert.ok(x >= BUS.start && x <= BUS.start + BUS.loop)
  }
})
test('standing in front of a bus throws you forwards', () => {
  for (let i of [0, 1]) {
    let bus = busAt(i, 50, straight), hit = impact(bus, bus.x + bus.dir * 5, bus.z)
    assert.equal(hit.front, true)
    assert.equal(Math.sign(hit.vx), bus.dir)
    assert.ok(hit.vy > 0)
  }
})
test('the pavement, the roof and the road behind are safe', () => {
  let bus = busAt(0, 50, straight)
  assert.equal(impact(bus, bus.x, 40 - 6), null)
  assert.equal(impact(bus, bus.x, bus.z, BUS.height + 0.1), null)
  assert.equal(impact(bus, bus.x - bus.dir * 7, bus.z), null)
})
test('the hit box follows a bend in the road', () => {
  let bend = (x) => 40 + x * 0.2, bus = busAt(0, 50, bend)
  assert.ok(Math.abs(relative(bus, bus.x + 5, bus.z + 1).side) < 1e-6)
})
