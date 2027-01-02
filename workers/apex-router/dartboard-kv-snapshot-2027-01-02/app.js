// Disclosure Dartboard — static page over the app's own DB (data/dartboard-db.json), which is built from the central
// catalogue's email records. Status that depends on today's date is worked out here, in the visitor's browser.
// Status rules are inlined so the release is one router deploy: the page no longer fetches a
// separate module that lives on an origin the publisher cannot write.
function rampStatus(body, rampKey, today) {
  const R = body.ramps.find((r) => r.key === rampKey);
  if (!R || !R.applicable) return "na";
  // Follow-up (legacy "chase") correspondence belongs to the request ramp, exactly as the page
  // displays it; otherwise a thread whose newest item is our own chase can read "replied".
  const ev = body.events.filter((e) => e.ramp === rampKey || (!hasChaseRamp() && rampKey === "request" && e.ramp === "chase"));
  if (!ev.length) return "open";
  const byThread = new Map();
  for (const e of ev) {
    if (!byThread.has(e.thread)) byThread.set(e.thread, []);
    byThread.get(e.thread).push(e);
  }
  const states = [];
  for (const list of byThread.values()) {
    const lastSent = [...list].reverse().find((e) => e.dir === "s");
    const lastReply = [...list].reverse().find((e) => e.dir === "r" && !e.auto);
    if (lastSent && lastSent.wd && !(lastReply && lastReply.t > lastSent.t && !lastReply.wd)) { states.push("withdrawn"); continue; }
    if (!lastSent) { states.push(lastReply ? (lastReply.wd ? "withdrawn" : "replied") : "waiting"); continue; }
    if (lastReply && lastReply.t > lastSent.t) { states.push(lastReply.wd ? "withdrawn" : "replied"); continue; }
    // our message is the latest: overdue only if a statutory clock is running and no non-automatic reply came after it
    const clock = [...list].reverse().find((e) => e.dir === "s" && e.due);
    const replyAfterClock = clock && list.some((e) => e.dir === "r" && !e.auto && e.t > clock.t);
    states.push(clock && !replyAfterClock && today > clock.due ? "overdue" : "waiting");
  }
  for (const s of ["overdue", "waiting", "replied", "withdrawn"]) if (states.includes(s)) return s;
  return "open";
}


const NS = "http://www.w3.org/2000/svg";
const $ = (s) => document.querySelector(s);
const CAT = location.hostname.endsWith("bucklerfamily.estate") ? "" : "https://cedwyn.bucklerfamily.estate/dartboard";
const CATVERIFIED = { "EV-0042": 1, "EV-0068": 1, "EV-0122": 1 };
const catUrl = (id) => `${CAT}/catalogue/?id=${encodeURIComponent(id)}`;
const catLink = (e) => CATVERIFIED[e.id] ? `<a href="${catUrl(e.id)}">${esc(e.s)}</a>` : `${esc(e.s || "(no subject)")}`;
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (d) => (d ? `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : "—");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const now = new Date();
const TODAY = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);

const STATUS = {
  overdue: { label: "Estimated overdue", colour: "var(--overdue)", fill: "#e5484d", long: "At least one indexed conversation had an estimated reply date before the assessment date, with no substantive reply recorded after the relevant message" },
  waiting: { label: "Awaiting reply (snapshot)", colour: "var(--waiting)", fill: "#f0a020", long: "At least one indexed conversation has a sent message with no substantive reply recorded after it" },
  replied: { label: "Reply received · not assessed", colour: "var(--replied)", fill: "#8e82ba", long: "A non-automatic reply is recorded after our latest sent message; this metadata does not establish which questions it answered or whether the response was complete" },
  unknown: { label: "Unmapped status · check record", colour: "var(--faint)", fill: "#49516a", long: "The renderer received an unrecognised status for this phase. Check the source record before relying on its colour or status." },
  withdrawn: { label: "Withdrawn", colour: "var(--withdrawn)", fill: "#c9ccd2", long: "The snapshot records requester closure, not an institutional outcome" },
  open: { label: "No email recorded · verify", colour: "var(--faint)", fill: "#757066", long: "No email metadata is mapped to this avenue in this snapshot. This does not establish that the avenue has not been used or exhausted; check portal submissions, physical checks, preservation actions and other non-email evidence." },
  na: { label: "Not available", colour: "var(--faint)", fill: "url(#hatch)", long: "This option does not apply to this kind of body" },
};
const statusInfo = (key) => STATUS[key] || STATUS.unknown;
// Legacy "chase" rows belong to the request ramp only while the board has no chase ramp of its own;
// with a chase ramp present they must not also appear under request.
const hasChaseRamp = () => Array.isArray(db?.ramps) && db.ramps.some((r) => r.key === "chase");
const eventsForRamp = (b, key) => b.events.filter((e) => e.ramp === key || (!hasChaseRamp() && key === "request" && e.ramp === "chase"));

let db, bodies, sel = -1, selectedCell = null;

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

/* ----------------------------------------------------------------------------------------------------------- data */
function statusesOf(b) {
  return db.ramps.map((r) => rampStatus(b, r.key, TODAY));
}

async function load() {
  const r = await fetch("data/dartboard-db.json", { cache: "no-cache" });
  if (!r.ok) throw new Error(`dartboard-db.json: ${r.status}`);
  db = await r.json();
  bodies = db.bodies;
  const latest = db.source.latestEmail?.slice(0, 10) || "unknown";
  const updated = db.source.updated?.slice(0, 10) || "unknown";
  const built = db.built?.slice(0, 10) || "unknown";
  $("#fresh").textContent = "STALE SNAPSHOT — catalogue updated " + updated + "; latest indexed email " + latest + "; database built " + built + ". This is not a live inbox; later correspondence and non-email actions are not included.";
  $("#fresh").classList.add("stale");
  bodies.forEach((b) => { b.st = statusesOf(b); b.slug = slug(b.short || b.name); });
}

/* ---------------------------------------------------------------------------------------------------------- tally */
const OPTION_STATES = ["overdue", "waiting", "replied", "withdrawn", "open"];
function renderTally() {
  const counts = Object.fromEntries(OPTION_STATES.map((status) => [status, 0]));
  for (const b of bodies) for (const status of b.st) {
    if (Object.hasOwn(counts, status)) counts[status]++;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const latest = db.source.latestEmail?.slice(0, 10);
  $("#build-line").textContent = `Database ${db.schema}, built ${db.built?.replace("T", " ").slice(0, 16)} UTC from ${db.source.rows} catalogue email rows (${db.source.from || "catalogue"}).`;
}

const countFormat = new Intl.NumberFormat("en-GB");
const utcStamp = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(s) && Number.isFinite(Date.parse(s))
  ? `${fmt(s.slice(0, 10))}, ${s.slice(11, 16)} UTC` : "unavailable";

async function indexedCounts(sent, received) {
  const r = await fetch("agent-index.json", { cache: "no-cache", signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error("Index unavailable");
  const index = await r.json();
  const c = index?.catalogue, totals = index?.summary, source = db.source;
  if (index?.schema !== "dartboard-agent-index/1.0.0"
      || utcStamp(db.built) === "unavailable" || index.generatedAt !== db.built
      || utcStamp(source.updated) === "unavailable" || c?.updated !== source.updated
      || utcStamp(source.latestEmail) === "unavailable" || c?.latestEmail !== source.latestEmail
      || !Number.isSafeInteger(source.rows) || source.rows < 0 || c?.rows !== source.rows
      || totals?.catalogueRows !== source.rows || totals?.institutions !== bodies.length
      || totals?.institutionSent !== sent || totals?.institutionReceived !== received
      || !Number.isSafeInteger(totals?.sentEmails) || totals.sentEmails < 0
      || !Number.isSafeInteger(totals?.receivedEmails) || totals.receivedEmails < 0) {
    throw new Error("Index does not match the board snapshot");
  }
  return totals;
}

function openCountBasis() {
  const sent = bodies.reduce((sum, b) => sum + b.sent, 0);
  const received = bodies.reduce((sum, b) => sum + b.recv, 0);
  const withdrawals = bodies.reduce((sum, b) => sum + b.events.filter((e) => e.dir === "s" && e.wd && !e.via).length, 0);
  const resumed = bodies.reduce((sum, b) => sum + b.events.filter((e) => e.dir === "s" && e.rs && !e.via).length, 0);
  show(`<h3 id="sheet-title">Correspondence counts &amp; source dates</h3>
    <p><strong>Institution tallies:</strong> ${countFormat.format(sent)} sent and ${countFormat.format(received)} received. These are not unique mailbox totals.</p>
    <p id="indexed-counts" role="status">Checking indexed email counts…</p>
    <p>${withdrawals} withdrawal and ${resumed} resumption entries, counted within institutions.</p>
    <p><strong>Catalogue source update:</strong> ${esc(utcStamp(db.source.updated))}.</p>
    <p>${esc($("#fresh").textContent)}.</p>
    <p>A new build does not mean newer correspondence is included. This public snapshot is not a live inbox. Check the source thread before treating an option as overdue.</p>
    <p id="snapshot-source" hidden><a class="snapshot-source" href="agent-index.json">Open the public agent index (JSON)</a></p>`);
  const line = $("#indexed-counts"), sourceLink = $("#snapshot-source");
  indexedCounts(sent, received).then((totals) => {
    line.textContent = `Indexed emails: ${countFormat.format(totals.sentEmails)} sent and ${countFormat.format(totals.receivedEmails)} received. A separate count from the institution tallies.`;
    sourceLink.hidden = false;
  }).catch(() => {
    line.textContent = "Indexed email counts unavailable for this snapshot.";
  });
}

function openStatus(status, count) {
  const matches = bodies.flatMap((b, i) => {
    const options = db.ramps.filter((_, r) => b.st[r] === status);
    return options.length ? [{ b, i, options }] : [];
  });
  matches.sort((a, b) => b.options.length - a.options.length || a.b.name.localeCompare(b.b.name));
  show(`<h3 id="sheet-title">${statusInfo(status).label}</h3>
    <p>${count} escalation options across ${matches.length} institutions. Each option can include more than one request or email. Check the full thread before acting.</p>
    <p>${esc(statusInfo(status).long)}.</p>
    ${matches.length ? `<ul class="status-list">${matches.map(({ b, i, options }) => `<li><button type="button" data-institution="${i}">${esc(b.name)} <b>${options.length}</b></button><span>${options.map(({ label }) => esc(label)).join(" · ")}</span></li>`).join("")}</ul>` : "<p>No options have this status in this snapshot.</p>"}`);
  $("#sheet-body").querySelectorAll("[data-institution]").forEach((button) => {
    button.addEventListener("click", () => {
      hide(); choose(Number(button.dataset.institution), true); $("#inst").focus({ preventScroll: true });
    });
  });
}

/* ---------------------------------------------------------------------------------------------------------- wheel */
const R_BULL = 44, R_OUT = 172, R_NUM = 180, R_GRP = 190;
function arc(r0, r1, a0, a1) {
  const p = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)}A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)}Z`;
}
function renderWheel() {
  const svg = $("#wheel");
  svg.querySelectorAll(":scope > :not(title)").forEach((n) => n.remove());
  const defs = el("defs", {}, svg);
  const pat = el("pattern", { id: "hatch", width: 4, height: 4, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  el("rect", { width: 4, height: 4, fill: "#24282f" }, pat);
  el("line", { x1: 0, y1: 0, x2: 0, y2: 4, stroke: "#3c424d", "stroke-width": 1.6 }, pat);

  const n = bodies.length, step = (2 * Math.PI) / n, start = -Math.PI / 2;
  const rings = db.ramps.length, rw = (R_OUT - R_BULL) / rings;
  el("circle", { r: R_GRP + 8, fill: "#101318" }, svg);

  // group bands
  let g0 = 0;
  for (let i = 1; i <= n; i++) {
    if (i < n && bodies[i].group === bodies[g0].group) continue;
    const a0 = start + g0 * step, a1 = start + i * step;
    const k = db.groups.indexOf(bodies[g0].group);
    el("path", { d: arc(R_NUM + 5, R_GRP + 6, a0, a1), fill: k % 2 ? "#2a2618" : "#1f2430" }, svg);
    if (a1 - a0 > 0.42) {
      const id = `g${g0}`, mid = (a0 + a1) / 2, flip = Math.sin(mid) > 0.15;
      const rr = R_GRP + 0.5;
      const [s, e] = flip ? [a1, a0] : [a0, a1];
      el("path", { id, d: `M${rr * Math.cos(s)} ${rr * Math.sin(s)}A${rr} ${rr} 0 0 ${flip ? 0 : 1} ${rr * Math.cos(e)} ${rr * Math.sin(e)}`, fill: "none" }, defs);
      const t = el("text", { class: "grp", dy: flip ? 4 : 0 }, svg);
      const tp = el("textPath", { href: `#${id}`, startOffset: "50%", "text-anchor": "middle" }, t);
      tp.textContent = bodies[g0].group.toUpperCase();
    }
    g0 = i;
  }

  const callouts = [], badges = [];
  bodies.forEach((b, i) => {
    const a0 = start + i * step, a1 = a0 + step;
    const g = el("g", { class: "slice" + (i === sel ? " sel" : ""), tabindex: 0, role: "button", "aria-label": `${b.n}. ${b.name}: ${summary(b)}` }, svg);
    b.st.forEach((s, k) => {
      const r1 = R_OUT - k * rw, r0 = r1 - rw;
      const p = el("path", { class: "cell", d: arc(r0, r1, a0, a1), fill: statusInfo(s).fill }, g);
      p.addEventListener("click", (ev) => { ev.stopPropagation(); choose(i, false, { institution: i, ramp: k }); openCell(b, k); });
      const rt = ratingFor(b, k);
      if (rt) {
        // Cooperation stays visible at a glance. Chips are drawn on their own layer after every slice, so a
        // neighbouring slice can never paint over one.
        const amB = (a0 + a1) / 2, rmB = Math.min((r0 + r1) / 2, R_OUT - 13); // keep clear of the slice numbers
        badges.push({ rt, x: rmB * Math.cos(amB), y: rmB * Math.sin(amB),
          open: () => { choose(i, false, { institution: i, ramp: k }); openCell(b, k); } });
      }
      if (rt && selectedCell?.institution === i && selectedCell?.ramp === k) {
        const [fill] = RT_SCORES[rt.score];
        el("path", { class: "rated-inset", d: arc(r0 + 1.5, r1 - 1.5, a0 + .009, a1 - .009), fill, "pointer-events": "none" }, g);
        const angle = (a0 + a1) / 2, radius = (r0 + r1) / 2;
        callouts.push({ rt, short: rt.calloutName || b.short || b.name, institutionNumber: b.n,
          x: radius * Math.cos(angle), y: radius * Math.sin(angle), open: () => openCell(b, k) });
      }
      const marks = cellMarkers(b, k);
      if (marks.length) {
        const am2 = (a0 + a1) / 2, rm = (r0 + r1) / 2;
        const cx = rm * Math.cos(am2), cy = rm * Math.sin(am2);
        const tx = -Math.sin(am2), ty = Math.cos(am2);
        const step = 10, start = -((marks.length - 1) * step) / 2;
        marks.forEach((m, mi) => {
          const off = start + mi * step;
          const mg = el("g", { class: "cellmark", "data-marker": m.i, transform: `translate(${(cx + tx * off).toFixed(2)},${(cy + ty * off).toFixed(2)}) scale(0.62)` }, g);
          mg.innerHTML = MK_ICONS[m.i];
          if (m.i === "reviewDecision") {
            mg.setAttribute("tabindex", "0");
            mg.setAttribute("role", "button");
            mg.setAttribute("aria-label", m.ariaLabel || "HMCTS internal review 260226049: verified decision, unrated");
            mg.addEventListener("keydown", (ev) => {
              if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); choose(i, false, { institution: i, ramp: k }); openCell(b, k); }
            });
          }
          mg.addEventListener("click", (ev) => { ev.stopPropagation(); choose(i, false, { institution: i, ramp: k }); openCell(b, k); });
        });
      }

    });
    const am = (a0 + a1) / 2;
    const t = el("text", { class: "num", x: (R_NUM * Math.cos(am)).toFixed(2), y: (R_NUM * Math.sin(am)).toFixed(2) }, g);
    t.textContent = b.n;
    g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); choose(i, true); } });
  });

  // ring guides + bull
  for (let k = 0; k <= rings; k++) el("circle", { r: R_OUT - k * rw, fill: "none", stroke: "#0f1115", "stroke-width": 0.8 }, svg);
  el("circle", { r: R_BULL, fill: "#14171d", stroke: "#c9a24a", "stroke-width": 1.2 }, svg);
  if (sel >= 0 && bodies[sel]) {
    const b = bodies[sel];
    const t1 = el("text", { class: "bull-t", y: -12 }, svg); t1.textContent = `${b.n}`;
    const t2 = el("text", { class: "bull-s", y: 1 }, svg); t2.textContent = (b.short || b.name).slice(0, 18);
    const st = b.st.filter((s) => s !== "na" && s !== "open").length;
    const t3 = el("text", { class: "bull-s", y: 12 }, svg); t3.textContent = `${st} of ${b.st.filter((s) => s !== "na").length} options used`;
  }
  const rows = Math.ceil(callouts.length / 2);
  const top = rows ? -253 - (rows - 1) * 49 : -200;
  svg.setAttribute("viewBox", `-200 ${top} 400 ${200 - top}`);
  if (badges.length) {
    const layer = el("g", { class: "rate-badges" }, svg);
    for (const bd of badges) {
      const [fillB] = RT_SCORES[bd.rt.score];
      const badge = el("g", { class: "rate-badge", "data-score": bd.rt.score,
        transform: `translate(${bd.x.toFixed(2)},${bd.y.toFixed(2)})`, tabindex: 0, role: "button",
        "aria-label": `${bd.rt.body}, ${bd.rt.scope}: ${bd.rt.label}, ${bd.rt.score} of 9` }, layer);
      el("circle", { r: 12.4, fill: "#0b0e13", "pointer-events": "none" }, badge);
      el("circle", { r: 11.2, fill: fillB, stroke: "#fff", "stroke-width": 1.6, "pointer-events": "none" }, badge);
      el("text", { x: 0, y: 0.4, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 12.6,
        "font-weight": 800, "pointer-events": "none", style: scoreInk(bd.rt.score) }, badge).textContent = bd.rt.score;
      el("title", {}, badge).textContent = `Cooperation ${bd.rt.score} of 9: ${bd.rt.label} (${bd.rt.scope})`;
      badge.addEventListener("click", (ev) => { ev.stopPropagation(); bd.open(); });
      badge.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); bd.open(); } });
    }
  }
  callouts.forEach((entry, i) => {
    const rowStart = i - i % 2;
    const paired = rowStart + 1 < callouts.length;
    const dx = paired ? (i % 2 ? 94 : -94) : 0;
    const dy = (Math.floor(i / 2) - rows + 1) * 49;
    // A single nearby target gets a leader; multiple callouts use slice numbers instead.
    const leader = callouts.length === 1 && entry.y < -120 && Math.abs(entry.x) < 90;
    addRatingCallout(svg, entry, dx, dy, leader, callouts.length > 1);
  });
  const t4 = el("text", { class: "bull-s", y: 22 }, svg); t4.textContent = b.st.includes("overdue") ? "est. overdue" : b.st.includes("waiting") ? "waiting (snapshot)" : "";
}
const MK_ICONS = {
  reviewDecision: '<path d="M-4.5,-6.5 H1 L4.5,-3 V6.5 H-4.5 Z M1,-6.5 V-3 H4.5" fill="#8a63d2" stroke="#fff" stroke-width=".8"/><path d="M-2.4,1.5 H2.4 M-2.4,3.5 H2.4" fill="none" stroke="#fff" stroke-width="1.1"/>',
  zz: '<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="#1f2937" stroke="none">Zz</text>',
  pound: '<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="700" fill="#1f2937" stroke="none">\u00A3</text>',
  shield: '<path d="M0,-6.5 L5.5,-4.6 L5.5,0.2 C5.5,3.6 3.2,5.8 0,6.8 C-3.2,5.8 -5.5,3.6 -5.5,0.2 L-5.5,-4.6 Z" fill="#3b6fe0" stroke="#fff" stroke-width="1.1"/>',
  gift: '<rect x="-6" y="-3.4" width="12" height="9" rx="1" fill="#d64545" stroke="#fff" stroke-width="0.8"/><rect x="-7" y="-6.4" width="14" height="3" rx="1" fill="#d64545" stroke="#fff" stroke-width="0.8"/><rect x="-1.1" y="-6.4" width="2.2" height="12" fill="#ffd166"/>',
  lock: '<path d="M-3.2,-1.6 v-2 a3.2,3.2 0 0 1 6.4,0 v2" fill="none" stroke="#7a5200" stroke-width="1.7"/><rect x="-5.2" y="-1.6" width="10.4" height="8" rx="1.4" fill="#f5b301" stroke="#7a5200" stroke-width="0.8"/>',
  fire: '<path d="M0,-6.8 C2.6,-3.4 5.2,-1.4 5.2,2 A5.2,5.2 0 0 1 -5.2,2 C-5.2,-0.8 -2,-2.4 0,-6.8 Z" fill="#f26d21" stroke="#fff" stroke-width="0.9"/><path d="M0,-1.6 C1.4,0 2.6,0.9 2.6,2.6 A2.6,2.6 0 0 1 -2.6,2.6 C-2.6,1.2 -1,0.6 0,-1.6 Z" fill="#ffc233"/>'
};
/* ------------------------------------------------------------------ staged cooperation ratings (PRIVATE STAGING) */
const RT_ICONS = {
  disclosed: '<path d="M-4.5,-6.5 H1 L4.5,-3 V6.5 H-4.5 Z" fill="#5da95c" stroke="#fff" stroke-width="0.7"/><path d="M1,-6.5 V-3 H4.5" fill="none" stroke="#fff" stroke-width="0.7"/><path d="M-2.4,1.4 L-0.6,3 L2.6,-0.8" fill="none" stroke="#fff" stroke-width="1.2"/>',
  partial: '<path d="M-4.5,-6.5 H1 L4.5,-3 V6.5 H-4.5 Z" fill="#8fbc4a" stroke="#fff" stroke-width="0.7"/><path d="M1,-6.5 V-3 H4.5" fill="none" stroke="#fff" stroke-width="0.7"/><path d="M-4.5,0.6 H4.5 V6.5 H-4.5 Z" fill="#f2f4f7" stroke="none"/>',
  lock: '<path d="M-3.2,-1.6 v-2 a3.2,3.2 0 0 1 6.4,0 v2" fill="none" stroke="#7a5200" stroke-width="1.7"/><rect x="-5.2" y="-1.6" width="10.4" height="8" rx="1.4" fill="#f5b301" stroke="#7a5200" stroke-width="0.8"/>',
  decision: '<rect x="-5.4" y="-6.2" width="7.4" height="4.2" rx="1" transform="rotate(35 -1.7 -4.1)" fill="#8a63d2"/><rect x="-0.9" y="-2.4" width="1.9" height="8.6" rx="0.9" transform="rotate(35 0 1.9)" fill="#8a63d2"/><rect x="-4.2" y="5.4" width="9.4" height="1.7" rx="0.85" fill="#8a63d2"/>',
  redirect: '<path d="M-5.4,5.4 V-0.6 a3.2,3.2 0 0 1 3.2,-3.2 H4.6 M1.6,-6 L5,-3.4 L1.6,-0.9" fill="none" stroke="#4d8fd1" stroke-width="1.9"/>',
  fee: '<circle r="6.1" fill="#f5b301" stroke="#7a5200" stroke-width="0.9"/><text x="0" y="0.6" text-anchor="middle" dominant-baseline="central" font-size="8.6" font-weight="700" fill="#7a5200">£</text>',
  reply: '<rect x="-6" y="-4.2" width="12" height="8.6" rx="1" fill="#d7e5ff" stroke="#1b2a4a" stroke-width="0.9"/><path d="M-6,-4.2 L0,0.9 L6,-4.2" fill="none" stroke="#1b2a4a" stroke-width="0.9"/>',
  refused: '<circle r="5.6" fill="none" stroke="#c0363b" stroke-width="2.1"/><line x1="-3.9" y1="3.9" x2="3.9" y2="-3.9" stroke="#c0363b" stroke-width="2.1"/>',
  openq: '<path d="M-3.6,-6 H3.6 L1.3,0 L3.6,6 H-3.6 L-1.3,0 Z" fill="none" stroke="#c27d10" stroke-width="1.7"/>',
  unknown: '<circle r="6.1" fill="#e9ebef"/><text x="0" y="0.7" text-anchor="middle" dominant-baseline="central" font-size="8.6" font-weight="700" fill="#5b6472">?</text>'
};
const RT_SCORES = { 1: ["#e28080", "#000", "#000"], 2: ["#e05a56", "#000", "#fff"], 3: ["#d15736", "#000", "#fff"], 4: ["#e26c1f", "#000", "#fff"], 5: ["#ef9715", "#000", "#000"], 6: ["#e5ca40", "#000", "#000"], 7: ["#88b543", "#000", "#000"], 8: ["#57a356", "#000", "#fff"], 9: ["#317035", "#fff", "#fff"] };
const scoreInk = (n) => `--score-ink:${RT_SCORES[n][1]};--score-ink-inv:${RT_SCORES[n][2]}`;
/* Staged verified ratings. A thread appears here only after its outcome is individually verified
   against the source correspondence, with exact board placement (body, ramp, case group, UTC timestamp, direction and reference). */
const RATINGS = [
  {
    body: "Vale of Glamorgan Council", ramp: "request", ref: "00211027", shortRef: "FOI 00211027", calloutName: "Vale", boardGroup: "gt-19f6102d609a33a6", receivedAt: "2026-09-14T15:07:52Z",
    icon: "partial", score: 7, label: "Partly disclosed", scope: "FOI 00211027 · this thread only",
    why: "Verified outcome: the Council\u2019s reply of 14 September 2026 (15:07 UTC) in FOI 00211027 supplied the requested 11 June 1965 Llandough school-site conveyance. The original request asked for several records, so this is partial disclosure. The later inventory request under the same reference is separate and stays unrated.",
    elapsed: "63 days from the original send (13 July 2026, 03:49 UTC) to the substantive reply (14 September 2026, 15:07 UTC). Timing is shown for context and does not change the provisional score.",
    coverage: "This is a request score, not an institution-wide rating.",
    href: "https://bucklerfamily.estate/research/evidence/ev-0042-llandough-school-conveyance-1965/", hlabel: "Public deed evidence (EV-0042)"
  }, {
    body: "National Police Chiefs' Council", ramp: "request", ref: "3204/2026", shortRef: "FOI 3204/2026", calloutName: "NPCC",
    boardGroup: "case-npcc-foi-3204-2026", receivedDay: "2026-10-09", sourceKey: "wdtk:incoming-3588013",
    icon: "partial", score: 7, label: "Partly disclosed", scope: "FOI 3204/2026 · this request only",
    why: "NPCC supplied search terms, sources searched and areas consulted for the earlier FOI. It said it did not hold the other requested categories and supplied a retrieval request outside FOI. This rates the separate search-methodology request, not the underlying historic records request or the subsequent review. NPCC later confirmed that the letter’s 3065/2026 header was a reference error.",
    elapsed: "8 calendar days from the request on 1 October 2026 to the response on 9 October 2026. Only dates are verified; timing does not change the provisional score.",
    coverage: "This is a request score, not an institution-wide rating.",
    hlabel: "Public NPCC response (PDF)"
  }
];
function ratingFor(b, k) {
  const rt = RATINGS.find((r) => r.body === b.name && r.ramp === db.ramps[k].key);
  if (!rt) return;
  const exact = b.events.filter((e) => e.ramp === rt.ramp && e.thread === rt.boardGroup && e.dir === "r" && e.refs?.includes(rt.ref)
    && (rt.receivedAt ? e.t === rt.receivedAt : e.d === rt.receivedDay && e.t === rt.receivedDay && e.precision === "day"
      && e.id === "EV-WDTK-3588013" && e.sourceKey === rt.sourceKey && publicEvidenceLink(e)));
  if (exact.length === 1) return { ...rt, href: rt.href || publicEvidenceLink(exact[0]) };
}
const PUBLIC_SOURCE = new Map([
  ["wdtk:incoming-3588013", {id:"EV-WDTK-3588013", href:"https://www.whatdotheyknow.com/request/bp_vs_buckler_1987_1988/response/3588013/attach/5/3204%202026%20NPCC%20Response%20Letter%20Searches%20captured.pdf", label:"Public NPCC response (PDF)"}],
  ["wdtk:incoming-3357720", {id:"EV-WDTK-3357720", href:"https://www.whatdotheyknow.com/request/freedom_of_information_request_a_2133/response/3357720/attach/4/Buckler%20260226049%20FOI%20IR%20response.pdf", label:"Public HMCTS review decision (PDF)"}],
  ["wdtk:incoming-3588665", {id:"EV-WDTK-3588665", href:"https://www.whatdotheyknow.com/request/1988_dispossession_of_great_hous/response/3588665/attach/3/20261010%20FOI2026%2009190%20Buckler%20Farm%20Dispossession%20Rev.pdf", label:"Public MoD review decision (PDF)"}],
]);
function publicEvidenceLink(e) {
  if (e.sourceKind !== "public-evidence") return "";
  const approved = PUBLIC_SOURCE.get(e.sourceKey);
  return approved && approved.id === e.id && approved.href === e.publicProof ? approved.href : "";
}
function hmctsReviewMarker(b, key) {
  if (b.name !== "Ministry of Justice / HMCTS" || key !== "review") return;
  const exact = b.events.filter(e => e.id === "EV-WDTK-3357720" && e.dir === "r" && e.ramp === key
    && e.thread === "case-moj-hmcts-foi-260201005-ir-260226049" && e.sourceKey === "wdtk:incoming-3357720"
    && e.precision === "day" && e.d === "2026-03-26" && e.t === e.d && e.refs?.includes("260201005")
    && e.refs?.includes("260226049") && publicEvidenceLink(e));
  if (exact.length !== 1) return;
  return { i:"reviewDecision", why:"Not held by MoJ for FOIA purposes; review decision. HMCTS upheld the original decision after enquiries with Cardiff County Court and provided retention and archive guidance. It did not determine whether Cardiff County Court actually holds the requested records. Review received 26 February and decided 26 March 2026 (28 calendar days; dates only). The requester objected on 11 April. No cooperation score.", href:publicEvidenceLink(exact[0]), hlabel:PUBLIC_SOURCE.get(exact[0].sourceKey).label };
}
function modReviewMarker(b, key) {
  if (b.name !== "Ministry of Defence" || key !== "review") return;
  const exact = b.events.filter(e => e.id === "EV-WDTK-3588665" && e.dir === "r" && e.ramp === key
    && e.thread === "case-mod-foi-09019-ir-09190" && e.sourceKey === "wdtk:incoming-3588665"
    && e.precision === "day" && e.d === "2026-10-10" && e.t === e.d && e.refs?.length === 2
    && e.refs[0] === "FOI2026/09019" && e.refs[1] === "FOI2026/09190" && publicEvidenceLink(e));
  if (exact.length !== 1) return;
  return { i:"reviewDecision", ariaLabel:"MoD internal review FOI2026/09190: verified decision, unrated",
    why:"Internal review decision, 10 October 2026. Original request: FOI2026/09019. Review decision reference: FOI2026/09190. MoD reported no information held within scope, except that it neither confirmed nor denied holding Special Forces information under section 23(5). Personal-information elements were routed separately as a subject access request. No cooperation score.",
    href:publicEvidenceLink(exact[0]), hlabel:PUBLIC_SOURCE.get(exact[0].sourceKey).label };
}
function verifiedReviewMarker(b, key) {
  return hmctsReviewMarker(b, key) || modReviewMarker(b, key);
}
function addRatingCallout(svg, {rt, short, institutionNumber, x, y, open}, dx, dy, leader, showNumber) {
  const [fill] = RT_SCORES[rt.score];
  const chip = el("g", { class: "rate-callout", transform: `translate(${dx} ${dy})`, role: "button", tabindex: 0, "aria-label": `${rt.body}, ${rt.scope}: ${rt.label}, ${rt.score} of 9` }, svg);
  if (leader) el("path", { d: `M0,-207 L${x},${y-6}`, fill: "none", stroke: fill, "stroke-width": 1.6, "pointer-events": "none" }, chip);
  el("rect", { class: "rate-callout-bg", x: -88, y: -248, width: 176, height: 42, rx: 8, fill: "#191e28", stroke: fill }, chip);
  // The numeric score chip is the sole rating colour and matches the scale key exactly.
  el("rect", { x: -62, y: -236, width: 21, height: 18, rx: 5, fill }, chip);
  el("text", { x: -51.5, y: -222, "text-anchor": "middle", "font-size": 13, "font-weight": 800, class: "rk-digit", style: scoreInk(rt.score) }, chip).textContent = rt.score;
  el("text", { x: -34, y: -230, "font-size": 13, "font-weight": 700, fill: "#fff" }, chip).textContent = rt.label;
  const ref = rt.shortRef || rt.ref;
  const prefix = showNumber ? `#${institutionNumber}` : short;
  const label = el("text", { x: -34, y: -216, "font-size": 10, fill: "#bec7d5" }, chip);
  label.textContent = `${prefix} · ${ref}`;
  // The wheel can be hidden by Roadmap during boot; don't rely on SVG text metrics.
  if (label.textContent.length > 19) label.textContent = showNumber ? `#${institutionNumber} ${ref}` : ref;
  if (label.textContent.length > 19) { label.setAttribute("textLength", 110); label.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
  chip.addEventListener("click", open);
  chip.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
}
function ratingChip(g, rt) {
  const [fill] = RT_SCORES[rt.score];
  el("circle", { r: 6.4, fill, stroke: "#fff", "stroke-width": 1 }, g);
  const t = el("text", { x: 0, y: 0.6, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 8.6, "font-weight": 800, class: "rk-digit", style: scoreInk(rt.score) }, g);
  t.textContent = rt.score;
  el("title", {}, g).textContent = `Cooperation ${rt.score} of 9: ${rt.label} (verified outcome, ${rt.scope})`;
}
function ratingHtml(b, i) {
  const rt = ratingFor(b, i);
  if (!rt) return "";
  const [fill] = RT_SCORES[rt.score];
  return `<div class="rate-detail">
    <p class="k">Verified cooperation rating</p>
    <p class="rate-line"><svg viewBox="-8 -8 16 16" width="22" height="22" aria-hidden="true">${RT_ICONS[rt.icon]}</svg><span class="rk-sc rk-digit" style="background:${fill};${scoreInk(rt.score)}">${rt.score}</span><b>${esc(rt.label)}</b><span class="rk-scope">${esc(rt.scope)}</span></p>
    <p>${esc(rt.why)} <a href="${rt.href}">${esc(rt.hlabel)}</a></p>
    <p class="k">Observed timing</p><p>${esc(rt.elapsed)}</p>
    <p class="k">Coverage</p><p>${esc(rt.coverage)}</p></div>`;
}
function renderRatingsKey() {
  const host = $("#ratekey");
  const count = bodies.reduce((n, b) => n + db.ramps.filter((_, k) => ratingFor(b, k)).length, 0);
  if (!host) return;
  const cats = [["partial", "Partly disclosed"], ["openq", "Open"], ["unknown", "Not yet verified"]];
  const reviewAvailable = bodies.some(b => verifiedReviewMarker(b, "review"));
  host.innerHTML = `
    <ul class="rk-cats">${cats.map(([k, label]) => `<li><svg viewBox="-8 -8 16 16" width="18" height="18" aria-hidden="true">${RT_ICONS[k]}</svg>${label}</li>`).join("")}${reviewAvailable ? `<li><svg viewBox="-8 -8 16 16" width="18" height="18" aria-hidden="true">${MK_ICONS.reviewDecision}</svg>Review decision (unrated)</li>` : ""}</ul>
    <div class="rk-scale">${Object.entries(RT_SCORES).map(([n, [c]]) => `<span class="rk-sc rk-digit" style="background:${c};${scoreInk(n)}">${n}</span>`).join("")}<span class="rk-sc rk-none">—</span><span class="rk-lab">poor → strong cooperation · grey dash = not yet rated</span></div>
    <p class="rk-note rk-coverage">${count} verified ${count === 1 ? "request" : "requests"} scored - cell colours show request status; unverified and open requests have no score. Method and timing in the request\u2019s details.</p>`;
}

function cellMarkers(b, k) {
  const key = db.ramps[k].key, evs = b.events || [], out = [];
  const reviewed = verifiedReviewMarker(b, key);
  if (reviewed) out.push(reviewed);
  const onRamp = (re) => evs.filter((e) => e.ramp === key && re.test(e.s || ""));
  if (b.st[k] === "waiting") out.push({ i: "zz", why: "Inactivity: the last indexed message on this option was sent with no substantive reply recorded after it (snapshot status)." });
  const isVale = b.name === "Vale of Glamorgan Council", isCadw = b.name === "Welsh Government / Cadw";
  const isHeneb = b.name.indexOf("Heneb") === 0, isGA = b.name === "Glamorgan Archives";
  if (isVale && key === "request" && onRamp(/00211027/).some((e) => e.dir === "r" && (e.d || "").startsWith("2026-09-14")))
    out.push({ i: "gift", why: "Disclosure received: in FOI 00211027 the Council\u2019s reply of 14 September 2026 supplied the requested 11 June 1965 Llandough school-site conveyance (eight-page deed). This marks that act of disclosure only.", href: CAT + "/catalogue/?id=EV-0042", hlabel: "EV-0042 evidence page" });
  if (isVale && key === "preserve")
    out.push({ i: "lock", why: "The Council\u2019s FOI Unit publicly confirmed on 16 December 2026 that it is preserving information relating to earlier requests handled by that FOI team. The confirmation does not cover all council or planning holdings.", href: "https://www.whatdotheyknow.com/request/2020_01590_hyb#incoming-3672263", hlabel: "public post" });
  if (isCadw && key === "request")
    out.push({ i: "shield", why: "Cadw\u2019s stated position: it has applied its Managing Unacceptable Behaviour Policy and will file repeat correspondence about the 1988 listing decision without replying where no new substantive issue is raised. This is Cadw\u2019s account, not a finding by this site, and not a statutory refusal of every request.", href: "https://bucklerfamily.estate/forensic/cadw/", hlabel: "public account" });
  if (isHeneb && key === "request")
    out.push({ i: "fire", why: "A public newspaper facsimile (South Wales Echo, 18 March 1983) reports the 1983 GGAT Swansea warehouse fire and Roman Villa finds lost. It does not establish destruction of the requested Great House Farm records.", href: CAT + "/catalogue/?id=EV-0068", hlabel: "EV-0068 facsimile" });
  if (isGA && key === "request")
    out.push({ i: "pound", why: "Glamorgan Archives\u2019 response of 16 December 2026 (ref 2026-5458) requires payment for remote copies of DBDT/123/7; on-site consultation remains available. This marks the remote-copy lane only.", href: "https://glamarchives.gov.uk/the-shop/copying/", hlabel: "copying service page" });

  return out;
}
function summary(b) {
  const c = {};
  b.st.forEach((s) => (c[s] = (c[s] || 0) + 1));
  return Object.entries(c).map(([k, v]) => `${v} ${statusInfo(k).label.toLowerCase()}`).join(", ");
}

/* --------------------------------------------------------------------------------------------------------- ramps */
const RH = 57, TOP = 38, BOTTOM = 40, TILT = 9, GH = 7;

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let activeRoad = null, roadFrame = 0;
const clampRoad = (a, lo, hi) => Math.min(hi, Math.max(lo, a));
function quarterOf(d) { return +d.slice(0,4)*4 + Math.floor((+d.slice(5,7)-1)/3); }
function quarterLabel(q) { return `${Math.floor(q/4)}/Q${q%4+1}`; }
function renderRamps() {
  const sc = $('#ramps-scroll'), svg = $('#ramps');
  if (!bodies || !sc.clientWidth) return;
  if (sel < 0 || !bodies[sel]) {
    stopRoad(); activeRoad = null;
    svg.querySelectorAll(':scope > :not(title)').forEach(n => n.remove());
    svg.setAttribute('viewBox', '0 0 1 1');
    svg.style.width = '100%';
    sc.hidden = true;
    return;
  }
  if (document.body.dataset.view !== 'roadmap') return;
  sc.hidden = false;
  const b = bodies[sel], lanes=db.ramps.map((R,i)=>({R,i})).filter(({i})=>b.ramps[i]?.applicable), W = sc.clientWidth, N = lanes.length, H = TOP + (N - 1) * RH + BOTTOM;
  stopRoad(); activeRoad = null;
  svg.querySelectorAll(':scope > :not(title)').forEach(n => n.remove());
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.width = `${W}px`;
  const x0 = 9, x1 = W - 9, left = x0 + 11, right = x1 - 11;
  const Y = (i, x) => TOP + (N - 1 - i) * RH + (i % 2 ? 1 : -1) * TILT * ((x - x0) / (x1 - x0) - 0.5);
  const floor = (i, x) => Y(i, x) - GH / 2;
  const geom = {x0,x1,left,right,Y,floor,W,N};
  el('rect',{x:0,y:0,width:W,height:H,fill:'#101520'},svg);
  for(let lane=0;lane<N-1;lane++){
    const xd = lane%2 ? left : right;
    ladder(svg,xd,Y(lane+1,xd)+GH/2,Y(lane,xd)-GH/2,true);
  }
  const stacks=lanes.flatMap(({R,i},lane)=>phaseRamp(svg,b,R,i,lane,geom));
  const end = stacks.flatMap(st=>st.es.filter(e=>e.dir==='r').map(e=>({e,st})))
    .sort((a,z)=>String(z.e.t||z.e.d).localeCompare(String(a.e.t||a.e.d)))[0];
  const kx = (N-1)%2 ? x0+32 : x1-32, ky = floor(N-1,kx)-30;
  ape(svg,kx,ky);
  if(end){
    const halo=el('circle',{class:'road-last-mark',cx:end.st.x,cy:floor(end.st.r,end.st.x)-8,r:10,fill:'none'},svg);
    el('title',{},halo).textContent=`Latest ${end.e.sourceKind ? "public response" : "received email"}, ${fmt(end.e.d)}`;
  }
  const actors=el('g',{class:'road-actors','aria-hidden':'true','pointer-events':'none'},svg);
  const player=el('g',{class:'road-player'},actors);
  const feetA=climber(player,0,-18,false), feetB=climber(player,0,-18,true);
  feetB.setAttribute('display','none');
  const barrels=Array.from({length:end?2:0},()=>{
    const p=el('g',{class:'road-barrel'},actors);
    el('circle',{r:7,fill:'#d9954a',stroke:'#361b0d','stroke-width':1.3},p);
    el('path',{d:'M-5 -3H5 M-5 3H5 M-2 -5Q0 0 -2 5',fill:'none',stroke:'#542a16','stroke-width':1.25},p);
    return p;
  });
  activeRoad=planRoad({geom,stacks,end,player,feetA,feetB,barrels,kx,sc,svg});
  paintRoad(activeRoad,0);
  if(activeRoad.max)startRoad(activeRoad);
}

function planRoad(road) {
  const {geom:g,stacks,end}=road, point=(r,x,raise=0)=>({r,x,y:g.floor(r,x)-2-raise});
  const segments=[];
  let cursor=point(0,g.left);
  function go(to,kind) {
    if(Math.hypot(to.x-cursor.x,to.y-cursor.y)<.01)return;
    segments.push({a:cursor,b:to,kind,r:cursor.r});cursor=to;
  }
  if(end){
    const hi=Math.max(...stacks.filter(st=>st.received).map(st=>st.r));
    for(let r=0;r<=hi;r++){
      const turn=r%2?g.left:g.right;
      // For a highest-ramp finish, stop just past the final obstacle where all received stacks are in reach.
      const sign=Math.sign(turn-cursor.x)||1;
      const past=clampRoad(end.st.x+sign*14,g.x0+4,g.x1-4);
      const straight=r===hi && r===end.st.r && !stacks.some(st=>st.received && st.r===r && sign*(st.x-end.st.x)>0);
      go(point(r,straight?past:turn),'run');
      if(r<hi)go(point(r+1,turn),'ladder');
    }
    if(Math.abs(cursor.x-end.st.x)>16 || cursor.r!==end.st.r){
      for(let r=cursor.r;r>end.st.r;r--){
        const back=(r-1)%2?g.left:g.right;
        go(point(r,back),'run');go(point(r-1,back),'ladder');
      }
      const direction=Math.sign(end.st.x-cursor.x)||1;
      go(point(end.st.r,clampRoad(end.st.x+direction*14,g.x0+4,g.x1-4)),'run');
    }
  }
  const steps=segments.reduce((n,p)=>n+Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y)*(p.kind==='ladder'?1.6:1),0);
  const duration=Math.min(22500,Math.max(5200,steps*18));
  function timeSegments(path,total,start=0){
    const weights=path.map(p=>Math.max(1,Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y)*(p.kind==='ladder'?1.6:p.kind==='drop'?.33:1)));
    const sum=weights.reduce((a,b)=>a+b,0);let t=start;
    return path.map((p,i)=>{const t0=t;t+=sum? total*weights[i]/sum:0;return {...p,t0,t1:t};});
  }
  const player=timeSegments(segments,duration);
  const barrelPath=[];
  const throwDir=(g.N-1)%2?1:-1, sx=road.kx+throwDir*30, ty=g.floor(g.N-1,sx)-8;
  barrelPath.push({a:{r:g.N-1,x:road.kx+throwDir*11,y:ty-14},b:{r:g.N-1,x:sx,y:g.floor(g.N-1,sx)-7},kind:'throw',r:g.N-1});
  for(let r=g.N-1;r>=0;r--){
    const downhill=r%2?g.x1:g.x0, uphill=r%2?g.x0:g.x1;
    const start=r===g.N-1?sx:uphill;
    barrelPath.push({a:{r,x:start,y:g.floor(r,start)-7},b:{r,x:downhill,y:g.floor(r,downhill)-7},kind:'roll',r});
    barrelPath.push({a:{r,x:downhill,y:g.floor(r,downhill)-7},b:{r:r-1,x:downhill,y:r?g.floor(r-1,downhill)-7:g.floor(r,downhill)+40},kind:'drop',r});
  }
  // For short player routes, bring the first barrel down while the player is still on its route.
  const rollDuration=Math.min(15200,Math.max(4100, duration*.74));
  const shots=road.barrels.map((_,i)=>timeSegments(barrelPath,rollDuration,i*900));
  const jumps=[];
  for(const p of player.filter(s=>s.kind==='run')){
    const speed=(p.b.x-p.a.x)/(p.t1-p.t0);
    if(!speed)continue;
    for(const s of stacks.filter(s=>s.received && s.r===p.r)){
      const progress=(s.x-p.a.x)/(p.b.x-p.a.x);
      if(progress<0||progress>1)continue;
      jumps.push({t:p.t0+progress*(p.t1-p.t0),window:Math.max(165,16/Math.abs(speed)),h:22,kind:'email',st:s});
    }
    for(const path of shots)for(const q of path.filter(s=>s.kind==='roll' && s.r===p.r)){
      const bs=(q.b.x-q.a.x)/(q.t1-q.t0), denom=speed-bs;
      if(Math.abs(denom)<1e-8)continue;
      const t=(q.a.x-p.a.x+p.t0*speed-q.t0*bs)/denom;
      if(t>=Math.max(p.t0,q.t0)&&t<=Math.min(p.t1,q.t1))jumps.push({t,window:Math.max(225,27/Math.abs(denom)),h:25,kind:'barrel'});
    }
  }
  return {...road,path:player,shots,jumps,time:0,playing:false,max:end?Math.max(duration,rollDuration+900):0,cursor:point(0,g.left),finish:cursor};
}
function roadPoint(path,t,fallback) {
  if(!path.length)return {...fallback,kind:'still',q:0};
  if(t<path[0].t0)return {...path[0].a,kind:'waiting',q:0};
  const s=path.find(x=>t<=x.t1);
  if(!s)return {...path.at(-1).b,kind:'finished',q:1};
  const u=clampRoad((t-s.t0)/(s.t1-s.t0),0,1);
  const q=s.kind==='drop'?u*u:u;
  return {r:s.r,x:s.a.x+(s.b.x-s.a.x)*q,y:s.a.y+(s.b.y-s.a.y)*q-(s.kind==='throw'?16*Math.sin(u*Math.PI):0),kind:s.kind,q};
}
function paintRoad(r,t) {
  const p=roadPoint(r.path,t,r.cursor);
  let h=0,over='';
  if(p.kind==='run')for(const j of r.jumps){
    const d=Math.abs(t-j.t)/j.window;
    if(d<1){const a=j.h*Math.cos(d*Math.PI/2);if(a>h){h=a;over=j.kind;}}
  }
  const done=t>=r.max&&!!r.end;
  if(r.end)h*=clampRoad((r.max-t)/140,0,1);
  if(done)over='';
  r.player.setAttribute('transform',`translate(${p.x.toFixed(2)} ${(p.y-h).toFixed(2)})`);
  const stride=!done && (p.kind==='run'||p.kind==='ladder') && t>0 && Math.floor(t/125)%2===1;
  r.feetA.setAttribute('display',stride?'none':'inline');r.feetB.setAttribute('display',stride?'inline':'none');
  r.player.dataset.ramp=p.r; r.player.dataset.jump=over;
  r.player.dataset.y=p.y.toFixed(2); r.player.dataset.phase=done?'finished':p.kind;
  r.shots.forEach((path,i)=>{
    const b=roadPoint(path,t,r.cursor), sprite=r.barrels[i];
    sprite.setAttribute('visibility',b.kind==='waiting'||b.kind==='finished'||t===0?'hidden':'visible');
    sprite.setAttribute('transform',`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${(t-path[0].t0)*.16})`);
    sprite.dataset.ramp=b.r;sprite.dataset.phase=b.kind;
  });

}
function startRoad(r) {
  if(motionPreference.matches){r.time=r.max;paintRoad(r,r.max);return;}
  r.playing=true;let before=null;
  const tick=stamp=>{
    if(!r.playing||r!==activeRoad)return;
    if(before!==null)r.time=Math.min(r.max,r.time+stamp-before);
    before=stamp;paintRoad(r,r.time);
    if(r.time<r.max)roadFrame=requestAnimationFrame(tick);
    else r.hold=setTimeout(()=>{ // hold on the latest received email, then loop
      if(!r.playing||r!==activeRoad)return;
      r.time=0;paintRoad(r,0);before=null;
      roadFrame=requestAnimationFrame(tick);
    },1600);
  };
  roadFrame=requestAnimationFrame(tick);
}
function stopRoad() {
  cancelAnimationFrame(roadFrame);roadFrame=0;
  if(activeRoad){activeRoad.playing=false;clearTimeout(activeRoad.hold);}
}
motionPreference.addEventListener('change',()=>{
  stopRoad();
  if(activeRoad){
    if(motionPreference.matches){activeRoad.time=activeRoad.max;paintRoad(activeRoad,activeRoad.max);}
    else startRoad(activeRoad);
  }
});
if(window.ResizeObserver) {
  let roadW=0;
  new ResizeObserver(()=>{
    const sc=$('#ramps-scroll');if(!sc)return;const c=sc.clientWidth;
    if(c&&c!==roadW){roadW=c;if(activeRoad&&activeRoad.sc.clientWidth!==activeRoad.geom.W)renderRamps();}
  }).observe($('#ramps-scroll'));
}

function phaseRamp(svg,b,R,i,lane,{x0,x1,Y,W}) {
  const label=R.short||R.label;
  const g=el('g',{class:'ramp','data-phase':R.key,role:'group','aria-label':R.label},svg);
  const ya=Y(lane,x0), yb=Y(lane,x1), status=b.st[i];
  const colors={overdue:'#c0363b',waiting:'#c27d10',replied:'#75649f',withdrawn:'#8e9199',open:'#757066',na:'#49516a'};
  const pts=`${x0},${ya-GH/2} ${x1},${yb-GH/2} ${x1},${yb+GH/2} ${x0},${ya+GH/2}`;
  el('polygon',{points:pts,fill:colors[status],stroke:'#090d14','stroke-width':.65},g);
  const n=Math.round((x1-x0)/10);let d='';
  for(let k=0;k<n;k++){
    const a=x0+k*(x1-x0)/n,z=x0+(k+1)*(x1-x0)/n, side=k%2?1:-1;
    d+=`M${a} ${Y(lane,a)+side*2.4}L${z} ${Y(lane,z)-side*2.4}`;
  }
  el('path',{d,stroke:'#272020','stroke-width':.85,opacity:.65,fill:'none'},g);
  const phaseY=Math.max(ya,yb)+27;
  const title=el('g',{class:'phase-link',tabindex:0,role:'button','aria-label':`${label}: ${statusInfo(status).label}. Open phase details.`},g);
  const tx=el('text',{class:'phase-title',x:x0+19,y:phaseY},title);tx.textContent=label;
  el('rect',{class:'hit',x:x0+15,y:phaseY-13,width:Math.ceil(tx.getComputedTextLength())+9,height:18,rx:3},title);
  const activate=(node,open)=>{node.addEventListener('click',open);node.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();open();}});};
  activate(title,()=>openCell(b,i));
  const bins=new Map();
  const events=eventsForRamp(b,R.key).sort((a,b)=>a.d.localeCompare(b.d)||String(a.t).localeCompare(String(b.t)));
  for(const e of events){const q=quarterOf(e.d);if(!bins.has(q))bins.set(q,[]);bins.get(q).push(e);}
  const nGroups=bins.size, pitch=Math.min(92,(W-58)/Math.max(1,nGroups-1)), a=(W-pitch*(nGroups-1))/2;
  const rt=ratingFor(b,i);
  return [...bins].map(([q,list],k)=>{
    const date=quarterLabel(q), x=a+k*pitch, y=Y(lane,x)-GH/2, received=list.filter(e=>e.dir==='r').length;
    const named=list.some(e=>e.sourceKind)?'events':`email${list.length===1?'':'s'}`;
    const group=el('g',{class:'ico road-event','data-quarter':date,tabindex:0,role:'button','aria-label':`${label}, ${date}: ${list.length} ${named}, ${received} received`},g);
    const representative=list.find(e=>e.dir==='r'&&!e.auto)||list.find(e=>e.dir==='r')||list[0];
    const match=rt&&list.some(e=>e.thread===rt.boardGroup && e.dir==='r' && e.refs?.includes(rt.ref) && (rt.receivedAt ? e.t===rt.receivedAt : e.d===rt.receivedDay && e.sourceKey===rt.sourceKey));
    const mark=el('g',{class:'road-icon',transform:`translate(${x} ${y-7}) scale(1.55)`},group);
    icon(mark,representative,0,0);
    if(list.length>1)el('text',{class:'road-count',x:x+8,y:y-5},group).textContent=`×${list.length}`;
    const text=el('text',{class:'road-quarter',x,y:y+GH+10,'text-anchor':'middle'},group);text.textContent=date;
    if(text.getComputedTextLength()>pitch-3){text.setAttribute('textLength',pitch-3);text.setAttribute('lengthAdjust','spacingAndGlyphs');}
    el('rect',{class:'hit',x:x-20,y:y-14,width:40,height:35,rx:4},group);
    el('title',{},group).textContent=`${list.length} ${named} · ${fmt(list[0].d)}${list.at(-1).d===list[0].d?'':` to ${fmt(list.at(-1).d)}`}`;
    activate(group,()=>openEvents(b,R,list));
    if(match){
      const rating=el('g',{class:'ratechip',transform:`translate(${x-16} ${y-7})`,role:'button',tabindex:0,'aria-label':`${rt.scope}: ${rt.label}, ${rt.score} of 9`},g);
      ratingChip(rating,rt);
      activate(rating,ev=>{ev.stopPropagation();openCell(b,i);});
    }
    return {r:lane,x,es:list,received};
  });
}

function icon(g, e, x, y) {
  if (e.dir === "s") {
    if (e.wd) return flag(g, x, y, "#ffffff");
    const fill = e.via ? "#ffe7a3" : "#d7e5ff";
    el("rect", { x: x - 4, y: y - 3, width: 8, height: 5.6, rx: 0.6, fill, stroke: e.rs ? "#2e9e57" : "#1b2a4a", "stroke-width": e.rs ? 1.2 : 0.6 }, g);
    el("path", { d: `M${x - 4} ${y - 3}L${x} ${y}L${x + 4} ${y - 3}`, fill: "none", stroke: "#1b2a4a", "stroke-width": 0.6 }, g);
  } else {
    if (e.wd) return flag(g, x, y, "#9aa0aa");
    barrel(g, x, y, e.auto ? 0.4 : 1, e.via);
  }
}
function barrel(g, x, y, op = 1, star) {
  const b = el("g", { opacity: op }, g);
  el("rect", { x: x - 3.6, y: y - 3.4, width: 7.2, height: 6.8, rx: 2.2, fill: "#b8692a", stroke: "#4a2509", "stroke-width": 0.6 }, b);
  el("line", { x1: x - 3.6, y1: y - 1.3, x2: x + 3.6, y2: y - 1.3, stroke: "#4a2509", "stroke-width": 0.7 }, b);
  el("line", { x1: x - 3.6, y1: y + 1.3, x2: x + 3.6, y2: y + 1.3, stroke: "#4a2509", "stroke-width": 0.7 }, b);
  if (star) el("circle", { cx: x + 3.2, cy: y - 3.2, r: 1.4, fill: "#ffd34d" }, b);
}
function flag(g, x, y, c) {
  el("line", { x1: x - 2.5, y1: y - 4, x2: x - 2.5, y2: y + 3.5, stroke: "#ddd", "stroke-width": 0.8 }, g);
  el("path", { d: `M${x - 2.5} ${y - 4}L${x + 3.5} ${y - 2.3}L${x - 2.5} ${y - 0.6}Z`, fill: c, stroke: "#555", "stroke-width": 0.3 }, g);
}
function ladder(svg, x, yTop, yBot, used) {
  const g = el("g", { opacity: used ? 0.95 : 0.55 }, svg);
  const dash = used ? null : "2 2";
  el("line", { x1: x - 3, y1: yTop, x2: x - 3, y2: yBot, stroke: "#4fd1e0", "stroke-width": 0.9, "stroke-dasharray": dash }, g);
  el("line", { x1: x + 3, y1: yTop, x2: x + 3, y2: yBot, stroke: "#4fd1e0", "stroke-width": 0.9, "stroke-dasharray": dash }, g);
  for (let y = yTop + 3; y < yBot - 1; y += 4) el("line", { x1: x - 3, y1: y, x2: x + 3, y2: y, stroke: "#4fd1e0", "stroke-width": 0.7, "stroke-dasharray": dash }, g);
}
// original pixel sprites (not any existing game character)
function pix(svg, x, y, rows, pal, s = 2) {
  const g = el("g", { transform: `translate(${x} ${y})` }, svg);
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) el("rect", { x: i * s, y: j * s, width: s + 0.05, height: s + 0.05, fill: pal[ch] }, g); }));
  return g;
}
function ape(svg, x, y) {
  pix(svg, x - 12, y, [
    "....kkkkk....",
    "...kkkkkkk...",
    "..kkfffffkk..",
    "..kfwkfkwfk..",
    "..kffffffk...",
    ".kkkfmmmfkkk.",
    "kkkkkkkkkkkkk",
    "kkfkkkkkkkfkk",
    "kkf.kkkkk.fkk",
    "ff..kkkkk..ff",
    "...kkk.kkk...",
    "..kkk...kkk..",
  ], { k: "#3b2f2a", f: "#a8846b", w: "#ffffff", m: "#5a2a22" }, 2);
}
function climber(svg, x, y, stride) {
  return pix(svg, x - 5, y, [
    "..hhh..",
    ".hhhhh.",
    "..sss..",
    "..sss..",
    ".bbbbb.",
    "sbbbbbs",
    ".bbbbb.",
    stride ? "nn...nn" : ".nn.nn.",
  ], { h: "#d9c27a", s: "#f1c9a5", b: "#2f5aa8", n: "#1b1f2a" }, 2.25);
}

/* ---------------------------------------------------------------------------------------------------------- lists */
function renderHead() {
  if (sel < 0 || !bodies[sel]) {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    return;
  }
  const b = bodies[sel];
  location.replace(`#${b.slug}`);
}
function renderLines() {
  if (sel < 0 || !bodies[sel]) { $("#lines").innerHTML = ""; return; }
  const b = bodies[sel];
  const parts = db.ramps.map((R,i)=>({R,i})).filter(({i})=>b.ramps[i]?.applicable).map(({R,i},lane)=>{
    const s = b.st[i], list = eventsForRamp(b,R.key);
    const items = [...list].reverse().map((e) => `<li><span class="dir ${e.dir}">${e.ramp === "chase" ? "FOLLOW-UP" : e.sourceKind ? "PUBLIC" : e.dir === "s" ? "SENT" : e.auto ? "AUTO" : "REPLY"}</span>${fmt(e.d)} · ${catLink(e)}${e.via ? ` <em>(via ${esc(e.via)})</em>` : ""}${e.wd ? " · withdrawal" : ""}${e.rs ? " · resumed" : ""}${e.due ? ` · estimated reply date ${fmt(e.due)}` : ""}</li>`).join("");
    return `<details><summary><b>${lane + 1} ${esc(R.label)}</b><span style="color:${statusInfo(s).colour}">${statusInfo(s).label}${list.length ? ` · ${list.length}` : ""}</span></summary>
      <p class="basis">${esc(b.ramps[i].basis)}</p>${items ? `<ol reversed>${items}</ol>` : `<p class="none">${s === "na" ? "Not available for this kind of body." : "No email mapped in this snapshot; non-email actions have not been assessed."}</p>`}</details>`;
  });
  $("#lines").innerHTML = parts.join("");
}
function renderLegend() {
  const sw = (c, o = "") => `<svg viewBox="0 0 16 16"><rect x="1" y="4" width="14" height="8" rx="1" fill="${c}" ${o}/></svg>`;
  const items = [
    [sw("#e5484d"), STATUS.overdue.label], [sw("#f0a020"), STATUS.waiting.label], [sw("#8e82ba"), "Reply received · not assessed"], [sw("#c9ccd2"), "Withdrawn"],
    [sw("#757066"), STATUS.open.label], [sw("#2a2e35"), "Not available"],
    [`<svg viewBox="0 0 16 16"><rect x="3" y="4.5" width="10" height="7" fill="#d7e5ff" stroke="#1b2a4a"/><path d="M3 4.5L8 8.5L13 4.5" fill="none" stroke="#1b2a4a"/></svg>`, "Email sent"],
    [`<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" rx="3" fill="#b8692a" stroke="#4a2509"/><line x1="3.5" y1="6.5" x2="12.5" y2="6.5" stroke="#4a2509"/><line x1="3.5" y1="9.5" x2="12.5" y2="9.5" stroke="#4a2509"/></svg>`, "Reply (faint: automatic)"],
    [`<svg viewBox="0 0 16 16"><line x1="5" y1="2" x2="5" y2="14" stroke="#ddd"/><path d="M5 2L13 4.5L5 7Z" fill="#fff"/></svg>`, "Withdrawal"],
    [`<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3" fill="#ffd34d"/></svg>`, "Raised via a regulator or MP"],
  ];
  $("#legend").innerHTML = items.map(([s, t]) => `<li>${s}${t}</li>`).join("");
}

/* ---------------------------------------------------------------------------------------------------------- sheet */
function nextHint(b, i, s, list) {
  const later = db.ramps.slice(i + 1).map((R, k) => ({ R, k: i + 1 + k })).filter(({ k }) => b.ramps[k].applicable);
  const nxt = later.find(({ k }) => b.st[k] === "open");
  const lastS = [...list].reverse().find((e) => e.dir === "s");
  const lastR = [...list].reverse().find((e) => e.dir === "r" && !e.auto);
  switch (s) {
    case "overdue": return "This is an option-level flag, not confirmation of a missed deadline for any request. Review the estimated dates against the full source threads below.";
    case "waiting": return "Other replies may exist outside this snapshot. Verify each full source thread before following up.";
    case "replied": return `They replied on ${fmt(lastR?.d)}.${nxt ? ` If the reply is incomplete or refuses information, the next option is ${nxt.R.label.toLowerCase()}.` : ""}`;
    case "withdrawn": return `Closed by the requester on ${fmt(lastS?.d)}. This is not the institution's outcome; the line can be resumed or refiled.`;
    case "open": return "No email is mapped to this avenue in the current snapshot. Check portal submissions and non-email evidence before treating this avenue as unused or exhausted."
    default: return "This option does not apply to this kind of body.";
  }
}
function openCell(b, i) {
  const R = db.ramps[i], s = b.st[i], list = eventsForRamp(b, R.key);
  const threads = new Set(list.map((e) => e.thread)).size;
  const refs = [...new Set(list.flatMap((e) => e.refs || []))];
  const reviewEvidence = verifiedReviewMarker(b, R.key);
  const publicOnly = s === "replied" && list.length && list.every((e) => e.sourceKind === "public-evidence");
  show(`<p class="k">${b.n}. ${esc(b.name)}</p><h3 id="sheet-title">${i + 1} · ${esc(R.label)}</h3>
    ${ratingHtml(b, i)}
    <p><span class="chip ${s}">${statusInfo(s).label}</span> ${reviewEvidence ? "This status covers separate cases on this option. The verified review decision is listed below." : publicOnly ? "This option includes a verified public response, shown separately from indexed email." : `${esc(statusInfo(s).long)}.`}</p>
    ${publicOnly || reviewEvidence ? "" : `<p>${esc(nextHint(b, i, s, list))}</p>`}
    <p class="k">Legal or practical basis</p><p>${esc(b.ramps[i].basis)}</p>
    ${cellMarkers(b, i).length ? `<p class="k">Markers</p><ul>${cellMarkers(b, i).map((m) => `<li><svg viewBox="-8 -8 16 16" width="14" height="14" style="vertical-align:-2px" aria-hidden="true">${MK_ICONS[m.i]}</svg> ${esc(m.why)}${m.href ? ` <a href="${m.href}">${esc(m.hlabel || "Source")}</a>` : ""}</li>`).join("")}</ul>` : ""}
    ${list.length ? `<p class="k">On this option</p><p>${list.filter((e) => e.dir === "s").length} sent · ${list.filter((e) => e.dir === "r" && !e.sourceKind).length} received${list.some((e) => e.sourceKind) ? ` · ${list.filter((e) => e.sourceKind).length} public response` : ""} · ${threads} conversation${threads > 1 ? "s" : ""}${refs.length ? ` · refs ${esc(refs.slice(0, 8).join(", "))}` : ""}</p>
    <ul>${[...list].reverse().slice(0, 12).map((e) => `<li>${fmt(e.d)} · ${e.ramp === "chase" ? "follow-up / clarification" : e.sourceKind ? "public response" : e.dir === "s" ? "sent" : e.auto ? "automatic reply" : "reply"} · ${catLink(e)}${e.due ? ` · estimated reply date ${fmt(e.due)}` : ""}</li>`).join("")}</ul><p class="k">Direct catalogue links are paused while reused board event ids are reconciled; search the subject in the <a href="${CAT}/catalogue/">catalogue</a>.</p>` : ""}
    <button type="button" class="chip" id="go-climb">Show ${esc(b.short || b.name)}'s climb</button>`);
  $("#go-climb")?.addEventListener("click", () => { hide(); $(".climb").scrollIntoView({ behavior: "smooth" }); });
}
function openEvents(b, R, es) {
  show(`<p class="k">${esc(b.name)}${R ? ` · ${esc(R.label)}` : ""}</p><h3 id="sheet-title">${es.length > 1 ? `${es.length} events · ${quarterLabel(quarterOf(es[0].d))}` : fmt(es[0].d)}</h3>
    ${es.map((e) => `<div>
      <p><span class="dir ${e.dir}">${e.sourceKind ? "PUBLIC RESPONSE" : e.dir === "s" ? (e.wd ? "WITHDRAWAL" : e.rs ? "RESUMED" : "SENT") : e.wd ? "CONFIRMED" : e.auto ? "AUTOMATIC" : "REPLY"}</span> ${fmt(e.d)}${R ? "" : ` · ${esc(db.ramps.find(r=>r.key===e.ramp)?.label||e.ramp)}`}${e.via ? ` · via ${esc(e.via)}` : ""}</p>
      <p>${esc(e.s || "(no subject)")}</p>
      ${e.refs?.length ? `<p class="k">References</p><p>${esc(e.refs.join(", "))}</p>` : ""}
      ${e.due ? `<p>Estimated reply date: ${fmt(e.due)} (calculated from the indexed email date). Check the full source thread before relying on it.</p>` : ""}
      ${publicEvidenceLink(e) ? `<a class="btn" href="${publicEvidenceLink(e)}">${esc(PUBLIC_SOURCE.get(e.sourceKey).label)}</a>` : CATVERIFIED[e.id] ? `<a class="btn" href="${catUrl(e.id)}">Open ${esc(e.id)} in the catalogue</a>` : `<p class="k">Direct catalogue link unavailable: some board event ids are reused and under reconciliation. Search the subject in the catalogue instead.</p><a class="btn" href="${CAT}/catalogue/">Open the catalogue</a>`}</div>`).join('<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">')}`);
}
let lastFocus = null;
function show(html) {
  const sheet = $("#sheet");
  if (!sheet.open) lastFocus = document.activeElement;
  $("#sheet-body").innerHTML = html;
  if (!sheet.open) sheet.showModal();
  $("#sheet-x").focus({ preventScroll: true });
}
function hide() {
  const sheet = $("#sheet");
  if (!sheet.open) return;
  const trigger = lastFocus;
  lastFocus = null;
  sheet.close();
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
}
function containSheetFocus(e) {
  if (e.key !== "Tab") return;
  const choices = [...e.currentTarget.querySelectorAll("button:not([disabled]), a[href]")]
    .filter((node) => node.tabIndex >= 0 && node.getClientRects().length);
  const first = choices[0], last = choices.at(-1);
  const active = document.activeElement;
  if (!choices.includes(active) || (e.shiftKey ? active === first : active === last)) {
    e.preventDefault();
    (e.shiftKey ? last : first)?.focus();
  }
}

/* ------------------------------------------------------------------------------------------------------- controls */
function choose(i, scroll, cell = null) {
  selectedCell = cell;
  sel = (i + bodies.length) % bodies.length;
  $("#inst").value = String(sel);
  renderWheel(); renderHead(); renderRamps(); renderLines();
  if (scroll) { setView("roadmap"); $(".climb").scrollIntoView({ behavior: motionPreference.matches ? "instant" : "smooth", block: "start" }); }
}
function clearSelection() {
  sel = -1; selectedCell = null;
  $("#inst").value = "";
  hide();
  renderWheel(); renderHead(); renderRamps(); renderLines();
}
function setupControls() {
  const sel_ = $("#inst");
  const byGroup = new Map();
  bodies.forEach((b, i) => { if (!byGroup.has(b.group)) byGroup.set(b.group, []); byGroup.get(b.group).push([b, i]); });
  sel_.innerHTML = `<option value="">Choose an institution…</option>` + [...byGroup].map(([g, list]) => `<optgroup label="${esc(g)}">${list.map(([b, i]) => `<option value="${i}">${b.n}. ${esc(b.name)}</option>`).join("")}</optgroup>`).join("");
  sel_.value = sel >= 0 ? String(sel) : "";
  sel_.addEventListener("change", () => sel_.value === "" ? clearSelection() : choose(+sel_.value));
  $("#prev").addEventListener("click", () => choose(sel < 0 ? bodies.length - 1 : sel - 1));
  $("#next").addEventListener("click", () => choose(sel < 0 ? 0 : sel + 1));
  $("#sheet-x").addEventListener("click", hide);
  const sheet = $("#sheet");
  sheet.addEventListener("click", (e) => { if (e.target === sheet) hide(); });
  sheet.addEventListener("cancel", (e) => { e.preventDefault(); hide(); });
  sheet.addEventListener("keydown", containSheetFocus);
}

load().then(() => {
  const want = decodeURIComponent(location.hash.slice(1));
  const hit = bodies.findIndex((b) => b.slug === want || slug(b.name) === want);
  // default: the body with the most overdue lines, else the busiest
  const score = (b) => b.st.filter((s) => s === "overdue").length * 1000 + b.sent + b.recv;
  sel = hit >= 0 ? hit : -1;
  renderTally(); renderLegend(); setupControls();
  if (sel >= 0) choose(sel);
  else { renderWheel(); renderHead(); renderRamps(); renderLines(); }
  renderRatingsKey();
}).catch((e) => {
  $("#fresh").textContent = `The Dartboard database could not be loaded (${e.message}).`;
});

/* Dartboard | Roadmap view toggle (Sion, 17 Dec 2026): one view at a time; slice/select still opens the climb on the roadmap view. */
function setView(v) {
  const changed=document.body.dataset.view!==v;
  document.body.dataset.view = v;
  if(v==='roadmap' && changed)renderRamps();
  if(v!=='roadmap')stopRoad();
  document.querySelectorAll(".view-toggle [data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
}
document.querySelectorAll(".view-toggle [data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
setView("roadmap");