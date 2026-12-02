# Your own clock (day and night follow the player's time zone), username+password accounts with cloud saves,
# and anonymous visit stats. Usage: python3 features.py in.html out.html
import json, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)
I18N = open('/tmp/claude-0/ds/i18n_feat.json').read()

rep("</style>", """#acctBox,#tzBox{position:fixed;inset:0;z-index:41;display:grid;place-items:center;background:rgba(20,12,6,.74);padding:16px}
.ac-tabs{display:flex;gap:6px}
.ac-tabs button{flex:1;border:1px solid var(--line);background:none;color:var(--cream);border-radius:999px;padding:9px 8px;font:inherit;font-size:15px}
.ac-tabs button.on{background:rgba(242,146,46,.25);border-color:var(--saffron)}
.ac-err{color:#ffb4a2;font-size:14px;min-height:1.2em;margin:0}
.dn-card .primary{align-self:stretch}
#tr2{position:absolute;top:calc(env(safe-area-inset-top,0px) + 58px);right:calc(env(safe-area-inset-right,0px) + 12px);display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:auto}
#tr2 .chip{border:0;cursor:pointer;font-variant-numeric:tabular-nums}
#acctChip.ok{color:#c8f0b8}
.start-acct{align-self:flex-start;font-size:14px;color:var(--muted);margin:-2px 0 0}
</style>""")

rep('  <div id="mswChip" class="chip glass mini" hidden></div>\n',
    '  <div id="mswChip" class="chip glass mini" hidden></div>\n'
    '  <div id="tr2"><button id="clockChip" type="button" class="chip glass mini" aria-label="Your time"></button><button id="acctChip" type="button" class="chip glass mini" aria-label="Account"></button></div>\n')

rep('    <div class="field"><label for="nameIn" data-i18n="Your name">Your name</label>',
    '    <div class="field"><label for="tzSel" data-i18n="Your time">Your time</label><select id="tzSel"></select></div>\n'
    '    <div class="field"><label for="nameIn" data-i18n="Your name">Your name</label>')
rep('    <button class="primary" type="submit" data-i18n="Enter the grounds">Enter the grounds</button>',
    '    <button type="button" id="acctStart" class="linkbtn">☁️ <span id="acctStartTxt"></span></button>\n'
    '    <button class="primary" type="submit" data-i18n="Enter the grounds">Enter the grounds</button>')

rep('<div id="donateBox" hidden>', '''<div id="acctBox" hidden><div class="dn-card" role="dialog" aria-modal="true" aria-labelledby="acTitle">
  <h2 id="acTitle" data-i18n="Save your journey ☁️">Save your journey ☁️</h2>
  <p class="dn-sub" data-i18n="Create an account to keep your lamps, meditation minutes and coins on any device.">Create an account to keep your lamps, meditation minutes and coins on any device.</p>
  <div id="acForm">
    <div class="ac-tabs"><button type="button" data-m="up" class="on" data-i18n="Create account">Create account</button><button type="button" data-m="in" data-i18n="Log in">Log in</button></div>
    <div class="field"><label for="acUser" data-i18n="Username">Username</label><input id="acUser" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false"></div>
    <div class="field"><label for="acPass" data-i18n="Password">Password</label><input id="acPass" type="password" maxlength="72" autocomplete="new-password"></div>
    <p class="ac-err" id="acErr" role="alert"></p>
    <button class="primary" type="button" id="acGo"></button>
    <p class="fine" data-i18n="Keep your password safe. It can't be recovered.">Keep your password safe. It can't be recovered.</p>
  </div>
  <div id="acIn" hidden><p><span data-i18n="Signed in as">Signed in as</span> <b id="acName"></b></p><p class="fine" id="acSync"></p><button type="button" class="linkbtn" id="acOut" data-i18n="Log out">Log out</button></div>
  <button type="button" class="linkbtn" id="acClose" data-i18n="Close">Close</button>
</div></div>
<div id="tzBox" hidden><div class="dn-card" role="dialog" aria-modal="true" aria-labelledby="tzTitle">
  <h2 id="tzTitle" data-i18n="Your time">Your time</h2>
  <p class="dn-sub" data-i18n="The sky follows your own clock: sunrise, sunset and starry nights at your local time.">The sky follows your own clock: sunrise, sunset and starry nights at your local time.</p>
  <div class="field"><select id="tzSel2" aria-label="Your time"></select></div>
  <button class="primary" type="button" id="tzDone" data-i18n="Done">Done</button>
</div></div>
<div id="donateBox" hidden>''')

# every save gets a timestamp and is mirrored to the account (if signed in)
rep("const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch(e) {} };",
    "const persist = () => { save.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch(e) {} if (window.__cloudSave) window.__cloudSave(); };")
# keep handles on the hemisphere light and the clouds so day and night can recolour them
rep("scene.add(new THREE.HemisphereLight(0xfdf2e2, 0x6b6440, .66));", "const hemi = new THREE.HemisphereLight(0xfdf2e2, 0x6b6440, .66); scene.add(hemi);")
rep("const sky = new THREE.Mesh(", "const clouds = [];\nconst sky = new THREE.Mesh(")
rep("s.scale.set(rand(110,180), rand(45,70), 1); scene.add(s); }", "s.scale.set(rand(110,180), rand(45,70), 1); scene.add(s); clouds.push(s); }")

LOGIC = r"""
/* ---------- your own time: a clock and a sky that follow each player's time zone ---------- */
const TZS = [['Asia/Tehran','Iran — Tehran'],['Asia/Kolkata','India'],['Asia/Kathmandu','Nepal'],['Asia/Colombo','Sri Lanka'],['Asia/Dhaka','Bangladesh'],['Asia/Karachi','Pakistan'],
  ['Asia/Dubai','UAE — Dubai'],['Asia/Riyadh','Saudi Arabia'],['Asia/Qatar','Qatar'],['Europe/Istanbul','Türkiye'],['Africa/Cairo','Egypt'],['Asia/Baku','Azerbaijan'],['Asia/Kabul','Afghanistan'],
  ['Europe/London','UK — London'],['Europe/Paris','France'],['Europe/Berlin','Germany'],['Europe/Madrid','Spain'],['Europe/Rome','Italy'],['Europe/Amsterdam','Netherlands'],['Europe/Stockholm','Sweden'],
  ['Europe/Warsaw','Poland'],['Europe/Athens','Greece'],['Europe/Kyiv','Ukraine'],['Europe/Moscow','Russia — Moscow'],['Europe/Bucharest','Romania'],['Europe/Sofia','Bulgaria'],['Europe/Belgrade','Serbia · Croatia'],
  ['America/New_York','USA — New York'],['America/Chicago','USA — Chicago'],['America/Denver','USA — Denver'],['America/Los_Angeles','USA — Los Angeles'],['America/Toronto','Canada — Toronto'],
  ['America/Vancouver','Canada — Vancouver'],['America/Mexico_City','Mexico'],['America/Sao_Paulo','Brazil'],['America/Argentina/Buenos_Aires','Argentina'],['America/Bogota','Colombia'],
  ['Asia/Singapore','Singapore'],['Asia/Kuala_Lumpur','Malaysia'],['Asia/Jakarta','Indonesia — Jakarta'],['Asia/Bangkok','Thailand'],['Asia/Ho_Chi_Minh','Vietnam'],['Asia/Manila','Philippines'],
  ['Asia/Shanghai','China'],['Asia/Taipei','Taiwan'],['Asia/Hong_Kong','Hong Kong'],['Asia/Tokyo','Japan'],['Asia/Seoul','South Korea'],['Australia/Sydney','Australia — Sydney'],
  ['Australia/Perth','Australia — Perth'],['Pacific/Auckland','New Zealand'],['Africa/Johannesburg','South Africa'],['Africa/Lagos','Nigeria'],['Africa/Nairobi','Kenya']];
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
const devTz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) { return 'UTC'; } })();
const myTz = () => save.tz || devTz;
const hourQ = (() => { const q = new URLSearchParams(location.search).get('hour'); return q !== null && q !== '' && !isNaN(+q) ? ((+q % 24) + 24) % 24 : null; })();
function localHour(){
  if (hourQ !== null) return hourQ;
  try { const p = new Intl.DateTimeFormat('en-US', {timeZone: myTz(), hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(new Date()), g = k => +p.find(x => x.type === k).value; return (g('hour') % 24) + g('minute')/60; }
  catch (_) { const d = new Date(); return d.getHours() + d.getMinutes()/60; }
}
function clockText(){
  try { if (hourQ !== null) { const d = new Date(Date.UTC(2026, 0, 1, Math.floor(hourQ), Math.round(hourQ % 1 * 60))); return d.toLocaleTimeString(lang, {timeZone: 'UTC', hour: 'numeric', minute: '2-digit'}); }
    return new Date().toLocaleTimeString(lang, {timeZone: myTz(), hour: 'numeric', minute: '2-digit'}); } catch (_) { return new Date().toLocaleTimeString(); }
}
function tzOpts(sel){
  const city = devTz.split('/').pop().replace(/_/g, ' ');
  sel.innerHTML = `<option value="">${tr('Automatic')} · ${city}</option>` + TZS.map(([z, l]) => `<option value="${z}">${l}</option>`).join('');
  if (save.tz && !TZS.some(([z]) => z === save.tz)) sel.insertAdjacentHTML('beforeend', `<option value="${save.tz}">${save.tz}</option>`);
  sel.value = save.tz || '';
}
// sky keyframes by local hour: [hour, sky top, sky middle, horizon, fog, hemisphere sky, ground, hemisphere strength, sun colour, sun strength, clouds]
const NIGHT = [0x0a1430, 0x1a2646, 0x151c30, 0x192236, 0x7d93c6, 0x1b1d2b, .3, 0x9fb4ff, .14, 0x3a4460];
const KF = [[0, ...NIGHT], [4.8, ...NIGHT],
  [6.0, 0x8fa8c8, 0xf5c9a0, 0xe8c4a8, 0xe8c8b0, 0xfde6d0, 0x5e5240, .5, 0xffc08a, .7, 0xffe2cc],
  [8.0, 0x7b9fc0, 0xf1dcc0, 0xe9d6bc, 0xead8bf, 0xfdf2e2, 0x6b6440, .66, 0xffdcaa, 1.02, 0xfff6ea],
  [16.5, 0x7b9fc0, 0xf1dcc0, 0xe9d6bc, 0xead8bf, 0xfdf2e2, 0x6b6440, .66, 0xffdcaa, 1.02, 0xfff6ea],
  [18.3, 0x5d6f9a, 0xf2a46e, 0xd9a080, 0xd8a888, 0xffd8b8, 0x5a4a3a, .48, 0xff9a5c, .62, 0xffc8a0],
  [19.5, 0x22305a, 0x5c4766, 0x34304c, 0x363752, 0xa0a8d8, 0x2a2834, .34, 0xb0a8ff, .22, 0x6a6488],
  [20.7, ...NIGHT], [24, ...NIGHT]];
const stars = (() => { const n = 520, pos = new Float32Array(n*3);
  for (let i = 0; i < n; i++) { const u = Math.random(), v = Math.random()*.9 + .08, th = u*Math.PI*2, r = 900; pos[i*3] = Math.cos(th)*Math.sqrt(1 - v*v)*r; pos[i*3+1] = v*r; pos[i*3+2] = Math.sin(th)*Math.sqrt(1 - v*v)*r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false}));
  p.visible = false; sky.add(p); return p; })();
const dnA = new THREE.Color(), dnB = new THREE.Color();
const mixHex = (a, b, k) => dnA.setHex(a).lerp(dnB.setHex(b), k);
function applyDayNight(){
  const h = localHour(); let i = 0; while (i < KF.length - 2 && KF[i + 1][0] <= h) i++;
  const A = KF[i], B = KF[i + 1], k = B[0] > A[0] ? Math.min(1, Math.max(0, (h - A[0])/(B[0] - A[0]))) : 0, q = j => A[j] + (B[j] - A[j])*k;
  sky.material.uniforms.top.value.copy(mixHex(A[1], B[1], k)); sky.material.uniforms.mid.value.copy(mixHex(A[2], B[2], k)); sky.material.uniforms.bot.value.copy(mixHex(A[3], B[3], k));
  scene.fog.color.copy(mixHex(A[4], B[4], k)); hemi.color.copy(mixHex(A[5], B[5], k)); hemi.groundColor.copy(mixHex(A[6], B[6], k)); hemi.intensity = q(7);
  sun.color.copy(mixHex(A[8], B[8], k)); sun.intensity = q(9);
  const cc = mixHex(A[10], B[10], k); for (const c of clouds) c.material.color.copy(cc);
  const night = h < 4.8 || h > 20.7 ? 1 : h < 6 ? (6 - h)/1.2 : h > 19.5 ? (h - 19.5)/1.2 : 0;
  stars.material.opacity = .9*night; stars.visible = night > .02;
}
function renderClock(){ const c = $('#clockChip'); if (c) c.textContent = '🕐 ' + clockText(); }
applyDayNight(); renderClock(); setInterval(() => { applyDayNight(); renderClock(); }, 5000);
['#tzSel', '#tzSel2'].forEach(q => { tzOpts($(q)); $(q).addEventListener('change', e => { save.tz = e.target.value; persist(); ['#tzSel', '#tzSel2'].forEach(r => { $(r).value = save.tz || ''; }); applyDayNight(); renderClock(); }); });
$('#clockChip').addEventListener('click', () => { tzOpts($('#tzSel2')); $('#tzBox').hidden = false; });
$('#tzDone').addEventListener('click', () => { $('#tzBox').hidden = true; });
$('#tzBox').addEventListener('click', e => { if (e.target.id === 'tzBox') $('#tzBox').hidden = true; });

/* ---------- small helper for the game's database functions ---------- */
const RPC = (fn, body, keep) => fetch(SB.url + '/rest/v1/rpc/' + fn, {method: 'POST', keepalive: !!keep, headers: {apikey: SB.key, 'Content-Type': 'application/json'}, body: JSON.stringify(body)})
  .then(r => r.ok ? r.json() : null).catch(() => null);

/* ---------- accounts: username + password; progress is mirrored to the cloud ---------- */
const ACCT = {token: null, name: null, tm: 0, syncedAt: 0, mode: 'up', busy: false};
try { const a = JSON.parse(localStorage.getItem('iy-acct') || 'null'); if (a && a.token) { ACCT.token = a.token; ACCT.name = a.name; } } catch (_) {}
const acctStore = () => { try { if (ACCT.token) localStorage.setItem('iy-acct', JSON.stringify({token: ACCT.token, name: ACCT.name})); else localStorage.removeItem('iy-acct'); } catch (_) {} };
function acctUI(){
  const on = !!ACCT.token, chip = $('#acctChip');
  chip.textContent = on ? '👤 ' + ACCT.name : '☁️ ' + tr('Save progress'); chip.classList.toggle('ok', on);
  $('#acctStartTxt').textContent = on ? tr('Signed in as') + ' ' + ACCT.name : tr('Log in or create an account to save your progress');
  $('#acForm').hidden = on; $('#acIn').hidden = !on; $('#acName').textContent = ACCT.name || '';
  $('#acSync').textContent = ACCT.syncedAt ? '✓ ' + tr('Saved') + ' · ' + new Date(ACCT.syncedAt).toLocaleTimeString(lang, {hour: 'numeric', minute: '2-digit'}) : '';
  document.querySelectorAll('.ac-tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === ACCT.mode));
  $('#acGo').textContent = tr(ACCT.mode === 'up' ? 'Create account' : 'Log in');
  $('#acPass').autocomplete = ACCT.mode === 'up' ? 'new-password' : 'current-password';
}
function cloudSave(now){
  if (!ACCT.token) return; clearTimeout(ACCT.tm);
  const go = () => RPC('account_save', {p_token: ACCT.token, p_save: save}, true).then(r => {
    if (r && r.error === 'signed_out') { ACCT.token = null; acctStore(); acctUI(); } else if (r && r.ok) { ACCT.syncedAt = Date.now(); acctUI(); } });
  if (now) go(); else ACCT.tm = setTimeout(go, 6000);
}
window.__cloudSave = () => cloudSave(false);
function adopt(srv){  // progress from the account replaces this device's, then the game restarts with it
  for (const k of Object.keys(save)) if (!(k in srv) && k !== 'lang' && k !== 'vol') delete save[k];
  Object.assign(save, srv); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {}
  try { sessionStorage.setItem('iy-adopted', '1'); } catch (_) {}
  location.reload();
}
const ERR = {bad_name: 'Username must be 3–20 characters', bad_pass: 'Password needs at least 6 characters', taken: 'That username is taken', invalid: 'Wrong username or password', locked: 'Too many tries. Please wait 15 minutes.'};
async function acctGo(){
  if (ACCT.busy) return; const u = $('#acUser').value.trim(), p = $('#acPass').value, err = $('#acErr'); err.textContent = '';
  if (u.length < 3 || u.length > 20) return err.textContent = tr(ERR.bad_name);
  if (p.length < 6) return err.textContent = tr(ERR.bad_pass);
  ACCT.busy = true; $('#acGo').disabled = true;
  const r = ACCT.mode === 'up' ? await RPC('account_signup', {p_user: u, p_pass: p, p_save: save}) : await RPC('account_login', {p_user: u, p_pass: p});
  ACCT.busy = false; $('#acGo').disabled = false;
  if (!r) return err.textContent = tr("Couldn't connect. Please try again.");
  if (r.error) return err.textContent = tr(ERR[r.error] || "Couldn't connect. Please try again.");
  ACCT.token = r.token; ACCT.name = r.username; acctStore(); $('#acPass').value = '';
  const srv = r.save || {};
  if (ACCT.mode === 'in' && Object.keys(srv).length) { toast(tr('Welcome back, {name}!', {name: r.username})); return setTimeout(() => adopt(srv), 900); }
  ACCT.syncedAt = Date.now(); cloudSave(true); acctUI(); $('#acctBox').hidden = true;
  toast(tr(ACCT.mode === 'up' ? 'Account created. Your progress is saved.' : 'Welcome back, {name}!', {name: r.username}));
}
document.querySelectorAll('.ac-tabs button').forEach(b => b.addEventListener('click', () => { ACCT.mode = b.dataset.m; $('#acErr').textContent = ''; acctUI(); }));
$('#acGo').addEventListener('click', acctGo);
$('#acPass').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); acctGo(); } });
const openAcct = () => { acctUI(); $('#acctBox').hidden = false; if (!ACCT.token) setTimeout(() => $('#acUser').focus(), 50); };
$('#acctChip').addEventListener('click', openAcct); $('#acctStart').addEventListener('click', openAcct);
$('#acClose').addEventListener('click', () => { $('#acctBox').hidden = true; });
$('#acctBox').addEventListener('click', e => { if (e.target.id === 'acctBox') $('#acctBox').hidden = true; });
$('#acOut').addEventListener('click', () => { RPC('account_logout', {p_token: ACCT.token}); ACCT.token = null; ACCT.name = null; ACCT.syncedAt = 0; acctStore(); acctUI(); $('#acctBox').hidden = true; });
acctUI();
// on load: newer progress in the account wins (another device); otherwise this device's progress is uploaded
if (ACCT.token) RPC('account_load', {p_token: ACCT.token}).then(r => {
  if (!r) return;
  if (r.error === 'signed_out') { ACCT.token = null; acctStore(); acctUI(); return; }
  ACCT.name = r.username || ACCT.name; acctStore();
  let adopted = false; try { adopted = sessionStorage.getItem('iy-adopted') === '1'; sessionStorage.removeItem('iy-adopted'); } catch (_) {}
  const srv = r.save || {};
  if (!adopted && !started && (srv.t || 0) > (save.t || 0) + 2000) return adopt(srv);
  ACCT.syncedAt = Date.now(); if ((save.t || 0) > (srv.t || 0)) cloudSave(true); acctUI();
});

/* ---------- anonymous visit counts: a random device id, language, time zone and minutes played (no IP, no names) ---------- */
const VIS = {id: null, on: false, secs: 0, last: 0};
const devId = (() => { try { let d = localStorage.getItem('iy-device'); if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('iy-device', d); } return d; }
  catch (_) { return 'x' + Math.random().toString(36).slice(2, 14); } })();
const visTest = location.hostname !== 'isha-yatra.vercel.app' || /darshanTest|hour=/.test(location.search);
const visRef = (() => { const q = new URLSearchParams(location.search); if (q.get('utm_source')) return q.get('utm_source'); try { return document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (_) { return ''; } })();
const visPing = keep => { if (VIS.id) RPC('visit_ping', {p_id: VIS.id, p_seconds: VIS.secs, p_account: !!ACCT.token}, keep); };
setInterval(() => {
  if (!started) return;
  if (!VIS.on) { VIS.on = true; RPC('visit_start', {p_device: devId, p_lang: lang, p_tz: devTz, p_ref: visRef, p_test: visTest}).then(id => { VIS.id = id; }); }
  if (document.visibilityState === 'visible') VIS.secs++;
  if (VIS.secs - VIS.last >= 30) { VIS.last = VIS.secs; visPing(); }
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { visPing(true); cloudSave(true); } });
addEventListener('pagehide', () => { visPing(true); });
window.__featReady = true;
"""
LOGIC = LOGIC.replace('__I18N__', I18N)
rep("/* ---------- countdown to Mahashivaratri (6 March 2027) ---------- */", LOGIC + "/* ---------- countdown to Mahashivaratri (6 March 2027) ---------- */")
# texts set from code follow the language
rep("function applyLang(){\n", "function applyLang(){\n  if (window.__featReady) { acctUI(); renderClock(); tzOpts($('#tzSel')); tzOpts($('#tzSel2')); }\n")
open(dst, 'w').write(s); print('ok', len(s))
