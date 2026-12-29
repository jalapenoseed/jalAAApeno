// Editorial checks for the default pair. The manifest authenticates local bytes,
// not what is shown or said in a cut. Review the actual exports as well.
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {check as checkArchive} from './checkpoint.mjs'

export const cuts = {
  commercial: {min:0, max:30, beats:['hook','montage','payoff','invitation']},
  explainer: {min:60, max:90, beats:['pitch','prompt','plan','blockout','assets','motion','gameplay','verification','delivery','invitation']}
}
const stages = ['blockout','assets','motion','gameplay','verification']
export function filmTemplate(name) {
  const builder = name === 'explainer'
  const cues = Object.fromEntries(cuts[name].beats.map(key => {
    const cue = {at:null, voice:'', screen:''}
    if (!builder && (key === 'montage' || key === 'payoff')) cue.sound = ''
    if (key === 'prompt') cue.excerpt = ''
    if (builder && stages.includes(key)) cue.take = ''
    return [key,cue]
  }))
  const review = {gameplay:'',listen:'',mutedPhone:''}
  if (!builder) return {file:'commercial.mp4',cues,playerView:[[null,null]],review}
  return {file:'explainer.mp4',archive:'evidence',cues,
    review:{...review,workflow:'',provenance:''}}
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

// VO scripts can spell out the read. The title and repository always keep the written name.
const brand = /\b(?:jalAAApeno|hall[\s-]+(?:a+h+|triple[\s-]+a)[\s-]+pain[\s-]+yo)\b/i
const normalize = text => text.trim().toLowerCase().replace(/\s+/g,' ')
const repo = /(^|[\s(<])(?:https?:\/\/)?github\.com\/jalapenoseed\/jalaaapeno\/?(?=$|[\s).,>])/i
// Notes and test logs may live in the archive. Only media can stand in for a take.
// Inspect the first packets so a long recording need not be decoded in full.
function hasMedia(file) {
  const probe = spawnSync('ffprobe', ['-v','error','-protocol_whitelist','file',
    '-read_intervals','%+#32','-show_frames','-show_entries','frame=media_type',
    '-of','default=nokey=1:noprint_wrappers=1','-i',file],
    {encoding:'utf8',windowsHide:true,timeout:15000})
  return probe.status === 0 && /^(audio|video)\r?$/m.test(probe.stdout)
}

export async function builderErrors(cut,duration,directory,filled) {
  const errors = [], c = cut.cues ?? {}
  if (!brand.test(c.pitch?.voice) || !/\bjalAAApeno\b/i.test(c.pitch?.screen) || c.pitch?.at > 5)
    errors.push('Identify jalAAApeno by voice and on screen in the opening five seconds. Say HALL AHHHHHH PAIN YO or HALL TRIPLE-A PAIN YO.')
  if (!filled(c.prompt?.excerpt) || !filled(c.prompt?.screen) ||
      !normalize(c.prompt.screen).includes(normalize(c.prompt.excerpt)))
    errors.push('Show the actual prompt excerpt from explainer.prompt.excerpt in explainer.prompt.screen')
  if (!brand.test(c.plan?.voice) && !brand.test(c.verification?.voice))
    errors.push('Name jalAAApeno while explaining the plan or verification')
  if (!repo.test(c.invitation?.screen))
    errors.push('Show github.com/jalapenoseed/jalAAApeno in the explainer invitation')
  if (!brand.test(c.invitation?.voice))
    errors.push('Invite builders to use jalAAApeno in the spoken close')
  if (duration - c.invitation?.at < 3 - .05)
    errors.push('Give the repository address at least three seconds')
  if (c.gameplay?.at - c.plan?.at < .4 * duration - .05)
    errors.push('Show production from plan to gameplay for at least 40% of the explainer')
  for (const field of ['workflow','provenance']) {
    if (!filled(cut.review?.[field])) errors.push('explainer.review.'+field+' needs evidence')
  }
  if (!filled(cut.archive)) return [...errors,'Set explainer.archive to a checkpoint directory']
  let data
  try { data = await checkArchive(resolve(directory,cut.archive)) }
  catch (e) { return [...errors,'explainer.archive: '+e.message] }
  const captures = new Map(data.checkpoints.map(t => [t.file,t]))
  const used = new Set()
  for (const stage of stages) {
    const cue = c[stage], take = captures.get(cue?.take)
    const label = 'explainer.'+stage
    if (!take || take.stage !== stage) {
      errors.push(label+'.take must name a verified '+stage+' checkpoint')
      continue
    }
    if (!filled(take.technique) || !filled(take.result))
      errors.push(label+' needs the technique and its visible or audible result')
    if (!hasMedia(resolve(directory,cut.archive,take.file)))
      errors.push(label+'.take needs decodable image, video or audio evidence')
    if (used.has(take.sha256)) errors.push(label+' repeats a capture from another stage')
    used.add(take.sha256)
    if (stage === 'gameplay' && take.source !== 'live')
      errors.push('Use a live player take for explainer.gameplay')
    if (take.source === 'reconstruction' && !/\breconstruct(?:ion|ed)\b/i.test(cue.screen))
      errors.push(label+' needs a visible reconstruction label in screen')
  }
  return errors
}
