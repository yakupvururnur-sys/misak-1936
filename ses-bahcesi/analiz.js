/* Söyleyişi dinler: nota tutuşu, vibrato, pürüz, nefes, güç değişimi → "akış" (0..1).
   Piyano perdelerine hiç bakmaz; ara sesli makamlar da güzel sayılır. */
(function (kok) {
  const KARE = 0.01;
  const sik = (v, a, b) => Math.max(a, Math.min(b, v));
  const yumusak = (v, a, b) => { const t = sik((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  class Analiz {
    constructor() {
      this.iz = [];            // sesli karelerin sent değerleri (kesintisiz)
      this.onceki = null; this.sapma = 0; this.bosluk = 99; this.sesli = false;
      this.taban = 0.002; this.tavan = 0.02;
      this.akis = 0; this.kademe = 0; this.kalite = 0;
      this.cumle = 0; this.sessiz = 0;
      this.dB = []; this.ist = new Float32Array(120); this.istTop = 0;
      this.tutus = null; this.no = 0;
      this.ust = 1200; this.alt = -1200;
      this.kalibre = []; this.esik = 0.5;
      this.t = 0;
      this.ozet = { sure: 0, sesli: 0, enUzun: 0, koro: 0, vibrato: 0, temiz: 0, enIyi: 0 };
    }
    /* kare: f (Hz), c (berraklık), r (güç). Döner: sahnenin ihtiyacı olan her şey. */
    kare(f, c, r) {
      this.t += KARE; this.ozet.sure = this.t;
      const o = { t: this.t, sesli: false, sent: 0, guc: 0, vib: 0, kalite: 0, olay: [] };
      // ortam gürültüsü ve sesin tavanı
      this.taban += (r - this.taban) * (r < this.taban ? 0.08 : 0.0006);
      this.tavan = Math.max(r, this.tavan * 0.9998, 0.012);
      const kapi = Math.max(0.0025, Math.min(this.taban * 2.6, this.tavan * 0.35), this.tavan * 0.035);
      let ac = f > 0 && r > kapi && c > (this.sesli ? 0.7 : 0.84);
      let sent = ac ? 1200 * Math.log2(f / 55) : 0;
      if (ac && this.onceki !== null && this.bosluk < 6 && Math.abs(sent - this.onceki) > 700) {
        if (++this.sapma < 4) sent = this.onceki; else { this.sapma = 0; this.iz.length = 0; }
      } else this.sapma = 0;

      if (ac) {
        if (this.bosluk > 8) this.iz.length = 0;
        this.bosluk = 0; this.sesli = true; this.onceki = sent;
        this.iz.push(sent); if (this.iz.length > 90) this.iz.shift();
        this.cumle += KARE; this.sessiz = 0; this.ozet.sesli += KARE;
      } else {
        this.bosluk++;
        if (this.bosluk > 4) this.sesli = false;
        this.sessiz += KARE;
        if (this.sessiz > 0.35) this.cumle = 0;
      }
      o.guc = sik(Math.pow(r / this.tavan, 0.6), 0, 1);

      if (ac) {
        o.sesli = true; o.sent = sent;
        const m = this.olc(c);
        o.vib = m.vib; o.duz = m.duz;
        // güç değişimi: hep aynı düzeyde söylemek biraz daha az kazandırır
        this.dB.push(20 * Math.log10(r + 1e-6)); if (this.dB.length > 800) this.dB.shift();
        const renk = yumusak(this.yay(), 1.5, 4.5);
        const nefes = yumusak(this.cumle, 0.3, 3.5);
        const q = m.ham * (0.74 + 0.16 * nefes + 0.10 * renk);
        // yargı yalnız tutulan notada; geçişler nötr sayılır ama hep geçişse (konuşma) akış söner
        const tut = this.tutus ? yumusak(this.tutus.sure, 0.14, 0.5) : 0;
        this.kalite += (q - this.kalite) * 0.06 * tut;
        if (tut > 0.5 && this.kalibre.length < 900) {
          this.kalibre.push(q);
          if (this.kalibre.length % 100 === 0 && this.kalibre.length >= 300) {
            const s = [...this.kalibre].sort((a, b) => a - b);
            this.esik = sik(0.5 * 0.5 + 0.5 * (s[s.length >> 1] - 0.06), 0.4, 0.58);
          }
        }
        const fark = this.kalite - this.esik;
        this.akis += KARE * (tut * (fark > 0 ? fark * 0.22 : fark * 0.2) - (1 - tut) * 0.008);
        this.tutusIzle(o, m, sent);
      } else {
        o.vib = 0;
        if (this.bosluk > 9) this.tutusBitir(o);
        if (this.sessiz > 3) this.akis -= KARE * 0.03; // nefes payı geniş
        if (this.sessiz > 0.5) this.kalite *= 0.995;
      }
      this.akis = sik(this.akis, 0, 1);
      o.kalite = this.kalite; o.akis = this.akis;
      const E = [0.14, 0.40, 0.72], k = this.kademe;
      if (k < 3 && this.akis > E[k]) { this.kademe++; o.olay.push({ tur: 'kademe', k: this.kademe, yon: 1 }); }
      else if (k > 0 && this.akis < E[k - 1] - 0.10) { this.kademe--; o.olay.push({ tur: 'kademe', k: this.kademe, yon: -1 }); }
      o.kademe = this.kademe;
      o.koro = yumusak(this.akis, 0.62, 0.80);
      if (o.koro > 0.5 && ac) this.ozet.koro += KARE;
      this.ozet.enIyi = Math.max(this.ozet.enIyi, this.akis);
      return o;
    }
    yay() {
      const a = this.dB, n = a.length; if (n < 100) return 0;
      let s = 0, k = 0, z = 0;
      for (let i = 0; i < n; i += 4) { s += a[i]; k += a[i] * a[i]; z++; }
      return Math.sqrt(Math.max(0, k / z - (s / z) ** 2));
    }
    olc(c) {
      const a = this.iz, n = a.length, bos = { ham: 0.3, vib: 0, duz: 0, orta: a[n - 1] };
      if (n < 14) return bos;
      // kayan ortalamalar: 5'lik pürüzü, 18'lik vibratoyu ayırır
      const w = Math.min(n, 62, this.tutus ? Math.max(24, this.tutus.sure * 100 + 4) : 24), b = Math.floor(n - w), on = this.on || (this.on = new Float64Array(91));
      on[0] = 0; for (let i = 0; i < n; i++) on[i + 1] = on[i] + a[i];
      const ort = (i, y) => { const p = Math.max(0, i - y), s = Math.min(n - 1, i + y); return (on[s + 1] - on[p]) / (s + 1 - p); };
      let pur = 0, pn = 0;
      // kübik ara değerden sapma: geniş vibrato burada görünmez, yalnız pürüz görünür
      for (let i = Math.max(2, n - 32); i < n - 2; i++) { const d = a[i] - (4 * (a[i - 1] + a[i + 1]) - a[i - 2] - a[i + 2]) / 6; pur += Math.min(d * d, 900); pn++; }
      pur = Math.sqrt(pur / pn);
      const yol = i => ort(i, 9);
      let orta = yol(n - 6);
      let egim = Math.abs(yol(n - 6) - yol(Math.max(4, n - 24))) / (Math.min(18, n - 10) * KARE); // sent/sn
      // vibrato: ortalamadan arındırılmış izin öz benzeşimi
      const d = []; for (let i = Math.max(b, 6); i < n - 5; i++) d.push(a[i] - yol(i));
      let e = 0; for (const v of d) e += v * v;
      const gen = Math.sqrt(e / Math.max(1, d.length));
      let vib = 0;
      if (d.length > 34 && gen > 9 && gen < 170) {
        let en = 0;
        for (let L = 13; L <= 25; L++) {
          let s = 0, p = 0, q = 0;
          for (let i = 0; i + L < d.length; i++) { s += d[i] * d[i + L]; p += d[i] * d[i]; q += d[i + L] * d[i + L]; }
          en = Math.max(en, s / Math.sqrt(p * q + 1e-9));
        }
        vib = yumusak(en, 0.45, 0.8) * yumusak(gen, 9, 16);
      }
      // geniş vibratoda tek ortalama yetmez, salınım eğim gibi görünür: iki kez ortala
      if (gen > 22 && n > 44) {
        const iki = (s, y) => { let t = 0; for (let i = s - y; i <= s; i++) t += yol(i); return t / (y + 1); };
        const y1 = iki(n - 10, 14), y0 = iki(n - 20, 14);
        const e2 = Math.abs(y1 - y0) / (10 * KARE);
        if (e2 < egim) { egim = e2; orta = y1; }
      }
      const durgun = Math.exp(-((egim / 420) ** 2));
      const temiz = Math.exp(-((pur / (10 + gen * vib * 0.12)) ** 2));
      // düzensiz dalgalanma; vibrato mu titreme mi henüz belli değilse hüküm verme
      const titrek = yumusak(gen, 11, 34) * (1 - vib) * yumusak(d.length, 30, 42);
      const net = Math.max(yumusak(c, 0.72, 0.95), vib * 0.9);
      const ham = (0.45 + 0.55 * durgun) * temiz * (1 - 0.75 * titrek) * (0.55 + 0.45 * net) * (1 + 0.12 * vib);
      return { ham: sik(ham, 0, 1), vib, duz: durgun * temiz * (1 - titrek), orta, egim, pur, gen };
    }
    tutusIzle(o, m, sent) {
      const orta = m.orta, T = this.tutus;
      if (T) {
        if (Math.abs(orta - T.sent) > 85) this.tutusBitir(o);
        else {
          T.sent += (orta - T.sent) * 0.03; T.sure += KARE;
          T.vib = Math.max(T.vib * 0.997, m.vib); T.kal += (m.ham - T.kal) * 0.03;
          T.guc += (o.guc - T.guc) * 0.03;
          this.istEkle(T.sent);
          if (m.vib > 0.5) this.ozet.vibrato += KARE;
        }
      }
      if (!this.tutus && this.iz.length > 16 && m.egim < 260) {
        this.tutus = { no: ++this.no, sent: orta, sure: 0.15, vib: m.vib, kal: m.ham, guc: o.guc, t: this.t };
        o.olay.push({ tur: 'tut', n: this.tutus });
        this.koroSec(orta);
      }
      o.tutus = this.tutus;
    }
    tutusBitir(o) {
      const T = this.tutus; if (!T) return;
      this.tutus = null;
      this.ozet.enUzun = Math.max(this.ozet.enUzun, T.sure);
      if (T.sure > 0.4 && T.kal > 0.6) this.ozet.temiz++;
      o.olay.push({ tur: 'birak', n: T });
    }
    istEkle(s) {
      const b = Math.round(s / 10), h = this.ist;
      for (let i = -2; i <= 2; i++) h[((b + i) % 120 + 120) % 120] += (3 - Math.abs(i)) / 9;
      if ((this.istTop += 1) > 3000) { for (let i = 0; i < 120; i++) h[i] *= 0.6; this.istTop *= 0.6; }
    }
    /* Koro yalnızca söyleyenin zaten kullandığı seslerden seçer: yabancı nota basmaz. */
    ara(s, a, b) {
      let en = 0, y = 0;
      for (let i = a; i <= b; i += 10) { const w = this.ist[((Math.round((s + i) / 10)) % 120 + 120) % 120]; if (w > en) { en = w; y = i; } }
      return en / Math.max(150, this.istTop) > 0.011 ? y : 0;
    }
    koroSec(s) {
      const u = this.ara(s, 280, 420);
      this.ust = u || this.ara(s, 680, 720) || 1200;
      this.alt = this.ara(s, -520, -480) || (u ? (u > 350 ? this.ara(s, -340, -280) : this.ara(s, -420, -360)) : this.ara(s, -420, -280)) || -1200;
    }
  }
  kok.Analiz = Analiz;
})(typeof window !== 'undefined' ? window : globalThis);
