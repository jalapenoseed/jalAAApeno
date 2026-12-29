// Exercise all recommendations and their public ID links, without a renderer.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {recipes,modules} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/modules.mjs'
import {cards,terms,benchmarks,plates,modulePicks,lookup,studyFields} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/techniques.mjs'
import {planErrors} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/gameplay.mjs'
import {renderBoard} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/board.mjs'
import {template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {planGame} from './gameplay-fixture.mjs'
import {fixtureBoard} from './board-fixture.mjs'

const root=new URL('../plugins/jalaaapeno/skills/jalaaapeno/',import.meta.url)
const read=name=>readFileSync(new URL(name,root),'utf8')
const cli=fileURLToPath(new URL('scripts/techniques.mjs',root))
const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,...args,'--json']))
const ids=new Map(cards.map(c=>[c.id,c]))
assert.equal(ids.size,cards.length)
assert.equal(cards.length,72)
assert.equal(Object.keys(terms).length,252)
assert.deepEqual(new Set(Object.keys(benchmarks)),new Set(Object.keys(recipes)))
assert.deepEqual(new Set(Object.keys(modulePicks)),new Set(Object.keys(modules)))
assert.deepEqual(new Set(cards.flatMap(c=>c.terms)),new Set(Object.keys(terms)))
for (const c of cards) {
  assert.match(c.id,/^[a-z][a-z0-9-]*$/)
  for(const key of ['title','cue','rule','feel','study','test']) assert.ok(c[key]?.trim(),c.id+' '+key)
  assert.ok(c.modules.length && c.terms.length>=2,c.id)
  for (const m of c.modules) assert.ok(Object.hasOwn(modules,m),m)
  for (const t of c.terms) assert.ok(terms[t]?.trim(),t)
  assert.equal(lookup({query:c.id,limit:1}).cards[0].id,c.id)
}
for(const [k,{compare,picks}] of Object.entries(benchmarks)) {
  assert.ok(compare && picks.length>=2,k)
  assert.equal(lookup({ids:[k]}).cards[0].id,picks[0])
  for(const id of picks) assert.ok(ids.get(id).modules.some(m=>recipes[k].split(' ').includes(m)),k+' '+id)
}
for (const [m,id] of Object.entries(modulePicks)) {
  assert.ok(ids.get(id).modules.includes(m))
  assert.equal(lookup({add:[m]}).cards[0].id,id)
}
assert.equal(plates.length,6)
for(const p of plates) {
  assert.ok(p.title && p.note && p.picks.length)
  for(const id of p.picks) assert.ok(ids.has(id))
}
const html=read('references/techniques.html')
assert.deepEqual(JSON.parse(html.match(/id="catalog">([^<]+)<\/script>/)[1]),JSON.parse(read('references/techniques.json')))
assert.ok(!/https?:\/\//i.test(html))
assert.equal(run('CoYoTe-time','--limit=1').cards[0].id,'jump-buffer')
assert.deepEqual(run('--recipe=flight-sim,base-defense','--modules=coop','--limit=3').cards.map(x=>x.id),
  ['dynamic-pressure','pressure-budget','companion-catch'])
assert.deepEqual(run('zzzxmissing').cards,[])
assert.throws(()=>lookup({ids:['constructor']}),/Unknown recipe/)
assert.throws(()=>lookup({add:['__proto__']}),/Unknown module/)
assert.throws(()=>lookup({limit:0}),/positive/)
const data=planGame(template([],[],true))
const study=data.gameplay.study
for (const k of [...studyFields,'term']) {
  const copy=structuredClone(data)
  delete copy.gameplay.study[k]
  assert.ok(planErrors(copy).some(e=>e.includes('study.'+k)))
}
study.technique='current'
delete study.term
assert.deepEqual(planErrors(data),[])
const board=renderBoard(fixtureBoard(),data)
for (const k of studyFields) assert.ok(board.includes(study[k]))
study.parameter=study.feature
assert.match(planErrors(data).join(),/Separate the reference/)
console.log('Technique guide passed for all recipes, systems, images, terms, hybrid selection, custom studies and board export.')
