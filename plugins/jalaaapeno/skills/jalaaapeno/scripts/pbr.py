"""Pack newly authored material maps. Python 3.9+, NumPy and Pillow."""
import argparse
import json
import math
from pathlib import Path
import tempfile

import numpy as np
from PIL import Image


def arguments():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path, help="input directory with albedo.png and height.png")
    p.add_argument("target", type=Path, help="new output directory")
    p.add_argument("--size", nargs=2, type=float, required=True, metavar=("WIDTH_M", "HEIGHT_M"))
    p.add_argument("--relief-mm", required=True, type=float, help="black to white displacement")
    p.add_argument("--bump-mm", type=float, default=0, help="additional normal-only bump.png amplitude")
    p.add_argument("--roughness", type=float, default=0.65, help="fallback for missing roughness.png")
    p.add_argument("--metalness", type=float, default=0, help="fallback for missing metalness.png")
    p.add_argument("--unique", action="store_true", help="clamp edges for a unique UV layout")
    p.add_argument("--strict-seams", action="store_true", help="fail on suspicious wrap discontinuities")
    a = p.parse_args()
    if not all(math.isfinite(x) and x > 0 for x in a.size):
        p.error("--size must contain two positive, finite dimensions in metres")
    if not all(math.isfinite(x) and x >= 0 for x in [a.relief_mm, a.bump_mm]):
        p.error("amplitudes must be finite and nonnegative")
    if not all(0 <= x <= 1 for x in [a.roughness, a.metalness]):
        p.error("roughness and metalness must be within [0, 1]")
    if a.unique and a.strict_seams:
        p.error("--strict-seams only applies to tiles")
    if a.target.exists():
        p.error("target already exists. Choose a fresh output directory")
    return a


def gray(path, size):
    with Image.open(path) as im:
        if im.mode not in ("L", "I;16", "I;16B") or im.size != size:
            raise ValueError(f"{path.name} must be grayscale linear 8/16-bit with size {size}")
        return np.asarray(im, dtype=np.float32) / (255 if im.mode == "L" else 65535)


def normals(z, size, tile):
    """Convert metres to tangent-space +Y. Image rows run opposite to V."""
    def slope(axis, distance):
        if tile:
            return (np.roll(z, -1, axis) - np.roll(z, 1, axis)) * (0.5 / distance)
        return np.gradient(z, distance, axis=axis)

    x = -slope(1, size[0] / z.shape[1])
    y = slope(0, size[1] / z.shape[0])
    length = np.sqrt(1 + x*x + y*y)
    return np.stack([np.rint((v / length + 1) * 127.5).astype(np.uint8)
                     for v in (x, y, 1)], axis=-1)


def check_wrap(data):
    # Sample interior slopes along each axis to keep working memory small.
    # This is a discontinuity warning, not a perceptual tiling score.
    result = {}
    for axis, name in ((1, "u"), (0, "v")):
        rows = np.swapaxes(data, 0, axis)
        ix = np.linspace(0, len(rows) - 2, min(64, len(rows) - 1), dtype=int)
        edge = np.abs(rows[0].astype(np.float32) - rows[-1]).mean()
        interior = np.abs(rows[ix].astype(np.float32) - rows[ix + 1]).mean()
        result[name] = dict(edge=round(float(edge), 5), typical=round(float(interior), 5),
                            suspect=bool(edge > max(0.025, 4 * interior)))
    return result


def pack(a, dst):
    with Image.open(a.source / "albedo.png") as base:
        size = base.size
        if base.mode != "RGB" or min(size) < 3:
            raise ValueError("albedo.png must be opaque RGB sRGB, at least 3 pixels per side")
        # Encode only pixels, leaving any source EXIF, text or profile metadata behind.
        Image.fromarray(np.asarray(base)).save(dst / "BaseColor.png")
        checks = {} if a.unique else {"baseColor": check_wrap(np.asarray(base) / np.float32(255))}

    h = gray(a.source / "height.png", size)
    Image.fromarray(np.rint(h * 65535).astype(np.uint16)).save(dst / "Height.png")
    z = h * (a.relief_mm / 1000)
    if not a.unique:
        checks["height"] = check_wrap(h)
    del h
    bump = a.source / "bump.png"
    if bump.exists() != bool(a.bump_mm):
        raise ValueError("supply both bump.png and a positive --bump-mm, or neither")
    if a.bump_mm:
        b = gray(bump, size)
        z += b * (a.bump_mm / 1000)
        if not a.unique:
            checks["bump"] = check_wrap(b)
        del b

    normal = normals(z, a.size, not a.unique)
    del z
    Image.fromarray(normal).save(dst / "NormalGL.png")
    if not a.unique:
        checks["normalGL"] = check_wrap(normal / np.float32(255))
    normal[:, :, 1] = 255 - normal[:, :, 1]
    Image.fromarray(normal).save(dst / "NormalDX.png")
    del normal

    constants = {}
    orm = np.empty((size[1], size[0], 3), dtype=np.uint8)
    for i, (name, value) in enumerate([("ao", 1.0), ("roughness", a.roughness),
                                       ("metalness", a.metalness)]):
        path = a.source / (name + ".png")
        if path.is_file():
            mask = gray(path, size)
            if not a.unique:
                checks[name] = check_wrap(mask)
            orm[:, :, i] = np.rint(mask * 255).astype(np.uint8)
            del mask
        else:
            constants[name] = value
            orm[:, :, i] = round(value * 255)
    Image.fromarray(orm).save(dst / "ORM.png")

    flags = [f"{name}.{axis}" for name, info in checks.items()
             for axis, values in info.items() if values["suspect"]]
    if flags:
        msg = "Inspect tile boundaries on " + ", ".join(flags)
        if a.strict_seams:
            raise ValueError(msg)
        print("Warning:", msg)

    manifest = {
        "format": "jalaaapeno-pbr-1", "pixels": size, "sizeMeters": a.size,
        "tile": not a.unique, "reliefMeters": a.relief_mm / 1000, "bumpMeters": a.bump_mm / 1000,
        "maps": {"baseColor": "BaseColor.png", "height": "Height.png", "normalGL": "NormalGL.png",
                 "normalDX": "NormalDX.png", "orm": "ORM.png"},
        "colorSpace": {"baseColor": "sRGB", "data": "linear"},
        "ormChannels": ["occlusion", "roughness", "metalness"],
        "constants": constants, "wrap": checks
    }
    (dst / "material.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def main():
    a = arguments()
    # Write only known outputs. Never copy the source directory or its references.
    a.target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=a.target.parent) as temp:
        staging = Path(temp) / "packed"
        staging.mkdir()
        pack(a, staging)
        staging.rename(a.target)
    print(a.target / "material.json")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as exc:
        raise SystemExit(f"pbr: {exc}") from exc
