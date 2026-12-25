# 失敗條件（failure conditions）

每一條都是「什麼情況算錯」，而且有一個小檢查能自動判斷。GitHub Actions（`.github/workflows/failure-conditions.yml`）在每次推送和每個 PR 都會跑全部檢查。class-games 以**平板（iPad）**為主，所以版面檢查用平板尺寸（768×1024、1024×768、820×1180、1180×820）。

- 本機執行：`npm i --no-save playwright && npx playwright install chromium && node checks/run-all.js`（Chromium 不在預設位置時設 `CHROMIUM_PATH`）。
- 單跑一條：`node checks/FC-C1-no-bare-block-script.js`。
- 格式：`- [通用/專案] 條件｜檢查檔案位置｜日期｜起因`。「通用」＝其他專案也用得到；「專案」＝只適用這個專案。
- 每次修 bug 都要新增一條（見 `CLAUDE.md`）；這個 bug 已經有條件卻沒擋下，就改好那個檢查，不要重複新增。

## 條件

- [專案] **FC-C1** 每頁的程式不能整段包在裸的 `{ … }` 裡，要用 `(function(){ … })();` 包｜`checks/FC-C1-no-bare-block-script.js`｜2026-12-17｜PR #14：舊版 iPad（Safari 16.6.2）處理「整段程式包在 `{ }` 裡、裡面再寫 function」會出現 `ReferenceError: Can't find variable: WORDS`，乘法工廠、湊十工廠整頁停住（Safari 實機還待老師確認，見 handoff「舊版 iPad 問題追蹤」）
- [通用] **FC-C2** 平板尺寸（768×1024、1024×768、820×1180、1180×820）每個頁面都不能出現橫向捲動｜`checks/FC-C2-tablet-no-hscroll.js`｜2026-12-17｜認識乘法 `mulpic.html` 在 iPad 上右邊數字鍵盤擠出畫面（左欄把欄位撐寬，handoff「舊版 iPad 問題追蹤」）
- [通用] **FC-C3** 小問號（`.qm`）一載入就要是圓的（寬＝高、圓角一半），不能等到第一次點開說明才變圓｜`checks/FC-C3-help-qm-is-round.js`｜2026-12-17｜PR #9：`tour.js` 原本等第一次打開說明才放樣式，小問號一開始是方形
- [通用] **FC-C4** 每個彈窗（首頁「ⓘ 更新紀錄」、小問號說明視窗）都要有看得到、至少 32px、在畫面內的關閉鈕，按下去要真的關掉｜`checks/FC-C4-popup-close.js`｜2026-12-17｜CLAUDE.md／handoff 規定彈跳視窗要有 ×、Esc、點外面可關；平板上沒有關閉鈕孩子會卡住（目前導覽說明的 × 是 32px、更新紀錄是 44px）
- [專案] 撥時鐘「照順序撥」每一題要比上一題晚固定的量：新手 30 分、勇者 5 分、大師 1 分｜tests/time-dial-seq.js｜2026-12-22｜新手出成 4:00→5:00→…→4:30，老師要的是 4:00→4:30→5:00
- [專案] **FC-C5** 每個遊戲的每一關（加減法、乘法、流星雨、運動會、三個工廠、時間三頁、大屏擂台…共 132 局）電腦玩都要玩得到結果畫面、不能有程式錯誤，紀錄要存得住｜`checks/FC-C5-play-through.js`（共用工具 `checks/play.js`）｜2026-12-25｜寒假前健檢：以前只檢查頁面打不打得開，沒有真的玩完過
- [專案] **FC-C6** 換學生：`device.html` 清除後，學生的紀錄一筆不留，老師的設定和同網域其他網站的紀錄還在；工廠離開再回來，角色和收集到的卡片還在；慢慢跑不能出現計時、獎牌｜`checks/FC-C6-new-student.js`；新頁面存了 `device.html` 沒列到的鍵名，由 FC-C5 擋下｜2026-12-25｜原本每一頁各清各的，工廠一離開卡片就不見
- [專案] **FC-C7** 加減法操作板的積木模式：十的一格、百的一格要和「1」一樣大（至少 15px），同一題按「開始算」前後大小不變，積木不能跑出板子，進位和連續退位都做得完；每塊積木待在自己那一格、十和百的格子是正方形（大屏、iPad 橫放、直放）｜`checks/FC-C7-addsub-board.js`｜2026-12-25｜第一版十的一格 32px、1 卻有 92px，老師指出比例不對
- [專案] **FC-C8** 加減法操作板：換走積木後直式的進位 1 要留著；退位寫「10」、沒借出的數字不劃掉；錢幣模式的換算按鈕畫出錢幣、進位列不超過一般列一半｜`checks/FC-C8-addsub-written.js`｜2026-12-25｜老師 iPad 試用：十位的進位 1 不見、退位寫成 13、進位列太高
