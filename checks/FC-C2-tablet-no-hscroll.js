// FC-C2 平板尺寸（768×1024、1024×768、820×1180、1180×820）每個頁面都不能出現橫向捲動
// class-games 以平板（iPad）為主；起因：認識乘法 mulpic.html 在 iPad 上右邊數字鍵盤擠出畫面（左欄把欄位撐寬）
const path = require('path');
const L = require('./lib');
const VIEWPORTS = [{ width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 820, height: 1180 }, { width: 1180, height: 820 }];

(async function () {
  const pages = L.walk(['.html']);
  const browser = await L.launch();
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: vp, hasTouch: true });
    for (const rel of pages) {
      await page.goto('file://' + path.join(L.ROOT, rel));
      await page.waitForTimeout(400);
      const over = await page.evaluate(function () { return Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth; });
      if (over > 0) L.fail(rel + ' 在 ' + vp.width + '×' + vp.height + ' 出現橫向捲動（多了 ' + over + 'px）');
    }
    await page.close();
  }
  await browser.close();
  L.finish('FC-C2', '平板尺寸不橫向捲動（' + pages.length + ' 頁 × ' + VIEWPORTS.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
