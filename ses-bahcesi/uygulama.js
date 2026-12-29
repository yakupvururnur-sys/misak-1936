(function () {
  const $ = s => document.querySelector(s), govde = document.body;
  const sahne = new window.Sahne($('#gok'), $('#bahce'));
  let durum = 'giris', ses = null, kayit = null, ozet = null, resimB = null, kilit = null, sessizlik = 0, sozZ = 0, kulaklik = true, mesgul = false;
  const git = d => { durum = d; govde.dataset.durum = d; };
  const soz = (m, sn = 4.5) => { const e = $('#soz'); clearTimeout(sozZ); if (!m) { e.classList.remove('var'); return; } e.textContent = m; e.classList.add('var'); sozZ = setTimeout(() => e.classList.remove('var'), sn * 1000); };

  /* ---- açılışta kendi kendine büyüyen örnek bahçe ---- */
  let hay = null;
  function hayaletKur() {
    sahne.sifirla(); const A = new window.Analiz(); let n = 0, i = 0, kal = 0, s = 0, hedef = 0, bas = 0, sus = 0;
    const EZGI = [[0, 1.3], [200, .7], [300, 1.9], [500, .6], [700, 2.6], [-1, .5], [800, .9], [700, 1.2], [500, .6], [300, 2.2], [-1, .7], [500, .8], [700, .7], [1000, 2.8], [800, .6], [700, 1.9], [-1, .6], [300, .7], [500, 1.1], [200, .7], [0, 3.0], [-1, 1.1]];
    hay = { A, adim() {
      if (kal <= 0) { const [a, b] = EZGI[i++ % EZGI.length]; kal = b; sus = a < 0; if (!sus) hedef = a; bas = 0; }
      kal -= 0.01; bas += 0.01; n++; s += (hedef - s) * 0.13;
      const vib = 34 * Math.min(1, Math.max(0, (bas - 0.55) * 2)) * Math.sin(n * 0.01 * Math.PI * 2 * 5.4);
      const o = A.kare(220 * Math.pow(2, (s + vib) / 1200), sus ? 0.1 : 0.985, sus ? 0.0004 : 0.05 + 0.045 * Math.sin(Math.PI * Math.min(1, bas / 1.4)));
      sahne.kare(o, A);
    } };
    for (let k = 0; k < 3600; k++) { hay.adim(); if (k % 4 === 0) sahne.ilerle(0.04); }
  }

  /* ---- döngü ---- */
  let onceT = 0, birik = 0, ort = 16, kareS = 0;
  function dongu(T) {
    requestAnimationFrame(dongu);
    const dt = Math.min(0.05, (T - onceT) / 1000 || 0.016); onceT = T;
    if (durum === 'son' || document.hidden) return;
    if (durum === 'giris' && hay) { birik += dt; while (birik > 0.01) { birik -= 0.01; hay.adim(); } }
    sahne.ilerle(dt); sahne.ciz();
    // cihaz yetişemiyorsa çözünürlüğü biraz indir
    ort += ((dt * 1000) - ort) * 0.02;
    if (++kareS > 240 && ort > 25 && (sahne.nitelik || 1) > 0.6) { sahne.nitelik = (sahne.nitelik || 1) * 0.8; sahne.boyut(); kareS = 0; ort = 16; }
  }

  const ILK = 'Bir nota seç ve tut. Çiçek orada açar.';
  const KADEME = { 1: 'Bahçe uyanıyor.', 2: 'Çok güzel. Gökyüzü açılıyor.' };
  let gorulen = 0, sesGeldi = 0;
  function kareGeldi(o, A) {
    sahne.kare(o, A);
    if (durum !== 'soyle') return;
    if (o.sesli) { sesGeldi++; sessizlik = 0; } else sessizlik++;
    if (!sesGeldi && sessizlik === 700) soz(A.tavan <= 0.0125 ? 'Sesin bana ulaşmıyor. Biraz daha yakından söyle.' : 'Seni duyuyorum. Bir notayı uzatarak başla.', 6);
    for (const e of o.olay) if (e.tur === 'kademe' && e.yon > 0 && e.k > gorulen) {
      gorulen = e.k; soz(e.k === 3 ? (kulaklik ? 'Koro sana katılıyor.' : 'Koro sana katıldı. Bitirince dinleyeceksin.') : KADEME[e.k], e.k === 3 ? 6 : 4);
    }
  }
  async function uyanikKal(v) { try { if (v) kilit = await navigator.wakeLock.request('screen'); else if (kilit) { kilit.release(); kilit = null; } } catch (e) {} }

  function hata(e) {
    const m = { NotAllowedError: 'Mikrofona izin verilmedi. Safari’de adres çubuğundaki sayfa menüsünden “Web Sitesi Ayarları”nı aç, Mikrofon’u “İzin Ver” yap ve yeniden dene.', NotFoundError: 'Mikrofon bulunamadı. Takılıysa çıkarıp yeniden tak.', NotReadableError: 'Mikrofonu başka bir uygulama kullanıyor. Onu kapatıp yeniden dene.', Eski: 'Bu tarayıcı canlı sesi desteklemiyor. iPadOS’u güncelleyip Safari ile dene.' }[e.name] || 'Ses başlatılamadı. Sayfayı yenileyip yeniden dene. (' + (e.message || e.name) + ')';
    $('#hata').textContent = m; $('#hata').hidden = false;
  }

  async function basla(kul) {
    if (mesgul) return; mesgul = true; kulaklik = kul; $('#hata').hidden = true; govde.classList.add('bekle');
    ses = new window.Ses(kareGeldi, neden => { if (durum === 'soyle') bitir(neden); else if (durum === 'dinle') { ses.kapat(); sonaDon(); } });
    ses.koroSes = +$('#koroSes').value;
    try {
      await ses.soyle(kul);
      hay = null; sahne.sifirla(); gorulen = 0; sesGeldi = 0; sessizlik = 0; $('#koroAyar').hidden = !kul;
      git('soyle'); soz(ILK, 6); uyanikKal(true);
    } catch (e) { console.warn(e); if (durum !== 'giris') { git('giris'); hayaletKur(); } hata(e); }
    govde.classList.remove('bekle'); mesgul = false;
  }
  async function bitir(neden) {
    if (mesgul) return; mesgul = true; soz('');
    if (ses.A.tutus) sahne.kare(ses.A.kare(0, 0, 0), ses.A);
    ozet = ses.A.ozet; kayit = await ses.bitir(); uyanikKal(false);
    for (const f of sahne.cic) f.canli = false;
    for (let i = 0; i < 90; i++) sahne.ilerle(0.05); // son çiçekler de açılsın
    $('#ad').value = ''; await sonuc(); git('son'); mesgul = false; sesHazirla();
  }
  const sn = v => v.toLocaleString('tr-TR', { maximumFractionDigits: v < 10 ? 1 : 0 });
  async function sonuc() {
    const c = sahne.cic.filter(f => f.sure > 0.3), say = t => c.filter(f => f.tur === t && f.ac > 0.12).length, o = ozet, var_ = c.length > 0;
    govde.classList.toggle('bos', !var_);
    $('#sonBas').textContent = !var_ ? 'Bahçe henüz tohumda' : o.koro > 3 ? 'Koronun söylediği bahçe' : o.enIyi > 0.4 ? 'Güzel bir bahçe oldu' : 'Bahçenin ilk filizleri';
    const L = [['lale', 'lale'], ['karanfil', 'karanfil'], ['hatayi', 'hatayi'], ['papatya', 'papatya']].map(([k, a]) => [say(k), a]).filter(x => x[0]).map(x => x[0] + ' ' + x[1]);
    let m = [];
    if (!var_) m.push('Tutulan bir nota duyamadım. Sevdiğin bir şarkının uzun yerinden başla, ilk çiçek orada açar.');
    else {
      if (L.length) m.push((L.length > 1 ? L.slice(0, -1).join(', ') + ' ve ' + L[L.length - 1] : L[0]) + ' açtı.');
      m.push('En uzun notanı ' + sn(o.enUzun) + ' saniye tuttun.');
      if (o.koro >= 1) m.push('Koro ' + sn(o.koro) + ' saniye seninle söyledi.');
      m.push(o.koro > 25 ? '' : o.koro >= 1 ? 'Akışını bozmazsan koro daha uzun kalır.' : o.enIyi > 0.4 ? 'Koroya az kaldı: cümle sonlarını bırakmadan, nefesinle taşı.' : 'Gökyüzünü açmak için uzun notaları sakince, dalgalandırmadan tut.');
    }
    $('#sonSoz').textContent = m.filter(Boolean).join(' ');
    $('#dinle').textContent = o.koro >= 1 ? 'Koroyla dinle' : 'Kaydını dinle';
    if (var_) await resimYap();
  }
  let resimNo = 0;
  async function resimYap() {
    const no = ++resimNo; try { await Promise.all([document.fonts.load('500 40px Alegreya', 'şğİ'), document.fonts.load('400 30px "Alegreya Sans"', 'şğİ')]); } catch (e) {}
    const T = sahne.resim(2000, 1400, $('#ad').value.trim(), new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }));
    const b = await new Promise(r => T.toBlob(r, 'image/jpeg', 0.93)); if (no !== resimNo) return;
    resimB = b; const i = $('#resim'); if (i.src) URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b); try { await i.decode(); } catch (e) {}
  }
  const dosyaAdi = uz => ($('#ad').value.trim().replace(/[\\/:*?"<>|]+/g, ' ') || 'Ses Bahçesi') + uz;
  /* ---- ses dosyası: şarkı biter bitmez arka planda hazırlanır, dokununca hemen paylaşılır ---- */
  let isci = null, sesB = null, sesBekle = false;
  function sesHazirla() {
    if (isci) isci.terminate(); sesB = null; sesBekle = false; $('#sesKaydet').textContent = 'Sesi kaydet';
    if (!kayit || !kayit.n) return;
    isci = new Worker('kaydet-isci.js?v=4');
    isci.onmessage = e => {
      if (e.data.mp3) { sesB = e.data.mp3; isci.terminate(); isci = null; $('#sesKaydet').textContent = sesBekle ? 'Ses hazır, kaydet' : 'Sesi kaydet'; sesBekle = false; }
      else if (sesBekle) $('#sesKaydet').textContent = 'Hazırlanıyor %' + e.data.yuzde;
    };
    isci.onerror = e => { console.warn(e.message); isci = null; $('#sesKaydet').textContent = 'Hazırlanamadı, yeniden dene'; };
    isci.postMessage({ parca: kayit.parca, n: kayit.n, oran: kayit.oran, koro: +$('#koroSes').value * 1.1, v: 4 });
  }
  async function sesKaydet() {
    if (sesB) { await ver(sesB, dosyaAdi('.mp3'), 'audio/mpeg'); $('#sesKaydet').textContent = 'Sesi kaydet'; return; }
    if (!isci) sesHazirla(); sesBekle = true; $('#sesKaydet').textContent = 'Hazırlanıyor';
  }
  const kaydet = () => resimB && ver(resimB, dosyaAdi('.jpg'), 'image/jpeg');
  async function ver(blob, ad, tur) {
    const f = new File([blob], ad, { type: tur });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  let sakla = null, sesEski = false;
  async function dinle() {
    if (mesgul || !kayit) return; mesgul = true; govde.classList.add('bekle');
    sakla = { cic: sahne.cic, enIsik: sahne.enIsik, enBuyu: sahne.enBuyu, lo: sahne.loS, hi: sahne.hiS };
    ses = new window.Ses(kareGeldi, () => { if (durum === 'dinle') { ses.kapat(); sonaDon(); } }); ses.koroSes = +$('#koroSes').value;
    try { await ses.dinlet(kayit); sahne.sifirla(); $('#koroAyar').hidden = false; git('dinle'); uyanikKal(true); }
    catch (e) { console.warn(e); $('#sonSoz').textContent = 'Kayıt çalınamadı. Bir kez daha dokun.'; ses.kapat(); }
    govde.classList.remove('bekle'); mesgul = false;
  }
  function sonaDon() { uyanikKal(false); Object.assign(sahne, { cic: sakla.cic, enIsik: sakla.enIsik, enBuyu: sakla.enBuyu, loS: sakla.lo, hiS: sakla.hi, lo: sakla.lo, hi: sakla.hi }); git('son'); if (sesEski) { sesEski = false; sesHazirla(); } }

  $('#kulaklikli').onclick = () => basla(true);
  $('#kulakliksiz').onclick = () => basla(false);
  $('#bitir').onclick = () => { if (durum === 'soyle') bitir(); else if (durum === 'dinle' && !mesgul) { ses.kapat(); sonaDon(); } };
  $('#dinle').onclick = dinle; $('#kaydet').onclick = kaydet; $('#yeni').onclick = () => basla(kulaklik);
  $('#basa').onclick = () => { git('giris'); hayaletKur(); };
  $('#koroSes').oninput = e => { if (ses) ses.koroAyar(+e.target.value); if (durum === 'dinle') sesEski = true; };
  $('#sesKaydet').onclick = sesKaydet;
  let adZ = 0; $('#ad').oninput = () => { clearTimeout(adZ); adZ = setTimeout(resimYap, 500); }; $('#ad').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  let bz = 0; addEventListener('resize', () => { clearTimeout(bz); bz = setTimeout(() => sahne.boyut(), 120); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (durum === 'soyle' || durum === 'dinle') { uyanikKal(true); ses && ses.uyan(); } });
  document.addEventListener('pointerdown', () => { if (durum === 'soyle' || durum === 'dinle') ses && ses.uyan(); });

  git('giris'); hayaletKur(); requestAnimationFrame(dongu);
  window.__ses = { sahne, get ses() { return ses; }, get durum() { return durum; }, get kayit() { return kayit; }, get mp3() { return sesB; } };
})();
