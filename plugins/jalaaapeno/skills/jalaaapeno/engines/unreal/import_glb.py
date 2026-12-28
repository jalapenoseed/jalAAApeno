"""Run inside Unreal Editor with JAL_GLB and JAL_DEST set. Use an empty package path."""
import os
from pathlib import Path
import re
import unreal


def run():
    source = Path(os.environ["JAL_GLB"]).resolve(strict=True)
    target = os.environ["JAL_DEST"].rstrip("/")
    if source.suffix.lower() != ".glb" or not re.fullmatch(r"/Game/(?:[A-Za-z0-9_]+/)*[A-Za-z0-9_]+", target):
        raise ValueError("Choose a GLB and a new /Game/... folder")
    if unreal.EditorAssetLibrary.does_directory_exist(target):
        raise FileExistsError("Choose a fresh destination " + target)
    task = unreal.AssetImportTask()
    for key, value in dict(filename=str(source), destination_path=target, automated=True,
                           replace_existing=False, save=True).items():
        task.set_editor_property(key, value)
    unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    paths = list(task.get_editor_property("imported_object_paths"))
    objects = [unreal.EditorAssetLibrary.load_asset(str(path)) for path in paths]
    types = [obj.get_class().get_name() for obj in objects if obj]
    required = {"SkeletalMesh"} if os.getenv("JAL_RIG") == "1" else {"StaticMesh", "SkeletalMesh"}
    if not required.intersection(types):
        raise RuntimeError("Import did not return a required mesh. Check Interchange and the import log.")
    unreal.log("JAL_IMPORT " + str(list(zip(paths, types))))


if __name__ == "__main__":
    run()
