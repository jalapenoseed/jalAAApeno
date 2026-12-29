# Test what the player can change

Use this with [module selection](modules.md) before coding, at first playable and on the packaged build. Choose checks that fit the [game's promise](full-game.md). A tiny game can pass through one expressive interaction. A long feature list can still leave the player doing the same thing every time.

## Compare two attempts

1. **Ask what the player will try.** Follow the most inviting object, tool or choice in the opening minute. What happens if I touch it, use it another way or come back later? Include the expected response, interruption and aftermath in the design.
2. **Predict a difference.** Save a starting state, seed and camera. Write down one change to make, the cue the player should notice and how it should alter their next action. If the same tactic should always work, identify what else the player can discover or express.
3. **Play both ways.** Use normal controls. Hold other conditions steady, including difficulty. Record inputs, observed state changes and a time or location to inspect. For chance or autonomous behavior repeat across several seeds. Check whether the pattern survives.
4. **Try to break the connection.** Interrupt, reverse, miss or exhaust the action. Repeat at a boundary and in a busy scene. Verify the right consequence happens once, recovery works and the next attempt starts in the intended state.
5. **Review from the player's seat.** Without debug overlays, can someone tell what happened, why and what they might do differently? Test with the relevant accessibility settings. If the difference exists only in a log, repair the cue. If the choice still plays identically, repair the rule or content. Rerun both attempts.

Record the comparison with the relevant module or custom requirement. Keep failed essentials in `unresolved`. Save matched takes for the verification beat in the [making-of](launch-films.md). Follow the same action from the earlier blockout and motion studies. Label controlled test variants honestly. A test that injects the final object or state can isolate a rule. Also exercise the real input that creates it. Dropping a live grenade at an enemy's feet tests damage. It tells you nothing about whether a player can throw it there.

## Record matched trials

The [delivery record](one-shot.md#verify-a-build) includes `trials.signature` for every game. Before the board, predict the two `signature` states for repeating the original input under a changed condition and adapting to that condition, in that order. Test them at [first playable and delivery](gameplay.md). Make `signature.actual` match the final session exactly. Keep `connection` for multiple modules or multiple essential requirements. Show how changing one system changes the next choice in another. Other trials follow the selected systems. Name additional trials for risks unique to the game. Use a fresh record when upgrading an older project and carry verified observations forward.

1. Before testing, choose the changing condition and predict the two outcomes in order. For `different`, choose a decision or effect that should change. For `same`, choose something that must stay fixed, such as what a witness knows when a hidden clue moves. Keep predefined criteria intact.
2. Compare **the behavior you intended to influence**. For example, replay a bot's approach with and without a visible incoming hazard. Compare its path choice before impact. The resulting health difference alone cannot prove it saw danger. For noisy measurements choose meaningful categories or thresholds in advance.
3. Record two `actual` values in the same order and units as `expected`. Use numbers, booleans or short state names. Use `reproduce` for the build, seed, controls and evidence location, and `impact` for why the player cares. The checker compares these observations with the predictions. Inspect the play yourself and retest after repairs.

An illustrative trial in a transport game might read as follows.

```json
{
  "question": "Does closing the footbridge change a passenger's route?",
  "relation": "different",
  "expected": ["walk", "shuttle"],
  "actual": ["walk", "shuttle"],
  "reproduce": "Morning save, passenger 3 at the east stop. Advance one turn with the bridge open, reload and close it first.",
  "impact": "The passenger boards the last shuttle and takes its final seat."
}
```

## Look for shallow interactions

| Question | Comparison to run |
|---|---|
| Does the world answer the player? | In a garden, open and close a sluice from the same morning save. Follow the water to different beds and check the next bloom. Make fixed scenery visually distinct from working controls. |
| Do roles change decisions? | In a rescue game, run the same storm as a pilot and a medic. Show who can reach a stranded passenger and who can stabilize one. Swap roles mid-mission and check handoffs. |
| Can the player feel the tool? | In a pottery toy, pull a wet rim slowly, then quickly. Compare resistance, deformation, sound and release. Undo a tear. Verify a gentle pull can rescue the same shape. |
| Can another character know that? | In a mystery, share a rumor privately, then in earshot of a witness. Ask the witness later. Trace their response to an actual source of knowledge. |
| Can the player explain the outcome? | In a deckbuilder, reverse two effects. Inspect the order, cost and resulting hand. Review the turn twice without spending resources again. |
| Does one system change another? | In a railway sim, delay a train by one minute. Follow a passenger through a missed connection, a changed route and the arrival board. Restart on time and compare. |

## Arena shooter acceptance

For a full team arena shooter with classes and destructible vehicles, run these checks alongside the [match and network tests](full-game.md#example-defaults-for-a-competitive-arcade-fps). Adapt the objects to the actual map. Preserve deliberate restrictions in the brief.

- **Reactive cover.** Parked cars can explode. Give intact cover, damaged bodywork, imminent danger and the spent wreck distinct looks and sounds. Damage one car until it warns. Stay close, then repeat and escape behind solid cover. Verify one blast, appropriate damage, attribution, changed cover and a safe wreck. Check nearby cars, two simultaneous hits, late join and round reset.
- **Class identity.** Give each class a distinct primary, a pistol and a knife. Define its team job, useful range, drawback and equipment. Compare guarding a long lane with crossing a cramped room. Empty the primary, draw the pistol, use the knife in reach and miss outside reach. Verify swap timing, interrupted reloads, ammunition, animations, sounds and respawn inventory. Restrict access to the chosen kit.
- **Grenades.** Test a short toss and a long throw. Match hand release to projectile launch. Check the arc, surface-dependent bounce and sound, fuse, directional danger warning, visible effect and recovery. Compare open ground, solid cover and an escape after the warning. Test self-risk, falloff, tactical effects on bots and humans, and one charge spent per throw. A player should be able to predict the second bounce better after the first try.
- **Bot decisions.** Give bots limited senses, reaction time, imperfect aim and memory of last contact. Break sight, move silently and watch them search. Block a favorite lane, threaten cover and drop a contested objective. Look for distinct teammates flanking, protecting, retreating and claiming the objective. Compare difficulties with the same visibility rules. Inspect decisions as well as scores.
- **Killcam.** Keep a bounded history of poses, weapons, projectiles, moving cover and authoritative damage events. Replay the lead-up from the responsible player's view, label the replay and offer immediate skip. Compare a direct hit, a delayed grenade and a car explosion against the recorded cause and time. When history is incomplete, give a truthful recap. Verify replay never changes live state, repeats rewards, leaks live positions or delays the scheduled respawn.
