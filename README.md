# jalAAApeno

Build a complete game in any genre, then show players why it is worth playing and builders how it works. Give this repo to your coding agent or [install the Claude skill](#install). Start with **“Use jalAAApeno to make me a game.”**

## Start with five questions

Drop in a picture of a character, a place, an action or a mood if you have one. Say what you want to keep or avoid. You can answer in fragments, skip questions or say **“surprise me”** to get a fresh idea immediately.

1. Who do you want to be, and where are you?
2. What should feel great to do over and over? What should you control directly?
3. What are you trying to pull off, and what makes it hard?
4. What should it look, sound and feel like?
5. Where will you play and what should I deliver?

**For agents opening this repo**, read [Start a game](plugins/jalaaapeno/skills/jalaaapeno/references/start.md) first. Ask only what's missing in one message. Use the answers and images to constrain the draw. For existing games or repo maintenance, follow the task directly.

**“Reroll”** keeps the answers and changes the open parts. **“Replay that seed”** uses the same ordered choices and seed. Save the project too, since the number alone cannot recreate the art or code.

## Version 0.19.0

**Logo splash → game title / Start screen → selections → opening cutscene → gameplay**

Every new game transitions through that [opening sequence](plugins/jalaaapeno/skills/jalaaapeno/references/opening.md). A local race might need only a vehicle. A multiplayer adventure might ask for an account, a mode and a character, with a creator for an empty slot. A game with no setup goes from Start straight into its opening scene. The scene introduces the situation after the player confirms their choices. Control passes to the player when the scene ends or they deliberately skip it.

- The [browser adventure](#play-the-browser-sample) uses a character creator. The [drawn sample](plugins/jalaaapeno/skills/jalaaapeno/references/drawn.md) lets the player choose a camera before the opening comic.
- The production board, master prompt and standalone handoff include the opening. Both play sessions check each reported sequence against the planned route. Test the actual game from a cold launch to judge transitions and the first live input.

[Download the updated skill](jalaaapeno.zip) or [plan a game](#plan-and-check-a-one-shot). To upgrade an older record, preserve the original, initialize a fresh record, transfer the design, fill `gameplay.opening`, export the board and test both builds again.

### From 0.18.0

**What will the player try differently next time?** Every one-shot now requires a [behavior plan](plugins/jalaaapeno/skills/jalaaapeno/references/behavior.md). Trace a rule that amplifies change and another that brings it back under control. A larger harvest leaves more compost for the next crop. Denser planting also uses up soil moisture faster. The player can see the soil drying and decide whether to thin the rows or save water with mulch.

- **Choose by action.** Explore [18 pairs of feedback loops](plugins/jalaaapeno/skills/jalaaapeno/references/feedback.json) across 50 recipes and 64 modules. Pick at least one of [18 behavioral hypotheses](plugins/jalaaapeno/skills/jalaaapeno/references/behavior.md#pick-a-behavioral-hypothesis) or write a custom one. Combine genres freely. For a finite story or a sound toy the payoff can be a new interpretation or a different arrangement.
- **Plan before building.** Link the loops to a real control and the player's next decision. Cover immediate response, payoff, discovery, closure and lasting insight. Give the player a fair way to recover, revise and stop. Standalone prompts include the plan and tests inline.
- **Check both builds.** The production board, first playable and final package each require the appropriate record. Test the two loops with ordinary controls and record what each hypothesis changed about the design. A replay can show a different outcome. A claim about how a player feels needs player evidence.

[Download the updated skill](jalaaapeno.zip) or [try the workflow](#plan-and-check-a-one-shot). To upgrade, keep the original record, initialize a fresh one, transfer the design, complete `gameplay.behavior`, export the board and repeat both sessions.

### From 0.17.0

**Would you recognize the last game if we changed all the names?** The [originality check](plugins/jalaaapeno/skills/jalaaapeno/references/originality.md) starts each new game with three different directions. The agent removes the proper nouns and compares what sets events in motion, what the player changes and how it turns out.

- **Keep a genre without repeating its story.** For a narrative, compare the cause, reversal and outcome. For a sport, puzzle, sandbox or other game without a plot, compare the player's intent, how the options change and what follows.
- **Check across games.** The [seed helper](plugins/jalaaapeno/skills/jalaaapeno/scripts/seed.mjs) screens titles, named people and places, recurring motifs, themes, story or play sequences and move choices against the last 64 selected designs on this machine. Use private exclusions for older work. Spelling and term comparisons still need a human or agent to catch the same idea in different words.
- **Keep what belongs together.** Explicit sequels and targeted rerolls can keep requested names or story elements. The production board, asset prompts, playtest records and standalone handoff share the chosen direction. Existing games keep their identity.

[Try a draw](#try-a-seed) or [download the updated skill](jalaaapeno.zip). To upgrade an existing one-shot record, keep the original, fill the new `originality` section in a fresh plan, export the board and repeat the two play sessions.

### From 0.16.0

**Show the game coming together. Then let the player make a choice.** A full one-shot produces two narrated 9:16 films. Check the pictures on mute first, then give each voice a specific job.

- **The [creator film](plugins/jalaaapeno/skills/jalaaapeno/references/build-film.md) builds one scene in stages.** Show the finished moment and a real prompt fragment. Strip the scene back to its basic shapes. Add surface detail, shadows, lighting and effects in a matched view. Keep earlier improvements visible. Explain one change, then show what it does during real play.
- **The [commercial](plugins/jalaaapeno/skills/jalaaapeno/references/trailer.md) sells a decision in 30 seconds or less.** Voice the stakes. Keep the setup, input, result and reaction in one continuous player view. Let the impact land. Raise the stakes once, then speak the title or invitation.
- **[Try the interactive breakdown](plugins/jalaaapeno/skills/jalaaapeno/references/build.html)** or [compare your own clips](plugins/jalaaapeno/skills/jalaaapeno/references/compare.html). [Download the skill](jalaaapeno.zip), extract it and open `jalaaapeno/references/build.html` in your browser. The [editing study](plugins/jalaaapeno/skills/jalaaapeno/references/trailer-study.md) includes a timed commercial script, voice direction, film techniques and source notes.

~~~sh
S=plugins/jalaaapeno/skills/jalaaapeno
node "$S/scripts/one-shot.mjs" init proof.json
# Fill the creator brief, base view, layers, voice and sound cues.
node "$S/scripts/one-shot.mjs" storyboard proof.json
~~~

New CLI plans default to `--explainer=build`. Use `--explainer=mechanism` to explain a hidden rule or `--explainer=fixes` to compare real revisions. Use `--no-narration` only when the user requests no speech. The [delivery check](plugins/jalaaapeno/skills/jalaaapeno/references/one-shot.md#verify-a-build) validates the plan and media. Watch and listen to both exports to verify what the audience can see and hear.

### From 0.15.0

**Why can an invisible door still stop you?** Watch the character walk into the same doorway twice. Hiding the wood leaves a collision box in place. Using the key switches that box off.

[![Silent diagnostic preview. The red box blocks a character even when the door is hidden. Unlocking clears the path.](previews/collision.webp)](plugins/jalaaapeno/skills/jalaaapeno/references/explainer.md)

That ten-second insert uses the sample game’s movement solver and a staged actor. It demonstrates how to [make a visual explainer](plugins/jalaaapeno/skills/jalaaapeno/references/explainer.md). This optional mechanism demo starts with something you can see and gives you a chance to predict the replay.

- **Explain one trick.** Ask “How does this work?” Isolate one element, reveal its working parts and return to the opening frame to test the explanation.
- **Show a series of fixes.** Ask “Which prompts improved this?” Keep the same route and camera. Show each flaw, the precise change, then its effect on the same action. Use real prompt excerpts or clearly marked summaries.
- **Try it locally.** [Download the skill](jalaaapeno.zip), extract it and open `jalaaapeno/references/compare.html`. Line up two local clips, scrub the same moment and move the wipe. The [comparison viewer](plugins/jalaaapeno/skills/jalaaapeno/references/compare.html) works offline.

~~~sh
S=plugins/jalaaapeno/skills/jalaaapeno
node "$S/scripts/one-shot.mjs" init proof.json --explainer=mechanism
# Fill the explainer's question, replay setup, cues and comparison before recording
node "$S/scripts/one-shot.mjs" storyboard proof.json
~~~

For a series, use `--explainer=fixes` at initialization. The [planning guide](plugins/jalaaapeno/skills/jalaaapeno/references/explainer.md#plan-and-check-the-edit) explains how to transfer an existing film record. Game-only builds keep their existing checks. The separate [player commercial](plugins/jalaaapeno/skills/jalaaapeno/references/trailer.md) still ends by 30 seconds.

### From 0.14.0

**What should a player notice just before making a different move?** A taut line bends around a post. A ball leaves the fingertips. A loaded wheel throws spray until it lifts. Turn that observation into a game rule, a cue and a comparison the player can repeat.

[![Six original studies of contact, release, tension, flow, material wear and route visibility](plugins/jalaaapeno/skills/jalaaapeno/references/studies.webp)](plugins/jalaaapeno/skills/jalaaapeno/references/techniques.md)

- **Choose a move.** The [mechanics and polish guide](plugins/jalaaapeno/skills/jalaaapeno/references/techniques.md) connects 50 genre recipes and 64 systems with 72 techniques and 252 defined terms. Each technique includes a player decision, implementation rule, feedback, a reference to collect and a playtest. The [original studies](plugins/jalaaapeno/skills/jalaaapeno/references/techniques.md#six-visual-studies) show what to look for in a picture.
- **Try the offline guide.** [Download the skill](jalaaapeno.zip), extract the folder and open `jalaaapeno/references/techniques.html`. Pick an image or filter by recipe, system or term. Open a technique and select a prompt for your project.
- **Use it in a one-shot.** Initialization suggests techniques. Choose one that fits or define your own. Link the reference to a requirement on the board. Record what changed for the player in both the first playable and the packaged build. A prompt-only handoff includes the study and test. The same process works with a sequence of sounds, written choices or tabletop pieces.

```sh
S=plugins/jalaaapeno/skills/jalaaapeno
node "$S/scripts/techniques.mjs" --recipe=downhill
node "$S/scripts/techniques.mjs" --recipe=base-defense --modules=coop,command
node "$S/scripts/techniques.mjs" "input latency"
```

**Upgrading?** Keep the old record. [Initialize a fresh one](#plan-and-check-a-one-shot), transfer the plan, complete the [study](plugins/jalaaapeno/skills/jalaaapeno/references/techniques.md#worked-example), export the board and retest both builds. Existing project assets stay in place.

### From 0.13.0

**Can one routine solve the game?** Before building a whole lake, play one cove. Cast into the same pocket from two angles. One line clears the stump. The other wraps around it. Can you see why, steer free and decide whether the fish is still worth chasing?

[Gameplay checks](plugins/jalaaapeno/skills/jalaaapeno/references/gameplay.md) are mandatory for every one-shot, including game-only, hybrid and custom projects. A standalone prompt gives the next builder the plan, rejection criteria and tests.

1. **Plan the decisions.** Choose a comparable game or form of play. Name the actions the player controls, what the game automates, the state each essential action changes and the choice it affects next. Commit to an engine and renderer. Prove depth in immersive 3D and use the appropriate test for sprite stacks, mixed media, 2D, tabletop, text or sound.
2. **Test the first playable.** Predict what happens when a cue changes. Compare each fixed tactic with a player who responds. For creative play, show two intentions with different consequences. Stop, fix and replay a shallow encounter before expanding or cutting the trailer.
3. **Repeat on the package.** The checker links both play sessions to the plan and actual build files. It catches missing evidence, changed predictions, stale builds and dominant routines in the reported tests. Play the game to judge quality and verify the reports.

Use the new `fishing` and `golf` recipes or choose from [50 recipes and 64 systems](plugins/jalaaapeno/skills/jalaaapeno/references/modules.md). Add `tournament` wherever the field matters. The [genre examples](plugins/jalaaapeno/skills/jalaaapeno/references/genre-tests.md) cover sports, action, strategy, creative tools, branching stories and more.

**Upgrading an older project?** Start a [new record](#plan-and-check-a-one-shot) at a fresh path. Carry over verified evidence, fill the gameplay plan and run the two play sessions. Keep the original record. [Download the updated skill](jalaaapeno.zip).

### From 0.12.0

**Carve the same line twice.** The [snow guide](plugins/jalaaapeno/skills/jalaaapeno/references/snow.md) ties snow depth to the ground you see and touch. Wind shapes drifts, skis compress the surface and fresh snow fills the grooves. A second pass over packed snow throws less powder. The browser example also shows cool skylight, scattered light at the edges, crystal glints and a sun halo.

- **Try it.** From the repo root run `python -m http.server 8000 --bind 127.0.0.1 --directory plugins/jalaaapeno/skills/jalaaapeno/assets`, then open [the snow study](http://127.0.0.1:8000/snow.html). Drag to carve, switch on Wind to see spindrift, then use Refill for accelerated snowfall. Three.js loads from a CDN.
- **Use it in a game.** Ask for **SNOW**, or describe a winter scene. The workflow selects the relevant effects for the medium. [snowpack.js](plugins/jalaaapeno/skills/jalaaapeno/assets/snowpack.js) runs independently of Three.js. [snow.js](plugins/jalaaapeno/skills/jalaaapeno/assets/snow.js) renders one bounded patch and provides contact and weather controls.
- **Look up the techniques.** Open the Snow collection in the offline field guide. From the installed skill folder run `node scripts/graphics.mjs snow --limit 12` or `node scripts/graphics.mjs --plan snow --style realistic`.

### Two different trailers

**The player spot ends by 30 seconds.** Start on the moment someone would rewind. Cut from a wide shot to the smaller detail that decides the play. Let the real game take over for the payoff, then get the title and invitation on screen. The [edit guide](plugins/jalaaapeno/skills/jalaaapeno/references/trailer.md) targets 20–30 seconds and welcomes shorter spots.

**The narrated creator film builds the scene in front of the viewer.** Keep the same subject in view. Explain the prompt and the part jalAAApeno played while the mechanism changes. The [film guide](plugins/jalaaapeno/skills/jalaaapeno/references/launch-films.md) covers the voice, proof and invitation.

### From 0.11.0

**Watch one action go from a rough idea to a playable game.** A full one-shot now starts recording during development. Pick an action you can repeat, such as a pass across a court. Save it with simple shapes. Bring the art back one layer at a time, show how the rig follows the ball, then play out the possession and test the rule that decided it.

- **For builders**, preserve one repeatable action from the first rough version through delivery. Explain the cause of a visible change in that action.
- **For players**, the commercial shows a choice and its consequence. The current limit is 30 seconds, including the end card.
- **For the editor**, [save five production stages](plugins/jalaaapeno/skills/jalaaapeno/references/checkpoints.md) and connect the takes to the [two scripts](plugins/jalaaapeno/skills/jalaaapeno/references/launch-films.md). Use a labeled reconstruction when an earlier stage is gone and the project can support it.

For an existing paired delivery, initialize a record at a new path. Transfer the production board and verified game and test results, fill the new film cues and player-view ranges, and link the checkpoint archive. Game-only builds keep their existing checks.

### From 0.10.0

**Every one-shot starts with a [production board](plugins/jalaaapeno/skills/jalaaapeno/references/production-board.md).** Before building, the agent shows the key player decision at normal size, in detail and on the smallest intended output. It inventories the content and writes a standalone prompt for each distinct asset or cue. A racing game can specify a wheel, suspension travel and a braking marker. A card game can show legal moves and concealed information. An audio game can map the timing and direction of a warning. Pick only the areas the game uses and explain the rest.

The board is required for custom games, hybrids and game-only builds. Prompt-only handoffs carry the board and individual prompts inline. Builds generate original studies, reuse suitable supplied artwork or document a necessary fallback. They compare actual play against the targets, record corrections and retest. The checker rejects incomplete plans, missing or stale board exports and unverified assets. It cannot judge an image or prove a playtest happened.

For older projects, initialize a fresh record at a new path. Copy the new `board` section into the existing record, complete it from the project's actual design and run the export. Preserve prior observations and retest the relevant assets.

### From 0.9.0

**What changes when the player tries something different?** The new [gameplay QA guide](plugins/jalaaapeno/skills/jalaaapeno/references/depth.md) pairs two runs from the same starting point. Change one input or cue, predict both outcomes and compare what actually happens. If a rival ignores a warning, measure its choice of route before impact. Damage alone tells you little about its intelligence.

Select `environment`, `roles` and `replay` independently for reactive worlds, meaningful jobs and reviews of earlier actions. The [team arena example](plugins/jalaaapeno/skills/jalaaapeno/references/depth.md#arena-shooter-acceptance) uses all three for explosive cover, class kits and a skippable killcam, with separate checks for grenade placement and bot decisions.

Existing projects can generate a fresh record at a new path and transfer their verified observations. Complete the new `trials` section before running the checker.

### From 0.8.0

![Five looks of the drawn kit](previews/drawn.jpg)

- **One still camera.** From above or behind the shoulder. It stands well back and never turns by itself. Walls and roofs in the way are cut away.
- **Three touch buttons.** One corner, left or right hand. The [screen guide](plugins/jalaaapeno/skills/jalaaapeno/references/screen.md) has the numbers and the tests.
- **A quiet screen.** The player, the threat and the way come first.
- **The drawn kit.** A [second engine](plugins/jalaaapeno/skills/jalaaapeno/references/drawn.md) for comic, print, ink, pencil and paint looks, with small round planets, bullet time and comic strips. Its sample is in `drawn`.
- **Swarm.** [How to split one game](plugins/jalaaapeno/skills/jalaaapeno/references/swarm.md) between many agents.

### From 0.7.0

A one-shot includes the whole playable experience, a narrated game commercial and a separately narrated creator film by default. Tell the agent when you want a prototype, game only, a specific cut or just a handoff prompt.

- **Plan the whole game.** The [one-shot brief](plugins/jalaaapeno/skills/jalaaapeno/references/one-shot.md) asks what the player would immediately ask for after the first minute. The agent builds those essentials in the first pass and checks the result through normal controls.
- **Mix genres or invent one.** Start with [50 recipes and 64 reusable systems](plugins/jalaaapeno/skills/jalaaapeno/references/modules.md). Combine them, select only what fits or define your own. Each system includes a playtest. A hybrid also needs a test that shows how the systems affect one another.
- **Refine the whole experience.** Compare [visuals, motion, sound and response](plugins/jalaaapeno/skills/jalaaapeno/references/full-game.md#raise-the-quality-of-the-whole-game) in the busiest playable moment. Set the target from the game's own medium, including intentional simplicity or silence.
- **Tell two stories.** The [launch film guide](plugins/jalaaapeno/skills/jalaaapeno/references/launch-films.md) directs a player commercial and a creator explainer. Both default to narrated 9:16 video with separate scripts and shots.

### Plan and check a one-shot

Run from your game directory with Node 22.12+ and set `S` to the installed skill folder. For a new game, use the [draw](#try-a-seed) and initialize only once. The example combines mystery and sailing. Compare the time of arrival after a direct crossing and a sheltered detour. Can the player still solve the case if the witness has left?

```sh
node "$S/scripts/one-shot.mjs" list
node "$S/scripts/one-shot.mjs" init proof.json --draw=draw.json --recipe=mystery --modules=vehicles --lenses=curiosity
node "$S/scripts/behavior.mjs" --recipe=mystery --modules=vehicles
node "$S/scripts/techniques.mjs" --recipe=mystery --modules=vehicles
# Complete originality.review, gameplay including opening, study and behavior, named requirements, trial predictions and board before implementation.
node "$S/scripts/one-shot.mjs" board proof.json --prompts=art-prompts
# Fill the visual question, framing cues and comparisons. Check the paper edit before mixing.
node "$S/scripts/one-shot.mjs" storyboard proof.json
# Once you have recorded the rough crossing, save it before adding the art.
node "$S/scripts/checkpoint.mjs" add evidence blockout crossing.mp4 --source=live --technique="Time the two routes" --result="The detour misses the witness"
# Save the playable project as rough.zip and test through its normal controls.
node "$S/scripts/one-shot.mjs" session proof.json prototype rough.zip
# Record opening sequences, observed attempts, feedback loops and hypothesis results in prototype.play.json. Repair and retest before expanding.
node "$S/scripts/one-shot.mjs" playable proof.json
# Finish the game. Set build in proof.json to game.zip and test that exact package.
node "$S/scripts/one-shot.mjs" session proof.json final game.zip
# Complete final.play.json and proof.json. Archive assets, motion, gameplay and verification.
node "$S/scripts/checkpoint.mjs" check evidence
node "$S/scripts/one-shot.mjs" check proof.json
```

Use the [session instructions](plugins/jalaaapeno/skills/jalaaapeno/references/gameplay.md#3-keep-two-play-sessions) for the attempts, balanced comparison and receipt. The export writes `proof.board.md` beside the record. Omit `--prompts` to skip the extra folder of individual text files. Keep project references private. For a blank custom plan, omit the selection flags. The behavior plan still applies. To browse examples run `node "$S/scripts/behavior.mjs"` or filter with `--lens=curiosity`. Add `--game-only` at initialization for a game without films. The [delivery check](plugins/jalaaapeno/skills/jalaaapeno/references/one-shot.md#verify-a-build) reads test observations and uses FFmpeg and FFprobe to inspect the actual exports. It checks timing, framing, file duplication and audio coverage. Play the build and listen to the films to judge quality, speech and accuracy.

### Foundations from 0.6.0

- **One coherent game.** The [one-shot brief](plugins/jalaaapeno/skills/jalaaapeno/references/one-shot.md) tests a passive attempt, a mistake and a skilled variation on the same encounter. Every mode changes the next decision. Prompts carry these tests to the next builder.
- **Models that hold up in motion.** [Finish a playable scene](plugins/jalaaapeno/skills/jalaaapeno/references/art-direction.md) before expanding. Compare the best available assets, scale, expression, contact, lighting and material response against the target from the play camera and the closest shot.
- **Readable gameplay trailers.** [Direct a complete action](plugins/jalaaapeno/skills/jalaaapeno/references/trailer.md) before editing the spectacle. The browser example now matches a modeled lock and key, then follows ten uninterrupted seconds of player input. [Capture](plugins/jalaaapeno/skills/jalaaapeno/references/shorts.md) supports clean previews, synchronized kit effects, gameplay state checks and a supplied final mix.

## Included tools

- **Game Graphics Field Guide.** Search [522 terms in 23 topics](plugins/jalaaapeno/skills/jalaaapeno/references/graphics-catalog.md). Each entry includes a practical test and a reference. Use [GRAPHICS](plugins/jalaaapeno/skills/jalaaapeno/references/graphics.md) for recommendations that fit the art direction, hardware and frame budget.
- **Six rendering checks.** Run [VISUALS](plugins/jalaaapeno/skills/jalaaapeno/references/look.md#six-rendering-checks) on a playable route for 12-model instancing, PBR materials, sun shadows, dust particles, volumetric light and color grading. The bundled [browser test](plugins/jalaaapeno/skills/jalaaapeno/scripts/visuals.mjs) generates 12 unique shapes, places four copies of each and compares the same scene with each layer switched individually.
- **Game feel is included.** Play the core action, score nine checks, address the weakest three and replay. The [complete pass](plugins/jalaaapeno/skills/jalaaapeno/references/game-feel.md) includes 12 genres, TypeScript helpers, accessibility, realism and the blind photo comparison. No second skill install is required.
- **Original materials.** Work from orthographic views, fine detail, relief, wear and multi-view evidence. Use Gaussian splats as a spatial reference where available. Have the AI author new maps for the game. The [packer and loader](plugins/jalaaapeno/skills/jalaaapeno/references/materials.md) handle normal conventions, height, bump, occlusion, roughness and metalness. No personal texture library is included.
- **True sprite stacks.** [Build a rotating sprite](plugins/jalaaapeno/skills/jalaaapeno/references/sprite-stacking.md) from stacked slices or aligned views. The separate 3D looks are `snes`, `ps1`, `ps2`, `ps3`, `ps5` and `bodycam`.
- **Production tools.** Follow the optional [Asset Forge workflow](plugins/jalaaapeno/skills/jalaaapeno/references/production.md), export and reimport GLBs in Blender, then use the Unreal Editor importer or [native movement helpers](plugins/jalaaapeno/skills/jalaaapeno/references/engines.md) for Unreal, Unity, Godot and Roblox.
- **Controls and camera.** The sample has radial touch steering, cancellation and sustained-load resolution scaling. The [motion guide](plugins/jalaaapeno/skills/jalaaapeno/references/motion.md) covers launch momentum, framing opponents on phones, spatial sound, layered particles and replay checks.
- **Portrait trailers.** Gameplay and making-of captures support [timed captions and review guides](plugins/jalaaapeno/skills/jalaaapeno/references/shorts.md). Keep the lower 35% clear of added text. The renderer also reserves room around the top and the right-side buttons.

## Install

For Claude Code, add the marketplace and install the plugin.

```sh
claude plugin marketplace add jalapenoseed/jalAAApeno
claude plugin install jalaaapeno@jalapenoseed-jalaaapeno
```

For the Claude app, download [jalaaapeno.zip](jalaaapeno.zip) and upload it where you manage skills. The archive uses the same [SKILL.md](plugins/jalaaapeno/skills/jalaaapeno/SKILL.md), scripts and references as the plugin.

## Try a seed

Run from the repo root with Node.js. The first command gives three different creative starting points, even with no prior history. The agent writes [three compatible choices](plugins/jalaaapeno/skills/jalaaapeno/references/originality.md#make-a-private-choices-file) in a private working directory before the second command. The final command starts a build with the selected design. Add your chosen recipe or modules to that command.

```sh
S=plugins/jalaaapeno/skills/jalaaapeno
node "$S/scripts/seed.mjs" --explore
node "$S/scripts/seed.mjs" --game ideas.json > draw.json
node "$S/scripts/one-shot.mjs" init proof.json --draw=draw.json
```

Complete `originality.review` before [exporting the board](#plan-and-check-a-one-shot). For a handoff prompt, include the selected direction inline and skip initialization.

Full draws store fingerprints in `~/.jalaaapeno/games.json`. A new machine starts empty. Use `--history=path` for a private file you control, `--no-history` for a stateless draw or `--seed=N` to replay without reading or changing stored history. Keep the choices, draw, history and review private. Older move-only studies and replays still use `seed.mjs` without `--game` and their separate `recent.json` history.

## Find a technique

Open `jalaaapeno/references/graphics.html` in a browser after extracting the ZIP. Search by term, abbreviation or symptom. Use **+** to collect a shortlist, then build an editable prompt or export a CSV. The guide works offline. Follow the source links when you want to read more.

From a checkout, the Node.js lookup runs without installing dependencies.

```sh
S=plugins/jalaaapeno/skills/jalaaapeno
node "$S/scripts/graphics.mjs" VSM
node "$S/scripts/graphics.mjs" --topic Materials roughness
node "$S/scripts/graphics.mjs" --plan particles --style realistic --device mobile --fps 60 --p95 21
```

The last example uses a 21 ms 95th-percentile frame time and a 60 FPS target. With only 16.67 ms available per frame, the guide starts with profiling and a lower-cost trial. Supply measurements from your own game or omit the timing flags. The selector offers starting points for 19 common problems. It leaves hardware detection and profiling to the project.

## Try it

- “Design a sound toy I can play with one switch. Test how it responds when I leave a gap and how it lets me thin out a busy pattern. Prompt only.”
- “Review the feedback loops in this game. Show when a player can run away with a lead, how another player could recover and how to test your change.”

- “One shot a comic-book game on tiny planets, seen from above. Swarm it.”
- “GRAPHICS. My pixel game's camera jitters on phones. Pick two techniques, a fallback and a test I can repeat.”
- “GRAPHICS. What are the two meanings of VSM and which one is my renderer using?”
- “One shot me a game about a lighthouse keeper who steals ships.”
- “Write a one-shot prompt for a storm rescue game with a 30-second gameplay trailer. Prompt only.”
- “TRAILER. Show the rescue from the player camera, the wave hitting the deck and the captain’s reaction. Leave the second flare unanswered.”
- “CRITIC TRAILER. Which shots repeat, where does the emotion land and what would you reshoot?”
- “MEGACOOK the ski jump. Keep my speed off the lip and show the same landing before and after.”
- “Run VISUALS from the hangar to the runway. Show the six comparisons, count models and instances separately, and report draw calls and frame times.”
- “Build a little courier van from pixel slices. Let me swap the roof rack and rotate it.”
- “HYPERREALISM on the wet harbor wall. Make a modular corner and an end piece. Show what changes when it dries.”
- “Make a repo demo. Show why this trick works, change one thing and replay the same move.”

See the [game commands](plugins/jalaaapeno/skills/jalaaapeno/references/commands.md) for PREP, SWARM, BOSS, LOOP, CRITIC and the individual art, gameplay and performance checks.

## Play the browser sample

[![Two examples from the included kits](previews/jalaaapeno-trailer.gif)](previews/jalaaapeno-trailer.mp4)

[Watch the earlier 32-second showcase with sound](previews/jalaaapeno-trailer.mp4). Run the current [capture example](tests/README.md#game-and-capture) to see the revised route.

The included browser game features a flooded valley, two interiors, modular characters, combat, loot, dialogue, a quest and saves.

```sh
cd plugins/jalaaapeno/skills/jalaaapeno/assets
npx serve
```

Open the printed address. For the rotating coupe demonstration, open `/stack.html` on the same server. [Watch the four-second demo](previews/sprite-stack.mp4) or drag the car and use **Separate layers** to inspect the slices.

Use WASD to move, F to attack, Space to jump, C to dodge, E to interact and F2 for creator tools. On touchscreens, drag to walk or look and tap to strike. The web sample imports Three.js from a CDN. For local testing, install Three.js r170 and Playwright Core as described in [the test guide](tests/README.md).

![Dialogue, interior, combat and bodycam](previews/game.jpg)

![Sample shots with the new caption placement](previews/shorts.jpg)

[Original sample trailer with sound](previews/trailer.mp4) · [Original making-of frames](previews/making-of.jpg). These archived previews predate the updated Shorts layout.

## Scope and validation

The browser adventure is ready to run. The native targets include starter code and integration instructions. They still require their engines, projects, scene setup and platform tests. Asset Forge and Blender are optional external tools. Material packing uses Python with NumPy and Pillow. The AI or an artist creates the input maps. The packer converts and checks them. A generated volume needs inspection for hidden cavities and alignment. The Blender fixture exercises a small rig. Test each production character and clip in the target game. Real GPU and phone performance are unmeasured.

To rebuild the offline viewers and upload, run `python3 tools/package.py` from the repository root. Use `python3 tools/package.py --check` to verify both viewers and the ZIP against their sources. The allowlist includes one original reference sheet with a checked digest. Private inputs, test files and preview media stay outside the ZIP.

## License

[MIT](LICENSE). Use it, change it and ship games with it. Keep the notice with copies of the skill. See the [credits and notices](CREDITS.md).
