(function(g) {
  const M = g.MAP, R = M.regions, C = M.countries, N = R.length, K = C.length;
  const NU = 10, NG = 6, AA = 6, JET = 7, MIS = 8, NUK = 9;
  const UN = [
    { mp: 10, st: 1, n: "Piyade", cost: 60, up: 5, oil: 0, a: 4, d: 3, h: 20, p: 3, sp: 1, x: "Ucuz, bölge tutmak için iyi" },
    { mp: 10, st: 4, n: "Motorlu piyade", cost: 110, up: 9, oil: 1, a: 6, d: 3, h: 22, p: 4, sp: 2, t: "k1", x: "Turda 2 bölge ilerler" },
    { mp: 12, st: 2, n: "Komando", cost: 150, up: 11, oil: 0, a: 8, d: 4, h: 24, p: 5.5, sp: 1, t: "k3", x: "Seçkin asker, tank kadar sert vurur" },
    { mp: 4, st: 10, n: "Hafif tank", cost: 170, up: 13, oil: 2, a: 8, d: 4, h: 35, p: 6, sp: 1, base: 1, x: "T-26 sınıfı, ilk tank" },
    { mp: 5, st: 18, n: "Orta tank", cost: 290, up: 20, oil: 3, a: 12, d: 7, h: 50, p: 10, sp: 1, base: 1, t: "z2", x: "T-34 sınıfı, dengeli ve güçlü" },
    { mp: 6, st: 35, n: "Ağır tank", cost: 470, up: 32, oil: 5, a: 18, d: 12, h: 75, p: 17, sp: 1, base: 1, t: "z4", x: "Tiger sınıfı, durdurması çok zor" },
    { mp: 4, st: 8, n: "Uçaksavar", cost: 140, up: 9, oil: 0, a: 0, d: 0, h: 10, p: 2, sp: 1, t: "h1", x: "Uçak ve füze durdurur, karada savaşmaz" },
    { mp: 2, st: 14, n: "Uçak", cost: 320, up: 22, oil: 3, a: 0, d: 0, h: 10, p: 7, sp: 1, base: 1, t: "h3", x: "Savunmayı aşıp doğrudan cana vurur" },
    { mp: 1, st: 12, n: "Füze", cost: 300, up: 5, oil: 0, a: 0, d: 0, h: 10, p: 5, sp: 1, base: 1, t: "h4", x: "Tek kullanımlık, orduyu ya da binayı vurur" },
    { mp: 1, st: 60, n: "Atom bombası", cost: 3e3, up: 40, oil: 0, a: 0, d: 0, h: 20, p: 30, sp: 1, base: 1, lab: 1, t: "h5", x: "Bölgedeki her şeyi yok eder" }
  ];
  const HIT = { 7: 15, 8: 40 };
  const Z = () => Array(NU).fill(0);
  const BD = [
    { n: "Fabrika", cost: 300, max: 2, x: "Her tur +40 para ve +4 çelik" },
    { n: "Petrol kuyusu", cost: 280, max: 2, x: "Her tur +15 petrol" },
    { n: "Tank fabrikası", cost: 400, max: 1, x: "Tank, uçak ve füze üretir, üretim hakkını 6 yapar" },
    { n: "Laboratuvar", cost: 500, max: 1, x: "Araştırma %25 hızlanır (en çok 2). Atom bombası için şart" }
  ];
  const TC = {
    k1: { n: "Motorize birlikler", x: "Motorlu piyade üretimi açılır, turda 2 bölge ilerler" },
    k2: { n: "Yeni talimname", x: "Piyade, motorlu piyade ve komando %20 güçlenir" },
    k3: { n: "Komando eğitimi", x: "Komando üretimi açılır" },
    k4: { n: "Lojistik ağı", x: "Ordu masrafı %20 azalır" },
    k5: { n: "Yıldırım savaşı", x: "Tanklar da turda 2 bölge ilerler" },
    z1: { n: "Güçlü motorlar", x: "Tank, motorlu piyade ve uçakların petrol tüketimi %25 azalır" },
    z2: { n: "Orta tank", x: "T-34 sınıfı orta tank üretimi açılır" },
    z3: { n: "Eğimli zırh", x: "Bütün tankların savunması %20 artar" },
    z4: { n: "Ağır tank", x: "Tiger sınıfı ağır tank üretimi açılır" },
    z5: { n: "Zırh delici mermi", x: "Bütün tankların saldırısı %20 artar" },
    h1: { n: "Uçaksavar", x: "Uçaksavar topu üretimi açılır" },
    h2: { n: "Radar", x: "Sınırından 2 bölge ötesini görürsün, uçaksavarlar %50 etkili olur" },
    h3: { n: "Savaş uçağı", x: "Uçak üretimi açılır, 3 bölge uzağı vurur" },
    h4: { n: "Roket bilimi", x: "V-2 sınıfı füze üretimi açılır, 4 bölge uzağı vurur" },
    h5: { n: "Atom bombası", x: "Atom bombası üretimi açılır. Araştırmak için laboratuvar gerekir" },
    e1: { n: "Seri üretim", x: "Fabrika geliri %40 artar" },
    e2: { n: "Derin sondaj", x: "Kuyu üretimi %50 artar" },
    e3: { n: "Serbest ticaret", x: "Bölge gelirleri %10 artar" },
    e4: { n: "Savaş ekonomisi", x: "Her bölgenin üretim hakkı 2 artar" },
    e5: { n: "Sentetik yakıt", x: "Petrol tüketimi yarıya iner" }
  };
  const ECO = { RUS: 2050, DEU: 2150, GBR: 2050, FRA: 1750, ITA: 1250, ESP: 800, POL: 800, UKR: 640, TUR: 620, SWE: 600, NLD: 600, CZE: 560, BEL: 500, ROU: 480, IRN: 460, NOR: 380, EGY: 380, CHE: 380, AUT: 380, HUN: 360, DNK: 360, GRC: 340, SAU: 330, FIN: 330, PRT: 320, SRB: 310, BLR: 290, IRQ: 280, BGR: 280, DZA: 260, MAR: 260, IRL: 250, AZE: 240, SVK: 230, ISR: 200, HRV: 200, SYR: 190, LTU: 190, GEO: 180, TUN: 170, LVA: 170, BIH: 170, LBY: 160, SVN: 160, EST: 150, ARM: 140, MDA: 130, LUX: 120, ARE: 120, LBN: 120, KWT: 110, ALB: 110, JOR: 110, MKD: 110, YEM: 110, OMN: 100, CYP: 90, QAT: 90, ISL: 80, MNE: 80, CYN: 70, KOS: 70, PSX: 60 };
  const eco0 = C.map((c) => ECO[c.code] || 200), SUPER = ["RUS", "DEU", "GBR", "FRA"].map((k) => C.findIndex((c) => c.code === k)), START = { RUS: ["k1", "k2"], DEU: ["z1", "k1"], GBR: ["h1", "h2"], FRA: ["z1", "e1"], ITA: ["k1"] };
  const ctr = C.map((_, c) => {
    let x = 0, y = 0, n = 0;
    R.forEach((r) => {
      if (r.c === c) {
        x += r.x;
        y += r.y;
        n++;
      }
    });
    return [x / n, y / n];
  });
  const TRS = 0.38, TP0 = C.map((_, c) => {
    const L = C.map((_2, b) => [b, b === c ? 0 : eco0[b] / (180 + Math.hypot(ctr[b][0] - ctr[c][0], ctr[b][1] - ctr[c][1]))]).sort((a, b) => b[1] - a[1]).slice(0, 7), t = L.reduce((a, z) => a + z[1], 0);
    return L.map((z) => [z[0], z[1] / t]);
  });
  const POP = { RUS: 105, DEU: 67, GBR: 47, FRA: 42, ITA: 43, ESP: 25, POL: 34, UKR: 31, TUR: 16, SWE: 6.3, NLD: 8.5, CZE: 10.6, BEL: 8.3, ROU: 19, IRN: 14, NOR: 2.9, EGY: 16, CHE: 4.2, AUT: 6.8, HUN: 9, DNK: 3.7, GRC: 7, SAU: 4, FIN: 3.6, PRT: 7.2, SRB: 7.5, BLR: 7, IRQ: 3.6, BGR: 6.2, DZA: 7.2, MAR: 7, IRL: 3, AZE: 3, SVK: 3.4, ISR: 1, HRV: 3.8, SYR: 2.5, LTU: 2.5, GEO: 3.4, TUN: 2.6, LVA: 1.9, BIH: 2.4, LBY: 0.9, SVN: 1.4, EST: 1.1, ARM: 1.2, MDA: 2, LUX: 0.3, ARE: 0.1, LBN: 1, KWT: 0.1, ALB: 1, JOR: 0.4, MKD: 1, YEM: 4, OMN: 0.5, CYP: 0.3, QAT: 0.05, ISL: 0.12, MNE: 0.4, CYN: 0.1, KOS: 0.6, PSX: 0.7 };
  const pop0 = C.map((c, i) => (POP[c.code] || 2) / R.filter((r) => r.c === i).length), popR = (r) => pop0[R[r].c], popC = (c) => {
    let p = 0;
    for (let r = 0; r < N; r++) if (S.own[r] === c) p += popR(r);
    return p * S.nf[c];
  };
  const SEC = [{ n: "Telefon", u: "telefon", w: 0.08, f: 700, q: 16, b: 0.1 }, { n: "Otomobil", u: "otomobil", w: 0.09, f: 900, q: 14, b: 0.08 }, { n: "Savunma sanayisi", u: "silah", w: 0.06, f: 800, q: 17, b: 0.12 }, { n: "Tekstil", u: "kumaş", w: 0.05, f: 350, q: 20, b: 0.07 }, { n: "Gıda", u: "gıda", w: 0.05, f: 300, q: 22, b: 0.06 }, { n: "İlaç", u: "ilaç", w: 0.045, f: 500, q: 17, b: 0.1 }];
  const FN = { TUR: ["Vestel", "Togg", "Baykar", "LC Waikiki", "Ülker", "Abdi İbrahim"], ESP: ["BQ", "SEAT", "Indra", "Zara", "Chupa Chups", "Almirall"], CZE: ["Tesla Brno", "Skoda", "Ceska Zbrojovka", "Bata", "Kofola", "Zentiva"], ISR: ["Elscint", "Israel Motor", "Elbit", "Castro", "Osem", "Teva"], UKR: ["Ukrtelecom", "ZAZ", "Antonov", "Vorozhba", "Roshen", "Farmak"], SAU: ["STC", "Ceer", "SAMI", "Jarir", "Almarai", "SPIMACO"], IRN: ["Snowa", "Saipa", "DIO", "Şiraz Halı", "Mihan", "Daroupakhsh"], RUS: ["Samsung", "Lada", "Kalaşnikov", "Gloria Jeans", "Baltika", "Pharmstandard"], POL: ["Unitra", "Polonez", "PZL", "Reserved", "Wedel", "Polpharma"], NLD: ["Philips", "DAF", "Fokker", "C&A", "Douwe Egberts", "Organon"], FIN: ["Nokia", "Valmet", "Patria", "Marimekko", "Fazer", "Orion"] };
  const FIRMS = [["GBR", 0, "iPhone", 80], ["RUS", 0, "Samsung", 76], ["FIN", 0, "Nokia", 62], ["NLD", 0, "Philips", 56], ["SWE", 0, "Ericsson", 54], ["DEU", 0, "Siemens", 58], ["DEU", 1, "Mercedes", 80], ["DEU", 1, "BMW", 76], ["GBR", 1, "Land Rover", 62], ["FRA", 1, "Renault", 62], ["ITA", 1, "Ferrari", 68], ["RUS", 1, "Lada", 44], ["CZE", 1, "Skoda", 54], ["SWE", 1, "Volvo", 60], ["ROU", 1, "Dacia", 40], ["DEU", 2, "Rheinmetall", 72], ["GBR", 2, "BAE Systems", 70], ["FRA", 2, "Dassault", 68], ["RUS", 2, "Kalaşnikov", 72], ["ITA", 2, "Leonardo", 56], ["SWE", 2, "Saab", 58], ["UKR", 2, "Antonov", 48], ["ESP", 3, "Zara", 70], ["SWE", 3, "H&M", 62], ["DEU", 3, "Adidas", 72], ["GBR", 3, "Burberry", 56], ["FRA", 3, "Louis Vuitton", 70], ["ITA", 3, "Gucci", 66], ["POL", 3, "Reserved", 42], ["TUR", 3, "LC Waikiki", 26], ["CHE", 4, "Nestlé", 76], ["FRA", 4, "Danone", 66], ["GBR", 4, "Unilever", 68], ["ITA", 4, "Barilla", 58], ["DEU", 4, "Haribo", 54], ["DNK", 4, "Arla", 50], ["GRC", 4, "Fage", 38], ["DEU", 5, "Bayer", 76], ["CHE", 5, "Novartis", 72], ["FRA", 5, "Sanofi", 66], ["GBR", 5, "AstraZeneca", 66], ["DNK", 5, "Novo Nordisk", 56], ["BEL", 5, "Janssen", 46], ["HUN", 5, "Gedeon Richter", 40]];
  const initFirms = () => {
    S.firms = FIRMS.map(([c, s, n, q], i) => ({ id: i, c: C.findIndex((z) => z.code === c), s, n, q: q + Math.round(rnd() * 8 - 4), b: q, cd: 0, pw: 0 }));
    S.fid = S.firms.length;
    S.gm = Array(K).fill(1);
    S.ct = [];
    S.ld = SEC.map(() => -1);
    S.h = [];
    mkt();
  };
  const fcost = (c, s) => Math.round(SEC[s].f * (1 + S.inf[c] / 100) / 10) * 10, rdCost = (f) => Math.round((90 + f.q * 4.5) * (1 + S.inf[f.c] / 100) / 10) * 10;
  const rdP = (f) => {
    let l = 0;
    for (let r = 0; r < N; r++) if (S.own[r] === f.c) l += S.B[r][3];
    return Math.min(0.25, SEC[f.s].b + Math.min(3, l) * 0.02);
  };
  function mkt() {
    const M2 = S.mk = { x: Array(K).fill(0), i: Array(K).fill(0), fx: Array(K).fill(0), fh: Array(K).fill(0), sat: Array(K).fill(0) }, L = SEC.map(() => []);
    for (const f of S.firms) {
      f.v = 0;
      f.vx = 0;
      f.g = 0;
      f.top = -1;
      f.tv = 0;
      if (alive(f.c)) L[f.s].push(f);
    }
    const n = Array(K).fill(0);
    for (const c of S.own) n[c]++;
    for (let c = 0; c < K; c++) {
      if (!n[c]) continue;
      const D = eco0[c] * n[c] / start0(c), gm = S.gm[c];
      let sat = 0;
      for (let s = 0; s < SEC.length; s++) {
        const W = [];
        let t = Math.pow(22, 1.7), best = 12;
        for (const f of L[s]) {
          const home = f.c === c;
          if (!home && blocked(f.c, c)) continue;
          const v = home ? 0 : rel(f.c, c), w = Math.pow(f.q, 1.7) * (home ? 2 : v < -30 ? 0.35 : (1 + v / 250) * (deal(f.c, c) ? 1.3 : 1) * [1.25, 1, 0.12][gm]) * (f.pw > S.turn ? 1.8 : 1);
          W.push([f, w]);
          t += w;
          best = Math.max(best, f.q * (home ? 1 : [1.1, 1, 0.55][gm]));
        }
        sat += Math.min(1.25, best / 62);
        for (const [f, w] of W) {
          const v = D * SEC[s].w * w / t, cheap = f.pw > S.turn;
          f.v += v;
          if (f.c === c) {
            M2.fh[c] += v * (cheap ? 0.1 : 0.22);
            f.g += v * (cheap ? 0.1 : 0.22);
          } else {
            f.vx += v;
            M2.x[f.c] += v;
            M2.i[c] += v;
            M2.fx[f.c] += v * (cheap ? 0.18 : 0.36);
            f.g += v * (cheap ? 0.18 : 0.36);
            if (v > f.tv) {
              f.tv = v;
              f.top = c;
            }
          }
        }
      }
      M2.sat[c] = sat / SEC.length;
    }
    for (const l of L) {
      const t = l.reduce((a, f) => a + f.v, 0) || 1;
      for (const f of l) f.sh = f.v / t;
    }
  }
  const firmsOf = (c) => S.firms.filter((f) => f.c === c);
  function foundFirm(c, s) {
    if (!alive(c) || firmsOf(c).some((f) => f.s === s) || S.mon[c] < fcost(c, s)) return false;
    S.mon[c] -= fcost(c, s);
    const z = FN[C[c].code], nm = z ? z[s] : C[c].n + " " + ["Telefon", "Otomobil", "Silah", "Tekstil", "Gıda", "İlaç"][s];
    S.firms.push({ id: S.fid++, c, s, n: nm, q: SEC[s].q + rnd() * 4, b: SEC[s].q + 10, cd: 0, pw: 0 });
    mkt();
    news("deal", nm + " kuruldu", C[c].n + " " + SEC[s].n.toLocaleLowerCase("tr") + " pazarına girdi. Rakipler çok güçlü, ama her dev bir gün küçüktü.", [c], 0);
    return true;
  }
  function rnd2(id) {
    const f = S.firms.find((f2) => f2.id === id);
    if (!f || f.cd > S.turn || S.mon[f.c] < rdCost(f)) return -1;
    const p = rdP(f);
    S.mon[f.c] -= rdCost(f);
    f.cd = S.turn + 2;
    const x = rnd(), k = x < p ? 2 : x < p + 0.55 ? 1 : 0;
    f.q = Math.min(100, f.q + (k === 2 ? 26 : k === 1 ? 5 + rnd() * 2 : 1) * (1 - f.q / 125));
    mkt();
    if (k === 2) news("crowd", f.n + " herkesi şaşırttı", ["Yeni telefonu almak için mağaza önünde sabahlayanlar var.", "Yeni modeli için aylarca sıra bekleniyor.", "Yeni uçağı görmek için ordular sıraya girdi.", "Yeni kumaşı moda evlerinin gözdesi oldu.", "Yeni ürünü sofralardan eksik olmuyor.", "Yeni ilacı hastanelerin ilk tercihi oldu."][f.s] + " Dünya pazarındaki payı %" + Math.round(f.sh * 100) + ".", [f.c], 1);
    return k;
  }
  function priceWar(id) {
    const f = S.firms.find((f2) => f2.id === id);
    if (!f || f.pw + 6 > S.turn && f.pw) return false;
    f.pw = S.turn + 6;
    for (const g2 of S.firms) if (g2.s === f.s && g2.c !== f.c && g2.q < f.q + 10 && g2.sh > 0.04) {
      addRel(f.c, g2.c, -8);
      g2.q = Math.max(8, g2.q - 3);
    }
    mkt();
    return true;
  }
  const buyPrice = (f) => Math.round((f.g * 16 + f.q * 9) * (1 + S.inf[S.me] / 100) / 10) * 10;
  function buyWill(f) {
    const m = S.me;
    if (f.c === m) return "Zaten senin";
    if (blocked(f.c, m)) return "Aranızda savaş ya da yaptırım var";
    if (firmsOf(m).some((g2) => g2.s === f.s)) return "Bu alanda zaten şirketin var";
    if (S.tr0[f.c] > S.tr0[m]) return "Senden güçlü ülke markasını satmaz";
    if (rel(f.c, m) < 30) return "İlişki 30 olmalı, şu an " + rel(f.c, m);
    if (S.mon[m] < buyPrice(f)) return "Para yetmiyor";
    return "";
  }
  function buyFirm(id) {
    const f = S.firms.find((f2) => f2.id === id);
    if (!f || buyWill(f)) return false;
    const p = buyPrice(f), o = f.c;
    S.mon[S.me] -= p;
    S.mon[o] += p;
    f.c = S.me;
    mkt();
    news("deal", f.n + " el değiştirdi", C[S.me].n + ", " + ek(o, "in") + " markasını " + p + " paraya satın aldı.", [S.me, o], 1);
    return true;
  }
  function marketStep() {
    const m = S.me, war = C.map((_, c) => foes(c).length > 0);
    for (const f of S.firms) {
      if (!alive(f.c)) continue;
      if (f.c === m) f.q = Math.max(8, f.q - 0.1 - f.q * 4e-3);
      else {
        const t = Math.min(88, f.b + (eco0[f.c] > 1e3 ? 6 : 0));
        f.q = Math.max(8, Math.min(100, f.q + (t - f.q) * 0.03 + (rnd() * 2 - 1) * 0.8 - (war[f.c] ? 0.25 : 0)));
        if (rnd() < 6e-3) {
          f.q = Math.min(98, f.q + 16);
          f.b = Math.min(85, f.b + 6);
          if (f.q > 50) news("deal", f.n + " yeni modeliyle ses getirdi", ek(f.c, "in") + " " + SEC[f.s].u + " markası rakiplerini zorluyor.", [f.c], 0);
        }
      }
    }
    if (rnd() < 0.05) {
      const L = C.map((_, c) => c).filter((c) => c !== m && alive(c) && eco0[c] >= 280 && firmsOf(c).length < 4);
      if (L.length) {
        const c = pick(L), s = Math.floor(rnd() * SEC.length);
        if (!firmsOf(c).some((f) => f.s === s)) {
          S.mon[c] += fcost(c, s);
          foundFirm(c, s);
          S.firms[S.firms.length - 1].b = 30 + rnd() * 35;
        }
      }
    }
    S.ct = S.ct.filter((z) => z.u > S.turn && alive(z.a) && !blocked(z.a, m));
    mkt();
    SEC.forEach((z, s) => {
      const l = S.firms.filter((f) => f.s === s && alive(f.c)).sort((a, b) => b.v - a.v)[0];
      if (!l) return;
      const o = S.firms.find((f) => f.id === S.ld[s]);
      if (o && o.id !== l.id && alive(o.c) && l.v < o.v * 1.12) return;
      if (o && o.id !== l.id && S.turn > 2 && S.turn - ((S.lt = S.lt || {})[s] || -9) > 7 && (S.lt[s] = S.turn)) news(l.c === m ? "crowd" : "deal", l.n + " " + z.u + " pazarında zirvede", ek(l.c, "in") + " markası dünya birinciliğini ele geçirdi. Pazar payı %" + Math.round(l.sh * 100) + ".", [l.c], l.c === m ? 2 : 1);
      S.ld[s] = l.id;
    });
    const evde = regs(m).length && R.some((q, r) => S.home[r] === m && (S.bt[r] || S.leg[r] === m && S.own[r] !== m));
    if (S.auto || !alive(m) || S.turn < 4 || S.turn % 4 || evde || rnd() > 0.75) return;
    const enaz = Math.max(12, Math.round((S.lastInc[m] || 500) * 0.035));
    const F = firmsOf(m).filter((f) => f.q >= 20), X = TP0[m].map((z) => z[0]).concat(neighC(m)).filter((c, i, a) => a.indexOf(c) === i && c !== m && alive(c) && !blocked(c, m) && rel(c, m) > -20);
    if (!X.length) return;
    if (F.length && rnd() < 0.6) {
      const f = pick(F), a = pick(X);
      S.ask.push({ k: "sip", a, s: f.s, id: f.id, v: Math.max(enaz, Math.round(eco0[a] * SEC[f.s].w * (0.12 + f.q / 260))) });
    } else {
      const L = S.firms.filter((f) => X.includes(f.c) && f.q > 45);
      if (L.length) {
        const f = pick(L);
        S.ask.push({ k: "mrk", a: f.c, id: f.id, v: Math.max(enaz, Math.round(eco0[m] * SEC[f.s].w * 0.35)) });
      }
    }
  }
  function histStep() {
    if (S.turn % 2 && S.turn > 1) return;
    const L = ranking(), v = {};
    for (const z of L) v[z.c] = [z.s, z.e, z.p, z.t, Math.round(z.m * 10) / 10, z.x, z.n];
    S.h.push({ t: S.turn, v });
    if (S.h.length > 24) S.h = S.h.filter((_, i) => i % 2 === 0 || i === S.h.length - 1);
  }
  const sanc = (a, b) => !!S.sn[a + ">" + b], blocked = (a, b) => sanc(a, b) || sanc(b, a) || atWar(a, b);
  const deal = (a, b) => (S.ta[key(a, b)] || 0) > S.turn;
  const defQ = (c) => S.firms.reduce((a, f) => f.c === c && f.s === 2 ? Math.max(a, f.q) : a, 0);
  const uc = (c, i) => Math.round(UN[i].cost * (1 + S.inf[c] / 100) * (1 - defQ(c) * 2e-3));
  const STEEL = ["Zonguldak", "Sivas", "Köln", "Leipzig", "Kassel", "Krakov", "Lodz", "Leeds", "Cardiff", "Newcastle", "Birmingham", "Lille", "Strazburg", "Lyon", "Bilbao", "Oviedo", "Donetsk", "Dnipro", "Harkiv", "Perm", "Ufa", "Tula", "Voronej", "Lulea", "Örebro", "Liege", "Lüksemburg", "Torino", "Milano", "Ostrava", "Plzen", "Kosice", "Györ", "Tuzla", "Timişoara", "Sofya", "İsfahan", "Kirman", "Konstantin", "Oran", "Kef", "Asvan", "Trondheim", "Tiran", "Kutaisi", "Gümrü", "Şeki", "Halep", "Erbil", "Zagreb", "Niş", "Üsküp", "Priştine", "Linz", "Bern", "Selanik", "Gomel", "Tampere", "Porto", "Medine", "Sirte", "Fes", "Dublin", "Maan", "Tiaret"].map((n) => R.findIndex((r) => r.n === n)).filter((i) => i >= 0);
  const isSt = new Uint8Array(N);
  STEEL.forEach((i) => isSt[i] = 1);
  const TAX = [["Düşük", 0.8, 1.5], ["Normal", 1, 0], ["Yüksek", 1.25, -1.5], ["Savaş vergisi", 1.5, -3]];
  const TCOST = [450, 900, 1500, 2400, 4e3], TT = [4, 6, 8, 10, 14];
  const TP = { reg: 4, def: 2, kill: 8, war: 8, brk: 20, calm: 6, ret: 15, nuk: 80 };
  const TH = { ease: 60, meet: 100, war: 140, big: 200, calm: 80 };
  const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const AIR = R.map((r) => /* @__PURE__ */ new Set([...r.adj, ...r.sea]));
  R.forEach((r, i) => r.sea.forEach((j) => AIR[j].add(i)));
  const CROSS = [["Londra", "Lille"], ["Belfast", "Edinburgh"], ["Egilsstadir", "İnverness"], ["Girit", "Patras"], ["Midilli", "İzmir"], ["Midilli", "Atina"], ["Lefkoşa (K)", "Adana"], ["Cagliari", "Roma"], ["Sevilla", "Tanca"]].map((z) => z.map((n) => R.findIndex((r) => r.n === n)));
  R.forEach((r) => {
    r.sea = [];
    r.t = r.t.replace("L", "");
  });
  for (const [a, b] of CROSS) {
    if (!R[a].adj.includes(b)) R[a].adj.push(b);
    if (!R[b].adj.includes(a)) R[b].adj.push(a);
    AIR[a].add(b);
    AIR[b].add(a);
  }
  AIR.forEach((z, i) => AIR[i] = [...z]);
  let S = null;
  const key = (a, b) => a < b ? a + "_" + b : b + "_" + a;
  const rnd = () => {
    let t = S.rs = S.rs + 1831565813 | 0;
    t = Math.imul(t ^ t >>> 15, 1 | t);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const has = (c, t) => S.tech[c].includes(t);
  const regs = (c) => {
    const o = [];
    for (let i = 0; i < N; i++) if (S.own[i] === c) o.push(i);
    return o;
  };
  const alive = (c) => S.own.includes(c);
  const atWar = (a, b) => !!S.W[key(a, b)];
  const treaty = (a, b) => S.T[key(a, b)];
  const ally = (a, b) => {
    const t = treaty(a, b);
    return !!t && t.k === "ally";
  };
  const allies = (c) => {
    const o = [];
    for (const k in S.T) if (S.T[k].k === "ally") {
      const [a, b] = k.split("_").map(Number);
      if (a === c) o.push(b);
      if (b === c) o.push(a);
    }
    return o;
  };
  const access = (x, c) => (S.A[x + ">" + c] || 0) > S.turn;
  const passes = (x, c) => x === c || ally(x, c) || access(x, c);
  const foes = (c) => {
    const o = [];
    for (const k in S.W) {
      const [a, b] = k.split("_").map(Number);
      if (a === c) o.push(b);
      if (b === c) o.push(a);
    }
    return o;
  };
  const rel = (a, b) => S.rel[a * K + b];
  const setRel = (a, b, v) => {
    v = Math.max(-100, Math.min(100, Math.round(v)));
    S.rel[a * K + b] = S.rel[b * K + a] = v;
  };
  const addRel = (a, b, d) => setRel(a, b, rel(a, b) + d);
  const all = (r) => S.U[r].map((v, i) => v + S.D[r][i]);
  const gsum = (u) => {
    let t = 0;
    for (let i = 0; i < NG; i++) t += u[i];
    return t;
  };
  const gs = (u) => {
    let t = 0;
    for (let i = 0; i < NG; i++) t += u[i] * UN[i].p;
    return t;
  };
  const held = (c) => {
    const o = (c === S.me ? S.ord : S.xo.filter((o2) => o2.c === c)).filter((o2) => o2.held);
    for (const k in S.bt) for (const p of S.bt[k].P) if (p.c === c) o.push(p);
    return o;
  };
  const occ = (r) => S.leg[r] !== S.own[r];
  const power = (c) => {
    let p = 0;
    for (const o of held(c)) o.u.forEach((n, i) => p += n * UN[i].p);
    for (let r = 0; r < N; r++) if (S.own[r] === c) for (let i = 0; i < NU; i++) p += (S.U[r][i] + S.D[r][i] + S.Q[r][i]) * UN[i].p;
    return p + 1;
  };
  const addThreat = (c, v) => {
    S.thr[c] = Math.max(0, Math.min(300, S.thr[c] + v));
  };
  function news(k, h, x, cs, imp) {
    S.news.push({ t: S.turn, k, h, x, c: cs || [], imp: imp || 0 });
    if (S.news.length > 160) S.news.splice(0, S.news.length - 160);
  }
  const vow = (s) => {
    const m = s.toLocaleLowerCase("tr").replace(/\(.*?\)/g, "").match(/[aeıioöuü]/g);
    return m ? m[m.length - 1] : "a";
  };
  const back = (s) => "aıou".includes(vow(s));
  const endV = (s) => /[aeıioöuü]$/i.test(s.trim().toLocaleLowerCase("tr"));
  const ABB = { KKTC: ["'nin", "'yi", "'ye", "'den"], BAE: ["'nin", "'yi", "'ye", "'den"], "Birleşik Krallık": ["'ın", "'ı", "'a", "'tan"], "Kıbrıs Rum Yönetimi": ["'nin", "'ni", "'ne", "'nden"], "Suudi Arabistan": ["'ın", "'ı", "'a", "'dan"] };
  const I4 = { a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" };
  function ek(c, h) {
    const s = typeof c === "number" ? C[c].n : c;
    if (h === "le2") return s + " ile";
    if (ABB[s]) return s + ABB[s][{ in: 0, i: 1, e: 2, den: 3 }[h]];
    const v = I4[vow(s)], e = back(s) ? "a" : "e", V = endV(s), hard = /[fstkçşhp]$/i.test(s);
    return s + "'" + (h === "in" ? (V ? "n" : "") + v + "n" : h === "i" ? (V ? "y" : "") + v : h === "e" ? (V ? "y" : "") + e : (hard ? "t" : "d") + e + "n");
  }
  function regInc(r) {
    const c = S.own[r];
    if (S.nk[r] > S.turn) return 0;
    return (occ(r) ? 0.5 : 1) * (S.inc[r] * (has(c, "e3") ? 1.1 : 1) + S.B[r][0] * 40 * (has(c, "e1") ? 1.4 : 1));
  }
  function regOil(r) {
    const c = S.own[r];
    return (occ(r) ? 0.5 : 1) * (S.oilb[r] + S.B[r][1] * 15 * (has(c, "e2") ? 1.5 : 1));
  }
  function tradeRows(c, base) {
    return TP0[c].map(([b, q]) => {
      const al = S.nr[b] > 0, w = al ? base * TRS * q * Math.min(1.3, 0.3 + 0.7 * S.nr[b] / start0(b)) * (deal(c, b) ? 1.5 : 1) * (rel(c, b) < -40 ? 0.6 : 1) : 0, st = !al ? "yok" : atWar(c, b) ? "savas" : sanc(b, c) ? "bize" : sanc(c, b) ? "biz" : "";
      return { b, w, v: st ? 0 : w, st };
    });
  }
  function sanction(a, b, on) {
    if (a === b) return false;
    if (on) {
      if (sanc(a, b) || atWar(a, b)) return false;
      if (S.pat[a] === b) S.pat[a] = -1;
      if (S.pat[b] === a) S.pat[b] = -1;
      S.sn[a + ">" + b] = S.turn;
      delete S.ta[key(a, b)];
      addRel(a, b, -15);
    } else {
      if (!sanc(a, b)) return false;
      delete S.sn[a + ">" + b];
      addRel(a, b, 8);
    }
    mkt();
    lg({ k: "ypt", c: a, d: b, w: on ? 1 : 0 });
    return true;
  }
  const sancBy = (c) => {
    const o = [];
    for (const k in S.sn) {
      const [a, b] = k.split(">").map(Number);
      if (b === c && alive(a)) o.push(a);
    }
    return o;
  };
  const TIER = ["Küçük devlet", "Bölgesel güç", "Büyük güç", "Süper güç"];
  function tierVal() {
    const v = C.map((_, c) => alive(c) ? budget(c).inc + power(c) * 1.5 : 0), t = v.slice().sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0) / 4;
    return v.map((x) => x / t);
  }
  const tiers = () => tierVal().map((x) => x >= 0.62 ? 3 : x >= 0.36 ? 2 : x >= 0.16 ? 1 : 0);
  function infRows(c) {
    const L = [], F = foes(c).length, n = sancBy(c).filter((a) => (S.tr0[a] || 0) >= 2).length, inc = S.lastInc[c] || eco0[c];
    if (F) L.push(["Savaş ekonomisi", 0.5]);
    if (S.tax[c] === 3) L.push(["Savaş vergisi", 0.6]);
    if (n) L.push(["Büyük güçlerin yaptırımı × " + n, Math.min(2.4, n * 0.8)]);
    if (S.mon[c] > inc * 5) L.push(["Boşta duran para", Math.min(1.5, 0.3 + (S.mon[c] / inc - 5) * 0.2)]);
    if (S.mon[c] < inc * 0.1 && S.turn > 3) L.push(["Boş hazine", 0.4]);
    if (S.mk.i[c] > S.mk.x[c] * 2 && S.mk.i[c] > 20) L.push(["İthalat ihracatı aşıyor", 0.3]);
    if (S.inf[c] > 0) L.push(["Piyasanın toparlanması", -(0.5 + S.inf[c] * 0.05)]);
    if (S.tax[c] === 2 && S.inf[c] > 0) L.push(["Yüksek vergi parayı çeker", -0.3]);
    return L;
  }
  function patWill(c, p) {
    if (S.pat[c] >= 0) return { no: "Zaten " + ek(S.pat[c], "in") + " koruması altında" };
    if (blocked(c, p)) return { no: "Aranızda savaş ya da yaptırım var" };
    if (S.tr0[p] < 2) return { no: "Koruyucu en az büyük güç olmalı" };
    if (S.tr0[p] <= S.tr0[c] + (p === S.me ? 1 : 0)) return { no: p === S.me ? "Sadece küçük devletler koruma ister" : "Bu kadar güçlü bir ülkeyi korumazlar" };
    if (S.thr[c] >= 60) return { no: "Tehdit değerin çok yüksek" };
    const v = rel(c, p), q = p === S.me ? 25 : 20;
    return v < q ? { no: "İlişki " + q + " olmalı, şu an " + v } : {};
  }
  function setPat(c, p) {
    if (patWill(c, p).no) return false;
    S.pat[c] = p;
    addRel(c, p, 10);
    news("deal", ek(c, "i") + " artık " + C[p].n + " koruyor", C[p].n + ", " + ek(c, "e") + " yapılacak saldırıya sessiz kalmayacağını duyurdu.", [p, c], 0);
    return true;
  }
  function endPat(c) {
    const p = S.pat[c];
    S.pat[c] = -1;
    if (p >= 0) addRel(c, p, -15);
  }
  function printMoney(c) {
    if (S.pm[c] > S.turn) return 0;
    const q = Math.round((S.lastInc[c] || eco0[c]) * 2 / 10) * 10;
    S.mon[c] += q;
    S.inf[c] = Math.min(100, S.inf[c] + 12);
    S.pm[c] = S.turn + 4;
    addSup(c, -2);
    return q;
  }
  const supF = (c) => 0.65 + 0.5 * S.sup[c] / 100;
  const stCap = (c) => 60 + 8 * regs(c).length, ADM = 6;
  const idleTax = (c, inc) => Math.max(0, (S.mon[c] - inc * 5) * 0.1);
  function budget(c) {
    let base = 0, ocI = 0, fab = 0, o1 = 0, o2 = 0, s1 = 0, s2 = 0, m1 = 0, m2 = 0, oc2 = 0;
    const cnt = Z(), bat = Z(), e3 = has(c, "e3") ? 1.1 : 1, e1 = has(c, "e1") ? 1.4 : 1, e2 = has(c, "e2") ? 1.5 : 1;
    for (let r = 0; r < N; r++) if (S.own[r] === c) {
      const k = occ(r), h = k ? 0.5 : 1, live = !(S.nk[r] > S.turn);
      if (k) oc2++;
      if (live) {
        if (k) ocI += S.inc[r] * h;
        else base += S.inc[r];
        fab += S.B[r][0] * 40 * e1 * h;
        if (isSt[r]) s1 += 10 * h;
        s2 += S.B[r][0] * 4 * h;
        if (!k) {
          const v = 1.2 + 2 * Math.sqrt(popR(r) * S.nf[c]);
          if (S.home[r] === c) m1 += v;
          else m2 += v * 0.4;
        }
      }
      o1 += S.oilb[r] * h;
      o2 += S.B[r][1] * 15 * e2 * h;
      for (let i = 0; i < NU; i++) cnt[i] += S.U[r][i] + S.D[r][i] + S.Q[r][i];
    }
    for (const o of c === S.me ? S.ord : S.xo.filter((o3) => o3.c === c)) if (o.held) o.u.forEach((n, i) => cnt[i] += n);
    for (const k in S.bt) for (const p of S.bt[k].P) if (p.c === c) p.u.forEach((n, i) => {
      cnt[i] += n;
      bat[i] += n;
    });
    const TR = tradeRows(c, base), trd = sum(TR.map((z) => z.v)), nuf = base * (S.nf[c] - 1) * 0.6, g0 = base + ocI + nuf, tr = g0 * (e3 - 1), g1 = g0 + tr + fab + trd, tx = g1 * (TAX[S.tax[c]][1] - 1), sp = (g1 + tx) * (supF(c) - 1), U = cnt.map((n, i) => n * UN[i].up), up0 = sum(U), bt = sum(bat.map((n, i) => n * UN[i].up)), lg4 = has(c, "k4") ? 0.2 : 0, adm = oc2 * ADM, up = (up0 + bt) * (1 - lg4) + adm;
    const O = cnt.map((n, i) => n * UN[i].oil), uo = sum(O), k0 = (has(c, "z1") ? 0.75 : 1) * (has(c, "e5") ? 0.5 : 1), inc0 = g1 + tx + sp, mm = (m1 + m2 + 6) * supF(c), fx = S.mk.fx[c], fh = S.mk.fh[c], bill = S.mk.i[c] * 0.1, surp = Math.max(0, S.mk.x[c] - S.mk.i[c]) * 0.08, ctp = c === S.me ? sum(S.ct.map((z) => Math.max(0, z.v))) : 0, ctn = c === S.me ? -sum(S.ct.map((z) => Math.min(0, z.v))) : 0, kor = c === S.me && patron(c) >= 0 ? g1 * 0.1 : 0, ham = c === S.me ? sum(S.pat.map((q, x) => q === c && alive(x) && !atWar(x, c) ? S.lastInc[x] * 0.1 : 0)) : 0, inc = inc0 + ham + fx + fh + surp + ctp, inf = idleTax(c, inc);
    return { inc: Math.round(inc), up: Math.round(up), net: Math.round(inc - up - inf - kor - bill - ctn), oil: Math.round(o1 + o2), use: Math.round(uo * k0), onet: Math.round(o1 + o2 - uo * k0), st: Math.round(4 + s1 + s2), mp: Math.round(mm), P: { nuf, fx, fh, bill, surp, ctp, ctn, kor, ham, trd, TR, inf, base, ocI, fab, tr, tx, sp, U, cnt, bt, lg: (up0 + bt) * lg4, adm, oc: oc2, o1, o2, O, osv: uo * (1 - k0), s1, s2, m1, m2, ms: mm - (m1 + m2 + 6) } };
  }
  function supRows(c) {
    const L = [], F = foes(c), t = TAX[S.tax[c]];
    {
      const q = S.mk.sat[c];
      if (q >= 0.8 && S.sup[c] < 85) L.push(["Mağazalar kaliteli ürünle dolu", Math.round((q - 0.7) * 7) / 10]);
      else if (q < 0.6) L.push(["Mağazalar boş, ürün yok", -Math.round((0.65 - q) * 30) / 10]);
    }
    if (c === S.me && S.wf > 0 && S.sup[c] < 92) L.push(["Sağlık ve eğitim harcaması", Math.max(0.1, Math.round(Math.min(1.2, S.wf * 6) * 10) / 10)]);
    if (S.inf[c] >= 10) L.push(["Hayat pahalılığı, enflasyon %" + Math.round(S.inf[c]), -Math.min(2.5, Math.round(S.inf[c] * 0.4) / 10)]);
    if (t[2]) L.push(["Vergi: " + t[0].toLocaleLowerCase("tr"), t[2]]);
    if (S.sup[c] > 68) L.push(["Halkın beklentisi yükseldi", -Math.round((S.sup[c] - 65) * 0.7) / 10]);
    if (F.length) {
      const st = F.some((x) => S.W[key(x, c)].a === c);
      L.push([st ? "Savaş yorgunluğu" : "Savunma savaşı", st ? -[0.4, 0.6, 0.8][S.diff] : -0.2]);
    } else if (S.sup[c] < 75) L.push(["Barış ve düzen", 1.5]);
    const k = S.cas[c];
    if (k >= 0.5) L.push(["Verilen kayıplar", -Math.min(3, Math.round(k * [0.7, 1, 1.4][S.diff]) / 10)]);
    let oc2 = 0, ls = 0;
    for (let r = 0; r < N; r++) {
      if (S.own[r] === c && S.leg[r] !== c) oc2++;
      if (S.leg[r] === c && S.own[r] !== c) ls++;
    }
    if (oc2) L.push(["İşgal yükü, " + oc2 + " bölge", -Math.min(1.5, oc2 * 0.1)]);
    if (ls) L.push(["Düşman elindeki " + ls + " bölgen", -Math.min(3, ls * 0.5)]);
    return L;
  }
  const addSup = (c, v) => {
    S.sup[c] = Math.max(0, Math.min(100, S.sup[c] + v));
  };
  const cas = (c, l) => {
    S.cas[c] += sum(l.map((n, i) => n * UN[i].mp)) / 10;
  };
  const dryU = (c, i) => S.dry[c] && UN[i].oil ? 0.5 : 1;
  const uA = (c, i) => UN[i].a * (i < 3 && has(c, "k2") ? 1.2 : 1) * (i > 2 && i < NG && has(c, "z5") ? 1.2 : 1) * dryU(c, i);
  const uD = (c, i) => UN[i].d * (i < 3 && has(c, "k2") ? 1.2 : 1) * (i > 2 && i < NG && has(c, "z3") ? 1.2 : 1) * dryU(c, i);
  const aPow = (c, u) => {
    let t = 0;
    for (let i = 0; i < NG; i++) if (u[i]) t += u[i] * uA(c, i);
    return t;
  };
  const dPow = (c, u) => {
    let t = 0;
    for (let i = 0; i < NG; i++) if (u[i]) t += u[i] * uD(c, i);
    return t;
  };
  const hPow = (u) => {
    let t = 0;
    for (let i = 0; i < NG; i++) t += u[i] * UN[i].h;
    return t;
  };
  const milS = (r) => occ(r) ? { a: 0, d: 2, h: 10 } : S.home[r] === S.own[r] ? { a: 6, d: 8, h: 40 } : { a: 3, d: 5, h: 24 };
  const FLOOR = 0.2, hit = (a, d) => Math.max(a - d, a * FLOOR);
  function hurt(u, w, dm, every) {
    u = u.slice();
    const l = Z(), lim = every ? NU : NG;
    w += dm;
    for (let g2 = 0; g2 < 4e3; g2++) {
      let b = -1, m = 0;
      for (let i = 0; i < lim; i++) if (u[i] > 0) {
        const f = u[i] / (u[i] + l[i]) + (NU - i) * 1e-4;
        if (f > m) {
          m = f;
          b = i;
        }
      }
      if (b < 0) {
        w = 0;
        break;
      }
      if (w < UN[b].h - 1e-6) break;
      w = Math.max(0, w - UN[b].h);
      u[b]--;
      l[b]++;
    }
    return { u, w, l };
  }
  function roundB(P, F) {
    const on = F.m > 0, Aa = sum(P.map((p) => aPow(p.c, p.u))), Da = sum(P.map((p) => dPow(p.c, p.u))), Ad = aPow(F.c, F.u) + (on ? F.M.a : 0), Dd = dPow(F.c, F.u) + (on ? F.M.d : 0), tA = hit(Ad, Da);
    F.H = Math.max(F.H || 0, F.m + hPow(F.u) - F.w);
    const tD = Math.min(hit(Aa, Dd), Math.max(1, F.H * 0.5));
    let dm = tD;
    const m0 = Math.min(F.m, dm);
    F.m -= m0;
    if (F.m < 1e-6) F.m = 0;
    dm = Math.max(0, dm - m0);
    const q = hurt(F.u, F.w, dm);
    F.u = q.u;
    F.w = q.w;
    const H = P.map((p) => Math.max(0.01, hPow(p.u) - p.w)), HT = sum(H), la = P.map((p, i) => {
      const z = hurt(p.u, p.w, tA * H[i] / HT);
      p.u = z.u;
      p.w = z.w;
      return z.l;
    });
    return { Aa, Da, Ad, Dd, tD, tA, ld: q.l, la };
  }
  const fallen = (F) => F.m <= 1e-6 && !gsum(F.u);
  const defSide = (r) => ({ c: S.own[r], u: all(r), w: S.w[r], m: S.mh[r], M: milS(r), H: S.bt[r] ? S.bt[r].H : 0 });
  const addU = (a, b) => a.map((v, i) => v + (b[i] || 0));
  function simB(P, F) {
    P = P.map((p) => ({ c: p.c, u: p.u.slice(), w: p.w || 0 }));
    F = { ...F, u: F.u.slice() };
    const u0 = P.map((p) => p.u.slice()), f0 = F.u.slice();
    let t = 0, q = null;
    while (t < 40) {
      const z = roundB(P, F);
      t++;
      if (!q) q = z;
      if (fallen(F) || !P.some((p) => gsum(p.u))) break;
    }
    const la = Z();
    P.forEach((p, j) => p.u.forEach((n, i) => la[i] += u0[j][i] - n));
    return { win: fallen(F) && P.some((p) => gsum(p.u)), t, la, ld: F.u.map((n, i) => f0[i] - n), A: q.Aa, D: q.Dd, Ad: q.Ad, Da: q.Da, tD: q.tD, tA: q.tA };
  }
  function forecast(c, u, y) {
    const b = S.bt[y], P = [];
    if (b) {
      for (const p of b.P) if (!atWar(p.c, c)) P.push({ c: p.c, u: p.u.slice(), w: p.w });
    }
    const m = P.find((p) => p.c === c);
    if (m) m.u = addU(m.u, u);
    else if (gsum(u)) P.push({ c, u: u.slice(), w: 0 });
    if (!P.length) return { win: false, t: 0, la: Z(), ld: Z(), A: 0, D: 0, Ad: 0, Da: 0, tD: 0, tA: 0 };
    return simB(P, defSide(y));
  }
  function stat(r) {
    const c = S.own[r], u = all(r), M2 = milS(r), on = S.mh[r] > 0;
    return { a: aPow(c, u) + (on ? M2.a : 0), d: dPow(c, u) + (on ? M2.d : 0), h: Math.max(0, hPow(u) - S.w[r]) + S.mh[r], H: hPow(u) + M2.h };
  }
  const defPow = (r) => stat(r).d;
  const take = (r, l) => {
    for (let i = 0; i < NU; i++) {
      const d = Math.min(l[i] || 0, S.D[r][i]);
      S.D[r][i] -= d;
      S.U[r][i] -= Math.min(S.U[r][i], (l[i] || 0) - d);
    }
  };
  function engage(c, from, y, u, to) {
    const d = S.own[y];
    if (d === c || !gsum(u)) return false;
    if (!atWar(c, d)) declare(c, d);
    if (S.own[y] !== d) return false;
    const b = S.bt[y];
    if (b && b.P.some((p2) => atWar(p2.c, c))) return false;
    const B = b || (S.bt[y] = { t: S.turn, P: [] });
    u = u.map((n, i) => i < NG ? n : 0);
    const p = B.P.find((p2) => p2.c === c);
    if (p) {
      if (gsum(u) >= gsum(p.u) || S.own[p.from] !== c) p.from = from;
      p.u = addU(p.u, u);
      p.to = to;
    } else B.P.push({ c, u, w: 0, from, to });
    const w = S.W[key(c, d)];
    if (w) w.last = S.turn;
    return true;
  }
  function backP(p, r) {
    if (!alive(p.c) || !sum(p.u)) return;
    const h = S.own[p.from] === p.c ? p.from : near(p.c, r);
    if (h >= 0) {
      p.u.forEach((n, i) => S.D[h][i] += n);
      S.w[h] = Math.max(S.w[h], p.w);
    }
  }
  function retreat(r, c) {
    const b = S.bt[r];
    if (!b) return false;
    const p = b.P.find((p2) => p2.c === c);
    if (!p) return false;
    b.P = b.P.filter((q) => q !== p);
    backP(p, r);
    if (!b.P.length) delete S.bt[r];
    return true;
  }
  function resolve() {
    for (const k of Object.keys(S.bt)) {
      const r = +k, b = S.bt[r];
      if (!b) continue;
      const d = S.own[r];
      b.P = b.P.filter((p) => {
        if (!alive(p.c) || !gsum(p.u)) return false;
        if (!atWar(p.c, d)) {
          backP(p, r);
          return false;
        }
        return true;
      });
      if (!b.P.length) {
        delete S.bt[r];
        continue;
      }
      const F = defSide(r), L = b.P.slice(), u0 = L.map((p) => p.u.slice()), df = F.u.slice(), q = roundB(L, F);
      take(r, q.ld);
      cas(d, q.ld);
      L.forEach((p, j) => cas(p.c, q.la[j]));
      S.w[r] = F.w;
      S.mh[r] = F.m;
      b.H = F.H;
      for (const p of L) {
        const w = S.W[key(p.c, d)];
        if (w) w.last = S.turn;
      }
      b.P = L.filter((p) => gsum(p.u) > 0);
      const win = fallen(F) && b.P.length > 0, W = win ? b.P.slice().sort((x, y) => aPow(y.c, y.u) - aPow(x.c, x.u))[0] : null;
      L.forEach((p, j) => S.ev.push({ k: "atk", f: p.from, t: r, c: p.c, d, win: win && p === W, st: win ? p === W ? 1 : 2 : gsum(p.u) ? 0 : -1, b: { A: q.Aa, D: q.Dd, Ad: q.Ad, Da: q.Da, tD: q.tD, tA: q.tA, la: q.la[j], ld: q.ld }, la: sum(q.la[j]), ld: sum(q.ld), u: u0[j], du: df, n: j, age: S.turn - b.t + 1 }));
      if (win) {
        delete S.bt[r];
        capture(W.c, r, d);
        if (S.own[r] === W.c) {
          W.u.forEach((n, i) => S.D[r][i] += n);
          S.w[r] = W.w;
          if (W.c === S.me && !S.auto && W.to !== r && W.to >= 0) S.ord.push({ k: "mv", at: r, to: W.to, u: W.u.slice(), first: 0, dec: S.own[W.to] });
        } else backP(W, r);
        for (const p of b.P) if (p !== W) backP(p, r);
      } else if (!b.P.length) delete S.bt[r];
    }
  }
  function moveTargets(r) {
    const c = S.own[r];
    return R[r].adj.filter((y) => S.own[y] === c);
  }
  function attackTargets(r) {
    const c = S.own[r], o = /* @__PURE__ */ new Map();
    for (const y of R[r].adj) if (S.own[y] !== c && !ally(S.own[y], c)) o.set(y, false);
    return o;
  }
  function path(c, from, to) {
    if (from === to) return [];
    const D = /* @__PURE__ */ new Map([[from, 0]]), pr = /* @__PURE__ */ new Map(), done = /* @__PURE__ */ new Set();
    while (true) {
      let x = -1, b = 1e9;
      for (const [k, v] of D) if (!done.has(k) && v < b) {
        b = v;
        x = k;
      }
      if (x < 0) return null;
      if (x === to) break;
      done.add(x);
      if (x !== from && x !== to && !passes(S.own[x], c) && !atWar(S.own[x], c)) continue;
      for (const y of R[x].adj) {
        if (done.has(y)) continue;
        const w = S.own[y] === c ? 1 : passes(S.own[y], c) ? 1.05 : atWar(S.own[y], c) ? 1.6 + Math.min(3, gs(all(y)) / 40) : y === to ? 1.6 : -1;
        if (w < 0) continue;
        const v = b + w;
        if (!D.has(y) || v < D.get(y)) {
          D.set(y, v);
          pr.set(y, x);
        }
      }
    }
    const o = [];
    for (let x = to; x !== from; x = pr.get(x)) o.unshift(x);
    return o;
  }
  function avail(r) {
    const u = S.U[r].slice();
    for (const o of S.ord) if (o.at === r && !o.held) o.u.forEach((n, i) => u[i] -= n);
    return u.map((n) => Math.max(0, n));
  }
  const near = (c, r) => {
    const seen = /* @__PURE__ */ new Set([r]), q = [r];
    while (q.length) {
      const x = q.shift();
      if (S.own[x] === c) return x;
      for (const y of AIR[x]) if (!seen.has(y)) {
        seen.add(y);
        q.push(y);
      }
    }
    return -1;
  };
  const oc = (o) => o.c === void 0 ? S.me : o.c;
  function sendHome(o) {
    const h = near(oc(o), o.at);
    if (h >= 0) o.u.forEach((n, i) => S.D[h][i] += n);
  }
  const stopNote = (o, h, x) => oc(o) === S.me && news("tanks", h, x, [S.me], 0);
  function takeU(o) {
    o.u.forEach((n, i) => {
      const k = o.moved ? S.D : S.U;
      const m = Math.min(n, k[o.at][i]);
      k[o.at][i] -= m;
      o.u[i] = m;
    });
  }
  function execOrders() {
    S.ord = execList(S.me, S.ord);
  }
  const spd = (c, u) => {
    let s = 9;
    u.forEach((n, i) => {
      if (n) s = Math.min(s, i < NG && (UN[i].sp === 2 || i > 2 && has(c, "k5")) ? 2 : 1);
    });
    return s;
  };
  function execList(c, ord) {
    for (const o of ord) if (o.held && !passes(S.own[o.at], c)) {
      sendHome(o);
      o.u = Z();
    }
    for (const [k, i] of [["nuk", NUK], ["mis", MIS], ["air", JET]]) for (const o of ord.filter((o2) => o2.k === k)) {
      const n = Math.min(o.u[i], S.U[o.at][i]);
      if (S.own[o.at] === c && n > 0 && hittable(c, o.to)) k === "nuk" ? doNuke(o.at, o.to) : k === "mis" ? doMis(o.at, o.to, n, o.b) : doAir(o.at, o.to, n);
    }
    ord = ord.filter((o) => o.k === "mv");
    for (const o of ord) o.moved = 0;
    for (let ps = 0; ps < 2; ps++) for (const o of ord) {
      if (o.end || ps && (!o.moved || spd(c, o.u) < 2)) continue;
      if (!sum(o.u)) {
        o.end = 1;
        continue;
      }
      const p = path(c, o.at, o.to);
      if (!p || !p.length) {
        o.end = 1;
        if (o.held) sendHome(o);
        if (p === null) stopNote(o, R[o.at].n + " ordusu durdu", R[o.to].n + " hedefine yol kalmadı.");
        continue;
      }
      const y = p[0], d = S.own[y], f = o.at;
      if (passes(d, c)) {
        if (!o.held) takeU(o);
        if (!sum(o.u)) {
          o.end = 1;
          continue;
        }
        if (d === c) {
          o.u.forEach((n, i) => S.D[y][i] += n);
          o.held = 0;
          if (y === o.to) o.end = 1;
        } else o.held = 1;
        o.at = y;
        o.moved = 1;
        S.ev.push({ k: "mv", f, t: y, c, u: o.u.slice() });
        continue;
      }
      o.end = 1;
      if (!atWar(d, c) && (o.dec !== d || treaty(c, d) && !o.first)) {
        if (o.held) sendHome(o);
        stopNote(o, R[f].n + " ordusu durdu", ek(d, "in") + " toprağına girmek için yeni emir gerekiyor.");
        continue;
      }
      o.u = o.u.map((n, i) => i < NG ? n : 0);
      if (!gsum(o.u)) {
        if (o.held) sendHome(o);
        continue;
      }
      if (!o.first && !forecast(c, o.u, y).win) {
        if (o.held) sendHome(o);
        stopNote(o, R[f].n + " ordusu durdu", R[y].n + " savunması çok güçlü. Takviye gönder ya da başka yol seç.");
        continue;
      }
      if (!o.held) takeU(o);
      if (!gsum(o.u)) continue;
      if (!engage(c, f, y, o.u, o.to)) {
        back0(o);
        stopNote(o, R[f].n + " ordusu durdu", R[y].n + " için başka bir ülke savaşıyor.");
        continue;
      }
      S.ev.push({ k: "go", f, t: y, c, d, u: o.u.slice() });
    }
    ord = ord.filter((o) => !o.end && sum(o.u));
    for (const o of ord) o.first = 0;
    return ord;
  }
  function recall(o) {
    if (o.held) sendHome(o);
  }
  function back0(o) {
    if (o.held) sendHome(o);
    else o.u.forEach((n, i) => S.D[o.at][i] += n);
  }
  function cleanOrd() {
    for (const o of S.ord) if (o.dec === void 0) o.dec = -1;
    const c = S.me, left = {};
    S.ord = S.ord.filter((o) => {
      if (o.held) {
        if (S.own[o.at] === c) {
          o.u.forEach((n, i) => S.U[o.at][i] += n);
          o.held = 0;
        } else if (!passes(S.own[o.at], c)) {
          sendHome(o);
          return false;
        } else return true;
      }
      if (S.own[o.at] !== c) return false;
      const l = left[o.at] = left[o.at] || S.U[o.at].slice();
      o.u = o.u.map((n, i) => {
        const m = Math.min(n, l[i]);
        l[i] -= m;
        return m;
      });
      return sum(o.u) > 0 && o.at !== o.to;
    });
    S.xo = S.xo.filter((o) => {
      if (!alive(o.c) || S.own[o.at] === o.c) {
        if (alive(o.c)) o.u.forEach((n, i) => S.U[o.at][i] += n);
        return false;
      }
      if (!passes(S.own[o.at], o.c)) {
        sendHome(o);
        return false;
      }
      return true;
    });
  }
  function preview(dr) {
    const bak = S;
    let e;
    try {
      S = JSON.parse(JSON.stringify({ ...bak, news: [], hist: [], ev: [], ask: [], log: [] }));
      if (dr) S.ord.push(JSON.parse(JSON.stringify(dr)));
      execOrders();
      e = { ev: S.ev, thr: S.thr[S.me] };
    } finally {
      S = bak;
    }
    return e;
  }
  function inRange(r, n) {
    const s = /* @__PURE__ */ new Map([[r, 0]]), q = [r];
    while (q.length) {
      const x = q.shift(), d = s.get(x);
      if (d >= n) continue;
      for (const y of AIR[x]) if (!s.has(y)) {
        s.set(y, d + 1);
        q.push(y);
      }
    }
    s.delete(r);
    return s;
  }
  const airRange = () => 3, misRange = () => 4, nukRange = () => 8;
  function doMove(r, to, u) {
    const c = S.own[r];
    for (let i = 0; i < NU; i++) {
      const n = Math.min(u[i] || 0, S.U[r][i]);
      S.U[r][i] -= n;
      S.D[to][i] += n;
    }
    S.ev.push({ k: "mv", f: r, t: to, c, u: u.slice() });
  }
  function capture(c, r, d, quiet) {
    S.own[r] = c;
    S.hist.push([S.turn, r, c]);
    S.U[r] = Z();
    S.D[r] = Z();
    S.Q[r] = Z();
    S.w[r] = 0;
    S.mh[r] = 0;
    if (quiet) {
      S.leg[r] = c;
      return;
    }
    if (S.home[r] === d) {
      S.lh = S.lh || {};
      S.lh[d] = (S.lh[d] || 0) + (R[r].cap ? 3 : 1);
      addSup(d, R[r].cap ? -9 : -3);
    }
    const w = S.W[key(c, d)];
    if (w) {
      w.last = S.turn;
      w.g[c] = (w.g[c] || 0) + 1;
    }
    const L = S.leg[r];
    if (L !== c && L !== d && !atWar(L, c)) {
      if (alive(L) && ally(L, c)) {
        S.own[r] = L;
        S.hist.push([S.turn, r, L]);
        if (!alive(d)) eliminate(d, c);
        return;
      }
      S.leg[r] = d;
    }
    if (S.home[r] !== c) addThreat(c, w && w.a === d ? TP.def : TP.reg);
    S.cq[c]++;
    for (let x = 0; x < K; x++) if (x !== c && x !== d && !ally(x, c) && S.home[r] !== c && nearC(x, r)) addRel(x, c, -3);
    if (!alive(d)) eliminate(d, c);
  }
  const nearC = (x, r) => R[r].adj.some((y) => S.own[y] === x);
  function eliminate(d, c) {
    {
      const T = [];
      for (const f of S.firms) if (f.c === d && c >= 0 && c !== d) {
        f.c = c;
        f.q *= 0.8;
        T.push(f.n);
      }
      if (T.length && c === S.me) news("deal", "Yeni markaların var", T.join(", ") + " artık senin yönetiminde.", [c], 1);
    }
    for (const k of Object.keys(S.W)) if (k.split("_").map(Number).includes(d)) delete S.W[k];
    for (const k of Object.keys(S.T)) if (k.split("_").map(Number).includes(d)) delete S.T[k];
    for (const x in S.coal) {
      S.coal[x].m = S.coal[x].m.filter((y) => y !== d);
    }
    delete S.coal[d];
    S.xo = S.xo.filter((o) => o.c !== d);
    for (let r = 0; r < N; r++) if (S.leg[r] === d) S.leg[r] = S.own[r];
    for (const k of Object.keys(S.bt)) {
      const b = S.bt[k];
      b.P = b.P.filter((p) => p.c !== d);
      if (!b.P.length) delete S.bt[k];
    }
    if (c >= 0) {
      addThreat(c, TP.kill);
      S.mon[c] += Math.max(0, Math.round(S.mon[d] / 2));
    }
    S.mon[d] = 0;
    news("tanks", C[d].n + " haritadan silindi", c >= 0 ? ek(c, "in") + " ilerleyişi son direnişi de kırdı. Komşu başkentler gelişmeyi kaygıyla izliyor." : "", [c, d], 1);
  }
  const foeP = (c, r) => S.bt[r] ? S.bt[r].P.filter((p) => atWar(p.c, c)) : [];
  const hittable = (c, r) => atWar(S.own[r], c) || foeP(c, r).length > 0;
  const strikeT = (c, r) => {
    if (atWar(S.own[r], c)) return { u: all(r), w: S.w[r], d: S.own[r] };
    const p = foeP(c, r)[0];
    return { u: p.u, w: p.w, d: p.c, p };
  };
  const aaK = (x) => x.u[AA] * (has(x.d, "h2") ? 1.5 : 1);
  function airCalc(c, n, to) {
    const x = strikeT(c, to), a = aaK(x), stop = Math.min(n, Math.floor(a * 0.8)), lost = Math.min(stop, Math.round(a * 0.5)), dm = (n - stop) * HIT[7] * (S.dry[c] ? 0.5 : 1), q = hurt(x.u, x.w, dm, 1);
    return { stop, lost, ld: q.l, w: q.w, dm };
  }
  function misCalc(c, n, to) {
    const x = strikeT(c, to), cap = Math.max(0, Math.floor(aaK(x) * 0.5) - (S.ic[to] || 0)), stop = Math.min(n, cap), dm = (n - stop) * HIT[8], q = hurt(x.u, x.w, dm, 1);
    return { stop, hit: n - stop, ld: q.l, w: q.w, dm };
  }
  function wound(c, to, x) {
    const t = strikeT(c, to);
    cas(t.d, x.ld);
    if (t.p) {
      t.p.u = t.p.u.map((v, i) => v - x.ld[i]);
      t.p.w = x.w;
    } else {
      take(to, x.ld);
      S.w[to] = x.w;
    }
    const w = S.W[key(c, t.d)];
    if (w) w.last = S.turn;
    return t.d;
  }
  function doAir(r, to, n) {
    const c = S.own[r], x = airCalc(c, n, to);
    S.U[r][JET] -= n;
    S.D[r][JET] += n - x.lost;
    const d = wound(c, to, x);
    if (n > x.stop && S.own[to] === d) S.bm[to] = S.turn;
    S.ev.push({ x, nn: n, k: "air", f: r, t: to, c, d, la: x.lost, ld: sum(x.ld) });
    return x;
  }
  function doMis(r, to, n, bi) {
    const c = S.own[r], x = misCalc(c, n, to);
    S.U[r][MIS] -= n;
    S.ic[to] = (S.ic[to] || 0) + x.stop;
    let d = strikeT(c, to).d;
    if (bi >= 0 && S.own[to] === d) {
      x.ld = Z();
      x.dm = 0;
      x.b = Math.min(x.hit, S.B[to][bi]);
      S.B[to][bi] -= x.b;
    } else d = wound(c, to, x);
    if (x.hit && S.own[to] === d) S.bm[to] = S.turn;
    S.ev.push({ x, nn: n, k: "mis", f: r, t: to, c, d, hit: x.hit, ld: sum(x.ld), b: x.b || 0 });
    return x;
  }
  function doNuke(r, to) {
    const c = S.own[r], d = S.own[to];
    S.U[r][NUK]--;
    const ld = all(to);
    if (S.bt[to]) {
      for (const p of S.bt[to].P) p.u.forEach((n, i) => ld[i] += n);
      delete S.bt[to];
    }
    S.U[to] = Z();
    S.D[to] = Z();
    S.Q[to] = Z();
    S.w[to] = 0;
    S.mh[to] = 0;
    const b = sum(S.B[to]);
    S.B[to] = [0, 0, 0, 0];
    S.nk[to] = S.turn + 12;
    cas(d, ld);
    addSup(d, -10);
    S.bm[to] = S.turn;
    addThreat(c, TP.nuk);
    S.cq[c]++;
    for (let x = 0; x < K; x++) if (x !== c && alive(x)) addRel(x, c, ally(x, c) ? -15 : -35);
    const w = S.W[key(c, d)];
    if (w) w.last = S.turn;
    S.ev.push({ k: "nuk", f: r, t: to, c, d, nn: 1, x: { ld, b, stop: 0, lost: 0, dm: 0 }, ld: sum(ld) });
    news("jets", C[c].n + " atom bombası attı: " + R[to].n + " yok oldu", "Tek bir bomba bütün şehri sildi. Dünya dehşet içinde, başkentlerde acil toplantılar yapılıyor.", [c, d], 2);
  }
  const bombed = (r) => S.bm[r] !== void 0 && S.bm[r] === (S.own[r] === S.me && !S.auto ? S.turn - 1 : S.turn);
  const CAPB = 6, CAPN = 2;
  const prodCap = (r) => occ(r) ? 0 : (S.B[r][2] ? CAPB : CAPN) + (has(S.own[r], "e4") ? 2 : 0);
  const prodLeft = (r) => Math.max(0, prodCap(r) - sum(S.Q[r]));
  const labs = (c) => {
    let n = 0;
    for (let r = 0; r < N; r++) if (S.own[r] === c && !occ(r)) n += S.B[r][3];
    return n;
  };
  const unlocked = (c, i) => !UN[i].t || has(c, UN[i].t);
  function canBuy(r, i, n) {
    const c = S.own[r];
    n = n || 1;
    if (occ(r)) return "İşgal altında, barış imzalanana kadar üretim yok";
    if (S.bt[r]) return "Bölgede savaş var, üretim yok";
    if (S.nk[r] > S.turn) return "Radyasyon var, üretim yok";
    if (!unlocked(c, i)) return "Önce araştır: " + TC[UN[i].t].n;
    if (prodLeft(r) < n) return "Bu bölge turda en çok " + prodCap(r) + " birlik üretir";
    if (bombed(r)) return "Bölge bombalandı, bu tur üretim yok";
    if (UN[i].base && !S.B[r][2]) return "Tank fabrikası gerekli";
    if (UN[i].lab && !labs(c)) return "Laboratuvar gerekli";
    if (S.mp[c] < UN[i].mp * n) return "İnsan gücü yetmiyor";
    if (S.st[c] < UN[i].st * n) return "Çelik yetmiyor";
    if (S.mon[c] < uc(c, i) * n) return "Para yetmiyor";
    return "";
  }
  const lg = (e) => {
    S.log.push({ n: S.turn, ...e });
    if (S.log.length > 700) S.log.splice(0, S.log.length - 700);
  };
  function buy(r, i, n) {
    if (canBuy(r, i, n)) return false;
    if (S.own[r] === S.me || atWar(S.own[r], S.me)) {
      const z = S.log[S.log.length - 1];
      if (z && z.k === "buy" && z.t === r && z.i === i && z.n === S.turn) z.q += n;
      else lg({ k: "buy", c: S.own[r], t: r, i, q: n });
    }
    S.mon[S.own[r]] -= uc(S.own[r], i) * n;
    S.mp[S.own[r]] -= UN[i].mp * n;
    S.st[S.own[r]] -= UN[i].st * n;
    S.Q[r][i] += n;
    return true;
  }
  const bCost = (c, i) => {
    if (i !== 0 && i !== 3) return Math.round(BD[i].cost * (1 + S.inf[c] / 100) / 10) * 10;
    let n = 0;
    for (let r = 0; r < N; r++) if (S.own[r] === c) n += S.B[r][i];
    return Math.round(BD[i].cost * (1 + n * (i ? 0.5 : 0.17)) * (1 + S.inf[c] / 100) / 10) * 10;
  };
  function canBuild(r, i) {
    const c = S.own[r];
    if (occ(r)) return "İşgal altında";
    if (S.nk[r] > S.turn) return "Radyasyon";
    if (S.B[r][i] >= BD[i].max) return "En üst seviyede";
    if (i === 1 && !R[r].t.includes("O")) return "Bu bölgede petrol yok";
    if (S.mon[c] < bCost(c, i)) return "Para yetmiyor";
    return "";
  }
  function build(r, i) {
    if (canBuild(r, i)) return false;
    S.mon[S.own[r]] -= bCost(S.own[r], i);
    S.B[r][i]++;
    return true;
  }
  function techState(c, t) {
    if (has(c, t)) return "done";
    if (S.res[c] && S.res[c].t === t) return "now";
    const n = +t[1];
    return n === 1 || has(c, t[0] + (n - 1)) ? "open" : "lock";
  }
  function research(c, t) {
    const i = +t[1] - 1;
    if (t === "h5" && !labs(c)) return false;
    if (S.res[c] || techState(c, t) !== "open" || S.mon[c] < TCOST[i]) return false;
    S.mon[c] -= TCOST[i];
    S.res[c] = { t, left: TT[i] };
    return true;
  }
  const patron = (b) => {
    const p = S.pat[b];
    return p >= 0 && p !== b && alive(p) ? p : -1;
  };
  function guard(a, b) {
    const p = patron(b);
    if (p < 0 || p === a || atWar(p, a) || ally(p, a)) return;
    if (p === S.me) {
      S.ask.push({ k: "koru", a: b, b: a });
      return;
    }
    sanction(p, a, true);
    addRel(p, a, -20);
    news("summit", C[p].n + " " + ek(b, "i") + " koruyor: " + ek(a, "e") + " yaptırım", ek(p, "in") + " koruması altındaki ülkeye saldırıldı. Bütün ticaret durduruldu, elçiler geri çağrıldı.", [p, a, b], a === S.me ? 2 : 1);
    if (!(treaty(p, a) && rel(p, a) > 0) && foes(p).length < 2 && rnd() < (b === S.me ? 0.6 : a === S.me ? [0.08, 0.2, 0.4][S.diff] : 0.12)) declare(p, a, "ally");
  }
  function declare(a, b, why) {
    if (a === b || atWar(a, b) || !alive(a) || !alive(b)) return;
    for (const k of [a + ">" + b, b + ">" + a]) delete S.A[k];
    S.dp = S.dp.filter((d) => !(d.x === a && b === S.me) && !(d.x === b && a === S.me));
    const t = treaty(a, b);
    if (t) {
      delete S.T[key(a, b)];
      if (!why || t.k === "ally") {
        addThreat(a, TP.brk);
        for (let x = 0; x < K; x++) if (x !== a) addRel(a, x, -12);
        news("summit", C[a].n + " anlaşmayı bozdu", ek(b, "e") + " verilen söz tutulmadı. Diğer ülkeler artık " + ek(a, "e") + " daha az güveniyor.", [a, b], 1);
      }
    }
    lg({ k: "svs", c: a, d: b, w: why || "" });
    S.W[key(a, b)] = { a: why === "coal" || why === "ally" ? b : a, t: S.turn, last: S.turn, g: {} };
    setRel(a, b, Math.min(rel(a, b), -60));
    if (!why || why === "call") addThreat(a, TP.war);
    if (!why || why === "call") news("tanks", C[a].n + ", " + ek(b, "e") + " savaş ilan etti", "Birlikler sınırı geçmeye hazırlanıyor. Tarafsız ülkeler itidal çağrısı yaptı.", [a, b], 1);
    if (why === "ally") news("tanks", C[a].n + " müttefikinin yanında savaşa girdi", "Hedefte " + C[b].n + " var. Savaş genişliyor.", [a, b], 1);
    if (b === S.me && !S.auto && sum(S.bp) && S.bp[4] < 40 && !S.bpo && !S.ask.some((q) => q.k === "sef")) S.ask.push({ k: "sef", a });
    delete S.ta[key(a, b)];
    if (S.pat[b] === a) S.pat[b] = -1;
    if (S.pat[a] === b) S.pat[a] = -1;
    if (!why || why === "call") guard(a, b);
    if (why !== "ally") {
      for (const x of allies(b)) if (x !== a && !atWar(x, a) && !ally(x, a)) {
        if (x === S.me) S.ask.push({ k: "ally", a: b, b: a });
        else if (rel(x, b) > 10 && power(x) * 2.2 > power(a) - power(b) * 0.7 && rnd() < 0.8) declare(x, a, "ally");
      }
    }
  }
  function truce(a, b) {
    for (let r = 0; r < N; r++) {
      const o = S.own[r], l = S.leg[r];
      if (o === a && l === b || o === b && l === a) {
        S.leg[r] = o;
        addSup(o, 2);
        addSup(l, -1);
        lg({ k: "dvr", c: o, d: l, t: r });
      }
    }
    for (const k of Object.keys(S.bt)) {
      const o = S.own[k];
      if (o === a) retreat(+k, b);
      else if (o === b) retreat(+k, a);
    }
    lg({ k: "brs", c: a, d: b });
    delete S.W[key(a, b)];
    S.T[key(a, b)] = { k: "nap", u: S.turn + 8 };
    setRel(a, b, Math.max(-25, rel(a, b) + 25));
    for (const x of [[a, b], [b, a]]) {
      const q = S.coal[x[0]];
      if (q) q.m = q.m.filter((y) => y !== x[1]);
    }
  }
  function peaceWill(ai, f) {
    const w = S.W[key(ai, f)];
    if (!w) return -99;
    const p = Math.log2(power(f) / power(ai)), lost = (w.g[f] || 0) - (w.g[ai] || 0), dur = S.turn - w.t;
    let v = 11 * p + 5 * lost + Math.min(22, dur * 2) - 14 + (S.turn - Math.max(w.last || w.t, w.t) > 6 ? Math.min(40, (S.turn - Math.max(w.last || w.t, w.t) - 6) * 4) : 0);
    const q = S.coal[f];
    if (q && q.m.includes(ai)) v += S.thr[f] > TH.calm ? -20 : 20;
    const idl = S.turn - Math.max(w.last || w.t, w.t);
    return idl > 14 ? Math.max(v, 12) : v;
  }
  const jtMem = (c) => S.jt && S.jt.m.includes(c) && alive(S.jt.t);
  const jtAcc = (M2, u) => {
    for (const k in S.A) {
      const [x, y] = k.split(">").map(Number);
      if (y === M2[0] && S.A[k] > S.turn && !M2.includes(x)) for (const b of M2) S.A[x + ">" + b] = Math.max(S.A[x + ">" + b] || 0, S.A[k]);
    }
    for (const a of M2) for (const b of M2) if (a !== b) S.A[a + ">" + b] = Math.max(S.A[a + ">" + b] || 0, u);
  };
  const jtFoe = (t) => power(t) + sum(allies(t).map(power)) * 0.6;
  function jointPlan(t, M2) {
    const c = S.me, old = { ...S.A }, all2 = [c, ...M2], us = sum(all2.map(power)), en = jtFoe(t);
    jtAcc(all2, S.turn + 2);
    const q = en / Math.max(1, us), L = M2.map((x) => {
      let no = "";
      if (!ally(x, c)) no = "Müttefikin değil";
      else if (atWar(x, t)) return { x, p: 0, on: 1 };
      else if (ally(x, t)) no = C[t].n + " ile de müttefik";
      else if (treaty(x, t)) no = C[t].n + " ile saldırmazlığı var";
      else if (!reachVia(x, t)) no = "Hedefe ulaşan yolu yok";
      else if (q > 2.2) no = "Güç yetmez, daha çok müttefik lazım";
      else if (S.pat[x] === t && rel(x, c) < 55) no = C[t].n + " koruması altında, ilişki 55 olmalı";
      if (no) return { x, no };
      return { x, p: Math.round(budget(x).inc * (0.7 + Math.max(0, q - 0.7) * 0.8) * (1 - rel(x, c) / 170) * (S.pat[x] === t ? 1.6 : 1) / 10) * 10 };
    });
    const me = reachVia(c, t);
    S.A = old;
    return { L, us, en, q, me, cost: sum(L.map((z) => z.p || 0)), ok: L.length > 0 && L.every((z) => !z.no) && me };
  }
  function wayTo(t) {
    const c = S.me, old = S.A, q = [];
    for (let x = 0; x < K; x++) if (x !== c && x !== t && alive(x) && !passes(x, c) && !atWar(x, c)) {
      S.A = { ...old, [x + ">" + c]: S.turn + 9 };
      if (reachVia(c, t)) q.push(x);
    }
    S.A = old;
    return q.sort((a, b) => rel(b, c) - rel(a, c));
  }
  function jointWar(t, M2) {
    const c = S.me, P = jointPlan(t, M2);
    if (!P.ok || S.mon[c] < P.cost) return false;
    for (const z of P.L) {
      S.mon[c] -= z.p;
      S.mon[z.x] += z.p;
      if (S.pat[z.x] === t) S.pat[z.x] = -1;
    }
    S.jt = { t, m: [c, ...M2], s: S.turn };
    jtAcc(S.jt.m, S.turn + 6);
    if (!atWar(c, t)) declare(c, t);
    for (const x of M2) if (alive(x) && !atWar(x, t) && !ally(x, t)) declare(x, t, "call");
    for (const x of M2) addRel(x, c, 10);
    news("summit", [c, ...M2].map((x) => C[x].n).join(", ") + " birlikte savaşta", "Ortak cephe " + ek(t, "e") + " karşı kuruldu. Müttefik ordular birbirinin toprağından geçebilecek.", [c, t, ...M2], 2);
    return true;
  }
  function mobil() {
    S.gs = S.gs || {};
    for (let c = 0; c < K; c++) {
      if (!alive(c) || !foes(c).length || S.gs[c] > S.turn) continue;
      let l = 0, h = 0;
      const my = [];
      for (let r = 0; r < N; r++) if (S.home[r] === c && S.leg[r] === c) {
        h++;
        if (S.own[r] !== c) l++;
        else if (!S.bt[r]) my.push(r);
      }
      if (l < 2 || l * 6 < h || !my.length) continue;
      S.gs[c] = S.turn + 30;
      const n = Math.max(4, Math.round(Math.sqrt(popC(c)) * (c === S.me ? 3 : [2, 3.5, 5][S.diff]))), F = my.filter((r) => R[r].adj.some((y) => atWar(S.own[y], c))), T = F.length ? F : my;
      for (let i = 0; i < n; i++) S.D[T[i % T.length]][0]++;
      addSup(c, 6);
      if (c === S.me || atWar(c, S.me) || SUPER.includes(c)) news("crowd", C[c].n + " genel seferberlik ilan etti", "İşgale karşı " + n + " gönüllü birlik cepheye koştu. Anavatanını savunan halk kolay pes etmez.", [c], c === S.me || atWar(c, S.me) ? 2 : 0);
    }
  }
  function jointStep() {
    const j = S.jt;
    if (!j) return;
    j.m = j.m.filter((x) => alive(x) && atWar(x, j.t));
    if (!alive(j.t) || !j.m.includes(S.me) || j.m.length < 2) {
      S.jt = null;
      return;
    }
    jtAcc(j.m, S.turn + 3);
  }
  const regVal = (r, ai) => S.home[r] === ai ? 30 : 22;
  function peaceScore(ai, f, o) {
    return peaceWill(ai, f) + o.mon / Math.max(120, budget(ai).inc) * 14 + sum(o.give.map((r) => regVal(r, ai))) - sum(o.take.map((r) => regVal(r, ai)));
  }
  function handover(r, to) {
    const from = S.own[r];
    lg({ k: "dvr", c: to, d: from, t: r });
    const u = all(r), seen = /* @__PURE__ */ new Set([r]), q = [r];
    let h = -1;
    while (q.length && h < 0) {
      const x = q.shift();
      for (const y of AIR[x]) if (!seen.has(y)) {
        seen.add(y);
        if (S.own[y] === from) {
          h = y;
          break;
        }
        q.push(y);
      }
    }
    if (h >= 0) u.forEach((n, i) => S.D[h][i] += n);
    capture(to, r, from, true);
    S.D[r][0] = 1;
    if (!alive(from)) eliminate(from, -1);
  }
  function makePeace(ai, f, o) {
    for (const r of o.give) {
      handover(r, ai);
      if (S.home[r] !== f) addThreat(f, -TP.ret);
    }
    for (const r of o.take) {
      handover(r, f);
      if (S.home[r] !== f) addThreat(f, TP.def);
    }
    S.mon[f] -= o.mon;
    S.mon[ai] += o.mon;
    truce(ai, f);
    news("deal", C[f].n + " ile " + C[ai].n + " barış imzaladı", "Taraflar 8 tur boyunca birbirine saldırmamayı kabul etti.", [ai, f], 1);
  }
  const trust = (a, b) => {
    const t = S.T[key(a, b)], d = S.ta[key(a, b)];
    return Math.max(t && t.k === "nap" ? 10 - (t.u - S.turn) : -1, d > S.turn ? 20 - (d - S.turn) : -1, (S.frd || {})[a] ? 9 : -1);
  };
  function allyWill(ai, c) {
    if (atWar(ai, c)) return [-1, "Savaştasınız"];
    if (ally(ai, c)) return [-1, "Zaten müttefiksiniz"];
    if (S.thr[c] >= TH.meet) return [-1, "Tehdit değerin çok yüksek"];
    if (allies(ai).length >= 3) return [-1, "Yeterince müttefiki var"];
    if (allies(c).length >= 4) return [-1, "En çok 4 müttefikin olabilir"];
    const need = 40 + Math.max(0, S.thr[c] - 40) / 3;
    if (rel(ai, c) >= need && c === S.me && trust(ai, c) < 5) return [-1, trust(ai, c) < 0 ? "Önce saldırmazlık ya da ticaret anlaşması yapın" : "Anlaşmanız çok yeni, " + (5 - trust(ai, c)) + " tur sonra"];
    return rel(ai, c) >= need ? [1, "Kabul eder"] : [-1, "İlişki en az " + Math.round(need) + " olmalı"];
  }
  function napWill(ai, c) {
    if (atWar(ai, c)) return [-1, "Savaştasınız"];
    if (treaty(ai, c)) return [-1, "Zaten anlaşmanız var"];
    const need = S.thr[c] >= TH.meet ? 45 : 5;
    return rel(ai, c) >= need ? [1, "Kabul eder"] : [-1, "İlişki en az " + need + " olmalı"];
  }
  function pact(a, b, k) {
    S.T[key(a, b)] = { k, u: k === "nap" ? S.turn + 10 : 0 };
    addRel(a, b, k === "ally" ? 15 : 5);
    news("deal", C[a].n + " ile " + C[b].n + (k === "ally" ? " ittifak kurdu" : " saldırmazlık imzaladı"), k === "ally" ? "İki ülke saldırı halinde birbirine destek verecek." : "Anlaşma 10 tur geçerli olacak.", [a, b], 0);
  }
  function accWill(x, c) {
    if (atWar(x, c)) return { no: "Savaştasınız" };
    if (ally(x, c)) return { no: "Müttefiksiniz, izin zaten var" };
    if (access(x, c)) return { no: S.A[x + ">" + c] - S.turn + " tur daha geçerli" };
    if (S.thr[c] >= TH.meet) return { no: "Tehdit değerin çok yüksek" };
    const v = rel(x, c);
    if (v < -15) return { no: "İlişki en az -15 olmalı" };
    return { p: v >= 25 ? 0 : Math.round(budget(x).inc * (0.35 + (25 - v) / 60) / 10) * 10 };
  }
  const giveAcc = (x, c) => {
    S.A[x + ">" + c] = S.turn + 20;
    news("deal", C[x].n + ", " + ek(c, "e") + " geçiş izni verdi", "Ordular 20 tur boyunca bu topraklardan geçebilir.", [x, c], 0);
  };
  function buyAcc(x, c) {
    const w = accWill(x, c);
    if (w.no || S.mon[c] < w.p) return false;
    S.mon[c] -= w.p;
    S.mon[x] += w.p;
    giveAcc(x, c);
    return true;
  }
  function openAcc(c, x) {
    if (atWar(x, c) || ally(x, c) || access(c, x)) return false;
    giveAcc(c, x);
    addRel(c, x, 5);
    return true;
  }
  const spying = (x) => (S.sp[x] || 0) > S.turn;
  const spyCost = (x, t) => Math.round((60 + budget(x).inc * 0.22) * (t > 5 ? 1.7 : 1) / 10) * 10;
  function spy(x, t) {
    const p = spyCost(x, t);
    if (S.mon[S.me] < p || !alive(x) || x === S.me) return false;
    S.mon[S.me] -= p;
    S.sp[x] = Math.max(S.turn, S.sp[x] || 0) + t;
    return true;
  }
  function vision() {
    const m = S.me, V = new Uint8Array(N);
    for (const k in S.bt) if (S.bt[k].P.some((p) => p.c === m || ally(p.c, m))) V[k] = 1;
    for (let r = 0; r < N; r++) {
      const c = S.own[r];
      if (c === m || ally(c, m) || spying(c)) V[r] = 1;
      if (c === m) for (const y of R[r].adj) V[y] = 1;
    }
    for (const o of S.ord) if (o.held) {
      V[o.at] = 1;
      for (const y of R[o.at].adj) V[y] = 1;
    }
    if (has(m, "h2")) {
      const B = [];
      for (let r = 0; r < N; r++) if (S.own[r] !== m && R[r].adj.some((y) => S.own[y] === m)) B.push(r);
      for (const r of B) for (const y of R[r].adj) V[y] = 1;
    }
    return V;
  }
  const DP = { turns: 10, per: 2, max: 3 };
  function envoy(x, c) {
    if (atWar(x, c) || S.dp.length >= DP.max || S.dp.some((d) => d.x === x) || rel(x, c) >= 100) return false;
    S.dp.push({ x, left: DP.turns });
    return true;
  }
  function ranking() {
    const L = [];
    for (let c = 0; c < K; c++) if (alive(c)) {
      const b = budget(c);
      L.push({ c, t: S.tech[c].reduce((a, k) => a + +k[1], 0), m: popC(c), x: Math.round(S.mk.x[c]), p: Math.round(power(c)), e: b.inc, o: b.oil, n: regs(c).length });
    }
    const m = (k) => Math.max(...L.map((z) => z[k]));
    const P = m("p"), I = m("e"), M2 = m("n");
    for (const z of L) z.s = Math.round(z.p / P * 400 + z.e / I * 350 + z.n / M2 * 250);
    return L.sort((a, b) => b.s - a.s);
  }
  function endAlly(a, b) {
    delete S.T[key(a, b)];
    addRel(a, b, -20);
    news("deal", C[a].n + " ile " + C[b].n + " ittifakı sona erdi", "", [a, b], 0);
  }
  function reach(a, b) {
    for (let r = 0; r < N; r++) if (S.own[r] === a) {
      for (const y of R[r].adj) if (S.own[y] === b) return true;
    }
    return false;
  }
  function callPrice(x, y, c) {
    if (atWar(x, y)) return { no: "Zaten savaşıyorlar" };
    if (x === y) return { no: "" };
    if (atWar(x, c)) return { no: "Sizinle savaşta" };
    if (treaty(x, y)) return { no: "Aralarında anlaşma var" };
    if (rel(x, c) < -20) return { no: "İlişkiniz kötü" };
    if (!reachVia(x, y)) {
      const k = x + ">", own = c + ">" + x, old = S.A[own];
      S.A[own] = S.turn + 9;
      const via = reachVia(x, y);
      if (old === void 0) delete S.A[own];
      else S.A[own] = old;
      return { no: via ? "Önce ona geçiş izni ver" : "Birbirlerine ulaşamıyorlar" };
    }
    const q = power(y) / (power(x) + (atWar(y, c) ? power(c) * 0.8 + sum(foes(y).filter((f) => f !== c && f !== x).map(power)) * 0.6 : 0));
    if (q > 1.8) return { no: atWar(y, c) ? "Birlikte bile yetmez" : "Rakip çok güçlü, önce sen savaşa gir" };
    return { p: Math.round(budget(x).inc * (1.6 + Math.max(0, q - 0.5) * 2) * (1 - rel(x, c) / 160) * (ally(x, c) ? 0.5 : 1) / 10) * 10 };
  }
  const stPrice = (x, c) => Math.round((7.5 - rel(x, c) / 50 - (has(c, "e3") ? 0.7 : 0)) * 10) / 10;
  function tradeSt(x, c, q) {
    if ((S.tr[x] || 0) >= 2) return "Bu tur yeterince ticaret yaptınız";
    if (blocked(x, c)) return atWar(x, c) ? "Savaştasınız" : "Aranızda yaptırım var";
    if (rel(x, c) < -30) return "İlişkiniz çok kötü";
    const v = q > 0 ? Math.round(q * stPrice(x, c)) : -Math.round(-q * 4);
    if (q > 0) {
      if (S.st[x] < q + 40) return "Satacak çeliği yok";
      if (S.mon[c] < v) return "Paran yetmiyor";
    } else {
      if (S.st[c] < -q) return "Çeliğin yetmiyor";
      if (S.mon[x] < -v) return "Parası yetmiyor";
    }
    S.mon[c] -= v;
    S.mon[x] += v;
    S.st[c] += q;
    S.st[x] -= q;
    S.tr[x] = (S.tr[x] || 0) + 1;
    addRel(x, c, 2);
    return "";
  }
  const oilPrice = (x, c) => Math.round((5.5 - rel(x, c) / 60 - (has(c, "e3") ? 0.5 : 0)) * 10) / 10;
  function trade(x, c, q) {
    if ((S.tr[x] || 0) >= 2) return "Bu tur yeterince ticaret yaptınız";
    if (blocked(x, c)) return atWar(x, c) ? "Savaştasınız" : "Aranızda yaptırım var";
    if (rel(x, c) < -30) return "İlişkiniz çok kötü";
    const p = oilPrice(x, c);
    if (q > 0) {
      if (S.oil[x] < q + 40) return "Satacak petrolü yok";
      if (S.mon[c] < Math.round(q * p)) return "Paran yetmiyor";
    } else {
      if (S.oil[c] < -q) return "Petrolün yetmiyor";
      if (S.mon[x] < Math.round(-q * 3.5)) return "Parası yetmiyor";
    }
    const t = q > 0 ? Math.round(q * p) : -Math.round(-q * 3.5);
    S.mon[c] -= t;
    S.mon[x] += t;
    S.oil[c] += q;
    S.oil[x] -= q;
    S.tr[x] = (S.tr[x] || 0) + 1;
    addRel(x, c, 2);
    return "";
  }
  function gift(x, c, m) {
    if (S.mon[c] < m) return "Paran yetmiyor";
    if ((S.gf[x] || 0) >= 2) return "Bu tur yeterince yardım yaptın";
    S.gf[x] = (S.gf[x] || 0) + 1;
    S.mon[c] -= m;
    S.mon[x] += m;
    S.gt = S.gt || {};
    const gz = S.gt[x] || 0;
    S.gt[x] = gz + 1;
    addRel(x, c, Math.max(1, Math.round(Math.min(12, m / Math.max(120, budget(x).inc) * 16) / (1 + gz * 0.35))));
    return "";
  }
  function reachVia(x, y) {
    const q = regs(x), seen = new Set(q);
    while (q.length) {
      const r = q.pop(), L = R[r].adj;
      for (const z of L) if (!seen.has(z)) {
        if (S.own[z] === y) return true;
        if (passes(S.own[z], x)) {
          seen.add(z);
          q.push(z);
        }
      }
    }
    return false;
  }
  function expedition(c, F) {
    const my = regs(c).map((r) => [r, gs(S.U[r])]).filter((x) => x[1] >= (jtMem(c) ? 10 : 8)).sort((a, b) => b[1] - a[1]).slice(0, jtMem(c) ? 5 : 2);
    if (!my.length || S.xo.filter((o) => o.c === c).length > (jtMem(c) ? 7 : 3)) return;
    const T = [];
    for (const f of F) if (reachVia(c, f)) for (const r of regs(f)) T.push(r);
    if (!T.length) return;
    for (const [r] of my) {
      let b = null, bp = null;
      for (const t of T.map((t2) => [t2, Math.hypot(R[t2].x - R[r].x, R[t2].y - R[r].y)]).sort((a, z) => a[1] - z[1]).slice(0, 3)) {
        const p = path(c, r, t[0]);
        if (p && p.length && (!bp || p.length < bp.length)) {
          bp = p;
          b = t[0];
        }
      }
      if (b === null) continue;
      const u = S.U[r], k = u.map((n, i) => i < NG ? n : 0);
      if (k[0]) k[0]--;
      if (gsum(k)) {
        const o = { k: "mv", c, at: r, to: b, u: k, dec: -1 };
        S.xo.push(...execList(c, [o]));
      }
    }
  }
  function neighC(c) {
    const s = /* @__PURE__ */ new Set();
    for (let r = 0; r < N; r++) if (S.own[r] === c) {
      for (const y of R[r].adj) if (S.own[y] !== c) s.add(S.own[y]);
    }
    return [...s];
  }
  function aiTurn(c) {
    var _a;
    let my = regs(c);
    if (!my.length) return;
    const F = foes(c), smart = S.diff, b = budget(c);
    const xs = S.xo.filter((o) => o.c === c);
    if (xs.length) S.xo = S.xo.filter((o) => o.c !== c).concat(execList(c, xs));
    my = regs(c);
    if (!my.length) return;
    if (S.oil[c] < 25 && S.mon[c] > 300) {
      S.oil[c] += 40;
      S.mon[c] -= 220;
    } else if (S.oil[c] > 400) {
      S.oil[c] -= 120;
      S.mon[c] += 360;
    }
    if (S.st[c] < 20 && S.mon[c] > 500) {
      S.st[c] += 20;
      S.mon[c] -= 170;
    }
    S.tax[c] = S.sup[c] < 45 ? 0 : foes(c).length && S.sup[c] > 62 ? 2 : 1;
    S.mon[c] = Math.min(S.mon[c], b.inc * [5, 8, 11][S.diff]);
    if (!F.length && S.turn > 10 && S.thr[c] < 60 && Object.keys(S.W).length < [2, 3, 6][S.diff] && rnd() < S.ag[c] * [0.016, 0.026, 0.07][S.diff]) {
      const p = power(c);
      const t = neighC(c).filter((x) => !(patron(x) >= 0 && patron(x) !== c && (ally(patron(x), c) || power(patron(x)) > p * 0.8 && rnd() < 0.75)) && !treaty(x, c) && rel(x, c) < 25 && p > power(x) * [2.1, 1.9, 1.5][smart] && (x !== S.me || S.turn > 10 && rnd() < [0.1, 0.25, 0.7][S.diff] * (power(x) < p * 0.3 ? [1.5, 2.4, 1.4][S.diff] : 1))).sort((x, y) => rel(x, c) + power(x) / p * 60 - (rel(y, c) + power(y) / p * 60));
      if (t.length) {
        declare(c, t[0]);
        F.push(t[0]);
      }
    }
    const war = F.length > 0, contact = /* @__PURE__ */ new Map();
    for (const r of my) {
      let e = 0;
      for (const y of attackTargets(r).keys()) e = Math.max(e, atWar(S.own[y], c) ? gs(all(y)) + 3 : war ? 0 : Math.min(8, gs(all(y)) * 0.2));
      for (const p of foeP(c, r)) e = Math.max(e, gs(p.u) * 1.4 + 4);
      if (e > 0) contact.set(r, e);
    }
    if (war && ![...contact.keys()].some((r) => [...attackTargets(r).keys()].some((y) => atWar(S.own[y], c)))) expedition(c, F);
    if (war) for (const r of my) {
      for (const [k, i] of [["nuk", NUK], ["mis", MIS], ["air", JET]]) {
        const n = S.U[r][i];
        if (!n) continue;
        let best = null, bv = 0;
        const G = inRange(r, k === "nuk" ? 8 : k === "mis" ? 4 : 3);
        G.set(r, 0);
        for (const y of G.keys()) if (hittable(c, y)) {
          if (k === "nuk") {
            if (S.own[y] === c || S.nk[y] || !smart) continue;
            const v2 = gs(all(y)) + sum(S.B[y]) * 8;
            if (v2 > 70 && v2 > bv) {
              bv = v2;
              best = y;
            }
            continue;
          }
          const x = k === "mis" ? misCalc(c, n, y) : airCalc(c, n, y);
          let v = sum(x.ld.map((q, j) => q * UN[j].p)) + Math.min(6, x.dm * 0.05) - (x.lost || 0) * 8;
          if (S.bt[y]) v *= 1.6;
          if (v > bv) {
            bv = v;
            best = y;
          }
        }
        if (best !== null && bv >= (k === "mis" ? 6 : 3)) k === "nuk" ? doNuke(r, best) : k === "mis" ? doMis(r, best, n, -1) : doAir(r, best, n);
      }
    }
    if (war) {
      const T = /* @__PURE__ */ new Map();
      for (const r of regs(c)) {
        if (S.bt[r] || !gsum(S.U[r])) continue;
        for (const y of attackTargets(r).keys()) if (atWar(S.own[y], c)) {
          if (!T.has(y)) T.set(y, []);
          T.get(y).push(r);
        }
      }
      const L = [...T].map(([y, q]) => [y, q, (S.leg[y] === c ? 2 : 1) * (regInc(y) + S.B[y][2] * 40 + 20) - gs(all(y)) * 1.5 + (S.bt[y] ? 25 : 0)]).sort((a, b2) => b2[2] - a[2]);
      for (const [y, src] of L) {
        if (S.bt[y] && S.bt[y].P.some((p) => atWar(p.c, c))) continue;
        const A = src.map((r) => {
          const u2 = S.U[r].map((n2, i) => i < NG ? n2 : 0);
          if (u2[0] && gsum(u2) > 1) u2[0]--;
          return [r, u2, gs(u2)];
        }).filter((x) => gsum(x[1])).sort((a, b2) => b2[2] - a[2]);
        if (!A.length) continue;
        const ok = (u2, t) => {
          const e = forecast(c, u2, y);
          return e.win && e.t <= t && gs(e.la) <= gs(u2) * [0.3, 0.4, 0.5][smart] + 3;
        };
        let u = Z(), n = 0, go = 0;
        const mt = [5, 6, 8][smart];
        for (const x of A) {
          u = addU(u, x[1]);
          n++;
          if (ok(u, n < A.length ? 3 : mt)) {
            go = 1;
            break;
          }
        }
        if (!go) continue;
        for (const [r, v] of A.slice(0, n)) {
          v.forEach((q, i) => S.U[r][i] -= q);
          if (!engage(c, r, y, v, y)) v.forEach((q, i) => S.U[r][i] += q);
          else S.ev.push({ k: "go", f: r, t: y, c, d: S.own[y], u: v });
        }
      }
      for (const k of Object.keys(S.bt)) {
        const p = S.bt[k].P.find((p2) => p2.c === c);
        if (p && !forecast(c, Z(), +k).win && rnd() < 0.75) retreat(+k, c);
      }
    }
    my = regs(c);
    const dv = (r) => gs(all(r)) + (occ(r) ? 0 : 3);
    let foc = -1, fv = -1e9;
    if (war) for (const [r] of contact) {
      if (S.own[r] !== c) continue;
      for (const y of attackTargets(r).keys()) if (atWar(S.own[y], c)) {
        let near2 = gs(all(r));
        for (const z of R[r].adj) if (S.own[z] === c) near2 += gs(all(z)) * 0.6;
        const v = near2 - gs(all(y)) * 1.3 + regInc(y) * 0.05 + (S.leg[y] === c ? 8 : 0);
        if (v > fv) {
          fv = v;
          foc = r;
        }
      }
    }
    if (contact.size || war) for (const r of my) {
      const U = S.U[r];
      if (!sum(U) || S.bt[r]) continue;
      if ((contact.get(r) || 0) > 0) {
        if (!war || r === foc) continue;
        const need = (contact.get(r) || 0) * 1.1, spare = dv(r) - need;
        if (spare <= 2) continue;
        const f = Math.min(1, spare / Math.max(1, gs(all(r)))), u = U.map((n, i) => i < NG ? Math.floor(n * f) : 0);
        if (gsum(u) < 1) continue;
        const mt = moveTargets(r), w = mt.filter((y) => (contact.get(y) || 0) > dv(y) * 1.1).sort((x, y) => contact.get(y) - dv(y) - (contact.get(x) - dv(x)))[0];
        if (w !== void 0 && y0(w, r)) doMove(r, w, u);
        else if (mt.includes(foc)) doMove(r, foc, u);
        continue;
      }
      const seen = /* @__PURE__ */ new Map([[r, null]]), q = [r];
      let goal2 = null;
      while (q.length && goal2 === null) {
        const x = q.shift();
        for (const y of R[x].adj) if (!seen.has(y) && S.own[y] === c) {
          seen.set(y, x);
          if (contact.get(y) > 0) {
            goal2 = y;
            break;
          }
          q.push(y);
        }
      }
      if (goal2 === null) continue;
      const path2 = [goal2];
      while (seen.get(path2[0]) !== r && seen.get(path2[0]) != null) path2.unshift(seen.get(path2[0]));
      const to = path2[0];
      if (to !== void 0) {
        const u = U.slice();
        if (u[0] > 1) u[0]--;
        else if (sum(u) === 1) continue;
        u[MIS] = u[NUK] = 0;
        if (!war) u[JET] = 0;
        if (sum(u)) doMove(r, to, u);
      }
    }
    const pot = (x) => power(x) + Math.min(S.mon[x], budget(x).inc * 7) / [80, 55, 42][S.diff], big = Math.max(0, ...neighC(c).filter((x) => !ally(x, c)).map(pot)), myp = pot(c), race = big > myp * 1.15 ? Math.min(1, (big / myp - 1.15) / 1.2) : 0;
    const thrd = !war && neighC(c).some((x) => S.thr[x] > 50 || foes(x).length > 0 && S.ag[x] > 0.5), want = b.inc * ((war ? [0.45, 0.6, 0.85] : thrd ? [0.4, 0.48, 0.55] : [0.34, 0.4, 0.46])[S.diff] + (war ? 0 : race * [0.28, 0.42, 0.5][S.diff]));
    let up = b.up, rsv = war ? 0 : 120, g2 = 0;
    const front2 = [...contact.entries()].filter(([r]) => S.own[r] === c).sort((x, y) => y[1] - dv(y[0]) - (x[1] - dv(x[0]))).map((x) => x[0]);
    const okS = (r) => !bombed(r) && !occ(r) && !S.bt[r] && !(S.nk[r] > S.turn);
    const airF = F.some((f) => has(f, "h3")) || neighC(c).some((f) => has(f, "h3"));
    let spots = foc >= 0 && S.own[foc] === c ? [foc, ...R[foc].adj.filter((x) => S.own[x] === c), ...front2.filter((x) => x !== foc).slice(0, 2)] : front2.length ? front2.slice(0, 3) : [pick(my)];
    spots = spots.filter(okS);
    if (!spots.length) spots = my.filter(okS).slice(0, 1);
    const bases = my.filter((r) => S.B[r][2] && okS(r));
    while (up < want && S.mon[c] - rsv > 60 && g2++ < Math.max(0.6, b.inc / 450) * (war ? [3, 6, 14][S.diff] : S.turn < 9 ? [2, 3, 4][S.diff] : thrd ? 3 : 1 + S.turn % 2 + Math.round(race * [5, 9, 12][S.diff]))) {
      const W = [4, 1.4, 1.6, 2.2, 3, 3.2, airF ? 1 : 0.1, 1.3, war ? 0.5 : 0.1, war && S.mon[c] > 4200 && !my.some((r2) => all(r2)[NUK] + S.Q[r2][NUK]) ? 2 : 0].map((w, q) => unlocked(c, q) && !(UN[q].base && !bases.length) && !(UN[q].lab && !labs(c)) ? w : 0);
      let x = rnd() * sum(W), i = 0;
      while (i < NU - 1 && (x -= W[i]) > 0) i++;
      if (!W[i]) i = 0;
      if (S.mon[c] - rsv < uc(c, i) || S.st[c] < UN[i].st || S.mp[c] < UN[i].mp) i = 0;
      if (UN[i].oil && S.oil[c] < 10 && b.onet < 0) i = 0;
      const bs = bases.filter((z) => prodLeft(z) > 0);
      if (UN[i].base && !bs.length) i = 0;
      let r = UN[i].base ? (_a = bs.find((z) => spots.includes(z))) != null ? _a : pick(bs) : spots[g2 % Math.max(1, spots.length)];
      if (r === void 0) break;
      if (!prodLeft(r)) {
        const o = [...front2, ...my].filter((z) => prodLeft(z) > 0 && okS(z));
        if (!o.length) break;
        r = o[0];
      }
      if (!buy(r, i, 1)) break;
      up += UN[i].up;
    }
    if (!war || S.mon[c] > 900) {
      if (!S.res[c] && S.mon[c] > 650) {
        const o = Object.keys(TC).filter((t) => techState(c, t) === "open" && TCOST[t[1] - 1] < S.mon[c] - 100);
        if (o.length) research(c, pick(o));
      }
      if (S.mon[c] > 1100 && my.length > 2 && labs(c) < 1 && rnd() < 0.2) {
        const l = my.filter((r) => !canBuild(r, 3));
        if (l.length) build(pick(l), 3);
      }
      if (S.mon[c] > 420 && (S.mon[c] > 2e3 || rnd() < [0.3, 0.45, 0.85][S.diff])) {
        if (!bases.length && my.length > 1 && S.mon[c] > 520) build(pick(my.filter((r) => !canBuild(r, 2)).concat(my)), 2);
        else {
          const w = my.filter((r) => !canBuild(r, 1) && b.onet < 15), f = my.filter((r) => !canBuild(r, 0));
          if (w.length) build(pick(w), 1);
          else if (f.length) build(pick(f), 0);
        }
      }
    }
    for (const f of foes(c)) {
      let lost = 0, lg0 = 0;
      for (let r = 0; r < N; r++) if (S.leg[r] === c) {
        lg0++;
        if (S.own[r] === f) lost++;
      }
      if (lost >= 2 && lost * 2 >= lg0 && power(c) * 3 < power(f)) {
        const L = regs(c);
        for (const k of Object.keys(S.bt)) {
          const b2 = S.bt[k];
          if (S.own[k] === c) {
            for (const p of b2.P) backP(p, +k);
            delete S.bt[k];
          }
        }
        for (const r of L) {
          const u = S.own[r] === c;
          if (u) {
            capture(f, r, c, true);
            lg({ k: "dvr", c: f, d: c, t: r });
          }
        }
        eliminate(c, f);
        addSup(f, 6);
        news("summit", C[c].n + " teslim oldu", "Topraklarının yarısını kaybeden ülke silah bıraktı. Kalan " + L.length + " bölge " + ek(f, "in") + " yönetimine geçti.", [c, f], f === S.me ? 2 : 1);
        return;
      }
    }
    for (const f of foes(c)) {
      const w = S.W[key(c, f)], v = peaceWill(c, f);
      if (f === S.me) {
        if (v > 8 && S.turn - w.t > 3 && (S.pc[c] || 0) < S.turn) {
          S.pc[c] = S.turn + 4;
          S.ask.push({ k: "peace", a: c, mon: v > 28 ? Math.min(S.mon[c], Math.round(b.inc * (v > 45 ? 2 : 1) / 10) * 10) : 0 });
        }
      } else if (c < f || !reach(c, f)) {
        const st = S.turn - w.last, jn = S.jt && (S.jt.t === c && jtMem(f) || S.jt.t === f && jtMem(c)) ? S.jt.t === c ? f : c : -1;
        if (jn >= 0) {
          if (S.turn - w.t > 24 && peaceWill(jn, S.jt.t) > [34, 28, 22][S.diff] && rnd() < 0.3) {
            truce(c, f);
            addRel(jn, S.me, -10);
            news("deal", C[jn].n + " ortak cepheden çekildi", "Kayıplar ağırlaşınca ayrı barış imzaladı. İttifakınız sürüyor.", [jn, S.jt.t, S.me], 1);
          }
        } else if (S.turn - w.t > 5 && (st > 3 ? rnd() < 0.4 : v + peaceWill(f, c) > 14 && rnd() < 0.25)) {
          truce(c, f);
          news("deal", C[c].n + " ile " + C[f].n + " barış imzaladı", "Cephelerde silahlar sustu.", [c, f], 0);
        }
      }
    }
    if (!war && allies(c).length < 2 && rnd() < [0.03, 0.06, 0.1][S.diff]) {
      const g3 = neighC(c).filter((x) => !ally(x, c)).sort((a, b2) => power(b2) - power(a))[0];
      if (g3 !== void 0 && power(g3) > power(c) * 2.2) {
        const n = neighC(g3).filter((x) => x !== c && x !== S.me && x !== g3 && !treaty(x, c) && !atWar(x, c) && !ally(x, g3) && rel(x, c) > -20 && allies(x).length < 2).sort((a, b2) => power(b2) - power(a))[0];
        if (n !== void 0) {
          S.T[key(c, n)] = { k: "ally", u: 0 };
          addRel(c, n, 20);
          news("deal", C[c].n + " ile " + C[n].n + " savunma ittifakı kurdu", ek(g3, "in") + " büyüyen ordusu iki ülkeyi bir araya getirdi. Birine saldıran ikisiyle savaşır.", [c, n, g3], g3 === S.me ? 1 : 0);
        }
      }
    }
    if (rnd() < 0.012 && allies(c).length < 2) {
      const n = neighC(c).filter((x) => x !== S.me && !treaty(x, c) && !atWar(x, c) && rel(x, c) > 15 && allies(x).length < 2);
      if (n.length) pact(c, pick(n), "ally");
    }
    if (rnd() < 0.02) {
      const n = neighC(c).filter((x) => x !== S.me && rel(x, c) >= 20 && !atWar(x, c) && !ally(x, c) && !access(x, c));
      if (n.length) giveAcc(pick(n), c);
    }
    if (rnd() < 0.02 && !treaty(c, S.me) && !atWar(c, S.me) && alive(S.me)) {
      const v = rel(c, S.me);
      if (v >= 45 && allyWill(c, S.me)[0] > 0) S.ask.push({ k: "offer", a: c, t: "ally" });
      else if (v >= 8 && napWill(c, S.me)[0] > 0 && neighC(c).includes(S.me)) S.ask.push({ k: "offer", a: c, t: "nap" });
    }
  }
  const y0 = (w, r) => S.inc[w] >= S.inc[r] * 0.6;
  function attackTargetsOf(y, c) {
    return R[y].adj.filter((x) => S.own[x] === c);
  }
  function threatStep(c) {
    if (!alive(c)) return;
    if (!S.cq[c]) addThreat(c, -TP.calm);
    const t = S.thr[c], lv = S.lv[c], off = [20, 0, -15][S.diff], me = c === S.me, who = C[c].n;
    if (t < 45 && lv === 1) S.lv[c] = 0;
    if (t >= TH.ease && lv < 1) {
      S.lv[c] = 1;
      for (const x of neighC(c)) if (!ally(x, c)) addRel(x, c, -8);
      news("summit", "Komşu başkentlerde endişe artıyor", ek(c, "in") + " hızlı ilerleyişi bölgede huzursuzluk yarattı. Elçiler başkentlerine çağrıldı.", [c], me ? 2 : 0);
    }
    if (t >= TH.meet && lv < 2 && !S.coal[c]) {
      const m = candidates(c, 4);
      if (m.length) {
        S.lv[c] = 2;
        S.coal[c] = { m: [], cand: m, at: S.turn + 2 };
        news("summit", "Liderler olağanüstü toplandı: gündem " + who, m.slice(0, 4).map((x) => C[x].n).join(", ") + " ortak tavır arıyor. " + (me ? "Fetihlere devam edersen birlikte savaş açabilirler." : "Diplomatlar ortak cephe ihtimalini konuşuyor."), [c, ...m], me ? 2 : 1);
      }
    }
    for (const [b] of TP0[c]) if (b !== S.me && alive(b) && !atWar(b, c)) {
      if (!sanc(b, c)) {
        if (t >= 55 && !ally(b, c) && rel(b, c) < 25 && rnd() < (t >= 100 ? 0.3 : 0.14)) {
          sanction(b, c, true);
          news("deal", C[b].n + ", " + ek(c, "e") + " yaptırım uyguluyor", "Gerekçe: " + ek(c, "in") + " komşularına yönelik tehdidi. İki ülke arasındaki bütün ticaret durdu.", [b, c], me ? 1 : 0);
        }
      } else if (t < 30 && S.turn - S.sn[b + ">" + c] > 5 && !foes(c).some((f) => patron(f) === b) && rnd() < 0.25) {
        sanction(b, c, false);
        if (me) news("deal", ek(b, "in") + " yaptırımı kalktı", "Ticaret yeniden başlıyor.", [b, c], 1);
      }
    }
    const q = S.coal[c];
    if (q && lv >= 2) {
      if (!q.on && t >= TH.war + off && S.turn >= q.at) {
        let m = q.cand.filter((x) => alive(x) && !ally(x, c) && !atWar(x, c) && !(treaty(x, c) && S.T[key(x, c)].u - S.turn > 4));
        if (m.length >= 2) {
          q.on = 1;
          S.lv[c] = 3;
          if (m.includes(S.me)) {
            m = m.filter((x) => x !== S.me);
            S.ask.push({ k: "join", a: c, m: m.slice() });
          }
          news("summit", "Süper güç dengesi bozuldu: " + m.length + " ülke " + ek(c, "e") + " karşı cephe kurdu", m.map((x) => C[x].n).join(", ") + ' birlikte savaş ilan etti. Ortak açıklama: "Bu ilerleyiş durdurulacak."', [c, ...m], me ? 2 : 1);
          q.m = m;
          for (const x of m) declare(x, c, "coal");
        }
      }
      if (q.on && !q.big && t >= TH.big + off) {
        q.big = 1;
        const m = candidates(c, [2, 3, 4][S.diff], true).filter((x) => x !== S.me);
        if (m.length) {
          news("summit", "Büyük koalisyon kuruldu", "Uzaktaki güçler de " + ek(c, "e") + " karşı savaşa giriyor: " + m.map((x) => C[x].n).join(", ") + ".", [c, ...m], me ? 2 : 1);
          for (const x of m) {
            q.m.push(x);
            declare(x, c, "coal");
          }
        }
      }
      q.m = q.m.filter((x) => alive(x) && atWar(x, c));
      if (t < TH.calm && q.on && q.m.length) {
        const x = q.m[0];
        if (me) {
          if ((S.pc[x] || 0) < S.turn) {
            S.pc[x] = S.turn + 3;
            S.ask.push({ k: "peace", a: x, mon: 0, coal: 1 });
          }
          q.m.push(q.m.shift());
        } else {
          truce(x, c);
          news("deal", C[x].n + " cepheden ayrıldı", ek(c, "in") + " yatışmasıyla ortak cephe dağılıyor.", [c, x], 0);
        }
      }
      if (q.on && !q.m.length || !q.on && t < TH.ease) {
        delete S.coal[c];
        S.lv[c] = 1;
        if (q.on) news("crowd", ek(c, "e") + " karşı kurulan cephe dağıldı", "Başkentlerde rahatlama var.", [c], me ? 2 : 0);
      }
    }
  }
  function candidates(c, n, far) {
    const p = power(c), nb = new Set(neighC(c));
    for (const x of [...nb]) for (const y of neighC(x)) nb.add(y);
    nb.delete(c);
    const o = [];
    for (let x = 0; x < K; x++) if (x !== c && alive(x) && !ally(x, c) && !atWar(x, c) && (far || nb.has(x)) && rel(x, c) < 40) {
      const w = power(x);
      if (w > p * 0.12) o.push([x, w * (1 - rel(x, c) / 120) * (0.8 + rnd() * 0.4)]);
    }
    o.sort((a, b) => b[1] - a[1]);
    const r = [];
    let s = 0;
    for (const [x] of o) {
      if (r.length >= n || !far && r.length >= 2 && s > p * [0.55, 0.8, 1.1][S.diff]) break;
      r.push(x);
      s += power(x);
    }
    return r;
  }
  function unrest(c) {
    if (S.sup[c] >= 35 || rnd() > (40 - S.sup[c]) / 50) return;
    const L = regs(c).filter((r2) => S.home[r2] !== c && !gsum(all(r2)) && !S.bt[r2] && S.home[r2] !== S.me && alive(S.home[r2]) && !ally(S.home[r2], c));
    if (!L.length || regs(c).length < 2) return;
    const r = pick(L), h = S.home[r];
    capture(h, r, c, true);
    S.D[r][0] = 1;
    lg({ k: "dvr", c: h, d: c, t: r });
    news("crowd", R[r].n + " ayaklandı", ek(c, "in") + " yönetimine öfkelenen halk garnizonsuz şehri ele geçirdi ve " + ek(h, "e") + " katıldı.", [c, h], c === S.me ? 2 : 0);
  }
  function counts() {
    S.nr = Array(K).fill(0);
    for (const c of S.own) S.nr[c]++;
  }
  const BUT = [["Sanayi", "Fabrika, petrol kuyusu, tank fabrikası, laboratuvar kurar"], ["Şirket ve Ar-Ge", "Markalarını geliştirir, yeni şirket kurar"], ["Bilim", "Sıradaki araştırmayı başlatır"], ["Nüfus ve sağlık", "Nüfus büyür, gelir ve asker adayı artar, destek yükselir"], ["Ordu", "Zayıf sınırlarına asker basar"]];
  const TORD = ["e1", "k1", "z1", "k2", "e2", "h1", "e3", "z2", "k3", "e4", "h2", "z3", "k4", "h3", "z4", "e5", "k5", "z5", "h4"];
  function butNext(k) {
    const c = S.me;
    if (k === 0) {
      const L = regs(c).filter((r) => !occ(r) && !S.bt[r] && !(S.nk[r] > S.turn)), n = [0, 0, 0, 0];
      for (const r of L) for (let i = 0; i < 4; i++) n[i] += S.B[r][i];
      const by = L.slice().sort((a, b) => S.inc[b] - S.inc[a]), inn = by.filter((r) => !R[r].adj.some((y) => S.own[y] !== c && !ally(S.own[y], c))).concat(by), go = (i, A) => {
        const r = A.find((r2) => S.B[r2][i] < BD[i].max && (i !== 1 || R[r2].t.includes("O")));
        return r === void 0 ? null : { n: BD[i].n + " (" + R[r].n + ")", c: bCost(c, i), f: () => build(r, i) };
      };
      return budget(c).onet < 0 && go(1, by) || !n[2] && n[0] > 1 && go(2, by) || !n[3] && n[0] > 2 && go(3, inn) || n[2] < Math.floor(L.length / 9) && go(2, by) || n[3] < 2 && n[0] > 7 && go(3, inn) || go(0, inn) || go(1, by) || go(2, by);
    }
    if (k === 1) {
      const F = firmsOf(c), A = F.filter((f) => f.cd <= S.turn && f.q < 97).sort((a, b) => a.q - b.q), miss = SEC.map((_, i) => i).filter((i) => !F.some((f) => f.s === i)).sort((a, b) => SEC[a].f - SEC[b].f);
      if (miss.length && (!F.length || F.every((f) => f.q > 42))) return { n: SEC[miss[0]].n + " şirketi kurmak", c: fcost(c, miss[0]), f: () => foundFirm(c, miss[0]) };
      if (A.length) {
        const f = A[0];
        return { n: f.n + " Ar-Ge", c: rdCost(f), f: () => {
          const q = rnd2(f.id);
          if (q === 2) S.bl.push("BÜYÜK BULUŞ: " + f.n);
          return q >= 0;
        } };
      }
      return F.length && F.some((f) => f.q < 97) ? { n: "Ar-Ge ekipleri çalışıyor", c: Math.max(...F.map(rdCost)), w: 1 } : null;
    }
    if (k === 2) {
      const t = TORD.find((t2) => techState(c, t2) === "open");
      if (!t) return S.res[c] ? { n: "Araştırma sürüyor", c: TCOST[2], w: 1 } : null;
      const q = { n: TC[t].n, c: TCOST[+t[1] - 1], f: () => research(c, t) };
      if (S.res[c]) q.w = 1;
      return q;
    }
    if (k === 4) {
      const b = budget(c);
      if (b.onet < 0 && S.oil[c] < -b.onet * 3) {
        const m02 = S.mon[c];
        S.mon[c] = 1e6;
        const x = C.map((_, x2) => x2).filter((x2) => x2 !== c && alive(x2) && !blocked(x2, c) && rel(x2, c) >= -30 && S.oil[x2] >= 90 && (S.tr[x2] || 0) < 2).sort((a, b2) => oilPrice(a, c) - oilPrice(b2, c))[0];
        S.mon[c] = m02;
        if (x !== void 0) return { n: "50 varil petrol (" + C[x].n + ")", c: Math.round(50 * oilPrice(x, c)) + 2, f: () => !trade(x, c, 50) };
      }
      if (b.net < b.inc * 0.12) return { n: "Ordu masrafı sınırda, bekliyor", c: Math.round(b.inc * 0.8), w: 1 };
      {
        const i2 = unlocked(c, 4) ? 4 : 3, m02 = S.mon[c];
        S.mon[c] = 1e6;
        const t = (foes(c).length || power(c) < Math.max(0, ...neighC(c).map(power)) * 0.65) && S.st[c] >= UN[i2].st + 50 && b.onet > UN[i2].oil ? regs(c).find((r2) => S.B[r2][2] && !canBuy(r2, i2, 1)) : void 0;
        S.mon[c] = m02;
        if (t !== void 0) return { n: UN[i2].n + " (" + R[t].n + ")", c: uc(c, i2), f: () => buy(t, i2, 1) };
      }
      const FR = front(), W = foes(c), hot = (r2) => W.length ? R[r2].adj.reduce((a, y) => a + (atWar(S.own[y], c) ? 2 : 0) + (S.own[y] === c && S.bt[y] ? 3 : 0), 0) : 0, mn = Math.max(0, ...neighC(c).filter((x) => !ally(x, c)).map(power)), low = power(c) < mn * 0.65, F = regs(c).filter((r2) => !occ(r2) && !S.bt[r2] && !(S.nk[r2] > S.turn) && prodLeft(r2) > 0).map((r2) => {
        const q = FR.get(r2) || { lv: 2, need: 0 };
        return { r: r2, h: hot(r2), lv: q.lv, g: gs(all(r2)), f: FR.has(r2) };
      }).filter((z) => z.h || z.lv < 2 || low && z.f).sort((a, b2) => b2.h - a.h || a.lv - b2.lv || a.g - b2.g);
      if (!F.length) return null;
      const r = F[0].r, m0 = S.mon[c], okb = (i2) => {
        S.mon[c] = 1e6;
        const w = canBuy(r, i2, 1);
        S.mon[c] = m0;
        return !w;
      }, i = [4, 3, 0].find((i2) => okb(i2) && unlocked(c, i2) && S.st[c] >= UN[i2].st && S.mp[c] >= UN[i2].mp && (i2 === 0 || b.onet > UN[i2].oil && all(r)[0] >= 3));
      if (i === void 0) return { n: "İnsan gücü bekleniyor", c: Math.round(b.inc * 0.8), w: 1 };
      return { n: UN[i].n + " (" + R[r].n + ")", c: uc(c, i), f: () => buy(r, i, 1) };
    }
    return null;
  }
  function fundsBack(q) {
    let g2 = 0;
    for (let k = 4; k >= 0; k--) {
      const x = Math.min(S.bk[k], q === void 0 ? S.bk[k] : Math.ceil(q - g2));
      if (x > 0) {
        S.bk[k] -= x;
        S.mon[S.me] += x;
        g2 += x;
      }
    }
    return g2;
  }
  const WARB = [0, 10, 0, 10, 60];
  function warBudget(on) {
    if (on) {
      S.bpo = S.bp.slice();
      S.bp = WARB.slice();
      fundsBack();
    } else if (S.bpo) {
      S.bp = S.bpo;
      S.bpo = null;
    }
  }
  const cashEnd = () => S.mon[S.me] + budget(S.me).net + sum(S.bk);
  function autoBudget() {
    const c = S.me;
    if (alive(c) && !foes(c).length && S.bpo) {
      S.bp = S.bpo;
      S.bpo = null;
      news("deal", "Barış bütçesine dönüldü", "Savaş bitti, otomatik bütçe eski yüzdelerine döndü.", [c], 0);
    }
    S.bl = [];
    S.wf = 0;
    if (!alive(c) || S.auto) return;
    const tot = sum(S.bp);
    if (!tot && !sum(S.bk)) return;
    const b = budget(c), ex = S.bx && tot ? Math.max(0, S.mon[c] - Math.max(300, b.inc * 1.5)) * 0.3 : 0, pay = Math.min(S.mon[c], Math.max(0, b.net) + ex);
    for (let k = 0; k < 5; k++) {
      const x = Math.floor(pay * S.bp[k] / 100);
      S.mon[c] -= x;
      S.bk[k] += x;
    }
    const cnt = {};
    for (let k = 0; k < 5; k++) {
      if (!S.bp[k]) {
        S.mon[c] += S.bk[k];
        S.bk[k] = 0;
        continue;
      }
      if (k === 3) {
        const x = S.bk[3];
        S.bk[3] = 0;
        if (x > 0) {
          const p = popC(c);
          S.nf[c] = Math.min(2, S.nf[c] + x / (p / S.nf[c] * 1500 * S.nf[c] * S.nf[c]));
          S.wf = x / Math.max(1, b.inc);
          S.bl.push("Nüfus " + (Math.round((popC(c) - p) * 100) / 100).toLocaleString("tr") + " milyon arttı");
        }
        continue;
      }
      let g2 = 0, q = butNext(k);
      while (q && !q.w && q.c <= S.bk[k] && g2++ < 30) {
        const m0 = S.mon[c];
        S.mon[c] = S.bk[k];
        const ok = q.f();
        S.bk[k] = S.mon[c];
        S.mon[c] = m0;
        if (!ok) break;
        cnt[q.n] = (cnt[q.n] || 0) + 1;
        q = butNext(k);
      }
      const cap = q ? q.c * (q.w ? 1.5 : 1) + (k === 4 ? b.inc * 0.6 : 0) : 0;
      if (S.bk[k] > cap) {
        S.mon[c] += Math.floor(S.bk[k] - cap);
        S.bk[k] = Math.floor(cap);
      }
    }
    const gr = {};
    for (const n in cnt) {
      const z = n.match(/^(.*) \((.*)\)$/);
      if (z && !/petrol/.test(n) && !BD.some((b2) => b2.n === z[1])) {
        const g2 = gr[z[1]] = gr[z[1]] || [0, []];
        g2[0] += cnt[n];
        g2[1].push(z[2]);
      } else S.bl.push(n + (cnt[n] > 1 ? " × " + cnt[n] : ""));
    }
    for (const n in gr) S.bl.unshift(gr[n][0] + " " + n + " (" + gr[n][1].slice(0, 2).join(", ") + (gr[n][1].length > 2 ? " ve " + (gr[n][1].length - 2) + " yer" : "") + ")");
  }
  function startRound() {
    S.turn++;
    counts();
    for (const x in S.sp) if (S.sp[x] <= S.turn) {
      delete S.sp[x];
      if (alive(+x)) news("summit", ek(+x, "in") + " içindeki casusun geri döndü", "Artık ordularının tamamını göremezsin. Diplomasiden yeni casus gönderebilirsin.", [+x, S.me], 1);
    }
    for (const k in S.A) {
      const [a, b] = k.split(">").map(Number);
      if (S.A[k] <= S.turn || !alive(a) || !alive(b)) {
        delete S.A[k];
        if (b === S.me && alive(a)) news("deal", ek(a, "in") + " geçiş izni doldu", "Yenilemek istersen diplomasi ekranını aç.", [a, b], 1);
      }
    }
    S.dp = S.dp.filter((d) => {
      if (!alive(d.x) || atWar(d.x, S.me)) return false;
      addRel(d.x, S.me, DP.per);
      if (--d.left > 0) return true;
      news("deal", ek(d.x, "in") + " elçilik görevi tamamlandı", "İlişkiniz şimdi " + rel(d.x, S.me) + ".", [d.x, S.me], 1);
      return false;
    });
    S.ic = {};
    S.tr = {};
    S.gf = {};
    for (let r = 0; r < N; r++) {
      for (let i = 0; i < NU; i++) {
        S.U[r][i] += S.D[r][i] + S.Q[r][i];
        S.D[r][i] = S.Q[r][i] = 0;
      }
      if (!S.bt[r]) {
        S.w[r] = sum(S.U[r]) ? Math.max(0, S.w[r] - 12) : 0;
        S.mh[r] = Math.min(milS(r).h, S.mh[r] + 12);
      }
      if (S.nk[r] && S.nk[r] <= S.turn) delete S.nk[r];
    }
    for (let c = 0; c < K; c++) {
      if (!alive(c)) continue;
      const b = budget(c);
      S.mon[c] += b.net;
      S.st[c] = Math.min(Math.max(S.st[c], stCap(c)), S.st[c] + b.st);
      S.mp[c] = Math.min(Math.max(S.mp[c], b.mp * 6), S.mp[c] + b.mp);
      S.lastInc[c] = b.inc;
      S.inf[c] = Math.max(0, Math.min(100, S.inf[c] + sum(infRows(c).map((x) => x[1]))));
      {
        const L = supRows(c);
        if (c === S.me) S.supL = L;
        addSup(c, sum(L.map((x) => x[1])));
        S.cas[c] = 0;
        unrest(c);
      }
      S.oil[c] = Math.min(2e3, S.oil[c] + b.onet);
      S.dry[c] = S.oil[c] < 0 ? 1 : 0;
      if (S.oil[c] < 0) S.oil[c] = 0;
      if (S.mon[c] < 0 && c === S.me) fundsBack(-S.mon[c]);
      if (S.mon[c] >= 0) S.late[c] = 0;
      else if (++S.late[c] < 2) {
        S.mon[c] = 0;
        addSup(c, -1);
        if (c === S.me) news("crowd", "Maaşlar gecikti", "Kasa bu ay yetmedi. Gelecek ay da ödenmezse askerler dağılmaya başlar. Vergiyi artır, para bas ya da masrafı kıs.", [c], 2);
      } else {
        S.mon[c] = 0;
        let w = -1, m = 0;
        for (const r of regs(c)) if (sum(S.U[r]) > m) {
          m = sum(S.U[r]);
          w = r;
        }
        if (w >= 0 && m > 1) {
          const i = S.U[w].indexOf(Math.max(...S.U[w]));
          S.U[w][i] -= Math.max(1, Math.round(S.U[w][i] * 0.12));
          if (c === S.me) news("crowd", "Maaşlar ödenmedi, askerler dağılıyor", R[w].n + " garnizonunda birlikler cepheyi terk etti. Ordu masrafı gelirini aşıyor.", [c], 2);
        }
      }
      const q = S.res[c];
      if (q) q.left -= 1 + 0.25 * Math.min(2, labs(c));
      if (q && q.left <= 1e-3) {
        S.tech[c].push(q.t);
        S.res[c] = null;
        if (c === S.me) news("crowd", "Araştırma tamamlandı: " + TC[q.t].n, TC[q.t].x + ".", [c], 1);
      }
      for (let x = c + 1; x < K; x++) {
        const v = rel(c, x);
        if (v && S.turn % 3 === 0 && !atWar(c, x) && !ally(c, x)) S.rel[c * K + x] = S.rel[x * K + c] = v - Math.sign(v);
        if (ally(c, x) && v < 60) addRel(c, x, 1);
      }
    }
    for (const k in S.T) {
      const t = S.T[k];
      if (t.k === "nap" && t.u <= S.turn) {
        delete S.T[k];
        const [a, b] = k.split("_").map(Number);
        if (a === S.me || b === S.me) news("deal", ek(a === S.me ? b : a, "le2") + " saldırmazlık süresi doldu", "Yenilemek istersen diplomasi ekranını aç.", [a, b], 1);
      }
    }
    {
      mobil();
      jointStep();
      if (S.gt && S.turn % 4 === 0) {
        for (const x in S.gt) if (S.gt[x] > 0) S.gt[x]--;
      }
      marketStep();
      for (let c = 0; c < K; c++) S.nf[c] = Math.min(2, S.nf[c] + 1e-3);
      autoBudget();
      histStep();
      const t0 = S.tr0;
      S.tr0 = tiers();
      const m = S.me;
      if (alive(m) && S.tr0[m] !== t0[m] && S.turn > 4) {
        const up = S.tr0[m] > t0[m];
        if (up && S.tr0[m] > (S.trM || 0)) {
          S.trM = S.tr0[m];
          addSup(m, 5);
          news("crowd", C[m].n + " artık " + TIER[S.tr0[m]].toLocaleLowerCase("tr"), ["", "Komşular seni ciddiye alıyor. Artık bölgede söz sahibisin.", "Büyük başkentler her adımını izliyor. Süper güçlerle aynı masaya oturdun.", "Dünyanın kaderini belirleyen birkaç ülkeden birisin."][S.tr0[m]] + " Halk desteği arttı.", [m], 2);
        }
      }
    }
    for (let c = 0; c < K; c++) threatStep(c);
    S.cq.fill(0);
  }
  const lt = (l) => l.map((n, i) => n ? n + " " + UN[i].n.toLocaleLowerCase("tr") : "").filter(Boolean).join(", ") || "yok";
  function report() {
    const m = S.me, L = [];
    S.ev.forEach((e) => {
      if (!["atk", "air", "mis", "nuk"].includes(e.k) || e.c !== m && e.d !== m || e.k === "atk" && e.st === 2) return;
      const my = e.c === m, to = R[e.t].n;
      let h, x, g2;
      if (e.k === "atk") {
        const b = e.b, o = e.st;
        g2 = my ? o >= 0 ? 1 : 0 : o < 0 ? 1 : 0;
        h = my ? o === 1 ? to + (S.leg[e.t] === m ? " kurtarıldı" : " işgal edildi") : o === 0 ? to + " savaşı sürüyor" : to + " saldırısı kırıldı" : o === 1 ? to + " düştü, " + C[e.c].n + " işgal etti" : o === 0 ? to + " saldırı altında: " + C[e.c].n : to + " savunuldu, " + C[e.c].n + " püskürtüldü";
        x = "Vurduğun hasar " + Math.round(my ? b.tD : b.tA) + ", aldığın " + Math.round(my ? b.tA : b.tD) + ". Kaybın: " + lt(my ? b.la : b.ld) + ". Onların: " + lt(my ? b.ld : b.la);
        if (o === 0 && S.bt[e.t]) {
          const f = simB(S.bt[e.t].P, defSide(e.t));
          x += ". " + (my ? f.win ? "Yaklaşık " + f.t + " tur kaldı" : "Bu güçle alamazsın, takviye gönder ya da geri çekil" : f.win ? "Takviye gelmezse " + f.t + " turda düşer" : "Şimdilik dayanıyorsun");
        }
      } else if (e.k === "nuk") {
        g2 = my ? 1 : 0;
        h = my ? to + " atom bombasıyla yok edildi" : C[e.c].n + ", " + ek(to, "e") + " atom bombası attı";
        x = "Yok edilen: " + [sum(e.x.ld) ? lt(e.x.ld) : "", e.x.b ? e.x.b + " bina" : ""].filter(Boolean).join(" ve ") + (sum(e.x.ld) || e.x.b ? "" : "bölge boştu");
      } else {
        const n = e.x.b ? 1 : e.x.dm;
        g2 = my ? n > 0 ? 1 : 0 : n ? 0 : 1;
        h = my ? to + (e.k === "air" ? " bombalandı" : " füzeyle vuruldu") : C[e.c].n + ", " + to + (e.k === "air" ? " bölgesini bombaladı" : " bölgesini füzeyle vurdu");
        x = (e.x.b ? "Yıkılan: " + e.x.b + " bina" : "Hasar " + Math.round(e.x.dm) + ". Yok edilen: " + lt(e.x.ld)) + (e.x.lost ? ". Düşen uçak: " + e.x.lost : "") + (e.x.stop ? ". Uçaksavar " + e.x.stop + (e.k === "air" ? " uçağı" : " füzeyi") + " durdurdu" : "");
      }
      L.push({ g: g2, h, x, t: e.t });
    });
    S.rp = L.slice(0, 14);
  }
  function threats(r, extra) {
    const c = S.own[r], o = [];
    for (let y = 0; y < N; y++) {
      const d = S.own[y];
      if (d === c || !(atWar(d, c) || d === extra)) continue;
      if (R[y].adj.includes(r)) {
        const p = aPow(d, all(y));
        if (p > 0) o.push({ r: y, p: Math.round(p) });
      }
    }
    return o.sort((a, b) => b.p - a.p);
  }
  function front() {
    const m = S.me, F = /* @__PURE__ */ new Map();
    for (const r of regs(m)) {
      const nb = R[r].adj.filter((y) => S.own[y] !== m && !ally(S.own[y], m));
      const b = S.bt[r];
      if (!nb.length && !b) continue;
      let war = Z(), wc = -1, pe = null;
      for (const y of nb) {
        const c = S.own[y], u = all(y);
        if (atWar(c, m)) {
          war = addU(war, u);
          if (wc < 0 || gs(u) > gs(war) / 2) wc = c;
        } else if (!treaty(c, m) && (!pe || gs(u) > gs(pe.u))) pe = { c, u };
      }
      const f = (c, u) => gsum(u) > 0 && simB([{ c, u, w: 0 }], defSide(r)), me = gs(all(r)) + 4;
      let lv = 2, en = 0;
      if (b) {
        lv = simB(b.P, defSide(r)).win ? 0 : 1;
        en = sum(b.P.map((p) => gs(p.u)));
      }
      if (wc >= 0) {
        const q = f(wc, war), e = gs(war);
        en = Math.max(en, e);
        lv = Math.min(lv, q && q.win ? 0 : e > me * 0.8 ? 1 : 2);
      }
      if (pe) {
        const q = f(pe.c, pe.u), e = gs(pe.u);
        if (q && q.win && q.t <= 12) {
          lv = Math.min(lv, 1);
          en = Math.max(en, e * 0.8);
        }
      }
      F.set(r, { lv, en, me, need: Math.max(0, en * 1.15 - me) });
    }
    return F;
  }
  function idle(F, edge) {
    const o = [];
    for (const r of regs(S.me)) {
      if (S.bt[r]) continue;
      const q = F.get(r);
      if (q && !(edge && q.lv === 2 && q.en === 0)) continue;
      const u = avail(r).map((n, i) => i <= AA ? n : 0);
      if (sum(u)) o.push([r, u]);
    }
    return o;
  }
  function gather(to, max) {
    const F = front(), L = [];
    for (const [r, u] of idle(F, 1)) {
      if (r === to) continue;
      const p = path(S.me, r, to);
      if (p && p.length <= max && p.every((y) => passes(S.own[y], S.me))) L.push([r, u, p.length]);
    }
    return L;
  }
  function reinforce() {
    const F = front(), N0 = [...F].filter(([, q]) => q.lv < 2 && q.need > 0).map(([r, q]) => ({ r, lv: q.lv, need: q.need }));
    for (const o2 of S.ord) if (o2.k === "mv") {
      const n = N0.find((n2) => n2.r === o2.to);
      if (n) n.need -= gs(o2.u);
    }
    const o = [];
    for (const [r, u] of idle(F, 1).sort((a, b) => gs(b[1]) - gs(a[1]))) {
      let b = null, bv = -1e9;
      for (const n of N0) {
        if (n.need <= 0) continue;
        const p = path(S.me, r, n.r);
        if (!p || !p.every((y) => passes(S.own[y], S.me))) continue;
        const v = (n.lv ? 0 : 60) + Math.min(40, n.need) - p.length * 7;
        if (v > bv) {
          bv = v;
          b = n;
        }
      }
      if (!b) continue;
      b.need -= gs(u);
      o.push({ k: "mv", at: r, to: b.r, u, b: -1, first: 1, dec: S.me });
    }
    return { o, weak: N0.length };
  }
  function endTurn() {
    S.ev = [];
    if (!S.auto && alive(S.me)) execOrders();
    const n0 = S.news.length ? S.news[S.news.length - 1] : null, h0 = S.hist.length;
    const order = [...Array(K).keys()].filter((c) => c !== S.me || S.auto);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const c of order) aiTurn(c);
    resolve();
    const cap = {};
    for (const [, r, c] of S.hist.slice(h0)) {
      (cap[c] = cap[c] || []).push(r);
    }
    for (const c in cap) if (+c !== S.me) {
      const L = cap[c], mine = S.ev.some((e) => e.k === "atk" && e.win && e.d === S.me && e.c === +c);
      news("tanks", C[c].n + " ilerliyor: " + R[L[0]].n + " düştü", L.length > 1 ? "Bu tur " + L.length + " bölge el değiştirdi: " + L.slice(0, 5).map((r) => R[r].n).join(", ") + "." : "Bölge " + ek(+c, "in") + " denetimine geçti.", [+c, ...mine ? [S.me] : []], mine ? 2 : 0);
    }
    const st = S.ev.filter((e) => (e.k === "air" || e.k === "mis") && e.d === S.me);
    if (st.length) news("jets", "Hava saldırısı: " + [...new Set(st.map((e) => R[e.t].n))].slice(0, 3).join(", ") + " vuruldu", ek(st[0].c, "in") + " saldırısında " + sum(st.map((e) => e.ld)) + " birlik kaybedildi.", [st[0].c, S.me], 1);
    for (const e of S.ev) {
      const mine = e.c === S.me || e.d === S.me || atWar(e.c, S.me);
      if ((e.k === "mv" || e.k === "go") && !mine) continue;
      const z = { k: e.k, c: e.c, d: e.d, f: e.f, t: e.t, u: e.u };
      if (e.k === "atk") Object.assign(z, { A: Math.round(e.b.A), D: Math.round(e.b.D), h1: Math.round(e.b.tD), h2: Math.round(e.b.tA), w: e.st, la: e.b.la, ld: e.b.ld, a: e.age });
      if (e.x) Object.assign(z, { q: e.nn, p: e.x.stop, l: e.x.lost || 0, ld: e.x.ld, b: e.x.b || 0, h1: Math.round(e.x.dm || 0) });
      if (z.d === void 0) delete z.d;
      lg(z);
    }
    startRound();
    cleanOrd();
    report();
    check();
    return S.ev;
  }
  const owned = (c) => {
    let n = 0;
    for (let r = 0; r < N; r++) if (S.own[r] === c && S.leg[r] === c) n++;
    return n;
  };
  const start0 = (c) => R.reduce((n, r) => n + (r.c === c ? 1 : 0), 0);
  const goalN = (c, g2) => g2 ? start0(c) + g2 : Math.max(Math.ceil(N * 0.35), start0(c) + 30);
  const goal = (c) => goalN(c, S.target);
  const share = (c) => owned(c) / N;
  function check() {
    if (S.over && S.over !== "go") return;
    if (!alive(S.me)) {
      S.over = "lose";
      return;
    }
    if (S.over === "go") return;
    const gm = goal(S.me);
    if (owned(S.me) >= gm) {
      S.over = "win";
      return;
    }
    for (let c = 0; c < K; c++) if (c !== S.me && owned(c) >= Math.max(gm, goal(c) + (eco0[c] >= 1200 ? 14 : 0))) {
      S.over = "rival";
      S.rival = c;
    }
  }
  function newGame(me, diff, target, seed) {
    const f = () => Array(K).fill(0), z = () => R.map(Z);
    S = { v: 3, jt: null, late: Array(K).fill(0), bpo: null, nf: Array(K).fill(1), bp: [0, 0, 0, 0, 0], bk: [0, 0, 0, 0, 0], bx: 1, bl: [], wf: 0, firms: [], ct: [], gm: Array(K).fill(1), mk: { x: f(), i: f(), fx: f(), fh: f(), sat: f().fill(1) }, sn: {}, ta: {}, inf: f(), pat: Array(K).fill(-1), pm: f(), lastInc: eco0.slice(), nr: C.map((_, c) => start0(c)), tr0: f(), tax: Array(K).fill(1), sup: Array(K).fill(70), cas: f(), mp: f(), st: f(), supL: [], bt: {}, leg: R.map((r) => r.c), w: Array(N).fill(0), mh: Array(N).fill(40), nk: {}, me, diff, target, rs: seed || Date.now() & 2147483647, turn: 1, own: R.map((r) => r.c), home: R.map((r) => r.c), U: z(), D: z(), Q: z(), B: R.map((r) => [0, 0, r.t.includes("B") ? 1 : 0, 0]), inc: [], oilb: [], mon: f(), oil: f(), thr: f(), lv: f(), cq: f(), dry: f(), tech: C.map(() => []), res: C.map(() => null), ag: [], rel: Array(K * K).fill(0), W: {}, T: {}, coal: {}, pc: {}, ic: {}, tr: {}, gf: {}, ask: [], ord: [], xo: [], A: {}, dp: [], bm: {}, rp: [], log: [], sid: 0, sp: {}, news: [], hist: [], ev: [], over: "" };
    for (let c = 0; c < K; c++) {
      const my = regs(c), e = C[c].e, ti = eco0[c] * (1 - TRS / (1 + TRS));
      const o = R.map((r, i) => i).filter((i) => R[i].c === c && R[i].t.includes("O"));
      let wt = my.map((r) => R[r].cap ? 1.7 : 1), W = sum(wt);
      my.forEach((r, i) => {
        S.inc[r] = Math.round(ti * wt[i] / W);
        const T = 7 + 5.5 * C[c].o;
        S.oilb[r] = Math.round(o.length ? T * 0.35 / my.length + (o.includes(r) ? T * 0.65 / o.length : 0) : T / my.length);
      });
      if (eco0[c] >= 360) S.B[my.find((r) => R[r].cap)][0] = 1;
      if (eco0[c] >= 1200) {
        const L = my.slice().sort((a, b) => S.inc[b] - S.inc[a]);
        for (const r of L.slice(0, eco0[c] > 1500 ? 4 : 2)) S.B[r][0] = Math.min(2, S.B[r][0] + 1);
        for (const r of L.slice(0, 3)) S.B[r][2] = 1;
        S.B[L[1]][3] = 1;
      }
      S.tech[c] = (START[C[c].code] || []).slice();
      S.mon[c] = Math.round(eco0[c] * 1.2 / 10) * 10;
      S.oil[c] = 60 + C[c].o * 12;
      S.st[c] = 70 + 6 * my.length;
      S.mp[c] = 60;
      S.ag[c] = rnd() < 0.22 ? 0.7 + rnd() * 0.5 : 0.05 + rnd() * 0.3;
      S.U[my.find((r) => R[r].cap)][0] = 1;
      for (let x = 0; x < c; x++) setRel(c, x, Math.floor(rnd() * 36) - 14);
    }
    for (let c = 0; c < K; c++) if (c !== me && eco0[c] < 340 && !SUPER.includes(c)) {
      const L = SUPER.map((p) => [p, Math.hypot(ctr[p][0] - ctr[c][0], ctr[p][1] - ctr[c][1])]).sort((a, b) => a[1] - b[1]);
      if (rnd() < 0.5) {
        const p = L[rnd() < 0.75 ? 0 : 1][0];
        S.pat[c] = p;
        setRel(c, p, Math.max(rel(c, p), 25));
      }
    }
    initFirms();
    S.tr0 = tiers();
    for (let c = 0; c < K; c++) S.mp[c] = budget(c).mp * 5;
    histStep();
    news("summit", "Yıl 1936: Avrupa diken üstünde", "Eski anlaşmalar birer birer çöküyor, her ülke silahlanıyor. Gözler " + ek(me, "in") + " ilk adımında.", [me], 2);
    return S;
  }
  const date = (t) => MONTHS[(t - 1) % 12] + " " + (1936 + Math.floor((t - 1) / 12));
  g.E = { TP, UN, BD, TC, TCOST, TT, TH, R, C, N, K, get S() {
    return S;
  }, load: (s) => {
    const old = !s.sn;
    if (old) {
      s = Object.assign({ sn: {}, ta: {}, inf: Array(K).fill(0), pat: Array(K).fill(-1), pm: Array(K).fill(0), lastInc: eco0.slice(), nr: Array(K).fill(0), tr0: Array(K).fill(0) }, s);
      for (const c of s.own) s.nr[c]++;
      const t = Array(K).fill(0);
      R.forEach((r, i) => t[r.c] += s.inc[i]);
      s.inc = s.inc.map((v, i) => Math.round(v / t[R[i].c] * eco0[R[i].c] * (1 - TRS / (1 + TRS))));
    }
    if (!s.mk) s.mk = { x: Array(K).fill(0), i: Array(K).fill(0), fx: Array(K).fill(0), fh: Array(K).fill(0), sat: Array(K).fill(1) };
    if (s.firms) {
      const O = { "Adlerwerk": "Mercedes", "Bergmann İlaç": "Bayer", "Rheinfunk": "Siemens", "Falkenau Silah": "Rheinmetall", "Albion Motor": "Land Rover", "Thames Radyo": "iPhone", "Lanark Tekstil": "Burberry", "Harrow Silah": "BAE Systems", "Etoile Otomobil": "Renault", "Valmont Havacılık": "Dassault", "Maison Colline": "Louis Vuitton", "Provans Gıda": "Danone", "Uralmet Silah": "Kalaşnikov", "Zarya Traktör": "Lada", "Volga Tahıl": "Baltika", "Vento Motor": "Ferrari", "Seta Como": "Gucci", "Oranje Radyo": "Philips", "Polder Gıda": "Douwe Egberts", "Helvet İlaç": "Novartis", "Alpina Çikolata": "Nestlé", "Nordstal Silah": "Saab", "Moravia Silah": "Ceska Zbrojovka", "Vltava Motor": "Skoda", "Iberia Gıda": "Chupa Chups", "Vistül Tekstil": "Reserved", "Nil Pamuk": "Cottonil", "Danya Süt": "Arla", "Tuna Radyo": "Orion", "Flaman İlaç": "Janssen", "Egea Zeytin": "Fage", "Bosfor Tekstil": "LC Waikiki", "Yıldız Radyo": "Vestel", "Anadolu Otomobil": "Togg", "Kartal Havacılık": "Baykar", "Ege Gıda": "Ülker", "Şifa İlaç": "Abdi İbrahim" };
      for (const f of s.firms) f.n = O[f.n] || f.n;
    }
    if (!s.ct) s.ct = [];
    if (!s.late) s.late = Array(K).fill(0);
    if (!s.nf) Object.assign(s, { nf: Array(K).fill(1), bp: [0, 0, 0, 0, 0], bk: [0, 0, 0, 0, 0], bx: 1, bl: [], wf: 0 });
    if (!s.gm) s.gm = Array(K).fill(1);
    const n0 = !s.firms;
    if (n0) s.firms = [];
    const n = !s.tax;
    S = n ? Object.assign({ tax: Array(K).fill(1), sup: Array(K).fill(70), cas: Array(K).fill(0), mp: Array(K).fill(0), st: Array(K).fill(0), supL: [] }, s) : s;
    if (n) {
      for (let c = 0; c < K; c++) if (alive(c)) {
        const b = budget(c);
        S.mp[c] = b.mp * 5;
        S.st[c] = 120 + b.st * 3;
      }
    }
    if (n0 || !S.h) {
      S.firms = S.firms || [];
      initFirms();
      histStep();
    }
    if (old) S.tr0 = tiers();
  }, TAX, wayTo, jointPlan, jointWar, jtFoe, fundsBack, warBudget, cashEnd, BUT, butNext, addSup, setBut: (a, x) => {
    S.bp = a.slice();
    if (x !== void 0) S.bx = x;
  }, SEC, mkt, firmsOf, foundFirm, fcost, rdCost, rdP, rnd2, priceWar, buyPrice, buyWill, buyFirm, popC, defQ, setGm: (c, g2) => {
    S.gm[c] = g2;
    if (g2 === 2) {
      for (const [b] of TP0[c]) if (alive(b)) addRel(c, b, -4);
    }
    mkt();
  }, patWill, setPat, endPat, uc, tradeRows, sanction, sanc, sancBy, blocked, deal, TIER, tierVal, tiers, infRows, printMoney, patron, SUPER, eco0, dealWill: (a, b) => {
    if (blocked(a, b)) return { no: atWar(a, b) ? "Savaştasınız" : "Aranızda yaptırım var" };
    if (deal(a, b)) return { no: "Anlaşma " + (S.ta[key(a, b)] - S.turn) + " tur daha sürecek", on: 1 };
    if (!TP0[b].some((z) => z[0] === a) && !TP0[a].some((z) => z[0] === b)) return { no: "Aranızda kayda değer ticaret yok" };
    const q = 15 + S.tr0[a] * 5, v = rel(a, b);
    return v < q ? { no: "İlişki " + q + " olmalı, şu an " + v } : {};
  }, signDeal: (a, b) => {
    S.ta[key(a, b)] = S.turn + 20;
    addRel(a, b, 8);
    news("deal", C[a].n + " ile " + C[b].n + " ticaret anlaşması imzaladı", "20 tur boyunca aradaki ticaret %50 artacak.", [a, b], 0);
  }, bCost, isSt, stCap, supRows, supF, stPrice, tradeSt, setTax: (c, t) => {
    S.tax[c] = t;
  }, NU, NG, Z, occ, front, gather, reinforce, owned, goal, goalN, labs, unlocked, forecast, simB, stat, retreat, engage, aPow, dPow, hPow, gs, gsum, hittable, foeP, strikeT, spd, nukRange, doNuke, milS, HIT, newGame, endTurn, regs, alive, atWar, treaty, ally, allies, foes, rel, all, power, budget, regInc, regOil, defPow, airCalc, misCalc, moveTargets, attackTargets, path, avail, preview, spying, spyCost, spy, vision, prodCap, prodLeft, CROSS, recall, threats, access, passes, accWill, buyAcc, openAcc, envoy, DP, ranking, reachVia, bombed, cleanOrd, uA, uD, inRange, airRange, misRange, doMove, doAir, doMis, canBuy, buy, canBuild, build, techState, research, declare, truce, endAlly, peaceWill, peaceScore, makePeace, allyWill, napWill, pact, callPrice, oilPrice, trade, gift, neighC, addThreat, addRel, share, check, ek: (c, h) => ek(c, h), date, key, has, reach, news, sum };
})(typeof window !== "undefined" ? window : globalThis);
