(function () {
      'use strict';

      /* -----------------------------------------------------------------------
         1. 20 款高辨識度、無五官、強輪廓 SVG 車輛資料庫
            注意：所有 SVG 均不使用 <defs>/<id>，徹底避免複製成對時發生 ID 衝突
         ----------------------------------------------------------------------- */
      const VEHICLES = [
        {
          id: 'fire',
          sound: 'siren',
          // 1. 消防車：大紅車身 + 銀白斜雲梯 + 車頂警報燈
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <rect x="14" y="34" width="60" height="40" rx="6" fill="#EF4444" stroke="#1E293B" stroke-width="3.2"/>
            <path d="M74,38 L96,38 C102,38 106,42 106,48 L106,74 L74,74 Z" fill="#DC2626" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="81" y="44" width="18" height="14" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6"/>
            <!-- 銀白雲梯 -->
            <g transform="rotate(-14 45 30)">
              <rect x="14" y="21" width="68" height="11" rx="3" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.8"/>
              <line x1="25" y1="21" x2="25" y2="32" stroke="#1E293B" stroke-width="2.5"/>
              <line x1="38" y1="21" x2="38" y2="32" stroke="#1E293B" stroke-width="2.5"/>
              <line x1="51" y1="21" x2="51" y2="32" stroke="#1E293B" stroke-width="2.5"/>
              <line x1="64" y1="21" x2="64" y2="32" stroke="#1E293B" stroke-width="2.5"/>
            </g>
            <!-- 警報燈 -->
            <rect x="82" y="29" width="12" height="9" rx="4" fill="#38BDF8" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="20" y="54" width="48" height="7" rx="2" fill="#FDE047" stroke="#1E293B" stroke-width="2"/>
            <circle cx="34" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="34" cy="75" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="75" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'police',
          sound: 'siren',
          // 2. 警車：深藍白雙色 + 紅藍雙色頂燈 + 金星徽章
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 紅藍雙色警報燈 -->
            <rect x="46" y="21" width="14" height="9" rx="3" fill="#EF4444" stroke="#1E293B" stroke-width="2.6"/>
            <rect x="60" y="21" width="14" height="9" rx="3" fill="#3B82F6" stroke="#1E293B" stroke-width="2.6"/>
            <!-- 車體 -->
            <path d="M12,56 L22,46 L34,30 L82,30 L94,46 L108,52 L108,73 L12,73 Z" fill="#1E3A8A" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 白色中段車門 -->
            <rect x="38" y="48" width="42" height="25" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.8"/>
            <!-- 車窗 -->
            <path d="M37,34 L58,34 L58,47 L28,47 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M62,34 L79,34 L88,47 L62,47 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 門上金星 -->
            <polygon points="59,52 61.5,57 67,57.8 63,61.6 64,67 59,64.4 54,67 55,61.6 51,57.8 56.5,57" fill="#FACC15" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="32" cy="74" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="32" cy="74" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="74" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="74" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'excavator',
          sound: 'rumble',
          // 3. 挖土機：亮黃車身 + 履帶 + 巨大的彎曲挖斗手臂
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 機械臂 -->
            <path d="M58,52 L34,20 L20,42" fill="none" stroke="#1E293B" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M58,52 L34,20 L20,42" fill="none" stroke="#FACC15" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- 灰色挖斗 -->
            <path d="M22,42 L10,56 C10,66 24,68 30,60 L26,48 Z" fill="#94A3B8" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 駕駛艙 -->
            <path d="M54,32 L86,32 L98,46 L98,66 L54,66 Z" fill="#FACC15" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="61" y="38" width="21" height="16" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6"/>
            <!-- 黑色履帶 -->
            <rect x="44" y="65" width="62" height="18" rx="9" fill="#475569" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="55" cy="74" r="4.5" fill="#CBD5E1" stroke="#1E293B" stroke-width="2"/>
            <circle cx="75" cy="74" r="4.5" fill="#CBD5E1" stroke="#1E293B" stroke-width="2"/>
            <circle cx="95" cy="74" r="4.5" fill="#CBD5E1" stroke="#1E293B" stroke-width="2"/>
          </svg>`
        },
        {
          id: 'mixer',
          sound: 'rumble',
          // 4. 水泥車：翠綠車身 + 大圓滾筒斜條紋
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 大滾筒 -->
            <g transform="rotate(-14 48 44)">
              <ellipse cx="48" cy="44" rx="32" ry="20" fill="#22C55E" stroke="#1E293B" stroke-width="3.2"/>
              <rect x="34" y="25" width="11" height="38" fill="#FDE047" stroke="#1E293B" stroke-width="2.4"/>
              <rect x="55" y="26" width="10" height="36" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.4"/>
            </g>
            <!-- 底盤與駕駛室 -->
            <rect x="16" y="61" width="60" height="13" rx="3" fill="#15803D" stroke="#1E293B" stroke-width="3"/>
            <path d="M74,38 L95,38 C101,38 106,43 106,49 L106,74 L74,74 Z" fill="#4ADE80" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="81" y="44" width="18" height="14" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6"/>
            <circle cx="32" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="32" cy="76" r="4" fill="#E2E8F0"/>
            <circle cx="56" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="56" cy="76" r="4" fill="#E2E8F0"/>
            <circle cx="90" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="90" cy="76" r="4" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'bus',
          sound: 'honk',
          // 5. 校車：暖橘黃長方巴士 + 四扇整齊車窗 + 黑色飾條
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <rect x="12" y="28" width="96" height="46" rx="10" fill="#F59E0B" stroke="#1E293B" stroke-width="3.2"/>
            <!-- 頂部警示燈 -->
            <circle cx="24" cy="27" r="4.5" fill="#EF4444" stroke="#1E293B" stroke-width="2.2"/>
            <circle cx="96" cy="27" r="4.5" fill="#EF4444" stroke="#1E293B" stroke-width="2.2"/>
            <!-- 四扇車窗 -->
            <rect x="19" y="36" width="16" height="16" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="40" y="36" width="16" height="16" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="61" y="36" width="16" height="16" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="82" y="36" width="19" height="16" rx="3" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <!-- 黑條紋 -->
            <rect x="12" y="58" width="96" height="6" fill="#1E293B"/>
            <circle cx="33" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="33" cy="76" r="4.5" fill="#FDE047"/>
            <circle cx="87" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="87" cy="76" r="4.5" fill="#FDE047"/>
          </svg>`
        },
        {
          id: 'ambulance',
          sound: 'siren',
          // 6. 救護車：純白方廂 + 顯眼紅十字 + 藍燈
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <rect x="64" y="21" width="14" height="9" rx="4" fill="#3B82F6" stroke="#1E293B" stroke-width="2.6"/>
            <path d="M14,30 L78,30 L96,46 L108,52 L108,74 L14,74 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="14" y="61" width="94" height="7" fill="#EF4444"/>
            <!-- 顯眼大紅十字 -->
            <rect x="38" y="36" width="10" height="22" rx="2" fill="#EF4444"/>
            <rect x="32" y="42" width="22" height="10" rx="2" fill="#EF4444"/>
            <!-- 駕駛窗 -->
            <path d="M74,36 L88,36 L98,48 L74,48 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="33" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="33" cy="75" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="75" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'dump',
          sound: 'rumble',
          // 7. 砂石車：鮮橘色大翻斗 + 滿載石頭堆
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 石頭堆 -->
            <circle cx="32" cy="31" r="10" fill="#94A3B8" stroke="#1E293B" stroke-width="2.8"/>
            <circle cx="48" cy="27" r="12" fill="#CBD5E1" stroke="#1E293B" stroke-width="2.8"/>
            <circle cx="62" cy="32" r="9" fill="#94A3B8" stroke="#1E293B" stroke-width="2.8"/>
            <!-- 橘色梯形貨斗 -->
            <polygon points="10,33 74,33 68,62 18,62" fill="#F97316" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <line x1="30" y1="33" x2="32" y2="62" stroke="#1E293B" stroke-width="2.5"/>
            <line x1="52" y1="33" x2="50" y2="62" stroke="#1E293B" stroke-width="2.5"/>
            <!-- 底盤與駕駛室 -->
            <rect x="18" y="62" width="56" height="12" fill="#C2410C" stroke="#1E293B" stroke-width="3"/>
            <path d="M74,40 L96,40 L106,52 L106,74 L74,74 Z" fill="#FB923C" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="80" y="45" width="16" height="13" rx="2.5" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <circle cx="34" cy="75" r="11.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="34" cy="75" r="4.5" fill="#FDE047"/>
            <circle cx="88" cy="75" r="11.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="75" r="4.5" fill="#FDE047"/>
          </svg>`
        },
        {
          id: 'taxi',
          sound: 'honk',
          // 8. 計程車：亮檸檬黃 + 黑白棋盤格 + 車頂 TAXI 燈殼
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <rect x="49" y="20" width="22" height="10" rx="3" fill="#FDE047" stroke="#1E293B" stroke-width="2.8"/>
            <path d="M12,56 L22,46 L34,30 L82,30 L94,46 L108,52 L108,73 L12,73 Z" fill="#FDE047" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M37,34 L58,34 L58,47 L28,47 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M62,34 L79,34 L88,47 L62,47 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 黑白棋盤格條 -->
            <rect x="24" y="54" width="72" height="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
            <rect x="24" y="54" width="9" height="5" fill="#1E293B"/>
            <rect x="42" y="54" width="9" height="5" fill="#1E293B"/>
            <rect x="60" y="54" width="9" height="5" fill="#1E293B"/>
            <rect x="78" y="54" width="9" height="5" fill="#1E293B"/>
            <rect x="33" y="59" width="9" height="5" fill="#1E293B"/>
            <rect x="51" y="59" width="9" height="5" fill="#1E293B"/>
            <rect x="69" y="59" width="9" height="5" fill="#1E293B"/>
            <rect x="87" y="59" width="9" height="5" fill="#1E293B"/>
            <circle cx="32" cy="74" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="32" cy="74" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="74" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="74" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'garbage',
          sound: 'rumble',
          // 9. 垃圾車：藍綠色 + 斜背壓縮艙 + 回收標誌圓牌
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 後方斜背壓縮艙 -->
            <path d="M12,48 L24,28 L74,28 L74,73 L12,73 Z" fill="#10B981" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <polygon points="12,48 24,28 30,28 24,73 12,73" fill="#059669" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 圓形環保葉片標誌 -->
            <circle cx="51" cy="50" r="13" fill="#ECFDF5" stroke="#1E293B" stroke-width="2.4"/>
            <polygon points="51,41 59,55 43,55" fill="#10B981" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
            <!-- 車頭 -->
            <path d="M74,38 L98,38 L108,52 L108,73 L74,73 Z" fill="#34D399" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="81" y="44" width="16" height="14" rx="2.5" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <circle cx="86" cy="34" r="4" fill="#F59E0B" stroke="#1E293B" stroke-width="2.2"/>
            <circle cx="34" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="34" cy="75" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="75" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'crane',
          sound: 'rumble',
          // 10. 吊車：天藍車身 + 高聳黃色吊臂與大紅吊鉤
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 吊線與紅鉤 -->
            <line x1="22" y1="20" x2="22" y2="43" stroke="#1E293B" stroke-width="2.8"/>
            <path d="M22,43 C22,52 14,52 14,47" fill="none" stroke="#EF4444" stroke-width="4.2" stroke-linecap="round"/>
            <!-- 高聳黃色吊臂 -->
            <line x1="68" y1="54" x2="22" y2="18" stroke="#1E293B" stroke-width="12" stroke-linecap="round"/>
            <line x1="68" y1="54" x2="22" y2="18" stroke="#FACC15" stroke-width="6.5" stroke-linecap="round"/>
            <!-- 天藍卡車 -->
            <rect x="28" y="56" width="46" height="18" rx="3" fill="#0284C7" stroke="#1E293B" stroke-width="3.2"/>
            <path d="M74,40 L96,40 L106,52 L106,74 L74,74 Z" fill="#38BDF8" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="81" y="45" width="16" height="13" rx="2.5" fill="#E0F2FE" stroke="#1E293B" stroke-width="2.5"/>
            <circle cx="42" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="42" cy="76" r="4" fill="#FDE047"/>
            <circle cx="88" cy="76" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="76" r="4" fill="#FDE047"/>
          </svg>`
        },
        {
          id: 'race',
          sound: 'vroom',
          // 11. 賽車：桃紅流線超低車身 + 大尾翼 + 閃電白條
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 大尾翼 -->
            <polygon points="10,36 28,36 24,52 16,52" fill="#1E293B"/>
            <rect x="8" y="34" width="24" height="6" rx="2" fill="#FDE047" stroke="#1E293B" stroke-width="2.4"/>
            <!-- 低趴賽車流線車身 -->
            <path d="M16,52 L44,50 L56,36 L74,36 L86,50 L110,56 L110,72 L16,72 Z" fill="#E11D48" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 駕駛座罩 -->
            <path d="M52,50 L58,39 L72,39 L80,50 Z" fill="#38BDF8" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 黃色圓徽章與白條 -->
            <rect x="18" y="59" width="88" height="5" fill="#FFFFFF"/>
            <circle cx="62" cy="61" r="8" fill="#FDE047" stroke="#1E293B" stroke-width="2.2"/>
            <circle cx="34" cy="73" r="11.5" fill="#1E293B" stroke="#1E293B" stroke-width="2.5"/>
            <circle cx="34" cy="73" r="5" fill="#FDE047"/>
            <circle cx="88" cy="73" r="11.5" fill="#1E293B" stroke="#1E293B" stroke-width="2.5"/>
            <circle cx="88" cy="73" r="5" fill="#FDE047"/>
          </svg>`
        },
        {
          id: 'monster',
          sound: 'vroom',
          // 12. 大腳怪獸車：紫色高底盤皮卡 + 超巨大輪胎 + 黃閃電
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 避震彈簧 -->
            <rect x="29" y="52" width="8" height="16" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="83" y="52" width="8" height="16" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>
            <!-- 紫色高車身 -->
            <path d="M16,38 L44,38 L52,22 L80,22 L88,38 L104,40 L104,55 L16,55 Z" fill="#8B5CF6" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M55,26 L77,26 L83,38 L49,38 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 黃色閃電 -->
            <polygon points="32,42 46,42 40,47 48,47 34,53 38,48 30,48" fill="#FDE047" stroke="#1E293B" stroke-width="1.5" stroke-linejoin="round"/>
            <!-- 超大巨輪 -->
            <circle cx="33" cy="70" r="18" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
            <circle cx="33" cy="70" r="8.5" fill="#A3E635" stroke="#1E293B" stroke-width="2.5"/>
            <circle cx="87" cy="70" r="18" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
            <circle cx="87" cy="70" r="8.5" fill="#A3E635" stroke="#1E293B" stroke-width="2.5"/>
          </svg>`
        },
        {
          id: 'icecream',
          sound: 'jingle',
          // 13. 冰淇淋車：粉紅白車身 + 車頂超大冰淇淋甜筒
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 車頂巨型冰淇淋 -->
            <circle cx="49" cy="18" r="10" fill="#F472B6" stroke="#1E293B" stroke-width="2.8"/>
            <circle cx="60" cy="20" r="8" fill="#6EE7B7" stroke="#1E293B" stroke-width="2.8"/>
            <polygon points="42,24 65,24 53,36" fill="#F59E0B" stroke="#1E293B" stroke-width="2.8" stroke-linejoin="round"/>
            <!-- 粉白廂型車 -->
            <path d="M14,35 L86,35 C95,35 104,42 106,52 L106,74 L14,74 Z" fill="#FFF1F2" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="14" y="58" width="92" height="16" fill="#F472B6" stroke="#1E293B" stroke-width="3"/>
            <!-- 販賣窗 + 條紋雨棚 -->
            <rect x="24" y="42" width="38" height="16" rx="2" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="21" y="38" width="44" height="7" rx="3" fill="#FB7185" stroke="#1E293B" stroke-width="2.2"/>
            <!-- 駕駛窗 -->
            <path d="M74,41 L92,41 L99,54 L74,54 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="34" cy="75" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="34" cy="75" r="4.5" fill="#FBCFE8"/>
            <circle cx="86" cy="75" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="86" cy="75" r="4.5" fill="#FBCFE8"/>
          </svg>`
        },
        {
          id: 'tractor',
          sound: 'rumble',
          // 14. 農用曳引機：萊姆綠 + 超大後輪與小前輪 + 直立煙囪
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 直立排氣煙囪 -->
            <rect x="85" y="18" width="7" height="24" rx="3" fill="#475569" stroke="#1E293B" stroke-width="2.6"/>
            <!-- 駕駛棚 -->
            <path d="M24,22 L62,22 L62,48 L24,48 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="19" y="18" width="48" height="6" rx="3" fill="#65A30D" stroke="#1E293B" stroke-width="2.8"/>
            <!-- 萊姆綠引擎蓋 -->
            <path d="M24,44 L96,44 C101,44 104,48 104,54 L104,70 L24,70 Z" fill="#84CC16" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 大後輪 -->
            <circle cx="38" cy="67" r="19" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="38" cy="67" r="8.5" fill="#FACC15" stroke="#1E293B" stroke-width="2.6"/>
            <!-- 小前輪 -->
            <circle cx="92" cy="74" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="92" cy="74" r="4.5" fill="#FACC15" stroke="#1E293B" stroke-width="2.2"/>
          </svg>`
        },
        {
          id: 'tow',
          sound: 'honk',
          // 15. 拖吊車：寶藍色皮卡 + 後方紅色斜臂與大銀鉤
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 後方拖吊臂與銀鉤 -->
            <line x1="56" y1="56" x2="22" y2="26" stroke="#1E293B" stroke-width="11" stroke-linecap="round"/>
            <line x1="56" y1="56" x2="22" y2="26" stroke="#EF4444" stroke-width="5.5" stroke-linecap="round"/>
            <line x1="22" y1="26" x2="22" y2="48" stroke="#1E293B" stroke-width="2.6"/>
            <path d="M22,48 C22,57 12,57 12,51" fill="none" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round"/>
            <!-- 寶藍車體 -->
            <rect x="26" y="54" width="40" height="20" rx="3" fill="#2563EB" stroke="#1E293B" stroke-width="3.2"/>
            <path d="M64,36 L90,36 L106,50 L106,74 L64,74 Z" fill="#3B82F6" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M70,41 L87,41 L97,52 L70,52 Z" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- 黃色旋轉燈 -->
            <rect x="72" y="28" width="12" height="8" rx="3" fill="#FACC15" stroke="#1E293B" stroke-width="2.4"/>
            <circle cx="38" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="38" cy="75" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="75" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'mail',
          sound: 'honk',
          // 16. 郵務車：淺藍白廂車 + 車側超大白色信封圖樣
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <path d="M14,28 L80,28 L96,46 L108,52 L108,74 L14,74 Z" fill="#60A5FA" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M76,34 L88,34 L98,48 L76,48 Z" fill="#E0F2FE" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 超大白色信封 -->
            <rect x="24" y="38" width="42" height="27" rx="3" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.8"/>
            <polyline points="25,40 45,54 65,40" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="34" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="34" cy="75" r="4.5" fill="#E2E8F0"/>
            <circle cx="88" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="75" r="4.5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'bulldozer',
          sound: 'rumble',
          // 17. 推土機：芥末黃厚實履帶 + 左側巨大彎弧銀色推土鏟
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 推土連接臂 -->
            <rect x="24" y="61" width="26" height="9" fill="#CA8A04" stroke="#1E293B" stroke-width="2.8"/>
            <!-- 巨大銀色弧形推土鏟 -->
            <path d="M12,42 C24,46 28,60 26,78 L12,78 C16,64 16,52 12,42 Z" fill="#CBD5E1" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 駕駛室與引擎 -->
            <rect x="66" y="24" width="32" height="26" rx="4" fill="#EAB308" stroke="#1E293B" stroke-width="3.2"/>
            <rect x="72" y="30" width="20" height="15" rx="2" fill="#BAE6FD" stroke="#1E293B" stroke-width="2.5"/>
            <rect x="38" y="42" width="64" height="24" rx="5" fill="#FACC15" stroke="#1E293B" stroke-width="3.2"/>
            <!-- 排氣管 -->
            <rect x="48" y="26" width="6" height="16" rx="2" fill="#475569" stroke="#1E293B" stroke-width="2.4"/>
            <!-- 黑色厚履帶 -->
            <rect x="36" y="65" width="68" height="18" rx="9" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="48" cy="74" r="4.5" fill="#FACC15"/>
            <circle cx="70" cy="74" r="4.5" fill="#FACC15"/>
            <circle cx="92" cy="74" r="4.5" fill="#FACC15"/>
          </svg>`
        },
        {
          id: 'camper',
          sound: 'honk',
          // 18. 露營車：薄荷蒂芬妮綠圓潤廂車 + 車頂橘色衝浪板
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 車頂橘色衝浪板 -->
            <ellipse cx="56" cy="24" rx="34" ry="7" fill="#FB923C" stroke="#1E293B" stroke-width="2.8"/>
            <line x1="25" y1="24" x2="87" y2="24" stroke="#FEF08A" stroke-width="2.8"/>
            <!-- 復古圓潤露營車 -->
            <path d="M16,52 C16,35 28,31 44,31 L84,31 C98,31 106,42 106,54 L106,74 L16,74 Z" fill="#14B8A6" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 米白上半部 -->
            <path d="M17,52 C17,36 28,32 44,32 L84,32 C96,32 104,41 105,52 Z" fill="#FEF9C3" stroke="#1E293B" stroke-width="2.8"/>
            <!-- 三扇圓角窗 -->
            <rect x="26" y="38" width="18" height="13" rx="3" fill="#7DD3FC" stroke="#1E293B" stroke-width="2.4"/>
            <rect x="50" y="38" width="18" height="13" rx="3" fill="#7DD3FC" stroke="#1E293B" stroke-width="2.4"/>
            <path d="M74,38 L91,38 L98,51 L74,51 Z" fill="#7DD3FC" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="34" cy="75" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="34" cy="75" r="4.5" fill="#FEF9C3"/>
            <circle cx="86" cy="75" r="10.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="86" cy="75" r="4.5" fill="#FEF9C3"/>
          </svg>`
        },
        {
          id: 'convertible',
          sound: 'honk',
          // 19. 敞篷跑車：珊瑚紅無車頂開放式座艙 + 明顯座椅與斜擋風玻璃
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 敞篷座椅與方向盤 -->
            <rect x="44" y="38" width="11" height="18" rx="4" fill="#FDE68A" stroke="#1E293B" stroke-width="2.8"/>
            <line x1="72" y1="45" x2="66" y2="55" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>
            <!-- 斜擋風玻璃 -->
            <line x1="80" y1="52" x2="68" y2="34" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>
            <line x1="80" y1="52" x2="68" y2="34" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
            <!-- 珊瑚紅流線無頂車身 -->
            <path d="M12,53 L40,51 L78,51 L106,55 C110,56 111,62 110,72 L12,72 Z" fill="#FB7185" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="20" y="60" width="80" height="4" rx="2" fill="#FFF1F2"/>
            <circle cx="33" cy="73" r="11.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="33" cy="73" r="5" fill="#E2E8F0"/>
            <circle cx="88" cy="73" r="11.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="88" cy="73" r="5" fill="#E2E8F0"/>
          </svg>`
        },
        {
          id: 'forklift',
          sound: 'rumble',
          // 20. 堆高機：濃橘色小車身 + 黑色防滾架 + 左側直立貨叉舉著藍木箱
          svg: `<svg viewBox="0 0 120 96" class="w-full h-full">
            <!-- 藍色貨箱 -->
            <rect x="10" y="34" width="26" height="26" rx="3" fill="#38BDF8" stroke="#1E293B" stroke-width="3"/>
            <line x1="10" y1="47" x2="36" y2="47" stroke="#0284C7" stroke-width="2.5"/>
            <line x1="23" y1="34" x2="23" y2="60" stroke="#0284C7" stroke-width="2.5"/>
            <!-- L 型貨叉與直立滑軌 -->
            <polyline points="10,63 40,63 40,20" fill="none" stroke="#1E293B" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- 開放防滾籠 -->
            <path d="M52,52 L58,24 L88,24 L94,52" fill="none" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
            <!-- 橘色車身 -->
            <path d="M44,52 L98,52 C104,52 106,57 106,63 L106,74 L44,74 Z" fill="#EA580C" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- 座椅 -->
            <rect x="74" y="40" width="9" height="12" rx="2" fill="#334155"/>
            <circle cx="57" cy="75" r="11" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="57" cy="75" r="4.5" fill="#FDE047"/>
            <circle cx="94" cy="76" r="9.5" fill="#334155" stroke="#1E293B" stroke-width="3.2"/>
            <circle cx="94" cy="76" r="4" fill="#FDE047"/>
          </svg>`
        }
      ];

      /* 牌背共用的方向盤 SVG（極簡高識別） */
      const CARD_BACK_SVG = `
        <svg viewBox="0 0 100 100" class="w-[78%] h-[78%] drop-shadow-sm">
          <!-- 淡淡胎紋斜線 -->
          <g stroke="rgba(255,255,255,0.22)" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round">
            <line x1="6" y1="26" x2="26" y2="6"/>
            <line x1="74" y1="94" x2="94" y2="74"/>
          </g>
          <!-- 亮黃方向盤外圈 -->
          <circle cx="50" cy="50" r="34" fill="none" stroke="#1E293B" stroke-width="13"/>
          <circle cx="50" cy="50" r="34" fill="none" stroke="#FDE047" stroke-width="7.5"/>
          <!-- 方向盤支架 -->
          <line x1="20" y1="48" x2="80" y2="48" stroke="#1E293B" stroke-width="10" stroke-linecap="round"/>
          <line x1="20" y1="48" x2="80" y2="48" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/>
          <line x1="50" y1="50" x2="50" y2="80" stroke="#1E293B" stroke-width="10" stroke-linecap="round"/>
          <line x1="50" y1="50" x2="50" y2="80" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/>
          <!-- 中央大星星 -->
          <polygon points="50,35 54.5,44 64.5,45.5 57.2,52.5 59,62.5 50,57.8 41,62.5 42.8,52.5 35.5,45.5 45.5,44" fill="#FEF08A" stroke="#1E293B" stroke-width="2.8" stroke-linejoin="round"/>
        </svg>
      `;

      /* -----------------------------------------------------------------------
         2. 零依賴 Web Audio API 合成音效引擎（童趣車聲、配對和弦、氣球破聲）
         ----------------------------------------------------------------------- */
      const SoundFX = (() => {
        let ctx = null;
        let muted = false;

        function ensureContext() {
          if (muted) return null;
          try {
            if (!ctx) {
              const AudioCtx = window.AudioContext || window.webkitAudioContext;
              if (!AudioCtx) return null;
              ctx = new AudioCtx();
            }
            if (ctx.state === 'suspended') {
              ctx.resume().catch(() => {});
            }
            return ctx;
          } catch (err) {
            return null;
          }
        }

        function playTone(freq, startOffset, duration, type = 'sine', gainPeak = 0.16, endFreq = null) {
          const c = ensureContext();
          if (!c) return;
          try {
            const now = c.currentTime + startOffset;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (endFreq !== null) {
              osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
            }
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + duration + 0.02);
          } catch (err) {
            /* 靜默忽略不支援環境 */
          }
        }

        return {
          unlock() { ensureContext(); },
          isMuted() { return muted; },
          toggleMute() {
            muted = !muted;
            if (!muted) {
              ensureContext();
              playTone(587.33, 0, 0.1, 'sine', 0.14);
            }
            return muted;
          },
          // 翻牌輕快泡泡聲
          flip() {
            playTone(360, 0, 0.09, 'sine', 0.12, 560);
          },
          // 依車種播放可愛短音效（多感官記憶強化）
          vehicle(soundType) {
            if (muted) return;
            switch (soundType) {
              case 'siren': // 嗚-咿！
                playTone(680, 0.04, 0.14, 'triangle', 0.11, 880);
                playTone(880, 0.18, 0.14, 'triangle', 0.11, 660);
                break;
              case 'honk': // 叭-叭！
                playTone(440, 0.04, 0.10, 'triangle', 0.12);
                playTone(554, 0.04, 0.10, 'triangle', 0.08);
                playTone(440, 0.17, 0.11, 'triangle', 0.12);
                playTone(554, 0.17, 0.11, 'triangle', 0.08);
                break;
              case 'vroom': // 咻-嗡！
                playTone(170, 0.03, 0.24, 'sawtooth', 0.06, 460);
                break;
              case 'jingle': // 冰淇淋車叮咚叮！
                playTone(659, 0.03, 0.10, 'sine', 0.13);
                playTone(784, 0.12, 0.10, 'sine', 0.13);
                playTone(1046, 0.21, 0.14, 'sine', 0.13);
                break;
              case 'rumble': // 工程車噗噗！
              default:
                playTone(185, 0.04, 0.09, 'triangle', 0.14, 130);
                playTone(215, 0.14, 0.11, 'triangle', 0.14, 160);
                break;
            }
          },
          // 配對成功：愉悅上升大三和弦
          match() {
            playTone(523.25, 0.00, 0.16, 'triangle', 0.16);
            playTone(659.25, 0.09, 0.16, 'triangle', 0.16);
            playTone(783.99, 0.18, 0.18, 'triangle', 0.17);
            playTone(1046.5, 0.27, 0.30, 'sine', 0.18);
          },
          // 配對失敗：超溫柔低沉短音（絕不使用刺耳錯誤聲）
          mismatch() {
            playTone(300, 0.0, 0.14, 'sine', 0.10, 230);
          },
          // 戳破氣球啵一聲
          pop() {
            playTone(260, 0, 0.07, 'sine', 0.20, 740);
          },
          // 全數過關快樂慶祝曲
          win() {
            const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
            const times = [0, 0.12, 0.24, 0.36, 0.48, 0.62];
            const durs  = [0.12, 0.12, 0.12, 0.12, 0.14, 0.42];
            notes.forEach((f, i) => playTone(f, times[i], durs[i], 'triangle', 0.17));
          }
        };
      })();

      /* -----------------------------------------------------------------------
         3. 遊戲狀態管理 (State Machine & Configuration)
         ----------------------------------------------------------------------- */
      const DIFFS = {
        easy: { label: '簡單', cards: 12 },
        normal: { label: '普通', cards: 20 },
        hard: { label: '困難', cards: 32 }
      };
      const CARD_COUNTS = [12, 20, 32];
      // 記憶時間：preview = 開場／偷看秒數，mismatchMs = 翻錯後停留時間
      const MEMORY_TIMES = [
        { preview: 3, mismatchMs: 1200 },
        { preview: 8, mismatchMs: 2000 },
        { preview: 15, mismatchMs: 3000 },
        { preview: 30, mismatchMs: 4000 }
      ];
      const store = window.KPBStorage('car-memory');
      const IDLE_HINT_MS = 8000;        // 發呆 8 秒給予溫柔晃動提示

      const gameState = {
        phase: 'IDLE', // 'PREVIEW' | 'IDLE' | 'ONE_FLIPPED' | 'CHECKING' | 'WIN'
        diff: DIFFS[store.get('diff', null)] ? store.get('diff', null) : 'easy',
        cardCount: 12,
        memory: MEMORY_TIMES.find((t) => String(t.preview) === store.get('preview', null)) || MEMORY_TIMES[1],
        deck: [],
        flippedIndices: [],
        matchedPairs: 0,
        totalPairs: 6,
        mismatchStreak: 0,
        timers: {
          preview: null,
          mismatch: null,
          hint: null
        }
      };

      /* DOM 參照 */
      const els = {
        diffPlaque: document.getElementById('diffPlaque'),
        diffLabel: document.getElementById('diffLabel'),
        timeSelector: document.getElementById('timeSelector'),
        progressText: document.getElementById('progressText'),
        progressBar: document.getElementById('progressBar'),
        peekBtn: document.getElementById('peekBtn'),
        soundBtn: document.getElementById('soundBtn'),
        soundIconOn: document.getElementById('soundIconOn'),
        soundIconOff: document.getElementById('soundIconOff'),
        restartBtn: document.getElementById('restartBtn'),
        previewStrip: document.getElementById('previewStrip'),
        previewBarFill: document.getElementById('previewBarFill'),
        boardStage: document.getElementById('boardStage'),
        cardGrid: document.getElementById('cardGrid'),
        coneMascot: document.getElementById('coneMascot'),
        winOverlay: document.getElementById('winOverlay'),
        balloonLayer: document.getElementById('balloonLayer'),
        playAgainBtn: document.getElementById('playAgainBtn')
      };

      /* -----------------------------------------------------------------------
         4. 工具函式（洗牌、清除計時器、網格最佳化計算）
         ----------------------------------------------------------------------- */
      function shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }

      function clearAllTimers() {
        Object.keys(gameState.timers).forEach((key) => {
          if (gameState.timers[key] !== null) {
            clearTimeout(gameState.timers[key]);
            gameState.timers[key] = null;
          }
        });
      }

      function clearHints() {
        const hinted = els.cardGrid.querySelectorAll('.is-hinting');
        hinted.forEach((node) => node.classList.remove('is-hinting'));
      }

      /* 依據卡片數量與螢幕長寬比，自動切換直向/橫向最佳欄列並最大化單卡點擊熱區 */
      function getBestGrid(count, stageW, stageH) {
        const isLandscape = stageW >= stageH;
        const map = {
          12: isLandscape ? [4, 3] : [3, 4],
          16: [4, 4],
          20: isLandscape ? [5, 4] : [4, 5],
          24: isLandscape ? [6, 4] : [4, 6],
          32: isLandscape ? [8, 4] : [4, 8],
          40: isLandscape ? [8, 5] : [5, 8]
        };
        return map[count] || [4, 3];
      }

      function layoutBoard() {
        try {
          const rect = els.boardStage.getBoundingClientRect();
          const pad = rect.width < 520 ? 12 : 24;
          const availW = Math.max(200, rect.width - pad);
          const availH = Math.max(200, rect.height - pad);
          const [cols, rows] = getBestGrid(gameState.cardCount, availW, availH);

          // 依張數微調間距，確保 40 張也能輕鬆點擊不擠壓
          const gap = gameState.cardCount >= 32
            ? (rect.width < 520 ? 6 : 9)
            : (rect.width < 520 ? 8 : 13);

          const maxCardW = Math.floor((availW - gap * (cols - 1)) / cols);
          const maxCardH = Math.floor((availH - gap * (rows - 1)) / rows);
          const cardSize = Math.max(40, Math.min(maxCardW, maxCardH, 155));

          // 動態圓角比例
          const radius = Math.max(10, Math.min(20, Math.round(cardSize * 0.16)));
          document.documentElement.style.setProperty('--card-radius', `${radius}px`);

          els.cardGrid.style.gridTemplateColumns = `repeat(${cols}, ${cardSize}px)`;
          els.cardGrid.style.gridTemplateRows = `repeat(${rows}, ${cardSize}px)`;
          els.cardGrid.style.gap = `${gap}px`;

          const slots = els.cardGrid.children;
          for (let i = 0; i < slots.length; i++) {
            slots[i].style.width = `${cardSize}px`;
            slots[i].style.height = `${cardSize}px`;
          }
        } catch (err) {
          console.error('Layout calculation error:', err);
        }
      }

      /* -----------------------------------------------------------------------
         5. 介面繪製與特效 (UI Renderers, Star Burst, Mascot & Balloons)
         ----------------------------------------------------------------------- */
      function refreshDiffPlaque() {
        const label = DIFFS[gameState.diff].label;
        els.diffLabel.textContent = label;
        els.diffPlaque.setAttribute('aria-label', `目前難度${label}，點一下選擇難度`);
        if (window.KPBDiffPicker) KPBDiffPicker.refresh();
      }

      function setDiff(key) {
        if (!DIFFS[key] || key === gameState.diff) return;
        gameState.diff = key;
        gameState.cardCount = DIFFS[key].cards;
        store.set('diff', key);
        refreshDiffPlaque();
        startNewGame();
      }

      function renderTimeSelector() {
        els.timeSelector.innerHTML = '';
        MEMORY_TIMES.forEach((time) => {
          const active = time === gameState.memory;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = `${time.preview}秒`;
          btn.setAttribute('aria-label', `記憶時間 ${time.preview} 秒`);
          btn.setAttribute('aria-pressed', String(active));
          btn.className = `toy-btn h-9 sm:h-10 min-w-[38px] sm:min-w-[44px] px-2 text-sm sm:text-base font-extrabold ${
            active ? 'active-gold' : 'text-sky-800'
          }`;
          btn.addEventListener('click', () => {
            SoundFX.unlock();
            if (active) return;
            gameState.memory = time;
            store.set('preview', time.preview);
            renderTimeSelector();
            startNewGame();
          });
          els.timeSelector.appendChild(btn);
        });
      }

      function updateProgressUI() {
        els.progressText.textContent = `${gameState.matchedPairs} / ${gameState.totalPairs}`;
        const pct = gameState.totalPairs > 0
          ? Math.round((gameState.matchedPairs / gameState.totalPairs) * 100)
          : 0;
        els.progressBar.style.width = `${pct}%`;
      }

      /* 配對成功灑落 SVG 星星粒子 */
      function spawnStarBurst(clientX, clientY, count = 8) {
        const colors = ['#FACC15', '#FB923C', '#4ADE80', '#38BDF8', '#F472B6'];
        for (let i = 0; i < count; i++) {
          const star = document.createElement('div');
          star.className = 'burst-star';
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          const dist = 42 + Math.random() * 52;
          const tx = Math.cos(angle) * dist;
          const ty = Math.sin(angle) * dist - 14;
          const rot = Math.round((Math.random() - 0.5) * 260);
          const size = 16 + Math.round(Math.random() * 14);
          const color = colors[i % colors.length];

          star.style.left = `${clientX - size / 2}px`;
          star.style.top = `${clientY - size / 2}px`;
          star.style.width = `${size}px`;
          star.style.height = `${size}px`;
          star.style.setProperty('--tx', `${tx}px`);
          star.style.setProperty('--ty', `${ty}px`);
          star.style.setProperty('--rot', `${rot}deg`);
          star.innerHTML = `<svg viewBox="0 0 24 24" class="w-full h-full"><polygon points="12,1 15.2,8.2 23,9.2 17.2,14.6 18.8,22.4 12,18.5 5.2,22.4 6.8,14.6 1,9.2 8.8,8.2" fill="${color}" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
          document.body.appendChild(star);
          setTimeout(() => star.remove(), 850);
        }
      }

      /* 讓左下角三角錐跳起來歡呼 */
      function cheerMascot() {
        if (!els.coneMascot) return;
        els.coneMascot.classList.remove('cone-cheering');
        void els.coneMascot.offsetWidth;
        els.coneMascot.classList.add('cone-cheering');
      }

      /* -----------------------------------------------------------------------
         6. 溫柔防卡關提示系統 (Gentle Anti-Frustration Hint System)
         ----------------------------------------------------------------------- */
      function scheduleIdleHint() {
        if (gameState.timers.hint) {
          clearTimeout(gameState.timers.hint);
          gameState.timers.hint = null;
        }
        if (gameState.phase !== 'IDLE' && gameState.phase !== 'ONE_FLIPPED') return;

        gameState.timers.hint = setTimeout(() => {
          triggerGentleHint();
        }, IDLE_HINT_MS);
      }

      function triggerGentleHint() {
        clearHints();
        if (gameState.phase === 'ONE_FLIPPED' && gameState.flippedIndices.length === 1) {
          // 如果已經翻開一張，輕輕晃動「它的另一半」引導孩子自己點開
          const firstIdx = gameState.flippedIndices[0];
          const targetId = gameState.deck[firstIdx].vehicle.id;
          const partnerIdx = gameState.deck.findIndex(
            (card, idx) => idx !== firstIdx && !card.matched && card.vehicle.id === targetId
          );
          if (partnerIdx !== -1) {
            const slot = els.cardGrid.children[partnerIdx];
            if (slot) slot.classList.add('is-hinting');
          }
        } else if (gameState.phase === 'IDLE') {
          // 待命狀態：挑選一張尚未配對的卡片輕微晃動，邀請孩子開始翻牌
          const unmatchedIndices = [];
          gameState.deck.forEach((c, idx) => {
            if (!c.matched && !c.flipped) unmatchedIndices.push(idx);
          });
          if (unmatchedIndices.length > 0) {
            const pick = unmatchedIndices[Math.floor(Math.random() * unmatchedIndices.length)];
            const slot = els.cardGrid.children[pick];
            if (slot) slot.classList.add('is-hinting');
          }
        }
      }

      /* -----------------------------------------------------------------------
         7. 開場與手動預覽流程 (Preview Reveal with Visual Countdown Bar)
         ----------------------------------------------------------------------- */
      function runPreviewReveal(durationMs) {
        clearAllTimers();
        clearHints();
        gameState.phase = 'PREVIEW';
        gameState.flippedIndices = [];

        // 翻開所有尚未配對的卡片
        const slots = els.cardGrid.children;
        for (let i = 0; i < gameState.deck.length; i++) {
          if (!gameState.deck[i].matched) {
            gameState.deck[i].flipped = true;
            if (slots[i]) slots[i].classList.add('is-flipped');
          }
        }

        // 顯示上方倒數視覺條
        els.previewStrip.style.opacity = '1';
        els.previewBarFill.style.transitionDuration = '0ms';
        els.previewBarFill.style.width = '100%';
        void els.previewBarFill.offsetWidth;
        els.previewBarFill.style.transitionDuration = `${durationMs}ms`;
        els.previewBarFill.style.width = '0%';

        gameState.timers.preview = setTimeout(endPreview, durationMs);
      }

      function endPreview() {
        clearAllTimers();
        const slots = els.cardGrid.children;
        for (let i = 0; i < gameState.deck.length; i++) {
          if (!gameState.deck[i].matched) {
            gameState.deck[i].flipped = false;
            if (slots[i]) slots[i].classList.remove('is-flipped');
          }
        }
        els.previewStrip.style.opacity = '0';
        gameState.phase = 'IDLE';
        scheduleIdleHint();
      }

      /* -----------------------------------------------------------------------
         8. 核心翻牌與配對狀態機 (Core Card Flip & Match Logic)
         ----------------------------------------------------------------------- */
      function handleCardTap(index) {
        SoundFX.unlock();

        // 僅在 IDLE 或 ONE_FLIPPED 允許點擊；CHECKING 或 PREVIEW 期間忽略連點
        if (gameState.phase !== 'IDLE' && gameState.phase !== 'ONE_FLIPPED') return;

        const card = gameState.deck[index];
        if (!card || card.matched || card.flipped) return;
        if (gameState.flippedIndices.includes(index)) return;

        clearHints();

        // 翻開卡片並播放專屬車種音效
        card.flipped = true;
        gameState.flippedIndices.push(index);
        const slot = els.cardGrid.children[index];
        if (slot) slot.classList.add('is-flipped');

        SoundFX.flip();
        SoundFX.vehicle(card.vehicle.sound);

        if (gameState.flippedIndices.length === 1) {
          gameState.phase = 'ONE_FLIPPED';
          // 若先前已經連錯 2 次，翻第一張時立即溫柔晃動配對夥伴降低挫折感
          if (gameState.mismatchStreak >= 2) {
            setTimeout(() => {
              if (gameState.phase === 'ONE_FLIPPED') triggerGentleHint();
            }, 650);
          } else {
            scheduleIdleHint();
          }
          return;
        }

        // 已翻開兩張，進入鎖定比對階段
        gameState.phase = 'CHECKING';
        if (gameState.timers.hint) {
          clearTimeout(gameState.timers.hint);
          gameState.timers.hint = null;
        }

        const [idxA, idxB] = gameState.flippedIndices;
        const cardA = gameState.deck[idxA];
        const cardB = gameState.deck[idxB];

        if (cardA.vehicle.id === cardB.vehicle.id) {
          // ===== 配對成功 =====
          cardA.matched = true;
          cardB.matched = true;
          gameState.matchedPairs += 1;
          gameState.mismatchStreak = 0;

          const slotA = els.cardGrid.children[idxA];
          const slotB = els.cardGrid.children[idxB];

          // 延遲 180ms 等待翻牌到位後給予慶祝回饋
          setTimeout(() => {
            if (slotA) slotA.classList.add('is-matched', 'just-matched');
            if (slotB) slotB.classList.add('is-matched', 'just-matched');

            SoundFX.match();
            cheerMascot();
            updateProgressUI();

            // 在兩張卡片中心灑落星星
            if (slotA) {
              const rA = slotA.getBoundingClientRect();
              spawnStarBurst(rA.left + rA.width / 2, rA.top + rA.height / 2, 7);
            }
            if (slotB) {
              const rB = slotB.getBoundingClientRect();
              spawnStarBurst(rB.left + rB.width / 2, rB.top + rB.height / 2, 7);
            }

            gameState.flippedIndices = [];

            if (gameState.matchedPairs >= gameState.totalPairs) {
              gameState.phase = 'WIN';
              setTimeout(showWinCelebration, 650);
            } else {
              gameState.phase = 'IDLE';
              scheduleIdleHint();
            }
          }, 200);
        } else {
          // ===== 配對失敗：停留一下再蓋回，幫助記位置 =====
          gameState.mismatchStreak += 1;
          setTimeout(() => SoundFX.mismatch(), 260);

          gameState.timers.mismatch = setTimeout(() => {
            cardA.flipped = false;
            cardB.flipped = false;
            const slotA = els.cardGrid.children[idxA];
            const slotB = els.cardGrid.children[idxB];
            if (slotA) slotA.classList.remove('is-flipped');
            if (slotB) slotB.classList.remove('is-flipped');

            gameState.flippedIndices = [];
            gameState.phase = 'IDLE';
            scheduleIdleHint();
          }, gameState.memory.mismatchMs);
        }
      }

      /* -----------------------------------------------------------------------
         9. 過關氣球互動慶祝 (Poppable SVG Balloons Celebration)
         ----------------------------------------------------------------------- */
      function hideWinCelebration() {
        els.winOverlay.classList.add('hidden');
        els.winOverlay.classList.remove('flex');
        els.balloonLayer.innerHTML = '';
      }

      function createPoppableBalloon(index) {
        const palette = [
          { fill: '#FB7185', shine: '#FECDD3' },
          { fill: '#FACC15', shine: '#FEF08A' },
          { fill: '#38BDF8', shine: '#BAE6FD' },
          { fill: '#4ADE80', shine: '#BBF7D0' },
          { fill: '#C084FC', shine: '#E9D5FF' },
          { fill: '#FB923C', shine: '#FED7AA' }
        ];
        const color = palette[index % palette.length];
        const leftPct = 5 + Math.random() * 84;
        const size = 64 + Math.round(Math.random() * 28);
        const dur = (5.2 + Math.random() * 3.8).toFixed(2);
        const delay = (-Math.random() * 5).toFixed(2);
        const sway = `${Math.round((Math.random() - 0.5) * 60)}px`;

        const el = document.createElement('div');
        el.className = 'win-balloon';
        el.style.left = `${leftPct}%`;
        el.style.width = `${size}px`;
        el.style.setProperty('--dur', `${dur}s`);
        el.style.setProperty('--delay', `${delay}s`);
        el.style.setProperty('--sway', sway);

        el.innerHTML = `
          <svg viewBox="0 0 70 105" class="w-full h-auto drop-shadow-md">
            <path d="M35,72 Q30,86 38,100" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
            <polygon points="35,69 30,76 40,76" fill="${color.fill}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
            <ellipse cx="35" cy="38" rx="28" ry="33" fill="${color.fill}" stroke="#1E293B" stroke-width="3"/>
            <ellipse cx="24" cy="24" rx="6" ry="11" transform="rotate(-22 24 24)" fill="${color.shine}" opacity="0.85"/>
          </svg>
        `;

        const popHandler = (ev) => {
          ev.stopPropagation();
          SoundFX.unlock();
          SoundFX.pop();
          const r = el.getBoundingClientRect();
          spawnStarBurst(r.left + r.width / 2, r.top + r.height * 0.4, 9);
          el.remove();
          // 補一顆新氣球，讓小孩可以一直開心戳！
          if (gameState.phase === 'WIN') {
            setTimeout(() => {
              if (gameState.phase === 'WIN') {
                els.balloonLayer.appendChild(createPoppableBalloon(Math.floor(Math.random() * 100)));
              }
            }, 600);
          }
        };

        el.addEventListener('pointerdown', popHandler);
        return el;
      }

      function showWinCelebration() {
        SoundFX.win();
        els.balloonLayer.innerHTML = '';
        for (let i = 0; i < 14; i++) {
          els.balloonLayer.appendChild(createPoppableBalloon(i));
        }
        els.winOverlay.classList.remove('hidden');
        els.winOverlay.classList.add('flex');
      }

      /* -----------------------------------------------------------------------
         10. 建立牌組與開始新局 (Build Deck & Start Game)
         ----------------------------------------------------------------------- */
      function buildDeck(cardCount) {
        const pairCount = Math.min(VEHICLES.length, Math.floor(cardCount / 2));
        const selected = shuffle(VEHICLES).slice(0, pairCount);
        const doubled = [];
        selected.forEach((vehicle, idx) => {
          doubled.push({ uid: `${vehicle.id}-a-${idx}`, vehicle, flipped: false, matched: false });
          doubled.push({ uid: `${vehicle.id}-b-${idx}`, vehicle, flipped: false, matched: false });
        });
        return shuffle(doubled);
      }

      function renderDeck() {
        els.cardGrid.innerHTML = '';
        const frag = document.createDocumentFragment();

        gameState.deck.forEach((card, index) => {
          const slot = document.createElement('div');
          slot.className = 'card-slot';
          slot.setAttribute('role', 'button');
          slot.setAttribute('tabindex', '0');
          slot.setAttribute('aria-label', `第 ${index + 1} 張卡`);
          slot.dataset.index = String(index);

          slot.innerHTML = `
            <div class="card-inner">
              <div class="card-face card-back">${CARD_BACK_SVG}</div>
              <div class="card-face card-front">
                ${card.vehicle.svg}
                <div class="match-badge" aria-hidden="true">
                  <svg viewBox="0 0 20 20" class="w-[72%] h-[72%]" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="4,10.5 8.2,14.8 16,6"/>
                  </svg>
                </div>
              </div>
            </div>
          `;

          slot.addEventListener('click', () => handleCardTap(index));
          slot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCardTap(index);
            }
          });

          frag.appendChild(slot);
        });

        els.cardGrid.appendChild(frag);
        layoutBoard();
      }

      function startNewGame() {
        clearAllTimers();
        hideWinCelebration();

        gameState.totalPairs = gameState.cardCount / 2;
        gameState.matchedPairs = 0;
        gameState.flippedIndices = [];
        gameState.mismatchStreak = 0;
        gameState.deck = buildDeck(gameState.cardCount);

        updateProgressUI();
        renderDeck();

        runPreviewReveal(gameState.memory.preview * 1000);
      }

      /* -----------------------------------------------------------------------
         11. 互動按鈕事件綁定與視窗自適應監聽
         ----------------------------------------------------------------------- */
      els.soundBtn.addEventListener('click', () => {
        const isMuted = SoundFX.toggleMute();
        els.soundIconOn.classList.toggle('hidden', isMuted);
        els.soundIconOff.classList.toggle('hidden', !isMuted);
      });

      els.peekBtn.addEventListener('click', () => {
        SoundFX.unlock();
        // 預覽中再按一次＝記好了，提早蓋牌；僅在待命狀態可再次偷看
        if (gameState.phase === 'PREVIEW') {
          SoundFX.flip();
          endPreview();
        } else if (gameState.phase === 'IDLE') {
          SoundFX.flip();
          runPreviewReveal(gameState.memory.preview * 1000);
        }
      });

      els.restartBtn.addEventListener('click', () => {
        SoundFX.unlock();
        SoundFX.flip();
        startNewGame();
      });

      els.playAgainBtn.addEventListener('click', () => {
        SoundFX.unlock();
        SoundFX.flip();
        startNewGame();
      });

      window.addEventListener('resize', layoutBoard);
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(layoutBoard);
        ro.observe(els.boardStage);
      }

      /* -----------------------------------------------------------------------
         12. 內建自動化健檢 (Self-Test Suite for Verification)
         ----------------------------------------------------------------------- */
      function runSelfTests() {
        const checks = [];
        const assert = (name, cond) => checks.push({ name, pass: Boolean(cond) });

        // 1. 驗證車輛數量達 20 款且 ID 不重複（滿足最高 32 張卡）
        const uniqueIds = new Set(VEHICLES.map((v) => v.id));
        assert('20 distinct vehicle SVGs available', VEHICLES.length === 20 && uniqueIds.size === 20);

        // 2. 驗證所有 SVG 皆無內部 id/defs，防範成對渲染衝突
        const hasDuplicateProneId = VEHICLES.some((v) => /\sid=|<defs/i.test(v.svg));
        assert('No SVG id/defs collision risk', !hasDuplicateProneId);

        // 3. 驗證 12／20／32 張數組牌皆精準成對
        CARD_COUNTS.forEach((cnt) => {
          const testDeck = buildDeck(cnt);
          const countsById = {};
          testDeck.forEach((c) => { countsById[c.vehicle.id] = (countsById[c.vehicle.id] || 0) + 1; });
          const allPairs = testDeck.length === cnt && Object.values(countsById).every((n) => n === 2);
          assert(`Deck integrity for ${cnt} cards`, allPairs);
        });

        // 4. 驗證直式與橫式網格乘積皆等於張數
        CARD_COUNTS.forEach((cnt) => {
          const [cL, rL] = getBestGrid(cnt, 1024, 768);
          const [cP, rP] = getBestGrid(cnt, 390, 844);
          assert(`Grid layout math for ${cnt} cards`, cL * rL === cnt && cP * rP === cnt);
        });

        const failed = checks.filter((c) => !c.pass);
        if (failed.length > 0) {
          console.error('[SelfTest FAILED]', failed);
        } else {
          console.info(`[SelfTest PASSED] All ${checks.length} integrity checks passed.`);
        }
      }

      /* 啟動遊戲 */
      window.addEventListener('load', () => {
        runSelfTests();
        gameState.cardCount = DIFFS[gameState.diff].cards;
        refreshDiffPlaque();
        els.diffPlaque.addEventListener('click', () => {
          SoundFX.unlock();
          if (window.KPBDiffPicker) KPBDiffPicker.open();
        });
        if (window.KPBDiffPicker) {
          KPBDiffPicker.mount({ getDiff: () => gameState.diff, setDiff });
        }
        renderTimeSelector();
        startNewGame();
      });
    })();
