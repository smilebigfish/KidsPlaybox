# 小小遊樂箱 (KidsPlaybox)

給孩子的遊戲、故事與主題貼紙書。**Zero-Build 純靜態多頁架構**，無需打包即可透過任意靜態伺服器執行。

## 專案結構

```text
KidsPlaybox/
├── index.html                  # 精簡首頁骨架
├── AGENTS.md                   # AI 協作與自動化收錄規範（模型分級、新類型閘門）
├── package.json                # 開發期驗證與本地預覽腳本（零執行期依賴）
├── _inbox/                     # 待收錄收件匣（丟入新檔後說「處理 _inbox」即可自動上架）
├── assets/
│   ├── css/home.css            # 首頁靜態樣式（已移除 Tailwind Play CDN）
│   ├── fonts/                  # 共用字型授權與資源
│   └── thumbs/<id>.jpg         # 首頁封面縮圖（960×600）
├── src/
│   ├── data/                   # 首頁目錄單一真實來源（taxonomy/games/stories/sticker-books）
│   └── home/app.js             # 首頁篩選與 URL Query 同步
├── shared/
│   ├── shell/back-pill.js      # 全站左上角半透明「← 回遊樂箱」膠囊
│   ├── utils/storage.js        # localStorage 命名空間與無痕模式防護
│   ├── vendor/                 # 離線版 Three.js / OrbitControls
│   └── engines/
│       ├── sticker-book/       # 14 本主題貼紙書共用引擎
│       └── story-sticker/      # 60 篇互動貼紙故事共用引擎
├── games/<slug>/               # 53 款獨立遊戲（index.html + style.css + main.js）
├── stories/<slug>/
│   ├── scroll/index.html       # 3D 立體長卷（黑盒單檔 + back-pill.js）
│   └── sticker/                # index.html (殼層) + sprites.js + story.js
├── sticker-books/<slug>/       # index.html (殼層) + data.js + assets/(backgrounds/*.jpg, stickers/*.webp, silhouettes/*.webp)
├── scripts/                    # validate / smoke-test / optimize-media / split-* 維護腳本
└── .agents/plugins/kidsplaybox/ # 專案專屬自動化技能（kpb-ingest、kpb-game-refactor）與子代理（kpb-porter、kpb-qa）
```

## 常用指令

```bash
npm run dev              # 啟動本地靜態伺服器（預設 http://127.0.0.1:4173）
npm run validate         # 校驗目錄唯一性、目標檔案與縮圖完整性
npm run test:smoke       # 啟動無頭瀏覽器巡檢全站頁面（0 error / 0 local 404）
npm run media:optimize   # 檢測未壓縮 PNG（加 -- --apply <路徑> 轉為 WebP，自動跳過已壓縮圖）
```

## 新增內容方式

1. 直接把新產出的單檔 HTML 或資料夾丟進 `_inbox/`。
2. 告知 AI「處理 `_inbox`」即可自動分類、拆檔／接共用引擎、智慧壓圖、補截封面縮圖、寫入 `src/data/*.js` 並完成驗證。
3. 若屬於全新類型（如 `tools/`、`lessons/` 或需新篩選標籤），會先暫停並與你確認結構設計後再調整放入。
