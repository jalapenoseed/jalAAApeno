# From a design sheet to a playable asset

Choose the [visual target and asset source](art-direction.md) first. Compare the imported candidate against that target on the same playable route before expanding the kit.

Use a new folder for every candidate. Keep research, private work files and credentials outside the game root. Only the approved runtime files belong there. Set a budget per asset, including maximum instances, triangle count, map size, clips and screen coverage. Keep a source scene in metres, a visible-only export collection, meaningful object names and one versioned export per variant.

## Asset Forge

If the open-source [Asset Forge core](https://github.com/jalapenoseed/asset-forge) is available, use its configured workspace. Check its local README and run `npm run doctor` there. On a new setup, `npm run smoke` checks the Blender path with a cube. Open the worker and viewer through `npm start`. The optional CLI planner needs its own setup. Respect the current project's tool choices and cost limits.

1. Create a job with the asset brief, dimensions in Blender axes, triangle and image budgets and scale landmarks. Supply only the authorized project references from the material pass. Generate the materials for this job. Keep any unrelated collections disconnected.
2. Inspect the plan for parts, sockets, pivots and repeating interfaces. Build one test pair before expanding a kit. Keep the job ID with the asset version in the project notes.
3. Run technical validation on the actual GLB. Inspect the model at eight angles, from the player's normal camera and one close-up against the references. Exercise the full motion range with and without attachments. Recheck the exported bytes after any repair. Record the visual decision and honor the owner's reuse permissions.
4. Export only the chosen version. If Forge is absent, carry the same checklist through Blender directly. Do not copy a Forge data directory, historic jobs, private generators or library files into a game or this skill.

## Blender

Match front, side and overhead silhouettes at a fixed orthographic scale. Work large forms first. Test the assembled bounds and pivots before bevels, UVs and detail. Apply object scale before binding the skeleton. Keep a stable root, separate deform bones, consistent sockets and an in-place locomotion set unless the controller owns root motion. Check hard-surface hinges and a minimum of three combinations of clothes, skin masks and held gear. Check hands, collar, cape, shield, ankle and ground at contact and during recovery. Repair weights or clearance in the source scene.

Prepare an export-only scene with visible parts, required armatures and the intended actions. Include modifiers in the delivered mesh where appropriate. Set the first frame to the reference pose. Use the project's actual budgets. Turn the Blender Python exit code on so validation failures interrupt the build.

```sh
blender -b --disable-autoexec work/hero.blend --python-exit-code 1 --python <skill>/scripts/blender_export.py -- build/Hero-v3.glb --uv --rig --clip Idle --clip Walk --clip Attack --size .7 .5 1.8 --max-triangles 42000 --max-texture 2048
blender -b --factory-startup --python-exit-code 1 --python <skill>/scripts/blender_export.py -- build/Hero-v3.glb --check --rig --clip Idle
```

Replace example sizes with measured X, Y, Z extents in metres. Omit the rig and clip flags on static props. The first command exports, then clears the background process and imports the GLB into a blank session. The second checks an existing export. Read the `JAL_GLB` JSON line for bounds, image sizes, instance triangle count, clips, skin count, UV and weight issues. Treat a missing normal map, wrong bind pose, self-intersection, sliding foot or reversed socket as a separate visual failure even after a clean report. Check front orientation and scale in the destination. Use the `K.glb` and `K.wear` example in the design guide for browser characters. Make a real contact replay in the engine.

## Unreal Editor import

Enable Python Editor Script Plugin, Editor Scripting Utilities and Interchange support for glTF in the project. Run the editor on a working copy with a **fresh** content destination. Example in PowerShell with the editor, project, skill and GLB paths set explicitly.

```powershell
$env:JAL_GLB = (Resolve-Path '.\build\Hero-v3.glb').Path
$env:JAL_DEST = '/Game/Prototypes/Hero_v3'
$env:JAL_RIG = '1'
$script = (Resolve-Path "$skill\engines\unreal\import_glb.py").Path
& $editor $project "-ExecutePythonScript=$script"
```

Set `JAL_RIG=0` for static assets. The editor script imports into that new folder, saves the imported assets, checks the mesh type and logs `JAL_IMPORT`. Check the editor output log for failures and partial imports. Keep the prior version until the candidate passes. If the Interchange configuration cannot import the skin or clips, export FBX with the same skeleton and verify in the editor. Check animation tracks, root, collision and centimetre scale. Connect movement in the native controller, build the game target and play the same route before calling the port verified.

[Editor scripting](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python) · [Import task properties](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/AssetImportTask)
