// Small helpers: noise, a geometry builder that merges coloured shapes, and wind-aware materials.
import * as T from "../vendor/three.module.min.js";
import { RoundedBoxGeometry } from "../vendor/RoundedBoxGeometry.js";

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export const fbm = (x, z, o = 4) => { let s = 0, a = 0.5; for (; o--; a /= 2, x = x * 2.03 + 7, z = z * 2.03 + 3) s += a * noise(x, z); return s; };

export const uni = { uTime: { value: 0 }, uWind: { value: 1 }, uTint: { value: new T.Color(1, 1, 1) }, uSnow: { value: 0 }, uWet: { value: 0 } };

const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s3 = new T.Vector3();
const c1 = new T.Color(), c2 = new T.Color();

/** Collects primitives into one vertex-coloured geometry, so a whole house is one draw call. */
export class Build {
  constructor() { this.pos = []; this.nor = []; this.col = []; }
  add(geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale = 1, opt = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (opt.wobble) {
      const a = g.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + (noise(x * 2.3 + y * 1.7 + 9, z * 2.3 - y + 5) - 0.5) * opt.wobble;
        a.setXYZ(i, x * k, y * k, z * k);
      }
      const nn = g.attributes.normal, u = new T.Vector3(); for (let i = 0; i < a.count; i++) { u.fromBufferAttribute(a, i).normalize(); nn.setXYZ(i, u.x, u.y, u.z); } // round, leafy shading
    }
    if (opt.flat) g.computeVertexNormals();
    g.computeBoundingBox();
    const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
    c1.set(color); c2.set(opt.top ?? color);
    const P = g.attributes.position, N = g.attributes.normal;
    s3.set(...(typeof scale === "number" ? [scale, scale, scale] : scale));
    m4.compose(p.set(...at), q.setFromEuler(e.set(...rot)), s3);
    const nm = new T.Matrix3().getNormalMatrix(m4), v = new T.Vector3();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const t = y1 > y0 ? (v.y - y0) / (y1 - y0) : 0;
      v.applyMatrix4(m4); this.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.nor.push(v.x, v.y, v.z);
      this.col.push(lerp(c1.r, c2.r, t), lerp(c1.g, c2.g, t), lerp(c1.b, c2.b, t));
    }
    return this;
  }
  box(w, h, d, color, at, rot, opt) { return this.add(new T.BoxGeometry(w, h, d), color, at, rot, 1, opt); }
  rbox(w, h, d, color, at, rot, r = 0.08, opt) { return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), color, at, rot, 1, opt); }
  cyl(r1, r2, h, color, at, rot, n = 10, opt) { return this.add(new T.CylinderGeometry(r1, r2, h, n), color, at, rot, 1, opt); }
  cone(r, h, color, at, rot, n = 10, opt) { return this.add(new T.ConeGeometry(r, h, n), color, at, rot, 1, opt); }
  ball(r, color, at, scale, n = 12, opt) { return this.add(new T.SphereGeometry(r, n, Math.ceil(n * 0.7)), color, at, [0, 0, 0], scale, opt); }
  ico(r, color, at, scale, d = 1, opt) { return this.add(new T.IcosahedronGeometry(r, d), color, at, [0, 0, 0], scale, opt); }
  torus(r, t, color, at, rot, opt) { return this.add(new T.TorusGeometry(r, t, 6, 18), color, at, rot, 1, opt); }
  /** Triangle blade from the ground, bent by lean. */
  blade(h, w, color, top, at, yaw, lean) {
    const g = new T.BufferGeometry();
    const m = h * 0.55, l = lean;
    g.setAttribute("position", new T.Float32BufferAttribute([-w, 0, 0, w, 0, 0, w * 0.7, m, l * 0.35, -w, 0, 0, w * 0.7, m, l * 0.35, -w * 0.7, m, l * 0.35, -w * 0.7, m, l * 0.35, w * 0.7, m, l * 0.35, 0, h, l], 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(Array(9).fill([0, 1, 0.25]).flat(), 3));
    return this.add(g, color, at, [0, yaw, 0], 1, { top });
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(this.col, 3));
    return g;
  }
  mesh(mat = solid, cast = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}

export const solid = new T.MeshLambertMaterial({ vertexColors: true });
export const shiny = new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x555555 });
export const glow = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0xffa63d, emissiveIntensity: 0 });

/** Lambert material whose vertices sway with height. tint: follows the season. */
export function windy(k, { tint = false, double = true } = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: double ? T.DoubleSide : T.FrontSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = "uniform float uTime,uWind;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vec4 wq = vec4(position,1.);
      #ifdef USE_INSTANCING
        wq = instanceMatrix*wq;
      #endif
      wq = modelMatrix*wq;
      float sw = sin(uTime*1.5+wq.x*.32+wq.z*.24)*.6+sin(uTime*3.3+wq.x*.9-wq.z*.6)*.25;
      transformed.x += sw*uWind*${k.toFixed(3)}*position.y; transformed.z += sw*.5*uWind*${k.toFixed(3)}*position.y;`);
    if (tint) s.fragmentShader = "uniform vec3 uTint;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=uTint;");
  };
  m.customProgramCacheKey = () => "w" + k + tint;
  return m;
}

export function scatter(geo, mat, list, cast = false) {
  const m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)), o = new T.Object3D(), c = new T.Color();
  m.count = list.length;
  list.forEach((i, n) => {
    o.position.set(i.x, i.y, i.z); o.rotation.set(i.rx || 0, i.r || 0, 0); o.scale.setScalar(i.s ?? 1); if (i.sy) o.scale.y = i.sy; o.updateMatrix();
    m.setMatrixAt(n, o.matrix); if (i.c) m.setColorAt(n, c.set(i.c));
  });
  m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}
/** Same as scatter, split into map squares so that squares out of view cost nothing. */
export function spread(geo, mat, list, cast = false, size = 62) {
  const g = new T.Group(), sq = new Map();
  for (const i of list) { const k = `${Math.floor(i.x / size)},${Math.floor(i.z / size)}`; sq.has(k) ? sq.get(k).push(i) : sq.set(k, [i]); }
  for (const l of sq.values()) g.add(scatter(geo, mat, l, cast));
  return g;
}
export { T };
