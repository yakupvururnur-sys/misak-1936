/* Ses iş parçacığı: perde bulma (YIN), koro üretimi (TD-PSOLA) ve kayıt.
   Koro, söyleyenin kendi sesinden kesilen dalga parçalarının başka aralıklarla dizilmesiyle oluşur;
   bu yüzden tınısı insana benzer. */
const TAU = Math.PI * 2;
const PENCERE = new Float32Array(2049);
for (let i = 0; i <= 2048; i++) PENCERE[i] = 0.5 - 0.5 * Math.cos(TAU * i / 2048);

class Perde {
  constructor(sr) {
    this.sr = sr;
    this.adim = sr > 60000 ? 4 : 2;
    this.fs = sr / this.adim;
    this.W = Math.round(this.fs * 0.028);
    this.enUzun = Math.ceil(this.fs / 55);
    this.enKisa = Math.floor(this.fs / 1250);
    this.N = this.W + this.enUzun + 2;
    this.halka = new Float32Array(4096);
    this.w = 0; this.sayac = 0;
    this.x = new Float32Array(this.N);
    this.d = new Float32Array(this.enUzun + 2);
    // 4. derece alçak geçiren (iki biquad)
    const k = Math.tan(Math.PI * 3200 / sr);
    this.bq = [0.5412, 1.3066].map(Q => {
      const n = 1 / (1 + k / Q + k * k);
      return { b0: k * k * n, b1: 2 * k * k * n, a1: 2 * (k * k - 1) * n, a2: (1 - k / Q + k * k) * n, z1: 0, z2: 0 };
    });
  }
  yaz(s) {
    for (const f of this.bq) {
      const y = f.b0 * s + f.z1;
      f.z1 = f.b1 * s - f.a1 * y + f.z2;
      f.z2 = f.b0 * s - f.a2 * y;
      s = y;
    }
    if (++this.sayac >= this.adim) { this.sayac = 0; this.halka[this.w++ & 4095] = s; }
  }
  bul() {
    const { N, W, enUzun, enKisa, x, d, halka } = this;
    const bas = this.w - N;
    if (bas < 0) return { f: 0, c: 0 };
    let ort = 0;
    for (let i = 0; i < N; i++) ort += (x[i] = halka[(bas + i) & 4095]);
    ort /= N;
    let e = 0;
    for (let i = 0; i < N; i++) { x[i] -= ort; e += x[i] * x[i]; }
    if (e / N < 1e-9) return { f: 0, c: 0 };
    let top = 0; d[0] = 1;
    for (let t = 1; t <= enUzun; t++) {
      let s = 0;
      // en yeni örnekler ağırlıklı olsun diye pencere sona yaslı
      const o = N - W;
      for (let i = o; i < N; i++) { const a = x[i] - x[i - t]; s += a * a; }
      top += s;
      d[t] = top > 0 ? s * t / top : 1;
    }
    let en = -1, enD = 9;
    for (let t = enKisa; t < enUzun; t++) {
      if (d[t] < 0.13) { while (t + 1 < enUzun && d[t + 1] < d[t]) t++; en = t; enD = d[t]; break; }
      if (d[t] < enD) { enD = d[t]; en = t; }
    }
    if (en < 1) return { f: 0, c: 0 };
    // ikinci doğuşkan baskınsa yarım periyot aldatır: iki katı belirgin daha temizse onu al
    if (enD > 0.03 && 2 * en + 2 < enUzun) {
      let e2 = 2 * en; for (let t = 2 * en - 2; t <= 2 * en + 2; t++) if (d[t] < d[e2]) e2 = t;
      if (d[e2] < enD * 0.45) { en = e2; enD = d[e2]; }
    }
    const a = d[en - 1], b = d[en], c = d[en + 1] ?? b, p = a - 2 * b + c;
    const kay = p > 1e-9 ? Math.max(-0.5, Math.min(0.5, (a - c) / (2 * p))) : 0;
    return { f: this.fs / (en + kay), c: Math.max(0, 1 - enD) };
  }
}

const SESLER = [
  // aralik: 0 aynı, 'u' üst, 'a' alt; k: gırtlak boyu (tını) farkı
  { ar: 0, ince: -9, k: 0.97, gec: 0.017, pan: -0.75, g: 0.50, ust: 0 },
  { ar: 0, ince: 8, k: 1.04, gec: 0.026, pan: 0.75, g: 0.50, ust: 0 },
  { ar: -1200, ince: 3, k: 0.92, gec: 0.012, pan: 0.05, g: 0.50, ust: 0 },
  { ar: 'u', ince: -4, k: 1.03, gec: 0.022, pan: -0.4, g: 0.62, ust: 1 },
  { ar: 'a', ince: 5, k: 0.96, gec: 0.031, pan: 0.42, g: 0.62, ust: 1 },
  { ar: 1200, ince: 6, k: 1.06, gec: 0.036, pan: 0.2, g: 0.20, ust: 1 },
];

class Koro extends AudioWorkletProcessor {
  constructor() {
    super();
    this.B = 16384; this.M = this.B - 1;
    this.x = new Float32Array(this.B);
    this.L = new Float32Array(this.B); this.R = new Float32Array(this.B);
    this.n = 0;
    this.perde = new Perde(sampleRate);
    this.hop = Math.round(sampleRate * 0.01); this.h = 0; this.guc = 0;
    this.T = 0; this.sesli = false; this.sessizKare = 0;
    this.iz = -1; this.izT = 0;
    this.hedef = 0; this.koro = 0; this.zarf = 0;
    this.ust = 1200; this.alt = -1200; this.ustH = 1200; this.altH = -1200;
    this.v = SESLER.map((s, i) => ({ ...s, s: 0, faz: i * 1.7, hiz: 0.23 + i * 0.07, gL: Math.cos((s.pan + 1) * Math.PI / 4), gR: Math.sin((s.pan + 1) * Math.PI / 4) }));
    this.kayit = false; this.par = new Int16Array(4096); this.pn = 0;
    this.acik = true; this.kapi = 0.0003;
    this.port.onmessage = e => {
      const m = e.data;
      if (m.koro !== undefined) this.hedef = m.koro;
      if (m.kapi !== undefined) this.kapi = m.kapi;
      if (m.ust !== undefined) { this.ustH = m.ust; this.altH = m.alt; }
      if (m.kayit !== undefined) { this.kayit = m.kayit; if (!m.kayit) this.kes(); }
      if (m.kapat) this.acik = false;
    };
  }
  kes() {
    const p = this.par.slice(0, this.pn); this.pn = 0;
    this.port.postMessage({ par: p, son: !this.kayit }, [p.buffer]);
  }
  tepe(m, r) { // m çevresinde en yüksek nokta
    let e = -9, y = m;
    for (let i = m - r; i <= m + r; i++) { const s = this.x[i & this.M]; if (s > e) { e = s; y = i; } }
    return y;
  }
  tane(v, a, T, g) {
    const { x, L, R, M } = this;
    const o = v.s + v.gec * sampleRate, i0 = Math.ceil(o), k = v.k, W = 2048 / (2 * T);
    const gl = g * v.gL, gr = g * v.gR;
    for (let p = i0 - o, i = i0; p < 2 * T; p++, i++) {
      const q = a + (p - T) * k, j = Math.floor(q), f = q - j;
      const s = (x[j & M] * (1 - f) + x[(j + 1) & M] * f) * PENCERE[(p * W) | 0];
      L[i & M] += s * gl; R[i & M] += s * gr;
    }
  }
  process(inputs, outputs) {
    const g = inputs[0] && inputs[0][0], out = outputs[0], n0 = this.n, U = out[0].length;
    for (let i = 0; i < U; i++) {
      const s = g ? g[i] : 0;
      this.x[this.n++ & this.M] = s;
      this.perde.yaz(s);
      this.guc += s * s;
      if (this.kayit) {
        this.par[this.pn++] = Math.max(-1, Math.min(1, s)) * 32767;
        if (this.pn === 4096) this.kes();
      }
      if (++this.h >= this.hop) {
        const r = this.perde.bul(), rms = Math.sqrt(this.guc / this.h);
        this.h = 0; this.guc = 0;
        this.port.postMessage([r.f, r.c, rms, this.n / sampleRate]);
        if (r.c > (this.sesli ? 0.55 : 0.7) && r.f > 0 && rms > this.kapi) {
          const T = sampleRate / r.f;
          // tek karelik oktav sıçramalarını yok say
          if (!this.sesli || Math.abs(Math.log2(T / this.T)) < 0.4 || ++this.sapma > 2) { this.T = T; this.sapma = 0; }
          if (!this.sesli) { this.sesli = true; this.iz = -1; }
          this.sessizKare = 0;
        } else if (++this.sessizKare > 7) this.sesli = false;
      }
    }
    this.koro += (this.hedef - this.koro) * 0.01;
    this.ust += (this.ustH - this.ust) * 0.06; this.alt += (this.altH - this.alt) * 0.06;
    this.zarf += ((this.sesli ? 1 : 0) - this.zarf) * (this.sesli ? 0.02 : 0.08);
    if (this.sesli && this.T && this.koro > 0.003) {
      const T = this.T;
      if (this.iz < 0 || this.n - this.iz > 6 * T) {
        this.iz = this.tepe(Math.floor(this.n - 2.2 * T), Math.floor(T / 2));
        for (const v of this.v) v.s = n0 + U + (v.faz % 1) * T;
      }
      while (this.iz + 2.45 * T < this.n) this.iz = this.tepe(Math.round(this.iz + T), Math.max(1, Math.floor(T * 0.12)));
      const t = this.n / sampleRate, alt = Math.min(1, this.koro * 2), ust = Math.max(0, this.koro * 2 - 1);
      for (const v of this.v) {
        const gv = v.g * this.zarf * (v.ust ? ust : alt);
        const c = (v.ar === 'u' ? this.ust : v.ar === 'a' ? this.alt : v.ar) + v.ince + 5 * Math.sin(TAU * v.hiz * t + v.faz);
        const oran = Math.pow(2, c / 1200), ad = T / oran;
        while (v.s < n0 + 2 * U) {
          if (gv > 0.001) this.tane(v, this.iz, T, gv / Math.max(1, Math.sqrt(oran)));
          v.s += ad * (1 + (Math.random() - 0.5) * 0.006);
        }
      }
    }
    for (let i = 0; i < U; i++) {
      const j = (n0 + i) & this.M;
      out[0][i] = this.L[j]; if (out[1]) out[1][i] = this.R[j];
      this.L[j] = 0; this.R[j] = 0;
    }
    return this.acik;
  }
}
registerProcessor('koro', Koro);
