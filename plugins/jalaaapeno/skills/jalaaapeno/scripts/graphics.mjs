// Offline search and candidate selection. All entries and goal IDs live in Markdown.
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const read = name => readFileSync(new URL('../references/'+name, import.meta.url), 'utf8')
const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim()
const cells = line => line.slice(1,-1).split('|').map(value => value.trim())
const catalog = new Map(), goals = new Map()
let topic
for (const line of read('graphics-catalog.md').split(/\r?\n/)) {
  if (line.startsWith('## ')) topic = line.slice(3)
  if (!/^\| \d{3} \|/.test(line)) continue
  const [id,term,meaning,test,ref] = cells(line)
  const source = ref.match(/^\[.+?\]\((https:\/\/[^\s]+)\)$/)?.[1]
  if (!topic || !source || catalog.has(id)) throw Error('Invalid catalog row '+id)
  catalog.set(id,{id,topic,term,meaning,test,source})
}
for (const line of read('graphics.md').split(/\r?\n/)) {
  if (!/^\| [a-z]+ \| \d{3} \|/.test(line)) continue
  const [goal,baseline,pixel,stylized,realistic,extra,check] = cells(line)
  for (const id of [baseline,pixel,stylized,realistic,extra]) {
    if (id !== '-' && !catalog.has(id)) throw Error('Unknown ID '+id+' in '+goal)
  }
  goals.set(goal,{baseline,pixel,stylized,realistic,extra,check})
}
const usage = `node graphics.mjs [text or ID] [--topic topic] [--limit N] [--json]
node graphics.mjs --topics [--json]
node graphics.mjs --plan goal [--style existing|pixel|stylized|realistic]
     [--device unknown|mobile|desktop] [--fps N [--p95 milliseconds]] [--json]
Goals: ${[...goals.keys()].join(', ')}`

function positive(value, name) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) throw Error('--'+name+' needs a positive number')
  return n
}

function plan(options) {
  const goal = options.plan.toLowerCase()
  const rule = goals.get(goal)
  if (!rule) throw Error('Unknown goal. '+usage)
  const style = (options.style ?? 'existing').toLowerCase()
  const device = (options.device ?? 'unknown').toLowerCase()
  if (!['pixel','stylized','realistic','existing'].includes(style)) throw Error('Unknown style. '+usage)
  if (!['mobile','desktop','unknown'].includes(device)) throw Error('Unknown device. '+usage)
  if (options.p95 !== undefined && options.fps === undefined) throw Error('Provide --fps with --p95')
  const fps = options.fps === undefined ? null : positive(options.fps,'fps')
  const p95 = options.p95 === undefined ? null : positive(options.p95,'p95')
  const budget = fps ? 1000/fps : null
  const status = p95 === null ? 'unmeasured' : p95 >= budget ? 'no headroom' : 'below budget'
  const ids = [rule.baseline]
  const notes = []
  if (status === 'no headroom') {
    notes.push('Profile the limiting resource first. Try the baseline as a replacement or cost reduction, then remeasure.')
  } else {
    if (style !== 'existing') ids.push(rule[style])
    if (status === 'unmeasured') notes.push('Measure a baseline on the target before raising quality.')
    if (device === 'desktop' && status === 'below budget' && style === 'realistic' && rule.extra !== '-') {
      ids.push(rule.extra)
      notes.push('The last option is an isolated trial. Its cost is unknown. Revert it if the route misses budget.')
    }
  }
  if (device === 'mobile') notes.push('Check overdraw, memory and sustained frame times on a warmed-up phone.')
  if (device === 'unknown') notes.push('Identify the target device and supported quality tier.')
  if (style === 'pixel') notes.push('Preserve palette and pixel scale. Translate lighting ideas into authored pixels.')
  if (style === 'stylized') notes.push('Protect silhouettes and intentional color bands.')
  if (style === 'realistic') notes.push('Compare scale, light and material response against a matched reference.')
  if (style === 'existing') notes.push('Identify and preserve the current art direction before adding effects.')
  notes.push('Verify renderer support in the project. Compare one change at a time on the same route.')
  return {goal,style,device,fps,budgetMs:budget,p95Ms:p95,status,notes,check:rule.check,
    candidates:ids.filter(id=>id!=='-').map(id=>catalog.get(id))}
}

function search(text,options) {
  const q = normalize(text), filter = normalize(options.topic ?? '')
  const limit = options.limit === undefined ? 8 : positive(options.limit,'limit')
  if (!Number.isSafeInteger(limit)) throw Error('--limit needs a whole number')
  if ((text && !q) || (options.topic !== undefined && !filter)) throw Error('Use a term, number or topic.')
  const words = q.split(' ')
  const ranked = []
  for (const row of catalog.values()) {
    if (!normalize(row.topic).includes(filter)) continue
    const name = normalize(row.term)
    const haystack = normalize([row.topic,row.term,row.meaning,row.test].join(' '))
    let rank
    if (/^\d+$/.test(q)) {
      if (Number(row.id) !== Number(q)) continue
      rank = 0
    } else if (!q || name === q || (q === 'skylight' && name === 'sky light')) rank = 0
    // Include the two lighting entries in the Snow collection ahead of incidental examples.
    else if (q === 'snow' && (row.topic === 'Snow and ice' || row.id === '250' || row.id === '054')) rank = 1
    else if (name.split(' ').includes(q)) rank = 1
    else if (name.includes(q)) rank = 2
    else if (words.every(w=>haystack.includes(w))) rank = 3
    else continue
    ranked.push({rank,row})
  }
  ranked.sort((a,b)=>a.rank-b.rank)
  return {total:ranked.length,results:ranked.slice(0,limit).map(r=>r.row)}
}

function main() {
  const string = {type:'string'}, flag = {type:'boolean'}
  const {values:o,positionals} = parseArgs({allowPositionals:true,options:{
    topic:string,limit:string,plan:string,style:string,device:string,fps:string,p95:string,
    json:flag,topics:flag,help:{...flag,short:'h'}
  }})
  const text = positionals.join(' ').trim()
  if (o.help || !process.argv.slice(2).length) return console.log(usage)
  const isPlan = o.plan !== undefined
  if (o.topics && (text || Object.keys(o).some(k=>!['topics','json'].includes(k)))) throw Error(usage)
  if (isPlan && (text || o.topic !== undefined || o.limit !== undefined)) throw Error(usage)
  if (!isPlan && ['style','device','fps','p95'].some(k=>o[k]!==undefined)) throw Error('Use --plan with selection options.')
  if (o.topics) {
    const topics = [...new Set([...catalog.values()].map(r=>r.topic))]
    return console.log(o.json ? JSON.stringify(topics) : topics.join('\n'))
  }
  const result = isPlan ? plan(o) : search(text,o)
  if (o.json) return console.log(JSON.stringify(result,null,2))
  if (isPlan) {
    const {goal,style,device,status,budgetMs,p95Ms,notes,check} = result
    console.log([goal,style,device,status].join(' · '))
    if (budgetMs) console.log('Budget '+budgetMs.toFixed(2)+' ms · p95 '+(p95Ms===null?'unknown':p95Ms+' ms'))
    console.log([...notes,check].join('\n'))
  } else {
    console.log(result.total ? 'Showing '+result.results.length+' of '+result.total : 'No matches. Try a shorter term or --topics.')
  }
  for (const r of result.candidates ?? result.results) {
    console.log(`\n${r.id}  ${r.term}  /  ${r.topic}\n${r.meaning}\n${r.test}\n${r.source}`)
  }
}
try { main() } catch (e) { console.error(e.message); process.exitCode = 1 }
