// Plan the picture before recording. A cue is a moment in the edit, not a required cut.
export const formats = ['build','mechanism','fixes']
export const stages = ['blockout','assets','motion','gameplay','verification']
export const beats = ['hook','prompt','payoff','invitation']
export function stepTemplate() {
  return {at:null,before:'',change:'',revealAt:null,reveal:'',replayAt:null,after:'',why:'',voice:'',sound:'',
    a:{file:'',offset:null},b:{file:'',offset:null}}
}
export function explainerTemplate(format = 'mechanism') {
  if (!formats.includes(format)) throw Error('Choose --explainer=build, --explainer=mechanism or --explainer=fixes')
  const cues = Object.fromEntries(beats.map(k=>[k,{at:null,voice:'',sound:'',screen:''}]))
  cues.prompt.excerpt = ''
  cues.payoff.offset = null
  const view = () => ({at:null,voice:'',sound:'',source:{file:'',offset:null,view:''}})
  const plan = format==='build' ? {
    base:{...view(),screen:''},
    steps:['material','lighting','effect'].map(kind=>({...view(),kind,change:'',layers:[],after:'',why:''}))
  } : {steps:Array.from({length:format==='fixes'?2:1},stepTemplate)}
  return {file:'explainer.mp4',format,narration:'required',question:'',anchor:'',match:'',cues,...plan,
    archive:'evidence',takes:Object.fromEntries(stages.map(k=>[k,''])),
    review:{gameplay:'',listen:'',mutedPhone:'',workflow:'',provenance:'',prediction:''}}
}

const brand = /\b(?:jalAAApeno|hall[\s-]+(?:a+h+|triple[\s-]+a)[\s-]+pain[\s-]+yo)\b/i
const repo = /(^|[\s(<])(?:https?:\/\/)?github\.com\/jalapenoseed\/jalAAApeno\/?(?=$|[\s).,>])/
const norm = v => typeof v === 'string' ? v.trim().toLowerCase().replace(/\s+/g,' ') : ''
const second = v => Number.isFinite(v) && v >= 0

// This checks a declared line, not the presence or quality of speech in encoded audio.
const words = new Intl.Segmenter(undefined,{granularity:'word'})
export function hasLine(text,filled) {
  return Boolean(filled(text) && [...words.segment(text)].filter(t=>t.isWordLike).length>=2)
}

export function narrationMode(cut,legacy,name,errors) {
  if (cut.narration===undefined && legacy) return 'legacy'
  if (cut.narration==='user-opt-out') return cut.narration
  if (cut.narration!==undefined && cut.narration!=='required')
    errors.push(name+'.narration must be required or user-opt-out')
  return 'required'
}

// Each matched pass keeps the previous work. Only its new contribution gets a label.
function buildProblems({base,cues},steps,need,audio,errors) {
  const rows = [base,...steps], layers = [], results = new Set()
  const kinds = steps.map(s=>norm(s?.kind))
  if (steps.length<3 || !kinds.some(k=>['material','surface','art'].includes(k)) ||
      !kinds.some(k=>['lighting','effect','feedback'].includes(k)))
    errors.push('Use at least three build passes including material, surface or art and lighting, effect or feedback')
  const view = (row,key) => {
    need(row?.source?.view,key+'.source.view')
    if (row?.source?.view!==base?.source?.view)
      errors.push(key+' must use the same camera and replay ID as base.source.view')
  }
  for (const [i,row] of rows.entries()) {
    const key = i ? 'steps.'+(i-1) : 'base'
    const end = i===steps.length ? cues?.payoff?.at : rows[i+1]?.at
    const insert = i ? row?.insert : null
    if (!second(row?.at) || !second(end) || (!i && row.at<=cues?.prompt?.at) ||
        end-row.at<1 || (insert!=null && (!second(insert.at) || insert.at-row.at<1 || insert.at>=end)))
      errors.push(key+' needs an ordered build view after the prompt with at least a second before the next cue or insert')
    view(row,key)
    audio(row,key)
    const picture = i ? row?.after : row?.screen
    need(picture,key+(i?'.after':'.screen'))
    if (results.has(norm(picture))) errors.push(key+' repeats a visible result')
    results.add(norm(picture))
    if (!i) continue
    for (const field of ['kind','change','why']) need(row?.[field],key+'.'+field)
    if (layers.includes(norm(row?.change))) errors.push(key+' repeats a change')
    layers.push(norm(row?.change))
    if (!Array.isArray(row?.layers) || row.layers.length!==i || layers.some((v,j)=>norm(row.layers[j])!==v))
      errors.push(key+'.layers must preserve every earlier change in order and append this change')
    if (insert!=null) {
      need(insert.screen,key+'.insert.screen')
      view(insert,key+'.insert')
    }
  }
}

// Preflight deliberately has no disk, capture, voice recording or implementation dependency.
export function planProblems(cut,filled) {
  if (!cut || typeof cut!=='object') return ['Choose a film build to plan an explainer']
  const errors = [], c = cut.cues ?? {}, steps = Array.isArray(cut.steps) ? cut.steps : []
  const need = (val,key) => { if (!filled(val)) errors.push('explainer.'+key+' needs a concrete entry') }
  for (const key of ['question','anchor','match']) need(cut[key],key)
  const mode=narrationMode(cut,cut.format!=='build','explainer',errors)
  const audio = (row,key) => {
    if (mode==='legacy') need(row?.voice,key+'.voice')
    else if (mode==='user-opt-out') {
      need(row?.sound,key+'.sound')
      if (filled(row?.voice)) errors.push('Remove explainer.'+key+'.voice for a speechless cut')
    } else if (!filled(row?.sound)) need(row?.voice,key+'.voice or '+key+'.sound')
  }
  if (!formats.includes(cut.format)) errors.push('Choose build, mechanism or fixes for explainer.format')
  if (cut.format!=='build' && (cut.format==='fixes' ? steps.length<2 : steps.length!==1))
    errors.push('Use one demonstration for mechanism or at least two matched changes for fixes')
  for (const key of beats) {
    const cue=c[key]
    need(cue?.screen,key+'.screen')
    audio(cue,key)
  }
  const times=beats.map(k=>c[k]?.at)
  if (times[0]!==0 || !times.every((n,i)=>second(n) && (!i || n>times[i-1])))
    errors.push('Start the visual hook at zero, then time prompt, payoff and invitation in order')
  if (times[1]>5) errors.push('Show the issue immediately and put the brief over the action by five seconds')
  if (times[3]-times[2]<2) errors.push('Leave at least two seconds for the unbroken live payoff')
  if (!filled(c.prompt?.excerpt) || !norm(c.prompt?.screen).includes(norm(c.prompt.excerpt)))
    errors.push('Show the actual prompt excerpt in explainer.prompt.screen')
  if (!repo.test(c.invitation?.screen)) errors.push('Show github.com/jalapenoseed/jalAAApeno in the invitation')
  const spoken=[...beats.map(k=>c[k]?.voice), ...steps.map(o=>o?.voice),cut.format==='build'?cut.base?.voice:''].filter(filled)
  if ((mode!=='user-opt-out' && !spoken.some(line=>brand.test(line))) || !beats.some(k=>/\bjalAAApeno\b/.test(c[k]?.screen)))
    errors.push('Identify jalAAApeno on screen and in the narration unless the user requested no speech.')
  if (mode==='required' && !steps.some(s=>hasLine(norm(s?.voice).replace(brand,''),filled)))
    errors.push('Narrate at least one explainer step. Explain what the change does beyond naming the tool.')
  if (cut.format==='build') {
    buildProblems(cut,steps,need,audio,errors)
    return errors
  }
  const changes=new Set()
  steps.forEach((step,i)=>{
    const name='steps.'+i
    for(const field of ['before','change','reveal','after','why']) need(step?.[field],name+'.'+field)
    audio(step,name)
    if (!step) return
    const {at,revealAt,replayAt}=step
    const end=i+1<steps.length?steps[i+1]?.at:times[2]
    if (![at,revealAt,replayAt,end].every(second) || at<=times[1] || at>=revealAt ||
       revealAt>=replayAt || end-replayAt<1)
      errors.push(name+' needs ordered baseline, reveal and replay after the brief with at least a second to see the result')
    if (norm(step.before)===norm(step.after)) errors.push(name+' must describe what changed between views')
    if (changes.has(norm(step.change))) errors.push(name+' repeats a change. Isolate another variable or combine these steps.')
    changes.add(norm(step.change))
  })
  return errors
}

export function storyboard(cut,filled) {
  const issues=planProblems(cut,filled)
  if (issues.length) throw Error('Incomplete visual explainer\n- '+issues.join('\n- '))
  const rows=[cut.question,'Follow '+cut.anchor,'Repeat '+cut.match,
    cut.narration==='user-opt-out'?'User requested no speech.':'Cut on mute first. Record narration after the picture reads.','']
  const cue=(at,label,picture,{voice,sound}={})=>rows.push(at.toFixed(2)+'s  '+label+'  '+picture+
    (voice?'\n  “'+voice+'”':'')+(sound?'\n  Sound  '+sound:''))
  const main=k=>{const v=cut.cues[k]; cue(v.at,k,v.screen,v)}
  main('hook')
  main('prompt')
  if (cut.format==='build') cue(cut.base.at,'Base',cut.base.screen,cut.base)
  cut.steps.forEach((s,i)=>{
    if (cut.format==='build') {
      cue(s.at,'Pass '+(i+1)+' ['+s.kind+']',s.layers.join(' + ')+' → '+s.after+' → '+s.why,s)
      if (s.insert) cue(s.insert.at,'Detail',s.insert.screen)
      return
    }
    cue(s.at,'A'+(i+1),s.before,s)
    cue(s.revealAt,'Reveal',s.change+' → '+s.reveal)
    cue(s.replayAt,'B'+(i+1),s.after+' → '+s.why)
  })
  main('payoff')
  main('invitation')
  return rows.join('\n')+'\nHold the address for at least 3 seconds. Check the real cut on mute.'
}

export function sourceProblems(cut,resolveTake) {
  const errors = []
  const steps = Array.isArray(cut.steps) ? cut.steps : []
  function check(source,label,words,hold=0) {
    if (!filledFile(source?.file) || !second(source?.offset)) {
      errors.push(label+' needs a checkpoint file and a nonnegative source offset in seconds')
      return
    }
    const take=resolveTake(source.file)
    if (!take?.media) {
      errors.push(label+' needs a verified media checkpoint')
      return
    }
    if (take.source==='reconstruction' && !/\breconstruct(?:ion|ed)\b/i.test(words))
      errors.push(label+' needs a visible Reconstruction label')
    if (take.media.duration!=null && (source.offset>=take.media.duration ||
        source.offset+hold>take.media.duration+.05))
      errors.push(label+' extends past its source recording')
    if (hold>0 && (take.media.kind!=='video' || !take.media.moving || take.media.duration==null))
      errors.push(label+' needs continuous live media for the payoff')
    return take
  }
  function filledFile(v){return typeof v==='string' && v.trim()}
  if (cut.format==='build') {
    // Inserts can magnify an existing frame. Every full view needs its own source moment.
    const seen = new Set()
    function evidence(row,label,picture,detail=false) {
      const take=check(row?.source,label,picture)
      if (!take) return
      const {media,sha256}=take, {offset}=row.source
      if (media.kind!=='video') errors.push(label+' needs a visible frame')
      if (!media.moving && offset!==0) errors.push(label+' needs zero offset for a still')
      if (detail) return
      const id = sha256+'@'+(media.moving ? offset : 0)
      if (seen.has(id)) errors.push(label+' repeats a build source frame')
      seen.add(id)
    }
    evidence(cut.base,'base',cut.base?.screen)
    for (const [i,s] of steps.entries()) {
      evidence(s,'steps.'+i,s?.after)
      if(s?.insert) evidence(s.insert,'steps.'+i+'.insert',s.insert.screen,true)
    }
  } else for (const [i,s] of steps.entries()) {
    const a=check(s?.a,'steps.'+i+'.a',s?.before)
    const b=check(s?.b,'steps.'+i+'.b',s?.after)
    if (a && b && a.sha256===b.sha256 && (s.a.offset===s.b.offset || !a.media.moving))
      errors.push('steps.'+i+' repeats the same source frame for both views')
  }
  const {payoff,invitation}=cut.cues??{}
  check({file:cut.takes?.gameplay,offset:payoff?.offset},'payoff',payoff?.screen,invitation?.at-payoff?.at)
  return errors
}
