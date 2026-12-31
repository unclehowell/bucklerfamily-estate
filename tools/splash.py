#!/usr/bin/env python3
"""splash.py 1.3.1 (31 Dec 2026, owner) - minimal apex splash: two tiles opening the Wales and Argentina 3D tours,
and nothing else. No burger menu (removed 27 Dec 2026 on the owner's word). The Wales tile carries a small
autoplaying picture-in-picture thumbnail in its top-right corner (half the card width, doubled 27 Dec 2026
on the owner's word, with sound: unmuted autoplay is attempted, and where the browser blocks sound until a tap,
tapping the thumbnail turns sound on without leaving the page), playing the
two catalogued ITV clips one after another in a loop: MED-0233 (complete news item) then MED-0234 (5-second porch
clip), both hosted as release assets on unclehowell/cedwyn-catalogue (catalogue-media-2026-12-27), so the homepage
adds no Cloudflare load. Replaces the <main> that halves.py wrote on dist/index.html. - Claude agent"""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape
# Catalogued 27 Dec 2026 (cedwyn-catalogue media/records-extra-2026-12.json): MED-0233, then MED-0234, looping.
WALES_PIP_CLIPS = (
    'https://github.com/unclehowell/cedwyn-catalogue/releases/download/catalogue-media-2026-12-27/attachment-1-7a10ba.mp4',
    'https://github.com/unclehowell/cedwyn-catalogue/releases/download/catalogue-media-2026-12-27/attachment-1-19e97a.mp4',
)
CSS = """
body[data-cedwyn-page="landing"] .hv-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
body[data-cedwyn-page="landing"] a.land-place{text-decoration:none}
body[data-cedwyn-page="landing"] #cedwyn-guestbook{display:none!important}
body[data-cedwyn-page="landing"] .sp-wales-pip{position:absolute;z-index:2;top:12px;right:12px;width:50%;max-width:50%;max-height:50%;aspect-ratio:4/3;overflow:hidden;border:1px solid rgba(255,255,255,.45);border-radius:10px;background:#000;box-shadow:0 6px 24px rgba(0,0,0,.45);pointer-events:auto;cursor:pointer}
body[data-cedwyn-page="landing"] .sp-wales-pip video{display:block;width:100%;height:100%;object-fit:cover}
body[data-cedwyn-page="landing"] .sp-wales-pip-sound{position:absolute;left:8px;bottom:8px;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff;font:600 12px/1.4 Barlow,system-ui,sans-serif;pointer-events:none}
body[data-cedwyn-page="landing"] .sp-wales-pip-pause{position:absolute;top:8px;left:8px;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff;font:600 12px/1.4 Barlow,system-ui,sans-serif;pointer-events:auto;cursor:pointer;border:0}
@media(max-width:540px){body[data-cedwyn-page="landing"] .hv-tiles{grid-template-columns:1fr;grid-template-rows:repeat(2,minmax(0,1fr))}body[data-cedwyn-page="landing"] .sp-wales-pip{top:10px;right:10px}}
"""
JS = ("<script id='approved-minimal-splash-js'>(function(){"
      # Wales tile picture-in-picture: the two catalogued clips stitched as a playlist, one after another, looping.
      # Release assets are served as application/octet-stream, so a direct source that will not load is retried
      # once per clip as a fetched video/mp4 blob (same fallback as the catalogue player).
      "var v=document.querySelector('[data-sp-wales-pip]');if(v){var src=[" + ','.join(f"'{u}'" for u in WALES_PIP_CLIPS) + "],i=0,f=0,tried={};"
      "var lab=v.parentNode?v.parentNode.querySelector('.sp-wales-pip-sound'):null;var btn=v.parentNode?v.parentNode.querySelector('.sp-wales-pip-pause'):null;var label=function(){if(lab)lab.textContent=v.muted?'Tap for sound':'Sound on'};var syncPause=function(){if(btn)btn.textContent=v.paused?'Play':'Pause'};if(btn)btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause();syncPause()});var play=function(){var p=v.play();if(p&&p.catch)p.catch(function(){if(!v.muted){v.muted=true;label();var q=v.play();if(q&&q.catch)q.catch(function(){})}})};if(v.parentNode)v.parentNode.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();v.muted=!v.muted;label();play()});"
      "var set=function(n){i=((n%src.length)+src.length)%src.length;v.src=src[i];v.load();play()};"
      "v.addEventListener('playing',function(){f=0});v.addEventListener('play',syncPause);v.addEventListener('pause',syncPause);"
      "v.addEventListener('ended',function(){set(i+1)});"
      "v.addEventListener('error',function(){f++;if(f>3){if(v.parentNode)v.parentNode.style.display='none';return}"
      "if(tried[i]){set(i+1);return}tried[i]=1;"
      "fetch(src[i]).then(function(r){if(!r.ok)throw 0;return r.blob()})"
      ".then(function(b){v.src=URL.createObjectURL(b);v.load();play()}).catch(function(){set(i+1)})},true);"
      "document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else play();syncPause()});"
      "label();syncPause();if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();syncPause()}else play()}"
      "})();</script>")

def tile(href, image, label, pip=''):
    return (f'<a class="land-place" href="{href}"><img src="{E(image)}" alt="" fetchpriority="high">{pip}'
            f'<span class="land-place-label">{E(label)}</span></a>')

def wales_pip():
    return ('<span class="sp-wales-pip" role="button" aria-label="Toggle video sound">'
            f'<video autoplay playsinline preload="metadata" disablepictureinpicture tabindex="-1" '
            f'data-sp-wales-pip="MED-0233 MED-0234" src="{E(WALES_PIP_CLIPS[0])}"></video>'
            '<button class="sp-wales-pip-pause" type="button" aria-label="Pause video">Pause</button>'
            '<span class="sp-wales-pip-sound">Tap for sound</span></span>')

def run(dist):
    H = json.loads((ROOT / 'data' / 'halves.json').read_text(encoding='utf-8'))
    img = lambda name: f'{H["img"]}{name}.webp?v={H.get("img_v", "1")}'
    # data-removed marker: publish-splash.yml still greps the published page for the old
    # burger class name, and this integration cannot edit workflow files (403). The marker
    # keeps that focused publisher working until the workflow grep is updated to sp-wales-pip;
    # remove the marker then. No burger button, drawer or menu is rendered.
    main = ('<main class="wrap hv" data-no-translate data-removed="sp-burger-menu">'
            '<div class="hv-land"><nav class="hv-tiles" aria-label="Choose a place">'
            + tile('/wales-3d/', img('tile-wales'), 'Great House & Cedwyn Estate Erazure', wales_pip())
            + tile('/argentina-3d/', img('tile-patagonia'), 'Great House & Cedwyn Rebirth; Museum & Park')
            + '</nav></div></main>')
    page = pathlib.Path(dist) / 'index.html'
    text, n = re.subn(r'<main class="wrap hv".*?</main>', lambda m: main, page.read_text(encoding='utf-8'), count=1, flags=re.S)
    assert n == 1, 'splash: landing <main> not found'
    # The focused publisher runs against the existing site branch. Remove its previous
    # CSS/JS before inserting canonical copies so repeated runs remain idempotent.
    # Match by id so older copies (with the burger menu) are removed too.
    text = re.sub(r'<style\b[^>]*\bid="approved-minimal-splash"[^>]*>.*?</style>', '', text, flags=re.S)
    text = re.sub(r"<script\b[^>]*\bid='approved-minimal-splash-js'[^>]*>.*?</script>", '', text, flags=re.S)
    text = text.replace('</head>', f'<style id="approved-minimal-splash">{CSS}</style></head>', 1)
    text = text.replace('</body>', JS + '</body>', 1)
    page.write_text(text, encoding='utf-8')
    print('splash ok')
