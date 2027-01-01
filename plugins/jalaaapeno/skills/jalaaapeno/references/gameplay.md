# Prove the game before expanding it

Use this for **every one-shot**, including custom games, hybrids, prototypes and game-only work. A prompt-only handoff includes the decisions, systems, tests, rejection conditions and order of work below in the prompt. Leave all future results blank. The receiving builder runs the checks. Respect the user's scope, existing project and accessibility requirements.

**First milestone.** Build one encounter with the real interaction. Play through a mistake, the correction and what the player does next. Stop expansion, asset multiplication and promotional editing if the decision disappears. Keep the rough take for the making-of. Fix the smallest broken link and play it again in the same request.

## 1. Set the standard and choose the engine

After [intake](start.md) and one seed draw, run `node <skill>/scripts/one-shot.mjs init proof.json` with the applicable [recipes and modules](modules.md). The blank plan works for novel forms. Use the following fields in `gameplay` before exporting the board.

| Field | Decision |
|---|---|
| `promise` | What the player expects to control, discover or express on the tenth attempt. Preserve the brief's scale. |
| `benchmark` and `standard` | Pick a relevant commercial game, supplied reference or established form of play. Name one comparable player interaction and the observable quality bar. For an original hybrid, benchmark its parts and the handoff. Keep original assets and identity. Use a design target when a named reference cannot be verified. |
| `playerControl` and `automatic` | Separate judgment and execution from camera help, simulation, assists and automation. Describe what remains to master after following every hint. |
| `cue` and `carry` | Identify a cue available before commitment and the consequence carried into the next decision. Follow the action past contact, scoring or the first reveal. |
| `rejectIf` | Specify a falsifiable reason to stop. For example, a caddie can choose every shot, all clear casts guarantee a bite, or changing a route has no effect on the investigation. |
| `deliveryReason` | Explain how the requested scope maps to the delivery. Keep both narrated films by default. Use `--game-only` only for a narrower or custom delivery. |
| `mode` | Use `challenge` for a skill or strategy test. Use `expression` for creative, exploratory or narrative play whose value comes from distinct intentions. Use `challenge` for a scored tournament. Judge a hybrid's primary promise here, with separate trials for its other promises. |

For a challenge define **`maxRoutineRate` before testing**, a fraction from 0 to 0.5. This is a diagnostic test for a specific decision. Balance the sample equally between two situations designed to need different actions. The ceiling applies only to those cases. It says nothing about how often players should win across the game. For instance, if the easy route should work on one of two equally common tides, use `0.5`. Define success as meeting the selected objective, such as reaching the landing safely or earning a turn advantage. Use a relevant local objective for a deliberately simple game. For a fixed beat, vary timing against the same beat. Preserve intended repetition and accessible assists. Never weaken the test to pass a poor design. Expression needs no score, loss or rate.

### Mandatory behavior plan and review

Fill [`gameplay.behavior`](behavior.md#plan-and-test-one-decision) before the board, including for custom and game-only work. Use the same ordinary inputs as the signature trial when possible. Trace both return paths and test a change in each. A score increment alone ends the chain. In expressive play try expanding a creation, then clarify or revise it and inspect what can be made next.

Complete `behavior` in **each** session from that build. Record how pressure built and eased, what the player could actually sense, how to recover and when to stop. Include the result and design decision for every chosen hypothesis. If a test needs a person and you only have replay data, report that limit. Repair missing choices, false feedback or a blocked exit and repeat the test.

### Required reference study

Follow the [worked example](techniques.md#worked-example) before exporting the board. Set `gameplay.study.technique` to a catalog ID or `custom` with a named `term`. Set `requirement` to an exact key in `requirements`. Give `reference`, `feature`, `parameter`, `feedback` and `comparison` concrete project-specific values. Describe the source by type and view. A planned study must be labeled as a target until it has been inspected. Use a nonvisual equivalent when it fits. In each generated session record `study.repeat`, `study.adapt` and `study.decision` from the actual attempts. The first two must describe the difference the player could perceive. The third explains the resulting design decision.

For an older record, preserve it and initialize a new file. Transfer valid plans and board data, complete the study and behavior plan, export again and rerun both sessions. A changed study changes the identity of the plan.

### Engine and rendering commitment

Fill `gameplay.route` with `intent`, `engine`, `renderer`, `simulation`, `reason` and `probe`. State which capability the route must supply at the target scale, the expected device limits and an early playable test. Respect an explicit engine and viewpoint. For an unspecified engine choose the strongest practical route for the promise.

- **Immersive or modern 3D simulation.** Default to `intent: "immersive-3d"` and `simulation: "spatial-3d"`. Use [Three.js](kit.md) or an equivalent real-time 3D runtime for browser builds, or an appropriate [native engine](engines.md). Share positions, distances and depth across controls, geometry, contact, simulation and camera. Use real moving subjects, equipment and surroundings where players can interact. Test approach angle, occlusion or trajectory against the same object from two positions. A still camera can observe a real world. Screen hotspots, a moving backdrop, a prerecorded payoff or an isolated hero mesh cannot stand in for the promised world. If performance suffers, simplify detail while keeping spatial behavior. Disclose an unavailable engine or missing capability. Do not silently downgrade the brief.
- **Layered or mixed media.** Use `layered` with real [sprite stacks](sprite-stacking.md), articulated sprites, meshes, painted planes, depth masks or a combination. Test the hardest turn, crossing or overlap. Choose `spatial-3d` when the play needs real depth, `planar` for a plane, or `logical` for a rules-driven layout.
- **Other games.** Choose `2d`, `nonvisual` or `custom`. A platformer can use planar collision. A parser, physical tabletop, branching story or audio toy can use logical state and a ruleset, text surface or mixer as its engine and renderer. Name a test suited to that medium. Never force a camera, avatar, opponent or win screen into an unrelated game.

## 2. Map the whole experience

Fill [`gameplay.opening`](opening.md) for each distinct new-game path. Transition from logo splash to title, then through the required selection screens in game order. The opening cutscene comes after all confirmations. Enable the HUD and gameplay controls only at handover.

Create one named `requirements` row per essential, including anything missing from the catalog. For each, fill `input`, `state`, `next` and `test` with concrete strings. Set any `minimum` now. Leave `observed` and playable inventory for tested results. Tie each requirement to the corresponding board asset or cue. Include the preparation, execution, response, recovery and subsequent choice. Explicitly cover connected systems, changing conditions and return play where applicable. A single interaction can carry the experience if it gives the promised range of control. Reject a reskin of the sample or one isolated mechanic standing in for a requested full game.

Choose a matched comparison in `trials.signature`. Predict the changed-condition results of `repeat` and `adapt` in that order using a meaningful state, such as the next lie or an unlocked route. Use separate [trials](depth.md) for each additional risk. Two or more selected modules generate a `connection` trial. When you list multiple essentials without that trial, copy the `signature` row into a new `trials.connection` entry. Give it its own question, predicted states and test of one system changing another. Keep `relation` set to `different`. The main prediction, module specifications and connection question form part of the plan. Changing them after the first test requires another run. See [genre examples](genre-tests.md) for concrete choices.

## 3. Keep two play sessions

Use Node 22.12+ from the project folder. Substitute the actual build filenames. A single HTML game, complete project ZIP, executable package or playable rules document can serve as a build. Keep multi-file dependencies together in one stable archive. Store the proof, sessions and captures outside those packages. Use regular local files inside the project, with paths relative to the proof file. Keep the rough build as a snapshot. Package playable print sheets or image-based games with their rules in an archive. A video alone is insufficient.

```sh
# S points to the installed skill. Fill gameplay, requirements and board first.
node "$S/scripts/one-shot.mjs" board proof.json --prompts=art-prompts
# Build the first encounter with the intended controls and simulation.
node "$S/scripts/one-shot.mjs" session proof.json prototype rough.zip
# Play it. Complete prototype.play.json from the inputs and results.
node "$S/scripts/one-shot.mjs" playable proof.json
# Expand only after this passes and the uninterrupted run holds up.
# Set build in proof.json to game.zip. Keep the final package unchanged.
node "$S/scripts/one-shot.mjs" session proof.json final game.zip
# Play the package again. Complete final.play.json and the delivery record.
node "$S/scripts/one-shot.mjs" check proof.json
```

The session command creates a fresh JSON file bound to the plan and the build's SHA-256. It never launches the file. Play through ordinary controls. Use `source` of `replay` for real input playback or `observed` for a directly witnessed run. Give the `platform`, starting `setup`, one `changed` condition, and the observed result of the engine `probe`. Include the starting seed, assistance settings and a reproducible input sequence or take and time in the notes.

On **both** builds, start each route normally and fill the session's [opening observations](opening.md#test-the-first-playable-and-the-package). Check the transition into play before running the attempts. A menu confirmation never counts as a gameplay action.

| Attempt | What to do | `metGoal` for a challenge |
|---|---|---|
| `idle` | Wait, abstain or use the passive default. Check what happens without judgment. | false |
| `baseline` | Try the obvious working action in the first setup. | true |
| `mistake` | Vary the input in that setup. Observe the miss and try the recovery. For expressive play use a contrasting gesture. | false |
| `repeat` | Change one relevant condition and reuse the baseline input verbatim. | false |
| `adapt` | Keep the changed condition and use the cue to adjust the input. | true |

Each attempt records `input`, `state`, `feedback` and `next`. State is a string, finite number or boolean. Choose a value that describes what changed in play. A frame index, overlay color or score animation proves little. Follow the consequence into the next decision and record it. In expression mode compare the next available edits, interpretations, interactions or discoveries. Use two genuinely different intentions. In both sessions compare the repeat and adapt states with the two planned values in `trials.signature.expected`. Use the same state names and types. Copy the final pair into `trials.signature.actual`.

For a **challenge**, test both inputs as fixed tactics. Also try the strongest shortcut you can find, including following hints or exploiting a constant rhythm. Use the same balanced set and local goal for every tactic. Reserve fresh seeds, rounds or layouts when those vary. In `routine` record the following.

- `conditions` describes the two setups, cues, held-out cases and settings. `pairs` counts test cases per policy, an even number of at least two.
- `baselineFixed` counts successes using the baseline input every time. `adaptFixed` counts successes using the adjusted input every time. `policy` describes the strongest fixed shortcut tested and `fixed` counts its successes, at least the higher of the first two counts.
- `responsive` counts successes when using available cues to decide. It must beat `fixed`. The strongest fixed rate must stay at or below the planned cap. For two opposing currents with four trials each, the counts could be `pairs=8, baselineFixed=4, adaptFixed=4, fixed=4, responsive=7`. If the adjusted move works under both currents, repair the choice and retest.

Report broader play separately, including a routine that dominates outside the controlled test. A bot's win rate does not estimate human enjoyment.

For **spatial-3d**, name the shared `spatial.object`. Give two `positions`, each with a distinct approach in `from` and gameplay consequence in `effect`. Check the controller and world still agree with cosmetic layers hidden.

## 4. Reject, repair, retest

Watch or experience the unbroken run at normal speed. In `review` compare what the player actually controlled against `standard` and `rejectIf`. Name the limitation, repair or reason to keep the design and the retest result. Keep `verdict` at `revise` for broken promises. Reject the slice when the guide solves the game, automatic play replaces a promised decision, an impressive shot hides absent interaction, equivalent tactics beat every relevant condition, or the player cannot read or act on the result. Repair the rule, feedback or world interaction first. Making a meter faster or lowering a reward alone leaves the same problem.

Only set `verdict` to `ready` after review. The `playable` command records a companion `.ready.json` receipt. The final check revalidates the receipt, both builds and sessions, current plan, production board and applicable film evidence. A changed gameplay plan, prototype or approved observation requires a new prototype test. Preserve older files by moving them together or choose new `gameplay.prototype` and `gameplay.final` session names. After a late build change repeat the final session. Regenerate the board for changed design targets.

**Migration.** Initialize a new record for older projects. Transfer verified results, fill the new fields and run the missing tests. If an old rough build is gone, use a working slice of the current project and disclose the source. A handoff carries the same standards and the test plan inline without claiming results. The checker validates records and local bytes. The builder still has to observe play, judge quality and report limitations.
