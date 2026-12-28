/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — actions du joueur, caméra, doigts et boucle de jeu
   ══════════════════════════════════════════════════════════════ */
'use strict';
const Eggs = {
  init() {
    const eg = (c, t, e) => { const g = new Geo(); eggG(g, .52, c, { top: t, emit: e, gloss: 1 }); return g.build(); }; const o = { r: .24, b: .5, fric: 1.3 };
    this.w = new Swarm(eg('#ffe3c2', '#fffaf0', 0), MAT, 90, o); this.g = new Swarm(eg('#ffb01e', '#fff08a', .5), MAT, 46, o); this.elec = new Swarm(eg('#4aa8ff', '#dff4ff', 1.1), MAT, 36, o);
    const f = new Geo(); f.plume(.8, .03, .22, '#8a3a1c', '#ffb04a', { p: [0, 0, 0], n: 5 }); this.f = new Swarm(f.build(), MAT2, 34, { g: 3.4, drag: 1.7, b: 0, r: .04, roll: 0, fric: 6, cast: false });
  },
  update(dt) { this.w.update(dt); this.g.update(dt); this.elec.update(dt); this.f.update(dt); }
};

const Cam = {
  up: 0, yaw: 0, ty: 0, pitch: .3, tp: .3, zoom: 1, tz: 1, D: 34, cx: 0, k: 0,
  update(dt, t) {
    this.yaw = damp(this.yaw, this.ty, 9, dt); this.pitch = damp(this.pitch, this.tp, 9, dt); this.zoom = damp(this.zoom, this.tz, 9, dt); this.k = damp(this.k, 1, .9, dt); this.up = damp(this.up, Ev.k === 'boss' || Ev.k === 'ufo' || Weather.cur === 'tornado' ? 1 : 0, 1.6, dt); const th = Math.tan(.3665), asp = camera.aspect, w = lerp(8, 11.4, smooth(-.5, 3, World.stage + (ST.pr.coop ? .8 : 0))), D = Math.max(w / (th * asp), (camera.aspect < 1.1 ? 9.2 : 10.4) / th) * this.zoom * (1 + (1 - this.k) * .5) * (1 + this.up * .1), fv = Game.fever > 0 ? 1 : 0; this.D = damp(this.D, D * (1 - fv * .06), 3, dt); if (!isFinite(this.D)) this.D = D;
    const y = lerp(4.6, camera.aspect < 1.1 ? 4.9 : 4.1, clamp((this.zoom - .45) / .8, 0, 1)) + this.up * (camera.aspect < 1.1 ? 2.1 : 1.2), z = lerp(4, .6, clamp((this.zoom - .45) / .7, 0, 1)), a = this.yaw + Math.sin(t * .17) * .02, p = this.pitch + (1 - this.k) * .35, cy = Math.cos(p), s = calm ? 0 : Gfx.shake, C = [0, y, z * Math.cos(this.yaw)];
    camera.position.set(C[0] + Math.sin(a) * cy * this.D + rnd(-1, 1) * s * .5, C[1] + Math.sin(p) * this.D + rnd(-1, 1) * s * .5, C[2] + Math.cos(a) * cy * this.D); camera.lookAt(C[0] + rnd(-1, 1) * s * .16, C[1], C[2]); if (camera.fov !== 42) { camera.fov = 42; } camera.updateProjectionMatrix(); camera.updateMatrixWorld(); World.yaw = this.yaw; Francis.face = this.yaw; Gfx.shake = Math.max(0, Gfx.shake - dt * 2.4);
  }
};

/* ─── Tout ce que le joueur peut provoquer ─── */
const Act = {
  crowT: 0, stage: 0, autoT: 0, prodT: 0,
  eggAt(x, y, z, k = 'w', v = 6) { const a = rnd(TAU), s = rnd(.3, 1) * v * .6; (Eggs[k] || Eggs.w).add(x, y, z, Math.cos(a) * s, rnd(.6, 1.1) * v, Math.sin(a) * s + 1, { l: rnd(1.4, 2.6), k: rnd(.85, 1.2) }); },
  tapFx(x, y, z, s, c = '') { Pop.show(s, x, y, z, 'hit ' + c); },
  reward(sec, clicks, p, label, kind = 'w', n = 0) { const v = Game.add(Game.prize(sec, clicks)); Pop.show(`${label ? label + ' ' : ''}+${fmt(v)}`, p[0], p[1] + 1, p[2], 'win'); for (let i = 0; i < n; i++) this.eggAt(p[0], p[1], p[2], kind, 7); return v; },
  /** Alimente combo et jauge de fièvre */
  feed(n = 1) { Game.idle = 0; const b = Game.cMul; Game.combo = Math.min(1, Game.combo + n / 42); if (Game.cMul > b) { Sound.play('pop'); $('combo').classList.remove('up'); void $('combo').offsetWidth; $('combo').classList.add('up'); } if (Game.combo >= 1 && !Game.wasMax) { Game.wasMax = true; ST.stt.c5++; } if (Game.fever <= 0) { Game.gauge += .0038 * Game.cMul * n; if (Game.gauge >= 1) this.fever(); } },
  fever() { Game.gauge = 0; Game.fevT = Game.fever = 10 + (ST.skin === 'disco' ? 5 : 0); ST.stt.fev++; Sound.play('fever'); UI.banner(tx('fever'), tx('wx.rainbow.1').replace(/.*×2/, '×2') && (LANG === 'fr' ? 'Clics ×3 · production ×2 · œufs d’or' : 'Clicks ×3 · production ×2 · golden eggs'), 'hot'); Gfx.shake = Math.max(Gfx.shake, .5); Rings.wave(Francis.x, hAt(0, 4.7) + .5, Francis.z, 9, '#ffcf3a', .9); Parts.confetti(Francis.x, 6, Francis.z, 60); UI.buzz([30, 40, 30]); },
  /** Un tap sur Francis */
  tapFrancis(sx, sy) {
    if (Game.over || Game.halt && Ev.k !== 'raid') return; ST.cl++; ST.stt.cl++; this.feed(1); let n = Game.click(); const cr = Math.random() < Game.critP(), f = Game.fever > 0; if (cr) { n *= ST.skin === 'toque' ? 20 : 10; ST.stt.crit++; } Game.add(n); ST.coc = Math.min(100, ST.coc + (has('m4') ? .55 : .38)); Francis.click(cr ? 1.6 : .8 + Game.combo * .5); Francis.combo = Game.combo;
    const b = Francis.spot('butt'), a = Francis.face + Francis.yaw + PI + rnd(-.9, .9), v = rnd(3, 6), k = cr ? 'g' : f && Math.random() < .5 ? 'g' : Game.buff('click') >= 10 ? 'elec' : 'w', S = Eggs[k]; for (let i = 0; i < (cr ? 5 : Math.min(3, Math.ceil(Game.cMul / 2))); i++) S.add(b.x, b.y, b.z, Math.sin(a + i * .5) * v, rnd(5, 9.5), Math.cos(a + i * .5) * v, { l: rnd(1.5, 2.6), k: cr ? 1.25 : rnd(.85, 1.1) });
    if (Math.random() < .3 + Game.combo * .4) { const h = Francis.spot('head'); Eggs.f.add(h.x + rnd(-1, 1), h.y - rnd(.5, 2), h.z, rnd(-4, 4), rnd(2, 5), rnd(-1, 3), { l: rnd(2, 3.4) }); } Pop.at((cr ? '★ ' : '+') + fmt(n), sx + rnd(-26, 26), sy - 24 + rnd(-14, 8), cr ? 'crit' : f ? 'fev' : ''); Sound.play('egg', Game.combo); if (cr) { Sound.play('crit'); Parts.stars(b.x, b.y, b.z, 12); UI.buzz(20); } else if (Math.random() < .035) Sound.play('cluck'); if (ST.cl % 25 === 0) this.checks();
  },
  /** COCORICO : onde de choc sonore */
  crow() { if (Game.over || !Game.on || Game.halt && Ev.k !== 'raid') return; if (ST.coc < 100) { Sound.play('deny'); $('coc').classList.remove('no'); void $('coc').offsetWidth; $('coc').classList.add('no'); return; } ST.coc = 0; ST.stt.coc++; Francis.scared = 0; Francis.zapT = 0; Francis.play('cock'); Sound.play('crow'); this.crowT = .92; },
  crowBlast() { const y = hAt(0, 4.7) + .5; UI.banner(tx('cocLbl'), `${LANG === 'fr' ? 'Production' : 'Production'} ×3`, 'hot'); Game.addBuff('coc', 'prod', 3, has('m4') ? 22 : 13, '📣'); Gfx.shake = Math.max(Gfx.shake, .8); for (let i = 0; i < 3; i++) setTimeout(() => Rings.wave(Francis.x, y, Francis.z, 15, i % 2 ? '#ffffff' : '#ffcf3a', 1), i * 140); Weather.blast(); Ev.blast(); for (const id of Object.keys(ST.dm)) this.repair(id, 3); Crit.fling(0, 4.7, 4); const b = Francis.spot('beak'); Parts.stars(b.x, b.y, b.z + .5, 20); for (const id in Builds.L) if (ST.pr[id]) Builds.bump(id, 7); if (World.sunK) World.sunK.kick(5); UI.buzz([20, 30, 60]); },

  /* ── Dégâts et réparations ── */
  damage(id, n, why) { if (ST.sh[id]) { UI.toast('🛡️', tx('shielded')); return; } const h = Game.taps(n); ST.dm[id] = { h, m: h }; ST.stt.hit++; Builds.damage(id, 1, true); Sound.play('crash'); Gfx.shake = Math.max(Gfx.shake, 1); UI.toast(why === 'struck' ? '⚡' : '💥', tx(why, tx('prod.' + id + '.0')), tx('struckS'), 'bad'); UI.buzz([60, 40, 60]); Francis.scared = 1.2; Francis.play('scare'); Game.save(); },
  repair(id, n = 1) { const d = ST.dm[id]; if (!d) return; d.h -= n; Builds.hit(id); Sound.play('hammer'); this.feed(1); Game.add(Game.clickBase()); const p = Builds.pos(id); UI.buzz(12); if (d.h > 0) { Builds.damage(id, .3 + .7 * d.h / d.m); this.tapFx(p[0] + rnd(-1, 1), p[1] + 3.4, p[2] + 1, '🔨 ' + d.h); return; } delete ST.dm[id]; ST.sh[id] = 90; ST.stt.rep++; ST.coc = Math.min(100, ST.coc + 10); Builds.repaired(id); Sound.play('repaired'); this.reward(45, 40, [p[0], p[1] + 3, p[2]], tx('repaired'), 'g', 5); UI.toast('🛠️', tx('repaired'), `${tx('prod.' + id + '.0')} · 🛡️ 90 s`, 'good'); this.checks(); Game.save(); },

  /* ── Boutique ── */
  buy(id) { if (Game.over) return; const n = Game.buy(id); if (!n) { Sound.play('deny'); return; } Sound.play('buy'); if (ST.pr[id] === n) Sound.play('build'); this.refresh(id, true); UI.live(); this.checks(); Game.save(); },
  refresh(id, anim) { const up = Builds.set(id, ST.pr[id], anim); if (anim) { Builds.bump(id, 6); if (up && ST.pr[id] >= 10) { Sound.play('tier'); UI.toast('🏅', `${tx('prod.' + id + '.0')} · ${ST.pr[id]}`, tx('tierUp'), 'gold'); Francis.play('cheer'); } } },
  upgrade(id) { const u = UBY[id]; if (Game.over || !Game.upgrade(u)) { Sound.play('deny'); return; } Sound.play('upg'); UI.toast('✅', tx('up.' + id + '.0'), tx('up.' + id + '.1'), 'good'); Parts.stars(Francis.x, 6, Francis.z, 20); Francis.play('cheer'); if (id === 'p2') Sound.music('Ferme apaisante.mp3'); if (id === 'u5') Francis.med = true; UI.live(); this.checks(); Game.save(); },
  wear(id) { if (!ST.sk.includes(id) || ST.skin === id) return; ST.skin = id; Francis.setSkin(id); Francis.play(id === 'disco' ? 'dance' : id === 'couronne' ? 'salute' : 'cheer'); Parts.stars(Francis.x, 7, Francis.z, 22); Sound.play('upg'); UI.build(); Game.save(); },
  gift(k, id) { Sound.play('gold'); if (k === 'prod') Game.addBuff('gift', 'prod', 4, 30, '🌾'); if (k === 'click') Game.addBuff('giftc', 'click', 8, 20, '🥊'); if (k === 'eggs') this.reward(240, 200, [Francis.x, 7, Francis.z], '', 'g', 18); if (k === 'fever') this.fever(); if (k === 'coc') ST.coc = 100; if (k === 'item') { ST.pr[id] += 3; this.refresh(id, true); UI.live(); } if (k === 'fix') { for (const b of Object.keys(ST.dm)) this.repair(b, 99); for (const b of Game.homes()) ST.sh[b] = 180; } ST.stt.crate = (ST.stt.crate || 0) + 1; Francis.play('cheer'); },
  prestige() { const n = Game.prestige(); if (!n) return; this.stage = 0; World.setStage(0, false); for (const p of PROD) { Builds.damage(p.id, 0); this.refresh(p.id); } Gfx.flash = calm ? .2 : 1; Sound.play('trophy'); Sound.play('crow'); UI.shown = 0; UI.banner(`+${n} 🪶`, tx('st.pl'), 'hot'); Parts.confetti(0, 7, 5, 90); for (let i = 0; i < 26; i++) Eggs.f.add(rnd(-7, 7), rnd(9, 14), rnd(0, 8), 0, 0, 0, { l: 5, k: 1.6 }); Francis.play('cock'); Sound.music('ferme.mp3'); Francis.med = false; UI.build(); this.checks(); Game.save(); },
  wipe() { Game.reset(); this.fresh(); UI.build(); },
  fresh() { this.stage = Game.stage(); World.setStage(this.stage, false); for (const p of PROD) { Builds.set(p.id, ST.pr[p.id]); const d = ST.dm[p.id]; if (DAMAGEABLE.includes(p.id)) { Builds.damage(p.id, d ? .3 + .7 * d.h / d.m : 0); Builds.L[p.id].tilt = d ? .08 : 0; } } Francis.setSkin(ST.skin); Francis.med = has('u5'); Sound.track = has('p2') ? 'Ferme apaisante.mp3' : 'ferme.mp3'; UI.shown = ST.eggs; Game.quests(); },
  /** Trophées, costumes, défis, étapes */
  checks() {
    for (const a of ACH) if (!ST.ach.includes(a.id) && a.chk(ST)) { ST.ach.push(a.id); UI.toast(a.ico, tx('ach.' + a.id + '.0'), tx('newTrophy'), 'gold'); Sound.play('trophy'); break; }
    for (const s of SKINS) if (!ST.sk.includes(s.id) && s.chk(ST)) { ST.sk.push(s.id); UI.newSkin = true; UI.toast('🎩', tx('newSkin'), tx('sk.' + s.id + '.0'), 'gold'); Sound.play('trophy'); break; }
    for (let i = 0; i < ST.qs.length; i++) { const q = ST.qs[i]; if (Game.questP(q) >= q.n) { const v = Game.questPrize(); Game.add(v); ST.stt.q++; ST.coc = Math.min(100, ST.coc + 15); Game.lastQ = q.k; ST.qs.splice(i, 1); UI.toast('🎯', tx('questDone'), `${tx('qt.' + q.k, q.n)} · +${fmt(v)} 🥚`, 'good'); Sound.play('gold'); Parts.confetti(Francis.x, 6, Francis.z, 30); break; } } Game.quests();
    const s = Game.stage(); if (s > this.stage) { this.stage = s; World.setStage(s, true); UI.banner(tx('stage.' + s), tx('stageUp'), 'hot'); Sound.play('tier'); Francis.play('cheer'); }
  },
  leave() { if (!Game.on) return; Trial.persist(); Game.save(); Game.foxRoll(); }
};

/* ─── Essai de 10 minutes, compté seulement quand le jeu est visible ─── */
const Trial = {
  s: 0, rem() { return Math.max(0, CFG.trial - ST.trial); },
  step(dt) { if (isUnlimited || Game.over) return; ST.trial = Math.min(CFG.trial, ST.trial + dt); if (ST.trial >= CFG.trial) this.end(); }, persist() {},
  end() { Game.over = true; Game.save(); UI.mq = []; UI.modal({ ico: '⏳', t: tx('endT'), b: tx('endB'), btns: [{ t: tx('wallet'), c: 'gold', stay: 1, f: () => { location.href = CFG.wallet; } }, { t: tx('back'), stay: 1, f: () => { location.href = CFG.home; } }] }); Francis.play('sad'); }
};

/* ─── Doigts et souris ─── */
const Input = {
  P: new Map(), pd: 0,
  hots() {
    const L = []; Weather.hots(L); Ev.hots(L); for (const id in ST.dm) { const p = Builds.pos(id), b = Builds.L[id]; L.push({ p: [p[0], p[1] + b.top * .42, p[2]], r: b.r * 1.15, pr: 3, f: () => Act.repair(id) }); }
    const y = hAt(Francis.x, Francis.z) + .5; for (const [h, r] of [[2.2, 2.2], [4.9, 1.9]]) L.push({ p: [Francis.x, y + h, Francis.z], r, pr: 2, fr: 1 });
    for (const p of PROD) if (ST.pr[p.id] && !ST.dm[p.id] && Builds.L[p.id]) { const q = Builds.pos(p.id), b = Builds.L[p.id]; L.push({ p: [q[0], q[1] + (b.sky ? 0 : b.top * .42), q[2]], r: b.r, pr: 1, f: () => this.poke(p.id, q, b) }); }
    if (World.astreP) L.push({ p: [World.astreP.x, World.astreP.y, World.astreP.z], r: 3, pr: 0, f: () => { World.sunK.kick(7); Sound.play(Weather.night ? 'star' : 'gold'); const a = World.astreP; Parts.stars(a.x, a.y, a.z + 2, 12); } }); if (Crit.cow.g.visible && Ev.k !== 'ufo') { const c = Crit.cow.g.position; L.push({ p: [c.x, c.y + 1, c.z], r: 1.3, pr: 1, f: () => { Sound.play('moo'); Crit.cow.g.rotation.x = -.3; Parts.stars(c.x, c.y + 2, c.z, 4, ['#ff8ab0', '#ffb3d6']); } }); } return L;
  },
  poke(id, q, b) { Builds.bump(id, 6); Sound.play(id === 'chick' || id === 'hen' ? 'cluck' : 'pop'); if (id === 'space' && b.launch) b.launch(); const n = Game.add(Game.clickBase() * .5); Act.eggAt(q[0], q[1] + b.top * .8, q[2] + 1, 'w', 6); Pop.show('+' + fmt(n), q[0], q[1] + b.top, q[2], ''); },
  pick(x, y) { let B = null, bp = -1, bd = 9; const f = Gfx.h / (2 * Math.tan(camera.fov * PI / 360)); for (const h of this.hots()) { _p.set(...h.p); const d = _p.distanceTo(camera.position), s = toScreen(...h.p); if (s[2] > 1) continue; const r = h.r * f / d + (h.pr > 2 ? 12 : 4), k = Math.hypot(s[0] - x, s[1] - y) / r; if (k <= 1 && (h.pr > bp || h.pr === bp && k < bd)) { B = h; bp = h.pr; bd = k; } } return B; },
  tap(x, y) { const h = this.pick(x, y); if (!h) return Game.fever > 0 ? (Act.tapFrancis(x, y), true) : false; if (h.fr) Act.tapFrancis(x, y); else if (!Game.over) h.f(); return true; },
  init(c) {
    const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); c.focus({ preventScroll: true }); Sound.init(); const [x, y] = at(e); if (!Game.on || Game.over) return; if (!this.P.size && this.tap(x, y) || this.P.size && Game.on && this.tap(x, y)) return; this.P.set(e.pointerId, { x, y }); try { c.setPointerCapture(e.pointerId); } catch (_) {} this.pd = 0; });
    c.addEventListener('pointermove', e => { const p = this.P.get(e.pointerId); if (!p) return; const [x, y] = at(e); if (this.P.size === 1) { Cam.ty -= (x - p.x) * .0075; Cam.tp = clamp(Cam.tp + (y - p.y) * .004, .1, .95); } p.x = x; p.y = y; if (this.P.size === 2) { const [a, b] = [...this.P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (this.pd) Cam.tz = clamp(Cam.tz * this.pd / d, .45, 1.55); this.pd = d; } });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, e => { this.P.delete(e.pointerId); this.pd = 0; }); c.addEventListener('wheel', e => { e.preventDefault(); Cam.tz = clamp(Cam.tz * Math.exp(e.deltaY * .0011), .45, 1.55); }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('pointerdown', () => document.body.classList.remove('kb'), true); addEventListener('keydown', e => { document.body.classList.add('kb'); if (e.repeat || !Game.on || UI.mo) return; const k = e.key; if ((k === ' ' || k === 'Enter') && (document.activeElement === c || document.activeElement === document.body)) { e.preventDefault(); Sound.init(); const h = toScreen(Francis.x, 5.4, Francis.z); Act.tapFrancis(h[0], h[1]); } else if (k === 'c' || k === 'C') { Sound.init(); Act.crow(); } else if (k === 'ArrowLeft') Cam.ty += .3; else if (k === 'ArrowRight') Cam.ty -= .3; });
  }
};

/* ─── Boucle ─── */
const Loop = {
  last: 0, t: 0, slow: 0, sv: 0, n: 0,
  econ() { const now = Date.now(); let dt = (now - Game.lt) / 1e3; if (dt < 0) dt = 0; if (dt >= 30) { this.back(); return; } Game.lt = now; Trial.step(Math.min(dt, 1)); if (dt > .5) dt = .5 + (dt - .5) * .5; if (!Game.over) Game.step(dt); },
  /** Retour après une absence : mêmes règles qu'à l'ouverture du jeu */
  back() { ST.lst = Game.lt; if (Ev.k === 'raid' || Ev.k === 'hunt') { Game.lt = Date.now(); return; } if (ST.fox || Game.foxDue()) { Game.lt = Date.now(); this.fox(); } else { const o = Game.offline(); Game.lt = Date.now(); for (const p of PROD) if (DAMAGEABLE.includes(p.id) && !ST.dm[p.id] && Builds.L[p.id].dmg) Builds.repaired(p.id); if (o) this.offline(o); } Game.save(); },
  offline(o) { const h = o.el / 3600 | 0, m = Math.floor(o.el % 3600 / 60), d = h ? `${h} h ${m} min` : `${Math.max(1, m)} min`; UI.modal({ ico: '🧺', t: tx('offT'), b: `${tx('offB', d, o.k * 100)}<div class="big">+${fmt(o.gain)} 🥚</div>`, btns: [{ t: tx('offGo'), c: 'gold', f: () => { Sound.play('gold'); for (let i = 0; i < 26; i++) Act.eggAt(rnd(-3, 3), rnd(8, 13), rnd(4, 7), Math.random() < .3 ? 'g' : 'w', 3); Francis.play('cheer'); } }] }); },
  fox() { store.del(FOX_KEY); ST.fox = 1; Game.halt = true; Game.save(); const rich = ST.eggs >= 1e4; UI.modal({ c: 'fox', ico: '🦊', t: tx('foxT'), b: tx('foxB'), btns: [{ t: tx('foxDef'), s: tx('foxDefS'), c: 'go', f: () => { Ev.done(); Ev.start('raid'); } }, { t: tx('foxPay'), s: tx('foxPayS'), c: 'gold', off: !rich, f: () => { ST.eggs -= 1e4; ST.fox = 0; Ev.done(); Ev.start('hunt'); Game.save(); } }, { t: tx('foxLet'), s: tx('foxLetS'), c: 'ghost', f: () => { const l = ST.eggs * .5; ST.eggs -= l; ST.fox = 0; Game.halt = false; Game.save(); UI.toast('🦊', tx('foxFeast'), '−' + fmt(l) + ' 🥚', 'bad'); Francis.play('sad'); } }] }); },
  frame(now) {
    requestAnimationFrame(n => this.frame(n)); if (document.hidden) return; const ms = now - this.last; this.last = now; if (Gfx.auto && this.n > 60 && !Thumbs.Q.length) Gfx.adapt(ms); this.step(clamp(ms / 1e3, .001, .05)); Gfx.render(); if (this.n++ > 2 && this.n % 2) Thumbs.step(); if (this.n === 2) document.body.classList.add('ready');
  },
  step(dt) {
    const t = this.t += dt; U.uTime.value = t; if (Game.on) this.econ();
    if (Act.crowT > 0 && (Act.crowT -= dt) <= 0) Act.crowBlast();
    // Ferme vivante : chaque élément pond à son tour
    if ((Act.prodT -= dt) <= 0) { const L = PROD.filter(p => ST.pr[p.id] && !ST.dm[p.id] && Builds.L[p.id]); Act.prodT = L.length ? rnd(.25, .8) * (4 / (L.length + 2)) / (Game.fever > 0 ? 3 : 1) : 1; if (L.length && !Game.halt) { const id = pick(L).id, p = Builds.pos(id), b = Builds.L[id], q = [p[0] + rnd(-.4, .4), p[1] + (b.sky ? 0 : b.top * .75), p[2] + .8], n = [Francis.x + rnd(-1.2, 1.2), hAt(0, 6.6) + .7, 6.5]; Builds.bump(id, 2.6); (Game.buff('prod') > 1 && Math.random() < .5 ? Eggs.g : Eggs.w).add(...q, 0, 0, 0, { l: 9, home: n, dur: 1.25, sx: q[0], sy: q[1], sz: q[2], arc: b.sky ? 1 : 3.4, end: e => Eggs.w.add(e.x, n[1] + .3, e.z, rnd(-1.4, 1.4), 2.6, rnd(1, 3), { l: 1.3 }) }); } }
    if (has('m6') && Object.keys(ST.dm).length && (Act.autoT -= dt) <= 0) { Act.autoT = 2; Act.repair(Object.keys(ST.dm)[0], 1); }
    if (Game.fever > 0) { Gfx.fever = damp(Gfx.fever, 1, 5, dt); if (Math.random() < dt * 9) Eggs.g.add(rnd(-7, 7), 15, rnd(0, 9), 0, -4, 0, { l: 2.6 }); } else Gfx.fever = damp(Gfx.fever, 0, 4, dt); Francis.goldT = Game.fever > 0 ? 1 : 0; Francis.combo = Game.combo; Game.party = Game.fever > 0 || Act.crowT > 0 ? 1 : 0; Gfx.flash = damp(Gfx.flash, 0, 9, dt); Gfx.zap = damp(Gfx.zap, 0, 4, dt);
    if (Game.on && !UI.mo) { Weather.update(dt, t); Ev.update(dt, t); } World.update(dt, t, Game.hour()); Francis.update(dt, t); Builds.update(dt, t); const nv = (n, m) => Math.min(m, n <= 5 ? n : Math.round(5 + Math.log2(n / 5) * 2.4)); Crit.update(dt, t, nv(ST.pr.chick, 16), nv(ST.pr.hen, 10), ST.pr.farm ? 2 + (ST.pr.farm > 9) + (ST.pr.farm > 24) : 0); Eggs.update(dt); Parts.update(dt); Rings.update(dt); Cam.update(dt, t);
    if (Game.on) { if (!UI.mo) { Weather.bubbles(); Ev.bubbles(); for (const id in ST.dm) { const p = Builds.pos(id), d = ST.dm[id]; Bub.set('d' + id, { p: [p[0], p[1] + Builds.L[id].top + 1.1, p[2]], ico: '🔨', n: d.h, k: 1 - d.h / d.m, cls: 'fix', act: () => Act.repair(id) }); } } Bub.end(); UI.hud(dt); }
    if (Game.on && (this.slow -= dt) <= 0) { this.slow = .25; UI.live(); UI.badges(); UI.trial(Trial.rem()); UI.coach(); if ((this.sc = (this.sc || 0) + 1) % 4 === 0) { Act.checks(); UI.topH = $('buffs').offsetTop + 22; } } if (Game.on && (this.sv += dt) > 12) { this.sv = 0; Game.save(); }
  }
};

(function boot() {
  const tg = () => window.Telegram && window.Telegram.WebApp; if (!Gfx.init($('gc'), $('stage'))) { location.replace('v1/game.html' + location.search); return; }
  Parts.init(); Rings.init(); World.init(); Builds.init(); Crit.init(); Francis.init(); Francis.scale = 1.2; Pop.init(); Eggs.init(); Weather.init(); Ev.init(); Thumbs.init();
  Francis.onSneeze = () => { Sound.play('sneeze'); for (let i = 0; i < 9; i++) { const h = Francis.spot('head'); Eggs.f.add(h.x, h.y, h.z, rnd(-6, 6), rnd(1, 6), rnd(1, 7), { l: rnd(2, 3) }); } const b = Francis.spot('butt'); Act.eggAt(b.x, b.y, b.z, 'g', 7); }; Francis.onJuggle = s => { const y = hAt(0, 4.7) + 3.6, c = Math.cos(Francis.face + Francis.yaw), n = Math.sin(Francis.face + Francis.yaw), P = k => [Francis.x + c * 1.7 * k + n * 1.5, y, Francis.z - n * 1.7 * k + c * 1.5], a = P(s), b = P(-s); Eggs[pick(['w', 'g'])].add(...a, 0, 0, 0, { l: 3, home: b, dur: .8, sx: a[0], sy: a[1], sz: a[2], arc: 3.2 }); };
  const isNew = urlP.get('new') === '1'; Game.load(); if (isNew) { Game.reset(); try { const u = new URL(location.href); u.searchParams.delete('new'); history.replaceState(null, '', u); } catch (e) {} }
  Act.fresh(); UI.init(); Input.init($('gc')); Sound.music(); const wake = () => { Sound.init(); Sound.music(); }; for (const n of ['pointerdown', 'keydown']) addEventListener(n, wake, { once: true });
  if (!isNew) { if (ST.fox || Game.foxDue()) Loop.fox(); else { const o = Game.offline(); if (o) { Act.fresh(); Loop.offline(o); } } } Game.lt = Date.now(); Game.on = true; if (!isUnlimited && ST.trial >= CFG.trial) Trial.end(); UI.trial(Trial.rem());
  try { const w = tg(); if (w) { w.ready(); w.expand(); if (w.disableVerticalSwipes) w.disableVerticalSwipes(); } } catch (e) {}
  addEventListener('pagehide', () => Act.leave()); addEventListener('beforeunload', () => Act.leave()); document.addEventListener('visibilitychange', () => { if (document.hidden) { Act.leave(); Sound.hide(true); } else { Sound.hide(false); Loop.last = performance.now(); } });
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false }); requestAnimationFrame(n => { Loop.last = n; Loop.frame(n); });
})();
