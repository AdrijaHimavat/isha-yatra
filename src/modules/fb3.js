/* ================= v45: feedback round 3 ================= */
(() => { const T = __I18N_fb3__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
/* ---------- multiplayer: come back by itself after a dropped connection ---------- */
Object.assign(Net, {
  retryN: 0, retryT: 0,
  async cloudBack(){ this.state = 'live'; this.since = performance.now(); this.retryN = 0;
    try { if (this.cl) await this.cl.ch.track({n: save.name || 'Pilgrim', l: this.look(), k: this.cl.k}); } catch (_) {}
    this.sent = ''; this.push(true); renderChat(); setPilgrims(); },
  cloudLost(){ if (this.closing) return; this.state = 'connecting'; this.clear(); renderChat(); setPilgrims(); if (!this.retryT) this.retry(); },
  retry(delay){ clearTimeout(this.retryT); const n = ++this.retryN, d = delay != null ? delay : Math.min(60000, 3000*2**Math.min(5, n - 1));
    this.retryT = setTimeout(async () => { this.retryT = 0; if (this.state === 'live' || this.mode === 'room') return;
      this.cloudOff(); this.state = 'connecting'; renderChat();
      try { await this.cloud(); this.retryN = 0; } catch (_) { this.cloudOff(); this.state = 'connecting'; renderChat(); setPilgrims(); this.retry(); } }, d); }
});
const kick = () => { if (Net.mode === 'room' || Net.state === 'live' || Net.state === 'off') return; Net.retryN = 0; Net.retry(300); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
window.addEventListener('online', kick);
// a quiet check: a phone that slept can lose the socket without telling anyone
let dead = 0;
setInterval(() => { if (Net.mode !== 'cloud' || Net.state !== 'live' || !Net.cl) { dead = 0; return; }
  let ok = true; try { const rt = Net.cl.sb.realtime; ok = rt.isConnected ? rt.isConnected() : true; } catch (_) {}
  dead = ok ? 0 : dead + 1; if (dead >= 2) { dead = 0; Net.cloudLost(); } }, 10000);

/* ---------- the summit: a real rocky mountaintop past the end of the trail ---------- */
{ const e = VY.S[VY.LEN], cx = e.x + e.tx*13, cz = e.z + e.tz*13, rock = new THREE.MeshLambertMaterial({color: 0x7a7268, flatShading: true});
  const top = new THREE.Mesh(new THREE.CylinderGeometry(12, 52, 60, 9, 2), rock); top.position.set(cx, e.y - 30 - .1, cz); top.receiveShadow = true; scene.add(top); camBlockers.push(top);
  const rk = [M(0x6e6a62), M(0x857d72)];
  for (let i = 0; i < 9; i++) { const a = i/9*Math.PI*2 + .3, r = 9 + (i % 3)*1.3, m = add(scene, new THREE.DodecahedronGeometry(.8 + (i % 4)*.35, 0), rk[i % 2], cx + Math.cos(a)*r, e.y + .2, cz + Math.sin(a)*r); m.rotation.set(i, i*.6, 0); }
  // prayer flags across the top
  const fl = [0xc0392b, 0xf2c14e, 0xf4efe6, 0x2f7d3a, 0x2f6fd0];
  for (let j = 0; j < 12; j++) { const k = (j + .5)/12, x = cx - 7 + 14*k, z = cz + (k - .5)*3, f = add(scene, new THREE.PlaneGeometry(.4, .3), new THREE.MeshLambertMaterial({color: fl[j % 5], side: THREE.DoubleSide}), x, e.y + 3.2 - Math.sin(k*Math.PI)*.6, z, false); f.rotation.y = Math.atan2(3, 14); }
  [[-7.2, -1.5], [7.2, 1.5]].forEach(([u, w]) => add(scene, new THREE.CylinderGeometry(.06, .07, 3.4, 6), M(0x6b4a2e), cx + u, e.y + 1.7, cz + w)); }
window.__fb3 = {Net};
})();

