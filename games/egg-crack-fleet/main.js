"use strict";
(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const game=$('#game'),grid=$('#grid'),fleet=$('#fleet'),ring=$('#ring'),reset=$('#reset');
const svg=(view,body,extra='')=>`<svg viewBox="0 0 ${view}" aria-hidden="true" ${extra}>${body}</svg>`;
const use=(id,x=0,y=0,k=1)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${k})"/>`;
const grad=(id,colors,attrs='x2="0" y2="1"')=>`<linearGradient id="${id}" ${attrs}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const teams=[
['紅色','消防車','#e85d54','#ff9990','#c94645','#ad4238','#ffcbc4'],
['白色','救護車','#f8fafc','#fff','#d9e4ef','#9fb4c7','#ffffff'],
['藍色','警車','#4b8fe2','#96d6ff','#3877c8','#36689c','#c2e1fa'],
['黃色','工程車','#f2c14e','#ffe991','#eda531','#be812c','#ffe69a'],
['綠色','垃圾車','#58b368','#b4e786','#52aa61','#468749','#d3eeb4'],
['彩虹','迷你車隊','#eeacce','#fbc3cd','#99cce6','#ac8cbb','#fce6fa']
];
const star=(on=true,cls='')=>svg('40 40',`<path d="M19 3Q20 1 22 4L27 13 37 15Q40 15 38 18L30 26 32 36Q32 39 29 37L20 32 10 37Q7 38 8 35L10 25 2 18Q0 15 4 15L14 13Z" stroke="${on?'#d69a3e':'#d5b78f'}" stroke-width="2.6" stroke-linejoin="round" fill="${on?'url(#gold)':'#fff0cf'}"/>${on?'<path d="m17 15 3-6" stroke="#fff7b9" stroke-width="3" stroke-linecap="round"/>':''}`,`class="${cls}"`);
const marks=[
'<path d="M0 -20C-6 -9 -15 -1 -15 6a15 15 0 0 0 30 0C15 -1 6 -9 0 -20Z" fill="#ffded0"/><path d="M-8 4Q-9 11 -3 13" stroke="#fff" fill="none" stroke-width="4" stroke-linecap="round"/>',
'<path d="M-21 -13 Q-10 -13 0 -21Q10 -13 21 -13V0Q21 18 0 25Q-21 18 -21 0Z" fill="#afc4d3"/><path d="M0 -10V13M-11 1H11" stroke="#fff" stroke-width="8"/>',
'<path d="M-19 -11Q-19 -17 -11 -17H11Q19 -17 19 -11L22 6Q22 17 0 24Q-22 17 -22 6Z" fill="#3069a7"/><path d="M0 -12 4 -4 13 -3 6 3 8 12 0 7 -8 12 -6 3 -13 -3 -4 -4Z" fill="#cff1ff"/><path d="M0 -23V-29M-12 -21 -16 -26M12 -21 16 -26" fill="none" stroke="#3069a7" stroke-width="3.5" stroke-linecap="round"/>',
'',
'<g stroke="#398245" stroke-width="6.4" stroke-linejoin="round" fill="none">'+[0,120,240].map(a=>`<g transform="rotate(${a})"><path d="M-12 -7 -5 -19Q0 -27 5 -19L11 -9"/><path d="m3 -11 9 3 3 -9" stroke-width="4"/></g>`).join('')+'</g>',
'<g fill="white"><use href="#spark" x="-19" y="10"/><use href="#spark" x="16" y="-18"/><use href="#spark" transform="translate(15 23) scale(1.34)"/><circle cx="-7" cy="-12" r="2"/><circle cx="9" cy="4" r="2"/></g>'
];
const oval='M0 -56C25 -56 43 -17 43 8C43 37 24 50 0 50S-43 37 -43 8C-43 -17 -25 -56 0 -56Z';
const eggDefs=teams.map((t,i)=>grad('egg'+i,i===5?['#b1dbff','#ffbede','#ffed9d','#bdf6cc','#9edaf9','#d7b2fa']:[t[3],i===3?'#ffdd62':t[2],t[4]],'x1=".22" y1=".05" x2=".8" y2="1"')+`
<g id="e${i}"><path d="${oval}" fill="url(#egg${i})"/>
<g clip-path="url(#oval)">
${i===3?`<path d="M-46 0Q7 -17 33 -57M-52 33Q14 16 53 -37M-35 61Q23 45 55 3" fill="none" stroke="#ec9e28" stroke-width="15" opacity=".82"/><path d="M-43 16Q19 -4 46 -49M-49 46Q24 28 51 -17" fill="none" stroke="#fff39e" stroke-width="12"/>`:i===5?'':i===0?`<path d="M-39 -23q6 -7 13 0t13 0t13 0t13 0t13 0t13 0M-52 32q6 -7 13 0t13 0t13 0t13 0t13 0t13 0t13 0" stroke="#ffb8ac" fill="none" stroke-width="5"/>`:i===2?'':`<path d="M-41 -34Q0 -19 41 -34M-45 26Q0 43 45 26" stroke="${i===1?'#afc3d2':'#569f50'}" fill="none" stroke-width="7"/>`}
<path d="M18 -53C44 -4 37 41 -9 41Q-32 40 -46 13L-47 49 49 57 52 -25Z" fill="#674535" opacity=".105"/>
<g transform="translate(0 4) scale(.91)">${marks[i]}</g>
<ellipse cx="-15" cy="-35" rx="5.2" ry="11" transform="rotate(40 -15 -35)" fill="#fff" opacity=".65"/><circle cx="-26" cy="-19" r="3.2" fill="#fff" opacity=".7"/>
</g><path d="${oval}" stroke="${t[5]}" fill="none" stroke-width="2.6"/></g>`).join('');
$('#defs').innerHTML=grad('gold',['#ffed94','#ffca36'])+grad('dirt',['#eac18a','#d4a069'])+grad('wood',['#ffe2a9','#ebb479','#d39758'])+grad('glass',['#d9f6ff','#85c9ef'])+grad('fur',['#d89e64','#b97a48'])+grad('hat',['#ffed86','#ffbc36'])+`
<radialGradient id="halo"><stop stop-color="#fffde8"/><stop offset=".6" stop-color="#fff7af"/><stop offset=".76" stop-color="#ffce31" stop-opacity=".88"/><stop offset="1" stop-color="#ffe774" stop-opacity="0"/></radialGradient>
<path id="spark" d="M0 -10 Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10"/>
<clipPath id="oval"><path d="${oval}"/></clipPath>`+eggDefs+`
<g id="tuft" fill="#94bb6c"><path d="M-9 2Q-21 -12 -15 -10Q-10 -9 -6 2M-2 0Q-6 -18 0 -15Q4 -13 2 0M7 2Q12 -11 16 -9Q19 -7 10 3Z"/></g>
<g id="daisy"><ellipse cy="7" rx="15" ry="9" fill="#69864c" opacity=".23"/>${Array.from({length:7},(_,i)=>`<ellipse cy="-9" rx="5.5" ry="8" fill="currentColor" transform="rotate(${i*360/7})"/>`).join('')}<circle r="6.5" fill="#ffc551"/></g>
<g id="sprout" stroke="#7ba359" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0Q-2 -18 5 -44" fill="none"/><path d="M0 -3Q-25 -4 -25 -23Q-6 -22 0 -3M0 -14Q6 -32 21 -31Q19 -15 0 -14" fill="#95c76e"/><g stroke="none">${use('daisy',6,-46,1.05)}</g></g>
<g id="mound"><ellipse cy="43" rx="76" ry="19" fill="#809b51" opacity=".19"/>
<path d="M-77 40Q-80 32 -69 25Q-70 16 -57 13Q-51 2 -34 6Q-25 0 -12 4Q0 -2 14 4Q31 0 39 6Q57 3 62 16Q73 16 72 27Q82 32 76 42Q66 51 48 51L-46 51Q-70 52 -77 40Z" fill="#ca9663" stroke="#b48255" stroke-width="2"/>
<ellipse cy="30" rx="61" ry="22" fill="#8b5c3c"/><ellipse cy="32" rx="55" ry="17" fill="#71472f"/>
<path d="M-73 29Q-67 21 -60 25M60 22Q68 22 71 30M-62 15Q-57 9 -53 11" stroke="#f6ce9c" fill="none" stroke-width="4" stroke-linecap="round"/>
</g>
<g id="soil">
<path d="M-77 40Q-75 33 -65 33Q-56 29 -48 36Q-40 29 -29 37Q-21 31 -12 39Q0 33 11 39Q22 32 31 37Q40 29 49 36Q60 28 67 34Q76 33 77 40Q74 48 60 49Q54 56 39 54Q29 61 18 58Q2 64 -16 59Q-31 61 -42 55Q-60 56 -63 49Q-77 47 -77 40" fill="url(#dirt)"/>
<path d="M-76 39Q-73 33 -65 33Q-56 29 -48 36Q-40 29 -29 37Q-21 31 -12 39Q0 33 11 39Q22 32 31 37Q40 29 49 36Q60 28 67 34Q75 33 76 39" fill="none" stroke="#ba8654" stroke-width="2" stroke-linecap="round"/>
<g fill="#b88655" opacity=".69"><ellipse cx="-24" cy="48" rx="5" ry="3"/><ellipse cx="21" cy="53" rx="3" ry="2"/><ellipse cx="31" cy="47" rx="4" ry="3"/><ellipse cx="-58" cy="40" rx="3" ry="1.8"/><circle cx="55" cy="39" r="2"/></g>
<path d="M-57 51q-10 -15 4 -5q-3 -16 6 1q9 -10 6 6M43 55q-7 -13 3 -7q8 -16 6 -1q14 -10 5 5" fill="#cde7a5" stroke="#92b36e" stroke-width="1.7" stroke-linecap="round"/>
</g>
<g id="hammer" fill="url(#wood)" stroke="#986132" stroke-width="2.4">
<g transform="rotate(36)"><rect x="8" y="-7" width="89" height="14" rx="7"/><rect x="-18" y="-30" width="36" height="59" rx="8"/><ellipse cy="-23" rx="18" ry="7" fill="#ffdb9f"/><ellipse cy="23" rx="18" ry="7" fill="#ce9153"/><path d="M-11 -11V9M-6 -8V-1M27 -2H87" fill="none" stroke-linecap="round" stroke="#ffe5ab" stroke-width="3" opacity=".7"/><path d="M-9 -22q8 -6 16 0M-4 -22h5" stroke="#d39e67" fill="none" stroke-width="1.4"/></g></g>
<g id="mush" stroke="#9e623c" stroke-width="2.5"><path d="M-15 0Q-29 35 0 35Q29 35 15 0" fill="#fff5cc"/><path d="M-32 0C-26 -46 26 -46 32 0Q31 12 0 6Q-31 12 -32 0" fill="#f37b61"/><g fill="#fff2dc" stroke="none"><circle cx="-16" cy="-10" r="6"/><circle cx="2" cy="-21" r="7"/><circle cx="18" cy="-6" r="5"/></g><path d="M-10 15v2M10 15v2M-4 21Q0 26 4 21" stroke-linecap="round" fill="none"/></g>
<g id="wheel" stroke="#494344" stroke-width="2"><circle r="10" fill="#514c4b"/><circle r="6.4" fill="#cbcacc"/><circle r="2" fill="#858586" stroke="none"/></g>`;
const decoration=(x,y,k,c,id='daisy')=>`<g style="color:${c}">${use(id,x,y,k)}</g>`;
$('#meadow').innerHTML=`
<path d="M48 0q-22 -21 4 -10q-5 -30 10 -4q23 -19 12 14M810 0q-8 -23 8 -9q22 -35 14 -1q25 -12 8 10M0 488Q22 500 23 523Q44 493 41 536Q72 516 60 554H44Q0 553 0 510" stroke="#98ba76" stroke-width="3.3" fill="#c8e4ab"/>
${[[38,52],[216,128],[470,135],[705,121],[891,139],[49,321],[312,297],[609,340],[855,398],[260,529],[671,525],[478,405],[766,240],[358,32]].map(([x,y])=>use('tuft',x,y,.84)).join('')}
${decoration(35,226,.91,'#ffe478','sprout')+decoration(885,511,1.04,'#fff','sprout')+decoration(865,39,.94,'#ffdf6b','sprout')+decoration(34,514,1.02,'#ff9c89','sprout')+decoration(26,110,.84,'#ffd4db')+decoration(901,301,.91,'#ffcbc1')+decoration(23,383,.65,'#fff')+decoration(570,532,.72,'#fff')+decoration(349,57,.72,'#fff')+decoration(880,347,.6,'#fff')}`;
// Each vehicle is drawn left to right in its own 120 by 80 coordinate space.
const glass='fill="url(#glass)"',lamp='<path d="M105 50h6v6h-6z" fill="#ffed96" stroke-width="1.4"/>',
beacon='<g><path class="light" d="M-5 1V-4a5 5 0 0 1 10 0v5" fill="#fa5946"/><path d="M-7 1H7"/></g>',
cab=`<path d="M69 60V24Q69 21 73 21H90Q94 21 96 25L107 44Q112 45 112 50V60Z"/><path d="M76 44V27H89Q91 27 93 30L100 44Z" ${glass}/><path d="M79 49H84" stroke-width="2.5"/>${lamp}`;
const bodies=[
`<g fill="#ed6658"><path d="M8 60V33Q8 28 15 28H69V60Z"/>${cab}</g>
<rect x="40" y="33" width="22" height="24" rx="2" fill="#fff1dc"/><path d="M41 39H61M41 45H61M41 51H61" stroke="#b9aea1"/>
<circle cx="24" cy="44" r="10" fill="#ffe0ab"/><path d="M24 44H43M24 44a4 4 0 1 0 4 4" stroke="#af483a" stroke-width="3" fill="none"/>
<g transform="translate(13 17) rotate(-11)"><path d="M2 2V10M12 2V10M22 2V10M32 2V10M42 2V10M52 2V10M62 2V10" stroke-width="3"/><rect width="66" height="3" rx="1" fill="#faf5e6"/><rect y="10" width="66" height="3" rx="1" fill="#faf5e6"/></g>
<g transform="translate(85 20)">${beacon}</g><g class="spray" fill="#5fc8ff" stroke="#458dbb" stroke-width="1"><circle cx="86" cy="-2" r="3"/><circle cx="99" cy="-5" r="4"/><circle cx="110" cy="0" r="3"/><circle cx="121" cy="8" r="3"/></g>`,
`<path d="M6 60V22Q6 15 13 15H71Q80 15 85 23L99 40L109 43Q114 44 114 50V60Z" fill="white"/>
<g transform="translate(73 14)">${beacon}</g>
<path d="M70 40V22H78L93 40Z" ${glass}/><path d="M62 16V59" stroke="#bfccd1"/>
<path d="M7 49H112" stroke="#ef6556" stroke-width="5"/><path d="M35 22V42M25 32H45" stroke="#ec7265" stroke-width="7" stroke-linecap="butt"/>${lamp}`,
`<path d="M6 58V47Q6 41 12 39L22 36L35 20Q40 15 48 15H68Q74 15 80 22L92 37L105 40Q113 41 113 52V61H7Z" fill="#fff"/>
<path d="M31 36L43 22H55V36ZM61 36V22H70L83 36Z" ${glass}/>
<path d="M36 38V60H6V46Q6 40 13 39ZM87 37 106 40Q113 41 113 51V60H87Z" fill="#4279bc"/>
<path d="M57 38V59" stroke="#c8d4dd"/><path d="M71 40 74 46 81 47 76 52 77 59 71 55 65 59 66 52 61 47 68 46Z" fill="#ffcb4a" stroke="#dd9f3c" stroke-width="1.3"/>
<path d="M44 42H49"/><rect class="light" x="46" y="8" width="24" height="7" rx="3" fill="#ee5e5e"/><path class="light" d="M58 9H67V14H58Z" fill="#519add" stroke="none"/>${lamp}`,
`<rect x="8" y="54" width="68" height="19" rx="9.5" fill="#514844"/><rect x="12" y="58" width="60" height="11" rx="5.5" fill="#98908a"/>
<circle cx="19" cy="63.5" r="3" fill="#dbd7c4"/><circle cx="64" cy="63.5" r="3" fill="#dbd7c4"/>
<g class="arm"><path d="M56 39 82 7Q86 2 90 9L110 42 105 47 85 19 65 49Z" fill="#ffc63e"/>
<circle cx="86" cy="12" r="3" fill="#ffe99a"/><path d="M109 39Q123 59 106 64Q96 67 85 57Q93 58 104 40Z" fill="#77716c"/><circle cx="107" cy="41" r="3" fill="#ffd860"/></g>
<path d="M12 53V35H30V18Q30 13 36 13H52Q56 13 58 18L66 42V53Z" fill="#ffcb4e"/>
<path d="M36 20H52L58 39H48L43 34H36Z" ${glass}/><path d="M17 35V26H14M18 41H27M18 46H27M14 51H65" stroke-width="2.8"/>`,
`<g fill="#70bb62">${cab}<path d="M22 15H65Q68 15 68 20V59H22Z"/></g><g class="hatch"><path d="M27 12H19L4 37V51L16 58Z" fill="#50975e"/><path d="M5 37H21"/></g>
<g transform="translate(45 36) scale(.52)" stroke="none">${marks[4].replace('#398245','#fff')}</g>`
];
function car(i,cls=''){
return svg('120 80',`<ellipse cx="60" cy="71" rx="54" ry="4.4" fill="#694a32" opacity=".17"/><g stroke="#5a4939" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${bodies[i]}${i===3?'':`<rect x="4" y="57" width="111" height="6" rx="3" fill="#b6b8b8"/>${use('wheel',26,62)}${i===4?use('wheel',48,62):''}${use('wheel',91,62)}`}</g>`,`class="${cls}"`)}
$('#helper').innerHTML=svg('220 205',`
<g stroke="#764728" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">
<g transform="rotate(-36 40 161)"><rect x="13" y="111" width="50" height="102" rx="25" fill="#995e40"/><path d="M17 132 58 173M15 150 54 189M28 123 60 155M16 161 53 124M17 176 60 139M23 185 58 155" stroke-width="2" opacity=".69"/></g>
<g id="wave"><path d="M139 124Q162 121 178 103L199 120Q178 149 152 156" fill="#e2a66a"/>
<path d="M173 109Q174 98 170 94Q167 85 175 88L182 94L182 81Q185 74 190 82L192 89L197 79Q205 75 204 85L202 92L208 89Q218 90 211 99L205 105Q215 104 212 112Q209 118 191 123Z" fill="#ab6d42"/>
<path d="M147 119 167 109 184 139 155 155" fill="#ffe898"/></g>
<path d="M50 206Q46 159 69 122H140Q170 147 171 206" fill="#ffdc78"/>
<path d="M57 209 61 166H158L170 208" fill="#fbbb49"/>
<path d="M70 129 80 168Q90 174 93 163L84 130M135 130 142 165Q151 174 155 163L147 131" fill="#ffbd40"/>
<circle cx="85" cy="162" r="2.5" fill="#825233"/><circle cx="149" cy="162" r="2.5" fill="#825233"/>
<path d="M95 178H139V189Q137 204 117 204Q95 203 95 189Z" fill="#fac759" stroke="#c38433" stroke-width="2.3"/>
<path d="M67 129Q36 136 29 169L55 182 76 156" fill="#ffe898"/><path d="M31 166Q11 188 24 191Q26 200 34 194Q40 204 46 193Q55 194 55 181L52 175Z" fill="#ac6e42"/>
<g transform="rotate(-7 110 92)">
<path d="M53 53C33 24 74 18 75 43M149 47C150 18 184 36 167 58" fill="#bc814e"/>
<path d="M51 67Q56 33 111 31Q162 31 167 72Q169 87 176 93L170 95L175 104L168 105Q165 131 116 139Q64 143 48 113L43 116L45 105L40 103Q50 91 51 67Z" fill="url(#fur)"/>
<path d="M67 100Q71 85 109 86Q149 83 154 104Q155 133 114 136Q68 134 67 100" fill="#f6cc8d" stroke="none"/>
<path d="M95 104Q100 135 119 127Q131 124 134 104Z" fill="#6c3728"/>
<path d="M105 123Q116 114 125 122Q117 132 105 123" fill="#f08376" stroke="none"/>
<path d="M106 106V115Q113 121 122 115L123 105" fill="#fffdf2" stroke-width="2.1"/>
<path d="M87 97Q88 115 114 103Q140 114 141 96" fill="#f8d396"/>
<ellipse cx="113" cy="93" rx="12" ry="7.5" fill="#693c26"/><ellipse cx="112" cy="90" rx="6" ry="2" fill="#bd8760" stroke="none"/>
<g stroke="none"><ellipse cx="81" cy="81" rx="6.8" ry="9" fill="#523324"/><ellipse cx="142" cy="81" rx="6.8" ry="9" fill="#523324"/><circle cx="83" cy="78" r="2.2" fill="white"/><circle cx="144" cy="78" r="2.2" fill="white"/><ellipse cx="67" cy="98" rx="11" ry="6.5" fill="#f3a17f"/><ellipse cx="155" cy="98" rx="10" ry="6.4" fill="#f3a17f"/></g>
<path d="M55 49C61 -11 148 -11 160 46L126 52Z" fill="url(#hat)"/>
<path d="M82 43Q84 11 96 7Q112 1 121 9Q131 21 133 43" fill="#ffe369" stroke="#b87926"/>
<path d="M69 32Q71 24 79 20M101 12H110" fill="none" stroke="#fff5ab" stroke-width="5"/>
<path d="M55 43Q99 37 159 41Q176 42 174 51Q172 55 151 55Q128 54 103 61Q85 66 67 55L54 54Q47 47 55 43Z" fill="url(#hat)"/>
<path d="M68 54Q97 43 164 47" stroke="#c78720" stroke-width="2" fill="none"/>
</g></g>`,'preserveAspectRatio="xMidYMax meet"');
$('#garage').innerHTML=svg('280 260',`
<g stroke-linejoin="round" stroke-linecap="round">
<path d="M-2 258Q-1 214 16 215Q10 185 38 192Q44 155 74 177L195 204Q201 171 221 175Q229 137 246 160Q263 133 278 149L286 261" fill="#c6df9b"/>
<g stroke="#bf935f" stroke-width="2.3" fill="#ffe2ac"><rect x="10" y="217" width="267" height="12" rx="3"/>${[17,46,218,248].map(x=>`<path d="M${x} 249v-44l9 -8 9 8v44Z"/>`).join('')}</g>
<path d="M140 96V18" stroke="#937352" stroke-width="5"/><circle cx="140" cy="15" r="5" fill="#ffc35f" stroke="#bb8549" stroke-width="2"/>
<path d="M143 22Q163 16 174 26T205 27L193 39 200 52Q184 58 166 49Q155 44 143 49Z" fill="#ff9074" stroke="#c87556" stroke-width="2.7"/>
<path d="M157 20 155 46" stroke="#ffce99" stroke-width="5"/>
<g stroke="#ad7446" stroke-width="3.4">
<path d="M57 131V242H222V131L140 77Z" fill="#ffdfa1"/>
<path d="M82 242V165Q82 146 101 146H178Q198 146 198 165V242" fill="#976546"/>
<path d="M93 242V169Q93 160 104 160H179Q186 160 186 171V242" fill="#78503b" stroke="none"/>
<path d="M45 129 130 70Q140 62 150 70L235 129Q241 136 232 144Q227 149 219 144L140 91 59 145Q51 150 44 141Q40 133 45 129Z" fill="#eb8061"/>
<path d="M51 133 135 76Q140 72 145 76L228 133" fill="none" stroke="#ffad88" stroke-width="4"/>
<path d="M58 230H81V243H58ZM199 230H222V243H199Z" fill="#e7af7e"/></g>
<circle cx="140" cy="121" r="17" fill="#fff4d2" stroke="#d49853" stroke-width="3"/><path d="M140 109 144 117 153 118 146 125 148 133 140 128 132 133 134 125 127 118 136 117Z" fill="#f5b238"/>
<path d="M0 260Q-1 238 12 237Q25 211 43 234Q58 213 72 236Q86 234 86 260M197 260Q198 231 220 236Q234 211 249 232Q273 212 285 239V260" fill="#a6ce7e"/>
${decoration(30,239,.56,'#fff')+decoration(247,239,.6,'#fff1b2')+decoration(266,247,.44,'#fff')}
<path d="M63 260 91 237H189L215 260" fill="#e8d2b6"/>
</g>`)+ '<button id="carDemo"></button>';
const modes=[{name:'簡單',x:3,y:3,n:5,colors:2,change:0},{name:'普通',x:4,y:3,n:6,colors:4,change:2},{name:'困難',x:4,y:4,n:8,colors:5,change:1}];
const rand=n=>Math.floor(Math.random()*n),choose=a=>a[rand(a.length)],shuffle=a=>{for(let j=a.length-1;j>0;j--){let u=rand(j+1);[a[j],a[u]]=[a[u],a[j]]}return a};
let mode,board,palette,target,found,errors,busy,done,first=true,muted=false,ctx,master,hintTimer,bubbleTimer;
const timers=new Set();
function later(f,t){const id=setTimeout(()=>{timers.delete(id);f()},t);timers.add(id);return id}
function unlock(){
  try{
    if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=muted?0:.48;master.connect(ctx.destination)}
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  }catch(e){}
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
function tone(f,delay=0,len=.18,vol=.18,end=f,type='sine'){
  if(!ctx||muted||!master)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.01);
}
function bell(f,delay){tone(f,delay,.43,.215);tone(3*f,delay,.095,.034)}
function chirp(i,d=0){
  if(i===0){tone(310,d,.36,.19,350,'triangle');tone(395,d,.35,.14,415,'triangle');tone(470,d+.19,.24,.12,501)}
  if(i===1){tone(620,d,.26,.15,760);tone(490,d+.22,.32,.14,450)}
  if(i===2){tone(475,d,.26,.14,880);tone(850,d+.22,.33,.15,425)}
  if(i===3){tone(138,d,.34,.17,300,'triangle');tone(375,d+.23,.19,.13,145);tone(233,d+.38,.13,.18,160)}
  if(i===4){tone(206,d,.22,.15,116);tone(650,d+.14,.13,.12);tone(650,d+.35,.13,.12)}
}
function soundIcon(){
  $('#sound .disc').innerHTML=svg('48 48',`<path d="M5 17H13L25 7V41L13 31H5Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="3"/><path d="${muted?'M32 18 44 30 M44 18 32 30':'M32 16Q39 24 32 32M38 10Q50 24 38 38'}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4"/>`);
  $('#sound').setAttribute('aria-label',muted?'開啟音效':'關閉音效');$('#sound span:last-child').textContent=muted?'靜音':'音效';
}
$('#sound').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:.48;soundIcon();if(!muted)bell(784,0)};
soundIcon();
function pat(i,j){
  if(mode!==2||i>=5)return '';
  return `<g clip-path="url(#oval)" opacity=".32" fill="${i===1?'#92b1c0':'white'}">${j%2?[-45,-28,-11,6,23,40].map(y=>`<path d="M-50 ${y+17}l100 -38" stroke="${i===1?'#9eb8d0':'#fff'}" stroke-width="3.8" opacity=".7"/>`).join(''):Array.from({length:24},(_,n)=>`<circle cx="${-39+(n%4)*23+(n%8>3?9:0)}" cy="${-44+Math.floor(n/4)*16}" r="3.4"/>`).join('')}</g>`
}
function nest(j,born=false){
  const i=board[j],b=grid.children[j];
  b.className='cell'+(born?' born':'');b.dataset.egg=i;
  b.setAttribute('aria-label',i<0?'空土堆':teams[i][0]+'彩蛋');
  let obj=use('mound');
  if(i<0)obj+='<g class="friend">'+use('mush',0,9)+'</g>';
  else{
    const t=teams[i];
    obj+=`<g class="glow"><ellipse cy="-5" rx="77" ry="80" fill="url(#halo)"/><g fill="#fffde3" stroke="#eca534" stroke-width="1.3">${use('spark',-55,-29,1.25)+use('spark',48,-46,.97)+use('spark',58,6,.85)}</g></g>
    <g class="egg">${use('e'+i)}${pat(i,j)}${i===5?`<g class="twinkle" fill="#fff" stroke="#e3b153" stroke-width="1">${use('spark',-41,-29)+use('spark',37,-37,.78)+use('spark',46,12,.69)}</g>`:''}</g>
    <path class="crack" d="M-42 12 -27 2 -15 7 0 -4 12 4 25 -4 42 5M0 -4 5 -14 -2 -20 1 -32" fill="none" stroke="#895936" stroke-width="3.1" stroke-linejoin="round"/>
    <g class="shell"><path class="topShell" d="M-42 0Q-35 -55 0 -55Q28 -55 41 -6L29 -10 20 -1 6 -9 -3 2 -16 -6 -29 5Z" fill="url(#egg${i})" stroke="${t[5]}" stroke-width="2.6"/></g>
    <g class="reward">${i===5?use('spark',0,-5,3).replace('<use','<use fill="#fff8d7"'):`<g transform="translate(-56 -41) scale(.94)"><svg width="120" height="80" style="width:120px;height:80px">${car(i)}</svg></g>`}</g>
    <g class="shell"><path d="M-42 17Q-37 49 0 50Q38 48 42 17L31 25 18 17 5 27 -6 20 -18 28 -32 17Z" fill="url(#egg${i})" stroke="${t[5]}" stroke-width="2.5"/></g>
    <g class="peek"><ellipse cy="-6" rx="46" ry="33" fill="#fffbe7" stroke="#ffdb88" stroke-width="3"/><g transform="translate(-41 -33) scale(.68)"><svg width="120" height="80" style="width:120px;height:80px">${car(i===5?3:i)}</svg></g></g>`;
  }
  obj+=use('soil')+'<g transform="translate(27 -47)"><g class="mallet">'+use('hammer')+'</g></g>';
  b.innerHTML=svg('168 127',`<g transform="translate(84 63)">${obj}</g>`);
}
function prompt(msg='',duration=0){
  clearTimeout(bubbleTimer);
  $('#bubble').innerHTML=msg||`敲敲${teams[target][0]}彩蛋，<br>派出${teams[target][1]}！`;
  if(duration)bubbleTimer=later(()=>prompt(),duration);
}
function mission(){
  const t=teams[target];
  $('#target').innerHTML=svg('105 108',use('e'+target,42,57,.95)+`<g opacity=".94" transform="translate(14 44) scale(.74)"><svg width="120" height="80" style="width:120px;height:80px">${car(target)}</svg></g>`)+`找${t[0]}${t[1]}`;
  $('#carDemo').innerHTML=car(target);$('#carDemo').setAttribute('aria-label',t[1]+'，提示彩蛋');
  prompt();
}
function progress(){
  const n=modes[mode].n;
  $('#stars').innerHTML=Array.from({length:n},(_,j)=>star(j<found.length,j===found.length-1?'new':'')).join('');
  $('#count').textContent=`出勤車隊 [${found.length} / ${n}]`;
}
function playCar(el,i){el.classList.remove('playing');void el.offsetWidth;el.classList.add('playing');chirp(i)}
function park(i){
  const spot=fleet.children[found.length];
  found.push(i);spot.className='slot filled';spot.disabled=false;
  spot.innerHTML=car(i)+'<span>'+teams[i][1]+'</span>';spot.style.backgroundColor=teams[i][6];spot.dataset.vehicle=i;
  spot.onclick=()=>{playCar(spot,i);prompt(teams[i][0]+'彩蛋，<br>'+teams[i][1]+'出動！',1150)};
  progress();
}
function clearHint(){
  clearTimeout(hintTimer);
  all('.lit').forEach(el=>el.classList.remove('lit'))
}
function hint(){
  if(done){$('#again').animate([{scale:1},{scale:1.12},{scale:1}],{duration:580});return}
  if(busy)return;
  clearHint();void grid.offsetWidth;
  board.forEach((v,j)=>{if(v===target)grid.children[j].classList.add('lit')});
  bell(880,0);bell(1174.66,.12);hintTimer=later(clearHint,1500);prompt();
}
$('#hint').onclick=$('#target').onclick=hint;
$('#carDemo').onclick=()=>{playCar($('#carDemo'),target);hint()};
function begin(m){
  cancelReset();timers.forEach(clearTimeout);timers.clear();$('#fx').replaceChildren();$('#parade').replaceChildren();$('#finish').hidden=true;
  mode=m;busy=done=false;found=[];errors=0;
  const q=modes[m],total=q.x*q.y;
  const plaque=$('#diffPlaque');plaque.textContent=modes[m].name;plaque.setAttribute('aria-label','目前難度'+modes[m].name+'，點一下選擇難度');window.KPBDiffPicker?.refresh();
  game.style.setProperty('--cols',q.x);game.style.setProperty('--rows',q.y);game.style.setProperty('--goal',q.n);
  target=first?3:rand(5);
  palette=[target,...shuffle([0,1,2,3,4].filter(i=>i!==target)).slice(0,q.colors-1)];
  const rainbow=first||Math.random()<.52;
  first=false;
  board=shuffle(Array.from({length:total},(_,j)=>j===total-1&&rainbow?5:palette[j%palette.length]));
  grid.innerHTML='<button class="cell"></button>'.repeat(total);
  board.forEach((_,j)=>{nest(j);grid.children[j].onclick=()=>hit(j)});
  fleet.innerHTML='<button class="slot" disabled aria-label="空車位"></button>'.repeat(q.n);
  mission();progress();
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('egg-crack-fleet');
$('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);tone(420,0,.22,.22,620);begin(i)}});
function shower(el,count){
  const r=el.getBoundingClientRect(),a=game.getBoundingClientRect();
  for(let j=0;j<count;j++){
    const p=document.createElement('i'),big=count>35;
    const size=a.height*(.011+.017*Math.random());
    Object.assign(p.style,{width:size+'px',height:size+'px',color:choose(['#f6806d','#edaf32','#6cbb89','#699de6','#ce93d3','#f8d04d']),left:(big?Math.random()*a.width:r.left+r.width/2-a.left)+'px',top:(big?-size:r.top+r.height*.36-a.top)+'px'});
    p.innerHTML=j%4===0?star():svg('16 16',j%3===0?'<circle cx="8" cy="8" r="5" fill="currentColor"/>':'<rect x="4" y="1" width="8" height="14" rx="2" fill="currentColor"/>');
    $('#fx').append(p);
    let x=(Math.random()-.5)*a.width*(big ? .3 : .36),y=big?a.height*.28:-a.height*(.08+Math.random()*.17);
    const anim=p.animate([{transform:'scale(.4)'},{transform:`translate(${x*.68}px,${y}px) rotate(165deg)`,opacity:1,offset:.36},{transform:`translate(${x}px,${big?a.height*1.08:a.height*.32}px) rotate(${460+rand(300)}deg)`,opacity:.06}],{duration:big?1720+rand(995):860+rand(480),delay:rand(big?720:175),fill:'backwards',easing:'ease-out'});
    anim.onfinish=()=>p.remove()
  }
}
function parade(){
  const lane=$('#parade');lane.innerHTML=[0,1,2,3,4].map(i=>car(i)).join('');
  [...lane.children].forEach((e,j)=>{e.style.animationDelay=(j*.39)+'s';e.onanimationend=()=>e.remove()});
}
function fly(el,i){
  const from=el.getBoundingClientRect(),a=game.getBoundingClientRect(),to=fleet.children[found.length].getBoundingClientRect();
  const p=document.createElement('div'),w=from.height*.92,x=from.x+from.width*.5,y=from.y+from.height*.47;
  Object.assign(p.style,{width:w+'px',height:w*.67+'px',left:x-w*.5-a.x+'px',top:y-w*.335-a.y+'px'});
  p.innerHTML=car(i);$('#fx').append(p);
  let dx=to.x+to.width*.5-x,dy=to.y+to.height*.4-y;
  p.animate([{transform:'scale(.92)'},{transform:`translate(${dx*.33}px,-${w*.43}px) scale(1.12) rotate(-8deg)`,offset:.32},{transform:`translate(${dx}px,${dy}px) scale(${to.width*.88/w})`}],{duration:485,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>p.remove()
}
function finish(){
  done=true;$('#finish').hidden=false;$('#medal').innerHTML=star().repeat(3);
  prompt('全員到齊，<br>做得真棒！');shower(grid,86);
  [523.25,659.25,784,1046.5].forEach((f,j)=>bell(f,j*.145));
  $('#again').focus({preventScroll:true});
}
$('#again').onclick=()=>begin(mode);
// Leave the tapped mound open. Refill old gaps only when the next wave needs them.
function clearNest(j){
  board[j]=-1;nest(j);
  function add(color){
    let holes=board.map((v,k)=>k!==j&&v===-1?k:-1).filter(k=>k>=0);
    if(!holes.length)holes=board.map((v,k)=>v>=0&&v<5&&board.filter(n=>n===v).length>2?k:-1).filter(k=>k>=0);
    let k=holes.length?choose(holes):j;
    board[k]=color;nest(k,true);
  }
  for(const c of palette)if(!board.includes(c))add(c);
  if(board.filter(x=>x===target).length<2)add(target);
  if(board.filter(x=>x<0).length>2)add(choose(palette));
}
function hit(j){
  const i=board[j],el=grid.children[j];
  if(busy||done)return;
  if(el.classList.contains('bad')){
    clearTimeout(el.peekTimer);
    el.classList.remove('bad','busy');void el.offsetWidth;
  }
  if(i===-1){
    el.classList.remove('visiting');void el.offsetWidth;el.classList.add('visiting');tone(365,0,.25,.21,870);return
  }
  if(i!==target&&i!==5){
    el.classList.add('bad','busy');errors++;
    later(()=>tone(260,0,.23,.28,118),158);
    prompt('這是'+teams[i][1]+'，<br>找找'+teams[target][0]+'喔！',1250);
    el.peekTimer=later(()=>el.classList.remove('busy','bad'),1080);
    if(errors>=2){errors=0;hint()}
    return;
  }
  busy=true;clearHint();el.classList.add('busy','good');
  later(()=>{
    tone(680,0,.108,.37,120,'triangle');tone(215,.012,.135,.24,90);
    if(i===5){
      tone(490,.03,.62,.101,1690);[523,659,784,988,1175,1318,1568].forEach((f,j)=>bell(f,.056*j+.02));
      shower(el,35);parade();prompt('彩虹驚喜，<br>車隊來囉！',2650)
    }else{
      errors=0;[523.25,659.25,784].forEach((f,j)=>bell(f,.05+j*.104));chirp(i,.32);shower(el,11)
    }
  },175);
  if(i===5){later(()=>{clearNest(j);busy=false},906);return}
  later(()=>{
    el.querySelector('.reward').style.display='none';fly(el,i);
  },677);
  later(()=>{
    const q=modes[mode];park(i);
    if(found.length<q.n&&q.change&&found.length%q.change===0){
      target=choose(palette.filter(c=>c!==target));
      $('#target').animate([{transform:'scale(.92)'},{transform:'scale(1.07)'},{transform:'scale(1)'}],{duration:510})
    }
    for(const b of grid.children)b.classList.remove('bad','busy');
    clearNest(j);mission();busy=false;
    if(found.length===q.n)finish()
  },1160);
}
const circumference=2*Math.PI*49;
ring.style.strokeDasharray=String(circumference);
let hold=null,frame=0,timeoutId=0;
function cancelReset(){
  clearTimeout(timeoutId);cancelAnimationFrame(frame);
  hold=null;ring.style.strokeDashoffset=String(circumference);ring.style.visibility='hidden';
}
function resetNow(){tone(530,0,.26,.16,270);begin(mode)}
function startHold(id){
  if(hold)return;
  hold={id,t:performance.now()};
  function step(){
    if(!hold)return;
    const p=(performance.now()-hold.t)/800;
    if(p>=1){resetNow();return}
    ring.style.strokeDashoffset=String(circumference*(1-p));ring.style.visibility='visible';
    frame=requestAnimationFrame(step);
  }
  frame=requestAnimationFrame(step);timeoutId=setTimeout(()=>{if(hold&&performance.now()-hold.t>=800)resetNow()},800);
}
reset.onpointerdown=e=>{if(e.button!==0||hold)return;reset.setPointerCapture(e.pointerId);startHold(e.pointerId)};
reset.onpointermove=e=>{
  if(hold&&hold.id===e.pointerId){const r=reset.getBoundingClientRect();if(e.clientX<r.left-5||e.clientX>r.right+5||e.clientY<r.top-5||e.clientY>r.bottom+6)cancelReset()}
};
reset.onpointerup=reset.onpointercancel=reset.onlostpointercapture=e=>{if(hold&&hold.id===e.pointerId)cancelReset()};
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('key')}};
reset.onkeyup=e=>{if(hold?.id==='key')cancelReset()};
reset.onblur=cancelReset;window.addEventListener('blur',cancelReset);
document.addEventListener('visibilitychange',cancelReset);
window.SELF_CHECK=()=>{
  const q=modes[mode],cells=[...grid.children],eggs=cells.map(b=>Number(b.dataset.egg)),list=all('.slot.filled'),regular=teams.slice(0,5);
  return {
    gridDimensions:cells.length===q.x*q.y&&getComputedStyle(grid).gridTemplateColumns.split(' ').length===q.x&&getComputedStyle(grid).gridTemplateRows.split(' ').length===q.y,
    bijectionValid:[0,1,2].every(k=>new Set(regular.map(t=>t[k])).size===5)&&bodies.length===5,
    targetPresent:eggs.includes(target),
    distractorPresent:eggs.some(v=>v>=0&&v<5&&v!==target),
    resetRingIdle:!hold&&Math.abs(parseFloat(ring.style.strokeDashoffset)-circumference)<.001,
    fleetSync:list.length===found.length&&list.every((el,k)=>Number(el.dataset.vehicle)===found[k])
  }
};
begin((()=>{const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:1})());
})();
