# v54: the bus stop moves onto open lawn beside the Tree of Humanity, boarding card + a bus ride you can get off,
# and a mountain camera that stays out of the hillside and the trees.
# Usage: python3 vyfix.py in.html out.html   (apply after mango.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("const BUSSTOP = {x: 45.3, z: 64.6};   // the bus's centre, beside the Tree of Humanity", "const BUSSTOP = {x: 74, z: 63};   // the bus's centre: open lawn north-east of the Tree of Humanity, away from every building")
rep("  strip(BUSSTOP.x - 2, BUSSTOP.z + 1.8, 41.6, 77.2, 1.6);   // a small path up to the lantern path", "  strip(BUSSTOP.x - 1, BUSSTOP.z + 2, 66.4, 81.2, 1.6);   // a small path to the Tree of Humanity")
rep("    else trees.push([a.x, a.y, a.z, sc, rnd()*6]); }", "    else trees.push([a.x, a.y, a.z, sc, rnd()*6]); }\n  window.__vyObs = {trees, pines, bamboo, rocks};")
rep("else if (vyOn() && !(window.__vyLock)) { const P = player.a.g.position, gy = VY.yAt(c.position.x, c.position.z) + .9; if (c.position.y < gy) { c.position.y = gy; c.lookAt(P.x, P.y + 1.25, P.z); } } };",
    "else if (vyOn() && !(window.__vyLock) && window.__vyCamFix) __vyCamFix(c); };")
# back from the mountain: the camera behind the player, looking at the bus (it used to start inside the bus)
rep("P.set(BUSSTOP.x - 1, 0, BUSSTOP.z + 3.6); player.a.ry = player.a.g.rotation.y = 0; cam.yaw = Math.PI;", "P.set(BUSSTOP.x - 1, 0, BUSSTOP.z + 3.6); player.a.ry = player.a.g.rotation.y = 0; cam.yaw = 0; cam.pitch = .2;")
rep("  if (window.__mgTick) __mgTick(dt, t);", "  if (window.__mgTick) __mgTick(dt, t);\n  if (window.__vyfixTick) __vyfixTick();")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_vyfix.json').read() if os.path.exists(D + 'i18n_vyfix.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'vyfix_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'vyfix.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
