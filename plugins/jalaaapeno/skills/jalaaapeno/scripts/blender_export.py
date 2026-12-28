"""Background-only Blender export and clean import check. See references/production.md."""
import argparse
import json
import math
from pathlib import Path
import struct
import sys
import bpy


def inspect(path, args):
    with path.open("rb") as f:
        magic, version, size, count, kind = struct.unpack("<4sIII4s", f.read(20))
        if (magic, version, size, kind) != (b"glTF", 2, path.stat().st_size, b"JSON"):
            raise ValueError("Invalid GLB header")
        model = json.loads(f.read(count))
    errors, warnings = [], []
    if any("uri" in obj for group in ("buffers", "images") for obj in model.get(group, [])):
        errors.append("Use a self-contained GLB")
    # Reload the delivered bytes into an empty session, with no access to source datablocks.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if "FINISHED" not in bpy.ops.import_scene.gltf(filepath=str(path)):
        raise RuntimeError("GLB import failed")
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    low, high = [math.inf]*3, [-math.inf]*3
    triangles = meshes = 0
    missing_uv, empty_weights = set(), set()
    for instance in graph.object_instances:
        ob = instance.object
        if ob.type != 'MESH':
            continue
        mesh = ob.data
        meshes += 1
        triangles += sum(len(p.vertices)-2 for p in mesh.polygons)
        if not mesh.uv_layers:
            missing_uv.add(ob.name)
        rig = ob.find_armature()
        deform = {v.index for v in ob.vertex_groups if rig and v.name in rig.data.bones}
        for vertex in mesh.vertices:
            if rig and not any(g.weight > 0 and g.group in deform for g in vertex.groups):
                empty_weights.add(ob.name)
            for i, x in enumerate(instance.matrix_world @ vertex.co):
                if not math.isfinite(x):
                    raise ValueError("Nonfinite vertex in " + ob.name)
                low[i], high[i] = min(low[i], x), max(high[i], x)
    if not triangles:
        raise ValueError("No renderable triangles after import")
    if empty_weights:
        errors.append("Unweighted skinned vertices in " + ", ".join(sorted(empty_weights)))
    if missing_uv:
        (errors if args.uv else warnings).append("Missing UVs on " + ", ".join(sorted(missing_uv)))
    images = [list(im.size) for im in bpy.data.images if im.source == "FILE"]
    if any(min(d) < 1 or max(d) > args.max_texture for d in images):
        errors.append("Image unreadable or over budget")
    dims = [b-a for a,b in zip(low,high)]
    if args.size and any(abs(x-y)>max(.005, .05*y) for x,y in zip(dims,args.size)):
        errors.append("Size outside 5% or 5 mm tolerance in Blender XYZ")
    if triangles > args.max_triangles:
        errors.append("Triangle budget exceeded")
    clips = [a.get("name","") for a in model.get("animations",[])]
    skins = len(model.get("skins",[]))
    if args.rig and (not skins or not bpy.data.armatures or
                     not any(o.type=='MESH' and o.find_armature() for o in bpy.context.scene.objects)):
        errors.append("Missing skinned mesh or armature")
    for clip in args.clip:
        if not any(clip.casefold() in name.casefold() for name in clips):
            errors.append("Missing clip " + clip)
    return dict(meshes=meshes, triangles=triangles, sizeMeters=dims, minMeters=low,
                images=images, skins=skins, clips=clips, errors=errors, warnings=warnings)


def main():
    if not bpy.app.background:
        raise RuntimeError("Use a disposable Blender background process")
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path, help="New .glb output path, or existing .glb with --check")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--uv", action="store_true")
    parser.add_argument("--rig", action="store_true")
    parser.add_argument("--clip", action="append", default=[])
    parser.add_argument("--size", nargs=3, type=float)
    parser.add_argument("--max-triangles", type=int, default=100000)
    parser.add_argument("--max-texture", type=int, default=4096)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    path = args.output.resolve()
    if path.suffix.lower() != ".glb":
        parser.error("Choose a .glb file")
    if not args.check:
        if path.exists():
            parser.error("Choose a new versioned output path")
        path.parent.mkdir(parents=True, exist_ok=True)
        result = bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB",
            use_visible=True, export_cameras=False, export_lights=False,
            export_yup=True, export_skins=True, export_animations=True)
        if "FINISHED" not in result:
            raise RuntimeError("GLB export failed")
    report = inspect(path,args)
    print("JAL_GLB " + json.dumps(report, allow_nan=False))
    if report["errors"]:
        raise RuntimeError("Export checks failed. Inspect JAL_GLB in the log.")


if __name__ == "__main__":
    main()
