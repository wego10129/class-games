// FC-C14 乘法遊樂場：錯第 1 次「再想一想」、第 2 次連加提示、第 3 次說答案；地鼠不會自己下去；慢慢玩停 12 秒自動給提示；
//        暫停時時間停住；按「全選」自動換成不照順序；四種玩法在平板上按鈕不能超出畫面。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]];
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    await pg.clock.install(); await pg.addInitScript(function () { localStorage.setItem('tour.seen', '{"mulpark":1}'); });
    await pg.goto(srv.url + 'mul-park.html'); await pg.clock.runFor(500);
    const R = function (c) { return pg.evaluate(function (x) { return window.__peek(x); }, c); };
    const fits = async function (n) { const o = await pg.evaluate(function () { return [...document.querySelectorAll('.screen.show button,.screen.show a')].filter(function (e) { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < 0 || (!e.closest('.scene') && r.height < 44)); }).map(function (e) { return e.id || e.textContent; }); }); ok(!o.length, n + '：按鈕超出畫面或太小 ' + o.join('、')); };
    await fits('選單');
    await pg.click('[data-t=all]'); ok(await R('P.o') === 'rand', '按全選沒有換成不照順序');
    await pg.click('[data-o=seq]'); ok(await R('P.t.length') === 1, '照順序要一次只練一個乘法');
    await pg.click('[data-t="6"]');
    for (const g of ['race', 'stack', 'meteor', 'mole']) {
      await pg.click('.g[data-g=' + g + ']'); await pg.click('#goBtn'); await pg.clock.runFor(1000); await fits(g);
      const miss = async function () { const a = await R('R.cur.ans');
        if (g === 'mole') await pg.evaluate(function (v) { [...document.querySelectorAll('.mole:not(.gone)')].find(function (m) { return +m.dataset.v !== v; }).click(); }, a);
        else { await pg.click('.key[data-k="1"]'); await pg.click('.key[data-k=ok]'); }
        await pg.clock.runFor(500); return pg.textContent('#fb'); };
      const t = [await miss(), await miss(), await miss()].map(function (s) { return s.replace(/[\u{E0100}-\u{E01EF}\s]/gu, ''); });
      ok(/再想一想/.test(t[0]) && /份/.test(t[1]) && /答案是6/.test(t[2]), g + ' 答錯三次的提示不對：' + t.join('｜'));
      if (g === 'mole') { await pg.clock.runFor(30000); ok(await pg.evaluate(function () { return document.querySelectorAll('.mole:not(.gone)').length; }) === 1, '地鼠自己不見了'); }
      await pg.click('#quitBtn'); ok(await pg.isVisible('#playScr'), '離開只按一下就走了'); await pg.click('#quitBtn'); ok(await pg.isVisible('#menuScr'), '離開按兩下回不去選單');
    }
    await pg.click('.g[data-g=race]'); await pg.click('#goBtn'); await pg.clock.runFor(500);
    await pg.click('.key[data-k="6"]'); await pg.click('.key[data-k=ok]'); await pg.clock.runFor(1000);
    for (let i = 0; i < 2; i++) { await pg.click('.key[data-k="1"]'); await pg.click('.key[data-k=ok]'); await pg.clock.runFor(200); }
    ok(/6×1.*6.*再.*加.*6/.test(await pg.textContent('#fb')), '第 2 題的連加提示不對'); await pg.click('#quitBtn'); await pg.click('#quitBtn');
    await pg.click('.g[data-g=race]'); await pg.click('#goBtn'); await pg.clock.runFor(13000); ok(/on/.test(await pg.getAttribute('#fb', 'class')), '慢慢玩停 12 秒沒有出現提示');
    await pg.click('#pauseBtn'); const t0 = await R('R.t'); await pg.clock.runFor(5000); ok(await R('R.t') === t0, '暫停時時間還在走');
    await pg.click('#resume'); ok(await R('R.cd') === true && (await pg.textContent('#ov .cd')).trim() === '3', '暫停回來沒有倒數 3 秒');
    await pg.clock.runFor(2500); ok(await R('R.cd') === true && await R('R.t') === t0, '倒數 3 秒還沒結束就開始計時');
    await pg.clock.runFor(1000); ok(await R('R.cd') === false, '倒數 3 秒後沒有恢復作答');
    await pg.click('#quitBtn'); await pg.click('#quitBtn');
    await pg.click('.g[data-g=stack]'); await pg.click('[data-m=ten]'); await pg.click('#goBtn'); await pg.clock.runFor(2500);
    await pg.evaluate(function () { document.querySelector('#hud').textContent = '123.4'; }); await pg.click('#quitBtn'); await fits('疊疊樂十題計時離開中');
    await pg.close();
  }));
  await b.close(); srv.close(); L.finish('FC-C14', '乘法遊樂場的提示、暫停、離開和版面（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
