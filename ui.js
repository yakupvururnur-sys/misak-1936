{
  let noise2 = function(t, f0, f1, v, type, d) {
    const a = au();
    if (!a) return;
    if (!nb) {
      nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
      const q = nb.getChannelData(0);
      for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), n = a.currentTime + (d || 0);
    s.buffer = nb;
    f.type = type || "lowpass";
    f.frequency.setValueAtTime(f0, n);
    f.frequency.exponentialRampToValueAtTime(f1, n + t);
    g.gain.setValueAtTime(1e-4, n);
    g.gain.exponentialRampToValueAtTime(v, n + Math.min(0.03, t / 4));
    g.gain.exponentialRampToValueAtTime(1e-4, n + t);
    s.connect(f).connect(g).connect(a.destination);
    s.start(n);
    s.stop(n + t);
  }, tone2 = function(fr, t, v, d, ty) {
    const a = au();
    if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + (d || 0);
    o.type = ty || "triangle";
    o.frequency.value = fr;
    g.gain.setValueAtTime(1e-4, n);
    g.gain.exponentialRampToValueAtTime(v, n + 0.015);
    g.gain.exponentialRampToValueAtTime(1e-4, n + t);
    o.connect(g).connect(a.destination);
    o.start(n);
    o.stop(n + t);
  }, addRing2 = function(p, ring) {
    let first = true;
    for (const i of ring) {
      const a = arcs[i >= 0 ? i : ~i], n = a.length / 2;
      if (i >= 0) for (let k = first ? 0 : 1; k < n; k++) first && k === 0 ? p.moveTo(a[0] / 10, a[1] / 10) : p.lineTo(a[2 * k] / 10, a[2 * k + 1] / 10);
      else for (let k = n - 1 - (first ? 0 : 1); k >= 0; k--) first && k === n - 1 ? p.moveTo(a[2 * k] / 10, a[2 * k + 1] / 10) : p.lineTo(a[2 * k] / 10, a[2 * k + 1] / 10);
      first = false;
    }
    p.closePath();
  }, onEdge2 = function(i) {
    const a = arcs[i];
    let e = 0;
    for (let k = 0; k < a.length; k += 2) if (a[k] <= 1 || a[k + 1] <= 1 || a[k] >= M.w * 10 - 1 || a[k + 1] >= M.h * 10 - 1) e++;
    return e > a.length / 4;
  }, rebuild2 = function() {
    bIn = new Path2D();
    bCo = new Path2D();
    bMe = new Path2D();
    const m = screen === "pick" ? pickMe : S() ? me() : -1;
    const o = (i) => i < 0 ? -1 : own(i);
    users.forEach((u, i) => {
      if (u.length > 1) {
        const a = o(u[0]), b = o(u[1]);
        if (a === b) arcPath(bIn, i);
        else arcPath(bCo, i);
        if (a === m !== (b === m)) arcPath(bMe, i);
      } else if (o(u[0]) === m && u[0] >= 0) arcPath(bMe, i);
    });
    cLab = [];
    const seen2 = /* @__PURE__ */ new Set();
    const best = {};
    for (let r = 0; r < N; r++) if (!seen2.has(r)) {
      const c = own(r), q = [r];
      seen2.add(r);
      let A = 0, X = 0, Y = 0, x0 = 1e9, x1 = 0;
      for (let k = 0; k < q.length; k++) {
        const z = q[k], w = R[z];
        A += w.ar;
        X += w.x * w.ar;
        Y += w.y * w.ar;
        x0 = Math.min(x0, w.x - Math.sqrt(w.ar) / 2);
        x1 = Math.max(x1, w.x + Math.sqrt(w.ar) / 2);
        for (const y of w.adj) if (!seen2.has(y) && own(y) === c) {
          seen2.add(y);
          q.push(y);
        }
      }
      if (!best[c] || best[c].A < A) best[c] = { c, A, x: X / A, y: Y / A, w: x1 - x0 };
    }
    cLab = Object.values(best);
    dirty = true;
  }, size2 = function() {
    W = innerWidth;
    H = innerHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of [cv, base]) {
      c.width = W * dpr;
      c.height = H * dpr;
    }
    clamp2();
    dirty = need = true;
  }, clamp2 = function() {
    view.s = Math.max(minS(), Math.min(7, view.s));
    const w = W / view.s, h = H / view.s, pr = screen === "pick" ? 350 / view.s : screen === "game" ? 200 / view.s : 0, pb = screen === "game" ? 200 / view.s : 0;
    view.x = Math.max(0, Math.min(M.w - w + pr, view.x));
    view.y = Math.max(-62 / view.s, Math.min(M.h - h + pb, view.y));
  }, look2 = function(x, y, s) {
    if (s) view.s = s;
    clamp2();
    const pk = screen === "pick" && W > 760;
    view.x = x - (W - (pk ? 350 : 0)) / 2 / view.s;
    view.y = y - (screen === "game" ? (H - 130) / 2 : H / 2) / view.s;
    clamp2();
    dirty = need = true;
  }, colr2 = function(r) {
    const c = own(r);
    if (layer && S() && screen === "game") return relCol(c);
    const m = screen === "pick" ? pickMe : S() ? me() : -1, f = sm(1.2, 1.7, view.s);
    if (c === m) {
      if (front && screen === "game" && !disp) {
        const q = frM.get(r);
        return q ? FRC[q.lv] : "#d8c078";
      }
      return GOLD;
    }
    if (screen === "game") {
      if (E.atWar(c, m)) return mix("#bf4434", TON[c][0], 0.16);
      if (E.ally(c, m)) return mix("#4a80b8", TON[c][0], 0.14);
    }
    const o = mix(TON[c][0], TON[c][1], f);
    return screen === "game" ? mix(o, "#96917f", 0.42 + 0.1 * f) : mix(o, "#96917f", 0.18);
  }, drawBase2 = function() {
    const t0 = performance.now(), g = bx, s = view.s;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#3d6071";
    g.fillRect(0, 0, base.width, base.height);
    const k = dpr * s;
    g.setTransform(k, 0, 0, k, -view.x * k, -view.y * k);
    g.save();
    g.beginPath();
    g.rect(0, 0, M.w, M.h);
    g.clip();
    const px = 1 / s;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.strokeStyle = "rgba(170,205,215,.13)";
    g.lineWidth = px;
    g.beginPath();
    for (let i = 0; i <= M.w; i += 155) {
      g.moveTo(i, 0);
      g.lineTo(i, M.h);
    }
    for (let i = 0; i <= M.h; i += 155) {
      g.moveTo(0, i);
      g.lineTo(M.w, i);
    }
    g.stroke();
    g.strokeStyle = "rgba(140,185,205,.22)";
    g.lineWidth = 9 * px;
    g.stroke(coastP);
    g.strokeStyle = "rgba(150,195,212,.38)";
    g.lineWidth = 7 * px;
    g.stroke(coastP);
    g.fillStyle = "#6f6c62";
    g.fill(BP, "evenodd");
    for (let r = 0; r < N; r++) {
      g.fillStyle = colr2(r);
      g.fill(RP[r], "evenodd");
    }
    if (S() && screen === "game" && !layer && !disp) {
      const st = S();
      for (let r = 0; r < N; r++) {
        if (st.leg[r] !== st.own[r]) {
          if (st.leg[r] === st.me) {
            g.fillStyle = "rgba(230,181,51,.35)";
            g.fill(RP[r], "evenodd");
          }
          g.fillStyle = hatch(g);
          g.fill(RP[r], "evenodd");
        }
        if (st.nk[r] > st.turn) {
          g.fillStyle = "rgba(58,44,20,.62)";
          g.fill(RP[r], "evenodd");
        }
      }
    }
    if (vis && screen === "game" && !layer) {
      const fo = 0.2 * sm(1.2, 1.8, s);
      if (fo > 0.01) {
        g.fillStyle = "rgba(16,20,18,".concat(fo, ")");
        for (let r = 0; r < N; r++) if (!vis[r] && own(r) !== me()) g.fill(RP[r], "evenodd");
      }
    }
    if (sel >= 0 && screen === "game") {
      g.fillStyle = "rgba(255,246,205,.5)";
      g.fill(RP[sel], "evenodd");
    }
    if (mode) for (const [r] of targets) {
      if (mode === "attack" && own(r) === me()) continue;
      const c = own(r), m = me();
      g.fillStyle = c === m ? "rgba(150,195,95,.5)" : E.atWar(c, m) ? "rgba(200,45,25,.38)" : "rgba(235,140,40,.32)";
      g.fill(RP[r], "evenodd");
    }
    if (rel.complete && rel.naturalWidth) {
      g.globalCompositeOperation = "multiply";
      g.drawImage(rel, 0, 0, M.w, M.h);
      g.globalCompositeOperation = "source-over";
    }
    g.strokeStyle = "rgba(80,125,150,.75)";
    g.lineWidth = Math.min(1.6, 0.7 + s * 0.2) * px;
    g.stroke(rivers);
    g.fillStyle = "#4a7186";
    g.fill(lakes);
    g.lineWidth = 0.6 * px;
    g.stroke(lakes);
    g.strokeStyle = "rgba(45,38,25,.5)";
    g.lineWidth = Math.min(1.4, 0.6 + s * 0.25) * px;
    g.stroke(bIn);
    g.strokeStyle = "#2b261b";
    g.lineWidth = Math.min(2.2, 1 + s * 0.4) * px;
    g.stroke(coastP);
    g.lineWidth = Math.min(3, 1.3 + s * 0.5) * px;
    g.stroke(bCo);
    if (screen !== "menu") {
      g.strokeStyle = "rgba(255,205,80,.35)";
      g.lineWidth = 15 * px;
      g.stroke(bMe);
      g.strokeStyle = "#2a1a04";
      g.lineWidth = 7.5 * px;
      g.stroke(bMe);
      g.strokeStyle = "#ffdf7a";
      g.lineWidth = 4 * px;
      g.stroke(bMe);
    }
    if (sel >= 0 && screen === "game") {
      g.strokeStyle = "#ffffff";
      g.lineWidth = 6 * px;
      g.stroke(RP[sel]);
      g.strokeStyle = "#5d2f06";
      g.lineWidth = 2.2 * px;
      g.stroke(RP[sel]);
    }
    {
      g.lineCap = "round";
      for (const [a, b] of E.CROSS) {
        const A = R[a], B = R[b];
        for (const [w, c] of [[5.5, "rgba(20,24,20,.55)"], [2.6, "#efe6c4"]]) {
          g.lineWidth = w * px;
          g.strokeStyle = c;
          g.setLineDash([2 * px, 8 * px]);
          g.beginPath();
          g.moveTo(A.x, A.y);
          g.lineTo(B.x, B.y);
          g.stroke();
        }
      }
      g.setLineDash([]);
    }
    g.restore();
    bv = { ...view };
    lastR = performance.now();
    cost = cost * 0.6 + (lastR - t0) * 0.4;
    dirty = false;
  }, rr2 = function(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }, labels2 = function() {
    const g = cx, s = view.s;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.textAlign = "center";
    g.textBaseline = "middle";
    hitU = [];
    const aC = 1 - sm(1.75, 2.3, s);
    if (aC > 0) for (const l of cLab) {
      const lv = layer && screen === "game" && l.c !== pov() ? E.atWar(l.c, pov()) ? " SAVAŞ" : " " + E.rel(l.c, pov()) : "", n = sp1(C[l.c].n, " ") + lv;
      let f = Math.min(28, Math.sqrt(l.A) * s * 0.15, l.w * s * 1.02 / C[l.c].n.length);
      if (f < 8) continue;
      const [x, y] = toS(l.x, l.y);
      if (x < -200 || y < -30 || x > W + 200 || y > H + 30) continue;
      g.globalAlpha = aC * (0.92 - 0.35 * sm(1.15, 1.5, s));
      g.font = "600 ".concat(Math.round(f), "px Montserrat,sans-serif");
      g.lineWidth = 2.5;
      const mn = l.c === (screen === "pick" ? pickMe : S() ? me() : -1);
      if (mn && !layer) {
        g.font = "700 ".concat(Math.round(f * 1.12), "px Montserrat,sans-serif");
        g.lineWidth = 4;
        g.strokeStyle = "rgba(60,34,2,.55)";
        g.strokeText(n, x, y);
        g.fillStyle = "#fff6d8";
      } else {
        g.strokeStyle = "rgba(255,250,232,.28)";
        g.strokeText(n, x, y);
        g.fillStyle = "rgba(28,26,18,.72)";
      }
      g.fillText(n, x, y);
    }
    g.globalAlpha = 1;
    if (screen !== "game") return;
    const st = S(), m = st.me;
    nbC = nbC || nbOf();
    const aF = 1 - sm(1.1, 1.3, s), aU = sm(1.1, 1.3, s), near = s > 1.9, aN = sm(1.8, 2.05, s), vis2 = [];
    for (let i = 0; i < N; i++) {
      const [x, y] = toS(R[i].x, R[i].y);
      if (x < -70 || y < -60 || x > W + 70 || y > H + 70) continue;
      const c = own(i), sn = seen(i), u = sn ? E.all(i) : Z(), t = E.sum(u), war = E.atWar(c, m);
      vis2.push({ i, x, y, c, u, t, war, p: (i === sel ? 1e6 : 0) + (c === m ? t ? 5e4 : 300 : 0) + (war ? t ? 3e4 : 200 : 0) + (nbC.has(i) && t ? 1e4 : 0) + (R[i].cap ? 6e3 : 0) + t * 20 + R[i].ar / 60 });
    }
    if (aF > 0) {
      g.globalAlpha = aF;
      for (const v of vis2) {
        if (!v.t || v.c !== m && !v.war && !E.ally(v.c, m)) continue;
        const z = v.i === sel ? 9 : 6.5;
        g.save();
        g.translate(v.x, v.y);
        g.rotate(Math.PI / 4);
        g.fillStyle = v.war ? "#d8674f" : v.c === m ? "#f4f1e4" : "#a9cf6a";
        g.strokeStyle = "#1f1c13";
        g.lineWidth = 1.6;
        g.fillRect(-z, -z, 2 * z, 2 * z);
        g.strokeRect(-z, -z, 2 * z, 2 * z);
        g.restore();
        if (aF > 0.5) hitU.push([v.i, v.x, v.y, 17, 17]);
      }
      g.globalAlpha = 1;
    }
    if (aU <= 0) return;
    vis2.sort((a, b) => b.p - a.p);
    const occ = [], free = (x0, y0, x1, y1) => !occ.some((o) => x0 < o[2] && x1 > o[0] && y0 < o[3] && y1 > o[1]), put = [];
    for (const v of vis2) {
      const { x, y, i } = v, force = i === sel;
      if (v.t) {
        const w = v.t > 99 ? 56 : v.t > 9 ? 48 : 40, b = [x - 22, y - 34, x + 20 + w, y + 12];
        if (force || free(...b)) {
          occ.push(b);
          v.w = w;
          v.U = 1;
        }
      }
      const cap2 = R[i].cap;
      if ((near || cap2 || force) && (!v.t || v.U)) {
        g.font = "600 12px Montserrat,sans-serif";
        v.n = R[i].n;
        v.pw = tw(g, v.n) + 8;
        const b = [x - v.pw / 2, y + 13, x + v.pw / 2, y + 29];
        if (force || free(...b)) {
          occ.push(b);
          v.P = 1;
        }
      }
      if (v.U || v.P) put.push(v);
    }
    put.sort((a, b) => a.y - b.y);
    for (const v of put) {
      const { x, y, i, c, u, t } = v;
      if (v.P) {
        g.globalAlpha = near && !R[i].cap && i !== sel ? aN : aU;
        const mn = c === m;
        g.font = "".concat(mn || R[i].cap || i === sel ? 700 : 600, " ").concat(i === sel ? 14 : mn || R[i].cap ? 12 : 11, "px Montserrat,sans-serif");
        g.lineWidth = 3;
        g.lineJoin = "round";
        g.strokeStyle = mn ? "rgba(255,232,160,.85)" : "rgba(240,236,222,.62)";
        g.strokeText(v.n, x, y + 21);
        g.fillStyle = mn ? "#3a2002" : v.war ? "#5e0f06" : "#33302a";
        g.fillText(v.n, x, y + 21);
        if (near) {
          const O = R[i].t.includes("O"), Q = E.isSt[i];
          let X = x + v.pw / 2 + 3;
          if (O) {
            g.beginPath();
            g.moveTo(X + 4, y + 14);
            g.quadraticCurveTo(X + 11, y + 24, X + 4, y + 27);
            g.quadraticCurveTo(X - 3, y + 24, X + 4, y + 14);
            g.fillStyle = "#17140f";
            g.fill();
            g.lineWidth = 1.2;
            g.strokeStyle = "#f2e9cf";
            g.stroke();
            X += 12;
          }
          if (Q) {
            g.beginPath();
            g.moveTo(X + 2, y + 17);
            g.lineTo(X + 11, y + 17);
            g.lineTo(X + 14, y + 26);
            g.lineTo(X - 1, y + 26);
            g.closePath();
            g.fillStyle = "#8fa3b3";
            g.fill();
            g.lineWidth = 1.2;
            g.strokeStyle = "#1c242b";
            g.stroke();
          }
        }
      }
      if (v.U) {
        g.globalAlpha = aU;
        let b = 0, pw2 = -1;
        for (let k = 0; k < NU; k++) if (u[k] * UN[k].p > pw2) {
          pw2 = u[k] * UN[k].p;
          b = k;
        }
        if (i === sel) {
          g.beginPath();
          g.ellipse(x, y + 9, 27, 9, 0, 0, 7);
          g.strokeStyle = "#cfe58a";
          g.lineWidth = 2.5;
          g.stroke();
        }
        g.fillStyle = "rgba(0,0,0,.28)";
        g.beginPath();
        g.ellipse(x + 3, y + 11, 20, 5, 0, 0, 7);
        g.fill();
        g.drawImage(icons, b * 220, 0, 220, 220, x - 26, y - 36, 50, 50);
        const X = x + 19, Y = y - 24, w = v.w;
        g.beginPath();
        g.moveTo(X, Y + 9);
        g.lineTo(X + 8, Y);
        g.lineTo(X + w, Y);
        g.lineTo(X + w, Y + 18);
        g.lineTo(X + 8, Y + 18);
        g.closePath();
        g.fillStyle = c === m ? E.sum(avl[i] || [0]) ? "#fff0b0" : "#cdbd86" : v.war ? "#dd7b66" : E.ally(c, m) ? "#8fc3cf" : "#ece9dd";
        g.fill();
        g.strokeStyle = "rgba(25,23,15,.85)";
        g.lineWidth = 1;
        g.stroke();
        g.save();
        g.translate(X + 7, Y + 3);
        g.scale(0.5, 0.5);
        g.fillStyle = "#26241c";
        g.fill(IC[GL[b]]);
        g.restore();
        g.fillStyle = "#17150e";
        g.font = "700 13px Montserrat,sans-serif";
        g.fillText(t, X + (w - 2) / 2 + 7, Y + 10);
        const hr = E.gsum(u) ? 1 - S().w[i] / Math.max(1, E.hPow(u)) : 1;
        for (let k = 0; k < 3; k++) {
          g.fillStyle = hr > (2 - k) / 3 - 0.01 ? hr > 0.5 ? "#4e7f1e" : "#c4442e" : "rgba(30,28,20,.35)";
          g.fillRect(X + w - 6, Y + 2 + k * 5, 4, 4);
        }
        if (aU > 0.5) hitU.push([i, x + 12, y - 12, 36, 24]);
      }
    }
    g.globalAlpha = 1;
  }, curve2 = function(a, b, k) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    return [mx - dy * (k || 0.18), my + dx * (k || 0.18) * (dx < 0 ? 1 : -1) * (dx < 0 ? 1 : 1)];
  }, arrow2 = function(a, b, col, wd, t) {
    const g = cx, c = curve2(a, b), n = 22, P2 = [];
    const e = t === void 0 ? 1 : t;
    for (let i = 0; i <= n; i++) {
      const u = i / n * e * 0.93 + 0.05 * e, v = 1 - u;
      P2.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]);
    }
    const L = [], Q = [];
    for (let i = 0; i <= n; i++) {
      const p2 = P2[i], q = P2[Math.min(n, i + 1)], o2 = P2[Math.max(0, i - 1)];
      let dx = q[0] - o2[0], dy = q[1] - o2[1], l2 = Math.hypot(dx, dy) || 1;
      const w = wd * (0.3 + 0.7 * i / n) / 2;
      L.push([p2[0] - dy / l2 * w, p2[1] + dx / l2 * w]);
      Q.push([p2[0] + dy / l2 * w, p2[1] - dx / l2 * w]);
    }
    const p = P2[n], o = P2[n - 2], l = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1, ux = (p[0] - o[0]) / l, uy = (p[1] - o[1]) / l, hd3 = wd * 1.25;
    g.beginPath();
    L.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v));
    g.lineTo(p[0] - uy * hd3, p[1] + ux * hd3);
    g.lineTo(p[0] + ux * hd3 * 1.6, p[1] + uy * hd3 * 1.6);
    g.lineTo(p[0] + uy * hd3, p[1] - ux * hd3);
    Q.reverse().forEach((v) => g.lineTo(...v));
    g.closePath();
    g.fillStyle = col;
    g.fill();
    g.lineWidth = 1.3;
    g.strokeStyle = "rgba(80,35,10,.75)";
    g.stroke();
    return p;
  }, overlay2 = function(now) {
    if (screen !== "game") return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!busy) {
      for (const o of ordV) route2(o, o.held ? 1 : 0.92);
      const d = sheetT() ? draftV() : null;
      if (d) route2(d, 1);
      for (const o of ordV) if (o.held) {
        const [x, y] = toS(R[o.at].x, R[o.at].y), n = E.sum(o.u);
        rr2(cx, x - 21, y + 12, 42, 22, 5);
        cx.fillStyle = "#c9dc7c";
        cx.fill();
        cx.lineWidth = 1.5;
        cx.strokeStyle = "#1f1c13";
        cx.stroke();
        cx.fillStyle = "#17150e";
        cx.font = "700 14px Montserrat,sans-serif";
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        cx.fillText(n, x, y + 24);
      }
    }
    if (!busy) {
      for (const o of S().xo) if (o.held && seen(o.at)) {
        const [x, y] = toS(R[o.at].x, R[o.at].y), w = E.atWar(o.c, me());
        rr2(cx, x - 24, y + 12, 48, 20, 2);
        cx.fillStyle = w ? "#dd7b66" : E.ally(o.c, me()) ? "#8fc3cf" : "#ece9dd";
        cx.fill();
        cx.lineWidth = 1.3;
        cx.strokeStyle = "#1f1c13";
        cx.stroke();
        cx.fillStyle = "#17150e";
        cx.font = "700 12px Montserrat,sans-serif";
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        cx.fillText(C[o.c].code + " " + E.sum(o.u), x, y + 22);
      }
    }
    if (!busy) fights2();
    if (!busy && !layer) alarms2(now);
    fx = fx.filter((f) => now < f.t0 + f.d);
    for (const f of fx) {
      const u = Math.max(0, (now - f.t0) / f.d), a = toS(R[f.f].x, R[f.f].y), b = toS(R[f.t].x, R[f.t].y);
      if (f.k === "atk" || f.k === "mv") {
        const p = arrow2(a, b, f.k === "mv" ? "#4f86ad" : f.good ? "#c4442e" : "#8a4a9c", 12, Math.min(1, u * 2.2));
        if (f.k === "atk" && u > 0.42) boom2(b, (u - 0.42) / 0.58);
      } else if (f.k === "nuk" && u > 0.5) {
        const v = (u - 0.5) / 0.5;
        for (const [q, c] of [[210, "rgba(255,240,200,"], [130, "rgba(255,170,70,"], [70, "rgba(255,255,255,"]]) {
          cx.beginPath();
          cx.arc(b[0], b[1], q * Math.min(1, v * 1.8), 0, 7);
          cx.fillStyle = c + 0.85 * (1 - v) + ")";
          cx.fill();
        }
      } else {
        const h = f.k === "air" ? 0.16 : 0.42, c = curve2(a, b, h), v = Math.min(1, u * 1.7), w = 1 - v, x = w * w * a[0] + 2 * w * v * c[0] + v * v * b[0], y = w * w * a[1] + 2 * w * v * c[1] + v * v * b[1], dx = 2 * w * (c[0] - a[0]) + 2 * v * (b[0] - c[0]), dy = 2 * w * (c[1] - a[1]) + 2 * v * (b[1] - c[1]);
        if (v < 1) {
          cx.strokeStyle = "rgba(255,255,255,.8)";
          cx.lineWidth = 3;
          cx.beginPath();
          cx.moveTo(x, y);
          cx.lineTo(x - dx * 0.12, y - dy * 0.12);
          cx.stroke();
          cx.save();
          cx.translate(x, y);
          cx.rotate(Math.atan2(dy, dx) + (f.k !== "air" ? Math.PI / 2 : 0));
          cx.scale(1.5, 1.5);
          cx.translate(-12, -12);
          cx.fillStyle = "#39464d";
          cx.strokeStyle = "#fff";
          cx.lineWidth = 1;
          const p = IC[f.k === "air" ? 2 : 4];
          cx.stroke(p);
          cx.fill(p);
          cx.restore();
        }
        if (u > 0.55) boom2(b, (u - 0.55) / 0.45);
      }
    }
  }, alarms2 = function(now) {
    const g = cx;
    for (const [r, q] of frM) {
      if (q.lv === 2 || !front && q.lv) continue;
      if (S().bt[r]) continue;
      const [x0, y0] = toS(R[r].x, R[r].y), x = x0 - (view.s > 1.2 ? 34 : 0), y = y0 - (view.s > 1.2 ? 22 : 14);
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const z = q.lv ? 8 : 10;
      g.beginPath();
      g.moveTo(x, y - z);
      g.lineTo(x + z * 1.05, y + z * 0.8);
      g.lineTo(x - z * 1.05, y + z * 0.8);
      g.closePath();
      g.lineJoin = "round";
      g.lineWidth = 4;
      g.strokeStyle = "#1d120a";
      g.stroke();
      g.fillStyle = FRC[q.lv];
      g.fill();
      g.fillStyle = "#fff";
      g.font = "700 ".concat(z + 3, "px Montserrat,sans-serif");
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("!", x, y + 1);
    }
  }, fights2 = function() {
    const g = cx;
    fgH = [];
    for (const q of fgV) {
      const [x, y0] = toS(R[q.r].x, R[q.r].y), y = y0 - (view.s > 1.2 ? 58 : 0);
      if (x < -60 || y < -60 || x > W + 60 || y > H + 80) continue;
      for (const p of q.P) {
        const a = toS(R[p.from].x, R[p.from].y), w = E.atWar(p.c, me()) && p.c !== me(), b = [x, y0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        g.lineWidth = 5;
        g.strokeStyle = "rgba(20,18,12,.8)";
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.stroke();
        g.lineWidth = 2.6;
        g.strokeStyle = w ? "#ff7a5c" : "#c9dc7c";
        g.stroke();
        if (view.s > 1.15) {
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, t = E.sum(p.u) + "", W2 = t.length * 8 + 16;
          rr2(g, mx - W2 / 2, my - 10, W2, 20, 2);
          g.fillStyle = p.c === me() ? "#c9dc7c" : w ? "#dd7b66" : "#ece9dd";
          g.fill();
          g.lineWidth = 1.2;
          g.strokeStyle = "#15130c";
          g.stroke();
          g.fillStyle = "#17150e";
          g.font = "700 13px Montserrat,sans-serif";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(t, mx, my + 0.5);
        }
      }
      const z = q.mine ? 17 : 13;
      g.beginPath();
      g.arc(x, y, z + 3, 0, 7);
      g.fillStyle = "#17150e";
      g.fill();
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, z + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q.hp);
      g.closePath();
      g.fillStyle = q.dm ? "#86ab42" : "#d1563d";
      g.fill();
      g.beginPath();
      g.arc(x, y, z - 2, 0, 7);
      g.fillStyle = "#2b281d";
      g.fill();
      g.lineCap = "round";
      for (const d of [-1, 1]) {
        const k = z * 0.5;
        g.strokeStyle = "#f3efdf";
        g.lineWidth = z * 0.17;
        g.beginPath();
        g.moveTo(x + d * k, y - k);
        g.lineTo(x - d * k * 0.75, y + k * 0.75);
        g.stroke();
        g.beginPath();
        g.moveTo(x - d * k * 0.95, y + k * 0.2);
        g.lineTo(x - d * k * 0.2, y + k * 0.95);
        g.stroke();
      }
      g.lineCap = "butt";
      if (q.mine || view.s > 1.6) {
        const t = q.f.win ? q.f.t + " tur" : "kilit";
        g.font = "700 12px Montserrat,sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        const w2 = g.measureText(t).width + 12;
        rr2(g, x + z, y - 10, w2, 20, 2);
        g.fillStyle = "#17150e";
        g.fill();
        g.fillStyle = q.f.win ? "#f3d565" : "#cfc9b3";
        g.fillText(t, x + z + w2 / 2, y + 0.5);
      }
      fgH.push([q.r, x, y]);
    }
  }, route2 = function(o, al) {
    const P2 = [o.at, ...o.p].map((r) => toS(R[r].x, R[r].y)), hot2 = o.k !== "mv" || own(o.p[0]) !== me() && !E.passes(own(o.p[0]), me()) || own(o.to) !== me(), g = cx, ln = (w, c) => {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      P2.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q));
      g.stroke();
    };
    g.globalAlpha = al;
    g.lineCap = "butt";
    g.lineJoin = "round";
    ln(5, "rgba(20,18,12,.9)");
    g.setLineDash([11, 7]);
    ln(3, o.k === "mv" ? hot2 ? "#f0573a" : "#f3d565" : "#f4f1e4");
    g.setLineDash([]);
    for (let i = 1; i < P2.length; i++) {
      const a = P2[i - 1], b = P2[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, end = i === P2.length - 1, z = end ? 13 : 0;
      if (i === 1 && !end) {
        const x = a[0] + (b[0] - a[0]) * 0.6, y = a[1] + (b[1] - a[1]) * 0.6;
        hd2(x, y, ux, uy, 9, hot2);
      }
      if (end) hd2(b[0], b[1], ux, uy, z, hot2);
      else {
        g.beginPath();
        g.arc(b[0], b[1], 4, 0, 7);
        g.fillStyle = "#1f1c13";
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }, hd2 = function(x, y, ux, uy, z, hot2) {
    const g = cx;
    g.beginPath();
    g.moveTo(x + ux * z, y + uy * z);
    g.lineTo(x - ux * z - uy * z * 0.9, y - uy * z + ux * z * 0.9);
    g.lineTo(x - ux * z * 0.4, y - uy * z * 0.4);
    g.lineTo(x - ux * z + uy * z * 0.9, y - uy * z - ux * z * 0.9);
    g.closePath();
    g.fillStyle = hot2 ? "#f0573a" : "#f3d565";
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = "#1f1c13";
    g.stroke();
  }, boom2 = function(p, u) {
    const g = cx;
    g.globalAlpha = 1 - u;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = (6 + i * 3) * u * 1.6 + 4;
      g.beginPath();
      g.arc(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, (12 - i * 0.7) * (1 - u * 0.4), 0, 7);
      g.fillStyle = ["#f8d77a", "#ef9440", "#c4442e", "#6d5a48"][(i + Math.floor(u * 4)) % 4];
      g.fill();
    }
    g.globalAlpha = 1;
  }, frame2 = function(now) {
    if (need || dirty || fx.length) {
      if (dirty && (!gest || cost < 13 || now - lastR > 140)) drawBase2();
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.fillStyle = "#3d6071";
      cx.fillRect(0, 0, cv.width, cv.height);
      const k = view.s / bv.s;
      cx.drawImage(base, (bv.x - view.x) * view.s * dpr, (bv.y - view.y) * view.s * dpr, base.width * k, base.height * k);
      if (screen !== "menu") labels2();
      overlay2(now);
      need = false;
    }
    requestAnimationFrame(frame2);
  }, hit2 = function(px, py) {
    const x = view.x + px / view.s, y = view.y + py / view.s;
    bx.setTransform(1, 0, 0, 1, 0, 0);
    for (let r = 0; r < N; r++) if (bx.isPointInPath(RP[r], x, y, "evenodd")) return r;
    let b = -1, d = 26 / view.s;
    for (let r = 0; r < N; r++) {
      const q = Math.hypot(R[r].x - x, R[r].y - y);
      if (q < d) {
        d = q;
        b = r;
      }
    }
    return b;
  }, tap2 = function(x, y) {
    if (screen === "menu" || busy) return;
    let r = hit2(x, y), ar = 0;
    if (!mode && screen === "game") {
      let b = 1e9, h = -1;
      for (const [i, X, Y, w, q] of hitU) {
        const dx = Math.abs(X - x), dy = Math.abs(Y - y);
        if (dx <= w && dy <= q && dx + dy < b) {
          b = dx + dy;
          h = i;
        }
      }
      if (h >= 0) {
        if (h === r) ar = 1;
        else {
          const d = r < 0 ? 1e9 : Math.hypot(toS(R[r].x, 0)[0] - x, toS(0, R[r].y)[1] - y);
          if (Math.hypot(toS(R[h].x, 0)[0] - x, toS(0, R[h].y)[1] - 10 - y) < d) {
            r = h;
            ar = 1;
          }
        }
      }
    }
    if (screen === "pick") {
      if (r >= 0) {
        pickMe = S().own[r];
        snd.tap();
        rebuild2();
        drawPick2();
      }
      return;
    }
    if (!mode && screen === "game" && !layer) {
      const q = fgH.find((q2) => Math.hypot(q2[1] - x, q2[2] - y) < 26);
      if (q) {
        snd.tap();
        select2(q[0], 1);
        pv = "sav";
        panel2();
        return;
      }
    }
    snd.tap();
    if (mode && r >= 0 && (r !== sel || S().bt[r])) {
      if (mode !== "move" && mode !== "attack") return targets.has(r) ? openSheet2(mode, r) : toast2("Bu bölge menzilde değil ya da savaşta değilsiniz");
      if (mode === "attack" && S().own[r] === me()) return toast2("Orası zaten senin. Saldırmak için başka ülkenin bölgesine dokun");
      if (S().own[r] !== me() && E.passes(S().own[r], me())) return toast2("Geçiş iznin olan toprakta durulmaz, içinden geçilir. Arkasındaki hedefi seç");
      const p = E.path(me(), sel, r);
      if (!p) return toast2("Oraya yol yok. Arada başka ülke varsa diplomasiden geçiş izni al");
      return openSheet2("move", r);
    }
    select2(r, ar);
  }, select2 = function(r, ar) {
    if (layer && screen === "game") {
      dv = r >= 0 ? S().own[r] : -1;
      sel = -1;
      mode = "";
      sheet = null;
      P.hidden = true;
      $("tip").hidden = true;
      legend2();
      rebuild2();
      dirty = need = true;
      return;
    }
    sel = r;
    half0 = 0;
    pv = r >= 0 && ar ? "ord" : "seh";
    mode = "";
    sheet = null;
    calcT2();
    panel2();
    dirty = need = true;
  }, calcT2 = function() {
    targets = /* @__PURE__ */ new Map();
    if (sel < 0 || S().own[sel] !== me()) return;
    const u = E.avail(sel);
    if (mode === "air" || mode === "mis" || mode === "nuk") {
      const G = E.inRange(sel, mode === "air" ? E.airRange() : mode === "mis" ? E.misRange() : E.nukRange());
      G.set(sel, 0);
      for (const r of G.keys()) if (mode === "nuk" ? E.atWar(S().own[r], me()) : E.hittable(me(), r)) targets.set(r, false);
    } else if (E.sum(u)) {
      if (E.gsum(u)) targets = E.attackTargets(sel);
      if (mode === "move" || mode === "attack") for (const r of E.moveTargets(sel)) targets.set(r, false);
    }
  }, show2 = function(h) {
    P.innerHTML = h;
    P.hidden = false;
    P.scrollTop = 0;
  }, stat2 = function(c) {
    const m = me();
    return c === m ? "Senin ülken" : E.atWar(c, m) ? '<span class="neg">Savaştasınız</span>' : E.ally(c, m) ? '<span class="pos">Müttefikin</span>' : E.treaty(c, m) ? "Saldırmazlık var" : "Tarafsız";
  }, bar2 = function(o) {
    const own1 = sel >= 0 && S().own[sel] === me();
    show2("".concat(o.cmd ? '<div class="cmds">'.concat(o.cmd, "</div>") : "", '<div class="bbar">').concat(own1 && !sheet ? '<button class="ar" data-a="prev" aria-label="Önceki">‹</button>' : '<i class="ar"></i>', '<div class="po">').concat(spr(o.sp)).concat(flag(o.c), '</div><div class="mn"><div class="tt"><h2>').concat(o.t, "</h2><span>").concat(o.sub || "", "</span>").concat(sheet ? "" : '<button class="sw" data-a="log">Kayıt</button>').concat(o.sw || "", '<button class="cl" data-a="').concat(sheet ? "back" : "close", '" aria-label="Kapat">×</button></div><div class="bd">').concat(o.b, "</div></div>").concat(own1 && !sheet ? '<button class="ar" data-a="next" aria-label="Sonraki">›</button>' : '<i class="ar"></i>', "</div>"));
    P.dataset.r = R[sel].n;
    P.dataset.v = sheet ? "emir" : pv;
  }, fightBar2 = function(r) {
    const s = S(), b = s.bt[r], d = s.own[r], m = me(), q = E.stat(r), mp = b.P.find((p) => p.c === m), f = E.forecast(b.P[0].c, Z(), r), A = b.P.reduce((t, p) => t + E.aPow(p.c, p.u), 0), D = b.P.reduce((t, p) => t + E.dPow(p.c, p.u), 0), h = b.P.reduce((t, p) => t + Math.max(0, E.hPow(p.u) - p.w), 0), H2 = b.P.reduce((t, p) => t + E.hPow(p.u), 0), U = b.P.reduce((t, p) => t.map((v, i) => v + p.u[i]), Z()), mine = !!mp || b.P.some((p) => E.ally(p.c, m));
    bar2({
      sp: strong(U),
      c: b.P[0].c,
      t: R[r].n + " savaşı",
      sub: s.turn - b.t + ". tur",
      sw: '<button class="sw" data-a="pv:seh">Bölge</button>',
      cmd: mp ? cmd("ret", "ge", "Geri çekil") : "",
      b: '<div class="fs"><h4>'.concat(b.P.map((p) => flag(p.c, "s")).join(""), " Saldıran</h4>").concat(hbar(h, H2, mine ? "" : "dus")).concat(ls([["Saldırı", Math.round(A)], ["Savunma", Math.round(D)]]), '<p class="note">').concat(lossT2(U), '</p></div><div class="fs"><h4>').concat(flag(d, "s"), " Savunan</h4>").concat(hbar(q.h, Math.max(q.H, b.H || 0), d === m ? "" : "dus")).concat(ls([["Saldırı", Math.round(q.a)], ["Savunma", Math.round(q.d)]]), '<p class="note">').concat(lossT2(E.all(r).map((v, i) => i < NG ? v : 0))).concat(s.mh[r] > 0 ? " ve yerel halk" : "", '</p></div><div class="fs fr"><h4>Bu tur</h4>').concat(ls([["Savunana hasar", Math.round(f.tD)], ["Saldırana hasar", Math.round(f.tA)]]), '<p class="').concat(f.win === mine || !mp && d !== m ? "iyi" : "kot", '">').concat(f.win ? d === m ? "Takviye gelmezse " + f.t + " turda düşer" : "Yaklaşık " + f.t + " turda düşer" : mine ? "Bu güçle düşmez. Takviye gönder ya da geri çekil" : "Savunma dayanıyor", "</p></div>")
    });
    P.querySelector(".bbar").classList.add("mid");
  }, panel2 = function() {
    if (screen !== "game") return;
    if (sel < 0) {
      P.hidden = true;
      return;
    }
    if (sheet) return drawSheet2();
    const r = sel, s = S(), c = s.own[r], m = c === me(), u = E.all(r), B = s.B[r], q = s.Q[r], n = E.sum(u), sn = seen(r), T = E.stat(r), BT = s.bt[r] && sn, oc = E.occ(r), M2 = E.milS(r);
    if (pv === "sav") {
      if (BT) {
        fightBar2(r);
        tipFor2();
        return;
      }
      pv = "seh";
    }
    const sb = BT ? '<button class="sw kz" data-a="pv:sav">Savaş</button>' : "", ys = oc ? "İşgal altında, yasal sahibi " + C[s.leg[r]].n : "";
    if (m && pv === "ord" && !n && !s.ord.some((o) => o.at === r)) pv = "seh";
    const os = s.ord.map((o, i) => [o, i]).filter(([o]) => o.at === r), f = m ? E.avail(r) : u;
    if (!m) {
      const h = s.ord.map((o, i) => [o, i]).filter(([o]) => o.held && o.at === r);
      bar2({ sp: sn && n ? strong(u) : 12, c, t: R[r].n, sub: C[c].n + (oc ? ", " + (s.leg[r] === me() ? "senin toprağın, işgal altında" : "işgal") : ""), sw: sb, b: "".concat(sn ? '<div class="g"><h4>Birlikler</h4>'.concat(cards(u, q, c), "</div>") : '<div class="g gz"><h4>Birlikler</h4><p>Sınırında değil, ordusunu göremiyorsun.</p><button class="btn sm main" data-a="dip:'.concat(c, '">Casus gönder</button></div>'), '<div class="fx1"><h4>Durum</h4>').concat(ls([["Saldırı", sn ? Math.round(T.a) : "?"], ["Savunma", sn ? Math.round(T.d) : "?"], ["Can", sn ? Math.round(T.h) : "?"]]), '</div><div class="fx1"><h4>İlişki</h4>').concat(ls([[stat2(c), E.rel(c, me())]]), '<button class="btn sm" data-a="dip:').concat(c, '">Diplomasi</button>').concat(h.map(([o, i]) => '<button class="btn sm" data-a="cancel:'.concat(i, '">Yoldaki ordunu çevir</button>')).join(""), "</div>") });
      tipFor2();
      return;
    }
    if (pv === "ord") {
      const k = E.sum(f), ot = os.length ? os.map(([o, i]) => {
        const p = o.k === "mv" ? E.path(me(), o.at, o.to) : null;
        return "<p><span>".concat(o.k === "air" ? "Hava: " : o.k === "mis" ? "Füze: " : o.k === "nuk" ? "Atom: " : "→ ").concat(R[o.to].n).concat(p && p.length ? ", " + p.length + " bölge" : "", '</span><button data-a="cancel:').concat(i, '" aria-label="Emri iptal et">×</button></p>');
      }).join("") : "<p><span>Emir bekliyor</span><b>".concat(k, "</b></p>");
      bar2({
        sp: strong(u),
        c,
        t: R[r].n + " ordusu",
        sub: "",
        sw: sb + '<button class="sw" data-a="pv:seh">Şehir</button>',
        cmd: cmd("mode:move", "yu", "Yürüt", mode === "move" && !half0, !k) + cmd("mode:attack", "sa", "Saldır", mode === "attack", !E.gsum(f)) + cmd("split", "bo", "Böl", half0, k < 2) + cmd("mode:air", "uc", "Uçak", mode === "air", !f[7]) + cmd("mode:mis", "fu", "Füze", mode === "mis", !f[8]) + (f[9] ? cmd("mode:nuk", "at", "Atom", mode === "nuk") : "") + cmd("topla", "tp", "Topla") + cmd("stop", "du", "Durdur", 0, !os.length),
        b: '<div class="g"><h4>Birlikler</h4>'.concat(cards(u, q, c), '</div><div class="fx1"><h4>Durum</h4>').concat(ls([["Saldırı", Math.round(T.a)], ["Savunma", Math.round(T.d)], ["Can", Math.round(T.h) + " / " + Math.round(T.H)]]), '</div><div class="fx1 em"><h4>Emirler</h4><div class="ls">').concat(ot, "</div></div>")
      });
    } else {
      const bl = B.map((v, i) => v ? '<div title="'.concat(BD[i].n, '">').concat(spr(10 + i), "<s>").concat(v, "</s></div>") : "").join("");
      bar2({
        sp: B[3] ? 13 : B[2] || R[r].cap ? 12 : B[1] ? 11 : 10,
        c,
        t: R[r].n,
        sub: ys || (s.home[r] !== c ? "Fethedilmiş bölge" : R[r].cap ? "Başkent" : "Anavatan"),
        cmd: oc && BT ? "" : cmd("topla", "tp", "Ordu topla"),
        sw: sb + (n || os.length ? '<button class="sw" data-a="pv:ord">Ordu ' + n + "</button>" : ""),
        b: '<div class="fx1"><h4>Gelir / tur</h4>'.concat(ls([["Para", "+" + Math.round(E.regInc(r)), "pos"], ["Petrol", "+" + Math.round(E.regOil(r)), "pos"], ["Çelik", "+" + Math.round(((E.isSt[r] ? 10 : 0) + B[0] * 4) * (oc ? 0.5 : 1)), "pos"]]), '</div><div class="fx1"><h4>Binalar</h4><div class="bz">').concat(bl || '<p class="note">Bina yok</p>', "</div></div>") + (oc ? '<div class="fx1 isg"><h4>İşgal altında</h4><p>'.concat(C[s.leg[r]].n, " ile barış imzalanınca senin olur. O zamana kadar üretim ve inşaat yok, gelirin yarısı gelir.</p></div>") : '<button class="slot2" data-a="bld"><h4>İnşaat</h4><i>+</i><span>Bina kur</span></button><button class="slot2" data-a="buy"><h4>Üretim</h4>'.concat(E.sum(q) ? '<div class="qq">'.concat(q.map((v, i) => v ? "<div>".concat(spr(i), "<b>").concat(v, "</b></div>") : "").join(""), "</div><span>sonraki tur</span>") : "<i>+</i><span>Asker bas</span>", "</button>"))
      });
    }
    tipFor2();
  }, tipFor2 = function() {
    const t = $("tip");
    const x = mode === "move" ? "Hedefe dokun. Uzak bir yer de seçebilirsin, ordu her tur bir bölge ilerler, motorlular iki" : mode === "attack" ? "Saldıracağın bölgeye dokun" : mode === "air" || mode === "mis" || mode === "nuk" ? targets.size ? "Vurulacak bölgeye dokun" : "Menzilde düşman yok. Önce savaşta olmalısın" : "";
    t.hidden = !x || !!sheet;
    t.textContent = x;
  }, toast2 = function(x) {
    const t = $("tip");
    t.textContent = x;
    t.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      t.hidden = true;
      if (mode) tipFor2();
    }, 2600);
  }, openSheet2 = function(k, t) {
    const f = E.avail(sel), host = S().own[t] !== me(), hf = (n) => half0 ? Math.ceil(n / 2) : n;
    sheet = { k, t, u: k === "move" ? f.map((n, i) => host && i >= NG ? 0 : hf(n)) : f.map((n, i) => k === "air" && i === 7 ? n : k === "mis" && i === 8 || k === "nuk" && i === 9 ? 1 : 0), b: -1, host };
    pv = "ord";
    $("tip").hidden = true;
    drawSheet2();
    const a = toS(R[sel].x, R[sel].y), b = toS(R[t].x, R[t].y), lim = H - (P.firstElementChild ? P.getBoundingClientRect().height : 200) - 70;
    if ([a, b].some((q) => q[1] > lim || q[1] < 80 || q[0] < 70 || q[0] > W - 40)) look2((R[sel].x + R[t].x) / 2, (R[sel].y + R[t].y) / 2, Math.min(view.s, Math.max(1.35, Math.min((W - 260) / (Math.abs(R[sel].x - R[t].x) + 1), (H - 440) / (Math.abs(R[sel].y - R[t].y) + 1)))));
    dirty = need = true;
  }, fillS2 = function(i) {
    const e = FI(i);
    if (e) e.style.setProperty("--p", (e.max > 0 ? e.value / e.max * 100 : 0) + "%");
  }, lossT2 = function(l) {
    const o = l.map((n, i) => n ? n + " " + UN[i].n.toLocaleLowerCase("tr") : "").filter(Boolean);
    return o.length ? o.join(", ") : "yok";
  }, drawSheet2 = function() {
    const s = S(), k = sheet.k, f = E.avail(sel), m = me(), t = sheet.t, d = s.own[t], L = UN.map((_, i) => i).filter((i) => f[i] && okU(i)), p = k === "move" ? E.path(m, sel, t) : null;
    bar2({ sp: strong(sheet.u), c: m, t: R[sel].n + " → " + R[t].n, sub: (k === "air" ? "Hava saldırısı" : k === "mis" ? "Füze" : k === "nuk" ? "Atom bombası" : Math.ceil(p.length / (sheet.host ? 1 : E.spd(m, sheet.u))) + " tur uzakta") + (sheet.host ? ", " + C[d].n : ""), b: '<div class="sls '.concat(L.length > 2 ? "two" : "", '">').concat(L.map((i) => sld(i, sheet.u[i], f[i], "data-a")).join("")).concat(k === "mis" && E.atWar(d, m) ? '<div class="tg"><button class="btn sm '.concat(sheet.b < 0 ? "on" : "", '" data-a="tb:-1">Ordu</button>').concat(s.B[t].map((v, i) => v && seen(t) ? '<button class="btn sm '.concat(sheet.b === i ? "on" : "", '" data-a="tb:').concat(i, '">').concat(["Fabrika", "Kuyu", "Tank fab.", "Lab"][i], "</button>") : "").join(""), "</div>") : "", '</div><div id="rsl"></div>') });
    P.firstElementChild.classList.add("big");
    res2();
  }, res2 = function() {
    const s = S(), k = sheet.k, f = E.avail(sel), m = me(), t = sheet.t, d = s.own[t], u = sheet.u, war = E.atWar(d, m), dr = { k: k === "move" ? "mv" : k, at: sel, to: t, u: u.slice(), b: sheet.b, first: 1, dec: d };
    for (let i = 0; i < NU; i++) {
      const e = FI(i);
      if (e) {
        e.value = u[i];
        $("so" + i).textContent = u[i];
        fillS2(i);
      }
    }
    let h = "", go = "Emir ver", red = 0, ok = E.sum(u) > 0;
    if (k === "move") {
      const p = E.path(m, sel, t), n = p.length, x = p[0], xo = s.own[x], hot2 = !E.passes(xo, m);
      if (n > 1) h += '<p class="note">Yol: '.concat(p.slice(0, 4).map((z) => R[z].n).join(", ")).concat(n > 4 ? "..." : "", "</p>");
      if (!E.gsum(f.map((v, i) => v - u[i])) && E.gsum(u)) {
        const T = E.threats(sel, hot2 ? xo : -1).filter((z) => z.r !== x);
        if (T.length) h += '<p class="note warn">'.concat(R[sel].n, " boş kalıyor! ").concat(T.slice(0, 2).map((z) => R[z.r].n + (seen(z.r) ? " " + z.p + " saldırıyla" : " gücü bilinmiyor")).join(", "), " gelebilir.</p>");
      }
      if (hot2 && E.gsum(u)) {
        let U = u.slice(), ot = 0;
        for (const o of s.ord) if (o.k === "mv" && o.at !== sel && (E.path(m, o.at, o.to) || [])[0] === x) {
          o.u.forEach((v, i) => i < NG && (U[i] += v));
          ot = 1;
        }
        const b = E.forecast(m, U, x), T = E.stat(x), nw = !E.atWar(xo, m), fl = b.A - b.D < b.A * 0.2, sk = b.tD < b.A - b.D - 2;
        red = 1;
        h += !seen(x) ? '<div class="vs bad"><h3>Bölge görünmüyor</h3></div>' : '<div class="vs '.concat(b.win ? "" : "bad", '"><div class="f"><h3>').concat(b.win ? "Kazanırsın, yaklaşık " + b.t + " tur" : "Bu güçle alamazsın", "</h3></div><p>Saldırın <b>").concat(Math.round(b.A), "</b> − savunma <b>").concat(Math.round(b.D), "</b> = her tur <b>").concat(Math.round(b.tD), "</b> hasar").concat(fl ? " (en az %20 geçer)" : sk ? " (en çok canın yarısı)" : "", "</p><p>Onların canı <b>").concat(Math.round(T.h), "</b>. Sana her tur <b>").concat(Math.round(b.tA), "</b> hasar gelir</p><p>Kaybın: ").concat(lossT2(b.la), ". Onların: ").concat(lossT2(b.ld), "</p></div>");
        h += '<p class="note">'.concat(ot ? "Diğer ordularınla birlikte hesaplandı. " : "").concat(s.bt[x] ? "Süren savaşa katılır. " : "").concat(s.dry[m] ? '<span class="warn">Petrol yok, tanklar yarı güçte.</span> ' : "", "Alınca Tehdit +").concat(E.TP.reg + (nw ? E.TP.war : 0), ".").concat(nw ? ' <span class="warn">' + E.ek(xo, "e") + " savaş açılır.</span>" : "", "</p>");
        go = nw ? "Savaş aç ve saldır" : s.bt[x] ? "Takviye gönder" : "Saldır";
      } else if (sheet.host) h += '<p class="note">Hedefin savunması <b>'.concat(seen(t) ? Math.round(E.defPow(t)) : "bilinmiyor", "</b>, senin saldırın <b>").concat(Math.round(E.aPow(m, u)), "</b>. Ordu yolda da savaşır, kazanamayacağı yerde durup haber verir.").concat(war ? "" : " Varınca " + E.ek(d, "e") + " savaş açılır.", "</p>");
      else h += '<p class="note">Emir, turu bitirince uygulanır.'.concat(E.spd(m, u) === 2 ? " Bu ordu turda 2 bölge ilerler." : "", "</p>");
    } else if (k === "nuk") {
      red = 1;
      go = "Bombayı at";
      h += '<div class="vs bad"><h3>'.concat(R[t].n, " yok olur</h3><p>Bölgedeki bütün ordular ve binalar silinir").concat(s.bt[t] ? ", <b>orada savaşan birliklerin de</b>" : "", '. 12 tur boyunca gelir ve üretim olmaz.</p></div><p class="note warn">Tehdit değerin +').concat(E.TP.nuk, " artar, bütün ülkelerle ilişkin çöker.</p>");
    } else if (!seen(t)) {
      red = 1;
      h += '<div class="vs bad"><h3>Bölge görünmüyor</h3><p>Orada ne olduğunu bilmiyorsun, vuruş boşa gidebilir. Sonucu tur sonunda savaş raporunda görürsün.</p></div>';
    } else {
      const e = ok ? E.preview(dr).ev.filter((e2) => e2.k === k && e2.t === t && e2.f === sel).pop() : 0, x = e ? e.x : k === "air" ? E.airCalc(m, u[7], t) : E.misCalc(m, u[8], t), T = E.strikeT(m, t);
      red = 1;
      h += '<div class="vs '.concat(x.dm || x.hit ? "" : "bad", '">').concat(x.stop ? "<p>Uçaksavar ".concat(x.stop, " ").concat(k === "air" ? "uçağı durdurur, " + x.lost + " tanesi düşer" : "füzeyi durdurur", "</p>") : "").concat(k === "mis" && sheet.b >= 0 ? "<p>Yıkılacak: <b>" + Math.min(x.hit, s.B[t][sheet.b]) + " " + BD[sheet.b].n.toLocaleLowerCase("tr") + "</b></p>" : "<p>Doğrudan cana <b>".concat(Math.round(x.dm), "</b> hasar, savunma işe yaramaz</p><p>Hedefteki ").concat(C[T.d].n, " ordusunun canı <b>").concat(Math.round(Math.max(0, E.hPow(T.u) - T.w)), "</b></p><p>Yok edilir: <b>").concat(lossT2(x.ld), "</b></p>"), "</div>");
    }
    $("rsl").innerHTML = h + '<div class="ok"><button class="btn sm" data-a="half">Yarısı</button><button class="btn sm" data-a="all">Hepsi</button><button class="btn '.concat(red ? "red" : "main", '" data-a="order" ').concat(ok ? "" : "disabled", ">").concat(go, "</button></div>");
    need = true;
  }, doUndo2 = function() {
    const j = undo.pop();
    if (!j) return;
    const o = JSON.parse(j), s = S();
    E.load({ ...o.r, news: s.news.slice(0, o.nl), hist: s.hist.slice(0, o.hl) });
    snd.tap();
    mode = "";
    sheet = null;
    after2();
  }, after2 = function() {
    nbC = null;
    calcO();
    rebuild2();
    calcT2();
    hud2();
    panel2();
    save2();
    dirty = need = true;
  }, play2 = function(ev, good) {
    const d = calmMotion ? 250 : ev.k === "mv" ? 520 : ev.k === "nuk" ? 2400 : 1e3;
    fx.push({ ...ev, good, t0: performance.now(), d });
    need = true;
    if (sound) ev.k === "mv" ? snd.march() : ev.k === "air" ? (snd.jet(), setTimeout(snd.boom, 560)) : ev.k === "mis" ? snd.mis() : ev.k === "nuk" ? (snd.mis(), setTimeout(() => {
      snd.boom();
      snd.boom();
    }, 900)) : (snd.march(), setTimeout(snd.boom, 430));
  }, act2 = function(a, x, y) {
    const s = S();
    snd.tap();
    if (a === "close") return select2(-1);
    if (a === "back") {
      sheet = null;
      mode = "";
      half0 = 0;
      calcT2();
      panel2();
      dirty = need = true;
      return;
    }
    if (a === "pv") {
      pv = x;
      mode = "";
      half0 = 0;
      calcT2();
      panel2();
      dirty = need = true;
      return;
    }
    if (a === "prev" || a === "next") {
      const L = E.regs(me()).filter((r2) => pv !== "ord" || E.sum(E.all(r2)));
      if (!L.length) return;
      const i = L.indexOf(sel), r = L[(i + (a === "next" ? 1 : -1) + L.length) % L.length], o = pv === "ord";
      select2(r, o);
      look2(R[r].x, R[r].y, Math.max(view.s, 1.5));
      return;
    }
    if (a === "topla") return topla2(sel);
    if (a === "log") return logs2(sel);
    if (a === "unit") return unitCard2(sel, +x);
    if (a === "dip") return diplo2(+x);
    if (a === "mode" || a === "split") {
      const nm = a === "split" ? "move" : x, was = mode === nm && !!half0 === (a === "split");
      half0 = a === "split" && !was ? 1 : 0;
      mode = was ? "" : nm;
      calcT2();
      panel2();
      dirty = need = true;
      return;
    }
    if (a === "buy" || a === "bld") return city2(sel, a === "buy" ? 1 : 0);
    if (a === "cancel") {
      keep();
      const o = s.ord[+x];
      s.ord.splice(+x, 1);
      if (o) E.recall(o);
      return after2();
    }
    if (a === "stop") {
      keep();
      const L = s.ord.filter((o) => o.at === sel);
      s.ord = s.ord.filter((o) => o.at !== sel);
      L.forEach(E.recall);
      return after2();
    }
    if (a === "ret") {
      keep();
      E.retreat(sel, me());
      snd.march();
      after2();
      return toast2("Ordun geri çekiliyor");
    }
    if (!sheet) return;
    const f = E.avail(sel);
    if (a === "up" || a === "dn") {
      sheet.u[x] = Math.max(0, Math.min(f[x], sheet.u[x] + (a === "up" ? 1 : -1)));
      return res2();
    }
    if (a === "all" || a === "half") {
      sheet.u = sheet.u.map((_, i) => !okU(i) ? 0 : sheet.k === "nuk" ? 1 : a === "all" ? f[i] : Math.ceil(f[i] / 2));
      return res2();
    }
    if (a === "tb") {
      sheet.b = +x;
      return drawSheet2();
    }
    const t = sheet.t, k = sheet;
    if (a === "order") {
      const d0 = s.own[t];
      if (k.k === "move" && d0 !== me() && !E.passes(d0, me()) && !E.atWar(d0, me()) && !k.okd) {
        askWar(d0).then((v) => {
          if (v) {
            k.okd = 1;
            act2("order");
          }
        });
        return;
      }
      if (k.k === "nuk" && !k.okd) {
        modal2(mh("Atom bombası") + "<p>".concat(R[t].n, " tamamen yok olacak. Tehdit değerin +").concat(E.TP.nuk, ' artacak ve bütün dünya sana düşman kesilebilir. Emin misin?</p><div class="fx"><button class="btn red" data-m="y">Bombayı at</button><button class="btn" data-m="x">Vazgeç</button></div>')).then((v) => {
          if (v === "y") {
            k.okd = 1;
            act2("order");
          }
        });
        return;
      }
      keep();
      s.ord.push({ k: k.k === "move" ? "mv" : k.k, at: sel, to: t, u: k.u.slice(), b: k.b, first: 1, dec: s.own[t] });
      snd.march();
      sheet = null;
      mode = "";
      half0 = 0;
      after2();
      toast2("Emir verildi, turu bitirince uygulanır");
    }
  }, legend2 = function() {
    const e = $("leg");
    e.hidden = !layer;
    if (!layer) return;
    const c = pov(), nm = (L) => L.length ? L.map((x) => C[x].n).join(", ") : "yok", ac2 = [...Array(K).keys()].filter((x) => x !== c && E.alive(x) && !E.ally(x, c) && acc2(x, c));
    e.innerHTML = '<div class="lh">'.concat(flag(c, "s"), "<b>").concat(C[c].n, "</b>").concat(c !== me() ? '<button data-l="d">Diplomasi</button><button data-l="me">Bana dön</button>' : "", '</div><p><i style="background:#1f5fd6"></i>Müttefik: ').concat(nm(E.allies(c)), '</p><p><i style="background:#8f1c14"></i>Savaşta: ').concat(nm(E.foes(c)), '</p><p><i style="background:#8878a3"></i>Geçiş izni: ').concat(nm(ac2), '</p><p><i class="g"></i>Kötü ilişkiden iyi ilişkiye</p>');
  }, cephe2 = function() {
    const e = $("cep");
    e.hidden = !front || busy || screen !== "game";
    $("bFront").classList.toggle("ac", !!front);
    if (e.hidden) return;
    const n = [0, 0, 0];
    for (const q of frM.values()) n[q.lv]++;
    const w = [...frM].filter(([, q]) => q.lv < 2).length;
    e.innerHTML = '<div class="lh"><b>Sınırların</b><button class="x" data-c="x" aria-label="Kapat">×</button></div><p>'.concat([["Tehlikede", 0], ["Zayıf", 1], ["Güvenli", 2]].map(([t, i]) => '<span><i style="background:'.concat(FRC[i], '"></i>').concat(t, " <b>").concat(n[i], "</b></span>")).join(""), '</p><div class="cb"><button class="btn sm main" data-c="g" ').concat(w ? "" : "disabled", '>Sınırı güçlendir</button><button class="btn sm" data-c="n" ').concat(w ? "" : "disabled", ">Zayıf yeri göster</button></div>");
  }, topla2 = function(r) {
    const A = [["Yakındakiler", "2 bölge uzağa kadar", 2], ["Çevredekiler", "5 bölge uzağa kadar", 5], ["Bütün boştaki ordular", "Ülkenin her yerinden", 99]].map((z) => [...z, E.gather(r, z[2])]);
    return modal2(mh(R[r].n + " bölgesine topla") + '<p class="note">Emir bekleyen, sınır tutmayan orduların hepsi buraya yürür. Düşman sınırındaki ordular, uçak ve füzeler yerinde kalır.</p>'.concat(A.map(([t, x, n, L], i) => {
      const u = L.reduce((a, z) => a.map((v, k) => v + z[1][k]), Z()), mx = L.reduce((a, z) => Math.max(a, z[2]), 0);
      return '<div class="row"><div><b>'.concat(t, "</b>").concat(L.length ? L.length + " ordu: " + lossT2(u) + ". En uzağı " + mx + " turda varır" : x + " boş ordu yok", '</div><button class="btn sm main" data-m="t:').concat(i, '" ').concat(L.length ? "" : "disabled", ">Topla</button></div>");
    }).join("")), "", (a, b) => {
      if (a === "x") return a;
      if (a === "t") {
        const L = A[+b][3];
        pushOrd(L.map(([at, u]) => ({ k: "mv", at, to: r, u, b: -1, first: 1, dec: me() })));
        setTimeout(() => toast2(L.length + " ordu " + E.ek(R[r].n, "e") + " yola çıktı"));
        return "x";
      }
    });
  }, rapor2 = function() {
    const s = S(), e = $("rapor"), L = busy ? [] : s.rp || [];
    e.hidden = !L.length || rpHide === s.turn;
    if (e.hidden) return;
    e.innerHTML = '<div class="rh"><h3>Savaş raporu</h3><button class="lgb" data-r="log">Kayıt</button><button data-r="x" aria-label="Kapat">×</button></div>'.concat(L.slice(0, 6).map((z) => '<button class="ri '.concat(z.g ? "iy" : "ko", '" data-r="').concat(z.t, '"><b>').concat(z.h, "</b>").concat(z.x, "</button>")).join("")).concat(L.length > 6 ? "<p>ve ".concat(L.length - 6, " olay daha</p>") : "");
  }, hud2 = function() {
    const s = S(), m = s.me, b = E.budget(m);
    $("mon").textContent = fmt(s.mon[m]);
    $("monD").textContent = sg(b.net);
    $("monD").className = cl(b.net);
    $("oil").textContent = fmt(s.oil[m]);
    $("oilD").textContent = sg(b.onet);
    $("oilD").className = cl(b.onet);
    $("stl").textContent = fmt(s.st[m]);
    $("stlD").textContent = sg(b.st);
    $("stlD").className = "pos";
    $("mpw").textContent = fmt(s.mp[m]);
    $("mpwD").textContent = sg(b.mp);
    $("mpwD").className = "pos";
    $("turn").textContent = "Tur " + s.turn;
    $("date").textContent = E.date(s.turn);
    const n = E.owned(m), oc = E.regs(m).filter(E.occ).length;
    $("goal").innerHTML = n + (oc ? '<i class="oc">+'.concat(oc, "</i>") : "") + " / " + E.goal(m);
    $("tf").outerHTML = flag(m).replace("<i ", '<i id="tf" ');
    $("tn").textContent = C[m].n;
    const rk = E.ranking().findIndex((z) => z.c === m) + 1;
    $("tr").textContent = E.TIER[s.tr0[m]] + (innerWidth > 1060 ? ", " + rk + "." : "");
    $("supv").innerHTML = '<span class="'.concat(s.sup[m] < 40 ? "neg" : "", '">%').concat(Math.round(s.sup[m]), "</span>");
    $("infv").innerHTML = 'Enfl. <span class="'.concat(s.inf[m] >= 15 ? "neg" : "", '">%').concat(Math.round(s.inf[m]), "</span>");
    legend2();
    cephe2();
    rapor2();
    const t = s.thr[m];
    $("mark").style.left = Math.min(100, t / 220 * 100) + "%";
    $("thrT").innerHTML = t + '<small class="tw">, ' + (t >= 140 ? "cephe kuruluyor" : t >= 100 ? "toplanıyorlar" : t >= 60 ? "endişeliler" : "sakin") + "</small>";
    $("undo").disabled = busy || !undo.length;
    $("end").textContent = busy ? "Bekle..." : s.ord.length ? "Turu bitir (" + s.ord.length + ")" : "Turu bitir";
    const bdg = (i, k, v, rd) => {
      $(i).innerHTML = V(k) + (v ? '<s class="'.concat(rd ? "rd" : "", '">').concat(v, "</s>") : "");
    };
    bdg("bNews", "ga", unread());
    bdg("bDip", "dip", E.foes(m).length, 1);
    bdg("bTrade", "ti", 0);
    bdg("bFirm", "fb", s.bp[1] ? 0 : E.firmsOf(m).filter((f) => f.cd <= s.turn && s.mon[m] >= E.rdCost(f)).length);
    bdg("bArmy", "or", avl.filter((u, r) => s.own[r] === m && E.gsum(u.length > 1 ? u : Z()) > 0).length);
    bdg("bProv", "li", 0);
    bdg("bTech", "tech", !s.res[m] && Object.keys(TC).some((z) => E.techState(m, z) === "open" && E.TCOST[z[1] - 1] <= s.mon[m]) ? "!" : 0);
    $("bLay").classList.toggle("on", !!layer);
  }, modal2 = function(h, cls, fn) {
    return new Promise((res3) => {
      box.className = cls || "";
      box.innerHTML = h;
      box.scrollTop = 0;
      $("modal").hidden = false;
      onBox = (a, b, e) => {
        const v = fn ? fn(a, b, e) : a;
        if (v !== void 0) {
          $("modal").hidden = true;
          onBox = null;
          res3(v);
        }
      };
    });
  }, logT2 = function(z, full) {
    const c = C[z.c].n, d = z.d !== void 0 && z.d >= 0 ? C[z.d].n : "", f = z.f !== void 0 ? R[z.f].n : "", t = z.t !== void 0 ? R[z.t].n : "", SO = { 1: t + " alındı", 2: t + " alındı", 0: "Savaş sürüyor", "-1": "Saldırı kırıldı" };
    if (!full && z.c !== me() && z.d !== me() && !knows(z.c) && ["atk", "air", "mis"].includes(z.k)) return z.k === "atk" ? "".concat(c, ", ").concat(t, " (").concat(d, ") bölgesinde savaşıyor. ").concat(SO[z.w]) : "".concat(c, ", ").concat(d, " hedeflerini havadan vurdu");
    if (z.k === "atk") return "".concat(c, ", ").concat(f, " → ").concat(t, " (").concat(d, "), savaşın ").concat(z.a, ". turu. Orduda ").concat(uS(z.u), ". Saldırı ").concat(z.A, ", savunma ").concat(z.D, ": verilen hasar ").concat(z.h1, ", alınan ").concat(z.h2, ". ").concat(SO[z.w], ". Kayıp: ").concat(uS(z.la) || "yok", " / ").concat(uS(z.ld) || "yok");
    if (z.k === "air" || z.k === "mis") return "".concat(c, ", ").concat(f, " → ").concat(t, " (").concat(d, ") ").concat(z.q, " ").concat(z.k === "air" ? "uçak" : "füze", ". ").concat(z.b ? "Yıkılan " + z.b + " bina" : "Hasar " + z.h1 + ", yok edilen: " + (uS(z.ld) || "yok")).concat(z.p ? ", durdurulan " + z.p : "").concat(z.l ? ", düşen " + z.l : "");
    if (z.k === "nuk") return "".concat(c, ", ").concat(E.ek(t, "e"), " (").concat(d, ") atom bombası attı. Yok edilen: ").concat(uS(z.ld) || "yok").concat(z.b ? ", " + z.b + " bina" : "");
    if (z.k === "go") return "".concat(c, ", ").concat(f, " → ").concat(t, " (").concat(d, ") saldırıya geçti: ").concat(uS(z.u));
    if (z.k === "mv") return "".concat(c, ", ").concat(f, " → ").concat(t, " yürüdü: ").concat(uS(z.u));
    if (z.k === "buy") return "".concat(c, ", ").concat(t, ": ").concat(z.q, " ").concat(UN[z.i].n.toLocaleLowerCase("tr"), " üretti");
    if (z.k === "svs") return "".concat(c, ", ").concat(E.ek(z.d, "e"), " savaş açtı").concat(z.w === "ally" ? " (müttefikine destek)" : z.w === "coal" ? " (cephe)" : z.w === "call" ? " (çağrıyla)" : "");
    if (z.k === "brs") return "".concat(c, " ile ").concat(d, " barış yaptı");
    if (z.k === "dvr") return "".concat(t, ", barışla ").concat(E.ek(z.d, "den"), " ").concat(E.ek(z.c, "e"), " geçti");
    if (z.k === "ypt") return z.w ? "".concat(c, ", ").concat(E.ek(z.d, "e"), " yaptırım uyguladı") : "".concat(c, ", ").concat(E.ek(z.d, "e"), " yaptırımı kaldırdı");
    return z.k;
  }, logs2 = function(reg) {
    let md = reg >= 0 ? "r" : "b", msg = "";
    const m = me(), gor = (z) => z.c === m || z.d === m || ["svs", "brs", "dvr", "atk", "air", "mis", "nuk"].includes(z.k) || z.t !== void 0 && seen(z.t) || z.f !== void 0 && seen(z.f), pickL = () => S().log.filter((z) => gor(z) && (md === "r" ? z.t === reg || z.f === reg || (z.m || []).includes(reg) : md === "b" ? z.c === m || z.d === m : true));
    const txt = () => {
      const s = S(), b = E.budget(m);
      return "MİSAK 1936 kayıt, sürüm 17\n".concat(C[m].n, ", tur ").concat(s.turn, ", zorluk ").concat(DN[s.diff], ", para ").concat(s.mon[m], " (").concat(b.net, "), petrol ").concat(s.oil[m], ", tehdit ").concat(s.thr[m], ", savaş: ").concat(E.foes(m).map((x) => C[x].n).join(", ") || "yok", ", müttefik: ").concat(E.allies(m).map((x) => C[x].n).join(", ") || "yok", "\nSavaşlar: ").concat(Object.keys(s.bt).filter((r) => s.own[r] === m || s.bt[r].P.some((p) => p.c === m)).map((r) => R[r].n + " " + s.bt[r].P.map((p) => C[p.c].n + " " + p.u.join("/")).join(" + ") + " karşı " + E.all(+r).join("/")).join("; ") || "yok", "\nBölgelerim: ").concat(E.regs(m).map((r) => R[r].n + (E.sum(E.all(r)) ? " [" + E.all(r).join("/") + "]" : "")).join(", "), "\nEmirler: ").concat(s.ord.map((o) => R[o.at].n + "→" + R[o.to].n + " " + o.k + " " + o.u.join("/")).join("; ") || "yok", "\n\n") + S().log.slice(-250).map((z) => "T" + z.n + " " + logT2(z, 1)).join("\n");
    };
    const body = () => {
      const L = pickL().slice(-160).reverse();
      let lt = -1;
      return mh(md === "r" ? R[reg].n + " kaydı" : "Kayıt defteri") + '<div class="tabs2">'.concat(reg >= 0 ? '<button data-m="f:r" class="'.concat(md === "r" ? "on" : "", '">').concat(R[reg].n, "</button>") : "", '<button data-m="f:b" class="').concat(md === "b" ? "on" : "", '">Beni ilgilendiren</button><button data-m="f:h" class="').concat(md === "h" ? "on" : "", '">Hepsi</button><button data-m="cp">').concat(msg || "Kopyala", '</button></div><p class="note">Bir tuhaflık görürsen Kopyala\'ya basıp bana yapıştır, ne olduğunu buradan bulurum. Kopyada göremediğin hareketler de yazar.</p><div class="lgs">').concat(L.map((z) => {
        const hd3 = z.n !== lt ? "<h4>Tur ".concat(z.n, ", ").concat(E.date(z.n), "</h4>") : "";
        lt = z.n;
        const k = z.c === m ? z.k === "atk" && z.w < 0 ? "ko" : "iy" : z.d === m && z.k !== "brs" ? "ko" : "";
        return hd3 + '<p class="'.concat(k, '">').concat(logT2(z), "</p>");
      }).join("") || "<p>Henüz kayıt yok. Turlar geçtikçe burası dolacak.</p>", '</div><textarea id="cpt" readonly hidden></textarea>');
    };
    return modal2(body(), "wide", (a, b) => {
      if (a === "x") return a;
      if (a === "f") {
        md = b;
        msg = "";
        box.innerHTML = body();
      }
      if (a === "cp") {
        const t = txt(), bad = () => {
          const e = $("cpt");
          if (e) {
            e.hidden = false;
            e.value = t;
            e.focus();
            e.select();
          }
        }, ok = () => {
          msg = "Kopyalandı";
          box.innerHTML = body();
        };
        try {
          navigator.clipboard.writeText(t).then(ok, bad);
        } catch (e) {
          bad();
        }
      }
    });
  }, unitCard2 = function(r, i) {
    const s = S(), c = s.own[r], m = me(), n = E.all(r)[i], q = s.Q[r][i], U = UN[i], aa = E.has(c, "h2") ? 1.5 : 1, st = (t, a, b, mx) => '<div class="us"><span>'.concat(t, '</span><i><u style="width:').concat(Math.min(100, a / mx * 100), '%"></u></i><b>').concat(n1(a), '</b><b class="tot">').concat(b === "" ? "" : n1(b), "</b></div>");
    let h = "", x = "";
    const nm = U.n.toLocaleLowerCase("tr");
    if (i < NG) {
      const a = E.uA(c, i), d = E.uD(c, i);
      h = st("Saldırı", a, a * n, 22) + st("Savunma", d, d * n, 15) + st("Can", U.h, U.h * n, 75) + st("Hız, bölge", U.sp === 2 || i > 2 && E.has(c, "k5") ? 2 : 1, "", 2);
      x = n ? "Bu ".concat(n, " ").concat(nm, " her tur <b>").concat(n1(a * n), "</b> saldırı yapar. Karşının savunması bundan düşülür, kalanı canından gider. Üzerlerine gelen saldırının <b>").concat(n1(d * n), "</b> kadarını savunma durdurur, fazlası <b>").concat(U.h * n, "</b> candan düşer.") : "";
    }
    if (i === 7 || i === 8) {
      const d = E.HIT[i] * (i === 7 && s.dry[c] ? 0.5 : 1), T = d * n;
      h = st("Vuruş", d, T, 40) + st("Menzil", i === 7 ? 3 : 4, "", 8);
      x = n ? "Hepsi birden doğrudan cana <b>".concat(n1(T), "</b> hasar verir, savunma bunu durduramaz. Uçaksavar yoksa en fazla <b>").concat(Math.floor(T / UN[0].h), " piyade</b>, <b>").concat(Math.floor(T / UN[3].h), " hafif tank</b> ya da <b>").concat(Math.floor(T / UN[5].h), " ağır tank</b> yok eder.").concat(i === 8 ? " İstersen her füze bir bina yıkar." : " Bölgeyi alamaz, üssüne döner. Kendi bölgendeki savaşta da saldıranları vurabilir.") : "";
    }
    if (i === 6) {
      h = st("Durdurduğu uçak", 0.8 * aa, Math.floor(n * aa * 0.8), 2) + st("Durdurduğu füze", 0.5 * aa, Math.floor(n * aa * 0.5), 2);
      x = n ? "Gelen saldırıda <b>".concat(Math.floor(n * aa * 0.8), " uçağı</b> durdurur ve <b>").concat(Math.round(n * aa * 0.5), " tanesini</b> düşürür. Karada savaşmaz.") : "";
    }
    if (i === 9) {
      h = st("Menzil", 8, "", 8);
      x = "Tek bomba bir bölgedeki bütün orduyu ve binaları siler. Atanın Tehdit değeri +".concat(E.TP.nuk, " artar.");
    }
    let tg = "";
    if (c === m && (i === 7 || i === 8) && n) {
      const G = E.inRange(r, i === 7 ? 3 : 4);
      G.set(r, 0);
      const L = [...G.keys()].filter((y) => E.hittable(m, y)).map((y) => [y, seen(y) ? i === 7 ? E.airCalc(m, n, y) : E.misCalc(m, n, y) : { ld: [0], gz: 1 }]).sort((a, b) => E.sum(b[1].ld) - E.sum(a[1].ld)).slice(0, 5);
      tg = "<h4>Menzildeki hedefler</h4>" + (L.map(([y, z]) => '<div class="row"><div><b>'.concat(R[y].n, "</b>").concat(C[s.own[y]].n, '</div><span class="st">').concat(z.gz ? "Görünmüyor" : E.sum(z.ld) ? "Yok eder: " + lossT2(z.ld) : z.dm ? "Hasar " + Math.round(z.dm) : "Uçaksavar durdurur", "</span></div>")).join("") || '<p class="note">Menzilde savaşta olduğun bir hedef yok.</p>');
    }
    return modal2(mh(U.n + (n ? ", " + n + " tane" : "")) + '<div class="uk">'.concat(spr(i), '<div><div class="us hd2"><span></span><i></i><b>Tanesi</b><b class="tot">Hepsi</b></div>').concat(h, '</div></div><p style="margin-top:10px">').concat(x || U.x + ".", "</p>").concat(q ? '<p class="note">'.concat(q, " tane daha üretiliyor, sonraki tur hazır.</p>") : "", '<p class="note">').concat(U.x, ". Fiyat ").concat(U.cost, " para. Tur başı masraf tanesi ").concat(U.up, " para").concat(U.oil ? " ve " + U.oil + " petrol" : "").concat(n > 1 ? ", hepsi " + U.up * n + " para" + (U.oil ? " ve " + U.oil * n + " petrol" : "") : "", ".</p>").concat(tg));
  }, city2 = function(r, tab) {
    const s = S(), m = me(), q = Z();
    const body = () => {
      const Q = s.Q[r], b = E.budget(m);
      return '<div class="wh"><h2>'.concat(R[r].n, "</h2><p>").concat(E.sum(Q) ? "Şu an üretilen: " + lossT2(Q) + ", sonraki tur hazır" : "Üretim yok", "</p><p><b>").concat(fmt(s.mon[m]), "</b> para, <b>").concat(fmt(s.mp[m]), "</b> insan, <b>").concat(fmt(s.st[m]), "</b> çelik. Bu tur üretim hakkı <b>").concat(E.prodLeft(r), " / ").concat(E.prodCap(r), "</b>").concat(s.B[r][2] ? "" : ", tank fabrikası kurarsan 6 olur", "</p>").concat(spr(tab ? 12 : 10), '<button class="cl" data-m="x" aria-label="Kapat">×</button><div class="tbz"><button data-m="tab:0" class="').concat(tab ? "" : "on", '">Binalar</button><button data-m="tab:1" class="').concat(tab ? "on" : "", '">Birlikler</button></div></div><div class="rws">').concat(tab ? UN.map((n, i) => {
        const w0 = E.canBuy(r, i, 1), az = /yetmiyor/.test(w0) ? w0 : "", wh = az || /en çok/.test(w0) ? "" : w0, kl = !E.unlocked(m, i), mx = wh ? 0 : Math.min(E.prodLeft(r), Math.floor(s.mon[m] / E.uc(m, i)), Math.floor(s.mp[m] / n.mp), Math.floor(s.st[m] / n.st));
        q[i] = Math.min(q[i], mx);
        return kl ? '<div class="rw kl">'.concat(spr(i), "<div><h3>").concat(n.n, " ").concat(pw(i, m, 1), "</h3><p>").concat(n.x, '</p></div><div class="kt">').concat(V("kl"), "<span>").concat(wh, "</span></div></div>") : '<div class="rw">'.concat(spr(i), "<div><h3>").concat(n.n, " ").concat(pw(i, m, 1), "</h3><p>").concat(wh || az ? '<span class="warn">'.concat(wh || az, "</span>") : n.x, '</p></div><div class="pr"><i class="ic cash"></i><b>').concat(E.uc(m, i), "</b><small>").concat(n.mp, " insan, ").concat(n.st, " çelik<br>her tur −").concat(n.up).concat(n.oil ? ", " + n.oil + " petrol" : "", "</small></div>").concat(sld(i, q[i], mx, "data-m"), '<div class="gt"><button class="btn main" id="go').concat(i, '" data-m="mk:').concat(i, '" ').concat(q[i] ? "" : "disabled", '>Üret</button><small id="tl').concat(i, '"></small></div></div>');
      }).join("") : BD.map((n, i) => {
        const w = E.canBuild(r, i);
        return '<div class="rw b">'.concat(spr(10 + i), "<div><h3>").concat(n.n).concat(n.max > 1 ? " " + s.B[r][i] + "/" + n.max : "", "</h3><p>").concat(n.x).concat(i === 0 ? ". Her yeni fabrika daha pahalı olur" : "", '</p></div><div class="pr"><i class="ic cash"></i><b>').concat(fmt(E.bCost(m, i)), '</b></div><button class="btn main" data-m="bd:').concat(i, '" ').concat(w ? "disabled" : "", ">").concat(w === "Para yetmiyor" ? "Para yok" : w === "En üst seviyede" ? "Tamam" : w || "Kur", "</button></div>");
      }).join(""), "</div>");
    };
    const up2 = (i) => {
      const e = FI(i);
      if (!e) return;
      e.value = q[i];
      $("so" + i).textContent = q[i];
      fillS2(i);
      const g = $("go" + i);
      if (g) g.disabled = !q[i];
      tl(i);
    }, tl = (i) => {
      const e = $("tl" + i);
      if (e) e.innerHTML = q[i] ? "Toplam <b>".concat(fmt(q[i] * E.uc(m, i)), "</b> para<br>Net ").concat(sg(E.budget(m).net), ' → <b class="').concat(cl(E.budget(m).net - q[i] * UN[i].up), '">').concat(sg(E.budget(m).net - q[i] * UN[i].up * (E.has(m, "k4") ? 0.8 : 1)), "</b>") : "";
    };
    const re = () => {
      const y = box.scrollTop;
      box.innerHTML = body();
      box.scrollTop = y;
      for (let i = 0; i < NU; i++) fillS2(i);
    };
    const pr = modal2(body(), "wide city", (a, b, e) => {
      if (a === "x") return a;
      if (a === "in") {
        q[b] = +e.value;
        up2(b);
        return;
      }
      if (a === "up" || a === "dn") {
        q[b] = Math.max(0, Math.min(+FI(b).max, q[b] + (a === "up" ? 1 : -1)));
        up2(b);
        return;
      }
      if (a === "tab") tab = +b;
      if (a === "mk" && q[b]) {
        keep();
        E.buy(r, +b, q[b]);
        q[b] = 0;
        snd.coin();
        after2();
      }
      if (a === "bd") {
        keep();
        E.build(r, +b);
        snd.build();
        after2();
      }
      re();
    });
    for (let i = 0; i < NU; i++) fillS2(i);
    return pr;
  }, eco2 = function(t) {
    const m = me();
    const row = (n, v, x, mx) => '<div class="er '.concat(v < 0 ? "e" : "a", '"><span>').concat(n).concat(x ? "<small>".concat(x, "</small>") : "", '</span><i><u style="width:').concat(Math.min(100, Math.abs(v) / mx * 100), '%"></u></i><b class="').concat(v < 0 ? "neg" : "pos", '">').concat(v > 0 ? "+" : "").concat(n1(Math.abs(v) < 10 ? v : Math.round(v)), "</b></div>");
    const tab = (A, D, tot, un, note) => {
      const mx = Math.max(1, ...A.concat(D).map((z) => Math.abs(z[1])));
      const f = (L) => L.filter((z) => Math.abs(z[1]) >= 0.05).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map((z) => row(z[0], z[1], z[2], mx)).join("");
      return '<div class="eg"><div><h4>Artıranlar</h4>'.concat(f(A) || '<p class="note">Yok</p>', "</div><div><h4>Azaltanlar</h4>").concat(f(D) || '<p class="note">Şu an bir şey azaltmıyor</p>', '</div></div><div class="et ').concat(tot < 0 ? "e" : "", '"><span>Her tur ').concat(un, "</span><b>").concat(tot > 0 ? "+" : "").concat(n1(Math.abs(tot) < 10 ? tot : Math.round(tot)), "</b></div>").concat(note || "");
    };
    const body = () => {
      const s = S(), b = E.budget(m), p = b.P, T = E.TAX, ut = UN.map((n, i) => [n.n + " × " + p.cnt[i], -p.U[i], "tanesi " + n.up]), sg2 = (v) => [v > 0 ? [v] : [], v < 0 ? [v] : []];
      let h = "";
      if (t === "p") {
        const A = [["Bölgelerin", p.base], ["Nüfus artışı", p.nuf, "nüfusun %" + Math.round((s.nf[m] - 1) * 100) + " büyüdü"], ["İşgal altındaki yerler", p.ocI, "barışta iki katına çıkar"], ["Şirketlerin ihracatı", p.fx, "yurt dışına satış"], ["Şirketlerin iç satışı", p.fh], ["İhracat fazlası", p.surp, "ihracatın ithalatı geçiyor"], ["Siparişler", p.ctp], ["Genel ticaret", p.trd, p.TR.filter((z) => z.v).length + " ülkeyle, ayrıntısı Dış ticaret sekmesinde"], ["Koruduğun ülkeler", p.ham], ["Fabrikalar", p.fab], ["Serbest ticaret", p.tr]], D = [...ut, ["Cephedeki ordular", -p.bt, "savaşan birlik iki kat masraf yapar"], ["İşgal yönetimi", -p.adm, p.oc + " bölge"], ["Boşta duran para", -p.inf, "enflasyon eritiyor"], ["İthalat faturası", -p.bill, "yabancı markalara giden para"], ["Marka anlaşmaları", -p.ctn], ["Koruma bedeli", -p.kor, "gelirinin %10 kadarı"]];
        (p.tx >= 0 ? A : D).push(["Vergi: " + T[s.tax[m]][0].toLocaleLowerCase("tr"), p.tx]);
        (p.sp >= 0 ? A : D).push(["Halk desteği %" + Math.round(s.sup[m]), p.sp]);
        if (p.lg) A.push(["Lojistik ağı", p.lg]);
        h = tab(A, D, b.net, "kasana kalan para", '<p class="note">'.concat(b.net < 0 ? '<span class="warn">Bu gidişle kasan '.concat(Math.max(1, Math.floor(s.mon[m] / -b.net)), " turda biter. Para bitince askerler dağılır.</span>") : "Gelirinin %" + Math.round(b.up / Math.max(1, b.inc) * 100) + " kadarı orduya gidiyor. " + (p.inf ? '<span class="warn">Kasandaki ' + fmt(b.inc * 5) + " üstü para her tur %10 eriyor, yatırım yap.</span>" : "Kasanda " + fmt(b.inc * 5) + " üstü biriken para erimeye başlar."), "</p>")) + (E.sum(s.bp) ? '<div class="row"><div><b>Otomatik bütçe açık</b>Bu paranın %'.concat(E.sum(s.bp), ' kadarı kendiliğinden yatırıma gidiyor</div><button class="btn sm" data-m="t:b">Ayarla</button></div>') : '<div class="row oto"><div><b>Otomatik bütçe kapalı</b>Yüzdeleri seç, her tur kendisi yatırım yapsın</div><button class="btn sm main" data-m="t:b">Kur</button></div>') + '<h4>Vergi</h4><div class="seg">'.concat(T.map((z, i) => '<button data-m="v:'.concat(i, '" class="').concat(s.tax[m] === i ? "on" : "", '">').concat(z[0], "<small>").concat(i === 1 ? "dengeli" : (z[1] > 1 ? "+" : "−") + "%" + Math.round(Math.abs(z[1] - 1) * 100) + " gelir, destek " + (z[2] > 0 ? "+" : "") + n1(z[2]), "</small></button>")).join(""), '</div><div class="row"><div><b>Para bas</b>').concat(s.pm[m] > s.turn ? s.pm[m] - s.turn + " tur sonra tekrar basabilirsin" : "Hemen " + fmt(Math.round(s.lastInc[m] * 0.2) * 10) + " para gelir, ama enflasyon +12, halk desteği −2", '</div><button class="btn sm" data-m="pm" ').concat(s.pm[m] > s.turn ? "disabled" : "", ">Bas</button></div>");
      }
      if (t === "d") {
        const L = p.TR.slice().sort((a, b2) => b2.w - a.w), mx = Math.max(1, ...L.map((z) => z.w)), lost = E.sum(L.filter((z) => !z.v).map((z) => z.w)), top = L[0], X = { yok: "ülke yok oldu", savas: "savaş, ticaret durdu", bize: "sana yaptırım uyguluyor", biz: "sen yaptırım uyguluyorsun" };
        h = '<div class="et '.concat(lost ? "e" : "", '"><span>Dış ticaretten her tur</span><b>+').concat(Math.round(p.trd), '</b></div><p class="note">Gelirinin <b>%').concat(Math.round(p.trd / Math.max(1, b.inc) * 100), "</b> kadarı bu ülkelere bağlı.").concat(lost >= 0.5 ? ' <span class="warn">Kesilen ticaret yüzünden her tur '.concat(Math.round(lost), " para kaybediyorsun.</span>") : "", " Savaş ya da yaptırım o ülkeyle ticareti sıfırlar, ticaret anlaşması %50 artırır.</p>").concat(L.map((z) => '<div class="row">'.concat(flag(z.b, "s"), "<div><b>").concat(C[z.b].n, "</b>").concat(z.st ? '<span class="warn">'.concat(X[z.st], "</span>") : E.TIER[s.tr0[z.b]] + ", ilişki " + E.rel(z.b, m) + (E.deal(z.b, m) ? ", anlaşmalı" : ""), '<i class="tb"><u style="width:').concat(z.w / mx * 100, "%;background:").concat(z.st ? "#b5402c" : "#64862b", '"></u></i></div><b class="').concat(z.st ? "neg" : "pos", '">').concat(z.st ? "−" + Math.round(z.w) : "+" + Math.round(z.v), '</b><button class="btn sm" data-m="go:').concat(z.b, '" ').concat(E.alive(z.b) ? "" : "disabled", ">Görüş</button></div>")).join(""));
      }
      if (t === "b") {
        const tot = E.sum(s.bp), net = Math.max(0, b.net), PR = [["Kapalı", [0, 0, 0, 0, 0]], ["Dengeli", [20, 20, 20, 10, 10]], ["Kalkınma", [30, 30, 20, 20, 0]], ["Savaş", [10, 10, 10, 10, 50]]];
        h = '<div class="seg">'.concat(PR.map((z, i) => '<button data-m="bh:'.concat(i, '" class="').concat(z[1].join() === s.bp.join() ? "on" : "", '">').concat(z[0], "<small>").concat(["her şeyi ben yaparım", "hepsinden biraz", "ekonomi ve nüfus", "ağırlık orduda"][i], "</small></button>")).join(""), "</div>").concat(E.BUT.map((z, k) => {
          const v = s.bp[k], q = v && k !== 3 ? E.butNext(k) : null;
          return '<div class="bq"><div><b>'.concat(z[0], "</b><small>").concat(v && k !== 3 ? q ? "Sırada: ".concat(q.n, ", ").concat(fmt(Math.min(s.bk[k], q.c)), " / ").concat(fmt(q.c)) : "Şu an iş yok, para kasana döner" : z[1], '</small></div><button class="pm" data-m="bm:').concat(k, '" aria-label="').concat(z[0], ' azalt" ').concat(v ? "" : "disabled", '>−</button><i class="tb"><u style="width:').concat(v, '%"></u></i><button class="pm" data-m="ba:').concat(k, '" aria-label="').concat(z[0], ' artır" ').concat(tot < 100 ? "" : "disabled", '>+</button><b class="bv">%').concat(v, "<small>").concat(fmt(Math.round(net * v / 100)), " / tur</small></b></div>");
        }).join(""), '<div class="et"><span>Kasana kalan, %').concat(100 - tot, "</span><b>+").concat(fmt(Math.round(net * (100 - tot) / 100)), '</b></div><label class="chk"><input type="checkbox" data-i="bx" ').concat(s.bx ? "checked" : "", ">Kasada biriken fazla parayı da yavaş yavaş yatır</label>").concat(E.sum(s.bk) > 0 ? '<div class="row"><div><b>Fonlarda '.concat(fmt(E.sum(s.bk)), ' para bekliyor</b>Acil durumda hepsini kasana çekebilirsin</div><button class="btn sm" data-m="fc">Kasaya çek</button></div>') : "").concat(s.bl.length ? '<h4>Geçen tur yapılanlar</h4><p class="note">'.concat(s.bl.join(", "), "</p>") : "");
      }
      if (t === "e") {
        const L = E.infRows(m), z = E.sum(L.map((x) => x[1])), v = s.inf[m];
        h = '<div class="hb" style="margin:4px 0 12px"><i><u style="width:'.concat(v, "%;background:").concat(v >= 30 ? "#b5402c" : v >= 12 ? "#d9a12b" : "#64862b", '"></u></i><b>%').concat(Math.round(v), '</b></div><div class="ters">') + tab(L.filter((x) => x[1] > 0), L.filter((x) => x[1] < 0), v + z < 0 ? -v : z, "enflasyondaki değişim", "") + "</div>" + '<p class="note">Enflasyon %'.concat(Math.round(v), " iken asker, bina ve Ar-Ge o kadar pahalı. Piyade ").concat(UN[0].cost, " yerine <b>").concat(Math.round(UN[0].cost * (1 + v / 100)), "</b> para").concat(E.defQ(m) ? ", savunma şirketin sayesinde <b>" + E.uc(m, 0) + "</b>" : "", ". %10 üstünde halk desteği de düşer.</p>");
      }
      if (t === "o") h = tab([["Petrol bölgelerin", p.o1], ["Petrol kuyuları", p.o2], ["Tasarruf teknolojileri", p.osv]], UN.map((n, i) => [n.n + " × " + p.cnt[i], -p.O[i], "tanesi " + n.oil]), b.onet, "depona giren petrol", '<p class="note">'.concat(b.onet < 0 ? '<span class="warn">Petrolün '.concat(Math.max(1, Math.floor(s.oil[m] / -b.onet)), " turda biter. Biterse tank ve uçaklar yarı güçte kalır.</span>") : "Petrolün yetiyor.", " Kuyu kur, petrol bölgesi al ya da ticaret yap.</p>"));
      if (t === "s") {
        const L = E.regs(m).filter((r) => E.isSt[r]).map((r) => R[r].n);
        h = tab([["Temel üretim", 4], ["Çelik havzaların", p.s1, L.join(", ") || ""], ["Fabrikalar", p.s2]], [], b.st, "depona giren çelik", '<p class="note">Depon en çok <b>'.concat(fmt(E.stCap(m)), "</b> çelik alır. Tank, uçak ve füze çelik ister: hafif tank ").concat(UN[3].st, ", orta tank ").concat(UN[4].st, ", ağır tank ").concat(UN[5].st, ". Haritada gri külçe işaretli bölgeler çelik havzasıdır.</p>"));
      }
      if (t === "i") {
        const A = [["Kendi bölgelerin", p.m1], ["Fethettiğin bölgeler", p.m2, "%40 verimle"], ["Gönüllüler", 6]], D = [];
        (p.ms >= 0 ? A : D).push(["Halk desteği %" + Math.round(s.sup[m]), p.ms]);
        h = tab(A, D, b.mp, "yetişen asker adayı", '<p class="note">En çok <b>'.concat(fmt(b.mp * 6), "</b> birikir. Piyade ").concat(UN[0].mp, ", komando ").concat(UN[2].mp, ", tank ").concat(UN[3].mp, "-").concat(UN[5].mp, " insan ister. Ölen asker geri gelmez, kayıpların insan gücünden gider.</p>"));
      }
      if (t === "h") {
        const L = E.supRows(m), z = E.sum(L.map((x) => x[1]));
        h = '<div class="hb" style="margin:4px 0 12px"><i><u style="width:'.concat(s.sup[m], "%;background:").concat(s.sup[m] < 35 ? "#b5402c" : s.sup[m] < 55 ? "#d9a12b" : "#64862b", '"></u></i><b>%').concat(Math.round(s.sup[m]), "</b></div>") + tab(L.filter((x) => x[1] > 0), L.filter((x) => x[1] < 0), z, "destekteki değişim", '<p class="note">Destek gelirini ve insan gücünü etkiler: şu an <b>%'.concat(Math.round(E.supF(m) * 100), "</b> verim. 35'in altında fethettiğin askersiz şehirler ayaklanabilir. Barışla toprak kazanmak, bir ülkeyi teslim almak, düşük vergi ve barış desteği artırır.</p>"));
      }
      return mh("Ekonomi") + '<div class="tabs2">'.concat([["p", "Para"], ["b", "Otomatik bütçe"], ["o", "Petrol"], ["s", "Çelik"], ["i", "İnsan gücü"], ["d", "Dış ticaret"], ["e", "Enflasyon"], ["h", "Halk desteği"]].map(([k, n]) => '<button data-m="t:'.concat(k, '" class="').concat(k === t ? "on" : "", '">').concat(n, "</button>")).join(""), "</div>").concat(h);
    };
    return modal2(body(), "wide", (a, b) => {
      if (a === "x") return a;
      if (a === "t") t = b;
      if (a === "go") {
        setTimeout(() => diplo2(+b));
        return "x";
      }
      if (a === "in") {
        if (b === "bx") {
          keep();
          S().bx = S().bx ? 0 : 1;
          after2();
        }
        return;
      }
      if (a === "fc") {
        keep();
        E.fundsBack();
        snd.coin();
        after2();
      }
      if (a === "bh" || a === "ba" || a === "bm") {
        keep();
        const v = S().bp.slice();
        if (a === "bh") E.setBut([[0, 0, 0, 0, 0], [20, 20, 20, 10, 10], [30, 30, 20, 20, 0], [10, 10, 10, 10, 50]][+b]);
        else {
          v[+b] = Math.max(0, Math.min(100, v[+b] + (a === "ba" ? 10 : -10)));
          E.setBut(v);
        }
        after2();
      }
      if (a === "pm") {
        keep();
        E.printMoney(m);
        snd.coin();
        after2();
      }
      if (a === "v") {
        keep();
        E.setTax(m, +b);
        after2();
      }
      const y = box.scrollTop;
      box.innerHTML = body();
      box.scrollTop = y;
    });
  }, trade2 = function() {
    const m = me();
    let k = "o";
    const body = () => {
      const s = S(), o = k === "o", st = o ? s.oil : s.st, pr = o ? E.oilPrice : E.stPrice, q = o ? 50 : 20, sp = o ? 175 : 80, L = [...Array(K).keys()].filter((c) => c !== m && E.alive(c) && !E.atWar(c, m) && E.rel(c, m) >= -30 && st[c] >= q + 40).sort((a, b) => pr(a, m) - pr(b, m)).slice(0, 12);
      return mh("Ticaret") + '<div class="tabs2"><button data-m="k:o" class="'.concat(o ? "on" : "", '">Petrol</button><button data-m="k:s" class="').concat(o ? "" : "on", '">Çelik</button></div><p class="note">').concat(o ? "Petrolün" : "Çeliğin", " <b>").concat(fmt(st[m]), "</b>, paran <b>").concat(fmt(s.mon[m]), "</b>. Her ülkeyle turda 2 işlem yapabilirsin, her işlem ilişkiyi biraz düzeltir.</p>").concat(L.map((c) => {
        const p = Math.round(q * pr(c, m)), n = (s.tr[c] || 0) >= 2;
        return '<div class="row">'.concat(flag(c, "s"), "<div><b>").concat(C[c].n, "</b>İlişki ").concat(E.rel(c, m), '</div><button class="btn sm main" data-m="al:').concat(c, '" ').concat(n || s.mon[m] < p ? "disabled" : "", ">").concat(q, " al, ").concat(p, '</button><button class="btn sm" data-m="sat:').concat(c, '" ').concat(n || st[m] < q || s.mon[c] < sp ? "disabled" : "", ">").concat(q, " sat, ").concat(sp, "</button></div>");
      }).join("") || "<p>Şu an ticaret yapacak ülke yok.</p>");
    };
    return modal2(body(), "", (a, b) => {
      if (a === "x") return a;
      if (a === "k") {
        k = b;
        box.innerHTML = body();
        return;
      }
      keep();
      const o = k === "o", v = (a === "al" ? 1 : -1) * (o ? 50 : 20), e = o ? E.trade(+b, m, v) : E.tradeSt(+b, m, v);
      if (e) {
        undo.pop();
        snd.bad();
      } else snd.coin();
      after2();
      box.innerHTML = body();
    });
  }, armies2 = function() {
    const s = S(), m = me(), L = E.regs(m).filter((r) => E.sum(E.all(r))).sort((a, b) => E.aPow(m, E.all(b)) - E.aPow(m, E.all(a)));
    const FG = Object.keys(s.bt).map(Number).filter((r) => s.own[r] === m || s.bt[r].P.some((p) => p.c === m));
    return modal2(mh("Ordularım") + (FG.length ? "<h4>Süren savaşlar</h4>" + FG.map((r) => {
      const f = E.forecast(s.bt[r].P[0].c, Z(), r), h = s.own[r] === m;
      return '<button class="row li" data-m="f:'.concat(r, '">').concat(flag(h ? s.bt[r].P[0].c : s.own[r], "s"), "<div><b>").concat(R[r].n, "</b>").concat(h ? "Sana saldırıyorlar" : "Sen saldırıyorsun", '</div><span class="st ').concat(f.win === h ? "neg" : "", '">').concat(f.win ? f.t + " turda düşer" : "Sonuç çıkmıyor", "</span></button>");
    }).join("") + "<h4>Bölgelerdeki ordular</h4>" : "") + (L.map((r) => {
      const u = E.all(r), o = s.ord.filter((o2) => o2.at === r);
      return '<button class="row li" data-m="g:'.concat(r, '">').concat(spr(strong(u)), "<div><b>").concat(R[r].n, "</b>").concat(lossT2(u), '</div><span class="st">').concat(o.length ? "→ " + R[o[0].to].n : "Bekliyor", '</span><span class="pwv">').concat(SW).concat(Math.round(E.aPow(m, u)), " ").concat(SH).concat(Math.round(E.defPow(r)), "</span></button>");
    }).join("") || "<p>Hiç birliğin yok.</p>"), "", (a, b) => {
      if (a === "g") setTimeout(() => goTo(+b, 1));
      if (a === "f") setTimeout(() => {
        goTo(+b, 1);
        pv = "sav";
        panel2();
      });
      return a;
    });
  }, provs2 = function() {
    const s = S(), m = me(), L = E.regs(m).sort((a, b) => E.regInc(b) - E.regInc(a));
    return modal2(mh("Bölgelerim: " + L.length) + L.map((r) => '<div class="row li"><button class="nm" data-m="g:'.concat(r, '"><b>').concat(R[r].n, "</b>").concat(E.occ(r) ? '<span class="warn">İşgal altında</span>, ' : "", "+").concat(Math.round(E.regInc(r)), " para").concat(E.regOil(r) >= 1 ? ", +" + Math.round(E.regOil(r)) + " petrol" : "", '</button><div class="mini">').concat(s.B[r].map((v, i) => v ? spr(10 + i) : "").join(""), '</div><button class="btn sm" data-m="c0:').concat(r, '">İnşaat</button><button class="btn sm" data-m="c1:').concat(r, '">Üretim</button></div>')).join(""), "", (a, b) => {
      if (a === "g") setTimeout(() => goTo(+b, 0));
      if (a[0] === "c") setTimeout(() => {
        goTo(+b, 0);
        city2(+b, +a[1]);
      });
      return a;
    });
  }, archive2 = function() {
    if (busy) return;
    const L = [...S().news].reverse();
    L.forEach((n) => n.r = 1);
    hud2();
    snd.paper();
    modal2(mh("Haber arşivi") + '<div class="arc">'.concat(L.map((n) => '<article><img src="img/'.concat(n.k, '.jpg" alt="" loading="lazy"><div><h3>').concat(n.h, "</h3><p>").concat(E.date(n.t), ". ").concat(n.x, "</p></div></article>")).join(""), "</div>"));
  }, threatInfo2 = function() {
    const s = S(), t = s.thr[me()], T = E.TP;
    modal2(mh("Tehdit: " + t) + '<p>Üst üste fetih yaptıkça artar, durdukça düşer. Bu kural bütün ülkeler için geçerli.</p><div class="row"><div><b>60, endişe</b>Komşularla ilişkilerin soğur</div></div><div class="row"><div><b>100, toplantı</b>Ülkeler senin hakkında toplanır. Son uyarı</div></div><div class="row"><div><b>'.concat([160, 140, 125][s.diff], ', ortak savaş</b>Birkaç ülke birlikte savaş açar</div></div><div class="row"><div><b>').concat([220, 200, 185][s.diff], ', büyük koalisyon</b>Uzaktaki güçler de katılır</div></div><p style="margin-top:12px">Bölge almak +').concat(T.reg, ", sana saldırandan almak +").concat(T.def, ", sebepsiz savaş +").concat(T.war, ", bir ülkeyi yıkmak +").concat(T.kill, ", anlaşma bozmak +").concat(T.brk, ", atom bombası +").concat(T.nuk, ". Fetihsiz her tur −").concat(T.calm, ", barışta bölge iade etmek −").concat(T.ret, ". 80'in altına inince cephedeki ülkeler barış teklif eder.</p>"));
  }, tech2 = function() {
    const s = S(), m = me();
    let cur = s.res[m] && s.res[m].t || Object.keys(TC).find((t) => E.techState(m, t) === "open") || "k1";
    const X = (i) => 200 + i * 180, Y = (j) => 74 + j * 122, row = { k: 0, z: 1, h: 2, e: 3 }, H0 = 510;
    const body = () => {
      const q = s.res[m], L = [], lb = Math.min(2, E.labs(m)), tt = (i2) => Math.ceil(E.TT[i2] / (1 + 0.25 * lb)), ln = (x1, y1, x2, y2, z2) => {
        const c2 = z2 === "done" ? "#8fc04a" : z2 === "now" ? "#e9c04a" : z2 === "open" ? "#d9d4bf" : "#6f6b58", h = (x1 + x2) / 2;
        L.push('<path d="M'.concat(x1, " ").concat(y1, "H").concat(h, "V").concat(y2, "H").concat(x2 - 9, '" stroke="').concat(c2, '" stroke-width="').concat(z2 === "lock" ? 3 : 4.5, '" ').concat(z2 === "now" ? 'stroke-dasharray="10 7"' : "", '/><path d="M').concat(x2 - 13, " ").concat(y2 - 8, 'l12 8-12 8z" fill="').concat(c2, '" stroke="none"/>'));
      };
      let nd = "";
      for (const k of "kzhe") {
        const j = row[k];
        ln(104, H0 / 2, X(0) - 50, Y(j), E.techState(m, k + 1));
        for (let i2 = 1; i2 <= 5; i2++) {
          const t = k + i2, z2 = E.techState(m, t);
          if (i2 > 1) ln(X(i2 - 2) + 50, Y(j), X(i2 - 1) - 50, Y(j), z2);
          const w = z2 === "now" ? 100 - q.left / E.TT[i2 - 1] * 100 : 0;
          nd += '<button class="nd '.concat(z2, " ").concat(t === cur ? "sel" : "", '" data-m="n:').concat(t, '" style="left:').concat(X(i2 - 1) / 10, "%;top:").concat(Y(j) / H0 * 100, '%">').concat(spr(TI[t]), "<b>").concat(TC[t].n, "</b>").concat(z2 === "done" ? "<s>✓</s>" : z2 === "lock" ? '<s class="lk">' + V("kl") + "</s>" : "").concat(z2 === "now" ? '<i><u style="width:'.concat(w, '%"></u></i>') : "", "</button>");
        }
        nd += '<span class="br" style="left:'.concat(X(0) / 10, "%;top:").concat((Y(j) - 58) / H0 * 100, '%">').concat({ k: "Piyade", z: "Zırh", h: "Hava ve bomba", e: "Ekonomi" }[k], "</span>");
      }
      const z = E.techState(m, cur), i = +cur[1] - 1, c = E.TCOST[i], why = z === "done" ? "Tamamlandı" : z === "now" ? Math.ceil(q.left / (1 + 0.25 * lb)) + " tur kaldı" : z === "lock" ? "Önce: " + TC[cur[0] + i].n : q ? "Önce " + TC[q.t].n + " bitmeli" : cur === "h5" && !E.labs(m) ? "Laboratuvar gerekli" : s.mon[m] < c ? "Paran yetmiyor" : "";
      return mh("Araştırma") + '<div class="tw2"><div class="tree"><svg viewBox="0 0 1000 '.concat(H0, '" preserveAspectRatio="none">').concat(L.join(""), '</svg><div class="root">').concat(flag(m), "<b>").concat(lb ? lb + " laboratuvar" : "Karargâh", "</b></div>").concat(nd, '</div></div><div class="td">').concat(spr(TI[cur]), "<div><h3>").concat(TC[cur].n, "</h3><p>").concat(TC[cur].x, '.</p></div><div class="pr"><i class="ic cash"></i><b>').concat(fmt(c), "</b><small>").concat(tt(i), ' tur</small></div><button class="btn main" data-m="go" ').concat(why ? "disabled" : "", ">").concat(why || "Araştır", "</button></div>");
    };
    return modal2(body(), "wide rs", (a, b) => {
      if (a === "x") return a;
      if (a === "n") cur = b;
      if (a === "go") {
        keep();
        if (E.research(m, cur)) snd.coin();
        after2();
      }
      const w = box.querySelector(".tw2").scrollLeft;
      box.innerHTML = body();
      box.querySelector(".tw2").scrollLeft = w;
    });
  }, stats2 = function() {
    const m = me(), L = E.ranking(), H2 = S().h, TB = [["s", "Genel puan", "Ordu, ekonomi ve toprağın toplamı. Süper güç olmanın yolu buradan geçer", 0, ""], ["e", "Ekonomi", "Tur başı gelir. Askeri, araştırmayı ve yatırımı bu öder", 1, ""], ["p", "Ordu", "Birliklerin toplam gücü. ~ işaretli sayılar tahmin, casus gönderirsen kesinleşir", 2, ""], ["t", "Teknoloji", "Bitirilen araştırmaların seviye toplamı. Daha güçlü birlik ve daha verimli ekonomi demek", 3, ""], ["m", "Nüfus", "Milyon kişi. Kalabalık ülke daha çok asker çıkarır", 4, " mn"], ["x", "İhracat", "Şirketlerin yurt dışına tur başı satışı", 5, ""], ["n", "Toprak", "Bölge sayısı", 6, ""]];
    let t = 0;
    for (const z of L) z.ap = knows(z.c) ? 0 : 1;
    const rd = (v) => v < 100 ? Math.round(v / 20) * 20 || 20 : Math.round(v / 50) * 50;
    const vz = (z, k, ap) => k === "p" && ap ? "~" + fmt(rd(z)) : n2(z);
    const old = (j) => {
      const h = H2.filter((h2) => S().turn - h2.t >= 8).pop() || H2[0];
      if (!h) return null;
      return Object.keys(h.v).map(Number).sort((a, b) => h.v[b][j] - h.v[a][j] || h.v[b][0] - h.v[a][0]);
    };
    const chart = (A, j, k) => {
      if (H2.length < 3) return '<p class="note">Zaman grafiği birkaç tur sonra burada çıkacak.</p>';
      const top = A.slice(0, 4).map((z) => z.c).filter((c) => c !== m).slice(0, 4), cs = [...top, m], W2 = 640, HH = 190, x0 = 46, x1 = W2 - 128, y0 = 14, y1 = HH - 26, t0 = H2[0].t, t1 = H2[H2.length - 1].t, g = (h, c) => h.v[c] ? h.v[c][j] : 0, mx0 = Math.max(1, ...H2.flatMap((h) => cs.map((c) => g(h, c)))), st = Math.pow(10, Math.floor(Math.log10(mx0))), mx = [1, 2, 3, 4, 5, 6, 8, 10].map((q) => q * st).find((q) => q >= mx0), X = (q) => x0 + (q - t0) / Math.max(1, t1 - t0) * (x1 - x0), Y = (v) => y1 - v / mx * (y1 - y0);
      const ln = (c) => H2.map((h, i) => (i ? "L" : "M") + X(h.t).toFixed(1) + " " + Y(g(h, c)).toFixed(1)).join("");
      const e = cs.map((c) => ({ c, y: Y(g(H2[H2.length - 1], c)), o: 0 })).sort((a, b) => a.y - b.y);
      e.forEach((z, i) => z.o = i ? Math.max(z.y, e[i - 1].o + 18) : Math.max(z.y, y0 + 2));
      for (let i = e.length - 1, lim = y1 + 6; i >= 0; i--) {
        e[i].o = Math.min(e[i].o, lim);
        lim = e[i].o - 18;
      }
      return '<div class="cht" id="cht" data-j="'.concat(j, '" data-cs="').concat(cs.join(","), '"><svg viewBox="0 0 ').concat(W2, " ").concat(HH, '" role="img" aria-label="').concat(TB[t][1], ' zaman grafiği">').concat([0, 0.5, 1].map((q) => '<line x1="'.concat(x0, '" x2="').concat(x1, '" y1="').concat(Y(mx * q), '" y2="').concat(Y(mx * q), '" stroke="#bdb8a4" stroke-width="1"/><text x="').concat(x0 - 7, '" y="').concat(Y(mx * q) + 4, '" text-anchor="end">').concat(n2(mx * q), "</text>")).join(""), '<text x="').concat(x0, '" y="').concat(HH - 7, '">Tur ').concat(t0, '</text><text x="').concat(x1, '" y="').concat(HH - 7, '" text-anchor="end">Tur ').concat(t1, "</text>").concat(cs.map((c) => '<path d="'.concat(ln(c), '" fill="none" stroke="').concat(c === m ? "#a8760a" : "#8d8a7c", '" stroke-width="').concat(c === m ? 3.5 : 2, '" stroke-linejoin="round" stroke-linecap="round"/>')).join("")).concat(e.map((z) => '<path d="M'.concat(x1 + 2, " ").concat(z.y, "L").concat(x1 + 12, " ").concat(z.o, '" stroke="#8d8a7c" stroke-width="1" fill="none"/><circle cx="').concat(x1, '" cy="').concat(z.y, '" r="4" fill="').concat(z.c === m ? "#a8760a" : "#8d8a7c", '" stroke="#d9d5c5" stroke-width="2"/><text x="').concat(x1 + 16, '" y="').concat(z.o + 4, '" class="').concat(z.c === m ? "b" : "", '">').concat(C[z.c].n, "</text>")).join(""), '<line id="chl" y1="').concat(y0, '" y2="').concat(y1, '" stroke="#3a3628" stroke-width="1" visibility="hidden"/></svg><div id="cht2" class="ctip" hidden></div></div>');
    };
    const body = () => {
      const [k, , x, j, u] = TB[t], A = [...L].sort((a, b) => b[k] - a[k] || b.s - a.s), mx = Math.max(1, A[0][k]), i = A.findIndex((z) => z.c === m), my = A[i], O = old(j), T0 = S().tr0[m], tv = E.tierVal(), tg = T0 < 3 ? [0.16, 0.36, 0.62][T0] : 0.62, pc = Math.min(100, tv[m] / tg * 100), up2 = i > 0 ? A[i - 1] : null;
      const ch = (c, q) => {
        if (!O) return "";
        const o = O.indexOf(c);
        if (o < 0 || o === q) return "<em></em>";
        return o > q ? '<em class="pos">▲'.concat(o - q, "</em>") : '<em class="neg">▼'.concat(q - o, "</em>");
      };
      return mh("Dünya sıralaması") + '<div class="yol"><b>'.concat(E.TIER[T0], '</b><i><u style="width:').concat(T0 > 2 ? 100 : pc, '%"></u></i><b>').concat(T0 > 2 ? "Zirvedesin" : E.TIER[T0 + 1] + " için %" + Math.floor(pc), '</b></div><div class="tabs2">').concat(TB.map((z, j2) => '<button data-m="t:'.concat(j2, '" class="').concat(j2 === t ? "on" : "", '">').concat(z[1], "</button>")).join(""), "</div>").concat(my ? '<div class="sira"><b>'.concat(i + 1, ".</b><p>").concat(A.length, " ülke içinde ").concat(ch(m, i), "<br><span>").concat(up2 ? "".concat(C[up2.c].n, " ülkesini geçmene ").concat(k === "p" && up2.ap ? "yaklaşık " : "", "<b>").concat(n2(Math.max(k === "m" ? 0.1 : 1, (k === "p" && up2.ap ? rd(up2[k]) : up2[k]) - my[k]))).concat(u, "</b> kaldı") : "Dünya birincisisin", "</span></p></div>") : "").concat(chart(A, j, k), '<p class="note">').concat(x, '. Oklar yaklaşık son 8 turdaki sıra değişimi.</p><div class="rk">').concat(A.map((z, q) => '<button data-m="c:'.concat(z.c, '" class="').concat(z.c === m ? "me" : "", '"><b class="no1">').concat(q + 1, "</b>").concat(flag(z.c, "s"), "<span>").concat(C[z.c].n, "<small>").concat(E.TIER[S().tr0[z.c]], '</small></span><i><u style="width:').concat(z[k] / mx * 100, '%"></u></i><b class="vl">').concat(vz(z[k], k, z.ap)).concat(u, "</b>").concat(ch(z.c, q), "</button>")).join(""), "</div>");
    };
    const bind = () => {
      const e = $("cht");
      if (!e) return;
      const j = +e.dataset.j, cs = e.dataset.cs.split(",").map(Number), sv2 = e.querySelector("svg");
      const mv = (ev) => {
        const b = sv2.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 640, t0 = H2[0].t, t1 = H2[H2.length - 1].t, q = t0 + (x - 46) / (512 - 46) * (t1 - t0), h = H2.reduce((a, z) => Math.abs(z.t - q) < Math.abs(a.t - q) ? z : a), X = 46 + (h.t - t0) / Math.max(1, t1 - t0) * (512 - 46), l = $("chl"), T = $("cht2");
        l.setAttribute("x1", X);
        l.setAttribute("x2", X);
        l.setAttribute("visibility", "visible");
        T.hidden = false;
        T.style.left = Math.min(X / 640 * 100, 62) + "%";
        T.innerHTML = "<b>Tur " + h.t + "</b>" + cs.filter((c) => h.v[c]).sort((a, b2) => h.v[b2][j] - h.v[a][j]).map((c) => "<span>".concat(flag(c, "s")).concat(C[c].n, "<b>").concat(vz(h.v[c][j], TB[t][0], c !== m && !knows(c)), "</b></span>")).join("");
      };
      sv2.addEventListener("pointerdown", mv);
      sv2.addEventListener("pointermove", mv);
    };
    const pr = modal2(body(), "wide", (a, b) => {
      if (a === "x") return a;
      if (a === "t") {
        t = +b;
        box.innerHTML = body();
        bind();
        box.scrollTop = 0;
        return;
      }
      if (a === "c") {
        if (+b !== m) setTimeout(() => diplo2(+b));
        else setTimeout(() => goTo(cap(m), 0));
        return "x";
      }
    });
    bind();
    return pr;
  }, firms2 = function(t0) {
    const m = me();
    let t = t0 || "m", sc = -1, msg = "";
    const pct = (v) => "%" + (v * 100 < 10 ? n1(Math.round(v * 1e3) / 10) : Math.round(v * 100)), bar3 = (q, c) => '<i class="tb"><u style="width:'.concat(q, "%;background:").concat(c || "#64862b", '"></u></i>');
    const body = () => {
      const s = S(), b = E.budget(m), p = b.P, A = E.firmsOf(m), all = s.firms.filter((f) => E.alive(f.c)).sort((a, b2) => b2.v - a.v), rank2 = (f) => all.filter((g) => g.s === f.s).indexOf(f) + 1;
      let h = "";
      if (t === "m") {
        const x = s.mk.x[m], i = s.mk.i[m], d = x - i;
        h = '<div class="tri"><div><small>İhracat</small><b class="pos">'.concat(fmt(Math.round(x)), '</b></div><div><small>İthalat</small><b class="neg">').concat(fmt(Math.round(i)), "</b></div><div><small>").concat(d >= 0 ? "Dış ticaret fazlan" : "Dış ticaret açığın", '</small><b class="').concat(d >= 0 ? "pos" : "neg", '">').concat(fmt(Math.abs(Math.round(d))), '</b></div><div><small>Kasana katkısı</small><b class="').concat(p.fx + p.fh + p.surp + p.ctp - p.bill - p.ctn >= 0 ? "pos" : "neg", '">').concat(sg(Math.round(p.fx + p.fh + p.surp + p.ctp - p.bill - p.ctn)), "</b></div></div>").concat(msg) + A.map((f) => {
          const c = E.rdCost(f), w = f.cd > s.turn, pw2 = f.pw > s.turn;
          return '<div class="row fr">'.concat(SI[f.s], "<div><b>").concat(f.n, "</b><span>").concat(E.SEC[f.s].n, ", dünyada <b>").concat(rank2(f), ".</b>, payı ").concat(pct(f.sh), ', her tur <b class="pos">+').concat(Math.round(f.g), "</b>").concat(f.top >= 0 ? ", en çok " + E.ek(f.top, "e") + " satıyor" : "", '</span><span class="ql">Kalite ').concat(Math.round(f.q)).concat(bar3(f.q), "</span>").concat(f.s === 2 ? '<span class="ql">Silahlarını %'.concat(Math.round(E.defQ(m) * 0.2), " ucuza alıyorsun</span>") : "", '</div><div class="bt2"><button class="btn sm main" data-m="rd:').concat(f.id, '" ').concat(w || s.mon[m] < c ? "disabled" : "", ">Ar-Ge, ").concat(fmt(c), "<small>").concat(w ? f.cd - s.turn + " tur bekle" : "%" + Math.round(E.rdP(f) * 100) + " büyük buluş", '</small></button><button class="btn sm" data-m="pw:').concat(f.id, '" ').concat(f.pw && f.pw + 6 > s.turn ? "disabled" : "", ">Fiyat kır<small>").concat(pw2 ? f.pw - s.turn + " tur sürüyor" : "pay artar, kâr yarı", "</small></button></div></div>");
        }).join("") + (A.length < 6 ? "<h4>Yeni şirket kur</h4>" : "") + E.SEC.map((z, i2) => A.some((f) => f.s === i2) ? "" : (() => {
          const l = all.find((f) => f.s === i2), c = E.fcost(m, i2);
          return '<div class="row fr">'.concat(SI[i2], "<div><b>").concat(z.n, "</b>").concat(l ? "Lider " + l.n + " (" + C[l.c].n + "), payı " + pct(l.sh) + ". " : "", "Buluş ihtimali %").concat(Math.round(z.b * 100)).concat(i2 === 2 ? ". Kalitesi arttıkça ordun ucuzlar" : "", '</div><button class="btn sm main" data-m="fo:').concat(i2, '" ').concat(s.mon[m] < c ? "disabled" : "", ">Kur, ").concat(fmt(c), "</button></div>");
        })()).join("") + (s.ct.length ? "<h4>Anlaşmalar</h4>" + s.ct.map((z) => {
          const f = s.firms.find((f2) => f2.id === z.id);
          return '<div class="row">'.concat(flag(z.a, "s"), "<div><b>").concat(z.v > 0 ? C[z.a].n + " siparişi" : (f ? f.n : "") + " ülkende satılıyor", "</b>").concat(f ? E.SEC[f.s].n + ", " : "").concat(z.u - s.turn, ' tur kaldı</div><b class="').concat(z.v > 0 ? "pos" : "neg", '">').concat(sg(z.v), "</b></div>");
        }).join("") : "");
      }
      if (t === "w") {
        const L = all.filter((f) => sc < 0 || f.s === sc), mx = Math.max(1, L.length ? L[0].v : 1);
        h = '<div class="tabs2 sm2"><button data-m="s:-1" class="'.concat(sc < 0 ? "on" : "", '">Hepsi</button>').concat(E.SEC.map((z, i) => '<button data-m="s:'.concat(i, '" class="').concat(sc === i ? "on" : "", '">').concat(z.n.split(" ")[0], "</button>")).join(""), "</div>").concat(msg, '<div class="rk fk">').concat(L.slice(0, 40).map((f, i) => '<button data-m="f:'.concat(f.id, '" class="').concat(f.c === m ? "me" : "", '"><b class="no1">').concat(i + 1, "</b>").concat(flag(f.c, "s"), "<span>").concat(f.n, "<small>").concat(E.SEC[f.s].n, ", kalite ").concat(Math.round(f.q), '</small></span><i><u style="width:').concat(f.v / mx * 100, '%"></u></i><b class="vl">').concat(sc < 0 ? fmt(Math.round(f.v)) : pct(f.sh), "</b></button>")).join(""), '</div><p class="note">').concat(sc < 0 ? "Tur başı toplam satış." : "Dünya pazar payı.", " Bir markaya dokunursan satın alma şartlarını görürsün. Bir ülkeyi tamamen alırsan markaları da senin olur.</p>");
      }
      if (t === "g") {
        const q = s.mk.sat[m];
        h = '<h4>Gümrük kapısı</h4><div class="seg">'.concat([["Açık", "yabancı mal bol, halk mutlu"], ["Normal", "dengeli"], ["Yüksek gümrük", "yerli marka korunur, ilişki −4"]].map((z, i) => '<button data-m="gm:'.concat(i, '" class="').concat(s.gm[m] === i ? "on" : "", '">').concat(z[0], "<small>").concat(z[1], "</small></button>")).join(""), '</div><p class="note">Mağazaların doluluğu <b>%').concat(Math.min(100, Math.round(q * 85)), "</b>. ").concat(q >= 0.8 ? "Halk istediğini buluyor, destek artıyor." : q < 0.6 ? '<span class="warn">Halk iyi ürün bulamıyor, destek düşüyor.</span>' : "İdare eder.", '</p><h4>En büyük ihracatçılar</h4><div class="rk">').concat((() => {
          const L = C.map((_, c) => c).filter((c) => s.mk.x[c] > 1).sort((a, b2) => s.mk.x[b2] - s.mk.x[a]);
          return L.slice(0, 15).map((c, i) => '<button data-m="c:'.concat(c, '" class="').concat(c === m ? "me" : "", '"><b class="no1">').concat(i + 1, "</b>").concat(flag(c, "s"), "<span>").concat(C[c].n, "<small>").concat(E.firmsOf(c).length, " marka, ithalatı ").concat(fmt(Math.round(s.mk.i[c])), '</small></span><i><u style="width:').concat(s.mk.x[c] / s.mk.x[L[0]] * 100, '%"></u></i><b class="vl">').concat(fmt(Math.round(s.mk.x[c])), "</b></button>")).join("");
        })(), "</div>");
      }
      return mh("Şirketler") + '<div class="tabs2">'.concat([["m", "Şirketlerim"], ["w", "Dünya markaları"], ["g", "Gümrük ve ihracat"]].map(([k, n]) => '<button data-m="t:'.concat(k, '" class="').concat(t === k ? "on" : "", '">').concat(n, "</button>")).join(""), "</div>").concat(h);
    };
    return modal2(body(), "wide", (a, b) => {
      if (a === "x") return a;
      const s = S(), y = box.scrollTop;
      msg = "";
      if (a === "t") t = b;
      if (a === "s") sc = +b;
      if (a === "c") {
        if (+b !== m) setTimeout(() => diplo2(+b));
        return "x";
      }
      if (a === "rd") {
        const f = s.firms.find((f2) => f2.id === +b), q0 = f.q;
        const k = E.rnd2(+b);
        undo = [];
        if (k >= 0) {
          (k === 2 ? snd.win : k ? snd.coin : snd.bad)();
          msg = '<div class="rdm k'.concat(k, '"><b>').concat(["Sonuç çıkmadı", "İlerleme var", "Büyük buluş!"][k], "</b> ").concat(f.n, " ").concat(["bu kez denemelerden bir şey çıkaramadı.", "daha iyi bir model geliştirdi.", "bütün dünyanın konuştuğu bir ürün çıkardı!"][k], " Kalite ").concat(Math.round(q0), " → ").concat(Math.round(f.q), "</div>");
        }
        after2();
      }
      if (a === "pw") {
        undo = [];
        if (E.priceWar(+b)) snd.march();
        after2();
      }
      if (a === "fo") {
        undo = [];
        if (E.foundFirm(m, +b)) snd.win();
        after2();
      }
      if (a === "gm") {
        keep();
        E.setGm(m, +b);
        after2();
      }
      if (a === "f") {
        const f = s.firms.find((f2) => f2.id === +b);
        if (f.c === m) t = "m";
        else {
          const w = E.buyWill(f);
          msg = '<div class="rdm">'.concat(flag(f.c, "s"), "<div><b>").concat(f.n, "</b> ").concat(C[f.c].n, ", sahibine her tur ").concat(Math.round(f.g), " para kazandırıyor. ").concat(w ? "Satın alamazsın: " + w : "", "</div>").concat(w ? "" : '<button class="btn sm main" data-m="by:'.concat(f.id, '">Satın al, ').concat(fmt(E.buyPrice(f)), "</button>"), "</div>");
        }
      }
      if (a === "by") {
        undo = [];
        if (E.buyFirm(+b)) {
          snd.win();
          t = "m";
        }
        after2();
      }
      box.innerHTML = body();
      box.scrollTop = msg || a === "t" || a === "s" ? 0 : y;
    });
  }, diplo2 = function(c0) {
    jtS = null;
    const s = S(), m = me(), nb2 = new Set(E.neighC(m));
    const L = [...Array(K).keys()].filter((c) => c !== m && E.alive(c)).sort((a, b) => W8(b) - W8(a) || C[a].n.localeCompare(C[b].n, "tr"));
    function W8(c) {
      return E.atWar(c, m) ? 4 : E.ally(c, m) ? 3 : E.treaty(c, m) ? 2 : nb2.has(c) ? 1 : 0;
    }
    let cur = c0 != null ? c0 : L[0], sub = "";
    const mp = E.power(m);
    const det = () => {
      const c = cur, v = E.rel(c, m), war = E.atWar(c, m), al = E.allyWill(c, m), nw = E.napWill(c, m), T = E.treaty(c, m), p = E.power(c) / mp, op = E.oilPrice(c, m);
      let h = '<div class="hd">'.concat(flag(c), "<div><h2>").concat(C[c].n, "</h2><p>").concat(E.TIER[s.tr0[c]], ", ").concat(stat2(c)).concat(T && T.k === "nap" ? ", " + (T.u - s.turn) + " tur" : "", '</p></div></div>\n <div class="meter"><span>İlişki ').concat(v, '</span><i><u style="width:').concat((v + 100) / 2, "%;background:").concat(v >= 0 ? "#6d9a62" : "#b9604b", '"></u></i><span>Ordu').concat(knows(c) ? "" : " ?", '</span><i><u style="width:').concat(knows(c) ? Math.min(100, p * 50) : 0, '%"></u></i><span>Tehdit ').concat(s.thr[c], '</span><i><u style="width:').concat(s.thr[c] / 2.2, '%;background:#c9772b"></u></i></div><p class="note" style="margin-top:8px">').concat(knows(c) ? "Ordusu seninkinin " : "Ordusunun büyüklüğünü bilmiyorsun, casus gönderebilirsin").concat(!knows(c) ? "" : p >= 1.15 ? Math.round(p * 10) / 10 + " katı" : p > 0.85 ? "dengi" : "%" + Math.round(p * 100) + " kadarı", ". ").concat(E.regs(c).length, " bölgesi, tur başı ").concat(fmt(s.lastInc[c]), " geliri var.").concat(E.patron(c) >= 0 ? " <b>" + (E.patron(c) === m ? "Senin koruman altında." : E.ek(E.patron(c), "in") + " koruması altında.") + "</b>" : "").concat(((L2) => L2.length ? " Yaptırım uygulayanlar: " + L2.map((x) => C[x].n).join(", ") + "." : "")(E.sancBy(c))).concat(E.allies(c).length ? " Müttefikleri: " + E.allies(c).map((x) => C[x].n).join(", ") + "." : "").concat(E.foes(c).length ? " Savaşta: " + E.foes(c).map((x) => C[x].n).join(", ") + "." : "", "</p>");
      const spr2 = '<div class="row"><div><b>Casus gönder</b>'.concat(E.spying(c) ? "Casusun içeride, " + (s.sp[c] - s.turn) + " tur daha bütün orduları görünür" : E.ally(c, m) ? "Müttefikinin ordularını zaten görüyorsun" : "Bütün ülkedeki ordularını görürsün", "</div>").concat(E.ally(c, m) ? "" : [5, 10].map((z) => '<button class="btn sm" data-m="spy:'.concat(z, '" ').concat(s.mon[m] >= E.spyCost(c, z) ? "" : "disabled", ">").concat(z, " tur, ").concat(E.spyCost(c, z), "</button>")).join(""), "</div>");
      if (sub === "jt") {
        const A = E.allies(m).filter((x) => x !== c);
        if (!jtS) jtS = new Set(A);
        for (const x of [...jtS]) if (!A.includes(x)) jtS.delete(x);
        const P2 = E.jointPlan(c, [...jtS]), mx = Math.max(P2.us, P2.en, 1), bar3 = (n, v2, k) => '<div class="er '.concat(k, '"><span>').concat(n, '</span><i><u style="width:').concat(v2 / mx * 100, '%"></u></i><b>').concat(k === "e" && !knows(c) ? "~" + fmt(Math.round(v2 / 50) * 50 || 50) : fmt(Math.round(v2)), "</b></div>");
        return h + "<h4>Kimler katılsın?</h4>".concat(A.map((x) => {
          const z = P2.L.find((z2) => z2.x === x);
          return '<label class="chk"><input type="checkbox" data-i="jt:'.concat(x, '" ').concat(jtS.has(x) ? "checked" : "", ">").concat(flag(x, "s"), " ").concat(C[x].n, '<span class="').concat(z && z.no ? "warn" : "note", '" style="margin-left:auto">').concat(!z ? "dışarıda" : z.no ? z.no : z.on ? "zaten savaşta" : fmt(z.p) + " para", "</span></label>");
        }).join(""), "<h4>Güç dengesi</h4>").concat(bar3("Siz", P2.us, "a")).concat(bar3(C[c].n + " ve müttefikleri", P2.en, "e"), '<p class="note">').concat(!P2.me ? '<span class="warn">Senin orduların hedefe ulaşamıyor. ' + ((W2) => W2.length ? "Yol üstünde " + W2.slice(0, 3).map((x) => C[x].n).join(", ") + " var, geçiş izni al." : "Yol üstündeki ülkelerle anlaş.")(E.wayTo(c)) + "</span>" : P2.q > 1.25 ? "Rakip daha güçlü. Uzun ve yıpratıcı bir savaş olur." : P2.q > 0.75 ? "Güçler dengeli. Uzun sürer, cepheyi iyi tutan kazanır." : "Üstünlük sizde.", ' Müttefikler birbirinin toprağından geçer ve en az 24 tur savaştan çekilmez.</p><div class="fx"><button class="btn red" data-m="jgo" ').concat(P2.ok && s.mon[m] >= P2.cost ? "" : "disabled", ">").concat(P2.ok && s.mon[m] < P2.cost ? "Paran yetmiyor, " + fmt(P2.cost) : "Birlikte savaş aç, " + fmt(P2.cost), '</button><button class="btn" data-m="sub:">Geri</button></div>');
      }
      if (sub === "call") {
        const Y = [.../* @__PURE__ */ new Set([...E.foes(m), ...E.neighC(c), ...E.neighC(m)])].filter((y) => y !== c && y !== m).map((y) => [y, E.callPrice(c, y, m)]).filter((z) => z[1].p || /izni/.test(z[1].no) || E.atWar(z[0], m)).sort((a, b) => E.atWar(b[0], m) - E.atWar(a[0], m) || !!b[1].p - !!a[1].p);
        return h + "<h4>Kime saldırsın?</h4>" + (Y.length ? Y.map(([y, q]) => '<div class="row">'.concat(flag(y, "s"), "<div><b>").concat(C[y].n, "</b>").concat(q.p ? q.p + " para" : q.no, "</div>").concat(/izni ver/.test(q.no || "") ? '<button class="btn sm" data-m="gacc">İzin ver</button>' : '<button class="btn sm" data-m="docall:'.concat(y, '" ').concat(q.p && s.mon[m] >= q.p ? "" : "disabled", ">Öde</button>"), "</div>")).join("") : '<p class="note">Uygun hedef yok.</p>') + '<div class="fx"><button class="btn sm" data-m="sub:">Geri</button></div>';
      }
      if (war) return h + spr2 + '<div class="acts" style="margin-top:12px"><button class="btn main w" data-m="peace:'.concat(c, '">Barış görüşmesi</button><button class="btn w" data-m="map:').concat(c, '">Haritada göster</button></div>');
      h += '<div class="row"><div><b>İttifak</b>'.concat(T && T.k === "ally" ? "Saldırıya uğrarsanız birbirinize destek olursunuz" : al[1], "</div>").concat(T && T.k === "ally" ? '<button class="btn sm" data-m="unally">Bitir</button>' : '<button class="btn sm" data-m="ally" '.concat(al[0] > 0 ? "" : "disabled", ">Öner</button>"), '</div>\n  <div class="row"><div><b>Saldırmazlık, 10 tur</b>').concat(nw[1], '</div><button class="btn sm" data-m="nap" ').concat(nw[0] > 0 ? "" : "disabled", ">Öner</button></div>\n  ").concat(spr2, "\n  ").concat((() => {
        const d = s.dp.find((d2) => d2.x === c), D = E.DP;
        return '<div class="row"><div><b>İlişkiyi geliştir</b>'.concat(d ? "Elçin görevde, " + d.left + " tur kaldı, her tur +" + D.per : "Elçi gönder: " + D.turns + " turda +" + D.turns * D.per + ", bedava. Elçilerin: " + s.dp.length + " / " + D.max, "</div>").concat(d ? '<button class="btn sm" data-m="unenv">Geri çağır</button>' : '<button class="btn sm main" data-m="env" '.concat(s.dp.length < D.max && v < 100 ? "" : "disabled", ">Gönder</button>"), "</div>");
      })(), "\n  ").concat((() => {
        const w = E.accWill(c, m), g = E.access(m, c), al2 = E.ally(c, m);
        return '<div class="row"><div><b>Geçiş izni al, 20 tur</b>'.concat(w.no || (w.p ? "Ordun topraklarından geçebilir. İlişki 25 olursa bedava" : "İlişkiniz iyi, bedava verirler"), '</div><button class="btn sm" data-m="acc" ').concat(w.no || s.mon[m] < w.p ? "disabled" : "", ">").concat(w.no ? "Al" : w.p ? "Al, " + w.p : "Bedava al", '</button></div><div class="row"><div><b>Geçiş izni ver, 20 tur</b>').concat(al2 ? "Müttefikler zaten geçebilir" : g ? s.A[m + ">" + c] - s.turn + " tur daha geçebilirler" : "Orduları senin toprağından geçebilir, ilişki +5", '</div><button class="btn sm" data-m="gacc" ').concat(al2 || g ? "disabled" : "", ">Ver</button></div>");
      })(), "\n  ").concat((() => {
        const tz = (x, y) => {
          const z = E.budget(x).P.TR.find((z2) => z2.b === y);
          return z ? Math.round(z.w) : 0;
        }, a = tz(m, c), b2 = tz(c, m), d = E.dealWill(c, m), on = E.sanc(m, c), hm = s.pat[c] === m, bn = s.pat[m] === c, w = s.tr0[c] > s.tr0[m] && s.tr0[c] >= 2, pw2 = hm || bn ? {} : w ? E.patWill(m, c) : E.patWill(c, m);
        return '<div class="row"><div><b>Ticaret anlaşması, 20 tur</b>'.concat(d.no || "Aradaki ticaret %50 artar" + (a ? ", sana her tur +" + Math.round(a * 0.5) : ""), '</div><button class="btn sm" data-m="deal" ').concat(d.no ? "disabled" : "", '>Öner</button></div>\n  <div class="row"><div><b>Yaptırım</b>').concat(on ? "Ticareti sen durdurdun" : "Ticaret durur. Onlar her tur " + (b2 ? "−" + b2 : "0") + ", sen " + (a ? "−" + a : "0") + " para").concat(E.sanc(c, m) ? '. <span class="warn">Onlar sana yaptırım uyguluyor, tehdidin 30 altına inince kaldırırlar</span>' : "", '</div><button class="btn sm" data-m="sn">').concat(on ? "Kaldır" : "Uygula", "</button></div>\n  ").concat(hm ? '<div class="row"><div><b>Koruman altında</b>Gelirinin %10 kadarını sana öder</div><button class="btn sm" data-m="unp">Bırak</button></div>' : bn ? '<div class="row"><div><b>Seni koruyor</b>Gelirinin %10 kadarını ödüyorsun, sana saldırana yaptırım uygular ve çoğu zaman savaşa girer</div><button class="btn sm" data-m="unp">Bitir</button></div>' : w || s.tr0[m] >= 2 && s.tr0[c] === 0 ? '<div class="row"><div><b>'.concat(w ? "Koruma iste" : "Koruma altına al", "</b>").concat(pw2.no || (w ? "Gelirinin %10 kadarını verirsin, sana saldıranı karşısında bulur" : "Sana gelirinin %10 kadarını öder, saldıran olursa sana sorulur"), '</div><button class="btn sm" data-m="pat:').concat(w ? 1 : 0, '" ').concat(pw2.no ? "disabled" : "", ">").concat(w ? "İste" : "Al", "</button></div>") : "");
      })(), '\n  <div class="row"><div><b>Para gönder</b>İlişkiyi hemen düzeltir, turda 2 kez</div>').concat([100, 300].map((n) => '<button class="btn sm" data-m="gift:'.concat(n, '" ').concat(s.mon[m] >= n && (s.gf[c] || 0) < 2 ? "" : "disabled", ">").concat(n, "</button>")).join(""), '</div>\n  <div class="row"><div><b>Petrol, 50 varil</b>Al: ').concat(Math.round(50 * op), ' para, sat: 175 para</div><button class="btn sm" data-m="oil:50">Al</button><button class="btn sm" data-m="oil:-50">Sat</button></div>\n  ').concat(sub === "war" ? '<div class="wt">'.concat(warText(c), "</div>") : "", '<div class="acts" style="margin-top:12px"><button class="btn sm" data-m="sub:jt" ').concat(E.allies(m).some((x) => x !== c) && !E.ally(c, m) ? "" : "disabled", '>Ortak savaş kur</button><button class="btn sm" data-m="sub:call">Savaşa çağır</button><button class="btn sm" data-m="map:').concat(c, '">Haritada göster</button><button class="btn red w" data-m="war" ').concat(E.ally(c, m) ? "disabled" : "", ">").concat(sub === "war" ? "Emin misin? Savaş ilan et" : "Savaş ilan et", "</button></div>");
      return h;
    };
    const list = () => L.filter((c) => E.alive(c)).map((c) => '<button data-m="c:'.concat(c, '" class="').concat(c === cur ? "on" : "", '">').concat(flag(c, "s"), "<span>").concat(C[c].n, '</span><em class="').concat(E.atWar(c, m) ? "neg" : E.ally(c, m) ? "pos" : "", '">').concat(E.atWar(c, m) ? "savaş" : E.ally(c, m) ? "müttefik" : E.rel(c, m), "</em></button>")).join("");
    const re = () => {
      const a = box.querySelector(".dl"), y = a.scrollTop;
      a.innerHTML = list();
      a.scrollTop = y;
      box.querySelector(".dr").innerHTML = det();
    };
    return modal2(mh("Diplomasi") + '<div class="dip"><div class="dl">'.concat(list(), '</div><div class="dr">').concat(det(), "</div></div>"), "wide", (a, b) => {
      let r = "";
      if (a === "x") return "x";
      if (a === "in") {
        const x = +b.split(":")[1];
        if (jtS) jtS.has(x) ? jtS.delete(x) : jtS.add(x);
        re();
        return;
      }
      if (a === "jgo") {
        undo = [];
        const M2 = [...jtS], t = cur;
        if (E.jointWar(t, M2)) {
          snd.bad();
          sub = "";
          after2();
          setTimeout(() => toast2("Ortak cephe kuruldu: " + M2.map((x) => C[x].n).join(", ")));
        }
        re();
        return;
      }
      if (a === "c") {
        cur = +b;
        sub = "";
      } else if (a === "sub") sub = b;
      else if (a === "map") {
        const q = E.regs(+b)[0];
        setTimeout(() => {
          goTo(q, 0);
        });
        return "x";
      } else if (a === "peace") {
        setTimeout(() => peace2(+b));
        return "x";
      } else if (a === "war") {
        if (sub !== "war") sub = "war";
        else {
          sub = "";
          undo = [];
          E.declare(m, cur);
          snd.bad();
          after2();
        }
      } else {
        keep();
        if (a === "ally" || a === "nap") {
          E.pact(m, cur, a);
          snd.win();
        } else if (a === "spy") {
          if (E.spy(cur, +b)) snd.coin();
          else r = "Paran yetmiyor";
        } else if (a === "unally") E.endAlly(m, cur);
        else if (a === "env") {
          E.envoy(cur, m);
          snd.coin();
        } else if (a === "unenv") s.dp = s.dp.filter((d) => d.x !== cur);
        else if (a === "acc") {
          if (E.buyAcc(cur, m)) snd.coin();
          else r = "Olmadı";
        } else if (a === "gacc") {
          E.openAcc(m, cur);
          snd.coin();
        } else if (a === "deal") {
          E.signDeal(cur, m);
          snd.win();
        } else if (a === "sn") {
          E.sanction(m, cur, !E.sanc(m, cur));
          snd.march();
        } else if (a === "pat") {
          E.setPat(+b ? m : cur, +b ? cur : m) ? snd.win() : r = "Olmadı";
        } else if (a === "unp") E.endPat(s.pat[cur] === m ? cur : m);
        else if (a === "gift") r = E.gift(cur, m, +b);
        else if (a === "oil") r = E.trade(cur, m, +b);
        else if (a === "docall") {
          const q = E.callPrice(cur, +b, m);
          s.mon[m] -= q.p;
          s.mon[cur] += q.p;
          E.declare(cur, +b, "call");
          E.addRel(m, +b, -20);
          sub = "";
          undo = [];
        }
        if (r) {
          undo.pop();
          snd.bad();
        } else if (a === "gift" || a === "oil") snd.coin();
        after2();
      }
      re();
      if (r) toastBox2(r);
    });
  }, toastBox2 = function(t) {
    const d = box.querySelector(".dr") || box;
    const p = document.createElement("p");
    p.className = "note warn";
    p.textContent = t;
    d.prepend(p);
  }, peace2 = function(c) {
    const s = S(), m = me(), o = { mon: 0, give: [], take: [] };
    const adjTo = (a, b) => E.regs(a).filter((r) => s.home[r] === b || [...R[r].adj, ...R[r].sea].some((y) => s.own[y] === b));
    const O = (L) => L.sort((a, b) => E.occ(b) - E.occ(a)).slice(0, 10), T = O(adjTo(c, m)), G = O(adjTo(m, c)), Iu = E.regs(m).filter((r) => s.leg[r] === c), Io = E.regs(c).filter((r) => s.leg[r] === m), mx = Math.floor(s.mon[m] / 50) * 50, mn = -Math.floor(s.mon[c] / 50) * 50;
    const res3 = () => {
      const v = E.peaceScore(c, m, o);
      return '<div class="vs '.concat(v >= 0 ? "" : "bad", '"><h3>').concat(v >= 0 ? "Kabul eder" : "Reddeder", "</h3><p>").concat(v >= 0 ? "Teklif onlar için uygun." : v > -15 ? "Çok yakın. Biraz daha teklif et." : v > -45 ? "Daha fazlasını istiyorlar." : "Şu an barışa niyetleri yok.", "</p></div>");
    };
    const mt = () => o.mon > 0 ? "Sen " + fmt(o.mon) + " para verirsin" : o.mon < 0 ? "Onlar " + fmt(-o.mon) + " para verir" : "Para yok";
    const ls2 = (L, k) => L.length ? L.map((r) => '<label class="chk"><input type="checkbox" id="'.concat(k).concat(r, '" data-i="').concat(k, ":").concat(r, '">').concat(R[r].n).concat(E.occ(r) ? " (işgal altında)" : s.home[r] !== s.own[r] ? " (eski sahibi " + C[s.home[r]].n + ")" : "", "</label>")).join("") : '<p class="note">Uygun bölge yok.</p>';
    return modal2(mh(C[c].n + " ile barış") + '<p class="note">'.concat(Iu.length ? "İmzalanınca işgal ettiğin " + Iu.length + " bölge senin olur: " + Iu.slice(0, 6).map((r) => R[r].n).join(", ") + (Iu.length > 6 ? "..." : "") + ". " : "").concat(Io.length ? '<span class="warn">Onların işgal ettiği ' + Io.length + " bölgen onlara kalır, geri istiyorsan İste listesinden seç.</span>" : "").concat(!Iu.length && !Io.length ? "Kimse toprak işgal etmedi." : "", '</p><h4 id="pm">').concat(mt(), '</h4><input type="range" id="pr" data-i="mon" min="').concat(mn, '" max="').concat(mx, '" step="50" value="0" aria-label="Para"><div class="acts"><div><h4>İste</h4>').concat(ls2(T, "take"), "</div><div><h4>Ver</h4>").concat(ls2(G, "give"), '</div></div><div id="pv">').concat(res3(), '</div><p class="note">Barıştan sonra 8 tur saldırmazlık başlar. Fethettiğin bir bölgeyi geri vermek Tehdit değerini ').concat(E.TP.ret, ' düşürür.</p><button class="btn main" data-m="ok" id="pok" ').concat(E.peaceScore(c, m, o) >= 0 ? "" : "disabled", ">Teklif et</button>"), "", (a, b, e) => {
      if (a === "x") return a;
      if (a === "in") {
        const [k, r] = b.split(":");
        if (k === "mon") o.mon = +e.value;
        else o[k] = e.checked ? [...o[k], +r] : o[k].filter((z) => z !== +r);
        $("pm").textContent = mt();
        $("pv").innerHTML = res3();
        $("pok").disabled = E.peaceScore(c, m, o) < 0 || o.give.length >= E.regs(m).length;
        return;
      }
      if (a === "ok") {
        undo = [];
        E.makePeace(c, m, o);
        snd.win();
        sheet = null;
        mode = "";
        after2();
        E.check();
        setTimeout(() => toast2(C[c].n + " ile barış imzalandı"));
        setTimeout(over, 50);
        return "ok";
      }
    });
  }, save2 = function(now) {
    clearTimeout(svT);
    const f = () => {
      if (!S() || screen !== "game") return;
      const j = pack();
      lsS("misak3.s" + slot, j);
      if (now) push(slot, j);
    };
    now ? f() : svT = setTimeout(f, 300);
  }, menu2 = function() {
    screen = "menu";
    $("menu").hidden = false;
    $("hud").hidden = true;
    $("pickC").hidden = true;
    $("modal").hidden = true;
    const L = slots();
    let last = 0;
    L.forEach((x, i) => {
      if (x && (!last || x.ts > L[last - 1].ts)) last = i + 1;
    });
    $("mBtns").innerHTML = (last ? '<button class="btn main" data-g="'.concat(last, '">Devam et</button>') : "") + '<button class="btn '.concat(last ? "" : "main", '" data-g="new">Yeni oyun</button>') + L.map((x, i) => x ? '<div class="slot f" style="padding:0"><button data-g="'.concat(i + 1, '" class="slot" style="border:0;flex:1;background:none">').concat(flag(x.s.me), "<p>").concat(C[x.s.me].n, "<small>Tur ").concat(x.s.turn, ", ").concat(DN[x.s.diff].toLocaleLowerCase("tr"), '</small></p></button><button class="x" style="margin:0 4px 0 0;align-self:center" data-g="del:').concat(i + 1, '" aria-label="').concat(i + 1, '. kaydı sil">×</button></div>') : '<div class="slot"><p><small>'.concat(i + 1, ". kayıt boş</small></p></div>")).join("") + '<button class="btn sm" data-g="how">Nasıl oynanır</button><button class="btn sm" data-g="ses">Ses: '.concat(sound ? "açık" : "kapalı", "</button>");
  }, load2 = function(i) {
    const x = slots()[i - 1];
    if (!x) return menu2();
    slot = i;
    E.load({ ...x.s, ev: [] });
    enter2();
  }, enter2 = function() {
    screen = "game";
    disp = null;
    busy = false;
    sel = -1;
    mode = "";
    sheet = null;
    undo = [];
    nbC = null;
    layer = 0;
    front = 0;
    $("menu").hidden = $("pickC").hidden = true;
    $("hud").hidden = false;
    $("end").disabled = false;
    $("end").textContent = "Turu bitir";
    rpHide = 0;
    dv = -1;
    const L = cap(me());
    calcO();
    rebuild2();
    look2(R[L].x, R[L].y, Math.max(1.35, minS()));
    hud2();
    panel2();
    asks().then(over);
  }, pick2 = function() {
    screen = "pick";
    E.newGame(0, 1, 20, 1);
    pickMe = 0;
    $("menu").hidden = true;
    $("hud").hidden = true;
    $("pickC").hidden = false;
    sel = -1;
    rebuild2();
    look2(R[3].x, R[3].y, Math.max(1, minS()));
    drawPick2();
  }, drawPick2 = function() {
    const c = pickMe, b = E.budget(c), n = E.regs(c).length;
    $("pickC").innerHTML = '<div class="mh"><h2>Ülkeni seç</h2><button class="x" data-p="back" aria-label="Geri">×</button></div><p class="note" style="margin:0">Haritada bir ülkeye dokun ya da listeden seç.</p><select id="pcs" aria-label="Ülke">'.concat(C.map((z, i) => [z.n, i]).sort((a, b2) => a[0].localeCompare(b2[0], "tr")).map(([z, i]) => '<option value="'.concat(i, '" ').concat(i === c ? "selected" : "", ">").concat(z, "</option>")).join(""), '</select><div class="hd" style="margin:0">').concat(flag(c), '<div><h2 style="font-size:21px">').concat(C[c].n, "</h2><p>").concat(diffT(c), '</p></div></div><div class="meter"><span>Ekonomi</span><i><u style="width:').concat(E.eco0[c] / 21.5, '%"></u></i><span>Ordu</span><i><u style="width:').concat(C[c].m * 10, '%"></u></i><span>Petrol</span><i><u style="width:').concat(C[c].o * 10, '%"></u></i></div><p class="note" style="margin:0">').concat(n, " bölge, tur başı ").concat(b.inc, " para, ").concat(b.oil, ' petrol</p><h4 style="margin:0">Zorluk</h4><div class="seg">').concat(DN.map((d, i) => '<button data-p="d:'.concat(i, '" class="').concat(opt.d === i ? "on" : "", '">').concat(d, "</button>")).join(""), '</div><h4 style="margin:0">Hedef</h4><div class="seg">').concat(GOALS.map(([g, t], i) => '<button data-p="g:'.concat(i, '" class="').concat(opt.g === i ? "on" : "", '">').concat(t, "<small>").concat(E.goalN(c, g), " bölge</small></button>")).join(""), '</div><button class="btn main" data-p="go" style="flex:none">Oyunu başlat</button>');
  }, boot2 = function(d) {
    menu2();
    if (d && d.g && slots()[d.g - 1]) load2(d.g);
    requestAnimationFrame(frame2);
    initCloud();
  };
  var noise = noise2, tone = tone2, addRing = addRing2, onEdge = onEdge2, rebuild = rebuild2, size = size2, clamp = clamp2, look = look2, colr = colr2, drawBase = drawBase2, rr = rr2, labels = labels2, curve = curve2, arrow = arrow2, overlay = overlay2, alarms = alarms2, fights = fights2, route = route2, hd = hd2, boom = boom2, frame = frame2, hit = hit2, tap = tap2, select = select2, calcT = calcT2, show = show2, stat = stat2, bar = bar2, fightBar = fightBar2, panel = panel2, tipFor = tipFor2, toast = toast2, openSheet = openSheet2, fillS = fillS2, lossT = lossT2, drawSheet = drawSheet2, res = res2, doUndo = doUndo2, after = after2, play = play2, act = act2, legend = legend2, cephe = cephe2, topla = topla2, rapor = rapor2, hud = hud2, modal = modal2, logT = logT2, logs = logs2, unitCard = unitCard2, city = city2, eco = eco2, trade = trade2, armies = armies2, provs = provs2, archive = archive2, threatInfo = threatInfo2, tech = tech2, stats = stats2, firms = firms2, diplo = diplo2, toastBox = toastBox2, peace = peace2, save = save2, menu = menu2, load = load2, enter = enter2, pick = pick2, drawPick = drawPick2, boot = boot2;
  const $ = (i) => document.getElementById(i), M = window.MAP, { R, C, N, K, UN, BD, TC, NU, NG, Z } = E, cv = $("map"), cx = cv.getContext("2d");
  const lsG = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }, lsS = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
    }
  }, lsD = (k) => {
    try {
      localStorage.removeItem(k);
    } catch (e) {
    }
  };
  const calmMotion = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fmt = (n) => Math.round(n).toLocaleString("tr-TR"), sg = (n) => (n >= 0 ? "+" : "") + fmt(n), cl = (n) => n >= 0 ? "pos" : "neg";
  const DN = ["Kolay", "Normal", "Zor"], GOALS = [[10, "Kısa"], [23, "Orta"], [48, "Uzun"], [0, "Hâkimiyet"]];
  let sel = -1, mode = "", view = { x: 0, y: 0, s: 1 }, disp = null, sound = lsG("misak.ses") !== "0", layer = 0, screen = "menu", slot = 1, undo = [], busy = false, fx = [], sheet = null, seenNews = 0, pickMe = 0, opt = { d: 1, g: 1 }, targets = /* @__PURE__ */ new Map(), skip = false;
  const S = () => E.S, me = () => S().me, own = (r) => (disp || S().own)[r];
  const flag = (c, s) => '<i class="fl '.concat(s || "", '" style="background-position:').concat(c % 9 / 8 * 100, "% ").concat(Math.floor(c / 9) / 6 * 100, '%"></i>');
  const SW = '<svg class="si" viewBox="0 0 24 24"><path d="M21 3h-5L7 13l4 4L21 8zM5 13l6 6-2 2-3-3-3 3-1-1 3-3-3-3z"/></svg>', SH = '<svg class="si" viewBox="0 0 24 24"><path d="M12 2 3 5v7c0 5 4 8 9 10 5-2 9-5 9-10V5z"/></svg>';
  const n1 = (v) => (Math.round(v * 10) / 10).toLocaleString("tr-TR");
  const HP = '<svg class="si hp" viewBox="0 0 24 24"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/></svg>';
  const pw = (i, c, h) => i < NG ? '<span class="pw">'.concat(SW).concat(n1(E.uA(c, i)), " ").concat(SH).concat(n1(E.uD(c, i))).concat(h ? " " + HP + UN[i].h : "", "</span>") : '<span class="pw">'.concat(i === 6 ? "Durdurur" : i === 9 ? "Yok eder" : "Vuruş " + E.HIT[i], "</span>");
  const SN = ["Piyade", "Motorlu", "Komando", "Hafif tank", "Orta tank", "Ağır tank", "Uçaksavar", "Uçak", "Füze", "Atom"], GL = [0, 0, 0, 1, 1, 1, 3, 2, 4, 4];
  const spr = (i) => '<i class="sp" style="background-position:'.concat(i / 13 * 100, '% 0"></i>');
  let ac = null;
  const au = () => {
    if (!sound) return null;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
    } catch (e) {
      ac = null;
    }
    return ac;
  };
  let nb = null;
  const snd = { tap() {
    tone2(520, 0.06, 0.05);
  }, boom() {
    noise2(0.9, 900, 60, 0.5);
    tone2(55, 0.5, 0.3, 0, "sine");
  }, jet() {
    noise2(1.1, 500, 3200, 0.18, "bandpass");
  }, mis() {
    noise2(0.8, 2400, 500, 0.2, "bandpass");
    noise2(0.9, 700, 50, 0.55, "lowpass", 0.55);
  }, march() {
    for (let i = 0; i < 4; i++) noise2(0.07, 1500, 500, 0.12, "lowpass", i * 0.13);
  }, paper() {
    noise2(0.16, 5e3, 2500, 0.12, "highpass");
    noise2(0.2, 4e3, 2e3, 0.1, "highpass", 0.12);
  }, coin() {
    tone2(880, 0.09, 0.07);
    tone2(1320, 0.14, 0.07, 0.07);
  }, build() {
    noise2(0.06, 2500, 900, 0.2, "bandpass");
    noise2(0.06, 2500, 900, 0.2, "bandpass", 0.16);
  }, turn() {
    tone2(196, 0.3, 0.12, 0, "sine");
    tone2(294, 0.4, 0.1, 0.1, "sine");
  }, win() {
    [392, 494, 587, 784].forEach((f, i) => tone2(f, 0.4, 0.12, i * 0.14));
  }, bad() {
    tone2(160, 0.25, 0.12, 0, "sawtooth");
  } };
  const arcs = M.arcs;
  const polyPath = (ps) => {
    const p = new Path2D();
    for (const q of ps) for (const r of q) addRing2(p, r);
    return p;
  };
  const RP = R.map((r) => polyPath(r.p)), BP = polyPath(M.back);
  const lin = (L) => {
    const p = new Path2D();
    for (const a of L) {
      p.moveTo(a[0] / 10, a[1] / 10);
      for (let k = 2; k < a.length; k += 2) p.lineTo(a[k] / 10, a[k + 1] / 10);
    }
    return p;
  };
  const rivers = lin(M.rivers), lakes = lin(M.lakes);
  const users = arcs.map(() => []);
  R.forEach((r, i) => r.p.forEach((q) => q.forEach((g) => g.forEach((a) => users[a >= 0 ? a : ~a].push(i)))));
  M.back.forEach((q) => q.forEach((g) => g.forEach((a) => users[a >= 0 ? a : ~a].push(-1))));
  const arcPath = (p, i) => {
    const a = arcs[i];
    p.moveTo(a[0] / 10, a[1] / 10);
    for (let k = 2; k < a.length; k += 2) p.lineTo(a[k] / 10, a[k + 1] / 10);
  };
  const coastP = new Path2D();
  users.forEach((u, i) => {
    if (u.length === 1 && onEdge2(i) === false) arcPath(coastP, i);
  });
  let bIn, bCo, bMe, cLab = [];
  let W = 0, H = 0, dpr = 1, dirty = true, base = document.createElement("canvas"), bx = base.getContext("2d"), bv = null, lastR = 0, cost = 0, gest = false, need = true;
  const rel = new Image();
  rel.onload = () => {
    dirty = need = true;
  };
  rel.src = "img/relief.jpg";
  const icons = new Image();
  icons.onload = () => {
    need = true;
  };
  icons.src = "img/icons.png";
  const minS = () => Math.max(W / M.w, H / M.h);
  const toS = (x, y) => [(x - view.x) * view.s, (y - view.y) * view.s];
  const mix = (h, t, f) => {
    const a = parseInt(h.slice(1), 16), b = parseInt(t.slice(1), 16);
    let o = 0;
    for (const s of [16, 8, 0]) o |= Math.round((a >> s & 255) * (1 - f) + (b >> s & 255) * f) << s;
    return "#" + o.toString(16).padStart(6, "0");
  };
  const toned = (c) => {
    const a = parseInt(c.slice(1), 16), v = [a >> 16, a >> 8 & 255, a & 255], g = (v[0] + v[1] + v[2]) / 3, h = (k, l) => "#" + v.map((x, i) => Math.round((x * k + g * (1 - k)) * l[i]).toString(16).padStart(2, "0")).join("");
    return [h(0.9, [0.93, 0.93, 0.93]), h(0.55, [0.78, 0.77, 0.7])];
  };
  const TON = C.map((c) => toned(c.col)), sm = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  let dv = -1;
  const pov = () => dv >= 0 && E.alive(dv) ? dv : me();
  const acc2 = (a, b) => E.access(a, b) || E.access(b, a);
  const relCol = (c) => {
    const m = pov();
    if (c === m) return "#f1ead3";
    if (E.atWar(c, m)) return "#8f1c14";
    if (E.ally(c, m)) return "#1f5fd6";
    if (acc2(c, m)) return "#8878a3";
    const v = Math.max(-60, Math.min(60, E.rel(c, m)));
    return v >= 0 ? mix("#e3c84f", "#56a341", v / 60) : mix("#e3c84f", "#d2452c", -v / 60);
  };
  let hpat = null;
  const hatch = (g) => {
    if (hpat) return hpat;
    const c = document.createElement("canvas");
    c.width = c.height = 12;
    const x = c.getContext("2d");
    x.strokeStyle = "rgba(70,30,8,.5)";
    x.lineWidth = 1.5;
    x.beginPath();
    for (const d of [-12, 0, 12]) {
      x.moveTo(d - 1, 13);
      x.lineTo(d + 13, -1);
    }
    x.stroke();
    return hpat = g.createPattern(c, "repeat");
  };
  const GOLD = "#e6b533", FRC = ["#c93a28", "#e8a127", "#5e9a3c"];
  let front = 0, frM = /* @__PURE__ */ new Map();
  const IC = ["M13 2a2.500 2.500 0 1 1-.1 0zM9 8h7l1 2h6v2h-6l-2 3 1 8h-3l-2-6-2 6H6l2-9-2 1V9z", "M2 14h18l2 3-2 4H4l-2-3zM6 9h8l1 1.500h8V12h-8v1H5z", "M22 12 9 9 5 3H3l2 7-3 2 3 2-2 7h2l4-6 13-3z", "M3 18h18v3H3zM5 16 14 5l3 2-9 10zM10 17l8-9 2 2-7 8z", "M12 1c3 3 3 6 3 13l3 4v3H6v-3l3-4c0-7 0-10 3-13z"].map((p) => new Path2D(p));
  const SHP = new Path2D("M12 2 3 5v7c0 5 4 8 9 10 5-2 9-5 9-10V5z");
  const nbOf = () => {
    const m = me(), o = /* @__PURE__ */ new Set();
    for (const r of E.regs(m)) for (const y of [...R[r].adj, ...R[r].sea]) o.add(y);
    return o;
  };
  let nbC = null;
  let hitU = [], rank = 0;
  const mw = {};
  const tw = (g, t) => mw[g.font + t] || (mw[g.font + t] = g.measureText(t).width);
  const sp1 = (t, c) => t.toLocaleUpperCase("tr").split("").join(c);
  const HTP = new Path2D("M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z");
  let fgV = [], fgH = [];
  let ordV = [], avl = [];
  const mkV = (o) => {
    const p = o.k === "mv" ? E.path(me(), o.at, o.to) : [o.to];
    return p && p.length ? { ...o, p } : null;
  };
  let vis = null;
  const seen = (r) => !vis || !!vis[r];
  const knows = (c) => c === me() || E.ally(c, me()) || E.spying(c);
  const calcO = () => {
    vis = E.vision();
    frM = S().own.includes(me()) ? E.front() : /* @__PURE__ */ new Map();
    fgV = Object.keys(S().bt).map(Number).filter(seen).map((r) => {
      const q = E.stat(r), b = S().bt[r], d = S().own[r];
      return { r, P: b.P, mine: d === me() || b.P.some((p) => p.c === me()), dm: d === me(), hp: Math.max(0.03, Math.min(1, q.h / Math.max(1, b.H || q.H))), f: E.forecast(b.P[0].c, Z(), r) };
    });
    ordV = S().ord.map(mkV).filter(Boolean);
    avl = R.map((_, r) => S().own[r] === me() ? E.avail(r) : [0]);
  };
  const draftV = () => {
    const k = sheet.k;
    if (!E.sum(sheet.u)) return null;
    return mkV({ k: k === "move" ? "mv" : k, at: sel, to: sheet.t, u: sheet.u });
  };
  if (!window.PointerEvent) for (const [a, b] of [["touchstart", "pointerdown"], ["touchmove", "pointermove"], ["touchend", "pointerup"], ["touchcancel", "pointercancel"]]) cv.addEventListener(a, (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const v = new Event(b);
      v.pointerId = t.identifier;
      v.clientX = t.clientX;
      v.clientY = t.clientY;
      cv.dispatchEvent(v);
    }
  }, { passive: false });
  const ptr = /* @__PURE__ */ new Map();
  let moved = 0, pin = null, vel = null;
  cv.addEventListener("pointerdown", (e) => {
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {
    }
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) moved = 0;
    else moved = 99;
    pin = null;
    gest = true;
    if (busy) skip = true;
  });
  cv.addEventListener("pointermove", (e) => {
    const p = ptr.get(e.pointerId);
    if (!p) return;
    const q = [e.clientX, e.clientY];
    if (ptr.size === 1) {
      moved += Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (moved > 8) {
        view.x -= (q[0] - p[0]) / view.s;
        view.y -= (q[1] - p[1]) / view.s;
        clamp2();
        dirty = need = true;
      }
    }
    ptr.set(e.pointerId, q);
    if (ptr.size >= 2) {
      const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (pin) {
        const wx = view.x + pin.x / view.s, wy = view.y + pin.y / view.s;
        view.s *= d / pin.d;
        view.s = Math.max(minS(), Math.min(7, view.s));
        view.x = wx - mx / view.s;
        view.y = wy - my / view.s;
        clamp2();
        dirty = need = true;
      }
      pin = { d, x: mx, y: my };
    }
  });
  const up = (e) => {
    if (!ptr.has(e.pointerId)) return;
    ptr.delete(e.pointerId);
    pin = null;
    if (!ptr.size) {
      gest = false;
      dirty = need = true;
      if (moved <= 8 && e.type === "pointerup") tap2(e.clientX, e.clientY);
    }
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    const wx = view.x + e.clientX / view.s, wy = view.y + e.clientY / view.s;
    view.s = Math.max(minS(), Math.min(7, view.s * Math.exp(-e.deltaY * 16e-4)));
    view.x = wx - e.clientX / view.s;
    view.y = wy - e.clientY / view.s;
    clamp2();
    dirty = need = true;
  }, { passive: false });
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  let pv = "seh";
  const sheetT = () => sheet && sheet.t !== void 0;
  const P = $("panel");
  P.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b || b.disabled || busy) return;
    const [a, x, y] = b.dataset.a.split(":");
    act2(a, x, y);
  });
  let half0 = 0;
  const V = (k) => SV[k] || "";
  const strong = (u) => {
    let b = 0, p = -1;
    for (let k = 0; k < NU; k++) if (u[k] * UN[k].p > p) {
      p = u[k] * UN[k].p;
      b = k;
    }
    return b;
  };
  const cmd = (k, ic, t, on, dis) => '<button data-a="'.concat(k, '" class="').concat(on ? "on" : "", '" ').concat(dis ? "disabled" : "", ">").concat(V(ic), "<span>").concat(t, "</span></button>");
  const cards = (u, q, c) => {
    const L = UN.map((n, i) => i).filter((i) => u[i] || q[i]);
    return L.length ? '<div class="uc">'.concat(L.map((i) => '<button class="cell" data-a="unit:'.concat(i, '" aria-label="').concat(UN[i].n, ' bilgisi">').concat(spr(i), "<b>").concat(u[i]).concat(q[i] ? "<em>+".concat(q[i], "</em>") : "", "</b>").concat(pw(i, c), "</button>")).join(""), "</div>") : '<p class="note bos">Bu bölgede birlik yok</p>';
  };
  const ls = (L) => '<div class="ls">'.concat(L.map(([a, b, c]) => "<p><span>".concat(a, '</span><b class="').concat(c || "", '">').concat(b, "</b></p>")).join(""), "</div>");
  const hbar = (h, H2, k) => '<div class="hb '.concat(k || "", '"><i><u style="width:').concat(Math.max(0, Math.min(100, h / Math.max(1, H2) * 100)), '%"></u></i><b>').concat(HP).concat(Math.round(h), "</b></div>");
  let toastT = 0;
  const sld = (i, v, mx, at) => '<div class="sl"><span>'.concat(spr(i), "<b>").concat(SN[i], "</b></span><button ").concat(at, '="dn:').concat(i, '" aria-label="Azalt">−</button><input type="range" id="sl').concat(i, '" min="0" max="').concat(mx, '" value="').concat(v, '" ').concat(at === "data-a" ? "data-s" : "data-i", '="').concat(i, '" aria-label="').concat(UN[i].n, ' sayısı"><button ').concat(at, '="up:').concat(i, '" aria-label="Artır">+</button><output id="so').concat(i, '">').concat(v, "</output></div>");
  const FI = (i) => $("sl" + i);
  P.addEventListener("input", (e) => {
    const i = e.target.dataset.s;
    if (i === void 0 || !sheet) return;
    sheet.u[i] = +e.target.value;
    res2();
  });
  const okU = (i) => sheet.k === "air" ? i === 7 : sheet.k === "mis" ? i === 8 : sheet.k === "nuk" ? i === 9 : !sheet.host || i < NG;
  const keep = () => {
    const s = S(), { news, hist, ...r } = s;
    undo.push(JSON.stringify({ r, nl: news.length, hl: hist.length }));
    if (undo.length > 25) undo.shift();
  };
  const warText = (c) => {
    const m = me(), A = E.allies(c).filter((x) => x !== m && !E.atWar(x, m)), B = A.filter((x) => !E.ally(x, m)), O = A.filter((x) => E.ally(x, m)), T = E.treaty(c, m);
    const tl = (x) => {
      const z = E.budget(m).P.TR.find((z2) => z2.b === x);
      return z && z.v >= 1 ? Math.round(z.v) : 0;
    }, P2 = E.patron(c), kn = knows(c), q = E.power(c) / Math.max(1, E.power(m));
    return "".concat(E.patron(m) === c ? '<p class="warn">Bu ülke seni koruyor. Saldırırsan koruman biter.</p>' : "").concat(P2 >= 0 && P2 !== m ? '<p class="warn"><b>'.concat(C[c].n, " ").concat(E.ek(P2, "in"), " koruması altında.</b> Saldırırsan ").concat(C[P2].n, " sana yaptırım uygular").concat(tl(P2) ? ", her tur " + tl(P2) + " para kaybedersin" : "", ". Savaşa da girebilir.</p>") : "").concat(tl(c) ? "<p>Bu ülkeyle ticaretin de durur: her tur −".concat(tl(c), " para.</p>") : "").concat(S().tr0[c] > S().tr0[m] ? '<p class="warn">'.concat(C[c].n, " bir ").concat(E.TIER[S().tr0[c]].toLocaleLowerCase("tr"), ". Tek başına girme, önce müttefik bul.</p>") : "").concat(B.length ? "<p><b>".concat(C[c].n, " yalnız değil.</b> Müttefikleri: ").concat(B.map((x) => flag(x, "s") + " <b>" + C[x].n + "</b>").join(", "), ". Onlarla da savaşa girebilirsin.</p>") : "<p>".concat(C[c].n, " ülkesinin müttefiki yok.</p>")).concat(O.length ? "<p>".concat(O.map((x) => C[x].n).join(", "), " ikinizin de müttefiki, taraf tutmayacak.</p>") : "").concat(T ? '<p class="warn">Aranızda '.concat(T.k === "ally" ? "ittifak" : "saldırmazlık", " var. Bozarsan bütün ülkelerin güveni sarsılır, Tehdit +").concat(E.TP.brk, ".</p>") : "", '<p class="note">Savaş açmak Tehdit değerini +').concat(E.TP.war, " artırır.</p>");
  };
  const askWar = (c) => {
    snd.bad();
    return modal2(mh(E.ek(c, "e") + " savaş") + '<div class="hd">'.concat(flag(c), "<div><h2>").concat(C[c].n, "</h2><p>").concat(E.regs(c).length, " bölge, ilişkiniz ").concat(E.rel(c, me()), '</p></div></div><div class="wt">').concat(warText(c), '</div><p><b>Emin misin?</b></p><div class="fx"><button class="btn red" data-m="y">Savaş ilan et</button><button class="btn" data-m="x">Vazgeç</button></div>')).then((v) => v === "y");
  };
  $("leg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-l]");
    if (!b || busy) return;
    snd.tap();
    if (b.dataset.l === "me") {
      dv = -1;
      legend2();
      rebuild2();
      dirty = need = true;
    } else diplo2(pov());
  });
  let frI = 0;
  const pushOrd = (L) => {
    keep();
    S().ord.push(...L);
    snd.march();
    after2();
  };
  $("cep").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-c]");
    if (!b || b.disabled || busy) return;
    snd.tap();
    const a = b.dataset.c;
    if (a === "x") {
      front = 0;
      after2();
      return;
    }
    if (a === "n") {
      const L = [...frM].filter(([, q2]) => q2.lv < 2).sort((x, y) => x[1].lv - y[1].lv || y[1].need - x[1].need).map((x) => x[0]);
      if (L.length) goTo(L[frI++ % L.length], 0);
      return;
    }
    const q = E.reinforce();
    if (!q.o.length) return toast2("Gönderilecek boş ordu yok. İçerideki bölgelerde asker bas ya da zayıf sınırda üretim yap");
    pushOrd(q.o);
    const t = q.o.reduce((n, o) => n + E.sum(o.u), 0);
    toast2(q.o.length + " ordu, " + t + " birlik zayıf sınırlara yola çıktı");
  });
  let rpHide = 0;
  $("rapor").addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]");
    if (!b || busy) return;
    snd.tap();
    if (b.dataset.r === "x") {
      rpHide = S().turn;
      rapor2();
    } else if (b.dataset.r === "log") logs2();
    else goTo(+b.dataset.r, 1);
  });
  const unread = () => S().news.filter((n) => !n.r && (n.imp > 0 || n.c.includes(me()))).length;
  const sv = (d) => '<svg viewBox="0 0 24 24">'.concat(d, "</svg>"), SV = { fb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 21V10l5 3v-3l5 3V4h4v7l4 2v8zM7 17h2M12 17h2M17 17h1"/></svg>', set: sv('<circle cx="12" cy="12" r="3.200"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="6.500"/>'), dip: sv('<circle cx="12" cy="8" r="3"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/><path d="M6 20c0-5 2-7 6-7s6 2 6 7M2 18c0-3 1-4 3-4M22 18c0-3-1-4-3-4"/>'), tech: sv('<path d="M9 2h6M10 2v7L4 19c-1 2 0 3 2 3h12c2 0 3-1 2-3L14 9V2M7 15h10"/>'), lay: sv('<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>'), ge: sv('<path d="M9 6 4 11l5 5M4 11h10a6 6 0 0 1 6 6v2"/>'), ga: sv('<path d="M3 5h14v14H5a2 2 0 0 1-2-2zM17 9h4v8a2 2 0 0 1-4 0M6 9h8M6 12.500h8M6 16h5"/>'), ti: sv('<path d="M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18"/>'), or: sv('<path d="M12 2v14M9 16h6M12 16v5M6 5C2 10 3 16 8 20M18 5c4 5 3 11-2 15"/>'), li: sv('<circle cx="5" cy="6" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><path d="M10 6h11M10 12h11M10 18h11"/>'), yu: sv('<path d="M3 9c8-3 14 0 16 8M20 10v8h-8"/>'), sa: sv('<path d="m13 2-7 11h6l-2 9 8-12h-6z"/>'), bo: sv('<path d="M3 12h6l9-7M9 12l9 7M13 4h6v6M13 20h6v-6"/>'), uc: sv('<path d="M22 12 9 9 5 3H3l2 7-3 2 3 2-2 7h2l4-6z"/>'), fu: sv('<path d="M12 2c3 3 3 6 3 12l3 4H6l3-4c0-6 0-9 3-12zM12 18v4"/>'), kl: sv('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), at: sv('<circle cx="12" cy="12" r="2"/><path d="M12 2a10 10 0 0 1 8.700 5l-5.200 3M20.700 17A10 10 0 0 1 12 22v-6M3.300 17a10 10 0 0 1 0-10l5.200 3"/>'), ce: sv('<path d="M12 2 4 5v6c0 5 3.500 8.500 8 11 4.500-2.500 8-6 8-11V5zM12 8v5M12 16.500v.01"/>'), tp: sv('<path d="M12 12 4 4M4 9V4h5M12 12l8-8M15 4h5v5M12 12l-8 8M4 15v5h5M12 12l8 8M20 15v5h-5" transform="rotate(180 12 12)"/><circle cx="12" cy="12" r="2.500"/>'), du: sv('<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>') };
  $("bFront").innerHTML = V("ce");
  $("bFront").title = "Cephe";
  $("bFront").setAttribute("aria-label", "Cephe");
  $("bFront").onclick = () => {
    if (busy) return;
    snd.tap();
    front ^= 1;
    if (layer) {
      layer = 0;
      dv = -1;
    }
    sel = -1;
    mode = "";
    sheet = null;
    P.hidden = true;
    after2();
    if (front) toast2("Kırmızı sınır tehlikede, sarı zayıf, yeşil güvenli");
  };
  $("bSet").innerHTML = SV.set;
  $("bLay").innerHTML = SV.lay;
  $("undo").innerHTML = SV.ge;
  for (const [i, t] of [["bNews", "Gazete"], ["bDip", "Diplomasi"], ["bTrade", "Ticaret"], ["bFirm", "Şirketler"], ["bArmy", "Ordularım"], ["bProv", "Bölgelerim"], ["bTech", "Araştırma"], ["bMe", "Dünya sıralaması"], ["bLay", "Diplomasi haritası"], ["bSet", "Ayarlar"], ["undo", "Geri al"]]) {
    $(i).title = t;
    $(i).setAttribute("aria-label", t);
  }
  $("undo").onclick = () => !busy && doUndo2();
  $("end").onclick = () => endTurn();
  for (const [i, f] of [["bNews", () => archive2()], ["bDip", () => diplo2()], ["bTrade", () => trade2()], ["bFirm", () => firms2()], ["bArmy", () => armies2()], ["bProv", () => provs2()], ["bTech", () => tech2()], ["bSet", () => settings()], ["threat", () => threatInfo2()], ["bMe", () => stats2()], ["rMon", () => eco2("p")], ["rOil", () => eco2("o")], ["rStl", () => eco2("s")], ["rMpw", () => eco2("i")], ["rSup", () => eco2("h")]]) $(i).onclick = () => {
    if (!busy) {
      snd.tap();
      f();
    }
  };
  $("bLay").onclick = () => {
    layer ^= 1;
    front = 0;
    calcO();
    dv = -1;
    if (layer) {
      sel = -1;
      mode = "";
      sheet = null;
      P.hidden = true;
    }
    snd.tap();
    hud2();
    toast2(layer ? "Bir ülkeye dokun, dünyayı onun gözünden gör" : "Normal harita");
    dirty = need = true;
  };
  const goTo = (r, o) => {
    if (layer) {
      layer = 0;
      dv = -1;
      hud2();
    }
    select2(r, o);
    look2(R[r].x, R[r].y, Math.max(view.s, 1.7));
  };
  let onBox = null;
  const box = $("box");
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]");
    if (b && !b.disabled && onBox) {
      snd.tap();
      const [x, y] = b.dataset.m.split(":");
      onBox(x, y, b);
    }
  });
  box.addEventListener("input", (e) => {
    const b = e.target.closest("[data-i]");
    if (b && onBox) onBox("in", b.dataset.i, b);
  });
  $("modal").addEventListener("click", (e) => {
    if (e.target.id === "modal" && onBox && box.dataset.lock !== "1" && box.querySelector("[data-m=x]")) onBox("x");
  });
  const uS = (u) => u ? u.map((n, i) => n ? n + " " + UN[i].n.toLocaleLowerCase("tr") : "").filter(Boolean).join(", ") : "";
  const mh = (t) => '<div class="mh"><h2>'.concat(t, '</h2><button class="x" data-m="x" aria-label="Kapat">×</button></div>');
  const newspaper = (L) => {
    snd.paper();
    L.forEach((n) => n.r = 1);
    if (screen === "game") hud2();
    const a = L[0];
    return modal2("<header><b>Dünya Haberleri</b><small><span>".concat(E.date(a.t), "</span><span>Tur ").concat(a.t, "</span></small></header><h2>").concat(a.h, '</h2><img src="img/').concat(a.k, '.jpg" alt=""><p class="tx">').concat(a.x, "</p>").concat(L.length > 1 ? "<ul>".concat(L.slice(1, 5).map((n) => "<li>".concat(n.h, "</li>")).join(""), "</ul>") : "", '<div class="fx"><button class="btn main" data-m="x">Devam</button></div>'), "np");
  };
  const TI = { k1: 1, k2: 0, k3: 2, k4: 10, k5: 3, z1: 12, z2: 4, z3: 4, z4: 5, z5: 5, h1: 6, h2: 13, h3: 7, h4: 8, h5: 9, e1: 10, e2: 11, e3: 10, e4: 12, e5: 11 };
  const n2 = (v) => v < 10 ? n1(Math.round(v * 10) / 10) : fmt(Math.round(v));
  const SI = ['<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M10.500 5h3M11 18.500h2"/>', '<path d="M3 15l2-5q1-2 3-2h6l4 4h2q1 0 1 1v3H3z"/><circle cx="7.500" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>', '<path d="M12 3v18M3 12l9-3 9 3M8 20l4-2 4 2"/>', '<path d="M8 4L3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4q-4 3-8 0z"/>', '<path d="M12 21V8M12 12q-5 0-5-5 5 0 5 5zM12 12q5 0 5-5-5 0-5 5zM12 18q-5 0-5-5 5 0 5 5zM12 18q5 0 5-5-5 0-5 5z"/>', '<path d="M9 3h6M10 3v5L5 18q-1 3 2 3h10q3 0 2-3L14 8V3M7.500 14h9"/>'].map((x) => '<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.concat(x, "</svg>"));
  let jtS = null;
  async function asks() {
    const s = S();
    while (s.ask.length) {
      const q = s.ask.shift(), a = q.a, m = me();
      if (!E.alive(a) || !E.alive(m)) continue;
      if (q.k === "ally") {
        if (!E.ally(a, m) || E.atWar(q.b, m) || !E.alive(q.b)) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>Müttefikin saldırıya uğradı</h2></div></div><p>").concat(C[q.b].n, ", ").concat(E.ek(a, "e"), " savaş açtı. ").concat(C[a].n, ' senden yardım istiyor.</p><p class="note">Yardım etmezsen ittifak biter ve diğer ülkeler sana daha az güvenir.</p><div class="fx"><button class="btn red" data-m="y">Savaşa gir</button><button class="btn" data-m="n">Reddet</button></div>'));
        if (v === "y") {
          E.declare(m, q.b, "ally");
          E.addRel(m, a, 25);
        } else {
          E.endAlly(m, a);
          for (let c = 0; c < K; c++) if (c !== m) E.addRel(m, c, -5);
        }
      }
      if (q.k === "sef") {
        if (!E.atWar(a, m) || !E.sum(s.bp)) continue;
        const fn = E.sum(s.bk), v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>").concat(C[a].n, " sana savaş açtı</h2></div></div><p>Otomatik bütçen hâlâ barış düzeninde. Savaş bütçesine geçersen gelirinin %60 kadarı cepheye asker basar").concat(fn > 0 ? ", yatırım için ayrılan <b>".concat(fmt(fn), "</b> para da kasana döner") : "", '.</p><p class="note">Barış imzalanınca eski yüzdelerine kendiliğinden döner.</p><div class="fx"><button class="btn red" data-m="y">Savaş bütçesine geç</button><button class="btn" data-m="n">Aynı kalsın</button></div>'));
        if (v === "y") E.warBudget(true);
      }
      if (q.k === "sip") {
        const f = s.firms.find((f2) => f2.id === q.id);
        if (!f || f.c !== m || E.blocked(a, m)) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>").concat(C[a].n, " ").concat(E.SEC[q.s].u, " istiyor</h2></div></div><p>").concat(E.ek(a, "in"), " hükümeti <b>").concat(f.n, '</b> ile 10 turluk sipariş için kapını çaldı.</p><div class="fx"><button class="btn main" data-m="y">Tam fiyat<small>10 tur, her tur +').concat(q.v, ' para</small></button><button class="btn" data-m="i">Dost fiyatı<small>her tur +').concat(Math.round(q.v / 2), ', ilişki +18</small></button><button class="btn" data-m="n">Reddet<small>ilişki −4</small></button></div>'));
        if (v === "y" || v === "i") {
          s.ct.push({ a, id: q.id, v: v === "y" ? q.v : Math.round(q.v / 2), u: s.turn + 10 });
          if (v === "i") E.addRel(m, a, 18);
          snd.coin();
        } else E.addRel(m, a, -4);
      }
      if (q.k === "mrk") {
        const f = s.firms.find((f2) => f2.id === q.id);
        if (!f || f.c === m || E.blocked(a, m)) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>").concat(f.n, " ülkene girmek istiyor</h2></div></div><p>Halk ").concat(E.ek(a, "in"), " ").concat(E.SEC[f.s].u, ' markasını istiyor. Kabul edersen mağazalar dolar, ama paran dışarı gider.</p><div class="fx"><button class="btn main" data-m="y">Anlaş<small>destek +7, ilişki +8, 10 tur −').concat(q.v, ' para</small></button><button class="btn" data-m="n">Yerli malı kullan<small>destek −2, ilişki −4</small></button></div>'));
        if (v === "y") {
          s.ct.push({ a, id: q.id, v: -q.v, u: s.turn + 10 });
          E.addSup(m, 7);
          E.addRel(m, a, 8);
        } else {
          E.addSup(m, -2);
          E.addRel(m, a, -4);
        }
      }
      if (q.k === "koru") {
        if (E.atWar(q.b, m) || !E.alive(q.b) || s.pat[a] !== m) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>Koruduğun ülkeye saldırdılar</h2></div></div><p>").concat(C[q.b].n, ", ").concat(E.ek(a, "e"), " savaş açtı. ").concat(C[a].n, ' senden söz verdiğin korumayı istiyor.</p><p class="note">Sessiz kalırsan koruman biter, diğer ülkelerle ilişkin 5 düşer.</p><div class="fx"><button class="btn red" data-m="y">Savaşa gir</button><button class="btn main" data-m="s">Yaptırım uygula</button><button class="btn" data-m="n">Sessiz kal</button></div>'));
        if (v === "y") {
          E.declare(m, q.b, "ally");
          E.addRel(m, a, 25);
        } else if (v === "s") E.sanction(m, q.b, true);
        else {
          E.endPat(a);
          for (let c = 0; c < K; c++) if (c !== m) E.addRel(m, c, -5);
        }
      }
      if (q.k === "peace") {
        if (!E.atWar(a, m)) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>").concat(C[a].n, " barış istiyor</h2></div></div><p>").concat(q.coal ? "Tehdit değerin düştü. Cepheden ayrılmaya hazırlar." : q.mon ? "Savaşı bitirmek için sana " + fmt(q.mon) + " para ödemeyi teklif ediyorlar." : "Savaşın bugünkü sınırlarla bitmesini öneriyorlar. İşgal edilen bölgeler işgal edende kalır.", '</p><div class="fx"><button class="btn main" data-m="y">Kabul et</button><button class="btn" data-m="n">Reddet</button></div>'));
        if (v === "y") E.makePeace(a, m, { mon: -Math.min(q.mon, s.mon[a]), give: [], take: [] });
      }
      if (q.k === "offer") {
        if (E.treaty(a, m) || E.atWar(a, m)) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>").concat(C[a].n, " ").concat(q.t === "ally" ? "ittifak" : "saldırmazlık", " öneriyor</h2></div></div><p>").concat(q.t === "ally" ? "Biriniz saldırıya uğrarsa diğeri yardıma çağrılır. Ordularını topraklarından geçirebilirsin." : "İki ülke 10 tur boyunca birbirine saldırmaz.", '</p><div class="fx"><button class="btn main" data-m="y">Kabul et</button><button class="btn" data-m="n">Reddet</button></div>'));
        if (v === "y") E.pact(m, a, q.t);
        else E.addRel(m, a, -3);
      }
      if (q.k === "join") {
        if (E.atWar(a, m) || E.treaty(a, m)) continue;
        const v = await modal2('<div class="hd">'.concat(flag(a), "<div><h2>Cepheye katılır mısın?</h2></div></div><p>").concat(q.m.map((c) => C[c].n).join(", "), ", hızla büyüyen ").concat(E.ek(a, "e"), ' karşı ortak cephe kurdu. Seni de aralarında görmek istiyorlar.</p><p class="note">Katılırsan savaşa girersin, ama Tehdit değerin artmaz ve cephedeki ülkelerle ilişkin düzelir.</p><div class="fx"><button class="btn red" data-m="y">Katıl</button><button class="btn" data-m="n">Tarafsız kal</button></div>'));
        if (v === "y") {
          E.declare(m, a, "coal");
          for (const c of q.m) E.addRel(m, c, 15);
          if (s.coal[a]) s.coal[a].m.push(m);
        }
      }
    }
    after2();
    if (s.bl.length && s.bt9 !== s.turn) {
      s.bt9 = s.turn;
      toast2("Otomatik bütçe: " + s.bl.slice(0, 3).join(", ") + (s.bl.length > 3 ? " ve " + (s.bl.length - 3) + " iş daha" : ""));
    } else if (!E.sum(s.bp) && !s.bhn && s.turn > 4 && s.mon[me()] > E.budget(me()).inc * 3) {
      s.bhn = 1;
      toast2("Paran birikiyor. Üstteki paraya dokunup otomatik bütçe kurabilirsin");
    }
  }
  const TUT = [[0, "Hoş geldin", "Yıl 1936. Amacın haritada hedef sayıda bölgeye sahip olmak. Haritayı parmağınla kaydır, iki parmakla yakınlaştır. Uzakta ülkeleri, yaklaştıkça orduları ve şehirleri görürsün. Altın sarısı topraklar senin, kırmızı düşman, mavi müttefik."], [10, "Bölgeni yönet", "Başkentinde tek piyadeyle başlarsın. Toprağına dokununca altta şehir çubuğu açılır. Üretim kutusundan asker bas, sonraki tur hazır olurlar. Her bölge turda 2 birlik üretir, tank fabrikası varsa 6. İnşaat kutusundan fabrika kurup gelirini artır."], [3, "Yürü ve saldır", "Askerin resmine dokununca ordu çubuğu açılır. Yürüt ya da Saldır tuşuna bas, hedefe dokun, sayıyı çubukla seç. Emirler turu bitirince uygulanır. Aynı hedefe birkaç yerden saldırırsan güçleri birleşir. Topla tuşu boştaki orduları tek dokunuşla bir bölgeye çağırır. Soldaki kalkan tuşu zayıf sınırlarını gösterir."], [4, "Savaşlar tur tur sürer", "Her birliğin saldırısı, savunması ve canı var. Saldırıdan savunma düşülür, kalanı candan gider. Saldırın 25, savunma 10 ise her tur 15 hasar verirsin. Savunmayı aşamasan bile hasarın %20 kadarı geçer. Bir bölge en az 2 tur dayanır. Çapraz kılıç işaretine dokunup savaşı izle, takviye gönder ya da geri çekil."], [2, "İşgal ve barış", "Aldığın bölge barışa kadar işgal altındadır, haritada çizgili görünür. Orada asker basamazsın ve gelirin yarısı gelir. Barış imzalayınca ya da ülke teslim olunca senin olur. Topraklarının yarısını kaybeden ve ordusu ezilen ülke teslim olur, hedefe de o zaman sayılır."], [8, "Araştırma", "Oyun piyade ve hafif tankla başlar. Komando, orta ve ağır tank, uçak, füze ve en sonda atom bombası araştırmayla açılır. Laboratuvar araştırmayı hızlandırır."], [11, "Dört kaynak", "Para, petrol, çelik ve insan gücü. Üstteki kaynağa dokununca neyin artırıp neyin azalttığını satır satır görürsün. Tank çelik ister, piyade insan ister, ölen asker geri gelmez. Haritada damla petrol, külçe çelik bölgesidir. Vergiyi artırırsan para gelir ama halk desteği düşer."], [10, "Petrol ve adalar", "Tank ve uçaklar petrol yakar. Petrol biterse yarı güçle savaşırlar, soldaki ticaret tuşundan petrol alabilirsin. Kıbrıs, İngiltere ve Girit gibi adalara haritadaki kesikli geçiş çizgisinden yürürsün."], [13, "Süper güç yolu", "Dünya eşit değil. Rusya, Almanya, İngiltere ve Fransa senden kat kat zengin. Önce ticaretle ve korumasız küçük komşularla büyü, büyüklerin karşısına müttefikle çık. Gelirinin bir kısmı büyük ülkelerle ticaretten gelir: seni tehlikeli bulurlarsa yaptırım uygularlar. Ülke adına dokununca süper güç olmana ne kaldığını görürsün."], [10, "Şirketler ve pazar savaşı", "Soldaki fabrika tuşundan şirket kur: telefon, otomobil, savunma sanayisi, tekstil, gıda, ilaç. Ar-Ge çoğu zaman az ilerletir, düşük ihtimalle markan tutar ve dünyaya satılır. İhracatın ithalatını geçerse ek kazanç gelir. Savunma şirketin geliştikçe ordun ucuzlar. Yaptırım markana o pazarı kapatır."], [10, "Otomatik bütçe", "Her tur tek tek para harcamak zorunda değilsin. Üstteki paraya dokun, Otomatik bütçe sekmesinden gelirinin ne kadarı sanayiye, Ar-Ge şirketlerine, bilime, nüfusa ve orduya gitsin seç. Gerisi kendiliğinden yürür."], [6, "Tehdit çubuğu", "Üst üste fetih yaparsan Tehdit artar. 100 olunca ülkeler senin hakkında toplanır, sonra birlikte savaş açarlar. Bir süre durursan düşer. Diplomasiden elçi gönderip ilişkiyi bedava geliştirebilir, geçiş izni alabilirsin. Başka ülkelerin ordularını sadece sınırında görürsün, uzağı görmek için casus gönder."]];
  async function tutorial() {
    for (let i = 0; i < TUT.length; i++) {
      const [k, h, t] = TUT[i];
      const v = await modal2('<div class="tut">'.concat(spr(k), "<div><h2>").concat(h, '</h2><p style="font-size:17px">').concat(t, '</p></div></div><div class="fx"><button class="btn" data-m="').concat(i ? "b" : "x", '">').concat(i ? "Geri" : "Geç", '</button><button class="btn main" data-m="n">').concat(i < TUT.length - 1 ? "Devam, " + (i + 1) + " / " + TUT.length : "Başla", "</button></div>"));
      if (v === "x") break;
      if (v === "b") i -= 2;
    }
    lsS("misak3.tut", "1");
  }
  async function settings() {
    const v = await modal2(mh("Menü") + '<div style="display:grid;gap:10px"><button class="btn" data-m="s">Ses: '.concat(sound ? "açık" : "kapalı", '</button><button class="btn" data-m="t">Nasıl oynanır</button><button class="btn" data-m="a">Haber arşivi</button><button class="btn" data-m="l">Kayıt defteri</button><button class="btn main" data-m="q">Ana sayfaya dön</button></div><p class="note" style="margin-top:12px">Oyun her hamlede ').concat(cloud ? "bu cihaza, her tur başında da hesabına" : "bu cihaza", " kaydedilir.</p>"));
    if (v === "s") {
      sound = !sound;
      lsS("misak.ses", sound ? "1" : "0");
      snd.tap();
      settings();
    }
    if (v === "t") tutorial();
    if (v === "a") archive2();
    if (v === "l") logs2();
    if (v === "q") {
      save2(true);
      menu2();
    }
  }
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  let maasT = 0;
  async function endTurn() {
    if (busy || !$("modal").hidden) return;
    const s = S();
    if (maasT !== s.turn && E.cashEnd() < 0) {
      maasT = s.turn;
      const b = E.budget(s.me), v = await modal2(mh("Maaşlara para yetmiyor") + "<p>Kasanda <b>".concat(fmt(s.mon[s.me]), '</b> para var, bu tur <b class="neg">').concat(sg(b.net), '</b> yazacak.</p><p class="note">').concat(s.late[s.me] ? "Geçen ay da ödeyemedin. Bu ay askerler dağılacak." : "İlk ay sadece uyarı alırsın, ikinci ayda askerler dağılır.", '</p><div class="fx"><button class="btn main" data-m="e">Ekonomiyi aç</button><button class="btn" data-m="y">Yine de turu bitir</button></div>'));
      if (v === "e") return eco2("p");
      if (v !== "y") {
        maasT = 0;
        return;
      }
    }
    busy = true;
    skip = false;
    sel = -1;
    mode = "";
    sheet = null;
    undo = [];
    panel2();
    $("tip").hidden = true;
    $("end").disabled = $("undo").disabled = true;
    $("rapor").hidden = $("cep").hidden = true;
    $("end").textContent = "Bekle...";
    snd.turn();
    disp = s.own.slice();
    const L0 = s.news.length ? s.news[s.news.length - 1] : null, m = s.me, near = /* @__PURE__ */ new Set([m, ...E.neighC(m), ...E.foes(m), ...E.allies(m)]);
    dirty = need = true;
    await wait(30);
    E.endTurn();
    const st = S();
    const mvs = st.ev.filter((e) => e.k === "mv" && e.c === m);
    let ev = st.ev.filter((e) => !["mv", "go"].includes(e.k) && (e.c === m || e.d === m && !e.n) && e.st !== 2);
    const mine = ev.filter((e) => e.d === m || e.c === m);
    if (ev.length > 9) ev = ev.filter((e) => mine.includes(e)).slice(0, 14).concat(ev.filter((e) => !mine.includes(e)).slice(0, Math.max(0, 9 - mine.length)));
    if (mvs.length && !skip) {
      fx.push(...mvs.map((e) => ({ ...e, t0: performance.now(), d: 700 })));
      need = true;
      if (sound) snd.march();
      await wait(600);
    }
    for (const e of ev) {
      if (skip) break;
      const [x, y] = toS(R[e.t].x, R[e.t].y);
      if (x < 80 || y < 90 || x > W - 60 || y > H - 90) look2(R[e.t].x, R[e.t].y);
      for (const z of st.ev) if (z !== e && z.k === "atk" && z.n && z.c === e.c && z.t === e.t) fx.push({ ...z, good: true, t0: performance.now(), d: 1e3 });
      play2(e, e.c === m);
      await wait(calmMotion ? 250 : e.k === "atk" ? 480 : e.k === "nuk" ? 1900 : 620);
      if (e.k === "atk" && e.win) {
        disp[e.t] = e.c;
        rebuild2();
      }
      await wait(calmMotion ? 0 : 200);
    }
    disp = null;
    busy = false;
    $("end").disabled = false;
    after2();
    const stp1 = st.news.slice(st.news.indexOf(L0) + 1).filter((n) => /ordusu durdu$/.test(n.h));
    if (stp1.length) setTimeout(() => toast2(stp1.map((n) => n.h + ": " + n.x).slice(0, 2).join(" ")), 400);
    save2(true);
    const i0 = st.news.indexOf(L0), fr = st.news.slice(i0 + 1), nw = fr.filter((n) => !/ilerliyor|vuruldu|tamamlandı|doldu/.test(n.h) && (n.imp === 2 || n.imp && n.c.includes(m) && /savaş ilan|savaşa girdi|bozdu|silindi/.test(n.h))).sort((a, b) => b.imp - a.imp), kay = fr.filter((n) => n.imp === 2 && /ilerliyor/.test(n.h));
    if (kay.length) setTimeout(() => toast2("Toprak kaybettin: " + kay.map((n) => n.h).slice(0, 2).join(", ")), 500);
    if (nw.length) await newspaper(nw);
    await asks();
    over();
  }
  async function over() {
    const s = S();
    if (!s.over || s.over === "go" || !$("modal").hidden) return;
    const w = s.over === "win", l = s.over === "lose";
    w ? snd.win() : snd.bad();
    const v = await modal2("<header><b>Dünya Haberleri</b><small><span>".concat(E.date(s.turn), "</span><span>Tur ").concat(s.turn, "</span></small></header><h2>").concat(w ? "Yeni düzenin adı: " + C[s.me].n : l ? C[s.me].n + " tarihe karıştı" : C[s.rival].n + " hedefe senden önce ulaştı", '</h2><img src="img/').concat(w ? "crowd" : l ? "tanks" : "summit", '.jpg" alt=""><p class="tx">').concat(w ? E.regs(s.me).length + " bölge ve " + s.turn + " tur sonunda zafer senin." : l ? "Son bölgen de düştü. " + s.turn + " tur dayandın." : "Kıtadaki dengeler onların elinde. İstersen oynamaya devam edip durumu tersine çevirebilirsin.", '</p><div class="fx"><button class="btn main" data-m="r">Oyunun özetini izle</button>').concat(l ? "" : '<button class="btn" data-m="g">Oynamaya devam et</button>', '<button class="btn" data-m="q">Ana sayfa</button></div>'), "np");
    if (v === "g") {
      s.over = "go";
      after2();
      save2(true);
    }
    if (v === "q") {
      save2(true);
      menu2();
    }
    if (v === "r") replay();
  }
  async function replay() {
    const s = S();
    busy = true;
    $("hud").hidden = true;
    P.hidden = true;
    sel = -1;
    const bar3 = document.createElement("div");
    bar3.id = "rep";
    bar3.className = "card";
    bar3.innerHTML = '<h3 id="rt" style="font-size:20px;text-align:center"></h3>';
    document.body.append(bar3);
    const sv2 = { ...view };
    view.s = 0;
    look2(M.w / 2, M.h / 2, 0.01);
    disp = s.home.slice();
    const by = {};
    for (const [t, r, c] of s.hist) (by[t] = by[t] || []).push([r, c]);
    skip = false;
    for (let t = 1; t <= s.turn && !skip; t++) {
      for (const [r, c] of by[t] || []) disp[r] = c;
      $("rt").textContent = E.date(t) + ", Tur " + t;
      rebuild2();
      await wait(Math.max(60, Math.min(400, 14e3 / s.turn)));
    }
    await wait(skip ? 0 : 1200);
    bar3.remove();
    disp = null;
    busy = false;
    $("hud").hidden = false;
    view = sv2;
    after2();
    over();
  }
  let cloud = null, cq = null, cbusy = false;
  const pathU = (i) => cloud.base + "/v3s" + i;
  const pack = () => {
    const { ev, ...r } = S();
    return JSON.stringify({ ts: Date.now(), s: r });
  };
  let svT = 0;
  async function push(i, j) {
    cq = [i, j];
    if (!cloud || cbusy) return;
    cbusy = true;
    while (cq) {
      const [a, b] = cq;
      cq = null;
      try {
        await cloud.db.doc(pathU(a)).set({ ts: JSON.parse(b).ts, json: b });
      } catch (e) {
      }
    }
    cbusy = false;
  }
  const slots = () => [1, 2, 3].map((i) => {
    try {
      return JSON.parse(lsG("misak3.s" + i) || "null") || mem[i];
    } catch (e) {
      return mem[i];
    }
  });
  const mem = {};
  async function initCloud() {
    try {
      if (!window.claude || !claude.use) return;
      const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      const c = { db, base: "data/users/" + id };
      for (const i of [1, 2, 3]) {
        const d = await db.doc(c.base + "/v3s" + i).get();
        if (d.exists) {
          const v = d.data(), l = slots()[i - 1], del = +(lsG("misak3.d" + i) || 0);
          if ((!l || v.ts > l.ts) && v.ts > del && !(screen === "game" && slot === i)) {
            mem[i] = JSON.parse(v.json);
            lsS("misak3.s" + i, v.json);
          }
        }
      }
      cloud = c;
      if (screen === "menu") menu2();
    } catch (e) {
    }
  }
  addEventListener("pagehide", () => {
    if (screen === "game" && S() && !busy) lsS("misak3.s" + slot, pack());
  });
  $("mBtns").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-g]");
    if (!b) return;
    snd.tap();
    const [g, x] = b.dataset.g.split(":");
    if (g === "how") return tutorial();
    if (g === "ses") {
      sound = !sound;
      lsS("misak.ses", sound ? "1" : "0");
      return menu2();
    }
    if (g === "del") {
      const v = await modal2("<h2>".concat(x, '. kayıt silinsin mi?</h2><p>Bu oyun geri getirilemez.</p><div class="fx"><button class="btn red" data-m="y">Sil</button><button class="btn" data-m="n">Vazgeç</button></div>'));
      if (v === "y") {
        lsD("misak3.s" + x);
        delete mem[x];
        lsS("misak3.d" + x, Date.now());
        if (cloud) cloud.db.doc(pathU(x)).delete().catch(() => {
        });
      }
      return menu2();
    }
    if (g === "new") {
      const L = slots(), f = L.findIndex((z) => !z);
      if (f < 0) {
        const v = await modal2(mh("Hangi kaydın üzerine?") + '<p>Üç kayıt da dolu. Seçtiğin oyun silinir.</p><div style="display:grid;gap:9px">'.concat(L.map((z, i) => '<button class="btn" data-m="'.concat(i + 1, '">').concat(flag(z.s.me, "s")).concat(C[z.s.me].n, ", tur ").concat(z.s.turn, "</button>")).join(""), "</div>"));
        if (v === "x") return;
        slot = +v;
      } else slot = f + 1;
      return pick2();
    }
    load2(+g);
  });
  const cap = (c) => {
    var _a, _b;
    const L = E.regs(c);
    return (_b = (_a = L.find((r) => R[r].cap && R[r].c === c)) != null ? _a : L[0]) != null ? _b : 0;
  };
  const diffT = (c) => {
    const v = C[c].e * 0.6 + C[c].m * 0.5 + E.regs(c).length * 0.25;
    return v > 8 ? "Kolay başlangıç" : v > 5.5 ? "Dengeli başlangıç" : v > 3.6 ? "Zorlu başlangıç" : "Çok zorlu başlangıç";
  };
  $("pickC").addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    snd.tap();
    const [a, x] = b.dataset.p.split(":");
    if (a === "back") return menu2();
    if (a === "go") {
      E.newGame(pickMe, opt.d, GOALS[opt.g][0]);
      lsD("misak3.d" + slot);
      enter2();
      save2(true);
      newspaper([S().news[0]]).then(() => {
        if (!lsG("misak3.tut")) tutorial();
      });
      return;
    }
    opt[a] = +x;
    drawPick2();
  });
  $("pickC").addEventListener("change", (e) => {
    if (e.target.id === "pcs") {
      pickMe = +e.target.value;
      const r = cap(pickMe);
      rebuild2();
      look2(R[r].x, R[r].y);
      drawPick2();
    }
  });
  addEventListener("resize", () => {
    size2();
  });
  window.MISAK = { asks, get view() {
    return view;
  }, toS, look: look2, get cost() {
    return cost;
  } };
  E.newGame(0, 1, 20, 1);
  size2();
  rebuild2();
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => {
    if (screen === "game" && S() && !busy) lsS("misak3.s" + slot, pack());
    return { g: screen === "game" ? slot : 0 };
  });
  hot && hot.ready ? hot.ready(boot2) : boot2(hot && hot.data);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    need = true;
  });
}
