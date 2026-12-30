'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const palette={
sun:['#fff69e','#ffda52','#ee9e2c'],red:['#ff9780','#f56555','#d74a3f'],sky:['#a2e0f4','#69bce3','#3985b9'],
mint:['#b5eaa3','#6ccc9b','#479c79'],leaf:['#c1e67c','#8ccd54','#56a252'],peach:['#ffccb3','#ff9981','#ed7762'],
pink:['#ffdcdf','#ffa1bc','#e66b96'],plum:['#efc7e8','#ce8ecb','#a465a3'],white:['#fffef5','#fff5dd','#f0d4ac'],
wood:['#f7c58a','#c98b52','#9f5732'],honey:['#ffdf95','#f5ba5e','#d88c38'],aqua:['#a7efe2','#5bc6c4','#379ca7'],
purple:['#c4c0ff','#9e93e0','#7b6cbf'],orange:['#ffcd70','#ff943a','#ed6729'],gray:['#b3bac9','#707c8b','#4c5165']
};
$('#defs').insertAdjacentHTML('beforeend',Object.entries(palette).map(([id,[a,b,c]])=>
'<linearGradient id="'+id+'" x1=".3" y1="0" x2=".63" y2="1"><stop stop-color="'+a+'"/><stop offset=".6" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join(''));
const starIcon=(on,solid=false)=>'<svg class="'+(on?'filled':'')+'" viewBox="0 0 24 24"><use href="#star" fill="'+(solid?'currentColor':on?'url(#sun)':'#d9c3a3')+'" stroke="'+(solid?'currentColor':on?'#b27932':'#b59876')+'" stroke-width="1.5"/></svg>';
$$('.wood').forEach(el=>{
 el.insertAdjacentHTML('afterbegin','<svg class="grain full"><rect width="100%" height="100%" fill="url(#timber)"/><path fill="#ecc18a" d="M0 0L27 27V1500H0Z"/><path fill="url(#sidewood)" d="M0 0L30 30V1500H0Z"/><svg x="100%" width="40" height="100%" style="overflow:visible"><rect x="-26" width="26" height="100%" fill="#e8b674"/><rect x="-26" width="26" height="100%" fill="url(#sidewood)"/></svg></svg>');
});
for(let [x,y] of [['left','top'],['right','top'],['left','bottom'],['right','bottom']])
 $('.board').insertAdjacentHTML('beforeend','<i class="stud" style="'+x+':.72em;'+y+':.72em"></i>');

// 物件以 120 × 120 設計，輸出雙倍座標，讓線稿粗細固定為 2.5。
const colors=c=>palette[c]?'url(#'+c+')':c||'none';
const attrs=(c,d=false)=>' fill="'+colors(c)+'"'+(d?' class="paint" stroke="none"':'');
const P=(c,d,a=false)=>'<path d="'+d.replace(/-?(?:\d*\.)?\d+/g,n=>Number(n)*2)+'"'+attrs(c,a)+'/>';
const E=(c,x,y,r,h=r,d=false)=>'<ellipse cx="'+2*x+'" cy="'+2*y+'" rx="'+2*r+'" ry="'+2*h+'"'+attrs(c,d)+'/>';
const C=(x,y,r,c='white')=>E(c,x,y,r);
const L=d=>P('',d),A=(c,d)=>P(c,d,true),S=d=>'<path class="paint" d="'+d.replace(/-?(?:\d*\.)?\d+/g,n=>Number(n)*2)+'" fill="none" stroke="#fffdf1" stroke-width="6" opacity=".74"/>';
const eye=(x,y,r=2.7)=>E('#593328',x,y,r,r*1.22,true)+E('white',x+.7,y-1,1,1,true);
const cheeks=(x,y)=>E('#f58d79',x,y,4.7,2.7,true);
const lib=new Map();
function add(id,name,art){lib.set(id,{id,name,art})}
add('bag','書包',
P('mint','M42 24C42 0 77 0 77 24H70C70 9 49 9 49 24Z')+
P('sun','M79 28Q111 4 111 66L108 88 98 92Q109 16 84 37Z')+
P('red','M21 65Q21 21 49 21L73 21Q99 21 101 60L105 88Q105 110 61 111T15 91Z')+
P('peach','M18 67Q8 66 10 86Q10 99 19 99L23 70ZM96 67Q110 64 110 76V92Q109 99 100 100Z')+
P('mint','M23 53Q24 18 44 18H69Q88 18 93 48Q96 65 60 66Q22 64 23 53Z')+
P('peach','M45 31Q44 28 62 29Q72 29 71 37L70 42Q69 48 47 45Q41 45 45 31Z')+
P('sun','M27 78Q27 74 48 76Q53 77 51 97Q50 103 34 100Q26 99 27 78ZM68 76Q91 72 92 78Q95 100 86 101Q66 105 67 96Z')+
L('M28 82Q39 94 51 83M68 82Q80 93 92 82')+
P('sun','M53 59Q59 57 65 59V73Q59 79 53 73Z')+A('#ac6342','M57 63H61V70H57Z')+A('#cd7458','M49 36Q58 33 66 36V38Q56 36 49 38Z')+E('#ba683d',40,91,1.9,1.9,true)+E('#ba683d',80,91,1.9,1.9,true)+S('M32 40Q33 29 41 26'));
add('boot','雨靴',
P('sky','M23 29L81 29Q75 61 87 69C99 74 113 76 112 95Q111 109 72 107L20 103Q14 100 19 82Q25 54 23 29Z')+
A('sun','M29 39L32 39Q31 73 26 101L23 99Q29 66 29 39ZM35 39L38 39Q37 73 32 101L29 99Q35 66 35 39ZM60 104Q60 73 83 64L92 71Q73 79 73 106Z')+
P('sky','M16 17Q19 9 54 10Q88 10 87 18L85 35Q83 41 51 40Q18 40 17 34Z')+
E('#477b97',51.5,18.5,29,5.5)+P('aqua','M18 94Q89 106 112 90L112 97Q109 110 70 109L18 105Z')+S('M43 48L41 62M92 79Q102 81 103 86'));
add('umbrella','雨傘',
P('wood','M57 9Q57 3 63 6L63 95Q63 114 47 114Q30 114 32 98Q33 92 40 96C41 108 57 109 57 95Z')+
P('red','M6 61C6 32 31 12 60 12C90 12 114 33 114 61Q96 47 79 61Q60 48 41 61Q24 48 6 61Z')+
P('sun','M41 61Q41 29 60 12Q79 29 79 61Q60 48 41 61Z')+
P('red','M32 98Q33 92 40 96C41 108 57 109 57 95V84H63V95Q63 114 47 114Q30 114 32 98Z')+S('M20 40Q27 28 39 24M54 32L57 26'));
add('ball','沙灘球',C(60,60,50,'sun')+
P('red','M68 34Q46 16 20 30Q53-10 93 22Q76 21 68 34Z')+
P('mint','M68 34Q79 19 93 22Q120 47 105 81Q108 49 68 34Z')+
P('sky','M68 34Q21 31 10 62Q11 89 34 103Q24 65 68 34Z')+
P('red','M68 34Q86 73 61 110Q87 109 101 89Q105 61 68 34Z')+
C(68,34,10)+S('M22 53L18 64M19 72L21 77'));
add('apple','蘋果',P('wood','M58 39Q58 19 46 13L52 8Q65 18 64 39Z')+
P('leaf','M62 29Q63 9 94 8Q85 32 62 29Z')+A('#619547','M62 29L85 14 68 29Z')+
P('red','M59 34C17 14 1 59 22 94Q35 117 57 108Q61 106 66 108C106 120 125 40 90 32Q76 27 59 34Z')+
L('M47 39Q60 46 73 39')+S('M27 62Q28 50 37 47M27 71L28 74'));
add('bear','泰迪熊',
C(32,26,14,'honey')+C(88,26,14,'honey')+E('peach',32,26,8,8,true)+E('peach',88,26,8,8,true)+
P('honey','M42 56Q29 53 13 75C6 88 22 96 35 80L35 99Q61 114 86 99L85 80C99 99 116 86 105 72Q91 53 78 56Z')+
E('white',60,84,16,18)+E('honey',60,40,34,29)+E('white',60,49,17,12,true)+eye(45,39,3)+eye(75,39,3)+cheeks(36,48)+cheeks(84,48)+
A('#693725','M54 45Q60 41 66 45Q60 56 54 45Z')+L('M60 49V53Q55 57 52 53M60 53Q65 57 68 53')+
E('honey',32,97,15,15)+E('honey',88,97,15,15)+E('white',31,98,8,9,true)+E('white',89,98,8,9,true)+
A('red','M60 68Q36 52 46 78L60 72Q83 86 74 61Z')+E('sun',60,70,4,4,true));

add('teapot','茶壺',P('aqua','M83 43C127 16 122 91 85 89L86 80C115 75 113 31 87 55Z')+
P('aqua','M38 57Q22 60 18 36L5 38C17 48 8 76 36 82Z')+
P('aqua','M36 36Q14 63 34 94Q52 110 85 96Q107 76 84 36Z')+
P('pink','M32 38Q37 23 60 23Q82 23 89 38Q62 44 32 38Z')+
C(60,18,7,'sun')+E('white',60,68,16)+A('pink','M60 78C32 58 61 56 60 64C70 51 79 66 60 78Z')+S('M39 50L36 59'));
add('key','鑰匙',P('sun','M45 61C13 70-3 32 21 15C44-2 74 19 62 48L111 94 97 109 87 99 80 106 69 95 76 88 68 80 60 88 50 78 57 71Z')+C(33,31,11,'#fff7e0')+S('M19 21Q28 10 44 17M64 62L98 94'));
add('hat','帽子',E('honey',60,82,54,19)+P('sun','M22 77Q22 22 60 22Q97 22 98 77Q59 95 22 77Z')+P('red','M23 62Q60 76 97 62L98 77Q60 94 22 77Z')+
A('pink','M84 70Q60 52 69 85L84 77Q113 93 101 60Z')+E('orange',84,74,6,6,true)+S('M34 50Q37 35 49 33'));
add('scissors','剪刀',P('gray','M35 79L84 11Q98 0 89 29L48 88Z')+P('gray','M74 87L29 26Q19-2 36 12L87 77Z')+C(60,58,5,'sun')+C(32,89,20,'red')+C(32,89,11)+C(88,89,20,'sky')+C(88,89,11)+S('M18 86Q20 78 28 76M76 83L80 78'));
add('banana','香蕉',P('sun','M11 83Q62 102 83 29L82 13 96 9 98 28C118 75 68 132 12 93Z')+
L('M18 90Q73 111 94 37')+A('#8f5639','M82 13L96 9 97 16 83 21ZM11 83L18 86 17 96 12 93Z')+S('M78 60Q69 80 50 86'));
add('berry','草莓',
P('red','M60 111C47 110 6 60 21 36Q31 21 60 28Q90 20 101 41C111 66 73 111 60 111Z')+
P('leaf','M53 25L48 11 58 7 64 24Q77 14 94 22L77 29 88 44 66 37 59 51 50 37 29 44 41 29 24 22Q39 15 53 25Z')+
[[32,53],[46,61],[73,52],[86,63],[60,70],[43,78],[71,82],[59,94]].map(([x,y])=>E('sun',x,y,2.1,3.6,true)).join('')+S('M30 42L28 47'));
add('carrot','紅蘿蔔',P('leaf','M64 44Q52 11 66 11Q76 8 74 30C99-16 119 20 88 33C124 23 119 54 79 52Z')+
P('orange','M12 105Q37 28 61 29C79 29 99 50 86 65Q69 86 17 110Q11 112 12 105Z')+L('M41 43L53 52M30 64L39 71M59 84L50 76M81 68L68 60')+S('M53 38Q58 34 66 38'));
add('ice','冰淇淋',P('honey','M31 56L57 111Q60 116 64 110L89 56Z')+A('#d48841','M40 74L69 93 67 97 44 82ZM50 62L75 80 73 83 44 62ZM46 86L79 61 85 61 48 90ZM54 101L73 86 70 93 56 104Z')+
P('pink','M29 46C25 4 92 2 91 46C111 69 81 75 76 61Q61 79 45 61C37 78 10 64 29 46Z')+C(61,14,8,'red')+S('M40 39Q42 29 49 28')+
A('#fff1ce','M58 38L66 32 68 35 60 41ZM75 44L79 51 75 52 72 46ZM43 48L50 51 49 55 41 51Z'));
add('donut','甜甜圈',
'<path fill-rule="evenodd" fill="url(#honey)" d="M220 120C220 253 20 253 20 120C20-13 220-13 220 120ZM154 120C154 75 86 75 86 120C86 165 154 165 154 120Z"/>'+
'<path fill-rule="evenodd" fill="url(#pink)" d="M216 119Q197 165 183 148Q166 145 162 172Q142 210 115 183Q100 166 88 179Q55 197 47 160Q49 143 25 136C-1-9 217-30 216 119ZM154 120C154 75 86 75 86 120C86 165 154 165 154 120Z"/>'+
S('M29 43Q33 32 45 28')+A('#fff8ae','M37 62L43 69 40 72 34 65ZM72 27L80 33 77 37 69 31ZM49 81L59 79 60 83 50 85Z')+
A('#68bcbd','M87 50L92 42 96 44 91 53ZM49 34L55 27 58 31 52 37ZM70 77L77 70 80 74 73 81Z'));
add('cake','杯子蛋糕',P('sky','M21 60H99L88 106Q60 113 32 106Z')+L('M40 70L46 107M60 67V109M80 70L74 107')+
P('pink','M25 68Q7 62 20 48L30 42Q25 28 43 27Q50 13 69 15Q66 24 81 28Q94 31 90 43Q117 57 95 68Q76 65 60 69Z')+
L('M30 42Q49 37 65 40Q84 44 90 43M44 27L63 29')+C(63,15,9,'red')+S('M28 54L38 51')+
A('#fff1ab','M58 47L64 52 62 55 55 50ZM80 54L88 49 90 52 82 57Z'));
add('duck','小黃鴨',P('sun','M59 55C70 26 44 7 25 22Q6 36 23 62C5 103 80 121 103 85Q113 72 111 53Q100 65 88 60Q72 52 59 55Z')+
P('orange','M22 45Q14 50 6 47Q1 63 28 57Z')+eye(32,38,3.5)+cheeks(37,49)+
P('honey','M46 73Q51 61 66 67Q80 74 89 68Q82 95 58 89Q44 84 46 73Z')+S('M25 30L32 26M52 73L60 71'));
add('boat','帆船',P('red','M8 80H112L92 104H32Z')+A('#fff5ce','M16 87H106L102 92H20Z')+
P('wood','M55 10H60V80H55Z')+P('sun','M49 23L49 73H11Z')+
P('sky','M65 26Q94 42 105 73H65Z')+P('red','M59 9L91 16 59 23Z')+A('#fff7d9','M66 55H96L99 61H66Z')+S('M28 61L40 43'));
add('car','小汽車',P('red','M9 81Q4 56 27 53L39 31Q45 21 74 25Q85 27 93 53Q115 56 113 81Q112 90 104 90H16Q9 90 9 81Z')+
P('sky','M36 53L47 34H60V53ZM67 34Q80 32 84 53H67Z')+C(31,86,15,'gray')+C(89,86,15,'gray')+C(31,86,7)+C(89,86,7)+E('sun',105,67,6,5,true)+S('M20 63L29 62M67 62H73'));
const twin=s=>s+'<g transform="translate(240 0) scale(-1 1)">'+s+'</g>';
add('butterfly','蝴蝶',twin(P('plum','M57 59C12-26-15 42 31 66C-10 103 47 127 58 78Z')+E('pink',30,42,11,14,true)+E('sun',37,85,9,10,true)+S('M20 26L25 23')+L('M57 42Q57 23 43 15'))+
E('wood',60,71,8,27)+C(60,46,10,'honey')+eye(56,46,1.6)+eye(64,46,1.6));
add('starfish','海星',P('orange','M46 41Q60-24 74 41Q145 34 86 73Q111 135 60 93Q8 135 34 73Q-24 34 46 41Z')+
eye(48,61)+eye(72,61)+cheeks(40,69)+cheeks(80,69)+L('M54 68Q60 77 66 68')+
[[60,32],[60,43],[29,53],[91,53],[43,88],[77,88]].map(([x,y])=>E('sun',x,y,3,3,true)).join('')+S('M58 22L60 17'));
add('whale','小鯨魚',P('sky','M89 73Q99 70 99 54Q83 51 86 34Q101 34 104 43Q108 33 116 35Q119 48 108 56Q111 94 70 101C0 117-15 35 45 34Q79 33 89 73Z')+
P('white','M11 78Q47 91 88 83Q66 110 33 100Q17 94 11 78Z')+P('sky','M55 71Q52 105 76 81')+eye(31,63,3.3)+cheeks(35,73)+L('M14 71Q21 75 23 71')+
P('aqua','M45 28Q25 22 31 14Q40 9 45 24Q50 8 58 14Q64 21 45 28Z')+S('M23 49Q30 42 39 42'));
add('leaf','葉子',P('leaf','M22 91Q5 36 67 25Q92 20 103 10Q115 103 32 97L20 111 12 105Z')+
L('M22 99Q69 63 90 31M43 81L40 54M43 81L73 79M64 60L61 39M64 60L89 56')+S('M26 66Q28 54 38 46'));
add('flower','花朵',P('mint','M57 65H64V111H57Z')+P('leaf','M58 102Q29 103 20 77Q48 77 58 102ZM64 98Q67 74 99 75Q89 97 64 98Z')+
P('pink','M45 25C41 1 80 1 75 25C97 11 114 44 88 48C113 71 79 87 73 65C72 90 43 90 46 65C24 83 9 56 32 48C7 36 25 12 45 25Z')+C(60,45,17,'sun')+eye(54,43,1.8)+eye(66,43,1.8)+L('M57 49Q60 53 63 49')+S('M52 19Q53 15 59 14'));
add('guitar','吉他',P('honey','M72 48C63 39 47 40 43 53Q42 60 31 62C-12 69 45 135 59 101Q61 87 69 84Q89 78 72 48Z')+
P('wood','M52 61L87 23 86 17 96 6 114 23 103 34 97 33 62 70Z')+C(54,67,11,'wood')+
P('wood','M27 80L32 75 46 89 41 94Z')+A('#feebb8','M34 82L95 18 97 20 36 84ZM38 86L100 23 102 25 40 88Z')+S('M20 78L25 72M48 56L52 51'));
add('bell','鈴鐺',C(60,18,10,'sun')+C(60,98,12,'honey')+
P('sun','M15 87Q28 74 28 54C28 10 92 10 92 54Q92 74 105 87Z')+
P('honey','M16 82H104Q113 91 103 95H17Q7 90 16 82Z')+S('M40 55Q41 40 52 37')+A('#f39b36','M27 68H93L95 74H25Z'));
add('cloud','雲朵',P('sky','M24 93C-3 91 1 52 23 51Q25 32 44 34C55 10 89 20 90 48C119 43 125 91 96 93Z')+eye(45,63,3.2)+eye(75,63,3.2)+cheeks(36,72)+cheeks(84,72)+L('M54 71Q60 78 66 71')+S('M53 37Q59 28 68 30M17 65L21 61'));
add('crown','皇冠',P('sun','M10 33L39 57 60 19 81 57 110 33 97 95H23Z')+P('honey','M21 81H99L98 98H22Z')+
C(10,32,6,'red')+C(110,32,6,'red')+C(60,19,7,'red')+P('red','M60 46L71 61 60 75 49 61Z')+E('sky',33,68,5,6,true)+E('sky',87,68,5,6,true)+S('M28 87H46'));


// 題目和音效
const modes={2:{cards:4,offset:15,tilt:8},3:{cards:6,offset:13,tilt:12},4:{cards:8,offset:12,tilt:15}};
const rand=(a,b)=>a+Math.random()*(b-a);
function shuffle(array){const arr=[...array];for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
let ctx,master,sound=true;
function unlock(){
 try{
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination)}
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 }catch{}
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,true);
function tone(f,delay,len,v,timbre=1){
 if(!ctx||!master||!sound)return;
 const t=ctx.currentTime+delay;
 for(let [multiple,k,life] of [[1,1,1],[timbre,.17,.46],[timbre+2,.05,.25]]){
  let osc=ctx.createOscillator(),amp=ctx.createGain();
  osc.frequency.setValueAtTime(f*multiple,t);
  amp.gain.setValueAtTime(.00001,t);
  amp.gain.exponentialRampToValueAtTime(k*v,t+.009);
  amp.gain.exponentialRampToValueAtTime(.00001,t+len*life);
  osc.connect(amp);amp.connect(master);osc.start(t);osc.stop(t+len*life+.03);
 }
}
function chime(){[523.25,659.25,783.99].forEach((f,i)=>tone(f,i*.105,.6,.2,3.97))}
function sparkle(){tone(987.77,0,.63,.1,2.76);tone(1318.51,.128,.74,.09,2.76)}
$('#sound').onclick=()=>{
 sound=!sound;$('#sound').setAttribute('aria-pressed',sound);if(master)master.gain.value=sound ? .55 : 0;
 if(sound)tone(659,0,.5,.12,3.97)
};
const canvas=$('#puzzle'),say=$('#say'),next=$('.next'),ring=$('#ring'),reset=$('#reset');
const circumference=2*Math.PI*45;
ring.setAttribute('stroke-dasharray',circumference);
const DIFFS=['easy','normal','hard'], SIZE={easy:2,normal:3,hard:4}, DIFF_NAMES={easy:'簡單',normal:'普通',hard:'困難'};
const store=window.KPBStorage('overlap-line-finder');
function readDiff(){try{const v=store.get('diff');if(DIFFS.includes(v))return v}catch{}return 'easy'}
function persistDiff(){try{store.set('diff',diffKey)}catch{}}
function paintDiff(){
 const name=DIFF_NAMES[diffKey];
 $('#diffLabel').textContent=name;
 $('#diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
}
let diffKey=readDiff(),n=SIZE[diffKey],targets=[],options=[],found=new Set(),mistakes=0,helpId,helpTimer,hold,active=null;
let pending=[],roundNo=0,completed=false;
const recent=new Map([[2,[]],[3,[]],[4,[]]]);
const after=(ms,fn)=>pending.push(setTimeout(fn,ms));
const msg=()=>{say.innerHTML='看一看重疊的線條，<br>找出這 <strong>'+n+'</strong> 個物品吧！'};
const icon=(id,kind='')=>'<g class="'+kind+'" stroke="#77472b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+lib.get(id).art+'</g>';
const check='<svg class="check" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.7" fill="url(#mint)" stroke="#579f6d" stroke-width="2"/><path d="M11 20L18 27 30 13" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" stroke="white" fill="none"/></svg>';
function update(){
 const score=found.size+'/'+n;
 $('#count').textContent=score;$('#badge').textContent='已找到 '+score+' 樣';
 $('#stars').innerHTML=Array.from({length:n},(_,i)=>starIcon(i<found.size)).join('');
}
function newPuzzle(size=n){
 stopHold();clearHelp();pending.forEach(clearTimeout);pending=[];completed=false;mistakes=0;found.clear();n=size;$('main').dataset.size=n;
 canvas.classList.remove('solved');next.hidden=true;$('#hint').disabled=false;
 $('#party').replaceChildren();
 const rules=modes[n],intro=!roundNo&&n===3;let pool,stamp;
 do{
  pool=shuffle(lib.keys());targets=pool.slice(0,n);
  if(intro){targets=['bag','boot','umbrella'];pool=targets.concat(['ball','apple','bear'])}
  stamp=targets.slice().sort().join('/');
 }while(recent.get(n).includes(stamp));
 recent.get(n).push(stamp);if(recent.get(n).length>96)recent.get(n).shift();
 options=shuffle(pool.slice(0,rules.cards));roundNo++;
 paintDiff();
 msg();update();
 const phase=rand(-.28,.28);
 const poses=targets.map((id,i)=>{
   let a=phase+i*2*Math.PI/n,off=2*rules.offset;
   let dx=off*Math.cos(a),dy=off*Math.sin(a),angle=rand(-rules.tilt,rules.tilt);
   if(intro){[dx,dy,angle]=[[26,12,5],[-25,19,-6],[0,-25,12]][i]}
   return {dx,dy,angle,s:rand(.9,1.1)};
 });
 canvas.innerHTML=targets.map(id=>'<g class="piece" data-id="'+id+'"><g transform="translate(-120 -120)"><g class="colors">'+icon(id)+'</g><g class="outlines">'+icon(id,'contour')+'</g></g></g>').join('');
 pieces().forEach((p,i)=>{
   const {dx,dy,angle,s}=poses[i],bb=p.getBBox();
   const a=angle*Math.PI/180,c=Math.cos(a),t=Math.sin(a);
   let limit=s;
   for(const x of [bb.x-2,bb.x+bb.width+2])for(const y of [bb.y-2,bb.y+bb.height+2]){
     const rx=c*x-t*y,ry=t*x+c*y;
     limit=Math.min(limit,(156-Math.sign(rx)*dx)/Math.abs(rx),(140-Math.sign(ry)*dy)/Math.abs(ry))
   }
   const k=Math.max(.9,limit);
   const xs=[],ys=[];
   for(const x of [bb.x-2,bb.x+bb.width+2])for(const y of [bb.y-2,bb.y+bb.height+2]){
    xs.push(k*(c*x-t*y));ys.push(k*(t*x+c*y))
   }
   const shift=(d,list,b)=>Math.min(b-Math.max(...list),Math.max(d,-b-Math.min(...list)));
   const pos='translate('+shift(dx,xs,156)+'px,'+shift(dy,ys,140)+'px) rotate('+angle+'deg) scale('+k+')';
   p.style.transition='none';p.style.transform=pos;
 });
 canvas.getBoundingClientRect();pieces().forEach(p=>p.style.transition='');
 $('.cubby').style.setProperty('--columns',rules.cards/2);
 $$('.row').forEach((row,i)=>{
  row.innerHTML=options.slice(i*n,(i+1)*n).map(id=>'<button class="card" aria-label="'+lib.get(id).name+'" data-id="'+id+'"><svg aria-hidden="true" class="art" viewBox="0 0 240 240">'+icon(id)+'</svg></button>').join('');
 });
}
const pieces=()=>$$('.piece');
const card=id=>$('.card[data-id="'+id+'"]');
const layer=id=>$('.piece[data-id="'+id+'"]');
function clearHelp(){
 clearTimeout(helpTimer);$$('.hint,.tip').forEach(el=>el.classList.remove('hint','tip'));helpId=null;
}
function hint(auto=false){
 if(completed)return;
 const id=auto&&helpId&&!found.has(helpId)?helpId:shuffle(targets.filter(x=>!found.has(x)))[0];
 clearHelp();helpId=id;
 const p=layer(id);canvas.append(p);p.getBoundingClientRect();p.classList.add('hint');
 if(auto&&mistakes>=3)card(id).classList.add('tip');
 say.innerHTML=auto&&mistakes>=3?'找找發亮的圖卡，<br>點一下試試看！':'看，有線條亮了！<br>它是哪個物品呢？';
 sparkle();helpTimer=setTimeout(()=>{p.classList.remove('hint');msg()},1500);
}
function pick(btn){
 if(completed||btn.disabled)return;
 const id=btn.dataset.id;
 if(!targets.includes(id)){
  tone(260,0,.27,.23,2.62);mistakes++;
  btn.classList.remove('wobble');btn.getBoundingClientRect();btn.classList.add('wobble');
  if(mistakes>=2)hint(true);
  else if(!$('.hint'))say.innerHTML='沒關係，再看看！<br>找找一樣的輪廓。';
  return;
 }
 clearHelp();mistakes=0;found.add(id);chime();btn.disabled=true;btn.classList.add('locked');btn.insertAdjacentHTML('beforeend',check);
 btn.setAttribute('aria-label',lib.get(id).name+'，已找到');
 const p=layer(id);canvas.prepend(p);p.classList.add('found','reveal');after(870,()=>p.classList.remove('reveal'));
 update();say.innerHTML='找到<strong>'+lib.get(id).name+'</strong>了！<br>還有 '+(n-found.size)+' 個喔！';
 if(found.size===n){
  completed=true;$('#hint').disabled=true;$$('.card').forEach(b=>b.disabled=true);
  say.innerHTML='全部找到了！<br>小偵探真厲害！';after(530,celebrate);
 }
}
function celebrate(){
 canvas.classList.add('solved');
 const layout={2:[[-78,-19,.635],[78,-19,.635]],3:[[-74,-71,.52],[74,-71,.52],[0,46,.50]],4:[[-74,-75,.49],[74,-75,.49],[-74,39,.49],[74,39,.49]]};
 pieces().forEach((p,i)=>{let [x,y,s]=layout[n][i];p.style.transform='translate('+x+'px,'+y+'px) rotate(0deg) scale('+s+')'});
 [659.25,783.99,987.77,1046.5].forEach((f,i)=>tone(f,.125*i,i===3 ? .95 : .52,.17,2.99));
 const inks=['#f49175','#eebb41','#83cbb1','#84bedc','#d19acd'];
 $('#party').innerHTML=Array.from({length:60},(_,i)=>{
   const a=' x="'+rand(1,98)+'%" y="-18" fill="'+inks[i%5]+'" style="animation-delay:'+rand(0,.55)+'s"';
   return i%3?'<rect width="9" height="16" rx="3"'+a+'/>':'<use href="#star"'+a+'/>';
 }).join('');
 after(470,()=>{next.hidden=false});after(2700,()=>$('#party').replaceChildren());
}
$('.cubby').onclick=e=>{const btn=e.target.closest('.card');if(btn)pick(btn)};
next.onclick=()=>newPuzzle();
$('#hint').onclick=()=>hint();
$('#diffPlaque').onclick=()=>{window.KPBDiffPicker?.open()};
function setDiff(key){
 if(!DIFFS.includes(key)||SIZE[key]===n)return;
 diffKey=key;persistDiff();tone(540,0,.29,.14,3);newPuzzle(SIZE[key]);
}
function stopHold(){
 if(hold){cancelAnimationFrame(hold.frame);clearTimeout(hold.timer)}
 hold=null;active=null;ring.setAttribute('stroke-dashoffset',circumference);
}
function startHold(id){
 if(hold)return;active=id;
 hold={start:performance.now()};
 function fill(){
  if(!hold)return;
  const done=Math.min((performance.now()-hold.start)/800,1);
  ring.setAttribute('stroke-dashoffset',circumference*(1-done));
  if(done<1)hold.frame=requestAnimationFrame(fill);
 }
 hold.timer=setTimeout(()=>{if(!hold)return;tone(420,0,.42,.15,3);newPuzzle()},800);fill();
}
reset.onpointerdown=e=>{
 if(active!==null||e.button!==0)return;
 e.preventDefault();reset.setPointerCapture(e.pointerId);startHold(e.pointerId);
};
reset.onpointermove=e=>{
 if(active!==e.pointerId)return;const r=reset.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)stopHold()
};
for(const kind of ['pointerup','pointercancel','lostpointercapture'])reset.addEventListener(kind,e=>{if(active===e.pointerId)stopHold()});
reset.oncontextmenu=e=>e.preventDefault();
reset.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('key')}};
reset.onkeyup=()=>{if(active==='key')stopHold()};
reset.onblur=()=>{if(active==='key')stopHold()};
window.addEventListener('blur',stopHold);document.addEventListener('visibilitychange',stopHold);
window.SELF_CHECK=()=>{
 const ids=pieces().map(p=>p.dataset.id),cards=$$('.card').map(b=>b.dataset.id),vb=canvas.viewBox.baseVal;
 const boundsValid=pieces().every(p=>{
  const b=p.getBBox(),mat=canvas.getScreenCTM().inverse().multiply(p.getScreenCTM());
  return [b.x-2,b.x+b.width+2].every(x=>[b.y-2,b.y+b.height+2].every(y=>{
   let pt=canvas.createSVGPoint();pt.x=x;pt.y=y;pt=pt.matrixTransform(mat);
   return pt.x>vb.x&&pt.x<vb.x+vb.width&&pt.y>vb.y&&pt.y<vb.y+vb.height;
  }))
 });
 return {librarySize:lib.size,uniqueTargets:new Set(ids).size===ids.length,allTargetsPresentInOptions:ids.every(x=>cards.includes(x))&&new Set(cards).size===cards.length,boundsValid,difficultyValid:ids.length===n&&cards.length===modes[n].cards&&$('#diffLabel').textContent===DIFF_NAMES[diffKey],resetRingIdle:!hold&&Number(ring.getAttribute('stroke-dashoffset'))===circumference,starSync:$$('#stars .filled').length===found.size&&$$('.locked').length===found.size};
};
window.KPBDiffPicker?.mount({getDiff:()=>diffKey,setDiff});
newPuzzle();
