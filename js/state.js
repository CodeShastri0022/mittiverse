// The player's saved progress. It lives only in this browser; nothing is sent anywhere.
import { FARMS, NEEDS, LADDER, FESTIVAL_HEARTS } from "./farms.js";
const KEY = "mittiverse.v1", now = Date.now();
const fresh = () => ({
  v: 1, lang: 0, credits: 120, hearts: 0, needs: {}, finds: [], quiz: [], chain: false, clan: "mitra", sound: false, kid: false, first: now, enquiry: null, bag: [], quality: "auto", lite: false,
  tiles: Array.from({ length: 48 }, (_, i) => { const r = i / 8 | 0; return r === 5 ? { s: 3, c: "carrot", t: now - 1e6 } : r === 4 ? { s: 3, c: "tomato", t: now - (i % 8) * 5000 } : r === 3 ? { s: 1 } : { s: 0 }; }),
});
export let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { ...S, ...o }; } catch {}
let tm; export const save = () => { clearTimeout(tm); tm = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, 200); };
export const reset = () => { const l = S.lang; for (const k in S) delete S[k]; Object.assign(S, fresh(), { lang: l }); save(); };
export const L = a => (Array.isArray(a) ? a[S.lang] : a);
export const level = h => LADDER.reduce((n, l, i) => (h >= l[0] ? i : n), 0);
export const farmHearts = id => { const d = S.needs[id] || []; return NEEDS.reduce((s, n) => s + (d.includes(n.id) ? n.hearts : 0), 0) + (d.length === NEEDS.length ? FESTIVAL_HEARTS : 0); };
export const num = n => n.toLocaleString("en-IN");
export const farm = id => FARMS.find(f => f.id === id);
