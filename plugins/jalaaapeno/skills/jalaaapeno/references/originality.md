# Give each game its own identity

Run this once after [intake](start.md) for every new design, including surprise requests, hybrids, game-only builds and standalone prompts. The lead does the draw. Keep any requested genre, mechanics, setting, cast and continuity. For work on an existing game preserve the design unless asked to change it. A complete brief skips questions. It still needs this check for anything you invent.

## Before naming anything

1. Separate the user's requirements from your defaults. Use past projects in the available context only to recognize repeats. Identify distinctive names, sounds, silhouettes, themes and causal patterns to avoid. Keep this comparison private. Examples in the kit, templates, tests and films demonstrate techniques. Leave their fiction behind.
2. Run `node "$S/scripts/seed.mjs" --explore` with `S` set to the installed skill folder. This deals three different starting observations, design questions and title forms. It saves nothing. Use each to find a concrete detail within the brief. Replace incompatible suggestions. A detail should change something the player can decide, perceive or express.
3. Write three **complete** directions independently. On an open brief, change the player's relationship to the world, the pressure or opportunity, and what the player changes. If the genre is fixed, keep the fundamentals and vary the situations or expressive possibilities. For a hybrid, vary how the systems affect each other. Every option must be worth building.
4. Strip out all names, scenery and genre labels. Compare motives, cause and effect, the turning point and what remains different at the end. For open play compare the player's intention, response and lasting change. If two descriptions still tell the same story or produce the same experience, rebuild the open part. A different coat of paint, synonym, translation or reordered reveal cannot fix this. Compare against known prior work too.
5. Name each design last. Derive a vocabulary from its activity, setting, materials or social rules. Vary title construction, rhythm and sound across choices. Check spoken names, recurring roots, prefixes, suffixes, initials, aliases and title formulas. Include named teams, places, events, factions, tools and rivals. Skip invented lore and proper names when they add nothing.

## Make a private choices file

Write `ideas.json` outside the release. Use an object with a `choices` array of at least three rows. Each row has these fields. Use consistent short descriptions for the same underlying ideas, even when the prose in the game differs.

| Field | What to write |
|---|---|
| `title` | The displayed game title. |
| `names` | Array of distinctive proper names, once each. Include bare names separately from honorifics or longer titles. Use `[]` for unnamed play. |
| `theme` | The specific tension or experience. A genre or art style alone says too little. |
| `motif` | The recurring physical, visual, textual, tactile or audible detail that makes this game recognizable. |
| `kind` | `story` for authored narrative or `play` for a match, simulation, puzzle, instrument, sandbox or other non-narrative experience. Choose the best fit. |
| `arc` | Array of three short, name-free phrases. For story use initiating cause, consequential choice or reversal, and changed outcome. For play use an intention, a change in the available action, and a response or trace. A loop can return to its start. No forced ending or score. |
| `move`, `tradeoff`, `result` | Three separate strings for the action, meaningful choice and perceptible consequence. These can describe expressive alternatives. |

Optional keys beside `choices` let the brief control reuse.

- `fixed` lists only facts the user requires across all choices. Allowed values are `title`, `theme`, `motif`, `arc` (includes `kind`) and `mechanic` (move and tradeoff). Keep their values identical. A familiar genre alone does not lock its theme or story.
- `keepNames` lists the exact returning names required in every row. For either kind of exception write a concrete `reason`. A sequel can retain its cast while changing its premise and outcome. For a targeted reroll keep everything outside the requested change.
- `avoid` is an array of exclusions from the brief or known past work. Each entry supplies any of `title`, `names`, `theme`, `motif` or a full three-beat `arc`. These apply even without saved history. Leave deliberately retained facts out of exclusions. Never put a user's project list in this skill.

## Select and carry the result

Run these commands in private working storage. Use a fresh path for each draw.

```sh
node "$S/scripts/seed.mjs" --game ideas.json > draw.json
# For builds, add the recipe, modules and delivery options for the selected game.
node "$S/scripts/one-shot.mjs" init proof.json --draw=draw.json
```

Fix any repeats within the batch before drawing. The helper skips rows that overlap exclusions or local history. If all are blocked, use the reported fields to develop new directions. Keep the user's constraints and history intact. Keep the chosen row together through production. Save the ordered input, selected row, seed and streams privately. For prompt-only work include the selected direction, seed, constraints and test for unwanted reuse inline. Omit discarded choices and history.

The build command fills `originality` and `board.title`. Complete `originality.review` with a short explanation of what makes the experience different after removing the names, or which continuity the user requested. Keep previous project details out. The board and each prompt carry the chosen theme, motif, names and arc. Check new names introduced during production against the same exclusions. Review the game title, dialogue, locations, UI, metadata, audio, end cards and promotional copy before delivery. If the direction changes, update the record, re-export the board and retest.

**Existing or fully specified work.** Skip the draw. Initialize without `--draw`. Fill `originality` with `source` set to `existing` or `specified`, the six identity fields (`title` through `arc`) and `review`. Use `manual` only when a helper was unavailable. For a pre-0.17 record, keep the old evidence, transfer the plan into a fresh record, complete the new fields and repeat both sessions.

## What the helper can see

- Matching ignores case, common separators and accents. It checks titles and names across roles, including added numbers, ranks and subtitles. It compares theme and motif terms, the move and tradeoff together, and matching beats in two of three positions or a reshuffle of the same three. It cannot judge all paraphrases, borrowed visual designs or story meaning. The comparison before the draw is essential.
- The last 64 selected games leave local fingerprints in `~/.jalaaapeno/games.json`. No raw names, phrases, images or prompts go there. Treat even hashes as private. Use `--history=path` for a shared private history across projects or `--no-history` to skip persistent reads and writes. Keep the file out of releases and source control. A new installation has no knowledge of earlier games unless given history or exclusions.
- For replay, use the same ordered input and `--seed=N`. This bypasses stored history without changing it. To reroll, omit `--seed` and exclude the old direction when history is unavailable. If Node is unavailable, compare the three directions manually, select a compatible one and note the limitation. If a draw was requested and cannot be run, mark it pending. Never claim a history check that did not run.
