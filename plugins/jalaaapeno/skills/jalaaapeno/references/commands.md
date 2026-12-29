# JalapeñoScript for games

Treat these as ordinary requests, including case changes, misspellings and synonyms. Preserve explicit scope. A request to critique produces a report. “86” or “NO” excludes what follows. A bare idea starts the [image invitation and five questions](start.md). For an existing game, preserve its style, data formats and player progress. Commands never authorize a purchase, disclosure or publication on their own.

## Plan, run and check

- **START / NEW GAME** — use [Start a game](start.md) once. Keep the answers and reference traits fixed. **SURPRISE ME** skips questions. **REROLL** changes open choices with a fresh seed. **REPLAY SEED** restores the saved options and seed. Keep game progress separate.
- **ONE SHOT / ONESHOT** — follow the [one-shot brief](one-shot.md). For a handoff, write the filled prompt and stop. Connect references through one playable decision. Compare tactics and finish the [focal assets](art-direction.md) in the same encounter before expanding. Rehearse the trailer there unless films are excluded.
- **TRAILER** — use [trailer direction](trailer.md) and the [capture guide](shorts.md). Cut one complete action first. Verify the goal and outcome without added copy or audio. Build spectacle, a reaction and a new question from that action. For **CRITIC TRAILER**, give timecoded findings and specific recuts or missing takes without editing.
- **PREP** — identify the main action and write a test the player can see. For multiple changes, give each a short ticket in the project's existing tracker or `TICKETS.md`. Include owner, files, dependencies and evidence of success. **TICKETS** shows status. **LEFTOVERS** resumes against the current files and unresolved tests.
- **ZERG n / SWARM n** — split into independent tasks and run the ready ones in parallel where possible. Assign one writer per file. Agree on the same player goal, state change, visual target, exclusions and interfaces first. Combine the work and replay it together. Without parallel workers, do the same tasks in dependency order.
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
| SKIN | Generate original project materials. Inspect seams, scale, relief and transitions in three lighting setups. |
| GLOW | Find player, threat and objective in a grayscale frame, then in the darkest playable shot. |
| WIGGLE | Replay start, contact, interruption and finish. Inspect loops for jumps, clipping and slipping feet. |
| BANGER | Compare attack and landing on two surfaces. Check loop seams, clipping, separate levels and mute. |
| FACE | Check phone, wide display, text scaling, focus, thumb reach and readable contrast. Aim for 4.5 to 1 on body text. |
| JUICE | Time the first visible response to each press. Aim under 100 ms. Test small stick nudges separately. |
| NITRO | Measure cold load, frame-time median, 95th percentile and worst sustained section on the target. Start with a 16.7 ms budget at 60 Hz. |
| PARTY | Run two clients. Drop one during an action and reconnect. Verify authoritative state and ownership. |
| BOUNCER | Test server-side permission checks with authorized test accounts, preserve save isolation and inspect the client bundle for secrets. |

## Combine passes

**POLISH** applies the relevant feel, surface, motion, lighting, performance and online checks to existing features. **GLOWUP** focuses on art, surface, light, animation and interface. Named areas narrow either pass. **CUTSCENE** combines story, art, motion and sound. **REALISM** and **HYPERREALISM** use the full game-feel guide. Test noon, dusk and overcast light. Disable each expensive effect separately on a matched replay and keep the ones whose contribution is visible. For a stylized game, preserve the medium, including pixel size and palette.

Example — `SLOWCOOK SKIN WIGGLE BOSS "the boot lands on the step with one wet impact" LOOP 3`. Generate a wet stone material from observations. Log the first supporting contact. Replay from front and side with sound and muted. Compare foot placement, splash origin, sound count and recovery. Report the evidence.

Adapted from [JalapeñoScript](https://github.com/jalapenoseed/jalapenoscript). The game commands here work offline.
