import assert from 'node:assert/strict'
import { createSnowpack } from '../plugins/jalaaapeno/skills/jalaaapeno/assets/snowpack.js'

const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`)
const sum = p => p.depths.reduce((a, b) => a + b, 0)
const patch = options => createSnowpack({ size: 6, segments: 60, wind: [0, 0], ...options })

// Opposite wind rotates the asymmetric seed pattern. Calm cover is unsculpted.
const gust = { wind: [5, 0], seed: 42 }, drifts = patch(gust)
assert.deepEqual(drifts.depths, patch(gust).depths)
assert.notDeepEqual(drifts.depths, patch({ ...gust, seed: 43 }).depths)
assert.deepEqual(drifts.depths, patch({ ...gust, wind: [-5, 0] }).depths.reverse())
assert.ok(Math.max(...drifts.depths) - Math.min(...drifts.depths) > .1)

// The shared diagonal of the two render triangles has height zero, not the bilinear .25.
const bare = patch({ size: 2, segments: 1, depth: 0, ground: (x, z) => x > 0 && z > 0 ? 1 : 0 })
close(bare.sample(0, 0).height, 0)
close(bare.sample(.5, .5).height, .5)
close(bare.sample(2, 1).height, 1)
assert.equal(bare.stamp(0, 0), 0)
assert.equal(bare.revision, 0)

const p = patch(), before = sum(p), first = p.stamp(0, 0)
assert.ok(first > 0 && p.sample(0, 0).height < .3 && p.sample(.3, 0).height > .35)
close((before - sum(p)) * .1 ** 2, first * .7)
assert.ok(p.stamp(0, 0) < first)
for (let i = 0; i < 80; i++) p.stamp(0, 0)
assert.ok(p.stamp(0, 0) < first * .001)
const mark = p.sample(0, 0), rev = p.revision
assert.equal(p.stamp(4, 0), 0)
p.step(90)
assert.equal(p.revision, rev)
assert.deepEqual(p.sample(0, 0), mark)

// Accelerated snowfall closes the rut from below, with a fixed total deposit.
const marked = sum(p)
for (let i = 0; i < 60; i++) {
  p.step(.1, { snowfall: .05 })
  assert.ok(p.sample(0, 0).height <= p.sample(2, 0).height + 1e-6)
}
close(p.sample(0, 0).height, p.sample(2, 0).height)
close((sum(p) - marked) / p.depths.length, .3)
assert.ok(p.sample(0, 0).packed < mark.packed && p.stamp(0, 0) > first * .9)

const ridge = patch({ ground: x => Math.abs(x) < .05 ? .5 : 0 })
const supply = sum(ridge)
ridge.step(1, { wind: [10, 0] })
assert.ok(ridge.sample(.1, 0).depth > ridge.sample(-.1, 0).depth)
close(sum(ridge), supply, .0001)
const track = patch()
track.stamp(0, 0)
const cut = track.sample(0, 0)
track.step(2, { wind: [10, 0] })
assert.ok(track.sample(0, 0).depth > cut.depth && track.sample(0, 0).packed < cut.packed)

// Rate changes within a tick cannot steal fresh snow, including under changing wind.
for (const order of [[.02, 0], [0, .02]]) {
  const area = patch({ depth: 0, exposure: x => x < 0 ? 0 : 1 })
  for (const snowfall of order) area.step(.05, { snowfall, wind: snowfall ? [0, 0] : [-9, 0] })
  close(area.sample(2, 0).depth, .001)
  close(area.sample(-.1, 0).depth, 0)
  area.step(3, { wind: [-9, 0] })
  close(area.sample(-.1, 0).depth, 0)
}
const run = fps => {
  const field = patch(gust)
  field.stamp(.23, -.37)
  for (let i = 0; i < fps; i++) field.step(1 / fps, { snowfall: .005 })
  return field.depths
}
assert.deepEqual(run(30), run(120))
assert.throws(() => patch({ segments: 0 }), RangeError)
assert.throws(() => patch({ depth: -1 }), RangeError)
assert.throws(() => p.step(-1), RangeError)
assert.throws(() => p.stamp(NaN, 0), RangeError)
console.log('Snowpack passed drifts, mesh contact, berms, finite powder, snowfall, shelter, wind and refill')
