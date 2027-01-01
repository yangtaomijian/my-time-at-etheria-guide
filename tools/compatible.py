"""Keep static assets used by tabs opened before a release change."""
import hashlib
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / 'public'
COMPAT = HERE / 'compatible'


def checked(root, name):
    vendor = re.fullmatch(r'(?:en/)?site_libs/(?:quarto-html/(?:tabsets/tabsets|quarto)|quarto-search/quarto-search)\.[a-f0-9]{12}\.js', name)
    icons = re.fullmatch(r'(?:en/)?site_libs/bootstrap/bootstrap-icons\.[a-f0-9]{12}\.(?:css|woff)', name)
    if not (vendor or icons) and not re.fullmatch(r'(?:en/)?assets/(?:[\w-]+/)*(?:[\w.-]+\.(?:js|css|json|woff2?|txt|md)|LICENSE)', name):
        raise ValueError(f'Unexpected static asset path: {name}')
    path = root / name
    if path.resolve() != path:
        raise ValueError(f'Unexpected link: {name}')
    return path


def verify(path, expected):
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f'Missing or changed compatibility asset: {path.name}')


# A query string alone does not isolate an older cached document on a static host.
# Keep the prior URL for that document. New pages use an immutable script name.
def prepare_scripts(aliases):
    changes = {}
    writes = {}
    for name, versions in aliases.items():
        if not re.fullmatch(r'(?:(?:en/)?assets/reading-shell|assets/(?:share|discussion/(?:transport|ui|hub|community|composer|feedback)))\.js', name):
            raise ValueError(f'Unexpected script: {name}')
        prior, current = versions
        old_file = checked(COMPAT, name)
        verify(old_file, prior)
        shell = name.endswith('reading-shell.js')
        locales = ('', 'en/')
        if shell:
            locales = ('en/' if name.startswith('en/') else '',)
            name = name.removeprefix('en/')
        for locale in locales:
            directory = OUTPUT / locale
            if name == 'assets/discussion/community.js' and not any('assets/discussion/community.' in f.read_text() for f in directory.glob('*.html')):
                continue
            if name.startswith('assets/discussion/') and not (directory / 'discussions.html').exists():
                if any('assets/discussion/' in f.read_text() for f in directory.glob('*.html')):
                    raise ValueError('Discussion pages incomplete')
                continue
            original = checked(OUTPUT, locale + name)
            hashed = name[:-3] + '.' + current[:12] + '.js'
            versioned = checked(OUTPUT, locale + hashed)
            if versioned.exists():
                verify(versioned, current)
            if original.is_file() and hashlib.sha256(original.read_bytes()).hexdigest() == prior:
                verify(versioned, current)
            else:
                verify(original, current)
                if not versioned.exists():
                    writes[versioned] = original.read_bytes()
                writes[original] = old_file.read_bytes()
            matches = 0
            before = f'src="./{name}?v={current[:12]}"'
            after = f'src="./{hashed}?v={current[:12]}"'
            # Article tools are requested by the loader, never as eager script tags.
            attribute = {'assets/discussion/ui.js': 'data-article',
                         'assets/discussion/composer.js': 'data-composer'}.get(name, 'src')
            before = before.replace('src=', attribute + '=')
            after = after.replace('src=', attribute + '=')
            if shell:
                before, after = f'src="{name}"', f'src="{hashed}"'
            for page in directory.glob('*.html'):
                if page.is_symlink():
                    raise ValueError(f'Unexpected link: {page.name}')
                text = changes[page] if page in changes else page.read_text(encoding='utf-8')
                if before in text:
                    text = changes[page] = text.replace(before, after)
                if any(f'{attr}="./{name}' in text for attr in ('src', attribute)):
                    raise ValueError(f'Unexpected script reference: {name}')
                matches += text.count(after)
            if not matches:
                raise ValueError(f'Missing script reference: {hashed}')
    return writes, changes


def main():
    if not (OUTPUT / 'index.html').is_file() or OUTPUT.is_symlink():
        raise ValueError('Build the website before checking compatibility assets')
    manifest = json.loads((HERE / 'compatible.json').read_text(encoding='utf-8'))
    pending = []
    required, retained = manifest['required'], manifest['retained']
    if not required or required.keys() & retained.keys():
        raise ValueError('Invalid asset lists')
    for name, digest in required.items():
        verify(checked(OUTPUT, name), digest)
    for name, digest in retained.items():
        src = checked(COMPAT, name)
        dst = checked(OUTPUT, name)
        verify(src, digest)
        if dst.exists():
            verify(dst, digest)
        else:
            pending.append((src, dst, digest))
    writes, changes = prepare_scripts(manifest['scripts'])
    for target, data in writes.items():
        target.write_bytes(data)
    for page, text in changes.items():
        page.write_text(text, encoding='utf-8')
    for src, dst, digest in pending:
        dst.parent.mkdir(parents=True, exist_ok=True)
        with dst.open('xb') as out:
            out.write(src.read_bytes())
        verify(dst, digest)
    print(f'Compatibility assets: {len(required)} required, {len(retained)} retained')


if __name__ == '__main__':
    main()
