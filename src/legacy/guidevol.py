# v31: a volume slider for the tour guide's voice (in the 🎵 pop-up and beside the guide controls)
# Usage: python3 guidevol.py in.html out.html   (apply after release2.py)
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

# controls
rep('<label><input type="checkbox" id="chatTg"> 💬 <span data-i18n="Chat sounds">Chat sounds</span></label></div></div>',
    '<label><input type="checkbox" id="chatTg"> 💬 <span data-i18n="Chat sounds">Chat sounds</span></label>'
    '<label class="gv-row">🧭 <span data-i18n="Guide voice">Guide voice</span><input type="range" id="guideVol" min="0" max="100" step="5" aria-label="Guide voice"><b id="guideVolPct"></b></label></div></div>')
rep('<button type="button" id="tbEnd" class="chip glass" aria-label="End tour" title="End tour">✕</button>',
    '<div class="tbv"><div id="tbVolPop" class="chip glass" hidden><input type="range" id="tbVolR" min="0" max="100" step="5" aria-label="Guide voice"></div>'
    '<button type="button" id="tbVol" class="chip glass" aria-label="Guide voice" title="Guide voice">🔊</button></div>'
    '<button type="button" id="tbEnd" class="chip glass" aria-label="End tour" title="End tour">✕</button>')
rep("</style>", """#volPop .gv-row{flex-wrap:nowrap}
#volPop .gv-row input{flex:1;min-width:0;accent-color:var(--saffron)}
#volPop .gv-row b{min-width:38px;text-align:end;font-weight:600;font-variant-numeric:tabular-nums}
#tourCtl .tbv{display:flex;align-items:center;gap:6px}
#tbVolPop{height:38px;padding:0 12px;display:flex;align-items:center}
#tbVolPop[hidden]{display:none}
#tbVolPop input{width:120px;accent-color:var(--saffron);cursor:pointer}
</style>""")

# the guide's audio goes through its own gain node (works on iPhone too, where audio.volume is ignored)
rep("  tAud.volume = 1; tAud.muted = false; tAud.play().catch(() => playBtn()); playBtn();",
    "  guideRoute(); guideApply(); tAud.muted = false; tAud.play().catch(() => playBtn()); playBtn();")
rep("    TOUR.stage = 'switch'; TOUR.id = id; let v = 1;\n    const iv = setInterval(() => { v -= .12; try { tAud.volume = Math.max(0, v); } catch (_) {}",
    "    TOUR.stage = 'switch'; TOUR.id = id; let v = 1;\n    const iv = setInterval(() => { v -= .12; guideApply(Math.max(0, v));")
rep("u.rate = .95;", "u.rate = .95; u.volume = gVol();")
rep("const tAud = new Audio(); tAud.preload = 'auto';", """const tAud = new Audio(); tAud.preload = 'auto';
const gVol = () => typeof save.guideVol === 'number' ? Math.max(0, Math.min(1, save.guideVol)) : 1;
function guideRoute(){
  if (tAud._g !== undefined) return; try { Sound.init(); } catch (_) {}
  const ctx = Sound.ctx; if (!ctx) return;
  try { const g = ctx.createGain(); ctx.createMediaElementSource(tAud).connect(g); g.connect(ctx.destination); tAud._g = g; } catch (_) { tAud._g = null; }
}
function guideApply(k = 1){ const v = gVol()*k;
  if (tAud._g) { tAud.volume = 1; tAud._g.gain.setTargetAtTime(v, tAud._g.context.currentTime, .015); } else { try { tAud.volume = v; } catch (_) {} } }""")

LOGIC = r"""
/* ---------- v31: the guide's voice volume ---------- */
(() => { const T = {fa: {'Guide voice': 'صدای راهنما', 'Subtitles only — the guide is muted 🔇': 'فقط زیرنویس — صدای راهنما بسته است 🔇'}};
  for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
{
  const gv = $('#guideVol'), gvp = $('#guideVolPct'), tb = $('#tbVol'), tbp = $('#tbVolPop'), tbr = $('#tbVolR');
  const show = () => { const p = Math.round(gVol()*100); gv.value = p; tbr.value = p; gvp.textContent = p + '%'; tb.textContent = p > 0 ? '🔊' : '🔇'; };
  const setG = p => { const was = gVol(); save.guideVol = Math.max(0, Math.min(100, p))/100; persist(); show(); if (tAud._g !== undefined || !tAud.paused) guideApply();
    if (save.guideVol === 0 && was > 0) toast(tr('Subtitles only — the guide is muted 🔇')); };
  gv.addEventListener('input', () => setG(+gv.value)); tbr.addEventListener('input', () => setG(+tbr.value));
  [gv, tbr].forEach(x => x.addEventListener('pointerdown', e => e.stopPropagation()));
  tb.addEventListener('click', e => { e.stopPropagation(); tbp.hidden = !tbp.hidden; show(); });
  document.addEventListener('pointerdown', e => { if (!tbp.hidden && !e.target.closest('#tourCtl .tbv')) tbp.hidden = true; });
  show(); applyLang && applyLang();
  window.__gv = {gVol, guideApply, setG};
}
"""
rep("\n})();\n</script>", "\n" + LOGIC + "\n})();\n</script>")
open(dst, 'w').write(s)
print('ok')
