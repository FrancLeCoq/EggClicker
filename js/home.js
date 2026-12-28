/* ══════════════════════════════════════════════════════════════
   EGG CLICKER 3D — accueil : la ferme du joueur, telle qu'il l'a laissée
   (lecture seule : rien n'est écrit dans la sauvegarde)
   ══════════════════════════════════════════════════════════════ */
'use strict';
const Sound = { play() {} }, Game = { shelter: false, party: 0, fever: 0 };
(function () {
  let S = {}; try { S = JSON.parse(localStorage.getItem('francEC_v4')) || {}; } catch (e) {}
  const pr = S.pr || {}, n = k => +pr[k] || 0, fresh = !Object.values(pr).some(v => v > 0); if (!Gfx.init($('gc'), $('stage'))) return;
  Parts.init(); Rings.init(); World.init(); Builds.init(); Crit.init(); Francis.init(); Francis.scale = 1.2; Francis.setSkin(S.skin || 'beret'); Francis.med = false;
  const E = { chick: .1, hen: 1, coop: 5, farm: 25, auto: 100, factory: 500, lab: 1e3, space: 1e4, franc: 1e5, paradox: 1e6 }, demo = { chick: 6, hen: 5, coop: 1, farm: 1 }; let eps = 0;
  for (const id in E) { const c = fresh ? demo[id] || 0 : n(id); eps += E[id] * c * [10, 25, 50, 100, 200].reduce((m, k) => c >= k ? m * 2 : m, 1); if (Builds.L[id]) Builds.set(id, c); } for (const id in S.dm || {}) if (DAMAGEABLE.includes(id) && n(id)) Builds.damage(id, .7);
  World.setStage([0, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e9].reduce((a, v, i) => eps >= v ? i : a, 0)); const hour = 8 + ((S.gameClock || 0) / 25 + (fresh ? 1.5 : 0)) % 24; const cap = (c, m) => Math.min(m, c); const ch = cap(fresh ? 6 : n('chick'), 14), he = cap(fresh ? 5 : n('hen'), 9);
  const wide = () => innerWidth >= 760 && innerHeight >= 561; let t = 0, last = performance.now(), k = 0, f = 0; $('stage').addEventListener('pointerdown', () => { Francis.click(1.2); Francis.play('cheer'); const p = Francis.spot('head'); Parts.stars(p.x, p.y, p.z, 10); });
  const loop = now => {
    requestAnimationFrame(loop); if (document.hidden) return; const ms = now - last, dt = clamp(ms / 1e3, .001, .05); last = now; t += dt; if (f++ > 40) Gfx.adapt(ms); U.uTime.value = t; k = damp(k, 1, 1, dt);
    const w = wide(), a = Math.sin(t * .13) * .5, asp = camera.aspect, D = Math.max(8.6 / (.384 * asp), (w ? 13 : 8.2) / .384) * (1.35 - k * .35), y = w ? -1.4 : 5.6; camera.fov = 42; camera.position.set(Math.sin(a) * .95 * D, y + .3 * D, 2 + Math.cos(a) * .95 * D); camera.lookAt(0, y, 2); camera.updateProjectionMatrix(); World.yaw = a; Francis.face = a;
    World.update(dt, t, (hour + t / 60) % 24); Francis.update(dt, t); Builds.update(dt, t); Crit.update(dt, t, ch, he, n('farm') || fresh ? 2 : 0); Parts.update(dt); Rings.update(dt); Gfx.render(); if (f === 2) document.body.classList.add('on');
  }; requestAnimationFrame(loop);
})();
