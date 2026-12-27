# 小小遊樂箱 (KidsPlaybox)

給孩子的遊戲、故事與教材。首頁 `index.html` 統一列出所有內容。

## 目前結構

```
KidsPlaybox/
├── index.html                      # 首頁（內容由 CONTENT_ITEMS 產生）
├── README.md
├── games/                          # 互動遊戲，一個遊戲一個資料夾
│   └── <game-slug>/index.html
├── stories/                        # 故事，一個故事一個資料夾，內含各種呈現形式
│   └── <story-slug>/
│       ├── scroll/index.html       # 立體長卷
│       └── sticker/index.html      # 貼紙書
├── sticker-books/                  # 主題貼紙書，一本一個資料夾，圖片與字型放在各自的 assets/
│   └── <book-slug>/index.html
├── tools/                          # 工具（未來新增）
│   └── <tool-slug>/index.html
├── lessons/                        # 教材（未來新增）
└── assets/                         # 共用圖片、音效、字體（未來新增）
```

## 分類設計

首頁分兩層。第一層是內容類型，第二層是該類型自己的篩選條件。

| 類型 (`category`) | 資料夾 | 篩選條件 |
|---|---|---|
| 遊戲 `game` | `games/` | 主題 `theme`、四象限 `quadrant`、可列印 `printable` |
| 故事 `story` | `stories/` | 形式 `format`（`scroll` 立體長卷 / `sticker` 貼紙書）、來源 `kind`（`world` 世界童話 / `fable` 伊索寓言 / `folk` 民間故事 / `bible` 聖經故事） |
| 貼紙書 `sticker-book` | `sticker-books/` | 無，只有搜尋 |
| 工具 `tool`（未來） | `tools/` | 待定，依工具類型再決定 |

### 遊戲的四象限

橫軸是動手操作／動腦思考，縱軸是玩樂／學習。

| | 玩樂 | 學習 |
|---|---|---|
| 動手操作 | 玩一玩 `play` | 做中學 `craft` |
| 動腦思考 | 解謎題 `puzzle` | 學知識 `knowledge` |

### 故事的設計

- 同一個故事放同一個資料夾，不同呈現形式放在子資料夾（`scroll/`、`sticker/`）。
- 首頁每個「故事 × 形式」是一筆資料，用 `storyId` 串起同一個故事。
- 目前有「立體長卷」和「貼紙書」兩種形式。新增形式時，在 `STORY_FORMAT_LIST` 加一筆，並新增對應子資料夾。

## 新增內容的步驟

1. 把檔案放進對應資料夾，入口檔名固定為 `index.html`。
2. 在 `index.html` 的 `CONTENT_ITEMS` 加一筆資料。
   - 遊戲：`id`、`category: 'game'`、`theme`、`quadrant`、`title`、`description`、`ageRange`、`href`，含列印功能再加 `printable: true`。
   - 故事：`id`（故事名-形式）、`category: 'story'`、`format`、`kind`、`storyId`、`title`、`description`、`ageRange`、`href`。
   - 貼紙書：`id`（主題名-sticker-book）、`category: 'sticker-book'`、`title`、`description`、`ageRange`、`href`。
3. 新增類型時，在 `CATEGORY_LIST` 加一筆，需要篩選時再到 `FILTER_ROW_LIST` 設定該類型的篩選列。

## 命名慣例

- 資料夾與檔名使用小寫英文加連字號，例如 `traffic-light`。
- 中文名稱只寫在首頁資料與各頁面的 `<title>`。
- `id` 全站唯一。
