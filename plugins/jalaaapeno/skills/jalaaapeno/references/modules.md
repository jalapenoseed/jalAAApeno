# Choose systems for any game

Start with the [player promise](full-game.md). A **module** groups related player actions with a test. A **recipe** selects common modules for an experience. Both are planning aids. Implement the controls, content and consequences in the actual game.

## Choose a starting point

Substitute the installed skill directory for `<skill>`. List the current choices from [the catalog](../scripts/modules.mjs), then run **one** initialization command in the game directory. Use a fresh path for each plan.

```sh
node <skill>/scripts/one-shot.mjs list
```

| Choose by fit | Example command |
|---|---|
| Grow crops, restore habitats and build trust with neighbors | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=farm --modules=relationships,ecology` |
| Combine two complete experiences, such as learning through rhythm | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=educational,rhythm` |
| Select only the needed systems for a physics mystery with no films requested | `node <skill>/scripts/one-shot.mjs init proof.json --modules=physics,deduction,story --game-only` |
| Start a custom game with no catalog assumptions | `node <skill>/scripts/one-shot.mjs init proof.json` |

Use a recipe only when its full set fits. To omit unrelated defaults, list just the desired IDs with `--modules`. For a quiet habitat study, `--modules=ecology,exploration` leaves out farming, prices and crafting. Preserve every explicit requirement, including those missing from the catalog. Honor exclusions even when a familiar genre usually includes a feature.

Every plan includes a [production board](production-board.md). Build the inventory from the actual interactions and content, even with a blank recipe or a hybrid. Link each player-facing element to its asset or cue ID in the design. Export the targets with `node <skill>/scripts/one-shot.mjs board proof.json` before implementation. Use an inline board and prompts for a prompt-only request.

## Turn the plan into play

1. Check `recipes` and `add` against the brief. The first array contains recipe IDs, the second lists additional module IDs. Inspect each `modules[id]` entry. Make its `systems` and `test` concrete for this game. Identify what changes for the player when a choice succeeds, fails or is interrupted.
2. In the top-level `requirements` object, replace `[name the mechanic]` with a named original or user-specific mechanic. Add one entry per distinct promise with `test` and `observed` fields. Use these entries to cover **any unlisted game**, even if no module fits. Write the test now and fill observations only after play.
3. Give each system depth by varying a meaningful condition. In a rhythm lesson, teach a timing pattern, vary the cues and try it in an unfamiliar phrase. Check whether the player can apply what they learned. More levels with identical timing add little evidence.
4. Prove the connection in `play.integration`. For the farm example, restore a wetland, observe pollinators returning, then check how harvest and a neighbor's offer change. Replay from the same morning without restoration. For a single interaction, trace input through state change to the perceptible result.
5. Plan [matched trials](depth.md#record-matched-trials) before playing. Select `environment` for world reactions, `roles` for distinct jobs or kits and `replay` for reviewing a past action. These modules work independently in any genre. The `arena-fps` recipe combines them with its own [class and combat checks](depth.md#arena-shooter-acceptance).

**Custom example.** In a wordless toy where holding one key bends a reflection, name the requirement `reflection memory`. Test a short hold, a long hold and release. Observe which ripples persist and whether the surface settles smoothly. Leave out scores, enemies and unlocks unless the brief calls for them.

## Define content depth for this game

Use `play.breadth` to show how the experience develops beyond its first interaction. In a single-room story that might be the same room seen through three characters' eyes. In a toy it might be the range of sounds a player can shape with one gesture. Give the player something else to try, discover or express.

For every countable promise, add `minimum` and `items` to its entry under `requirements`. Set the minimum at planning time. Start the list empty and add each item once it works. This example shows a filled entry for an imagined mystery.

```json
{
  "cases": {
    "minimum": 3,
    "items": ["The stolen key", "The silent bell", "The missing keeper"],
    "test": "Solve each case in a different order of discovery.",
    "observed": "The key used sound, the bell used tide marks and the keeper required combining both. All three accepted clues out of order."
  }
}
```

The checker counts distinct names. Test the differences yourself. A color swap cannot satisfy a promise of mechanically different routes. For freeform games, document the range of expression without imposing a number. Keep missing or failed essentials in the top-level `unresolved` array until fixed and retested.

## Verify the record

Record the tested build. Compare actual play with the board, fill each asset observation and complete the review. Re-export after target changes. Fill each module's `observed` with the actual result and where to reproduce it. For any `inventory` minimum, list distinct playable items in the corresponding array. For `online`, record the verified `connection` using the [network test](full-game.md). Complete the remaining play checks and any [film evidence](launch-films.md).

```sh
node <skill>/scripts/one-shot.mjs check proof.json
```

The checker can flag missing evidence. Play the packaged build and inspect each export yourself. Repair failures, rerun the same tests and describe any remaining gaps honestly.
