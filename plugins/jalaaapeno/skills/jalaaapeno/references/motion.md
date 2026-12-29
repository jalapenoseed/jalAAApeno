# Motion, contact and the camera

Use this pass for movement, impacts, touch controls and filming a playable action. Pick one repeatable route with a small input, a full turn, a release, an impact and a recovery. Save the seed, input timestamps and physics step. Compare the same run in portrait and landscape before and after each change. Treat the numbers below as starting points for tuning.

## Make a small input visible

- Give touch its own response curve. Centre a virtual stick under the first thumb. For displacement divided by reach, take the magnitude, subtract a 0.045 dead zone, divide by 0.955, clamp to 0–1, raise to 1.22 and restore direction. Let half the signal through immediately and ramp to full over 70 ms while resolving a flick. Keep drift compensation on physical sticks. Mirror controls and clear held actions on focus loss.
- Try a 2 px rest, 14 px nudge and 50 px sweep over 100 ms at 66 px reach. Log time to first visible pose change, 90% response and release. Aim for no drift, a visible lean within 130 ms on the nudge and full control at the edge. Test a flick during recovery. Buffer one valid action and consume it once. Clear stale requests after rewind or respawn.

## Preserve motion across states

- Anchor hands, feet and rails to the moving support. Show a weight shift, grip, compression and release from an angle that shows the contact. Inherit velocity at the departure point, including platform rotation. Detect lost support **before** projecting speed onto the next slope. Keep the outgoing tangent through a lip. Log velocity one tick on each side and account for gravity, impulses and drag.
- Sweep the body and equipment through the first moments of the new state. Allow steering immediately. Gate deployment on actual clearance. Cut away geometry that blocks the view. Keep the player's chosen view through the change.
- On landing, drive knee compression and recovery with speed into the surface. Carry remaining lateral speed into a slide or run. When terrain detail differs from the collision mesh, correct the visible foot placement separately with a bounded offset. Check a seam, steep slope and moving support frame by frame.

## Frame the cause

- Follow [the still camera](screen.md). It tracks the player's position and holds its angle and distance. Ease position with `1 - exp(-rate * dt)`, with seconds as the time unit. Fit the threat, the player and the next goal by choosing a wide enough fixed framing and by placing the action, instead of moving the view to them. Vehicles and flight use a chase view locked to the path, with a steady horizon. Respect manual aim and first-person control.
- Count frames where the threat is visible during its windup **and** frames where the goal stays visible. Check occlusion and HUD overlap as well as screen bounds. Compare both counts on the same replay. For sustained wrong-way travel, strengthen an existing landmark cue after 2.5 s, enlarge it after 6 s and add a single short hint around 11 s. Reset as soon as the player corrects course. Keep general quest hints on their own timer.

## Let the surface answer

- Emit from the loaded edge or contact point. Separate fast ballistic grains, drifting mist and a low lingering trail. Scale them with speed and slip, switch sides during a turn and stop emission in the air. Add one landing burst from the impact event. Check near-camera fades and shaded ground. Halve density first on slower devices.
- Drive wind with relative airspeed. Use left and right clearance to shape short reflections and pan a passing wall. Let the wind fall away when a canopy opens. Send the same contact event to pose, sound, optional haptics and camera. Test with audio muted and haptics disabled independently.
- Try 28 ms of hitstop on a scrape and up to 85 ms on a heavy collision. Suppress repeated light stops for about 320 ms. Keep polling input, advancing audio and decaying camera effects on real time. In multiplayer keep authoritative simulation running. Offer reduced shake, flash and field-of-view changes.

## Prove the result

- Record contact events, actor transforms and sound cues on one clock. When rewinding, truncate the abandoned future and clear particles. Compare live and replayed takeoff, hit and landing. Use a speed readout in review footage to expose discontinuities. Remove debug overlays from the release cut.
- Loop three different scenes and return to the first twice. Check that texture, mesh and memory counts plateau. Release unreferenced scene resources after the next scene renders. Drop CPU image data only when it can be restored. Test a lost graphics context and a background/resume cycle.
- For adaptive quality, sample sustained frame cost over about 90 frames. Space changes by at least three seconds and restore detail on a cut or pause. Keep the HUD crisp. Report measured frame times with device and settings, and label simulated touch tests separately from hands-on phone tests.
