// A plan is shared by handoffs, game-only projects and builds with films.
// The generated board reflects targets only. Evidence belongs to the finished run.
import {existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {studyFields} from './techniques.mjs'
import {openingLines} from './opening.mjs'
import {writeBehaviorRows} from './behavior.mjs'

export const areas = ['subjects','spaces','parts','motion','materials','interface','effects']
const stages = ['planned','referenced','built','integrated','verified']
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const id = v => typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)
const norm = v => v.trim().toLowerCase().replace(/\s+/g,' ')
const concrete = v => typeof v === 'string' && v.trim() &&
  !/^(?:todo|tbd|pending|n\/?a|none|yes|no|ok|pass(?:ed)?|fail(?:ed)?|blocked|incomplete|unknown|untested|unverified|placeholder|skip(?:ped)?|[-.]+|\[.*\]|<.*>)$/i.test(v.trim())

export function makeBoard() {
  return {
    title:'', medium:'', style:'', scale:'',
    master:{moment:'', detail:'', small:'', prompt:''},
    omissions:{},
    assets:[{id:'',name:'',areas:[],role:'',states:'',source:'',owner:'',dependsOn:[],
      prompt:'',test:'',status:'planned',observed:''}],
    review:{kind:'',target:'',limitation:'',take:'',comparison:'',correction:'',retest:''}
  }
}

export function checkBoard(board, final = false) {
  if (!object(board)) return ['Missing board. Add the production board from a fresh one-shot plan.']
  const errors = []
  function requireText(row, fields, path) {
    for (const field of fields) if (!concrete(row?.[field]))
      errors.push(path+'.'+field+' needs a concrete entry')
  }
  requireText(board,['title','medium','style','scale'],'board')
  requireText(board.master,['moment','detail','small','prompt'],'board.master')
  if (final) {
    requireText(board.review,['target','take','comparison','correction','retest'],'board.review')
    if (!['original','supplied','nonvisual','fallback'].includes(board.review?.kind))
      errors.push('board.review.kind must be original, supplied, nonvisual or fallback')
    if (board.review?.kind === 'fallback') requireText(board.review,['limitation'],'board.review')
  }
  const omitted = object(board.omissions) ? board.omissions : {}
  if (omitted !== board.omissions) errors.push('board.omissions must be an object')
  if (!Array.isArray(board.assets) || !board.assets.length)
    return [...errors,'board.assets needs at least one asset or perceptible cue']
  const covered = new Set(), dependencies = new Map(), prompts = new Set()
  if (concrete(board.master?.prompt)) prompts.add(norm(board.master.prompt))
  for (const [i,a] of board.assets.entries()) {
    const path = 'board.assets.'+i
    if (!object(a)) { errors.push(path+' needs an asset record'); continue }
    requireText(a,['id','name','role','states','source','owner','prompt','test'],path)
    if (!id(a.id) || a.id.length > 120) errors.push(path+'.id needs lowercase words or digits joined with hyphens, at most 120 characters')
    if (id(a.id) && dependencies.has(a.id)) errors.push(path+'.id duplicates '+a.id)
    if (!Array.isArray(a.areas) || !a.areas.length || !a.areas.every(id))
      errors.push(path+'.areas needs one or more area IDs')
    else for (const area of a.areas) covered.add(area)
    const valid = Array.isArray(a.dependsOn) && a.dependsOn.every(id)
    if (!valid) errors.push(path+'.dependsOn must list asset IDs or be an empty array')
    if (id(a.id)) dependencies.set(a.id,valid ? a.dependsOn : [])
    if (concrete(a.prompt)) {
      const key = norm(a.prompt)
      if (prompts.has(key)) errors.push(path+'.prompt repeats another job. Write a distinct prompt or group variants.')
      prompts.add(key)
    }
    if (!stages.includes(a.status)) errors.push(path+'.status must be one of '+stages.join(', '))
    if (final && a.status !== 'verified') errors.push(path+'.status needs a verified asset from the build')
    if (final || a.status === 'verified') requireText(a,['observed'],path)
  }
  for (const [area,reason] of Object.entries(omitted)) {
    if (!id(area) || !concrete(reason)) errors.push('board.omissions.'+area+' needs a specific reason')
    if (covered.has(area)) errors.push('board.'+area+' cannot be both covered and omitted')
  }
  for (const area of areas) if (!covered.has(area) && !Object.hasOwn(omitted,area))
    errors.push('board needs an asset for '+area+' or an explanation in omissions.'+area)

  // A dependent sheet must be traceable to a reference that can be made first.
  const done = new Set(), visiting = new Set()
  function visit(key) {
    if (done.has(key)) return
    if (visiting.has(key)) { errors.push('board dependency cycle at '+key); return }
    visiting.add(key)
    for (const next of dependencies.get(key)) {
      if (!dependencies.has(next)) errors.push('board asset '+key+' has unknown dependency '+next)
      else visit(next)
    }
    visiting.delete(key)
    done.add(key)
  }
  for (const key of dependencies.keys()) visit(key)
  return errors
}

// Give each prompt the shared art direction and the identities it must match.
// Do not infer humanoids, 3D materials, image generation or even a screen.
function sheets(b,identity,gameplay) {
  const behavior = gameplay?.behavior
  const names = new Map(b.assets.map(a => [a.id,a.name]))
  // The private review and rejected ideas never go to the asset team.
  const direction = identity ? [
    identity.names.length && 'Names — '+identity.names.join(', '),
    'Theme — '+identity.theme, 'Motif — '+identity.motif,
    (identity.kind==='story'?'Story':'Play')+' — '+identity.arc.join(' → ')
  ].filter(Boolean) : []
  const shared = [b.title,...direction,b.medium,b.style,b.scale].join('\n')
  const jobs = [{stem:'000-master',title:'Master production board',prompt:[
    shared,b.master.prompt,b.master.moment,b.master.detail,b.master.small,
    ...(gameplay?.opening ? ['Opening sequence\n'+openingLines(gameplay.opening).join('\n')] : []),
    ...(behavior ? ['Make the decision legible — '+behavior.tradeoff,
      'Immediate response — '+behavior.timing?.immediate,'After the action — '+behavior.timing?.action] : [])
  ].join('\n\n')}]
  for (const [i,a] of b.assets.entries()) {
    const align = a.dependsOn.map(d => names.get(d)+' ('+d+')').join(', ')
    const prompt = [shared,a.name,a.role,a.prompt,a.states,
      align && 'Match the established references for '+align+'.'].filter(Boolean).join('\n\n')
    jobs.push({stem:String(i+1).padStart(3,'0')+'-'+a.id,title:a.name+' ('+a.id+')',prompt,asset:a})
  }
  return jobs
}

const marker = '<!-- jalAAApeno production board. Edit the source record and generate again. -->'
const clean = s => s.replace(/\s+/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function renderBoard(board,plan) {
  const lines = [marker,'# '+clean(board.title),'','Production targets and prompts. Record implementation and playtest evidence in the project record.','']
  if (plan?.gameplay) {
    const g = plan.gameplay
    const row = (name,value) => lines.push('    '+name+'   '+clean(String(value)))
    lines.push('## Play before expansion','')
    for (const name of ['promise','benchmark','standard','playerControl','automatic','cue','carry','rejectIf','deliveryReason','mode'])
      row(name,g[name])
    if (g.mode==='challenge') row('maxRoutineRate',g.maxRoutineRate)
    row('signature',plan.trials?.signature?.question)
    row('repeat and adapt',JSON.stringify(plan.trials?.signature?.expected))
    if (plan.trials?.connection) row('connection',plan.trials.connection.question)
    for (const name of ['intent','engine','renderer','simulation','reason','probe']) row(name,g.route?.[name])
    lines.push('','## Opening sequence','')
    for (const line of openingLines(g.opening)) lines.push('    '+clean(line))
    lines.push('','## Reference study','')
    for (const name of studyFields) row(name,g.study?.[name])
    if (g.study?.technique==='custom') row('term',g.study.term)
    lines.push('','## Behavioral game design','')
    writeBehaviorRows(g.behavior,row)
    lines.push('','## Required interactions','')
    for (const [name,r] of Object.entries(plan.requirements ?? {})) {
      lines.push('### '+clean(name),'')
      for (const field of ['input','state','next','test']) row(field,r?.[field])
      if (r?.minimum!==undefined) row('minimum',r.minimum)
      lines.push('')
    }
  }
  for (const [key,reason] of Object.entries(board.omissions))
    lines.push('- **'+key+'** — '+clean(reason))
  for (const {title,prompt,asset:a} of sheets(board,plan?.originality,plan?.gameplay)) {
    lines.push('','## '+clean(title),'')
    if (a) lines.push('**Areas** '+a.areas.join(', '),'','**Owner** '+clean(a.owner),'',
      '**Source** '+clean(a.source),'','**Test** '+clean(a.test),'')
    // A four-space indent keeps literal prompt text, even with embedded fences.
    lines.push(...prompt.split(/\r?\n/).map(line => line ? '    '+line : ''))
  }
  return lines.join('\n')+'\n'
}

export function boardPath(file) {
  return resolve(file).replace(/\.json$/i,'')+'.board.md'
}

export function exportBoard(board,file,prompts,plan) {
  const errors = checkBoard(board)
  if (errors.length) throw Error('Incomplete production board\n- '+errors.join('\n- '))
  const path = boardPath(file)
  if (existsSync(path) && !readFileSync(path,'utf8').startsWith(marker+'\n'))
    throw Error('Refusing to replace an unrelated file at '+path)
  if (prompts !== undefined) {
    if (resolve(prompts) === path) throw Error('Choose a prompt directory separate from the board file')
    mkdirSync(prompts) // Require a new folder, never merge into another prompt set.
    for (const {stem,prompt} of sheets(board,plan?.originality,plan?.gameplay))
      writeFileSync(join(prompts,stem+'.txt'),prompt+'\n',{flag:'wx'})
  }
  const tmp = mkdtempSync(join(dirname(path),'.board-'))
  try {
    writeFileSync(join(tmp,'board.md'),renderBoard(board,plan))
    renameSync(join(tmp,'board.md'),path)
  } finally { rmSync(tmp,{recursive:true,force:true}) }
  return path
}

export function checkExport(board,file,plan) {
  if (checkBoard(board).length) return [] // Report invalid inputs through checkBoard first.
  const path = boardPath(file)
  try {
    if (readFileSync(path,'utf8').replaceAll('\r\n','\n') === renderBoard(board,plan).replaceAll('\r\n','\n')) return []
  } catch (e) { if (e.code !== 'ENOENT') throw e }
  return ['Missing or stale production board at '+path+'. Run one-shot.mjs board with this record.']
}
