// FC-C18 時鐘操作板：走 1 圈時針剛好走 1 大格；拖分針繞過 12 時針跟著進、退 1 時；數小格的標記＝分針走的小格數；
//        「幾點多」的塗色一定包住時針（快到下一時也一樣）；連按不會漏算；平板上不超出畫面；孩子看的字都有注音。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024], [820, 1180]];
(async function () {
  const srv = await G.serve(), b = await L.launch();
  await Promise.all(SIZES.map(async function (z) {
    const at = z.join('×') + ' ', pg = await b.newPage({viewport: {width: z[0], height: z[1]}}), ok = function (c, m) { if (!c) L.fail(at + m); };
    pg.on('pageerror', function (e) { L.fail(at + e.message); });
    await pg.addInitScript(function () { localStorage.setItem('tour.seen', '{"clock-board":1}'); });
    await pg.goto(srv.url + 'clock-board.html');
    const R = function (c) { return pg.evaluate(function (x) { return window.__peek(x); }, c); };
    const idle = function () { return pg.waitForFunction('window.__peek("run") === 0'); };
    const go = async function (d) { await pg.click('[data-go="' + d + '"]'); await idle(); return R('tot'); };
    const no = await R(`[...new Set(Object.values(TX).join(''))].filter(c => isHan(c) && !ZY[c]).join('')`); ok(!no, '這些字沒有注音：' + no);
    ok(await go(60) === 540, '1 圈不是 1 小時'); ok(/1圈/.test((await pg.textContent('#note')).replace(/[\u{E0100}-\u{E01EF}\s]/gu, '')), '走 1 圈沒有說時針走 1 大格');
    ok(await go(5) === 545, '1 大格不是 5 分'); ok(await go(1) === 546, '1 小格不是 1 分'); ok(await go(-1) === 545, '退回不對'); ok(await go(0) === 540, '回到整點不對'); ok(await go(-1) === 539, '整點往回退沒有退到 59 分');
    await R('tot = 0, paint()'); for (let i = 0; i < 4; i++) await pg.click('[data-go="5"]'); await idle(); ok(await R('tot') === 20, '連按 4 次大格只走到 ' + await R('tot') + ' 分');
    const bad = await R(`(() => { for (let t = 0; t < 720; t++){ tot = t; paint(); const m = t % 60, z = $('#dial path[fill="#FFC9C9"]'), last = [...document.querySelectorAll('#dial .bdg text')].pop();
      if ((last ? +last.textContent : 0) !== m) return t + ' 分的小格標記不對'; if (!z || !C.wedge(0, 104, Math.floor(t / 60) * 30, Math.floor(t / 60) * 30 + 30, '#FFC9C9').includes(z.getAttribute('d'))) return t + ' 分的幾點多塗錯'; } return ''; })()`); ok(!bad, bad);
    await pg.click('[data-on="digi"]');
    await R('tot = 11 * 60 + 58, paint()');
    const fits = await pg.evaluate(function () { return [...document.querySelectorAll('button,a.small,.card')].filter(function (e) { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1 || e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4); }).map(function (e) { return e.id || e.textContent.slice(0, 10); }); });
    ok(!fits.length, '超出畫面：' + fits.join('、'));
    const box = await pg.locator('#dial svg').boundingBox(); ok(Math.min(box.width, box.height) >= 380, '鐘面太小：' + Math.round(Math.min(box.width, box.height)));
    ok(await pg.evaluate(function () { return [...document.querySelectorAll('button,a.small')].every(function (e) { const r = e.getBoundingClientRect(); return !r.width || (r.width >= 44 && r.height >= 44); }); }), '按鈕（含小問號）不到 44×44px');
    await R('tot = 50, paint()'); const k = Math.min(box.width, box.height) / 472, pos = function (m, r) { const a = m * 6 * Math.PI / 180; return [box.x + box.width / 2 + r * k * Math.sin(a), box.y + box.height / 2 - r * k * Math.cos(a)]; };
    const drag = async function (f, t) { await pg.mouse.move.apply(pg.mouse, pos(f, 125)); await pg.mouse.down(); for (let m = f; f < t ? m <= t : m >= t; m += f < t ? 4 : -4) await pg.mouse.move.apply(pg.mouse, pos(m, 125)); await pg.mouse.up(); return R('tot'); };
    ok(await drag(50, 70) === 70, '分針往前繞過 12，時針沒有進 1 時'); ok(await drag(10, -10) === 50, '分針往回繞過 12，時針沒有退 1 時');
    await R('tot = 200, paint()'); const h = pos(200 / 12, 70); await pg.mouse.move(h[0], h[1]); await pg.mouse.down(); const h2 = pos(260 / 12, 70); await pg.mouse.move(h2[0], h2[1]); await pg.mouse.up(); ok(Math.abs(await R('tot') - 260) <= 4, '時針拖不動（' + await R('tot') + '）');
    await pg.click('#zoneQ'); ok(await pg.locator('.tour-layer').isVisible(), '小問號點不開');
    if (process.env.SHOT) { await pg.click('.tour-x'); await R('tot = 493, paint()'); await pg.screenshot({path: process.env.SHOT + '/b-' + z[0] + '.png'}); }
    await pg.close();
  }));
  await b.close(); srv.close(); L.finish('FC-C18', '時鐘操作板的走格、拖針、塗色和版面（' + SIZES.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
