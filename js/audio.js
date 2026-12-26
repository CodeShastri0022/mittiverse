// All sound is generated live: wind, birds, crickets, a slow Bhoopali melody and a dhol for celebrations.
let A, out, on = false, timer, step = 0; const SC = [0, 2, 4, 7, 9, 12, 14, 16];
function init() {
  A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = 0; out.connect(A.destination);
  const b = A.createBuffer(1, A.sampleRate * 3, A.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = l * 3; }
  const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), og = A.createGain(); s.buffer = b; s.loop = true; f.type = "lowpass"; f.frequency.value = 500; g.gain.value = 0.18; o.frequency.value = 0.11; og.gain.value = 0.09; o.connect(og).connect(g.gain); s.connect(f).connect(g).connect(out); s.start(); o.start(); init.noise = b;
}
const tone = (f, t, d, v, type = "sine", f2) => { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); };
let night = 0;
function tick() {
  const t = A.currentTime + 0.05, r = Math.random; step++;
  if (r() < 0.62) { const n = SC[(Math.abs(Math.sin(step * 0.7)) * 5 + r() * 3) | 0], f = 220 * 2 ** (n / 12); tone(f, t, 2.4, 0.07, "triangle"); tone(f * 2.01, t, 1.2, 0.025); }
  if (step % 8 === 0) { tone(110, t, 4, 0.05, "triangle"); tone(165, t + 0.03, 4, 0.03, "triangle"); }
  if (night < 0.5 && r() < 0.3) { const f = 2300 + r() * 1700; for (let i = 0; i < 2 + r() * 4; i++) tone(f, t + i * 0.11, 0.08, 0.025, "sine", f * (1.1 + r() * 0.35)); }
  if (night > 0.5) for (let i = 0; i < 5; i++) tone(4300, t + i * 0.06, 0.04, 0.012);
}
export const sound = {
  set(v) { if (v && !A) { try { init(); } catch { return; } } on = v; if (!A) return; if (v) A.resume(); out.gain.setTargetAtTime(v ? 0.8 : 0, A.currentTime, 0.4); clearInterval(timer); if (v) timer = setInterval(tick, 520); else setTimeout(() => !on && A.suspend(), 1500); },
  night(n) { night = n; },
  fx(k) {
    if (!on || !A) return; const t = A.currentTime + 0.02;
    if (k === "soil") tone(120, t, 0.14, 0.35, "sine", 60); if (k === "seed") [900, 1100, 1300].forEach((f, i) => tone(f, t + i * 0.04, 0.06, 0.06)); if (k === "water") for (let i = 0; i < 6; i++) tone(700 + Math.random() * 900, t + i * 0.045, 0.09, 0.05, "sine", 400); if (k === "coin") { tone(988, t, 0.12, 0.09, "triangle"); tone(1318, t + 0.08, 0.3, 0.09, "triangle"); } if (k === "no") tone(180, t, 0.25, 0.12, "triangle", 120); if (k === "horn") for (const [f, q] of [[392, 0], [523, 0.17], [659, 0.34], [523, 0.51], [784, 0.68]]) tone(f, t + q, 0.2, 0.09, "square"); if (k === "tap") tone(620, t, 0.06, 0.05);
    if (k === "dhol") for (let b = 0; b < 24; b++) { const q = t + b * 0.165, p = [1, 0, 2, 2, 1, 2, 0, 2][b % 8]; if (p === 1) { tone(95, q, 0.32, 0.7, "sine", 48); } if (p) { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = init.noise; f.type = "bandpass"; f.frequency.value = 1900; g.gain.setValueAtTime(p === 1 ? 0.5 : 0.9, q); g.gain.exponentialRampToValueAtTime(0.001, q + 0.09); s.connect(f).connect(g).connect(out); s.start(q); s.stop(q + 0.1); } if (b % 4 === 0) tone(440 * 2 ** (SC[(b / 4) % 6 | 0] / 12), q, 0.6, 0.12, "sawtooth"); }
  },
};
