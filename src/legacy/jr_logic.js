/* ================= My Sadhana Journal — private, on this device; optional encrypted backup ================= */
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;                     // marks a string for translation (translated when shown)
const QUOTES = __QUOTES__;            // verified quotes from isha.sadhguru.org, each with its source page
const JKEY = 'isha-yatra-journal-v1';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pad2 = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const kdate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (k, n) => { const d = kdate(k); d.setDate(d.getDate() + n); return dkey(d); };
const todayK = () => dkey(new Date());
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const fmtDate = (k, o) => { try { return kdate(k).toLocaleDateString(lang, o || {weekday: 'long', day: 'numeric', month: 'long'}); } catch (_) { return k; } };

const CATS = [['sleep', S('Sleep')], ['mood', S('Mood & feelings')], ['sadhana', S('Sadhana')], ['reflection', S('Reflection')], ['journey', S('My inner journey')], ['insights', S('Insights')],
  ['milestones', S('Occasions & commitments')], ['inspiration', S('Daily inspiration')]];
function jrDefault(){ const c = {}; CATS.forEach(([k]) => c[k] = true); return {v: 1, settings: {cats: c, cycle: false, ambient: true, theme: 'auto'}, practices: [], days: {}, journey: [], commits: [], occNotes: {}, favQ: [], qNotes: {}, created: Date.now()}; }
let JD = (() => { try { const d = JSON.parse(localStorage.getItem(JKEY) || 'null'); if (d && d.v === 1) { const z = jrDefault(); d.settings = Object.assign(z.settings, d.settings || {}); d.settings.cats = Object.assign(z.settings.cats, (d.settings || {}).cats || {}); for (const k of ['practices', 'journey', 'commits', 'favQ']) if (!Array.isArray(d[k])) d[k] = []; for (const k of ['days', 'occNotes', 'qNotes']) if (!d[k] || typeof d[k] !== 'object') d[k] = {}; return d; } } catch (_) {} return jrDefault(); })();
let jrSaveT = 0;
function jrSave(now){ clearTimeout(jrSaveT); const go = () => { try { localStorage.setItem(JKEY, JSON.stringify(JD)); } catch (_) { toast(tr('Could not save on this device (storage full?)')); } }; if (now) go(); else jrSaveT = setTimeout(go, 350); }
const on = k => JD.settings.cats[k] !== false;
const day = (k, make) => { let d = JD.days[k]; if (!d && make) d = JD.days[k] = {}; return d || {}; };
const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? undefined : a[k], o);
function setP(o, p, v){ const ks = p.split('.'); let a = o; for (let i = 0; i < ks.length - 1; i++) a = a[ks[i]] && typeof a[ks[i]] === 'object' ? a[ks[i]] : (a[ks[i]] = {}); if (v === '' || v == null) delete a[ks[ks.length - 1]]; else a[ks[ks.length - 1]] = v; }

/* ---------- vocabularies (shown translated) ---------- */
const EMOS = [S('Joyful'), S('Peaceful'), S('Grateful'), S('Energetic'), S('Balanced'), S('Inspired'), S('Restless'), S('Anxious'), S('Angry'), S('Sad'), S('Lonely'), S('Confused'), S('Emotionally exhausted'), S('Disconnected')];
const PRACTICE_SUGGEST = ['Shambhavi Mahamudra Kriya', 'Isha Kriya', 'Surya Kriya', 'Surya Shakti', 'Angamardana', 'Yogasanas', 'Bhuta Shuddhi', 'Shakti Chalana Kriya', 'Shoonya Meditation', 'Samyama practices', 'Guru Pooja', 'AUM chanting', 'Nadi Shuddhi', 'Miracle of Mind meditation'];
const MOODS = [['😞', S('Very low')], ['🙁', S('Low')], ['😐', S('Okay')], ['🙂', S('Good')], ['😄', S('Very good')]];
const MORNQ = [S('How do I feel as I begin this day?'), S('What quality would I like to bring into my day?'), S('What am I grateful for?'), S('How can I be more conscious in my actions?'), S('What can I offer to the people around me today?')];
const EVEQ = [S('What brought me joy today?'), S('What disturbed my inner balance?'), S('When was I most conscious today?'), S('Did I react or respond consciously?'), S('Did I compare myself with anyone?'), S('What triggered a strong emotional reaction?'), S('What did I learn about myself?'), S('Was I seeking approval or acting from genuine interest?'), S('What would I like to approach differently tomorrow?'), S('What am I grateful for tonight?')];
const JOURNEY_TOPICS = [S('My spiritual journey'), S('Experiences during sadhana'), S('Personal discoveries'), S('Questions about life'), S('Challenges and difficulties'), S('Moments of gratitude'), S('Insights from Sadhguru’s talks'), S('Changes I notice within myself')];
const AW = [['happened', S('What actually happened?')], ['interp', S('What interpretation did my mind create?')], ['emotion', S('What emotion or fear arose within me?')], ['respond', S('How could I respond more consciously?')]];

/* ---------- moon & tithi (approximate; a local panchang may differ by a day) ---------- */
const RAD = Math.PI/180, n360 = x => ((x % 360) + 360) % 360;
function elong(date){ const T = (date.getTime()/86400000 + 2440587.5 - 2451545)/36525;
  const L0 = 280.46646 + 36000.76983*T, Ms = 357.52911 + 35999.05029*T, ls = L0 + (1.914602 - .004817*T)*Math.sin(Ms*RAD) + .019993*Math.sin(2*Ms*RAD);
  const Lp = 218.3164477 + 481267.88123421*T, D = 297.8501921 + 445267.1114034*T, M = 357.5291092 + 35999.0502909*T, Mp = 134.9633964 + 477198.8675055*T, F = 93.2720950 + 483202.0175233*T, s = x => Math.sin(x*RAD);
  const lm = Lp + 6.289*s(Mp) + 1.274*s(2*D - Mp) + .658*s(2*D) + .214*s(2*Mp) - .186*s(M) - .114*s(2*F) + .059*s(2*D - 2*Mp) + .057*s(2*D - M - Mp) + .053*s(2*D + Mp) + .046*s(2*D - M) + .041*s(Mp - M) - .035*s(D) - .031*s(Mp + M);
  return n360(lm - ls); }
const tithiAt = d => Math.floor(elong(d)/12) + 1;     // 1..30
function lunarDays(fromK, n){   // Purnima, Amavasya and Ekadashi: the first sunrise (06:00 local) after the tithi begins
  const out = []; let prev = null;
  for (let i = -1; i <= n; i++) { const k = addDays(fromK, i), d = kdate(k); d.setHours(6, 0, 0, 0); const t = tithiAt(d);
    if (prev != null && i >= 0) { const steps = (t - prev + 30) % 30;
      for (let j = 1; j <= steps; j++) { const x = (prev + j - 1) % 30 + 1; if (x === 15) out.push({k, kind: 'purnima'}); else if (x === 30) out.push({k, kind: 'amavasya'}); else if (x === 11 || x === 26) out.push({k, kind: 'ekadashi'}); } }
    prev = t; }
  return out; }
const FIXED_OCC = [{k: '2027-03-06', id: 'msr', name: 'Mahashivratri'}, {k: '2028-02-23', id: 'msr', name: 'Mahashivratri'}, {k: '2027-07-18', id: 'gp', name: 'Guru Purnima'}, {k: '2028-07-06', id: 'gp', name: 'Guru Purnima'}];
function occasions(){ const t = todayK(), y = +t.slice(0, 4), L = [];
  FIXED_OCC.forEach(o => { if (o.k >= t) L.push(o); });
  for (const yy of [y, y + 1]) { const k = yy + '-06-21'; if (k >= t) L.push({k, id: 'idy', name: 'International Day of Yoga'}); }
  const NM = {purnima: 'Purnima', amavasya: 'Amavasya', ekadashi: 'Ekadashi'}, seen = {};
  lunarDays(t, 60).forEach(o => { seen[o.kind] = (seen[o.kind] || 0) + 1; if (seen[o.kind] <= (o.kind === 'ekadashi' ? 2 : 1)) L.push({k: o.k, id: o.kind, name: NM[o.kind], approx: true}); });
  return L.sort((a, b) => a.k < b.k ? -1 : 1); }
const daysUntil = k => Math.round((kdate(k) - kdate(todayK()))/86400000);

/* ---------- the notebook ---------- */
const jr = document.createElement('div'); jr.id = 'jr'; jr.hidden = true; jr.setAttribute('role', 'dialog'); jr.setAttribute('aria-modal', 'true'); document.body.appendChild(jr);
const LOTUS = '<svg class="jr-lotus" viewBox="0 0 64 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M32 4c5 6 6 14 0 24C26 18 27 10 32 4z"/><path d="M32 28C27 20 20 14 11 13c0 9 8 15 21 15z"/><path d="M32 28c5-8 12-14 21-15 0 9-8 15-21 15z"/><path d="M32 30C22 30 12 27 4 21c9-2 18 1 26 7"/><path d="M32 30c10 0 20-3 28-9-9-2-18 1-26 7"/></g></svg>';
const TABS = [['today', '🌙', S('Today')], ['sadhana', '🪔', S('Sadhana')], ['reflect', '✍️', S('Reflection')], ['insights', '🌱', S('Insights')], ['more', '☰', S('More')]];
const tabOn = id => id === 'today' ? (on('sleep') || on('mood')) : id === 'sadhana' ? on('sadhana') : id === 'reflect' ? on('reflection') : id === 'insights' ? on('insights') : true;
const JS = {open: false, tab: 'today', sub: null, rseg: null, k: todayK(), period: 'week', jEdit: null, jq: '', jTag: '', jBm: false, cal: false, calM: null, qi: null};
function theme(){ const h = new Date().getHours(), m = JD.settings.theme; return m === 'morning' || m === 'evening' ? m : (h >= 5 && h < 17 ? 'morning' : 'evening'); }
const dated = () => ['today', 'sadhana', 'reflect'].includes(JS.tab);
function jrShell(){
  jr.className = 'jr-' + theme(); jr.dir = RTL.has(lang) ? 'rtl' : 'ltr';
  const tabs = TABS.filter(t => tabOn(t[0])).map(([id, ic, nm]) => `<button type="button" class="jr-tab${JS.tab === id ? ' on' : ''}" data-tab="${id}" aria-current="${JS.tab === id ? 'page' : 'false'}"><span aria-hidden="true">${ic}</span><b>${esc(tr(nm))}</b></button>`).join('');
  jr.innerHTML = `<div class="jr-book"><header class="jr-head">${LOTUS}<div class="jr-title"><h2>${esc(tr('My Sadhana Journal'))}</h2>${dated() ? `<div class="jr-datebar"><button type="button" data-act="prev" aria-label="${esc(tr('Previous day'))}">‹</button><button type="button" class="jr-date" data-act="cal">${esc(fmtDate(JS.k, {weekday: 'short', day: 'numeric', month: 'short'}))}${JS.k === todayK() ? ' · ' + esc(tr('Today')) : ''}</button><button type="button" data-act="next" aria-label="${esc(tr('Next day'))}"${JS.k >= todayK() ? ' disabled' : ''}>›</button></div>` : `<p>${esc(tr('Observe without judgment. Live with awareness. Grow at your own pace.'))}</p>`}</div>
    <button type="button" class="jr-x" data-act="close" aria-label="${esc(tr('Close'))}">✕</button></header>
    <main class="jr-page" tabindex="-1">${page()}</main>
    <nav class="jr-tabs" aria-label="${esc(tr('Journal sections'))}">${tabs}</nav>
    <div class="jr-cal"${JS.cal ? '' : ' hidden'}>${JS.cal ? calendar() : ''}</div></div>`;
}
function jrRender(turn){ const sc = jr.querySelector('.jr-page') ? jr.querySelector('.jr-page').scrollTop : 0; jrShell(); const pg = jr.querySelector('.jr-page');
  if (turn) { pg.classList.add('turn'); setTimeout(() => pg.classList.remove('turn'), 520); } else pg.scrollTop = sc; }
const field = (lbl, inner, cls = '') => `<label class="jr-field ${cls}"><span>${esc(tr(lbl))}</span>${inner}</label>`;
const card = (title, inner, ic = '') => `<section class="jr-card"><h3>${ic ? `<i aria-hidden="true">${ic}</i>` : ''}${esc(tr(title))}</h3>${inner}</section>`;
const inp = (p, type = 'text', extra = '') => { const v = getP(day(JS.k), p); return `<input type="${type}" data-f="${p}"${type === 'number' ? ' data-num="1" inputmode="decimal"' : ''} value="${esc(v == null ? '' : v)}" ${extra}>`; };
const area = (p, ph = '', rows = 3) => `<textarea data-f="${p}" rows="${rows}" placeholder="${esc(ph ? tr(ph) : '')}" dir="auto">${esc(getP(day(JS.k), p) || '')}</textarea>`;
function chips(p, list, multi = true){ const v = getP(day(JS.k), p); const has = x => multi ? Array.isArray(v) && v.includes(x) : v === x;
  return `<div class="jr-chips">${list.map(x => `<button type="button" class="jr-chip${has(x) ? ' on' : ''}" aria-pressed="${has(x)}" data-chip="${p}" data-v="${esc(x)}"${multi ? '' : ' data-one="1"'}>${esc(tr(x))}</button>`).join('')}</div>`; }
const rot = (list, n, k) => { const s = Math.floor(kdate(k).getTime()/86400000); return Array.from({length: Math.min(n, list.length)}, (_, i) => list[(s*n + i) % list.length]); };
const note = s => `<p class="jr-note">${esc(tr(s))}</p>`;
const sleepTxt = d => { const h = sleepOf(d); if (h == null) return ''; const m = Math.round(h*60); return tr('{h} h {m} min of sleep', {h: Math.floor(m/60), m: m % 60}); };
function page(){
  const t = JS.tab; if (!tabOn(t)) JS.tab = 'today';
  if (JS.tab === 'today') return pToday(); if (JS.tab === 'sadhana') return pSadhana(); if (JS.tab === 'reflect') return pReflect(); if (JS.tab === 'insights') return pInsights(); return pMore(); }
function pToday(){ let h = ''; const d = day(JS.k);
  if (JS.k === todayK() && !Object.keys(JD.days).length) h += `<div class="jr-welcome">${LOTUS}<p>${esc(tr('Welcome to your journal. Everything here is optional and stays on this device. Fill in only what feels useful, whenever you like.'))}</p></div>`;
  if (on('sleep')) h += `<section class="jr-card jr-sleep"><h3><i aria-hidden="true">🌙</i>${esc(tr('Sleep'))}</h3><div class="jr-two">${field('Bedtime (last night)', inp('bed', 'time'))}${field('Wake-up time', inp('wake', 'time'))}</div><p class="jr-sleeptxt" id="jrSleepTxt">${esc(sleepTxt(d))}</p></section>`;
  if (on('mood')) { const m = d.mood;
    h += `<section class="jr-card"><h3><i aria-hidden="true">🙂</i>${esc(tr('How is my mood?'))}</h3><div class="jr-moods" role="radiogroup">${MOODS.map(([f, l], i) => `<button type="button" role="radio" aria-checked="${m === i + 1}" class="jr-mood${m === i + 1 ? ' on' : ''}" data-mood="${i + 1}"><span aria-hidden="true">${f}</span><small>${esc(tr(l))}</small></button>`).join('')}</div>
      <h4>${esc(tr('How I feel'))}</h4>${chips('emotions', EMOS)}<p class="jr-note">${esc(tr('No feeling is good or bad here: each one is simply noticed.'))}</p></section>`; }
  h += `<section class="jr-card jr-intent"><h3><i aria-hidden="true">🪷</i>${esc(tr('My intention for today'))}</h3>${inp('intent', 'text', `maxlength="140" dir="auto" placeholder="${esc(tr('One gentle intention…'))}"`)}</section>`;
  return h + `<p class="jr-foot">🔒 ${esc(tr('Saved privately on this device.'))}</p>`; }
function pSadhana(){ const P = JD.practices; let h = '';
  if (!P.length) h += `<div class="jr-empty">${LOTUS}<p>${esc(tr('Add the practices you do, then simply mark them each day.'))}</p></div>`;
  P.forEach(p => { const b = 'sad.' + p.id, done = !!getP(day(JS.k), b + '.done');
    h += `<section class="jr-prac${done ? ' done' : ''}"><button type="button" class="jr-prac-h" aria-pressed="${done}" data-tog="${b}.done"><span class="jr-check" aria-hidden="true">${done ? '✓' : ''}</span><b dir="auto">${esc(p.name)}</b><small>${esc(tr(done ? 'Practiced' : 'Tap when done'))}</small></button>
      ${done ? `<div class="jr-prac-b"><div class="jr-two">${field('Minutes', inp(b + '.dur', 'number', 'min="0" max="600"'))}${field('Time', inp(b + '.time', 'time'))}</div>${area(b + '.obs', 'Anything you noticed…', 2)}</div>` : ''}</section>`; });
  if (JS.addOpen || !P.length) { const left = PRACTICE_SUGGEST.filter(n => !P.some(p => p.name === n));
    h += `<section class="jr-card"><h3>${esc(tr('Add a practice'))}</h3><div class="jr-chips">${left.map(n => `<button type="button" class="jr-chip" data-addp="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>
      <div class="jr-addrow"><input type="text" id="jrNewP" maxlength="60" placeholder="${esc(tr('Other personal practice…'))}" dir="auto"><button type="button" class="jr-btn" data-act="addp">${esc(tr('Add'))}</button></div>
      ${note('The journal only records your practice. It does not teach any practice: for practices that need initiation, learn from Isha’s trained teachers.')}</section>`; }
  else h += `<button type="button" class="jr-ghost" data-act="addopen">＋ ${esc(tr('Add a practice'))}</button>`;
  if (P.length) h += `<p class="jr-foot">${esc(tr('Missing a day is simply part of life: there is nothing to make up.'))}</p><details class="jr-manage"><summary>${esc(tr('Edit my practice list'))}</summary>${P.map(p => `<div class="jr-row"><span dir="auto">${esc(p.name)}</span><button type="button" data-delp="${p.id}">${esc(tr('Remove'))}</button></div>`).join('')}</details>`;
  return h; }
const qid = q => { let h = 5381; for (let i = 0; i < q.length; i++) h = ((h << 5) + h + q.charCodeAt(i)) >>> 0; return 'q' + h.toString(36); };
function qa(prefix, qs){ return qs.map(q => `<label class="jr-q"><span>${esc(tr(q))}</span><textarea rows="2" dir="auto" data-f="${prefix}.${qid(q)}">${esc(getP(day(JS.k), prefix + '.' + qid(q)) || '')}</textarea></label>`).join(''); }
function pReflect(){ const seg = JS.rseg || (new Date().getHours() < 15 ? 'morning' : 'evening'); JS.rseg = seg;
  let h = `<div class="jr-seg" role="tablist">${[['morning', '🌅', S('Morning')], ['evening', '🌙', S('Evening')], ['observe', '🪷', S('Observe')]].map(([k, ic, l]) => `<button type="button" role="tab" aria-selected="${seg === k}" class="${seg === k ? 'on' : ''}" data-rseg="${k}">${ic} ${esc(tr(l))}</button>`).join('')}</div>`;
  if (seg === 'morning') h += `<section class="jr-card">${qa('morn', JS.allQ ? MORNQ : rot(MORNQ, 3, JS.k))}<button type="button" class="jr-link" data-act="allq">${esc(tr(JS.allQ ? 'Show fewer questions' : 'Show all questions'))}</button></section>`;
  else if (seg === 'evening') h += `<section class="jr-card">${qa('eve', JS.allQ ? EVEQ : rot(EVEQ, 3, JS.k))}<button type="button" class="jr-link" data-act="allq">${esc(tr(JS.allQ ? 'Show fewer questions' : 'Show all questions'))}</button></section>`
    + `<section class="jr-card"><h3><i aria-hidden="true">✍️</i>${esc(tr('Free writing'))}</h3>${area('free', 'Write freely. There is no limit.', 7)}</section>`;
  else { const L = day(JS.k).aw || []; h += note('Gently separate what happened from what the mind added. This is for awareness only, not a diagnosis or a judgment.');
    L.forEach((o, i) => { h += `<section class="jr-card jr-aw">${AW.map(([k, l]) => `<label class="jr-q"><span>${esc(tr(l))}</span><textarea rows="2" dir="auto" data-f="aw.${i}.${k}">${esc(o[k] || '')}</textarea></label>`).join('')}<button type="button" class="jr-link" data-delaw="${i}">${esc(tr('Remove'))}</button></section>`; });
    h += `<button type="button" class="jr-ghost" data-act="addaw">＋ ${esc(tr('Observe a moment'))}</button>`; }
  return h; }
function pMore(){ const back = `<button type="button" class="jr-back" data-act="back">‹ ${esc(tr('More'))}</button>`;
  if (JS.sub === 'journey') return back + pJourney(); if (JS.sub === 'miles') return back + pMiles(); if (JS.sub === 'inspire') return back + pInspire(); if (JS.sub === 'settings') return back + pSettings();
  const tiles = [['journey', '📜', S('My inner journey'), S('Longer reflections, with titles and tags'), 'journey'], ['miles', '🕉️', S('Occasions & commitments'), S('Mahashivratri, full moons, 40-day sadhana…'), 'milestones'],
    ['inspire', '✨', S('Daily inspiration'), S('Verified words of Sadhguru, with sources'), 'inspiration'], ['settings', '⚙️', S('Settings & privacy'), S('Backup, export, what to show'), null]];
  return `<div class="jr-tiles">${tiles.filter(t => !t[4] || on(t[4])).map(([k, ic, n, d]) => `<button type="button" class="jr-tile" data-sub="${k}"><span aria-hidden="true">${ic}</span><b>${esc(tr(n))}</b><small>${esc(tr(d))}</small></button>`).join('')}</div>`; }
function pJourney(){
  if (JS.jEdit) { const e = JD.journey.find(x => x.id === JS.jEdit); if (e) return `<section class="jr-card jr-entry"><input class="jr-etitle" data-j="title" value="${esc(e.title)}" placeholder="${esc(tr('Title'))}" maxlength="120" dir="auto">
      <div class="jr-chips small">${JOURNEY_TOPICS.map(x => `<button type="button" class="jr-chip${(e.tags || []).includes(x) ? ' on' : ''}" data-jtag="${esc(x)}">${esc(tr(x))}</button>`).join('')}</div>
      ${field('My own tags (comma separated)', `<input data-j="ctags" value="${esc((e.ctags || []).join(', '))}" dir="auto">`)}
      <textarea class="jr-etext" data-j="text" rows="12" dir="auto" placeholder="${esc(tr('Write as much as you like…'))}">${esc(e.text)}</textarea>
      <div class="jr-row"><button type="button" class="jr-chip${e.bm ? ' on' : ''}" data-act="jbm">🔖 ${esc(tr('Bookmark'))}</button><span class="jr-sp"></span><button type="button" class="jr-link" data-act="jdel">${esc(tr('Delete entry'))}</button><button type="button" class="jr-btn" data-act="jdone">${esc(tr('Done'))}</button></div></section>`; JS.jEdit = null; }
  const q = JS.jq.toLowerCase(), tags = [...new Set(JD.journey.flatMap(e => [...(e.tags || []), ...(e.ctags || [])]))];
  const L = JD.journey.filter(e => (!JS.jBm || e.bm) && (!JS.jTag || (e.tags || []).includes(JS.jTag) || (e.ctags || []).includes(JS.jTag)) && (!q || (e.title + ' ' + e.text).toLowerCase().includes(q))).sort((a, b) => b.t - a.t);
  return `<div class="jr-row"><button type="button" class="jr-btn" data-act="jnew">＋ ${esc(tr('New reflection'))}</button><input type="search" class="jr-search" data-act-in="jq" value="${esc(JS.jq)}" placeholder="${esc(tr('Search my reflections'))}" dir="auto"></div>
    ${JD.journey.length ? `<div class="jr-chips small"><button type="button" class="jr-chip${JS.jBm ? ' on' : ''}" data-act="jbmf">🔖 ${esc(tr('Bookmarked'))}</button>${tags.map(x => `<button type="button" class="jr-chip${JS.jTag === x ? ' on' : ''}" data-jf="${esc(x)}">${esc(tr(x))}</button>`).join('')}</div>` : ''}
    ${L.length ? L.map(e => `<button type="button" class="jr-jcard" data-jopen="${e.id}"><b dir="auto">${e.bm ? '🔖 ' : ''}${esc(e.title || tr('Untitled'))}</b><small>${esc(fmtDate(e.k, {day: 'numeric', month: 'short', year: 'numeric'}))}</small><span dir="auto">${esc((e.text || '').slice(0, 140))}</span></button>`).join('') : `<div class="jr-empty">${LOTUS}<p>${esc(tr(JD.journey.length ? 'Nothing matches your search.' : 'A space for longer reflections on your inner journey.'))}</p></div>`}`; }

/* ---------- insights: gentle pictures of your own notes ---------- */
const sleepOf = d => d.sleepH != null ? +d.sleepH : d.wake && d.bed ? (() => { const [a, b] = d.bed.split(':').map(Number), [c, e] = d.wake.split(':').map(Number); let m = c*60 + e - (a*60 + b); if (m <= 0) m += 1440; return m/60; })() : null;
const sadCount = d => d.sad ? Object.values(d.sad).filter(x => x && x.done).length : 0;
const M_ = {mood: d => d.mood != null ? d.mood : d.sl && d.sl.mood ? Math.max(1, Math.round(d.sl.mood/2)) : null, energy: d => d.sl && d.sl.energy != null ? d.sl.energy : d.energyP ? d.energyP*2 : null, sleepH: sleepOf, sleepQ: d => d.sleepQ, digest: d => d.digest,
  water: d => d.water, stress: d => d.sl && d.sl.stress, balance: d => d.sl && d.sl.balance, outdoors: d => d.outMin, sad: d => JD.practices.length ? (sadCount(d) > 0 ? 1 : 0) : null, mindful: d => d.eat ? (d.eat.mindful ? 1 : 0) : null};
const val = (d, m) => { const v = d ? M_[m](d) : null; return v == null || v === '' || isNaN(v) ? null : +v; };
const hasAny = d => d && Object.keys(d).length > 0;
function periodKeys(){ const t = todayK(), n = JS.period === 'week' ? 7 : JS.period === 'month' ? 30 : 365; return Array.from({length: n}, (_, i) => addDays(t, i - n + 1)); }
function series(keys, m){ if (JS.period !== 'year') return keys.map(k => val(JD.days[k], m));
  const by = {}; keys.forEach(k => { const v = val(JD.days[k], m); if (v == null) return; const mk = k.slice(0, 7); (by[mk] = by[mk] || []).push(v); });
  const months = [...new Set(keys.map(k => k.slice(0, 7)))]; return months.map(mk => by[mk] ? by[mk].reduce((a, b) => a + b, 0)/by[mk].length : null); }
function lineSVG(vals, lo, hi, color){ const W = 320, H = 110, n = vals.length, x = i => 14 + (W - 28)*(n === 1 ? .5 : i/(n - 1)), y = v => H - 14 - (H - 28)*(v - lo)/(hi - lo || 1);
  let d = '', pen = false, pts = ''; vals.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; pts += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${n > 40 ? 1.6 : 3.4}"/>`; });
  return `<svg class="jr-chart" viewBox="0 0 ${W} ${H}" role="img"><line x1="14" x2="${W - 14}" y1="${H - 14}" y2="${H - 14}" class="ax"/><path d="${d}" style="stroke:${color}"/><g style="fill:${color}">${pts}</g></svg>`; }
function barsSVG(vals, hi, color, qual){ const W = 320, H = 110, n = vals.length, bw = (W - 28)/n;
  return `<svg class="jr-chart" viewBox="0 0 ${W} ${H}" role="img"><line x1="14" x2="${W - 14}" y1="${H - 14}" y2="${H - 14}" class="ax"/>${vals.map((v, i) => v == null ? '' : `<rect x="${(14 + i*bw + bw*.15).toFixed(1)}" y="${(H - 14 - (H - 28)*Math.min(1, v/hi)).toFixed(1)}" width="${(bw*.7).toFixed(1)}" height="${((H - 28)*Math.min(1, v/hi)).toFixed(1)}" rx="2" style="fill:${qual && qual[i] ? `hsl(${30 + qual[i]*18},45%,${62 - qual[i]*4}%)` : color}"/>`).join('')}</svg>`; }
function bloomGrid(keys){ return `<div class="jr-blooms${keys.length > 60 ? ' tiny' : ''}">${keys.map(k => { const c = sadCount(JD.days[k] || {}); return `<i title="${esc(fmtDate(k, {day: 'numeric', month: 'short'}))}" class="${c ? 'b' + Math.min(3, c) : ''}">${c ? '❀' : ''}</i>`; }).join('')}</div>`; }
function plantSVG(n){ const leaves = Math.min(n, 30); let g = ''; for (let i = 0; i < leaves; i++) { const y = 150 - i*4.2, s = i % 2 ? 1 : -1, l = 14 + (i % 5)*2; g += `<path d="M60 ${y} q ${s*l*.6} ${-l*.5} ${s*l} ${-2} q ${-s*l*.5} ${l*.35} ${-s*l} 2z"/>`; }
  return `<svg class="jr-plant" viewBox="0 0 120 170" aria-hidden="true"><path d="M30 168 h60 l-6 -16 h-48z" class="pot"/><path d="M60 152 V${150 - leaves*4.2 - 6}" class="stem"/><g class="leaf">${g}</g>${n >= 7 ? `<g transform="translate(60 ${144 - leaves*4.2})" class="bloom">${LOTUS.replace('class="jr-lotus"', 'x="-18" y="-12" width="36" height="22"')}</g>` : ''}</svg>`; }
function pearson(a, b){ const P = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x != null && y != null); if (P.length < 7) return null; const n = P.length, mx = P.reduce((s, p) => s + p[0], 0)/n, my = P.reduce((s, p) => s + p[1], 0)/n;
  let sxy = 0, sxx = 0, syy = 0; P.forEach(([x, y]) => { sxy += (x - mx)*(y - my); sxx += (x - mx)**2; syy += (y - my)**2; }); return sxx && syy ? {r: sxy/Math.sqrt(sxx*syy), n} : null; }
const PAIRS = [['sleepH', 'mood', S('On days with more sleep, your mood also tended to be brighter.'), S('On days with more sleep, your mood tended to be lower.')],
  ['sad', 'mood', S('On days you recorded a practice, your mood also tended to be brighter.'), S('On days you recorded a practice, your mood tended to be lower.')]];
function moodSVG(vals){ const W = 320, H = 120, n = vals.length, x = i => 30 + (W - 44)*(n === 1 ? .5 : i/(n - 1)), y = v => H - 16 - (H - 30)*(v - 1)/4;
  let d = '', pen = false, pts = ''; vals.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; pts += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${n > 40 ? 1.8 : 4}"/>`; });
  return `<svg class="jr-chart" viewBox="0 0 ${W} ${H}" role="img">${MOODS.map(([f], i) => `<text x="4" y="${(y(i + 1) + 5).toFixed(1)}" font-size="13">${f}</text><line x1="28" x2="${W - 10}" y1="${y(i + 1).toFixed(1)}" y2="${y(i + 1).toFixed(1)}" class="ax"/>`).join('')}<path d="${d}"/><g class="pt">${pts}</g></svg>`; }
function pInsights(){ const keys = periodKeys(), withData = keys.filter(k => hasAny(JD.days[k])).length;
  let h = `<div class="jr-seg" role="tablist">${[['week', S('Week')], ['month', S('Month')], ['year', S('Year')]].map(([k, l]) => `<button type="button" role="tab" aria-selected="${JS.period === k}" class="${JS.period === k ? 'on' : ''}" data-period="${k}">${esc(tr(l))}</button>`).join('')}</div>`;
  h += `<section class="jr-card jr-plantcard">${plantSVG(withData)}<div><h3>${esc(tr('Your garden of days'))}</h3><p>${esc(tr('You wrote on {n} days in this period. Each one grew a leaf, and leaves never fall here.', {n: withData}))}</p></div></section>`;
  if (!withData) return h + `<div class="jr-empty">${LOTUS}<p>${esc(tr('When you have written for a few days, gentle pictures of your notes will appear here.'))}</p></div>`;
  const avg = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0)/v.length : null; };
  const mood = series(keys, 'mood'), sl = series(keys, 'sleepH');
  if (mood.some(v => v != null)) { const a = avg(mood); h += card('Mood', moodSVG(mood) + `<p class="jr-note">${esc(tr('Most often: {f}', {f: MOODS[Math.round(a) - 1][0] + ' ' + tr(MOODS[Math.round(a) - 1][1])}))}</p>`, '🙂'); }
  if (sl.some(v => v != null)) h += card('Sleep', barsSVG(sl, 12, '#7d86c9') + `<p class="jr-note">${esc(tr('Average {v} hours', {v: avg(sl).toFixed(1)}))}</p>`, '🌙');
  if (JD.practices.length) { const n = keys.filter(k => sadCount(JD.days[k] || {}) > 0).length; h += card('Sadhana', bloomGrid(keys) + `<p class="jr-note">${esc(tr('A lotus for each day you recorded a practice: {n} days. No streaks, no counting backwards.', {n}))}</p>`, '🪔'); }
  const ec = {}; keys.forEach(k => ((JD.days[k] || {}).emotions || []).forEach(e => ec[e] = (ec[e] || 0) + 1)); const top = Object.entries(ec).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (top.length) h += card('Feelings you noticed', top.map(([e, c]) => `<div class="jr-petal"><span>${esc(tr(e))}</span><i style="width:${Math.round(100*c/top[0][1])}%"></i><b>${c}</b></div>`).join('') + note('Simply what you noticed, without good or bad.'), '🪷');
  const facts = []; PAIRS.forEach(([a, b, pos, neg]) => { const r = pearson(keys.map(k => val(JD.days[k], a)), keys.map(k => val(JD.days[k], b))); if (r && Math.abs(r.r) >= .35) facts.push(tr(r.r > 0 ? pos : neg)); });
  h += `<section class="jr-card jr-facts"><h3><i aria-hidden="true">✨</i>${esc(tr('Things you might notice'))}</h3>${facts.length ? '<ul>' + facts.map(f => `<li>${esc(f)}</li>`).join('') + '</ul>' : `<p>${esc(tr('Patterns appear here once you have at least 7 days with matching notes.'))}</p>`}
    <p class="jr-note">${esc(tr('These are only patterns in your own notes, not medical conclusions or spiritual assessments.'))}</p></section>`;
  return h; }

/* ---------- occasions, commitments ---------- */
const OCCN = {msr: S('Mahashivratri'), gp: S('Guru Purnima'), idy: S('International Day of Yoga'), purnima: S('Purnima (full moon)'), amavasya: S('Amavasya (new moon)'), ekadashi: S('Ekadashi')};
function pMiles(){ const L = occasions(); let h = '';
  h += card('Coming occasions', L.map(o => { const n = daysUntil(o.k), nk = o.id + ':' + o.k; return `<div class="jr-occ"><div><b>${esc(tr(OCCN[o.id]))}</b><small>${esc(fmtDate(o.k, {weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'}))}${o.approx ? ' · ' + esc(tr('approximate')) : ''}</small></div><span class="jr-count">${n === 0 ? esc(tr('Today')) : esc(tr('in {n} days', {n}))}</span>
      <div class="jr-row"><button type="button" class="jr-link" data-occnote="${nk}">${esc(tr(JD.occNotes[nk] ? 'My reflection ✓' : 'Reflect'))}</button><button type="button" class="jr-link" data-occc="${o.id}|${o.k}">${esc(tr('Make a commitment'))}</button></div>${JS.occOpen === nk ? `<textarea rows="4" dir="auto" data-occ="${nk}" placeholder="${esc(tr('What does this occasion mean to me?'))}">${esc(JD.occNotes[nk] || '')}</textarea>` : ''}</div>`; }).join('')
    + note('Lunar days are calculated approximately; your local panchang may differ by a day.'), '🕉️');
  const C = JD.commits; h += card('My commitments', (C.length ? C.map(c => { const n = c.days, k0 = c.start, idx = daysUntil(k0), dnow = Math.min(n, Math.max(0, -idx + 1)), got = Object.keys(c.checks || {}).length;
      return `<div class="jr-commit"><div class="jr-row"><b dir="auto">${esc(c.title)}</b><span class="jr-sp"></span><button type="button" class="jr-link" data-delc="${c.id}">${esc(tr('Remove'))}</button></div>
        <small>${idx > 0 ? esc(tr('Begins in {n} days', {n: idx})) : dnow >= n && -idx + 1 > n ? esc(tr('Completed period of {n} days · you showed up on {m} days', {n, m: got})) : esc(tr('Day {a} of {b} · you showed up on {m} days', {a: dnow, b: n, m: got}))}</small>
        <div class="jr-cgrid">${Array.from({length: n}, (_, i) => { const k = addDays(k0, i), f = k > todayK(); return `<button type="button" class="${c.checks && c.checks[k] ? 'on' : ''}" data-ck="${c.id}|${k}"${f ? ' disabled' : ''} title="${esc(fmtDate(k, {day: 'numeric', month: 'short'}))}">${c.checks && c.checks[k] ? '❀' : ''}</button>`; }).join('')}</div>
        <textarea rows="2" dir="auto" data-cnote="${c.id}" placeholder="${esc(tr('Reflections on this commitment…'))}">${esc(c.note || '')}</textarea></div>`; }).join('') : `<p>${esc(tr('A personal commitment is a quiet promise to yourself, such as a 40-day sadhana or a 48-day mandala.'))}</p>`)
    + `<div class="jr-newc"><input type="text" id="jrCT" maxlength="80" placeholder="${esc(tr('e.g. 40 days of Isha Kriya'))}" dir="auto" value="${esc(JS.cPre ? JS.cPre.title : '')}">
      <select id="jrCN"><option value="40">${esc(tr('40 days'))}</option><option value="48">${esc(tr('48-day mandala'))}</option><option value="21">${esc(tr('21 days'))}</option><option value="7">${esc(tr('7 days'))}</option>${JS.cPre && JS.cPre.until ? `<option value="u" selected>${esc(tr('Until the occasion'))}</option>` : ''}</select>
      <input type="date" id="jrCS" value="${todayK()}"><button type="button" class="jr-btn" data-act="cadd">${esc(tr('Begin'))}</button></div>` + note('There are no rankings or scores. Missed days are simply blank.'), '🪷');
  return h; }

/* ---------- daily inspiration ---------- */
function pInspire(){ if (!QUOTES.length) return '';
  const di = Math.floor(kdate(todayK()).getTime()/86400000) % QUOTES.length; if (JS.qi == null) JS.qi = di; const q = QUOTES[JS.qi], fav = JD.favQ.includes(q.u);
  let h = `<section class="jr-card jr-quote"><blockquote lang="en" dir="ltr">“${esc(q.t)}”</blockquote><cite>— Sadhguru · <a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.d)} · isha.sadhguru.org</a></cite>
    <div class="jr-row"><button type="button" class="jr-tog${fav ? ' on' : ''}" data-act="qfav">${fav ? '★' : '☆'} ${esc(tr('Save'))}</button><button type="button" class="jr-link" data-act="qnext">${esc(tr('Another quote'))}</button>${JS.qi !== di ? `<button type="button" class="jr-link" data-act="qtoday">${esc(tr('Today’s quote'))}</button>` : ''}</div>
    <textarea rows="3" dir="auto" data-qn="${esc(q.u)}" placeholder="${esc(tr('My reflection on these words…'))}">${esc(JD.qNotes[q.u] || '')}</textarea></section>`;
  h += note('Quotes are shown in their original English, exactly as published on isha.sadhguru.org, with a link to each source.');
  const F = JD.favQ.map(u => QUOTES.find(x => x.u === u)).filter(Boolean);
  if (F.length) h += card('Saved quotes', F.map(x => `<div class="jr-fav"><p lang="en" dir="ltr">“${esc(x.t)}”</p><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.d)}</a>${JD.qNotes[x.u] ? `<small dir="auto">${esc(JD.qNotes[x.u])}</small>` : ''}</div>`).join(''), '★');
  return h; }

/* ---------- settings, privacy, backup ---------- */
function pSettings(){ const st = JD.settings;
  let h = card('What I want to see', CATS.map(([k, l]) => `<button type="button" class="jr-switch${on(k) ? ' on' : ''}" role="switch" aria-checked="${on(k)}" data-cat="${k}"><span>${esc(tr(l))}</span><i></i></button>`).join('')
, '🌿');
  h += card('Atmosphere', `<button type="button" class="jr-switch${st.ambient ? ' on' : ''}" role="switch" aria-checked="${!!st.ambient}" data-act="amb"><span>${esc(tr('Gentle nature sounds'))}</span><i></i></button>
`, '🍃');
  h += card('Encrypted backup', (ACCT.token ? `<p>${esc(tr('Your journal is encrypted on this device with a passphrase before it is uploaded. Nobody else, including us, can read it. If you forget the passphrase, the backup cannot be opened.'))}</p>
      <input type="password" id="jrPass" autocomplete="new-password" minlength="8" placeholder="${esc(tr('Backup passphrase (at least 8 characters)'))}">
      <div class="jr-row"><button type="button" class="jr-btn" data-act="backup">${esc(tr('Back up now'))}</button><button type="button" class="jr-link" data-act="restore">${esc(tr('Restore from backup'))}</button><button type="button" class="jr-link" data-act="delbak">${esc(tr('Delete backup'))}</button></div>${st.lastBackup ? `<p class="jr-note">${esc(tr('Last backup: {t}', {t: new Date(st.lastBackup).toLocaleString(lang)}))}</p>` : ''}`
    : `<p>${esc(tr('Your journal lives only on this device. Sign in to an account (☁️ at the top) to keep an encrypted backup that only your passphrase can open.'))}</p>`) + `<p class="jr-note" id="jrMsg" role="status"></p>`, '🔒');
  h += card('My data', `<div class="jr-row wrap"><button type="button" class="jr-btn" data-act="expj">${esc(tr('Export (JSON)'))}</button><button type="button" class="jr-btn" data-act="expt">${esc(tr('Export as readable text'))}</button><label class="jr-btn">${esc(tr('Import'))}<input type="file" id="jrImp" accept="application/json,.json" hidden></label></div>
    <button type="button" class="jr-danger" data-act="wipe">${esc(tr('Permanently delete my journal'))}</button>`, '📦');
  h += card('Privacy', `<ul class="jr-priv"><li>${esc(tr('Your journal is private. No other player can see it, and it never appears on any profile.'))}</li><li>${esc(tr('It is stored on this device. The optional backup is encrypted before it leaves your device.'))}</li><li>${esc(tr('Nothing you write is used for advertising, recommendations or any AI service.'))}</li><li>${esc(tr('Every field is optional, and you can switch off any category.'))}</li></ul>
    <p class="jr-disc">${esc(tr('This journal is for personal reflection only. It is not a medical, psychological or spiritual diagnostic tool. If you are struggling, please reach out to a qualified professional or someone you trust.'))}</p>
    <p class="jr-disc">${esc(tr('Isha Yatra is an independent fan-made project and is not affiliated with Isha Foundation.'))}</p>`, '🤍');
  return h; }
function calendar(){ const m = JS.calM || JS.k.slice(0, 7), [y, mo] = m.split('-').map(Number), first = new Date(y, mo - 1, 1, 12), n = new Date(y, mo, 0).getDate(), lead = (first.getDay() + 6) % 7;
  const t = todayK(); let cells = ''; for (let i = 0; i < lead; i++) cells += '<i></i>';
  for (let d = 1; d <= n; d++) { const k = m + '-' + pad2(d), has = hasAny(JD.days[k]); cells += `<button type="button" data-calday="${k}" class="${k === JS.k ? 'sel ' : ''}${has ? 'has' : ''}"${k > t ? ' disabled' : ''}>${d}${has ? '<small>❀</small>' : ''}</button>`; }
  return `<div class="jr-calbox"><div class="jr-row"><button type="button" data-act="calprev">‹</button><b>${esc(first.toLocaleDateString(lang, {month: 'long', year: 'numeric'}))}</b><button type="button" data-act="calnext"${m >= t.slice(0, 7) ? ' disabled' : ''}>›</button></div><div class="jr-calgrid">${cells}</div><button type="button" class="jr-link" data-act="cal">${esc(tr('Close'))}</button></div>`; }

/* ---------- encryption (PBKDF2 + AES-GCM, in the browser) ---------- */
const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function jrKey(pass, salt){ const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']); }
async function jrSeal(pass, obj){ const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), key = await jrKey(pass, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(obj)))); return 'IYJ1.' + b64e(salt) + '.' + b64e(iv) + '.' + b64e(ct); }
async function jrOpenSeal(pass, blob){ const [tag, s, i, c] = blob.split('.'); if (tag !== 'IYJ1') throw new Error('format'); const key = await jrKey(pass, b64d(s));
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b64d(i)}, key, b64d(c)))); }
const jrMsg = (s, bad) => { const m = jr.querySelector('#jrMsg'); if (m) { m.textContent = s; m.classList.toggle('bad', !!bad); } };
async function jrBackup(){ const p = (jr.querySelector('#jrPass') || {}).value || ''; if (p.length < 8) return jrMsg(tr('Please use a passphrase of at least 8 characters.'), true);
  jrMsg(tr('Encrypting…')); try { const blob = await jrSeal(p, JD); const r = await RPC('journal_vault_put', {p_token: ACCT.token, p_blob: blob});
    if (r && r.ok) { JD.settings.lastBackup = Date.now(); jrSave(true); jrRender(); jrMsg(tr('Backed up. Only your passphrase can open it.')); }
    else jrMsg(tr(r && r.error === 'too_fast' ? 'Please wait a few seconds and try again.' : r && r.error === 'signed_out' ? 'Please sign in again.' : 'The backup could not be saved. Please try again.'), true); } catch (_) { jrMsg(tr('The backup could not be saved. Please try again.'), true); } }
async function jrRestore(){ const p = (jr.querySelector('#jrPass') || {}).value || ''; if (!p) return jrMsg(tr('Enter your backup passphrase first.'), true);
  jrMsg(tr('Opening your backup…')); const r = await RPC('journal_vault_get', {p_token: ACCT.token}); if (!r || r.empty || !r.blob) return jrMsg(tr('No backup was found for this account.'), true);
  try { const d = await jrOpenSeal(p, r.blob); if (!d || d.v !== 1) throw 0; if (!confirm(tr('Replace the journal on this device with the backup from {t}?', {t: new Date(r.updated_at).toLocaleString(lang)}))) return jrMsg('');
    JD = d; jrSave(true); jrRender(); jrMsg(tr('Your journal was restored.')); } catch (_) { jrMsg(tr('That passphrase does not open this backup.'), true); } }
async function jrDelBackup(){ if (!confirm(tr('Delete the encrypted backup from the server? The journal on this device stays.'))) return; const r = await RPC('journal_vault_delete', {p_token: ACCT.token});
  if (r && r.ok) { delete JD.settings.lastBackup; jrSave(true); jrRender(); jrMsg(tr('The backup was deleted.')); } else jrMsg(tr('Could not delete the backup. Please try again.'), true); }
function jrDownload(name, text, type){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function jrText(){ const L = [tr('My Sadhana Journal'), ''];
  Object.keys(JD.days).sort().forEach(k => { const d = JD.days[k]; if (!hasAny(d)) return; L.push('— ' + fmtDate(k, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) + ' —');
    const add = (l, v) => { if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) L.push(tr(l) + ': ' + (Array.isArray(v) ? v.map(x => tr(x)).join(', ') : v)); };
    add('Bedtime (last night)', d.bed); add('Wake-up time', d.wake); add('Hours of sleep', sleepOf(d) != null ? sleepOf(d).toFixed(1) : null); 
    
    add('How is my mood?', d.mood && MOODS[d.mood - 1][0] + ' ' + tr(MOODS[d.mood - 1][1])); add('How I feel', d.emotions); 
    if (d.sad) JD.practices.forEach(p => { const s = d.sad[p.id]; if (s && s.done) L.push('🪔 ' + p.name + (s.time ? ' · ' + s.time : '') + (s.dur ? ' · ' + s.dur + ' min' : '') + (s.obs ? ' · ' + s.obs : '')); });
    add('My intention for today', d.intent); for (const [pre, Q] of [['morn', MORNQ], ['eve', EVEQ]]) if (d[pre]) Q.forEach(q => add(q, d[pre][qid(q)])); add('Free writing', d.free);
    (d.aw || []).forEach(o => AW.forEach(([k, l]) => add(l, o[k]))); L.push(''); });
  JD.journey.slice().sort((a, b) => a.t - b.t).forEach(e => { L.push('📜 ' + (e.title || tr('Untitled')) + ' · ' + e.k + (e.bm ? ' 🔖' : '')); if ((e.tags || []).length || (e.ctags || []).length) L.push('# ' + [...(e.tags || []).map(x => tr(x)), ...(e.ctags || [])].join(', ')); L.push(e.text || '', ''); });
  return L.join('\n'); }

/* ---------- gentle ambient sounds (generated, original) ---------- */
const AMB = {on: false, g: null, src: [], tm: 0};
function ambStart(){ if (AMB.on || !JD.settings.ambient || Sound.silence) return; try { Sound.init && Sound.init(); } catch (_) {} const ctx = Sound.ctx; if (!ctx) return; try { ctx.resume && ctx.resume(); } catch (_) {}
  AMB.on = true; const g = AMB.g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination); g.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
  const len = ctx.sampleRate*3, buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0); let last = 0; for (let i = 0; i < len; i++) { last = (last + .02*(Math.random()*2 - 1))/1.02; ch[i] = last*3.5; }
  const n = ctx.createBufferSource(); n.buffer = buf; n.loop = true; const f = ctx.createBiquadFilter(), ng = ctx.createGain(); const morning = theme() === 'morning';
  f.type = morning ? 'bandpass' : 'lowpass'; f.frequency.value = morning ? 900 : 380; f.Q.value = .6; ng.gain.value = morning ? .05 : .035; n.connect(f); f.connect(ng); ng.connect(g); n.start(); AMB.src.push(n);
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .09; lg.gain.value = .015; lfo.connect(lg); lg.connect(ng.gain); lfo.start(); AMB.src.push(lfo);
  const chirp = () => { if (!AMB.on) return; const t0 = ctx.currentTime + .05;
    if (morning) { const reps = 2 + Math.floor(Math.random()*3), base = 2400 + Math.random()*1400; for (let r = 0; r < reps; r++) { const o = ctx.createOscillator(), e = ctx.createGain(), t = t0 + r*.13; o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base*1.35, t + .07); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.018, t + .015); e.gain.exponentialRampToValueAtTime(.0005, t + .1); o.connect(e); e.connect(g); o.start(t); o.stop(t + .12); } }
    else { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = 4300 + Math.random()*300; e.gain.value = 0; for (let p = 0; p < 7; p++) { const t = t0 + p*.05; e.gain.setValueAtTime(.006, t); e.gain.setValueAtTime(0, t + .025); } o.connect(e); e.connect(g); o.start(t0); o.stop(t0 + .4); }
    AMB.tm = setTimeout(chirp, (morning ? 2200 : 1100) + Math.random()*(morning ? 4200 : 2200)); };
  AMB.tm = setTimeout(chirp, 900); }
function ambStop(){ if (!AMB.on) return; AMB.on = false; clearTimeout(AMB.tm); const ctx = Sound.ctx, g = AMB.g; try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + .6); } catch (_) {}
  const src = AMB.src; AMB.src = []; setTimeout(() => { src.forEach(s => { try { s.stop(); } catch (_) {} }); try { g.disconnect(); } catch (_) {} }, 800); }

/* ---------- open / close ---------- */
function jrOpen(tab){ if (JS.open) return; JS.open = true; JS.sub = null; JS.rseg = null; if (tab) JS.tab = tab; JS.k = todayK(); JS.cal = false; JS.qi = null; jr.hidden = false; document.body.classList.add('jr-open'); try { keys.clear(); } catch (_) {}
  jrRender(true); try { Sound.hush && Sound.hush('journal', true); } catch (_) {} ambStart(); setTimeout(() => { const pg = jr.querySelector('.jr-page'); pg && pg.focus({preventScroll: true}); }, 50); }
function jrClose(){ if (!JS.open) return; JS.open = false; jrSave(true); jr.hidden = true; document.body.classList.remove('jr-open'); ambStop(); try { Sound.hush && Sound.hush('journal', false); } catch (_) {} }
ACTIONS.jrOpen = () => jrOpen();
document.addEventListener('keydown', e => { if (!JS.open) return; e.stopPropagation(); if (e.key === 'Escape') { if (JS.cal) { JS.cal = false; jrRender(); } else jrClose(); } }, true);

/* ---------- every interaction inside the notebook ---------- */
const go = (tab) => { JS.tab = tab; JS.sub = null; JS.allQ = false; JS.jEdit = null; JS.addOpen = false; jrRender(true); jr.querySelector('.jr-page').scrollTop = 0; };
jr.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b || !jr.contains(b)) { if (e.target === jr) jrClose(); return; }
  const D = b.dataset, act = D.act;
  if (D.tab) return go(D.tab);
  if (D.mood) { const d = day(JS.k, true), v = +D.mood; d.mood = d.mood === v ? undefined : v; if (d.mood == null) delete d.mood; jrSave(); return jrRender(); }
  if (D.sub) { JS.sub = D.sub; JS.qi = null; jrRender(true); jr.querySelector('.jr-page').scrollTop = 0; return; }
  if (D.rseg) { JS.rseg = D.rseg; JS.allQ = false; return jrRender(true); }
  if (D.set) { const d = day(JS.k, true), v = +D.v; setP(d, D.set, getP(d, D.set) === v ? null : v); jrSave(); return jrRender(); }
  if (D.chip) { const d = day(JS.k, true); if (D.one) setP(d, D.chip, getP(d, D.chip) === D.v ? null : D.v); else { const a = (getP(d, D.chip) || []).slice(), i = a.indexOf(D.v); i < 0 ? a.push(D.v) : a.splice(i, 1); setP(d, D.chip, a.length ? a : null); } jrSave(); return jrRender(); }
  if (D.tog) { const d = day(JS.k, true); setP(d, D.tog, getP(d, D.tog) ? null : true); jrSave(); return jrRender(); }
  if (D.step) { const d = day(JS.k, true), v = Math.max(0, Math.min(30, (getP(d, D.step) || 0) + +D.d)); setP(d, D.step, v || null); jrSave(); return jrRender(); }
  if (D.clear) { setP(day(JS.k, true), D.clear, null); jrSave(); return jrRender(); }
  if (D.addp) { JD.practices.push({id: uid(), name: D.addp}); JS.addOpen = false; jrSave(); return jrRender(); }
  if (D.delp) { if (!confirm(tr('Remove this practice from your list? Past notes are kept in your export.'))) return; JD.practices = JD.practices.filter(p => p.id !== D.delp); jrSave(); return jrRender(); }
  if (D.delaw) { const d = day(JS.k, true); d.aw.splice(+D.delaw, 1); if (!d.aw.length) delete d.aw; jrSave(); return jrRender(); }
  if (D.jopen) { JS.jEdit = D.jopen; return jrRender(true); }
  if (D.jtag) { const en = JD.journey.find(x => x.id === JS.jEdit); if (en) { en.tags = en.tags || []; const i = en.tags.indexOf(D.jtag); i < 0 ? en.tags.push(D.jtag) : en.tags.splice(i, 1); jrSave(); } return jrRender(); }
  if (D.jf != null) { JS.jTag = JS.jTag === D.jf ? '' : D.jf; return jrRender(); }
  if (D.calday) { JS.k = D.calday; JS.cal = false; return jrRender(true); }
  if (D.cat) { JD.settings.cats[D.cat] = !on(D.cat); jrSave(); return jrRender(); }
  if (D.theme) { JD.settings.theme = D.theme; jrSave(); return jrRender(); }
  if (D.period) { JS.period = D.period; return jrRender(); }
  if (D.occnote) { JS.occOpen = JS.occOpen === D.occnote ? null : D.occnote; return jrRender(); }
  if (D.occc) { const [id, k] = D.occc.split('|'); JS.cPre = {title: tr(OCCN[id]), until: k}; jrRender(); const i = jr.querySelector('#jrCT'); i && i.focus(); return; }
  if (D.ck) { const [id, k] = D.ck.split('|'), c = JD.commits.find(x => x.id === id); if (c) { c.checks = c.checks || {}; if (c.checks[k]) delete c.checks[k]; else c.checks[k] = 1; jrSave(); } return jrRender(); }
  if (D.delc) { if (!confirm(tr('Remove this commitment?'))) return; JD.commits = JD.commits.filter(c => c.id !== D.delc); jrSave(); return jrRender(); }
  switch (act) {
    case 'close': return jrClose();
    case 'back': JS.sub = null; JS.jEdit = null; return jrRender(true);
    case 'addopen': JS.addOpen = true; return jrRender();
    case 'prev': JS.k = addDays(JS.k, -1); return jrRender(true);
    case 'next': if (JS.k < todayK()) { JS.k = addDays(JS.k, 1); jrRender(true); } return;
    case 'cal': JS.cal = !JS.cal; JS.calM = JS.k.slice(0, 7); return jrRender();
    case 'calprev': case 'calnext': { const [y, m] = JS.calM.split('-').map(Number), d = new Date(y, m - 1 + (act === 'calnext' ? 1 : -1), 1, 12); JS.calM = d.getFullYear() + '-' + pad2(d.getMonth() + 1); return jrRender(); }
    case 'allq': JS.allQ = !JS.allQ; return jrRender();
    case 'addp': { const i = jr.querySelector('#jrNewP'), v = (i.value || '').trim().slice(0, 60); if (!v) return i.focus(); JD.practices.push({id: uid(), name: v}); JS.addOpen = false; jrSave(); return jrRender(); }
    case 'addaw': { const d = day(JS.k, true); (d.aw = d.aw || []).push({}); jrSave(); jrRender(); const t = jr.querySelectorAll('.jr-aw textarea'); t.length && t[t.length - 4].focus(); return; }
    case 'jnew': { const en = {id: uid(), k: todayK(), t: Date.now(), title: '', text: '', tags: [], ctags: [], bm: false}; JD.journey.push(en); JS.jEdit = en.id; jrSave(); jrRender(true); const t = jr.querySelector('.jr-etitle'); t && t.focus(); return; }
    case 'jdone': { JD.journey = JD.journey.filter(x => x.id !== JS.jEdit || x.title || x.text); JS.jEdit = null; jrSave(); return jrRender(true); }
    case 'jdel': { if (!confirm(tr('Delete this entry permanently?'))) return; JD.journey = JD.journey.filter(x => x.id !== JS.jEdit); JS.jEdit = null; jrSave(); return jrRender(true); }
    case 'jbm': { const en = JD.journey.find(x => x.id === JS.jEdit); if (en) { en.bm = !en.bm; jrSave(); } return jrRender(); }
    case 'jbmf': JS.jBm = !JS.jBm; return jrRender();
    case 'amb': JD.settings.ambient = !JD.settings.ambient; jrSave(); JD.settings.ambient ? ambStart() : ambStop(); return jrRender();
    case 'qfav': { const u = QUOTES[JS.qi].u, i = JD.favQ.indexOf(u); i < 0 ? JD.favQ.push(u) : JD.favQ.splice(i, 1); jrSave(); return jrRender(); }
    case 'qnext': { let n; do n = Math.floor(Math.random()*QUOTES.length); while (QUOTES.length > 1 && n === JS.qi); JS.qi = n; return jrRender(true); }
    case 'qtoday': JS.qi = null; return jrRender(true);
    case 'cadd': { const t = (jr.querySelector('#jrCT').value || '').trim().slice(0, 80), sel = jr.querySelector('#jrCN').value, s0 = jr.querySelector('#jrCS').value || todayK();
      if (!t) return jr.querySelector('#jrCT').focus(); const n = sel === 'u' && JS.cPre ? Math.max(1, Math.round((kdate(JS.cPre.until) - kdate(s0))/86400000) + 1) : +sel;
      JD.commits.push({id: uid(), title: t, start: s0, days: Math.min(400, n), checks: {}, note: ''}); JS.cPre = null; jrSave(); return jrRender(); }
    case 'backup': return jrBackup(); case 'restore': return jrRestore(); case 'delbak': return jrDelBackup();
    case 'expj': return jrDownload('sadhana-journal-' + todayK() + '.json', JSON.stringify(JD, null, 1), 'application/json');
    case 'expt': return jrDownload('sadhana-journal-' + todayK() + '.txt', jrText(), 'text/plain;charset=utf-8');
    case 'wipe': { const w = prompt(tr('This permanently deletes your whole journal from this device{b}. Type DELETE to confirm.', {b: ACCT.token ? tr(' and its backup') : ''})); if ((w || '').trim().toUpperCase() !== 'DELETE') return;
      if (ACCT.token) RPC('journal_vault_delete', {p_token: ACCT.token}); try { localStorage.removeItem(JKEY); } catch (_) {} JD = jrDefault(); JS.tab = 'today'; jrRender(true); toast(tr('Your journal was deleted.')); return; }
  }
});
jr.addEventListener('input', e => { const el = e.target, D = el.dataset;
  if (D.f) { let v = el.value; if (D.num) v = v === '' ? null : Math.max(0, +v); if (typeof v === 'string' && v.length > 20000) v = v.slice(0, 20000); setP(day(JS.k, true), D.f, v);
    if (D.f === 'bed' || D.f === 'wake') { const t = jr.querySelector('#jrSleepTxt'); if (t) t.textContent = sleepTxt(day(JS.k)); } jrSave(); return; }
  if (D.j) { const en = JD.journey.find(x => x.id === JS.jEdit); if (!en) return; if (D.j === 'ctags') en.ctags = el.value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 12); else en[D.j] = el.value.slice(0, D.j === 'title' ? 120 : 100000); jrSave(); return; }
  if (D.actIn === 'jq') { JS.jq = el.value; const pos = el.selectionStart; jrRender(); const s = jr.querySelector('.jr-search'); if (s) { s.focus(); try { s.setSelectionRange(pos, pos); } catch (_) {} } return; }
  if (D.occ) { JD.occNotes[D.occ] = el.value.slice(0, 20000); if (!el.value) delete JD.occNotes[D.occ]; jrSave(); return; }
  if (D.cnote) { const c = JD.commits.find(x => x.id === D.cnote); if (c) { c.note = el.value.slice(0, 20000); jrSave(); } return; }
  if (D.qn) { if (el.value) JD.qNotes[D.qn] = el.value.slice(0, 20000); else delete JD.qNotes[D.qn]; jrSave(); return; }
});
jr.addEventListener('change', e => { const el = e.target;
  if (el.type === 'range' && el.dataset.f) return jrRender();
  if (el.id === 'jrImp' && el.files && el.files[0]) { const f = el.files[0]; if (f.size > 8e6) return toast(tr('That file is too large.')); f.text().then(t => { const d = JSON.parse(t); if (!d || d.v !== 1 || typeof d.days !== 'object') throw 0;
      if (!confirm(tr('Replace the journal on this device with the imported file?'))) return; JD = Object.assign(jrDefault(), d); jrSave(true); jrRender(); toast(tr('Journal imported.')); }).catch(() => toast(tr('That file is not a journal export.'))); }
});

/* ---------- occasion notices: a banner the day before, a small chip on the day ---------- */
const OCCI = {msr: '🔱', gp: '🙏', idy: '🧘', purnima: '🌕', amavasya: '🌑', ekadashi: '🌙'};
const occChip = document.createElement('button'); occChip.type = 'button'; occChip.id = 'occChip'; occChip.className = 'chip glass mini'; occChip.hidden = true;
(document.getElementById('tlStack') || document.getElementById('hud') || document.body).appendChild(occChip);
const occBan = document.createElement('div'); occBan.id = 'occBan'; occBan.hidden = true; occBan.setAttribute('role', 'status'); document.body.appendChild(occBan);
const openOcc = () => { jrOpen('more'); JS.sub = 'miles'; jrRender(true); };
occChip.addEventListener('click', e => { e.stopPropagation(); openOcc(); });
const occName = o => (OCCI[o.id] || '🕉️') + ' ' + tr(OCCN[o.id]);
let occBanT = 0;
function occNotice(){ const t = todayK(), tm = addDays(t, 1), L = occasions(), uniq = a => a.filter((o, i) => a.findIndex(x => x.id === o.id) === i);
  const today = uniq(L.filter(o => o.k === t)), tom = uniq(L.filter(o => o.k === tm));
  occChip.hidden = !today.length; if (today.length) occChip.textContent = tr('Today: {o}', {o: today.map(occName).join(' · ')});
  if (!tom.length) { occBan.hidden = true; return; }
  const key = tm + ':' + tom.map(o => o.id).join(','); let seen = ''; try { seen = localStorage.getItem('iy-occ-ban') || ''; } catch (_) {}
  if (seen === key) return;
  occBan.innerHTML = `<button type="button" class="ob-t">${esc(tr('Tomorrow is {o}', {o: tom.map(occName).join(' · ')}))}${tom.some(o => o.approx) ? `<small>${esc(tr('approximate'))}</small>` : ''}</button><button type="button" class="ob-x" aria-label="${esc(tr('Close'))}">✕</button>`;
  occBan.hidden = false; const done = () => { occBan.hidden = true; try { localStorage.setItem('iy-occ-ban', key); } catch (_) {} };
  occBan.querySelector('.ob-x').onclick = e => { e.stopPropagation(); done(); }; occBan.querySelector('.ob-t').onclick = e => { e.stopPropagation(); done(); openOcc(); };
  clearTimeout(occBanT); occBanT = setTimeout(() => { occBan.hidden = true; }, 20000); }
setTimeout(occNotice, 2500); setInterval(occNotice, 10*60*1000);

/* ---------- 📖 in the top bar ---------- */
(() => { const host = document.getElementById('tr2'); if (!host) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'jrChip'; b.className = 'chip glass mini'; b.innerHTML = '📖<span class="jr-chip-l"> ' + esc(tr('Journal')) + '</span>';
  b.setAttribute('aria-label', tr('My Sadhana Journal')); b.title = tr('My Sadhana Journal'); b.addEventListener('click', e => { e.stopPropagation(); jrOpen(); }); host.appendChild(b); })();

/* ---------- a quiet journal corner in the ashram ---------- */
const JC = {x: __JCX__, z: __JCZ__, near: false};
(() => { const g = new THREE.Group(); g.position.set(JC.x, 0, JC.z); g.rotation.y = __JCR__; scene.add(g); const wood = M(0x8a5a32), dk = M(0x5a3a22);
  add(g, new THREE.CylinderGeometry(2.6, 2.6, .04, 28), M(0xcdb58c), 0, .02, 0, false);                       // a round sandstone floor
  add(g, new THREE.BoxGeometry(1.8, .08, .5), wood, 0, .46, -.9); [-.75, .75].forEach(x => add(g, new THREE.BoxGeometry(.08, .44, .44), dk, x, .22, -.9)); add(g, new THREE.BoxGeometry(1.8, .4, .06), wood, 0, .76, -1.12);
  add(g, new THREE.CylinderGeometry(.18, .28, 3.2, 8), M(0x6b4a2e), -3.4, 1.6, -3.2); [[-3.4, 3.5, -3.2, 1.3], [-2.8, 3.1, -2.7, 1.0], [-3.9, 3.0, -3.5, .9], [-3.2, 2.7, -2.4, .8]].forEach(([x, y, z, r]) => add(g, new THREE.SphereGeometry(r, 9, 7), M(0x4f8a3a), x, y, z));
  const st = new THREE.Group(); st.position.set(-1.1, 0, .2); g.add(st); add(st, new THREE.CylinderGeometry(.04, .06, .9, 6), dk, 0, .45, 0); const top = add(st, new THREE.BoxGeometry(.56, .04, .4), wood, 0, .92, 0); top.rotation.x = -.35;
  [-.14, .14].forEach((x, i) => { const p = add(st, new THREE.BoxGeometry(.26, .015, .34), M(0xf3e7cf), x, .955, 0, false); p.rotation.x = -.35; p.rotation.z = i ? -.06 : .06; });
  add(g, new THREE.BoxGeometry(1.1, .03, .7), M(0x9a4a3a), 0, .05, .3, false); add(g, new THREE.CylinderGeometry(.08, .1, .1, 10), M(0xd9a441), .9, .1, .5); makeFlame(g, .9, .17, .5, .9, M(0xd9a441));
  boardSign(g, '📖 Journal corner', '#6b4a2e', 0, 2.2, -1.25, 0, 2.2, .45); })();
window.__jrTick = () => { const P = player.a.g.position, n = P.x < 1000 && Math.hypot(P.x - JC.x, P.z - JC.z) < 3.4; if (n !== JC.near) { JC.near = n; refreshUI(); } };
window.__jrUI = (primary, sec) => { if (!JC.near) return null; const o = B_('📖 Open my journal', 'jrOpen'); return {primary: o, sec: primary ? [primary, ...(sec || []).filter(x => x !== primary)] : sec, name: tr('Journal corner'), info: tr('A quiet place to write in your private journal.')}; };
window.__jr = {occNotice, quotes: QUOTES, openSub: sub => { jrOpen('more'); JS.sub = sub; JS.qi = null; jrRender(true); }, JD: () => JD, JS, open: jrOpen, close: jrClose, render: jrRender, seal: jrSeal, unseal: jrOpenSeal, occasions, lunarDays, tithiAt, JC, setData: d => { JD = d; jrSave(true); }};

})();
