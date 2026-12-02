# v42: My Inner Sanctuary — a private, customisable space (7 styles, free decorations, journal stand, wisdom shelf, silent sitting).
# Usage: python3 sanctuary.py in.html out.html   (apply after living.py)
import os, re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("  if (window.__vyResolve && p.x > 1000) return __vyResolve(p);\n", "  if (window.__vyResolve && p.x > 1000) return __vyResolve(p);\n  if (window.__saResolve && p.x < -1000) return __saResolve(p);\n")
rep("  if (x > 1000 && window.__vyH) return __vyH(x, z);\n", "  if (x > 1000 && window.__vyH) return __vyH(x, z);\n  if (x < -1000 && window.__saH) return __saH(x, z);\n")
rep("  if (p.x > 1000) return 'velliangiri';\n", "  if (p.x > 1000) return 'velliangiri';\n  if (p.x < -1000) return 'sanctuary';\n")
rep("const ZONES = {\n", "const ZONES = {\n  sanctuary: {name:'My Sanctuary', info:'A private space that is only yours'},\n")
rep("  if (window.__jrUI) { const o = __jrUI(primary, sec);", "  if (window.__saUI) { const o = __saUI(primary, sec); if (o) { ({primary, sec} = o); name = o.name || name; info = o.info || info; $('#placeName').textContent = name; $('#placeInfo').textContent = info; } }\n  if (window.__jrUI) { const o = __jrUI(primary, sec);")
rep("  if (window.__lvTick) __lvTick(dt, t);", "  if (window.__lvTick) __lvTick(dt, t);\n  if (window.__saTick) __saTick(dt, t);")
# privacy: while you are inside, others receive you as "away" at the gate; newer clients hide such players
m = re.search(r"    const pres = \{v: 1, n: save\.name[^\n]*\n", s); assert m
s = s[:m.end()] + "    if (window.__saAway) __saAway(pres);\n" + s[m.end():]
rep("r.tx = num(pr.x, -140, 140);", "r.q = !!pr.q; r.tx = num(pr.x, -140, 140);")
rep("      a.ry = r.tr;\n", "      a.ry = r.tr; a.g.visible = !r.q;\n")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_sa.json').read() if os.path.exists(D + 'i18n_sa.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'sa_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", open(D + 'sa.css').read() + "</style>")
open(dst, 'w').write(s)
print('ok')
