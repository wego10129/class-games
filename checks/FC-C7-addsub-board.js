// FC-C7 加減法操作板：積木模式裡，十的一格、百的一格要和「1」一樣大；同一題按「開始算」前後大小不變；
//       積木不能跑出板子；進位、連續退位都做得到答案。尺寸：大屏、學校 iPad 橫放、直放。
const L = require('./lib'), path = require('path');
const SIZES = [[1920, 1080], [1080, 720], [820, 1180]], URL = 'file://' + path.join(L.ROOT, 'addsub-board.html');
(async function () {
  const b = await L.launch();
  await Promise.all(SIZES.map(async function (wh) {
    const at = wh.join('×') + ' ', p = await b.newPage({viewport: {width: wh[0], height: wh[1]}});
    p.setDefaultTimeout(6000);
    await p.addInitScript(function () { try { localStorage.setItem('tour.seen', '{"boardadd":1,"boardsub":1}'); } catch (e) {} });   // 先當作看過導覽
    p.on('pageerror', function (e) { L.fail(at + '程式錯誤：' + e.message); });
    const tap = function (a, v) { return p.click('[data-a="' + a + '"]' + (v === undefined ? '' : '[data-v="' + v + '"]')); };
    const look = async function (name) {
      await p.waitForTimeout(1200);
      const r = await p.evaluate(function () {
        const s = {}, hs = {}, m = document.getElementById('mat').getBoundingClientRect(); let out = 0, spill = 0, skew = 0;
        document.querySelectorAll('.it:not(.bye)').forEach(function (e) {
          const g = e.firstChild, k = e.getAttribute('aria-label').slice(3, 4), q = e.getBoundingClientRect();
          if (q.right > m.right + 1 || q.bottom > m.bottom + 1 || q.left < m.left - 1) out++;
          // 積木要整個待在自己那一格（進位格塞不下百片就會超出）
          const cx = q.left + q.width / 2, cy = q.top + q.height / 2;
          const cell = [].find.call(document.querySelectorAll('[data-c]'), function (c) { const r = c.getBoundingClientRect(); return cx > r.left && cx < r.right && cy > r.top && cy < r.bottom; });
          const gr = g.getBoundingClientRect(), cr = cell && cell.getBoundingClientRect();
          if (cr && (gr.top < cr.top - 2 || gr.bottom > cr.bottom + 2)) spill++;
          // 每一格要是正方形：十條＝10 比 1、百片＝1 比 1
          const rect = g.querySelector('rect'), grid = k === '十' || k === '個';
          if (grid && rect) { const w = +rect.getAttribute('width'), h = +rect.getAttribute('height'), long = Math.max(w, h), short = Math.min(w, h), bw = Math.max(gr.width, gr.height) / Math.min(gr.width, gr.height); if (k === '十' && Math.abs(bw - 10) > .2) skew++; if (k === '個' && long !== short) skew++; if (k === '十' && Math.abs(long - (90 + short)) > .5) skew++; }
          if (k === '百') hs[parseFloat(g.style.width).toFixed(1)] = 1;
          else if (k !== '千') s[(Math.max(parseFloat(g.style.width), parseFloat(g.style.height)) / (k === '個' ? 1 : 10)).toFixed(1)] = 1;
        });
        return {size: Object.keys(s), hun: Object.keys(hs), out: out, spill: spill, skew: skew};
      });
      if (r.size.length !== 1) L.fail(at + name + '：方塊大小不一樣 ' + r.size.join('、'));
      if (r.hun.length > 1) L.fail(at + name + '：百片大小不一樣 ' + r.hun.join('、'));   // 百片可以比十條小（老師 2026-12-26 選的），但彼此要一樣
      if (r.size[0] < 15) L.fail(at + name + '：方塊太小 ' + r.size[0]);
      if (r.spill) L.fail(at + name + '：有 ' + r.spill + ' 個積木超出自己的格子');
      if (r.skew) L.fail(at + name + '：有 ' + r.skew + ' 個積木的格子不是正方形');
      if (r.out) L.fail(at + name + '：有 ' + r.out + ' 個積木跑出板子');
      return r.size[0];
    };
    const answer = async function (name, digits, want) {   // 從個位往上填
      await tap('cell', 0); for (const d of digits) await tap('key', d);
      const t = await p.textContent('.fin').catch(function () { return ''; }); if (t.indexOf(want) < 0) L.fail(at + name + '：沒有做對 ' + want);
    };
    try {
      for (const q of [['', '38＋25'], ['#76', '76＋87'], ['?d=3', '267＋158'], ['?op=sub', '52−27'], ['?op=sub&d=3', '302−145']]) {
        await p.goto(URL + (q[0] === '#76' ? '' : q[0]));
        if (q[0] === '#76') { await tap('ask'); await p.fill('#qa', '76'); await p.fill('#qb', '87'); await tap('use'); }
        const a = await look(q[1] + ' 擺題目');
        await tap('go'); const c = await look(q[1] + ' 開始算'); if (a !== c) L.fail(at + q[1] + '：按開始算以後大小變了 ' + a + '→' + c);
        if (q[1] === '76＋87') { for (const n of [0, 1]) { await tap('ten', n); await tap('trade', n); } await look('進到百位'); await answer(q[1], [3, 6, 1], '＝ 163'); }
        if (q[1] === '267＋158') { for (const n of [0, 1]) { await tap('ten', n); await tap('trade', n); } await look('進位兩次'); await answer(q[1], [5, 2, 4], '＝ 425'); }
        if (q[1] === '302−145') { await tap('lend', 2); await tap('lend', 1); await look('連續退位'); await answer(q[1], [7, 5, 1], '＝ 157'); }
      }
    } catch (e) { L.fail(at + e.message.split('\n')[0]); }
    await p.close();
  }));
  await b.close();
  L.finish('FC-C7', '加減法操作板：十的一格和 1 一樣大、塞得下、進退位做得完');
})();
