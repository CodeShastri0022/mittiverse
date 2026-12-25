// The live 3D stage: camera, input, walking, driving, the player's field, the help caravan and the film.
import { T, Build, solid, clamp, lerp, smooth, ease, uni, scatter } from "./util.js";
import { createWorld, FIELD, roads, along, groundAt, heightAt } from "./world.js";
import { FARMS, CROPS, CLANS, NEEDS, FILM } from "./farms.js";
import { S, save, level, L } from "./state.js";
import { sound } from "./audio.js";
import * as P from "./props.js";

const TIERS = { low: { dpr: 1, shadow: 0, trees: 240, grass: 3500 }, mid: { dpr: 1.5, shadow: 1024, trees: 420, grass: 8000 }, high: { dpr: 2, shadow: 2048, trees: 800, grass: 20000 } };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createStage(canvas, on) {
  const coarse = matchMedia("(pointer: coarse)").matches, tier = S.quality !== "auto" ? S.quality : coarse || (navigator.deviceMemory || 8) < 4 ? "mid" : "high", Q = { ...TIERS[tier] };
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let dpr = Math.min(devicePixelRatio || 1, Q.dpr); gl.setPixelRatio(dpr); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 0.92; gl.shadowMap.enabled = Q.shadow > 0; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(48, 1, 0.3, 900), W = (P.setDetail(tier === "high"), createWorld(scene, Q));
  for (const f of FARMS) { for (const n of NEEDS) W.farms[f.id].set(n.id, (S.needs[f.id] || []).includes(n.id)); W.farms[f.id].set("fest", (S.needs[f.id] || []).length === NEEDS.length); }

  const st = { mode: "home", t: 0, clock: "game", scroll: 0, cine: null, focus: new T.Vector3(), keys: {}, joy: [0, 0], crop: "carrot" };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  // ---- orbit camera
  const o = { x: 0, y: 3, z: 0, yaw: 0.7, pitch: 0.42, dist: 46 }, g = { ...o }; let fly = null;
  const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
  function flyTo(to, dur = 2.4, done) { const from = { ...o }; const d = Math.hypot(to.x - from.x, to.z - from.z); to = { ...g, ...to }; to.yaw = from.yaw + angle(to.yaw - from.yaw); if (calm) dur = 0.01; fly = { from, to, dur: dur + d * 0.012, t: 0, lift: Math.min(46, d * 0.34), done }; }
  const front = (p, ry, dist, pitch = 0.16, side = 0.5) => ({ x: p.x, y: p.y + 1.25, z: p.z, yaw: ry + side, pitch, dist });
  const wide = () => innerWidth > 820;
  function lookFarm(id, done) { const F = W.farms[id], p = F.whoPos, yaw = F.f.ry + 0.35, w = wide(); flyTo({ ...front(p, yaw, w ? 5.6 : 6.6, 0.1, -0.35), panel: 1 }, 2.4, done); F.hello = st.t + 9; }
  const lookVillage = () => flyTo({ x: 0, y: 3, z: 2, yaw: 0.75, pitch: 0.46, dist: wide() ? 50 : 62 });
  const lookField = () => flyTo({ x: FIELD.x, y: 2.2, z: FIELD.z, yaw: 0.5, pitch: 0.78, dist: wide() ? 21 : 29 }, 1.8);
  const lookBazaar = () => flyTo({ x: -14, y: 3.4, z: 11.4, yaw: 1.75, pitch: 0.2, dist: 13 }, 2);
  const lookSchool = () => flyTo({ x: -4, y: 4, z: 25, yaw: PI_ - 0.35, pitch: 0.2, dist: 20 }, 2);
  const PI_ = Math.PI;

  // ---- player
  const clan = () => CLANS.find(c => c.id === S.clan) || CLANS[3];
  let me; const makeMe = () => { const p = me?.g.position.clone() || V(3, 0, 13), r = me?.g.rotation.y || 0, par = me?.g.parent || scene, seen = me?.g.visible; if (me) par.remove(me.g); me = P.person({ g: "m", kid: 0, top: clan().c, low: "#22405e", head: "hair", hc: "#000", skin: "#b57a4e" }); me.g.position.copy(p); me.g.rotation.y = r; par.add(me.g); me.g.visible = par !== scene ? seen : st.mode === "walk" || st.mode === "drive"; }; makeMe();
  const trac = W.tractor, drv = { v: 0, r: trac.rotation.y };
  function setMode(m) {
    if (m === st.mode) return; const was = st.mode; st.mode = m; fly = null; st.drag = null;
    me.g.visible = m === "walk" || m === "drive"; scene.add(me.g); me.g.scale.setScalar(1);
    if (m === "walk") { if (was === "drive") { const r = trac.rotation.y; me.g.position.set(trac.position.x + Math.cos(r) * 2, 0, trac.position.z - Math.sin(r) * 2); } else { let x = g.x, z = g.z, k = 0; while (W.blocked(x, z, 0.6) && k < 40) { x = g.x + Math.cos(k) * k * 0.5; z = g.z + Math.sin(k) * k * 0.5; k++; } if (W.blocked(x, z)) { x = 3; z = 13; } me.g.position.set(x, 0, z); me.g.rotation.y = g.yaw + PI_; } g.pitch = 0.2; g.dist = 6.2; }
    if (m === "drive") { drv.v = 0; drv.r = trac.rotation.y; g.yaw = drv.r + PI_; g.pitch = 0.3; g.dist = 10; }
    if (m === "orbit" && (was === "walk" || was === "drive")) { g.pitch = 0.45; g.dist = 34; }
    on.mode?.(m);
  }

  // ---- the player's own field
  const fx = i => FIELD.x + ((i % FIELD.cols) - (FIELD.cols - 1) / 2) * FIELD.s, fz = i => FIELD.z + ((i / FIELD.cols | 0) - (FIELD.rows - 1) / 2) * FIELD.s, fy = heightAt(FIELD.x, FIELD.z) + 0.04;
  const bedG = (() => { const b = new Build().box(1.9, 0.2, 1.9, "#ffffff", [0, 0, 0]); for (let i = 0; i < 3; i++) b.cyl(0.17, 0.34, 1.9, "#ffffff", [-0.6 + i * 0.6, 0.12, 0], [PI_ / 2, 0, 0], 5); return b.geo(); })();
  const beds = scatter(bedG, solid, S.tiles.map((_, i) => ({ x: fx(i), y: fy, z: fz(i), c: "#fff" }))); scene.add(beds);
  { const b = new Build(), hw = FIELD.cols + 0.7, hd = FIELD.rows + 0.7; for (const s of [-1, 1]) { for (let i = -hw; i <= hw; i += 1.45) b.cyl(0.05, 0.06, 0.95, "#8a5a34", [FIELD.x + i, fy + 0.4, FIELD.z + s * hd], [0, 0, 0], 6); for (let i = -hd; i <= hd; i += 1.45) if (s < 0 || Math.abs(i) > 1.5) b.cyl(0.05, 0.06, 0.95, "#8a5a34", [FIELD.x + s * hw, fy + 0.4, FIELD.z + i], [0, 0, 0], 6); for (const y of [0.4, 0.72]) { b.cyl(0.03, 0.03, hw * 2, "#c98a4b", [FIELD.x, fy + y, FIELD.z + s * hd], [0, 0, PI_ / 2], 5); if (s < 0) b.cyl(0.03, 0.03, hd * 2, "#c98a4b", [FIELD.x - hw, fy + y, FIELD.z], [PI_ / 2, 0, 0], 5); } } scene.add(b.mesh()); }
  const plants = {}; for (const c of CROPS) { const m = scatter(W.cropMesh(c.id), W.cropMat, Array.from({ length: 192 }, () => ({ x: 0, y: -9, z: 0 })), true); m.frustumCulled = false; plants[c.id] = m; scene.add(m); }
  const cropOf = id => CROPS.find(c => c.id === id), growth = t => (t.s === 3 ? clamp((Date.now() - t.t) / 1000 / cropOf(t.c).grow) : 0);
  const ob = new T.Object3D(), cl = new T.Color(); let nextDraw = 0;
  function drawField(t) {
    if (t < nextDraw) return; nextDraw = t + 0.12; const n = {}; for (const c in plants) n[c] = 0;
    S.tiles.forEach((q, i) => { ob.position.set(fx(i), fy - (q.s ? 0 : 0.03), fz(i)); ob.rotation.y = 0; ob.scale.set(1, q.s ? 1 : 0.3, 1); ob.updateMatrix(); beds.setMatrixAt(i, ob.matrix); beds.setColorAt(i, cl.set(q.s === 0 ? "#9c8a55" : q.s === 3 ? "#5a3b25" : "#94673f")); if (q.s >= 2) { const k = growth(q), sc = q.s === 2 ? 0.14 : 0.22 + k * 1.0, ripe = k >= 1; for (let j = 0; j < 4; j++) { ob.position.set(fx(i) + (j % 2 - 0.5) * 0.9, fy + 0.2 + (ripe ? Math.abs(Math.sin(t * 3 + i)) * 0.09 : 0), fz(i) + ((j >> 1) - 0.5) * 0.9); ob.rotation.y = i * 1.7 + j * 2; ob.scale.setScalar(sc); ob.updateMatrix(); plants[q.c].setMatrixAt(n[q.c]++, ob.matrix); } } });
    beds.instanceColor.needsUpdate = beds.instanceMatrix.needsUpdate = true; for (const c in plants) { plants[c].count = n[c]; plants[c].instanceMatrix.needsUpdate = true; }
  }
  function work(i, soft) { // one tile, its next job
    const q = S.tiles[i]; if (!q) return null; let r;
    if (q.s === 0) { q.s = 1; r = "soil"; } else if (q.s === 1) { q.s = 2; q.c = st.crop; r = "seed"; } else if (q.s === 2) { q.s = 3; q.t = Date.now(); r = "water"; } else if (growth(q) >= 1) { const c = cropOf(q.c); S.tiles[i] = { s: 1 }; S.credits += c.pay; r = "coin"; burst(V(fx(i), fy + 0.8, fz(i)), 7, 1.6); } else if (!soft) r = "wait";
    if (r) { nextDraw = 0; save(); on.work?.(r, q); if (r !== "wait") sound.fx(r); } return r;
  }
  const tileAt = p => { const c = Math.round((p.x - FIELD.x) / FIELD.s + (FIELD.cols - 1) / 2), r = Math.round((p.z - FIELD.z) / FIELD.s + (FIELD.rows - 1) / 2); return c < 0 || r < 0 || c >= FIELD.cols || r >= FIELD.rows ? -1 : r * FIELD.cols + c; };
  setInterval(() => { if (W.season === "barsaat") { let k = 0; S.tiles.forEach(q => { if (q.s === 2) { q.s = 3; q.t = Date.now(); k = 1; } }); if (k) { save(); on.work?.("rain"); } } }, 3000);

  // ---- petals and dust
  const PN = 260, pet = scatter(new T.CircleGeometry(0.09, 5), new T.MeshBasicMaterial({ side: T.DoubleSide }), Array.from({ length: PN }, (_, i) => ({ x: 0, y: -50, z: 0, c: ["#ffc21a", "#e0195f", "#ff7a1a", "#ffffff", "#ff9ac0"][i % 5] }))), pp = Array.from({ length: PN }, () => ({ l: 0 })); pet.frustumCulled = false; pet.receiveShadow = false; scene.add(pet); let pi = 0;
  function burst(p, n, up = 5, wd = 1) { for (let i = 0; i < n; i++) { const q = pp[pi = (pi + 1) % PN], a = Math.random() * 6.28, r = Math.random() * 2.2 * wd; Object.assign(q, { l: 2.6 + Math.random() * 2, x: p.x + Math.cos(a) * r * 0.3, y: p.y, z: p.z + Math.sin(a) * r * 0.3, vx: Math.cos(a) * r, vy: up * (0.6 + Math.random() * 0.6), vz: Math.sin(a) * r, r: Math.random() * 6 }); } }
  const dustT0 = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(222,190,145,.75)"); q.addColorStop(1, "rgba(222,190,145,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), dustM = new T.SpriteMaterial({ map: dustT0, transparent: true, opacity: 0.5, depthWrite: false }), dust = Array.from({ length: 36 }, () => { const m = new T.Sprite(dustM); m.visible = false; scene.add(m); return { m, l: 0 }; }); let di = 0, dustT = 0;
  const puff = p => { const d = dust[di = (di + 1) % dust.length]; d.l = 1; d.m.position.set(p.x + (Math.random() - 0.5) * 1.6, p.y + 0.25, p.z + (Math.random() - 0.5) * 1.6); };
  function particles(dt) {
    let live = false; pp.forEach((q, i) => { if (q.l <= 0) return; live = true; q.l -= dt; q.vy -= 5.2 * dt; if (q.vy < -1.1) q.vy = -1.1; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; ob.position.set(q.x, q.l > 0 ? q.y : -50, q.z); ob.rotation.set(q.r + q.l * 4, q.l * 3, 0); ob.scale.setScalar(1.3); ob.updateMatrix(); pet.setMatrixAt(i, ob.matrix); }); if (live) pet.instanceMatrix.needsUpdate = true; pet.visible = live; ob.rotation.set(0, 0, 0);
    for (const d of dust) { d.l -= dt * 0.9; d.m.visible = d.l > 0; if (d.l > 0) { d.m.scale.setScalar(1 + (1 - d.l) * 3); d.m.position.y += dt * 0.4; } }
  }

  // ---- the caravan
  let con = null; const COL = ["#d6262b", "#1f6fd0", "#2e8b3d", "#f28c1b", "#7b3fa0", "#0f8f8a"];
  function buildConvoy(kind, size) {
    const grp = new T.Group(), u = [], c = clan().c; scene.add(grp); const add = (g, back, side, up = {}) => { grp.add(g); u.push({ g, back, side, ...up }); };
    const tr = (col, back, side, load) => { const t = P.tractor(col, c); add(t, back, side); const d = P.person({ g: u.length % 2 ? "f" : "m", mo: 2, top: COL[(u.length + 2) % 6], low: "#efe6d2", head: u.length % 2 ? "dupatta" : "pagri", hc: c, skin: "#a86a42" }); d.g.position.set(0, 0.62, -0.68); d.pose(0, "sit"); t.add(d.g); if (load) add(P.trolley(kind, COL[(u.length + 3) % 6]), back + 3.35, side); };
    tr("#d6262b", 0, 0, true); let b = 8.4; for (let i = 0; i < size; i++) { tr(COL[(i + 1) % 6], b, 0, true); b += 8; }
    const n = 4 + size * 2; for (let i = 0; i < n; i++) { const p = P.person({ g: i % 3 === 1 ? "f" : "m", kid: i % 5 === 4, mo: i % 2 ? 2 : 0, top: i % 2 ? c : "#fff6df", low: i % 3 === 1 ? COL[i % 6] : "#e9dfc8", head: i % 3 === 1 ? "odhni" : i % 5 === 4 ? "hair" : "pagri", hc: i % 2 ? "#ffc21a" : c, skin: ["#a86a42", "#8a5433", "#c48a5c"][i % 3] }); add(p.g, (i >> 1) * 3.4 - 2.6, i % 2 ? 1.75 : -1.75, { p }); if (i < 4) { const f = P.flag(c, 2.7); f.position.set(0.3, 0.6, 0.15); p.g.add(f); u[u.length - 1].f = f; } }
    return { grp, u, tail: b };
  }
  function moveConvoy(c, road, s, ds, t, walk = "walk") { for (const q of c.u) { const a = along(road, Math.max(0.5, s - q.back)), nx = Math.cos(a.ry), nz = -Math.sin(a.ry); q.g.position.set(a.v.x + nx * q.side, a.v.y, a.v.z + nz * q.side); if (q.p) q.g.position.y = groundAt(q.g.position.x, q.g.position.z); q.g.rotation.set(-a.pitch, a.ry, 0, "YXZ"); q.g.userData.roll?.(ds); q.g.userData.flag?.userData.tick(t); q.f?.userData.tick(t); q.p?.pose(t, walk, 1.25); if (ds > 0 && q.g.userData.body && t > dustT) { puff(q.g.position); } } if (t > dustT) dustT = t + 0.14; }
  const dropConvoy = () => { if (con) { scene.remove(con.grp); con = null; } };
  /** Runs the whole journey, then reveals what was delivered. */
  function caravan(id, need, done) {
    dropConvoy(); st.mode === "orbit" || setMode("orbit"); const road = roads.find(r => r.a === "v" && r.b === id), c = buildConvoy(need, Math.min(4, 1 + level(S.hearts))), F = W.farms[id]; con = c; const s0 = Math.min(30, 11 + c.tail * 0.4), dur = calm ? 0.01 : 15; let s = s0, u0 = 0;
    st.cine = { skip: () => (u0 = dur), end: false, step(dt, t) {
      u0 += dt; const k = clamp(u0 / dur), e = k < 0.12 ? k * k / 0.24 / 0.88 * 0.9 : lerp(0.0614, 1, 1 - Math.pow(1 - (k - 0.12) / 0.88, 1.35)), ns = lerp(s0, road.len, e); moveConvoy(c, road, ns, Math.max(0, ns - s), t); s = ns;
      const a = along(road, Math.max(0, s - 4)), fw = V(Math.sin(a.ry), 0, Math.cos(a.ry)), rt = V(fw.z, 0, -fw.x), K = [[0, -3.4, 1.9, 11, 0], [0.3, -9, 4, 3, -3], [0.62, -7, 7.5, -15, 3], [1, -5, 5.2, -12, 6]]; let i = 0; while (i < 2 && K[i + 1][0] < k) i++; const A = K[i], B = K[i + 1], m = smooth(0, 1, (k - A[0]) / (B[0] - A[0])), q = j => lerp(A[j], B[j], m);
      const p = a.v.clone().addScaledVector(rt, q(1)).addScaledVector(fw, q(3)); p.y += q(2); p.y = Math.max(p.y, groundAt(p.x, p.z) + 1.3); const l = a.v.clone().addScaledVector(fw, q(4)); l.y += 1.3; shot(p, l, k === 0 ? 1 : 1 - Math.exp(-dt * 5)); st.focus.copy(a.v);
      if (k >= 1) { st.cine = null; F.set(need, true, true); F.party = st.t + 11; sound.fx("dhol"); for (let j = 0; j < 5; j++) setTimeout(() => burst(F.whoPos.clone().add(V(0, 2.2, 0)), 44, 6.5, 2.4), j * 600); const w = { beej: [-10, -14], paani: [3, -8], ped: [-6, -16], gyaan: [-13, 11], }[need], n = F.wpos(...w).add(V(0, 1.4, 0)); syncOrbit(); flyTo({ x: n.x, y: n.y + 0.6, z: n.z, yaw: F.f.ry + (need === "gyaan" ? 0.95 : need === "beej" ? 2.5 : 0.12), pitch: need === "ped" || need === "beej" ? 0.42 : 0.24, dist: need === "gyaan" ? 13 : need === "ped" ? 34 : need === "beej" ? 24 : 17 }, 2); done?.(); }
    } };
  }
  function festival(id) { const F = W.farms[id]; F.set("fest", true, true); if (st.clock === "game") W.hour = 17.3; F.party = st.t + 25; sound.fx("dhol"); const p = F.wpos(0, 17).add(V(0, 2.5, 0)); flyTo({ x: p.x, y: p.y, z: p.z, yaw: F.f.ry + 0.15, pitch: 0.2, dist: 22 }, 2.4); for (let j = 0; j < 9; j++) setTimeout(() => burst(p, 50, 8, 3.5), j * 700); }

  // ---- film
  function film(cb, end) {
    const F = i => W.farms[["rajasthan", "haryana", "punjab", "kerala", "maharashtra", "haryana"][i]], keep = [st.clock, W.hour, W.season]; W.season = "basant"; st.clock = "hold"; let n = -1, u = 0; const LEN = 6.2;
    const shots = [
      k => [0, F(0).wpos(14 - k * 6, 26), 7 - k * 2, F(0).wpos(-6, 0), 2.5], k => [1, F(1).wpos(1.2 - k * 1.5, 12.4 - k * 0.6), 1.9, F(1).wpos(-2.7, 7.6), 1.65], k => [2, F(2).wpos(22 - k * 15, 14), 1.5 + k * 1.8, F(2).wpos(12, -6), 1.2],
      k => [3, F(3).wpos(24, 12 - k * 20), 3.2 + k * 1.5, F(3).wpos(6, -4), 1], k => [4, F(4).wpos(-1.5 - k * 1.2, 10.5 - k), 1.8, F(4).wpos(-2.7, 7.6), 1.7], k => [5, V(-50 + k * 16, 0, 60 - k * 12), 30 + k * 12, V(0, 0, 0), 4]];
    setMode("orbit"); st.cine = { skip: () => (n = 99), step(dt) {
      u += dt; const i = Math.floor(u / LEN); if (i >= FILM.length || n > 90) { st.cine = null; [st.clock, W.hour, W.season] = keep; syncOrbit(); lookVillage(); return end(n <= 90); }
      if (i !== n) { n = i; cb(L(FILM[i].t), i); } const k = (u % LEN) / LEN, [, p, y, l, ly] = shots[i](k); const nx = FILM[Math.min(i + 1, FILM.length - 1)].h; W.hour = lerp(FILM[i].h, nx, smooth(0.55, 1, k)); p.y = Math.max(groundAt(p.x, p.z), 0) + y; l.y = groundAt(l.x, l.z) + ly; shot(p, l, k < 0.05 ? 1 : 0.2); st.focus.copy(l); if (i === 4) W.farms.maharashtra.hello = st.t + 1;
    } };
  }

  // ---- camera application
  const cp = V(0, 20, 50), clk = V(0, 0, 0); let shift = 0;
  function shot(p, l, k) { cp.lerp(p, k); clk.lerp(l, k); }
  function orbitPose(q) { const c = Math.cos(q.pitch); return V(q.x + Math.sin(q.yaw) * c * q.dist, q.y + Math.sin(q.pitch) * q.dist, q.z + Math.cos(q.yaw) * c * q.dist); }
  function syncOrbit() { const d = cp.clone().sub(clk); Object.assign(o, { x: clk.x, y: clk.y, z: clk.z, dist: d.length(), pitch: Math.asin(clamp(d.y / d.length(), -1, 1)), yaw: Math.atan2(d.x, d.z) }); Object.assign(g, o); }

  // Home page: one camera pose and one hour per section, blended by scroll.
  const HOME = () => { const a = W.farms.haryana, b = W.farms.punjab, w = wide(); const fw = a.whoPos, rd = roads.find(r => r.b === "punjab"), at = along(rd, 58), rp = at.v.clone().add(V(Math.cos(at.ry) * -5 + Math.sin(at.ry) * 5, 3.6, -Math.sin(at.ry) * -5 + Math.cos(at.ry) * 5)), rl = along(rd, w ? 47 : 45).v.add(V(0, w ? 1.5 : 0.3, 0)); if (w) rl.add(V(Math.cos(at.ry) * -2.5, 0, Math.sin(at.ry) * 2.5)); return [
    { p: V(-27, 15, 45), l: V(w ? -3 : 3, w ? 6.5 : 8, 0), h: 7.3 }, { p: a.wpos(w ? 0.2 : -1.2, w ? 11.6 : 13.4).setY(fw.y + 1.9), l: a.wpos(w ? -4.2 : -2.6, 7.4).setY(fw.y + (w ? 1.35 : 0.5)), h: 8.6 },
    { p: rp, l: rl, h: 10.5 }, { p: V(FIELD.x + 5, 8.2, FIELD.z + 13), l: V(FIELD.x + (w ? -4 : 0), 2, FIELD.z - 1), h: 13.5 }, { p: V(-4, 4.6, 14.5), l: V(-15, w ? 3.6 : 2.6, w ? 14 : 11.5), h: 16.7 }, { p: b.wpos(-22, 27).setY(b.f.h + 10), l: b.wpos(w ? 0 : 0, 0).setY(b.f.h + 1), h: 18.4 }, { p: V(26, 11, 32), l: V(0, 4, 0), h: 19.6 }]; };
  let home = HOME(); let parade = null;

  // ---- input
  const ray = new T.Raycaster(), nd = new T.Vector2(), ptr = new Map(); let moved = 0, pinch = 0;
  const hit = e => { nd.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(nd, cam); const r = ray.ray, t = r.origin.y > fy ? (fy + 0.2 - r.origin.y) / r.direction.y : -1; return t > 0 ? r.at(t, V()) : null; };
  const wp = V(); function pickAt(e) { nd.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(nd, cam); let best = null, bd = 1e9; for (const p of W.picks) { p.o.getWorldPosition(wp); wp.y += p.dy; const d = ray.ray.distanceToPoint(wp), z = wp.distanceTo(cam.position); if (d < p.r + z * 0.008 && z < bd && wp.clone().sub(cam.position).dot(ray.ray.direction) > 0) { best = p; bd = z; } } return best; }
  const alt = () => st.alt && st.alt.mode !== "off" && st.mode !== "home"; // the map of India or a tehsil is on screen
  canvas.addEventListener("pointerdown", e => { if (st.mode === "home") return; canvas.setPointerCapture(e.pointerId); if (alt()) return st.alt.ev.down(e); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); st.drag = null; } else { const p = hit(e), i = p ? tileAt(p) : -1; st.drag = st.mode === "orbit" && i >= 0 && !st.cine && e.button === 0 && g.dist < 45 ? { i } : null; if (st.drag) work(i); } });
  canvas.addEventListener("pointermove", e => {
    if (alt()) return st.alt.ev.move(e, canvas);
    if (!ptr.has(e.pointerId)) { if (st.mode !== "home" && e.pointerType === "mouse") { const h = pickAt(e), p = hit(e); canvas.style.cursor = h || (p && tileAt(p) >= 0) ? "pointer" : "grab"; } return; }
    const l = ptr.get(e.pointerId), dx = e.clientX - l[0], dy = e.clientY - l[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (st.cine) return;
    if (st.drag) { const p = hit(e), i = p ? tileAt(p) : -1; if (i >= 0 && i !== st.drag.i) { st.drag.i = i; work(i, true); } return; }
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); g.dist = clamp(g.dist * pinch / d, 3, 120); pinch = d; pan(dx / 2, dy / 2); fly = null; }
    else if ((e.buttons & 2 || e.shiftKey) && st.mode === "orbit") pan(dx, dy); else { g.yaw -= dx * 0.0052; g.pitch = clamp(g.pitch + dy * 0.004, st.mode === "orbit" ? 0.06 : -0.12, 1.45); if (moved > 6) fly = null; }
  });
  const pan = (dx, dy) => { if (st.mode !== "orbit") return; const k = g.dist * 0.0016; g.x -= (Math.cos(g.yaw) * dx + Math.sin(g.yaw) * dy) * k; g.z -= (-Math.sin(g.yaw) * dx + Math.cos(g.yaw) * dy) * k; const r = Math.hypot(g.x, g.z); if (r > 150) { g.x *= 150 / r; g.z *= 150 / r; } g.y = lerp(g.y, Math.max(1, heightAt(g.x, g.z)) + 1.5, 0.3); fly = null; };
  const up = e => { if (alt()) return st.alt.ev.up(e); if (!ptr.delete(e.pointerId)) return; if (moved < 8 && !st.drag && !st.cine && ptr.size === 0 && e.type === "pointerup") { const h = pickAt(e); if (h) on.pick(h); } st.drag = null; }; canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("contextmenu", e => e.preventDefault());
  canvas.addEventListener("wheel", e => { if (st.mode === "home") return; e.preventDefault(); if (alt()) return st.alt.ev.wheel(e); g.dist = clamp(g.dist * Math.exp(e.deltaY * 0.001), 3, st.mode === "orbit" ? 120 : 22); fly = null; }, { passive: false });
  addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName) && !/^(w|a|s|d|e)$/i.test(e.key)) return; if (e.target.tagName === "INPUT") return; st.keys[e.key.toLowerCase()] = 1; if (st.mode !== "home" && e.key.startsWith("Arrow")) e.preventDefault(); if (e.key.toLowerCase() === "e" && st.near) on.pick(st.near); }); addEventListener("keyup", e => delete st.keys[e.key.toLowerCase()]); addEventListener("blur", () => (st.keys = {}));

  // ---- each frame
  let near = null; function prompt() { let n = null, d = 4; const p = st.mode === "drive" ? trac.position : me.g.position; for (const q of W.picks) { if (st.mode === "drive" && q.kind === "drive") continue; q.o.getWorldPosition(wp); const k = Math.hypot(wp.x - p.x, wp.z - p.z) - q.r; if (k < Math.min(d, 2.6)) { d = k; n = q; } } if (n !== near) { near = st.near = n; on.near?.(n); } }
  const axes = () => { const k = st.keys; return [(k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0) + st.joy[0], (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - st.joy[1]]; };
  function frame(dt) {
    st.t += dt; const t = st.t;
    if (st.alt && st.alt.mode !== "off") { const u = st.mode === "home" ? clamp(st.scroll) * (home.length - 1) : 0; if (st.mode === "home" && !st.alt.intro) on.veil?.(1 - smooth(0.05, 0.2, Math.abs(u - 0.5))); if (u < 0.5) { st.altOn = 1; st.alt.frame(dt, t); on.frame?.(t); return; } if (st.altOn) { st.altOn = 0; st.jump = 1; } }
    if (st.mode === "home") { const n = home.length - 1, f = clamp(st.scroll) * n, i = Math.min(n - 1, f | 0), u = calm ? Math.round(f - i) : smooth(0.12, 0.88, f - i), A = home[i], B = home[i + 1], p = A.p.clone().lerp(B.p, u), l = A.l.clone().lerp(B.l, u); p.y += Math.sin(u * PI_) * Math.min(16, A.p.distanceTo(B.p) * 0.2); if (!calm) { p.x += Math.sin(t * 0.16) * 0.7; p.y += Math.sin(t * 0.23) * 0.25; } p.y = Math.max(p.y, groundAt(p.x, p.z) + 1.2); W.hour = lerp(A.h, B.h, u); shot(p, l, st.jump ? 1 : 1 - Math.exp(-dt * 5)); st.jump = 0; st.focus.lerpVectors(A.l, B.l, u); W.farms.haryana.hello = t + 1;
      const show = f > 1.2 && f < 2.9; if (show && !parade) { parade = buildConvoy("ped", 2); parade.s = 47; } if (!show && parade) { scene.remove(parade.grp); parade = null; } if (parade) { const r = roads.find(q => q.b === "punjab"); parade.s += dt * 3.4; if (parade.s > r.len) parade.s = 34; moveConvoy(parade, r, parade.s, dt * 3.4, t); } }
    else if (parade) { scene.remove(parade.grp); parade = null; }
    if (st.mode !== "home" && st.clock === "game" && !st.cine) W.hour = (W.hour + dt * 0.055) % 24; if (st.mode !== "home" && st.clock === "real") { const d = new Date(Date.now() + 19800000); W.hour = d.getUTCHours() + d.getUTCMinutes() / 60; }
    if (st.cine) st.cine.step(dt, t);
    else if (st.mode !== "home") {
      if (st.mode === "walk") { const [ax, ay] = axes(), m = Math.min(1, Math.hypot(ax, ay)), p = me.g.position; if (m > 0.08) { const w = g.yaw + PI_ - Math.atan2(ax, ay), run = st.keys.shift ? 1.7 : 1, d = dt * 5 * m * run; me.g.rotation.y += angle(w - me.g.rotation.y) * Math.min(1, dt * 11); const nx = p.x + Math.sin(w) * d, nz = p.z + Math.cos(w) * d; if (!W.blocked(nx, p.z)) p.x = nx; if (!W.blocked(p.x, nz)) p.z = nz; if (!ptr.size) g.yaw -= ax * dt * 0.9; me.pose(t, "walk", run * 1.15); } else me.pose(t, "idle"); p.y = lerp(p.y, groundAt(p.x, p.z), Math.min(1, dt * 14)); Object.assign(g, { x: p.x, y: p.y + 1.55, z: p.z }); prompt(); }
      if (st.mode === "drive") { const [ax, ay] = axes(); drv.v = lerp(drv.v, ay * (ay > 0 ? 9 : 4), Math.min(1, dt * 1.6)); drv.r -= ax * dt * 1.3 * clamp(drv.v / 4, -1, 1); const p = trac.position, nx = p.x + Math.sin(drv.r) * drv.v * dt, nz = p.z + Math.cos(drv.r) * drv.v * dt; if (W.blocked(nx, nz, 1.1)) drv.v *= -0.3; else { p.x = nx; p.z = nz; } const h = groundAt(p.x, p.z), hf = groundAt(p.x + Math.sin(drv.r) * 1.4, p.z + Math.cos(drv.r) * 1.4); p.y = lerp(p.y, h, Math.min(1, dt * 12)); trac.rotation.set(-Math.atan2(hf - h, 1.4) * 0.8, drv.r, 0, "YXZ"); trac.userData.roll(drv.v * dt); if (Math.abs(drv.v) > 2 && t > dustT) { dustT = t + 0.12; puff(p); }
        for (const s of [-0.9, 0.9]) { const i = tileAt({ x: p.x + Math.cos(drv.r) * s, z: p.z - Math.sin(drv.r) * s }); if (i >= 0 && st["w" + s] !== i) { st["w" + s] = i; work(i, true); } if (i < 0) st["w" + s] = -1; }
        me.g.position.copy(p).add(V(-Math.sin(drv.r) * 0.68, 0.62, -Math.cos(drv.r) * 0.68)); me.g.rotation.y = drv.r; me.pose(t, "sit"); if (!ptr.size && Math.abs(drv.v) > 0.6) g.yaw += angle(drv.r + PI_ - g.yaw) * Math.min(1, dt * 1.5); Object.assign(g, { x: p.x, y: p.y + 1.9, z: p.z }); prompt(); }
      if (fly) { fly.t += dt; const k = ease(clamp(fly.t / fly.dur)); for (const n of ["x", "y", "z", "yaw", "pitch", "dist"]) g[n] = o[n] = lerp(fly.from[n], fly.to[n], k); o.dist = g.dist += Math.sin(k * PI_) * fly.lift; g.pitch = o.pitch += Math.sin(k * PI_) * fly.lift * 0.007; if (fly.t >= fly.dur) { const d = fly.done; fly = null; d?.(); } }
      else { const k = 1 - Math.exp(-dt * (st.mode === "orbit" ? 9 : 12)); for (const n in o) if (n in g) o[n] += (g[n] - o[n]) * k; if (st.mode === "orbit" && ptr.size === 0 && !calm && !st.panel) g.yaw += dt * 0.004; }
      const p = orbitPose(o); p.y = Math.max(p.y, groundAt(p.x, p.z) + 0.6); cp.copy(p); clk.set(o.x, o.y, o.z); st.focus.copy(clk);
    }
    if (con && !st.cine) for (const q of con.u) { q.p?.pose(t, "dance"); q.g.userData.flag?.userData.tick(t); q.f?.userData.tick(t); }
    for (const id in W.farms) { const F = W.farms[id]; const m = F.party > t ? "dance" : F.hello > t ? "wave" : "idle"; F.who.pose(t, m); F.kid.pose(t, F.party > t || (t * 0.13 + F.f.x) % 2 < 0.7 ? "dance" : "idle"); }
    const wantS = st.panel && wide() && !st.cine && st.mode !== "home" ? 0.17 : 0, wantV = st.panel && !wide() && !st.cine && st.mode !== "home" ? 0.24 : 0; shift = lerp(shift, wantS, Math.min(1, dt * 4)); st.sv = lerp(st.sv || 0, wantV, Math.min(1, dt * 4));
    cam.position.copy(cp); cam.lookAt(clk); const w = innerWidth, h = innerHeight; if (shift > 0.002 || st.sv > 0.002) cam.setViewOffset(w, h, w * shift, h * st.sv, w, h); else if (cam.view?.enabled) cam.clearViewOffset();
    particles(dt); drawField(t); W.update(t, dt, st.focus, cp, st.snap); st.snap = 0; if (!st.skipDraw) gl.render(scene, cam); on.frame?.(t);
  }
  function size() { gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < innerHeight ? 60 : 46; cam.updateProjectionMatrix(); home = HOME(); st.jump = 1; } addEventListener("resize", size); size();
  let last = 0, raf = 0, slow = 0, seen = 0; const loop = n => { raf = requestAnimationFrame(loop); const dt = Math.min(0.06, (n - last) / 1000 || 0.016), real = n - last; last = n; frame(dt); if (S.quality === "auto" && real < 400 && ++seen > 40) { slow = lerp(slow, real, 0.04); if (slow > 42 && dpr > 0.75) { dpr = Math.max(0.75, dpr * 0.8); gl.setPixelRatio(dpr); seen = 0; slow = 20; if (dpr < 1 && gl.shadowMap.enabled) { gl.shadowMap.enabled = false; W.sun.castShadow = false; } } } };
  const run = v => { cancelAnimationFrame(raf); if (v) { last = performance.now(); raf = requestAnimationFrame(loop); } }; document.addEventListener("visibilitychange", () => run(!document.hidden)); st.snap = 1;
  { const im = new Image(); im.onload = () => (document.fonts?.ready || Promise.resolve()).then(() => W.paintBoard(im)); im.src = "img/takoyama.webp"; }
  const tags = [...FARMS.map(f => ({ id: f.id, kind: "farmer", p: W.farms[f.id].whoPos.clone().add(V(0, 2.75, 0)) })), { kind: "field", p: V(FIELD.x, 5, FIELD.z) }, { kind: "bazaar", p: V(-14, 6.2, 11.4) }, { kind: "learn", p: V(-4, 7.8, 25) }];
  return { st, W, gl, cam, Q, calm, me: () => me, run, frame, setMode, flyTo, lookFarm, lookVillage, lookField, lookBazaar, lookSchool, caravan, festival, film, dropConvoy, makeMe, burst, work, tier,
    tags(fn) { for (const q of tags) { wp.copy(q.p).project(cam); const d = q.p.distanceTo(cam.position), off = st.st || 0; fn(q, wp.z < 1 && Math.abs(wp.x) < 1.05 && Math.abs(wp.y) < 1.05 ? [(wp.x + 1) / 2 * innerWidth, (1 - wp.y) / 2 * innerHeight, d + off] : null); } },
    /** Screen point of one field plot. */
    camPoint(i) { wp.set(fx(i), fy + 0.2, fz(i)).project(cam); return [(wp.x + 1) / 2 * innerWidth, (1 - wp.y) / 2 * innerHeight]; },
    resetFarms() { for (const f of FARMS) for (const n of [...NEEDS.map(q => q.id), "fest"]) W.farms[f.id].set(n, false); nextDraw = 0; } };
}
