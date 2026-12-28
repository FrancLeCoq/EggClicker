/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — son : musiques de la ferme (mp3) et bruitages
   entièrement synthétisés (tonnerre, marteau, cocorico…)
   ══════════════════════════════════════════════════════════════ */
'use strict';
const Sound = {
  ac: null, sfxOn: store.get('ec_sfx', '1') === '1', musOn: store.get('ec_mus', '1') === '1', last: {}, track: 'ferme.mp3', m: null, rain: null, drive: 0, step: 0, nt: 0, wind: 0,
  init() {
    if (this.m && this.musOn && this.m.paused && !document.hidden) this.m.play().catch(() => {});
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
      this.master = ac.createGain(); this.master.gain.value = .8; this.master.connect(comp);
      this.sfx = ac.createGain(); this.sfx.gain.value = this.sfxOn ? .7 : 0; this.sfx.connect(this.master);
      this.mus = ac.createGain(); this.mus.gain.value = this.musOn ? .3 : 0; this.mus.connect(this.master);
      const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; this.nb = n;
      const s = ac.createBufferSource(); s.buffer = n; s.loop = true; this.wF = ac.createBiquadFilter(); this.wF.type = 'bandpass'; this.wF.frequency.value = 380; this.wF.Q.value = 1.4; this.wG = ac.createGain(); this.wG.gain.value = 0; s.connect(this.wF); this.wF.connect(this.wG); this.wG.connect(this.sfx); s.start();
      this.nt = ac.currentTime + .1; setInterval(() => this.tick(), 60);
    } catch (e) { this.ac = null; }
  },
  /** Musique et pluie : fichiers audio d'origine */
  music(file) { if (file) this.track = file; try { if (!this.m) { this.m = new Audio(); this.m.loop = true; this.m.volume = .34; } const u = 'assets/' + encodeURIComponent(this.track); if (this.mu !== u) { this.mu = u; this.m.src = u; } if (this.musOn && !document.hidden) this.m.play().catch(() => {}); if (!this.rain) { this.rain = new Audio('assets/rain.mp3'); this.rain.loop = true; this.rain.volume = 0; this.rain.preload = 'none'; } } catch (e) {} },
  setSfx(v) { this.sfxOn = v; store.set('ec_sfx', v ? '1' : '0'); if (this.ac) this.sfx.gain.setTargetAtTime(v ? .7 : 0, this.ac.currentTime, .05); if (!v && this.rain) this.rain.pause(); },
  setMus(v) { this.musOn = v; store.set('ec_mus', v ? '1' : '0'); if (this.ac) this.mus.gain.setTargetAtTime(v ? .3 : 0, this.ac.currentTime, .1); if (this.m) v ? this.m.play().catch(() => {}) : this.m.pause(); },
  hide(h) { try { if (h) { if (this.m) this.m.pause(); if (this.rain) this.rain.pause(); if (this.ac) this.ac.suspend(); } else { if (this.m && this.musOn) this.m.play().catch(() => {}); if (this.ac) this.ac.resume(); } } catch (e) {} },
  /** Ambiance continue : pluie, vent, et musique d'action pendant tempêtes, boss et fièvre */
  ambient(dt, rain, wind, drive) {
    if (this.rain) { const t = this.sfxOn && this.ac ? rain * .5 : 0, v = clamp(this.rain.volume + (t - this.rain.volume) * Math.min(1, dt * 1.6), 0, 1); this.rain.volume = v; if (t > .01 && this.rain.paused && !document.hidden) this.rain.play().catch(() => {}); else if (t <= .01 && v < .01 && !this.rain.paused) this.rain.pause(); }
    if (this.ac) { const t = this.ac.currentTime; this.wG.gain.setTargetAtTime(wind * .5, t, .4); this.wF.frequency.setTargetAtTime(300 + wind * 420 + Math.sin(t * .9) * 120, t, .3); } this.drive = drive; if (this.m) this.m.volume = clamp(damp(this.m.volume, drive ? .16 : .34, 2, dt), 0, 1);
  },
  tone(f0, f1, d, o = {}) {
    const ac = this.ac, t = ac.currentTime + (o.t || 0), s = ac.createOscillator(), g = ac.createGain(); s.type = o.w || 'sine';
    s.frequency.setValueAtTime(f0, t); if (f1 !== f0) s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(g); g.connect(o.out || this.sfx); s.start(t); s.stop(t + d + .02);
  },
  noise(d, o = {}) {
    const ac = this.ac, t = ac.currentTime + (o.t || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.nb; s.loop = true;
    f.type = o.f || 'lowpass'; f.frequency.setValueAtTime(o.f0 || 900, t); f.frequency.exponentialRampToValueAtTime(o.f1 || o.f0 || 200, t + d); f.Q.value = o.q || .8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .4, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(o.out || this.sfx); s.start(t, Math.random()); s.stop(t + d + .02);
  },
  GAP: { egg: 38, boom: 70, hammer: 60, crit: 80, thunder: 500, zap: 160, moo: 400, hail: 60, buy: 60 },
  play(n, p = 0) {
    if (!this.ac || !this.sfxOn || this.ac.state !== 'running') return; const now = performance.now(); if (now - (this.last[n] || 0) < (this.GAP[n] || 25)) return; this.last[n] = now; const S = this, r = .94 + Math.random() * .12, k = s => Math.pow(2, s / 12);
    const arp = (L, f, o) => L.forEach((s, i) => S.tone(f * k(s), f * k(s), o.d || .25, { w: 'triangle', v: .15, ...o, t: (o.t || 0) + i * (o.g || .06) }));
    try {
      ({
        // Le « plop » de l'œuf monte la gamme avec le combo
        egg() { const f = 330 * k([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, p * 10 | 0)] + (Math.random() < .5 ? 0 : 12)); S.tone(f * .62, f * 1.25, .075, { v: .24 }); S.tone(f * 2, f * 2.3, .05, { w: 'triangle', v: .05, t: .02 }); },
        cluck() { S.tone(720 * r, 430 * r, .07, { w: 'sawtooth', v: .06 }); S.tone(880 * r, 560 * r, .09, { w: 'sawtooth', v: .07, t: .09 }); },
        crit() { arp([0, 7, 12, 19], 660, { d: .22, g: .04, v: .13 }); S.noise(.18, { f: 'highpass', f0: 5000, v: .08 }); },
        buy() { S.tone(520 * r, 780 * r, .08, { w: 'triangle', v: .16 }); S.tone(1040 * r, 1040 * r, .16, { w: 'triangle', v: .12, t: .07 }); S.noise(.05, { f: 'highpass', f0: 4200, v: .08, t: .07 }); },
        build() { S.noise(.2, { f0: 900, f1: 120, v: .4 }); S.tone(140, 60, .22, { v: .35 }); arp([0, 4, 7], 523, { t: .1 }); },
        tier() { arp([0, 4, 7, 12, 16, 19, 24], 523, { g: .07, d: .4 }); S.noise(.8, { f: 'highpass', f0: 6000, v: .06, t: .3 }); },
        upg() { arp([0, 5, 9, 12], 587, { d: .3, w: 'sine', v: .2 }); S.noise(.4, { f: 'bandpass', f0: 800, f1: 5200, v: .12, q: 3 }); },
        deny() { S.tone(170, 120, .14, { w: 'square', v: .08 }); },
        click() { S.tone(660, 880, .05, { w: 'triangle', v: .1 }); },
        pop() { S.tone(300 * r, 900 * r, .09, { v: .2 }); },
        hammer() { S.tone(1250 * r, 900 * r, .12, { w: 'triangle', v: .16 }); S.tone(210 * r, 110, .07, { w: 'square', v: .16 }); S.noise(.05, { f0: 3000, f1: 700, v: .35 }); },
        repaired() { arp([0, 4, 7, 12], 392, { d: .5, g: .09 }); arp([0, 4, 7, 12], 784, { d: .4, g: .09, v: .07 }); },
        boom() { S.noise(.6, { f0: 1500, f1: 70, v: .6 }); S.tone(150 * r, 34, .42, { v: .5 }); },
        crash() { S.noise(.9, { f0: 3400, f1: 90, v: .65 }); for (let i = 0; i < 5; i++) S.tone((300 + Math.random() * 400), 120, .09, { w: 'square', v: .08, t: .1 + i * .09 + Math.random() * .04 }); S.tone(120, 30, .5, { v: .5 }); },
        // p = distance 0 (dessus) → 1 (au loin)
        thunder() { const v = 1 - p * .6; if (p < .4) { S.noise(.16, { f: 'highpass', f0: 2500, f1: 900, v: .6 * v }); S.noise(.5, { f0: 5000, f1: 160, v: .8 * v }); } S.noise(2.6, { f0: 520, f1: 42, v: .75 * v, a: .02 + p * .3, t: p * .7 }); S.tone(70, 26, 1.8, { v: .5 * v, a: .02 + p * .2, t: p * .7 }); S.noise(1.4, { f0: 260, f1: 50, v: .5 * v, a: .2, t: .7 + p * .8 }); },
        zap() { for (let i = 0; i < 7; i++) S.tone(200 + Math.random() * 900, 90, .06, { w: 'sawtooth', v: .1, t: i * .055 }); S.noise(.5, { f: 'bandpass', f0: 4200, f1: 1600, v: .25, q: 3 }); },
        charge() { S.tone(120, 520, .8, { w: 'sawtooth', v: .05, a: .3 }); S.noise(.8, { f: 'bandpass', f0: 900, f1: 5000, v: .07, q: 5, a: .3 }); },
        puff() { S.noise(.14, { f: 'bandpass', f0: 1500 * r, f1: 500, v: .3, q: 1 }); S.tone(240 * r, 130, .1, { w: 'triangle', v: .14 }); },
        poof() { S.noise(.4, { f: 'bandpass', f0: 2400, f1: 300, v: .4, q: .8 }); arp([0, 7, 12], 880, { t: .08, d: .2, v: .1 }); },
        whoosh() { S.noise(.5, { f: 'bandpass', f0: 500, f1: 3600, v: .35, q: 1.3, a: .06 }); },
        hail() { S.tone(2400 * r, 1500, .04, { w: 'triangle', v: .05 }); S.noise(.03, { f: 'highpass', f0: 5000, v: .08 }); },
        ice() { S.noise(.25, { f: 'highpass', f0: 3500, f1: 7000, v: .3 }); arp([12, 7, 3], 1200, { g: .03, d: .12, v: .1 }); },
        gold() { arp([0, 4, 7, 12, 16, 19, 24], 620, { g: .055, d: .28, v: .15 }); },
        fever() { arp([0, 4, 7, 12, 16, 19, 24, 28], 440, { g: .05, d: .35, w: 'sawtooth', v: .06 }); S.noise(1, { f: 'bandpass', f0: 500, f1: 7000, v: .25, q: 2, a: .3 }); S.tone(60, 45, .8, { v: .5 }); },
        bonk() { S.tone(520 * r, 150, .13, { w: 'square', v: .13 }); S.tone(190, 90, .1, { v: .3 }); },
        yelp() { S.tone(900 * r, 1500 * r, .07, { w: 'sawtooth', v: .1 }); S.tone(1400 * r, 600 * r, .16, { w: 'sawtooth', v: .1, t: .07 }); },
        moo() { S.tone(170, 128, .9, { w: 'sawtooth', v: .13, a: .12 }); S.tone(255, 190, .9, { w: 'triangle', v: .1, a: .12 }); },
        ufo() { for (let i = 0; i < 6; i++) S.tone(i % 2 ? 900 : 640, i % 2 ? 640 : 900, .14, { v: .1, t: i * .13 }); },
        roar() { S.tone(95, 42, 1.2, { w: 'sawtooth', v: .35, a: .12 }); S.tone(63, 38, 1.2, { w: 'square', v: .18, a: .1 }); S.noise(1.1, { f: 'bandpass', f0: 420, f1: 130, v: .45, q: 1.4, a: .1 }); },
        laugh() { for (let i = 0; i < 6; i++) S.tone((420 - i * 24) * r, (290 - i * 18) * r, .1, { w: 'sawtooth', v: .1, t: i * .12 }); },
        alarm() { for (let i = 0; i < 2; i++) { S.tone(520, 520, .16, { w: 'square', v: .07, t: i * .34 }); S.tone(390, 390, .16, { w: 'square', v: .07, t: i * .34 + .17 }); } },
        crackle() { for (let i = 0; i < 4; i++) S.tone(700 + Math.random() * 900, 300, .04, { w: 'square', v: .06, t: i * .05 }); S.noise(.12, { f0: 2600, f1: 600, v: .3 }); },
        trophy() { arp([0, 0, 0, 5, 9, 12], 523, { g: .1, d: .35, v: .16 }); arp([0, 0, 0, 5, 9, 12], 262, { g: .1, d: .35, v: .1 }); },
        rocket() { S.noise(1.6, { f0: 300, f1: 1400, v: .35, a: .3 }); S.tone(60, 110, 1.5, { w: 'sawtooth', v: .1, a: .3 }); },
        gun() { S.noise(.35, { f0: 2600, f1: 120, v: .6 }); S.tone(180, 50, .2, { v: .4 }); },
        sneeze() { S.noise(.3, { f: 'bandpass', f0: 2600, f1: 700, v: .4, q: 1 }); S.tone(500, 240, .16, { w: 'sawtooth', v: .1 }); },
        star() { arp([0, 7, 14], 1046 * r, { g: .04, d: .25, v: .1 }); },
        sad() { arp([0, -2, -5, -9], 392, { g: .16, d: .4, v: .14 }); },
        crow() { S.crow(); }
      })[n]?.();
    } catch (e) {}
  },
  // Chant du coq : co-co-ri-COOO, voix passée dans des formants
  crow() {
    const ac = this.ac, t0 = ac.currentTime + .38, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(); o.type = 'sawtooth'; o2.type = 'square'; v.frequency.value = 27; vg.gain.value = 16; v.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    const N = [[0, 520, .12], [.17, 640, .12], [.34, 820, .14], [.52, 980, .3], [.82, 860, .55]]; g.gain.setValueAtTime(0, t0);
    for (const [t, f, d] of N) { for (const q of [o, o2]) { q.frequency.setValueAtTime(f * .86, t0 + t); q.frequency.linearRampToValueAtTime(f, t0 + t + .05); q.frequency.linearRampToValueAtTime(f * (t > .8 ? .55 : .95), t0 + t + d); } g.gain.linearRampToValueAtTime(.5, t0 + t + .03); g.gain.linearRampToValueAtTime(.02, t0 + t + d); }
    const sum = ac.createGain(); sum.gain.value = 1.1; for (const [f, q, k] of [[1100, 5, 1], [2300, 7, .7], [3400, 8, .35]]) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; bg.gain.value = k; g.connect(b); b.connect(bg); bg.connect(sum); }
    const og = ac.createGain(); og.gain.value = .25; o.connect(g); o2.connect(og); og.connect(g); sum.connect(this.sfx); for (const q of [o, o2, v]) { q.start(t0); q.stop(t0 + 1.5); }
    this.noise(1.1, { f0: 300, f1: 3000, v: .35, t: .9, a: .1 }); this.tone(60, 40, 1.2, { v: .5, t: .92 });
  },
  /* Batterie et basse par-dessus la musique quand ça chauffe : 1 tempête · 2 boss · 3 fièvre */
  tick() { const ac = this.ac; if (!ac || ac.state !== 'running') return; if (this.nt < ac.currentTime - .3) this.nt = ac.currentTime + .05; const st = 60 / [100, 112, 138, 150][this.drive] / 4; while (this.nt < ac.currentTime + .18) { if (this.musOn && this.drive) this.note(this.step, this.nt - ac.currentTime, st); this.step = (this.step + 1) % 128; this.nt += st; } },
  note(s, t, st) {
    const D = this.drive, m = n => 440 * Math.pow(2, (n - 69) / 12), bar = s >> 4, k = s % 16, x = { out: this.mus, t: Math.max(0, t) }, R = (D === 3 ? [48, 48, 53, 55, 45, 45, 53, 55] : [45, 45, 48, 44, 45, 45, 50, 44])[bar], sc = D === 3 ? [0, 4, 7, 12, 16, 19] : [0, 3, 7, 10, 12, 15];
    if (k % 4 === 0 && (D > 1 || k % 8 === 0)) this.tone(150, 42, .18, { ...x, v: .55 }); if (k % 8 === 4) { this.noise(.13, { ...x, f: 'bandpass', f0: 1900, q: .8, v: .24 }); this.tone(230, 150, .08, { ...x, v: .13 }); } if (k % 2 === 0) this.noise(.035, { ...x, f: 'highpass', f0: 7500, v: k % 4 === 2 ? .1 : .05 });
    if ([0, 3, 6, 8, 11, 14].includes(k)) { this.tone(m(R - 12), m(R - 12), st * 1.9, { ...x, w: 'sawtooth', v: .12 }); this.tone(m(R - 12), m(R - 12), st * 2, { ...x, v: .24 }); }
    if (D > 1 && k % 2 === 0) { const f = m(R + 24 + sc[([0, 2, 4, 1, 3, 5, 2, 4][k / 2] + bar) % 6]); this.tone(f, f, .22, { ...x, w: D === 3 ? 'square' : 'triangle', v: D === 3 ? .05 : .1 }); }
  }
};
