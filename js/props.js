// Everything that stands in the world, built from code: people, animals, vehicles, plants, buildings.
import { T, Build, solid, shiny, glow, rng } from "./util.js";
const PI = Math.PI;

export function person(l) {
  const skin = l.skin || "#a86a42", g = new T.Group(), S = l.kid ? 0.68 : 1;
  const fem = l.g === "f";
  const b = new Build();
  if (fem) { b.cyl(0.17, 0.36, 0.78, l.low, [0, 0.5, 0], [0, 0, 0], 14, { top: l.low }); b.torus(0.34, 0.025, l.hc === "#fff" ? "#d4a017" : l.hc, [0, 0.13, 0], [PI / 2, 0, 0]); }
  b.rbox(0.44, 0.56, 0.28, l.top, [0, 1.08, 0], [0, 0, 0], 0.13);
  if (!fem) b.cyl(0.2, 0.27, 0.34, l.top, [0, 0.78, 0], [0, 0, 0], 12);
  b.cyl(0.075, 0.085, 0.12, skin, [0, 1.4, 0]);
  b.ball(0.235, skin, [0, 1.62, 0], [1, 1.06, 0.98], 18);
  b.ball(0.04, skin, [0, 1.6, 0.235], [0.9, 0.9, 1], 8);
  b.ball(0.05, skin, [0.232, 1.62, 0], [0.5, 1, 0.8], 8).ball(0.05, skin, [-0.232, 1.62, 0], [0.5, 1, 0.8], 8);
  for (const s of [-1, 1]) {
    b.ball(0.044, "#fffdf6", [s * 0.085, 1.665, 0.2], [1, 1.1, 0.6], 10).ball(0.025, "#23130c", [s * 0.083, 1.665, 0.226], [1, 1.1, 0.6], 8);
    b.box(0.08, 0.016, 0.02, "#2a1a12", [s * 0.085, 1.735, 0.212], [0.1, 0, s * -0.12]);
    b.ball(0.035, "#d77a5c", [s * 0.135, 1.575, 0.18], [1, 0.7, 0.4], 8);
  }
  if (l.mo) for (const s of [-1, 1]) b.ball(0.05, l.mo === 1 ? "#ece7dd" : "#2a1a12", [s * 0.05, 1.555, 0.222], [1.3, 0.5, 0.5], 8);
  b.add(new T.TorusGeometry(0.055, 0.012, 5, 10, PI), "#7a2f22", [0, 1.535, 0.213], [0.15, 0, PI]);
  const hc = l.hc;
  if (l.head === "pagri") {
    for (let i = 0; i < 4; i++) b.torus(0.205 - i * 0.03, 0.062, hc, [0, 1.76 + i * 0.055, -0.01], [PI / 2 + 0.12, (i % 2 ? 1 : -1) * 0.14, 0]);
    b.ball(0.16, hc, [0, 1.86, 0], [1, 0.7, 1]); b.box(0.09, 0.42, 0.03, hc, [-0.05, 1.56, -0.26], [0.1, 0, 0.05]); b.cone(0.07, 0.17, hc, [0.05, 2.0, 0], [0, 0, -0.2], 6);
  } else if (l.head === "topi" || l.head === "gandhi") {
    b.cyl(0.2, 0.225, 0.14, l.head === "topi" ? "#8d8d86" : hc, [0, 1.81, -0.01], [-0.08, 0, 0], 16);
    if (l.head === "topi") b.box(0.26, 0.1, 0.03, hc, [0, 1.82, 0.205], [-0.12, 0, 0]);
    b.ball(0.215, "#38302a", [0, 1.7, -0.05], [1, 0.8, 0.9], 12);
  } else if (l.head === "bun" || l.head === "hair") {
    b.ball(0.247, "#1d1310", [0, 1.68, -0.035], [1.02, 0.98, 0.95], 16);
    if (l.head === "bun") { b.ball(0.11, "#1d1310", [0, 1.7, -0.27]); b.torus(0.1, 0.035, "#fffdf0", [0, 1.7, -0.27], [0, 0, 0]); b.add(new T.CylinderGeometry(0.17, 0.33, 0.95, 12, 1, true, 0.6, 2.2), hc, [0, 0.95, 0.03], [0, 0, 0]); }
  } else if (l.head) { // dupatta or odhni
    b.ball(0.255, "#1d1310", [0, 1.67, -0.025], [1, 1, 0.94], 14);
    b.ball(0.287, hc, [0, 1.7, -0.085], [1, 0.99, 0.95], 20);
    b.rbox(0.36, 0.72, 0.06, hc, [0, 1.2, -0.17], [0.05, 0, 0], 0.03); b.box(0.13, 0.62, 0.04, hc, [0.13, 1.1, 0.155], [0, 0, 0.08]); b.box(0.13, 0.02, 0.045, "#fff3c4", [0.105, 0.82, 0.157]);
  }
  if (fem && l.head !== "hair") b.ball(0.017, "#c2102f", [0, 1.73, 0.227], 1, 8);
  g.add(b.mesh());
  const limb = (x, y, fn) => { const h = new T.Group(); h.position.set(x, y, 0); const bb = new Build(); fn(bb); h.add(bb.mesh()); g.add(h); return h; };
  const arm = s => limb(s * 0.245, 1.29, c => { c.cyl(0.075, 0.07, 0.3, l.top, [0, -0.13, 0]).cyl(0.05, 0.045, 0.24, skin, [0, -0.38, 0]).ball(0.062, skin, [0, -0.53, 0]); if (fem) c.torus(0.05, 0.016, "#e0195f", [0, -0.43, 0], [PI / 2, 0, 0]).torus(0.05, 0.016, "#ffc21a", [0, -0.4, 0], [PI / 2, 0, 0]); });
  const leg = s => limb(s * 0.11, 0.66, c => { c.cyl(0.1, fem ? 0.06 : 0.085, 0.5, fem ? skin : l.low, [0, -0.25, 0]).cyl(0.05, 0.045, 0.12, skin, [0, -0.53, 0]).rbox(0.11, 0.08, 0.24, "#5b3420", [0, -0.62, 0.05], [0, 0, 0], 0.035); });
  const p = { g, armL: arm(-1), armR: arm(1), legL: leg(-1), legR: leg(1), phase: Math.random() * 6, S };
  g.scale.setScalar(S);
  p.pose = (t, mode, sp = 1) => {
    const w = t * 7.5 * sp + p.phase;
    if (mode === "walk") { const a = Math.sin(w) * 0.65; p.armL.rotation.set(a, 0, -0.06); p.armR.rotation.set(-a, 0, 0.06); p.legL.rotation.x = -a; p.legR.rotation.x = a; g.children[0].position.y = Math.abs(Math.cos(w)) * 0.04; }
    else if (mode === "dance") { const a = Math.sin(w); p.armL.rotation.set(0, 0, -2.5 - a * 0.35); p.armR.rotation.set(0, 0, 2.5 - a * 0.35); p.legL.rotation.x = a * 0.3; p.legR.rotation.x = -a * 0.3; g.children[0].position.y = Math.abs(a) * 0.12; }
    else if (mode === "wave") { p.armL.rotation.set(0.05, 0, -0.1); p.armR.rotation.set(0, 0, 2.55 + Math.sin(t * 6) * 0.3); p.legL.rotation.x = p.legR.rotation.x = 0; }
    else if (mode === "sit") { p.legL.rotation.x = p.legR.rotation.x = -1.5; p.armL.rotation.set(-0.9, 0, 0); p.armR.rotation.set(-0.9, 0, 0); }
    else { const a = Math.sin(t * 1.6 + p.phase) * 0.04; p.armL.rotation.set(a, 0, -0.1); p.armR.rotation.set(-a, 0, 0.1); p.legL.rotation.x = p.legR.rotation.x = 0; g.children[0].position.y = 0; }
  };
  p.pose(0, "idle");
  return p;
}

const flagGeo = () => { const g = new T.PlaneGeometry(0.95, 0.55, 8, 1); g.translate(0.475, 0, 0); return g; };
export function flag(color, h = 2.4) {
  const g = new T.Group(); g.add(new Build().cyl(0.025, 0.03, h, "#c9a15a", [0, h / 2, 0], [0, 0, 0], 6).ball(0.05, "#ffc21a", [0, h, 0]).mesh());
  const f = new T.Mesh(flagGeo(), new T.MeshLambertMaterial({ color, side: T.DoubleSide, emissive: color, emissiveIntensity: 0.35 })); f.position.y = h - 0.32; g.add(f);
  const base = f.geometry.attributes.position.array.slice();
  g.userData.tick = t => { const a = f.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = base[i * 3]; a.setZ(i, Math.sin(x * 6 - t * 7) * 0.09 * x); } a.needsUpdate = true; };
  return g;
}

function wheel(r, w, hub) {
  const b = new Build().cyl(r, r, w, "#262322", [0, 0, 0], [0, 0, PI / 2], 22).cyl(r * 0.62, r * 0.62, w + 0.03, hub, [0, 0, 0], [0, 0, PI / 2], 16).cyl(r * 0.2, r * 0.2, w + 0.08, "#8b1a1a", [0, 0, 0], [0, 0, PI / 2], 8);
  const n = Math.round(r * 24); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.box(w * 0.98, 0.07, 0.1, "#171514", [0, Math.cos(a) * r, Math.sin(a) * r], [-a, 0.25, 0]); }
  const m = b.mesh(); m.userData.r = r; return m;
}
export function tractor(color = "#d6262b", flagColor) {
  const g = new T.Group(), b = new Build(), y = "#ffc21a";
  b.rbox(0.72, 0.62, 1.55, color, [0, 1.12, 0.75], [0, 0, 0], 0.13).rbox(0.62, 0.5, 0.1, "#2b2b2b", [0, 1.1, 1.53], [0, 0, 0], 0.04);
  for (let i = 0; i < 5; i++) b.box(0.5, 0.03, 0.03, "#d9d9d2", [0, 0.94 + i * 0.08, 1.585]);
  b.box(0.735, 0.07, 1.3, "#f7f2e4", [0, 1.18, 0.75]).box(0.5, 0.36, 1.9, "#33302e", [0, 0.72, 0.5]).box(0.62, 0.3, 0.9, "#33302e", [0, 0.75, -0.55]);
  for (const s of [-1, 1]) {
    b.add(new T.CylinderGeometry(0.88, 0.88, 0.42, 20, 1, false, -PI * 0.42, PI * 0.95), color, [s * 0.82, 0.86, -0.55], [0, 0, PI / 2 * 1]);
    b.ball(0.1, "#fffbe6", [s * 0.25, 1.36, 1.52], [1, 1, 0.5]).rbox(0.3, 0.05, 0.7, "#2b2b2b", [s * 0.5, 0.72, 0.15], [0, 0, 0], 0.02);
  }
  b.cyl(0.035, 0.035, 0.75, "#1f1d1c", [0.24, 1.75, 1.05]).cyl(0.05, 0.05, 0.3, "#777", [0.24, 1.72, 1.05]);
  b.cyl(0.03, 0.03, 0.55, "#1f1d1c", [0, 1.55, -0.06], [-0.6, 0, 0]).torus(0.2, 0.025, "#1f1d1c", [0, 1.76, -0.2], [PI / 2 - 0.6, 0, 0]);
  b.rbox(0.5, 0.12, 0.45, "#8b1a1a", [0, 1.2, -0.72], [0, 0, 0], 0.05).rbox(0.5, 0.45, 0.1, "#8b1a1a", [0, 1.45, -0.95], [-0.15, 0, 0], 0.05);
  for (let i = 0; i < 15; i++) { const a = i / 14; b.ico(0.055, i % 2 ? y : "#ff7a1a", [-0.38 + a * 0.76, 1.44 - Math.sin(a * PI) * 0.22, 1.6], 1, 0); }
  const body = b.mesh(shiny); g.add(body);
  const wheels = [[-0.82, 0.78, -0.55, 0.78, 0.34], [0.82, 0.78, -0.55, 0.78, 0.34], [-0.55, 0.42, 1.2, 0.42, 0.22], [0.55, 0.42, 1.2, 0.42, 0.22]].map(([x, yy, z, r, w]) => { const m = wheel(r, w, y); m.position.set(x, yy, z); g.add(m); return m; });
  if (flagColor) { const f = flag(flagColor, 2.2); f.position.set(-0.55, 1.25, -1); g.add(f); g.userData.flag = f; }
  g.userData.roll = d => wheels.forEach(w => (w.rotation.x += d / w.userData.r)); g.userData.wheels = wheels; g.userData.body = body;
  return g;
}

export function trolley(kind, color = "#f28c1b") {
  const g = new T.Group(), b = new Build();
  b.rbox(1.7, 0.12, 2.8, "#7a4a24", [0, 0.85, 0], [0, 0, 0], 0.03);
  for (const s of [-1, 1]) { b.box(0.07, 0.6, 2.8, color, [s * 0.85, 1.2, 0]); for (let i = 0; i < 7; i++) b.cone(0.13, 0.03, i % 2 ? "#fff" : "#e0195f", [s * 0.895, 1.2, -1.2 + i * 0.4], [0, 0, -s * PI / 2], 6); }
  b.box(1.7, 0.6, 0.07, color, [0, 1.2, -1.38]).box(1.7, 0.6, 0.07, color, [0, 1.2, 1.38]).cyl(0.05, 0.05, 1.2, "#333", [0, 0.75, 1.9], [PI / 2, 0, 0]);
  const R = rng(5);
  if (kind === "beej") for (let i = 0; i < 16; i++) b.rbox(0.62, 0.32, 0.95, i % 3 ? "#efe3c4" : "#e3d1a6", [-0.42 + (i % 2) * 0.84, 1.1 + Math.floor(i / 6) * 0.3, -0.9 + (Math.floor(i / 2) % 3) * 0.92], [0, R() * 0.2, 0], 0.13);
  if (kind === "paani") { b.cyl(0.62, 0.62, 1, "#1b1b1b", [0, 1.45, -0.75], [0, 0, 0], 18).cyl(0.2, 0.2, 0.12, "#1b1b1b", [0, 2, -0.75]); for (let i = 0; i < 3; i++) b.box(1.3, 0.05, 1.3, i ? "#14397a" : "#e8edf2", [0, 1.25 + i * 0.07, 0.65], [0, 0, 0]); b.torus(0.42, 0.1, "#2a2a2a", [0, 1.55, 0.65], [PI / 2, 0, 0]); }
  if (kind === "ped") for (let i = 0; i < 14; i++) { const x = -0.6 + (i % 4) * 0.4, z = -1.1 + Math.floor(i / 4) * 0.7; b.cyl(0.13, 0.1, 0.25, "#2b2b2b", [x, 1.05, z]).cyl(0.02, 0.02, 0.5, "#6b4a2a", [x, 1.4, z]).ico(0.26, "#3f9a3a", [x, 1.8, z], [1, 1.2, 1], 1, { top: "#8fd14f", wobble: 0.4 }); }
  if (kind === "gyaan") { b.box(1.1, 0.75, 0.06, "#1f4d3a", [0, 1.65, -0.9], [-0.1, 0, 0]).box(1.2, 0.06, 0.08, "#c98a4b", [0, 2.05, -0.94]); for (let i = 0; i < 12; i++) b.box(0.42, 0.12, 0.55, ["#e0195f", "#ffc21a", "#1fa2d6", "#4caf3a"][i % 4], [-0.5 + (i % 3) * 0.5, 1 + Math.floor(i / 3) * 0.13, 0.7], [0, R() * 0.3, 0]); }
  g.add(b.mesh());
  const ws = [-1, 1].map(s => { const m = wheel(0.5, 0.24, "#ffc21a"); m.position.set(s * 0.72, 0.5, -0.3); g.add(m); return m; });
  g.userData.roll = d => ws.forEach(w => (w.rotation.x += d / 0.5));
  return g;
}

export function animal(kind) {
  const g = new T.Group(), b = new Build(), h = new Build();
  const quad = (c, sz, hump, horns, hc = c) => {
    b.ball(0.42, c, [0, 1, 0], [0.9, 0.92, 1.75], 16).ball(0.34, c, [0, 1.06, 0.45], [0.95, 1, 1]);
    if (hump) b.ball(0.2, c, [0, 1.34, 0.4], [0.75, 0.85, 1.2]);
    for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) b.cyl(0.085, 0.06, 0.72, c, [x * 0.22, 0.36, z]).cyl(0.065, 0.075, 0.1, "#3a2a22", [x * 0.22, 0.05, z]);
    b.cyl(0.02, 0.025, 0.7, c, [0, 0.8, -0.78], [0.12, 0, 0], 6).ball(0.06, "#2a1d18", [0, 0.45, -0.83], [1, 1.6, 1], 8);
    h.ball(0.2, hc, [0, 0, 0.1], [0.85, 0.95, 1.2]).ball(0.14, "#d9b9a4", [0, -0.08, 0.32], [0.95, 0.8, 0.8]).cyl(0.13, 0.2, 0.5, c, [0, -0.13, -0.15], [-0.9, 0, 0]);
    for (const s of [-1, 1]) { h.ball(0.1, hc, [s * 0.24, 0.04, -0.02], [1.3, 0.45, 0.7], 8).ball(0.026, "#1a1210", [s * 0.145, 0.05, 0.2], 1, 8); if (horns === 1) h.cone(0.04, 0.3, "#5a4a3c", [s * 0.12, 0.27, 0], [0, 0, -s * 0.25], 7); if (horns === 2) h.add(new T.TorusGeometry(0.16, 0.035, 6, 12, 3.6), "#2b2725", [s * 0.2, 0.14, -0.1], [0.5, s > 0 ? 0 : PI, -0.5]); }
    return [0, 1.38, 0.86, sz];
  };
  let at;
  if (kind === "cow") { at = quad("#f1e9dc", 1.05, 1, 1); h.torus(0.2, 0.03, "#e0195f", [0, -0.22, -0.2], [0.6, 0, 0]).ball(0.05, "#ffc21a", [0, -0.42, -0.08]); }
  if (kind === "buffalo") at = quad("#3b3431", 1.1, 0, 2);
  if (kind === "goat") { at = quad("#a9713f", 0.55, 0, 1, "#f0e4d0"); }
  if (kind === "camel") {
    const c = "#c9945a"; b.ball(0.5, c, [0, 1.75, 0], [0.8, 0.9, 1.6], 16).ball(0.36, c, [0, 2.2, -0.05], [0.7, 1.1, 1]).rbox(0.86, 0.5, 0.8, "#c2185b", [0, 1.95, -0.05], [0, 0, 0], 0.15).box(0.88, 0.08, 0.82, "#ffc21a", [0, 1.76, -0.05]);
    for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) b.cyl(0.1, 0.06, 1.5, c, [x * 0.24, 0.75, z]).cyl(0.1, 0.11, 0.08, "#7a5634", [x * 0.24, 0.04, z]);
    b.cyl(0.13, 0.2, 0.95, c, [0, 1.95, 0.95], [0.95, 0, 0]);
    h.cyl(0.11, 0.14, 0.8, c, [0, -0.38, -0.05], [-0.12, 0, 0]).ball(0.17, c, [0, 0.05, 0.12], [0.8, 0.8, 1.5]).ball(0.03, "#1a1210", [0.12, 0.1, 0.12]).ball(0.03, "#1a1210", [-0.12, 0.1, 0.12]).cone(0.05, 0.14, c, [0.09, 0.22, -0.06]).cone(0.05, 0.14, c, [-0.09, 0.22, -0.06]);
    at = [0, 2.85, 1.35, 1.05];
  }
  if (kind === "hen") { b.ball(0.17, "#c4562a", [0, 0.26, 0], [0.8, 0.9, 1.2]).cone(0.12, 0.25, "#7a2d18", [0, 0.38, -0.2], [-0.9, 0, 0], 6).cyl(0.012, 0.012, 0.16, "#e8a21a", [0.05, 0.08, 0]).cyl(0.012, 0.012, 0.16, "#e8a21a", [-0.05, 0.08, 0]); h.ball(0.08, "#c4562a", [0, 0, 0]).cone(0.03, 0.08, "#ffb81c", [0, 0, 0.1], [PI / 2, 0, 0], 5).box(0.02, 0.07, 0.09, "#e01b24", [0, 0.09, 0]); at = [0, 0.48, 0.16, 1.2]; }
  if (kind === "duck") { b.ball(0.2, "#fbf8ee", [0, 0.16, 0], [0.85, 0.75, 1.35]).cone(0.1, 0.18, "#fbf8ee", [0, 0.25, -0.27], [-1, 0, 0], 6); h.cyl(0.05, 0.07, 0.2, "#fbf8ee", [0, -0.1, -0.02]).ball(0.09, "#fbf8ee", [0, 0.03, 0.02]).rbox(0.08, 0.03, 0.12, "#ff9a1f", [0, 0.01, 0.13], [0, 0, 0], 0.01); at = [0, 0.45, 0.2, 1.1]; }
  if (kind === "peacock") {
    b.ball(0.2, "#0e5fb5", [0, 0.55, 0], [0.8, 0.95, 1.3]).cyl(0.018, 0.018, 0.42, "#8a7560", [0.07, 0.2, 0]).cyl(0.018, 0.018, 0.42, "#8a7560", [-0.07, 0.2, 0]);
    for (let r = 0; r < 3; r++) for (let i = -6; i <= 6; i++) { const a = i * 0.21, R = 0.75 + r * 0.24; b.box(0.03, R * 0.9, 0.012, "#2e8b57", [Math.sin(a) * R * 0.5, 0.6 + Math.cos(a) * R * 0.5, -0.22 - r * 0.02], [-0.12, 0, -a]).ball(0.085, "#1fa58a", [Math.sin(a) * R, 0.6 + Math.cos(a) * R, -0.27 - r * 0.03], [1, 1.2, 0.25], 8).ball(0.045, "#123c9c", [Math.sin(a) * R, 0.61 + Math.cos(a) * R, -0.245 - r * 0.03], [1, 1, 0.3], 7); }
    h.cyl(0.045, 0.08, 0.4, "#0e5fb5", [0, -0.16, 0]).ball(0.075, "#0e5fb5", [0, 0.06, 0.02]).cone(0.022, 0.08, "#e8dcc0", [0, 0.05, 0.11], [PI / 2, 0, 0], 5); for (let i = -1; i < 2; i++) h.cyl(0.006, 0.006, 0.13, "#0e5fb5", [i * 0.03, 0.18, 0], [0, 0, -i * 0.3], 4).ball(0.016, "#35c2a5", [i * 0.05, 0.25, 0]); at = [0, 0.95, 0.24, 1.25];
  }
  const head = h.mesh(); head.position.set(at[0], at[1], at[2]);
  g.add(b.mesh(), head); g.scale.setScalar(at[3]); g.userData = { head, kind };
  return g;
}

// ---------- plants (single geometries, instanced by the world)
let lod = true; export const setDetail = v => (lod = v);
export function treeGeo(kind) {
  const b = new Build(), R = rng(kind.length * 77 + kind.charCodeAt(0));
  const blob = (r, x, y, z, a, c) => b.ico(r, a, [x, y, z], [1, 0.82, 1], lod && r > 1.15 ? 2 : 1, { top: c, wobble: r > 1.15 ? 0.55 : 0.4 });
  if (kind === "neem") { b.cyl(0.16, 0.3, 2.6, "#5a4230", [0, 1.3, 0], [0, 0, 0.05], 7).cyl(0.08, 0.13, 1.4, "#5a4230", [0.5, 2.6, 0], [0, 0, -0.8], 6).cyl(0.08, 0.13, 1.4, "#5a4230", [-0.4, 2.7, 0.2], [0.3, 0, 0.7], 6); blob(1.5, 0, 4, 0, "#1f5a26", "#7fbf3f"); for (let i = 0; i < 7; i++) { const a = i * 0.9; blob(0.95 + R() * 0.35, Math.cos(a) * 1.25, 3.3 + R() * 1.3, Math.sin(a) * 1.25, "#1f5a26", "#8cc84a"); } }
  if (kind === "round") { b.cyl(0.13, 0.22, 1.7, "#6b4a30", [0, 0.85, 0], [0, 0, 0], 7); blob(1.2, 0, 2.5, 0, "#2b6b2a", "#9ccf45"); blob(0.8, 0.7, 2.1, 0.3, "#2b6b2a", "#9ccf45"); blob(0.75, -0.6, 2.2, -0.4, "#2b6b2a", "#9ccf45"); blob(0.7, 0, 3.2, 0.1, "#3d8030", "#b3da55"); }
  if (kind === "poplar") { b.cyl(0.09, 0.16, 1.6, "#8a7a63", [0, 0.8, 0], [0, 0, 0], 7); for (let i = 0; i < 8; i++) blob(0.86 - Math.abs(i - 2.2) * 0.1, (R() - 0.5) * 0.25, 1.8 + i * 0.62, (R() - 0.5) * 0.25, "#3d7a30", "#94c94a"); }
  if (kind === "deodar") { b.cyl(0.1, 0.24, 2, "#4d3827", [0, 1, 0], [0, 0, 0], 7); for (let i = 0; i < 6; i++) b.cone(1.55 - i * 0.23, 1.25, "#123f2b", [0, 1.5 + i * 0.8, 0], [0, i, 0], 9, { top: "#3f8a55", wobble: 0.25 }); }
  if (kind === "palm") {
    for (let i = 0; i < 7; i++) b.cyl(0.13 - i * 0.007, 0.15 - i * 0.007, 0.95, i % 2 ? "#8a7354" : "#7a6347", [i * i * 0.028, 0.45 + i * 0.9, 0], [0, 0, -i * 0.05], 7);
    const X = 1.0, Y = 6.15;
    for (let k = 0; k < 13; k++) { // each frond is a drooping spine with leaflets down both sides
      const p = [], n = [], len = 2.6 + (k % 3) * 0.3, lift = 0.75 - (k % 3) * 0.28, at = u => [u * len, lift * Math.sin(u * 2.2) - u * u * u * 1.5];
      for (let q = 0; q < 9; q++) { const u = q / 9, [x0, y0] = at(u), [x1, y1] = at(u + 0.1), w = 0.62 * Math.sin(Math.min(1, u * 1.1 + 0.22) * Math.PI * 0.92) + 0.06; for (const sd of [-1, 1]) { p.push(x0, y0, 0, x1, y1, 0, x1 + 0.22, y1 - w * 0.45, sd * w); for (let z = 0; z < 3; z++) n.push(0, 1, sd * 0.35); } }
      const f = new T.BufferGeometry(); f.setAttribute("position", new T.Float32BufferAttribute(p, 3)); f.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); b.add(f, k % 2 ? "#4c9a35" : "#5fae3c", [X, Y, 0], [0, k / 13 * PI * 2, 0], 1, { top: "#a4d655" });
    }
    for (let i = 0; i < 5; i++) b.ball(0.16, i % 2 ? "#8fae3a" : "#a9702f", [X + Math.cos(i * 1.3) * 0.25, Y - 0.05, Math.sin(i * 1.3) * 0.25], 1, 8);
  }
  if (kind === "khejri") { b.cyl(0.1, 0.2, 1.9, "#6e5239", [0, 0.95, 0], [0, 0, 0.12], 6).cyl(0.06, 0.1, 1.2, "#6e5239", [0.35, 2, 0], [0, 0, -0.9], 6); blob(1, 0.2, 2.7, 0, "#5d7a35", "#a9b85a"); blob(0.7, 1, 2.45, 0.2, "#5d7a35", "#a9b85a"); blob(0.7, -0.6, 2.5, -0.3, "#5d7a35", "#a9b85a"); }
  if (kind === "cactus") { b.cyl(0.17, 0.2, 1.7, "#4d7f3f", [0, 0.85, 0], [0, 0, 0], 8).ball(0.17, "#5c9148", [0, 1.7, 0]); for (const s of [-1, 1]) b.cyl(0.1, 0.1, 0.4, "#4d7f3f", [s * 0.28, 0.85 + s * 0.15, 0], [0, 0, PI / 2], 7).cyl(0.1, 0.1, 0.55, "#5c9148", [s * 0.45, 1.1 + s * 0.15, 0], [0, 0, 0], 7).ball(0.1, "#e0195f", [s * 0.45, 1.42 + s * 0.15, 0]); }
  if (kind === "apple") { b.cyl(0.1, 0.17, 1.2, "#6e5a48", [0, 0.6, 0], [0, 0, 0], 7); blob(1.05, 0, 1.95, 0, "#2f7a33", "#8bcc4c"); blob(0.7, 0.55, 1.7, 0.4, "#2f7a33", "#8bcc4c"); blob(0.7, -0.55, 1.75, -0.3, "#2f7a33", "#8bcc4c"); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 1.3 + (i % 7) * 0.17, r = 1.02 - Math.abs(y - 1.75) * 0.35; b.ico(0.11, "#c81d25", [Math.cos(a) * r, y, Math.sin(a) * r], 1, 1, { top: "#ff5a43" }); } }
  return b.geo();
}
export function cropGeo(kind) {
  const b = new Build(), R = rng(kind.length * 31 + 7);
  const tuft = (n, h, w, c, top, sp = 0.2) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, r = R() * sp; b.blade(h * (0.75 + R() * 0.4), w, c, top, [Math.cos(a) * r, 0, Math.sin(a) * r], R() * 6.28, h * 0.25 * (R() + 0.2)); } };
  if (kind === "wheat") { tuft(9, 0.75, 0.025, "#a88a2e", "#e8c04a", 0.3); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.08; b.ico(0.05, "#d9a42c", [Math.cos(a) * r, 0.82 + (i % 3) * 0.07, Math.sin(a) * r], [0.8, 2.6, 0.8], 0, { top: "#ffdf7a" }); } }
  if (kind === "mustard") { tuft(6, 0.6, 0.05, "#2f7d32", "#6fb33f", 0.22); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 5) * 0.065; b.ico(0.08, "#f2b600", [Math.cos(a) * r, 0.72 + (i % 4) * 0.09, Math.sin(a) * r], 1, 0, { top: "#ffe84a" }); } }
  if (kind === "bajra") { tuft(7, 0.8, 0.05, "#4f7d2f", "#9fb84a", 0.16); for (let i = 0; i < 3; i++) b.cyl(0.015, 0.02, 1.2, "#7d9a3c", [i * 0.12 - 0.12, 0.6, (i % 2) * 0.1], [0, 0, 0], 5).cyl(0.035, 0.055, 0.42, "#8a6a35", [i * 0.12 - 0.12, 1.35 + i * 0.05, (i % 2) * 0.1], [0, 0, 0], 7, { top: "#c9a45c" }); }
  if (kind === "paddy") tuft(13, 0.62, 0.026, "#3f8f2f", "#a6dc4a", 0.22);
  if (kind === "grass") tuft(7, 0.34, 0.022, "#7f9f3c", "#bcd862", 0.3);
  if (kind === "flower") { tuft(3, 0.25, 0.02, "#3f7d2c", "#7fb544", 0.1); for (let i = 0; i < 3; i++) b.ico(0.055, "#ffffff", [Math.cos(i * 2) * 0.12, 0.3 + i * 0.05, Math.sin(i * 2) * 0.12], [1, 0.7, 1], 0); }
  if (kind === "tomato") { b.cyl(0.015, 0.015, 0.95, "#b98a4b", [0, 0.47, 0], [0, 0, 0], 4); for (let i = 0; i < 6; i++) b.ico(0.2, "#2b6d2c", [Math.cos(i * 1.7) * 0.14, 0.22 + i * 0.11, Math.sin(i * 1.7) * 0.14], [1, 0.8, 1], 1, { top: "#6fbf3f", wobble: 0.5 }); for (let i = 0; i < 8; i++) b.ball(0.075, "#c81d1d", [Math.cos(i * 2.2) * 0.27, 0.2 + i * 0.075, Math.sin(i * 2.2) * 0.27], 1, 8, { top: "#ff5136" }); }
  if (kind === "chilli") { for (let i = 0; i < 5; i++) b.ico(0.17, "#2b6d2c", [Math.cos(i * 1.7) * 0.13, 0.25 + i * 0.09, Math.sin(i * 1.7) * 0.13], [1, 0.8, 1], 1, { top: "#74c044", wobble: 0.5 }); for (let i = 0; i < 10; i++) b.cone(0.028, 0.2, i % 3 ? "#e01b24" : "#3aa335", [Math.cos(i * 2.3) * 0.25, 0.2 + (i % 5) * 0.09, Math.sin(i * 2.3) * 0.25], [PI, 0, 0.15], 6); }
  if (kind === "carrot") { b.cone(0.09, 0.2, "#ff7a1a", [0, 0.04, 0], [PI, 0, 0], 9); tuft(8, 0.42, 0.03, "#2f8a2f", "#8fd14f", 0.05); }
  if (kind === "onion") { b.ball(0.1, "#b0305e", [0, 0.06, 0], [1, 0.85, 1], 10, { top: "#e58aa5" }); tuft(6, 0.5, 0.022, "#2f8f4a", "#8fd68a", 0.04); }
  if (kind === "cabbage") { b.ball(0.17, "#a9d86a", [0, 0.17, 0], 1, 12, { top: "#dff2a8" }); for (let i = 0; i < 8; i++) b.add(new T.SphereGeometry(0.19, 7, 4, 0, 2, 0.5, 1.2), i % 2 ? "#4f9a45" : "#6db554", [Math.cos(i * 0.785) * 0.1, 0.1, Math.sin(i * 0.785) * 0.1], [0.5, -i * 0.785, 0], [1.2, 0.8, 1.2], { top: "#b8e07a" }); }
  return b.geo();
}

// ---------- buildings
const WALL = ["#f6e3c0", "#f3b7a5", "#a9d6d9", "#f7d06b", "#d9e8b8"];
export function house(kind, i = 0) {
  const g = new T.Group(), b = new Build(), w = new Build(), wall = WALL[i % 5];
  const win = (x, y, z, ry = 0) => { const o = Math.sin(ry), c = Math.cos(ry); b.box(0.86, 0.96, 0.1, "#1d6b73", [x, y, z], [0, ry, 0]); w.box(0.62, 0.7, 0.12, "#6d4a2a", [x + o * 0.01, y, z + c * 0.01], [0, ry, 0]); for (let k = -1; k < 2; k++) b.box(0.03, 0.7, 0.14, "#1d6b73", [x + c * k * 0.18, y, z - o * k * 0.18], [0, ry, 0]); };
  const door = (x, z) => { b.box(1.16, 2.02, 0.1, "#7a2a1c", [x, 1, z]).box(0.94, 1.84, 0.12, "#1f8a8c", [x, 0.92, z + 0.01]).box(0.03, 1.8, 0.14, "#0f5a5c", [x, 0.9, z + 0.01]); for (let k = 0; k < 9; k++) b.ico(0.06, k % 2 ? "#ffc21a" : "#ff7a1a", [x - 0.52 + k * 0.13, 2.02 - Math.sin(k / 8 * PI) * 0.12, z + 0.09], 1, 0).box(0.05, 0.13, 0.02, "#3b8f3a", [x - 0.52 + k * 0.13, 1.88 - Math.sin(k / 8 * PI) * 0.12, z + 0.09]); };
  const alpana = (x, y, z, n = 5) => { for (let k = 0; k < n; k++) b.cone(0.13, 0.02, "#fffaf0", [x + k * 0.36, y, z], [PI / 2, 0, 0], 6).ball(0.05, "#c8371e", [x + k * 0.36, y, z + 0.02], 1, 6); };
  if (kind === "pucca") {
    b.box(6.4, 0.3, 5.4, "#b9ac98", [0, 0.1, 0]).box(5.8, 2.9, 4.4, wall, [0, 1.7, -0.3], [0, 0, 0], { top: "#fff4dd" }).box(5.84, 0.6, 4.44, "#b4472c", [0, 0.5, -0.3]).box(6.2, 0.2, 4.8, "#e9dcc4", [0, 3.2, -0.3]);
    for (const [x, z, a, l] of [[0, 2, 0, 6.2], [0, -2.6, 0, 6.2], [-3, -0.3, 1, 4.6], [3, -0.3, 1, 4.6]]) { b.box(a ? 0.14 : l, 0.12, a ? l : 0.14, wall, [x, 3.85, z]); for (let k = 0; k < l / 0.45; k++) b.box(0.14, 0.5, 0.14, "#fff4dd", [a ? x : x - l / 2 + 0.2 + k * 0.45, 3.5, a ? z - l / 2 + 0.2 + k * 0.45 : z]); }
    b.box(2, 1.9, 1.8, wall, [-1.8, 4.2, -1.5]).box(2.3, 0.14, 2.1, "#e9dcc4", [-1.8, 5.2, -1.5]).cyl(0.55, 0.55, 0.9, "#1d1d1d", [1.7, 3.8, -1.6], [0, 0, 0], 14).cyl(0.16, 0.16, 0.12, "#1d1d1d", [1.7, 4.3, -1.6]);
    for (let k = 0; k < 9; k++) b.box(0.9, 0.18, 0.34, "#c9bca5", [3.45, 0.32 + k * 0.32, 1.5 - k * 0.36]);
    b.box(3.2, 0.1, 1.3, "#b4472c", [0, 2.6, 2.5], [0.12, 0, 0]).cyl(0.07, 0.07, 2.4, "#fff4dd", [-1.4, 1.35, 2.95]).cyl(0.07, 0.07, 2.4, "#fff4dd", [1.4, 1.35, 2.95]);
    door(0, 1.92); win(-1.9, 1.9, 1.92); win(1.9, 1.9, 1.92); win(2.92, 1.9, -0.6, PI / 2); win(-2.92, 1.9, -0.6, -PI / 2); alpana(-2.6, 1.1, 1.94, 4); alpana(1.4, 1.1, 1.94, 4);
    const cl = ["#e0195f", "#ffc21a", "#1fa2d6", "#fff"]; b.cyl(0.012, 0.012, 3.4, "#333", [1.2, 4.75, 0.4], [0, 0, PI / 2], 4).cyl(0.03, 0.03, 1.4, "#8a6a45", [2.9, 4.1, 0.4]); cl.forEach((c, k) => b.box(0.55, 0.75, 0.03, c, [0.1 + k * 0.72, 4.36, 0.4]));
  }
  if (kind === "kachcha") {
    b.box(6, 0.35, 5, "#9a6a42", [0, 0.1, 0]).box(5, 2.3, 3.8, "#c98d5c", [0, 1.4, -0.3], [0, 0, 0], { top: "#e0b183" }).box(5.04, 0.5, 3.84, "#a34e2b", [0, 0.5, -0.3]);
    for (const s of [-1, 1]) { b.box(6, 0.12, 2.9, "#a8482a", [0, 3.15, -0.3 + s * 1.15], [s * 0.62, 0, 0]); for (let r = 0; r < 7; r++) b.cyl(0.07, 0.07, 6.02, r % 2 ? "#b9552f" : "#8f3a20", [0, 3.86 - r * 0.235, -0.3 + s * (0.14 + r * 0.335)], [0, 0, PI / 2], 6); }
    const tri = new T.CylinderGeometry(0.01, 2.2, 1.5, 4, 1); b.add(tri, "#d9a877", [0, 3.05, -0.3], [0, PI / 4, 0], [1.55, 1, 0.85]);
    b.cyl(0.14, 0.14, 6.1, "#8f3a20", [0, 3.98, -0.3], [0, 0, PI / 2], 8);
    for (const x of [-2.4, -0.9, 0.9, 2.4]) b.cyl(0.07, 0.09, 2.1, "#6b4527", [x, 1.25, 2.1]);
    b.box(5.6, 0.1, 1.4, "#a8482a", [0, 2.35, 2], [0.22, 0, 0]); door(0, 1.62); win(-1.6, 1.6, 1.62); win(1.6, 1.6, 1.62); alpana(-2.3, 0.95, 1.64, 4); alpana(1.2, 0.95, 1.64, 4);
  }
  if (kind === "hut") {
    b.cyl(2, 2.1, 1.9, "#c07c4b", [0, 0.95, 0], [0, 0, 0], 20, { top: "#dfa873" }).cyl(2.12, 2.15, 0.35, "#fff3dc", [0, 0.2, 0], [0, 0, 0], 20).cone(2.8, 2.1, "#a8803f", [0, 2.85, 0], [0, 0, 0], 18, { top: "#e0bd6d" }).ball(0.16, "#8a5a2a", [0, 3.95, 0]);
    for (let k = 0; k < 18; k++) { const a = k / 18 * PI * 2; if (Math.cos(a) < 0.92) b.cone(0.16, 0.02, "#fffaf0", [Math.sin(a) * 2.05, 1.25, Math.cos(a) * 2.05], [PI / 2, a, 0, "YXZ"], 3); }
    b.box(0.95, 1.6, 0.2, "#5a2f1c", [0, 0.8, 1.98]);
  }
  if (kind === "hill") {
    b.box(5, 1.5, 4, "#8f8b84", [0, 0.75, 0]).box(5.6, 1.7, 4.6, "#7a4a2c", [0, 2.35, 0], [0, 0, 0], { top: "#a56a3d" }); for (let k = 0; k < 15; k++) b.box(0.05, 1.7, 0.05, "#4d2d1a", [-2.75 + k * 0.39, 2.35, 2.33]);
    for (const s of [-1, 1]) b.box(6.4, 0.14, 3.2, "#4c5661", [0, 3.95, s * 1.3], [s * 0.6, 0, 0], { top: "#75838f" }); b.box(6.5, 0.16, 0.3, "#c9d2d9", [0, 4.85, 0]);
    b.box(0.9, 1.4, 0.1, "#1f5f8a", [0, 0.72, 2.02]); win(-1.7, 2.4, 2.32); win(0, 2.4, 2.32); win(1.7, 2.4, 2.32);
  }
  if (kind === "school") {
    b.box(11, 0.4, 5.4, "#b9ac98", [0, 0.1, 0]).box(10.4, 2.9, 4, "#ffd97a", [0, 1.75, -0.4], [0, 0, 0], { top: "#fff0c4" }).box(10.44, 0.7, 4.04, "#c8371e", [0, 0.6, -0.4]).box(11, 0.18, 5.6, "#e9dcc4", [0, 3.3, 0]);
    for (let k = 0; k < 6; k++) b.box(0.24, 2.9, 0.24, "#fff4dd", [-5 + k * 2, 1.8, 2.4]); door(0, 1.62); for (const x of [-4, -2.2, 2.2, 4]) win(x, 1.95, 1.62);
    b.box(4.4, 0.9, 0.14, "#0d3b2e", [0, 3.95, 2.5]).box(4.6, 0.08, 0.16, "#ffc21a", [0, 4.42, 2.5]).box(4.6, 0.08, 0.16, "#ffc21a", [0, 3.5, 2.5]).cyl(0.04, 0.05, 6, "#ddd", [6.6, 3, 2.6]);
    b.box(1.3, 0.28, 0.03, "#ff9933", [7.27, 5.8, 2.6]).box(1.3, 0.28, 0.03, "#ffffff", [7.27, 5.52, 2.6]).box(1.3, 0.28, 0.03, "#138808", [7.27, 5.24, 2.6]).add(new T.TorusGeometry(0.1, 0.018, 5, 14), "#0a2f8a", [7.27, 5.52, 2.62]).add(new T.TorusGeometry(0.1, 0.018, 5, 14), "#0a2f8a", [7.27, 5.52, 2.58]);
  }
  g.add(b.mesh()); if (w.pos.length) g.add(w.mesh(glow));
  return g;
}

export function prop(kind, i = 0) {
  const b = new Build(), R = rng(i + 3);
  if (kind === "hay") b.cyl(1.1, 0.95, 1.7, "#c39a45", [0, 0.85, 0], [0, 0, 0], 16, { top: "#e2bf66" }).cone(1.35, 1.5, "#cfa64e", [0, 2.4, 0], [0, 0, 0], 16, { top: "#f0d27e" }).torus(1.04, 0.045, "#8a6428", [0, 0.6, 0], [PI / 2, 0, 0]).torus(1.1, 0.045, "#8a6428", [0, 1.3, 0], [PI / 2, 0, 0]);
  if (kind === "charpai") { for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(0.05, 0.07, 0.55, "#8b2f1c", [x * 0.9, 0.27, z * 0.45]); for (const z of [-1, 1]) b.cyl(0.045, 0.045, 1.85, "#6b3a20", [0, 0.48, z * 0.45], [0, 0, PI / 2], 7); for (const x of [-1, 1]) b.cyl(0.045, 0.045, 0.95, "#6b3a20", [x * 0.9, 0.48, 0], [PI / 2, 0, 0], 7); for (let k = 0; k < 12; k++) b.box(0.13, 0.025, 0.86, k % 2 ? "#f5e9cf" : "#d6bd8e", [-0.78 + k * 0.142, 0.49, 0]); b.rbox(0.3, 0.14, 0.6, "#e0195f", [-0.68, 0.58, 0], [0, 0, 0], 0.06); }
  if (kind === "pump") { b.cyl(0.9, 1, 0.16, "#b9b2a4", [0, 0.08, 0], [0, 0, 0], 18).cyl(0.11, 0.13, 1.05, "#1f7a4a", [0, 0.65, 0]).cyl(0.16, 0.16, 0.1, "#1f7a4a", [0, 1.18, 0]).cyl(0.035, 0.035, 1, "#2b2b2b", [-0.32, 1.35, 0], [0, 0, 1.15], 7).cyl(0.05, 0.05, 0.4, "#1f7a4a", [0.24, 0.92, 0], [0, 0, 1.9], 8).cyl(0.2, 0.15, 0.32, "#c9ccd1", [0.48, 0.32, 0], [0, 0, 0], 12, { top: "#f5f7fa" }); }
  if (kind === "bees") for (let k = 0; k < 3; k++) b.box(0.62, 0.5, 0.62, ["#ffc21a", "#7fc4d9", "#f7f2e4"][k], [k * 1.05 - 1, 0.6, 0]).box(0.72, 0.08, 0.72, "#8d99a3", [k * 1.05 - 1, 0.9, 0]).box(0.3, 0.05, 0.04, "#33231a", [k * 1.05 - 1, 0.43, 0.32]).cyl(0.03, 0.03, 0.35, "#5a4230", [k * 1.05 - 1.25, 0.17, 0.2]).cyl(0.03, 0.03, 0.35, "#5a4230", [k * 1.05 - 0.75, 0.17, -0.2]);
  if (kind === "tower") { for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; b.cyl(0.16, 0.2, 8, "#cfc6b4", [Math.cos(a) * 1.7, 4, Math.sin(a) * 1.7]); } for (const y of [2.6, 5.2]) b.torus(1.7, 0.11, "#cfc6b4", [0, y, 0], [PI / 2, 0, 0]); b.cyl(2.5, 1.7, 0.9, "#1fa2d6", [0, 8.3, 0], [0, 0, 0], 22).cyl(2.5, 2.5, 1.7, "#1fa2d6", [0, 9.6, 0], [0, 0, 0], 22, { top: "#6cc9ea" }).cyl(0.5, 2.55, 0.9, "#f7f2e4", [0, 10.9, 0], [0, 0, 0], 22).torus(2.52, 0.1, "#fff", [0, 9.7, 0], [PI / 2, 0, 0]); }
  if (kind === "banyan") {
    b.cyl(0.9, 1.5, 3.4, "#5e4632", [0, 1.7, 0], [0, 0, 0], 11, { wobble: 0.35 }); for (let k = 0; k < 7; k++) { const a = k * 0.9; b.cyl(0.2, 0.45, 3.4, "#5e4632", [Math.cos(a) * 1.5, 4, Math.sin(a) * 1.5], [Math.sin(a) * 0.95, 0, -Math.cos(a) * 0.95], 7); }
    for (let k = 0; k < 16; k++) { const a = k * 2.4, r = 2.6 + (k % 4) * 0.7; b.cyl(0.035, 0.06, 3.2 + (k % 3) * 0.5, "#7a5f45", [Math.cos(a) * r, 2.6, Math.sin(a) * r], [0, 0, (R() - 0.5) * 0.1], 5); }
    for (let k = 0; k < 20; k++) { const a = k * 2.4, r = Math.sqrt(k / 20) * 4.4; b.ico(1.8 - r * 0.12, "#1b4f24", [Math.cos(a) * r, 6.2 - r * 0.28 + R() * 0.6, Math.sin(a) * r], [1, 0.75, 1], 2, { top: "#7dbb3f", wobble: 0.5 }); }
    b.cyl(2.7, 2.8, 0.6, "#c8371e", [0, 0.3, 0], [0, 0, 0], 28).cyl(2.75, 2.75, 0.14, "#fff0d0", [0, 0.64, 0], [0, 0, 0], 28); for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2; b.cone(0.17, 0.03, "#fffaf0", [Math.sin(a) * 2.77, 0.32, Math.cos(a) * 2.77], [0, 0, 0], 4); } b.torus(1.3, 0.05, "#d81e2c", [0, 1.6, 0], [PI / 2, 0.06, 0]).torus(1.32, 0.05, "#ffc21a", [0, 1.75, 0], [PI / 2, -0.05, 0]);
  }
  if (kind === "stall") { const c = ["#e0195f", "#1f8a8c", "#ff8f1f", "#4a7dd6"][i % 4]; b.box(3, 0.85, 1.3, "#8a5a34", [0, 0.42, 0]).box(3.1, 0.08, 1.4, "#c98a4b", [0, 0.88, 0]); for (const x of [-1.45, 1.45]) for (const z of [-0.8, 0.9]) b.cyl(0.05, 0.05, 2.7, "#7a5230", [x, 1.35, z]); for (let k = 0; k < 8; k++) b.box(0.41, 0.07, 2.5, k % 2 ? "#fff8e6" : c, [-1.44 + k * 0.411, 2.65, 0.1], [0.24, 0, 0]).box(0.41, 0.3, 0.04, k % 2 ? "#fff8e6" : c, [-1.44 + k * 0.411, 2.22, 1.32]);
    const veg = [["#ff7a1a", "#ffa04a"], ["#d3201f", "#ff5a43"], ["#5aa83f", "#b8e07a"], ["#8e2a63", "#d884a8"], ["#f2b600", "#ffe04a"], ["#2f7d32", "#74c044"]]; for (let k = 0; k < 4; k++) { const v = veg[(k + i) % 6]; b.cyl(0.36, 0.26, 0.2, "#b98a4b", [-1.08 + k * 0.72, 1, 0.2], [0, 0, 0], 14); for (let j = 0; j < 14; j++) { const r = Math.sqrt(j / 14) * 0.3; b.ball(0.095, v[0], [-1.08 + k * 0.72 + Math.cos(j * 2.4) * r, 1.22 - r * 0.35, 0.2 + Math.sin(j * 2.4) * r], 1, 7, { top: v[1] }); } } }
  if (kind === "cart") { b.rbox(1.6, 0.12, 2.6, "#8a5a34", [0, 0.95, -0.2], [0, 0, 0], 0.03); for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) b.cyl(0.03, 0.03, 0.6, "#6b3a20", [s * 0.76, 1.25, -1.4 + k * 0.48]); b.cyl(0.04, 0.04, 2.6, "#c8371e", [s * 0.76, 1.55, -0.2], [PI / 2, 0, 0]).torus(0.75, 0.07, "#6b3a20", [s * 0.95, 0.75, -0.2], [0, PI / 2, 0]); for (let k = 0; k < 6; k++) b.box(0.05, 1.45, 0.07, "#c98a4b", [s * 0.95, 0.75, -0.2], [k * PI / 6, 0, 0]); } b.cyl(0.05, 0.05, 2.4, "#6b3a20", [0, 0.95, 2.1], [PI / 2, 0, 0]); for (let k = 0; k < 5; k++) b.cyl(0.38, 0.38, 1.1, "#d6ad52", [0, 1.35 + (k > 2 ? 0.6 : 0), -1 + (k % 3) * 0.75 + (k > 2 ? 0.35 : 0)], [0, 0, PI / 2], 12, { top: "#f0d27e" }); }
  if (kind === "well") { b.cyl(1.1, 1.15, 0.85, "#b8613c", [0, 0.42, 0], [0, 0, 0], 20).cyl(1.2, 1.2, 0.12, "#f3e6cc", [0, 0.9, 0], [0, 0, 0], 20).cyl(0.92, 0.92, 0.04, "#1f5b78", [0, 0.96, 0], [0, 0, 0], 20); for (const s of [-1, 1]) b.cyl(0.07, 0.08, 2.1, "#6b4527", [s * 1.05, 1.5, 0]); b.cyl(0.06, 0.06, 2.4, "#6b4527", [0, 2.5, 0], [0, 0, PI / 2]).torus(0.2, 0.04, "#333", [0, 2.3, 0], [0, PI / 2, 0]).cyl(0.012, 0.012, 1, "#d9c08a", [0.18, 1.8, 0]).cyl(0.17, 0.13, 0.26, "#c9ccd1", [0.18, 1.2, 0]); }
  if (kind === "chai") { b.box(2.6, 1, 1.1, "#1f8a8c", [0, 0.5, 0]).box(2.7, 0.08, 1.2, "#f3e6cc", [0, 1.02, 0]).box(3.2, 0.1, 2.4, "#c8371e", [0, 2.6, 0.2], [0.12, 0, 0]); for (const x of [-1.4, 1.4]) for (const z of [-0.8, 1.2]) b.cyl(0.05, 0.05, 2.5, "#7a5230", [x, 1.25, z]); b.cyl(0.24, 0.2, 0.3, "#b9bec4", [-0.6, 1.22, 0]).cyl(0.16, 0.24, 0.12, "#d6dade", [-0.6, 1.42, 0]).cyl(0.03, 0.05, 0.25, "#b9bec4", [-0.32, 1.28, 0], [0, 0, -0.9]); for (let k = 0; k < 6; k++) b.cyl(0.05, 0.035, 0.12, "#c2703a", [0.1 + k * 0.17, 1.12, 0.2]); b.box(2.2, 0.09, 0.4, "#8a5a34", [0, 0.5, 2]).box(0.1, 0.5, 0.3, "#6b3a20", [-0.9, 0.25, 2]).box(0.1, 0.5, 0.3, "#6b3a20", [0.9, 0.25, 2]); }
  if (kind === "solar") { for (const x of [-1.1, 1.1]) b.cyl(0.06, 0.06, 2, "#9aa3ab", [x, 1, 0]); for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) b.box(0.92, 0.05, 1.1, "#e3e8ec", [-1.44 + k * 0.96, 2 + (r - 0.5) * -0.62, (r - 0.5) * 1], [0.55, 0, 0]).box(0.86, 0.07, 1.03, "#123a80", [-1.44 + k * 0.96, 2 + (r - 0.5) * -0.62, (r - 0.5) * 1], [0.55, 0, 0], { top: "#2f6fc4" }); b.cyl(0.75, 0.75, 1.5, "#1c1c1c", [3, 1.35, 0], [0, 0, 0], 18).cyl(0.25, 0.25, 0.15, "#1c1c1c", [3, 2.17, 0]).box(1.7, 0.6, 1.7, "#b8613c", [3, 0.3, 0]).cyl(0.06, 0.06, 1.4, "#2d7fc0", [2, 0.35, 0.4], [0, 0, PI / 2]); }
  if (kind === "pathshala") { b.box(5, 0.3, 4, "#b8613c", [0, 0.15, 0]); for (const x of [-2.2, 0, 2.2]) for (const z of [-1.7, 1.7]) b.cyl(0.09, 0.1, 2.6, "#e0195f", [x, 1.5, z]).cyl(0.1, 0.1, 0.5, "#ffc21a", [x, 1.6, z]); for (const s of [-1, 1]) b.box(5.6, 0.12, 2.6, "#d9842b", [0, 3.35, s * 1.08], [s * 0.5, 0, 0], { top: "#f2b84a" }); b.box(2.6, 1.3, 0.08, "#184a38", [0, 1.6, -1.65]).box(2.8, 0.09, 0.12, "#c98a4b", [0, 2.28, -1.65]).box(2.8, 0.09, 0.12, "#c98a4b", [0, 0.93, -1.65]); for (let k = 0; k < 3; k++) b.box(0.55, 0.05, 0.02, "#f7f2e4", [-0.8 + k * 0.7, 1.9 - k * 0.2, -1.6]); for (let k = 0; k < 3; k++) b.box(3.6, 0.04, 0.55, ["#1fa2d6", "#ffc21a", "#4caf3a"][k], [0, 0.32, -0.6 + k * 0.85]); }
  if (kind === "toran") { for (const x of [-2.4, 2.4]) b.cyl(0.11, 0.13, 4, "#c8371e", [x, 2, 0]).cyl(0.14, 0.14, 0.2, "#ffc21a", [x, 1.2, 0]).cyl(0.14, 0.14, 0.2, "#ffc21a", [x, 2.6, 0]).ball(0.2, "#ffc21a", [x, 4.1, 0]); b.box(5.4, 0.75, 0.16, "#0d3b2e", [0, 3.9, 0]).box(5.5, 0.08, 0.2, "#ffc21a", [0, 4.3, 0]).box(5.5, 0.08, 0.2, "#ffc21a", [0, 3.5, 0]); for (let k = 0; k < 25; k++) { const a = k / 24, y = 3.4 - Math.abs(Math.sin(a * PI * 3)) * 0.45; b.ico(0.1, k % 2 ? "#ffc21a" : "#ff7a1a", [-2.3 + a * 4.6, y, 0.05], 1, 0); } }
  if (kind === "board") { b.cyl(0.12, 0.14, 4.4, "#6d747a", [-2, 2.2, 0]).cyl(0.12, 0.14, 4.4, "#6d747a", [2, 2.2, 0]).box(6.4, 3.3, 0.16, "#8d99a3", [0, 5, 0]); }
  if (kind === "rock") b.ico(0.7, "#7c776c", [0, 0.25, 0], [1, 0.75, 0.9], 1, { top: "#b5ae9e", wobble: 0.5, flat: true });
  if (kind === "boat") { b.ball(0.9, "#6b3a20", [0, 0.1, 0], [0.75, 0.42, 3], 16).ball(0.8, "#a86c3a", [0, 0.22, 0], [0.72, 0.35, 2.9], 16).add(new T.CylinderGeometry(0.75, 0.75, 2.4, 14, 1, true, 0, PI), "#d6ad62", [0, 0.35, -0.3], [PI / 2, PI / 2, 0], [1, 1, 1.1]); }
  if (kind === "bush") b.ico(0.6, "#2f6d2c", [0, 0.35, 0], [1, 0.8, 1], 1, { top: "#8fc848", wobble: 0.5 });
  if (kind === "kite") { b.box(0.8, 0.8, 0.01, i % 2 ? "#e0195f" : "#ffc21a", [0, 0, 0], [0, 0, PI / 4]).box(0.8, 0.02, 0.02, "#fff", [0, 0, 0.01]).box(0.03, 1.2, 0.01, "#1fa2d6", [0, -1.1, 0]); }
  if (kind === "bird") b.blade(0.5, 0.06, "#2b2b2b", "#2b2b2b", [0, 0, 0], 0, 0);
  const m = b.mesh(kind === "solar" ? shiny : solid); return m;
}
export { solid };
