---
name: kpb-ingest
description: >-
  KidsPlaybox 新內容自動收錄流程。當使用者要求處理 _inbox/ 或丟入新的遊戲、故事、貼紙書 HTML/資料夾時觸發，自動判斷分類、重構拆檔或接入共用引擎、只壓縮未壓過圖片、自動截圖補縮圖、寫入 src/data/*.js 並完成 validate 與 smoke test。若遇到未知新類型則暫停並提案討論。
---

# kpb-ingest：新內容自動收錄與上架

## 流程

1. **掃描來源**：檢查 `_inbox/`（或使用者指定路徑）內的檔案與目錄。
2. **類型與分類判別**：
   - 遊戲（`game`）：確認可對應 `src/data/taxonomy.js` 的 6 大 `theme` × 4 大 `quadrant`；若含 `@media print` 標記 `printable: true`。
   - 故事貼紙書（`story` / `sticker`）：特徵為含 `const SPR=`、`STORY`、`BOOK`、`START()`。確認 `kind`（`world`/`fable`/`folk`/`bible`）與 `storyId`。
   - 故事立體長卷（`story` / `scroll`）：特徵為內嵌 Three.js 與 `window.__IMG`。確認 `kind` 與 `storyId`。
   - 主題貼紙書（`sticker-book`）：特徵為含 `allStickers`、`SYMBOLS` 與 `assets/backgrounds/`、`assets/stickers/`。
3. **New-Type Gate（強制閘門）**：
   - 若無法歸入上述既有類型、或需新增篩選分類、或屬未來會量產的全新引擎：
     **立即暫停自動寫入**，向使用者說明結構特徵與建議新增的分類／資料夾設計，確認後再繼續。
4. **標準化重構與接線**：
   - `game`：依 `kpb-game-refactor` 技能拆為 `games/<slug>/{index.html,style.css,main.js[,data.js]}`，接上 `shared/shell/back-pill.js`（外部 Three.js 改指 `shared/vendor/`）。
   - `story/sticker`：執行 `node scripts/split-story-sticker.mjs <來源檔> <slug>` 拆為殼層 + `sprites.js` + `story.js`。
   - `story/scroll`：複製至 `stories/<slug>/scroll/index.html` 並確保 `</body>` 前載入 `../../../shared/shell/back-pill.js`。
   - `sticker-book`：移至 `sticker-books/<slug>/`、扁平化檔名並接入 `shared/engines/sticker-book/`。
5. **智慧壓圖**：
   - 對新目錄執行 `npm run media:optimize -- --apply <目標目錄>`（自動跳過已壓縮 JPG/WebP 與 indexed PNG）。
6. **縮圖與註冊**：
   - 若 `assets/thumbs/<id>.jpg` 不存在，使用 `node scripts/smoke-test.mjs --filter=<href> --screenshot=assets/thumbs/<id>.jpg` 自動截取 `960×600` 封面縮圖。
   - 在對應 `src/data/{games,stories,sticker-books}.js` 新增一筆資料（`id` 小寫英文加連字號、全站唯一）。
7. **驗收與清理**：
   - 執行 `npm run validate` 與 `npm run test:smoke -- --filter=<slug>`。
   - 全數通過後清空 `_inbox/` 中已處理的暫存檔，並回報精簡上架摘要。
