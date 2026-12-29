// Editorial checks for the default pair. The manifest authenticates local bytes,
// not what is shown or said in a cut. Review the actual exports as well.
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {check as checkArchive} from './checkpoint.mjs'

import {beats,stages,explainerTemplate,planProblems,sourceProblems,hasLine,narrationMode} from './explainer.mjs'

export const cuts = {
  commercial: {min:0, max:30, beats:['hook','montage','payoff','invitation']},
  explainer: {beats}
}
export function filmTemplate(name,format) {
  if(name==='explainer') return explainerTemplate(format)
  const cues = Object.fromEntries(cuts[name].beats.map(key => [key,{at:null, voice:'', sound:'', screen:''}]))
  const action = {goal:'',setupAt:null,choice:'',inputAt:null,result:'',resultAt:null,holdUntil:null,nextRisk:''}
  return {file:'commercial.mp4',narration:'required',title:'',decisionCue:'hook',cues,
    ...(format==='build'?{action}:{}),playerView:[[null,null]],review:{gameplay:'',listen:'',mutedPhone:''}}
}

export function commercialReadErrors(cut,build,filled) {
  const errors=[], cues=cut.cues??{}
  const mode=narrationMode(cut,!build,'commercial',errors)
  const clean=v=>typeof v==='string'?v.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' '):''
  for(const key of cuts.commercial.beats) {
    const cue=cues[key], label='commercial.'+key
    if (mode==='user-opt-out') {
      if (filled(cue?.voice)) errors.push('Remove '+label+'.voice for a speechless cut')
      if (!filled(cue?.sound)) errors.push(label+'.sound needs an audible cue')
    } else if (mode==='legacy' && (key==='hook'||key==='invitation')) {
      if (!filled(cue?.voice)) errors.push(label+'.voice needs a spoken line')
    } else if (!filled(cue?.voice) && !filled(cue?.sound))
      errors.push(label+'.voice or '+label+'.sound needs a concrete entry')
  }
  if (mode==='legacy') return errors
  const end=cues.invitation, title=clean(cut.title)
  if (!filled(cut.title) || !clean(end?.screen).includes(title))
    errors.push('Show commercial.title in the invitation screen')
  if (mode==='required') {
    const key=cut.decisionCue, line=cues[key]?.voice
    if (!['hook','montage'].includes(key) || !hasLine(line,filled) ||
        clean(line)===title || clean(line)===clean(end?.voice))
      errors.push('Set commercial.decisionCue to hook or montage. Narrate the decision or stakes there before the payoff.')
    if (!filled(end?.voice)) errors.push('Read the commercial invitation or title aloud.')
  }
  return errors
}

export function playerViewErrors({playerView}, duration) {
  if (!Array.isArray(playerView) || !playerView.length)
    return ['Report the normal-speed commercial.playerView ranges in seconds']
  let end = 0, total = 0
  for (const range of playerView) {
    if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isFinite) ||
        range[0] < end || range[1] <= range[0] || range[1] > duration + .05)
      return ['commercial.playerView needs ordered nonoverlapping [start,end] ranges within the film']
    end = range[1]
    total += end - range[0]
  }
  return total + .05 < duration / 2 ? ['Show the actual player view at normal speed for at least half the commercial'] : []
}

// Probe once per selected file. The archive check authenticates the bytes first.
function mediaInfo(file) {
  const probe = spawnSync('ffprobe', ['-v','error','-protocol_whitelist','file',
    '-read_intervals','%+#32','-show_frames','-show_entries','frame=media_type:stream=codec_type,duration:format=duration',
    '-of','json','-i',file],{encoding:'utf8',windowsHide:true,timeout:15000})
  if(probe.status!==0) return null
  let data
  try { data=JSON.parse(probe.stdout) } catch { return null }
  const frames=data.frames?.filter(f=>['audio','video'].includes(f.media_type))
  if (!frames?.length) return null
  const video=data.streams?.find(s=>s.codec_type==='video')
  const duration=Number(video?.duration ?? data.format?.duration)
  const kind=video?'video':'audio'
  return {kind,duration:Number.isFinite(duration) ? duration : null,
    moving:frames.filter(frame=>frame.media_type===kind).length>1}
}

export async function builderErrors(cut,duration,directory,filled) {
  const errors = planProblems(cut,filled)
  if (duration - cut.cues?.invitation?.at < 3 - .05)
    errors.push('Give the repository address at least three seconds')
  for (const field of ['workflow','provenance','prediction']) {
    if (!filled(cut.review?.[field])) errors.push('explainer.review.'+field+' needs evidence')
  }
  if (!filled(cut.archive)) return [...errors,'Set explainer.archive to a checkpoint directory']
  let data
  try { data = await checkArchive(resolve(directory,cut.archive)) }
  catch (e) { return [...errors,'explainer.archive: '+e.message] }
  const captures = new Map(data.checkpoints.map(t => [t.file,t]))
  function lookup(name){
    const take=captures.get(name)
    if(take && !('media' in take)) take.media=mediaInfo(resolve(directory,cut.archive,take.file))
    return take
  }
  const used = new Set()
  for (const stage of stages) {
    const take = lookup(cut.takes?.[stage]), label='explainer.takes.'+stage
    if (!take || take.stage !== stage) {
      errors.push(label+' must name a verified '+stage+' checkpoint')
      continue
    }
    if (!filled(take.technique) || !filled(take.result))
      errors.push(label+' needs the technique and its visible or audible result')
    if (!take.media) errors.push(label+' needs decodable image, video or audio evidence')
    if (used.has(take.sha256)) errors.push(label+' repeats a capture from another stage')
    used.add(take.sha256)
    if (stage === 'gameplay' && take.source !== 'live')
      errors.push('Use a live player take for explainer.gameplay')
  }
  return [...errors,...sourceProblems(cut,lookup)]
}
