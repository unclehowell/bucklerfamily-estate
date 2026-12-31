/* Bottlenecks 1.0.2 — gauges render statically; modals read the live JSON when it is reachable */
(function () {
  "use strict";
  var raw = document.getElementById("bn-data");
  if (!raw) return;
  var DATA = JSON.parse(raw.textContent);
  var LIVE = null, tried = false, loading = null, currentToken = null;
  var modal = document.getElementById("bn-modal");
  var titleEl = document.getElementById("bn-mt");
  var noteEl = document.getElementById("bn-mn");
  var bodyEl = document.getElementById("bn-mb");
  var lastTrigger = null;

  function S() { return LIVE || DATA; }
  function loadLive() {
    if (tried) return loading || Promise.resolve();
    tried = true;
    loading = fetch("api/bottlenecks.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (d && d.items && d.items.length) LIVE = d; })
      .catch(function () { LIVE = null; });
    return loading;
  }
  function refreshWhenLive(token) {
    if (LIVE) return;
    loadLive().then(function () {
      if (LIVE && currentToken === token && modal.open) openGroup(token, lastTrigger, true);
    });
  }
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function open(title, note, nodes) {
    titleEl.textContent = title;
    noteEl.textContent = note || "";
    bodyEl.innerHTML = "";
    nodes.forEach(function (n) { bodyEl.appendChild(n); });
    bodyEl.scrollTop = 0;
    if (modal.showModal) { if (!modal.open) modal.showModal(); } else modal.setAttribute("open", "");
    var x = document.getElementById("bn-mx");
    if (x) x.focus();
  }
  function block(label, text) {
    var frag = document.createDocumentFragment();
    var k = document.createElement("p");
    k.className = "bn-k";
    k.textContent = label;
    var v = document.createElement("p");
    v.className = "bn-v";
    v.textContent = text;
    frag.appendChild(k);
    frag.appendChild(v);
    return frag;
  }
  function itemNode(it) {
    var frag = document.createDocumentFragment();
    var head = document.createElement("p");
    head.className = "bn-v";
    head.innerHTML = '<span class="bn-chip ' + esc(it.status) + '">' + esc(it.status) + "</span>";
    frag.appendChild(head);
    frag.appendChild(block("Impact", it.impact_text));
    frag.appendChild(block("Next action", it.next_action));
    frag.appendChild(block("How to check", it.verify));
    var k = document.createElement("p");
    k.className = "bn-k";
    k.textContent = "Score";
    frag.appendChild(k);
    var s = document.createElement("p");
    s.className = "bn-v";
    s.textContent = "impact " + it.impact + " \u00d7 reach " + it.reach + " \u00d7 persistence " +
      (1 + Math.min(it.days_open, 90) / 90).toFixed(2) + " = " + it.score_raw.toFixed(1) +
      ", normalised so the top item reads 100." + (it.trend ? " Trend: " + it.trend + "." : "");
    frag.appendChild(s);
    if (it.figures && it.figures.length) {
      it.figures.forEach(function (f) { frag.appendChild(block(f.label, f.value)); });
    } else if (it.figures_pending) {
      frag.appendChild(block("Figure pending", "Publisher holds the live usage figures; the ranking does not use a number until it is supplied."));
    }
    var ek = document.createElement("p");
    ek.className = "bn-k";
    ek.textContent = "Evidence";
    frag.appendChild(ek);
    var ul = document.createElement("ul");
    ul.className = "bn-ev";
    (it.evidence || []).forEach(function (e) {
      var li = document.createElement("li");
      li.innerHTML = '<a href="' + esc(e[1]) + '" rel="noopener">' + esc(e[0]) + "</a>";
      ul.appendChild(li);
    });
    frag.appendChild(ul);
    return frag;
  }
  function openItem(id) {
    var it = S().items.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    currentToken = "item:" + id;
    open(it.rank + ". " + it.label, "Score " + it.score + " of 100 \u00b7 " + it.lane + " \u00b7 open " + it.days_open + " days", [itemNode(it)]);
    refreshWhenLive(currentToken);
  }
  function showRounds(source) {
    var rounds = (source.rounds || []).slice().reverse();
    var frag = document.createDocumentFragment();
    var head = document.createElement("p");
    head.className = "bn-v";
    head.textContent = rounds.length + (rounds.length === 1 ? " round" : " rounds") + " \u00b7 data generated " + (source.generated || "");
    frag.appendChild(head);
    rounds.forEach(function (r) {
      var k = document.createElement("p");
      k.className = "bn-k";
      k.textContent = "Round " + r.round + " \u00b7 " + r.at;
      var v = document.createElement("p");
      v.className = "bn-v";
      v.textContent = "Top: " + r.top + ". " + r.action + ". Result: " + r.result + ".";
      frag.appendChild(k);
      frag.appendChild(v);
    });
    if (!rounds.length) frag.appendChild(block("No rounds recorded", "The loop writes one entry per round."));
    open("Rounds", "", [frag]);
  }
  function openGroup(token, trigger, fromLive) {
    currentToken = token;
    if (!fromLive) lastTrigger = trigger || null;
    var D = S();
    if (token === "all") {
      var frag = document.createDocumentFragment();
      D.items.forEach(function (it) { frag.appendChild(itemNode(it)); });
      open("All " + D.items.length + " bottlenecks", "Ranked by score, highest first.", [frag]);
      refreshWhenLive(token);
      return;
    }
    if (token === "rounds") {
      showRounds(D);
      refreshWhenLive(token);
      return;
    }
    if (token === "about") {
      var a = document.createDocumentFragment();
      a.appendChild(block("Formula", D.scoring.formula));
      a.appendChild(block("Impact", D.scoring.impact));
      a.appendChild(block("Reach", D.scoring.reach));
      a.appendChild(block("Persistence", D.scoring.persistence));
      var k = document.createElement("p");
      k.className = "bn-k";
      k.textContent = "For agents";
      a.appendChild(k);
      var ul = document.createElement("ul");
      ul.className = "bn-ev";
      D.flywheel.how_to_use.forEach(function (h) {
        var li = document.createElement("li");
        li.textContent = h;
        ul.appendChild(li);
      });
      a.appendChild(ul);
      a.appendChild(block("Update route", D.flywheel.update_route));
      open("How this is scored", "Generated " + D.generated, [a]);
      refreshWhenLive(token);
      return;
    }
    var parts = token.split(":");
    var kind = parts[0], key = parts[1];
    if (kind === "status") {
      var rows = D.items.filter(function (i) { return i.status === key; });
      var f2 = document.createDocumentFragment();
      rows.forEach(function (it) { f2.appendChild(itemNode(it)); });
      open(key.charAt(0).toUpperCase() + key.slice(1), rows.length + " items", [f2]);
      refreshWhenLive(token);
      return;
    }
    if (kind === "signal") {
      var labels = {
        open_issues: ["Open issues", "Open issues across unclehowell/bucklerfamily-estate, counted from the GitHub search API."],
        ci_failures_last_100: ["CI failures", "Failures among the last 100 workflow runs of unclehowell/bucklerfamily-estate."],
      };
      var l = labels[key] || [key, ""];
      open(l[0] + ": " + D.signals[key], "Signal used in the ranking", [block("What it counts", l[1])]);
      return;
    }
    openItem(key);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-g]") : null;
    if (!t) return;
    e.preventDefault();
    openGroup(t.getAttribute("data-g"), t);
  });
  document.getElementById("bn-mx").addEventListener("click", function () { modal.close ? modal.close() : modal.removeAttribute("open"); });
  modal.addEventListener("click", function (e) { if (e.target === modal) { modal.close ? modal.close() : modal.removeAttribute("open"); } });
  modal.addEventListener("close", function () { currentToken = null; if (lastTrigger) lastTrigger.focus(); });

  var q = new URLSearchParams(location.search);
  var want = q.get("g") || (q.get("id") ? "item:" + q.get("id") : "");
  if (want) {
    if (want.indexOf("item:") === 0) openItem(want.slice(5));
    else openGroup(want, null);
  }
})();
