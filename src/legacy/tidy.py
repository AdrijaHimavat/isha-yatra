# Tidy HUD: fewer, calmer buttons so the ashram stays visible (phones first).
# Usage: python3 tidy.py in.html out.html  (apply after tour.py)
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

rep("</style>", """/* ---- tidy HUD ---- */
#aboutBtn{border:0;cursor:pointer}
#tlStack{position:absolute;top:calc(env(safe-area-inset-top,0px) + 58px);left:calc(env(safe-area-inset-left,0px) + 12px);display:flex;flex-direction:column;align-items:flex-start;gap:6px;max-width:calc(100% - 112px);pointer-events:none}
#tlStack > *{position:static!important;pointer-events:auto;max-width:100%;white-space:normal;line-height:1.3;border-radius:14px}
#tlStack > .chip:not([hidden]){animation:tlIn .45s ease}
@keyframes tlIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.rot-off{display:none!important}
#tr2 .lbl{margin-inline-start:5px}
.secondary{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;max-width:100%;justify-content:flex-start;padding:2px 1px}
.secondary::-webkit-scrollbar{display:none}
.secondary > :first-child{margin-inline-start:auto}
.secondary > :last-child{margin-inline-end:auto}
.secondary button{flex:0 0 auto;white-space:nowrap;padding:7px 13px;font-size:13.5px}
.secondary.ovf{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 26px),transparent)}
.rtl .secondary.ovf{-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(to left,#000 calc(100% - 26px),transparent)}
.actions{gap:7px}
#hud.touring .secondary{display:none}
@media (pointer: fine){ .secondary{max-width:min(760px,calc(100vw - 24px))} }
@media (max-width: 600px){
  #tr2{gap:5px}
  #tr2 .lbl{display:none}
  #acctChip,#tourChip{width:34px;height:34px;padding:0;justify-content:center;font-size:15px}
  #aboutBtn{width:34px;height:34px;padding:0;justify-content:center;font-size:15px}
}
@media (max-width: 380px){
  .joypad{width:112px;height:112px}
  .actions{max-width:calc(100% - 132px)}
  .actions .primary{padding:12px 18px;font-size:16px}
}
</style>""")

# account chip: icon + label (the label hides on phones)
rep("chip.textContent = on ? '👤 ' + ACCT.name : '☁️ ' + tr('Save progress');",
    "chip.innerHTML = (on ? '👤' : '☁️') + '<span class=\"lbl\"></span>'; chip.lastChild.textContent = on ? ACCT.name : tr('Save progress'); chip.title = chip.lastChild.textContent;")

LOGIC = r'''
/* ---------- tidy HUD ---------- */
(() => {
  const st = document.createElement('div'); st.id = 'tlStack'; $('#hud').appendChild(st); ['#mswChip', '#dsChip', '#coinChip'].forEach(q => { const e = $(q); if (e) st.appendChild(e); });
  const pc = $('#placeChip'); setInterval(() => { const b = pc.getBoundingClientRect().bottom; if (b > 0) st.style.top = (b + 6) + 'px'; }, 250);
  const sec = $('#secondary'), ovf = () => sec.classList.toggle('ovf', sec.scrollWidth > sec.clientWidth + 2);
  new MutationObserver(ovf).observe(sec, {childList: true}); addEventListener('resize', ovf);
  // on phones the Mahashivratri countdown and the Guru Pooja chip share one place; the Guru Pooja wins when it is close or live
  let rot = 0, showDs = true;
  setInterval(() => {
    const ds = $('#dsChip'), ms = $('#mswChip'); ds.classList.remove('rot-off'); ms.classList.remove('rot-off');
    if (innerWidth > 600 || ds.hidden || ms.hidden) return;
    let urgent = ds.classList.contains('live'); try { urgent = urgent || (DS_T0 - Date.now() < 15*60000); } catch (_) {}
    if (urgent) return ms.classList.add('rot-off');
    if (++rot >= 6) { rot = 0; showDs = !showDs; }
    (showDs ? ms : ds).classList.add('rot-off');
  }, 1000);
})();
'''
rep("\n})();\n</script>", LOGIC + "\n})();\n</script>")
open(dst, 'w').write(s)
print('ok')
