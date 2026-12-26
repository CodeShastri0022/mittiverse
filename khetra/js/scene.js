// The 3D side of KHETRA: the land around, one farm on it, the camera, the showroom and driving.
import { T, Build, solid, windy, scatter, spread, rng, noise, fbm, clamp, lerp, smooth, uni, glow } from "../../js/util.js";
import { person, house, prop, trolley, cropGeo, setDetail } from "../../js/props.js";
import { CELL, CROPS, ITEMS, FIXED, LANDS, CLOTHES, landOf } from "./data.js";
import { home, garage, item, crop, cropMat, fence, gate, bed, tree, treeMat } from "./models.js";
import { rig } from "./rig.js";
const PI = Math.PI, ROAD = { z: 42, x: 56, back: -58 }, MANDI = { x: 72, z: -14 };
export const sizeOf = i => { const d = FIXED[i.k] || ITEMS[i.k]; return i.r % 2 ? [d.h, d.w] : [d.w, d.h]; };
export const centre = i => { const [w, h] = sizeOf(i); return [(i.x + w / 2) * CELL, (i.z + h / 2) * CELL]; };
const onRoad = (x, z, m = 0) => (Math.abs(z - ROAD.z) < 3.4 + m && Math.abs(x) < 170) || (Math.abs(Math.abs(x) - ROAD.x) < 3 + m && z < ROAD.z + 3 && z > ROAD.back - 3) || (Math.abs(z - ROAD.back) < 3 + m && Math.abs(x) < ROAD.x + 3);
const river = x => -92 + Math.sin(x * 0.03) * 9;

export function makeScene(canvas, tier) {
  const R = new T.WebGLRenderer({ canvas, antialias: tier > 0, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, [1, 1.5, 2][tier])); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 0.95;
  R.shadowMap.enabled = tier > 0; R.shadowMap.type = T.PCFSoftShadowMap; setDetail(tier > 0);
  const world = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.5, 700); world.fog = new T.Fog("#bfe3f2", 160, 420);
  const sun = new T.DirectionalLight("#fff0cf", 3), hemi = new T.HemisphereLight("#d9f1ff", "#7f8a4a", 1.4), fill = new T.DirectionalLight("#cfe4ff", 0.6);
  sun.position.set(-42, 62, 34); fill.position.set(40, 30, -30); sun.castShadow = true; sun.shadow.mapSize.setScalar(tier > 1 ? 4096 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; world.add(sun, sun.target, hemi, fill);
  const shadowBox = r => { const c = sun.shadow.camera; if (c.right === r) return; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 220; c.updateProjectionMatrix(); };
  // sky
  const skyU = { a: { value: new T.Color("#4aa8dd") }, b: { value: new T.Color("#d5eef6") } };
  const sky = new T.Mesh(new T.SphereGeometry(600, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: "varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,.45,h)),1.);\n#include <colorspace_fragment>\n}" })); world.add(sky);

  let land = null, outer = null, farmG = null, farm = null, beds, crops = {}, bubbles = [], beasts = [], ticks = [], avatar, tract, gates, dirt;
  const pets = [];

  function ground(l) { // painted from above
    const N = tier ? 2048 : 1024, W = 260, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), k = N / W, r = rng(7), P = v => (v + W / 2) * k;
    g.fillStyle = l.wild; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,190" : "20,50,10"},${0.03 + r() * 0.05})`; const s = (1 + r() * 7) * k; g.beginPath(); g.ellipse(r() * N, r() * N, s, s * 0.6, r() * 3, 0, 7); g.fill(); }
    const F = fields(); F.forEach((f, i) => { g.fillStyle = l.out[i % l.out.length]; g.fillRect(P(f.x - f.w / 2), P(f.z - f.d / 2), f.w * k, f.d * k); g.fillStyle = "rgba(90,60,20,.22)"; for (let q = 0; q < f.d; q += 1.6) g.fillRect(P(f.x - f.w / 2), P(f.z - f.d / 2 + q), f.w * k, 0.5 * k); g.strokeStyle = "rgba(125,85,45,.75)"; g.lineWidth = 0.8 * k; g.strokeRect(P(f.x - f.w / 2), P(f.z - f.d / 2), f.w * k, f.d * k); });
    const road = (x0, z0, x1, z1) => { for (const [w, col] of [[8.4, "#b98f58"], [6, "#77736d"], [5.7, "#86817a"]]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(P(x0), P(z0)); g.lineTo(P(x1), P(z1)); g.stroke(); } };
    const all = [[-130, ROAD.z, 130, ROAD.z], [ROAD.x, ROAD.back, ROAD.x, ROAD.z], [-ROAD.x, ROAD.back, -ROAD.x, ROAD.z], [-ROAD.x, ROAD.back, ROAD.x, ROAD.back]]; all.forEach(a => road(...a)); g.strokeStyle = "#f7f0da"; g.lineWidth = 0.18 * k; g.setLineDash([2.2 * k, 2.2 * k]); all.forEach(a => { g.beginPath(); g.moveTo(P(a[0]), P(a[1])); g.lineTo(P(a[2]), P(a[3])); g.stroke(); }); g.setLineDash([]);
    g.fillStyle = "#c79a62"; g.beginPath(); g.ellipse(P(MANDI.x), P(MANDI.z), 15 * k, 13 * k, 0, 0, 7); g.fill(); g.fillRect(P(-2.6), P(10), 5.2 * k, (ROAD.z - 12) * k);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const fields = () => { const o = []; for (const [x, z, w, d] of [[-79, 24, 34, 26], [-79, -6, 34, 28], [-79, -38, 34, 28], [-90, 62, 50, 26], [-34, 62, 48, 26], [14, 62, 34, 26], [90, 24, 38, 24], [90, -44, 38, 26], [-34, -74, 38, 18], [8, -74, 38, 18], [-115, 24, 26, 26], [-115, -20, 26, 40], [64, 66, 36, 26], [-60, 92, 60, 26], [10, 92, 60, 26]]) o.push({ x, z, w, d }); return o; };

  function buildLand(key) {
    if (outer) { world.remove(outer); outer.traverse(o => { if (o.isMesh && o.userData.own) { o.geometry.dispose(); o.material.map?.dispose(); } }); }
    outer = new T.Group(); land = landOf(key); const l = land, r = rng(21), G = new T.PlaneGeometry(260, 260); G.rotateX(-PI / 2);
    const m = new T.Mesh(G, new T.MeshLambertMaterial({ map: ground(l) })); m.receiveShadow = true; m.userData.own = 1; outer.add(m);
    // hills beyond the painted square
    const H = key === "himalaya" || key === "cold" ? 58 : ["tea", "nehill"].includes(key) ? 26 : ["deccan", "forest"].includes(key) ? 15 : 6, hg = new T.PlaneGeometry(900, 900, 72, 72); hg.rotateX(-PI / 2);
    const p = hg.attributes.position, col = [], c = new T.Color(), wc = new T.Color(l.wild), rock = new T.Color("#8c7a63"), sn = new T.Color("#ffffff");
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.max(Math.abs(x), Math.abs(z)), h = d < 131 ? -0.5 : smooth(128, 330, Math.hypot(x, z)) * (0.25 + fbm(x * 0.014 + 4, z * 0.014 + 9, 4) * 1.5) * H * (z > 100 ? 0.35 : 1) - 0.04; p.setY(i, h); c.copy(wc).multiplyScalar(0.86 + noise(x * 0.05, z * 0.05) * 0.3); if (H > 40) { c.lerp(rock, smooth(22, 36, h)); c.lerp(sn, smooth(34, 44, h)); } col.push(c.r, c.g, c.b); }
    hg.setAttribute("color", new T.Float32BufferAttribute(col, 3)); hg.computeVertexNormals(); const hm = new T.Mesh(hg, new T.MeshLambertMaterial({ vertexColors: true })); hm.userData.own = 1; outer.add(hm);
    // river
    const rs = [], ri = []; for (let i = 0; i <= 60; i++) { const x = -130 + i * 260 / 60, z = river(x); rs.push(x, 0.05, z - 6, x, 0.05, z + 6); if (i < 60) ri.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.Float32BufferAttribute(rs, 3)); rg.setIndex(ri); rg.computeVertexNormals(); outer.add(new T.Mesh(rg, new T.MeshPhongMaterial({ color: "#2f9fc0", shininess: 90, specular: 0xffffff, side: T.DoubleSide })));
    const rocks = []; for (let i = 0; i < 70; i++) { const x = -128 + r() * 256, s = r() < 0.5 ? -1 : 1; rocks.push({ x, y: 0.1, z: river(x) + s * (6 + r()), s: 0.4 + r() * 0.8, r: r() * 6 }); } outer.add(scatter(new Build().ico(1, "#8f8b84", [0, 0, 0], [1, 0.6, 1], 1, { top: "#cfc8ba", wobble: 0.5 }).geo(), solid, rocks));
    // trees, dense by the river and along the roads
    const T3 = [[], [], []], free = (x, z) => !onRoad(x, z, 2) && Math.abs(z - river(x)) > 8 && !(Math.abs(x) < 35 && Math.abs(z) < 38) && Math.hypot(x - MANDI.x, z - MANDI.z) > 17 && !fields().some(f => Math.abs(x - f.x) < f.w / 2 + 0.5 && Math.abs(z - f.z) < f.d / 2 + 0.5) && Math.hypot(x + 14, z - 53) > 6;
    for (let i = 0, n = 0; i < 4000 && n < [130, 260, 380][tier]; i++) { const x = -128 + r() * 256, z = -128 + r() * 256; if (!free(x, z)) continue; T3[r() * 3 | 0].push({ x, y: 0, z, s: 0.8 + r() * 0.6, r: r() * 6 }); n++; }
    for (let x = -120; x < 125; x += 9) if (Math.abs(x) > 5 && Math.abs(Math.abs(x) - ROAD.x) > 6) T3[(x / 9 | 0) & 1].push({ x, y: 0, z: ROAD.z - 5.4, s: 0.85, r: x });
    T3.forEach((q, i) => q.length && outer.add(spread(tree(l.trees[i]), treeMat, q, tier > 0, 70)));
    // neighbours' crops
    const cr = [[], []]; fields().forEach((f, i) => { const st = [2.6, 1.7, 1.25][tier]; for (let x = -f.w / 2 + 1; x < f.w / 2; x += st) for (let z = -f.d / 2 + 0.8; z < f.d / 2; z += st) cr[i % 2].push({ x: f.x + x + r() * 0.4, y: 0, z: f.z + z + r() * 0.3, s: st * (0.9 + r() * 0.35), sy: 0.9 + r() * 0.4, r: r() * 6 }); }); cr.forEach((q, i) => outer.add(spread(cropGeo(l.crop[i]), cropMat, q, false, 60)));
    const tf = []; for (let i = 0; i < [500, 1500, 3000][tier]; i++) { const x = -50 + r() * 100, z = -52 + r() * 92; if (!onRoad(x, z, 1) && !(Math.abs(x) < 3 && z > 8)) tf.push({ x, y: 0, z, s: 0.7 + r() * 0.8, r: r() * 6 }); } outer.add(scatter(cropGeo("grass"), cropMat, tf)); outer.userData.tuft = outer.children.at(-1); outer.userData.tufts = tf;
    // village on the road, mandi on the right
    [[-54, 52, 0], [-43, 53, 1], [40, 53, 2], [52, 53, 3], [74, 54, 1], [-72, 53, 2], [66, 14, 4], [68, -40, 0]].forEach(([x, z, i]) => { const h = house(l.homes[i % 2], i); h.position.set(x, 0, z); h.rotation.y = z > 42 ? PI : -PI / 2; h.scale.multiplyScalar(1.15); outer.add(h); });
    const put = (k, x, z, ry = 0, s = 1) => { const o = prop(k, 0); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); outer.add(o); };
    put("stall", MANDI.x + 4, MANDI.z - 6, -0.5, 1.3); put("stall", MANDI.x + 8, MANDI.z, -PI / 2, 1.3); put("stall", MANDI.x + 4, MANDI.z + 6, -PI / 2 - 0.5, 1.3); put("chai", MANDI.x - 5, MANDI.z + 9, 2.6, 1.2); put("toran", ROAD.x + 5.5, MANDI.z, PI / 2, 1.4); put("tower", 92, 0, 0, 1.3); put("banyan", -14, 53, 0, 1); put("charpai", -11, 50, 0.4, 1.2);
    [["#1f6fc4", 0], ["#e0195f", 1], ["#2f8a3c", 2]].forEach(([c2, i]) => { const w = new Build(); for (let q = 0; q < 6; q++) w.rbox(1.1, 0.5, 0.8, "#e9dcbc", [(q % 3) * 1.2 - 1.2, 0.3 + (q > 2 ? 0.5 : 0), 0], [0, q * 0.1, 0], 0.16); const m2 = w.mesh(); m2.position.set(MANDI.x + i * 3 - 4, 0, MANDI.z - 9 + i); outer.add(m2); });
    const folk = ["punjab", "kerala", "maratha", "assam", "marwad"].map((k, i) => { const q = person(CLOTHES[k][i % 2 ? "f" : "m"]); q.g.scale.setScalar(1.45); q.g.position.set(...[[MANDI.x, 0, MANDI.z - 4], [MANDI.x + 3, 0, MANDI.z + 1], [MANDI.x - 2, 0, MANDI.z + 5], [-13, 0, 49], [-16, 0, 50]][i]); q.g.rotation.y = i * 1.4; outer.add(q.g); return q; }); outer.userData.folk = folk;
    // clouds
    const cl = new Build(), cr2 = rng(3); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) cl.ball(10 + cr2() * 9, "#ffffff", [Math.cos(i * 0.7) * 380 + cr2() * 60, 95 + cr2() * 14 + (i % 3) * 22, Math.sin(i * 0.7) * 380 + cr2() * 60], [1.5, 0.55, 1.2], 8); const cm = new T.Mesh(cl.geo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.85 })); outer.add(cm); outer.userData.cloud = cm;
    world.add(outer);
  }

  const lawnTex = (n, l) => { const c = document.createElement("canvas"), k = 32; c.width = c.height = n * k; const g = c.getContext("2d"), r = rng(5); for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) { g.fillStyle = l.grass[((x >> 1) + (z >> 1)) & 1]; g.fillRect(x * k, z * k, k, k); } for (let i = 0; i < n * n * 9; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,170,.16)" : "rgba(15,60,10,.12)"; g.fillRect(r() * n * k, r() * n * k, 2 + r() * 4, 5 + r() * 7); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const nodes = new Map();
  let lawn, fences, gateG;
  function buildFarm(F) { // F: {size, fence, home, wall, items, tractor, wear, g, land}
    if (farmG) { world.remove(farmG); farmG.traverse(o => o.isInstancedMesh && o.dispose()); lawn.geometry.dispose(); lawn.material.map.dispose(); }
    farm = F; farmG = new T.Group(); nodes.clear(); ticks = []; beasts = [];
    const n = LANDS[F.size].s, half = n * CELL / 2; lawn = new T.Mesh(new T.PlaneGeometry(n * CELL, n * CELL), new T.MeshLambertMaterial({ map: lawnTex(n, land) })); lawn.rotation.x = -PI / 2; lawn.position.y = 0.03; lawn.receiveShadow = true; farmG.add(lawn);
    const fl = [], step = 2; for (let i = -half + 1; i < half; i += step) { fl.push({ x: i, z: -half, y: 0 }, { x: -half, z: i, y: 0, r: PI / 2 }, { x: half, z: i, y: 0, r: PI / 2 }); if (Math.abs(i) > 2.6) fl.push({ x: i, z: half, y: 0 }); } fences = scatter(fence(F.fence), solid, fl, tier > 0); gateG = gate(F.fence); gateG.position.z = half; farmG.add(fences, gateG);
    if (F.sign) { const c = document.createElement("canvas"); c.width = 512; c.height = 72; const g = c.getContext("2d"); g.fillStyle = "#0d3b2e"; g.fillRect(0, 0, 512, 72); g.fillStyle = "#ffc21a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 58px Teko, 'Nirmala UI', sans-serif"; g.fillText(F.sign, 256, 42, 490); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; for (const q of [0, 1]) { const m = new T.Mesh(new T.PlaneGeometry(4.3, 0.6), new T.MeshLambertMaterial({ map: tx })); m.position.set(0, 3.05, q ? -0.09 : 0.13); m.rotation.y = q * PI; gateG.add(m); } }
    const tf = outer.userData.tuft, o = new T.Object3D(); outer.userData.tufts.forEach((q, i) => { const hid = Math.abs(q.x) < half + 0.6 && Math.abs(q.z) < half + 0.6; o.position.set(q.x, 0, q.z); o.rotation.y = q.r; o.scale.setScalar(hid ? 0 : q.s); o.updateMatrix(); tf.setMatrixAt(i, o.matrix); }); tf.instanceMatrix.needsUpdate = true;
    // wild trees and bushes on the land that is not yours yet
    const wr = rng(17), wl = [[], [], []]; for (let i = 0; i < 260 && wl[0].length + wl[1].length + wl[2].length < [34, 60, 84][tier]; i++) { const x = -48 + wr() * 96, z = -52 + wr() * 88, e = Math.max(Math.abs(x), Math.abs(z)), front = x + z > half * 0.7; if (e < half + (front ? 6 : 3.2) || onRoad(x, z, 2.4) || (Math.abs(x) < 6 && z > 0)) continue; const k = front ? 2 : wr() * 3 | 0; wl[k].push({ x, y: 0, z, r: wr() * 6, s: k === 2 ? 0.9 + wr() * 0.9 : 0.8 + wr() * 0.5 }); }
    const bushy = new Build(); for (let i = 0; i < 5; i++) bushy.ico(0.75, "#2f7a2c", [Math.cos(i * 1.3) * 0.7, 0.5, Math.sin(i * 1.3) * 0.7], 1, 1, { top: "#9bd84e", wobble: 0.5 }); for (let i = 0; i < 9; i++) bushy.ico(0.15, ["#ff4f8b", "#ffc21a", "#ffffff"][i % 3], [Math.cos(i * 0.7) * 1.15, 0.72 + (i % 3) * 0.2, Math.sin(i * 0.7) * 1.15], 1, 0);
    [tree(land.trees[0]), tree(land.trees[1]), bushy.geo()].forEach((g, i) => wl[i].length && farmG.add(scatter(g, i === 2 ? solid : treeMat, wl[i], tier > 0)));
    beds = new T.InstancedMesh(bed(), solid, 40); beds.count = 0; beds.receiveShadow = true; beds.frustumCulled = false; farmG.add(beds); crops = {};
    F.items.forEach(add); world.add(farmG); plots();
    dress(); shadowBox(half + 12);
  }
  function add(i) {
    if (i.k === "plot") return; const g = i.k === "home" ? home(farm.home, farm.wall) : i.k === "garage" ? garage() : item(i.k), w = new T.Group(); w.add(g); w.userData.it = i;
    if (i.k === "home") { const s = { hut: 1, kachcha: 1, hill: 1, pucca: 1 }[farm.home] ? 1.12 : 1; g.scale.multiplyScalar(s); }
    if (i.k === "garage") { tract = rig(farm.tractor); tract.scale.setScalar(1.2); g.add(tract); w.userData.tr = tract; }
    nodes.set(i.i, w); farmG.add(w); place(i); const u = g.userData; if (u.jet) ticks.push(u.jet); if (u.swing) ticks.push(t => (u.swing.rotation.x = Math.sin(t * 1.7) * 0.32)); if (u.beasts) beasts.push(...u.beasts.map((a, q) => ({ a, q: q * 1.7 + i.i })));
  }
  function place(i, lift = 0) { if (i.k === "plot") return plots(); const w = nodes.get(i.i); if (!w) return; const [x, z] = centre(i); w.position.set(x, lift, z); w.rotation.y = i.r * PI / 2; }
  function drop(i) { const w = nodes.get(i.i); if (w) { farmG.remove(w); nodes.delete(i.i); } plots(); }
  function redo(i) { drop(i); add(i); }
  function dress() { if (avatar) world.remove(avatar.g); avatar = person(CLOTHES[farm.wear]?.[farm.g] || CLOTHES.saada[farm.g]); avatar.g.scale.setScalar(1.75); const h = farm.items.find(i => i.k === "home"), [x, z] = centre(h); avatar.g.position.set(x + 4.6, 0, z + 7); world.add(avatar.g); walk.path = []; }

  // crop beds and plants
  const O = new T.Object3D(), C = new T.Color(); let lifted = null;
  const grow = (i, now) => !i.c ? 0 : now >= i.e ? 1 : clamp(i.b + (1 - i.b) * (now - i.s) / Math.max(1, i.e - i.s));
  function plots(now = Date.now()) {
    if (!beds) return; const count = {}; let n = 0;
    for (const i of farm.items) {
      if (i.k !== "plot") continue; const [x, z] = centre(i), y = lifted === i ? 0.6 : 0; O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); beds.setMatrixAt(n, O.matrix); beds.setColorAt(n++, C.set(i.w && i.c && now < i.e ? "#a98f80" : "#ffffff"));
      if (!i.c) continue; const g = grow(i, now), k = g < 0.22 ? "sprout" : i.c, big = ["cabbage", "gobhi", "kaddu", "tarbooz", "chilli", "baingan", "tomato"].includes(i.c), m = big ? 3 : 4;
      if (!crops[k]) { crops[k] = new T.InstancedMesh(crop(k), cropMat, 640); crops[k].castShadow = tier > 0; crops[k].receiveShadow = true; crops[k].frustumCulled = false; farmG.add(crops[k]); } count[k] ??= 0;
      const s = (k === "sprout" ? 1 + g * 3 : lerp(0.45, 1.05, (g - 0.22) / 0.78)) * ({ cabbage: 1.9, gobhi: 2, kaddu: 2.1, tarbooz: 2, tomato: 1.35, chilli: 1.6, baingan: 1.5, mustard: 1.3, carrot: 2.3, onion: 2.2 }[k] || 1), r = rng(i.i * 31);
      for (let q = 0; q < m * m; q++) { O.position.set(x + ((q % m) - (m - 1) / 2) * 3.1 / (m - 0.35) + (r() - 0.5) * 0.14, y + 0.2, z + ((q / m | 0) - (m - 1) / 2) * 3.1 / (m - 0.35) + (r() - 0.5) * 0.14); O.rotation.y = r() * 6; O.scale.setScalar(s * (0.9 + r() * 0.2)); O.updateMatrix(); if (count[k] < 640) crops[k].setMatrixAt(count[k]++, O.matrix); }
    }
    beds.count = n; beds.instanceMatrix.needsUpdate = true; if (beds.instanceColor) beds.instanceColor.needsUpdate = true; for (const k in crops) { crops[k].count = count[k] || 0; crops[k].instanceMatrix.needsUpdate = true; }
  }

  // floating signs over beds and animals
  const texs = {}; const signTex = (img, bg) => { const k = img + bg; if (texs[k]) return texs[k]; const c = document.createElement("canvas"); c.width = 128; c.height = 150; const g = c.getContext("2d"), t = (texs[k] = new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; g.fillStyle = "rgba(10,25,18,.3)"; g.beginPath(); g.arc(64, 70, 58, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.moveTo(44, 112); g.lineTo(64, 146); g.lineTo(84, 112); g.fill(); const im = new Image(); im.onload = () => { g.drawImage(im, 12, 12, 104, 104); t.needsUpdate = true; }; im.src = img; return t; };
  function signs(list) { // [{x,y,z,img,bg}]
    while (bubbles.length < list.length) { const s = new T.Sprite(new T.SpriteMaterial({ depthTest: false, transparent: true, fog: false })); s.center.set(0.5, 0); s.renderOrder = 5; world.add(s); bubbles.push(s); }
    bubbles.forEach((s, i) => { const d = list[i]; s.visible = !!d; if (d) { s.material.map = signTex(d.img, d.bg); s.position.set(d.x, d.y, d.z); s.userData = d; s.scale.set(1.75, 2.05, 1); } });
  }
  const hl = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: "#8ee06b", transparent: true, opacity: 0.45, depthWrite: false })); hl.position.y = 0.09; hl.visible = false; world.add(hl);
  function mark(i, ok = true) { hl.visible = !!i; if (!i) { lifted = null; return; } const [w, h] = sizeOf(i), [x, z] = centre(i); hl.position.x = x; hl.position.z = z; hl.scale.set(w * CELL, 1, h * CELL); hl.material.color.set(ok ? "#8ee06b" : "#ff3b3b"); lifted = i; place(i, 0.5); }
  function settle(i) { hl.visible = false; lifted = null; if (i) place(i, 0); }

  // little bursts: coins, soil, water, petals
  const parts = [], pg = new T.IcosahedronGeometry(0.16, 0), pmat = new T.MeshLambertMaterial(), PN = 220, pm = new T.InstancedMesh(pg, pmat, PN); pm.frustumCulled = false; pm.count = 0; world.add(pm);
  function burst(x, y, z, cols, n = 12, v = 5) { for (let i = 0; i < n && parts.length < PN; i++) { const a = Math.random() * 6.3, s = Math.random() * v * 0.5; parts.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: v * (0.6 + Math.random() * 0.6), l: 0.9 + Math.random() * 0.5, c: cols[i % cols.length], s: 0.6 + Math.random() }); } }

  // camera
  const view = { x: -2, z: -3, d: 92, yaw: 0.72, pitch: 0.72, tx: -2, tz: -3, td: 74 }; let mode = "farm", W = 1, H = 1, tod = 0, todT = 0, still = false;
  const zoomK = () => (W < H ? 1.35 : 1);
  function aim(dt) { const k = 1 - Math.exp(-dt * 7); view.x = lerp(view.x, view.tx, k); view.z = lerp(view.z, view.tz, k); view.d = lerp(view.d, view.td, 1 - Math.exp(-dt * (still ? 1.4 : 5))); const c = Math.cos(view.pitch) * view.d * zoomK(); cam.position.set(view.x + Math.sin(view.yaw) * c, Math.sin(view.pitch) * view.d * zoomK(), view.z + Math.cos(view.yaw) * c); cam.lookAt(view.x, 1, view.z); }
  const fit = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  const ray = new T.Raycaster(), v2 = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), -0.1), hit = new T.Vector3();
  const cast = (px, py) => { v2.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(v2, cam); return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null; };
  function pick(px, py) { const g = cast(px, py); let it = null, best = 1e9; for (const [, w] of nodes) { if (w.userData.it.k === "path") continue; const h = ray.intersectObject(w, true).find(q => q.object.visible); if (h && h.distance < best) { best = h.distance; it = w.userData.it; } }
    const s = bubbles.find(b => b.visible && ray.intersectObject(b).length); if (s?.userData.it) it = s.userData.it; return { ...(g || {}), it }; }
  const screen = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; };

  // walking
  const walk = { path: [], done: null };
  function goTo(x, z, block, done) {
    const p = avatar.g.position, key = (a, b) => a * 200 + b, cx = v => Math.floor(v / CELL) + 80, s = [cx(p.x), cx(p.z)], e = [cx(x), cx(z)], seen = new Map([[key(...s), null]]), q = [s]; let end = null, near = [1e9, s];
    for (let i = 0; i < q.length && i < 6000; i++) { const [a, b] = q[i], d = Math.hypot(a - e[0], b - e[1]); if (d < near[0]) near = [d, q[i]]; if (d < 0.1) { end = q[i]; break; } for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [a + u, b + w]; if (seen.has(key(...n)) || Math.abs(n[0] - 80) > 24 || Math.abs(n[1] - 80) > 24) continue; if (block(n[0] - 80, n[1] - 80) || (u && w && (block(a + u - 80, b - 80) || block(a - 80, b + w - 80)))) continue; seen.set(key(...n), q[i]); q.push(n); } }
    let c = end || near[1]; const path = []; while (c && c !== s) { path.unshift([(c[0] - 80 + 0.5) * CELL, (c[1] - 80 + 0.5) * CELL]); c = seen.get(key(...c)); } if (end && path.length) path[path.length - 1] = [x, z]; walk.path = path; walk.done = done || null; if (!path.length && done) done();
  }

  // delivery trip and driving
  let trip = null; const drive = { on: false, x: 0, z: 0, a: 0, v: 0, st: 0, in: { t: 0, s: 0 }, g: null, tr: null, max: 14, solid: () => false };
  const makeRig = (n, load) => { const g = new T.Group(), t = rig(farm.tractor); t.scale.setScalar(1.15); g.add(t); g.userData.t = t; g.userData.tr = Array.from({ length: n }, () => { const q = trolley(load || "beej", "#f28c1b"); q.scale.setScalar(1.15); world.add(q); return q; }); world.add(g); return g; };
  const dropRig = g => { if (!g) return; world.remove(g); g.userData.tr.forEach(q => world.remove(q)); };
  const showGarage = v => { for (const [, w] of nodes) if (w.userData.tr) w.userData.tr.visible = v; };
  function follow(g, x, z, a, dt, sp) { g.position.set(x, 0, z); g.rotation.y = a; g.userData.t.userData.roll(sp * dt / 1.15); g.userData.t.userData.body.position.y = Math.sin(uni.uTime.value * 31) * 0.012; let hx = x - Math.sin(a) * 1.5, hz = z - Math.cos(a) * 1.5; for (const q of g.userData.tr) { q.userData.p ??= { x: hx - Math.sin(a) * 3, z: hz - Math.cos(a) * 3 }; const p = q.userData.p, an = Math.atan2(hx - p.x, hz - p.z); p.x = hx - Math.sin(an) * 2.6; p.z = hz - Math.cos(an) * 2.6; q.position.set(p.x, 0, p.z); q.rotation.y = an; q.userData.roll?.(sp * dt); hx = p.x - Math.sin(an) * 1.9; hz = p.z - Math.cos(an) * 1.9; } }
  function sendTrip(n, secs, left) { const half = LANDS[farm.size].s; dropRig(trip?.g); trip = { g: makeRig(n), t: secs - left, T: secs, pts: [[0, half - 3], [0, ROAD.z - 1.4], [ROAD.x - 1.4, ROAD.z - 1.4], [ROAD.x - 1.4, MANDI.z], [MANDI.x - 5, MANDI.z]] }; showGarage(false); }
  function trackTrip(dt) { if (!trip) return; trip.t += dt; const u = trip.t / trip.T; if (u >= 1) { dropRig(trip.g); trip = null; showGarage(true); return; } const P = trip.pts, L = []; let sum = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); sum += d; } const f = u < 0.46 ? u / 0.46 : u < 0.54 ? 1 : (1 - u) / 0.46; let d = f * sum, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const k = d / L[i], x = lerp(P[i][0], P[i + 1][0], k), z = lerp(P[i][1], P[i + 1][1], k), back = u > 0.5; let a = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) + (back ? PI : 0); trip.a ??= a; let da = ((a - trip.a + PI * 3) % (PI * 2)) - PI; trip.a += da * Math.min(1, dt * 4); follow(trip.g, x, z, trip.a, dt, u > 0.46 && u < 0.54 ? 0 : sum * 2 / trip.T); }
  function startDrive(max, n, solidAt) { const half = LANDS[farm.size].s; mode = "drive"; Object.assign(drive, { on: true, x: 0, z: Math.min(half + 14, 43), a: 0, v: 0, st: 0, max, solid: solidAt, g: makeRig(n) }); showGarage(false); avatar.g.visible = false; const d = person(CLOTHES[farm.wear]?.[farm.g] || CLOTHES.saada[farm.g]); d.pose(0, "sit"); d.g.position.set(0, 0.68, -0.72); drive.g.userData.t.add(d.g); cam.fov = W < H ? 70 : 55; cam.updateProjectionMatrix(); cam.position.set(0, 7, half + 1.5); shadowBox(34); hl.visible = false; }
  function endDrive() { dropRig(drive.g); drive.on = false; drive.g = null; mode = "farm"; showGarage(!trip); avatar.g.visible = true; cam.fov = 28; cam.updateProjectionMatrix(); shadowBox(LANDS[farm.size].s + 12); sun.target.position.set(0, 0, 0); sun.position.set(-42, 62, 34); }
  function driveStep(dt) {
    const d = drive, t = d.in.t; d.st = lerp(d.st, d.in.s, 1 - Math.exp(-dt * 6)); const road = onRoad(d.x, d.z, 1), top = d.max * (road ? 1 : 0.62); d.v += (t > 0 ? t * 9 : t < 0 ? (d.v > 0.5 ? -16 : -5) : 0) * dt; d.v -= d.v * (t ? 0.25 : 0.9) * dt; d.v = clamp(d.v, -4, Math.max(top, d.v - 12 * dt)); d.a -= d.st * dt * clamp(d.v / 5, -1, 1) * (1.25 - Math.min(0.55, d.v / 40));
    const nx = d.x + Math.sin(d.a) * d.v * dt, nz = d.z + Math.cos(d.a) * d.v * dt, bad = d.solid(nx, nz) || Math.abs(nx) > 124 || nz > 118 || nz < river(nx) + 8; if (bad) { d.v *= -0.25; if (Math.abs(d.v) < 0.4) d.v = 0; } else { d.x = nx; d.z = nz; }
    follow(d.g, d.x, d.z, d.a, dt, d.v); d.g.userData.t.userData.steer(-d.st * 0.45); if (!road && Math.abs(d.v) > 4 && Math.random() < dt * 14) burst(d.x - Math.sin(d.a) * 2, 0.2, d.z - Math.cos(d.a) * 2, ["#c9a26a", "#b98f58"], 2, 2);
    const back = W < H ? 13 : 11, k = 1 - Math.exp(-dt * 3.6), cx = d.x - Math.sin(d.a) * back, cz = d.z - Math.cos(d.a) * back; cam.position.lerp(hit.set(cx, 5.6 + Math.abs(d.v) * 0.05, cz), k); cam.lookAt(d.x + Math.sin(d.a) * 5, 1.9, d.z + Math.cos(d.a) * 5); sun.target.position.set(d.x, 0, d.z); sun.position.set(d.x - 42, 62, d.z + 34);
  }
  const beam = new T.Mesh(new T.CylinderGeometry(3, 3, 26, 24, 1, true), new T.MeshBasicMaterial({ color: "#ffc21a", transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false, fog: false })); beam.visible = false; beam.position.y = 13; world.add(beam);

  // showroom: a warm studio for the tractor, clothes and homes
  const show = new T.Scene(), sg = new T.Group(); show.background = new T.Color("#17120f"); show.fog = new T.Fog("#17120f", 38, 90); show.add(sg);
  { const key = new T.SpotLight("#fff0d4", 1500, 60, 0.62, 0.7); key.position.set(8, 15, 11); key.castShadow = true; key.shadow.mapSize.setScalar(1024); key.shadow.bias = -0.0008; const rim = new T.SpotLight("#ff5f8f", 700, 60, 0.8, 0.8); rim.position.set(-13, 8, -10); const bl = new T.SpotLight("#5fd0ff", 420, 60, 0.8, 0.8); bl.position.set(13, 5, -9); show.add(key, rim, bl, new T.HemisphereLight("#fff3dd", "#6a5040", 2.1), new T.DirectionalLight("#fff6e4", 1.5).translateZ(10).translateY(4));
    const b = new Build(); b.cyl(6.4, 6.7, 0.3, "#2b221c", [0, -0.16, 0], [0, 0, 0], 56).add(new T.TorusGeometry(6.35, 0.07, 6, 90), "#ffc21a", [0, 0, 0], [PI / 2, 0, 0]); const fl = new T.Mesh(new T.CircleGeometry(60, 48).rotateX(-PI / 2), new T.MeshPhongMaterial({ color: "#6a5748", shininess: 40, specular: "#6b5238" })); fl.position.y = -0.3; fl.receiveShadow = true; const wall = new Build(); for (let i = 0; i < 26; i++) { const a = PI * 0.3 + i / 25 * PI * 1.4; wall.box(4.6, 13, 0.3, i % 2 ? "#7a5a44" : "#87654c", [Math.sin(a) * 21, 6, Math.cos(a) * 21], [0, a, 0]); } const st = new Build(); for (let i = 0; i < 11; i++) { const a = PI * 0.72 + i / 10 * PI * 0.92; st.box(0.18, 6.6, 0.08, i % 2 ? "#ffd9a0" : "#ffb35c", [Math.sin(a) * 20.4, 5.2, Math.cos(a) * 20.4], [0, a, 0]); } show.add(b.mesh(solid, false), fl, wall.mesh(solid, false), new T.Mesh(st.geo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false }))); }
  const stage = { yaw: 0.75, spin: 0.18, obj: null, person: null, dist: 13, y: 1.3, shift: 0, k: "" }, glowOn = v => (glow.emissiveIntensity = v);
  function showroom(kind, F) { // kind: tractor | home | wear | null
    if (!kind) { mode = "farm"; cam.fov = 28; cam.updateProjectionMatrix(); return; } mode = "show"; sg.clear(); stage.person = null; let o;
    if (kind === "tractor") { o = rig(F.tractor); stage.dist = 9.6; stage.y = 1.55; } else if (kind === "home") { o = new T.Group(); const h = home(F.home, F.wall); h.scale.multiplyScalar(0.92); o.add(h); stage.dist = 19; stage.y = 3; } else { const q = person(CLOTHES[F.wear]?.[F.g] || CLOTHES.saada[F.g]); q.g.scale.setScalar(2); o = q.g; stage.person = q; stage.dist = 9.2; stage.y = 1.95; }
    sg.add(o); if (stage.k !== kind) { stage.yaw = kind === "tractor" ? 0.75 : 0.3; stage.k = kind; } cam.fov = 34; cam.updateProjectionMatrix();
  }

  // pictures of items for buttons and signs, taken from the real models
  let TR = null; const pics = {}, ps = new T.Scene(), pc = new T.PerspectiveCamera(26, 1, 0.1, 200); { const s = new T.DirectionalLight("#fff3d6", 3.1); s.position.set(-3, 6, 5); ps.add(s, new T.HemisphereLight("#eaf6ff", "#8a8450", 1.7)); }
  const trim = src => { // cut the empty border so small things fill their picture
    const c = document.createElement("canvas"), n = 168; c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, n, n).data; let a = n, b = n, e = 0, f = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 20) { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); }
    if (e <= a) return c.toDataURL(); const s = Math.max(e - a, f - b) + 8; g.clearRect(0, 0, n, n); g.imageSmoothingQuality = "high"; g.drawImage(src, (a + e - s) / 2, (b + f - s) / 2, s, s, 0, 0, n, n); return c.toDataURL("image/png"); };
  function pic(key, make) {
    if (pics[key]) return pics[key]; if (!TR) { TR = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); TR.setPixelRatio(1); TR.setSize(168, 168, false); TR.toneMapping = T.NeutralToneMapping; }
    const o = make(); ps.add(o); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; pc.position.set(c.x + r * 2.35, c.y + r * 1.75, c.z + r * 3.3); pc.lookAt(c); TR.render(ps, pc); ps.remove(o); return (pics[key] = trim(TR.domElement));
  }
  const picCrop = k => pic("c" + k, () => { const g = new T.Group(); for (const [x, z] of [[-0.24, 0.05], [0.24, -0.12], [0.03, 0.3]]) { const m = new T.Mesh(crop(k), solid); m.position.set(x * (k === "tarbooz" || k === "kaddu" ? 1.5 : 1), 0, z); g.add(m); } return g; });
  const picItem = k => pic("i" + k, () => { const g = item(k); g.traverse(m => m.material === treeMat && (m.material = solid)); return g; });
  const picHome = (k, w) => pic("h" + k + w, () => home(k, w)), picWear = (k, g) => pic("w" + k + g, () => person(CLOTHES[k][g]).g), picRig = t => pic("r" + JSON.stringify(t), () => rig(t));
  const picMade = k => pic("m" + k, () => { const b = new Build(); if (k === "anda") for (const [x, z] of [[-0.2, 0], [0.2, 0.05], [0, 0.32]]) b.ball(0.2, "#f3dcc0", [x, 0.24, z], [1, 1.28, 1], 14, { top: "#fff6e8" }); else b.cyl(0.3, 0.38, 0.7, "#d8dde2", [0, 0.35, 0], [0, 0, 0], 18, { top: "#f7fafc" }).cyl(0.22, 0.3, 0.16, "#c3cad0", [0, 0.78, 0], [0, 0, 0], 18).cyl(0.25, 0.25, 0.1, "#fffdf6", [0, 0.88, 0], [0, 0, 0], 18).torus(0.25, 0.03, "#8f99a1", [0, 0.8, 0], [PI / 2, 0, 0]); return b.mesh(); });

  let last = 0; const A = new T.Color(), D = [new T.Color("#4aa8dd"), new T.Color("#d5eef6"), new T.Color("#bfe3f2"), new T.Color("#fff0cf"), new T.Color("#d9f1ff")], Nn = [new T.Color("#0b1a3f"), new T.Color("#33407a"), new T.Color("#1c2750"), new T.Color("#8fa6ff"), new T.Color("#6f86e8")];
  function frame(dt) {
    dt = Math.min(dt, 0.08); const t = (uni.uTime.value += dt); tod += (todT - tod) * Math.min(1, dt * 1.6);
    if (mode === "show") { stage.yaw += stage.spin * dt; sg.rotation.y = stage.yaw; stage.person?.pose(t, "wave"); glow.emissiveIntensity = 0.75; const d = stage.dist * (W < H ? 1.7 : 1), sh = W < H ? 0 : stage.dist * 0.16; cam.position.set(sh, stage.y + d * 0.2, d); cam.lookAt(sh, stage.y - (W < H ? d * 0.13 : 0), 0); R.render(show, cam); return; }
    glow.emissiveIntensity = tod * 1.15; skyU.a.value.lerpColors(D[0], Nn[0], tod); skyU.b.value.lerpColors(D[1], Nn[1], tod); world.fog.color.lerpColors(D[2], Nn[2], tod); sun.color.lerpColors(D[3], Nn[3], tod); sun.intensity = lerp(3, 1.7, tod); hemi.intensity = lerp(1.4, 1.5, tod); hemi.color.lerpColors(D[4], Nn[4], tod); fill.intensity = lerp(0.6, 0.35, tod); outer.userData.cloud.material.opacity = 0.85 - tod * 0.7; outer.userData.cloud.rotation.y = t * 0.003;
    last += dt; if (last > 0.7) { last = 0; plots(); }
    for (const f of ticks) f(t); for (const { a, q } of beasts) { a.rotation.y = a.userData.ry + Math.sin(t * 0.35 + q) * 0.5; if (a.userData.head) a.userData.head.rotation.x = Math.max(0, Math.sin(t * 0.6 + q)) * 0.55; } outer.userData.folk.forEach((p, i) => p.pose(t, i % 2 ? "idle" : "wave"));
    const g = avatar.g; if (walk.path.length) { const [x, z] = walk.path[0], dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz), s = 7 * dt; if (d <= s) { g.position.set(x, 0, z); walk.path.shift(); if (!walk.path.length && walk.done) { const f = walk.done; walk.done = null; f(); } } else { g.position.x += dx / d * s; g.position.z += dz / d * s; const a = Math.atan2(dx, dz); let da = ((a - g.rotation.y + PI * 3) % (PI * 2)) - PI; g.rotation.y += da * Math.min(1, dt * 12); } avatar.pose(t, "walk"); } else avatar.pose(t, avatar.cheer > t ? "dance" : "idle");
    bubbles.forEach((s, i) => s.visible && s.userData && (s.position.y = s.userData.y + Math.sin(t * 2.6 + i) * 0.16));
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts.splice(i, 1); continue; } p.vy -= 13 * dt; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt; } pm.count = parts.length; parts.forEach((p, i) => { O.position.set(p.x, p.y, p.z); O.rotation.set(p.l * 5, p.l * 7, 0); O.scale.setScalar(p.s * Math.min(1, p.l * 2)); O.updateMatrix(); pm.setMatrixAt(i, O.matrix); pm.setColorAt(i, A.set(p.c)); }); if (parts.length) { pm.instanceMatrix.needsUpdate = true; pm.instanceColor.needsUpdate = true; }
    trackTrip(dt); if (mode === "drive") { driveStep(dt); beam.material.opacity = 0.28 + Math.sin(t * 3) * 0.1; } else aim(dt);
    sky.position.copy(cam.position); R.render(world, cam);
  }
  fit();
  return { R, cam, view, walk, drive, stage, MANDI, ROAD, buildLand, buildFarm, add, drop, redo, place, dress, plots, grow, signs, mark, settle, burst, pick, cast, screen, goTo, sendTrip, startDrive, endDrive, beam, showroom, picCrop, picItem, picHome, picWear, picRig, picMade, frame, fit,
    night: v => (todT = v ? 1 : 0), cheer: s => (avatar.cheer = uni.uTime.value + s), get mode() { return mode; }, get trip() { return trip; }, get avatar() { return avatar; }, set intro(v) { still = v; }, onRoad };
}
