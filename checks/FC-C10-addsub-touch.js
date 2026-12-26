// FC-C10 加減法操作板：三位數時個位的積木，每個點得到的範圍至少 44×44px；換、借的按鈕寫「十」要有引號。
const L = require('./lib'), path = require('path');
const URL = 'file://' + path.join(L.ROOT, 'addsub-board.html');
(async function () {
  const b = await L.launch();
  try {
    for (const wh of [[1180, 820], [1080, 720], [820, 1180]]) {
      const p = await b.newPage({viewport: {width: wh[0], height: wh[1]}});
      p.setDefaultTimeout(6000); p.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
      await p.addInitScript(function () { try { localStorage.setItem('tour.seen', '{"boardadd":1,"boardsub":1}'); } catch (e) {} });
      for (const q of ['?d=3', '?op=sub&d=3']) {
        await p.goto(URL + q); await p.click('[data-a="go"]'); await p.waitForTimeout(700);
        const small = await p.$$eval('.it[aria-label^="1 個個"]', function (l) { return l.filter(function (e) { return e.offsetWidth < 44 || e.offsetHeight < 44; }).length; });
        if (small) L.fail(wh.join('×') + ' ' + q + '：有 ' + small + ' 個個位積木點的範圍小於 44px');
      }
      await p.goto(URL + '?op=sub'); await p.click('[data-a="go"]');
      const t = await p.textContent('[data-a="lend"]'); if (t.indexOf('「十」') < 0) L.fail('借位按鈕的「十」沒有引號：' + t);
      await p.close();
    }
  } catch (e) { L.fail(e.message.split('\n')[0]); }
  await b.close();
  L.finish('FC-C10', '加減法操作板：個位點得到、「十」有引號');
})();
