#!/usr/bin/env python3
"""Build the AlterX brand identity site into ./site (what Vercel serves).

    python3 tools/build.py

Pages live in src/pages/*.html. Each starts with a JSON comment holding its metadata.
Logo derivatives are cut or composited from the original PNG pixels only: nothing is redrawn.
Needs Python 3.9+ and Pillow (pip install pillow numpy).
"""
import json, re, shutil, zipfile
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC, ASSETS, OUT = ROOT / 'src', ROOT / 'assets', ROOT / 'site'
INTERFACE_URL = 'https://github.com/SyedAmeenAli/alterx-Interface-v1.0'
VERSION = 'v2.0 · December 2026'

PAGES = [  # slug, title, photo, one line for the home index
    ('logo', 'Logo', 'logo-cube', 'Construction, the living mark, lockups, clearspace, playground, misuse, app icon.'),
    ('colour', 'Colour', 'colour-shadow', 'Ten colours, one accent. Tokens, contrast, light and dark, the app palette.'),
    ('typography', 'Typography', 'type-vase', 'Chillax, Switzer and Azeret Mono. A live tester, the scale and the pairing rules.'),
    ('imagery', 'Imagery', 'imagery-marbles', 'Ice, glass, stone, mist. Four grades and the transmission field.'),
    ('motion', 'Motion', 'dl-wave', 'How the mark and the field move. Springs, timing, reduced motion.'),
    ('applications', 'Applications', 'apps-tower', 'Billboards, posters, social, cards, signature and the brand reel.'),
    ('downloads', 'Downloads', 'product-edge', 'Logo files, tokens as CSS, JSON and Tailwind, fonts, photos, the reel.'),
]

# ---------------------------------------------------------------- tokens
PALETTE = [  # name, hex, usage
    ('Ink', '#090B0A', 'Primary dark. Dark surfaces and all type on light.'),
    ('Paper', '#F5F6F3', 'Primary light. The page and all type on dark.'),
    ('Mint', '#35EFC0', 'The only accent. Your turn, links on dark, one highlight per view.'),
    ('Graphite', '#171D19', 'Dark surfaces and cards on Ink.'),
    ('Elevated', '#2A302C', 'Raised surfaces on dark.'),
    ('Mint ink', '#006747', 'Mint on light: links and focus on Paper.'),
    ('Mid', '#A5ADA8', 'Secondary text on dark.'),
    ('Mist', '#E6E9E7', 'Borders and quiet fills on light.'),
    ('White', '#FFFFFF', 'Cards on Paper.'),
    ('Black', '#000000', 'Print only.'),
]
PROPORTION = [('Paper', 44), ('Ink', 30), ('Graphite', 12), ('Mist', 9), ('Mint', 5)]
TOKENS = [  # name, light, dark
    ('background/canvas', '#F5F6F3', '#090B0A'), ('surface/base', '#FFFFFF', '#171D19'), ('surface/elevated', '#FFFFFF', '#2A302C'),
    ('surface/hover', '#E6E9E7', '#222824'), ('text/primary', '#090B0A', '#F5F6F3'), ('text/secondary', '#414846', '#E6E9E7'),
    ('text/muted', '#58635D', '#A5ADA8'), ('border/subtle', '#E6E9E7', '#39413D'), ('border/strong', '#58635D', '#747E78'),
    ('border/focus', '#006747', '#35EFC0'), ('accent/ink', '#006747', '#35EFC0'), ('accent/fill', '#35EFC0', '#35EFC0'), ('accent/on', '#090B0A', '#090B0A'),
]
APP = [  # the AlterX app's dark palette, from source/app/style.css
    ('Background', '#191919', '--bg'), ('Panel', '#1F1F1F', '--pn'), ('Panel 2', '#252525', '--pn2'), ('Panel 3', '#2B2B2B', '--pn3'),
    ('Line', '#303030', '--ln'), ('Line strong', '#4A4A4A', '--ln2'), ('Shadow', '#0C0C0C', '--shd'), ('Ink', '#F4F4F2', '--ink'),
    ('Text', '#C9C9C6', '--tx'), ('Muted', '#8A8A86', '--mu'), ('Accent', '#35EFC0', '--hi'), ('On accent', '#141414', '--onhi'),
]
TYPE = [  # role, face, weight, desktop px, mobile px, tracking, line height, note
    ('Display', 'Chillax', 500, 240, 68, '-5.5%', '0.86', 'Chapter titles'),
    ('Heading 1', 'Chillax', 500, 96, 40, '-4.5%', '0.95', 'Section titles'),
    ('Heading 2', 'Chillax', 500, 34, 24, '-3%', '1.1', 'Sub-sections'),
    ('Lede', 'Chillax', 400, 32, 22, '-1.5%', '1.3', 'Opening paragraph'),
    ('Body', 'Chillax', 400, 18, 17, '0', '1.6', 'Reading'),
    ('Small', 'Chillax', 400, 15, 15, '0', '1.5', 'Captions, notes'),
    ('Figure XL', 'Switzer', 500, 60, 34, '-3%', '1', 'Key numbers'),
    ('Figure', 'Switzer', 500, 22, 20, '-1%', '1.2', 'Numbers in text and tables'),
    ('Label', 'Azeret Mono', 500, 11, 11, '+8%', '1.4', 'Small labels, uppercase'),
    ('Code', 'Azeret Mono', 400, 13, 13, '0', '1.65', 'Code and values'),
]
MOTION = {
    'ease': 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    'duration': {'fast': '200ms', 'base': '350ms', 'slow': '900ms', 'field': '1400ms'},
    'mark': {'spring': {'stiffness': 170, 'damping': 15}, 'hoverScale': 1.1, 'pressScale': 0.84, 'follow': 0.2, 'reach': 0.26,
             'ripple': {'frequency': '15 rad/s', 'decay': '2.3 /s'}, 'breath': {'amount': '1.8%', 'period': '4.5 s'}},
}
FONTS = [
    ('Chillax', '300 to 600', 'Headings and reading', 'Indian Type Foundry', 'ITF Free Font License', 'https://www.fontshare.com/fonts/chillax'),
    ('Switzer', '400 to 600', 'Numbers', 'Indian Type Foundry', 'ITF Free Font License', 'https://www.fontshare.com/fonts/switzer'),
    ('Azeret Mono', '100 to 900', 'Small labels and code', 'Displaay Type Foundry', 'SIL Open Font License 1.1', 'https://fonts.google.com/specimen/Azeret+Mono'),
]
CREDITS = [
    ('hero-ice', 'Ice cubes', 'Default Cameraman', 'three-stacked-ice-cubes-with-swirling-patterns-R9FV2_CTeJk'),
    ('imagery-marbles', 'Glass marbles', 'Default Cameraman', 'cluster-of-clear-glass-marbles-on-black-background-sR0uQhS-mPo'),
    ('product-edge', 'Glass edge', 'Alexandru Ant', 'close-up-of-a-curved-glass-edge-with-colorful-light-reflections-w3GNltMdZVg'),
    ('voice-face', 'Face through water', 'Aleksandra Sapozhnikova', 'woman-holding-glass-of-water--fjn-XLscvw'),
    ('curve', 'Curved glass shadows', 'Declan Sun', 'curved-glass-reflecting-shadows-on-a-textured-surface-49XhqDbKWOc'),
    ('type-vase', 'Vase and hand shadow', 'Sina Gulder', 'glass-vase-with-hand-shadow-TCKpGA8ybP4'),
    ('logo-cube', 'Refracted light', 'Sina Gulder', 'refracted-light-patterns-on-white-surface-lAyaGmdWfzI'),
    ('colour-shadow', 'Glass of water shadow', 'zeliha turk', 'glass-of-water-with-light-refractions-Z31n9hsVaa8'),
    ('ooh-billboard', 'Billboard', 'personalgraphic.com', 'an-empty-billboard-in-the-middle-of-a-city-t0lLGHhnh8w'),
    ('ooh-ivy', 'Ivy wall frames', 'Jannet Serhan', 'two-empty-billboards-in-front-of-a-wall-covered-in-ivy-BynTDnLtsCM'),
    ('apps-tower', 'Tower at dusk', 'Elio Elio', 'modern-glass-building-illuminated-at-dusk-8YMbLoUWO_A'),
    ('dl-wave', 'Dark wave', 'Jack B', 'close-up-photo-of-black-water-at-daytime-o1radglopDA'),
    ('sea', 'Night sea', 'Alexandre Nishimura', 'grayscale-photo-of-body-of-water-jNMPpSpi7mU'),
]
PHOTOS = ['hero-ice', 'imagery-marbles', 'sea', 'dl-wave', 'product-edge', 'voice-face', 'apps-tower', 'logo-cube', 'colour-shadow',
          'type-vase', 'curve', 'grade-natural', 'grade-mist', 'grade-ink', 'grade-mint', 'ooh-billboard', 'ooh-ivy']


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def tokens_css():
    L = ['/* AlterX brand tokens · ' + VERSION + ' */', ':root {']
    L += [f'  --ax-{slug(n)}: {h};' for n, h, _ in PALETTE]
    L += ['', '  --ax-font-display: "Chillax", system-ui, sans-serif;', '  --ax-font-text: "Chillax", system-ui, sans-serif;',
          '  --ax-font-number: "Switzer", system-ui, sans-serif;', '  --ax-font-mono: "Azeret Mono", ui-monospace, monospace;', '']
    for r in TYPE:
        L.append(f'  --ax-type-{slug(r[0])}: {r[2]} {r[3]}px/{r[6]} "{r[1]}";')
    L += ['', f'  --ax-ease: {MOTION["ease"]};'] + [f'  --ax-duration-{k}: {v};' for k, v in MOTION['duration'].items()]
    L += ['}', '', ':root, [data-theme="light"] {'] + [f'  --{t[0].replace("/", "-")}: {t[1]};' for t in TOKENS] + ['}', '']
    L += ['[data-theme="dark"] {'] + [f'  --{t[0].replace("/", "-")}: {t[2]};' for t in TOKENS] + ['}', '']
    L += ['/* The AlterX app (dark) */', '.ax-app {'] + [f'  --app-{slug(n)}: {h};' for n, h, _ in APP] + ['}', '']
    return '\n'.join(L)


def tokens_json():
    return json.dumps({
        'name': 'AlterX', 'version': VERSION,
        'palette': {slug(n): {'name': n, 'hex': h, 'usage': u} for n, h, u in PALETTE},
        'proportion': {slug(n): p for n, p in PROPORTION},
        'theme': {'light': {t[0]: t[1] for t in TOKENS}, 'dark': {t[0]: t[2] for t in TOKENS}},
        'app': {slug(n): h for n, h, _ in APP},
        'type': {'families': {'display': 'Chillax', 'text': 'Chillax', 'number': 'Switzer', 'mono': 'Azeret Mono'},
                 'scale': [{'role': r[0], 'family': r[1], 'weight': r[2], 'size': {'desktop': r[3], 'mobile': r[4]}, 'tracking': r[5], 'lineHeight': r[6], 'use': r[7]} for r in TYPE]},
        'motion': MOTION,
    }, indent=2) + '\n'


def tokens_tailwind():
    pal = ',\n'.join(f"        '{slug(n)}': '{h}'" for n, h, _ in PALETTE)
    app = ',\n'.join(f"          '{slug(n)}': '{h}'" for n, h, _ in APP)
    return f"""/* AlterX brand tokens for Tailwind CSS · {VERSION}
   Use: const alterx = require('./alterx.tailwind.js'); module.exports = {{ presets: [alterx], ... }} */
module.exports = {{
  theme: {{
    extend: {{
      colors: {{
{pal},
        app: {{
{app}
        }}
      }},
      fontFamily: {{
        display: ['Chillax', 'system-ui', 'sans-serif'],
        text: ['Chillax', 'system-ui', 'sans-serif'],
        number: ['Switzer', 'system-ui', 'sans-serif'],
        mono: ['"Azeret Mono"', 'ui-monospace', 'monospace']
      }},
      letterSpacing: {{ display: '-0.055em', heading: '-0.045em', label: '0.08em' }},
      transitionTimingFunction: {{ ax: '{MOTION["ease"]}' }},
      transitionDuration: {{ fast: '200ms', base: '350ms', slow: '900ms', field: '1400ms' }}
    }}
  }}
}};
"""


# ---------------------------------------------------------------- logo files (cut and composited, never redrawn)
def flat(im, rgb):
    a = np.array(im.convert('RGBA'))
    a[:, :, 0], a[:, :, 1], a[:, :, 2] = rgb
    return Image.fromarray(a)


def logos(dst):
    dst.mkdir(parents=True, exist_ok=True)
    img = ASSETS / 'img'
    lock, mark, wm, wmi = (Image.open(img / n).convert('RGBA') for n in ('lockup.png', 'mark.png', 'wordmark.png', 'wordmark-ink.png'))
    # the horizontal lockup is mark (x 0-339) + 50 px gap + wordmark (x 389-916, y 90-167), all at one scale.
    # stacked: the same two pieces from the lockup, centred, with the same 50 px gap.
    mk, wd = lock.crop((0, 0, 339, 278)), lock.crop((389, 90, 916, 167))
    W = max(mk.width, wd.width); st = Image.new('RGBA', (W, mk.height + 50 + wd.height), (0, 0, 0, 0))
    st.alpha_composite(mk, ((W - mk.width) // 2, 0)); st.alpha_composite(wd, ((W - wd.width) // 2, mk.height + 50))
    out = {
        'alterx-lockup-glass.png': lock, 'alterx-lockup-black.png': flat(lock, (9, 11, 10)), 'alterx-lockup-white.png': flat(lock, (245, 246, 243)),
        'alterx-stacked-glass.png': st, 'alterx-stacked-black.png': flat(st, (9, 11, 10)), 'alterx-stacked-white.png': flat(st, (245, 246, 243)),
        'alterx-mark-glass.png': mark, 'alterx-mark-black.png': flat(mark, (9, 11, 10)), 'alterx-mark-white.png': flat(mark, (245, 246, 243)),
        'alterx-wordmark-paper-mint.png': wm, 'alterx-wordmark-ink.png': wmi,
    }
    originals = {'alterx-lockup-glass.png': 'lockup.png', 'alterx-mark-glass.png': 'mark.png', 'alterx-wordmark-paper-mint.png': 'wordmark.png', 'alterx-wordmark-ink.png': 'wordmark-ink.png'}
    for n, im in out.items():
        if n in originals:
            shutil.copy(img / originals[n], dst / n)   # the original files, byte for byte
        else:
            im.save(dst / n, optimize=True)
    shutil.copy(img / 'app-mark.png', dst / 'alterx-app-mark.png')
    # app icon: the app mark centred on the app background, 1024 px, square (the platform applies the corner mask)
    ic = Image.new('RGBA', (1024, 1024), (25, 25, 25, 255)); am = mark.copy(); w = int(1024 * .62); am = am.resize((w, round(w * am.height / am.width)), Image.LANCZOS)
    ic.alpha_composite(am, ((1024 - am.width) // 2, (1024 - am.height) // 2)); ic.convert('RGB').save(dst / 'alterx-app-icon-1024.png', optimize=True)
    return {n: Image.open(dst / n).size for n in sorted(p.name for p in dst.iterdir())}


def icons(dst):
    mark = Image.open(ASSETS / 'img' / 'mark.png').convert('RGBA')
    for size, name, k in ((64, 'favicon.png', .8), (180, 'apple-touch-icon.png', .66)):
        c = Image.new('RGBA', (size, size), (9, 11, 10, 255)); w = int(size * k); m = mark.resize((w, round(w * mark.height / mark.width)), Image.LANCZOS)
        c.alpha_composite(m, ((size - m.width) // 2, (size - m.height) // 2)); c.convert('RGB').save(dst / name)
    og = Image.new('RGBA', (1200, 630), (9, 11, 10, 255)); lk = Image.open(ASSETS / 'img' / 'lockup.png').convert('RGBA'); w = 640
    lk = lk.resize((w, round(w * lk.height / lk.width)), Image.LANCZOS); og.alpha_composite(lk, ((1200 - w) // 2, (630 - lk.height) // 2))
    og.convert('RGB').save(dst / 'og.jpg', quality=90)


# ---------------------------------------------------------------- layout
ARROW = '<svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5"/></svg>'


def layout(meta, body, slugname):
    title = meta['title']
    full = 'AlterX brand identity' if slugname == 'index' else f'{title} · AlterX brand identity'
    nav = ''.join(f'<a href="/{s}/"{" aria-current=page" if s == slugname else ""}>{t}</a>' for s, t, _, _ in PAGES)
    mnav = ''.join(f'<a class="pg" href="/{s}/"{" aria-current=page" if s == slugname else ""}><span>{i + 1:02d}</span>{t}</a>' for i, (s, t, _, _) in enumerate(PAGES))
    fnav = ''.join(f'<a href="/{s}/">{t}</a>' for s, t, _, _ in PAGES)
    nxt = ''
    if slugname in [p[0] for p in PAGES]:
        i = [p[0] for p in PAGES].index(slugname)
        if i + 1 < len(PAGES):
            s, t, ph, _ = PAGES[i + 1]
            nxt = f'<div class="wrap"><nav class="next" aria-label="Next chapter"><a href="/{s}/"><div><span class="lab">Next · {i + 2:02d}</span><b>{t}</b></div><img src="/assets/photo/{ph}.jpg" alt="" loading="lazy"></a></nav></div>'
        else:
            nxt = f'<div class="wrap"><nav class="next" aria-label="Back to start"><a href="/"><div><span class="lab">Back to the start</span><b>Index</b></div><img src="/assets/photo/sea.jpg" alt="" loading="lazy"></a></nav></div>'
    scripts = ''.join(f'<script src="/js/{s}"></script>' for s in ['site.js', 'data.js'] + meta.get('scripts', []))
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{full}</title>
<meta name="description" content="{meta['desc']}">
<meta property="og:title" content="{full}">
<meta property="og:description" content="{meta['desc']}">
<meta property="og:image" content="/assets/og.jpg">
<meta name="theme-color" content="#090B0A">
<link rel="icon" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/chillax-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/chillax-400.woff2" as="font" type="font/woff2" crossorigin>
<script>try{{var t=localStorage.getItem('ax-theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}}catch(e){{document.documentElement.dataset.theme='light'}}</script>
<link rel="stylesheet" href="/css/site.css">
</head>
<body data-page="{slugname}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="/" aria-label="AlterX brand identity, home"><img class="wm-light" src="/assets/img/wordmark-ink.png" alt="AlterX" width="91" height="15"><img class="wm-dark" src="/assets/img/wordmark.png" alt="AlterX" width="91" height="15"></a>
    <nav class="nav" aria-label="Chapters">{nav}</nav>
    <a class="ext" href="{INTERFACE_URL}" target="_blank" rel="noopener">Interface {ARROW}</a>
    <button class="mbtn" aria-expanded="false" aria-controls="mnav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg><span>Menu</span></button>
    <button class="tbtn" aria-label="Switch theme"><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg></button>
  </div>
</header>
<nav class="mnav" id="mnav" aria-label="Chapters">{mnav}<a class="ext" href="{INTERFACE_URL}" target="_blank" rel="noopener">AlterX Interface {ARROW}</a></nav>
<main id="main">
{body}
</main>
{nxt}
<footer class="foot">
  <div class="wrap">
    <div><img class="wm-light" src="/assets/img/wordmark-ink.png" alt="AlterX" width="97" height="16"><img class="wm-dark" src="/assets/img/wordmark.png" alt="AlterX" width="97" height="16">
      <p>The AlterX brand identity: logo, colour, type, imagery, motion and applications. Components, app screens and bots are on the Interface site.</p></div>
    <nav aria-label="Footer">{fnav}<a href="/">Index</a><a href="{INTERFACE_URL}" target="_blank" rel="noopener">Interface site ↗</a></nav>
    <div class="base"><span class="lab">AlterX brand identity · {VERSION}</span><span class="lab">Photography: Unsplash, graded for AlterX</span></div>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
{scripts}
</body>
</html>
'''


def render(text):
    """Expand small macros so the page sources stay readable."""
    text = text.replace('{{INTERFACE}}', INTERFACE_URL).replace('{{VERSION}}', VERSION).replace('{{ARROW}}', ARROW)

    def chap(m):
        n, sl = int(m.group(1)), m.group(2)
        s, t, ph, _ = next(p for p in PAGES if p[0] == sl)
        return f'<div class="wrap chap-top"><span class="lab">Chapter {n:02d} / {len(PAGES):02d}</span><span class="lab">AlterX brand identity</span></div>\n  <h1 class="wrap">{t}</h1>'
    return re.sub(r'\{\{CHAP (\d+) ([a-z]+)\}\}', chap, text)


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / 'assets').mkdir(parents=True)
    for d in ('img', 'photo', 'video'):
        shutil.copytree(ASSETS / d, OUT / 'assets' / d, ignore=shutil.ignore_patterns('appkit*'))
    (OUT / 'assets' / 'fonts').mkdir()
    for f in (ASSETS / 'fonts').iterdir():
        if f.name.startswith(('chillax', 'switzer', 'azeret')):
            shutil.copy(f, OUT / 'assets' / 'fonts' / f.name)
    sizes = logos(OUT / 'assets' / 'logo')
    icons(OUT / 'assets')
    shutil.copytree(SRC / 'css', OUT / 'css'); shutil.copytree(SRC / 'js', OUT / 'js')

    tk = OUT / 'downloads' / 'tokens'; tk.mkdir(parents=True)
    (tk / 'alterx-tokens.css').write_text(tokens_css()); (tk / 'alterx-tokens.json').write_text(tokens_json()); (tk / 'alterx.tailwind.js').write_text(tokens_tailwind())
    data = {'pages': PAGES, 'interface': INTERFACE_URL, 'palette': PALETTE, 'proportion': PROPORTION, 'tokens': TOKENS, 'app': APP, 'type': TYPE, 'motion': MOTION, 'fonts': FONTS,
            'credits': CREDITS, 'photos': PHOTOS, 'logos': {k: list(v) for k, v in sizes.items()},
            'files': {'css': tokens_css(), 'json': tokens_json(), 'tailwind': tokens_tailwind()}}
    (OUT / 'js' / 'data.js').write_text('/* Generated by tools/build.py from one source of truth. */\nwindow.AXDATA = ' + json.dumps(data) + ';\n')

    for f in sorted((SRC / 'pages').glob('*.html')):
        raw = f.read_text()
        m = re.match(r'\s*<!--(.*?)-->\s*', raw, re.S)
        meta, body = json.loads(m.group(1)), render(raw[m.end():])
        name = f.stem
        dest = OUT / 'index.html' if name == 'index' else OUT / '404.html' if name == '404' else OUT / name / 'index.html'
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(layout(meta, body, name))

    # the full kit
    z = OUT / 'downloads' / 'alterx-brand-kit.zip'
    readme = f"""AlterX brand kit · {VERSION}

logo/      PNG with transparency, cut from the master artwork. Glass, flat black, flat white.
           No vector master exists yet, so there are no SVG files.
photos/    Graded photography, 1800 px (grades 900 px). Unsplash License; credits below.
tokens/    Colour, type and motion tokens as CSS, JSON and a Tailwind preset.
video/     Brand reel, MP4, 1080 x 1920, 24 s, silent.

Fonts are not included. Download them from the source under their own licences:
""" + ''.join(f'  {f[0]} ({f[4]}): {f[5]}\n' for f in FONTS) + '\nPhoto credits (Unsplash):\n' + ''.join(f'  {c[1]}: {c[2]}, https://unsplash.com/photos/{c[3]}\n' for c in CREDITS)
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        zf.writestr('alterx-brand-kit/README.txt', readme)
        for p in sorted((OUT / 'assets' / 'logo').iterdir()):
            zf.write(p, f'alterx-brand-kit/logo/{p.name}')
        for n in PHOTOS:
            zf.write(OUT / 'assets' / 'photo' / f'{n}.jpg', f'alterx-brand-kit/photos/alterx-{n}.jpg')
        for p in sorted(tk.iterdir()):
            zf.write(p, f'alterx-brand-kit/tokens/{p.name}')
        zf.write(OUT / 'assets' / 'video' / 'AlterX-brand-reel.mp4', 'alterx-brand-kit/video/AlterX-brand-reel.mp4', compress_type=zipfile.ZIP_STORED)
    mb = z.stat().st_size / 1e6
    with open(OUT / 'js' / 'data.js', 'a') as f:
        f.write(f'window.AXDATA.kitMB = {mb:.1f};\n')
    print(f'built {OUT.relative_to(ROOT)}: kit {mb:.1f} MB')


if __name__ == '__main__':
    main()
