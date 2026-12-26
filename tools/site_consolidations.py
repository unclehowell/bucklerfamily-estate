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

def render_tabs(title, intro, tabs, carousel=False):
    tab_html = ''.join('<button type="button" data-src="' + esc(src) + '" data-label="' + esc(label) + '" aria-pressed="' + ('true' if i == 0 else 'false') + '">' + esc(label) + '</button>' for i, (label, src) in enumerate(tabs))
    iframe = '<iframe class="frame" title="' + esc(title + " — " + tabs[0][0]) + '" src="' + esc(tabs[0][1]) + '" loading="lazy" referrerpolicy="same-origin"></iframe>'
    script = '''<script>
(function(){var root=document.querySelector('[data-tabs]');if(!root)return;var frame=root.querySelector('iframe');root.querySelectorAll('button[data-src]').forEach(function(b){b.addEventListener('click',function(){var src=b.getAttribute('data-src');if(frame.getAttribute('src')!==src)frame.setAttribute('src',src);root.querySelectorAll('button[data-src]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});frame.title=''' + json.dumps(title) + '''+' — '+b.getAttribute('data-label');});});})();
</script>'''
    if carousel:
        style = ('<style>.game-carousel{display:flex;align-items:stretch;gap:.5rem;margin:.8rem 0}'
                 '.game-carousel .track{display:flex;gap:.6rem;overflow-x:auto;scroll-snap-type:x mandatory;padding:.25rem .1rem .6rem;flex:1;scrollbar-width:thin}'
                 '.game-carousel button[data-src]{scroll-snap-align:start;flex:0 0 min(46vw,190px);min-height:76px;border:3px solid #000;border-radius:14px;background:#ffdd46;color:#111;font-weight:800;font-size:1rem;box-shadow:0 5px 0 #000;touch-action:manipulation}'
                 '.game-carousel button[data-src][aria-pressed="true"]{background:#75f94c;outline:3px solid #53b5f9}'
                 '.game-carousel .arrow{flex:0 0 48px;border:3px solid #000;border-radius:14px;background:#53b5f9;color:#000;font-size:1.6rem;font-weight:900;box-shadow:0 5px 0 #000}'
                 '@media(max-width:560px){.game-carousel button[data-src]{flex-basis:62vw}.frame{min-height:560px}}</style>')
        selector = (style + '<div class="game-carousel" aria-label="Game selector carousel">'
                    '<button type="button" class="arrow" data-carousel="-1" aria-label="Previous games">&#8249;</button>'
                    '<div class="track" role="group" aria-label="' + esc(title + " games") + '">' + tab_html + '</div>'
                    '<button type="button" class="arrow" data-carousel="1" aria-label="Next games">&#8250;</button></div>')
        script = script.replace('</script>', "root.querySelectorAll('[data-carousel]').forEach(function(b){b.addEventListener('click',function(){root.querySelector('.track').scrollBy({left:Number(b.getAttribute('data-carousel'))*420,behavior:'smooth'});});});</script>")
    else:
        selector = '<div class="tabs" role="group" aria-label="' + esc(title + " views") + '">' + tab_html + '</div>'
    body = '<nav class="nav">' + a("/parcels/site-areas/", "All page areas") + a("/wiki/evidence/", "Evidence register") + '</nav><h1>' + esc(title) + '</h1>' + ('<p class="lede">' + esc(intro) + '</p>' if intro else '') + '<div data-tabs>' + selector + iframe + '</div>' + script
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


HERO_B64 = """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"""

def write_arcade_games(dist):
    """Owner 26 Dec 2026: four Great House games in the Arcade. The supplied
    profile image is a house painting, so Great House is the star sprite."""
    page = dist / "arcade" / "games" / "index.html"
    page.parent.mkdir(parents=True, exist_ok=True)
    html_doc = r'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Great House Games — Arcade</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#17203f;color:#fff;font-family:Arial,sans-serif;text-align:center}
main{max-width:720px;margin:auto;padding:12px}h1{margin:.2em;font-size:clamp(1.7rem,7vw,3rem);letter-spacing:.02em}
#hud{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin:.6rem}.pill{background:#ffdd46;color:#000;border:3px solid #000;border-radius:99px;padding:.35rem .8rem;font-weight:900;box-shadow:0 4px 0 #000}
button.play{background:#75f94c;border:3px solid #000;border-radius:14px;padding:.7rem 1.4rem;font-weight:900;font-size:1.1rem;box-shadow:0 5px 0 #000;touch-action:manipulation}
#stage{background:linear-gradient(#53b5f9,#bfe9ff 55%,#75f94c);border:4px solid #000;border-radius:18px;min-height:480px;padding:14px;overflow:hidden;position:relative;color:#111}
.hero{width:100%;height:100%;object-fit:cover;border-radius:12px;border:3px solid #000;display:block}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.hole{aspect-ratio:1;background:#3b2a18;border:4px solid #000;border-radius:50%;overflow:hidden;padding:8px;touch-action:manipulation}
.hole img{width:100%;height:100%;object-fit:cover;border-radius:50%;transform:translateY(115%);transition:transform .13s cubic-bezier(.34,1.45,.64,1);pointer-events:none}
.hole.up img{transform:none}.hole.bomb{background:#e93323}
#runner{position:relative;height:440px}#runnerHero{position:absolute;left:12%;bottom:54px;width:96px;height:96px;object-fit:cover;border:3px solid #000;border-radius:16px}
.obstacle{position:absolute;bottom:54px;width:42px;height:64px;background:#7a5c2e;border:3px solid #000;border-radius:8px 8px 0 0}
#ground{position:absolute;left:0;right:0;bottom:48px;height:6px;background:#000}
.match{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.card{aspect-ratio:.82;border:3px solid #000;border-radius:14px;background:#ffdd46;font-size:2.2rem;font-weight:900;padding:4px;touch-action:manipulation}
.card img{width:100%;height:100%;object-fit:cover;border-radius:10px}.card.done{background:#75f94c}
canvas{width:100%;height:440px;background:#17203f;border-radius:12px;touch-action:none}
.note{color:#dbeafe}.pop{position:absolute;font-weight:900;color:#e93323;font-size:1.4rem;pointer-events:none}
</style></head><body><main>
<h1 id="title">Great House Games</h1><p id="how" class="note"></p>
<div id="hud"><span class="pill" id="score">Score 0</span><span class="pill" id="time">30s</span><span class="pill" id="best">Best 0</span></div>
<p><button class="play" id="play">PLAY</button></p><section id="stage" aria-live="polite"></section>
<p class="note">Great House stars in every game. Pick another game in the carousel above the arcade screen.</p>
</main><script>
const HERO="data:image/jpeg;base64,__HERO_JS__";
const game=new URLSearchParams(location.search).get('game')||'whack';
const stage=document.getElementById('stage'),scoreEl=document.getElementById('score'),timeEl=document.getElementById('time'),bestEl=document.getElementById('best');
let score=0,timer=null,raf=null,deadline=0;
const titles={whack:'WHACK-A-HOUSE',runner:'HOUSE RUNNER',match:'HOUSE MATCH',breakout:'PARCEL BREAKOUT'};
const how={whack:'Tap Great House when it pops up. Avoid the red bomb holes.',runner:'Tap, click or press Space to jump the fences.',match:'Match all eight pairs before the clock runs out.',breakout:'Move the house paddle. Break every parcel brick.'};
document.getElementById('title').textContent=titles[game]||titles.whack;
document.getElementById('how').textContent=how[game]||how.whack;
function setScore(v){score=v;scoreEl.textContent='Score '+score;const k='gh-best-'+game,b=Math.max(score,Number(localStorage.getItem(k)||0));localStorage.setItem(k,b);bestEl.textContent='Best '+b}
function stop(){clearInterval(timer);cancelAnimationFrame(raf);timer=raf=null}
function clock(sec,done){deadline=Date.now()+sec*1000;timeEl.textContent=sec+'s';timer=setInterval(()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));timeEl.textContent=left+'s';if(left<=0){stop();done&&done()}},200)}
function img(cls){const i=document.createElement('img');i.src=HERO;i.alt='Great House';if(cls)i.className=cls;return i}
function whack(){stage.innerHTML='<div class="grid"></div>';const g=stage.firstChild,holes=[];setScore(0);
 for(let i=0;i<9;i++){const b=document.createElement('button');b.className='hole';b.setAttribute('aria-label','Hole '+(i+1));b.appendChild(img());b.onpointerdown=e=>{e.preventDefault();if(!b.classList.contains('up'))return;const bomb=b.classList.contains('bomb');setScore(score+(bomb?-50:30));b.classList.remove('up','bomb')};g.appendChild(b);holes.push(b)}
 clock(30,()=>{holes.forEach(h=>h.classList.remove('up'));stage.insertAdjacentHTML('beforeend','<h2>TIME UP — '+score+'</h2>')});
 const spawn=()=>{if(!timer)return;holes.forEach(h=>h.classList.remove('up','bomb'));const n=Date.now()>deadline-11000?2:1;for(let i=0;i<n;i++){const h=holes[Math.floor(Math.random()*9)];h.classList.add('up');if(Math.random()<.14)h.classList.add('bomb')}setTimeout(spawn,620)};spawn()}
function runner(){stage.innerHTML='<div id="runner"><div id="ground"></div></div>';const r=stage.firstChild,h=img();h.id='runnerHero';r.appendChild(h);setScore(0);timeEl.textContent='Run!';
 let y=0,vy=0,obs=[],last=performance.now(),speed=260,alive=true,next=900;
 const jump=()=>{if(y===0)vy=760};stage.onpointerdown=e=>{e.preventDefault();jump()};addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
 function frame(now){if(!alive)return;const dt=Math.min(.033,(now-last)/1000);last=now;vy-=2100*dt;y=Math.max(0,y+vy*dt);if(y===0)vy=0;h.style.bottom=(54+y)+'px';
  next-=dt*1000;if(next<0){const o=document.createElement('div');o.className='obstacle';o.style.left=r.clientWidth+'px';r.appendChild(o);obs.push(o);next=850+Math.random()*700}
  obs=obs.filter(o=>{let x=parseFloat(o.style.left)-speed*dt;o.style.left=x+'px';if(x<-50){o.remove();setScore(score+10);return false}
   const hx=r.clientWidth*.12;if(x<hx+82&&x+42>hx&&y<58){alive=false;stage.insertAdjacentHTML('beforeend','<h2>CRASH — '+score+'</h2>')}return true});
  speed+=dt*7;raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame)}
function match(){const icons=['⌂','♞','⚑','✿','☀','♜','✦','♥'];let deck=[...icons,...icons].sort(()=>Math.random()-.5),open=[],done=0,moves=0;setScore(0);
 stage.innerHTML='<div class="match"></div>';const g=stage.firstChild;
 clock(60,()=>stage.insertAdjacentHTML('beforeend','<h2>TIME UP — '+done+'/8 pairs</h2>'));
 deck.forEach(icon=>{const b=document.createElement('button');b.className='card';b.appendChild(img());b.onpointerdown=e=>{e.preventDefault();if(b.classList.contains('done')||open.includes(b)||open.length===2)return;
  b.textContent=icon;open.push(b);if(open.length===2){moves++;if(open[0].textContent===open[1].textContent){open.forEach(x=>x.classList.add('done'));done++;setScore(done*100);open=[];if(done===8){stop();stage.insertAdjacentHTML('beforeend','<h2>YOU WIN — '+moves+' moves</h2>')}}
  else setTimeout(()=>{open.forEach(x=>{x.textContent='';x.appendChild(img())});open=[]},650)}};g.appendChild(b)})}
function breakout(){stage.innerHTML='<canvas width="640" height="440"></canvas>';const c=stage.firstChild,x=c.getContext('2d'),hero=new Image();hero.src=HERO;setScore(0);timeEl.textContent='Breakout';
 let px=270,bx=320,by=330,vx=230,vy=-280,last=performance.now(),bricks=[];
 for(let r=0;r<4;r++)for(let col=0;col<8;col++)bricks.push({x:18+col*76,y:34+r*34,on:true});
 const move=e=>{const rect=c.getBoundingClientRect(),clientX=e.touches?e.touches[0].clientX:e.clientX;px=Math.max(0,Math.min(540,(clientX-rect.left)/rect.width*640-50))};
 c.onpointermove=move;c.onpointerdown=move;
 function frame(now){const dt=Math.min(.033,(now-last)/1000);last=now;bx+=vx*dt;by+=vy*dt;
  if(bx<12||bx>628)vx*=-1;if(by<12)vy*=-1;if(by>392&&by<420&&bx>px&&bx<px+100){vy=-Math.abs(vy);vx+=(bx-(px+50))*3}
  bricks.forEach(b=>{if(b.on&&bx>b.x&&bx<b.x+64&&by>b.y&&by<b.y+24){b.on=false;vy*=-1;setScore(score+25)}});
  x.fillStyle='#17203f';x.fillRect(0,0,640,440);bricks.forEach((b,i)=>{if(b.on){x.fillStyle=['#e93323','#ffc400','#75f94c','#53b5f9'][i%4];x.fillRect(b.x,b.y,64,24);x.strokeStyle='#000';x.strokeRect(b.x,b.y,64,24)}});
  if(hero.complete)x.drawImage(hero,px,398,100,34);x.fillStyle='#fff';x.beginPath();x.arc(bx,by,11,0,7);x.fill();
  if(by>455){stage.insertAdjacentHTML('beforeend','<h2>GAME OVER — '+score+'</h2>');return}
  if(bricks.every(b=>!b.on)){stage.insertAdjacentHTML('beforeend','<h2>YOU WIN — '+score+'</h2>');return}
  raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame)}
document.getElementById('play').onclick=()=>{stop();({whack,runner,match,breakout}[game]||whack)()};
setScore(0);({whack,runner,match,breakout}[game]||whack)();
</script></body></html>'''
    page.write_text(html_doc.replace("__HERO_JS__", HERO_B64.replace("\n", "")), encoding="utf-8")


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
        [("Whack-a-House", "/arcade/games/?game=whack"), ("House Runner", "/arcade/games/?game=runner"), ("House Match", "/arcade/games/?game=match"), ("Parcel Breakout", "/arcade/games/?game=breakout"), ("Chessboard", "/arcade/chess/"), ("Sudoku", "/arcade/chess/?mode=sudoku"), ("NFT flower gallery", "/nft-art/"), ("Cyber games", "/cyberspace/")], carousel=True
    ).replace('<html lang="en">', '<html lang="en" data-ghf-native="auto">').replace('</style>', 'html[data-ghf-mode="night"]{--wiki-bg:#000;--wiki-paper:#000;--wiki-text:#fff;--wiki-muted:#bdbdbd;--wiki-border:#666;--wiki-soft-border:#555;--wiki-link:#9cc8ff}</style>').replace('<div data-tabs>', '<p class="arcade-garden-link">' + a('/garden/', 'Open the Flower Garden') + '</p><div data-tabs>').replace('<iframe class="frame"', '<div class="arcade-loading" role="status">Loading the experience…</div><iframe class="frame"').replace('</body>', '''<script>(function(){var f=document.querySelector('iframe'),s=document.querySelector('.arcade-loading'),timer;function loading(){s.hidden=false;s.textContent='Loading the experience…';f.setAttribute('aria-busy','true');clearTimeout(timer);timer=setTimeout(function(){s.innerHTML='Still loading. <a target="_blank" rel="noopener">Open this experience directly</a>';s.querySelector('a').href=f.src;},15000);}f.addEventListener('load',function(){clearTimeout(timer);s.hidden=true;f.setAttribute('aria-busy','false');});new MutationObserver(function(ms){if(ms.some(function(m){return m.attributeName==='src'}))loading();}).observe(f,{attributes:true,attributeFilter:['src']});loading();})();</script></body>'''), encoding="utf-8")

    write_arcade_games(dist)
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
