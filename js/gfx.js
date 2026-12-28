/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — rendu : image finale (halo, contraste, éclairs),
   qualité adaptative, particules, objets rebondissants, textes.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 1, 400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.castShadow = true; scene.add(sun, sun.target);
sun.shadow.mapSize.set(2048, 2048); { const c = sun.shadow.camera; c.left = -17; c.right = 17; c.top = 17; c.bottom = -15; c.near = 5; c.far = 80; } sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
const flashLight = new THREE.PointLight(0xffc070, 0, 40, 1.6); scene.add(flashLight);

const Gfx = {
  ok: false, q: 2, auto: true, res: 1, w: 1, h: 1, W: 1, H: 1, ft: 16, slowT: 0, fr: 0, shake: 0, flash: 0, zap: 0, fever: 0, gloom: 0, onResize: null,
  init(cv, host) {
    try { this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); } catch (e) { return false; }
    const r = this.r; this.host = host; r.setClearColor(0, 1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping;
    const hf = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    const mk = (s, d) => new THREE.WebGLRenderTarget(2, 2, { type: hf ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: s, depthBuffer: d });
    this.rt = mk(4, true); this.b = [mk(0, false), mk(0, false), mk(0, false), mk(0, false)];
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const V = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const sm = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.mBright = sm({ t: { value: null }, p: { value: new THREE.Vector2() } }, `uniform sampler2D t;uniform vec2 p;varying vec2 vU;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 s=min(texture2D(t,vU+o*p).rgb,vec3(9.));c+=s*smoothstep(1.05,2.2,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}`);
    this.mBlur = sm({ t: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D t;uniform vec2 d;varying vec2 vU;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+d*1.385).rgb+texture2D(t,vU-d*1.385).rgb)*.316;c+=(texture2D(t,vU+d*3.231).rgb+texture2D(t,vU-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
    this.mOut = sm({ t: { value: null }, b0: { value: null }, b1: { value: null }, uB: { value: 1 }, uFlash: { value: 0 }, uZap: { value: 0 }, uFever: { value: 0 }, uGloom: { value: 0 }, uTime: U.uTime, uAsp: { value: 1 } }, `
      uniform sampler2D t,b0,b1;uniform float uB,uFlash,uZap,uFever,uGloom,uTime,uAsp;varying vec2 vU;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
      void main(){
        vec2 q=vU-.5;float r=length(q*vec2(min(uAsp,1.)*1.15,1.));float ab=(uZap*.02+uFever*.004)*r;vec3 c;
        if(ab>.0002)c=vec3(texture2D(t,vU+q*ab).r,texture2D(t,vU).g,texture2D(t,vU-q*ab).b);else c=texture2D(t,vU).rgb;
        if(uB>.5)c+=texture2D(b0,vU).rgb*.5+texture2D(b1,vU).rgb*.55;
        c=aces(min(max(c,vec3(0.)),vec3(60.))*.92);
        float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.2-uGloom*.34);c=mix(c,c*vec3(.86,.96,1.12),uGloom*.7);
        c*=1.-smoothstep(.45,.95,r)*(.26+uGloom*.2);
        if(uFever>0.)c+=hue(atan(q.y,q.x)/6.2832+uTime*.35)*smoothstep(.36,.72,r)*uFever*.42*(.8+.2*sin(uTime*9.));
        c=mix(c,vec3(.9,.95,1.),uFlash);
        c=pow(c,vec3(1./2.2));
        c+=(fract(sin(dot(vU*913.+uTime,vec2(12.9,78.2)))*43758.5)-.5)*.01;
        gl_FragColor=vec4(c,1.);
      }`);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mOut); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad);
    const sv = store.get('ec_gfx', 'auto'); this.auto = !['0', '1', '2'].includes(sv); this.q = this.auto ? 2 : +sv;
    addEventListener('resize', () => this.resize()); addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
    if (window.ResizeObserver) new ResizeObserver(() => this.resize()).observe(host);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (window.saveNow) saveNow(); location.reload(); });
    this.ok = true; this.resize(true); return true;
  },
  setQuality(v) { this.auto = v === 'auto'; store.set('ec_gfx', String(v)); this.q = this.auto ? 2 : +v; this.res = 1; this.resize(true); },
  resize(force) {
    const w = Math.max(2, this.host.clientWidth), h = Math.max(2, this.host.clientHeight); if (!force && w === this.w && h === this.h) return;
    const cap = [1, 1.5, 2][this.q], pr = Math.min(devicePixelRatio || 1, cap) * this.res;
    this.w = w; this.h = h; this.r.setPixelRatio(pr); this.r.setSize(w, h, false);
    const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.W = W; this.H = H;
    const s = this.q ? 4 : 0; if (this.rt.samples !== s) { this.rt.dispose(); this.rt.samples = s; }
    this.rt.setSize(W, H); this.b[0].setSize(W >> 2 || 1, H >> 2 || 1); this.b[1].setSize(W >> 2 || 1, H >> 2 || 1); this.b[2].setSize(W >> 4 || 1, H >> 4 || 1); this.b[3].setSize(W >> 4 || 1, H >> 4 || 1);
    sun.castShadow = this.q > 0; camera.aspect = w / h; this.mOut.uniforms.uAsp.value = w / h; Parts.px.value = H; if (this.onResize) this.onResize();
  },
  // Adapte la finesse d'image à la puissance de l'appareil
  adapt(ms) {
    if (!this.auto || document.hidden || ms > 250) return;
    this.ft = lerp(this.ft, ms, .04);
    if (this.ft > 25) { this.slowT += ms; if (this.slowT > 1800) { this.slowT = 0; if (this.res > .8) this.res = .78; else if (this.q > 0) { this.q--; this.res = 1; } else if (this.res > .6) this.res = .6; else return; this.ft = 17; this.resize(true); } } else this.slowT = Math.max(0, this.slowT - ms);
  },
  pass(m, src, dst) { this.quad.material = m; if (src) m.uniforms.t.value = src.texture; this.r.setRenderTarget(dst); this.r.render(this.qs, this.cam); },
  frame(sc, cam, rt, out) {
    const r = this.r, hq = this.q > 0; r.setRenderTarget(rt); r.clear(); r.render(sc, cam);
    if (hq) {
      this.mBright.uniforms.p.value.set(1 / this.W, 1 / this.H); this.pass(this.mBright, rt, this.b[0]);
      const u = this.mBlur.uniforms.d.value, bl = (a, b, k) => { u.set(k / a.width, 0); this.pass(this.mBlur, a, b); u.set(0, k / a.height); this.pass(this.mBlur, b, a); };
      bl(this.b[0], this.b[1], 1.2); u.set(1 / this.b[0].width, 0); this.pass(this.mBlur, this.b[0], this.b[2]); bl(this.b[2], this.b[3], 1.1); bl(this.b[2], this.b[3], 2);
    }
    const o = this.mOut.uniforms; o.uB.value = hq ? 1 : 0; o.b0.value = this.b[0].texture; o.b1.value = this.b[2].texture; o.uFlash.value = this.flash; o.uZap.value = this.zap; o.uFever.value = this.fever; o.uGloom.value = this.gloom;
    this.pass(this.mOut, rt, out);
  },
  render() { camera.updateMatrixWorld(); this.r.shadowMap.needsUpdate = this.q > 1 || (this.q > 0 && this.fr++ % 2 === 0); this.frame(scene, camera, this.rt, null); },
  // Vignette 3D d'un modèle, pour les icônes de la boutique
  thumb(obj, o = {}) {
    const S = 168, r = this.r, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 200), h = new THREE.HemisphereLight(0xffffff, 0xd9b48a, 2.1), d = new THREE.DirectionalLight(0xfff2dd, 3); d.position.set(4, 7, 6);
    const keep = [obj.parent, obj.position.clone(), obj.rotation.clone(), obj.scale.clone(), obj.visible, U.uRim.value.clone()];
    if (!this.trt) { this.trt = new THREE.WebGLRenderTarget(S, S, { samples: 4 }); this.trt2 = new THREE.WebGLRenderTarget(S, S, {}); }
    sc.add(h, d, d.target, obj); obj.visible = true; obj.position.set(0, 0, 0); obj.rotation.set(0, o.ry === undefined ? -.5 : o.ry, 0); obj.scale.setScalar(1); U.uRim.value.set(.7, .75, .9); obj.updateMatrixWorld(true);
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; obj.traverse(m => { if (!m.isMesh || !m.visible) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { _v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m.matrixWorld); b[0] = Math.min(b[0], _v.x); b[1] = Math.min(b[1], _v.y); b[2] = Math.min(b[2], _v.z); b[3] = Math.max(b[3], _v.x); b[4] = Math.max(b[4], _v.y); b[5] = Math.max(b[5], _v.z); } });
    const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], R = Math.max(b[4] - b[1], (b[3] - b[0]) * .98, (b[5] - b[2]) * .8) * .56, D = R / Math.tan(.209) * (o.k || 1); cam.position.set(c[0], c[1] + D * .32, c[2] + D * .95); cam.lookAt(c[0], c[1], c[2]);
    r.setClearColor(0, 0); r.shadowMap.needsUpdate = false; const sh = sun.castShadow; r.setRenderTarget(this.trt); r.clear(); r.render(sc, cam);
    if (!this.mThumb) this.mThumb = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 vU;void main(){vec4 c=texture2D(t,vU);vec3 x=c.rgb/max(c.a,.001);x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.2);gl_FragColor=vec4(pow(x,vec3(.4545)),c.a);}', depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.pass(this.mThumb, this.trt, this.trt2); const px = new Uint8Array(S * S * 4); r.readRenderTargetPixels(this.trt2, 0, 0, S, S, px); r.setRenderTarget(null); r.setClearColor(0, 1); sun.castShadow = sh;
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), im = x.createImageData(S, S); for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); x.putImageData(im, 0, 0);
    sc.remove(obj); if (keep[0]) keep[0].add(obj); obj.position.copy(keep[1]); obj.rotation.copy(keep[2]); obj.scale.copy(keep[3]); obj.visible = keep[4]; U.uRim.value.copy(keep[5]); h.dispose(); d.dispose();
    return cv.toDataURL('image/png');
  }
};

/* ─── Particules ─── */
const Parts = {
  N: 1100, i: 0, px: { value: 1 },
  init() {
    const g = new THREE.BufferGeometry(), N = this.N; this.P = new Float32Array(N * 3); this.C = new Float32Array(N * 4); this.Z = new Float32Array(N * 2); this.d = Array.from({ length: N }, () => ({ l: 0 }));
    for (const [n, a, s] of [['position', this.P, 3], ['c', this.C, 4], ['z', this.Z, 2]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { px: this.px }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 c;attribute vec2 z;uniform float px;varying vec4 vC;varying float vK;void main(){vC=c;vK=z.y;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=z.x<=0.?0.:clamp(z.x*px*1.9/-m.z,1.,300.);if(z.x<=0.)gl_Position=vec4(9.,9.,9.,1.);}',
      fragmentShader: 'varying vec4 vC;varying float vK;void main(){vec2 q=gl_PointCoord-.5;float r=length(q),a;if(vK<.5)a=smoothstep(.5,.12,r);else if(vK<1.5)a=smoothstep(.5,.44,r);else{float s=max(0.,1.-abs(q.x)*2.)*max(0.,1.-abs(q.y)*2.);a=smoothstep(.0,.03,.028/(abs(q.x*q.y)*30.+.03)-.12)*s*s;}gl_FragColor=vC*a;}'
    })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; scene.add(this.mesh);
  },
  /* add > 0 : lumineux · shape 0 doux, 1 disque, 2 étoile */
  emit(x, y, z, vx, vy, vz, life, size, col, add = 0, grav = 0, grow = 0, alpha = 1, shape = 0) {
    const p = this.d[this.i]; _c.set(col); p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.l = p.m = life; p.s = size; p.r = _c.r; p.g = _c.g; p.b = _c.b; p.a = add; p.G = grav; p.w = grow; p.o = alpha; p.k = shape; this.i = (this.i + 1) % this.N;
  },
  burst(x, y, z, n, o) { n = Gfx.q ? n : Math.ceil(n * .5); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(o.v0 || 1, o.v || 6), u = rnd(-.15, 1) * (o.up || 1); this.emit(x, y, z, Math.cos(a) * v, u * v, Math.sin(a) * v, rnd(.5, 1) * (o.l || .7), rnd(.55, 1) * (o.s || .3), pick(o.c), o.add ? (o.k || 2.4) : 0, o.g === undefined ? 10 : o.g, o.w || 0, o.o || 1, o.sh || 0); } },
  dust(x, y, z, k = 1, c = ['#e9d7b4', '#d5bd92']) { this.burst(x, y + .1, z, 10 * k + 3 | 0, { c, v: 3.4 * k, up: .5, l: .8, s: .55 * k, g: -.5, w: 1.2, o: .55 }); },
  spark(x, y, z, k = 1, c = ['#fff3b0', '#ffc94a']) { this.burst(x, y, z, 9 * k + 3 | 0, { c, v: 7 * k, up: 1.2, l: .5, s: .17, add: 1, k: 4, g: 14 }); },
  stars(x, y, z, n = 8, c = ['#ffe27a', '#fff6cf']) { this.burst(x, y, z, n, { c, v: 5, up: 1.3, l: .9, s: .55, add: 1, k: 2.2, g: 5, sh: 2 }); },
  confetti(x, y, z, n = 40) { this.burst(x, y, z, n, { c: ['#ff4d6d', '#ffd23f', '#36d399', '#4aa8ff', '#b47bff', '#ffffff'], v: 9, up: 1.8, l: 1.8, s: .2, g: 8, sh: 1 }); },
  boom(x, y, z, k = 1) {
    this.burst(x, y, z, 14 * k + 6 | 0, { c: ['#ff5a1f', '#ff9a2f', '#ffd45a'], v: 6 * k, l: .5, s: .9 * k, add: 1, g: 1, k: 2.6 });
    this.burst(x, y, z, 10 * k + 4 | 0, { c: ['#fff1b0', '#ffb347'], v: 11 * k, l: .7, s: .16, add: 1, g: 14, k: 5 });
    this.burst(x, y + .4, z, 7 * k + 3 | 0, { c: ['#4a4650', '#6b6670'], v: 3 * k, l: 1.4, s: 1.2 * k, g: -2, w: 1.6, o: .5 });
    flashLight.position.set(x, y + 2, z); flashLight.color.set('#ffc070'); flashLight.intensity = 260 * k;
  },
  smoke(x, y, z, s = .7, c = '#57525e', o = .42) { this.emit(x + rnd(-.2, .2), y, z + rnd(-.2, .2), rnd(-.2, .2) + U.uWind.value * .5, rnd(.9, 1.6), rnd(-.2, .2), rnd(1.4, 2.4), s, c, 0, -.2, 1.8, o); },
  fire(x, y, z, s = .5) { this.emit(x + rnd(-.25, .25), y, z + rnd(-.25, .25), rnd(-.2, .2), rnd(1, 2.2), rnd(-.2, .2), rnd(.35, .6), s, pick(['#ff5a1f', '#ff9a2f', '#ffd45a']), 2.4, -1); },
  update(dt) {
    flashLight.intensity = damp(flashLight.intensity, 0, 8, dt); const wind = U.uWind.value;
    for (let i = 0; i < this.N; i++) {
      const p = this.d[i]; if (p.l <= 0) { this.Z[i * 2] = 0; continue; }
      p.l -= dt; p.vy -= p.G * dt; const f = 1 - 1.5 * dt; p.vx = p.vx * f + wind * dt * (p.G <= 0 ? 1.4 : .3); p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.G > 0) { const h = hAt(p.x, p.z) + .06; if (p.y < h && p.y > h - 1) { p.y = h; p.vy *= -.3; p.vx *= .8; p.vz *= .8; } }
      const t = clamp(p.l / p.m, 0, 1), a = Math.min(1, t * 1.8) * p.o, k = p.a ? p.a * a : a; this.P[i * 3] = p.x; this.P[i * 3 + 1] = p.y; this.P[i * 3 + 2] = p.z;
      this.C[i * 4] = p.r * k; this.C[i * 4 + 1] = p.g * k; this.C[i * 4 + 2] = p.b * k; this.C[i * 4 + 3] = p.a ? 0 : a; this.Z[i * 2] = p.s * (1 + (1 - t) * p.w) * (p.a ? .4 + .6 * t : 1); this.Z[i * 2 + 1] = p.k;
    }
    const A = this.mesh.geometry.attributes; A.position.needsUpdate = A.c.needsUpdate = A.z.needsUpdate = true;
  }
};

/* ─── Objets rebondissants (œufs, plumes, planches, grêlons) : un seul appel de dessin par famille ─── */
class Swarm {
  constructor(geo, mat, N, o = {}) { this.N = N; this.L = []; this.o = { g: 16, b: .45, roll: 1, r: .2, ...o }; this.m = new THREE.InstancedMesh(geo, mat, N); this.m.frustumCulled = false; this.m.castShadow = o.cast !== false; this.m.count = 0; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m); }
  add(x, y, z, vx, vy, vz, o = {}) { const b = { x, y, z, vx, vy, vz, rx: rnd(TAU), ry: rnd(TAU), rz: rnd(TAU), wx: rnd(-6, 6), wz: rnd(-6, 6), l: 3, k: 1, age: 0, ...o }; if (this.L.length >= this.N) this.L.shift(); this.L.push(b); return b; }
  update(dt) {
    const o = this.o, L = this.L; let n = 0;
    for (let i = L.length - 1; i >= 0; i--) {
      const b = L[i]; b.l -= dt; b.age += dt; if (b.l <= 0 || b.y < -14) { if (b.end) b.end(b); L.splice(i, 1); continue; }
      if (b.home) { const t = b.home, e = Math.min(1, b.age / b.dur); if (e >= 1) { L.splice(i, 1); if (b.end) b.end(b); continue; } const s = e * e * (3 - 2 * e); b.x = lerp(b.sx, t[0], s); b.z = lerp(b.sz, t[2], s); b.y = lerp(b.sy, t[1], s) + Math.sin(s * PI) * (b.arc || 3); b.rx += b.wx * dt; b.rz += b.wz * dt; continue; }
      b.vy -= o.g * dt; if (o.drag) { const f = Math.exp(-o.drag * dt); b.vx = (b.vx - U.uWind.value * 2) * f + U.uWind.value * 2; b.vy *= f; b.vz *= f; b.rx += Math.sin(b.age * 5 + b.ry) * dt * 2; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const h = hAt(b.x, b.z) + o.r * b.k;
      if (b.y < h && b.y > h - 1.6) { b.y = h; if (b.vy < -1.2) { b.vy *= -o.b; if (o.land) o.land(b); } else b.vy = 0; const f = Math.exp(-(o.fric || 1.1) * dt); b.vx *= f; b.vz *= f; const sl = hAt(b.x + .3, b.z) - hAt(b.x - .3, b.z), s2 = hAt(b.x, b.z + .3) - hAt(b.x, b.z - .3); b.vx -= sl * 14 * dt; b.vz -= s2 * 14 * dt; if (o.roll) { b.wx = b.vz * 3.4; b.wz = -b.vx * 3.4; } else { b.wx = b.wz = 0; } }
      b.rx += b.wx * dt; b.rz += b.wz * dt;
    }
    for (const b of L) { const k = b.k * smooth(0, .12, b.age) * smooth(0, .3, b.l); _m.compose(_p.set(b.x, b.y, b.z), _q.setFromEuler(_e.set(b.rx, b.ry, b.rz)), _s.setScalar(Math.max(.001, k))); this.m.setMatrixAt(n++, _m); }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = true;
  }
}

/* ─── Marques au sol : ondes de choc, cibles, ombres douces ─── */
const Rings = {
  L: [], N: 26,
  init() { this.g = new THREE.PlaneGeometry(2, 2); this.g.rotateX(-H2); this.pool = Array.from({ length: this.N }, () => { const m = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime, c: { value: new THREE.Color() }, a: { value: 1 }, t: { value: 0 }, ty: { value: 0 } }, vertexShader: 'varying vec2 vQ;void main(){vQ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 c;uniform float a,t,ty,uTime;varying vec2 vQ;void main(){float r=length(vQ);vec4 o;if(ty<.5){float s=smoothstep(.16,0.,abs(r-.84))+smoothstep(.3,.86,r)*step(r,.86)*.35;o=vec4(c*s*1.8,s*.3);}else if(ty<1.5){float g=atan(vQ.y,vQ.x);float s=smoothstep(.05,0.,abs(r-.92))+smoothstep(.05,0.,abs(r-.92*t))+step(r,.94)*.18+smoothstep(.035,0.,min(abs(vQ.x),abs(vQ.y)))*step(.5,r)*step(r,.9);o=vec4(c*s*1.9,s*.4);}else{float s=smoothstep(1.,.2,r)*.5;o=vec4(0.,0.,0.,s);}gl_FragColor=o*a*step(r,1.);}` })); m.visible = false; m.renderOrder = 4; m.frustumCulled = false; scene.add(m); return m; }); },
  get(ty, col) { const m = this.pool.find(x => !x.visible); if (!m) return null; m.visible = true; m.material.uniforms.ty.value = ty; m.material.uniforms.c.value.set(col); m.material.uniforms.a.value = 1; return m; },
  wave(x, y, z, r, col = '#ffffff', d = .6) { const m = this.get(0, col); if (m) { m.position.set(x, y + .12, z); this.L.push({ m, r, d, t: 0 }); } },
  update(dt) { for (let i = this.L.length - 1; i >= 0; i--) { const w = this.L[i]; w.t += dt / w.d; if (w.t >= 1) { w.m.visible = false; this.L.splice(i, 1); continue; } const e = 1 - Math.pow(1 - w.t, 3); w.m.scale.set(w.r * e + .1, 1, w.r * e + .1); w.m.material.uniforms.a.value = 1 - w.t; } }
};

/* ─── Projection à l'écran et textes flottants ─── */
function toScreen(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * .5 + .5) * Gfx.w, (-_v.y * .5 + .5) * Gfx.h, _v.z]; }
const Pop = {
  L: [], i: 0,
  init() { const h = $('pops'); for (let i = 0; i < 22; i++) { const e = document.createElement('div'); e.className = 'pop'; h.appendChild(e); this.L.push(e); } },
  at(txt, sx, sy, cls = '') { const e = this.L[this.i = (this.i + 1) % this.L.length]; e.textContent = txt; e.className = 'pop'; e.style.left = clamp(sx, 40, Gfx.w - 40) + 'px'; e.style.top = clamp(sy, 30, Gfx.h - 10) + 'px'; void e.offsetWidth; e.className = 'pop go ' + cls; },
  show(txt, x, y, z, cls) { const s = toScreen(x, y, z); this.at(txt, s[0], s[1], cls); }
};
