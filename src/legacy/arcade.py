# v58: a categorised places menu (Sacred · Ashram · Play) and "Late for Sadhana?", a pixel platformer in the Social Hub.
# Usage: python3 arcade.py in.html out.html   (apply after hub.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
# pause the 3D render while the pixel game is open (battery, and a smooth game)
rep("  renderer.render(scene, camera);", "  if (!window.__lfsOn) renderer.render(scene, camera);")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_arcade.json').read() if os.path.exists(D + 'i18n_arcade.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'arcade_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'arcade.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
