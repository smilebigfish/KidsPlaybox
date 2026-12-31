# 小小遊樂箱 (KidsPlaybox)

給孩子的遊戲、故事與主題貼紙書。**Zero-Build 純靜態多頁架構**，無需打包即可透過任意靜態伺服器執行。

## 專案結構（共 300 項內容）

```text
KidsPlaybox/
├── index.html                   # 精簡首頁骨架
├── AGENTS.md                    # AI 協作與自動化收錄規範（模型分級、新類型閘門）
├── package.json                 # 開發期驗證與本地預覽腳本（零執行期依賴）
├── _inbox/                      # 待收錄收件匣（丟入新檔後說「處理 _inbox」即可自動上架）
├── assets/
│   ├── css/home.css             # 首頁手繪水彩靜態樣式
│   ├── favicon.svg              # 網站 favicon
│   ├── fonts/                   # 共用字型授權與資源
│   └── thumbs/<id>.jpg          # 首頁封面縮圖（960×600，共 300 張）
├── src/
│   ├── data/                    # 首頁目錄單一真實來源（taxonomy/games/stories/sticker-books）
│   └── home/                    # app.js（篩選與 URL Query 同步）、icons.js（手繪 SVG 圖示）
├── shared/
│   ├── shell/
│   │   ├── back-pill.js         # 全站半透明「← 回遊樂箱」返回膠囊
│   │   └── diff-picker.js       # 統一三檔難度彈窗（KPBDiffPicker + createState）
│   ├── game/audio.js            # 遊戲共用 WebAudio 音效與手勢解鎖（KPBGameAudio）
│   ├── utils/storage.js         # localStorage 命名空間與無痕模式防護
│   ├── vendor/                  # 離線版 Three.js / OrbitControls
│   └── engines/
│       ├── sticker-book/        # 14 本主題貼紙書共用引擎
│       └── story-sticker/       # 157 篇互動貼紙故事共用引擎（engine/kit/common-sprites）
├── games/<slug>/                # 123 款獨立遊戲（index.html + style.css + main.js）
├── stories/
│   ├── sticker.html             # 互動貼紙故事單一入口（?id=<slug>）
│   └── <slug>/
│       ├── scroll/index.html    # 6 篇 3D 立體長卷（單檔 + back-pill.js）
│       └── sticker/             # sprites.js + story.js + cover.webp + bg/*.webp
├── sticker-books/
│   ├── play.html                # 主題貼紙書單一入口（?id=<slug>）
│   └── <slug>/                  # data.js + assets/(backgrounds/*.jpg, stickers/*.webp, silhouettes/*.webp, font/)
├── scripts/                     # validate / smoke-test / optimize-media / split-* / migrate-*
└── .agents/plugins/kidsplaybox/ # 自動化技能（kpb-ingest）與子代理（kpb-porter、kpb-qa）
```

## 常用指令

```bash
npm run dev              # 啟動本地靜態伺服器（預設 http://127.0.0.1:4173）
npm run validate         # 校驗目錄唯一性、目標檔案、縮圖與 STORY.parent/seek 規範
npm run test:smoke       # 啟動無頭瀏覽器巡檢全站頁面（可加 -- --filter=<關鍵字> --capture-missing-thumbs）
npm run media:optimize   # 檢測未壓縮 PNG（加 -- --apply <路徑> 轉為 WebP，自動跳過已壓縮圖）
```

## 新增內容方式

1. 直接把新產出的單檔 HTML 或資料夾丟進 `_inbox/`（或直接指定路徑）。
2. 告知 AI「處理 `_inbox`」，會自動區分遊戲／157 格式貼紙故事／主題貼紙書，執行對應拆檔腳本、轉 WebP、補齊縮圖、更新 `src/data/*.js` 並完成驗證。
3. 若屬於全新類型或包含共用引擎未支援的新 UI 元件，會先暫停與你確認結構設計後再調整放入。
