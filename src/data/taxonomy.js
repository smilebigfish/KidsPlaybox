/* 內容類型（第一層）。之後新增「工具」類別，在此加一筆並設定 unit 即可，有篩選列才需要 filterGroupId。 */
    export const CATEGORY_LIST = [
      { id: 'game', label: '遊戲', unit: '個遊戲', filterGroupId: 'game-filters' },
      { id: 'story', label: '故事', unit: '個故事', filterGroupId: 'story-filters' },
      { id: 'sticker-book', label: '貼紙書', unit: '本貼紙書' },
    ];

/* 故事形式：同一個故事可以有不同的呈現方式。新增形式在此加一筆，並在故事資料夾下新增對應子資料夾。 */
    export const STORY_FORMAT_LIST = [
      { id: 'all', label: '全部形式' },
      { id: 'scroll', label: '立體長卷' },
      { id: 'sticker', label: '貼紙書' },
    ];

/* 故事來源 */
    export const STORY_KIND_LIST = [
      { id: 'all', label: '全部來源' },
      { id: 'world', label: '世界童話' },
      { id: 'fable', label: '伊索寓言' },
      { id: 'folk', label: '民間故事' },
      { id: 'bible', label: '聖經故事' },
    ];

/* 主題分類：看遊戲的內容是什麼。新增主題在此加一筆。 */
    export const THEME_LIST = [
      { id: 'all', label: '全部' },
      { id: 'vehicle', label: '車輛與工程車' },
      { id: 'animal', label: '動物與自然' },
      { id: 'puzzle', label: '益智解謎' },
      { id: 'create', label: '創作與探索' },
      { id: 'literacy', label: '識字與語文' },
      { id: 'action', label: '動作闖關' },
    ];

/* 四象限：橫軸為動手操作／動腦思考，縱軸為玩樂／學習。 */
    export const QUADRANT_LIST = [
      { id: 'all', label: '全部玩法', hint: '' },
      { id: 'play', label: '玩一玩', hint: '動手操作 × 玩樂' },
      { id: 'puzzle', label: '解謎題', hint: '動腦思考 × 玩樂' },
      { id: 'craft', label: '做中學', hint: '動手操作 × 學習' },
      { id: 'knowledge', label: '學知識', hint: '動腦思考 × 學習' },
    ];
