# Build the whole game in one pass

Use this after [intake](start.md) for any full game or [one-shot handoff](one-shot.md), including unfamiliar genres and hybrids. Treat the first working interaction as a checkpoint. For a prompt, write the production board, individual prompts, chosen systems and tests into the handoff. For a build, design, implement, play, repair and deliver in this run.

## Set scope before coding

Apply [the gameplay checks](gameplay.md) in every genre. Name a benchmark for the player's experience, justify the engine and simulation, and define a shortcut or omission that would break the promise. Plan the test before choosing assets. Test the first working encounter before multiplying content. Recheck it in the final build.

1. **State the promise.** What should the player be able to experience, accomplish, discover or express? Keep the user's constraints, exclusions, images, selected rule and seed fixed. Honor small games, prototypes, offline play and focused requests. A reference for lighting alone carries no gameplay requirements.
2. **Choose [modules](modules.md) by what the player can do.** Imagine the first follow-up after a minute of play. What would they expect to try next? Bring those essentials into the first delivery. Separate explicit requests, inferred defaults and optional extras. For a new kind of game, describe the missing interaction and design a module for it. Drop unrelated genre conventions.
3. **Walk the whole experience.** Follow the [opening sequence](opening.md) from logo to first control on every new-game path. Trace learning, a meaningful choice or discovery, how it develops and a satisfying result. Include recovery, return or a different second run where they fit. Open play can support two creative intentions. A finite story can end once. Test a single-button game by changing timing or context. Add goals, failure, progression, saves or competition only where they serve the promise.
4. **Prove each essential.** Give it a row in the design with input, state owner, visible or audible consequence, edge case and repeatable test. Build risky dependencies early. Complete every row through normal controls. Use [matched trials](depth.md) to prove the player can tell the difference and act on it. Menus, inactive buttons and future plans earn no credit.
5. **Complete the [production board](production-board.md).** Walk every required system, variant and transition. Map player-facing content to named assets and cues, including failure and recovery. Reuse physical parts and shared art direction where they fit. Define the target and test before implementation. Revisit the inventory when scope changes.

## Compose a game from its interactions

Use these examples as starting points. Mix only the parts that fit. For each connection in a hybrid, name the state one system changes and how another uses it. Run both sides together. Change the first action while holding the setup fixed, then confirm the second behaves differently. Test interruptions and resets across the boundary.

| Player promise | Connected systems | Proof in play |
|---|---|---|
| Grow a peaceful garden | Plan beds, route water, observe growth and transplant. | Divert a stream. Watch different beds flourish, then revisit the same layout. |
| Sculpt light with a gesture | Map pressure to glow and speed to a fading trail. Let overlapping trails change the room. | Trace the same arc slowly and quickly, compare their afterimages, then release and watch them settle. |
| Keep a city supplied | Forecast demand, route cargo, set priorities and adapt to shortages. | Close a bridge, reroute deliveries and verify the depot and shop agree on stock. |
| Investigate a family secret | Discover evidence, decide whom to trust and reveal consequences in dialogue. | Withhold a letter, then share it. Compare what each character knows at the reunion. |
| Perform a rhythm routine | Calibrate input, read cues, time holds and releases, hear the result and practice a phrase. | Compare early, on-beat and late inputs. Resume mid-phrase and check synchronization. |
| Win a tennis rally | Read the serve, choose spin, place a return and recover court position. | Aim down the line and crosscourt. Check bounce, opponent reach, line calls and scoring. |
| Master a downhill course | Choose gear, trade speed against grip, recover from a fall, finish and chase a ghost. | Take the icy shortcut. Compare splits and confirm a missed gate invalidates the record. |
| Adventure through a changing town | Take a job, choose equipment, explore a branching route and spend a reward. | Reload after using a unique key. Try the alternate route and verify the quest resolves once. |
| Solve a spatial puzzle | Teach a rule, combine constraints, preview consequences and undo moves. | Undo a dead end, solve another way and verify the board and move history agree. |
| Build a deck around a risky draw | Draft cards, spend energy, resolve effects and reshuffle discards. | Empty the deck mid-combo. Check trigger order and card counts across the reshuffle. |

**Hybrid example.** In a sailing detective story, choosing a longer sheltered route advances the harbor clock past a witness's departure. The player must find a receipt to reopen the lead. Replay with the direct crossing. Compare arrival time, witness dialogue and evidence. Save at sea and resume to catch a clock that resets at the dock.

## Example defaults for a competitive arcade FPS

Use these minimums for a full team arena shooter unless the brief overrides them. Include the [five arena checks](depth.md#arena-shooter-acceptance) in both prompts and builds. Keep a solo campaign, a precision duel or a tiny range within its own brief. Use original settings, assets and names.

| Build in the first delivery | Prove in play |
|---|---|
| Four distinct classes with a rifle, close-range automatic, shotgun or marksman primary. Each gets a pistol, knife, team job, equipment and drawback. Restrict switching to the active kit. | Compare a tight corner and a long crossing. Empty the primary, swap to the pistol, hit and miss with the knife, interrupt a reload and check a respawn. Record each kit in `modules.roles.kits`. |
| Reactive cover. Parked cars take damage, warn, explode once and leave a spent wreck. With a different setting, choose a fitting hazard such as a rupturing power cell. | Compare staying beside it with retreating. Verify blast ownership, changed collision, late join and reset. In the `vehicle` trial use the equivalent hazard on a vehicle-free map. |
| A lethal and tactical grenade with short toss and long throw, visible release, predictable bounce, spatial warning and counterplay. | Aim at nearby and distant targets through ordinary controls. Check cover, self-risk, escape, charge use, expiry and bot reactions. |
| Skippable killcam from recorded history with the true attacker, tool and cause. | Trace a direct kill, grenade and chain reaction. Compare replay with the match event. Verify skip preserves live state and respawn timing. |
| Three earned killstreak rewards with visible thresholds, activation, duration and counterplay. For example, a recon sweep, a jammer and a warned area strike. | Earn and spend each in a live match. Check the death reset, duplicate activation, counter, expiration and round cleanup. Keep the objective worth pursuing. |
| Two distinct maps and two scored modes, such as tag recovery and rotating control. Include bots that flank, use equipment and earned rewards, protect teammates, retreat from danger and search last-known positions. | Run both modes on both maps. Test reachable objectives, spawns, ties and contest rules. Compare decisions across difficulty levels, visible danger and hidden movement. Track actual tool use across several matches. |
| Practice with bots plus real online play. Ship host or server code, room creation and join, team assignment, ready state, match, results, rematch and leave. Include launch and connection steps. | Use the network test below. Start a new match with changed gear. Verify scores, rewards, loadouts and settings across the transition. |

**Example acceptance run for a tag mode.** Start one point from victory. An elimination drops gold and leaves the score tied. Hold the firing lane and the rival recovers the tag. Replay, throw smoke, slide through the pumps and claim it first. The score changes exactly once, both teams see the result and the rematch starts clean. Make the two outcomes legible with the HUD, movement and sound. Record only events the build actually supports.

**Network test.** Run two independent clients through the shipped server. Have both contest the same objective. Confirm the server resolves ownership, damage, inventory, rewards and scoring once, and both clients agree. Add delay, disconnect mid-action, rejoin and verify state, then finish and rematch. Run PARTY and BOUNCER from [commands](commands.md). Label bots clearly. Record the build, connection and observed results.

- Two clients on one machine prove loopback. Two devices on a local network prove LAN.
- Claim verified internet play only after clients on separate networks finish a real match through an authorized host. Claim public availability only after verifying the released join path.
- If hosting is unavailable, ship the runnable server and connection instructions. Report exactly which connection worked and mark internet play or public hosting unverified as applicable.

## Raise the quality of the whole game

Record the same action early and in the finished game. Compare the player's view, a close view and the busiest situation on the target hardware where available. Give each weak channel its own repair pass and retest them together.

| Channel | What deserves a retake | Proof after repair |
|---|---|---|
| Visuals | Plastic surfaces in a grounded world, unreadable silhouettes, generic tiles or unclear focus. | Compare against the chosen reference at actual play size. Inspect the focal asset, ordinary background and busiest screen. For realistic targets check wear, weight, contact shadows and response to moving light. For a board or text game check hierarchy, spacing and state changes. |
| Animation | Slipping hands, weightless turns, an abrupt cancel, or a piece that teleports between states. | Scrub anticipation, contact, transfer of weight and recovery. Interrupt and resume. Check both perspectives where present. For interface-driven play trace focus and transitions with reduced motion on. |
| Sound | Repeated identical hits, disconnected footsteps, muddy chatter or a buried objective cue. | Isolate the event, then hear it in the busiest mix. Match material, speed, distance and room where relevant. Test timing, variation, separate levels, mono playback, mute and alternate cues. |
| Response | A visually impressive action with a late input response, a hitch or an unclear result. | Check input, state change and feedback together. Repeat on the target controls with the heaviest effects active. Record the build, device and frame times. |

## Finish and verify

- **Presentation.** Match [the visual target](art-direction.md) at the actual play size and closest view. Check readability in the busiest scene, including text and controls. Preserve stylization. For photorealism run the [hyperrealism checks](game-feel.md) against reference scale, materials, illumination and surface detail.
- **Motion and response.** Check timing from input through feedback, interruption and recovery. Inspect transitions at full speed, then scrub for clipping, drifting contact, unreadable state changes and snapping. Respect intentional stillness.
- **Sound.** Drive cues from actual events and preserve intentional silence. Check timing, direction and clarity in the busiest moment. Offer separate levels and mute. Test alternative cues for any essential information carried by sound or visuals.
- **Acceptance.** From a clean package, compare meaningful variations. In a challenge, try passive, obvious and skilled approaches, then recover and finish. In expressive play, realize different intentions. Record build, inputs, observed results and evidence for each essential. Repair and repeat failures. Preserve matched before/after takes for requested films.
- **Handoff.** Cut optional decoration first under pressure. Keep explicit requirements and the genre essentials visible in the report. Mark unfinished or untested items precisely and describe a partial build as partial. Use only verified play in release claims.
