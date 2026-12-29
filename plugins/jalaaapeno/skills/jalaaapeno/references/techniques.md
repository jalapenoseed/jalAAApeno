# Mechanics and polish

Choose a player decision first. If a technique cannot change that decision, help the player read it, or protect the result under stress, leave it out. One good study is enough for a simple game.

Open the [offline field guide](techniques.html) after extracting the folder. Select a picture, genre or system. Expand a technique to see its rule, player feedback, study instructions, test, terminology and a selectable starter prompt. The [catalog](techniques.json) is the source for the viewer and command line.

```sh
node scripts/techniques.mjs --recipe=team-sport
node scripts/techniques.mjs --recipe=base-defense --modules=coop,command
node scripts/techniques.mjs --recipe=flight-sim,delivery --limit=2
node scripts/techniques.mjs "relative velocity"
node scripts/techniques.mjs --modules=turns --json
```

**Recipes suggest a comparison.** Ask which move, response or follow-up a skilled player would miss. Check a comparable form of play or an authorized example. A real physical drill, a paper ruleset or a timing diagram can be more useful than a screenshot. Describe the behavior in generic terms. Leave game titles, names, screenshots, proprietary material and private links out of reusable guidance. Source details belong in private project notes. Preserve requested originality, scale, medium and controls.

**Combine disciplines by consequence.** In a transport game with flight, compare how loading a second parcel changes the departure speed and therefore the next safe route. In a cooperative defense game, compare the arrival time of the same wave with a passage open and blocked, then see whether the second player has time to repair. In a mystery with tactical turns, spending an action on verification can cost a chance to follow a witness. Test the handoff even if each system works alone. The lookup offers a first pick for each recipe before related techniques, up to the chosen limit.

## Carry one study through every one-shot

1. Before [exporting the board](production-board.md), choose the riskiest interaction. Use the catalog to learn the terms and inspect a reference. Distinguish observations, inferred causes and design proposals. Translate the observed feature into one controllable parameter, one player cue and a comparison. Record the choice in `gameplay.study`. Use a matching board asset or cue to show it.
2. Test it in the first playable with ordinary inputs. In each [play session](gameplay.md#3-keep-two-play-sessions), fill `study.repeat` and `study.adapt` with the observed distinction in those two attempts. In `study.decision` say what to keep or change and why. A rough build can use a temporary pose, text response or timing pulse. The released version must retain the distinction under actual presentation load.
3. If the cue is late, false, lost in the mix or inaccessible, fix it and replay. Where helpful, replay identical inputs with one presentation layer disabled and verify identical underlying results. Protect assists and offer equivalent cues. Compare the final package to the first playable before cutting promotional footage. Use separate trials for additional risks.
4. For a prompt alone, include the complete study, reference brief, expected difference and test in the handoff. Leave unobserved results open. For a focused lookup, answer only the requested technical question.

### Worked example

A runner can leave a ledge during the first few frames of a turn. A late jump can still be intentional. Compare a buffered press just after leaving the ledge with a press after the grace period expires. Preserve the visible momentum in both cases.

| Field under `gameplay.study` | Example value |
|---|---|
| `technique` | `jump-buffer` |
| `term` | Leave empty for a catalog ID. With `technique` set to `custom`, name the unfamiliar technique here and explain it in the following fields. |
| `requirement` | `ledge-jump` using the exact key of the existing requirement in the project record |
| `reference` | Original side-view sequence of a planted foot, toe-off and first unsupported step |
| `feature` | The body still reads as pushing off when the last toe has just cleared the edge. |
| `parameter` | Elapsed simulation time since last support. Try an 80 ms grace period as a starting hypothesis. |
| `feedback` | Keep the push-off pose and a short impact sound for a valid press. Preserve the falling pose after expiry. |
| `comparison` | At the same speed, press 120 ms then 40 ms after losing support. Check jump count, landing surface and the next available move. |

An illustrative session might record “fell to the lower path with no push-off”, “one push-off reached the upper path” and “keep the grace period, shorten the dust burst because it hides the landing edge.” Replace all three with observations. The checker validates links, completeness, distinct observations and consistency with the saved plan and builds. It cannot judge whether the comparison was fair, the cue was legible or a player enjoyed the result.

For a text or audio game, use the same fields. A private rehearsal log can establish that a spoken warning overlaps a turn prompt. Vary the delay in milliseconds or the gain envelope in decibels. Compare a repeated response with a corrected one, including which command was legal next. A tactile tabletop game can compare two token edges by touch. An expressive tool can compare two edits and their consequences after undo. No image, timer, rival or loss condition is required for those studies.

## Six visual studies

![A tire on wet pavement, ball release, a taut rope, water around a rock, chipped paint and a hill path](studies.webp)

These six original generated panels show visual targets. Verify force, geometry, reach and timing with measurements or a sequence. A still cannot supply those values. Use only the relevant view. For a new subject commission an original study or use suitable authorized material. Keep the play camera, focal distance, scale reference and light direction consistent across the comparison.

| Panel in reading order | What to extract | How to check it in play |
|---|---|---|
| Wheel contact | Patch under load, trailing spray direction, spray density by distance | Lift off, brake and slide. Trace emitter origin, slip and material sound to the same surface sample. |
| Ball release | Fingertip separation, wrist follow-through, clear negative space | Step across release. Require one transfer from held to free flight and no visible snap. |
| Tension | Wrap point, straight loaded span, loose fibers | Pass behind an obstruction, unload and pull again. Match line geometry, resistance and audible strain. |
| Flow | Upstream compression, exposed stone and downstream disturbance | Compare particle drift and a floating object's path with the local flow field. Check a still pool too. |
| Worn coating | Bevel width, exposed substrate and the broad highlight on paint | Rotate light and vary distance. Verify separate roughness, metalness, normal scale and readable silhouette. |
| Route | Fork, contrasting destination and overlapping depth planes | Hide navigation aids. Check the last decision point, reverse route and low-detail view. |

For a visual board, request a wide view of the decision, a close study of the contact, and a thumbnail at the smallest output. Add orthographic views for fit, an evenly timed pose sequence for motion and neutral plus grazing light for materials. For example, ask for “Three matching side views of one unbranded wheel on wet stone. Show approach, loaded contact and separation at the same scale and angle. Leave the contact patch visible. Include a separate top view of the track.” Annotate actual measurements separately. Rebuild the asset using the [materials](materials.md), [motion](motion.md) and [graphics](graphics.md) guides.

## Diagnose a weak interaction

Use the symptom to choose one change. Record what stayed constant, how the outcome changed and the next move the player could make.

| Symptom | Technical diagnosis and change | Deciding comparison |
|---|---|---|
| A precise prompt plays the whole sport | Separate aim assistance from line selection, commitment and recovery. Preserve accessible execution. | Follow every hint against a changed condition. Vary only contact, play the resulting lie and record the next options. |
| One clock pattern always wins | Check dominant policies across unseen seeds, including the best alternative held constant. Couple reward to opponent behavior and position. | Compare fixed, deliberately poor and responsive inputs on the same situations. A weak control alone proves little. |
| A controller tap disappears | Buffer press and release edges by device until consumed or expired. Clear on focus loss. | Press between updates with a second action held. Repeat at a slow display rate. |
| A landing looks heavy but always scores the same | Capture inward relative velocity before resolving collision. Drive quality, compression and sound from that sample. | Hold position and aim fixed, change descent speed and inspect the first grounded frame. |
| A throw or tool floats | Match the hand to a moving grip socket. Switch ownership once and inherit support velocity at separation. | Compare a standing and moving release, then interrupt just before contact. |
| A tile, weapon or material reads only up close | Test silhouette, pivots, depth order, texture filtering and roughness at actual distance. | Compare the same frame at nearest, normal and smallest views with glare disabled. |
| A roof hides the most important actor | Cut away the occluder locally. Keep simulation collision and opponent sight independent of camera visibility. | Move two actors through the same doorway. Check selection, enemy awareness and immediate restoration of the roof. |
| A command appears to hang | Separate input focus, pending selection, legal empty action and authoritative commit. Restore the actor and controls on exit. | Select none, select a subset, resubmit after delay, then leave and rejoin. Count turns and transfers. |
| A follower loses its job after a transition | Retain identity and the interrupted goal. Update attachments in the transport’s local frame. | Board, change elevation, dismount or destroy the vehicle, then verify the follower can resume. |
| A timed event traps equipment | Separate encounter entry from recovery rights. Persist the cost and validate a legal route out. | Fail on both sides of closure, reconnect and reclaim once without reactivating the encounter. |
| A defense feels automatic | Link range to clear sight, preview attack lanes and price early versus late reallocation. | Block one firing lane and compare the defender's first useful action, repair cost and next wave. |
| A combat effect hides the warning | Share attack origin, strike time and extent between telegraph and hit test. Cap secondary flashes. | Test the overlap of two patterns with audio off and reduced motion. Inspect a genuinely reachable escape. |
| A soundtrack obscures the action | Reserve voices for warnings, duck supporting layers, end loops on teardown and reset gains after interruption. | Trigger dialogue, noise and an urgent cue together. Pause, resume, exit and listen to the exported mix. |
| A replay changes the match | Reconstruct poses and event order from bounded history without writing live state. | Skip immediately, watch fully and scrub past impact. Compare respawn tick, inventory, score and hidden information. |
| An editor or tutorial succeeds once | Preserve reversible state and test the final transition before indexing another task. | Undo, reopen, finish the last item twice and apply the rule to an unfamiliar example. |
| Crowds cause spikes | Query nearby agents from a stable snapshot and cap secondary detail. Profile the busiest route. | Compare neighbors to exhaustive results and p95/p99 frame times to the baseline on the same hardware. |

## Engineering references

- [Fixed updates and interpolation](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/physics_interpolation_introduction.html) for separating physics and displayed motion.
- [Simulation and contacts](https://box2d.org/documentation/md_simulation.html) for steps, body types and collision events.
- [Graph search and path costs](https://www.redblobgames.com/pathfinding/a-star/implementation.html) for routes, range and reachability.
- [Audio parameter scheduling](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam) for time-based gain changes.
- [Interaction animation and reduced motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions) for preserving information when decorative motion is disabled.
- [Graphics catalog](graphics-catalog.md) for material, lighting, image and rendering references. Inspect entries 028, 040 and 352 for surface response and water.
