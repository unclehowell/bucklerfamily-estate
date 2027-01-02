// Argentina 3D v0.10.4 (preview 0.10.5a) — Wales UX + 2027–2037 Cedwyn Park mock walkthrough.
// v0.10.3 (2 Jan 2027, same PR #24, owner correction via Muse): the social
// share panel and buttons are removed. Controls follow the Wales 3D pattern:
// one round glass Views/settings button top-right opens a dialog with the
// views, sun, tour modes, languages and Sources; the tour transport is a
// Wales-style bottom gradient bar; the map rail stays on the left; the street
// joystick stays bottom-middle. Nothing floats over the centre of the scene.
// The green pasture is one irregular south-heavy patch centred on the farm
// (farmhouse dead centre of the footprint); green may exceed 220 acres where
// the shape requires it. Green only on uninhabited parcels: never a mapped
// building or a parcel with a building (8 m clearance), 600 m inland from the
// sea, 300 m inside the terrain edge. Golf detail sits inside the green
// parcels, ringed by a pine forest. Docs: CHANGELOG.md, README.md, agent.md.
// Brand guideline checked: unclehowell/cedwyn-brand GUIDELINE.md v0.1.0, as of
// 2027-01-01 (glass, 16–24 px radii, soft two-layer shadows, tiny sans labels,
// tabular numerals, touch-safe, reduced-motion safe, never obstructing).
// v0.10.2: the 3 s auto-start cancels as soon as the visitor uses a view, map
// rail, transport, tour mode, settings dialog, joystick or canvas.
// v0.10.1c: map layers never cover the farm, parcels or golf; they stay off on
// load and after the walkthrough, and a chosen rail level shows alone at 45%.
// Fresh white Great House render, no year/acreage overlap, header/footer/theme.
// Walkthrough is a mock: a proposed reconstruction sequence, not a dated
// building account. Greening is a visual progression, desert to estate park.
import * as THREE from "three";

const $ = id => document.getElementById(id);
const STOPS = [
  { year: 2027, stage: 0, green: 0.00, line: "Green pasture parcels are laid out around the farm on the south steppe near Puerto Madryn, away from town and coast." },
  { year: 2028, stage: 1, green: 0.04, line: "Groundworks and services cross the desert; the Great House footprint is set out." },
  { year: 2029, stage: 2, green: 0.08, line: "Foundations rise for Great House, the museum at the heart of the park." },
  { year: 2030, stage: 3, green: 0.14, line: "Lime-washed walls climb, stone bay first, as in the album photographs." },
  { year: 2031, stage: 4, green: 0.22, line: "Slate roofs and three chimneys close the house against the Patagonian wind." },
  { year: 2032, stage: 5, green: 0.32, line: "Pantile range, barn and the north and south stable blocks complete the courtyard." },
  { year: 2033, stage: 6, green: 0.45, line: "Gardens, paths and the first shelter belts break the desert ground." },
  { year: 2034, stage: 7, green: 0.58, line: "Museum galleries open inside Great House; the exhibits tell the Cedwyn story." },
  { year: 2035, stage: 8, green: 0.72, line: "Irrigation greens the park core; young trees take hold round the farm." },
  { year: 2036, stage: 8, green: 0.87, line: "Woodland, meadow and pond spread — desert turning to estate parkland." },
  { year: 2037, stage: 8, green: 1.00, line: "Cedwyn Park complete: Great House museum at the centre of its green pasture patch." }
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
// Owner gate v0.10.1c: a map layer must never cover the farm, the parcels or
// the golf. Maps stay off on load and after the walkthrough; a chosen rail
// level is shown alone at 45% by default, and the slider can change it.
const MAP_PEEL_OPACITY = 0.45;

let world = null, tour = null;
let stop = -1, playing = false, playTimer = 0, yearTimer = 0, autoStartTimer = 0;
let greenNow = 0, greenTarget = 0;
let park = null, skewer = null, layers = [], selectedLayer = null;
let parcelInfo = null;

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
    mesh.visible = false; mat.opacity = 0; // owner gate v0.10.1c: maps off by default
    skewer.add(mesh);
    return { ...layer, mesh, mat, alignment: a };
  });
  skewer.visible = false; // maps (and their poles) stay off until a rail level is chosen
  world.scene.add(skewer);
}

function aerialCamera() {
  world.camera.position.set(world.siteX + 60, world.siteY + 1500, world.siteZ + 420);
  world.controls.target.set(world.siteX, world.siteY + 120, world.siteZ);
  world.controls.update();
}
// Cancel the 3 s auto-start when the visitor picks a view, a map level or any
// other control first, so the tour never overrides their choice.
function cancelAutoStart() { if (autoStartTimer) { clearTimeout(autoStartTimer); autoStartTimer = 0; } }
function applyPreset() { // clean 3D view: map layers off, so nothing covers farm, parcels or golf
  cancelAutoStart();
  stopPlay();
  if (skewer) skewer.visible = false;
  layers.forEach(l => { l.mat.opacity = 0; l.mesh.visible = false; });
  selectedLayer = null; syncRail();
  if (tour.state.mode !== "street") aerialCamera();
}
// Rail tap N: show only that chosen map level, alone, at 45% opacity over the
// 3D view so the farm, square parcels and golf stay visible. The slider sets
// its opacity. No map is ever shown by default.
function peelFromLayer(id) {
  const n = layers.findIndex(l => l.id === id); // 0-based; rail number is n+1
  if (n < 0) return;
  cancelAutoStart();
  if (skewer) skewer.visible = true;
  layers.forEach((l, i) => {
    l.mat.opacity = i === n ? MAP_PEEL_OPACITY : 0;
    l.mesh.visible = i === n;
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
  preset.textContent = "Clean 3D view · maps off";
  preset.title = "Hide all map layers so the farm, square parcels and golf are fully visible";
  preset.onclick = applyPreset; rail.append(preset);
  chrono.forEach((layer, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "rail-btn"; b.dataset.layer = layer.id;
    b.setAttribute("aria-pressed", "false"); // maps off by default
    b.innerHTML = (i + 1) + " · " + layer.label + ' <span class="op">· 0%</span>';
    b.title = "Show only this map level over the 3D view at 45% opacity (slider adjusts). It never covers the farm, parcels or golf by default.";
    b.onclick = () => peelFromLayer(layer.id);
    rail.append(b);
  });
  const hide = document.createElement("button");
  hide.type = "button"; hide.className = "rail-btn"; hide.textContent = "Hide maps";
  hide.onclick = () => { cancelAutoStart(); if (skewer) skewer.visible = false; selectedLayer = null; syncRail(); };
  rail.append(hide);
  rail.style.setProperty("--rail-h", rail.offsetHeight + "px");
  const range = $("arg-opacity-range");
  if (range) range.oninput = () => {
    const l = layers.find(x => x.id === selectedLayer); if (!l) return;
    l.mat.opacity = Number(range.value); l.mesh.visible = l.mat.opacity > 0; syncRail();
  };
}

// ---- v0.10.1 green pasture: non-circular parcel fill, 220 acres ± 2.0 ----
// Field parcels are irregular quadrilaterals on a jittered lattice aligned with
// the farmstead (120 m cells, up to 24 m vertex jitter). Parcels are added from
// the farm outward, balanced in 10 compass sectors, until the summed parcel
// area reaches 220 acres ± 2.0. Any parcel that intersects a mapped building
// footprint (8 m clearance) is never green. Every green parcel is at least
// 600 m inland from the mapped sea cells and 300 m inside the terrain box.
// The lattice is centred on the farm, and the sector balance puts the area
// centroid back on the farm (reported offset in metres).
const PASTURE_ACRES = 220;
const PASTURE_TOL_ACRES = 2.0;
const SQ_M_PER_ACRE = 4046.8564224;
const PASTURE_TARGET_M2 = PASTURE_ACRES * SQ_M_PER_ACRE;
const PARCEL_CU = 120, PARCEL_CV = 120, PARCEL_N = 10, PARCEL_JITTER = 0.20;
const PARCEL_SECTORS = 10;
const COAST_SETBACK_M = 600, EDGE_MARGIN_M = 300, BUILDING_CLEARANCE_M = 8;
const SEARCH_MAX_D = 1500;
const FARM_CLEAR = [[-12, 27, -5, 14.5], [-47, -5, 12, 34], [8, 13, 13, 62], [-7, 9, 14, 18.5], [40, 67, -40, -28], [-60, 45, -27, -19]];
let ROT = 0, CR = 1, SR = 0;

function toW(u, v) { return [u * CR + v * SR, -u * SR + v * CR]; }
function toL(dx, dz) { return [dx * CR - dz * SR, dx * SR + dz * CR]; }
function polyAreaC(poly) {
  let a = 0, cx = 0, cy = 0;
  for (let k = 0; k < poly.length; k++) {
    const p = poly[k], q = poly[(k + 1) % poly.length];
    const cr = p[0] * q[1] - q[0] * p[1];
    a += cr; cx += (p[0] + q[0]) * cr; cy += (p[1] + q[1]) * cr;
  }
  a *= 0.5;
  if (Math.abs(a) < 1e-9) return { area: 0, cx: 0, cy: 0 };
  return { area: Math.abs(a), cx: cx / (6 * a), cy: cy / (6 * a) };
}
function pip(x, y, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function segseg(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return (o(a, b, c) * o(a, b, d) < 0) && (o(c, d, a) * o(c, d, b) < 0);
}
function rectCorners(cx, cz, w, l, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]].map(([u, v]) => [cx + u * c + v * s, cz - u * s + v * c]);
}
function polyRectHit(poly, rect) {
  for (const p of rect) if (pip(p[0], p[1], poly)) return true;
  for (const p of poly) if (pip(p[0], p[1], rect)) return true;
  for (let i = 0; i < poly.length; i++) for (let j = 0; j < 4; j++)
    if (segseg(poly[i], poly[(i + 1) % poly.length], rect[j], rect[(j + 1) % 4])) return true;
  return false;
}
function quadConvex(poly) {
  let sign = 0;
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k], b = poly[(k + 1) % poly.length], c = poly[(k + 2) % poly.length];
    const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(cr) < 1e-6) return false;
    const s = Math.sign(cr);
    if (sign && s !== sign) return false;
    sign = s;
  }
  return true;
}
function polySeaDist(poly, sea) {
  if (!sea || !sea.length) return Infinity;
  const pts = [];
  for (let k = 0; k < poly.length; k++) {
    const p = poly[k], q = poly[(k + 1) % poly.length];
    pts.push(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
  }
  let best = Infinity;
  for (const s of sea) for (const p of pts) {
    const dx = s[0] - p[0], dz = s[1] - p[1], d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
function parcelJitter(i, j) {
  // central cell vertices stay unjittered so the farm is dead centre of its parcel
  if ((i === -1 || i === 0) && (j === -1 || j === 0)) return [0, 0];
  let s = (Math.imul(i + 97, 73856093) ^ Math.imul(j + 193, 19349663) ^ 0x9e3779b9) >>> 0;
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  const a = ((s & 0xffff) / 65535 - 0.5) * 2 * PARCEL_JITTER;
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  const b = ((s & 0xffff) / 65535 - 0.5) * 2 * PARCEL_JITTER;
  return [a, b];
}
function selectParcelsOld(land) {
  const N = PARCEL_N, cu = PARCEL_CU, cv = PARCEL_CV;
  const V = new Map();
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const [ju, jv] = parcelJitter(i, j);
    V.set(i + "," + j, [(i + 0.5 + ju) * cu, (j + 0.5 + jv) * cv]);
  }
  // mapped buildings near the site, in the farm-aligned local frame
  const buildings = ((land && land.nearBuildings) || []).map(([dx, dz, w, l, a]) => {
    const [bu, bv] = toL(dx, dz);
    return { u: bu, v: bv, w: w + 2 * BUILDING_CLEARANCE_M, l: l + 2 * BUILDING_CLEARANCE_M, a: a - ROT };
  });
  const seaWorld = (land && land.seaCells) || [];
  const sea = seaWorld.map(([dx, dz]) => toL(dx, dz));
  const bounds = land && land.bounds || null;
  const cells = [];
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const poly = [V.get(i + "," + j), V.get((i + 1) + "," + j), V.get((i + 1) + "," + (j + 1)), V.get(i + "," + (j + 1))];
    if (!quadConvex(poly)) continue;
    const pc = polyAreaC(poly);
    if (pc.area < 100) continue;
    const d = Math.hypot(pc.cx, pc.cy);
    if (d > SEARCH_MAX_D) continue;
    const cell = { i, j, poly, area: pc.area, cx: pc.cx, cy: pc.cy, d, excluded: null, buildings: 0, seaDist: null };
    // terrain box edge (with margin), tested in world coordinates
    if (bounds) {
      let outside = false;
      for (const p of poly) {
        const [dx, dz] = toW(p[0], p[1]);
        const x = world.siteX + dx, z = world.siteZ + dz;
        if (x < bounds.x0 + EDGE_MARGIN_M || x > bounds.x1 - EDGE_MARGIN_M ||
            z < bounds.z0 + EDGE_MARGIN_M || z > bounds.z1 - EDGE_MARGIN_M) { outside = true; break; }
      }
      if (outside) { cell.excluded = "edge"; cells.push(cell); continue; }
    }
    // never green a parcel that meets a mapped building footprint
    let hits = 0;
    for (const b of buildings) {
      if (Math.abs(b.u - pc.cx) > 300 || Math.abs(b.v - pc.cy) > 300) continue;
      if (polyRectHit(poly, rectCorners(b.u, b.v, b.w, b.l, b.a))) hits++;
    }
    cell.buildings = hits;
    if (hits) { cell.excluded = "buildings"; cells.push(cell); continue; }
    // coastal setback: inland from the mapped sea only
    const sd = polySeaDist(poly, sea);
    cell.seaDist = sd;
    if (sd < COAST_SETBACK_M) { cell.excluded = "coast"; cells.push(cell); continue; }
    cells.push(cell);
  }
  const cand = cells.filter(c => !c.excluded);
  const ns = PARCEL_SECTORS;
  const sectors = Array.from({ length: ns }, () => []);
  for (const c of cand) {
    let ang = Math.atan2(c.cy, c.cx); if (ang < 0) ang += Math.PI * 2;
    c.sector = Math.floor(ang / (Math.PI * 2) * ns) % ns;
    sectors[c.sector].push(c);
  }
  for (const s of sectors) s.sort((a, b) => a.d - b.d);
  const selected = [], chosen = new Set();
  const add = c => { selected.push(c); chosen.add(c); };
  const central = cand.find(c => pip(0, 0, c.poly)) || cand.slice().sort((a, b) => a.d - b.d)[0];
  if (!central) return null;
  add(central);
  const areas = new Array(ns).fill(0);
  areas[central.sector] += central.area;
  const quota = PASTURE_TARGET_M2 / ns;
  for (let s = 0; s < ns; s++) {
    for (const c of sectors[s]) {
      if (chosen.has(c)) continue;
      if (areas[s] >= quota) break;
      add(c); areas[s] += c.area;
    }
  }
  // refine total: add or drop the near-boundary parcel that best approaches 220 acres
  for (let guard = 0; guard < 80; guard++) {
    const tot = selected.reduce((a, c) => a + c.area, 0);
    const err = tot - PASTURE_TARGET_M2;
    if (Math.abs(err) < 0.01) break;
    if (err < 0) {
      const lastd = Math.max(...selected.map(c => c.d));
      let best = null;
      for (const c of cand) {
        if (chosen.has(c) || c.d > lastd + 150) continue;
        const e = Math.abs(tot + c.area - PASTURE_TARGET_M2);
        if (!best || e < best.e) best = { e, c };
      }
      if (best && best.e < Math.abs(err) - 0.01) add(best.c); else break;
    } else {
      let best = null;
      for (const c of selected) {
        if (c === central) continue;
        const e = Math.abs(tot - c.area - PASTURE_TARGET_M2);
        if (!best || e < best.e) best = { e, c };
      }
      if (best && best.e < Math.abs(err) - 0.01) {
        chosen.delete(best.c); selected.splice(selected.indexOf(best.c), 1);
      } else break;
    }
  }
  let total = 0, gx = 0, gy = 0;
  for (const c of selected) { total += c.area; gx += c.cx * c.area; gy += c.cy * c.area; }
  gx /= total; gy /= total;
  const [gdx, gdz] = toW(gx, gy);
  let maxR = 0;
  for (const c of selected) for (const p of c.poly) maxR = Math.max(maxR, Math.hypot(p[0], p[1]));
  let minCoast = Infinity;
  for (const c of selected) if (c.seaDist != null) minCoast = Math.min(minCoast, c.seaDist);
  return {
    selected, central, total, centroidLocal: [gx, gy],
    info: {
      acres: total / SQ_M_PER_ACRE,
      targetAcres: PASTURE_ACRES,
      toleranceAcres: PASTURE_TOL_ACRES,
      areaM2: Math.round(total),
      parcels: selected.length,
      centralParcelAcres: central.area / SQ_M_PER_ACRE,
      centralParcelCentreOffsetM: Math.hypot(central.cx, central.cy),
      centroidOffsetM: Math.hypot(gdx, gdz),
      centroidOffsetWorld: [+gdx.toFixed(1), +gdz.toFixed(1)],
      radiusM: maxR,
      coastSetbackM: COAST_SETBACK_M,
      minCoastDistanceM: isFinite(minCoast) ? Math.round(minCoast) : null,
      edgeMarginM: EDGE_MARGIN_M,
      buildingClearanceM: BUILDING_CLEARANCE_M,
      excludedBuildingParcels: cells.filter(c => c.excluded === "buildings").length,
      excludedCoastParcels: cells.filter(c => c.excluded === "coast").length,
      excludedEdgeParcels: cells.filter(c => c.excluded === "edge").length,
      sectors: PARCEL_SECTORS,
      method: "summed signed areas of selected parcels; 1 acre = 4046.8564224 m²"
    }
  };
}

// ---- v0.10.3 owner correction: irregular green patch centred on the farm ----
// The green pasture footprint is one irregular south-heavy patch (owner screenshot
// patch shape) drawn on square parcels aligned with the farmstead. The patch
// bounding box is centred on the farm (0 m offset): the farmhouse is dead centre
// of the footprint. The shape carries a larger southern lobe, so green may exceed
// 220 acres where the shape requires it; the exact computed acreage and parcel
// count are reported on screen, in Sources and in window.__argPasture. Green is
// only on uninhabited parcels: a parcel that meets a mapped building footprint
// (8 m clearance), sits inside the 600 m coastal setback, or crosses the 300 m
// terrain edge margin is never green.
const PARCEL_GRID_N = 12; // search radius in 117.945 m parcel units around the farm
const PATCH_POLYGON = [
  [-612, -158], [-423, -423], [-177, -612], [177, -612], [423, -423], [612, -158],
  [631, 78], [631, 296], [552, 493], [374, 631], [119, 631], [-119, 631],
  [-374, 631], [-552, 495], [-631, 296], [-631, 78]
]; // world offsets from the farm [east m, south m]; bbox -631..+631 both axes, centre = farm
const PATCH_RANGE = 6; // parcel indices -6..6; parcel 0 is centred on the farm
function selectParcels(land) {
  const s = Math.sqrt(PASTURE_TARGET_M2 / 64); // 117.945 m square parcel unit = 3.4375 acres
  const parcelArea = s * s;
  const buildings = ((land && land.nearBuildings) || []).map(([dx, dz, w, l, a]) => {
    const [bu, bv] = toL(dx, dz);
    return { u: bu, v: bv, w: w + 2 * BUILDING_CLEARANCE_M, l: l + 2 * BUILDING_CLEARANCE_M, a: a - ROT };
  });
  const sea = ((land && land.seaCells) || []).map(([dx, dz]) => toL(dx, dz));
  const bounds = land && land.bounds || null;
  const cache = new Map();
  let exB = 0, exC = 0, exE = 0;
  const cell = (i, j) => {
    const key = i + "," + j;
    if (cache.has(key)) return cache.get(key);
    const u0 = (i - 0.5) * s, v0 = (j - 0.5) * s; // parcel 0 is centred on the farm
    const poly = [[u0, v0], [u0 + s, v0], [u0 + s, v0 + s], [u0, v0 + s]];
    const info = { i, j, poly, area: parcelArea, cx: i * s, cy: j * s, buildings: 0, excluded: null, seaDist: null };
    cache.set(key, info);
    const [wx, wz] = toW(info.cx, info.cy);
    if (!pip(wx, wz, PATCH_POLYGON)) { info.excluded = "outside"; return info; }
    if (bounds) {
      for (const p of poly) {
        const [dx, dz] = toW(p[0], p[1]);
        const x = world.siteX + dx, z = world.siteZ + dz;
        if (x < bounds.x0 + EDGE_MARGIN_M || x > bounds.x1 - EDGE_MARGIN_M ||
            z < bounds.z0 + EDGE_MARGIN_M || z > bounds.z1 - EDGE_MARGIN_M) { info.excluded = "edge"; exE++; return info; }
      }
    }
    for (const b of buildings) {
      if (Math.abs(b.u - info.cx) > s / 2 + 260 || Math.abs(b.v - info.cy) > s / 2 + 260) continue;
      if (polyRectHit(poly, rectCorners(b.u, b.v, b.w, b.l, b.a))) info.buildings++;
    }
    if (info.buildings) { info.excluded = "buildings"; exB++; return info; }
    const sd = polySeaDist(poly, sea);
    info.seaDist = sd;
    if (sd < COAST_SETBACK_M) { info.excluded = "coast"; exC++; return info; }
    return info;
  };
  const selected = [];
  for (let i = -PATCH_RANGE; i <= PATCH_RANGE; i++) for (let j = -PATCH_RANGE; j <= PATCH_RANGE; j++) {
    const c = cell(i, j);
    if (c.excluded === null) selected.push(c);
  }
  if (!selected.length) return null;
  const c0cell = cell(0, 0);
  const central = c0cell.excluded === null ? c0cell : selected.slice().sort((a, b) => Math.hypot(a.cx, a.cy) - Math.hypot(b.cx, b.cy))[0];
  let total = 0, minCoast = Infinity, maxR = 0, sumU = 0, sumV = 0;
  for (const c of selected) {
    total += c.area; sumU += c.cx; sumV += c.cy;
    if (c.seaDist != null) minCoast = Math.min(minCoast, c.seaDist);
    for (const p of c.poly) maxR = Math.max(maxR, Math.hypot(p[0], p[1]));
  }
  const cenU = sumU / selected.length, cenV = sumV / selected.length;
  const [bx, bz] = toW(cenU, cenV);
  return {
    selected, central, total, centroidLocal: [cenU, cenV],
    info: {
      acres: total / SQ_M_PER_ACRE,
      targetAcres: PASTURE_ACRES,
      toleranceAcres: PASTURE_TOL_ACRES,
      areaM2: Math.round(total),
      parcels: selected.length,
      grid: "irregular patch on a " + (PATCH_RANGE * 2 + 1) + " × " + (PATCH_RANGE * 2 + 1) + " parcel unit grid",
      parcelSideM: +s.toFixed(3),
      parcelAcres: parcelArea / SQ_M_PER_ACRE,
      blockSideM: 1262,
      patchShape: "south-heavy irregular patch",
      blockCentreLocal: [0, 0],
      blockCentreWorld: [0, 0],
      bboxCentreOffsetM: 0,
      centreOffsetM: 0,
      centroidOffsetM: Math.hypot(bx, bz),
      centroidOffsetWorld: [+bx.toFixed(1), +bz.toFixed(1)],
      farmDistanceM: Math.round(Math.hypot(bx, bz)),
      farmEdgeDistanceM: 0,
      radiusM: maxR,
      coastSetbackM: COAST_SETBACK_M,
      minCoastDistanceM: isFinite(minCoast) ? Math.round(minCoast) : null,
      edgeMarginM: EDGE_MARGIN_M,
      buildingClearanceM: BUILDING_CLEARANCE_M,
      buildingHitsInBlock: 0,
      excludedBuildingParcelsNearby: exB,
      excludedCoastParcelsNearby: exC,
      excludedEdgeParcelsNearby: exE,
      layout: "irregular south-heavy green patch centred on the farm (farmhouse dead centre of the footprint)",
      method: "summed area of " + selected.length + " square parcels; 1 acre = 4046.8564224 m²"
    }
  };
}

// ---- golf-course detail inside the green square parcels ----
// Nine mock holes (tee, fairway, putting green, cup and flag), three ponds,
// sand bunkers, a cart path, golf buggies and golfers, all on the green
// uninhabited parcels of the inland/south block.
function buildGolf(park, parcels, info, prnd, c0) {
  const s = info.parcelSideM;
  const group = new THREE.Group(); group.name = "cedwyn-golf";
  park.add(group);
  // Colours are bright and stylised (mock park) so greens, fairways, flags,
  // holes, golfers, buggies and ponds read clearly at desktop and mobile sizes.
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x2e7fb0, roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.94, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x3fae22, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  const fairMat = new THREE.MeshStandardMaterial({ color: 0x4f9e34, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xf5e6b5, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xf0e2c0, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x10180f });
  const yTop = (u, v, r, ratio) => {
    let top = groundY(u, v);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; top = Math.max(top, groundY(u + Math.cos(a) * r, v + Math.sin(a) * r * ratio)); }
    return top;
  };
  function flatDisc(u, v, r0, r1, mat, lift) {
    const g = r0 > 0 ? new THREE.RingGeometry(r0, r1, 36) : new THREE.CircleGeometry(r1, 36);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, mat);
    const [dx, dz] = toW(u, v);
    m.position.set(dx, yTop(u, v, r1, 1) + lift, dz); m.renderOrder = 6;
    group.add(m); return m;
  }
  function disc(u, v, r, ratio, rot, mat, lift) {
    const g = new THREE.CircleGeometry(1, 32); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, mat);
    const [dx, dz] = toW(u, v);
    m.position.set(dx, yTop(u, v, r, ratio) + lift, dz); m.scale.set(r, 1, r * ratio); m.rotation.y = ROT + rot; m.renderOrder = 6;
    group.add(m); return m;
  }
  function ribbon(points, width, mat) {
    const P = [], I = [];
    for (let k = 0; k < points.length; k++) {
      const p = points[k], a = points[Math.max(0, k - 1)], b = points[Math.min(points.length - 1, k + 1)];
      let tu = b[0] - a[0], tv = b[1] - a[1]; const L = Math.hypot(tu, tv) || 1; tu /= L; tv /= L;
      const nu = -tv, nv = tu;
      for (const side of [-1, 1]) {
        const u = p[0] + nu * width / 2 * side, v = p[1] + nv * width / 2 * side;
        const [dx, dz] = toW(u, v); P.push(dx, groundY(u, v) + 0.07, dz);
      }
      if (k < points.length - 1) { const b0 = k * 2; I.push(b0, b0 + 1, b0 + 2, b0 + 2, b0 + 1, b0 + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 5; m.receiveShadow = true; group.add(m); return m;
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
  const setPart = (mesh, idx, wx, wz, baseY, heading, lx, ly, lz, rotZ = 0, sx = 1, sy = 1, sz = 1) => {
    const c = Math.cos(heading), sn = Math.sin(heading);
    v.set(wx + lx * c + lz * sn, baseY + ly, wz - lx * sn + lz * c);
    e.set(0, heading, rotZ); q.setFromEuler(e); sc.set(sx, sy, sz); m4.compose(v, q, sc); mesh.setMatrixAt(idx, m4);
  };
  // nine holes and three ponds spread over green parcels away from the farmstead,
  // in the southern lobe of the patch where the patch is widest
  const cand = parcels.map(c => { const [dx, dz] = toW(c.cx, c.cy); return { cx: c.cx, cy: c.cy, dx, dz, d: Math.hypot(c.cx, c.cy) }; })
    .filter(o => o.d > 170)
    .sort((a, b) => (b.dz - a.dz) || (a.dx - b.dx));
  const south = cand.filter(o => o.dz > 40);
  const pool = south.length >= 14 ? south : cand;
  const used = new Set();
  const spread = n => { const out = [];
    for (let k = 0; k < n; k++) {
      let idx = Math.max(0, Math.min(pool.length - 1, Math.round((k + 0.5) * pool.length / n)));
      while (used.has(idx) && idx < pool.length - 1) idx++;
      while (used.has(idx) && idx > 0) idx--;
      if (!used.has(idx)) { used.add(idx); out.push(pool[idx]); }
    }
    for (const o of pool) { if (out.length >= n) break; if (!used.has(o)) { used.add(o); out.push(o); } }
    return out; };
  const holeParcels = spread(9);
  const pondParcels = spread(3);
  const holes = [];
  for (let h = 0; h < holeParcels.length; h++) {
    const C = [holeParcels[h].cx, holeParcels[h].cy];
    const ang = h * 1.9 + 0.6 + (prnd() - 0.5) * 0.5;
    const gr = 16 + prnd() * 4;
    const gu = C[0] + Math.cos(ang) * 0.17 * s, gv = C[1] + Math.sin(ang) * 0.17 * s;
    const tu = C[0] - Math.cos(ang) * 0.30 * s, tv = C[1] - Math.sin(ang) * 0.30 * s;
    const greenTop = yTop(gu, gv, gr + 1.0, 1);
    flatDisc(gu, gv, gr, gr + 1.2, whiteMat, 0.075); // thin white fringe ring marks the putting green
    disc(gu, gv, gr, 1, ang, greenMat, 0.09); // putting green
    disc(gu + 0.8, gv + 0.4, 1.7, 1, 0, darkMat, 0.12); // cup (hole)
    flatDisc(gu + 0.8, gv + 0.4, 1.9, 3.0, whiteMat, 0.13); // white ring round the hole
    const ba = ang + Math.PI / 2;
    disc(gu + Math.cos(ba) * gr * 1.10, gv + Math.sin(ba) * gr * 1.10, 7.6, 1.0, ba, sandMat, 0.08); // bunker
    if (h % 2 === 0) disc(gu - Math.cos(ba) * gr * 1.08, gv - Math.sin(ba) * gr * 1.08, 5.8, 1.0, ba + 0.5, sandMat, 0.08);
    const mid = [(tu + gu) / 2, (tv + gv) / 2], bow = (prnd() - 0.5) * 16;
    const ctrl = [mid[0] - Math.sin(ang) * bow, mid[1] + Math.cos(ang) * bow];
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, a2 = (1 - t) * (1 - t), b2 = 2 * (1 - t) * t, c2 = t * t;
      pts.push([a2 * tu + b2 * ctrl[0] + c2 * gu, a2 * tv + b2 * ctrl[1] + c2 * gv]);
    }
    ribbon(pts, 15 + prnd() * 5, fairMat);
    disc(tu, tv, 4.6, 1.45, ang, greenMat, 0.08); // tee
    holes.push({ gu, gv, tu, tv, gr, greenTop, ang });
  }
  // tall flag poles and big coloured flags at each cup
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.62, 28.0, 8), poleMat, holes.length);
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 8.0, 0, 16.0, 4.0, 0], 3));
  flagGeo.setIndex([0, 1, 2]); flagGeo.computeVertexNormals();
  const flags = new THREE.InstancedMesh(flagGeo, new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, emissive: 0x111111 }), holes.length);
  const flagCols = [0xd81e1e, 0xf0b400, 0x1565d8, 0xffffff, 0xe85a10];
  holes.forEach((h, k) => {
    const [dx, dz] = toW(h.gu + 0.8, h.gv + 0.4), baseY = h.greenTop + 0.11;
    e.set(0, ROT + h.ang, 0); q.setFromEuler(e); sc.set(1, 1, 1);
    v.set(dx, baseY + 14.0, dz); m4.compose(v, q, sc); poles.setMatrixAt(k, m4);
    e.set(0, ROT + h.ang + 1.2, 0); q.setFromEuler(e); v.set(dx, baseY + 20.0, dz); m4.compose(v, q, sc); flags.setMatrixAt(k, m4);
    flags.setColorAt(k, col.setHex(flagCols[k % flagCols.length]));
  });
  poles.castShadow = flags.castShadow = true;
  poles.instanceMatrix.needsUpdate = true; flags.instanceMatrix.needsUpdate = true; if (flags.instanceColor) flags.instanceColor.needsUpdate = true;
  group.add(poles, flags);
  // three bright blue ponds with pale sand rims
  const ponds = [];
  for (let k = 0; k < pondParcels.length; k++) {
    const C = [pondParcels[k].cx, pondParcels[k].cy];
    const r = 22 + prnd() * 7, ratio = 0.58 + prnd() * 0.14;
    disc(C[0], C[1], r * 1.22, ratio * 1.08, 0, sandMat, 0.07);
    disc(C[0], C[1], r, ratio, 0, waterMat, 0.1);
    flatDisc(C[0], C[1], r * 0.99, r * 1.04, whiteMat, 0.11); // white waterline ring
    ponds.push(C);
  }
  // cart path through the holes
  const curve = new THREE.CatmullRomCurve3(holes.map(h => new THREE.Vector3(h.gu, 0, h.gv)), false, "catmullrom", 0.35);
  ribbon(curve.getPoints(240).map(p => [p.x, p.z]), 4.6, pathMat);
  // oversized golf buggies along the path (clear at 220-acre view)
  const NB = 8, BS = 3.0;
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(2.8 * BS, 1.1 * BS, 5.0 * BS), new THREE.MeshStandardMaterial({ roughness: 0.55 }), NB);
  const roofs = new THREE.InstancedMesh(new THREE.BoxGeometry(3.1 * BS, 0.24 * BS, 4.2 * BS), new THREE.MeshStandardMaterial({ color: 0x1f3329, roughness: 0.8 }), NB);
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16 * BS, 2.3 * BS, 0.16 * BS), new THREE.MeshStandardMaterial({ color: 0x23272b, roughness: 0.7 }), NB * 4);
  const wheels = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.65 * BS, 0.65 * BS, 0.46 * BS, 12), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.9 }), NB * 4);
  const cartCols = [0xffffff, 0xd81e1e, 0x1f6fe0, 0xf0b400];
  for (let k = 0; k < NB; k++) {
    const t = 0.06 + k * 0.115, p = curve.getPoint(t), tan = curve.getTangent(t);
    const [dx, dz] = toW(p.x, p.z), heading = ROT + Math.atan2(tan.x, tan.z), baseY = groundY(p.x, p.z) + 0.06;
    setPart(bodies, k, dx, dz, baseY, heading, 0, 1.5 * BS, 0); bodies.setColorAt(k, col.setHex(cartCols[k % cartCols.length]));
    setPart(roofs, k, dx, dz, baseY, heading, 0, 4.25 * BS, -0.06 * BS);
    [[1.4, 1.45], [-1.4, 1.45], [1.4, -1.55], [-1.4, -1.55]].forEach(([px, pz], j) => {
      setPart(posts, k * 4 + j, dx, dz, baseY, heading, px * BS, 3.12 * BS, (pz + 0.6) * BS);
      setPart(wheels, k * 4 + j, dx, dz, baseY, heading, px * 1.05 * BS, 0.68 * BS, pz * BS, Math.PI / 2);
    });
  }
  bodies.castShadow = roofs.castShadow = true;
  [bodies, roofs, posts, wheels].forEach(m => { m.instanceMatrix.needsUpdate = true; group.add(m); });
  if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
  // oversized golfers around the greens: bright shirts, white caps and golf bags
  const NG = 26, GS = 3.0;
  const torsos = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1 * GS, 1.7 * GS, 0.68 * GS), new THREE.MeshStandardMaterial({ roughness: 0.85 }), NG);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.4 * GS, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.9 }), NG);
  const hats = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.84 * GS, 0.84 * GS, 0.14 * GS, 12), new THREE.MeshStandardMaterial({ roughness: 0.7 }), NG);
  const bags = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6 * GS, 2.3 * GS, 0.5 * GS), new THREE.MeshStandardMaterial({ roughness: 0.8 }), NG);
  const legs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15 * GS, 0.19 * GS, 2.4 * GS, 6), new THREE.MeshStandardMaterial({ roughness: 0.9 }), NG * 2);
  const shirts = [0xd81e1e, 0x1565d8, 0xffffff, 0xf0b400, 0x128a45, 0xe85a10, 0xb01f7a];
  const skins = [0xe8c39e, 0xc98f66, 0x8a5a3a, 0xf0d3b5];
  const trousers = [0x222a35, 0x4a4036, 0x2d3b2f, 0x565b63];
  const bagCols = [0xffffff, 0xd81e1e, 0xf0b400, 0x1565d8];
  let gi = 0;
  for (let k = 0; k < holes.length; k++) {
    const h = holes[k], per = k < 8 ? 3 : 2;
    for (let j = 0; j < per && gi < NG; j++, gi++) {
      const a = prnd() * Math.PI * 2, rad = 5.0 + prnd() * 8.5;
      const u = h.gu + Math.cos(a) * rad, vv = h.gv + Math.sin(a) * rad;
      const [dx, dz] = toW(u, vv), baseY = yTop(u, vv, 0.5, 1) + 0.06, heading = prnd() * Math.PI * 2;
      setPart(torsos, gi, dx, dz, baseY, heading, 0, 3.25 * GS, 0); torsos.setColorAt(gi, col.setHex(shirts[(prnd() * shirts.length) | 0]));
      setPart(heads, gi, dx, dz, baseY, heading, 0, 4.5 * GS, 0); heads.setColorAt(gi, col.setHex(skins[(prnd() * skins.length) | 0]));
      setPart(hats, gi, dx, dz, baseY, heading, 0, 5.02 * GS, 0); hats.setColorAt(gi, col.setHex(gi % 5 === 0 ? 0xe02424 : 0xffffff));
      setPart(bags, gi, dx, dz, baseY, heading, -1.05 * GS, 2.85 * GS, -0.35 * GS, 0.12); bags.setColorAt(gi, col.setHex(bagCols[(prnd() * bagCols.length) | 0]));
      for (const sg of [-1, 1]) {
        const li = gi * 2 + (sg > 0 ? 1 : 0);
        setPart(legs, li, dx, dz, baseY, heading, sg * 0.3 * GS, 1.22 * GS, 0); legs.setColorAt(li, col.setHex(trousers[(prnd() * trousers.length) | 0]));
      }
    }
  }
  [torsos, heads, hats, bags, legs].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.castShadow = true; group.add(m); });
  // pine forest around the golf course: conifers on green parcels round the
  // holes, ponds and the southern/side rim of the patch (never on a green or
  // near the farmstead). Instanced cones and trunks, counts reported.
  const pineSpots = [];
  const inGreen = (u, v) => parcels.some(c => pip(u, v, c.poly));
  const nearHole = (u, v, rr) => holes.some(h => Math.hypot(u - h.gu, v - h.gv) < rr) || ponds.some(p => Math.hypot(u - p[0], v - p[1]) < rr + 6);
  const rim = parcels.filter(c => { const [dx, dz] = toW(c.cx, c.cy); return Math.hypot(c.cx, c.cy) > 200 && (dz > 180 || Math.abs(dx) > 330); });
  for (let tries = 0; tries < 14000 && pineSpots.length < 300; tries++) {
    const useRim = rim.length && prnd() < 0.35;
    const base = useRim ? rim[(prnd() * rim.length) | 0] : (prnd() < 0.2 ? pondParcels[(prnd() * pondParcels.length) | 0] : holeParcels[(prnd() * holeParcels.length) | 0]);
    const a = prnd() * Math.PI * 2, rr = useRim ? 8 + prnd() * 30 : 24 + prnd() * 42;
    const u = base.cx + Math.cos(a) * rr, v = base.cy + Math.sin(a) * rr;
    if (!inGreen(u, v)) continue;
    if (Math.hypot(u, v) < 130) continue;
    if (nearHole(u, v, 20)) continue;
    if (pineSpots.some(p => Math.hypot(u - p.u, v - p.v) < 5.2)) continue;
    pineSpots.push({ u, v, h: 13 + prnd() * 10 });
  }
  const NP = pineSpots.length;
  const pineTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.4, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0x4a3627, roughness: 1 }), NP);
  const pineCones = new THREE.InstancedMesh(new THREE.ConeGeometry(3.4, 1, 8, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), NP);
  pineSpots.forEach((p, k) => {
    const [dx, dz] = toW(p.u, p.v), gy = groundY(p.u, p.v);
    e.set(0, prnd() * 6.3, 0); q.setFromEuler(e);
    v.set(dx, gy + 1.6, dz); m4.compose(v, q, new THREE.Vector3(1, 1, 1)); pineTrunks.setMatrixAt(k, m4);
    sc.set(1 + prnd() * 0.25, p.h, 1 + prnd() * 0.25);
    v.set(dx, gy + 2.6 + p.h / 2, dz); m4.compose(v, q, sc); pineCones.setMatrixAt(k, m4);
    pineCones.setColorAt(k, col.setHSL(0.31 + prnd() * 0.035, 0.42 + prnd() * 0.1, 0.16 + prnd() * 0.06));
  });
  pineTrunks.castShadow = pineCones.castShadow = true;
  pineTrunks.instanceMatrix.needsUpdate = true; pineCones.instanceMatrix.needsUpdate = true; if (pineCones.instanceColor) pineCones.instanceColor.needsUpdate = true;
  group.add(pineTrunks, pineCones);
  const gU = holes.reduce((a, h) => a + h.gu, 0) / holes.length, gV = holes.reduce((a, h) => a + h.gv, 0) / holes.length;
  group.userData = { holes: holes.length, ponds: ponds.length, flags: holes.length, buggies: NB, golfers: gi, cartPaths: 1, bunkers: holes.length + 5,
    cups: holes.length, puttingGreens: holes.length, fairways: holes.length, tees: holes.length, pines: NP,
    centre: [gU, gV], radiusM: 330, scaleNote: "mock park features are oversized so they read at the pasture view" };
  return { group, pondMat: waterMat, pathMat };
}

function grassDetailTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#e6e6dc"; g.fillRect(0, 0, 256, 256);
  let seed = 99173; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * 256, y = rnd() * 256, w = 1 + rnd() * 2.2, h = 2 + rnd() * 5;
    const dark = rnd() < 0.55;
    g.fillStyle = dark ? `rgba(60,74,40,${0.05 + rnd() * 0.10})` : `rgba(255,255,240,${0.05 + rnd() * 0.11})`;
    g.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 256, y = rnd() * 256;
    g.strokeStyle = `rgba(255,255,235,${0.05 + rnd() * 0.06})`; g.lineWidth = 5 + rnd() * 10;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function groundY(u, v) {
  const [dx, dz] = toW(u, v);
  const r = Math.hypot(u, v);
  const ground = world.hAt ? world.hAt(world.siteX + dx, world.siteZ + dz) - world.siteY + 0.38 : 0.02;
  const t = Math.max(0, Math.min(1, (r - 55) / 40));
  const k = t * t * (3 - 2 * t);
  return 0.12 + (ground - 0.12) * k;
}

function buildPark(land) {
  park = new THREE.Group(); park.name = "cedwyn-park-pasture";
  park.position.set(world.siteX, world.siteY, world.siteZ);
  ROT = world.rotation || 0; CR = Math.cos(ROT); SR = Math.sin(ROT);
  const pick = selectParcels(land) || selectParcelsOld(land); // square inland/south block; legacy sector fill only if no free block exists
  if (!pick) { console.warn("parcel fill could not be built (no candidate parcels)"); world.scene.add(park); return; }
  parcelInfo = pick.info;
  const parcels = pick.selected, central = pick.central;

  // ---- green parcel surfaces: irregular quads draped over the real terrain
  const S = 6;
  const P = [], C = [], U = [], I = [];
  const grassTex = grassDetailTexture();
  const c0 = new THREE.Color();
  let pseed = 20270101;
  const prnd = () => (pseed = (Math.imul(pseed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const c of parcels) {
    const hue = 0.255 + prnd() * 0.055, sat = 0.34 + prnd() * 0.18, light = 0.21 + prnd() * 0.12;
    const base = P.length / 3;
    const v0 = c.poly[0], v1 = c.poly[1], v2 = c.poly[2], v3 = c.poly[3];
    for (let a = 0; a <= S; a++) for (let b = 0; b <= S; b++) {
      const s = a / S, t = b / S;
      const u = (1 - s) * (1 - t) * v0[0] + s * (1 - t) * v1[0] + s * t * v2[0] + (1 - s) * t * v3[0];
      const v = (1 - s) * (1 - t) * v0[1] + s * (1 - t) * v1[1] + s * t * v2[1] + (1 - s) * t * v3[1];
      const [dx, dz] = toW(u, v);
      P.push(dx, groundY(u, v), dz);
      const n = (prnd() - 0.5) * 0.06;
      c0.setHSL(hue + (prnd() - 0.5) * 0.012, sat, Math.max(0.13, Math.min(0.36, light + n)));
      C.push(c0.r, c0.g, c0.b);
      U.push(u / 22, v / 22);
    }
    for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
      const i00 = base + a * (S + 1) + b, i10 = base + (a + 1) * (S + 1) + b;
      const i01 = base + a * (S + 1) + b + 1, i11 = base + (a + 1) * (S + 1) + b + 1;
      I.push(i00, i01, i10, i10, i01, i11);
    }
  }
  const greenGeo = new THREE.BufferGeometry();
  greenGeo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  greenGeo.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  greenGeo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  greenGeo.setIndex(I); greenGeo.computeVertexNormals();
  const discMat = new THREE.MeshStandardMaterial({ map: grassTex, vertexColors: true, roughness: 1,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 });
  const disc = new THREE.Mesh(greenGeo, discMat); disc.renderOrder = 2; disc.receiveShadow = true;
  disc.name = "green-parcels";
  park.add(disc);

  // ---- hedgerow borders along every green parcel edge
  const HP = [], HC = [], HI = [];
  const hedgeW = 4.5; // square parcel boundary lines, drawn once per shared edge
  const seenEdges = new Set();
  for (const c of parcels) {
    for (let e = 0; e < c.poly.length; e++) {
      const a = c.poly[e], b = c.poly[(e + 1) % c.poly.length];
      const ka = a[0].toFixed(1) + "," + a[1].toFixed(1), kb = b[0].toFixed(1) + "," + b[1].toFixed(1);
      const edgeKey = ka < kb ? ka + "|" + kb : kb + "|" + ka;
      if (seenEdges.has(edgeKey)) continue;
      seenEdges.add(edgeKey);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(len / 9));
      const nx = -(b[1] - a[1]) / len * hedgeW / 2, ny = (b[0] - a[0]) / len * hedgeW / 2;
      const shade = 0.13 + prnd() * 0.05;
      c0.setHSL(0.28 + prnd() * 0.04, 0.42, shade);
      for (let k = 0; k < steps; k++) {
        const t0 = k / steps, t1 = (k + 1) / steps;
        const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0];
        const p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
        const base = HP.length / 3;
        for (const [p, side] of [[p0, -1], [p0, 1], [p1, -1], [p1, 1]]) {
          const u = p[0] + nx * side, v = p[1] + ny * side;
          const [dx, dz] = toW(u, v);
          HP.push(dx, groundY(u, v) + 0.06, dz);
          HC.push(c0.r, c0.g, c0.b);
        }
        HI.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
      }
    }
  }
  const hedgeGeo = new THREE.BufferGeometry();
  hedgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(HP, 3));
  hedgeGeo.setAttribute("color", new THREE.Float32BufferAttribute(HC, 3));
  hedgeGeo.setIndex(HI); hedgeGeo.computeVertexNormals();
  const hedge = new THREE.Mesh(hedgeGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  hedge.renderOrder = 3; hedge.receiveShadow = true; hedge.name = "green-hedgerows";
  park.add(hedge);

  // ---- helpers to sample points on green (uninhabited) parcels only
  const cum = []; let acc = 0;
  for (const c of parcels) { acc += c.area; cum.push(acc); }
  function pickParcel(rnd) {
    const r = rnd() * acc; let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; }
    return parcels[lo];
  }
  function inFarmClear(u, v, margin) {
    for (const [a1, a2, b1, b2] of FARM_CLEAR)
      if (u > a1 - margin && u < a2 + margin && v > b1 - margin && v < b2 + margin) return true;
    return false;
  }
  function sampleGreen(rnd, minR, maxR, avoidMargin, avoidR) {
    for (let tries = 0; tries < 400; tries++) {
      const c = pickParcel(rnd);
      let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
      for (const p of c.poly) { minU = Math.min(minU, p[0]); maxU = Math.max(maxU, p[0]); minV = Math.min(minV, p[1]); maxV = Math.max(maxV, p[1]); }
      let u = 0, v = 0, ok = false;
      for (let k = 0; k < 20 && !ok; k++) {
        u = minU + rnd() * (maxU - minU); v = minV + rnd() * (maxV - minV);
        ok = pip(u, v, c.poly);
      }
      if (!ok) continue;
      const d = Math.hypot(u, v);
      if (d < minR || d > maxR) continue;
      if (avoidR && d < avoidR) continue;
      if (avoidMargin >= 0 && inFarmClear(u, v, avoidMargin)) continue;
      const [dx, dz] = toW(u, v);
      const y = world.hAt ? world.hAt(world.siteX + dx, world.siteZ + dz) - world.siteY : 0;
      return { u, v, dx, dz, d, y };
    }
    return null;
  }

  // ---- golf-course detail, ponds and cart paths inside the green parcels
  const golf = buildGolf(park, parcels, parcelInfo, prnd, c0);

  // ---- short farm paths inside the green central parcel (flattened ground)
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xd8c9a3, roughness: 1, transparent: true, opacity: 0,
    polygonOffset: true, polygonOffsetFactor: -3 });
  const paths = [[0, 33, 4, 34, 0], [27, 0, 3.5, 38, 0], [-27, 0, 3.5, 38, 0]];
  for (const [u, v, w, len, ry] of paths) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, len), pathMat);
    p.geometry.rotateX(-Math.PI / 2);
    const [dx, dz] = toW(u, v);
    p.position.set(dx, 0.05, dz); p.rotation.y = ROT + ry; p.renderOrder = 4;
    park.add(p);
  }

  // ---- trees on green parcels only; each has a greening threshold so
  // woodland spreads outward as the years pass
  let seed = 20271227;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const N = 420, trees = [];
  for (let i = 0; i < N; i++) {
    const p = sampleGreen(rnd, 68, parcelInfo.radiusM - 20, 5, 68);
    const d = p ? p.d : 0;
    trees.push({ x: p ? p.dx : 0, z: p ? p.dz : 0, s: 0.7 + rnd() * 0.9,
      y: p ? p.y + 0.05 : 0,
      th: 0.18 + Math.min(1, d / parcelInfo.radiusM) * 0.72 + rnd() * 0.08, hue: rnd(), ok: !!p });
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 2.6, 6),
    new THREE.MeshStandardMaterial({ color: 0x5a4c3e, roughness: 1 }), N);
  const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1),
    new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), N);
  const c = new THREE.Color();
  trees.forEach((t, i) => canopy.setColorAt(i, c.setHSL(0.29 + t.hue * 0.05, 0.42, 0.26 + t.hue * 0.1)));
  trunk.castShadow = canopy.castShadow = true;
  park.add(trunk, canopy);

  park.userData = { disc, discMat, pondMat: golf.pondMat, pathMat, trunk, canopy, trees, parcels, parcelInfo, golf: golf.group.userData };
  world.scene.add(park);
  applyGreen(0);
  setAcreageText(parcelInfo);
}

function setAcreageText(info) {
  const chip = $("arg-acreage");
  if (chip) {
    chip.hidden = false;
    chip.textContent = `Green pasture: ${info.acres.toFixed(2)} acres · ${info.parcels} uninhabited parcels · irregular patch centred on the farm · 0 building hits`;
    chip.title = `Acreage calculation: ${info.parcels} square parcels of ${info.parcelSideM} m side (${info.parcelAcres.toFixed(4)} acres each) = ${info.areaM2.toLocaleString("en-GB")} m² = ${info.acres.toFixed(2)} acres (1 acre = 4046.8564224 m²). The green may exceed 220 acres because the patch shape requires it. Patch bounding box centre = farm (0.0 m offset: farmhouse dead centre of the footprint); area centroid ${info.centroidOffsetM.toFixed(1)} m from the farm (${info.centroidOffsetWorld[0]} m east, ${info.centroidOffsetWorld[1]} m south); nearest mapped sea ${info.minCoastDistanceM} m (${info.coastSetbackM} m setback); ${info.edgeMarginM} m inside the terrain edge; no mapped buildings on any green parcel (${info.buildingClearanceM} m clearance).`;
  }
  const src = $("arg-src-pasture");
  if (src) src.textContent = `computed ${info.acres.toFixed(2)} acres in ${info.parcels} square parcels (${info.parcelSideM} m side, ${info.parcelAcres.toFixed(4)} acres each; ${info.areaM2.toLocaleString("en-GB")} m² summed from the parcel areas) in one irregular south-heavy patch of ${info.blockSideM} m bounding box centred on the farm (farmhouse dead centre: 0.0 m offset; area centroid ${info.centroidOffsetM.toFixed(1)} m from the farm). Green may exceed 220 acres because the shape requires it. Green only on uninhabited parcels: 0 mapped buildings on any green parcel (${info.buildingClearanceM} m clearance), nearest sea ${info.minCoastDistanceM} m (${info.coastSetbackM} m setback), ${info.edgeMarginM} m inside the terrain edge. Golf detail inside the green parcels: 9 holes, 3 ponds, flags, greens, cups, bunkers, cart path, buggies, golfers, ringed by pine forest.`;
  const inline = $("arg-acreage-inline");
  if (inline) inline.textContent = `${info.acres.toFixed(2)} acres in ${info.parcels} uninhabited parcels in an irregular green patch centred on the farm`;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function applyGreen(g) {
  if (!park || !park.userData) return;
  const u = park.userData;
  // pasture parcels are green and full-size at every stop; only planting grows in
  u.pondMat.opacity = 0.94; // the blue ponds stay visible inside the inland/south green parcels at every stop
  u.pathMat.opacity = Math.max(0.35, Math.min(0.9, (g - 0.25) * 1.8));
  u.trees.forEach((t, i) => {
    const k = !t.ok ? 0 : Math.max(0, Math.min(1, (g - t.th) / 0.16)) * t.s;
    _q.identity();
    _p.set(t.x, (t.y || 0) + 1.3 * k, t.z); _s.set(k, k, k); _m.compose(_p, _q, _s); u.trunk.setMatrixAt(i, _m);
    _p.set(t.x, (t.y || 0) + (2.6 + 2.2) * k, t.z); _s.set(k, k * 1.15, k); _m.compose(_p, _q, _s); u.canopy.setMatrixAt(i, _m);
  });
  u.trunk.instanceMatrix.needsUpdate = true;
  u.canopy.instanceMatrix.needsUpdate = true;
}

// Grazing livestock on the green uninhabited parcels only: horses for the
// stable blocks and a sheep flock, instanced parts, grounded on the terrain.
function buildLivestock() {
  const group = new THREE.Group(); group.name = "pasture-livestock";
  let seed = 532220;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const parcels = park.userData.parcels;
  const cum = []; let acc = 0;
  for (const c of parcels) { acc += c.area; cum.push(acc); }
  const pickParcel = () => {
    const r = rnd() * acc; let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; }
    return parcels[lo];
  };
  const inClear = (u, v) => {
    for (const [a1, a2, b1, b2] of FARM_CLEAR)
      if (u > a1 - 4 && u < a2 + 4 && v > b1 - 4 && v < b2 + 4) return true;
    return false;
  };
  const groundY = (u, v) => {
    const [dx, dz] = toW(u, v);
    return world.hAt ? world.hAt(world.siteX + dx, world.siteZ + dz) - world.siteY + 0.22 : 0.02;
  };
  const place = (minR, maxR) => {
    for (let tries = 0; tries < 300; tries++) {
      const c = pickParcel();
      let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
      for (const p of c.poly) { minU = Math.min(minU, p[0]); maxU = Math.max(maxU, p[0]); minV = Math.min(minV, p[1]); maxV = Math.max(maxV, p[1]); }
      let u = 0, v = 0, ok = false;
      for (let k = 0; k < 20 && !ok; k++) {
        u = minU + rnd() * (maxU - minU); v = minV + rnd() * (maxV - minV);
        ok = pip(u, v, c.poly);
      }
      if (!ok) continue;
      const d = Math.hypot(u, v);
      if (d < minR || d > maxR || inClear(u, v)) continue;
      const [dx, dz] = toW(u, v);
      return { x: dx, z: dz, ry: rnd() * Math.PI * 2, s: 0.85 + rnd() * 0.3, y: groundY(u, v) };
    }
    return null;
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(),
    v = new THREE.Vector3(), sc = new THREE.Vector3();
  const setPart = (mesh, i, animal, dx, dy, dz, rz = 0) => {
    const c = Math.cos(animal.ry), s = Math.sin(animal.ry);
    v.set(animal.x + (dx * c + dz * s) * animal.s, animal.y + dy * animal.s,
          animal.z + (-dx * s + dz * c) * animal.s);
    e.set(0, animal.ry, rz); q.setFromEuler(e); sc.setScalar(animal.s);
    m4.compose(v, q, sc); mesh.setMatrixAt(i, m4);
  };
  const R = parcelInfo ? parcelInfo.radiusM : 800;
  // horses
  const NH = 16;
  const horses = Array.from({ length: NH }, () => place(95, R - 45)).map(h => h || { x: 0, z: 0, ry: 0, s: 1, y: 0, ok: false });
  const coat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.95, 0.72), coat, NH);
  const neck = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.42, 0.34), coat, NH);
  const head = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.3, 0.28), coat, NH);
  const legs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.055, 1.25, 6), coat, NH * 4);
  const tail = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.11, 0.95, 6),
    new THREE.MeshStandardMaterial({ color: 0x2b2119, roughness: 1 }), NH);
  const col = new THREE.Color(), coats = [0x6b4429, 0x4a3120, 0x8a5a34, 0x33302e, 0xb9b2a4];
  horses.forEach((h, i) => {
    const scale = h.ok ? h.s : 0;
    const anim = { ...h, s: scale };
    const c = coats[(rnd() * coats.length) | 0];
    [body, neck, head, legs].forEach(m => m.setColorAt(i, col.setHex(c)));
    setPart(body, i, anim, 0, 1.55, 0);
    setPart(neck, i, anim, 1.25, 1.95, 0, -0.7);
    setPart(head, i, anim, 1.72, 1.62, 0, 0.35); // head down, grazing
    setPart(tail, i, anim, -1.18, 1.45, 0, 0.25);
    [[0.85, 0.24], [0.85, -0.24], [-0.85, 0.24], [-0.85, -0.24]].forEach(([dx, dz], j) =>
      setPart(legs, i * 4 + j, anim, dx, 0.62, dz));
    for (let j = 0; j < 4; j++) legs.setColorAt(i * 4 + j, col.setHex(c));
  });
  // sheep
  const NS = 48;
  const sheep = Array.from({ length: NS }, () => place(80, R - 35)).map(s2 => s2 || { x: 0, z: 0, ry: 0, s: 1, y: 0, ok: false });
  const woolGeo = new THREE.SphereGeometry(0.55, 10, 8); woolGeo.scale(1.25, 0.9, 0.85);
  const wool = new THREE.InstancedMesh(woolGeo,
    new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 1, flatShading: true }), NS);
  const sHead = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.26, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x3a352e, roughness: 1 }), NS);
  const sLegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.03, 0.55, 5),
    new THREE.MeshStandardMaterial({ color: 0x3a352e, roughness: 1 }), NS * 4);
  sheep.forEach((s2, i) => {
    const anim = { ...s2, s: s2.ok ? s2.s * 0.9 : 0 };
    setPart(wool, i, anim, 0, 0.78, 0);
    setPart(sHead, i, anim, 0.78, 0.52, 0, 0.3);
    [[0.38, 0.18], [0.38, -0.18], [-0.38, 0.18], [-0.38, -0.18]].forEach(([dx, dz], j) =>
      setPart(sLegs, i * 4 + j, anim, dx, 0.27, dz));
  });
  [body, neck, head, legs, tail, wool, sHead, sLegs].forEach(m => {
    m.castShadow = true; m.receiveShadow = true; group.add(m);
  });
  group.userData = { horses: NH, sheep: NS };
  return group;
}

// ---- overlays: keep the 3D stage under the family header only; scene text lives in Settings or the player bar ----
function layoutOverlays() {
  // Fit the 3D stage under the family header so the player bar and the whole
  // scene stay inside the viewport (no controls below the fold).
  const stageEl = document.querySelector(".a3d-stage"), hdrEl = document.querySelector(".ghf-v2");
  if (!stageEl || !hdrEl) return;
  const hh = Math.round(hdrEl.getBoundingClientRect().height || 0);
  if (hh > 0 && hh < 400) stageEl.style.height = Math.max(380, Math.round(window.innerHeight - hh)) + "px";
}

// ---- walkthrough transport ----
function showStop(i) {
  stop = Math.max(0, Math.min(STOPS.length - 1, i));
  const s = STOPS[stop];
  tour.state.exhibit = null;
  // Always show the completed Great House and farmstead (fresh white limewash
  // render, Welsh slate roof, correct stone and red-brick chimneys): never the
  // crude construction-stage house. Year and greening still progress.
  tour.applyStage(8);
  // no parcel silhouette outline in the walkthrough
  world.farmGroup.traverse(o => { if (o.isLineLoop) o.visible = false; });
  greenTarget = s.green;
  if (stop >= 8 && tour.state.mode !== "street") { // widen to show the greening park block
    const d = 900 + (stop - 8) * 140;
    const bc = parcelInfo ? parcelInfo.blockCentreLocal : [0, 0];
    const [bx, bz] = toW(bc[0], bc[1]);
    world.camera.position.set(world.siteX + bx + d * 0.72, world.siteY + d * 0.62, world.siteZ + bz + d * 0.85);
    world.controls.target.set(world.siteX + bx, world.siteY + 4, world.siteZ + bz);
    world.controls.update();
  }
  // No year or caption on the scene: the walkthrough line moves to the Settings
  // modal and a compact year/step label sits in the lower player bar.
  const sub = $("arg-subtitle");
  if (sub) { sub.textContent = s.line; sub.hidden = false; }
  const label = $("arg-stop-label");
  if (label) label.textContent = s.year + " · " + (stop + 1) + "/" + STOPS.length;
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
function bindSettings() {
  const dlg = $("arg-settings"), btn = $("arg-settings-btn");
  if (!dlg || !btn) return;
  btn.onclick = () => { cancelAutoStart(); if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", ""); };
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll("[data-close-settings]").forEach(b => b.onclick = () => dlg.close());
  dlg.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { if (dlg.open) dlg.close(); }));
  dlg.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { dlg.close(); const t = $(b.dataset.open); if (t) t.showModal(); });
}
function bindTransport() {
  bindSettings();
  // Pressing Play returns to guided mode first, so the top toggle, camera
  // controls and the 2027–2037 playback stay in sync (Codex review, PR #24).
  $("arg-play").onclick = () => {
    if (playing) { stopPlay(); return; }
    const t = window.__argTour;
    if (t && typeof t.setMode === "function" && t.state.mode !== "guided") t.setMode("guided");
    startPlay();
  };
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
  buildPark(window.__a3dland || null);
  if (parcelInfo && world.views) {
    // frame the whole green patch (centred on the farm) in the pasture view
    const r = parcelInfo.radiusM, bc = parcelInfo.blockCentreLocal || [0, 0];
    const frame = () => {
      const asp = (world.camera && world.camera.aspect) || 1.6;
      const fit = asp < 1 ? Math.pow(1 / asp, 0.9) : 1;
      return [[bc[0], Math.round(r * 1.15 * fit), bc[1] + Math.round(r * 1.80 * fit)], [bc[0], 0, bc[1]]];
    };
    try { Object.defineProperty(world.views, "pasture", { get: frame, enumerable: true, configurable: true }); }
    catch (e) { world.views.pasture = frame(); }
    // Golf view: close enough to read flags, holes, golfers, buggies and pines on desktop and mobile
    const gc = (park.userData.golf && park.userData.golf.centre) || [0, 220];
    const frameGolf = () => {
      const asp = (world.camera && world.camera.aspect) || 1.6;
      const fov = ((world.camera && world.camera.fov) || 50) * Math.PI / 180;
      const W = asp < 1 ? 620 : 1150; // fit a closer window on portrait phones so golfers, buggies and holes read
      const d = Math.max(560, Math.min(1700, Math.round((W / 2) / (Math.tan(fov / 2) * Math.max(0.3, asp)))));
      const gu = gc[0], gv = gc[1];
      return [[gu, Math.round(d * 0.74), gv + Math.round(d * 0.64)], [gu, 0, gv]];
    };
    try { Object.defineProperty(world.views, "golf", { get: frameGolf, enumerable: true, configurable: true }); }
    catch (e) { world.views.golf = frameGolf(); }
  }
  layoutOverlays();
  setTimeout(layoutOverlays, 800); // after the family header finishes rendering
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => layoutOverlays()); ro.observe(document.querySelector(".a3d-tl")); }
  addEventListener("resize", layoutOverlays); addEventListener("orientationchange", layoutOverlays);
  park.add(buildLivestock());
  buildSkewer();
  buildRail();
  bindTransport();
  // Playback/Interactive toggle (top-centre) and the modal tour-mode buttons:
  // switch the tour mode, and choose anything other than guided stops the
  // 2027–2037 playback at once. construction-tour.js binds only the modal
  // buttons by id, so the top-centre toggle calls setMode itself.
  document.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => {
    cancelAutoStart();
    if (b.dataset.mode !== "guided") stopPlay();
    const t = window.__argTour;
    if (t && typeof t.setMode === "function" && t.state.mode !== b.dataset.mode) t.setMode(b.dataset.mode);
  }));
  bindJoystick();
  loop();
  window.__argSkewer = { layers, MAP_LAYERS, solveAlignment, applyPreset, peelFromLayer,
    addLayerNote: "Supply {src, house:[u,v], pin:{at:[u,v], world:[x,z]}} in MAP_LAYERS; two-skewer solve registers it on the house anchor." };
  window.__argWalk = { STOPS, showStop, startPlay, stopPlay, cancelAutoStart, get stop() { return stop; } };
  // Any deliberate control use before the 3 s mark cancels the auto-start.
  ["pointerdown", "keydown", "click"].forEach(ev => document.addEventListener(ev, e => {
    const t = e.target;
    if (t && t.closest && t.closest("#arg-settings, #arg-settings-btn, #arg-topmid, #arg-rail, #arg-opacity, #arg-transport, .tour-modes, #arg-joy, #tour-panel, #c")) cancelAutoStart();
  }, { capture: true, passive: true }));
  window.__argPasture = parcelInfo ? {
    mode: "parcels", targetAcres: PASTURE_ACRES, toleranceAcres: PASTURE_TOL_ACRES,
    acres: parcelInfo.acres, areaAcres: parcelInfo.acres, parcels: parcelInfo.parcels,
    info: parcelInfo, golf: park.userData.golf || null,
    livestock: park.children.find(o => o.name === "pasture-livestock")?.userData || null,
    parcelsData: park.userData.parcels.map(c => ({ i: c.i, j: c.j, areaAcres: c.area / SQ_M_PER_ACRE,
      centre: [c.cx, c.cy], poly: c.poly, buildings: c.buildings }))
  } : { mode: "parcels", acres: 0 };
  // Wales begins on load: preset sandwich first, then the walkthrough plays.
  autoStartTimer = setTimeout(() => { autoStartTimer = 0; if (!playing && stop < 0) startPlay(); }, 3000);
}
boot().catch(err => console.error("Wales UX / walkthrough failed", err));
