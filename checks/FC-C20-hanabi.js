// FC-C20 同積煙火：每題 2～4 張答案一樣的卡、其他都不一樣；發射台放滿才能放煙火；煙火的火花數＝積、堆數＝有幾個；
//        錯第 1 次「再想一想」、第 2 次「幾有幾個」、第 3 次算完；看提示不說答案、不說對不對；不計時、不給獎牌、玩完蓋章；
//        「個」標輕聲、沒有「交換律」；孩子看的字都有注音；平板上不溢出、按鈕至少 44px。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]], KEY = 'syups.mulpark.v1';
const plain = function (s) { return s.replace(/[\u{E0100}-\u{E01EF}\s]/gu, ''); };
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    pg.on('pageerror', function (e) { L.fail(at + '程式錯誤 ' + e.message); });
    await pg.clock.install();
    await pg.addInitScript(function (k) { localStorage.setItem('tour.seen', '{"mulpark":1}'); if (!localStorage.getItem(k)) localStorage.setItem(k, '{"who":"pop","g":"hanabi","o":"seq","m":"ten","t":[2],"b":{"race|seq|ten|2":50},"s":{"race|7":2}}'); }, KEY);
    await pg.goto(srv.url + 'mul-park.html'); await pg.clock.runFor(500);
    const R = function (c) { return pg.evaluate(function (x) { return window.__peek(x); }, c); };
    const fb = async function () { return plain(await pg.textContent('#fb')); };
    const fits = async function (n) { const o = await pg.evaluate(function () { const s = document.querySelector('.screen.show'), v = function (e) { return e.getClientRects().length; };
      const a = [...s.querySelectorAll('button,a')].filter(function (e) { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < 0 || r.height < 44 || r.width < 44); }).map(function (e) { return e.id || e.textContent; });
      [...s.querySelectorAll('.g strong,.g small,.q,.cards button,.panel .b:not(.num)')].filter(v).forEach(function (e) { if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) a.push('字塞不下 ' + e.textContent); });
      if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) a.push('畫面要捲動'); return a; }); ok(!o.length, n + '：' + o.join('、')); };
    ok(await pg.isHidden('#rowT') && await pg.isHidden('#rowO') && await pg.isHidden('#rowM') && await pg.isVisible('#rowH'), '選了同積煙火，下面的設定沒有換'); await fits('選單');
    await pg.click('.g[data-g=race]'); ok(await pg.isVisible('#rowT') && await pg.isHidden('#rowH'), '換回賽跑，設定沒有換回來'); await fits('賽跑選單'); await pg.click('.g[data-g=hanabi]');
    ok(await R('[...new Set((JSON.stringify(TX) + JSON.stringify(PN)).match(/[㐀-鿿]/g))].filter(c => !ZY[c]).join("")') === '', '有字沒有注音');
    ok(await R('T(TX.many).includes("個" + String.fromCodePoint(0xE01E1))'), '「個」沒有標輕聲');
    ok(await R('!/交換/.test(JSON.stringify(TX))'), '出現交換律');
    /* 第一次玩才播導覽，3 步 */
    await pg.click('#goBtn'); await pg.clock.runFor(500); ok(/1 \/ 3/.test(await pg.locator('.tour-step').textContent({timeout: 3000})), '第一次玩沒有播 3 步導覽');
    await pg.clock.runFor(20000); ok(!await fb(), '導覽還開著就自動給提示'); await pg.click('.tour-btn.skip'); await pg.clock.runFor(300);
    /* 第 1 題：提示和三段答錯 */
    const idx = function (good) { return R('R.cur.cards.findIndex((c, i) => !hbCard(i).disabled && (c.a * c.b === R.cur.ans) === ' + good + ')'); };
    await fits('找卡片'); ok(await pg.isHidden('#pauseBtn') && await pg.isDisabled('#hbFire'), '還沒放滿就能放煙火，或出現暫停');
    await pg.clock.runFor(12500); ok(/有.*個/.test(await fb()), '停 12 秒沒有提示');
    await pg.click('#hbTip'); let c = await R('R.cur.cards[R.cur.tip]'), s = await fb(); ok(/再加/.test(s) && s.split(/[、，]/).indexOf(String(c.a * c.b)) < 0, '看提示把答案說出來了：' + s); await fits('看提示');
    let i = await idx(false); await pg.click('.cd1[data-i="' + i + '"]'); ok(/再想一想/.test(await fb()), '錯第 1 次的提示不對'); ok(await R('R.cur.got.length') === 0, '錯的卡也放進發射台');
    await pg.click('.cd1[data-i="' + i + '"]'); c = await R('R.cur.cards[' + i + ']'); ok(await fb() === c.a + '有' + c.b + '個，再數一數', '錯第 2 次的提示不對：' + await fb());
    await pg.click('.cd1[data-i="' + i + '"]'); ok((await fb()).endsWith('，是' + c.a * c.b) && await pg.isDisabled('.cd1[data-i="' + i + '"]') && await pg.locator('.cd1.right').count() === 1, '錯第 3 次沒有算完、收起來、指一張對的'); await fits('錯第 3 次');
    /* 兩種題組各玩完一輪 */
    for (const h of [0, 1]) {
      if (h) { await pg.click('[data-h="1"]'); await pg.click('#goBtn'); await pg.clock.runFor(300); }
      const seen = [];
      for (let n = 0; n < 6; n++) {
        const q = await R('({t: R.cur.ans, ok: R.cur.ok, cards: R.cur.cards})'), good = q.cards.filter(function (x) { return x.a * x.b === q.t; }); seen.push(q.t);
        ok(q.cards.length === 6 && good.length === q.ok && q.ok >= 2 && q.ok <= 4, '題目 ' + q.t + ' 的卡片不對');
        ok(new Set(q.cards.map(function (x) { return x.a + 'x' + x.b; })).size === 6, '題目 ' + q.t + ' 有重複的卡');
        ok(q.cards.every(function (x) { return [x.a, x.b].every(function (v) { return (h ? [2, 3, 4, 5, 6, 8, 9] : [2, 4, 5, 8]).indexOf(v) >= 0; }); }), '題目 ' + q.t + ' 用到題組外的乘法');
        while (await pg.isDisabled('#hbFire')) await pg.evaluate(function (k) { document.querySelector('.cd1[data-i="' + k + '"]').click(); }, await idx(true));     // 指出來的卡會一直動，不能等它停
        ok(await pg.locator('.tb.on').count() === q.ok, '發射台沒有放滿就能放'); if (n === 1) await fits('放滿了');
        await pg.click('#hbFire');
        const f = await pg.evaluate(function () { return [...document.querySelectorAll('.sky > g')].map(function (g) { return [g.querySelectorAll('.sk').length, g.querySelectorAll('.fw').length]; }); }), got = await R('R.cur.got');
        ok(f.length === q.ok && f.every(function (x, k) { return x[0] === q.t && x[1] === got[k].b; }), '題目 ' + q.t + ' 的火花數或堆數不對：' + JSON.stringify(f));
        ok(await pg.evaluate(function () { const v = document.querySelector('.sky').getBoundingClientRect(); return [...document.querySelectorAll('.sky .fw circle,.sky rect')].every(function (e) { const r = e.getBoundingClientRect(); return r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom; }); }), '題目 ' + q.t + ' 的煙火超出場景');
        ok(await pg.evaluate(function () { const hit = function (p, q) { return p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1; }, a = [...document.querySelectorAll('.sky > rect')].map(function (e) { return e.getBoundingClientRect(); }), d = [...document.querySelectorAll('.sk')].map(function (e) { return e.getBoundingClientRect(); }).concat(document.querySelector('#me').getBoundingClientRect()); return !a.some(function (p) { return d.some(function (q) { return hit(p, q); }); }); }), '題目 ' + q.t + ' 的標籤蓋到火花或角色');
        await fits('放煙火 ' + q.t); await pg.clock.runFor(60000); ok(await pg.isVisible('#hbNext'), '自己跳到下一題'); await pg.click('#hbNext'); await pg.clock.runFor(100);
      }
      ok(new Set(seen).size === 6, '6 題有重複的積：' + seen.join());
      ok(await pg.isVisible('#doneScr') && plain(await pg.textContent('#dAw')) === '蓋章！', '玩完沒有蓋章'); await fits('結果'); await pg.click('#change');
    }
    ok((await pg.textContent('.g[data-g=hanabi] .bd')).trim() === '2', '選單沒有顯示蓋章');
    const d = JSON.parse(await pg.evaluate(function (k) { return localStorage.getItem(k); }, KEY));
    ok(JSON.stringify(d.b) === '{"race|seq|ten|2":50}' && d.s['race|7'] === 2 && d.m === 'ten' && d.s['hanabi|2458'] === 1 && d.s['hanabi|2345689'] === 1, '紀錄不對：' + JSON.stringify(d));
    await pg.click('#goBtn'); await pg.clock.runFor(300); await pg.click('#quitBtn'); await pg.click('#quitBtn'); ok(await pg.isVisible('#menuScr'), '離開回不去選單');
    await pg.click('.g[data-g=race]'); await pg.click('[data-m=slow]'); await pg.click('#goBtn'); await pg.clock.runFor(300); ok(await pg.isVisible('#kp') && await pg.isHidden('#cards') && await pg.isVisible('#pauseBtn') && await pg.locator('#dots i').count() === 10, '玩過同積煙火後，賽跑的畫面不對');
    await pg.close();
  }));
  await b.close(); srv.close(); L.finish('FC-C20', '同積煙火（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
