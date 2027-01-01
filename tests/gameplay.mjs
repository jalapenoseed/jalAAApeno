// Synthetic policy, artifact and workflow regressions. Never run a supplied build.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, writeFileSync, readFileSync, existsSync, symlinkSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {template,check} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {planErrors,checkGameplay,checkPrototype,makeSession} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/gameplay.mjs'
import {recipes,modules} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/modules.mjs'
import {checkTrials} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/depth.mjs'
import {fixtureBoard} from './board-fixture.mjs'
import {planGame,playGame} from './gameplay-fixture.mjs'

const cli=resolve('plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs')
const dir=mkdtempSync(join(tmpdir(),'play tests-'))
const path=n=>join(dir,n)
function put(name,x) {writeFileSync(path(name),typeof x==='string'?x:JSON.stringify(x))}
const get=n=>JSON.parse(readFileSync(path(n),'utf8'))
function run(ok,...args) {
  const r=spawnSync(process.execPath,[cli,...args],{cwd:dir,encoding:'utf8'})
  assert.equal(r.status,ok?0:1,r.stderr||r.stdout)
  return r.stderr||r.stdout
}

try {
  for (const id of [...Object.keys(recipes),null]) for (const only of [true,false]) {
    const d=template(id?[id]:[],[],only)
    assert.ok(d.gameplay.opening, 'Every recipe and delivery starts with an opening plan')
    assert.ok(d.gameplay.behavior, 'Every recipe and delivery starts with a behavior plan')
    assert.ok(planErrors(d).length)
    assert.ok((await check(d,dir)).some(e=>e.includes('gameplay')))
    planGame(d)
    assert.deepEqual(planErrors(d),[])
    const {behavior}=d.gameplay
    delete d.gameplay.behavior
    assert.match(planErrors(d).join(),/behavior/i)
    d.gameplay.behavior=behavior
    delete d.gameplay.playerControl
    assert.match(planErrors(d).join(),/playerControl/)
  }
  for (const id of Object.keys(modules)) assert.ok(planErrors(template([],[id])).length)
  const contest=planGame(template(['fishing'],['tournament']))
  assert.deepEqual(planErrors(contest),[])
  contest.gameplay.mode='expression'
  assert.match(planErrors(contest).join(),/scored tournament/)
  const cases=[
    [['fishing'],['vehicles','sport','tournament','opponents'],['signature','connection','casting','retrieve','fish','landing','sport','tournament','opponents']],
    [['golf'],[],['sport','stroke','lie','putting','connection']],
    [[],['sport'],['signature','sport']],
    [['adventure','racing'],[],['connection','opponents']]
  ]
  for (const [recipe,add,ids] of cases) {
    const d=template(recipe,add,true)
    for (const id of ids) {
      const trial=structuredClone(d.trials)
      assert.ok(trial[id],id)
      delete trial[id]
      assert.ok(checkTrials(trial,Object.keys(d.modules),recipe,Boolean).some(e=>e.includes('trials.'+id+' is missing')))
    }
  }

  const d=await playGame({...template([],[],true),board:fixtureBoard()},dir)
  assert.deepEqual(await checkGameplay(d,dir),[])
  const g=d.gameplay, example=get(g.final)
  async function reject(change,reason) {
    const test=structuredClone(d), session=structuredClone(example)
    change(test,session)
    put(g.final,session)
    assert.match((await checkGameplay(test,dir)).join('\n'),reason)
    put(g.final,example)
  }
  await reject(t=>delete t.originality,/originality/)
  await reject(t=>t.originality.review='TBD',/originality.review/)
  await reject(t=>t.originality.title='Drifted title',/board.title/)
  await reject(t=>t.originality.motif='A new motif after testing',/Plan changed/)
  await reject(t=>delete t.gameplay,/Missing gameplay/)
  await reject(t=>delete t.gameplay.study,/study.technique/)
  await reject(t=>t.gameplay.study.technique='invalid',/technique ID/)
  await reject(t=>t.gameplay.study.requirement='missing',/named requirement/)
  await reject(t=>t.gameplay.study.reference='A different tide sequence',/Plan changed/)
  await reject((t,r)=>delete r.study,/study.repeat/)
  await reject((t,r)=>r.study.adapt=r.study.repeat,/distinct cues/)
  await reject((t,r)=>r.study.decision='pending',/study.decision/)
  await reject(t=>t.gameplay.route.intent='immersive-3d',/spatial-3d/)
  for (const field of ['playerControl','benchmark','standard','carry','rejectIf','automatic','deliveryReason'])
    await reject(t=>t.gameplay[field]='TBD',new RegExp(field))
  for (const field of ['engine','renderer','reason','probe'])
    await reject(t=>delete t.gameplay.route[field],new RegExp(field))
  await reject(t=>delete t.requirements.tide.next,/tide.next/)
  await reject(t=>t.gameplay.maxRoutineRate=1,/maxRoutineRate/)
  await reject(t=>t.gameplay.maxRoutineRate=.99,/maxRoutineRate/)
  await reject(t=>t.gameplay.maxRoutineRate=.4,/Plan changed/)
  await reject(t=>t.trials.signature.expected=[null,null],/predict two/)
  await reject(t=>t.trials.signature.expected.reverse(),/Plan changed/)
  await reject(t=>t.trials.signature.question='New test after the fact',/Plan changed/)
  await reject(t=>t.requirements.link={...t.requirements.tide},/trials.connection/)
  await reject((t,r)=>r.routine.adaptFixed=2,/strongest fixed/)
  await reject((t,r)=>r.routine.baselineFixed=2,/strongest fixed/)
  await reject((t,r)=>delete r.routine.adaptFixed,/Count goals/)
  await reject((t,r)=>r.attempts.adapt.state='wrong state',/planned signature/)
  put('demo.mp4','capture')
  await reject((t,r)=>t.build=r.build='demo.mp4',/playable build/)
  await reject(t=>t.delivery='both',/Plan changed/)
  await reject(t=>t.build='missing.zip',/exact delivery/)
  await reject((t,r)=>r.sha256='not-a-hash',/digest/)
  await reject((t,r)=>r.stage='prototype',/stage/)
  await reject((t,r)=>r.verdict='revise',/Repair/)
  await reject((t,r)=>r.source='trailer',/observed play/)
  await reject((t,r)=>delete r.attempts.mistake,/mistake/)
  await reject((t,r)=>r.attempts.repeat.input='use assist',/identical baseline/)
  await reject((t,r)=>r.attempts.adapt.next=r.attempts.repeat.next,/different next/)
  await reject((t,r)=>r.attempts.repeat.metGoal=true,/repeat.metGoal/)
  await reject((t,r)=>r.attempts.adapt.feedback=r.attempts.repeat.feedback,/different feedback/)
  await reject(t=>{t.trials.signature.actual=['blue stripe','red stripe']},/signature.actual/)
  // A hand-picked win cannot override a routine that clears nearly every round.
  for (const [fixed,responsive] of [[957,1000],[961,1000],[1000,1000],[120,100]])
    await reject((t,r)=>Object.assign(r.routine,{pairs:1000,fixed,responsive}),/Routine too effective/)
  await reject((t,r)=>r.routine.fixed=-1,/Count goals/)
  await reject((t,r)=>r.routine.pairs=1,/paired conditions/)
  await reject((t,r)=>delete r.routine,/routine.policy/)
  await reject((t,r)=>{r.build=t.build='../outside'},/relative path/)
  if (process.platform!=='win32') {
    symlinkSync(path(d.build),path('link'))
    await reject((t,r)=>{r.build=t.build='link'},/linked/)
  }
  const rough=get(g.prototype)
  put(g.prototype,{...rough,review:'Changed a recorded outcome.'})
  assert.match((await checkPrototype(d,dir)).join(),/Stale playable/)
  put(g.prototype,rough)
  put(d.build,'changed after recording')
  assert.match((await checkGameplay(d,dir)).join(),/digest/)

  // Full CLI sequence. Exercise the two branches with no arbitrary win condition
  // in the expressive case and with real depth required by the spatial contract.
  for (const spatial of [false,true]) {
    const id=spatial?'depth':'expression',proof=id+'.json'
    run(true,'init',proof,'--game-only')
    const record=planGame(get(proof)), gp=record.gameplay
    record.board=fixtureBoard()
    gp.prototype=id+'-early.json'
    gp.final=id+'-late.json'
    if (spatial) Object.assign(gp.route,{intent:'immersive-3d',simulation:'spatial-3d'})
    else Object.assign(gp,{mode:'expression',maxRoutineRate:null})
    record.build=id+'.game'
    record.requirements.tide.observed='Gate timing changed the crossing.'
    Object.assign(record.trials.signature,{actual:['state A','state B'],reproduce:'Repeat on flood.',impact:'The ferry reaches the other pier.'})
    for (const k in record.play) record.play[k]='Synthetic test for '+k
    put(proof,{...record,gameplay:{...gp,opening:undefined}})
    assert.match(run(false,'board',proof),/gameplay.opening/)
    put(proof,{...record,gameplay:{...gp,behavior:undefined}})
    assert.match(run(false,'board',proof),/behavior/i)
    put(proof,record)
    put(record.build,'throw Error("Never execute evidence")')
    put(id+'.early','Tiny synthetic prototype')
    run(false,'session',proof,'prototype',id+'.early')
    run(true,'board',proof)
    run(false,'session',proof,'final',record.build)
    run(false,'session',proof,'prototype','absent')
    for (const stage of ['prototype','final']) {
      const build=stage==='prototype'?id+'.early':record.build
      run(true,'session',proof,stage,build)
      run(false,'session',proof,stage,build)
      const file=gp[stage],session=get(file)
      assert.deepEqual(session,await makeSession(record,dir,stage,build))
      Object.assign(session,{source:'observed',platform:'test fixture',setup:'At ebb',changed:'At flood',review:'Compare travel rates',probe:'Gate contacts the prow',verdict:'ready',study:structuredClone(example.study),attempts:structuredClone(example.attempts)})
      session.opening=structuredClone(example.opening)
      session.behavior=structuredClone(example.behavior)
      if (!spatial) {
        assert.equal(session.routine,undefined)
        for (const row of Object.values(session.attempts)) delete row.metGoal
      } else {
        session.routine=example.routine
        session.spatial={object:'Tide gate',positions:[{from:'Upstream',effect:'blocked'},{from:'Downstream',effect:'blocked'}]}
        put(file,session)
        if (stage==='prototype') assert.match(run(false,'playable',proof),/differ in effect/)
        else assert.match(run(false,'check',proof),/differ in effect/)
        session.spatial.positions[1].effect='Boat can reach the dock.'
      }
      put(file,{...session,opening:undefined})
      assert.match(run(false,stage==='prototype'?'playable':'check',proof),/session.opening/)
      put(file,{...session,behavior:undefined})
      assert.match(run(false,stage==='prototype'?'playable':'check',proof),/behavior/i)
      put(file,session)
      if (stage==='prototype') {
        assert.ok(!existsSync(path(file+'.ready.json')))
        run(true,'playable',proof)
        run(true,'playable',proof)
      }
    }
    run(true,'check',proof)
    rmSync(path(gp.prototype+'.ready.json'))
    assert.match(run(false,'check',proof),/Run playable/)
  }
  console.log('Gameplay checks passed for every recipe, module, custom plans, both delivery modes, spatial and expressive sessions, and rejected shortcuts.')
} finally {rmSync(dir,{recursive:true,force:true})}
