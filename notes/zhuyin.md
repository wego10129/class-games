# 注音做法（認識乘法、列式練習共用）

- 字型：Bpmf Zihi Kai Std（ButTaiwan bpmfvs 規格，SIL OFL 1.1），只把用到的字內嵌在網頁裡。
  - 列式練習的字型叫 `PNM Bpmf`，認識乘法的叫 `MP Bpmf`，湊十工廠的叫 `M10 Bpmf`，乘法工廠的叫 `MM Bpmf`。
- 破音字：在字的後面加異體字選擇子。U+E01E1 是第 2 個讀音，U+E01E2 是第 3 個讀音，以此類推。
  讀音順序以 bpmfvs 的 `phonetic/phonic_table_Z.txt` 為準，例如：數 → ㄕㄨˋ、ㄕㄨˇ…
- 認識乘法的讀音表：`mulpic.html` 參數區的 `WORDS`（詞，處理破音字）和 `ZY`（單字）。
- 「一」標變調（課本做法）：
  - 後面的字是四聲或輕聲 → ㄧˊ，例如一個、一次。
  - 後面是一、二、三聲 → ㄧˋ，例如一朵、一包。
  - 後面沒有字（句尾、標點、數字）→ ㄧ。
- 加新的字：先加進 `ZY` 或 `WORDS`，再重新產生字型的子集。字型來源是 npm 套件 `@expo-google-fonts/bpmf-zihi-kai-std` 的 TTF。
  ```
  pyftsubset BpmfZihiKaiStd_400Regular.ttf --text-file=chars.txt --unicodes=U+E01E0-E01E5,U+FF0C,U+FF1F,U+FF01,U+FF1A,U+300C,U+300D --flavor=woff2 --layout-features='*'
  ```

## 湊十工廠 make10.html、乘法工廠 mulmake.html
- 不要直接改 `make10.html`、`mulmake.html`：改 `notes/make10.tpl.html`、`notes/mulmake.tpl.html`（字型和讀音順序是空位 `__FONT__`、`__BPMF__`），再跑：
  ```
  pip install fonttools brotli
  python3 notes/build_zy.py notes/make10.tpl.html make10.html <bpmfvs>/phonetic/phonic_table_Z.txt BpmfZihiKaiStd_400Regular.ttf
  ```
  （乘法工廠把兩個檔名換成 mulmake）程式會從 `ZY`、`WORDS` 收集用到的字、檢查讀音在字型裡、產生字型子集，填進網頁。

## 撥時鐘 time-dial.html（字型 `TD Bpmf`）
- 原始檔 `notes/timedial.tpl.html`。所有給孩子看的字集中在 `TX` 物件和提示函式；`ZY` 是用腳本從那一段收字、取讀音表第一個讀音、再手動覆寫破音字（數 ㄕㄨˇ、和 ㄏㄢˋ、著 ˙ㄓㄜ、的 ˙ㄉㄜ、了 ˙ㄌㄜ、分 ㄈㄣ）產生的。「數字」放在 `WORDS`（ㄕㄨˋ）。
- 建置同上，把檔名換成 timedial。

## 時鐘糾察隊 time-check.html（字型 `TK Bpmf`）
- 原始檔 `notes/timecheck.tpl.html`（從 timeread 範本複製改出來，做法同看鐘寫時刻）。建置：`notes/timecheck.tpl.html time-check.html`。`ZY` 要補的字很多（糾察隊熊呆藏深巡邏抓見習式員累計升冤說覺得眼睛地方告訴裡麼怎當也其卻喔它實很後我把正直確…），用 `build_zy.py` 前先用腳本比對 `TX` 裡的漢字有沒有都在 `ZY`／`WORDS`。診斷卡和「老師用」按鈕是給老師看的，不加注音。

## 看鐘寫時刻 time-read.html（字型 `TR Bpmf`）
- 原始檔 `notes/timeread.tpl.html`，做法同撥時鐘。破音字覆寫：數 ㄕㄨˇ、和 ㄏㄢˋ、著 ˙ㄓㄜ；`WORDS` 有 數字、一次、一個、格子、數一數。
- 建置：檔名換成 `notes/timeread.tpl.html time-read.html`。v1.1 新增字：或、第（`ZY`）。診斷卡是給老師看的，不加注音。v1.2 新增字：畫、你、角（角色放 `WORDS`）、重、用、預、設、歡、迎、來、比、最、高、紀、錄、樣、棒、近、輪、台、平、板、去、只、己、記；`hero.js` 的字由頁面傳進去（`Hero.open` 的 `L`），所以注音字都要加在頁面的 `ZY`。

## 乘法運動會 mul-race.html（字型 `TK Bpmf`）
- 原始檔 `notes/mulrace.tpl.html`（從 timecheck 範本拆出來，只留要用的 CSS、注音函式、角色、導覽）。建置：`python3 notes/build_zy.py notes/mulrace.tpl.html mul-race.html <phonic_table_Z.txt> <字型.ttf>`。新增的注音字：三久乘內前加命定幫序影往快扣條法牌獎目破秒能試跑較追運金銀銅鍵順。給老師看的診斷卡、「老師用」按鈕不加注音。

## 多音字清查（2026-12-26）
- 角色的「角」唸 ㄐㄩㄝˊ（`WORDS` 和單字 `ZY` 都要改）。容易漏的：隊長（ㄓㄤˇ）、題數／數字（ㄕㄨˋ，因為單字「數」預設覆寫成 ㄕㄨˇ）。新增詞時先想單字覆寫會不會蓋錯。
- `plusnminus.html` 沒有範本：用頁面裡的 `zyp()` 在顯示前補異體字選擇子；要加新的破音字詞就改 `zyp()`。
- 「角色的角」這類單字覆寫只適用「角色」；之後有幾何的「角」（ㄐㄧㄠˇ）要另外放進 `WORDS`。
- **量詞「個」預設標輕聲 `˙ㄍㄜ`（老師 2026-12-27 定）**：包含「一個」「十個」「1 個」「10 個」等量詞皆標 `˙ㄍㄜ`，只有「個人」「個位」等詞才在 `WORDS` 標 `ㄍㄜˋ`。新頁面 `ZY` 直接寫 `'個':'˙ㄍㄜ'`；「不」在四聲前亦須變調標 `ㄅㄨˊ`。

## 數到 1000 num-1000.html（字型 `NM Bpmf`）
- 原始檔 `notes/num1000.tpl.html`，做法同撥時鐘；`WORDS` 含 `數字`、`題數`、`一個`（`ㄧˊ ˙ㄍㄜ`），`zy()` 同時處理「一」與「不」（四聲前變調 ㄅㄨˊ）。建置：`python3 notes/build_zy.py notes/num1000.tpl.html num-1000.html <phonic_table_Z.txt> <字型.ttf>`。

## 乘法遊樂場 mul-park.html（字型 `PK Bpmf`）
- 原始檔 `notes/mulpark.tpl.html`，給孩子看的字集中在 `TX` 和角色名字 `PN`。「一」「不」的變調直接寫在 `WORDS`（一次、一步、一頁、一塊、第一次 ㄧ、不照、不計…），新增含「一」「不」的詞要一起補。
- 建置：`python3 notes/build_zy.py notes/mulpark.tpl.html mul-park.html <phonic_table_Z.txt> <字型.ttf>`；`ZY` 要包含 `TX`、`PN` 用到的每一個字。
- 讀音表拿不到時（bpmfvs 不在工作階段範圍）：從各頁內嵌的 `const BPMF` 合併成 tab 檔（字＋兩個空欄＋讀音）就能用；先不改範本重建一次，和現有頁面 `cmp` 一樣再動手。同、煙、火、些是 2026-12-29 新增的字，只填了第一個讀音。

## 時鐘配對 time-match.html（字型 `TM Bpmf`）
- 原始檔 `notes/timematch.tpl.html`，給孩子看的字集中在 `TX`；`ZY` 要包含 `TX` 和 `friends.js` 的 `TEXT` 用到的每一個字（FC-C16 會檢查）。電子鐘的「子」標 ㄗˇ；「一數」「再數」的「數」標 ㄕㄨˇ，題數標 ㄕㄨˋ。
- 建置：`python3 notes/build_zy.py notes/timematch.tpl.html time-match.html <phonic_table_Z.txt> <字型.ttf>`。

## 時鐘操作板 clock-board.html（字型 `CB Bpmf`）與過了多久 time-pass.html（字型 `TP Bpmf`）
- 原始檔 `notes/clockboard.tpl.html`、`notes/timepass.tpl.html`，給孩子看的字集中在 `TX`（過了多久另含 `EV_H`、`EV_M` 與 `friends.js` 的 `TEXT`）。
- 特別注意：`WORDS` 不可加「著數」（會搶先比對把「跟著數字」的「數字」誤標成 `ㄕㄨˇ ㄗˋ`）；「格子」在 `WORDS` 標輕聲 `ㄍㄜˊ ˙ㄗ`；「第一次」標 `ㄉㄧˋ ㄧ ㄘˋ`、「先不數」標 `ㄒㄧㄢ ㄅㄨˋ ㄕㄨˇ`。
- 建置：`python3 notes/build_zy.py notes/clockboard.tpl.html clock-board.html <phonic_table_Z.txt> <字型.ttf>`（過了多久換成 `timepass` / `time-pass`）。
