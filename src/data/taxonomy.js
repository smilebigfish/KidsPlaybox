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

/* 內容類型（第一層）與宣告式篩選定義。新增類型（如 tool / lesson）只需在此加一筆即可。 */
export const CATEGORY_LIST = [
  {
    id: 'game',
    dir: 'games',
    label: '遊戲',
    unit: '個遊戲',
    filters: [
      { key: 'theme', query: 'theme', style: 'pill', ariaLabel: '主題分類', showCount: true, options: THEME_LIST },
      { key: 'quadrant', query: 'quadrant', style: 'underline', ariaLabel: '玩法分類', options: QUADRANT_LIST },
    ],
    toggles: [
      { key: 'printable', query: 'printable', label: '只看可列印' },
    ],
  },
  {
    id: 'story',
    dir: 'stories',
    label: '故事',
    unit: '個故事',
    requireStoryId: true,
    tagFilterKey: 'format',
    filters: [
      { key: 'format', query: 'format', style: 'pill', ariaLabel: '故事形式', showCount: true, options: STORY_FORMAT_LIST },
      { key: 'kind', query: 'kind', style: 'underline', ariaLabel: '故事來源', options: STORY_KIND_LIST },
    ],
    toggles: [],
  },
  {
    id: 'sticker-book',
    dir: 'sticker-books',
    label: '貼紙書',
    unit: '本貼紙書',
    filters: [],
    toggles: [],
  },
];
