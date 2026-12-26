// Saved progress, the small economy and the rules. Everything stays in this browser: no account, no server, no money.
import { CROPS, ITEMS, FIXED, HOMES, FENCES, LANDS, CLOTHES, GARAGE, TASKS, TIERS, GOODS, BUYERS, BOTS, BOTFARM, WALLS } from "./data.js";
import { DESH } from "../../js/desh.js";
import { rng } from "../../js/util.js";
const KEY = "khetra.v1", pick = (r, a) => a[Math.floor(r() * a.length)];
let old = {}; try { old = JSON.parse(localStorage.getItem("mittiverse.v1")) || {}; } catch {}
export const KID = !!old.kid;
const plot = (x, z, c, e = 0) => ({ k: "plot", x, z, r: 0, c, s: 0, e, b: 1, w: 0 });
const starter = () => [{ k: "home", x: -9, z: -9, r: 0 }, { k: "garage", x: -4, z: -9, r: 0 }, ...[0, 1, 2].flatMap(r => [0, 1, 2].map(c => plot(1 + c * 2, -4 + r * 2, r === 0 ? "carrot" : null))), { k: "neem", x: -9, z: 1, r: 0 }, { k: "tulsi", x: -7, z: -4, r: 0 }, { k: "flowers", x: -9, z: -4, r: 0 }, { k: "flowers", x: -5, z: -4, r: 0 }, { k: "hen", x: -6, z: 2, r: 0, t: 0 }, { k: "charpai", x: -8, z: 5, r: 0 }, { k: "bush", x: 8, z: 8, r: 0 }, { k: "poplar", x: 8, z: -9, r: 0 }, { k: "poplar", x: 6, z: -9, r: 0 }, { k: "bush", x: -9, z: 8, r: 0 }, ...[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4].map(z => ({ k: "path", x: -1, z, r: 0 })), ...[-2, -3, -4, -5].map(x => ({ k: "path", x, z: -5, r: 0 })), { k: "flowers", x: -3, z: 8, r: 0 }, { k: "flowers", x: 1, z: 8, r: 0 }, { k: "flowers", x: -3, z: 5, r: 0 }, { k: "flowers", x: 1, z: 5, r: 0 }, { k: "rangoli", x: -4, z: -4, r: 0 }, { k: "neem", x: 4, z: 6, r: 0 }, { k: "bush", x: 8, z: 3, r: 0 }, { k: "bush", x: 3, z: -9, r: 0 }].map((o, i) => ({ i: i + 1, ...o }));
export const TRACTOR = { paint: "laal", finish: "chamak", art: "none", rim: "haldi", tyre: "aam", roof: "khula", lite: "aam", dhuan: "saada", flag: "none", engine: 0, trolley: 0 };
const fresh = () => ({ v: 1, on: false, id: "KH-" + Array.from({ length: 6 }, () => "23456789ABCDEFGHJKMNPQRSTUVWXYZ"[Math.random() * 31 | 0]).join(""), name: "", g: "m", st: "hr", lang: old.lang | 0, sound: false, coins: 150, tok: 20, xp: 0, lvl: 1, size: 0, fence: "wood", home: "hut", wall: 0, wear: "saada", tractor: { ...TRACTOR }, own: { fence: ["wood"], home: ["hut"], wear: ["saada"], ...Object.fromEntries(GARAGE.map(([k]) => [k, [TRACTOR[k]]])) }, items: starter(), nid: 100, inv: {}, bag: {}, orders: [], trip: null, st8: {}, day: null, week: null, pts: 0, life: 0, log: [], quiz: [], liked: {}, guide: 0, tokday: 0, q: "auto" });
export let S = fresh();
const obj = o => o && typeof o === "object" && !Array.isArray(o);
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.v === 1 && Array.isArray(o.items) && ["home", "garage"].every(k => o.items.some(i => i.k === k))) { const f = S; S = { ...f, ...o, tractor: { ...f.tractor, ...o.tractor }, own: { ...f.own, ...o.own } }; S.items = S.items.filter(i => obj(i) && (FIXED[i.k] || ITEMS[i.k])); } } catch {}
let tm; const write = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
export const save = () => { clearTimeout(tm); tm = setTimeout(write, 250); }; addEventListener("pagehide", () => { clearTimeout(tm); if (S.on) write(); });
export const wipe = () => { clearTimeout(tm); const l = S.lang; Object.assign(S, fresh(), { lang: l }); write(); };
export const L = a => (Array.isArray(a) ? a[S.lang] ?? a[0] : a), t = (...a) => a[S.lang], num = n => Math.round(n).toLocaleString("en-IN");

export const need = l => Math.round(25 * l ** 1.5);
export const tier = p => TIERS.reduce((n, q, i) => (p >= q[0] ? i : n), 0);
export function log(n, why) { S.log.unshift([Date.now(), n, why]); S.log.length = Math.min(S.log.length, 40); }
export function earn(n, why) { n = Math.round(n); S.coins += n; if (why) log(n, why); save(); }
export const priceOf = (o, st) => o.t ? { t: o.t } : { c: o.st?.includes(st) ? Math.round(o.c / 2) : o.c };
export const canPay = p => p.t ? S.tok >= p.t : S.coins >= (p.c || 0);
export function pay(p, why) { if (!canPay(p)) return false; if (p.t) S.tok -= p.t; else if (p.c) { S.coins -= p.c; log(-p.c, why); } save(); return true; }

// orders for the mandi
export function order() {
  const r = Math.random, un = Object.keys(CROPS).filter(k => CROPS[k].lvl <= S.lvl); if (S.items.some(i => ITEMS[i.k]?.make === "anda")) un.unshift("anda"); if (S.items.some(i => ITEMS[i.k]?.make === "doodh")) un.unshift("doodh");
  const n = Math.min(un.length, 1 + (r() * Math.min(3, 1 + S.lvl / 3) | 0)), got = {}; while (Object.keys(got).length < n) got[r() < 0.6 ? un[un.length - 1 - (r() * Math.min(4, un.length) | 0)] : pick(r, un)] = 2 + (r() * (2 + S.lvl * 0.7) | 0);
  const v = Object.entries(got).reduce((a, [k, q]) => a + GOODS[k].pay * q, 0), x = Object.entries(got).reduce((a, [k, q]) => a + GOODS[k].xp * q, 0); return { b: r() * BUYERS.length | 0, got, pay: Math.round(v * 1.55 + 6), xp: Math.round(x * 0.8 + 3) };
}
export const hasAll = o => Object.entries(o.got).every(([k, n]) => (S.inv[k] || 0) >= n);

// calendar: daily work changes at local midnight, the league restarts on Monday
export const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
export const weekNo = () => Math.floor((today() + 3) / 7), weekPart = () => { const d = new Date(); return ((today() + 3) % 7 + (d.getHours() * 60 + d.getMinutes()) / 1440) / 7; };
export function calendar() {
  while (S.orders.length < 3) S.orders.push(order());
  if (S.day?.d !== today()) { const r = rng(today() * 7 + 1), a = [...TASKS]; S.day = { d: today(), ids: Array.from({ length: 4 }, () => a.splice(r() * a.length | 0, 1)[0].id), n: {}, got: [], quiz: 0 }; }
  if (S.week !== weekNo()) { S.week = weekNo(); S.pts = 0; } save();
}
export function count(k, n = 1) { S.st8[k] = (S.st8[k] || 0) + n; if (S.day) S.day.n[k] = (S.day.n[k] || 0) + n; save(); }
export function points(n) { S.pts += n; S.life += n; }

// where things may stand
export const dim = i => { const d = FIXED[i.k] || ITEMS[i.k]; return i.r % 2 ? [d.h, d.w] : [d.w, d.h]; };
export function gridOf(items, skip) { const m = new Map(); for (const i of items) { if (i === skip) continue; const [w, h] = dim(i); for (let x = 0; x < w; x++) for (let z = 0; z < h; z++) m.set((i.x + x) * 100 + i.z + z, i); } return m; }
export function fits(i, items, size) { const [w, h] = dim(i), H = LANDS[size].s / 2, m = gridOf(items, i); for (let x = 0; x < w; x++) for (let z = 0; z < h; z++) { const X = i.x + x, Z = i.z + z; if (X < -H || Z < -H || X >= H || Z >= H || m.has(X * 100 + Z)) return false; } return true; }
export function findSpot(i, items, size, cx = 0, cz = 0) { for (let r = 0; r < 34; r++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { if (Math.max(Math.abs(x), Math.abs(z)) !== r) continue; i.x = cx + x; i.z = cz + z; if (fits(i, items, size)) return true; } return false; }

// computer-run farms. They are made from a number, the same for everyone in a week, and always shown as "Computer".
const SID = Object.keys(DESH);
export const bots = () => Array.from({ length: 99 }, (_, j) => {
  const r = rng(j * 977 + 5), full = 30 + j ** 1.22 * 11 * (0.85 + r() * 0.3), w = rng(j * 31 + weekNo()), st = r() < 0.3 ? S.st : pick(r, SID), g = r() < 0.5 ? "f" : "m";
  return { j, bot: true, name: pick(r, BOTS), farm: pick(r, BOTFARM), st, g, pts: Math.round(full * (0.8 + w() * 0.4) * Math.min(1, weekPart() * 1.04)), lvl: 1 + (j / 9 | 0) };
});
export function botFarm(b) {
  const r = rng(b.j * 77 + 3), size = Math.min(3, b.lvl / 3 | 0), H = LANDS[size].s / 2, items = [], land = (o, st) => o.st?.includes(st);
  const homes = Object.keys(HOMES).filter(k => HOMES[k].lvl <= b.lvl + 1), own = homes.filter(k => land(HOMES[k], b.st)), wear = Object.keys(CLOTHES).find(k => land(CLOTHES[k], b.st)) || "saada";
  const put = (k, x) => { const i = { i: items.length + 1, k, r: 0, x: 0, z: 0, ...x }; if (x?.x !== undefined ? fits(i, items, size) : findSpot(i, items, size, Math.round((r() - 0.5) * 2 * (H - 2)), Math.round((r() - 0.5) * 2 * (H - 2)))) items.push(i); };
  put("home", { x: -H + 1, z: -H + 1 }); put("garage", { x: -H + 6, z: -H + 1 }); const un = Object.keys(CROPS).filter(k => CROPS[k].lvl <= b.lvl), n = Math.min(6, 3 + (b.lvl / 3 | 0));
  for (let a = 0; a < n; a++) { const c = pick(r, un); for (let q = 0; q < 3 + (b.lvl > 6); q++) put("plot", { x: H - 9 + q * 2 - (b.lvl > 6 ? 1 : 0), z: -H + 3 + a * 2, c, b: 0.5 + r() * 0.5, s: 0, e: r() < 0.5 ? 0 : Date.now() + 9e6, w: 1 }); }
  const un2 = Object.keys(ITEMS).filter(k => ITEMS[k].lvl <= b.lvl + 1 && !ITEMS[k].t && !ITEMS[k].flat); for (let a = 0; a < 9 + b.lvl * 3; a++) put(pick(r, un2));
  const part = m => pick(r, Object.keys(m).filter(k => !m[k].t)); return { size, fence: pick(r, Object.keys(FENCES).filter(k => FENCES[k].lvl <= b.lvl + 1)), home: own.at(-1) || homes.at(-1), wall: r() * WALLS.length | 0, wear, g: b.g, st: b.st, tractor: Object.fromEntries(GARAGE.map(([k, m]) => [k, Array.isArray(m) ? 0 : part(m)])), items };
}

// a friend's farm travels inside the link itself. Everything read back is checked against the lists above.
const KINDS = ["home", "garage", "plot", ...Object.keys(ITEMS)], CK = Object.keys(CROPS);
export function shareCode() { const o = { n: S.name.slice(0, 18), g: S.g, s: S.st, l: S.lvl, h: S.home, a: S.wall, f: S.fence, z: S.size, w: S.wear, t: GARAGE.map(([k]) => S.tractor[k]), i: S.items.map(i => [KINDS.indexOf(i.k), i.x, i.z, i.r, i.c ? CK.indexOf(i.c) : -1]) }; return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
export function readCode(c) {
  try {
    if (c.length > 12000) return null; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/-/g, "+").replace(/_/g, "/")), q => q.charCodeAt(0)))), own = (m, k, d) => (Object.hasOwn(m, k) ? k : d), int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : a);
    const F = { size: int(o.z, 0, 3), fence: own(FENCES, o.f, "wood"), home: own(HOMES, o.h, "hut"), wall: int(o.a, 0, WALLS.length - 1), wear: own(CLOTHES, o.w, "saada"), g: o.g === "f" ? "f" : "m", st: own(DESH, o.s, "hr"), tractor: Object.fromEntries(GARAGE.map(([k, m], j) => [k, Array.isArray(m) ? int(o.t?.[j], 0, m.length - 1) : own(m, o.t?.[j], TRACTOR[k])])), items: [] };
    for (const q of (Array.isArray(o.i) ? o.i : []).slice(0, 400)) { const k = KINDS[q?.[0]]; if (!k) continue; const i = { i: F.items.length + 1, k, x: int(q[1], -16, 16), z: int(q[2], -16, 16), r: int(q[3], 0, 3) }; if (k === "plot") Object.assign(i, { c: CK[q[4]] || null, b: 1, s: 0, e: 0, w: 1 }); if (FIXED[k] && k !== "plot" && F.items.some(a => a.k === k)) continue; if (fits(i, F.items, F.size)) F.items.push(i); }
    return F.items.some(i => i.k === "home") && F.items.some(i => i.k === "garage") ? { name: String(o.n || "").slice(0, 18), lvl: int(o.l, 1, 99), st: F.st, g: F.g, F } : null;
  } catch { return null; }
}
