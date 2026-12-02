# (exec'd by feedback.py; uses its `s` and `rep`)
import re

# ---- 3. bullock cart: a taller canopy, so a seated rider's head (and hair bun) stays inside ----
rep("  canopy.rotation.x = Math.PI/2;\n  [-1.35, .65].forEach(z => add(g, new THREE.TorusGeometry(1.12, .06, 6, 20, Math.PI), M(0xb22e2e), 0, 1.6, z));",
    "  canopy.rotation.x = Math.PI/2; canopy.scale.z = 1.40;\n  [-1.35, .65].forEach(z => { const arc = add(g, new THREE.TorusGeometry(1.12, .06, 6, 20, Math.PI), M(0xb22e2e), 0, 1.6, z); arc.scale.y = 1.40; });")

# ---- 4. chat layout + presence line + pop-up controls + calm darshan view ----
CSS = """
/* ---- feedback fixes ---- */
.chat-people{max-height:64px;overflow-y:auto;flex-shrink:0}
.chat-head,.chat-quick,.chat-form,.chat-solo{flex-shrink:0}
#chatLog{min-height:56px;flex:1 1 auto}
.chat-people .mute{border:0;background:none;color:var(--muted);cursor:pointer;font-size:12px;padding:0 2px}
.chat-people span.muted{opacity:.55}
#presLine{position:absolute;top:calc(env(safe-area-inset-top,0px) + 54px);left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;z-index:6;max-width:min(60vw,320px)}
#presLine span{font-size:12.5px;padding:3px 10px;border-radius:999px;background:rgba(20,12,6,.55);color:var(--cream);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;transition:opacity .6s}
#volPop{flex-wrap:wrap;border-radius:18px;max-width:min(320px,calc(100vw - 24px))}
#volPop .vp-more{flex:1 0 100%;display:flex;flex-direction:column;gap:7px;padding:4px 4px 2px;font-size:13.5px;color:var(--cream)}
#volPop .vp-more label{display:flex;align-items:center;gap:8px;cursor:pointer}
#volPop .vp-more select{flex:1;min-width:0;font:inherit;color:var(--cream);background:rgba(255,243,226,.1);border:1px solid var(--line);border-radius:10px;padding:5px 8px}
#volPop .vp-more select option{color:#222}
#volPop .vp-more input[type=checkbox]{width:17px;height:17px;accent-color:var(--saffron)}
body.ds-watching #hud > *:not(#dsBar):not(#dsFrame):not(#tbSub){visibility:hidden!important}
#dsBar input[type=range]{width:90px;accent-color:var(--saffron)}
#infoBox{position:fixed;inset:0;z-index:41;display:grid;place-items:center;background:rgba(20,12,6,.6);padding:16px}
#infoBox p{margin:0;line-height:1.5}
</style>"""
rep("</style>", CSS)

# ---- 5. sound: effects follow the volume (muted = silent), plus switches for effects and chat sounds ----
rep("    this.master = ctx.createGain(); this.master.gain.value = .8; this.master.connect(ctx.destination);",
    "    this.master = ctx.createGain(); this.master.gain.value = .8; this.master.connect(ctx.destination); this.fxOut = ctx.createGain(); this.fxOut.connect(this.master); this.fxApply();")
s = s.replace("connect(this.master)", "connect(this.fxOut)")
s = s.replace("this.master.connect(this.fxOut)", "this.master.connect(ctx.destination)")
s = s.replace("this.fxOut = ctx.createGain(); this.fxOut.connect(this.fxOut)", "this.fxOut = ctx.createGain(); this.fxOut.connect(this.master)")
s = s.replace("this.music.connect(this.fxOut)", "this.music.connect(this.master)")
assert "this.music.connect(this.master)" in s and "this.fxOut.connect(this.master)" in s
# music can be hushed for several reasons at once (darshan screen, the guide talking, a cushion facing Adiyogi)
rep("  apply(){\n", """  hushes: new Set(),
  get on(){ return this.musicOn && !this.hushes.size; },
  hush(r, v){ const had = this.hushes.size; if (v) this.hushes.add(r); else this.hushes.delete(r); if (!had !== !this.hushes.size) { this.fast = true; this.apply(); this.applyPlace(); } },
  fxApply(){ if (this.fxOut) this.fxOut.gain.value = (save.vol > 0 && save.sfx !== false) ? 1 : 0; },
  chatPop(){ if (!this.ctx || !(save.vol > 0) || save.chatSnd === false) return; const o = this.fxOut; this.fxOut = this.master; this.pop(); this.fxOut = o; },
  apply(){
""")
rep("if (on && this.musicOn) {", "if (on && this.on) {")
rep("this.musicOn && !this.silence ? v*v : 0", "this.on && !this.silence ? v*v : 0")
rep("if (this.trackOn && this.el) { if (this.musicOn) this.el.play()", "if (this.trackOn && this.el) { if (this.on) this.el.play()")
rep("if (!this.musicOn) o.el.pause();", "if (!this.on) o.el.pause();")
s, k = re.subn(r"function dsMusicOff\(\)\{[^\n]*\n", "function dsMusicOff(){ Sound.hush('darshan', true); }\n", s); assert k == 1
s, k = re.subn(r"function dsMusicBack\(\)\{[^\n]*\n", "function dsMusicBack(){ Sound.hush('darshan', false); }\n", s); assert k == 1
rep("""function tourQuiet(on){
  if (on) { if (TOUR.quiet !== null) return; TOUR.quiet = Sound.musicOn; Sound.musicOn = false; Sound.fast = true; Sound.apply(); }
  else { if (TOUR.quiet === null) return; Sound.musicOn = TOUR.quiet; TOUR.quiet = null; Sound.fast = true; Sound.apply(); }
}""", "function tourQuiet(on){ Sound.hush('guide', !!on); }")
rep("Sound.musicOn = v > 0; Sound.fast = true; Sound.apply(); musicLabel(); showVol(); }",
    "Sound.musicOn = v > 0; Sound.fast = true; Sound.apply(); Sound.fxApply(); musicLabel(); showVol(); const dv = document.querySelector('#dsVol'); if (dv) dv.value = Math.round(v*100); }")
rep("    this.me.a = player.a; showBubble(this.me, text); this.add({name: tr('You'), text, me: true}); Sound.pop();",
    "    this.me.a = player.a; showBubble(this.me, text); this.add({name: tr('You'), text, me: true}); Sound.chatPop();")
rep("toast('🔒 ' + this.name(id) + ': ' + text.slice(0, 60)); Sound.pop();", "toast('🔒 ' + this.name(id) + ': ' + text.slice(0, 60)); Sound.chatPop();")

# ---- 6. chat moderation ----
rep("const cleanTxt = (s, n) => String(s == null ? '' : s).replace(/[\\u0000-\\u001f\\u007f‪-‮⁦-⁩]/g, '').trim().slice(0, n);",
    open('/tmp/claude-0/ds/moderation.js').read() + "\nconst cleanTxt = (s, n) => maskTxt(String(s == null ? '' : s).replace(/[\\u0000-\\u001f\\u007f‪-‮⁦-⁩]/g, '').trim().slice(0, n));")
rep("    text = cleanTxt(text, 120); if (!text || this.state !== 'live') return false;\n    const now = performance.now() / 1000;",
    "    if (modBlock(text)) return false;\n    text = cleanTxt(text, 120); if (!text || this.state !== 'live') return false;\n    const now = performance.now() / 1000;\n    if (text === this.lastText && now - this.lastSend < 20) { toast(tr('You just said that 🙂')); return false; } this.lastText = text;")
rep("    text = cleanTxt(text, 300); const id = this.open; if (!text || !id) return false;", "    if (modBlock(text)) return false;\n    text = cleanTxt(text, 300); const id = this.open; if (!text || !id) return false;")
# mute a person: their messages and bubbles disappear for you
rep("function showBubble(holder, text){\n", "function showBubble(holder, text){\n  if (holder.name && MUTED.has(holder.name)) return;\n")
rep("  add(e){\n    this.log.push(e);", "  add(e){\n    if (e.name && !e.me && MUTED.has(e.name)) return;\n    this.log.push(e);")
rep("    const t = this.thread(id); t.push({me: false, text}); if (t.length > 80) t.shift();", "    if (r && MUTED.has(r.name)) return;\n    const t = this.thread(id); t.push({me: false, text}); if (t.length > 80) t.shift();")
rep("+ (Priv.unread.get(r.id) || 0)).join(',');", "+ (Priv.unread.get(r.id) || 0) + ':' + MUTED.has(r.name)).join(',');")
rep("  for (const r of Net.remotes.values()) { const s = document.createElement('span'); s.textContent = '🟢 ' + r.name;",
    "  for (const r of Net.remotes.values()) { const s = document.createElement('span'); const mu = MUTED.has(r.name); s.textContent = (mu ? '🔇 ' : '🟢 ') + r.name; if (mu) s.classList.add('muted');\n"
    "    { const b = document.createElement('button'); b.type = 'button'; b.className = 'mute'; b.dataset.mute = r.name; b.textContent = mu ? '🔈' : '🔇'; b.title = tr(mu ? 'Unmute' : 'Mute'); b.setAttribute('aria-label', b.title + ' ' + r.name); s.appendChild(b); }")
rep("$('#chatPeople').addEventListener('click', e => { const b = e.target.closest('[data-dm],[data-call]');",
    "$('#chatPeople').addEventListener('click', e => { const mb = e.target.closest('[data-mute]'); if (mb) { const n = mb.dataset.mute; if (MUTED.has(n)) MUTED.delete(n); else MUTED.add(n); save.muted = [...MUTED].slice(-60); persist(); renderPeople(); renderLog(); return; } const b = e.target.closest('[data-dm],[data-call]');")

# ---- 7. joined / left: a quiet line at the top, not in the chat ----
rep("    if (fresh && performance.now() - this.since > 2500) { this.add({sys: tr('{name} joined', {name})}); toast(tr('{name} joined', {name})); Sound.pop(); }",
    "    if (fresh && performance.now() - this.since > 2500) { presence('🟢 ' + tr('{name} joined', {name})); Sound.chatPop(); }")
rep("    this.remotes.delete(id); this.add({sys: tr('{name} left', {name: r.name})});", "    this.remotes.delete(id); presence(tr('{name} left', {name: r.name}));")
rep('  <div id="dsBar" class="glass" hidden><span id="dsLangWrap">🌐 <select id="dsLang" aria-label="Video language"></select></span>',
    '  <div id="presLine" aria-live="polite"></div>\n  <div id="dsBar" class="glass" hidden><span id="dsLangWrap">🌐 <select id="dsLang" aria-label="Video language"></select></span><input id="dsVol" type="range" min="0" max="100" step="5" aria-label="Volume">')

# ---- 8/11. the volume pop-up gets a chant picker and two switches ----
rep('<span id="volPct"></span></div>', '<span id="volPct"></span><div class="vp-more"><label>🎵 <select id="chantSel" aria-label="Chant"></select></label><label><input type="checkbox" id="sfxTg"> 🔔 <span data-i18n="Sound effects (bells)">Sound effects (bells)</span></label><label><input type="checkbox" id="chatTg"> 💬 <span data-i18n="Chat sounds">Chat sounds</span></label></div></div>')

# ---- 10. a small card next to the website buttons at the stalls ----
rep("primary = {label: tr(nearStall.btn) + ' ↗', href: nearStall.url}; sec = [B_('Namaskar', 'namaskar')]; }",
    "primary = {label: tr(nearStall.btn) + ' ↗', href: nearStall.url}; sec = [B_('ℹ️ What is this?', 'stallInfo'), B_('Namaskar', 'namaskar')]; }")
rep('<div id="donateBox" hidden>', """<div id="infoBox" hidden><div class="dn-card" role="dialog" aria-modal="true" aria-labelledby="infoTitle">
  <h2 id="infoTitle"></h2><p id="infoText" dir="auto"></p>
  <button class="primary" type="button" id="infoListen">🎧 <span data-i18n="Listen">Listen</span></button>
  <a class="linkbtn" id="infoLink" target="_blank" rel="noopener"></a>
  <button type="button" class="linkbtn" id="infoClose" data-i18n="Close">Close</button>
</div></div>
<div id="donateBox" hidden>""")

I18N_FILE = '/tmp/claude-0/ds/i18n_fb.json'
I18N = open(I18N_FILE).read() if os.path.exists(I18N_FILE) else '{}'
LOGIC = open('/tmp/claude-0/ds/feedback_logic.js').read().replace('__I18N__', I18N)
rep("\n})();\n</script>", "\n" + LOGIC + "\n})();\n</script>")

# the guide's big button never sits on top of an open chat or private chat
rep("$('#tourBox').hidden && askBox.hidden && Math.hypot(pp.x - gp.x, pp.z - gp.z) < 13;",
    "$('#tourBox').hidden && askBox.hidden && $('#chatBox').hidden && $('#dmBox').hidden && $('#infoBox').hidden && Math.hypot(pp.x - gp.x, pp.z - gp.z) < 13;")

# ---- Guru Pooja: always a clear button, a card that explains it, and a line on the start screen ----
rep("    chip.hidden = !started || !soon || dsWatch;\n    if (!chip.hidden) { const live = now >= DS_T0; chip.classList.toggle('live', live);\n      chip.textContent = (live ? '🔴 ' : '🙏 ') + tr(DS_EV.title) + ' · ' + (live ? tr('Live now') : tr('Starts in {t}', {t: dsFmt(DS_T0 - now)})); }",
    "    chip.hidden = !started || dsWatch || now < DS_T0 - 6*3600000;\n    if (!chip.hidden) { const live = soon && now >= DS_T0; chip.classList.toggle('live', live); chip.classList.toggle('soon', soon && !live); chip.dataset.act = soon ? 'dsJoin' : 'gpInfo';\n      chip.textContent = (live ? '🔴 ' : '🙏 ') + tr(DS_EV.title) + ' · ' + (live ? tr('Live now') : soon ? tr('Starts in {t}', {t: dsFmt(DS_T0 - now)}) : tr('every day at {time}', {time: gpTime()})); }")
rep('    <button type="button" id="acctStart" class="linkbtn">', '    <p class="start-gp">🙏 <span data-i18n="Every morning at 5:30 AM (your own time): Guru Pooja with Sadhguru on the screen in front of Adiyogi">Every morning at 5:30 AM (your own time): Guru Pooja with Sadhguru on the screen in front of Adiyogi</span></p>\n    <button type="button" id="acctStart" class="linkbtn">')
rep('<div id="infoBox" hidden>', """<div id="gpBox" hidden><div class="dn-card" role="dialog" aria-modal="true" aria-labelledby="gpTitle">
  <h2 id="gpTitle">🙏 <span data-i18n="Guru Pooja with Sadhguru">Guru Pooja with Sadhguru</span></h2>
  <p dir="auto" data-i18n="Every morning at 5:30 AM in your own time zone, the Guru Pooja chanted by Sadhguru plays on the big screen in front of Adiyogi, followed by Aum Namah Shivaya. Come and sit together with pilgrims from all over the world.">Every morning at 5:30 AM in your own time zone, the Guru Pooja chanted by Sadhguru plays on the big screen in front of Adiyogi, followed by Aum Namah Shivaya. Come and sit together with pilgrims from all over the world.</p>
  <p class="gp-next" id="gpNext"></p>
  <button class="primary" type="button" id="gpGo" data-i18n="Take me to Adiyogi">Take me to Adiyogi</button>
  <button type="button" class="linkbtn" id="gpClose" data-i18n="Close">Close</button>
</div></div>
<div id="infoBox" hidden>""")
rep("#infoBox p{margin:0;line-height:1.5}", """#infoBox p{margin:0;line-height:1.5}
#gpBox{position:fixed;inset:0;z-index:41;display:grid;place-items:center;background:rgba(20,12,6,.6);padding:16px}
#gpBox p{margin:0;line-height:1.5}
#gpBox .gp-next{font-weight:700;color:var(--saffron)}
#dsChip{background:linear-gradient(#f7ad5c,var(--saffron))!important;color:#3a1c05!important;font-weight:800;box-shadow:0 4px 14px rgba(196,101,26,.45);border:0}
#dsChip.soon{animation:gpGlow 2.4s ease-in-out infinite}
#dsChip.live{background:linear-gradient(#e0473a,#a81d1d)!important;color:#fff!important;animation:gpGlow 1.4s ease-in-out infinite}
@keyframes gpGlow{0%,100%{box-shadow:0 4px 14px rgba(196,101,26,.45)}50%{box-shadow:0 0 0 6px rgba(247,173,92,.35),0 4px 18px rgba(196,101,26,.6)}}
.start-gp{margin:2px 0 0;padding:9px 12px;border-radius:14px;background:rgba(242,146,46,.16);border:1px solid rgba(242,146,46,.45);font-size:14px;line-height:1.4}
@media (max-width: 600px){ #tlStack:has(#dsChip:not([hidden])) #mswChip{display:none!important} #tlStack #dsChip.rot-off:not([hidden]){display:inline-flex!important} }""")

# ---- chants: load each track first (like Shambho), so tracks from the file host aren't silenced by the browser ----
rep("const chantUrl = id => { const c = CHANTS.find(c => c[0] === id); return c && c[2] ? c[2] : (Sound.defaultUrl || TRACK_URL); };",
    "const chantBlob = {};\nconst chantUrl = id => { const c = CHANTS.find(c => c[0] === id); return c && c[2] ? c[2] : (Sound.defaultUrl || TRACK_URL); };\n"
    "const chantLoad = id => { const c = CHANTS.find(c => c[0] === id); if (!c || !c[2]) return Promise.resolve(Sound.defaultUrl || TRACK_URL);\n"
    "  return chantBlob[id] || (chantBlob[id] = fetch(c[2]).then(r => r.ok ? r.blob() : Promise.reject()).then(b => URL.createObjectURL(b)).catch(() => { delete chantBlob[id]; return null; })); };")
rep("  Sound.musicOn = true; Sound.playUrl(chantUrl(save.chant)); musicLabel();\n  toast('🎵 ' + CHANTS.find(c => c[0] === save.chant)[1]);",
    "  Sound.musicOn = true; const want = save.chant, nm = CHANTS.find(c => c[0] === want)[1]; toast('🎵 ' + nm + ' …');\n"
    "  chantLoad(want).then(u => { if (save.chant !== want) return; if (!u) return toast(tr('Could not load this chant. Please try again.')); Sound.playUrl(u); musicLabel(); });")
rep("if (save.chant && save.chant !== 'shambho') this.trackPromise.then(() => { if (!this.custom) this.playUrl(chantUrl(save.chant)); }); } }; }",
    "if (save.chant && save.chant !== 'shambho') this.trackPromise.then(() => chantLoad(save.chant)).then(u => { if (u && !this.custom) this.playUrl(u); }); } }; }")
