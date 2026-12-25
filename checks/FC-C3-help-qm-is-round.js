// FC-C3 小問號（.qm）一載入就要是圓的（寬＝高、border-radius 一半），不能等到第一次點開說明才變圓
// 起因：PR #9，tour.js 原本等第一次打開說明才放樣式，小問號一開始是方形
const fs = require('fs'), path = require('path');
const L = require('./lib');
const vp = { width: 1024, height: 768 };

(async function () {
  const pages = L.walk(['.html']).filter(function (r) { return /class="[^"]*\bqm\b/.test(fs.readFileSync(path.join(L.ROOT, r), 'utf8')); });
  const browser = await L.launch();
  const page = await browser.newPage({ viewport: vp, hasTouch: true });
  let seen = 0;
  for (const rel of pages) {
    await page.goto('file://' + path.join(L.ROOT, rel));
    await page.waitForTimeout(500); // 不點任何東西，直接量載入後的樣子
    const bad = await page.evaluate(function () {
      return Array.prototype.map.call(document.querySelectorAll('.qm'), function (b) {
        const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
        if (!r.width || !r.height) return null; // 被藏起來的不算
        const rad = parseFloat(cs.borderTopLeftRadius);
        const round = Math.abs(r.width - r.height) <= 2 && (cs.borderTopLeftRadius.indexOf('%') > 0 ? rad >= 50 : rad >= Math.min(r.width, r.height) / 2 - 1);
        return round ? 'ok' : Math.round(r.width) + '×' + Math.round(r.height) + ' radius=' + cs.borderTopLeftRadius;
      });
    });
    bad.forEach(function (b) { if (b !== null) { seen++; if (b !== 'ok') L.fail(rel + ' 有小問號載入時不是圓的：' + b); } });
  }
  await browser.close();
  if (!seen) L.fail('找不到任何看得見的小問號（.qm），檢查沒有東西可量');
  L.finish('FC-C3', '小問號一載入就是圓的（量了 ' + seen + ' 個）');
})().catch(function (e) { console.error(e); process.exit(1); });
