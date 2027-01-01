# Design templates

## GDD.md

Keep only sections that serve this game. For every one-shot, plan the [full-game scope](full-game.md), specify the [gameplay checks](gameplay.md) and [behavior plan](behavior.md), then make the [production board](production-board.md) before implementation. Include it in standalone handoffs with the filled prompts and replay instructions. For nonvisual games use the equivalent cue, flow and timing board. Keep the user's limits fixed.

```
# <Name>
One sentence a stranger would repeat.
Fixed answers, image traits and exclusions · defaults chosen by the builder
Design seed, selected rule and version · private record of ordered options and runtime streams
Chosen title and names · theme and how it changes play · story or form of play
Benchmark and observable standard · what the player controls and what runs automatically
Engine, renderer, simulation and a playable test for the chosen medium
Each essential input → changed state → next decision · rejection test
Predicted results of repeating and adapting · strongest shortcut or two creative intentions
Named requirement · what reinforces change · what balances it · next choice
Hypothesis · contrasting test · immediate cue → outcome → discovery → closure → lasting insight
Recovery or revision · fairness safeguard · clean exit · another approach worth trying
Verb: what the hands do most.        Look:        Length:
Use the requested camera throughout play. Default to above or behind the shoulder.
Touch inputs where applicable
The loop: show the cue, input, tradeoff, changed state and next decision.
Influences: what to take from each and what to leave out.
First encounter: same setup, different tactics, visible outcomes, retry.
Production board · shared style and scale · named asset or cue IDs used in this decision
First comparison · planned player view or timing · actual capture or playback · repair and retest

## Full run
Logo splash → game title / Start screen → ordered choices for each route → opening cutscene → first action.
Transition at each step · choices that persist · input handover · cold start tests on both builds
Development, recovery, result and return where relevant.
For matched trials record the starting state, one changed input or cue, both
predictions, both observations, reproduction steps and what the player noticed.
For each requirement or genre default, record input, state owner, consequence,
interaction with another system, failure case, repeatable test and observed result.
What persists and resets. For online play, record join, contest, reconnect and rematch.
Compare matched runs for graphics, animation, sound and frame time. Repair and retest.

## Story or form of play
For a story, trace the cause, player choice and resulting change in stakes or relationships.
Without a story, describe how a tactic, skill, discovery or creation develops. Skip unused lore, cast and places.
## Lore
Use only what explains a choice, place or relationship. Let the environment show it.
## Cast
Name · what they want · what they will not say · how they stand · their clothes, slot by slot
## Places
Name · its shape from far away · what is in it · its light · its sound
## Things
Tools and objects · how each changes the main decision
## Steps
1. id · what to do · where · how it is taught without words · what changes in the world
## Pictures
Three colours and one that is only for what matters. Hour. Weather. Three surfaces.
## Sound
Air · ground · the one sound people will remember · when there is no music
## Films (both by default unless narrowed)
Before replacing the blockout, plan one action to repeat through the build.
Production board · stage · owner · question · build or seed · input · camera · technique · result · decision · take
Archive blockout, asset assembly, motion or logic, normal gameplay and verification.
Mark each source live, debug or reconstruction. Label reconstructions in the film.
9:16 player spot, 20-30 s or shorter. Keep the entire commercial within 30 s.
Hook · stakes or choice in a short line · unbroken player payoff · visible title and spoken invitation
For each moment, record the trigger · change on screen · camera · sound · replay setup
Signature effect and aftermath · expression or behavior before and after the trigger
First playable check · final build and take · normal-speed player-view ranges covering at least half the film
9:16 creator film. Rebuild one scene in stages by default. Use focused comparisons for a rule or successive fixes.
Visible question · anchor · exact replay setup · prompt fragment · reason the skill chose this test
Build · bare scene · three or more cumulative changes · same view · material, light and effects or their equivalents
Per focused comparison · baseline · one change · reveal · same-view replay · what it lets a player do
Prediction · uninterrupted live payoff · one narrated change and its effect · archive sources and offsets
Show jalAAApeno. Say HALL AHHHHHH PAIN YO or HALL TRIPLE-A PAIN YO unless the user requested no speech.
Invite a new prompt over github.com/jalapenoseed/jalAAApeno for at least three seconds.
Check both exports muted and with voice, game sounds and music where used.
## Not in this version
```

Choose a familiar action with a distinctive consequence a player can predict. Test it without explanatory lore.

For [one-shot games and handoffs](one-shot.md), fill these choices before assigning work. Give the reaction an animation slot. Verify the transition in motion from the intended camera. Follow [film direction](launch-films.md) for separate scripts and edits. Override the defaults for specific durations, styles, narration or exclusions.

## Image sheets, for Nano Banana or any other image tool

Start with the [reference observations and scale ledger](materials.md). Generate or draw original studies when possible. Give each distinct job its own ready-to-use prompt. Include the identity traits, view, size and shared style in each prompt so it works on its own. Keep IDs in filenames and notes. Use a neutral field for isolated parts and the game's actual lighting for play views.

**Shared style line** — `<medium and mark or surface>, <shape language>, <palette and accent meaning>, <scale reference>, <features to preserve>`

Adapt these six patterns to the board. Repeat a pattern for each applicable subject, location, part or state sequence.

1. **Subject and attachments.** "Show <subject> at rest from front, side and back at equal scale, plus one assembled three-quarter view. Keep <defining landmarks> aligned." Give each detachable garment, tool or prop a separate study showing its reverse, fastener and fit against the same reference.
2. **Motion and 2D.** "Show <action or expression> from anticipation through contact and recovery in <count> equal cells. Fix <camera, pixel grid, pivot and baseline>. Leave padding for <extreme pose>." Show the interrupted branch separately. For layered scenery, align the horizon, edges and cutouts across planes.
3. **Modular pieces.** "Isolate <one part> on <unit grid>. Show its footprint, profile, mating faces and the joint with <neighbor ID>. Keep <socket and dimensions> fixed across variants." Check corners, ends and moving clearances by assembling the kit.
4. **Material.** "Show <surface and physical span> straight on in diffuse light, with <repeat feature> and no cast shadow." Author coordinated relief and surface masks from shared geometry. Test the tile in motion.
5. **Interface and states.** "At <device size> show <control or game piece> idle, focused, active and unavailable in aligned cells. Preserve <hit area and icon>. Distinguish states by shape as well as color." Set real text in the game and check the longest label.
6. **Play view and effects.** "At <actual camera and aspect>, frame <choice> with <cue, obstacle and outcome> clear at play size." For each effect issue a second prompt. "Isolate <effect> at warning, peak and decay on <compositing background>. Match <origin, timing and extent>. Leave <critical cue> clear."

Check seams, contacts, anatomy where relevant and agreement between views. Validate generated guides against real dimensions, animation and gameplay before reuse.

**From sheet to game**

- **Blockout.** Use `person()`, `PROPS` and `SURFACES` for scale and timing. Follow [art direction](art-direction.md) to source or author finished assets and check them in play.
- **Authorized 3D generator.** With rights and approval for the upload and any cost, send the body and garments **separately** when modular. Body in A-pose, quads if offered, 15,000 to 40,000 triangles, 2K textures. Then Blender: real scale, feet at zero, +Z forward in GLB, clean up holes, hide the skin under clothes, weights copied from body to garment, export GLB. Rig with Mixamo names, or the tool's own rig.
- **Clips.** Cover actual locomotion, the signature action and its interrupted and successful recoveries. Include reactions and hand or facial work for the closest shot.
- **In the game:**

```js
const m = await K.glb('hero.glb', { tall: 1.78 });
const r = K.wear(G.hero, m, { names: { hit: 'slash' }, on: [{ group: (await K.glb('pack.glb', { tall: 0.5 })).group, bone: /spine2/i, at: [0, 0, -0.15] }] });
console.log(r.missing); // clips it could not find
```

The grown body still does the thinking under it, so fights, talk and saves do not change. The creator only changes grown bodies.

## Voices and recorded sound

Write character lines first in `talk.json`. Assign one consistent voice per character, clear any costs and store the recorded lines beside the game. Record the name, voice and licence in `CREDITS.md`. Use `murmur` only for in-game character sounds. Listen for intelligible speech throughout each narrated film.
