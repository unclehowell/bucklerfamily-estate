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
      var src = 'https://raw.githubusercontent.com/unclehowell/cedwyn-familytree/main/public/index.html?cb=' + Date.now();
      fetch(src, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (html) {
        html = html.replace('#stage{position:fixed;left:0;right:0;top:64px;bottom:52px', '#stage{position:fixed;left:0;right:0;top:0;bottom:0');
        html = html.split('"people.json"').join('"people-v2.json"').split('/familytree/people.json').join('/familytree/people-v2.json');
        document.open(); document.write(html); document.close();
      }).catch(function () {
        if (!st.querySelector('svg')) st.innerHTML = '<p style="padding:24px;font-size:20px;line-height:1.5">The family tree could not be drawn. Please reload the page.</p>';
      });
    }, 250);
  } catch (e) {}
})();
