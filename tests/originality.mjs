// Synthetic concepts. The CLI runs only in a disposable, isolated directory.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

const cli = fileURLToPath(new URL('../plugins/jalaaapeno/skills/jalaaapeno/scripts/seed.mjs',import.meta.url))
const dir = mkdtempSync(join(tmpdir(),'jal-originality-'))
const history = join(dir,'games.json'), h = '--history='+history
const read = () => readFileSync(history,'utf8')
function run(input, args = [h], rejection = '') {
  writeFileSync(join(dir,'ideas.json'),JSON.stringify(input))
  const p = spawnSync(process.execPath,[cli,'--game','ideas.json',...args],{
    encoding:'utf8',cwd:dir,timeout:5000,env:{...process.env,HOME:dir,USERPROFILE:dir}
  })
  if (p.error) throw p.error
  if (rejection) {
    assert.equal(p.status,1,rejection+' should fail. '+p.stdout)
    assert.ok(p.stderr.trim(),rejection+' needs a diagnostic')
    return
  }
  assert.equal(p.status,0,p.stderr)
  const draw = JSON.parse(p.stdout)
  assert.equal(draw.version,2)
  assert.ok(Number.isInteger(draw.seed) && draw.seed >= 0 && draw.seed <= 0xffffffff)
  assert.equal(new Set(Object.values(draw.streams)).size,3)
  assert.deepEqual(draw.selected,input.choices[draw.choice-1])
  return draw
}

const press = {
  title:'Buried Edition', names:['Cérula','Ink Mile'], kind:'story',
  move:'Redact a headline', tradeoff:'Protect a source or substantiate the claim', result:'Witnesses change their testimony',
  theme:'trust versus exposure', motif:'smudged type',
  arc:['leak exposes corruption','informant retracts evidence','editor accepts blame']
}
const sport = {
  title:'Inside Lane', names:['Pinwheel Club'], kind:'play',
  move:'Bank a shot', tradeoff:'Choose spin or speed', result:'A banked ball blocks the return',
  theme:'competitive misdirection', motif:'rubber skid marks',
  arc:['serve to corner','opponent covers rebound','score through center']
}
const toy = {
  title:'Soft Intervals', names:[], kind:'play',
  move:'Layer a pulse', tradeoff:'Add density or leave silence', result:'Overlapping pulses shift the accent',
  theme:'repetition becomes texture', motif:'breathy clicks',
  arc:['tap a loop','slide phase','release into silence']
}
const mixed = {
  title:'Public Parcel', names:['Tin Orchard'], kind:'story',
  move:'Zone a lot', tradeoff:'Extend housing or retain a trail', result:'Walking distance changes turnout',
  theme:'shared land ownership', motif:'folded survey maps',
  arc:['lease expires','neighbors form coalition','residents buy district']
}
const batch = {choices:[press,sport,toy]}
try {
  const directions = spawnSync(process.execPath,[cli,'--explore'],{encoding:'utf8',cwd:dir})
  const prompts = JSON.parse(directions.stdout)
  for (const key of ['study','ask','titleForm']) assert.equal(new Set(prompts.map(p=>p[key])).size,3)
  run(batch,['--no-history'])
  const avoid = [{names:['CERULA']},{arc:toy.arc}]
  assert.equal(run({...batch,avoid},['--no-history']).choice,2)
  run({...batch,avoid:[...avoid,{theme:sport.theme}]},['--no-history'],'explicit exclusions without history')
  run({...batch,avoid:[{names:[]}]},[h],'empty exclusion')
  assert.ok(!existsSync(history))
  const reject = (change,why) => run({choices:[press,{...sport,...change},toy]},[h],why)
  reject({names:['CE-RULA!']},'accent, case and punctuation')
  reject({title:'ink.mile'},'place reused as a title')
  reject({names:['Buried Edition']},'title reused as a team')
  reject({title:'Buried Edition 2'},'numbered title')
  reject({title:'Buried Edition: Late Desk'},'stock title with subtitle')
  reject({names:['Captain Cerula']},'rank added to earlier name')
  reject({theme:press.motif},'motif relabeled as theme')
  reject({arc:[press.arc[2],...press.arc.slice(0,2)]},'rotated arc')
  reject({theme:'Exposure versus trust'},'reordered theme')
  reject({motif:press.motif},'reused motif')
  reject({arc:[...press.arc.slice(0,2),sport.arc[2]]},'two shared beats across kinds')
  reject({move:press.move,tradeoff:press.tradeoff},'same action and cost')
  for (const bad of [{arc:press.arc.slice(1)},{kind:'unknown'},{theme:''},{names:'team'},{title:null}])
    reject(bad,'malformed row '+JSON.stringify(bad))
  run({choices:[sport,toy]},[h],'too few options')
  assert.ok(!existsSync(history))

  // Every alternative must remain available until it, specifically, is drawn.
  const draws = new Set()
  for (let i=0;i<batch.choices.length;i++) {
    const draw = run(batch)
    assert.ok(!draws.has(draw.choice))
    draws.add(draw.choice)
    const saved = read()
    const {title,names,theme,motif,arc,move,tradeoff,result} = draw.selected
    for (const value of [title,...names,theme,motif,...arc,move,tradeoff,result])
      assert.ok(!saved.includes(value),'Plain text in history: '+value)
    assert.deepEqual(run(batch,[h,'--seed='+draw.seed]),draw)
    assert.equal(read(),saved)
  }
  const full = read()
  run(batch,[h],'exhausted pool')
  run(batch,['--no-history'])
  assert.equal(read(),full)

  // All other fields differ from the stored games. Only one candidate can survive.
  const extra = {
    title:'Quick Kiln', names:['Oxbow Guild'], kind:'play',
    move:'Fire a vessel', tradeoff:'Risk cracks or leave the glaze dull', result:'The rim fuses',
    theme:'patient craft', motif:'ceramic flakes',
    arc:['shape clay','test heat','unload pottery']
  }
  const other = {
    title:'Bench Vote', names:['Ardo'], kind:'story',
    move:'Trade a motion', tradeoff:'Gain votes or keep allies', result:'A faction walks out',
    theme:'legitimacy under pressure', motif:'brass speaking tubes',
    arc:['council deadlocks','chair resigns','districts gain seats']
  }
  for (const change of [{names:['ce-ru-la']},{title:'Buried Edition 2'},{theme:press.theme},
    {motif:press.motif},{arc:[press.arc[0],extra.arc[1],press.arc[2]]}]) {
    writeFileSync(history,full)
    const proposal = {choices:[{...extra,...change},mixed,{...other,title:toy.title}]}
    const draw = run(proposal)
    assert.equal(draw.choice,2)
    assert.deepEqual(run(proposal,[h,'--seed='+draw.seed]),draw)
    run(proposal,[h],'history collision '+JSON.stringify(change))
  }

  // A requested continuation can keep named facts while still screening open names.
  const series = {
    keepNames:['Cérula'],reason:'The user requested the same lead across these pitches.',
    choices:[sport,toy,mixed].map(c=>({...c,title:'Cérula — '+c.title,names:['Cérula']}))
  }
  run(series,['--no-history'])
  const continuation = {
    fixed:['title','theme','motif','arc','mechanic'], keepNames:['Cérula'],
    reason:'The brief requests the same game with a different publisher.',
    choices:['Pear House','Tall Ladder','Agate Press'].map(name=>({...press,names:['Cérula',name]}))
  }
  run({...continuation,reason:''},[h],'unexplained reuse')
  run({...continuation,avoid:[{title:press.title}]},[h],'explicit exclusions override continuity')
  const inconsistent = structuredClone(continuation)
  inconsistent.choices[2].theme = mixed.theme
  run(inconsistent,[h],'changing a fixed theme')
  const missing = structuredClone(continuation)
  missing.choices[2].names.shift()
  run(missing,[h],'missing a requested name')
  assert.equal(run(continuation).selected.names[0],'Cérula')
  const before = read()
  const clash = structuredClone(continuation)
  clash.choices[2].names[1] = clash.choices[1].names[1]
  run(clash,[h],'fixed facts cannot excuse unrelated name reuse')
  assert.equal(read(),before)

  // An approved draw carries only the selected direction to the production plan.
  const draw = run(batch,['--no-history'])
  writeFileSync(join(dir,'draw.json'),JSON.stringify(draw))
  const init = spawnSync(process.execPath,[join(dirname(cli),'one-shot.mjs'),'init','proof.json','--draw=draw.json','--game-only'],{cwd:dir,encoding:'utf8'})
  assert.equal(init.status,0,init.stderr)
  const proof = JSON.parse(readFileSync(join(dir,'proof.json')))
  assert.equal(proof.board.title,draw.selected.title)
  assert.equal(proof.originality.source,'draw')
  assert.equal(proof.originality.seed,draw.seed)
  for (const k of ['title','names','theme','motif','kind','arc']) assert.deepEqual(proof.originality[k],draw.selected[k])
  assert.equal(proof.originality.review,'')

  // At capacity the oldest entry expires, without losing later entries.
  const [first,second,third] = JSON.parse(full)
  const recent = [first,second,...Array(62).fill(third)]
  writeFileSync(history,JSON.stringify(recent))
  run(batch,[h],'all three remain blocked before eviction')
  const fresh = run({choices:[extra,mixed,other]})
  const after = JSON.parse(read())
  assert.equal(after.length,64)
  assert.deepEqual(after.slice(0,-1),recent.slice(1))
  assert.ok(!read().includes(fresh.selected.title))
  run(batch) // only the oldest of the three can be drawn
  writeFileSync(history+'.lock','another writer')
  const locked = read()
  run(batch,[h],'history in use')
  assert.equal(read(),locked)
  assert.equal(readFileSync(history+'.lock','utf8'),'another writer')
  rmSync(history+'.lock')

  writeFileSync(history,'{"unrelated":true}')
  run(batch,[h],'malformed history')
  assert.equal(read(),'{"unrelated":true}')
  console.log('Originality passed: story, sport, expressive and hybrid designs, collisions, exclusions, replay and fixed facts')
} finally { rmSync(dir,{recursive:true,force:true}) }
