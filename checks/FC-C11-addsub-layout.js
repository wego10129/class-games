// FC-C11 加減法操作板（三位數、橫的平板）：兩片百要分開看得到（寬度不到 1180 時可以疊，但要標「幾片」）；進位的百和下面的百左邊對齊；1 的積木邊長至少 18px。
const L = require('./lib'), path = require('path');
const URL = 'file://' + path.join(L.ROOT, 'addsub-board.html');
(async function () {
  const b = await L.launch();
  try {
    for (const wh of [[1180, 734], [1080, 720], [1180, 820]]) {
      const p = await b.newPage({viewport: {width: wh[0], height: wh[1]}}), at = wh.join('×') + ' ';
      p.setDefaultTimeout(6000); p.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
      await p.addInitScript(function () { try { localStorage.setItem('tour.seen', '{"boardadd":1,"boardsub":1}'); } catch (e) {} });
      const look = async function (name) {
        await p.waitForTimeout(700);
        const r = await p.$$eval('.it:not(.bye)', function (l) {
          const hun = l.filter(function (e) { return e.getAttribute('aria-label').indexOf('1 個百') === 0; }).map(function (e) { const q = e.firstChild.getBoundingClientRect(); return {x: q.left, y: q.top, w: q.width}; });
          const one = l.filter(function (e) { return e.getAttribute('aria-label').indexOf('1 個個') === 0; }).map(function (e) { return e.firstChild.offsetWidth; });
          let over = 0; hun.forEach(function (a, i) { hun.slice(i + 1).forEach(function (c) { if (Math.abs(a.y - c.y) < 5 && Math.abs(a.x - c.x) < a.w - 1) over++; }); });
          const xs = hun.map(function (a) { return a.x; }), left = hun.filter(function (a) { return a.x < Math.min.apply(null, xs) + 2; }).length;
          return {badge: !!document.querySelector('.it .n'), over: over, left: left, rows: new Set(hun.map(function (a) { return Math.round(a.y); })).size, one: one.length ? Math.min.apply(null, one) : 99};
        });
        if (r.over && (wh[0] >= 1180 || !r.badge)) L.fail(at + name + '：兩片百疊在一起');
        if (r.left < r.rows) L.fail(at + name + '：各列的百左邊沒對齊');
        if (r.one < 18) L.fail(at + name + '：1 的積木只有 ' + r.one + 'px');
      };
      await p.goto(URL + '?d=3'); await p.click('[data-a="go"]'); await look('267＋158');
      for (const v of [0, 1]) { await p.click('[data-a="ten"][data-v="' + v + '"]'); await p.click('[data-a="trade"][data-v="' + v + '"]'); await p.waitForTimeout(600); }
      await look('267＋158 換完');
      await p.goto(URL + '?op=sub&d=3'); await p.click('[data-a="go"]'); await p.click('[data-a="lend"][data-v="2"]'); await p.waitForTimeout(900);
      const n = await p.$$eval('.it:not(.bye)[aria-label^="1 個百"]', function (l) { return l.length; });
      if (n !== 2) L.fail(at + '302－145 借走一個百以後，應該只剩 2 片百，畫面有 ' + n + ' 片');
      await p.close();
    }
  } catch (e) { L.fail(e.message.split('\n')[0]); }
  await b.close();
  L.finish('FC-C11', '加減法操作板：百分得開、對得齊、1 夠大');
})();
