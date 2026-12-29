/* Kaydı koro ve yankıyla karıştırıp MP3 yapar. Arka planda, tamamen bu cihazda çalışır. */
self.AudioWorkletProcessor = class { constructor() { this.port = { postMessage: m => this.gelen && this.gelen(m) }; } };
let Islemci; self.registerProcessor = (ad, s) => { Islemci = s; };

class Yanki { // sekiz gecikmeli geri besleme ağı
  constructor(sr) {
    this.b = [1423, 1637, 1811, 1997, 2239, 2473, 2719, 2971].map(n => new Float32Array(Math.round(n * sr / 44100)));
    this.i = new Int32Array(8); this.s = new Float32Array(8); this.o = new Float32Array(8);
    this.g = this.b.map(b => Math.pow(10, -3 * b.length / sr / 2.7));
    this.on = new Float32Array(Math.round(sr * 0.022)); this.oi = 0;
  }
  adim(l, r) {
    const { b, i, s, o, g } = this; let top = 0;
    const gl = this.on[this.oi]; this.on[this.oi] = (l + r) * 0.5; this.oi = (this.oi + 1) % this.on.length;
    for (let k = 0; k < 8; k++) { s[k] += 0.55 * (b[k][i[k]] - s[k]); o[k] = s[k] * g[k]; top += o[k]; }
    top *= 0.25;
    for (let k = 0; k < 8; k++) { b[k][i[k]] = o[k] - top + gl * 0.5 + (k & 1 ? r : l) * 0.25; if (++i[k] >= b[k].length) i[k] = 0; }
    this.L = o[0] - o[2] + o[4] - o[6]; this.R = o[1] - o[3] + o[5] - o[7];
  }
}

self.onmessage = e => {
  const { parca, n, oran, koro, v } = e.data;
  self.sampleRate = oran;
  importScripts('koro-worklet.js?v=' + v, 'analiz.js?v=' + v, 'lame.js?v=' + v);
  const k = new Islemci(), A = new self.Analiz(), Y = new Yanki(oran), U = 128;
  k.gelen = m => { if (!Array.isArray(m)) return; const o = A.kare(m[0], m[1], m[2]); k.port.onmessage({ data: { koro: o.koro, ust: A.ust, alt: A.alt } }); };
  // düzey: kısık kayıt da duyulsun, iniş çıkışlar korunsun
  const g = []; for (const p of parca) for (let i = 0; i + 1024 <= p.length; i += 1024) { let s = 0; for (let j = 0; j < 1024; j++) s += p[i + j] * p[i + j]; g.push(Math.sqrt(s / 1024) / 32768); }
  g.sort((a, b) => a - b); const kz = Math.min(30, 0.17 / Math.max(1e-4, g[Math.floor(g.length * 0.95)] || 1));
  const bol = oran > 48000 ? 2 : 1, enc = new self.lamejs.Mp3Encoder(2, oran / bol, 192), cik = [];
  const BL = new Int16Array(1152 * 8), BR = new Int16Array(1152 * 8); let bn = 0, a0 = 0, b0 = 0, yari = 0;
  const yaz = () => { const m = enc.encodeBuffer(BL.subarray(0, bn), BR.subarray(0, bn)); if (m.length) cik.push(new Uint8Array(m)); bn = 0; };
  const x = new Float32Array(U), L = new Float32Array(U), R = new Float32Array(U), uz = n + Math.round(oran * 2.5);
  let pi = 0, pj = 0, hx = 0, hy = 0, son = 0; const h = Math.exp(-2 * Math.PI * 45 / oran), kis = s => { const a = Math.abs(s); return a < 0.7 ? s : Math.sign(s) * (0.7 + 0.29 * Math.tanh((a - 0.7) / 0.29)); };
  for (let t = 0; t < uz; t += U) {
    for (let i = 0; i < U; i++) {
      let s = 0; while (pi < parca.length && pj >= parca[pi].length) { pi++; pj = 0; } if (pi < parca.length) s = parca[pi][pj++] / 32768;
      hy = h * (hy + s - hx); hx = s; x[i] = hy;
    }
    k.process([[x]], [[L, R]]);
    for (let i = 0; i < U; i++) {
      const s = x[i] * kz, l = L[i] * kz * koro, r = R[i] * kz * koro; Y.adim(s * 0.42 + l * 0.85, s * 0.42 + r * 0.85);
      const kap = Math.min(1, (uz - t) / (oran * 0.8)), ol = kis(s * 0.8 + l * 0.6 + Y.L * 0.55) * kap, or = kis(s * 0.8 + r * 0.6 + Y.R * 0.55) * kap;
      if (bol === 2 && !(yari ^= 1)) { a0 = ol; b0 = or; continue; }
      BL[bn] = (bol === 2 ? (ol + a0) / 2 : ol) * 32700; BR[bn] = (bol === 2 ? (or + b0) / 2 : or) * 32700; if (++bn === BL.length) yaz();
    }
    const y = Math.floor(t / uz * 100); if (y >= son + 5) { son = y; self.postMessage({ yuzde: y }); }
  }
  if (bn) yaz(); const m = enc.flush(); if (m.length) cik.push(new Uint8Array(m));
  self.postMessage({ mp3: new Blob(cik, { type: 'audio/mpeg' }) });
};
