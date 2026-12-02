# v43: The Tree of Humanity — anonymous kind messages become leaves on a great banyan near Adiyogi.
# Usage: python3 tree.py in.html out.html   (apply after sanctuary.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("  if (window.__saUI) { const o = __saUI(primary, sec);", "  if (window.__tohUI) { const o = __tohUI(primary, sec); if (o) { ({primary, sec} = o); name = o.name; info = o.info; $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n  if (window.__saUI) { const o = __saUI(primary, sec);")
rep("  if (window.__saTick) __saTick(dt, t);", "  if (window.__saTick) __saTick(dt, t);\n  if (window.__tohTick) __tohTick(dt, t);")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_toh.json').read() if os.path.exists(D + 'i18n_toh.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'toh_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'toh.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
