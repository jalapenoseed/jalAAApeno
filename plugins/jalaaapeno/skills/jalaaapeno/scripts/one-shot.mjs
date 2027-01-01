// One-shot delivery record. The checker validates reported evidence, not the truth of a playtest.
import {createHash} from 'node:crypto'
import {createReadStream, readFileSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {cuts,filmTemplate,playerViewErrors,builderErrors,commercialReadErrors} from './launch.mjs'
import {storyboard} from './explainer.mjs'
import {inspectMovie} from './movie.mjs'
import {modules, recipes} from './modules.mjs'
import {makeTrials, checkTrials} from './depth.mjs'
import {makeBoard, checkBoard, exportBoard, checkExport} from './board.mjs'
import {makeGameplay,planErrors,createSession,checkPrototype,checkGameplay} from './gameplay.mjs'
import {makeOriginality,fromDraw} from './originality.mjs'
import {lookup} from './techniques.mjs'
import {makeBehavior,suggestions,lenses} from './behavior.mjs'
import {parseArgs} from 'node:util'

const usage = 'one-shot.mjs list\n       one-shot.mjs init proof.json [--draw=draw.json] [--recipe=id,...] [--modules=id,...] [--lenses=id,...] [--game-only | --explainer=build|mechanism|fixes] [--no-narration]\n       one-shot.mjs storyboard proof.json\n       one-shot.mjs board proof.json [--prompts=new-directory]\n       one-shot.mjs session proof.json prototype rough.zip\n       one-shot.mjs playable proof.json\n       one-shot.mjs session proof.json final game.zip\n       one-shot.mjs check proof.json'
const games = ['firstAction','breadth','variation','integration','recovery','outcome','visuals','motion','sound','controlsAndAccess','performance']
const entries = (keys, fn = () => '') => Object.fromEntries(keys.map(k => [k,fn(k)]))
const record = v => v && typeof v === 'object' && !Array.isArray(v)
const filled = v => typeof v === 'string' && v.trim() && !/^(?:todo|tbd|pending|n\/a|none|yes|ok|pass(?:ed)?|fail(?:ed)?|blocked|incomplete|unknown|untested|unverified|[-.]+|\[.*\]|<.*>)$/i.test(v.trim())
const normalize = v => v.trim().toLowerCase().replace(/\s+/g,' ')

function select(ids,add) {
  if (!Array.isArray(ids) || !Array.isArray(add)) throw Error('recipes and add must be arrays')
  const selected = ids.flatMap(id => {
    if (typeof id !== 'string' || !Object.hasOwn(recipes,id)) throw Error('Unknown recipe: '+id)
    return recipes[id].split(' ')
  }).concat(add)
  for (const id of selected)
    if (typeof id !== 'string' || !Object.hasOwn(modules,id)) throw Error('Unknown module: '+id)
  return [...new Set(selected)]
}

export function template(ids = [], add = [], gameOnly = false, format = 'mechanism') {
  const data = {recipes:ids, add, delivery:gameOnly ? 'game-only' : 'both',
    originality:makeOriginality(), gameplay:makeGameplay(), board:makeBoard(), build:'', unresolved:[],
    requirements:{'[name the mechanic]':{input:'',state:'',next:'',test:'',observed:''}}, play:entries(games)}
  data.modules = entries(select(ids,add), id => {
    const {systems,test,minimums,internet} = modules[id]
    const row = {systems,test,observed:''}
    if (minimums) row.inventory = entries(Object.keys(minimums), () => [])
    if (internet) row.connection = ''
    return row
  })
  if (!gameOnly) data.films = entries(Object.keys(cuts),name=>filmTemplate(name,format))
  data.trials = makeTrials(Object.keys(data.modules),ids)
  if (ids.includes('arena-fps')) data.modules.roles.kits = Array.from({length:4},
    () => ({name:'',primary:'',pistol:'',knife:'',job:'',cost:'',observed:''}))
  return data
}

async function digest(file) {
  const hash = createHash('sha256')
  for await (const bytes of createReadStream(file)) hash.update(bytes)
  return hash.digest('hex')
}

export async function check(data, directory = '.') {
  const errors = []
  function need(v, key) {
    if (!filled(v)) errors.push(key+' needs a concrete entry')
  }
  function inventory(key,list,min) {
    if (!Number.isSafeInteger(min) || min < 1) errors.push(key+' needs a positive integer minimum')
    else if (!Array.isArray(list) || list.some(s => !filled(s)) || new Set(list.map(normalize)).size < min)
      errors.push(key+' needs at least '+min+' distinct '+(min === 1 ? 'name' : 'names'))
  }
  if (!record(data)) return ['Expected a JSON object']
  if (!['game-only','both'].includes(data.delivery)) errors.push('Choose game-only or both')
  errors.push(...checkBoard(data.board,true))
  errors.push(...await checkGameplay(data, directory))
  need(data.build, 'build')
  if (!Array.isArray(data.unresolved) || data.unresolved.length)
    errors.push('List outstanding requirements in unresolved. Only an empty array passes.')
  if (!record(data.requirements) || !Object.keys(data.requirements).length)
    errors.push('List genre requirements with test results')
  else for (const [name, proof] of Object.entries(data.requirements)) {
    need(name, 'requirement name')
    need(proof?.test, 'requirements.'+name+'.test')
    need(proof?.observed, 'requirements.'+name+'.observed')
    if (record(proof) && ('minimum' in proof || 'items' in proof))
      inventory('requirements.'+name,proof.items,proof.minimum)
  }
  for (const key of games) need(data.play?.[key], 'play.'+key)
  const selected = select(data.recipes,data.add)
  if (!record(data.modules)) errors.push('Expected a modules object')
  else for (const id of Object.keys(data.modules))
    if (!selected.includes(id)) errors.push('Undeclared module '+id+'. Include it in add or use requirements for custom work.')
  for (const id of selected) {
    const row = data.modules?.[id]
    const {minimums,internet} = modules[id]
    for (const key of ['systems','test','observed']) need(row?.[key],id+'.'+key)
    for (const [key,min] of Object.entries(minimums ?? {})) inventory(id+'.'+key,row?.inventory?.[key],min)
    if (internet && row?.connection !== 'internet')
      errors.push('Internet play unverified. Record loopback or LAN honestly until separate networks complete a session.')
  }
  errors.push(...checkTrials(data.trials,selected,data.recipes,filled))
  if (data.recipes.includes('arena-fps')) {
    const kits = data.modules?.roles?.kits
    if (!Array.isArray(kits) || kits.length < 4) errors.push('Define at least four playable class kits')
    else {
      const primaries = new Set((Array.isArray(data.modules?.arsenal?.inventory?.guns)
        ? data.modules.arsenal.inventory.guns : []).filter(filled).map(normalize))
      for (const key of ['name','primary','job']) inventory('kits.'+key,kits.map(k => k?.[key]),kits.length)
      for (const [i,k] of kits.entries()) {
        for (const key of ['pistol','knife','cost','observed']) need(k?.[key],'kits.'+i+'.'+key)
        if (filled(k?.primary) && !primaries.has(normalize(k.primary)))
          errors.push('kits.'+i+'.primary needs a weapon from the tested arsenal')
        if (new Set([k?.primary,k?.pistol,k?.knife].filter(filled).map(normalize)).size !== 3)
          errors.push('kits.'+i+' needs separate primary, pistol and knife slots')
      }
    }
  }
  if (data.delivery !== 'both') return errors
  const seen = new Set()
  for (const [name,{max,beats}] of Object.entries(cuts)) {
    const cut = data.films?.[name]
    if (!record(cut)) { errors.push('Missing '+name); continue }
    let duration
    if (!filled(cut.file)) errors.push('Missing '+name+' file')
    else try {
      const file = resolve(directory,cut.file)
      const {width,height,seconds,runtime} = inspectMovie(file)
      duration = seconds
      if (Math.abs(width / height - 9/16) > .005) errors.push(name+' needs a 9:16 frame')
      // The commercial's cap includes every frame and any tail on the final mix.
      if (max!=null && runtime > max) errors.push(name+' runs '+runtime+'s, expected at most '+max+'s')
      const id = await digest(file)
      if (seen.has(id)) errors.push('Both cuts contain the same file')
      seen.add(id)
    } catch (e) { errors.push(name+': '+e.message) }
    if (name === 'explainer') {
      errors.push(...await builderErrors(cut,duration,directory,filled))
    } else {
      let prev = -1
      for (const key of beats) {
        const cue = cut.cues?.[key], label = name+'.'+key
        if (!Number.isFinite(cue?.at) || cue.at < 0 || cue.at <= prev || (duration != null && cue.at >= duration))
          errors.push(label+' needs an ordered start in seconds within the picture')
        else prev = cue.at
        need(cue?.screen,label+'.screen')
      }
      const build = data.films?.explainer?.format==='build' || cut.action!==undefined
      errors.push(...commercialReadErrors(cut,build,filled))
      errors.push(...playerViewErrors(cut,duration))
      // One continuous player-view interval must contain the setup, input and visible result.
      // Times document the intended edit. Confirm the action with overlays hidden on a phone.
      if (build) {
        const a=cut.action ?? {}, fields=['goal','choice','result','nextRisk']
        for (const k of fields) need(a[k],'commercial.action.'+k)
        if (fields.every(k=>filled(a[k])) && new Set(fields.map(k=>normalize(a[k]))).size<fields.length)
          errors.push('Give the goal, player choice, visible result and next risk distinct descriptions')
        const times=[a.setupAt,a.inputAt,a.resultAt,a.holdUntil]
        if (!times.every((n,i)=>Number.isFinite(n) && n>=0 && (!i || n>times[i-1])) ||
            !(a.holdUntil<=cut.cues?.invitation?.at) || !Array.isArray(cut.playerView) ||
            !cut.playerView.some(r=>Array.isArray(r) && r[0]<=a.setupAt && r[1]>=a.holdUntil))
          errors.push('Show setup, input, result and a hold in order within one normal-speed player view before the invitation')
      }
    }
    for (const key of ['gameplay','listen','mutedPhone']) need(cut.review?.[key], name+'.review.'+key)
  }
  return errors
}

async function run([op,...args]) {
  if (op === '--help') return console.log(usage)
  if (op === 'list' && !args.length) {
    console.log('Every new game opens with a logo splash → title screen → applicable selections → opening cutscene → gameplay. See references/opening.md.')
    console.log('All plans require both feedback loops and at least one behavioral lens. See references/behavior.md.')
    console.log('Lenses: '+[...Object.keys(lenses),'custom'].join(', '))
    for (const [id,group] of Object.entries(recipes)) console.log(id,'=>',group)
    console.log('\nMix modules or start with a blank custom game.')
    for (const [id,spec] of Object.entries(modules)) console.log(id,'-',spec.systems)
    return
  }
  const {values:v,positionals} = parseArgs({args,allowPositionals:true,options:{
    draw:{type:'string'},explainer:{type:'string'},recipe:{type:'string'},modules:{type:'string'},lenses:{type:'string'},'game-only':{type:'boolean'},
    'no-narration':{type:'boolean'},prompts:{type:'string'}
  }})
  if (positionals.length !== (op==='session' ? 3 : 1)) throw Error(usage)
  const [file] = positionals
  if (op === 'init' && v.prompts === undefined) {
    if(v['game-only'] && (v.explainer!==undefined || v['no-narration'])) throw Error('Choose game-only or film options')
    // New CLI projects use the cumulative build film. Keep the imported template API stable.
    const data = template(v.recipe?.split(','),v.modules?.split(','),v['game-only'],v.explainer ?? 'build')
    if (v.lenses!==undefined) data.gameplay.behavior=makeBehavior(v.lenses.split(','))
    if (v['no-narration']) for (const cut of Object.values(data.films)) cut.narration='user-opt-out'
    if (v.draw!==undefined) {
      data.originality = fromDraw(JSON.parse(readFileSync(v.draw,'utf8').replace(/^\uFEFF/,'')))
      data.board.title = data.originality.title
    }
    writeFileSync(file, JSON.stringify(data,null,2)+'\n',{flag:'wx'})
    console.log('Created '+file+'. Before the board, complete originality (references/originality.md), gameplay, requirements and the signature prediction. See references/gameplay.md. Run session and playable before expanding the first encounter.')
    if (data.recipes.length||data.add.length) {
      const guide = lookup({ids:data.recipes,add:data.add})
      for (const [key,comparison] of Object.entries(guide.comparisons)) console.log(key+' — '+comparison)
      console.log('Study candidates: '+guide.cards.map(c=>c.id).join(', '))
    }
    console.log('Use scripts/techniques.mjs to inspect candidates or define a custom technique. Link gameplay.study to a requirement. Compare the cue in both sessions.')
    console.log('Complete gameplay.opening. Transition from the logo splash to the game title, through the screens each route needs, then into the opening cutscene and gameplay. See references/opening.md.')
    const ideas=suggestions(data.recipes,data.add)
    console.log('Complete gameplay.behavior for a named requirement. Trace both feedback loops, plan a clean stop and test each selected lens twice. See references/behavior.md.')
    if(ideas.length) console.log('Feedback examples: '+ideas.slice(0,3).map(p=>p.title+' ('+p.lenses.join(', ')+')').join(' / '))
    console.log('Use scripts/behavior.mjs with the same recipes and modules for examples, or choose custom and name your own hypothesis.')
    if (data.films) {
      console.log('Commercial up to 30s including sound. Show the goal, decision and result. Change the risk on the next play.')
      console.log(v['no-narration']
        ? 'User requested speechless cuts. Use synchronized game sounds in both films.'
        : 'Cut both films on mute first, then record both reads. Voice the stakes and invitation for players. Explain a visible change and name jalAAApeno for builders. Leave space for the hit.')
      const format=data.films.explainer.format
      console.log(format==='build'
        ? 'Creator build film. Lock one replay, show the base, add one visible layer at a time and finish in live play. Run storyboard before recording. See references/build-film.md.'
        : 'Creator visual explainer ('+format+'). Open with a visible puzzle. Lock one replay, expose one cause at a time and match the result. Run storyboard before recording. See references/explainer.md.')
      console.log('Save blockout, assets, motion, gameplay and verification with checkpoint.mjs. Edit only what teaches the answer.')
    }
    return
  }
  const board = op === 'board'
  if ((!board && !['check','playable','session','storyboard'].includes(op)) || Object.keys(v).some(k => !board || k !== 'prompts')) throw Error(usage)
  const data = JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))
  const dir=dirname(resolve(file))
  if (op==='storyboard') return console.log(storyboard(data.films?.explainer,filled))
  if (board) {
    const plan=[...planErrors(data),...checkBoard(data?.board)]
    if (plan.length) throw Error('Incomplete plan\n- '+plan.join('\n- '))
    const path = exportBoard(data?.board,file,v.prompts,data)
    return console.log('Production plan written to '+path+'. Verify against real play before delivery.')
  }
  if (op==='session'||op==='playable') {
    const problems = [...checkBoard(data?.board), ...checkExport(data?.board,file,data)]
    if (problems.length) throw Error('Review the production board\n- '+problems.join('\n- '))
    if (op==='session') {
      const path=await createSession(data,dir,positionals[1],positionals[2])
      return console.log('Fill '+path+' from actual play. Record each opening sequence, transitions, choices and first control. Record both loops, recovery, a clean stop and each lens result. See references/gameplay.md and references/behavior.md.')
    }
    const errors=await checkPrototype(data,dir,true)
    if (errors.length) throw Error('Stop before expansion\n- '+errors.join('\n- '))
    return console.log('First playable evidence is consistent. Review the uninterrupted run before expanding.')
  }
  const problems = await check(data,dir)
  problems.push(...checkExport(data?.board,file,data))
  if (problems.length) throw Error('Incomplete one-shot\n- '+problems.join('\n- '))
  console.log('Record checks passed for '+data.delivery+'. This checks records and file integrity only. Verify play'+(data.delivery === 'both' ? ', narration, sound and edit' : '')+' by hand.')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1 })
