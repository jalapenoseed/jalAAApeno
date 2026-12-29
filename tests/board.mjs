// All records and observations are fixtures. No renderer, movie or network is needed.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {checkBoard, renderBoard} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/board.mjs'
import {check, template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {planGame} from './gameplay-fixture.mjs'
import {audioBoard, fixtureBoard} from './board-fixture.mjs'

function rejected(board, reason, final = false) {
  const errors = checkBoard(board, final)
  assert.ok(Array.isArray(errors) && errors.length && errors.every(e => typeof e === 'string' && e.trim()), reason)
}

for (const board of [fixtureBoard(), audioBoard()]) {
  assert.deepEqual(checkBoard(board), [])
  assert.deepEqual(checkBoard(board, true), [])
  const markdown = renderBoard(board)
  for (const text of [board.title, board.master.prompt, ...Object.values(board.omissions)])
    assert.ok(markdown.includes(text), text)
  // Check within each standalone block, so an ID in a heading cannot satisfy a dependency.
  const sections = markdown.split('\n## ').slice(1)
  assert.equal(sections.length, board.assets.length + 1)
  for (const [i,asset] of [board.master,...board.assets].entries()) {
    const block = sections[i].split('\n').filter(line => line.startsWith('    ')).join('\n')
    for (const text of [board.medium,board.style,board.scale,asset.prompt,...(asset.dependsOn ?? [])])
      assert.ok(block.includes(text), text)
  }
}

const plan = fixtureBoard()
for (const key in plan.review) plan.review[key] = ''
for (const asset of plan.assets) Object.assign(asset, {status:'planned', observed:''})
assert.deepEqual(checkBoard(plan), [])
rejected(plan, 'A plan cannot serve as delivery evidence', true)
for (const status of ['planned','referenced','built','integrated']) {
  const board = fixtureBoard()
  board.assets[1].status = status
  assert.deepEqual(checkBoard(board), [])
  rejected(board, 'Unverified asset at delivery: '+status, true)
}

for (const bad of [null, [], 'TBD', {}]) rejected(bad, 'Malformed board')
for (const key of ['title','medium','style','scale','master','assets','omissions']) {
  const board = fixtureBoard()
  delete board[key]
  rejected(board, 'Missing '+key)
}
for (const key of ['moment','detail','small','prompt']) {
  const board = fixtureBoard()
  board.master[key] = ' TBD '
  rejected(board, 'Placeholder master.'+key)
}
for (const key of ['id','name','areas','role','states','source','owner','dependsOn','prompt','test','status']) {
  const board = fixtureBoard()
  delete board.assets[0][key]
  rejected(board, 'Missing asset '+key)
}
for (const key of ['kind','target','take','comparison','correction','retest']) {
  const board = fixtureBoard()
  board.review[key] = 'pending'
  rejected(board, 'Missing review.'+key, true)
}
const alternate = fixtureBoard()
alternate.review.kind = 'supplied'
assert.deepEqual(checkBoard(alternate,true), [])
alternate.review.kind = 'fallback'
rejected(alternate, 'Fallback needs a documented limitation', true)
alternate.review.limitation = 'No renderer available. Compared the approved layout to the playable silhouette.'
assert.deepEqual(checkBoard(alternate,true), [])
const noObservation = fixtureBoard()
noObservation.assets[1].observed = '   '
rejected(noObservation, 'Verified claims need evidence even in a plan')
rejected(noObservation, 'Missing individual result', true)

for (const [reason, change] of [
  ['Empty asset list', b => b.assets = []],
  ['Malformed row', b => b.assets.push(null)],
  ['Placeholder prompt', b => b.assets[0].prompt = '[describe the gate]'],
  ['Invalid source', b => b.assets[0].source = true],
  ['Unknown status', b => b.assets[0].status = 'shipped'],
  ['Duplicate ID', b => b.assets[2].id = b.assets[0].id],
  ['Duplicate master prompt', b => b.assets[0].prompt = b.master.prompt],
  ['Duplicate after normalization', b => b.assets[2].prompt = b.assets[1].prompt.toUpperCase().replaceAll(' ', '   ')],
  ['Invalid ID', b => b.assets[2].id = 'Warning_Pulse'],
  ['Malformed area', b => b.assets[0].areas.push('Paper Art')],
  ['Missing coverage', b => b.assets[0].areas.pop()],
  ['Contradictory coverage', b => b.omissions.spaces = 'The board has no outside scenes.'],
  ['Dependency string', b => b.assets[1].dependsOn = 'tidal-lock'],
  ['Missing dependency', b => b.assets[2].dependsOn.push('brake-light')],
  ['Self dependency', b => b.assets[0].dependsOn = ['tidal-lock']],
  ['Indirect cycle', b => {
    b.assets[2].dependsOn = ['pilot-boat']
    b.assets[0].dependsOn = ['tide-pulse']
  }]
]) {
  const board = fixtureBoard()
  change(board)
  rejected(board, reason)
}
const audio = audioBoard()
audio.omissions.materials = 'N/A'
rejected(audio, 'Omission needs a reason')
delete audio.omissions.materials
rejected(audio, 'Custom audio coverage does not waive unrelated areas')

// A checked-in example should remain usable as the schema evolves.
const guide = readFileSync(new URL('../plugins/jalaaapeno/skills/jalaaapeno/references/production-board.md',import.meta.url),'utf8')
const example = JSON.parse(guide.replaceAll('\r\n','\n').match(/```json\n([\s\S]*?)\n```/)[1])
assert.deepEqual(checkBoard(example),[])
rejected(example, 'An example plan is not a verified game', true)
const game = template(['mystery','adventure'], ['vehicles'], true)
assert.ok(game.board && Array.isArray(game.board.assets))
rejected(game.board, 'Untouched template')
delete game.board
assert.match((await check(game)).join('\n'), /board/i)
game.board = plan
assert.match((await check(game)).join('\n'), /board/i)

// A producer can export before playtesting, even when the final scope includes both films.
const cli = fileURLToPath(new URL('../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs', import.meta.url))
const dir = mkdtempSync(join(tmpdir(),'production board-'))
try {
  const file = join(dir,'ferry.take.json')
  const output = join(dir,'ferry.take.board.md')
  const prompts = join(dir,'prompt sheets')
  const proof = template(['adventure'])
  const run = () => spawnSync(process.execPath,[cli,'board',file,'--prompts='+prompts],{encoding:'utf8'})
  writeFileSync(file, JSON.stringify(proof))
  assert.equal(run().status, 1)
  assert.equal(existsSync(output), false)
  assert.equal(existsSync(prompts), false)
  proof.board = plan
  assert.match(run().stderr,/gameplay/)
  planGame(proof)
  const json = JSON.stringify(proof)
  writeFileSync(file, json)
  writeFileSync(output,'Keep these notes.')
  assert.equal(run().status, 1)
  assert.equal(readFileSync(output,'utf8'), 'Keep these notes.')
  assert.equal(existsSync(prompts), false)
  rmSync(output)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(output,'utf8'), renderBoard(plan,proof))
  assert.ok(readFileSync(output,'utf8').includes(proof.gameplay.rejectIf))
  assert.equal(readFileSync(file,'utf8'), json)
  const names = readdirSync(prompts).sort()
  assert.deepEqual(names, ['000-master.txt','001-tidal-lock.txt','002-pilot-boat.txt','003-tide-pulse.txt'])
  for (const [i,asset] of [plan.master,...plan.assets].entries()) {
    const text = readFileSync(join(prompts,names[i]),'utf8')
    assert.ok(!text.includes(proof.originality.review))
    for (const value of [plan.style,proof.originality.motif,proof.originality.theme,...proof.originality.arc,asset.prompt,...(asset.dependsOn ?? [])])
      assert.ok(text.includes(value), value)
  }
  writeFileSync(join(prompts,names[0]),'Keep this draft.')
  assert.equal(run().status, 1)
  assert.equal(readFileSync(join(prompts,names[0]),'utf8'), 'Keep this draft.')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
console.log('Board passed: prompts, coverage, custom audio, dependencies, planning and delivery')
