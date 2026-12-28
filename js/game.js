/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — économie, sauvegarde, défis, trophées, costumes
   La sauvegarde reste celle de la v1 (francEC_v4), avec des champs en plus.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const CFG = { trial: 600, wallet: 'https://franclecoq.github.io/Wallet/connect-wallet.html', home: './index.html', hour: 25 };
const KEY = 'francEC_v4', FOX_KEY = 'francFoxChance';
// Illimité seulement si l'accueil a vraiment trouvé du $FRANC dans le wallet
const isUnlimited = urlP.get('mode') === 'unlimited' && store.get('flc_holder') === 'true';
const PROD = [['chick', 15, .1], ['hen', 100, 1], ['coop', 1e3, 5], ['farm', 1e4, 25], ['auto', 1e5, 100], ['factory', 1e6, 500], ['lab', 1e7, 1e3], ['space', 1e8, 1e4], ['franc', 1e9, 1e5], ['paradox', 1e11, 1e6]].map(([id, base, eps]) => ({ id, base, eps }));
const PBY = Object.fromEntries(PROD.map(p => [p.id, p]));
const MILES = [10, 25, 50, 100, 200];
const rq = (t, a, n) => n === undefined ? { t, n: a } : { t, id: a, n };
const UPG = [
  { id: 'b0', cost: 10, type: 'special' }, { id: 'u1', cost: 100, type: 'click', mult: 2, req: rq('clicks', 10) }, { id: 'p1', cost: 500, type: 'prod', target: 'chick', mult: 2, req: rq('prod', 'chick', 10) }, { id: 'u2', cost: 1e3, type: 'click', mult: 2, req: rq('prod', 'hen', 5) },
  { id: 'p2', cost: 5e3, type: 'prod', target: 'hen', mult: 2, req: rq('prod', 'hen', 10) }, { id: 'm2', cost: 6e3, type: 'perk', req: rq('rep', 1) }, { id: 'm1', cost: 15e3, type: 'perk', req: rq('prod', 'coop', 5) }, { id: 'c1', cost: 2e4, type: 'perk', req: rq('eps', 50) }, { id: 'p3', cost: 25e3, type: 'prod', target: 'coop', mult: 2, req: rq('prod', 'coop', 10) },
  { id: 'u3', cost: 5e4, type: 'click', mult: 3, req: rq('prod', 'coop', 10) }, { id: 'm5', cost: 75e3, type: 'perk', req: rq('eps', 150) }, { id: 'p4', cost: 25e4, type: 'prod', target: 'farm', mult: 2, req: rq('prod', 'farm', 10) }, { id: 'm4', cost: 3e5, type: 'perk', req: rq('eps', 500) }, { id: 'm7', cost: 8e5, type: 'perk', req: rq('eps', 1200) },
  { id: 'm3', cost: 15e5, type: 'perk', req: rq('rep', 5) }, { id: 'p5', cost: 3e6, type: 'prod', target: 'auto', mult: 2, req: rq('prod', 'auto', 10) }, { id: 'c2', cost: 4e6, type: 'perk', req: rq('eps', 1e4) }, { id: 'u4', cost: 5e6, type: 'click', mult: 4, req: rq('prod', 'farm', 25) }, { id: 'p6', cost: 3e7, type: 'prod', target: 'factory', mult: 2, req: rq('prod', 'factory', 10) }, { id: 'm6', cost: 6e7, type: 'perk', req: rq('rep', 10) },
  { id: 'p7', cost: 4e8, type: 'prod', target: 'lab', mult: 2, req: rq('prod', 'lab', 10) }, { id: 'u5', cost: 5e8, type: 'click', mult: 5, req: rq('prod', 'factory', 25) }, { id: 'c3', cost: 2e9, type: 'perk', req: rq('eps', 1e6) }, { id: 'p8', cost: 6e9, type: 'prod', target: 'space', mult: 2, req: rq('prod', 'space', 10) }, { id: 'g1', cost: 1e10, type: 'global', mult: 1.75, req: rq('prod', 'coop', 25) }, { id: 'g3', cost: 2e10, type: 'global', mult: 2, req: rq('prod', 'auto', 50) }, { id: 'p9', cost: 1e11, type: 'prod', target: 'franc', mult: 2, req: rq('prod', 'franc', 10) }
];
const UBY = Object.fromEntries(UPG.map(u => [u.id, u]));
const ACH = [
  ['a1', '🥚', s => s.cl >= 1 || s.stt.cl >= 1], ['a2', '✋', s => s.stt.cl >= 100], ['a3', '💪', s => s.stt.cl >= 1e3], ['a4', '🌾', s => totB(s) >= 1], ['a5', '🏡', s => totB(s) >= 10], ['a6', '💰', s => totB(s) >= 100], ['a7', '🏰', s => totB(s) >= 1e3], ['a8', '🥬', s => s.te >= 1e3], ['a9', '🌽', s => s.te >= 1e6], ['a10', '🌟', s => s.te >= 1e9], ['a11', '🧺', s => PROD.every(p => s.pr[p.id] >= 1)], ['a12', '🛒', s => s.up.length >= 5], ['a13', '✨', s => s.up.length >= UPG.length], ['a14', '🪶', s => s.ps >= 1], ['a15', '👑', s => s.ps >= 10],
  ['b1', '🔨', s => s.stt.rep >= 1], ['b2', '👷', s => s.stt.rep >= 15], ['b3', '⛈️', s => s.stt.disp >= 10], ['b4', '⚡', s => s.stt.zap >= 1], ['b5', '🌪️', s => s.stt.tor >= 1], ['b6', '🕺', s => s.stt.fev >= 1], ['b7', '🌡️', s => s.stt.fev >= 20], ['b8', '🏅', s => s.stt.crit >= 50], ['b9', '🐹', s => s.stt.mole >= 40], ['b10', '🦊', s => s.stt.fox >= 10], ['b11', '🛸', s => s.stt.ufo >= 1], ['b12', '🎩', s => s.stt.boss >= 1], ['b13', '🦖', s => s.stt.egg >= 1], ['b14', '📣', s => s.stt.coc >= 10], ['b15', '🎯', s => s.stt.q >= 25], ['b16', '🧢', s => s.sk.length >= 6]
].map(([id, ico, chk]) => ({ id, ico, chk }));
const SKINS = [['beret', () => true], ['paille', s => s.stt.cl >= 500], ['chantier', s => s.stt.rep >= 5], ['toque', s => s.stt.crit >= 30], ['disco', s => s.stt.fev >= 6], ['pirate', s => s.stt.boss >= 1], ['astro', s => s.pr.space >= 1], ['couronne', s => s.ps >= 1], ['phenix', s => s.stt.phx >= 1], ['or', s => s.ach.length >= 22]].map(([id, chk]) => ({ id, chk }));
const STAGES = [0, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e9];
/* Défis : compteur suivi, objectif selon le niveau, condition d'apparition */
const QUESTS = { cl: { i: '👆', g: l => 60 + l * 25 }, buy: { i: '🛒', g: l => 4 + l * 2 }, crit: { i: '🌟', g: l => 3 + l }, fev: { i: '🔥', g: l => 1 + (l >> 2) }, coc: { i: '📣', g: l => 1 + (l >> 2) }, c5: { i: '⚡', g: l => 1 + (l >> 1) }, rep: { i: '🔨', g: l => 1 + (l >> 2), ok: () => Game.homes().length > 0 }, disp: { i: '⛈️', g: l => 1 + (l >> 1), ok: () => ST.stt.sto > 0 }, mole: { i: '🐹', g: l => 6 + l }, gh: { i: '🐔', g: l => 1 + (l >> 3) }, fox: { i: '🦊', g: l => 1 + (l >> 2), ok: () => totB(ST) > 5 }, star: { i: '🌠', g: l => 5 + l, ok: () => ST.stt.star > 0 } };
const STT0 = { cl: 0, buy: 0, crit: 0, fev: 0, coc: 0, rep: 0, disp: 0, mole: 0, gh: 0, fox: 0, c5: 0, ufo: 0, star: 0, boss: 0, tor: 0, egg: 0, hit: 0, zap: 0, q: 0, sto: 0, phx: 0, wx: 0 };
const newState = () => { const s = { eggs: 0, te: 0, le: 0, cl: 0, cv: 1, gm: 1, pr: {}, pm: {}, up: [], ach: [], ps: 0, pl: 0, lst: Date.now(), trial: 0, gameClock: 0, fox: 0, dm: {}, sh: {}, sk: ['beret'], skin: 'beret', qs: [], stt: { ...STT0 }, coc: 0, tip: 0 }; PROD.forEach(p => { s.pr[p.id] = 0; s.pm[p.id] = 1; }); return s; };
let ST = newState();

/* ─── Nombres ─── */
const num = (n, d) => n.toLocaleString(LANG === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
function fmt(n, big) {
  if (!isFinite(n)) return '∞'; if (n < 1e3) return n < 10 && n % 1 > .049 ? num(n, 1) : num(Math.floor(n), 0); if (big && n < 1e6) return num(Math.floor(n), 0);
  const u = LANG === 'fr' ? ['', 'k', 'M', 'Md', 'Bn', 'Bd', 'Tn', 'Td', 'Qa', 'Qd', 'Qi'] : ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No']; let o = Math.min(Math.floor(Math.log10(n) / 3 + 1e-9), u.length - 1), v = n / Math.pow(1e3, o); if (v >= 1e4) return n.toExponential(2).replace('+', ''); const d = v >= 99.95 ? 0 : big && v < 9.995 ? 2 : big ? 2 : 1; return num(Math.floor(v * Math.pow(10, d) + 1e-6) / Math.pow(10, d), d) + ' ' + u[o];
}
const totB = s => PROD.reduce((n, p) => n + (s.pr[p.id] || 0), 0);
const has = id => ST.up.includes(id);

const Game = {
  shelter: false, party: 0, fever: 0, gauge: 0, combo: 0, idle: 9, wasMax: false, buffs: [], halt: false, on: false, over: false, mode: 1, wx: 'clear', lt: Date.now(),
  /* ── Multiplicateurs ── */
  get perm() { return ST.gm * (1 + ST.pl * .02) * (1 + ST.ach.length * .01) * (ST.skin === 'couronne' ? 1.2 : 1); },
  mile(id) { const n = ST.pr[id]; let m = 1; for (const k of MILES) if (n >= k) m *= 2; return m; },
  nextMile(id) { return MILES.find(k => ST.pr[id] < k) || 0; },
  skinK(id) { return ST.skin === 'paille' && (id === 'chick' || id === 'hen') || ST.skin === 'astro' && (id === 'space' || id === 'franc') ? 1.5 : 1; },
  wxK(id) { switch (this.wx) { case 'rain': return id === 'coop' || id === 'farm' ? 2 : 1; case 'storm': return id === 'auto' || id === 'factory' || id === 'lab' ? 2 : 1; case 'heat': return id === 'chick' || id === 'hen' ? 3 : 1; case 'rainbow': return 2; case 'aurora': return ['lab', 'space', 'franc', 'paradox'].includes(id) ? 2 : 1; } return 1; },
  /** Production permanente d'un élément, sans météo, bonus ni panne */
  one(id) { return PBY[id].eps * ST.pm[id] * this.mile(id) * this.skinK(id) * this.perm; },
  base() { let s = 0; for (const p of PROD) if (ST.pr[p.id]) s += this.one(p.id) * ST.pr[p.id]; return s; },
  downK(id) { return ST.dm[id] ? (has('m3') ? .5 : 0) : 1; },
  buff(k) { let m = 1; for (const b of this.buffs) if (b.k === k) m *= b.m; return m; },
  eps() { let s = 0; for (const p of PROD) if (ST.pr[p.id]) s += this.one(p.id) * ST.pr[p.id] * this.wxK(p.id) * this.downK(p.id); return this.halt ? 0 : s * this.buff('prod') * (this.fever > 0 ? 2 : 1); },
  get cMul() { return 1 + Math.floor(this.combo * 4 + .001); },
  clickBase() { const c = (has('c1') ? .01 : 0) + (has('c2') ? .02 : 0) + (has('c3') ? .03 : 0); return ((ST.cv + (has('b0') ? 1 : 0)) * (1 + ST.pl * .02) * (1 + ST.ach.length * .01) + this.base() * c) * (ST.skin === 'or' ? 2 : 1); },
  click() { return this.clickBase() * this.cMul * (this.fever > 0 ? 3 : 1) * this.buff('click') * (this.wx === 'snow' ? 2 : 1); },
  critP() { return .03 * (has('m5') ? 2 : 1) * (this.wx === 'fog' ? 3 : 1) + (this.fever > 0 ? .06 : 0); },
  evK() { return (has('m7') ? 1.5 : 1) * (ST.skin === 'pirate' ? 1.5 : 1); },
  /** Gain d'événement : s secondes de production, avec un minimum en clics */
  prize(s, c) { return Math.ceil(Math.max(this.base() * s, this.clickBase() * c) * this.evK()); },
  add(n) { ST.eggs += n; ST.te += n; return n; },
  addBuff(key, k, m, d, ico) { const b = this.buffs.find(x => x.key === key); if (b) { b.t = Math.max(b.t, d); b.d = Math.max(b.d, d); b.m = m; } else this.buffs.push({ key, k, m, t: d, d, ico }); },
  /* ── Achats ── */
  cost(id, n) { const b = PBY[id].base * Math.pow(1.15, ST.pr[id]); return Math.ceil(n === 1 ? b : b * (Math.pow(1.15, n) - 1) / .15); },
  canMax(id) { const b = PBY[id].base * Math.pow(1.15, ST.pr[id]); let n = Math.floor(Math.log(ST.eggs * .15 / b + 1) / Math.log(1.15) + 1e-9); while (n > 0 && this.cost(id, n) > ST.eggs) n--; return Math.max(0, n); },
  qty(id) { return this.mode === 'max' ? Math.max(1, this.canMax(id)) : this.mode; },
  buy(id) { const n = this.qty(id), c = this.cost(id, n); if (ST.eggs < c) return 0; ST.eggs -= c; ST.pr[id] += n; ST.stt.buy += n; return n; },
  reqOK(r) { return !r || (r.t === 'clicks' ? ST.stt.cl >= r.n : r.t === 'prod' ? ST.pr[r.id] >= r.n : r.t === 'eps' ? this.base() >= r.n : ST.stt.rep >= r.n); },
  reqTxt(r) { return r.t === 'prod' ? `${r.n} ${tx('pl.' + r.id)}` : `${fmt(r.n)} ${tx(r.t === 'clicks' ? 'reqClicks' : r.t === 'eps' ? 'reqEps' : 'reqRep')}`; },
  apply(u) { if (u.type === 'click') ST.cv *= u.mult; else if (u.type === 'prod') ST.pm[u.target] *= u.mult; else if (u.type === 'global') ST.gm *= u.mult; },
  recomp() { ST.cv = 1; ST.gm = 1; PROD.forEach(p => ST.pm[p.id] = 1); ST.up.forEach(id => UBY[id] && this.apply(UBY[id])); },
  upgrade(u) { if (has(u.id) || !this.reqOK(u.req) || ST.eggs < u.cost) return false; ST.eggs -= u.cost; ST.up.push(u.id); this.apply(u); return true; },
  stage() { const e = this.base(); let i = 0; STAGES.forEach((s, k) => { if (e >= s) i = k; }); return i; },
  plumes() { return ST.te < 1e9 ? 0 : Math.floor(Math.sqrt(ST.te / 1e9)); },
  prestige() { const n = this.plumes(); if (n < 1) return 0; ST.pl += n; ST.ps++; ST.le += ST.te; ST.eggs = ST.te = ST.cl = 0; ST.up = []; ST.dm = {}; ST.sh = {}; ST.coc = 0; PROD.forEach(p => ST.pr[p.id] = 0); this.recomp(); this.buffs = []; this.fever = this.gauge = this.combo = 0; return n; },
  /* ── Bâtiments en panne ── */
  homes() { return DAMAGEABLE.filter(id => ST.pr[id] > 0); },
  targets() { return this.homes().filter(id => !ST.dm[id] && !ST.sh[id]); },
  taps(n) { return Math.max(2, Math.ceil(n * (has('m2') ? .5 : 1)) - (ST.skin === 'chantier' ? 3 : 0)); },
  /* ── Défis ── */
  quests() { const lv = Math.min(24, ST.stt.q); while (ST.qs.length < 3) { const L = Object.keys(QUESTS).filter(k => !ST.qs.some(q => q.k === k) && (!QUESTS[k].ok || QUESTS[k].ok()) && k !== this.lastQ), k = ST.stt.q === 0 && !ST.qs.length ? 'cl' : ST.stt.q === 0 && ST.qs.length === 1 ? 'buy' : pick(L); ST.qs.push({ k, n: QUESTS[k].g(lv), b: ST.stt[k] }); } },
  questP(q) { return clamp(ST.stt[q.k] - q.b, 0, q.n); },
  questPrize() { return Math.ceil(Math.max(this.base() * 90, this.clickBase() * 80)); },
  /* ── Sauvegarde ── */
  save() { try { ST.lst = this.lt; localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} },
  load() {
    let p = null; try { p = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} const N = newState(); if (!p || typeof p !== 'object') { ST = N; return false; }
    const old = !p.stt; ST = Object.assign(N, p); const f = newState(); for (const k of ['pr', 'pm']) { ST[k] = Object.assign(f[k], p[k] || {}); for (const q of PROD) if (!isFinite(ST[k][q.id])) ST[k][q.id] = k === 'pr' ? 0 : 1; } ST.stt = Object.assign({ ...STT0 }, p.stt || { cl: p.cl || 0 });
    for (const k of ['up', 'ach', 'sk', 'qs']) if (!Array.isArray(ST[k])) ST[k] = f[k]; for (const k of ['dm', 'sh']) if (!ST[k] || typeof ST[k] !== 'object') ST[k] = {}; for (const k of ['eggs', 'te', 'le', 'cl', 'ps', 'pl', 'trial', 'gameClock', 'coc']) if (typeof ST[k] !== 'number' || !isFinite(ST[k])) ST[k] = 0; ST.qs = ST.qs.filter(q => q && QUESTS[q.k]); if (!ST.sk.includes('beret')) ST.sk.unshift('beret'); if (!ST.sk.includes(ST.skin)) ST.skin = 'beret';
    for (const id in ST.dm) if (!DAMAGEABLE.includes(id) || !ST.pr[id] || !(ST.dm[id].h > 0)) delete ST.dm[id]; this.lt = ST.lst || Date.now(); this.recomp(); return old ? 'v1' : true;
  },
  /** Nouvelle partie : le temps d'essai déjà utilisé est conservé */
  reset() { const tr = ST.trial; ST = newState(); ST.trial = tr; store.del(FOX_KEY); this.lt = Date.now(); this.buffs = []; this.fever = this.gauge = this.combo = 0; this.halt = false; this.save(); },
  /** Gains hors ligne : 50 % pendant 8 h au plus. Au-delà de 10 min, l'équipe a tout réparé. */
  offline(now = Date.now()) { const el = (now - (ST.lst || now)) / 1e3; if (el < 30) return null; if (el > 600) ST.dm = {}; const k = ST.skin === 'phenix' ? 1 : .5; let s = 0; for (const p of PROD) if (ST.pr[p.id]) s += this.one(p.id) * ST.pr[p.id] * this.downK(p.id); const gain = s * Math.min(el, 8 * 3600) * k; if (gain < 1) return null; this.add(gain); return { gain, el, k }; },
  foxDue() { return store.get(FOX_KEY) === '1' && (Date.now() - (ST.lst || Date.now())) / 1e3 >= 28800; },
  foxRoll() { store.set(FOX_KEY, Math.random() < .333 ? '1' : '0'); },
  hour() { return (8 + ST.gameClock / CFG.hour) % 24; },
  /* ── Temps ── */
  step(dt) {
    ST.gameClock += dt; const g = this.eps() * dt; if (g > 0) this.add(g);
    this.idle += dt; if (this.idle > 1.1) { this.combo = Math.max(0, this.combo - dt * .32); if (this.combo < .9) this.wasMax = false; } if (this.idle > 4) this.gauge = Math.max(0, this.gauge - dt * .006);
    if (this.fever > 0) this.fever -= dt; for (let i = this.buffs.length - 1; i >= 0; i--) if ((this.buffs[i].t -= dt) <= 0) this.buffs.splice(i, 1);
    ST.coc = Math.min(100, ST.coc + dt * (has('m4') ? .9 : .55)); for (const id in ST.sh) if ((ST.sh[id] -= dt) <= 0) delete ST.sh[id];
  }
};
window.saveNow = () => { if (Game.on) Game.save(); };
