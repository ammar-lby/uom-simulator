// The collision maths, checked without a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import { inside, closest, area, Grid } from '../campus-toolkit/src/geom.js'

const square = [[0, 0], [10, 0], [10, 10], [0, 10]]
const courtyard = [[3, 3], [7, 3], [7, 7], [3, 7]]

test('a point in a footprint is solid, and one outside is not', () => {
  assert.equal(inside([square], 5, 5), true)
  assert.equal(inside([square], 11, 5), false)
  assert.equal(inside([square], -0.01, 5), false)
})
test('courtyards are open ground', () => {
  assert.equal(inside([square, courtyard], 5, 5), false)
  assert.equal(inside([square, courtyard], 1, 1), true)
})
test('closest point on a wall clamps to its ends', () => {
  assert.deepEqual(closest(5, 4, 0, 0, 10, 0), [5, 0, 16])
  assert.deepEqual(closest(13, 4, 0, 0, 10, 0), [10, 0, 25])
  assert.deepEqual(closest(3, 4, 0, 0, 0, 0), [0, 0, 25])
})
test('area is signed by winding order', () => {
  assert.equal(Math.abs(area(square)), 100)
  assert.equal(area(square), -area([...square].reverse()))
})
test('the grid finds shapes in every cell they touch and nowhere else', () => {
  let g = new Grid(12), item = {}
  g.add(item, -5, -5, 30, 5)
  for (let x of [-5, 0, 13, 29]) assert.ok(g.at(x, 0).includes(item), 'missed at ' + x)
  assert.equal(g.at(200, 200).length, 0)
})
test('the grid agrees with a full scan', () => {
  let g = new Grid(12), all = []
  for (let i = 0; i < 300; i++) {
    let x = ((i * 73) % 400) - 200, z = ((i * 131) % 400) - 200, r = [[x, z], [x + 9, z], [x + 9, z + 6], [x, z + 6]]
    all.push(r)
    g.add(r, x, z, x + 9, z + 6)
  }
  for (let i = 0; i < 2000; i++) {
    let x = ((i * 37.7) % 400) - 200, z = ((i * 91.3) % 400) - 200
    assert.equal(g.at(x, z).some((r) => inside([r], x, z)), all.some((r) => inside([r], x, z)))
  }
})
