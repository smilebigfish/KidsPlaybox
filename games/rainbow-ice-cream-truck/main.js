'use strict';
(() => {
const $=id=>document.getElementById(id),svg=$('park');
const draw=(id,body)=>{$(id).innerHTML=body};
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(x,y,body,s=1,attr='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attr}>${body}</g>`;
const path=(d,f='none',a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
const rect=(x,y,w,h,r,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
const el=(x,y,rx,ry,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
const text=(x,y,word,size=30,a='')=>`<text x="${x}" y="${y}" style="font-size:${size}px;${a}">${word}</text>`;
const use=(id,x=0,y=0,s=1,r=0,a='')=>`<use href="#${id}" transform="translate(${x},${y}) rotate(${r}) scale(${s})" ${a}/>`;
const none='stroke="none"',soft='filter="url(#shadow)"',hit='data-hit=""';
const button=(id,label,body,cls='')=>`<g id="${id}" role="button" tabindex="0" aria-label="${label}" class="${cls}">${body}</g>`;
const grad=(name,colors,radial=false)=>{
 const stops=colors.split(' ').map((v,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${v}"/>`).join('');
 return radial?`<radialGradient id="${name}" cx=".36" cy=".2" r=".83">${stops}</radialGradient>`:`<linearGradient id="${name}" x2="0" y2="1">${stops}</linearGradient>`;
};
const colors=[
 ['red','紅','#E86A63','ffada0 f16c63 e35452 c84044','aa3a39',['strawberry','草莓'],['tomato','番茄'],['apple','蘋果']],
 ['orange','橘','#F49D52','ffce82 fba04b f59241 db7131','bc5d29',['carrot','紅蘿蔔'],['orange','柳橙'],['pumpkin','南瓜']],
 ['yellow','黃','#F7DE72','fff6a3 ffe266 fbd44d ecaf35','c38529',['banana','香蕉'],['corn','玉米'],['lemon','檸檬']],
 ['green','綠','#8FC97E','c4e998 96d174 81c364 65a550','53873e',['broccoli','花椰菜'],['avocado','酪梨'],['kiwi','奇異果']],
 ['purple','紫','#A784CE','d9b1f2 b085de a076ce 8056b1','704395',['grape','葡萄'],['eggplant','茄子'],['blueberry','藍莓']],
 ['brown','咖啡','#8F654A','d39872 a66d50 8f5a42 75432f','643820',['chocolate','巧克力'],['walnut','核桃'],['pudding','焦糖布丁']],
 ['pink','粉','#F4A5B5','ffced3 ffaabe f595ad e5718f','c86079',['peach','桃子'],['dragonfruit','火龍果'],['sakura_cookie','櫻花餅乾']],
 ['white','白','#FAF5EA','ffffff fffdf4 f9f1df e7d4b5','b69975',['milk','牛奶'],['coconut','椰子'],['onigiri','飯糰']]
].map(([id,zh,hex,shade,ink,...items])=>({id,zh,hex,shade,ink:'#'+ink,items}));
const pool=colors.flatMap(c=>c.items.map(([id,name])=>({id,name,color:c.id})));
const color=id=>colors.find(c=>c.id===id);
const gradientList={
 sky:'fff5df fff8e9 fff2ce',hill:'d6e9aa adc989',grass:'d5e99c c4dc8c bbd484',treeFill:'accf83 8fbf79 70aa78',
 paperFill:'fffef4 fff7df f8e4bd',cream:'fff9e7 fff0cc f4d39b',label:'fffdf0 fff0cd',frame:'e6b37c c08b57 a77043',rail:'d79c63 b3774a 9f623e',
 toast:'f8d8a1 eeb978 d6975c',caseFill:'dda26b c98851 b47447',wood:'ffe0a4 e9af69 c28245',shelf:'dda469 b96e3e 9c5b39',
 vanFill:'fffae5 fff4d6 fce3b3',vanSide:'ffefc9 fde1b1 e8b57e',glass:'87b7ba b8e1dc e1f1da',window:'957152 cb9360 ffd6a0',
 mint:'b7e4cf 84ccb8 65b5a6',rose:'ffb6a3 f4917e e47567',stripe:'ff9183 f47869 df6553',
 chrome:'fffaf1 e4ded4 bdb9ae a49a8e',rim:'ebeddf cccfc9 989698',tire:'776052 554338 42332c',
 steel:'7d9aa0 c0d5d2 e9f0e8',plate:'91abae d0e0db f6f7ef',cone:'ffdc8d eda64e cd773c',
 penguin:'515363 353742 262937',flipper:'505364 353642 222737',scoopMetal:'737c8a abbcc3 e6f5f4',white:'fffef6 fff6e1 f9dfb9',shiba:'ffcf7d f3a64b df853d',
 bear:'e2ad71 c48a57 a8683b',fur:'fff8dd ffe7ba f3ce99',cat:'f1c59c e3a778 c58962',denim:'8bb9c9 6a9cb7 527e99',
 eye:'3a241c 542c17 7e4623',leaf:'a6cf58 64ae46 387831',gold:'fff39d ffd64b f4a834',berry:'ffad99 f56456 df3f43'
};
draw('paints',Object.entries(gradientList).map(([k,v])=>grad(k,v,['bear','shiba','white','penguin','cat','gold','berry'].includes(k))).join('')+
 colors.map(c=>grad('ice-'+c.id,c.shade,true)).join('')+`
 <filter id="shadow" x="-40%" y="-50%" width="180%" height="215%"><feDropShadow dx="0" dy="5" stdDeviation="3.2" flood-color="#714223" flood-opacity=".25"/></filter>
 <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
 <pattern id="pulp" width="170" height="170" patternUnits="userSpaceOnUse"><rect width="170" height="170" filter="url(#grain)" opacity=".68"/></pattern>
 <radialGradient id="aura"><stop stop-color="#fffdd0"/><stop offset=".68" stop-color="#fffaa0" stop-opacity=".86"/><stop offset="1" stop-color="#fffad3" stop-opacity="0"/></radialGradient>
 <pattern id="waffle" width="24" height="20" patternUnits="userSpaceOnUse"><path d="M0 1L24 21M0 21L24 1" stroke="#ffdd85" stroke-width="3"/><path d="M0 0L24 20M0 20L24 0" stroke="#b66531" stroke-width="2.2"/></pattern>
 <pattern id="grainWood" width="250" height="52" patternUnits="userSpaceOnUse" fill="none" stroke="#91491c" stroke-width="2" opacity=".28">
 <path d="M0 7C37 8 52 1 92 5S140 16 200 8L250 7M47 23Q94 18 141 26M0 40Q38 34 91 42T195 40T250 40M160 18Q181 15 205 17M2 27L28 25M80 32L92 32M185 33Q200 24 218 31Q200 37 185 33Z"/></pattern>
 <g id="spark" stroke="#df8e31" stroke-width="2.6"><path d="M0-20Q3-3 15 0Q3 3 0 20Q-3 3-15 0Q-3-3 0-20" fill="#ffdf63"/></g>
 <path id="star" d="M-5-15Q0-25 5-15L9-8L17-7Q26-5 19 3L12 9L13 17Q15 26 4 20L0 18L-8 22Q-16 25-14 15L-13 8L-19 2Q-26-6-16-7L-8-9Z" stroke="#ca8133" stroke-width="3" fill="url(#gold)"/>
 <path id="heart" d="M0-8C-14-28-34-5 0 17C34-5 14-28 0-8Z" fill="url(#rose)" stroke="#a74936" stroke-width="3"/>
 <g id="bush" stroke="#7da875" stroke-width="3"><path d="M-104 0Q-115-32-84-33Q-83-68-49-55C-43-98 17-102 23-63Q53-81 65-48Q95-50 92-23Q119-17 105 0Z" fill="#bbd59a"/><path d="M-86-19Q-70-38-56-24M19-29Q26-44 42-39" fill="none" stroke="#dce8ae" stroke-width="7"/></g>
 <g id="tree" stroke-width="3.2"><path d="M-17 0Q-6-38-15-63L-39-87L-30-93L-6-75L0-120L12-120L8-62L37-85L43-76L11-43L19 0" fill="#c69d66" stroke="#9d7851"/><path d="M-18-80C-113-48-113-155-76-163C-82-192-59-215-41-210C-31-263 48-246 53-201Q95-190 81-148C127-104 60-43 18-79Q-2-59-18-80" fill="url(#treeFill)" stroke="#689c67"/><path d="M-61-167Q-58-192-37-192M-17-211Q-3-226 14-217M26-135Q37-147 47-141M-30-120L-40-127" stroke="#d6e599" stroke-width="9" fill="none"/></g>
 <g id="tuft" fill="none" stroke="#8daf5c" stroke-width="3.5"><path d="M-12 0Q-14-8-21-12M-5-3Q-5-20-10-20M3-2Q8-17 16-17M13 0L18-5"/></g>
 <g id="flower" stroke="none"><path d="M-2 14Q-2 25-21 12Q-11 9-2 14M3 13Q11 3 18 6Q18 16 3 18" fill="#87ad58"/>${arr(6,i=>el(0,-9,6,9,'#fffbe9',`transform="rotate(${60*i})"`))}${el(0,0,6.5,6.5,'#ffba45')}</g>
 <g id="cloud"><path d="M-108 0Q-116-24-84-27Q-82-60-44-50C-43-112 54-106 54-48Q89-61 96-27Q132-21 119-2Q19 5-108 0" fill="#fffefa" stroke="#f5e5c6" stroke-width="2.6"/></g>
 <g id="fence" stroke="#d3b381" stroke-width="2.7"><rect x="-12" y="-49" width="225" height="17" fill="#f5dfad"/>${arr(5,i=>path(`M${i*46} 0v-57l11-12 11 12v57Z`,'#ffedc8'))}</g>
 <g id="bolt"><circle r="5.5" fill="#ab6f40" stroke="#814922" stroke-width="2"/><path d="M-2 1L2-1" stroke="#f7ca85" stroke-width="2"/></g>`);
function meadow(w,h,extra){
 const ground=mini?596:h*.565;
 draw('land',rect(-2200,-2000,w+4400,ground+2200,0,'url(#sky)',none)+
 g(0,ground,`
  <g opacity=".9">${use('cloud',-8,-225,1.24)}${use('cloud',w*.576,-282,.72)}${use('cloud',w*.823,-275,.93)}${use('cloud',w-7,-193,.8)}</g>
  <path d="M-2200-10H-160Q100-136 386-44Q716-144 1119-52Q1460-147 ${w+260}-37H3000V3000H-2200" fill="#e3ebbb" stroke="none"/>
  <path d="M-2200 0H-180Q169-88 398-21Q716-106 1250 5Q1470-82 ${w+340} 5H3000V3000H-2200" fill="url(#hill)" stroke="none"/>
  ${use('tree',30,8,.83)}${use('tree',w-16,0,1.05)}${use('tree',w-125,-20,.55)}
  ${use('bush',10,15,.88)}${use('bush',w-143,2,.6)}${use('bush',w+20,12,.91)}${use('bush',w*.64,-4,.71)}
  ${use('fence',-63,26,.86)}${use('fence',w-170,22,.9)}
  <path d="M-2200 35H-160Q500-53 935-9Q1210-32 ${w+160} 31H3400V3000H-2200" fill="url(#grass)" stroke="#a4c573" stroke-width="3"/>
  <path d="M-130 107Q217 60 595 99T1350 95T1800 117V2000H-130" fill="#f2efa5" opacity=".17" stroke="none"/>
  ${[[53,134,.87],[209,171,.6],[437,157,.7],[882,80,.58],[1100,142,.5],[1350,144,.62],[1572,110,.74],[25,279,.6],[1555,315,.91],[155,253,.66],[1410,295,.75],[88,76,.52]].map(a=>use('tuft',...a)).join('')}
  ${[[28,178,.97],[64,196,.63],[113,160,.7],[1578,163,.74],[1554,143,1],[1540,191,.6],[1549,261,1.05],[1581,277,.65],[52,318,.87],[865,139,.66],[909,125,.45],[1361,103,.43],[1260,145,.65],[175,166,.46]].map(a=>use('flower',...a)).join('')}
  ${arr(75,i=>el((i*137+86)%w,35+((i*71)%Math.floor(h*.42)),2+(i%5),1.8,i%3?'#f3f4bc':'#92bf6b',none+' opacity=".7"'))}
 `));
 draw('paper',rect(-500,-500,w+1000,h+1000,0,'url(#pulp)',none+' opacity=".106" ')+rect(13,13-extra,w-26,h+extra*2-26,29,'none','stroke="#926838" stroke-dasharray="9 11" stroke-width="2.6" opacity=".42"'));
}


// 每張食材圖約 80 × 80
const leaf=`<path d="M0 0Q3-22 26-17Q21 4 0 0Z" fill="url(#leaf)" stroke="#427431"/><path d="M2-1L16-11" stroke="#518039" stroke-width="2"/>`;
const glint=`<path d="M-22 0Q-22-9-14-13" fill="none" stroke="#fff9de" stroke-width="6" opacity=".67"/>`;
const sprout=`<path d="M-1-14Q3-30-6-36" fill="none" stroke-width="5"/>${g(0,-23,leaf,.89)}`;
const fruitArt={
 strawberry:`<path d="M-31-4C-32-29-5-35 3-28C26-33 38-12 25 11C14 31 2 40-8 32Q-29 15-31-4" fill="url(#berry)" stroke="#a7382c"/>
 <path d="M0-26Q-8-33-16-34L-12-26Q-25-29-31-19Q-20-17-12-19L-13-10L0-19Q7-10 18-12L12-21L27-21Q20-32 7-28L9-36L0-26" fill="url(#leaf)" stroke="#3f6d29" stroke-width="2.8"/>
 ${[[-21,-6],[-9,-3],[4,-7],[18,-4],[-14,8],[0,6],[12,9],[-6,19],[4,21]].map(([x,y])=>el(x,y,1.8,2.9,'#ffe39a',none)).join('')}`,
 tomato:`<path d="M-5-22C-41-35-49 26-9 31C36 41 53-24 10-24Z" fill="url(#berry)" stroke="#a73924"/>${glint}<path d="M-4-25L-20-32L-14-22L-29-16L-9-17L-5-7L3-18L20-12L14-20L24-26L2-25L3-36L-3-35Z" fill="url(#leaf)" stroke="#477023" stroke-width="2.5"/>`,
 apple:`<path d="M0-21C-33-40-45 5-21 29Q-12 37 0 32Q12 37 21 29C46 1 27-39 0-21" fill="url(#berry)" stroke="#9e312c"/>${sprout}${glint}`,
 carrot:`<g transform="rotate(39)"><path d="M-5-18C-30-27-21-43-13-36L-6-30C-12-48 8-48 5-31Q16-43 19-35Q23-26 4-17" stroke="#437331" fill="url(#leaf)"/>
 <path d="M-20-10C-20-29 22-30 20-9Q17 13 4 42Q0 48-5 41Q-18 15-20-10Z" fill="url(#ice-orange)" stroke="#ab4a1d"/><path d="M-18-4L-7-2M15 6L7 8M-11 17L-4 18M6 29L2 30" fill="none" stroke="#c26424"/><path d="M-12-12L-8-15" stroke="#ffdd93" stroke-width="5"/></g>`,
 orange:`${el(0,5,31,30,'url(#ice-orange)','stroke="#bd5a1f"')}${sprout}${glint}<path d="M15 15h1M10 22h.1M20 9h.1" stroke="#d77620"/>`,
 pumpkin:`<path d="M-6-13Q-13-33 5-36L9-30Q2-23 6-15" fill="url(#leaf)" stroke="#517332"/>
 ${[-20,20,-11,11,0].map(i=>el(i,4,15,29-Math.abs(i)*.24,'url(#ice-orange)','stroke="#b8501e" stroke-width="3"')).join('')}`,
 banana:`<path d="M-32 10Q12 14 13-24L12-33L20-35L23-23C50 15 1 49-35 19Z" fill="url(#gold)" stroke="#925223"/>
 <path d="M-27 16Q9 30 25-10" fill="none" stroke="#d48421" stroke-width="3"/><path d="M-21 14Q4 16 14-2" fill="none" stroke="#fff49a" stroke-width="4"/><path d="M13-32L19-34M-33 13L-35 17" stroke-width="6"/>`,
 corn:`<g transform="rotate(32)">${el(0,-3,20,35,'url(#ice-yellow)','stroke="#a96820"')}<path d="M-16-20H16M-19-9H19M-19 2H19M-6-35V17M6-35V17" stroke="#d88f2f" stroke-width="2.4"/><path d="M0 37Q-26 24-26-7Q-3 3 0 18Q10 0 26-6Q21 32 0 37" fill="url(#leaf)" stroke="#45722a"/></g>`,
 lemon:`<g transform="rotate(43)"><path d="M-6-30Q1-45 7-32C35-24 32 19 8 30Q0 41-6 31C-32 25-34-22-6-30" fill="url(#ice-yellow)" stroke="#bd781f"/>${g(-1,-23,leaf,.95)}${g(4,-3,glint,.82)}<path d="M12 12h1M7 18h.1" stroke="#e3a22a"/></g>`,
 broccoli:`<path d="M-13 31Q-8 17-26 0L-17-7L-4 5V-18H6L5 5L22-8L25 3Q11 13 12 31Q0 37-13 31" fill="#b2d566" stroke="#56762f"/>
 <path d="M-3-31Q-19-39-21-22C-45-27-42 12-19 6Q-8 17 3 7Q14 14 21 5C45 7 40-24 24-21Q19-37-3-31Z" fill="url(#leaf)" stroke="#3f6a28"/><path d="M-13-15Q-8-26 4-21M16-10L20-11M-28-9L-27-10" stroke="#bdde7b" fill="none"/>`,
 avocado:`<g transform="rotate(25)"><path d="M-17-19C-11-45 14-40 18-18Q20-9 28 9C36 48-40 45-27 6Q-20-8-17-19" fill="#86c75a" stroke="#407638" stroke-width="5"/>
 ${el(0,7,20,21,'#cee77c',none)}${el(0,10,13,13,'url(#ice-brown)','stroke="#784321"')}${el(-4,6,3.5,3,'#ffd491',none)}</g>`,
 kiwi:`${el(0,1,32,32,'url(#ice-green)','stroke="#895733" stroke-width="5"')}${el(0,1,10,13,'#f5efbc',none)}${arr(14,i=>el(0,-18,1.45,3,'#57412d',none+` transform="rotate(${i*360/14} 0 1)"`))}`,
 grape:`<path d="M-6-16Q7-31-4-38" stroke-width="5" fill="none"/>${g(0,-21,leaf,1.17)}
 ${[[5,21],[-6,28],[15,9],[-15,12],[1,12],[-20,-4],[20,-7],[-1,-4],[-9,-17],[9,-18]].map(([x,y])=>g(x,y,el(0,0,11,11,'url(#ice-purple)','stroke="#663680" stroke-width="2.7"')+el(-3,-4,3.2,2.4,'#ead0f4',none))).join('')}`,
 eggplant:`<path d="M-28 30C-49 8-14-4-9-17C0-38 31-26 26-7Q6 44-28 30" stroke="#552f71" fill="url(#ice-purple)"/>
 <path d="M-9-17L4-17L5-7L16-15L27-9Q31-22 20-27L26-33L20-37L12-28Q-5-32-9-17Z" fill="url(#leaf)" stroke="#487431"/><path d="M-22 13L-11 3" stroke="#ebceff" stroke-width="6"/>`,
 blueberry:`${g(3,-16,leaf,1.2)}${[[-13,-7],[15,3],[-5,16]].map(([x,y])=>g(x,y,el(0,0,19,19,'url(#ice-purple)','stroke="#543670"')+path('M-10-9L-4-7L2-12L2-5L8-2L1 0L-3 5L-5-2L-12-3Z','#694593',none)+el(-11,5,3,2,'#e7caf8',none))).join('')}`,
 chocolate:`<g transform="rotate(32)">${rect(-24,-32,49,67,3,'#7b4329')}${arr(6,i=>g(-21+i%2*22,-30+Math.floor(i/2)*21,rect(0,0,20,19,2,'url(#ice-brown)','stroke-width="2.2"')+path('M4 14V4H15','none','stroke="#dfa07c" stroke-width="2"')))}</g>`,
 walnut:`<g transform="rotate(25)"><path d="M-1-34C-37-26-39 32-2 34C35 38 43-13-1-34" fill="url(#ice-brown)"/><path d="M-1-32Q7 5-2 33M-16-12L-19 1L-12 14M13-10Q21-4 12 7L18 15" stroke="#6a3722" fill="none"/><path d="M-9-17L-12-7M10-18L15-14M-10 21L-7 25" stroke="#e5a779"/></g>`,
 pudding:`${el(0,22,37,10,'url(#white)','stroke-width="3"')}<path d="M-23-19L-30 17C-30 31 30 31 30 17L23-19Z" fill="#d69a5f"/>
 <path d="M-24-20C-21-33 21-33 24-20L27-7Q21-3 16-7Q13 6 6-1L4-7Q-10-4-14-10Q-23 2-26-8Z" fill="url(#ice-brown)" stroke-width="3"/><path d="M-13-19Q-9-23 1-22" fill="none" stroke="#f1b891"/>`,
 peach:`<path d="M0-20C-32-42-56 14 0 34C52 16 36-39 0-20" fill="url(#ice-pink)" stroke="#be5e67"/><path d="M-2-20Q12 0-9 24" fill="none" stroke="#db7688" stroke-width="3"/>${g(-2,-19,leaf,1.13)}${glint}`,
 dragonfruit:`<g transform="rotate(30)"><path d="M-12-21L-16-36L-2-29L6-39L8-24Q18-31 20-30L17-18" fill="url(#leaf)" stroke="#4c832c"/><path d="M-25-1Q-23-34 10-22Q24-17 25 1L31 0L27 14Q23 34 0 34Q-23 34-26 18L-32 5L-24 8L-31-8Z" fill="url(#ice-pink)" stroke="#bc3765"/><path d="M-9-11L-5-1L1-6M7 9L12 15L18 6M-17 12L-11 21L-5 13" fill="none" stroke="#d94272" stroke-width="3.6"/></g>`,
 sakura_cookie:`<path d="M0-23C19-51 33-21 23-13C49-12 39 17 23 14C33 38 7 40 0 25C-13 44-35 31-24 14C-44 15-47-14-23-12C-31-30-10-44 0-23" fill="url(#ice-pink)" stroke="#bc5c70"/>${arr(5,i=>el(0,-14,2.5,6,'#fff0da',none+` transform="rotate(${i*72})"`))}${el(0,0,6,6,'#ffcd53','stroke="#ce7840" stroke-width="2"')}`,
 milk:`<path d="M-24-28L-18 27Q0 36 18 27L24-28Z" fill="#e4f7f8" stroke="#577884"/><path d="M-19-15L-14 24Q0 31 14 24L19-15Z" fill="white" stroke="#adbbc4" stroke-width="2"/>${el(0,-28,24,6,'#e1eff2','stroke="#577884" stroke-width="3"')}${el(0,-15,19,4,'#fffdf1','stroke="#c4c8cd" stroke-width="1.7"')}<path d="M-12-5L-10 11" stroke="#e6eef3"/>`,
 coconut:`<g transform="rotate(-18)">${el(0,4,34,28,'url(#ice-brown)')}${el(0,-4,34,23,'#fffefa','stroke="#694027" stroke-width="4"')}${el(0,-4,21,12,'url(#white)','stroke="#e0cda8" stroke-width="3"')}</g>`,
 onigiri:`<path d="M-12-27Q0-40 13-26Q35 0 34 19Q34 34 0 31Q-37 33-34 16Q-31-3-12-27" fill="url(#ice-white)" stroke="#86674d"/>
 ${rect(-13,5,26,26,3,'#405146','stroke="#44392f" stroke-width="2.8"')}<path d="M-11-11L-14-7M6-16L10-12M18 0L20 4M-22 10L-21 8" stroke="#decfb3" stroke-width="3.5"/>`
};
$('paints').insertAdjacentHTML('beforeend',pool.map(f=>`<g id="food-${f.id}" stroke-width="3.7">${fruitArt[f.id]}</g>`).join(''));
const foodIcon=(f,x,y,s)=>use('food-'+f.id,x,y,s);


// 餐車與服務窗
const star=(x,y,s=1,r=0)=>use('star',x,y,s,r);
const waffle=`
 <path d="M-40 0Q-43-6-36-11Q-3-22 35-12Q42-9 40 0L5 95Q0 102-5 95Z" fill="url(#cone)"/>
 <path d="M-38 2Q0 16 38 2L4 94Q0 101-4 94Z" fill="url(#waffle)" stroke-width="3.5"/>
 <ellipse cy="-5" rx="40" ry="12" fill="#efad53"/>
 <ellipse cy="-5" rx="34" ry="8" fill="#b96932" stroke="#ffd980" stroke-width="3"/>
 <path d="M-34 2Q-9 12 31 3" stroke="#ffe093" stroke-width="3" fill="none"/>`;
function scoop(id){
 const c=color(id);
 return `<g stroke="${c.ink}" stroke-width="2.8">
 <path d="M-42 1Q-41-20-29-28Q-14-41 7-37Q31-35 40-12L43 1Q50 6 44 12Q39 18 30 16Q22 23 11 19Q-1 25-13 20Q-24 24-31 17Q-47 18-46 10Q-51 5-42 1" fill="url(#ice-${id})"/>
 <path d="M-41 1Q-33 8-25 5Q-20 13-7 10M12 11Q20 12 26 7Q35 8 40 2" fill="none" opacity=".43" stroke-width="2.3"/>
 <path d="M-30-16Q-25-26-15-27M-7-30L-3-30" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>
 <path d="M7-17l7-2M-15-6l4-1M21-3l5-2" opacity=".46" stroke-width="2.5" fill="none"/></g>`;
}

// 餐車、店長、顧客共用的顏料與繪圖零件
const paperShades={
 snow:'fffef8 fff8e8 f8e4c3',honey:'ffdb8a f8b75f e28c3d',toastFur:'ecc08b d49962 b67542',
 cocoa:'514454 3e3941 302932',seal:'697684 3d4958 273140',vanilla:'fffceb fff3d4 f1d098',
 cinnamon:'ffbd80 ed9856 cf633f',peony:'ffb4a5 f38479 df6158',aqua:'b4ebd7 77cfbd 55ad9f',
 dashGlass:'769aa1 9cc4c3 d6e9da',polish:'f7fffd fffdf4 bec9c6 888f92 fbf7de',
 biscuit:'ffe4b6 efb977 ca8247',ocean:'8fc5da 659fbe 467a9d',mouth:'773f30 5d2a22',
 brass:'fff2a7 f9c052 cb7430',awning:'ffbfa9 ff9382 f17566',vintage:'fff8dd fff0cb f1c485',
 sherbet:'eaffde a7e8cb 76c6a8',wheelWell:'4f3b37 3b2d29 695043',cabinet:'915936 c8874f f6cf91'
};
$('paints').insertAdjacentHTML('beforeend',Object.entries(paperShades).map(([id,v])=>
 grad(id,v,['snow','honey','toastFur','seal','cocoa','cinnamon','vanilla'].includes(id))).join('')+`
 <pattern id="apronCloth" width="19" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
  <rect width="19" height="16" fill="#fff1cc" stroke="none"/><rect width="9.2" height="16" fill="#f59879" stroke="none"/>
 </pattern>
 <pattern id="checkCloth" width="16" height="16" patternUnits="userSpaceOnUse">
  <rect width="16" height="16" fill="#bbebcd" stroke="none"/><path d="M4 0V16M0 4H16" opacity=".47" fill="none" stroke="#379889" stroke-width="8" stroke-linecap="butt"/>
 </pattern>
 <radialGradient id="flush"><stop stop-color="#ff7e6d" stop-opacity=".78"/><stop offset="1" stop-color="#ff9a81" stop-opacity=".18"/></radialGradient>
 <g id="petal" stroke="#b67933" stroke-width="2">
  ${arr(6,i=>el(0,-8,5,8,'#fffbed',`transform="rotate(${i*60})"`))}
  ${el(0,0,6,6,'url(#gold)')}
 </g>
 <g id="rivet">${el(0,0,5,5,'url(#brass)','stroke-width="2.2"')}${el(-1,-1.4,1.8,1.5,'#fff7cb',none)}</g>
`);
const ink=(d,f,w=4,c='#5d3926')=>path(d,f,`stroke="${c}" stroke-width="${w}"`);
const line=(d,c='#694027',w=3,opacity=1)=>path(d,'none',`stroke="${c}" stroke-width="${w}" opacity="${opacity}"`);
const U=k=>'url(#'+k+')';
function eye(x,y,r=8,h=10){
 return g(x,y,el(0,0,r,h,U('eye'),'stroke-width="1.9" stroke="#47281c"')+
  el(-r*.31,-h*.38,r*.29,r*.29,'#fffdf1',none)+el(r*.32,h*.36,r*.145,r*.145,'#ffda9e',none));
}
function expression(x1,x2,y,r=8,h=10){
 return `<g class="looking">${eye(x1,y,r,h)}${eye(x2,y,r,h)}</g>
  <g class="blinking">${[x1,x2].map(x=>g(x,y,line('M-8 0Q0 4 8 0','#553121',3.8))).join('')}</g>
  <g class="grinning">${[x1,x2].map(x=>g(x,y,line('M-9 4Q-1-10 9 3','#532f20',4.9))).join('')}</g>`;
}
function blush(l,r,y,w=15){
 return [l,r].map(x=>el(x,y,w,w*.61,U('flush'),none)+g(x,y,line('M-5-2l-2 4M1-2l-2 4M7-2l-2 4','#eb786a',2.1,.58))).join('');
}
// 以左側車頭、右側服務窗的三分之四視角繪製。
function tire(x,y,trim){
 return g(x,y,`
  ${el(-9,0,61,62,'#403431','stroke-width="4.7"')}
  ${el(1,0,57,62,U('tire'),'stroke="#432c24" stroke-width="4.6"')}
  ${el(2,0,49,54,'none','stroke="#a47c59" stroke-width="2.8" opacity=".48" stroke-dasharray="4 12"')}
  ${el(3,0,39,43,'#392b27','stroke-width="3.2"')}
  ${el(3,0,34,38,U('polish'),'stroke="#50332b" stroke-width="3.3"')}
  ${el(4,0,26,30,U(trim),'stroke="#79624c" stroke-width="2.8"')}
  ${el(5,0,15,18,U('polish'),'stroke-width="2.7"')}
  ${line('M-17-24Q-6-35 7-34M-2-10L3-13','#fffef3',4.6)}
  ${ink('M-80 2C-77-99 73-110 77-6Q77 5 62 6C56-84-57-77-63 7Q-79 11-80 2Z',U(trim),4.4)}
  ${line('M-71-10Q-59-63-16-67','#fff8dc',5.4,.69)}
 `);
}
function chromeLamp(x,y){
 return g(x,y,el(0,0,22,26,U('polish'))+el(-1,0,16.5,20,U('gold'),'stroke-width="2.7"')+
 el(-4,-3,11,13,'#fffaca',none)+el(-8,-8,6,7,'white',none)+
 el(-1,39,8.6,9.8,U('ice-orange'),'stroke-width="3.4"')+el(-3,36,2.4,2.9,'#fff9b8',none));
}
function bakeryWindow(){
 return `
 <path d="M382 220H841V493H382Z" fill="url(#biscuit)"/>
 ${rect(396,235,431,254,8,U('cabinet'),'stroke-width="4.4"')}
 ${arr(9,i=>line(`M${412+i*48} 260V423`,'#885331',2.5,.5))}
 <path d="M397 262H824V294Q791 310 767 292Q735 309 718 293Q688 309 661 292Q638 306 603 293Q572 309 548 292Q513 310 495 294Q464 308 441 292Q419 304 397 299" fill="#6a392c" opacity=".27" stroke="none"/>
 ${rect(398,407,427,77,0,'#c7dfc3',none)}
 ${arr(10,i=>line(`M${425+i*43} 407V486`,'#83ad99',2))}
 ${line('M399 444H824M398 407H824','#88a890',2.5)}
 ${arr(3,i=>g(422+36*i,368,rect(-13,-34,26,34,6,'#fff4dc','stroke-width="2.6"')+rect(-14,-39,28,9,3,U(['aqua','peony','gold'][i]),'stroke-width="2.6"')+el(0,-15,7.6,8.1,['#f4c67d','#eba38a','#deb695'][i],none)+line('M-7-26H1','#fffefd',3)))}
 ${rect(398,369,121,12,3,U('wood'),'stroke-width="3.1"')}
 ${line('M401 353L442 254M826 348L865 253','#663c27',11)}
 ${line('M401 353L442 254M826 348L865 253','#e6ad6d',5)}
 ${use('bolt',401,352,.92)}${use('bolt',826,347,.92)}
 `;
}
function canopy(){
 const n=10;
 return `<g ${soft}>
 ${ink('M380 201L384 249L438 248L413 205Z','#b35b48')}
 ${arr(n,i=>{
  const a=381+i*44,b=403+i*46.6;
  const odd=i%2;
  return ink(`M${a} 196h44L${b+46.6} 242H${b}Z`,U(odd?'paperFill':'awning'),2.5,'#af6947')+
   ink(`M${b} 242h46.6v4c0 33-46.6 33-46.6 0Z`,U(odd?'cream':'stripe'),3.6)+
   line(`M${b+5} 248h36`,'#fff7d4',3.6,.68);
 })}
 ${line('M403 242L381 196H821L869 242Z','#653a25',4.2)}
 ${line('M394 203H817','#ffefcf',4,.58)}
 </g>`;
}
function roofBadge(){
 return `<g transform="translate(241 210) rotate(-13)" ${soft}>
 ${g(0,1,waffle,.47)}
 ${g(-17,-3,scoop('pink'),.63)}
 ${g(17,-6,scoop('green'),.64)}
 ${g(-3,-29,scoop('yellow'),.64)}
 ${el(4,-53,9,9,U('berry'),'stroke-width="2.9"')}
 ${line('M6-59Q8-71 18-71','#734129',3)}
 ${use('spark',-57,-6,.76)}${star(58,5,.72,18)}
 ${use('spark',41,-31,.48)}${star(-42,22,.43,-20)}
 </g>`;
}
// 企鵝用連續的身形輪廓。右翅和勺柄是同一個活動組件。
function chef(){
 const tool=`<g transform="translate(103 -60) rotate(23)" stroke="#543527">
  ${rect(-5,-61,10,66,4,U('polish'),'stroke-width="3.1"')}
  ${ink('M-7-18Q-12 15-6 23Q1 30 8 22Q10 5 8-18Z',U('wood'),3.4)}
  ${line('M-4-12V12','#ffe2a7',3.5)}
  ${rect(-9,-24,19,9,3,U('polish'),'stroke-width="2.8"')}
  <g transform="translate(0 -67) rotate(7)">
   ${ink('M-21 6C-23-20-4-32 13-21C30-11 21 23 2 26Q-17 28-21 6Z',U('polish'),3.6)}
   ${el(-4,-2,18,22,U('scoopMetal'),'stroke-width="3.3" stroke="#5b5046"')}
   ${line('M-16-6C-13-19-3-22 3-19M-8 15Q4 18 8 7','#f9ffff',4.2)}
   ${line('M-15 4Q-1 2 4-13','#828b91',2.4)}
  </g>
 </g>`;
 const right=`<g id="ladleArm">
  ${ink('M44-77Q68-56 90-75C114-94 128-75 115-49Q98-16 50-24Z',U('seal'),4.6,'#452e26')}
  ${tool}
  ${ink('M78-57C94-73 108-72 113-65C120-52 101-37 79-36',U('seal'),3.8,'#442d24')}
  ${line('M92-60Q100-65 106-62','#a3acb4',3.2,.55)}
  <g id="spoonLight" opacity="0">${use('spark',156,-146,.75,6)}${use('spark',171,-129,.42,-10)}</g>
 </g>`;
 const body=`
 ${ink('M-78 12Q-83-30-63-76C-100-138-62-196 0-196C62-196 97-134 62-75Q83-41 75 12Z',U('seal'),4.8,'#452e26')}
 ${path('M-47-92C-59-126-32-163-4-146Q8-139 13-130C30-167 70-145 68-110Q68-88 49-76C61-40 64-11 53 10H-48Q-62-40-35-75Q-42-80-47-92Z',U('snow'),none)}
 ${line('M-62-132Q-58-159-38-169','#bcc6cc',5,.36)}
 ${expression(-13,44,-111,8,10.4)}
 ${blush(-30,56,-94,13)}
 <g transform="translate(16 -98)">
  ${ink('M-18 0Q-3 22 17 1Z','#e67a25',3.5,'#763c1d')}
  ${ink('M-18-1Q-4-20 17-5Q24 0 10 3Q-4 7-18 1Z',U('gold'),3.1,'#69351b')}
  ${line('M-10-3L-4-6','#fff4b7',3.5)}
 </g>
 <g transform="translate(-20 -174) rotate(-12)">
  ${ink('M-38 0Q-43-8-44-26Q-24-38 3-40Q18-36 37-24L34-2Q-4-11-38 0Z',U('snow'),3.8)}
  ${ink('M-39 0L-41-14Q-10-26 36-14L35-1Q-7-10-39 0Z',U('peony'),3)}
  ${line('M-31-21L-14-26','#e9c898',2.4)}
  ${use('petal',-24,-10,.77)}
 </g>
 ${ink('M-52-72Q-46-80-40-74L-29-47Q2-41 40-49L46-76Q51-80 57-74L53-41Q64-19 64 12H-62Q-62-16-45-43Z',U('apronCloth'),3.6)}
 ${line('M-41-44Q-12-31 50-44','#ffefc7',6)}
 ${line('M-42-43Q-9-31 50-44','#975334',2.1)}
 ${use('rivet',-37,-44,1.2)}${use('rivet',46,-46,1.2)}
 ${ink('M-14-28H24Q25-4 6-4Q-14-5-14-28',U('aqua'),2.7)}
 ${use('heart',5,-17,.47)}
 ${ink('M-51-69C-78-68-102-36-93-9C-89 7-69 4-57-10Q-38-34-44-56',U('seal'),4.1,'#452e26')}
 ${line('M-81-35Q-76-51-63-56','#94a9b6',4,.53)}
 `;
 return `<g id="chefPose">${right}${body}</g>`;
}
function stand(){
 return `<g transform="translate(748 394)">
 ${el(1,84,69,10,'#875334',none+' opacity=".29"')}
 ${ink('M-58 42V81L-46 86L-36 80V49H38V80L54 78V37Z',U('shelf'))}
 ${ink('M-63 38L-47 27H46L62 36V48L-63 51Z',U('toast'),3.7)}
 ${el(1,35,38,6,'#7d4d2f','stroke-width="2.8"')}
 </g>
 <g id="stack" role="button" aria-label="甜筒，取下最上面一球" tabindex="0" transform="translate(748 391)"></g>
 <g transform="translate(748 394)" class="decor">
 ${rect(-62,39,124,14,3,U('wood'),'stroke-width="3.1"')}
 ${rect(-61,52,17,35,3,U('wood'),'stroke-width="3"')}
 ${rect(44,52,17,31,3,U('wood'),'stroke-width="3"')}
 ${use('bolt',-51,46,.67)}${use('bolt',52,46,.67)}
 </g>`;
}

function buildVan(){
 const shell=`
 ${el(449,617,394,38,'#55743f',none+' opacity=".27"')}
 ${el(444,620,322,19,'#567346',none+' opacity=".21"')}
 ${el(143,585,49,55,U('wheelWell'))}
 ${ink('M97 539L803 517V579L280 606L104 584Z','#46352c')}
 ${ink('M61 549L66 484Q67 452 108 417L139 274Q157 190 255 181L736 172Q842 169 844 260L850 533Q852 559 827 563L266 605L79 578Q60 575 61 549Z',U('vintage'),5)}
 ${ink('M268 489L293 405L322 274L845 266L850 531Q851 554 836 561L264 604Z',U('vanilla'),3.2)}
 ${path('M268 478L846 427L847 471L267 527Z',U('aqua'),none)}
 ${path('M267 526L847 469L847 510L266 566Z',U('rose'),none)}
 ${path('M267 566L847 509V525L266 580Z','#ffdc70',none)}
 ${ink('M265 578L849 525L847 551Q845 560 832 562L264 605Z',U('biscuit'),3.5)}
 ${path('M265 578L849 525L847 551Q845 560 832 562L264 605Z',U('grainWood'),none)}
 ${line('M403 482V595M412 484V585','#8b5b3b',3.2)}
 ${line('M426 568L628 550','#bf8556',2.5)}
 ${arr(3,i=>line(`M570 ${516+i*7}l45 -4`,'#ac624a',3.1))}
 ${rect(818,525,45,32,10,U('polish'))}
 ${line('M830 534H852','#fff9dd',4)}
 ${rect(821,488,20,28,7,U('stripe'),'stroke-width="3"')}
 `;
 const roof=`
 ${ink('M121 275C128 207 174 167 255 165Q496 157 739 165Q819 165 840 233L841 270L326 282Z',U('vanilla'),4.8)}
 ${line('M136 261Q157 177 253 176L716 175M143 264L309 270','#c19a62',3,.82).replace('<path','<path stroke-dasharray="9 9"')}
 ${line('M315 279C320 209 367 170 419 163','#8a5837',3.4)}
 ${line('M327 271Q332 228 359 205','#d2a96b',3).replace('<path','<path stroke-dasharray="7 8"')}
 ${line('M154 243Q165 219 182 211','#fffaf0',8,.85)}
 ${roofBadge()}
 `;
 const cabin=`
 ${ink('M113 367L98 359Q81 355 83 377L84 397Q85 412 105 405Z',U('polish'),3.6)}
 ${ink('M149 292Q152 285 166 285L293 290Q309 291 304 311L281 415L118 405Z',U('dashGlass'),5.2)}
 ${ink('M226 288L234 288L204 411L193 410Z',U('vanilla'),3.3)}
 ${path('M155 389L241 294H270L171 406L134 402ZM194 401L283 296H296L208 404Z','white',none+' opacity=".27"')}
 ${line('M152 326L158 301H200','#faffef',5.5,.75)}
 ${ink('M230 407Q241 372 268 375L286 381L280 414Z','#af8c74',3.2)}
 ${line('M241 404Q254 390 274 404','#695144',6)}
 ${ink('M336 295Q338 287 349 287H370Q378 287 378 300V405L308 412L309 401Z',U('dashGlass'),4.3)}
 ${path('M318 380L374 308V341L311 402Z','#fff',none+' opacity=".28"')}
 ${ink('M342 401Q346 370 377 376V405L342 408Z','#b99274',3)}
 ${line('M305 421L379 415L381 509Q350 508 286 535L287 479Q289 454 305 421Z','#a87347',2.7)}
 ${rect(338,432,33,10,5,U('polish'),'stroke-width="3.1"')}
 ${line('M291 425L322 399','#594437',11)}
 ${line('M291 425L322 399','#b8afa0',5)}
 ${rect(311,366,31,46,10,U('polish'))}
 ${rect(316,372,14,26,5,'#f6f0d8',none)}
 ${ink('M107 413Q196 416 289 424Q265 447 266 491L64 476Q67 448 107 413Z',U('vanilla'),4)}
 ${line('M89 461Q105 434 139 428M240 473Q245 455 257 445','#fffdf1',7,.9)}
 ${ink('M64 473L267 491L266 584L61 562Z',U('cream'),3.5)}
 ${ink('M63 516L267 534L266 585L61 561Z',U('aqua'),2.5,'#618677')}
 ${chromeLamp(94,510)}${chromeLamp(234,523)}
 <g transform="translate(126 494) skewY(5)">
 ${rect(0,0,77,72,17,U('polish'))}
 ${rect(6,6,65,60,13,'#5e4b41','stroke-width="2.2"')}
 ${arr(5,i=>rect(10,12+i*10.5,57,5.4,2.7,'#d7c8ad',none))}
 </g>
 ${ink('M56 551Q125 569 268 578Q281 579 279 598Q276 612 259 611Q125 605 55 583Q45 580 46 565Q46 553 56 551Z',U('polish'),4.2)}
 ${line('M62 558Q147 578 261 585','#fffff1',4)}
 <g transform="translate(118 571) rotate(8)">
 ${rect(0,0,84,31,6,U('label'),'stroke-width="3"')}
 ${use('heart',42,16,.69)}
 ${use('bolt',10,15,.53)}${use('bolt',74,15,.53)}
 </g>
 ${rect(300,470,29,13,6,U('ice-orange'),'stroke-width="3"')}
 ${tire(348,597,'peony')+tire(724,570,'aqua')}
 `;
 const sill=`
 ${ink('M373 483L849 464L877 476V497L414 521L373 508Z',U('biscuit'),4.3)}
 ${ink('M374 483L849 463L877 476L416 500Z','#ffdda2',3.6)}
 ${ink('M416 500L877 476V497L414 521Z',U('grainWood'),3)}
 ${line('M424 504L864 481','#ffde9e',3,.9)}
 ${use('bolt',429,510,.62)}${use('bolt',858,488,.62)}
 <g transform="translate(431 470) scale(.81)">
 ${el(0,18,34,7,'#946133',none+' opacity=".33"')}
 ${ink('M-29-17L-23 14Q-1 27 24 13L29-17Z',U('cream'),3.8)}
 ${el(0,-17,29,8,U('biscuit'))}
 ${el(0,-17,22,4,'#9e6739',none)}
 ${use('heart',0,1,.61)}
 </g>`;
 draw('van',shell+roof+cabin+bakeryWindow()+
  g(537,479,button('chef','企鵝店長，提示需要的顏色',chef()+rect(-104,-213,257,227,46,'transparent',hit)),.923)+
  sill+canopy()+stand());
}


// 四個客人都有自己的輪廓、花紋與配件。局部座標的 (0,0) 是雙腳著地點。
const names={dog:'柴犬',rabbit:'小兔子',bear:'小熊',cat:'小貓咪'};
const species={
 dog:{fur:'honey',headY:-165,top:266,scale:1.015,mouth:[-13,26],shoulder:40},
 rabbit:{fur:'snow',headY:-168,top:333,scale:.885,mouth:[-10,24],shoulder:39},
 bear:{fur:'toastFur',headY:-165,top:251,scale:1.035,mouth:[-13,26],shoulder:44},
 cat:{fur:'snow',headY:-166,top:262,scale:1,mouth:[-10,24],shoulder:40}
};
function snout(x,y,s,dark,laugh){
 const tongue=ink('M-13 9Q-3 15 0 8Q5 15 15 8C13 32-10 34-13 9Z',U('mouth'),2.9,'#542917')+
  path('M-7 20Q0 15 8 19C5 26-3 28-7 20Z','#ff9589',none);
 return g(x,y,`<g class="${laugh?'':'grinning'}">${tongue}</g>
  ${line('M0 3V8C-2 15-13 17-19 9M0 8C2 15 14 17 20 8','#522b19',3.4)}
  ${ink('M-10-2C-10-9 11-9 10-2Q10 3 1 6Q-9 5-10-2Z',dark?'#4a2919':'#ef9581',2.9)}
  ${line('M-5-3L-2-4',dark?'#b77757':'#ffdfbb',2.4)}
 `,s);
}
function shibaHead(){
 return `
 ${ink('M-72-15C-83-44-78-93-65-96Q-54-99-25-62L25-61C43-84 61-100 70-94Q86-79 76-14Z',U('honey'),4.5)}
 ${ink('M-65-41Q-73-100-48-67L-33-50M40-53Q71-100 68-49L66-31','#ffe9ba',2.9,'#aa592d')}
 ${path('M-66-55L-64-79L-45-55M53-59L65-80L65-59','#f3a578',none)}
 ${ink('M-80-9Q-72-53-34-62Q-19-66-11-64Q-19-71-2-67Q9-65 14-63Q54-60 72-26Q78-17 80-9L84-11Q86 0 80 9L85 8Q84 36 48 51C23 62-30 62-57 46Q-87 30-82 9L-86 8Q-87-1-80-9Z',U('honey'),4.7)}
 ${path('M-79 11Q-66-3-42 6Q-30 12-20 6Q-11 2-3 7Q6 14 19 8Q59-10 79 10Q73 53 6 55Q-71 56-79 11Z',U('snow'),none)}
 ${path('M-61-36Q-38-67-9-59Q-38-53-61-36','#ffe2a9',none)}
 ${el(-43,-28,9,5,'#fff2ce',none+' transform="rotate(-20 -43 -28)"')}
 ${el(21,-30,9,5,'#fff2ce',none+' transform="rotate(15 21 -30)"')}
 ${expression(-43,19,-6,8.4,10)}
 ${blush(-59,42,13,17)}
 ${snout(-13,9,1.13,true,true)}
 ${line('M-67-21L-70-13M66-17L70-10','#c6813c',2.5)}
 `;
}
function bunnyHead(){
 return `
 ${ink('M-53-43C-118-165-59-196-30-122Q-19-92-15-53M10-52C5-117 53-201 72-145Q85-111 45-37',U('snow'),4.6)}
 ${path('M-43-59C-100-164-50-171-34-91L-28-60M23-60C26-113 61-174 62-133Q62-97 37-57',U('rose'),none)}
 ${line('M-52-124Q-63-140-62-126M45-113Q51-129 54-130','#ffc8b7',4)}
 ${ink('M-74-2Q-72-43-37-55Q-23-61-8-60Q-18-69-3-67Q7-66 12-61Q38-59 57-38Q72-21 74 1C85 75-85 78-74-2Z',U('snow'),4.5)}
 ${line('M-54-32Q-41-45-27-46','#ffffff',6)}
 ${expression(-41,20,-6,7.8,10.5)}
 ${blush(-52,37,13,16)}
 ${snout(-10,8,.86,false,true)}
 ${line('M-59 9Q-74 4-87 7M-57 16L-82 22M53 10Q72 3 83 6M55 17L80 22','#815033',2.5)}
 <g transform="translate(41 -50) rotate(12)">
 ${ink('M-6 2Q-29-24-32-3Q-29 14-9 14Q-3 12 0 8Q23 20 28 1Q28-19 7-6Z',U('peony'),3.4)}
 ${line('M-7 2L-18-1M8 3L18 1','#d15c49',3)}
 ${use('petal',0,2,.83)}
 </g>`;
}
function bearHead(){
 return `
 ${[-1,1].map(d=>g(d*57,-52,el(0,0,28,29,U('toastFur'),'stroke-width="4.6"')+el(0,1,17,17,'#9e5532','stroke-width="2.6"')+el(d,4,14,13,'#eea279',none))).join('')}
 ${ink('M-78 7C-78-31-55-63-14-65Q-28-79-4-71Q-11-84 10-74L19-66Q77-53 80 3Q82 60 2 61Q-81 63-78 7Z',U('toastFur'),4.6)}
 ${line('M-52-35Q-36-53-21-53','#fed194',5,.7)}
 ${line('M-52-25Q-44-31-38-28M14-29Q20-32 26-26','#864e2d',3.3)}
 ${el(-12,18,35,28,'#ffe0b0',none)}
 ${el(-14,14,28,21,'#ffeabc',none)}
 ${expression(-44,20,-5,8.3,10)}
 ${blush(-58,42,14,14)}
 ${snout(-13,12,1.01,true,false)}
 ${line('M-60 26L-54 30M41 34L48 29','#995534',2.2,.5)}
 `;
}
function kittyHead(){
 return `
 ${ink('M-76-12Q-81-78-70-89Q-62-96-27-61Q-6-65 22-61Q61-94 71-88Q83-79 76-16Q91 3 80 19Q72 55-3 58C-60 58-100 31-76-12Z',U('snow'),4.6)}
 ${path('M-73-15Q-77-73-68-85Q-62-89-28-58L-15-59Q-10-47-23-29Q-45-2-73-15Z',U('cinnamon'),none)}
 ${path('M2-59L23-57Q64-88 69-84Q78-78 72-15C44 3 17-7 2-59Z',U('cocoa'),none)}
 ${ink('M-62-40L-62-69Q-59-74-40-51M42-51Q64-75 64-66L63-37','#ffbea0',2.6,'#985639')}
 ${line('M-37-55l7 9M-48-48l7 10','#c8703b',3)}
 ${expression(-40,19,-4,8.5,10.4)}
 ${blush(-54,39,14,14)}
 ${line('M-57 10L-90 3M-56 16L-89 20M-56 22L-82 34M54 9L91 3M53 17L90 19M53 24L80 34','#744128',2.7)}
 ${snout(-10,10,.84,false,false)}
 `;
}
function animalTail(k){
 let shape='';
 if(k==='dog')shape=`
  ${ink('M29-60Q56-40 69-55C40-82 86-117 105-79Q127-35 76-22Q50-14 29-33',U('honey'),4.2)}
  ${path('M71-56C48-86 92-103 102-75Q86-83 81-69Q89-69 91-63Q77-65 71-56',U('snow'),none)}
  ${line('M69-55Q83-61 77-70','#a35c2d',3.2)}
  ${line('M58-26Q66-25 74-28','#ffda92',4)}
 `;
 if(k==='rabbit')shape=el(45,-38,19,19,U('snow'),'stroke-width="3.6"');
 if(k==='cat')shape=`
  ${ink('M30-35C65-40 80-47 76-74Q71-97 88-97Q109-96 103-61Q98-13 40-17Z',U('cinnamon'),4.3)}
  ${path('M78-76C72-101 106-104 101-73Q89-82 78-76Z',U('cocoa'),none)}
  ${line('M80-62L98-57M73-48L86-39','#bc633a',5)}
 `;
 return shape?`<g data-part="tail">${shape}</g>`:'';
}
function arm(k,side){
 const {shoulder,fur}=species[k],big=k==='bear';
 return g(shoulder*side,-92,`<g data-part="${side>0?'wave':'arm'}">
  <g transform="scale(${side} 1)">
   ${ink('M-11-2C-12-22 11-21 17-6Q32 19 30 38C29 58 6 57 3 38Q-5 19-11-2Z',U(fur),4.2)}
   ${k==='dog'?path('M3 28Q13 35 27 26Q32 47 19 49Q7 50 3 28Z',U('snow'),none):''}
   ${k==='rabbit'?ink('M-12-4Q-1-26 14-10L23 8L-5 19Z',U('cream'),3.6)+line('M-3 13L18 5','#efa06f',3):''}
   ${line('M12 47L12 42M20 49L20 43',big?'#965530':'#b9875f',2.3)}
  </g></g>`,big?1.06:1);
}
function outfit(k){
 if(k==='dog')return `
  ${path('M-31-100L-15-87L-10-91L6-86L24-100Q37-72 28-50Q22-32-6-30Q-48-33-31-100Z',U('snow'),none)}
  ${ink('M30-106Q47-109 60-94L44-89Q56-85 55-71Q30-77 25-95Z',U('peony'),3.4)}
  ${ink('M-44-119Q-14-104 42-118L38-99L-6-79Q-36-85-45-105Z',U('peony'),3.7)}
  ${line('M-36-101L-7-86L24-98','#ffeccc',2.5).replace('<path','<path stroke-dasharray="4 6"')}
  ${star(-7,-94,.43,10)}`;
 if(k==='rabbit')return `
  ${ink('M-43-113L39-113L46-67H-46Z',U('cream'),3.3)}
  ${ink('M-38-115L-25-115L-21-84L16-84L23-115H36L32-82L47-67L45-19L8-18Q4-42-8-18L-45-20L-47-69L-33-82Z',U('ocean'),3.8)}
  ${line('M-41-26L-13-25M13-25L42-26','#b7dbe3',5.3)}
  ${ink('M-22-69H17Q19-46-1-46Q-23-46-22-69','#85b9d1',2.8,'#3c6a82')}
  ${line('M-18-64L12-64','#fff3c7',2).replace('<path','<path stroke-dasharray="4 4"')}
  ${use('rivet',-27,-85,1.13)}${use('rivet',24,-85,1.13)}
  ${use('heart',-2,-56,.46)}
 `;
 if(k==='bear')return `
  ${el(-4,-64,30,35,'#f8d39c',none)}
  ${ink('M22-102Q56-96 53-61L28-65L15-97Z',U('checkCloth'),3.5)}
  ${ink('M-45-115H43Q52-97 36-93Q-3-78-43-96Z',U('checkCloth'),3.8)}
  ${el(25,-97,10,10,U('aqua'),'stroke-width="2.6"')}
  ${use('petal',26,-98,.61)}
 `;
 return `
  ${path('M-44-74Q-17-71-24-49Q-33-38-44-43Z',U('cinnamon'),none)}
  ${ink('M-39-111H42Q41-87 1-89Q-42-86-39-111Z',U('aqua'),3.7)}
  ${el(-8,-86,12,12,U('gold'),'stroke-width="3.2"')}
  ${line('M-17-84H1M-8-84V-76','#99571e',2.5)}`;
}
function animal(k){
 const a=species[k];
 const toeColor=k==='bear'?'#985b36':'#bc8558';
 const feet=[-1,1].map(dir=>g(27*dir,-13,
  ink('M-17-12Q-2-19 15-12C27 3 17 13 1 13Q-22 14-17-12Z',U(k==='bear'?'toastFur':'snow'),4)+
  line('M-7 11L-7 5M1 11V6',toeColor,2.4))).join('');
 return `<g data-part="body">
  ${animalTail(k)}
  ${arm(k,-1)}
  ${feet}
  ${ink('M-38-109Q-10-140 35-111Q58-70 44-21Q26-11 11-21Q0-33-12-21Q-30-12-44-24Q-55-66-38-109Z',U(a.fur),4.25)}
  ${outfit(k)}
  ${arm(k,1)}
  ${g(0,a.headY,`<g data-part="head">${({dog:shibaHead,rabbit:bunnyHead,bear:bearHead,cat:kittyHead})[k]()}</g>`)}
 </g>`;
}
function stool(){
 return `
 ${[-1,1].map(d=>g(57*d,8,ink(`M-10 0H10L${d*9+9} 40L${d*9-8} 43Z`,U('biscuit'),3.5)+line(`M0 4l${d*7} 31`,'#f8d292',3))).join('')}
 ${ink('M-62 21L60 24L60 33L-62 31Z',U('wood'),3)}
 ${ink('M-80-8L-56-22L78-12V5L53 19L-81 9Z',U('biscuit'),4.3)}
 ${ink('M-80-8L-56-22L78-12L53 4Z','#ffe0a8',3.1)}
 ${path('M-80-8L-56-22L78-12V5L53 19L-81 9Z',U('grainWood'),none)}
 ${line('M54 4V17M-77-6L52 5','#94562f',3)}
 ${use('bolt',-68,2,.64)}${use('bolt',42,10,.64)}`;
}

// 出題與客人佇列
const presets={
 easy:{title:'簡單',count:6,min:1,max:2,guests:3,repeat:false},
 normal:{title:'普通',count:6,min:2,max:3,guests:3,repeat:false},
 hard:{title:'困難',count:8,min:2,max:4,guests:3,repeat:true}
};
let mode='easy',cfg={...presets.easy},audioOn=true,mini=false,extra=0;
let queue=[],active=0,phase='ready',gameId=0;
const current=()=>queue[active],catalog=n=>colors.slice(0,n);
const bagEqual=(a,b)=>a.length===b.length&&[...a].sort().join('|')===[...b].sort().join('|');
const pick=a=>a[Math.floor(Math.random()*a.length)];
function makeOrder(opts=cfg,avoid=[]){
 let result;
 for(let i=0;i<7;i++){
  const n=opts.min+Math.floor(Math.random()*(opts.max-opts.min+1));
  result=[];
  while(result.length<n){
   const candidates=pool.filter(f=>catalog(opts.count).some(c=>c.id===f.color)&&!result.includes(f)&&(opts.repeat||!result.some(q=>q.color===f.color)));
   result.push(pick(candidates));
  }
  if(!avoid.some(q=>bagEqual(q.map(f=>f.id),result.map(f=>f.id))))break;
 }
 return result;
}
function guest(kind,order){return {kind,order,balls:[]};}
function owed(customer){
 const need=[...customer.order];
 for(const id of customer.balls){
  const i=need.findIndex(f=>f.color===id);
  if(i>=0)need.splice(i,1);
 }
 return need;
}
function bubble(customer,selected){
 const n=customer.order.length;
 const width=([0,131,194,205,189][n])*(selected?1.055:1),height=([0,111,117,109,146][n])*(selected?1.055:1);
 const x=width/2,y=height/2;
 const shape=`M-18 ${y}H${36-x}Q${-x} ${y} ${-x} ${y-37}V${37-y}Q${-x} ${-y} ${38-x} ${-y}H${x-36}Q${x} ${-y} ${x} ${38-y}V${y-37}Q${x} ${y} ${x-36} ${y}H13Q6 ${y+18}-19 ${y+29}Q-12 ${y+12}-18 ${y}Z`;
 const needed=owed(customer);
 const items=customer.order.map((f,i)=>{
  const r=n===4?i%2:i,dy=n===4?(i<2?-30:30):0;
  const dx=(r-((n===4?2:n)-1)/2)*([0,0,78,57,74][n]);
  const s=[0,1.13,1.02,.76,.79][n]*(selected?1.04:1);
  return foodIcon(f,dx,dy,s)+(cfg.marks===false||needed.includes(f)?'':g(dx+23*s,dy+20*s,el(0,0,12,12,'#468366','stroke="#ffffd8" stroke-width="2"')+path('M-6 0L-1 5L7-5','none','stroke="white" stroke-width="3.6"')));
 }).join('');
 return `<g class="speech"><g class="${selected?'float':''}">
 ${selected?path(shape,'#ffe893','stroke="#fff6bd" stroke-width="16"'):''}
 <g ${soft}>${path(shape,selected?'#fff8d9':'#fffcf0',`stroke="${selected?'#c5782d':'#956848'}" stroke-width="${selected?5:3.8}"`)}</g>
 ${rect(10-x,10-y,width-20,height-20,27,'none',`stroke="${selected?'#edb462':'#cfaf87'}" stroke-width="2.7" stroke-dasharray="7 8"`)}
 ${items}</g></g>`;
}

// 站位只決定腳底的位置。頭、手和尾巴只在自己的座標系內旋轉。
function customerLayout(i){
 const {kind,order}=queue[i],a=species[kind];
 const x=cfg.guests===2?[1052,1373][i]:[996,1221,1446][i],staged=i!==2;
 const y=staged?603+i*6:647,s=a.scale;
 const top=y-s*a.top;
 const by=Math.max(order.length===4?221:204,top-(order.length===4?112:100));
 return {x,y,s,by,staged};
}
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const mix=(a,b,t)=>a+(b-a)*t;
const arc=t=>4*clamp(t)*(1-clamp(t));
function attr(n,k,v){if(n&&n.getAttribute(k)!==String(v))n.setAttribute(k,v)}
const fmt=n=>Math.round(n*100)/100;
function turn(n,a,x=0,y=0){attr(n,'transform',`rotate(${fmt(a)} ${x} ${y})`)}
function translate(n,x,y){attr(n,'transform',`translate(${fmt(x)} ${fmt(y)})`)}
function mood(n,now,key,closed){
 attr(n,'data-mood',closed?'smile':!reduce.matches&&(now+key*1207)%4830<109?'blink':'open');
}
let guestViews=[],chefMotion={},lastFrame=0;
function showQueue(previous=null){
 const seats=queue.map((q,i)=>{
  const {x,y,staged}=customerLayout(i);
  return el(x,staged?y+46:y+2,97,16,'#5c8038',none+' opacity=".25"')+
   (staged?g(x,y,stool()):'')+el(x-3,y-2,56,9,'#704323',none+' opacity=".20" id="ground'+i+'"');
 }).join('');
 const art=queue.map((q,i)=>{
  const {x,y,s,by}=customerLayout(i);
  const desc=names[q.kind]+'想要'+q.order.map(f=>f.name).join('、');
  return button('guest'+i,desc,`
   <g id="visitor${i}">
    <g class="beam decor">${g(x,y-150,`<g class="shine">${use('spark',-95,-71,.76)}${use('spark',98,-103,.68)}${star(-87,42,.59,-17)}${use('spark',91,16,.46)}</g>`)}</g>
    ${g(x,y,animal(q.kind),s)}
    <g id="ticket${i}"><g id="order${i}" transform="translate(${x} ${by})">${bubble(q,i===active)}</g></g>
    ${rect(x-107,by-80,214,y-by+97,27,'transparent',hit)}
   </g>`,'guest');
 }).join('');
 draw('guests','<g class="decor">'+el(0,0,155,204,'url(#aura)',none+' id="halo"')+seats+'</g>'+art);
 const now=performance.now();
 guestViews=queue.map((q,i)=>{
  const node=$('guest'+i),pos=customerLayout(i),from=previous?.get(q);
  const part=name=>node.querySelector('[data-part="'+name+'"]');
  const move=previous&&!from?'arrive':(from&&from.x!==pos.x?'advance':'still');
  const source=from||{x:pos.x+245,y:pos.y+(pos.staged?39:0),by:pos.by};
  const delay=move==='arrive'?135:i*55;
  const v={q,i,node,pos,root:$('visitor'+i),ticket:$('ticket'+i),ground:$('ground'+i),
   body:part('body'),head:part('head'),wave:part('wave'),tail:part('tail'),move,source,
   start:now+delay,retry:-Infinity,smile:-Infinity,exit:-Infinity,bite:-Infinity};
  return v;
 });
 focusGuest(false);drawActors(now);
}
function focusGuest(refresh=true){
 for(const v of guestViews){
  const on=v.i===active;
  v.node.classList.toggle('selected',on);
  v.node.setAttribute('aria-pressed',on);
  if(refresh)draw('order'+v.i,bubble(v.q,on));
 }
}
function poseGuest(v,now){
 const {s,x,y,by}=v.pos;
 const quiet=reduce.matches;
 let dx=0,dy=0,ticketY=0,step=0,light=1;
 // 木凳固定。角色在遞補過程中跨上前方的木凳，泡泡跟著水平移動。
 if(v.move!=='still'){
  const t=quiet?1:clamp((now-v.start)/540),k=1-smooth(t);
  dx=(v.source.x-x)*k;
  const climb=v.source.y-y>12;
  dy=(v.source.y-y)*(climb?1-smooth(t*1.65):k);
  ticketY=(v.source.by-by)*k-dy;
  step=climb?-arc(t)*(21-7*t):-(t<.5?arc(2*t)*17:arc(2*t-1)*11);
  if(v.move==='arrive')light=smooth(t*2.4);
  if(t===1)v.move='still';
 }
 const leaving=clamp((now-v.exit)/380);
 const startLeave=now>=v.exit&&Number.isFinite(v.exit);
 if(startLeave){
  const p=quiet?0:smooth(leaving);
  dx-=62*p;dy+=44*p-23*arc(leaving)*(quiet?0:1);
  light=1-smooth((leaving-.19)/.81);
 }
 const bite=quiet?1:clamp((now-v.bite)/490);
 const happy=quiet?1:clamp((now-v.smile)/680);
 const retry=quiet?1:clamp((now-v.retry)/590);
 const bounce=happy<.52?arc(happy/.52)*21:arc((happy-.52)/.48)*11;
 const shake=4.7*Math.sin(retry*Math.PI*4)*Math.sin(retry*Math.PI);
 const wave=clamp(happy/.28);
 const lift=Number.isFinite(v.smile)?smooth(wave):0;
 const arm=quiet?0:lift*(-89+12*Math.sin(4*Math.PI*happy+.32));
 const tilt=quiet?0:1.25*Math.sin(now*.002+v.i*2.4);
 translate(v.root,dx,dy);attr(v.root,'opacity',fmt(light));
 translate(v.ticket,0,ticketY);
 translate(v.body,0,step-bounce);
 turn(v.head,tilt+shake+2.2*Math.sin(bite*Math.PI*4)*Math.sin(bite*Math.PI),0,51);
 turn(v.wave,arm);
 if(v.tail)turn(v.tail,quiet?0:4.8*Math.sin(now*.005+v.i*.7),38,-43);
 mood(v.node,now,v.i,Number.isFinite(v.bite));
 attr(v.ground,'opacity',fmt(.2*light*(1-clamp(Math.abs(dx)/130))*(1-clamp((bounce-step)/38))));
 if(v.i===active){translate($('halo'),x+dx,y+dy-147);attr($('halo'),'opacity',fmt(light))}
}
function drawActors(now){
 for(const v of guestViews)poseGuest(v,now);
 const hinting=reduce.matches?1:clamp((now-(chefMotion.hint??-Infinity))/710);
 const offering=reduce.matches?1:clamp((now-(chefMotion.give??-Infinity))/820);
 const scooping=reduce.matches?1:clamp((now-(chefMotion.scoop??-Infinity))/340);
 const cue=Math.sin(hinting*Math.PI)**2,pass=Math.sin(offering*Math.PI)**2;
 const reach=Math.sin(scooping*Math.PI)**2;
 const rest=reduce.matches?0:1.7*Math.sin(now*.0028);
 turn($('chefPose'),-2.5*cue+3*pass+.9*reach,0,0);
 // 勺子和翅膀共用一個固定的肩部支點。
 turn($('ladleArm'),rest-12*cue+8*pass+6*reach,55,-48);
 attr($('spoonLight'),'opacity',fmt(cue));
 mood($('chef'),now,6,now-(chefMotion.smile??-Infinity)<870);
}
function animate(now){
 if(!document.hidden&&now-lastFrame>12){drawActors(now);lastFrame=now}
 requestAnimationFrame(animate);
}
function advanceQueue(served){
 const previous=new Map(queue.map((q,i)=>[q,customerLayout(i)]));
 const nextKind=pick(Object.keys(names).filter(k=>!queue.some(q=>q.kind===k)));
 const nextOrder=makeOrder(cfg,queue.map(q=>q.order));
 queue.splice(served,1);
 queue.push(guest(nextKind,nextOrder));
 active=0;phase='ready';
 showQueue(previous);showStack();
 $('live').textContent='下一位，'+$('guest0').getAttribute('aria-label');
}

function tubDrawing(c,i){
 return `<g class="dish">
 ${el(0,15,60,23,'#31494e','opacity=".29" stroke="none"')}
 ${el(0,10,60,24,'url(#rim)','stroke="#5d605a" stroke-width="2.5"')}
 ${el(0,6,60,23,'url(#plate)','stroke="#67716a" stroke-width="2.3"')}
 ${el(0,6,55,19,'#819997','stroke="#fffced" stroke-width="2.2"')}
 <g transform="scale(${i%2?-1.03:1.03} 1.03)">
 ${el(0,7,48,15,c.hex,`stroke="${c.ink}" stroke-width="2"`)}
 ${scoop(c.id)}
 <path d="M-35-4L-30-6M9-26l6 1M-9 3l9-2M21-11l4-2M-14-15l3-1" stroke="${c.ink}" stroke-width="2.2" fill="none" opacity=".35"/>
 <path d="M-38 8q5 6 12 4M26 12L32 10" stroke="#fff6cb" stroke-width="2.1" opacity=".4" fill="none"/>
 </g></g>`;
}
let tubCenters=[];
function displayCase(){
 const w=mini?872:1430,h=mini?311:186,rows=mini?2:1,cols=cfg.count/rows,step=(w-124)/cols;
 const left=(mini?900:1600)/2-w/2,top=mini?1270:678+extra*.38;
 const woodD=`M3 ${h-39}L52 7Q56 1 64 1H${w-64}Q${w-55} 1 ${w-52} 7L${w-3} ${h-39}L${w-3} ${h-8}Q${w-3} ${h} ${w-15} ${h}H15Q3 ${h} 3 ${h-8}Z`;
 const inD=`M74 22H${w-74}L${w-37} ${h-56}H37Z`;
 tubCenters=[];
 draw('case',g(left,top,`
 ${rect(-8,h-27,w+16,42,20,'#647a3b',none+' opacity=".23"')}
 ${path(woodD,'url(#caseFill)','stroke-width="5"')}
 ${path(woodD,'url(#grainWood)',none)}
 ${path(`M4 ${h-39}L54 5Q56 1 64 1H${w-64}Q${w-54} 1 ${w-52} 7L${w-3} ${h-39}Z`,'url(#toast)','stroke-width="3.3"')}
 ${path(`M66 9H${w-65}M19 ${h-46}H${w-19}`,'none','stroke="#ffe8b9" stroke-width="5"')}
 ${path(inD,'url(#steel)','stroke="#7a472d" stroke-width="7"')}
 ${path(`M75 23V66L39 ${h-56}M${w-75} 23V66L${w-39} ${h-56}M75 66H${w-75}`,'none','stroke="#627c7b" stroke-width="3"')}
 ${arr(mini?3:5,i=>g(93+i*(w-300)/(mini?3:5),27,`<path d="M0 98L71 0H119L49 98ZM64 98L136 0H152L82 98Z" fill="#ffffff" stroke="none" opacity=".29"/>`))}
 ${path(`M60 3L75 21M${w-60} 3L${w-74} 21M6 ${h-40}L37 ${h-56}M${w-6} ${h-40}L${w-37} ${h-56}`,'none','stroke="#895229" stroke-width="2.5"')}
 ${use('bolt',24,h-19,.88)}${use('bolt',w-24,h-19,.88)}
 ${catalog(cfg.count).map((c,i)=>{
  const x=62+step*(i%cols+.5),y=(mini?81:77)+Math.floor(i/cols)*126,s=cfg.count===6?1.58:1.30;
  tubCenters.push([x+left,y+top]);
  return g(x,y,button('tub-'+c.id,c.zh+'色冰淇淋',g(0,0,tubDrawing(c,i),s)+`<g id="hint-${c.id}"></g>`+rect(-step/2,-74,step,mini?126:151,15,'transparent',hit),'tub'));
 }).join('')}`));
}
const HOLD=800,R=42,C=Math.PI*2*R;
const rainbow=`
 ${['#f28272','#ffc858','#9acf93','#77c4c6'].map((c,i)=>path(`M${-39+i*8} 12a${39-i*8} ${39-i*8} 0 0 1 ${78-i*16} 0`,'none',`stroke="${c}" stroke-width="8.2"`)).join('')}
 ${[-1,1].map(d=>g(d*29,12,path('M-17 11C-31 6-26-10-15-9C-10-25 12-22 12-8C27-10 28 11 15 11Z','#fffdf1','stroke-width="2.8" stroke="#825235"'),.86)).join('')}
 ${use('spark',38,-26,.47)}${star(-35,-29,.38,-12)}`;
function titleRibbon(){
 return `<g ${soft}>
 <path d="M375 54H480L455 95L478 133H393L366 104" fill="url(#cream)" stroke="#98623e"/>
 <path d="M414 64H463L443 94L461 123H415" fill="none" stroke="#c6996a" stroke-width="2.8" stroke-dasharray="8 8"/>
 <path d="M444 112L393 133L393 110Z" fill="#c18e5f" stroke="#8d5b38"/>
 ${rect(-20,31,466,88,15,'url(#paperFill)','stroke="#825135"')}
 ${rect(-24,40,461,70,11,'none','stroke="#cc9f71" stroke-width="2.7" stroke-dasharray="9 8"')}
 ${g(69,79,rainbow,.95)}
 ${text(277,90,'彩虹冰淇淋餐車',40,'letter-spacing:1.3px;stroke:#583722;stroke-width:.9px')}</g>`;
}
function roundControl(content){
 return `<g ${soft}>${el(0,3,42,42,'#d1a271','stroke="#855335" stroke-width="3.4"')}
 ${el(0,-1,42,42,'url(#label)','stroke="#855335" stroke-width="3.4"')}
 ${el(0,-1,34,34,'none','stroke="#d1a575" stroke-dasharray="6 7" stroke-width="2.5"')}
 ${content}</g>`;
}
function soundIcon(){
 return `<path d="M-20-8H-11L2-19V17L-11 6H-20Z" fill="#8c5432" stroke="#8c5432" stroke-width="4"/>
 ${path(audioOn?'M11-11Q20-1 11 9M18-19Q33-1 18 17':'M11-10L25 7M25-10L11 7','none','stroke="#8c5432" stroke-width="4.8"')}`;
}
let lastDiff=mode==='custom'?'easy':mode;
function toolbar(){
 const key=mode==='custom'?lastDiff:mode,opt=presets[key]||presets.easy;
 const tabs=g(9,7,button('diff','目前難度'+opt.title+'，點一下選擇難度',`
  ${rect(0,1,493,61,30,'url(#label)','stroke="#8f5530" stroke-width="2.7" '+soft)}
  ${text(246,41,opt.title+' '+opt.count+'色',28)}
  ${rect(0,-8,493,79,30,'transparent',hit)}`,'touch'));
 const selector=`<g ${soft}>
 ${rect(0,0,511,78,39,'url(#toast)','stroke="#87502f"')}
 ${rect(7,7,497,64,34,'url(#rail)','stroke="#935c35" stroke-width="2.5"')}
 ${rect(7,7,497,64,34,'url(#grainWood)',none+' opacity=".42"')}
 </g>${tabs}`;
 const range=cfg.min===cfg.max?cfg.max:cfg.min+'–'+cfg.max;
 const sliders=`<path d="M-17-13H17M-17 0H17M-17 13H17" stroke-width="4.3"/><g fill="#ffdb95" stroke-width="3.2">
 ${el(-7,-13,5,5,'#f8bd6d')+el(8,0,5,5,'#f8bd6d')+el(-3,13,5,5,'#f8bd6d')}</g>`;
 const config=button('config','自訂難度，目前每單 '+range+' 球',`<g ${soft}>
 ${rect(0,0,176,68,34,mode==='custom'?'url(#gold)':'url(#label)','stroke="#915935" stroke-width="3.6"')}
 ${rect(8,8,160,52,26,'none','stroke="#d6aa79" stroke-width="2.3" stroke-dasharray="7 7"')}
 ${g(39,34,sliders,.83)}${mode==='custom'?text(109,29,cfg.count+' 色',19)+text(109,53,range+' 球',23):text(109,44,range+' 球',26)}
 </g>`,'touch');
 const controls=button('audio','音效',roundControl(`<g id="soundIcon">${soundIcon()}</g>`),'touch')+
 g(107,0,button('help','提示需要的顏色',roundControl(text(0,16,'?',51,'fill:#8c5432')),'touch'))+
 g(218,0,button('reset','按住 0.8 秒重置',`<g ${soft}>
 ${el(0,3,47,47,'#c89467','stroke="#895538" stroke-width="3.5"')}
 ${el(0,0,47,47,'#f1d5ad','stroke="#895538" stroke-width="3.5"')}
 ${el(0,0,37.5,37.5,'url(#label)','stroke="#b9885b" stroke-width="2.6"')}
 <circle id="ring" r="${R}" transform="rotate(-90)" fill="none" stroke="#d25d38" stroke-width="7" stroke-linecap="butt" stroke-dasharray="${C} ${C}" stroke-dashoffset="${C}"/>
 ${text(0,9,'重置',25.5)}
 </g>${text(0,77,'按住 0.8s',20,'letter-spacing:.7px')}${rect(-53,-50,106,132,46,'transparent',hit)}`));
 draw('bar',titleRibbon()+g(mini?44:503,mini?157:37,selector,mini?1.1:1)+g(mini?639:1036,mini?162:42,config,mini?1.13:1)+g(mini?557:1280,73,controls,mini?1:1));
 $('bar').setAttribute('transform','translate(0 '+(mini?-extra*.36:-extra*.55)+')');
 $('diff')?.setAttribute('aria-pressed',mode!=='custom');
 $('audio').setAttribute('aria-pressed',audioOn);
 if(window.KPBDiffPicker)KPBDiffPicker.refresh();
}
// 同一份訂單的球距一致，挖球、堆疊、撤銷與送餐都用這組尺寸。
function scoopLayout(n){
 if(n===4)return {base:16,step:24,scale:.8};
 if(n===3)return {base:18,step:32,scale:.92};
 return {base:20,step:38,scale:.98};
}
function vanLayout(){
 return mini?{x:39,y:96,scale:.896}:{x:0,y:0,scale:1};
}
function coneBase(){
 const {x,y,scale}=vanLayout();
 return [x+748*scale,y+391*scale];
}
function coneSpot(i=0){
 const [x,y]=coneBase(),m=scoopLayout(current().order.length);
 return [x,y-(m.base+m.step*i)*vanLayout().scale];
}
function coneMarkup(balls,n=balls.length){
 const m=scoopLayout(n);
 return g(0,0,waffle,.86)+balls.map((id,i)=>g(0,-m.base-i*m.step,scoop(id),m.scale)).join('');
}
function showStack(){
 const {balls,order}=current(),m=scoopLayout(order.length);
 const span=62+Math.max(0,balls.length-1)*m.step;
 draw('stack',coneMarkup(balls,order.length)+rect(-53,-span,106,83+span,40,'transparent',hit));
 $('stack').setAttribute('aria-label',balls.length?balls.map(id=>color(id).zh+'色').join('、')+'，取下最上面一球':'空甜筒');
}

function layout(restart=false){
 mini=innerWidth/innerHeight<1;
 const w=mini?900:1600,h=mini?1610:900;
 const ratio=Math.min(innerWidth/w,innerHeight/h);
 extra=Math.min(130,Math.max(0,(innerHeight/ratio-h)/2));
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 svg.style.width=w*ratio+'px';svg.style.height=h*ratio+'px';
 meadow(w,h,extra);
 $('van').setAttribute('transform','translate('+vanLayout().x+' '+vanLayout().y+') scale('+vanLayout().scale+')');
 $('guests').setAttribute('transform',mini?'translate(-902 548) scale(1.105)':'translate(0 0)');
 toolbar();displayCase();if(restart){showQueue();showStack();}
}
function start(modeName,settings,example=false){
 cancelHold();clearHint();clearTimeout(deliverTimer);chefMotion={};nextTap=null;$('stack').removeAttribute('opacity');
 mode=modeName;cfg={...settings};active=0;phase='ready';gameId++;
 const sample=[['carrot','banana'],['strawberry'],['grape','chocolate']];
 queue=[];
 for(let i=0;i<cfg.guests;i++){
  const order=example?sample[i].map(id=>pool.find(f=>f.id===id)):makeOrder(cfg,queue.map(q=>q.order));
  queue.push(guest(['dog','rabbit','bear'][i],order));
 }
 draw('effects','');layout(true);
}


// 音效完全由 Web Audio 合成。
let audioCtx,bus;
function unlock(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 try{
  if(!audioCtx){
   audioCtx=new Audio();
   bus=audioCtx.createGain();bus.gain.value=audioOn?.72:0;bus.connect(audioCtx.destination);
   const buffer=audioCtx.createBufferSource();
   buffer.buffer=audioCtx.createBuffer(1,1,audioCtx.sampleRate);
   buffer.connect(bus);buffer.start(0);
  }
  if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
 }catch(_){}
}
function tone(hz,to,time,volume=.12,type='sine',delay=0,low=0){
 if(!audioOn||!audioCtx||!bus)return;
 const osc=audioCtx.createOscillator(),env=audioCtx.createGain(),t=audioCtx.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+time*.76);
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.012);
 env.gain.exponentialRampToValueAtTime(.0001,t+time);
 if(low){
  const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=low;osc.connect(filter);filter.connect(env);
 }else osc.connect(env);
 env.connect(bus);osc.start(t);osc.stop(t+time+.01);
}
function sound(which,n=0){
 switch(which){
 case 'take':tone(280,480,.09,.23);break;
 case 'back':tone(420,260,.08,.2);break;
 case 'land':tone(495+55*n,535+55*n,.23,.10);break;
 case 'yay':[523.25,659.25,784,1046.5].forEach((v,i)=>{
  tone(v,v,.4,.14,'sine',i*.103);tone(v,v,.29,.065,'triangle',i*.103,2400);
 });break;
 case 'eat':tone(355,203,.11,.12,'triangle',0,900);tone(505,280,.13,.11,'sine',.12);break;
 case 'retry':tone(250,218,.19,.16,'triangle',0,630);tone(190,176,.26,.14,'triangle',.16,510);break;
 case 'bell':tone(1046,1046,.45,.15);tone(2092,2092,.4,.042);tone(1569,1569,.29,.025,'triangle');break;
 default:tone(540,670,.14,.13);
 }
}
function toggleSound(){
 audioOn=!audioOn;if(bus)bus.gain.setTargetAtTime(audioOn?.72:0,audioCtx.currentTime,.007);
 draw('soundIcon',soundIcon());$('audio').setAttribute('aria-pressed',audioOn);sound('land');savePreferences();
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const later=(ms,fn)=>{const version=gameId;return setTimeout(()=>{if(version===gameId)fn()},ms);};
function pulse(node,cls='pulse'){
 node.classList.remove(cls);void node.getBoundingClientRect();node.classList.add(cls);
 node.addEventListener('animationend',function ended(e){
  if(e.target!==node)return;
  node.classList.remove(cls);node.removeEventListener('animationend',ended);
 });
}
function fx(mark,time,frame,done){
 const group=document.createElementNS(svg.namespaceURI,'g');
 group.innerHTML=mark;$('effects').append(group);
 const begin=performance.now(),version=gameId;
 function loop(now){
  if(version!==gameId||!group.isConnected)return;
  const t=Math.min(1,Math.max(0,(now-begin)/(reduce.matches?25:time)));
  frame(group,t);
  if(t<1)requestAnimationFrame(loop);else{group.remove();if(done)done();}
 }
 loop(begin);
}
function place(node,x,y,s=1,angle=0,opacity=1){
 node.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${s})`);
 node.setAttribute('opacity',opacity);
}
function burst(x,y,large){
 const n=large?13:6,d=large?130:58;
 const art=arr(n,i=>`<g>${large&&i%3===1?use('heart'):i%2?star(0,0):use('spark')}</g>`);
 fx(art,large?970:430,(group,t)=>{
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n-.4,r=(.24+1-(1-t)**3)*d*(.68+i%3*.16);
   place(group.children[i],x+r*Math.cos(a),y+r*Math.sin(a)*.77-t*d*.8,(large?1:.52)*Math.sin(Math.PI*(t**.72)),(i%2?1:-1)*t*80,Math.min(1,(1-t)*4));
  }
 });
}
let hintTimer,deliverTimer;
function ringBell(){chefMotion.hint=performance.now()}
function clearHint(){
 clearTimeout(hintTimer);
 document.querySelectorAll('.hint').forEach(e=>e.remove());
}
function hint(){
 if(phase!=='ready')return;
 sound('bell');clearHint();ringBell();
 const need=owed(current());
 catalog(cfg.count).forEach(c=>{
  const list=need.filter(f=>f.color===c.id);
  if(!list.length)return;
  const s=cfg.count===6?1.58:1.3;
  const marks=list.map((f,i)=>g((i-(list.length-1)/2)*48,-45,
   el(0,0,30,30,'#fffbe6','stroke="#ed9e32" stroke-width="3.5"')+foodIcon(f,0,0,.66),list.length===3?.84:1)).join('');
  draw('hint-'+c.id,`<g class="hint">
   ${el(0,8,62*s,28*s,'none','stroke="#fffde7" stroke-width="12"')}
   ${el(0,8,62*s,28*s,'none','stroke="#ffb42e" stroke-width="6"')}
   <g class="float">${marks}</g></g>`);
 });
 $('live').textContent='還需要'+need.map(f=>color(f.color).zh+'色').join('、');
 hintTimer=setTimeout(clearHint,1800);
}
function updateOrder(){draw('order'+active,bubble(current(),true));}
function choose(i){
 if(phase==='full'&&i===active){serve();return;}
 if(phase!=='ready')return;
 if(i===active){hint();return;}
 clearHint();active=i;sound('tap');
 focusGuest();showStack();pulse($('guest'+i).querySelector('.speech'));
 $('live').textContent=$('guest'+i).getAttribute('aria-label');
}
let nextTap=null;
function take(id){
 const c=current();
 if(phase==='flying'&&c.balls.length<c.order.length){nextTap=id;return;}
 if(phase!=='ready'||c.balls.length>=c.order.length)return;
 clearHint();const index=c.balls.length;
 c.balls.push(id);phase='flying';chefMotion.scoop=performance.now();sound('take');
 const tubIndex=colors.indexOf(color(id));
 pulse($('tub-'+id).querySelector('.dish'));
 fx(scoop(id),240,(node,t)=>{
  const [x0,y0]=tubCenters[tubIndex],[x,y]=coneSpot(index),u=1-(1-t)**2;
  place(node,x0+(x-x0)*u,y0+(y-y0)*u-90*Math.sin(Math.PI*t),mix(1.28,scoopLayout(c.order.length).scale*vanLayout().scale,t),-18*Math.sin(Math.PI*t));
 },()=>{
  showStack();updateOrder();sound('land',index);
  const b=$('stack').lastElementChild.previousElementSibling;
  if(b&&b.firstElementChild)pulse(b.firstElementChild);
  burst(...coneSpot(index),false);
  $('live').textContent=color(id).zh+'色，第'+(index+1)+'球';
  if(c.balls.length===c.order.length){
   phase='full';deliverTimer=later(500,serve);
  }else{
   phase='ready';const pending=nextTap;nextTap=null;if(pending)take(pending);
  }
 });
}
function undo(){
 const c=current();
 if(!['ready','full'].includes(phase)||!c.balls.length)return;
 clearTimeout(deliverTimer);clearHint();phase='ready';sound('back');
 const old=c.balls.pop(),[x,y]=coneSpot(c.balls.length);
 showStack();updateOrder();
 fx(scoop(old),260,(n,t)=>place(n,x+35*t,y-42*Math.sin(t*Math.PI),scoopLayout(c.order.length).scale*vanLayout().scale*(1-t),20*t,1-t));
 $('live').textContent='取下'+color(old).zh+'色冰淇淋';
}

// 配對與送餐。甜筒在移動和吃冰兩段使用相同的接觸點，避免疊球遮住整張臉。
function mouthSpot(i){
 const c=customerLayout(i),a=species[queue[i].kind];
 const x=c.x+a.mouth[0]*c.s,y=c.y+(a.headY+a.mouth[1])*c.s;
 return mini?[x*1.105-902,y*1.105+548]:[x,y];
}
function handoff(i,n){
 const [x,y]=mouthSpot(i),size=(mini?.535:.485)*(n===4?.91:1);
 const m=scoopLayout(n),dist=size*(m.base+m.step*(n-1)+15*m.scale);
 return [x-6-.17*dist,y+dist,size];
}
function serve(){
 if(phase!=='full')return;
 const i=active,c=current(),v=guestViews[i];
 const right=bagEqual(c.balls,c.order.map(f=>f.color));
 clearTimeout(deliverTimer);
 if(!right){
  phase='retry';v.retry=performance.now();sound('retry');
  $('live').textContent='再試一次，還是同一份訂單喔';
  later(590,()=>{
   c.balls.forEach((id,j)=>{
    const [x,y]=coneSpot(j);
    fx(scoop(id),330,(n,t)=>place(n,x+(j%2?1:-1)*48*t,y-45*Math.sin(t*Math.PI)+25*t,scoopLayout(c.order.length).scale*vanLayout().scale*(1-t),28*t,1-t));
   });
   c.balls=[];showStack();updateOrder();phase='ready';pulse(v.node.querySelector('.speech'));
  });
  return;
 }
 phase='serving';const count=c.balls.length,gift=coneMarkup(c.balls);
 $('stack').setAttribute('opacity','0');chefMotion.give=performance.now();
 fx(gift,520,(node,t)=>{
  const u=smooth(t),[sx,sy]=coneBase(),[ex,ey,s]=handoff(i,count);
  place(node,mix(sx,ex,u),mix(sy,ey,u)-93*arc(t),mix(vanLayout().scale,s,u),10*u);
 },()=>{
  const now=performance.now();
  v.bite=now;v.smile=now+510;v.exit=now+1120;chefMotion.smile=now;
  sound('yay');$('live').textContent=names[c.kind]+'吃到冰淇淋了！';
  draw('order'+i,g(0,0,'<g class="float">'+use('heart',0,0,2.2)+'</g>'));
  fx(gift,505,(node,t)=>{
   const [ex,ey,s]=handoff(i,count),[mx,my]=mouthSpot(i),u=smooth(t);
   place(node,mix(ex,mx,u),mix(ey,my,u)+3*Math.sin(4*Math.PI*t),s*(1-u),10+2*Math.sin(Math.PI*4*t),1-t**4);
  });
  later(90,()=>sound('eat'));
  later(505,()=>{
   c.balls=[];showStack();$('stack').removeAttribute('opacity');
   const [mx,my]=mouthSpot(i);burst(mx,my-5,true);
  });
  later(1500,()=>advanceQueue(i));
 });
}

// 長按重置。提早鬆手、滑出按鈕、螢幕轉向或切換分頁都會取消。
let holding=null,holdFrame;
function cancelHold(){
 cancelAnimationFrame(holdFrame);
 holding=null;
 if($('ring'))$('ring').setAttribute('stroke-dashoffset',C);
}
function finishHold(){
 cancelHold();sound('bell');start(mode,cfg);$('live').textContent='已重置，來做新的訂單吧！';
}
function beginHold(id){
 if(holding)return;
 holding={id,time:performance.now()};
 function tick(){
  if(!holding)return;
  const p=Math.max(0,(performance.now()-holding.time)/HOLD);
  if(p>=1){finishHold();return;}
  $('ring').setAttribute('stroke-dashoffset',C*(1-p));
  holdFrame=requestAnimationFrame(tick);
 }
 tick();
}
function release(id){
 if(!holding||holding.id!==id)return;
 if(performance.now()-holding.time>=HOLD)finishHold();else cancelHold();
}
const dialog=$('settings');
const options=[
 ['count','冰淇淋顏色',[6,8],['6 色','8 色']],
 ['guests','排隊客人',[2,3],['2 位','3 位']],
 ['min','每單最少球數',[1,2,3,4]],
 ['max','每單最多球數',[1,2,3,4]],
 ['repeat','同色可重複',[false,true],['不重複','可重複']],
 ['marks','配對打勾提示',[true,false],['開啟','關閉']]
];
let draft;
function savePreferences(){
 try{KPBStorage('rainbow-ice-cream-truck').set('rainbow-truck.v1',JSON.stringify({audioOn,mode,cfg}));}catch(_){}
}
function selectMode(k,chosen){
 if(k!=='custom'){lastDiff=k;try{KPBStorage('rainbow-ice-cream-truck').set('diff',k)}catch(_){}}
 start(k,chosen);savePreferences();sound('land');
}
function setDiff(key){
 if(!presets[key]||(mode===key))return;
 selectMode(key,presets[key]);
}
function init(){
 buildVan();
 let saved;
 try{saved=JSON.parse(KPBStorage('rainbow-ice-cream-truck').get('rainbow-truck.v1'));}catch(_){}
 if(saved?.audioOn===false)audioOn=false;
 if(saved?.mode==='custom'&&options.every(([key,,values])=>values.includes(saved.cfg?.[key]))&&saved.cfg.min<=saved.cfg.max){
  const custom=Object.fromEntries(options.map(([key])=>[key,saved.cfg[key]]));
  start('custom',custom);
 }else if(Object.keys(presets).includes(saved?.mode)){
  lastDiff=saved.mode;start(saved.mode,presets[saved.mode]);
 }else start('easy',presets.easy,true);
 if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>mode==='custom'?lastDiff:mode,setDiff});
}
function refreshFields(){
 for(const b of $('fields').querySelectorAll('button')){
  const [key,,values]=options[+b.dataset.field];
  b.setAttribute('aria-pressed',draft[key]===values[+b.dataset.idx]);
 }
}
function openSettings(){
 clearHint();cancelHold();draft={marks:true,...cfg};
 draw('fields',options.map(([key,title,values,labels],i)=>`<div class="row" role="group" aria-label="${title}"><span>${title}</span>
 <div class="choices">${values.map((v,j)=>`<button data-field="${i}" data-idx="${j}">${labels?labels[j]:v}</button>`).join('')}</div></div>`).join(''));
 refreshFields();dialog.showModal();
}
$('fields').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const [key,,values]=options[+b.dataset.field];
 draft[key]=values[+b.dataset.idx];
 if(key==='min'&&draft.min>draft.max)draft.max=draft.min;
 if(key==='max'&&draft.max<draft.min)draft.min=draft.max;
 refreshFields();sound('tap');
};
$('cancel').onclick=$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
$('apply').onclick=()=>{
 dialog.close();
 const k=Object.keys(presets).find(k=>options.every(([key])=>(presets[k][key]??true)===draft[key]));
 if(!options.every(([key])=>(cfg[key]??true)===draft[key]))selectMode(k||'custom',draft);
};
function act(id){
 if(holding||dialog.open)return;
 if(id==='diff'){if(window.KPBDiffPicker)KPBDiffPicker.open();return}
 if(id==='audio')toggleSound();
 else if(id==='config')openSettings();
 else if(id==='chef'||id==='help')hint();
 else if(id==='stack')undo();
 else if(id.startsWith('guest'))choose(+id.slice(5));
 else if(id.startsWith('tub-'))take(id.slice(4));
}
const control=e=>e.target.closest?.('[role="button"]');
document.addEventListener('pointerdown',unlock,{capture:true});
svg.addEventListener('pointerdown',e=>{
 if(e.button!==0||control(e)?.id!=='reset')return;
 e.preventDefault();if(holding)return;
 svg.setPointerCapture(e.pointerId);beginHold(e.pointerId);
});
svg.addEventListener('pointermove',e=>{
 if(holding?.id!==e.pointerId)return;
 const box=$('reset').getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)cancelHold();
});
document.addEventListener('pointerup',e=>release(e.pointerId));
for(const event of ['pointercancel','lostpointercapture'])svg.addEventListener(event,e=>{if(holding?.id===e.pointerId)cancelHold();});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('click',e=>{
 const btn=control(e);
 if(btn&&btn.id!=='reset')act(btn.id);
});
svg.addEventListener('keydown',e=>{
 const btn=control(e);
 if(!btn||!['Enter',' '].includes(e.key))return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(btn.id==='reset')beginHold('key');
 else{act(btn.id);if(!dialog.open)$(btn.id)?.focus({preventScroll:true});}
});
document.addEventListener('keyup',e=>{if(['Enter',' '].includes(e.key))release('key');});
svg.addEventListener('focusout',e=>{if(holding?.id==='key')cancelHold()});
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',cancelHold);
let sizeFrame;
window.addEventListener('resize',()=>{
 cancelHold();cancelAnimationFrame(sizeFrame);sizeFrame=requestAnimationFrame(()=>layout(false));
});

// 內建檢查不改變遊戲進度，不產生音效。
window.SELF_CHECK=()=>{
 const checks=[];
 const add=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 const ids=colors.map(c=>c.id);
 const keys=['red','orange','yellow','green','purple','brown','pink','white'];
 const modes=Object.values(presets).every((p,i)=>bagEqual(catalog(p.count).map(c=>c.id),keys.slice(0,i===2?8:6)));
 add('色盤與難度',modes&&bagEqual(ids,keys)&&document.querySelectorAll('.tub').length===cfg.count,'簡單 6 色、普通 6 色、困難 8 色');
 add('食物對應',pool.length===24&&new Set(pool.map(f=>f.id)).size===24&&pool.every(f=>ids.includes(f.color))&&ids.every(id=>pool.filter(f=>f.color===id).length===3),pool.length+' 種食物，每色 3 種');
 const validArt=pool.every(f=>fruitArt[f.id]&&$('food-'+f.id)?.childElementCount)&&Object.keys(names).every(k=>animal(k).includes('<path'))&&$('chef')?.querySelector('path');
 add('向量插圖',validArt&&!/\p{Extended_Pictographic}/u.test(document.body.innerText),'24 種食物、4 位動物客人與企鵝店長');
 add('順序與數量',bagEqual(['red','yellow'],['yellow','red'])&&bagEqual(['red','yellow','red'],['red','red','yellow'])&&!bagEqual(['red','red'],['yellow','red'])&&!bagEqual(['red'],['red','red']),'順序可交換，重複顏色按球數比對');
 const remote=[...document.querySelectorAll('script[src],link[href],img[src],audio[src],source[src],image[href],use[href]')].filter(e=>!(e.getAttribute('src')||e.getAttribute('href')||'').startsWith('#'));
 add('離線資源',!remote.length,'外部資源 '+remote.length+' 個');
 const ring=$('ring'),off=Number(ring.getAttribute('stroke-dashoffset')),full=Number(ring.getAttribute('r'))*Math.PI*2;
 add('長按重置',HOLD===800&&C===full&&(holding?off>=0&&off<=C:off===C),HOLD+' 毫秒，'+(holding?'按壓中':'待機偏移量 '+off+'，圓周長 '+full));
 const allIDs=[...document.querySelectorAll('[id]')].map(n=>n.id);
 add('圖層識別',allIDs.length===new Set(allIDs).size&&[...svg.querySelectorAll('use')].every(n=>$(n.getAttribute('href').slice(1))),'檢查圖層重名和遺失的圖案');
 add('訂單範圍',queue.length===cfg.guests&&queue.every(q=>q.order.length>=cfg.min&&q.order.length<=cfg.max&&q.order.every(f=>keys.indexOf(f.color)<cfg.count)&&(cfg.repeat||new Set(q.order.map(f=>f.color)).size===q.order.length)),cfg.guests+' 位客人，每單 '+cfg.min+' 至 '+cfg.max+' 球');
 return {passed:checks.every(c=>c.passed),checks};
};
init();requestAnimationFrame(animate);
})();
