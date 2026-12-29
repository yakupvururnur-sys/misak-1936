'use strict';
// Sessiz anlar: açılış ("Bitti"), yolda habersiz gelen küçük olaylar ve sabaha dönüş.
// Kural: az yazı, tek hareket, uzun sessizlik. Klavye yok; oyuncu aklından geçirir, sadece dokunur.
const TASLAR = {hastalik: 'Hastalık', yalnizlik: 'Yalnızlık', gecim: 'Geçim derdi', ayrilik: 'Ayrılık', haksizlik: 'Haksızlık', kaygi: 'Yarın kaygısı', anlasilmamak: 'Kimsenin anlamaması', yorgunluk: 'Hiç bitmeyen yorgunluk'};
// Seçilen dert, hiç beklenmeyen bir durakta güzelleşmiş olarak karşısına çıkar
const KARSILIK = {
  hastalik: ['atlar', [['d', 'Hastalık demiştin. Merdiven çıkmak bile yoruyordu.'], ['h', 'Şimdi kendine bak. Atlarla yarışıyorsun!']]],
  yalnizlik: ['sofra', [['d', 'Yalnızlık demiştin…'], ['s', 'Bak, sandalyeleri saydım. Hepsi seni bekliyormuş.']]],
  gecim: ['carsi', [['d', 'Geçim derdi demiştin. Ay sonunu düşünmekten uyuyamazdın.'], ['g', 'Burada kimse fiyat söylemiyor. Al, hepsi senin!']]],
  ayrilik: ['sahil', [['d', 'Ayrılık demiştin.'], ['b', 'Burada "hoşça kal" diye bir söz yokmuş. Sordum, kimse bilmiyor.']]],
  haksizlik: ['melek', [['d', 'Haksızlık demiştin. Kimse görmedi sanmıştın.'], ['d', 'Bak, selam tam da sabrına geliyor.']]],
  kaygi: ['cadir', [['d', 'Yarın kaygısı demiştin.'], ['b', 'Yarın geldi. Ve böyle bir sabahmış.']]],
  anlasilmamak: ['balina', [['d', 'Kimse beni anlamıyor demiştin.'], ['h', 'Balina sana baktı, tek kelime etmeden anladı.']]],
  yorgunluk: ['cimen', [['d', 'Hiç bitmeyen bir yorgunluk demiştin.'], ['b', 'Uzan. Bu sefer kimse kaldırmayacak seni.']]]
};
const AN = document.getElementById('an'), AY = document.getElementById('anyazi'), AT = document.getElementById('antus');
const varMi = r => SIRA.includes(r), ilkVar = (...r) => r.find(varMi);
let HIZ = 1; // yalnızca denemelerde kısaltmak için
let anNo = 0, anda = false, basili = null; // basili: parmak ekrandaysa {x, y}
document.addEventListener('pointerdown', e => { if (e.isPrimary) basili = {x: e.clientX, y: e.clientY}; }, true);
document.addEventListener('pointermove', e => { if (e.isPrimary && basili) { basili.x = e.clientX; basili.y = e.clientY; } }, true);
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => { if (e.isPrimary) basili = null; }, true);
class Gec extends Error { }
// Her bekleyiş, an değişmişse ya da "Şimdi değil" denmişse kendini bırakır
const say_ = n => { if (n !== anNo) throw new Gec(); };
const dur = async (n, ms) => { const s = performance.now(); ms *= HIZ; while (performance.now() - s < ms) { await new Promise(r => setTimeout(r, 40)); say_(n); } };
const kosul = async (n, f) => { while (!f()) { await new Promise(r => setTimeout(r, 40)); say_(n); } };
async function de(n, m, ms = 1500 + m.length * 55, kal) { AY.textContent = m; AY.classList.add('a'); await dur(n, 1100 + ms); if (!kal) { AY.classList.remove('a'); await dur(n, 1000); } }
const sus = () => AY.classList.remove('a');
async function goster(n, r, s = {}) { await sahneGoster({r, golge: 0, ...s}); await dur(n, 1300); }
async function ayetDe(n, m, k, ms = 5200) { ayetGoster({isikli: 1, ayet: [m, k]}, () => 0); await dur(n, ms + m.length * 45); $('ayet').hidden = true; await dur(n, 600); }
// Parmağını basılı tut: kaldırınca durur, sıfırlanmaz
let tut = null;
async function basTut(n, ms, u = .5, v = .55) { tut = {p: 0, u, v}; const s0 = performance.now(); let o = s0; while (tut.p < 1) { await new Promise(r => setTimeout(r, 30)); say_(n); const t = performance.now(); if (basili) { const e = Math.floor(tut.p * 9); tut.p += (t - o) / ms; if (Math.floor(tut.p * 9) > e) Ses.nota(e, .05); } o = t; } tut = null; }
adimlar.push(() => { if (!tut) return; const [x, y] = basili ? [basili.x, basili.y] : [M.w * tut.u, M.h * tut.v], r = 58, q = .5 + .5 * Math.sin(M.T * 2.6); g2.globalCompositeOperation = 'lighter'; nokta(0, x, y, basili ? 190 + tut.p * 260 : 110 + q * 40, basili ? .75 : .5); g2.globalCompositeOperation = 'source-over'; g2.lineWidth = 5; g2.lineCap = 'round'; g2.strokeStyle = '#ffffff40'; g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.stroke(); if (tut.p > 0) { g2.strokeStyle = '#ffe3a0'; g2.beginPath(); g2.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + PI2 * tut.p); g2.stroke(); } });
// Sinematik film: gelmezse oyun durmaz, geçilir
const filmler = {}; const filmHazir = ad => filmler[ad] || (filmler[ad] = (() => { const v = document.createElement('video'); v.src = `film/${ad}.mp4?v=7`; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.className = 'film'; return v; })());
async function film(n, ad, {ses, kapat = 900} = {}) {
  const v = filmHazir(ad); document.body.insertBefore(v, document.getElementById('yer')); try { v.currentTime = 0; await Promise.race([v.play(), new Promise((_, r) => setTimeout(r, 6000))]); } catch (e) { v.remove(); return false; }
  requestAnimationFrame(() => v.classList.add('a')); try { ses?.(v); const s = performance.now(); await kosul(n, () => v.ended || v.error || performance.now() - s > 16000); } finally { v.classList.remove('a'); setTimeout(() => { v.pause(); v.remove(); }, kapat); } return true;
}
const zamanla = (v, L) => { const t = setInterval(() => { if (v.ended || !v.isConnected) return clearInterval(t); while (L.length && v.currentTime >= L[0][0]) L.shift()[1](); }, 30); };
// Işıktan bir figür: sirt → yüzü döner gibi parlar ve kollarını açar
let figur = null; adimlar.push(() => { if (!figur) return; const f = figur, [x, y, z] = ekr(f.u, f.v, .6), b = f.b * z, g = Math.min(1, (M.T - f.t) / 2.4); g2.globalCompositeOperation = 'lighter'; nokta(0, x, y - b * .5, b * (1.6 + f.p * 2), .28 * g + f.p * .35); g2.globalCompositeOperation = 'source-over'; const ciz = (r, a) => { if (a <= 0) return; g2.globalAlpha = a * g; g2.drawImage(kisiR[r], x - b * .385, y - b + Math.sin(M.T * 1.4) * b * .008, b * .77, b); }; ciz(f.r0 ?? 3, 1 - f.p); ciz(f.r1 ?? 4, f.p); g2.globalAlpha = 1; });
function anBasla() { anda = true; kilit = true; clearTimeout(bosZ); sira = []; sonra = null; if (yaz) { yaz.bit(); sonra = null; } $('alt').classList.add('gizli'); $('ayet').hidden = true; $('yer').classList.remove('a'); $('dugme').hidden = true; AN.hidden = false; AT.replaceChildren(); sus(); oyun = null; konan = []; kisiler = []; sahne = null; document.body.classList.remove('izle', 'aydin'); return ++anNo; }
function anBitir() { anNo++; anda = false; kilit = false; tut = null; figur = null; AN.hidden = true; AN.className = ''; sus(); AT.replaceChildren(); document.querySelectorAll('.saat,.canta').forEach(e => e.remove()); $('dugme').hidden = false; Ses.kis(1); M.dlH = 0; }
function tus(m, f, s = '') { const b = document.createElement('button'); b.type = 'button'; b.textContent = m; b.className = s; b.onclick = e => { e.stopPropagation(); f(b); }; AT.append(b); return b; }
// Bir anı oynat; "Şimdi değil" her zaman köşede
async function an(ad) { const n = anBasla(); DURUM.an[ad] = 1; DURUM.anArasi = 0; kaydet(); $('gecb').onclick = () => { if (n === anNo) anNo++; }; try { await ANLAR[ad].f(n); } catch (e) { if (!(e instanceof Gec)) console.warn('an', ad, e); } anBitir(); }

const ANLAR = {
  // Açılış: dünyanın yükü, uzun bir yürüyüş, bırakmak
  giris: {f: async n => {
    Ses.ortam('yagmur', 'sessiz'); havaKur('yagmur'); AN.className = 'koyu'; await goster(n, ilkVar('taslar', 'yagmurcam', 'dua'), {ton: [.62, .7, .86], sakin: 1});
    await de(n, 'Uzun bir yoldan geldin.'); await de(n, 'Seni en çok ne yordu?', 300, 1); DURUM.tas = []; let hazir_ = false, ok = null;
    AT.className = 'taslar'; Object.entries(TASLAR).forEach(([k, m], i) => { const b = tus(m, b => { if (b.disabled) return; b.disabled = true; DURUM.tas.push(k); Ses.gum(); b.classList.add('dus'); M.hy = .02; if (!ok) ok = tus('Yola çıkalım', () => hazir_ = true, 'cik'); }, 'tas t' + i % 4); b.style.animationDelay = i * .09 + 's'; });
    await kosul(n, () => hazir_); AT.replaceChildren(); AT.className = ''; sus(); kaydet(); filmHazir('tas'); filmHazir('kapi'); await dur(n, 700);
    await goster(n, ilkVar('sokak', 'dua'), {ton: [.72, .8, .95], sakin: 1}); await de(n, 'Parmağını ekrana bas ve yürü.', 200, 1); await kosul(n, () => basili); sus();
    const D = DURUM.tas.map(k => TASLAR[k]), soz = [[.12, D[0] + ' ağırdı.'], [.36, D.length > 1 ? D[1] + ' daha da ağırdı.' : 'Kimse bilmedi ne kadar ağır olduğunu.'], [.6, 'Ama hep bir adım daha attın.'], [.84, 'Az kaldı.']]; let p = 0, ad = 0, o = performance.now(), dn = 0, son = 0;
    while (p < 1) { await new Promise(r => setTimeout(r, 30)); say_(n); const t = performance.now(), dt = (t - o) / 1000; o = t; if (basili) { p += dt / 15; dn = 0; ad += dt; if (ad > .82) { ad = 0; Ses.adim(); M.hy = M.hy > 0 ? -.014 : .014; } if (soz.length && p > soz[0][0]) { AY.textContent = soz.shift()[1]; AY.classList.add('a'); son = t; } else if (son && t - son > 3000) { sus(); son = 0; } } else { dn += dt; if (dn > 1.6 && !son) { AY.textContent = 'Biraz dinlen. Sonra devam ederiz.'; AY.classList.add('a'); if (dn > 1.7) dn = -99; } } M.dlH = .05 + p * .95; M.tonH = [.72 + p * .3, .8 + p * .16, .95 - p * .05]; }
    sus(); havaKur(''); Ses.ortam('', 'sessiz'); M.dlH = 0; await goster(n, ilkVar('kapi', 'yildizici'), {ton: [.8, .78, .8]}); await dur(n, 600); await de(n, 'Artık bırakabilirsin.', 200, 1); await kosul(n, () => !basili); sus(); await dur(n, 500);
    await film(n, 'tas', {ses: v => zamanla(v, [[.74, () => Ses.gum()], [.95, () => Ses.gum()], [1.15, () => Ses.gum()], [2.2, () => Ses.nota(0, .08)], [2.9, () => Ses.nota(2, .08)], [3.5, () => Ses.nota(4, .09)], [4.1, () => Ses.nota(6, .1)]])});
    AN.className = 'siyah'; Ses.kis(0); await dur(n, 1800); AY.classList.add('dev'); await de(n, 'Bitti.', 2600); AY.classList.remove('dev'); Ses.kis(1); AN.className = '';
    await film(n, 'kapi', {ses: v => zamanla(v, [[.95, () => Ses.kapi()], [2.2, () => Ses.hayret()], [3.8, () => Ses.hayret()]]), kapat: 1500}); AN.className = 'ak'; await dur(n, 500);
    await ayetDe(n, '"Bizden üzüntüyü gideren Allah\'a hamdolsun."', 'Fâtır, 34', 3600);
  }},
  saat: {en: 4, f: async n => {
    Ses.ortam('su', 'sessiz'); havaKur(''); await goster(n, ilkVar('safak', 'nehir'), {su: .55, ton: [.95, .95, 1.05]}); const e = document.createElement('div'); e.className = 'saat'; e.innerHTML = '<i></i><i></i><b></b>'; document.body.append(e); filmHazir('saat'); let x = M.w / 2, y = M.h * .42, t0 = performance.now(), v = .03, bitti = 0, el = 0;
    const tik = setInterval(() => { if (n !== anNo || bitti) return clearInterval(tik); Ses.tik(v); v = Math.min(.16, v * 1.12); }, 500), ciz = () => { if (!basili) el = 0; else if (el || Math.hypot(basili.x - x, basili.y - y) < 170) { el = 1; x = basili.x; y = basili.y - 10; } e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${Math.sin(M.T) * 3}deg)`; }; adimlar.push(ciz);
    try { await de(n, 'Kolundaki saat hâlâ çalışıyor.', 900); await de(n, 'Yetişecek bir yerin var mı?', 900); await de(n, 'Onu nehre bırak.', 100, 1); await kosul(n, () => y > M.h * .74 && !basili); } finally { bitti = 1; adimlar.splice(adimlar.indexOf(ciz), 1); e.remove(); } sus();
    await film(n, 'saat', {ses: v => zamanla(v, [[1.2, () => { Ses.damla(); Ses.gum(); }], [1.5, () => Ses.damla()]])}); Ses.kis(0); await dur(n, 4200); await de(n, 'Duyuyor musun?', 1500); await dur(n, 2600); await de(n, 'Hiçbir yere geç kalmıyorsun.', 2400); Ses.kis(1);
  }},
  iyilik: {en: 9, f: async n => {
    Ses.ortam('', 'sessiz'); havaKur(''); await goster(n, ilkVar('karanlik', 'cimen'), {ton: varMi('karanlik') ? [.8, .85, 1] : [.22, .24, .34]}); await de(n, 'Kimsenin bilmediği bir iyiliğin vardı.'); await de(n, 'Aklından geçir. Sonra karanlığa dokun.', 200, 1);
    const Y = [], ciz = () => { g2.globalCompositeOperation = 'lighter'; for (const s of Y) nokta(s.r, s.x * M.w, s.y * M.h, s.b * Math.min(1, (M.T - s.t) * 1.6) * (.85 + .15 * Math.sin(M.T * 2 + s.f)), .9); g2.globalCompositeOperation = 'source-over'; }; adimlar.push(ciz); let once = null, kac = 0;
    try { while (kac < 6) { await new Promise(r => setTimeout(r, 25)); say_(n); if (basili && !once) { kac++; sus(); Y.push({x: basili.x / M.w, y: basili.y / M.h, b: 90, r: 0, f: kac, t: M.T}); patla(basili.x, basili.y, 14, 0, 90); Ses.nota(kac, .1); } once = basili; } await dur(n, 900); AY.textContent = 'Küçük sanmıştın.'; AY.classList.add('a'); for (let i = 0; i < 170; i++) { Y.push({x: Math.random(), y: Math.random() ** 1.3 * .9, b: rn(12, 58), r: Math.random() < .75 ? 5 : 0, f: rn(0, 7), t: M.T}); if (i % 14 === 0) Ses.nota(i / 14 | 0, .05); if (i % 6 === 5) await dur(n, 110); } M.tonH = [1.15, 1.12, 1.05]; await dur(n, 2600); sus(); await dur(n, 900); await ayetDe(n, '"Kim zerre kadar iyilik yapmışsa onu görür."', 'Zilzâl, 7'); } finally { adimlar.splice(adimlar.indexOf(ciz), 1); }
  }},
  cocuk: {en: 14, f: async n => {
    Ses.ortam('kus ruzgar', 'huzur'); havaKur('yaprak'); await goster(n, ilkVar('salincak', 'cocukluk'), {ton: [1.05, .98, .88]}); await dur(n, 1200); figur = {u: .47, v: .8, b: .2, p: 0, r0: 0, r1: 0, t: M.T}; await dur(n, 2200); await de(n, '"Ben senin küçüklüğünüm."', 1200); await dur(n, 700); await de(n, '"Büyüyünce mutlu olduk mu?"', 1600); await dur(n, 900);
    await de(n, 'Cevap verme. Sadece elini tut.', 200, 1); const f = figur, g = setInterval(() => { if (tut) f.p = tut.p; }, 40); try { await basTut(n, 3600, .47, .66); } finally { clearInterval(g); } f.p = 1; sus(); patla(...ekr(.47, .68).slice(0, 2), 50, 0, 160); Ses.hayret(); await dur(n, 1600); await de(n, '"Anladım."', 1100); await de(n, '"Çok uğraşmışsın."', 1700); await de(n, '"Vazgeçmediğin için teşekkür ederim."', 2600); await dur(n, 1200);
  }},
  kavusma: {en: 19, f: async n => {
    Ses.ortam('ruzgar', 'sessiz'); havaKur('zerre'); await goster(n, ilkVar('patika', 'yol'), {ton: [1.05, 1.02, 1], sis: .16}); await de(n, 'Yolun sonunda biri var.', 900); figur = {u: .5, v: .66, b: .14, p: 0, r0: 0, r1: 1, t: M.T}; await dur(n, 2000); await de(n, 'Kimi özledin?', 1500); await de(n, 'Adını söyleme. Aklından geçir.', 1300); await de(n, 'Şimdi ona dokun.', 200, 1);
    const f = figur, g = setInterval(() => { if (tut) { f.b = .14 + tut.p * .22; f.v = .66 + tut.p * .16; f.p = Math.max(0, tut.p * 1.5 - .5); } }, 30); try { await basTut(n, 5200, .5, .58); } finally { clearInterval(g); } sus(); Ses.hayret(); M.beyazH = .75; patla(M.w / 2, M.h * .5, 80, 0, 260); await dur(n, 6500); await ayetDe(n, '"…babalarının, eşlerinin, çocuklarının iyi olanları da oraya girerler."', 'Ra\'d, 23'); M.beyazH = 0;
  }},
  fincan: {en: 25, f: async n => {
    Ses.ortam('ruzgar', 'sessiz'); havaKur(''); await goster(n, ilkVar('fincan', 'cadir'), {ton: [.95, .9, .88]}); await dur(n, 1200); await de(n, 'Küs kaldığın biri vardı.', 1500); figur = {u: .72, v: .74, b: .34, p: 0, r0: 3, r1: 4, t: M.T}; await dur(n, 2400); await de(n, 'O da seni düşünmüş.', 1500); await de(n, 'Elindeki ışığı ona uzat.', 200, 1);
    let x = M.w * .26, y = M.h * .68, al = 0; const ciz = () => { const ev = [M.w * .26, M.h * .68]; if (basili && (al || Math.hypot(basili.x - x, basili.y - y) < 130)) { al = 1; x += (basili.x - x) * .35; y += (basili.y - y) * .35; } else { al = 0; x += (ev[0] - x) * .08; y += (ev[1] - y) * .08; } g2.globalCompositeOperation = 'lighter'; nokta(0, x, y, 130 + 18 * Math.sin(M.T * 3), .95); nokta(5, x, y, 50); g2.globalCompositeOperation = 'source-over'; }; adimlar.push(ciz);
    try { await kosul(n, () => { const [a, b] = ekr(.72, .6); return Math.hypot(a - x, b - y) < 95; }); } finally { adimlar.splice(adimlar.indexOf(ciz), 1); } sus(); const f = figur; patla(...ekr(.72, .6).slice(0, 2), 70, 0, 220); Ses.hayret(); for (let i = 0; i <= 40; i++) { f.p = i / 40; f.u = .72 - i / 40 * .2; await dur(n, 45); } M.tonH = [1.15, 1.05, .92]; await dur(n, 3200); await ayetDe(n, '"Biz onların gönüllerinde olan kini çıkardık."', 'Hicr, 47');
  }},
  birak: {en: 31, f: async n => {
    Ses.ortam('ruzgar', 'huzur'); havaKur(''); await goster(n, ilkVar('karanlik', 'gece')); await de(n, 'Ellerini ekrandan çek.', 1000); await de(n, 'Bir süre hiçbir şey yapma.', 1500); AN.className = 'siyah yavas'; Ses.kis(0); let t = 0, o = performance.now(); while (t < 14) { await new Promise(r => setTimeout(r, 60)); say_(n); const q = performance.now(); if (basili) t = Math.max(0, t - 1); else t += (q - o) / 1000; o = q; }
    await goster(n, ilkVar('basak', 'cadir', 'nehir'), {ton: [1.08, 1, .9]}); Ses.kis(1); Ses.ortam('kus ruzgar', 'huzur'); AN.className = 'yavas'; await dur(n, 4200); await de(n, 'Sen hiçbir şey yapmadın.', 1700); await de(n, 'Yine de sabah oldu.', 3000);
  }},
  gozyasi: {en: 37, f: async n => {
    Ses.ortam('su', 'sessiz'); havaKur('zerre'); await goster(n, ilkVar('gozyasi', 'magara'), {su: varMi('gozyasi') ? 2 : .58}); await dur(n, 900); await de(n, 'Bu suyun tadı tanıdık.', 1400); await de(n, 'Kimse görmeden döktüklerin.', 2200); await de(n, 'Dokun. Bak ne oldu.', 200, 1); let o = null, k = 0; while (k < 5) { await new Promise(r => setTimeout(r, 25)); say_(n); if (basili && !o) { k++; sus(); halkaAt(basili.x, basili.y, 1.5); Ses.damla(); patla(basili.x, basili.y, 16, 1, 90); } o = basili; } await dur(n, 800); const [r] = [ilkVar('nehirler', 'nehir')]; await goster(n, r, {su: .62}); Ses.ortam('su kus', 'huzur'); Ses.hayret(); await dur(n, 1500); await de(n, 'Hiçbiri kaybolmamış.', 3000);
  }},
  selam: {en: 44, f: async n => {
    Ses.ortam('', 'sessiz'); havaKur(''); await goster(n, 'ufuk', {beyaz: 1}); document.body.classList.add('aydin'); Ses.kis(0); await dur(n, 9000); await ayetDe(n, '"Merhametli olan Rab katından onlara selam vardır."', 'Yâsîn, 58', 9000); await dur(n, 6000); document.body.classList.remove('aydin'); M.beyazH = 0; Ses.kis(1);
  }},
  // Ufuktan sonra: çanta açılır, taşlar ağaca dönmüştür; sonra dünyada sabah olur
  donus: {f: async n => {
    Ses.ortam('', 'sessiz'); havaKur(''); AN.className = 'siyah yavas'; await dur(n, 2600); await de(n, 'Yolun başında bıraktığın taşları hatırlıyor musun?', 1300); if (DURUM.tas?.length) await de(n, DURUM.tas.map(k => TASLAR[k]).join('. ') + '.', 1900); await de(n, 'Bak.', 700); AN.className = '';
    await film(n, 'agac', {ses: v => zamanla(v, [[.3, () => Ses.nota(0, .1)], [1, () => Ses.nota(2, .1)], [1.7, () => Ses.nota(4, .1)], [2.4, () => Ses.hayret()], [3.6, () => Ses.hayret()], [4.8, () => Ses.hayret()]])}); AN.className = 'siyah'; await ayetDe(n, '"Yalnız sabredenlere, ecirleri sonsuz olarak ödenecektir."', 'Zümer, 10');
    await goster(n, ilkVar('sabah', 'cocukluk'), {ton: [1.04, 1, .94]}); AN.className = 'yavas'; Ses.ortam('kus', 'huzur'); await dur(n, 3200); await de(n, 'Burası dünya. Sabah oldu.', 1900); await de(n, 'Senin yolun daha bitmedi.', 2000); await de(n, 'Ama taşıdığın hiçbir şey boşa gitmiyor.', 2800); await de(n, 'Bugün güzel bir şey yap.', 3200);
  }}
};
// Sıradaki habersiz an: en az 6 durakta bir
function siradakiAn() { if (DURUM.anArasi < 6) return null; const g = gezilen(); return Object.keys(ANLAR).find(k => ANLAR[k].en && !DURUM.an[k] && g >= ANLAR[k].en) || null; }
