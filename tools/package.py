"""Rebuild the Claude upload from an explicit, text-only allowlist. No game project inputs."""
import argparse
import io
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
plugin = root / 'plugins/jalaaapeno'
skill = plugin / 'skills/jalaaapeno'
out = root / 'jalaaapeno.zip'
entries = {'SKILL.md'}
for directory, names in {
    'assets': 'index.html stack.html films.js game.js kit.js play.js world.js sprite-stack.js pbr.js',
    'references': 'kit.md design.md look.md engines.md game-feel.md commands.md motion.md materials.md production.md shorts.md sprite-stacking.md NOTICE.txt',
    'scripts': 'check.mjs visuals.mjs playthrough.mjs film.mjs shorts.mjs doctor.mjs bundle.mjs pbr.py blender_export.py',
    'engines': 'godot/jal_jump.gd roblox/JalJump.lua unity/JalJump.cs unreal/JalJump.h unreal/import_glb.py',
}.items():
    entries.update(f'{directory}/{n}' for n in names.split())


def build():
    manifest = json.loads((plugin/'.claude-plugin/plugin.json').read_text(encoding='utf-8'))
    if manifest['name'] != skill.name:
        raise ValueError('Plugin name differs from skill name')
    files = {p.relative_to(skill).as_posix() for p in skill.rglob('*')
             if p.is_file() and '__pycache__' not in p.parts and p.name != '.DS_Store'}
    if entries != files:
        raise ValueError(f'Inspect added or missing files before packaging: {sorted(files ^ entries)}')
    data = io.BytesIO()
    with ZipFile(data, 'w') as archive:
        for name in sorted(entries):
            path = skill / name
            if path.resolve() != path.absolute() or not path.is_file():
                raise ValueError('Unexpected link or missing file: '+name)
            content = path.read_bytes().replace(b'\r\n',b'\n')
            text = content.decode('utf-8')
            if not text.strip() or '\0' in text or 'data:image/' in text.lower():
                raise ValueError('Unexpected content in '+name)
            if name == 'SKILL.md' and not text.startswith('---\nname: jalaaapeno\ndescription: '):
                raise ValueError('Bad skill metadata')
            info = ZipInfo('jalaaapeno/'+name, date_time=(2026,1,1,0,0,0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    return data.getvalue()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    data = build()
    if not args.check:
        out.write_bytes(data)
    with ZipFile(out) as z:
        if z.testzip() or set(z.namelist()) != {'jalaaapeno/'+n for n in entries} or len(z.namelist())!=len(entries):
            raise SystemExit('ZIP failed validation')
        for name in sorted(entries):
            if z.read('jalaaapeno/'+name) != (skill/name).read_bytes().replace(b'\r\n',b'\n'):
                raise SystemExit('ZIP out of date: '+name)
    print(f'{out.name}: {len(entries)} verified files, {out.stat().st_size:,} bytes')
