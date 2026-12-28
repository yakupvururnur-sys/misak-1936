'use strict';
// Seçeneklerin biçimleri. Hiçbiri sabit bir menü değildir; her sahne kendi biçimini kullanır.
// Her biçim: ip (Kerem'in ipucu), kur(L), kare(dt), bas/sur/birak(x,y). L: [{k: durak, m: dilek, u, v}]
const SH = document.getElementById('sahne');
let bicim = null, sonBicim = [];
function oge(sinif, yazi, f) { const b = document.createElement('button'); b.type = 'button'; b.className = 'oge ' + sinif; const s = document.createElement('span'); s.textContent = yazi; b.append(s); if (f) b.onclick = e => { e.stopPropagation(); f(e); }; SH.append(b); return b; }
const koy = (e, x, y, ek = '') => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) ${ek}`; };
const uz = (a, b, c, d) => Math.hypot(a - c, b - d), sk = (x, a, b) => Math.max(a, Math.min(b, x));
// Etiketleri üst üste bindirme ve ekranda tut
function ayir(L, ust = 84, alt = 26) {
  for (const o of L) { const [x, y] = ekr(o.u, o.v); o.w = o.e.offsetWidth; o.h = o.e.offsetHeight; o.x0 = o.X = sk(x, o.w / 2 + 14, M.w - o.w / 2 - 14); o.y0 = o.Y = sk(y, ust + o.h / 2, M.h - alt - o.h / 2); }
  for (let n = 0; n < 80; n++) for (const a of L) { for (const b of L) if (a !== b) { const ox = (a.w + b.w) / 2 + 14 - Math.abs(a.X - b.X), oy = (a.h + b.h) / 2 + 16 - Math.abs(a.Y - b.Y); if (ox > 0 && oy > 0) { if (oy < ox) a.Y += (a.Y <= b.Y ? -1 : 1) * oy * .3; else a.X += (a.X <= b.X ? -1 : 1) * ox * .3; } } a.X = sk(a.X, a.w / 2 + 14, M.w - a.w / 2 - 14); a.Y = sk(a.Y, ust + a.h / 2, M.h - alt - a.h / 2); }
  for (const o of L) { const [x, y] = ekr(o.u, o.v); o.dx = o.X - x; o.dy = o.Y - y; }
}
const yer = o => { const [x, y] = ekr(o.u, o.v); return [o.x = x + o.dx, o.y = y + o.dy]; };
let secildi = false;
function sec_(o, x, y) { if (secildi || kilit) return; secildi = true; const b = bicim; SH.classList.add('soluyor'); o.e?.classList.add('secili'); patla(x ?? o.x, y ?? o.y, 34, -1, 220); Ses.nota(5, .12); setTimeout(() => { if (bicim === b) git(o.k, x ?? o.x, y ?? o.y); }, 260); }
function bicimKur(ad, L) { SH.replaceChildren(); SH.className = 'bc-' + ad; secildi = false; bicim = Bicim[ad]; bicim.ad = ad; bicim.L = L; bicim.t = 0; sonBicim = [ad, ...sonBicim].slice(0, 3); bicim.kur(L); }
function bicimSok() { bicim = null; SH.replaceChildren(); SH.className = ''; ustc.classList.remove('onde'); }
adimlar.push(dt => { if (bicim && !kilit) { bicim.t += dt; bicim.kare?.(dt); } });
const minik = k => { const n = SIRA.indexOf(S[k].r); return `${n % 8 / 7 * 100}% ${(n >> 3) / 7 * 100}%`; };

const Bicim = {
  // dalda, direkte sallanan etiketler
  asili: {ip: ['Şurada sallanan bir şeyler var, gördün mü?', 'Birileri not asmış. Okusana!'],
    kur(L) { L.forEach((o, i) => { o.e = oge('asili', o.m, () => sec_(o)); o.e.firstChild.style.animationDuration = rn(2.6, 4.2) + 's'; o.e.style.setProperty('--ton', i % 4); }); ayir(L, 120); },
    kare() { for (const o of this.L) koy(o.e, ...yer(o)); }},
  // karanlıkta parmağın ışık olur
  ara: {ip: ['Parmağın bir ışık. Gezdir, bakalım neler saklı…', 'Karanlıkta bir şeyler kıpırdıyor. Parmağını gezdirsene.'],
    kur(L) { for (const o of L) o.e = oge('ara', o.m, () => 0); ayir(L); this.x = M.w / 2; this.y = M.h * .5; this.el = 0; this.p = 0; },
    kare(dt) { this.p = Math.min(1, this.p + dt); if (!this.el) { this.x += (M.w * (.5 + .32 * Math.sin(M.T * .5)) - this.x) * dt * 1.4; this.y += (M.h * (.48 + .2 * Math.cos(M.T * .73)) - this.y) * dt * 1.4; }
      const r = Math.min(M.w, M.h) * .3, g = g2.createRadialGradient(this.x, this.y, r * .15, this.x, this.y, r); g.addColorStop(0, 'rgba(4,12,22,0)'); g.addColorStop(1, `rgba(4,12,22,${.8 * this.p})`); g2.fillStyle = g; g2.fillRect(0, 0, M.w, M.h);
      g2.globalCompositeOperation = 'lighter'; let en = null, m = 96; for (const o of this.L) { yer(o); const d = uz(o.x, o.y, this.x, this.y); if (d < m && this.el) { m = d; en = o; } const a = sk(1.5 - d / (r * .62), 0, 1); o.e.style.opacity = a; koy(o.e, o.x, o.y, `scale(${en === o ? 1.12 : .94})`); if (a < .5) nokta(0, o.x, o.y, 26 + 9 * Math.sin(M.T * 3 + o.u * 20), .55); } nokta(0, this.x, this.y, 90, .35); g2.globalCompositeOperation = 'source-over';
      if (en !== this.en) { this.en?.e.classList.remove('parlak'); en?.e.classList.add('parlak'); if (en) Ses.nota(4, .07); this.en = en; } },
    bas(x, y) { this.el = 1; this.x = x; this.y = y; }, sur(x, y) { this.x = x; this.y = y - (matchMedia('(pointer:coarse)').matches ? 34 : 0); }, birak() { this.el = 0; if (this.en) sec_(this.en); }},
  // yükselen baloncuk, kor ya da damla
  baloncuk: {ip: ['Şu yükselenlerin içinde yazı var! Birini yakala.', 'Hepsi bir dilek taşıyor. Dokun, patlasın!'],
    kur(L) { L.forEach((o, i) => { o.e = oge('bal ' + (sahne.bt || ''), o.m, () => sec_(o)); o.bx = (i + .5) / L.length; o.by = M.h * (.35 + .5 * ((i * .62) % 1)); o.h_ = rn(15, 26); o.f = rn(0, 7); }); },
    kare(dt) { for (const o of this.L) { o.by -= o.h_ * dt; const r = o.e.offsetHeight / 2 + 10; if (o.by < 64 + r) o.by = M.h + r; const w = o.e.offsetWidth / 2 + 8; koy(o.e, o.x = sk(o.bx * M.w + Math.sin(M.T * .7 + o.f) * 34, w, M.w - w), o.y = o.by, `scale(${1 + .03 * Math.sin(M.T * 2 + o.f)})`); } }},
  // kuşların (ya da balık, kelebeğin) getirdiği notlar
  kus: {ip: ['Bak, bize bir şey getiriyorlar! Birini yakala!', 'Ayaklarında not var. Dokun, konsun.'],
    kur(L) { const t = sahne.kt || 'kus'; L.forEach((o, i) => { o.e = oge('notlu', o.m, () => sec_(o)); o.yn = i % 2 ? -1 : 1; o.bx = M.w * ((i + .5) / L.length); o.by = M.h * (.24 + .5 * ((i * .37 + .1) % 1)); o.f = i * 2.1; o.hz = rn(34, 56); o.r = i % 4; }); this.tur = t; },
    kare(dt) { for (const o of this.L) { const w = o.e.offsetWidth / 2 + 6; o.bx += o.yn * o.hz * dt; if (o.bx > M.w - w) o.yn = -1; if (o.bx < w) o.yn = 1; o.x = o.bx; o.y = o.by + Math.sin(M.T * .9 + o.f) * 26; koy(o.e, o.x, o.y + 34, `rotate(${Math.sin(M.T * 1.4 + o.f) * 4}deg)`); this.ciz(o); } },
    ciz(o) { const k = Math.sin(M.T * (this.tur === 'kelebek' ? 10 : 6) + o.f), c = ['#fffaf0', '#ffe0a0', '#ffc4d6', '#c9f5ee'][o.r]; g2.save(); g2.translate(o.x, o.y - 22); g2.scale(o.yn * 1.5, 1.5); g2.fillStyle = c; g2.strokeStyle = '#1c3444'; g2.lineWidth = 1.1; g2.beginPath();
      if (this.tur === 'balik') { g2.moveTo(26, 0); g2.quadraticCurveTo(4, -17, -16, 0); g2.lineTo(-32, -11 + k * 4); g2.lineTo(-32, 11 + k * 4); g2.lineTo(-16, 0); g2.quadraticCurveTo(4, 17, 26, 0); }
      else if (this.tur === 'kelebek') { for (const s of [1, .7]) { g2.ellipse(-9 * s, -7 * s, 15 * s * Math.abs(k * .7 + .3) + 2, 19 * s, -.5, 0, 7); g2.ellipse(9 * s, -7 * s, 15 * s * Math.abs(k * .7 + .3) + 2, 19 * s, .5, 0, 7); } }
      else { g2.moveTo(30, -4); g2.quadraticCurveTo(20, -13, 10, -5); g2.quadraticCurveTo(-6, 0, -30, 5); g2.quadraticCurveTo(-6, 13, 14, 5); g2.quadraticCurveTo(22, 2, 30, -4); g2.fill(); g2.stroke(); g2.beginPath(); g2.moveTo(9, -2); g2.quadraticCurveTo(-6, -14 - 24 * k, -26, -12 - 34 * k); g2.quadraticCurveTo(-18, -2 - 8 * k, -9, 2); }
      g2.fill(); g2.stroke(); g2.restore(); }},
  // elindekini istediğin yere sürükle
  tasi: {ip: ['Elindekini istediğin yere götür. Üstüne gelince söyler.', 'Tut, sürükle, bırak. Gerisi kendiliğinden olur.'],
    kur(L) { for (const o of L) { o.e = oge('hedef', o.m, () => 0); } ayir(L, 90, 150); this.bx = this.x = M.w / 2; this.by = this.y = M.h - 92; this.el = 0; const e = this.e = document.createElement('div'); e.className = 'esya'; const i = document.createElement('img'); i.alt = ''; i.src = `img/${sahne.esya || 'saraysprite'}.webp`; e.append(i); SH.append(e); this.en = null; },
    kare(dt) { if (!this.el) { this.x += (this.bx - this.x) * dt * 7; this.y += (this.by + Math.sin(M.T * 2) * 5 - this.y) * dt * 7; } koy(this.e, this.x, this.y, `scale(${this.el ? 1.15 : 1})`); let en = null, m = 105; g2.globalCompositeOperation = 'lighter'; for (const o of this.L) { yer(o); const d = uz(o.x, o.y, this.x, this.y); if (this.el && d < m) { m = d; en = o; } nokta(0, o.x, o.y, 120 + 14 * Math.sin(M.T * 2.5 + o.u * 9), .4); koy(o.e, o.x, o.y); } g2.globalCompositeOperation = 'source-over'; if (en !== this.en) { this.en?.e.classList.remove('parlak'); en?.e.classList.add('parlak'); if (en) Ses.nota(4, .08); this.en = en; } },
    bas(x, y) { if (uz(x, y, this.x, this.y) < 95) this.el = 1; }, sur(x, y) { if (this.el) { this.x = x; this.y = y - 20; } }, birak() { if (this.el && this.en) sec_(this.en); this.el = 0; }},
  // parmağını basılı tut, dolsun
  basili: {ip: ['Birine dokun ve basılı tut. Isındığını hissedeceksin.', 'Parmağını çekme, dolmasını bekle…'],
    kur(L) { for (const o of L) { o.e = oge('halkali', o.m, () => 0); o.p = 0; o.e.onpointerdown = e => { e.preventDefault(); this.o = o; this.s = 0; }; o.e.onkeydown = e => { if (e.key === 'Enter') sec_(o); }; } ayir(L); this.o = null; },
    kare(dt) { for (const o of this.L) { const b = this.o === o; o.p = sk(o.p + (b ? dt / 1.1 : -dt * 1.6), 0, 1); o.e.style.setProperty('--p', o.p); koy(o.e, ...yer(o), `scale(${1 + o.p * .16})`); if (b) { this.s -= dt; if (this.s < 0) { Ses.nota(o.p * 9 | 0, .06); this.s = .13; } if (Math.random() < .5) patla(o.x + rn(-60, 60), o.y - 20 + rn(-60, 60), 1, 0, 40); if (o.p >= 1) { this.o = null; sec_(o); } } } }, birak() { this.o = null; }},
  // buğulu camı sil
  sil: {ip: ['Cam buğulanmış… Parmağınla sil, altında yazı var!', 'Buğunun arkasına bir şey yazmışlar. Silsene!'],
    kur(L) { ustc.classList.add('onde'); for (const o of L) { o.e = oge('buguda', o.m, () => { if (o.ac > 5) sec_(o); }); o.ac = 0; } ayir(L); const c = this.c = document.createElement('canvas'); c.width = M.w / 2; c.height = M.h / 2; const g = this.g = c.getContext('2d'); g.fillStyle = 'rgba(214,228,232,.93)'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${rn(.05, .35)})`; g.beginPath(); g.arc(rn(0, c.width), rn(0, c.height), rn(.6, 3.4), 0, 7); g.fill(); } g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; this.s = null; this.al = 0; },
    kare(dt) { this.al = Math.min(1, this.al + dt * 1.2); for (const o of this.L) koy(o.e, ...yer(o)); g2.globalAlpha = this.al; g2.drawImage(this.c, 0, 0, M.w, M.h); g2.globalAlpha = 1; },
    ciz(x, y) { const g = this.g, s = this.s || [x, y]; for (const [w, a] of [[56, .35], [40, .8]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(s[0] / 2, s[1] / 2); g.lineTo(x / 2, y / 2 + .1); g.stroke(); } this.s = [x, y]; for (const o of this.L) if (Math.abs(x - o.x) < o.w / 2 + 20 && Math.abs(y - o.y) < o.h / 2 + 30) o.ac++; },
    bas(x, y) { this.s = null; this.ciz(x, y); }, sur(x, y) { this.ciz(x, y); }, birak() { this.s = null; }},
  // ekranı bir yöne savur
  yon: {ip: ['Hangi yöne? Ekranı o tarafa doğru savur!', 'Rüzgâr senden yön bekliyor. Parmağını savur!'],
    kur(L) { const Y = [['yukari', '↑', 0, -1], ['sag', '→', 1, 0], ['sola', '←', -1, 0], ['asagi', '↓', 0, 1]]; L.forEach((o, i) => { const [s, ok, dx, dy] = Y[i]; o.dxy = [dx, dy]; o.e = oge('yonlu ' + s, o.m, () => sec_(o)); o.e.dataset.ok = ok; }); this.b = null; },
    kare() { for (const o of this.L) { const [a, b] = o.dxy, w = o.e.offsetWidth / 2, h = o.e.offsetHeight / 2, n = Math.sin(M.T * 3) * 6; o.x = M.w / 2 + a * (M.w / 2 - w - 18 + n); o.y = M.h * .5 + b * (M.h * .5 - h - (b < 0 ? 78 : 24) + n); koy(o.e, o.x, o.y); } },
    bas(x, y) { this.b = [x, y]; }, sur(x, y) { if (!this.b) return; const a = x - this.b[0], b = y - this.b[1]; M.hx = -a / M.buy * .5; M.hy = (sahne.hy || 0) - b / M.buy * .4; const e = this.bul(a, b, 34); if (e !== this.en) { this.en?.e.classList.remove('parlak'); e?.e.classList.add('parlak'); this.en = e; } },
    bul(a, b, m) { if (Math.hypot(a, b) < m) return null; return this.L.find(o => { const [x, y] = o.dxy; return x ? Math.abs(a) > Math.abs(b) && a * x > 0 : Math.abs(b) >= Math.abs(a) && b * y > 0; }) || null; },
    birak(x, y) { if (!this.b) return; const e = this.bul(x - this.b[0], y - this.b[1], 80); this.b = null; this.en?.e.classList.remove('parlak'); this.en = null; if (e) sec_(e, x, y); }},
  // yıldızları parmağınla birleştir
  cizgi: {ip: ['Alttaki yıldızdan başla, istediğin yıldıza çizgi çek.', 'Parmağınla bir yol çiz. Hangi yıldıza varırsan oraya.'],
    kur(L) { for (const o of L) o.e = oge('yildizli', o.m, () => 0); ayir(L, 100, 170); this.s = [M.w / 2, M.h - 80]; this.f = null; },
    kare() { g2.globalCompositeOperation = 'lighter'; for (const o of this.L) { yer(o); koy(o.e, o.x, o.y + 40); nokta(5, o.x, o.y - 6, 66 + 12 * Math.sin(M.T * 2.6 + o.u * 20)); } const [a, b] = this.s; nokta(0, a, b, 96 + 12 * Math.sin(M.T * 4)); if (this.f) { const [x, y] = this.en ? [this.en.x, this.en.y - 6] : this.f; g2.lineCap = 'round'; for (const [w, c] of [[14, '#7ad7ff33'], [3, '#fffbe6']]) { g2.lineWidth = w; g2.strokeStyle = c; g2.beginPath(); g2.moveTo(a, b); g2.quadraticCurveTo((a + x) / 2 + (y - b) * .12, (b + y) / 2, x, y); g2.stroke(); } nokta(0, x, y, 70); } g2.globalCompositeOperation = 'source-over'; },
    bas(x, y) { if (uz(x, y, ...this.s) < 130) this.f = [x, y]; else for (const o of this.L) if (uz(x, y, o.x, o.y + 16) < 80) { this.f = [o.x, o.y]; this.en = o; } }, sur(x, y) { if (!this.f) return; this.f = [x, y]; const e = this.L.find(o => uz(x, y, o.x, o.y + 10) < 78) || null; if (e && e !== this.en) Ses.nota(6, .09); this.en = e; }, birak() { if (this.f && this.en) sec_(this.en); this.f = this.en = null; }},
  // yukarıdan sarkan ipi çek
  ip: {ip: ['Yukarıdan ipler sarkıyor. Birini çek bakalım!', 'Şu ipi tutup aşağı çeksene!'],
    kur(L) { L.forEach((o, i) => { o.e = oge('ipli', o.m, () => 0); o.c = 0; o.hz = 0; o.bx = (i + .5) / L.length; o.uz = M.h * (.27 + .2 * ((i * .57 + .15) % 1)); o.e.onpointerdown = e => { e.preventDefault(); this.o = o; this.y0 = e.clientY; }; o.e.onkeydown = e => { if (e.key === 'Enter') sec_(o); }; }); const G = M.w / L.length - 20; for (const o of L) o.e.style.maxWidth = G + 'px'; this.o = null; },
    kare(dt) { for (const o of this.L) { if (this.o !== o) { o.hz += (-o.c * 90 - o.hz * 5) * dt; o.c += o.hz * dt; } const s = Math.sin(M.T * 1.1 + o.bx * 9) * 9; o.x = o.bx * M.w + s; o.y = o.uz + o.c; g2.strokeStyle = '#f3dca4'; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(o.bx * M.w, -10); g2.quadraticCurveTo(o.bx * M.w - s * .6, o.y * .5, o.x, o.y - o.e.offsetHeight / 2 + 4); g2.stroke(); koy(o.e, o.x, o.y, `rotate(${s * .35}deg)`); } },
    sur(x, y) { if (this.o) { this.o.c = sk(y - this.y0, -20, 170); if (this.o.c > 104 && !this.d) { this.d = 1; const o = this.o; this.o = null; sec_(o); } } }, birak() { this.o = null; this.d = 0; }},
  // ters duran fotoğraflar: çevir, sonra seç
  kart: {ip: ['Birisi buraya eski fotoğraflar bırakmış. Çevirsene.', 'Hangisi seni çağırıyor? Dokun, arkasını oku.'],
    kur(L) { L.forEach((o, i) => { const e = o.e = oge('kart', '', () => { if (o.a) sec_(o); else { this.L.forEach(p => { p.a = 0; p.e.classList.remove('acik'); }); o.a = 1; e.classList.add('acik'); Ses.dugme(); } }); const y = document.createElement('i'), z = document.createElement('b'); y.style.backgroundPosition = minik(o.k); z.textContent = o.m; e.firstChild.append(y, z); e.setAttribute('aria-label', o.m); o.a = 0; o.r = rn(-11, 11); }); },
    kare() { const n = this.L.length, dik = M.w < M.h, g = Math.min(dik ? M.w * .42 : M.w / n * .92, 230); this.L.forEach((o, i) => { const a = dik ? i % 2 : i, s = dik ? 2 : n; o.x = M.w / 2 + (a - (s - 1) / 2) * g; o.y = dik ? M.h * (.36 + .27 * (i >> 1)) : M.h * .5 + Math.abs(i - (n - 1) / 2) * 16; o.e.style.width = g * .86 + 'px'; koy(o.e, o.x, o.y + Math.sin(M.T * 1.2 + i) * 6, `rotate(${o.a ? 0 : o.r}deg) scale(${o.a ? 1.12 : 1})`); }); }},
  // etrafında dönen dilekler: çevir, öndekine dokun
  cark: {ip: ['Dilekler etrafımızda dönüyor! Parmağınla çevir.', 'Çevir çevir, hangisi önüne gelirse!'],
    kur(L) { L.forEach(o => { o.e = oge('carkli', o.m, () => { if (o.z > .55) sec_(o); else this.h = (this.L.indexOf(o) / this.L.length) * -PI2; }); }); this.a = 0; this.v = 1.6; this.h = null; },
    kare(dt) { if (this.h != null) { let f = ((this.h - this.a) % PI2 + PI2 + Math.PI) % PI2 - Math.PI; this.a += f * dt * 5; if (Math.abs(f) < .03) this.h = null; } else { this.a += this.v * dt; this.v += (.18 - this.v) * dt * .9; } const n = this.L.length; this.L.forEach((o, i) => { const t = this.a + i / n * PI2, z = Math.cos(t); o.z = (z + 1) / 2; const w = o.e.offsetWidth / 2; o.x = sk(M.w / 2 + Math.sin(t) * M.w * .34, w * .8, M.w - w * .8); o.y = M.h * .47 + z * M.h * .13 + Math.sin(M.T + i) * 6; o.e.style.zIndex = z * 50 + 60 | 0; o.e.style.opacity = .35 + .65 * o.z; koy(o.e, o.x, o.y, `scale(${.62 + .5 * o.z})`); }); },
    bas(x) { this.p = x; this.h = null; }, sur(x) { if (this.p == null) return; this.v = sk((x - this.p) * -.16, -7, 7) * -1; this.a += (x - this.p) / M.w * 3; this.p = x; }, birak() { this.p = null; }},
  // Kerem yürür, her durduğu yerde bir şey teklif eder
  yuru: {ip: ['Ben biraz dolaşayım, sen seç!', 'Gel, yürürken konuşalım.'],
    kur(L) { const m = Math.max(...L.map(o => o.v)); L.forEach(o => o.e = null); this.i = -1; this.b = oge('yurubalon', '', () => { const o = this.L[this.i]; if (o && this.du) { [o.x, o.y] = [this.x, this.y]; sec_(o); } }); const [u, v] = [K.u ?? .12, K.v ?? .78]; this.u = K.mod === 'govde' ? u : -.05; this.v = v; keremKoy({mod: 'govde', u: this.u, v: this.v, b: K.mod === 'govde' ? K.b : .3, poz: 'yuru'}); this.sonraki(); },
    sonraki(i) { this.i = i ?? (this.i + 1) % this.L.length; this.du = 0; this.b.classList.remove('gor'); },
    kare(dt) { const o = this.L[this.i]; if (!o) return; const dx = o.u - this.u, dy = o.v - this.v, d = Math.hypot(dx, dy); if (!this.du) { const h = Math.min(d, dt * .15); if (d > .004) { this.u += dx / d * h; this.v += dy / d * h; K.poz = 'yuru'; K.yon = dx < 0 ? -1 : 1; } else { this.du = 1; this.t0 = this.t; K.poz = 'isaret'; this.b.firstChild.textContent = HADI[this.i % HADI.length] + o.m; this.b.classList.add('gor'); Ses.konus(9); } } else if (this.t - this.t0 > 5.5 && this.L.length > 1) this.sonraki(); K.u = this.u; K.v = this.v; const [x, y, z] = ekr(this.u, this.v, .6), by = y - K.b * z - 14, w = this.b.offsetWidth / 2 + 12, hh = this.b.offsetHeight / 2; this.x = x; this.y = by; koy(this.b, sk(x, w, M.w - w), Math.max(76 + hh, by - hh)); },
    bas(x, y) { const [u] = tersi(x, y); let e = -1, m = 9; this.L.forEach((o, i) => { const d = Math.abs(o.u - u); if (d < m && i !== this.i) { m = d; e = i; } }); if (e >= 0) this.sonraki(e); }},
  // silkele, dökülsün
  salla: {ip: ['Silkele! Üst üste dokun, bak neler dökülecek!', 'Şunu bir sallasana, yukarıda bir şeyler var.'],
    kur(L) { for (const o of L) { o.e = null; o.vy = 0; } this.n = 0; this.p = null; },
    kare(dt) { for (const o of this.L) if (o.e) { const w = o.e.offsetWidth / 2 + 12, h = o.e.offsetHeight / 2, tb = sk(ekr(o.u, o.v)[1], 120, M.h - h - 26); o.vy += 900 * dt; o.y += o.vy * dt; if (o.y > tb) { if (o.vy > 60) Ses.damla(); o.y = tb; o.vy *= -.42; if (Math.abs(o.vy) < 30) o.vy = 0; } o.r *= 1 - dt * 2; koy(o.e, o.x = sk(o.x, w, M.w - w), o.y, `rotate(${o.r}deg)`); } },
    bas(x, y) { this.n++; halkaAt(x, y, 2.2); M.hx = rn(-.05, .05); M.hy = (sahne.hy || 0) + rn(-.03, .03); patla(x, y - 40, 12, 2, 190); Ses.nota(this.n % 6, .09); if (this.n % 2 === 0) { const o = this.L.find(o => !o.e); if (o) { o.e = oge('dusen', o.m, () => sec_(o)); const a = this.L.indexOf(o); o.x = (a + .5) / this.L.length * M.w; o.y = -50; o.r = rn(-40, 40); o.v = .5 + (a % 2 ? .06 : -.08); } } }}
};
const HADI = ['Hadi! ', 'Ya da… ', 'Şöyle yapsak? ', 'Buldum! '];
