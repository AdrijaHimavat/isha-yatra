# Darshan with Sadhguru: a screen in front of Adiyogi that plays YouTube at the ashram's time.
# Usage: python3 darshan.py game-v11.html game-v12.html
import json, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
I18N = open('/tmp/claude-0/ds/i18n.json').read()
VIDEOS = json.load(open('/tmp/claude-0/ds/videos.json'))

# --- styles ---
rep("</style>", """#dsChip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 98px);left:calc(env(safe-area-inset-left,0px) + 12px);font-weight:700;border:0;cursor:pointer}
#dsChip.live{background:rgba(150,24,24,.82);color:#fff}
#dsFrame{position:absolute;background:#000;border-radius:4px;overflow:hidden;box-shadow:0 0 0 2px rgba(246,198,106,.55),0 8px 30px rgba(0,0,0,.45)}
#dsFrame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#dsBar{position:absolute;top:60%;z-index:3;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;border-radius:999px;padding:6px 8px 6px 14px;font-size:14px;color:var(--cream);white-space:nowrap;max-width:calc(100vw - 24px)}
body.ds-watching #hud .bottom,body.ds-watching #medTimer{display:none!important}
#dsBar select{font:inherit;color:inherit;background:rgba(255,255,255,.12);border:0;border-radius:999px;padding:5px 8px;max-width:46vw}
#dsBar select option{color:#222}
#dsBar button{font:inherit;font-weight:700;color:#3a2412;background:var(--saffron,#f0a43a);border:0;border-radius:999px;padding:6px 14px}
</style>""")

# --- HUD elements ---
rep('  <div id="mswChip" class="chip glass mini" hidden></div>\n',
    '  <div id="mswChip" class="chip glass mini" hidden></div>\n'
    '  <button id="dsChip" type="button" class="chip glass mini" data-act="dsJoin" hidden></button>\n'
    '  <div id="dsFrame" hidden><div id="dsPlayer"></div></div>\n'
    '  <div id="dsBar" class="glass" hidden><span id="dsLangWrap">🌐 <select id="dsLang" aria-label="Video language"></select></span><button id="dsLeave" type="button"></button></div>\n')

# --- the screen, on the platform in front of Adiyogi, facing the rows of cushions ---
rep("const lampSpots = [];", """/* ---------- Darshan screen in front of Adiyogi ---------- */
const DS_SCR = {x:0, y:4.6, z:71, w:9, h:5.06};
const dsCan = document.createElement('canvas'); dsCan.width = 1024; dsCan.height = 576;
const dsTex = new THREE.CanvasTexture(dsCan);
const dsScreen = new THREE.Group(); scene.add(dsScreen);
{ const fr = M(0x2c2520);
  add(dsScreen, new THREE.BoxGeometry(DS_SCR.w + .5, DS_SCR.h + .5, .3), fr, DS_SCR.x, DS_SCR.y, DS_SCR.z + .2);
  [-1, 1].forEach(k => { add(dsScreen, new THREE.BoxGeometry(.35, DS_SCR.y, .35), fr, DS_SCR.x + k*(DS_SCR.w/2 - .8), DS_SCR.y/2 + .4, DS_SCR.z + .45); col(DS_SCR.x + k*(DS_SCR.w/2 - .8), DS_SCR.z + .45, .5); });
  for (let x = -3.4; x <= 3.41; x += 1.7) col(DS_SCR.x + x, DS_SCR.z + .3, .5);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(DS_SCR.w, DS_SCR.h), new THREE.MeshBasicMaterial({map: dsTex}));
  scr.position.set(DS_SCR.x, DS_SCR.y, DS_SCR.z); scr.rotation.y = Math.PI; dsScreen.add(scr); }
const lampSpots = [];""")

# --- Adiyogi: join button while the darshan is on or coming up ---
rep("      case 'adiyogi':  primary = B_('Bow to Adiyogi', 'adiNamaskar'); sec = [B_('Sit facing Adiyogi', 'sitAdiyogi'), B_('Sit', 'sitHere')]; break;",
    "      case 'adiyogi':  if (Date.now() < DS_END) { primary = B_('Join the Darshan', 'dsJoin'); sec = [B_('Bow to Adiyogi', 'adiNamaskar'), B_('Sit facing Adiyogi', 'sitAdiyogi')]; break; }\n"
    "                       primary = B_('Bow to Adiyogi', 'adiNamaskar'); sec = [B_('Sit facing Adiyogi', 'sitAdiyogi'), B_('Sit', 'sitHere')]; break;")

# --- camera while watching ---
rep("  if (!inside) target.y += lookUp + .45;\n  camera.lookAt(target);\n",
    "  if (!inside) target.y += lookUp + .45;\n  camera.lookAt(target);\n  if (dsWatch && player.sitting && !photo) dsCam(pp);\n")
rep("  sky.position.copy(camera.position); updateMotes(t, pp);\n",
    "  sky.position.copy(camera.position); updateMotes(t, pp); dsTick();\n")

rep("  if (player.label) player.label.visible = pa.g.visible && camera.position.distanceTo(pp) > 5.2;",
    "  if (player.label) player.label.visible = pa.g.visible && !dsWatch && camera.position.distanceTo(pp) > 5.2;")

# --- logic ---
LOGIC = r"""
/* ---------- Darshan with Sadhguru: Fri 20 Nov 2026, 6:10 pm IST (12:40 UTC) ----------
   6:10 opening song · 6:20 chant · 6:30 satsang video in the viewer's language (15-33 min, each to its end).
   Everyone sees the same moment: a late joiner starts the video at the right second.
   Test: add ?darshanTest=MIN to the URL to pretend the darshan started MIN minutes ago (e.g. -1, 0, 11, 21). */
var DS_T0 = (() => { const q = new URLSearchParams(location.search).get('darshanTest'); return q !== null && q !== '' && !isNaN(+q) ? Date.now() - (+q)*60000 : Date.UTC(2026, 10, 20, 12, 40); })();
var DS_END = DS_T0 + 53*60000;   // the satsang runs to the end of each language's video (at most ~33 min)
const DS_SEGS = [{k:'song', a:0, b:10, label:'Guru Paduka Stotram', by:'Sounds of Isha', audio:'/darshan/guru-paduka-stotram.m4a'},
  {k:'mantra', a:10, b:20, label:'Brahmananda Swarupa', by:'Sounds of Isha', audio:'/darshan/brahmananda-swarupa.m4a'}, {k:'talk', a:20, b:53, label:'Satsang with Sadhguru'}];
const dsAud = {}; DS_SEGS.forEach(sg => { if (sg.audio) { const a = new Audio(); a.preload = 'none'; a.loop = true; a.src = sg.audio; dsAud[sg.k] = a; } });
// YouTube video ids (11 characters). talk: one per language; a language without its own video falls back to English.
const DS_VIDEO = __VIDEOS__;
const DS_LANGS = [['en','English'],['hi','हिन्दी'],['ta','தமிழ்'],['te','తెలుగు'],['kn','ಕನ್ನಡ'],['ml','മലയാളം'],['bn','বাংলা'],['mr','मराठी'],['gu','ગુજરાતી'],['or','ଓଡ଼ିଆ'],['as','অসমীয়া'],['ne','नेपाली'],
  ['ar','العربية'],['fa','فارسی'],['tr','Türkçe'],['ru','Русский'],['uk','Українська'],['pl','Polski'],['cs','Čeština'],['hu','Magyar'],['ro','Română'],['bg','Български'],['hr','Hrvatski'],['sr','Српски'],
  ['de','Deutsch'],['fr','Français'],['it','Italiano'],['es','Español'],['pt','Português'],['zh','中文（简体）'],['zh-Hant','中文（繁體）'],['ja','日本語'],['ko','한국어'],['th','ไทย'],['vi','Tiếng Việt'],['id','Bahasa Indonesia']];
const DS_MAP = {pa:'hi', ur:'hi', sa:'hi', nl:'en'};
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
let dsLabHid = false, dsWatch = false, dsYT = null, dsAPIp = null, dsCur = null, dsSynced = false, dsMusic = null, dsLast = -1, dsShown = '';
const dsV = new THREE.Vector3();
const dsSeg = now => { const m = (now - DS_T0)/60000; return DS_SEGS.find(s => m >= s.a && m < s.b) || null; };
const dsLangCode = () => { const l = save.dsLang || DS_MAP[lang] || lang; return DS_VIDEO.talk[l] ? l : 'en'; };
function dsWant(now){ const sg = dsSeg(now); if (!sg) return null;
  const off = Math.max(0, (now - DS_T0)/1000 - sg.a*60);
  if (sg.audio) return {audio: dsAud[sg.k], sg, off};
  const lc = dsLangCode(), id = DS_VIDEO.talk[lc]; if (!id) return null;
  if (off >= ((DS_VIDEO.dur || {})[lc] || 1800) + 1) return {done: true, sg};
  return {id, sg, off: Math.floor(off)}; }
function dsAudioOnly(keep){ for (const k in dsAud) if (dsAud[k] !== keep && !dsAud[k].paused) dsAud[k].pause(); }
function dsPlayAudio(w){ const a = w.audio, d = a.duration, want = d > 0 ? w.off % d : w.off;
  if (a.paused) { try { a.currentTime = want; } catch (_) {} a.play().catch(() => {}); a.addEventListener('loadedmetadata', () => { try { a.currentTime = w.off % a.duration; } catch (_) {} }, {once: true}); }
  else if (d > 0 && Math.abs(a.currentTime - want) > 4 && Math.abs(a.currentTime - want) < d - 4) a.currentTime = want; }
function dsFmt(ms){ const t = Math.max(0, Math.ceil(ms/1000)), h = Math.floor(t/3600), m = Math.floor(t%3600/60), sc = t%60, p = n => String(n).padStart(2, '0');
  return h ? h + ':' + p(m) + ':' + p(sc) : p(m) + ':' + p(sc); }
function dsLocal(){ let t; try { t = new Date(DS_T0).toLocaleString(lang, {timeZone:'Asia/Kolkata', weekday:'short', hour:'numeric', minute:'2-digit'}); } catch (_) { t = new Date(DS_T0 + 330*60000).toUTCString().slice(0, 22); } return t + ' IST'; }
function dsDraw(now){
  const g = dsCan.getContext('2d'), W = 1024, H = 576, live = now >= DS_T0 && now < DS_END, sg = dsSeg(now);
  const w = live ? dsWant(now) : null, on = live && !(w && w.done);
  const l2 = now < DS_T0 ? tr('Starts in {t}', {t: dsFmt(DS_T0 - now)}) : on ? '● ' + tr('Live now') : tr('The Darshan has ended. Thank you 🙏');
  const l3 = now < DS_T0 ? dsLocal() : on ? (sg ? tr(sg.label) + (sg.by ? ' · ' + sg.by : '') : '') + (w ? '' : ' · ' + tr('Video coming soon')) : '';
  const key = lang + '|' + l2 + '|' + l3; if (key === dsShown) return; dsShown = key;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a2414'); gr.addColorStop(1, '#140c07'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(246,198,106,.35)'; g.lineWidth = 4; g.strokeRect(22, 22, W - 44, H - 44);
  const f = getComputedStyle(document.body).fontFamily || 'sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f6c66a'; g.font = '700 70px ' + f; g.fillText(tr('Darshan with Sadhguru'), W/2, 160, W - 100);
  g.fillStyle = on ? '#ff6b5a' : '#fff3df'; g.font = '700 62px ' + f; g.fillText(l2, W/2, 300, W - 100);
  g.fillStyle = '#ecd3ad'; g.font = '44px ' + f; g.fillText(l3, W/2, 390, W - 100);
  g.fillStyle = '#b89870'; g.font = '34px ' + f; g.fillText('🔱 ' + tr('In front of Adiyogi'), W/2, 490, W - 100);
  dsTex.needsUpdate = true;
}
function dsAPI(){
  if (dsAPIp) return dsAPIp;
  return dsAPIp = new Promise(res => { const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => { dsAPIp = null; toast(tr('Video coming soon')); }; document.head.appendChild(sc); });
}
function dsMusicOff(){ if (dsMusic !== null) return; dsMusic = Sound.musicOn; Sound.musicOn = false; Sound.fast = true; Sound.apply(); }
function dsMusicBack(){ if (dsMusic === null) return; Sound.musicOn = dsMusic; dsMusic = null; Sound.fast = true; Sound.apply(); }
function dsLoad(w){
  dsCur = w.id; dsSynced = false;
  if (dsYT && dsYT.loadVideoById) { dsYT.loadVideoById({videoId: w.id, startSeconds: w.off}); return; }
  if (dsYT) return;
  dsYT = 'loading';
  dsAPI().then(() => {
    dsYT = new YT.Player('dsPlayer', {host: 'https://www.youtube-nocookie.com', videoId: w.id, width: '100%', height: '100%',
      playerVars: {autoplay: 1, start: w.off, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3},
      events: {
        onReady: e => { const n = dsWant(Date.now()); if (!dsWatch) return e.target.pauseVideo();
          if (n && n.id && n.id !== w.id) { dsCur = n.id; e.target.loadVideoById({videoId: n.id, startSeconds: n.off}); } else e.target.playVideo(); },
        onStateChange: e => {
          if (e.data === 1) { if (dsWatch) dsMusicOff(); else e.target.pauseVideo();
            if (!dsSynced) { dsSynced = true; const n = dsWant(Date.now()); if (n && n.id === dsCur && Math.abs(e.target.getCurrentTime() - n.off) > 8) e.target.seekTo(n.off, true); } }
          if (e.data === 0) { const n = dsWant(Date.now()); if (n && n.id === dsCur && n.sg.loop) { e.target.seekTo(0, true); e.target.playVideo(); } }
        }}});
  });
}
function dsLangOpts(){
  const opts = DS_LANGS.filter(([c]) => DS_VIDEO.talk[c]), sel = $('#dsLang'), cur = dsLangCode();
  sel.innerHTML = opts.map(([c, n]) => `<option value="${c}"${c === cur ? ' selected' : ''}>${n}</option>`).join('');
  $('#dsLangWrap').hidden = opts.length < 2;
}
function dsJoin(){
  if (player.riding) ACTIONS.getOff();
  photo = null;
  if (!(player.sitting && adiSpots.includes(player.sitting))) {
    standUp(); player.path = null;
    const free = adiSpots.filter(sp => !sp.occ).sort((a, b) => (a.z !== b.z ? b.z - a.z : Math.abs(a.x) - Math.abs(b.x)));
    sitOn(free[0] || {x: rand(-8, 8), z: 52.5, ry: 0, occ: null});
  }
  for (const k in dsAud) { const a = dsAud[k]; if (a.paused) { a.preload = 'auto'; a.muted = true; a.play().then(() => { if (!(dsWatch && dsWant(Date.now())?.audio === a)) a.pause(); a.muted = false; }).catch(() => { a.muted = false; }); } }
  dsWatch = true; document.body.classList.add('ds-watching'); dsLangOpts(); $('#dsLeave').textContent = tr('Leave'); $('#dsBar').hidden = false; $('#dsChip').hidden = true;
  if (dsWant(Date.now())?.id) toast(tr('Tap the video if it does not start'));
  dsLast = -1; dsTick(); refreshUI();
}
function dsLeave(){
  dsWatch = false; document.body.classList.remove('ds-watching'); $('#dsBar').hidden = true; $('#dsFrame').hidden = true;
  if (dsYT && dsYT.pauseVideo) dsYT.pauseVideo(); dsAudioOnly(null); dsMusicBack();
  if (player.sitting) standUp(); dsLast = -1; refreshUI();
}
ACTIONS.dsJoin = dsJoin; ACTIONS.dsLeave = dsLeave;
$('#dsLeave').addEventListener('click', () => dsLeave());
$('#dsLang').addEventListener('change', e => { save.dsLang = e.target.value; persist(); dsLast = -1; dsTick(); });
function dsCam(pp){
  const asp = innerWidth / innerHeight, ht = Math.tan(camera.fov * Math.PI/360) * asp, D = Math.max(8.5, DS_SCR.w*.56 / ht);
  camera.position.set(DS_SCR.x + (pp.x - DS_SCR.x)*.3, 2.7, DS_SCR.z - D); camera.lookAt(DS_SCR.x, DS_SCR.y - .2, DS_SCR.z);
}
function dsPlace(){
  const fr = $('#dsFrame');
  camera.updateMatrixWorld(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = false;
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    dsV.set(DS_SCR.x + dx*DS_SCR.w/2, DS_SCR.y + dy*DS_SCR.h/2, DS_SCR.z).project(camera); if (dsV.z > 1) behind = true;
    const sx = (dsV.x + 1)/2*innerWidth, sy = (1 - dsV.y)/2*innerHeight; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
  const bar = $('#dsBar'); bar.style.top = Math.min(innerHeight - 52, y1 + 10).toFixed(1) + 'px';
  if (fr.hidden) return; fr.style.visibility = behind ? 'hidden' : '';
  fr.style.left = x0.toFixed(1) + 'px'; fr.style.top = y0.toFixed(1) + 'px'; fr.style.width = (x1 - x0).toFixed(1) + 'px'; fr.style.height = (y1 - y0).toFixed(1) + 'px';
}
function dsTick(){
  if (dsWatch && !player.sitting) dsLeave();
  const now = Date.now(), sec = Math.floor(now/1000);
  if (sec !== dsLast) { dsLast = sec;
    dsScreen.visible = now < DS_END + 3*3600000;
    if (dsScreen.visible) dsDraw(now);
    const chip = $('#dsChip'), soon = now < DS_END;
    chip.hidden = !started || !soon || dsWatch;
    if (!chip.hidden) { const live = now >= DS_T0; chip.classList.toggle('live', live);
      chip.textContent = (live ? '🔴 ' : '🙏 ') + tr('Darshan with Sadhguru') + ' · ' + (live ? tr('Live now') : tr('Starts in {t}', {t: dsFmt(DS_T0 - now)})); }
    if (dsWatch) { const w0 = dsWant(now), w = w0 && w0.done ? null : w0, fr = $('#dsFrame');
      if (w && w.audio) { if (!fr.hidden && dsYT && dsYT.pauseVideo) dsYT.pauseVideo(); fr.hidden = true; dsCur = null; dsAudioOnly(w.audio); dsPlayAudio(w); dsMusicOff(); }
      else if (w) { dsAudioOnly(null); if (w.id !== dsCur) { dsLoad(w); if (dsCur && fr.hidden) toast(tr('Tap the video if it does not start')); } fr.hidden = false; }
      else { if (!fr.hidden && dsYT && dsYT.pauseVideo) dsYT.pauseVideo(); dsAudioOnly(null); fr.hidden = true; dsCur = null; } }
    // Shambho stays quiet while you watch the screen or sit on a cushion facing Adiyogi
    if (dsWatch || (player.sitting && adiSpots.includes(player.sitting))) dsMusicOff(); else dsMusicBack();
  }
  if (dsWatch) dsPlace();
  if (dsWatch || dsLabHid) { dsLabHid = dsWatch; // name tags of people right in front of the camera would cover the screen
    for (const n of npcs) for (const c of n.a.g.children) if (c.isSprite) c.visible = !dsWatch || n.a.g.position.distanceTo(camera.position) > 9; }
}
"""
LOGIC = LOGIC.replace('__VIDEOS__', json.dumps(VIDEOS, ensure_ascii=False)).replace('__I18N__', I18N)
rep("/* ---------- countdown to Mahashivaratri (6 March 2027) ---------- */", LOGIC + "/* ---------- countdown to Mahashivaratri (6 March 2027) ---------- */")
open(dst, 'w').write(s); print('ok', len(s))
