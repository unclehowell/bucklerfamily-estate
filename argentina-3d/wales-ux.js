// Argentina 3D v0.8.0 — Wales UX + 2027–2037 Cedwyn Park mock walkthrough.
// Same presentation as Wales 3D: map levels on a house skewer (preset: every
// layer opacity 1, aerial on top, aerial camera; rail tap N peels maps
// below N to opacity 0 and sets N and higher to opacity 1 — not a solo),
// clean green base with no
// parcel silhouettes, year big top-left fading after 10 s, one-line
// description subtitles at standard size with no initial year, street
// joystick bottom-middle and no bottom-right controls.
// The skewer alignment framework is ready for Argentina map data: add a layer
// with {src, house:[u,v], pin:{at:[u,v], world:[x,z]}} and the two-skewer
// similarity solve registers it on the house anchor like the Wales maps.
// Walkthrough is a mock: a proposed reconstruction sequence, not a dated
// building account. Greening is a visual progression, desert to estate park.
import * as THREE from "three";

const $ = id => document.getElementById(id);
const STOPS = [
  { year: 2027, stage: 0, green: 0.00, line: "Bare steppe near Puerto Madryn — the Cedwyn Park site is surveyed and pegged." },
  { year: 2028, stage: 1, green: 0.04, line: "Groundworks and services cross the desert; the Great House footprint is set out." },
  { year: 2029, stage: 2, green: 0.08, line: "Foundations rise for Great House, the museum at the heart of the park." },
  { year: 2030, stage: 3, green: 0.14, line: "Lime-washed walls climb, stone bay first, as in the album photographs." },
  { year: 2031, stage: 4, green: 0.22, line: "Slate roofs and three chimneys close the house against the Patagonian wind." },
  { year: 2032, stage: 5, green: 0.32, line: "Pantile range, stables and barn complete the farmstead yard." },
  { year: 2033, stage: 6, green: 0.45, line: "Gardens, paths and the first shelter belts break the desert ground." },
  { year: 2034, stage: 7, green: 0.58, line: "Museum galleries open inside Great House; the exhibits tell the Cedwyn story." },
  { year: 2035, stage: 8, green: 0.72, line: "Irrigation greens the park core; young trees take hold round the farm." },
  { year: 2036, stage: 8, green: 0.87, line: "Woodland, meadow and pond spread — desert turning to estate parkland." },
  { year: 2037, stage: 8, green: 1.00, line: "Cedwyn Park complete: Great House museum in a green estate on the steppe." }
];

// Map layers, bottom of the skewer first; aerial is always the top level.
// house/pin are [u,v] in image space (v from top); pin.world is the second
// skewer's offset in metres from the house anchor. src:null layers render as
// clean green (no parcel silhouettes) until Argentina map data is supplied.
const MAP_LAYERS = [
  { id: "base-green", label: "Green base", year: null, kind: "base", width: 1000,
    house: [0.5, 0.5], pin: { at: [0.5, 0.24], world: [0, -260] } },
  { id: "historic-slot", label: "Historic map slot", year: null, kind: "slot", src: null, width: 1000,
    house: [0.5, 0.5], pin: { at: [0.5, 0.24], world: [0, -260] } },
  { id: "park-plan-2037", label: "2037 Cedwyn Park plan", year: 2037, kind: "plan", width: 1000,
    house: [0.5, 0.5], pin: { at: [0.5, 0.24], world: [0, -260] } },
  { id: "aerial", label: "Aerial / cover today", year: 2026, kind: "aerial", width: 1000,
    src: "data/cover.jpg?v=0.6.0", cropM: 1000,
    house: [0.5, 0.5], pin: { at: [0.5, 0.24], world: [0, -260] } }
];
const LAYER_Y = { "base-green": 110, "historic-slot": 165, "park-plan-2037": 220, "aerial": 275 };

let world = null, tour = null;
let stop = -1, playing = false, playTimer = 0, yearTimer = 0;
let greenNow = 0, greenTarget = 0;
let park = null, skewer = null, layers = [], selectedLayer = null;

// Two-skewer similarity solve (as Wales map-sandwich.js): house pin lands on
// the house anchor, second pin fixes scale and rotation.
function solveAlignment(layer, aspect) {
  const du = layer.pin.at[0] - layer.house[0];
  const dv = (layer.pin.at[1] - layer.house[1]) * aspect;
  const pw = Math.hypot(layer.pin.world[0], layer.pin.world[1]) / Math.hypot(du, dv);
  const ph = pw * aspect;
  const rot = Math.atan2(dv, du) - Math.atan2(layer.pin.world[1], layer.pin.world[0]);
  return { pw, ph, rot, ox: -(layer.house[0] - 0.5) * pw, oz: (layer.house[1] - 0.5) * ph };
}

function canvasTexture(draw) {
  const c = document.createElement("canvas"); c.width = c.height = 1024;
  draw(c.getContext("2d"), 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; return t;
}
function layerTexture(layer) {
  if (layer.kind === "aerial" && layer.src) {
    const t = new THREE.TextureLoader().load(layer.src);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    // Crop the 20 km cover map to a window centred on the replica site
    // (site x -5467.5, north 3362.4 in the landscape box; estimate).
    const f = layer.cropM / 20000;
    t.repeat.set(f, f);
    t.offset.set((-5467.5 + 13500) / 20000 - f / 2, 1 - ((13500 - 3362.4) / 20000 + f / 2));
    return t;
  }
  if (layer.kind === "plan") return canvasTexture((g, s) => {
    g.fillStyle = "#4a7a3a"; g.fillRect(0, 0, s, s);
    g.fillStyle = "#5d9048";
    for (let i = 0; i < 90; i++) { const x = (i * 373) % s, y = (i * 619) % s, r = 26 + (i * 37) % 70;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.strokeStyle = "#d8c9a3"; g.lineWidth = 14; g.lineCap = "round";
    g.beginPath(); g.moveTo(s / 2, s); g.quadraticCurveTo(s * 0.46, s * 0.62, s / 2, s / 2);
    g.quadraticCurveTo(s * 0.58, s * 0.34, s * 0.78, s * 0.12); g.stroke();
    g.fillStyle = "#2e6b8a"; g.beginPath(); g.ellipse(s * 0.68, s * 0.64, 90, 56, 0.5, 0, 7); g.fill();
    g.fillStyle = "#f2ece2"; g.fillRect(s / 2 - 26, s / 2 - 14, 52, 28);
    g.fillStyle = "#fff"; g.font = "600 34px system-ui,sans-serif"; g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 8;
    g.fillText("2037 · Cedwyn Park plan (mock)", s / 2, 56);
  });
  if (layer.kind === "slot") return canvasTexture((g, s) => {
    g.fillStyle = "#7fae6d"; g.fillRect(0, 0, s, s);
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 5; g.setLineDash([26, 18]);
    g.strokeRect(36, 36, s - 72, s - 72); g.setLineDash([]);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 8;
    g.font = "700 44px system-ui,sans-serif"; g.fillText("Historic map slot", s / 2, s / 2 - 30);
    g.font = "400 32px system-ui,sans-serif";
    g.fillText("Argentina map data goes here —", s / 2, s / 2 + 24);
    g.fillText("house + second-pin alignment ready", s / 2, s / 2 + 70);
  });
  return canvasTexture((g, s) => { // clean green base, no parcel silhouettes
    g.fillStyle = "#557f43"; g.fillRect(0, 0, s, s);
    g.fillStyle = "rgba(255,255,255,.92)"; g.font = "600 34px system-ui,sans-serif";
    g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 8;
    g.fillText("Green base · Cedwyn Park", s / 2, 56);
  });
}

function buildSkewer() {
  skewer = new THREE.Group(); skewer.name = "map-skewer";
  skewer.position.set(world.siteX, world.siteY, world.siteZ);
  const poleMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 300, 10), poleMat);
  pole.position.y = 150; skewer.add(pole); // house skewer, through the anchor
  const pin2 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 300, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.7 }));
  pin2.position.set(0, 150, -260); skewer.add(pin2); // second skewer
  layers = MAP_LAYERS.map(layer => {
    const a = solveAlignment(layer, 1);
    const mat = new THREE.MeshBasicMaterial({ map: layerTexture(layer), side: THREE.DoubleSide,
      transparent: true, opacity: 1, depthWrite: false });
    const geo = new THREE.PlaneGeometry(a.pw, a.ph); geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(a.ox, LAYER_Y[layer.id] || 110, a.oz);
    mesh.rotation.y = a.rot; mesh.renderOrder = 30;
    mesh.name = "map-" + layer.id;
    skewer.add(mesh);
    return { ...layer, mesh, mat, alignment: a };
  });
  world.scene.add(skewer);
}

function aerialCamera() {
  world.camera.position.set(world.siteX + 60, world.siteY + 1500, world.siteZ + 420);
  world.controls.target.set(world.siteX, world.siteY + 120, world.siteZ);
  world.controls.update();
}
function applyPreset() { // N maps, every layer opacity 1, aerial on top, aerial view
  stopPlay();
  if (skewer) skewer.visible = true;
  layers.forEach(l => { l.mat.opacity = 1; l.mesh.visible = true; });
  selectedLayer = null; syncRail();
  if (tour.state.mode !== "street") aerialCamera();
}
// Rail tap N (1-based, skewer order bottom→top, aerial highest/top):
// maps < N opacity 0 (hidden), maps N and higher opacity 1. Not a solo —
// every level from N up stays on the skewer, aerial on top.
function peelFromLayer(id) {
  const n = layers.findIndex(l => l.id === id); // 0-based; rail number is n+1
  if (n < 0) return;
  if (skewer) skewer.visible = true;
  layers.forEach((l, i) => {
    l.mat.opacity = i < n ? 0 : 1;
    l.mesh.visible = i >= n;
  });
  selectedLayer = id; syncRail();
  if (tour.state.mode !== "street") aerialCamera();
}
function syncRail() {
  document.querySelectorAll("#arg-rail .rail-btn[data-layer]").forEach(b => {
    const l = layers.find(x => x.id === b.dataset.layer);
    b.setAttribute("aria-pressed", l && l.mesh.visible && l.mat.opacity > 0 ? "true" : "false");
    const op = b.querySelector(".op");
    if (op && l) op.textContent = " · " + Math.round(l.mat.opacity * 100) + "%";
  });
  const box = $("arg-opacity");
  if (box) {
    box.hidden = !selectedLayer;
    if (selectedLayer) {
      const l = layers.find(x => x.id === selectedLayer);
      $("arg-opacity-label").textContent = l.label;
      $("arg-opacity-range").value = String(l.mat.opacity);
    }
  }
}
function buildRail() {
  const rail = $("arg-rail"); if (!rail) return;
  const chrono = [...MAP_LAYERS]; // skewer order bottom→top; aerial is top (highest N)
  rail.innerHTML = "";
  const preset = document.createElement("button");
  preset.type = "button"; preset.className = "rail-btn";
  preset.textContent = "Preset · " + MAP_LAYERS.length + " maps";
  preset.title = "Every map layer at opacity 1, aerial on top, aerial view";
  preset.onclick = applyPreset; rail.append(preset);
  chrono.forEach((layer, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "rail-btn"; b.dataset.layer = layer.id;
    b.setAttribute("aria-pressed", "true"); // preset: all opacity 1
    b.innerHTML = (i + 1) + " · " + layer.label + ' <span class="op">· 100%</span>';
    b.title = "Peel maps below " + (i + 1) + " to opacity 0; " + (i + 1) + " and higher opacity 1, aerial on top (not a solo). Slider then sets this level's opacity.";
    b.onclick = () => peelFromLayer(layer.id);
    rail.append(b);
  });
  const hide = document.createElement("button");
  hide.type = "button"; hide.className = "rail-btn"; hide.textContent = "Hide maps";
  hide.onclick = () => { if (skewer) skewer.visible = false; selectedLayer = null; syncRail(); };
  rail.append(hide);
  rail.style.setProperty("--rail-h", rail.offsetHeight + "px");
  const range = $("arg-opacity-range");
  if (range) range.oninput = () => {
    const l = layers.find(x => x.id === selectedLayer); if (!l) return;
    l.mat.opacity = Number(range.value); l.mesh.visible = l.mat.opacity > 0; syncRail();
  };
}

// ---- greening: desert to estate park over the ten years ----
function buildPark() {
  park = new THREE.Group(); park.name = "cedwyn-park-greening";
  park.position.set(world.siteX, world.siteY, world.siteZ);
  const discMat = new THREE.MeshStandardMaterial({ color: 0x4a7a3a, roughness: 1,
    transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const discGeo = new THREE.CircleGeometry(520, 72); discGeo.rotateX(-Math.PI / 2);
  const disc = new THREE.Mesh(discGeo, discMat); disc.position.y = 0.35; disc.renderOrder = 2;
  disc.receiveShadow = true; park.add(disc);
  const coreMat = discMat.clone(); coreMat.color = new THREE.Color(0x3c6b31);
  const coreGeo = new THREE.CircleGeometry(210, 56); coreGeo.rotateX(-Math.PI / 2);
  const core = new THREE.Mesh(coreGeo, coreMat); core.position.y = 0.5; core.renderOrder = 3;
  park.add(core);
  const pondMat = new THREE.MeshStandardMaterial({ color: 0x2e6b8a, roughness: 0.25,
    transparent: true, opacity: 0 });
  const pondGeo = new THREE.CircleGeometry(58, 40); pondGeo.rotateX(-Math.PI / 2);
  const pond = new THREE.Mesh(pondGeo, pondMat); pond.position.set(190, 0.65, 150); pond.scale.set(1, 1, 0.62);
  park.add(pond);
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xd8c9a3, roughness: 1, transparent: true, opacity: 0 });
  [[0, 150, 5, 300, 0], [120, -60, 5, 260, 0.7], [-130, -40, 5, 240, -0.8]].forEach(([x, z, w, len, ry]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, len), pathMat);
    p.geometry.rotateX(-Math.PI / 2); p.position.set(x, 0.6, z); p.rotation.y = ry; p.renderOrder = 4;
    park.add(p);
  });
  // trees: deterministic scatter, each with a greening threshold so woodland
  // spreads outward as the years pass
  let seed = 20271227;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const N = 420, trees = [];
  for (let i = 0; i < N; i++) {
    const r = 55 + Math.pow(rnd(), 0.7) * 450, a = rnd() * Math.PI * 2;
    trees.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.7 + rnd() * 0.9,
      th: 0.18 + (r / 520) * 0.72 + rnd() * 0.08, hue: rnd() });
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 2.6, 6),
    new THREE.MeshStandardMaterial({ color: 0x5a4c3e, roughness: 1 }), N);
  const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1),
    new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), N);
  const c = new THREE.Color();
  trees.forEach((t, i) => canopy.setColorAt(i, c.setHSL(0.29 + t.hue * 0.05, 0.42, 0.26 + t.hue * 0.1)));
  trunk.castShadow = canopy.castShadow = true;
  park.add(trunk, canopy);
  park.userData = { disc, discMat, core, coreMat, pondMat, pathMat, trunk, canopy, trees };
  world.scene.add(park);
  applyGreen(0);
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function applyGreen(g) {
  if (!park) return;
  const u = park.userData;
  const discR = 0.06 + g * 0.94;
  u.disc.scale.set(discR, 1, discR);
  u.discMat.opacity = Math.min(0.5, g * 0.75);
  u.core.scale.setScalar(0.15 + g * 0.85);
  u.coreMat.opacity = Math.min(0.55, Math.max(0, g - 0.1) * 0.9);
  u.pondMat.opacity = Math.max(0, Math.min(0.92, (g - 0.55) * 2.4));
  u.pathMat.opacity = Math.max(0, Math.min(0.9, (g - 0.25) * 1.8));
  u.trees.forEach((t, i) => {
    const k = Math.max(0, Math.min(1, (g - t.th) / 0.16)) * t.s;
    _q.identity();
    _p.set(t.x, 1.3 * k, t.z); _s.set(k, k, k); _m.compose(_p, _q, _s); u.trunk.setMatrixAt(i, _m);
    _p.set(t.x, (2.6 + 2.2) * k, t.z); _s.set(k, k * 1.15, k); _m.compose(_p, _q, _s); u.canopy.setMatrixAt(i, _m);
  });
  u.trunk.instanceMatrix.needsUpdate = true;
  u.canopy.instanceMatrix.needsUpdate = true;
}

// ---- walkthrough transport ----
function showStop(i) {
  stop = Math.max(0, Math.min(STOPS.length - 1, i));
  const s = STOPS[stop];
  tour.state.exhibit = null;
  tour.applyStage(s.stage);
  // no parcel silhouette outline in the walkthrough
  world.farmGroup.traverse(o => { if (o.isLineLoop) o.visible = false; });
  greenTarget = s.green;
  if (stop >= 8 && tour.state.mode !== "street") { // widen to show the greening park
    const d = 380 + (stop - 8) * 130;
    world.camera.position.set(world.siteX + d * 0.72, world.siteY + d * 0.62, world.siteZ + d * 0.85);
    world.controls.target.set(world.siteX, world.siteY + 4, world.siteZ);
    world.controls.update();
  }
  const year = $("arg-year"), sub = $("arg-subtitle");
  if (year) {
    year.textContent = String(s.year);
    year.classList.add("show");
    clearTimeout(yearTimer);
    yearTimer = setTimeout(() => year.classList.remove("show"), 10000); // fade after 10 s
  }
  if (sub) { sub.textContent = s.line; sub.hidden = false; } // one line, no initial year
  const label = $("arg-stop-label");
  if (label) label.textContent = "2027–2037 walkthrough · " + (stop + 1) + "/" + STOPS.length;
  syncTransport();
}
function syncTransport() {
  const play = $("arg-play");
  if (play) { play.textContent = playing ? "Pause" : "Play"; play.setAttribute("aria-pressed", playing ? "true" : "false"); }
}
function startPlay() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { showStop(stop < 0 ? 0 : stop); return; }
  playing = true;
  if (skewer) skewer.visible = false; // tour overrides the map stack while it plays
  if (stop < 0 || stop >= STOPS.length - 1) showStop(0); else showStop(stop);
  clearInterval(playTimer);
  playTimer = setInterval(() => {
    if (!playing) return;
    if (stop >= STOPS.length - 1) { stopPlay(); applyPreset(); return; }
    showStop(stop + 1);
  }, 6000);
  syncTransport();
}
function stopPlay() { playing = false; clearInterval(playTimer); syncTransport(); }
function bindTransport() {
  $("arg-play").onclick = () => playing ? stopPlay() : startPlay();
  $("arg-next").onclick = () => { stopPlay(); showStop(stop < 0 ? 0 : stop + 1); };
  $("arg-back").onclick = () => { stopPlay(); showStop(stop <= 0 ? 0 : stop - 1); };
}

// ---- street joystick, bottom-middle ----
function bindJoystick() {
  const joy = $("arg-joy"), base = joy.querySelector(".arg-joy-base"), knob = joy.querySelector(".arg-joy-knob");
  let id = null;
  const move = ev => {
    const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
    let dx = (ev.clientX - cx) / R, dy = (ev.clientY - cy) / R;
    const len = Math.hypot(dx, dy); if (len > 1) { dx /= len; dy /= len; }
    tour.state.joy.x = dx; tour.state.joy.z = -dy;
    knob.style.transform = "translate(" + dx * R * 0.55 + "px," + dy * R * 0.55 + "px)";
  };
  const end = () => { id = null; tour.state.joy.x = tour.state.joy.z = 0; knob.style.transform = ""; };
  base.addEventListener("pointerdown", ev => { id = ev.pointerId; base.setPointerCapture(id); move(ev); ev.preventDefault(); ev.stopPropagation(); });
  base.addEventListener("pointermove", ev => { if (id === ev.pointerId) move(ev); });
  base.addEventListener("pointerup", end); base.addEventListener("pointercancel", end);
  // drag the view to look while walking
  const canvas = $("c"); let drag = null;
  canvas.addEventListener("pointerdown", ev => { if (tour.state.mode === "street") drag = { x: ev.clientX, y: ev.clientY }; });
  canvas.addEventListener("pointermove", ev => {
    if (!drag || tour.state.mode !== "street") return;
    tour.state.yaw -= (ev.clientX - drag.x) * 0.005;
    tour.state.pitch = Math.max(-0.6, Math.min(0.6, tour.state.pitch - (ev.clientY - drag.y) * 0.004));
    drag = { x: ev.clientX, y: ev.clientY };
  });
  addEventListener("pointerup", () => drag = null);
}

function loop() {
  if (Math.abs(greenNow - greenTarget) > 0.0005) {
    greenNow += (greenTarget - greenNow) * 0.02;
    applyGreen(greenNow);
  }
  const street = tour && tour.state.mode === "street";
  document.body.classList.toggle("arg-street", !!street);
  const joy = $("arg-joy"); if (joy) joy.hidden = !street;
  if (street && skewer) skewer.visible = false;
  requestAnimationFrame(loop);
}

async function boot() {
  await new Promise(resolve => {
    const check = () => (window.__arg3d && window.__argTour) ? resolve() : setTimeout(check, 150);
    check();
  });
  world = window.__arg3d; tour = window.__argTour;
  const fly = $("tour-flywheel");
  if (fly) { fly.hidden = true; const t = $("tour-fly-toggle"); if (t) t.setAttribute("aria-pressed", "false"); }
  buildPark();
  buildSkewer();
  buildRail();
  bindTransport();
  bindJoystick();
  loop();
  window.__argSkewer = { layers, MAP_LAYERS, solveAlignment, applyPreset, peelFromLayer,
    addLayerNote: "Supply {src, house:[u,v], pin:{at:[u,v], world:[x,z]}} in MAP_LAYERS; two-skewer solve registers it on the house anchor." };
  window.__argWalk = { STOPS, showStop, startPlay, stopPlay, get stop() { return stop; } };
  // Wales begins on load: preset sandwich first, then the walkthrough plays.
  setTimeout(() => { if (!playing && stop < 0) startPlay(); }, 3000);
}
boot().catch(err => console.error("Wales UX / walkthrough failed", err));
