// ⚡ Rapid Fire: solo round (both ways in, scoring, coins and their cap, stamp, review, the real weekly board, the 3D board, the paused 3D view),
// then (ROOM=1) a live room between two browsers on the private test channel: invite, same cards, same scores, podium, the host leaving mid-round.
// Prints the test device ids at the end; their rows are deleted afterwards with SQL.
const { chromium } = require('playwright');
const L = process.env.L || 'en', OUT = process.env.OUT || '/tmp/claude-0/quiz/shots/'; require('fs').mkdirSync(OUT, {recursive: true});
const BASE = process.env.BASE || 'http://localhost:8768', W = +(process.env.W || 390), H = +(process.env.H || 844);
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = () => Math.random().toString(36).slice(2, 8);
const pts = (ms, st) => 100 + Math.floor(50*(15000 - Math.max(400, ms))/15000) + Math.min(50, 10*(st - 1));

async function page(b, {name, dev, room}){
  const ctx = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: +(process.env.DSF || 1)});
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.errs = errs;
  await p.addInitScript(([l, n, d]) => { localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: l, name: n, gender: 'f', coins: 0, owned: [], grand: 1})); localStorage.setItem('iy-device', d); }, [L, name, dev]);
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript'}));
  // only the quiz RPCs (and, for rooms, realtime) reach Supabase
  await p.route(/supabase\.co\//, r => { const u = r.request().url(); if (/\/rpc\/quiz_/.test(u) || (room && /realtime|supabase-js|\/websocket/.test(u))) return r.continue(); return r.abort(); });
  await p.route(/youtube|\/api\//, r => r.abort());
  await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#nameIn', {timeout: 90000}, ); await sleep(1500);
  // two software-rendered 3D views in one machine get ~1 frame a second, so the room pages start without Playwright's frame-based waits and skip drawing 3D
  await p.evaluate(n => { const i = document.querySelector('#nameIn'); i.value = n; i.dispatchEvent(new Event('input', {bubbles: true})); document.querySelector('#startForm button.primary').click(); }, name);
  await sleep(room ? 6000 : 3500);
  if (room) await p.evaluate(() => window.__hideScene('test', true));
  await p.evaluate(() => { document.querySelectorAll('#drCard, #yCard').forEach(e => e.hidden = true); window.__yatra && __yatra.closeBook && __yatra.closeBook(); });
  return p;
}
const qz = (p, f, a) => p.evaluate(f, a);
async function playCard(p, how){   // how: 'right' | 'wrong' | 'late'
  await p.waitForFunction(() => __qz.ST.view === 'card' && __qz.ST.phase === 'ask', null, {timeout: 20000});
  if (how === 'late') { await qz(p, () => { __qz.ST.el = 14950; }); await p.waitForFunction(() => __qz.ST.phase === 'rev', null, {timeout: 5000}); return; }
  await sleep(250 + Math.random()*500);
  const o = await qz(p, how => { const c = __qz.ST.op.c, n = __qz.ST.op.o.length; return how === 'right' ? c : (c + 1) % n; }, how);
  await p.click(`#qz .qz-o[data-o="${o}"]`);
}

(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const devs = [];
  if (!process.env.ROOM_ONLY) {
    const dev = 'test-qz-' + rnd() + rnd(); devs.push(dev); const name = 'QzSolo ' + rnd().slice(0, 3);
    const p = await page(b, {name, dev});
    // 1. ways in: the 🎮 Play tile …
    await p.click('#tabs [data-cat="play"]'); await sleep(400);
    const tile = await p.$('#tabs .pm-tile[data-c="play"]:has-text("Rapid Fire"), #tabs .pm-tile[data-c="play"] >> text=⚡');
    ok(!!tile, 'a ⚡ tile in the 🎮 Play menu'); if (tile) await tile.click(); await sleep(800);
    ok(await qz(p, () => !document.querySelector('#qz').hidden && __qz.ST.view === 'home'), 'the tile opens Rapid Fire'); await p.screenshot({path: OUT + L + '_01_home.png'});
    const f0 = await qz(p, () => __dbg.renderer.info.render.frame); await sleep(1000); const f1 = await qz(p, () => __dbg.renderer.info.render.frame);
    ok(f1 - f0 === 0, 'the 3D view is paused under the panel (' + (f1 - f0) + ' frames)');
    await p.keyboard.press('Escape'); await sleep(300); ok(await qz(p, () => document.querySelector('#qz').hidden), 'Esc closes it');
    // … and the button in the Social Hub
    await qz(p, () => { const P = __dbg.player; P.path = null; P.a.g.position.set(52.5, 0, 2); __dbg.refreshUI(); }); await sleep(900);
    await qz(p, () => __dbg.refreshUI());
    const hubBtn = await p.$('#secondary [data-act="qzOpen"], #primary[data-act="qzOpen"]'); ok(!!hubBtn, 'a ⚡ Rapid Fire button in the Social Hub');
    if (hubBtn) await hubBtn.click(); else await qz(p, () => __qz.open()); await sleep(600);
    // 2. a solo round: right, wrong, time running out, then all right; the score matches the formula
    await p.click('#qz [data-cat="mn"]'); await p.click('#qz [data-q="solo"]');
    await p.waitForFunction(() => __qz.ST.view === 'count', null, {timeout: 8000}); await p.screenshot({path: OUT + L + '_02_count.png'});
    const plan = ['right', 'wrong', 'late', 'right', 'right', 'right', 'wrong', 'right', 'right', 'right'];
    for (let k = 0; k < 10; k++) {
      await playCard(p, plan[k]);
      if (k === 0) { await sleep(150); await p.screenshot({path: OUT + L + '_03_card_answered.png'}); }
      await p.waitForFunction(() => __qz.ST.phase === 'rev', null, {timeout: 5000});
      if (k === 1) await p.screenshot({path: OUT + L + '_04_wrong.png'});
      if (k === 0) ok(await qz(p, () => !!document.querySelector('#qzF a[href^="https://isha.sadhguru.org/"]')), 'the reveal shows a fact with its isha.sadhguru.org source');
      if (k < 9 && k % 2) await p.click('#qz [data-q="next"]'); else if (k < 9) await p.keyboard.press('Enter'); else await p.click('#qz [data-q="next"]');
    }
    await p.waitForFunction(() => __qz.ST.view === 'end', null, {timeout: 8000});
    const r = await qz(p, () => ({ans: __qz.ST.ans, sc: __qz.ST.sc, cr: __qz.ST.cr, cat: __qz.ST.ids.every(id => id.startsWith('mn')), shown: document.querySelector('.qz-score b').dataset.v, coins: __dbg.save.coins, best: __dbg.save.qzBest, day: __dbg.save.qzDay, stamp: !!(window.__yatra && __yatra.Y().s['b-curious'])}));
    let st = 0, want = 0; r.ans.forEach(a => { st = a.ok ? st + 1 : 0; if (a.ok) want += pts(a.ms, st); });
    ok(r.ans.length === 10 && r.cr === 7 && r.sc === want && r.shown === String(want), `score ${r.sc} = formula ${want}, 7/10 correct`);
    ok(r.cat, 'all ten cards are from the chosen topic (Mantras)');
    ok(r.ans[2].ok === false && r.ans[2].ms === null, 'a card that ran out of time scores 0');
    ok(r.coins === 7 && r.day.c === 7 && r.best === r.sc, 'coins +7 (one per right answer), best saved');
    ok(r.stamp, 'the "Curious mind" stamp is in the passport');
    await p.waitForFunction(() => { const e = document.querySelector('#qzRank'); return e && e.classList.contains('ok'); }, null, {timeout: 10000}).catch(() => {});
    const rank = await qz(p, () => document.querySelector('#qzRank').textContent); console.log('board says:', rank);
    ok(await qz(p, () => document.querySelector('#qzRank').classList.contains('ok')), 'the round was saved to this week\'s board');
    await p.screenshot({path: OUT + L + '_05_end.png'});
    // 3. review
    await p.click('#qz [data-q="review"]'); await sleep(400);
    ok(await qz(p, () => document.querySelectorAll('.qz-rev li').length === 10 && document.querySelectorAll('.qz-rev li.no').length === 3), 'review lists 10 answers, 3 marked wrong');
    await p.screenshot({path: OUT + L + '_06_review.png', fullPage: false});
    // 4. the weekly board (real RPC) shows our name with the server's score
    await p.click('#qz [data-q="home"]'); await p.click('#qz [data-q="board"]'); await p.waitForFunction(() => !!document.querySelector('.qz-lb, .qz-msg'), null, {timeout: 10000});
    const row = await qz(p, n => [...document.querySelectorAll('.qz-lb li')].map(li => li.innerText.replace(/\s+/g, ' ')).find(t => t.includes(n)) || '', name);
    console.log('board row:', row); ok(row.includes(String(r.sc)), 'the board lists us with the same score');
    await p.screenshot({path: OUT + L + '_07_board.png'});
    // 5. a quick second round: keyboard answers, the 40-a-day coin cap, and the 30-second board limit
    await qz(p, () => { __dbg.save.qzDay = {d: new Date().toISOString().slice(0, 10), c: 38}; });
    await p.click('#qz [data-q="solo"]');
    for (let k = 0; k < 10; k++) { await p.waitForFunction(() => __qz.ST.view === 'card' && __qz.ST.phase === 'ask', null, {timeout: 20000});
      const c = await qz(p, () => __qz.ST.op.c); await p.keyboard.press(String(c + 1)); await p.waitForFunction(() => __qz.ST.phase === 'rev', null, {timeout: 3000}); await p.keyboard.press('Enter'); }
    await p.waitForFunction(() => __qz.ST.view === 'end', null, {timeout: 8000}); await sleep(2500);
    const r2 = await qz(p, () => ({cr: __qz.ST.cr, coins: __dbg.save.coins, day: __dbg.save.qzDay.c, rank: document.querySelector('#qzRank').textContent}));
    console.log('second round:', JSON.stringify(r2));
    ok(r2.cr === 10 && r2.coins === 9 && r2.day === 40, 'keys 1–4 answer; coins stop at 40 a day (+2 here)');
    ok(/30|۳۰/.test(r2.rank), 'a second round within 30 s is not saved to the board, and says so');
    // 6. the board in the Social Hub shows the top five
    await qz(p, () => __qz.close()); await sleep(300);
    await qz(p, () => { __qz.BD.t = 0; const P = __dbg.player; P.path = null; P.a.g.position.set(46.5, 0, -2.4); __dbg.cam.yaw = -Math.PI/2; __dbg.cam.dist = 6; __dbg.cam.pitch = .08; }); await sleep(3500);
    const bd = await qz(p, () => (__qz.BD.rows || []).map(r => r.name + ':' + r.score)); console.log('3D board:', bd.join(', '));
    ok(bd.length > 0 && bd.length <= 5, 'the 3D board in the hub shows up to five names');
    await p.screenshot({path: OUT + L + '_08_hub_board.png'});
    // 7. RTL / overflow: nothing in the panel is wider than the screen
    await qz(p, () => __qz.open()); await sleep(400);
    const over = await qz(p, () => [...document.querySelectorAll('#qz *')].filter(e => e.offsetParent && e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.qz-live,.qz-conf,.qz-bg')).map(e => e.className || e.tagName).slice(0, 5));
    ok(over.length === 0, 'nothing sticks out of the screen ' + over.join(' '));
    ok(p.errs.length === 0, 'no page errors ' + p.errs.slice(0, 3).join(' | '));
    await p.context().close();
  }

  if (process.env.ROOM || process.env.ROOM_ONLY) {
    const dA = 'test-qz-' + rnd() + rnd(), dB = 'test-qz-' + rnd() + rnd(); devs.push(dA, dB);
    const A = await page(b, {name: 'QzHost ' + rnd().slice(0, 3), dev: dA, room: 1}), B = await page(b, {name: 'QzGuest ' + rnd().slice(0, 3), dev: dB, room: 1});
    const both = async f => Promise.all([f(A), f(B)]);
    const seen = await both(p => p.waitForFunction(() => __dbg.Net.state === 'live' && __dbg.Net.remotes.size > 0, null, {timeout: 40000}).then(() => true).catch(() => false));
    ok(seen.every(Boolean), 'both browsers are live on the test channel and see each other');
    const idB = await qz(B, () => __dbg.Net.myId()), idA = await qz(A, () => __dbg.Net.myId());
    // host opens a room
    await qz(A, () => __qz.open('rooms')); await sleep(300); await A.click('#qz [data-q="create"]'); await A.waitForFunction(() => __qz.ST.view === 'lobby' && __qz.RM.amHost, null, {timeout: 8000});
    // the room shows in B's list (an ad every 4 s) …
    await qz(B, () => __qz.open('rooms'));
    const listed = await B.waitForFunction(id => !!document.querySelector(`#qz [data-join][data-host="${id}"]`), idA, {timeout: 12000}).then(() => true).catch(() => false);
    ok(listed, 'the new room appears in the other player\'s list of open rooms'); await B.screenshot({path: OUT + L + '_10_rooms.png'});
    // … the invite button shows in the host's 👥 people list, and the invite card reaches B
    ok(await qz(A, id => !!document.querySelector(`#chatPeople [data-qzinv="${id}"]`), idB), 'an ⚡ invite button next to the player in the 👥 people list');
    await qz(B, () => __qz.close());
    await A.click(`#qz [data-inv="${idB}"]`);
    const got = await B.waitForFunction(() => !document.querySelector('#qzInv').hidden, null, {timeout: 8000}).then(() => true).catch(() => false);
    ok(got, 'B gets the invitation card'); await B.screenshot({path: OUT + L + '_11_invite.png'});
    await B.click('#qzInv [data-iv="join"]');
    const joined = await A.waitForFunction(() => __qz.RM.pl.size === 2, null, {timeout: 10000}).then(() => true).catch(() => false);
    const bIn = await B.waitForFunction(() => __qz.ST.view === 'lobby' && __qz.RM.phase === 'lobby' && __qz.RM.pl.size === 2, null, {timeout: 10000}).then(() => true).catch(() => false);
    ok(joined && bIn, 'B joins; both lobbies list two players');
    await A.screenshot({path: OUT + L + '_12_lobby_host.png'});
    // play: the host answers right, the guest answers wrong (and lets one card run out)
    await A.click('#qz [data-q="start"]');
    for (let k = 0; k < 10; k++) {
      await both(p => p.waitForFunction(k => __qz.ST.view === 'card' && __qz.RM.k === k && __qz.ST.phase === 'ask', k, {timeout: 20000}));
      const [qa, qb] = await both(p => qz(p, () => document.querySelector('#qzQ').textContent + ' | ' + [...document.querySelectorAll('.qz-o span')].map(s => s.textContent).join(' / ')));
      if (k === 0) { console.log('card 1:', qa); ok(qa === qb, 'both see the same card with the options in the same order'); }
      else if (qa !== qb) ok(false, 'card ' + (k + 1) + ' differs');
      await playCard(A, 'right'); if (k !== 4) await playCard(B, 'wrong');
      if (k === 0) { await sleep(300); await B.screenshot({path: OUT + L + '_13_room_card.png'}); }
      await both(p => p.waitForFunction(() => __qz.ST.phase === 'rev', null, {timeout: 15000}));
      if (k === 0) { await sleep(300); await A.screenshot({path: OUT + L + '_14_room_reveal.png'}); }
    }
    await both(p => p.waitForFunction(() => __qz.ST.view === 'podium', null, {timeout: 15000}));
    const [pa, pb] = await both(p => qz(p, () => [...__qz.RM.pl].map(([id, v]) => id + ':' + v.shown + ':' + v.cr).sort().join(',')));
    console.log('scores A:', pa, ' B:', pb); ok(pa === pb, 'both browsers end with the same scores');
    const top = await qz(B, () => document.querySelector('.qz-pc.p1 b').textContent); ok(/QzHost/.test(top), 'the host (all right) tops the podium on the guest\'s screen');
    await sleep(1500); await A.screenshot({path: OUT + L + '_15_podium.png'});
    // next round, then the host leaves after the first card
    await A.click('#qz [data-q="again-room"]');
    await B.waitForFunction(() => __qz.ST.view === 'lobby', null, {timeout: 8000});
    await A.click('#qz [data-q="start"]');
    await both(p => p.waitForFunction(() => __qz.ST.view === 'card' && __qz.RM.k === 0, null, {timeout: 20000}));
    await playCard(B, 'right'); await qz(A, () => __qz.close());
    const left = await B.waitForFunction(() => __qz.ST.view === 'podium' && /host/i.test(document.querySelector('#qz .qz-msg') ? document.querySelector('#qz .qz-msg').textContent : ''), null, {timeout: 12000}).then(() => true).catch(() => false);
    ok(left, 'when the host leaves mid-round, the guest gets the scores so far');
    const lt = await qz(B, () => document.querySelector('#qz').innerText); const m = lt.match(/(\d+) points · 1\/10 correct/);
    ok(!!m && +m[1] > 100, 'the answer given before the host left counts on the podium too (' + (m ? m[1] : lt.slice(0, 80)) + ')'); await B.screenshot({path: OUT + L + '_16_host_left.png'});
    ok(A.errs.length === 0 && B.errs.length === 0, 'no page errors ' + A.errs.concat(B.errs).slice(0, 3).join(' | '));
  }
  console.log('DEVICES ' + devs.join(' '));
  console.log(fails.length ? `\n${fails.length} FAILED` : '\nALL OK'); await b.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
