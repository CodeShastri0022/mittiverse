// The land itself: terrain, river, roads, sky, seasons, weather, farms and village.
import { T, Build, solid, glow, uni, clamp, lerp, smooth, noise, fbm, rng, windy, scatter, spread } from "./util.js";
import { FARMS } from "./farms.js";
import * as P from "./props.js";

const SIZE = 440, N = 292, CELL = SIZE / N, VIL_H = 2.2, PI = Math.PI;
export const FIELD = { x: 16, z: -18, cols: 8, rows: 6, s: 2 }; // the player's own field
const RIVER = new T.CatmullRomCurve3([[78, -230], [66, -150], [62, -108], [48, -58], [40, 0], [62, 48], [112, 76], [180, 92], [240, 100]].map(p => new T.Vector3(p[0], 0, p[1]))).getSpacedPoints(110);

// ---------- roads
const links = [...FARMS.map(f => ["v", f.id]), ["himachal", "punjab"], ["punjab", "haryana"], ["haryana", "rajasthan"], ["rajasthan", "maharashtra"], ["maharashtra", "kerala"]];
for (const f of FARMS) { const d = Math.hypot(f.x, f.z); f.ry = Math.atan2(-f.x, -f.z); f.gate = { x: f.x - f.x / d * 23, z: f.z - f.z / d * 23, h: f.h }; f.hub = { x: f.x - f.x / d * 11, z: f.z - f.z / d * 11 }; }
export const roads = links.map(([a, b], i) => {
  const A = a === "v" ? { x: 0, z: 0, h: VIL_H } : FARMS.find(f => f.id === a).gate, F = FARMS.find(f => f.id === b), B = F.gate;
  const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, L = Math.hypot(B.x - A.x, B.z - A.z), k = a === "v" ? [6, -7, 5, 3, -6, 6][i] : 0;
  const out = a === "v" ? 0 : 0.1, ox = -(B.z - A.z) / L * k + mx * out, oz = (B.x - A.x) / L * k + mz * out;
  const pts = [new T.Vector3(A.x, 0, A.z), new T.Vector3(mx + ox, 0, mz + oz), new T.Vector3(B.x, 0, B.z)];
  if (a === "v") pts.push(new T.Vector3(F.hub.x, 0, F.hub.z));
  const n = Math.round(L / 1.6), p = new T.CatmullRomCurve3(pts).getSpacedPoints(n);
  p.forEach((v, j) => { v.y = lerp(A.h, B.h, smooth(0.08, a === "v" ? 0.82 : 0.92, j / n)); });
  return { a, b, p, len: p.reduce((s, v, j) => s + (j ? v.distanceTo(p[j - 1]) : 0), 0) };
});
function near(pts, x, z, lim = 1e9) { let b = lim * lim, k = -1; for (let i = 0; i < pts.length; i++) { const dx = pts[i].x - x, dz = pts[i].z - z, d = dx * dx + dz * dz; if (d < b) { b = d; k = i; } } return [Math.sqrt(b), k]; }

// ---------- height field
const H = new Float32Array((N + 1) ** 2), ROAD = new Float32Array(H.length), RIV = new Float32Array(H.length);
function calc(x, z) {
  let h = 1.6 + fbm(x * 0.013 + 4, z * 0.013 + 9) * 6;
  const wr = Math.exp(-((x + 70) ** 2 + (z - 112) ** 2) / 3600); h += wr * (Math.sin(x * 0.16 + Math.sin(z * 0.07) * 2) * 1.1 + 1);
  const r = Math.hypot(x, z * 0.96), north = clamp(0.5 - z / 260), ridge = 1 - Math.abs(noise(x * 0.028 + 3, z * 0.028) * 2 - 1);
  h += smooth(140, 215, r) * (8 + north * 14 + ridge * (10 + north * 20) + fbm(x * 0.06, z * 0.06, 4) * 16);
  const hd = Math.hypot(x - 6, z + 108); if (hd < 95) { const up = smooth(95, 26, hd) * 10.5; h = Math.max(h, 1.5 + up + fbm(x * 0.03, z * 0.03) * 3); const st = Math.floor(h / 1.5) * 1.5 + smooth(0.72, 1, (h / 1.5) % 1) * 1.5; h = lerp(h, st, smooth(74, 40, hd)); }
  const vd = Math.hypot(x, z); h = lerp(h, VIL_H, smooth(48, 33, vd));
  for (const f of FARMS) { const d = Math.hypot(x - f.x, z - f.z); if (d < 46) h = lerp(h, f.h, smooth(f.id === "himachal" ? 32 : 40, 25, d)); }
  let rd = 99; for (const q of roads) { const [d, k] = near(q.p, x, z, 13); if (k >= 0) { h = lerp(h, q.p[k].y - 0.05, smooth(13, 3, d)); rd = Math.min(rd, d); } }
  const [vr] = near(RIVER, x, z); const w = 1 + smooth(60, 200, Math.hypot(x, z)) * 0.5; if (vr < 26) h = lerp(h, -2.4, smooth(15 * w, 5, vr));
  return [h, rd, vr];
}
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i, r = calc(-SIZE / 2 + i * CELL, -SIZE / 2 + j * CELL); H[k] = r[0]; ROAD[k] = r[1]; RIV[k] = r[2]; }
function samp(A, x, z) { const u = clamp((x + SIZE / 2) / CELL, 0, N - 0.001), v = clamp((z + SIZE / 2) / CELL, 0, N - 0.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * (N + 1) + i; return lerp(lerp(A[k], A[k + 1], f), lerp(A[k + N + 1], A[k + N + 2], f), g); }
export const heightAt = (x, z) => samp(H, x, z);
/** Ground you can stand on: the land, or a bridge deck where a road crosses the river. */
export function groundAt(x, z) { let h = heightAt(x, z); if (samp(ROAD, x, z) < 4) for (const q of roads) { const [d, k] = near(q.p, x, z, 2.3); if (k >= 0) h = Math.max(h, q.p[k].y + 0.06); } return h; }
export function along(road, s) { // position and heading at distance s
  const p = road.p, n = p.length - 1, u = clamp(s / road.len) * n, i = Math.min(n - 1, u | 0), v = p[i].clone().lerp(p[i + 1], u - i), a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 2)];
  v.y += 0.07; return { v, ry: Math.atan2(b.x - a.x, b.z - a.z), pitch: Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) };
}

// ---------- the clock's palette: hour, sun colour, sun power, sky light, ground light, fill, zenith, horizon, fog
const KEY = [
  [0, "#7f9cff", 1.1, "#4e68ac", "#2a3144", 2.6, "#060d26", "#1c2f58", "#16264a"],
  [4.8, "#8fa4ff", 1.1, "#566cad", "#30324a", 2.0, "#0d1838", "#4b4a78", "#34406a"],
  [6.1, "#ffa25e", 1.9, "#a9a5d6", "#5e4a3c", 1.35, "#3d6bb0", "#ffb47d", "#e6b69a"],
  [8, "#ffdc9f", 3.0, "#bcdcff", "#7c6a45", 1.5, "#2e7fd6", "#cfe8f7", "#c6dcE6"],
  [12.5, "#fff4d8", 3.5, "#cfe8ff", "#8a7a50", 1.6, "#1f76dc", "#bfe3fa", "#c3e0ef"],
  [16.2, "#ffd795", 3.2, "#c4dcf7", "#836a45", 1.45, "#2b78cf", "#f2e2bd", "#dcd9c4"],
  [18.1, "#ff9450", 2.8, "#c9b2d6", "#8a6148", 2.0, "#3b569f", "#ff9a5e", "#e79d78"],
  [19.3, "#c79ae0", 1.2, "#8d8ed0", "#5c4f66", 2.7, "#1b2658", "#bd7a68", "#54486f"],
  [20.6, "#7f9cff", 1.1, "#4e68ac", "#2a3144", 2.6, "#060d26", "#1c2f58", "#16264a"],
  [24, "#7f9cff", 1.1, "#4e68ac", "#2a3144", 2.6, "#060d26", "#1c2f58", "#16264a"],
].map(k => k.map((v, i) => (typeof v === "string" ? new T.Color(v) : v)));
export const SEASONS = {
  garmi: { tint: [1.24, 1.05, 0.72], wind: 0.8, snow: 0.05, cloud: 0.35, fog: 1 },
  barsaat: { tint: [0.68, 1.06, 0.7], wind: 1.7, snow: 0.05, cloud: 0.95, fog: 1.5, rain: 1 },
  sardi: { tint: [0.98, 1.02, 0.88], wind: 0.7, snow: 1, cloud: 0.4, fog: 1.6 },
  basant: { tint: [1.0, 1.13, 0.75], wind: 1.1, snow: 0.45, cloud: 0.5, fog: 0.85 },
};

export function createWorld(scene, Q) {
  const W = { farms: {}, picks: [], solid: [], lamps: [], ticks: [], flags: [], season: "sardi", hour: 7.2 };
  const R = rng(42);

  // ---- terrain
  const g = new T.PlaneGeometry(SIZE, SIZE, N, N).rotateX(-PI / 2), pos = g.attributes.position, col = new Float32Array(pos.count * 3), fld = new Float32Array(pos.count * 2);
  const cc = ["#7ea23f", "#93b04a", "#b98f5c", "#77776f", "#d9c79a", "#6f9a3a"].map(c => new T.Color(c)), t1 = new T.Color(), gc = FARMS.map(f => new T.Color(f.ground)), sc = FARMS.map(f => new T.Color(f.soil));
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), z = pos.getZ(k), h = H[k]; pos.setY(k, h);
    const n = fbm(x * 0.05, z * 0.05, 3); t1.copy(cc[0]).lerp(cc[1], clamp(n * 1.6 - 0.3));
    let farm = 9e9; FARMS.forEach((f, i) => { const d = Math.hypot(x - f.x, z - f.z); farm = Math.min(farm, d); t1.lerp(gc[i], Math.exp(-(d * d) / (f.id === "rajasthan" ? 4200 : 1800)) * 0.95); if (d < 25) t1.lerp(sc[i], smooth(25, 21, d) * 0.42); });
    const i = k % (N + 1), j = (k / (N + 1)) | 0, sl = Math.abs(H[Math.min(H.length - 1, k + (i < N ? 1 : 0))] - h) + Math.abs(H[Math.min(H.length - 1, k + (j < N ? N + 1 : 0))] - h);
    t1.lerp(cc[3], smooth(1.3, 2.6, sl) * smooth(3, 14, h)); t1.lerp(cc[4], smooth(1.2, 0.15, h)); if (h < 0) t1.lerp(new T.Color("#5b6a4c"), 0.6);
    const vd = Math.hypot(x, z); t1.lerp(cc[2], smooth(13, 9, vd) * 0.8);
    col.set([t1.r, t1.g, t1.b], k * 3);
    const raj = Math.exp(-((x + 62) ** 2 + (z - 104) ** 2) / 3000);
    fld[k * 2] = smooth(27, 31, farm) * smooth(37, 41, vd) * smooth(3.2, 5.5, ROAD[k]) * smooth(17, 21, RIV[k]) * smooth(1.6, 0.7, sl) * smooth(168, 140, vd) * (1 - raj) * smooth(9.5, 7.5, h);
    fld[k * 2 + 1] = 1 - raj * 0.8;
  }
  g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setAttribute("fld", new T.BufferAttribute(fld, 2)); g.computeVertexNormals();
  // patchwork of farm plots, shared with the shader through a tiny texture
  const FW = 15, FD = 10, cells = new Uint8Array(64 * 64 * 4), kinds = [["#d8b04a", 1], ["#e8cf35", 2], ["#69a03a", 3], ["#8a6240", 0], ["#8fbf4a", 3], ["#4f8f3a", 3], ["#c79c4c", 1]].map(k => [new T.Color(k[0]).convertLinearToSRGB(), k[1]]), cellKind = new Uint8Array(4096);
  for (let i = 0; i < 4096; i++) { const k = kinds[(R() * 7) | 0], c = k[0], v = 0.92 + R() * 0.16; cells.set([c.r * 255 * v, c.g * 255 * v, c.b * 255 * v, R() * 255], i * 4); cellKind[i] = k[1]; }
  const cellTex = new T.DataTexture(cells, 64, 64); cellTex.colorSpace = T.SRGBColorSpace; cellTex.needsUpdate = true;
  const cellOf = (x, z) => { const u = (x * 0.92 + z * 0.39) / FW + 32, v = (z * 0.92 - x * 0.39) / FD + 32, i = Math.floor(u), j = Math.floor(v); return { kind: cellKind[(j & 63) * 64 + (i & 63)], edge: Math.min(u - i, i + 1 - u, v - j, j + 1 - v) }; };
  const tm = new T.MeshLambertMaterial({ vertexColors: true });
  tm.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni, { uCells: { value: cellTex } });
    s.vertexShader = "attribute vec2 fld; varying vec2 vF; varying vec3 vW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvF=fld; vW=position;");
    s.fragmentShader = `varying vec2 vF; varying vec3 vW; uniform vec3 uTint; uniform float uSnow,uWet,uTime; uniform sampler2D uCells;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}\n` +
      s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        vec3 c=diffuseColor.rgb; float n=n2(vW.xz*1.7)*.5+n2(vW.xz*5.3)*.3+n2(vW.xz*.31)*.4;
        c*=.74+n*.42; c*=mix(vec3(1.),uTint,vF.y*.85);
        if(vF.x>.02){ vec2 r=vec2(vW.x*.92+vW.z*.39,vW.z*.92-vW.x*.39)/vec2(${FW}.,${FD}.)+32.; vec2 ce=floor(r),fr=r-ce; vec4 k=texture2D(uCells,(mod(ce,64.)+.5)/64.);
          vec2 e=min(fr,1.-fr)*vec2(${FW}.,${FD}.); float bund=smoothstep(.55,.95,min(e.x,e.y)+n*.2-.1); float ax=k.a>.5?r.x*${FW}.:r.y*${FD}.; float fw=fwidth(ax); float row=mix(sin(ax*6.2832/.9)*.5+.5,.5,clamp(fw*1.4,0.,1.));
          vec3 f=k.rgb*(.72+row*.42)*(.84+n*.26)*mix(vec3(1.),uTint,.3); c=mix(c,mix(c*.95,f,bund),smoothstep(.45,.75,vF.x+n*.1-.05)); }
        float sn=smoothstep(19.,34.,vW.y+n*7.-(uSnow*9.))*step(.02,uSnow); c=mix(c,vec3(.93,.96,1.),sn*clamp(uSnow+.35,0.,1.));
        c*=1.-uWet*.22; diffuseColor.rgb=c;`);
  };
  const land = new T.Mesh(g, tm); land.receiveShadow = true; scene.add(land);

  // ---- water: depth-tinted, with ripples, sun glitter and foam at the shore
  const hd = new Uint8Array((N + 1) ** 2 * 4); for (let k = 0; k < H.length; k++) { hd[k * 4] = clamp((H[k] + 2.5) / 3) * 255; hd[k * 4 + 3] = 255; }
  const ht = new T.DataTexture(hd, N + 1, N + 1); ht.magFilter = ht.minFilter = T.LinearFilter; ht.needsUpdate = true;
  const wu = { ...uni, uH: { value: ht }, uSky: { value: new T.Color() }, uZen: { value: new T.Color() }, uSun: { value: new T.Vector3() }, uSunC: { value: new T.Color() }, uLit: { value: 1 }, uFog: { value: new T.Color() }, uFd: { value: 0.004 } };
  const water = new T.Mesh(new T.PlaneGeometry(SIZE, SIZE).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: wu, transparent: true, vertexShader: "varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
    fragmentShader: `varying vec3 w;uniform float uTime,uLit,uFd,uWet;uniform sampler2D uH;uniform vec3 uSky,uZen,uSun,uSunC,uFog;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    float wv(vec2 p){return n2(p*.9+uTime*vec2(.25,.6))*.6+n2(p*2.3-uTime*vec2(.5,.3))*.3+n2(p*6.+uTime)*.12;}
    void main(){ float d=.0-(texture2D(uH,(w.xz+${SIZE / 2}.)/${SIZE}.*${N}./${N + 1}.+.5/${N + 1}.).r*3.-2.5); if(d<.01)discard; vec3 V=normalize(cameraPosition-w); float a=wv(w.xz),e=.12; vec3 n=normalize(vec3((a-wv(w.xz+vec2(e,0)))*1.6,1.,(a-wv(w.xz+vec2(0,e)))*1.6));
      float F=.04+.96*pow(1.-max(dot(n,V),0.),4.); vec3 c=mix(vec3(.16,.5,.46),vec3(.02,.2,.27),smoothstep(0.,2.1,d))*uLit; c=mix(c,mix(uSky,uZen,clamp(reflect(-V,n).y,0.,1.)),F*.8);
      c+=uSunC*pow(max(dot(reflect(-V,n),uSun),0.),160.)*1.6; float fo=smoothstep(.34,.05,d+a*.22-.12); c=mix(c,vec3(.95)*uLit,fo*.55);
      float dist=length(cameraPosition-w); c=mix(c,uFog,1.-exp(-dist*dist*uFd*uFd)); gl_FragColor=vec4(c,mix(.72,.95,smoothstep(0.,.9,d)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  scene.add(water);

  // ---- sky dome with drawn clouds, stars and a sun
  const su = { ...uni, uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uSun: wu.uSun, uSunC: wu.uSunC, uNight: { value: 0 }, uCloud: { value: 0.5 } };
  const dome = new T.Mesh(new T.SphereGeometry(520, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: su, vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 d;uniform vec3 uTop,uHor,uSun,uSunC;uniform float uNight,uCloud,uTime;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uHor,uTop,pow(y,.52));float sd=max(dot(v,uSun),0.);c+=uSunC*(pow(sd,7.)*.16+pow(sd,60.)*.3);c+=uSunC*smoothstep(.9988,.9993,sd)*mix(1.5,.9,uNight);
      if(uNight>.01&&v.y>0.){vec2 g=vec2(atan(v.z,v.x)*70.,asin(v.y)*90.);vec2 i=floor(g);float s=h2(i);c+=uNight*step(.972,s)*smoothstep(.32,.0,length(fract(g)-.5))*(.6+.4*sin(uTime*2.+s*90.))*vec3(.9,.95,1.);}
      if(v.y>.02){vec2 p=v.xz/(v.y+.16)*1.15+uTime*vec2(.006,.002);float a=fb(p),b=fb(p+uSun.xz*.14);float k=smoothstep(.72-uCloud*.34,.95-uCloud*.22,a+.12);vec3 cl=mix(uHor*1.02+.06,uSunC*.5+uHor*.65,clamp((a-b)*4.+.55,0.,1.));c=mix(c,cl,k*smoothstep(.02,.2,v.y)*mix(.95,.4,uNight));}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome); W.dome = dome;

  const sun = new T.DirectionalLight(0xffffff, 3), hemi = new T.HemisphereLight(0xffffff, 0x888888, 1.4);
  sun.castShadow = Q.shadow > 0; sun.shadow.mapSize.setScalar(Q.shadow || 512); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 260 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; sun.shadow.radius = 3;
  // fill: a soft light from the camera, so faces never go black
  const fill = new T.DirectionalLight(0xfff2de, 0.7); scene.add(sun, sun.target, hemi, fill, fill.target); W.sun = sun; scene.fog = new T.FogExp2(0xffffff, 0.004);

  // ---- roads and bridges
  const rp = [], rc = [], ri = [], A = new T.Color("#c39a6b"), Bc = new T.Color("#96704a"), br = new Build();
  for (const q of roads) q.p.forEach((v, j) => {
    const a = q.p[Math.max(0, j - 1)], b = q.p[Math.min(q.p.length - 1, j + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l, base = rp.length / 3;
    const w = 1.95 + noise(v.x * 0.3, v.z * 0.3) * 0.4;
    for (let k = 0; k < 7; k++) { const o = (k / 6 - 0.5) * 2 * w; rp.push(v.x + nx * o, Math.max(v.y + 0.045, heightAt(v.x + nx * o, v.z + nz * o) + (k % 6 ? 0.07 : -0.05)), v.z + nz * o); const c = k === 1 || k === 5 ? Bc : k === 3 ? new T.Color("#a9a158") : A; rc.push(c.r, c.g, c.b); if (j && k) ri.push(base + k, base + k - 1, base + k - 8, base + k, base + k - 8, base + k - 7); }
    if (heightAt(v.x, v.z) < v.y - 0.7) { const ry = Math.atan2(b.x - a.x, b.z - a.z); for (let k = 0; k < 3; k++) br.box(4.9, 0.14, 0.5, k % 2 ? "#9a6b3f" : "#7f5430", [v.x + (b.x - a.x) / l * (k - 1) * 0.54, v.y + 0.05, v.z + (b.z - a.z) / l * (k - 1) * 0.54], [0, ry, 0]); for (const s of [-1, 1]) { const x = v.x + nx * 2.35 * s, z = v.z + nz * 2.35 * s; br.box(0.14, 1.1, 0.14, "#c8371e", [x, v.y + 0.55, z]).box(0.1, 0.1, 1.75, "#ffc21a", [x, v.y + 1.05, z], [0, ry, 0]); if (j % 3 === 0) br.cyl(0.2, 0.24, 4.4, "#8a7f70", [x, v.y - 2.2, z]); } }
  });
  const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.Float32BufferAttribute(rp, 3)); rg.setAttribute("color", new T.Float32BufferAttribute(rc, 3)); rg.setIndex(ri); rg.computeVertexNormals();
  const road = new T.Mesh(rg, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 })); road.receiveShadow = true; scene.add(road, br.mesh());

  // ---- helpers to place things
  const put = (o, x, z, ry = 0, s, y) => { o.position.set(x, y ?? groundAt(x, z), z); o.rotation.y = ry; if (s) o.scale.multiplyScalar(s); scene.add(o); return o; };
  const block = (x, z, r) => W.solid.push([x, z, r]);
  const pick = (o, dy, r, kind, id) => { W.picks.push({ o, dy, r, kind, id }); return o; };
  const lampTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,225,150,1)"); gr.addColorStop(0.25, "rgba(255,170,70,.55)"); gr.addColorStop(1, "rgba(255,130,30,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const lampMat = new T.SpriteMaterial({ map: lampTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
  const lamp = (x, y, z, s, parent = scene) => { const l = new T.Sprite(lampMat); l.position.set(x, y, z); l.scale.setScalar(s); parent.add(l); W.lamps.push(l); };
  const beast = (kind, x, z, area = 3) => { const a = put(P.animal(kind), x, z, R() * 6); a.userData.home = [x, z, area]; a.userData.t = R() * 9; a.userData.goal = null; pick(a, kind === "camel" ? 1.7 : 0.8, kind === "hen" ? 0.5 : 1.2, "find", kind); W.ticks.push(roam(a)); return a; };
  const roam = a => (t, dt) => { const u = a.userData; u.head.rotation.x = Math.sin(t * 0.7 + u.t) * 0.22 + (u.goal ? 0 : 0.25); u.t += 0; if (!u.goal && Math.sin(t * 0.21 + u.t * 3) > 0.93) { const an = R() * 6.28, r = R() * u.home[2]; u.goal = [u.home[0] + Math.cos(an) * r, u.home[1] + Math.sin(an) * r]; } if (u.goal) { const dx = u.goal[0] - a.position.x, dz = u.goal[1] - a.position.z, d = Math.hypot(dx, dz); if (d < 0.15) u.goal = null; else { const w = Math.atan2(dx, dz); let e = w - a.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); a.rotation.y += clamp(e, -dt * 2, dt * 2); if (Math.abs(e) < 0.6) { a.position.x += dx / d * dt * 0.55; a.position.z += dz / d * dt * 0.55; } a.position.y = groundAt(a.position.x, a.position.z) + Math.abs(Math.sin(t * 5)) * 0.03; } } };
  W.soft = lampTex; W.beast = beast; W.put = put; W.pick = pick; W.block = block;

  // ---- village
  const plaza = new T.Mesh(new T.CircleGeometry(8.6, 48).rotateX(-PI / 2), new T.MeshLambertMaterial({ color: "#c79b6c" })); plaza.position.y = VIL_H + 0.09; plaza.receiveShadow = true; scene.add(plaza);
  const ring = new T.Mesh(new T.RingGeometry(8.2, 8.7, 48).rotateX(-PI / 2), new T.MeshLambertMaterial({ color: "#f3e6cc" })); ring.position.y = VIL_H + 0.11; scene.add(ring);
  pick(put(P.prop("banyan"), 0, 0), 4.5, 3.6, "find", "banyan"); block(0, 0, 3);
  const H2 = (k, x, z, i) => { const o = put(P.house(k, i), x, z, Math.atan2(-x, -z)); block(x, z, 3.6); return o; };
  H2("pucca", -13, -20, 0); H2("kachcha", -22, -5.5, 1); H2("pucca", -26, -13, 2); H2("hut", -6.5, -27, 0); H2("kachcha", 26, 16, 0); H2("pucca", 19, 22, 4); H2("hut", -29, 14, 1); H2("pucca", -23, 24, 3); H2("kachcha", 28, 7.5, 2);
  W.school = pick(put(P.house("school"), -4, 27, PI), 2, 4.5, "learn"); block(-4, 27, 5.4);
  pick(put(P.prop("tower"), -19.5, -26, 0), 7, 4, "find", "tower"); block(-19.5, -26, 2.3);
  const stalls = [[-13, 7.5], [-15.4, 11.4], [-13.5, 15.4]]; stalls.forEach(([x, z], i) => { pick(put(P.prop("stall", i), x, z, PI / 2 + 0.15 - i * 0.2), 1.6, 2, "bazaar"); block(x, z, 1.7); lamp(x + 0.7, VIL_H + 2.3, z, 2.2); });
  put(P.prop("chai"), 12, 11.5, -PI / 2 - 0.7); block(12, 11.5, 1.6); lamp(11.4, VIL_H + 2.2, 10.9, 2.4);
  put(P.prop("well"), 9.6, -5.6); block(9.6, -5.6, 1.3); put(P.prop("charpai"), 5.4, 5.6, 0.6); put(P.prop("charpai"), -5.8, 4.6, -0.8);
  pick(put(P.prop("pump"), -9.5, -8), 0.8, 1, "find", "handpump"); block(-9.5, -8, 1); put(P.prop("cart"), 17, 3.5, 2.2); block(17, 3.5, 1.6);
  for (const [x, z] of [[-24, 5], [22.5, -4]]) { put(P.prop("hay"), x, z); block(x, z, 1.4); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.2, x = Math.cos(a) * 8.9, z = Math.sin(a) * 8.9; const b = put(new Build().cyl(0.04, 0.06, 3, "#0d3b2e", [0, 1.5, 0]).ball(0.17, "#fff1c4", [0, 3.05, 0]).mesh(), x, z); lamp(x, b.position.y + 3.05, z, 3.4); }
  W.tractor = pick(put(P.tractor("#d6262b"), 5.6, -8.8, 1.9), 1, 1.5, "drive");
  const bd = W.board = pick(put(P.prop("board"), 9.4, 18.6, PI + 0.42), 5, 2.6, "ad"); block(9.4, 18.6, 1);
  { const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d"), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; W.paintBoard = img => { x.fillStyle = "#0d3b2e"; x.fillRect(0, 0, 1024, 512); x.fillStyle = "#ffc21a"; x.fillRect(0, 418, 1024, 94); if (img) { x.fillStyle = "#fff"; x.beginPath(); x.arc(190, 210, 142, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(190, 210, 132, 0, 7); x.clip(); x.drawImage(img, 58, 78, 264, 264); x.restore(); } x.fillStyle = "#fff"; x.font = "800 96px 'Baloo 2',sans-serif"; x.fillText("Takoyama", 370, 200); x.font = "600 54px 'Baloo 2',sans-serif"; x.fillText("Plant Science", 374, 270); x.fillStyle = "#ffc21a"; x.fillText("Kisan ke saath", 374, 345); x.fillStyle = "#0d3b2e"; x.font = "700 46px 'Baloo 2',sans-serif"; x.fillText("Prayojit · Sponsored", 40, 482); tx.needsUpdate = true; }; W.paintBoard(); const pl = new T.Mesh(new T.PlaneGeometry(6.1, 3.05), new T.MeshLambertMaterial({ map: tx })); pl.position.set(0, 5, 0.09); const back = pl.clone(); back.position.z = -0.09; back.rotation.y = PI; bd.add(pl, back); }
  beast("cow", -7.5, -12, 2.5); beast("goat", 13.5, 17, 2.5); beast("goat", -18, 18, 2); for (let i = 0; i < 5; i++) beast("hen", 6.5 + R() * 5, 13.5 + R() * 4, 2.4);

  // ---- farms
  const crops = {}; const cm = windy(0.12), cropMesh = k => (crops[k] ||= P.cropGeo(k)), appleG = P.treeGeo("apple"), treeMat = windy(0.012, { tint: true, double: false }), palmMat = windy(0.012, { tint: true }), fruitMat = windy(0.012, { double: false });
  W.cropMat = cm; W.cropMesh = cropMesh;
  FARMS.forEach((f, fi) => {
    const o = new T.Group(); o.position.set(f.x, f.h, f.z); o.rotation.y = f.ry; scene.add(o);
    const wpos = (x, z) => new T.Vector3(x, 0, z).applyAxisAngle(new T.Vector3(0, 1, 0), f.ry).add(new T.Vector3(f.x, f.h, f.z));
    const F = W.farms[f.id] = { f, o, wpos, parts: {}, grow: { beej: 0, paani: 0, ped: 0, gyaan: 0, fest: 0 }, want: {} };
    const L = (m, x, z, ry = 0, r = 0) => { m.position.set(x, m.position.y, z); m.rotation.y = ry; o.add(m); if (r) { const w = wpos(x, z); block(w.x, w.z, r); } return m; };
    const plot = (x0, x1, z0, z1, c) => { const b = new Build(), n = Math.round((x1 - x0) / 0.95); for (let i = 0; i < n; i++) b.cyl(0.18, 0.46, z1 - z0, c, [x0 + (i + 0.5) * (x1 - x0) / n, 0.02, (z0 + z1) / 2], [PI / 2, 0, 0], 5, { flat: true }); b.box(x1 - x0 + 0.9, 0.12, z1 - z0 + 0.9, c, [(x0 + x1) / 2, 0, (z0 + z1) / 2]); const m = b.mesh(solid, false); o.add(m); return m; };
    const rows = (k, x0, x1, z0, z1, sp, sc = 1) => { const l = []; for (let x = x0 + sp / 2; x < x1; x += sp) for (let z = z0 + sp / 2; z < z1; z += sp * 0.62) if (Math.hypot(x, z) < 23.5) l.push({ x: x + (R() - 0.5) * 0.12, y: 0.14, z: z + (R() - 0.5) * 0.2, r: R() * 6, s: sc * (0.85 + R() * 0.3) }); const m = scatter(cropMesh(k), cm, l, Q.shadow > 1024); o.add(m); return m; };
    if (f.crop === "apple") { const l = []; for (let x = 6; x < 21; x += 3.6) for (let z = -15; z < 11; z += 3.8) if (Math.hypot(x, z) < 22.5) { l.push({ x, y: 0, z, r: R() * 6, s: 0.95 + R() * 0.25 }); const w = wpos(x, z); block(w.x, w.z, 0.5); } o.add(scatter(appleG, fruitMat, l, true)); }
    else if (f.crop === "paddy") { const wt = new T.Mesh(new T.PlaneGeometry(17, 26).rotateX(-PI / 2), new T.MeshPhongMaterial({ color: "#4f7f78", shininess: 120, specular: 0xffffff, transparent: true, opacity: 0.9 })); wt.position.set(12.5, 0.1, -2.5); wt.receiveShadow = true; o.add(wt); const b = new Build(); for (const z of [-15.5, -7, 2, 10.5]) b.box(17.6, 0.35, 0.55, "#6b8f3a", [12.5, 0.1, z]); for (const x of [4, 12.5, 21]) b.box(0.55, 0.35, 26.5, "#6b8f3a", [x, 0.1, -2.5]); o.add(b.mesh()); rows("paddy", 4.6, 20.6, -15, 10, 0.85); }
    else { plot(4.4, 20, -15, 10, f.soil); rows(f.crop, 4.4, 20, -15, 10, f.crop === "bajra" ? 1.05 : f.crop === "tomato" ? 1.25 : 0.88); }
    plot(-19, -3, -21, -10.5, f.soil);
    const H1 = { haryana: "pucca", punjab: "pucca", himachal: "hill", kerala: "kachcha", maharashtra: "kachcha", rajasthan: "hut" }[f.id];
    L(P.house(H1, [0, 4, 0, 4, 1, 0][fi]), -11, -3.5, 0.18, 3.7); if (f.id === "rajasthan") { L(P.house("hut", 1), -16.2, 0.8, 0.5, 2.4); }
    L(P.prop("charpai"), -5.6, 3, 0.4); const pm = L(P.prop("pump"), -2.6, -4.6, 0.4, 1); pick(pm, 0.7, 1, "find", "handpump");
    if (f.id !== "kerala") pick(L(P.prop("hay"), -18, 4.5, 0, 1.4), 1.4, 1.5, "find", "hay");
    lamp(-11, 2.5, -0.6, 3, o); lamp(-4.4, 1.9, 5, 2, o);
    // the farmer
    const who = P.person({ ...f.look, skin: ["#b57a4e", "#c48a5c", "#d6a078", "#8a5433", "#a5683f", "#a86f48"][fi] }); who.g.position.set(-2.7, 0, 7.6); who.g.rotation.y = 0.35; who.g.scale.setScalar(1.12); o.add(who.g); F.who = who; F.whoPos = wpos(-2.7, 7.6); block(F.whoPos.x, F.whoPos.z, 0.55); pick(who.g, 1.05, 1.15, "farmer", f.id);
    const kid = P.person({ g: fi % 2 ? "m" : "f", kid: 1, top: ["#ffc21a", "#1fa2d6", "#e0195f"][fi % 3], low: ["#0d3b2e", "#5b3420"][fi % 2], head: "hair", hc: "#000", skin: "#a86a42" }); kid.g.position.set(-4.5, 0, 9.4); kid.g.rotation.y = 0.5; o.add(kid.g); F.kid = kid;
    // things that arrive when the caravan helps
    const G = n => { const p = new T.Group(); p.visible = false; o.add(p); F.parts[n] = p; return p; };
    const grab = (n, fn) => { const p = G(n), items = []; fn(m => { items.push(m); return m; }); items.forEach(m => p.add(m)); };
    grab("beej", a => { const m = rows(["mustard", "wheat", "cabbage", "paddy", "onion", "tomato"][fi], -19, -3, -21, -10.5, 0.95); o.remove(m); a(m); const b = new Build(); for (let i = 0; i < 5; i++) b.rbox(0.62, 0.34, 0.95, "#efe3c4", [-7.2 + (i % 3) * 0.7, 0.18 + (i > 2 ? 0.3 : 0), 1.2], [0, i * 0.2, 0], 0.13); a(b.mesh()); });
    grab("paani", a => { const s = P.prop("solar"); s.position.set(-0.6, 0, -8); s.rotation.y = -0.3; a(s); const b = new Build(); for (let x = 5; x < 20; x += 1.9) { b.cyl(0.045, 0.045, 24, "#1c1c1c", [x, 0.3, -2.5], [PI / 2, 0, 0], 5); for (let z = -13; z < 10; z += 2.4) b.ball(0.07, "#6cc9ea", [x, 0.26, z], 1, 6); } b.cyl(0.07, 0.07, 16, "#2d7fc0", [12, 0.32, -14.8], [0, 0, PI / 2], 6); a(b.mesh()); });
    grab("ped", a => { const l = [], tk = { kerala: "palm", himachal: "deodar", rajasthan: "khejri" }[f.id] || "round"; for (let i = 0; i < 22; i++) { const an = PI * 0.36 + i / 21 * PI * 1.28; const x = Math.sin(an) * 25, z = Math.cos(an) * 25; l.push({ x, y: heightAt(...(w => [w.x, w.z])(wpos(x, z))) - f.h - 0.1, z, r: i, s: tk === "palm" || tk === "deodar" ? 0.6 : 0.85 }); } a(scatter(P.treeGeo(tk), tk === "palm" ? palmMat : treeMat, l, true)); });
    grab("gyaan", a => { const s = P.prop("pathshala"); s.position.set(-13.5, 0, 12.5); s.rotation.y = PI / 2 + 0.6; a(s); });
    grab("fest", a => { const t = P.prop("toran"); t.position.set(0, 0, 21.5); a(t); for (let i = 0; i < 6; i++) { const fl = P.flag(["#e0195f", "#ffc21a", "#1fa2d6", "#ff7a1a", "#4caf3a", "#fff"][i], 3); fl.position.set((i % 2 ? 1 : -1) * 2.9, 0, 9 + (i >> 1) * 4); a(fl); W.flags.push(fl); } const b = new Build(); for (let s = 0; s < 4; s++) for (let i = 0; i <= 20; i++) { const u = i / 20; b.ico(0.09, ["#ffc21a", "#ff7a1a", "#e0195f"][i % 3], [lerp(-11 + s * 0.2, 2.9, u), lerp(3, 2.9, u) - Math.sin(u * PI) * 0.9, lerp(-0.5, 9 + s * 2.6, u)], 1, 0); } a(b.mesh()); });
    if (f.id === "punjab") { const t = P.tractor("#1f6fd0"); t.position.set(2, 0, 4); t.rotation.y = -2.4; o.add(t); pick(t, 1, 1.5, "find", "tractor"); const w = wpos(2, 4); block(w.x, w.z, 1.5); const b = P.prop("bees"); b.position.set(1.8, 0, -9.5); o.add(b); pick(b, 0.6, 1.2, "find", "bees"); }
    const an = { haryana: ["buffalo", "buffalo", "cow"], punjab: ["cow", "buffalo"], himachal: ["goat", "goat", "goat"], kerala: ["duck", "duck", "duck", "duck", "duck"], maharashtra: ["cow", "goat", "hen", "hen"], rajasthan: ["camel", "goat", "goat", "peacock"] }[f.id];
    an.forEach((k, i) => { const w = k === "duck" ? wpos(7 + R() * 11, -12 + R() * 18) : wpos(-16 + (i % 3) * 3.4, 8.2 + (i > 2 ? 3 : 0) + R() * 2); beast(k, w.x, w.z, k === "duck" ? 3 : 2); });
    F.set = (n, on, pop) => { F.want[n] = on ? 1 : 0; if (!pop) F.grow[n] = F.want[n]; };
    F.tick = dt => { for (const n in F.parts) { const w = F.want[n] || 0; if (F.grow[n] !== w) F.grow[n] = Math.min(w, F.grow[n] + dt / 1.6); const u = F.grow[n], p = F.parts[n]; p.visible = u > 0; const s = u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 9); p.scale.y = Math.max(0.001, s); } };
  });
  beast("peacock", 11, 5.5, 2.5);

  // ---- planting the countryside
  const free = (x, z, rd = 4, fd = 27) => { if (samp(ROAD, x, z) < rd || samp(RIV, x, z) < 15 || heightAt(x, z) < 0.6 || Math.hypot(x, z) < 35) return false; return FARMS.every(f => (f.x - x) ** 2 + (f.z - z) ** 2 > fd * fd); };
  const lists = {}, near2 = (x, z) => FARMS.reduce((a, f) => { const d = Math.hypot(f.x - x, f.z - z); return d < a[1] ? [f.id, d] : a; }, ["", 1e9]);
  let n = 0; for (let i = 0; i < 5200 && n < Q.trees; i++) {
    const x = (R() - 0.5) * 370, z = (R() - 0.5) * 370, r = Math.hypot(x, z), h = heightAt(x, z); if (r > 192 || h > 34 || !free(x, z)) continue;
    const c = cellOf(x, z), [id, d] = near2(x, z), hills = h > 9.5; if (!hills && r < 145 && id !== "rajasthan" && c.edge > 0.09 && R() > 0.03) continue; if (id === "rajasthan" && R() > 0.45) continue;
    if (hills && noise(x * 0.05, z * 0.05) < 0.42) continue;
    const k = hills ? (z < 40 ? "deodar" : "round") : id === "kerala" && d < 90 ? (R() < 0.75 ? "palm" : "neem") : id === "rajasthan" ? (R() < 0.6 ? "khejri" : "cactus") : id === "punjab" && R() < 0.55 ? "poplar" : R() < 0.45 ? "neem" : "round";
    (lists[k] ||= []).push({ x, y: h - 0.12, z, r: R() * 6.28, s: 0.75 + R() * 0.6, c: ["#ffffff", "#e9f5d8", "#fff3d0", "#dfeee0"][(R() * 4) | 0] }); n++; if (r < 140) block(x, z, 0.5);
  }
  [[-31, -1], [31, -3], [8, 33], [-14, 33], [30, 24], [-9, -36], [33, 12], [-36, 8]].forEach(([x, z], i) => { (lists[i % 2 ? "neem" : "round"] ||= []).push({ x, y: groundAt(x, z), z, r: i, s: 1.1 }); block(x, z, 0.6); });
  for (let a = 0; a < 26; a++) { const q = RIVER[25 + a * 2]; if (!q) break; const s = a % 2 ? 1 : -1, x = q.x + s * 17, z = q.z + 3; if (free(x, z, 4, 24)) (lists[q.z > 10 ? "palm" : "neem"] ||= []).push({ x, y: heightAt(x, z), z, r: a, s: 0.8 + R() * 0.4 }); }
  for (const k in lists) scene.add(spread(P.treeGeo(k), k === "palm" ? palmMat : treeMat, lists[k], true));

  const grass = [], flowers = [], tufts = { 1: [], 2: [], 3: [] }, FC = ["#ffffff", "#ffd23a", "#ff6fa0", "#c9a4ff"];
  for (let i = 0; i < Q.grass * 6 && grass.length < Q.grass; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 135, x = Math.cos(a) * r, z = Math.sin(a) * r; if (samp(ROAD, x, z) < 2.6 || heightAt(x, z) < 0.45 || r < 10) continue; const [id, d] = near2(x, z); if (d < 24.5 || (id === "rajasthan" && R() < 0.8)) continue; if (Math.abs(x - FIELD.x) < 9.5 && Math.abs(z - FIELD.z) < 7.5) continue; const c = cellOf(x, z); if (r > 41 && c.edge > 0.07 && samp(ROAD, x, z) > 5 && heightAt(x, z) < 8) continue; const p = { x, y: heightAt(x, z) - 0.03, z, r: R() * 6, s: 0.6 + R() * 0.9 }; grass.push(p); if (R() < 0.07) flowers.push({ ...p, s: 0.9 + R() * 0.7, c: FC[(R() * 4) | 0] }); }
  for (let i = 0; i < Q.grass * 5; i++) { const q = roads[(R() * roads.length) | 0], v = q.p[(R() * q.p.length) | 0], a = R() * 6.28, r = 5 + R() * 17, x = v.x + Math.cos(a) * r, z = v.z + Math.sin(a) * r; if (!free(x, z, 5.6, 30.5) || Math.hypot(x, z) < 42 || heightAt(x, z) > 8) continue; const [id, d] = near2(x, z); if (id === "rajasthan" && d < 75) continue; const c = cellOf(x, z); if (c.edge > 0.1 && c.kind && tufts[c.kind].length < Q.grass * 0.26) tufts[c.kind].push({ x, y: heightAt(x, z), z, r: R() * 6, s: 0.8 + R() * 0.35 }); }
  scene.add(spread(cropMesh("grass"), windy(0.16, { tint: true }), grass), spread(cropMesh("flower"), windy(0.16), flowers), spread(cropMesh("wheat"), cm, tufts[1]), spread(cropMesh("mustard"), cm, tufts[2]), spread(cropMesh("paddy"), cm, tufts[3]));
  const rocks = [], bush = []; for (let i = 0; i < 900; i++) { const x = (R() - 0.5) * 330, z = (R() - 0.5) * 330, h = heightAt(x, z); if (samp(ROAD, x, z) < 4 || Math.hypot(x, z) < 34 || !FARMS.every(f => Math.hypot(f.x - x, f.z - z) > 26)) continue; const rv = samp(RIV, x, z); if (((h > 9 && h < 17) || (rv < 19 && rv > 9)) && R() < 0.6) rocks.push({ x, y: h - 0.1, z, r: R() * 6, s: 0.4 + R() * 1.5 }); else if (h > 0.6 && (cellOf(x, z).edge < 0.08 || h > 9) && rv > 13) bush.push({ x, y: h, z, r: R() * 6, s: 0.6 + R() * 0.7 }); }
  scene.add(spread(P.prop("rock").geometry, solid, rocks, true), spread(P.prop("bush").geometry, treeMat, bush, true));
  for (const [i, s] of [[62, 0.4], [70, 2]]) { const q = RIVER[i], b = P.prop("boat"); b.position.set(q.x, 0.1, q.z); b.rotation.y = s; scene.add(b); W.ticks.push(t => { b.position.y = 0.12 + Math.sin(t * 1.2 + i) * 0.06; b.rotation.z = Math.sin(t + i) * 0.04; }); }

  // ---- birds, kites, rain, fireflies
  const birds = new T.Group(), bm = new T.MeshBasicMaterial({ color: "#2a2f38", side: T.DoubleSide }); for (let i = 0; i < 14; i++) { const b = new T.Group(); for (const s of [-1, 1]) { const w = new T.Mesh(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.16, s * 0.75, 0, -0.1], 3)), bm); b.add(w); } b.position.set((i % 5) * 1.6 - 3 + R(), R() * 1.5, -Math.abs((i % 5) - 2) * 1.5 - (i / 5 | 0) * 2.4); birds.add(b); } scene.add(birds);
  W.ticks.push(t => { const a = t * 0.045; birds.position.set(Math.cos(a) * 75, 30 + Math.sin(t * 0.2) * 4, Math.sin(a) * 75); birds.rotation.y = -a; birds.children.forEach((b, i) => { const f = Math.sin(t * 7 + i) * 0.55; b.children[0].rotation.z = -f; b.children[1].rotation.z = f; }); });
  for (let i = 0; i < 4; i++) { const k = P.prop("kite", i); k.scale.setScalar(1.7); scene.add(k); W.ticks.push(t => { k.visible = W.season === "basant" || W.season === "sardi"; k.position.set(-8 + i * 11 + Math.sin(t * 0.5 + i * 2) * 4, 19 + i * 2 + Math.sin(t * 0.9 + i) * 2, -6 + i * 5 + Math.cos(t * 0.4 + i) * 3); k.rotation.set(0.3, Math.sin(t * 0.3 + i), Math.sin(t * 1.3 + i) * 0.4); }); }
  const rn = 1500, rgp = new Float32Array(rn * 6); for (let i = 0; i < rn; i++) { const x = (R() - 0.5) * 60, y = R() * 26, z = (R() - 0.5) * 60; rgp.set([x, y, z, x + 0.05, y - 0.75, z], i * 6); } const rgeo = new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(rgp, 3)); const rain = new T.LineSegments(rgeo, new T.LineBasicMaterial({ color: "#cfe4f2", transparent: true, opacity: 0.5 })); rain.frustumCulled = false; const rain2 = rain.clone(); scene.add(rain, rain2);
  const ff = new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(Array.from({ length: 160 }, () => { const a = R() * 6.28, r = 12 + R() * 90, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, groundAt(x, z) + 0.5 + R() * 1.8, z]; }).flat(), 3)), new T.PointsMaterial({ map: lampTex, size: 0.5, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); scene.add(ff);

  // ---- time
  const S = { tint: new T.Color(1, 1, 1), snow: 1, cloud: 0.4, fog: 1.4, rain: 0, wind: 1 }, L = Array.from({ length: 9 }, () => new T.Color());
  W.night = 0; const lit = new T.Vector3();
  W.update = (t, dt, focus, cam, snap) => {
    uni.uTime.value = t; const s = SEASONS[W.season], k = snap ? 1 : 1 - Math.exp(-dt * 1.4);
    S.tint.lerp(new T.Color(...s.tint), k); for (const n of ["snow", "cloud", "fog", "wind"]) S[n] += (s[n] - S[n]) * k; S.rain += ((s.rain || 0) - S.rain) * k;
    uni.uTint.value.copy(S.tint); uni.uSnow.value = S.snow; uni.uWind.value = S.wind; uni.uWet.value = S.rain; su.uCloud.value = S.cloud;
    const h = ((W.hour % 24) + 24) % 24; let i = 0; while (KEY[i + 1][0] <= h && i < KEY.length - 2) i++; const A = KEY[i], B = KEY[i + 1], u = (h - A[0]) / (B[0] - A[0]), C = (n, j) => L[j].copy(A[n]).lerp(B[n], u), V = n => lerp(A[n], B[n], u);
    const day = h > 5.4 && h < 19, a = day ? (h - 5.6) / 13 * PI : (((h + 24 - 19) % 24) / 10.6) * PI, dir = wu.uSun.value.set(Math.cos(a) * 0.95, Math.max(0.09, Math.sin(a)) * (day ? 0.95 : 0.8), 0.48 - Math.sin(a) * 0.1).normalize(), dim = 1 - S.rain * 0.55;
    W.night = 1 - smooth(5, 6.4, h) + smooth(18.3, 19.8, h);
    sun.color.copy(C(1, 0)); sun.intensity = V(2) * dim; hemi.color.copy(C(3, 1)); hemi.groundColor.copy(C(4, 2)); hemi.intensity = V(5) * (1 - S.rain * 0.1);
    const grey = new T.Color("#8fa0a8").multiplyScalar(1 - W.night * 0.8); su.uTop.value.copy(C(6, 3)).lerp(grey, S.rain * 0.7); su.uHor.value.copy(C(7, 4)).lerp(grey, S.rain * 0.6); scene.fog.color.copy(C(8, 5)).lerp(grey, S.rain * 0.5); const mist = 1 + (W.season === "sardi" ? smooth(9.5, 6.5, h) * smooth(4, 6, h) * 0.9 : 0); scene.fog.density = 0.0021 * S.fog * mist; wu.uFog.value.copy(scene.fog.color); wu.uFd.value = scene.fog.density;
    wu.uSunC.value.copy(L[0]).multiplyScalar(day ? dim : 0.35); wu.uSky.value.copy(su.uHor.value); wu.uZen.value.copy(su.uTop.value); wu.uLit.value = lerp(1, 0.22, W.night) * dim; su.uNight.value = W.night * (1 - S.rain);
    sun.target.position.copy(focus); lit.copy(dir); lit.y = Math.max(0.3, lit.y); sun.position.copy(focus).addScaledVector(lit.normalize(), 130); dome.position.copy(cam); fill.position.copy(cam); fill.position.y += 4; fill.target.position.copy(focus); fill.intensity = lerp(0.75, 0.3, W.night);
    glow.emissiveIntensity = W.night * 1.3; lampMat.opacity = W.night * (0.85 + Math.sin(t * 9) * 0.03); ff.material.opacity = W.night * (0.5 + Math.sin(t * 2) * 0.3); ff.visible = lampMat.visible = W.night > 0.02;
    rain.visible = rain2.visible = S.rain > 0.1; if (rain.visible) { const y = -((t * 22) % 26); rain.position.set(cam.x, cam.y - 8 + y, cam.z); rain2.position.set(cam.x, cam.y - 8 + y + 26, cam.z); rain.material.opacity = 0.5 * S.rain; }
    for (const f of W.ticks) f(t, dt); for (const f of W.flags) if (f.parent.visible) f.userData.tick(t); for (const id in W.farms) W.farms[id].tick(dt);
  };
  /** Top view of the real height field, for the 2D map. */
  W.drawMap = cv => { const x = cv.getContext("2d"), s = cv.width, im = x.createImageData(s, s), half = 158; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const wx = (i / s * 2 - 1) * half, wz = (j / s * 2 - 1) * half, k = Math.round((wz + SIZE / 2) / CELL) * (N + 1) + Math.round((wx + SIZE / 2) / CELL), h = heightAt(wx, wz), sh = clamp(1 + (heightAt(wx - 1.5, wz - 1.5) - h) * -0.22, 0.6, 1.3); t1.setRGB(col[k * 3], col[k * 3 + 1], col[k * 3 + 2]); if (fld[k * 2] > 0.5) { const u = Math.floor((wx * 0.92 + wz * 0.39) / FW + 32) & 63, v = Math.floor((wz * 0.92 - wx * 0.39) / FD + 32) & 63, q = (v * 64 + u) * 4; t1.setRGB(cells[q] / 255, cells[q + 1] / 255, cells[q + 2] / 255); } else t1.convertLinearToSRGB(); if (h < 0) t1.set("#2f93a6").convertLinearToSRGB(); if (samp(ROAD, wx, wz) < 1.9) t1.setRGB(0.93, 0.8, 0.6); im.data.set([t1.r * 255 * sh, t1.g * 255 * sh, t1.b * 255 * sh, 255], (j * s + i) * 4); } x.putImageData(im, 0, 0); return p => [(p.x / half + 1) / 2, (p.z / half + 1) / 2]; };
  W.blocked = (x, z, r = 0.4) => { if (Math.hypot(x, z) > 165 || (groundAt(x, z) < 0.25)) return true; for (const s of W.solid) if ((s[0] - x) ** 2 + (s[1] - z) ** 2 < (s[2] + r) ** 2) return true; return false; };
  return W;
}
