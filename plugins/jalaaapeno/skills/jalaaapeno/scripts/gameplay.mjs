// Minimum evidence for every game. No execution of supplied games or scripts.
import {createHash} from 'node:crypto'
import {createReadStream, lstatSync, readFileSync, writeFileSync} from 'node:fs'
import {isAbsolute, join, resolve} from 'node:path'
import {originalityErrors} from './originality.mjs'
import {studyFields,studyErrors} from './techniques.mjs'
import {makeOpening,openingErrors,makeOpeningReview,openingReviewErrors} from './opening.mjs'
import {makeBehavior,behaviorErrors,makeBehaviorReview,behaviorReviewErrors} from './behavior.mjs'

const object = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const key = v => String(v).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
const concrete = v => typeof v === 'string' && v.trim() &&
  !/^(?:todo|tbd|n\/?a|none|yes|no|ok|pass(?:ed)?|fail(?:ed)?|unverified|untested|unknown|skip(?:ped)?|incomplete|pending|placeholder|[-.]+|\[.*\]|<.*>)$/i.test(v.trim())
const scalar = v => Number.isFinite(v) || typeof v === 'boolean' || Boolean(concrete(v))
const stages = ['prototype','final']
const cases = ['idle','baseline','mistake','repeat','adapt']
const fields = names => Object.fromEntries(names.map(k=>[k,'']))
const design = ['promise','benchmark','standard','playerControl','automatic','cue','carry','rejectIf','deliveryReason']
const route = ['intent','engine','renderer','simulation','reason','probe']
const essentials = ['input','state','next','test']

export function makeGameplay() {
  return {mode:'', maxRoutineRate:null, ...fields(design), route:fields(route), opening:makeOpening(),
    study:{...fields(studyFields),term:''}, behavior:makeBehavior(),
    prototype:'prototype.play.json', final:'final.play.json'}
}

function requireFields(row, names, label, errors) {
  for (const name of names) if (!concrete(row?.[name])) errors.push(label+'.'+name+' needs a concrete entry')
}

export function planErrors(data) {
  const g = data?.gameplay, errors = originalityErrors(data)
  if (!object(g)) return ['Missing gameplay plan. Start from a fresh record and transfer the real evidence.']
  requireFields(g, [...design,...stages], 'gameplay', errors)
  if (!['challenge','expression'].includes(g.mode)) errors.push('Choose gameplay.mode challenge or expression')
  if (g.mode!=='challenge' && (Array.isArray(data.add) && data.add.includes('tournament') || data.modules?.tournament))
    errors.push('A scored tournament requires challenge mode and the fixed tactic test')
  if (g.mode==='challenge' && !(Number.isFinite(g.maxRoutineRate) && g.maxRoutineRate>=0 && g.maxRoutineRate<=0.5))
    errors.push('Set gameplay.maxRoutineRate from 0 to 0.5 on the balanced challenge test')
  errors.push(...openingErrors(g.opening,concrete))
  errors.push(...studyErrors(g.study,data.requirements,concrete))
  errors.push(...behaviorErrors(g.behavior,data.requirements))
  const signature=data.trials?.signature
  if (!concrete(signature?.question) || signature.relation!=='different' ||
      !Array.isArray(signature.expected) || signature.expected.length!==2 ||
      !signature.expected.every(scalar) || key(signature.expected[0])===key(signature.expected[1]))
    errors.push('Set trials.signature.question and predict two different states in expected before testing')
  const connected = Object.keys(data.requirements ?? {}).length>1 || Object.keys(data.modules ?? {}).length>1
  if (connected && (!concrete(data.trials?.connection?.question) || data.trials.connection.relation!=='different'))
    errors.push('Add trials.connection with a question and relation different to test linked systems')
  const r = g.route
  requireFields(r,route,'gameplay.route',errors)
  if (!['immersive-3d','layered','2d','nonvisual','custom'].includes(r?.intent))
    errors.push('Choose presentation intent immersive-3d, layered, 2d, nonvisual or custom')
  if (!['spatial-3d','planar','logical'].includes(r?.simulation))
    errors.push('Choose a spatial-3d, planar or logical simulation')
  if (r?.intent === 'immersive-3d' && r.simulation !== 'spatial-3d')
    errors.push('Immersive 3D requires spatial-3d world state and a playable spatial test')
  if (key(g.prototype) === key(g.final)) errors.push('Choose separate prototype and final session files')
  if (!object(data.requirements) || !Object.keys(data.requirements).length)
    errors.push('List the systems essential to the brief in requirements')
  else for (const [name,row] of Object.entries(data.requirements)) {
    if (!concrete(name)) errors.push('Replace the requirement name with a promised mechanic')
    requireFields(row,essentials,'requirements.'+name,errors)
  }
  return errors
}

// A plan can gain observations, new art and measured results without losing its
// identity. Changing the promise or removing a required system calls for a retest.
function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical)
  if (!object(v)) return v
  return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]))
}
function fingerprint(v) {
  return createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex')
}
function planId(d) {
  const systems = Object.fromEntries(Object.entries(d.requirements).map(([k,r]) =>
    [k, Object.fromEntries([...essentials,'minimum'].map(f=>[f,r[f]]))]))
  const {prototype,final,...gameplay}=d.gameplay
  const {question,relation,expected}=d.trials.signature
  const modules=Object.fromEntries(Object.entries(d.modules ?? {}).map(([name,m]) =>
    [name,{systems:m?.systems,test:m?.test}]))
  return fingerprint({gameplay,originality:d.originality,title:d.board?.title,systems,modules,
    signature:{question,relation,expected},connection:d.trials.connection?.question,
    delivery:d.delivery,recipes:d.recipes,add:d.add})
}

// Limit evidence to local files in the project. Never interpret a path as a URL
// or a command. The packaged build can itself be a multi-file project archive.
function file(dir,name,create=false) {
  if (!concrete(name) || isAbsolute(name) || /^[a-z]:/i.test(name) ||
      name.split(/[\\/]/).some(s=>!s || s==='..' || s==='.'))
    throw Error('Use a project-relative path without dot segments: '+name)
  let path = resolve(dir)
  const parts = name.split(/[\\/]/)
  for (const [i,part] of parts.entries()) {
    path = join(path,part)
    const info = lstatSync(path,{throwIfNoEntry:false})
    if (i === parts.length-1 && create && !info) return path
    if (i < parts.length-1 ? !info?.isDirectory() : !info?.isFile() || !info.size)
      throw Error('Missing, empty or linked evidence: '+name)
  }
  return path
}
async function hashBuild(dir,name) {
  if (/\.(?:mp4|mov|mkv|avi|m4v|webm|gif|jpe?g|png|webp)$/i.test(name))
    throw Error('A capture cannot replace a playable build or packaged rules: '+name)
  const h = createHash('sha256')
  for await (const bytes of createReadStream(file(dir,name))) h.update(bytes)
  return h.digest('hex')
}

export async function makeSession(data,dir,stage,build) {
  if (!stages.includes(stage)) throw Error('Choose prototype or final')
  const errors = planErrors(data)
  if (errors.length) throw Error(errors.join('\n'))
  const g=data.gameplay
  if (stages.some(s=>key(g[s])===key(build))) throw Error('A session cannot be its own build')
  const run = {stage,build,sha256:await hashBuild(dir,build),plan:planId(data),
    source:'',platform:'',setup:'',changed:'',probe:'',review:'',verdict:'revise',
    opening:makeOpeningReview(g.opening),
    behavior:makeBehaviorReview(g.behavior),study:fields(['repeat','adapt','decision']),attempts:{}}
  for (const id of cases) run.attempts[id] = {
    input:'',state:null,feedback:'',next:'',...(g.mode==='challenge'?{metGoal:null}:{})}
  if (g.mode==='challenge')
    run.routine={policy:'',conditions:'',pairs:null,baselineFixed:null,adaptFixed:null,fixed:null,responsive:null}
  if (g.route.simulation==='spatial-3d')
    run.spatial = {object:'',positions:[{from:'',effect:''},{from:'',effect:''}]}
  return run
}

function compare(run,g,signature) {
  const errors = []
  requireFields(run,['platform','setup','changed','probe','review'],'session',errors)
  if (!['replay','observed'].includes(run.source)) errors.push('Use an input replay or observed play session')
  errors.push(...openingReviewErrors(run.opening,g.opening,concrete))
  errors.push(...behaviorReviewErrors(run.behavior,g.behavior))
  requireFields(run.study,['repeat','adapt','decision'],'session.study',errors)
  if (object(run.study) && key(run.study.repeat)===key(run.study.adapt))
    errors.push('Describe the distinct cues or consequences in the repeated and adapted attempts')
  if (run.verdict!=='ready') errors.push('Repair the encounter and replay before marking it ready')
  const a=run.attempts
  if (!object(a)) return [...errors,'Missing ordinary input attempts']
  for (const id of cases) {
    const row = a[id]
    requireFields(row,['input','feedback','next'],id,errors)
    if (!scalar(row?.state)) errors.push(id+'.state needs an observed gameplay value')
    if (g.mode==='challenge' && row?.metGoal !== (id==='baseline'||id==='adapt'))
      errors.push(id+'.metGoal must demonstrate the stated tradeoff. Repair or change the test.')
  }
  if (errors.length) return errors
  if (key(a.baseline.input)!==key(a.repeat.input)) errors.push('Replay the identical baseline input under the changed condition')
  if (key(run.setup)===key(run.changed)) errors.push('Name the changed condition')
  if (key(a.idle.input)===key(a.baseline.input)) errors.push('Try the passive control separately')
  if (key(a.mistake.input)===key(a.baseline.input) || key(a.mistake.state)===key(a.baseline.state))
    errors.push('Demonstrate a distinct mistake or alternate gesture and its consequence')
  if (g.mode==='challenge' && key(a.baseline.state)===key(a.repeat.state))
    errors.push('The unchanged routine must lose its advantage on the measured state')
  for (const k of ['input','state','feedback','next'])
    if (key(a.repeat[k])===key(a.adapt[k])) errors.push('Show different '+k+' for repeated and adapted play')
  if ([a.repeat,a.adapt].some((v,i)=>v.state!==signature.expected[i]))
    errors.push('The observed repeat and adapt states must meet the planned signature predictions')
  if (run.stage==='final' && (!Array.isArray(signature?.actual) ||
      [a.repeat,a.adapt].some((v,i)=>v.state!==signature.actual[i])))
    errors.push('trials.signature.actual must match final repeat and adapt states in order')
  if (g.mode==='challenge') {
    const r=run.routine
    requireFields(r,['policy','conditions'],'routine',errors)
    if (!Number.isSafeInteger(r?.pairs) || r.pairs<2 || r.pairs%2 ||
        ![r.baselineFixed,r.adaptFixed,r.fixed,r.responsive].every(n=>Number.isSafeInteger(n) && n>=0 && n<=r.pairs))
      errors.push('Use an even number of paired conditions. Count goals with each fixed input and with responsive play.')
    else if (r.fixed < Math.max(r.baselineFixed,r.adaptFixed))
      errors.push('Report the strongest fixed tactic, including the adapted input used every time.')
    else if (r.fixed/r.pairs>g.maxRoutineRate || r.responsive<=r.fixed)
      errors.push('Routine too effective or no advantage from adapting. Repair the decision and retest.')
  }
  if (g.route.simulation==='spatial-3d') {
    const s=run.spatial
    if (!concrete(s?.object) || !Array.isArray(s?.positions) || s.positions.length!==2)
      errors.push('Show two approaches to the same spatial object')
    else for (const k of ['from','effect']) {
      if (!s.positions.every(p=>concrete(p?.[k])) || key(s.positions[0][k])===key(s.positions[1][k]))
        errors.push('Spatial approaches must differ in '+k)
    }
  }
  return errors
}

async function readSession(data,dir,stage,errors) {
  const g=data.gameplay
  try {
    const run=JSON.parse(readFileSync(file(dir,g[stage]),'utf8'))
    if (!object(run) || run.stage!==stage) throw Error('Wrong or missing play session stage')
    if (run.plan!==planId(data)) throw Error('Plan changed. Record the revised test.')
    if (stage==='final' && run.build!==data.build) throw Error('Test the exact delivery build named in build')
    if (stages.some(s=>key(g[s])===key(run.build)) || run.sha256!==await hashBuild(dir,run.build))
      throw Error('Build digest changed. Test the current artifact.')
    errors.push(...compare(run,g,data.trials?.signature).map(s=>stage+': '+s))
    return run
  } catch (e) { errors.push(stage+': '+e.message) }
}

export async function checkPrototype(data,dir,record=false) {
  const errors=planErrors(data)
  if (errors.length) return errors
  const run=await readSession(data,dir,'prototype',errors)
  if (errors.length) return errors
  // Keep a separate receipt so a final record cannot silently replace the
  // original blockout observations. Never overwrite a user's test notes.
  try {
    const name=data.gameplay.prototype+'.ready.json'
    const path=file(dir,name,true)
    const receipt={format:'jalAAApeno-playable-v1',session:fingerprint(run)}
    if (record && !lstatSync(path,{throwIfNoEntry:false}))
      writeFileSync(path,JSON.stringify(receipt)+'\n',{flag:'wx'})
    else if (fingerprint(JSON.parse(readFileSync(file(dir,name),'utf8')))!==fingerprint(receipt))
      errors.push('Stale playable receipt. Archive the old session and receipt before retesting.')
  } catch (e) {errors.push('Run playable on the tested prototype. '+e.message)}
  return errors
}

export async function checkGameplay(data,dir) {
  const errors=await checkPrototype(data,dir)
  if (!planErrors(data).length) await readSession(data,dir,'final',errors)
  return errors
}

export async function createSession(data,dir,stage,build) {
  if (stage==='final') {
    const errors=await checkPrototype(data,dir)
    if (errors.length) throw Error(errors.join('\n'))
    if (build!==data.build) throw Error('Set build to the relative path of the final package first')
  }
  const run=await makeSession(data,dir,stage,build)
  const path=file(dir,data.gameplay[stage],true)
  writeFileSync(path,JSON.stringify(run,null,2)+'\n',{flag:'wx'})
  return path
}
