// FC-C8 加減法操作板的直式與換算按鈕：進位的 1 換走積木後還在；退位寫「10」、個位原數不劃掉；
//       錢幣模式按鈕畫出錢幣、進位列不超過一般列的一半；要借位時直接點十也能借。
const L = require('./lib'), path = require('path');
const URL = 'file://' + path.join(L.ROOT, 'addsub-board.html');
(async function () {
  const b = await L.launch(), p = await b.newPage({viewport: {width: 1180, height: 820}});
  p.setDefaultTimeout(6000);
  await p.addInitScript(function () { try { localStorage.setItem('tour.seen', '{"boardadd":1,"boardsub":1}'); } catch (e) {} });   // 先當作看過導覽
  p.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
  // 錢幣模式在每次載入前寫好：先開頁再寫、馬上換頁時，file:// 偶爾讀不到（檢查時好時壞）
  await p.addInitScript(function () { try { localStorage.setItem('syups.cg.board', '{"obj":"coin"}'); } catch (e) {} });
  const tap = function (a, v) { return p.click('[data-a="' + a + '"]' + (v === undefined ? '' : '[data-v="' + v + '"]'), {force: true}); };
  const set = async function (q, x, y) { await p.goto(URL + q); await tap('ask'); await p.fill('#qa', x); await p.fill('#qb', y); await tap('use'); await tap('go'); };
  const top = function () { return p.$$eval('.v .sm', function (l) { return l.map(function (e) { return e.textContent; }).join(','); }); };
  const crossed = function () { return p.$$eval('.v .old:not(i)', function (l) { return l.map(function (e) { return e.textContent; }).join(','); }); };
  try {
    await set('', '69', '36');
    const h = await p.$$eval('[data-c]', function (l) { const o = {}; l.forEach(function (e) { o[e.dataset.c] = e.getBoundingClientRect().height; }); return o; });
    if (h.c0 > h.a0 / 2) L.fail('錢幣模式進位列太高：' + Math.round(h.c0) + '／' + Math.round(h.a0));
    await tap('ten', 0);
    if (!await p.$('[data-a="trade"] svg')) L.fail('錢幣模式「換成 1 個」沒有畫出錢幣');
    await tap('trade', 0); await tap('ten', 1); await tap('trade', 1);
    if (await top() !== ',1,1,') L.fail('69＋36 換完以後進位的 1 不對：' + await top());
    await set('?op=sub', '73', '57'); await p.waitForTimeout(700);
    await p.click('.it.ask >> nth=0', {force: true});
    if (await top() !== ',6,10') L.fail('73－57 退位應寫 6、10：' + await top());
    if (await crossed() !== '7') L.fail('73－57 只能劃掉 7：' + await crossed());
    await set('?op=sub&d=3', '302', '145'); await tap('lend', 2); await tap('lend', 1);
    if (await top() !== ',2,910,10') L.fail('302－145 直式不對：' + await top());
    if (await crossed() !== '3,0') L.fail('302－145 劃掉的數字不對：' + await crossed());
  } catch (e) { L.fail(e.message.split('\n')[0]); }
  await b.close();
  L.finish('FC-C8', '加減法操作板：直式進退位、錢幣按鈕和進位列');
})();
