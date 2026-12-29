// Compare meaningful states. A different frame number or a changed HUD label proves little.
const general = {
  signature: ['In the changed condition, repeat the baseline input and then adapt. Compare the gameplay state that shapes the next action.'],
}
const byModule = {
  flight: ['Cross the same ridge after a shallow dive and a pull-up. Compare the remaining vertical clearance.'],
  terrain: ['Change only surface resistance. Compare speed at the next turn or the point of rest.'],
  tether: ['Release at two points of a swing or pull. Compare the next reachable position or remaining tension.'],
  possession: ['Play through the same passing lane before and after a defender enters it. Compare who gets the next touch.'],
  waves: ['Block the preferred path or change a defense. Compare the route or time at first contact.'],
  recovery: ['Vary the last safe checkpoint reached before failure and compare the first legal recovery action or position.'],
  perception: ['Traverse the same route quietly and noisily behind cover. Compare the first investigation target or alert state.'],
  service: ['Change dispatch order with identical arrivals. Compare late orders, wasted inputs or the next free station.'],
  sport: ['Replay the same opportunity. Change execution alone and compare the next playable position, possession or recovery.'],
  casting: ['From the same starting position vary the cast angle. Compare the first part of the retrieve that clears or catches cover.'],
  retrieve: ['Land in the same water. Vary only retrieve speed and compare time in the feeding zone or contact with structure.'],
  fish: ['With the same fish, habitat and lure, change one presentation cue. Record the fish’s response before a hook set or catch award.'],
  landing: ['Repeat a run under pressure. Compare a fixed reel pattern with a response to the fish’s pull. Record slack, break or progress toward landing.'],
  stroke: ['Keep club, aim, lie and wind fixed. Vary only swing contact and compare the resulting shot faced by the player.'],
  lie: ['Repeat a stroke from comparable distances on different surfaces. Compare legal options, carry or the recovery now required.'],
  putting: ['Repeat a breaking putt on the same line with different pace. Compare the return distance or the side of the cup reached.'],
  tournament: ['Replay one round with a changed rival performance and the same player result. Compare the target to beat, cut status or final place.'],
  environment: ['Trigger or leave an inviting object alone. Compare its downstream effect on the route or world.'],
  roles: ['Swap roles on the same task. Compare the useful action each can take.'],
  opponents: ['Introduce a visible threat or block a preferred option. Record the opponent decision before resolution.'],
  replay: ['Compare the authoritative cause with the replayed cause including actor, action and event time.', 'same'],
  grenades: ['Use short and long release from the same spot. Predict and record which target zone each reaches.'],
}
const arena = {
  vehicle: ['Compare safe cover with a damaged vehicle. Record the blast count before and after destruction.', 'different', [0,1]],
  sidearm: ['Drain the primary. Compare trying it again with switching to the pistol. Record whether a shot fires.', 'different', [false,true]],
  melee: ['Swing the knife just outside and inside reach. Record whether it connects.', 'different', [false,true]],
  danger: ['Repeat the same frag throw. Stay exposed, then escape behind solid cover. Record whether damage lands.', 'different', [true,false]],
  perception: ['Move an unseen rival silently behind cover. Compare bot decisions before any revealing cue.', 'same'],
  equipment: ['Give a bot a useful equipment opportunity without and with a charge. Record whether it uses one.', 'different', [false,true]],
  skip: ['Compare a full killcam with immediate skip. Record the authoritative respawn tick.', 'same']
}

export function makeTrials(selected,recipes) {
  const specs = {...general}
  if (selected.length>1) specs.connection=['Change one system through normal input. Measure how a second system changes the next available decision.']
  for (const id of selected) if (Object.hasOwn(byModule,id)) specs[id] = byModule[id]
  if (recipes.includes('arena-fps')) Object.assign(specs,arena)
  const trials = {}
  for (const [id,[question,relation = 'different',expected = [null,null]]] of Object.entries(specs))
    trials[id] = {question,relation,expected:[...expected],actual:[null,null],reproduce:'',impact:''}
  return trials
}

// A blocked route is a valid observation even when "blocked" alone would
// be insufficient as a test description or a completion report.
const scalar = (v,filled) => Number.isFinite(v) || typeof v === 'boolean' ||
  (typeof v === 'string' && v.trim().toLowerCase()==='blocked') || Boolean(filled(v))
const key = v => String(v).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
const equal = (x,y) => key(x) === key(y)
const pair = (v,filled) => Array.isArray(v) && v.length === 2 && v.every(x => scalar(x,filled))

export function checkTrials(trials,selected,recipes,filled) {
  const required = makeTrials(selected,recipes)
  const errors = []
  if (!trials || typeof trials !== 'object' || Array.isArray(trials))
    return ['Missing trials. Generate a fresh plan and record matched playtests.']
  for (const id of new Set([...Object.keys(required),...Object.keys(trials)])) {
    const t = trials[id], rule = Object.hasOwn(required,id) ? required[id] : null
    const label = 'trials.'+id
    if (!t) { errors.push(label+' is missing'); continue }
    for (const field of ['question','reproduce','impact'])
      if (!filled(t[field])) errors.push(label+'.'+field+' needs evidence')
    if (!['different','same'].includes(t.relation) || (rule && rule.relation !== t.relation))
      errors.push(label+' requires '+(rule?.relation ?? 'same or different'))
    if (!pair(t.expected,filled) || !pair(t.actual,filled)) {
      errors.push(label+' needs two predicted and two observed states')
      continue
    }
    if (rule && rule.expected[0] !== null && rule.expected.some((v,i) => v !== t.expected[i]))
      errors.push(label+' must preserve the acceptance criteria')
    if (equal(...t.expected) !== (t.relation === 'same'))
      errors.push(label+' predictions must be '+t.relation)
    if (t.expected.some((v,i) => typeof v !== typeof t.actual[i] || !equal(v,t.actual[i])))
      errors.push(label+' observed results missed the prediction')
  }
  return errors
}
