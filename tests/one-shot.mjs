// Synthetic records and test tones exercise the checker. A human still judges play and speech.
import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {check, template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {modules, recipes} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/modules.mjs'
import {fixtureBoard} from './board-fixture.mjs'

const cli = resolve('plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs')
const dir = mkdtempSync(join(tmpdir(), 'one shot-'))
function run(...args) {
  const result = spawnSync(process.execPath, [cli,...args], {cwd:dir, encoding:'utf8'})
  if (result.error) throw result.error
  return result
}
function fill(data) {
  data.build = 'Local fixture version 3'
  data.board = fixtureBoard()
  data.requirements = {tide:{test:'Wait on the pier for a full tide.',observed:'The route closed and reopened.'}}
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
    const c = data.films.explainer.cues
    Object.values(c).forEach((cue,i) => { cue.at = [0,4,9,15,22,29,36,44,51,56][i] })
    c.pitch.voice = 'Hey, I one-shot this game with HALL AHHHHHH PAIN YO.'
    c.prompt.excerpt = 'Rotate the tiles to play a tune.'
    c.prompt.voice = 'I asked for a puzzle you could solve by ear.'
    c.prompt.screen = 'My prompt: ROTATE THE TILES\nto play a tune.'
    c.pitch.screen = 'jalAAApeno and a working tile board'
    c.plan.voice = 'The jalAAApeno plan pairs a rotation puzzle with a sound cue.'
    c.invitation.voice = 'Try HALL TRIPLE-A PAIN YO on your own idea today.'
    for (const [i,key] of ['blockout','assets','motion','gameplay','verification'].entries())
      c[key].take = '00'+(i+1)+'-'+key+'.png'
    c.blockout.screen = 'Reconstruction of the first tile grid'
    data.films.explainer.cues.invitation.screen = 'github.com/jalapenoseed/jalAAApeno'
  }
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
  assert.deepEqual(Object.keys(garden.trials),['signature','environment'])
  assert.ok(!('kits' in template([],['roles'],true).modules.roles))
  assert.deepEqual(await check(fill(garden)),[])
  await expectErrors(custom,/requirement name/,/play.firstAction/)
  assert.deepEqual(await check(fill(custom)),[])
  const sig = custom.trials.signature
  sig.actual[1] = sig.actual[0]
  await expectErrors(custom,/signature observed results/)
  sig.expected[1] = ' STATE  A '
  await expectErrors(custom,/signature predictions must be different/)
  sig.actual[1] = sig.expected[1] = 'state B'
  custom.trials.flow = {...sig,expected:[false,true],actual:[false,true]}
  assert.deepEqual(await check(custom),[])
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
  assert.deepEqual(await check(custom),[])
  tide.minimum = -1
  await expectErrors(custom,/positive integer/)

  const proof = 'game record.json'
  const init = run('init',proof,'--recipe=mystery,adventure','--modules=vehicles,exploration','--game-only')
  assert.equal(init.status,0,init.stderr)
  const hybrid = JSON.parse(readFileSync(join(dir,proof),'utf8'))
  assert.equal(hybrid.delivery,'game-only')
  assert.equal(hybrid.films,undefined)
  assert.deepEqual(Object.keys(hybrid.modules).sort(),['deduction','exploration','persistence','puzzles','story','vehicles'])
  fill(hybrid)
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

  const fps = fill(template(['arena-fps'],[],true))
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
  assert.deepEqual(await check(fps),[])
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

  const pair = fill(template())
  const {commercial,explainer} = pair.films
  const archive = join(dir,'evidence')
  const keeper = join(resolve(cli,'..'),'checkpoint.mjs')
  function capture(stage, index, source) {
    const input = join(dir,'tile-'+index+'.png')
    execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=c=0x3311'+index+'1:s=16x16','-frames:v','1',input])
    execFileSync(process.execPath,[keeper,'add',archive,stage,input,'--source='+source,
      '--technique=Rotate tile '+index,'--result=The new path now reaches '+index])
  }
  for (const [i,stage] of ['blockout','assets','motion','gameplay','verification'].entries())
    capture(stage,i,['reconstruction','live','debug','live','debug'][i])
  assert.deepEqual(Object.keys(commercial.cues), ['hook','montage','payoff','invitation'])
  assert.equal(commercial.cues.montage.sound, '')
  assert.equal(commercial.cues.payoff.sound, '')
  assert.equal(commercial.cues.hook.sound, undefined)
  movie(commercial.file,30)
  movie(explainer.file,60)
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
  // A single isolated rule with a closing URL passed the 0.9.0 template.
  const old = structuredClone(pair)
  old.films.explainer.cues = {goal:{at:0,screen:'Heat meter',voice:'Get the bonus.'},
    comparison:{at:30,screen:'Two dunks',voice:'More heat increases reach.'},
    pitch:{at:49,screen:'jalAAApeno',voice:'Try jalAAApeno.'},invitation:explainer.cues.invitation}
  await expectErrors(old,/opening five/,/explainer.prompt/,/explainer.blockout/,/explainer.motion/,/explainer.gameplay/)
  const bad = structuredClone(pair)
  const cut = bad.films.explainer
  cut.cues.prompt.screen = 'A logo with no prompt.'
  cut.cues.blockout.screen = 'Original historical footage'
  cut.cues.assets.take = cut.cues.blockout.take
  cut.cues.motion.take = 'missing.png'
  cut.cues.gameplay.at = 30
  cut.cues.invitation.at = 59
  cut.cues.plan.voice = 'Make a board.'
  cut.cues.invitation.voice = 'Play the game.'
  delete cut.review.workflow
  bad.films.commercial.playerView = [[0,5],[4,25]]
  await expectErrors(bad,/actual prompt excerpt/,/reconstruction label/,/verified assets/,/verified motion/,/40%/,/three seconds/,
    /plan or verification/,/spoken close/,/review.workflow/,/nonoverlapping/)
  capture('gameplay',5,'debug')
  capture('motion',1,'debug')
  cut.cues.assets.take = explainer.cues.assets.take
  cut.cues.motion.take = '007-motion.png'
  cut.cues.gameplay.take = '006-gameplay.png'
  bad.films.commercial.playerView = [[0,8]]
  await expectErrors(bad,/live player take/,/repeats a capture/,/half the commercial/)
  const notes = join(dir,'plan.txt')
  writeFileSync(notes,'The plan is not a playable capture.')
  execFileSync(process.execPath,[keeper,'add',archive,'gameplay',notes,'--source=live',
    '--technique=Draft a plan','--result=Plan written'])
  const logOnly = structuredClone(pair)
  logOnly.films.explainer.cues.gameplay.take = '008-gameplay.txt'
  await expectErrors(logOnly,/gameplay.take needs decodable/)
  cut.archive = 'lost'
  await expectErrors(bad,/Missing or linked manifest/)
  copyFileSync(join(dir,explainer.file),join(dir,commercial.file))
  await expectErrors(pair,/Both cuts contain the same file/,/commercial runs 60s, expected at most 30s/)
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
  commercial.cues.invitation.at = 60
  delete explainer.review.listen
  delete explainer.review.mutedPhone
  explainer.cues.pitch.voice = 'Try our tools.'
  explainer.cues.invitation.screen = 'Visit our page.'
  await expectErrors(pair,/commercial.montage.voice or commercial.montage.sound/,
    /commercial.payoff.voice or commercial.payoff.sound/,/commercial.hook.voice/,
    /commercial.payoff.screen/,/commercial.hook needs an ordered/,
    /commercial.payoff needs an ordered/,/commercial.invitation needs an ordered/,/explainer.review.listen/,
    /explainer.review.mutedPhone/,/Identify jalAAApeno/,/Show github.com/,/explainer needs a 9:16/,
    /explainer runs 91s, expected 60[-–]90s/)
  console.log('One-shot passed: recipes, hybrid, custom, game-only, FPS evidence, both films and failed deliveries')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
