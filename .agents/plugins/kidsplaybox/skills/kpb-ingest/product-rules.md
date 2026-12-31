# 遊戲產品規則

適用於已知類型的遊戲。產品閘門裡的款式先問過再套。

## 目標體驗

- 可以一直玩。畫面不再出現「第 N 關」、選關、固定題數上限、收集滿就結束。
- 難度固定為 **簡單／普通／困難**。
- 拿掉獨立難度按鈕。點原本的難度提示區塊，用 `shared/shell/diff-picker.js` 的 `KPBDiffPicker` 彈窗切換。
- 玩法分頁、角色、記憶秒數、自訂題目、列印這類「不是難度」的控制留下。
- 難度用物件數量、盤面大小、干擾來拉開。操作與畫風維持原樣。
- 所有提供三檔難度的遊戲，預設一律為 **簡單**（`easy`）。
- 難度寫入 `KPBStorage('<slug>')`，鍵名用 `diff`，值用 `easy`／`normal`／`hard`。

## 接線

`index.html` 依序載入：

```html
<script src="../../shared/utils/storage.js"></script>
<script src="../../shared/shell/diff-picker.js"></script>
<script src="../../shared/game/audio.js"></script>
```

新遊戲推薦使用 `createState()`（自動處理預設 `easy`、`KPBStorage` 讀寫、提示文字與 `aria-label`、`mount`）：

```js
const diffState = window.KPBDiffPicker.createState({
  slug: '<slug>',
  trigger: '#diff-pill',
  onChange: (next) => { /* 重開一題 */ }
});
```

既有遊戲可沿用 `mount()`：

```js
window.KPBDiffPicker?.mount({
  getDiff: () => diff,
  setDiff: (key) => { /* 寫入難度、存檔、重開一題 */ }
});
```

音效優先使用 `window.KPBGameAudio`（自動綁定首次手勢解鎖、背景靜音保護、`play('tap'|'pick'|'ok'|'wrong'|'pop'|'flip'|'win')`、`tone`/`chord`/`noise` 與 `bindMuteButton`）。

提示區塊加上可點的 `aria-label`，例如「目前難度簡單，點一下選擇難度」。畫布遊戲也要能點到同一塊提示。

舊的自製難度對話框改接 `KPBDiffPicker`，不要留第二套。

## 標籤

畫面只使用：簡單、普通、困難。簡易改簡單，挑戰改困難。

「下一關」「換一題」「隨機換圖」若只是再開一題，可以留。不要再用它表示關卡進度。

## HUD

返回膠囊預設在左上。提示區塊與分數不可擋住它。必要時把 HUD 下移，或把返回膠囊改到 `data-pos="top-right|bottom-left|bottom-right"`。

## 驗證清單

- 清掉該款儲存後，預設難度正確
- 簡單、普通、困難各能開出一題，盤面或節奏有差
- 點提示區塊會開共用彈窗，切換後提示文字跟著變
- 沒有殘留獨立難度列，也沒有「第 N 關」
- 桌面 1280×800 與手機 390×844 都不擋返回膠囊
- 重新整理後仍記得上次難度
- 困難若會改第一題教學盤面，重載後不能因數量檢查失敗
