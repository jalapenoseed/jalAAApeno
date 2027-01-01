# JalapeñoScript for games

Treat these as ordinary requests, including case changes, misspellings and synonyms. Preserve explicit scope. A request to critique produces a report. “86” or “NO” excludes what follows. A bare idea starts the [image invitation and five questions](start.md). For an existing game, preserve its style, data formats and player progress. Commands never authorize a purchase, disclosure or publication on their own.

## Plan, run and check

- **BEHAVIOR / FEEDBACK LOOPS / MOTIVATION** — use [behavioral game design](behavior.md). Follow one choice through the reinforcing and balancing responses and test what the player can do next. For a review, name the missing link and a matched test. Preserve the separate `LOOP n` repair command.
- **MECHANICS / GENRES / VOCAB** — use the [reference guide](techniques.md). Search by term, recipe or system. For a lookup, explain the move, state variable, feedback, reference view and test. For a build, connect the selected technique to the board and both play sessions.

- **QA / DEPTH** - use [matched trials](depth.md) on the actual build. Identify the most obvious thing a player expects to work. Test both the normal input and an alternate, then compare the player's next choice. For a review give the failure, repro and proposed fix. For a build repair it and rerun both trials.

- **SPLASH / TITLE SCREEN / OPENING** — use the [opening sequence](opening.md). Transition through the logo, title screen and each relevant choice in game order. Introduce the game in a cutscene after confirmation, then enable play. Verify a clean launch.
- **START / NEW GAME** — use [Start a game](start.md) once. Keep the answers and reference traits fixed. **SURPRISE ME** skips questions. Use the [originality check](originality.md) for new designs. **REROLL** changes open choices with a fresh seed and preserves requested continuity. **REPLAY SEED** restores the saved options and seed. Keep game progress separate.
- **BOARD / PRODUCTION BOARD** — make the [master board and individual prompts](production-board.md) for the actual medium. Use the approved design, named assets, dependency order and shared scale. For board-only requests stop at the requested design output.
- **ONE SHOT / ONESHOT** - run the [one-shot brief](one-shot.md) as a full MEGACOOK by default. Choose the [systems](modules.md) needed for [the entire game](full-game.md) in the first pass. Apply the [opening sequence](opening.md), [gameplay checks](gameplay.md) and [behavioral game design](behavior.md) to every genre. Set the benchmark, engine, controls, connected requirements and predictions before the production board. Pass `playable` on the first encounter before expansion and `check` on the actual package. Game-only builds follow the same process. Finish the [focal assets](art-direction.md), then complete and test through the intended ending, replay or creative result. For prompt only, include the board, standalone prompts, decisions and tests inline and stop.
- **FILMS** — deliver [two narrated 9:16 films](launch-films.md) by default. [Save the evidence](checkpoints.md) during development. Make the commercial and creator film from different takes. Use `--no-narration` only on explicit request. Keep the synchronized game sounds. Preserve user choices including game only, custom formats or no promotion.
- **REPO DEMO / MAKING OF / BUILD FILM / RENDER BREAKDOWN** — follow the [build film](build-film.md). Show a finished moment and a real prompt excerpt. Return to bare shapes. Keep one replay and add at least three visible changes, preserving earlier work as each layer appears. Explain how one change affects the player. Label reconstructions and end on live play.
- **VISUAL EXPLAINER / HOW IT WORKS** — use the [focused comparison](explainer.md) for a hidden mechanism or successive fixes. Isolate one cause, predict the outcome and check the replay. Use the [build film](build-film.md) for a broader workflow demo. For a standalone request deliver only the requested cut. For **CRITIC** report where the viewer loses the connection and how to repair it.
- **TRAILER** — for a standalone request make only the requested cut. A player-facing game demo defaults to the player commercial, with a 30-second cap. Use [trailer direction](trailer.md) and the [capture guide](shorts.md). Verify the goal, decision and payoff without added copy or audio before mixing narration. Preserve one uninterrupted input through its consequence. Use a short line to set the stakes and read the closing title or invitation. Cut repeated shots that teach nothing new. For **CRITIC TRAILER**, give timecoded findings and specific recuts or missing takes without editing.
- **PREP** — identify the main action and write a test the player can see. For multiple changes, give each a short ticket in the project's existing tracker or `TICKETS.md`. Include owner, files, dependencies and evidence of success. **TICKETS** shows status. **LEFTOVERS** resumes against the current files and unresolved tests.
- **ZERG n / SWARM n** — split into independent tasks and run the ready ones in parallel where possible. Assign one writer per file. Agree on the same player goal, state change, visual target, exclusions and interfaces first. Combine the work and replay it together. Without parallel workers, do the same tasks in dependency order. For a whole game split between agents, follow [the swarm guide](swarm.md).
- **BOSS “condition” / LOOP n** — reproduce the failure first, make a change, run the same test again. Default to three attempts when asked to loop. Stop on success. Identify any remaining failure and its evidence when the limit is reached.
- **REITERATE / CRITIC** — replay and address the three weakest moments, then seek an independent check of those moments, a restart and one unexpected action. **SLOWCOOK** combines PREP, LOOP, REITERATE and CRITIC.
- **COOK / MEGACOOK** — finish a playable build. Compare a routine attempt with a skilled one on the same route. Fix a dominant mindless tactic or unreadable consequence before adding scope. **BLITZ / SIMMER / DRIVETHRU** favor the smallest playable result. **SPICE 0–10** sets how far to push creative choices. **FULLCOURSE** plans, parallelizes, checks all applicable rows and performs independent review. **PARTY** always includes **BOUNCER**.

## Choose checks

| Word | Evidence to collect |
|---|---|
| GRAPHICS | Search the [field guide](graphics-catalog.md) by name, ID or symptom. For recommendations, [choose techniques](graphics.md) that fit the project's style, hardware and frame budget. Give a cheaper option and a check in motion. A lookup or review leaves the game unchanged. |
| LORE | Trace cast, motivation and ending against world state and every dialogue branch. |
| GUTS | Win, lose, retry, then save and reload after consuming a unique item. Verify doors, collision and progression. |
| DRIP | Compare silhouettes at the smallest in-game size, including a worn variant. |
| VISUALS | Run the [six rendering checks](game-feel.md#visual-pass). Compare 12-model instancing, PBR materials, sun shadows, dust particles, volumetric light and color grading on the same route. Keep controls, physics and audio unchanged. |
| SNOW | Follow [Snow and ice](snow.md). Test a fresh crossing, a repeat over packed snow, persistence in still air and refill with weather. Check the applicable lighting and airborne effects in motion. |
| SKIN | Generate original project materials. Inspect seams, scale, relief and transitions in three lighting setups. |
| GLOW | Find player, threat and objective in a grayscale frame, then in the darkest playable shot. |
| WIGGLE | Replay start, contact, interruption and finish. Inspect loops for jumps, clipping and slipping feet. |
| BANGER | Compare attack and landing on two surfaces. Check loop seams, clipping, separate levels and mute. |
| FACE | Check phone, wide display, text scaling, focus, thumb reach and readable contrast. Aim for 4.5 to 1 on body text. |
| JUICE | Time the first visible response to each press. Aim under 100 ms. Test small stick nudges separately. |
| NITRO | Measure cold load, frame-time median, 95th percentile and worst sustained section on the target. Start with a 16.7 ms budget at 60 Hz. |
| PARTY | Run two independent clients through the server. Contest one objective, disconnect, rejoin, finish and rematch. Verify the server awards each point once and clients agree on ownership. Distinguish loopback, LAN, internet tests and public availability. |
| BOUNCER | Test server-side permission checks with authorized test accounts, preserve save isolation and inspect the client bundle for secrets. |

## Combine passes

**POLISH** applies the relevant feel, surface, motion, lighting, performance and online checks to existing features. **GLOWUP** focuses on art, surface, light, animation and interface. Named areas narrow either pass. **CUTSCENE** combines story, art, motion and sound. **REALISM** and **HYPERREALISM** use the full game-feel guide. Test noon, dusk and overcast light. Disable each expensive effect separately on a matched replay and keep the ones whose contribution is visible. For a stylized game, preserve the medium, including pixel size and palette.

Example — `SLOWCOOK SKIN WIGGLE BOSS "the boot lands on the step with one wet impact" LOOP 3`. Generate a wet stone material from observations. Log the first supporting contact. Replay from front and side with sound and muted. Compare foot placement, splash origin, sound count and recovery. Report the evidence.

Adapted from [JalapeñoScript](https://github.com/jalapenoseed/jalapenoscript). The game commands here work offline.
