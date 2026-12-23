// The Yatra (Phase B): a new player's Day 1 from the guide to the day card, places locked until found,
// the book (Today / Passport / Map), the inner light, and a returning player who keeps every place.
// usage: BASE=http://localhost:8766 L=fa node tests/yatra.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766', L = process.env.L || 'en', OUT = (process.env.OUT || '/tmp/claude-0/yatra/') + L + '_';
require('fs').mkdirSync(require('path').dirname(OUT + 'x'), {recursive: true});
const results = []; const check = (n, ok, info) => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', n, info === undefined ? '' : JSON.stringify(info)); };
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const run = async (saveObj, fn) => {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}});
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => setInterval(() => { const c = document.querySelector('#drCard'); if (c && !c.hidden) c.hidden = true; }, 60));   // the gift card of today's date is tested in drops.js
    await p.addInitScript(s => { if (sessionStorage.getItem('t-init')) return; sessionStorage.setItem('t-init', '1'); localStorage.clear(); localStorage.setItem('isha-yatra-v2', JSON.stringify(s)); }, saveObj);
    await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort());
    await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 30000});
    await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3500);
    await p.evaluate(() => { window.__hourOv = 10.5; __adn(); const o = document.querySelector('#occBan'); if (o) o.hidden = true; });
    await fn(p); check('no page errors', !errs.length, errs); await ctx.close();
  };
  const Y = p => p.evaluate(() => JSON.parse(JSON.stringify(__yatra.Y())));
  const track = p => p.evaluate(() => document.querySelector('#yTrack').innerText.replace(/\n/g, ' | '));

  // ---- a brand-new pilgrim ----
  await run({lang: L}, async p => {
    let y = await Y(p);
    check('new player starts on Day 1 with only the entrance found', y.d === 0 && Object.keys(y.f).length <= 3 && !y.g, {found: Object.keys(y.f), g: y.g});
    console.log('tracker:', await track(p)); await p.screenshot({path: OUT + '01_start.png'});
    // the places menu: Adiyogi is not found yet, so tapping it walks instead of jumping
    await p.click('#tabs [data-cat=sacred]'); await p.waitForTimeout(300); await p.screenshot({path: OUT + '02_locked.png'});
    const before = await p.evaluate(() => { const P = __dbg.player.a.g.position; return [P.x, P.z]; });
    await p.evaluate(() => { const t = [...document.querySelectorAll('#tabs .pm-tile')].find(x => x.textContent.includes('🔱')); t.click(); });
    await p.waitForTimeout(400);
    const after = await p.evaluate(() => { const P = __dbg.player.a.g.position; return [P.x, P.z, !!(__dbg.player.path && __dbg.player.path.length)]; });
    check('an undiscovered place is walked to, not teleported to', Math.hypot(after[0] - before[0], after[1] - before[1]) < 3 && after[2], {before, after});
    await p.evaluate(() => { __dbg.player.path = null; });
    // 1. meet the guide
    await p.evaluate(() => { const g = __tour.guide, q = (g.a ? g.a.g : g.g).position, P = __dbg.player.a.g.position; P.set(q.x + 1.5, P.y, q.z + 1); });
    await p.waitForTimeout(1200); y = await Y(p); check('task: meet the Yatra Guide', !!y.t.guide, await track(p));
    // 2. whisper to Nandi (walk to Nandi: Nandi gets found on the way)
    await p.evaluate(() => { const P = __dbg.player.a.g.position; P.set(6, P.y, -8); }); await p.waitForTimeout(1500);
    await p.evaluate(() => __dbg.ACTIONS.whisper()); await p.waitForTimeout(1500);
    y = await Y(p); check('task: whisper to Nandi gives a passport moment', !!y.t.nandi && !!y.s['m-wish'] && !!y.f.nandi, {t: Object.keys(y.t), s: Object.keys(y.s)});
    await p.screenshot({path: OUT + '03_waypoint.png'});
    // 3. inside the Dhyanalinga (the user's report: the marker pointed back out, and the timer didn't move while standing)
    await p.evaluate(() => { const P = __dbg.player.a.g.position; P.set(0, P.y, -30); __dbg.cam.yaw = 0; }); await p.waitForTimeout(1500);
    const inside = await p.evaluate(() => ({zone: __dbg.zone(), wp: document.querySelector('#yWp').hidden, track: document.querySelector('#yTrack').innerText.replace(/\n/g, ' | '), glow: !!document.querySelector('#primary.y-glow[data-act="sitDhyana"]')}));
    check('inside the dome: no marker pointing out, a hint to sit, the Sit button glows', inside.zone === 'dhyana' && inside.wp && /👉/.test(inside.track) && inside.glow, inside);
    await p.screenshot({path: OUT + '03b_dome.png'});
    await p.evaluate(() => __dbg.ACTIONS.sitDhyana()); await p.waitForFunction(() => __dbg.player.sitting, null, {timeout: 20000}).catch(() => {});
    const s0 = await p.evaluate(() => __yatra.Y().sit.dhyana || 0); await p.waitForTimeout(3000); const s1 = await p.evaluate(() => __yatra.Y().sit.dhyana || 0);
    check('seated on a cushion: the timer runs', s1 - s0 > 1.5, {s0, s1, track: await track(p)});
    await p.screenshot({path: OUT + '03c_sitting.png'});
    // walking out of the dome works
    await p.evaluate(() => { __dbg.player.sitting && __dbg.ACTIONS.stand && __dbg.ACTIONS.stand(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { const P = __dbg.player.a.g.position; P.set(0, P.y, -30); __dbg.cam.yaw = 0; });
    await p.keyboard.down('KeyS'); await p.waitForFunction(() => __dbg.player.a.g.position.z > -21, null, {timeout: 60000}).catch(() => {}); await p.keyboard.up('KeyS');
    const out = await p.evaluate(() => [+__dbg.player.a.g.position.z.toFixed(1), __dbg.zone()]);
    check('pulling back from inside the dome (toward the camera) leads out through the door', out[0] > -21, out);
    // "Show me the way" from outside ends seated inside
    await p.evaluate(() => { __yatra.openBook('today'); }); await p.waitForTimeout(300);
    await p.click('#yBook [data-y=way][data-id=dhyana]'); await p.waitForFunction(() => __dbg.player.sitting, null, {timeout: 30000}).catch(() => {});
    check('Show me the way on a sitting task walks in and sits', await p.evaluate(() => !!__dbg.player.sitting && __dbg.zone() === 'dhyana'), await p.evaluate(() => [__dbg.zone(), __dbg.player.a.g.position.z.toFixed(1)]));
    // 3. sit in the Dhyanalinga (time is added up while sitting)
    await p.evaluate(() => { const Yy = __yatra.Y(); Yy.sit.dhyana = (Yy.base.dhyana || 0) + 61; }); await p.waitForTimeout(800);
    y = await Y(p); check('task: sit in silence (1 min)', !!y.t.dhyana, {sit: y.sit, base: y.base});
    // 4. bow to Adiyogi → the day is done
    await p.evaluate(() => { const P = __dbg.player.a.g.position; P.set(0, P.y, 50); }); await p.waitForTimeout(1200);
    await p.evaluate(() => __dbg.ACTIONS.adiNamaskar()); await p.waitForTimeout(2600);
    y = await Y(p); const cardTxt = await p.evaluate(() => { const c = document.querySelector('#yCard'); return c && !c.hidden ? c.innerText.replace(/\n+/g, ' | ') : ''; });
    check('Day 1 complete: card, gift, Day 2 opens', y.d === 1 && !!cardTxt && (await p.evaluate(() => __dbg.save.owned || [])).includes('acc1'), {d: y.d, cardTxt});
    await p.screenshot({path: OUT + '04_daycard.png'});
    await p.click('#yCard [data-y=ok]'); await p.waitForTimeout(600); await p.screenshot({path: OUT + '05_today.png'});
    const today = await p.evaluate(() => document.querySelector('#yBody').innerText.replace(/\n+/g, ' | ').slice(0, 300)); console.log('today:', today);
    await p.click('#yBook [data-ytab=passport]'); await p.waitForTimeout(300); await p.screenshot({path: OUT + '06_passport.png'});
    await p.click('#yBook [data-ytab=map]'); await p.waitForTimeout(300); await p.screenshot({path: OUT + '07_map.png'});
    // map: a found place travels, an unfound one walks
    await p.evaluate(() => document.querySelector('#yBook .y-m.on[data-id="nandi"]').dispatchEvent(new MouseEvent('click', {bubbles: true}))); await p.waitForTimeout(600);
    const at = await p.evaluate(() => { const P = __dbg.player.a.g.position; return [+P.x.toFixed(1), +P.z.toFixed(1), document.querySelector('#yBook').hidden]; });
    check('map: tapping a found place goes there', Math.hypot(at[0] - 7.5, at[1] + 9) < 2 && at[2], at);
    const L1 = await p.evaluate(() => __yatra.lightLevel()); check('inner light has grown', L1 > 1, L1);
    await p.evaluate(() => { __dbg.cam.yaw = Math.PI; __dbg.cam.dist = 4.5; __dbg.cam.pitch = .1; window.__hourOv = 20; __adn(); }); await p.waitForTimeout(1500); await p.screenshot({path: OUT + '08_light.png'});
    // progress survives a reload
    await p.reload(); await p.waitForSelector('#startForm button.primary'); await p.click('#startForm button.primary'); await p.waitForTimeout(3000);
    y = await Y(p); check('progress is saved', y.d === 1 && !!y.s['m-wish'], {d: y.d});
  });

  // ---- a returning player from before the Yatra keeps every place ----
  await run({lang: L, name: 'Arjun', gender: 'm', coins: 120, lamps: 4, medSec: 900}, async p => {
    const y = await Y(p); const locked = await p.evaluate(() => document.querySelectorAll('#tabs .pm-tile.y-lock').length);
    check('returning player: every place already on the map', y.g === 1 && locked === 0 && Object.keys(y.f).length >= 20, {g: y.g, found: Object.keys(y.f).length, locked});
  });
  await b.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
