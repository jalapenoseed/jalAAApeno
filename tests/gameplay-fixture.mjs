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
    opening:{
      splash:'The terminal prints a three-wave mark.',
      toTitle:'The waves settle into an underline.',
      title:'Last Ferry Home waits for a departure request.',
      routes:[{id:'new-game',selections:[{id:'tide',enter:'Open the sailing timetable.',choice:'Select ebb or flood.'}],
        toCutscene:'The timetable gives way to a dispatch.',
        cutscene:'The gatekeeper warns of the incoming tide as the last ferry loads.',
        toGameplay:'The gate lamp replaces the dispatch.',
        firstAction:'Choose speed while the gate is open.'}]
    },
    behavior:{
      requirement:'tide',
      reinforcing:{
        state:'Crates carried through the gate.',
        effect:'Each delivered crate earns two new orders.',
        returns:'Filling the orders increases the next load and its earning potential.'
      },
      balancing:{
        state:'Time needed to move the loaded ferry.',
        effect:'Each pair of crates adds one tick, making closure more likely.',
        returns:'A missed gate halves the next load, shortening the crossing.'
      },
      tradeoff:'Take the entire order or leave crates ashore to clear the gate.',
      recovery:'After a closure, try the lighter order at the same tide.',
      stop:'End the trip at either pier after reading the result.',
      safeguards:'Print the actual cause of a miss. Permit a fresh start at one crate.',
      timing:{
        immediate:'The lamp displays the available ticks.',
        action:'Cross or overshoot depending on throttle and load.',
        sequence:'See the order double until cargo delays arrival.',
        session:'Compare a full order with a lighter trip before leaving the pier.',
        lasting:'Carry knowledge of the weight limit into a new trip. Orders reset.'
      },
      lenses:[{
        id:'pattern-recognition',
        prediction:'Slow crossings at ebb work with two crates and fail with four.',
        test:'Hold the speed and tide fixed and accept each successive order.'
      }]
    },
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

function crossing(tide, input, load=1) {
  const ticks = tide === 'Flood' ? 1 : 3
  const cost = {drift:4, idle:Infinity, slow:2, fast:1}[input] + Math.floor(load/2)
  const overshoot = tide === 'Ebb' && input === 'fast'
  const metGoal = cost <= ticks && !overshoot
  return {
    input, state:metGoal ? 'state B' : 'state A', metGoal,
    order:metGoal ? load*2 : Math.max(1,Math.floor(load/2)),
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
    save(build, `// Ferry ${stage}. Run with Flood or Ebb, speed (slow or fast) and optional crate count.
${crossing}
console.log(crossing(process.argv[2], process.argv[3] || 'idle', Number(process.argv[4] ?? 1)))`)
    const run = await makeSession(data,dir,stage,build)
    const orders=[1]
    for (let i=0;i<4;i++) orders.push(crossing('Ebb','slow',orders.at(-1)).order)
    assert.deepEqual(orders,[1,2,4,2,4])
    Object.assign(run, {
      opening:[{id:'new-game',sequence:['splash','title','tide','cutscene','gameplay'],
        transitions:'The waves framed the title. The timetable closed before the dispatch and the gate lamp.',
        control:'The first speed command moved the ferry from pier A.',
        choices:'Flood gave the ferry one tick at departure.'}],
      behavior:{
        reinforcing:'Deliveries at ebb grew the order from one to two and then four.',
        balancing:'The four-crate load missed the gate and reduced the order to two.',
        pacing:'The tick display preceded arrival, the next order rose, and the delay reversed the run at four crates.',
        recovery:'The next slow trip delivered the reduced load on the same tide.',
        stop:'The command exited after printing the new order.',
        replay:'Try a smaller order at flood before committing to fast travel.',
        fairness:'Rerunning with one crate restored the starting choices after a miss.',
        lenses:[{
          id:'pattern-recognition',
          observation:'Successive orders at ebb were '+orders.join(', ')+'.',
          decision:'Keep the extra tick per pair and show the load beside the timer.'
        }]
      },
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
