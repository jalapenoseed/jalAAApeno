---
name: jalaaapeno
description: Build, review and polish games with jalAAApeno. Use for new game interviews, reference images, random game seeds, rerolls, one-shot game prompts and builds, existing prototypes, game-feel passes, JalapeñoScript game commands, POLISH, REALISM, HYPERREALISM, sprite stacking, Asset Forge, Blender, rigged GLB, browser and native engine work, and cinematic gameplay trailers, demo reels, 9:16 Shorts or making-of films. Unify mixed references around one decision, compare tactics and hero assets in motion, then cut a clear gameplay story with a signature effect, reaction and open question. Use VISUALS for 12-model instancing, reference-driven PBR materials, sun shadows, dust particles, volumetric light and color grading. Use GRAPHICS to search 512 technical terms or choose techniques by style, hardware and frame budget.
---

# jalAAApeno

**First reply for a new game.** Use [Start a game](references/start.md) before planning. Invite optional reference images and ask up to five questions together about the player and world, main action, goal and obstacle, audiovisual direction, and platform and delivery. Wait for the reply. Skip the interview for a complete brief, a request to proceed immediately, “surprise me” or prompt-only work. Keep answers and image traits fixed, run `scripts/seed.mjs` on compatible options for the open decisions, and carry the selected rule and seed into design, build and capture. Skip onboarding for existing games, reviews and repo work.

Start from the player's main action. Follow the requested scope and platform. Preserve existing projects, identities, save data, art direction and controls. On a review, return evidence and fixes in priority order. On a build, implement and verify them. A new game defaults to one connected place with a memorable verb, a beginning and an end. Let the strongest interaction determine scope when length is open.

**One shot, including bare ideas and prompts.** After intake use the [one-shot brief](references/one-shot.md) and [art direction](references/art-direction.md). Name what the player does, why, and how the world changes. Give each reference a specific job. Keep one connected objective across modes. Before expanding, prove a skilled choice beats an obvious tactic, and compare a finished encounter against its visual target in motion. For a handoff, put those decisions, failure tests and repairs directly into the prompt. For a film, show the same decision and result clearly with all added words and sound removed first.

## Choose a route

Use these bundled guides directly. The game-feel pass and game commands work without another skill, an account or an external repository. Load only what applies.

| Task | Read and use |
|---|---|
| GRAPHICS, a term or a visual problem | [Choosing techniques](references/graphics.md) and only the relevant rows of [the field guide](references/graphics-catalog.md). Search offline with `node <skill>/scripts/graphics.mjs "term"`. For definitions or planning, answer directly without editing the project. |
| Every game build or feel pass | `references/game-feel.md` for all nine checks, the 3D visual pass, genre baselines, accessibility, TypeScript helpers and the full realism tests. Run once as part of the build. |
| VISUALS or a rendering request | [Six rendering checks](references/game-feel.md#visual-pass) and, for the browser kit, [controls and test scene](references/look.md#six-rendering-checks). Keep changes within the requested scene or effect. |
| Movement, action, camera, audio or performance | `references/motion.md` for transitions, touch curves, contact, framing, replay and memory tests. |
| MEGACOOK, PREP, SWARM, LOOP, BOSS, SKIN, GLOW, WIGGLE, NITRO or other JalapeñoScript | `references/commands.md` for dependencies, exclusion words and acceptance tests. |
| One-shot prompt, handoff or full game from an idea | Use the [one-shot brief](references/one-shot.md) before production. For a prompt, return a filled standalone handoff. For a build, implement and test it. |
| New game, story, characters or props | `references/design.md` for the GDD, modular sheets and animation slots. |
| Every new 3D material, modular set or whole object | `references/materials.md`, then `scripts/pbr.py` and `assets/pbr.js` for map packing and loading. |
| Asset Forge, Blender, skeletons, GLB or Unreal imports | `references/production.md` and `scripts/blender_export.py` for production and round-trip checks. |
| Native game | `references/engines.md` and the target folder in `engines/`. Use the engine's own project, controller and build tools. |
| Sprite stacking, rotating pixel sprites or layered pixel art | `references/sprite-stacking.md` and `assets/sprite-stack.js`. Use actual slices. |
| Browser 3D, graphics or console looks | `references/kit.md` for the runtime, `references/look.md` for the rendering order, styles and budgets. |
| Gameplay trailer, demo cut, TRAILER or trailer review | Use [trailer direction](references/trailer.md) for the story, effects, acting, edit, sound and timecoded review. |
| Capture, making-of or vertical short | Use [capture and framing](references/shorts.md) for timing, captions, protected margins and final checks. |

## Start

1. Identify the correct project, branch, build, platform, main verb and requested outcome. Resolve ambiguity only when it changes the work. When unspecified, start with a phone-friendly browser build. Choose a look for the subject and device. The `ps5` renderer preset says nothing about mesh, acting or material quality. For an existing game first run its current build and record one repeatable route. Work in its architecture. Never copy the sample over it.
2. Check tools with `node <skill>/scripts/doctor.mjs` in the game directory. Check the session separately for reference search, image and model generation, audio, version control and engine access. State only gaps that matter and what they prevent. Use available fallbacks. Keep secrets out of the game. Get approval before spending money, uploading private assets, publishing or destructive operations unless already authorized.
3. For a fresh browser game use only the parts of `assets/` that fit the agreed interaction. For a compatible adventure you can copy its contents to a new game directory. Start with `npm init -y` and `npm i three@0.170.0 playwright-core`. The sample is Low Water. Replace its world, metadata, names, art, tuning and shot plans. Strip unrelated mechanics. Treat `person()` and the stock props as blockout assets. Use `kit.js` for rendering, bodies, surfaces and sound, `play.js` for movement and combat, `game.js` for quests, conversation, UI and saves. Keep the `window.__game` capture hooks when reusing the checks. For standalone canvas capture use the `window.__shorts` adapter in the film guide. A different game genre can use an independent game layer.
4. For pixel stacks, start with the interactive `assets/stack.html` turntable and its standalone film adapter and replace the demonstration coupe. Four aligned silhouettes can seed a volume. Refine the slices and draw articulated parts together. The `snes` option in the 3D renderer is only a screen treatment. Use a real pixel canvas when the player asks for pixel art.
5. For Unreal, Godot, Unity or Roblox, implement directly in the requested engine. Start with the matching native movement adapter where applicable. Connect input, collision, animations, camera, materials, UI, save and restart in a real scene. If the editor is missing, prepare portable source, assets and a test plan. Identify any browser demonstration separately.

## Build in playable steps

1. Write a short `GDD.md` for a new game. Choose a role, decision, visible stakes, persistent consequence, ending, visual language and sound. List explicit requirements and cut optional features that distract from the main decision. For builds with a trailer, plan a repeatable action, a signature effect, a visible reaction and a later unanswered question here. Share a clear design choice or visual early.
2. **Research before generating.** Build a multi-view reference set and follow details into narrower searches. Include orthographic and exploded views, close-ups, surface relief, material channels, scale, wear and lighting. Use depth or Gaussian splats where useful. Reconcile conflicting views against a measured blockout. Tell the available AI to make original project geometry and maps from these observations. Generate tighter references for unresolved joints and surfaces. Keep source and rights notes outside the runtime.
3. **Keep libraries private.** Never collect a creator's texture library into the skill, a default game or a repository. Include only freshly authored project outputs and explicitly cleared game assets. Keep raw reference images, scans, splats and private paths out. If external references are unavailable, flag estimated details and use original generated studies or the kit's 16 procedural surfaces. Never label an estimate as a scan.
4. Block out one encounter in real units. Teach the choice through the layout. In the normal camera, replay the same setup with no input, a naive tactic and a deliberate variation. Compare the outcome and recovery. For creative play, test two different intentions. If the player cannot affect or read the result, revise the rule, warning or feedback and retry. Save the inputs. Show real gameplay here.
5. Finish that scene using [art direction](references/art-direction.md). Put the best feasible model, rig, materials and animation on the subject the player watches most. Compare the approach, contact and recovery with reference targets from the play camera and closest planned framing. Repair weak silhouettes, eyes, hands, weight, lighting and environment before extending the route. For a trailer, test the effect, reaction and uninterrupted play in a rough take now.
6. Build the rest around new uses of the same rule. Give each step a visible destination, completion condition and hint as needed. For adventures align waypoints with traversable doors, use stable IDs and test returning after a key is consumed. For physical games log the last supported step, launch, free motion, collision and recovery. Complete the requested ending and restart.
7. Run the integrated feel and art passes below. Drive footsteps, swings, impacts, surface changes and camera cues from shared events. Give quiet actions room. Test danger transitions, separate levels, mute and reduced motion.
8. Build a studio card, title over the world, settings, pause, loading, help, creator and ending as the scope calls for. For a story game, keep the opening short, skippable and visually clear. Check touch reach, safe areas, left-handed controls, keyboard focus and resume. Verify the complete loop again before capture.

## Run the integrated passes

For new builds, visual polish and performance work, use [the selection guide](references/graphics.md) when choosing techniques. Start with a specific scene or symptom. Match the art direction, active renderer, target hardware and measured frame budget. Choose one to three compatible options, give a cheaper fallback and define a repeatable check. If timing is unknown, keep the first trial small and label estimates. When over budget, profile and reduce cost first. Use the choices within the requested pass. Keep the catalog and viewer outside the game runtime.

Read the game-feel guide. Play the first minute as a new player and repeat the core verb about ten times. Score teaching, input forgiveness, impact, warnings, in-world information, fair luck, eye guidance, restraint and adaptive help. Fix the three weakest applicable items, then replay the same inputs. Keep feedback responsive during hitstop. For reviews, report the scores without edits.

For 3D builds and polish, include the six rendering checks under eye guidance. **VISUALS** runs them on their own. Implement each applicable step on the chosen route, keeping controls, physics and audio intact. Test instancing with 12 distinct source models, PBR materials, sun shadows, dust particles, volumetric light and the color grade. Compare the same camera path with one change at a time. Report distinct models, placements, draw calls, frame times and any skipped or unverified checks. Keep original material creation and the private library rules in force.

Browser tuning lives in `TUNE` in `play.js`. Start with 100 ms of coyote time, a 130 ms jump buffer and 400–600 ms of attack warning when the genre fits. Test a 14 px thumb nudge, a hard reversal and cancellation on focus loss. Compare landing speed on either side of a seam. Keep threat and goal visible together in portrait. Use a single contact event for pose, sound, spray and optional haptics. Reset hint timers on meaningful progress. Distinguish quick wrong-way cues from the longer 20, 45 and 90 second quest hints.

For **POLISH** and **GLOWUP**, preserve the chosen medium. For **REALISM**, compare a matched replay through scale, surfaces, lighting, motion, sound and frame cost. For **HYPERREALISM**, match real references and run the guide's one-render/four-photo test with an independent viewer when available. Mark the blind test pending without one. Keep reversible comparisons at noon, dusk and overcast light. Respect a request for visuals, physics or audio only.

## Prove it

Run from the game directory. Substitute the installed skill path for `<skill>`. These examples target the browser adventure. Use the project's own scene and win conditions for other routes.

```sh
node <skill>/scripts/check.mjs index.html shots '[["start",0.3],["later",1]]' 1280x720
node <skill>/scripts/check.mjs index.html phone '[["start",0.3]]' 390x844 phone
node <skill>/scripts/playthrough.mjs index.html 500
```

Require zero script errors and a completed objective. Inspect the focal asset, contact, transitions, hardest corner and ending where applicable. Repeat after repairs. Reload a save after a one-use interaction, then win, retry and restart. For native targets build and play the target scene. For sprite stacks test eight angles, a full turn and an equipment swap. Report device and build with any timing measurement. A software-rendered phone viewport checks layout and behavior. Real phone speed, thermal load and touch feel require hardware.

## Film and hand over

For a complete game, make a 9:16 gameplay trailer and a separate making-of unless the user narrows the deliverables. Follow [trailer direction](references/trailer.md) for every gameplay cut. Open on a hook. Show one player decision through payoff uncut at normal speed in the actual gameplay camera. Let an effect change the scene and an actor's expression or behavior change in response. Give that reaction space in the mix. Escalate to a different choice and cut before its answer. End on the title and a verified next step when available.

When using the browser sample, rewrite `films.js` for this game. Follow [capture and sound notes](references/shorts.md). Mark actual player takes with `gameplay: true` and verify the payoff against live game state. Use the text-free review cut to expose missing context. Let a fresh viewer identify the goal, move, result and strongest image before hearing the pitch. If the answer is just mood or genre, restage and recut. Distinguish self-review from an independent viewing. Use real production steps for the making-of. Check each final export at viewing size with sound and muted. In the trailer review, record times for the payoff, effect, reaction and unresolved setup. Fix missing beats within scope and recheck.

**For portrait cuts, keep the bottom 35% clear of all added text.** Keep 15% free above, 8% on the left and 20% on the right. Set captions near the upper fifth, with six words or fewer. Put the title near 45% height. Preview both cuts with guides, then check a clean export at phone size. Reframe or split words if they cover action. Never move a caption down into the username area.

```sh
node <skill>/scripts/film.mjs index.html hype guide 540x960 30 --stills --guides
node <skill>/scripts/film.mjs index.html hype review.mp4 540x960 30 --clean
node <skill>/scripts/film.mjs index.html hype hype.mp4 1080x1920 30 --release --mix=trailer-mix.wav
node <skill>/scripts/film.mjs index.html making guide-making 540x960 30 --stills --guides
node <skill>/scripts/film.mjs index.html making making.mp4 1080x1920 30 --release --mix=making-mix.wav
```

Deliver the requested build, controls, design, films and source credits. For browser games serve the runtime files with any generated JSON, maps, GLBs and audio. `node <skill>/scripts/bundle.mjs index.html game.html` inlines local JS. Three.js still loads from a CDN and separately fetched assets still need hosting or explicit embedding. Check the handed-off package in a clean directory. Report what works, three useful tuning controls, observed flaws and untested platforms. Keep characters, names and logos original. Record provenance in the game's `CREDITS.md`. Preserve `references/NOTICE.txt` for reused MIT materials.
