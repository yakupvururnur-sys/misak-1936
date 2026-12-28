/* İznik çinisinden gelen çiçekler. Hepsi 1 birim yarıçapta, sapı aşağıda çizilir. */
(function () {
  const DUR = [[0, [52, 104, 222]], [0.26, [30, 172, 190]], [0.52, [246, 212, 138]], [0.76, [243, 122, 78]], [1, [221, 46, 82]]];
  const sik = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const kar = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  function renk(p) {
    p = sik(p);
    for (let i = 1; i < DUR.length; i++) if (p <= DUR[i][0]) return kar(DUR[i - 1][1], DUR[i][1], (p - DUR[i - 1][0]) / (DUR[i][0] - DUR[i - 1][0]));
    return DUR[4][1];
  }
  const KREM = [255, 246, 226], KOBALT = [28, 52, 120], TURK = [48, 186, 196], MERCAN = [232, 78, 62];

  function taç(g, boy, en, uc) { // merkezden yukarı, ucu sivri taç yaprağı
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(-en, -boy * 0.25, -en * 0.95, -boy * 0.75, uc * en, -boy);
    g.bezierCurveTo(en * 0.95, -boy * 0.75, en, -boy * 0.25, 0, 0);
  }
  function doldur(g, ic, dis, r, cizgi) {
    const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
    d.addColorStop(0, css(ic)); d.addColorStop(1, css(dis));
    g.fillStyle = d; g.fill();
    if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = 0.035; g.stroke(); }
  }

  const CIZ = {
    gonca(g, c) {
      taç(g, 0.95, 0.42, 0); doldur(g, kar(c, KOBALT, 0.45), c, 1, css(kar(c, KREM, 0.55), 0.8));
      g.fillStyle = 'rgba(66,128,96,1)';
      for (const y of [-1, 1]) { g.beginPath(); g.moveTo(0, 0.1); g.quadraticCurveTo(y * 0.42, -0.1, y * 0.26, -0.55); g.quadraticCurveTo(y * 0.1, -0.2, 0, 0.1); g.fill(); }
    },
    lale(g, c, a) {
      const kar1 = kar(c, KREM, 0.62), koyu = kar(c, KOBALT, 0.38), sac = 0.2 + 0.8 * a, ciz = css(kar1, 0.9);
      // arka yapraklar
      for (const y of [-1, 1]) { g.save(); g.rotate(y * 0.26 * sac); taç(g, 1.12, 0.36, 0); doldur(g, koyu, kar(c, koyu, 0.35), 1.2, ciz); g.restore(); }
      // dışa kıvrılan yanlar
      for (const y of [-1, 1]) {
        g.save(); g.scale(y, 1); g.beginPath(); g.moveTo(0, 0.06);
        g.bezierCurveTo(0.62, 0.06, 0.52 + 0.1 * sac, -0.55, 0.34 + 0.52 * sac, -1.08);
        g.bezierCurveTo(0.30 + 0.25 * sac, -0.86, 0.12, -0.6, 0, 0.06);
        doldur(g, koyu, c, 1.15, ciz); g.restore();
      }
      taç(g, 1.18, 0.40, 0); doldur(g, kar(koyu, c, 0.5), kar(c, KREM, 0.16), 1.2, ciz);
      // çini benekleri
      g.fillStyle = css(kar1, 0.92);
      for (const [y, r] of [[-0.42, 0.055], [-0.62, 0.075], [-0.84, 0.05]]) { g.beginPath(); g.ellipse(0, y, r, r * 1.7, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(66,136,100,1)'; g.beginPath(); g.ellipse(0, 0.04, 0.16, 0.10, 0, 0, 7); g.fill();
    },
    karanfil(g, c, a) {
      const n = 9, yay = 0.55 + 0.85 * a, kr = kar(c, KREM, 0.65), koyu = kar(c, KOBALT, 0.35);
      for (let k = 0; k < 2; k++) for (let i = 0; i < n - k; i++) {
        const m = n - k, ac = m > 1 ? (i / (m - 1) * 2 - 1) * yay * (k ? 0.82 : 1) : 0, boy = k ? 0.82 : 1.12;
        g.save(); g.rotate(ac); g.beginPath(); g.moveTo(0, 0);
        const w = 0.21; g.lineTo(-w, -boy * 0.86);
        for (let z = 0; z <= 6; z++) g.lineTo(-w + z * w / 3, -boy * (z % 2 ? 1.02 : 0.9));
        g.closePath(); doldur(g, koyu, k ? kar(c, KREM, 0.22) : c, 1.15, css(kr, 0.75));
        g.strokeStyle = css(kr, 0.6); g.lineWidth = 0.025; g.beginPath(); g.moveTo(0, -0.34); g.lineTo(0, -boy * 0.8); g.stroke();
        g.restore();
      }
      g.fillStyle = css(TURK); g.beginPath(); g.moveTo(-0.13, 0.26); g.bezierCurveTo(-0.24, 0, -0.26, -0.2, -0.2, -0.36);
      for (let z = 0; z <= 6; z++) g.lineTo(-0.2 + z * 0.4 / 6, z % 2 ? -0.24 : -0.40);
      g.bezierCurveTo(0.26, -0.2, 0.24, 0, 0.13, 0.26); g.closePath(); g.fill();
      g.strokeStyle = css(KREM, 0.6); g.lineWidth = 0.03; g.stroke();
    },
    papatya(g, c, a) {
      g.translate(0, -0.35); const n = 11;
      for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * Math.PI * 2); g.beginPath(); g.ellipse(0, -0.52, 0.155, 0.40 * (0.45 + 0.55 * a), 0, 0, 7); doldur(g, kar(KREM, c, 0.55), kar(KREM, c, 0.18), 0.95); g.restore(); }
      g.beginPath(); g.arc(0, 0, 0.23, 0, 7); g.fillStyle = css(kar(c, KOBALT, 0.15)); g.fill();
      g.beginPath(); g.arc(0, 0, 0.12, 0, 7); g.fillStyle = css(kar(c, KREM, 0.7)); g.fill();
    },
    hatayi(g, c, a) {
      g.translate(0, -0.3); const kr = kar(c, KREM, 0.7), kat = [[11, 1.18, 0.23, c], [9, 0.88, 0.21, kar(c, KREM, 0.3)], [7, 0.58, 0.17, kar(c, KREM, 0.62)]];
      kat.forEach(([n, boy, en, d], k) => {
        for (let i = 0; i < n; i++) {
          g.save(); g.rotate((i + (k % 2) / 2) / n * Math.PI * 2); const o = 0.4 + 0.6 * sik(a * 1.5 - k * 0.2);
          taç(g, boy * o, en, 0); doldur(g, kar(d, KOBALT, 0.42 - k * 0.1), d, boy, css(kr, 0.8));
          if (k === 0) { g.fillStyle = css(TURK, 0.95); g.beginPath(); g.ellipse(0, -boy * o * 0.84, 0.035, 0.08, 0, 0, 7); g.fill(); }
          g.restore();
        }
      });
      g.beginPath(); g.arc(0, 0, 0.17, 0, 7); g.fillStyle = css(MERCAN); g.fill();
      g.fillStyle = css(KREM); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * 1.047) * 0.1, Math.sin(i * 1.047) * 0.1, 0.032, 0, 7); g.fill(); }
    },
  };
  /* hançer (saz) yaprağı */
  function saz(g, x, y, boy, aci, dolgu, damar) {
    g.save(); g.translate(x, y); g.rotate(aci);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(-boy * 0.24, -boy * 0.3, -boy * 0.2, -boy * 0.72, boy * 0.16, -boy);
    g.bezierCurveTo(boy * 0.10, -boy * 0.62, boy * 0.12, -boy * 0.24, 0, 0);
    g.fillStyle = dolgu; g.fill();
    g.strokeStyle = damar; g.lineWidth = Math.max(0.6, boy * 0.022);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-boy * 0.08, -boy * 0.5, boy * 0.13, -boy * 0.93); g.stroke();
    g.restore();
  }
  function bas(g, tur, c, a) { g.save(); g.lineJoin = 'round'; CIZ[tur](g, c, a); g.restore(); }
  window.Cicek = { renk, kar, css, sik, bas, saz, KREM };
})();
