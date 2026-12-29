// FC-C5 每個遊戲的每一關都玩得完：電腦照正確答案玩到結果畫面（第一題先故意答錯一次），不能卡關、不能有程式錯誤，
//       玩完紀錄要有存、重新整理後還在。
// 用法：node checks/FC-C5-play-through.js [名稱的一部分]   例：node checks/FC-C5-play-through.js 流星雨
const L = require('./lib'), G = require('./play');
const CASES = [];
const add = function (name, c) { CASES.push(Object.assign({name: name}, c)); };
const R = function (a, b) { return Array.from({length: b - a + 1}, function (_, i) { return a + i; }); };

/* 加減法小練習、乘法小練習：打數字、按確定；第一題先答錯 */
const FACT = 'n => { const g = peek("G"); if (!g || g.lock) return 0; const a = n === 1 ? g.cur.ans + 1 : g.cur.ans; tap(\'.pad [data-k="del"]\'); [...String(a % 100)].forEach(d => tap(\'.pad [data-n="\' + d + \'"]\')); tap(".pad .go"); return [g.i, g.cur.id, n]; }';
const facts = function (name, page, key, setup) { add(name, {page: page, key: key, setup: setup, step: eval(FACT), ms: 1400, max: 60, done: 'peek("screen") === "result"', after: 'document.querySelector("#rAgain") ? "" : "結果畫面沒有「再練一局」"'}); };
['both', '+', '-'].forEach(function (o) { ['r10', 'r20', 'mix'].forEach(function (r) {
  facts('加減法小練習 ' + o + ' ' + r, 'math.html', 'mathfact1', ["tap('[data-pref=ops][data-v=\"" + o + "\"]')", "(peek('range = \"" + r + "\"; startRound()'), 1)"]); }); });
R(2, 9).forEach(function (t) { facts('乘法小練習 ' + t + ' 的乘法', 'mul.html', 'mulfact1', ["(peek('P.segs = [" + t + "]; startRound()'), 1)"]); });

/* 流星雨（算數、乘法、除法）：11 種題目 × 3 種等級，打最低的那一顆 */
['addsub:add10,sub10,mix10,make10,add20,sub20,mix20', 'mul:mul1,mul2,mul9', 'div:div'].forEach(function (u) {
  const p = u.split(':'); p[1].split(',').forEach(function (tp) { ['novice', 'brave', 'master'].forEach(function (lv) {
    add('流星雨 ' + tp + ' ' + lv, {page: 'meteor-math.html?unit=' + p[0] + '&topic=' + tp, key: 'cg-meteor-math-v1', ms: 500, max: 260,
      setup: ["tap('[data-lv=" + lv + "]')", "tap('#goBtn')"],
      step: function () { const g = peek('G'); if (!g || !g.run || g.badT || !g.ms.length) return 0; const m = g.ms[0]; peek('setInput("")'); String(m.q.a).split('').forEach(function (k) { peek('press("' + k + '")'); }); return g.hits; },
      done: '!document.querySelector("#result").hidden', after: 'peek("G") && peek("G").hits < peek("G").L.goal ? "全部打中卻沒有過關" : ""'});
  }); });
});

/* 乘法運動會：8 條跑道 */
R(2, 9).forEach(function (n) { add('乘法運動會 ' + n, {page: 'mul-race.html', key: 'syups.mulrace.v1', ms: 500, max: 60,
  setup: ["tap('.trk[data-n=\"" + n + "\"]')", "tap('#goBtn')"],
  step: function (i) { if (!peek('running')) return 0; const a = peek('N * (qi + 1)') + (i < 9 && peek('qi') === 0 && !peek('wrongQ') ? 1 : 0); String(a).split('').forEach(function (d) { tap('.key[data-d="' + d + '"]'); }); tap('#okBtn'); return [peek('qi'), i]; },
  done: 'document.querySelector("#doneScr").classList.contains("show")'}); });

/* 乘法遊樂場：4 種玩法 × 照順序／不照順序 × 慢慢玩／10 題計時；第一題先答錯 */
['race', 'stack', 'meteor', 'mole'].forEach(function (g) { ['seq', 'rand'].forEach(function (o) { ['slow', 'ten'].forEach(function (m) {
  add('乘法遊樂場 ' + [g, o, m].join(' '), {page: 'mul-park.html', key: 'syups.mulpark.v1', ms: 1200, max: 90,
    setup: ["tap('.g[data-g=" + g + "]')", "tap('[data-m=" + m + "]')", "tap('[data-o=" + o + "]')", o === 'seq' ? "tap('[data-t=\"7\"]')" : "tap('[data-t=all]')", "tap('#goBtn')"],
    step: function () { const R = peek('R'); if (!R || R.lock || R.over) return 0; const c = R.cur, bad = R.n === 0 && !c.miss;
      if (R.g === 'mole') tap([...document.querySelectorAll('.mole')].find(function (e) { return (+e.dataset.v === c.ans) !== bad; }));
      else { String(bad ? c.ans - 1 : c.ans).split('').forEach(function (d) { tap('.key[data-k="' + d + '"]'); }); tap('.key[data-k=ok]'); }
      return [R.n, c.miss]; },
    done: 'document.querySelector("#doneScr").classList.contains("show")',
    after: 'peek("R.n") === 10 ? "" : "不是 10 題就結束"'});
}); }); });

/* 同積煙火：兩種題組；每題先點錯一張，再找齊、放煙火 */
[0, 1].forEach(function (h) {
  add('乘法遊樂場 hanabi 題組' + h, {page: 'mul-park.html', key: 'syups.mulpark.v1', ms: 400, max: 90,
    setup: ["tap('.g[data-g=hanabi]')", "tap('[data-h=\"" + h + "\"]')", "tap('#goBtn')"],
    step: function () { const R = peek('R'); if (!R || R.over) return 0; const c = R.cur;
      if (!tap('#hbNext') && !tap('#hbFire')) { const bad = R.n === 0 && !c.miss, i = c.cards.findIndex(function (x, k) { return !document.querySelector('.cd1[data-i="' + k + '"]').disabled && (x.a * x.b === c.ans) !== bad; }); tap('.cd1[data-i="' + i + '"]'); }
      return [R.n, c.miss, c.got.length, !!c.fired]; },
    done: 'document.querySelector("#doneScr").classList.contains("show")',
    after: 'peek("R.n") === 6 && Object.keys(peek("P.s")).join() === (peek("H") ? "hanabi|2345689" : "hanabi|2458") ? "" : "不是 6 題就結束，或沒有蓋章"'});
});

/* 工廠：湊十 5 級、乘法 5 級、除法 5 級，收集到全部卡片 */
const draw = ["tap('#goStart')", "(peek('finishDraw()'), 1)"];
R(1, 5).forEach(function (lv) {
  add('湊十工廠 第' + lv + '級', {page: 'make10.html?level=' + lv, setup: draw, ms: 700, max: 260, done: 'document.querySelector("#doneBox").classList.contains("show")',
    step: function (n) { const ph = peek('phase'), c = peek('cur');
      if (ph === 'pick') tap('.card:not(.got)');
      else if (ph === 'fill') document.querySelectorAll('#frame .cell').forEach(function (e) { if (!e.firstChild) e.click(); });
      else if (ph === 'count' || ph === 'guess' || ph === 'eq') { const m = 10 - c.n; tap('#nums [data-k="' + (peek('misses') ? m : m % 9 + 1) + '"]'); }
      return [ph, c && c.n, peek('collected.size')]; }});
  add('乘法工廠 第' + lv + '級', {page: 'mulmake.html?level=' + lv + '&t=2,5', setup: draw, ms: 700, max: 420, done: 'document.querySelector("#doneBox").classList.contains("show")',
    step: function () { const ph = peek('phase'), c = peek('cur'), k = function (v) { String(v).split('').forEach(function (d) { tap('#pad2 [data-k="' + d + '"], .num[data-k="' + d + '"]'); }); };
      if (ph === 'pick') tap('.card:not(.got)');
      else if (ph === 'fill') tap('.grp:not(.full)');
      else if (ph === 'expr') { if (!document.querySelector('#b0').textContent) k(c.a); k(c.b); }
      else if (ph === 'skip' || ph === 'prod') { const a = ph === 'skip' ? (c.k + 1) * c.a : c.a * c.b; k(peek('misses') ? a : a + 1); tap('.num[data-k="ok"]'); }
      return [ph, c && [c.a, c.b, c.k], peek('collected.size')]; }});
  add('除法工廠 第' + lv + '級', {page: 'divmake.html?level=' + lv, setup: draw, ms: 700, max: 700, done: 'document.querySelector("#doneBox").classList.contains("show")',
    step: function () { const ph = peek('phase'), c = peek('cur');
      if (ph === 'pick') tap('.card:not(.got)'); else if (ph === 'fill') document.querySelector('#pile').click();
      else if (ph === 'ans') tap('.num[data-k="' + (peek('misses') ? c.b : c.b % 9 + 1) + '"]');
      return [ph, c && [c.a, c.b, c.done], peek('collected.size')]; }});
});

/* 認識乘法：4 種題型＋綜合 */
['pic', 'word', 'add', 'term', 'mix'].forEach(function (t) { add('認識乘法 ' + t, {page: 'mulpic.html', key: 'mulpic1', ms: 1100, max: 160,
  setup: ["tap('.mode[data-type=" + t + "]')", "tap('#pvGo')"],
  step: function (n) { const g = peek('G'); if (!g || g.lock) return 0; const q = g.cur;
    q.lineKeys[q.step].forEach(function (k) { const w = q.keys[k]; if (g.state[k] === 'ok') return;
      if (w.k === 'u') tap('[data-u="' + k + '"][data-v="' + w.want + '"]');
      else { tap('[data-bl="' + k + '"]'); const v = n === 1 ? String(w.want % 9 + 1) : String(w.want); v.split('').forEach(function (d) { tap('#pad [data-n="' + d + '"]'); }); } });
    tap('.pad .go'); return [g.i, q.step, n < 4 ? n : 0]; },
  done: 'peek("screen") === "result"'}); });

/* 加減好朋友（列式）：練習、驗算小偵探；三關難度都開起來玩 */
[1, 2, 3].forEach(function (lv) { add('加減列式 第' + lv + '關', {page: 'plusnminus.html', key: 'pnmfact1', ms: 1900, max: 260,
  setup: ["(peek('curLv = () => " + lv + "'), peek('startRound(\"practice\")'), 1)"],
  step: function (n) { const g = peek('G'); if (!g || g.lock) return 0; const s = peek('step()'), pr = g.pr, B = peek('BRD');
    const put = function (slot, f) { if (B.slots[slot].tok) return; const t = B.toks.find(function (x) { return f(x) && !Object.values(B.slots).some(function (z) { return z.tok === x.id; }); }); if (t) peek('place(' + JSON.stringify(t.id) + ',' + JSON.stringify(slot) + ')'); };
    if (s === 'split') { peek('setSplit(' + pr.A + ')'); tap('#gOk'); }
    else if (s === 'label') { ['A', 'B', 'W'].forEach(function (r) { put('l' + r, function (x) { return x.role === (pr.ask === r ? '?' : r); }); }); tap('#gOk'); }
    else if (s === 'eq') { const f = peek('FORMS')[pr.t][0]; f.forEach(function (x, i) { put('e' + (i + 1), function (t) { return i === 1 ? t.val === x : t.role === x; }); }); tap('#gOk'); }
    else if (s === 'calc') { peek('press("del")'); String(n < 12 && !g.tries.calc ? pr.ans + 1 : pr.ans).split('').forEach(function (d) { peek('press("' + d + '")'); }); peek('press("go")'); }
    else if (s === 'check') put('c', function () { return true; });
    return [g.i, s, g.tries && g.tries.calc]; },
  done: 'peek("screen") === "result"'}); });
add('驗算小偵探', {page: 'plusnminus.html', key: 'pnmfact1', ms: 1900, max: 200, setup: ["tap('#hDet')"],
  step: function () { const D = peek('D'); if (!D) return 0; const type = function (v) { peek('dPress("del")'); String(v).split('').forEach(function (d) { peek('dPress("' + d + '")'); }); peek('dPress("go")'); };
    const val = function (x) { return x === 'X' ? D.claim : D.pr[x]; };
    if (D.st === 'place') peek('place("x", "x")');
    else if (D.st === 'calc') type(D.sym[1] === '+' ? val(D.sym[0]) + val(D.sym[2]) : val(D.sym[0]) - val(D.sym[2]));
    else if (D.st === 'judge') tap('[data-j="' + (D.right ? 1 : 0) + '"]'); else if (D.st === 'fix') type(D.pr.ans); else tap('#dNextBtn');
    return [D.i, D.st]; }, done: 'peek("screen") === "result"'});

/* 時間：撥時鐘（隨機、照順序）、看時鐘、檢查時間，各 3 級 */
[1, 2, 3].forEach(function (lv) {
  ['rand', 'seq'].forEach(function (o) { add('撥時鐘 ' + o + ' 第' + lv + '級', {page: 'time-dial.html?order=' + o, key: o === 'rand' ? 'syups.cg.friends' : null, setup: ["tap('.lvl[data-lv=\"" + lv + "\"]')"], ms: 300, max: 80,
    step: function (n) { if (!peek('locked')) { const t = peek('(qs[qi].h % 12) * 60 + qs[qi].m'); if (n > 1) peek('tot = ' + t + '; render()'); tap('#okBtn'); } else tap('#nextBtn'); return [peek('qi'), peek('locked'), n]; },
    done: 'document.querySelector("#doneScr").classList.contains("show")'}); });
  const type = 'const q = peek("qs[qi]"); if (peek("two")) { if (peek("locked")) tap("#next1"); else tap(\'#opts .opt[data-v="\' + (peek("step") === 0 ? q.h : q.m) + \'"]\'); } else if (peek("locked")) tap("#nextBtn"); else { peek("vh = String(qs[qi].h); vm = String(qs[qi].m).padStart(2, \'0\'); paint()"); tap("#okBtn"); }';
  add('看時鐘 第' + lv + '級', {page: 'time-read.html', key: 'syups.timeread.prog', setup: ["tap('.lvl[data-lv=\"" + lv + "\"]')"], ms: 300, max: 120,
    step: eval('n => { if (n === 1 && peek("two")) tap("#opts .opt:not([data-v=\\"" + peek("qs[qi].h") + "\\"])"); ' + type + ' return [peek("qi"), peek("step"), peek("locked"), n]; }'), done: 'document.querySelector("#doneScr").classList.contains("show")'});
  add('檢查時間 第' + lv + '級', {page: 'time-check.html', key: 'syups.timecheck.prog', setup: ["tap('.lvl[data-lv=\"" + lv + "\"]')"], ms: 300, max: 160,
    step: eval('n => { const st = peek("stage"), c = peek("claim"), z = peek("qs[qi]"); if (st === "judge") tap(\'[data-j="\' + (c.bad ? "no" : "ok") + \'"]\'); else if (st === "where") tap(\'[data-w="\' + (c.h !== z.h && c.m !== z.m ? "both" : c.h !== z.h ? "h" : "m") + \'"]\'); else if (st === "done") tap("#next2"); else { ' + type + ' } return [peek("qi"), st, peek("step"), peek("locked"), n]; }'), done: 'document.querySelector("#doneScr").classList.contains("show")'});
});

/* 時鐘配對：連連看（電子鐘／幾時幾分／兩種都連）、看電子鐘撥時鐘、找幾點多，各 3 級；第一題先答錯 */
[1, 2, 3].forEach(function (lv) { ['link dig', 'link txt', 'link all', 'dial dig', 'more dig'].forEach(function (k) { const a = k.split(' ');
  add('時鐘配對 ' + k + ' 第' + lv + '級', {page: 'time-match.html', key: 'syups.timematch.prog', ms: 300, max: 80,
    setup: ["tap('#gs [data-v=" + a[0] + "]')", a[0] === 'link' ? "tap('#rowW [data-v=" + a[1] + "]')" : '1', "tap('#rowL [data-v=\"" + lv + "\"]')", "tap('#goBtn')"],
    step: function (n) { const m = peek('P.mode'), q = peek('qs[qi]'); if (peek('locked')) { tap('#actBtn'); return [n]; }
      if (m === 'dial') { if (n > 1) peek('tot = qs[qi].h % 12 * 60 + qs[qi].m; paintDial()'); tap('#actBtn'); }
      else if (m === 'more') tap('.c[data-i="' + q.set.findIndex(function (c) { return (c.h === q.h && c.m > 0) === (n > 1); }) + '"]');
      else { const o = Object.keys(peek('left')).find(function (x) { return peek('left')[x]; }), c = 'c' + (n === 1 ? (+o[1] + 1) % 3 : o[1]); peek('setSel(null)'); peek('touch("' + c + '")'); peek('touch("' + o + '")'); }
      return [n, peek('qi')]; },
    done: 'document.querySelector("#doneScr").classList.contains("show")', after: 'peek("firstTry") === peek("total") - 1 ? "" : "一次就對的題數不對：" + peek("firstTry")'});
}); });

/* 過了多久：第 1 題先答錯一次，再照答案做 */
['hour', 'min', 'after'].forEach(function (m) {
  add('過了多久 ' + m, {page: 'time-pass.html', key: 'syups.timepass.prog', ms: 900, max: 120,
    setup: ["tap('#gs [data-v=" + m + "]')", "tap('#goBtn')"],
    step: function (n) { const ph = peek('phase'), t = peek('q()'), w = peek('w');
      if (ph === 'set' && n > 1 && w < t.n) tap('#keys [data-go="' + (peek('isMin()') && t.n - w >= 5 ? 5 : 1) + '"]');
      else { if (ph === 'ask') String(t.n).split('').forEach(function (d) { tap('#pad [data-k="' + d + '"]'); }); tap('#actBtn'); }
      return [n, peek('qi'), ph, w]; },
    done: 'document.querySelector("#doneScr").classList.contains("show")', after: 'peek("firstTry") === 5 ? "" : "一次就對的題數不對：" + peek("firstTry")'});
});

/* 認識數：數到 1000（一／十／百 × 往上／往下） */
[1, 10, 100].forEach(function (st) { [1, -1].forEach(function (dr) {
  add('數到1000 ' + st + (dr > 0 ? '上' : '下'), {page: 'num-1000.html', ms: 1000, max: 60,
    setup: ["tap('#rStep [data-v=\"" + st + "\"]')", "tap('#rDir [data-v=\"" + dr + "\"]')", "tap('#rN [data-v=\"3\"]')", "tap('#start')"],
    step: function (n) { if (peek('lock')) return 0; const q = peek('Q[I]'); if (!q) return 0; const a = n === 1 && !peek('wrong') ? q.nums[q.at] + 1 : q.nums[q.at]; String(a).split('').forEach(function (d) { tap('#kp [data-k="' + d + '"]'); }); tap('#kp [data-k="ok"]'); return [peek('I'), n]; },
    done: 'document.querySelector("#doneScr").classList.contains("show")'});
}); });

/* 數到 1000 的兩種操作／認讀練習 */
['copy', 'match'].forEach(function (kind) {
  add('數到1000 ' + kind, {page: 'num-1000.html', ms: 500, max: 40,
    setup: ["tap('#rKind [data-v=\"" + kind + "\"]')", "tap('#rN [data-v=\"3\"]')", "tap('#start')"],
    step: function () { const next = document.querySelector('#act [data-act="next"]'); if (next) { tap(next); return peek('R.i'); }
      if (peek('M.mode') === 'copy') { peek('setNum(M.target);paintMake()'); tap('#act [data-act="check"]'); } else tap('#mfb .pick[data-k="' + peek('M.target') + '"]');
      return peek('R.i') + 0.5; },
    done: 'document.querySelector("#doneScr").classList.contains("show")'});
});

/* 大屏：4 種遊戲 × 2 種題目 × 小組／個人／全班合作 × 各自作答／同步搶答 */
['race', 'stack', 'meteor', 'mole'].forEach(function (g) { ['calc', 'concept'].forEach(function (tp) { ['team', 'solo', 'coop'].forEach(function (md) { [false, true].forEach(function (same) {
  if (md === 'coop' && (same || g === 'race')) return;
  add('大屏 ' + [g, tp, md, same ? '同步' : '各自'].join(' '), {page: 'big-mul.html', viewport: {width: 1920, height: 1080}, ms: 700, max: 260, key: 'bigmul.hist',
    setup: ["(peek('S.game = \"" + g + "\"; S.topic = \"" + tp + "\"; S.mode = \"" + md + "\"; S.same = " + same + "; S.time.meteor = S.time.mole = 30; S.goal.race = S.goal.stack = 10; start(true)'), 1)"],
    step: function (n) { const G = peek('G'); if (!G || G.paused || G.ended) return 0; window.__g = G;
      document.querySelectorAll('.swap button').forEach(function (b) { tap(b); });
      const z = G.zones[n % 3 ? 0 : 1] || G.zones[0]; window.__z = z;
      if (G.kind === 'mole') { const m = [...z.el.querySelectorAll('.mole.up')].find(function (e) { return e.dataset.v === z.q.mole; }); if (m) tap(m); }
      else if (G.kind === 'meteor') { const m = z.mets[0]; if (m) { z.input = ''; m.q.key.split('').forEach(function (k) { peek('press(window.__z, "' + k + '")'); }); } }
      else { const key = n === 3 ? String(z.q.key).split('').reverse().join('') : z.q.key; if (!z.input) key.split('').forEach(function (k) { peek('press(window.__z, "' + k + '")'); }); }
      return [n, z.score]; },
    done: '!document.querySelector("#result").hidden'});
}); }); }); });

(async function () {
  const want = process.argv[2], list = CASES.filter(function (c) { return !want || c.name.indexOf(want) >= 0; });
  const srv = await G.serve(), b = await L.launch();
  let i = 0;
  await Promise.all(R(1, Math.max(4, Math.min(12, 2 * require('os').cpus().length))).map(async function () {
    while (i < list.length) { const c = list[i++], m = await G.play(b, srv.url, c); if (process.env.V) console.log((m ? '✗ ' : '✓ ') + c.name + (m ? '：' + m : '')); if (m) L.fail(c.name + '：' + m); }
  }));
  await b.close(); srv.close();
  L.finish('FC-C5', '每一關都玩得完、紀錄有存（' + list.length + ' 局）');
})();
