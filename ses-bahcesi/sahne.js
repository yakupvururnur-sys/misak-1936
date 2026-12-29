/* Bahçe: ses kurdelesi, çiçekler, tepeler, ışık tozu ve sonunda çıkan resim. */
(function () {
  const { renk, kar, css, sik, bas, saz, KREM } = window.Cicek;
  const yum = (v, a, b) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const zar = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const T2 = Math.PI * 2;
  const tuvalYap = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

  const sirt = (x, TW, a, tohum) => { // döşenebilir tepe çizgisi
    const u = x / TW * T2; return a * (0.55 * Math.sin(u + tohum) + 0.3 * Math.sin(u * 2 + tohum * 2.3) + 0.15 * Math.sin(u * 5 + tohum * 5.1));
  };
  function tepe(g, w, h, y, a, tohum, ust, alt, isinti) {
    g.beginPath(); g.moveTo(0, h + 2);
    for (let x = 0; x <= w + 12; x += 6) g.lineTo(x, y + sirt(x, w, a, tohum));
    g.lineTo(w + 12, h + 2); g.closePath();
    const d = g.createLinearGradient(0, y - a, 0, h); d.addColorStop(0, ust); d.addColorStop(1, alt); g.fillStyle = d; g.fill();
    if (isinti) { g.strokeStyle = isinti; g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x <= w + 6; x += 6) g.lineTo(x, y + sirt(x, w, a, tohum)); g.stroke(); }
  }
  function selvi(g, x, y, b, r, r2) {
    g.beginPath(); g.moveTo(x, y - b);
    g.bezierCurveTo(x + b * 0.11, y - b * 0.7, x + b * 0.17, y - b * 0.22, x + b * 0.05, y - b * 0.03);
    g.lineTo(x + b * 0.02, y + 4); g.lineTo(x - b * 0.02, y + 4); g.lineTo(x - b * 0.05, y - b * 0.03);
    g.bezierCurveTo(x - b * 0.17, y - b * 0.22, x - b * 0.11, y - b * 0.7, x, y - b);
    const d = g.createLinearGradient(x - b * 0.13, 0, x + b * 0.13, 0); d.addColorStop(0, r); d.addColorStop(1, r2); g.fillStyle = d; g.fill();
  }
  function cimen(g, w, y, a, tohum, boy, r1, r2, sik_) {
    for (let i = 0; i < w / sik_; i++) {
      const x = i * sik_ + zar(i + tohum) * sik_, yy = y + sirt(x, w, a, tohum) + 5, b = boy * (0.35 + 0.65 * zar(i * 3 + 1)), e = (zar(i * 7 + 2) - 0.5) * b * 0.9;
      g.fillStyle = zar(i * 11) > 0.5 ? r1 : r2; g.beginPath(); g.moveTo(x - 1.6, yy); g.quadraticCurveTo(x + e * 0.2, yy - b * 0.6, x + e, yy - b); g.quadraticCurveTo(x + e * 0.3 + 1.6, yy - b * 0.5, x + 1.8, yy); g.fill();
    }
  }
  const PALET = {
    koyu: { uzak: ['#10243a', '#0b1a2b'], orta: ['#0c1d2e', '#081522'], sel: ['#0a1a29', '#07131f'], on: ['#0a1b24', '#050d14'], ot: ['#0f2a33', '#0b2029'], is: null },
    acik: { uzak: ['#8c5a78', '#4a3a5c'], orta: ['#3f4f68', '#22314a'], sel: ['#1f3f4c', '#4a5560'], on: ['#2b6a55', '#0c2a2b'], ot: ['#4c9a6c', '#2f7a5e'], is: 'rgba(255,206,150,.5)' },
  };
  let parlakIz = {};
  function parilti(c) { // renkli yumuşak ışık damgası
    const k = c.map(v => v >> 4).join(); if (parlakIz[k]) return parlakIz[k];
    const t = tuvalYap(64, 64), g = t.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, css(kar(c, KREM, 0.75), 1)); d.addColorStop(0.18, css(kar(c, KREM, 0.3), 0.55)); d.addColorStop(0.5, css(c, 0.16)); d.addColorStop(1, css(c, 0));
    g.fillStyle = d; g.fillRect(0, 0, 64, 64); return parlakIz[k] = t;
  }

  /* Sap, yaprak, baş. Resimde de canlı sahnede de aynı çizim. */
  function cicekCiz(g, f, x, yT, yB, r, t, isik, onbellek, ses = 0) {
    const b = f.b, sal = Math.sin(t * 0.9 + f.faz) * 0.018 + Math.sin(t * 5.2 + f.faz + x * 0.01) * 0.022 * ses + Math.sin(t * 2.3 + f.faz * 2) * 0.006;
    const boy = (yT - yB) * b, eg = (f.eg + sal * 2) * boy * 0.5;
    const ux = x + sal * boy, uy = yT - boy, kx = x + eg, ky = yT - boy * 0.55;
    const s1 = kar([24, 66, 74], [74, 152, 104], 0.25 + 0.75 * isik), s2 = kar([14, 44, 56], [34, 104, 84], 0.25 + 0.75 * isik);
    g.lineCap = 'round'; g.strokeStyle = css(s1); g.lineWidth = Math.max(1.3, r * 0.10);
    g.beginPath(); g.moveTo(x, yT); g.quadraticCurveTo(kx, ky, ux, uy); g.stroke();
    const yer = u => [(1 - u) * (1 - u) * x + 2 * u * (1 - u) * kx + u * u * ux, (1 - u) * (1 - u) * yT + 2 * u * (1 - u) * ky + u * u * uy];
    const yb = Math.min(boy * 0.42, r * 2.4) * yum(b, 0.3, 1);
    if (yb > 3) for (let i = 0; i < f.yap; i++) { const [px, py] = yer(0.10 + i * 0.17), y = i % 2 ? 1 : -1; g.save(); g.translate(px, py); g.scale(y, 1); saz(g, 0, 0, yb * (1 - i * 0.14), 0.42 + 0.12 * zar(f.no + i) + sal, css(i % 2 ? s2 : s1), css(kar(s1, KREM, 0.35), 0.7)); g.restore(); }
    if (b < 0.25) return;
    const rr = r * yum(b, 0.25, 1), aci = Math.atan2(ux - kx, ky - uy) * 0.7 + sal;
    if (f.kal > 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.14 + 0.24 * f.ac + 0.35 * ses) * (0.75 + 0.25 * Math.sin(t * 1.3 + f.faz)); const q = rr * 5.4; g.drawImage(parilti(f.c), ux - q / 2, uy - rr * 0.5 - q / 2, q, q); g.restore(); }
    g.save(); g.translate(ux, uy); g.rotate(aci);
    if (onbellek && f.im) { const k = rr / f.imR; g.scale(k, k); g.drawImage(f.im, -f.imR * 1.55, -f.imR * 1.75, f.imR * 3.1, f.imR * 3.1); }
    else { g.scale(rr, rr); if (f.ac < 0.12) bas(g, 'gonca', f.c, 0); else bas(g, f.tur, f.c, f.ac); }
    g.restore();
  }

  class Sahne {
    constructor(gokT, T) {
      this.T = T; this.g = T.getContext('2d'); this.gok = new window.Gok(gokT);
      this.t = 0; this.sifirla(); this.boyut();
    }
    sifirla() {
      this.x = 0; this.kam = 0; this.hiz = 0;
      this.iz = []; this.tum = []; this.cic = []; this.toz = []; this.no = 0;
      this.lo = null; this.hi = null; this.loS = 0; this.hiS = 1;
      this.isik = 0.1; this.buyu = 0; this.aydin = 0; this.ses = 0; this.dalga = 0; this.enIsik = 0.3; this.enBuyu = 0; this.pT = 0; this.pN = 0;
      this.o = null; this.p = 0.4; this.sayac = 0; this.ucG = 0; this.ust = 1200; this.alt = -1200; this.sakin = 0;
      this.bocek = Array.from({ length: 34 }, (_, i) => ({ x: zar(i) * 1.2 - 0.1, y: 0.5 + zar(i * 3) * 0.42, f: zar(i * 7) * 9 }));
    }
    boyut() {
      const W = this.W = innerWidth, H = this.H = innerHeight;
      let d = Math.min(devicePixelRatio || 1, 2) * (this.nitelik || 1); if (W * H * d * d > 3.4e6) d = Math.sqrt(3.4e6 / (W * H)); this.d = d;
      this.T.width = Math.round(W * d); this.T.height = Math.round(H * d);
      const gd = Math.min(1, Math.sqrt(5.2e5 / (W * H))) * (this.nitelik || 1); this.gok.boyut(W * gd, H * gd);
      this.U = Math.min(H, W * 0.95); this.uc = W * (W > H ? 0.66 : 0.70); this.TW = Math.max(1100, Math.ceil(W * 1.05));
      this.yer = H * 0.89; this.yerA = H * 0.018;
      this.dose = {}; const td = this.td = Math.min(d, 1.5), TW = this.TW;
      for (const ad of ['koyu', 'acik']) {
        const P = PALET[ad], yap = (f, y0) => { const c = tuvalYap((TW + 4) * td, (H - y0) * td), g = c.getContext('2d'); g.scale(td, td); g.translate(0, -y0); f(g); return { c, y0 }; };
        this.dose[ad] = [
          yap(g => tepe(g, TW, H, H * 0.76, H * 0.05, 1.3, ...P.uzak, P.is && 'rgba(255,196,160,.25)'), H * 0.68),
          yap(g => {
            const s = x => H * 0.835 + sirt(x, TW, H * 0.03, 4.1);
            for (let i = 0; i < 26; i++) { const x = 60 + (TW - 120) * zar(i * 5 + 2), b = H * (0.05 + 0.07 * zar(i * 9 + 4)); selvi(g, x, s(x) + 3, b, P.sel[0], P.sel[1]); }
            tepe(g, TW, H, H * 0.835, H * 0.03, 4.1, ...P.orta, P.is && 'rgba(255,196,160,.18)');
          }, H * 0.66),
          yap(g => { cimen(g, TW, this.yer, this.yerA, 2.2, H * 0.03, ...P.ot, 5); tepe(g, TW, H, this.yer, this.yerA, 2.2, ...P.on); }, H * 0.82),
          yap(g => { cimen(g, TW, H * 0.965, H * 0.01, 5.5, H * 0.055, P.ot[1], P.on[1], 4); tepe(g, TW, H, H * 0.965, H * 0.01, 5.5, P.on[1], P.on[1]); }, H * 0.87),
        ];
      }
      this.karma = this.dose.koyu.map(D => ({ c: tuvalYap(D.c.width, D.c.height), y0: D.y0, ac: -1 }));
      for (const f of this.cic) f.im = null;
    }
    y(s) { const d = this.H > this.W; return this.H * (d ? 0.66 : 0.60) - (s - this.loS) / Math.max(1, this.hiS - this.loS) * this.H * (d ? 0.40 : 0.44); }
    pay(s) { return sik((s - this.loS) / Math.max(1, this.hiS - this.loS)); }
    yerY(x) { const TW = this.TW, u = ((x % TW) + TW) % TW; return this.yer + sirt(u, TW, this.yerA, 2.2); }

    /* analizden gelen her kare (saniyede 100) */
    kare(o, A) {
      this.o = o; this.ust = A.ust; this.alt = A.alt;
      this.hiz += ((o.sesli ? 1 : 0.22) - this.hiz) * (o.sesli ? 0.08 : 0.02);
      this.x += this.W * 0.058 * 0.01 * this.hiz;
      if (o.sesli) {
        const s = o.sent;
        if (this.lo === null) { this.lo = s - 850; this.hi = s + 850; this.loS = this.lo; this.hiS = this.hi; }
        if (o.tutus && o.tutus.sure > 0.35) { const c = o.tutus.sent; this.lo = Math.min(this.lo, c - 120); this.hi = Math.max(this.hi, c + 120); }
        if (++this.sayac % 2 === 0) {
          const son = this.iz[this.iz.length - 1];
          this.iz.push({ x: this.x, s, g: o.guc, v: o.vib, u: this.ust, a: this.alt, ilk: !son || this.kopuk || Math.abs(son.s - s) > 350 });
          this.kopuk = false;
          if (this.sayac % 6 === 0) this.tum.push({ x: this.x, s, g: o.guc });
        }
        this.pT += this.pay(s); this.pN++; this.enIsik = this.pT / this.pN; this.enBuyu = Math.max(this.enBuyu, o.guc * 0.85);
        if (Math.random() < 0.05 * o.guc + 0.20 * o.vib) this.tozEk(this.x, this.y(s), renk(this.pay(s)), 1);
      } else this.kopuk = true;
      for (const e of o.olay) {
        if (e.tur === 'tut') {
          const n = e.n; this.cic.push({ no: ++this.no, n, x: this.x, sent: n.sent, sure: n.sure, kal: 0.7, vib: 0, guc: n.guc, tur: 'gonca', canli: true, b: 0, ac: 0, r: 0, c: renk(this.pay(n.sent)), faz: zar(this.no) * 6, eg: (zar(this.no * 3) - 0.5) * 0.5, yap: 2 + (zar(this.no * 5) * 3 | 0), der: zar(this.no * 7) });
        } else if (e.tur === 'birak') {
          const f = this.cic.find(f => f.n === e.n); if (!f) continue;
          f.canli = false; f.sure = e.n.sure;
          if (f.sure < 0.24) { this.cic.splice(this.cic.indexOf(f), 1); continue; }
          if (f.tur === 'gonca') f.tur = 'papatya';
        }
      }
    }
    tozEk(x, y, c, n, hiz = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * T2, v = (8 + Math.random() * 30) * hiz; this.toz.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, o: 1, s: 0.35 + Math.random() * 0.45, c, r: 5 + Math.random() * 11 }); } if (this.toz.length > 260) this.toz.splice(0, this.toz.length - 260); }

    ilerle(dt) {
      const o = this.o, yak = (v, h, k) => v + (h - v) * (1 - Math.exp(-dt * k));
      this.t += dt;
      this.kam = yak(this.kam, this.x, 9);
      if (this.lo !== null) { this.loS = yak(this.loS, this.lo, 2.2); this.hiS = yak(this.hiS, this.hi, 2.2); }
      // ekran doğrudan sese bağlı: güç → ışık ve kuzey ışıkları, yükseklik → gökyüzünün rengi
      const g = o ? (o.sesli ? 0.12 + 0.88 * o.guc : o.guc * 0.4) : 0; this.ses = yak(this.ses, g, g > this.ses ? 14 : 5);
      this.buyu = yak(this.buyu, g, g > this.buyu ? 4.5 : 0.9); this.aydin = yak(this.aydin, g > 0.05 ? 0.35 + 0.65 * g : 0.06, g > this.aydin ? 2.6 : 0.45);
      if (o && o.sesli) this.isik = yak(this.isik, this.pay(o.sent), 2.6); this.ucG = yak(this.ucG, o && o.sesli ? 1 : 0, 7);
      this.sakin = yak(this.sakin, g > 0 ? 0 : 1, 0.8);
      if (o && o.sesli) this.p = yak(this.p, this.pay(o.sent), 9);
      this.dalga = Math.max(0, this.dalga - dt / 2.6);
      for (let i = this.cic.length - 1; i >= 0; i--) {
        const f = this.cic[i], n = f.n;
        if (f.canli) { f.sent = n.sent; f.sure = n.sure; f.vib = Math.max(f.vib, n.vib); f.guc = n.guc; f.c = renk(this.pay(f.sent)); }
        // tür yalnız sesin kendisinden: kısa papatya, uzun lale, titreşimli karanfil, çok uzun hatayi
        if (f.canli && f.sure > 0.55 && f.tur === 'gonca') f.tur = 'lale';
        if (f.canli && f.vib > 0.5 && f.tur === 'lale') { f.tur = 'karanfil'; f.ac *= 0.4; }
        if (f.canli && f.sure > 2.4 && f.tur !== 'hatayi') { f.tur = 'hatayi'; f.ac = 0.25; }
        const hb = 1, ha = f.tur === 'gonca' ? 0 : sik((f.sure - 0.1) / 1.0, 0.35, 1);
        const hr = this.U * (0.026 + 0.050 * Math.pow(sik(f.sure / 5), 0.65)) * (0.75 + 0.5 * f.guc) * (f.tur === 'papatya' ? 0.85 : 1);
        const once = f.ac; f.b = Math.min(1, yak(f.b, hb * 1.02, 4.2)); f.ac = yak(f.ac, ha, 3.2); f.r = yak(f.r, hr, 3);
        if (once < 0.3 && f.ac >= 0.3) this.tozEk(f.x, this.y(f.sent), f.c, 9, 1.6);
        if (!f.canli && !f.im && Math.abs(f.ac - ha) < 0.02 && f.b > 0.99 && Math.abs(f.r - hr) < 0.5) this.onbellek(f);
        if (f.im && f.x < this.kam - this.uc - 160) f.im = null;
      }
      for (let i = this.toz.length - 1; i >= 0; i--) { const p = this.toz[i]; p.o -= dt * p.s; if (p.o <= 0) { this.toz.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.8; p.vy = p.vy * (1 - dt * 0.8) - 5 * dt; }
      while (this.iz.length > 2 && this.iz[1].x < this.kam - this.uc - 40) { this.iz.shift(); }
    }
    onbellek(f) {
      if (f.x < this.kam - this.uc - 80) return;
      const R = Math.max(8, f.r), c = tuvalYap(R * 3.1 * this.d, R * 3.1 * this.d), g = c.getContext('2d');
      g.scale(this.d, this.d); g.translate(R * 1.55, R * 1.75); g.scale(R, R); if (f.ac < 0.12) bas(g, 'gonca', f.c, 0); else bas(g, f.tur, f.c, f.ac);
      f.im = c; f.imR = R;
    }
    doseme(k, par) {
      const { g, TW, H } = this, K = this.karma[k], ac = sik(this.aydin);
      if (Math.abs(K.ac - ac) > 0.012 || K.ac < 0) { // gece ve ışıklı hal tek döşemede karışır
        const q = K.c.getContext('2d'); K.ac = ac; q.globalAlpha = 1; q.clearRect(0, 0, K.c.width, K.c.height); q.drawImage(this.dose.koyu[k].c, 0, 0); q.globalAlpha = ac; q.drawImage(this.dose.acik[k].c, 0, 0);
      }
      const x = Math.round(-(((this.kam * par) % TW) + TW) % TW * this.d) / this.d, w = K.c.width / this.td;
      for (let i = x; i < this.W; i += TW) g.drawImage(K.c, i, K.y0, w, K.c.height / this.td);
    }
    kurdele(ek, al, kal, parla) {
      const g = this.g, iz = this.iz, dx = this.uc - this.kam; if (iz.length < 2) return;
      // sekiz noktalık parçalar tek yol olarak çizilir: üst üste binip patlamaz, hızlıdır
      g.lineCap = 'butt';
      for (let i = 0; i < iz.length - 1;) {
        let j = i + 1; while (j < iz.length && j < i + (parla ? 26 : 8) && !iz[j].ilk) j++;
        if (iz[j] && iz[j].ilk || j >= iz.length) j--;
        if (j <= i) { i++; continue; }
        const p = iz[(i + j) >> 1], sx = q => ek === 0 ? q.s : q.s + (ek > 0 ? q.u : q.a), yas = sik((p.x + dx + 30) / this.uc);
        const a = al * (0.10 + 0.9 * yas * yas) * (ek ? 0.8 : 1);
        if (a > 0.01) {
          g.strokeStyle = css(kar(renk(this.pay(sx(p))), KREM, ek ? 0.35 : 0.22), sik(a)); g.lineWidth = parla ? kal * (0.8 + 1.1 * this.ses) : kal * (0.55 + 2.2 * p.g);
          g.beginPath(); g.moveTo(iz[i].x + dx, this.y(sx(iz[i])));
          for (let m = i + 1; m <= j; m++) g.lineTo(iz[m].x + dx, this.y(sx(iz[m])));
          g.stroke();
        }
        i = j; if (iz[i + 1] && iz[i + 1].ilk) i++;
      }
      g.lineCap = 'round';
    }
    ciz() {
      const { g, W, H, t } = this, c = renk(this.p), dx = this.uc - this.kam;
      const var_ = this.gok.ciz({ t, isik: this.isik, buyu: this.buyu, ses: this.ses, dalga: this.dalga, renk: c });
      g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, W, H);
      if (!var_) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, css(kar([8, 16, 32], [20, 28, 70], this.isik))); q.addColorStop(1, css(kar([16, 36, 52], [240, 146, 98], this.isik))); g.fillStyle = q; g.fillRect(0, 0, W, H); }
      this.doseme(0, 0.10); this.doseme(1, 0.28);
      g.lineCap = 'round'; g.lineJoin = 'round';
      const k = this.U / 800;
      g.globalCompositeOperation = 'lighter';
      for (const e of [1, -1]) { this.kurdele(e, 0.14, 9 * k, 1); this.kurdele(e, 0.75, 1.5 * k); }
      this.kurdele(0, 0.09, 26 * k, 1); this.kurdele(0, 0.16, 13 * k, 1); g.globalCompositeOperation = 'source-over'; this.kurdele(0, 1, 2.3 * k);
      this.doseme(2, 1);
      for (const f of this.cic) { const x = f.x + dx; if (x < -120 || x > W + 120) continue; cicekCiz(g, f, x, this.yerY(f.x) + 6 + f.der * H * 0.045, this.y(f.sent), f.r * (1 + 0.13 * this.ses), t, this.aydin, true, this.ses); }
      this.doseme(3, 1.25);
      g.globalCompositeOperation = 'lighter';
      // ateş böcekleri: ışık arttıkça ve sen susunca belirir
      const ba = sik(0.25 * this.sakin + 0.75 * yum(this.aydin, 0.3, 0.9)) * (0.6 + 0.4 * this.sakin), im = parilti([246, 206, 120]);
      if (ba > 0.03) for (const b of this.bocek) { const u = ((b.x * W * 1.2 - this.kam * 0.6 + Math.sin(t * 0.5 + b.f) * 40) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1, v = b.y * H + Math.sin(t * 0.7 + b.f * 3) * 22, p = Math.pow(0.5 + 0.5 * Math.sin(t * 1.4 + b.f * 5), 3); g.globalAlpha = ba * p; g.drawImage(im, u - 9, v - 9, 18, 18); }
      for (const p of this.toz) { g.globalAlpha = p.o * p.o; g.drawImage(parilti(p.c), p.x + dx - p.r, p.y - p.r, p.r * 2, p.r * 2); }
      const son = this.iz[this.iz.length - 1];
      if (son && this.ucG > 0.02) { const x = son.x + dx, y = this.y(son.s), r = this.U * (0.035 + 0.075 * this.ses); g.globalAlpha = this.ucG; g.drawImage(parilti(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = this.ucG * 0.9; g.drawImage(parilti(KREM), x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }

    /* Şarkının bahçesi: tek kare resim. Şarkının başı arkada, sonu önde. */
    resim(w, h, ad, tarih) {
      const T = tuvalYap(w, h), g = T.getContext('2d'), gk = this.gok, ew = gk.tuval.width, eh = gk.tuval.height;
      const isik = sik(0.15 + this.enIsik * 0.8), buyu = this.enBuyu;
      gk.boyut(w, h); if (gk.ciz({ t: 41, isik, buyu, ses: 0.7, dalga: 0, renk: renk(0.5) })) g.drawImage(gk.tuval, 0, 0); else { g.fillStyle = '#16223c'; g.fillRect(0, 0, w, h); }
      gk.boyut(ew, eh);
      const ac = 0.72, P = k => [0, 1].map(i => { const v = s => [1, 3, 5].map(j => parseInt(s.substr(j, 2), 16)); return css(kar(v(PALET.koyu[k][i]), v(PALET.acik[k][i]), ac)); });
      tepe(g, w, h, h * 0.62, h * 0.05, 1.3, ...P('uzak'));
      for (let i = 0; i < 24; i++) { const x = w * zar(i * 5 + 2); selvi(g, x, h * 0.70 + sirt(x, w, h * 0.028, 4.1) + 3, h * (0.05 + 0.07 * zar(i * 9 + 4)), ...P('sel')); }
      tepe(g, w, h, h * 0.70, h * 0.028, 4.1, ...P('orta'));
      let c = this.cic.filter(f => f.sure > 0.3);
      if (c.length > 66) { const s = [...c].sort((a, b) => b.r * (0.3 + b.ac) - a.r * (0.3 + a.ac)).slice(0, 66); c = c.filter(f => s.includes(f)); }
      const n = c.length < 10 ? 1 : c.length < 26 ? 2 : 3, pay = Math.ceil(c.length / n);
      for (let k = 0; k < n; k++) {
        const d = n === 1 ? 1 : k / (n - 1), yT = h * (n === 1 ? 0.87 : 0.755 + 0.135 * d), boy = h * (n === 1 ? 0.60 : 0.42 + 0.16 * d), D = c.slice(k * pay, (k + 1) * pay), toh = 2.2 + k * 1.9;
        cimen(g, w, yT, h * 0.012, toh, h * (0.018 + 0.016 * d), ...P('ot'), 5 + 3 * d); tepe(g, w, h, yT, h * 0.012, toh, ...P('on'));
        const x0 = D.length ? D[0].x : 0, x1 = D.length ? D[D.length - 1].x : 1, ara = w * 0.84 / Math.max(1, D.length - 1), ol = h / this.U * (n === 1 ? 1.25 : 0.80 + 0.40 * d);
        const yer = f => { const i = D.indexOf(f), z = x1 > x0 ? (f.x - x0) / (x1 - x0) : 0.5, e = D.length > 1 ? i / (D.length - 1) : 0.5; return w * (0.08 + 0.84 * (0.35 * z + 0.65 * e)); };
        D.map((f, i) => ({ f, x: yer(f), der: f.der, i })).sort((a, b) => a.der - b.der).forEach(({ f, x, der }) => {
          const r = Math.min(f.r * ol, ara * 0.95 + h * 0.012), yy = yT + sirt(x, w, h * 0.012, toh) + 6 + der * h * 0.035;
          cicekCiz(g, { ...f, b: 1, im: null }, x, yy, yT - boy * (0.26 + 0.74 * this.pay(f.sent)), r, 3 + f.faz, 0.85, false);
        });
        if (k < n - 1) { const s = g.createLinearGradient(0, yT - boy * 0.4, 0, yT + h * 0.06); s.addColorStop(0, 'rgba(20,34,60,0)'); s.addColorStop(1, css(kar([14, 32, 50], [96, 70, 100], ac * (1 - buyu)), 0.42)); g.fillStyle = s; g.fillRect(0, yT - boy * 0.4, w, h); }
      }
      const pr = P('on')[1]; cimen(g, w, h * 0.955, h * 0.008, 5.5, h * 0.045, pr, P('ot')[1], 6); tepe(g, w, h, h * 0.955, h * 0.008, 5.5, pr, '#040b11');
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const r = h * (0.006 + 0.008 * zar(i * 3)); g.globalAlpha = 0.4 + 0.6 * zar(i * 13); g.drawImage(parilti([246, 206, 120]), w * zar(i * 17 + 1), h * (0.45 + 0.45 * zar(i * 19 + 2)), r * 2, r * 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(4,10,18,.8)'; g.shadowBlur = h * 0.012; g.fillStyle = '#fff6e2';
      const m = w * 0.045; g.font = `500 ${h * 0.036}px Alegreya, Georgia, serif`; g.textAlign = 'left'; g.fillText(ad || 'Ses Bahçesi', m, h * 0.965, w * 0.62);
      g.font = `400 ${h * 0.024}px "Alegreya Sans", sans-serif`; g.textAlign = 'right'; g.fillText(tarih, w - m, h * 0.965);
      return T;
    }
  }
  window.Sahne = Sahne;
})();
