import sys
s = open(sys.argv[1] if len(sys.argv) > 1 else '/home/user/isha-yatra-site/game-v25.html').read()
def rep(a, b):
    global s; assert s.count(a) == 1, a[:70]; s = s.replace(a, b)
rep("channel('isha-yatra-lobby'", "channel('isha-yatra-test-q7'")
rep("function localHour(){\n  if (window.__vyHour != null)", "function localHour(){\n  if (window.__hourOv != null) return window.__hourOv;\n  if (window.__vyHour != null)")
rep("  try { const hq_ = window.__vyHour != null ? window.__vyHour : hourQ;", "  try { const hq_ = window.__vyHour != null ? window.__vyHour : window.__hourOv != null ? window.__hourOv : hourQ;")
rep("  camera.lookAt(target);\n", "  camera.lookAt(target);\n  if (window.__camHook) window.__camHook(camera, t, dt, pp);\n")
rep("\n})();\n</script>", "\nwindow.__gpath = v => { guidePath = v; }; window.__adn = applyDayNight; window.__dsq = dsTestQ; window.__ds = {dsJoin, dsLeave};\nwindow.__dbg = {player, cam, ACTIONS, TABS, save, npcs, scene, camera, renderer, adiSpots, place, Sound, zone: () => zone};\n})();\n</script>")
open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/claude-0/t/rec25.html', 'w').write(s); print('ok')
