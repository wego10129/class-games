// FC-C4 每個彈窗都要有看得到、夠大（平板手指按得到，至少 32px；目前導覽說明的 × 剛好 32px，更新紀錄的是 44px）、在畫面內的關閉鈕，按下去要真的關掉
// 涵蓋：首頁「ⓘ 更新紀錄」視窗（.logbox/.logx）、小問號與導覽說明視窗（tour.js 的 .tour-x）
const path = require('path');
const L = require('./lib');
const VIEWPORTS = [{ width: 768, height: 1024 }, { width: 1180, height: 820 }];

async function measure(page, sel) {
  return page.evaluate(function (s) {
    const x = document.querySelector(s);
    if (!x) return null;
    const r = x.getBoundingClientRect();
    return { w: r.width, h: r.height, inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight };
  }, sel);
}
async function checkClose(page, tag, xSel, isOpen) {
  await page.waitForTimeout(700); // 等進場動畫
  const m = await measure(page, xSel);
  if (!m) { L.fail(tag + ' 沒有關閉鈕（' + xSel + '）'); return; }
  if (m.w < 32 || m.h < 32) L.fail(tag + ' 關閉鈕太小（' + Math.round(m.w) + '×' + Math.round(m.h) + '，平板手指要按得到，至少 32px）');
  if (!m.inView) L.fail(tag + ' 關閉鈕跑到畫面外');
  try { await page.click(xSel, { timeout: 3000 }); } catch (e) { L.fail(tag + ' 關閉鈕按不到'); await page.keyboard.press('Escape'); return; }
  await page.waitForTimeout(500);
  if (await page.evaluate(isOpen)) L.fail(tag + ' 按關閉鈕後沒有關掉');
}

(async function () {
  const browser = await L.launch();
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: vp, hasTouch: true });
    const sz = vp.width + '×' + vp.height;
    // 1) 首頁更新紀錄
    await page.goto('file://' + path.join(L.ROOT, 'index.html'));
    await page.click('.logbtn');
    await checkClose(page, '首頁「更新紀錄」視窗（' + sz + '）', '.logov.show .logx', function () { return !!document.querySelector('.logov.show'); });
    // 2) 小問號／導覽說明（用 time-read.html 的 tour.js，直接叫 Tour.help 打開）
    await page.goto('file://' + path.join(L.ROOT, 'time-read.html'));
    await page.waitForFunction(function () { return window.Tour; });
    await page.evaluate(function () { Tour.close(); Tour.help({ title: '檢查用說明', text: '檢查用說明' }, {}); });
    await checkClose(page, '小問號說明視窗（' + sz + '）', '.tour-layer .tour-x', function () { return !!document.querySelector('.tour-layer .tour-card'); });
    await page.close();
  }
  await browser.close();
  L.finish('FC-C4', '彈窗都有可按的關閉鈕（更新紀錄、小問號說明）');
})().catch(function (e) { console.error(e); process.exit(1); });
