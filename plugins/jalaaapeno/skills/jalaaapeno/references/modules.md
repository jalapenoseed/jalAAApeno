# Choose systems for any game

Start with the [player promise](full-game.md). A **module** groups related player actions with a test. A **recipe** selects common modules for an experience. Both are planning aids. Implement the controls, content and consequences in the actual game.

[Behavioral game design](behavior.md) applies to every selection and to a blank plan. Use `node <skill>/scripts/behavior.mjs --recipe=farm,rhythm --modules=coop` to find examples across systems. Select only relevant hypotheses or invent one. The paired loops and playtests belong to `gameplay.behavior` even when `modules` is empty.

## Choose a starting point

The [mechanics guide](techniques.md) has an interaction benchmark for every recipe and techniques for all systems. Ask for only what fits. After initialization inspect the suggested IDs with `node <skill>/scripts/techniques.mjs --recipe=ID`. For hybrids, pass the same comma-separated recipes and extra modules you used to initialize the record. For original work, use a term search or choose a custom study.

| Play | Additional recipe IDs | What to follow beyond the first input |
|---|---|---|
| Flight and movement | `flight-sim`, `downhill`, `grappling`, `time-trial` | Airspeed, surface grip, tension and checkpoint time through recovery |
| Sports and physical play | `team-sport`, `baseball`, `pinball`, `marble-run` | A change of possession, signed contact error, moving contact and the resting position |
| Combat and command | `beat-em-up`, `base-defense`, `swarm-tactics`, `escort` | A counter, a breach, broken formation or exposed objective and the responding action |
| Social and logistical play | `social-rpg`, `card-table`, `time-management`, `delivery` | Stored trust, turn ownership, queue pressure and the reserve for the next job |
| Construction puzzles | `precision-puzzle` | Effect of a small placement change on the chain of downstream states |

The systems `flight`, `terrain`, `tether`, `possession`, `waves`, `recovery`, `perception` and `service` each add their own matched trial. Use `--modules` for individual systems. Add `coop` and the appropriate local or online systems separately when the brief calls for friends to participate.

Substitute the installed skill directory for `<skill>`. List the current choices from [the catalog](../scripts/modules.mjs), then run **one** initialization command in the game directory. Use a fresh path for each plan.

```sh
node <skill>/scripts/one-shot.mjs list
```

| Choose by fit | Example command |
|---|---|
| Fish from shore with casts, lure control, fish behavior and line management | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=fishing` |
| Compete from a steerable boat against simulated anglers | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=fishing --modules=vehicles,sport,tournament,opponents` |
| Play a solo round against par | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=golf` |
| Play a golf tournament against a simulated field | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=golf --modules=tournament,opponents` |
| Grow crops, restore habitats and build trust with neighbors | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=farm --modules=relationships,ecology` |
| Combine two complete experiences, such as learning through rhythm | `node <skill>/scripts/one-shot.mjs init proof.json --recipe=educational,rhythm` |
| Select only the needed systems for a physics mystery with no films requested | `node <skill>/scripts/one-shot.mjs init proof.json --modules=physics,deduction,story --game-only` |
| Start a custom game with no catalog assumptions | `node <skill>/scripts/one-shot.mjs init proof.json` |

Use a recipe only when its full set fits. To omit unrelated defaults, list just the desired IDs with `--modules`. For a quiet habitat study, `--modules=ecology,exploration` leaves out farming, prices and crafting. Preserve every explicit requirement, including those missing from the catalog. Honor exclusions even when a familiar genre usually includes a feature.

Every plan includes [gameplay checks](gameplay.md) and a [production board](production-board.md). Fill `gameplay`, `requirements`, the signature prediction and any connection question before exporting the board, even with a blank recipe or a hybrid. Build the inventory from the actual interactions and content. Link each player-facing element to its asset or cue ID in the design. Export the targets with `node <skill>/scripts/one-shot.mjs board proof.json` before implementation. For a prompt-only request include the plan, tests, board and prompts inline and leave observations for the builder.

## Choose the action behind the sport

Use `sport` for attempts, boundaries, scoring and recovery. Include the systems that define the specific sport as well. For an unlisted sport, write the equivalent action, changing conditions and next-play tests in `requirements` and `trials`. See [examples across genres](genre-tests.md).

- **Fishing** combines `casting`, `retrieve`, `fish` and `landing`. A cast puts the lure in water the player can work. The fish responds to the lure's path and can leave. The line can still wrap around cover during a run. Compare two approaches to one spot and replay a fixed reeling rhythm against different fish runs. Keep a bank game on foot. Add `vehicles` for boat control and test how drift, approach angle or noise affects the same pocket.
- **Golf** combines `sport`, `stroke`, `lie` and `putting`. Let a miss determine the surface, line and recovery facing the player. Check whether just following a suggested power value solves different lies. For a putting-only arcade game, select `--modules=sport,putting` and vary the slope or surface response.
- **Competition** adds `tournament` when play changes a field of results. Choose `opponents` for decision-making rivals or the appropriate multiplayer modules for human entrants. A solo par or time target needs neither. Give each entrant a way to post a result under the same rules, including a missed attempt or penalty. Test a lead change, the tie rule and a reset. For a bass event, track legal keepers, replacement of the lightest fish at the bag limit and a final weigh-in. For golf, carry every stroke and penalty to the scorecard.

These modules can stand alone in other genres. A wildlife photography game can use `fish` with a camera approach as its presentation cue. A puzzle league can add `tournament` to score solutions. Adapt each test to the actual controls and retain the consequence the player can observe.

## Turn the plan into play

1. Check `recipes` and `add` against the brief. The first array contains recipe IDs, the second lists additional module IDs. Inspect each `modules[id]` entry. Make its `systems` and `test` concrete for this game. Identify what changes for the player when a choice succeeds, fails or is interrupted.
2. In the top-level `requirements` object, replace `[name the mechanic]` with a named mechanic. Add one entry per essential, even if no module fits. Describe the player's `input`, the `state` that changes, the `next` decision it affects and the `test` to run. Write these four strings at planning time. Fill `observed` only after play.
3. Give each system depth by varying a meaningful condition. In a rhythm lesson, teach a timing pattern, vary the cues and try it in an unfamiliar phrase. Check whether the player can apply what they learned. More levels with identical timing add little evidence.
4. Prove the connection in `play.integration`. For the farm example, restore a wetland, observe pollinators returning, then check how harvest and a neighbor's offer change. Replay from the same morning without restoration. For a single interaction, trace input through state change to the perceptible result.
5. Plan [matched trials](depth.md#record-matched-trials) before playing. For the final `signature` trial, predict the states after repeating and adapting to a changed condition, in that order. Also run the trials generated by each selected module. Select `environment` for world reactions, `roles` for distinct jobs or kits and `replay` for reviewing a past action. These modules work independently in any genre. The `arena-fps` recipe combines them with its own [class and combat checks](depth.md#arena-shooter-acceptance).

**Custom example.** In a wordless toy where holding one key bends a reflection, name the requirement `reflection memory`. Test a short hold, a long hold and release. Observe which ripples persist and whether the surface settles smoothly. Leave out scores, enemies and unlocks unless the brief calls for them.

## Define content depth for this game

Use `play.breadth` to show how the experience develops beyond its first interaction. In a single-room story that might be the same room seen through three characters' eyes. In a toy it might be the range of sounds a player can shape with one gesture. Give the player something else to try, discover or express.

For every countable promise, add `minimum` and `items` to its entry under `requirements`. Set the minimum at planning time. Start the list empty and add each item once it works. This example shows a filled entry for an imagined mystery.

```json
{
  "cases": {
    "input": "Choose a lead and examine its evidence before questioning a witness.",
    "state": "The case file gains a clue and unlocks a new question.",
    "next": "Confront the witness with the clue or verify the alibi first.",
    "minimum": 3,
    "items": ["case-timing", "case-access", "case-cross-check"],
    "test": "Solve each case in a different order of discovery.",
    "observed": "The first case required ordering events, the second ruled out suspects by access and the third combined both deductions. All three accepted clues out of order."
  }
}
```

The checker counts distinct names. Test the differences yourself. A color swap cannot satisfy a promise of mechanically different routes. For freeform games, document the range of expression without imposing a number. Keep missing or failed essentials in the top-level `unresolved` array until fixed and retested.

## Verify the record

Run the [prototype and final checks](gameplay.md). Set `build` to the actual package path relative to the record, such as `dist/game.zip`. Compare actual play with the board, fill each asset observation and complete the review. Re-export after target changes. Fill each module's `observed` with the actual result and where to reproduce it. For any `inventory` minimum, list distinct playable items in the corresponding array. For `online`, record the verified `connection` using the [network test](full-game.md). Complete the remaining play checks and any [film evidence](launch-films.md).

```sh
node <skill>/scripts/one-shot.mjs check proof.json
```

The checker can flag missing evidence. Play the packaged build and inspect each export yourself. Repair failures, rerun the same tests and describe any remaining gaps honestly.
