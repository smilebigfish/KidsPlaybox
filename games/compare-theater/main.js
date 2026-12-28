'use strict';
const $=id=>document.getElementById(id), rnd=a=>a[Math.floor(Math.random()*a.length)], sides=['left','right'];
const modes=['size','length','weight','quantity','mixed'], labels=['大小','長短','輕重','多寡','混合'], levels=['簡單','普通','困難'];
const ink='#795035', edge='#ad805a', hi='#fffdf2';
const g=(transform,body,attr='')=>'<g '+(transform?'transform="'+transform+'" ':'')+attr+'>'+body+'</g>';
const at=(x,y,s=1,r=0)=>'translate('+x+' '+y+') rotate('+r+') scale('+s+')';
const ref=(id,x=0,y=0,s=1,r=0,attr='')=>'<use href="#'+id+'" transform="'+at(x,y,s,r)+'" '+attr+'/>';
const paint=c=>c.startsWith('$')?'url(#'+c.slice(1)+')':c;
const shape=(type,props,fill,stroke='none',sw=3,extra='')=>'<'+type+' '+props+' fill="'+paint(fill)+'" stroke="'+paint(stroke)+'" stroke-width="'+sw+'" '+extra+'/>';
const rect=(x,y,w,h,r,...a)=>shape('rect',`x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`,...a);
const path=(d,...a)=>shape('path','d="'+d+'"',...a), line=(d,c=ink,w=3,ex='')=>path(d,'none',c,w,ex);
const oval=(x,y,rx,ry,...a)=>shape('ellipse',`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`,...a);
const dot=(x,y,r,...a)=>oval(x,y,r,r,...a);
const txt=(x,y,size,t,col='#5b3e2b',ex='')=>`<text x="${x}" y="${y}" font-size="${size}" style="fill:${col}" ${ex}>${t}</text>`;
const gloss=(d,w=5)=>line(d,'#fffef5',w,'opacity=".8"');
const sh='filter="url(#shadow)"',dash='stroke-dasharray="7 9"',focus='class="focus"';
const btn=(id,label,html,cls='')=>`<g role="button" tabindex="0" id="${id}" class="${cls}" aria-label="${label}">${html}</g>`;
const grad=(id,colors,diag=0)=>`<linearGradient id="${id}" x2="${diag}" y2="1">${colors.split(' ').map((c,i,l)=>'<stop offset="'+i/(l.length-1)+'" stop-color="#'+c+'"/>').join('')}</linearGradient>`;
const palette={
tan:'fff0cc f9dfac ebd3ae',cream:'fffff8 fff6df fce7bc',plate:'fff8e8 fffdf5 fff4dc',gold:'fffad7 ffe59d f9bd4a',green:'e2ee92 a2ca65 78a752',red:'ff9b89 ef6158 c43f38',fruit:'ffd68a f89f39 d36d24',blue:'c7eafb 84bedf 5192c5',violet:'e4c6fd b488db 9167bd',wood:'ffdf9e e8b478 ca8951',darkwood:'edb979 cc8e56 ae683c',deskTop:'f3d1a0 ffebc5 f5d098',tray:'c1834e eab472 ffe3a8',warm:'fff6d1 ffc861 ee9240',fur:'fff2cc ffdfaa efb678',spines:'b57a4b 945a38 633b29',vest:'bcd4a2 88af7c 688d67',stone:'e5d4bb b9a187 87705e',petal:'fff5da fffdf6 d2d9db',grey:'dbe1eb a0b1c8 7a8ca5',biscuitFill:'ffe2a1 edaf61 ca7537',m0:'cfeea9 9ad18b',m1:'caebf9 8cc4e3',m2:'ffeb9a f5d376',m3:'ffc8b9 f29a9a',m4:'e4ccf8 bfa2e3'};
let art=Object.entries(palette).map(([k,v])=>grad(k,v)).join('');
function asset(id,body){art+='<g id="'+id+'">'+body+'</g>'}
const count=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const cheery=(x,y,s=1)=>g(at(x,y,s),oval(-20,0,4.3,6,ink)+oval(20,0,4.3,6,ink)+oval(-30,12,8,4.5,'#ec9370')+oval(30,12,8,4.5,'#ec9370')+line('M-10 11Q0 24 10 11',ink,4));
function apple(fill,stroke){return path('M0-56C38-83 85-59 83-7C81 37 55 85 22 82Q0 76-21 82C-55 88-85 30-83-11C-81-59-39-82 0-56Z',fill,stroke,5)+path('M-71 25Q-26 100 61 32Q41 87 12 74Q0 72-22 76Q-50 79-71 25','#9a4e32','none',1,'opacity=".16"')+line('M-16-53Q0-43 16-54M0-49Q1-77-16-89',ink,7)+path('M1-67Q9-102 51-91Q42-59 1-67Z','$green','#638343',4)+gloss('M-57-13Q-55-36-34-41',10)+dot(-55,5,5,hi)}
asset('apple',apple('$red','#99432d'));asset('greenApple',apple('$green','#5f823d'));
asset('berry',path('M-69-3C-76-61-37-65 0-57C62-68 85-32 57 23C41 57 17 86 0 86C-26 86-62 32-69-3Z','$red','#a44233',5)+
[[-42,-19],[-12,-15],[21,-19],[45,-6],[-35,11],[0,11],[29,18],[-15,36],[10,50]].map(([x,y])=>oval(x,y,4.5,7,'#ffe49b','#c85c34',1.6)).join('')+
line('M1-55Q-4-72 10-86','#617732',9)+path('M-2-64Q-34-88-52-74L-33-55Q-53-54-63-34Q-30-30-17-42Q-16-30 1-20Q15-29 17-43Q34-31 58-39Q50-56 34-58L46-76Q26-83-2-64Z','$green','#608043',4)+gloss('M-55-18l-2 10',6));
asset('star',ref('starPath',0,0,1.85,0,'fill="url(#gold)" stroke="#b77a32" stroke-width="2.6"')+gloss('M-59-15L-33-20L-14-51',7));
asset('egg',path('M0-87C65-87 107 83 0 83S-65-87 0-87Z','$cream',edge,5)+gloss('M-37-5Q-34-30-19-46',10));
asset('cookie',dot(0,3,80,'$biscuitFill','#995831',5)+dot(0,-3,75,'$biscuitFill','#cc8544',3)+
[[-31,-45],[-48,7],[33,-34],[5,-10],[10,49],[50,13],[-25,27]].map(([x,y],i)=>g(at(x,y,.8+i%3*.14,i*37),rect(-10,-10,20,19,6,'#895033','#663e29',2.7)+line('M-6-3L-5-6H1','#c38852',3))).join('')+count(16,i=>dot(Math.sin(i*1.7)*(32+2*i),Math.cos(i*1.7)*(32+2*i),2.8,'#c68944')));
asset('ball',dot(0,0,82,'$cream',ink,5)+path('M-79 11Q-46-6-14-22Q20-67 42-67Q64-54 73-32Q26-36-8-14Q-38 32-42 69Q-75 49-79 11Z','$red')+path('M-7-17Q53-7 77 20Q70 45 46 63Q30 12-7-17M-10-17Q-39-52-63-48Q-48-72-22-77Q-11-51-10-17','$blue')+dot(-11,-17,20,'$gold',ink,3.5)+gloss('M-61-23Q-57-40-34-54',9));
asset('bear',[-1,1].map(i=>dot(i*58,-52,30,'$wood',ink,5)+dot(i*58,-51,17,'#df9377',ink,3)).join('')+path('M0-68C-96-70-115 82 0 82S96-70 0-68Z','$wood',ink,5)+oval(0,37,40,29,'#ffe9bc')+[-1,1].map(i=>oval(i*33,4,6,9,ink)+oval(i*50,27,12,6,'#eb9074')).join('')+oval(0,25,13,9,'#60402c')+line('M0 32V42Q-11 54-19 42M0 42Q11 54 19 42',ink,4));
asset('flower',count(7,i=>g(at(0,0,1,i*360/7),oval(0,-54,29,37,'$red','#ab5241',4)))+dot(0,0,43,'$gold','#b17037',4)+cheery(0,-6,.86));
asset('chick',path('M-5-52Q-29-94-2-75Q12-94 15-57','$gold',ink,5)+oval(-24,75,20,9,'$fruit',ink,4)+oval(25,75,20,9,'$fruit',ink,4)+path('M-3-63C-92-63-95 72 0 72S87-63-3-63Z','$gold',ink,5)+oval(0,45,39,23,'#ffefb5')+cheery(0,-11,1.25)+path('M-15 4Q0-12 15 4Q0 21-15 4','$fruit','#a1582a',3)+path('M49 12Q85-2 68 31Q59 50 40 39','$gold',ink,4));
asset('feather',path('M-106 29Q-80 20-77 2L-68 16Q-70-7-36-21L-43-6Q-24-26 13-33L1-19Q48-49 57-45L48-30Q89-69 105-52C124-26 97 3 79 10L97 8Q79 27 47 29L64 36Q25 54-1 39L13 50Q-22 54-49 41L-39 50Q-76 49-87 33Z','$petal','#a49179',3.3)+path('M-86 30Q42 20 104-45Q69 19-3 27L22 34Q-28 41-86 30','#bccbd0','none',1,'opacity=".45"')+line('M-118 29Q36 35 95-38','#a49884',6)+line('M-118 29Q35 34 95-38',hi,3)+line('M-58 26l16-20M-22 21L1-6M19 10L49-20M42 1L77-28M-61 33l13 6M-37 30l21 9M-5 25l29 8M24 17l33 3','#d1c8bb',1.7));
asset('rock',path('M-88 29L-76-18Q-73-28-59-35L-17-60Q-6-66 4-62L44-45Q58-39 63-29L86 17Q90 27 84 42L67 65Q60 73 38 75L-46 73Q-65 71-74 59Z','$stone','#72583e',4)+
path('M-72-19L-12-60L2-59L28-18L7 18L-36 30Z','#ddcbb2')+path('M29-18L47-40L59-30L83 19L54 40L45 62L24 41Z','#9e866e')+path('M-84 30L-36 31L-21 54L23 42L46 62L68 59L57 69L-45 70L-70 57Z','#88715d')+path('M-11-59L-43-22L-69-19Z','#efe3cc')+path('M-36 30L8 19L26-12L21 39L-21 53Z','#c5af96')+line('M-73-14L-36 31L-20 52M6 21L26-13L41-25M56 37L80 19M26-20L6-57','#af987f',2.3)+line('M-64-26L-17-54M-43 17L-58-2M-32 29L-3 20','#f3e3c8',4)+count(22,i=>oval(60*Math.cos(i*2.7),32*Math.sin(i*4)+7,i%4+1,1.8,i%2?'#806952':'#fff3db','none',0,'opacity=".35"')));
asset('melon',oval(0,5,89,77,'$green','#52703c',5)+[-2,-1,0,1,2].map(i=>g('scale('+(i<0?-1:1)+' 1)',path(i===0?'M-3-68Q-20 10-3 78Q11 20 4-69Z':Math.abs(i)===1?'M11-68C59-37 56 52 13 78C41 40 32-40 11-68Z':'M28-64Q119 8 29 75C85 53 100-34 28-64Z','#4e8b4e'))).join('')+line('M0-71q-4-28 20-19q8 7-2 9','#52703c',5)+gloss('M-66-22Q-57-40-37-48',9));
asset('balloon',line('M0 49C18 80-24 69 4 92',ink,2.8)+path('M0 41L-11 60Q3 66 12 59Z','$red',ink,4)+path('M0 50C-32 49-87-33-43-71C-8-102 54-83 55-32C55 3 20 50 0 50Z','$red',ink,4.5)+gloss('M-35-28Q-33-51-12-61',10)+dot(-34,-11,5,hi));
asset('brick',path('M-88-31L49-57L89-30V38L-46 65L-88 35Z','#c26142',ink,5)+path('M-86-30L49-54L86-30L-47-5Z','#f5a879')+path('M-44-3L87-28V36L-44 61Z','#e9875d')+line('M-86-31L-46-4L87-30M-46-4V62',ink,4)+line('M-40 4L79-20','#ffbf8d',4)+count(3,i=>oval(i*35-34,-24-i*6,13,6,'#a85234',ink,2))+count(12,i=>dot(Math.sin(i*3.8)*45+20,Math.cos(i*2.4)*17+19,i%3+1,'#bf6146')));
asset('elephant',line('M-56-10Q-84 13-87 51M-82 48L-93 60',ink,5)+rect(-63,-24,124,88,39,'$grey',ink,4)+[-38,31].map(x=>path('M'+(x-17)+' 42v34q17 6 34 0V40','$grey',ink,4)+oval(x,75,11,3,'#ffecd7')).join('')+
path('M-13 16C-35-10-25-65 13-68Q71-72 69-5Q69 24 83 6Q101-7 92 22Q72 59 42 20Q12 34-13 16','$grey',ink,4)+
path('M11-46C-3-94-74-86-67-30Q-60 33-15 21Q1 15 4-2','$grey',ink,4)+path('M-5-42C-25-77-68-62-48-18Q-31 11-14-8','#e9ac9e')+oval(43,-23,5,7,ink)+oval(29,-6,10,6,'#efaa91')+line('M52 4l12-4M56 12l8-4M13 7Q21 16 28 7',ink,3.5));
asset('pencil',g('rotate(-45)',path('M-91 0L-45-24H68Q89-24 89-4V5Q89 24 68 24H-45Z','$gold',ink,5)+path('M-90 0L-45-24V24Z','#ffeac1',ink,4)+path('M-90 0L-71-10V10Z',ink)+path('M55-23H70Q88-22 88-6V7Q88 23 70 23H55Z','$red',ink,4)+rect(36,-24,19,48,3,'$grey',ink,4)+gloss('M-36-12H27',6)));
asset('balanceIcon',line('M0-59V61M-66-40H66','#97602f',10)+dot(0,-40,11,'$cream',ink,5)+path('M-38 71Q0 40 38 71V79H-38Z','$wood',ink,5)+[-48,48].map(x=>g(at(x,0),line('M-33 21L0-40L33 21',ink,5)+path('M-35 19H35C32 60-32 60-35 19Z','$gold',ink,5))).join(''));
asset('daisy',count(6,i=>g(at(0,0,1,i*60),oval(0,-15,8,13,'#fffdf0','#d6b17c',1.7)))+dot(0,0,10,'$gold','#d99f45',1.8));
asset('sprig',line('M0 0Q6-57 49-95M9-32L-18-60M23-60L60-72','#90a36b',4)+ref('leaf',-14,-57,.79,-87)+ref('leaf',21,-57,.85,-65)+ref('leaf',10,-27,.85,26)+ref('leaf',48,-94,.74,-20)+ref('leaf',44,-67,.67,40));
$('defs').insertAdjacentHTML('beforeend',art);
function header(){
let out=g('',rect(-34,51,426,108,26,'#c99a68',edge,3)+rect(-34,46,426,108,26,'$tan',edge,3.6)+rect(-26,56,408,88,18,'none','#c49967',3,dash)+txt(188,118,50,'比一比小劇場','#4e3422'),sh);
const borders=['#779855','#6896b1','#c58a39','#bd6860','#9270ab'], inks=['#405b32','#2c536e','#784b1d','#813d33','#5c3d74'];
modes.forEach((key,i)=>{
const c=borders[i];
out+=g(at(500+i*170,98),btn(key,labels[i],'<g class="press">'+
rect(-80,-38,160,79,39,hi,hi,4,'class="selected" filter="url(#sun)"')+
g('',rect(-74,-30,148,68,34,c,c,3)+rect(-74,-34,148,67,34,'$m'+i,c,3.5,focus)+gloss('M-63-6Q-58-23-42-24M-32-24h5',4),sh)+
txt(-21,12,33,labels[i],inks[i])+ref(['greenApple','pencil','balanceIcon','berry','star'][i],39,0,.266)+
'<g class="selected">'+dot(61,-30,15,'#ffdc72',hi,3)+ref('tick',61,-30,.73)+'</g></g>','tab'));
});
const circle=(id,x,t,inside,r=32)=>g(at(x,98),btn(id,t,'<g class="press">'+g('',dot(0,4,r,'#e1b883',edge,3)+dot(0,0,r,'$cream',edge,3,focus)+gloss('M-22-12q5-10 16-12',3),sh)+inside+'</g>'));
out+=circle('sound',1351,'音效',path('M-18-6H-10L1-16Q4-18 4-13V14Q4 18 1 16L-10 6H-18Z',ink)+line('M10-8Q17 0 10 8M16-14Q29 0 16 14',ink,3.5,'id="waves"')+line('M10-6l12 12M22-6L10 6',ink,4,'id="off"'));
out+=circle('hint',1431,'提示',txt(0,15,41,'？',ink));
out+=circle('reset',1525,'按住 0.8 秒重置',txt(0,9,24,'重置'),39)+
'<circle id="arc" cx="0" cy="0" r="47" stroke="#efa438" stroke-width="8" fill="none" pathLength="100" style="transform:translate(1525px,98px) rotate(-90deg)"/>'+txt(1525,170,20,'按住 0.8s','#927054');
$('header').innerHTML=out;
$('promptBar').innerHTML=g(at(800,246),
[-1,1].map(i=>g('scale('+i+' 1)',path('M260-14H346L325 23L345 60H262Z','$tan','#b58c64',3)+path('M262 60L294 42L262 21Z','#d3a477','#b58c64',3))).join('')+
path('M-295-31Q-295-44-280-44Q0-49 280-44Q295-44 295-31V31Q295 44 280 44Q0 39-280 44Q-295 44-295 31Z','$plate','#b58c64',3.2)+txt(0,16,45,'', '#583820','id="question"')+ref('spark',-362,-28,.78)+ref('spark',-385,-3,.42)+ref('spark',366,-27,.8)+ref('spark',388,-4,.42),sh);
}
function difficulty(){
let out=g('',rect(-104,-175,208,350,35,'$plate','#c59868',3)+rect(-94,-165,188,330,27,'none','#e2c297',2.6,dash),sh)+
txt(0,-119,29,'難度',ink)+line('M-65-130h18M47-130h18','#dab483',3);
levels.forEach((v,i)=>{
out+=g(at(0,-62+i*84),btn('level'+i,v,
'<g class="press">'+rect(-78,-34,156,68,22,'#faecd3','#dec39e',2.4,focus)+
rect(-78,-34,156,68,22,'$m0','#84a15b',3,'class="selected"')+
count(3,j=>rect(-57+j*12,14-(j+1)*10,8,(j+1)*10,4,j<=i?'#76904c':'#fffaf0',j<=i?'#5e7636':'#c6b494',1.6))+
txt(21,10,28,v)+
'<g class="selected">'+dot(66,-26,14,'#729d51',hi,3)+line('M60-26l4 4 8-9',hi,3.8)+'</g></g>','level'));
});
$('difficulty').innerHTML=g(at(164,525),out);
}
function decorate(){
$('scenery').innerHTML=g('',g(at(55,942,1.87,-17),ref('sprig')+ref('sprig',18,-4,.86,30)+ref('daisy',39,-75,.83)+ref('daisy',83,-39,.52))+g('translate(1550 950) scale(-1.7 1.7)',ref('sprig',0,0,1,-6)+ref('daisy',11,-75,.6))+
ref('sprig',-25,318,.84,27)+ref('sprig',1608,300,.7,-74)+
ref('leaf',258,782,.65,28)+ref('leaf',271,778,.63,-43)+ref('spark',291,322,.54)+ref('spark',1304,276,.53)+ref('spark',124,268,.68)+ref('spark',100,284,.38),'opacity=".52"');
const top='M314 787L401 699Q408 691 423 691H1177Q1192 691 1199 699L1286 787Q1306 811 1274 811H326Q294 811 314 787Z';
$('desk').innerHTML=g('',[382,1218].map(x=>g(at(x,0),rect(-36,818,72,110,6,'$darkwood',ink,4)+line('M-16 845v61M23 850l-3 55','#ad7245',3))).join('')+rect(421,814,758,57,5,'$darkwood',ink,4)+rect(421,814,758,57,5,'$woodgrain')+
rect(307,780,986,64,18,'$wood','#996039',4)+rect(307,780,986,64,18,'$woodgrain')+path(top,'$deskTop','#9d6944',4)+path(top,'$woodgrain')+line('M324 803H1276','#ffefc3',3)+line('M388 741Q581 722 782 744T1219 741M590 785q174-8 358 1','#c88e53',2,'opacity=".44"'),sh);
}
function hedgehog(){
const outline='#71452e', belly='$fur', spike='$spines';
const foot=path('M-54 75L-52 112Q-78 124-61 130Q-50 134-25 128L-15 91',belly,outline,3.3)+line('M-54 130l3-6M-46 130l2-5',outline,2);
const side=path('M-18 22L-49 9Q-71 40-66 87Q-49 99-21 91L-14 38Z','$vest',outline,3.2)+
path('M-44 13L-58 29L-32 43L-17 27Z','#c2d29e',outline,2.6)+
path('M-57 56H-30V78Q-44 85-57 77Z','#acc18a',outline,2.4)+path('M-57 56V62L-45 68L-30 62V56Z','#dce3ae',outline,2.2)+dot(-44,63,2.2,outline);
let body=oval(0,131,105,13,'#9a653e','none',0,'opacity=".16"')+
path('M53-70Q119-50 106 4L123-5L113 29L123 22Q124 42 105 64L114 59Q104 84 70 93L78 99L49 104Z',spike,outline,3.4)+foot+g('scale(-1 1)',foot)+oval(0,50,70,61,belly,outline,3.7)+oval(-5,61,48,41,'#ffedca')+
path('M-55 27Q-70 29-94 10Q-96-8-102-6Q-107-3-103 6Q-122-8-125-2Q-127 3-115 10Q-132 4-132 11Q-132 16-118 20Q-133 20-124 27Q-113 31-102 30Q-84 54-54 55Z',belly,outline,3.3)+path('M-53 18Q-62 28-81 16L-92 40Q-81 52-63 56Z','#fff0c7',outline,3.1)+line('M-84 43l10-20','#cba274',2)+
path('M51 17Q86 25 89 66Q88 84 82 79L78 75Q66 85 68 68L51 53Z',belly,outline,3.4)+path('M54 18Q80 20 85 45L62 58L48 42Z','#fff1cd',outline,3)+line('M60 51l21-11','#cba274',2)+
side+g('scale(-1 1)',side)+dot(0,54,4,'$gold',ink,1.8)+dot(0,77,4,'$gold',ink,1.8);
let head=path('M-77-38L-92-79L-77-74L-78-100L-67-95Q-70-112-57-131L-50-115Q-40-139-22-146L-22-128Q-9-145 12-148L7-135Q28-147 49-145L39-134Q62-138 77-126L66-122Q91-118 99-104L85-104Q106-95 115-76L101-79Q123-54 122-44L111-48Q129-27 121-11L110-20Q120-3 112 14L102 5L101 29L77 12L46 20L-71 2Z',spike,outline,3.6)+
line('M-61-108l1-8M-40-111l7-15M-18-115l13-13M6-120l17-10M31-120l16-6M59-109l16 2M80-91l14 8M90-60l13 14M96-31l11 14M90-4l9 14','#d6a06a',4)+
line('M-33-104l4-9M-9-104l14-11M23-108l15-6M51-100l12 1M91-69l9 7M91-46l9 9M88-20l9 12',outline,3.3)+
[-70,61].map(x=>dot(x,-90,23,belly,outline,3.5)+dot(x,-90,14,'#e39b7e',outline,2)).join('')+
path('M-81-38Q-86-102-52-103Q-28-103-12-87Q10-107 36-100Q66-94 68-68L77-62L72-59L83-50L77-47L86-37L79-34L83-28L75-26Q60 22-5 23Q-67 23-87-17L-95-23L-88-27L-96-32L-87-36L-94-43Z',belly,outline,3.4)+
path('M-74-45Q-71-103-24-83L-13-75Q44-114 61-53Q76 10-7 15Q-82 13-74-45','#ffeac5')+
oval(-67,-24,15,8,'#f7a884')+oval(40,-21,17,9,'#f7a884')+
line('M-66-79Q-59-87-50-83M6-82Q16-86 21-78',ink,3.3)+
'<g class="eyes">'+[-53,13].map(x=>oval(x,-49,6.7,10,'#53321f')+dot(x+2,-53,2.7,hi)).join('')+'</g>'+
'<g class="smile">'+line('M-63-46q10-18 20 0M3-46q10-18 20 0',ink,4.5)+'</g>'+
path('M-37-16Q-18-4 2-18Q-3 9-22 4Q-33 0-37-16Z','#8a4331',outline,3)+path('M-29-3Q-23-12-8-6Q-16 8-29-3','#fb9482')+
line('M-84-57l-6-7M-34-52Q-22-62-12-52M39-55l27-9','#64412b',4)+
[-59,14].map(x=>dot(x,-49,25,'none','#633e29',4.1)+g(at(x,0),gloss('M-19-55q2-8 10-11',3))).join('')+
oval(-28,-32,12,8.5,'#603923','#482c1e',2.5)+oval(-31,-35,5,2.3,'#c28866');
$('guide').innerHTML=g(at(1418,692,1.11),'<g class="hedge">'+body+'<g class="face">'+head+'</g></g>')+
g(at(1418,423),path('M-124-23Q-124-79-79-79H75Q124-79 124-31V26Q124 69 78 69H-33Q-45 80-32 101Q-61 94-70 69H-83Q-124 69-124 25Z','$plate','#ba9268',3.2,'class="bubble"')+'<g id="talk"></g>',sh);
}
header();difficulty();decorate();hedgehog();
const woodInk='#895332';
function board(x,y,w,h,option){
const l=-w/2,t=-h/2;
const outline=rect(l,t,w,h,46,'$plate','#ba9675',4,'class="card focus" '+sh);
const flash='<g class="flash">'+rect(l-4,t-4,w+8,h+8,49,'#ffedac','#ffcb54',8,'filter="url(#sun)"')+rect(l+12,t+12,w-24,h-24,36,'none','#db9338',4,'stroke-dasharray="13 13"')+ref('spark',w/2-18,t+15,1.15)+ref('spark',w/2+7,t-7,.55)+'</g>';
const shine=gloss(`M${l+17} ${t+57}q0 -41 42 -41h17m15 0h9M${-l-16} ${-t-60}q0 43 -45 43h-18m-16 0h-9`,6);
return g(at(x,y),outline+flash+shine+'<g class="target">'+option+'</g>'+g(at(-l-30,t+29),dot(0,0,19,'#ffedc2','#df9658',3)+line('M-7-7L7 7M7-7L-7 7','#c97448',5),'class="mark"'));
}
function pan(){
return path('M-22 16L-18 71C-16 98 16 98 18 71L22 16Z','$darkwood',woodInk,3.6)+dot(0,70,9,'$gold',woodInk,3)+
path('M-125 0Q-121 52 0 51Q121 52 125 0Z','$wood',woodInk,4)+
path('M-119 9Q-105 44 0 47Q101 45 119 9Q92 34-1 33Q-103 28-119 9','#bf8350')+
line('M-89 23Q-70 35-32 36M31 38Q67 34 79 28','#945933',2.4)+
oval(0,0,125,24,'$wood',woodInk,3.4)+oval(0,0,112,16,'$tray','#9b6036',2.6)+gloss('M-111 8Q-72 22-11 20',3);
}
const pairs=[
[['feather',1.01,49],['rock',1.02,75]],
[['berry',.62,86],['melon',.88,81]],
[['balloon',.83,92],['brick',1.02,65]],
[['chick',.68,83],['elephant',.93,80]],
[['flower',.69,88],['rock',.99,75]],
[['feather',.92,49],['brick',1.02,65]]
];
function weightArt(t){
const beam=path('M-287-12Q0-23 287-12V12Q0 23-287 12Z','$wood',woodInk,4)+line('M-256-5Q-22-14 261-5','#ffe1a8',3)+line('M-219 4L-89 2M80 6L237 6M56-2L145-1','#bd804a',2.1);
const base=oval(0,140,180,15,'#a36333','none',0,'opacity=".24"')+
rect(-130,115,260,32,7,'$darkwood',woodInk,3.7)+path('M-130 123L-107 89Q-102 84-92 84H92Q102 84 107 89L130 123Z','$wood',woodInk,3.6)+
line('M-112 116H110','#ffe3a1',3)+oval(0,104,83,8,'#995b37','none',0,'opacity=".4"')+
path('M-55 103L-35-2C-27-45 27-45 35-2L55 103Q56 110 49 110H-49Q-56 110-55 103Z','$wood',woodInk,4)+
line('M-35 101Q-38 86-26 56M-24 104Q-26 92-21 82M-10 102l4-42M9 101L7 78M25 99L18 56M38 99L31 66','#bc804a',2.4)+
line('M-43 96L-26-2Q-21-23-5-23','#ffe5ae',4.4)+cheery(0,8,.86);
const pans=sides.map((k,i)=>{
const heavy=i===t.high, [id,s,b]=pairs[t.index][+heavy];
const wind=id==='feather'?line('M-127-66q19-10 40 1t39 4q22-9 7-20q-12-5-12 5q1 7 8 4M-110-57q9 1 14 5t21 4','#b3c9ca',3):'';
return '<g id="pan'+i+'">'+pan()+'<g id="load'+i+'" class="target">'+oval(0,0,heavy?83:56,9,'#8c522b','none',0,'opacity=".26"')+wind+ref(id,0,3-s*b,s)+'</g></g>';
}).join('');
return g(at(800,624),oval(0,2,36,36,'$darkwood',woodInk,4)+'<g id="beam">'+beam+'</g>'+pans+base)+
g(at(726,550),'<g class="float">'+ref('leaf',0,0,.77,-84)+ref('leaf',-9,11,.6,-124)+'</g>')+
g(at(890,546),'<g class="float">'+ref('leaf',0,0,.8,2)+'</g>');
}
function tilt(t){
let start=performance.now(),angle=(t.high?1:-1)*t.angle;
function draw(now){
if(t!==state.current)return;
const v=Math.min(1,(now-start)/700);
const a=angle*(1-Math.pow(1-v,3)*Math.cos(6.15*v)),rad=a*Math.PI/180;
$('beam').setAttribute('transform','rotate('+a+')');
for(let i=0;i<2;i++){
const d=i?283:-283;
$('pan'+i).setAttribute('transform',at(d*Math.cos(rad),d*Math.sin(rad)-70));
}
if(v<1)requestAnimationFrame(draw);
}
draw(start+(reduced?700:0));
}
function sizes(t,high){
const scales={apple:1.49,greenApple:1.48,ball:1.52,bear:1.43,flower:1.4,star:1.53,chick:1.56,cookie:1.52,berry:1.53};
const s=scales[t.item]*(high?1:1/t.ratio),bottom={flower:85,star:83,chick:84,berry:86,bear:82,ball:82,cookie:83}[t.item]||82;
return line('M-151 118H151','#d1ac75',3,dash)+oval(0,119,76*s,9*s,'#cda56d','none',0,'opacity=".25"')+ref(t.item,0,118-s*bottom,s);
}
function quantity(t,high){
const n=high?t.big:t.small,rows=Math.ceil(n/3);
const tray=rect(-163,-146,326,298,43,'$darkwood',woodInk,3.4)+rect(-163,-152,326,297,43,'$wood',woodInk,3.4)+rect(-149,-138,298,269,33,'$tray','#b27744',3)+rect(-148,-137,296,267,33,'$woodgrain','none',0,'opacity=".5"')+gloss('M-156-108q0-37 40-37h51',4);
return tray+count(n,i=>{
let row=Math.floor(i/3),k=i%3,items=Math.min(3,n-row*3);
let x=(k-(items-1)*.5)*93,y=(row-(rows-1)*.5)*85-4;
if(n===4){x=i%2?47:-47;y=i<2?-47:39}
return oval(x,y+32,34,6,'#935229','none',0,'opacity=".19"')+ref(t.item,x,y,.45);
});
}
function lengths(t,high){
const w=high?744:744/t.ratio;
let craft='';
if(t.item==='pencil'||t.item==='crayon'){
const pencil=t.item==='pencil',color=pencil?'$gold':'$blue';
craft=rect(0,-33,w-53,66,16,pencil?'$red':color,ink,4)+rect(41,-33,w-103,66,1,color,ink,4)+
path(`M${w-62} -33L${w} 0L${w-62} 33Z`,pencil?'#f9dfad':color,ink,4)+path(`M${w} 0l-20-11v22Z`,pencil?ink:'#3981ab',ink,2.8)+
rect(34,-34,25,68,4,pencil?'$grey':'#5c97c7',ink,3.4)+gloss('M71-19H'+(w-76),6)+line('M69 17H'+(w-75),pencil?'#d99637':'#508bb5',4)+
(pencil?'':rect(w-104,-32,22,64,1,'#5c97c7',ink,3.4)+g(at(w/2,0,.65),cheery(0,-5)));
}else if(t.item==='ruler'){
craft=rect(0,-39,w,78,10,'$wood',ink,4)+rect(1,-38,w-2,76,9,'$woodgrain')+count(Math.floor((w-8)/15),i=>line(`M${15+i*15}-38v${i%5===0?32:17}`,ink,3.5))+dot(22,15,10,'#fff5dc',ink,3)+gloss('M48 30H'+(w-16),3);
}else if(t.item==='train'){
const n=high?[8,6,7][t.level]:[3,3,4][t.level],step=w/n;
craft=line('M8 17H'+(w-8),ink,10)+count(n,i=>g(at(i*step,0),rect(0,-28,step-(i===n-1?0:7),60,11,i===0?'$red':'$blue',ink,4)+rect(12,-18,step-32,26,6,'$cream',ink,3)+[19,step-28].map(x=>dot(x,32,13,'#9a6349',ink,3)+dot(x,32,6,'$gold')).join('')+(i===0?rect(15,-48,24,20,4,'$darkwood',ink,3)+rect(9,-53,36,9,3,'$wood',ink,3):'')));
}else{
const n=Math.round((w-80)/59)+1,step=(w-80)/(n-1);
craft=count(n,i=>g(at(w-40-i*step,0),dot(0,0,40,i===n-1?'$gold':i%2?'$green':'$m0',ink,3.5)+gloss('M-26-14q4-10 17-13',5)+(i===n-1?cheery(0,-4,.87)+line('M-14-39l-8-14M14-39l8-14',ink,3)+dot(-22,-53,5,'#f19c64',ink,2)+dot(22,-53,5,'#f19c64',ink,2):'')));
}
return g(at(-375,0),craft,sh);
}
const pos=(t,i)=>t.mode==='length'?[800,438+i*204]:[800+(i?1:-1)*(t.mode==='weight'?282:223),536];
function render(t){
const weight=t.mode==='weight',length=t.mode==='length';
$('cards').innerHTML=sides.map((k,i)=>{
const high=i===t.high,[x,y]=pos(t,i);
const item=weight?'':length?lengths(t,high):t.mode==='size'?sizes(t,high):quantity(t,high);
return btn(k,(length?['上','下']:['左','右'])[i]+'邊',board(x,y,length?896:weight?344:404,length?174:376,item),'choice');
}).join('');
$('apparatus').innerHTML=weight?weightArt(t):length?line('M425 332V746','#b27447',4,'stroke-dasharray="9 10"')+dot(425,330,6,'#b27447')+dot(425,748,6,'#b27447'):'';
if(weight){tilt(t);tone('wood')}
sides.forEach((k,i)=>$(k).addEventListener('click',()=>submitChoice(i)));
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pool={size:['apple','ball','bear','flower','star','chick','cookie','berry','greenApple'],length:['pencil','crayon','train','ruler','caterpillar'],quantity:['berry','star','egg','apple','cookie','ball']};
// 由簡單到困難，依序設定大小與長短比例、天平角度、托盤數量組合。
const config=[
{size:[2.35,2.5,2.65],length:[2.5,2.7,2.9],angle:14,amount:[[1,4],[1,5],[2,5],[1,3]]},
{size:[1.9,2.05,2.18],length:[1.97,2.12,2.22],angle:12,amount:[[2,5],[3,6],[4,7],[2,6],[3,7]]},
{size:[1.66,1.7,1.79],length:[1.71,1.76,1.82],angle:10,amount:[[4,6],[5,7],[6,8],[7,9],[5,8]]}
];
function fresh(){return {last:-1,run:0,current:null,isAnimating:false}}
const state=fresh();
let active='weight',level=0,muted=false,ctx,delay,hintTime,tall=false,spoken=[];
function nextTrial(mode,lv,s,opening=false){
const spec=config[lv];
if(mode==='mixed')mode=rnd(modes.slice(0,4).filter(x=>x!==s.current?.mode));
const more=opening||Math.random()<.5;
const correct=opening?1:s.run>=2?1-s.last:rnd([0,1]);
const high=more?correct:1-correct;
const options=mode==='weight'?pairs.map((_,i)=>'pair'+i):pool[mode];
const item=opening?'pair0':rnd(options.filter(x=>x!==s.current?.item));
const t={mode,level:lv,more,high,correct,item};
if(mode==='weight'){t.index=+item.slice(4);t.angle=spec.angle}
else if(mode==='quantity'){[t.small,t.big]=rnd(spec.amount)}
else t.ratio=item==='train'?[8/3,2,7/4][lv]:rnd(spec[mode]);
s.run=correct===s.last?s.run+1:1;s.last=correct;
s.current=t;s.isAnimating=false;
return t;
}
function talk(lines){
spoken=lines;
if(tall) $('talk').innerHTML=txt(0,13,Math.min(39,568/lines.join('').length),lines.join(''));
else 
$('talk').innerHTML=lines.map((w,i)=>txt(0,4+(i-(lines.length-1)*.5)*36,Math.min(28,218/w.length),w)).join('');
$('say').textContent=$('question').textContent+' '+lines.join('');
}
function show(opening=false){
clearTimeout(delay);clearTimeout(hintTime);
$('particles').innerHTML='';$('guide').setAttribute('class','');
const t=nextTrial(active,level,state,opening);
const word=['大小','長短','重輕','多少'][modes.indexOf(t.mode)][t.more?0:1];
$('question').textContent='找一找，哪一'+(t.mode==='quantity'?'邊':'個')+'比較'+word+'？';
const tips={
size:['比比看，哪一個','比較'+word+'呢？'],
length:['對齊左邊','看一看喔！'],
quantity:['一個一個','數數看喔！'],
weight:t.more?['看一看天平，','重重的那邊會','沉下去喔！']:['看一看天平，','輕輕的會','浮起來喔！']};
talk(tips[t.mode]);
modes.forEach(x=>$(x).setAttribute('aria-pressed',x===active));
levels.forEach((v,i)=>$('level'+i).setAttribute('aria-pressed',i===level));
render(t);
}
function enable(){
if(muted)return;
try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function tone(kind){
if(!ctx||muted)return;
function note(f,d,vol,offset=0,end=f,type='sine'){
const osc=ctx.createOscillator(),amp=ctx.createGain(),ts=ctx.currentTime+offset;
osc.type=type;osc.frequency.setValueAtTime(f,ts);osc.frequency.exponentialRampToValueAtTime(end,ts+d);
amp.gain.setValueAtTime(.0001,ts);amp.gain.exponentialRampToValueAtTime(vol,ts+.009);amp.gain.exponentialRampToValueAtTime(.0001,ts+d);
osc.connect(amp);amp.connect(ctx.destination);osc.start(ts);osc.stop(ts+d+.02);
}
if(kind==='good')[523.25,659.25,783.99,1046.5].forEach((f,i)=>{note(f,.45,.17,i*.09);note(f*2,.2,.027,i*.09)});
if(kind==='bad'){note(329.63,.25,.115);note(261.63,.25,.095,.14)}
if(kind==='hint'){note(880,.3,.13);note(1760,.2,.024)}
if(kind==='click')note(520,.068,.13,0,680);
if(kind==='wood')note(240,.12,.085,.21,180);
}
function shower(t){
if(reduced)return;
const [x,y]=pos(t,t.correct),long=t.mode==='length';
$('particles').innerHTML=count(13,i=>{
const a=i*2*Math.PI/13,dx=Math.cos(a)*(long?400:175),dy=Math.sin(a)*(long?84:170);
return g(at(x+dx*.71,y+dy*.72),ref(i%3?'spark':'star',0,0,i%3?.7+Math.random()*.5:.22,i*32));
});
[...$('particles').children].forEach((el,i)=>{
const a=i*2*Math.PI/13;
el.firstElementChild.animate([{opacity:0,translate:'0px 0px',scale:'.3'},{opacity:1,offset:.25,scale:'1'},{opacity:0,translate:Math.cos(a)*(long?158:98)+'px '+(Math.sin(a)*(long?60:110)-22)+'px',scale:'.75'}],{duration:650+Math.random()*180,easing:'ease-out',fill:'forwards'});
});
}
function lock(s){if(s.isAnimating)return false;s.isAnimating=true;return true}
function submitChoice(i){
if(hold||!lock(state))return;
clearTimeout(hintTime);
const t=state.current,good=i===t.correct;
sides.forEach(k=>$(k).classList.remove('glow'));
const mark=good?'good':'bad';
$(sides[i]).classList.add(mark);
if(t.mode==='weight')$('load'+i).parentElement.classList.add(mark);
$('guide').setAttribute('class',good?'happy':'puzzled');
tone(mark);
delay=setTimeout(()=>show(),good?900:1050);
if(good){talk(['答對了！','好厲害！']);shower(t)}
else{talk(['再看一次喔，','換下一題！']);$(sides[t.correct]).classList.add('glow')}
}
function hint(){
if(state.isAnimating)return;
clearTimeout(hintTime);
const el=$(sides[state.current.correct]);
el.classList.remove('glow');el.getBoundingClientRect();el.classList.add('glow');
tone('hint');hintTime=setTimeout(()=>el.classList.remove('glow'),1200);
}
function select(mode,lv){if(hold)cancelHold(hold.key,true);active=mode;level=lv;tone('click');show()}
modes.forEach(key=>$(key).addEventListener('click',()=>select(key,level)));
levels.forEach((v,i)=>$('level'+i).addEventListener('click',()=>select(active,i)));
$('hint').addEventListener('click',hint);
$('sound').setAttribute('aria-pressed','true');
$('sound').addEventListener('click',()=>{
muted=!muted;$('sound').classList.toggle('muted',muted);
$('sound').setAttribute('aria-pressed',!muted);
if(!muted){enable();tone('click')}else if(ctx)ctx.suspend().catch(()=>{});
});
let hold=null,frame,fade;
const arc=$('arc'),reset=$('reset');
function clearRing(){
arc.style.strokeDashoffset='100';arc.style.opacity='0';
}
function cancelHold(key,fast=false){
if(!hold||key!==hold.key)return;
hold=null;cancelAnimationFrame(frame);
if(!fast&&arc.animate)fade=arc.animate([{strokeDashoffset:arc.style.strokeDashoffset,opacity:1},{strokeDashoffset:100,opacity:0}],{duration:130});
clearRing();
}
function startHold(key){
if(hold)return;
fade?.cancel();hold={key,time:performance.now()};arc.style.opacity='1';
function progress(now){
if(!hold)return;
const p=Math.max(0,Math.min(1,(now-hold.time)/800));arc.style.strokeDashoffset=100*(1-p);
if(p>=1){cancelHold(key,true);select('weight',0)}
else frame=requestAnimationFrame(progress);
}
frame=requestAnimationFrame(progress);
}
clearRing();
reset.addEventListener('pointerdown',e=>{
if(hold||e.button!==0)return;e.preventDefault();reset.setPointerCapture(e.pointerId);startHold(e.pointerId);
});
reset.addEventListener('pointermove',e=>{
if(hold?.key!==e.pointerId)return;
const b=reset.getBoundingClientRect();
if(Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>b.width*.62)cancelHold(e.pointerId);
});
['pointerup','pointercancel','lostpointercapture'].forEach(x=>reset.addEventListener(x,e=>cancelHold(e.pointerId)));
window.addEventListener('blur',()=>cancelHold(hold?.key,true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold(hold?.key,true)});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerdown',enable,{capture:true});
document.addEventListener('touchend',enable,{capture:true,passive:true});
document.addEventListener('keydown',e=>{
if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
enable();
if(e.key==='Enter'||e.key===' '){
e.preventDefault();
const b=document.activeElement.closest('[role=button]');
if(b===reset)startHold('keyboard');
else if(b)b.dispatchEvent(new MouseEvent('click',{bubbles:true}));
}else if(['ArrowUp','ArrowLeft','1'].includes(e.key))submitChoice(0);
else if(['ArrowDown','ArrowRight','2'].includes(e.key))submitChoice(1);
else if(e.key==='?'||e.key==='h')hint();
});
document.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')cancelHold('keyboard')});
reset.addEventListener('blur',()=>cancelHold('keyboard'));
function layout(){
tall=innerWidth/innerHeight<1.09;
$('game').setAttribute('viewBox',tall?'0 0 1080 1440':'0 0 1600 900');
['paper','background'].forEach(k=>$(k).setAttribute('height',tall?1440:900));
$('scenery').style.display=tall?'none':'';
const move=(obj,attr)=>obj.setAttribute('transform',attr||'translate(0 0)');
[...$('header').children].forEach((child,i)=>{
if(i===0)move(child,tall?'translate(0 -28) scale(1.25)':'');
else if(i<6)move(child,tall?at(118+211*(i-1),236,1.24):at(500+170*(i-1),98));
else if(i<=8)move(child,tall?at([704,817,958][i-6],84,1.3):at([1351,1431,1525][i-6],98));
});
arc.style.transform='translate('+(tall?'958px,84px':'1525px,98px')+') rotate(-90deg) scale('+(tall?1.3:1)+')';
move($('header').lastElementChild,tall?'translate(-567 -2)':'');
move($('promptBar'),tall?'translate(-420 71) scale(1.2)':'');
move($('stage'),tall?'translate(-260 136)':'');
const helper=$('guide').firstElementChild, bubble=$('guide').lastElementChild;
move(helper,tall?at(896,1243,1.18):at(1418,692,1.11));
move(bubble,tall?at(378,1153):at(1418,423));
const paper=bubble.firstElementChild;
if(!paper.normalShape)paper.normalShape=paper.getAttribute('d');
paper.setAttribute('d',tall?'M-322-25Q-322-75-272-75H275Q319-75 319-25V-10Q327 8 360 17Q343 33 317 34Q314 74 270 74H-272Q-322 74-322 25Z':paper.normalShape);
if(spoken.length)talk(spoken);
move($('difficulty'),tall?'translate(0 1327) scale(1.44)':'');
if(tall){
const d=$('difficulty').firstElementChild;
move(d,'');d.firstElementChild.style.display='none';
[...d.children].slice(1,3).forEach(n=>n.style.display='none');
for(let i=0;i<3;i++)move($('level'+i).parentNode,at(92+i*170,0));
}else{
const d=$('difficulty').firstElementChild;move(d,at(164,525));
[...d.children].slice(0,3).forEach(n=>n.style.display='');
for(let i=0;i<3;i++)move($('level'+i).parentNode,at(0,-62+i*84));
}
}
addEventListener('resize',layout);
window.SELF_CHECK=function(){
let checks=[],seen=new Set(),streak=true,repeats=true,ratios=true,guards=true,tilts=true;
const check=(name,ok)=>checks.push({name,passed:!!ok});
for(let l=0;l<3;l++){
const s=fresh();let prev=null,run=0,prevItem=null;
for(let i=0;i<200;i++){
const t=nextTrial('mixed',l,s);
seen.add(t.mode);run=prev===t.correct?run+1:1;prev=t.correct;streak&&=run<=2;
repeats&&=prevItem!==t.item;prevItem=t.item;
if(t.mode==='size')ratios&&=t.ratio>=1.65;
if(t.mode==='length')ratios&&=t.ratio>=1.7;
if(t.mode==='quantity')ratios&&=t.big-t.small>=2;
if(t.mode==='weight')tilts&&=t.angle>=10&&t.angle<=14;
guards&&=lock(s)&&!lock(s);
}
}
check('混合涵蓋四類',seen.size===4);check('答案連續至多兩次',streak);check('相鄰題材不同',repeats);check('大小、長短與多寡差距',ratios);check('天平角度',tilts);check('連點保護',guards);check('重置環待機空白',hold!==null||(+arc.style.strokeDashoffset===100&&+arc.style.opacity===0));
const passed=checks.every(c=>c.passed);console.info('比一比小劇場',passed?'PASS':'FAIL',checks.length);return {passed,checks};
};
layout();show(true);window.SELF_CHECK();
