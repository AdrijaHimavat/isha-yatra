/* ================= The feel of walking: run button, footsteps, dust and splashes ================= */
(() => {
const calmQ = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)'); } catch (_) { return {matches: false}; } })();
FEEL.calm = () => calmQ.matches;
const touch = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } })();
/* what is under the feet */
function surface(p){
  if (p.x > 1000) return 'earth'; if (p.x < -1000) return 'stone';
  if (zone === 'dhyana') return null;                      // silence is kept inside
  if (inPool(p)) return p.y < -1.2 ? 'water' : 'stone';
  if (heightAt(p.x, p.z) > .05) return 'stone';
  let s = 'grass'; for (const f of FLATS) if (f.r ? Math.hypot(p.x - f.x, p.z - f.z) < f.r : segDist(p.x, p.z, {x: f.x1, z: f.z1}, {x: f.x2, z: f.z2}) < f.w/2) { if (!f.soil) return 'stone'; s = 'earth'; }
  return s; }
// a step is a short breath of filtered noise with a soft low knock
const KINDS = {grass: [900, .7, .085, .05, 0], earth: [520, .8, .07, .075, 62], stone: [1500, 1.1, .045, .06, 95], water: [700, .5, .2, .11, 0]};
function step(kind, hard){ const S = Sound, c = S.ctx; if (!c || !S.noiseBuf || !S.fxOut) return; const [f, q, len, vol, low] = KINDS[kind], t = c.currentTime, v = vol*hard*(.8 + Math.random()*.4);
  const n = c.createBufferSource(); n.buffer = S.noiseBuf; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f*(.85 + Math.random()*.3); b.Q.value = q; const g = c.createGain();
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len*1.6); n.connect(b); b.connect(g); g.connect(S.fxOut); n.start(t, Math.random()*1.5, len*1.7);
  if (low) { const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(low*1.5, t); o.frequency.exponentialRampToValueAtTime(low*.7, t + .06); og.gain.setValueAtTime(v*.9, t); og.gain.exponentialRampToValueAtTime(.0001, t + .08); o.connect(og); og.connect(S.fxOut); o.start(t); o.stop(t + .1); }
  FEEL.steps = (FEEL.steps || 0) + 1; }
/* dust behind running feet */
const PUFF = [], pt = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 1, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: pt, color: 0xc99a72, transparent: true, opacity: 0, depthWrite: false})); s.visible = false; scene.add(s); PUFF.push({s, t: 9}); }
let pi = 0; const puff = p => { const q = PUFF[pi++ % PUFF.length]; q.t = 0; q.s.visible = true; q.s.position.set(p.x + rand(-.08, .08), p.y + .07, p.z + rand(-.08, .08)); };
let shown = null, zoneRun = true;
window.__feelTick = dt => { const a = player.a, p = a.g.position, free = started && !player.riding && !player.sitting && !photo;
  if (a.stepped && a.gw > .4 && free && a.g.visible) { const k = surface(p); if (k) { step(k, .5 + Math.min(1, a.v/6)*.7); if (!FEEL.calm()) { if (k === 'water') ripple(p.x, p.z); else if (k === 'earth' && a.v > 5) puff(p); } } }
  for (const q of PUFF) if (q.t < .7) { q.t += dt; const u = q.t/.7; q.s.scale.setScalar(.12 + u*.5); q.s.material.opacity = .34*(1 - u); q.s.position.y += dt*.22; if (u >= 1) q.s.visible = false; }
  const ok = free && touch && !vyOn() && p.x > -1000 && !FEEL.quiet(p); if (ok !== shown) { shown = ok; document.body.classList.toggle('run-ok', ok); }
  const z = FEEL.quiet(p); if (z && zoneRun && RUN.on) { RUN.on = false; runBtn.classList.remove('on'); } zoneRun = !z; };
FEEL.surface = surface; window.__feel = FEEL;
})();

