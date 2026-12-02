# Yatra Guide: a volunteer guide who walks you through every place and explains it aloud (31 languages),
# "About this place" in every zone, and "Ask the guide" (answers from Isha's official websites, via the ask-guide edge function).
# Usage: python3 tour.py in.html out.html
import json, sys, os
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
I18N_FILE = '/tmp/claude-0/ds/i18n_tour.json'
I18N = open(I18N_FILE).read() if os.path.exists(I18N_FILE) else '{}'

STRINGS = ['Tour', 'Guided tour', 'Yatra Guide', 'About this place', 'Ask the guide', 'Next', 'End tour', 'Pause', 'Play', 'Send',
  'Start the tour', 'Start again', 'Continue the tour ({n}/{total})', 'Stop {n} of {total}', 'Follow me 🙏',
  'Walk with the Yatra Guide through every place of the ashram. At each stop, the guide explains it aloud.',
  'Ask anything about the ashram, its places and its practices.', 'Type your question…', 'Thinking…', 'Listen', 'Stop', 'Sources',
  'Questions left today: {n}', "You've asked many questions today. Please come back tomorrow 🙏",
  'The guide is resting for a moment. Please try again.',
  "A fan-made helper, not an official Isha voice. Answers come only from Isha's official websites and may not be perfect. For official information, visit isha.sadhguru.org.",
  'Tour complete 🙏 Thank you for walking with me.', 'The tour is paused while you watch.', 'Close', 'Walk with me 🙏', "I'll wait for you here 🙏", 'Tap 🎧 to hear about this place again', 'Take me to the next place']

rep("</style>", """#tbSub{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 160px);width:min(700px,calc(100% - 24px));margin:0;text-align:center;pointer-events:none;z-index:21;line-height:1.6}
#tbSub span{display:inline;background:rgba(12,7,3,.66);color:#fff;font-size:17px;padding:3px 9px;border-radius:8px;-webkit-box-decoration-break:clone;box-decoration-break:clone;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#tourCtl{display:flex;flex-direction:column;align-items:flex-end;gap:6px}
#tourCtl button,#tourCtl small{width:38px;height:38px;padding:0;justify-content:center;font-size:16px;border:0;cursor:pointer}
#tourCtl small{width:auto;height:auto;padding:3px 9px;font-size:12px;font-variant-numeric:tabular-nums;cursor:default}
#guideCta{position:fixed;left:0;top:0;z-index:20;display:flex;flex-direction:column;align-items:center;gap:1px;padding:11px 22px;font-size:18px;line-height:1.2;white-space:nowrap;transform:translate(-50%,-100%);animation:ctaIn .5s ease}
#guideCta small{font-size:12.5px;font-weight:600;opacity:.8}
@keyframes ctaIn{from{opacity:0;margin-top:8px}to{opacity:1;margin-top:0}}
@media (max-width: 600px){ #tbSub span{font-size:15.5px} #guideCta{font-size:16.5px;padding:10px 18px} }
#tourBox,#askBox{position:fixed;inset:0;z-index:41;display:grid;place-items:center;background:rgba(20,12,6,.74);padding:16px}
#askSug{display:flex;flex-wrap:wrap;gap:6px}
#askSug button{text-align:start;white-space:normal}
#askIn{width:100%;box-sizing:border-box;min-height:64px;resize:vertical;border-radius:14px;border:1px solid var(--line);background:rgba(255,243,226,.06);color:var(--cream);padding:10px 12px;font:inherit;font-size:16px}
#askOut{white-space:pre-wrap;line-height:1.5;font-size:16px;margin:0}
#askSrc{display:flex;flex-direction:column;gap:2px;font-size:13px}
#askSrc a{color:var(--saffron);word-break:break-all}
#askRow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#askRow small{opacity:.75}
#tourFade{position:fixed;inset:0;background:#1a120c;opacity:0;pointer-events:none;z-index:28;transition:opacity .45s}
#tourChip.on{background:rgba(242,146,46,.35)}
</style>""")

rep('<button id="acctChip" type="button" class="chip glass mini" aria-label="Account"></button></div>',
    '<button id="acctChip" type="button" class="chip glass mini" aria-label="Account"></button><button id="tourChip" type="button" class="chip glass mini" aria-label="Guided tour" title="Guided tour">🧭<span class="lbl" data-i18n="Tour">Tour</span></button><button id="aboutBtn" type="button" class="chip glass mini" aria-label="About this place" title="About this place" hidden>🎧<span class="lbl" data-i18n="About this place">About this place</span></button><div id="tourCtl" hidden><small id="tbStep" class="chip glass"></small><button type="button" id="tbPlay" class="chip glass" aria-label="Pause">⏸</button><button type="button" id="tbNext" class="chip glass" aria-label="Take me to the next place" title="Take me to the next place">⏭</button><button type="button" id="tbAsk" class="chip glass" aria-label="Ask the guide" title="Ask the guide">💬</button><button type="button" id="tbEnd" class="chip glass" aria-label="End tour" title="End tour">✕</button></div></div>\n'
    '  <p id="tbSub" dir="auto" hidden aria-live="polite"></p><button id="guideCta" type="button" class="primary" hidden><span id="guideCtaT"></span><small data-i18n="Guided tour">Guided tour</small></button>')

rep('<div id="donateBox" hidden>', '''<div id="tourFade"></div>
<div id="tourBox" hidden><div class="dn-card" role="dialog" aria-modal="true" aria-labelledby="toTitle">
  <h2 id="toTitle">🧭 <span data-i18n="Guided tour">Guided tour</span></h2>
  <p class="dn-sub" data-i18n="Walk with the Yatra Guide through every place of the ashram. At each stop, the guide explains it aloud.">Walk with the Yatra Guide through every place of the ashram. At each stop, the guide explains it aloud.</p>
  <button class="primary" type="button" id="toGo"></button>
  <button type="button" class="linkbtn" id="toAgain" data-i18n="Start again">Start again</button>
  <button type="button" class="linkbtn" id="toAsk">💬 <span data-i18n="Ask the guide">Ask the guide</span></button>
  <button type="button" class="linkbtn" id="toClose" data-i18n="Close">Close</button>
</div></div>
<div id="askBox" hidden><div class="dn-card" role="dialog" aria-modal="true" aria-labelledby="askTitle">
  <h2 id="askTitle">💬 <span data-i18n="Ask the guide">Ask the guide</span></h2>
  <p class="dn-sub" data-i18n="Ask anything about the ashram, its places and its practices.">Ask anything about the ashram, its places and its practices.</p>
  <div id="askSug"></div>
  <textarea id="askIn" maxlength="300" dir="auto" data-i18n-ph="Type your question…" placeholder="Type your question…"></textarea>
  <button class="primary" type="button" id="askGo" data-i18n="Send">Send</button>
  <p id="askOut" dir="auto" hidden></p>
  <div id="askRow" hidden><button type="button" class="linkbtn" id="askSpeak">🔊 <span data-i18n="Listen">Listen</span></button><small id="askLeft"></small></div>
  <div id="askSrc" hidden></div>
  <p class="fine" data-i18n="A fan-made helper, not an official Isha voice. Answers come only from Isha's official websites and may not be perfect. For official information, visit isha.sadhguru.org.">A fan-made helper, not an official Isha voice. Answers come only from Isha's official websites and may not be perfect. For official information, visit isha.sadhguru.org.</p>
  <button type="button" class="linkbtn" id="askClose" data-i18n="Close">Close</button>
</div></div>
<div id="donateBox" hidden>''')

# "About this place" in every zone and at the Miracle of Mind / Save Soil stalls
rep("  $('#placeName').textContent = name; $('#placeInfo').textContent = info;",
    "  if (window.__aboutSync) __aboutSync(z);\n"
    "  $('#placeName').textContent = name; $('#placeInfo').textContent = info;")
# the guide moves and the camera settles on each stop, every frame
rep("  if (typeof Net !== 'undefined') for (const r of Net.remotes.values()) if (r.a) bodies.push({p: r.a.g.position, m: 0});\n",
    "  if (typeof Net !== 'undefined') for (const r of Net.remotes.values()) if (r.a) bodies.push({p: r.a.g.position, m: 0});\n  if (window.__guideBody) bodies.push({p: __guideBody(), m: 1});\n")
rep("  animAvatar(pa, dt, t);\n", "  animAvatar(pa, dt, t);\n  if (window.__tourTick) __tourTick(dt, t);\n")
rep("  npcs.forEach(n => n.a.g.add(makeLabel(n.name, false)));", "  npcs.forEach(n => n.a.g.add(makeLabel(n.name, false))); if (window.__guideLabel) __guideLabel();")

LOGIC = r'''
/* ---------- Yatra Guide: guided tour, "About this place", "Ask the guide" ---------- */
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
const TOUR_ORDER = ['entrance', 'mom', 'nandi', 'dhyanalinga', 'bhairavi', 'suryakund', 'chandrakund', 'adiyogi', 'soil', 'yoga', 'bhiksha', 'kalari', 'gaushala', 'gurupooja', 'mahashivratri'];
const ZSTOP = {entrance: 'entrance', dhyana: 'dhyanalinga', bhairavi: 'bhairavi', nandi: 'nandi', adiyogi: 'adiyogi', bhiksha: 'bhiksha', kalari: 'kalari', farm: 'soil', yoga: 'yoga', gaushala: 'gaushala', surya: 'suryakund', chandra: 'chandrakund'};
const GUIDE_URL = SB.url + '/functions/v1/ask-guide';
const tabPose = l => { const t = TABS.find(t => t.label === l); return {x: t.x, z: t.z, yaw: t.yaw, pitch: t.pitch ?? .32, dist: t.dist ?? 9}; };
function stopPose(id){
  const m = {entrance: 'Entrance', nandi: 'Nandi', dhyanalinga: 'Dhyanalinga', bhairavi: 'Bhairavi', suryakund: 'Suryakund', chandrakund: 'Chandrakund', adiyogi: 'Adiyogi', yoga: 'Upa Yoga Hall', bhiksha: 'Bhiksha Hall', kalari: 'Kalari Ground', gaushala: 'Gaushala'}[id];
  if (m) return tabPose(m);
  if (id === 'mom' || id === 'soil') { const st = STALLS.find(x => x.id === id), f = st.front; return {x: f.x, z: f.z, yaw: Math.atan2(f.x - st.x, f.z - st.z), pitch: .22, dist: 7.5}; }
  if (id === 'gurupooja') return {x: 0, z: 54, yaw: Math.PI, pitch: .06, dist: 10};
  return {x: 0, z: 34, yaw: Math.PI, pitch: .14, dist: 12};   // mahashivratri: the open ground before Adiyogi
}
/* the guide: a woman volunteer in white with a saffron dupatta, waiting just ahead of where you arrive */
const guide = makeAvatar({gender: 'f', style: 1, skin: SKINS[1], body: 0xf4efe6, sash: 0xf2922e, pant: 0xefe9dc});
const GHOME = {x: 2.2, z: 22.2, ry: 0};
place(guide, GHOME); guide.ry = guide.g.rotation.y = 0;
let guideLab = null, guidePath = null, guideFace = null;
window.__guideLabel = () => { if (guideLab) { guide.g.remove(guideLab); guideLab.material.map.dispose(); } guideLab = makeLabel('🧭 ' + tr('Yatra Guide'), false); guide.g.add(guideLab); };
const sideOf = (p, d) => ({x: p.x + Math.cos(p.yaw)*d*.7 - Math.sin(p.yaw)*1.5, z: p.z - Math.sin(p.yaw)*d*.7 - Math.cos(p.yaw)*1.5});

const TOUR = {comp: false, lead: false, mode: null, stage: null, id: null, pose: null, camT: 0, sents: [], cuts: [], quiet: null,
  heard: new Set(), place: null, cand: null, candT: 0, queue: [], hold: false, unlocked: false, repathT: 0, idleT: 0, resumed: false};
Object.defineProperty(TOUR, 'on', {get(){ return TOUR.comp || TOUR.stage !== null; }});
const tAud = new Audio(); tAud.preload = 'auto';
const TT = {};
function tourText(l){
  if (!TT[l]) TT[l] = fetch('/tour/' + l + '/text.json').then(r => r.ok ? r.json() : Promise.reject(r.status)).catch(() => { delete TT[l]; return l === 'en' ? null : tourText('en'); });
  return TT[l];
}
function tourQuiet(on){
  if (on) { if (TOUR.quiet !== null) return; TOUR.quiet = Sound.musicOn; Sound.musicOn = false; Sound.fast = true; Sound.apply(); }
  else { if (TOUR.quiet === null) return; Sound.musicOn = TOUR.quiet; TOUR.quiet = null; Sound.fast = true; Sound.apply(); }
}
function splitSents(text){
  const out = (text.replace(/\s+/g, ' ').match(/[^.!?।॥。！？؟]+[.!?।॥。！？؟]*["'”’»)]*\s*/g) || [text]).map(x => x.trim()).filter(Boolean);
  const merged = []; for (const x of out) { if (merged.length && (x.length < 18 || merged[merged.length - 1].length < 18)) merged[merged.length - 1] += ' ' + x; else merged.push(x); }
  const MAX = /^(zh|ja|ko|th)$/.test(lang) ? 44 : 92, lines = [];   // long sentences become two subtitle lines, cut at a comma or a space near the middle
  const cut = x => { if (x.length <= MAX) return lines.push(x); const mid = x.length/2; let best = -1;
    for (let i = 0; i < x.length; i++) if (/[,،、，;:—]/.test(x[i]) && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i + 1;
    if (best < 0 || Math.abs(best - mid) > x.length*.3) { best = x.lastIndexOf(' ', mid + 10); if (best < x.length*.25) best = x.indexOf(' ', mid); }
    if (best <= 0) return lines.push(x); cut(x.slice(0, best).trim()); cut(x.slice(best).trim()); };
  merged.forEach(cut); return lines;
}
const bar = $('#tbSub'), sub = bar, ctl = $('#tourCtl');
const say = t => { sub.innerHTML = ''; if (!t) { bar.hidden = true; return; } bar.hidden = false; const sp = document.createElement('span'); sp.textContent = t; sub.appendChild(sp); };
const stepTxt = () => { const s = $('#tbStep'); s.textContent = TOUR.heard.size + '/' + TOUR_ORDER.length; s.hidden = !TOUR.comp; };
function ctlShow(on){ ctl.hidden = !on; $('#tourChip').hidden = on; $('#tbNext').hidden = !TOUR.comp; const e = tr(TOUR.comp ? 'End tour' : 'Close'); $('#tbEnd').setAttribute('aria-label', e); $('#tbEnd').title = e; stepTxt(); playBtn(); }
function playBtn(){ const b = $('#tbPlay'), on = !tAud.paused; b.textContent = on ? '⏸' : '▶'; b.setAttribute('aria-label', tr(on ? 'Pause' : 'Play')); b.hidden = TOUR.stage !== 'talk'; }
tAud.addEventListener('play', playBtn); tAud.addEventListener('pause', playBtn);
tAud.addEventListener('timeupdate', () => {
  if (TOUR.stage !== 'talk' || !tAud.duration || TOUR.hold) return;
  const f = tAud.currentTime / tAud.duration; let k = TOUR.cuts.findIndex(c => f < c); if (k < 0) k = TOUR.sents.length - 1;
  if (sub.dataset.k !== String(k)) { sub.dataset.k = k; say(TOUR.sents[k] || ''); }
});
function talkEnd(){
  TOUR.stage = null; TOUR.hold = false; tAud.pause(); tourQuiet(false); say(''); $('#hud').classList.remove('touring');
  if (!TOUR.comp) { TOUR.mode = null; ctlShow(false); } else playBtn();
  refreshUI();
}
tAud.addEventListener('ended', () => {
  if (TOUR.stage !== 'talk') return;
  const id = TOUR.id;
  if (TOUR.comp) {
    if (id === 'adiyogi' && placeHere() === 'adiyogi') TOUR.queue = ['gurupooja', 'mahashivratri'].filter(x => !TOUR.heard.has(x));
    const nx = TOUR.queue.shift(); talkEnd();
    if (nx) setTimeout(() => { if (TOUR.comp && TOUR.stage === null && !TOUR.lead) narrate(nx); }, 1400);
    return;
  }
  talkEnd();
});
async function narrate(id){
  const myLang = lang; TOUR.stage = 'talk'; TOUR.id = id; TOUR.hold = false; TOUR.heard.add(id); stepTxt();
  let data = await tourText(myLang), useLang = myLang;
  if (!data || !data.stops[id]) { data = await tourText('en'); useLang = 'en'; }
  if (TOUR.id !== id || TOUR.stage !== 'talk' || !data) return;
  const st = data.stops[id];
  TOUR.sents = splitSents(st.text); const tot = TOUR.sents.reduce((a, x) => a + x.length, 0); let acc = 0;
  TOUR.cuts = TOUR.sents.map(x => (acc += x.length) / tot);
  sub.dataset.k = '0'; say(TOUR.sents[0]); $('#hud').classList.add('touring'); ctlShow(true); toast('📍 ' + st.title);
  tourQuiet(true);
  const url = '/tour/' + useLang + '/' + id + '.m4a';
  tAud.onerror = () => { if (useLang !== 'en' && tAud.src.includes('/tour/' + useLang + '/')) { tAud.src = '/tour/en/' + id + '.m4a'; tAud.play().catch(() => {}); } };
  if (!tAud.src.endsWith(url)) tAud.src = url;
  try { tAud.currentTime = 0; } catch (_) {}
  tAud.volume = 1; tAud.muted = false; tAud.play().catch(() => playBtn()); playBtn();
  timedPose(guide, 'namaskar', 1.6); refreshUI();
}
// switch to another place: the current voice fades out, then the new place begins
function talk(id){
  if (TOUR.stage === 'talk' && TOUR.id !== id && !tAud.paused) {
    TOUR.stage = 'switch'; TOUR.id = id; let v = 1;
    const iv = setInterval(() => { v -= .12; try { tAud.volume = Math.max(0, v); } catch (_) {} if (v <= 0) { clearInterval(iv); tAud.pause(); if (TOUR.id === id && TOUR.stage === 'switch') narrate(id); } }, 45);
    return;
  }
  narrate(id);
}
function unlockAudio(){
  TOUR.unlocked = true; if (TOUR.stage === 'talk') return;
  try { tAud.muted = true; tAud.src = '/tour/' + lang + '/entrance.m4a'; tAud.play().then(() => { if (TOUR.stage !== 'talk') tAud.pause(); tAud.muted = false; }).catch(() => { tAud.muted = false; }); } catch (_) {}
}
function guideTo(p, walk){
  const g = sideOf(p, 1.7);
  guideFace = p.yaw;
  if (walk) guidePath = exitRoute(guide.g.position, g);
  else { guidePath = null; guide.g.position.set(g.x, heightAt(g.x, g.z), g.z); guide.ry = guide.g.rotation.y = p.yaw; }
}
function faceStop(p){ player.a.ry = player.a.g.rotation.y = p.yaw + Math.PI; TOUR.camT = 2.4; }
function fade(mid){ const f = $('#tourFade'); f.style.opacity = 1; setTimeout(() => { mid(); f.style.opacity = 0; }, 480); }
/* which place are you at? (the Dhyanalinga is explained at its gate: inside, silence is kept) */
function placeHere(){
  if (player.riding) return null;
  if (nearStall && (nearStall.id === 'mom' || nearStall.id === 'soil')) return nearStall.id;
  const pp = player.a.g.position, z = zone || 'entrance';
  if (z === 'dhyana') return null;
  if (z === 'nandi') return 'nandi';
  if (Math.hypot(pp.x - GATE_OUT.x, pp.z - GATE_OUT.z) < 6.5) return 'dhyanalinga';
  if (z === 'entrance') return Math.hypot(pp.x, pp.z - 24) < 14 ? 'entrance' : null;
  return ZSTOP[z] && ZSTOP[z] !== 'dhyanalinga' ? ZSTOP[z] : null;
}
/* ---- walk with me: she follows you and talks about each place you reach ---- */
function compStart(silent){
  if (!silent) unlockAudio(); __guideLabel();
  TOUR.comp = true; TOUR.mode = 'walk'; save.guideOn = true; persist(); cta.hidden = true;
  TOUR.place = null; TOUR.cand = null; TOUR.candT = 0; ctlShow(true); timedPose(guide, 'namaskar', 1.6); refreshUI();
  if (!silent) { const h = placeHere(); if (h && !TOUR.heard.has(h)) { TOUR.place = h; narrate(h); } }
}
function compEnd(){
  const leading = TOUR.lead; TOUR.comp = false; TOUR.lead = false; TOUR.mode = null; save.guideOn = false; persist();
  if (leading) player.path = null; guidePath = null; talkEnd(); ctlShow(false); timedPose(guide, 'namaskar', 1.8);
}
function arrive(){
  if (!TOUR.lead) return; TOUR.lead = false;
  const p = TOUR.pose; faceStop(p);
  const gs = sideOf(p, 1.7), gd = Math.hypot(guide.g.position.x - gs.x, guide.g.position.z - gs.z);
  if (gd > 6) guideTo(p, false); else if (gd > .5 && !guidePath) guideTo(p, true);
  TOUR.place = TOUR.id; narrate(TOUR.id);
}
// ⏭ take me to the next place I haven't heard
function leadNext(){
  if (!TOUR.comp) return compStart();
  const id = TOUR_ORDER.find(x => !TOUR.heard.has(x) && x !== TOUR.id && x !== TOUR.place) || TOUR_ORDER.find(x => x !== TOUR.place) || 'entrance';
  if (TOUR.stage) talkEnd();
  const p = stopPose(id); TOUR.lead = true; TOUR.id = id; TOUR.pose = p; TOUR.queue = [];
  TOUR.leadT = performance.now();
  if (player.riding) ACTIONS.getOff();
  standUp(); say(tr('Follow me 🙏')); $('#hud').classList.add('touring');
  const pp = player.a.g.position, far = Math.hypot(pp.x - p.x, pp.z - p.z);
  if (far < 2.5) { player.path = null; arrive(); return; }
  if (far > 40) { fade(() => { player.path = null; pp.set(p.x, heightAt(p.x, p.z), p.z); guideTo(p, false); cam.yaw = p.yaw; cam.pitch = p.pitch; cam.dist = p.dist; arrive(); }); return; }
  guideTo(p, true);
  goTo(routeFor({x: p.x, z: p.z}), arrive);
}
function aboutPlace(id){
  if (TOUR.lead) return;
  if (TOUR.comp) { TOUR.place = id; TOUR.queue = []; talk(id); return; }
  unlockAudio(); __guideLabel();
  TOUR.mode = 'one'; TOUR.pose = null;
  const pp = player.a.g.position, g = {x: pp.x, z: pp.z, yaw: cam.yaw};
  if (Math.hypot(guide.g.position.x - pp.x, guide.g.position.z - pp.z) > 5) { guideTo(g, false); guide.ry = guide.g.rotation.y = faceTo(guide.g.position, pp); }
  guideFace = null; narrate(id);
}
const stopForHere = () => placeHere();
window.__aboutSync = () => { const b = $('#aboutBtn'); if (b) b.hidden = !!(TOUR.lead || player.riding || !placeHere()); };
$('#aboutBtn').addEventListener('click', () => { Sound.init(); ACTIONS.aboutPlace(); });
ACTIONS.aboutPlace = () => { const id = placeHere(); if (id) aboutPlace(id); };
// after a reload she is still with you; her voice waits for your first tap
addEventListener('pointerdown', () => { if (TOUR.comp && !TOUR.unlocked) unlockAudio(); }, true);

function follow(dt){
  const pa = player.a, pp = pa.g.position, gp = guide.g.position;
  if (player.riding) { guidePath = null; TOUR.lx = undefined; return; }
  let tx, tz;
  if (zone === 'dhyana' || inDome(pp)) { tx = GATE_OUT.x + 1.8; tz = GATE_OUT.z + 1.2; }
  else {
    const ry = pa.ry; tx = pp.x - Math.sin(ry)*1.9 + Math.cos(ry)*1.1; tz = pp.z - Math.cos(ry)*1.9 - Math.sin(ry)*1.1;
    const k = poolAt({x: tx, z: tz}) || poolAt(pp); if (k) { tx = k.stairTop.x + 1.6; tz = k.stairTop.z + 1.2; }
    else if (blocked(tx, tz)) { tx = pp.x - Math.sin(ry)*1.3; tz = pp.z - Math.cos(ry)*1.3; }
  }
  const dp = Math.hypot(gp.x - pp.x, gp.z - pp.z), dg = Math.hypot(gp.x - tx, gp.z - tz), jumped = TOUR.lx !== undefined && Math.hypot(pp.x - TOUR.lx, pp.z - TOUR.lz) > 6;
  TOUR.lx = pp.x; TOUR.lz = pp.z; guideFace = null;
  if (dp > 30 || (jumped && dp > 8)) { gp.set(tx, heightAt(tx, tz), tz); guidePath = null; guide.ry = guide.g.rotation.y = faceTo(gp, pp); return; }
  TOUR.repathT -= dt;
  if (dg > 2.2 || (guidePath && guidePath.length && dg > .6)) { if (TOUR.repathT <= 0 || !guidePath || !guidePath.length) { TOUR.repathT = .6; guidePath = exitRoute(gp, {x: tx, z: tz}); } }
  else { guidePath = null; if (!guide.timed) guide.ry = faceTo(gp, pp);
    if ((TOUR.idleT -= dt) <= 0) { TOUR.idleT = rand(20, 40); if (!guide.timed && TOUR.stage !== 'talk') timedPose(guide, 'namaskar', 1.4); } }
}
function autoPlace(dt){
  const watching = !!(window.__ds && dsWatch);
  if (zone === 'dhyana' || watching) {   // silence inside the dome, and while you watch the screen
    if (TOUR.stage === 'talk' && !tAud.paused) { tAud.pause(); TOUR.hold = true; say(watching ? '' : tr("I'll wait for you here 🙏")); }
    return;
  }
  if (TOUR.hold) { TOUR.hold = false; if (TOUR.stage === 'talk') { tourQuiet(true); tAud.play().catch(() => {}); } else say(''); }
  if (!TOUR.unlocked) return;
  const h = placeHere();
  if (h !== TOUR.cand) { TOUR.cand = h; TOUR.candT = 0; return; }
  if (!h || h === TOUR.place) return;
  if ((TOUR.candT += dt) < 1.2) return;
  TOUR.place = h; TOUR.queue = [];
  if (TOUR.heard.has(h)) { if (TOUR.stage !== 'talk') toast(tr('Tap 🎧 to hear about this place again')); return; }
  talk(h);
}

const actionsEl = document.querySelector('.actions'); let barT = 0;
const cta = $('#guideCta'), ctaV = new THREE.Vector3(); let ctaLast = '';
cta.addEventListener('click', () => { Sound.init(); cta.hidden = true; compStart(); });
function ctaTick(){
  const pp = player.a.g.position, gp = guide.g.position, near = started && !TOUR.comp && !TOUR.stage && !player.riding && $('#tourBox').hidden && askBox.hidden && Math.hypot(pp.x - gp.x, pp.z - gp.z) < 13;
  let show = false;
  if (near) { ctaV.set(gp.x, gp.y + 3.05, gp.z).project(camera); show = ctaV.z < 1 && Math.abs(ctaV.x) < .95 && ctaV.y < .95 && ctaV.y > -.6; }
  if (!show) { if (!cta.hidden) cta.hidden = true; return; }
  const txt = tr('Walk with me 🙏');
  if (txt !== ctaLast) { ctaLast = txt; $('#guideCtaT').textContent = txt; }
  const w = cta.offsetWidth || 220, x = Math.max(12 + w/2, Math.min(innerWidth - 12 - w/2, (ctaV.x + 1)/2*innerWidth)), y = Math.max(150, (1 - ctaV.y)/2*innerHeight);
  cta.style.left = x + 'px'; cta.style.top = y + 'px'; if (cta.hidden) cta.hidden = false;
}
window.__guideBody = () => guide.g.position;
window.__tourTick = (dt, t) => {
  // keep the subtitles just above the buttons and the joystick, whatever the screen
  if (!bar.hidden && (barT -= dt) <= 0) { barT = .4; const r = actionsEl && actionsEl.getBoundingClientRect(), jp = document.querySelector('#joyPad'), j = jp && jp.offsetParent ? jp.getBoundingClientRect() : null;
    if (r && r.height) bar.style.bottom = Math.max(12, innerHeight - Math.min(r.top, j && j.height ? j.top : 1e9) + 10) + 'px'; }
  if (save.guideOn && !TOUR.comp && !TOUR.resumed && started) { TOUR.resumed = true; compStart(true); }
  if (TOUR.comp && !TOUR.lead) follow(dt);
  if (guidePath && guidePath.length) {
    const gp = guide.g.position, wp = guidePath[0], dx = wp.x - gp.x, dz = wp.z - gp.z, d = Math.hypot(dx, dz), last = guidePath.length === 1;
    if (d < (last ? .3 : .5)) { guidePath.shift(); if (!guidePath.length) { guide.pose = 'idle'; if (guideFace !== null) guide.ry = guideFace; } }
    else { const pp = player.a.g.position, far = Math.hypot(gp.x - pp.x, gp.z - pp.z), vmax = TOUR.comp && !TOUR.lead ? (far > 10 ? 7.5 : far > 5 ? 5.4 : 4.6) : 4.3, sp = Math.min(vmax, d/dt);
      gp.x += dx/d*sp*dt; gp.z += dz/d*sp*dt; if (!last || d > 1.2) resolve(gp, .4); guide.ry = Math.atan2(dx, dz); guide.pose = 'walk'; guide.speed = sp; }
  } else if (guide.pose === 'walk') guide.pose = 'idle';
  if (!TOUR.comp && TOUR.mode === 'one' && !guidePath && !guide.timed) guide.ry = faceTo(guide.g.position, player.a.g.position);
  { const gp = guide.g.position, pp = player.a.g.position, dx = gp.x - pp.x, dz = gp.z - pp.z, d = Math.hypot(dx, dz);
    if (d < 1 && !player.riding) { const nx = d > 1e-3 ? dx/d : Math.cos(player.a.ry), nz = d > 1e-3 ? dz/d : -Math.sin(player.a.ry); gp.x = pp.x + nx; gp.z = pp.z + nz; resolve(gp, .4); } }
  animAvatar(guide, dt, t); ctaTick();
  if (TOUR.comp && !TOUR.lead) autoPlace(dt);
  if (TOUR.lead && !player.path) { const p = TOUR.pose, pp = player.a.g.position, d = Math.hypot(pp.x - p.x, pp.z - p.z); if (d < 6) arrive(); else if (d > 45 && performance.now() - TOUR.leadT > 2500) { TOUR.lead = false; say(''); $('#hud').classList.remove('touring'); } }
  if (TOUR.mode === 'one' && TOUR.stage === 'talk') { const pp = player.a.g.position; if (Math.hypot(pp.x - guide.g.position.x, pp.z - guide.g.position.z) > 30) talkEnd(); }
  if (TOUR.camT > 0 && TOUR.pose && !ptrs.size) {
    TOUR.camT -= dt; const p = TOUR.pose, k = 1 - Math.exp(-dt*2.2);
    let dy = p.yaw - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy*k; cam.pitch += (p.pitch - cam.pitch)*k; cam.dist += (p.dist - cam.dist)*k;
  }
};

/* ---------- tour card (🧭) ---------- */
function openTour(){
  if (TOUR.comp) return;
  $('#toGo').textContent = tr('Walk with me 🙏'); $('#toAgain').hidden = true; $('#tourBox').hidden = false;
}
$('#tourChip').addEventListener('click', () => { Sound.init(); openTour(); });
$('#toGo').addEventListener('click', () => { $('#tourBox').hidden = true; compStart(); });
$('#toAgain').addEventListener('click', () => { $('#tourBox').hidden = true; TOUR.heard.clear(); compStart(); });
$('#toClose').addEventListener('click', () => { $('#tourBox').hidden = true; });
$('#toAsk').addEventListener('click', () => { $('#tourBox').hidden = true; openAsk(); });
$('#tbPlay').addEventListener('click', () => { TOUR.unlocked = true; if (tAud.paused) { TOUR.hold = false; tourQuiet(true); tAud.play().catch(() => {}); } else tAud.pause(); });
$('#tbNext').addEventListener('click', () => leadNext());
$('#tbEnd').addEventListener('click', () => { if (TOUR.comp) compEnd(); else talkEnd(); });
$('#tbAsk').addEventListener('click', () => openAsk());

/* ---------- Ask the guide ---------- */
const ASK = {busy: false, answer: '', speaking: false};
const askBox = $('#askBox');
async function openAsk(){
  ASK.resume = !tAud.paused; tAud.pause();
  const id = TOUR.id || stopForHere(zone || 'entrance') || 'entrance', d = await tourText(lang);
  const qs = d && d.stops[id] ? d.stops[id].ask : [];
  $('#askSug').innerHTML = ''; qs.forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.dir = 'auto'; b.addEventListener('click', () => { $('#askIn').value = q; askSend(); }); $('#askSug').appendChild(b); });
  $('#askIn').placeholder = tr('Type your question…'); askBox.hidden = false; setTimeout(() => $('#askIn').focus({preventScroll: true}), 50);
}
function closeAsk(){ askBox.hidden = true; speechStop(); if (ASK.resume && TOUR.stage === 'talk') { tourQuiet(true); tAud.play().catch(() => {}); } }
const voiceFor = () => { try { return speechSynthesis.getVoices().find(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang)); } catch (_) { return null; } };
function speechStop(){ try { if (ASK.speaking) speechSynthesis.cancel(); } catch (_) {} ASK.speaking = false; $('#askSpeak').innerHTML = '🔊 ' + tr('Listen'); if (TOUR.stage !== 'talk') tourQuiet(false); }
$('#askSpeak').addEventListener('click', () => {
  if (ASK.speaking) return speechStop();
  try { const u = new SpeechSynthesisUtterance(ASK.answer), v = voiceFor(); u.lang = v ? v.lang : lang; if (v) u.voice = v; u.rate = .95;
    u.onend = u.onerror = () => speechStop(); tourQuiet(true); speechSynthesis.cancel(); speechSynthesis.speak(u); ASK.speaking = true; $('#askSpeak').innerHTML = '⏹ ' + tr('Stop'); } catch (_) {}
});
async function askSend(){
  const q = $('#askIn').value.trim(); if (q.length < 2 || ASK.busy) return;
  ASK.busy = true; speechStop(); const out = $('#askOut'); out.hidden = false; out.textContent = tr('Thinking…'); $('#askRow').hidden = true; $('#askSrc').hidden = true; $('#askGo').disabled = true;
  let r = null, st = 0;
  try { const res = await fetch(GUIDE_URL, {method: 'POST', headers: {'Content-Type': 'application/json', apikey: SB.key}, body: JSON.stringify({question: q, lang, place: TOUR.id || stopForHere(zone || 'entrance') || '', device: devId})}); st = res.status; r = await res.json(); } catch (_) {}
  ASK.busy = false; $('#askGo').disabled = false;
  if (!r || !r.answer) { out.textContent = st === 429 ? tr("You've asked many questions today. Please come back tomorrow 🙏") : tr('The guide is resting for a moment. Please try again.'); return; }
  ASK.answer = r.answer; out.textContent = r.answer;
  $('#askSpeak').hidden = !('speechSynthesis' in window) || !voiceFor(); $('#askLeft').textContent = typeof r.left === 'number' ? tr('Questions left today: {n}', {n: r.left}) : ''; $('#askRow').hidden = false;
  const src = $('#askSrc'); src.innerHTML = ''; (r.sources || []).forEach(u => { if (!/^https:\/\/[a-z0-9.-]*(sadhguru\.org|consciousplanet\.org|isha-yatra\.vercel\.app)\//i.test(u)) return;
    const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '↗ ' + u.replace(/^https:\/\//, '').replace(/\/$/, ''); src.appendChild(a); });
  src.hidden = !src.children.length; if (!src.hidden) src.insertAdjacentHTML('afterbegin', `<small>${tr('Sources')}</small>`);
}
$('#askGo').addEventListener('click', askSend);
$('#askIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askSend(); } });
$('#askClose').addEventListener('click', closeAsk);
askBox.addEventListener('click', e => { if (e.target === askBox) closeAsk(); });
$('#tourBox').addEventListener('click', e => { if (e.target.id === 'tourBox') $('#tourBox').hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!askBox.hidden) closeAsk(); else if (!$('#tourBox').hidden) $('#tourBox').hidden = true; } });
window.__tour = {player, TOUR, compStart, compEnd, leadNext, aboutPlace, openAsk, guide, stopPose, tAud, placeHere};
'''
LOGIC = LOGIC.replace('__I18N__', I18N)
rep("\n})();\n</script>", LOGIC + "\n})();\n</script>")
open(dst, 'w').write(s)
print('ok', len(s))
if len(sys.argv) > 3 and sys.argv[3] == '--strings': print(json.dumps(STRINGS, ensure_ascii=False))
