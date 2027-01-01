"""Build the standalone reader and its public, spoiler-free destinations."""
from hashlib import sha256
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
CAST = ('drey', 'garet', 'lex', 'su')
GATES = {*range(8), *range(11, 18), 'chat', 'ball', 'clean', 'red', 'cold', 'big', 'ring', 'snow', 'end'}


def structure(data):
    # Rows start with a quest/optional scene. The citation column follows
    # zero, one or two headings, followed by one paragraph per perspective.
    assert tuple(data['bios']) == tuple(data['rel']) == CAST
    assert set(data['notes']) <= data['sources'].keys()
    assert tuple(data['groups']) == ('family', 'dg', 'dl', 'ds', 'gl', 'gs', 'ls')
    for person, peers in data['rel'].items():
        assert set(peers) == set(CAST) - {person}
    def check(rows, column, voices=1):
        assert rows
        for row in rows:
            assert row[0] in GATES and len(row) == column + 1 + voices
            assert all(s.strip() for s in row[1:])
            assert set(row[column].split()) <= data['sources'].keys()
        return [(r[0], r[column]) for r in rows]
    return (
        list(data['sources']), list(data['notes']),
        {k: check(v, 2) for k, v in data['bios'].items()},
        {(k, p): check(v, 1) for k, pairs in data['rel'].items() for p, v in pairs.items()},
        {k: check(v, 3, 4 if k == 'family' else 2) for k, v in data['groups'].items()},
    )


def symbols():
    sprite, = (HERE.parent / 'reader/discussion').glob('characters.*.svg')
    art = sprite.read_text()
    faces = []
    for key in CAST:
        m = re.search('<svg id="' + key + '".*?viewBox="([^"]+)">(.*?)</svg>', art, re.S)
        faces.append(f'<symbol id="face-{key}" viewBox="{m[1]}">{m[2]}</symbol>')
    return (HERE / 'icons.svg').read_text().replace('%%ART%%', ''.join(faces))


def asset(folder, name, content, ext='js'):
    digest = sha256(content.encode()).hexdigest()[:12]
    target = folder / 'assets/profiles' / f'{name}.{digest}.{ext}'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content)
    return target.relative_to(folder).as_posix()


def build(preview):
    editions = [json.loads((HERE / f'{lang}.json').read_text()) for lang in ('zh', 'en')]
    assert structure(editions[0]) == structure(editions[1])
    art = symbols()
    for en, data in enumerate(editions):
        lang, folder = ('en', preview/'en') if en else ('zh', preview)
        payload = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        assert not re.search('[<>]', payload)
        if en:
            assert not re.search('[一-鿿]', payload)
        js_data = asset(folder, lang, 'window.etheriaCast=' + payload + ';\n')
        css = asset(folder, 'profiles', (HERE / 'profiles.css').read_text(), 'css')
        lookup = asset(folder, 'lookup', '\n;\n'.join(path.read_text() for path in (
            folder / 'site_libs/quarto-search/fuse.min.js', HERE.parent / 'reader/search.js', HERE / 'lookup.js')))
        js = asset(folder, 'profiles', (HERE / 'profiles.js').read_text() + '\n' +
                   (HERE / 'profile-search.js').read_text().replace('LOOKUP_URL', lookup))
        name = 'Character Profiles' if en else '人物志'
        description = ('Drey, Garet, Lex and Su in My Time at Etheria, Official FINAL. '
                       'Read their profiles and compare perspectives by main quest.' if en else
                       '《我的艾瑟瑞尔时光》全汉化版人物志，按主线任务查阅德雷、加雷特、莱克斯和小水的经历与人物关系。')
        labels = dict(zip(CAST, ('Drey','Garet','Lex','Su') if en else ('德雷','加雷特','莱克斯','小水')))
        labels['compare-family-0'] = 'Compare characters' if en else '人物对读'
        index = folder / 'search.json'
        records = json.loads(index.read_text())
        for key, label in [*labels.items(), ('', '')]:
            href = 'profiles.html' + ('#'+key if key else '')
            records.append(dict(href=href, objectID=href, title=name, section=label, text=label or name))
        index.write_text(json.dumps(records, ensure_ascii=False, indent=2)+'\n')
        links = ''.join(f'<a href="#{key}">{label}</a>' for key, label in labels.items())
        entries = {'links': links}
        for key, label in labels.items():
            face = (f'<svg class="sprite" aria-hidden="true" viewBox="0 0 64 64">'
                    f'<use href="#face-{key}" width="64" height="64"/></svg>' if key in CAST else '')
            entries[key] = f'<a href="#{key}">{face}{label}</a>'
        body = (HERE / f'{lang}.html').read_text().format_map(entries)
        assert all(body.count(f'id="{key}"') == 1 for key in labels)
        (folder / 'profiles.html').write_text(f'''<!doctype html>
<html lang="{'en' if en else 'zh-Hans'}">
<head>
<meta charset="utf-8">
<meta name="quarto:offset" content="./">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="{description}">
<title>{name} · My Time at Etheria</title>
<link rel="stylesheet" href="{css}">
<script defer src="{js_data}"></script>
<script defer src="{js}"></script>
</head>
<body>{art}{body}</body></html>
''')
