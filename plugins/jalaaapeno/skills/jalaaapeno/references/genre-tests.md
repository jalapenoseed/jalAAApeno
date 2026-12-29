# Turn a genre promise into a playtest

Use these examples with the [mandatory gameplay checks](gameplay.md). Combine rows or write a new one. Choose by what the player expects to **do**. A tournament simulator and a one-button casting toy can share a fish model and need entirely different tests.

Pick a comparable commercial game, a player-supplied reference or an established form of play. For each benchmark, name the standard, the action the player controls in this game and the consequence that demonstrates it. For example, if the standard is recovering from a difficult golf lie, let the golfer open the club face to loft the ball over a bunker lip. Check where it lands and which shot comes next. Avoid claiming features you have not verified. Keep the game's own assets, content and identity original.

Make each system essential to that promise a [requirement](modules.md). Set the expected result before play. Save a common start, try the obvious input, change one condition and retry the same input. Then use a cue available to the player to change the approach. Follow the result through the **next decision**. Record the [matched trials](depth.md) at first playable and repeat them in the delivered build.

Use [genre comparisons](techniques.md) for additional starting points. Describe the relevant behavior without carrying any game name, art or private reference into reusable instructions.

## Two sports examples

### Bass tournament

- **Benchmark.** Read water, position the boat, present a lure, react to a fish and decide whether to stay or move before weigh-in. Connect cover, depth, fish behavior, retrieve, line contact, time, catch limits and standings. If the brief promises competing anglers, give them actions that change the competition.
- **First cove.** Approach a pocket from open water. Cast beside a stump and swim the lure past a fish. Change the approach angle. Repeat the landing point and cadence. The line now crosses wood. Show the contact and let the player back off, steer around the obstruction or reposition. Follow the time cost into the next choice of spot.
- **Try to break it.** Aim at the marker and repeat one reel rhythm without reading the fish. Try changing only retrieve depth when fish suspend lower. Watch for follows, refusals and strikes before counting catches. A fixed weight bonus for hitting the marker cannot demonstrate lure presentation. A fish that bites on every clear cast cannot demonstrate selective feeding.

### Golf

- **Benchmark.** Choose a club, line and shot shape, execute contact and play the resulting lie. Connect wind, carry, surface response, hazards, legal drops, putting and scoring. Preserve any requested swing assist.
- **First hole.** Hold club, lie, wind and swing speed constant. Compare centered and off-center contact. Follow the ball into the bunker and play out. Repeat the original approach in a crosswind, then compensate using the wind cue. Compare the next lie and putt or recovery angle.
- **Try to break it.** Follow the caddie's suggested power on every stroke. Never adjust aim or club. If the helper makes every promised strategy decision, move a meaningful choice back to the player. Keep an intentional assist available and test that mode separately.

## Mix and match

Each row is an example of one concrete promise. Select the systems that make your brief work. An omitted feature from an unrelated genre needs no substitute.

| Player promise | Systems that must interact | Try, change context, adapt and continue |
|---|---|---|
| Create a scoring chance in team sports | Defender position, passing lanes, possession, clock, scoring | Pass inside. Bring help defense into the lane and repeat. Read the rotation, pass out and take the open shot. Check who controls the rebound. |
| Carry speed through a racing corner | Steering, grip, braking, track boundaries, timing | Brake at a dry marker. Wet the apex and repeat. Use tire feedback to brake earlier. Compare exit speed and the next split, including penalties. |
| Survive a close action encounter | Reach, attack tell, commitment, collision, recovery | Dodge the first swing. Delay the second enemy's strike. Repeating the dodge exposes recovery. Read the wind-up, change direction and check whether a counter fits. |
| Supply a frontier in a strategy game | Logistics, route costs, reserves, production time | Supply by rail. Close the bridge. Read the depot forecast and divert trucks. Compare the next production turn and fuel left for expansion. |
| Solve a spatial puzzle | Legal moves, blocking, win condition, undo | Push toward the goal. Shift a wall so the same push traps a crate. Undo, approach from the side and check the exit stays reachable. |
| Plan a tabletop turn | Legal targets, hidden information, costs, effect order, turn handoff | Play the highest card. Add a visible shield. Resolve the same play, then remove the shield first. Compare resources and legal responses on the opponent's turn. Keep hidden cards private. |
| Shape a branching story | Information, character memory, conversation choices, consequences | Ask for a name in private. Repeat within earshot of a rival. Notice the witness's hesitation and arrange a later meeting. Check who knows the name in the next scene. |
| Sculpt freely in a sandbox | Continuous input, material response, retained edits, undo | Pull a wide rim and a narrow neck from the same clay. Change moisture and repeat. Adjust pressure using the changing contour. Check which shapes each result can support next. |
| Navigate by sound | Directional cues, occlusion, movement, collision, accessible alternatives | Follow a direct beacon. Close a door. Hear the muffled cue, turn toward the open passage and reach the next beacon. Repeat with the requested mono, haptic or text mode. |
| Master one arcade button | Press timing, anticipation, contact, reset | Tap to clear one gap. Change the approach speed. Read the takeoff cue, retime the tap and check the next landing. For a fixed-rhythm brief, compare early, accurate and late timing against the intended beat. |
| Combine sailing and investigation | Wind, route choice, harbor clock, witness schedule, evidence | Sail directly to the witness. Change wind and try again. A missed interview opens a search for a receipt. Tack earlier and verify arrival changes the available lead. |

For an unfamiliar form, finish this sentence in the player's language. **I can ___ because I noticed ___. When ___ changes, I can instead ___, which lets me ___ next.** For a linear or expressive experience, compare two intentions, interpretations or ways of performing. Do not invent a failure, opponent or score to fill the blanks.

## Match the medium to the test

- **Spatial simulation.** A browser fishing sim might use [Three.js](kit.md) for the lake, boat and trees. Share world coordinates between the boat, line, fish and underwater obstacles. Approach the same stump from two sides and check sight lines, contact and audio. A painted horizon can stay distant.
- **Sprite stacks.** For a rotating pixel racer, use [stacked slices](sprite-stacking.md) for the car and an independent track model for grip and collision. Check the same wheel against the curb at different headings.
- **Mixed media.** A painted diorama can combine a depth mask, animated sprites, simulated objects and positional sound. Move behind a wall. Verify sight, sound and reach change according to the wall's properties.
- **Flat or nonvisual play.** A card layout, parser, audio mixer or physical board can carry the whole experience. Verify the rules, available information and resulting choices through the intended medium.

## When to stop and repair

If a routine succeeds across conditions that should demand different decisions, identify what the game decided for the player. Repair the missing consequence or cue and replay. Raising a target score or shortening a timer alone does not restore that choice. For varied encounters, reserve fresh seeds or layouts for the retest. Report scripted results separately from human play. Keep assists, input methods and difficulty fixed within each comparison.
