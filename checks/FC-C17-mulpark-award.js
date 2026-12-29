// FC-C17 乘法遊樂場：獎牌只給「照順序＋10 題計時」，秒數門檻正確、舊的最快秒數也算；慢慢玩玩完蓋章、不出現獎牌；不照順序不給獎牌；
//        結果畫面和選單在平板上不溢出；孩子看的字都有注音；乘法分類頁收掉運動會、流星雨，但舊網址還打得開、回得來。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]], KEY = 'syups.mulpark.v1';
const plain = function (s) { return s.replace(/[\u{E0100}-\u{E01EF}\s]/gu, ''); };
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    pg.on('pageerror', function (e) { L.fail(at + '程式錯誤 ' + e.message); });
    await pg.clock.install();
    await pg.addInitScript(function (k) { localStorage.setItem('tour.seen', '{"mulpark":1}'); if (!localStorage.getItem(k)) localStorage.setItem(k, '{"who":"pop","g":"race","o":"seq","m":"ten","t":[2],"b":{"race|seq|ten|2":70,"race|seq|ten|5":70.1,"race|seq|ten|3":65,"race|seq|ten|9":55,"race|rand|ten|4":1}}'); }, KEY);
    await pg.goto(srv.url + 'mul-park.html'); await pg.clock.runFor(500);
    const R = function (c) { return pg.evaluate(function (x) { return window.__peek(x); }, c); };
    const store = async function () { return JSON.parse(await pg.evaluate(function (k) { return localStorage.getItem(k); }, KEY)); };
    const fits = async function (n) { ok(await pg.evaluate(function () { const s = document.querySelector('.screen.show'); return s.scrollHeight <= s.clientHeight + 1 && s.scrollWidth <= s.clientWidth + 1; }), n + '：畫面溢出'); };
    ok(await R('[2,5,3,9,4].map(n => myMedal("race", n)).join()') === '1,0,2,3,0', '舊紀錄算出來的獎牌不對（要 銅、無、銀、金、無）');
    ok(await pg.locator('.num .aw').count() === 3, '選單上的獎牌不是 3 面'); await fits('選單');
    /* 每題等 wait 毫秒，玩完 10 題 */
    const play = async function (g, o, m, t, wait) {
      await pg.click('.g[data-g=' + g + ']'); await pg.click('[data-m=' + m + ']'); await pg.click('[data-o=' + o + ']'); await pg.click('[data-t="' + t + '"]'); await pg.click('#goBtn'); await pg.clock.runFor(m === 'ten' ? 2300 : 200);
      for (let i = 0; i < 10; i++) { await pg.clock.runFor(wait); const a = await R('R.cur.ans');
        if (g === 'mole') await pg.evaluate(function (v) { document.querySelector('.mole[data-v="' + v + '"]').click(); }, a); else { await pg.keyboard.type(String(a)); await pg.keyboard.press('Enter'); }
        await pg.clock.runFor(1100); }
      ok(await pg.isVisible('#doneScr'), g + ' ' + m + ' 沒有玩到結果'); await fits(g + ' ' + m + ' 結果'); return plain(await pg.textContent('#dAw')); };
    let s = await play('stack', 'seq', 'ten', 6, 200);
    ok(/金牌/.test(s) && await pg.locator('#dAw .aw').count() === 1, '6 的乘法 55 秒內沒有拿到金牌：' + s); await pg.click('#change');
    s = await play('mole', 'seq', 'ten', 2, 7500); ok(/70秒內，就能拿銅牌/.test(s) && await pg.locator('#dAw .aw').count() === 0, '超過銅牌秒數的說明不對：' + s); await pg.click('#change');
    s = await play('meteor', 'rand', 'ten', 'all', 200); ok(s === '', '不照順序卻有獎牌：' + s); await pg.click('#change');
    ok(await pg.locator('.g .bd:visible,.num .aw').count() === 0, '不照順序的選單還有獎牌');
    s = await play('race', 'seq', 'slow', 7, 200); ok(s === '蓋章！', '慢慢玩沒有蓋章：' + s);
    await pg.click('#again'); await pg.click('#quitBtn'); await pg.click('#quitBtn'); ok((await store()).s['race|7'] === 1, '中途離開也蓋了章');
    s = await play('race', 'seq', 'slow', 7, 200); ok(/已經蓋了2個章/.test(s), '第 2 次蓋章次數不對：' + s); await pg.click('#change');
    ok(await pg.locator('.num .aw').count() === 1 && (await pg.textContent('.g[data-g=race] .bd')).trim() === '2', '選單沒有顯示蓋章'); await fits('有蓋章的選單');
    const d = await store(); ok(d.b['race|seq|ten|2'] === 70 && d.b['race|rand|ten|4'] === 1, '舊紀錄被改掉了');
    await pg.click('#slowHelp'); await pg.clock.runFor(500); const c = await pg.locator('.tour-modal').boundingBox(); ok(c && c.y >= 0 && c.y + c.height <= z[1], '小問號說明超出畫面');
    ok(await R('[...new Set((JSON.stringify(TX) + JSON.stringify(PN)).match(/[㐀-鿿]/g))].filter(c => !ZY[c]).join("")') === '', '有字沒有注音');
    await pg.close();
  }));
  const pg = await b.newPage(); await pg.goto(srv.url + 'cat-mul.html');
  if (await pg.locator('#mulrace,#meteor-mul').count()) L.fail('乘法分類頁還有運動會或流星雨舊卡');
  for (const u of ['mul-race.html', 'meteor-math.html?unit=mul']) {
    const r = await pg.goto(srv.url + u); if (!r.ok()) L.fail(u + ' 舊網址打不開');
    const h = await pg.evaluate(function () { return [...document.querySelectorAll('a')].map(function (a) { return a.getAttribute('href') || ''; }).filter(function (x) { return x.indexOf('cat-mul.html#') === 0; }); });
    if (!h.length || h.some(function (x) { return x !== 'cat-mul.html#mulpark'; })) L.fail(u + ' 的「回到上一頁」沒有回到乘法遊樂場那張卡：' + h.join());
  }
  await b.close(); srv.close(); L.finish('FC-C17', '乘法遊樂場的獎牌、蓋章和舊卡片（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
