// The 30-day drops: date gating for every day, each week-1 feature's entry point, spots on walkable ground, no page errors
const { chromium } = require('playwright');
const L = process.env.L || 'en', OUT = process.env.OUT || '/tmp/claude-0/drops/'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: +(process.env.W || 390), height: +(process.env.H || 844)}, deviceScaleFactor: +(process.env.DSF || 1)});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => { localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: l, name: 'Meera', gender: 'f', coins: 50, owned: [], grand: 1})); localStorage.removeItem('isha-yatra-kolam'); window.__dropDate = '2026-12-09'; }, L);
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript' }));
  await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
  await p.goto((process.env.BASE || 'http://localhost:8767') + '/' + (process.env.REC || 'index-rec.html')); await p.waitForTimeout(2500);
  await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3500);
  const shot = n => p.screenshot({path: OUT + L + '_' + n + '.png'});
  const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
  // a new date shows the day card once; mark it seen so it doesn't sit over the next check (section 3 tests the card itself)
  const setDate = d => p.evaluate(d => { __drops.setDate(d); const s = __dbg.save; s.drops = s.drops || {}; s.drops.day = d; const c = document.querySelector('#drCard'); if (c) c.hidden = true; }, d);
  const tp = (x, z, yaw) => p.evaluate(([x, z, yaw]) => { const P = __dbg.player; P.path = null; P.a.g.position.set(x, 0, z); if (yaw != null) __dbg.cam.yaw = yaw; }, [x, z, yaw]);
  const closeCards = () => p.evaluate(() => { document.querySelectorAll('#drCard, #yCard').forEach(e => e.hidden = true); window.__yatra && __yatra.closeBook && __yatra.closeBook(); });

  // 1. gating: before Dec 10 nothing is open; on day n exactly the drops up to n (7 in week 1, the rest stay a surprise)
  await setDate('2026-12-09');
  ok(await p.evaluate(() => __drops.DROPS.every(d => !__drops.isOpen(d.id))), 'Dec 9: nothing open');
  ok(await p.evaluate(() => !__dropOpen('lfs2') && __lfs.lvOpen(2) === false), 'Dec 9: arcade level 2 locked');
  const gate = await p.evaluate(() => { const bad = []; for (let i = 0; i < 32; i++) { const t = new Date(Date.UTC(2026, 11, 10 + i)).toISOString().slice(0, 10); __drops.setDate(t);
      const open = __drops.DROPS.filter(d => __drops.isOpen(d.id)).length, want = Math.min(i + 1, 7); if (open !== want) bad.push(t + ':' + open + '/' + want);
      if (__drops.DROPS.some(d => __drops.isOpen(d.id) && d.date > t)) bad.push(t + ':future'); } return bad; });
  ok(gate.length === 0, '30 days gate correctly ' + gate.join(' '));
  ok(await p.evaluate(() => { __drops.setDate('2026-12-14'); return __drops.dayIdx() === 4; }), 'dayIdx on Dec 14 is 4');

  // 2. the spots: nothing inside a collider, a pool or the dome
  const spots = await p.evaluate(() => __drops.spots()); if (process.env.SPOTS_ONLY) { spots.forEach(s => console.log(JSON.stringify(s))); await b.close(); return; }
  // the priest stands inside the shrine on purpose (on its platform), so only the others are checked against colliders
  for (const s of spots) ok((s.moved < .05 || s.n === 'aratiPriest') && !s.pool && !s.dome, `spot ${s.n} (${s.x}, ${s.z}) clear · zone ${s.zone}${s.moved ? ' · pushed ' + s.moved + ' m to (' + s.rx + ', ' + s.rz + ') by ' + JSON.stringify(s.hit) : ''}`);

  // 3. day card and calendar (Dec 12, a fresh save sees the card once)
  await p.evaluate(() => { __dbg.save.drops = {}; __drops.setDate('2026-12-12'); }); await p.waitForTimeout(4000);
  const card = await p.evaluate(() => { const c = document.querySelector('#drCard'); return c && !c.hidden ? c.innerText.replace(/\s+/g, ' ') : ''; });
  console.log('card:', card); ok(await p.evaluate(() => { const g = document.querySelector('#drCard:not([hidden]) [data-dc=go]'); return !!g && g.dataset.id === 'lfs2'; }) && /[3۳३৩૩]/.test(card), 'day card shows on Dec 12'); await shot('01_card');
  await closeCards(); await p.evaluate(() => __drops.openCal()); await p.waitForTimeout(700);
  const cal = await p.evaluate(() => ({cells: document.querySelectorAll('.dr-cell').length, open: document.querySelectorAll('.dr-cell.open').length, today: document.querySelectorAll('.dr-cell.today').length, tab: !!document.querySelector('[data-ytab="drops"]')}));
  console.log('calendar', JSON.stringify(cal)); ok(cal.cells === 30 && cal.open === 3 && cal.today === 1 && cal.tab, 'calendar tab: 30 cells, 3 open, today glows'); await shot('02_calendar');
  await closeCards();

  // 4. talk to a pilgrim (Dec 10)
  await setDate('2026-12-10'); await p.evaluate(() => { window.__hourOv = 10.5; window.__adn && __adn(); });
  const talk = await p.evaluate(async () => { const pp = __dbg.player.a.g.position; const n = __dbg.npcs.filter(n => n.a.g.visible !== false).sort((a, b) => a.a.g.position.distanceTo(pp) - b.a.g.position.distanceTo(pp))[0];
    const q = n.a.g.position; pp.set(q.x + 1.4, 0, q.z + 1.4); await new Promise(r => setTimeout(r, 400)); __drops.talkTo(n); await new Promise(r => setTimeout(r, 900));
    const bb = document.querySelector('.dr-bub'); return {vis: !!bb && !bb.hidden, txt: bb ? bb.innerText.replace(/\s+/g, ' ') : ''}; });
  console.log('bubble:', talk.txt); ok(talk.vis && talk.txt.length > 8, 'tap-to-talk shows a speech bubble'); await shot('03_talk');

  // 5. arati at 6:33 AM (Dec 11)
  await setDate('2026-12-11'); await p.evaluate(() => { window.__hourOv = 6.55; window.__adn && __adn(); }); await p.waitForTimeout(2500);
  const ar = await p.evaluate(() => ({on: __drops.AR.on, now: __drops.aratiNow(), pr: !!(__drops.AR.pr && __drops.AR.pr.g.visible), devs: __drops.AR.devs.filter(a => a.g.visible).length, gather: (document.querySelector('#yBook') || {}).innerText || ''}));
  ok(ar.now && ar.on && ar.pr && ar.devs === 4, 'arati at 6:33: priest + 4 devotees ' + JSON.stringify({on: ar.on, pr: ar.pr, devs: ar.devs}));
  await tp(-30 + 8, -6 + 2.5, -Math.PI/2 + .35); await p.evaluate(() => { __dbg.cam.dist = 7; __dbg.cam.pitch = .18; }); await p.waitForTimeout(1500);
  const ui = await p.evaluate(() => { __dbg.refreshUI(); return {txt: document.querySelector('.actions').innerText.replace(/\n/g, ' | '), acts: [...document.querySelectorAll('.actions [data-act]')].filter(b => !b.hidden).map(b => b.dataset.act)}; }); console.log('arati ui:', ui.txt);
  ok(ui.acts.includes('drArati'), 'join-the-arati button near Kalabhairava'); await shot('04_arati');
  await p.evaluate(() => { window.__hourOv = 9; window.__adn && __adn(); }); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !__drops.AR.on && !__drops.AR.pr.g.visible), 'arati ends after 8 minutes');

  // 6. photo mode (Dec 13)
  await setDate('2026-12-13'); await p.evaluate(() => { window.__hourOv = 17.4; window.__adn && __adn(); }); await tp(0, 60, Math.PI); await p.waitForTimeout(1600);
  ok(await p.evaluate(() => !document.querySelector('#drPhChip').hidden), 'photo chip appears on Dec 13');
  await p.click('#moreBtn'); await p.click('#drPhChip'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.body.classList.contains('dr-photo') && !document.querySelector('#drPh').hidden), 'photo mode hides the HUD');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#toast')).visibility === 'hidden'), 'tips stay hidden in photo mode');
  await p.waitForTimeout(1200); const tags = await p.evaluate(() => (() => { let n = 0; __dbg.scene.traverse(o => { if (o.isSprite && o.material.map && o.material.map.image && o.material.map.image.width === 320 && o.material.map.image.height === 72) { let v = true, q = o; while (q) { if (!q.visible) { v = false; break; } q = q.parent; } if (v) n++; } }); return n; })()); ok(tags === 0, 'photo mode hides every name tag (' + tags + ' shown)'); await shot('05_photo_mode');
  await p.click('#drPh [data-f="dawn"]'); await p.click('#drPh [data-ph="snap"]'); await p.waitForTimeout(1500);
  const ph = await p.evaluate(async () => { const box = document.querySelector('#photoBox'), img = box && box.querySelector('img'); let wh = null;
    if (img && img.src) { const i = new Image(); i.src = img.src; await i.decode().catch(() => {}); wh = [i.naturalWidth, i.naturalHeight]; } return {vis: box && !box.hidden, wh, name: window.__photoName}; });
  console.log('photo', JSON.stringify(ph)); ok(ph.vis && ph.name === 'isha-yatra-photo.jpg' && (!ph.wh || (ph.wh[0] === 1080 && ph.wh[1] === 1350)), 'snap makes a 1080×1350 photo'); await shot('06_photo');
  await p.evaluate(() => { const box = document.querySelector('#photoBox'); if (box) box.hidden = true; __drops.phExit(); });
  await p.waitForTimeout(800); const tags2 = await p.evaluate(() => (() => { let n = 0; __dbg.scene.traverse(o => { if (o.isSprite && o.material.map && o.material.map.image && o.material.map.image.width === 320 && o.material.map.image.height === 72) { let v = true, q = o; while (q) { if (!q.visible) { v = false; break; } q = q.parent; } if (v) n++; } }); return n; })()); ok(tags2 > 3, 'name tags come back after photo mode (' + tags2 + ')');

  // 7. pilgrims (Dec 14): Lakshmi's slipper errand end to end
  await setDate('2026-12-14'); await p.waitForTimeout(1500);
  const pil = await p.evaluate(() => __drops.PIL.length); ok(pil === 7, '7 named pilgrims appear (' + pil + ')');
  const c0 = await p.evaluate(() => __dbg.save.coins);
  await p.evaluate(async () => { const o = __drops.PIL.find(o => o.d.id === 'lakshmi'), q = o.a.g.position, pp = __dbg.player.a.g.position; pp.set(q.x + 1.3, 0, q.z + 1.3); __dbg.cam.yaw = Math.atan2(1.3, 1.3); await new Promise(r => setTimeout(r, 500)); __drops.talkTo(o); });
  await p.waitForTimeout(1200); await shot('07_pilgrim_ask');
  ok(await p.evaluate(() => __drops.qst('lakshmi').s === 1 && !document.querySelector('#drQ').hidden), 'errand starts and the quest chip shows');
  await tp(5.0, -2.2 + .6); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!__drops.qst('lakshmi').it), 'the slipper is picked up');
  await p.evaluate(async () => { const o = __drops.PIL.find(o => o.d.id === 'lakshmi'), q = o.a.g.position; __dbg.player.a.g.position.set(q.x + 1.3, 0, q.z + 1.3); await new Promise(r => setTimeout(r, 500)); __drops.talkTo(o); });
  await p.waitForTimeout(800);
  const c1 = await p.evaluate(() => __dbg.save.coins); ok(c1 === c0 + 6 && await p.evaluate(() => __drops.qst('lakshmi').s === 2), `errand done, +6 coins (${c0} → ${c1})`); await shot('08_pilgrim_thanks');

  // 8. Velliangiri events (Dec 15): 40 trips all plan 2–3 events on the trail, away from the old monkey/tiger spots
  await setDate('2026-12-15');
  const ve = await p.evaluate(() => { const V = window.__vy; if (!V) return {err: 'no __vy'}; const bad = [], kinds = {}; const n0 = V.VYS.tripN;
    for (let n = 1; n <= 40; n++) { V.VYS.tripN = n; __drops.vePlan(); const ev = __drops.VE.ev; ev.forEach(e => kinds[e.k] = (kinds[e.k] || 0) + 1);
      if (ev.length < 2 || ev.length > 3 || ev.some(e => !(e.s > V.VY.BASE_S && e.s < V.VY.LEN))) bad.push(n); }
    V.VYS.tripN = n0; return {bad, kinds}; });
  console.log('vy events', JSON.stringify(ve)); ok(ve.bad && ve.bad.length === 0, 'every trip plans 2–3 events on the trail');

  // 9. kolam (Dec 16, dawn)
  await setDate('2026-12-16'); await p.evaluate(() => { window.__hourOv = 6.2; window.__adn && __adn(); }); await tp(-4.9, 32.3, 0); await p.waitForTimeout(1500);
  const kui = await p.evaluate(() => { __dbg.refreshUI(); return {txt: document.querySelector('.actions').innerText.replace(/\n/g, ' | '), acts: [...document.querySelectorAll('.actions [data-act]')].filter(b => !b.hidden).map(b => b.dataset.act)}; }); console.log('kolam ui:', kui.txt);
  ok(kui.acts.includes('drKolam'), 'kolam button at the spot');
  await p.evaluate(() => __drops.koOpen()); await p.waitForTimeout(600);
  const cvb = await p.evaluate(() => { const c = document.querySelector('#drKo canvas'); const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  await p.mouse.move(cvb[0] + cvb[2]*.3, cvb[1] + cvb[3]*.3); await p.mouse.down();
  for (let i = 0; i <= 24; i++) { const a = i/24*Math.PI*2; await p.mouse.move(cvb[0] + cvb[2]*(.5 + .22*Math.cos(a)), cvb[1] + cvb[3]*(.5 + .22*Math.sin(a))); }
  await p.mouse.up(); await shot('09_kolam_editor');
  await p.evaluate(() => { const d = [...document.querySelectorAll('#drKo button')].find(b => /done|✓/i.test(b.textContent) || b.dataset.k === 'done'); d && d.click(); }); await p.waitForTimeout(800);
  const ko = await p.evaluate(() => { let s = null; try { s = JSON.parse(localStorage.getItem('isha-yatra-kolam')); } catch (_) {} return {strokes: s && s.s && s.s.length, mesh: !!(__drops.KO.mesh && __drops.KO.mesh.visible), dawn: __dbg.save.drops.dawnKolam}; });
  console.log('kolam', JSON.stringify(ko)); ok(ko.strokes > 0 && ko.mesh, 'kolam saved on this device and drawn on the ground');
  await p.evaluate(() => { __dbg.cam.yaw = 0; __dbg.cam.pitch = .55; __dbg.cam.dist = 5; }); await p.waitForTimeout(1200); await shot('10_kolam_ground');

  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 5)));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL OK'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
