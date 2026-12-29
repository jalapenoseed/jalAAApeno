// Teaching fixtures only. Replace each factory with a game adapter before using
// this experiment as evidence. Keep the policy restricted to player-facing cues.
import assert from 'node:assert/strict'

// Compare the same input in two conditions, then change only the input in the
// second condition. Start fresh each time and take another action after the first.
function experiment(make, conditions, repeat, adapt) {
  const run = (condition, policy) => {
    const game = make(condition)
    const cue = game.observe()
    const input = policy(cue)
    const result = game.act(input)
    return { cue, input, result, next: game.continue() }
  }
  const first = run(conditions[0], repeat)
  const changed = run(conditions[1], repeat)
  const adjusted = run(conditions[1], adapt)
  assert.deepEqual(first.input, changed.input)
  assert.notDeepEqual(first.cue, changed.cue)
  assert.deepEqual(changed.cue, adjusted.cue)
  assert.notDeepEqual(changed.input, adjusted.input)
  return [first, changed, adjusted]
}

function check(name, trials, expected) {
  const outcomes = trials.map(t => t.next)
  assert.deepEqual(outcomes, expected, name)
  console.log(name, JSON.stringify(outcomes))
  return outcomes[0] !== outcomes[1] && outcomes[1] !== outcomes[2]
}

// A 150-yard approach lands four yards short. Measure distance remaining after
// a two-yard putt toward the pin. An automatic caddie masks every gust.
function golf(windMph, auto) {
  let offset, lie
  return {
    observe: () => ({ windMph, yards: 150 }),
    act({ aimYards }) {
      const drift = windMph * 0.75
      offset = Math.abs((auto ? -drift : aimYards) + drift)
      lie = offset > 6 ? 'sand' : 'green'
      return { lie, offset }
    },
    continue: () => Number((Math.hypot(4, offset) - (lie === 'sand' ? 0.25 : 2)).toFixed(2))
  }
}

for (const auto of [true, false]) {
  const shots = experiment(wind => golf(wind, auto), [0, 12],
    () => ({ aimYards: 0 }), cue => ({ aimYards: -cue.windMph * 0.5 }))
  assert.equal(shots[1].result.lie, auto ? 'green' : 'sand')
  assert.equal(check(`Golf, auto=${auto}, yards left`, shots,
    auto ? [2, 2, 2] : [2, 9.6, 3]), !auto)
}

// A lure sinks one foot per second before a steady retrieve. Resolve the
// strike first, then attempt the same hook set and inspect the livewell.
function fishing(depthFt, guaranteed) {
  let bite
  return {
    observe: () => ({ sonarBandFt: Math.round(depthFt) }),
    act({ sinkSeconds }) {
      bite = guaranteed || Math.abs(sinkSeconds - depthFt) <= 1
      return bite ? 'strike' : 'lure passes above or below fish'
    },
    continue: () => bite ? 1 : 0
  }
}

for (const guaranteed of [true, false]) {
  const casts = experiment(depth => fishing(depth, guaranteed), [2, 8],
    () => ({ sinkSeconds: 2 }), cue => ({ sinkSeconds: cue.sonarBandFt }))
  assert.equal(check(`Fishing, guaranteed=${guaranteed}, fish kept`, casts,
    guaranteed ? [1, 1, 1] : [1, 0, 1]), !guaranteed)
}

// Expressive play has no winning score. Shape a clay rim, then trace its
// circumference with a ribbon. A paint-only response leaves the path unchanged.
function pottery(softness, paintOnly) {
  let radius = 10
  return {
    observe: () => ({ wet: softness > 1 }),
    act({ pressure }) {
      if (!paintOnly) radius += softness * pressure
      return { radius, sheen: pressure }
    },
    continue: () => Math.round(2 * Math.PI * radius)
  }
}

for (const paintOnly of [true, false]) {
  const rims = experiment(softness => pottery(softness, paintOnly), [1, 2],
    () => ({ pressure: 2 }), cue => ({ pressure: cue.wet ? 1 : 2 }))
  assert.notEqual(rims[1].result.sheen, rims[2].result.sheen)
  assert.equal(check(`Pottery, paintOnly=${paintOnly}, ribbon length`, rims,
    paintOnly ? [63, 63, 63] : [75, 88, 75]), !paintOnly)
}
