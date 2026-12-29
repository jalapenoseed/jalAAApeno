// Read-only genre and vocabulary lookup. Project records and reference files stay local.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {modules,recipes} from './modules.mjs'

const data = JSON.parse(readFileSync(new URL('../references/techniques.json',import.meta.url),'utf8'))
export const {cards,terms,benchmarks,plates,modulePicks} = data
const index = new Map(cards.map(c=>[c.id,c]))
const normalize = text=>text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim()
const usage = 'node scripts/techniques.mjs [words or card-id] [--recipe=id,...] [--modules=id,...] [--limit=4] [--json]'

// Give each discipline in a hybrid a turn before offering related methods.
export function lookup({ids=[],add=[],query='',limit=4}={}) {
  for (const id of ids) if (!Object.hasOwn(recipes,id)) throw Error('Unknown recipe: '+id)
  for (const id of add) if (!Object.hasOwn(modules,id)) throw Error('Unknown module: '+id)
  if (!Number.isSafeInteger(limit)||limit<1) throw Error('Use a positive integer limit')
  const groups = ids.map(id=>benchmarks[id].picks)
  for (const m of add) groups.push([modulePicks[m]])
  const priority = new Set()
  for (let i=0; i<Math.max(0,...groups.map(g=>g.length)); i++)
    for (const group of groups) if (group[i]) priority.add(group[i])
  const selected = new Set([...add,...ids.flatMap(id=>recipes[id].split(' '))])
  const words = normalize(query)
  if (query.trim() && !words) throw Error('Enter a word or card ID')
  const ranking = new Map([...priority].map((id,i)=>[id,i]))
  const candidates = []
  for (const c of cards) {
    const hits = c.modules.filter(m=>selected.has(m)).length
    if (selected.size && !hits && !priority.has(c.id)) continue
    const names = [c.id,c.title,...c.terms,...c.modules].map(normalize)
    const text = normalize([...names,c.cue,c.rule,c.feel,c.test,c.study,...c.terms.map(t=>terms[t])].join(' '))
    if (words && !words.split(' ').every(w=>text.includes(w))) continue
    const match = !words ? 0 : names[0]===words ? 3 : names.includes(words) ? 2 : names.some(n=>n.includes(words)) ? 1 : 0
    const score = 1000*match + (priority.has(c.id) ? 500-ranking.get(c.id) : hits)
    candidates.push({c,score})
  }
  const picks = candidates.sort((a,b)=>b.score-a.score).slice(0,limit).map(({c})=>c)
  return {
    comparisons:Object.fromEntries(ids.map(k=>[k,benchmarks[k].compare])),
    cards:picks,
    terms:Object.fromEntries(picks.flatMap(c=>c.terms.map(k=>[k,terms[k]]))),
    plates:plates.filter(p=>p.picks.some(id=>picks.some(c=>c.id===id))).map(p=>p.title)
  }
}

export const studyFields = ['technique','requirement','reference','feature','parameter','feedback','comparison']
export function studyErrors(study,requirements,concrete) {
  const errors=[]
  for (const field of studyFields)
    if (!concrete(study?.[field])) errors.push('gameplay.study.'+field+' needs a concrete entry')
  if (errors.length) return errors
  if (study.technique!=='custom' && !index.has(study.technique)) errors.push('Choose a technique ID or custom')
  if (study.technique==='custom' && !concrete(study.term)) errors.push('Name the custom technique in gameplay.study.term')
  if (!Object.hasOwn(requirements??{},study.requirement)) errors.push('Link gameplay.study.requirement to a named requirement')
  const details = [study.feature,study.parameter,study.feedback,study.comparison]
  if (new Set(details.map(s=>s.trim().toLowerCase().replace(/\s+/g,' '))).size!==details.length)
    errors.push('Separate the reference feature, parameter, feedback and comparison')
  return errors
}

function run(args) {
  const {values:v,positionals}=parseArgs({args,allowPositionals:true,options:{
    recipe:{type:'string'},modules:{type:'string'},limit:{type:'string'},json:{type:'boolean'},help:{type:'boolean'}
  }})
  if (v.help) return console.log(usage)
  if (!v.recipe && !v.modules && !positionals.length && !v.json)
    return console.log(usage+'\nRecipes: '+Object.keys(recipes).join(', '))
  const out = lookup({ids:v.recipe?.split(','),add:v.modules?.split(','),query:positionals.join(' '),limit:Number(v.limit??4)})
  if (v.json) return console.log(JSON.stringify(out,null,2))
  for (const [k,v] of Object.entries(out.comparisons)) console.log(k+' — '+v)
  if (!out.cards.length) return console.log('No matches. Try a broader action or define a custom technique.')
  for (const c of out.cards) {
    console.log('\n'+c.title+' ['+c.id+']  '+c.modules.join(' · ')+'\n'+c.cue)
    for (const field of ['rule','feel','study','test']) console.log('  '+field+'   '+c[field])
    for (const t of c.terms) console.log('  '+t+' — '+terms[t])
  }
  if (out.plates.length) console.log('\nreferences/studies.webp — '+out.plates.join(', '))
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try { run(process.argv.slice(2)) } catch(e) { console.error(e.message); process.exitCode=1 }
}
