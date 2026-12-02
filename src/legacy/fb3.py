# v45: player feedback round 3 — signs readable from both sides, bus stop off the cart road, steady backpack, smooth trail
# pilgrims, a waterfall that flows down, a camera that never sinks into the mountain, a summit plateau, "Back to Isha"
# from anywhere on the mountain, and multiplayer that reconnects by itself.
# Usage: python3 fb3.py in.html out.html   (apply after tree.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

# 1. signs: a front and a back face (FrontSide each), so text never reads mirrored
rep("""  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: signTex(tr(key), color), side: THREE.DoubleSide}));
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m);""",
"""  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: signTex(tr(key), color)}));
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m);
  const mb = new THREE.Mesh(m.geometry, m.material); mb.rotation.y = Math.PI; mb.position.z = -.012; m.add(mb);""")

# 2. the bus stop moves off the bullock cart's road
rep("const BUSSTOP = {x: 8.6, z: 27};", "const BUSSTOP = {x: 10.3, z: 4.6};")
rep("const p = new THREE.Group(); p.position.set(BUSSTOP.x - .4, 0, BUSSTOP.z - 3.6);", "const p = new THREE.Group(); p.position.set(BUSSTOP.x + 3.8, 0, BUSSTOP.z - 4.3);")
rep("P.set(BUSSTOP.x - 1.2, 0, BUSSTOP.z + 1); player.a.ry = player.a.g.rotation.y = Math.PI; cam.yaw = 0;", "P.set(BUSSTOP.x + 2.2, 0, BUSSTOP.z - 4.8); player.a.ry = player.a.g.rotation.y = -Math.PI/2; cam.yaw = Math.PI/2;")
rep("Math.hypot(pp.x - BUSSTOP.x, pp.z - BUSSTOP.z) < 4.5", "Math.hypot(pp.x - BUSSTOP.x - 2.2, pp.z - BUSSTOP.z) < 5.6", 2)

# 3. backpack: no two faces in the same plane (they used to flicker)
rep("add(g, new THREE.BoxGeometry(.5, .14, .3), M(0xf2c14e), 0, .5, 0, false);", "add(g, new THREE.BoxGeometry(.5, .14, .322), M(0xf2c14e), 0, .5, 0, false);")
rep("add(g, new THREE.BoxGeometry(.54, .07, .3), dk, 0, .14, 0, false); add(g, new THREE.BoxGeometry(.54, .07, .3), dk, 0, -.2, 0, false);",
    "add(g, new THREE.BoxGeometry(.58, .07, .336), dk, 0, .14, 0, false); add(g, new THREE.BoxGeometry(.58, .07, .336), dk, 0, -.2, 0, false);")

# 4. trail pilgrims walk smoothly (interpolated between the 1 m samples) and stop for a namaskar when you pass
rep("  const at = (s, d = 0) => {", """  const atI = (s, d = 0) => { s = Math.max(0, Math.min(LEN, s)); const i0 = Math.floor(s), i1 = Math.min(LEN, i0 + 1), f = s - i0, a = S[i0], b = S[i1];
    let dh = b.h - a.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    return {x: (a.x + a.tz*d)*(1 - f) + (b.x + b.tz*d)*f, z: (a.z - a.tx*d)*(1 - f) + (b.z - b.tx*d)*f, y: crossY(i0, d)*(1 - f) + crossY(i1, d)*f, h: a.h + dh*f}; };
  const at = (s, d = 0) => {""")
rep("return {VX, VZ, HILLS, SEG, LEN, RISE, S, nearest, crossY, yAt, at, landS,", "return {VX, VZ, HILLS, SEG, LEN, RISE, S, nearest, crossY, yAt, at, atI, landS,")
rep("""  for (const w of VYX.walkers) { w.s += w.dir*w.sp*dt; if (w.s > VY.LEN - 30 || w.s < 40) w.dir *= -1;
    const a = VY.at(w.s, w.d*w.dir), A = w.a; A.g.position.set(a.x, a.y, a.z); A.ry = A.g.rotation.y = a.h + (w.dir > 0 ? 0 : Math.PI); A.pose = 'walk'; A.speed = w.sp;
    if (Math.abs(w.s - s) < 30) animAvatar(A, dt, t); A.g.visible = Math.abs(w.s - s) < 120;
    if (Math.hypot(a.x - P.x, a.z - P.z) < 2.2 && t - w.greet > 40) { w.greet = t; toast(""",
"""  for (const w of VYX.walkers) { const halt = t - w.greet < 1.6; if (!halt) w.s += w.dir*w.sp*dt; if (w.s > VY.LEN - 30 || w.s < 40) w.dir *= -1;
    const a = VY.atI(w.s, w.d*w.dir), A = w.a; A.g.position.set(a.x, a.y, a.z);
    if (halt) { A.ry = A.g.rotation.y = Math.atan2(P.x - a.x, P.z - a.z); A.pose = 'namaskar'; A.speed = 0; } else { A.ry = A.g.rotation.y = a.h + (w.dir > 0 ? 0 : Math.PI); A.pose = 'walk'; A.speed = w.sp; }
    if (Math.abs(w.s - s) < 70) animAvatar(A, dt, t); A.g.visible = Math.abs(w.s - s) < 120;
    if (Math.hypot(a.x - P.x, a.z - P.z) < 2.2 && t - w.greet > 40) { w.greet = t; toast(""")

# 5. the waterfall flows down, against a rocky cliff, into a small pool with foam
rep("VYX.wtex.offset.y -= dt*1.2;", "VYX.wtex.offset.y += dt*1.2; if (window.__vyFoam) __vyFoam.forEach((f, k) => { f.material.opacity = .5 + .25*Math.sin(t*7 + k*2.1); f.scale.setScalar(f.userData.s*(1 + .18*Math.sin(t*5 + k))); });")
rep("fall.position.set(fa.x, fa.y + 3.2, fa.z); fall.rotation.y = S[Math.round(fallS)].h + Math.PI/2; scene.add(fall);",
"""fall.position.set(fa.x, fa.y + 3.2, fa.z); fall.rotation.y = S[Math.round(fallS)].h + Math.PI/2; scene.add(fall);
  { const ry = fall.rotation.y, ax = Math.cos(ry), az = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry), rk = [M(0x6e6a62), M(0x7d776e), M(0x625e57)];
    [[0, .2, 1.6, -1.9], [-1.6, .4, 1.3, -1.6], [1.6, .3, 1.4, -1.7], [-1.2, 2.6, 1.3, -1.6], [1.2, 2.9, 1.2, -1.5], [0, 4.6, 1.4, -1.8], [-1.3, 4.9, 1.0, -1.3], [1.2, 5.6, .9, -1.2], [0, 6.8, 1.2, -1.5], [-2.2, 1.6, 1.2, -.9], [2.2, 1.8, 1.2, -.9], [-1.9, 6.0, .9, -1.0], [1.9, 4.2, 1.0, -1.1]]
      .forEach(([u, y, r, back], i) => { const m = add(scene, new THREE.DodecahedronGeometry(r, 0), rk[i % 3], fa.x + ax*u + nx*back, fa.y - .2 + y, fa.z + az*u + nz*back); m.rotation.set(i, i*.7, 0); });
    const px = fa.x + nx*1.1, pz = fa.z + nz*1.1, py = Math.max(fa.y, VY.yAt(px, pz)) + .04;
    const pool = add(scene, new THREE.CircleGeometry(1.5, 22), new THREE.MeshLambertMaterial({color: 0x5fa8d8, transparent: true, opacity: .88}), px, py, pz, false); pool.rotation.x = -Math.PI/2;
    [[-1.4, .3], [1.4, .25], [0, -.2]].forEach(([u, r]) => add(scene, new THREE.DodecahedronGeometry(.35 + r*.3, 0), rk[1], px + ax*u + nx*.9, py, pz + az*u + nz*.9));
    window.__vyFoam = [[0, .25, 0, 1.6], [-.4, .15, .3, 1.0], [.45, .18, .25, 1.1], [0, .9, .1, 2.2]].map(([u, y, f, sc]) => { const g = glowAt(scene, fa.x + ax*u + nx*(.3 + f), py + y, fa.z + az*u + nz*(.3 + f), sc, 0xffffff); g.userData.s = sc; return g; }); }""")

# 5a. the trail's last sample counted as the start of an 8th hill (+24 m): that made a vertical earth wall at the summit
rep("      if (i && i % SEG === 0) base += RISE[hill - 1];", "      if (i && i % SEG === 0 && i < LEN) base += RISE[hill - 1];")

# 5b. the summit is a real mountaintop: over the last stretch the banks fall away on both sides (no cliff wall beside the top)
rep("return d < 0 ? p.y + g*.16 + f*(.55 + .2*Math.sin(i*.02))*soft + n : p.y - g*.1 - f*.32*soft + n*.5; }",
    "const kk = Math.max(0, Math.min(1, (i - LEN + 70)/40)); return d < 0 ? (p.y + g*.16 + f*(.55 + .2*Math.sin(i*.02))*soft + n)*(1 - kk) + (p.y - g*.07 - f*.26*soft + n*.4)*kk : p.y - g*.1 - f*.32*soft + n*.5; }")

# 6. the camera never sinks into the mountain
rep("window.__vyCam = c => { if (SLEEP.st) sleepCam(c); else if (RES.st) resCam(c); };",
    "window.__vyCam = c => { if (SLEEP.st) sleepCam(c); else if (RES.st) resCam(c); else if (vyOn() && !(window.__vyLock)) { const P = player.a.g.position, gy = VY.yAt(c.position.x, c.position.z) + .9; if (c.position.y < gy) { c.position.y = gy; c.lookAt(P.x, P.y + 1.25, P.z); } } };")

# 7. "Back to Isha" always at the summit, and from the backpack anywhere on the mountain
rep("o.sec = VYS.summit ? [B_('🚌 Back to Isha', 'vyHome')] : [];", "o.sec = [B_('🚌 Back to Isha', 'vyHome')];")
rep("""<button type="button" class="linkbtn" data-close="1">${tr('Close')}</button> <button type="button" class="linkbtn" data-intro="1">ℹ️ ${tr('How it works')}</button></div>`;""",
    """<button type="button" class="linkbtn" data-close="1">${tr('Close')}</button> <button type="button" class="linkbtn" data-intro="1">ℹ️ ${tr('How it works')}</button> <button type="button" class="linkbtn" data-home="1">🚌 ${tr('Go back to Isha')}</button></div>`;""")
rep("pack.addEventListener('click', e => { if (e.target.dataset.intro) {",
    """pack.addEventListener('click', e => { if (e.target.dataset.home) { if (!e.target.dataset.armed) { e.target.dataset.armed = 1; e.target.textContent = '🚌 ' + tr('Tap again to go back. Your trip coins come with you.'); return; } pack.hidden = true; return ACTIONS.vyHome(); }
  if (e.target.dataset.intro) {""")

# 8. multiplayer: reconnect by itself after a dropped connection
rep("ch.subscribe(st => { if (st === 'SUBSCRIBED') { clearTimeout(to); res(); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { clearTimeout(to); if (this.mode === 'cloud') { this.state = 'solo'; this.clear(); renderChat(); setPilgrims(); } rej(st); } }); });",
    "ch.subscribe(st => { if (st === 'SUBSCRIBED') { clearTimeout(to); res(); if (this.mode === 'cloud' && this.cl && this.cl.ch === ch && this.state !== 'live') this.cloudBack(); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { clearTimeout(to); if (this.mode === 'cloud' && this.cl && this.cl.ch === ch) this.cloudLost(); rej(st); } }); });")
rep("    await ch.track({n: save.name || 'Pilgrim', l: this.look(), k});", "    this.cl.k = k; await ch.track({n: save.name || 'Pilgrim', l: this.look(), k});")
rep("if (!room) { this.state = 'solo'; renderChat(); setPilgrims(); return; }", "if (!room) { this.state = 'solo'; renderChat(); setPilgrims(); if (this.retry) this.retry(5000); return; }")
rep("cloudOff(){ try { if (this.cl) this.cl.sb.removeChannel(this.cl.ch); } catch (_) {} this.cl = null; this.mode = null; },",
    "cloudOff(){ this.closing = true; try { if (this.cl) { this.cl.sb.removeChannel(this.cl.ch); this.cl.sb.realtime.disconnect(); } } catch (_) {} this.cl = null; this.mode = null; this.closing = false; },")

D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_fb3.json').read() if os.path.exists(D + 'i18n_fb3.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'fb3_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
open(dst, 'w').write(s)
print('ok')
