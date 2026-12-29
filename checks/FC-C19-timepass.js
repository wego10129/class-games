// FC-C19 過了多久：塗色的格子數＝過了幾小時（幾分鐘）；沒答錯之前不能把格數寫出來；9 時到 12 時答 4 要提示「9 是起點，先不數」；
//        答錯三段提示；題目不跨 12 時、不跨整時；拖針可以走；離開按兩下；平板上不超出畫面；孩子看的字都有注音。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]];
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    pg.on('pageerror', function (e) { L.fail(at + e.message); });
    await pg.addInitScript(function () { localStorage.setItem('tour.seen', '{"timepass":1}'); });
    const R = function (c) { return pg.evaluate(function (x) { return window.__peek(x); }, c); };
    const open = async function (m, q) { await pg.goto(srv.url + 'time-pass.html' + (m ? '?mode=' + m : '')); if (q) await R('qs[0] = ' + q + ', load()'); await fits(m || '選單'); };
    const fb = async function () { return (await pg.textContent('#fb')).replace(/[\u{E0100}-\u{E01EF}\s]/gu, ''); };
    const shot = async function (n) { if (process.env.SHOT) await pg.screenshot({path: process.env.SHOT + '/p-' + n + '-' + z[0] + '.png'}); };
    const go = async function (d) { await pg.click('[data-go="' + d + '"]'); await pg.waitForFunction('window.__peek("run") === 0'); };
    const ans = async function (v) { for (const d of String(v)) await pg.click('[data-k="' + d + '"]'); await pg.click('#actBtn'); return fb(); };
    const fits = async function (n) { const o = await pg.evaluate(function () {
      const bad = [...document.querySelectorAll('.screen.show button,.screen.show a,.screen.show .fb,.screen.show .ck,.screen.show .card,.screen.show .qbar')].filter(function (e) { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1 || e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4); }).map(function (e) { return e.id || e.textContent.slice(0, 10) || e.className; });
      const h = document.querySelector('.screen.show h1'), p = document.querySelector('.screen.show .prog'), f = document.querySelector('.screen.show .foot'), a = document.querySelector('.screen.show .area');
      if (h && (h.getBoundingClientRect().height > 60 || h.scrollWidth > h.clientWidth + 2)) bad.push('標題擠到'); if (f && a && a.getBoundingClientRect().bottom > f.getBoundingClientRect().top) bad.push('操作區壓到按鈕');
      [...document.querySelectorAll('.screen.show .panel')].forEach(function (x) { const r = x.getBoundingClientRect(), y = a.getBoundingClientRect(); [...x.children].forEach(function (c) { const s = c.getBoundingClientRect(); if (s.width && (s.top < y.top - 1 || s.bottom > y.bottom + 1)) bad.push('右欄超出 ' + (c.id || '')); }); });
      const k = document.querySelector('.screen.show #f1 svg'); if (k) { const r = k.getBoundingClientRect(); if (Math.min(r.width, r.height) < 260) bad.push('鐘面太小 ' + Math.round(Math.min(r.width, r.height))); }
      return bad; });
      ok(!o.length, n + '：' + o.join('、')); };
    await open(''); await shot('menu');
    const no = await R(`[...new Set(Object.values(TX).concat(EV_H.map(e => e[0]), EV_M.map(e => e[0])).join(''))].filter(c => isHan(c) && !ZY[c]).join('')`); ok(!no, '這些字沒有注音：' + no);

    await open('hour', '{e: "運動會", s: 540, n: 3}');                                // 9 時到 12 時
    await pg.click('#actBtn'); ok(/再想一想/.test(await fb()), '沒撥好第 1 次提示不對'); await pg.click('#actBtn'); ok(/時針要走到12/.test(await fb()), '沒撥好第 2 次提示不對：' + await fb()); await pg.click('#actBtn'); ok(await R('ghost'), '沒撥好第 3 次沒有照著撥的虛線');
    await go(1); await go(1); await go(1); await go(1); ok(await R('w') === 4, '走過頭應該還能走'); await go(-1);
    const n = await pg.locator('#f1 path').count(); ok(n === 3, '塗色的大格是 ' + n + ' 格，應該 3 格'); await shot('set');
    await pg.click('#actBtn'); ok(await R('phase') === 'ask' && await pg.locator('#f1 .bdg').count() === 0 && !/3/.test(await fb()), '還沒答錯就把格數寫出來了'); await fits('回答');
    ok(/再想一想/.test(await ans(4)), '答錯第 1 次提示不對'); const h2 = await ans(4); ok(/9是起點，先不數/.test(h2), '答 4 第 2 次沒有提醒起點不數：' + h2);
    ok(await pg.locator('#f1 .bdg').count() === 3 && await pg.locator('#f1 .from').count() === 1, '第 2 次沒有標 1、2、3 和起點'); await fits('提示'); await shot('hint');
    ok(/答案是3小時/.test(await ans(5)), '答錯第 3 次沒有說答案'); ok(/答對了/.test(await ans(3)) && await R('firstTry') === 0, '照著答案做不算完成');

    await open('min', '{e: "看書", s: 610, n: 23}'); await go(5); await go(5); await go(5); await go(5); await go(1); await go(1); await go(1);
    ok(await pg.locator('#f1 path').count() === 23, '塗色的小格不是 23 格'); await fits('分鐘'); await shot('minset'); await pg.click('#actBtn'); await ans(4); ok(/1大格是5分鐘/.test(await ans(4)), '把大格當 1 分鐘沒有提醒'); await fits('分鐘提示'); await shot('min'); ok(/答對了/.test(await ans(23)), '分鐘答對沒過');

    await open('after', '{e: "電影", s: 960, n: 2}'); await go(1); await pg.click('#actBtn'); await pg.click('#actBtn'); ok(/4是起點，先不數/.test(await fb()), '幾小時後少走 1 格沒有提醒起點'); await fits('幾小時後'); await shot('after');
    const c = await pg.locator('#f1 svg').boundingBox(), k = Math.min(c.width, c.height) / 472, pos = function (h) { const a = h * Math.PI / 6; return [c.x + c.width / 2 + 80 * k * Math.sin(a), c.y + c.height / 2 - 80 * k * Math.cos(a)]; };
    await pg.mouse.move.apply(pg.mouse, pos(5)); await pg.mouse.down(); await pg.mouse.move.apply(pg.mouse, pos(5.6)); await pg.mouse.move.apply(pg.mouse, pos(6)); await pg.mouse.up(); ok(await R('w') === 2, '時針拖不動');
    await pg.click('#actBtn'); ok(/答對了！下午6時/.test(await fb()), '幾小時後答對沒過：' + await fb());
    await pg.click('#quit'); ok(await pg.isVisible('#playScr'), '離開只按一下就走了'); await fits('離開中'); await pg.click('#quit'); ok(await pg.isVisible('#menuScr'), '離開按兩下回不去選單');
    const zyBad = await R(`(() => { const c = T(TX.count), g = T(TX.t2); if (c.includes('數\u{E01E1}字')) return '數字被標成 ㄕㄨˇ ㄗˋ'; if (!g.includes('格' + '子\u{E01E1}')) return '格子沒有標輕聲 ˙ㄗ'; return ''; })()`); ok(!zyBad, zyBad);
    if (z[0] === 1180) {
      await R('err = {first: 2, count: 1}; finish()');
      ok(await pg.locator('#dTeach .tg.w').count() === 1 && await pg.locator('#dTeach .once').count() === 1, '老師卡片沒有把錯 1 次放小字、2 次以上出標籤');
      const m = await R(`(() => { for (let i = 0; i < 4000; i++) for (const m of MODES){ const a = makeSet(m); if (a.length !== 6 || new Set(a.map(x => x.e)).size !== 6) return m + ' 題數或事情重複';
        for (const x of a){ const e = x.s + x.n * (m === 'min' ? 1 : 60); if (!(x.n >= 1) || (m === 'min' ? Math.floor(x.s / 60) !== Math.floor(e / 60) || (x.n > 5 && x.n % 5 === 1) : x.s % 60 || (x.s < 720 ? e > 720 : e >= 1440 || x.s > 1380))) return m + ' ' + JSON.stringify(x); } } return ''; })()`); ok(!m, '出題不對：' + m);
    }
    await pg.close();
  }));
  await b.close(); srv.close(); L.finish('FC-C19', '過了多久的塗色、提示、出題和版面（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
