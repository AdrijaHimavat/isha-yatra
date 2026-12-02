# v53: The Mango Tree — a short story garden beside the Tree of Humanity, inspired by Sadhguru's article
# "Life Is Like a Mango Tree" (quotes verbatim, text only, with a link).
# Usage: python3 mango.py in.html out.html   (apply after bus2.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("  if (window.__akUI) { const o = __akUI(primary, sec);", "  if (window.__mgUI) { const o = __mgUI(primary, sec); if (o) { ({primary, sec} = o); name = o.name; info = o.info; $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n  if (window.__akUI) { const o = __akUI(primary, sec);")
rep("  if (window.__akTick) __akTick(dt, t);", "  if (window.__akTick) __akTick(dt, t);\n  if (window.__mgTick) __mgTick(dt, t);")
rep("  if (window.__vyCam) __vyCam(camera);\n", "  if (window.__vyCam) __vyCam(camera);\n  if (window.__mgCam) __mgCam(camera);\n")
rep("  if (kind === 'banana') {", "  if (window.__mgHand && __mgHand(a, kind)) {}\n  else if (kind === 'banana') {")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_mg.json').read() if os.path.exists(D + 'i18n_mg.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'mg_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'mg.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
