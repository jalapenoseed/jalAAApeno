// Compare compact, author-supplied descriptions across genres. A designer still
// checks meaning, including paraphrases, translations and visual resemblance.
import {createHash} from 'node:crypto'

const hash = s => createHash('sha256').update(s).digest('hex')
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const concrete = v => typeof v === 'string' && /[\p{L}\p{N}]/u.test(v) &&
  !/^(?:todo|tbd|pending|n\/?a|none|yes|no|ok|pass(?:ed)?|unknown|placeholder|\[.*\]|<.*>)$/i.test(v.trim())
const list = a => Array.isArray(a) && a.every(concrete)
const unique = a => [...new Set(a)]
const fields = ['title','names','theme','motif','kind','arc']
const locks = ['title','theme','motif','arc','mechanic']
const select = c => Object.fromEntries(fields.map(k=>[k,c[k]]))

// Vary the questions before there are any candidate games, even on a new
// machine. No stock protagonists, settings, genres or plot fragments.
export function explore(randomIndex) {
  const sources = [
    'a material under stress', 'a local custom', 'the rhythm of a work process',
    'an unofficial rule', 'a measurement that matters', 'a sensory contrast',
    'a tool used in an unexpected way', 'a pattern at a different scale',
    'an overlooked role', 'an exception to a familiar routine'
  ]
  const changes = [
    'What can be passed on?', 'What changes meaning with repetition?',
    'What becomes irreversible?', 'How can restraint change the outcome?',
    'What happens when two good intentions conflict?', 'What can be read two ways?',
    'What does the player learn to anticipate?', 'What does a mistake make possible?',
    'What changes when the order reverses?', 'How does the player leave a trace?'
  ]
  const naming = [
    'a terse instruction', 'a term of art', 'a phrase overheard during play',
    'a single concrete noun', 'an invented word with an internal rule',
    'an outcome with a second meaning', 'a short question', 'an onomatopoeia'
  ]
  const pick = deck => deck.splice(randomIndex(deck.length),1)[0]
  return Array.from({length:3},()=>({study:pick(sources),ask:pick(changes),titleForm:pick(naming)}))
}

export function makeOriginality() {
  return {source:'',review:'',title:'',names:[],theme:'',motif:'',kind:'',arc:['','','']}
}

function words(s, name) {
  const clean = s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
  const all = clean.match(/[\p{L}\p{N}]+/gu) || []
  const terms = all.filter(t=>!/^(the|of|a|an|and|to|for|in|on|with|at|by)$/.test(t))
  if (name) {
    while (terms.length>1 && /^(\d+|ii|iii|iv|v|vi|vii|viii|ix|x)$/.test(terms.at(-1))) terms.pop()
    if (terms.length) terms[terms.length-1] = terms.at(-1).replace(/(\p{L})\d+$/u,'$1')
  }
  return terms.length ? terms : all
}

// Store digests of whole phrases and individual terms, never project strings.
function signature(s, name=false) {
  const terms = words(s, name)
  return [hash(terms.join('')), ...unique(terms.map(hash))]
}
function alike([a,...aa],[b,...bb]) {
  if (a===b) return true
  const seen = new Set(aa)
  return 2*bb.filter(x=>seen.has(x)).length >= .8*(aa.length+bb.length)
}
function checkConcept(c, label, partial=false) {
  if (!object(c)) throw Error(label+' needs a concept object')
  for (const k of ['title','theme','motif']) {
    if ((!partial || k in c) && !concrete(c[k])) throw Error(label+'.'+k+' needs a concrete phrase')
  }
  if (!partial || 'names' in c) {
    if (!list(c.names)) throw Error(label+'.names needs an array of proper names or []')
    const count = unique(c.names.map(n=>signature(n,true)[0])).length
    if (count!==c.names.length) throw Error(label+'.names repeats a name')
  }
  if ((!partial || 'kind' in c) && !['story','play'].includes(c.kind)) throw Error(label+'.kind must be story or play')
  if (!partial || 'arc' in c) {
    if (!list(c.arc) || c.arc.length!==3 || unique(c.arc.map(s=>signature(s)[0])).length!==3)
      throw Error(label+'.arc needs three distinct beats')
  }
  if (partial && !c.names?.length && !['title','theme','motif','arc'].some(k=>k in c))
    throw Error(label+' needs a title, names, theme, motif or arc')
}

function fingerprint(c) {
  const fp = {}
  if (c.title) fp.title = signature(c.title,true)
  if (c.names) fp.names = c.names.map(s=>signature(s,true))
  for (const key of ['theme','motif']) if (c[key]) fp[key] = signature(c[key])
  if (c.arc) fp.arc = c.arc.map(s=>signature(s))
  if (c.move && c.tradeoff) fp.mechanic = hash(JSON.stringify([words(c.move),words(c.tradeoff)]))
  return fp
}

const digest = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v)
const phrase = a => Array.isArray(a) && a.length>1 && a.every(digest)
function stored(p) {
  return object(p) && Object.keys(p).length===6 && digest(p.mechanic) &&
    ['title','theme','motif'].every(k=>phrase(p[k])) && Array.isArray(p.names) && p.names.every(phrase) &&
    Array.isArray(p.arc) && p.arc.length===3 && p.arc.every(phrase)
}

// Compare titles and invented names in one namespace. A previous place can
// otherwise reappear as a new character, team, tournament or subtitle.
function sameName(a,b) {
  // Catch a rank or subtitle added to a previously used name.
  const contains = (x,y) => x.includes(y[0]) || y.slice(1).every(t=>x.includes(t))
  return alike(a,b) || contains(a,b) || contains(b,a)
}
function repeatedArc(a,b) {
  const matches = a.map(s=>b.map(t=>alike(s,t)))
  return matches.filter((row,i)=>row[i]).length>=2 ||
    matches.every(row=>row.some(Boolean)) && b.every((_,i)=>matches.some(row=>row[i]))
}
function conflicts(p, old, fixed=[], kept=new Set()) {
  const issues = []
  // A retained cast member may appear in a fresh title. Still compare
  // the complete title and all unapproved names with earlier projects.
  const names = (old.names??[]).filter(n=>!kept.has(n[0]))
  if (old.title) names.push(old.title)
  if (!fixed.includes('title') && names.some(n=>sameName(p.title,n))) issues.push('title')
  if (p.names.some(n=>!kept.has(n[0]) && names.some(o=>sameName(n,o)))) issues.push('names')
  for (const k of ['theme','motif'])
    if (!fixed.includes(k) && [old.theme,old.motif].some(s=>s && alike(p[k],s))) issues.push(k)
  if (!fixed.includes('arc') && old.arc && repeatedArc(p.arc,old.arc)) issues.push('arc')
  if (!fixed.includes('mechanic') && old.mechanic===p.mechanic) issues.push('move and tradeoff')
  return issues
}

export function screen(input, history) {
  if (!object(input) || !Array.isArray(input.choices) || input.choices.length<3)
    throw Error('Use --game with an object containing at least three complete choices. See references/originality.md.')
  const {choices, fixed=[], keepNames=[], reason, avoid=[]} = input
  if (!Array.isArray(fixed) || fixed.some(k=>!locks.includes(k)) || !list(keepNames) || !Array.isArray(avoid))
    throw Error('Check fixed fields, keepNames and avoid in references/originality.md')
  if ((fixed.length || keepNames.length) && !concrete(reason)) throw Error('Give a reason for the requested continuity')
  const kept = new Set(keepNames.map(s=>signature(s,true)[0]))
  const prior = avoid.map((c,i)=>{
    checkConcept(c,'avoid '+(i+1),true)
    return fingerprint(select(c))
  })
  if (!Array.isArray(history) || !history.every(stored))
    throw Error('Unrecognized game history. Keep it separate from legacy move history.')
  const prints = [], blocked = new Map()
  for (const [i,c] of choices.entries()) {
    const label = 'Choice '+(i+1)
    checkConcept(c,label)
    if (![c.move,c.tradeoff,c.result].every(concrete)) throw Error(label+' needs a move, tradeoff and result')
    if (!keepNames.every(n=>c.names.includes(n))) throw Error(label+' is missing a requested name')
    for (const k of fixed) {
      const keys = k==='mechanic' ? ['move','tradeoff'] : k==='arc' ? ['kind','arc'] : [k]
      if (keys.some(key=>JSON.stringify(c[key])!==JSON.stringify(choices[0][key])))
        throw Error(label+' changed fixed '+k)
    }
    const fp = fingerprint(c)
    for (const [j,p] of prints.entries()) {
      const issues = conflicts(fp,p,fixed,kept)
      if (issues.length) throw Error(label+' repeats '+issues.join(', ')+' from choice '+(j+1)+'. Redesign those open parts.')
      if (fp.mechanic===p.mechanic && JSON.stringify(select(c))===JSON.stringify(select(choices[j])) && c.result===choices[j].result)
        throw Error(label+' repeats the whole design')
    }
    prints.push(fp)
    const issues = unique([
      ...prior.flatMap(old=>conflicts(fp,old)),
      ...history.flatMap(old=>conflicts(fp,old,fixed,kept))
    ])
    if (issues.length) blocked.set(i,issues)
  }
  if (blocked.size===choices.length) {
    const reasons = [...blocked].map(([i,keys])=>'choice '+(i+1)+' ('+keys.join(', ')+')')
    throw Error('All choices overlap earlier work: '+reasons.join(', ')+'. Write fresh alternatives within the brief.')
  }
  return {prints,blocked}
}

export function fromDraw(draw) {
  if (draw?.version!==2 || !Number.isInteger(draw.seed) || draw.seed<0 || draw.seed>0xffffffff)
    throw Error('Supply the JSON result of seed.mjs --game')
  checkConcept(draw.selected,'draw.selected')
  return {source:'draw',seed:draw.seed,review:'',...select(draw.selected)}
}

export function originalityErrors(data) {
  const o = data?.originality
  try { checkConcept(o,'originality') } catch(e) { return [e.message+' (see references/originality.md)'] }
  const errors = []
  if (!['draw','specified','existing','manual'].includes(o.source)) errors.push('Set originality.source to draw, specified, existing or manual')
  if (o.source==='draw' && (!Number.isInteger(o.seed) || o.seed<0 || o.seed>0xffffffff))
    errors.push('Keep the selected originality.seed')
  if (o.title!==data.board?.title) errors.push('Match board.title to originality.title')
  if (!concrete(o.review)) errors.push('Explain the difference after stripping names, or the requested continuity, in originality.review')
  return errors
}
