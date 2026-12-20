/* Parcels dashboard: gauges and bar graphs for every parcel known of the estate.
   A parcel's full record opens in a modal only when that parcel is selected.
   Data: dashboard-model.js (A, A1, A2, B, C from data/core/records/parcels.json,
   data/parcel-stories.json and the instruments list on this page) and
   dashboard-data.js (43 Stewart 1824 / tithe c.1841 plan parcels). */
(function () {
  'use strict';
  var m = document.getElementById('dash-mount');
  if (!m || !window.__PARCELS_DATA || !window.__PARCELS_MODEL) return;

  /* ---- header label: this page is "Parcels" ---- */
  function fixTitle() {
    if (document.title !== 'Parcels') document.title = 'Parcels';
    var n = document.querySelector('.ghf-v2-name');
    if (n) {
      var b = n.querySelector('b');
      if (b && b.textContent !== 'Parcels') b.textContent = 'Parcels';
      var s = n.querySelector('small');
      if (s) s.remove();
    }
    document.querySelectorAll('[aria-label*="Cedwyn Directory"]').forEach(function (e) {
      e.setAttribute('aria-label', e.getAttribute('aria-label').replace('Cedwyn Directory', 'Parcels'));
    });
  }
  fixTitle();
  try { new MutationObserver(fixTitle).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}

  /* ---- styles ---- */
  var css = [
    ':root{--pd-bg:#fff;--pd-fg:#1c1c22;--pd-ln:#1a5fb4;--ac:#2f8f8c;--ac2:#c78a1d;--k0:#f2c94c;--k1:#ff7a59;--k2:#6aa8ff;--tr:rgba(127,127,127,.28)}',
    'html[data-ghf-mode="night"]{--pd-bg:#171a21;--pd-fg:#e8e8ee;--pd-ln:#9cc8ff;--ac:#4aa3a0;--ac2:#e0a43a}',
    '@media(prefers-color-scheme:dark){html:not([data-ghf-mode]){--pd-bg:#171a21;--pd-fg:#e8e8ee;--pd-ln:#9cc8ff;--ac:#4aa3a0;--ac2:#e0a43a}html:not([data-ghf-mode]) body{background:#0f1115;color:#e8e8ee}}',
    '#dash{max-width:72rem;margin:0 auto}#dash a,#pdlg a{color:var(--pd-ln)}',
    '#dash .note{font-size:.85em;opacity:.8;margin:.3em 0}#dash .lg{display:inline-block;width:.7em;height:.7em;border-radius:50%;margin-right:.35em}',
    '#dash h2.dh{font-size:1.2em;margin:1.4em 0 .3em}',
    '#dash .sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.6rem;margin:.6em 0}',
    '#dash .tile{border:1px solid var(--tr);border-radius:10px;padding:.5rem;text-align:center}',
    '#dash .tile .t,.gl .t{font-size:.78em;opacity:.8;line-height:1.2;text-align:center}',
    'svg.g{width:100%;max-width:8rem;height:auto;display:block;margin:0 auto}',
    '#dash .tools{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.8em 0}',
    '#dash .tools label{font-size:.9em}#dash select{font:inherit;padding:.3em .4em;border-radius:6px;border:1px solid rgba(127,127,127,.5);background:transparent;color:inherit;min-height:2.2rem}',
    '#dash .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.7rem}',
    '#dash .grid.big{grid-template-columns:repeat(auto-fill,minmax(19rem,1fr))}',
    'button.pcard{font:inherit;color:inherit;text-align:left;background:rgba(127,127,127,.07);border:1px solid var(--tr);border-radius:10px;padding:.65rem;cursor:pointer;display:block;width:100%}',
    'button.pcard:hover,button.pcard:focus-visible{border-color:var(--ac);outline:2px solid var(--ac);outline-offset:1px}',
    '.pcard .h{font-weight:700}.pcard .s{font-size:.82em;opacity:.8;margin-bottom:.4rem}',
    '.bar{display:grid;grid-template-columns:5.6rem 1fr 2.6rem;gap:.35rem;align-items:center;font-size:.78em;margin:.18rem 0}',
    '.bar .tk{background:var(--tr);border-radius:3px;display:block;height:.6rem;overflow:hidden}',
    '.bar i{display:block;height:100%;border-radius:3px;background:var(--ac)}.bar.b2 i{background:var(--ac2)}.bar.k0 i{background:var(--k0)}.bar.k1 i{background:var(--k1)}.bar.k2 i{background:var(--k2)}',
    '.bar b{font-weight:600;text-align:right}',
    '.mg{display:grid;grid-template-columns:repeat(3,1fr);gap:.2rem;margin-top:.45rem}.mg .t{font-size:.7em;text-align:center;opacity:.8;line-height:1.1}',
    '#pdlg{width:min(46rem,94vw);max-height:90vh;border:1px solid rgba(127,127,127,.5);border-radius:12px;padding:0;color:var(--pd-fg);background:var(--pd-bg)}',
    '#pdlg::backdrop{background:rgba(0,0,0,.6)}',
    '#pdlg .in{padding:1rem;overflow:auto;max-height:90vh}',
    '#pdlg .x{position:sticky;top:0;float:right;font:inherit;padding:.4rem .8rem;border-radius:8px;border:1px solid rgba(127,127,127,.6);background:var(--pd-bg);color:var(--pd-fg);cursor:pointer;min-height:2.4rem}',
    '#pdlg h3{margin:.1em 0 .2em;font-size:1.3em;padding-right:5rem}#pdlg h4{margin:1.2em 0 .3em;font-size:1.02em}',
    '#pdlg dl{display:grid;grid-template-columns:10rem 1fr;gap:.3rem .6rem;margin:.6em 0;font-size:.92em}#pdlg dt{opacity:.75}#pdlg dd{margin:0;overflow-wrap:anywhere}',
    '#pdlg .gs{display:grid;grid-template-columns:repeat(3,1fr);gap:.4rem;margin:.6em 0}',
    '#pdlg .badge{display:inline-block;font-size:.78em;border:1px solid rgba(127,127,127,.6);border-radius:99px;padding:0 .6em;margin:0 .3em .3em 0}',
    '#pdlg .lim{border-left:4px solid var(--ac2);padding:.1em .7em;margin:.8em 0;font-size:.92em}',
    '#pdlg ul.ev{display:flex;flex-wrap:wrap;gap:.35rem;list-style:none;padding:0;margin:.3em 0}#pdlg ul.ev a{display:inline-block;border:1px solid rgba(127,127,127,.5);border-radius:6px;padding:.15em .5em;font-size:.88em}',
    '#pdlg ol.tl,#pdlg ol.ins{list-style:none;padding:0;margin:.4em 0}#pdlg ol.tl li,#pdlg ol.ins li{margin:.6em 0;padding:.5em .7em;border-left:4px solid #888;border-radius:6px;background:rgba(127,127,127,.09)}',
    '#pdlg ol.ins li.k0{border-left-color:var(--k0)}#pdlg ol.ins li.k1{border-left-color:var(--k1)}#pdlg ol.ins li.k2{border-left-color:var(--k2)}',
    '#pdlg li p{margin:.15em 0}#pdlg .dt{font-weight:700}#pdlg .sm{font-size:.88em;opacity:.85}',
    '#pdlg table{border-collapse:collapse;width:100%;font-size:.9em}#pdlg th,#pdlg td{border:1px solid rgba(127,127,127,.35);padding:.3em .45em;text-align:left;vertical-align:top}',
    '.rec-top{margin:2.4em auto .4em;padding-top:.8em;border-top:3px solid rgba(127,127,127,.5);max-width:46rem}.rec-top .rb{font-size:1.4em;margin:0}.rec-top .rbs{font-size:1em;font-weight:500;opacity:.8;margin:.2em 0}',
    '@media(max-width:520px){#pdlg dl{grid-template-columns:1fr}#pdlg dt{margin-top:.4rem}#pdlg .gs{grid-template-columns:repeat(3,1fr)}.bar{grid-template-columns:4.8rem 1fr 2.4rem}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---- helpers ---- */
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function gauge(f, txt, c) {
    f = Math.max(0, Math.min(1, f || 0));
    var L = Math.PI * 40, col = c || 'var(--ac)';
    return '<svg class="g" viewBox="0 0 100 58" role="img" aria-label="' + E(txt) + '"><path d="M10 50A40 40 0 0 1 90 50" fill="none" stroke="rgba(127,127,127,.3)" stroke-width="10" stroke-linecap="round"/><path d="M10 50A40 40 0 0 1 90 50" fill="none" stroke="' + col + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (L * f).toFixed(1) + ' ' + L.toFixed(1) + '"/><text x="50" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">' + E(txt) + '</text></svg>';
  }
  function bar(label, v, max, cls, shown) {
    var w = max > 0 ? Math.max(v > 0 ? 3 : 0, v / max * 100) : 0;
    return '<div class="bar ' + (cls || '') + '"><span>' + E(label) + '</span><span class="tk"><i style="width:' + w.toFixed(1) + '%"></i></span><b>' + E(shown != null ? shown : v) + '</b></div>';
  }
  function pct(f) { return Math.round(f * 100) + '%'; }
  function dl(rows) {
    return '<dl>' + rows.filter(function (r) { return r[1] !== '' && r[1] != null; }).map(function (r) { return '<dt>' + E(r[0]) + '</dt><dd>' + E(r[1]) + '</dd>'; }).join('') + '</dl>';
  }
  function safeHref(p) {
    if (!p || p.charAt(0) !== '/' || p.indexOf('//') === 0) return null;
    var ev = /^\/research\/evidence\/ev-(\d{4})(?=[-\/?#]|$)/i.exec(p);
    return ev ? '/catalogue/?id=EV-' + ev[1] : p;
  }
  function link(p, label) { var h = safeHref(p); return h ? '<a href="' + E(h) + '">' + E(label || p) + '</a>' : E(label || p); }

  var D = window.__PARCELS_DATA, P = D.parcels, MD = window.__PARCELS_MODEL, M = MD.parcels;
  M.forEach(function (x) {
    var ids = [x.model].concat(x.kids);
    x.instruments = MD.instruments.filter(function (i) { return i.p.some(function (a) { return ids.indexOf(a) >= 0; }); });
    x.events = MD.events.filter(function (e) { return ids.indexOf(e.p) >= 0; });
  });

  /* ---- plan parcels (Stewart 1824 matched to tithe c.1841) ---- */
  P.forEach(function (p) {
    p.ref = p.rec != null ? p.rec : p.tithe;
    p.match = (p.ref && p.traced) ? Math.min(p.traced, p.ref) / Math.max(p.traced, p.ref) : 0;
    p.gl = p.geom === 'tithe' ? 1 : .5;
    p.rl = p.read === 'yes' ? 1 : p.read === 'unclear' ? .5 : 0;
  });
  var MAXA = Math.max.apply(null, P.map(function (p) { return Math.max(p.traced, p.ref || 0); }));

  /* ---- estate parcels (A, A1, A2, B, C) ---- */
  var KINDS = [['Letting, offer or licence', 'k0', 'Lettings'], ['Court order or judgment', 'k1', 'Court'], ['Registration', 'k2', 'Registrations']];
  var ALLINS = {};
  M.forEach(function (x) { x.instruments.forEach(function (i) { ALLINS[i.id] = i; }); });
  var nIns = Object.keys(ALLINS).length;
  var nReg = Object.keys(ALLINS).filter(function (k) { return ALLINS[k].kind === 'Registration'; }).length;
  var allEv = {};
  M.forEach(function (x) { x.evidence.forEach(function (e) { allEv[e] = 1; }); });
  var nEv = Object.keys(allEv).length;
  M.forEach(function (x) {
    x.kc = KINDS.map(function (k) { return x.instruments.filter(function (i) { return i.kind === k[0]; }).length; });
  });
  var MAXK = Math.max.apply(null, M.reduce(function (a, x) { return a.concat(x.kc); }, [1]));
  var withRef = M.filter(function (x) { return x.titleref && x.titleref !== '—'; }).length;

  /* ---- summary tiles ---- */
  var nNum = P.filter(function (p) { return p.no; }).length,
    nT = P.filter(function (p) { return p.geom === 'tithe'; }).length,
    nY = P.filter(function (p) { return p.read === 'yes'; }).length,
    tr = P.reduce(function (a, p) { return a + p.traced; }, 0),
    tith = 119 + 2 / 4 + 30 / 160;
  var sum = [
    ['Estate parcels with a title or register reference', gauge(withRef / M.length, withRef + '/' + M.length)],
    ['Registrations among the ' + nIns + ' dated items, 1916–2005', gauge(nReg / nIns, nReg + '/' + nIns, 'var(--k2)')],
    ['Stewart numbers placed on the plan', gauge(nNum / 59, nNum + '/59')],
    ['Plan parcels drawn from 1841 tithe boundaries', gauge(nT / P.length, nT + '/' + P.length, 'var(--ac2)')],
    ['Plan numbers read clearly', gauge(nY / P.length, nY + '/' + P.length)],
    ['Traced area of placed parcels as a share of the tithe holding (' + tr.toFixed(0) + ' ac traced, ' + tith.toFixed(1) + ' ac recorded)', gauge(tr / tith, Math.round(tr / tith * 100) + '%', 'var(--ac2)')]
  ].map(function (x) { return '<div class="tile"><div class="t">' + E(x[0]) + '</div>' + x[1] + '</div>'; }).join('');

  m.innerHTML = '<section id="dash" aria-label="Parcel dashboard">' +
    '<p class="note">Select a card to open everything held about that parcel. The five estate parcels (A, A1, A2, B, C) are a working analytical model, not a surveyed boundary. The 43 plan parcels come from the David Stewart 1824 plan of Cedfin alias Ty Mawr, matched to the c.1841 tithe plots. Slot numbers on the site menu are an editorial index, not plot numbers.</p>' +
    '<div class="sum">' + sum + '</div>' +
    '<h2 class="dh">Estate parcels (A, A1, A2, B, C)</h2>' +
    '<p class="note">Bars count the dated instruments on record for each parcel by kind. Gauges show each parcel\u2019s share of the ' + nIns + ' dated items, of the ' + nEv + ' catalogue evidence items cited, and of the dated events. Parcel A includes A1 and A2.</p>' +
    '<p class="note"><span class="lg" style="background:var(--k0)"></span>Letting, offer or licence \u00a0 <span class="lg" style="background:var(--k1)"></span>Court order or judgment \u00a0 <span class="lg" style="background:var(--k2)"></span>Registration</p>' +
    '<div class="grid big" id="d-model"></div>' +
    '<h2 class="dh">Plan parcels (Stewart 1824 matched to tithe c.1841)</h2>' +
    '<div class="tools"><label>Sort <select id="d-sort"><option value="no">Stewart number</option><option value="traced">Traced area</option><option value="match">Area agreement</option></select></label><label>Show <select id="d-filter"><option value="all">All placed parcels</option><option value="tithe">Tithe-boundary geometry</option><option value="outline">Plan-outline geometry</option></select></label><span class="note" id="d-count"></span></div>' +
    '<div class="grid" id="d-grid"></div>' +
    '<p class="note" id="d-unp"></p>' +
    '<dialog id="pdlg" aria-labelledby="pdt"><div class="in"><button class="x" type="button" id="pdx">Close</button><div id="pdb"></div></div></dialog>' +
    '</section>';

  /* ---- cards ---- */
  var maxEvM = Math.max.apply(null, M.map(function (x) { return x.evidence.length; })),
    maxEvt = Math.max.apply(null, M.map(function (x) { return x.events.length; }));
  function mcard(x) {
    var sub = x.model === 'A' ? 'Manor house parcel: A1 + A2' : x.titleref;
    var bars = KINDS.map(function (k, i) { return bar(k[2], x.kc[i], MAXK, k[1]); }).join('');
    return '<button type="button" class="pcard" data-id="' + E(x.id) + '"><div class="h">' + E(x.title) + '</div><div class="s">' + E(sub) + '</div>' + bars +
      '<div class="mg"><div>' + gauge(x.instruments.length / nIns, x.instruments.length + '/' + nIns, 'var(--k2)') + '<div class="t">Dated items</div></div>' +
      '<div>' + gauge(x.evidence.length / nEv, String(x.evidence.length), 'var(--ac)') + '<div class="t">Evidence cited</div></div>' +
      '<div>' + gauge(maxEvt ? x.events.length / maxEvt : 0, String(x.events.length), 'var(--ac2)') + '<div class="t">Events</div></div></div></button>';
  }
  document.getElementById('d-model').innerHTML = M.map(mcard).join('');

  function pcard(p) {
    return '<button type="button" class="pcard" data-id="' + E(p.id) + '"><div class="h">' + E(p.label) + '</div><div class="s">' + E([p.use, p.plots ? 'tithe ' + p.plots : ''].filter(Boolean).join(' · ')) + '</div>' +
      bar('Traced', p.traced, MAXA, '', p.traced.toFixed(2)) + bar(p.rec != null ? 'Tithe rec.' : 'Tithe entered', p.ref || 0, MAXA, 'b2', (p.ref || 0).toFixed(2)) +
      '<div class="mg"><div>' + gauge(p.match, pct(p.match)) + '<div class="t">Area agreement</div></div><div>' + gauge(p.gl, p.geom === 'tithe' ? 'Tithe' : 'Outline', 'var(--ac2)') + '<div class="t">Location basis</div></div><div>' + gauge(p.rl, p.read === 'yes' ? 'Read' : p.read === 'unclear' ? 'Unclear' : 'Not read') + '<div class="t">Number read</div></div></div></button>';
  }
  function render() {
    var s = document.getElementById('d-sort').value, f = document.getElementById('d-filter').value;
    var a = P.filter(function (p) { return f === 'all' || p.geom === f; });
    a.sort(function (x, y) {
      if (s === 'traced') return y.traced - x.traced;
      if (s === 'match') return y.match - x.match;
      var nx = x.no ? +x.no : 999, ny = y.no ? +y.no : 999; return nx - ny;
    });
    document.getElementById('d-grid').innerHTML = a.map(pcard).join('');
    document.getElementById('d-count').textContent = a.length + ' parcels shown';
  }
  document.getElementById('d-sort').onchange = render;
  document.getElementById('d-filter').onchange = render;
  render();
  document.getElementById('d-unp').textContent = 'Not placed on the plan: Stewart numbers ' + D.unplaced.join(', ') + '. Numbers 1\u20134 lie in the homestead group by the church, which is drawn as one parcel; no parcel with numbers 46\u201359 was found on the plan.';

  /* ---- modal: opens only when a parcel is selected ---- */
  var dlg = document.getElementById('pdlg'), pb = document.getElementById('pdb'), last = null;

  function modelHtml(x) {
    var rel = [];
    if (x.parent) rel.push(['Part of', 'Parcel ' + x.parent]);
    if (x.kids.length) rel.push(['Contains', x.kids.map(function (k) { return 'Parcel ' + k; }).join(', ')]);
    var h = '<h3 id="pdt">' + E(x.title) + '</h3>' +
      '<p><span class="badge">' + E(x.rec) + '</span><span class="badge">' + E(x.status.replace(/_/g, ' ')) + '</span></p>' +
      '<p>' + E(x.desc) + '</p>' +
      '<p class="lim"><b>Limits.</b> ' + E(x.limits) + '</p>' +
      '<div class="gs"><div class="gl">' + gauge(x.instruments.length / nIns, x.instruments.length + '/' + nIns, 'var(--k2)') + '<div class="t">Dated items</div></div>' +
      '<div class="gl">' + gauge(x.evidence.length / nEv, String(x.evidence.length), 'var(--ac)') + '<div class="t">Evidence cited</div></div>' +
      '<div class="gl">' + gauge(maxEvt ? x.events.length / maxEvt : 0, String(x.events.length), 'var(--ac2)') + '<div class="t">Events</div></div></div>' +
      KINDS.map(function (k, i) { return bar(k[2], x.kc[i], MAXK, k[1]); }).join('') +
      dl([['Parcel record', x.rec], ['Title or register reference', x.titleref]].concat(rel).concat([['Record last updated', x.updated]]));
    if (x.evidence.length) h += '<h4>Evidence cited (' + x.evidence.length + ')</h4><ul class="ev">' + x.evidence.map(function (e) { return '<li><a href="/catalogue/?id=' + E(e) + '">' + E(e) + '</a></li>'; }).join('') + '</ul>';
    if (x.catalogue.length) h += '<p class="sm">Related catalogue records: ' + x.catalogue.map(function (c) { return '<a href="/catalogue/?id=' + E(c) + '">' + E(c) + '</a>'; }).join(', ') + '</p>';
    if (x.events.length) {
      h += '<h4>Events on record (' + x.events.length + ')</h4><ol class="tl">' + x.events.map(function (e) {
        return '<li><p class="dt">' + E(e.date) + '</p><p><b>' + E(e.title) + '</b></p><p>' + E(e.details) + '</p><p class="sm">' + E(e.type) + ' \u00b7 ' + E(e.status) + '</p><p class="sm">' +
          (e.evs.length ? 'Evidence: ' + e.evs.map(function (v) { return '<a href="/catalogue/?id=' + E(v) + '">' + E(v) + '</a>'; }).join(', ') + ' \u00b7 ' : '') + link(e.path, 'Source page') + '</p></li>';
      }).join('') + '</ol>';
    }
    if (x.instruments.length) {
      var kc = { 'Letting, offer or licence': 'k0', 'Court order or judgment': 'k1', 'Registration': 'k2' };
      h += '<h4>Instruments and registrations, 1916\u20132005 (' + x.instruments.length + ')</h4><ol class="ins">' + x.instruments.map(function (i) {
        return '<li class="' + kc[i.kind] + '"><p class="dt">' + E(i.date) + ' <span class="badge">' + E(i.chip) + '</span></p><p><b>' + E(i.title) + '</b></p><p class="sm">' + E(i.kind) + ' \u00b7 ' + E(i.party) + '</p><p>' + E(i.note) + '</p><p class="sm">Sources: ' +
          i.src.map(function (s) { return s[1] ? link(s[1], s[0]) : E(s[0]); }).join(', ') + '</p></li>';
      }).join('') + '</ol>';
    }
    h += '<p class="sm">Compiled from the estate parcel records, the parcel-stories data and the instruments list on this page. Nothing here is a finding of any court; where the family\u2019s position is given it is the family\u2019s case, not a finding. <a href="/research/parcel-separation-possession-scope-1916-1987/">Parcel-separation and possession-scope assessment</a>.</p>';
    return h;
  }

  function planHtml(p) {
    var ph = p.shares.length ? '<table><thead><tr><th>Tithe plot</th><th>Plot number inside estate map boundary</th><th>Share of traced plot inside</th><th>Trace quality</th></tr></thead><tbody>' + p.shares.map(function (s) { return '<tr><td>' + E(s.plot) + '</td><td>' + E(s.inside) + '</td><td>' + E(s.share) + '</td><td>' + E(s.trace) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="note">No per-plot overlap row held for this parcel.</p>';
    return '<h3 id="pdt">' + E(p.label) + '</h3><p class="note">Record: Stewart 1824 plan matched to the c.1841 tithe apportionment. Matching is by overlap where a label falls outside a plot.</p>' +
      '<div class="gs"><div class="gl">' + gauge(p.match, pct(p.match)) + '<div class="t">Area agreement</div></div><div class="gl">' + gauge(p.gl, p.geom === 'tithe' ? 'Tithe' : 'Outline', 'var(--ac2)') + '<div class="t">Location basis</div></div><div class="gl">' + gauge(p.rl, p.read === 'yes' ? 'Read' : p.read === 'unclear' ? 'Unclear' : 'Not read') + '<div class="t">Number read</div></div></div>' +
      bar('Traced (ac)', p.traced, MAXA, '', p.traced.toFixed(2)) + bar('Tithe (ac)', p.ref || 0, MAXA, 'b2', (p.ref || 0).toFixed(2)) +
      dl([['Stewart number', p.no || 'not read'], ['Number read on plan', p.read], ['Geometry source', p.geomtxt], ['Tithe plot(s), 1841', p.plots], ['Field name', p.field], ['Land use', p.use], ['Tithe area as entered (A R P)', p.area], ['Tithe area, acres', p.tithe ? p.tithe.toFixed(2) : ''], ['Tithe recorded acres', p.rec != null ? p.rec.toFixed(2) : ''], ['Traced area, acres', p.traced.toFixed(2)], ['Landowner as entered', p.own], ['Occupier as entered', p.occ], ['OS grid reference', p.grid], ['Centroid (lat, lon)', p.lat ? p.lat + ', ' + p.lon : ''], ['H3 cells held (res 11 / res 12)', p.h11 + ' / ' + p.h12]]) +
      '<h4>Overlap with the estate map boundary</h4>' + ph +
      '<p class="note">Not yet confirmed: which estate parcel (A1, A2, B, C) each plan parcel falls within. That mapping is pending. Tithe area entered and traced area are different measures and may differ where a plan outline covers part of a plot or several plots.</p>' +
      '<p class="note"><a href="/catalogue/?id=EV-0215">Evidence record: tithe apportionment, c.1841 (EV-0215)</a></p>';
  }

  function open(id) {
    var x = M.filter(function (q) { return q.id === id; })[0], p = x ? null : P.filter(function (q) { return q.id === id; })[0];
    if (!x && !p) return;
    pb.innerHTML = x ? modelHtml(x) : planHtml(p);
    dlg.showModal();
    dlg.querySelector('.in').scrollTop = 0;
  }
  document.getElementById('dash').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.pcard');
    if (b) { last = b; open(b.getAttribute('data-id')); }
  });
  document.getElementById('pdx').onclick = function () { dlg.close(); };
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (last) last.focus(); });
})();
