'use strict';
(()=>{
const $=id=>document.getElementById(id),game=$('game');
const ink='#6b4c35',cream='#fff9ed',gold='#f6bd48',red='#eb7768',leaf='#8bb873',blue='#83bce0',pink='#f3a6ac';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,fill='none',extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const ell=(x,y,rx,ry,c,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c==="transparent"?'white':c}" ${c==="transparent"?'fill-opacity="0"':''} ${extra}/>`;
const dot=(x,y,r,c,extra='')=>ell(x,y,r,r,c,extra);
const rect=(x,y,w,h,r,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c==="transparent"?'white':c}" ${c==="transparent"?'fill-opacity="0"':''} ${extra}/>`;
const group=(content,attrs='')=>`<g ${attrs}>${content}</g>`;
const at=(x,y,c,k=1,angle=0)=>group(c,`transform="translate(${x} ${y}) rotate(${angle}) scale(${k})"`);
const cls=(name,c)=>group(c,`class="${name}"`);
const use=(name,x=0,y=0,k=1,deg=0)=>`<use href="#${name}" xlink:href="#${name}" transform="translate(${x} ${y}) rotate(${deg}) scale(${k})"/>`;
const text=(x,y,s,size=28,color=ink,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}" ${extra}>${s}</text>`;
const paint=(c,width=2.7,color=ink)=>group(c,`stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`);
const line=(d,c=ink,w=2.5,extra='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const no='stroke="none"';
const shade=(d,c='#92542c',a=.17)=>path(d,c,`stroke="none" opacity="${a}"`);
const gleam=d=>line(d,'#fffdf2',3.6,'opacity=".72"');
const grad=(id,colors,xy='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${xy}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const fill=id=>'url(#'+id+')';
const symbol=(id,c)=>`<g id="${id}">${c}</g>`;
const outline=(w,h,r=14)=>rect(-w/2,-h/2,w,h,r,'none','class="focus"');
const press=(key,label,c,params='')=>group(c,`role="button" tabindex="0" data-act="${key}" aria-label="${label}" ${params}`);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
const rotate=(c,angle,x=50,y=50)=>group(c,`transform="rotate(${angle} ${x} ${y})"`);
const goldStar='M0 -23Q2 -24 5 -18L9 -9 20 -7Q26 -6 22 -1L14 7 16 18Q17 24 11 21L0 15 -11 21Q-17 24 -16 18L-14 7 -22 -1Q-26 -6 -20 -7L-9 -9 -4 -19Q-2 -23 0 -23Z';
const art={};
const category=['飲食','穿戴','玩具','旅行日用'];
function item(id,name,cat,draw){
 art[id]={id,name,category:category[cat],svg:()=>`<svg id="art-${id}" viewBox="0 0 100 100" width="100" height="100" overflow="visible">${paint(draw())}</svg>`};
}
const bottle=()=>path('M29 39C28 71 4 82 22 88Q50 97 78 88C96 82 72 71 71 39','none','stroke-width="7"')+line('M29 39C28 71 4 82 22 88Q50 97 78 88C96 82 72 71 71 39','#f1c556',3.5)+rect(56,12,19,15,7,'none','stroke-width="7"')+rect(56,12,19,15,7,'none','stroke="#78afd4" stroke-width="3.5"')+rect(30,22,40,72,9,fill('ocean'))+path('M30 83Q50 90 70 83V89Q70 96 50 96Q30 96 30 89Z','#f7cd65')+rect(28,31,44,8,4,'#ffcf61')+path('M31 30L32 13Q32 5 50 5Q68 5 68 13L69 30Q52 36 31 30Z',fill('ocean'))+line('M37 12Q51 17 63 12','#5d839a',1.9)+gleam('M38 46V75M39 17V24');
item('bottle','水壺',0,bottle);
item('apple','蘋果',0,()=>path('M50 30C27 16 7 34 12 61C15 83 32 98 50 90C68 98 85 82 88 61C93 34 73 16 50 30Z',fill('apple'))+shade('M80 34C92 64 59 95 22 78Q34 99 50 90Q82 101 88 58Q90 42 80 34Z')+line('M42 32Q51 35 58 32')+path('M48 32Q48 19 42 10L48 8Q55 19 52 32','#a77548')+path('M53 23Q52 5 80 5Q74 25 53 23Z',leaf)+line('M53 23 69 12','#62864f',1.8)+gleam('M25 50Q26 41 35 38')+dot(24,57,2.2,cream,no));
item('banana','香蕉',0,()=>rotate(path('M23 16Q21 58 82 70Q83 80 70 84Q24 92 15 46L15 20Z','#f1bb3e')+path('M18 18Q24 63 88 50L92 55Q70 91 29 69Q12 58 12 21Z',fill('sun'))+path('M18 22Q40 52 80 34L85 38Q70 66 33 56Q16 50 13 23Z','#ffe776')+path('M12 24 9 12 18 9 23 22Z','#ae7940')+gleam('M31 44Q48 53 69 45')+line('M88 51 91 55M80 35 84 38M76 72 80 74','#976038',3.3),-13));
item('burger','漢堡',0,()=>rect(12,62,76,26,13,'#e9a352')+rect(10,49,80,25,12,'#935135')+path('M9 53 83 48 87 53 61 71 33 59Z','#ffdc5c')+rect(13,40,73,15,7,'#ee6a56')+path('M10 36Q1 51 17 48Q22 46 29 51T43 50Q50 45 57 50T70 48Q77 46 84 49T91 39Z','#8ec45f')+path('M9 36C11 2 86 -1 91 36Q92 45 50 44Q8 45 9 36Z',fill('bread'))+seq(8,i=>ell([23,31,37,45,51,60,69,77][i],[31,23,32,18,27,20,31,26][i],2.3,1.5,'#fff2b6',no))+gleam('M23 24Q29 18 39 16'));
item('berry','草莓',0,()=>path('M50 92C34 92 -7 31 29 22Q50 13 71 22C107 31 66 92 50 92Z',fill('apple'))+seq(4,r=>seq(4-r,i=>ell(29+r*7+i*14,40+r*12,1.95,3,'#ffe99b',no)))+path('M50 19Q52 9 61 6L65 10Q58 15 57 20Q75 12 83 23L63 27 68 36 51 29 37 37 38 27 16 23Q25 14 40 18L36 8Q46 10 50 19Z',leaf)+gleam('M20 42 23 35'));
item('donut','甜甜圈',0,()=>path('M93 54A43 40 0 1 1 7 54A43 40 0 1 1 93 54M65 53A15 14 0 1 1 35 53A15 14 0 1 1 65 53',fill('bread'),'fill-rule="evenodd"')+path('M8 47Q8 22 33 12Q60 1 82 23Q99 42 87 58Q82 61 79 72Q76 83 65 79Q54 75 51 83Q42 89 35 81Q31 72 22 72Q13 71 15 62Q6 56 8 47ZM65 46A15 13 0 1 1 35 46A15 13 0 1 1 65 46',pink,'fill-rule="evenodd"')+seq(12,i=>rotate(line('M47 18l4 4',[cream,'#f8d449','#71bccc'][i%3],3.3),i*30,50,46)));
item('juice','果汁',0,()=>path('M58 28V12L80 6','none','stroke-width="8"')+line('M58 28V12L80 6','#f59d94',4)+path('M20 33 36 22H77L64 33Z','#ffedac')+path('M64 33 77 22V82L64 93Z','#f49448')+rect(20,33,44,60,2,'#ffd16e')+path('M21 45 63 49V81L21 77Z','#fff4cc',no)+dot(42,64,12,'#ff9946')+path('M42 53Q43 43 54 47Q50 55 42 53Z',leaf)+gleam('M35 64 37 60'));
item('cookie','餅乾',0,()=>path('M48 7Q64 4 73 14Q88 15 88 31Q99 39 92 55Q98 72 80 79Q76 93 60 91Q46 99 33 90Q14 90 13 73Q2 64 8 51Q3 35 16 26Q19 13 32 13Q40 5 48 7Z',fill('bread'))+seq(8,i=>ell([26,47,69,41,77,23,56,39][i],[31,22,34,48,59,61,70,80][i],4.6,4.1,'#9f5939','stroke-width="1.7"'))+line('M32 20 39 17 M18 43 17 48 M55 37 57 39 M67 77 71 74','#ffe3a2',3.7));
item('hat','帽子',1,()=>ell(50,65,46,19,'#f5abb2')+path('M19 62Q20 16 50 16Q80 16 81 62Q53 72 19 62Z',fill('rose'))+path('M20 51Q47 63 80 51L81 62Q48 76 19 62Z','#db6767')+path('M32 59Q9 40 17 66L30 63Q48 78 45 56Z','#f88074')+dot(31,61,4,'#da6354')+gleam('M32 37Q34 29 44 26')+line('M56 77Q73 77 82 71','#ffdfdc',2.5));
item('glasses','太陽眼鏡',1,()=>rotate(line('M9 41 25 20 34 22 M91 41 75 20 66 22',ink,6)+line('M9 41 25 20 34 22 M91 41 75 20 66 22','#f28a65',3)+path('M4 37Q25 31 43 37Q50 41 57 37Q75 31 96 37L94 46Q92 74 74 74Q56 74 54 48Q50 44 46 48Q42 74 26 74Q7 74 6 46Z','#f58573')+seq(2,i=>at(48*i,0,path('M12 43Q23 38 40 43Q39 68 26 68Q13 68 12 43Z','#526685')+gleam('M18 54 26 46 M23 59 31 51'))),-8));
item('socks','襪子',1,()=>seq(2,i=>at(1+i*36,8+i*7,rotate(path('M20 4H49V52Q49 63 40 68L20 78Q5 84 3 69Q1 61 20 50Z',i?blue:'#a8d4e8')+rect(18,1,33,12,3,cream)+path('M20 21H49V30H20Z',cream,no)+path('M20 77Q23 65 12 56Q-5 65 7 77Q12 81 20 77M49 47Q36 45 35 53Q35 61 42 66Q51 61 49 47',cream),8,30,40),.95)));
item('scarf','圍巾',1,()=>line('M21 78 18 88M29 80 26 91M38 81 35 92M63 80 66 90M72 79 75 87M80 75 85 84',ink,4)+path('M31 31 15 78 40 84 56 42M46 37 62 83 84 75 68 29','#de6351')+line('M23 59 43 64M20 68 40 73M57 63 77 56M60 72 80 65','#ffda87',5)+rect(12,13,76,30,14,'#fa8a6e')+path('M36 10Q53 4 66 14L58 46Q47 52 32 42Z','#e96d5d')+line('M42 13 37 40M59 17 53 43','#ffdb83',4));
item('boot','雨靴',1,()=>path('M16 19H57V54Q92 56 88 79Q87 88 74 87H15Z',fill('sun'))+rect(12,11,49,13,4,red)+path('M15 77H88Q89 90 78 90H15Z','#d3764f')+gleam('M24 31V66')+use('star',41,44,.41));
item('bow','蝴蝶結',1,()=>rotate(path('M45 44Q5 4 7 46Q2 91 45 61L34 84 50 79 65 87 58 61Q96 92 93 46Q94 4 55 44Z',fill('rose'))+path('M43 48 24 42 37 54M58 48 77 43 62 54','#e37170')+rect(39,36,22,28,9,'#ec7067')+gleam('M16 43Q15 32 24 34'),-10));
item('watch','手錶',1,()=>rotate(rect(34,4,32,92,6,'#79b9ad')+line('M50 10V20M50 81V90','#d8f0d5',5)+rect(77,43,8,14,3,'#cc914c')+dot(50,50,30,'#f8c85c')+dot(50,50,23,cream)+seq(4,i=>rotate(line('M50 31V34'),i*90))+line('M50 37V50L62 56',ink,4)+dot(50,50,3,red),18));
item('pack','小背包',1,()=>rect(36,5,28,20,9,'none','stroke-width="7"')+rect(7,53,86,29,7,'#ed9460')+rect(16,15,68,78,17,fill('ocean'))+path('M17 42Q51 58 83 42L83 33Q81 13 51 15Q20 13 17 33Z','#9ad0ec')+rect(43,38,14,16,4,'#ffcc6b')+rect(25,59,50,26,8,'#f8b05f')+line('M28 68H72M59 69V75')+gleam('M27 33Q27 25 38 24'));
item('teddy','泰迪熊',2,()=>dot(26,20,13,'#ce905c')+dot(74,20,13,'#ce905c')+dot(26,20,7,'#ecb388',no)+dot(74,20,7,'#ecb388',no)+ell(50,67,24,24,'#cd8c53')+ell(50,70,15,17,'#ffe1ac',no)+seq(2,i=>rotate(ell(i?75:25,61,10,18,'#db9b5e'),i?-34:34,i?75:25,61)+dot(i?70:30,81,13,'#e1a769')+dot(i?70:30,81,7,'#ffe0aa',no))+ell(50,34,31,26,'#e2a669')+ell(50,43,15,11,'#ffe0b8',no)+dot(37,33,2.4,ink)+dot(63,33,2.4,ink)+ell(50,41,4,2.6,ink)+line('M45 46Q50 52 55 46',ink,1.7)+path('M50 61 39 55V68L50 64 61 68V55Z',red));
item('ball','沙灘球',2,()=>dot(50,50,43,'#fff3d3')+path('M35 35Q43 13 68 11Q90 19 93 49Q71 25 35 35Z',red)+path('M35 35Q74 41 78 82Q64 95 40 92Q53 68 35 35Z',blue)+path('M35 35Q3 52 21 81Q-1 61 12 31Q21 19 35 35Z','#ffd461')+dot(35,35,10,cream)+shade('M91 42Q101 80 56 93Q27 93 14 73Q71 96 91 42Z')+gleam('M22 25Q31 14 48 13'));
item('duck','小黃鴨',2,()=>path('M37 46C21 17 58 0 73 21Q84 36 71 52Q92 70 67 83C49 93 10 85 8 52Q21 63 37 46Z',fill('sun'))+path('M73 36Q85 42 95 37Q94 53 75 51Q66 44 73 36Z','#ff9855')+dot(63,31,3,ink)+path('M23 61Q38 67 50 56Q65 65 46 74Q30 76 23 61Z','#ffbc42')+ell(58,42,6,4,'#f6a167',no)+gleam('M42 29Q44 22 51 21'));
item('car','小汽車',2,()=>path('M6 64V53Q7 45 19 44L30 29Q35 22 47 22H58Q65 22 70 29L82 45Q95 46 95 59V69H6Z',fill('apple'))+path('M30 44 40 29H49V44ZM56 29H63L74 44H56Z','#c2e8f1')+rect(4,63,92,9,4,'#f3c481')+seq(2,i=>dot(i?75:27,70,13,'#65565a')+dot(i?75:27,70,6,'#dfe4de'))+dot(87,54,4,cream)+line('M57 51H63'));
item('boat','帆船',2,()=>line('M49 11V70',ink,4)+path('M49 8 74 15 49 22Z',red)+path('M43 19V61H12Z','#fffdf2')+path('M55 26 87 61H55Z',blue)+path('M8 68H92L75 86H23Z','#ef7961')+line('M6 87Q14 94 25 87T45 87T65 87T85 87T95 89','#70b4d5',5)+line('M31 46H42M22 56H42','#f6c557',5));
item('star','星星抱枕',2,()=>path('M39 16Q50 -3 61 16L69 31 86 35Q102 39 90 55L77 66 79 83Q79 99 61 89L50 83 33 91Q15 97 20 76L22 65 9 52Q-3 36 17 34L32 32Z',fill('sun'))+dot(38,49,2.4,ink)+dot(62,49,2.4,ink)+line('M44 57Q50 65 56 57')+ell(29,57,6,3.6,'#f79a71',no)+ell(71,57,6,3.6,'#f79a71',no)+gleam('M43 24 48 16'));
item('fan','風車',2,()=>line('M49 43 68 94',ink,8)+line('M49 43 68 94','#edb571',3.5)+seq(4,i=>rotate(path('M48 43Q74 32 65 5L29 14Z',[red,'#86c6df','#ffd064','#9ec881'][i])+path('M48 43 46 20 29 14Z','#fff1ca','stroke-width="1.7"'),i*90,48,43))+dot(48,43,7,'#ffde87'));
item('camera','相機',2,()=>rect(14,21,19,12,4,red)+path('M38 31 44 17H64L72 31Z','#788699')+rect(6,28,88,56,11,'#f0c69b')+path('M7 42H93V70H7Z','#72b9bd')+dot(52,55,25,'#fff9e3')+dot(52,55,18,'#476489')+dot(46,48,5,'#def5ff',no)+rect(75,33,11,7,2,cream)+dot(17,36,3,red));
item('book','繪本',3,()=>path('M6 22Q28 12 50 25Q72 12 94 22V86Q71 76 50 88Q29 76 6 86Z','#69aebd')+path('M10 16Q29 7 50 22Q71 7 90 16V77Q68 70 50 84Q30 70 10 77Z','#fff7de')+line('M50 22V83','#b08659',1.8)+path('M15 46 24 34 32 43 36 38 44 50Q28 45 15 46Z',leaf,'stroke-width="1.6"')+dot(35,29,5,'#ffcb64','stroke-width="1.6"')+line('M17 56Q31 54 42 60M17 65Q29 62 36 67M57 29Q68 23 81 24M57 38Q67 33 84 34M57 47Q69 41 77 43','#b59570',2.3)+path('M60 65Q56 59 64 58Q72 48 79 56Q88 55 85 62Z','#b1d9e9','stroke-width="1.6"'));
item('brush','牙刷',3,()=>rotate(rect(33,5,10,88,5,cream)+rect(29,42,18,54,9,'#65c7bc')+rect(34,47,8,19,4,'#b9eee1',no)+rect(43,7,19,24,3,'#addff1')+line('M44 14H60M44 21H59','#659cb3',2)+path('M62 8Q77 3 70 21Q68 27 74 30Q64 31 62 27Z',cream),40));
item('comb','梳子',3,()=>rotate(seq(10,i=>rect(11+i*8,39,5,29,2.5,'#e88b81','stroke-width="1.8"'))+rect(6,27,88,17,7,fill('rose'))+gleam('M15 33H71'),-31));
item('torch','手電筒',3,()=>rotate(rect(37,30,26,63,7,'#629dbe')+path('M26 15H74L63 44H37Z','#8ac7e6')+rect(23,9,54,14,6,'#ffbd4e')+ell(50,10,24,5,'#fff2a0')+rect(44,50,12,19,5,'#336483')+dot(50,56,4,'#ff926d',no)+gleam('M42 57V82'),42));
item('umbrella','小雨傘',3,()=>rotate(line('M50 12V80C50 96 73 97 73 79',ink,7)+line('M50 12V80C50 96 73 97 73 79','#e8a651',3)+path('M5 54C11 1 89 1 95 54Q81 44 69 54Q50 44 30 54Q17 44 5 54Z',red)+path('M30 54Q31 23 50 14Q69 23 69 54Q50 44 30 54Z','#ffe19a')+gleam('M17 37Q21 28 31 24'),-18));
item('key','鑰匙',3,()=>rotate(path('M43 45H57V91H43V86H31V76H43V70H35V60H43Z','#efb43f')+dot(50,28,23,fill('sun'))+dot(50,28,10,'#fff2cf')+gleam('M34 24Q36 16 44 13')+line('M52 57V84','#ffe799',2),42));
item('compass','指南針',3,()=>dot(50,12,9,'none','stroke-width="4"')+dot(50,56,39,'#d5964b')+dot(50,53,38,'#ffda88')+dot(50,53,31,'#fff5d7')+seq(8,i=>rotate(line('M50 25V29'),45*i,50,53))+path('M30 73 44 46 70 33 56 60Z',red)+path('M30 73 44 46 56 60Z','#76b6c7')+dot(50,53,4,'#fbd778'));
item('plane','紙飛機',3,()=>path('M5 42 95 12 65 88 44 66 28 81 29 55Z','#f8fbf3')+path('M29 55 95 12 44 66 28 81Z','#b0d3eb')+path('M28 81 35 58 44 66Z','#80adc3')+line('M40 57 95 12','#759bb5',1.7));
const ids=Object.keys(art);
const colors=[
 ['#ffb299','#e8887e','#c65e50','#ffdfbe','#ffc1a3','#914c3e'],
 ['#ffec9e','#f6d478','#d79a42','#fff0bf','#f8d78b','#976529'],
 ['#ffd599','#f2a871','#d47b46','#ffe2b9','#fac291','#a05430'],
 ['#bbe0ee','#8dc2e4','#679fca','#edf5ec','#b8dce9','#466f88']
];
const basics=grad('ocean',['#b8e4f4','#82bade','#619bc8'],'x1="0" y1="0" x2="1" y2=".2"')+grad('sun',['#fff2a3','#ffd05c','#efa537'])+grad('apple',['#ff9a73','#ee6353','#ce463d'])+grad('rose',['#ffd0c4','#ef929b'])+grad('bread',['#ffdf8d','#eda751'])+grad('paper',['#fffdf1','#ffe7b7'])+grad('oak',['#f0c389','#ce8d57'])+grad('table',['#f1d4ae','#ffebcd','#efd3ab'])+grad('metal',['#fff3cf','#d3af84'])+grad('leather',['#cd9061','#945b38'])+grad('fur',['#e7bb84','#c98855'])+grad('skin',['#d2e4e5','#9fbacb'])+grad('wall',['#fffaf0','#fff7df','#ffefd5'])+
colors.map((p,i)=>grad('shell'+i,p.slice(0,3))+grad('cloth'+i,[p[2],p[1],p[0]])+grad('bed'+i,[p[4],p[3],p[4]])).join('')+`
<radialGradient id="light"><stop stop-color="#fff9b2"/><stop offset=".59" stop-color="#fff6b4"/><stop offset=".76" stop-color="#ffd451" stop-opacity=".88"/><stop offset="1" stop-color="#fcd77f" stop-opacity="0"/></radialGradient>
<pattern id="mesh" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0L40 40M0 40L40 0" stroke="#fff7d6" stroke-width="3.5"/><path d="M0 1L40 41M0 41L40 1" stroke="#9c653e" stroke-width="2"/></pattern>
<pattern id="plaid" width="132" height="111" patternUnits="userSpaceOnUse"><rect width="132" height="111" fill="#fff8e8"/><path d="M0 15H132M16 0V111" stroke="#efa799" stroke-opacity=".34" stroke-width="12"/><path d="M0 27H132M28 0V111" stroke="#e9967f" stroke-opacity=".25" stroke-width="2"/></pattern>
<pattern id="grain" width="162" height="62" patternUnits="userSpaceOnUse"><path d="M-5 7Q59 14 119 7T171 7M23 54Q74 50 145 54M40 31Q74 38 111 31Q80 27 40 31Z" fill="none" stroke="#ae6b36" stroke-opacity=".12" stroke-linecap="round" stroke-width="2"/></pattern>
`+symbol('star',paint(path(goldStar,fill('sun'))+gleam('M-6 -6 -2 -14'),2.2,'#a3672e'))+symbol('shine',paint(path('M0 -16 Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z','#fffad2'),1.6,'#e6a33d'))+symbol('yes',dot(0,0,20,'#6fba8c','stroke="#fffdf2" stroke-width="4"')+line('M-9 0 -2 7 10 -7',cream,5))+symbol('lens',paint(line('M5 5 18 18',ink,9)+line('M5 5 18 18','#bb8054',4)+dot(-4,-4,14,'#e6ebe0')+dot(-4,-4,10,'#a4d7ee','stroke-width="1.5"')+gleam('M-10 -5Q-10 -9 -6 -10'),2.4));
/* FRIENDS */
const critters=['小象','小熊','小兔','小狐狸'];
function pal(i,guide=false){
 const fur=[fill('skin'),fill('fur'),'#fff4dc','#ee9654'][i],flat=['#b3cbd7','#d49960','#fff3df','#ec9555'][i];
 const ear=(s)=>group([
  path('M-23 -61Q-54 -107 -72 -71Q-83 -48 -63 -29Q-39 -8 -22 -37Z',fur)+path('M-36 -60Q-54 -87 -65 -65Q-71 -45 -52 -34Q-36 -27 -33 -44','#f0b8ab',no),
  dot(-30,-68,16,flat)+dot(-30,-68,9,'#b27147',no),
  path('M-29 -64C-50 -114 -28 -150 -9 -74Z',fur)+path('M-24 -66Q-40 -134 -15 -74Z','#f4b4a6',no),
  path('M-39 -44Q-51 -99 -39 -95L-7 -68Z',flat)+path('M-35 -60 -38 -85 -21 -69Z','#894d39',no)
 ][i],`transform="scale(${s} 1)"`);
 let ears=ear(1)+ear(-1);
 let head=path(i===3?'M-42 -42Q-44 -77 0 -77Q42 -77 44 -42L49 -34Q31 -7 0 -8Q-35 -8 -49 -34Z':'M-42 -43Q-42 -79 0 -79Q42 -79 42 -43Q46 -9 0 -8Q-45 -9 -42 -43Z',fur);
 const eyes=seq(2,k=>at(k?18:-18,0,ell(0,-44,3.25,4.95,'#573929',no)+dot(1,-46,1,'#fff7de',no)+ell(k?9:-9,-33,7,4,'#f59988','stroke="none" opacity=".72"')+line('M-4 -55Q-1 -58 3 -56','#916849',1.3)));
 const cheeks=i===3?path('M-46 -34Q-26 -52 0 -28Q22 -52 46 -34Q28 -8 0 -9Q-32 -10 -46 -34Z','#fff2d1',no):ell(0,-30,17,13,i===1?'#ffdfac':'#fffaee',no);
 const snout=i===0?path('M-12 -28Q-2 -4 12 -23Z','#f18779')+path('M-10 -34C4 -21 32 -25 43 -51C47 -59 57 -52 54 -43Q47 -14 16 -16Q-2 -16 -12 -25',fur)+line('M41 -38 47 -35M34 -31 39 -27M25 -26 29 -21','#7999a9',1.4)+path('M46 -49Q51 -44 54 -49','none','stroke-width="1.4"'):
 cheeks+path('M-8 -29Q0 -17 8 -29Q0 -7 -8 -29Z','#ec8c79','stroke-width="1.5"')+path('M-8 -28Q-2 -25 0 -32Q2 -25 8 -28','none','stroke-width="1.8"')+ell(0,-34,5.3,3.5,i===2?'#f49896':'#62402d','stroke-width="1.5"');
 const hair=i===0?path('M-11 -77Q-1 -86 3 -83L0 -79L10 -82L8 -77',flat,'stroke-width="1.6"'):'';
 const hat=path('M-39 -65Q-35 -98 -4 -99Q28 -98 32 -69Z',fill('bread'))+path('M-19 -73Q-18 -104 0 -98Q12 -94 15 -74Z','#f5d698','stroke-width="1.6"')+path('M-39 -65Q0 -84 42 -64Q48 -57 33 -59Q13 -64 -6 -59Q-27 -55 -39 -65Z','#e8ba74')+line('M-26 -71Q0 -81 26 -72','#b07843',4)+gleam('M-29 -79Q-25 -86 -19 -88');
 const arm=cls('wave',path('M21 -13Q39 -12 50 -34Q55 -44 63 -34Q75 -26 60 -10Q47 3 28 4',flat)+line('M53 -36Q56 -32 58 -32M60 -37 63 -33','#805645',1.5)+(guide?path('M25 -17 43 -23 51 -4 31 5','#7ab7c2'):ell(55,-26,5,4,'#efad95',no)));
 const body=path('M-36 20Q-36 -26 0 -25Q35 -25 37 20Z',guide?'#80bbc2':fur)+arm;
 const collar=guide?path('M-26 -18 -12 -1 0 -12 12 0 24 -18','#a1d5d4')+path('M-33 17V-11Q-50 -7 -52 18M-21 -17Q-37 -11 -29 20H-22Q-28 -9 -15 -12M18 -14Q28 -7 25 16H31Q36 -15 24 -15','#c98c53')+line('M0 -8V19','#478798',1.6)+dot(5,3,1.7,cream,'stroke-width="1.1"')+dot(5,12,1.7,cream,'stroke-width="1.1"'):'';
 return paint(group(body+collar+rotate(ears+head+hair+eyes+snout+(guide?hat:''),i===0?-6:i===1?4:i===2?-4:4,0,-39),guide?'stroke-width="1.75"':''),2.55);
}
function paw(i){return paint(ell(-30,3,14,9,['#b7ced6','#d9a66e','#fff6e0','#ffdeb2'][i])+line('M-35 10Q-36 6 -34 4M-28 11Q-29 6 -27 5','#906949',1.5),2)}
const flower=(x,y,k,c)=>at(x,y,seq(8,i=>rotate(ell(0,-9,4.7,8,c,'stroke="#b18551" stroke-width=".9"'),45*i,0,0))+dot(0,0,5.5,'#ffba49','stroke="#af773a" stroke-width=".9"'),k);
const flora=paint(path('M0 0Q4 -70 -21 -98M1 -6Q15 -52 41 -60M-1 0Q-23 -55 -58 -51')+path('M0 -12Q-28 -17 -28 -35Q-4 -34 0 -12M14 -30Q30 -59 49 -35Q32 -35 14 -30M-13 -37Q-41 -49 -29 -75Q-14 -65 -13 -37M1 -11Q16 -28 41 -12Q17 -10 1 -11','#a6c783')+flower(-20,-96,1.26,'#ffd260')+flower(42,-59,.92,'#fffaf0')+flower(-56,-51,.8,'#f3ac94'),1.6,'#977749');
const cards=paint(rotate(rect(-76,-48,148,95,4,cream)+rect(-67,-39,130,77,2,'#add8e5',no)+dot(36,-19,12,'#ffde87',no)+path('M-66 7Q-33 -13 13 22Q38 5 63 -8V38H-66Z','#9cbe83','stroke-width="1.6"')+path('M-66 27Q11 -8 63 20V38H-66Z','#ebd19b',no)+path('M-59 -19Q-59 -27 -46 -27Q-35 -41 -23 -27Q-4 -28 -9 -19Z',cream,no),-17,0,0)+rotate(rect(-83,11,133,79,3,cream)+rect(14,18,26,22,1,'#ecab83','stroke-width="1.6"')+line('M-61 42H-9M-61 53H-17M-61 64H-23M-3 30V77','#bd945f',1.6)+dot(13,42,13,'none','stroke-width="1.6"')+line('M10 52 39 59M9 59 38 66','#b18b66',1.6),-26,0,0),2.6,'#a5764a');
const map=paint(rotate(rect(-69,-39,142,82,3,cream)+rect(-62,-32,128,68,2,'#add5de',no)+path('M-11 -24Q-26 -8 -47 -11L-54 9 -29 23 -5 12 8 19 30 12 51 20 64 3 36 -15 21 -12 16 -31Z','#ffe3ad','stroke-width="1.3"')+line('M-34 9Q-7 -20 3 0Q13 14 35 3','#d27d64',2,'stroke-dasharray="4 5"')+line('M31 -2 39 6M39 -2 31 6','#ac5a3f',3),16,0,0),2.6,'#a5764a');
const defs=basics+ids.map(id=>symbol('pic-'+id,art[id].svg())).join('')+symbol('cards',cards)+symbol('map',map)+symbol('flowers',flora);
$('defs').innerHTML=defs;
function suitcase(i){
 const [light,body,deep,interior,lining,border]=colors[i];
 const lid='M49 14Q12 16 18 72L34 175Q37 202 70 204H330Q363 202 366 175L382 72Q388 16 351 14Q204 1 49 14Z';
 const inner='M57 39Q36 40 42 76L54 164Q56 180 76 181Q200 189 324 181Q344 180 346 164L358 76Q364 40 343 39Q200 29 57 39Z';
 const panel='M45 90Q200 105 355 90L346 164Q344 180 324 181Q200 189 76 181Q56 180 54 164Z';
 const base='M47 210Q54 200 86 200H316Q346 200 353 210Q365 218 370 242L395 327Q402 363 371 365Q204 375 29 365Q-2 363 5 327L30 242Q35 218 47 210Z';
 const floor='M50 230Q54 214 82 214H318Q346 214 350 230L377 319Q385 349 357 349Q198 356 43 349Q15 349 23 319Z';
 const main=paint(path(lid,fill('shell'+i))+line('M24 58Q21 28 55 26Q200 13 345 26Q378 28 376 58',light,5)+path(inner,fill('cloth'+i),'stroke-width="2.8"')+shade('M42 71Q32 34 78 37Q200 28 340 39Q355 40 358 54Q190 43 72 54Q54 57 53 93L47 89Z','#774322',.17)+path(panel,fill('bed'+i),'stroke-width="2.7"')+path(panel,fill('mesh'),'opacity=".42" stroke="none"')+path('M45 85Q200 101 355 85L354 97Q200 113 46 97Z',light,'stroke-width="2.3"')+line('M49 92Q200 108 351 92',border,1.4,'stroke-dasharray="4 6" opacity=".6"')+line('M34 61L46 169Q48 188 78 190Q210 195 324 190Q354 187 355 168L367 62',border,1.8,'stroke-dasharray="4 6" opacity=".68"')+
 path('M5 331L9 372Q11 399 39 400Q200 409 361 400Q389 399 391 372L395 331Z',fill('shell'+i))+path(base,body)+path(floor,fill('bed'+i),'stroke-width="2.5"')+
 shade('M51 230Q57 214 90 214H316Q344 214 350 230L376 316Q366 292 342 278Q325 267 303 267H94Q55 267 32 291Z',deep,.31)+line('M29 312Q40 268 86 268H315Q360 268 370 312',border,1.8,'opacity=".45"')+
 line('M12 326 38 240Q43 213 70 211M330 211Q357 213 362 240L388 326',light,4)+line('M17 365Q199 379 383 365',border,1.6,'stroke-dasharray="5 6" opacity=".6"'),3.7,border);
 const metal=seq(2,j=>{
  const cap=paint(rect(72,18,35,10,3,fill('metal'))+path('M78 22 87 6Q91 1 104 4L96 22Z',fill('metal'))+gleam('M87 17 92 8')+rect(89,193,45,17,4,fill('leather'))+line('M94 198H128','#ecbf91',2.3)+path('M9 369Q35 370 44 400Q11 404 9 369Z',fill('leather'))+rect(55,351,43,29,5,fill('metal'))+dot(69,365,7,'#d9b58e','stroke-width="1.5"')+line('M69 364V368M87 359V370',ink,2.3)+rect(131,361,35,15,5,fill('metal')),2.65);
  return group(cap,j?'transform="translate(400 0) scale(-1 1)"':'')
 });
 return ell(200,396,194,19,'#9e6841','opacity=".17"')+ell(200,399,177,12,'#774322','opacity=".13"')+main+metal+line('M150 373Q150 403 180 404H220Q250 403 250 373',ink,20)+line('M150 373Q150 403 180 404H220Q250 403 250 373','#a16a44',14)+line('M148 372Q148 399 178 400H220Q247 399 247 374','#cf9565',4.2);
}
const bags=colors.map((_,i)=>suitcase(i));
/* PUZZLES */
const types=['找相同','找不同'],difficulties=['簡單','普通','困難'];
const DIFFS=['easy','normal','hard'],BOXES=[2,3,4],store=window.KPBStorage('suitcase-find');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return BOXES[i>=0?i:1]}
const occurrences=rows=>{const counts=new Map();for(const row of rows)for(const it of new Set(row))counts.set(it,(counts.get(it)||0)+1);return counts};
const answers=(rows,m)=>[...occurrences(rows)].filter(([,n])=>n===(m?1:rows.length)).map(([id])=>id);
function generate(m,n,previous='',intro=false){
 const a=shuffle(ids.filter(id=>id!==previous)),t=a.pop();
 let rows;
 if(intro&&n===3)return {target:'bottle',rows:[['apple','bottle','hat'],['book','banana','bottle'],['burger','bottle','apple']],options:['bottle','apple','hat','banana','burger']};
 if(!m){
  if(n===2)rows=[[t,a[0],a[1]],[t,a[2],a[3]]];
  if(n===3){
   rows=[[t,a[0],a[1]],[t,a[0],a[2]],[t,a[2],a[3]]];
   if(Math.random()<.5){rows[0].push(a[4]);rows[1].push(a[5]);rows[2].push(a[4])}
  }
  if(n===4)rows=[[t,a[0],a[1],a[2]],[t,a[1],a[2],a[3]],[t,a[0],a[3],a[4]],[t,a[0],a[1],a[4]]];
 }else{
  // With two equal-sized sets the symmetric difference has even size.
  if(n===2)rows=[a.slice(0,3),[t,...a.slice(0,3)]];
  if(n===3)rows=[[t,a[0],a[1]],[a[0],a[1],a[2]],[a[1],a[0],a[2]]];
  if(n===4)rows=[[t,a[0],a[1],a[2]],[a[0],a[1],a[3],a[4]],[a[0],a[2],a[4],a[5]],[a[1],a[2],a[3],a[5]]];
 }
 rows=shuffle(rows).map(shuffle);
 const other=shuffle([...occurrences(rows).keys()].filter(x=>x!==t));
 return {target:t,rows,options:shuffle([t,...other.slice(0,n===2?3:4)])};
}
let mode=0,num=readDiff(),round=1,solved=0,errors=0,won=false,muted=false;
let puzzle=generate(0,num,'',true),H=900,portrait=false;
let hintTimeout,fxTimeout;
const cx=2*Math.PI*50;
function scenery(){
 const table=portrait?290:Math.round(H*.419);
 const end=H-114,mid=portrait?table+32:table+45;
 const sheet=`M267 ${mid}Q800 ${mid-13} 1333 ${mid}L1545 ${end}Q800 ${end+22} 55 ${end}Z`;
 let fabric=paint(path(`M-20 ${table+128}L67 ${table+16}Q86 ${table} 119 ${table}H1481Q1514 ${table} 1533 ${table+16}L1620 ${table+128}V${H+20}H-20Z`,fill('table'))+rect(-2,table+76,1604,H-table,0,fill('grain'),no),2.7,'#c49b72');
 const fringe=seq(2,s=>group(seq(24,j=>at(269-212*j/24,mid+(end-mid)*(j+.42)/24,line('M0 0H-18Q-33 -4 -20 -7H0','#c29c77',6)+line('M0 0H-18Q-33 -4 -20 -7H0','#ffe7bf',3.5))),s?'transform="translate(1600 0) scale(-1 1)"':''));
 const props=num===4&&!portrait;
 let px=props?80:74,py=props?H*.315:table+105;
 const post=at(px,py,press('post','明信片',rect(-79,-66,158,155,16,'transparent')+cls('prop',use('cards'))+outline(158,154)),props?.72:.91);
 const compass=at(1600-px,py-19,press('compass','指南針',dot(0,0,61,'transparent')+cls('prop',ell(3,29,44,23,'#ad6b37','opacity=".23"')+use('pic-compass',-50,-50,1,0))+outline(107,112,54)),props?.87:1.16,12);
 const postcard2=props?'':at(1557,py+74,press('map','旅行地圖',cls('prop',use('map'))+outline(145,97)),.87);
 return rect(0,0,1600,H,0,fill('wall'))+fabric+fringe+path(sheet,'#ab7348',`transform="translate(0 8)" opacity=".16"`)+path(sheet,fill('plaid'),'stroke="#cfaa88" stroke-width="2.8"')+use('flowers',1477,H-70,1.03,15)+use('flowers',53,H-204,.62,-42)+post+compass+postcard2;
}
function ribbon(){
 const tails='M58 47 2 65 26 96 12 141Q29 127 79 126L99 71M402 47 458 65 434 96 448 141Q431 127 381 126L361 71';
 const panel='M41 34Q46 24 77 20Q230 -8 383 20Q414 24 419 34L405 113Q403 126 392 119Q230 86 68 119Q57 126 55 113Z';
 const caption=mode?'找不同（只有一箱有）':'找相同（每箱都有）';
 const count=solved===0?0:1+(solved-1)%3;
 return at(24,16,paint(path(tails,fill('metal'))+path('M60 117 79 126 84 105M400 117 381 126 376 105',fill('leather'))+rect(148,132,164,67,14,'#b57847','opacity=".25" '+no)+rect(148,126,164,68,14,fill('oak'))+rect(85,75,290,75,12,fill('metal'))+path(panel,fill('paper'))+line('M54 36Q231 -9 406 36M63 109Q233 76 397 109','#daaa6a',1.65,'stroke-dasharray="6 6"'),3.35,'#98643b')+
 `<path id="curve" d="M45 88Q230 53 415 88" fill="none"/><text font-size="51" letter-spacing="2.5" font-weight="900" fill="#684127" stroke="#684127" stroke-width="1.2"><textPath href="#curve" xlink:href="#curve" startOffset="50%" text-anchor="middle">行李箱找一找</textPath></text>`+
 text(230,134,caption,22,'#694329')+seq(3,i=>at(184+i*46,171,i<count?cls(i===count-1?'starIn':'',use('star',0,0,.8)):paint(path(goldStar,'#b17948'),2,'#885735').replace('<g ','<g transform="scale(.78)" '))));
}
function segments(y,label,keys,names,active,widths){
 const span=widths.reduce((a,b)=>a+b);
 let x=633;
 const frame=paint(rect(x-9,y-33,span+18,72,18,'#b67b45',no)+rect(x-9,y-38,span+18,72,18,fill('oak'))+rect(x-2,y-31,span+4,58,13,fill('paper')),2.8,'#966139');
 return text(577,y+9,label+'：',29)+frame+keys.map((key,i)=>{
   const w=widths[i],on=i===active,modeRow=names.length===2;
   const icon=modeRow?(i===0?use('lens',-59,0,.82):paint(path('M-74 -10L-68 -16 -58 -6 -48 -16 -42 -10 -52 0 -42 10 -48 16 -58 6 -68 16 -74 10 -64 0Z',red),2.1)):on?use('star',-55,-1,.58):'';
   let bg=on?paint(rect(-w/2+1,-29,w-2,54,10,fill('sun'))+line(`M${-w/2+14} -24H${w/2-14}`,'#fff6ae',3),2.4,'#c48336'):'';
   const middle=x+w/2;x+=w;
   return at(middle,y,press(key,names[i],rect(-w/2,-34,w,67,12,'transparent')+(i>0?line(`M${-w/2} -29V24`,'#ad7544',2.3):'')+cls('btnUp',bg+icon+text(modeRow?20:on?12:0,8,names[i],modeRow?29:25,'#664027'))+outline(w-4,60),`aria-pressed="${on}"`))
 }).join('')
}
function tool(key,x,txt,icon){
 const reset=key==='reset',c=reset?'#9c593b':'#906138';
 const disc=dot(0,6,47,'#b47c4a','opacity=".32"')+paint(dot(0,0,47,reset?'#f4a287':fill('oak'))+dot(0,-1,39,reset?'#ffd4b9':fill('paper'),'stroke-width="2"')+line('M-33 -15Q-20 -40 8 -36','#fff7dd',3.7),2.9,c);
 const ring=reset?`<circle id="ring" r="50" cx="0" cy="0" fill="none" stroke="#f07742" stroke-width="7" stroke-dasharray="${cx}" stroke-dashoffset="${cx}" transform="rotate(-90)"/>`:'';
 return at(x,88,press(key,reset?'按住零點八秒重置':txt,rect(-54,-54,108,151,12,'transparent')+cls('press',disc+icon)+ring+text(0,84,txt,26)+outline(110,114,55)+(reset?text(0,111,'按住 0.8 秒',19):'')));
}
function top(){
 const speaker=path('M-20 -8H-11L1 -19V17L-11 7H-20Z','#966439','stroke="#966439" stroke-width="3" stroke-linejoin="round"')+line(muted?'M9 -8 22 6M22 -8 9 6':'M10 -10Q19 -1 10 8M16 -17Q32 -1 16 15','#966439',4.4);
 const hint=line('M-13 -13C-12 -32 24 -29 14 -8C11 -2 0 -3 0 8','#91613d',7.2)+dot(0,20,4.6,'#91613d');
 const reset=line('M19 -7A21 21 0 1 0 19 9M19 -20V-6L5 -7','#9d593b',5.9);
 return ribbon()+segments(75,'模式',['common','odd'],types,mode,[210,210])+segments(154,'難度',['diffPlaque'],['目前難度'+difficulties[num-2]+'，點一下選擇難度'],0,[180]).replace('>'+'目前難度'+difficulties[num-2]+'，點一下選擇難度'+'<','>'+difficulties[num-2]+'<')+tool('sound',1223,muted?'靜音':'音效',speaker)+tool('hint',1355,'提示',hint)+tool('reset',1487,'重置',reset);
}
function tile(id,x,y,size,card=false){
 const k=size/100,label=art[id].name;
 const w=card?130:106;
 const glint=cls('glint',use('shine',-46,-24,.83)+use('shine',38,-39,.77)+use('shine',47,19,.61)+use('shine',-31,39,.48));
 const bg=card?rect(-63,-56,126,126,18,'#774521','opacity=".24"')+paint(rect(-63,-63,126,126,18,fill('paper'))+rect(-56,-56,112,112,14,'#fffcf1','stroke="#f3d9ae" stroke-width="2"'),2.7,'#b78355')+cls('cardHit',rect(-63,-63,126,126,18,'#fff2b2','stroke="#ffc03e" stroke-width="6"')+rect(-56,-56,112,112,13,'none','stroke="white" stroke-width="3"')):'';
 const artPic=cls('art',use('pic-'+id,-50,-50));
 const shadow=card?'':ell(0,42,38,6,'#93491f','opacity=".18"');
 const halo=cls('halo',dot(0,0,card?78:67,fill('light')));
 const mark=at(card?50:38,card?-50:-36,cls('mark',use('yes',0,0,card?1:.86)));
 return at(x,y,press('item',label,rect(-w/2,-w/2,w,w,15,'transparent')+cls('wig',bg+shadow+halo+artPic+glint+mark)+outline(w,w,15),`data-id="${id}" data-place="${card?'tray':'case'}"`),k);
}
function singleBag(j,cx,cy,k){
 const row=puzzle.rows[j],four=row.length===4;
 const coords=four?[[124,108,133],[276,108,133],[120,279,140],[280,279,140]]:[[200,107,139],[120,279,140],[280,279,140]];
 const palBtn=at(200,13,press('animal'+j,critters[j]+'揮手',rect(-86,-120,172,123,17,'transparent')+cls('pal',pal(j))+rect(-82,-115,164,116,22,'none','class="focus"')));
 const contents=row.map((id,n)=>tile(id,...coords[n])).join('');
 return at(cx-200*k,cy,palBtn+bags[j]+at(200,13,paw(j))+contents,k);
}
function board(){
 if(portrait&&num!==2){
  const k=Math.min(1.46,(H-820)/1050),start=244+k*109+(H-820-k*1050)*.46;
  return seq(num,j=>singleBag(j,num===3&&j===2?800:j%2===0?463:1137,start+(j>1?525*k:0),k))
 }
 let k=Math.min(num===2?1.25:num===3?1.085:Math.min(.951,.89+Math.max(0,H-930)*.00036),(H-408)/515);
 let y=200+103*k+Math.max(0,H-408-515*k)*.51;
 if(portrait){k=1.61;y=(H-808)/2+30}
 const space=num===2?540*k:num===3?Math.min(461,441*k):Math.min(397,432*k);
 return seq(num,j=>singleBag(j,800+(j-(num-1)*.5)*space,y,k));
}
function prompt(){
 if(won)return ['找到囉！是'+art[puzzle.target].name+'！',mode?'只有一個箱子有。':'每個箱子裡都有。'];
 return mode?['找一找，哪一樣東西','只有一個箱子有？']:['看一看，每個行李箱裡','都有哪一樣東西？'];
}
function foot(){
 const opts=puzzle.options,lines=prompt();
 const mobile=portrait,sy=mobile?1.54:Math.min(1.18,1+(H-900)*.00064);
 const y=H-(mobile?153:82*sy),x=mobile?800:1004+(sy-1)*535;
 const pitch=146,w=opts.length*pitch+22;
 const gs=1+(sy-1)*.28;
 const guide=at(mobile?185:130*gs,mobile?H-338:H-10,press('guide','小象旅行家',rect(-82,-103,160,122,15,'transparent')+cls('pal',pal(0,true))+rect(-80,-103,160,120,15,'none','class="focus"')),mobile?1.86:1.53*gs);
 const speech=paint(path('M22 -63H324Q354 -63 354 -35V30Q354 60 325 60H21Q-3 60 -3 35V18L-29 7 -3 -5V-34Q-3 -63 22 -63Z',cream)+line('M20 -56H321','#fffdf9',4),3,'#a67c55')+text(174,-13,lines[0],lines[0].length>10?25:28)+text(174,28,lines[1],28);
 const bubble=at(mobile?372:257*gs,mobile?H-434:H-94*sy,speech,mobile?1.53:.97*gs);
 const bg=paint(rect(-w/2,-87,w,210,31,fill('oak'))+rect(-w/2+11,-76,w-22,188,24,'#bb8253')+rect(-w/2+18,-68,w-36,177,19,'#e7b580','stroke="none"')+rect(-w/2+15,-66,w-30,183,22,fill('grain'),no),3.3,'#926039');
 const progress=at(-w/2+152,-89,paint(rect(-129,-21,258,44,21,fill('paper')),2.6,'#98633d')+text(0,9,'第 '+round+' 題  ·  無限模式',23));
 const btn=won?at(w/2-113,-94,press('next','下一題',cls('success',cls('btnUp',paint(rect(-102,-34,204,75,28,'#af7037')+rect(-102,-40,204,74,28,fill('sun'))+line('M-79 -33H78','#fff2b1',3.5),3.5,'#9b662f')+text(-12,9,'下一題',31)+line('M56 -12 68 -1 56 10',ink,5)))+outline(214,88,30))):'';
 return guide+bubble+at(x,y,bg+progress+opts.map((id,i)=>tile(id,(i-(opts.length-1)/2)*pitch,5,100,true)).join('')+btn,sy);
}
/* Interaction */
let audio,master;
function unlock(){
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   audio=new Audio();master=audio.createGain();master.gain.value=muted?0:.44;master.connect(audio.destination)
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch(e){}
}
function note(f,d=0,len=.32,end=f,v=.22,wave='sine'){
 if(!audio||!master||muted)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+d;
 o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.01)
}
function bell(f,t=0){note(f,t,.48);note(f*3,t,.13,f*3,.04)}
function chirp(n){let f=[422,331,610,528][n];note(f,0,.21,f*1.64,.15);note(f*1.3,.13,.2,f*1.9,.11)}
function announce(){ $('live').textContent=prompt().join('') }
function animate(el,name){
 el.classList.remove(name);el.getBoundingClientRect();el.classList.add(name)
}
function allItems(){return [...game.querySelectorAll('[data-id]')]}
function targets(){return allItems().filter(el=>el.dataset.id===puzzle.target)}
function clearLight(){
 clearTimeout(hintTimeout);game.querySelectorAll('.lit').forEach(b=>b.classList.remove('lit'))
}
function hint(){
 if(won){const b=game.querySelector('[data-act="next"] .success');if(b)animate(b,'success');return}
 clearLight();targets().forEach(el=>animate(el,'lit'));bell(880);bell(1174.66,.14);hintTimeout=setTimeout(clearLight,1500)
}
function celebrate(){
 const c=['#f77e6b','#84cabb','#ffbd3f','#8ab7dc','#e49ead'];
 $('fx').innerHTML=seq(52,i=>{
  const x=Math.floor(1600*Math.random()),shape=i%5===0?use('star',0,0,.4):i%3===0?dot(0,0,5,pick(c)):rect(-4,-10,8,20,3,pick(c));
  return at(x,-9,group(shape,`class="drop" style="--fall:${H+40}px;--drift:${Math.round(Math.random()*230-115)}px;--time:${1500+Math.random()*700}ms;--delay:${Math.random()*540}ms"`))
 });
 fxTimeout=setTimeout(()=>$('fx').replaceChildren(),2860);
 [523.25,659.25,783.99,1046.5].forEach((f,j)=>bell(f,j*.109));note(523.25,.46,.5,523.25,.125);note(784,.46,.56,784,.12);note(1046.5,.46,.61,1046.5,.15)
}
function select(el){
 if(won)return;
 if(el.dataset.id!==puzzle.target){
  animate(el,'wrong');note(255,0,.25,112,.27);note(498,0,.088,225,.055);
  if(++errors>=2){errors=0;hint()}
  return;
 }
 clearLight();cancelHold();won=true;solved++;errors=0;
 $('footer').innerHTML=foot();$('top').innerHTML=top();
 targets().forEach(b=>b.classList.add('win'));
 document.querySelectorAll('#cases [data-act^="animal"]').forEach(b=>animate(b,'happy'));
 announce();celebrate();
}
function draw(){
 $('scene').innerHTML=scenery();$('top').innerHTML=top();$('cases').innerHTML=board();$('footer').innerHTML=foot();
 if(won)targets().forEach(b=>b.classList.add('win'));
 announce()
}
function deal(start){
 cancelHold();clearTimeout(hintTimeout);clearTimeout(fxTimeout);$('fx').replaceChildren();
 if(start){round=1;solved=0}else round++;
 won=false;errors=0;puzzle=generate(mode,num,puzzle.target);draw()
}
function action(el){
 const a=el.dataset.act;
 if(a==='item'){select(el);return}
 if(a==='hint'){hint();return}
 if(a==='sound'){
  muted=!muted;if(master)master.gain.value=muted?0:.44;
  cancelHold();$('top').innerHTML=top();bell(740);return
 }
 if(a==='next'&&won){note(392,0,.19,587);deal(false);return}
 if(a==='common'||a==='odd'){
  const m=Number(a==='odd');if(m!==mode){mode=m;note(435,0,.22,635);deal(true)}return
 }
 if(a==='diffPlaque'||/^d[234]$/.test(a)){
  window.KPBDiffPicker?.open();return
 }
 if(a==='guide'||a.startsWith('animal')){
  animate(el,'happy');chirp(a==='guide'?0:Number(a.slice(-1)));return
 }
 if(['compass','post','map'].includes(a)){
  animate(el,a==='compass'?'turn':'jiggle');note(a==='compass'?828:585,0,.21,760,.13);return
 }
}
let hold=null,raf=0,timeout=0;
function cancelHold(){
 cancelAnimationFrame(raf);clearTimeout(timeout);hold=null;
 const ring=$('ring');if(ring)ring.setAttribute('stroke-dashoffset',cx)
}
function startHold(id,el){
 if(hold)return;
 hold={id,el,t:performance.now()};
 function step(){
  if(!hold)return;
  const p=(performance.now()-hold.t)/800;
  if(p>=1){note(560,0,.32,264);deal(true);return}
  $('ring').setAttribute('stroke-dashoffset',cx*(1-p));
  raf=requestAnimationFrame(step);
 }
 raf=requestAnimationFrame(step);
 timeout=setTimeout(()=>{if(hold&&performance.now()-hold.t>=800){cancelAnimationFrame(raf);step()}},800)
}
const button=e=>(e.target.correspondingUseElement||e.target).closest('[data-act]');
game.addEventListener('pointerdown',e=>{
 unlock();const b=button(e);
 if(b?.dataset.act==='reset'&&!hold&&e.button===0){
  e.preventDefault();game.setPointerCapture(e.pointerId);startHold(e.pointerId,b)
 }
});
game.addEventListener('pointermove',e=>{
 if(hold?.id!==e.pointerId)return;
 const r=hold.el.getBoundingClientRect();
 if(e.clientX<r.left-6||e.clientX>r.right+6||e.clientY<r.top-6||e.clientY>r.bottom+6)cancelHold()
});
for(const t of ['pointercancel','lostpointercapture','pointerup'])game.addEventListener(t,e=>{if(hold?.id===e.pointerId)cancelHold()});
game.addEventListener('click',e=>{const el=button(e);if(el&&el.dataset.act!=='reset')action(el)});
game.addEventListener('keydown',e=>{
 if(!['Enter',' '].includes(e.key))return;
 const b=button(e);if(!b)return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(b.dataset.act==='reset')startHold('key',b);else action(b)
});
window.addEventListener('keyup',e=>{if(hold?.id==='key'&&['Enter',' '].includes(e.key))cancelHold()});
game.addEventListener('focusout',()=>{if(hold?.id==='key')cancelHold()});
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',cancelHold);
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
function resize(){
 cancelHold();const box=game.getBoundingClientRect(),ratio=box.height/Math.max(1,box.width);
 portrait=ratio>1;H=portrait?Math.max(1750,Math.min(2370,Math.round(1600*ratio))):Math.min(1280,Math.max(900,Math.round(1600*ratio)));
 game.setAttribute('viewBox','0 0 1600 '+H);draw()
}
window.addEventListener('resize',resize);
window.SELF_CHECK=()=>{
 const rows=puzzle.rows,valid=answers(rows,mode),ring=$('ring');
 return {
  librarySize:new Set(ids).size>=32&&ids.every(id=>art[id].name&&art[id].category&&$('art-'+id)),
  suitcaseCount:rows.length===num&&$('cases').querySelectorAll('[data-act^="animal"]').length===num,
  uniqueAnswer:valid.length===1&&valid[0]===puzzle.target,
  noDuplicateWithinSuitcase:rows.every(r=>new Set(r).size===r.length),
  targetInTray:[...$('footer').querySelectorAll('[data-place="tray"]')].some(e=>e.dataset.id===puzzle.target),
  resetRingIdle:!hold&&Number(ring.getAttribute('stroke-dashoffset'))===cx
 }
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[BOXES.indexOf(num)],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||BOXES[i]===num)return;num=BOXES[i];store.set('diff',key);note(428,0,.22,590);deal(true)}});
resize();
})();
