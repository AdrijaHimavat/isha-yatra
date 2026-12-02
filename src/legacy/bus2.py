# v49: a detailed pilgrim bus; the ashram bus stop moves beside the Tree of Humanity; the kitchen and the bus get place buttons.
# Usage: python3 bus2.py in.html out.html   (apply after kitchen.py)
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
# the base-camp bus on the mountain uses the new model too
rep("""  const bus = (() => { const g = new THREE.Group(); scene.add(g);
    add(g, new THREE.BoxGeometry(2.5, 1.2, 7.2), M(0xf2c14e), 0, .9, 0); add(g, new THREE.BoxGeometry(2.52, .9, 7.22), M(0xf4efe6), 0, 1.95, 0);
    add(g, new THREE.BoxGeometry(2.56, .55, 6.2), M(0x2c4a6a), 0, 2.0, -.2, false); add(g, new THREE.BoxGeometry(2.55, .12, 7.25), M(0xc0392b), 0, 1.45, 0, false);
    [[-1.2, -2.4], [1.2, -2.4], [-1.2, 2.4], [1.2, 2.4]].forEach(([x, z]) => { const w = add(g, new THREE.CylinderGeometry(.45, .45, .3, 14), M(0x1c1c1c), x, .45, z); w.rotation.z = Math.PI/2; });
    add(g, new THREE.BoxGeometry(2.2, .5, .06), M(0xfff6e0), 0, 2.15, 3.62, false); return g; })();""",
"""  const bus = (() => { const g = new THREE.Group(); scene.add(g); makeBus(g); return g; })();""")
# the ashram stop: beside the Tree of Humanity, the bus parallel to its lantern path
rep("""const BUSSTOP = {x: 10.3, z: 4.6};
(() => { const g = new THREE.Group(); g.position.set(BUSSTOP.x + 2.2, 0, BUSSTOP.z); g.rotation.y = 0; scene.add(g);
  add(g, new THREE.BoxGeometry(2.5, 1.2, 7.2), M(0xf2c14e), 0, .9, 0); add(g, new THREE.BoxGeometry(2.52, .9, 7.22), M(0xf4efe6), 0, 1.95, 0);
  add(g, new THREE.BoxGeometry(2.56, .55, 6.2), M(0x2c4a6a), 0, 2.0, -.2, false); add(g, new THREE.BoxGeometry(2.55, .12, 7.25), M(0xc0392b), 0, 1.45, 0, false);
  [[-1.2, -2.4], [1.2, -2.4], [-1.2, 2.4], [1.2, 2.4]].forEach(([x, z]) => { const w = add(g, new THREE.CylinderGeometry(.45, .45, .3, 14), M(0x1c1c1c), x, .45, z); w.rotation.z = Math.PI/2; });
  col(BUSSTOP.x + 2.2, BUSSTOP.z - 2.4, 1.5); col(BUSSTOP.x + 2.2, BUSSTOP.z, 1.5); col(BUSSTOP.x + 2.2, BUSSTOP.z + 2.4, 1.5);
  const p = new THREE.Group(); p.position.set(BUSSTOP.x + 3.8, 0, BUSSTOP.z - 4.3); scene.add(p);
  add(p, new THREE.CylinderGeometry(.06, .06, 2.4, 8), M(0x555555), 0, 1.2, 0); boardSign(p, '🚌 Velliangiri Yatra', '#6b2a1a', 0, 2.5, 0, Math.PI/2, 2.6, .5);
})();""",
"""const BUSSTOP = {x: 45.3, z: 64.6};   // the bus's centre, beside the Tree of Humanity
(() => { const g = new THREE.Group(); g.position.set(BUSSTOP.x, 0, BUSSTOP.z); g.rotation.y = Math.PI/2; scene.add(g); makeBus(g);   // front towards the tree, door towards the lantern path
  col(BUSSTOP.x - 2.6, BUSSTOP.z, 1.45); col(BUSSTOP.x, BUSSTOP.z, 1.45); col(BUSSTOP.x + 2.6, BUSSTOP.z, 1.45);
  const p = new THREE.Group(); p.position.set(BUSSTOP.x - 4.6, 0, BUSSTOP.z + 2.4); scene.add(p);
  add(p, new THREE.CylinderGeometry(.06, .06, 2.4, 8), M(0x555555), 0, 1.2, 0); boardSign(p, '🚌 Velliangiri Yatra', '#6b2a1a', 0, 2.5, 0, 0, 2.6, .5);
  add(p, new THREE.BoxGeometry(2.2, .08, .7), M(0x8a5a32), 1.6, .5, -.5); [[.7, -.5], [2.5, -.5]].forEach(([x, z]) => add(p, new THREE.BoxGeometry(.08, .5, .5), M(0x6b4a2e), x, .25, z));   // a bench
  strip(BUSSTOP.x - 2, BUSSTOP.z + 1.8, 41.6, 77.2, 1.6);   // a small path up to the lantern path
})();""")
rep("P.set(BUSSTOP.x + 2.2, 0, BUSSTOP.z - 4.8); player.a.ry = player.a.g.rotation.y = -Math.PI/2; cam.yaw = Math.PI/2;", "P.set(BUSSTOP.x - 1, 0, BUSSTOP.z + 3.6); player.a.ry = player.a.g.rotation.y = 0; cam.yaw = Math.PI;")
rep("Math.hypot(pp.x - BUSSTOP.x - 2.2, pp.z - BUSSTOP.z) < 5.6", "Math.hypot(pp.x - BUSSTOP.x, pp.z - BUSSTOP.z - 1.6) < 5.8", 2)
rep("\n})();\n</script>", "\n" + open('/tmp/claude-0/ds/bus2_logic.js').read() + "\n})();\n</script>")
open(dst, 'w').write(s)
print('ok')
