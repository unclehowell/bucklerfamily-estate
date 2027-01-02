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

let db, bodies, sel = 0, selectedCell = null;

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
  const b = bodies[sel];
  const t1 = el("text", { class: "bull-t", y: -12 }, svg); t1.textContent = `${b.n}`;
  const t2 = el("text", { class: "bull-s", y: 1 }, svg); t2.textContent = (b.short || b.name).slice(0, 18);
  const st = b.st.filter((s) => s !== "na" && s !== "open").length;
  const t3 = el("text", { class: "bull-s", y: 12 }, svg); t3.textContent = `${st} of ${b.st.filter((s) => s !== "na").length} options used`;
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
    why: "Verified outcome: the Council\

--- TRUNCATED ---
Response was ~15,927 tokens (limit: 6,000). Use more specific queries to reduce response size.