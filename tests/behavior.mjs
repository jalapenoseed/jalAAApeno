// Synthetic feedback loops. Check records, never infer how a person felt.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {lenses,makeBehavior,makeBehaviorReview} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/behavior.mjs'
import {template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {planErrors,checkGameplay,makeSession} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/gameplay.mjs'
import {renderBoard,exportBoard,checkExport} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/board.mjs'
import {audioBoard,fixtureBoard} from './board-fixture.mjs'
import {planGame,playGame} from './gameplay-fixture.mjs'

const hybrid=planGame({...template(['delivery','puzzle']),board:fixtureBoard()})
const planned=hybrid.gameplay.behavior
assert.deepEqual(planErrors(hybrid),[])
assert.deepEqual(template().gameplay.behavior,makeBehavior())
assert.equal(Object.keys(lenses).length,18)
for (const id of Object.keys(lenses)) {
  const plan=structuredClone(hybrid)
  plan.gameplay.behavior.lenses[0].id=id
  assert.deepEqual(planErrors(plan),[],id)
}

function reject(change) {
  const plan=structuredClone(hybrid)
  change(plan.gameplay.behavior)
  assert.ok(planErrors(plan).length, String(change))
}
for (const field of Object.keys(planned)) reject(b=>delete b[field])
for (const part of ['reinforcing','balancing','timing'])
  for (const field of Object.keys(planned[part])) reject(b=>b[part][field]='TBD')
reject(b=>b.balancing.returns=b.reinforcing.returns)
reject(b=>b.requirement='missing')
reject(b=>b.requirement='constructor')
for (const value of [[],{},[null],null]) reject(b=>b.lenses=value)
for (const id of ['absent','constructor','custom']) reject(b=>b.lenses[0].id=id)
reject(b=>b.lenses.push({...b.lenses[0],prediction:'A different outcome.',test:'Try four crates.'}))
reject(b=>b.lenses[0].test='pending')
reject(b=>delete b.lenses[0].prediction)

// An exploratory audio toy has two intentions, no score, no routine and no permanent rewards.
const toy=template([],[],true)
toy.board=audioBoard()
toy.originality={source:'existing',title:toy.board.title,names:[],kind:'play',
  theme:'Distance in silence',motif:'A returning tap',arc:['Tap a wall','Catch a return','Leave a gap'],
  review:'Preserve the existing room and timing controls.'}
toy.requirements={echo:{input:'Tap or hold.',state:'Spacing of reflections.',
  next:'Reinforce a return or leave a gap.',test:'Try both on a short echo.'}}
Object.assign(toy.gameplay,{
  mode:'expression',promise:'Compose a room of echoes.',benchmark:'A single switch audio toy.',
  standard:'Dense and sparse textures are distinct in mono.',playerControl:'Tap or hold to damp.',
  automatic:'The room decays between actions.',cue:'The delay between sound and reply.',
  carry:'The previous return changes which tap overlaps.',rejectIf:'Every gesture gives one pulse.',
  deliveryReason:'A screenless toy requested on its own.',
  route:{intent:'nonvisual',engine:'Delay line',renderer:'Mono speaker',simulation:'logical',
    reason:'Spacing alone defines the room.',probe:'Listen for two close taps at low volume.'},
  study:{technique:'custom',term:'Echo spacing',requirement:'echo',reference:'Acoustic tap study.',
    feature:'Isolated reflections.',parameter:'Delay length.',feedback:'One tap follows another.',
    comparison:'Compare spacing on the same wall.'},
  opening:{
    splash:'An isolated pair of knocks.',toTitle:'Their return fades beneath the title.',
    title:'The spoken title invites a tap to begin.',
    routes:[{id:'new-game',selections:[],toCutscene:'Start leaves a single ringing knock.',
      cutscene:'A step crosses a room and comes back as a distant footfall.',
      toGameplay:'The last echo dies and a chime signals control.',firstAction:'Tap to place a new sound.'}]
  },
  behavior:{
    requirement:'echo',
    reinforcing:{state:'Audible reflections.',effect:'Each return invites a matching tap.',
      returns:'Matching taps produce still more overlapping reflections.'},
    balancing:{state:'Density of the sound.',effect:'Denser echoes increase damping.',
      returns:'Shorter tails clear space for silence.'},
    tradeoff:'Fill a gap or leave it open.',recovery:'Hold to damp the room.',
    stop:'Leave after the tail fades.',safeguards:'Cap cumulative volume and allow immediate silence.',
    timing:{immediate:'Hear contact.',action:'Listen for the reply.',sequence:'Shape a gap.',
      session:'Resolve into silence.',lasting:'The room resets. The player remembers the interval.'},
    lenses:[
      {id:'curiosity',prediction:'A shorter delay invites a second tap.',test:'Try the same tap against two walls.'},
      {id:'custom',term:'Negative space',prediction:'A held pause restores a single pulse.',test:'Hold during a dense echo.'}
    ]
  }
})
Object.assign(toy.trials.signature,{question:'How does a hold change the return?',expected:['overlap','gap']})
assert.deepEqual(planErrors(toy),[])
const board=renderBoard(toy.board,toy)
assert.ok(board.includes('## Behavioral game design'))
function onBoard(node) {
  if (typeof node==='string') assert.ok(board.includes(node),node)
  else Object.values(node).forEach(onBoard)
}
onBoard(toy.gameplay.behavior)

const dir=mkdtempSync(join(tmpdir(),'feedback-'))
try {
  writeFileSync(join(dir,'toy.rules'),'Tap for a reflection. Hold for a pause.')
  const session=await makeSession(toy,dir,'prototype','toy.rules')
  assert.equal(session.routine,undefined)
  assert.deepEqual(session.behavior,makeBehaviorReview(toy.gameplay.behavior))
  assert.deepEqual(session.behavior.lenses.map(l=>l.id),['curiosity','custom'])
  for (const lens of session.behavior.lenses) {
    assert.equal(lens.observation,'')
    assert.equal(lens.decision,'')
  }
  const proof=join(dir,'proof.json')
  const data=await playGame(hybrid,dir)
  exportBoard(data.board,proof,undefined,data)
  assert.deepEqual(await checkGameplay(data,dir),[])
  assert.deepEqual(checkExport(data.board,proof,data),[])
  const stale=structuredClone(data)
  stale.gameplay.behavior.timing.action='Wait an extra tick before committing.'
  assert.ok(checkExport(stale.board,proof,stale).length)
  assert.match((await checkGameplay(stale,dir)).join(),/Plan changed/)
  for (const stage of ['prototype','final']) {
    const file=join(dir,data.gameplay[stage])
    const raw=readFileSync(file,'utf8')
    const original=JSON.parse(raw).behavior
    async function rejectReview(change) {
      const run=JSON.parse(raw)
      change(run.behavior)
      writeFileSync(file,JSON.stringify(run))
      const errors=await checkGameplay(data,dir)
      assert.ok(errors.some(e=>e.startsWith(stage+':')),stage+' '+String(change)+' '+errors.join())
    }
    for (const field of Object.keys(original)) await rejectReview(b=>delete b[field])
    await rejectReview(b=>b.stop='unverified')
    await rejectReview(b=>b.lenses=[])
    await rejectReview(b=>b.lenses.push({...b.lenses[0]}))
    await rejectReview(b=>b.lenses[0].id='curiosity')
    await rejectReview(b=>b.lenses[0].observation='TODO')
    await rejectReview(b=>b.lenses[0].decision=b.lenses[0].observation)
    writeFileSync(file,raw)
  }
  assert.deepEqual(await checkGameplay(data,dir),[])
  console.log('Behavior checks passed for all lenses, hybrid and nonvisual plans, board changes and both play sessions.')
} finally {rmSync(dir,{recursive:true,force:true})}
