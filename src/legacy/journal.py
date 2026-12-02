# v38: My Sadhana Journal — a private notebook (on this device + optional encrypted backup), a 📖 chip and a journal corner.
# Usage: python3 journal.py in.html out.html   (apply after velliangiri.py)
import json, os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
# the journal corner can offer its own button
rep("  if (window.__vyUI) { const o = __vyUI(z, primary, sec, name, info);",
    "  if (window.__jrUI) { const o = __jrUI(primary, sec); if (o) { ({primary, sec} = o); name = o.name; info = o.info; $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n  if (window.__vyUI) { const o = __vyUI(z, primary, sec, name, info);")
rep("  if (window.__vyTick) __vyTick(dt, t);", "  if (window.__vyTick) __vyTick(dt, t);\n  if (window.__jrTick) __jrTick(dt, t);")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_jr.json').read() if os.path.exists(D + 'i18n_jr.json') else '{}'
Q = json.load(open('/tmp/claude-0/quotes/quotes.json'))
LOGIC = open(D + 'jr_logic.js').read().replace('__I18N__', I18N).replace('__QUOTES__', json.dumps([{'t': q['t'], 'u': q['u'], 'd': q['d']} for q in Q], ensure_ascii=False)) \
  .replace('__JCX__', '-12.5').replace('__JCZ__', '31.5').replace('__JCR__', 'Math.PI/2')
rep("\n})();\n</script>", "\n" + LOGIC + "\n})();\n</script>")
rep("</style>", open(D + 'jr.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
