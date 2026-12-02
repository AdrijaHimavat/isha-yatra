/* ================= foundation: remember where you were, and pick up from there ================= */
(() => { const T = __I18N_foundation__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const POS_KEY = 'isha-yatra-pos';
// only the ashram grounds are remembered (the mountain and the sanctuary have their own way back)
const inGrounds = p => Math.abs(p.x) < 160 && Math.abs(p.z) < 160;
function savePos(){
  if (!started || player.riding) return;
  const p = player.a.g.position; if (!inGrounds(p) || inPool(p) || inDome(p)) return;
  try { localStorage.setItem(POS_KEY, JSON.stringify({x: +p.x.toFixed(2), z: +p.z.toFixed(2), ry: +player.a.ry.toFixed(3), yaw: +cam.yaw.toFixed(3), t: Date.now()})); } catch (_) {}
}
setInterval(savePos, 5000);
addEventListener('pagehide', savePos);
document.addEventListener('visibilitychange', () => { if (document.hidden) savePos(); });
// called when entering the grounds: back to the saved spot if it is recent (30 days) and safe
window.__restorePos = () => {
  let s = null; try { s = JSON.parse(localStorage.getItem(POS_KEY)); } catch (_) {}
  if (!s || !isFinite(s.x) || !isFinite(s.z) || Date.now() - (s.t || 0) > 30*864e5) return false;
  const v = new THREE.Vector3(s.x, 0, s.z); if (!inGrounds(v)) return false;
  resolve(v, .4); v.y = heightAt(v.x, v.z);
  const pa = player.a; pa.g.position.copy(v); pa.ry = pa.g.rotation.y = s.ry || 0; cam.yaw = isFinite(s.yaw) ? s.yaw : 0;
  return true;
};
})();
