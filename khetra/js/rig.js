// The player's tractor: every part the garage can change. rig(t) builds it from the saved choices.
import { T, Build, solid, glow } from "../../js/util.js";
import { flag } from "../../js/props.js";
import { PAINTS, FLAGS, RIMS } from "./data.js";
const PI = Math.PI;
const FIN = { chamak: [80, "#777777"], matte: [4, "#111111"], metal: [140, "#ffffff"] };
const mats = {}; const paintMat = f => (mats[f] ??= new T.MeshPhongMaterial({ vertexColors: true, shininess: FIN[f][0], specular: FIN[f][1] }));

function wheel(r, w, rim, wide, chrome) {
  const b = new Build(), W = w * (wide ? 1.35 : 1), c = RIMS[rim]?.h || "#ffc21a";
  b.add(new T.CylinderGeometry(r, r, W, 26), "#211f1e", [0, 0, 0], [0, 0, PI / 2]);
  const n = Math.round(r * 26); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; for (const s of [-1, 1]) b.add(new T.BoxGeometry(W * 0.52, 0.075, 0.09), "#33302e", [s * W * 0.24, Math.cos(a) * r, Math.sin(a) * r], [a, 0, 0]); }
  b.cyl(r * 0.64, r * 0.64, W * 1.03, c, [0, 0, 0], [0, 0, PI / 2], 24).cyl(r * 0.52, r * 0.52, W * 1.045, "#1d1b1a", [0, 0, 0], [0, 0, PI / 2], 22);
  if (rim === "phool") for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.ball(r * 0.17, i % 2 ? "#ffc21a" : "#e0195f", [s * W * 0.53, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32], [0.2, 1, 1], 8); }
  else for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.add(new T.BoxGeometry(W * 1.07, r * 0.5, r * 0.15), c, [0, Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3], [a, 0, 0]); }
  b.cyl(r * 0.17, r * 0.17, W * 1.14, rim === "kaala" ? "#ffc21a" : "#f5f1e6", [0, 0, 0], [0, 0, PI / 2], 12);
  const g = new T.Group(), m = b.mesh(chrome ? paintMat("metal") : paintMat("chamak")); g.add(m); g.userData.r = r; return g;
}

export function rig(t) {
  const g = new T.Group(), b = new Build(), d = new Build(), w = new Build(), C = PAINTS[t.paint]?.h || "#d6262b", col = new T.Color(C);
  const dark = "#" + col.clone().multiplyScalar(0.55).getHexString(), lite = "#" + col.clone().lerp(new T.Color("#fff"), 0.1).getHexString(), y = "#ffc21a";
  // bonnet, grille, chassis
  b.rbox(0.82, 0.6, 1.7, C, [0, 1.2, 0.85], [0, 0, 0], 0.16, { top: lite }).rbox(0.7, 0.24, 1.5, C, [0, 1.5, 0.78], [0, 0, 0], 0.11, { top: lite }).rbox(0.86, 0.34, 0.2, dark, [0, 1.02, 1.62], [0, 0, 0], 0.07);
  d.rbox(0.66, 0.46, 0.08, "#1d1b1a", [0, 1.24, 1.7], [0, 0, 0], 0.05); for (let i = 0; i < 6; i++) d.box(0.56, 0.025, 0.03, "#cfcfca", [0, 1.08 + i * 0.065, 1.75]);
  d.box(0.5, 0.4, 2.1, "#2d2a28", [0, 0.76, 0.55]).box(0.66, 0.36, 1, "#2d2a28", [0, 0.8, -0.6]).cyl(0.07, 0.07, 1.3, "#2d2a28", [0, 0.5, 1.35], [0, 0, PI / 2]).cyl(0.1, 0.1, 1.7, "#2d2a28", [0, 0.86, -0.6], [0, 0, PI / 2]).rbox(0.5, 0.26, 0.22, "#3a3634", [0, 0.86, 1.85], [0, 0, 0], 0.05);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) d.box(0.02, 0.2, 0.07, "#1d1b1a", [s * 0.415, 1.22, 0.4 + i * 0.13]);
  for (const s of [-1, 1]) { // mudguards, footrest, lamps
    b.add(new T.CylinderGeometry(1, 1, 0.5, 22, 1, true, PI * 0.26, PI * 0.7), C, [s * 0.86, 0.9, -0.6], [0, 0, PI / 2]).add(new T.CylinderGeometry(0.97, 0.97, 0.5, 22, 1, true, PI * 0.26, PI * 0.7), dark, [s * 0.86, 0.9, -0.6], [0, 0, PI / 2]);
    d.rbox(0.36, 0.05, 0.75, "#1d1b1a", [s * 0.5, 0.72, 0.15], [0, 0, 0], 0.02); w.ball(0.11, "#fff6cf", [s * 0.27, 1.5, 1.6], [1, 1, 0.5]); d.torus(0.11, 0.022, "#d9d9d2", [s * 0.27, 1.5, 1.63]); d.box(0.12, 0.08, 0.04, "#c8102e", [s * 0.86, 1.55, -1.4]);
  }
  // seat, steering, dashboard
  d.rbox(0.56, 0.13, 0.5, "#231f1e", [0, 1.27, -0.75], [0, 0, 0], 0.05).rbox(0.56, 0.52, 0.12, t.roof === "cabin" ? "#8a4a24" : "#231f1e", [0, 1.56, -1], [-0.15, 0, 0], 0.05).rbox(0.62, 0.3, 0.2, "#231f1e", [0, 1.6, 0], [0.2, 0, 0], 0.05).cyl(0.03, 0.03, 0.5, "#1f1d1c", [0, 1.65, -0.14], [-0.7, 0, 0]).torus(0.22, 0.027, "#1f1d1c", [0, 1.83, -0.3], [PI / 2 - 0.7, 0, 0]);
  // stickers
  if (t.art === "patti") for (const s of [-1, 1]) d.box(0.015, 0.09, 1.45, "#fff", [s * 0.417, 1.36, 0.85]).box(0.015, 0.04, 1.45, y, [s * 0.417, 1.27, 0.85]);
  if (t.art === "aag") for (const s of [-1, 1]) for (let i = 0; i < 7; i++) d.add(new T.ConeGeometry(0.1, 0.62 - i * 0.045, 3), i % 2 ? y : "#ff7a1a", [s * 0.41, 1.04 + (i % 4) * 0.1, 1.38 - i * 0.1], [-PI / 2, 0, 0], [0.12, 1, 1]);
  if (t.art === "phool") for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 0.24 + i * 0.4; for (let j = 0; j < 6; j++) d.ball(0.055, i % 2 ? "#fff" : y, [s * 0.415, 1.22 + Math.cos(j * PI / 3) * 0.085, z + Math.sin(j * PI / 3) * 0.085], [0.2, 1, 1], 6); d.ball(0.04, "#e0195f", [s * 0.425, 1.22, z], [0.3, 1, 1], 6); }
  if (t.art === "tiranga") for (const s of [-1, 1]) ["#ff8f1f", "#ffffff", "#1f8a3c"].forEach((c, i) => d.box(0.015, 0.075, 1.45, c, [s * 0.417, 1.38 - i * 0.075, 0.85]));
  // roof
  const posts = (h, c) => { for (const s of [-1, 1]) for (const z of [-1.15, 0.08]) d.cyl(0.035, 0.035, h, c, [s * 0.62, 1.25 + h / 2, z], [0, 0, 0], 8); };
  if (t.roof === "chhatri") { posts(1.5, "#d9d9d2"); b.rbox(1.6, 0.12, 1.6, C, [0, 2.8, -0.52], [0, 0, 0], 0.06, { top: lite }); for (let i = 0; i < 11; i++) for (const z of [-1.33, 0.29]) d.cone(0.075, 0.18, i % 2 ? y : "#fff", [-0.72 + i * 0.144, 2.67, z], [PI, 0, 0], 4); }
  if (t.roof === "cabin") { posts(1.45, dark); b.rbox(1.55, 0.2, 1.6, C, [0, 2.78, -0.52], [0, 0, 0], 0.09, { top: lite }).box(1.3, 0.35, 0.05, dark, [0, 1.4, -1.17]); const gl = new T.Mesh(new T.BoxGeometry(1.24, 1.12, 1.24), new T.MeshPhongMaterial({ color: "#9fd6e4", transparent: true, opacity: 0.28, shininess: 120, specular: 0xffffff, depthWrite: false })); gl.position.set(0, 2.12, -0.53); g.add(gl); }
  if (t.roof === "maala") for (let i = 0; i < 17; i++) { const a = i / 16; d.ico(0.065, i % 2 ? y : "#ff7a1a", [-0.44 + a * 0.88, 1.62 - Math.sin(a * PI) * 0.3, 1.74], 1, 0); }
  // lights bar and exhaust
  if (t.lite === "bar") { const Y = t.roof === "chhatri" || t.roof === "cabin" ? 2.98 : 1.78, z = Y > 2 ? 0.2 : 0.25; d.rbox(1, 0.17, 0.12, "#1d1b1a", [0, Y, z], [0, 0, 0], 0.04); for (let i = 0; i < 5; i++) w.ball(0.068, "#ffffff", [-0.38 + i * 0.19, Y, z + 0.06], [1, 1, 0.5], 8); }
  if (t.lite === "jhilmil") for (const s of [-1, 1]) for (let i = 0; i < 9; i++) w.ball(0.04, ["#ff4f8b", "#ffe45c", "#6be0ff"][i % 3], [s * 0.42, 1.0, 0.1 + i * 0.17], 1, 6);
  const pipe = (x, z, h) => { d.cyl(0.045, 0.045, h, t.dhuan === "saada" ? "#2a2827" : "#e6e6e2", [x, 1.6 + h / 2, z], [0, 0, 0], 10).cyl(0.075, 0.075, h * 0.45, t.dhuan === "saada" ? "#4a4644" : "#f7f7f4", [x, 1.6 + h * 0.4, z], [0, 0, 0], 10); d.cyl(0.05, 0.045, 0.16, "#2a2827", [x, 1.63 + h, z - 0.04], [-0.5, 0, 0], 10); };
  if (t.dhuan === "do") { pipe(0.3, 0.55, 1.05); pipe(-0.3, 0.55, 1.05); } else pipe(0.3, 0.9, t.dhuan === "chrome" ? 1.05 : 0.75);
  const body = b.mesh(paintMat(t.finish || "chamak")); g.add(body, d.mesh(solid), w.mesh(glow));
  const wide = t.tyre === "chaude", chrome = t.rim === "chrome" || t.rim === "sona";
  const wheels = [[-0.88, 0.88, -0.6, 0.88, 0.38], [0.88, 0.88, -0.6, 0.88, 0.38], [-0.62, 0.52, 1.35, 0.52, 0.26], [0.62, 0.52, 1.35, 0.52, 0.26]].map(([x, yy, z, r, ww]) => { const m = wheel(r, ww, t.rim, wide, chrome); m.position.set(x * (wide ? 1.06 : 1), yy, z); m.rotation.order = "YXZ"; g.add(m); return m; });
  if (FLAGS[t.flag]?.h) { const f = flag(FLAGS[t.flag].h, 2.2); f.position.set(-0.7, 1.4, -1.25); g.add(f); g.userData.flag = f; }
  g.userData.roll = q => wheels.forEach(m => (m.rotation.x += q / m.userData.r)); g.userData.steer = a => { wheels[2].rotation.y = wheels[3].rotation.y = a; }; g.userData.body = body; return g;
}
