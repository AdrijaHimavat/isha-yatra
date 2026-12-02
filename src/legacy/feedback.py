# Fixes and quality of life from a player's feedback list.
# Usage: python3 feedback.py in.html out.html   (apply after tidy.py)
import json, os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

# ---- 1. walking follows what you actually see (inside the Dhyanalinga the camera sits at the wall) ----
rep("      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);",
    "      const vy = window.__viewYaw ?? cam.yaw, fx = -Math.sin(vy), fz = -Math.cos(vy), rx = Math.cos(vy), rz = -Math.sin(vy);")
rep("  else domeYaw0 = null;\n", "  else domeYaw0 = null;\n  window.__viewYaw = Math.atan2(camera.position.x - target.x, camera.position.z - target.z);\n")
# typing in any text box (the guide's question box is a textarea) must not walk you around
rep("addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys.add(e.code); });",
    "addEventListener('keydown', e => { const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || e.target.isContentEditable) return; keys.add(e.code); });")

# ---- 2. ground layers (paths, plazas, sand, soil) draw in a fixed order instead of fighting over depth ----
rep("\n})();\n</script>", """
/* ---------- ground decals: fixed draw order, no z-fighting flicker ---------- */
(() => { const seen = new Set();
  scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || !m.polygonOffset || !(m.polygonOffsetFactor < 0)) return;
    if (!seen.has(m)) { seen.add(m); m.depthWrite = false; }
    o.renderOrder = 1 + Math.round(-m.polygonOffsetFactor*4); });
})();
})();
</script>""")

exec(open('/tmp/claude-0/ds/fb_add.py').read())
open(dst, 'w').write(s)
print('ok')
