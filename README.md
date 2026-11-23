# 小小遊樂箱 (KidsPlaybox)

給孩子的互動遊戲與教材集合。首頁 `index.html` 統一列出所有內容。

## 目前結構

```
KidsPlaybox/
├── index.html                  # 首頁（內容列表由 CONTENT_ITEMS 產生）
├── README.md                   # 專案說明與規劃
├── games/                      # 互動遊戲（每個遊戲一個資料夾）
│   ├── fire-truck/
│   │   └── index.html          # 消防車救火大冒險
│   └── traffic-light/
│       └── index.html          # 工程車紅綠燈大冒險
├── lessons/                    # 教材（未來新增）
├── assets/                     # 共用資源：圖片、音效、字體（未來新增）
└── (.gitkeep 讓空資料夾可被 git 追蹤)
```

## 規劃原則

- **一個內容一個資料夾**：遊戲或教材都放在 `分類/內容名稱/index.html`，之後若要加入圖片或音效，可放在該資料夾內，避免檔案混在一起。
- **分類資料夾**：`games/` 放遊戲、`lessons/` 放教材。新分類就新增一個同級資料夾。
- **共用資源集中**：多個內容共用的素材放在 `assets/`，路徑統一用相對路徑引用。
- **資料集中管理**：首頁的 `CONTENT_ITEMS` 陣列是唯一的內容清單，新增內容只要：
  1. 把檔案放進對應分類資料夾
  2. 在 `CONTENT_ITEMS` 加一筆資料（`category`、`href`、`emoji` 等欄位）

## 命名慣例

- 資料夾與檔名使用小寫英文加連字號，例如 `traffic-light`。
- 顯示用的中文名稱只寫在首頁資料與各頁面的 `<title>` 中。
- 每個內容資料夾的入口一律是 `index.html`，方便直接以資料夾路徑連結。

## 未來可能的調整

- 教材頁若數量變多，可在 `CONTENT_ITEMS` 加上 `ageRange` 篩選或分類頁。
- 若遊戲數量與共用程式碼增加，可再考慮抽出共用的 CSS／JS 到 `assets/`。
- 若改用框架（如 Next.js），再依當時需求重新規劃目錄，目前維持純 HTML 最簡單。
