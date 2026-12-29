/* Nomenclature dashboard — counts are worked out from lexicon.json when the
   page loads, never typed into the page by hand. That is the fix for the
   stale counts seen live on 27 Dec 2026 ("26 things, 217 wordings" and
   "Tŷ Mawr 52 wordings" while the data already held 53).
   Drop-in: <section id="nom-dash"></section>
            <script src="dashboard.js" defer></script>
   Works at /nomenclature/ and at the subdomain root: the data file is
   looked for next to this script first, then beside the page. */
(function () {
  "use strict";
  var host = typeof document !== "undefined"
    ? document.getElementById("nom-dash") : null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function list(x) { return Array.isArray(x) ? x : []; }
  function conceptsOf(data) {
    if (Array.isArray(data)) return data;
    return list(data.concepts || data.things || data.entries || data.items);
  }
  function variantsOf(c) {
    return list(c.variants || c.wordings || c.terms || c.names || c.forms);
  }
  function nameOf(c) { return c.name || c.title || c.label || c.id || "Unnamed"; }
  function wordingOf(v) {
    return typeof v === "string" ? v : (v.wording || v.term || v.name || v.form || v.text || "");
  }
  function statusOf(v) {
    return (typeof v === "object" && (v.status || v.kind || v.type)) || "";
  }
  function sourceOf(v) {
    if (typeof v !== "object") return "";
    return v.source || v.record || v.reference || v.url || "";
  }
  function yearOf(v) {
    if (typeof v !== "object") return null;
    var raw = String(v.date || v.sort || v.year || v.earliest || "");
    var m = raw.match(/(1[0-9]{3}|20[0-9]{2})/);
    return m ? Number(m[1]) : null;
  }
  function isPending(v) {
    return /source pending|no record|not yet|unresolved/i.test(
      statusOf(v) + " " + sourceOf(v));
  }
  function isOcr(v) {
    return /ocr|quarantine|search.only|search-form/i.test(
      statusOf(v) + " " + sourceOf(v));
  }

  function summarise(data) {
    var concepts = conceptsOf(data);
    var total = 0, pending = 0, ocr = 0, years = [], perConcept = [];
    concepts.forEach(function (c) {
      var vs = variantsOf(c);
      total += vs.length;
      perConcept.push({ name: nameOf(c), id: c.id || "", count: vs.length, variants: vs });
      vs.forEach(function (v) {
        if (isPending(v)) pending += 1;
        if (isOcr(v)) ocr += 1;
        var y = yearOf(v);
        if (y) years.push(y);
      });
    });
    perConcept.sort(function (a, b) { return b.count - a.count; });
    return {
      version: data.version || "not stated",
      generated: data.generated || data.updated || "not stated",
      things: concepts.length,
      wordings: total,
      sourced: total - pending,
      pending: pending,
      ocr: ocr,
      earliest: years.length ? Math.min.apply(null, years) : null,
      latest: years.length ? Math.max.apply(null, years) : null,
      perConcept: perConcept
    };
  }

  if (!host) {
    if (typeof module !== "undefined" && module.exports) {
      module.exports = { summarise: summarise };
    }
    return;
  }

  function gauge(label, value, note, key) {
    return '<button type="button" class="nom-gauge" data-key="' + esc(key) + '">' +
      '<span class="nom-gauge-v">' + esc(value) + "</span>" +
      '<span class="nom-gauge-l">' + esc(label) + "</span>" +
      '<span class="nom-gauge-n">' + esc(note) + "</span></button>";
  }

  function render(s) {
    var span = s.earliest && s.latest ? s.earliest + "–" + s.latest : "dates not stated";
    var bars = s.perConcept.slice(0, 8).map(function (c) {
      var pct = s.wordings ? Math.round((c.count / s.wordings) * 100) : 0;
      return '<div class="nom-bar"><span>' + esc(c.name) + "</span>" +
        '<span class="nom-bar-track"><span style="width:' + pct + '%"></span></span>' +
        "<b>" + c.count + "</b></div>";
    }).join("");
    host.innerHTML =
      '<div class="nom-gauges">' +
      gauge("things named", s.things, "each with its own page", "things") +
      gauge("wordings recorded", s.wordings, span, "wordings") +
      gauge("with a source record", s.sourced,
        s.wordings ? Math.round((s.sourced / s.wordings) * 100) + "% of wordings" : "", "sourced") +
      gauge("source still to find", s.pending, "shown, never hidden", "pending") +
      gauge("OCR / search-only forms", s.ocr, "quarantined, not places", "ocr") +
      gauge("data version", s.version, "generated " + s.generated, "version") +
      "</div>" +
      '<div class="nom-bars"><h2>Most wordings for one thing</h2>' + bars + "</div>" +
      '<p class="nom-note">Every number above is counted from the data file ' +
      "when this page loads, so it cannot drift from the records below. " +
      "Tap a gauge for what it means.</p>" +
      '<div class="nom-modal" hidden role="dialog" aria-modal="true">' +
      '<div class="nom-modal-box"><button type="button" class="nom-close" ' +
      'aria-label="Close">×</button><div class="nom-modal-body"></div></div></div>';

    var notes = {
      things: "One thing can carry dozens of names across the centuries. " +
        "Each thing has its own page listing every wording, oldest first.",
      wordings: "Every distinct wording found in a record, a catalogue, " +
        "a directory or a search result. Wording is kept exactly as written.",
      sourced: "Wordings tied to a named record you can check. " +
        "A wording with no record yet is counted separately, not dropped.",
      pending: "No record found yet for these. They stay visible so the gap " +
        "is honest, and each one is a question for the holder who can settle it.",
      ocr: "Misreadings and search-only forms (for example “Great llouse Farm”, " +
        "1916). Kept so searches still find the real record; never treated as a place.",
      version: "The version and date of the data file this page just read. " +
        "If this is old, the page is stale — that is the deployment check."
    };
    var modal = host.querySelector(".nom-modal");
    var body = host.querySelector(".nom-modal-body");
    host.querySelectorAll(".nom-gauge").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-key");
        body.innerHTML = "<h2>" + esc(btn.querySelector(".nom-gauge-l").textContent) +
          "</h2><p><b>" + esc(btn.querySelector(".nom-gauge-v").textContent) +
          "</b></p><p>" + esc(notes[k] || "") + "</p>";
        modal.hidden = false;
        host.querySelector(".nom-close").focus();
      });
    });
    function close() { modal.hidden = true; }
    host.querySelector(".nom-close").addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) close();
    });
  }

  function fail() {
    host.innerHTML = '<p class="nom-note">The name data could not be loaded ' +
      "just now, so no counts are shown rather than wrong ones. " +
      "The full table below still lists every wording.</p>";
  }

  var script = document.currentScript;
  var bases = [];
  if (script && script.src) bases.push(script.src.replace(/[^/]*$/, ""));
  bases.push("");
  bases.push("/nomenclature/");
  var seen = {};
  bases = bases.filter(function (b) { return seen[b] ? false : (seen[b] = true); });

  /* On the github.io mirror, say so plainly and send catalogue links to
     the catalogue mirror, so a visitor who lands here while the main
     address is down still reaches working records. */
  if (/\.github\.io$/.test(location.hostname)) {
    var banner = document.createElement("p");
    banner.className = "nom-note";
    banner.textContent = "Fallback copy — the main address is " +
      "bucklerfamily.estate/nomenclature/. Catalogue records: " +
      "unclehowell.github.io/cedwyn-catalogue/.";
    host.parentNode.insertBefore(banner, host);
  }

  /* Client-side cache: show the last good data at once, then refresh.
     If the centre is slow or down, the counts still show, dated. */
  var CACHE_KEY = "nom-lexicon-v1";
  try {
    var cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && cached.data) render(summarise(cached.data));
  } catch (e) { /* no cache yet */ }

  (function tryNext(i) {
    if (i >= bases.length) {
      if (!host.innerHTML) fail();
      return;
    }
    fetch(bases[i] + "lexicon.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        try {
          localStorage.setItem(CACHE_KEY,
            JSON.stringify({ at: new Date().toISOString(), data: data }));
        } catch (e) { /* storage full or blocked; page still works */ }
        render(summarise(data));
      })
      .catch(function () { tryNext(i + 1); });
  })(0);

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { summarise: summarise };
  }
})();
