# KidsPlaybox（小小遊樂箱）專案憲法與 AI 協作規範

本專案為 **Zero-Build 純靜態多頁網站**（不依賴打包器，直接以靜態 HTTP 伺服器執行）。所有開發、新內容收錄與重構一律遵守以下規範。

## 1. 目錄結構與單一真實來源

- `index.html`：精簡首頁骨架（禁止硬編碼內容陣列與 `cdn.tailwindcss.com`）。
- `src/data/`：首頁目錄單一真實來源（`taxonomy.js`、`games.js`、`stories.js`、`sticker-books.js`、`index.js`）。
- `src/home/app.js`：首頁篩選狀態機與 URL Query 同步。
- `assets/css/home.css`：首頁靜態樣式；`assets/thumbs/<id>.jpg`：首頁封面縮圖（960×600）。
- `shared/shell/back-pill.js`：全站統一「← 回遊樂箱」半透明返回膠囊（保留首頁篩選參數；預設左上角，可加 `data-pos="top-right|bottom-left|bottom-right"` 避開遊戲 HUD）。
- `shared/shell/diff-picker.js`：全站統一三檔難度彈窗（`KPBDiffPicker`；新遊戲優先用 `createState()` 整合預設 `easy`、`KPBStorage` 讀寫與觸發元件綁定）。
- `shared/game/audio.js`：遊戲共用 WebAudio 音效與首次手勢自動解鎖封裝（`KPBGameAudio`；新遊戲優先使用）。
- `shared/utils/storage.js`：`localStorage` 命名空間與無痕模式防護封裝（`kpb:<slug>:` 前綴）。
- `shared/vendor/`：本地離線版第三方函式庫（`three.r128.min.js`、`OrbitControls.r128.js`、`three.prism.min.js`、`three-0.170/`），禁止重複內嵌或混用外部 CDN。
- `shared/engines/`：
  - `sticker-book/`：14 本主題貼紙書共用引擎（搭配單一入口 `sticker-books/play.html?id=<slug>`）。
  - `story-sticker/`：157 篇互動貼紙故事共用引擎（`engine.js`、`engine.css`、`kit.js` 含 `KPBKit` 擴充接口、`common-sprites.js` 共用精靈池；內建目錄「給爸媽看」`STORY.parent`，已移除找東西功能，搭配單一入口 `stories/sticker.html?id=<slug>`）。
- `games/<slug>/`：標準模組結構 `index.html` + `style.css` + `main.js`（選配 `data.js` 放題庫/關卡）。
- `stories/sticker.html`：互動貼紙故事單一閱讀器入口（以 `?id=<slug>` 載入對應資料）。
- `stories/<slug>/sticker/`：`sprites.js`（精簡後前景 SVG 圖庫 + `STORY.cover` + `STORY.parent` `{orig,adapt,tip[,note]}` + `bg/*.webp` 引用，禁含 `STORY.seek`）+ `story.js`（故事腳本）+ `cover.webp`（封面圖）+ `bg/*.webp`（各頁背景圖）。
- `stories/<slug>/scroll/`：外部打包 3D 長卷產物，維持單檔並掛載 `back-pill.js`。
- `sticker-books/play.html`：主題貼紙書單一閱讀器入口（以 `?id=<slug>` 載入對應資料）。
- `sticker-books/<slug>/`：`data.js`（不含冗餘 `symbols`）+ `assets/`（扁平 ID 檔名，`stickers/*.webp`、`silhouettes/*.webp`、`backgrounds/*.jpg`、`font/StickerLabelTC.otf`）。
- `_inbox/`：待收錄新內容的收件匣。

## 2. 圖片與媒體規範（只壓未壓過的圖）

- **執行壓縮**：未壓縮 PNG（32-bit RGBA `color_type=6` 或 `color_type=4`）一律執行 `npm run media:optimize -- --apply <目標路徑>`，透過 `cwebp -q 85 -alpha_q 90` 轉為 `.webp`。
- **禁止二次重壓**：已壓縮的 `.jpg`、`.webp`、indexed `.png`（`color_type=3`）與既有 `assets/thumbs/*.jpg` 一律跳過不重壓。
- **向量圖與圖庫**：故事貼紙書的前景 `SPR` 為純向量 SVG 字串（做浮點精度壓縮並與 `common-sprites.js` 精準去重）；靜態封面與 2000×1000 全景 `bg.*` 圖層則渲染為 `cover.webp` / `bg/*.webp`。

## 3. 新內容收錄與「新類型閘門」（New-Type Gate）

當使用者說「處理 `_inbox`」、丟入新檔案、要求分類／重構，或要求全站遊戲產品規則時，啟動 `kpb-ingest` 技能。判斷細節以該技能的 `judgment.md` 與 `product-rules.md` 為準；使用者更正後就地更新該技能。

- **已知類型（自動完成、不重複詢問）**：
  - `game`：可歸入既有 6 大 `theme` × 4 大 `quadrant`（偵測 `@media print` 自動標記 `printable: true`）。遊戲預設可無限玩，並提供簡單／普通／困難（所有提供三檔難度的遊戲，預設難度一律為 簡單 / easy）；點原本難度提示區塊，用 `shared/shell/diff-picker.js` 切換。
  - `story`：`sticker`（支援 157 格式 v3 單檔 `KIT` + `STORY.parent`，及舊版 v1/v2；一律跑 `scripts/split-story-sticker.mjs` 拆檔轉 WebP、移除找東西功能並走 `stories/sticker.html?id=<slug>`，禁止整包原始 HTML 貼進專案）或 `scroll`（3D 立體長卷），可歸入既有 4 大 `kind`，同名故事優先串接既有 `storyId`。
  - `sticker-book`：符合主題貼紙書結構。
- **強制暫停討論條件**：
  - 屬於 `tools/`、`lessons/` 或未定義的新 `category`。
  - 既有 `theme` / `quadrant` / `format` / `kind` 無法準確分類，需擴充篩選列。
  - 全新互動引擎且預期未來會量產多篇，需評估是否抽取新 `shared/engines/`。
  - 故事單檔內出現現有 `shared/engines/story-sticker/` 未支援的新 UI 或互動元件，需先評估是否抽進共用引擎。
  - 遊戲屬於沙盒、觀察、手作、固定課綱或彈珠台，硬加三檔會改掉核心玩法。

## 4. 模型分級與自動排程規範

| 層級 | 執行角色 | 建議模型級別 | 職責 |
| --- | --- | --- | --- |
| L1 架構與疑難 | 主代理 | 高階推理（`pro` / 主對話） | 新類型設計討論、共用引擎修改、>2,500 行複雜 3D 或壓縮混淆檔 |
| L2 標準拆解與匯入 | `kpb-porter` 子代理 | 均衡 / 快速（`inherit` 或 `flash`） | `_inbox/` 已知類型拆檔上架、批次重構（每批 4～6 款平行派發，隔離 Context、省額度） |
| L3 校驗與縮圖驗收 | `kpb-qa` 子代理 | 輕量高速（`flash` / `flash_lite`） | 執行 `npm run validate`、`npm run test:smoke`、自動拍封面縮圖與產出精簡驗收報告 |

> 重複性批次搬運、拆檔、轉圖與檢查優先寫成確定性腳本，或委派 `kpb-porter`／`kpb-qa` 子代理執行，避免在主高階模型對話中逐筆處理耗費額度。

## 5. 完成前必跑驗證

任何結構異動、新增內容或批次重構結束前，必須通過：
1. `npm run validate`（0 errors）
2. `npm run test:smoke`（0 page errors、0 console errors、0 local 404s）
