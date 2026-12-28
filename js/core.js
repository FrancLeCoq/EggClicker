/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — socle : outils, matériau commun (liseré, lueurs,
   neige, pluie, dégâts) et constructeur de modèles sculptés en code.
   Techniques partagées avec Hormuz et La Street. Aucune image.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const TAU = Math.PI * 2, PI = Math.PI, H2 = Math.PI / 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.random() * a.length | 0];
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
// Hasard à graine : l'île est la même à chaque visite
function seeded(s) {
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ─── Uniformes partagés par tous les matériaux ─── */
const U = {
  uTime: { value: 0 }, uWind: { value: .4 }, uSnow: { value: 0 }, uWet: { value: 0 }, uNight: { value: 0 },
  uFog: { value: 0 }, uFogC: { value: new THREE.Color('#cfd9e6') }, uCloudSh: { value: .4 },
  uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) },
  uRim: { value: new THREE.Color(.5, .6, .8) }, tNoise: { value: null }
};

/* ─── Bruit en texture : nuages, brûlures, fumées ─── */
const noiseTex = (() => {
  const N = 128, h = new Uint8Array(N * N * 4), R = seeded(7), lat = {}, l = (o, x, y) => { const k = o * 1e6 + x * 1e3 + y; return lat[k] === undefined ? (lat[k] = R()) : lat[k]; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0, amp = .53;
    for (let o = 0; o < 4; o++) { const f = 6 << o, u = x / N * f, w = y / N * f, xi = u | 0, yi = w | 0, fx = smooth(0, 1, u - xi), fy = smooth(0, 1, w - yi), x1 = (xi + 1) % f, y1 = (yi + 1) % f; v += amp * lerp(lerp(l(o, xi, yi), l(o, x1, yi), fx), lerp(l(o, xi, y1), l(o, x1, y1), fx), fy); amp *= .5; }
    const i = (y * N + x) * 4; h[i] = h[i + 1] = h[i + 2] = v * 255; h[i + 3] = 255;
  }
  const t = new THREE.DataTexture(h, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
U.tNoise.value = noiseTex;

/* ─── Matériau commun ───
   aux = (lueur, vent, brillance). Lueur négative : ne s'allume que la nuit.
   Par matériau : uDmg dégâts · uHit éclair d'impact · uChar suie · uGold or */
function patch(mat, own) {
  mat.userData.own = own;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aux;varying vec3 vAux,vWN,vOP;varying float vDist;uniform float uTime,uWind,uDmg;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vAux=aux;vOP=position;
        if(uDmg>0.){float q=uDmg*.16;transformed.x+=sin(position.y*2.3+position.z*1.7)*q*min(1.,position.y*.5);transformed.z+=cos(position.y*1.9+position.x*2.1)*q*min(1.,position.y*.5);transformed.y-=abs(sin(position.x*1.3+position.z*.9))*q*position.y*.45;}
        if(aux.y>0.){float w=aux.y*uWind;transformed.x+=(sin(uTime*(1.5+uWind)+position.z*.5+position.y*.6)*.6+uWind*.35)*w;transformed.z+=cos(uTime*1.3+position.x*.5)*w*.5;}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec3 wn=normal;
        #ifdef USE_INSTANCING
        wn=mat3(instanceMatrix)*wn;
        #endif
        vWN=mat3(modelMatrix)*wn;vDist=-mvPosition.z;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vAux,vWN,vOP;varying float vDist;uniform float uNight,uSnow,uWet,uFog,uDmg,uHit,uChar,uGold,uGround,uCloudSh,uTime;uniform vec3 uSunV,uSunCol,uRim,uFogC;uniform sampler2D tNoise;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float up=normalize(vWN).y,ember=0.;
        float nz=texture2D(tNoise,vOP.xz*.11+vOP.y*.07).r;
        diffuseColor.rgb*=1.-uWet*.22;float pud=0.;
        if(uGround>0.){float cs=texture2D(tNoise,vOP.xz*.018+vec2(uTime*.006,uTime*.002)).r;diffuseColor.rgb*=1.-uCloudSh*smoothstep(.46,.66,cs)*.5;pud=smoothstep(.60,.66,texture2D(tNoise,vOP.xz*.045+.3).r)*smoothstep(.35,.9,uWet);diffuseColor.rgb=mix(diffuseColor.rgb,uFogC*.55,pud*.75);}
        if(uDmg>0.){float n=texture2D(tNoise,vOP.xy*.13+vOP.z*.09).r*.6+texture2D(tNoise,vOP.zy*.31).r*.4;float b=smoothstep(.62-uDmg*.34,.54-uDmg*.34,1.-n);ember=smoothstep(.09,0.,abs(1.-n-(.6-uDmg*.34)))*uDmg*(.6+.4*sin(uTime*5.+n*30.));diffuseColor.rgb*=mix(1.,.16,(1.-b)*uDmg);}
        if(uChar>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.016,.02),uChar*.94);
        if(uGold>0.){float g=dot(diffuseColor.rgb,vec3(.4,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.25,.62,.1)*(.35+g*1.3),uGold);}
        if(uSnow>0.){float sn=smoothstep(.95-uSnow*.62,1.2-uSnow*.62,up*.85+nz*.45)*step(vAux.x,.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.87,.98),sn*min(1.,uSnow*1.4));}`)
      .replace('#include <emissivemap_fragment>', 'float em=vAux.x<0.?-vAux.x*uNight:vAux.x;totalEmissiveRadiance+=diffuseColor.rgb*em*2.4*(1.-uDmg*.8)+vec3(3.2,.75,.1)*ember+vec3(uHit)*.55;')
      .replace('#include <opaque_fragment>', `
        vec3 rn=normalize(vNormal);vec3 rv=normalize(vViewPosition);float gl=min(1.,vAux.z+uWet*.35+uGold*.8+pud);
        float fr=pow(1.-clamp(dot(rn,rv),0.,1.),3.);
        outgoingLight+=uRim*fr*(.34+gl*.6)*(1.-min(1.,abs(em)))*(.55+.45*up);
        outgoingLight+=uSunCol*(pow(max(dot(rn,normalize(uSunV+rv)),0.),46.)*gl*1.5+pow(max(dot(rn,normalize(uSunV+rv)),0.),9.)*gl*.16);
        outgoingLight=mix(outgoingLight,uFogC,uFog*smoothstep(16.,58.,vDist));
        outgoingLight=min(max(outgoingLight,vec3(0.)),vec3(30.));
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'ec1';
  return mat;
}
// Chaque bâtiment ou personnage qui peut s'abîmer a son propre matériau
const mkMat = (o = {}) => { const own = { uDmg: { value: 0 }, uHit: { value: 0 }, uChar: { value: 0 }, uGold: { value: 0 }, uGround: { value: 0 } }; const m = patch(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), own); m.fx = own; return m; };
const MAT = mkMat(), MAT2 = mkMat({ side: THREE.DoubleSide });

/* ─── Constructeur : assemble des formes en une seule géométrie ─── */
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _c2 = new THREE.Color(), _v = new THREE.Vector3();
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.M = null; }
  /** Les formes suivantes sont placées dans ce repère (null = origine). */
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)); return this; }
  home() { this.M = null; return this; }
  /* o : p position · r rotation · s échelle · top couleur du haut · emit lueur (négatif = la nuit) · sway vent · gloss brillance · flat facettes · jit bosselé · paint(x,y,z,i) couleur par facette */
  add(g, color, o = {}) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (o.jit) {
      const a = g.attributes.position, mem = {}, R = o.rng || Math.random;
      for (let i = 0; i < a.count; i++) { const k = a.getX(i).toFixed(2) + a.getY(i).toFixed(2) + a.getZ(i).toFixed(2), j = mem[k] || (mem[k] = [(R() - .5) * o.jit, (R() - .5) * o.jit, (R() - .5) * o.jit]); a.setXYZ(i, a.getX(i) + j[0], a.getY(i) + j[1], a.getZ(i) + j[2]); }
    }
    const src = g.attributes.position, v = o.top !== undefined, mix = [];
    if (v) { let y0 = 1e9, y1 = -1e9; for (let i = 0; i < src.count; i++) { const y = src.getY(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (let i = 0; i < src.count; i++) mix.push((src.getY(i) - y0) / (y1 - y0 || 1)); }
    const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s;
    _m.compose(_p.set(...(o.p || [0, 0, 0])), _q.setFromEuler(_e.set(...(o.r || [0, 0, 0]))), _s.set(...s));
    if (this.M) _m.premultiply(this.M);
    g.applyMatrix4(_m);
    if (o.flat || o.jit) { g.deleteAttribute('normal'); g.computeVertexNormals(); }
    const P = g.attributes.position, N = g.attributes.normal, flip = _m.determinant() < 0; _c.set(color); if (v) _c2.set(o.top);
    const E = new THREE.Color();
    for (let i = 0; i < P.count; i += 3) {
      let pc = null; if (o.paint) { const q = o.paint((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, i / 3); if (q) pc = E.set(q); }
      for (const j of flip ? [0, 2, 1] : [0, 1, 2]) {
        const k = i + j, t = mix[k] || 0;
        this.p.push(P.getX(k), P.getY(k), P.getZ(k)); this.n.push(N.getX(k), N.getY(k), N.getZ(k));
        pc ? this.c.push(pc.r, pc.g, pc.b) : this.c.push(v ? lerp(_c.r, _c2.r, t) : _c.r, v ? lerp(_c.g, _c2.g, t) : _c.g, v ? lerp(_c.b, _c2.b, t) : _c.b);
        this.a.push(o.emit || 0, typeof o.sway === 'function' ? o.sway(P.getX(k), P.getY(k), P.getZ(k)) : o.sway || 0, o.gloss || 0);
      }
    }
    return this;
  }
  tri(a, b, c, color, o = {}) {
    if (this.M) [a, b, c] = [a, b, c].map(p => { _v.set(...p).applyMatrix4(this.M); return [_v.x, _v.y, _v.z]; });
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; _c.set(color);
    for (const v of [a, b, c]) { this.p.push(v[0], v[1], v[2]); this.n.push(nx / l, ny / l, nz / l); this.c.push(_c.r, _c.g, _c.b); this.a.push(o.emit || 0, o.sway || 0, o.gloss || 0); }
    return this;
  }
  quad(a, b, c, d, color, o) { return this.tri(a, b, c, color, o).tri(a, c, d, color, o); }
  box(w, h, d, c, o) { return this.add(new THREE.BoxGeometry(w, h, d), c, o); }
  /** Boîte aux arêtes arrondies. */
  rbox(w, h, d, c, o = {}) {
    const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), r = Math.min(o.rad === undefined ? .12 : o.rad, w / 2.01, h / 2.01, d / 2.01), P = g.attributes.position, N = g.attributes.normal, L = [w / 2, h / 2, d / 2];
    for (let i = 0; i < P.count; i++) {
      const v = [P.getX(i), P.getY(i), P.getZ(i)].map((q, k) => { const j = Math.round((q + .5) * 3); return j === 0 ? -L[k] : j === 3 ? L[k] : j === 1 ? -L[k] + r : L[k] - r; });
      const q = v.map((a, k) => clamp(a, -L[k] + r, L[k] - r)), e = v.map((a, k) => a - q[k]), l = Math.hypot(...e) || 1;
      P.setXYZ(i, q[0] + e[0] / l * r, q[1] + e[1] / l * r, q[2] + e[2] / l * r); N.setXYZ(i, e[0] / l, e[1] / l, e[2] / l);
    }
    return this.add(g, c, o);
  }
  cyl(rt, rb, h, c, o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 14, o.rows || 1, !!o.open), c, o); }
  cone(r, h, c, o = {}) { return this.add(new THREE.ConeGeometry(r, h, o.seg || 10), c, o); }
  sph(r, c, o = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || (Geo.low ? 11 : 16), o.seg2 || (Geo.low ? 8 : 12)), c, o); }
  dome(r, c, o = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || 18, o.seg2 || 8, 0, TAU, 0, o.cut || H2), c, o); }
  ico(r, c, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.det || 0), c, { flat: 1, ...o }); }
  tor(r, t, c, o = {}) { return this.add(new THREE.TorusGeometry(r, t, o.seg2 || 8, o.seg || 22, o.arc || TAU), c, o); }
  /** Révolution autour de y : profil [[rayon, hauteur]…]. */
  lathe(pts, c, o = {}) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 24), c, o); }
  /** Toit à deux pentes, faîtage le long de z. */
  gable(w, h, d, c, o = {}) {
    const x = w / 2, z = d / 2, t = o.th || .14, P = o.p || [0, 0, 0], q = (a, b, e) => [P[0] + a, P[1] + b, P[2] + e], dk = o.dk || c;
    for (const s of [1, -1]) {
      const A = q(s * x, 0, z), B = q(s * x, 0, -z), C = q(0, h, -z), D = q(0, h, z), A2 = q(s * x, -t, z), B2 = q(s * x, -t, -z), C2 = q(0, h - t * 1.3, -z), D2 = q(0, h - t * 1.3, z);
      const Q = (a, b, e, f, col) => s > 0 ? this.quad(a, b, e, f, col, o) : this.quad(f, e, b, a, col, o);
      const n = o.rows || 1; for (let i = 0; i < n; i++) { const l = (a, b, k) => a.map((v, j) => lerp(v, b[j], k)), u = i / n, w2 = (i + 1) / n, sh = o.tile ? new THREE.Color(c).multiplyScalar(i % 2 ? .86 : 1) : c; Q(l(A, D, u), l(B, C, u), l(B, C, w2), l(A, D, w2), sh); }
      Q(D2, C2, B2, A2, dk); Q(A2, B2, B, A, dk); Q(A2, A, D, D2, dk); Q(B, B2, C2, C, dk);
    }
    return this;
  }
  /** Membre : du point 0 vers le bas, bouts arrondis. */
  limb(len, r0, r1, c, o = {}) {
    const n = 5, b = o.bulge === undefined ? .12 : o.bulge, pts = [];
    for (let i = 0; i <= 4; i++) { const a = -H2 + i / 4 * H2; pts.push([Math.max(.001, Math.cos(a) * r1), -len + Math.sin(a) * r1]); }
    for (let i = 1; i < n; i++) { const t = i / n; pts.push([lerp(r1, r0, t) * (1 + Math.sin(t * PI) * b), -len + t * len]); }
    for (let i = 0; i <= 4; i++) { const a = i / 4 * H2; pts.push([Math.max(.001, Math.cos(a) * r0), Math.sin(a) * r0]); }
    return this.lathe(pts, c, { seg: 12, ...o });
  }
  /** Plume charnue : part de l'origine le long de +y et se courbe vers +z. Section bombée, normales lissées. */
  plume(len, w, curve, col, tip, o = {}) {
    const n = o.n || 7, K = 8, th = o.th || .34, g = new THREE.BufferGeometry(), P = [], C = [], I = [], A = new THREE.Color(col), B = new THREE.Color(tip);
    let z = 0, y = 0, a = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, W = Math.max(.002, w * (o.shape ? o.shape(t) : Math.pow(Math.sin(Math.min(1, t * .92 + .08) * PI), .62))), c = A.clone().lerp(B, Math.pow(t, 1.3));
      for (let k = 0; k < K; k++) { const q = k / K * TAU, sx = Math.cos(q) * W, sn = Math.sin(q) * W * th; P.push(sx, y - Math.sin(a) * sn, z + Math.cos(a) * sn); C.push(c.r, c.g, c.b); }
      a += curve / n; z += Math.sin(a) * len / n; y += Math.cos(a) * len / n;
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const a0 = i * K + k, b0 = i * K + (k + 1) % K; I.push(a0, b0, a0 + K, b0, b0 + K, a0 + K); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('cc', new THREE.Float32BufferAttribute(C, 3));
    const f = g.toNonIndexed(), cc = f.attributes.cc, at = this.c.length; this.add(f, col, o);
    for (let i = 0; i < cc.count * 3; i++) this.c[at + i] = cc.array[i];
    return this;
  }
  /** Tube le long de points, rayon variable. */
  tube(pts, r0, r1, col, o = {}) {
    const n = pts.length - 1, sg = o.seg || 9, V = THREE.Vector3, Q = pts.map(p => new V(...p)), P = [], I = [], cs = [];
    for (let i = 0; i <= n; i++) {
      const d = Q[Math.min(n, i + 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize(), u = Math.abs(d.z) > .9 ? new V(1, 0, 0) : new V(0, 0, 1), a = d.clone().cross(u).normalize(), b = d.clone().cross(a), t = i / n, r = o.rad ? o.rad(t) : lerp(r0, r1, t);
      for (let k = 0; k < sg; k++) { const q = k / sg * TAU; P.push(Q[i].x + (a.x * Math.cos(q) + b.x * Math.sin(q)) * r, Q[i].y + (a.y * Math.cos(q) + b.y * Math.sin(q)) * r, Q[i].z + (a.z * Math.cos(q) + b.z * Math.sin(q)) * r); }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < sg; k++) { const a0 = i * sg + k, b0 = i * sg + (k + 1) % sg; I.push(a0, b0, a0 + sg, b0, b0 + sg, a0 + sg); if (typeof col === 'function') cs.push(col((i + .5) / n, i)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    return this.add(g, typeof col === 'function' ? '#fff' : col, typeof col === 'function' ? { ...o, paint: (x, y, z, i) => cs[i / 2 | 0] } : o);
  }
  /** Assombrit le pied des formes : fausse occlusion de contact. */
  ao(h = 1.2, k = .6, y0 = 0) { for (let i = 0; i < this.p.length; i += 3) { const f = lerp(k, 1, smooth(y0, y0 + h, this.p[i + 1])); this.c[i] *= f; this.c[i + 1] *= f; this.c[i + 2] *= f; } return this; }
  build() {
    const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
    g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('aux', new F(this.a, 3));
    this.p = this.n = this.c = this.a = null; return g;
  }
}
const mesh = (fn, mat = MAT, o = {}) => { const g = new Geo(); fn(g); const m = new THREE.Mesh(g.build(), mat); m.frustumCulled = false; m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; return m; };
const grp = (...m) => { const g = new THREE.Group(); m.forEach(x => g.add(x)); return g; };
const put = (m, x, y, z, ry) => { m.position.set(x, y, z); if (ry !== undefined) m.rotation.y = ry; return m; };
// Ressort amorti : donne du rebond à tout ce qui bouge
class Spring {
  constructor(v = 0, k = 160, d = 14) { this.v = v; this.t = v; this.s = 0; this.k = k; this.d = d; }
  step(dt) { dt = Math.min(dt, .034); const n = dt > .017 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { this.s += ((this.t - this.v) * this.k - this.s * this.d) * h; this.v += this.s * h; } return this.v; }
  kick(s) { this.s += s; return this; }
}
