import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../plugins/jalaaapeno/skills/jalaaapeno/scripts/graphics.mjs', import.meta.url))
function run(args, status = 0) {
  const r = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })
  if (r.error) throw r.error
  assert.equal(r.status, status, args.join(' ') + '\n' + r.stderr)
  if (status) {
    assert(r.stderr.trim() && !r.stdout.trim(), args.join(' '))
    return
  }
  assert.equal(r.stderr, '')
  return r.stdout
}
const query = (...args) => JSON.parse(run([...args, '--json']))
const ids = rows => rows.map(r => r.id)
const topics = query('--topics')
const {total, results: catalog} = query('--limit', '522')
assert.equal(total, 522)
assert.equal(catalog.length, total)
assert.equal(topics.length, 23)
assert.deepEqual([...new Set(catalog.map(r => r.topic))], topics)
assert.equal(new Set(catalog.map(r => r.term.toLowerCase())).size, total)
for (const [i, r] of catalog.entries()) {
  assert.equal(r.id, String(i + 1).padStart(3, '0'))
  for (const field of ['term', 'topic', 'meaning', 'test']) assert(r[field].trim(), r.id + ' ' + field)
  const source = new URL(r.source)
  assert.equal(source.protocol, 'https:')
  assert(!source.username && !source.password)
}
for (const [id, name] of [['1','GPU instancing'], ['088','Spawn per unit'], ['428','Sprite stacking'], ['512','Register spilling']]) {
  const result = query(id)
  assert.deepEqual(result, {total: 1, results: [catalog[Number(id) - 1]]})
  assert.equal(result.results[0].term, name)
}
assert.deepEqual(ids(query('vSm').results), ['076', '077'])
assert.deepEqual(query('bias', '--topic', 'shadows', '--limit', '2'), {total: 4, results: catalog.slice(64, 66)})
assert.equal(query('088', '--topic', 'shadows').total, 0)
assert.equal(query('523').total, 0)
const snow = {
  'subsurface scattering':'054', skylight:'250', snowdrifts:'513', accumulation:'514',
  deformation:'515', 'crystal grains':'516', glints:'517', powder:'518', snowfall:'519',
  spindrift:'520', refill:'521', 'ice halo':'522'
}
for (const [term,id] of Object.entries(snow)) assert.equal(query(term).results[0].id, id, term)
assert.deepEqual(ids(query('snow','--limit','12').results), Object.values(snow))
assert.deepEqual(ids(query('--topic','Snow','--limit','12').results), Object.values(snow).slice(2))
assert.equal(query('skylight','--topic','Snow').total, 0)
assert.match(run(['--help']), /--plan/)

const plan = (goal, ...flags) => query('--plan', goal, ...flags)
const desktop = ['--style','realistic','--device','desktop']
const measured = ['--fps','60','--p95','14']
const goals = {
  crowds:'503 016 017', materials:'039 041 043', textures:'209 179 184',
  shadows:'249 065 074', particles:'088 096 097', atmosphere:'118 125 124',
  color:'158 148 140', lighting:'263 284 287', reflections:'032 300 304',
  terrain:'011 330 331', foliage:'009 339 342', water:'349 347 343', snow:'250 515 517',
  camera:'369 368', animation:'394 385 390', contact:'395 411',
  sound:'418 420 422', edges:'469 189 474', performance:'492 502'
}
for (const [goal, expected] of Object.entries(goals)) {
  const p = plan(goal, ...desktop, ...measured)
  assert.equal(p.goal, goal)
  assert(p.check.trim() && p.notes.length)
  assert.equal(p.status, 'below budget')
  assert.equal(p.budgetMs, 1000 / 60)
  assert.equal(p.p95Ms, 14)
  assert.deepEqual(p.candidates, expected.split(' ').map(id => catalog[Number(id) - 1]), goal)
}
const neutral = plan('particles')
assert.deepEqual([neutral.style, neutral.device, neutral.budgetMs, neutral.p95Ms, neutral.status],
  ['existing', 'unknown', null, null, 'unmeasured'])
assert.deepEqual(ids(neutral.candidates), ['088'])
const untimed = plan('particles', ...desktop, '--fps', '60')
assert.equal(untimed.status, 'unmeasured')
assert.deepEqual(ids(untimed.candidates), ['088','096'])
for (const [style, device, second] of [['pixel','desktop','427'], ['stylized','desktop','094'],
  ['realistic','mobile','096'], ['realistic','unknown','096']]) {
  const p = plan('particles', '--style', style, '--device', device, ...measured)
  assert.deepEqual(ids(p.candidates), ['088', second])
}
assert.deepEqual(ids(plan('sound','--style','pixel').candidates), ['418'])
assert.deepEqual(ids(plan('snow','--style','pixel').candidates), ['250','436'])
assert.deepEqual(ids(plan('snow','--style','stylized').candidates), ['250','513'])
assert.deepEqual(ids(plan('snow','--style','realistic','--device','mobile',...measured).candidates), ['250','515'])
for (const ms of ['20','21']) {
  const p = plan('particles', ...desktop, '--fps','50','--p95',ms)
  assert.equal(p.status, 'no headroom')
  assert.deepEqual(ids(p.candidates), ['088'])
}
for (const line of ['--bogus', '--limit', '--limit 0', '--limit 1.5', '--topic !!!',
  '--topics bias', '--style pixel', '--plan nope', '--plan camera --style nope',
  '--plan edges --device toaster', '--plan shadows --topic shadows', '--plan camera bias',
  '--plan edges --p95 8', '--plan edges --fps 0', '--plan edges --fps 60 --p95 NaN']) {
  run(line.split(' '), 1)
}
console.log('Graphics catalog, search, 19 goals, style and device choices, frame budgets and invalid inputs passed')
