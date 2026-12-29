'use strict';
// Bütün sesler burada kodla üretilir; ses dosyası yoktur.
const Ses = (() => {
  let kisik = 1, c, ana, yanki, gur, ort = {}, acik = true, akor = 0, z, kipAd = 'huzur', cik, kusZ;
  const f = n => 220 * Math.pow(2, n / 12);
  const KIP = { // yarım ton aralıkları: akorlar ve ezgi notaları
    huzur: [[[-7, 0, 5, 9], [-9, -2, 3, 7], [-12, 0, 4, 7], [-5, 2, 7, 11]], [0, 2, 4, 7, 9, 12, 14, 16]],
    gece: [[[-12, 3, 7, 14], [-16, 0, 3, 7], [-9, 3, 7, 10], [-14, 2, 5, 10]], [3, 5, 7, 10, 12, 15, 17, 19]],
    gecmis: [[[-12, 0, 7], [-12, 1, 5], [-14, -2, 5], [-12, 0, 7]], [0, 1, 4, 5, 7, 8, 12, 13]],
    oyun: [[[-12, 0, 4, 7], [-10, 2, 5, 9], [-7, 0, 5, 9], [-5, 2, 7, 11]], [0, 4, 7, 9, 12, 16, 19, 21]],
    sessiz: [[], [0, 7, 12, 19]]
  };
  function kur() {
    if (c) { c.resume(); return; }
    c = new (window.AudioContext || window.webkitAudioContext)();
    ana = c.createGain(); ana.gain.value = acik ? .85 : 0; const k = c.createDynamicsCompressor(); ana.connect(k); k.connect(c.destination);
    yanki = c.createConvolver(); const n = c.sampleRate * 3, b = c.createBuffer(2, n, c.sampleRate);
    for (let s = 0; s < 2; s++) { const d = b.getChannelData(s); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    yanki.buffer = b; const yg = c.createGain(); yg.gain.value = .32; yanki.connect(yg); yg.connect(ana);
    const m = c.sampleRate * 4; gur = c.createBuffer(1, m, c.sampleRate); const g = gur.getChannelData(0); for (let i = 0; i < m; i++) g[i] = Math.random() * 2 - 1;
    for (const [ad, tip, fr, q, lf, der] of [['su', 'bandpass', 900, .5, .23, .35], ['ruzgar', 'lowpass', 420, .8, .09, .7], ['yagmur', 'highpass', 2600, .3, .4, .12], ['derin', 'lowpass', 230, 2, .13, .5], ['dalga', 'lowpass', 750, .4, .11, .95], ['ates', 'bandpass', 480, .7, 1.7, .4]]) {
      const s = c.createBufferSource(), y = c.createBiquadFilter(), gg = c.createGain(), l = c.createOscillator(), lg = c.createGain(), t = c.createGain();
      s.buffer = gur; s.loop = true; y.type = tip; y.frequency.value = fr; y.Q.value = q; l.frequency.value = lf; lg.gain.value = der * .5; t.gain.value = 1 - der * .5; gg.gain.value = 0;
      l.connect(lg); lg.connect(t.gain); s.connect(y); y.connect(t); t.connect(gg); gg.connect(ana); s.start(0, Math.random() * 3); l.start(); ort[ad] = gg.gain;
    }
    calAkor(); ezgi(); cevre();
  }
  function ton(fr, t, sure, v, tip = 'sine', yan = 1, at = .008) {
    if (!c || c.state !== 'running') return; const o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
    o.connect(g); g.connect(ana); if (yan) g.connect(yanki); o.start(t); o.stop(t + sure + .05); return o;
  }
  function calAkor() { // yumuşak zemin müziği
    clearTimeout(z); const [A] = KIP[kipAd]; if (A.length && !document.hidden) { const t = c.currentTime + .05; for (const n of A[akor++ % A.length]) for (const d of [-.05, .05]) { const o = ton(f(n + d), t, 9.5, .032, 'triangle', 1, 2.8); if (!o) break; } }
    z = setTimeout(calAkor, 7000);
  }
  const arp = (fr, v = .09, t = 0) => { if (!c) return; t += c.currentTime; ton(fr, t, 2.2, v); ton(fr * 2, t, 1.1, v * .35); ton(fr * 3.01, t, .4, v * .12); };
  function ezgi() { if (!document.hidden && KIP[kipAd][0].length) { const N = KIP[kipAd][1]; let i = Math.random() * N.length | 0; const k = 1 + (Math.random() * 3 | 0); for (let j = 0; j < k; j++) { arp(f(N[i] + 12), .035, j * .36); i = Math.max(0, Math.min(N.length - 1, i + (Math.random() * 3 | 0) - 1)); } } setTimeout(ezgi, 1800 + Math.random() * 3600); }
  function civ() { const t = c.currentTime, b = 2200 + Math.random() * 1600; for (let i = 0; i < 2 + Math.random() * 4; i++) { const o = ton(b, t + i * .12, .1, .016, 'sine', 1); if (o) o.frequency.exponentialRampToValueAtTime(b * (1.1 + Math.random() * .4), t + i * .12 + .08); } }
  function cevre() { if (cik && !document.hidden && c) { if (cik.includes('kus')) civ(); if (cik.includes('cirt')) for (let i = 0; i < 5; i++) ton(4300, c.currentTime + i * .07, .05, .006, 'triangle', 0); if (cik.includes('ates')) for (let i = 0; i < 5; i++) vur(1500 + Math.random() * 2500, .02, .03, Math.random() * .9); } kusZ = setTimeout(cevre, 900 + Math.random() * 2600); }
  function vur(fr, sure, v, t = 0, q = 1) { if (!c) return; t += c.currentTime; const s = c.createBufferSource(), y = c.createBiquadFilter(), g = c.createGain(); s.buffer = gur; y.type = 'bandpass'; y.frequency.value = fr; y.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + sure); s.connect(y); y.connect(g); g.connect(ana); g.connect(yanki); s.start(t, Math.random() * 3); s.stop(t + sure); return y; }
  return {
    kur,
    ortam(s, kip) { // s: 'su kus' gibi
      cik = (s || '').split(' '); if (kip && kip !== kipAd && KIP[kip]) kipAd = kip; if (!c) return;
      const G = {su: .07, ruzgar: .16, yagmur: .05, derin: .5, dalga: .17, ates: .05}; for (const a in ort) { ort[a].cancelScheduledValues(c.currentTime); ort[a].setTargetAtTime(cik.includes(a) ? G[a] : 0, c.currentTime, 1.1); }
    },
    nota(i, v = .11) { const N = KIP[kipAd][1]; arp(f(N[((i % N.length) + N.length) % N.length] + 12 + 12 * Math.floor(i / N.length)), v); },
    dugme() { this.nota(2, .07); this.nota(4, .05); },
    gecis() { if (!c) return; const y = vur(300, 1.5, .28, 0, .7); y.frequency.exponentialRampToValueAtTime(3200, c.currentTime + .9); },
    hayret() { [0, 2, 3, 5, 7].forEach((n, i) => setTimeout(() => this.nota(n, .075), 260 + i * 95)); },
    konus(i) { if (c) ton(300 + (i * 37 % 90), c.currentTime, .07, .022, 'triangle', 0); },
    lazer(k = 0) { if (!c) return; const t = c.currentTime, o = ton(1500 + k * 200, t, .28, .07, 'sawtooth'); if (o) o.frequency.exponentialRampToValueAtTime(180, t + .25); },
    gul() { if (!c) return; const b = 260 + Math.random() * 260; for (let i = 0; i < 5; i++) { const o = ton(b * (1.25 - i * .05), c.currentTime + i * .13, .12, .045, 'triangle'); if (o) o.frequency.exponentialRampToValueAtTime(b * (.95 - i * .04), c.currentTime + i * .13 + .1); } },
    kilic() { if (!c) return; for (const m of [1, 1.51, 2.27, 3.13]) ton(880 * m, c.currentTime, .9, .035, 'square'); vur(5000, .12, .12); },
    damla() { if (!c) return; const t = c.currentTime, o = ton(500 + Math.random() * 300, t, .16, .07); if (o) o.frequency.exponentialRampToValueAtTime(1500, t + .1); },
    balina() { if (!c) return; const t = c.currentTime, o = ton(150, t, 3.6, .13, 'sine', 1, .7); if (o) { o.frequency.linearRampToValueAtTime(290, t + 1.5); o.frequency.linearRampToValueAtTime(120, t + 3.4); } },
    nal() { [0, .11, .24].forEach(d => vur(170, .09, .3, d, 2)); },
    tik(v) { vur(2600, .035, v * 2.2, 0, 6); setTimeout(() => vur(1900, .03, v * 1.3, 0, 6), 250); },
    adim() { vur(130, .16, .5, 0, 1.2); vur(1500, .1, .035, .02, .6); },
    gum() { if (!c) return; vur(75, .5, .9, 0, 1); const o = ton(82, c.currentTime, .6, .22); if (o) o.frequency.exponentialRampToValueAtTime(38, c.currentTime + .4); },
    kapi() { if (!c) return; for (let i = 0; i < 14; i++) vur(90 + Math.random() * 60, .35, .3, i * .22, 3); const o = ton(58, c.currentTime, 3.6, .16, 'sawtooth', 1, .8); if (o) o.frequency.linearRampToValueAtTime(46, c.currentTime + 3.4); },
    kis(v) { kisik = v; if (c) ana.gain.setTargetAtTime(acik ? .85 * v : 0, c.currentTime, v ? .5 : .35); },
    ac(v) { acik = v; if (c) ana.gain.setTargetAtTime(v ? .85 * kisik : 0, c.currentTime, .1); }
  };
})();
