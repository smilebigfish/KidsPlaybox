'use strict';
const $=id=>document.getElementById(id), game=$('game'), rad=Math.PI/180, paper='#f7efe4',dark='#754320';
const put=(id,s)=>$(id).innerHTML=s, add=(id,s)=>$(id).insertAdjacentHTML('beforeend',s);
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const tr=(x,y,s=1,a=0)=>'translate('+x+' '+y+') rotate('+a+') scale('+s+')';
const use=(id,x=0,y=0,s=1,a=0,more='')=>'<use href="#'+id+'" transform="'+tr(x,y,s,a)+'" '+more+'/>';
const path=(d,fill='none',stroke='none',w=1,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'/>';
const rect=(x,y,w,h,r,f,c='none',b=1,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+b+'" '+extra+'/>';
const ell=(x,y,w,h,f,c='none',b=1,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+b+'" '+extra+'/>';
const label=(x,y,z,v,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" '+extra+'>'+v+'</text>';
const group=(attr,inside)=>'<g '+attr+'>'+inside+'</g>', at=(x,y,inside,s=1,a=0)=>group('transform="'+tr(x,y,s,a)+'"',inside);
const shadow=s=>group('filter="url(#shadow)"',s), low=s=>group('filter="url(#low)"',s);
const url=id=>'url(#'+id+')';
function gradient(name,colors,radial=false){
 const tag=radial?'radialGradient':'linearGradient';
 add('defs','<'+tag+' id="'+name+'" '+(radial?'cx=".32" cy=".23" r=".81"':'x2="0%" y2="100%"')+'>'+colors.split(' ').map((c,i,A)=>'<stop offset="'+i/(A.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>')
}
Object.entries({desk:'d7a36e e5bc88 edca9d e4b781 d7a26d',wood:'f9d49b eab774 d99b58 c8854a',rail:'ffe2a9 edbc7c d89954',bread:'edbd80 d99c61 c38448',sheet:'fffcf1 fff6df f8e4bd',green:'8fbe58 69a648 47813e',gold:'fff281 ffd04b f99b28',red:'f5744d e74c34 b32d26',coat:'fcd490 f4ad56 d77835',rope:'fff2a2 ffd462 d78b30',leaf:'9bcb4b 519741 38713c'}).forEach(([k,v])=>gradient(k,v));
gradient('cloth','fff4d1 f9e7bb edcf9e c5945f',true);
gradient('fur','ffd78a f3ad53 e18b3d',true);
let seed=8436;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function surface(){
 const tile=document.createElement('canvas');tile.width=tile.height=220;
 const ctx=tile.getContext('2d'),img=ctx.createImageData(220,220);
 for(let i=0;i<img.data.length;i+=4){let v=80+rand()*175;img.data.set([v,v,v,255],i)}
 ctx.putImageData(img,0,0);$('texture').style.backgroundImage='url('+tile.toDataURL()+')';
 let grain=rep(240,i=>{
 let x=rand()*2150-620,y=rand()*1580-270,l=120+rand()*580,d=rand()*38-19;
 return path('M'+x+' '+y+'q'+l/4+' '+d+' '+l/2+' '+d+'t'+l/2+' '+(-d),'none',i%3?'#914f25':'#fff6cf',.5+rand()*3,'opacity="'+(.04+rand()*.065)+'"')});
 let knots=rep(24,i=>at(rand()*1730-280,rand()*1330-80,rep(4,j=>ell(0,0,13+j*j*10,2+j*2.6,'none','#965322',2,'opacity=".065"')),1,rand()*8-4));
 put('table',rect(-1000,-800,3300,2900,0,url('desk'))+grain+knots);
}
surface();
function cut(d,s=7){
 return path(d,'#bf8857','#ad784d',s+2,'transform="translate(0 3)"')+path(d,paper,paper,s)
}
const line=(d,c=dark,w=2)=>path(d,'none',c,w);
const dot=(x,y,r,c)=>ell(x,y,r,r,c);
const paint=(d,f,c='#70381c',b=2.5)=>path(d,f[0]==='#'?f:url(f),c,b);
const gloss=(x,y,w=7,h=4,angle=-38)=>ell(x,y,w,h,'#fffbe0','none',0,'opacity=".63" transform="rotate('+angle+' '+x+' '+y+')"')+ell(x-3,y+9,1.9,2.3,'#fffde5','none',0,'opacity=".57"');
const greens='#395d28',purple='#552748', wine='#862c23',brown='#854818';
const names=['蘋果','香蕉','紅蘿蔔','花椰菜','茄子','高麗菜','黃甜椒','番茄','馬鈴薯','草莓','南瓜','西瓜','檸檬','洋蔥','香菇'];
function fruit(id,colors,shape,detail,tilt=0){
 const fid='f'+id;gradient(fid,colors,true);
 const body=paint(shape,fid,[wine,brown,brown,greens,purple,greens,brown,wine,brown,wine,brown,greens,brown,brown,dark][id],2.7);
 const art=body+detail;
 add('defs',group('id="item'+id+'"',at(0,0,cut(shape,12)+art,1,tilt)));
}
const leaf=(d,v)=>paint(d,'leaf',greens,2.1)+line(v,greens,1.6);
const stem=(d)=>line(d,'#603b1c',7)+line(d,'#af7436',3.2);
fruit(0,'ff9c6a f75036 e33125 b62220','M0-28C-27-42-47-23-42 5C-39 24-24 45-11 41Q0 37 10 41C26 46 41 23 42 3C45-26 23-39 0-28Z M-2-27L-8-44-3-46 1-36Q10-51 32-49Q29-31 2-30L2-26Z',
line('M-31 20Q-24 36-13 35M14 35Q25 34 32 19','#bd2921',2)+stem('M0-24Q0-36-6-44')+leaf('M1-33Q4-50 32-49Q26-29 1-33Z','M2-33L23-45')+line('M-11-25Q-1-21 10-25',wine,2.6)+gloss(-25,-14,9,5,-49),-5);
fruit(1,'fff9a5 ffe551 fbc22a e3951c','M-47 19Q-45 15-34 16C-5 18 22-5 22-27L18-40Q22-45 31-43L34-30C53-16 47 9 30 25Q-6 54-45 29Z',
paint('M-45 22C-5 35 31 5 32-26C38-3 19 40-32 32L-45 27Z','#ffe75a','#d99a23',1.7)+line('M-36 21Q10 23 26-17','#fffaad',4)+paint('M18-40L20-35 32-38 31-44Q23-46 18-40Z','#98622a',dark,2)+paint('M-47 19L-41 18-39 27-44 30-48 26Z','#80501e',dark,2),-4);
fruit(2,'ffb74e ff8b29 f66b13 d54b12','M-42 42C-50 34-21-16-7-25Q5-34 16-26L25-45Q33-49 34-40L28-29 41-40Q50-39 46-31L33-20Q49-26 48-17L26-9Q32 5 15 16C2 27-36 49-42 42Z',
paint('M13-23L24-45Q34-49 33-40L24-25 40-40Q48-41 46-33L29-17 42-23Q51-25 48-16L25-7Q22-17 13-23Z','leaf',greens)+line('M20-20L27-35M25-15L40-31','#b5d766',2)+line('M-8-23L2-16M-23-6L-14 1M-32 12L-26 17M14 15L4 5M-6 27L-11 21M-28 37L-31 33','#c7571b',2.3)+gloss(-7,-9,9,3),3);
const floret=(x,y,s)=>at(x,y,paint('M-22 3Q-28-8-17-13Q-13-24-3-20Q6-26 12-17Q23-17 22-6Q30 1 21 9Q19 20 6 17Q-3 24-11 17Q-23 19-22 8Z','tops',greens,2.5)+line('M-16-7Q-12-15-6-12Q-1-18 6-13','#a9d762',3)+line('M-11 10Q-7 6-2 10M10 1Q14-3 17 1','#448239',2),s);
gradient('tops','98cb5c 64a63e 347338',true);
fruit(3,'d3e887 aacd60 84b447 639039','M-27 44L-13 11-25-3Q-50-5-42-24Q-37-38-24-36Q-7-56 12-40Q31-43 35-24Q52-14 41 5Q41 21 23 20L7 25-3 47Z',
line('M-17 39L-2 10 0-8M-4 17L21 3M-5 14L-19-5','#548639',4)+line('M-21 37L-10 14','#e7f29c',3)+floret(-24,-18,.86)+floret(3,-26,1.04)+floret(25,-4,.91)+floret(-1,-5,.94),10);
fruit(4,'bb80d1 9045ad 672b88 432057','M-36 37Q-54 20-38 1C-26-14-5-5 12-31L24-34 32-46 40-39 35-29Q46-20 38-7C30 19-9 58-36 37Z',
line('M-29 31Q-6 46 23 8','#522063',3)+paint('M6-24Q12-36 24-34L32-46 40-40 34-29Q46-18 36-5L28-18Q23-11 13-10L16-22Z','leaf',greens)+line('M26-27L34-38','#b1db78',2)+gloss(-20,4,13,5,-28));
fruit(5,'ddf088 b0d75b 73ae42 46893c','M-37-20Q-31-38-16-36Q-5-48 10-40Q27-42 34-26Q47-25 45-7Q54 20 29 37C8 49-23 44-37 26Q-53 7-37-20Z',
paint('M-25-20Q-21-34-11-31Q2-42 11-31Q27-32 30-13L4 15Z','#bcdb68','#5b8b34',2)+paint('M-17 35Q3 13 8-10Q9-25 22-20Q29-31 37-23Q55 20 21 37Z','leaf','#477933',2)+line('M7 34Q24 20 32-12M21 18L20-2M18 23L35 15M26 7L36 1','#c8e984',2.7)+paint('M9 41Q19 29 5 17Q8 0-6-6Q-6-22-18-19Q-27-34-37-23Q-55 19-24 36Q-10 43 9 41Z','f5','#537f2f',2)+line('M0 36Q-21 23-32-13M-18 18L-15-4M-16 22L-33 16M-26 2L-24-9','#e4f3a3',3));
fruit(6,'fff78d ffdb2f f8ac0c e78315','M-39 6Q-47-25-25-30Q-15-36-6-30Q-3-45 12-47L18-39Q6-36 6-28Q26-38 37-21Q46-10 36 22Q34 43 14 39Q1 49-13 39Q-34 44-36 25Z',
paint('M-11-24Q-6-46 12-47L18-39Q7-36 6-29L15-21Q-3-26-18-19Z','leaf',greens)+line('M-23-20C-5-38 17-24 15-6Q20 26 12 39M-17-12Q-22 20-13 37','#d78717',2.6)+gloss(-6,-12,7,5)+gloss(-29,-12,5,3));
fruit(7,'ff9963 ff5831 e73619 b92114','M-44 6C-44-16-28-30-13-29L-24-39-6-35 1-45 5-34 23-39 15-28Q43-22 44 7C44 53-42 55-44 6Z',
line('M-26 27Q11 50 35 12','#be2b1c',3)+paint('M-2-33L-23-39-13-28-31-19Q-13-17-5-24L-11-10 4-21 22-12 13-25 31-23 14-30 24-39 5-34 1-45-4-43Z','leaf',greens,2.2)+gloss(-26,-5,8,5,-48));
fruit(8,'ffdf89 eabc67 ce9044 b06832','M-45 5C-44-9-25-15-18-26C-4-45 25-43 38-25Q56-3 29 21C-6 52-48 42-45 5Z',
[[-34,8],[-22,21],[-5,9],[17,17],[7,-22],[23,-12],[-16,-9],[33,-18],[1,29]].map(([x,y])=>line('M'+x+' '+y+'q0 4 4 4','#f8d183',3)+line('M'+x+' '+y+'q1 3 4 3','#b67a34',2.6)).join('')+gloss(-2,-16,10,5),-3);
fruit(9,'ff9974 ff5139 e63426 b62322','M-39 40C-51 26-34-31-14-34L0-32-8-43 8-39 13-46 20-36 35-44 32-32 46-30 37-21Q48-3 27 17C13 32-30 51-39 40Z',
paint('M17-33L-7-44 1-30-16-29Q-6-17 9-20L8-9Q19-11 23-20L38-10 35-23 47-30 28-32 35-44 23-38 15-47Z','leaf',greens,2)+[[-27,7],[-21,-8],[-8,-12],[-30,25],[-13,26],[6,24],[-16,10],[-2,12],[14,11],[27,0],[14,0],[-4,0]].map(([x,y])=>ell(x,y,2.3,3.8,'#ffe789','#be3e20',1.2,'transform="rotate(28 '+x+' '+y+')"')).join('')+gloss(-23,-16,8,3));
fruit(10,'ffc457 ff9221 eb6613 c44409','M-43-13Q-36-30-22-29Q-14-34-6-30L0-44 11-45 7-29Q20-32 24-27Q49-24 46 7Q42 38 20 36Q6 46-6 39Q-26 43-32 33Q-49 27-43-13Z',
paint('M-12-23L-4-32 0-44 11-45 7-32 15-22Z','leaf',greens)+line('M-22-26Q-47 4-26 32M20-25Q44 3 22 34','#b54d10',2.4)+paint('M-2-25C-25-24-23 39 0 40C25 42 24-26-2-25Z','f10','#bc4e14',2.2)+gloss(-7,-10,8,4,-59)+gloss(-29,-10,6,3,-60),4);
fruit(11,'e2f2a0 a1d15a 59a640 297538','M-49-11L43-32Q59 8 25 30C-9 52-48 19-49-11Z',
paint('M-45-10L40-29C49 25-26 51-45-10Z','#fff4bd','#abd474',2)+paint('M-42-12L38-30C41 21-23 43-42-12Z','#fa5140','#dc3627',2)+line('M-36-8L31-23','#ff8c68',3)+[[-22,-2,-30],[-9,7,-15],[-5,-9,-25],[8,-6,5],[23,-12,23],[10,4,20]].map(([x,y,a])=>at(x,y,path('M0-4Q-5 4 0 4Q5 4 0-4','#502a1d'),1,a)).join(''),-7);
fruit(12,'fffba0 ffea38 ffce17 e6a019','M-41 23C-44-10-12-43 23-36Q44-46 41-25Q50 8 18 27Q-1 40-25 35Q-44 45-41 23Z',
gloss(-17,-13,12,5,-42)+[[-29,18],[-23,21],[21,4],[18,12],[10,16],[26,-7],[-5,24],[31,-1]].map(([x,y])=>dot(x,y,1.55,'#efa614')).join(''),-4);
fruit(13,'ffe6ae f6b969 d9833b b85929','M-2-43L6-47 7-38Q18-23 29-19C52 0 39 36 9 39L5 45-1 40-8 44-8 39C-44 35-51-5-24-22Q-9-30-2-43Z',
line('M-1-35C-26-15-40 13-9 34M5-34C14-13 44 7 10 36M0-30Q-15 11-2 33M4-27Q17 14 4 34','#ba612e',1.8)+line('M-10-23Q-39 2-19 21M6-18Q15 2 10 18','#ffe4a3',2.9)+gloss(-17,-10,10,4,-53),12);
fruit(14,'fff4d5 ffe6b3 f5cc90 d7a36a','M-12 7Q-50 10-45-10C-43-50 27-57 43-16Q55 7 13 7Q14 18 22 32Q18 46-3 44Q-25 43-21 29Z',
paint('M-45-8C-40-52 28-56 44-14Q55 10 13 8L-12 8Q-51 9-45-8Z','chest','#6f371b')+paint('M-42 0Q-4-12 42-2Q35 9 14 9L-13 8Q-35 9-42 0Z','#dfa76e',dark,2)+paint('M-13 1Q-1-3 12 1Q13 19 22 32Q19 46-4 44Q-28 42-20 26Z','f14',dark,2.4)+line('M7 9L12 29M-9 14L-13 28','#d49b5d',2)+path('M-12-31L-1-26 11-34 5-24 16-19 2-19-7-12-5-21Z','#ffdfa2')+gloss(-26,-22,7,3),14);
gradient('chest','db9856 b46834 87401e',true);
function cord(x,y,X,Y,w=8){
 const L=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x)/rad;
 return at(x,y,line('M0 0H'+L,'#714320',w+3)+line('M0 0H'+L,'#d59c57',w)+rep(Math.floor(L/(w*.82)),i=>at(i*w*.82,0,line('M0 '+(w*.36)+'l'+(w*.46)+' '+(-w*.72),'#98602f',1.8)+line('M2 '+(w*.34)+'l'+(w*.46)+' '+(-w*.7),'#ffdd99',2))),1,a)
}
function plank(x,y,w,h,r=16){
 return rect(x,y+6,w,h,r,'#a66434',dark,3)+rect(x,y,w,h,r,url('wood'),'#844b24',3)+rect(x+3,y+3,w-6,h-7,r-3,'none','#ffe3aa',2)+rep(Math.floor(h/7),i=>{
 let a=x+6+(w*.5)*rand(),b=y+6+i*6;
 return path('M'+a+' '+b+'q'+w*.18+' -4 '+w*.34+' 0t'+w*.12+' 0','none','#aa5e27',1.7,'opacity=".24"')})
}
function button(id,name,inner,x=0,y=0){
 return group('id="'+id+'" role="button" aria-label="'+name+'" tabindex="0" transform="'+tr(x,y)+'"',group('class="key"',inner))
}
function header(){
 put('header',shadow(cord(60,-240,60,23)+cord(347,-240,347,23)+plank(0,0,410,91,16)+low(rect(10,9,390,71,10,url('sheet'),'#fff4dd',3)+rect(15,14,380,61,7,'none','#d8ad72',1.6,'stroke-dasharray="5 5"')+use('pin',26,25,.76)+use('pin',384,25,.76)+label(205,60,45,'超市籃框買菜趣','style="letter-spacing:1px;stroke-width:1.7"'))));
 const board=plank(0,0,404,118,17)+rect(6,6,392,105,13,'#ab6831','#91512b',2);
 put('sign',shadow(board+low(rect(10,8,384,98,12,url('sheet'),'#fff8e4',4)+rect(14,12,376,90,9,'none','#daa960',1.5,'stroke-dasharray="5 5"'))+
 [42,362].map((x,i)=>dot(x,18,8,'#764528')+cord(x,17,x+(i?-1:1)*214,-190,8)).join('')+at(397,104,low(path('M-36-12Q-36-19-26-19L-15-32Q-10-40 0-35Q8-39 14-32L26-19Q39-19 36-4L27 22Q25 29 15 29H-17Q-30 29-30 13Z',paper,'#b1753e',2)+use('basket')+line('M-7 4L-1 10 12-4','#fffae3',8)+line('M-7 4L-1 10 12-4','#477936',4.4)),.94,-6)));
}
const modes=['簡單','普通','困難'],KEYS=['easy','normal','hard'],store=window.KPBStorage?.('grocery-basket-frames');
let mode=Math.max(0,KEYS.indexOf(store?.get('diff'))),score=0,sound=true;
function modeBar(){
 const title=modes[mode],stars=rep(mode+1,j=>at((j-mode/2)*24,19,use('star')+line('M-11-3L-5-4-1-12','#fff9ab',2.8),.66));
 put('modes',shadow(plank(0,0,386,88,17)+rect(5,5,376,78,14,'#94552d'))+
 button('diff','目前難度'+title+'，點一下選擇難度',low(rect(-168,8,336,72,12,url('green'),'#fffbda',3,'class="focus"')+
 rect(-163,13,326,62,8,'none','#dbee99',1.4,'stroke-dasharray="4 4"')+stars+label(0,57,26,title,'class="cream"')),193,8));
 activate('diff',()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()})
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0||i===mode)return;
 mode=i;store?.set('diff',key);modeBar();newGame();tick(480);if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function disk(r){
 return shadow(ell(0,4,r,r,'#a06337',dark,2.5)+dot(0,0,r,url('wood'))+ell(0,0,r,r,'none','#854923',2.6,'class="focus"')+ell(0,0,r-3,r-3,'none','#ffe5ae',1.8)+ell(0,1,r-8,r-8,'#b27543','#955127',2)+ell(0,-1,r-10,r-10,url('sheet'),'#fff6e0',2.5))
}
function speaker(){
 put('soundIcon',paint('M-17-6H-10L0-15V15L-10 6H-17Z','#704321',dark,2)+line(sound?'M6-7Q12 0 6 7M12-12Q22 0 12 12':'M7-6L18 6M18-6L7 6',dark,3.7));
 $('audio').setAttribute('aria-pressed',sound)
}
function controls(){
 put('buttons',button('audio','音效',disk(34)+'<g id="soundIcon"></g>',0,0)+
 button('help','提示',disk(41)+label(0,16,52,'?','style="font-family:Arial,sans-serif;stroke-width:3"'),86,0)+
 button('reset','按住 0.8 秒重置',disk(47)+label(0,7,22,'重置')+'<circle id="ring" r="41.8" fill="none" stroke="#ffdf50" stroke-width="6" stroke-dasharray="263" stroke-dashoffset="263" transform="rotate(-90)"/>'+label(0,73,17,'按住 0.8 秒','style="stroke:#ffedd0;stroke-width:3.5;paint-order:stroke"'),190,0));
 speaker();activate('audio',()=>{sound=!sound;speaker();if(sound){unlock();tick(450)}else if(master)master.gain.value=0});
 activate('help',hint);holdButton()
}
function mascot(){
 const tail='M65 221Q14 232 13 192C12 171 34 157 51 167Q70 176 57 193Q48 200 42 193Q35 184 45 182Q31 181 36 196Q44 211 73 191Z';
 const body='M90 126Q65 137 51 178L58 192L76 184Q66 207 74 223L80 259Q95 274 114 262L119 236H139L144 261Q159 270 175 258L176 217 174 172 169 133Z';
 const head='M48 72Q40 31 51 10C58-3 83 15 99 28Q124 21 150 28C172 7 192-3 199 10Q210 31 201 71Q218 104 192 126Q167 147 125 147Q77 147 54 123Q32 103 48 72Z';
 const arm='M159 140Q181 143 201 118C216 97 237 112 232 132Q225 162 176 180Z';
 const eye=x=>at(x,0,ell(0,0,7.7,9.6,'#472610','#643319',1.5)+dot(2.5,-3.9,2.8,'#fffcf1')+dot(-2,4,1.6,'#bc8144'));
 const apron='M87 147L101 145 108 168H154L156 144 168 145Q181 186 182 227Q141 246 69 229L72 181Z';
 const cheeks='M45 101Q51 83 77 89L96 96Q107 84 125 84Q142 84 155 97Q190 76 205 100C198 157 57 161 45 101Z';
 const scarf='M68 126Q113 147 180 125Q170 158 147 166Q100 159 68 126Z';
 const leftArm='M84 145Q65 150 46 185Q38 200 54 205Q63 208 74 198L93 176';
 put('dog',ell(129,266,115,13,'#824621','none',0,'opacity=".26"')+shadow(
 cut(tail,12)+paint(tail,'coat',dark,3)+path('M18 198C6 178 30 159 49 169Q63 174 59 186Q51 180 44 189Q33 176 24 199L22 193Z','#fff2d9')+
 cut(body,12)+paint(body,'coat',dark,3)+path('M80 246Q96 255 112 246L112 260Q97 269 82 258ZM145 247Q157 254 173 244L173 257Q157 266 146 259Z','#fff2d9')+
 line('M92 261L91 257M103 264L102 259M154 262L153 257M165 261L164 256','#ad6839',2)+
 group('id="wave"',cut(arm,12)+paint(arm,'coat',dark,3)+path('M193 131Q206 109 217 111Q240 116 222 146Q211 155 193 131Z','#fff4da')+ell(215,131,6.4,5.2,'#ed9a79')+dot(208,123,2.8,'#ed9a79')+dot(216,120,2.9,'#ed9a79')+dot(224,124,2.8,'#ed9a79'))+
 paint(apron,'green','#36552a',3)+path('M106 188Q135 192 163 185L162 202Q157 224 120 216Q105 213 106 188Z','#6ba749','#3c6c33',2.5)+line('M111 194Q134 197 158 191','#aacd72',2.5)+rect(148,171,23,11,2,'#ffebaf','#406534',2)+use('pin',95,163,.66)+
 line('M62 161Q50 175 46 185Q38 200 54 205Q63 208 74 198',paper,12)+paint(leftArm,'coat',dark,3)+path('M48 184Q62 184 71 198Q59 209 49 200Q44 197 48 184Z','#fff1d2')+line('M51 200L54 195M58 203L61 198','#ab6937',1.8)+
 paint('M79 138Q50 119 36 134Q40 142 57 144Q43 147 44 160Q68 159 79 138Z','red',dark,3)+
 paint(scarf,'red',dark,3)+line('M87 141Q115 152 158 150','#ff9370',2.3)+
 at(124,80,at(-124,-80,cut(head,12)+paint(head,'fur',dark,3.3)+
 paint('M56 58Q52 30 60 18Q71 20 86 35L75 34 79 40 68 39Z','#ffdfb0','#ad602c',2)+
 paint('M166 34Q181 19 191 18Q198 28 194 58L185 40 176 39 180 33Z','#ffdfb0','#ad602c',2)+
 path(cheeks,'#ffefd3')+ell(125,117,51,23,'#fff5dc')+
 at(101,61,ell(0,0,8,5,'#ffefd1'),1,14)+at(158,61,ell(0,0,8,5,'#ffefd1'),1,-14)+
 ell(75,100,15,8,'#f6ae8c')+ell(181,100,15,8,'#f6ae8c')+
 group('id="blink"',at(0,81,eye(98)+eye(159)))+
 path('M109 110Q128 118 143 108Q130 140 109 110Z','#7d3823','#562812',2)+path('M115 117Q127 111 138 118Q128 135 115 117Z','#fd907e')+
 line('M104 105Q113 117 126 106Q140 117 147 104M126 106V99','#572b15',3.3)+
 path('M114 94C115 86 139 86 139 94Q138 100 126 102Q114 99 114 94','#482515','#562911',1.6)+ell(125,92,5.5,1.9,'#a87354')),1,-5)
 ));
 put('box',shadow(at(208,136,paint('M0 11L41-6 173 9 145 30Z','#a76a37',dark,3)+paint('M145 30L173 9 173 105 145 128Z','bread',dark,3)+rep(3,i=>plank(1,22+i*33,144,30,4))+plank(1,18,17,101,3)+plank(129,18,17,101,3)+[11,138].map(x=>use('pin',x,29,.68)+use('pin',x,112,.68)).join(''),1,-3)))
}
function tally(){
 put('score',at(293,227,low(rect(-59,-25,118,50,12,'#fff6dc','#985225',2.6)+rect(-55,-21,110,42,9,'none','#d3a160',1.6,'stroke-dasharray="4 4"')+use('star',-30,-1,.89,-9)+label(17,9,score<1000?26:18,score))))
}
function say(){
 if(won){
 put('speech',button('next','下一題',shadow(rect(0,0,307,102,35,paper,'#aa6b39',2.5,'class="focus"')+rect(6,6,295,90,29,url('green'),'#37662e',2.5)+rect(12,12,283,78,25,'none','#deee98',2,'stroke-dasharray="5 6"')+label(138,64,37,'下一題','class="cream"')+line('M223 35L240 51 223 67','#fffbdc',9)+group('id="goGlow"',use('shine',53,55,1.1)+use('shine',69,36,.72))),47,-123));
 activate('next',()=>{tick(481);newGame()});return}
 const bubble='M36 0Q14 0 7 22C0 44 0 80 6 95Q12 114 35 115L91 116Q92 127 79 145Q109 139 125 117L282 114Q311 112 315 89Q321 57 314 25Q310 1 280 1Q153-4 36 0Z';
 const bubbleShape=portraitMode?bubble.replace('L91 116Q92 127 79 145Q109 139 125 117','').replace('C0 44 0 80 6 95','L4 31Q-12 34-33 22Q-19 46 4 53Q1 76 6 95'):bubble;
 put('speech',at(51,-143,shadow(path(bubbleShape,'#a36a38','#8d5229',11,'transform="translate(0 4)"')+path(bubbleShape,url('sheet'),'#efbe7f',6)+path(bubbleShape,'none','#fff6df',2)+label(159,49,28,'拉動籃框，')+label(159,86,27,'裝進清單上的蔬果！'))))
}
const W=688,H=462;
function crate(n){
 const dx=W/n,dy=H/n;
 function beam(l,b){
 return rect(-3,-b/2+6,l+6,b,2,'#985124','#864726',2)+rect(-2,-b/2,l+4,b,1,url('rail'),'#96552b',2)+line('M1 '+(-b/2+2)+'h'+(l-2),'#ffe3ad',1.7)+line('M1 2q'+l*.3+' -4 '+l*.55+' 0t'+l*.45+' -1','#d29050',1.2)
 }
 const cell=rep(n*n,i=>{
 const w=dx/2,h=dy/2;
 const hay=rep(25,j=>{
 let x=(rand()-.5)*dx*.87,y=(rand()<.5?-1:1)*(dy*.32+rand()*dy*.12);
 return at(x,y,path('M-21 1L-4-2 21 1 1 2Z',j%2?'#edc37e':'#ffe8a4'),.5+rand()*.45,rand()*60-30)});
 return at((i%n+.5)*dx,(Math.floor(i/n)+.5)*dy,rect(-w,-h,dx,dy,0,url('cloth'))+rect(-w,-h,dx,dy,0,url('weave'),'none',0,'opacity=".38"')+group('opacity=".69"',hay)+line('M'+(-w+8)+' '+(h-5)+'V'+(-h+10)+'H'+(w-3),'rgba(186,121,73,.23)',12))
 });
 put('crate',shadow(rect(-21,-21,W+42,H+54,9,'#aa6635',dark,3)+rect(-19,-16,W+38,H+43,6,url('bread'),dark,2)+rect(-22,-22,W+44,H+44,7,url('rail'),dark,3)+rect(-18,-18,W+36,H+36,5,'none','#ffe8b1',2.5))+cell+rep(n-1,i=>at(0,(i+1)*dy,beam(W,n===5?9:12))+at((i+1)*dx,0,beam(H,n===5?9:12),1,90))+
 rect(-3,-3,W+6,H+6,2,'none','#864927',4)+rect(2,2,W-4,H-4,2,'none','#bd7e41',5)+
 rep(4,i=>{const x=i%2?W:0,y=i>1?H:0;return line('M'+x+' '+y+'l'+(x?20:-20)+' '+(y?20:-20),'#9f602e',2)+use('pin',x+(x?9:-9),y+(y?10:-10),.68)})+
 rep(2,i=>at(6,i?H+12:-11,line('M0 0q163 -4 312 0T676 0','#d18d4e',2)+line('M35 3q143 -3 228 1T468 3','#fce0a3',1.4))))
}
// 每種難度直接配置格數、框形、同種蔬果與干擾項。
const tiers=[
 {n:3,shapes:[[2,1]],repeat:0,decoys:0},
 {n:4,shapes:[[2,1],[3,1],[2,2],[4,1]],repeat:.32,decoys:1},
 {n:5,shapes:[[2,2],[2,3],[3,2]],repeat:.64,decoys:5}
];
const int=n=>Math.floor(Math.random()*n),pick=a=>a[int(a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const span=(a,b,n)=>({x:Math.min(a%n,b%n),y:Math.floor(Math.min(a,b)/n),w:Math.abs(a%n-b%n)+1,h:Math.abs(Math.floor(a/n)-Math.floor(b/n))+1});
function indices(r,n){return Array.from({length:r.w*r.h},(_,i)=>(r.y+Math.floor(i/r.w))*n+r.x+i%r.w)}
const tallyItems=a=>{const counts=Array(names.length).fill(0);a.forEach(v=>counts[v]++);return counts};
function validate(p){
 const {n,grid,target}=p,valid=v=>Number.isInteger(v)&&v>=0&&v<names.length;
 if(![3,4,5].includes(n)||grid.length!==n*n||target.length<2||![...grid,...target].every(valid))return null;
 const stride=n+1,counts=tallyItems(target),tables=names.map((_,k)=>{
 const table=new Uint8Array(stride*stride);
 for(let y=1;y<=n;y++)for(let x=1;x<=n;x++){
 const v=y*stride+x;
 table[v]=table[v-1]+table[v-stride]-table[v-stride-1]+Number(grid[(y-1)*n+x-1]===k)
 }
 return table
 });
 let found=null;
 for(let h=1;h<=n;h++){
 const w=target.length/h;
 if(!Number.isInteger(w)||w>n)continue;
 for(let y=0;y<=n-h;y++)for(let x=0;x<=n-w;x++){
 const a=y*stride+x,b=a+w,c=a+h*stride,d=c+w;
 if(tables.every((t,i)=>t[d]-t[b]-t[c]+t[a]===counts[i])){
 if(found)return null; // limit = 2
 found={x,y,w,h}
 }
 }}
 return found;
}
function generate(tier){
 const {n,shapes,repeat,decoys}=tiers[tier];
 for(let attempt=0;attempt<60;attempt++){
 let [w,h]=pick(shapes);if(int(2))[w,h]=[h,w];
 const answer={x:int(n-w+1),y:int(n-h+1),w,h},spots=indices(answer,n);
 let pool=shuffle(names.map((_,i)=>i)),target=pool.splice(0,w*h);
 if(target.length>2&&Math.random()<repeat)target[1]=target[0];
 let other=[...pool];
 while(other.length<n*n-w*h)other.push(...shuffle([...pool]));
 other=other.slice(0,n*n-w*h);
 if(attempt<45)for(let j=0;j<decoys;j++)other[other.length-1-j]=pick(target);
 shuffle(other);
 let tiles=shuffle([...target]),grid=Array.from({length:n*n},(_,i)=>spots.includes(i)?tiles.pop():other.pop());
 let p={n,grid,target};p.solution=validate(p);
 if(p.solution)return p
 }
 throw Error('無法產生唯一解')
}
function runSelfCheck(samples=30){
 let uniqueValid=0,errors=[];
 for(let k=0;k<samples;k++){try{
 const p=generate(k%3),r=validate(p);
 if(!r||r.w*r.h<2)throw Error('框選驗證失敗');
 uniqueValid++
 }catch(e){errors.push([k,e.message])}}
 const report={totalLevels:samples,uniqueValid,errors};console.info('[SELF_CHECK]',report);return report
}
window.runSelfCheck=runSelfCheck;window.__SELF_CHECK__=runSelfCheck();
let ac=null,master;
function unlock(){
 if(!sound)return;
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(!master){master=ac.createGain();master.connect(ac.destination)}master.gain.value=1;if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function mallet(f,delay=.001,duration=.14,vol=.1){
 if(!sound||!ac)return;
 const t=ac.currentTime+delay;
 [[1,1],[3.98,.14],[2.01,.17]].forEach(([ratio,g])=>{
 let osc=ac.createOscillator(),gain=ac.createGain();
 osc.frequency.value=f*ratio;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol*g,t+.005);gain.gain.exponentialRampToValueAtTime(.0001,t+duration/Math.sqrt(ratio));
 osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+duration+.04)
 })
}
function tick(f=380){mallet(f,.001,.106,.088)}
function cheer(){
 if(!sound||!ac)return;
 [523.25,659.26,783.99,1046.5].forEach((f,i)=>mallet(f,.04+i*.115,.57,.125));
 const l=ac.sampleRate*.43|0,buf=ac.createBuffer(1,l,ac.sampleRate),v=buf.getChannelData(0);
 for(let i=0;i<l;i++)v[i]=(Math.random()-.5)*.074*Math.sin(i*.00029)**2*(1-i/l);
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter();src.buffer=buf;filter.frequency.value=3900;src.connect(filter);filter.connect(master);src.start()
}
let puzzle,won=false,A=null,active=null,dx,dy,wrongTimer,hintTimer,focus=0,lastMode=-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const loc=(i)=>[(i%puzzle.n+.5)*dx,(Math.floor(i/puzzle.n)+.5)*dy];
function renderList(){
 const t=puzzle.target,step=Math.min(103,352/t.length),s=Math.min(.77,step*.0085);
 put('list',t.map((v,i)=>at(202+step*(i-(t.length-1)/2),59,group(won?'class="bounce" style="animation-delay:'+i*.065+'s"':'',low(use('item'+v,0,0,s))+(won?at(33*s,28*s,low(dot(0,0,18,'#fff4c0')+ell(0,0,15,15,url('gold'),'#b96b23',2)+line('M-8 0L-2 6 9-7','#734317',4)),s*1.22):'')))).join(''));
 $('card').setAttribute('aria-label','清單有'+t.map(v=>names[v]).join('、'))
}
function newGame(){
 const prev=puzzle;let tries=0;
 do{puzzle=generate(mode)}while(prev&&tries++<10&&tallyItems(prev.target).join()===tallyItems(puzzle.target).join());
 const n=puzzle.n;dx=W/n;dy=H/n;
 if(lastMode!==mode){crate(n);lastMode=mode}
 focus=0;renderFood(true);resetBoard()
}
function renderFood(enter=false){
 const scale=Math.min(dx,dy)*.0078;
 put('food',puzzle.grid.map((v,i)=>at(...loc(i),group('id="tile'+i+'" '+(enter?'class="enter" style="animation-delay:'+i*.008+'s"':''),low(use('item'+v,0,0,scale))))).join(''))
}
function clearHints(){
 clearTimeout(hintTimer);put('hint','')
}
function clearFrame(){
 clearTimeout(wrongTimer);put('frame','');put('matches','');$('frame').removeAttribute('class')
}
function release(){
 const pid=active?.id;active=null;$('pad').classList.remove('drag');
 if(pid!=null&&$('pad').hasPointerCapture(pid))$('pad').releasePointerCapture(pid)
}
function resetBoard(){
 release();clearHints();clearFrame();A=null;won=false;put('focusCell','');put('party','');$('dog').classList.remove('happy');
 renderList();say();tally();$('status').textContent=modes[mode]+'，'+$('card').getAttribute('aria-label')
}
function rope(r,preview=false){
 const x=r.x*dx,y=r.y*dy,w=r.w*dx,h=r.h*dy,corner=Math.min(20,h/4),b=puzzle.n===5?9:11;
 const rr=(fill,stroke,width,extra='')=>rect(x,y,w,h,corner,fill,stroke,width,extra);
 const edge=rr('none','#ffbf16',b+16,'filter="url(#halo)" opacity=".73"')+rr('#fff580','#fff9d9',b+9,'fill-opacity=".08"')+rr('none','#a65617',b+3)+rr('none','#f6ac32',b);
 const segs=[];
 function side(X,Y,L,angle){
 const length=L-2*corner,n=Math.max(1,Math.round(length/(b*1.2)));
 const braid=rep(n,i=>at(corner+(i+.5)*length/n,0,path('M-9 5Q-5-4 2-5L9-5Q6 3 0 5Z',url('rope'),'#bc6a19',1.15)+line('M-5 1Q0-5 6-4','#fff3aa',1.6),b/11));
 const arc=rep(3,i=>{let a=(i+.5)*30;return at(L-corner+corner*Math.sin(a*rad),corner-corner*Math.cos(a*rad),line('M-4 4L3-4','#bc6a19',2)+line('M0 4L6-3','#ffe988',2.5),b/11,a)});
 segs.push(at(X,Y,braid+arc,1,angle))
 }
 side(x,y,w,0);side(x+w,y,h,90);side(x+w,y+h,w,180);side(x,y+h,h,270);
 const grip=at(x+w-3,y+h-3,line('M-11 1L-1 12Q14 24 19 9Q21 3 14-3L1-14','#fff8d6',18)+line('M-11 1L-1 12Q14 24 19 9Q21 3 14-3L1-14','#9d5217',12)+line('M-11 1L-1 12Q14 24 19 9Q21 3 14-3L1-14','#ffcc50',7)+line('M-9 1L2 12Q9 17 14 13','#fff8ab',2.5),.89);
 return edge+segs.join('')+grip+(preview?use('shine',x+corner,y-3,1.1)+use('shine',x+w,y+h-corner,1.4):'')
}
function showFrame(a,b){
 const r=span(a,b,puzzle.n),counts=tallyItems(puzzle.target);
 put('frame',rope(r));put('matches',indices(r,puzzle.n).map(i=>counts[puzzle.grid[i]]-->0?at(...loc(i),use('shine',-dy*.35,-dy*.24,1.12)+use('shine',dy*.33,dy*.21,.85)):'').join(''))
}
function hint(){
 if(won){$('next')?.animate?.([{opacity:.5},{opacity:1}],400);return}
 if(active)return;
 clearFrame();A=null;clearHints();tick(475);
 put('hint',group('class="peek"',rope(puzzle.solution,true)));
 hintTimer=setTimeout(clearHints,1800)
}
function party(){
 if(reduced.matches)return;
 const pts=indices(puzzle.solution,puzzle.n).map(i=>loc(i));
 put('party',rep(52,i=>{
 const [x,y]=pick(pts),t=.9+Math.random()*.7,tx=int(340)-170,ty=90+int(145),c=pick(['#ffcc37','#ed7145','#77b755','#ffefaa','#4db39d','#fff7e0']);
 return at(468+x,193+y,'<g><animateTransform attributeName="transform" type="translate" dur="'+t+'s" values="0 0;'+tx*.62+' '+(-65-int(120))+';'+tx+' '+ty+'" keyTimes="0;.36;1" calcMode="spline" keySplines=".1 .58 .25 1;.4 0 .8 .65" fill="freeze"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" dur="'+t+'s" fill="freeze"/><g><animateTransform attributeName="transform" type="rotate" from="0" to="'+(int(700)+120)+'" dur="'+t+'s"/>'+rect(-4,-6,8,12,2,c)+'</g></g>')
 }))
}
function submit(r){
 const tiles=indices(r,puzzle.n),needed=tallyItems(puzzle.target);
 A=null;
 if(tiles.length===puzzle.target.length&&tiles.every(i=>--needed[puzzle.grid[i]]>=0)){
 won=true;
 if(!puzzle.credited){puzzle.credited=true;score++}
 cheer();renderList();tally();say();party();
 $('dog').classList.add('happy');
 tiles.forEach((i,j)=>{$('tile'+i).setAttribute('class','jump');$('tile'+i).style.animationDelay=j*.047+'s'});
 $('status').textContent='買齊了！下一題';
 }else{
 $('frame').setAttribute('class','wrong');put('matches','');
 mallet(264,.001,.12,.076);mallet(216,.125,.14,.068);
 wrongTimer=setTimeout(clearFrame,530)
 }
}
function point(e){
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 const u=p.matrixTransform($('play').getScreenCTM().inverse()),n=puzzle.n;
 return Math.min(n-1,Math.max(0,Math.floor(u.y/dy)))*n+Math.min(n-1,Math.max(0,Math.floor(u.x/dx)))
}
function select(i){
 if(won||active)return;
 clearHints();clearFrame();tick();
 if(A===null){A=i;showFrame(i,i)}
 else if(A===i)A=null;
 else{showFrame(A,i);submit(span(A,i,puzzle.n))}
}
const pad=$('pad');
pad.addEventListener('pointerdown',e=>{
 if(active||won||e.button!==0||holding)return;
 e.preventDefault();clearHints();clearFrame();put('focusCell','');
 const i=point(e);active={id:e.pointerId,first:i,from:A??i,to:i,moved:false};
 pad.setPointerCapture(e.pointerId);pad.classList.add('drag');tick();showFrame(active.from,i);
});
function move(e){
 if(!active||active.id!==e.pointerId)return;
 const i=point(e);if(active.to===i)return;
 if(i!==active.first&&!active.moved){active.moved=true;active.from=active.first}
 active.to=i;tick(320+i%6*28);showFrame(active.from,i)
}
pad.addEventListener('pointermove',move);
pad.addEventListener('pointerup',e=>{
 if(!active||active.id!==e.pointerId)return;
 move(e);const {from,to,moved}=active;release();
 if(from!==to)submit(span(from,to,puzzle.n));
 else if(A===to&&!moved){A=null;clearFrame()}
 else A=to
});
function cancelDrag(e){
 if(!active||(e&&e.pointerId!==active.id))return;
 release();clearFrame();if(A!==null)showFrame(A,A)
}
pad.addEventListener('pointercancel',cancelDrag);
pad.addEventListener('lostpointercapture',cancelDrag);
function focusBox(){
 put('focusCell',at(...loc(focus),rect(-dx/2+6,-dy/2+6,dx-12,dy-12,15,'none','#34734c',4,'stroke-dasharray="6 5"')));
 pad.setAttribute('aria-label',names[puzzle.grid[focus]]+'，第'+(Math.floor(focus/puzzle.n)+1)+'列，第'+(focus%puzzle.n+1)+'欄')
}
pad.onfocus=focusBox;pad.onblur=()=>put('focusCell','');
pad.onkeydown=e=>{
 const n=puzzle.n;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat){if(won)newGame();else select(focus)}}
 else if(e.key==='Escape'&&!won){clearFrame();A=null}
 else if(e.key.startsWith('Arrow')){
 e.preventDefault();const val={ArrowLeft:-1,ArrowRight:1,ArrowDown:n,ArrowUp:-n}[e.key];
 if(focus+val>=0&&focus+val<n*n&&(Math.abs(val)>1||Math.floor((focus+val)/n)===Math.floor(focus/n)))focus+=val;
 }else return;
 focusBox()
};
function activate(id,fn){
 const el=$(id);el.addEventListener('click',()=>{if(!holding&&!active)fn()});
 el.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}))}}
}
let holding=null,raf,holdStart=0;
function stopHold(){
 if(holding===null)return;
 const id=holding;holding=null;cancelAnimationFrame(raf);$('ring').setAttribute('stroke-dashoffset',263);
 if(id!=='key'&&$('reset').hasPointerCapture(id))$('reset').releasePointerCapture(id)
}
function endHold(){
 if(holding===null)return;
 const done=performance.now()-holdStart>=800;stopHold();
 if(done){renderFood(true);resetBoard();tick(460)}
}
function holdButton(){
 const b=$('reset');
 function start(id){
 if(holding!==null||active)return;
 holding=id;if(id!=='key')b.setPointerCapture(id);
 const t=holdStart=performance.now();tick(320);
 function step(now){
 if(holding!==id)return;
 const percent=Math.min(1,Math.max(0,(now-t)/800));$('ring').setAttribute('stroke-dashoffset',263*(1-percent));
 if(percent===1){endHold()}
 else raf=requestAnimationFrame(step)
 }
 raf=requestAnimationFrame(step)
 }
 b.onpointerdown=e=>{if(e.button===0){e.preventDefault();start(e.pointerId)}};
 b.onpointermove=e=>{if(holding!==e.pointerId)return;
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 const loc=p.matrixTransform(b.getScreenCTM().inverse());if(Math.hypot(loc.x,loc.y)>61)stopHold()
 };
 b.onpointerup=e=>{if(e.pointerId===holding)endHold()};
 b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===holding)stopHold()};
 b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start('key')}};
 b.onkeyup=e=>{if([' ','Enter'].includes(e.key)&&holding==='key')endHold()};b.onblur=stopHold
}
let portraitMode=false;
function layout(){
 const portrait=innerWidth/innerHeight<1.13;
 if(portraitMode!==portrait){portraitMode=portrait;say()}
 game.setAttribute('viewBox',portrait?'0 0 780 1120':'0 0 1280 720');
 const positions=portrait?{header:[23,24],modes:[35,130],card:[452,68,.754],buttons:[469,853,1.14],play:[46,277],shop:[22,804,1.015],speech:[345,302,.98],party:[-422,84]}:{header:[31,31],modes:[43,137],card:[571,29],buttons:[1026,74],play:[468,193],shop:[29,406,1.035],speech:[0,0],party:[0,0]};
 for(const [id,p] of Object.entries(positions))$(id).setAttribute('transform',tr(...p));
 cancelDrag();stopHold()
}
document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
window.addEventListener('blur',()=>{cancelDrag();stopHold()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopHold();cancelDrag()}});
window.addEventListener('resize',layout);
pad.setAttribute('width',W);pad.setAttribute('height',H);
header();modeBar();controls();mascot();layout();newGame();
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[mode],setDiff});
