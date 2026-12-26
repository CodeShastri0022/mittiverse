// Models made only for KHETRA. Everything else comes from the shared library in ../../js/props.js.
import { T, Build, solid, shiny, glow, windy, rng } from "../../js/util.js";
import { house, prop, animal, treeGeo, cropGeo, flag } from "../../js/props.js";
import { WALLS } from "./data.js";
const PI = Math.PI;
const garland = (b, x0, x1, y, z, n = 13) => { for (let k = 0; k < n; k++) { const a = k / (n - 1); b.ico(0.075, k % 2 ? "#ffc21a" : "#ff7a1a", [x0 + (x1 - x0) * a, y - Math.sin(a * PI) * 0.2, z], 1, 0); } };

export function home(kind, wall = 0) {
  if (kind === "hut" || kind === "kachcha" || kind === "hill" || (kind === "pucca")) { const g = house(kind, wall % 5); if (kind === "hut") g.scale.setScalar(1.25); if (kind === "pucca" || kind === "kachcha") g.scale.setScalar(1.08); return g; }
  const g = new T.Group(), b = new Build(), w = new Build(), W = WALLS[wall] || WALLS[0];
  const win = (x, y, z, c = "#7a4a24", ww = 0.7, h = 0.95) => { b.box(ww + 0.22, h + 0.22, 0.1, c, [x, y, z]); w.box(ww, h, 0.13, "#7d5a35", [x, y, z]); b.box(0.04, h, 0.15, c, [x, y, z]).box(ww, 0.04, 0.15, c, [x, y, z]); };
  if (kind === "baans") {
    for (const x of [-2.5, -0.85, 0.85, 2.5]) for (const z of [-2, 0, 2]) b.cyl(0.1, 0.12, 1.5, "#a9884a", [x, 0.7, z], [0, 0, 0], 7);
    b.box(6, 0.16, 5.2, "#c9a45c", [0, 1.45, 0]);
    b.box(5, 2.1, 3.4, "#dcbd74", [0, 2.55, -0.6], [0, 0, 0], { top: "#ecd596" });
    for (let k = 0; k < 21; k++) b.cyl(0.05, 0.05, 2.12, k % 2 ? "#b8954d" : "#cdaa5f", [-2.5 + k * 0.25, 2.55, 1.12], [0, 0, 0], 5);
    for (const y of [1.75, 2.6, 3.45]) b.cyl(0.06, 0.06, 5.1, "#8a6a35", [0, y, 1.17], [0, 0, PI / 2], 6);
    for (const s of [-1, 1]) { b.box(6.6, 0.24, 3.4, "#a8803f", [0, 4.45, -0.4 + s * 1.3], [s * 0.72, 0, 0], { top: "#d9b768" }); for (let r = 0; r < 6; r++) b.box(6.62, 0.05, 0.12, r % 2 ? "#8f6a30" : "#c79f52", [0, 5.38 - r * 0.36, -0.4 + s * (0.24 + r * 0.41)], [s * 0.72, 0, 0]); }
    b.cyl(0.13, 0.13, 6.7, "#7a5a2a", [0, 5.5, -0.4], [0, 0, PI / 2], 8);
    for (let k = 0; k < 13; k++) if (k < 5 || k > 7) b.cyl(0.035, 0.035, 0.85, "#a9884a", [-2.9 + k * 0.483, 1.95, 2.5], [0, 0, 0], 5);
    for (const s of [-1, 1]) b.cyl(0.05, 0.05, 2.1, "#8a6a35", [s * 1.95, 2.38, 2.5], [0, 0, PI / 2], 6);
    for (let k = 0; k < 5; k++) b.box(1.1, 0.1, 0.3, "#a9884a", [0, 0.25 + k * 0.28, 3.7 - k * 0.26]);
    b.box(0.95, 1.6, 0.12, "#6b4527", [0, 2.3, 1.16]); win(-1.6, 2.6, 1.16, "#8a5a24"); win(1.6, 2.6, 1.16, "#8a5a24");
    b.box(0.5, 0.9, 0.04, "#fdf8ea", [-2.2, 2.3, 2.56]).box(0.5, 0.12, 0.05, "#c8102e", [-2.2, 1.98, 2.57]).box(0.5, 0.05, 0.05, "#c8102e", [-2.2, 2.62, 2.57]);
  }
  if (kind === "naalu") {
    b.box(7.4, 0.4, 7, "#a34e2b", [0, 0.2, 0]).box(7, 0.12, 6.6, "#c8683c", [0, 0.44, 0]);
    const roof = (x, y, z, l, d, ry) => { for (const s of [-1, 1]) { const o = [Math.sin(ry), Math.cos(ry)], q = [x + o[0] * s * d * 0.42, y, z + o[1] * s * d * 0.42]; b.add(new T.BoxGeometry(l, 0.14, d * 1.02), "#b0492a", q, [s * 0.6, ry, 0, "YXZ"], 1, { top: "#d9703f" }); } b.cyl(0.13, 0.13, l + 0.1, "#7f2f18", [x, y + d * 0.29, z], [0, ry, PI / 2, "YXZ"], 8); };
    b.box(6.2, 2.3, 1.9, W, [0, 1.6, -2.2], [0, 0, 0], { top: "#fff4dd" }).box(1.8, 2.3, 4.4, W, [-2.25, 1.6, 0.6], [0, 0, 0], { top: "#fff4dd" }).box(1.8, 2.3, 4.4, W, [2.25, 1.6, 0.6], [0, 0, 0], { top: "#fff4dd" });
    roof(0, 3.4, -2.2, 7.6, 2.7, 0); roof(-2.25, 3.2, 0.7, 5.8, 2.6, PI / 2); roof(2.25, 3.2, 0.7, 5.8, 2.6, PI / 2);
    b.box(6.3, 0.3, 1.92, "#6b2f1c", [0, 0.62, -2.2]);
    for (const s of [-1, 1]) { b.box(1.84, 0.3, 4.44, "#6b2f1c", [s * 2.25, 0.62, 0.6]); win(s * 2.25, 1.75, 2.84, "#5a2f1c", 0.8); for (const z of [-0.6, 1, 2.6]) b.cyl(0.09, 0.11, 2.2, "#6b3a20", [s * 1.2, 1.55, z], [0, 0, 0], 9); }
    b.box(1, 1.75, 0.12, "#5a2f1c", [0, 1.35, -1.22]).box(0.8, 1.6, 0.14, "#8a4a24", [0, 1.3, -1.21]); b.cyl(0.5, 0.42, 0.5, "#b8613c", [0, 0.75, 1], [0, 0, 0], 12).ico(0.42, "#2b6d2c", [0, 1.3, 1], [1, 0.9, 1], 1, { top: "#8fd14f", wobble: 0.5 });
    b.add(new T.CylinderGeometry(0.02, 1.15, 1, 3, 1), "#8a4a24", [0, 3.75, -0.85], [0, PI, 0], [1, 1, 0.12]); garland(b, -0.6, 0.6, 2.35, -1.1);
  }
  if (kind === "haveli") {
    b.box(7.4, 0.5, 6.4, "#c99a62", [0, 0.25, 0]).box(6.8, 3.2, 5.2, W, [0, 2.1, -0.3], [0, 0, 0], { top: "#fff0d0" }).box(6, 2.6, 4.4, W, [0, 5, -0.5], [0, 0, 0], { top: "#fff4dd" });
    for (const y of [3.72, 6.35]) b.box(y > 5 ? 6.6 : 7.4, 0.2, y > 5 ? 5 : 5.8, "#b4472c", [0, y, -0.35]).box(y > 5 ? 6.4 : 7.2, 0.1, y > 5 ? 4.8 : 5.6, "#ffe3a8", [0, y + 0.14, -0.35]);
    const arch = (x, y, z, r, h, c) => { b.box(r * 2, h, 0.14, c, [x, y, z]).add(new T.CylinderGeometry(r, r, 0.14, 16, 1, false, -PI / 2, PI), c, [x, y + h / 2, z], [PI / 2, 0, 0, "XYZ"]); };
    arch(0, 1.45, 2.33, 1.05, 1.9, "#8a2f1c"); arch(0, 1.35, 2.38, 0.8, 1.7, "#5a2413"); arch(0, 1.3, 2.4, 0.66, 1.6, "#7a4a24");
    for (let k = 0; k < 8; k++) b.ball(0.05, "#ffc21a", [-0.42 + (k % 4) * 0.28, 0.9 + (k >> 2) * 0.8, 2.49], 1, 6);
    for (const x of [-2.3, 2.3]) { arch(x, 1.75, 2.33, 0.46, 0.85, "#b4472c"); w.box(0.62, 0.85, 0.2, "#7d5a35", [x, 1.72, 2.33]); }
    for (const x of [-1.9, 0, 1.9]) { // jharokha
      b.box(1.3, 0.16, 0.9, "#b4472c", [x, 4.1, 2]).box(1.16, 0.5, 0.8, "#fff4dd", [x, 4.42, 2]).cyl(0.62, 0.05, 0.5, "#b4472c", [x, 3.8, 1.9], [0, 0, 0], 8);
      for (const s of [-1, 1]) b.cyl(0.05, 0.05, 1.05, "#fff4dd", [x + s * 0.52, 5.15, 2.34], [0, 0, 0], 7); w.box(0.8, 1, 0.1, "#7d5a35", [x, 5.1, 1.72]);
      b.ball(0.66, "#c8562f", [x, 5.68, 2.02], [1, 0.62, 0.72], 14, { top: "#f0915a" }).cone(0.06, 0.3, "#ffc21a", [x, 6.15, 2.02], [0, 0, 0], 6);
    }
    for (const [x, z] of [[-2.5, 1.2], [2.5, 1.2], [-2.5, -2.2], [2.5, -2.2]]) { for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.cyl(0.05, 0.06, 0.95, "#fff4dd", [x + p * 0.4, 6.95, z + q * 0.4], [0, 0, 0], 7); b.box(1.15, 0.1, 1.15, "#b4472c", [x, 7.45, z]).ball(0.5, "#c8562f", [x, 7.5, z], [1, 0.95, 1], 14, { top: "#f5a56a" }).cone(0.05, 0.35, "#ffc21a", [x, 8.1, z], [0, 0, 0], 6); }
    for (let k = 0; k < 12; k++) b.box(0.24, 0.4, 0.1, "#fff4dd", [-2.95 + k * 0.536, 6.65, 1.95]).ball(0.12, "#fff4dd", [-2.95 + k * 0.536, 6.88, 1.95], [1, 1, 0.5], 8);
    garland(b, -1, 1, 3.35, 2.45, 17); for (let k = 0; k < 4; k++) b.box(2.8 - k * 0.2, 0.13, 0.35, "#b98a56", [0, 0.07 + k * 0.12, 3.8 - k * 0.24]);
  }
  if (kind === "kothi") {
    b.box(7.6, 0.4, 7, "#cfc8b8", [0, 0.2, 0]).box(6.8, 3, 5.4, W, [0, 1.9, -0.6], [0, 0, 0], { top: "#fffaf0" }).box(4.6, 2.7, 4.6, "#fbf7ee", [1, 4.85, -0.9]).box(1.7, 6.6, 5.5, "#9c4a30", [-2.55, 3.7, -0.7], [0, 0, 0], { top: "#c2683f" });
    for (let k = 0; k < 13; k++) b.box(1.72, 0.05, 5.52, "#7a3522", [-2.55, 0.7 + k * 0.5, -0.7]);
    b.box(7.4, 0.22, 6.2, "#ffffff", [0, 3.5, -0.4]).box(5.4, 0.22, 5.6, "#ffffff", [1, 6.3, -0.7]);
    b.box(4.7, 0.07, 0.08, "#5a646c", [1, 4.5, 2.6]); w.box(4.7, 0.8, 0.05, "#7fb9c9", [1, 4.08, 2.6]); for (let k = 0; k < 5; k++) b.cyl(0.03, 0.03, 0.95, "#5a646c", [-1.35 + k * 1.175, 4.05, 2.6], [0, 0, 0], 6);
    w.box(1.9, 1.7, 0.1, "#7fb9c9", [2, 1.9, 2.14]).box(2.6, 1.7, 0.1, "#7fb9c9", [1.4, 4.7, 1.44]).box(0.5, 4.6, 0.1, "#7fb9c9", [-2.55, 3.9, 2.08]);
    b.box(0.06, 1.7, 0.14, "#3a4248", [2, 1.9, 2.14]).box(0.06, 1.7, 0.14, "#3a4248", [1.4, 4.7, 1.44]).box(1.15, 2.1, 0.12, "#5a2f1c", [0, 1.45, 2.14]).ball(0.06, "#ffc21a", [0.4, 1.4, 2.24], 1, 7); garland(b, -0.6, 0.6, 2.62, 2.24);
    for (const x of [-1.2, 3.2]) b.box(0.34, 3.1, 0.34, "#ffffff", [x, 1.95, 3.1]); b.box(5.2, 0.2, 1.6, "#ffffff", [1, 3.5, 2.8]);
    b.cyl(0.7, 0.7, 0.5, "#cfc8b8", [2.3, 6.6, -1.4], [0, 0, 0], 16); // the roof tank, shaped like a tractor as on many Punjab kothis
    b.rbox(0.62, 0.6, 1.5, "#d6262b", [2.3, 7.55, -0.9], [0, 0, 0], 0.12).box(0.64, 0.08, 1.3, "#fff", [2.3, 7.6, -0.9]).rbox(0.7, 0.5, 0.7, "#d6262b", [2.3, 7.5, -1.8], [0, 0, 0], 0.1); for (const s of [-1, 1]) b.cyl(0.52, 0.52, 0.24, "#262322", [2.3 + s * 0.55, 7.3, -1.8], [0, 0, PI / 2], 16).cyl(0.28, 0.28, 0.26, "#ffc21a", [2.3 + s * 0.55, 7.3, -1.8], [0, 0, PI / 2], 12).cyl(0.3, 0.3, 0.18, "#262322", [2.3 + s * 0.45, 7.1, -0.4], [0, 0, PI / 2], 14);
    for (const x of [-3.2, 3.4]) b.cyl(0.26, 0.2, 0.42, "#b8613c", [x, 0.6, 3.1], [0, 0, 0], 10).ico(0.36, "#2b6d2c", [x, 1.05, 3.1], 1, 1, { top: "#8fd14f", wobble: 0.5 });
  }
  g.add(b.mesh()); if (w.pos.length) g.add(w.mesh(glow));
  if (kind === "kothi" || kind === "haveli") g.scale.setScalar(1); return g;
}

export function garage() {
  const b = new Build(); b.box(5.6, 0.16, 5.6, "#b9ac98", [0, 0.08, 0]).box(5.4, 3, 0.2, "#e9cf9c", [0, 1.6, -2.6]); for (const s of [-1, 1]) b.box(0.2, 3, 3.4, "#e9cf9c", [s * 2.6, 1.6, -1]).cyl(0.12, 0.12, 3.1, "#8a5a34", [s * 2.55, 1.6, 2.5], [0, 0, 0], 8);
  for (let k = 0; k < 14; k++) b.box(0.42, 0.09, 6.1, k % 2 ? "#2c7f8c" : "#3f9aa6", [-2.73 + k * 0.42, 3.42, 0], [0.1, 0, 0]); b.box(5.9, 0.3, 0.12, "#ffc21a", [0, 3.2, 3.02]);
  b.torus(0.4, 0.14, "#262322", [-2.1, 0.55, -2.2], [0.25, 0, 0]).box(1.2, 0.08, 0.5, "#8a5a34", [1.6, 1.4, -2.3]).cyl(0.12, 0.12, 0.3, "#d6262b", [1.3, 1.6, -2.3]).cyl(0.12, 0.12, 0.3, "#1f6fc4", [1.7, 1.6, -2.3]).cyl(0.3, 0.3, 0.85, "#1f6fc4", [2.1, 0.55, -2], [0, 0, 0], 14);
  return b.mesh();
}
const leafy = windy(0.03), crown = windy(0.012, { double: false }), geos = {};
const geo = (k, f) => (geos[k] ??= f());
export const cropMat = windy(0.06);
const TREES = { neem: 0.92, round: 1, poplar: 1, deodar: 0.9, palm: 0.85, apple: 1.25, khejri: 1.15, cactus: 1.2 };
export const TREEKINDS = Object.keys(TREES), tree = k => geo("t" + k, () => treeGeo(k)), treeMat = crown;

export function item(k) {
  if (TREES[k]) { const m = new T.Mesh(tree(k), crown); m.castShadow = m.receiveShadow = true; m.scale.setScalar(TREES[k]); const g = new T.Group(); g.add(m); return g; }
  const g = new T.Group(), b = new Build(), R = rng(k.length * 13 + 5), wind = [];
  if (animalKinds.has(k)) {
    const n = k === "hen" || k === "duck" ? 3 : 1; g.userData.beasts = [];
    for (let i = 0; i < n; i++) { const a = animal(k), s = a.scale.x * (n > 1 ? 1.5 : 1.15); a.scale.setScalar(s); if (n > 1) a.position.set([-0.45, 0.45, 0][i], 0, [-0.3, -0.1, 0.5][i]); a.rotation.y = n > 1 ? i * 2.1 : 0.5; a.userData.ry = a.rotation.y; g.add(a); g.userData.beasts.push(a); }
    if (k === "cow" || k === "buffalo") { b.box(1.3, 0.42, 0.55, "#b8613c", [1, 0.21, 1.2]).box(1.1, 0.1, 0.38, "#d9b95a", [1, 0.42, 1.2]); g.add(b.mesh()); }
    return g;
  }
  if (k === "flowers") { b.rbox(1.75, 0.2, 1.75, "#8a5a34", [0, 0.08, 0], [0, 0, 0], 0.08); for (let i = 0; i < 16; i++) { const x = -0.62 + (i % 4) * 0.41, z = -0.62 + (i >> 2) * 0.41; b.ico(0.17, "#2b6d2c", [x, 0.28, z], [1, 0.8, 1], 0, { top: "#6fbf3f" }).ico(0.15, i % 3 ? "#ff8f1f" : "#ffc21a", [x, 0.5 + R() * 0.08, z], [1, 0.75, 1], 1, { top: i % 3 ? "#ffb347" : "#ffe45c" }); } }
  if (k === "tulsi") { b.box(1.3, 0.25, 1.3, "#c8371e", [0, 0.12, 0]).box(0.95, 0.75, 0.95, "#fff4dd", [0, 0.6, 0]).box(1.15, 0.14, 1.15, "#c8371e", [0, 1.02, 0]); for (let i = 0; i < 4; i++) b.cone(0.17, 0.03, "#c8371e", [Math.sin(i * PI / 2) * 0.485, 0.62, Math.cos(i * PI / 2) * 0.485], [PI / 2, i * PI / 2, 0, "YXZ"], 4); for (let i = 0; i < 6; i++) b.ico(0.27, "#3f7d2c", [Math.cos(i) * 0.2, 1.3 + i * 0.09, Math.sin(i) * 0.2], 1, 1, { top: "#8fc848", wobble: 0.6 }); b.cone(0.05, 0.12, "#ffb347", [0, 0.32, 0.66], [0, 0, 0], 6); }
  if (k === "path") for (let i = 0; i < 6; i++) b.ico(0.42, "#c9bda4", [-0.55 + (i % 2) * 1.05 + R() * 0.12, 0.02, -0.66 + (i >> 1) * 0.64 + R() * 0.1], [1.15, 0.13, 0.78], 1, { top: "#e6dcc6", wobble: 0.3 });
  if (k === "rangoli") { const C = ["#e0195f", "#ffc21a", "#ffffff", "#1fa2d6", "#ff7a1a"]; b.cyl(1.75, 1.75, 0.03, "#8a5a34", [0, 0.015, 0], [0, 0, 0], 40).cyl(1.62, 1.62, 0.03, C[0], [0, 0.03, 0], [0, 0, 0], 40).cyl(1.45, 1.45, 0.03, C[2], [0, 0.045, 0], [0, 0, 0], 40); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.ball(0.3, i % 2 ? C[1] : C[3], [Math.cos(a) * 1.08, 0.06, Math.sin(a) * 1.08], [1.25, 0.06, 0.62], 10); } for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.ball(0.26, C[4], [Math.cos(a) * 0.55, 0.075, Math.sin(a) * 0.55], [1.2, 0.06, 0.6], 10); } b.cyl(0.26, 0.26, 0.03, C[0], [0, 0.1, 0], [0, 0, 0], 20); }
  if (k === "lamp") { b.cyl(0.4, 0.48, 0.2, "#cfc6b4", [0, 0.1, 0]).cyl(0.1, 0.16, 2.3, "#cfc6b4", [0, 1.3, 0], [0, 0, 0], 9); for (let i = 0; i < 3; i++) b.cyl(0.42 - i * 0.1, 0.2, 0.09, "#b8862b", [0, 1.2 + i * 0.52, 0], [0, 0, 0], 14); const w = new Build(); for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const a = j / 6 * PI * 2; w.cone(0.05, 0.14, "#ffb347", [Math.cos(a) * (0.35 - i * 0.09), 1.33 + i * 0.52, Math.sin(a) * (0.35 - i * 0.09)], [0, 0, 0], 5); } w.ball(0.17, "#ffd97a", [0, 2.6, 0]); g.add(w.mesh(glow)); }
  if (k === "scare") { b.cyl(0.05, 0.06, 2.2, "#7a5230", [0, 1.1, 0], [0, 0, 0], 6).cyl(0.05, 0.05, 1.7, "#7a5230", [0, 1.5, 0], [0, 0, PI / 2], 6).rbox(0.75, 0.85, 0.35, "#e0195f", [0, 1.35, 0], [0, 0, 0], 0.1).ball(0.32, "#c9874b", [0, 2.12, 0], [1, 1, 0.95]).ball(0.06, "#fff", [-0.12, 2.18, 0.28]).ball(0.06, "#fff", [0.12, 2.18, 0.28]).box(0.26, 0.05, 0.05, "#fff", [0, 2, 0.3]).cyl(0.26, 0.3, 0.12, "#2b2b2b", [0, 2.4, 0]).cone(0.24, 0.3, "#2b2b2b", [0, 2.55, 0]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.blade(0.4, 0.03, "#d9b95a", "#f0d27e", [s * 0.85, 1.35 + i * 0.05, 0], i, 0.2); }
  if (k === "jhoola") { for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) b.cyl(0.08, 0.09, 2.8, "#8b2f1c", [s * 1.5, 1.3, z], [z > 0 ? -0.28 : 0.28, 0, 0], 8); b.cyl(0.08, 0.08, 3.3, "#8b2f1c", [0, 2.65, 0], [0, 0, PI / 2], 8); garland(b, -1.4, 1.4, 2.6, 0.12, 15); const s = new Build(); for (const x of [-0.95, 0.95]) s.cyl(0.025, 0.025, 1.9, "#b8862b", [x, -0.95, 0], [0, 0, 0], 5); s.rbox(2.2, 0.12, 0.7, "#a85a2c", [0, -1.9, 0], [0, 0, 0], 0.04).rbox(1.9, 0.14, 0.6, "#ffc21a", [0, -1.78, 0], [0, 0, 0], 0.06).rbox(2.1, 0.6, 0.08, "#a85a2c", [0, -1.55, -0.32], [-0.1, 0, 0], 0.04); const m = s.mesh(); m.position.y = 2.62; g.add(m); g.userData.swing = m; }
  if (k === "talaab" || k === "fountain") {
    const big = k === "talaab"; b.cyl(2.65, 2.75, big ? 0.32 : 0.6, big ? "#b9ac98" : "#e9dcc4", [0, big ? 0.16 : 0.3, 0], [0, 0, 0], 30);
    const w = new T.Mesh(new T.CircleGeometry(2.4, 32), new T.MeshPhongMaterial({ color: "#2fa3c4", shininess: 90, specular: 0xffffff })); w.rotation.x = -PI / 2; w.position.y = big ? 0.335 : 0.615; g.add(w);
    if (big) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.5 + (i % 4) * 0.5, x = Math.cos(a) * r, z = Math.sin(a) * r; b.cyl(0.36, 0.36, 0.025, "#4c9a35", [x, 0.36, z], [0, a, 0], 12, { top: "#8fd14f" }); if (i % 2 === 0) for (let j = 0; j < 6; j++) b.ball(0.13, "#f06a9b", [x + Math.cos(j) * 0.1, 0.48, z + Math.sin(j) * 0.1], [0.6, 1.2, 0.6], 6, { top: "#ffd3e2" }); } for (let i = 0; i < 14; i++) b.ico(0.27, "#8f8b84", [Math.cos(i * 0.449) * 2.6, 0.27, Math.sin(i * 0.449) * 2.6], [1, 0.7, 1], 1, { top: "#d0c8b8", wobble: 0.4 }); }
    else { b.cyl(0.3, 0.5, 1.5, "#e9dcc4", [0, 1.1, 0], [0, 0, 0], 12).cyl(1.25, 0.4, 0.35, "#fff4dd", [0, 1.85, 0], [0, 0, 0], 22).cyl(0.16, 0.24, 0.9, "#e9dcc4", [0, 2.4, 0]).cyl(0.65, 0.2, 0.25, "#fff4dd", [0, 2.9, 0], [0, 0, 0], 18).ball(0.16, "#ffc21a", [0, 3.15, 0]); const jet = new T.InstancedMesh(new T.IcosahedronGeometry(0.075, 0), new T.MeshLambertMaterial({ color: "#dff6ff", emissive: "#7fd0ea", emissiveIntensity: 0.5 }), 54), o = new T.Object3D(); g.add(jet); g.userData.jet = t => { for (let i = 0; i < 54; i++) { const a = (i % 9) / 9 * PI * 2 + (i > 26 ? 0.35 : 0), u = (t * 0.7 + i * 0.173) % 1, r = i > 26 ? 0.1 + u * 0.7 : 1.1 + u * 0.75, y = i > 26 ? 3.2 + u * 1.5 - u * u * 2.7 : 1.95 + u * 0.35 - u * u * 1.7; o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.updateMatrix(); jet.setMatrixAt(i, o.matrix); } jet.instanceMatrix.needsUpdate = true; }; g.userData.jet(0); }
  }
  if (k === "goldpea") { const p = animal("peacock"), m = new T.MeshPhongMaterial({ color: "#e2a71b", shininess: 90, specular: 0xfff1b8, emissive: "#6b4300", emissiveIntensity: 0.4 }); p.traverse(q => { if (q.isMesh) q.material = m; }); p.scale.setScalar(1.5); p.position.y = 0.55; g.add(p); b.cyl(0.9, 1.05, 0.55, "#fff4dd", [0, 0.27, 0], [0, 0, 0], 20).torus(0.95, 0.05, "#e2a71b", [0, 0.5, 0], [PI / 2, 0, 0]); }
  if (k === "chhatri") { b.box(3.2, 0.2, 3.2, "#e9e4da", [0, 0.1, 0]).box(2.8, 0.2, 2.8, "#fbf8f1", [0, 0.3, 0]); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; b.cyl(0.1, 0.12, 2.1, "#fbf8f1", [Math.cos(a) * 1.2, 1.45, Math.sin(a) * 1.2], [0, 0, 0], 9); } b.cyl(1.65, 1.55, 0.16, "#fbf8f1", [0, 2.55, 0], [0, 0, 0], 24).ball(1.2, "#efe9dc", [0, 2.6, 0], [1, 0.95, 1], 22, { top: "#ffffff" }).cone(0.09, 0.6, "#e2a71b", [0, 4, 0], [0, 0, 0], 8); }
  if (b.pos.length) g.add(b.mesh());
  if (!g.children.length) { const m = prop(k, 1); const s = { hay: 1.15, charpai: 1.35, pump: 0.9, well: 1.25, bees: 1, stall: 1.05, solar: 1, cart: 1, tower: 0.95, bush: 1.35 }[k] || 1; m.scale.setScalar(s); if (k === "solar") m.position.x = -1.4; if (k === "bees") m.position.x = 0; g.add(m); }
  return g;
}
const animalKinds = new Set(["cow", "buffalo", "goat", "hen", "duck", "peacock", "camel"]);

export function crop(k) {
  return geo("c" + k, () => {
    if (!["gobhi", "baingan", "kaddu", "tarbooz", "sprout"].includes(k)) return cropGeo(k);
    const b = new Build(), R = rng(k.length * 9);
    const leaf = (n, r, c, t, y = 0.12) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.ico(0.17, c, [Math.cos(a) * r, y + R() * 0.08, Math.sin(a) * r], [1.25, 0.3, 1], 1, { top: t, wobble: 0.4 }); } };
    if (k === "sprout") { for (let i = 0; i < 5; i++) b.blade(0.3, 0.05, "#4c9a35", "#a6dc4a", [Math.cos(i * 2.4) * 0.05, 0, Math.sin(i * 2.4) * 0.05], i * 1.3, 0.16); }
    if (k === "gobhi") { leaf(8, 0.24, "#3f8f4a", "#8fcf7a"); for (let i = 0; i < 12; i++) b.ico(0.085, "#f3ead0", [Math.cos(i * 2.4) * 0.028 * i ** 0.6, 0.27 - i * 0.005, Math.sin(i * 2.4) * 0.028 * i ** 0.6], 1, 1, { top: "#fffdf2" }); }
    if (k === "baingan") { for (let i = 0; i < 6; i++) b.ico(0.18, "#2f6d3a", [Math.cos(i * 1.7) * 0.14, 0.28 + i * 0.08, Math.sin(i * 1.7) * 0.14], [1, 0.8, 1], 1, { top: "#74b85a", wobble: 0.5 }); for (let i = 0; i < 6; i++) b.ball(0.08, "#3d1458", [Math.cos(i * 2.2) * 0.27, 0.22 + (i % 3) * 0.12, Math.sin(i * 2.2) * 0.27], [1, 1.7, 1], 9, { top: "#8a3fb5" }).cone(0.06, 0.06, "#3f8f3a", [Math.cos(i * 2.2) * 0.27, 0.36 + (i % 3) * 0.12, Math.sin(i * 2.2) * 0.27], [0, 0, 0], 6); }
    if (k === "kaddu") { leaf(6, 0.32, "#3a7d2f", "#86c24a", 0.08); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; b.ball(0.15, "#d96a12", [Math.cos(a) * 0.1, 0.16, Math.sin(a) * 0.1], [0.85, 1, 0.85], 9, { top: "#ffac3b" }); } b.cyl(0.025, 0.04, 0.13, "#4d7a2a", [0, 0.34, 0], [0, 0, 0.2], 6); }
    if (k === "tarbooz") { leaf(6, 0.34, "#3a7d2f", "#86c24a", 0.08); b.ball(0.23, "#2f7d3a", [0, 0.2, 0], [1.3, 0.95, 1], 14, { top: "#5fb457" }); for (let i = 0; i < 5; i++) b.torus(0.225, 0.014, "#14502a", [0, 0.2, 0], [0, i * PI / 5, 0]); }
    return b.geo();
  });
}
export function fence(kind) { // one 2 unit piece, running along x
  const b = new Build();
  if (kind === "wood") { b.cyl(0.09, 0.11, 1.15, "#8a5a34", [-1, 0.5, 0], [0, 0, 0], 7, { top: "#b98a56" }); for (const y of [0.45, 0.85]) b.box(2, 0.13, 0.07, "#a8743f", [0, y, 0.02]); }
  if (kind === "baansi") { for (let i = 0; i < 8; i++) b.cyl(0.06, 0.06, 1.05 + (i % 3) * 0.09, i % 2 ? "#cdaa5f" : "#b8954d", [-1 + i * 0.25, 0.55, 0], [0, 0, 0], 6); for (const y of [0.35, 0.8]) b.cyl(0.04, 0.04, 2, "#7a5a2a", [0, y, 0.07], [0, 0, PI / 2], 5); }
  if (kind === "white") { for (let i = 0; i < 6; i++) b.box(0.2, 0.9, 0.06, "#fffdf6", [-0.83 + i * 0.333, 0.48, 0]).add(new T.CylinderGeometry(0.001, 0.141, 0.16, 4), "#fffdf6", [-0.83 + i * 0.333, 1.01, 0], [0, PI / 4, 0], [1, 1, 0.3]); for (const y of [0.3, 0.7]) b.box(2, 0.1, 0.05, "#efe9dc", [0, y, -0.05]); }
  if (kind === "hedge") for (let i = 0; i < 5; i++) { b.ico(0.42, "#2b6d2c", [-0.8 + i * 0.4, 0.42, 0], [1, 1, 0.8], 1, { top: "#7fbf3f", wobble: 0.4 }); b.ico(0.11, i % 2 ? "#ff4f8b" : "#ffc21a", [-0.8 + i * 0.4, 0.72, 0.18], 1, 0).ico(0.1, "#fff", [-0.6 + i * 0.35, 0.55, 0.32], 1, 0); }
  if (kind === "brick") { b.box(2, 0.95, 0.26, "#a8482a", [0, 0.47, 0], [0, 0, 0], { top: "#c96a42" }).box(2, 0.12, 0.36, "#fff0d0", [0, 1, 0]).box(0.4, 1.25, 0.4, "#b8552f", [-1, 0.62, 0]).box(0.5, 0.12, 0.5, "#fff0d0", [-1, 1.3, 0]); for (let r = 0; r < 3; r++) b.box(2, 0.025, 0.27, "#e0b183", [0, 0.25 + r * 0.24, 0]); }
  return b.geo();
}
export function gate(kind) {
  const b = new Build(), c = { wood: "#8a5a34", baansi: "#b8954d", white: "#fffdf6", hedge: "#fffdf6", brick: "#b8552f" }[kind];
  for (const s of [-1, 1]) b.box(0.42, 3.1, 0.42, c, [s * 2.2, 1.55, 0]).box(0.56, 0.14, 0.56, "#ffc21a", [s * 2.2, 3.15, 0]).ball(0.2, "#ffc21a", [s * 2.2, 3.38, 0]); b.box(4.9, 0.7, 0.2, "#0d3b2e", [0, 3.05, 0.02]).box(4.9, 0.07, 0.24, "#ffc21a", [0, 3.4, 0.02]).box(4.9, 0.07, 0.24, "#ffc21a", [0, 2.7, 0.02]); garland(b, -2, 2, 2.6, 0.12, 25); return b.mesh();
}
export function bed() { const b = new Build(); b.rbox(3.84, 0.24, 3.84, "#6b4226", [0, 0.06, 0], [0, 0, 0], 0.1, { top: "#8a5a36" }); for (let i = 0; i < 5; i++) b.add(new T.CylinderGeometry(0.3, 0.3, 3.5, 8, 1), "#7d4f2e", [-1.44 + i * 0.72, 0.12, 0], [PI / 2, 0, 0], [1, 1, 0.42], { top: "#a06c42" }); return b.geo(); }
export { T, solid, shiny, glow, flag };
