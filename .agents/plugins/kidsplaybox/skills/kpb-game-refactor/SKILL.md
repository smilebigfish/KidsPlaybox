---
name: kpb-game-refactor
description: >-
  將 KidsPlaybox 的單檔 HTML 遊戲拆分為標準 Zero-Build 模組目錄（index.html + style.css + main.js，選配 data.js），同時保留原功能、接上本地 Three.js、back-pill 返回膠囊與安全 localStorage。
---

# kpb-game-refactor：單檔遊戲拆分規範

## 目標目錄結構

```text
games/<slug>/
├── index.html    # 純 HTML 骨架（含 <link rel="stylesheet" href="style.css">、<script type="module" src="main.js">、back-pill.js）
├── style.css     # 原本 <style> 區塊內容
├── main.js       # 原本 <script> 遊戲邏輯（若使用全域 Three.js，維持 classic script 載入順序，避免 module 作用域問題）
└── data.js       # （選配）獨立大型關卡陣列/題庫（>5KB）
```

## 關鍵規則與避坑

1. **Classic Script vs ES Module**：
   - 若遊戲依賴全域變數（如 `THREE`、`OrbitControls`）或 HTML inline 事件屬性（如 `onclick="startGame()"`），**優先保留 `<script src="main.js" defer></script>`**（或在 `main.js` 明確掛回 `window`），避免 `type="module"` 造成 ReferenceError。
2. **Three.js 本地離線化**：
   - 外部 `cdnjs`/`jsdelivr` 的 `three.min.js` r128 統一改指 `../../shared/vendor/three.r128.min.js`。
   - 外部 `OrbitControls.js` r128 統一改指 `../../shared/vendor/OrbitControls.r128.js`。
   - `prism-tiles` 專屬版本改指 `../../shared/vendor/three.prism.min.js`。
   - ESM `three@0.170.0` importmap 統一改指 `../../shared/vendor/three-0.170/`。
   - 內嵌 ~600KB 的 minified Three.js 單行必須移除，改引本地 `shared/vendor/` 對應版本。
3. **返回首頁導覽**：
   - 在 `</body>` 前插入 `<script src="../../shared/shell/back-pill.js" defer></script>`。
4. **不可破壞原本行為與列印樣式**：
   - 原有 `@media print` 完整保留在 `style.css`。
   - 所有相對資源路徑與 `localStorage` 讀取向下相容。
## 共用遊戲模組（新遊戲優先使用）

新增或大幅改版遊戲時，**優先引用共用模組**，避免重複實作 `AudioContext` 解鎖、難度狀態與 `localStorage` 讀寫。既有穩定遊戲維持原樣，待日後修 bug 或擴充時再漸進替換。

`index.html` 建議載入順序：

```html
<script src="../../shared/utils/storage.js"></script>
<script src="../../shared/shell/diff-picker.js"></script>
<script src="../../shared/game/audio.js"></script>
<script src="main.js" defer></script>
<script src="../../shared/shell/back-pill.js" defer></script>
```

`main.js` 精簡接線：

```js
const diffState = window.KPBDiffPicker.createState({
  slug: '<slug>',
  trigger: '#diff-pill',
  onChange: () => startRound(),
});
// 讀取目前難度：diffState.get()（預設 'easy'）
// 播放音效：window.KPBGameAudio.play('ok' | 'wrong' | 'tap' | 'pick' | 'pop' | 'flip' | 'win')
// 靜音按鈕：window.KPBGameAudio.bindMuteButton('#mute-btn', { storageSlug: '<slug>' });
```

## 驗證
- 每次拆分後執行 `node scripts/smoke-test.mjs --filter=games/<slug>/` 確認 0 error、0 404。
