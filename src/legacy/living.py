# v39: The Living Ashram — simulated weather, moon phase, birds, sky-gazing, generated ambience, graphics quality.
# Usage: python3 living.py in.html out.html   (apply after journal.py)
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
rep("  if (window.__jrTick) __jrTick(dt, t);", "  if (window.__jrTick) __jrTick(dt, t);\n  if (window.__lvTick) __lvTick(dt, t);")
D = '/tmp/claude-0/ds/'
I18N = open(D + 'i18n_lv.json').read() if os.path.exists(D + 'i18n_lv.json') else '{}'
rep("\n})();\n</script>", "\n" + open(D + 'lv_logic.js').read().replace('__I18N__', I18N) + "\n})();\n</script>")
rep("</style>", "#volPop .lv-row{display:flex;align-items:center;gap:8px}#volPop .lv-row input[type=range]{flex:1;accent-color:var(--saffron)}#volPop .lv-row b{font-weight:600;min-width:36px;text-align:end;font-size:12.5px}#lvRain{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity 2s;background:repeating-linear-gradient(103deg,transparent 0 14px,rgba(225,232,245,.22) 14px 15px,transparent 15px 37px),repeating-linear-gradient(98deg,transparent 0 23px,rgba(225,232,245,.16) 23px 24px,transparent 24px 51px);background-size:120px 260px,170px 340px;animation:lvRain .45s linear infinite}#lvRain.heavy{animation-duration:.3s}@keyframes lvRain{to{background-position:-30px 260px,-40px 340px}}@media (prefers-reduced-motion:reduce){#lvRain{animation:none}}\n</style>")
open(dst, 'w').write(s)
print('ok')
