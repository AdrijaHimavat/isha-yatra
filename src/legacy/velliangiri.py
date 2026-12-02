# v33: adventure mode. Velliangiri Yatra (bus, 7 hills, backpack, food/water, trash, tiger, tent, summit) + a coin economy.
# Usage: python3 velliangiri.py in.html out.html   (apply after presence.py)
import json, os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

# ---------- economy: medium prices, base colours locked, the farm grows in real time ----------
rep("const PRICE = {acc: {1: 5, 2: 10, 3: 8, 4: 10, 5: 15, 6: 25, 7: 20, 8: 12}, cloth: {12: 20, 13: 25, 14: 30}, div: {f: 100, m: 100}};",
    "const PRICE = {acc: {1: 40, 2: 60, 3: 50, 4: 60, 5: 90, 6: 180, 7: 150, 8: 70}, cloth: {6: 60, 7: 60, 8: 60, 9: 60, 10: 60, 11: 60, 12: 80, 13: 110, 14: 150}, div: {f: 800, m: 800}};")
rep("farm(){ const here = player.a.g.position, free = farmSpots.filter(s => !s.occ);\n    if (!free.length) return toast(tr('Every plot is busy. Wait a moment.'));",
    "farm(){ const here = player.a.g.position, now_ = Date.now(), free = farmSpots.filter(s => !s.occ && !(s.plot.next > now_));\n"
    "    if (!free.length) { const w = Math.min(...farmSpots.map(s => s.plot.next || 0)) - now_; return toast(w > 0 ? tr('The plants are growing 🌱 Come back in {n} s', {n: Math.ceil(w/1000)}) : tr('Every plot is busy. Wait a moment.')); }")
rep("const pl = s.plot, harvest = pl.stage === 3, gain = harvest ? 10 : 5;\n        const msg = harvest ? 'Harvest time! · +10 coins' : pl.stage === 0 ? 'You tilled the soil · +5 coins' : 'You watered the plants · +5 coins';",
    "const pl = s.plot, harvest = pl.stage === 3, gain = harvest ? 6 : 2; pl.next = Date.now() + 40000;\n        const msg = harvest ? 'Harvest time! · +6 coins' : pl.stage === 0 ? 'You tilled the soil · +2 coins' : 'You watered the plants · +2 coins';")

# ---------- hooks the mountain needs ----------
# its own clock while on the mountain
rep("function localHour(){\n  if (hourQ !== null) return hourQ;", "function localHour(){\n  if (window.__vyHour != null) return window.__vyHour;\n  if (hourQ !== null) return hourQ;")
# the ashram's 125 m walk limit does not apply on the mountain; the trail keeps you on the path
rep("function resolve(p, r){\n", "function resolve(p, r){\n  if (window.__vyResolve && p.x > 1000) return __vyResolve(p);\n")
# the ground follows the trail
rep("function heightAt(x, z){\n", "function heightAt(x, z){\n  if (x > 1000 && window.__vyH) return __vyH(x, z);\n")
# a place name for the mountain
rep("function zoneOf(p){\n  if (inDome(p)) return 'dhyana';", "function zoneOf(p){\n  if (p.x > 1000) return 'velliangiri';\n  if (inDome(p)) return 'dhyana';")
rep("const ZONES = {\n", "const ZONES = {\n  velliangiri: {name:'Velliangiri Hills', info:'The seven hills. Carry water and food, keep the mountain clean.'},\n")
# walking is a little slower uphill and in the dark
rep("const kp = poolAt(pp), sp = (kp && pp.z < kp.stairZ ? 2.2 : 4.6) * mag;", "const kp = poolAt(pp), sp = (kp && pp.z < kp.stairZ ? 2.2 : 4.6) * mag * (window.__vySpeed ? __vySpeed() : 1);")
# the mountain (and the bus stop / Annadanam) can change the action buttons
rep("  if (PRES.on && !player.sitting && !player.riding) { primary = B_('🙏 Sit with closed eyes', 'presSit'); }",
    "  if (window.__vyUI) { const o = __vyUI(z, primary, sec, name, info); if (o) { ({primary, sec, name, info} = o); $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n"
    "  if (PRES.on && !player.sitting && !player.riding) { primary = B_('🙏 Sit with closed eyes', 'presSit'); }")
# the mountain's per-frame work
rep("  if (window.__tourTick && !PRES.on) __tourTick(dt, t);", "  if (window.__vyTick) __vyTick(dt, t);\n  if (window.__tourTick && !PRES.on) __tourTick(dt, t);")

# on the mountain the camera looks a little up the trail, not down at your feet
rep("  if (!inside) target.y += lookUp + .45;", "  if (!inside) target.y += lookUp + .45 + (pp.x > 1000 ? 1.5 : 0);")
# little cut-scenes (tent, rescue) can take the camera; the player can't move during them
rep("  if (!inside) target.y += lookUp + .45 + (pp.x > 1000 ? 1.5 : 0);\n  camera.lookAt(target);\n", "  if (!inside) target.y += lookUp + .45 + (pp.x > 1000 ? 1.5 : 0);\n  camera.lookAt(target);\n  if (window.__vyCam) __vyCam(camera);\n")
rep("    } else if (mag > .12){", "    } else if (mag > .12 && !window.__vyLock){")
# the clock shows the mountain's own time while you are there
rep("  try { if (hourQ !== null) { const d = new Date(Date.UTC(2026, 0, 1, Math.floor(hourQ), Math.round(hourQ % 1 * 60)));", "  try { const hq_ = window.__vyHour != null ? window.__vyHour : hourQ; if (hq_ !== null) { const d = new Date(Date.UTC(2026, 0, 1, Math.floor(hq_), Math.round(hq_ % 1 * 60) % 60));")
I18N = open('/tmp/claude-0/ds/i18n_vy.json').read() if os.path.exists('/tmp/claude-0/ds/i18n_vy.json') else '{}'
LOGIC = open('/tmp/claude-0/ds/vy_logic.js').read().replace('__I18N__', I18N)
rep("\n})();\n</script>", "\n" + LOGIC + "\n})();\n</script>")
rep("</style>", open('/tmp/claude-0/ds/vy.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
