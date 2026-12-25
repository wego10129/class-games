// FC-C7 加減法操作板：積木模式裡，十的一格、百的一格要和「1」一樣大；同一題按「開始算」前後大小不變；
//       積木不能跑出板子；進位、連續退位都做得到答案。尺寸：大屏、學校 iPad 橫放、直放。
const L = require('./lib'), path = require('path');
const SIZES = [[1920, 1080], [1080, 720], [820, 1180]], URL = 'file://' + path.join(L.ROOT, 'addsub-board.html');
(async function () {
  const b = await L.launch();
  await Promise.all(SIZES.map(async function (wh) {
    const at = wh.join('×') + ' ', p = await b.newPage({viewport: {width: wh[0], height: wh[1]}});
    p.setDefaultTimeout(6000); p.on('pageerror', function (e) { L.fail(at + '程式錯誤：' + e.message); });
    const tap = function (a, v) { return p.click('[data-a="' + a + '"]' + (v === undefined ? '' : '[data-v="' + v + '"]')); };
    const look = async function (name) {
      await p.waitForTimeout(700);
      const r = await p.evaluate(function () {
        const s = {}, m = document.getElementById('mat').getBoundingClientRect(); let out = 0;
        document.querySelectorAll('.it:not(.bye)').forEach(function (e) {
          const g = e.firstChild, k = e.getAttribute('aria-label').slice(3, 4), q = e.getBoundingClientRect();
          if (q.right > m.right + 1 || q.bottom > m.bottom + 1 || q.left < m.left - 1) out++;
          if (k !== '千') s[(Math.max(parseFloat(g.style.width), parseFloat(g.style.height)) / (k === '個' ? 1 : 10)).toFixed(1)] = 1;
        });
        return {size: Object.keys(s), out: out};
      });
      if (r.size.length !== 1) L.fail(at + name + '：方塊大小不一樣 ' + r.size.join('、'));
      if (r.size[0] < 15) L.fail(at + name + '：方塊太小 ' + r.size[0]);
      if (r.out) L.fail(at + name + '：有 ' + r.out + ' 個積木跑出板子');
      return r.size[0];
    };
    const answer = async function (name, digits, want) {   // 從個位往上填
      await tap('cell', 0); for (const d of digits) await tap('key', d);
      const t = await p.textContent('.fin').catch(function () { return ''; }); if (t.indexOf(want) < 0) L.fail(at + name + '：沒有做對 ' + want);
    };
    try {
      for (const q of [['', '38＋25'], ['?d=3', '267＋158'], ['?op=sub', '52−27'], ['?op=sub&d=3', '302−145']]) {
        await p.goto(URL + q[0]); const a = await look(q[1] + ' 擺題目');
        await tap('go'); const c = await look(q[1] + ' 開始算'); if (a !== c) L.fail(at + q[1] + '：按開始算以後大小變了 ' + a + '→' + c);
        if (q[1] === '267＋158') { for (const n of [0, 1]) { await tap('ten', n); await tap('trade', n); } await look('進位兩次'); await answer(q[1], [5, 2, 4], '＝ 425'); }
        if (q[1] === '302−145') { await tap('lend', 2); await tap('lend', 1); await look('連續退位'); await answer(q[1], [7, 5, 1], '＝ 157'); }
      }
    } catch (e) { L.fail(at + e.message.split('\n')[0]); }
    await p.close();
  }));
  await b.close();
  L.finish('FC-C7', '加減法操作板：十的一格和 1 一樣大、塞得下、進退位做得完');
})();
