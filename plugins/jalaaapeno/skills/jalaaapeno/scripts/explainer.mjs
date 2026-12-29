// Plan the picture before recording. A cue is a moment in the edit, not a required cut.
export const formats = ['mechanism','fixes']
export const stages = ['blockout','assets','motion','gameplay','verification']
export const beats = ['hook','prompt','payoff','invitation']
export function stepTemplate() {
  return {at:null,before:'',change:'',revealAt:null,reveal:'',replayAt:null,after:'',why:'',voice:'',
    a:{file:'',offset:null},b:{file:'',offset:null}}
}
export function explainerTemplate(format = 'mechanism') {
  if (!formats.includes(format)) throw Error('Choose --explainer=mechanism or --explainer=fixes')
  const cues = Object.fromEntries(beats.map(k=>[k,{at:null,voice:'',screen:''}]))
  cues.prompt.excerpt = ''
  cues.payoff.offset = null
  return {file:'explainer.mp4',format,question:'',anchor:'',match:'',cues,
    steps:Array.from({length:format==='fixes'?2:1},stepTemplate),
    archive:'evidence',takes:Object.fromEntries(stages.map(k=>[k,''])),
    review:{gameplay:'',listen:'',mutedPhone:'',workflow:'',provenance:'',prediction:''}}
}

const brand = /\b(?:jalAAApeno|hall[\s-]+(?:a+h+|triple[\s-]+a)[\s-]+pain[\s-]+yo)\b/i
const repo = /(^|[\s(<])(?:https?:\/\/)?github\.com\/jalapenoseed\/jalAAApeno\/?(?=$|[\s).,>])/
const norm = v => typeof v === 'string' ? v.trim().toLowerCase().replace(/\s+/g,' ') : ''
const second = v => Number.isFinite(v) && v >= 0

// Preflight deliberately has no disk, capture, voice, or implementation dependency.
// All voice fields are planned lines here. Update to the actual read for final review.
export function planProblems(cut,filled) {
  if (!cut || typeof cut!=='object') return ['Choose a film build to plan an explainer']
  const errors = [], c = cut.cues ?? {}, steps = Array.isArray(cut.steps) ? cut.steps : []
  const need = (val,key) => { if (!filled(val)) errors.push('explainer.'+key+' needs a concrete entry') }
  for (const key of ['question','anchor','match']) need(cut[key],key)
  if (!formats.includes(cut.format)) errors.push('Choose mechanism or fixes for explainer.format')
  if (cut.format==='fixes' ? steps.length<2 : steps.length!==1)
    errors.push('Use one demonstration for mechanism or at least two matched changes for fixes')
  for (const key of beats) {
    const cue=c[key]
    need(cue?.screen,key+'.screen')
    need(cue?.voice,key+'.voice')
  }
  const times=beats.map(k=>c[k]?.at)
  if (times[0]!==0 || !times.every((n,i)=>second(n) && (!i || n>times[i-1])))
    errors.push('Start the visual hook at zero, then time prompt, payoff and invitation in order')
  if (times[1]>5) errors.push('Show the issue immediately and put the brief over the action by five seconds')
  if (times[3]-times[2]<2) errors.push('Leave at least two seconds for the unbroken live payoff')
  if (!filled(c.prompt?.excerpt) || !norm(c.prompt?.screen).includes(norm(c.prompt.excerpt)))
    errors.push('Show the actual prompt excerpt in explainer.prompt.screen')
  if (!repo.test(c.invitation?.screen)) errors.push('Show github.com/jalapenoseed/jalAAApeno in the invitation')
  const spoken=[...beats.map(k=>c[k]?.voice), ...steps.map(o=>o?.voice)]
  if (!spoken.some(line=>brand.test(line)) || !beats.some(k=>/\bjalAAApeno\b/.test(c[k]?.screen)))
    errors.push('Identify jalAAApeno on screen and once in the read. A spoken greeting is optional.')
  const changes=new Set()
  steps.forEach((step,i)=>{
    const name='steps.'+i
    for(const field of ['before','change','reveal','after','why','voice']) need(step?.[field],name+'.'+field)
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
  const rows=[cut.question,'Follow '+cut.anchor,'Repeat '+cut.match,'']
  const cue=(at,label,picture,voice)=>rows.push(at.toFixed(2)+'s  '+label+'  '+picture+(voice?'\n  “'+voice+'”':''))
  const main=k=>{const v=cut.cues[k]; cue(v.at,k,v.screen,v.voice)}
  main('hook')
  main('prompt')
  cut.steps.forEach((s,i)=>{
    cue(s.at,'A'+(i+1),s.before,s.voice)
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
    if (hold>0 && !take.media.moving)
      errors.push(label+' needs continuous live media for the payoff')
    return take
  }
  function filledFile(v){return typeof v==='string' && v.trim()}
  for (const [i,s] of steps.entries()) {
    const a=check(s?.a,'steps.'+i+'.a',s?.before)
    const b=check(s?.b,'steps.'+i+'.b',s?.after)
    if (a && b && a.sha256===b.sha256 && (s.a.offset===s.b.offset || !a.media.moving))
      errors.push('steps.'+i+' repeats the same source frame for both views')
  }
  const {payoff,invitation}=cut.cues??{}
  check({file:cut.takes?.gameplay,offset:payoff?.offset},'payoff',payoff?.screen,invitation?.at-payoff?.at)
  return errors
}
