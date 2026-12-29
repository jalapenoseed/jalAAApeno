// Pick one whole design under the player's constraints. No network or dependencies.
import { createHash, randomInt } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

// Starting points for an open brief. For constrained games pass compatible choices instead.
const open = [
  ['Bank momentum','Build speed or keep a tight turning line','The approach determines which exit is reachable'],
  ['Shape a current','Divert flow to move one object at the expense of another','The downstream route changes as the water rises'],
  ['Send an echo','Scout unseen space or stay undetected','The returning pulse reveals both the passage and your position'],
  ['Counterbalance','Reach farther by shifting weight away from safety','The platform tips and opens a new path'],
  ['Trace a route','Spend a limited line now or leave room to return','The line becomes the bridge on the way home'],
  ['Tend a living shelter','Grow shade or reserve space for light','The canopy changes which plants can thrive underneath'],
  ['Pass a signal','Act on a noisy message or wait for confirmation','A distant partner commits to the indicated route'],
  ['Redirect light','Illuminate the goal or see your footing','Moving the beam changes the walkable shadow'],
  ['Fold the terrain','Connect two distant edges while hiding a familiar path','A landmark becomes a doorway on the reverse side'],
  ['Tension a line','Pull hard for speed or ease off under strain','A saved load swings into the next crossing'],
  ['Balance cargo','Take another load or protect handling','The vehicle leans into different lines on the same bend'],
  ['Conduct a group','Gather stragglers or hold formation','The group reshapes around the narrow opening'],
  ['Freeze a moving part','Create a safe foothold or keep the mechanism running','The next platform stops with it'],
  ['Restore an artifact','Expose another layer or preserve fragile pigment','The revealed pattern changes the next repair'],
  ['Trade places','Swap out of danger or preserve a partner’s position','The displaced partner inherits your momentum'],
  ['Lay a trail','Mark the short path or leave a decoy','A follower retraces the marks on the next circuit'],
  ['Rotate a structure','Open a passage or keep the load supported','Gravity rearranges the room around the player'],
  ['Chain a rhythm','Extend the sequence or bank a reliable finish','The last accent reshapes the next phrase of movement'],
  ['Carve a path','Cut a shortcut or keep the supporting material intact','The remaining shape must carry the return trip'],
  ['Split attention','Steer one body while the other repeats your last move','Both arrive at opposite sides of the same obstacle'],
  ['Control buoyancy','Rise to regain air or stay below a moving hazard','Changing depth puts the player in a different current'],
  ['Cast a tether','Reach for a distant anchor or take the shorter safe swing','Release angle determines the next landing'],
  ['Build a chain reaction','Spend one part now or save it to bridge the last gap','The first push exposes where the sequence breaks'],
  ['Catch a reflection','Move closer for detail or stay where the angles align','Two fragments briefly form a map of the space']
].map(([move,tradeoff,result]) => ({move,tradeoff,result}))

const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
const digest = s => createHash('sha256').update(s).digest('hex')
const number = (s,label) => digest('jal-1/'+s+'/'+label).slice(0,8)
function run() {
  const {values:v,positionals} = parseArgs({allowPositionals:true, options:{
    seed:{type:'string'}, history:{type:'string'}, 'no-history':{type:'boolean'}, help:{type:'boolean'}
  }})
  if (v.help) {
    console.log('node seed.mjs [choices.json] [--seed=0..4294967295] [--history=path | --no-history]\nSupply an ordered array of {move,tradeoff,result} alternatives. See references/start.md.')
    return
  }
  if (positionals.length>1 || (v.history!==undefined && (v['no-history'] || !v.history)))
    throw Error('Use one choice file and at most one history option')
  const choices = positionals.length ? JSON.parse(readFileSync(positionals[0],'utf8')) : open
  if (!Array.isArray(choices) || !choices.length || choices.some(c =>
    !['move','tradeoff','result'].every(k => typeof c?.[k]==='string' && normalize(c[k]))))
    throw Error('Each option needs a move, tradeoff and result')
  const ids = choices.map(c => digest(normalize(c.move)+'/'+normalize(c.tradeoff)))
  if (new Set(ids).size !== ids.length) throw Error('Vary the move or tradeoff, not just the name or look')
  const replay = v.seed!==undefined
  if (replay && (!/^\d+$/.test(v.seed) || Number(v.seed)>0xffffffff)) throw Error('Use an unsigned 32-bit seed')
  const path = resolve(v.history ?? join(homedir(),'.jalaaapeno','recent.json'))
  if (positionals.length && resolve(positionals[0])===path) throw Error('Keep choice and history files separate')
  const remember = !replay && !v['no-history']
  let recent = []
  if (remember) {
    try { recent = JSON.parse(readFileSync(path,'utf8')) }
    catch (e) { if (e.code!=='ENOENT') throw e }
    if (!Array.isArray(recent) || !recent.every(k => typeof k==='string' && /^[a-f0-9]{64}$/.test(k)))
      throw Error('Unrecognized recent choices file. Use a separate --history path')
  }
  const used = new Set(recent)
  if (ids.every(id => used.has(id))) throw Error('All options were used recently. Write new compatible options or replay a saved seed')
  let seed, index
  do {
    seed = replay ? Number(v.seed) : randomInt(0x100000000)
    index = parseInt(number(seed,'choice'),16) % choices.length
  } while (used.has(ids[index]))
  if (remember) {
    mkdirSync(dirname(path), {recursive:true})
    const temp = path+'.'+process.pid+'.tmp'
    writeFileSync(temp, JSON.stringify([...recent,ids[index]].slice(-16))+'\n',{flag:'wx',mode:0o600})
    renameSync(temp,path)
  }
  const streams = Object.fromEntries(['layout','encounters','detail'].map(k => [k,parseInt(number(seed,k),16)]))
  console.log(JSON.stringify({version:1,seed,streams,choice:index+1,selected:choices[index]},null,2))
}
try { run() } catch (e) { console.error(e.message); process.exitCode=1 }
