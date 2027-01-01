// A route is a complete new-game path. The game chooses the middle screens.
// Derive the expected order here, and leave observed sequences empty until play.
export function makeOpening() {
  return {splash:'',toTitle:'',title:'',routes:[
    {id:'new-game',selections:[],toCutscene:'',cutscene:'',toGameplay:'',firstAction:''}
  ]}
}

const fixed = ['splash','title','cutscene','gameplay']
const sequence = r => ['splash','title',...r.selections.map(s=>s.id),'cutscene','gameplay']
const validId = s => typeof s==='string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
const norm = s => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')

export function openingErrors(plan,concrete) {
  const errors = [], label = 'gameplay.opening'
  function fields(row,keys,path) {
    for (const key of keys)
      if (!concrete(row?.[key])) errors.push(path+'.'+key+' needs a concrete entry')
  }
  function unique(row,seen,path) {
    if (!validId(row?.id) || !concrete(row.id) || seen.has(row.id))
      errors.push(path+'.id needs a distinct lowercase ID. Reserve splash, title, cutscene and gameplay.')
    else seen.add(row.id)
  }
  if (!plan) return ['Missing gameplay.opening. Use a fresh plan and follow references/opening.md.']
  fields(plan,['splash','toTitle','title'],label)
  if (!Array.isArray(plan.routes) || !plan.routes.length)
    return [...errors,label+'.routes needs at least one new-game path']
  const ids = new Set(fixed)
  for (const [i,r] of plan.routes.entries()) {
    const path = label+'.routes.'+i
    unique(r,ids,path)
    fields(r,['toCutscene','cutscene','toGameplay','firstAction'],path)
    const beats = [plan.splash,plan.title,r?.cutscene,r?.firstAction].filter(concrete).map(norm)
    if (new Set(beats).size!==beats.length)
      errors.push(path+' needs distinct splash, title, cutscene and first action descriptions')
    if (!Array.isArray(r?.selections)) {
      errors.push(path+'.selections needs the ordered setup screens or [] for a direct start')
      continue
    }
    const screens = new Set(fixed)
    for (const [j,step] of r.selections.entries()) {
      const name = path+'.selections.'+j
      unique(step,screens,name)
      fields(step,['enter','choice'],name)
    }
  }
  return errors
}

export function makeOpeningReview(plan) {
  return plan.routes.map(r=>({id:r.id,sequence:[],transitions:'',control:'',
    ...(r.selections.length ? {choices:''} : {})}))
}

export function openingReviewErrors(review,plan,concrete) {
  const errors = []
  if (!Array.isArray(review) || review.length!==plan.routes.length)
    return ['session.opening needs a cold start for each new-game route']
  for (const r of plan.routes) {
    const row = review.find(v=>v?.id===r.id), path = 'session.opening.'+r.id
    const expected = sequence(r)
    if (!Array.isArray(row?.sequence) || row.sequence.length!==expected.length ||
        expected.some((id,i)=>row.sequence[i]!==id))
      errors.push(path+'.sequence must show '+expected.join(' → '))
    for (const key of ['transitions','control',...(r.selections.length ? ['choices'] : [])])
      if (!concrete(row?.[key])) errors.push(path+'.'+key+' needs an observation from play')
  }
  return errors
}

// Board checks also read incomplete records to report missing or stale exports.
export function openingLines(plan) {
  if (!plan || !Array.isArray(plan.routes)) return []
  const lines = ['Logo splash — '+plan.splash,'Transition to title — '+plan.toTitle,'Game title / Start — '+plan.title]
  for (const r of plan.routes) {
    if (!Array.isArray(r?.selections) || r.selections.some(s=>!s)) continue
    lines.push(r.id+' — '+sequence(r).join(' → '))
    for (const s of r.selections) lines.push('Enter '+s.id+' — '+s.enter,'Choice — '+s.choice)
    lines.push('Transition to cutscene — '+r.toCutscene,'Opening cutscene — '+r.cutscene,
      'Transition to play — '+r.toGameplay,'First playable action — '+r.firstAction)
  }
  return lines
}
