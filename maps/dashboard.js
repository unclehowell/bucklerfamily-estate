/* Map Room dashboard v1.10.0 — label + gauge/bar only on the
   surface; all detail in the modal each tile opens (owner, 27 Dec 2026).
   Numbers derived from held data, as of 27 Dec 2026:
   - cedwyn-wales-3d data/parcels59.json (candidate references 59,
     drawn outlines 44, 1841 owner/occupier snapshot on 44 entries)
   - cedwyn-wales-3d data/tracks.json (track colours)
   - this repo public/data/parcels.geojson (4 outlines: 2 traced,
     2 estimated), public/data/central.json (44 catalogue records),
     public/img/os*.webp (4 OS overlays + aerial),
     public/acreage-1939/ (Parcel A ~7.2-7.3 ac est., Parcel B 5.30 ac)
   v1.9.0 (owner, 27 Dec 2026): the old map story is archived (archive/,
   superseded by the Wales 3D tour); no rotate prompt; banner ad at the
   top promotes Wales 3D; modern gauges. Story-derived tiles removed.
   v1.10.0 (prepared 27 Dec 2026, federated architecture): this webapp's
   catalogue slice (data/catalogue-slice.json, 44 records) + service
   worker client cache; modal as-of line reads the slice sync date and
   says so plainly when it is stale. Surface and counts unchanged.
   - EV-0215 tithe apportionment (John Williams, 36 plots, about 119 ac)
   Per-parcel chain completeness is not recorded in any held data file,
   so complete-chain counts are 0/59 until records prove otherwise. */
(function () {
  "use strict";
  var ASOF = "27 December 2026";
  var CAT = "https://bucklerfamily.estate/catalogue/?id=";
  var W3D = "https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fgithub.com%2Funclehowell%2Fcedwyn-wales-3d%2Fblob%2Fmain%2Fdata%2F";
  var MAPS = "https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fgithub.com%2Funclehowell%2Fcedwyn-maps%2Fblob%2Fmain%2Fpublic%2Fdata%2F";

  var gaugeSeq = 0;
  function gauge(value, max, colour) {
    var frac = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
    var id = "gg" + (++gaugeSeq);
    var angle = Math.PI * (1 - frac);
    var ex = (52 + 40 * Math.cos(angle)).toFixed(1), ey = (52 - 40 * Math.sin(angle)).toFixed(1);
    return '<svg class="dash-gauge" viewBox="0 0 104 62" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="' + colour + '" stop-opacity=".55"/>' +
      '<stop offset="1" stop-color="' + colour + '"/></linearGradient></defs>' +
      '<path class="g-track" d="M12 52 A40 40 0 0 1 92 52" fill="none" stroke-width="11" stroke-linecap="round"/>' +
      '<path class="g-fill" d="M12 52 A40 40 0 0 1 92 52" fill="none" stroke="url(#' + id + ')" stroke-width="11" stroke-linecap="round" pathLength="100" stroke-dasharray="' + (frac * 100).toFixed(1) + ' 100"/>' +
      (frac > 0 ? '<circle cx="' + ex + '" cy="' + ey + '" r="4" fill="#fff" opacity=".92"/>' : "") +
      "</svg>";
  }
  function bar(frac, colour, faintFrac) {
    var f = Math.max(0, Math.min(1, frac)) * 100;
    var faint = faintFrac ? '<i class="dash-bar-faint" style="width:' + (Math.min(1, faintFrac) * 100) + '%;background:' + colour + '"></i>' : "";
    return '<span class="dash-bar">' + faint + '<i class="dash-bar-fill" style="width:' + f + '%;background:linear-gradient(90deg,' + colour + '99,' + colour + ')"></i></span>';
  }
  function rows(list, max) {
    return '<span class="dash-rows">' + list.map(function (r) {
      return '<span class="dash-row"><span class="dash-row-lab">' + r[0] + '</span>' +
        bar(r[1] / max, r[2]) + '<span class="dash-row-num">' + r[3] + "</span></span>";
    }).join("") + "</span>";
  }

  var GOLD = "#d4b25a", GREEN = "#4ade80", PURPLE = "#b388ff",
      YELLOW = "#f2c14e", TEAL = "#2fb5a8", GREY = "#9aa7b8", RED = "#e5534b", PINK = "#f28bb4";

  var TILES = [
    { id: "identified", label: "Parcel references identified", num: "59",
      visual: gauge(59, 59, GOLD),
      title: "Parcel references identified — 59",
      body: "<p><b>Denominator:</b> candidate numbered references 1–59 on the c.1824 David Stewart estate plan (Cedfin / Tŷ Mawr Farm, DB/E/1 plan 19).</p>" +
        "<p><b>Definition:</b> up to 59 apparent numbered references have been identified. This is not 59 confirmed parcels: the handwritten numbering is not fully verified, the highest figure actually read is 45, and figures that look like 50–59 may be old-style 30–39 readings. Numbers 1–4 are one homestead group (not read individually) and two further parcels, A and B, are unread.</p>" +
        "<p><b>Missing:</b> a verified reading of every plan number against the original plan and its reference table.</p>" +
        "<p><b>Settling record:</b> the Stewart plan and reference table original (EV-0211, partly held).</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'parcels59.json">parcels59.json</a> · <a href="' + CAT + 'EV-0211">EV-0211</a></p>' },
    { id: "placed", label: "Parcel outlines placed", num: "44/59",
      visual: gauge(44, 59, GOLD),
      title: "Parcel outlines placed — 44 of 59",
      body: "<p><b>Denominator:</b> 59 candidate plan references (see Parcel references identified).</p>" +
        "<p><b>Placed (44 outlines drawn):</b> 1–4 as one homestead group, 5–17, 19–45, the unread parcels A and B, and tithe plot 209 (courtyard) drawn as its own outline.</p>" +
        "<p><b>Not placed (15):</b> 18 (no figure 18 could be read; it may be one of unread A/B) and 46–59 (no parcel with those numbers found on the plan; they may be old-style 30–39 readings).</p>" +
        "<p><b>Definition:</b> outlines are reconstructions traced through the 1841 tithe map, affine-aligned on 7 control points (RMS 6.8 m) — not surveyed boundaries. Traced area totals 140.68 acres against 139a 3r 8p on the c.1824 plan.</p>" +
        "<p><b>Settling record:</b> the Stewart plan original with its reference table (EV-0211).</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'parcels59.json">parcels59.json</a> · <a href="' + CAT + 'EV-0211">EV-0211</a></p>' },
    { id: "complete", label: "Complete records — all four chains", num: "0/59",
      visual: gauge(0, 59, RED),
      title: "Parcels with complete records — 0 of 59",
      body: "<p><b>Denominator:</b> 59 candidate plan references.</p>" +
        "<p><b>Definition:</b> a parcel counts only when all four chains — occupancy, lordship, freeholder/owner, virtual freeholder/renter — are proved parcel by parcel, instrument by instrument, with no missing link. No parcel meets that test on records held.</p>" +
        "<p><b>Why zero:</b> per-parcel chain completeness is not recorded in any held data file. The fullest parcel data held is an 1841 owner/occupier snapshot on 44 entries. Key instruments are missing, among them any c.1877 Thomas→Williams manor-parcel clause, the 1916 plan, and a 1928 receipt or transfer instrument; Daniel Thomas's will is held at the National Library of Wales as original only.</p>" +
        "<p><b>Settling records:</b> the missing instruments themselves, parcel by parcel; until then 0 is the honest count, not an estimate.</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'parcels59.json">parcels59.json</a> · <a href="' + MAPS + 'central.json">central.json</a></p>' },
    { id: "chain-occupancy", label: "Chain of occupancy", num: "0/59",
      visual: bar(0, GREEN, 44 / 59),
      title: "Chain of occupancy — complete 0 of 59",
      body: "<p><b>Denominator:</b> 59 candidate plan references. Solid bar = complete chain (0). Faint bar = partial record held.</p>" +
        "<p><b>Partial (44):</b> an occupier is entered for 44 parcel entries in the c.1841 tithe snapshot cross-referenced to the plan. That is one date, not a chain.</p>" +
        "<p><b>No record (15):</b> 18 and 46–59, the unplaced references.</p>" +
        "<p><b>Missing:</b> occupier-by-occupier succession for each parcel before and after 1841, tied by instrument or record at each change.</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'parcels59.json">parcels59.json</a> · <a href="' + CAT + 'EV-0215">EV-0215 tithe apportionment</a></p>' },
    { id: "chain-lordship", label: "Chain of lordship", num: "0/59",
      visual: bar(0, PURPLE, 0),
      title: "Chain of lordship — complete 0 of 59",
      body: "<p><b>Denominator:</b> 59 candidate plan references. Solid bar = complete chain (0).</p>" +
        "<p><b>Partial (0 recorded per parcel):</b> no per-parcel lordship record is held in the data files. Lordship is evidenced at manor level — the Bute purchase of the Llandough manor lordship in 1793 (NLW Bute D95/32-6, £19,000) — which does not prove a parcel-by-parcel chain, and did not prove a Great House freehold transfer.</p>" +
        "<p><b>No record (59):</b> every parcel, at parcel level.</p>" +
        "<p><b>Missing:</b> manorial court rolls, chief-rent and admission records tying each parcel to the lordship over time.</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'tracks.json">tracks.json</a> · <a href="' + W3D + 'parcels59.json">parcels59.json</a></p>' },
    { id: "chain-freeholder", label: "Chain of freeholder / owner", num: "0/59",
      visual: bar(0, YELLOW, 44 / 59),
      title: "Chain of freeholder / owner — complete 0 of 59",
      body: "<p><b>Denominator:</b> 59 candidate plan references. Solid bar = complete chain (0). Faint bar = partial record held.</p>" +
        "<p><b>Partial (44):</b> an owner is entered for 44 parcel entries in the c.1841 tithe snapshot (mostly the Marquess of Bute). One date is not a chain of title.</p>" +
        "<p><b>No record (15):</b> 18 and 46–59, the unplaced references.</p>" +
        "<p><b>Missing:</b> the instrument by which the freehold of each parcel left or entered each holder — including any c.1877 clause, the 1916 plan, and any 1928 transfer instrument or receipt, none of which is held. Title to the house parcel/Parcel A remains unproved.</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'parcels59.json">parcels59.json</a> · <a href="' + CAT + 'EV-0215">EV-0215 tithe apportionment</a></p>' },
    { id: "chain-virtual", label: "Chain of virtual freeholder / renter", num: "0/59",
      visual: bar(0, TEAL, 0),
      title: "Chain of virtual freeholder / renter — complete 0 of 59",
      body: "<p><b>Denominator:</b> 59 candidate plan references. Solid bar = complete chain (0).</p>" +
        "<p><b>Partial (0 recorded per parcel):</b> no per-parcel virtual-freeholder/renter record is held in the data files. An 1841 occupier entry does not by itself prove virtual-freeholder or renter status, and the virtual-freeholder reading of the Williams holding is a working theory, not a finding.</p>" +
        "<p><b>No record (59):</b> every parcel, at parcel level.</p>" +
        "<p><b>Missing:</b> tenancy agreements, rent books and receipts parcel by parcel — including any 1877 tenancy clause and the 1928 payment record.</p>" +
        '<p><b>Sources:</b> <a href="' + W3D + 'parcels59.json">parcels59.json</a></p>' },
    { id: "layers", label: "Map layers held", num: "5",
      visual: rows([["1878", 1, GOLD, ""], ["1900", 1, GOLD, ""], ["1920", 1, GOLD, ""], ["1947", 1, GOLD, ""], ["Aerial", 1, GREY, ""]], 1),
      title: "Map layers held — 5",
      body: "<p><b>Denominator:</b> base map layers in this Map Room.</p>" +
        "<p><b>Held:</b> OS six-inch surveyed 1878–79; OS 25-inch revised 1898 (published 1900); OS 25-inch revised 1915 (published 1920); OS 25-inch revised 1941 (published 1947) — National Library of Scotland images, CC-BY — plus today's Esri World Imagery aerial.</p>" +
        "<p><b>Alignment, as recorded:</b> the 1920 and 1947 sheets were fitted to the georeferenced 1900 sheet by matching the engraving, accuracy a few metres. That is a fitting estimate, not proof of exact alignment; no layer is claimed perfectly aligned.</p>" +
        "<p><b>Missing:</b> earlier estate and tithe map layers in this room (the c.1824 Stewart plan and c.1841 tithe map are held as data in Wales 3D, not as layers here).</p>" +
        '<p><b>Sources:</b> <a href="https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fmaps.nls.uk%2Fview%2F102342664">NLS 1878–79</a> · <a href="https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fmaps.nls.uk%2Fview%2F135196558">NLS 1900</a> · <a href="https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fmaps.nls.uk%2Fview%2F135196561">NLS 1920</a> · <a href="https://cedwyn.bucklerfamily.estate/wayback/go/?u=https%3A%2F%2Fmaps.nls.uk%2Fview%2F135196564">NLS 1947</a></p>' },
    { id: "tithe", label: "1841 tithe plots — John Williams", num: "36 · ~119 ac",
      visual: bar(1, GREEN),
      title: "1841 tithe occupancy — John Williams, 36 plots, about 119 acres",
      body: "<p><b>Denominator warning:</b> 36 is tithe plots in the c.1841 Llandough, Cogan and Leckwith tithe apportionment. Tithe plot numbers are a different numbering from the 59 c.1824 plan references; the two denominators must not be mixed.</p>" +
        "<p><b>Definition:</b> plots entered with John Williams as occupier, totalling about 119 acres. The 36 plots are not yet reconciled plot by plot against the plan parcels, and no tithe-plot records have been invented to fill that gap.</p>" +
        "<p><b>Cross-check:</b> in the plan-parcel data, 31 placed entries name Williams John as 1841 occupier (116.02 traced acres) — a different, overlapping set, not the same count.</p>" +
        '<p><b>Sources:</b> <a href="' + CAT + 'EV-0215">EV-0215 tithe apportionment</a> · <a href="' + W3D + 'parcels59.json">parcels59.json</a></p>' },
    { id: "acreage", label: "Parcel A / Parcel B acres", num: "A ~7.2–7.3 · B 5.30",
      visual: rows([["A", 7.25, RED, "~7.2–7.3"], ["B", 5.30, PINK, "5.30"]], 7.3),
      title: "Parcel A and Parcel B acreage",
      body: "<p><b>Parcel A (red outline):</b> about 7.2–7.3 acres by components — west wood 1.67–1.80, green 0.64 estimated, OS 70 .800 printed, orchard/OS 71 1.577, OS 46 2.500 printed. The photograph is cropped at top/east, so this is an estimate, not a surveyed total. Title is unproved; the instrument the red plan was annexed to is not yet identified.</p>" +
        "<p><b>Parcel B (pink land, 1939):</b> 5.30 acres as stated in the 1939 agreement. An earlier tracing at 4.70–4.73 acres was short by tracing/scale error; nothing is added to the pink land to reach 5.30.</p>" +
        "<p><b>Overlap:</b> A and B overlap on the orchard and part of OS 46. They are never additive — do not sum them.</p>" +
        "<p><b>Settling records:</b> the full deed/title annexing the red Parcel A plan (date, parties, stated acreage, uncropped plan); complete DBDT123/7 page 1 with the original pink plan at full scale.</p>" +
        '<p><b>Source:</b> <a href="acreage-1939/">Parcel A/B acreage page</a></p>' },
    { id: "traced", label: "Map Room outlines traced", num: "2/4",
      visual: gauge(2, 4, GOLD),
      title: "Map Room parcel outlines — 2 traced of 4",
      body: "<p><b>Denominator:</b> the 4 parcel outlines drawn in this Map Room (A north wood, A house &amp; yard, A green, B fields), plus a dotted whole-Parcel-A outline.</p>" +
        "<p><b>Traced (2):</b> A house &amp; yard (0.66 ac, by eye from OS 1900 walls, about ±5 m) and B fields (traced from the 1939 tenancy plan colouring matched to OS 1900 field lines, about ±10 m).</p>" +
        "<p><b>Estimated (2):</b> A north wood (1.80 ac, OS 1900 field 45; that this field is the Parcel A wood is the family's reconstruction) and A green (0.64 ac, lower third of Parcel A; VG41 register map not held).</p>" +
        "<p><b>Missing:</b> the wood's title plan (later WA735527), the registered boundary of WA240304, and the VG41 register map and boundary — none held.</p>" +
        '<p><b>Source:</b> <a href="' + MAPS + 'parcels.geojson">parcels.geojson</a></p>' },
  ];
  function build() {
    var dash = document.getElementById("dash");
    if (!dash || dash.getAttribute("data-built")) return;
    dash.setAttribute("data-built", "1");
    dash.innerHTML =
      '<div class="dash-grid">' + TILES.map(function (t) {
        return '<button class="dash-tile" type="button" data-tile="' + t.id + '" aria-haspopup="dialog">' +
          '<span class="dash-lab">' + t.label + "</span>" + t.visual +
          '<span class="dash-num">' + t.num + "</span></button>";
      }).join("") + "</div>";

    var modal = document.createElement("div");
    modal.id = "dashModal";
    modal.className = "hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "dashModalTitle");
    modal.innerHTML = '<div class="dash-box"><button id="dashClose" class="dash-close" type="button" aria-label="Close">✕</button>' +
      '<h2 id="dashModalTitle"></h2><div id="dashModalBody"></div>' +
      '<p class="dash-asof" id="dashAsof">As of ' + ASOF + "</p></div>";
    document.body.appendChild(modal);

    var lastFocus = null;
    function openTile(id) {
      var t = TILES.filter(function (x) { return x.id === id; })[0];
      if (!t) return;
      lastFocus = document.activeElement;
      document.getElementById("dashModalTitle").textContent = t.title;
      document.getElementById("dashModalBody").innerHTML = t.body;
      modal.classList.remove("hidden");
      document.getElementById("dashClose").focus();
    }
    function closeModal() {
      modal.classList.add("hidden");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    dash.addEventListener("click", function (e) {
      var tile = e.target.closest ? e.target.closest("[data-tile]") : null;
      if (tile) openTile(tile.getAttribute("data-tile"));
    });
    document.getElementById("dashClose").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
    });
    window.__dash = { tiles: TILES.length, open: openTile };
    /* Slice freshness, modal only — surface stays label+gauge/bar. */
    if (window.fetch) fetch("data/catalogue-slice.json").then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (slice) {
      var el = document.getElementById("dashAsof");
      if (!el || !slice) return;
      var synced = slice.derived_from && slice.derived_from.central_synced_utc;
      var n = slice.counts && slice.counts.catalogue_records;
      var stale = synced && (Date.now() - Date.parse(synced) > 7 * 864e5);
      el.textContent = "As of " + ASOF + " · catalogue slice " + n +
        " records, centre synced " + (synced || "date not recorded") +
        (stale ? " — stale, refresh owed" : "");
    }).catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
