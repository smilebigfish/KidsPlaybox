'use strict';
/* 調整遊戲難度只需改這裡。target 是本輪人數，min/max 是每層任務窗數。
   paths 為每種任務流程的相對權重，依序是直接救援、火、鎖、鎖再滅火。 */
const LEVELS = {
 easy:   {label:'簡單',target:3,min:1,max:1,paths:[5,3,2,0],autoRescue:true,note:'每層一扇窗，滅火或剪鎖後自動救援'},
 normal: {label:'普通',target:4,min:2,max:3,paths:[4,3,3,0],autoRescue:false,note:'同一層有幾位朋友等著你'},
 hard:   {label:'困難',target:5,min:2,max:3,paths:[2,2,2,5],autoRescue:false,note:'有些窗戶要先剪鎖，再滅火'}
};
const $=id=>document.getElementById(id), el=(tag,cls,parent,content='')=>{const n=document.createElement(tag);n.className=cls;n.innerHTML=content;parent.append(n);return n};
const svg=(view,inner,extra='')=>`<svg viewBox="0 0 ${view}" aria-hidden="true" ${extra} xmlns="http://www.w3.org/2000/svg">${inner}</svg>`,
 use=(id,x=0,y=0,scale=1,extra='')=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${scale})" ${extra}/>`,
 def=(id,body)=>`<g id="${id}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`,
 grad=(name,colors,dx=0,dy=1)=>`<linearGradient id="${name}" x2="${dx}" y2="${dy}">${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`,
 group=(content,attrs='')=>`<g stroke-linejoin="round" stroke-linecap="round" ${attrs}>${content}</g>`,
 rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},
 each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const ink='#81533a',outline=`stroke="${ink}" stroke-width="3"`;
const colors={gold:'fff1a2 ffd46a f4ad3a',lemon:'fff6c2 ffdf75 feb94b',hat:'ffe894 ffcb46 f29b2e',peach:'fff0d7 ffd5ad',fur:'ffe3ad e5a05d',choc:'b77945 945332',cloth:'fff6df f6d5b1',trim:'ffefdb f5d7b7 edc096',glass:'92b9cf c2e2ed dff3f6',deep:'6889a9 84aac5 b6d4df',inside:'cc9c79 f2ca9b ffe8b8',metal:'f5f6f1 adc8d1 829caf',wood:'f6c988 e4a465 cf8755',red:'ffaf83 ff8762 e76849',water:'b3e7fb 8ccae8 6db2d8',sun:'ffe694 fcd77f f8ba4e',orange:'ffc2a0 f4a287 ed855d',starGold:'fff598 ffd653 ffae32',flames:'ff9a37 ff7339 f9542d',torch:'ffdc60 ffaa2e ffc842',silk:'ffd6ab f7a981',blue:'b6e2f0 7eb4cf',leaf:'bed978 80ad69',sprout:'b9dd9f 5eaa81'};
let defs=Object.entries(colors).map(([name,c])=>grad(name,c)).join('')+grad('banner','ffdfac fff5d9 fffae8 fff4d8 ffdca7',1,0)+`<radialGradient id="lit" cy=".82" r=".85"><stop stop-color="#ffbf55"/><stop offset=".65" stop-color="#d97441"/><stop offset="1" stop-color="#73546a"/></radialGradient><radialGradient id="ball" fx=".24" fy=".13"><stop stop-color="#fff"/><stop offset=".56" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".65"/></radialGradient>`;

// 共用向量插圖
defs+=def('star',`<path d="M24 3Q26 3 27 6L32 16L43 17Q48 18 44 23L36 31L38 42Q38 46 34 44L24 39L14 44Q10 46 10 42L12 31L4 23Q0 18 5 17L16 16L21 6Q22 3 24 3Z" stroke-width="3.3"/>`)
+def('sparkle',`<path d="M0-13Q2-2 10 0Q2 2 0 13Q-2 2-10 0Q-2-2 0-13Z" fill="#fff9b9" stroke="#eca337" stroke-width="1.8"/>`)
+def('heart',`<path d="M0 9Q-14-2-9-7Q-5-12 0-6Q6-12 10-6Q13 0 0 9Z" fill="#ff927d" stroke="#aa584a" stroke-width="2.2"/><path d="M-7-4L-5-6" stroke="white" stroke-width="2.6"/>`)
+def('badge',`<path d="M0-12Q6-7 11-7Q11 7 0 12Q-11 6-11-7Q-5-7 0-12" fill="#ffedd0" stroke="#965b28" stroke-width="2.2"/><path d="M-5-1H5M0-6V4" stroke="#f08050" stroke-width="3.2"/>`)
+def('helmet',group(`<path fill="#e59836" d="M-46 3Q-53-1-46-8Q-45-38-23-48Q-13-56-1-55Q12-56 22-49Q46-40 46-10Q60 3 42 8Z"/>
<path d="M-45-7Q-42-42-18-46L-10-48L12-48Q41-46 45-9Q8-22-45-7Z" fill="url(#hat)"/>
<path d="M-19-48Q-13-55 0-54Q13-55 18-48Q10-39 12-14L-12-14Q-11-39-19-48Z" fill="url(#lemon)"/>
<path d="M-37-22Q-34-34-25-38M-10-48L-4-50M19-41Q32-39 36-27" stroke="#fff3ae" stroke-width="4.3" fill="none"/>
${use('badge',0,-31,.95)}
<path d="M-50 3C-49-17 30-23 49-5Q58 5 40 7Q21-5-3-3Q-28-3-42 9Q-53 11-50 3Z" fill="url(#gold)"/>
<path d="M-44-1Q-19-16 35-7" fill="none" stroke="#fff6b8" stroke-width="3.4"/>`,outline))
+def('eye',`<ellipse rx="3.25" ry="4.8" fill="#5c372b"/><circle cx="-.6" cy="-2" r="1" fill="#fff7d6"/>`)
+def('happy',`<path d="M-8 0Q-1 1 8 0Q7 11 0 11Q-7 11-8 0Z" fill="#b65444" stroke="#854335" stroke-width="2"/><path d="M-5 6Q0 3 5 6Q0 13-5 6" fill="#ffad98"/>`)
+def('jacket',group(`<path d="M-16 1Q-30 4-32 18L-34 55Q-3 65 35 55L31 15Q26 4 15 1Z" fill="url(#hat)"/><path d="M-31 38Q0 44 32 38M-30 47Q0 53 33 47" fill="none" stroke="#bd702b" stroke-width="3"/>
<path d="M-29 42Q0 48 31 42" stroke="#fff6ba" stroke-width="5.5" fill="none"/>
<path d="M1 9V57M-19 5L-8 18L0 9L10 18L21 5" fill="#ffdc7b" stroke-width="2.4"/>
<path d="M-23 23H-6V31L-14 34L-23 31Z" fill="#ffda75" stroke-width="1.8"/>${use('badge',16,26,.57)}`,outline))
+def('hero',`<g ${outline}>
<path d="M-27 59L-22 103H-4L0 76L6 103H25L28 55Z" fill="#eaa33c"/><path d="M-23 83H-4M4 83H23" stroke="#fff4ac" stroke-width="6"/><path d="M-23 95Q-36 97-32 106H-3V95ZM4 95L5 106H33Q35 98 24 95Z" fill="#705045"/>
<g class="wave" style="transform-origin:23px 25px"><path fill="url(#gold)" d="M20 17Q39 13 48-2L62 11Q53 32 27 38Z"/><path d="M42 7L53 18" stroke="#fff8bd" stroke-width="5"/><path fill="url(#peach)" d="M50 1Q43-9 48-11Q51-13 54-8Q60-21 67-14Q74-8 62 4L59 8Z"/></g>
${use('jacket',0,10)}
<path d="M-23 18Q-40 18-46 43Q-48 54-33 53L-20 46" fill="url(#gold)"/><path d="M-40 40L-32 47" fill="none" stroke="#fff3a7" stroke-width="5"/>
<path d="M-35-23Q-42-52-9-56Q13-66 33-45Q43-34 35-15L35-8L-33-7Z" fill="#825136"/>
<path fill="url(#peach)" d="M-35-19Q-45-24-42-12Q-41-6-34-5C-28 20 24 27 34-6Q44-8 42-17Q40-23 35-19L32-32Q13-29-2-43Q0-34 9-31Q-13-31-17-41L-34-27Z"/>
<path d="M-19-23Q-16-27-12-24M13-24Q18-26 20-22" stroke-width="2.2" fill="none"/>
</g>
<g class="blink">${use('eye',-15,-14)}${use('eye',16,-14)}</g><g fill="#f69d82" opacity=".8"><ellipse cx="-24" cy="-7" rx="6" ry="4"/><ellipse cx="25" cy="-7" rx="6" ry="4"/></g>
${use('happy',1,-6,.94)}
<g transform="rotate(-8 0 -45)">${use('helmet',-4,-37,1.04)}</g>`)
+def('bucket',`<g ${outline}><path d="M-53 116H-70A16 16 0 1 0-70 148H-46Z" fill="url(#gold)"/><circle cx="-70" cy="132" r="6.5" fill="url(#metal)"/></g>${use('hero',0,57)}
<g ${outline} fill="url(#gold)">
<path d="M-59 111L-52 166H-43L-49 111M-33 111L-28 166H-19L-24 111M-5 111V166H5V111M33 111L28 166H19L24 111M59 111L52 166H43L49 111"/>
<path d="M-53 161H53V170Q52 184 40 184H-40Q-52 184-53 170Z"/>
<path d="M-48 166H48" stroke="#fff3a9" stroke-width="4.5"/>
<rect x="-64" y="102" width="128" height="12" rx="6"/>
<path d="M-58 106H57" stroke="#fff6bc" stroke-width="3.2"/>
<path d="M-31 104Q-26 95-15 100Q-5 105-15 110Q-26 112-31 104Z" fill="url(#peach)" stroke-width="2.5"/>
</g>`)
+def('puppyFace',`<g ${outline}>
<path fill="#fff4da" d="M-40-5Q-40-41-1-41Q38-41 40-6Q50 26 2 32Q-46 29-40-5Z"/>
<path fill="url(#fur)" stroke="none" d="M8-32Q0-14 10 2Q18 13 38 6L36-24Z"/>
<path d="M-32-28Q-45-28-50-1Q-55 18-39 18Q-25 18-24-19ZM31-28Q47-28 50-1Q54 17 41 18Q28 18 25-16Z" fill="url(#choc)"/>
<path d="M-45 7Q-48 1-42-10M43 9Q48 5 44-7" fill="none" stroke="#d5965e" stroke-width="3.6"/></g>
<g class="blink">${use('eye',-15,-2)}${use('eye',16,-2)}</g>
<path d="M-7 13Q0 31 7 13Z" fill="#fa8e7f" stroke="#824735" stroke-width="2"/>
<path d="M-9 10Q-5 16 0 10Q5 16 9 10M0 10V5" stroke="#6b412d" stroke-width="2.3" fill="none"/>
<path d="M-6 4C-6-1 6-1 6 4Q1 12-6 4" fill="#5a3929"/>
<g fill="#f9ab88"><ellipse cx="-24" cy="8" rx="5" ry="3.5"/><ellipse cx="24" cy="8" rx="5" ry="3.5"/></g>`)
+def('pup',`<circle cx="80" cy="90" r="75" fill="#ffdf9e" stroke="#fffefa" stroke-width="7"/>
<clipPath id="pupMask"><circle cx="80" cy="90" r="71"/></clipPath>
<g clip-path="url(#pupMask)">
<path d="M54 119Q34 119 29 156H46L60 134" fill="url(#gold)" ${outline}/>
<g class="wave" style="transform-origin:105px 132px"><path d="M99 114Q117 122 128 99L144 112Q132 139 109 141Z" fill="url(#gold)" ${outline}/><path d="M124 109L135 118" stroke="#fff8bc" stroke-width="6"/><path d="M128 103Q121 97 125 91Q128 88 131 92Q135 80 144 90Q152 96 141 111Z" fill="#fff7df" ${outline}/></g>
${use('jacket',78,106,1.26)}</g>${use('puppyFace',78,83,1.19)}${use('helmet',78,57,1.18)}`);
// 動物的耳朵、斑紋、表情和動作
const species=['rabbit','bear','cat','dog','duck','panda','fox','pig'],names=['小兔','小熊','小貓','小狗','小鴨','熊貓','狐狸','小豬'];
function animal(type,cheer=false,sleep=false){
const fur={cat:'#ffdfa2',bear:'#cc8b54',duck:'#ffe074',pig:'#ffb9ab',dog:'#fff5d8',rabbit:'#fffaf0',fox:'#f7a05e',panda:'#fffaf1'}[type];
const ears={
rabbit:`<path d="M-20-19C-49-72-17-88-9-28L8-28C20-91 47-68 21-18Z"/><path d="M-19-28Q-30-53-24-57Q-20-58-14-30M14-29Q19-55 26-56Q30-53 19-27" fill="#ffb8ac" stroke="none"/>`,
cat:`<path d="M-29-7L-32-33Q-33-44-23-37L-7-27H9L25-37Q32-42 31-31L29-8Z"/><path d="M-26-19L-27-31L-17-24M26-19L26-31L17-24" fill="#fd9f83" stroke="none"/>`,
fox:`<path d="M-31 1Q-40-39-32-43Q-25-46-6-20L8-20Q31-52 35-40L31 0"/><path d="M-27-14L-30-35L-16-20M28-14L30-35L16-20" fill="#925338" stroke="none"/>`,
pig:`<path d="M-14-17Q-39-17-39-31Q-19-42-14-23M14-17Q39-17 39-31Q19-42 14-23" fill="#ff9f99"/>`,
duck:`<path d="M-4-18Q-18-34-7-34L-2-30Q-1-44 6-38L6-26Q21-34 7-19"/>`,
panda:`<circle cx="-25" cy="-22" r="13" fill="#674a45"/><circle cx="25" cy="-22" r="13" fill="#674a45"/>`,
bear:each(2,i=>`<circle cx="${i?23:-23}" cy="-18" r="13"/><circle cx="${i?23:-23}" cy="-18" r="6" fill="#efb483" stroke="none"/>`)
};
const marks={
cat:`<path d="M-10-23L-9-17M0-24V-17M10-23L9-17" stroke="#db9254" stroke-width="5"/><path d="M-26 6L-37 3M-26 11L-37 14M26 6L37 3M26 11L37 14" stroke="#86563e" stroke-width="1.8"/>`,
fox:`<path d="M-32 1Q-14-1 0 12Q15-1 32 1Q26 23 0 24Q-24 24-32 1" fill="#fff2da"/>`,
panda:`<ellipse cx="-14" cy="0" rx="8.7" ry="10.5" transform="rotate(28 -14 0)" fill="#76534a"/><ellipse cx="14" cy="0" rx="8.7" ry="10.5" transform="rotate(-28 14 0)" fill="#76534a"/>`,
bear:`<ellipse cy="9" rx="15" ry="11" fill="#ffdfaf"/>`
};
let mouth=type==='duck'?`<path d="M-13 6Q0-3 13 6Q1 19-13 6Z" fill="#f79b41" stroke="#b56a37" stroke-width="2"/>`:type==='pig'?`<rect x="-12" y="2" width="24" height="15" rx="7" fill="#ff998e" stroke="#b76b5b" stroke-width="2"/><path d="M-4 8V11M4 8V11" stroke="#b76b5b" stroke-width="3"/>`:`<path d="M-5 10Q0 24 5 10" fill="#ff8578" stroke="#874d39" stroke-width="1.7"/><path d="M-8 8Q-4 14 0 8Q5 14 8 8M0 8V5" fill="none" stroke="#77432b" stroke-width="2.1"/><path d="M-4 4C-4 1 4 1 4 4L0 7Z" fill="#75412d"/>`;
let face=type==='dog'?use('puppyFace',0,-3,.8):`<g fill="${fur}" stroke="#895437" stroke-width="2.55">${ears[type]}<path d="M-32 4C-34-12-24-27 0-27C21-27 32-15 32 3C32 33-31 33-32 4Z"/>
${['cat','rabbit','fox','pig','duck'].includes(type)?`<path d="M-28-9Q-18-27 0-25Q20-26 28-10L25-2H-23Z" stroke="none"/>`:''}</g>
${marks[type]||''}
${sleep||cheer?`<path d="M-19 0q5 ${sleep?6:-8} 10 0M9 0q5 ${sleep?6:-8} 10 0" fill="none" stroke="${type==='panda'?'#fff5d6':'#663828'}" stroke-width="2.5"/>`:`<g class="blink">${use('eye',-14,-1,.89)}${use('eye',14,-1,.89)}</g>`}
<g fill="#ff9a88" opacity=".78"><ellipse cx="-22" cy="7" rx="5" ry="3.5"/><ellipse cx="22" cy="7" rx="5" ry="3.5"/></g>${sleep?'':mouth}`;
const scarf=({dog:'#9acfa9',cat:'#7db8dc',bear:'#85c5b8',pig:'#82bad7',fox:'#fff0ba',panda:'#ff9270',rabbit:'#f58e82',duck:'#8dc8bd'})[type];
return group(`<g fill="${fur}" stroke="#895437" stroke-width="2.55">
<ellipse cx="-14" cy="56" rx="11" ry="8"/><ellipse cx="14" cy="56" rx="11" ry="8"/><ellipse cy="35" rx="23" ry="24"/>
<ellipse cy="41" rx="14" ry="15" stroke="none" fill="#fff6df"/>
<path d="M-18 24C-31 25-39 1-46 14Q-51 24-22 39" ${cheer?'':'transform="rotate(-20 -20 30)"'}/>
<g class="wave" style="transform-origin:20px 31px"><path d="M18 24C34 22 39-3 47 10Q52 24 21 38"/></g>
</g><path d="M-20 18Q0 26 19 17L20 23L9 28L14 39L4 37L2 29Q-13 29-20 24Z" stroke="#a36344" stroke-width="1.6" fill="${scarf}"/>${face}`);
}
for(const a of species)defs+=def(a,animal(a))+def(a+'Win',animal(a,true));
defs+=def('sleep',animal('cat',false,true));

// 公寓窗景
const opening='M28 185V82A62 62 0 0 1 152 82V185Z';
defs+=def('frame',`<path d="M15 187V82A75 75 0 0 1 165 82V187" fill="url(#trim)" stroke="#a77a5c" stroke-width="3.2"/><path d="M19 179V82A71 71 0 0 1 161 82" fill="none" stroke="#fff5dc" stroke-width="4.5"/>`)
+def('pane',`<path d="${opening}" fill="url(#glass)"/><path d="M31 137L135 33L148 56L31 173ZM62 185L152 95V109L75 185" fill="#f4ffff" opacity=".5"/><path d="M30 144V82A60 60 0 0 1 150 82Q137 32 81 34Q39 40 39 85V144Z" fill="#7b95aa" opacity=".25"/>`)
+def('grid',`<g stroke="#a77a5c" stroke-width="3"><path d="${opening}" fill="none"/><path d="M28 74H85V20H95V74H152V85H95V184H85V85H28Z" fill="url(#cloth)"/></g><path d="M31 88H82M97 88H149" stroke="#936c56" opacity=".2" stroke-width="4"/>`)
+'<clipPath id="inWindow"><rect x="22" y="14" width="136" height="175"/></clipPath>'
+def('sill',`<rect x="5" y="183" width="170" height="19" rx="5" fill="url(#cloth)" stroke="#a67957" stroke-width="3.2"/><path d="M12 188H168" stroke="#fff9e6" stroke-width="5"/><path d="M10 198H170" stroke="#eac39d" stroke-width="3.6"/>`)
+def('curtain',`<path d="M-53 5Q-49-30-5-44Q-9 38-41 61Q-30 83-30 122H-62V3Z" fill="url(#silk)" stroke="#a5775a" stroke-width="2.6"/><path d="M-37-13Q-37 19-52 44M-20-19Q-24 14-38 36M-54 73L-46 106" stroke="#ed925f" fill="none" stroke-width="2.8"/><path d="M-61 46L-43 53V63L-61 58Z" fill="url(#gold)" stroke="#a5775a" stroke-width="2"/>`)
+def('pot',`<g stroke="#648151" stroke-width="2.35" fill="url(#leaf)"><path d="M-1-23Q-20-48-10-73Q4-63 3-39Q10-65 23-69Q26-43 4-23"/><path d="M-6-23Q-27-36-27-56Q-6-50 0-25Q11-48 27-48Q24-28 2-21Z"/></g><g stroke="#a16a4f" stroke-width="2.5" fill="url(#silk)"><path d="M-19-22L-15-2H15L19-22Z"/><rect x="-21" y="-30" width="42" height="10" rx="3"/></g><path d="M-16-27H6" stroke="#ffe1b4" stroke-width="3"/>`)
+def('flower',each(5,i=>`<ellipse cx="0" cy="-7" rx="5.5" ry="6.5" transform="rotate(${72*i})" stroke="#d87558" stroke-width="1.4" fill="#ff9c87"/>`)+`<circle r="5.6" fill="#ffe879" stroke="#d8904e" stroke-width="1.4"/>`)
+def('garden',`<g stroke="#8b5843" stroke-width="2"><path d="M37 160H141L133 186H43Z" fill="url(#wood)"/><rect x="33" y="156" width="111" height="11" rx="4" fill="#f9cfa0"/></g>
<g fill="url(#sprout)" stroke="#699360" stroke-width="2">${each(5,i=>`<path transform="translate(${51+i*19} 156)" d="M0 1Q-14 1-16-18Q-2-15 0-6Q3-20 16-27Q16-8 0 1Z"/>`)}</g>
${use('flower',55,141,.85)}${use('flower',86,128,1.2)}${use('flower',117,141,1)}`)
+def('fire',`<g class="flame"><path d="M45 184Q24 166 39 140Q50 124 45 107Q62 112 64 135C86 119 65 96 88 81C81 105 114 104 111 139Q125 126 124 114Q152 149 133 182Z" fill="url(#flames)" stroke="#ce562c" stroke-width="3.5"/>
<path fill="url(#torch)" d="M53 184Q42 168 57 142Q57 152 69 153Q68 141 82 126Q88 117 87 110Q101 121 101 144Q105 156 114 152L125 139Q139 164 123 184Z"/>
<path fill="#fff3a8" d="M72 185Q60 178 67 162L76 169Q88 155 90 140Q103 155 102 170Q113 171 115 162Q121 177 113 185Z"/></g>
<g fill="#ffbf5a"><path class="heart" d="M52 92Q43 87 55 72Q53 79 57 83Z"/><path class="heart" d="M117 69Q115 55 127 49Q122 59 126 62Z" style="animation-delay:-.8s"/><circle class="shine" cx="68" cy="107" r="3.2"/><circle class="shine" cx="137" cy="99" r="3.7"/></g>
<g fill="#b5a59b">${each(6,i=>`<circle class="smoke" cx="${[124,101,129,149,103,118][i]}" cy="${[49,72,84,57,52,82][i]}" r="${[26,31,26,16,18,38][i]}" style="animation-delay:-${(i*.49).toFixed(2)}s"/>`)}</g>
<g opacity=".55" class="bob" fill="#cebbad"><circle cx="132" cy="59" r="21"/><circle cx="150" cy="37" r="29"/><circle cx="113" cy="71" r="16"/><circle cx="171" cy="65" r="7"/><circle cx="162" cy="3" r="8"/></g>`)
+def('board',`<path d="M-90-14L89-14L88-7L81-5L90-3L90 14L-90 14L-88 6L-90-1L-78-5L-90-6Z" fill="url(#wood)" stroke="#835236" stroke-width="3"/><path d="M-83-10H-7M10-10H75" stroke="#ffda9a" stroke-width="2.5"/><path d="M-61-3Q-22 1-11-2M-83 8Q-60 6-44 8M21-4Q35-5 46-1L73 0M36 9L65 7" stroke="#b77646" stroke-width="1.7" fill="none"/>
<g fill="url(#metal)" stroke="#744d37" stroke-width="1.9"><circle cx="-75" cy="1" r="3.7"/><circle cx="75" cy="5" r="3"/><circle cx="69" cy="-6" r="2.5"/></g>`)
+def('padlock',`<path d="M-13 0V-14A13 13 0 0 1 13-14V0" fill="none" stroke="#704a36" stroke-width="10.5"/><path d="M-13 0V-14A13 13 0 0 1 13-14V0" fill="none" stroke="url(#metal)" stroke-width="5.7"/><rect x="-22" y="-4" width="44" height="35" rx="6" fill="url(#gold)" stroke="#754a35" stroke-width="3.5"/><path d="M-16 1H14" stroke="#fff7b2" stroke-width="3.4"/><path d="M-5 23L-3 15A5.5 5.5 0 1 1 3 15L5 23Z" fill="#754735"/>`)
+def('brick',`<g stroke="#d49f7e" stroke-width="2.8" fill="none" opacity=".72"><path d="M65 0H183M8 25H211M-6 51H224M28 76H177M58 102H150M65 0V25M131 0V25M96 25V51M164 25V51M32 25V51M64 51V76M130 51V76M196 51V76M97 76V102M162 76V102M66 102V123M131 102V123"/></g>
<path fill="#eeb895" opacity=".38" d="M67 2H129V24H67ZM97 27H162V49H97ZM-4 53H62V74H-4ZM98 78H159V101H98Z"/>`)
+def('miniBrick',`<path d="M0 0H128M58 0V24M-29 25H79M18 25V50M0 50H105M88 50V75" stroke="#dfa785" stroke-width="2.9" fill="none"/><path d="M-2 1H56V24H-2ZM19 26H79V49H19Z" fill="#f2c29c" opacity=".56"/>`)
+def('bubbles',`<circle r="10" fill="currentColor" stroke="#fff" stroke-width="1.4"/><circle r="9" fill="url(#ball)"/><path d="M-6-2Q-6-6-2-6" stroke="#fff" stroke-width="2.2" fill="none"/>`);
function room(kind){
let details='';
if(kind==='bath')details=use('bear',86,123,1.06)+`<path d="M32 153H152L141 187H46Z" fill="#b9e0ef" stroke="#6687a2" stroke-width="3"/>
<rect x="29" y="151" width="120" height="12" rx="6" fill="#e4f7ff" stroke="#6687a2" stroke-width="3"/>`+each(7,i=>use('bubbles',39+16*i,151-(i%3)*5,.85,`color="#b6e9ed"`))+use('bubbles',49,86,1,'color="#d9f5fa"')+use('bubbles',138,112,.67,'color="#e3cee9"');
if(kind==='nap')details=`<path d="M19 185V145Q22 120 55 135Q154 119 149 159V185Z" fill="#f5a995" stroke="#b87060" stroke-width="2"/>`+use('sleep',83,150,1.15)+`<path d="M50 188Q58 155 92 158Q118 140 151 144V194Z" fill="#b3d7dc" stroke="#648e9f" stroke-width="3"/>`+use('star',113,158,.41,'fill="#fff0a2" stroke="#dea757"')+`<path class="bob" d="M108 95H118L108 105H119M125 72H138L125 85H139" stroke="#8e7162" stroke-width="4" fill="none"/>`;
if(kind==='treat')details=use('duck',78,133,1.04)+`<g class="bob" stroke="#995e48" stroke-width="2.4"><path d="M107 132L121 165L136 132Z" fill="url(#wood)"/><path d="M108 137Q97 133 104 126Q103 101 122 103Q140 105 137 126Q144 137 134 137Z" fill="#ffb4b7"/><circle cx="121" cy="102" r="5" fill="#ef7353"/></g>`;
if(kind==='plants')details=use('pot',66,183,1.27)+use('pot',121,183,.73)+use('flower',57,101,.81);
return `<path d="${opening}" fill="url(#inside)"/>${details}`;
}
function building(deco='plain'){
let glass=use('pane'),extra='';
if(['fire','locked','rescue','curtain','night'].includes(deco))glass=`<path d="${opening}" fill="url(#${deco==='fire'?'lit':'deep'})"/>`;
if(deco==='curtain')extra=`<g transform="translate(90 64)">${use('curtain')}<g transform="scale(-1 1)">${use('curtain')}</g></g>`;
if(deco==='pot')extra=use('pot',60,183,.87);
if(deco==='garden')extra=use('garden',0,0);
return use('frame')+glass+use('grid')+extra+use('sill')
}
function boards(){
return each(3,i=>`<g class="plank" style="--dx:${[-32,-54,64][i]}px;--da:${[-35,37,-42][i]}deg"><g transform="translate(90 116) rotate(${[-2,34,-34][i]})">${use('board',0,0,i===0?.94:1.04)}</g></g>`)+`<g class="plank" style="--dx:16px;--da:23deg">${use('padlock',90,123)}</g>`
}
function resident(type){
return `<g clip-path="url(#inWindow)"><g class="bob">${use(type,90,148,type==='rabbit'?1.04:1.16)}</g></g>${use('sill')}<g stroke="#915839" stroke-width="2.3" fill="#fff4db"><ellipse cx="105" cy="183" rx="10" ry="6.5" transform="rotate(-15 105 183)"/></g>
<g transform="translate(44 118) rotate(-16)"><g class="heart">${use('heart',0,0,.84)}</g></g><g transform="translate(138 104) rotate(15)"><g class="heart" style="animation-delay:-.65s">${use('heart')}</g></g>`
}

// 六顆操作鈕
const caption=['向左','上升','向右','噴水','破壞剪','救援'],cmds=['left','up','right','water','cut','save'];
const match={fire:'water',locked:'cut',rescue:'save'},toolLabel=k=>caption[cmds.indexOf(k)];
const arrow=`<path d="M42 22Q46 18 46 25V39H73Q78 39 78 44V54Q78 59 73 59H46V73Q46 80 41 75L18 53Q14 49 18 45Z" fill="#fff9ed" stroke="currentColor" stroke-width="3.6"/>`;
defs+=def('nozzle',`<g stroke="#50627a" stroke-width="2.5" fill="none"><path d="M17 78Q18 62 35 58" stroke-width="14"/><path d="M17 78Q18 62 35 58" stroke="#d6e2dd" stroke-width="9"/>
<g transform="rotate(-32 45 51)"><path d="M27 42L57 47V56L27 61Z" fill="url(#metal)"/><path d="M35 46L50 49" stroke="#fbfffd"/><rect x="24" y="39" width="7" height="25" rx="3" fill="#f08a60"/><rect x="54" y="44" width="7" height="15" rx="2" fill="url(#metal)"/></g>
<g fill="#e3faff" stroke="#477a95"><path d="M63 31Q63 14 70 17Q76 20 63 31Z"/><path d="M69 38Q80 24 86 30Q90 38 69 38Z"/><path d="M70 44Q89 42 84 50Q80 55 70 44Z"/></g></g>`)
+def('cutter',`<g transform="rotate(38 50 50)"><g stroke="#754735" stroke-width="2.7">
${each(2,i=>`<g transform="${i?'translate(100 0) scale(-1 1)':''}"><path d="M55 46L43 59L33 54L44 41Q33 32 42 11L51 32L57 38Z" fill="url(#metal)"/><path d="M34 50Q25 63 25 81Q29 88 35 83Q34 69 43 56Z" fill="#e96748"/><path d="M34 55Q28 64 28 76" fill="none" stroke="#ffac83" stroke-width="2"/></g>`)}
<circle cx="50" cy="42" r="7.4" fill="url(#metal)"/><circle cx="50" cy="42" r="2" fill="#f9d494"/></g></g>`)
+def('hand',`<g transform="rotate(32 50 50)" stroke="#915323" stroke-width="2.9">
<path d="M36 68C34 61 20 53 18 46C17 40 22 37 26 40L34 46V23Q35 14 42 18L45 21V13Q49 5 55 14V20Q62 12 66 21V29Q72 21 76 32L74 53L66 69Z" fill="url(#lemon)"/>
<path d="M45 20V36M55 19V35M66 24V38" stroke-width="2.4"/>
<rect x="32" y="66" width="39" height="13" rx="4" fill="#ffba4c"/><path d="M37 70H65" stroke="#ffe597" stroke-width="3"/>
<path d="M35 51Q28 43 24 43M38 23V35" stroke="#fff3b0" fill="none" stroke-width="3.2"/></g>`);
function keyArt(index){
let c=['water','sun','water','water','orange','sun'][index],edge={water:'#567e96',sun:'#af7539',orange:'#aa5c46'}[c],dark={water:'#629fbe',sun:'#e6a641',orange:'#df7954'}[c];
let icon=index<3?`<g transform="rotate(${index*90} 49 49)" color="${edge}">${arrow}</g>`:use(['nozzle','cutter','hand'][index-3]);
return svg('100 100',group(`<circle cx="50" cy="52" r="46" fill="${dark}" stroke="${edge}" stroke-width="3.5"/><circle cx="50" cy="47.2" r="44.5" fill="url(#${c})" stroke="${edge}" stroke-width="3.4"/>
<path d="M16 32Q19 24 26 20M32 16L35 15" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>
<path d="M19 72Q44 104 80 74" fill="none" stroke="#fffcef" stroke-width="3" opacity=".22"/>${icon}`))
}
$('bank').innerHTML=defs;
$('brand').insertAdjacentHTML('afterbegin',svg('428 157',group(`
<path d="M56 39L5 61L30 84L18 124L87 107L77 73M372 39L423 61L398 84L410 124L341 107L351 73" fill="url(#trim)" stroke="#a37352" stroke-width="3.4"/>
<path d="M48 94L87 107L80 72M380 94L341 107L348 72" fill="#cf9564" stroke="#a37352" stroke-width="3.3"/>
<path d="M38 36C103-3 321-3 390 36Q397 39 394 48L382 93Q380 99 374 97C296 75 125 75 54 97Q46 99 44 92L33 47Q31 39 38 36Z" fill="url(#banner)" stroke="#996a4c" stroke-width="3.5"/>
<path d="M43 42C113 4 311 4 384 42" stroke="#fffdf0" stroke-width="5" fill="none"/>
<path id="arcTitle" d="M34 80Q214 37 394 80" fill="none"/>
<text fill="#704629" stroke="#704629" stroke-width="1.3" font-weight="900" font-size="42" letter-spacing="1.3"><textPath href="#arcTitle" startOffset="50%" text-anchor="middle">消防雲梯大救援</textPath></text>`)));
$('puppy').innerHTML=svg('160 170',use('pup'));
$('basket').innerHTML=svg('144 222',use('bucket',70,40));
$('gesture').innerHTML=svg('276 210',group(`<path d="M49 160H6M227 160H270M216 57V10" stroke-dasharray="2 8" style="animation:dash 2s infinite linear"/><path d="M15 151L5 160L15 169M261 151L271 160L261 169M207 19L216 8L225 19"/>`,`fill="none" stroke="#9b7356" stroke-width="4.2"`));
$('help').innerHTML=svg('50 50',group(`<path d="M13 15C13-2 40-2 37 16C36 23 24 21 24 31" stroke="#a1714b" stroke-width="7.6" fill="none"/><circle cx="24" cy="42" r="4.6" fill="#a1714b"/>`));
$('close').innerHTML=svg('30 30','<path d="M5 5L25 25M5 25L25 5" stroke="#905a3e" stroke-width="5.3" stroke-linecap="round"/>');
const R=51,C=Number((2*Math.PI*R).toPrecision(6));
$('reset').insertAdjacentHTML('afterbegin',svg('116 116',group(`
<circle cx="58" cy="58" r="57" fill="#fff7dd"/><circle cx="58" cy="58" r="42" stroke="#a85336" stroke-width="3.6" fill="#df7149"/>
<circle cx="58" cy="54.5" r="40.4" fill="url(#red)" stroke="#b9603b" stroke-width="3.2"/>
<path d="M29 39Q34 29 44 27" stroke="#ffd7b5" stroke-width="5" fill="none"/>
<text x="58" y="66" font-size="27" font-weight="900" fill="#fffdf4" stroke="#c85f3b" stroke-width="2.8" paint-order="stroke" text-anchor="middle">重置</text>
<circle id="ring" cx="58" cy="58" r="${R}" stroke-width="8" stroke="#ffb22b" transform="rotate(-90 58 58)" stroke-linecap="butt" fill="none" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>`)));
const ring=$('ring');ring.style.strokeDashoffset=C;ring.style.strokeDasharray=C;
const keys=cmds.map((name,i)=>{let key=el('button','cmd',$('dock'),`<span class="key">${keyArt(i)}</span>${caption[i]}`);key.id=name;key.setAttribute('aria-label',caption[i]);return key});
const difficultyBars=n=>svg('36 32',each(3,i=>`<rect x="${i*12+1}" y="${20-8*i}" width="9" height="${10+8*i}" rx="3.8" stroke="${i<=n?'#a67542':'#c8a882'}" stroke-width="1.7" fill="${i<=n?['#9ad4ad','#fcd16c','#f39573'][i]:'#f2dfc7'}"/>`),'class="bars"');
$('rules').innerHTML=[['1','左右移動雲梯，按「上升」靠近窗戶。'],['3','看到火焰，按「噴水」。'],['4','看到木板和鎖，按「破壞剪」。'],['5','看到揮手的朋友，按「救援」。']].map(([id,t])=>`<div class="rule">${keyArt(+id)}${t}</div>`).join('');
// Web Audio 合成短音效，第一次操作才開啟
let ac=null,sound=true,bus;
function unlock(){
 if(!sound)return;
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.48;bus.connect(ac.destination)}
 if(ac.state!=='running')ac.resume().catch(()=>{});
 }catch(e){ac=null}
}
function tone(hz,delay=.0,duration=.23,level=.18,end=hz,wave='sine'){
 if(!ac||!sound)return;
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration*.86);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(level,t+.014);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(v);v.connect(bus);o.start(t);o.stop(t+duration+.01)
}
function sfx(which){
 if(!ac||!sound)return;
 if(which==='water'){
 let src=ac.createBufferSource(),b=ac.createBuffer(1,Math.floor(.68*ac.sampleRate),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let f=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime;f.type='bandpass';f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(4100,t+.42);f.Q.value=.65;
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.17,t+.09);v.gain.linearRampToValueAtTime(0,t+.67);
 src.buffer=b;src.connect(f);f.connect(v);v.connect(bus);src.start();tone(550,.43,.18,.14,1150);tone(720,.51,.18,.1,1330)
 }else if(which==='cut'){[0,.165].forEach(d=>{tone(1680,d,.095,.17,680,'triangle');tone(2430,d,.08,.065,1380)})}
 else if(which==='move'){tone(295,0,.32,.15,488);tone(585,.095,.29,.07,784)}
 else if(which==='save'){[523.25,659.26,783.99].forEach((h,i)=>tone(h,i*.114,.46,.22))}
 else if(which==='roof'){[523.25,0,659.25,784,0,1046.5,988,784,0,880,1046.5,1318.5].forEach((h,i)=>{if(h){tone(h,i*.109,i===11?.95:.38,.16);tone(h/2,i*.109,.43,.09,h/2,'triangle')}})}
 else if(which==='error'){tone(280,0,.23,.23,137,'triangle');tone(156,0,.18,.12,105)}
 else if(which==='egg'){tone(466,0,.24,.15,800);tone(784,.12,.26,.15,940)}
 else tone(516,0,.19,.12,670)
}
function drawSound(){
 $('audio').setAttribute('aria-label',sound?'關閉音效':'開啟音效');
 $('audio').setAttribute('aria-pressed',String(sound));
 $('audio').innerHTML=svg('48 48',group(`<path fill="#ca8e5b" d="M4 17H12L23 8Q26 6 26 10V38Q26 42 23 40L12 31H4Z" stroke-width="3"/><path d="${sound?'M32 16Q39 24 32 32M38 10Q50 24 38 38':'M33 18L45 30M45 18L33 30'}" fill="none" stroke-width="4.5"/>`,'stroke="#986440"'))
}
drawSound();$('audio').onclick=()=>{sound=!sound;if(bus)bus.gain.value=sound?.48:0;unlock();drawSound();sfx('tap')};
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});

// 每一輪獨立抽取窗格、住戶和合法路徑，沒有固定關卡表
const ROUTES=[['rescue','saved'],['fire','rescue','saved'],['locked','rescue','saved'],['locked','fire','rescue','saved']];
function weighted(weights){
 let n=rand(weights.reduce((a,b)=>a+b,0));
 return weights.findIndex(w=>(n-=w)<0)
}
function roll(mode,first=false){
 const {target,min,max,paths}=LEVELS[mode],residents=shuffle(species),jobs=[];
 // 初次開啟依照示意圖展示三種工具，重新出發後也會隨機更換位置。
 const showIntro=first&&target>=3&&max>=3&&paths.slice(0,3).every(w=>w>0);
 if(showIntro){residents.splice(residents.indexOf('rabbit'),1);residents.splice(2,0,'rabbit')}
 let remaining=target,f=1;
 const required=paths[3]>0?[3]:[0,1,2].filter(i=>paths[i]>0);
 let bag=shuffle(required);
 while(remaining){
 const intro=f===1&&showIntro;
 const n=Math.min(3,remaining,intro?3:min+rand(max-min+1));
 const columns=intro?[0,1,2]:shuffle([0,1,2]);
 if(intro)bag=[1,2,0];
 const batch=[];
 while(batch.length<n){
   let kind;
   if(bag.length)kind=bag.shift();
   else{
     const alt=paths.map((w,i)=>batch.some(b=>ROUTES[b][0]===ROUTES[i][0])?0:w);
     kind=weighted(alt.some(Boolean)?alt:paths);
   }
   batch.push(kind)
 }
 const arrangement=intro?batch:shuffle(batch);
 for(let i=0;i<n;i++){
 const col=columns[i],kind=arrangement[i],path=ROUTES[kind].slice();
 jobs.push({floor:f,col,path,animal:residents[jobs.length%residents.length],step:0,state:path[0],history:[path[0]],cell:null});
 }
 f++;remaining-=n
 }
 return jobs
}
function layoutKey(rows){
 return rows.filter(j=>j.floor===1).map(j=>j.col+':'+j.path[0]).sort().join('|')
}
function newRound(difficulty,previous,first=false){
 const last=layoutKey(previous);
 let next=roll(difficulty,first);
 // 連續兩次的第一排也要看得出變化。
 for(let i=0;i<8&&layoutKey(next)===last;i++)next=roll(difficulty);
 if(layoutKey(next)===last)for(const job of next)if(job.floor===1)job.col=(job.col+1)%3;
 return next
}
const game=$('game'),facade=$('facade'),px=n=>n+'px',mod=$('modal'),cells=new Map();
let mode='normal',jobs=[],rescued=[],col=1,floor=0,misses=0,busy=false,victory=false,serial=0,moveLoop=0,queue=[],rise=0,unit=1,W,H,base,spacing,offset,focusBack;

const timers=new Set();
function after(ms,fn){
 let generation=serial,id=setTimeout(()=>{timers.delete(id);if(generation===serial)fn()},ms);
 timers.add(id);return id
}
function clearAll(){serial++;for(let id of timers)clearTimeout(id);timers.clear();cancelAnimationFrame(moveLoop);queue.length=0}
function pulse(n,style='pop'){n.classList.remove(style);void n.offsetWidth;n.classList.add(style)}
function say(txt){$('message').textContent=txt}
function glow(k){for(const key of keys)key.classList.toggle('guide',key.id===k)}
function at(f,c){return jobs.find(j=>j.floor===f&&j.col===c)}
const here=()=>at(floor,col),todo=f=>jobs.filter(j=>j.floor===f&&j.state!=='saved');
function nextJob(){
 return todo(floor).sort((a,b)=>Math.abs(a.col-col)-Math.abs(b.col-col))[0]||todo(floor+1)[0]
}
function hint(show=false){
 if(victory)return;
 let j=nextJob(),act='',msg='';
 if(!j)return;
 if(j.floor>floor){act='up';msg=floor?'這層都救好了！\n按上升，繼續出發！':'左右移動、向上升起\n進行救援吧！'}
 else if(col!==j.col){act=col<j.col?'right':'left';msg=`${col<j.col?'右邊':'左邊'}還有朋友！\n按${toolLabel(act)}移動雲梯。`}
 else {act=match[j.state];msg=({fire:'窗戶著火了！\n按噴水來滅火。',locked:'窗戶上鎖了！\n用破壞剪剪開吧！',rescue:`${names[species.indexOf(j.animal)]}在揮手！\n快按救援吧！`})[j.state]}
 say(msg);glow(show||misses>=2?act:'')
}
function paintMeter(animate=false){
 const count=rescued.length,total=LEVELS[mode].target;
 $('count').textContent=`救援 ${count}/${total}`;
 $('stars').innerHTML=each(total,i=>svg('48 48',use('star',0,0,1,i<count?'fill="url(#starGold)" stroke="#b8742e"':'fill="#e8d2b7" stroke="#aa8262"')+(i<count?'<path d="M10 21L17 20L21 15" stroke="#fff8c8" stroke-width="3" fill="none" stroke-linecap="round"/>':''),i<count?'class="filled"':''));
 if(animate&&count)pulse($('stars').children[count-1])
}
function buildFloors(){
 facade.replaceChildren();cells.clear();
 for(let f=-4;f<=jobs[jobs.length-1].floor+5;f++){
 let row=el('div','floor',facade);row.dataset.floor=f;
 for(let p=0;p<4;p++){
 let flip=(f+p)%2===0,large=p===0||p===3;
 let b=el('div','bricks',row,svg('350 250',`<g opacity="${large?.98:.75}" transform="${flip?'translate(350 0) scale(-1 1)':''}">${use('brick',large?61:108,large?37:83,large?1.02:.76)}${large?use('miniBrick',129,179,.77):use('miniBrick',37,12,.66)}</g>`));
 b.style.left=(p*100/3)+'%';
 }
 for(let c=-1;c<=3;c++){
 let side=c<0||c===3,j=at(f,c),deco=pick(['plain','plain','plain','night','plain','pot','garden','curtain']);
 if(f===0||f===1)deco='plain';
 if(f===2)deco=['night','pot','curtain'][c]||'plain';
 const cell=el(side?'div':'button','flat'+(side?' side'+(c===3?' end':''):''),row);
 let data={node:cell,deco:side?'plain':deco,f,c,j,egg:pick(['bath','nap','plants','treat']),opened:false};
 if(!side){
 cells.set(f+':'+c,data);if(j)j.cell=data;
 cell.dataset.col=c;cell.dataset.floor=f;cell.onclick=()=>tapWindow(data)
 }else cell.setAttribute('aria-hidden','true');
 drawCell(data)
 }
 }
}
function visible(j){return j&&(j.floor<=floor||(j.floor===floor+1&&!todo(floor).length))}
function drawCell(cell){
 const {node,j,deco,f,c,opened,egg}=cell;
 let task=visible(j)?j.state:'',art='',label='探索窗戶';
 if(task==='locked'){art=boards();label='上鎖的窗戶'}
 else if(task==='fire'){art=use('fire');label='著火的窗戶'}
 else if(task==='rescue'){art=resident(j.animal);label=names[species.indexOf(j.animal)]+'等著救援'}
 else if(task==='saved'){art=use('garden')+use('heart',91,90,1.16);label='已救援'}
 let isEgg=!task&&opened;
 if(isEgg)label={treat:'小鴨吃冰淇淋',bath:'小熊洗泡泡澡',plants:'窗邊的小花園',nap:'小貓睡午覺'}[egg];
 node.dataset.state=task||'empty';
 node.innerHTML='<div class="hintlight"></div>'+svg('180 210',building(task||deco),'class="arch"')+
 (isEgg?svg('180 210',room(egg),'class="scene"')+svg('180 210',use('sill'),'class="live"'):art?svg('180 210',art,'class="live"'):'');
 if(node.tagName==='BUTTON'){node.setAttribute('aria-label',['左側','中間','右側'][c]+label);node.tabIndex=task&&task!=='saved'?0:-1}
 node.classList.toggle('focus',f===floor&&c===col&&!!task&&task!=='saved');
}
function focusWindow(){
 for(const row of facade.children)row.setAttribute("aria-hidden",Math.abs(Number(row.dataset.floor)-(floor||1))>1);
 for(let j of jobs){
 const n=j.cell.node;
 if(visible(j)&&n.dataset.state!==j.state)drawCell(j.cell);
 n.classList.toggle('focus',j.floor===floor&&j.col===col&&j.state!=='saved')
 }
}
function tapWindow(cell){
 if(victory||busy||!mod.hidden)return;
 if(visible(cell.j)&&cell.j.state!=='saved'){
 if(cell.f!==floor||cell.c!==col)travel(cell.c,cell.f);
 else{hint(true);pulse($('puppy'));sfx('tap')}
 }else if(visible(cell.j)){sfx('egg');burst(cell.node);pulse(cell.node)}
 else{
 cell.opened=!cell.opened;drawCell(cell);pulse(cell.node);sfx('egg');
 if(cell.opened)burst(cell.node)
 }
}
// 雲梯的轉軸跟隨吊籃，梯身延伸至畫面外
function ladderParts(){
 $('ladder').innerHTML=`<defs><pattern id="struts" width="56" height="38" patternUnits="userSpaceOnUse"><path d="M-4 3L25 35L52 3L81 35" stroke="#89572f" stroke-width="8.2" fill="none" stroke-linejoin="round"/><path d="M-4 3L25 35L52 3L81 35" stroke="#ffda74" stroke-width="3.7" fill="none" stroke-linejoin="round"/></pattern></defs>
 <g id="arm"><g id="truss" transform="translate(0 -19)"><rect width="6000" height="38" fill="url(#struts)"/>
 <g fill="url(#gold)" stroke="#82542d" stroke-width="2.6">
 <rect y="-3" width="6000" height="8" rx="3"/><rect y="33" width="6000" height="8" rx="3"/>
 <rect x="149" y="-10" width="6000" height="10" rx="4"/><rect x="149" y="38" width="6000" height="10" rx="4"/>
 <rect x="146" y="-11" width="13" height="60" rx="5"/><circle cx="152" cy="-5" r="3.1" fill="#ffc663"/>
 </g></g></g>`
}
function arm(){
 let box=$('basket').getBoundingClientRect(),x=box.left,y=box.top+box.height*172/222;
 let dx=x-W*.105,dy=H*1.11-y,angle=180-Math.atan2(dy,dx)*180/Math.PI;
 $('arm').setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${unit*.101})`)
}
function follow(duration){
 cancelAnimationFrame(moveLoop);
 let start=performance.now();
 function update(t){arm();if(t-start<duration+60)moveLoop=requestAnimationFrame(update)}
 update(start)
}
function position(instant=false){
 let x=W*(.26+.24*col)-offset;
 const clearance=(W>=H?$('dock'):$('guide')).getBoundingClientRect().top-unit*12.2;
 const y=floor?base+rise+unit*4.35:Math.min(base+.255*H,clearance);
 $('player').style.transform=`translate3d(${x}px,${y}px,0)`;
 facade.style.transform=`translate3d(0,${floor?rise+spacing*(floor-1):0}px,0)`;
 $('gesture').style.opacity=floor?'0':'1';
 focusWindow();
 if(instant){void game.offsetHeight;arm()}else follow(500)
}
function resize(){
 game.classList.add('instant');
 W=game.clientWidth;H=game.clientHeight;unit=$('basket').getBoundingClientRect().width/15.2;
 const portrait=H>W;
 base=H*(portrait?.435:.458);rise=H*.048;spacing=portrait?Math.min(H*.249,W*.342):H*.26;
 offset=unit*15.7;
 for(let row of facade.children)row.style.top=px(base+(1-Number(row.dataset.floor))*spacing);
 position(true);void game.offsetWidth;game.classList.remove('instant')
}
function ready(){
 busy=false;
 while(!busy&&queue.length&&mod.hidden&&!victory){let k=queue.shift();act(k)}
}
function travel(c,f){
 if(c<0||c>2||f>floor+1||f<floor||!todo(f).length&&f>floor){hint(true);return}
 if(f>floor&&todo(floor).length){hint(true);pulse($('puppy'));sfx('tap');return}
 let vertical=f>floor;
 busy=true;misses=0;col=c;floor=f;glow('');position();hint();sfx('move');
 after(vertical?615:460,ready)
}
function act(k){
 if(victory||!mod.hidden||resetState)return;
 if(busy){if(queue.length<2)queue.push(k);return}
 if(k==='left'||k==='right'||k==='up'){
 const c=col+(k==='left'?-1:k==='right'?1:0);
 if(c<0||c>2){pulse($(k),'oops');sfx('tap');hint(true);return}
 travel(c,floor+(k==='up'?1:0));return
 }
 const j=here();
 if(!j||match[j.state]!==k){
 misses++;sfx('error');pulse($(k),'oops');hint();return
 }
 misses=0;glow('');busy=true;perform(j)
}
keys.forEach(key=>key.onclick=()=>act(key.id));
$('puppy').onclick=()=>{if(!busy&&!victory){sfx('tap');pulse($('puppy'));hint(true)}};
function restart(which=mode,first=false){
 clearAll();cancelReset();$('world').removeAttribute('aria-hidden');$('world').inert=false;keys.forEach(key=>key.classList.remove('pushed','oops'));mode=which;victory=false;floor=0;col=1;misses=0;busy=false;rescued=[];
 game.classList.add('instant');game.classList.remove('finish');
 $('again').tabIndex=-1;$('roof').setAttribute('aria-hidden','true');
 $('total').textContent='';$('friends').replaceChildren();$('confetti').replaceChildren();$('fx').replaceChildren();
 jobs=newRound(mode,jobs,first);
 $('mode').innerHTML=difficultyBars(Object.keys(LEVELS).indexOf(mode))+LEVELS[mode].label+svg('22 14','<path d="M3 3L11 11L19 3" fill="none" stroke="#926441" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>','class="drop"');
 $('mode').setAttribute('aria-label',`目前${LEVELS[mode].label}，選擇難度`);
 buildFloors();ladderParts();paintMeter();resize();glow('');hint()
}

// 視覺回饋
const rainbow=['#96dffe','#ffd277','#ffafc3','#b9e9d7','#cfb7f5'];
function overlay(x,y,w,h,view,content,life){
 $('fx').insertAdjacentHTML('beforeend',svg(view,content,`style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"`));
 let obj=$('fx').lastElementChild;after(life,()=>obj.remove());return obj
}
function center(n){const r=n.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r}}
function onCell(n,content,life){const {r}=center(n);return overlay(r.left,r.top,r.width,r.height,'180 210',content,life)}
function burst(node){
 onCell(node,each(11,i=>{let a=i*2*Math.PI/11,x=Math.sin(a),y=Math.cos(a);
 return `<g transform="translate(${90+x*37} ${103+y*37})"><g class="spark" style="--dx:${x*78}px;--dy:${y*78}px">${i%2?use('sparkle',0,0,.73):`<circle r="5" stroke="#fff" stroke-width="1.5" fill="${pick(rainbow)}"/>`}</g></g>`}),675)
}
function spray(node){
 let {x,y}=center(node),b=center($('basket'));
 let sx=b.x+unit*5,sy=b.y+unit*.4,ex=x+unit*.83,ey=y+unit*1.5;
 let stream=`M${sx} ${sy} Q${sx+unit*6} ${ey-unit*8} ${ex} ${ey}`;
 let d=group(`<path d="${stream}" stroke="#ffffffeb" stroke-width="${unit*2.2}"/><path d="${stream}" stroke="#69c4ed" stroke-width="${unit*1.66}"/><path d="${stream}" stroke="white" stroke-width="${unit*.49}" stroke-dasharray="9 17" style="animation:spray .34s linear infinite"/>
 ${each(7,i=>`<path d="M${ex} ${ey} q${unit*(i-2)} -${unit*2} ${unit*(i-2)*1.62} ${unit*(i%2?3:-2)}" stroke="#8bd5f4" stroke-width="${unit*.49}" stroke-dasharray="4 9" style="animation:spray .54s linear infinite"/>`)}
 <g transform="translate(${sx} ${sy}) rotate(-12) scale(${unit*.08})">${use('nozzle',-60,-37)}</g>`,'fill="none"');
 let n=overlay(0,0,W,H,`${W} ${H}`,d,710);
 n.animate([{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.8},{opacity:0}],{duration:700,fill:'forwards'});
 after(320,()=>onCell(node,each(18,i=>`<g transform="translate(${36+rand(106)} ${80+rand(100)})"><g class="bubble" style="--dx:${rand(81)-40}px;animation-delay:${rand(290)}ms">${use('bubbles',0,0,.52+Math.random()*1.12,`color="${rainbow[i%5]}"`)}</g></g>`),1230))
}
function snip(node){
 node.classList.add('snipping');
 onCell(node,`<g transform="translate(96 128) rotate(38)"><g stroke="#7e4a35" stroke-width="3.2" stroke-linejoin="round">${each(2,i=>`<g transform="scale(${i?1:-1} 1)"><g style="animation:cutting .23s ease-in-out 2 alternate"><path d="M-5 21Q-23 8-12-21L0 11L17 41L7 45Z" fill="url(#metal)"/><path d="M7 37Q26 51 25 79Q19 89 14 79Q16 56-1 44Z" fill="url(#red)"/></g></g>`)}<circle cy="15" r="8" fill="url(#metal)"/></g></g>`,500);
 after(215,()=>burst(node));after(700,()=>node.classList.remove('snipping'))
}
function fly(j){
 const n=j.cell.node,{x,y}=center(n),s=center($('stars').children[rescued.length]);
 n.querySelector('.live').style.opacity=0;
 const w=unit*12;
 const jumper=overlay(x-w/2,y-w/2+unit*2,w,w,'142 150',use(j.animal+'Win',71,78),815);
 let dx=s.x-x,dy=s.y-y-unit*2;
 jumper.animate([{transform:'translate(0,0) scale(.9)'},{transform:`translate(0,${-5*unit}px) scale(1.19) rotate(-8deg)`,offset:.26},{transform:`translate(${dx*.57}px,${dy*.72}px) scale(.8) rotate(9deg)`,offset:.65},{transform:`translate(${dx}px,${dy}px) scale(.23)`,opacity:.9}],{duration:780,easing:'ease-in-out',fill:'forwards'});
 burst(n)
}
function perform(j){
 const n=j.cell.node,from=j.state,k=match[from];sfx(k);
 if(from==='fire'){say('水花嘩啦啦！');spray(n)}
 if(from==='locked'){say('喀嚓，鎖打開了！');snip(n)}
 if(from==='rescue'){say('太棒了！\n朋友安全了！');fly(j)}
 after(from==='fire'?665:from==='locked'?650:775,()=>{
 j.state=j.path[++j.step];j.history.push(j.state);drawCell(j.cell);
 if(j.state==='saved'){
 rescued.push(j.animal);paintMeter(true);pulse($('puppy'));
 if(rescued.length===LEVELS[mode].target){queue=[];say('全都救到了！\n一起去屋頂吧！');after(420,celebrate);return}
 }else if(j.state==='rescue'&&LEVELS[mode].autoRescue){
 say('找到朋友了！');queue=[];after(440,()=>perform(j));return
 }
 focusWindow();hint();ready()
 })
}
// 屋頂露台
function roofArt(){
 const cloud=`<path d="M0 0C-32-4-24-40 5-38C8-87 79-88 82-46C121-66 138-7 108 0Z" fill="#ffffff" opacity=".82"/>`;
 const houses=each(14,i=>{let y=420+(i*47)%120;
 return `<g transform="translate(${i*134-35} ${y})"><rect width="120" height="250" rx="7" fill="${['#a6d5dc','#c2e6e7','#acd4df'][i%3]}"/>${each(8,k=>`<rect x="${17+k%2*50}" y="${19+Math.floor(k/2)*41}" width="32" height="23" rx="5" fill="#ecf8ef" opacity=".65"/>`)}</g>`});
 return svg('1800 1000',`<defs>${grad('deck','ffedc0 f7c88f e7ae77')}</defs>
 <g transform="translate(1337 216)"><g fill="none" stroke="#ffd169" stroke-width="14" stroke-linecap="round" style="animation:spin 48s linear infinite">${each(14,i=>`<path d="M0 121V143" transform="rotate(${360*i/14})"/>`)}</g><circle fill="#ffdf78" r="98" stroke="#ffba50" stroke-width="6"/>${use('happy',0,22,2.2)}<path d="M-58 10Q-42-13-27 10M27 10Q42-13 58 10" fill="none" stroke="#9e673d" stroke-width="9" stroke-linecap="round"/></g>
 <g transform="translate(80 267) scale(2)">${cloud}</g><g transform="translate(435 387)">${cloud}</g><g transform="translate(1480 396) scale(1.8)">${cloud}</g>
 ${houses}<rect y="616" width="1800" height="400" fill="url(#deck)"/>
 <g fill="none" stroke="#daa16c" stroke-width="4" opacity=".55">${each(15,i=>`<path d="M${i*130} 601L${(i-7)*220+910} 1010"/>`)}<path d="M0 734H1800M0 895H1800"/></g>
 <g stroke="#ab7958" stroke-width="5"><rect y="536" x="-25" width="1850" height="92" fill="#f7cc9e"/><rect y="513" x="-20" width="1840" height="33" fill="#ffe2b0"/>
 ${each(2,i=>`<g transform="translate(${i?1620:180} 505)"><path d="M-40 0V-35A40 40 0 0 1 40-35V0" fill="${i?'#62b6e5':'#ff8a72'}"/><path d="M-41-10V-35A41 41 0 0 1 41-35V-10Z" class="shine" fill="#fffabb" style="animation-delay:-${i*.78}s"/><rect x="-56" y="-10" width="112" height="24" rx="10" fill="url(#metal)"/></g>`)}</g>
 <path d="M0 48Q895 304 1800 48" fill="none" stroke="#9e795d" stroke-width="4"/>
 ${each(17,i=>{let x=i*108+34,t=x/1800;return `<g transform="translate(${x} ${48+512*t*(1-t)}) rotate(${16-32*t})"><path d="M-34 0H34L2 58Z" stroke="#fff9d8" stroke-width="4" fill="${rainbow[(i+2)%5]}"/></g>`})}`,'preserveAspectRatio="none"')
}
function celebrate(){
 cancelReset();victory=true;busy=false;$('world').setAttribute('aria-hidden','true');$('world').inert=true;
 $('sunny').innerHTML=roofArt();$('total').textContent=`${rescued.length} 位朋友都平安到達屋頂了！`;
 let lineup=rescued.slice();lineup.splice(Math.floor(lineup.length/2),0,'hero');
 $('friends').innerHTML=lineup.map((a,i)=>`<div class="friend ${a==='hero'?'worker':''}" style="--lag:${1.12+i*.14}s">${a==='hero'?svg('150 205',use('hero',70,97)):svg('110 138',use(a+'Win',55,72))}</div>`).join('');
 $('confetti').innerHTML=each(52,i=>svg('16 21',i%4?`<rect width="14" height="21" rx="3" fill="${['#ff9885','#f9b636','#7ecaad','#77b2df','#c09fed'][i%5]}"/>`:use('star',0,3,.36,'fill="#ffde62" stroke="#f3a93e"'),`style="left:${rand(100)}%;animation-duration:${2.8+Math.random()*3}s;animation-delay:${.5+Math.random()*4}s"`));
 $('roof').setAttribute('aria-hidden','false');game.classList.add('finish');
 after(1110,()=>{sfx('roof');$('again').tabIndex=0})
}
$('again').onclick=()=>{sfx('move');restart()};

// 長按重置。放開、移出、取消指標或失去視窗焦點都會取消
let resetState=null;
function cancelReset(){
 let r=resetState;resetState=null;
 if(r){clearTimeout(r.timer);cancelAnimationFrame(r.tick);if(typeof r.id==='number'&&$('reset').hasPointerCapture(r.id))$('reset').releasePointerCapture(r.id)}
 ring.style.strokeDashoffset=C;ring.setAttribute('stroke-dashoffset',C);
 $('reset').classList.remove('holding')
}
function beginReset(id){
 if(resetState||victory||!mod.hidden)return;queue=[];
 let r=resetState={id,start:performance.now()};$('reset').classList.add('holding');
 function frame(){
 if(resetState!==r)return;
 let k=Math.min(1,(performance.now()-r.start)/800);
 ring.style.strokeDashoffset=C*(1-k);ring.setAttribute('stroke-dashoffset',C*(1-k));
 if(k<1)r.tick=requestAnimationFrame(frame)
 }
 function finish(){
 if(resetState!==r)return;
 let left=800-(performance.now()-r.start);
 if(left>0){r.timer=setTimeout(finish,Math.ceil(left));return}
 cancelReset();sfx('egg');restart();pulse($('puppy'))
 }
 r.timer=setTimeout(finish,800);frame()
}
const reset=$('reset');reset.onblur=()=>{if(resetState?.id==='key')cancelReset()};
reset.onpointerdown=e=>{
 if(e.button!==0||resetState)return;e.preventDefault();reset.setPointerCapture(e.pointerId);beginReset(e.pointerId)
};
reset.onpointermove=e=>{
 if(resetState?.id!==e.pointerId)return;
 let r=reset.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelReset()
};
reset.onlostpointercapture=reset.onpointercancel=reset.onpointerup=e=>{if(resetState?.id===e.pointerId)cancelReset()};
reset.oncontextmenu=e=>e.preventDefault();
function showModal(kind){
 cancelReset();sfx('tap');queue=[];focusBack=document.activeElement;
 $('heading').textContent=kind==='select'?'選擇難度':'怎麼玩？';
 $('select').hidden=kind!=='select';$('learn').hidden=kind!=='learn';
 if(kind==='select'){
 $('choices').replaceChildren();
 Object.entries(LEVELS).forEach(([id,s],i)=>{
 let b=el('button','choice',$('choices'),difficultyBars(i)+`<span><b>${s.label} · 救援 ${s.target} 位</b><small>${s.note}</small></span>`);
 b.dataset.mode=id;b.setAttribute('aria-pressed',id===mode);
 b.onclick=()=>{closeModal();if(mode!==id)restart(id)}
 })
 }
 mod.hidden=false;$('world').inert=$('hud').inert=$('roof').inert=true;$('close').focus({preventScroll:true})
}
function closeModal(){
 mod.hidden=true;$('world').inert=$('hud').inert=$('roof').inert=false;
 sfx('tap');if(focusBack?.focus)focusBack.focus({preventScroll:true})
}
$('help').onclick=()=>showModal('learn');$('mode').onclick=()=>showModal('select');
$('close').onclick=$('ok').onclick=closeModal;mod.onclick=e=>{if(e.target===mod)closeModal()};
const keyboard={ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',1:'water',2:'cut',3:'save'};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;unlock();
 if(!mod.hidden){
 if(e.key==='Escape')closeModal();
 if(e.key==='Tab'){
 const all=[...mod.querySelectorAll('button')].filter(b=>b.offsetWidth>0);
 const i=all.indexOf(document.activeElement);e.preventDefault();all[(i+(e.shiftKey?-1:1)+all.length)%all.length].focus()
 }
 return
 }
 if(document.activeElement===reset&&[' ','Enter'].includes(e.key)){
 e.preventDefault();if(!e.repeat)beginReset('key');return
 }
 let k=keyboard[e.key];if(!k||victory)return;
 e.preventDefault();if(e.repeat)return;
 $(k).classList.add('pushed');after(135,()=>$(k).classList.remove('pushed'));act(k)
});
window.addEventListener('keyup',e=>{if(resetState?.id==='key'&&[' ','Enter'].includes(e.key))cancelReset()});
window.addEventListener('blur',cancelReset);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelReset()});
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe(game);
// 回傳實際遊戲狀態，亦可檢查隨機任務是否符合設定
window.SELF_CHECK=function(){
 let level=LEVELS[mode],targetRescues=level.target;
 const validStates=jobs.every(j=>ROUTES.some(path=>path.join()===j.path.join())&&j.state===j.path[j.step]&&j.history.join()===j.path.slice(0,j.step+1).join()&&j.cell.node.dataset.state===(visible(j)?j.state:'empty'))&&jobs.filter(j=>j.state==='saved').length===rescued.length;
 const noDuplicateTargets=col>=0&&col<=2&&Number.isInteger(col)&&Number.isInteger(floor)&&floor>=0&&floor<=Math.max(...jobs.map(j=>j.floor))&&new Set(jobs.map(j=>j.floor+':'+j.col)).size===jobs.length&&jobs.every(j=>j.floor>0&&Number.isInteger(j.floor)&&Number.isInteger(j.col)&&j.col>=0&&j.col<=2&&j.cell?.j===j);
 const resetRingIdle=!resetState&&Number(ring.getAttribute('stroke-dashoffset'))===C&&parseFloat(ring.style.strokeDashoffset)===C;
 const filledStars=$('stars').querySelectorAll('.filled').length,starSync=filledStars===rescued.length&&$('stars').children.length===targetRescues;
 return {targetRescues,validStates,noDuplicateTargets,resetRingIdle,starSync,mode:level.label,rescuedCount:rescued.length,filledStars,basket:{col,floor},celebration:victory,
 targets:jobs.map(({col,floor,state,path,animal})=>({col,floor,state,path:path.slice(),animal})),
 pass:jobs.length===targetRescues&&validStates&&noDuplicateTargets&&resetRingIdle&&starSync}
};
restart('normal',true);
