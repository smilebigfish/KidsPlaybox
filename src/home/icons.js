/* 手繪水彩風格 SVG 圖示與頁籤底圖模組（Zero-Build / 零外部相依） */

const STROKE = '#5f3d26';

export const TAB_ICONS = {
  game: `<svg viewBox="0 0 36 28" fill="none" aria-hidden="true">
    <path d="M9.6 8.2C14.8 7.6 21.1 7.7 26.4 8.3C30.4 8.8 33.1 12.1 32.7 16.5C32.4 19.7 31.1 22.8 28.6 23.6C26.4 24.3 24.3 22.4 22.9 20.6C22.2 19.7 21.1 19.3 19.8 19.3H16.2C14.9 19.3 13.8 19.7 13.1 20.6C11.7 22.4 9.6 24.3 7.4 23.6C4.9 22.8 3.6 19.7 3.3 16.5C2.9 12.1 5.6 8.8 9.6 8.2Z" fill="#f7e6ce" stroke="${STROKE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.5 11.4C13.8 10.6 22.2 10.6 27.2 11.5C29.4 11.9 30.8 13.8 30.7 16.2C30.5 18.8 29.3 21.2 27.8 21.6C26.2 22 24.8 20.4 23.7 19C22.8 17.8 21.3 17.3 19.7 17.3H16.3C14.7 17.3 13.2 17.8 12.3 19C11.2 20.4 9.8 22 8.2 21.6C6.7 21.2 5.5 18.8 5.3 16.2C5.2 13.8 6.5 11.7 8.5 11.4Z" fill="#fff4e3" opacity="0.72"/>
    <path d="M18 8.1C18.1 6.1 19.3 4.8 21.1 4.4C22.4 4.1 23.2 3.2 23.5 2.1" stroke="${STROKE}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M11.6 12.1V17.4M8.9 14.8H14.3" stroke="${STROKE}" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="24.8" cy="13.2" r="1.45" fill="#d97254" stroke="${STROKE}" stroke-width="1.05"/>
    <circle cx="27.2" cy="15.9" r="1.45" fill="#77a78e" stroke="${STROKE}" stroke-width="1.05"/>
    <circle cx="22.4" cy="15.9" r="1.45" fill="#e8b85b" stroke="${STROKE}" stroke-width="1.05"/>
    <circle cx="24.8" cy="18.3" r="1.3" fill="#6b9ec2" stroke="${STROKE}" stroke-width="1.05"/>
    <path d="M16.4 14.9H19.6" stroke="${STROKE}" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
  </svg>`,

  story: `<svg viewBox="0 0 36 28" fill="none" aria-hidden="true">
    <path d="M3.8 9.2L17.9 12.6L32.2 9.1L30.8 22.7L18 25.4L5.2 22.8L3.8 9.2Z" fill="#d9a15a" stroke="${STROKE}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M5.4 6.6C10 5.5 14.8 6.9 18 9.4V23.4C14.7 21.1 10.1 20.1 5.6 21.1L5.4 6.6Z" fill="#fffaf0" stroke="${STROKE}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M30.6 6.6C26 5.5 21.2 6.9 18 9.4V23.4C21.3 21.1 25.9 20.1 30.4 21.1L30.6 6.6Z" fill="#fdf2dc" stroke="${STROKE}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.5 10.6C10.9 10.3 13.4 10.9 15.5 12" stroke="#b98a5f" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M8.6 13.9C11 13.6 13.4 14.2 15.4 15.2" stroke="#b98a5f" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M8.7 17.2C11 16.9 13.3 17.5 15.2 18.4" stroke="#b98a5f" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M27.5 10.6C25.1 10.3 22.6 10.9 20.5 12" stroke="#b98a5f" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M27.4 13.9C25 13.6 22.6 14.2 20.6 15.2" stroke="#b98a5f" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M27.3 17.2C25 16.9 22.7 17.5 20.8 18.4" stroke="#b98a5f" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`,

  'sticker-book': `<svg viewBox="0 0 36 28" fill="none" aria-hidden="true">
    <path d="M8.5 4.2L26.2 3.1C27.5 3.1 28.4 4.1 28.6 5.4L30.2 22.4C30.4 23.7 29.4 24.8 28.1 25L10.4 26.2C9.1 26.3 8 25.3 7.8 24L6.3 6.8C6.2 5.4 7.2 4.3 8.5 4.2Z" fill="#fffaf0" stroke="${STROKE}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M22.2 25.3L29.4 20.1C29.8 21.8 29.6 23.7 28.2 24.7L22.2 25.3Z" fill="#e5edf3" stroke="${STROKE}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M13.6 7.3L14.7 9.5L17.1 9.8L15.3 11.4L15.8 13.8L13.6 12.6L11.4 13.8L11.9 11.4L10.1 9.8L12.5 9.5L13.6 7.3Z" fill="#f5c65b" stroke="${STROKE}" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M22.8 7.5C24.7 7.1 25.9 8.7 25.4 10.6C24.9 12.3 22.8 13.4 21 13.2C20.5 11.3 20.9 8 22.8 7.5Z" fill="#9bc7a4" stroke="${STROKE}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="14.2" cy="18.8" r="2.9" fill="#e89a9d" stroke="${STROKE}" stroke-width="1.15"/>
    <circle cx="14.2" cy="18.8" r="1" fill="#fff6e6"/>
    <path d="M22.8 16.4L24.5 19.6L21.1 20.1L22.8 16.4Z" fill="#90bdd8" stroke="${STROKE}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="24.2" cy="21.2" r="1" fill="#f2b26e"/>
  </svg>`,

  favorites: `<svg viewBox="0 0 36 28" fill="none" aria-hidden="true">
    <path d="M18 3.6L21.9 10.3L29.6 11.7L24.3 17.5L25.3 25.1L18 21.8L10.7 25.1L11.7 17.5L6.4 11.7L14.1 10.3L18 3.6Z" fill="#f8d268" stroke="${STROKE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 6.4L20.6 11L25.9 12L22.3 15.8L23 21.1L18 18.8" fill="#ffe694" opacity="0.68"/>
    <path d="M5.2 6.8L5.9 8.7L7.8 9.4L5.9 10.1L5.2 12L4.5 10.1L2.6 9.4L4.5 8.7L5.2 6.8Z" fill="#f7ca57"/>
    <path d="M31.2 5.4L31.7 6.8L33.1 7.3L31.7 7.8L31.2 9.2L30.7 7.8L29.3 7.3L30.7 6.8L31.2 5.4Z" fill="#f7ca57"/>
    <circle cx="28.6" cy="21.5" r="1.2" fill="#e9a949"/>
  </svg>`,
};

/* 水彩檔案夾頁籤底圖（手繪有機邊緣 + 多層水彩暈染濾鏡 + 雙層鉛筆墨線） */
export const TAB_BG_SVGS = {
  game: `<svg class="tab-bg-svg" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kpb-wc-game" x1="0" y1="0" x2="1" y2="0.9">
        <stop offset="0%" stop-color="#f1c4ab"/>
        <stop offset="46%" stop-color="#e9ae8f"/>
        <stop offset="100%" stop-color="#e09a78"/>
      </linearGradient>
    </defs>
    <g filter="url(#kpb-wc-edge)">
      <path d="M5 76C4 52 3 28 6.5 17C9 9 16 5.6 28 5.1C76 3.5 134 2.9 188 3.9C219 4.5 245 3.6 260 6.3C270 8.2 273.8 14.6 274.8 24.5C275.8 39 275.2 58 275.2 76Z" fill="url(#kpb-wc-game)"/>
      <ellipse cx="76" cy="28" rx="64" ry="20" fill="#fbe0cf" opacity="0.46"/>
      <ellipse cx="212" cy="54" rx="58" ry="18" fill="#cf7d59" opacity="0.22"/>
      <path d="M18 17C64 11 114 15 164 10C196 7 232 11 254 15" stroke="#fff0e4" stroke-width="5" stroke-linecap="round" opacity="0.34" fill="none"/>
      <circle cx="42" cy="58" r="2.2" fill="#c97450" opacity="0.18"/>
      <circle cx="242" cy="24" r="1.8" fill="#f7dfd0" opacity="0.45"/>
      <circle cx="156" cy="61" r="2.6" fill="#c97450" opacity="0.14"/>
    </g>
    <path class="tab-pencil-sub" d="M6.2 75C5.6 54 4.8 31 7.8 19C10 10.6 17.5 6.8 29 6.3C84 4.5 144 5.2 204 4.8C231 4.6 248 5.4 261 7.8C269.5 9.5 272.4 15.8 273.2 26C274 40 273.6 58 273.6 75" stroke="#9e593c" stroke-width="1.05" stroke-linecap="round" fill="none" opacity="0.32" filter="url(#kpb-ink-sketch)"/>
    <path class="tab-outline" d="M5 76C4 52 3 28 6.5 17C9 9 16 5.6 28 5.1C76 3.5 134 2.9 188 3.9C219 4.5 245 3.6 260 6.3C270 8.2 273.8 14.6 274.8 24.5C275.8 39 275.2 58 275.2 76" stroke="#b9704f" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#kpb-ink-sketch)"/>
  </svg>`,

  story: `<svg class="tab-bg-svg" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kpb-wc-story" x1="0" y1="0" x2="1" y2="0.9">
        <stop offset="0%" stop-color="#f8e4a8"/>
        <stop offset="50%" stop-color="#f3d788"/>
        <stop offset="100%" stop-color="#ebc76c"/>
      </linearGradient>
    </defs>
    <g filter="url(#kpb-wc-edge)">
      <path d="M5 76C4.8 54 4.2 31 6.8 18.2C9 9.8 16.2 6 28.5 5.2C82 3.1 140 5.4 198 4.1C227 3.4 247 4.6 260 7C270 8.8 273.8 15 274.6 25.2C275.5 39 275.2 58 275.2 76Z" fill="url(#kpb-wc-story)"/>
      <ellipse cx="192" cy="26" rx="68" ry="20" fill="#fef4cc" opacity="0.52"/>
      <ellipse cx="64" cy="54" rx="60" ry="18" fill="#d5a648" opacity="0.18"/>
      <path d="M22 17C76 12 128 15 180 11C216 8 242 11 256 16" stroke="#fff9de" stroke-width="5" stroke-linecap="round" opacity="0.38" fill="none"/>
      <circle cx="96" cy="58" r="2.2" fill="#c79538" opacity="0.18"/>
      <circle cx="232" cy="22" r="2" fill="#fff7d6" opacity="0.5"/>
    </g>
    <path class="tab-pencil-sub" d="M6.4 75C6 55 5.5 33 8 20C10.2 11.4 17.5 7.4 29 6.6C85 4.8 145 6.4 205 5.3C232 4.8 249 5.8 261 8.4C269.6 10.2 272.5 16.4 273.2 26.5C274 40 273.6 58 273.6 75" stroke="#9e762c" stroke-width="1.05" stroke-linecap="round" fill="none" opacity="0.3" filter="url(#kpb-ink-sketch)"/>
    <path class="tab-outline" d="M5 76C4.8 54 4.2 31 6.8 18.2C9 9.8 16.2 6 28.5 5.2C82 3.1 140 5.4 198 4.1C227 3.4 247 4.6 260 7C270 8.8 273.8 15 274.6 25.2C275.5 39 275.2 58 275.2 76" stroke="#c39543" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#kpb-ink-sketch)"/>
  </svg>`,

  'sticker-book': `<svg class="tab-bg-svg" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kpb-wc-sticker" x1="0" y1="0" x2="1" y2="0.9">
        <stop offset="0%" stop-color="#c3dde9"/>
        <stop offset="50%" stop-color="#a8cde0"/>
        <stop offset="100%" stop-color="#92bcd3"/>
      </linearGradient>
    </defs>
    <g filter="url(#kpb-wc-edge)">
      <path d="M5 76C4.6 54 3.8 31 6.8 18.2C9 9.8 16 5.8 27.8 5.2C79 3.8 138 3.2 192 4.8C222 5.6 246 4.2 260 6.6C270 8.4 273.8 14.8 274.6 24.8C275.6 39 275.2 58 275.2 76Z" fill="url(#kpb-wc-sticker)"/>
      <ellipse cx="82" cy="27" rx="64" ry="19" fill="#e6f2f9" opacity="0.5"/>
      <ellipse cx="212" cy="54" rx="60" ry="18" fill="#638fa8" opacity="0.2"/>
      <path d="M22 16C72 11 124 14 176 11C214 9 240 12 255 16" stroke="#eef7fc" stroke-width="5" stroke-linecap="round" opacity="0.38" fill="none"/>
      <circle cx="52" cy="59" r="2.2" fill="#5e87a1" opacity="0.18"/>
      <circle cx="228" cy="25" r="2" fill="#eaf5fb" opacity="0.5"/>
    </g>
    <path class="tab-pencil-sub" d="M6.4 75C5.9 54 5.1 32 8 19.6C10.2 11 17.2 7.2 28.5 6.6C82 5.1 142 4.7 200 6.1C229 6.8 248 5.4 261 8C269.6 9.8 272.4 16 273.2 26C274 40 273.6 58 273.6 75" stroke="#4f748c" stroke-width="1.05" stroke-linecap="round" fill="none" opacity="0.3" filter="url(#kpb-ink-sketch)"/>
    <path class="tab-outline" d="M5 76C4.6 54 3.8 31 6.8 18.2C9 9.8 16 5.8 27.8 5.2C79 3.8 138 3.2 192 4.8C222 5.6 246 4.2 260 6.6C270 8.4 273.8 14.8 274.6 24.8C275.6 39 275.2 58 275.2 76" stroke="#658ea7" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#kpb-ink-sketch)"/>
  </svg>`,

  favorites: `<svg class="tab-bg-svg" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="kpb-wc-fav" x1="0" y1="0" x2="1" y2="0.9">
        <stop offset="0%" stop-color="#f4ced2"/>
        <stop offset="50%" stop-color="#ebb9bd"/>
        <stop offset="100%" stop-color="#e1a4a9"/>
      </linearGradient>
    </defs>
    <g filter="url(#kpb-wc-edge)">
      <path d="M5 76C4.4 54 3.8 31 6.8 18.2C9 9.6 16.2 5.6 27.8 5.2C78 3.8 136 4.6 190 3.8C220 3.3 245 4.4 259.5 6.9C269.6 8.8 273.6 14.8 274.5 24.8C275.6 39 275.2 58 275.2 76Z" fill="url(#kpb-wc-fav)"/>
      <ellipse cx="176" cy="26" rx="64" ry="19" fill="#fce5e7" opacity="0.52"/>
      <ellipse cx="68" cy="54" rx="58" ry="18" fill="#be7a81" opacity="0.18"/>
      <path d="M22 17C76 12 128 11 180 14C216 16 241 11 255 16" stroke="#fff2f3" stroke-width="5" stroke-linecap="round" opacity="0.38" fill="none"/>
      <circle cx="88" cy="58" r="2.2" fill="#b8747b" opacity="0.18"/>
      <circle cx="236" cy="24" r="1.9" fill="#fff0f1" opacity="0.48"/>
    </g>
    <path class="tab-pencil-sub" d="M6.4 75C5.8 54 5.1 32 8 19.6C10.2 11 17.4 7 28.6 6.6C82 5.2 142 6 200 5.1C229 4.7 248 5.8 260.5 8.3C269.2 10.2 272.2 16.2 273 26C274 40 273.6 58 273.6 75" stroke="#9b6268" stroke-width="1.05" stroke-linecap="round" fill="none" opacity="0.3" filter="url(#kpb-ink-sketch)"/>
    <path class="tab-outline" d="M5 76C4.4 54 3.8 31 6.8 18.2C9 9.6 16.2 5.6 27.8 5.2C78 3.8 136 4.6 190 3.8C220 3.3 245 4.4 259.5 6.9C269.6 8.8 273.6 14.8 274.5 24.8C275.6 39 275.2 58 275.2 76" stroke="#bc7d84" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#kpb-ink-sketch)"/>
  </svg>`,
};

/* 篩選膠囊手繪迷你圖示（20×20） */
export const FILTER_ICONS = {
  vehicle: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <path d="M2.5 13.5V7.6C2.5 6.8 3.1 6.2 3.9 6.2H12.8V13.8H2.5V13.5Z" fill="#e88966" stroke="${STROKE}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M12.8 8.3H16.6L19.4 11.4V13.8H12.8V8.3Z" fill="#f3c577" stroke="${STROKE}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M13.8 9.4H16.1L17.6 11.1H13.8V9.4Z" fill="#cce4f0" stroke="${STROKE}" stroke-width="0.95" stroke-linejoin="round"/>
    <circle cx="6.6" cy="14.5" r="2.2" fill="#705543" stroke="${STROKE}" stroke-width="1.2"/>
    <circle cx="6.6" cy="14.5" r="0.8" fill="#f3e6cf"/>
    <circle cx="15.8" cy="14.5" r="2.2" fill="#705543" stroke="${STROKE}" stroke-width="1.2"/>
    <circle cx="15.8" cy="14.5" r="0.8" fill="#f3e6cf"/>
    <path d="M4.6 8.6H10.5" stroke="#fde4d2" stroke-width="1.1" stroke-linecap="round"/>
  </svg>`,

  animal: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <path d="M5.2 16.4C4.9 10.6 8.7 4.9 16.6 3.7C17.4 10.6 13.9 15.8 7.6 16.3C6.8 16.4 5.9 16.4 5.2 16.4Z" fill="#9cc67e" stroke="${STROKE}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.5 16.2C8.3 13 11.5 9.8 15.3 6.2" stroke="${STROKE}" stroke-width="1.25" stroke-linecap="round"/>
    <path d="M9.6 12.1L12.7 12.3M11.6 9.9L11.5 7.4" stroke="${STROKE}" stroke-width="1" stroke-linecap="round" opacity="0.72"/>
    <path d="M3.6 18L5.6 16.1" stroke="${STROKE}" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`,

  puzzle: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <path d="M4.2 7.2H8C8 5.2 9.4 4.1 10.8 4.1C12.2 4.1 13.5 5.2 13.5 7.2H16.8V10.4C18.8 10.4 19.6 11.7 19.6 12.9C19.6 14.1 18.8 15.4 16.8 15.4V17.4H4.2V13.8C6 13.8 6.8 12.8 6.8 11.7C6.8 10.6 6 9.6 4.2 9.6V7.2Z" fill="#a2c4df" stroke="${STROKE}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M6.4 8.8H10.5" stroke="#e9f4fa" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
  </svg>`,

  create: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <path d="M16.9 3.1C17.8 3.9 17.5 5.1 16.3 6.3L10.3 12.5L8.3 10.5L14.5 4.4C15.5 3.4 16.2 2.5 16.9 3.1Z" fill="#cf8a58" stroke="${STROKE}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M8.3 10.5L10.3 12.5L9.1 13.8L7 11.8L8.3 10.5Z" fill="#d9dfe3" stroke="${STROKE}" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M7.3 12.1C5.6 12.4 4.3 14.1 4.1 16.8C6.9 16.4 8.6 15.2 9 13.6L7.3 12.1Z" fill="#dc6d4c" stroke="${STROKE}" stroke-width="1.25" stroke-linejoin="round"/>
  </svg>`,

  literacy: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <rect x="2.8" y="9.8" width="7.8" height="7.4" rx="1.4" fill="#9bc2db" stroke="${STROKE}" stroke-width="1.25"/>
    <rect x="11.2" y="9.8" width="7.8" height="7.4" rx="1.4" fill="#f3cf80" stroke="${STROKE}" stroke-width="1.25"/>
    <rect x="7" y="2.8" width="7.8" height="7.2" rx="1.4" fill="#e9a19a" stroke="${STROKE}" stroke-width="1.25"/>
    <text x="10.9" y="8.4" text-anchor="middle" font-size="5.6" font-weight="800" fill="${STROKE}" font-family="sans-serif">A</text>
    <text x="6.7" y="15.5" text-anchor="middle" font-size="5.4" font-weight="800" fill="${STROKE}" font-family="sans-serif">B</text>
    <text x="15.1" y="15.5" text-anchor="middle" font-size="5.4" font-weight="800" fill="${STROKE}" font-family="sans-serif">C</text>
  </svg>`,

  action: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <path d="M6.4 4.2H15.6V8.9C15.6 11.4 13.5 13.3 11 13.3C8.5 13.3 6.4 11.4 6.4 8.9V4.2Z" fill="#f5cd67" stroke="${STROKE}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M6.3 5.8H4.2C3.8 8.3 4.8 9.9 6.7 10.1" stroke="${STROKE}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M15.7 5.8H17.8C18.2 8.3 17.2 9.9 15.3 10.1" stroke="${STROKE}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M11 13.3V15.8M7.6 16.5H14.4" stroke="${STROKE}" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M8.6 5.9V8.8" stroke="#fff4cc" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
  </svg>`,

  scroll: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <rect x="4.5" y="4.5" width="13" height="11" rx="2" fill="#fbf0d5" stroke="${STROKE}" stroke-width="1.3"/>
    <path d="M3.2 5.4C3.2 4.1 4.2 3.3 5.4 3.3C6.5 3.3 7.2 4.1 7.2 5.2V14.8C7.2 15.9 6.5 16.7 5.4 16.7C4.2 16.7 3.2 15.9 3.2 14.6V5.4Z" fill="#e7bf7d" stroke="${STROKE}" stroke-width="1.2"/>
    <path d="M14.8 5.2C14.8 4.1 15.5 3.3 16.6 3.3C17.8 3.3 18.8 4.1 18.8 5.4V14.6C18.8 15.9 17.8 16.7 16.6 16.7C15.5 16.7 14.8 15.9 14.8 14.8V5.2Z" fill="#e7bf7d" stroke="${STROKE}" stroke-width="1.2"/>
    <path d="M9.1 8H12.9M9.1 10.6H12.9M9.1 13.1H11.8" stroke="#a67c52" stroke-width="1.15" stroke-linecap="round"/>
  </svg>`,

  sticker: `<svg viewBox="0 0 22 20" fill="none" aria-hidden="true">
    <path d="M4.6 3.8H16.6C17.4 3.8 18 4.4 18 5.2V12.5L13.2 16.8H4.6C3.8 16.8 3.2 16.2 3.2 15.4V5.2C3.2 4.4 3.8 3.8 4.6 3.8Z" fill="#fffaf0" stroke="${STROKE}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M13.2 16.8V13.4C13.2 12.9 13.6 12.5 14.1 12.5H18L13.2 16.8Z" fill="#d9e7ef" stroke="${STROKE}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M9.9 6.6L10.8 8.4L12.8 8.7L11.3 10.1L11.7 12.1L9.9 11.1L8.1 12.1L8.5 10.1L7 8.7L9 8.4L9.9 6.6Z" fill="#f5c65b" stroke="${STROKE}" stroke-width="1" stroke-linejoin="round"/>
  </svg>`,
};

/* 結果數旁邊的手繪金黃星星與十字閃光 */
export const RESULT_STAR_SVG = `<svg viewBox="0 0 34 28" fill="none" aria-hidden="true">
  <path d="M15.2 4.8L18.4 10.5L24.8 11.6L20.3 16.4L21.2 22.8L15.2 19.9L9.2 22.8L10.1 16.4L5.6 11.6L12 10.5L15.2 4.8Z" fill="#f9d46a" stroke="${STROKE}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M15.2 7.2L17.4 11.2L21.8 12L18.6 15.2" stroke="#fff3c2" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
  <path d="M27.6 3.2L28.3 5.2L30.3 5.9L28.3 6.6L27.6 8.6L26.9 6.6L24.9 5.9L26.9 5.2L27.6 3.2Z" fill="#f5c451"/>
  <path d="M29.4 15.2L29.9 16.5L31.2 17L29.9 17.5L29.4 18.8L28.9 17.5L27.6 17L28.9 16.5L29.4 15.2Z" fill="#eab354"/>
  <circle cx="4.8" cy="7.2" r="1.2" fill="#f5c451"/>
</svg>`;

/* 卡片右上角手繪圓潤五角星 */
export const FAV_STAR_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 3.3C12.5 3.3 12.9 3.6 13.1 4L15 8.2L19.6 8.8C20.5 8.9 20.9 10 20.2 10.6L16.8 13.7L17.7 18.2C17.9 19.1 17 19.8 16.2 19.4L12 17.1L7.8 19.4C7 19.8 6.1 19.1 6.3 18.2L7.2 13.7L3.8 10.6C3.1 10 3.5 8.9 4.4 8.8L9 8.2L10.9 4C11.1 3.6 11.5 3.3 12 3.3Z"/>
</svg>`;
