// 失敗條件：撥時鐘「照順序撥」每一題要比上一題晚固定的量（新手 30 分、勇者 5 分、大師 1 分）。
// 跑法：node tests/time-dial-seq.js（不用安裝套件）
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'time-dial.html'), 'utf8');
const src = html.match(/function makeSeqQs\(lv\)\{[\s\S]*?\n\}\n/);
if (!src) { console.error('找不到 makeSeqQs'); process.exit(1); }
for (const lv of [1, 2, 3]) for (const N of [3, 4, 6, 8]) {
  const make = new Function('N', 'STEP', src[0] + 'return makeSeqQs;')(N, {1:5, 2:5, 3:1});
  const gap = {1:30, 2:5, 3:1}[lv];
  for (let k = 0; k < 500; k++) {
    const qs = make(lv), t = qs.map(q => (q.h % 12) * 60 + q.m);
    const bad = qs.length !== N || (lv === 1 && qs[0].m !== 0) ||
      t.some((v, i) => i && (v - t[i - 1] + 720) % 720 !== gap);
    if (bad) { console.error('失敗：難度', lv, '題數', N, qs.map(q => q.h + ':' + q.m).join(' ')); process.exit(1); }
  }
}
console.log('OK：照順序撥的時刻依序往後');
