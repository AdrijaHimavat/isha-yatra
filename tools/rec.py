#!/usr/bin/env python3
"""Make a test variant of a release build: debug handles (window.__dbg, __lfs, …), a private multiplayer channel,
a clock override (window.__hourOv) and a camera hook, plus index-rec.html that loads it through the normal loader.

usage: python3 tools/rec.py DIR      (DIR holds index.html + game-<hash>.html from tools/build.py --out DIR)
"""
import os, re, sys

d = sys.argv[1]
idx = open(os.path.join(d, 'index.html'), encoding='utf-8').read()
game = re.search(r"var GAME = '/(game-[0-9a-f]+\.html)'", idx).group(1)
s = open(os.path.join(d, game), encoding='utf-8').read()


def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a))
    s = s.replace(a, b)


rep("renderer.debug.checkShaderErrors = false;", "renderer.debug.checkShaderErrors = !window.__fastShaders;")
rep("channel('isha-yatra-lobby'", "channel('isha-yatra-test-q7'")
rep("function localHour(){\n  if (window.__vyHour != null)", "function localHour(){\n  if (window.__hourOv != null) return window.__hourOv;\n  if (window.__vyHour != null)")
rep("  try { const hq_ = window.__vyHour != null ? window.__vyHour : hourQ;", "  try { const hq_ = window.__vyHour != null ? window.__vyHour : window.__hourOv != null ? window.__hourOv : hourQ;")
rep("  camera.lookAt(target);\n", "  camera.lookAt(target);\n  if (window.__camHook) window.__camHook(camera, t, dt, pp);\n")
tail = "\n})();\n</script>"
assert s.count(tail) == 1
s = s.replace(tail, "\nif (window.__noPop === undefined) window.__noPop = true;   // tests ask for the Santa card with __noPop = false"
              "\nwindow.__gpath = v => { guidePath = v; }; window.__adn = applyDayNight; window.__dsq = dsTestQ; window.__ds = {dsJoin, dsLeave};\n"
              "window.__dbg = {POSES, makeAvatar, animAvatar, SKINS, player, cam, ACTIONS, TABS, save, npcs, scene, camera, renderer, cart, cows, adiSpots, place, Sound, Net, HOOKS, refreshUI, setHandItem, packMesh: typeof packMesh === 'undefined' ? null : packMesh, REAL: typeof REAL === 'undefined' ? null : REAL, QL: () => window.__lv && __lv.QL, zone: () => zone};" + tail)
open(os.path.join(d, 'rec.html'), 'w', encoding='utf-8').write(s)
open(os.path.join(d, 'index-rec.html'), 'w', encoding='utf-8').write(idx.replace("'/" + game + "'", "'/rec.html'"))
print('rec.html and index-rec.html written for', game)
