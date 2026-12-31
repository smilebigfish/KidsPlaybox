---
name: kpb-ingest
description: >-
  KidsPlaybox 內容收錄、分類、規劃與重構總流程。當使用者處理 _inbox/、丟入 HTML、要求分類上架、全站或單款遊戲重構、無限遊玩、三檔難度、難度彈窗，或要求把修改需求整理成可重複流程時觸發。已知類型自動做完；新類型或會改掉核心玩法的遊戲先暫停確認。使用者更正判斷後，就地更新本技能。
---

# kpb-ingest：分類、規劃、重構與產品規則

先讀 [judgment.md](judgment.md) 做分類與閘門，遊戲再讀 [product-rules.md](product-rules.md) 與 [game-refactor.md](game-refactor.md)。遵守根目錄 `AGENTS.md`。

## 何時啟動

- 處理 `_inbox/`，或使用者丟入遊戲、故事、貼紙書 HTML／資料夾
- 要求分類、重新規劃、重構、上架
- 要求無限遊玩、三檔難度、拿掉關卡上限、統一難度彈窗
- 要求把這次修改需求整理進流程，讓下次自動跑

## 總流程

複製並追蹤：

```
- [ ] 1. 收斂需求
- [ ] 2. 掃描來源
- [ ] 3. 分類與閘門
- [ ] 4. 規劃
- [ ] 5. 實作
- [ ] 6. 驗證
- [ ] 7. 回報
- [ ] 8. 有更正就更新本技能
```

### 1. 收斂需求

把這次要求收成一張清單，只留會改結果的項目：

- 範圍：新檔、單款、目錄一批、全站
- 目標體驗：例如無限玩、簡單／普通／困難、點提示彈窗
- 明確不處理、已完成、要保留的控制
- 要不要 commit、要不要 push（沒說就不要 commit、不要 push）

需求互相衝突、或會改掉核心玩法時，先問再改。

### 2. 掃描來源

檢查 `_inbox/`、使用者指定路徑，或 `src/data/games.js` 目錄。一次處理使用者指定的範圍。全站產品規則依目錄順序，一款做完再做下一款；使用者明確要求整批時才平行。

### 3. 分類與閘門

依 [judgment.md](judgment.md) 判定類型與處理桶。

已知類型直接做，不重複詢問。碰到 New-Type Gate 或產品閘門，立刻停，說明現況與建議，等使用者決定。

### 4. 規劃

每款先讀現況，再寫最小改法：

- 目標目錄與要拆的檔
- 要拿掉的上限、關卡字樣、獨立難度列
- 三檔怎麼拉開：物件數量、盤面大小、干擾
- 要保留的玩法分頁、角色、記憶秒數、自訂題目、列印
- 目錄說明若寫著固定上限，一併改 `src/data/games.js`

能沿用 `shared/shell/diff-picker.js`、`shared/utils/storage.js`、`shared/shell/back-pill.js` 就沿用。保留原畫風與操作。

### 5. 實作

- 新遊戲：依 [game-refactor.md](game-refactor.md) 拆成 `games/<slug>/{index.html,style.css,main.js[,data.js]}`，再套 [product-rules.md](product-rules.md)
- 既有遊戲：只改缺口，不重拆已標準化的檔
- 故事／貼紙書：走單一入口（`stories/sticker.html?id=<slug>` 與 `sticker-books/play.html?id=<slug>`），禁止整包原始 HTML 貼進專案。
  - **157 格式貼紙故事標準指令鏈**：
    1. `node scripts/split-story-sticker.mjs <src.html> <slug> --dry-run`（確認格式 v3/v2/v1、重名與 `STORY.parent`）
    2. `node scripts/split-story-sticker.mjs <src.html> <slug>`（拆檔、清 `seek`/`sk`、改寫 `KPBKit.*`、轉 `cover.webp`／`bg/*.webp`、浮點壓縮與 `common-sprites.js` 去重）
    3. 將印出的物件樣板補入 `src/data/stories.js`（若已有同名 `scroll` 共用 `storyId`）
    4. `npm run test:smoke -- --filter=<slug> --capture-missing-thumbs`（驗證載入並補拍首頁縮圖）
    5. 電腦 `1280×800`＋手機 `390×844` 抽查實貼貼紙、無找東西、「給爸媽看」開合捲動不擋左上角返回膠囊
- **實戰避坑規則（貼紙故事）**：
  - `USE` 是以頁碼為 key 的物件（非陣列），移除任何精靈必同步清 `USE`，避免 `raster` 報錯。
  - 故事擴充 `PROP`／視覺 `FX`／`fade` 統一改掛 `KPBKit.*`（避免覆蓋 `engine.js` 音效 `FX`）；若 `KPBKit.FX` 內用到 `m()` 必宣告 `const m=(e,a,b)=>e>=a&&e<b;`。
  - 一律清除 `STORY.seek`、`seek`/`sk`、`A.seek()`、`A.p.sk` 與無其他引用的 seek 精靈（`validate.mjs` 會強制檢查）。
  - 若同時有 CSV 與 HTML `note`，保留獨立 `<small>` 的 `note` 並去除 CSV `orig` 尾端重複括號出處備註。
  - 重複性批次搬運、拆檔、轉圖與檢查優先寫確定性腳本，或派 `kpb-porter`（`flash`）／`kpb-qa`（`flash`/`flash_lite`）子代理處理以節省主模型額度。
- 只壓未壓過的圖：`npm run media:optimize -- --apply <目標路徑>`
- 缺縮圖才截 `assets/thumbs/<id>.jpg`

### 6. 驗證

每款改完：

1. 用瀏覽器走一輪：簡單／普通／困難、彈窗切換、桌面 1280×800、手機 390×844，確認不擋返回膠囊
2. `npm run validate` 必須 0 errors

整批結束再跑 `npm run test:smoke`，必須 0 page errors、0 console errors、0 local 404s。

使用者有要求才 commit；一款一筆，不 push。

### 7. 回報

用短清單回報：已改、已跳過、暫停待確認、驗證結果。不要重貼技能全文。

### 8. 自我更新

使用者更正分類、跳過名單、預設難度、閘門條件、驗證步驟或回報格式時：

1. 改**這一份**技能與其 reference，不要另開新技能
2. 把更正寫成下次可直接執行的規則
3. 若更正會改到 `AGENTS.md` 的收錄閘門，一併改那一段
4. 若更正會違反 always-on hook，先停下來問

## 既有拆檔與驗收

- 遊戲拆檔：[game-refactor.md](game-refactor.md)
- 批次拆檔與匯入可派 `kpb-porter`，每批 4～6 款
- 校驗與縮圖可派 `kpb-qa`
- 主代理負責閘門、產品規則、共用引擎、超過 2,500 行的複雜檔
