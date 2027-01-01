"""Install the production Etheria discussion consumer after publication metadata."""
from hashlib import sha256
from pathlib import Path
from shutil import copyfile
import re
import os

# Install paragraph IDs before the reading shell resolves folded destinations.
# The hub inherits these assets from its home page. Sharing also works offline
# on a local HTTP server with the discussion service disabled.
for name in ('share.css', 'share.js'):
    copyfile(Path('public/assets') / name, Path('public/en/assets') / name)
for root in (Path('public'), Path('public/en')):
    css, js = (sha256((root / 'assets' / name).read_bytes()).hexdigest()[:12]
               for name in ('share.css', 'share.js'))
    for page in root.glob('*.html'):
        if page.name in ('profiles.html', 'world.html'):
            continue
        html = page.read_text()
        assert html.count('</main>') == html.count('</head>') == 1
        assert 'assets/share.js' not in html
        html = html.replace('</head>', f'<link rel="stylesheet" href="./assets/share.css?v={css}">\n</head>')
        page.write_text(html.replace('</main>', f'</main>\n<script src="./assets/share.js?v={js}"></script>'))

if os.environ.get("ETHERIA_DISCUSSION_ENABLED") != "1":
    print("Etheria discussions disabled; no comment markup injected.")
    raise SystemExit(0)
sitekey = os.environ.get("ETHERIA_DISCUSSION_TURNSTILE_SITEKEY", "")
if not re.fullmatch(r"0x[A-Za-z0-9]{18,60}", sitekey) or sitekey.startswith(("0x4AAAAABUILDQA", "0xTEST")):
    raise SystemExit("Etheria discussions require the approved Etheria Turnstile public sitekey.")
config = f'<meta name="etheria-discussion-sitekey" content="{sitekey}">\n'

# Opt in per build, independently of the other sites. No URL or storage override.
community = os.environ.get('ETHERIA_DISCUSSION_COMMUNITY_ENABLED') == '1'
if community:
    for name in ('community.js', 'community.css'):
        copyfile(Path('public/assets/discussion') / name, Path('public/en/assets/discussion') / name)

# Serve identical bilingual controls under each locale's own assets directory.
for filename in ('ui.js', 'style.css', 'transport.js'):
    assert (Path('public/assets/discussion') / filename).read_bytes() == (Path('public/en/assets/discussion') / filename).read_bytes(), filename
for filename in ('feedback.js', 'feedback.css', 'composer.js', 'composer.css'):
    copyfile(Path('public/assets/discussion') / filename, Path('public/en/assets/discussion') / filename)


def install(html, root, scripts):
    assert html.count('class="kt-back-to-top"') == 1
    assert 'etheria-discussion-sitekey' not in html
    assets = root / 'assets/discussion'

    def versioned(name):
        digest = sha256((assets / name).read_bytes()).hexdigest()[:12]
        return f'./assets/discussion/{name}?v={digest}'

    head = config + f'<link rel="stylesheet" href="{versioned("feedback.css")}">\n'
    if 'ui' in scripts:
        head += f'<link rel="stylesheet" href="{versioned("style.css")}">\n'
        head += f'<link rel="stylesheet" href="{versioned("composer.css")}">\n'

    extras = ()
    if community and ('ui' in scripts or 'hub' in scripts):
        head += f'<link rel="stylesheet" href="{versioned("community.css")}">\n'
        extras = ('community',)
    boot = ''
    for name in (*extras, 'transport', 'runtime', *scripts, 'feedback'):
        src = versioned(name + '.js')
        if name == 'ui':
            loader = Path('tools/article-loader.js').read_text()
            boot += (f'<script data-article="{src}" data-composer="{versioned("composer.js")}">'
                     + loader + '</script>\n')
        else:
            boot += f'<script src="{src}"></script>\n'
    return html.replace('</head>', head + '</head>').replace('</body>', boot + '</body>')


checked = 0
for locale, root in [('zh-CN', Path('public')), ('en', Path('public/en'))]:
    names = ['journey', 'quests', 'exploration', 'equipment', 'memories']
    if locale == 'zh-CN':
        names.append('gm-differences')
    for slug in names:
        page = root / (slug + '.html')
        html = page.read_text()
        assert html.count('</head>') == html.count('</body>') == 1
        assert '<meta name="etheria-discussion-sitekey"' not in html
        page.write_text(install(html, root, ['ui']))
        checked += 1
    assert not any('etheria-discussion-sitekey' in p.read_text() for p in root.glob('*.html') if p.stem not in names)
assert checked == 11
print('Etheria comment component: 6 Chinese + 5 English body pages, no home mounts.')

for language, root in [('zh-Hans', Path('public')), ('en', Path('public/en'))]:
    chinese = language == 'zh-Hans'
    title, back, about = ('全站讨论', '攻略首页', '查看各攻略页的最新讨论。') if chinese else (
        'Guide discussions', 'Guide home', 'Recent discussions across the guide.')
    entry = '查看全站讨论' if chinese else 'View all discussions'
    invitation = '攻略有误或想补充，欢迎留言。' if chinese else 'Found a mistake or have something to add? Leave a comment.'
    homepage = root / 'index.html'
    home = homepage.read_text()
    assert home.count('</main>') == home.count('</body>') == 1
    link = f'<p data-etheria-hub-link hidden><a href="./discussions.html">{entry}</a> · {invitation}</p>\n'
    homepage.write_text(install(home.replace('</main>', link + '</main>'), root, ['hub']))
    updates = root / 'updates.html'
    updates.write_text(install(updates.read_text(), root, []))
    # Use the same full reading shell as the home page, without its article or SEO
    # metadata. Keeping it outside Quarto's render set excludes the hub from search.
    lead = f'''<section class="level1 kt-ordinary-page etheria-discussion-hub" data-etheria-hub>
<nav aria-label="{back}" class="etheria-hub-breadcrumb"><a href="./">{back}</a></nav>
<h1>{title}</h1>
<p class="etheria-hub-lead">{about}</p>
<p role="status" class="etheria-hub-status"></p><ol></ol><button type="button" class="btn btn-outline-secondary" hidden></button>
</section>
'''
    hub, changed = re.subn(r'(<main[^>]+id="quarto-document-content"[^>]*>)[\s\S]*?</main>',
                           lambda match: match[1] + '\n' + lead + '</main>', home)
    assert changed == 1
    hub = hub.replace('<a class="nav-link active" href="./index.html" aria-current="page">', '<a class="nav-link" href="./index.html">')
    hub = re.sub(r'<title>.*?</title>', f'<title>{title} | My Time at Etheria</title>', hub, count=1)
    hub = re.sub(r'(?m)^<(?:link rel="canonical"|meta (?:property="og:[^"]+"|name="(?:description|twitter:[^"]+)"))[^>]*>\n', '', hub)
    hub = hub.replace('</head>', '<meta name="robots" content="noindex,nofollow">\n<link rel="stylesheet" href="./assets/discussion/hub.css">\n</head>')
    hub = install(hub, root, ['hub'])
    assert '<link rel="canonical"' not in hub and 'og:title' not in hub
    (root / 'discussions.html').write_text(hub)
print('Etheria discussion hubs: Chinese and English, production HTTPS only, no search indexing.')

for root, count in [(Path('public'), 9), (Path('public/en'), 8)]:
    pages = [p for p in root.glob('*.html') if p.name not in ('profiles.html', 'world.html')]
    assert len(pages) == count
    for page in pages:
        text = page.read_text()
        assert text.count('etheria-discussion-sitekey') == 1
        assert text.count('./assets/share.js?v=') == text.count('./assets/share.css?v=') == 1
        for asset in ('transport.js', 'runtime.js', 'feedback.js', 'feedback.css'):
            assert text.count(f'./assets/discussion/{asset}?v=') == 1
        for asset in ('community.js', 'community.css'):
            assert text.count(f'./assets/discussion/{asset}?v=') == int(community and page.stem != 'updates')
        thread = page.stem not in ('index', 'updates', 'discussions')
        assert text.count('./assets/discussion/composer.js?v=') == int(thread)
        assert text.count('./assets/discussion/composer.css?v=') == int(thread)
        assert text.count('./assets/discussion/ui.js?v=') == int(thread)
        assert text.count('./assets/discussion/style.css?v=') == int(thread)
print('Private feedback installed on 9 Chinese and 8 English pages.')
