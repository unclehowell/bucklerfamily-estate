/* clamp.js v4 - shared loader for the animated nested reading-level interface. It is injected on human-facing pages
   across all Cedwyn themes and webapps. The reader is in cw-graph.js; interactive control surfaces and explicit
   data-cw-nolevels opt-outs are preserved. - Cedwyn editors */
(function () {
  if (window.__cwClamp >= 4) return; window.__cwClamp = 4;
  if (window.__cwGraph || document.querySelector('script[src*="/_cedwyn/cw-graph.js"]')) return;
  var s = document.createElement('script'); s.src = '/_cedwyn/cw-graph.js?v=1.3.2'; s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();
/* Family tree v2 rescue, 23 Dec 2026: the apex router still serves an old inlined /familytree/ snapshot.
   When that old snapshot is detected, replace the page with the current dedicated-repository app and read the
   non-overlaid data copy people-v2.json. This block does nothing on any other page or on the current app. */
(function () {
  try {
    var p = location.pathname.replace(/\/+$/, '');
    if (p !== '/familytree') return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (window.__ftV2) { clearInterval(iv); return; }
      var st = document.getElementById('stage');
      if (!st) { if (tries > 60) clearInterval(iv); return; }
      var svg = st.querySelector('svg');
      if (!svg && tries < 20) return;
      if (svg && svg.getAttribute('data-ft-ver') === '2') { clearInterval(iv); return; }
      clearInterval(iv);
      window.__ftV2 = 1;
      var src = 'https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fraw.githubusercontent.com%2Funclehowell%2Fcedwyn-familytree%2Fmain%2Fpublic%2Findex.html%3Fcb%3D' + Date.now();
      fetch(src, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (html) {
        html = html.replace('#stage{position:fixed;left:0;right:0;top:64px;bottom:52px', '#stage{position:fixed;left:0;right:0;top:0;bottom:0');
        html = html.split('"people.json"').join('"people-v2.json"').split('/familytree/people.json').join('/familytree/people-v2.json');
        html = html.replace('function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}', 'function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a){if(k==="style"&&a[k]&&typeof a[k]==="object"){for(var q in a[k])e.style.setProperty(q,a[k][q]);}else e.setAttribute(k,a[k]);}if(p)p.appendChild(e);return e;}');
        html = html.replace('.nd .sil{fill:#8a5a00;opacity:1;stroke:#5c3d00;stroke-width:1}', '.nd .sil{fill:#8a5a00;opacity:1;stroke:#5c3d00;stroke-width:2}.nd .sil.manor{fill:#c9a227;stroke:#8f2d1e;stroke-width:2}');
        html = html.replace('.ln{fill:none;stroke:#6b5b3e;stroke-width:1.4}.ln.manor{stroke:#8f2d1e}', '.ln{fill:none;stroke:#6b5b3e;stroke-width:2}.ln.manor{stroke:#8f2d1e;stroke-width:2}');
        html = html.replace('"class":"sil",style:ym?', '"class":"sil"+(ym?" manor":""),style:ym?');
        html = html.replace(' view.k=stage.clientWidth<640?0.9:1.0;view.x=stage.clientWidth/2-CX(4)*view.k;view.y=40-(TOP+3*RH)*view.k;apply();}', ' var home=ids["LV-0001"]||ps.filter(function(p){return !p.gap&&!p.ph;})[0]||ps[0];var hv=home?pos(home,g0):{x:CX(4),y:TOP+3*RH};view.k=stage.clientWidth<640?0.9:1.0;view.x=stage.clientWidth/2-hv.x*view.k;view.y=stage.clientHeight/2-(hv.y+NH/2)*view.k;apply();}');
        document.open(); document.write(html); document.close();
      }).catch(function () {
        if (!st.querySelector('svg')) st.innerHTML = '<p style="padding:24px;font-size:20px;line-height:1.5">The family tree could not be drawn. Please reload the page.</p>';
      });
    }, 250);
  } catch (e) {}
})();
