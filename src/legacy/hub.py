# v55: Social Hub — a bright hall with reels from meditators (official Instagram embeds, player submissions checked by hand) and a link to Grow Me.
# Usage: python3 hub.py in.html out.html   (apply after vyfix.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("  if (window.__mgUI) { const o = __mgUI(primary, sec);", "  if (window.__hubUI) { const o = __hubUI(primary, sec); if (o) { ({primary, sec} = o); name = o.name; info = o.info; $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n  if (window.__mgUI) { const o = __mgUI(primary, sec);")
rep("  if (window.__vyfixTick) __vyfixTick();", "  if (window.__vyfixTick) __vyfixTick();\n  if (window.__hubTick) __hubTick(dt, t);")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_hub.json').read() if os.path.exists(D + 'i18n_hub.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'hub_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'hub.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
