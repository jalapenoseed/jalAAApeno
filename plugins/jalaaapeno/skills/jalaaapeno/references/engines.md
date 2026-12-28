# Other engines, and outside tools

Run `scripts/doctor.mjs` first. Continue the native source if the editor is missing. Identify what still needs an editor and keep browser checks separate. See the production guide for the Blender exporter and Unreal Editor importer.

Order is the same everywhere: design, grey-box at real size, light, geometry, surfaces, motion, effects, feel, proof. Check an engine's current documentation before using an API you are not sure of. Never say a build works before it has been built and opened.

| | Unreal 5 | Godot 4 | Unity 6 (URP) | Roblox |
|---|---|---|---|---|
| Units | 1 = 1 cm, multiply by 100 | 1 = 1 m | 1 = 1 m | 1 stud is about 0.28 m |
| Light | Sky Atmosphere, Directional, Sky Light, Height Fog, Auto Exposure | WorldEnvironment with PhysicalSky, SDFGI, volumetric fog, AgX | Volume, HDRP or URP sky, SSAO | Lighting Future, Atmosphere |
| Surfaces | one master material with instances | ORMMaterial3D or a shader | Lit Shader Graph | MaterialVariant |
| Moving | Character Movement and Enhanced Input | CharacterBody3D | CharacterController | Humanoid |
| Feet | Control Rig foot IK | SkeletonIK or a modifier | Animation Rigging | built in |
| Hitstop | Hold the two local poses | Pause local AnimationPlayer | Hold local Animator pose | Pause local animation track |
| Cloth, sparks | Chaos Cloth, Niagara | SoftBody3D or bones, GPUParticles3D | Cloth, VFX Graph | none, ParticleEmitter |
| Shaders for looks | post process material | full-screen quad | Renderer Feature | little |
| Proof | Automation tests, `-game` screenshots | `--headless` and `--write-movie` | PlayMode tests | Studio only |

**On an older card (GTX 1050 Ti and the like):** in Unreal turn off Lumen and virtual shadow maps, use cascaded shadows, baked or simple sky light, screen-space occlusion and a resolution scale. Measure before and after each change.

**Numbers to carry over:** everything in `TUNE` and `WEAPONS`. Times stay the same, distances take the engine's units.

**Files:** GLB goes into Godot and Unity directly (Unity needs glTFast), into Unreal through Interchange. FBX for skeletons in Unreal if GLB gives trouble. Textures: base colour in sRGB, everything else linear. Match the importer’s normal convention. Flip green once if converting OpenGL normals to DirectX and the importer leaves them unchanged. Check a raised bevel in moving light.

For true pixel art, follow the bundled sprite stacking instructions in `SKILL.md`.

## Native movement adapters

Copy the target file from the skill's `engines/` directory. Use one instance per character in an existing movement controller. Latch a **press edge** until the next movement tick, then clear that input flag. Feed a nonnegative simulation clock in seconds. Call every tick even without input. Replace any existing jump binding to avoid double launches. Reset the instance and clear pending input on respawn, lost focus, teleports, blocked controls or leaving the supported movement mode.

All four adapters match the template's default 100 ms of coyote time and 130 ms input buffer. A launch consumes both windows and requires an airborne sample before the floor can rearm it. Keep gravity and collision response in the controller. If a ceiling completely blocks a launch, explicitly reset after verifying grounded contact. These helpers cover movement timing. Build and test the rest of the game in its target engine.

### Unreal 5

Include `engines/unreal/JalJump.h` in the character header before its generated header. Add `FJalJump Assist;`, `double SimTime = 0;` and `bool bJumpEdge = false;` as members. Bind the jump action's Enhanced Input `ETriggerEvent::Started` to a handler that sets the edge. Set Character Movement's Jump Z Velocity to 510 cm/s for the template speed. In the character's enabled Tick after Super, use

```cpp
SimTime += DeltaSeconds;
Assist.Apply(*this, SimTime, bJumpEdge);
bJumpEdge = false;
```

For networked games record the edge and timing state in predicted movement and validate on the server. Do not trust a client launch.

### Godot 4

Copy `engines/godot/jal_jump.gd` to `res://` and map a jump action. In a CharacterBody3D script, add gravity before the call and move once afterwards.

```gdscript
var assist = preload("res://jal_jump.gd").new()
var sim_time := 0.0

func _physics_process(delta: float) -> void:
    sim_time += delta
    if not is_on_floor():
        velocity.y -= 15.5 * delta
    assist.apply(self, sim_time, Input.is_action_just_pressed("jump"))
    move_and_slide()
```

### Unity

Copy `engines/unity/JalJump.cs` under Assets. Keep a `readonly JalJump assist = new JalJump();` field and latch the input action's started event. In the tick that calls CharacterController.Move, apply gravity to the controller's vertical speed first.

```csharp
assist.Apply(controller, Time.timeAsDouble, jumpEdge, ref verticalSpeed);
jumpEdge = false;
controller.Move((planarVelocity + Vector3.up * verticalSpeed) * Time.deltaTime);
```

### Roblox

Place `engines/roblox/JalJump.lua` as a ModuleScript named JalJump next to a custom controller. Keep `local assist = require(script.Parent.JalJump).new()` and `local simTime = 0` outside the callback. Latch the action on Begin. Run this inside PreSimulation with the physics step, on the assembly owner. Use a speed in studs per second tuned to the experience's gravity.

```lua
simTime = simTime + dt
assist:apply(humanoid, simTime, jumpEdge, 18.2)
jumpEdge = false
```

### Verify

Walk off an edge and press at 99 ms, then repeat at 101 ms. Only the first should launch. Press 120 ms before landing, then 140 ms before landing. Only the first should fire. Test holding, switching focus and hitting a low ceiling. Match the time by simulation tick when frame intervals are coarse. In the source repository, `python3 tests/native.py` checks timing on available language runtimes. Separately build and run the target scene to check engine bindings.

## GitHub

Only on a yes, and private unless they say otherwise:

```
git init && git add -A && git commit -m "Grey-box you can walk through"
gh auth status || gh auth login
gh repo create <name> --private --source=. --push
```

First a `.gitignore`: `node_modules`, `shots`, `*.frames`, `.env`, engine caches (`Binaries Intermediate Saved DerivedDataCache`, `.godot`, `Library Temp`). Git LFS for files over 50 MB. One commit for each stage, with a picture in `previews/` and one line in the README, so the history shows the game growing. Look at what is staged before every push. Never push keys.
