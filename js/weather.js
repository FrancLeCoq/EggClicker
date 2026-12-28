/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — la météo : pluie, orage, foudre ciblée, tornade,
   grêle, neige, brouillard, canicule, arc-en-ciel, aurore.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const WX = {
  clear: { i: '☀️', T: { over: .05, wind: .35 } }, rain: { i: '🌧️', d: 42, w: 18, T: { over: .75, dark: .2, wind: .8, wet: 1, fog: .1 } }, storm: { i: '⛈️', d: 56, w: 26, T: { over: 1, dark: .85, wind: 1.6, wet: 1, fog: .08 } },
  tornado: { i: '🌪️', d: 30, w: 13, T: { over: 1, dark: .55, wind: 2.4, fog: .14 } }, hail: { i: '🧊', d: 30, w: 11, T: { over: .9, dark: .42, wind: 1, wet: .3 } }, snow: { i: '❄️', d: 50, w: 12, T: { over: .55, dark: .04, wind: .45, snow: 1, fog: .14 } },
  fog: { i: '🌫️', d: 40, w: 9, T: { over: .5, dark: .05, wind: .15, fog: .62 } }, heat: { i: '🔥', d: 42, w: 13, T: { over: 0, wind: .08 } }, rainbow: { i: '🌈', d: 26, w: 0, T: { over: .12, rb: 1, wind: .35, wet: .4 } }, aurora: { i: '🌌', d: 45, w: 14, T: { over: 0, aur: 1, wind: .3 } }
};
/* Gouttes et flocons : tout est calculé par la carte graphique */
const skyfall = (snow, N) => {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) { a[i * 4] = Math.random(); a[i * 4 + 1] = Math.random(); a[i * 4 + 2] = Math.random(); a[i * 4 + 3] = i / N; } g.setAttribute('o', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime, uA: { value: 0 }, uW: { value: 0 }, uB: { value: 0 } },
    vertexShader: `attribute vec4 o;uniform float uTime,uA,uW;varying vec2 vQ;varying float vA;void main(){vQ=position.xy;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),P;vA=step(o.w,uA)*uA;
      ${snow ? `float y=fract(o.y-uTime*(.05+o.w*.05));P=vec3((o.x-.5)*36.+sin(uTime*(.6+o.w)+o.z*30.)*1.1+(1.-y)*uW*4.,y*20.-3.,(o.z-.5)*30.+3.);vec3 Q=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float s=.12+o.w*.17;P+=R*position.x*s+Q*position.y*s;` : `float y=fract(o.y-uTime*(1.15+o.w*.5));P=vec3((o.x-.5)*42.+(1.-y)*uW*7.-uW*3.,y*24.-4.,(o.z-.5)*32.+3.);vec3 D=normalize(vec3(uW*-.3,1.,0.));P+=R*position.x*.05+D*position.y*(1.1+o.w*.9);`}
      gl_Position=vA>.0?projectionMatrix*viewMatrix*vec4(P,1.):vec4(9.);}`,
    fragmentShader: snow ? 'varying vec2 vQ;varying float vA;void main(){float a=smoothstep(.5,.12,length(vQ))*.95*vA;gl_FragColor=vec4(vec3(1.,1.02,1.08)*a,a);}' : 'uniform float uB;varying vec2 vQ;varying float vA;void main(){float a=(1.-abs(vQ.x)*2.)*smoothstep(.5,.1,abs(vQ.y))*.42*vA;gl_FragColor=vec4(vec3(.72,.85,1.)*(1.+uB*3.)*a,a*.75);}' })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); return m;
};
const cloudG = g => { const R = seeded(4); for (const [x, y, z, r] of [[0, 0, 0, 1.15], [-1.05, -.12, .1, .85], [1.05, -.1, .05, .9], [-.5, .62, -.1, .85], [.55, .55, 0, .8], [-1.75, -.3, 0, .5], [1.78, -.3, 0, .52], [0, -.32, .5, .8]]) g.sph(r, '#3d4666', { p: [x, y, z], top: '#8892b8', seg: 16, seg2: 12, jit: .04, rng: R }); for (const s of [1, -1]) g.sph(.3, '#ffffff', { s: [1, 1.15, .5], p: [s * .48, .08, 1.12], emit: .25 }).sph(.14, '#1a1430', { p: [s * .42, .02, 1.27], gloss: 1 }).rbox(.7, .17, .16, '#20263c', { p: [s * .52, .46, 1.18], r: [0, 0, s * .45], rad: .06 }); g.tor(.26, .07, '#20263c', { p: [0, -.55, 1.24], arc: PI, seg: 12 }); };

const Weather = {
  cur: 'clear', t: 0, dur: 0, next: 'rain', nextIn: 42, warned: false, charges: [], bolts: [], ices: [], amt: { rain: 0, snow: 0 }, tor: null, nb: 0, tk: 0, seen: 0,
  init() {
    this.rain = skyfall(false, 1000); this.snow = skyfall(true, 700);
    this.pool = [0, 1, 2].map(() => { const mat = mkMat(), g = new THREE.Group(), m = mesh(cloudG, mat); g.add(m); g.visible = false; scene.add(g); return { g, m, mat }; });
    this.bp = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 7, 13), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.visible = false; m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return m; });
    const hg = new Geo(); hg.ico(.17, '#eaf6ff', { gloss: 1, emit: .15 }); this.stones = new Swarm(hg.build(), MAT, 90, { g: 26, b: .42, r: .12, fric: 2, cast: false });
    this.ice = [0, 1].map(() => { const mat = mkMat(), m = mesh(g => { g.ico(1.15, '#bfe6ff', { det: 1, jit: .3, rng: seeded(3), gloss: 1, emit: .12, top: '#ffffff' }); for (let i = 0; i < 5; i++) g.cone(.3, .9, '#dff4ff', { p: [Math.cos(i * 1.26) * 1, Math.sin(i * 1.26) * 1, .1], r: [0, 0, i * 1.26 - H2], seg: 5, gloss: 1, emit: .1 }); }, mat); m.visible = false; scene.add(m); return { m, mat }; });
    // Tornade : trois manteaux de poussière qui tournent, deux yeux pas contents
    const tg = new THREE.CylinderGeometry(1, 1, 1, 30, 26, true); tg.translate(0, .5, 0); this.tg = new THREE.Group(); this.tm = [0, 1, 2].map(i => { const m = new THREE.Mesh(tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime, tN: U.tNoise, a: { value: 0 }, h: { value: 0 }, k: { value: i }, b: { value: 0 } },
      vertexShader: 'uniform float uTime,k,a;varying vec2 vU;varying float vF;void main(){float y=position.y,r=(.35+pow(y,1.7)*4.4)*(1.-k*.2)*(.5+a*.5);float an=atan(position.z,position.x);vU=vec2(an/6.2832+.5,y);r*=1.+sin(an*3.+uTime*5.-y*9.)*.06;vec3 p=vec3(cos(an)*r,y*12.5,sin(an)*r);p.x+=sin(uTime*2.1+y*4.)*(.25+y*1.3);p.z+=cos(uTime*1.7+y*3.6)*(.2+y*.9);vec4 mv=modelViewMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*vec3(cos(an),.25,sin(an)));vF=abs(dot(n,normalize(mv.xyz)));gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D tN;uniform float uTime,a,h,k,b;varying vec2 vU;varying float vF;void main(){float s=1.6+k*.7;float n=texture2D(tN,vec2(vU.x*2.-uTime*s*.5+vU.y*1.2,vU.y*1.6-uTime*.35+k*.3)).r;float st=texture2D(tN,vec2(vU.x-uTime*s*.5+vU.y*2.4,vU.y*7.)).r;float d=smoothstep(.3,.72,n*.55+st*.55);d*=smoothstep(.02,.4,vF)*smoothstep(1.,.78,vU.y)*a*.72;vec3 c=mix(vec3(.36,.31,.3),vec3(.82,.76,.7),st*.9+.1);c=mix(c,vec3(1.5,1.2,1.),h);c+=b*vec3(.6,.7,1.);gl_FragColor=vec4(c*d,d);}' })); m.frustumCulled = false; m.renderOrder = 5; this.tg.add(m); return m; });
    this.tEye = mesh(g => { for (const s of [1, -1]) g.sph(.62, '#ffffff', { s: [1, 1.1, .45], p: [s * .85, 0, 0], emit: .35 }).sph(.27, '#2a1a20', { p: [s * .74, -.08, .28], gloss: 1 }).rbox(1.45, .34, .3, '#3b3036', { p: [s * .95, .78, .12], r: [0, 0, s * .42], rad: .1 }); g.lathe([[.001, 0], [.5, .02], [.5, .1], [.001, .12]], '#2a1a20', { p: [0, -1.05, .1], r: [H2, 0, 0], s: [1.3, 1, .8] }); }, MAT); this.tg.add(this.tEye); this.tg.visible = false; scene.add(this.tg);
    const dg = new Geo(); dg.rbox(.12, .07, .5, '#a8713a', { rad: .02 }); this.deb = new THREE.InstancedMesh(dg.build(), MAT, 46); this.deb.frustumCulled = false; this.deb.visible = false; scene.add(this.deb);
  },
  get night() { return !!World.moonG && World.moonG.visible; },
  icon(k) { return k === 'clear' && this.night ? '🌙' : WX[k].i; },
  /** Tirage pondéré ; les deux premiers temps sont fixes pour montrer l'orage à tous */
  roll() {
    const n = ST.stt.wx; if (n === 0) return 'rain'; if (n === 1) return 'storm'; const homes = Game.homes().length, L = Object.keys(WX).filter(k => WX[k].w && k !== this.last && (k !== 'tornado' || homes > 1) && (k !== 'hail' || homes > 0) && (k !== 'heat' || !this.night) && (k !== 'aurora' || this.night)); let s = L.reduce((a, k) => a + WX[k].w, 0) * Math.random(); for (const k of L) if ((s -= WX[k].w) <= 0) return k; return 'rain';
  },
  start(k) {
    this.last = this.cur !== 'clear' && this.cur !== 'rainbow' ? this.cur : this.last; this.cur = k; this.t = 0; this.dur = WX[k].d || 0; Game.wx = k; if (k !== 'clear') { ST.stt.wx++; if (k === 'storm') ST.stt.sto++; } if (World.sunK) World.sunK.t = k === 'heat' ? 1.35 : 1;
    if (k === 'storm') { this.nc = 4.5; this.nb = 1; } if (k === 'hail') { this.ni = 3.5; this.nh = 0; } if (k === 'tornado') { const n = 26 + Math.min(14, ST.stt.tor * 2); this.tor = { a: rnd(TAU), hp: n, max: n, k: 0, x: 0, z: 0, hitB: {}, n: 0, fl: 1, h: 0, dead: 0 }; Sound.play('alarm'); }
    if (k === 'rainbow') Sound.play('star'); if (k !== 'clear') UI.weather(k); this.nextIn = k === 'clear' ? rnd(30, 52) : 0; if (k === 'clear') { this.next = this.roll(); this.warned = false; }
  },
  end() { const w = this.cur; if ((w === 'rain' || w === 'storm' || w === 'tornado') && !this.night && Math.random() < .7) this.start('rainbow'); else this.start('clear'); },

  /* ── Éclairs ── */
  bolt(a, b, w = .26, life = .34, forks = 2) {
    const m = this.bp.find(x => !x.visible); if (!m) return; const P = [], n = 11, D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...D), pts = []; for (let i = 0; i <= n; i++) { const t = i / n, j = i && i < n ? L * .055 : 0; pts.push([a[0] + D[0] * t + rnd(-j, j), a[1] + D[1] * t + rnd(-j, j) * .4, a[2] + D[2] * t + rnd(-j, j)]); }
    const strip = (Q, w0, w1) => { for (let i = 0; i < Q.length - 1; i++) { const p = Q[i], q = Q[i + 1]; _v.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); _p.set(camera.position.x - p[0], camera.position.y - p[1], camera.position.z - p[2]); _v.cross(_p).normalize(); const wa = lerp(w0, w1, i / Q.length) * .5, wb = lerp(w0, w1, (i + 1) / Q.length) * .5, A = [p[0] + _v.x * wa, p[1] + _v.y * wa, p[2] + _v.z * wa], B = [p[0] - _v.x * wa, p[1] - _v.y * wa, p[2] - _v.z * wa], C = [q[0] + _v.x * wb, q[1] + _v.y * wb, q[2] + _v.z * wb], E = [q[0] - _v.x * wb, q[1] - _v.y * wb, q[2] - _v.z * wb]; P.push(...A, ...B, ...C, ...B, ...E, ...C); } };
    strip(pts, w, w * .6); for (let f = 0; f < forks; f++) { const s = irnd(2, n - 4), Q = [pts[s]], dx = rnd(-1, 1), dz = rnd(-.6, .6); for (let i = 1; i < 5; i++) Q.push([pts[s][0] + dx * i * L * .06 + rnd(-.2, .2), pts[s][1] - i * L * .05, pts[s][2] + dz * i * L * .05]); strip(Q, w * .55, .02); }
    m.geometry.dispose(); m.geometry = new THREE.BufferGeometry(); m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.visible = true; this.bolts.push({ m, t: life, d: life });
  },
  /** Coup de tonnerre au loin, pour l'ambiance */
  far() { const a = rnd(TAU), c = Math.cos(World.yaw), s = Math.sin(World.yaw), x = rnd(-22, 22), z = rnd(-34, -24), X = x * c + z * s, Z = -x * s + z * c; this.bolt([X, 20, Z], [X + rnd(-4, 4), -6, Z], .4, .3, 3); World.bolt = Math.max(World.bolt, .55); Gfx.flash = Math.max(Gfx.flash, calm ? 0 : .06); Sound.play('thunder', rnd(.55, 1)); },
  /** Nuage chargé au-dessus d'une cible : à disperser avant qu'il frappe */
  charge(id) {
    const c = this.pool.find(p => !p.g.visible); if (!c) return; let p; if (id === 'francis') p = [Francis.x, 0, Francis.z]; else { p = Builds.pos(id); }
    const top = id === 'francis' ? 8.2 : p[1] + Builds.L[id].top + 2.7, T = 6.2; c.g.visible = true; c.g.scale.setScalar(.01); c.mat.fx.uHit.value = 0; const ring = Rings.get(1, '#ffe14a'); if (ring) { ring.position.set(p[0], hAt(p[0], p[2]) + (id === 'francis' ? .72 : .2), p[2]); ring.scale.setScalar(id === 'francis' ? 2 : 2.9); }
    this.charges.push({ id, c, p, y: top, hp: 5, max: 5, t: T, T, k: 0, s: new Spring(0, 130, 10), ring, sx: rnd(-7, 7) }); Sound.play('charge'); UI.tip('charge');
  },
  hitCharge(q) { if (q.dead) return; q.hp--; q.s.kick(-7); q.c.mat.fx.uHit.value = 1.3; Sound.play('puff'); Parts.burst(q.c.g.position.x, q.y, q.c.g.position.z + 1, 7, { c: ['#8892b8', '#c9d0e8'], v: 5, l: .5, s: .7, g: 1, o: .7 }); Act.tapFx(q.c.g.position.x, q.y + 1.4, q.c.g.position.z, q.hp > 0 ? String(q.hp) : '💨'); if (q.hp <= 0) this.popCharge(q); },
  popCharge(q, quiet) {
    q.dead = 1; q.c.g.visible = false; if (q.ring) q.ring.visible = false; const x = q.c.g.position.x, z = q.c.g.position.z; Parts.burst(x, q.y, z, 24, { c: ['#ffffff', '#c9d0e8', '#8892b8'], v: 7, l: .9, s: 1.1, g: -.5, w: 1, o: .7 }); Parts.spark(x, q.y, z, 1.6, ['#a9d8ff', '#ffffff', '#ffe14a']); Sound.play('poof'); ST.stt.disp++; ST.coc = Math.min(100, ST.coc + 6);
    Act.reward(18, 14, [x, q.y, z], quiet ? '' : tx('dispersed'), 'elec', 7);
  },
  strike(q) {
    q.dead = 1; if (q.ring) q.ring.visible = false; const x = q.c.g.position.x, z = q.c.g.position.z, fr = q.id === 'francis', p = fr ? [Francis.x, 5.2, Francis.z] : [q.p[0], q.p[1] + Builds.L[q.id].top * .9, q.p[2]]; q.c.g.visible = false; Parts.burst(x, q.y, z, 14, { c: ['#5a648c', '#8892b8'], v: 4, l: 1, s: 1.2, g: -.6, w: 1, o: .6 });
    this.bolt([x, q.y - .5, z], p, .5, .5, 3); this.bolt([x + .4, q.y - .5, z], p, .22, .4, 2); this.bolt([x + rnd(-3, 3), 26, z - 4], [x, q.y + .5, z], .6, .4, 2); World.bolt = 1; if (!calm) Gfx.flash = .5; Gfx.shake = Math.max(Gfx.shake, 1); Gfx.zap = 1; Sound.play('thunder', 0); UI.buzz([40, 30, 90]); Rings.wave(p[0], hAt(p[0], p[2]), p[2], 6, '#bfe0ff', .6); Parts.spark(p[0], p[1], p[2], 3, ['#a9d8ff', '#ffffff', '#6ab8ff']); flashLight.position.set(p[0], p[1] + 2, p[2] + 2); flashLight.color.set('#a9c8ff'); flashLight.intensity = 500;
    if (fr) { Francis.zap(); Sound.play('zap'); ST.stt.zap++; Game.addBuff('zap', 'click', 10, 8, '⚡'); UI.toast('⚡', tx('supercharged'), '', 'gold'); return; }
    if (has('m1') && Math.random() < .6) { UI.toast('⚡', tx('rod'), '', 'good'); Act.reward(30, 24, p, tx('rod'), 'elec', 12); return; } Act.damage(q.id, 10, 'struck');
  },

  hots(L) {
    for (const q of this.charges) if (!q.dead && q.k > .4) L.push({ p: [q.c.g.position.x, q.y, q.c.g.position.z], r: 2.1, pr: 5, f: () => this.hitCharge(q) });
    const T = this.tor; if (T && !T.dead && T.k > .5) for (const y of [2, 5, 8]) L.push({ p: [T.x, y, T.z], r: 1.5 + y * .28, pr: 4, f: () => this.hitTor() });
    for (const q of this.ices) if (!q.dead) L.push({ p: [q.x, q.y, q.z], r: 1.7, pr: 5, f: () => this.hitIce(q) });
  },
  bubbles() {
    for (const q of this.charges) if (!q.dead) Bub.set('c' + q.uid, { p: [q.c.g.position.x, q.y - 2.1, q.c.g.position.z], ico: '⚡', n: q.hp, k: q.t / q.T, cls: 'warn', act: () => this.hitCharge(q) });
    const T = this.tor; if (T && !T.dead) Bub.set('tor', { p: [T.x, 2.4, T.z], ico: '🌪️', n: T.hp, k: T.hp / T.max, cls: 'warn', act: () => this.hitTor() });
    for (const q of this.ices) if (!q.dead) Bub.set('i' + q.uid, { p: [q.x, q.y + 1.9, q.z], ico: '🧊', n: q.hp, k: q.t, cls: 'warn', act: () => this.hitIce(q) });
  },

  hitTor(n = 1) { const T = this.tor; if (!T || T.dead) return; T.hp -= n; T.h = 1; Sound.play('puff'); Parts.dust(T.x + rnd(-1, 1), rnd(2, 7), T.z + 1, .7); if (Math.random() < .5) Act.eggAt(T.x, 5, T.z, 'w', 8); Game.add(Game.clickBase() * 2); Act.tapFx(T.x + rnd(-1.5, 1.5), 7, T.z, '−' + n); if (T.hp <= 0) { T.dead = 1; ST.stt.tor++; Sound.play('poof'); Sound.play('gold'); for (let i = 0; i < 18; i++) Act.eggAt(T.x, rnd(2, 9), T.z, Math.random() < .2 ? 'g' : 'w', 9); Parts.burst(T.x, 5, T.z, 40, { c: ['#d8c8b0', '#ffffff', '#a89880'], v: 9, l: 1.1, s: 1.4, g: -1, w: 1.2, o: .6 }); Act.reward(70, 60, [T.x, 6, T.z], '', 'g', 0); UI.toast('🌪️', tx('torOk'), '', 'good'); this.t = Math.max(this.t, this.dur - 2.5); } },
  dropIce() {
    const e = this.ice.find(x => !x.m.visible); if (!e) return; const L = Game.targets(), id = L.length && Math.random() < .85 ? pick(L) : null, p = id ? Builds.pos(id) : [rnd(-5, 5), 0, rnd(6, 9)], top = id ? p[1] + Builds.L[id].top * .8 : hAt(p[0], p[2]); e.m.visible = true; const ring = Rings.get(1, '#9fe0ff'); if (ring) { ring.position.set(p[0], hAt(p[0], p[2]) + .2, p[2]); ring.scale.setScalar(2.4); } const n = Game.taps(4); this.ices.push({ uid: ++this.seen, e, id, x: p[0], z: p[2], y0: 15, y1: top, y: 15, t: 1, hp: Math.min(4, n + 1), ring }); Sound.play('whoosh');
  },
  hitIce(q) { if (q.dead) return; q.hp--; q.e.mat.fx.uHit.value = 1.2; Sound.play('ice'); Parts.burst(q.x, q.y, q.z, 9, { c: ['#dff4ff', '#ffffff', '#9fd8ff'], v: 7, l: .6, s: .2, sh: 1 }); if (q.hp <= 0) { this.breakIce(q); Act.reward(16, 14, [q.x, q.y, q.z], tx('iceOk'), 'w', 5); } },
  breakIce(q) { q.dead = 1; q.e.m.visible = false; if (q.ring) q.ring.visible = false; for (let i = 0; i < 14; i++) this.stones.add(q.x, q.y, q.z, rnd(-6, 6), rnd(2, 8), rnd(-6, 6), { l: rnd(1.5, 3), k: rnd(1, 2.4) }); Parts.burst(q.x, q.y, q.z, 22, { c: ['#dff4ff', '#ffffff', '#9fd8ff'], v: 9, l: .8, s: .26, sh: 1 }); },
  /** Le cocorico souffle les nuages, brise la glace et entame la tornade */
  blast() { for (const q of [...this.charges]) if (!q.dead) this.popCharge(q, true); for (const q of [...this.ices]) if (!q.dead) { this.breakIce(q); Act.reward(16, 14, [q.x, q.y, q.z], tx('iceOk'), 'w', 4); } this.hitTor(12); if (this.cur === 'storm') this.nc = Math.max(this.nc, 7); },

  update(dt, t) {
    this.t += dt; const k = this.cur, W = WX[k]; Object.assign(World.T, { over: 0, dark: 0, wind: .35, snow: 0, wet: 0, fog: 0, rb: 0, aur: 0 }, W.T); if (k === 'clear' && this.night) World.T.aur = .18;
    if (k === 'clear') { this.nextIn -= dt; if (!Ev.block() || this.nextIn > 6) { if (this.nextIn < 7 && !this.warned) { this.warned = true; if (['storm', 'tornado', 'hail'].includes(this.next)) { UI.toast(WX[this.next].i, tx('warn.' + this.next), '', 'warn'); this.far(); } } if (this.nextIn <= 0) this.start(this.next); } else this.nextIn = 6; }
    else if (this.t >= this.dur && !this.charges.length && !this.ices.length) this.end();
    // Précipitations
    const ending = this.dur - this.t < 3; const A = this.amt; A.rain = damp(A.rain, (k === 'rain' ? .75 : k === 'storm' ? 1 : k === 'hail' ? .25 : 0) * (ending ? .2 : 1), .8, dt); A.snow = damp(A.snow, k === 'snow' ? 1 : 0, .6, dt); this.rain.visible = A.rain > .02; this.snow.visible = A.snow > .02; const ru = this.rain.material.uniforms, su = this.snow.material.uniforms; ru.uA.value = A.rain * (Gfx.q ? 1 : .6); ru.uW.value = U.uWind.value; ru.uB.value = World.bolt; su.uA.value = A.snow; su.uW.value = U.uWind.value;
    if (A.rain > .1) for (let i = 0; i < 2; i++) if (Math.random() < A.rain) { const a = rnd(TAU), r = Math.sqrt(Math.random()) * 12, x = Math.sin(a) * r, z = Math.cos(a) * r; Parts.emit(x, hAt(x, z) + .1, z, rnd(-.6, .6), rnd(1, 2), rnd(-.6, .6), .25, .16, '#d5ecff', 0, 8, 0, .7); }
    // Orage
    if (k === 'storm') { this.nb -= dt; if (this.nb <= 0) { this.nb = rnd(2.4, 6); this.far(); } this.nc -= dt; if (this.nc <= 0 && this.dur - this.t > 8) { this.nc = rnd(6.5, 10) - Math.min(2, ST.stt.sto * .15); const L = Game.targets().filter(id => !this.charges.some(c => c.id === id)); const down = Object.keys(ST.dm).length; if (this.charges.length < 2) { if (L.length && down < 3 && Math.random() < .78) this.charge(pick(L)); else if (!this.charges.some(c => c.id === 'francis')) this.charge('francis'); } } }
    for (let i = this.charges.length - 1; i >= 0; i--) {
      const q = this.charges[i]; if (!q.uid) q.uid = ++this.seen; if (q.dead) { this.charges.splice(i, 1); continue; } q.k = Math.min(1, q.k + dt * 1.4); if (q.id === 'francis') { q.p[0] = Francis.x; if (q.ring) q.ring.position.x = Francis.x; } const e = smooth(0, 1, q.k); q.t -= dt; q.s.t = 0; const s = q.s.step(dt), u = 1 - q.t / q.T, g = q.c.g; g.position.set(q.p[0] + q.sx * (1 - e), q.y + (1 - e) * 5 + Math.sin(t * 3 + i) * .15, q.p[2] + .4 * (1 - e)); g.rotation.set(0, World.yaw, Math.sin(t * 34) * .05 * u); const S = Math.max(.01, e * (.78 + u * .3)); g.scale.set(S * (1 - s * .35), S * (1 + s * .5), S);
      const f = q.c.mat.fx; f.uHit.value = damp(f.uHit.value, Math.sin(t * (10 + u * 26)) > .55 ? u * .7 : 0, 14, dt); if (q.ring) { q.ring.material.uniforms.a.value = .55 + u * .6; q.ring.scale.setScalar((q.id === 'francis' ? 2.3 : 2.9) * (1 - u * .25)); } if (Math.random() < dt * (3 + u * 16)) Parts.emit(g.position.x + rnd(-1.4, 1.4), q.y - .8, g.position.z + rnd(-.5, .9), rnd(-1, 1), rnd(-4, -1), 0, .3, .28, '#a9d8ff', 3, 0, 0, 1, 2); if (u > .45 && Math.random() < dt * 5 * u) this.bolt([g.position.x + rnd(-1, 1), q.y - .6, g.position.z], [g.position.x + rnd(-1.6, 1.6), q.y - rnd(1.6, 2.8), g.position.z + .4], .09, .12, 0); if (q.t <= 0) this.strike(q);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) { const b = this.bolts[i]; b.t -= dt; const u = b.t / b.d; b.m.material.opacity = Math.max(0, u * (Math.random() < .25 ? .35 : 1)); if (b.t <= 0) { b.m.visible = false; this.bolts.splice(i, 1); } }
    // Grêle
    if (k === 'hail' && !ending) { this.nh -= dt; if (this.nh <= 0) { this.nh = Gfx.q ? .06 : .12; const a = rnd(TAU), r = Math.sqrt(Math.random()) * 13; this.stones.add(Math.sin(a) * r, 17, Math.cos(a) * r, 1, -14, 0, { l: rnd(2, 3), k: rnd(.6, 1.3) }); if (Math.random() < .4) Sound.play('hail'); } this.ni -= dt; if (this.ni <= 0 && this.dur - this.t > 7) { this.ni = rnd(4.5, 7); this.dropIce(); } }
    for (let i = this.ices.length - 1; i >= 0; i--) { const q = this.ices[i]; if (q.dead) { this.ices.splice(i, 1); continue; } q.t -= dt / 5; q.y = lerp(q.y1, q.y0, Math.pow(Math.max(0, q.t), .8)); q.e.m.position.set(q.x, q.y, q.z); q.e.m.rotation.set(t * 1.3, t * 1.7, 0); q.e.mat.fx.uHit.value = damp(q.e.mat.fx.uHit.value, 0, 9, dt); if (q.ring) q.ring.scale.setScalar(2.6 - (1 - q.t)); if (q.t <= 0) { this.breakIce(q); Sound.play('crash'); Gfx.shake = Math.max(Gfx.shake, .6); if (q.id && !ST.dm[q.id]) Act.damage(q.id, 6, 'wrecked'); else Parts.dust(q.x, q.y1, q.z, 1.4); } }
    this.stones.update(dt);
    // Tornade
    const T = this.tor; if (T) {
      const live = k === 'tornado' && !T.dead && this.dur - this.t > 2; T.k = damp(T.k, live ? 1 : 0, live ? 1.4 : 2.4, dt); T.n += dt; T.h = damp(T.h, 0, 8, dt); const q = T.n * .42, slow = T.h > .2 ? .4 : 1; T.x = damp(T.x, Math.sin(q + T.a) * 8.2 + Math.sin(q * 2.3) * 1.6, 1.6 * slow, dt); T.z = damp(T.z, Math.cos(q * 1.3 + T.a) * 6.6 - 1.2, 1.6 * slow, dt); this.tg.visible = T.k > .02; this.tg.position.set(T.x, Math.max(-1, hAt(T.x, T.z)) - .2, T.z); const sc = .55 + .45 * T.k; this.tg.scale.set(sc, sc, sc); for (const m of this.tm) { const u = m.material.uniforms; u.a.value = T.k * (.55 + .45 * Math.max(0, T.hp / T.max)); u.h.value = T.h * .6; u.b.value = World.bolt; }
      this.tEye.position.set(Math.sin(t * 2.1 + 2.1) * .9 + Math.sin(World.yaw) * 2.5, 6.4, Math.cos(World.yaw) * 2.5 + Math.cos(t * 1.7 + 1.8) * .6); this.tEye.rotation.set(0, World.yaw, Math.sin(t * 5) * .12); this.tEye.scale.setScalar(Math.max(.01, T.k * (1 + T.h * .25))); this.deb.visible = this.tg.visible; for (let i = 0; i < 46; i++) { const y = (i * .27 + t * .35 * (1 + i % 3 * .3)) % 1, r = (.6 + Math.pow(y, 1.5) * 4.6) * (1 + (i % 5) * .05), a = i * 2.4 + t * (6 - y * 2.4); _m.compose(_p.set(T.x + Math.cos(a) * r + Math.sin(t * 2.1 + y * 4) * y, y * 11 * T.k + this.tg.position.y, T.z + Math.sin(a) * r), _q.setFromEuler(_e.set(a * 2, a, i)), _s.setScalar(T.k * (.6 + (i % 4) * .3))); this.deb.setMatrixAt(i, _m); } this.deb.instanceMatrix.needsUpdate = true;
      if (live) { if (Math.random() < dt * 22) Parts.dust(T.x + rnd(-1, 1), hAt(T.x, T.z), T.z + rnd(-1, 1), .5); T.fl -= dt; if (T.fl <= 0) { T.fl = .4; Crit.fling(T.x, T.z, 2.6); if (Math.random() < .5) Act.eggAt(T.x, 3, T.z, 'w', 7); } if (T.k > .7 && Object.keys(T.hitB).length < 2) for (const id of Game.targets()) { const p = Builds.pos(id); if (!T.hitB[id] && Math.hypot(p[0] - T.x, p[2] - T.z) < 2.7) { T.hitB[id] = 1; Act.damage(id, 12, 'wrecked'); break; } } if (this.dur - this.t < 2.1) UI.toast('🌪️', tx('torGo'), ''); }
      if (T.k < .02 && !live) { this.tor = null; this.tg.visible = this.deb.visible = false; }
    }
    // Neige qui scintille, chaleur, coq
    if (k === 'heat' && Math.random() < dt * 5) { const a = rnd(TAU), r = rnd(3, 11); Parts.emit(Math.sin(a) * r, hAt(Math.sin(a) * r, Math.cos(a) * r) + .2, Math.cos(a) * r, 0, 1.3, 0, 1.6, 1.1, '#fff0c0', .22, -.4, .8, 1); }
    const down = this.charges.some(c => c.id === 'francis'); Francis.weather = k === 'rain' || k === 'hail' ? 'rain' : k === 'storm' ? (down ? 'storm' : 'rain') : k === 'snow' || k === 'heat' || k === 'tornado' ? k : 'clear'; if (down && Francis.scared < .2) Francis.scared = .4; Game.shelter = k === 'storm' || k === 'hail' || k === 'tornado' || k === 'rain';
    Gfx.gloom = damp(Gfx.gloom, World.dark * .75 * (1 - U.uNight.value * .45), 3, dt); Sound.ambient(dt, A.rain, clamp((U.uWind.value - .5) * .22, 0, .5) + (T ? T.k * .25 : 0), Game.fever > 0 ? 3 : Ev.boss() ? 2 : k === 'storm' || k === 'tornado' ? 1 : 0);
  }
};
