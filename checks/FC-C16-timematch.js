// FC-C16 時鐘配對：答錯第 1 次「再想一想」、第 2 次提示、第 3 次說答案；連連看可以點也可以用手指拉線；
//        長針真的拖得動、繞過 12 時針會跟著進 1 時；每一題只有一個正確答案；平板上按鈕不能超出畫面、標題不換行；離開要按兩下；給孩子看的字都要有注音。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]];
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    pg.on('pageerror', function (e) { L.fail(at + e.message); });
    await pg.addInitScript(function () { localStorage.setItem('tour.seen', '{"timematch-link":1,"timematch-dial":1,"timematch-more":1}'); });
    const open = async function (q) { await pg.goto(srv.url + 'time-match.html' + q); await fits(q || '選單'); };
    const R = function (c) { return pg.evaluate(function (x) { return window.__peek(x); }, c); };
    const fb = async function () { return (await pg.textContent('#fb')).replace(/[\u{E0100}-\u{E01EF}\s]/gu, ''); };
    const fits = async function (n) { const o = await pg.evaluate(function () {
      const bad = [...document.querySelectorAll('.screen.show button,.screen.show a,.screen.show .fb')].filter(function (e) { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1 || e.scrollWidth > e.clientWidth + 2); }).map(function (e) { return e.textContent.slice(0, 12) || e.className; });
      const h = document.querySelector('.screen.show h1'); if (h && h.getBoundingClientRect().height > 60) bad.push('標題換行');
      const p = document.querySelector('.screen.show .prog'); if (h && p && h.offsetWidth && p.offsetWidth && (h.scrollWidth > h.clientWidth + 2 || h.getBoundingClientRect().left + h.scrollWidth > p.getBoundingClientRect().left + 1)) bad.push('標題壓到題數');
      return bad; });
      ok(!o.length, n + ' 超出畫面：' + o.join('、')); };
    const mid = async function (s) { const r = await pg.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2, Math.min(r.width, r.height)]; };
    await open('');
    const no = await R(`[...new Set(Object.values(TX).join('') + [...document.querySelectorAll('.zyt')].map(e => e.textContent).join(''))].filter(c => isHan(c) && !ZY[c]).join('')`);
    ok(!no, '這些字沒有注音：' + no);
    for (const w of ['dig', 'txt', 'all']) {                                         // 連連看：三次提示、點選、拉線
      await open('?mode=link&level=3&with=' + w); const o = w === 'txt' ? 't' : 'd', t = [];
      await pg.click('[data-k=c0]');
      for (let i = 0; i < 3; i++) { await pg.click('[data-k=' + o + '1]'); t.push(await fb()); }
      ok(/再想一想/.test(t[0]) && !/答案|再想/.test(t[1]) && t[1].length <= 14 && /答案是/.test(t[2]), w + ' 三次提示不對：' + t.join('｜'));
      ok(await pg.locator('[data-k=' + o + '0].guide').count() === 1, w + ' 第 3 次沒有標出答案');
      const p = await mid('[data-k=c1]'), d = await mid('[data-k=' + o + '1]');
      await pg.mouse.move(p[0], p[1]); await pg.mouse.down(); await pg.mouse.move(d[0], d[1], {steps: 4}); await pg.mouse.up();
      ok(await R('left["' + o + '1"]') === 0, w + ' 用手指拉線連不起來');
    }
    await open('?mode=dial&level=3'); await R('qs[0] = {h: 5, m: 17}, tot = 50, load()'); await fits('撥時鐘');       // 0:50 → 拖長針過 12 到 10 分＝1:10
    const c = await mid('#dial'), k = c[2] / 400, pos = function (m, r) { const a = m * 6 * Math.PI / 180; return [c[0] + r * k * Math.sin(a), c[1] - r * k * Math.cos(a)]; };
    await pg.mouse.move.apply(pg.mouse, pos(50, 110)); await pg.mouse.down(); for (let m = 52; m <= 70; m += 3) await pg.mouse.move.apply(pg.mouse, pos(m, 110)); await pg.mouse.up();
    ok(await R('tot') === 70, '長針繞過 12，短針沒有跟著進 1 時（' + await R('tot') + '）');
    const t2 = []; for (let i = 0; i < 3; i++) { await pg.click('#actBtn'); t2.push(await fb()); }
    ok(/再想一想/.test(t2[0]) && /長針過3，再走2小格/.test(t2[1]) && /照著撥/.test(t2[2]) && await R('!!ghost'), '撥時鐘三次提示不對：' + t2.join('｜'));
    await open('?mode=more&level=2'); const bad = await R('qs[0].set.map((c, i) => c.h === qs[0].h && c.m ? -1 : i).filter(i => i >= 0)');
    await pg.click('.c[data-i="' + bad[0] + '"]'); ok(/再想一想/.test(await fb()), '幾點多第 1 次提示不對'); await pg.click('.c[data-i="' + bad[1] + '"]'); ok(await pg.locator('.c.guide').count() === 1, '幾點多第 2 次沒有標出答案');
    await pg.click('#quit'); ok(await pg.isVisible('#playScr'), '離開只按一下就走了'); await fits('幾點多離開中'); await pg.click('#quit'); ok(await pg.isVisible('#menuScr'), '離開按兩下回不去選單');
    if (z[0] === 1180) { const m = await R(`(() => { for (let n = 0; n < 6000; n++) { const lv = n % 3 + 1, h = n % 12 + 1, t = trio(h, lv), x = moreQ(h, lv), s = a => a.map(q => q.h + ':' + q.m);
        if (t.length !== 3 || new Set(s(t)).size !== 3 || t.some(q => q.m > 59 || q.h < 1 || q.h > 12 || !okLv(q, lv))) return '連連看 ' + lv + ' ' + s(t);
        const ans = x.set.find(q => q.h === h && q.m > 0);
        if (x.set.length !== 3 || new Set(s(x.set)).size !== 3 || x.set.filter(q => q.h === h && q.m > 0).length !== 1 || x.set.some(q => q.m > 59 || !okLv(q, lv)) || (ans.m < 5 && x.set.some(q => q.h === h && q.m === 0))) return '幾點多 ' + lv + ' ' + h + '｜' + s(x.set); } return ''; })()`);
      ok(!m, '出題不對：' + m); }
    await pg.close();
  }));
  await b.close(); srv.close(); L.finish('FC-C16', '時鐘配對的提示、拉線、撥針、出題和版面（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
