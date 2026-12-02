# v47: Akshaya Kitchen — a cooking mini-game at Bhiksha Hall (tap to chop, hold to simmer, circle to grind),
# serve a dish to a pilgrim or a friend, and a 3-minute Kitchen Rush with a leaderboard.
# Usage: python3 kitchen.py in.html out.html   (apply after fb3.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("  if (window.__tohUI) { const o = __tohUI(primary, sec);", "  if (window.__akUI) { const o = __akUI(primary, sec); if (o) { ({primary, sec} = o); name = o.name; info = o.info; $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n  if (window.__tohUI) { const o = __tohUI(primary, sec);")
rep("  if (window.__tohTick) __tohTick(dt, t);", "  if (window.__tohTick) __tohTick(dt, t);\n  if (window.__akTick) __akTick(dt, t);")
# a plate to carry
rep("  else if (kind === 'bucket') {", "  else if (kind === 'plate') { add(a.hand, new THREE.CylinderGeometry(.17, .14, .03, 18), STEEL, 0, -.02, .08, false); const f = add(a.hand, new THREE.SphereGeometry(.1, 12, 8, 0, Math.PI*2, 0, Math.PI/2), new THREE.MeshLambertMaterial({color: 0xd9792b}), 0, .0, .08, false); f.name = 'akfood'; f.scale.y = .7; }\n  else if (kind === 'bucket') {")
rep("r.hand = ['banana', 'leaves', 'hoe', 'bucket'].includes(pr.h) ? pr.h : null;", "r.hand = ['banana', 'leaves', 'hoe', 'bucket', 'plate'].includes(pr.h) ? pr.h : null;")
# a friend serves you a dish
rep(".on('broadcast', {event: 'x'}, m => Priv.onX(m && m.payload));", ".on('broadcast', {event: 'x'}, m => Priv.onX(m && m.payload))\n      .on('broadcast', {event: 'ak'}, m => window.__akRecv && __akRecv(m && m.payload));")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_ak.json').read() if os.path.exists(D + 'i18n_ak.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'ak_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'ak.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
