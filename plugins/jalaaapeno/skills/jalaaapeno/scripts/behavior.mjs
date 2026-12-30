// Choose examples by action. Only the project-specific plan and observations count as evidence.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {modules,recipes} from './modules.mjs'

export const lenses = {
  'positive-reinforcement':'Does adding a consequence change the next attempt?',
  'negative-reinforcement':'Does removing an existing pressure change the next attempt?',
  'prediction-error':'What expected outcome changes after a surprise?',
  conditioning:'What can the player predict from a learned cue alone?',
  'operant-learning':'Does the action change when its consequence changes?',
  shaping:'Can a player combine earlier steps after coaching fades?',
  'goal-gradient':'Does visible progress affect choices at equal difficulty?',
  curiosity:'What question makes the player want to investigate?',
  'pattern-recognition':'Does the player read the pattern after its timing shifts?',
  counterfactual:'Can the player identify a different input and try it?',
  'self-efficacy':'How does reported confidence compare with independent attempts?',
  flow:'Where does the player report losing focus or control?',
  ownership:'What makes a creation worth keeping when switching is free?',
  'emergent-mastery':'Can the player combine two rules in an unprompted way?',
  reciprocity:'Can partners return a favor without a required debt?',
  'tension-release':'How can the player tell when pressure has lifted?',
  'variable-rewards':'Do different finds enable different plans within fair limits?',
  'intrinsic-motivation':'What would the player try with every bonus switched off?'
}
export const patterns=JSON.parse(readFileSync(new URL('../references/feedback.json',import.meta.url),'utf8'))
const byModule=new Map(patterns.flatMap(p=>p.modules.map(m=>[m,p])))

// Give each recipe and explicit addition a first suggestion before the supporting systems.
export function suggestions(ids=[],add=[]) {
  const groups=ids.map(id=>{
    if(!Object.hasOwn(recipes,id)) throw Error('Unknown recipe: '+id)
    const matches=patterns.filter(p=>p.recipes.includes(id))
    return matches.length ? matches : recipes[id].split(' ').map(m=>byModule.get(m)).filter(Boolean)
  })
  for(const id of add) {
    if(!Object.hasOwn(modules,id)) throw Error('Unknown module: '+id)
    groups.push([byModule.get(id)])
  }
  const picks=new Set()
  for(let i=0;groups.some(g=>i<g.length);i++)
    for(const g of groups) if(g[i]) picks.add(g[i])
  return [...picks]
}

const loops=['reinforcing','balancing']
const links=['state','effect','returns']
const decisions=['tradeoff','recovery','stop','safeguards']
const timing=['immediate','action','sequence','session','lasting']
const observed=[...loops,'pacing','recovery','stop','replay','fairness']
const blank=names=>Object.fromEntries(names.map(k=>[k,'']))
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const norm=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
const validId=id=>typeof id==='string'&&(id==='custom'||Object.hasOwn(lenses,id))
const usable=s=>typeof s==='string' && s.trim() &&
  !/^(?:todo|tbd|n\/?a|none|yes|no|ok|pass(?:ed)?|fail(?:ed)?|blocked|incomplete|unverified|untested|unknown|skip(?:ped)?|pending|placeholder|[-.?]+|\[.*\]|<.*>)$/i.test(s.trim())

export function makeBehavior(ids) {
  if(ids && (!ids.length||!ids.every(validId)||new Set(ids).size!==ids.length))
    throw Error('Use distinct lens IDs from scripts/behavior.mjs or custom')
  return {requirement:'',reinforcing:blank(links),balancing:blank(links),...blank(decisions),
    timing:blank(timing),lenses:(ids??['']).map(id=>({id,...(id==='custom'?{term:''}:{}),prediction:'',test:''}))}
}

export function makeBehaviorReview(b) {
  return {...blank(observed),lenses:b.lenses.map(({id})=>({id,observation:'',decision:''}))}
}

function requireText(row,fields,path,errors) {
  for(const field of fields)
    if(!usable(row?.[field])) errors.push(path+'.'+field+' needs a concrete entry')
}
function distinct(values,label,errors) {
  const items=values.filter(usable).map(norm)
  if(new Set(items).size!==items.length) errors.push(label+' needs distinct descriptions')
}

export function behaviorErrors(b,requirements) {
  const errors=[],path='gameplay.behavior'
  if(!record(b)) return ['Missing gameplay.behavior. Use a fresh plan and follow references/behavior.md.']
  requireText(b,['requirement',...decisions],path,errors)
  if(usable(b.requirement)&&!Object.hasOwn(requirements??{},b.requirement))
    errors.push(path+'.requirement must link to a named requirement')
  for(const k of loops) {
    requireText(b[k],links,path+'.'+k,errors)
    distinct(links.map(f=>b[k]?.[f]),path+'.'+k,errors)
  }
  // Both loops may act on the same state, but must send it in different directions.
  distinct(loops.map(k=>b[k]?.returns),path+' reinforcing and balancing returns',errors)
  distinct(decisions.map(k=>b[k]),path+' tradeoff, recovery, stop and safeguards',errors)
  requireText(b.timing,timing,path+'.timing',errors)
  distinct(timing.map(k=>b.timing?.[k]),path+'.timing',errors)
  if(!Array.isArray(b.lenses)||!b.lenses.length) return [...errors,path+'.lenses needs at least one hypothesis']
  const seen=new Set()
  for(const [i,l] of b.lenses.entries()) {
    const name=path+'.lenses.'+i
    requireText(l,['prediction','test'],name,errors)
    if(!validId(l?.id)) errors.push(name+'.id must be a lens ID or custom')
    else if(seen.has(l.id)) errors.push(name+'.id duplicates a lens')
    else seen.add(l.id)
    if(l?.id==='custom') requireText(l,['term'],name,errors)
    distinct([l?.prediction,l?.test],name+' prediction and test',errors)
  }
  distinct(b.lenses.map(l=>l?.prediction),path+'.lenses predictions',errors)
  return errors
}

export function behaviorReviewErrors(review,b) {
  const errors=[],path='session.behavior'
  if(!record(review)) return ['Missing session.behavior. Observe both feedback loops in this build.']
  requireText(review,observed,path,errors)
  distinct(observed.map(k=>review[k]),path+' loop, pacing, recovery, stop, replay and fairness observations',errors)
  for(const k of loops) distinct([review[k],b[k].returns],path+'.'+k+' observation and planned return',errors)
  if(!Array.isArray(review.lenses)) return [...errors,path+'.lenses needs the planned observations']
  const wanted=new Map(b.lenses.map(l=>[l.id,l]))
  for(const [i,l] of review.lenses.entries()) {
    const name=path+'.lenses.'+i
    const planned=wanted.get(l?.id)
    if(!planned) {errors.push(name+'.id must match a planned lens exactly once');continue}
    wanted.delete(l.id)
    requireText(l,['observation','decision'],name,errors)
    distinct([l.observation,l.decision,planned.prediction,planned.test],name+' observation, decision and plan',errors)
  }
  for(const id of wanted.keys()) errors.push(path+'.lenses missing '+id)
  return errors
}

// Render only the public plan. A malformed record still needs to produce useful check errors.
export function writeBehaviorRows(b,row) {
  if(!record(b)) return
  row('requirement',b.requirement)
  for(const k of loops) for(const f of links) row(k+'.'+f,b[k]?.[f])
  for(const k of decisions) row(k,b[k])
  for(const k of timing) row('timing.'+k,b.timing?.[k])
  if(Array.isArray(b.lenses)) for(const l of b.lenses) {
    row('lens',l?.id)
    if(l?.id==='custom') row('term',l.term)
    row('prediction',l?.prediction)
    row('test',l?.test)
  }
}

function run(args) {
  const {values:v}=parseArgs({args,options:{
    recipe:{type:'string'},modules:{type:'string'},lens:{type:'string'},json:{type:'boolean'},help:{type:'boolean'}
  }})
  if(v.help) return console.log('node scripts/behavior.mjs [--recipe=id,...] [--modules=id,...] [--lens=id] [--json]')
  if(v.lens!==undefined&&!validId(v.lens)) throw Error('Unknown lens: '+v.lens)
  const selected=suggestions(v.recipe?.split(','),v.modules?.split(','))
  const matches=(selected.length?selected:patterns).filter(p=>!v.lens||p.lenses.includes(v.lens))
  const questions=v.lens?{[v.lens]:lenses[v.lens]??'Name the behavior, predict a change and try to disprove it.'}:lenses
  if(v.json) return console.log(JSON.stringify({lenses:questions,patterns:matches},null,2))
  for(const [id,q] of Object.entries(questions)) console.log(id+' — '+q)
  for(const p of matches) {
    console.log('\n'+p.title+' ['+p.id+']   '+p.lenses.join(' · '))
    for(const k of [...loops,'test']) console.log('  '+k+'   '+p[k])
  }
  if(!matches.length) console.log('No preset fits. Trace both loops for your action and define your own test.')
  console.log('\nAdapt the example to a named requirement. See references/behavior.md for planning and playtests.')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  try {run(process.argv.slice(2))} catch(e){console.error(e.message);process.exitCode=1}
