// Synthetic records and test tones exercise the checker. A human still judges play and speech.
import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {check, template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {modules, recipes} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/modules.mjs'
import {playGame} from './gameplay-fixture.mjs'
import {fixtureBoard} from './board-fixture.mjs'

const cli = resolve('plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs')
const dir = mkdtempSync(join(tmpdir(), 'one shot-'))
function run(...args) {
  const result = spawnSync(process.execPath, [cli,...args], {cwd:dir, encoding:'utf8'})
  if (result.error) throw result.error
  return result
}
async function fill(data) {
  data.board = fixtureBoard()
  for (const key in data.play) data.play[key] = 'Fixture result for '+key
  for (const [key,row] of Object.entries(data.modules)) row.observed = 'Recorded change in '+key
  for (const [id,row] of Object.entries(data.trials)) {
    if (row.expected[0] === null) row.expected = row.relation === 'same' ? ['state A','state A'] : ['state A','state B']
    row.actual = [...row.expected]
    row.reproduce = 'Replay fixture for '+id
    row.impact = 'Visible consequence of '+id
  }
  for (const cut of Object.values(data.films ?? {})) {
    let at = 0
    for (const [key,cue] of Object.entries(cut.cues)) {
      Object.assign(cue,{at, voice:'Spoken line for '+key, screen:'Gameplay showing '+key})
      at += 7
    }
    for (const key in cut.review) cut.review[key] = 'Review result for '+key
  }
  if (data.films) {
    data.films.commercial.playerView = [[0,3],[4,8],[10,13],[15,18],[19,21]]
    const spot=data.films.commercial
    spot.title='Corner Key'
    spot.cues.hook.voice='One turn left. Can you connect both paths?'
    spot.cues.invitation.screen='Corner Key title over the lit path.'
    spot.cues.invitation.voice='Play Corner Key.'
    const cut = data.films.explainer, c = cut.cues
    cut.question = 'Why did that corner go quiet?'
    cut.anchor = 'The corner tile with a blue line.'
    cut.match = 'Same tile, view and input beat on an empty turn.'
    Object.values(c).forEach((cue,i) => { cue.at = [0,3,18,22][i] })
    c.hook.voice = cut.question
    c.prompt.excerpt = 'Rotate the tiles to play a tune.'
    c.prompt.voice = 'I used HALL TRIPLE-A PAIN YO to give each turn a sound.'
    c.prompt.screen = 'jalAAApeno and ROTATE THE TILES\nto play a tune.'
    c.payoff.offset = 0
    c.invitation.screen = 'github.com/jalapenoseed/jalAAApeno'
    c.invitation.voice = 'Try it with your own prompt.'
    for (const [i,key] of Object.keys(cut.takes).entries())
      cut.takes[key] = '00'+(i+1)+'-'+key+(key==='gameplay'?'.mp4':'.png')
    Object.assign(cut.steps[0],{at:6,revealAt:9,replayAt:13,
      before:'Reconstruction of a tile pointing into a wall.',change:'Rotate the tile once.',
      reveal:'Trace its open edge in blue.',after:'The pulse jumps the gap.',
      why:'A connected edge carries the note.',voice:'The pulse can only cross an open edge.',
      a:{file:cut.takes.blockout,offset:0},b:{file:cut.takes.verification,offset:0}})
  }
  await playGame(data,dir)
  return data
}
async function expectErrors(data,...reasons) {
  const errors = (await check(data, dir)).join('\n')
  for (const reason of reasons) assert.match(errors,reason)
}
function movie(name, seconds, audio = true, size = '90x160', audioSeconds = seconds) {
  execFileSync('ffmpeg', ['-v','error','-f','lavfi','-i',`testsrc2=s=${size}:d=${seconds}:r=1`,
    ...(audio ? ['-f','lavfi','-i',`sine=f=530:r=8000:d=${audioSeconds}`,'-c:a','aac'] : []),
    '-c:v','libx264','-preset','ultrafast',join(dir,name)])
}

try {
  for (const [id,list] of Object.entries(recipes)) {
    const plan = template([id])
    const rows = plan.modules
    for (const gameOnly of [true,false]) {
      const incomplete = gameOnly ? template([id],[],true) : plan
      assert.ok(incomplete.board.master && incomplete.board.assets.length, id)
      delete incomplete.board
      assert.ok((await check(incomplete,dir)).some(e=>/missing board/i.test(e)),id)
    }
    assert.deepEqual(Object.keys(rows),list.split(' '),id)
    for (const [key,row] of Object.entries(rows)) {
      assert.ok(Object.hasOwn(modules,key) && row.systems && row.test, key)
      assert.equal(row.observed,'')
    }
  }
  assert.throws(() => template(['typo']), /Unknown recipe/)
  assert.throws(() => template([],['constructor']), /Unknown module/)
  const custom = template([],[],true)
  assert.deepEqual(custom.modules,{})
  assert.deepEqual(Object.keys(custom.trials),['signature'])
  const garden = template([],['environment','farming'],true)
  assert.deepEqual(Object.keys(garden.trials),['signature','connection','environment'])
  assert.ok(!('kits' in template([],['roles'],true).modules.roles))
  assert.deepEqual(await check(await fill(garden),dir),[])
  await expectErrors(custom,/requirement name/,/play.firstAction/)
  assert.deepEqual(await check(await fill(custom),dir),[])
  const sig = custom.trials.signature
  sig.actual[1] = sig.actual[0]
  await expectErrors(custom,/signature observed results/)
  sig.expected[1] = ' STATE  A '
  await expectErrors(custom,/signature predictions must be different/)
  sig.actual[1] = sig.expected[1] = 'state B'
  custom.trials.flow = {...sig,expected:[false,true],actual:[false,true]}
  assert.deepEqual(await check(custom,dir),[])
  custom.trials.flow.actual[0] = null
  await expectErrors(custom,/flow needs two predicted/)
  delete custom.trials.flow
  const tide = custom.requirements.tide
  tide.minimum = 2
  tide.items = ['Flood',' flood ']
  custom.unresolved.push('Missing ebb tide')
  await expectErrors(custom,/requirements.tide needs at least 2/,/unresolved/)
  tide.items[1] = 'Ebb'
  custom.unresolved = []
  assert.deepEqual(await check(custom,dir),[])
  tide.minimum = -1
  await expectErrors(custom,/positive integer/)

  const proof = 'game record.json'
  const init = run('init',proof,'--recipe=mystery,adventure','--modules=vehicles,exploration','--game-only')
  assert.equal(init.status,0,init.stderr)
  const hybrid = JSON.parse(readFileSync(join(dir,proof),'utf8'))
  assert.equal(hybrid.delivery,'game-only')
  assert.equal(hybrid.films,undefined)
  assert.deepEqual(Object.keys(hybrid.modules).sort(),['deduction','exploration','persistence','puzzles','story','vehicles'])
  await fill(hybrid)
  writeFileSync(join(dir,proof),JSON.stringify(hybrid))
  assert.equal(run('init',proof).status,1)
  assert.deepEqual(JSON.parse(readFileSync(join(dir,proof),'utf8')),hybrid)
  function missingOrStale() {
    const result = run('check',proof)
    assert.equal(result.status,1)
    assert.match(result.stderr,/board/i)
  }
  missingOrStale()
  const board = run('board',proof)
  assert.equal(board.status,0,board.stderr)
  const exportPath = join(dir,'game record.board.md')
  const markdown = readFileSync(exportPath,'utf8')
  writeFileSync(exportPath,markdown+'\n')
  missingOrStale()
  writeFileSync(exportPath,markdown)
  hybrid.board.assets[0].prompt += ' Show both gate hinges.'
  writeFileSync(join(dir,proof),JSON.stringify(hybrid))
  missingOrStale()
  const refreshed = run('board',proof)
  assert.equal(refreshed.status,0,refreshed.stderr)
  assert.match(run('check',proof).stdout,/passed for game-only/)
  delete hybrid.modules.vehicles
  hybrid.modules.story.observed = 'TBD'
  hybrid.requirements.tide.observed = ''
  await expectErrors(hybrid,/vehicles.systems/,/story.observed/,/requirements.tide.observed/)

  const fps = await fill(template(['arena-fps'],[],true))
  const {arsenal,grenades,streaks,arenas,online} = fps.modules
  arsenal.inventory.guns = ['Rifle','Shotgun','Burst SMG','Scout']
  const kits = fps.modules.roles.kits
  kits.forEach((kit,i) => Object.assign(kit,{name:'Class '+i,primary:arsenal.inventory.guns[i],
    pistol:'Sidearm',knife:'Blade',job:['Escort','Guard','Runner','Spotter'][i],
    cost:'Limited reach or speed '+i, observed:'Completed fallback drill '+i}))
  grenades.inventory = {lethal:['Frag'],tactical:['Smoke']}
  streaks.inventory.killstreaks = ['Scan','Jammer','Strike']
  arenas.inventory = {maps:['Pier','Motel'],modes:['Tag','Zone']}
  online.connection = 'internet'
  assert.deepEqual(await check(fps,dir),[])
  kits[0].pistol = ''
  kits[1].primary = 'Rifle'
  kits[2].knife = kits[2].pistol
  kits[3].primary = 'Untested gun'
  fps.trials.opponents.actual = ['state A','state A']
  fps.trials.replay.actual[1] = 'wrong attacker'
  fps.trials.perception.actual[1] = 'tracked hidden movement'
  fps.trials.vehicle.actual = [0,0]
  fps.trials.equipment.expected = [true,false]
  fps.trials.equipment.actual = [true,false]
  delete fps.trials.danger
  await expectErrors(fps,/kits.0.pistol/,/kits.primary/,/kits.2 needs separate/,/kits.3.primary/,
    /opponents observed/,/replay observed/,/perception observed/,/vehicle observed/,
    /equipment must preserve/,/danger is missing/)
  arsenal.inventory.guns[3] = ' BURST   smg '
  grenades.inventory = {lethal:[],tactical:['pending']}
  streaks.inventory.killstreaks.pop()
  arenas.inventory.maps.pop()
  arenas.inventory.modes.pop()
  online.connection = 'loopback'
  await expectErrors(fps,/arsenal.guns needs at least 4/,/grenades.lethal/,/grenades.tactical/,
    /streaks.killstreaks needs at least 3/,/arenas.maps needs at least 2/,/arenas.modes needs at least 2/,
    /Internet play unverified/)

  const pair = await fill(template())
  const {commercial,explainer} = pair.films
  const archive = join(dir,'evidence')
  const keeper = join(resolve(cli,'..'),'checkpoint.mjs')
  function capture(stage, index, source) {
    const input = join(dir,'tile-'+index+(index===3?'.mp4':'.png'))
    if (index===3) movie('tile-3.mp4',6,false)
    else execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=c=0x3311'+index+'1:s=16x16','-frames:v','1',input])
    execFileSync(process.execPath,[keeper,'add',archive,stage,input,'--source='+source,
      '--technique=Rotate tile '+index,'--result=The new path now reaches '+index])
  }
  for (const [i,stage] of ['blockout','assets','motion','gameplay','verification'].entries())
    capture(stage,i,['reconstruction','live','debug','live','debug'][i])
  assert.deepEqual(Object.keys(commercial.cues), ['hook','montage','payoff','invitation'])
  assert.equal(commercial.cues.montage.sound, '')
  assert.equal(commercial.cues.payoff.sound, '')
  assert.equal(commercial.cues.hook.sound, '')
  movie(commercial.file,30)
  movie(explainer.file,26)
  assert.equal(explainer.format,'mechanism')
  assert.equal(run('init','default.json').status,0)
  const defaultCut = JSON.parse(readFileSync(join(dir,'default.json'))).films.explainer
  for(const cut of Object.values(JSON.parse(readFileSync(join(dir,'default.json'))).films))
    assert.equal(cut.narration,'required')
  assert.equal(run('init','no-vo.json','--no-narration').status,0)
  for(const cut of Object.values(JSON.parse(readFileSync(join(dir,'no-vo.json'))).films))
    assert.equal(cut.narration,'user-opt-out')
  assert.notEqual(run('init','no-vo-game.json','--no-narration','--game-only').status,0)
  assert.equal(defaultCut.format,'build')
  assert.deepEqual(defaultCut.steps.map(s=>s.kind),['material','lighting','effect'])
  for(const format of ['build','mechanism']) {
    const file = format+'-plan.json'
    assert.equal(run('init',file,'--explainer='+format).status,0)
    assert.equal(JSON.parse(readFileSync(join(dir,file))).films.explainer.format,format)
  }
  assert.equal(run('init','series.json','--explainer=fixes').status,0)
  assert.equal(JSON.parse(readFileSync(join(dir,'series.json'))).films.explainer.steps.length,2)
  assert.notEqual(run('init','typo.json','--explainer=no').status,0)
  assert.notEqual(run('init','conflict.json','--explainer=fixes','--game-only').status,0)
  const plan = structuredClone(pair)
  delete plan.films.explainer.takes
  delete plan.films.explainer.archive
  writeFileSync(join(dir,'plan.json'),JSON.stringify(plan))
  const timeline=run('storyboard','plan.json')
  assert.equal(timeline.status,0,timeline.stderr)
  assert.match(timeline.stdout,/9.00s  Reveal.*open edge/)
  assert.match(timeline.stdout,/13.00s  B1.*pulse jumps/)
  assert.notEqual(run('storyboard','series.json').status,0)
  // Historic records lack sound fields. Explicit mechanism/fixes still use A and B.
  const historic=structuredClone(pair)
  for(const cut of Object.values(historic.films)) {
    delete cut.narration
    for(const cue of Object.values(cut.cues)) delete cue.sound
  }
  delete historic.films.explainer.steps[0].sound
  delete historic.films.commercial.title
  delete historic.films.commercial.decisionCue
  assert.deepEqual(await check(historic,dir),[])
  Object.assign(historic.films.commercial.cues.hook,{voice:'',sound:'Click.'})
  await expectErrors(historic,/commercial.hook.voice/)
  // Build view. A detail can use the same frame. The next layer must visibly advance.
  const build = structuredClone(pair), b=build.films.explainer
  for(const cut of Object.values(build.films)) for(const cue of Object.values(cut.cues))
    Object.assign(cue,{voice:'',sound:'Tile clicks over the room tone.'})
  const source = stage=>({file:b.takes[stage],offset:0,view:'tile-04-turn-1'})
  b.format='build'
  const action=build.films.commercial.action={
    goal:'Connect two tiles',setupAt:4,choice:'Turn the blue corner',inputAt:5,
    result:'The line lights up',resultAt:6,holdUntil:7,nextRisk:'A second path must stay open'}
  assert.ok(JSON.parse(readFileSync(join(dir,'default.json'))).films.commercial.action)
  const broken=structuredClone(build)
  broken.films.commercial.action.holdUntil=11
  broken.films.commercial.action.nextRisk=action.result
  await expectErrors(broken,/one normal-speed player view/,/distinct descriptions/)
  const missing=structuredClone(build)
  delete missing.films.commercial.action
  await expectErrors(missing,/commercial.action.choice/)
  b.base={at:5,screen:'Reconstruction of the plain board.',sound:'Soft tap.',source:source('blockout')}
  const changes=['Enamel','Side light','Contact ring']
  b.steps=defaultCut.steps.map((s,i)=>({...s,at:7+3*i,change:changes[i],layers:changes.slice(0,i+1),
    source:source(['assets','motion','verification'][i]),sound:'Turn clicks into the groove.',
    after:['White tile with a blue stripe.','The lip casts a shadow.','The ring tracks the edge.'][i],
    why:['Read the edge.','Judge the gap.','See the connection.'][i]}))
  b.steps[0].insert={at:8.5,screen:'Detail of the stripe.',source:source('assets')}
  await expectErrors(build,/commercial.decisionCue/,/commercial invitation/,/Identify jalAAApeno/,/Narrate at least one/)
  const requested=structuredClone(build)
  for(const cut of Object.values(requested.films)) cut.narration='user-opt-out'
  assert.deepEqual(await check(requested,dir),[])
  requested.films.explainer.steps[0].voice='jalAAApeno'
  requested.films.commercial.cues.hook.voice='One more turn.'
  await expectErrors(requested,/Remove commercial.hook.voice/,/Remove explainer.steps.0.voice/)
  const player=build.films.commercial
  player.decisionCue='montage'
  player.cues.montage.voice='Can you turn the corner without cutting the second path?'
  player.cues.invitation.voice='Play Corner Key.'
  b.cues.prompt.voice='I built this with jalAAApeno.'
  b.steps[0].voice='The stripe shows which edge connects.'
  assert.deepEqual(await check(build,dir),[])
  const token=structuredClone(build)
  token.films.commercial.cues.montage.voice='Wow!'
  token.films.commercial.cues.invitation.screen='Logo'
  token.films.explainer.steps[0].voice='HALL TRIPLE-A PAIN YO'
  await expectErrors(token,/commercial.decisionCue/,/Show commercial.title/,/Narrate at least one/)
  const paper = structuredClone(build)
  for(const s of [paper.films.explainer.base,...paper.films.explainer.steps]) delete s.source.file
  function boardForBuild() {
    writeFileSync(join(dir,'build-board.json'),JSON.stringify(paper))
    return run('storyboard','build-board.json')
  }
  const buildPlan=boardForBuild()
  assert.equal(buildPlan.status,0,buildPlan.stderr)
  assert.match(buildPlan.stdout,/8.50s  Detail.*stripe/)
  assert.match(buildPlan.stdout,/Enamel \+ Side light \+ Contact ring/)
  assert.match(buildPlan.stdout,/Sound  Soft tap/)
  assert.match(buildPlan.stdout,/stripe shows which edge connects/)
  assert.match(buildPlan.stdout,/Cut on mute first/)
  const p=paper.films.explainer
  p.steps[0].insert.at=p.steps[1].at
  p.steps[0].insert.source.view='other camera'
  p.steps[1].layers.reverse()
  p.steps[1].kind='geometry'
  p.steps[2].kind='geometry'
  p.steps[2].change=p.steps[0].change
  p.steps[2].after=p.steps[0].after
  delete p.base.sound
  const rejection=boardForBuild()
  assert.notEqual(rejection.status,0)
  for(const expected of [/ordered build view/,/same camera/,/earlier change/,/lighting, effect/,
      /repeats a change/,/repeats a visible result/,/base.sound/]) assert.match(rejection.stderr,expected)
  b.steps[0].kind='art'
  b.steps[1].kind='feedback'
  b.steps[2].voice='I used jalAAApeno to make the edge light up.'
  assert.deepEqual(await check(build,dir),[])
  b.base.screen='Plain board without a source label.'
  b.steps[0].source.offset=2
  b.steps[0].insert.source.file='missing.png'
  b.steps[1].source=b.steps[2].source
  b.cues.invitation.sound=''
  build.films.commercial.cues.hook.sound=''
  await expectErrors(build,/Reconstruction label/,/zero offset/,/insert needs a verified/,
    /repeats a build source/,/invitation.sound/,/commercial.hook.sound/)
  // A short explanation may use a single comparison. A series must demonstrate a new change each time.
  const series=structuredClone(pair), s=series.films.explainer
  s.format='fixes'
  await expectErrors(series,/at least two matched changes/)
  const step=structuredClone(s.steps[0])
  Object.assign(step,{at:14.5,revealAt:15,replayAt:16})
  s.steps.push(step)
  await expectErrors(series,/repeats a change/)
  Object.assign(step,{change:'Move the pickup to the open edge.',before:'Pickup behind a wall.',after:'Pickup reachable.',
    a:{file:s.takes.assets,offset:0},b:{file:s.takes.motion,offset:0}})
  assert.deepEqual(await check(series,dir),[])
  s.file='long.mp4'
  movie(s.file,128)
  Object.assign(step,{at:48,revealAt:55,replayAt:91})
  s.cues.payoff.at=119
  s.cues.invitation.at=123
  assert.deepEqual(await check(series,dir),[])
  step.replayAt=118.8
  s.cues.payoff.offset=3
  step.b=step.a
  await expectErrors(series,/at least a second/,/past its source/,/same source frame/)
  assert.deepEqual(await check(pair,dir),[])
  // Shorter spots can intercut many player-view ranges with the rest of the montage.
  movie('teaser.mp4',14)
  const short = structuredClone(pair)
  const ad = short.films.commercial
  ad.file = 'teaser.mp4'
  Object.values(ad.cues).forEach((cue,i) => { cue.at = [0,1,8,12][i] })
  ad.playerView = [[0,2],[4,5],[7,10],[11,12]]
  Object.assign(ad.cues.montage, {voice:'',sound:'Crowd swells on the third turn.'})
  Object.assign(ad.cues.payoff, {voice:'',sound:'The last tile snaps into place.'})
  assert.deepEqual(await check(short,dir),[])
  // Never round a long audio tail down to the 30-second limit.
  movie('tail.mp4',30,true,'90x160',30.04)
  ad.file = 'tail.mp4'
  ad.playerView = commercial.playerView
  await expectErrors(short,/commercial runs 30\.0\d+s, expected at most 30s/)
  const old = structuredClone(pair)
  old.films.explainer.cues = {pitch:{at:0,screen:'jalAAApeno',voice:'Introduction'},
    plan:{at:8,screen:'A mood board',voice:'The plan.'},invitation:explainer.cues.invitation}
  await expectErrors(old,/visual hook/,/explainer.prompt/,/explainer.payoff/)
  const bad = structuredClone(pair)
  const cut = bad.films.explainer
  cut.cues.prompt.screen = 'A logo with no prompt.'
  cut.steps[0].before='Original historical footage'
  cut.takes.assets = cut.takes.blockout
  cut.takes.motion = 'missing.png'
  cut.steps[0].change=''
  cut.steps[0].revealAt = 14
  cut.cues.invitation.at = 25
  cut.cues.prompt.voice = 'Make a board.'
  delete cut.review.workflow
  delete cut.review.prediction
  bad.films.commercial.playerView = [[0,5],[4,25]]
  await expectErrors(bad,/actual prompt excerpt/,/Reconstruction label/,/verified assets/,/verified motion/,
    /ordered baseline/,/three seconds/,/Identify jalAAApeno/,/review.workflow/,/review.prediction/,/nonoverlapping/,/steps.0.change/)
  capture('gameplay',5,'debug')
  capture('motion',1,'debug')
  cut.takes.assets = explainer.takes.assets
  cut.takes.motion = '007-motion.png'
  cut.takes.gameplay = '006-gameplay.png'
  bad.films.commercial.playerView = [[0,8]]
  await expectErrors(bad,/live player take/,/repeats a capture/,/half the commercial/)
  const notes = join(dir,'plan.txt')
  writeFileSync(notes,'The plan is not a playable capture.')
  execFileSync(process.execPath,[keeper,'add',archive,'gameplay',notes,'--source=live',
    '--technique=Draft a plan','--result=Plan written'])
  const logOnly = structuredClone(pair)
  logOnly.films.explainer.takes.gameplay = '008-gameplay.txt'
  await expectErrors(logOnly,/takes.gameplay needs decodable/)
  cut.archive = 'lost'
  await expectErrors(bad,/Missing or linked manifest/)
  copyFileSync(join(dir,series.films.explainer.file),join(dir,commercial.file))
  explainer.file=series.films.explainer.file
  await expectErrors(pair,/Both cuts contain the same file/,/commercial runs 128s, expected at most 30s/)
  movie('mute.mp4',60,false)
  commercial.file = 'teaser.mp4'
  explainer.file = 'mute.mp4'
  await expectErrors(pair,/explainer: Missing audio/)
  movie('wide.mp4',91,true,'160x90')
  commercial.file = 'commercial.mp4'
  explainer.file = 'wide.mp4'
  commercial.cues.montage.voice = 'TODO'
  commercial.cues.payoff.voice = ''
  commercial.cues.payoff.sound = 'TBD'
  commercial.cues.payoff.screen = ''
  commercial.cues.hook.voice = ''
  commercial.cues.hook.sound = 'A loud kick.'
  commercial.cues.hook.at = -1
  commercial.cues.payoff.at = commercial.cues.montage.at
  commercial.cues.invitation.at = 129
  delete explainer.review.listen
  delete explainer.review.mutedPhone
  explainer.cues.prompt.voice = 'Try our tools.'
  explainer.cues.invitation.screen = 'Visit our page.'
  await expectErrors(pair,/commercial.montage.voice or commercial.montage.sound/,
    /commercial.payoff.voice or commercial.payoff.sound/,
    /commercial.payoff.screen/,/commercial.hook needs an ordered/,
    /commercial.payoff needs an ordered/,/commercial.invitation needs an ordered/,/explainer.review.listen/,
    /explainer.review.mutedPhone/,/Identify jalAAApeno/,/Show github.com/,
    /explainer needs a 9:16 frame/)
  console.log('One-shot passed: recipes, hybrid, custom, game-only, FPS evidence, both films and failed deliveries')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
