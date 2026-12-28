'use strict';
const $ = i => document.getElementById(i), sec = a => a[Math.random() * a.length | 0], bekle = ms => new Promise(r => setTimeout(r, ms));
const BOSDURUM = () => ({gez: {}, kisi: [], cevap: {}, ip: {}, bos: 0, geldi: 0, kon: 0, son: 'nehir'});
const DURUM = BOSDURUM(); try { Object.assign(DURUM, JSON.parse(localStorage.getItem('dahafazlasi') || '{}')); } catch (e) { }
const kaydet = () => { try { localStorage.setItem('dahafazlasi', JSON.stringify(DURUM)); } catch (e) { } };
let sahne = null, kilit = false, no = 0; // no: sahne sayacı; eski sahnenin bekleyen işleri kendiliğinden düşer
const gezilen = () => Object.keys(DURUM.gez).filter(k => S[k]).length, TOPLAM = Object.keys(S).length, yeni = k => S[k] && !DURUM.gez[k];

// ---- Kerem: her sahnede başka bir yerde ----
const KIM = {s: 'selam', h: 'hayret', g: 'gulme', d: 'duygu', i: 'isaret', b: 'seyir'}, POZ = ['arka', 'otur', 'arkaotur', 'uc', 'yuz', 'yat', 'zipla', 'kay', 'isaret', 'yuru1', 'yuru2', 'yuru3', 'yuru4'], kr = {};
for (const k in KIM) kr[k] = `img/kerem-${KIM[k]}.webp`; for (const p of POZ) kr[p] = `img/govde-${p}.webp`; for (const k in KIM) new Image().src = kr[k];
// Tam boy çizimler yüklendiyse Kerem sahnenin içinde dolaşır; yoksa kenarlardan görünür
let govdeVar = false, sonMod = ''; Promise.all(POZ.map(p => yukle(kr[p]))).then(() => govdeVar = true, () => 0);
const KE = $('kerem'), BE = $('balon'); let K = {mod: 'yok'}, yuzu = 's', kx = 0, ky = 0, zip = 0;
function kaynak(p) { const y = kr[p]; if (KE.getAttribute('src') !== y) KE.src = y; }
function keremKoy(k) { K = {yon: 1, a: 0, ...k}; KE.hidden = K.mod === 'yok'; KE.classList.toggle('gor', K.mod !== 'yok'); }
const keremGit = () => KE.classList.remove('gor');
function keremDur(s) { let [mod, u, v, b, poz] = s.kr; if (mod === 'govde' && !govdeVar) mod = sec(['sol', 'sag', 'tepe', 'kenarSag', 'kenarSol', 'orta'].filter(m => m !== sonMod)); sonMod = mod; keremKoy({mod, u, v, b, poz}); }
adimlar.push(dt => { // Kerem'i ve balonunu her karede yerleştir
  if (K.mod === 'yok' || KE.hidden) { if (BE.classList.contains('gor')) balonYer(M.w / 2, M.h * .7, 0); return; }
  const w = M.w, h = M.h, dik = h > w, B = Math.min(h * (dik ? .27 : .44), w * .42), T = M.T; zip = Math.max(0, zip - dt * 2.6); const zp = Math.sin(zip * Math.PI) * 16, nef = 1 + .012 * Math.sin(T * 1.7); K.a = Math.min(1, K.a + dt * 2.2); const e = 1 - Math.pow(1 - K.a, 3), gz = KE.classList.contains('gor') ? 1 - e : 1;
  const ciz = (x, y, b, r = 0, sx = 1) => { KE.style.height = b + 'px'; const g = KE.offsetWidth; KE.style.transform = `translate(${x - g / 2}px,${y - b / 2}px) rotate(${r}deg) scale(${sx},${nef})`; return g; };
  if (K.mod === 'govde') { const p = K.poz === 'yuru' ? 'yuru' + (1 + (T * 6 | 0) % 4) : K.poz; kaynak(p); const [x, y, z] = ekr(K.u, K.v, .6), b = K.b * z, uc = p === 'uc' || p === 'yuz'; const Y = y - b / 2 + (uc ? Math.sin(T * 1.3) * 12 : 0) - zp * .6 + gz * 40, X = x + (uc ? Math.sin(T * .8) * 18 : 0); ciz(X, Y, b, uc ? Math.sin(T * 1.1) * 4 : 0, K.yon); balonYer(X, Y - b / 2 - 12, 1); return; }
  kaynak(yuzu); const g = B * 1.02;
  if (K.mod === 'sol' || K.mod === 'sag') { const s = K.mod === 'sol' ? 1 : -1, x = s > 0 ? g * .52 : w - g * .52; ciz(x - s * gz * g, h - B / 2 + 4 - zp, B, 0, s); dik ? balonYer(w / 2, h - B - 14, 1) : balonYer(x + s * g * .5, h - B * .62, s > 0 ? 2 : 3); }
  else if (K.mod === 'kose') { const b = B * .72, x = w - b * .56; ciz(x, h - b / 2 + 4 - zp + gz * b, b, 0, -1); balonYer(x - b * .5, h - b * .6, 3); }
  else if (K.mod === 'orta') { ciz(w / 2, h - B * .86 / 2 + 4 - zp + gz * B, B * .86); balonYer(w / 2, h - B * .86 - 12, 1); }
  else if (K.mod === 'tepe') { const x = w * (dik ? .4 : .66); ciz(x, B * .45 - gz * B + zp, B * .92, 180 + Math.sin(T * 1.2) * 4, -1); balonYer(x, B * .95 + 8, 4); }
  else { const s = K.mod === 'kenarSol' ? 1 : -1, x = s > 0 ? B * .2 : w - B * .2, y = h * (dik ? .6 : .5); ciz(x - s * gz * B, y, B * .95, s * (42 + zp * .4 + Math.sin(T * 1.4) * 2), s); dik ? balonYer(w / 2, y - B * .62, 1) : balonYer(x + s * B * .5, y, s > 0 ? 2 : 3); }
});
function balonYer(x, y, t) { // 1 üstünde, 2 sağında, 3 solunda, 4 altında, 0 ortada
  if (BE.hidden) return; const w = BE.offsetWidth, h = BE.offsetHeight; let a = x - w / 2, b = y - h / 2; if (t === 1) b = y - h; if (t === 2) a = x; if (t === 3) a = x - w; if (t === 4) b = y;
  BE.style.transform = `translate(${sk(a, 14, M.w - w - 14)}px,${sk(b, 72, M.h - h - 16)}px)`;
}

// ---- konuşma: söz bitince ya da dokununca ilerler ----
let yaz = null, devamEt = null;
async function soyle(L, kal = 0) {
  const n = no; for (const [k, m] of L) {
    if (n !== no) return; yuzu = k; zip = 1; BE.className = 't' + (sahne?.bl ?? 0); BE.hidden = false; const p = $('soz'), H = [...m]; const g = document.createTextNode(''), s = document.createElement('s'); s.textContent = m; p.replaceChildren(g, s); requestAnimationFrame(() => BE.classList.add('gor'));
    await new Promise(r => { let i = 0; const hiz = sahne?.saygi || sahne?.sakin ? 46 : 27; const bit = () => { clearInterval(z); g.data = m; s.textContent = ''; yaz = null; r(); }; const z = setInterval(() => { if (n !== no) return bit(); i++; g.data = H.slice(0, i).join(''); s.textContent = H.slice(i).join(''); if (i % 3 === 1 && !sahne?.sakin && !sahne?.saygi) Ses.konus(H[i - 1].charCodeAt(0)); if (i >= H.length) bit(); }, hiz); yaz = bit; });
    if (n !== no) return; if (kal && L[L.length - 1][1] === m) return;
    await dokunBekle(900 + m.length * 42);
  }
  BE.classList.remove('gor');
}
const dokunBekle = ms => new Promise(r => { const t = setTimeout(() => { devamEt = null; r(); }, ms); devamEt = () => { clearTimeout(t); devamEt = null; r(); }; });
function balonSus() { BE.classList.remove('gor'); }

// ---- sahneye giriş ----
async function git(k, x, y) {
  if (kilit) return; kilit = true; const n = ++no; yaz?.(); devamEt?.(); const s = S[k];
  balonSus(); keremGit(); $('ayet').hidden = true; $('yer').classList.remove('a'); $('form')?.remove(); Ses.gecis(); oyun = null; clearTimeout(bosZ); if (x) patla(x, y, 26);
  try { await sahneGoster(s, x, y); } catch (e) { bicimSok(); kilit = false; keremKoy({mod: 'sol'}); const b = oge('devam', 'Tekrar dene', () => { SH.replaceChildren(); git(k, x, y); }); koy(b, M.w / 2, M.h / 2); await soyle([['b', 'Yol bir an sisle kaplandı. Bağlantını kontrol edip tekrar dene.']], 1); return; }
  bicimSok(); KE.hidden = true; BE.hidden = true; sahne = s; DURUM.gez[k] = 1; DURUM.son = k; kaydet(); konan = []; kisiler = []; parca.length = Math.min(parca.length, 40); havaKur(s.hava); Ses.ortam(s.ses, s.kip || 'huzur'); document.body.classList.toggle('aydin', !!s.isikli);
  if (s.boyali && DURUM.boya) M.tonH = DURUM.boya; if (s.kisi) diz();
  await bekle(1350); if (n !== no) return; kilit = false; $('yer').textContent = s.ad; $('yer').classList.add('a'); setTimeout(() => n === no && $('yer').classList.remove('a'), 5200);
  if (!s.sakin && !s.saygi) Ses.hayret(); if (s.balina) Ses.balina(); if (s.nal) nal(n); keremDur(s); await bekle(420); await perde(s, n);
}
function nal(n) { if (n !== no) return; Ses.nal(); setTimeout(() => nal(n), 520); }
// Sahnenin akışı: söz, oyun, özel an, muhabbet, sonra seçenekler
async function perde(s, n) {
  const ok = () => n === no; const g = gezilen(); let L = s.soz; if (g === 15 && s.id !== 'ufuk') L = [...L, ['b', 'Bu arada… Ufuktaki o ışığı sen de görüyor musun? Baştan beri orada.']]; if (g === 40) L = [...L, ['h', 'Kırk yer gezdik! Ve hâlâ merak ediyorum. Nasıl bitmez?']];
  await soyle(L); if (!ok()) return;
  if (s.kisi && s.id !== 'kahkaha') { await cagir(); if (!ok()) return; }
  if (s.oyun) { await oyna(s); if (!ok()) return; }
  if (s.boya) { await boya(); if (!ok()) return; }
  if (s.sonra) { await soyle(s.sonra); if (!ok()) return; }
  if (s.ozel === 'efendimiz') { await efendimizeSor(); if (!ok()) return; }
  if (s.yer && DURUM.gez.cep && DURUM.kon < 4) { await sarayKoy(s); if (!ok()) return; }
  if (s.ayet) { await ayetGoster(s.ayet, 9000); if (!ok()) return; }
  if (s.m) { await muhabbet(s); if (!ok()) return; }
  if (s.sor) { await sor(s); if (!ok()) return; }
  if (s.son) { await soyle([['s', 'İstersen baştan başlar, her şeyi yeniden yaşarız. Defterde bir düğme var.']]); if (!ok()) return; }
  secim(s);
}
// ---- seçenekler: daha önce görülen hiçbir yer çıkmaz ----
let bosZ;
function dilekler(s, en = 3) {
  const L = s.yol.filter(([k]) => yeni(k)).slice(0, 4), V = new Set([...L.map(l => l[0])]); const kar = GENEL.filter(([k]) => yeni(k) && !V.has(k)).sort(() => Math.random() - .5);
  while (L.length < en && kar.length) L.push(kar.pop()); if (yeni('ufuk') && (gezilen() >= 15 && Math.random() < .3 || !L.length)) { if (L.length > 3) L.pop(); L.push(['ufuk', 'Ufuktaki o ışığa gideyim']); } return L;
}
function secim(s, zorla) {
  const L0 = zorla || dilekler(s, s.sakin ? 1 : 3); if (!L0.length) return hepsi();
  const VAR = [[.35, .36], [.66, .34], [.42, .6], [.7, .6]]; const L = L0.map(([k, m], i) => { const [u, v] = s.n[i] || VAR[i % 4]; return {k, m, u, v}; });
  const uygun = b => (b !== 'yuru' || govdeVar) && L.length > 1 || ['asili', 'basili', 'cizgi', 'tasi'].includes(b); const aday = zorla ? ['cark'] : s.b.filter(b => uygun(b) && !sonBicim.includes(b)); const ad = aday[0] || sec(Object.keys(Bicim).filter(b => uygun(b) && !sonBicim.includes(b) && b !== 'yuru'));
  bicimKur(ad, L); for (const o of L) resimAl(S[o.k].r).catch(() => 0);
  const n = no, i = DURUM.ip[ad] || 0, ipucu = Bicim[ad].ip[i]; DURUM.ip[ad] = i + 1; kaydet();
  if (ad === 'yuru') balonSus(); else if (ipucu && !s.saygi) { soyle([['i', ipucu]]).then(() => { if (n === no && K.mod !== 'govde') keremGit(); }); } else { balonSus(); if (K.mod !== 'govde') keremGit(); }
  bosKur(n, s); if (!zorla && !s.saygi && !s.sakin && ad !== 'cark') setTimeout(() => { if (n === no && bicim?.ad === ad && !secildi) dilekYildizi(s); }, 11000);
}
// Kayan yıldız: yakalayan bambaşka dilekler görür
function dilekYildizi(s) { const L = GENEL.filter(([k]) => yeni(k) && !bicim.L.some(o => o.k === k)).sort(() => Math.random() - .5).slice(0, 5); if (L.length < 3) return; const e = oge('kayan', '', () => { Ses.hayret(); patla(M.w * p, y(), 40, 0, 260); secim(s, L); }); e.setAttribute('aria-label', 'Dilek yıldızı'); let p = -.08; const y = () => M.h * (.13 + .1 * Math.sin(p * 3)); Ses.nota(7, .08); const f = dt => { if (!e.isConnected) return adimlar.splice(adimlar.indexOf(f), 1); p += dt * .075; koy(e, M.w * p, y()); if (Math.random() < .6) parca.push({x: M.w * p - 10, y: y(), vx: -30, vy: 10, t: 0, o: .9, r: 0, b: rn(8, 20)}); if (p > 1.1) e.remove(); }; setTimeout(() => adimlar.push(f)); }
function bosKur(n, s) { clearTimeout(bosZ); if (s.saygi || s.sakin) return; bosZ = setTimeout(async () => { if (n !== no || !bicim || secildi || DURUM.bos >= BOS.length || bicim.ad === 'yuru' || !$('defter').hidden) return; const l = BOS[DURUM.bos++]; kaydet(); if (K.mod !== 'govde') keremKoy({mod: sec(['sol', 'sag', 'tepe', 'kenarSag', 'kenarSol', 'orta'])}); await soyle([l]); if (n !== no) return; if (K.mod !== 'govde') keremGit(); bosKur(n, s); }, 21000); }
async function hepsi() { keremKoy({mod: 'orta'}); const b = oge('devam', 'Baştan başlayalım', () => sifirla()); koy(b, M.w / 2, M.h * .32); await soyle([['h', 'İnanmıyorum… Hepsini gördük!'], ['s', 'Baştan başlarsak bambaşka bir yoldan gideriz. Ne dersin?']], 1); }

// ---- özel anlar ----
async function ayetGoster([m, k], ms) { const a = $('ayet'); a.querySelector('p').textContent = m; a.querySelector('small').textContent = k; a.hidden = false; keremGit(); await dokunBekle(ms + m.length * 25); a.hidden = true; if (K.mod !== 'yok') { K.a = 0; KE.classList.add('gor'); } }
function oyna(s) { // süre dolunca ya da hedefe varınca kendiliğinden biter
  const o = Oyun[s.oyun], n = no; sayac = 0; if (K.mod !== 'govde') keremGit(); else if (['ucus', 'balik', 'dikim'].includes(s.oyun)) keremGit(); o.kur(); oyun = o; const eski = K; BE.className = 't3'; soyle([['i', o.yon]]);
  return new Promise(r => { const b = oge('devam', 'Devam', () => bit()); b.style.opacity = 0; const z = setTimeout(() => b.style.opacity = 1, 9000), t = setInterval(() => { if (n !== no) bit(); else koy(b, M.w - b.offsetWidth / 2 - 18, M.h - 44); }, 100); const bit = () => { clearTimeout(z); clearInterval(t); b.remove(); oyunBitti = () => 0; oyun = null; if (n === no) { M.hx = 0; M.hy = s.hy || 0; if (sayac > 2) Ses.hayret(); if (eski.mod !== 'yok') { K = eski; K.a = 0; KE.classList.add('gor'); } } r(); }; oyunBitti = bit; });
}
let oyunBitti = () => 0;
const secenekli = L => new Promise(r => { const O = L.map(([m, sf], i) => ({m, i, u: [.3, .66, .48][i], v: [.3, .37, .5][i], e: oge(sf || 'cevap', m, () => { const c = O; c.forEach(o => o.e.remove()); Ses.dugme(); clearInterval(z); r(i); })})); ayir(O, 90, M.h * .42); const n = no, f = () => { if (n !== no) { clearInterval(z); r(-1); return; } for (const o of O) { const [x, y] = yer(o); koy(o.e, x, y + Math.sin(M.T * 1.5 + o.i * 2) * 5); } }; const z = setInterval(f, 33); f(); });
async function muhabbet(s) { const [q, C] = s.m, n = no; await soyle([['b', q]], 1); if (n !== no) return; const i = await secenekli(C.map(c => [c[0]])); if (i >= 0) await soyle([[C[i][1], C[i][2]]]); }
function kagit(soru, yerT, gec) { return new Promise(r => { const f = document.createElement('form'), l = document.createElement('label'), g = document.createElement('input'), b = document.createElement('button'), v = document.createElement('button'), n = no; f.id = 'form'; f.autocomplete = 'off'; l.textContent = soru; l.htmlFor = g.id = 'giris'; g.maxLength = 120; g.placeholder = yerT; g.enterKeyHint = 'done'; b.textContent = 'Tamam'; v.type = 'button'; v.textContent = gec; f.append(l, g, b, v); const bit = x => { clearInterval(z); g.blur(); f.remove(); scrollTo(0, 0); r(x); }; f.onsubmit = e => { e.preventDefault(); const x = g.value.trim(); if (x) bit(x); }; v.onclick = () => bit(''); const z = setInterval(() => n !== no && bit(''), 300); document.body.append(f); }); }
async function sor(s) { const n = no; balonSus(); const v = await kagit(s.sor, 'Buraya yaz', 'Şimdi değil'); if (n !== no || !v) return; DURUM.cevap[s.id] = v; kaydet(); patla(M.w / 2, M.h * .4, 40, 0); Ses.hayret(); await soyle([['d', s.sakin ? 'Âmin. Sakladım, sadece burada.' : 'Defterine işledim. Sonra dönüp bakarsın.']]); }
const YERLER = {sofra: [[.67, .73, .19], [.33, .73, .19], [.6, .665, .14], [.4, .665, .14], [.76, .8, .25], [.25, .8, .25], [.445, .625, .1], [.56, .625, .1]], sahil: [[.38, .74, .19], [.6, .74, .19], [.46, .7, .16], [.535, .7, .16], [.29, .78, .23], [.69, .78, .23], [.21, .82, .27], [.78, .82, .27]]};
function diz() { const Y = YERLER[sahne.kisi]; kisiler = DURUM.kisi.slice(-8).map((ad, i) => ({ad, u: Y[i][0], v: Y[i][1], b: Y[i][2], r: i % 5, f: i * 1.7, t: M.T + .9 + i * .25})).sort((a, b) => a.v - b.v); if (kisiler.length) for (let i = 0; i < 3; i++) setTimeout(() => sahne?.kisi && Ses.gul(), 1800 + i * 1500); }
async function cagir() { const n = no; for (let i = 0; i < 8; i++) { const v = (await kagit(DURUM.kisi.length ? 'Başka kim gelsin?' : 'Kimi çağıralım?', 'Adı', DURUM.kisi.length ? 'Bu kadar yeter, başlayalım' : 'Baş başa kalalım')).slice(0, 22); if (n !== no || !v) return; DURUM.kisi.push(v); if (DURUM.kisi.length > 8) DURUM.kisi.shift(); diz(); for (const k of kisiler) k.t = k.ad === v ? M.T : M.T - 2; const k = kisiler.find(k => k.ad === v), [x, y] = ekr(k.u, k.v - k.b / 2); patla(x, y, 40, k.r, 220); Ses.gul(); const [f, m] = GELDI[DURUM.geldi++ % GELDI.length]; kaydet(); await soyle([[f, m.replaceAll('{}', v)]]); if (n !== no) return; } }
// Cebindeki sarayı parmağınla istediğin yere bırak
async function sarayKoy(s) { const n = no; soyle([['h', DURUM.kon ? 'Cebindeki saray yine kıpırdıyor!' : 'Cebin parlıyor! Saray çıkmak istiyor. Tut, istediğin yere bırak.']], 1); const e = document.createElement('div'); e.className = 'esya'; const i = document.createElement('img'); i.alt = ''; i.src = 'img/saraysprite.webp'; e.append(i); SH.append(e); let x = M.w / 2, y = M.h + 80, el = 0; const by = M.h * .74;
  const v = oge('devam', 'Cebimde kalsın', () => bitir(null)); let bitir; const son = new Promise(r => bitir = r); const f = dt => { if (n !== no) return bitir(null); if (!el) { x += (M.w / 2 - x) * dt * 5; y += (by + Math.sin(M.T * 2.4) * 8 - y) * dt * 5; } koy(e, x, y, `scale(${el ? 1.25 : 1})`); koy(v, M.w / 2, M.h - 40); }; adimlar.push(f);
  elde = {bas: (a, b) => { if (uz(a, b, x, y) < 100) el = 1; }, sur: (a, b) => { if (el) { x = a; y = b - 26; } }, birak: () => { if (el) { el = 0; if (y < by - 60) bitir([x, y]); } }}; const p = await son; adimlar.splice(adimlar.indexOf(f), 1); elde = null; e.remove(); v.remove(); if (n !== no) return; if (!p) { balonSus(); return; }
  const [u, w] = tersi(...p), b = sk(.16 + (w - .3) * .5, .16, .36); konan.push({n: 'saraysprite', u, v: w + b / 2, b, t: M.T}); patla(...p, 60, 0, 320); Ses.hayret(); await soyle([KONDU[DURUM.kon++ % KONDU.length]]); kaydet(); }
async function boya() { const n = no; soyle([['i', 'Parmağını gezegenin üstünde gezdir. Rengi seninle değişsin.']]); await new Promise(r => { let t = 0, d = 0; const f = dt => { t += dt; if (n !== no || d && t > 3 || t > 14) { adimlar.splice(adimlar.indexOf(f), 1); elde = null; r(); } }; const s = (x, y) => { d = 1; t = 0; const h = x / M.w * PI2; DURUM.boya = M.tonH = [1.02 + .34 * Math.cos(h), 1.02 + .28 * Math.cos(h + 2.1), 1.02 + .34 * Math.cos(h + 4.2)]; if (Math.random() < .4) { patla(x, y, 3, -1, 60); Ses.nota(x / M.w * 13 | 0, .05); } }; elde = {bas: s, sur: s, birak() { }}; adimlar.push(f); }); kaydet(); }
async function efendimizeSor() { const n = no; const i = await secenekli([['Bugün nasılsınız, ya Resûlallah?']]); if (i < 0) return; M.beyazH = 1; await bekle(4500); if (n !== no) return; Ses.nota(0, .06); await ayetGoster(['"Kişi sevdiği ile beraberdir."', 'Hz. Muhammed ﷺ, Buhârî, 6168'], 7000); if (n !== no) return; await soyle([['d', 'Bugün ne cevap verirdi, ben söyleyemem. Söylemediği bir sözü ona yakıştıramayız.'], ['d', 'Ama bunu söylemişti. Düşünsene… "Sevdiği ile beraber."']]); }

// ---- dokunma ----
let bas = null, elde = null; const disi = e => e.target.closest?.('#dugme,#defter,#kapak,#form');
document.addEventListener('pointerdown', e => {
  if (!e.isPrimary || disi(e) || !sahne || kilit) return; const x = e.clientX, y = e.clientY; bas = {x, y, hx: M.hx, hy: M.hy, k: 0, d: !!e.target.closest('.oge')}; im.tx = x; im.ty = y; halkaAt(x, y, .8); if (elde) elde.bas(x, y); else if (bicim && !oyun) bicim.bas?.(x, y);
});
document.addEventListener('pointermove', e => {
  if (!e.isPrimary || !bas) return; const x = e.clientX, y = e.clientY; im.tx = x; im.ty = y; if (uz(x, y, bas.x, bas.y) > 10) bas.k = 1; if (bas.k && uz(x, y, bas.sx ?? bas.x, bas.sy ?? bas.y) > 46) { halkaAt(x, y, .45); bas.sx = x; bas.sy = y; }
  if (elde) elde.sur(x, y); else if (bicim?.sur && !oyun) bicim.sur(x, y); else if (bas.k && oyun !== Oyun.ucus && oyun !== Oyun.balik) { const z = M.buy * M.z; M.hx = bas.hx - (x - bas.x) / z; M.hy = bas.hy - (y - bas.y) / z; }
});
const kalk = e => { if (!e.isPrimary || !bas) return; const b = bas, x = e.clientX, y = e.clientY; bas = null; if (elde) { elde.birak(x, y); return; } if (bicim && !oyun) bicim.birak?.(x, y); if (b.k || b.d) return; if (oyun?.dokun) { if (M.p > .6) oyun.dokun(x, y); return; } if (yaz) yaz(); else if (devamEt) devamEt(); else if (!bicim) { patla(x, y, 9, -1, 80); Ses.nota(Math.floor(x / M.w * 8), .05); } };
document.addEventListener('pointerup', kalk); document.addEventListener('pointercancel', e => { bicim?.birak?.(-1e4, -1e4); elde?.birak(); bas = null; });
addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dragstart', e => e.preventDefault());

// ---- defter ve sıfırlama ----
$('bSes').onclick = e => { const a = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', a); e.target.textContent = a ? 'Ses açık' : 'Ses kapalı'; Ses.ac(a); };
$('bDefter').onclick = () => {
  const I = $('izgara'), C = $('cevaplar'); I.replaceChildren(); C.replaceChildren(); $('sifirla').className = ''; $('sifirla').textContent = 'Baştan başla'; $('sayi').textContent = `${gezilen()} / ${TOPLAM} güzellik`;
  for (const k in S) { const v = DURUM.gez[k], b = document.createElement('div'), i = document.createElement('i'); b.append(i, v ? S[k].ad || 'Işık' : 'Henüz görmedin'); if (v) i.style.backgroundPosition = minik(k); else b.className = 'yok'; I.append(b); }
  const A = Object.entries(DURUM.cevap); if (A.length) { const h = document.createElement('h2'); h.textContent = 'Yazdıkların'; C.append(h); } for (const [k, v] of A) { const p = document.createElement('p'), q = document.createElement('small'); q.textContent = S[k]?.sor || ''; p.append(q, v); C.append(p); }
  $('defter').hidden = false; $('defter').scrollTop = 0;
};
$('kapat').onclick = () => $('defter').hidden = true;
function sifirla() { for (const k in DURUM) delete DURUM[k]; Object.assign(DURUM, BOSDURUM()); kaydet(); sonBicim = []; $('defter').hidden = true; SH.replaceChildren(); git('nehir', M.w / 2, M.h / 2); }
$('sifirla').onclick = e => { const b = e.target; if (b.className) return kilit ? 0 : sifirla(); b.className = 'emin'; b.textContent = 'Emin misin? Her şey silinir'; };

// ---- açılış ----
(async () => {
  const [d, m] = await Promise.all([yukle('img/derinlik.jpg'), yukle('img/hareket.jpg')]); dokuYap(d, 2); dokuYap(m, 4); const dv = gezilen() > 0, ilk = dv && S[DURUM.son] ? S[DURUM.son] : S.nehir; await sahneGoster(ilk); havaKur('zerre');
  const b = $('basla'), c = $('bastan'); b.disabled = false; b.textContent = dv ? 'Devam et' : 'Başla'; c.hidden = !dv;
  const ac = () => { Ses.kur(); egimAc(); $('kapak').classList.add('git'); setTimeout(() => $('kapak').hidden = true, 1300); $('dugme').hidden = false; };
  c.onclick = () => { if (!c.dataset.emin) { c.dataset.emin = 1; c.textContent = 'Emin misin? Her şey silinir'; return; } ac(); sifirla(); };
  b.onclick = async () => { ac(); if (!dv) return git('nehir', M.w / 2, M.h * .55); sahne = ilk; no++; Ses.ortam(ilk.ses, ilk.kip || 'huzur'); keremKoy({mod: 'sag'}); const n = no; await soyle([['s', 'Geri geldin! Gördüklerimizi geçtik, sırada hep yenisi var.']]); if (n === no) secim(ilk); };
})().catch(() => { $('basla').textContent = 'Açılamadı. Sayfayı yenile.'; });
document.addEventListener('visibilitychange', () => { if (!document.hidden) sonT = 0; }); requestAnimationFrame(kare);
