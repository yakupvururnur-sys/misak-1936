'use strict';
const $ = i => document.getElementById(i), sec = a => a[Math.random() * a.length | 0];
const DURUM = {gez: {}, kisi: [], cevap: {}, saray: {}, boya: null, son: 'nehir', bitti: 0};
try { Object.assign(DURUM, JSON.parse(localStorage.getItem('dahafazlasi') || '{}')); } catch (e) { }
const kaydet = () => { try { localStorage.setItem('dahafazlasi', JSON.stringify(DURUM)); } catch (e) { } };
const KIM = {s: 'selam', h: 'hayret', g: 'gulme', d: 'duygu', i: 'isaret', b: 'seyir'}, kimR = {};
for (const k in KIM) { kimR[k] = new Image(); kimR[k].src = `img/kerem-${KIM[k]}.webp`; }
let sahne = null, sira = [], sonra = null, yaz = null, kilit = false, bosZ, atlanan = {}, ilk = false;
const gezilen = () => Object.keys(DURUM.gez).filter(k => S[k] && k !== 'isin2').length, TOPLAM = Object.keys(S).filter(k => k !== 'isin2').length;

// ---- konuşma ----
function yuz(k) { const e = $('kerem'); e.src = kimR[k].src; e.classList.remove('zip'); void e.offsetWidth; e.classList.add('zip'); }
function soyle(satirlar, bitince) { clearTimeout(bosZ); sira = satirlar.slice(); sonra = bitince; $('yollar').replaceChildren(); $('form').hidden = true; ilerle(); }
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
  const s = sahne, Y = $('yollar'); Y.replaceChildren(); $('form').hidden = true; if (!yeniTur) tur = 0;
  if (oyun) { dugme('Yeter, sırada ne var?', '', oyunBitti); return; }
  let L = s.yol.map(([k, m]) => [k, m]); if (gezilen() >= 15 && !DURUM.gez.ufuk && s.id !== 'ufuk') L.unshift(['ufuk', 'Ufuktaki o ışığa gideyim']);
  L.sort((a, b) => !!DURUM.gez[a[0]] - !!DURUM.gez[b[0]]);
  if (tur) { // "daha fazlası": buradan görünmeyen dilekler de gelir
    const kalan = L.slice(4), V = new Set([...s.yol.map(y => y[0]), s.id]), D = GENEL.filter(([a]) => !V.has(a)).sort((a, b) => !!DURUM.gez[a[0]] - !!DURUM.gez[b[0]] || Math.random() - .5); L = [...kalan, ...D].slice(0, 4);
  }
  if (s.boya && !tur) for (const [r, t] of BOYA) { const b = dugme('', 'renk', () => { DURUM.boya = t; M.tonH = t; kaydet(); patla(M.w / 2, M.h * .4, 40); Ses.hayret(); yuz('h'); }); b.style.background = r; b.setAttribute('aria-label', 'Gezegenin rengi'); }
  for (const [k, m] of L.slice(0, 4)) dugme(m, DURUM.gez[k] ? '' : 'yeni', e => git(k, e.clientX, e.clientY));
  if (!tur) {
    if (s.yer && DURUM.gez.cep && !DURUM.saray[s.id]) dugme('Sarayımı cebimden çıkarayım', 'soh', sarayKoy);
    if (s.kisi) dugme(DURUM.kisi.length ? 'Birini daha çağırayım' : 'Sevdiğim birini çağırayım', 'soh', cagir);
    if (s.ozel === 'efendimiz' && !atlanan.ef) dugme('Bugün nasılsınız, ya Resûlallah?', 'soh', efendimizeSor);
    if (s.sor && !DURUM.cevap[s.id]) dugme('Bunu bir düşüneyim', 'soh', sor);
    if (s.m && !atlanan[s.id]) dugme('Kerem\'le muhabbet', 'soh', muhabbet);
  }
  if (!s.sakin) dugme(tur ? 'Buradaki dilekler' : 'Başka ne istesem?', 'fazla', () => { tur = tur ? 0 : 1; dilekler(1); });
  bosZ = setTimeout(function bos() { if (!$('form').hidden || yaz || s.saygi || s.sakin || !$('defter').hidden) return; const [k, m] = sec(BOS); yuz(k); $('soz').textContent = m; bosZ = setTimeout(bos, 26000); }, 20000);
}
// Her yerden dilenebilen şeyler
const GENEL = [['gok', 'Uçmak istiyorum'], ['yagmur', 'Altın gibi yağmur yağsın'], ['saray', 'Kendime bir saray yapayım'], ['sofra', 'En sevdiklerimle sofraya oturayım'], ['isin', 'Işın savaşı oynayalım'], ['gezegen', 'Kendi gezegenimi yapayım'], ['duello', 'Bir düello izleyeyim'], ['denizalti', 'Balık gibi yüzeyim'], ['balina', 'Bir balinayla tanışayım'], ['melek', 'Meleklerin selamını duyayım'], ['sinema', 'Bulutlarda sinema izleyeyim'], ['halid', 'Halid bin Velid\'in atının arkasında olayım'], ['dua', 'Dua ettiğim o geceyi göreyim'], ['sahil', 'Arkadaşlarımla sahilde oturayım'], ['cimen', 'Konuşan yıldızları dinleyeyim'], ['musab', 'Mus\'ab bin Umeyr\'le kahve içeyim'], ['efendimiz', 'Peygamber Efendimiz\'i ﷺ ziyaret edeyim'], ['aslan', 'Bir aslanın yelesine dokunayım'], ['dondurma', 'Dondurmadan dağlar olsun'], ['kucul', 'Karınca kadar küçüleyim'], ['kitaplik', 'Bütün kitapları okuyayım'], ['cocukluk', 'Çocukluğumun avlusuna döneyim'], ['mevsim', 'Dört mevsim aynı anda olsun'], ['samanyolu', 'Yıldızlarda kürek çekeyim'], ['halka', 'Bir gezegenin halkasında kayayım'], ['gemi', 'Nuh\'un gemisini göreyim'], ['sarkiagac', 'Ağaçlar şarkı söylesin'], ['carsi', 'Bulutlarda çarşı gezeyim'], ['kar', 'Üşütmeyen kar yağsın'], ['atlar', 'Suyun üstünde at koşturayım']];
const BOYA = [['#ff9ec4', [1.25, .85, 1.05]], ['#ffc66b', [1.3, 1.02, .68]], ['#7ce08a', [.8, 1.2, .8]], ['#7ad7ff', [.8, 1.05, 1.25]], ['#ffffff', [1, 1, 1]]];

// ---- sahne geçişi ----
async function git(k, x, y) {
  if (kilit) return; kilit = true; clearTimeout(bosZ); if (yaz) { const b = yaz; sira = []; sonra = null; b.bit(); } sira = []; sonra = null;
  const s = S[k]; $('alt').classList.add('gizli'); $('ayet').hidden = true; $('yer').classList.remove('a'); Ses.gecis(); oyun = null; if (x) patla(x, y, 26);
  try { await sahneGoster(s, x, y); } catch (e) { kilit = false; $('alt').classList.remove('gizli'); $('yollar').replaceChildren(); $('soz').textContent = 'Yol bir an sisle kaplandı. Bağlantını kontrol edip tekrar dokun.'; dugme('Tekrar dene', 'yeni', () => git(k)); return; }
  sahne = s; const ilkMi = !DURUM.gez[k]; DURUM.gez[k] = (DURUM.gez[k] || 0) + 1; DURUM.son = k === 'isin2' ? 'isin' : k; kaydet();
  konan = []; kisiler = []; parca.length = Math.min(parca.length, 40); havaKur(s.hava); Ses.ortam(s.ses, s.kip || 'huzur'); document.body.classList.toggle('aydin', !!s.isikli);
  if (s.boyali && DURUM.boya || s.boya && DURUM.boya) M.tonH = DURUM.boya;
  if (DURUM.saray[k] && s.yer) konan.push({n: 'saraysprite', u: s.yer[0], v: s.yer[1], b: s.yer[2], t: M.T + .8}); if (s.kisi) diz();
  s.yol.slice(0, 4).forEach(([a], i) => setTimeout(() => sahne === s && resimAl(S[a].r).catch(() => 0), 900 + i * 500)); // sıradakileri önceden indir
  await new Promise(r => setTimeout(r, 1150)); kilit = false; $('yer').textContent = s.ad; $('yer').classList.add('a'); if (ilkMi && !s.sakin && !s.saygi) Ses.hayret(); if (s.balina) Ses.balina(); if (s.nal) nal(s);
  $('alt').classList.remove('gizli'); $('alt').hidden = false; $('kerem').style.visibility = '';
  let L = ilkMi ? s.soz : [sec(TEKRAR)]; const n = gezilen(); if (ilkMi && n === 15) L = [...L, ['b', 'Bu arada… Ufuktaki o ışığı sen de görüyor musun? Baştan beri orada.']]; if (ilkMi && n === 40) L = [...L, ['h', 'Kırk yer gezdik! Ve hâlâ merak ediyorum. Nasıl bitmez?']];
  if (s.saygi || s.sakin) L = s.soz;
  soyle(L, () => s.oyun ? oyunBasla(s) : ayetGoster(s, () => dilekler()));
}
function nal(s) { if (sahne !== s) return; Ses.nal(); setTimeout(() => nal(s), 520); }
function ayetGoster(s, f) { if (!s.ayet) return f(); const a = $('ayet'); a.querySelector('p').textContent = s.ayet[0]; a.querySelector('small').textContent = s.ayet[1]; a.hidden = false; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; clearTimeout(ayetGoster.z); if (!s.sakin && !s.isikli) ayetGoster.z = setTimeout(() => a.hidden = true, 14000); f(); }

// ---- oyunlar ----
function oyunBasla(s) { const o = Oyun[s.oyun]; sayac = 0; o.kur(); oyun = o; $('soz').textContent = o.yon; yuz('i'); dilekler(); }
function oyunBitti() { if (!oyun) return; oyun = null; const s = sahne; M.hx = 0; M.hy = s.hy || 0; if (sayac > 2) Ses.hayret(); soyle(s.sonra || [['s', 'Şimdi ne istersin?']], () => ayetGoster(s, () => dilekler())); }

// ---- özel anlar ----
function sarayKoy() { const s = sahne; DURUM.saray[s.id] = 1; kaydet(); konan.push({n: 'saraysprite', u: s.yer[0], v: s.yer[1], b: s.yer[2], t: M.T}); const [x, y] = ekr(s.yer[0], s.yer[1] - s.yer[2] / 2); patla(x, y, 60, 0, 320); Ses.hayret(); soyle([sec(KONDU)], () => dilekler()); }
const YERLER = {sofra: [[.67, .73, .19], [.33, .73, .19], [.6, .665, .14], [.4, .665, .14], [.76, .8, .25], [.25, .8, .25], [.445, .625, .1], [.56, .625, .1]], sahil: [[.38, .74, .19], [.6, .74, .19], [.46, .7, .16], [.535, .7, .16], [.29, .78, .23], [.69, .78, .23], [.21, .82, .27], [.78, .82, .27]]};
function diz() { const Y = YERLER[sahne.kisi]; kisiler = DURUM.kisi.slice(-8).map((ad, i) => ({ad, u: Y[i][0], v: Y[i][1], b: Y[i][2], r: i % 5, f: i * 1.7, t: M.T + .9 + i * .25})).sort((a, b) => a.v - b.v); if (kisiler.length) for (let i = 0; i < 3; i++) setTimeout(() => sahne?.kisi && Ses.gul(), 1800 + i * 1500); }
function iste(yer, tamam) { clearTimeout(bosZ); $('yollar').replaceChildren(); const f = $('form'), g = $('giris'); f.hidden = false; g.value = ''; g.placeholder = yer; g.setAttribute('aria-label', yer); g.focus(); dugme('Vazgeç', '', () => { g.blur(); dilekler(); }); f.onsubmit = e => { e.preventDefault(); const v = g.value.trim(); if (!v) return; g.blur(); f.hidden = true; scrollTo(0, 0); tamam(v); }; }
function cagir() { $('ayet').hidden = true; iste('Adı ne?', v => { DURUM.kisi.push(v.slice(0, 22)); if (DURUM.kisi.length > 8) DURUM.kisi.shift(); kaydet(); diz(); for (const k of kisiler) k.t = k.ad === v.slice(0, 22) ? M.T : M.T - 2; const k = kisiler.find(k => k.ad === v.slice(0, 22)), [x, y] = ekr(k.u, k.v - k.b / 2); patla(x, y, 40, k.r, 220); Ses.gul(); const [i, m] = sec(GELDI); const n = DURUM.kisi.length; soyle([[i, m.replace('{}', v.slice(0, 22))], ...(n === 3 && sahne.sonra ? sahne.sonra : [])], () => dilekler()); }); }
function sor() { const s = sahne; soyle([['b', s.sor]], () => iste('Buraya yaz', v => { DURUM.cevap[s.id] = v; kaydet(); patla(M.w / 2, M.h * .4, 40, 0); Ses.hayret(); soyle([['d', s.sakin ? 'Âmin. Sakladım, sadece burada.' : sec(['Bunu defterine yazdım. Sonra dönüp bakarsın.', 'Güzel… Bunu unutma, deftere işledim.'])]], () => dilekler()); })); }
function muhabbet() { const s = sahne, [q, C] = s.m; atlanan[s.id] = 1; soyle([['b', q]], () => { for (const [c, k, t] of C) dugme(c, 'soh', () => soyle([[k, t]], () => dilekler())); }); }
function efendimizeSor() { atlanan.ef = 1; const s = sahne; clearTimeout(bosZ); $('alt').classList.add('gizli'); $('yer').classList.remove('a'); M.beyazH = 1; setTimeout(() => { if (sahne !== s) return; ayetGoster({isikli: 1, ayet: ['"Kişi sevdiği ile beraberdir."', 'Hz. Muhammed ﷺ, Buhârî, 6168']}, () => 0); Ses.nota(0, .06); setTimeout(() => { if (sahne !== s) return; $('alt').classList.remove('gizli'); soyle([['d', 'Bugün ne cevap verirdi, ben söyleyemem. Söylemediği bir sözü ona yakıştıramayız.'], ['d', 'Ama bunu söylemişti. Düşünsene… "Sevdiği ile beraber."']], () => dilekler()); }, 6500); }, 4500); }

// ---- dokunma: sürükle = etrafa bak ----
let bas = null; const tuval = $('gl');
tuval.addEventListener('pointerdown', e => { if (!e.isPrimary) return; tuval.setPointerCapture(e.pointerId); bas = {x: e.clientX, y: e.clientY, hx: M.hx, hy: M.hy, k: 0}; im.tx = e.clientX; im.ty = e.clientY; });
tuval.addEventListener('pointermove', e => { if (!e.isPrimary || !bas) return; im.tx = e.clientX; im.ty = e.clientY; if (Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 10) bas.k = 1; if (bas.k && oyun !== Oyun.ucus && oyun !== Oyun.balik) { const z = M.buy * M.z; M.hx = bas.hx - (e.clientX - bas.x) / z; M.hy = bas.hy - (e.clientY - bas.y) / z; } });
tuval.addEventListener('pointerup', e => { if (!e.isPrimary || !bas) return; const b = bas; bas = null; if (b.k || !sahne) return; if (document.body.classList.contains('izle')) { document.body.classList.remove('izle'); $('bIzle').textContent = 'Sadece izle'; return; } if (oyun?.dokun) oyun.dokun(e.clientX, e.clientY); else if (!oyun) { patla(e.clientX, e.clientY, 9, -1, 80); Ses.nota(Math.floor(e.clientX / M.w * 8), .05); if (sira.length || yaz) ilerle(); } });
tuval.addEventListener('pointercancel', () => bas = null); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

// ---- düğmeler ve defter ----
$('bSes').onclick = e => { const a = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', a); e.target.textContent = a ? 'Ses açık' : 'Ses kapalı'; Ses.ac(a); };
$('bIzle').onclick = e => { const a = document.body.classList.toggle('izle'); e.target.textContent = a ? 'Geri dön' : 'Sadece izle'; };
$('bDefter').onclick = () => {
  if (kilit) return; const I = $('izgara'), C = $('cevaplar'); I.replaceChildren(); C.replaceChildren(); $('sayi').textContent = `${gezilen()} / ${TOPLAM} güzellik`;
  for (const k in S) { if (k === 'isin2') continue; const s = S[k], v = DURUM.gez[k], b = document.createElement('button'), i = document.createElement('i'), n = SIRA.indexOf(s.r); b.append(i, v ? s.ad || 'Işık' : 'Henüz görmedin'); if (v) { i.style.backgroundPosition = `${n % 8 / 7 * 100}% ${(n >> 3) / 7 * 100}%`; b.onclick = () => { $('defter').hidden = true; git(k); }; } else { b.className = 'yok'; b.disabled = true; } I.append(b); }
  const A = Object.entries(DURUM.cevap); if (A.length) { const h = document.createElement('h2'); h.textContent = 'Yazdıkların'; C.append(h); } for (const [k, v] of A) { const p = document.createElement('p'), q = document.createElement('small'); q.textContent = S[k]?.sor || ''; p.append(q, v); C.append(p); }
  $('defter').hidden = false; $('defter').scrollTop = 0;
};
$('kapat').onclick = () => $('defter').hidden = true;

// ---- açılış ----
(async () => {
  const [d] = await Promise.all([yukle('img/derinlik.jpg')]); dokuYap(d, 2); await sahneGoster(S.nehir); havaKur('zerre');
  const b = $('basla'), dv = gezilen() > 1; b.disabled = false; b.textContent = dv ? 'Kaldığın yerden devam et' : 'Başla';
  b.onclick = () => { Ses.kur(); $('kapak').classList.add('git'); $('dugme').hidden = false; git(dv && S[DURUM.son] ? DURUM.son : 'nehir', M.w / 2, M.h * .55); };
})().catch(() => { $('basla').textContent = 'Açılamadı. Sayfayı yenile.'; });
$('dugme').hidden = true; document.addEventListener('visibilitychange', () => { if (!document.hidden) { sonT = 0; } }); requestAnimationFrame(kare);
