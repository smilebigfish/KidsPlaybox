'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const game=$('#game'),stage=$('#stage'),board=$('#board'),hint=$('#hint'),reset=$('#reset'),arc=$('#arc'),settings=$('#settings'),listen=$('#listen'),coach=$('#squirrel');
function resize(){
 const w=document.documentElement.clientWidth,h=window.innerHeight,p=w/h<1.06;
 game.classList.toggle('portrait',p);
 const k=Math.min(w/game.offsetWidth,h/game.offsetHeight);
 game.style.transform='scale('+k+')';
 game.style.left=(w-game.offsetWidth*k)/2+'px';game.style.top=(h-game.offsetHeight*k)/2+'px';
}
resize();window.addEventListener('resize',resize);
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(v,html,attr='')=>`<svg aria-hidden="true" viewBox="0 0 ${v}" ${attr} stroke-linecap="round" stroke-linejoin="round">${html}</svg>`;
const use=(id,x=0,y=0,s=1,a=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
const grad=(id,colors,h=0)=>`<linearGradient id="${id}" x2="${h}" y2="${1-h}">${colors.split(' ').map((c,i,l)=>`<stop offset="${i/(l.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
let seed=79317;
function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function grain(){
 const paper=document.createElement('canvas');paper.width=paper.height=220;
 const c=paper.getContext('2d');
 for(let i=0;i<32000;i++){
 c.fillStyle='rgba(107,72,33,'+r()*.78+')';c.fillRect(r()*220,r()*220,1+r()*1.4,r()*1.7);
 }
 $('#grain').style.backgroundImage='url('+paper.toDataURL()+')';
}
grain();
const colors=['#ee8d72','#f3ba51','#a3ca68','#67c1b2','#80bade','#c49bd8'];
const capPath='M31 92C21 64 57 34 102 32C149 28 190 56 189 85C188 105 157 111 112 111C68 111 36 106 31 92Z';
const bodyPath='M41 87C37 130 42 182 73 201Q84 209 100 213Q110 222 120 213C159 205 184 174 179 87Z';
$('#symbols').innerHTML=[
grad('linen','edcda0 f7e4c4 ebd3ae'),
grad('honey','bc762e ffd969 ffefaa e79b30',1),
grad('cap','f1be79 cd884f a75e32'),
grad('wood','bb733b e9a957 f8c778 ffda91 fad18a efb362 d39049 ab5e31',1),
grad('log','875134 c8824d b0713e 97562f ba7a46 90502f',1),
grad('cut','dfaa6d ffe3a9 f0c384'),
grad('sky','f7e4ad fff7d9 fffbe4 e9da93'),
grad('leaf','c5d875 8eac45 749039'),
grad('grass','dce398 879f50 5e813e'),
grad('bark','966136 c58e54 d8a564 f1c782',1),
grad('desk','e3ae70 f8d195 edb575 fbd699'),
grad('side','b67945 995a35 c58447'),
grad('fur','f5b65e e99745 d97933'),
grad('fluff','ffefbc fff1d3 f7cd91'),
grad('tail','f5b960 e88f43 c2602b',1),
grad('vest','adc568 7b9c42 65883c'),
colors.map((c,i)=>grad('tone'+i,[c.slice(1),c.slice(1),'fff4cb',c.slice(1),c.slice(1)].join(' '),1)).join(''),
`<g id="star"><path d="M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16" fill="currentColor" stroke="#fff6d3" stroke-width="2"/></g>
<g id="note"><path d="M-3 5V-24Q-2 -27 1 -24C4 -17 15 -16 9 -4C9 -11 3 -12 2 -13V9C2 18 -15 21 -15 12Q-15 4 -3 5" fill="currentColor" stroke="#fff8e5" stroke-width="3" paint-order="stroke"/></g>
<g id="duet"><path d="M-12 7V-18L12 -23V6C12 14 0 16 0 9Q0 3 8 3V-14L-8 -11V10C-8 18 -21 19 -21 13Q-21 6 -12 7Z" fill="currentColor" stroke="#fff9ee" stroke-width="3" paint-order="stroke"/></g>
<g id="bell" stroke="#8f5523" stroke-width="3">
<circle cx="32" cy="10" r="6" fill="#f7c052"/><circle cx="32" cy="51" r="8" fill="#e29836"/>
<path d="M9 45C20 34 8 12 32 11C55 12 44 35 55 45Z" fill="url(#honey)"/>
<rect x="7" y="42" width="50" height="9" rx="4.5" fill="#fbc357"/>
<path d="M22 28Q23 19 31 18M13 45H28" stroke="#fff5b1"/></g>
<g id="piano" stroke="#47643d" stroke-width="3"><rect x="3" y="7" width="58" height="50" rx="6" fill="#fff7db"/><path d="M17 9V56M32 9V56M47 9V56" stroke-width="2"/><path d="M13 9H21V35H13ZM28 9H36V35H28ZM43 9H51V35H43Z" fill="#4f6a42"/></g>
<g id="drum" stroke="#5a6062" stroke-width="3"><path fill="#eb8567" d="M5 20H59V49C59 61 5 61 5 49Z"/><path d="M6 47L14 25L24 52L33 27L42 52L51 25L58 47" stroke="#ffdf81" stroke-width="4" fill="none"/><ellipse cx="32" cy="20" rx="27" ry="8" fill="#fff4cb"/><path d="M5 46C6 55 58 55 59 46" fill="none"/><path d="M3 2L25 20M61 2L40 20" stroke="#865634" stroke-width="4"/></g>
<g id="mallet" stroke="#804528" stroke-width="3"><path d="M5 25L57 36M5 40L57 51"/>${times(4,i=>`<rect x="${5+14*i}" y="${9+i*4}" width="12" height="${43-i*3}" rx="4" fill="${colors[i]}"/>`)}<path d="M52 6L26 34" stroke-width="5"/><circle cx="26" cy="34" r="7" fill="#f6e1a4"/></g>
<g id="knock" stroke="#774327" stroke-width="3"><rect x="5" y="24" rx="7" width="54" height="29" fill="#d4884a"/><path d="M15 36H49" stroke-width="6"/><path d="M54 4L22 21" stroke-width="6"/><circle cx="22" cy="21" r="8" fill="#fff3ba"/></g>
<g id="horn" stroke="#8d5022" stroke-width="3"><path d="M5 26H33Q46 26 56 11V49Q46 34 33 34H5Z" fill="#ffca4b"/><path d="M12 34C-2 57 43 57 35 34" fill="none" stroke-width="8"/><path d="M12 34C-2 57 43 57 35 34" fill="none" stroke="#ffbc3d" stroke-width="3"/><path d="M5 23V37M18 26V18M26 26V18M56 10V50" stroke-width="5"/></g>
<g id="shaker" stroke="#894727" stroke-width="3"><g transform="rotate(28 32 32)"><rect x="27" y="30" width="10" height="31" rx="5" fill="#df9a53"/><ellipse cx="32" cy="21" rx="16" ry="19" fill="#ec7652"/><path d="M16 19H48V27H16Z" fill="#ffe189"/><path d="M23 13L27 9" stroke="#fff1ae"/></g></g>
<clipPath id="capMask"><path d="${capPath}"/></clipPath>
<clipPath id="bodyMask"><path d="${bodyPath}"/></clipPath>
<g id="lid" stroke="#774121" stroke-width="4">
<path d="${capPath}" fill="url(#cap)"/>
<g clip-path="url(#capMask)" stroke="#884324" stroke-width="2.8" opacity=".68" fill="none">
${times(2,k=>`<g transform="translate(${k*220} 0) scale(${1-2*k} 1)">${times(10,i=>`<path d="M${i*24-62} 20q-3 57 87 100"/>` )}</g>`)}
</g>
<path d="M34 83C43 110 166 108 187 82Q188 107 114 109Q39 110 34 83" fill="#783d22" stroke="none" opacity=".32"/>
<path d="M44 73Q57 48 93 43" stroke="#ffdb93" stroke-width="6" opacity=".7" fill="none"/>
<path d="M116 37C125 15 139 11 141 19C153 3 163 6 161 15C183 4 186 21 169 27C184 33 164 41 153 37Q150 50 116 37Z" stroke="#646427" stroke-width="3" fill="url(#leaf)"/>
<path d="M117 37Q132 28 161 20M138 30L141 23M146 26L154 29" stroke="#67722c" stroke-width="2.4" fill="none"/>
<path d="M105 42Q104 26 96 13C95 4 116 1 118 10Q123 24 118 41Q112 46 105 42" fill="#ae6235" stroke-width="3.5"/>
<ellipse cx="107" cy="11" rx="10" ry="5" transform="rotate(-13 107 11)" fill="#efb678" stroke-width="2.7"/>
<path d="M104 20L109 36" stroke="#d88952" stroke-width="3"/>
</g>
<g id="grainWood" clip-path="url(#bodyMask)">
${times(31,i=>{let x=40+r()*141,y=93+r()*65;return `<path d="M${x} ${y}q${(x-110)*-.04} ${12+r()*14} ${(110-x)*.15} ${16+r()*60}" fill="none" stroke="${i%2?'#894224':'#fff0a1'}" opacity=".${10+Math.floor(14*r())}" stroke-width="${1+r()*2}"/>`})}
<path d="M37 93Q92 139 185 105V84H37Z" fill="#89411d" opacity=".27"/>
<path d="M42 104Q48 179 85 194T164 162L181 126V229H30Z" fill="#a25128" opacity=".19"/>
<path d="M57 118Q56 136 61 149" fill="none" stroke="#fff6c9" opacity=".65" stroke-width="6"/>
</g>
<g id="stump">
<ellipse cx="110" cy="248" rx="103" ry="18" fill="#623418" opacity=".23"/>
<path d="M16 210Q16 223 9 241Q11 252 42 257L48 255C72 265 142 265 168 257L174 258Q206 252 210 242L204 211Z" fill="url(#log)" stroke="#744326" stroke-width="3.5"/>
${times(24,i=>{let x=17+i*8,y=221+Math.sqrt(1-((x-110)/100)**2)*26;return `<path d="M${x} ${y-20}l${(x-110)*.054} ${17+r()*13}" stroke="${i%2?'#71391f':'#f4bc73'}" stroke-width="${1+r()*3}" opacity=".59"/>`})}
<path d="M16 213C14 181 195 174 204 210Q201 238 110 241Q65 241 45 232L39 233Q15 225 16 213" fill="url(#cut)" stroke="#84502a" stroke-width="3.4"/>
${times(4,i=>`<ellipse cx="110" cy="212" rx="${81-i*14}" ry="${23-i*4}" fill="none" stroke="#be8449" stroke-width="1.8" opacity=".6"/>`)}
<path d="M40 232L55 225L54 221L64 219M177 232L163 224" stroke="#965e38" fill="none" stroke-width="2"/>
<ellipse cx="110" cy="211" rx="57" ry="13" fill="#8d5228" opacity=".32"/>
</g>`].join('');
$('#symbols').insertAdjacentHTML('beforeend',`
<g id="fern" stroke="#687431" stroke-width="2.3"><path d="M0 0Q-20 -76 -72 -112" fill="none" stroke-width="4"/>
${times(6,i=>`<g transform="translate(${-4-i*6.3-i*i*.76} ${-12-i*17}) rotate(${-18-i*5}) scale(${1.15-i*.085})"><path d="M0 0C-2 -15 22 -38 24 -28Q28 -11 0 0" fill="#a9bc62"/><path d="M0 0C-24 3 -42 -20 -29 -20Q-13 -20 0 0" fill="#87a14e"/></g>`)}
<path d="M-56 -97C-90 -112 -89 -141 -73 -126Q-62 -116 -56 -97" fill="#c2ca6a"/></g>
<g id="sprout" stroke="#5c783a" stroke-width="2.5" fill="url(#grass)"><path d="M-20 0Q-49 -32 -37 -30Q-23 -28 -13 -10Q-27 -53 -15 -48Q-6 -46 0 -16Q9 -63 20 -53Q25 -48 12 -10Q32 -36 40 -29Q44 -25 22 0"/></g>
<g id="mush" stroke="#824322" stroke-width="3.4">
<path d="M-13 -40C-11 -23 -22 -6 -10 -2C18 5 20 -10 10 -41Z" fill="url(#fluff)"/>
<path d="M-10 -28Q4 -23 12 -30" stroke="#d8a476" fill="none" stroke-width="5"/>
<path d="M-35 -41Q-21 -76 0 -76Q22 -76 36 -41C45 -23 -44 -23 -35 -41Z" fill="#dc6540"/>
<path d="M-31 -37Q11 -29 26 -47" stroke="#bb4e32" opacity=".48" stroke-width="6" fill="none"/>
<g fill="#ffecb4" stroke="none"><circle cx="-16" cy="-49" r="5.5"/><circle cy="-65" r="4.2"/><circle cx="14" cy="-51" r="4.7"/><circle cx="0" cy="-40" r="3.3"/></g></g>
<g id="daisy">${times(6,i=>`<ellipse cx="0" cy="8" rx="5" ry="8" transform="rotate(${i*60})" fill="#fff8d9"/>`)}<circle r="6" fill="#e9a43c"/></g>
<g id="branch"><path d="M-4 531Q61 290 12 -8H100Q64 63 77 97Q137 81 203 -16H225Q185 52 159 68Q206 62 250 16Q214 74 146 83Q79 119 83 178Q78 390 139 531" fill="url(#bark)"/>
<path d="M42 12Q83 241 30 449M64 159Q66 111 134 77M14 387Q46 283 34 197M69 211Q59 325 94 407" fill="none" stroke="#925834" stroke-width="6" opacity=".42"/></g>
`);
function plank(y,w,h){
 return `<g transform="translate(${(1110-w)/2} ${y})"><path d="M0 ${h-15}V${h+14}Q1 ${h+27} 22 ${h+28}Q${w*.33} ${h+34} ${w*.48} ${h+28}L${w-16} ${h+28}Q${w} ${h+27} ${w} ${h+10}V${h-14}" fill="url(#side)" stroke="#85502d" stroke-width="4"/>
<path d="M1 ${h-13}L67 11Q76 0 100 0H${w-100}Q${w-76} 0 ${w-67} 11L${w-1} ${h-13}Q${w+4} ${h} ${w-16} ${h}H${w*.55}Q${w*.34} ${h+7} 17 ${h}Q-4 ${h} 1 ${h-13}" fill="url(#desk)" stroke="#945c35" stroke-width="4"/>
${times(36,()=>{let x=95+r()*(w-331);return `<path d="M${x} ${6+r()*(h-13)}q42 -5 84 -2t${r()*70} 0" stroke="${r()>.3?'#b27541':'#ffebba'}" stroke-width="${1+r()*2.7}" fill="none" opacity=".43"/>`})}
<path d="M43 ${h*.39}q${w*.22} 4 ${w*.44} 0T${w-43} ${h*.39}M20 ${h*.7}Q${w*.4} ${h*.66} ${w-20} ${h*.7}" fill="none" stroke="#ae6c38" stroke-width="2.6" opacity=".6"/>
<path d="M13 ${h-6}Q${w*.3} ${h-1} ${w-12} ${h-6}" stroke="#ffe8a7" stroke-width="4" fill="none" opacity=".7"/></g>`
}
function scene(two){
 const y=two?239:339;
 seed=142683;
 const trees=times(12,i=>{
 let x=i*107-52;return `<path d="M${x} 486q39 -178 14 -289l-72 -125 77 89 -15 -189h46l-14 141 72 -83 -72 120q-14 147 27 345" fill="#cc9859" opacity="${.11+Math.abs(i-5.5)*.036}"/>`});
 const bush=(n,y,fill)=>times(n,i=>`<circle cx="${i*1110/(n-1)}" cy="${y+r()*47}" r="${40+r()*55}" fill="${fill}"/>`);
 $('#forest').innerHTML=svg('1110 638',`<rect width="1110" height="638" fill="url(#sky)"/>
${trees}
<path d="M412 0H602L234 433H52ZM774 0H839L513 432H369" fill="#fff" opacity=".27"/>
${bush(27,17,'#e9df9b')}${bush(24,1,'#cbd581')}${bush(26,y+44,'#e3dd98')}${bush(24,y+96,'#c5ce7c')}
<g opacity=".82">${use('branch')}<g transform="translate(1110) scale(-1 1)">${use('branch')}</g></g>
${times(60,i=>`<ellipse cx="${i%2?r()*235:1110-r()*235}" cy="${r()*61}" rx="${10+r()*20}" ry="${16+r()*14}" fill="${['#9db359','#b4c867','#d2db7a','#c1cc6a'][i%4]}"/>`)}
${times(50,()=>`<circle cx="${r()*1110}" cy="${r()*365}" r="${2+r()*7}" fill="#fffde5" opacity=".${Math.floor(3+r()*6)}"/>`)}
${bush(26,408,'#afbd62')}${bush(23,466,'#94ad57')}${bush(22,525,'#718f46')}
${use('fern',97,y+35,1.06,10)}${use('fern',1017,y+35,1.1,62)}
<path d="M81 ${y+69}H1029L1012 610H98Z" fill="url(#side)" stroke="#78482a" stroke-width="4"/>
${times(25,i=>`<path d="M${106+r()*635} ${y+94+r()*194}q85 -10 154 0t110 0" stroke="#784324" stroke-width="${r()*4}" opacity=".4" fill="none"/>`)}
${[0,1].map(k=>`<g transform="translate(${k*1110} 0) scale(${1-2*k} 1)"><path d="M111 ${y+211}L237 ${y+78}H183L111 ${y+154}ZM86 ${y+74}H128L139 568H80Z" fill="url(#bark)" stroke="#76422a" stroke-width="4"/><path d="M99 ${y+95}V535M114 ${y+90}L123 530" stroke="#8f5837" stroke-width="3"/></g>`).join('')}
${plank(y,1024,96)}
${plank(518,1320,136)}
${use('fern',88,558,.89,3)}${use('fern',1043,578,1.12,64)}
${use('sprout',12,641,1.5)}${use('sprout',1104,649,1.7)}
`); 
 $('.deco').innerHTML=svg('1110 638',`${use('mush',67,616,.86,-10)}${use('mush',99,620,.48,15)}${use('sprout',48,626,.5)}${use('sprout',1048,628,.81)}${use('daisy',1049,594,.93)}${use('daisy',1072,605,.6)}${use('mush',1041,y+80,.73,9)}${use('mush',1015,y+87,.4,-6)}${use('sprout',76,y+88,.6)}${use('daisy',72,y+60,.8)}`,'width="1110" height="638"')
}
coach.innerHTML=svg('420 374',`<ellipse cx="231" cy="340" rx="128" ry="17" fill="#c39765" opacity=".26"/><ellipse cx="86" cy="358" rx="66" ry="10" fill="#c39765" opacity=".2"/>
<g stroke="#733f26" stroke-width="3.8">
<!-- Curled tail -->
<path d="M265 309C390 344 358 183 330 197C341 230 411 213 410 152C409 111 378 77 338 81L346 76Q303 76 282 111L283 98C235 161 332 240 257 259Z" fill="url(#tail)"/>
<path d="M305 285C365 245 282 169 325 132C363 102 412 159 365 193C390 136 307 147 348 209Q370 287 305 285" fill="#fbd794"/>
<path d="M293 135Q287 176 313 222M324 111Q373 83 396 136M323 282Q341 263 336 243" stroke="#ffce7e" stroke-width="5" fill="none"/>
<path d="M330 197C313 162 349 143 362 170" fill="none"/>
<!-- Hind paws and coat -->
<path d="M172 289Q176 308 169 316C138 315 131 341 157 339L209 333Q221 326 200 295M244 297L235 322Q209 337 229 345Q269 356 283 325L281 294" fill="url(#fur)"/>
<path d="M155 337Q151 331 161 327M166 336Q162 329 171 326M233 346Q230 341 239 335M244 346Q241 340 250 336" stroke-width="2.4" fill="none"/>
<path d="M181 165C184 196 145 215 157 282C162 328 258 335 291 292C311 254 263 211 260 167" fill="url(#fur)"/>
<path d="M181 188Q119 191 104 145L86 160Q111 224 174 225" fill="url(#fur)"/>
<path d="M207 196C170 197 132 320 209 316C265 312 271 205 207 196" stroke="none" fill="url(#fluff)"/>
<path d="M269 245C315 242 308 308 276 318C235 328 224 271 253 255" fill="url(#fur)"/>
<path d="M170 172L204 185L193 253L183 264L147 252Q162 185 170 172M207 210L251 167Q284 185 292 251L222 270L194 255Z" fill="url(#vest)"/>
<path d="M154 247L181 255L187 249M204 250L224 261L284 245" fill="none" stroke="#e9df8d" stroke-width="2.8" stroke-dasharray="4 6"/>
<circle cx="210" cy="240" r="5" fill="#f8c954" stroke-width="2.5"/>
<path d="M273 194C295 221 266 242 230 226C213 226 211 212 218 210Q220 201 231 204Q255 210 252 196" fill="url(#fur)"/>
<path d="M217 211L225 212M216 218L224 219" stroke-width="2" fill="none"/>
<g class="arm">
<path d="M106 179L63 47Q62 41 58 44Q56 45 58 50L96 182Q100 190 106 179Z" fill="#d7934c" stroke-width="3"/>
<path d="M101 149Q93 137 86 143Q77 145 82 152Q76 158 83 163Q81 171 92 172Q102 175 108 167Q111 154 101 149" fill="#e99649"/>
<path d="M81 152L90 155M82 163L92 165M102 150Q95 144 92 150Q91 155 98 160" fill="none" stroke-width="2.5"/></g>
<!-- Tufted ears -->
<path d="M143 76Q114 50 141 7L144 19L154 4L153 18L164 13L161 22Q179 37 180 64M221 53Q231 28 253 22L254 11L261 17L268 5L270 20L277 15Q300 58 268 87" fill="url(#fur)"/>
<path d="M147 62Q132 48 147 26Q164 38 164 53M242 52Q253 34 267 31Q277 55 261 68" fill="#ed9b76" stroke="#ad592f" stroke-width="2.6"/>
<path d="M121 104C120 70 144 42 177 40L171 30Q185 30 195 37L192 26Q210 30 218 41C268 42 289 79 282 118L295 132L284 131L289 147L278 142C259 181 215 184 201 195L203 185L189 194L191 184C153 179 131 163 125 145L113 151L117 139L105 141Q110 126 120 122Z" fill="url(#fur)"/>
<path d="M119 134Q127 119 133 97C137 69 163 66 174 95L185 114Q193 111 203 115Q215 76 240 84Q259 91 259 122Q273 121 281 137L273 134L274 144Q251 175 203 182L196 188L197 183Q144 175 126 139L119 143L124 134Z" fill="url(#fluff)" stroke="none"/>
<path d="M142 78Q155 67 166 75M222 71Q236 65 246 75" fill="none" stroke="#914b25" stroke-width="3.3"/>
<ellipse cx="142" cy="135" rx="15" ry="8" fill="#ef9074" opacity=".7" stroke="none"/>
<ellipse cx="243" cy="139" rx="17" ry="9" fill="#ef9074" opacity=".7" stroke="none"/>
<g class="eyes" fill="#4c2a1d" stroke="none">
<ellipse cx="155" cy="108" rx="10" ry="14"/><ellipse cx="222" cy="111" rx="11.5" ry="15"/>
<circle cx="158" cy="103" r="4" fill="white"/><circle cx="225" cy="105" r="4.5" fill="white"/>
</g>
<path d="M169 137Q188 145 211 134Q191 178 169 137" fill="#803f2c" stroke-width="3"/>
<path d="M182 151Q190 144 201 146Q192 160 182 151" fill="#ed8e7c" stroke="none"/>
<path d="M177 139V146Q184 150 189 146V139Z" fill="#fffbdd" stroke-width="2"/>
<path d="M164 133Q172 143 184 131Q193 142 208 132" fill="#ffebc7" stroke-width="2.8"/>
<path d="M173 122Q185 115 194 122Q194 128 184 131Q173 129 173 122" fill="#864324" stroke-width="2.5"/>
<path d="M179 122L184 121" stroke="#ffc192" stroke-width="2"/>
<g fill="none" stroke="#613b29" stroke-width="4.2">
<circle cx="148" cy="105" r="29"/><circle cx="229" cy="110" r="32"/>
<path d="M177 106Q186 99 197 108M261 109L283 104M119 105L111 104"/></g>
<path d="M128 95Q133 85 142 85M208 97Q214 87 224 87" stroke="#fffcdb" stroke-width="4" fill="none"/>
<!-- Open score and stand -->
<path d="M80 332L27 355Q24 361 32 361L82 342L116 364Q125 366 123 358L87 333Z" fill="#a96b3d"/>
<rect x="78" y="238" width="12" height="116" rx="6" fill="#b77842"/>
<path d="M12 195L133 211L170 283L43 267Z" fill="#9d5933"/>
<path d="M13 191Q47 186 78 202Q98 194 134 206L157 260L39 247Z" fill="#fff2c9" stroke-width="2.7"/>
<path d="M7 199L75 207L137 213L164 277L40 262Z" fill="url(#desk)" stroke-width="3.3"/>
<path d="M12 205L135 219L156 271L43 257Z" stroke="#b77c41" stroke-width="2" fill="none"/>
<path d="M78 242Q64 237 50 218M103 245Q121 241 125 228" fill="none" stroke="#8f592e" stroke-width="2.6"/>
<path d="M58 229Q42 231 38 221Q51 220 58 229M65 234Q57 223 63 217Q71 223 65 234M73 240Q53 247 52 236Q60 234 73 240M114 239Q104 231 112 225Q118 229 114 239M118 240Q131 229 137 235Q131 243 118 240M105 246Q115 245 124 254Q110 256 105 246" fill="#ffda74" stroke="#925c32" stroke-width="1.7"/>
${use('note',91,240,.87,-16)}
<rect x="72" y="257" width="24" height="18" rx="5" fill="#ba7844"/>
</g>`);
// Each sound has a separate release gain so the preceding tap fades smoothly.
const levels={gain:.48,fade:.04};
let ctx,bus,master,noise;
const active=new Map();
function connectAudio(c){
 const comp=c.createDynamicsCompressor(),out=c.createGain();
 comp.threshold.value=-16;comp.knee.value=16;comp.ratio.value=6;comp.attack.value=.003;comp.release.value=.13;
 out.gain.value=levels.gain;comp.connect(out);out.connect(c.destination);
 return {comp,out}
}
function unlock(){
 if(!ctx){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){say('請用支援音訊的\n瀏覽器開啟喔！');return}
 ctx=new AC();const a=connectAudio(ctx);bus=a.comp;master=a.out;
 noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.36),ctx.sampleRate);
 const a1=noise.getChannelData(0);for(let i=0;i<a1.length;i++)a1[i]=Math.random()*2-1;
 }
 ctx.resume().catch(()=>{});
}
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('keydown',unlock,true);
function fade(v,now){
 v.gain.cancelScheduledValues(now);v.gain.setValueAtTime(1,now);v.gain.linearRampToValueAtTime(0,now+levels.fade)
}
function silence(){if(ctx)for(const v of active.values())fade(v,ctx.currentTime);active.clear()}
function sound(id,hz=0,volume=1,channel='key'){
 if(!ctx)return;
 const t=ctx.currentTime;
 if(active.has(channel))fade(active.get(channel),t);
 const v=ctx.createGain();v.connect(bus);active.set(channel,v);
 let live=0;
 function layer(kind,f,amp,len,attack=.006,filter=null,offset=0,hold=0){
 const start=t+offset,end=start+len;
 const src=kind==='noise'?ctx.createBufferSource():ctx.createOscillator();
 if(kind==='noise')src.buffer=noise;
 else{src.type=kind;src.frequency.value=f}
 const env=ctx.createGain();
 env.gain.setValueAtTime(0,start);
 env.gain.linearRampToValueAtTime(amp*volume,start+attack);
 if(hold)env.gain.setValueAtTime(amp*volume,start+attack+hold);
 env.gain.exponentialRampToValueAtTime(.0001,end);
 if(filter){
 const b=ctx.createBiquadFilter();b.type=filter[0];b.frequency.value=filter[1];b.Q.value=filter[2];src.connect(b);b.connect(env)
 }else src.connect(env);
 env.connect(v);live++;
 src.onended=()=>{src.disconnect();env.disconnect();if(--live===0){v.disconnect();if(active.get(channel)===v)active.delete(channel)}};
 src.start(start);src.stop(end+.01);
 }
 const f=hz||[880,523.25,680,349.23,0][id];
 switch(id){
 case 0:layer('sine',f,.53,.65);layer('sine',hz?f*2.003:1318.51,.19,.48);layer('sine',f*3.016,.08,.24);break;
 case 1:layer('sine',f,.86,hz?.56:.35,.004);layer('sine',f*4,.19,.115,.003);layer('sine',f*2,.075,.18);break;
 case 2:layer('triangle',680,.91,.14,.003,['bandpass',680,3]);layer('noise',0,.67,.09,.002,['bandpass',1260,3]);layer('sine',1080,.33,.075,.002);break;
 case 3:layer('triangle',f,.59,.45,.05,['lowpass',1600,.6],0,.13);layer('sawtooth',f,.23,.42,.05,['lowpass',f*3,.5],0,.1);break;
 case 4:layer('noise',0,.58,.145,.018,['highpass',3800,.6]);layer('noise',0,.51,.165,.023,['highpass',3400,.6],.115);break;
 }
}
const modes=['找雙胞胎','排排站','自由彈'];
const prompts=['聽一聽，哪兩個聲音一樣呢？','聽一聽，從低音排到高音喔！','點點看，彈出好聽的音樂吧！'];
const greetings=['點點看，找出聲音\n一樣的好朋友喔！','左邊低音、右邊高音，\n換換看位置！','隨便點，你就是\n小小音樂家！'];
const voices=['bell','mallet','knock','horn','shaker'],names=['清脆鈴鐺','溫潤木琴','木頭叩叩','嘟嘟小號','沙沙鈴'];
const scale=[261.6,329.6,392,523.3,659.3],freeScale=[261.63,293.66,329.63,392,440,523.25];
const configs=[{pairs:2,pitches:[0,2,3,4]},{pairs:3,pitches:[0,1,2,3,4]},{pairs:4,pitches:[0,1,2,3,4]}];
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('forest-pitch-band');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:1}
let mode=0,difficulty=readDiff(),timbre=0,values=[],chosen=-1,matched=new Set(),isAnimating=false,preview=false;
let recent=[],labels=[];
function guide(which=-1){
 const root=$('#guide');
 if(mode===0){root.innerHTML='';return}
 if(mode===1){
 root.innerHTML=svg('862 91',`<g transform="translate(0 19)">
 <path d="M193 46Q440 50 670 12M651 3L672 12L658 26" stroke="#bc8752" stroke-width="4" fill="none" stroke-dasharray="7 9"/>
 <text x="111" y="53">低音</text><text x="689" y="23">高音</text>
 <g color="#7c9a54">${use('note',88,45,.96,-10)}</g>
 <g color="#e28451">${use('duet',787,18,1.02,-9)}</g></g>`);
 return
 }
 listen.disabled=!recent.length||preview;
 root.innerHTML=svg('862 145',`<g fill="none" stroke="#bc8f56" opacity=".49" stroke-width="2.5">${times(5,j=>`<path d="M48 ${41+j*19} Q255 ${66+j*19} 431 ${41+j*19}T814 ${41+j*19}"/>`)}</g>
 ${times(8,j=>{
 const obj=recent[j],x=100+j*94,y=80+12*Math.sin(j*2*Math.PI/7);
 if(!obj)return `<circle cx="${x}" cy="${y}" r="6" fill="#c79c60" opacity=".5"/>`;
 const hot=which===j;
 return `<g color="${colors[obj.i]}">${hot?`<circle cx="${x}" cy="${y}" r="38" fill="#ffe38c" opacity=".71"/>`:''}<g class="${hot?'latest':''}">${use('note',x+6,y+30-obj.i*12,hot?1.78:1.4,8)}</g></g>`
 })}`);
}
function remember(i){
 recent.push({i,t:performance.now(),voice:timbre});
 if(recent.length>8)recent.shift();
 guide(recent.length-1)
}
function replay(){
 if(!recent.length||isAnimating)return;
 preview=isAnimating=true;let ms=0;
 recent.forEach((n,j)=>{
 if(j)ms+=Math.max(125,Math.min(1000,n.t-recent[j-1].t));
 later(()=>{hit(n.i,n.voice);guide(j)},ms)
 });
 later(()=>{preview=isAnimating=false;guide()},ms+560)
}
const timers=new Set(),playing=new Map(),slides=new Map();
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function cancel(){
 timers.forEach(clearTimeout);timers.clear();playing.clear();slides.clear();silence();
 isAnimating=preview=false;chosen=-1;matched.clear();coach.classList.remove('cheer');
 $$('.fx,.ripple').forEach(el=>el.remove())
}
function shuffled(arr){
 const a=arr.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function twins(d=1){
 const pool=d===0?shuffled([0,3,4]):shuffled([0,1,2,3,4]);
 const ids=pool.slice(0,configs[d].pairs);
 return shuffled(ids.concat(ids))
}
function sorted(a){return a.every((p,i)=>!i||a[i-1]<p)}
function lineup(d=1){
 const a=configs[d].pitches.slice();
 if(d===0){const [i,j]=shuffled([0,1,2,3]);[a[i],a[j]]=[a[j],a[i]];return a}
 if(d===2){
 // A single five-element cycle always takes four swaps to solve.
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*i);[a[i],a[j]]=[a[j],a[i]]}
 return a
 }
 // Three-cycles and two independent swaps both require two moves.
 const [i,j,k,l]=shuffled(a);
 [a[i],a[j]]=[a[j],a[i]];
 const m=Math.random()<.5?i:l;
 [a[k],a[m]]=[a[m],a[k]];
 return a
}
function say(t=greetings[mode]){$('#talk span').textContent=t}
$('nav').innerHTML=modes.map((m,i)=>`<button class="pill">${m}${svg('64 64',use(['bell','piano','drum'][i],...(i===0?[11,-6,1,18]:[])))}<span class="musicfx">${svg('74 55',`<g color="#df7767">${use('note',15,27,.99,6)}</g><g color="#78a454">${use('note',46,41,1.05,10)}</g><g color="#fbb83b">${use('star',62,10,.8)}</g>`,'width="74" height="55"')}</span></button>`).join('');
const tabs=$$('.pill');
tabs.forEach((el,i)=>el.onclick=()=>{mode=i;round(true)});
function options(){
 if(mode===2){
  const opts=['木琴','鈴鐺','小號'];
  settings.setAttribute('aria-label','選擇樂器');
  settings.innerHTML=opts.map((t,i)=>`<button aria-pressed="${timbre===i}">${t}</button>`).join('');
  Array.from(settings.children).forEach((el,i)=>el.onclick=()=>{timbre=i;cancel();options();build();say();guide();hit(2)});
  return
 }
 const name=['簡單','普通','困難'][difficulty];
 settings.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 settings.innerHTML=`<button id="diffPlaque" type="button" aria-label="目前難度${name}，點一下選擇難度">${name}</button>`;
 settings.querySelector('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
 window.KPBDiffPicker?.refresh();
}
function layout(i){
 let n=values.length;
 if(mode===0){
 let cols=n/2,w=cols===4?191:218;
 return [555+(i%cols-(cols-1)/2)*({2:392,3:312,4:238})[cols],i<cols?329:608,w]
 }
 const span=n===4?890:n===5?960:994;
 return [555+(i-(n-1)/2)*span/n,427,n===4?207:n===5?184:163]
}
function drawNut(i){
 const [x,y,w]=layout(i),label=mode===0?String.fromCharCode(65+i):labels[i];
 const paint=mode===2?'tone'+i:'wood';
 const symbol=mode===2?['mallet','bell','horn'][timbre]:voices[values[i]];
 const mark=mode===2?`<g color="#764322">${use('note',111,159,1.18,-9)}</g>`:`<text x="110" y="177" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-size="53" font-weight="bold" stroke="#ffde9d" stroke-width="2.3" paint-order="stroke" fill="#69391e">${label}</text>`;
 const fruit=`<path d="${bodyPath}" fill="url(#${paint})" stroke="#7c4222" stroke-width="4"/>${use('grainWood')}
 <g class="stamp">${mark}</g>
 ${mode===0?`<g class="reveal"><ellipse cx="110" cy="150" rx="43" ry="39" fill="#fff1b9" stroke="#b9793e" stroke-width="3"/>${use(symbol,78,118)}<circle cx="155" cy="182" r="17" fill="#83ad54" stroke="#fff7d4" stroke-width="3"/><path d="M147 182l6 6 11 -13" stroke="#fffcee" stroke-width="5" fill="none"/></g>`:''}
 <g class="top">${use('lid')}</g>`;
 return `<button class="nut" data-index="${i}" aria-label="橡果 ${label}" style="left:${x-w/2}px;bottom:${638-y}px;width:${w}px;height:${w*270/220}px">${svg('220 270',use('stump'),'class="wood"')}${svg('220 270',fruit,'class="fruit"')}</button>`
}
function build(){board.innerHTML=times(values.length,drawNut)}
function round(redraw=false){
 cancel();stopHold();say();recent=[];
 values=mode===0?twins(difficulty):mode===1?lineup(difficulty):[0,1,2,3,4,5];
 labels=values.map((_,i)=>i+1);guide();
 if(redraw){
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===mode));
 $('#prompt').textContent=prompts[mode];options();scene(mode===0);
 listen.hidden=mode===0;listen.disabled=mode===2;listen.classList.toggle('blue',mode===2);
 $('#listen span').textContent=mode===2?'再聽一次':'試聽一排';
 hint.setAttribute('aria-label',['提示一對','提示最低的錯位音','示範彈奏'][mode])
 }
 build()
}
const nut=i=>board.children[i];
function fx(i,stars=false){
 const [x,y,w]=layout(i);
 const n=stars?10:3;
 for(let j=0;j<n;j++){
 const side=j%2?1:-1,a=j/n*Math.PI*2;
 const obj=document.createElement('span');obj.className='fx';
 obj.style.left=x+(stars?Math.cos(a)*w*.31:side*w*.34)+'px';
 obj.style.top=y-w*(stars?.65+Math.sin(a)*.35:.81-j*.15)+'px';
 obj.style.setProperty('--dx',(stars?Math.cos(a)*78:side*(19+Math.random()*26))+'px');
 obj.style.setProperty('--dy',(stars?-20-Math.sin(a)*52:-65-Math.random()*32)+'px');
 obj.style.color=stars?['#fffddc','#ffc12a'][j%2]:['#ea705c','#58aba3','#f8a329'][j];
 obj.style.animationDelay=j*(stars?18:57)+'ms';
 obj.innerHTML=svg('44 48',use(stars?'star':j===0?'duet':'note',23,26,stars?.8+Math.random()*.6:1.07,side*10),'width="42" height="46"');
 stage.append(obj);obj.onanimationend=()=>obj.remove()
 }
}
function hit(i,voice=timbre){
 const el=nut(i);
 if(mode===0)sound(values[i]);else if(mode===1)sound(0,scale[values[i]]);else sound([1,0,3][voice],freeScale[i]);
 el.classList.remove('playing');void el.offsetWidth;el.classList.add('playing');fx(i);
 if(mode===2){const ripple=document.createElement('span');ripple.className='ripple';ripple.onanimationend=()=>ripple.remove();el.append(ripple)}
 if(playing.has(i)){clearTimeout(playing.get(i));timers.delete(playing.get(i))}
 playing.set(i,later(()=>{el.classList.remove('playing');playing.delete(i)},470))
}
function cue(notes,gap,delay=0,vol=.49,id=0){
 notes.forEach((f,i)=>later(()=>sound(id,f,vol,'cue'),delay+i*gap))
}
const praise='太棒了！\n耳朵真靈光！';
function celebrate(){
 say(praise);coach.classList.add('cheer');
 if(mode===0){cue([523,659,784,1046],156,260);values.forEach((v,i)=>later(()=>fx(i,true),340+i*60))}
 else values.forEach((p,i)=>later(()=>{hit(i);fx(i,true)},185+i*204));
 later(()=>round(),mode===0?1400:1500)
}
function pair(first,i){
 isAnimating=true;
 const a=nut(first),b=nut(i);b.classList.add('selected');
 if(values[first]===values[i]){
 for(const k of [first,i]){
 matched.add(k);nut(k).classList.remove('selected','playing');nut(k).classList.add('won');
 nut(k).setAttribute('aria-label',String.fromCharCode(k+65)+'，已配對，'+names[values[k]]);fx(k,true)
 }
 say(praise);
 if(matched.size===values.length){celebrate();return}
 cue([659,988],135,260,.39);
 later(()=>{isAnimating=false;say()},740)
 }else{
 say('不一樣喔，\n再聽一次看看！');
 for(const el of [a,b]){el.classList.remove('playing');el.classList.add('miss')}
 cue([329.63,261.63],164,335,.25,1);
 later(()=>{for(const el of [a,b])el.classList.remove('selected','miss');say();isAnimating=false},850)
 }
}
function swap(first,i){
 isAnimating=true;
 const a=nut(first),b=nut(i),d=layout(i)[0]-layout(first)[0];
 a.classList.remove('selected');b.classList.add('selected');
 [values[first],values[i]]=[values[i],values[first]];
 [labels[first],labels[i]]=[labels[i],labels[first]];
 if(a.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(const [el,dir] of [[a,1],[b,-1]]){
 el.querySelector('.fruit').animate([{transform:'none'},{transform:'translate('+dir*d*.5+'px,'+(-dir*46)+'px)'},{transform:'translateX('+dir*d+'px)'}],{duration:380,easing:'ease-in-out',fill:'forwards'})
 }}
 later(()=>{build();if(sorted(values))celebrate();else{say();isAnimating=false}},385)
}
function allowed(locked,taken){return !locked&&!taken}
function tap(i){
 if(!allowed(isAnimating,matched.has(i))||!nut(i))return;
 hit(i);if(mode===2){remember(i);return}
 if(chosen===i){
 if(mode===1){nut(i).classList.remove('selected');chosen=-1;say()}
 return
 }
 if(chosen<0){chosen=i;nut(i).classList.add('selected');if(mode===1)say('再點另一顆，\n交換位置喔！');return}
 const first=chosen;chosen=-1;
 if(mode===0)pair(first,i);else swap(first,i)
}
function previewRow(){
 if(isAnimating)return;
 isAnimating=preview=true;
 const row=mode===1?values.map((_,i)=>i):[0,1,2,3,4,5];
 const interval=mode===1?550:340;
 row.forEach((i,j)=>later(()=>hit(i),interval*j));
 later(()=>{isAnimating=preview=false;say()},interval*row.length)
}
listen.onclick=()=>mode===2?replay():previewRow();
hint.onclick=()=>{
 if(isAnimating)return;
 if(mode===2){previewRow();return}
 isAnimating=true;
 if(mode===1){
 if(chosen!==-1){nut(chosen).classList.remove('selected');chosen=-1}
 const target=configs[difficulty].pitches;
 const pos=values.findIndex((v,i)=>v!==target[i]),k=values.indexOf(target[pos]);
 say('這顆要放在\n左邊第 '+(pos+1)+' 個喔！');nut(k).classList.add('hint');hit(k);
 later(()=>{nut(k).classList.remove('hint');isAnimating=false;say()},1450);
 }else{
 const a=chosen>=0?chosen:values.findIndex((_,i)=>!matched.has(i));
 const b=values.findIndex((v,i)=>i!==a&&v===values[a]);
 say('聽聽看，這兩顆\n聲音一樣喔！');
 nut(a).classList.add('hint');hit(a);
 later(()=>{nut(b).classList.add('hint');hit(b)},680);
 later(()=>{for(const k of [a,b])nut(k).classList.remove('hint');say();isAnimating=false},1750);
 }
};
board.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.nut');if(!el||e.button!==0||isAnimating)return;
 e.preventDefault();const i=Number(el.dataset.index);
 if(mode===2){board.setPointerCapture(e.pointerId);slides.set(e.pointerId,i)}
 tap(i)
});
board.addEventListener('pointermove',e=>{
 if(mode!==2||!slides.has(e.pointerId))return;
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nut');if(!el)return;
 const i=Number(el.dataset.index),prev=slides.get(e.pointerId);if(i===prev)return;
 slides.set(e.pointerId,i);
 tap(i)
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,e=>slides.delete(e.pointerId));
board.onclick=e=>{if(e.detail===0){const el=e.target.closest('.nut');if(el)tap(+el.dataset.index)}};
document.oncontextmenu=e=>e.preventDefault();
let hold=null,frame=0,fill=0,deadline;
function ring(p){fill=p;arc.setAttribute('stroke-dasharray',(p*112*Math.PI)+' 360')}
function stopHold(soft=false){
 clearTimeout(deadline);cancelAnimationFrame(frame);hold=null;
 if(!soft||!fill){ring(0);return}
 const start=performance.now(),initial=fill;
 const retract=t=>{ring(initial*Math.max(0,1-(t-start)/130));if(fill>0)frame=requestAnimationFrame(retract)};
 frame=requestAnimationFrame(retract)
}
function startHold(id){
 if(hold!==null)return;
 stopHold();hold=id;const start=performance.now();
 function step(t){ring(Math.min(1,Math.max(0,(t-start)/800)));if(fill<1)frame=requestAnimationFrame(step)}
 frame=requestAnimationFrame(step);
 deadline=setTimeout(()=>{if(hold===id){ring(1);round();sound(0,659,.38)}},800)
}
reset.onpointerdown=e=>{if(e.button===0){e.preventDefault();reset.setPointerCapture(e.pointerId);startHold(e.pointerId)}};
for(const event of ['pointerup','pointercancel','lostpointercapture'])reset.addEventListener(event,e=>{if(hold===e.pointerId)stopHold(true)});
reset.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('keyboard')}};
reset.onkeyup=e=>{if(hold==='keyboard'&&['Enter',' '].includes(e.key))stopHold(true)};
window.addEventListener('blur',()=>{stopHold();slides.clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopHold();slides.clear();silence()}});
round(true);
const initialRing=parseFloat(arc.getAttribute('stroke-dasharray'));
window.SELF_CHECK=function(){
 const checks=[],check=(name,passed)=>checks.push({name,passed:!!passed});
 let pairsOK=true,pitchOK=true;
 for(let d=0;d<3;d++){
 for(let i=0;i<100;i++){
 const a=twins(d),b=lineup(d);
 pairsOK&&=a.length===configs[d].pairs*2&&a.length%2===0&&a.every(v=>a.filter(x=>x===v).length===2);
 pitchOK&&=!sorted(b)&&b.slice().sort().join()===configs[d].pitches.join()&&configs[d].pitches.every((v,j,p)=>!j||scale[v]/scale[p[j-1]]>=1.18);
 }}
 check('三種難度各一百組配對',pairsOK);
 check('三種難度各一百組音序及音高間距',pitchOK);
 let audioOK=false;
 try{
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 const probe=new Offline(1,4096,44100),a=connectAudio(probe);
 const v=probe.createGain();fade(v,0);
 audioOK=a.out.gain.value<=.6&&a.comp.ratio.value>1&&levels.fade===.04;
 }catch{audioOK=!!(window.AudioContext||window.webkitAudioContext)&&levels.gain<=.6&&levels.fade===.04}
 check('音量保護與淡出',audioOK);
 const oldLock=isAnimating,oldChosen=chosen,oldValues=values.join();
 isAnimating=true;tap(0);tap(1);isAnimating=oldLock;
 check('回饋期間鎖定連點',oldChosen===chosen&&values.join()===oldValues&&!allowed(true,false)&&allowed(false,false));
 check('重置圓環初始為空',initialRing===0);
 const result={passed:checks.every(s=>s.passed),checks};console.info('森林音感小樂團 SELF_CHECK',result.passed?'PASS':'FAIL',checks);return result
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[difficulty],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===difficulty)return;difficulty=i;store.set('diff',key);if(mode!==2)round(true);else options()}});
window.SELF_CHECK();
