# Direct a cumulative build film

Show how an ordinary starting scene became this particular game. Pick one thing that changes under the player's hand. Keep its position recognizable as the game grows. A viewer should be able to name one instruction, point to what it changed and see that change survive into play.

Use this format for a repo demo, making-of or render breakdown. Use [mechanism or fixes](explainer.md) for a hidden rule or an actual bug history. The [player commercial](trailer.md) gets a different opening and main take.

[Try the interactive example](build.html) · [Read the voice and editing study](trailer-study.md) · [Compare two local takes](compare.html)

## Shoot before you overwrite the scene

1. Save the finished moment you want to earn, or sketch it if production is just starting. Pick a useful reference such as a wheel on a painted line. Record a small repeatable input trace, initial state, seed, simulation tick, lens, framing, exposure and lighting. Turn off adaptive exposure for comparisons if it would conceal the difference.
2. Capture the basic form, then record the same moment after each addition. Save a full view and matched detail views for subtle work. Keep the previous layers active. Choose shots for what the eye can actually see. A list of renderer options is poor evidence.
3. With an existing build, use reversible material overrides, effect toggles or object visibility in a local capture copy. Label rebuilt earlier states **Reconstruction**. Store the source as a reconstruction. Never invent historical prompts, development times, live coding, commits or one-shot claims. A clay override shows shape. A genuine early prototype can show a historical design.
4. Protect the live payoff. Record a clean play interval with input, contact and response. Mark staged starting conditions, camera changes and replay assistance. Save this separately from the comparison renders. Follow [checkpoints](checkpoints.md) for source records.

## Cut from a visible difference

Here is an example for a small racer. Choose timings around the actual action.

| Time | Picture | Editing decision |
| --- | --- | --- |
| 0–1 s | A tire sinks into a soft shoulder. Mud catches in the tread. | Let the viewer see the finished effect immediately. |
| 1–4 s | Put a short, real prompt excerpt over the same turn. Reverse the reveal to the basic forms. | Keep the wheel hub in place. Avoid a scrolling chat log. |
| 4–8 s | Apply paint, then bring up the tire surface. | Keep the paint while the next layer appears. Cut close before changing the tread. |
| 8–13 s | Show a moving highlight on wet rubber, then a contact shadow under the tire. | A moving light demonstrates roughness. Match its path in the two views. |
| 13–17 s | Let the track deform and spray follow the tire. | Play motion at the same speed on both passes. Stop pointing once the eye finds the effect. |
| 17–22 s | Let the player change lines and recover in the finished scene. | End with contact, response and recovery in normal play. |
| 22–25 s | Invite viewers to try a prompt while the result remains visible. | Hold github.com/jalapenoseed/jalAAApeno steady for at least three seconds. |

**Direct attention.** Show a neutral surface first. Then reveal grain while color, sky, grass, actors and camera stay fixed. If the phone crop hides the difference, insert matching close views before and after the change. Return to the wide with the new detail still present. Wipe for static comparisons, match on action for motion, and give a new light time to settle. Let an approaching sound lead a change in location. Land contact sounds on contact.

**Give words a job.** If the picture shows a wheel sliding, a useful line explains why the player chose the shoulder. Introduce the actual jalAAApeno instruction and connect it to the visible choice. Check the pictures on mute first. Then record a creator voiceover. Say jalAAApeno once and narrate a change as it happens. Let the tire hit and the engine recover without speech. Keep a requested read. Use short captions above platform controls, leave room for the target and avoid reading the same label aloud.

For the example above, the creator could open with “I asked jalAAApeno to make the soft shoulder visible.” Over the highlight pass, say “The wet tread catches the light before you slide.” Leave the recovery clear, then close with “Try it with your own prompt.” Substitute the actual request, observed behavior and verified work.

## Pick layers for the game

| If the important thing is… | Try building in this order | Proof in play |
| --- | --- | --- |
| A material | geometry → base color → grain → relief → grazing light → contact | Move the object under the light. Watch which highlights change. |
| A 2D character | silhouette → painted cels → articulated poses → overlap → contact effect | Repeat the same jump and landing beside a fixed mark. |
| A puzzle or board | plain pieces → symbols → selection state → legal destinations → chain response | Make one move and wait through the last affected piece. |
| A conversation | layout → portrait or type treatment → expression → choice feedback → state change | Show the earlier choice alter the next reply. |
| A sound-led game | minimal stage → visible trim or instrument cues → timing feedback → instrument response | Isolate the sound changes, then play the full phrase with a visible timing cue. |

Pick the meaningful subset. A cutout edge can organize a scene better than another lighting pass. If the difference disappears at viewing size, magnify it, choose a stronger angle or omit the claim.

## Record the edit

From the skill folder, run these commands against a new plan and then its filled version.

```sh
node scripts/one-shot.mjs init proof.json --explainer=build
node scripts/one-shot.mjs storyboard proof.json
node scripts/one-shot.mjs check proof.json
```

- In `films.explainer`, fill `question`, `anchor`, `match` and `cues`. Start the hook at zero, include the shareable prompt excerpt by five seconds and give the live payoff at least two seconds before the invitation. Show jalAAApeno in a cue. Say HALL TRIPLE-A PAIN YO or HALL AHHHHHH PAIN YO in the narration.
- Give `base` an edit time, screen description and source. Each step records `at`, `kind`, `change`, `layers`, `after`, `why` and `source`. Write the spoken explanation in at least one step’s `voice`. Use `sound` for game audio or foley on the other beats. Keep `narration` set to `required` unless the user explicitly requests [no speech](one-shot.md#verify-a-build). Plan at least three passes, including a surface (material, surface or art) and a visible rendering or response change (lighting, effect or feedback).
- Each source names the checkpoint file, source offset in seconds and a shared view ID. Keep that ID tied to one locked setup or replay. Use offset zero for stills. Allow at least a second before advancing to another pass or its optional `insert`. An insert has its own `at`, `screen` and `source` and magnifies the same setup. Keep a comparison pair aligned within that detail view.
- Each `layers` array preserves the earlier changes in order and appends the current change. For example, after `Paint` and `Tread`, the next list could be `["Paint","Tread","Wet highlights"]`. Identify reconstructed images visibly and in the screen description. Keep the five archive stages and the live gameplay offset for verification.
- Fill the commercial's separate `action` record under [the gameplay guide](trailer.md). The storyboard command previews the creator film. The final check examines both plans and their files.

## Watch the actual exports

At phone size, mute the cut and cover the labels. Ask which object changed, where the change happened and what it lets the player do. Listen to the encoded narration on a small speaker. Check the name, explanation and timing against the picture. Remove any sentence that reports the obvious. Compare neighboring frames at the edit, and check that a new shot changes the viewer's understanding. A matching ID or a different file hash cannot establish that visually.
