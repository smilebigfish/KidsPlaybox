# 分類與閘門

先判定來源是什麼，再決定自動做、改產品規則，或暫停。

## 來源類型

| 類型 | 特徵 | 去處 |
| --- | --- | --- |
| `game` | 可玩的單檔或 `games/<slug>/` | 對上既有 `theme` × `quadrant`；有 `@media print` 就標 `printable: true` |
| `story` / `sticker` | 含 `SPR`、`STORY`、`BOOK` 或 `KIT`（157 格式含 `STORY.parent`） | 跑 `scripts/split-story-sticker.mjs` 拆至 `stories/<slug>/sticker/`，走 `stories/sticker.html?id=<slug>` |
| `story` / `scroll` | 內嵌 Three.js 與 `window.__IMG` | `stories/<slug>/scroll/`，維持單檔並掛 `back-pill.js` |
| `sticker-book` | 含 `allStickers`、`SYMBOLS` 與貼紙／背景資產 | `sticker-books/<slug>/`，接入 `shared/engines/sticker-book/` |

`theme`、`quadrant`、`kind`、`format` 以 `src/data/taxonomy.js` 為準。

## 貼紙故事單檔版本判定與整合策略（157 格式規則）

未來貼入新單檔 HTML 時，先用 `node scripts/split-story-sticker.mjs <src.html> <slug> --dry-run` 判斷格式：

| 版本指紋 | 判斷條件 | 整合動作 |
| --- | --- | --- |
| **v3（157 格式，標準）** | 含 `function KIT(` 且含 `STORY.parent` | 直接沿用 `STORY.parent`（`orig`/`adapt`/`tip[,note]`）、移除 `seek`/`sk`、剝除重複 `KIT`、轉 WebP、零 CSV 依賴 |
| **v2（61–155 格式）** | 含 `function KIT(` 但無 `STORY.parent` | 同上拆檔，並停下補齊 `STORY.parent`（由 CSV 或使用者提供） |
| **v1（1–60 格式）** | 無 `function KIT(`、直接呼叫 `BOOK({` | 同上拆檔清 `seek`/`sk`/`A.seek()`，並補齊 `STORY.parent` |

**重名與衝突判定**：
- `src/data/stories.js` 已有同名 `scroll`：沿用該長卷的 `storyId` 與 `kind` 串接。
- `src/data/stories.js` 已有同名 `sticker`：屬覆寫更新，勿重複新增目錄項目。
- 單檔內含 `shared/engines/story-sticker/` 尚無的新 UI 或互動元件：觸發 New-Type Gate，先評估抽取共用模組。

**`kind` 快速歸類準則**：
- 成語、中國民間故事、歷史典故 → `folk`
- 伊索寓言、動物／哲理寓言 → `fable`
- 世界童話（格林、安徒生、歐洲民間） → `world`
- 聖經故事 → `bible`

## New-Type Gate

出現任一項就暫停，說明結構特徵與建議，等確認：

- `tools/`、`lessons/`，或未定義的新 `category`
- 既有 `theme` / `quadrant` / `format` / `kind` 對不上，需要擴充篩選列
- 全新互動引擎，而且之後會量產多篇，需要評估新的 `shared/engines/`

## 遊戲處理桶

讀 `games/<slug>/` 與目錄說明後，只放進一桶：

1. **跳過**：使用者已確認不處理
2. **已完成**：已無限玩、已有簡單／普通／困難、已從提示區塊開共用彈窗
3. **改上限或補三檔**：還有關卡上限、固定題數、缺三檔，或殘留「第 N 關」／選關
4. **只改 UI**：已無限且已有三檔，但還有獨立難度按鈕，或標籤仍是簡易／挑戰
5. **產品閘門**：硬加三檔會改掉核心玩法

目前已確認跳過：趕走小怪獸、天氣魔法師、三色混色實驗室、百變表情小劇場、ABC 運筆、注音運筆、旋律小音階。

目前產品閘門、輪到時先問：

- 沙盒／觀察：消防車冒險、星光汽車小鎮、星光動物園、磁力片積木
- 觀察／手作／列印：種子長大、小獅子吃飯、點心等分盤
- 固定課綱或固定棋盤：十格框公車、果園採果、小眼動動看
- 彈珠台 v1／v2：動作規則本身，不是題庫關卡

使用者後來改了跳過或閘門決定，把新名單寫回這裡。

## 規劃時要回答的問題

- 現在能不能一直玩？結束條件是什麼？
- 現在有幾檔難度？預設是哪一檔？
- 難度是獨立按鈕、舊對話框，還是提示區塊？
- 哪些控制不是難度，必須留下？
- 目錄說明有沒有寫死上限？
