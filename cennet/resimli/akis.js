'use strict';
const $ = i => document.getElementById(i), sec = a => a[Math.random() * a.length | 0];
const BOSDURUM = () => ({gez: {}, kisi: [], cevap: {}, saray: {}, boya: null, bos: 0, son: 'nehir', an: {}, anArasi: 0, tas: [], giris: 0}), DURUM = BOSDURUM();
try { Object.assign(DURUM, JSON.parse(localStorage.getItem('dahafazlasi') || '{}')); } catch (e) { }
const kaydet = () => { try { localStorage.setItem('dahafazlasi', JSON.stringify(DURUM)); } catch (e) { } };
const KIM = {s: 'selam', h: 'hayret', g: 'gulme', d: 'duygu', i: 'isaret', b: 'seyir'}, kimR = {};
for (const k in KIM) { kimR[k] = new Image(); kimR[k].src = `img/kerem-${KIM[k]}.webp`; }
let sahne = null, sira = [], sonra = null, yaz = null, kilit = false, bosZ, atlanan = {}, ilk = false;
const gezilen = () => Object.keys(DURUM.gez).filter(k => S[k]).length, TOPLAM = Object.keys(S).length, yeni = k => S[k] && !DURUM.gez[k];

// ---- konuşma ----
function yuz(k) { const e = $('kerem'); e.src = kimR[k].src; e.classList.remove('zip'); void e.offsetWidth; e.classList.add('zip'); }
function soyle(satirlar, bitince) { clearTimeout(bosZ); sira = satirlar.slice(); sonra = bitince; $('yollar').replaceChildren(); ilerle(); }
function ilerle() {
  if (yaz) { yaz.bit(); return; }
  if (!sira.length) { $('ileri').hidden = true; const f = sonra; sonra = null; if (f) f(); return; }
  const [k, m] = sira.shift(); yuz(k); $('ileri').hidden = true; const e = $('soz'); let i = 0; const H = [...m];
  const bit = () => { clearInterval(z); e.textContent = m; yaz = null; if (sira.length) $('ileri').hidden = false; else ilerle(); };
  const z = setInterval(() => { i++; e.textContent = H.slice(0, i).join(''); if (i % 3 === 1 && !sahne?.sakin) Ses.konus(H[i - 1].charCodeAt(0)); if (i >= H.length) bit(); }, sahne?.saygi || sahne?.sakin ? 42 : 24); yaz = {bit};
}
$('balon').addEventListener('click', () => { if (yaz || sira.length) ilerle(); });

// ---- dilekler ----
function dugme(ad, sinif, f) { const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.className = sinif || ''; b.style.animationDelay = $('yollar').children.length * .07 + 's'; b.onclick = e => { e.stopPropagation(); Ses.dugme(); f(e); }; $('yollar').append(b); return b; }
let tur = 0;
function dilekler(yeniTur) {
  const s = sahne, Y = $('yollar'); Y.replaceChildren(); if (!yeniTur) tur = 0;
  if (oyun) { dugme('Yeter, sırada ne var?', '', oyunBitti); return; }
  // Daha önce görülen hiçbir yer bir daha sunulmaz
  const Y0 = s.yol.filter(([k]) => yeni(k)), V = new Set(Y0.map(y => y[0])), D = GENEL.filter(([k]) => yeni(k) && !V.has(k)).sort(() => Math.random() - .5);
  let L = tur ? [...Y0.slice(4), ...D].slice(0, 4) : Y0.slice(0, 4); while (!tur && !s.sakin && (L.length < 3 || L.length < 4 && Math.random() < .6) && D.length) L.push(D.pop()); if (!L.length && D.length) L.push(D.pop());
  if (yeni('ufuk') && !tur && (gezilen() >= 15 || !L.length)) L = [['ufuk', 'Ufuktaki o ışığa gideyim'], ...L].slice(0, 4);
  if (s.id === 'ufuk' && !DURUM.an.donus) { dugme('Işığa doğru yürüyeyim', 'yeni', () => { if (!kilit) an('donus').then(donusten); }); return; }
  if (!L.length) { yuz('h'); $('soz').textContent = 'İnanmıyorum… Hepsini gördük! Baştan başlarsak bambaşka bir yoldan gideriz.'; dugme('Baştan başlayalım', 'yeni', sifirla); return; }
  if (s.boya && !tur) for (const [r, t] of BOYA) { const b = dugme('', 'renk', () => { DURUM.boya = t; M.tonH = t; kaydet(); patla(M.w / 2, M.h * .4, 40); Ses.hayret(); yuz('h'); }); b.style.background = r; b.setAttribute('aria-label', 'Gezegenin rengi'); }
  for (const [k, m] of L.slice(0, 4)) dugme(m, 'yeni', e => git(k, e.clientX, e.clientY));
  if (!tur) {
    if (s.yer && DURUM.gez.cep && !DURUM.saray[s.id]) dugme('Sarayımı cebimden çıkarayım', 'soh', sarayKoy);
    if (s.kisi) dugme(DURUM.kisi.length ? 'Birini daha çağırayım' : 'Sevdiklerimi çağırayım', 'soh', cagir);
    if (s.ozel === 'efendimiz' && !atlanan.ef) dugme('Bugün nasılsınız, ya Resûlallah?', 'soh', efendimizeSor);
    if (s.sor && !DURUM.cevap[s.id]) dugme('Bunu bir düşüneyim', 'soh', sor);
    if (s.m && !atlanan[s.id]) dugme('Kerem\'le muhabbet', 'soh', muhabbet);
  }
  if (!s.sakin && (tur || D.some(([k]) => !L.some(l => l[0] === k)))) dugme(tur ? 'Buradaki dilekler' : 'Başka ne istesem?', 'fazla', () => { tur = tur ? 0 : 1; dilekler(1); });
  bosZ = setTimeout(function bos() { if (yaz || s.saygi || s.sakin || !$('defter').hidden) return; if (DURUM.bos >= BOS.length) return; const [k, m] = BOS[DURUM.bos++]; kaydet(); yuz(k); $('soz').textContent = m; bosZ = setTimeout(bos, 26000); }, 20000);
}
const BOYA = [['#ff9ec4', [1.25, .85, 1.05]], ['#ffc66b', [1.3, 1.02, .68]], ['#7ce08a', [.8, 1.2, .8]], ['#7ad7ff', [.8, 1.05, 1.25]], ['#ffffff', [1, 1, 1]]];

// ---- sahne geçişi ----
async function git(k, x, y) {
  if (kilit) return; const a = k !== 'ufuk' && siradakiAn(); if (a) await an(a); DURUM.anArasi++; kilit = true; clearTimeout(bosZ); if (yaz) { const b = yaz; sira = []; sonra = null; b.bit(); } sira = []; sonra = null;
  const s = S[k]; $('alt').classList.add('gizli'); $('ayet').hidden = true; $('yer').classList.remove('a'); Ses.gecis(); oyun = null; if (x) patla(x, y, 26);
  try { await sahneGoster(s, x, y); } catch (e) { kilit = false; $('alt').classList.remove('gizli'); $('yollar').replaceChildren(); $('soz').textContent = 'Yol bir an sisle kaplandı. Bağlantını kontrol edip tekrar dokun.'; dugme('Tekrar dene', 'yeni', () => git(k)); return; }
  sahne = s; const ilkMi = true; DURUM.gez[k] = 1; DURUM.son = k; kaydet();
  konan = []; kisiler = []; parca.length = Math.min(parca.length, 40); havaKur(s.hava); Ses.ortam(s.ses, s.kip || 'huzur'); document.body.classList.toggle('aydin', !!s.isikli);
  if (s.boyali && DURUM.boya || s.boya && DURUM.boya) M.tonH = DURUM.boya;
  if (DURUM.saray[k] && s.yer) konan.push({n: 'saraysprite', u: s.yer[0], v: s.yer[1], b: s.yer[2], t: M.T + .8}); if (s.kisi) diz();
  s.yol.slice(0, 4).forEach(([a], i) => setTimeout(() => sahne === s && resimAl(S[a].r).catch(() => 0), 900 + i * 500)); // sıradakileri önceden indir
  await new Promise(r => setTimeout(r, 1150)); kilit = false; $('yer').textContent = s.ad; $('yer').classList.add('a'); if (ilkMi && !s.sakin && !s.saygi) Ses.hayret(); if (s.balina) Ses.balina(); if (s.nal) nal(s);
  $('alt').classList.remove('gizli'); $('alt').hidden = false; $('kerem').style.visibility = '';
  let L = s.soz; for (const t of DURUM.tas || []) if (KARSILIK[t]?.[0] === k) L = [...KARSILIK[t][1], ...L];
  if (k === 'nehir' && DURUM.giris === 1) { DURUM.giris = 2; kaydet(); L = [['d', 'Geçti. Hepsi geçti.'], ...L]; } const n = gezilen(); if (ilkMi && n === 15) L = [...L, ['b', 'Bu arada… Ufuktaki o ışığı sen de görüyor musun? Baştan beri orada.']]; if (ilkMi && n === 40) L = [...L, ['h', 'Kırk yer gezdik! Ve hâlâ merak ediyorum. Nasıl bitmez?']];
  if (s.saygi || s.sakin) L = s.soz;
  if (onSoz) { if (!s.saygi) L = [onSoz, ...L]; onSoz = null; }
  soyle(L, () => s.oyun ? oyunBasla(s) : ayetGoster(s, () => dilekler()));
}
function nal(s) { if (sahne !== s) return; Ses.nal(); setTimeout(() => nal(s), 520); }
function ayetGoster(s, f) { if (!s.ayet) return f(); const a = $('ayet'); a.querySelector('p').textContent = s.ayet[0]; a.querySelector('small').textContent = s.ayet[1]; a.hidden = false; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; clearTimeout(ayetGoster.z); if (!s.sakin && !s.isikli) ayetGoster.z = setTimeout(() => a.hidden = true, 14000); f(); }

// ---- oyunlar ----
function oyunBasla(s) { const o = Oyun[s.oyun]; sayac = 0; o.kur(); oyun = o; $('kerem').style.visibility = o.icinde ? 'hidden' : ''; $('soz').textContent = o.yon; yuz('i'); dilekler(); }
function oyunBitti() { if (!oyun) return; oyun = null; $('kerem').style.visibility = ''; const s = sahne; M.hx = 0; M.hy = s.hy || 0; if (sayac > 2) Ses.hayret(); soyle(s.sonra || [['s', 'Şimdi ne istersin?']], () => ayetGoster(s, () => dilekler())); }

// ---- özel anlar ----
function sarayKoy() { const s = sahne; DURUM.saray[s.id] = 1; kaydet(); konan.push({n: 'saraysprite', u: s.yer[0], v: s.yer[1], b: s.yer[2], t: M.T}); const [x, y] = ekr(s.yer[0], s.yer[1] - s.yer[2] / 2); patla(x, y, 60, 0, 320); Ses.hayret(); soyle([sec(KONDU)], () => dilekler()); }
const YERLER = {sofra: [[.67, .73, .19], [.33, .73, .19], [.6, .665, .14], [.4, .665, .14], [.76, .8, .25], [.25, .8, .25], [.445, .625, .1], [.56, .625, .1]], sahil: [[.38, .74, .19], [.6, .74, .19], [.46, .7, .16], [.535, .7, .16], [.29, .78, .23], [.69, .78, .23], [.21, .82, .27], [.78, .82, .27]]};
function diz() { const Y = YERLER[sahne.kisi]; kisiler = DURUM.kisi.slice(-8).map((ad, i) => ({ad, u: Y[i][0], v: Y[i][1], b: Y[i][2], r: i % 5, f: i * 1.7, t: M.T + .9 + i * .25})).sort((a, b) => a.v - b.v); if (kisiler.length) for (let i = 0; i < 3; i++) setTimeout(() => sahne?.kisi && Ses.gul(), 1800 + i * 1500); }
// Klavye yok: ışıklardan birine dokun, gelip otursun
const KIMLER = ['Annem', 'Babam', 'Eşim', 'Kardeşim', 'Evladım', 'Dedem', 'Ninem', 'Arkadaşım'];
function cagir() { $('ayet').hidden = true; clearTimeout(bosZ); $('yollar').replaceChildren(); yuz('s'); $('soz').textContent = DURUM.kisi.length ? 'Başka kim gelsin?' : 'Kimi özledin? Dokun, gelsin.'; for (const v of KIMLER.filter(k => !DURUM.kisi.includes(k))) dugme(v, 'soh', () => geldi(v)); if (DURUM.kisi.length) dugme('Herkes tamam', '', () => soyle(sahne.sonra || [['g', 'Tamamız! Eksik kimse yok.']], () => dilekler())); else dugme('Vazgeç', '', () => dilekler()); }
function geldi(v) { DURUM.kisi.push(v); if (DURUM.kisi.length > 8) DURUM.kisi.shift(); kaydet(); diz(); for (const k of kisiler) k.t = k.ad === v ? M.T : M.T - 2; const k = kisiler.find(k => k.ad === v), [x, y] = ekr(k.u, k.v - k.b / 2); patla(x, y, 40, k.r, 220); Ses.gul(); const [i, m] = GELDI[(DURUM.kisi.length - 1) % GELDI.length]; soyle([[i, m.replaceAll('{}', v)]], () => KIMLER.some(q => !DURUM.kisi.includes(q)) ? cagir() : soyle(sahne.sonra || [], () => dilekler())); }
// Soru yazılmaz, akıldan geçirilir
async function sor() { const s = sahne, n = ++anNo; clearTimeout(bosZ); $('alt').classList.add('gizli'); $('ayet').hidden = true; AN.hidden = false; $('gecb').onclick = () => { if (n === anNo) anNo++; }; DURUM.cevap[s.id] = 1; kaydet(); let ol = 0; try { await de(n, s.sor, 2600); await de(n, 'Aklından geçir. Hazır olunca parmağını basılı tut.', 100, 1); await basTut(n, 2600, .5, .72); ol = 1; } catch (e) { } sus(); tut = null; AN.hidden = true; if (ol) { Ses.hayret(); patla(M.w / 2, M.h * .5, 60, 0, 240); } if (sahne !== s) return; await new Promise(r => setTimeout(r, ol ? 1400 : 200)); $('alt').classList.remove('gizli'); ol ? soyle([['d', s.sakin ? 'Âmin.' : sec(['İçinde kalsın. En güzel yeri orası.', 'Yüzün değişti. Güzel bir şeydi, belli.'])]], () => dilekler()) : dilekler(); }
function muhabbet() { const s = sahne, [q, C] = s.m; atlanan[s.id] = 1; soyle([['b', q]], () => { for (const [c, k, t] of C) dugme(c, 'soh', () => soyle([[k, t]], () => dilekler())); }); }
function efendimizeSor() { atlanan.ef = 1; const s = sahne; clearTimeout(bosZ); $('alt').classList.add('gizli'); $('yer').classList.remove('a'); M.beyazH = 1; setTimeout(() => { if (sahne !== s) return; ayetGoster({isikli: 1, ayet: ['"Kişi sevdiği ile beraberdir."', 'Hz. Muhammed ﷺ, Buhârî, 6168']}, () => 0); Ses.nota(0, .06); setTimeout(() => { if (sahne !== s) return; $('alt').classList.remove('gizli'); soyle([['d', 'Bugün ne cevap verirdi, ben söyleyemem. Söylemediği bir sözü ona yakıştıramayız.'], ['d', 'Ama bunu söylemişti. Düşünsene… "Sevdiği ile beraber."']], () => dilekler()); }, 6500); }, 4500); }

// ---- dokunma: sürükle = etrafa bak ----
let bas = null; const tuval = $('gl');
tuval.addEventListener('pointerdown', e => { if (!e.isPrimary) return; tuval.setPointerCapture(e.pointerId); halkaAt(e.clientX, e.clientY, .8); if (anda) return; bas = {x: e.clientX, y: e.clientY, hx: M.hx, hy: M.hy, k: 0}; im.tx = e.clientX; im.ty = e.clientY; });
tuval.addEventListener('pointermove', e => { if (!e.isPrimary || !bas) return; im.tx = e.clientX; im.ty = e.clientY; if (Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 10) bas.k = 1; if (bas.k && Math.hypot(e.clientX - (bas.sx ?? bas.x), e.clientY - (bas.sy ?? bas.y)) > 46) { halkaAt(e.clientX, e.clientY, .45); bas.sx = e.clientX; bas.sy = e.clientY; } if (bas.k && oyun !== Oyun.ucus && oyun !== Oyun.balik) { const z = M.buy * M.z; M.hx = bas.hx - (e.clientX - bas.x) / z; M.hy = bas.hy - (e.clientY - bas.y) / z; } });
tuval.addEventListener('pointerup', e => { if (!e.isPrimary || !bas) return; const b = bas; bas = null; if (b.k || !sahne) return; if (document.body.classList.contains('izle')) { document.body.classList.remove('izle'); $('bIzle').textContent = 'Sadece izle'; return; } if (oyun?.dokun) oyun.dokun(e.clientX, e.clientY); else if (!oyun) { patla(e.clientX, e.clientY, 9, -1, 80); Ses.nota(Math.floor(e.clientX / M.w * 8), .05); if (sira.length || yaz) ilerle(); } });
tuval.addEventListener('pointercancel', () => bas = null); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

// ---- düğmeler ve defter ----
$('bSes').onclick = e => { const a = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', a); e.target.textContent = a ? 'Ses açık' : 'Ses kapalı'; Ses.ac(a); };
$('bIzle').onclick = e => { const a = document.body.classList.toggle('izle'); e.target.textContent = a ? 'Geri dön' : 'Sadece izle'; };
$('bDefter').onclick = () => {
  if (kilit) return; const I = $('izgara'); I.replaceChildren(); $('sayi').textContent = `${gezilen()} / ${TOPLAM} güzellik`;
  $('sifirla').className = ''; $('sifirla').textContent = 'Baştan başla';
  for (const k in S) { const v = DURUM.gez[k], b = document.createElement('div'), i = document.createElement('i'), n = SIRA.indexOf(S[k].r); b.append(i, v ? S[k].ad || 'Işık' : 'Henüz görmedin'); if (v) i.style.backgroundPosition = `${n % IZGARA / (IZGARA - 1) * 100}% ${(n / IZGARA | 0) / (IZGARA - 1) * 100}%`; else b.className = 'yok'; I.append(b); }
  $('defter').hidden = false; $('defter').scrollTop = 0;
};
$('kapat').onclick = () => $('defter').hidden = true;
function sifirla() { if (kilit) return; for (const k in DURUM) delete DURUM[k]; Object.assign(DURUM, BOSDURUM()); atlanan = {}; kaydet(); $('defter').hidden = true; an('giris').then(() => { DURUM.giris = 1; git('nehir', M.w / 2, M.h / 2); }); }
// Finalden sonra da görülmüş bir yere dönülmez: sıradaki yeni bir yerdir
let onSoz = null;
function donusten() { const D = GENEL.filter(([k]) => yeni(k) && k !== 'ufuk' && !S[k].saygi); if (!D.length) return devamSahne('ufuk'); DURUM.anArasi = 0; onSoz = ['s', 'İstersen devam ederiz. İstersen bugünlük bu kadar, ben hep buradayım.']; return git(D[Math.random() * D.length | 0][0]); }
async function devamSahne(k) { kilit = false; sahne = null; await sahneGoster(S[k]); sahne = S[k]; havaKur(S[k].hava); Ses.ortam(S[k].ses, S[k].kip || 'huzur'); $('alt').hidden = false; $('alt').classList.remove('gizli'); soyle([['s', 'İstersen buradan devam ederiz. İstersen bugünlük bu kadar, ben hep buradayım.']], () => dilekler()); }
$('sifirla').onclick = e => { const b = e.target; if (b.className) return sifirla(); b.className = 'emin'; b.textContent = 'Emin misin? Her şey silinir'; };

// ---- açılış ----
(async () => {
  const [d, m] = await Promise.all([yukle('img/derinlik.jpg?v=6'), yukle('img/hareket.jpg?v=6')]); dokuYap(d, 2); dokuYap(m, 4); const dv = gezilen() > 0 && S[DURUM.son], ilk = dv || S.nehir; await sahneGoster(ilk); havaKur('zerre');
  const b = $('basla'), c = $('bastan'); filmHazir('tas'); b.disabled = false; b.textContent = dv ? 'Devam et' : 'Başla'; c.hidden = !dv;
  const ac = () => { Ses.kur(); egimAc(); $('kapak').classList.add('git'); $('dugme').hidden = false; };
  c.onclick = () => { if (!c.dataset.emin) { c.dataset.emin = 1; c.textContent = 'Emin misin? Her şey silinir'; return; } ac(); sifirla(); };
  b.onclick = async () => { ac(); if (!DURUM.giris) { await an('giris'); DURUM.giris = 1; kaydet(); if (!dv) return git('nehir', M.w / 2, M.h * .55); return devamSahne(ilk.id); } if (!dv) return git('nehir', M.w / 2, M.h * .55); sahne = ilk; Ses.ortam(ilk.ses, ilk.kip || 'huzur'); $('alt').hidden = false; soyle([['s', 'Geri geldin! Gördüklerimizi geçtik, sırada hep yenisi var.']], () => dilekler()); };
})().catch(e => acilisHatasi(e?.message || 'resimler yüklenemedi'));
$('dugme').hidden = true; document.addEventListener('visibilitychange', () => { if (!document.hidden) sonT = 0; }); requestAnimationFrame(kare);
