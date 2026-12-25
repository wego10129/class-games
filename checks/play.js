// 「電腦自己玩」的共用工具（FC-C5 用）。
// 做法：在本機開一個只服務這個資料夾的小伺服器，網頁程式照原樣送出，只在 window.__ok 那行多加一個「偷看狀態」的函式，
//       讓測試知道正確答案；時間用 Playwright 的假時鐘快轉，倒數、動畫不用真的等。網站本身的檔案不會被改到。
const http = require('http'), fs = require('fs'), path = require('path');
const L = require('./lib');
const TYPE = {'.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.json':'application/json'};

// device.html（老師用：換學生）清得掉的全部鍵名
const DEVICE_KEYS = (fs.readFileSync(path.join(L.ROOT, 'device.html'), 'utf8').match(/'[\w.-]+'/g) || []).map(function (s) { return s.slice(1, -1); });

function serve(){
  return new Promise(function (ok) {
    const s = http.createServer(function (q, r) {
      const p = path.join(L.ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (p.indexOf(L.ROOT) !== 0 || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
      let b = fs.readFileSync(p);
      if (/\.html$/.test(p)) b = b.toString('utf8').replace('window.__ok = true;', 'window.__peek = c => eval(c); window.__ok = true;');
      r.writeHead(200, {'Content-Type': TYPE[path.extname(p)] || 'application/octet-stream'}); r.end(b);
    });
    s.listen(0, '127.0.0.1', function () { ok({url: 'http://127.0.0.1:' + s.address().port + '/', close: function () { s.close(); }}); });
  });
}

// 頁面裡用的小工具：peek(程式)＝讀遊戲內部的變數；tap(選擇器)＝像孩子一樣點看得到、沒有停用的按鈕
const INPAGE = `
  window.peek = c => window.__peek ? window.__peek(c) : (0, eval)(c);
  window.vis = e => !!e && !e.disabled && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  window.tap = s => { const e = typeof s === 'string' ? [...document.querySelectorAll(s)].find(vis) : s; if (!vis(e)) return false;
    const o = {bubbles:true, cancelable:true, pointerId:1, isPrimary:true};
    e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); return true; };
`;

// 玩一局：page 打開 → setup 進到遊戲 → 重複 step（每次之後快轉 ms 毫秒）→ done 成立就結束
async function play(browser, base, c){
  const ctx = c.ctx || await browser.newContext({viewport: c.viewport || {width:1024, height:768}});
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', function (e) { errs.push(e.message); });
  try {
    await ctx.route(function (u) { return u.hostname !== '127.0.0.1'; }, function (r) { r.abort(); });   // 外部字型不載，測試才快又穩
    await pg.clock.install();
    await pg.addInitScript(INPAGE);
    await pg.goto(base + c.page);
    await pg.clock.runFor(800);
    const clear = 'tap(".hero-pk"); tap(".tour-btn.skip"); tap("#tSkip"); 0';   // 第一次打開：先選一隻角色、略過導覽
    await pg.evaluate(clear);
    for (const s of c.setup || []) { if (await pg.evaluate(s) === false) throw new Error('找不到按鈕：' + s); await pg.clock.runFor(400); await pg.evaluate(clear); }
    let n = 0, stuck = 0, last = '';
    const max = c.max || 600;
    while (!(await pg.evaluate(c.done))) {
      if (++n > max) throw new Error('玩了 ' + max + ' 步還沒結束（卡關）：' + last);
      const r = await pg.evaluate(c.step, n);
      const sig = JSON.stringify(r); stuck = r && sig === last ? stuck + 1 : 0; last = sig;
      if (stuck > 60) throw new Error('連續 60 步沒有進展（卡關）：' + last);
      await pg.clock.runFor(c.ms || 300);
      if (n % 5 === 0) await pg.evaluate(clear);
    }
    const lost = await pg.evaluate(function (list) { return Object.keys(localStorage).filter(function (k) { return list.indexOf(k) < 0; }); }, DEVICE_KEYS);
    if (lost.length) throw new Error('存了「換學生」清不掉的紀錄，要補進 device.html：' + lost.join('、'));
    if (c.after) { const m = await pg.evaluate(c.after); if (m) throw new Error(m); }
    if (c.key) {                                         // 紀錄：玩完要有存，重新整理後還在
      const a = await pg.evaluate(function (k) { return localStorage.getItem(k); }, c.key);
      if (!a || a === '{}') throw new Error('玩完一局，紀錄 ' + c.key + ' 沒有存');
      await pg.reload(); await pg.clock.runFor(500);
      const b = await pg.evaluate(function (k) { return localStorage.getItem(k); }, c.key);
      if (c.keep) { const m = await pg.evaluate(c.keep); if (m) throw new Error(m); }
      else if (b !== a) throw new Error('重新整理後，紀錄 ' + c.key + ' 變了');
    }
    if (errs.length) throw new Error('程式錯誤：' + errs[0]);
    return null;
  } catch (e) { return e.message.split('\n')[0] + (errs.length ? '｜程式錯誤：' + errs[0] : ''); }
  finally { if (c.ctx) await pg.close(); else await ctx.close(); }
}
module.exports = {serve: serve, play: play};
