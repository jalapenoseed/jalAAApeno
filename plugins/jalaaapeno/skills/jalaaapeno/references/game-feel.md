# Game Feel

AI-built games often feel off because each mechanic is the most literal version of the request: a jump that is exact math, a tutorial that is a wall of text, an attack with no reaction. This skill replaces the literal version with the forgiving, readable one that experienced developers build.

For every one-shot, connect the cue to [both feedback loops](behavior.md). A landing sound confirms contact. Landing speed changes which jump is reachable. Test the next jump with the sound muted, then restore the mix and check whether the cue helps anticipate the choice. Use the equivalent accessible channel for nonvisual play.

## Choose the pass

Follow the user's scope first. Treat the names below as ordinary language, in any case. A request for a review means report only. A request about one mechanic, sound or surface stays focused on that part.

| Request | What to do |
|---|---|
| Game feel | Run the nine checks below. For 3D scenes, include the six rendering checks under “Guide the eye”. Keep the art direction. |
| VISUALS or the six rendering checks | Run the [visual pass](#visual-pass) on one playable scene. Keep controls, physics and audio unchanged. |
| POLISH or GLOWUP | Run the checks and borrow effects from the realism pass in the game's own style. A pixel game can use a three-frame splash and a moving band of reflected pixels. |
| REALISM | Run the realism pass for the scene and its main action. Use the nine checks to protect control and readability. |
| HYPERREALISM or “make it look and feel real” | Start with real references. Run REALISM, then do the photo comparison and motion tests. |

For a visual-only request, leave physics and audio alone. For a physical-only request, go straight to motion and contact. Preserve deliberate arcade tuning unless the user asks to change it. Apply only the steps and completion checks relevant to the selected pass.

## How to run a pass

1. **Play it first.** Run the game and go through the first 60 seconds as a new player, then the main action about ten times. Read the input, camera, combat and HUD code. If it can't be run, say so and work from the code.
2. **Pick the core verb.** Name the one thing the player does most (swing, rope, fly, flip, aim). Fix that before anything else.
3. **Score the nine checks** below as good, weak, missing or doesn't apply. Skipping a check is fine when the genre doesn't want it.
4. **Fix the worst three first,** in the game's own style. Keep every number in one tuning file or block so the user can adjust by feel.
5. **Play it again** and compare. Test on a phone-sized screen with touch if the game supports it.
6. **Report briefly:** what felt wrong, what changed, which numbers to tweak, what was skipped and why.

For a new game, test the decision before amplifying it. Replay the same setup with passive input, the most obvious repeated tactic and a deliberate change in timing or strategy. Record what the player saw and how each result changes the next move. If all three feel interchangeable, tune the rule, risk or reward before adding effects. In a creative toy test whether different intentions produce distinct, controllable results. Use the [one-shot encounter](one-shot.md#build-one-encounter-before-expanding) for the full comparison.

If the user only asks for a review, give the scores and the top fixes and change nothing.

## The nine checks

Numbers are starting points. Tune them by playing.

### 1. Teach through the level, not through text
The opening should make the right action the obvious one, in a place where failing costs nothing. Introduce one idea at a time: safe try, small test, then a twist that combines it with something known.
- Remove "Press X to..." popups where the layout can teach instead.
- Unusual controls, especially touch gestures, may need one small wordless hint, such as a ghost thumb swiping. Show it only until the player does it once.
- Keep a controls page in the pause menu, so nobody gets stuck.

### 2. Forgive near-miss inputs
- **Coyote time:** still allow a jump about 100 ms after leaving a ledge.
- **Input buffer:** remember a press made about 120 ms too early and fire it when it becomes legal.
- Use the same idea beyond jumping: buffer the next attack in a combo, a dodge during recovery, a rope throw or a menu tap.
- Be generous with player attacks and pickups, and slightly stingy with the area where the player gets hurt.
- Something should visibly respond on the very next frame after a press, even if the full action takes longer.

### 3. Make hits land
- **Hitstop:** freeze the action 30 to 80 ms on impact, longer for heavier hits. This is the piece AI usually forgets.
- **Camera kick:** small, scaled to the force, fading fast. Constant shake reads as noise.
- Stack several signals on the same frame: hitstop, sound, flash, particles, knockback, and a pose change on the target.
- Keep light hits light. If everything is huge, nothing is.
- Freeze the simulation, not the input reader, music or menus.

### 4. Warn before enemies strike
Give each attack a wind-up of about 0.4 to 0.6 seconds, with at least two signals: a pose plus a sound or flash. Bigger attacks get longer wind-ups. Off-screen attackers need a sound or an edge cue. Leave a recovery window after the attack, so reading it pays off. The test is whether the player blames themselves for getting hit.

### 5. Put information in the world
Before adding a bar or counter, ask whether the character, weapon or environment could show it: a glowing power cell, a cracked bat, smoke from an engine, a limp.
- Never label the obvious. A health bar does not need the word "health" beside it.
- Keep a plain readout when the player needs an exact number or must read it in a split second.
- On phones, nothing should cover the play area or sit under the thumbs.

### 6. Make luck feel fair
Pure random rolls produce streaks that feel rigged. For crits, loot and rare spawns, let each failure nudge the odds up, and reset on a win. `StreakSafeRoll` below does this and keeps the long-run rate the same.
- If the game displays a percentage, the long-run rate should match it.
- In player-versus-player, give everyone the same rule, or use plain odds.
- In online games, roll and store the streak on the server.

### 7. Guide the eye
Lead players with light, paths, cables, tracks, smoke, animals or sound instead of floating arrows. Things that can be used or can hurt should stand out in brightness from the background, not only in color. Check with a grayscale screenshot: the player, threats and goal should still read at once.

For 3D games, use the [visual pass](#visual-pass) here. Count the result as part of this score. Keep the same nine scores across genres.

### 8. Trust the player
Read every line of text and dialogue in the game. Cut anything that explains a joke, gives away a puzzle, repeats what the picture shows, or praises the player for basics. Leave some things unexplained on purpose: a hidden combo, an easter egg, two systems that interact.

### 9. Then catch the lost player
Players will still miss the glowing door. Add help that rises only when progress stalls:
1. About 20 seconds: a soft pulse, sound or glance toward the goal.
2. About 45 seconds: a clear highlight.
3. About 90 seconds, or three failures: a direct hint.

Reset as soon as they make progress. Watch for real stalling, not exploring, and use longer timers in slow or puzzle games.

Checks 8 and 9 work together: start subtle, and get obvious only for the people who need it.

## Snow contact

On snowy terrain use [Snow and ice](snow.md). Compare a fresh line with a packed one. Sample the same surface for the sole, ski or wheel and the visible track. Use the displaced snow to scale powder, sound and any appropriate handling change. Recheck when the weather turns.

## Visual pass

Run these six checks for VISUALS and as part of 3D game feel, POLISH, GLOWUP, REALISM and HYPERREALISM. For VISUALS, implement and test each applicable step. For a broader pass, use the findings to prioritize fixes. For a review, report only. Keep focused requests narrow and preserve the game's style. If a step doesn't fit the scene or renderer, explain why and move on.

Pick one short route from sun into shade and back. Include repeated props, a moving actor and a clear goal. Record the baseline, then replay the same inputs, camera, seed, sun angle and resolution with one change at a time. Use the project's renderer and existing assets first.

1. **Instancing — 12 Models.** Pick 12 distinct source models that repeat, such as fence posts, rocks or trees. Keep existing placements and collisions intact. For a test scene, place several copies of each with a fixed seed. Use GPU instancing for each compatible mesh, material and level of detail. Group by area so distant groups can be culled. Compare against individual draws at identical placements. Report source models, total instances and measured draw calls separately. Twelve copies of one rock count as one model. If fewer models fit, report the actual count and the shortfall. Check for disappearing props and missing shadows at group boundaries.
2. **PBR Materials (Physically Based Rendering).** Use base color, roughness, metallic and normal inputs. Decode color textures as sRGB and read data maps as linear. Keep painted surfaces and bare metal distinct. Turn the camera past a grazing highlight in sun and shade. Check that rough metal, smooth paint and stone read differently and the surface detail stays attached.
3. **Sun Shadows.** Align a shadow-casting directional light with the visible sun. Check caster and receiver settings on the player, ground and instanced props. Tune shadow range, resolution and bias while walking past a post. Its shadow should meet the base, stay steady as the camera pans and cross the player without flicker.
4. **Dust Particles.** Let sparse motes drift in world space through lit air. On dry ground, emit a short puff at the foot or wheel contact, scaled by impact or slip. Use wind, fade and a particle cap. Replay on wet ground to check that dry puffs stop. Keep the target visible through the busiest burst.
5. **Volumetric Light.** Scatter light through a local volume of haze using the sun's shadow data. Walk behind a pillar and watch it break the beam. Tune density and scattering until detail survives in shade. Check for light leaking through walls and trails after a fast turn. Try lower-resolution fog if needed. Label any simulated shafts as a fallback.
6. **Color Grade.** Save a neutral frame. Set exposure and white balance before adjusting contrast and saturation with the engine's grading controls or a color lookup table. Tone map once and keep the HUD outside the grade. Compare the same bright and dark frames with grading on and off. Preserve highlight detail, readable shadows and the separation of player, threats and goal in grayscale.

Show the matched views and report each result as changed, already working, skipped or unverified. Include the instancing counts and compare frame times on the same device. If a layer hurts visibility or exceeds the frame budget, reduce its cost or remove it and replay. State which measurements are unavailable.

## Realism and hyperrealism

Pick one playable moment the player will repeat, such as a boot landing in a puddle. Record the same short approach, contact and recovery before and after. Keep camera path, inputs, seed, time of day and output size fixed for each comparison. Capture a normal gameplay view as well as a close view. Check the busiest part of the route on the target device.

For **HYPERREALISM**, start with real photos of the subject in similar light and a motion or sound reference where available. Match viewpoint, field of view, horizon, scale and exposure first. Pick the three differences that most give the game away. Work on those in the order below, skipping effects the scene cannot show.

### 1. Plain blocks and light

Use a temporary neutral gray material or a lighting view. Check human scale, silhouettes, ground contact and the direction of shadows. Fix a floating foot, oversized stone or impossible camera height here. Restore the art before tuning materials. Use a consistent linear lighting workflow, HDR lighting where supported and one final tone map. Decode base color as sRGB and read normal, roughness, height and occlusion maps as linear data.

Use this route for the [visual pass](#visual-pass). Check instancing and PBR as you restore surfaces, then shadows, particles, volumetric light and the grade as you tune light and air. Reuse the same replay for the performance check.

### 2. SKIN — surfaces

| What gives it away | What to try |
|---|---|
| Repeated rocks or stretched cliffs | Measure shapes against approved scans or multi-view references, then author original geometry and maps. Remove baked lighting from base color. Match texture scale in world units. Use triplanar mapping on steep slopes and seeded procedural noise shared by color, height and roughness. Anchor detail to moving objects so it stays put. |
| A flat silhouette or sparkling grit | Bevel exposed edges. Use displacement where a profile or shadow actually changes. Derive normal maps from the same height field and fade fine detail with distance. |
| Everything looks plastic | Paint roughness maps around water, touch and wear. Place dust in seams, stains below drains and scratches along the direction of use. Keep clean areas. |
| Wax, skin or leaves look opaque | Use subsurface scattering for thin, translucent material. For leaf translucency, check the backlit side against the sun, keeping veins and overlapping shadows visible. |
| Metallic flake paint looks flat | Give the tinted base, varied flake normals and smooth clear coat separate responses. Check that highlights travel as the camera moves. Blend unresolved flakes into roughness at a distance. |

Generate fresh materials from the reference observations in the materials guide. Keep source textures and scans out of the build. Record the source and usage terms of any additions. Keep reference photos and assets without redistribution permission out of published packages.

### 3. GLOW — light and air

- Ground objects with contact shadows and tight ambient occlusion on indirect light. Keep direct light clear. Let soft directional shadows widen away from contact. Look for bounce color from nearby surfaces.
- For dynamic reflections, start with a local probe and test a moving object. For flat water, try a clipped planar reflection, distorted by ripples. Increase reflection at grazing angles with Fresnel. Project moving caustics only onto submerged surfaces reached by sunlight.
- Let a backlight pick out silhouettes with a subtle Fresnel rim. Use volumetric fog to separate distance layers. Add drifting dust and god rays only where a light source, an obstruction and visible air line up. Check that enemies still read against the brightest patch.
- Match lens exposure and focus to the reference. Use bloom, grain and depth of field sparingly. Keep the play area, aiming point and HUD legible. Compare traced light with a cheaper baked or probe solution when supported.

### 4. WIGGLE — motion and contact

For continuous motion, start with the forces the player can feel. On a banked turn, check whether the path and speed change with the maneuver. Drive wind sound and fabric from airspeed relative to the wind. Pass close to a wall, then fly the same line in the open. A brief reflected sound can sell proximity without a collision or a camera jolt.

For impacts, follow a single contact from simulation to screen and speakers. Reuse the game's physics tick and collision events. Capture time, world point, outward unit surface normal, surface type and relative velocity just before contact.

- **Separate a slam from a scrape.** With the normal pointing from the surface toward the actor, use `v = actorVelocityAtPoint - surfaceVelocityAtPoint`. Closing speed is `max(0, -dot(v, normal))`. Sliding speed is the length of `v - normal * dot(v, normal)`. Use the solver's normal impulse or closing speed for the thump and compression. Use sliding speed under load for the scrape. Do not add a second impulse to a solved collision.
- **Give the body weight.** Test a gentle touch, a glancing hit and a hard stop. Match visible edges to collision shapes. Sweep fast objects through thin obstacles if they tunnel. Plant feet through contact, compress on landing and let the body settle. Keep steering responsive. In multiplayer, reconcile predicted feedback with the confirmed event so it fires once.
- **Move the world.** Scale splash particles by impact and depth. Launch droplets from the contact, let gravity return them and start ripples where they land. Use the same wind for foliage and cloth simulation. Pin cloth at attachments and use cheaper motion at distance.
- **Place the sound.** Trigger the surface sound and first visible reaction from the same event. Layer a short attack with a material-specific tail. Pan from the contact point, vary samples and fade sustained slides with speed. Play one landing per contact, even if several colliders report it. Keep important warning sounds clear.
- **Move the camera.** Anchor the view to the character or vehicle. Let acceleration drive a small, damped response that settles at rest. Keep aim independent of cosmetic motion. Make roll, shake and motion blur optional. Keep blur off the HUD and aiming point. Retest with those effects disabled.

**Try the puddle twice.** Step gently, then land hard at the same spot. The hard landing should compress the leg further, throw more water and produce a stronger wet impact. Slide sideways through the puddle. Expect a trailing spray and a sustained swish without another heavy landing. Replay on dry stone. The weight should carry over while the wet effects disappear.

### 5. NITRO — keep it playable

Use the project's renderer and inspect its version before choosing a feature. For Three.js, try an environment probe, a physical material and a scaled reflection target. For Godot, check the active renderer before choosing reflection probes, volumetric fog or GPU particles. For Unreal, compare Lighting Only with the final view and test the relevant reflection, Niagara and Chaos Cloth settings at the shipping quality level.

1. Toggle one change at a time on the same replay. Drop effects that cost time without a visible or audible improvement. Inspect for shimmer, sliding textures, shadow pops, clipping and repeated sounds at full speed and in slow motion.
2. Compare noon, sunset and overcast light where applicable. Check in grayscale and with sound muted that the player can still see the threat and the way forward.
3. Measure frame time before and after on the same route. Use the game's budget, typically 16.7 ms at 60 fps. Report the device and slow frames as well as the average. If GPU limited, try half-resolution reflections and fog, shorter shadow range, fewer distant noise layers and simpler cloth. Protect input and physics timing.
4. For **HYPERREALISM**, mix one unlabelled gameplay screenshot with four comparable real photos at the same crop and size. Ask a viewer which one is rendered and what gave it away. Fix that clue and repeat with a fresh frame. If references or a viewer are unavailable, report the blind test as pending. A self-review is useful evidence of flaws, but cannot establish a blind pass.
5. Show the matched frames and describe the change in motion and sound. State what was measured, what remains untested and which controls adjust the result. When the game cannot run, give a code review and a replay plan. Never claim an unseen frame, an unheard cue or an unmeasured frame rate.

## Keep it comfortable
- Add settings for screen shake (including off) and reduced flashing. Never flash the screen more than three times a second.
- Don't rely on color or sound alone for anything important.
- Support left-handed play: remappable keys, and a mirrored touch layout.
- Target 60 fps unless the game sets a different budget. Dropped frames ruin feel more than any missing effect, so cut particles before responsiveness.

## Fit it to the game

| Kind of game | Put first | Go easy on |
|---|---|---|
| Brawlers and fighters | Hitstop, combo buffering, wind-ups, distinct weight per move | Shake on every light hit |
| Shooters and side-scrollers | Coyote time and buffering, enemy wind-ups, contrast against busy backgrounds, ammo shown on the weapon | Hitstop on rapid fire or continuous flame; use a tiny kick or none |
| Racing | Steering response, camera and field-of-view speed cues, impact on collisions, warning of turns | Freezing the whole race; keep hitstop very short |
| Flying and gliding | Instant control response, near-miss wind and sound, warning of turbulence and obstacles, eye-leading terrain | Shake that hides the horizon |
| Ropes, grapples and fishing | Loop-throw buffering, a readable swing rhythm, a real jerk when the rope goes tight, a tell before the target breaks away | Meters on screen; let the rope and the character show it |
| Pinball | Flippers with no added delay, sound and light on every contact, a readable ball | Hitstop on the ball in normal play; save it for jackpots |
| Cozy | Soft sounds and animation on every touch, guiding by light and animals, world-based information | Shake, hitstop, pressure, stall hints that nag |
| Online RPG | Instant local reaction to a click, wind-ups, clear item contrast, server-side luck | Changing the server clock for hitstop; softening rules the designer made harsh on purpose |
| Story and exploration | Movement that feels good in itself, light and reflections as guides, trust the player | Hints that explain the story or make a companion a help button |
| Puzzle | Teaching by layout, immediate visual result, stall hints that point to a place and not the answer | Text that solves it, short timers |
| Learning games | World reacts to a right answer, hints as questions before answers, repeat later what was missed | Cutting the teaching itself; only cut wording that doesn't teach |
| Text games | Rhythm of the text, a short pause before a big hit, color and sound per action, fair luck | Screen effects standing in for good writing |

The game's current files and the user's latest instructions win over this table.

## Starter code

TypeScript for browser games. Port the same logic to Godot, Unreal or Roblox, and use the engine's own feature where one exists.

```ts
export class Feel {
  freeze = 0; trauma = 0;
  shakeScale = 1; // settings slider, 0 = off
  hit(power: number) { // 0 = light, 1 = heaviest
    this.freeze = Math.max(this.freeze, 0.03 + 0.05 * power);
    this.trauma = Math.min(1, this.trauma + 0.2 + 0.5 * power);
  }
  step(dt: number) { // real dt in, simulation dt out
    this.trauma = Math.max(0, this.trauma - 1.8 * dt);
    const held = Math.min(this.freeze, dt);
    this.freeze -= held;
    return dt - held;
  }
  offset(t: number, maxPx: number) { // add to the camera at draw time only
    const s = this.trauma ** 2 * this.shakeScale * maxPx;
    return { x: s * Math.sin(t * 61), y: s * Math.sin(t * 47 + 2) };
  }
}

// Pass grounded = false while moving upward, or a jump can fire twice.
export class JumpAssist {
  coyote = 0; buffer = 0;
  update(dt: number, grounded: boolean, pressed: boolean) { // true = jump now
    this.coyote = grounded ? 0.1 : Math.max(0, this.coyote - dt);
    this.buffer = pressed ? 0.12 : Math.max(0, this.buffer - dt);
    if (this.buffer <= 0 || this.coyote <= 0) return false;
    this.buffer = this.coyote = 0;
    return true;
  }
}

function averageRate(c: number) {
  let alive = 1, tries = 0;
  for (let n = 1; alive > 1e-9; n++) { tries += alive; alive *= 1 - Math.min(1, c * n); }
  return 1 / tries;
}
// Same long-run rate as p (above 0, up to 1), without long droughts.
// Keep one instance per player and per kind of roll.
export class StreakSafeRoll {
  c = 0; fails = 0; rng: () => number;
  constructor(p: number, rng: () => number = Math.random) {
    this.rng = rng;
    let lo = 0, hi = p;
    for (let i = 0; i < 40; i++) {
      this.c = (lo + hi) / 2;
      if (averageRate(this.c) < p) lo = this.c; else hi = this.c;
    }
  }
  roll() {
    const won = this.rng() < this.c * (this.fails + 1);
    this.fails = won ? 0 : this.fails + 1;
    return won;
  }
}
```

Each frame: read input, call `simDt = feel.step(realDt)`, update the world with `simDt`, then draw with `feel.offset(...)`. Reading input before the freeze means presses made during hitstop still count.

## Done when
- A new player gets through the first minute without reading instructions.
- The core verb feels good with nothing else going on.
- Every hit taken had a visible warning.
- No on-screen text explains something the player can already see.
- The tuning numbers sit in one place, and the report names the ones worth playing with.
- For the visual pass, account for all six checks, the model and instance counts, draw calls, frame times and any untested effects.
- For realism, the same action looks and sounds consistent from approach through recovery. Report the results of the replay, frame-time check and any requested photo comparison, including missing evidence.
