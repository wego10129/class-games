// FC-C12 數到 1000（num-1000.html）：
//   1. 看積木：往上／往下（一、十、百）的積木總塊數要等於空格答案（往下數拿走 1 個要真的少 1 塊）；
//      換百處（199→200、300→299）進位與連續借位文字要完整。
//   2. 注音：「一個」的「個」標輕聲 ˙ㄍㄜ；「不照順序」「不會」的「不」在四聲前變調為 ㄅㄨˊ。
//   3. 版面與按鈕：平板 1180×734、1024×768、768×1024 下，小問號 #mHelp 至少 44×44px；
//      顯示最滿積木（10 個百片）時不能橫向或縱向溢出（鍵盤「擦掉」鍵需完整在畫面內）。
const L = require('./lib'), G = require('./play');
const SIZES = [[1180, 734], [1024, 768], [768, 1024]];

(async function () {
  const srv = await G.serve(), b = await L.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1180, height: 734 }, hasTouch: true });
    await p.addInitScript(function () { localStorage.setItem('tour.seen', JSON.stringify({ num1000: 1 })); });
    await p.goto(srv.url + 'num-1000.html');
    await p.waitForFunction(function () { return window.__ok && window.__peek; });

    // 1) 注音檢查：「一個」「十個」輕聲、「不」在四聲前變調（U+E01E1）＋一百一百數 8 題不繞回
    const zyIssues = await p.evaluate(function () {
      const bad = [];
      const s1 = document.querySelector('#rStep [data-v="1"]').textContent;
      if (s1.indexOf('一\u{E01E1}個\u{E01E1}') < 0) bad.push('「一個一數」的「一個」沒標 ㄧˊ ˙ㄍㄜ：' + s1);
      const s10 = document.querySelector('#rStep [data-v="10"]').textContent;
      if (s10.indexOf('十個\u{E01E1}') < 0) bad.push('「十個一數」的「個」沒標輕聲 ˙ㄍㄜ：' + s10);
      const seqOff = document.querySelector('#rOrder [data-v="mix"]').textContent;
      if (seqOff.indexOf('不\u{E01E1}照') < 0) bad.push('「不照順序」的「不」沒變調 ㄅㄨˊ：' + seqOff);
      const hx = window.__peek('zy(TX.hx)');
      if (hx.indexOf('不\u{E01E1}會') < 0) bad.push('說明「不會的時候」的「不」沒變調 ㄅㄨˊ');
      if (hx.indexOf('一\u{E01E1}個\u{E01E1}') < 0) bad.push('說明「一個地方」的「一個」沒標 ㄧˊ ˙ㄍㄜ');
      const other = window.__peek('zy(TX.other)');
      if (other.indexOf('一\u{E01E1}個\u{E01E1}數') < 0 || other.indexOf('數\u{E01E1}') >= 0) bad.push('「換一個數」的「數」應標四聲 ㄕㄨˋ：' + other);
      const chg = window.__peek('zy(TX.change10)');
      if (chg.indexOf('數\u{E01E1}量') >= 0) bad.push('「數量」的「數」應標四聲 ㄕㄨˋ：' + chg);
      [1, -1].forEach(function (d) {
        const qs = window.__peek('S.step=100;S.dir=' + d + ';S.order="seq";S.n=8;makeQs()');
        const ans = qs.map(function (q) { return q.nums[q.at]; });
        for (let i = 1; i < ans.length; i++) {
          if (ans[i] - ans[i - 1] !== d * 100) { bad.push('一百一百數照順序 8 題答案沒連續（dir=' + d + '）：' + ans.join(',')); break; }
        }
      });
      return bad;
    });
    zyIssues.forEach(function (m) { L.fail(m); });

    // 2) 積木塊數與換位說明（所有 6 種組合＋邊界）
    const cases = [
      { tag: '199→200（+1 連續進位）', step: 1, dir: 1, nums: [197, 198, 199, 200], at: 3, want: [2, 0, 0], say: ['多放 1 個「一」', '換成 1 條「十」', '換成 1 片「百」'] },
      { tag: '300→299（-1 連續借位）', step: 1, dir: -1, nums: [302, 301, 300, 299], at: 3, want: [2, 9, 9], say: ['拆 1 片「百」', '拆 1 條「十」', '拿走 1 個「一」'] },
      { tag: '803→802（-1 一般）', step: 1, dir: -1, nums: [805, 804, 803, 802], at: 3, want: [8, 0, 2], say: ['拿走 1 個「一」'] },
      { tag: '430→420（-10 一般）', step: 10, dir: -1, nums: [450, 440, 430, 420], at: 3, want: [4, 2, 0], say: ['拿走 1 條「十」'] },
      { tag: '300→290（-10 借百）', step: 10, dir: -1, nums: [320, 310, 300, 290], at: 3, want: [2, 9, 0], say: ['拆 1 片「百」', '拿走 1 條「十」'] },
      { tag: '1000→900（-100）', step: 100, dir: -1, nums: [1000, 900, 800, 700], at: 1, want: [9, 0, 0], say: ['拿走 1 片「百」'] },
      { tag: '900→1000（+100）', step: 100, dir: 1, nums: [700, 800, 900, 1000], at: 3, want: [10, 0, 0], say: ['多放 1 片「百」'] }
    ];
    await p.click('#start');
    for (const c of cases) {
      const r = await p.evaluate(function (x) {
        window.__peek('S.step=' + x.step + ';S.dir=' + x.dir + ';Q=[{nums:' + JSON.stringify(x.nums) + ',at:' + x.at + '}];I=0;nextQ();paintBlocks()');
        /* 一步一步按「放／拿／換／拆」的按鈕到沒有按鈕為止，收下每一步的字 */
        const lines = [];
        const read = function (sel) { const el = document.querySelector(sel); return el ? el.textContent.replace(/[\u{E01E0}-\u{E01E5}]/gu, '') : ''; };
        for (let k = 0; k < 8; k++) {
          const btn = document.querySelector('#swap button');
          lines.push(read('#say'));
          if (!btn) break;
          lines.push(read('#swap button'));
          btn.click();
        }
        const h = document.querySelectorAll('#blocks .h').length;
        const t = document.querySelectorAll('#blocks .tn').length;
        const o = document.querySelectorAll('#blocks .o').length;
        return { h: h, t: t, o: o, sum: h * 100 + t * 10 + o, say: lines.join('｜'), long: lines.filter(function (l) { return l.replace(/\s/g, '').length > 12; }) };
      }, c);
      const ans = c.nums[c.at];
      if (r.h !== c.want[0] || r.t !== c.want[1] || r.o !== c.want[2] || r.sum !== ans) {
        L.fail(c.tag + ' 積木應為 ' + c.want.join('/') + '（=' + ans + '），實際為 ' + [r.h, r.t, r.o].join('/') + '（=' + r.sum + '）');
      }
      if (r.long.length) L.fail(c.tag + ' 提示超過 12 字：' + r.long.join('、'));
      c.say.forEach(function (sub) {
        if (r.say.indexOf(sub) < 0) L.fail(c.tag + ' 缺少提示語「' + sub + '」，實際：' + r.say);
      });
    }
    await p.close();

    // 3) 平板尺寸：#mHelp / #makeHelp >= 44px、動手擺積木與最滿積木不橫向也不縱向溢出
    for (const [w, h] of SIZES) {
      const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
      await pg.addInitScript(function () { localStorage.setItem('tour.seen', JSON.stringify({ num1000: 1, num1000make: 1 })); });
      await pg.goto(srv.url + 'num-1000.html');
      await pg.waitForFunction(function () { return window.__ok && window.__peek; });
      const qm = await pg.evaluate(function () {
        const r = document.querySelector('#mHelp').getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      });
      if (qm.w < 44 || qm.h < 44) L.fail('#mHelp 在 ' + w + '×' + h + ' 小於 44px（' + qm.w + '×' + qm.h + '）');

      await pg.click('#goMake');
      await pg.evaluate(function () { window.__peek('setNum(1000);paintMake()'); });
      const makeLay = await pg.evaluate(function () {
        const mh = document.querySelector('#makeHelp').getBoundingClientRect();
        return {
          mhW: Math.round(mh.width), mhH: Math.round(mh.height),
          overX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
          overY: document.documentElement.scrollHeight - innerHeight
        };
      });
      if (makeLay.mhW < 44 || makeLay.mhH < 44) L.fail('#makeHelp 在 ' + w + '×' + h + ' 小於 44px（' + makeLay.mhW + '×' + makeLay.mhH + '）');
      if (makeLay.overX > 0) L.fail('動手擺積木在 ' + w + '×' + h + ' 出現橫向捲動（+' + makeLay.overX + 'px）');
      if (makeLay.overY > 0) L.fail('動手擺積木在 ' + w + '×' + h + ' 縱向溢出（+' + makeLay.overY + 'px）');
      await pg.click('#makeBack');

      await pg.click('#start');
      for (const [label, cmd] of [
        ['10 百片', 'S.step=100;S.dir=1;Q=[{nums:[700,800,900,1000],at:3}];I=0;put("#tPlay",TX.up+"："+TX.s100);nextQ();paintBlocks()'],
        ['999→1000', 'S.step=1;S.dir=1;Q=[{nums:[997,998,999,1000],at:3}];I=0;put("#tPlay",TX.up+"："+TX.s1);nextQ();paintBlocks()']
      ]) {
        await pg.evaluate(function (c) { window.__peek(c); }, cmd);
        const lay = await pg.evaluate(function () {
          const del = document.querySelector('#kp [data-k="del"]').getBoundingClientRect();
          return {
            overX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
            overY: document.documentElement.scrollHeight - innerHeight,
            delBottom: Math.round(del.bottom)
          };
        });
        if (lay.overX > 0) L.fail('num-1000（' + label + '）在 ' + w + '×' + h + ' 出現橫向捲動（+' + lay.overX + 'px）');
        if (lay.overY > 0 || lay.delBottom > h) L.fail('num-1000（' + label + '）在 ' + w + '×' + h + ' 縱向溢出（+' + lay.overY + 'px，擦掉鍵底端 ' + lay.delBottom + ' > ' + h + '）');
      }
      await pg.close();
    }
  } catch (e) {
    L.fail(e.message.split('\n')[0]);
  }
  await b.close();
  srv.close();
  L.finish('FC-C12', '數到 1000 積木塊數、注音變調與平板版面');
})();
