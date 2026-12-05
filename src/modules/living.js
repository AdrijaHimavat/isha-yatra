/* ================= The Living Ashram: simulated weather, moon, birds, sky-gazing, ambience, graphics quality ================= */
(() => { const T = __I18N_living__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const E_ = x => x < 0 ? 0 : x > 1 ? 1 : x*x*(3 - 2*x), L_ = (a, b, k) => a + (b - a)*k;
const inAshram = () => player.a.g.position.x < 1000 && player.a.g.position.x > -1000;
const opt = () => (save.lv = save.lv || {weather: true, quality: 'auto', amb: .6});
opt(); if (typeof save.lv.amb !== 'number') save.lv.amb = .6;

/* ---------- weather: a gentle simulation (not real weather), the same for everyone at the same hour ---------- */
const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0)/4294967296; };
const RAINP = [.04, .04, .06, .12, .2, .3, .34, .34, .32, .38, .42, .2];   // chance of rain by month around Coimbatore (simulated)
const W = {rain: 0, cloud: .15, mist: 0, wind: .2, wet: 0, tgt: null, slot: -1, kind: 'clear', flash: 0, nextBolt: 0};
function weatherTarget(){ const now = new Date(), slot = Math.floor(Date.now()/1800000); if (slot === W.slot && W.tgt) return W.tgt; W.slot = slot;
  const m = now.getMonth(), r = hash(slot*7 + 3), r2 = hash(slot*13 + 11), h = localHour(); let t;
  if (!save.lv.weather) t = {rain: 0, cloud: .15, mist: 0, wind: .2, kind: 'clear'};
  else if (r < RAINP[m]*.35 && (m >= 5 && m <= 11)) t = {rain: 1, cloud: 1, mist: .3, wind: .9, kind: 'monsoon'};
  else if (r < RAINP[m]) t = {rain: .45, cloud: .8, mist: .15, wind: .5, kind: 'rain'};
  else if (r2 < .35) t = {rain: 0, cloud: .55, mist: 0, wind: .45, kind: 'clouds'};
  else t = {rain: 0, cloud: .12, mist: 0, wind: .2, kind: 'clear'};
  if (save.lv.weather && t.rain === 0 && (m >= 10 || m <= 1) && h > 5 && h < 8.3) { t.mist = .8; t.kind = 'mist'; }   // cool-season morning mist
  return W.tgt = t; }
const WNAME = {clear: S('Clear skies'), clouds: S('Passing clouds'), mist: S('Morning mist'), rain: S('Gentle rain'), monsoon: S('Monsoon rain')}, WICON = {clear: '☀️', clouds: '⛅', mist: '🌫️', rain: '🌦️', monsoon: '⛈️'};
// rain: falling streaks in a box around the camera
const RN = 1400, rpos = new Float32Array(RN*6), rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
const rain = new THREE.LineSegments(rgeo, new THREE.LineBasicMaterial({color: 0xe6edf7, transparent: true, opacity: 0, depthWrite: false})); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
const rd = new Float32Array(RN*3); for (let i = 0; i < RN; i++) { rd[i*3] = (Math.random() - .5)*28; rd[i*3 + 1] = Math.random()*18; rd[i*3 + 2] = (Math.random() - .5)*28; }
// a light streak layer on top, so rain also reads on small phone screens
const RV = document.createElement('div'); RV.id = 'lvRain'; RV.setAttribute('aria-hidden', 'true'); document.body.appendChild(RV);
// puddle sheen: darker, cooler ground while wet
const WETM = [ground.material, earthMat, paveMat, cartRoadMat].filter(Boolean).map(m => ({m, c: m.color.clone()}));
const grey = new THREE.Color(0x8a919c), tmpC = new THREE.Color();
const _adn = applyDayNight;
applyDayNight = function(){ _adn(); if (!inAshram()) return;
  const c = W.cloud, f = W.flash;
  for (const k of ['top', 'mid', 'bot']) { const u = sky.material.uniforms[k].value; u.lerp(tmpC.copy(grey).multiplyScalar(.5 + .5*(1 - W.rain*.6)), c*.8); if (W.mist > .05) u.lerp(tmpC.set(0xdfe2e6), W.mist*.6); if (f) u.lerp(tmpC.set(0xe8ecff), f); }
  hemi.intensity *= 1 - .38*c; hemi.intensity += f*1.2; sun.intensity *= 1 - .85*c;
  scene.fog.color.lerp(tmpC.set(W.mist > W.rain ? 0xe4e6ea : 0x9aa0aa), Math.max(W.mist*.9, c*.6)); clouds.forEach(s => { s.material.color.lerp(tmpC.set(0x8c9099), c*.65); s.material.opacity = Math.min(1, (s.material.userData.o0 ?? (s.material.userData.o0 = s.material.opacity)) + c*.35); });
  WETM.forEach(o => o.m.color.copy(o.c).multiplyScalar(1 - .28*W.wet)); };
let fogBase = null;
function weatherTick(dt, t){
  const tg = weatherTarget(), k = Math.min(1, dt/40); for (const p of ['rain', 'cloud', 'mist', 'wind']) W[p] = L_(W[p], tg[p], k);
  W.wet = Math.max(0, Math.min(1, W.wet + (W.rain > .1 ? dt/60 : -dt/240)));
  if (tg.kind !== W.kind && Math.abs(W.rain - tg.rain) < .2 && Math.abs(W.cloud - tg.cloud) < .2) { W.kind = tg.kind; if (inAshram() && save.lv.weather) toast(WICON[W.kind] + ' ' + tr(WNAME[W.kind]) + ' · ' + tr('simulated weather')); }
  const here = inAshram(); rain.visible = here && W.rain > .02;
  if (rain.visible) { const cp = camera.position, wx = W.wind*5, n = Math.floor(RN*(QL.level === 'low' ? .35 : 1)*Math.min(1, W.rain*1.4));
    for (let i = 0; i < RN; i++) { let y = rd[i*3 + 1] - dt*22; if (y < 0) { y += 18; rd[i*3] = (Math.random() - .5)*28; rd[i*3 + 2] = (Math.random() - .5)*28; } rd[i*3 + 1] = y;
      const x = cp.x + rd[i*3], z = cp.z + rd[i*3 + 2], yy = cp.y - 7 + y, j = i*6; if (i >= n) { rpos[j + 1] = rpos[j + 4] = -999; continue; }
      rpos[j] = x; rpos[j + 1] = yy; rpos[j + 2] = z; rpos[j + 3] = x - wx*.08; rpos[j + 4] = yy + 1.3; rpos[j + 5] = z; }
    rgeo.attributes.position.needsUpdate = true; rain.material.opacity = .45 + .45*W.rain; }
  RV.style.opacity = rain.visible ? Math.min(.85, W.rain*.9) : 0; RV.classList.toggle('heavy', W.rain > .75);
  // mist and rain pull the horizon in (only in the ashram; the mountain keeps its own fog)
  if (here) { if (fogBase == null) fogBase = {n: scene.fog.near, f: scene.fog.far}; const m = Math.max(W.mist, W.rain*.7); scene.fog.near = L_(fogBase.n, 0, m*.95); scene.fog.far = L_(fogBase.f, 30, m*.95); }
  else fogBase = null;
  // lightning in monsoon rain: a flash, then thunder a few seconds later
  if (here && W.rain > .75 && t > W.nextBolt) { W.nextBolt = t + 18 + Math.random()*40; W.flash = 1; applyDayNight(); const d = 1.5 + Math.random()*4; setTimeout(thunder, d*1000); }
  if (W.flash > 0) { W.flash = Math.max(0, W.flash - dt*5); if ((t*10 | 0) % 2 === 0) applyDayNight(); }
  if ((W.at = (W.at || 0) - dt) <= 0) { W.at = .5; ambWeather(); } }
function thunder(){ const ctx = Sound.ctx; if (!ctx || Sound.silence || !AM.g) return; const n = ctx.sampleRate*3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { l = (l + .02*(Math.random()*2 - 1))/1.02; d[i] = l*6*Math.exp(-i/n*2.2)*(1 + .6*Math.sin(i/ctx.sampleRate*9)); }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 160; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(AM.g); s.start(); }

/* ---------- the moon, with tonight's phase ---------- */
const RAD = Math.PI/180;
function moonElong(){ const T = (Date.now()/86400000 + 2440587.5 - 2451545)/36525, s = x => Math.sin(x*RAD);
  const Ls = 280.46646 + 36000.76983*T, Ms = 357.52911 + 35999.05029*T, ls = Ls + 1.9146*s(Ms) + .02*s(2*Ms), Lp = 218.3164477 + 481267.88123421*T, D = 297.8501921 + 445267.1114034*T, Mp = 134.9633964 + 477198.8675055*T;
  return (((Lp + 6.289*s(Mp) + 1.274*s(2*D - Mp) + .658*s(2*D) - .186*s(Ms)) - ls) % 360 + 360) % 360; }
const mc = document.createElement('canvas'); mc.width = mc.height = 128; const mtex = new THREE.CanvasTexture(mc);
function drawMoon(){ const g = mc.getContext('2d'), e = moonElong(), lit = (1 - Math.cos(e*RAD))/2, waxing = e < 180; g.clearRect(0, 0, 128, 128);
  const grd = g.createRadialGradient(64, 64, 40, 64, 64, 64); grd.addColorStop(0, 'rgba(255,248,225,.25)'); grd.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  g.save(); g.beginPath(); g.arc(64, 64, 40, 0, Math.PI*2); g.clip(); g.fillStyle = '#1c2133'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fff6dc'; g.beginPath(); if (waxing) g.arc(64, 64, 40, -Math.PI/2, Math.PI/2); else g.arc(64, 64, 40, Math.PI/2, Math.PI*1.5); g.fill();
  g.fillStyle = lit > .5 ? '#fff6dc' : '#1c2133'; g.beginPath(); g.ellipse(64, 64, Math.max(.5, 40*Math.abs(1 - 2*lit)), 40, 0, 0, Math.PI*2); g.fill();
  g.fillStyle = 'rgba(160,150,130,.25)'; [[52, 54, 7], [74, 70, 9], [60, 80, 5], [78, 50, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill(); }); g.restore(); mtex.needsUpdate = true; return lit; }
const moon = new THREE.Sprite(new THREE.SpriteMaterial({map: mtex, transparent: true, depthWrite: false, fog: false})); moon.scale.setScalar(46); moon.visible = false; moon.renderOrder = -1; scene.add(moon);
let moonLit = drawMoon(), moonT = 0;
function moonTick(dt){ if ((moonT -= dt) <= 0) { moonT = 600; moonLit = drawMoon(); } const h = localHour(), night = h > 18.6 || h < 5.6;
  moon.visible = night && moonLit > .04 && W.cloud < .85; if (!moon.visible) return; const ph = ((h + 24 - 18) % 24)/12, a = Math.PI*(.15 + .7*ph), cp = camera.position;
  moon.position.set(cp.x + Math.cos(a)*-380, cp.y + 90 + Math.sin(a)*240, cp.z - 260); moon.material.opacity = 1 - W.cloud*.8; }

/* ---------- birds crossing the sky by day ---------- */
const BIRDS = []; const bgeo = new THREE.BufferGeometry(); bgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, .5, -1.2, 0, -.2, 0, 0, -.3, 0, 0, .5, 1.2, 0, -.2, 0, 0, -.3]), 3)); bgeo.computeVertexNormals();
const bmat = new THREE.MeshBasicMaterial({color: 0x2a2620, side: THREE.DoubleSide, fog: true});
for (let f = 0; f < 3; f++) { const g = new THREE.Group(), n = 5 + f*2; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(bgeo.clone(), bmat); b.scale.setScalar(1.6); const row = Math.ceil(i/2), side = i % 2 ? 1 : -1; b.position.set(side*row*2.2, Math.random()*.8, -row*2.4); b.userData.ph = Math.random()*6; g.add(b); }
  g.visible = false; scene.add(g); BIRDS.push({g, t: -1 - f*25}); }
function birdTick(dt, t){ const h = localHour(), day = h > 6.2 && h < 18.2 && W.rain < .3 && inAshram();
  BIRDS.forEach((B, i) => { B.t += dt; if (B.t < 0) return; if (!B.g.visible) { if (!day) return; const a = Math.random()*Math.PI*2, cp = camera.position; B.from = new THREE.Vector3(cp.x + Math.cos(a)*170, 38 + Math.random()*30, cp.z + Math.sin(a)*170); B.to = new THREE.Vector3(cp.x - Math.cos(a)*170, B.from.y + 10, cp.z - Math.sin(a)*170); B.k = 0; B.g.visible = true; }
    B.k += dt/22; B.g.position.lerpVectors(B.from, B.to, B.k); B.g.lookAt(B.to); B.g.children.forEach(b => { const p = b.geometry.attributes.position, fl = Math.sin(t*9 + b.userData.ph)*.55; p.setY(1, fl); p.setY(4, fl); p.needsUpdate = true; });
    if (B.k >= 1) { B.g.visible = false; B.t = -20 - Math.random()*60; } }); }

/* ---------- ambience: birds by day, crickets at night, rain and wind (all generated) ---------- */
const AM = {g: null, rain: null, wind: null, tm: 0, on: false};
function ambEnsure(){ const ctx = Sound.ctx; if (!ctx || AM.on) return; AM.on = true; const g = AM.g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
  const mk = (f, type) => { const n = ctx.sampleRate*4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = type === 'b' ? (l + .02*(Math.random()*2 - 1))/1.02 : Math.random()*2 - 1; d[i] = type === 'b' ? l*3.5 : l*.5; }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = f[0]; fl.frequency.value = f[1]; fl.Q.value = .5; const gg = ctx.createGain(); gg.gain.value = 0; s.connect(fl); fl.connect(gg); gg.connect(g); s.start(); return gg; };
  AM.rain = mk(['highpass', 900], 'w'); AM.wind = mk(['lowpass', 320], 'b');
  const chirp = () => { if (!AM.on) return; const ctx2 = Sound.ctx, h = localHour(), t0 = ctx2.currentTime + .05, day = h > 5.5 && h < 18.5;
    if (inAshram() && W.rain < .4 && zone !== 'dhyana') { if (day) { const reps = 2 + Math.floor(Math.random()*4), base = 2200 + Math.random()*1800; for (let r = 0; r < reps; r++) { const o = ctx2.createOscillator(), e = ctx2.createGain(), t = t0 + r*.12; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base*(1.2 + Math.random()*.3), t + .07); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.014, t + .015); e.gain.exponentialRampToValueAtTime(.0004, t + .1); o.connect(e); e.connect(AM.g); o.start(t); o.stop(t + .12); } }
      else { const o = ctx2.createOscillator(), e = ctx2.createGain(); o.frequency.value = 4200 + Math.random()*400; e.gain.value = 0; for (let p = 0; p < 8; p++) { const t = t0 + p*.045; e.gain.setValueAtTime(.005, t); e.gain.setValueAtTime(0, t + .022); } o.connect(e); e.connect(AM.g); o.start(t0); o.stop(t0 + .45); } }
    AM.tm = setTimeout(chirp, (day ? 1800 : 900) + Math.random()*(day ? 4500 : 2000)); };
  AM.tm = setTimeout(chirp, 1500); }
let bellT = 200 + Math.random()*120;
function ambWeather(){ const ctx = Sound.ctx; if (!ctx) return; ambEnsure(); if (!AM.g) return; const t = ctx.currentTime, here = inAshram(), quiet = Sound.silence || (Sound.hushes && Sound.hushes.has && Sound.hushes.has('journal')) || zone === 'dhyana';
  const v = quiet ? 0 : (save.lv.amb ?? .6); AM.g.gain.setTargetAtTime(v*v, t, .8); AM.rain.gain.setTargetAtTime(here ? W.rain*.55 : 0, t, 1.5); AM.wind.gain.setTargetAtTime(here ? .03 + W.wind*.1 : 0, t, 2); }
function bellTick(dt){ if ((bellT -= dt) > 0) return; bellT = 240 + Math.random()*180; const h = localHour(); if (!inAshram() || Sound.silence || zone === 'dhyana' || h < 5 || h > 21 || save.bells === false) return;
  try { Sound.bell(392, .05); setTimeout(() => Sound.bell(392, .035), 2600); } catch (_) {} }
// an "Ambience" slider next to music in the 🎵 panel
(() => { const more = document.querySelector('#volPop .vp-more'); if (!more) return; const row = document.createElement('label'); row.className = 'lv-row';
  row.innerHTML = `<span>🍃 ${esc_(tr('Nature sounds'))}</span><input type="range" id="lvAmb" min="0" max="100" step="5" value="${Math.round(save.lv.amb*100)}" aria-label="${esc_(tr('Nature sounds'))}"><b id="lvAmbP">${Math.round(save.lv.amb*100)}%</b>`; more.prepend(row);
  row.querySelector('input').addEventListener('input', e => { save.lv.amb = e.target.value/100; row.querySelector('b').textContent = e.target.value + '%'; persist(); ambWeather(); });
  const w = document.createElement('label'); w.className = 'lv-row'; w.innerHTML = `<input type="checkbox" id="lvWx"${save.lv.weather ? ' checked' : ''}> <span>🌦️ ${esc_(tr('Weather (simulated)'))}</span>`; more.appendChild(w);
  w.querySelector('input').addEventListener('change', e => { save.lv.weather = e.target.checked; W.tgt = null; W.slot = -1; persist(); });
  const q = document.createElement('label'); q.className = 'lv-row'; q.innerHTML = `<span>🖥️ ${esc_(tr('Graphics'))}</span><select id="lvQ">${[['auto', S('Automatic')], ['low', S('Low')], ['medium', S('Medium')], ['high', S('High')]].map(([k, l]) => `<option value="${k}"${save.lv.quality === k ? ' selected' : ''}>${esc_(tr(l))}</option>`).join('')}</select>`; more.appendChild(q);
  q.querySelector('select').addEventListener('change', e => { save.lv.quality = e.target.value; persist(); QL.apply(e.target.value === 'auto' ? QL.auto : e.target.value); });
  // the look: soft (pastel, rounded) or classic. The world is built once at start, so a change reloads; Continue keeps your place.
  const lk = document.createElement('label'); lk.className = 'lv-row'; lk.title = tr(S('The game reloads to change the look.'));
  lk.innerHTML = `<span>🎨 ${esc_(tr(S('Look')))}</span><select id="lvLook">${[['soft', S('Soft') + ' ✨'], ['classic', S('Classic')]].map(([k, l]) => `<option value="${k}"${(save.look === 'classic' ? 'classic' : 'soft') === k ? ' selected' : ''}>${esc_(k === 'soft' ? tr(S('Soft')) + ' ✨' : tr(l))}</option>`).join('')}</select>`; more.appendChild(lk);
  lk.querySelector('select').addEventListener('change', e => { save.look = e.target.value; persist(); toast(tr(S('The game reloads to change the look.')));
    try { savePos(); } catch (_) {} setTimeout(() => location.reload(), 900); }); })();
function esc_(s){ return String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])); }

/* ---------- graphics quality: low / medium / high / automatic ---------- */
const QL = {level: 'high', auto: 'high', frames: 0, time: 0, decided: false,
  apply(l){ this.level = l; const dpr = devicePixelRatio || 1; renderer.setPixelRatio(l === 'low' ? Math.min(dpr, 1) : l === 'medium' ? Math.min(dpr, 1.5) : Math.min(dpr, 2));
    const sh = l !== 'low'; if (renderer.shadowMap.enabled !== sh) { renderer.shadowMap.enabled = sh; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); }
    if (sun.shadow && sun.shadow.mapSize) { const s = l === 'high' ? 2048 : 1024; if (sun.shadow.mapSize.x !== s && sh) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } }
    try { renderer.setSize(innerWidth, innerHeight, false); } catch (_) {} } };
// phones, small-memory devices and very dense screens start at medium (and Auto never raises them to high)
const QL_LIGHT = (() => { try { return matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4 || (devicePixelRatio || 1) > 2; } catch (_) { return false; } })();
function qualityTick(dt){ if (QL.decided || save.lv.quality !== 'auto') return; if (dt > .2) return; QL.frames++; QL.time += dt; if (QL.time < 6) return; QL.decided = true;
  const fps = QL.frames/QL.time; QL.auto = fps < 24 ? 'low' : (fps < 40 || QL_LIGHT) ? 'medium' : 'high'; if (QL.auto !== QL.level) QL.apply(QL.auto); }
if (save.lv.quality !== 'auto') QL.apply(save.lv.quality);
else if (QL_LIGHT) { QL.auto = 'medium'; QL.apply('medium'); }

/* ---------- the clock shows today's (simulated) weather ---------- */
const _rc = renderClock; renderClock = function(){ _rc(); const c = $('#clockChip'); if (c && inAshram() && save.lv.weather) { const h = localHour(), night = h > 18.6 || h < 5.6; c.textContent += ' ' + (night && (W.kind === 'clear' || W.kind === 'clouds') ? '🌙' : WICON[W.kind]); } };

window.__lvTick = (dt, t) => { weatherTick(dt, t); moonTick(dt); birdTick(dt, t); bellTick(dt); qualityTick(dt); };
window.__lv = {W, weatherTarget, QL, moon, BIRDS, drawMoon, moonElong, setWeather: o => { W.tgt = Object.assign({rain: 0, cloud: .1, mist: 0, wind: .2, kind: 'clear'}, o); W.slot = Math.floor(Date.now()/1800000); }};
})();

