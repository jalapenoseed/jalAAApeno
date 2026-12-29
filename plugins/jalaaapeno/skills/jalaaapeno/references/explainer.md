# Direct a visual explainer

Someone watching should be able to point at the cause, predict the next replay and borrow one idea. Choose a shot that makes the question obvious before the first sentence ends. Keep one recognizable object, one camera reference and one observable test throughout.

For the default repo demo, see [build film](build-film.md). Use this guide for `--explainer=mechanism` or `--explainer=fixes`. Use [the player spot](trailer.md) for a commercial. Respect a specific opening, format, duration or exclusion. For an existing project, begin with the footage and working build you have.

## Choose the most interesting difference

Run a scene twice. Find the instant a viewer would point at the screen. Can you isolate what caused it? Pick the simplest explanation that still produces a surprising replay.

| If you have | Direct | First picture |
|---|---|---|
| An illusion, trick or hidden rule | **Mechanism**. Take it apart, manipulate one control, rebuild, predict. | An actor stops in an empty doorway. |
| Several real revisions of one moment | **Fixes**. For each problem, make one precise change and repeat the same action. | The same landing feels weightless in A and heavy in B. |
| A mixed bag of unrelated features | Pick the strongest mechanism. Save the others for another film. | One action with an observable consequence. |

Choose one mechanism for a single hidden rule. Use a series when showing successive prompts or improvements is the point. Two good changes can carry a series. A requested count needs that many genuine comparisons. Use the shortest cut that lets the viewer make a prediction and see it tested. Try 25–45 seconds for one idea or 40–75 for several. A longer reveal can earn more time. Skip padding, greetings, spin reels and chapter cards.

## Direct the eye

1. **Start on the puzzle.** Show the odd result on frame one. “What stopped her?” beats an introduction. If the creator asks to open with “I one shot this with my jalAAApeno skill,” say it over the mystery as it happens. Keep the original prompt fragment on that subject. Say which instruction from the skill led to the test. Credit the actual builder, tools and revisions.
2. **Give the eye a home.** Track one boot, edge, shadow, cursor or sound pulse. Put it in the same part of the screen after a cut. Keep a reference point such as a threshold or playhead. Cut on contact, a state change or the completion of a thought. Hold long enough to see the outcome before speaking over the next one.
3. **Expose the cause.** Freeze just before contact, dim the surroundings, pull one layer away, turn the camera edge-on or draw a path from real data. Animate a single pointer with its target. Use different shapes as well as color. Remove the pointer after the viewer finds the detail. A highlight around the entire screen teaches very little.
4. **Change one thing.** Keep seed, starting state, camera, controls and clock fixed except for the named variable. Replay the same interval. Try an aligned hard cut or a wipe at the same scale. Slow an inset only when it reveals a detail and mark its rate. If you change viewpoint to see inside, return to the exact original view to test the claim.
5. **Let viewers guess.** Leave a breath before the second try. Can they say what should happen now? Restore the missing layers. Give normal gameplay enough uninterrupted time for the input, result and recovery. Explain the practical difference. A viewer should know where to look or what to try next.
6. **Close on the answer.** Rhyme the final frame with the first. Give one invitation over the settled result. Hold the address for three seconds in the [safe area](shorts.md). Keep the final explanation audible before any sting.

Write picture directions first. For each line record the noun to find, the verb to see, the frame it happens on and the consequence. Say “this edge” only when that edge is already visible. Place a technical name just after its visual demonstration. Use game sound on the event, a little silence for the prediction and a natural first-person read. Keep captions short. If the scene works only because of giant headlines, reshoot. Let the current scene carry several lines when nothing needs to move.

## Example A · Why does an invisible door stop you?

Illustrative script for a game with a visible door and a separate collision box. Substitute the actual request, language, captures and results. The bundled [door study](../assets/films.js) demonstrates the middle using a staged actor, a real movement query and a debug view. It is a technical insert. A complete release needs a separate normal gameplay take.

| Example time | Picture | Voice |
|---|---|---|
| 0–3 | A runner hits empty air at the sill. Hold the planted foot. | “I hid this door. Why am I still stuck?” |
| 3–6 | Hold the threshold. Show the original request fragment, for example “a door that needs a key”. | “I used jalAAApeno to test what actually blocks me.” |
| 6–10 | Show the wood again. Remove only the visible mesh. Replay the approach to the same footfall. | “This part is what I see.” |
| 10–17 | Reveal the transparent box and runner capsule. Trace the small gap as it closes. The box stays when the wood vanishes. | “The game checks this simpler shape. My foot never gets past its edge.” |
| 17–23 | Show a key unlocking it. The collision outline disappears. Pause at the old contact point. | “Now the lock switches the collision off. Same step. What happens?” |
| 23–29 | Clear diagnostics. Play the actual unlock and crossing without interruption. | “I can cross while the door is still swinging.” |
| 29–33 | Continue through the opening. Show github.com/jalapenoseed/jalAAApeno. | “Try the same test on your own game.” |

Use only the actions supported by your footage. If the character must wait until the door has finished swinging, explain that delay instead.

## Example B · Three changes to one landing

Use one replay from approach through recovery. Fix the framing, timing, seed, input and landing position. For each change, show the problem in motion, speak one reproducible instruction, reveal the mechanism and test it. These are example directions, never quotations from a real session.

| What seems wrong | Precise direction | Reveal and matched replay | Why it matters |
|---|---|---|---|
| The boots float | Pin the boot to the contact point until push-off. | A cross marks the contact. Freeze, show the ankle target, then replay without the cross. | The eye can tell exactly when the foot takes weight. |
| The landing feels rigid | Feed downward speed into knee compression, then ease back to standing. | Show the hip path over a fixed height line. Reset to the same drop, remove the path and run again. | A hard landing reads differently from a small step. |
| Dust fires too soon | Emit the burst on first contact using the surface normal. | Move one frame at a time through the footfall. Show the first particle, then play the whole landing at speed. | Sound, weight and surface now agree. |

For cumulative fixes, compare version 1 against 2, then 2 against 3. Save first versus last for the payoff. If no actual development prompts are available, say what you changed in your own words. Mark a suggested prompt as a suggestion. Never fabricate a conversation, fake a failed build or present a diagnostic toggle as a historical bug.

## Pick a reveal that fits the game

| System | Try showing | Replay test |
|---|---|---|
| Geometry, materials or shaders | Turn a patch edge-on, isolate a texture channel, then vary an input on the live material. | Restore the camera and move past the same silhouette. |
| A rig or simulated part | Pin the pivot. Show the constraint or displacement on one moving joint. | Repeat the exact stroke and let the contact play cleanly. |
| Pathfinding or strategy | Trace the reachable cells from one origin. Occlude a single route. | Follow the same agent making a different turn. |
| Puzzle, interface or narrative | Expose the one flag or dependency behind a disabled choice. | Repeat the action after changing only that condition. |
| Audio, tactile or timing | Link an event marker to a waveform, pulse diagram or accessible cue. Solo the layer. | Restore the mix and listen through the same input. Use an equivalent visual trace for silent review. |

Keep every diagram tied to the real implementation. Mark a simplification as a diagram, a debug overlay as a diagnostic view, a recreation as **Reconstruction** and a replay as a replay. A creator can explain what a trick costs, hides or breaks if the footage supports it. Avoid performance claims without a measurement on the stated device.

## Plan and check the edit

Use the project’s existing record. For a new one, run one of the initialization commands below with the chosen recipes and modules. To switch an existing plan, edit only its explainer section. Old records can transfer the five cue filenames to the new takes map. Retain the original record and verified captures.

~~~sh
node "$S/scripts/one-shot.mjs" init proof.json --explainer=mechanism
# Alternatively use a fresh path for a series
node "$S/scripts/one-shot.mjs" init series.json --explainer=fixes
node "$S/scripts/one-shot.mjs" storyboard proof.json
~~~

Fill these in `films.explainer` before the storyboard command. Times are seconds in the planned edit. The command prints a paper edit. It requires no footage, renderer or narration file.

- `format` is `mechanism` for one demonstration or `fixes` for two or more. Duplicate a step for each additional fix. `question` names the mystery. `anchor` is the object to watch. `match` gives the replay setup and what stays fixed.
- `cues` contains `hook`, `prompt`, `payoff` and `invitation`. Give each an `at`, `screen` and either `voice` or `sound`. They can share a continuous shot. Start at zero. Show the brief by five seconds with a short verbatim `prompt.excerpt` in `prompt.screen`. Cut the pictures on mute first. Record the creator narration next. Show jalAAApeno and say HALL TRIPLE-A PAIN YO or HALL AHHHHHH PAIN YO. One meaningful credit is enough. Keep the invitation short and the address exact.
- For each entry in `steps`, set `at` for the first view, `revealAt` for the visible mechanism and `replayAt` for the matched result. Describe `before`, one `change`, the actual `reveal`, `after`, `why` and either `voice` or `sound`. Narrate at least one step with a real explanation. Use game sound alone where a pause helps. Honor an explicit [no-speech request](one-shot.md#verify-a-build). Allow at least a second for each result and two for the clean payoff. Give longer actions their full duration. Show both views of one subject before switching variables.

For comparison, open [Compare takes](compare.html) from the extracted skill folder. Pick two local videos, line up the same action using independent sync marks, and scrub the shared interval. Flip views or drag the wipe across matching frames. Check perspective, scale and screen direction yourself. The viewer stays local and muted. Use the actual takes and original sound in the edit.

Before delivery, replace planned times and lines with the actual cut. Set `file` and `archive` relative to the record. Map the five [checkpoint names](checkpoints.md) into `takes`. Only the useful shots belong in the film. Point each step's `a` and `b` to source moments like `{"file":"006-verification.mp4","offset":1.25}`. Offsets are seconds from the source start. Two different moments in one clip are fine. For reconstruction put the visible label in the corresponding `before` or `after` description. Set `cues.payoff.offset` on the live `takes.gameplay` recording. Retain a continuous normal-speed interval through the start of the invitation.

Run [the delivery check](one-shot.md#verify-a-build). Check the mix, normal player take, provenance, workflow and muted phone-size picture. In `review.prediction` record what a viewer could predict before the replay and what the actual replay showed. Say who reviewed it. Do a clean pass without headlines. If you can shuffle the shots without changing the lesson, rebuild the sequence. The checker verifies declared structure and media. A person still has to judge the explanation.
