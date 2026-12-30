// Catalog, offline discovery and CLI integration. No test plays an untrusted game.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,readFileSync,existsSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {modules,recipes} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/modules.mjs'
import {patterns,lenses,suggestions,behaviorReviewErrors,behaviorErrors} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/behavior.mjs'
import {template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {planGame} from './gameplay-fixture.mjs'
import {fixtureBoard} from './board-fixture.mjs'

const scripts=resolve('plugins/jalaaapeno/skills/jalaaapeno/scripts')
const guide=readFileSync(join(scripts,'../references/behavior.md'),'utf8')
const root=mkdtempSync(join(tmpdir(),'loop-catalog-'))
const read=name=>readFileSync(join(root,name),'utf8')
function run(script,code,...args){
  const result=spawnSync(process.execPath,[join(scripts,script+'.mjs'),...args],{cwd:root,encoding:'utf8'})
  assert.equal(result.status,code,result.stderr||result.stdout)
  return result.stdout||result.stderr
}
try {
  assert.equal(new Set(patterns.map(p=>p.id)).size,patterns.length)
  for(const p of patterns){
    assert.match(p.id,/^[a-z0-9]+(-[a-z0-9]+)*$/)
    for(const k of ['title','reinforcing','balancing','test']) assert.ok(p[k]?.trim(),p.id+' '+k)
    assert.notEqual(p.reinforcing,p.balancing)
    for(const k of ['recipes','modules','lenses']){
      assert.ok(p[k].length)
      assert.equal(new Set(p[k]).size,p[k].length)
    }
  }
  for(const [key,map] of Object.entries({recipes,modules,lenses}))
    assert.deepEqual(new Set(patterns.flatMap(p=>p[key])),new Set(Object.keys(map)),key)
  for(const id of Object.keys(lenses)) assert.ok(guide.includes('`'+id+'`'),id)
  for(const id of Object.keys(recipes)) assert.ok(suggestions([id]).some(p=>p.recipes.includes(id)))
  for(const id of Object.keys(modules)) assert.ok(suggestions([],[id]).some(p=>p.modules.includes(id)))
  assert.deepEqual(suggestions(),[])
  const mixed=suggestions(['farm','rhythm'],['coop','learning'])
  assert.deepEqual(mixed.map(p=>p.id),['feed-the-soil','hear-the-beat','share-tools'])
  assert.deepEqual(JSON.parse(run('behavior',0,'--recipe=farm,rhythm','--modules=coop,learning','--json')).patterns,mixed)
  assert.deepEqual(JSON.parse(run('behavior',0,'--json')),{patterns,lenses})
  const one=JSON.parse(run('behavior',0,'--lens=curiosity','--json'))
  assert.ok(one.patterns.length&&one.patterns.every(p=>p.lenses.includes('curiosity')))
  assert.match(run('behavior',0,'--lens=custom'),/own test/)
  for(const option of ['--lens=constructor','--recipe=bogus','--modules=__proto__'])
    assert.match(run('behavior',1,option),/Unknown/)
  for(const option of ['--lenses=','--lenses=unknown','--lenses=flow,flow','--lenses=constructor']){
    assert.match(run('one-shot',1,'init','bad.json',option),/lens IDs/)
    assert.ok(!existsSync(join(root,'bad.json')))
  }
  const result=run('one-shot',0,'init','plan.json','--lenses=curiosity,custom','--recipe=farm,rhythm','--modules=coop','--game-only')
  for(const p of mixed) assert.ok(result.includes(p.title))
  const plan=JSON.parse(read('plan.json'))
  assert.deepEqual(plan.gameplay.behavior.lenses,[{id:'curiosity',prediction:'',test:''},{id:'custom',term:'',prediction:'',test:''}])
  assert.match(run('one-shot',1,'board','plan.json'),/gameplay.behavior/)
  const d=planGame({...template(),board:fixtureBoard()}),b=d.gameplay.behavior
  assert.deepEqual(behaviorErrors(b,d.requirements),[])
  for(const malformed of [null,true,'',[1],{lenses:[{},null,[]]}]){
    assert.ok(behaviorErrors(malformed,d.requirements).length)
    assert.ok(behaviorReviewErrors(malformed,b).length)
  }
  writeFileSync(join(root,'filled.json'),JSON.stringify(d))
  run('one-shot',0,'board','filled.json','--prompts=targets')
  const master=read('targets/000-master.txt')
  for(const value of [b.tradeoff,b.timing.immediate,b.timing.action]) assert.ok(master.includes(value))
  assert.ok(!master.includes(b.lenses[0].prediction)&&!master.includes(d.originality.review))
  console.log('Feedback catalog and CLI passed for '+patterns.length+' patterns, '+Object.keys(recipes).length+' recipes, '+Object.keys(modules).length+' modules and custom plans.')
} finally {rmSync(root,{recursive:true,force:true})}
