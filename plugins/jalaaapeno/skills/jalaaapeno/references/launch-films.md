# Two films for two audiences

**The player commercial invites play. The [creator film](build-film.md) shows how one shot became playable.** Give each an original opening, a different main take, its own voice direction and a different invitation. If muting the sound turns the second film into another game trailer, recut it.

A full one-shot includes two narrated films. Make each picture understandable on mute before recording the two reads. Keep room for real game sounds, especially the impact and reaction. Follow the user's scope for a single film, prototype, game only, private build, alternate runtime, language, silence or no promotion. A one-shot starts with one brief and includes the agent's implementation, tests and revisions. Credit the actual engine, tools, source assets and human contributions. Skip claims of zero iteration, a particular build time or autonomous publishing without evidence.

## Before the first build

For a one-shot, start saving evidence immediately. Use the [gameplay checks](gameplay.md) before expanding the scene or cutting promotional footage. Keep the uninterrupted input, response and subsequent choice. Show what changed after a failed trial where possible. Verify the finished play against the delivered package.

1. **Pick one repeatable action.** A pass between capsule players, the delivery of a line of dialogue or the sound of a successful connection should still be recognizable in the finished game.
2. **Connect the [production board](production-board.md) to the shoot.** Save the target beside the first playable take. Label concept art as a concept. For each row below, record the owner, source, build or seed, input, camera, question, technique, expected result, actual change and saved take. Keep a short shot list beside the board. On a team, make the capture part of each contributor's handoff. Agree on a repeatable shot before art, animation and simulation diverge.
3. **Save the work while it exists.** [Archive each take](checkpoints.md) outside the runtime before replacing placeholders, baking animation, flattening layers or deleting diagnostics. Keep the actual source recording with room for edits. The five stage names below connect those files to `proof.json`. Keep an unbroken live payoff. For other stages a short excerpt or representative frame can suffice.
4. **Separate the stories.** Write one sentence each for what the player wants and what another builder could reproduce. Plan an opening shot, brief narration, clear sound cues and supporting footage per beat. Use the [one-shot handoff](one-shot.md) even if another agent will do the edit.

| Stage to save | What to capture | What the viewer should learn |
|---|---|---|
| Brief and plan | Save a short, shareable verbatim excerpt from the actual prompt. Pair it with the resulting rule, board or chosen mechanic | Which decision did jalAAApeno help the agent make? |
| `blockout` | Run the action on a bare course, rough panels or a temporary board. Keep collision, camera, time or state visible | What did the rough version let us test cheaply? |
| `assets` | Show the real hero, level or instrument being assembled. Isolate a consequential layer, then restore it from the same view | How did shape, materials, sound or contrast change what players could read? |
| `motion` | Reveal the device that makes the artifact respond. For a rig, show the underlying bones, mesh attachment, target or key poses, then the solved motion and contact | Which part drives which other part? |
| `gameplay` | Record normal inputs and outputs in the actual player view at normal speed, including feedback and recovery | How do rules, animation, opponents, camera and sound come together? |
| `verification` | Capture a measured failure and retest, or a controlled comparison with one changed input. Save the result and test setup | Which assumption did the check confirm or overturn? |
| Delivery | Show the real build opening, a verified platform or an observed test result. Keep the exact build and its limits | What did this one-shot deliver? |

If a stage has disappeared, look for saved builds, source history or earlier captures. A debug view should expose the actual system. A reconstruction must use project evidence and say **Reconstruction** on screen while it is shown. Never invent a development session, broken version, test pass, time lapse or historical tool UI. For an existing build, explain what the reconstruction isolates. If an important stage cannot be substantiated, list the gap and scope the film honestly.

## The player commercial

**Make a TV spot. Aim for 20–30 seconds and stop by 30 seconds, even with the logo and sound tail.** An excellent 14-second cut can end there. Start with the game's most distinctive sight or sound. Use the camera to reveal scale, then cut on movement into real play. Let one clear decision land. Save the prompt, tools and instructions for the other film.

Here is a 24-second streetball example. The same sequence could follow a creature choosing to trust you or one tile completing a chain. Swap the pace, subject and sound to suit the game.

| Cue | Time | Picture and sound |
|---|---|---|
| `hook` | 0–2 | A block smacks the backboard. Freeze on the defender's stunned face for a breath. The court goes quiet. |
| `montage` | 2–13 | Cut a turning ball into a spinning crossover. Track low along the baseline. Match a shoe plant to a stop in live play. The ball bounces twice. “He’s waiting for the drive. Who’s guarding the rim?” Leave room for the crowd countdown. |
| `payoff` | 13–21 | Stay in the player's view through the fake, cut and alley-oop over the same defender. Drop the crowd for half a beat. Let the rim and the roar take over. |
| `invitation` | 21–24 | Show the title against the settling net. “Play Crew Circuit.” Let the net rattle under the invitation. Use an invitation that is actually available. |

For this example set `decisionCue` to `montage` and `title` to `Crew Circuit`. Keep at least half the spot in normal-speed player view. In this cut use `playerView: [[4,9],[13,21]]` for 13 seconds of play. Use cinematic angles and speed changes around it. Preserve chronology within a claimed run and label replays. Check [the edit](trailer.md) muted and on a phone speaker.

## The visual explainer

Default to [build](build-film.md) for a repo demo or making-of. Add each material, light and effect over one matched view. For a single rule or successive revisions use the [comparison guide](explainer.md). Begin on something puzzling in the working game. Isolate the moving part that explains it. Return to the same view to show what changed and why it matters. If showing several prompts, repeat one controlled demonstration for each fix. The five files in the archive are a source library. Their order never dictates the edit.

- Direct one **mechanism** when one rule or illusion is the story. Let the viewer see through the normal surface and then reconstruct the full scene.
- Use **fixes** when the story is how a scene improved. Show the flaw, a precise instruction, one adjustment and the identical replay before moving to the next fix. Preserve the source of each instruction.
- Give the actual prompt and one concrete jalAAApeno decision space on the same action. A creator can say “I one shot this with my jalAAApeno skill” over the opening puzzle if that matches the brief. Narrate a specific change on one step. Say HALL AHHHHHH PAIN YO or HALL TRIPLE-A PAIN YO. Keep jalAAApeno on screen. Avoid repeating a brand line just to fill time.
- End in normal play. Ask viewers to try the technique with their own prompt. Keep github.com/jalapenoseed/jalAAApeno steady for at least three seconds. Use the time needed to see the result. Keep the 30-second limit specific to the commercial.

## Choose what matters in this game

Choose one row or define a better comparison. Save all five stages as evidence. Select only the footage that helps explain the chosen action. Reserve the word *rigging* for real rigs.

| Medium | Blockout → assets | Motion and integration | Test to show |
|---|---|---|---|
| 3D sports or action | Collision shapes → topology and jersey | Skeleton, vertex weights, hand target, ball release | Compare one input with two takeoff ranges |
| Hand-drawn platformer | Platforms and jump arc → layered character art | Key poses, spacing, sprite pivot and contact frame | Early versus late jump at the same ledge |
| Strategy or management | Route graph → terrain and unit symbols | Path choice, queues and state updates over a ticking map | Block a bridge and follow the reroute |
| Cards, words or puzzles | Plain slots → readable suits or tiles | Input, validity check, state transition and feedback | Replay a legal and an illegal move |
| Narrative or mystery | Branch map → character poses and scene layers | Flag change, dialogue selection, expression or voice | Repeat the conversation with one clue changed |
| Vehicle or physics toy | Track profile → chassis and road materials | Show suspension travel or contact forces driving the body | Repeat the same landing with one damping value changed |
| Sound-led game | Pulse grid → sample or synthesis layers | Show the input, event scheduler and audible response | Solo a layer, restore the full mix and compare timing |

## Record and review

1. Run the [paper edit](build-film.md) before committing to narration. Compare the two views on mute. Show only verified features, label debug views, credit tools and people and keep project or private material out of public examples.
2. Use the [delivery record](one-shot.md#verify-a-build). The commercial has four cues. Speak the stakes or decision in the hook or montage, then read the invitation over the title. Allow gaps for game sounds. For a specific speechless request, follow [the override](one-shot.md#verify-a-build). Report normal-speed player-view ranges. The explainer uses four framing cues and one or more demonstrations. Log the real source moments and update times to the final picture.
3. Check each encoded mix on a small mono speaker and each picture with the sound off. Keep the lower 35% free of added text. Preserve essential HUD cues. For sound-led work listen to an audio-only pass and inspect the accessible visual or tactile equivalent.
4. Can a player describe what they want to try? Can a builder identify the changed variable, reproduce the test, predict the result and find the repo? Record the answers and whether review was independent. Recut weak moments. If recording is blocked, provide a timed script and mark the remaining work.

The checks cover reported structure, archive integrity, selected sources and export properties. Human review establishes what viewers actually saw and heard.
