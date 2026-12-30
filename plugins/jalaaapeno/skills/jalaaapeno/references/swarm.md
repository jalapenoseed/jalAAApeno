# Swarm: many hands on one game

Use it only when the user asks for a swarm, a team or agents, and the session can start them. It costs a lot more, so say so in a line. For a small game, one pair of hands is faster and holds together better.

For a [build film](build-film.md) or [focused comparison](explainer.md), agree on one replay, camera and test before dividing work. The lead saves the first blockout. For the build film, keep the previous changes active while recording each new material, light or effect. Each contributor returns a clean take and a view that reveals how their work operates. Hand the lead the technique, observable change and capture source. Have one editor [archive the takes](checkpoints.md) and match them to the final footage.

## The order that works

1. **The lead builds the floor first, alone.** Pick the kit and write the GDD. For every one-shot, agree on the [gameplay checks](gameplay.md) and [behavior plan](behavior.md), then prepare one shared [production board](production-board.md) before implementation. For nonvisual games share the cue, flow and timing board. Get one rough page playing with placeholder art, sound and screens behind the *final* method names. Test it through normal controls and run `playable` before expanding the work. Keep the prototype and its receipt.
2. **Write `CONTRACT.md`.** Record file ownership, shared methods, budget, how to run the game and the applicable camera, control and HUD decisions from `screen.md`. For new games the lead alone runs the [originality check](originality.md), records the draw and shares the chosen direction. Keep the history private.
3. **Assign only the roles the game needs.** Start them together with separate files.

| Who | Owns |
|---|---|
| Cast | hero, foes, props, townsfolk |
| Sound | effects and tunes |
| Screens | HUD, comic, menus, style |
| Story | title scene, opening, ending, the two films |
| One for each place | its level file, its route, its own proof |

4. **While they work**, the lead reviews pictures, fixes the floor, and does not touch their files.
5. **Put it together alone.** One pair of eyes over the whole thing: same loudness, same sentence case, same button places. Then take away a third of what is on screen.
6. **Prove it twice:** each place with the bot, then the whole game from title to ending in one run. Have one owner follow both feedback loops across system boundaries. Repeat the gameplay and behavior checks on the final package.

The lead records board revisions in `CONTRACT.md` and sends changes to every affected owner. Compare the integrated scene or playback against the same board at play speed. Fix mismatched scale, cue timing or state changes in the owning files and rerun the shared route.

## What every brief needs

- What to read first, and the only files it may write.
- The selected title, names, theme, story or form of play and exclusions. Route new names and premise changes through the lead. Never reroll independently.
- The shared style, named asset or cue IDs, one filled prompt per assigned job, adjacent parts to match and the moment to capture for comparison. Return evidence under those IDs.
- The place in one picture, what the player does there minute by minute, and what is taught without words.
- "Playable first with plain shapes and the bot passing. Then art. Then polish."
- "Look, list the three worst things, fix, look again. At least twice, at 390x844 and 844x390."
- "No camera moves, no counters, no extra buttons. The path stays empty."
- A budget in triangles and draw calls.
- "Do not run git. Report in under 150 words: what exists, what is weak."

## What goes wrong

- **A shared browser.** Two agents taking pictures at once is the limit on a small machine. `tools/shot.mjs` has a lock. Keep it.
- **Shared files.** Allow only tiny exact fixes in the lead's files, each with a line in `NOTES.md`.
- **Fresh bots.** Start a new bot for each page. One that remembers the last page gets stuck.
- **A quiet disagreement:** a bubble in capitals here and not there, two sounds for one thing. Only the lead sees these.
- **Everybody's best idea at once.** Ten good effects make one bad screen. Cutting is the lead's real job.
