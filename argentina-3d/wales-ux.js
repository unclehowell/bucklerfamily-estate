// Argentina 3D v0.10.0 — Wales UX + 2027–2037 Cedwyn Park mock walkthrough.
// v0.9.0: the reconstruction sits on 220 acres of green pasture fields
// (radius 532.3 m), green around and under the farm from the first stop;
// trees, pond and paths still grow in over the ten years.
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
  { year: 2027, stage: 0, green: 0.00, line: "220 acres of green pasture fields are laid out round the Cedwyn Park site near Puerto Madryn." },
  { year: 2028, stage: 1, green: 0.04, line: "Groundworks and services cross the desert; the Great House footprint is set out." },
  { year: 2029, stage: 2, green: 0.08, line: "Foundations rise for Great House, the museum at the heart of the park." },
  { year: 2030, stage: 3, green: 0.14, line: "Lime-washed walls climb, stone bay first, as in the album photographs." },
  { year: 2031, stage: 4, green: 0.22, line: "Slate roofs and three chimneys close the house against the Patagonian wind." },
  { year: 2032, stage: 5, green: 0.32, line: "Pantile range, barn and the north and south stable blocks complete the courtyard." },
  { year: 2033, stage: 6, green: 0.45, line: "Gardens, paths and the first shelter belts break the desert ground." },
  { year: 2034, stage: 7, green: 0.58, line: "Museum galleries open inside Great House; the exhibits tell the Cedwyn story." },
  { year: 2035, stage: 8, green: 0.72, line: "Irrigation greens the park core; young trees take hold round the farm." },
  { year: 2036, stage: 8, green: 0.87, line: "Woodland, meadow and pond spread — desert turning to estate parkland." },
  { year: 2037, stage: 8, green: 1.00, line: "Cedwyn Park complete: Great House museum in 220 acres of green pasture fields." }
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
// 220 acres of pasture: area = pi r^2, so r = sqrt(220 * 4046.856 / pi) = 532.3 m.
const PASTURE_ACRES = 220;
const PASTURE_R = Math.sqrt(PASTURE_ACRES * 4046.8564224 / Math.PI);
function pastureTexture() {
  const tex = canvasTexture((g, s) => {
    g.fillStyle = "#4e7d36"; g.fillRect(0, 0, s, s);
    // pasture fields: irregular divisions in varied greens, hedgerow lines
    let seed = 220532; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const greens = ["#568a3c", "#4a7a34", "#619647", "#527f39", "#6da050", "#477233", "#5c9042"];
    const cols = [0, 0.16, 0.34, 0.5, 0.67, 0.84, 1];
    for (let i = 0; i < cols.length - 1; i++) {
      let y = 0;
      while (y < 1) {
        const h = 0.13 + rnd() * 0.16;
        g.fillStyle = greens[(rnd() * greens.length) | 0];
        g.fillRect(cols[i] * s, y * s, (cols[i + 1] - cols[i]) * s, h * s);
        y += h;
      }
    }
    // grazing speckle and mowing stripes
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `hsla(${88 + rnd() * 26},${34 + rnd() * 24}%,${24 + rnd() * 22}%,${0.25 + rnd() * 0.4})`;
      g.fillRect(rnd() * s, rnd() * s, 1.6, 2.6);
    }
    g.strokeStyle = "rgba(38,66,28,.9)"; g.lineWidth = 5;
    for (const cx of cols) { g.beginPath(); g.moveTo(cx * s, 0); g.lineTo(cx * s, s); g.stroke(); }
    let seed2 = 9917; const rnd2 = () => (seed2 = (seed2 * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < cols.length - 1; i++) {
      let y = 0;
      while (y < 1) { const h = 0.13 + rnd2() * 0.16; y += h;
        g.beginPath(); g.moveTo(cols[i] * s, y * s); g.lineTo(cols[i + 1] * s, y * s); g.stroke(); }
    }
    // dark hedgerow ring on the 220-acre boundary
    g.strokeStyle = "#2e5524"; g.lineWidth = 14;
    g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 8, 0, 7); g.stroke();
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
function buildPark() {
  park = new THREE.Group(); park.name = "cedwyn-park-pasture";
  park.position.set(world.siteX, world.siteY, world.siteZ);
  // Green pasture around and under the farm, opaque and full-size from the
  // first stop. Draped over the real terrain; flattened under the farmstead
  // so the gravel courtyard and buildings sit on top of it.
  const discMat = new THREE.MeshStandardMaterial({ map: pastureTexture(), roughness: 1,
    polygonOffset: true, polygonOffsetFactor: -1 });
  const discGeo = new THREE.RingGeometry(0.01, PASTURE_R, 160, 28); discGeo.rotateX(-Math.PI / 2);
  { const pos = discGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
      const ground = world.hAt ? world.hAt(world.siteX + x, world.siteZ + z) - world.siteY + 0.22 : 0.02;
      const t = Math.max(0, Math.min(1, (r - 55) / 40));
      pos.setY(i, 0.015 + (ground - 0.015) * (t * t * (3 - 2 * t)));
    }
    discGeo.computeVertexNormals(); }
  const disc = new THREE.Mesh(discGeo, discMat); disc.renderOrder = 2;
  disc.receiveShadow = true; park.add(disc);
  const coreMat = discMat, core = disc;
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
    const r = 55 + Math.pow(rnd(), 0.7) * (PASTURE_R - 70), a = rnd() * Math.PI * 2;
    const tx = Math.cos(a) * r, tz = Math.sin(a) * r;
    trees.push({ x: tx, z: tz, s: 0.7 + rnd() * 0.9,
      y: world.hAt ? world.hAt(world.siteX + tx, world.siteZ + tz) - world.siteY : 0,
      th: 0.18 + (r / PASTURE_R) * 0.72 + rnd() * 0.08, hue: rnd() });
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
  // pasture is green and full-size at every stop; only planting grows in
  u.disc.scale.set(1, 1, 1);
  u.pondMat.opacity = Math.max(0, Math.min(0.92, (g - 0.55) * 2.4));
  u.pathMat.opacity = Math.max(0.35, Math.min(0.9, (g - 0.25) * 1.8));
  u.trees.forEach((t, i) => {
    const k = Math.max(0, Math.min(1, (g - t.th) / 0.16)) * t.s;
    _q.identity();
    _p.set(t.x, (t.y || 0) + 1.3 * k, t.z); _s.set(k, k, k); _m.compose(_p, _q, _s); u.trunk.setMatrixAt(i, _m);
    _p.set(t.x, (t.y || 0) + (2.6 + 2.2) * k, t.z); _s.set(k, k * 1.15, k); _m.compose(_p, _q, _s); u.canopy.setMatrixAt(i, _m);
  });
  u.trunk.instanceMatrix.needsUpdate = true;
  u.canopy.instanceMatrix.needsUpdate = true;
}

// Grazing livestock on the pasture fields: horses for the stable blocks and
// a sheep flock, instanced parts, grounded on the real terrain.
function buildLivestock() {
  const group = new THREE.Group(); group.name = "pasture-livestock";
  let seed = 532220; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const groundY = (x, z) => world.hAt ? world.hAt(world.siteX + x, world.siteZ + z) - world.siteY + 0.22 : 0.02;
  const place = (minR, maxR) => {
    const r = minR + Math.pow(rnd(), 0.8) * (maxR - minR), a = rnd() * Math.PI * 2;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, ry: rnd() * Math.PI * 2, s: 0.85 + rnd() * 0.3 };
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
  // horses
  const NH = 16, horses = Array.from({ length: NH }, () => { const h = place(85, PASTURE_R - 45); h.y = groundY(h.x, h.z); return h; });
  const coat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.95, 0.72), coat, NH);
  const neck = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.42, 0.34), coat, NH);
  const head = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.3, 0.28), coat, NH);
  const legs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.055, 1.25, 6), coat, NH * 4);
  const tail = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.11, 0.95, 6),
    new THREE.MeshStandardMaterial({ color: 0x2b2119, roughness: 1 }), NH);
  const col = new THREE.Color(), coats = [0x6b4429, 0x4a3120, 0x8a5a34, 0x33302e, 0xb9b2a4];
  horses.forEach((h, i) => {
    const c = coats[(rnd() * coats.length) | 0];
    [body, neck, head, legs].forEach(m => m.setColorAt(i, col.setHex(c)));
    setPart(body, i, h, 0, 1.55, 0);
    setPart(neck, i, h, 1.25, 1.95, 0, -0.7);
    setPart(head, i, h, 1.72, 1.62, 0, 0.35); // head down, grazing
    setPart(tail, i, h, -1.18, 1.45, 0, 0.25);
    [[0.85, 0.24], [0.85, -0.24], [-0.85, 0.24], [-0.85, -0.24]].forEach(([dx, dz], j) =>
      setPart(legs, i * 4 + j, h, dx, 0.62, dz));
    for (let j = 0; j < 4; j++) legs.setColorAt(i * 4 + j, col.setHex(c));
  });
  // sheep
  const NS = 48, sheep = Array.from({ length: NS }, () => { const s2 = place(70, PASTURE_R - 35); s2.y = groundY(s2.x, s2.z); s2.s *= 0.9; return s2; });
  const woolGeo = new THREE.SphereGeometry(0.55, 10, 8); woolGeo.scale(1.25, 0.9, 0.85);
  const wool = new THREE.InstancedMesh(woolGeo,
    new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 1, flatShading: true }), NS);
  const sHead = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.26, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x3a352e, roughness: 1 }), NS);
  const sLegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.03, 0.55, 5),
    new THREE.MeshStandardMaterial({ color: 0x3a352e, roughness: 1 }), NS * 4);
  sheep.forEach((s2, i) => {
    setPart(wool, i, s2, 0, 0.78, 0);
    setPart(sHead, i, s2, 0.78, 0.52, 0, 0.3);
    [[0.38, 0.18], [0.38, -0.18], [-0.38, 0.18], [-0.38, -0.18]].forEach(([dx, dz], j) =>
      setPart(sLegs, i * 4 + j, s2, dx, 0.27, dz));
  });
  [body, neck, head, legs, tail, wool, sHead, sLegs].forEach(m => {
    m.castShadow = true; m.receiveShadow = true; group.add(m);
  });
  group.userData = { horses: NH, sheep: NS };
  return group;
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
  park.add(buildLivestock());
  buildSkewer();
  buildRail();
  bindTransport();
  bindJoystick();
  loop();
  window.__argSkewer = { layers, MAP_LAYERS, solveAlignment, applyPreset, peelFromLayer,
    addLayerNote: "Supply {src, house:[u,v], pin:{at:[u,v], world:[x,z]}} in MAP_LAYERS; two-skewer solve registers it on the house anchor." };
  window.__argWalk = { STOPS, showStop, startPlay, stopPlay, get stop() { return stop; } };
  window.__argPasture = { acres: PASTURE_ACRES, radiusM: PASTURE_R, areaAcres: Math.PI * PASTURE_R * PASTURE_R / 4046.8564224, livestock: park.children.find(o => o.name === "pasture-livestock")?.userData || null };
  // Wales begins on load: preset sandwich first, then the walkthrough plays.
  setTimeout(() => { if (!playing && stop < 0) startPlay(); }, 3000);
}
boot().catch(err => console.error("Wales UX / walkthrough failed", err));
