# Other engines, and outside tools

Run `scripts/doctor.mjs` first. If the engine is missing, tell the user what it is for, how big it is and how to get it, and offer to make the browser version now. It is the quickest way to find out whether the game is any good, and GDD, sheets, GLBs, numbers and lines all carry over.

Order is the same everywhere: design, grey-box at real size, light, geometry, surfaces, motion, effects, feel, proof. Check an engine's current documentation before using an API you are not sure of. Never say a build works before it has been built and opened.

| | Unreal 5 | Godot 4 | Unity 6 (URP) | Roblox |
|---|---|---|---|---|
| Units | 1 = 1 cm, multiply by 100 | 1 = 1 m | 1 = 1 m | 1 stud is about 0.28 m |
| Light | Sky Atmosphere, Directional, Sky Light, Height Fog, Auto Exposure | WorldEnvironment with PhysicalSky, SDFGI, volumetric fog, AgX | Volume, HDRP or URP sky, SSAO | Lighting Future, Atmosphere |
| Surfaces | one master material with instances | ORMMaterial3D or a shader | Lit Shader Graph | MaterialVariant |
| Moving | Character Movement: `CoyoteTime` in code, Enhanced Input | CharacterBody3D | CharacterController | Humanoid |
| Feet | Control Rig foot IK | SkeletonIK or a modifier | Animation Rigging | built in |
| Hitstop | Custom Time Dilation on the two actors | `Engine.time_scale` for a moment | `Time.timeScale` for a moment | animation speed 0 for a moment |
| Cloth, sparks | Chaos Cloth, Niagara | SoftBody3D or bones, GPUParticles3D | Cloth, VFX Graph | none, ParticleEmitter |
| Shaders for looks | post process material | full-screen quad | Renderer Feature | little |
| Proof | Automation tests, `-game` screenshots | `--headless` and `--write-movie` | PlayMode tests | Studio only |

**On an older card (GTX 1050 Ti and the like):** in Unreal turn off Lumen and virtual shadow maps, use cascaded shadows, baked or simple sky light, screen-space occlusion and a resolution scale. Measure before and after each change.

**Numbers to carry over:** everything in `TUNE` and `WEAPONS`. Times stay the same, distances take the engine's units.

**Files:** GLB goes into Godot and Unity directly (Unity needs glTFast), into Unreal through Interchange. FBX for skeletons in Unreal if GLB gives trouble. Textures: base colour in sRGB, everything else linear. Unreal and DirectX flip the green of a normal map.

**Real SNES look:** 256 x 224, 15 colours to a tile palette, 8 x 8 tiles, sprites up to 64 pixels, four frames of walk, music in eight voices. A sprite-stacking skill turns four views into something that rotates.

## GitHub

Only on a yes, and private unless they say otherwise:

```
git init && git add -A && git commit -m "Grey-box you can walk through"
gh auth status || gh auth login
gh repo create <name> --private --source=. --push
```

First a `.gitignore`: `node_modules`, `shots`, `*.frames`, `.env`, engine caches (`Binaries Intermediate Saved DerivedDataCache`, `.godot`, `Library Temp`). Git LFS for files over 50 MB. One commit for each stage, with a picture in `previews/` and one line in the README, so the history shows the game growing. Look at what is staged before every push. Never push keys.
