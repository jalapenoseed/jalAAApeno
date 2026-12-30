# Behavioral game design

**Every one-shot** needs a decision worth revisiting. Before the [production board](production-board.md), follow one real input through its consequence and back to the player's next choice. Design both a reinforcing and a balancing loop. Select a learning or motivation hypothesis that fits the action. Include the design, cues, predictions, failure conditions and tests inline in a prompt-only handoff. Leave results open for the builder. For builds, test the first playable and the exact delivery package using the existing [gameplay checks](gameplay.md).

## Plan and test one decision

Use `node <skill>/scripts/behavior.mjs --recipe=downhill,farm --modules=coop` for paired examples or `--lens=curiosity` for one question. Omit filters to browse the [catalog](feedback.json). Add `--json` for tools. Choose by action. A recipe suggests a starting point. It never assigns a reward system. Keep requested constraints and invent a different pair when needed.

For builds, `one-shot.mjs init` always includes `gameplay.behavior`. Optionally pass `--lenses=curiosity,custom` to prepare rows. Replace the blank values with the smallest testable design before exporting the board.

| Field | What to write |
|---|---|
| `requirement` | Exact key in `requirements`. Follow its input, state and next choice. For a hybrid include the handoff in `trials.connection`. |
| `reinforcing` and `balancing` | Give each a `state` that can change, the resulting `effect` and how it `returns` to amplify or counter the original change. Name an observable cue before commitment. |
| `tradeoff` and `recovery` | Specify two viable choices, what each gives up, and a way back from a poor outcome or an unwanted edit. |
| `timing` | Fill `immediate`, `action`, `sequence`, `session` and `lasting` in order. Cover sensory response, payoff, a change of pressure or discovery, closure and a skill or interpretation that carries forward. |
| `stop` and `safeguards` | Give a clean exit and a concrete check for fair treatment, including accessible cues and leaving without penalty. |
| `lenses` | Select at least one distinct `id` below or `custom` with a named `term`. Give each a specific `prediction` and a `test` that could disprove it. Use only those that fit. |

In **both** session files fill `behavior` from actual attempts. Record `reinforcing` and `balancing` as observed chains, `pacing` as the cue, payoff and change of pressure through resolution, `recovery` as the action actually taken, `stop` as the result of finishing or leaving, and `fairness` as the safeguard checked. For `replay` give a new decision the player could try or a different interpretation of a finite ending. Label a proposed move as such. For every selected ID fill `observation` and `decision` with the result and what to keep, change or retest. Tie these to the repeated and adapted inputs or another reproducible sequence. Keep a failed hypothesis visible. A changed plan needs a fresh board and two new sessions.

**Example.** A player can load more cargo or leave space for the trip back. Deliveries double the next order. Weight adds one tick per pair of crates. Missing the gate halves the next order. Predict that a two-crate crossing fits a three-tick window at a two-tick base speed and four crates miss it. Hold speed and tide fixed and try successive orders. The expected load sequence is 1 → 2 → 4 → 2. Test whether the player can read the delay before leaving. A replay can confirm the arithmetic. Ask a player before claiming they learned the pattern.

## Close both loops

Name a quantity or state the player can influence. Trace each link until it comes back to that state. Ask what happens after a small change, with other conditions held steady.

- **Positive feedback amplifies change.** More working pumps drain more land, making room for more pumps. A downward spiral also reinforces itself if losing pumps floods the ground needed to rebuild them. Test both ends.
- **Negative feedback counteracts change.** As the water level drops, float switches shut pumps off and slow the drop. Rising water switches them back on. Let the player see the float and adjust the switching height. A hard cap limits growth but alone tells us little about how play responds.

A bigger number or louder fanfare ends at the payoff unless it influences a later action. A cost only balances a loop if the state affects that cost and the cost feeds back. Show what the player can anticipate, what they commit, the upside, the tradeoff, how to recover and why they might choose differently. In open play, consider attention, available space, ambiguity and revision. Preserve the freedom to finish.

### Choose by action

Adapt any row or invent a pair. Keep the interaction specific to the new design.

| Action | What builds | What pushes back | Change one condition and test |
|---|---|---|---|
| Descend a slope | Speed clears a gap to a steeper line that adds speed. | Drag rises with speed. | Enter faster. Compare holding the line with carving before the landing. |
| Manage a fight roster | Wins attract recruits who cover weaknesses and help win. | A rising rank draws tougher opponents who can lower it. | Swap the opposing style. Compare the usual starter with a rested specialist. |
| Tend a habitat | More flowers feed more pollinators, setting more seed. | Dense growth draws down water and reduces seedling survival. | Reduce rain. Compare planting again with thinning and mulching. |
| Recover cargo | Salvage buys lifting gear that brings back more salvage. | Heavier loads consume more air, reducing what can return safely. | Lengthen the return route. Compare a full load with caching a crate. |
| Evade pursuit | Escapes fund handling upgrades that enable harder escapes. | Frequent escapes bring patrols that cut off familiar exits. | Close a shortcut. Compare following the old line with doubling back. |
| Build and defend | Output supplies more machines that increase output. | More production attracts raids that interrupt supply. | Move a supply line beyond cover. Compare expansion with diverting power to defense. |
| Breed for a trait | More carriers provide more compatible pairings and offspring with the trait. | Carriers compete for the same scarce food, reducing their breeding success. | Reduce that food. Compare another specialist with a mixed pairing. |
| Interpret a story | Trust earns disclosures that support promises the player can keep to build trust. | Greater trust invites harder promises that can strain it. | Introduce conflicting requests. Compare accepting both with renegotiating one. |
| Shape sound by touch | Each saved rhythm can generate variations that become new source rhythms. | As the palette fills, similar rhythms group into fewer active slots. | Start near capacity. Compare layering a close variation with introducing silence between beats. |

For a hybrid, trace the handoff. When the builder diverts power, follow the slower machines through the next raid and back to available construction materials. Check that each side actually changes the other's options.

For the sound toy, let a double pulse announce a possible grouping before the player commits. In a sparse palette a close variation occupies its own pad. Repeat that gesture in a crowded palette and listen for two versions sharing a pad. Insert the pause and check whether a separate pad now responds. Both intentions should remain editable by touch. Reject the grouping if either original disappears.

## Pick a behavioral hypothesis

Choose by the behavior you can observe. These are alternatives to combine selectively. Predict what the player will notice, try and change. Decide in advance what would count against the prediction. A novel form can use its own hypothesis and test.

In behavioral learning, **reinforcement** means a behavior becomes more frequent. Positive adds a consequence, negative removes one. Punishment aims to reduce behavior. These meanings are separate from the direction of the system loops above. A single successful input demonstrates a rule. Claims about learning require repeated opportunities and player evidence.

| Lens | Design move | Check for a difference |
|---|---|---|
| Positive reinforcement `positive-reinforcement` | A precise catch grants an immediate return throw. | Do players attempt the precise catch more often when that option matters? |
| Negative reinforcement `negative-reinforcement` | A clean turn ends the natural skid vibration. | Do players release the slide sooner on the next bend? |
| Reward prediction error `prediction-error` | A well-placed bridge also reconnects a stranded supplier. | Ask what was expected before placement and what changed in the next estimate. |
| Classical conditioning `conditioning` | Pair a soft two-note cue with shelter opening. | On a later approach, ask what the cue predicts before the door moves. |
| Operant conditioning `operant-learning` | A deliberate pause lets a wary animal approach. | Compare later pauses when approach depends on waiting and when it happens automatically. |
| Behavioral shaping `shaping` | Acknowledge a first catch, then directional catches, then a pass. | Remove coaching. Can the player complete the sequence from a different angle? |
| Goal-gradient effect `goal-gradient` | Show actual remaining spans on a bridge. | Compare progress choices near completion with equally difficult early spans. |
| Curiosity gap `curiosity` | Let a draft disturb the edge of an apparently sealed map. | Can players form and investigate a specific question without a waypoint? |
| Pattern recognition `pattern-recognition` | Give a moving gate a recurring pause. | Shift its phase. Does the player follow the cue or the old count? |
| Counterfactual thinking `counterfactual` | Replay the exact path of a missed shot. | Ask which input would help and try that change from the same lie. |
| Self-efficacy `self-efficacy` | Return to a once-difficult maneuver after practice. | Ask for a confidence estimate before each try and compare with unaided execution. |
| Flow `flow` | Offer a choice of routes with different demands. | Ask when focus broke. Check for idle waits and unreadable overload at that point. |
| Endowment effect `ownership` | Let a player customize a tool, then offer an equally capable alternative. | Ask which they prefer and why. Check that switching is free. |
| Emergent mastery `emergent-mastery` | Let wind affect both a sail and a movable barrier. | Can a player discover and repeat a shortcut using both? |
| Social reciprocity `reciprocity` | A partner can share a route marker. | Switch roles. Does useful help return without a forced debt? |
| Tension and release `tension-release` | Follow a risky crossing with a quiet overlook. | Can the player tell when danger ends and choose when to continue? |
| Variable rewards `variable-rewards` | Vary the useful properties of a discovered material within clear bounds. | Compare two finds. Does each enable a different plan without requiring repeat searches? |
| Intrinsic motivation `intrinsic-motivation` | Keep free movement available after the task ends. | With bonuses off, ask what move the player would like to try for its own sake. |

## Pace the experience

Consider all five horizons at the scale of the brief. A short piece can end with a new interpretation. Its lasting payoff may be a learned technique. Avoid adding a persistent economy just to fill a time range.

| Horizon | Player question | Evidence |
|---|---|---|
| Milliseconds or immediate response | Did my action register? | Contact, text acknowledgment, sound or tactile change corresponds to the actual input. |
| Seconds or one turn | What did that do? | The result changes a reachable next move. |
| Minutes or one sequence | What can I do under pressure or constraint? | Anticipation, commitment, consequence and release are distinguishable. |
| Session | What have I accomplished? | A resolved choice, creation or practiced skill has a natural stopping point. |
| Long term | What stays with me? | A transferable insight, saved work, relationship or new strategy survives the encounter. |

## Try to break the design

Repeat the strongest move until the balancing response appears. Start behind and attempt a recovery. Reject foregone outcomes, hidden reversals that erase earned success, cues that arrive after commitment and alternate actions that lead to identical options. In expressive play, compare two intentions and try revising one without losing the other. Check the full sequence with intended assists and accessible cue alternatives.

Keep rewards truthful, disclose consequential uncertainty and allow a clean exit without pressure to return. Exclude fabricated near misses, misleading odds, penalties for absence and forced streaks. Verify that quitting and returning preserves any progress the rules promise. Keep uncertainty in the options available to explore and let players decline a reward. Give the player a reason to be curious and a satisfying place to stop.

Ask **“What did you expect? What happened? What would you try next, and why?”** Record the answer only if someone actually gave it. Separate observed actions from inferred motives. A replay can verify mechanics. Time spent, return rate and score cannot establish enjoyment or measure dopamine.
