// FC-C6 換學生：device.html 清除後，學生的紀錄一筆不留、老師的設定和同網域其他網站的紀錄還在，誤清可以復原；
//       工廠離開再回來，角色和收集到的卡片還在；慢慢跑停住 12 秒會給提示、畫面沒有計時和獎牌。
const L = require('./lib'), G = require('./play');
(async function () {
  const srv = await G.serve(), b = await L.launch(), ctx = await b.newContext({viewport: {width: 1024, height: 768}});
  await ctx.route(function (u) { return u.hostname !== '127.0.0.1'; }, function (r) { r.abort(); });
  const pg = await ctx.newPage(), ok = function (name, v) { if (!v) L.fail(name); };
  pg.setDefaultTimeout(6000); pg.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
  const keys = function () { return pg.evaluate(function () { return Object.keys(localStorage).sort().join(); }); };
  const tap = function (s) { return pg.locator(s).first().click(); };
  try {
    /* 工廠：選角色 → 收集一張 → 離開 → 重新整理 → 接著玩 */
    await pg.goto(srv.url + 'make10.html?level=5');
    await tap('#goStart'); ok('可以選 8 隻角色', await pg.locator('.hero-pk').count() === 8);
    await tap('.hero-pk[data-i="2"]'); await tap('.card[data-n="3"]'); await tap('.num[data-k="7"]');
    await pg.waitForFunction(function () { return localStorage.getItem('syups.factory.v1'); });
    await pg.reload();
    ok('回來看到自己的角色和「已經收集 1 張」', /1/.test(await pg.locator('#me0').innerText()) && await pg.locator('#me0 img').isVisible());
    await tap('#goStart'); ok('接著玩：收集到的卡片還在', await pg.locator('.card.got').count() === 1);
    await pg.goto(srv.url + 'mulmake.html?level=5'); ok('別的工廠用同一隻角色、從頭開始', await pg.locator('#me0 img').isVisible() && !await pg.locator('#fresh').count());

    /* 慢慢跑 */
    await pg.goto(srv.url + 'mul-race.html'); await tap('.md[data-m="z"]');
    ok('慢慢跑的選單沒有獎牌', await pg.locator('.medal').count() === 0);
    await tap('.trk[data-n="7"]'); await tap('#goBtn');
    ok('慢慢跑沒有計時、沒有影子', !await pg.locator('#timer').isVisible() && !await pg.locator('#gLane').isVisible());
    await pg.waitForSelector('#fb.show', {timeout: 14000}).catch(function () { L.fail('停住 12 秒沒有出現提示'); });
    await pg.goto(srv.url + 'mul-race.html'); ok('記得這台上次選慢慢跑', await pg.locator('.md[data-m="z"]').getAttribute('aria-pressed') === 'true');

    /* 換學生 */
    await pg.evaluate(function () { localStorage.setItem('bigmul.v1', '{}'); localStorage.setItem('別的網站', '1'); });
    const before = await keys();
    await pg.goto(srv.url + 'device.html'); await tap('#del');
    const boxes = [await pg.locator('.x').boundingBox()]; ok('關閉鈕夠大', boxes[0].width >= 44);
    await pg.keyboard.press('Escape'); ok('Esc 可以關', !await pg.locator('#ov').isVisible());
    await tap('#del'); await pg.fill('#ans', '1'); await tap('#yes'); ok('答案不對不能清', await keys() === before);
    const calc = function () { return pg.evaluate(function () { const q = document.querySelector('#oQ').textContent.match(/\d+/g); return String(q[0] * q[1]); }); };
    await pg.fill('#ans', await calc()); await tap('#yes');
    ok('清除後只剩老師設定和別的網站：' + await keys(), await keys() === ['bigmul.v1', '別的網站'].sort().join());
    await tap('#msg button'); ok('按錯可以復原', await keys() === before);
    await tap('#draw'); await pg.goto(srv.url + 'mul-race.html'); await tap('#redraw');
    ok('關掉以後不能自己畫', await pg.locator('.hero-own').count() === 0);
  } catch (e) { L.fail(e.message.split('\n')[0]); }
  await b.close(); srv.close();
  L.finish('FC-C6', '換學生清得乾淨、工廠可以接著玩、慢慢跑沒有壓力');
})();
