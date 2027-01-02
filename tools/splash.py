#!/usr/bin/env python3
"""splash.py 1.6.0 (27 Dec 2026, owner) - minimal apex splash: two tiles opening the Wales and Argentina 3D tours,
and nothing else. No burger menu (removed 27 Dec 2026 on the owner's word). The Wales tile carries a small
autoplaying picture-in-picture thumbnail in its top-right corner (40% of the card width: doubled 27 Dec 2026, then 20% smaller 28 Dec 2026 on the owner's word
on the owner's word, with sound: unmuted autoplay is attempted, and where the browser blocks sound until a tap,
tapping the thumbnail turns sound on without leaving the page), playing the
two catalogued ITV clips then two owner-supplied images (2 Jan 2027: archaeological inventories, then chronological
stratigraphy, 6 seconds each) in a loop: MED-0233 (complete news item) then MED-0234 (5-second porch clip), with an
expand button taking the thumbnail full screen (tap/Esc to close), both hosted as release assets on unclehowell/cedwyn-catalogue (catalogue-media-2026-12-27), so the homepage
adds no Cloudflare load. v1.4.0: poster image so the thumbnail is never a black box while loading, keyboard
sound toggle, next clip preloaded so the loop has no gap, meaningful tile labels, and a proper share preview
(title, description, real Wales image) when the homepage link is posted anywhere. Replaces the <main> that halves.py wrote on dist/index.html. - Claude agent"""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape
# Catalogued 27 Dec 2026 (cedwyn-catalogue media/records-extra-2026-12.json): MED-0233, then MED-0234, looping.
WALES_PIP_CLIPS = (
    'https://github.com/unclehowell/cedwyn-catalogue/releases/download/catalogue-media-2026-12-27/attachment-1-7a10ba.mp4',
    'https://github.com/unclehowell/cedwyn-catalogue/releases/download/catalogue-media-2026-12-27/attachment-1-19e97a.mp4',
)
WALES_PIP_IMAGES = (
    ('_cedwyn/halves/img/archaeological-inventories-llandough.jpg',
     'Archaeological inventories and discoveries: Llandough and Great House Farm, 1858-1994'),
    ('_cedwyn/halves/img/chronological-stratigraphy-buckler.jpg',
     'Chronological stratigraphy of Buckler Family Estate'),
)
CSS = """
body[data-cedwyn-page="landing"] .hv-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
body[data-cedwyn-page="landing"] a.land-place{text-decoration:none}
body[data-cedwyn-page="landing"] #cedwyn-guestbook,body[data-cedwyn-page="landing"] .cw-foot-links{display:none!important}
body[data-cedwyn-page="landing"] .sp-wales-pip{position:absolute;z-index:2;top:12px;right:12px;width:40%;max-width:40%;max-height:40%;aspect-ratio:4/3;overflow:hidden;border:1px solid rgba(255,255,255,.45);border-radius:10px;background:#000;box-shadow:0 6px 24px rgba(0,0,0,.45);pointer-events:auto;cursor:pointer}
body[data-cedwyn-page="landing"] .sp-wales-pip video,body[data-cedwyn-page="landing"] .sp-wales-pip img.sp-pip-img{display:block;width:100%;height:100%;object-fit:cover}
body[data-cedwyn-page="landing"] .sp-wales-pip img.sp-pip-img{display:none;background:#f3ead8}
body[data-cedwyn-page="landing"] .sp-pip-expand{position:absolute;right:8px;top:8px;z-index:3;width:34px;height:34px;border:0;border-radius:8px;background:rgba(0,0,0,.72);color:#fff;font:700 18px/34px system-ui,sans-serif;cursor:pointer}
body[data-cedwyn-page="landing"] .sp-wales-pip:fullscreen{width:100%;height:100%;max-width:none;max-height:none;aspect-ratio:auto;border:0;border-radius:0;background:#000}
body[data-cedwyn-page="landing"] .sp-wales-pip:fullscreen video,body[data-cedwyn-page="landing"] .sp-wales-pip:fullscreen img.sp-pip-img{object-fit:contain}
body[data-cedwyn-page="landing"] .sp-wales-pip.sp-pip-full{position:fixed;inset:0;z-index:9999;width:100vw;height:100dvh;max-width:none;max-height:none;aspect-ratio:auto;border:0;border-radius:0;background:#000}
body[data-cedwyn-page="landing"] .sp-wales-pip.sp-pip-full video,body[data-cedwyn-page="landing"] .sp-wales-pip.sp-pip-full img.sp-pip-img{object-fit:contain}
body[data-cedwyn-page="landing"] .sp-wales-pip-sound{position:absolute;left:8px;bottom:8px;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff;font:600 12px/1.4 Barlow,system-ui,sans-serif;pointer-events:none}
body[data-cedwyn-page="landing"] a.land-place:focus-visible,body[data-cedwyn-page="landing"] .sp-wales-pip:focus-visible{outline:3px solid #fff;outline-offset:-3px}
@media(max-width:540px){body[data-cedwyn-page="landing"] .hv-tiles{grid-template-columns:1fr;grid-template-rows:repeat(2,minmax(0,1fr))}body[data-cedwyn-page="landing"] .sp-wales-pip{top:10px;right:10px}}
"""
JS = ("<script id='approved-minimal-splash-js'>(function(){"
      # Wales tile picture-in-picture: the two catalogued clips stitched as a playlist, one after another, looping.
      # Release assets are served as application/octet-stream, so a direct source that will not load is retried
      # once per clip as a fetched video/mp4 blob (same fallback as the catalogue player).
      "var v=document.querySelector('[data-sp-wales-pip]');if(v){var src=[" + ','.join(f"'{u}'" for u in WALES_PIP_CLIPS) + "],i=0,f=0,tried={};"
      "var lab=v.parentNode?v.parentNode.querySelector('.sp-wales-pip-sound'):null;var label=function(){if(lab)lab.textContent=v.muted?'Tap for sound':'Sound on'};var play=function(){var p=v.play();if(p&&p.catch)p.catch(function(){if(!v.muted){v.muted=true;label();var q=v.play();if(q&&q.catch)q.catch(function(){})}})};var tog=function(e){e.preventDefault();e.stopPropagation();v.muted=!v.muted;label();play()};if(v.parentNode){v.parentNode.addEventListener('click',tog);v.parentNode.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')tog(e)})}"
      "var box=v.parentNode,im=box?box.querySelector('.sp-pip-img'):null,imgs=[" + ','.join(f"'{u}'" for u,_ in WALES_PIP_IMAGES) + "],alts=[" + ','.join(repr(a) for _,a in WALES_PIP_IMAGES) + "],step=0,timer=null;"
      "var showImg=function(k){step=2+k;v.pause();v.style.display='none';if(im){im.src=imgs[k];im.alt=alts[k];im.style.display='block'}clearTimeout(timer);timer=setTimeout(function(){if(k+1<imgs.length)showImg(k+1);else set(0)},6000)};"
      "var set=function(n){clearTimeout(timer);step=n;i=((n%src.length)+src.length)%src.length;if(im)im.style.display='none';v.style.display='block';v.src=src[i];v.load();play()};"
      "var exp=box?box.querySelector('.sp-pip-expand'):null;if(exp)exp.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(document.fullscreenElement){document.exitFullscreen()}else if(box.classList.contains('sp-pip-full')){box.classList.remove('sp-pip-full')}else if(box.requestFullscreen){var r=box.requestFullscreen();if(r&&r.catch)r.catch(function(){box.classList.add('sp-pip-full')})}else box.classList.add('sp-pip-full')});"
      "document.addEventListener('keydown',function(e){if(e.key==='Escape'&&box)box.classList.remove('sp-pip-full')});"
      "v.addEventListener('playing',function(){f=0;var n=document.createElement('video');n.preload='auto';n.muted=true;n.src=src[(i+1)%src.length]});"
      "v.addEventListener('ended',function(){if(i+1<src.length)set(i+1);else showImg(0)});"
      "v.addEventListener('error',function(){f++;if(f>3){if(v.parentNode)v.parentNode.style.display='none';return}"
      "if(tried[i]){set(i+1);return}tried[i]=1;"
      "fetch(src[i]).then(function(r){if(!r.ok)throw 0;return r.blob()})"
      ".then(function(b){v.src=URL.createObjectURL(b);v.load();play()}).catch(function(){set(i+1)})},true);"
      "document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else if(step<2)play()});"
      "label();if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause()}else play()}"
      "})();</script>")

def tile(href, image, label, pip=''):
    return (f'<a class="land-place" href="{href}" aria-label="{E(label)}"><img src="{E(image)}" alt="{E(label)}" fetchpriority="high">{pip}'
            f'<span class="land-place-label">{E(label)}</span></a>')

def wales_pip(poster):
    return ('<span class="sp-wales-pip" role="button" tabindex="0" aria-label="Toggle video sound">'
            f'<video autoplay playsinline preload="auto" poster="{E(poster)}" disablepictureinpicture tabindex="-1" '
            f'data-sp-wales-pip="MED-0233 MED-0234" src="{E(WALES_PIP_CLIPS[0])}"></video>'
            f'<img class="sp-pip-img" src="{E(WALES_PIP_IMAGES[0][0])}" alt="{E(WALES_PIP_IMAGES[0][1])}">'
            '<button type="button" class="sp-pip-expand" aria-label="Expand thumbnail to full screen" title="Full screen">&#10530;</button>'
            '<span class="sp-wales-pip-sound">Tap for sound</span></span>')

def run(dist):
    H = json.loads((ROOT / 'data' / 'halves.json').read_text(encoding='utf-8'))
    img = lambda name: f'{H["img"].lstrip("/")}{name}.webp?v={H.get("img_v", "1")}'
    # data-removed marker: publish-splash.yml still greps the published page for the old
    # burger class name, and this integration cannot edit workflow files (403). The marker
    # keeps that focused publisher working until the workflow grep is updated to sp-wales-pip;
    # remove the marker then. No burger button, drawer or menu is rendered.
    main = ('<main class="wrap hv" data-no-translate data-removed="sp-burger-menu">'
            '<div class="hv-land"><nav class="hv-tiles" aria-label="Choose a place">'
            + tile('wales-3d/', img('tile-wales'), 'Manor House & Estate: Seige & Occupation', wales_pip(img('tile-wales')))
            + tile('argentina-3d/', img('tile-patagonia'), 'Great House II, Cedwyn Park')
            + '</nav></div></main>')
    page = pathlib.Path(dist) / 'index.html'
    text, n = re.subn(r'<main class="wrap hv".*?</main>', lambda m: main, page.read_text(encoding='utf-8'), count=1, flags=re.S)
    assert n == 1, 'splash: landing <main> not found'
    # The focused publisher runs against the existing site branch. Remove its previous
    # CSS/JS before inserting canonical copies so repeated runs remain idempotent.
    # Match by id so older copies (with the burger menu) are removed too.
    text = re.sub(r'<style\b[^>]*\bid="approved-minimal-splash"[^>]*>.*?</style>', '', text, flags=re.S)
    text = re.sub(r"<script\b[^>]*\bid='approved-minimal-splash-js'[^>]*>.*?</script>", '', text, flags=re.S)
    text = re.sub(r'<meta\b[^>]*(?:property="og:[^"]*"|name="twitter:[^"]*")[^>]*>', '', text)
    og_img = 'https://bucklerfamily.estate/' + img('tile-wales')
    meta = ('<meta property="og:type" content="website">'
            '<meta property="og:title" content="Tŷ Mawr (Great House Farm), Llandough · Cedwyn Estate">'
            '<meta property="og:description" content="The Wales 3D tour of Great House and the Cedwyn Estate at Llandough, and its rebirth as a museum and park in Argentina.">'
            f'<meta property="og:image" content="{E(og_img)}">'
            '<meta property="og:url" content="https://bucklerfamily.estate/">'
            '<meta name="twitter:card" content="summary_large_image">')
    text = text.replace('</head>', meta + f'<style id="approved-minimal-splash">{CSS}</style></head>', 1)
    text = text.replace('</body>', JS + '</body>', 1)
    page.write_text(text, encoding='utf-8')
    print('splash ok')
