# One-shot games and handoffs

Apply [the starter questions and seed](start.md) once for a new design. Preserve answers, image traits, selected direction and exclusions. For **prompt only**, return the filled standalone handoff with its complete board and individual prompts inline, then stop. For a build, make these decisions briefly in the [design document](design.md), then implement, play, repair and package in this request. A complete game includes [two narrated films](launch-films.md) by default. Honor smaller scopes, game only, platform choices and custom delivery.

## Plan for any type of play

1. Read [full-game scope](full-game.md). Write down what a player would ask for in the next prompt after trying the obvious action. Include those essentials in the first pass. Set concrete breadth for this game, such as how many genuinely different spaces, strategies, tools, routes, compositions or endings it needs. Explain what changes between them. A single room can support many discoveries.
2. Choose [modules](modules.md) by action and consequence. Use a recipe, combine several, select individual systems or invent the whole set. For a full competitive arcade shooter use `arena-fps` and its [specific acceptance tests](full-game.md#example-defaults-for-a-competitive-arcade-fps). A camera style alone never selects that recipe. For every genre specify what the player can actually use, what changes over time and how to verify it. Test high-risk dependencies early.
3. For builds at kickoff run `node <skill>/scripts/one-shot.mjs list`, then initialize one `proof.json` using the selected systems. Write bespoke tests for the original idea and explicit user requests. When making the films, connect the production board to a [capture plan](launch-films.md#before-the-first-build) and [save the blockout](checkpoints.md) before replacing any placeholders. Choose a repeatable action to show at each stage. Keep the record and raw takes out of the shipped runtime.
4. Set the [gameplay standard](gameplay.md) for **every** one-shot. Compare a concrete player interaction to a reference, assign control and automation, commit to an engine, rendering and simulation route, and describe what would invalidate the game. Map every essential to input, changed state, next decision and test. Choose challenge or expression. See [examples across genres](genre-tests.md).
   Translate a [reference study](techniques.md) into a parameter and a cue for one named requirement. Put it in `gameplay.study` and in standalone prompts. Compare the cue on repeated and adapted attempts at first playable and on the final package.
5. Design [matched trials](depth.md) around the first thing a curious player will try. For every applicable role, prop, tool, opponent and feedback system, predict a different decision when a relevant cue changes. Test what must stay identical too. For an arena FPS include the [class kits, reactive vehicles, grenade handling, tactical bots and killcam](depth.md#arena-shooter-acceptance) explicitly in the first handoff.
6. Make the [production board](production-board.md) for every one-shot, including game-only, custom and mixed games. Start from the main player decision and account for the whole scope. Keep the same IDs in the design, asset assignments and test notes. Export the board before implementation. For prompt-only work include the filled equivalent in the handoff without requiring any tools.

## Decide what belongs

Write a sentence a new player can repeat without any title, lore or genre names. “I steer a rescue tug and ease off before the cable snaps so I can pull a skiff clear of the rocks.” It should describe something the hands do, a reason to do it and a consequence you can see.

- **Separate requirements from inspiration.** Give each reference a job, such as steering feel, route design or wet metal under work lights. Pick one player role, objective, controlling rule and visual language. Preserve explicit combinations. Leave unrelated features, names, worlds and previous projects out. When the idea is open, choose the interpretation with the strongest playable decision and achievable image.
- **Connect the systems.** Finish "because I did X, Y is different, so now I can Z." Carry a resource, position, memory or choice across transitions. Independent modes can share controls and learned rules while resetting their scores. Test the boundary in both directions. Preserve explicit combinations.
- **Give everyone the same scene.** Share the sentence, input, state change, intended player view, asset targets and exclusions before splitting tasks. Integrate on the same replay. Let other teams propose improvements to that scene first.

## Export the production board

For the default pair, select `--explainer=mechanism` or `--explainer=fixes` at initialization. Plan the [visual comparison](explainer.md) while saving the first captures. Run `node <skill>/scripts/one-shot.mjs storyboard proof.json` before recording narration. Skip films and this command for `--game-only`.

Fill `gameplay`, the named `requirements` and `trials.signature.expected` before the board. Predict the outcome of repeating and then adapting under a changed condition. Include `trials.connection` when combining systems. Fill `board` using the [example and field guide](production-board.md#example-board). The planning command needs no playtest evidence, game executable, image service or films.

```sh
node <skill>/scripts/one-shot.mjs board proof.json --prompts=art-prompts
```

This validates the plan and writes `proof.board.md` beside the record. The optional flag adds one portable text file for the master and each asset in a new directory. The Markdown always includes all prompts. Use the board to generate the appropriate studies and direct the actual build. Preserve the earliest blockout and a matched view of the integrated work.

## Build one encounter before expanding

1. **Find the decision in a blockout.** Make the goal and threat visible from the starting camera. Give the player an early action with an immediate response, a readable cost and quick recovery. Save the setup, inputs and camera. Disable decorative effects. Try doing nothing, repeating the obvious move and reading the cue to adjust timing, line, tool or commitment. Record what happened each time. In open-ended play, compare two deliberately different intentions and their visible results.
2. **Make skill matter.** If holding forward, waiting or mashing wins just as well, change the physical rule, route or opponent. If failure feels arbitrary, improve the warning and recovery. If success feels flat, increase what the player changes or carries forward. Retest that same setup. Keep assistance and accessible controls effective. Run the [feel pass](game-feel.md) while fixes are cheap.
3. **Stop and test.** Keep the first encounter as a playable file, then follow the [two-session procedure](gameplay.md#3-keep-two-play-sessions). Run `node <skill>/scripts/one-shot.mjs session proof.json prototype rough.zip` using the actual filename. Record the five attempts, engine test, feedback and next decisions. Check both fixed tactics against responsive play or compare two expressive intentions. Review one uninterrupted run, fix failures and replay. Run `node <skill>/scripts/one-shot.mjs playable proof.json`. Preserve the build, session and receipt before proceeding.
4. **Finish the image in motion.** Use [art direction](art-direction.md) to select and build the hero, interaction and location against the same target. Test the closest shot, the normal camera and the hardest action under final light. Replace weak models and animation before multiplying them. Keep proof in the game, including the actual approach, contact and recovery.
5. **Finish the whole design.** Teach the interaction, develop it and give it a satisfying payoff. For expression or exploration, compare intentions and discoveries. For challenges, test a difficult recovery and a stronger approach. Build all planned essentials and content through the normal controls. Finish the visual, motion, sound and accessibility passes in the busiest real situation. Cut optional extras first. Report remaining gaps precisely.

## Write the handoff

Replace brackets with playable specifics. Include the essential tests inline so a builder without the skill can follow them. Keep the production board in every handoff. Adapt its contents and remove unrelated sections. For an existing game, retain its project, controls, progress and visual identity.

~~~text
Build [title, platform, engine and scope]. Preserve [fixed answers and image traits]. Use [seed and chosen rule] throughout. I [action] to [goal] before [consequence]. Use [reference] for [specific property]. Carry [state] from [first action] into [next decision]. Leave out [distracting extras]. Run, playtest, fix and package.

GAMEPLAY STANDARD
Match [specific reference interaction and observable standard] with original work. The player decides [judgments and execution]. Automate [assistance and world behavior]. For each essential give [input, changed state, next choice and test]. Connect [systems] through [shared state]. Use [engine, renderer and simulation] because [needed capability, platform and limits]. Test [early playable probe]. For immersive 3D use shared spatial geometry for controls, movement, camera and contact. Show [two approaches to the same object with different consequences]. For other media test [key interaction in the chosen medium]. Reject the result if [falsifiable shortcut or missing experience].

PRODUCTION BOARD
Use [medium, style, scale, features and exclusions]. Master prompt [complete composition for the signature decision, its close detail and smallest intended output]. Inventory [named asset and cue IDs by system and scene]. For each distinct job include [ID, areas, role, states, source, owner, dependencies, standalone prompt with shared traits, and test]. Explain [inapplicable areas and why]. Use equivalent reading, listening or timing studies for nonvisual play. Produce or reuse the actual master board and studies where possible. Identify unavailable rendering and any fallback. Build to those targets and compare [matched route, captures, repair and replay]. Include the filled board here even when films are omitted.

PRODUCTION CAPTURES
Follow [signature action] from this brief to delivery. Agree on [input, build or seed, framing and timing] now. Before replacing rough work, capture [playable blockout]. Save [layered assembly], [the mechanism driving motion or a state change], [normal-speed player action and consequence] and [verification with one variable changed]. Keep the source, technique, result and decision behind each take. Preserve raw footage privately. Identify diagnostic views. Mark a recreated stage "Reconstruction" throughout and ground it in project evidence. Never invent past work.

FIRST PLAYABLE
Save [playable encounter] before polish or expansion. Start at [landmark]. Test [passive input], [baseline] and [mistake or alternate gesture]. Change [condition]. Repeat the baseline exactly, then respond to [cue] with [adjustment]. Predict [two gameplay states in order] before playing. Use ordinary controls. Record each input, state, feedback and next decision. Review [unbroken sequence] at normal speed.
For challenges use [balanced situations, shared goal and planned fixed success cap up to half on this test]. Try both moves as constant tactics and [strongest other shortcut] under identical conditions. Compare the best fixed result with [cue-driven response] including [fresh cases]. Require an advantage from adapting. For expression compare [two intentions and consequences] without win conditions. Repair [missing control, feedback or consequence] and replay before expanding. Keep the playable build and observations. Repeat these checks on the exact package.

FULL GAME
Include [explicit requirements], [inferred essentials with exact scope] and [what makes this particular game unique]. For each, implement [action, content, consequence, edge case and test]. Connect [system A] to [system B] through [state]. Vary [one input] and verify [downstream change]. Cover [introduction, variety, advanced application, intended ending or return]. Test [highest-risk dependency] early. Save [first take, input and controlled variant] for the explainer. Continue past the first playable in the same run.

ART AND MOTION
Target [specific play-camera composition, scale, silhouette, material contrast, light and motion]. Build or source [hero, tool or obstacle, landmark] via [best available authorized route and fallback]. Check distribution rights. Match [reference traits] at play size and [closest view]. Compare [difficult pose or interaction] in motion. Repair [likely defects] and replay before duplicating assets. Keep prototypes out of the finished scene.

DEPTH QA
From [same setup], change only [input or cue]. Predict [two outcomes], then record what happened using ordinary controls and what the player could tell. Verify [hidden information or invariant] stays unchanged. Exercise [prominent object, role, tool or actor] in [unexpected situation]. Test [failure, explanation and retry]. Fix shallow or unresponsive behavior and repeat before delivery.

FEEL AND SOUND
Implement [controls, settings, readability, accessibility and save needs]. Drive [physical response, animation, effect and layered sounds] from [actual event]. Compare [surface, distance, timing or intensity variations]. Verify [decisive cue] cuts through the busiest mix, with a readable alternative on mute. Test [hardest cases and devices]. Repair and replay the weakest three moments. Preserve [non-negotiables] if scope tightens.

NARRATED GAME COMMERCIAL, 30 SECONDS MAXIMUM
Aim for 20-30 seconds or cut shorter. Start on [strongest shot and sound]. Build a cinematic montage around [specific fantasy], cutting on [gesture, direction or sound]. Show [signature effect] and [reaction]. Spend at least half the spot in normal-speed player view. Hold one unbroken [input to payoff]. Let [game sound] take over. End with [title and verified invitation]. Fit every frame, end card and audio tail inside 30 seconds.

CREATOR VISUAL EXPLAINER
Show [puzzling action] from frame one. By five seconds overlay [shareable prompt excerpt]. Explain [how jalAAApeno guided a specific decision]. Keep [subject, camera, start state, input and sync point] consistent. Isolate [one working part]. Change [one variable]. Show [real mechanism or labeled diagnostic view], replay [same action] and explain [visible consequence for the player]. For a fixes series repeat this comparison for each real change. Hold for [prediction] then play [normal uninterrupted input through result]. Omit unrelated build stages. Use only the time the lesson needs.
Say HALL AHHHHHH PAIN YO or HALL TRIPLE-A PAIN YO. Show jalAAApeno, distinguish actual requests from suggested prompts and keep the requested creator line if supplied. Close with [invitation] over the answer. Hold github.com/jalapenoseed/jalAAApeno steady for three seconds or more. Label reconstructions and credit the actual work.

SHIP AND VERIFY
Deliver [formats, source, controls, credits and tests]. For both 9:16 films write separate timed spoken lines and shots. Record real narration, synchronize game sounds and duck competing audio. Keep added text clear of the top 15%, bottom 35%, left 8% and right 20%. Use six words or fewer per caption. View each export muted and listen at phone size. Can a player describe the action and result? Can a builder explain the method and where to get it? Fix missing beats. Record actual evidence and untested claims.
~~~

Adapt this template to the medium. A finite story can close with no restart. A wordless toy can let timing and expression replace danger and victory. Expand the selected module contents into concrete instructions and tests. The recipient should be able to build without this repo.

## Verify a build

- Set `build` to the final package's relative path. Run `node <skill>/scripts/one-shot.mjs session proof.json final game.zip` with that filename. Replay the [gameplay checks](gameplay.md) on the delivered artifact, even for game-only work. Complete the final session and put the two observed states in `trials.signature.actual`. Recreate the session if the package changes.

- Check every asset in play. Set `status` to `verified` only with its own `observed` result. Identify the target or documented fallback in [the production review](production-board.md#export-compare-and-close). Complete `board.review` from a reproducible take, comparison, correction or justification, and retest. Keep the original design target distinct from delivery observations. Re-export the board after editing its targets, sources, dependencies or tests. Keep the board outside the game runtime.

- From a clean package, identify the build and tested platform. Complete `requirements` and `modules` from observed runs. In `play` record first input, a meaningful variation, system interaction, recovery or interruption, outcome, visuals, motion, sound, controls and access, and performance. Give actual observations and reproducible evidence. Where a channel is intentionally absent, explain the design choice and how you tested the alternative. Use `internet` for `connection` only after a separate-network session passes.
- Complete [matched trials](depth.md#record-matched-trials) from real play. Check both predicted outcomes against actual results. Keep failures visible until repaired. A passing isolated damage, scoring or save test still needs its full player interaction checked.
- Fill `films` from the final exports. Paths are relative to the JSON. For each [named beat](launch-films.md) record its start in seconds, a line actually spoken and what the viewer sees. For the commercial's `montage` and `payoff`, a description of an audible cue in `sound` may replace `voice`. The hook and invitation still carry narration. In `review`, log the continuous player take and time range, what you heard in the encoded mix, and what reads muted at phone size. For a sound-led game check its visual or tactile alternative and also listen without picture.
- List the commercial’s normal-speed `playerView` ranges and the four cues `hook`, `montage`, `payoff` and `invitation`. For the creator cut, follow the [visual explainer fields](explainer.md#plan-and-check-the-edit). Record the question, anchor, matched setup, four cues, comparisons, checkpoint filenames in `takes`, source offsets and what a viewer could predict. Include the exact shareable prompt excerpt. Identify staged, debug and reconstructed views and how the skill guided the agent.
- Run `node <skill>/scripts/one-shot.mjs check proof.json` with Node 22.12+ and FFmpeg/FFprobe. It checks the gameplay plan, prototype receipt, both sessions and build digests, current board export, asset coverage and reported evidence, module lists, ordered cues, declared timing and brand placement, stage references and digests, distinct files, picture length, framing and audio coverage. It cannot establish that the tests happened, identify speech, or judge sync and quality. Replay and listen. Fix failures before claiming completion.
- Use `--game-only` on initialization for game-only work. For an explicitly different film brief, run the game check with that flag and separately verify the requested cuts against the user's durations, format, sound and branding. Keep equivalent review notes. If tools, hosting or tests are unavailable, record what remains unverified. Never substitute a narrower brief just to pass.

## Example of one rule doing several jobs

A tight towline pulls faster and is also easier to break. Hold full throttle through the crest and the line parts. Ease off too early and the skiff drifts toward the rocks. Read the rising bow, pay out just enough line, then accelerate down the back of the wave. The cable goes slack as the skiff clears the rocks. The captain's fingers uncurl. A second flare lights the glass while the first skiff is still attached. What happens if the player takes a second line?

Use only events supported by the actual build. Save the route, test the rough take, then follow [trailer direction](trailer.md) and [capture checks](shorts.md) on the final version. A puzzle, sport or peaceful sandbox can carry the same clarity through a surprising solution, cleaner line or visible transformation.
