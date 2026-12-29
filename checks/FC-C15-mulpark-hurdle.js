// FC-C15 乘法遊樂場：賽跑時角色平常不能碰到欄架，答對時要整隻從欄架上面跳過去；打地鼠沒有 60 秒；「題目順序」和「要計時嗎」是分開的兩排。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]];
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    await pg.addInitScript(function () { localStorage.setItem('tour.seen', '{"mulpark":1}'); });
    await pg.goto(srv.url + 'mul-park.html');
    ok(await pg.evaluate(function () { return document.querySelector('#rowM').getBoundingClientRect().top >= document.querySelector('#rowO').getBoundingClientRect().bottom && !document.querySelector('#rowO [data-m],#rowM [data-o]'); }), '題目順序和計時混在同一排');
    await pg.click('[data-m=sixty]'); await pg.click('.g[data-g=mole]'); ok(await pg.locator('[data-m=sixty]').count() === 0, '打地鼠還有 60 秒');
    await pg.click('#goBtn'); ok(await pg.evaluate(function () { return window.__peek('R.m'); }) === 'ten', '選過 60 秒再選打地鼠，還是用 60 秒開始');
    await pg.click('#quitBtn'); await pg.click('#quitBtn'); await pg.click('.g[data-g=race]'); await pg.click('[data-m=slow]'); await pg.click('#goBtn');
    /* 角色圖和每個欄架（往內縮 6px，忽略線條邊緣）有沒有疊到 */
    const hit = function () { return pg.evaluate(function () { const m = document.querySelector('#me .pal').getBoundingClientRect(); return [...document.querySelectorAll('.hd svg')].some(function (e) { const h = e.getBoundingClientRect(); return m.left + 6 < h.right && m.right - 6 > h.left && m.bottom - 6 > h.top && m.top < h.bottom; }); }); };
    for (let n = 1; n <= 3; n++) {
      ok(!await hit(), '第 ' + n + ' 題還沒答，角色就壓在欄架上');
      await pg.keyboard.type(String(2 * n)); await pg.keyboard.press('Enter');
      const bad = [], seen = await pg.evaluate(function () { const A = document.getAnimations().filter(function (a) { return a.animationName === 'leap' || (a.transitionProperty === 'transform' && a.effect.target.id === 'world'); }); A.forEach(function (a) { a.pause(); }); window.__A = A; return A.length; });
      ok(seen === 2, '答對後沒有跳起來或跑道沒有動');
      for (let t = 0; t <= 800; t += 40) { await pg.evaluate(function (x) { window.__A.forEach(function (a) { a.currentTime = Math.min(x, 799); }); }, t); if (await hit()) bad.push(t); }
      ok(!bad.length, '第 ' + n + ' 題跳的時候碰到欄架（' + bad.join('、') + ' 毫秒）');
      await pg.evaluate(function () { window.__A.forEach(function (a) { a.finish(); }); }); await pg.waitForTimeout(1100); ok(await pg.evaluate(function () { return !document.querySelector('#me').classList.contains('leap'); }), '換下一題時角色又跳了一次');
    }
    await pg.close();
  }));
  await b.close(); srv.close(); L.finish('FC-C15', '賽跑要跳過欄架、打地鼠沒有 60 秒、設定分兩排（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
