// FC-C13 數到 1000：操作和練習分開、主按鈕在下方、選項不能全黃、提示分三層。
//   起因：老師 2026-12-27 試看 v2（主按鈕躲在頂部、「配國字」三顆全黃看不出哪顆對、模式鍵和工具鍵混在一排）。
const L = require('./lib'), G = require('./play');
(async function () {
  const srv = await G.serve(), b = await L.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1180, height: 734 }, hasTouch: true });
    await p.addInitScript(function () { localStorage.setItem('tour.seen', JSON.stringify({ num1000: 1, num1000make: 1 })); });
    await p.goto(srv.url + 'num-1000.html');
    await p.waitForFunction(function () { return window.__ok && window.__peek; });
    const q = function (code) { return p.evaluate(function (c) { return window.__peek(c); }, code); };
    const text = async function (sel) { return (await p.textContent(sel)).replace(/[\u{E01E0}-\u{E01E5}]/gu, ''); };
    const box = function (sel) { return p.locator(sel).boundingBox(); };

    await p.click('#goMake');
    const tools = await text('#tools');
    ['看數字擺', '配國字'].forEach(function (w) { if (tools.indexOf(w) >= 0) L.fail('操作台的工具列混進練習：' + w); });
    await p.click('#makeBack');

    await p.click('#rKind [data-v="copy"]'); await p.click('#start');
    let main = await box('#act [data-act="check"]'), table = await box('#table');
    if (main.y < table.y + table.height) L.fail('「擺好了」不在積木下方');
    const n = await q('M.target');
    for (let i = 1; i <= 3; i++) {
      await p.click('#act [data-act="check"]');
      const msg = await text('#mfb'), full = /片.*條.*個/.test(msg);
      if (full !== (i === 3)) L.fail('看數字擺第 ' + i + ' 次答錯的提示層次不對（' + n + '）：' + msg);
    }
    const look1 = await q('zy(TX.look1)');
    if (look1.indexOf('個位') < 0 || look1.indexOf('個\u{E01E1}位') >= 0) L.fail('看數字擺個位提示應寫「個位」且標四聲 ㄍㄜˋ：' + look1);
    if ((await text('#makeBack')).indexOf('關卡選單') < 0) L.fail('看數字擺進行中右上應顯示「回到關卡選單」');
    await q('setNum(M.target);paintMake()');
    await p.click('#act [data-act="check"]');
    main = await box('#act [data-act="next"]'); table = await box('#table');
    if (main.y < table.y + table.height) L.fail('「下一題」不在積木下方');
    await p.click('#makeBack'); await p.click('#makeBack');

    await p.click('#rKind [data-v="match"]'); await p.click('#start');
    const bg = await p.$$eval('#mfb .pick', function (els) { return els.map(function (e) { return getComputedStyle(e).backgroundColor; }); });
    if (bg.length !== 3 || bg.some(function (c) { return c !== 'rgb(255, 255, 255)'; })) L.fail('「配國字」選項平常要是 3 顆白底：' + bg.join(' / '));
    await p.click('#mfb .pick[data-k="' + await q('M.target') + '"]');
    if ((await text('#mfb .pick.ok')).indexOf('✓') < 0) L.fail('答對的選項沒有打勾');
    const pick = await box('#mfb .pick.ok'), next = await box('#act [data-act="next"]');
    if (next.y < pick.y + pick.height) L.fail('「下一題」不在選項下方');
    if (!(await q('(function(){for(let i=0;i<300;i++){newMatch();if(M.target===1000&&M.opts.length===3&&M.opts.indexOf(1000)>=0)return 1;}return 0;})()'))) L.fail('「配國字」出不到 1000（一千）');
  } catch (e) {
    L.fail(e.message.split('\n')[0]);
  }
  await b.close();
  srv.close();
  L.finish('FC-C13', '數到 1000 操作／練習分區、主按鈕位置、選項與提示層次');
})();
