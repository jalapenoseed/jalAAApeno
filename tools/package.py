"""Rebuild the Claude upload from an explicit allowlist and one pinned original reference sheet. No game project inputs."""
import argparse
import html
from hashlib import sha256
import io
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
plugin = root / 'plugins/jalaaapeno'
skill = plugin / 'skills/jalaaapeno'
out = root / 'jalaaapeno.zip'
entries = {'SKILL.md'}
for directory, names in {
    'assets': 'index.html stack.html snow.html snow.js snowpack.js snow-air.js films.js game.js kit.js play.js world.js sprite-stack.js pbr.js',
    'references': 'opening.md behavior.md feedback.json originality.md build-film.md build.html trailer-study.md explainer.md compare.html techniques.json techniques.html techniques.md studies.webp gameplay.md genre-tests.md kit.md design.md production-board.md art-direction.md look.md snow.md engines.md game-feel.md commands.md motion.md materials.md production.md start.md one-shot.md full-game.md modules.md depth.md launch-films.md checkpoints.md trailer.md shorts.md sprite-stacking.md graphics.md graphics-catalog.md graphics.html NOTICE.txt screen.md drawn.md swarm.md',
    'drawn': 'index.html style.css src/art.js src/audio.js src/audio-score.js src/audio-synth.js src/bot.js src/core.js src/foes.js src/hero.js src/input.js src/kit.js src/main.js src/play.js src/render.js src/ui.js src/pages/index.js src/pages/1.js tools/bot.mjs tools/shot.mjs tools/sheet.sh',
    'scripts': 'opening.mjs behavior.mjs originality.mjs explainer.mjs techniques.mjs gameplay.mjs check.mjs seed.mjs board.mjs one-shot.mjs launch.mjs checkpoint.mjs modules.mjs depth.mjs movie.mjs visuals.mjs graphics.mjs playthrough.mjs film.mjs shorts.mjs doctor.mjs bundle.mjs pbr.py blender_export.py',
    'engines': 'godot/jal_jump.gd roblox/JalJump.lua unity/JalJump.cs unreal/JalJump.h unreal/import_glb.py',
}.items():
    entries.update(f'{directory}/{n}' for n in names.split())


def render_guide():
    """Keep numeric IDs stable for bookmarks and field-guide collections."""
    catalog = (skill/'references/graphics-catalog.md').read_text(encoding='utf-8')
    template = (root/'tools/guide.template.html').read_text(encoding='utf-8')
    topics, articles, terms, links = [], [], set(), set()
    for line in catalog.splitlines():
        if line.startswith('## '):
            topics.append(html.escape(line[3:]))
        if not re.match(r'^\| \d', line):
            continue
        index, term, meaning, test, link = (v.strip() for v in line[1:-1].split('|'))
        number = len(articles) + 1
        if index != f'{number:03}' or not term or term.casefold() in terms or not meaning or not test:
            raise ValueError('Missing, duplicate or out-of-order entry at '+index)
        terms.add(term.casefold())
        match = re.fullmatch(r'\[([^\]]+)\]\((https://[^\s]+)\)', link)
        if not match or match[1] != (urlsplit(match[2]).hostname or '').removeprefix('www.'):
            raise ValueError('Invalid source for '+term)
        links.add(match[2])
        term, meaning, test, host, url = map(html.escape, (term, meaning, test, *match.groups()))
        articles.append(
            f'<article id="t{number}" data-idx="{number}" data-c="{len(topics)-1}">'
            f'<div class="head"><small>{index} &nbsp; / &nbsp; {topics[-1]}</small>'
            f'<h3>{term}</h3><a href="{url}" target="_blank" rel="noopener noreferrer">'
            f'{host} ↗</a></div><div class="desc"><p>{meaning}</p><p class="tip">{test}</p></div>'
            f'<button class="save js" type="button" aria-label="Save {term}" aria-pressed="false" '
            'title="Save to shortlist">+</button></article>')
    if len(terms) != 522 or len(set(topics)) != len(topics) or len(topics) != 23:
        raise ValueError('Expected 522 terms and 23 distinct topics')
    options = ''.join(f'<option value="{i}">{t}</option>' for i, t in enumerate(topics))
    for key, value in [('@OPTIONS@',options), ('@SOURCES@',str(len(links))), ('@ARTICLES@','\n'.join(articles))]:
        if template.count(key) != 1:
            raise ValueError('Expected one template slot for '+key)
        template = template.replace(key, value)
    return template.encode('utf-8')


def render_techniques():
    template = (root/'tools/techniques.template.html').read_text(encoding='utf-8')
    catalog = json.loads((skill/'references/techniques.json').read_text(encoding='utf-8'))
    if template.count('@CATALOG@') != 1:
        raise ValueError('Expected one technique catalog slot')
    data = json.dumps(catalog, ensure_ascii=False, separators=(',',':')).replace('<',r'\u003c')
    return template.replace('@CATALOG@',data).encode('utf-8')


def read_entry(name):
    content = (skill/name).read_bytes()
    if name == 'references/studies.webp':
        if sha256(content).hexdigest() != "43b2ec5bc6db0b9026ee7a370b3728b7a2ed3b0b9a34774d93b439f7a7503542":
            raise ValueError('Unexpected image. Review the original sheet before updating its digest.')
        return content
    content = content.replace(b'\r\n',b'\n')
    text = content.decode('utf-8')
    if not text.strip() or '\0' in text or 'data:image/' in text.lower():
        raise ValueError('Unexpected content in '+name)
    if name == 'SKILL.md' and not text.startswith('---\nname: jalaaapeno\ndescription: '):
        raise ValueError('Bad skill metadata')
    return content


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
            content = read_entry(name)
            info = ZipInfo('jalaaapeno/'+name, date_time=(2026,1,1,0,0,0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    return data.getvalue()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    for filename, render in [('graphics.html', render_guide), ('techniques.html', render_techniques)]:
        guide = skill/'references'/filename
        if guide.resolve() != guide.absolute():
            raise ValueError('Unexpected link at '+str(guide))
        rendered = render()
        if args.check:
            if not guide.exists() or read_entry('references/'+filename) != rendered:
                raise SystemExit('Rebuild '+filename+' with python3 tools/package.py')
        else:
            guide.write_bytes(rendered)
    data = build()
    if not args.check:
        out.write_bytes(data)
    with ZipFile(out) as z:
        if z.testzip() or set(z.namelist()) != {'jalaaapeno/'+n for n in entries} or len(z.namelist())!=len(entries):
            raise SystemExit('ZIP failed validation')
        for name in sorted(entries):
            if z.read('jalaaapeno/'+name) != read_entry(name):
                raise SystemExit('ZIP out of date: '+name)
    print(f'{out.name}: {len(entries)} verified files, {out.stat().st_size:,} bytes')
