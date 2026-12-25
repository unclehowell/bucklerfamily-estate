#!/usr/bin/env python3
"""Build consolidated visitor-facing areas while preserving legacy theme routes.

The area registry is deliberately separate from historical parcel identification:
serendipity_slot is an editorial index, never a claimed tithe plot number.
"""
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
AREA_DATA = ROOT / "data" / "site-areas.json"
EV_LINK = "/research/evidence/ev-0215-tithe-apportionment-john-williams-c1841/"

def esc(v):
    return html.escape(str(v or ""), quote=True)

def a(href, label, cls=""):
    return '<a' + (' class="' + esc(cls) + '"' if cls else '') + ' href="' + esc(href) + '">' + esc(label) + '</a>'

def shell(title, description, body):
    return '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow"><title>''' + esc(title) + ''' — Cedwyn</title>
<meta name="description" content="''' + esc(description) + '''">
<style>
:root{color-scheme:light;--wiki-bg:#f8f9fa;--wiki-paper:#fff;--wiki-text:#202122;--wiki-muted:#54595d;--wiki-border:#a2a9b1;--wiki-soft-border:#c8ccd1;--wiki-link:#0645ad}
html{background:var(--wiki-bg)}html[data-ghf-mode="night"]{--wiki-bg:#0f1115;--wiki-paper:#161a20;--wiki-text:#e8e8ee;--wiki-muted:#b6bdc8;--wiki-border:#4b5563;--wiki-soft-border:#303844;--wiki-link:#9cc8ff}body{margin:0;background:var(--wiki-bg);color:var(--wiki-text);font:14px/1.6 Arial,"Liberation Sans",sans-serif}
a{color:var(--wiki-link);text-decoration:none}a:hover{text-decoration:underline}
main{max-width:1320px;min-height:60vh;margin:0 auto;padding:1.5rem clamp(1rem,3vw,2.5rem) 3rem;background:var(--wiki-paper);border-left:1px solid var(--wiki-soft-border);border-right:1px solid var(--wiki-soft-border);box-sizing:border-box}
h1,h2,h3{font-family:Georgia,"Times New Roman",serif;font-weight:normal;line-height:1.3}h1{font-size:1.9rem;border-bottom:1px solid var(--wiki-border);padding-bottom:.3em}h2{font-size:1.3rem;margin:.4rem 0}
.lede{max-width:85ch;color:var(--wiki-muted)}.note{border-left:3px solid var(--wiki-border);padding:.35rem .8rem;margin:1rem 0;color:var(--wiki-muted)}
.nav{display:flex;flex-wrap:wrap;gap:.75rem;margin:1rem 0}.nav a{border:1px solid var(--wiki-soft-border);padding:.35rem .6rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:.75rem;margin:1rem 0}
.card{border:1px solid var(--wiki-soft-border);background:var(--wiki-paper);padding:.85rem;min-width:0}.meta{font-size:.82rem;color:var(--wiki-muted)}.card p{margin:.4rem 0;overflow-wrap:anywhere}
button{font:inherit;border:1px solid var(--wiki-border);padding:.45rem .7rem;background:var(--wiki-paper);color:inherit;cursor:pointer}button[aria-pressed="true"]{border-bottom:3px solid var(--wiki-link);font-weight:bold}
.tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin:.8rem 0}
[hidden]{display:none!important}.arcade-loading{padding:16px;color:var(--wiki-muted)}.arcade-loading::before{content:"";display:inline-block;width:16px;height:16px;border:2px solid var(--wiki-soft-border);border-top-color:var(--wiki-link);border-radius:50%;margin-right:10px;animation:arcade-spin 1s linear infinite}@keyframes arcade-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.arcade-loading::before{animation:none}}.frame{display:block;width:100%;height:min(76vh,900px);min-height:480px;border:1px solid var(--wiki-soft-border);background:var(--wiki-paper)}
code{overflow-wrap:anywhere}
</style>
</head><body><main>''' + body + '''</main></body></html>'''

def render_area_index(doc):
    # 31 Oct 2026: counts come from the registry (area_count / source_theme_count / parcel_total), not fixed numbers - Sion's Tab agent
    n = len(doc.get("areas", []))
    ns = int(doc.get("source_theme_count") or 0)
    total = int(doc.get("parcel_total") or 59)
    cards = []
    for area in doc.get("areas", []):
        slot = int(area.get("serendipity_slot") or 0)
        source = ", ".join(area.get("source_themes", []))
        target = area.get("path", "/")
        status = area.get("parcel_mapping_status", "historic_plot_number_pending_verification")
        parcel = area.get("tithe_parcel_number")
        parcel_label = ("Tithe plot no. " + str(parcel)) if parcel else ("Historic plot number: not yet verified (editorial slot %02d)" % slot)
        cards.append(
            '<article class="card"><p class="meta">Webapp %d of %d · editorial serendipity slot %02d · %s</p>' % (slot, total, slot, esc(parcel_label)) +
            '<h2>' + a(target, area.get("title", area.get("id", "Page area"))) + '</h2>' +
            '<p>' + esc(area.get("description", "")) + '</p>' +
            '<p class="meta">Source themes: <code>' + esc(source) + '</code></p>' +
            '<p class="meta">Parcel link status: ' + esc(status.replace("_", " ")) + '</p></article>'
        )
    body = (
        '<nav class="nav">' + a("/parcels/", "The 36 parcels") + a(EV_LINK, "Read the tithe artifact") +
        a("/wiki/evidence/", "Level 1 · Evidence register") + a("/wiki/observations/", "Level 2 · Observations") + '</nav>' +
        '<h1>%d page areas · %d of the estate\'s %d parcels</h1>' % (n, n, total) +
        '<p class="lede">The website currently has %d source themes. This index groups them into %d visitor-facing areas,' % (ns, n) + ' keeping legacy routes available so old links continue to work. Each slot is an editorial prompt for serendipitous browsing, not a historical plot number or a claim that the website area occupies that land.</p>' +
        '<div class="note"><strong>Parcel matching is not yet established.</strong> The c.1841 tithe apportionment identifies 36 plots occupied by John Williams, but the original schedule and map have not yet been checked row-by-row against the proposed website-area pairings. No slot below should be read as a verified tithe number. Start with ' +
        a(EV_LINK, "EV-0215, the tithe artifact") + ' and replace an editorial slot with an actual plot number only after checking the source image and area row.</div>' +
        '<div class="nav">' + a("/wiki/reference/", "Wiki references: names and dictionary") + a("/arcade/", "Arcade: NFT gallery and games") + '</div>' +
        '<section class="grid">' + ''.join(cards) + '</section>'
    )
    return shell("%d page areas" % n, "A transparent index that groups %d source themes into %d visitor-facing areas and records parcel matching as pending source review." % (ns, n), body)

def render_tabs(title, intro, tabs):
    tab_html = ''.join('<button type="button" data-src="' + esc(src) + '" data-label="' + esc(label) + '" aria-pressed="' + ('true' if i == 0 else 'false') + '">' + esc(label) + '</button>' for i, (label, src) in enumerate(tabs))
    iframe = '<iframe class="frame" title="' + esc(title + " — " + tabs[0][0]) + '" src="' + esc(tabs[0][1]) + '" loading="lazy" referrerpolicy="same-origin"></iframe>'
    script = '''<script>
(function(){var root=document.querySelector('[data-tabs]');if(!root)return;var frame=root.querySelector('iframe');root.querySelectorAll('button[data-src]').forEach(function(b){b.addEventListener('click',function(){var src=b.getAttribute('data-src');if(frame.getAttribute('src')!==src)frame.setAttribute('src',src);root.querySelectorAll('button[data-src]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});frame.title=''' + json.dumps(title) + '''+' — '+b.getAttribute('data-label');});});})();
</script>'''
    body = '<nav class="nav">' + a("/parcels/site-areas/", "All page areas") + a("/wiki/evidence/", "Evidence register") + '</nav><h1>' + esc(title) + '</h1>' + ('<p class="lede">' + esc(intro) + '</p>' if intro else '') + '<div data-tabs><div class="tabs" role="group" aria-label="' + esc(title + " views") + '">' + tab_html + '</div>' + iframe + '</div>' + script
    return shell(title, intro, body)

def insert_link(page_path, marker, label, href):
    if not page_path.exists():
        return False
    page = page_path.read_text(encoding="utf-8", errors="replace")
    if href in page:
        return False
    link = '<p class="cedwyn-area-shortcut">' + a(href, label) + '</p>'
    h1 = re.search(r'</h1\s*>', page, re.I)
    pos = h1.end() if h1 else (page.lower().find('</main>') if page.lower().find('</main>') >= 0 else page.lower().find('</body>'))
    if pos < 0:
        return False
    page = page[:pos] + '\n' + link + '\n' + page[pos:]
    page_path.write_text(page, encoding="utf-8")
    return True

def resolve_flower_artwork(dist):
    """Resolve post-rewrite catalogue paths using this build's content-addressed map."""
    manifest = dist / '_cedwyn' / 'flower-gallery' / 'artworks.json'
    if not manifest.exists():
        return
    doc = json.loads(manifest.read_text(encoding='utf-8'))
    map_path = dist / '_blob_map.json'
    blobs = json.loads(map_path.read_text(encoding='utf-8')) if map_path.exists() else {}
    for artwork in doc['artworks']:
        for field in ('image', 'thumb'):
            source = artwork[field]
            target = source if (dist / source.lstrip('/')).is_file() else blobs.get(source)
            if not target or not (dist / target.lstrip('/')).is_file():
                raise FileNotFoundError('Missing curated flower asset: ' + source)
            artwork[field] = target
    manifest.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def move_chess_to_arcade(dist):
    """Owner 25 Dec 2026: Chessboard + Sudoku live under the Arcade toggle;
    their old slot (10 of 71, /chess/) becomes an empty Coming soon slot with
    a 3-second inverse loading bar redirecting to slot 11 of 71 (/csscpsg/,
    Grammar House). Chess assets/data stay under /chess/ for the Arcade copy."""
    chess = dist / "chess" / "index.html"
    if not chess.is_file():
        raise FileNotFoundError("Chessboard page missing at dist/chess/index.html; cannot move it under Arcade")
    arcade_chess = dist / "arcade" / "chess" / "index.html"
    arcade_chess.parent.mkdir(parents=True, exist_ok=True)
    arcade_chess.write_text(chess.read_text(encoding="utf-8", errors="replace"), encoding="utf-8")
    body = (
        '<nav class="nav">' + a("/arcade/", "Arcade") + a("/csscpsg/", "Next webapp: Grammar House") + '</nav>'
        '<h1>Coming soon</h1>'
        '<p class="lede">Webapp 10 of 71. This slot is empty for now. '
        'The Chessboard and Sudoku have moved under the <a href="/arcade/">Arcade</a> toggle.</p>'
        '<div data-coming-soon-redirect role="status" aria-live="polite">'
        '<p>Redirecting to <a href="/csscpsg/">Grammar House, webapp 11 of 71</a> '
        'in <strong data-cs-count>3</strong> seconds\u2026</p>'
        '<div aria-hidden="true" style="height:8px;background:#ddd6c8;border-radius:99px;overflow:hidden">'
        '<div data-cs-bar style="height:100%;width:100%;background:#7a5c2e;transition:width 3s linear"></div></div></div>'
        '<script>(function(){var n=3,c=document.querySelector("[data-cs-count]"),b=document.querySelector("[data-cs-bar]");'
        'requestAnimationFrame(function(){if(b)b.style.width="0%"});'
        'var t=setInterval(function(){n--;if(c)c.textContent=Math.max(n,0);'
        'if(n<=0){clearInterval(t);location.replace("/csscpsg/")}},1000)})();</script>'
    )
    chess.write_text(shell("Coming soon", "Webapp 10 of 71: coming soon. Chessboard and Sudoku are under the Arcade toggle.", body), encoding="utf-8")

def run(dist):
    dist = pathlib.Path(dist)
    resolve_flower_artwork(dist)
    doc = json.loads(AREA_DATA.read_text(encoding="utf-8"))
    areas = dist / "parcels" / "site-areas" / "index.html"
    areas.parent.mkdir(parents=True, exist_ok=True)
    areas.write_text(render_area_index(doc), encoding="utf-8")

    arcade = dist / "arcade" / "index.html"
    arcade.parent.mkdir(parents=True, exist_ok=True)
    arcade.write_text(render_tabs(
        "Arcade",
        "",
        [("NFT flower gallery", "/nft-art/"), ("Cyber games", "/cyberspace/"), ("Chessboard", "/arcade/chess/"), ("Sudoku", "/arcade/chess/?mode=sudoku")]
    ).replace('<html lang="en">', '<html lang="en" data-ghf-native="auto">').replace('</style>', 'html[data-ghf-mode="night"]{--wiki-bg:#000;--wiki-paper:#000;--wiki-text:#fff;--wiki-muted:#bdbdbd;--wiki-border:#666;--wiki-soft-border:#555;--wiki-link:#9cc8ff}</style>').replace('<div data-tabs>', '<p class="arcade-garden-link">' + a('/garden/', 'Open the Flower Garden') + '</p><div data-tabs>').replace('<iframe class="frame"', '<div class="arcade-loading" role="status">Loading the experience…</div><iframe class="frame"').replace('</body>', '''<script>(function(){var f=document.querySelector('iframe'),s=document.querySelector('.arcade-loading'),timer;function loading(){s.hidden=false;s.textContent='Loading the experience…';f.setAttribute('aria-busy','true');clearTimeout(timer);timer=setTimeout(function(){s.innerHTML='Still loading. <a target="_blank" rel="noopener">Open this experience directly</a>';s.querySelector('a').href=f.src;},15000);}f.addEventListener('load',function(){clearTimeout(timer);s.hidden=true;f.setAttribute('aria-busy','false');});new MutationObserver(function(ms){if(ms.some(function(m){return m.attributeName==='src'}))loading();}).observe(f,{attributes:true,attributeFilter:['src']});loading();})();</script></body>'''), encoding="utf-8")

    move_chess_to_arcade(dist)

    reference = dist / "wiki" / "reference" / "index.html"
    reference.parent.mkdir(parents=True, exist_ok=True)
    reference.write_text(render_tabs(
        "Wiki reference tools",
        "The Legal Wiki keeps the name index and dictionary as two views within the same page area. They remain separate sources and retain their own legacy routes.",
        [("Names and spellings", "/nomenclature/"), ("Dictionary / glossary", "/glossary/")]
    ), encoding="utf-8")

    injects = [
        (dist / "wiki" / "index.html", "Wiki reference tools", "/wiki/reference/"),
        (dist / "wiki" / "evidence" / "index.html", "Wiki reference tools", "/wiki/reference/"),
        (dist / "nft-art" / "index.html", "Open Arcade", "/arcade/"),
        (dist / "cyberspace" / "index.html", "Open Arcade", "/arcade/"),
        (dist / "terrain" / "index.html", "Open Arcade", "/arcade/"),
        (dist / "parcels" / "index.html", "Browse the site areas", "/parcels/site-areas/")
    ]
    changed = sum(1 for p, label, href in injects if insert_link(p, label, label, href))
    print("site areas: %d areas, %d injects; arcade and wiki reference tabs generated" % (len(doc.get("areas", [])), changed))

if __name__ == "__main__":
    import sys
    run(sys.argv[1] if len(sys.argv) > 1 else "dist")
