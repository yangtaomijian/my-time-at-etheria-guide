"""Build the bilingual character and world readers and their local search entries."""
from base64 import b64encode
from hashlib import sha256
from html import escape
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
CAST = ('drey', 'garet', 'lex', 'su')
GAME = 'My Time at Etheria'
WORLD = HERE / 'world'


def world_articles(lang, title):
    entries = json.loads((WORLD / f'{lang}.json').read_text())
    data, names, heads, aliases = {}, {}, {}, {}
    if lang == 'en':
        assert not re.search('[一-鿿]', script_json(entries))
    for key, entry in entries.items():
        name = names[key] = entry['title']
        aliases[key] = entry['aliases']
        heads[key] = [title, '', entry['intro'], entry['source'], entry['facts'], name, '']
        rows = data[key] = []
        for item in entry['rows']:
            assert item['sec'] and item['body'] and item['source']
            assert lang == 'zh' or not item.get('diff')
            rows.append(dict(id=len(rows), sec=item['sec'], title='', opt='',
                             body=item['body'], src=item['source'], diff=item.get('diff', '')))
    return data, names, heads, aliases


def script_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def structure(people):
    assert tuple(people) == CAST
    for key, person in people.items():
        assert all(person[field] for field in ('name', 'lead', 'src', 'facts', 'rows', 'bonds'))
        assert all(len(pair) == 2 and all(pair) for pair in person['facts'])
        for row in person['rows']:
            assert len(row) == 5 and all(field.strip() for field in row[:4])
        assert {b['other'] for b in person['bonds']} == set(CAST) - {key}
        for bond in person['bonds']:
            assert bond['body'].strip() and bond['src'].strip()
    return [(len(person['rows']), [b['other'] for b in person['bonds']])
            for person in people.values()]


def portraits():
    sprite, = (HERE.parent / 'reader/discussion').glob('characters.*.svg')
    art = sprite.read_text()
    faces = {}
    for key in CAST:
        m = re.search('<svg id="' + key + '".*?viewBox="([^"]+)">(.*?)</svg>', art, re.S)
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" '
               f'viewBox="{m[1]}">{m[2]}</svg>')
        faces[key] = 'data:image/svg+xml;base64,' + b64encode(svg.encode()).decode()
    return faces


def asset(folder, name, content, ext='js'):
    digest = sha256(content.encode()).hexdigest()[:12]
    target = folder / 'assets/profiles' / f'{name}.{digest}.{ext}'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content)
    return target.relative_to(folder).as_posix()


def articles(people, title, en):
    data, heads = {}, {}
    names = {key: p['name'] for key, p in people.items()}
    for key, p in people.items():
        heads[key] = [title, p['alias'], p['lead'], p['src'], p['facts'], names[key], '']
        rows = data[key] = []
        for sec, heading, body, src, opt in p['rows']:
            rows.append(dict(id=len(rows), sec=sec, title=heading, body=body, src=src, opt=opt))
        for bond in p['bonds']:
            rows.append(dict(id=len(rows), sec='Relationships' if en else '人际关系',
                             title=names[bond['other']], reverse='', **bond))
    return data, names, heads


def index_articles(index, data, names, heads, title, topics, lang, aliases=None):
    # All links have identical targets in the interactive and plain HTML versions.
    world = aliases is not None
    page = "world.html" if world else "profiles.html"
    records = json.loads(index.read_text())
    fragments = set()
    def record(fragment, section, *parts):
        assert fragment not in fragments
        fragments.add(fragment)
        href = page + ('#' + fragment if fragment else '')
        text = ' '.join(part for part in parts if part)
        records.append(dict(href=href, objectID=href, title=title, section=section, text=text))

    record('', '', title)
    links, articles = [], []
    for key, rows in data.items():
        _, alias, lead, source, facts, name, _ = heads[key]
        links.append(f'<a href="#{key}">{escape(name)}</a>')
        info = ' · '.join(' '.join(pair) for pair in facts)
        record(key, name, name, alias, ' '.join(aliases[key]) if world else '', lead, info, source)
        articles.append(f'<section id="{key}"><h2>{escape(name)} {escape(alias)}</h2>'
                        f'<p>{escape(info)}</p><p>{escape(lead)}</p><small>{escape(source)}</small>')
        last = None
        for row in rows:
            sec, sub = row['sec'], row['title']
            fragment = f"{key}/r{row['id']}"
            if 'other' in row:
                fragment += '/' + row['other']
            label = ' · '.join(filter(None, (name, sec, sub)))
            record(fragment, label, row['opt'], row['body'], row.get('diff'), row['src'])
            if sec != last:
                articles.append(f'<h3>{escape(sec)}</h3>')
                last = sec
            articles.extend(f'<span id="{escape(old)}"></span>'
                            for old, target in topics.items() if target == fragment)
            heading = f'<h4>{escape(sub)}</h4>' if sub else ''
            note = f'<p>版本差异　{escape(row["diff"])}</p>' if row.get('diff') else ''
            articles.append(f'<div id="{fragment}">{heading}'
                            f'<small>{escape(row["opt"])}</small><p>{escape(row["body"])}</p>{note}'
                            f'<small>{escape(row["src"])}</small></div>')
        articles.append('</section>')
    if not world:
        assert len(topics) == 45 and set(topics.values()) <= fragments
    index.write_text(json.dumps(records, ensure_ascii=False, indent=2)+'\n')
    # Keep the same edition available without JavaScript.
    fallback = (HERE / f'{lang}.html').read_text().replace('{links}', ' · '.join(links))
    peer = 'profiles' if world else 'world'
    peer_title = ('Character Profiles' if world else 'World Guide') if lang == 'en' else ('人物志' if world else '世界志')
    return (fallback.replace('{title}', title).replace('{articles}', ''.join(articles))
            .replace('{peer}', f'<a href="{peer}.html">{peer_title}</a>'))


def build(preview):
    editions = [json.loads((HERE / f'{lang}.json').read_text()) for lang in ('zh', 'en')]
    assert structure(editions[0]) == structure(editions[1])
    assert not re.search('[一-鿿]', script_json(editions[1]))
    pairs = json.loads((WORLD / 'links.json').read_text())
    art = portraits()
    for key in pairs:
        art[key] = 'data:image/svg+xml;base64,' + b64encode((WORLD / f'{key}.svg').read_bytes()).decode()
    lengths = []
    topics = json.loads((HERE / 'legacy.json').read_text())
    style = (HERE / 'theme.css').read_text() + '\n' + (HERE / 'profiles.css').read_text() + (WORLD / 'world.css').read_text()
    reader = '\n;\n'.join((HERE / path).read_text() for path in ('lookup.js', 'profile-search.js', 'profiles.js'))
    layout = (HERE / 'layout.html').read_text()
    for en, people in enumerate(editions):
        lang, folder = ('en', preview/'en') if en else ('zh', preview)
        title = 'Character Profiles' if en else '人物志'
        version = 'Official FINAL' if en else '全汉化版'
        description = ('The lives and relationships of Drey, Garet, Lex and Su in My Time at Etheria (Official FINAL).'
                       if en else '《我的艾瑟瑞尔时光》全汉化版人物志，收录德雷、加雷特、莱克斯和小水的身世、经历与家庭生活。')
        data, names, heads = articles(people, title, en)
        fallback = index_articles(folder / 'search.json', data, names, heads, title, topics, lang)
        world_title = 'World Guide' if en else '世界志'
        world_desc = ('The Great Catastrophe, magic, society and the peoples of My Time at Etheria (Official FINAL).'
                      if en else '《我的艾瑟瑞尔时光》全汉化版世界志，收录大灾变、阶级与奴隶制度、法术和种族设定。')
        entries, labels, info, aliases = world_articles(lang, world_title)
        assert len(entries) == 8 and list(entries) == list(pairs)
        lengths.append([len(rows) for rows in entries.values()])
        for key, links in pairs.items():
            for person, row, profile in links:
                assert 0 <= row < len(entries[key]) and 0 <= profile < len(people[person]['rows'])
        plain = index_articles(folder / 'search.json', entries, labels, info, world_title, {}, lang, aliases)
        data.update(entries)
        names.update(labels)
        heads.update(info)
        options = dict(home='index.html', lang=lang, site='eth', topics=topics,
                       books=list(entries), aliases=aliases, pairs=pairs)
        payload = (f'const [DATA,NAMES,HEAD]={script_json([data,names,heads])};\n'
                   f'const [SITE,VERSION,ART]={script_json([GAME,version,art])};\n'
                   f'const FOLIO={script_json(options)};\n')
        js_data = asset(folder, lang, payload)
        css = asset(folder, 'profiles', style, 'css')
        js = asset(folder, 'profiles', reader)
        locale = HERE.parents[1] / 'en' if en else HERE.parents[1]
        analytics = (locale / 'assets/cloudflare-web-analytics.html').read_text()
        for page, title, description, content in [
            ('profiles', title, description, fallback), ('world', world_title, world_desc, plain)
        ]:
            (folder / f'{page}.html').write_text(f'''<!doctype html>
<html lang="{'en' if en else 'zh-Hans'}">
<head>
<meta charset="utf-8">
<meta name="quarto:offset" content="./">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="{description}">
<title>{title} · {GAME}</title>
<link rel="stylesheet" href="{css}">
<script defer src="{js_data}"></script>
<script defer src="{js}"></script>
</head>
<body data-reader="{page}">{layout}{content}
{analytics}</body></html>
''')
    assert lengths[0] == lengths[1]
