/* Mikrofon, koro, yankı ve geri çalma. Hiçbir ses cihazdan çıkmaz. */
(function () {
  const SURUM = '3', EN_UZUN = 600; // saniye
  const oturum = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };

  function yanki(ac, sn) { // taş kubbe hissi: seyrek erken yansımalar + koyulaşan kuyruk
    const n = Math.floor(ac.sampleRate * sn), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k); let y = 0;
      for (let i = 0; i < n; i++) { const u = i / n, a = 0.75 * Math.pow(1 - u, 2) + 0.06; y += a * ((Math.random() * 2 - 1) - y); d[i] = y * Math.pow(1 - u, 2.6) * Math.min(1, i / (ac.sampleRate * 0.018)); }
      for (let r = 0; r < 7; r++) d[Math.floor(ac.sampleRate * (0.013 + r * 0.011 + Math.random() * 0.008))] += (r % 2 ? -1 : 1) * 0.45 / (r + 1);
    }
    return b;
  }

  class Ses {
    constructor(kareGeldi, bitti) { this.kareGeldi = kareGeldi; this.bitti = bitti; this.koroSes = 0.8; }
    async kur() {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = this.ac = new AC({ latencyHint: 'interactive' });
      const uyan = ac.resume(); // dokunuşun içinde
      if (!ac.audioWorklet) throw Object.assign(new Error('eski'), { name: 'Eski' });
      await ac.audioWorklet.addModule('koro-worklet.js?v=' + SURUM);
      await Promise.race([uyan, new Promise(r => setTimeout(r, 600))]);
      const G = v => { const g = ac.createGain(); g.gain.value = v; return g; };
      const koro = this.koro = new AudioWorkletNode(ac, 'koro', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 1, channelCountMode: 'explicit' });
      const hp = this.giris = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 45;
      const kz = this.kz = G(1), kzS = this.kzS = G(1), kk = this.kk = G(0), ky = G(0.85), kd = G(0.55), sy = this.sy = G(0), sd = this.sd = G(0);
      const oda = ac.createConvolver(); oda.buffer = yanki(ac, 3.1);
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 10; lim.attack.value = 0.004; lim.release.value = 0.2; lim.knee.value = 8;
      const ana = this.ana = G(0); hp.connect(koro);
      koro.connect(kz); kz.connect(kk); kk.connect(kd); kk.connect(ky); kd.connect(ana); ky.connect(oda);
      hp.connect(kzS); kzS.connect(sd); kzS.connect(sy); sd.connect(ana); sy.connect(oda); oda.connect(ana); ana.connect(lim); lim.connect(ac.destination);
      this.A = new window.Analiz(); this.kazanc = 3;
      koro.port.onmessage = e => {
        const m = e.data;
        if (m.par) { if (m.par.length) this.parca.push(m.par); return; }
        if (this.kapali) return;
        const o = this.A.kare(m[0], m[1], m[2]);
        koro.port.postMessage({ koro: 1, kapi: this.A.kapi, ust: this.A.ust, alt: this.A.alt });
        if (++this.kareNo % 25 === 0) { // ses düzeyi: kısık mikrofonu da duyulur yap
          const h = Math.max(0.8, Math.min(20, 0.26 / this.A.tavan)); this.kazanc += (h - this.kazanc) * 0.15;
          kz.gain.setTargetAtTime(this.kazanc, ac.currentTime, 0.3); kzS.gain.setTargetAtTime(this.kazanc, ac.currentTime, 0.3);
        }
        this.kareGeldi(o, this.A);
      };
      this.kareNo = 0; this.parca = []; this.kapali = false;
      kz.gain.value = kzS.gain.value = this.kazanc;
    }
    koroAyar(v) { this.koroSes = v; if (this.kk && this.duyur) this.kk.gain.setTargetAtTime(v * 1.1, this.ac.currentTime, 0.1); }

    async soyle(kulaklik) {
      oturum('play-and-record');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('yok'), { name: 'Eski' });
      const kur = this.kur(); // ses bağlamı dokunuş sürerken açılmalı
      const akis = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      try { const [, m] = await Promise.all([kur, akis]); this.mik = m; }
      catch (e) { akis.then(m => m.getTracks().forEach(t => t.stop())).catch(() => {}); await this.kapat(); throw e; }
      const ac = this.ac; if (ac.state !== 'running') await ac.resume();
      this.kaynak = ac.createMediaStreamSource(this.mik); this.kaynak.connect(this.giris);
      this.mik.getTracks()[0].addEventListener('ended', () => { if (!this.kapali) this.bitti('kesildi'); });
      this.duyur = kulaklik; this.canli = true;
      if (kulaklik) { this.kk.gain.value = this.koroSes * 1.1; this.sy.gain.value = 0.5; this.ana.gain.setTargetAtTime(0.9, ac.currentTime, 0.4); }
      this.oran = ac.sampleRate; this.koro.port.postMessage({ kayit: true });
      this.son = setTimeout(() => this.koro && this.koro.port.postMessage({ kayit: false }), EN_UZUN * 1000);
    }
    async bitir() { // kaydı toparla, mikrofonu bırak
      clearTimeout(this.son);
      await new Promise(r => { const p = this.koro.port, f = e => { if (e.data.son) { p.removeEventListener('message', f); r(); } }; p.addEventListener('message', f); p.postMessage({ kayit: false }); setTimeout(r, 500); });
      const n = this.parca.reduce((a, p) => a + p.length, 0);
      const kayit = { parca: this.parca, n, oran: this.oran, kazanc: this.kazanc };
      await this.kapat(); return kayit;
    }
    async dinlet(kayit) {
      oturum('playback'); await this.kur();
      const ac = this.ac; if (ac.state !== 'running') await ac.resume();
      const b = ac.createBuffer(1, Math.max(1, kayit.n), kayit.oran), d = b.getChannelData(0); let i = 0;
      for (const p of kayit.parca) { for (let j = 0; j < p.length; j++) d[i + j] = p[j] / 32768; i += p.length; }
      const s = this.kaynak = ac.createBufferSource(); s.buffer = b; s.connect(this.giris); this.canli = false;
      this.kazanc = kayit.kazanc; this.kz.gain.value = this.kzS.gain.value = kayit.kazanc;
      this.duyur = true; this.kk.gain.value = this.koroSes * 1.1; this.sd.gain.value = 0.75; this.sy.gain.value = 0.42; this.ana.gain.setTargetAtTime(0.95, ac.currentTime, 0.05);
      s.onended = () => setTimeout(() => { if (!this.kapali) this.bitti('calindi'); }, 2200); s.start(ac.currentTime + 0.15);
    }
    uyan() { if (this.ac && this.ac.state !== 'running' && this.ac.state !== 'closed') return this.ac.resume().catch(() => {}); }
    async kapat() {
      this.kapali = true; clearTimeout(this.son);
      if (this.mik) this.mik.getTracks().forEach(t => t.stop()); this.mik = null;
      if (this.kaynak) { this.kaynak.onended = null; try { this.kaynak.disconnect(); } catch (e) {} } this.kaynak = null;
      if (this.koro) this.koro.port.postMessage({ kapat: true });
      if (this.ac && this.ac.state !== 'closed') { try { await this.ac.close(); } catch (e) {} }
    }
  }
  window.Ses = Ses;
})();
