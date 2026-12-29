"use strict";
const COLOUR = o => o === "agreed to preserve" ? "green"
  : o === "rejected / refused" ? "red"
  : o === "no reply yet" ? "grey" : "amber";
const LABEL = {green:"Agreed to preserve",amber:"Answered — not an agreement",
  red:"Refusal on file",grey:"No reply yet"};
let entries = [], filter = null;
const $ = id => document.getElementById(id);
function render() {
  const counts = {green:0,amber:0,red:0,grey:0};
  entries.forEach(e => counts[COLOUR(e.outcome)]++);
  $("gauges").innerHTML = ["green","amber","red","grey"].map(c =>
    `<button class="gauge ${c}" data-c="${c}" aria-pressed="${filter===c}">
     <b>${counts[c]}</b>${LABEL[c]}<br><small>of ${entries.length} holders</small></button>`).join("");
  document.querySelectorAll(".gauge").forEach(b => b.onclick = () => {
    filter = filter === b.dataset.c ? null : b.dataset.c; render(); });
  const q = $("q").value.trim().toLowerCase();
  const shown = entries.filter(e => (!filter || COLOUR(e.outcome) === filter)
    && (!q || e.institution.toLowerCase().includes(q)));
  $("tiles").innerHTML = shown.length ? shown.map((e,i) =>
    `<button class="tile ${COLOUR(e.outcome)}" data-i="${entries.indexOf(e)}">
     <strong>${e.institution}</strong>
     <small>${LABEL[COLOUR(e.outcome)]} · ${e.outcome}</small>
     <small>Notice: ${e.notice_date || "not sent — draft"} · ${e.status || ""}</small>
     <small>${e.latest_reply ? "Latest reply on file: " + e.latest_reply : "No reply on file"}</small>
     </button>`).join("")
    : "<p>No holders match. Clear the search or tap the gauge again.</p>";
  document.querySelectorAll(".tile").forEach(t => t.onclick = () => {
    const e = entries[+t.dataset.i];
    $("detail-body").innerHTML = `<h2>${e.institution}</h2>
      <p><strong>${LABEL[COLOUR(e.outcome)]}</strong> — recorded outcome: ${e.outcome}.</p>
      <p>Preservation notice: ${e.notice_date || "not sent"} (${e.status || "status not recorded"}).</p>
      <p>Refusals on file: ${e.refusals}. Fee quotes (not paid): ${e.fees}.</p>
      <p>${e.first_reply ? `Replies on file ${e.first_reply} to ${e.latest_reply}.` : "No reply on file in this slice."}</p>
      <p>Only an explicit agreement counts as a hold. Anything else stays
      amber, red or grey until the holder says, in words, that records will
      be preserved, by whom, and until when.</p>`;
    $("detail").showModal(); });
}
$("q").addEventListener("input", render);
$("close").onclick = () => $("detail").close();
async function load() {
  const KEY = "preservation-reply-slice-v0.1.0";
  try {
    const r = await fetch("data/replies.json", {cache:"no-cache"});
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    localStorage.setItem(KEY, JSON.stringify(d)); show(d, "live slice");
  } catch (err) {
    const cached = localStorage.getItem(KEY);
    if (cached) show(JSON.parse(cached), "saved copy on this device — main copy unreachable");
    else $("stale").textContent = "The reply register could not be loaded. Try the github.io mirror linked below.";
  }
}
function show(d, how) {
  entries = d.entries;
  $("stale").textContent = `Counts below are counted from the register entries at load (${how}). Register as of ${d.as_of}; the holder list is known stale and being rebuilt — treat the denominator as a floor, not the full list of everyone who should have been asked.`;
  $("method").textContent = d.method || "";
  render();
}
load();
