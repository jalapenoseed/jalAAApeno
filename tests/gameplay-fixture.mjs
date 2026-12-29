// Tiny, synthetic ferry game for record validation. Keep the other trials intact.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {checkPrototype, makeGameplay, makeSession} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/gameplay.mjs'

export function planGame(data) {
  data.originality = {
    source:'existing',title:'Last Ferry Home',names:[],kind:'play',
    theme:'punctuality under pressure',motif:'countdown lamp',
    arc:['read tide','commit to speed','dock or overshoot'],
    review:'This existing test fixture keeps its crossing rules and setting.'
  }
  data.board.title = data.originality.title
  data.gameplay = {
    ...makeGameplay(), mode:'challenge', maxRoutineRate:0.5,
    promise:'Pilot a ferry through a closing tide gate.',
    benchmark:'A turn-based navigation puzzle with a route deadline.',
    standard:'Fast overshoots at ebb. Slow misses the gate at flood.',
    playerControl:'Choose a crossing speed or stay at the pier.',
    automatic:'Travel time is deducted from the tide clock.',
    cue:'The ferry lamp shows how many ticks remain.',
    carry:'The destination pier determines whether to retry or unload.',
    rejectIf:'A slow crossing always clears the gate.',
    deliveryReason:data.delivery === 'both' ? 'Default paired films.' : 'Requested game-only fixture.',
    study:{
      technique:'custom', term:'Time window', requirement:'tide',
      reference:'A three-step crossing timetable in a paper prototype.',
      feature:'The countdown remains visible before a choice.',
      parameter:'Ticks until closure minus the cost of crossing.',
      feedback:'The terminal prints the remaining time and which pier is available.',
      comparison:'At flood, compare slow and fast departures and the next available command.'
    },
    route:{
      intent:'nonvisual', engine:'Node.js', renderer:'Terminal text', simulation:'logical',
      reason:'Travel and gate closing are discrete events.',
      probe:'Compare the destination after slow and fast crossings at flood tide.'
    }
  }
  data.requirements = {tide:{
    input:'Choose drift, slow or fast.', state:'The tide clock and current pier.',
    next:'Unload at the far pier or try another crossing.',
    test:'Replay slow at ebb and flood. Choose fast at flood.',
    observed:'', minimum:2, items:['Flood','Ebb']
  }}
  data.trials.signature.expected = ['state A','state B']
  return data
}

function crossing(tide, input) {
  const ticks = tide === 'Flood' ? 1 : 3
  const cost = {drift:4, idle:Infinity, slow:2, fast:1}[input]
  const overshoot = tide === 'Ebb' && input === 'fast'
  const metGoal = cost <= ticks && !overshoot
  return {
    input, state:metGoal ? 'state B' : 'state A', metGoal,
    feedback:`Lamp shows ${ticks}. ${metGoal ? 'Arrived at B.' : overshoot ? 'Passed the pier.' : 'Gate closed at A.'}`,
    next:metGoal ? 'Unload the ferry.' : 'Choose a new departure.'
  }
}

export async function playGame(data, dir) {
  planGame(data)
  const prefix = 'ferry-'+randomUUID()
  const save = (name, content) => writeFileSync(join(dir,name),content+'\n',{flag:'wx'})
  for (const stage of ['prototype','final']) data.gameplay[stage] = prefix+'-'+stage+'.play.json'
  data.build = prefix+'-final.mjs'
  const tides=['Ebb','Flood']
  const wins = choose => tides.filter(t=>crossing(t,choose(t)).metGoal).length
  const baselineFixed=wins(()=>'slow'), adaptFixed=wins(()=>'fast')
  const responsive=wins(t=>t==='Ebb'?'slow':'fast')
  assert.deepEqual([baselineFixed,adaptFixed,responsive],[1,1,2])
  for (const stage of ['prototype','final']) {
    const build = prefix+'-'+stage+'.mjs'
    save(build, `// Ferry ${stage}. Run with Flood or Ebb and a speed of slow or fast.
${crossing}
console.log(crossing(process.argv[2], process.argv[3] || 'idle'))`)
    const run = await makeSession(data,dir,stage,build)
    Object.assign(run, {
      study:{repeat:'The gate closes before arrival at B.',adapt:'Arrival enables unloading at B.',decision:'Keep the remaining ticks visible before departure.'},
      source:'replay', platform:'Node.js', setup:'Begin each run at pier A during ebb.',
      changed:'Flood shortens the crossing window from three ticks to one.',
      probe:'Check the destination pier and allowed follow-up.',
      review:'The lamp indicates when slow travel will miss the gate.', verdict:'ready',
      routine:{policy:'Always choose slow.',conditions:'Ebb and flood at the same gate.',pairs:tides.length,baselineFixed,adaptFixed,fixed:Math.max(baselineFixed,adaptFixed),responsive},
      attempts:{
        idle:crossing('Ebb','idle'), baseline:crossing('Ebb','slow'),
        mistake:crossing('Ebb','drift'), repeat:crossing('Flood','slow'), adapt:crossing('Flood','fast')
      }
    })
    save(data.gameplay[stage],JSON.stringify(run))
    if (stage === 'prototype') assert.deepEqual(await checkPrototype(data,dir,true),[])
    else {
      data.requirements.tide.observed = 'Slow reached B at ebb. Only fast reached B at flood.'
      const {repeat,adapt} = run.attempts
      Object.assign(data.trials.signature, {
        actual:[repeat.state,adapt.state],
        reproduce:'Run the ferry with Flood slow and then Flood fast.',
        impact:'Only pier B allows unloading.'
      })
    }
  }
  return data
}
