// Argentina construction-through-time tour v0.9.0
// Reverse of the Wales deconstruction: the estate is rebuilt stage by stage as heritage preservation.
// Modes are mutually exclusive: guided playback, interactive orbit/walk, street view.
import * as THREE from "three";

const $ = id => document.getElementById(id);
const CAT = "https://bucklerfamily.estate/catalogue/?id=";
const FORBIDDEN = /nfa-[a-z0-9._-]+\.webp/i;

const state = {
  lang: "en",
  mode: "guided",
  stage: 0,
  playing: false,
  exhibit: null,
  flywheel: null,
  keys: new Set(),
  joy: { x: 0, z: 0, look: 0 },
  yaw: 0,
  pitch: 0
};

let tour = null;
let geometry = null;
let world = null;
let groups = {};
let exhibitRoot = null;
let playTimer = 0;
let street = { x: 0, y: 1.7, z: 28 };

function t(obj) { return (obj && (obj[state.lang] || obj.en)) || ""; }
function assertClean(url) {
  if (FORBIDDEN.test(url)) throw new Error("Forbidden NFT garden image: " + url);
  return url;
}

async function loadJSON(path) {
  const r = await fetch(path, { cache: "no-cache" });
  if (!r.ok) throw new Error(path + " " + r.status);
  return r.json();
}

function parseFlywheel(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("map-week.xml parse error");
  const root = doc.documentElement;
  if (root.tagName !== "map-week") throw new Error("map-week.xml root must be map-week");
  const centuries = [...root.querySelectorAll(":scope > century")].map(c => ({
    id: c.getAttribute("id"),
    start: c.getAttribute("start"),
    end: c.getAttribute("end"),
    decades: [...c.querySelectorAll(":scope > decade")].map(d => ({
      id: d.getAttribute("id"),
      years: [...d.querySelectorAll(":scope > year")].map(y => ({
        id: y.getAttribute("id"),
        weeks: [...y.querySelectorAll(":scope > week")].map(w => ({
          iso: w.getAttribute("iso"),
          events: [...w.querySelectorAll(":scope > event")].map(readEvent)
        })),
        undated: [...y.querySelectorAll(":scope > no-exact-week > event")].map(readEvent)
      }))
    }))
  }));
  return { schema: root.getAttribute("schema"), site: root.getAttribute("site"), centuries };
}
function readEvent(el) {
  return {
    id: el.getAttribute("id"),
    stage: Number(el.getAttribute("stage") || 0),
    date: el.getAttribute("date") || "",
    records: (el.getAttribute("records") || "").trim(),
    title: (el.querySelector("title") || {}).textContent || el.getAttribute("id")
  };
}

function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
}
function box(w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function addRange(group, spec, wallMat, roofMat, withRoof) {
  const { x, z, len, dep, eave } = spec, ry = spec.ry || 0;
  const holder = new THREE.Group(); holder.position.set(x, 0, z); holder.rotation.y = ry; group.add(holder);
  holder.add(box(len, eave, dep, wallMat, 0, eave / 2, 0));
  if (withRoof) { // two pitched slabs meeting at the ridge, never a flat slab
    const rise = dep / 2 * Math.tan((spec.pitch_deg || 40) * Math.PI / 180);
    const slope = Math.hypot(dep / 2, rise) + 0.3, a = Math.atan2(rise, dep / 2), c = slope / 2;
    for (const s of [1, -1]) {
      const slab = box(len + 0.3, 0.12, slope, roofMat, 0, eave + rise - c * Math.sin(a) + 0.07, s * c * Math.cos(a));
      slab.rotation.x = -s * a; holder.add(slab);
    }
  }
}

function buildStages() {
  const g = geometry.drawn;
  const lime = mat(0xf2ece2);
  const stone = mat(0xb7aa96);
  const slate = mat(0x3a3d40);
  const pantile = mat(0x9a4b32);
  const found = mat(0x8a7a62);
  const grass = mat(0x4f6a2e);
  const path = mat(0x8d816c);
  groups = {};
  for (let i = 0; i <= 8; i++) {
    groups[i] = new THREE.Group();
    groups[i].name = "stage-" + i;
    world.farmGroup.add(groups[i]);
  }
  // 1 outline
  const outline = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-52, 0.08, -28), new THREE.Vector3(30, 0.08, -28),
      new THREE.Vector3(30, 0.08, 40), new THREE.Vector3(-52, 0.08, 40)
    ]),
    new THREE.LineBasicMaterial({ color: 0xe8d7a8 })
  );
  groups[1].add(outline);
  // 2 foundations
  groups[2].add(box(g.house.len + 0.8, 0.7, g.house.dep + 0.8, found, g.house.x, 0.35, g.house.z));
  groups[2].add(box(g.stone_gable_bay.dep + 0.6, 0.7, g.stone_gable_bay.len + 0.6, found, g.stone_gable_bay.x, 0.35, g.stone_gable_bay.z));
  groups[2].add(box(g.pantile_range.len, 0.45, g.pantile_range.dep, found, g.pantile_range.x, 0.22, g.pantile_range.z));
  // 3 walls
  addRange(groups[3], g.house, lime, slate, false);
  addRange(groups[3], { ...g.stone_gable_bay, len: g.stone_gable_bay.dep, dep: g.stone_gable_bay.len }, stone, slate, false);
  // 4 roof, chimneys, porch
  addRange(groups[4], g.house, lime, slate, true);
  addRange(groups[4], { ...g.stone_gable_bay, len: g.stone_gable_bay.dep, dep: g.stone_gable_bay.len }, stone, slate, true);
  groups[4].add(box(1.0, 2.2, 0.7, stone, 0.2, g.house.eave + 1.4, 0));
  groups[4].add(box(0.75, 2.3, 0.65, mat(0x9b5a3c), 5.15, g.house.eave + 1.45, 0));
  groups[4].add(box(1.0, 2.2, 0.75, stone, -7.4, g.house.eave + 1.5, 3.4));
  groups[4].add(box(g.porch.w, 2.4, g.porch.d, lime, g.porch.x, 1.2, g.porch.z + 0.6));
  // 5 outbuildings
  addRange(groups[5], g.pantile_range, lime, pantile, true);
  addRange(groups[5], g.stable_range, lime, slate, true);
  if (g.north_stable_range) addRange(groups[5], g.north_stable_range, lime, slate, true); // north block off barn north end, behind south block
  groups[5].add(box(g.courtyard.w, 0.06, g.courtyard.d, path, g.courtyard.x, 0.05, g.courtyard.z)); // gravel inside the U/C courtyard
  addRange(groups[5], g.west_barn, stone, slate, true);
  groups[5].add(box(37, 1.2, 0.5, stone, 7.5, 0.6, 13.5));
  groups[5].add(box(3.4, 1.2, 0.12, mat(0x8c8c86), 10.25, 0.7, 13.5));
  // 6 gardens
  groups[6].add(box(18, 0.06, 10, grass, 2, 0.04, 9));
  for (let i = 0; i < 6; i++) groups[6].add(box(0.35, 2.4, 0.35, mat(0x5a4c3e), -18 + i * 3.2, 1.2, -16));
  groups[6].add(box(2.2, 0.05, 36, path, 10, 0.04, 28));
  // 7 museum exhibits as labelled markers
  exhibitRoot = new THREE.Group();
  const spots = [[0, 2.2, 4.2], [4, 2.2, 4.2], [-20, 2.2, 4], [-4, 2.2, 4.2], [2, 2.2, -4], [18, 1.4, 22]];
  tour.exhibits.forEach((ex, i) => {
    const marker = box(0.7, 1.4, 0.12, mat(0xd5e9f3), spots[i][0], spots[i][1], spots[i][2]);
    marker.userData.exhibit = ex.id;
    exhibitRoot.add(marker);
  });
  groups[7].add(exhibitRoot);
  // interpretive villa ruin
  const ruin = new THREE.Group();
  ruin.add(box(8, 0.4, 5, stone, 18, 0.2, 22));
  ruin.add(box(0.4, 1.6, 5, stone, 14.2, 0.8, 22));
  ruin.add(box(0.4, 1.1, 3.2, stone, 21.6, 0.55, 22));
  groups[7].add(ruin);
  groups[8].add(ruin.clone());
}

function setFarmVisible(on) {
  world.farmGroup.children.forEach(ch => {
    if (ch.name && ch.name.startsWith("stage-")) return;
    if (world.glb && ch === world.glb) { ch.visible = on; return; }
    if (window.__a3dmodel === "glb" && ch.isMesh) {
      // keep the 3 ft building grass with the completed farmstead (Codex review, PR #24)
      if (ch.name === "building-grass") { ch.visible = on; return; }
      ch.visible = false; return;
    }
    ch.visible = on;
  });
  if (world.glb) world.glb.visible = on;
}

function applyStage(n) {
  state.stage = Math.max(0, Math.min(8, n));
  if (state.stage < 7) state.exhibit = null;
  const complete = state.stage === 8;
  setFarmVisible(complete);
  for (let i = 0; i <= 8; i++) {
    if (!groups[i]) continue;
    if (complete) groups[i].visible = i === 7 || i === 8 || i === 6;
    else groups[i].visible = i > 0 && i <= state.stage;
  }
  if (state.stage === 0) setFarmVisible(false);
  lookAtStage(tour.stages[state.stage]);
  renderPanel();
}

function rotateLocal(a) {
  const c = Math.cos(world.rotation), s = Math.sin(world.rotation);
  return [a[0] * c + a[2] * s, a[1], -a[0] * s + a[2] * c];
}
function lookAtStage(stage) {
  if (state.mode === "street") return;
  const p = rotateLocal(stage.camera.pos), t = rotateLocal(stage.camera.target);
  world.camera.position.set(world.siteX + p[0], world.siteY + p[1], world.siteZ + p[2]);
  world.controls.target.set(world.siteX + t[0], world.siteY + t[1], world.siteZ + t[2]);
  world.controls.update();
}

function photoFor(stage) {
  const id = stage.photo;
  const pack = tour.photos.architectural[id] || tour.photos.interior[id];
  return pack ? assertClean(pack.src) : "";
}

function renderPanel() {
  const panel = $("tour-panel");
  if (!panel || !tour) return;
  const stage = tour.stages[state.stage];
  const exhibit = state.exhibit ? tour.exhibits.find(e => e.id === state.exhibit) : null;
  $("tour-kicker").textContent = t(tour.title) + " · " + (state.stage + 1) + " / 9";
  $("tour-title").textContent = exhibit ? t(exhibit.title) : t(stage.title);
  $("tour-caption").textContent = exhibit ? t(exhibit.text) : t(stage.caption);
  const img = $("tour-photo");
  const src = exhibit ? (tour.photos.interior[exhibit.photo] || tour.photos.architectural[exhibit.photo]) : null;
  const showPhoto = exhibit || state.stage > 0;
  img.hidden = !showPhoto;
  img.src = showPhoto ? (exhibit && src ? assertClean(src.src) : photoFor(stage)) : "";
  img.alt = exhibit ? t(exhibit.title) : t(stage.title);
  const badge = $("tour-badge");
  if (exhibit) {
    badge.hidden = false;
    badge.dataset.grade = exhibit.grade;
    badge.textContent = t(exhibit.gradeLabel);
  } else {
    badge.hidden = true;
  }
  $("tour-back").disabled = state.stage === 0 && !exhibit;
  $("tour-play").textContent = state.playing ? ui("pause") : ui("play");
  $("tour-next").textContent = state.stage === 8 ? ui("replay") : ui("next");
  const list = $("tour-exhibit-list");
  list.innerHTML = "";
  if (state.stage >= 7) {
    tour.exhibits.forEach(ex => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tb sm";
      b.textContent = t(ex.title);
      b.onclick = () => { state.exhibit = ex.id; renderPanel(); };
      list.appendChild(b);
    });
  }
  document.querySelectorAll("[data-mode]").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.mode === state.mode ? "true" : "false"));
  document.querySelectorAll("[data-lang]").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.lang === state.lang ? "true" : "false"));
  $("stage").dataset.mode = state.mode;
  $("tour-joy").hidden = state.mode !== "street";
}

const UI = {
  en: { play: "Play", pause: "Pause", next: "Next", back: "Skip back", replay: "Replay", guided: "Guided", interactive: "Interactive", street: "Street View", fly: "Flywheel" },
  cy: { play: "Chwarae", pause: "Oedi", next: "Nesaf", back: "Yn ôl", replay: "Ailchwarae", guided: "Dan arweiniad", interactive: "Rhyngweithiol", street: "Golygfa stryd", fly: "Olwyn" },
  es: { play: "Reproducir", pause: "Pausa", next: "Siguiente", back: "Atrás", replay: "Repetir", guided: "Guiado", interactive: "Interactivo", street: "Vista de calle", fly: "Volante" }
};
function ui(k) { return (UI[state.lang] || UI.en)[k]; }

function setMode(mode) {
  state.mode = mode;
  state.playing = mode === "guided" ? state.playing : false;
  if (mode !== "guided") stopPlay();
  world.controls.enabled = mode !== "street";
  world.controls.enableRotate = mode !== "street";
  if (mode === "street") {
    street = { x: world.siteX + 8, y: world.siteY + 1.7, z: world.siteZ + 26 };
    state.yaw = Math.PI;
    state.pitch = 0;
  } else {
    lookAtStage(tour.stages[state.stage]);
  }
  $("tour-guided").textContent = ui("guided");
  $("tour-interactive").textContent = ui("interactive");
  $("tour-street").textContent = ui("street");
  renderPanel();
}

function startPlay() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { state.playing = false; renderPanel(); return; }
  state.playing = true;
  clearInterval(playTimer);
  playTimer = setInterval(() => {
    if (!state.playing || state.mode !== "guided") return;
    if (state.stage >= 8) { stopPlay(); return; }
    state.exhibit = null;
    applyStage(state.stage + 1);
  }, 7000);
  renderPanel();
}
function stopPlay() { state.playing = false; clearInterval(playTimer); renderPanel(); }

function renderFlywheel() {
  const box = $("tour-flywheel");
  box.innerHTML = "<b>" + ui("fly") + " · map-week.xml</b>";
  state.flywheel.centuries.forEach(c => {
    c.decades.forEach(d => {
      d.years.forEach(y => {
        [...y.weeks.flatMap(w => w.events.map(e => ({ ...e, iso: w.iso }))), ...y.undated.map(e => ({ ...e, iso: "no-exact-week" }))].forEach(ev => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "tb sm";
          b.textContent = (ev.iso || y.id) + " · " + ev.title;
          b.onclick = () => { state.exhibit = null; applyStage(ev.stage); };
          box.appendChild(b);
        });
      });
    });
  });
}

function bindUI() {
  $("tour-guided").onclick = () => setMode("guided");
  $("tour-interactive").onclick = () => setMode("interactive");
  $("tour-street").onclick = () => setMode("street");
  $("tour-fly-toggle").onclick = () => {
    const box = $("tour-flywheel");
    box.hidden = !box.hidden;
    $("tour-fly-toggle").setAttribute("aria-pressed", box.hidden ? "false" : "true");
  };
  if (matchMedia("(max-width:430px)").matches) {
    $("tour-flywheel").hidden = true;
    $("tour-fly-toggle").setAttribute("aria-pressed", "false");
  }
  $("tour-play").onclick = () => state.playing ? stopPlay() : (setMode("guided"), startPlay());
  $("tour-next").onclick = () => { state.exhibit = null; applyStage(state.stage === 8 ? 0 : state.stage + 1); };
  $("tour-back").onclick = () => { state.exhibit = null; applyStage(state.stage - 1); };
  document.querySelectorAll("[data-lang]").forEach(btn => btn.onclick = () => { state.lang = btn.dataset.lang; renderFlywheel(); renderPanel(); fillReader(); });
  const joy = $("tour-joy");
  const hold = (el, key, on) => {
    const start = e => { e.preventDefault(); state.joy[key] = on; };
    const end = () => { state.joy[key] = 0; };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointerleave", end);
    el.addEventListener("pointercancel", end);
  };
  hold(joy.querySelector(".j-up"), "z", 1);
  hold(joy.querySelector(".j-down"), "z", -1);
  hold(joy.querySelector(".j-left"), "x", -1);
  hold(joy.querySelector(".j-right"), "x", 1);
  hold(joy.querySelector(".j-look"), "look", 1);
  addEventListener("keydown", e => state.keys.add(e.key.toLowerCase()));
  addEventListener("keyup", e => state.keys.delete(e.key.toLowerCase()));
}

function fillReader() {
  const root = $("tour-read-list");
  if (!root) return;
  root.innerHTML = tour.stages.map(s => `<li id="read-stage-${s.id}"><h3>${t(s.title)}</h3><p>${t(s.caption)}</p></li>`).join("");
  $("tour-read-exhibits").innerHTML = tour.exhibits.map(ex => {
    const recs = (ex.records || []).map(r => `<a href="${CAT}${encodeURIComponent(r.id)}">${r.id}</a> · ${r.status} · ${r.dependability}`).join("<br>");
    return `<li><h3>${t(ex.title)}</h3><p class="grade">${t(ex.gradeLabel)}</p><p>${t(ex.text)}</p>${recs ? `<p>${recs}</p>` : ""}</li>`;
  }).join("");
  $("tour-framing").textContent = t(tour.framing);
}

function tickStreet(dt) {
  if (state.mode !== "street" || !world) return;
  const speed = 8 * dt;
  let fwd = state.joy.z, side = state.joy.x;
  if (state.keys.has("w") || state.keys.has("arrowup")) fwd += 1;
  if (state.keys.has("s") || state.keys.has("arrowdown")) fwd -= 1;
  if (state.keys.has("a") || state.keys.has("arrowleft")) side -= 1;
  if (state.keys.has("d") || state.keys.has("arrowright")) side += 1;
  if (state.keys.has("q") || state.joy.look) state.yaw += 1.4 * dt;
  if (state.keys.has("e")) state.yaw -= 1.4 * dt;
  street.x += (Math.sin(state.yaw) * fwd + Math.cos(state.yaw) * side) * speed;
  street.z += (Math.cos(state.yaw) * fwd - Math.sin(state.yaw) * side) * speed;
  world.camera.position.set(street.x, street.y, street.z);
  const look = new THREE.Vector3(street.x + Math.sin(state.yaw), street.y + state.pitch, street.z + Math.cos(state.yaw));
  world.camera.lookAt(look);
}

function loop() {
  tickStreet(0.016);
  requestAnimationFrame(loop);
}

async function boot() {
  const wait = () => new Promise(resolve => {
    if (window.__arg3d && window.__arg3d.farmGroup) return resolve();
    addEventListener("arg3d-ready", resolve, { once: true });
  });
  await wait();
  world = window.__arg3d;
  const [tourData, geom, xml] = await Promise.all([
    loadJSON("data/tour.json?v=0.7.0"),
    loadJSON("data/tymawr-geometry.json?v=0.7.0"),
    fetch("data/map-week.xml?v=0.7.0", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("map-week.xml " + r.status); return r.text(); })
  ]);
  tour = tourData;
  geometry = geom;
  state.flywheel = parseFlywheel(xml);
  const packed = JSON.stringify(tour);
  if (FORBIDDEN.test(packed)) throw new Error("Tour data references a forbidden NFT image");
  buildStages();
  bindUI();
  fillReader();
  renderFlywheel();
  applyStage(0);
  setMode("guided");
  loop();
  window.__argTour = { state, applyStage, setMode, parseFlywheel };
}

boot().catch(err => {
  console.error("Construction tour failed", err);
  const st = $("st");
  if (st && !st.textContent) st.textContent = "Tour data could not load.";
});
