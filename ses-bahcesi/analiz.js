/* Sesi olduğu gibi izler: yükseklik, güç, titreşim, tutuş. Yargılamaz, puan vermez.
   Kısık ve pes sesler de sayılır; perde bir an kaybolursa iz kopmaz, son yerinden sürer. */
(function (kok) {
  const KARE = 0.01;
  const sik = (v, a, b) => Math.max(a, Math.min(b, v));
  const yumusak = (v, a, b) => { const t = sik((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const dB = v => 20 * Math.log10(v + 1e-7);

  class Analiz {
    constructor() {
      this.iz = []; this.onceki = null; this.sapma = 0; this.bosluk = 99; this.t = 0;
      // oda gürültüsü: son 8 saniyenin en sessiz anları
      this.taban = 0.0004; this.tavan = 0.004; this.yum = 0; this.enAz = 1; this.azlar = []; this.say = 0;
      this.guc = 0; this.kapi = 0.0003; this.perdeli = false;
      this.ist = new Float32Array(120); this.istTop = 0;
      this.tutus = null; this.no = 0; this.ust = 1200; this.alt = -1200;
      this.ozet = { sure: 0, sesli: 0, enUzun: 0, pes: Infinity, tiz: -Infinity };
    }
    /* f (Hz), c (perde berraklığı), r (güç) → sahnenin ihtiyacı olan her şey */
    kare(f, c, r) {
      this.t += KARE; this.ozet.sure = this.t;
      const o = { t: this.t, sesli: false, sent: 0, guc: 0, vib: 0, olay: [] };
      this.yum += (r - this.yum) * 0.2;
      if (this.say > 10) this.enAz = Math.min(this.enAz, this.yum);
      if (++this.say % 50 === 0) { this.azlar.push(this.enAz); this.enAz = 1; if (this.azlar.length > 16) this.azlar.shift(); this.taban = Math.min(...this.azlar); }
      this.tavan = Math.max(this.yum, this.tavan * 0.9996, 0.003);
      // hiç susmadan söylerken taban sesin kendisi sanılmasın diye tavanın küçük bir payıyla sınırlı
      const gur = Math.min(this.taban, this.tavan * 0.03);
      this.kapi = Math.max(0.0002, gur * 1.6);

      const perdeli = f > 0 && r > this.kapi && c > (this.perdeli ? 0.55 : 0.70);
      const duyulur = r > Math.max(0.0005, gur * 3.2); // fısıltı, nefesli ses, ünsüz
      let sent = perdeli ? 1200 * Math.log2(f / 55) : this.onceki;
      if (perdeli && this.onceki !== null && this.bosluk < 12 && Math.abs(sent - this.onceki) > 700) {
        if (++this.sapma < 5) sent = this.onceki; else { this.sapma = 0; this.iz.length = 0; }
      } else this.sapma = 0;
      this.perdeli = perdeli;
      if (perdeli) { if (this.bosluk > 25) this.iz.length = 0; this.bosluk = 0; this.onceki = sent; } else this.bosluk++;

      // kulağın duyduğu gibi, desibel ölçeğinde: kısık ses de görünür
      const a = dB(Math.max(gur * 1.3, this.tavan * 0.012)), b = dB(this.tavan);
      const g = sik((dB(r) - a) / Math.max(12, b - a), 0, 1);
      this.guc += (g - this.guc) * (g > this.guc ? 0.45 : 0.18);
      o.guc = this.guc;

      const ac = this.onceki !== null && (perdeli || (duyulur && this.bosluk < 60) || this.bosluk < 12);
      if (ac) {
        o.sesli = true; o.sent = sent; this.ozet.sesli += KARE;
        this.iz.push(sent); if (this.iz.length > 90) this.iz.shift();
        const m = this.olc(); o.vib = perdeli ? m.vib : 0; this.tutusIzle(o, m);
      } else if (this.tutus) this.tutusBitir(o);
      return o;
    }
    olc() {
      const a = this.iz, n = a.length; if (n < 12) return { vib: 0, orta: a[n - 1], egim: 999 };
      const w = Math.min(n, 62, this.tutus ? Math.max(24, this.tutus.sure * 100 + 4) : 24), b = Math.floor(n - w), on = this.on || (this.on = new Float64Array(91));
      on[0] = 0; for (let i = 0; i < n; i++) on[i + 1] = on[i] + a[i];
      const yol = i => { const p = Math.max(0, i - 9), s = Math.min(n - 1, i + 9); return (on[s + 1] - on[p]) / (s + 1 - p); };
      let orta = yol(n - 6), egim = Math.abs(orta - yol(Math.max(4, n - 24))) / (Math.max(4, Math.min(18, n - 10)) * KARE);
      const d = []; let e = 0; for (let i = Math.max(b, 6); i < n - 5; i++) { const v = a[i] - yol(i); d.push(v); e += v * v; }
      const gen = Math.sqrt(e / Math.max(1, d.length)); let vib = 0;
      if (d.length > 34 && gen > 9 && gen < 170) {
        let en = 0;
        for (let L = 13; L <= 25; L++) { let s = 0, p = 0, q = 0; for (let i = 0; i + L < d.length; i++) { s += d[i] * d[i + L]; p += d[i] * d[i]; q += d[i + L] * d[i + L]; } en = Math.max(en, s / Math.sqrt(p * q + 1e-9)); }
        vib = yumusak(en, 0.45, 0.8) * yumusak(gen, 9, 16);
      }
      if (gen > 22 && n > 44) { // geniş vibratoda salınım eğim gibi görünür: iki kez ortala
        const iki = s => { let t = 0; for (let i = s - 14; i <= s; i++) t += yol(i); return t / 15; };
        const y1 = iki(n - 10), e2 = Math.abs(y1 - iki(n - 20)) / (10 * KARE); if (e2 < egim) { egim = e2; orta = y1; }
      }
      return { vib, orta, egim };
    }
    tutusIzle(o, m) {
      const T = this.tutus;
      if (T) {
        if (Math.abs(m.orta - T.sent) > 110) this.tutusBitir(o);
        else {
          T.sent += (m.orta - T.sent) * 0.04; T.sure += KARE; T.vib = Math.max(T.vib * 0.997, m.vib); T.guc += (o.guc - T.guc) * 0.04;
          this.istEkle(T.sent);
          if (T.sure > 0.35) { this.ozet.pes = Math.min(this.ozet.pes, T.sent); this.ozet.tiz = Math.max(this.ozet.tiz, T.sent); this.ozet.enUzun = Math.max(this.ozet.enUzun, T.sure); }
        }
      }
      if (!this.tutus && this.iz.length > 11 && m.egim < 480) {
        this.tutus = { no: ++this.no, sent: m.orta, sure: 0.12, vib: m.vib, guc: o.guc };
        o.olay.push({ tur: 'tut', n: this.tutus }); this.koroSec(m.orta);
      }
      o.tutus = this.tutus;
    }
    tutusBitir(o) { o.olay.push({ tur: 'birak', n: this.tutus }); this.tutus = null; }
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
