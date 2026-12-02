# v32: daily Presence Time with Sadhguru, 6:20-6:30 PM in each player's own time.
# Everyone sits with closed eyes; Brahmananda Swarupa plays.  Usage: python3 presence.py in.html out.html (after guidevol.py)
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

# a seated pose with fully closed eyes, head a little forward
rep("  sitNamaskar: {", "  presence:    {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:.04, head:.16, eyes:0},\n  sitNamaskar: {")
# every character: seated with closed eyes (the player only when seated; anyone walking keeps walking; in the water: only the eyes)
rep("function animAvatar(a, dt, t){\n  const p = POSES[a.pose] || POSES.idle,",
    "const PRES = {on: false};\n"
    "function animAvatar(a, dt, t){\n"
    "  const pres = PRES.on && !a.noPres && (a === player.a ? !!player.sitting : a.pose !== 'walk'), wet = pres && a.robed;\n"
    "  const p = (pres && !wet ? POSES.presence : POSES[a.pose]) || POSES.idle,")
rep("  a.blink -= dt; let e = c.eyes; if (a.blink < 0) { e = Math.min(e, .1); if (a.blink < -.12) a.blink = rand(2,5); }",
    "  a.blink -= dt; let e = c.eyes; if (a.blink < 0) { e = Math.min(e, .1); if (a.blink < -.12) a.blink = rand(2,5); } if (pres) e = 0;")
# the world holds still: no NPC walking, no cart, no servers/yoga/kalari routines, the guide waits
rep("  for (const n of npcs) updateNPC(n, dt);", "  if (!PRES.on) for (const n of npcs) updateNPC(n, dt);")
rep("  updateCart(dt);", "  if (!PRES.on) updateCart(dt);")
rep("  updateYoga(dt, t); updateMeal(dt);", "  if (!PRES.on) { updateYoga(dt, t); updateMeal(dt); }")
rep("updateServers(dt, t); updateKalari(dt, t);", "if (!PRES.on) { updateServers(dt, t); updateKalari(dt, t); }")
rep("  if (window.__tourTick) __tourTick(dt, t);", "  if (window.__tourTick && !PRES.on) __tourTick(dt, t); else if (PRES.on && window.__tour) animAvatar(__tour.guide, dt, t);")
# the main button invites you to sit again if you stand up
rep("  const pb = $('#primary'), pl = $('#primaryLink');\n  if (primary.href)",
    "  if (PRES.on && !player.sitting && !player.riding) { primary = B_('🙏 Sit with closed eyes', 'presSit'); }\n"
    "  const pb = $('#primary'), pl = $('#primaryLink');\n  if (primary.href)")
# banner + start screen line
rep('<div id="infoBox" hidden>', '<div id="presBar" hidden><span class="pb-t">🙏 <span data-i18n="Presence Time with Sadhguru">Presence Time with Sadhguru</span></span><b id="presLeft"></b></div><div id="infoBox" hidden>')
rep('    <button type="button" id="acctStart" class="linkbtn">',
    '    <p class="start-gp">🪔 <span data-i18n="Every evening 6:20–6:30 PM (your own time): Presence Time with Sadhguru. Everyone sits with closed eyes.">Every evening 6:20–6:30 PM (your own time): Presence Time with Sadhguru. Everyone sits with closed eyes.</span></p>\n    <button type="button" id="acctStart" class="linkbtn">')
rep("</style>", """#presBar{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 108px);z-index:30;display:flex;align-items:center;gap:8px;padding:7px 13px;border-radius:999px;
  background:linear-gradient(rgba(40,22,10,.78),rgba(24,12,6,.82));border:1px solid rgba(242,146,46,.55);color:#fff3e2;font-weight:700;font-size:13.5px;box-shadow:0 6px 22px rgba(0,0,0,.35);pointer-events:none;white-space:nowrap;max-width:calc(100vw - 112px)}
#presBar .pb-t{overflow:hidden;text-overflow:ellipsis;min-width:0}
body.presence #tbSub{visibility:hidden!important}
body.presence #tourCtl{opacity:.38}
#presBar[hidden]{display:none}
#presBar b{font-variant-numeric:tabular-nums;color:#f7ad5c;font-weight:800}
body.presence #tabs,body.presence #tr2,body.presence #tlStack,body.presence #secondary{opacity:.38;transition:opacity 1.2s}
body.presence::after{content:'';position:fixed;inset:0;pointer-events:none;z-index:5;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(20,8,0,.42) 100%);transition:opacity 1.5s}
</style>""")

LOGIC = r"""
/* ---------- v32: Presence Time with Sadhguru, daily 6:20-6:30 PM (your own time) ---------- */
(() => { const T = {fa: {
  'Presence Time with Sadhguru': 'زمان حضور سادگورو',
  'Every evening 6:20–6:30 PM (your own time): Presence Time with Sadhguru. Everyone sits with closed eyes.': 'هر عصر ساعت ۶:۲۰ تا ۶:۳۰ (به وقت خودت): زمان حضور سادگورو. همه با چشمان بسته می‌نشینند.',
  '🙏 Sit with closed eyes': '🙏 نشستن با چشمان بسته',
  '🙏 Presence Time with Sadhguru begins in 5 minutes': '🙏 زمان حضور سادگورو ۵ دقیقه‌ی دیگر شروع می‌شود',
  '🙏 Presence Time with Sadhguru. Sit, close your eyes, and just be.': '🙏 زمان حضور سادگورو. بنشین، چشمانت را ببند و فقط باش.',
  '🙏 Presence Time is complete': '🙏 زمان حضور به پایان رسید',
  '{m}:{s} left': '{m}:{s} مانده',
  'Tap anywhere to hear the chant 🔊': 'برای شنیدن مانترا هر جای صفحه را بزن 🔊'}};
  for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
{
  const P0 = 18 + 20/60, P1 = 18.5, URL_ = '/darshan/brahmananda-swarupa.m4a';
  const presHour = () => typeof window.__presH === 'number' ? window.__presH : localHour();
  const pa = new Audio(); pa.preload = 'none'; pa.loop = false; let pg = null, blobP = null, tapHint = false, warned = '', wasHushed = false;
  const fade = (to, sec) => { if (pg) pg.gain.setTargetAtTime(to, pg.context.currentTime, sec/3); };
  const volNow = () => { const v = typeof save.vol === 'number' ? save.vol : 1; return v*v; };
  function route(){ if (pg) return; try { Sound.init(); } catch (_) {} const ctx = Sound.ctx; if (!ctx) return;
    try { pg = ctx.createGain(); pg.gain.value = 0; ctx.createMediaElementSource(pa).connect(pg); pg.connect(ctx.destination); } catch (_) { pg = null; } }
  function chantStart(){
    route(); if (!blobP) blobP = fetch(URL_).then(r => r.ok ? r.blob() : null).then(b => b ? URL.createObjectURL(b) : URL_).catch(() => URL_);
    blobP.then(u => { if (!PRES.on) return; if (pa.src !== u) pa.src = u;
      const go = () => { try { pa.currentTime = Math.max(0, Math.min((presHour() - P0)*3600, 600)); } catch (_) {} pa.play().then(() => fade(volNow(), 2.5)).catch(() => { if (!tapHint) { tapHint = true; toast(tr('Tap anywhere to hear the chant 🔊')); } }); };
      if (pa.readyState >= 1) go(); else pa.addEventListener('loadedmetadata', go, {once: true}); pa.load && pa.readyState < 1 && pa.load(); });
  }
  document.addEventListener('pointerdown', () => { if (PRES.on && pa.paused && pa.src) { route(); pa.play().then(() => fade(volNow(), 1.5)).catch(() => {}); } }, true);
  function enter(fresh){
    PRES.on = true; document.body.classList.add('presence'); $('#presBar').hidden = false; Sound.hush('presence', true);
    for (const n of npcs) { if (n.a.pose === 'walk') n.a.pose = 'idle'; n.a.speed = 0; }
    if (window.__tour) { const g = __tour.guide; if (g.pose === 'walk') g.pose = 'idle';
      if (!__tour.tAud.paused) { __tour.tAud.pause(); __tour.TOUR.hold = true; } }
    if (started && !player.riding && !player.sitting && !inPool(player.a.g.position) && !dsWatch) { player.path = null; sitOn(null); }
    if (fresh) { Sound.bell(392, .16); toast(tr('🙏 Presence Time with Sadhguru. Sit, close your eyes, and just be.')); }
    chantStart(); refreshUI();
  }
  function leave(){
    PRES.on = false; document.body.classList.remove('presence'); $('#presBar').hidden = true;
    fade(0, 2); setTimeout(() => { if (!PRES.on) pa.pause(); }, 2600);
    Sound.hush('presence', false); Sound.bell(523, .14); toast(tr('🙏 Presence Time is complete')); refreshUI();
  }
  setInterval(() => {
    if (!started) return; const h = presHour(), inWin = h >= P0 && h < P1;
    const day = new Date().toDateString();
    if (!inWin && h >= P0 - 5/60 && h < P0 && warned !== day) { warned = day; toast(tr('🙏 Presence Time with Sadhguru begins in 5 minutes')); }
    if (inWin && !PRES.on) enter((h - P0) < 1.5/60); else if (!inWin && PRES.on) leave();
    if (PRES.on) { const left = Math.max(0, Math.round((P1 - h)*3600)); $('#presLeft').textContent = tr('{m}:{s} left', {m: Math.floor(left/60), s: String(left%60).padStart(2, '0')}); fade(pa.paused ? 0 : volNow(), .4); }
  }, 1000);
  ACTIONS.presSit = () => { if (inPool(player.a.g.position)) return toast(tr('You can’t sit in the water')); player.path = null; sitOn(null); };
  window.__pres = {PRES, pa, enter, leave, presHour};
}
"""
rep("\n})();\n</script>", "\n" + LOGIC + "\n})();\n</script>")
open(dst, 'w').write(s)
print('ok')
