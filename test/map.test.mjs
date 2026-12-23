// The baked map and the shipped page.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')
const map = JSON.parse(read('data.json'))
const ids = [...read('buildings/index.js').matchAll(/ids: \[([\d, ]*)\]/g)].flatMap((m) => m[1].split(',').map(Number).filter(Boolean))

test('every building outline is a closed, finite polygon', () => {
  for (let { id, r } of map.b) for (let ring of r) {
    assert.ok(ring.length >= 3, 'building ' + id)
    for (let p of ring) assert.ok(p.length == 2 && p.every(Number.isFinite), 'building ' + id)
  }
})
// One map id can cover several separate blocks, but no block should appear twice
test('no building is drawn twice', () => assert.equal(new Set(map.b.map((b) => b.id + JSON.stringify(b.r))).size, map.b.length))
test('every hand-built landmark stands on a real map footprint, once', () => {
  let known = new Set(map.b.map((b) => b.id))
  assert.ok(ids.length > 15)
  for (let id of ids) assert.ok(known.has(id), 'no footprint for ' + id)
  assert.equal(new Set(ids).size, ids.length)
})
test('the built page works offline', () => {
  let html = read('dist/Manchester Simulator.html')
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|@import|url\(https?:/)
  assert.equal(html, read('docs/index.html'))
})
test('credits and licences ship with the page', () => {
  let html = read('dist/Manchester Simulator.html')
  for (let s of ['Ammar Alnwylaty', 'Matthew Yu', 'OpenStreetMap contributors', 'Stanford Simulator contributors', 'three.js authors']) assert.ok(html.includes(s), s)
})
