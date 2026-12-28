/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — Francis : modèle, squelette, costumes, gestes.
   L'avant regarde vers +z. Chaque articulation suit un ressort :
   les clics donnent des impulsions, les gestes se fondent entre eux.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const FR = { body: '#b0602a', bodyD: '#87441c', bodyL: '#d38a45', neck: '#c9732f', neckL: '#e39a52', teal: '#0c8273', tealL: '#22b59b', tealD: '#075a54', red: '#d81f2e', redL: '#f0424a', beak: '#f2a516', beakL: '#ffc83d', leg: '#f0a51c', beret: '#2a5cb4', beretL: '#5590ea', black: '#15141c' };

function buildFrancis() {
  const M = mkMat(), F = { mat: M, bones: [], hats: {}, extras: {} }, G = () => new THREE.Group(), add = (p, fn, m = M) => { const q = mesh(fn, m); p.add(q); return q; };
  const bone = (p, fn) => { const q = mesh(fn, F.boneMat || (F.boneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.7, 2), depthTest: false, transparent: true }))); q.castShadow = false; q.renderOrder = 9; q.visible = false; p.add(q); F.bones.push(q); };
  const root = F.root = G(), hips = F.hips = G(), tail = F.tail = G(), neck = F.neck = G(), head = F.head = G(), jaw = F.jaw = G(), wat = F.wat = G(), hat = F.hat = G();
  root.add(hips); hips.position.y = 1.55;
  // Une couronne de plumes autour d'une ellipse
  const ring = (g, n, y, rx, rz, tilt, len, w, col, tip, o = {}) => { const a0 = o.a0 === undefined ? -PI : o.a0, a1 = o.a1 === undefined ? PI : o.a1, full = a1 - a0 > 6; for (let i = 0; i < n; i++) { const a = a0 + (i + (full ? (o.off || 0) : .5)) / n * (a1 - a0); g.at(Math.sin(a) * rx, y, Math.cos(a) * rz, a).plume(len, w, o.cv === undefined ? .5 : o.cv, i % 2 ? col : (o.col2 || col), tip, { r: [PI - tilt, 0, 0], n: 5, th: .3, gloss: .12, sway: .02 }); } g.home(); };

  // ── Corps ──
  add(hips, g => {
    g.sph(1, FR.bodyD, { seg: 30, seg2: 22, s: [1.14, 1.18, 1.26], p: [0, .5, -.05], top: FR.bodyL, gloss: .1 });
    g.sph(1, FR.body, { seg: 22, seg2: 16, s: [.92, .8, .8], p: [0, 1.05, .28], top: FR.neckL });
    g.sph(1, FR.bodyD, { s: [.72, .6, .8], p: [0, .72, -.95], r: [.5, 0, 0], top: FR.body });
    // Plumage en écailles, plus clair sur le poitrail
    ring(g, 13, .52, 1.08, 1.14, .1, .52, .3, FR.body, '#c96a2b', { col2: '#a3551f', cv: .55 });
    ring(g, 13, .9, 1.03, 1.1, .2, .56, .3, '#b86428', '#d97c36', { col2: FR.body, off: .5 });
    ring(g, 12, 1.24, .9, .96, .34, .6, .3, '#c8662a', '#e28c44', { col2: '#b66228' });
    ring(g, 9, .95, .62, 1.42, -.35, .62, .24, '#bb6326', '#e07f36', { a0: PI - .9, a1: PI + .9, cv: -.5 });
  });
  bone(hips, g => { for (let i = 0; i < 5; i++) for (const s of [1, -1]) g.tor(.72 - Math.abs(i - 1.6) * .08, .055, '#fff', { arc: 2.5, seg: 10, seg2: 5, p: [0, 1.15 - i * .27, .05], r: [H2, 0, s > 0 ? .32 : .32 + PI] }); g.limb(1.7, .09, .07, '#fff', { p: [0, 1.5, -.45], r: [.12, 0, 0] }).sph(.3, '#fff', { s: [1.2, .6, .8], p: [0, -.25, -.2] }); });

  // ── Queue en faucilles ──
  hips.add(tail); tail.position.set(0, .95, -1.12);
  add(tail, g => {
    // Deux éventails : grandes faucilles dressées, puis petites plumes retombantes
    const T = []; for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; T.push([u * .62, .1 + Math.abs(u) * .22, 3.5 - Math.abs(u) * .5, .33, 2 + Math.abs(u) * .15, 0]); } for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; T.push([u * .8, .55 + Math.abs(u) * .18, 2.7 - Math.abs(u) * .35, .29, 2.05, 1]); } for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; T.push([u * .85, .95, 1.9, .25, 1.75, 2]); }
    T.forEach(([z, x, l, w, c, k], i) => { g.at(z * .45, -k * .12, -k * .02, PI - z * .55); g.plume(l, w, c, [FR.teal, FR.tealD, '#0a6b60'][k], i % 2 ? FR.tealL : '#17a08b', { r: [x - .28, 0, z * .55], n: 12, th: .32, gloss: .6, sway: .03, shape: t => t < .15 ? .4 + t * 4 : t > .66 ? Math.pow((1 - t) / .34, .6) : 1 }); });
    g.home(); for (let i = -2; i < 3; i++) { g.at(i * .22, -.1, .1, PI + i * .3); g.plume(.9, .24, 1, '#ae5c26', '#e08a3e', { r: [.75, 0, -i * .16], n: 5 }); } g.home();
  });
  bone(tail, g => g.limb(.7, .05, .12, '#fff', { p: [0, .5, -.4], r: [.7, 0, 0] }));

  // ── Cou et tête ──
  hips.add(neck); neck.position.set(0, 1.12, .3);
  add(neck, g => {
    g.lathe([[.01, -.5], [.86, -.36], [.92, -.05], [.78, .45], [.68, .85], [.62, 1.15], [.01, 1.5]], FR.body, { top: FR.neckL, seg: 26 });
    ring(g, 15, .3, .82, .82, .28, .82, .22, '#c4702f', '#f0a252', { cv: -.35, col2: '#b46228' });
    ring(g, 14, .72, .7, .7, .22, .8, .21, '#d87a34', '#f4ad5c', { cv: -.3, off: .5, col2: '#c96a2b' });
    ring(g, 13, 1.02, .64, .64, .18, .7, .2, '#e08a40', '#f8b968', { cv: -.25, col2: '#d2742f' });
  });
  bone(neck, g => { for (let i = 0; i < 6; i++) g.sph(.13, '#fff', { seg: 8, seg2: 6, s: [1, .75, 1], p: [0, .1 + i * .24, -.05] }); });
  neck.add(head); head.position.set(0, 1.18, .1); head.scale.setScalar(1.13);
  add(head, g => {
    g.sph(1, FR.neck, { seg: 26, seg2: 20, s: [.83, .82, .84], p: [0, .28, 0], top: '#e58d44' });
    for (const s of [1, -1]) {
      g.sph(1, FR.red, { s: [.3, .4, .34], p: [s * .56, .02, .5], gloss: .35, top: FR.redL });                 // joues
      g.sph(1, FR.red, { s: [.1, .3, .22], p: [s * .8, -.08, .12], gloss: .3 });                                // oreillons
    }
    // Crête : passe devant le béret
    g.sph(1, FR.red, { s: [.2, .34, .3], p: [0, .82, .74], r: [.5, 0, 0], gloss: .4, top: FR.redL }).sph(1, FR.red, { s: [.19, .3, .26], p: [.08, 1.12, .62], r: [.1, 0, -.35], gloss: .4, top: FR.redL }).sph(1, FR.redL, { s: [.16, .24, .2], p: [.14, 1.34, .42], r: [0, 0, -.6], gloss: .4 });
    // Bec supérieur, légèrement crochu
    const B = []; for (let i = 0; i <= 8; i++) { const t = i / 8; B.push([0, .16 - t * t * .3 + Math.sin(t * PI) * .05, .62 + t * .82]); }
    g.tube(B, .3, .02, t => new THREE.Color(FR.beak).lerp(new THREE.Color(FR.beakL), Math.sin(t * PI) * .8), { seg: 14, gloss: .6, s: [1.12, 1, 1], rad: t => .33 * Math.pow(1 - t, .62) + .015 });
    for (const s of [1, -1]) g.sph(.035, '#8a4a08', { seg: 6, seg2: 5, p: [s * .17, .26, .98] });
  });
  head.add(jaw); jaw.position.set(0, .02, .66);
  add(jaw, g => { const B = []; for (let i = 0; i <= 6; i++) { const t = i / 6; B.push([0, -.02 - t * .04, t * .56]); } g.tube(B, .24, .02, '#dd8f10', { seg: 12, gloss: .5, s: [1.1, .62, 1], rad: t => .27 * Math.pow(1 - t, .6) + .015 }).sph(1, '#9c1526', { s: [.15, .05, .26], p: [0, .07, .22] }); });
  head.add(wat); wat.position.set(0, -.12, .74);
  add(wat, g => { for (const s of [1, -1]) g.sph(1, FR.redL, { seg: 14, s: [.21, .46, .17], p: [s * .2, -.42, .02], r: [0, 0, s * .1], gloss: .45, top: FR.red }); });
  // Pièce de 1 F pendue aux lunettes
  F.coin = G(); head.add(F.coin); F.coin.position.set(.72, .2, .82);
  add(F.coin, g => { g.cyl(.25, .25, .05, '#c9cdd6', { seg: 22, p: [.05, -.42, 0], r: [H2, 0, 0], gloss: 1 }).tor(.24, .025, '#eef1f6', { p: [.05, -.42, .025], gloss: 1, seg: 22, seg2: 5 }).box(.045, .22, .03, '#6d7280', { p: [.02, -.42, .035] }).box(.12, .04, .03, '#6d7280', { p: [.07, -.33, .035] }).box(.09, .04, .03, '#6d7280', { p: [.06, -.41, .035] }); for (let i = 0; i < 4; i++) g.tor(.03, .01, '#dfe3ea', { p: [.03, -.03 - i * .045, 0], r: [0, i % 2 * H2, 0], seg: 8, seg2: 4, gloss: 1 }); });
  // Yeux : ils gardent leur éclat même quand Francis est carbonisé
  F.eyes = G(); head.add(F.eyes); F.pupils = [];
  add(F.eyes, g => { for (const s of [1, -1]) g.sph(1, '#ffffff', { seg: 16, seg2: 12, s: [.27, .31, .2], p: [s * .36, .4, .66], r: [0, s * .3, 0], emit: .12, gloss: .7 }); }, MAT);
  for (const s of [1, -1]) { const p = G(); p.position.set(s * .37, .39, .8); add(p, g => g.sph(1, '#4a2210', { seg: 14, seg2: 10, s: [.165, .19, .08], gloss: 1, top: '#7a3d1c' }).sph(1, '#0b0708', { seg: 12, seg2: 8, s: [.095, .115, .06], p: [0, 0, .04], gloss: 1 }).sph(.045, '#ffffff', { seg: 8, seg2: 6, p: [.06, .08, .085], emit: 1 }).sph(.022, '#ffffff', { seg: 6, seg2: 5, p: [-.05, -.06, .085], emit: .8 }), MAT); F.eyes.add(p); F.pupils.push(p); }
  F.lids = [1, -1].map(s => { const p = G(); p.position.set(s * .36, .4, .66); p.rotation.y = s * .3; add(p, g => g.add(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, H2), '#c4702f', { s: [.29, .33, .23], r: [0, 0, 0] })); head.add(p); return p; });
  F.brows = [1, -1].map(s => { const p = G(); p.position.set(s * .38, .82, .78); add(p, g => g.sph(1, '#4a1c0a', { seg: 10, seg2: 6, s: [.24, .06, .07], r: [0, s * .3, 0] })); head.add(p); return p; });
  // Lunettes
  F.glasses = G(); head.add(F.glasses);
  add(F.glasses, g => {
    for (const s of [1, -1]) {
      const P = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, k = .16, c = Math.cos(a), n = Math.sin(a), e = .52; const x = Math.sign(c) * Math.pow(Math.abs(c), e) * .33 * (1 + n * .1), y = Math.sign(n) * Math.pow(Math.abs(n), e) * .285; P.push([s * .39 + x, .41 + y, .9 - Math.abs(s * .39 + x) * Math.abs(s * .39 + x) * .22]); }
      g.tube(P, .062, .062, FR.black, { seg: 8, gloss: 1 }); g.box(.05, .09, .75, FR.black, { p: [s * .79, .52, .42], r: [0, s * .06, 0], gloss: .8 });
    }
    g.box(.16, .08, .07, FR.black, { p: [0, .5, .92], gloss: 1 });
  });
  F.shades = add(F.glasses, g => { for (const s of [1, -1]) g.rbox(.62, .54, .04, '#1a2130', { p: [s * .39, .41, .89], r: [0, s * .16, 0], gloss: 1, top: '#3f5680', rad: .02 }); }, MAT); F.shades.visible = false;
  bone(head, g => { g.sph(.62, '#fff', { s: [.95, .95, 1], p: [0, .3, -.05] }).cone(.2, .8, '#fff', { p: [0, .1, .95], r: [H2, 0, 0] }); });
  bone(head, g => { for (const s of [1, -1]) g.sph(.18, '#000', { p: [s * .3, .4, .5] }); });

  // ── Couvre-chefs ──
  head.add(hat); hat.position.set(0, .86, -.05);
  const H = (id, fn, m) => { const q = add(hat, fn, m); q.visible = false; F.hats[id] = q; return q; };
  const cock = (g, x, y, z, ry, k = 1) => { g.at(x, y, z, ry, k); for (const [r, c, d] of [[.25, '#f4f6fb', 0], [.19, '#d92336', .03], [.11, '#f4f6fb', .06], [.055, '#2456a8', .09]]) g.cyl(r, r, .05, c, { seg: 20, p: [0, 0, d], r: [H2, 0, 0], gloss: .5 }); g.home(); };
  const beret = (g, c = FR.beret, l = FR.beretL) => { g.lathe([[.01, .8], [.3, .79], [.65, .72], [.98, .56], [1.2, .34], [1.24, .14], [1.1, -.02], [.88, -.1], [.82, -.2], [.74, -.22]], c, { top: l, seg: 34, r: [.08, 0, -.2], p: [.1, .02, -.12], gloss: .22 }).tube([[-.06, .78, -.12], [-.1, .92, -.14], [-.02, 1.02, -.16]], .075, .05, c, { seg: 8 }); g.tor(.8, .07, '#16356b', { p: [0, -.17, -.06], r: [H2 + .06, -.12, 0], seg: 28, seg2: 7 }); };
  H('beret', g => { beret(g); cock(g, -.7, .3, .84, -.72, 1.12); });
  H('paille', g => { const w = (t, i) => i % 2 ? '#e9c06a' : '#d9a94c'; for (let i = 0; i < 9; i++) g.tor(.72 + i * .1, .062, w(0, i), { p: [0, -.06 + Math.pow(i / 8, 2) * .12, -.05], r: [H2 + .05, 0, 0], seg: 34, seg2: 6 }); g.lathe([[.01, .62], [.35, .62], [.58, .5], [.72, 0], [.74, -.1]], '#dba94b', { top: '#f3d489', seg: 26 }).cyl(.73, .75, .18, '#d92336', { p: [0, .03, 0], seg: 28, open: 1 }); for (let i = 0; i < 6; i++) g.sph(.09, '#ffffff', { seg: 8, seg2: 6, p: [-.62 + Math.cos(i * 1.047) * .11, .1 + Math.sin(i * 1.047) * .11, .5] }); g.sph(.08, '#ffc22e', { p: [-.62, .1, .55] }); });
  H('chantier', g => { g.dome(.95, '#f7b416', { s: [1, .82, 1.06], p: [0, -.12, -.04], gloss: .7, top: '#ffd84a' }).cyl(1.06, 1.06, .07, '#f7b416', { seg: 28, p: [0, -.12, .05], gloss: .6 }).rbox(.2, .12, 1.5, '#ffe27a', { p: [0, .62, -.1], rad: .05, gloss: .6 }).cyl(.2, .24, .2, '#2b3040', { p: [0, .28, .92], r: [H2, 0, 0], gloss: .6 }).cyl(.17, .17, .05, '#fff4c4', { p: [0, .28, 1.04], r: [H2, 0, 0], emit: 1.4 }); });
  H('toque', g => { g.cyl(.74, .7, .5, '#ffffff', { p: [0, .08, -.05], seg: 24 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.sph(.42, '#ffffff', { p: [Math.cos(a) * .5, .62, Math.sin(a) * .5 - .05] }); } g.sph(.6, '#ffffff', { p: [0, .82, -.05] }).cyl(.755, .72, .1, '#2456a8', { p: [0, -.1, -.05], seg: 26 }); });
  H('pirate', g => { g.sph(1, '#1b2145', { s: [1.35, .6, .62], p: [0, .22, 0], top: '#2f3a78' }).sph(1, '#1b2145', { s: [.8, .62, .72], p: [0, .3, -.05] }); const P = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * PI; P.push([Math.cos(a) * 1.36, .22 + Math.sin(a) * .62, .24 + Math.sin(a) * .2]); } g.tube(P, .06, .06, '#ffd23f', { gloss: 1 }).sph(.2, '#ffffff', { s: [1, .95, .5], p: [0, .42, .62], emit: .1 }).box(.2, .1, .1, '#ffffff', { p: [0, .25, .62] }); for (const s of [1, -1]) g.sph(.05, '#111', { p: [s * .08, .43, .72] }); });
  H('couronne', g => { g.cyl(.86, .78, .36, '#ffc22e', { seg: 24, p: [0, .1, -.05], gloss: 1, emit: .1, open: 1 }).dome(.76, '#a5182f', { p: [0, .1, -.05], s: [1, .8, 1] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a) * .84, z = Math.cos(a) * .84 - .05; g.cone(.17, .5, '#ffd23f', { seg: 5, p: [x, .5, z], gloss: 1, emit: .12 }).sph(.085, '#fff3b0', { p: [x, .77, z], emit: .5, gloss: 1 }).sph(.09, i % 2 ? '#35c6ff' : '#ff3b5c', { p: [x * 1.03, .12, z * 1.03], emit: .7, gloss: 1 }); } });
  H('disco', g => { const R = seeded(5); g.sph(1.1, '#3a1a08', { p: [0, .35, -.2] }); for (let i = 0; i < 90; i++) { const a = R() * TAU, b = Math.acos(R() * 1.5 - .5); if (Math.cos(a) > .5 && b > 1.35) continue; g.sph(.24, R() < .5 ? '#4a2310' : '#5b2c14', { seg: 7, seg2: 5, p: [Math.sin(b) * Math.sin(a) * 1.12, .35 + Math.cos(b) * 1.1, Math.sin(b) * Math.cos(a) * 1.12 - .2] }); } g.rbox(1.75, .16, .12, '#ff3b9d', { p: [0, -.02, .76], emit: .5, rad: .05 }); });
  H('astro', g => { g.tor(.92, .13, '#eef1f7', { p: [0, -1.02, .1], r: [H2, 0, 0], gloss: .7 }).tor(.92, .06, '#ff7a2e', { p: [0, -.88, .1], r: [H2, 0, 0], gloss: .7 }).cyl(.03, .03, .8, '#c9cdd6', { p: [.75, .75, -.5], r: [0, 0, -.2], gloss: 1 }).sph(.12, '#ff3b4e', { p: [.83, 1.16, -.5], emit: 1.4 }); });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.46, 26, 18), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec3 vN,vV;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 vN,vV;void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-abs(dot(n,v)),2.6);float s=pow(max(0.,dot(n,normalize(vec3(-.5,.7,.6)))),30.)+pow(max(0.,dot(n,normalize(vec3(.6,-.3,.7)))),60.)*.5;gl_FragColor=vec4(vec3(.6,.85,1.)*f*.9+s*1.6,f*.35+s*.6);}' })); glass.position.set(0, -.18, .22); glass.renderOrder = 6; F.hats.astro.add(glass);
  F.hats.phenix = G(); F.hats.phenix.visible = false; hat.add(F.hats.phenix);
  add(F.hats.phenix, g => { for (let i = 0; i < 7; i++) { g.at(0, -.1, .45 - i * .17, PI); g.plume(1.25 + Math.sin(i) * .3, .2, .9, '#ff5a1f', '#ffe27a', { r: [.1 + i * .06, 0, (i % 2 - .5) * .3], emit: .9, sway: .1 }); } g.home(); }, MAT2);
  // Bonnet de nuit, écharpe, coussin, parapluie, marteau
  F.extras.night = add(hat, g => { g.lathe([[.82, -.1], [.8, .15], [.6, .6], [.35, .95], [.2, 1.1]], '#4b5fc9', { top: '#7d8ff0', seg: 22 }).tube([[0, 1.05, 0], [.25, 1.3, 0], [.62, 1.25, 0], [.92, .95, .05], [1.05, .6, .08]], .22, .08, '#7d8ff0').sph(.19, '#ffffff', { p: [1.07, .48, .08] }).tor(.82, .13, '#ffffff', { p: [0, -.08, 0], r: [H2, 0, 0] }); }); F.extras.night.visible = false;
  F.extras.scarf = add(neck, g => { g.tor(.7, .19, '#d92336', { p: [0, 1.02, .04], r: [H2, 0, 0], seg: 24 }).tor(.7, .12, '#f4f6fb', { p: [0, 1.16, .04], r: [H2, 0, 0], seg: 24 }); for (let i = 0; i < 4; i++) g.rbox(.3, .27, .12, i % 2 ? '#f4f6fb' : '#d92336', { p: [.38 + i * .03, .82 - i * .25, .82 + i * .06], r: [-.2, .2, .1], rad: .05, sway: .02 * i }); }); F.extras.scarf.visible = false;
  F.extras.cape = add(neck, g => { const nx = 9, ny = 8, P = (i, j) => { const u = i / nx * 2 - 1, v = j / ny; return [u * (.75 + v * 1.05), .55 - v * 2.6, -.72 - v * .95 - (1 - u * u) * .35 - Math.cos(u * 9) * .09 * v]; }; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), j === ny - 1 || i === 0 || i === nx - 1 ? '#f7f2e6' : '#a5182f', { sway: .06 * j / ny }); g.tor(.78, .16, '#f7f2e6', { p: [0, .56, 0], r: [H2, 0, 0], seg: 22 }); }, MAT2); F.extras.cape.visible = false;
  F.extras.pillow = add(root, g => { g.sph(1, '#6a2a78', { s: [1.75, .42, 1.6], p: [0, .35, 0], top: '#9a4cab', seg: 26 }).tor(1.62, .09, '#ffc94a', { p: [0, .34, 0], r: [H2, 0, 0], s: [1.03, .95, 1], gloss: .7, seg: 30 }); for (let i = 0; i < 4; i++) { const a = i * H2 + .78; g.sph(.13, '#ffc94a', { p: [Math.cos(a) * 1.72, .3, Math.sin(a) * 1.58], gloss: .7 }).cone(.12, .3, '#ffc94a', { p: [Math.cos(a) * 1.78, .08, Math.sin(a) * 1.64] }); } }); F.extras.pillow.visible = false;
  F.orbs = [0, 1, 2].map(() => { const o = mesh(g => g.cyl(.3, .3, .06, '#ffc22e', { seg: 20, r: [H2, 0, 0], gloss: 1, emit: .35 }).tor(.29, .035, '#ffe38a', { gloss: 1, emit: .4 }).box(.05, .28, .09, '#a8620e', {}), MAT); o.visible = false; root.add(o); return o; });

  // ── Ailes en deux segments ──
  F.wings = [1, -1].map(s => {
    const side = G(), up = G(), lo = G(); side.scale.x = s; hips.add(side); side.position.set(s * .98, 1.12, .06); side.add(up); up.add(lo); lo.position.set(.06, -.72, -.1);
    add(up, g => { g.sph(1, '#a3551f', { s: [.3, .68, .56], p: [.05, -.36, -.04], top: '#c4702f' }); for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) g.plume(.56, .2, .35, r % 2 ? '#ae5c26' : '#bb682e', '#dc8440', { p: [.24 + r * .02, -.02 - r * .24, i * .3 - .04], r: [PI - .1 + i * -.12, 0, .16], n: 5, th: .3 }); });
    add(lo, g => { g.sph(1, '#994d1a', { s: [.2, .48, .42], p: [0, -.26, -.06] }); for (let i = 0; i < 6; i++) g.plume(1.05 - Math.abs(i - 2) * .06 + i * .05, .17, .3, i % 2 ? '#834018' : '#9a5120', '#cf7534', { p: [.12 - i * .025, -.05 - i * .015, .3 - i * .13], r: [PI + .12 + i * .13, 0, .1], n: 6, th: .24 }); for (let i = 0; i < 4; i++) g.plume(.6, .16, .3, '#ae5c26', '#e08a3e', { p: [.2, .02, .24 - i * .16], r: [PI + .1 + i * .1, 0, .16], n: 5 }); });
    bone(up, g => g.limb(.7, .08, .07, '#fff')); bone(lo, g => { g.limb(.6, .07, .05, '#fff'); for (let i = -1; i < 2; i++) g.limb(.45, .04, .03, '#fff', { p: [0, -.6, 0], r: [i * .4, 0, 0] }); });
    return { side, up, lo };
  });
  // Accessoires tenus dans l'aile droite (côté écran)
  const hand = G(); F.wings[0].lo.add(hand); hand.position.set(.05, -.95, .05); F.hand = hand;
  F.extras.umb = add(hand, g => {
    g.cyl(.045, .045, 4.4, '#3a2a22', { p: [0, 1.3, 0], seg: 8 }).tor(.16, .05, '#7a4a26', { p: [.16, -.9, 0], arc: PI, r: [PI, 0, 0], seg: 12 });
    const cs = ['#2456c8', '#f7f8fc', '#e0283a', '#2456c8', '#f7f8fc', '#e0283a', '#2456c8', '#f7f8fc', '#e0283a'], K = 9; for (let i = 0; i < K; i++) for (let j = 0; j < 5; j++) { const a = i / K * TAU, b = (i + 1) / K * TAU, f = t => [2.5 * Math.sin(t * 1.25) / Math.sin(1.25), 3.55 - (1 - Math.cos(t * 1.25)) * 1.5], [r0, y0] = f(j / 5), [r1, y1] = f((j + 1) / 5), P = (r, y, q) => [Math.cos(q) * r, y, Math.sin(q) * r]; g.quad(P(r0, y0, b), P(r0, y0, a), P(r1, y1, a), P(r1, y1, b), cs[i], { gloss: .3 }); } g.sph(.09, '#ffc94a', { p: [0, 3.62, 0] });
  }, mkMat({ side: THREE.DoubleSide })); F.extras.umb.visible = false;
  F.extras.fan = add(hand, g => { for (let i = 0; i < 9; i++) { g.plume(1.15, .13, 0, i % 2 ? '#fff1dc' : '#ffd9c2', i % 2 ? '#ff7a6b' : '#ffb35c', { p: [0, 0, .1], r: [0, 0, (i - 4) * .22], n: 4, th: .1 }); } g.cyl(.05, .05, .5, '#7a4a26', { p: [0, -.2, .1] }); }); F.extras.fan.visible = false;
  F.extras.hammer = add(hand, g => { g.cyl(.07, .08, 1.5, '#a8713a', { p: [0, .35, .1] }).rbox(.95, .42, .42, '#8d96a8', { p: [0, 1.12, .1], gloss: 1, top: '#d5dbe6', rad: .08 }).cyl(.24, .24, .08, '#ff4d5e', { p: [.5, 1.12, .1], r: [0, 0, H2] }); }); F.extras.hammer.visible = false;

  // ── Pattes ──
  F.legs = [1, -1].map(s => {
    const th = G(), sh = G(), ft = G(); root.add(th); th.add(sh); sh.position.y = -.62; sh.add(ft); ft.position.y = -.72;
    add(th, g => { g.limb(.62, .46, .2, '#8b4619', { bulge: .1 }); for (let i = 0; i < 9; i++) { g.at(0, 0, 0, i / 9 * TAU); g.plume(.42, .15, -.2, '#934a1e', '#b8602a', { p: [0, -.36, .27], r: [PI + .2, 0, 0], n: 4 }); } g.home(); });
    add(sh, g => { g.limb(.72, .14, .12, FR.leg, { bulge: 0, gloss: .4, top: '#ffc04a' }); for (let i = 1; i < 5; i++) g.tor(.13, .022, '#c97d0c', { p: [0, -i * .14, 0], r: [H2, 0, 0], seg: 12, seg2: 5 }); });
    add(ft, g => { for (const a of [-.55, 0, .55, PI]) { const l = a === PI ? .3 : .58; g.at(0, 0, 0, a); g.limb(l, .12, .085, FR.leg, { p: [0, -.02, .02], r: [-H2 + .06, 0, 0], bulge: .05, gloss: .4 }).cone(.06, .18, '#6b3f0c', { p: [0, -.06, l + .13], r: [H2 + .25, 0, 0], seg: 7 }); } g.home().sph(.15, FR.leg, { gloss: .4 }); });
    bone(th, g => g.limb(.6, .08, .07, '#fff')); bone(sh, g => g.limb(.7, .06, .05, '#fff'));
    return { th, sh, ft, s };
  });
  root.traverse(o => { if (o.isMesh) o.userData.skin = 1; });
  return F;
}

/* ══════════ Francis vivant ══════════ */
const Francis = {
  x: 0, z: 4.7, home: [0, 4.7], yaw: .42, face: 0, scale: 1, mood: 'idle', act: null, actT: 0, idleT: 0, nextAct: 5, wet: 0, char: 0, zapT: 0, gold: 0, sleepy: 0, combo: 0, clicks: 0, skin: 'beret', look: [0, 0], lookT: 0, side: 1, weather: 'clear', scared: 0, blinkT: 2, blink: 0, med: false, _s: {},
  P: ['y', 'sq', 'lean', 'roll', 'twist', 'nk', 'nkr', 'nky', 'hd', 'hdy', 'hdr', 'jaw', 'wl', 'wr', 'wlx', 'wrx', 'el', 'er', 'tail', 'tailr', 'lid', 'brow', 'cr', 'fly', 'fry', 'flz', 'frz', 'wat', 'dx', 'spin'],
  init() { this.F = buildFrancis(); this.S = {}; for (const k of this.P) this.S[k] = new Spring(0, 190, 15); this.S.wat = new Spring(0, 90, 5); this.S.sq = new Spring(0, 260, 13); this.S.y = new Spring(0, 200, 13); this.S.dx = new Spring(0, 40, 11); this.S.lid.k = 420; this.S.lid.d = 38; scene.add(this.F.root); this.setSkin(this.skin); this.ex = {}; for (const k in this.F.extras) this.ex[k] = new Spring(0, 150, 13); },
  setSkin(id) { this.skin = id; const F = this.F; for (const k in F.hats) F.hats[k].visible = k === id; F.extras.cape.visible = false; },
  /** Lance un geste : hop, cock, moonwalk, peck, stretch, sneeze, juggle, scratch, cheer, scare, dance, laugh, sad */
  play(n, d) { this.act = n; this.actT = 0; this.actD = d || { cock: 2.3, moonwalk: 3.4, peck: 1.7, stretch: 2, sneeze: 1.9, juggle: 3.2, scratch: 1.5, cheer: 1.7, scare: 1.4, dance: 4, laugh: 1.6, sad: 2.2, look: 2.2, salute: 1.6 }[n] || 1; this.idleT = 0; if (n === 'juggle') this.nextJ = 0; },
  /** Un clic : impulsions physiques, jamais deux fois pareilles */
  click(power = 1) {
    const S = this.S; this.clicks++; this.idleT = 0; if (this.act && this.act !== 'cock') this.act = null; this.side = -this.side; const k = Math.min(1.7, power);
    S.sq.kick(-5.2 * k); S.y.kick(4.4 * k); S.nk.kick(rnd(2, 5)); S.hdr.kick(rnd(2, 5) * this.side); S.wat.kick(rnd(5, 9) * this.side); S.tail.kick(rnd(3, 7)); S.roll.kick(rnd(1, 2.6) * this.side); S.jaw.kick(9);
    if (this.side > 0) { S.wl.kick(rnd(9, 16) * k); } else S.wr.kick(rnd(9, 16) * k); S.brow.kick(3); if (this.combo > .5) S.twist.kick(rnd(-3, 3));
  },
  zap() { this.zapT = 1.05; this.char = 1; this.act = null; this.idleT = 0; },
  get asleep() { return this.sleepy > .6; },
  /** Position monde du bec, du croupion, de la main */
  spot(n) { const F = this.F, o = { beak: F.jaw, butt: F.tail, hand: F.hand, head: F.head }[n]; o.updateWorldMatrix(true, false); return _v.set(0, n === 'butt' ? -.6 : 0, n === 'beak' ? .5 : 0).applyMatrix4(o.matrixWorld).clone(); },
  update(dt, t) {
    const F = this.F, S = this.S, T = this._s, w = this.weather, night = U.uNight.value; for (const k of this.P) T[k] = 0; T.wl = T.wr = .1; T.el = T.er = .12;
    this.idleT += dt; const idle = this.idleT, br = Math.sin(t * 2.1), fever = this.gold > .3;
    // Respiration, regard, clignement
    T.sq = br * .012; T.nk = br * .03; T.wl += br * .03; T.wr += br * .03; T.tail = .1 + Math.sin(t * 1.3) * .06; T.tailr = Math.sin(t * .9) * .08; T.roll = Math.sin(t * .8) * .02;
    this.lookT -= dt; if (this.lookT < 0) { this.lookT = rnd(1.2, 3.5); this.look = [rnd(-.55, .55), rnd(-.16, .2)]; } T.nky = this.look[0] * .35; T.hdy = this.look[0] * .5; T.hd = this.look[1];
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = rnd(1.6, 4.5); this.blink = .13; } this.blink -= dt; if (this.blink > 0) T.lid = 1;
    // Ambiance selon la météo
    let umb = 0, scarf = 0, fan = 0, shades = false, cap = 0, pillow = 0;
    const sleep = night > .75 && idle > 9 && !this.act && !fever && w !== 'storm' && w !== 'tornado' && this.scared <= 0; this.sleepy = damp(this.sleepy, sleep ? 1 : 0, sleep ? 1.2 : 7, dt);
    const med = this.med && idle > 7 && !sleep && !this.act && !fever && w === 'clear' && this.scared <= 0; this.medK = damp(this.medK || 0, med ? 1 : 0, med ? 2 : 8, dt);
    if (w === 'rain' && !fever) { umb = 1; T.wl = 1.02; T.wlx = -1.25; T.el = 1.12; T.lean = -.03; }
    if (w === 'snow') { scarf = 1; const s = Math.sin(t * 34) * .035 * (idle > 1 ? 1 : .3); T.roll += s; T.wl = -.02; T.wr = -.02; T.wlx = -.5; T.wrx = -.5; T.jaw = Math.max(0, s * 6); T.sq -= .03; }
    if (w === 'heat') { fan = 1; shades = true; T.wl = .55; T.wlx = -1.15; T.el = 1.5 + Math.sin(t * 11) * .35; T.jaw = .22 + Math.sin(t * 9) * .1; T.nkr = .06; }
    if (w === 'tornado') { const g = Math.sin(t * 7) * .06; T.roll = -.24 + g; T.wr = 2.15; T.wrx = -.35; T.er = .9; T.wl = .5 + g * 2; T.tailr = .5; T.cr = .16; T.lid = .35; T.wat = -.6 + g * 5; }
    if (w === 'storm' && this.scared <= 0) { T.cr = .1; T.brow = -.35; T.nky = Math.sin(t * 1.7) * .5; T.hd = -.22; T.wl = .22 + Math.sin(t * 21) * .03; T.wr = T.wl; }
    if (this.scared > 0) { this.scared -= dt; const j = Math.sin(t * 42) * .05; T.cr = .42; T.roll = j; T.wl = 1.9 + j; T.wr = 1.9 - j; T.wlx = T.wrx = -.9; T.el = T.er = 1.3; T.nk = .3; T.hd = .1; T.brow = -.7; T.jaw = .5 + j * 2; T.tail = -.5; T.lid = -.2; }
    if (this.sleepy > .05) { const k = this.sleepy; cap = k > .5 ? 1 : 0; T.cr = lerp(T.cr, .62, k); T.nk = lerp(T.nk, .5 + Math.sin(t * 1.1) * .05, k); T.hd = lerp(T.hd, .28, k); T.lid = 1; T.sq = Math.sin(t * 1.1) * .035; T.jaw = Math.max(0, Math.sin(t * 1.1)) * .14; T.nky = .25 * k; T.hdy = 0; }
    if (this.medK > .02) { const k = this.medK; pillow = 1; T.cr = lerp(T.cr, .86, k); T.y = (1.05 + Math.sin(t * 1.4) * .16) * k; T.wl = T.wr = lerp(.1, .95, k); T.wlx = T.wrx = -.7 * k; T.el = T.er = lerp(.1, 1.05, k); T.lid = 1; T.nky = T.hdy = 0; T.flz = T.frz = .5 * k; T.fly = T.fry = .25 * k; T.nk = 0; T.hd = .06; }
    // Danse, au rythme du combo
    const c = Math.max(this.combo, fever ? 1 : 0); if (c > .3 && idle < 1.3 || this.act === 'dance' || fever) { const b = t * (7 + c * 3), k = this.act === 'dance' ? .8 : c; T.roll += Math.sin(b) * .13 * k; T.y += Math.abs(Math.sin(b)) * .22 * k; T.twist = Math.sin(b * .5) * .3 * k; T.nkr = -Math.sin(b) * .2 * k; T.wl = .5 + Math.max(0, Math.sin(b)) * 1.3 * k; T.wr = .5 + Math.max(0, -Math.sin(b)) * 1.3 * k; T.fly = Math.max(0, Math.sin(b)) * .22 * k; T.fry = Math.max(0, -Math.sin(b)) * .22 * k; T.tailr = Math.sin(b * .5) * .4; }
    if (fever) { T.y += .9 + Math.sin(t * 3) * .2; T.wl += Math.sin(t * 26) * .7; T.wr += Math.sin(t * 26) * .7; T.nk = -.2; T.brow = .3; }
    // Gestes
    if (!this.act && idle > this.nextAct && !sleep && !med && this.scared <= 0 && w !== 'tornado' && !umb) { this.play(pick(w === 'snow' || w === 'heat' ? ['look', 'sneeze', 'stretch'] : ['peck', 'stretch', 'moonwalk', 'scratch', 'juggle', 'look', 'sneeze', 'laugh', 'peck', 'dance', 'salute'])); this.nextAct = rnd(5, 9); }
    if (this.act) {
      const a = this.actT += dt, D = this.actD, p = a / D, on = smooth(0, .12, p) * smooth(1, .85, p), sn = Math.sin; if (p >= 1) { this.act = null; this.idleT = Math.min(this.idleT, 1); } else switch (this.act) {
        case 'cock': { const u = smooth(0, .16, p), v = smooth(.18, .3, p) * smooth(1, .88, p); T.cr = .25 * u * (1 - v); T.sq = -.07 * u * (1 - v) + .1 * v; T.nk = lerp(.35 * u, -.42, v); T.hd = lerp(.2 * u, -.62, v); T.jaw = v * (.75 + sn(a * 38) * .06); T.wl = T.wr = lerp(.1, 1.75 + sn(a * 30) * .08, v); T.wlx = T.wrx = -.2; T.el = T.er = .1; T.tail = v * .35; T.lid = v; T.brow = .4; T.lean = -.16 * v; T.nky = T.hdy = 0; T.wat = sn(a * 24) * .4 * v; umb = umb && v < .2 ? 1 : 0; break; }
        case 'moonwalk': { const q = a * 5; T.dx = -Math.sin(p * PI) * 1.9 * this.side; T.twist = -1.15 * on * this.side; T.flz = Math.max(-.5, sn(q)) * .5 * on; T.frz = Math.max(-.5, -sn(q)) * .5 * on; T.fly = Math.max(0, sn(q + 1.4)) * .12; T.fry = Math.max(0, -sn(q + 1.4)) * .12; T.lean = -.14 * on; T.wl = .25; T.wr = 1.95 * on; T.er = .9; T.hd = .28 * on; T.nk = sn(q * 2) * .12; T.hdy = .5 * on * this.side; break; }
        case 'peck': { const q = Math.max(0, sn(p * PI * 5)); T.lean = (.55 + q * .3) * on; T.nk = (.7 + q * .5) * on; T.hd = .35 * on; T.tail = .6 * on; T.wl = T.wr = .35 * on; T.jaw = q * .3; T.cr = .12 * on; T.nky = T.hdy = 0; break; }
        case 'stretch': T.wl = T.wr = .1 + 2 * on; T.wlx = T.wrx = .4 * on; T.sq += .08 * on; T.nk = -.3 * on; T.hd = -.3 * on; T.lid = on; T.jaw = .5 * on; T.tail = .5 * on; T.flz = -.35 * on; break;
        case 'scratch': T.fly = 1.15 * on; T.flz = .55 * on; T.roll = -.24 * on; T.nkr = -.5 * on; T.hdr = -.4 * on; T.nky = .5 * on; T.fly += sn(a * 40) * .1 * on; T.lid = on * .8; T.wr = .8 * on; break;
        case 'sneeze': if (p < .55) { const u = smooth(0, .5, p); T.nk = -.45 * u; T.hd = -.4 * u; T.lid = u; T.jaw = .35 * u + sn(a * 20) * .06; T.sq += .06 * u; T.brow = .5 * u; } else { if (!this.sn) { this.sn = 1; S.sq.kick(-7); S.nk.kick(16); S.hd.kick(12); if (this.onSneeze) this.onSneeze(); } T.nk = .5 * on; T.hd = .3 * on; T.lid = on; T.lean = .2 * on; } break;
        case 'juggle': { const q = a * 7; T.wl = 1 + sn(q) * .4 * on; T.wr = 1 - sn(q) * .4 * on; T.wlx = T.wrx = -1.1 * on; T.el = T.er = .9 * on; T.hd = -.3 * on; T.hdy = sn(q * .5) * .3; T.nky = 0; T.jaw = .15; if (a > this.nextJ && this.onJuggle) { this.nextJ = a + .42; this.onJuggle(this.nextSide = -(this.nextSide || 1)); } break; }
        case 'cheer': { const q = Math.abs(sn(p * PI * 3)); T.y += q * .85; T.wl = T.wr = 2.3 * on + sn(a * 25) * .15; T.nk = -.2 * on; T.hd = -.2 * on; T.jaw = .55 * on; T.brow = .5; T.tail = .5 * on; T.cr = (1 - q) * .15; break; }
        case 'scare': { const u = smooth(0, .1, p) * smooth(1, .6, p); T.y += Math.max(0, sn(smooth(0, .4, p) * PI)) * 1.1; T.wl = T.wr = 2 * u; T.jaw = .8 * u; T.brow = -.6; T.lid = -.2; T.sq += .1 * u; T.hdr = sn(a * 40) * .1 * u; break; }
        case 'laugh': { const q = sn(a * 22) * on; T.sq += q * .03; T.nk = -.25 * on; T.hd = -.25 * on + q * .06; T.jaw = .5 * on + q * .12; T.lid = on * .85; T.wr = 1 * on; T.wrx = -1.1 * on; T.er = 1.7 * on; T.brow = .5; break; }
        case 'sad': T.nk = .5 * on; T.hd = .4 * on; T.brow = -.6; T.wl = T.wr = 0; T.tail = -.5 * on; T.hdy = sn(a * 5) * .3 * on; T.lid = .4 * on; T.cr = .15; break;
        case 'look': T.nky = sn(a * 2.4) * .9 * on; T.hdy = sn(a * 2.4) * .5; T.hd = -.05; T.wr = 1.7 * on; T.wrx = -1.2 * on; T.er = 1.55 * on; break;
        case 'salute': T.wr = 1.95 * on; T.wrx = -1.1 * on; T.er = 1.75 * on; T.sq += .04 * on; T.nk = -.12 * on; T.brow = .3; T.nky = T.hdy = 0; break;
      }
      if (this.act !== 'sneeze') this.sn = 0;
    }
    // Électrocution : squelette clignotant puis suie
    if (this.zapT > 0) { this.zapT -= dt; const j = () => rnd(-.5, .5); T.wl = 1.9 + j(); T.wr = 1.9 + j(); T.nk = j() * .4; T.hdr = j(); T.jaw = .9; T.lid = -.3; T.y = .5 + rnd(.2); T.roll = j() * .3; T.fly = rnd(.4); T.fry = rnd(.4); T.tail = .8; }
    const xr = this.zapT > 0 && Math.sin(this.zapT * 46) > -.2; if (xr !== this.xr) { this.xr = xr; for (const b of F.bones) b.visible = xr; } F.mat.fx.uChar.value = xr ? 1 : Math.max(0, Math.min(.93, this.char * 1.4)); if (this.zapT <= 0) this.char = Math.max(0, this.char - dt / 6);
    F.mat.fx.uHit.value = this.zapT > 0 && !xr ? 1 : 0; this.gold = damp(this.gold, this.goldT || 0, 6, dt); F.mat.fx.uGold.value = Math.max(this.gold, this.skin === 'or' ? .85 : 0);
    // Ressorts → articulations
    for (const k of this.P) { S[k].t = T[k]; S[k].step(dt); } const v = k => S[k].v;
    const cr = clamp(v('cr'), 0, .95), fx = this.home[0] + v('dx'), y0 = hAt(fx, this.home[1]) + (World.podium || 0); this.x = fx; this.z = this.home[1];
    const jump = Math.max(0, v('y')); F.root.position.set(fx, y0 + jump, this.home[1]); F.root.rotation.y = this.face + this.yaw + v('twist') + v('spin');
    const sq = clamp(v('sq'), -.3, .3); F.root.scale.set(this.scale * (1 - sq * .55), this.scale * (1 + sq), this.scale * (1 - sq * .55));
    F.hips.position.y = 1.55 - cr; F.hips.position.z = -cr * .12; F.hips.rotation.set(v('lean') + cr * .12, 0, v('roll'));
    F.neck.rotation.set(v('nk') - v('lean') * .35, v('nky'), v('nkr')); F.head.rotation.set(v('hd') - v('nk') * .45, v('hdy'), v('hdr')); F.jaw.rotation.x = Math.max(0, v('jaw')); F.wat.rotation.set(-v('nk') * .5 - v('hd') * .5, 0, v('wat') * .5 - v('hdr') * .7); F.coin.rotation.set(-v('nk') * .4, 0, v('wat') * .8 - v('hdr'));
    F.tail.rotation.set(-v('tail'), v('tailr'), 0); const W = (g, r, x, e) => { g.up.rotation.set(x, 0, Math.max(-.08, r)); g.lo.rotation.set(x * .15, 0, e); }; W(F.wings[0], v('wl'), v('wlx'), v('el')); W(F.wings[1], v('wr'), v('wrx'), v('er'));
    const lid = clamp(v('lid'), -.2, 1); F.lids.forEach(l => l.rotation.x = lerp(-1.35, .85, Math.max(0, lid))); F.brows.forEach((b, i) => { b.position.y = .84 + v('brow') * .12; b.rotation.z = (i ? -1 : 1) * v('brow') * .5; }); F.pupils.forEach((p, i) => { p.position.x = (i ? -1 : 1) * .37 + v('hdy') * .12; p.position.y = .39 - v('hd') * .1; p.scale.setScalar(this.scared > 0 || this.zapT > 0 ? .62 : 1); });
    // Jambes : cinématique inverse, les pieds restent plantés
    F.legs.forEach((L, i) => {
      const s = L.s, l1 = .62, l2 = .72, hx = s * .46, hy = 1.42 - cr, hz = F.hips.position.z, ax = s * .5, ay = .14 + v(i ? 'fry' : 'fly') + (jump > .15 && !this.zapT ? .1 : 0), az = .12 + v(i ? 'frz' : 'flz'), dx = ax - hx, dy = ay - hy, dz = az - hz, d = clamp(Math.hypot(dx, dy, dz), .25, l1 + l2 - .01), rx = Math.atan2(-dz, -dy), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), B = Math.acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1));
      L.th.position.set(hx, hy, hz); L.th.rotation.set(rx + A, 0, Math.asin(clamp(dx / d, -1, 1))); L.sh.rotation.x = -(A + B); L.ft.rotation.x = B - rx + (jump > .15 ? .5 : 0);
    });
    // Accessoires
    const E = this.ex, vis = (k, on) => { E[k].t = on ? 1 : 0; const s = Math.max(0, E[k].step(dt)); F.extras[k].visible = s > .02; F.extras[k].scale.setScalar(Math.max(.001, s)); };
    vis('umb', umb); vis('scarf', scarf); vis('fan', fan); vis('night', cap); vis('pillow', pillow); vis('cape', this.skin === 'couronne'); vis('hammer', 0); F.shades.visible = shades || this.skin === 'disco'; if (F.hats[this.skin]) F.hats[this.skin].visible = !(cap && this.skin !== 'astro');
    if (umb) { F.extras.umb.parent.updateWorldMatrix(true, false); _m.copy(F.extras.umb.parent.matrixWorld); _m.decompose(_p, _q, _s); _q.invert(); F.extras.umb.quaternion.copy(_q); _e.set(Math.sin(t * 1.3) * .05 - .06, 0, Math.sin(t * 1.7) * .05 + .36); F.extras.umb.quaternion.multiply(new THREE.Quaternion().setFromEuler(_e)); }
    F.orbs.forEach((o, i) => { o.visible = this.medK > .3; const a = t * 1.4 + i * TAU / 3; o.position.set(Math.cos(a) * 2.3, 2.6 + Math.sin(t * 2 + i) * .25, Math.sin(a) * 2.3); o.rotation.y = t * 3; o.scale.setScalar(this.medK); });
    F.extras.pillow.position.y = Math.min(.55, jump * .3) - jump * .0;
    if (this.zapT <= 0 && this.char > .25 && Math.random() < dt * 14) { const h = this.spot('head'); Parts.smoke(h.x, h.y + .6, h.z, .5, '#3a363f', .5); }
    if (this.gold > .3 && Math.random() < dt * 40) { const a = rnd(TAU); Parts.emit(fx + Math.cos(a) * 1.7, y0 + jump + rnd(.4, 5), this.home[1] + Math.sin(a) * 1.7, 0, rnd(1, 3), 0, .7, .5, pick(['#ffe27a', '#fff6cf', '#ffb52e']), 2.2, -1, 0, 1, 2); }
  }
};
