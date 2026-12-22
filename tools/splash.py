#!/usr/bin/env python3
"""splash.py 1.0.0 (22 Dec 2026, owner) - minimal apex splash: two tiles opening the Wales and Argentina 3D tours, and a
top-right menu listing every webapp. Replaces the <main> that halves.py wrote on dist/index.html. - Claude agent"""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape
MENU = [
    ('Tours and places', 'wales terrain argentina-3d patagonia estate directory'),
    ('Maps and land', 'maps tithe-h3 chubut-h3 infographic'),
    ('Records and evidence', 'wiki records docs wayback nomenclature preservation'),
    ('Research', 'research theories forensic language-forensics csscpsg military review meeting mr-wolf spill'),
    ('The case and public bodies', 'fcg oldbill courtdrills accounts authorities wdtk dartboard whattheydontsay that-old-chestnut app'),
    ('Story and family', 'story documentary ebooks blog familytree thousand-cuts fb fb2'),
    ('Questions and post', 'qa chat email emails'),
    ('Art, games and shop', 'nft-art arcade chess kissed-frogs piano-hero peekaboo bloculous garden shop gifts'),
    ('Running the sites', 'projects watchtower hubspot cloudflare cyberspace analytics uptime releases changelog molt tweak erp settings'),
]
EXTRA = {'arcade': 'Arcade', 'hubspot': 'HubSpot · Task Control', 'garden': 'Flower Garden'}
CSS = """
body[data-cedwyn-page="landing"] .hv-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
body[data-cedwyn-page="landing"] a.land-place{text-decoration:none}
body[data-cedwyn-page="landing"] #cedwyn-guestbook{display:none!important}
.sp-burger{position:fixed;z-index:20;top:calc(env(safe-area-inset-top,0px) + 14px);right:calc(env(safe-area-inset-right,0px) + 14px);width:48px;height:48px;display:grid;place-content:center;gap:5px;padding:0;border:1px solid rgba(255,255,255,.35);border-radius:12px;background:rgba(8,12,17,.72);cursor:pointer}
.sp-burger span{display:block;width:22px;height:2px;background:#fff}
.sp-drawer{position:fixed;inset:0 0 0 auto;width:min(360px,88vw);height:100%;height:100dvh;max-height:none;margin:0 0 0 auto;padding:0;border:0;overflow-y:auto;overscroll-behavior:contain;background:#0c1117;color:#f4f6f8}
.sp-drawer[open]{animation:sp-in .25s ease-out}
@keyframes sp-in{from{transform:translateX(100%)}}
.sp-drawer::backdrop{background:rgba(2,5,9,.6)}
.sp-head{position:sticky;top:0;display:flex;justify-content:flex-end;padding:14px;background:#0c1117}
.sp-close{width:48px;height:48px;border:0;background:none;color:#fff;font:300 34px/1 system-ui,sans-serif;cursor:pointer}
.sp-drawer section{padding:0 20px 18px}
.sp-drawer h3{margin:0 0 4px;color:#aebdca;font:600 12px/1.3 Barlow,system-ui,sans-serif;letter-spacing:.13em;text-transform:uppercase}
.sp-drawer ul{list-style:none;margin:0;padding:0}
.sp-drawer a{display:block;padding:10px 0;color:#f4f6f8;font:500 16px/1.3 Barlow,system-ui,sans-serif;text-decoration:none}
.sp-drawer a:hover,.sp-drawer a:focus-visible{text-decoration:underline}
@media(max-width:540px){body[data-cedwyn-page="landing"] .hv-tiles{grid-template-columns:1fr;grid-template-rows:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.sp-drawer[open]{animation:none}}
"""
JS = ("<script id='approved-minimal-splash-js'>(function(){var d=document.getElementById('sp-menu'),o=document.querySelector('.sp-burger');"
      "o.addEventListener('click',function(){d.showModal()});d.querySelector('.sp-close').addEventListener('click',function(){d.close()});"
      "d.addEventListener('click',function(e){if(e.target===d)d.close()})})();</script>")

def menu(cfg, H):
    titles = {t['id']: t.get('nav_title') or t.get('title') or t['id'] for t in cfg['themes']}
    for k, v in EXTRA.items():
        titles.setdefault(k, v)
    online = set(H.get('groups', {}).get('online_only', []))
    groups = [(name, [i for i in ids.split() if i in titles]) for name, ids in MENU]
    named = {i for _, ids in groups for i in ids}
    groups.append(('More', [i for i in titles if i not in named]))   # a new theme is never lost
    return ''.join(f'<section><h3>{E(name)}</h3><ul>' + ''.join(
        f'<li><a href="{"/online/" if i in online else "/"}{E(i)}/">{E(titles[i])}</a></li>' for i in ids) + '</ul></section>'
        for name, ids in groups if ids)

def tile(href, image, label):
    return (f'<a class="land-place" href="{href}"><img src="{E(image)}" alt="" fetchpriority="high">'
            f'<span class="land-place-label">{E(label)}</span></a>')

def run(dist):
    cfg = json.loads((ROOT / 'themes.json').read_text(encoding='utf-8'))
    H = json.loads((ROOT / 'data' / 'halves.json').read_text(encoding='utf-8'))
    img = lambda name: f'{H["img"]}{name}.webp?v={H.get("img_v", "1")}'
    main = ('<main class="wrap hv" data-no-translate><div class="hv-land"><nav class="hv-tiles" aria-label="Choose a place">'
            + tile('/wales-3d/', img('tile-wales'), 'Great House & Cedwyn Estate Erazure')
            + tile('/argentina-3d/', img('tile-patagonia'), 'Great House & Cedwyn Rebirth; Museum & Park')
            + '</nav></div><button type="button" class="sp-burger" aria-label="All webapps" aria-haspopup="dialog" aria-controls="sp-menu">'
            '<span></span><span></span><span></span></button><dialog class="sp-drawer" id="sp-menu" aria-label="All webapps">'
            '<div class="sp-head"><button type="button" class="sp-close" aria-label="Close">×</button></div>'
            f'<nav>{menu(cfg, H)}</nav></dialog></main>')
    page = pathlib.Path(dist) / 'index.html'
    text, n = re.subn(r'<main class="wrap hv".*?</main>', lambda m: main, page.read_text(encoding='utf-8'), count=1, flags=re.S)
    assert n == 1, 'splash: landing <main> not found'
    # The focused publisher runs against the existing site branch. Remove its previous
    # CSS/JS before inserting canonical copies so repeated runs remain idempotent.
    text = re.sub(r'<style\b[^>]*>(?:(?!</style>).)*?\.sp-burger(?:(?!</style>).)*?</style>', '', text, flags=re.S)
    text = re.sub(r'<script\b[^>]*>\s*\(function\(\)\{var d=document\.getElementById\([\'"]sp-menu[\'"]\).*?</script>', '', text, flags=re.S)
    text = text.replace('</head>', f'<style id="approved-minimal-splash">{CSS}</style></head>', 1)
    text = text.replace('</body>', JS + '</body>', 1)
    page.write_text(text, encoding='utf-8')
    print('splash ok')
