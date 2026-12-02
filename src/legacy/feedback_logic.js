/* ---------- feedback release: sound switches, chants, calm darshan, stall info ---------- */
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
// switches in the volume pop-up
const sfxTg = $('#sfxTg'), chatTg = $('#chatTg');
sfxTg.checked = save.sfx !== false; chatTg.checked = save.chatSnd !== false;
sfxTg.addEventListener('change', () => { save.sfx = sfxTg.checked; persist(); Sound.fxApply(); });
chatTg.addEventListener('change', () => { save.chatSnd = chatTg.checked; persist(); });
// chants
const CHANTS = [['shambho', 'Shambho', null], ['paduka', 'Guru Paduka Stotram', '/darshan/guru-paduka-stotram.m4a'], ['brahmananda', 'Brahmananda Swarupa', '/darshan/brahmananda-swarupa.m4a'], ['bhairavi', 'Linga Bhairavi Stuti', BH_URL], ['nirvana', 'Nirvana Shatakam', ASSET + 'nirvana.mp3']];
const chantUrl = id => { const c = CHANTS.find(c => c[0] === id); return c && c[2] ? c[2] : (Sound.defaultUrl || TRACK_URL); };
const chantSel = $('#chantSel');
chantSel.innerHTML = CHANTS.map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
if (save.chant && !CHANTS.some(c => c[0] === save.chant)) save.chant = 'shambho';
chantSel.value = save.chant || 'shambho';
chantSel.addEventListener('change', () => {
  save.chant = chantSel.value; persist(); Sound.init();
  if (Sound.custom && Sound.clearFile) Sound.clearFile();
  if (!(save.vol > 0)) setVol(save.volLast || .8);
  Sound.musicOn = true; Sound.playUrl(chantUrl(save.chant)); musicLabel();
  toast('🎵 ' + CHANTS.find(c => c[0] === save.chant)[1]);
});
{ const _init = Sound.init.bind(Sound);
  Sound.init = function(){ const first = !this.ctx; _init(); if (first) { this.fxApply();
    if (save.chant && save.chant !== 'shambho') this.trackPromise.then(() => { if (!this.custom) this.playUrl(chantUrl(save.chant)); }); } }; }
// calm darshan view: only the language, volume and leave controls stay
const dsVol = $('#dsVol'); dsVol.value = Math.round((save.vol ?? .8)*100);
dsVol.addEventListener('input', () => { Sound.init(); setVol(dsVol.value/100); });
dsVol.addEventListener('pointerdown', e => e.stopPropagation());
// a small card about each stall, so nobody has to leave the game to know what it is
const STALL_INFO = {
  offer: 'At Linga Bhairavi, devotees make offerings and take part in rituals that, according to Isha, support a person at every step of life. Every full moon is celebrated with an abhishekam and an offering of music and dance.',
  store: 'Isha Life is the official Isha store, with books, clothing and other products. The button opens its website in a new tab.',
  mom: 'Miracle of Mind is a free meditation app from Isha Foundation, with one 7-minute guided meditation by Sadhguru. No experience, flexibility or belief is needed: if you can sit and close your eyes, you can do it.',
  soil: 'Save Soil is a global movement started by Sadhguru to address the soil crisis. It unites people and supports leaders in making policies that increase organic matter in farm soil. You can take part by writing to your leaders.',
};
const infoBox = $('#infoBox'); let infoSt = null;
ACTIONS.stallInfo = () => {
  const st = nearStall; if (!st) return; infoSt = st;
  $('#infoTitle').textContent = tr(st.name); $('#infoText').textContent = tr(STALL_INFO[st.id] || '');
  $('#infoListen').hidden = !(st.id === 'mom' || st.id === 'soil') || !window.__tour;
  const a = $('#infoLink'); a.href = st.url; a.textContent = tr(st.btn) + ' ↗';
  infoBox.hidden = false;
};
$('#infoListen').addEventListener('click', () => { infoBox.hidden = true; Sound.init(); if (infoSt && window.__tour) __tour.aboutPlace(infoSt.id); });
$('#infoClose').addEventListener('click', () => { infoBox.hidden = true; });
infoBox.addEventListener('click', e => { if (e.target === infoBox) infoBox.hidden = true; });
window.__fb = {maskTxt, modBlock, MUTED, presence, CHANTS};
// Guru Pooja card
function gpTime(){ try { const d = new Date(); d.setHours(5, 30, 0, 0); return d.toLocaleTimeString(lang, {hour: 'numeric', minute: '2-digit'}); } catch (_) { return '5:30'; } }
ACTIONS.gpInfo = () => { const ms = Math.max(0, DS_T0 - Date.now()), h = Math.floor(ms/3600000), m = Math.floor(ms%3600000/60000);
  $('#gpNext').textContent = '⏰ ' + tr('Next Guru Pooja in {h} h {m} min', {h, m}); $('#gpBox').hidden = false; };
$('#gpGo').addEventListener('click', () => { $('#gpBox').hidden = true; const b = [...document.querySelectorAll('#tabs [data-tab]')].find(b => TABS[+b.dataset.tab].label === 'Adiyogi'); if (b) b.click(); });
$('#gpClose').addEventListener('click', () => { $('#gpBox').hidden = true; });
$('#gpBox').addEventListener('click', e => { if (e.target.id === 'gpBox') $('#gpBox').hidden = true; });
