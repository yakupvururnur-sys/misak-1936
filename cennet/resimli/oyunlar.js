'use strict';
// Işık parçacıkları, ışıktan insanlar ve küçük oyunlar (hepsi üstteki 2B tuvalde)
const rn = (a, b) => a + (b - a) * Math.random(), PI2 = Math.PI * 2;
function hazir(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; }
const isik = r => hazir(64, 64, g => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(.18, r); d.addColorStop(.45, r + '55'); d.addColorStop(1, r + '00'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
const RENK = ['#ffd27a', '#7af0e0', '#ff9ec4', '#b9a2ff', '#9dff9a', '#ffffff'], ISIK = RENK.map(isik);
const puf = hazir(128, 128, g => { for (let i = 0; i < 16; i++) { const x = 64 + rn(-28, 28), y = 68 + rn(-14, 14), r = rn(18, 34), d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, '#ffffff66'); d.addColorStop(1, '#ffffff00'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); } });
const yaprakR = ['#ffc1d4', '#ffe3a1', '#fff2f5'].map(r => hazir(24, 24, g => { g.fillStyle = r; g.beginPath(); g.ellipse(12, 12, 10, 5.5, .6, 0, 7); g.fill(); }));
// ışıktan insan: yüzü yok, sadece sıcak bir siluet
const kisiR = RENK.slice(0, 5).map((r, n) => hazir(200, 260, g => {
  const kol = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); };
  const ciz = () => {
    g.beginPath(); g.ellipse(100, 74, 21, 25, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(100, 66, 24, 22, 0, 3.05, 6.4); g.fill(); g.fillRect(92, 92, 16, 20);
    g.beginPath(); g.moveTo(66, 122); g.quadraticCurveTo(100, 98, 134, 122); g.bezierCurveTo(138, 160, 128, 190, 140, 246); g.lineTo(60, 246); g.bezierCurveTo(72, 190, 62, 160, 66, 122); g.fill();
    g.lineWidth = 17; g.lineCap = 'round'; // her birinin duruşu başka
    if (n % 3 === 0) { kol(70, 126, 34, 112, 38, 62); kol(130, 126, 158, 160, 128, 184); } else if (n % 3 === 1) { kol(70, 126, 30, 104, 48, 50); kol(130, 126, 170, 104, 152, 50); } else { kol(70, 126, 44, 164, 84, 172); kol(130, 126, 172, 120, 166, 72); }
  };
  // Safari'de canvas filtresi olmadığı için: küçült, sonra büyüt = yumuşak ışık
  const yumusak = (k, renk, alfa) => { const h = hazir(200, 260, q => { const e = g; g = q; g.fillStyle = g.strokeStyle = renk; ciz(); g = e; }), m = hazir(Math.ceil(200 / k), Math.ceil(260 / k), q => { q.imageSmoothingQuality = 'high'; q.drawImage(h, 0, 0, 200 / k, 260 / k); }); g.globalAlpha = alfa; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, m.width * k, m.height * k); };
  const d = g.createLinearGradient(0, 40, 0, 248); d.addColorStop(0, '#fffef8'); d.addColorStop(.42, '#fff3d6'); d.addColorStop(.75, r + 'b0'); d.addColorStop(1, r + '00');
  const w = g.createLinearGradient(0, 40, 0, 250); w.addColorStop(0, r); w.addColorStop(.7, r); w.addColorStop(1, r + '00'); yumusak(14, w, .9); yumusak(7, w, .8); yumusak(2, d, .95);
  g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.globalAlpha = Math.random(); g.beginPath(); g.arc(rn(66, 134), rn(120, 235), rn(.6, 2), 0, 7); g.fill(); }
}));
const nokta = (r, x, y, b, a = 1) => { g2.globalAlpha = a; g2.drawImage(ISIK[r], x - b / 2, y - b / 2, b, b); g2.globalAlpha = 1; };
const parca = []; // patlamalar
function patla(x, y, n = 18, r = -1, hiz = 160) { for (let i = 0; i < n && parca.length < 260; i++) { const a = rn(0, PI2), h = rn(.2, 1) * hiz; parca.push({x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 40, t: 0, o: rn(.6, 1.4), r: r < 0 ? Math.random() * 5 | 0 : r, b: rn(8, 24)}); } }
let hava = null, zer = [];
function havaKur(ad) { hava = ad; const n = {yagmur: 150, kar: 110, yaprak: 34, balon: 40, kivilcim: 50, yildiz: 70, toz: 60, yukari: 130, zerre: 38}[ad] || 0; zer = Array.from({length: n}, () => ({x: Math.random(), y: Math.random(), z: rn(.3, 1), f: rn(0, 7), r: Math.random() * 3 | 0})); }
adimlar.push(dt => { // hava durumu
  const w = M.w, h = M.h, T = M.T; g2.globalCompositeOperation = hava === 'kar' || hava === 'yaprak' ? 'source-over' : 'lighter';
  if (hava === 'yagmur') { g2.strokeStyle = '#fff1c9'; g2.lineWidth = 1.4; g2.globalAlpha = .45; g2.beginPath(); for (const p of zer) { p.y += dt * (1.1 + p.z); if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); } const x = p.x * w, y = p.y * h; g2.moveTo(x, y); g2.lineTo(x - 3, y + 16 + 22 * p.z); } g2.stroke(); g2.globalAlpha = 1; }
  else for (const p of zer) {
    const s = Math.sin(T * .7 + p.f);
    if (hava === 'kar') { p.y += dt * .06 * (p.z + .3); p.x += s * dt * .01; nokta(5, p.x * w, p.y * h, 10 + 16 * p.z, .85); }
    else if (hava === 'yaprak') { p.y += dt * .05 * (p.z + .4); p.x += dt * .02 + s * dt * .02; g2.save(); g2.translate(p.x * w, p.y * h); g2.rotate(T * p.z + p.f); g2.scale(p.z * 1.1, p.z * (.4 + .6 * Math.abs(s))); g2.drawImage(yaprakR[p.r], -12, -12); g2.restore(); }
    else if (hava === 'balon' || hava === 'yukari' || hava === 'kivilcim') { p.y -= dt * (hava === 'yukari' ? .55 : .07) * (p.z + .2); p.x += s * dt * .012; const x = hava === 'yukari' ? .5 + (p.x - .5) * .22 * (1 + p.y * .4) : p.x; if (hava === 'balon') { g2.globalAlpha = .5; g2.strokeStyle = '#d8fff8'; g2.lineWidth = 1.3; g2.beginPath(); g2.arc(x * w, p.y * h, 2 + p.z * 7, 0, 7); g2.stroke(); g2.globalAlpha = 1; } else nokta(hava === 'yukari' ? 5 : 0, x * w, p.y * h, 8 + 18 * p.z, .55); }
    else if (hava === 'yildiz') nokta(5, p.x * w, p.y * h * .6, 5 + 12 * p.z, .25 + .6 * Math.abs(Math.sin(T * p.z + p.f)));
    else if (hava === 'toz') { p.x -= dt * .25 * p.z; nokta(0, p.x * w, p.y * h, 20 + 60 * p.z, .1); }
    else nokta(p.r, (p.x + .02 * s) * w, (p.y + .03 * Math.cos(T * .4 + p.f)) * h, 8 + 14 * p.z, (.2 + .5 * Math.abs(Math.sin(T * .8 * p.z + p.f))));
    if (p.y > 1.05) p.y = -.04; if (p.y < -.05) p.y = 1.04; if (p.x > 1.05) p.x = -.04; if (p.x < -.05) p.x = 1.04;
  }
  g2.globalCompositeOperation = 'lighter'; for (let i = parca.length; i--;) { const p = parca[i]; p.t += dt; if (p.t > p.o) { parca.splice(i, 1); continue; } p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; nokta(p.r, p.x, p.y, p.b, 1 - p.t / p.o); }
  g2.globalCompositeOperation = 'source-over';
});
// Sahneye konan nesneler: saray ve dikilen ağaçlar
const nesne = {}; for (const n of ['saraysprite', 'altin', 'gul', 'hurma', 'beyaz']) yukle('img/' + n + '.webp').then(i => nesne[n] = i, () => 0);
let konan = []; // {n,u,v,b,t}
adimlar.push(() => { for (const k of konan) { const i = nesne[k.n]; if (!i) continue; const g = Math.min(1, (M.T - k.t) / 1.3), e = 1 - Math.pow(1 - g, 3) * Math.cos(g * 9), [x, y, z] = ekr(k.u, k.v, .6), b = k.b * z * Math.max(0, e), w = b * i.width / i.height, sal = k.n === 'saraysprite' ? Math.sin(M.T * .8) * b * .025 : 0; g2.globalAlpha = Math.min(1, g * 3) * M.p; g2.drawImage(i, x - w / 2, y - b + b * (k.n === 'saraysprite' ? 0 : .09) + sal, w, b); } g2.globalAlpha = 1; });
// Işıktan insanlar
let kisiler = []; // {ad,u,v,b,t}
adimlar.push(() => { for (const k of kisiler) { const g = Math.min(1, (M.T - k.t) / .9), [x, y, z] = ekr(k.u, k.v, .6), b = k.b * z, gl_ = Math.max(0, Math.sin(M.T * .5 + k.f)) ** 3, zp = Math.abs(Math.sin(M.T * 9 + k.f)) * gl_ * b * .035; g2.globalAlpha = g * M.p * .95; g2.drawImage(kisiR[k.r], x - b * .385, y - b - zp + (1 - g) * 30, b * .77, b); if (k.ad && $('ayet').hidden) { g2.font = `600 ${Math.max(14, b * .1)}px "Avenir Next",system-ui,sans-serif`; g2.textAlign = 'center'; g2.lineWidth = 4; g2.strokeStyle = '#0b2230cc'; g2.strokeText(k.ad, x, y - b * .93); g2.fillStyle = '#fffaf0'; g2.fillText(k.ad, x, y - b * .93); } } g2.globalAlpha = 1; });

// ---- küçük oyunlar: kur(), kare(dt), dokun(x,y), surukle(x,y); say() hedefe yaklaştırır ----
let oyun = null; const im = {x: 0, y: 0, tx: 0, ty: 0};
const Oyun = {
  ucus: {yon: 'Parmağını gezdir, ışıkların içinden süzül.', hedef: 14, kur() { this.L = Array.from({length: 16}, (_, i) => this.yeni({}, 1 + i * .28)); im.x = im.tx = M.w / 2; im.y = im.ty = M.h * .5; this.iz = []; },
    yeni(o, z) { o.z = z ?? 5; o.x = rn(-1, 1); o.y = rn(-.6, .45); o.b = Math.random() < .5; o.v = 0; o.r = Math.random() * 5 | 0; return o; },
    kare(dt) { im.x += (im.tx - im.x) * dt * 5; im.y += (im.ty - im.y) * dt * 5; M.hx = (im.x / M.w - .5) * .3; M.hy = (im.y / M.h - .5) * .3; this.L.sort((a, b) => b.z - a.z);
      for (const o of this.L) { o.z -= dt * 1.15; if (o.z < .35) this.yeni(o); const f = M.buy * .42 / o.z, x = M.w / 2 + o.x * f, y = M.h / 2 + o.y * f, s = f * .3, a = Math.min(1, (5 - o.z) * .8) * Math.min(1, (o.z - .35) * 3);
        if (o.b) { g2.globalAlpha = a * .75; g2.drawImage(puf, x - s * 1.7, y - s * 1.2, s * 3.4, s * 2.4); g2.globalAlpha = 1; } else { g2.globalCompositeOperation = 'lighter'; nokta(o.r, x, y, s * 1.1, a); g2.globalCompositeOperation = 'source-over'; if (o.z < 1.2 && !o.v && Math.hypot(x - im.x, y - im.y) < 110) { o.v = 1; o.z = .34; patla(x, y, 14, o.r); say(); } } }
      this.iz.unshift([im.x, im.y]); this.iz.length = Math.min(this.iz.length, 26); g2.globalCompositeOperation = 'lighter'; this.iz.forEach((p, i) => nokta(0, p[0], p[1] + i * 3, 46 - i * 1.6, .5 - i * .018)); nokta(5, im.x, im.y, 54); g2.globalCompositeOperation = 'source-over'; }},
  balik: {yon: 'Parmağını suda gezdir. Balıklar peşinden gelecek.', hedef: 12, kur() { im.x = im.tx = M.w * .6; im.y = im.ty = M.h * .4; this.B = Array.from({length: 46}, () => ({x: rn(0, M.w), y: rn(0, M.h * .7), vx: rn(-40, 40), vy: 0, f: rn(0, 7), s: rn(.6, 1.5), r: Math.random() * 3 | 0, ox: rn(-90, 90), oy: rn(-70, 70)})); this.I = Array.from({length: 5}, () => ({x: rn(.1, .9), y: rn(.12, .55), r: Math.random() * 5 | 0})); },
    kare(dt) { im.x += (im.tx - im.x) * dt * 5; im.y += (im.ty - im.y) * dt * 5; M.hx = (im.x / M.w - .5) * .12;
      g2.globalCompositeOperation = 'lighter'; for (const i of this.I) { const x = i.x * M.w, y = i.y * M.h + Math.sin(M.T + i.x * 9) * 8; nokta(i.r, x, y, 62 + Math.sin(M.T * 3 + i.x * 5) * 8); if (Math.hypot(x - im.x, y - im.y) < 54) { patla(x, y, 16, i.r, 110); Ses.damla(); i.x = rn(.08, .92); i.y = rn(.1, .58); say(); } } nokta(5, im.x, im.y, 40, .7); g2.globalCompositeOperation = 'source-over';
      for (const b of this.B) { const dx = im.x + b.ox - b.x, dy = im.y + b.oy - b.y; b.vx += dx * dt * 1.7 + Math.sin(M.T * 2 + b.f) * 40 * dt; b.vy += dy * dt * 1.7 + Math.cos(M.T * 1.6 + b.f) * 40 * dt; const h = Math.hypot(b.vx, b.vy) || 1, k = Math.min(1, 330 / h) * (1 - dt * 1.1); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt;
        g2.save(); g2.translate(b.x, b.y); g2.rotate(Math.atan2(b.vy, b.vx)); g2.scale(b.s, b.s); const q = Math.sin(M.T * 11 + b.f) * 5; g2.fillStyle = ['#ffcf6b', '#ff9a76', '#8ff5e6'][b.r]; g2.beginPath(); g2.moveTo(13, 0); g2.quadraticCurveTo(2, -8, -9, 0); g2.lineTo(-18, -6 + q); g2.lineTo(-18, 6 + q); g2.lineTo(-9, 0); g2.quadraticCurveTo(2, 8, 13, 0); g2.fill(); g2.fillStyle = '#153'; g2.fillRect(6, -3, 2, 2); g2.restore(); } }},
  isin: {yon: 'Arkadaşların saklanıyor. Işıklara dokun, ışınını yolla!', hedef: 16, kur() { this.H = []; this.H = Array.from({length: 5}, () => this.yeni({})); this.S = []; this.L = []; },
    yeni(o) { const A = DURUM.kisi; o.u = rn(.16, .84); o.v = rn(.3, .62); o.t = M.T + rn(0, 1.2); o.o = rn(2, 3.6); o.r = Math.random() * 5 | 0; const V = new Set((this.H || []).filter(h => h !== o).map(h => h.ad)), B = A.filter(a => !V.has(a)); o.ad = B.length ? B[Math.random() * B.length | 0] : ''; return o; },
    kare(dt) { for (const o of this.H) { const g = M.T - o.t; if (g > o.o) { if (Math.random() < .5) { this.L.push({x: rn(.1, .9) * M.w, y: rn(.1, .6) * M.h, t: 0, r: o.r}); Ses.lazer(2); } this.yeni(o); continue; } if (g < 0) continue; const s = Math.min(1, g * 4, (o.o - g) * 4), [x, y, z] = ekr(o.u, o.v), b = .17 * z; o.X = x; o.Y = y - b * .4; o.B = b; g2.globalAlpha = s; g2.drawImage(kisiR[o.r], x - b * .385, y - b * s, b * .77, b); if (o.ad) { g2.font = '600 16px "Avenir Next",system-ui'; g2.textAlign = 'center'; g2.fillStyle = '#fff'; g2.fillText(o.ad, x, y - b * s * .98); } g2.globalAlpha = 1; }
      g2.globalCompositeOperation = 'lighter'; for (let i = this.S.length; i--;) { const l = this.S[i]; l.t += dt * 4; if (l.t > 1) { this.S.splice(i, 1); continue; } g2.strokeStyle = RENK[l.r]; g2.globalAlpha = 1 - l.t; g2.lineCap = 'round'; for (const k of [16, 6]) { g2.lineWidth = k * (1 - l.t); g2.beginPath(); g2.moveTo(l.x0, l.y0); g2.lineTo(l.x, l.y); g2.stroke(); } g2.globalAlpha = 1; }
      for (let i = this.L.length; i--;) { const l = this.L[i]; l.t += dt * .9; if (l.t > 1) { this.L.splice(i, 1); continue; } nokta(l.r, l.x, l.y, 420 * (.4 + l.t), .6 * (1 - l.t)); } g2.globalCompositeOperation = 'source-over'; },
    dokun(x, y) { const r = Math.random() * 5 | 0; this.S.push({x0: M.w * .62, y0: M.h, x, y, t: 0, r}); Ses.lazer(); for (const o of this.H) if (M.T > o.t && Math.hypot(x - o.X, y - o.Y) < Math.max(62, o.B * .55)) { patla(o.X, o.Y, 30, o.r, 260); Ses.gul(); this.yeni(o); say(); return; } patla(x, y, 6, r, 70); }},
  yildiz: {yon: 'Yıldızlara dokun, konuşsunlar.', hedef: 7, kur() { this.Y = YILDIZLAR.map((s, i) => ({u: .1 + .8 * ((i * .618) % 1), v: .16 + .36 * ((i * .381 + .1) % 1), s})); this.G = []; this.s = null; },
    kare() { g2.globalCompositeOperation = 'lighter'; g2.strokeStyle = '#bfefff'; g2.globalAlpha = .5; g2.lineWidth = 1.5; g2.beginPath(); this.G.forEach((y, i) => { const [a, b] = ekr(y.u, y.v, .1); i ? g2.lineTo(a, b) : g2.moveTo(a, b); }); g2.stroke(); g2.globalAlpha = 1; for (const y of this.Y) { const [a, b] = ekr(y.u, y.v, .1); y.x = a; y.y = b; nokta(this.G.includes(y) ? 0 : 5, a, b, (this.G.includes(y) ? 62 : 44) + Math.sin(M.T * 2.4 + y.u * 20) * 10); } g2.globalCompositeOperation = 'source-over';
      if (this.s) { const y = this.s, w = Math.min(330, M.w * .6), x = Math.max(w / 2 + 12, Math.min(M.w - w / 2 - 12, y.x)); g2.font = '500 19px "Iowan Old Style",Palatino,Georgia,serif'; g2.textAlign = 'center'; const k = y.s.split(' '), L = ['']; for (const s of k) { if (g2.measureText(L[L.length - 1] + s).width > w) L.push(''); L[L.length - 1] += s + ' '; } g2.lineWidth = 5; g2.strokeStyle = '#06202fcc'; L.forEach((s, i) => { const Y = y.y + 44 + i * 25; g2.strokeText(s, x, Y); g2.fillStyle = '#fffaf0'; g2.fillText(s, x, Y); }); } },
    dokun(x, y) { let e = null, m = 70; for (const s of this.Y) { const d = Math.hypot(s.x - x, s.y - y); if (d < m) { m = d; e = s; } } if (!e) return; this.s = e; if (!this.G.includes(e)) { this.G.push(e); say(); } patla(e.x, e.y, 10, 5, 80); }},
  muzik: {yon: 'Dallara dokun, birlikte çalalım.', hedef: 18, kur() {}, kare() {}, dokun(x, y) { Ses.nota(Math.floor(x / M.w * 13), .15); patla(x, y, 12, x / M.w * 5 | 0, 100); say(1); }},
  fener: {yon: 'Suya dokun, bir fener bırak.', hedef: 8, kur() { this.F = []; }, kare(dt) { g2.globalCompositeOperation = 'lighter'; for (const f of this.F) { f.y -= dt * f.h; f.x += Math.sin(M.T * .6 + f.f) * dt * 9; const b = f.b * (.9 + .1 * Math.sin(M.T * 5 + f.f)); nokta(0, f.x, f.y, b * 3, .75); g2.fillStyle = '#ffd88acc'; g2.fillRect(f.x - b * .22, f.y - b * .3, b * .44, b * .6); } this.F = this.F.filter(f => f.y > -60); g2.globalCompositeOperation = 'source-over'; }, dokun(x, y) { this.F.push({x, y, h: rn(24, 46), f: rn(0, 7), b: rn(30, 54)}); Ses.nota(this.F.length); say(1); }},
  dikim: {yon: 'Yere dokun. Yağmur değdiği an ağaç olsun.', hedef: 7, kur() {}, kare() {}, dokun(x, y) { const [u, v] = tersi(x, y); if (v < .53) { Ses.damla(); patla(x, y, 14, 1, 90); return; } const A = ['altin', 'gul', 'hurma', 'beyaz']; konan.push({n: A[konan.length % 4], u, v, b: .14 + (v - .5) * .7, t: M.T}); konan.sort((a, b) => a.v - b.v); if (konan.length > 14) konan.shift(); patla(x, y, 22, 4, 140); say(); }},
  duello: {yon: 'Hangisini tutuyorsun? Dokun, güç ver.', hedef: 9, kur() { this.t = 0; }, kare(dt) { this.t -= dt; if (this.t < 0) { this.t = rn(.7, 1.6); this.vur(); } }, vur() { const [x, y] = ekr(.49, .41, .6); patla(x, y, 26, Math.random() < .5 ? 0 : 1, 300); Ses.kilic(); M.hx = rn(-.03, .03); }, dokun(x, y) { patla(x, y, 14, x < M.w / 2 ? 0 : 1, 150); this.vur(); say(1); }}
};
let sayac = 0;
function say(sessiz) { sayac++; if (!sessiz) Ses.nota(sayac % 14); if (oyun && sayac === oyun.hedef) oyunBitti(); }
adimlar.push(dt => { if (oyun && M.p > .6) oyun.kare(dt); });
