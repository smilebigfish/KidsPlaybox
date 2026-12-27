'use strict';
/* The artwork lives in a 1600 by 900 stage. Each rig has a 200-unit local skeleton. */
const scene=document.getElementById('scene'), $=id=>document.getElementById(id);
const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, abs=Math.abs;
const rand=(lo,hi)=>lo+(hi-lo)*Math.random(), choose=items=>items[Math.floor(rand(0,items.length))];
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(x,max)), mix=(a,b,v)=>a+(b-a)*v;
const ease=p=>p*p*(3-2*p), out=p=>1-(1-p)**3, pop=p=>1+2.4*(p-1)**3+1.4*(p-1)**2;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const shuffle=arr=>{const a=arr.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
const round=n=>Math.round(n*1000)/1000;
const tr=(x,y=0,sx=1,sy=sx,a=0)=>`translate(${round(x)} ${round(y)}) rotate(${round(a)}) scale(${round(sx)} ${round(sy)})`;
const pivot=(x,y,a=0,sx=1,sy=sx,dx=0,dy=0)=>tr(x+dx,y+dy,sx,sy,a)+` translate(${-x} ${-y})`;
const tf=(el,v)=>{if(el.getAttribute('transform')!==v)el.setAttribute('transform',v)};
const attr=(el,key,value)=>{if(el.getAttribute(key)!==String(value))el.setAttribute(key,value)}, vis=(el,show)=>el.classList.toggle('hidden',!show);
const fill=f=>f[0]==='@'?`url(#${f.slice(1)})`:f;
const g=(content='',transform='',attrs='')=>`<g ${transform?`transform="${transform}"`:''} ${attrs}>${content}</g>`;
const group=(id,content='',attrs='')=>g(content,'',`id="${id}" ${attrs}`);
const c=(x,y,r,f,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill(f)}" ${attrs}/>`;
const e=(x,y,rx,ry,f,attrs='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill(f)}" ${attrs}/>`;
const rect=(x,y,w,h,r,f,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill(f)}" ${attrs}/>`;
const path=(d,f,attrs='')=>`<path d="${d}" fill="${fill(f)}" ${attrs}/>`;
const stroke=(f,w=1)=>`stroke="${fill(f)}" stroke-width="${w}"`;
const line=(d,f,w=1,attrs='')=>path(d,'none',stroke(f,w)+' '+attrs);
const opacity=n=>`opacity="${n}"`, rot=(a,x=0,y=0)=>`transform="rotate(${a} ${x} ${y})"`;
const clipped=(id,art)=>g(art,'',`clip-path="url(#${id})"`);
const hit=(x,y,w,h,r=10)=>rect(x,y,w,h,r,'transparent','class="hit"');
const act=(name,index='',tab=0)=>`data-act="${name}" data-index="${index}" role="button" tabindex="${tab}"`;
const add=(par,html)=>{par.insertAdjacentHTML('beforeend',html);return par.lastElementChild};
const PALETTE={
 sky:['#D8EFE8','#F8F5E4'],afternoon:['#ffe2bd','#fff6d7'],cloud:'#fbf9f2',sun:['#fbe494','#f5d675'],
 far:'#b5d3b3',mid:'#94c093',near:'#7bb07e',park:['#d6df94','#abc879'],road:'#8a9aa3',
 walk:'#efe6d2',ink:'#3f626c',ivory:'#faf4e0',bus:['#f2b942','#e3a02b'],red:'#e56a54',
 glass:['#cceaf0','#e3f5f8'],panel:'#2a4d56',plus:'#47a479',minus:'#e8824b'
};
const P=PALETTE, cream='#fff9e9', white='#fffdf6', cocoa='#55372e', teal=P.ink;
const gradients={
 sky:P.sky,late:P.afternoon,sun:P.sun,lawn:P.park,walk:['#fff4d9',P.walk],
 body:P.bus,roof:['#fffae8','#faf0d4'],gold:['#ffe394','#f4b840'],glass:P.glass,
 cab:['#95c9d4','#d9f0ed'],door:['#5d7980','#3f565e'],rubber:['#43565d','#334249'],
 hub:['#fffae8','#efdfbf'],button:['#fffdf3','#f8f4e7'],green:['#61ba89','#389467'],
 orange:['#f7a258','#e57444'],coral:['#ff9368','#e35d41'],mint:['#66c998','#25916a'],
 card:['#fffcf3','#fbf3df'],brown:['#bf8757','#996036'],brownDark:['#b57a4b','#8e5736'],
 honey:['#f7dda8','#e8b784'],bib:['#f67159','#d94e41'],ticket:['#ffdc67','#f7b73d'],
 fox:['#f38c47','#cc5b29'],foxFur:['#f79c57','#e6763e'],bow:['#80c5b8','#48968e'],
 frog:['#9ad58a','#63a972'],frogBack:['#7dbf88','#5f9e6a'],pond:['#fff6c9','#dbe69f'],
 duck:['#ffe67a','#f6c64b'],duckBody:['#f6d251','#e5b633'],bill:['#ffa450','#e87338'],
 penguin:['#587789','#3b5366'],flipper:['#4e6a7f','#354f60'],wool:['#ffcf59','#e5a731'],
 ivory:['#fffaf0','#eedfc4'],pinkEar:['#ffd3bf','#e29a8c'],sage:['#99bd8a','#6d9478'],
 elephant:['#b2d4e3','#87aec6'],blue:['#9ec0d4','#7da2b8'],ear:['#f3b9a2','#ffdcc5'],
 pig:['#ffcdc3','#edaaa5'],pigBody:['#f4b8b4','#e69b96'],snout:['#f5a099','#e1817b'],
 koala:['#b4bec3','#8798a4'],grey:['#9aa8b2','#7e8d98'],nose:['#485058','#303b43'],
 leaf:['#9dc383','#67936b'],lion:['#ffcd63','#eca538'],mane:['#e89634','#c86d20'],
 cub:['#f1b446','#d48b22'],panda:['#fffbf0','#e8dec9'],charcoal:['#615852','#413c38'],
 cream:['#fffdf4','#faefd6'],badge:['#ffe98c','#f4b63e'],peach:['#fff3dc','#fac7a6']
};
const radial=(id,a,b,o1=1,o2=0)=>`<radialGradient id="${id}"><stop stop-color="${a}" stop-opacity="${o1}"/><stop offset="1" stop-color="${b}" stop-opacity="${o2}"/></radialGradient>`;
const SVG_DEFS=`<defs>${Object.entries(gradients).map(([k,[a,b]])=>`<linearGradient id="${k}" x1="0" y1="0" x2="0.12" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
${radial('glow','#ffe999','#ffea92',.62)}${radial('blush','#f68c79','#f8a28e',.73)}${radial('softShadow','#3d5357','#3d5357',.31)}
${radial('foam','#f6fffc','#a7e5e6',.3,.87)}
<linearGradient id="beam"><stop stop-color="#fff298" stop-opacity=".88"/><stop offset="1" stop-color="#fffac4" stop-opacity="0"/></linearGradient>
<clipPath id="port">${rect(-52,-52,104,104,14,white)}</clipPath>
<clipPath id="doorClip">${rect(950,346,106,316,13,white)}</clipPath>
<clipPath id="windClip"><path d="M1085 366Q1085 346 1106 346H1181Q1190 397 1209 493H1107Q1085 493 1085 469Z"/></clipPath>
</defs>`;
// Rounded, hand-drawn monoline numerals keep counters identical on every device.
const DIGITS={
 '0':'M0 -15C-13 -15 -13 15 0 15S13 -15 0 -15Z',
 '1':'M-6 -9L1 -15V15M-5 15H7','2':'M-9 -8C-7 -19 10 -17 9 -6Q9 0 -10 15H10',
 '3':'M-8 -11Q-5 -15 1 -15C13 -15 11 0 0 0C14 0 13 15 1 15Q-6 15 -9 10',
 '4':'M6 15V-15L-11 6H11','5':'M8 -15H-7L-9 -1C13 -12 15 16 0 15Q-7 15 -10 11',
 '6':'M7 -14C-7 -18 -12 2 -9 9C-4 20 12 15 9 4C7 -4 -5 -4 -9 3',
 '7':'M-10 -15H10Q-1 2 -4 15','8':'M0 0C-12 -1 -11 -15 0 -15S12 -1 0 0C-14 1 -13 15 0 15S14 1 0 0Z',
 '9':'M-7 14C7 17 12 -2 9 -9C4 -20 -12 -15 -9 -4C-7 4 5 4 9 -3',
 '+':'M-9 0H9M0 -9V9','-':'M-9 0H9'
};
function number(n,x,y,h,f=cream,w=6.8){
 const chars=String(n).split('');
 return g(chars.map((v,i)=>g(line(DIGITS[v],f,w),tr((i-(chars.length-1)/2)*29))).join(''),tr(x,y,h/37),`data-number="${n}"`)
}
function star(x,y,r,f,angle=0){
 let d=''; for(let i=0;i<10;i++){let a=i*PI/5,r0=r*(i%2?.61:1);d+=(i?'L':'M')+round(sin(a)*r0)+' '+round(-cos(a)*r0)}
 return g(path(d+'Z',f,stroke(f,r*.17)),tr(x,y,1,1,angle))
}
const spark=(x,y,r,f=white)=>g(path('M0 -11Q1 -1 10 0Q1 1 0 11Q-1 1 -10 0Q-1 -1 0 -11',f),tr(x,y,r/10));
const leaf=(x,y,s,a,f='@leaf')=>g(path('M0 0Q-16 -11 -2 -25Q11 -13 0 0',f)+line('M0 0L-2 -18','#416d58',1.1,opacity(.45)),tr(x,y,s,s,a));
const note=(x,y,s,a=0,f=teal)=>g(e(-3,0,5.6,4.2,f)+line('M1 0V-19Q12 -18 9 -11',f,3.5),tr(x,y,s,s,a));
const bubble=(x,y,r)=>g(c(0,0,10,'@foam',stroke('#f7ffff',1.3))+line('M-6 -2Q-5 -6 -1 -6.5',white,2)+c(5,4,1.5,white),tr(x,y,r/10));
const ticket=(x,y,s=1,a=0)=>g(path('M-10 -18H-3A3 3 0 0 0 3 -18H10V18H3A3 3 0 0 0 -3 18H-10Z','@ticket',stroke('#d59530',1.2))+rect(-8,-15,16,29,1,'#fff4c9')+line('M-9 -7H9','#dca143',1.3,'stroke-dasharray="2 2.7"')+star(0,4,5.6,'#efb23c'),tr(x,y,s,s,a));
scene.innerHTML=SVG_DEFS+['world','parkBack','parkAnimals','busStage','signStage','curb','guide','flight','route','controls','effects','win','showcase'].map(id=>group(id)).join('');
for(const id of ['guide','flight','effects'])$(id).setAttribute('class','fx');
let time=0, uiTime=0, paused=false, jobs=[],epoch=0;
function tween(duration,step,done=null,delay=0,ui=false){
 const job={start:(ui?uiTime:time)+delay,duration,step,done,epoch,ui};jobs.push(job);
 if(!delay)step(0);return job
}
const later=(delay,fn,ui=false)=>tween(0,()=>{},fn,delay,ui);
function tickJobs(){
 const batch=jobs;jobs=[];
 for(const j of batch){
  if(j.epoch!==epoch||j.cancel)continue;
  const elapsed=(j.ui?uiTime:time)-j.start;
  if((paused&&!j.ui)||elapsed<0){jobs.push(j);continue}
  const p=j.duration?clamp(elapsed/j.duration):1;
  j.step(p);if(p<1)jobs.push(j);else if(j.done)j.done()
 }
}
function bounce(el,x,y,strength=.22,duration=410,ui=false){
 if(el._anim)el._anim.cancel=true;
 el._anim=tween(duration,p=>{let k=sin(p*TAU*1.25)*(1-p)**2*strength*1.8;tf(el,pivot(x,y,0,1+k,1+k))},null,0,ui)
}
function particle(parent,art,x,y,dx,dy,duration=710,spin=0,delay=0,ui=false,gravity=0){
 let el=add(parent,g(art,'','class="fx" opacity="0"'));
 tween(duration,p=>{
  let scale=Math.min(1,p*6,(1-p)*5);
  tf(el,tr(x+dx*out(p),y+dy*p+gravity*p*p,scale,scale,p*spin));
  attr(el,'opacity',Math.min(1,(1-p)*3.5))
 },()=>el.remove(),delay,ui)
}
function burst(x,y,n=5,parent=$('effects'),ui=false){
 for(let i=0;i<n;i++){let a=TAU*i/n-.8;particle(parent,spark(0,0,rand(6,15),i%2?cream:'#ffdc65'),x,y,cos(a)*rand(26,63),sin(a)*55-24,rand(510,820),70,0,ui)}
}

/* Animal workshop. Local y=200 is the sole of each animal's foot.
   Parts have individual joints. The order of paths is also the depth order. */
const part=(name,x,y,art)=>g(art,'',`data-part="${name}" data-joint="${x} ${y}"`);
const mirror=art=>g(art,'scale(-1 1)');
const pair=art=>art+mirror(art);
const ears=(x,y,art)=>part('earL',-x,y,art)+part('earR',x,y,mirror(art));
const paws=(a,x,y,b=mirror(a))=>part('waveArm',-x,y,a)+part('otherArm',x,y,b);
const feet=(x,y,art)=>part('footL',-x,y,art)+part('footR',x,y,mirror(art));
const head=(y,art)=>part('head',0,y,art);
const prop=(x,y,art)=>part('prop',x,y,art);
const edge=(f='#ccb899')=>stroke(f,1.1);
function eyes(x,y,r=4.6,f='#452d28'){
 return [-1,1].map((d,i)=>g(part(i?'eyeR':'eyeL',0,0,
  e(0,0,r,r*1.22,f)+c(-r*.26,-r*.48,r*.32,'#fff9ed')+c(r*.34,r*.39,r*.13,'#ffe4c7',opacity(.7)))+
  part(i?'lidR':'lidL',0,0,line(`M${-r} .3Q0 3 ${r} -.4`,f,2.2)),tr(x*d,y))).join('')
}
const cheeks=(x,y,r=11,f='@blush')=>pair(e(-x,y,r,.66*r,f));
const smile=(y,w=8,f=cocoa)=>part('mouth',0,y,line(`M${-w} ${y}q${w} ${w*.9} ${w*2} 0`,f,2.2));
const happy=(x,y,s=1,f='#6f3c30')=>g(path('M-10 0Q0 4 10 0C7 17 -7 17 -10 0',f)+path('M-6 8Q-1 4 5 9Q0 15 -6 8','#ec8d77'),tr(x,y,s));
const muzzle=(x,y,s=1,nose='#4f3125')=>g(path('M-8 0C-10 -7 10 -7 8 0Q0 10 -8 0',nose)+
 line('M0 4V7C-1 13 -9 13 -11 8M0 7C1 13 9 13 11 8',nose,2.05),tr(x,y,s));
const bow=(y,f,shade)=>prop(0,y,g(pair(path('M-2 1L-14 21L-7 19L-4 24L2 4',f,stroke(shade,1.1)))+
 pair(path('M-1 0C-24 -13 -22 -8 -21 3Q-22 17 -1 5Z',f,stroke(shade,1.2))+line('M-13 1L-4 3',shade,1.4))+
 rect(-5,-3,10,11,4,f,stroke(shade,1.3)),tr(0,y)));
const ANIMAL_SPECS={
 bear:{bust:[.83,7],full:1,hand:[-57,101],draw(bust){
  return part('tail',29,161,c(36,165,10,'@brownDark'))+
  feet(20,165,path('M-35 156Q-33 168 -35 183C-46 196 -31 201 -14 198Q-7 197 -7 189L-5 162Z','@brownDark')+
   line('M-30 197Q-32 194 -29 191M-24 198Q-26 195 -24 192','#804a2d',1.25))+
  path('M-26 87C-41 103 -49 146 -34 167Q-24 182 0 181C28 182 45 168 40 131Q35 98 25 89Z','@brown')+
  e(0,140,28,31,'@honey')+
  part('otherArm',31,106,path('M26 99Q39 95 54 76C63 64 77 72 72 85Q67 108 38 122Q27 120 26 99','@brownDark')+
   e(62,84,6,5,'#efc38b')+c(57,78,2.2,'#efc38b')+c(64,75,2.3,'#efc38b')+c(69,79,2,'#efc38b'))+
  part('scarf',-31,91,path('M-28 94Q-45 76 -60 85Q-50 98 -35 96Q-53 95 -62 109Q-39 111 -28 94','@bib',stroke('#bc4935',1))+c(-34,95,6,'#c34638'))+
  path('M-37 88Q-28 110 0 122Q23 110 37 88Z','#b94236')+path('M-37 86Q0 97 37 86Q31 102 0 119Q-30 102 -37 86','@bib')+
  head(87,ears(36,31,c(-38,23,17,'@brownDark')+c(-38,23,10,'#e9b581'))+
   path('M-49 58C-48 27 -26 12 0 12S48 28 49 58C50 87 28 101 0 101S-50 87 -49 58','@brownDark')+
   path('M-48 54C-45 28 -26 14 0 14S46 28 48 54Q48 93 0 96Q-50 92 -48 54','@brown')+
   eyes(21,54,4.9)+cheeks(31,66,10)+part('snout',0,69,e(0,71,20,16,'#f5e6c8')+part('mouth',0,69,muzzle(0,66,.96))))+
  part('waveArm',bust?-34:-30,bust?93:110,g(prop(-28,132,ticket(-20,139,1.09,34))+path('M-29 100C-57 110 -59 142 -31 145Q-16 147 -18 135Q-18 130 -32 125L-24 110Z','@brownDark')+line('M-30 124Q-19 130 -19 134','#8e5134',1.2),bust?tr(-5,-23):''))
 }},
 fox:{bust:[.83,5],full:1,hand:[66,103],draw(){
  return part('tail',-25,165,path('M-20 161C-62 149 -44 102 -100 109C-81 123 -106 153 -71 174Q-51 184 -20 169Z','@fox')+
   path('M-89 136Q-86 118 -100 109Q-74 104 -62 121L-73 116L-73 131L-82 125Z','#fff1d5'))+
  feet(16,162,path('M-32 152Q-28 178 -29 190C-29 200 -9 202 -8 194L-6 166Z','@fox')+
   path('M-29 181L-24 184L-20 180L-16 184L-9 181Q-11 186 -8 191C-2 203 -31 201 -29 191Z','#714333'))+
  path('M0 87C-26 87 -42 143 -28 165Q0 180 29 164Q42 112 14 87Z','@fox')+
  path('M0 98C-19 103 -32 161 0 163C32 161 19 103 0 98','@cream')+
  part('waveArm',24,111,mirror(path('M-20 102Q-43 108 -57 94Q-71 88 -68 102Q-59 123 -27 126Z','@fox')+
    path('M-57 94Q-72 86 -68 103L-64 110L-59 107L-54 109L-55 102L-49 100Z','#70412d')))+part('otherArm',-24,111,mirror(
    path('M22 99Q42 109 47 137Q42 152 31 139L22 118Z','@fox')+path('M30 134L34 128L37 132L42 127L47 134C51 149 29 150 30 134','#70412d')))+
  path('M-28 91Q0 106 28 91Q20 112 -22 104Z','#428c84')+bow(103,'@bow','#3d867a')+
  head(90,ears(30,45,path('M-46 59Q-54 -4 -42 5Q-23 15 -11 33Z','@fox')+
    path('M-49 30Q-50 -7 -40 5Q-30 9 -21 21L-39 15Z','#5d392b')+path('M-42 48Q-45 25 -41 16Q-30 23 -22 37Z','#ffdfb2'))+
   path('M-56 68C-42 56 -44 26 0 25S42 55 56 68L50 72L55 74Q35 96 0 98Q-35 97 -55 74L-50 72Z','@foxFur')+
   path('M-54 68Q-32 63 -16 71Q0 75 18 70Q35 63 54 68L48 72L53 74Q34 95 0 96Q-34 95 -53 74L-48 72Z','#faf0dc')+
   pair(line('M-25 48Q-22 46 -18 48','#ca672e',2))+eyes(21,60,4.55)+cheeks(33,70,9)+
   part('snout',0,73,happy(0,79,.83)+part('mouth',0,74,muzzle(0,71,.82,'#4a3327'))))
 }},
 frog:{bust:[.81,-1],full:.96,hand:[-73,94],draw(){
  const web=path('M-29 163Q-36 170 -25 181L-41 185Q-48 181 -49 187Q-50 193 -42 191L-32 190L-40 194Q-45 200 -37 200L-24 193L-26 196Q-25 203 -20 199L-12 188Q-19 177 -9 163Z','@frogBack');
  return part('tail',0,161,path('M-25 162Q0 180 26 161Q11 150 -25 162','#65975d'))+feet(20,165,web)+
  path('M-23 84C-51 111 -51 156 -31 169Q0 182 31 169C54 147 38 107 23 84Z','@frogBack')+
  e(0,138,29,30,'@pond')+
  paws(path('M-30 105Q-47 110 -61 94L-61 85C-57 78 -68 75 -68 83L-68 88L-75 81C-77 75 -86 79 -81 86L-75 93L-83 93C-90 87 -95 99 -85 100L-69 101Q-57 121 -36 124Z','@frogBack'),31,111,
    path('M30 102Q50 110 59 139L65 142Q75 141 71 149Q68 152 63 147L58 146L60 153Q65 158 57 160Q51 159 53 152L50 147L46 152Q42 158 38 153Q36 149 44 144L49 140L27 119Z','@frogBack'))+
  head(87,path('M-55 64Q-53 25 0 26Q52 25 55 64Q55 98 0 100Q-56 98 -55 64','@frog')+
   ears(29,39,c(-29,35,19,'#88c983')+c(-29,35,12,'#f9f2cc'))+
   eyes(29,35,7.1,'#313f34')+cheeks(39,62,10,'#ee9981')+
   part('throat',0,69,path('M-50 71Q-34 63 -14 67H14Q34 63 50 71Q43 97 0 98Q-43 97 -50 71','@pond'))+
   part('snout',0,54,pair(e(-6,53,1.5,2.1,'#50764b',rot(-30,-6,53))))+
   part('mouth',0,66,line('M-32 64Q0 84 32 64M-34 66L-31 62M34 66L31 62','#395e43',2.6))+
   prop(6,71,path('M6 72Q46 77 57 40Q60 30 65 36Q62 68 46 73Q28 81 6 72','#ef888a')))
 }},
 duck:{bust:[.86,4],full:.96,hand:[-59,103],draw(){
  return part('tail',33,142,path('M29 108Q56 125 67 109Q73 107 70 120Q82 110 74 132Q66 162 32 163Z','@duckBody'))+
  feet(15,172,path('M-20 162L-21 184L-40 192L-33 194L-30 199L-21 197L-14 200L-8 193L-12 183L-10 163Z','@bill'))+
  path('M-13 91C-36 101 -61 147 -34 171Q-15 187 20 176Q56 165 43 128Q39 109 16 92','@duckBody')+
  path('M-4 93C-40 96 -58 166 -20 174Q40 189 48 144Q56 102 -4 93','@duck')+
  path('M-7 110C-28 97 -43 142 -31 159Q-12 181 12 162C34 139 12 102 -7 110','#fcf6de')+
  paws(path('M-26 109Q-40 112 -59 91Q-67 90 -62 107Q-73 104 -66 119Q-67 134 -41 140Q-19 140 -26 109','@duck',stroke('#dd9c3f',1.2))+
    line('M-62 107Q-58 116 -53 118M-66 119Q-62 126 -56 128','#e8ad49',1.5),30,117,
    path('M24 110Q32 119 57 125Q64 133 55 134Q65 144 50 145Q54 153 42 153Q14 150 16 124','@duck',stroke('#e4a63c',1.3)))+
  head(94,path('M-45 68C-45 31 -27 19 0 19Q43 19 45 64C55 94 26 106 0 106Q-54 105 -45 68','@duck')+
   part('earL',-4,24,path('M-13 25Q-31 8 -12 14Q-10 2 -1 14L6 24Z','#ffdc61'))+
   part('earR',4,23,prop(2,22,path('M-4 23C-9 -1 0 1 4 15Q23 7 12 25Z','#ffdc61')))+
   eyes(21,60,4.9)+cheeks(33,74,11)+
   part('beak',0,75,path('M-17 77Q0 108 17 77Z','#c9612f')+part('mouth',0,77,happy(0,77,1.38))+
    path('M-20 75Q-19 71 -12 71Q0 59 12 71Q23 73 20 77Q1 88 -20 78Z','@bill',stroke('#d77430',1))+
    pair(c(-5,72,1,'#a85b2c'))))
 }},
 penguin:{bust:[.84,1],full:.96,hand:[-64,97],draw(){
  return part('tail',30,160,path('M30 141L61 165Q61 173 25 172Z','@flipper'))+
  feet(21,175,path('M-27 167L-48 189Q-48 195 -38 193Q-36 200 -29 196Q-14 204 -11 174Z','@bill'))+
  path('M-34 84Q-64 168 -29 183Q0 191 29 183Q64 168 34 84Z','@flipper')+
  path('M-25 94C-42 126 -48 183 0 183S43 125 25 94Z','@ivory')+
  paws(path('M-29 96Q-52 99 -72 78C-86 76 -67 129 -32 130Q-24 119 -29 96','@penguin'),34,103,
    path('M28 94Q64 105 68 144Q67 159 38 133Z','@penguin'))+
  head(91,part('earL',-2,23,path('M-7 24Q-26 9 -6 16Q-10 4 4 16L10 24Z','#4e6a7f'))+
   part('earR',8,22,path('M4 22Q-2 4 14 24Z','#4e6a7f'))+
   path('M-51 72C-51 38 -30 17 0 17S51 39 51 72Q50 111 0 110Q-52 111 -51 72','@penguin')+
   path('M0 64C-12 30 -43 42 -43 73Q-42 103 0 102Q42 103 43 73C43 42 12 30 0 64','#f8f2e2')+
   eyes(20,66,4.9,'#303840')+cheeks(31,79,9)+
   part('beak',0,77,part('mouth',0,77,path('M-13 76Q0 99 13 76Z','#bf5f2f'))+
    path('M-14 76Q0 62 14 76Q1 87 -14 76','@bill')))+
  path('M-41 94Q0 108 41 94Q47 98 42 109Q0 124 -42 109Q-47 102 -41 94','@wool',stroke('#d39131',1.2))+
  prop(17,104,path('M9 104Q19 99 28 103L34 140L15 143Z','@wool',stroke('#c7832e',1))+
    repeat(5,i=>line(`M${17+i*3.8} ${142-i*.5}l1 6`,'#d79631',2.6))+line('M13 106L18 132','#ffe28a',2))
 }},
 bunny:{bust:[.732,4],full:1.11,hand:[-55,108],draw(){
  return part('tail',31,153,path('M26 140Q29 127 39 134Q53 132 50 144C63 150 46 170 37 161Q26 164 26 140','@cream',edge()))+
  feet(17,165,path('M-30 157Q-31 171 -26 183Q-43 200 -12 198Q-6 196 -7 187L-3 162','@ivory',edge())+
   line('M-26 197L-25 194M-21 197L-20 194','#d8bb9e',1.4))+
  path('M-24 107C-45 133 -39 162 -26 172Q-4 186 24 173Q51 151 23 107Z','@ivory',edge())+
  e(0,146,22,25,cream)+
  paws(path('M-25 113Q-37 120 -50 98C-61 84 -68 104 -57 118Q-50 134 -30 134','@ivory',edge())+e(-55,107,4,5,'#f5b99e'),26,120,
   path('M23 110Q43 119 48 145C49 156 38 159 32 147L26 135','@ivory',edge()))+
  head(108,ears(19,59,path('M-28 67C-67 -16 -26 -20 -13 30Q-8 48 -11 65Z','@ivory',edge())+
    path('M-24 61C-49 5 -32 -1 -22 28Q-16 47 -17 57Z','@pinkEar'))+
   path('M-46 90Q-44 62 -22 54Q-11 52 -6 49Q-1 45 0 52Q7 47 9 53Q41 51 46 89C53 132 -51 133 -46 90','@ivory',edge())+
   eyes(20,87,4.6)+cheeks(29,98,12)+
   part('snout',0,98,happy(0,105,.74)+part('mouth',0,99,muzzle(0,98,.86,'#92584a')+path('M-6 97Q-5 92 5 95Q8 98 0 101Q-5 99 -6 97','#eb9a90')))+
   pair(line('M-37 97L-52 95M-37 102L-51 106','#b59479',1.15)))+
  path('M-29 114Q0 127 29 114Q25 128 0 129Q-28 127 -29 114','#698e72')+bow(122,'@sage','#5b8567')
 }},
 elephant:{bust:[.627,9],full:.99,hand:[-61,105],draw(){
  const nails=pair(path('M-9 0Q-8 -11 -2 -7L0 0','#fcf2de'));
  const toes=g(nails+path('M-3 0Q0 -13 5 0','#f8f1de'),tr(-24,196,1.35,1));
  return part('tail',37,152,line('M37 152Q65 172 70 151','#789cb1',4)+path('M67 155Q59 136 77 139Q81 152 67 155','#55798d'))+
  feet(23,163,path('M-42 141L-40 189Q-40 202 -10 198Q-6 196 -7 181L-5 158Z','@blue')+toes)+
  path('M-34 88Q-54 114 -44 156Q-42 178 0 178Q49 181 46 137Q46 103 29 89Z','@elephant')+
  e(0,143,29,30,'#f8f1de')+
  paws(path('M-31 100Q-43 106 -53 92Q-63 81 -69 93Q-76 115 -43 127Q-30 126 -29 111','@blue')+g(nails,tr(-61,91,.83,.9,-158)),34,108,
   path('M33 102Q56 105 64 138C66 151 51 156 47 144Q39 127 31 126','@blue')+g(nails,tr(57,147,.9,.9,-25)))+
  head(88,ears(38,62,path('M-30 36C-61 -2 -98 26 -81 66C-78 83 -68 112 -47 99L-24 88Z','@blue',edge('#7199ae'))+
   path('M-38 40C-64 10 -87 37 -72 65Q-63 104 -47 88Q-31 66 -38 40','@ear'))+
   path('M-48 62Q-49 26 -12 17L-3 11Q3 8 2 15Q14 9 10 17Q50 22 47 67Q46 105 1 107Q-48 106 -48 62','@elephant',edge('#7fa5bc'))+
   eyes(23,66,5.1,'#324955')+cheeks(32,78,11)+part('mouth',0,93,happy(-5,94,.94))+
   part('snout',0,78,prop(21,92,path('M-11 76C-9 113 61 116 62 62Q69 60 65 54Q59 48 55 55C45 84 21 89 11 72','@elephant',edge('#729ab1'))+
    line('M-9 77Q-1 71 7 75M10 84Q14 78 18 79M19 88Q22 83 26 83M28 89L30 85','#7295a9',1.3)+
    e(60,55,3.7,2.1,'#62879d',rot(29,60,55)))))
 }},
 piglet:{bust:[.81,3],full:.97,hand:[-60,105],draw(){
  return part('tail',36,156,line('M36 156Q60 166 62 148C62 136 46 142 54 152Q61 160 72 151','#c87974',5.4)+line('M36 156Q60 166 62 148C62 136 46 142 54 152Q61 160 72 151','#f5b5aa',2.7))+
  feet(21,163,path('M-34 151Q-36 168 -31 193Q-20 201 -12 190L-6 160','@pigBody')+path('M-32 187L-12 186Q-12 207 -22 196Q-34 204 -32 187','#664538'))+
  path('M-27 87C-42 108 -63 180 2 178C58 183 48 117 23 90Z','@pigBody')+e(-1,143,25,28,'#faf0e0')+
  paws(path('M-25 103Q-38 109 -62 90Q-69 100 -63 108Q-51 124 -34 124','@pigBody')+
   path('M-58 93L-64 106Q-77 97 -70 95Q-72 87 -58 93','#664538'),29,112,
   path('M25 102Q48 107 59 137L45 145Q36 133 28 130','@pigBody')+
   path('M44 142L58 134Q65 148 56 144Q53 155 44 142','#664538'))+
  head(88,path('M-51 65Q-46 15 0 18Q48 17 51 64C51 114 -53 116 -51 65','@pig')+
   ears(34,30,path('M-49 48C-68 19 -50 29 -43 16Q-36 8 -22 23L-30 31Q-38 55 -49 48','@pigBody',edge('#d58e84'))+
    path('M-46 47Q-45 33 -35 24Q-33 41 -46 47','#d88981')+line('M-35 24Q-43 32 -46 43','#fbd3c5',2))+
   eyes(23,55,4.65)+cheeks(35,70,10)+part('mouth',0,81,happy(0,81,1.01))+
   part('snout',0,68,prop(0,68,e(0,68,17,12,'@snout',edge('#cd7672'))+pair(e(-6.6,68,2.7,4,'#a2534e'))+
     line('M-11 63Q-8 60 -2 60','#ffb6a8',2))))
 }},
 koala:{bust:[.69,5],full:1.02,hand:[-65,95],draw(bust){
  return part('tail',-28,152,c(-32,157,10,'#88979b'))+
  feet(22,163,path('M-37 154Q-36 170 -34 184Q-46 198 -28 199Q-10 201 -8 194L-7 173Z','@grey')+
   line('M-34 197L-32 194M-28 198L-26 195','#65747c',1.3))+
  path('M-26 94C-54 122 -49 179 0 179Q49 180 43 128Q42 104 21 92Z','@koala')+
  path('M-23 113L-18 113L-26 125L-23 124Q-37 165 0 168Q40 167 23 124L27 126L20 112L24 113Q0 91 -23 113','#f5f0e1')+
  part('waveArm',-34,111,path('M-26 102Q-46 110 -59 88Q-64 80 -67 87Q-75 82 -74 91Q-82 90 -76 99Q-56 130 -35 124Z','@grey')+e(-65,97,5,6,'#f5e6c6'))+
  head(89,ears(39,46,path('M-46 78Q-63 82 -65 70Q-78 68 -75 57Q-85 52 -76 39Q-83 27 -63 21Q-64 15 -51 17Q-44 10 -37 22Q-23 29 -29 51Z','@grey')+
    path('M-43 64C-67 78 -78 32 -55 32Q-44 30 -40 47L-47 46L-42 51L-49 54Z','@ivory'))+
   path('M-48 76Q-52 33 -13 24L-16 19Q-12 17 -5 21Q-9 14 4 18Q3 14 13 24Q46 30 49 70L46 68C49 117 -49 119 -47 72Z','@koala')+
   eyes(23,65,4.7)+cheeks(34,77,9)+part('mouth',0,89,e(0,87,18,13,'#f5f0e1')+happy(0,87,.92)+line('M-10 86Q0 93 10 86','#583d34',2))+
   part('snout',0,70,path('M-12 76Q-12 55 0 55Q12 55 12 76Q12 84 1 84Q-12 84 -12 76','@nose')+e(-5,66,2.6,5,'#6e777b',rot(23,-5,66))))+
  part('otherArm',31,113,prop(17,136,g(line('M18 151Q12 125 -9 114','#577b53',3.2)+
    leaf(1,120,1.05,-55)+leaf(8,126,.95,13,'#6b946f')+leaf(12,134,1.06,-92)+leaf(16,140,.8,41),bust?tr(-1,-3):''))+
   path('M31 105Q56 126 26 145C11 155 3 137 13 134Q32 124 26 117','@grey')+line('M11 140L17 137M15 144L20 140','#6f7e85',1.7))
 }},
 lion:{bust:[.77,2],full:1.025,hand:[-63,100],draw(){
  let d='';for(let i=0;i<12;i++){
    const xy=(t,r)=>`${round(sin(t*PI/6)*r)} ${round(65-cos(t*PI/6)*r*.94)} `;
    d+=(i?'':'M'+xy(i-.5,55))+'C'+xy(i-.34,69)+xy(i+.34,69)+xy(i+.5,55)
  }
  return part('tail',-31,166,line('M-28 165C-59 184 -71 171 -72 149','#b57529',6)+line('M-28 164C-59 182 -71 170 -72 149','#efae3e',4)+
    path('M-73 153Q-91 150 -83 125L-77 133V128Q-56 144 -73 153','@mane'))+
  feet(18,166,path('M-32 158Q-31 169 -30 183Q-42 199 -24 199Q-7 200 -7 194L-4 162','@cub')+
   line('M-30 198Q-32 195 -29 192M-24 198Q-26 195 -24 192','#b8762e',1.4))+
  part('chest',0,162,path('M-27 96C-44 128 -48 180 0 178Q53 183 25 96','@cub')+e(1,142,26,28,'#f8ebd0'))+
  paws(path('M-28 104Q-46 113 -56 93Q-68 81 -73 98Q-74 116 -34 127Z','@cub')+
    e(-62,102,6,4.9,'#bb742a')+c(-68,98,2,'#bf7732')+c(-63,94,2,'#bf7732')+c(-57,96,2,'#bf7732'),31,114,
   path('M27 107Q46 117 48 145C48 159 32 160 30 146L23 122','@cub')+
    line('M40 154L40 151M44 153L45 149','#ad6e2e',1.2))+
  head(94,prop(0,65,path(d+'Z','@mane')+repeat(12,i=>g(path('M-2 15Q0 6 -5 6Q3 8 2 16L0 24Z','#f6b355',opacity(.6)),pivot(0,65,i*30))))+
   ears(33,45,c(-37,41,12,'#ffce67',stroke('#b96c28',1.6))+c(-37,41,7,'#d8893f'))+
   path('M-44 73C-42 18 42 18 44 73C47 113 -48 113 -44 73','@lion')+
   path('M-12 34Q0 58 -7 76H7Q0 55 12 34Q0 30 -12 34','#eaa03a',opacity(.7))+
   eyes(21,67,4.6)+cheeks(32,79,9)+pair(line('M-33 81L-49 79M-34 86L-46 90','#965528',1.4))+
   part('snout',0,82,e(0,84,21,15,'#f8ebd0')+part('mouth',0,86,happy(0,86,1.18))+muzzle(0,77,1.05)))
 }},
 panda:{bust:[.82,2],full:1,hand:[-62,93],draw(bust){
  return part('tail',-28,155,c(-39,156,10,'@ivory',edge()))+
  feet(21,156,path('M-40 148Q-42 165 -36 191Q-39 199 -24 199Q-8 201 -8 192L-4 164Z','@charcoal')+
    line('M-32 198L-31 194M-26 198L-25 194','#726158',1.2))+
  path('M-30 91Q-53 123 -36 161Q-22 181 2 179Q54 178 39 123L30 94Z','@panda',edge())+
  path('M-34 89L-44 126Q-7 115 43 127L34 89Z','@charcoal')+
  part('waveArm',-32,104,path('M-30 102Q-48 106 -57 85C-68 71 -80 87 -71 101Q-62 121 -36 122','@charcoal')+e(-62,95,5.6,5,'#b18c70')+
    c(-69,90,2,'#b18c70')+c(-64,87,2,'#b18c70')+c(-59,88,2,'#b18c70'))+
  head(93,ears(31,36,c(-39,27,16,'@charcoal'))+
    path('M-52 67C-49 36 -30 21 0 21Q47 21 52 68C57 118 -57 117 -52 67','@panda',edge())+
    pair(e(-23,64,12,17,'@charcoal',rot(33,-23,64))+e(-20,62,6,7,'#fcf5e4'))+eyes(20,62,4.9,'#392f2a')+
    cheeks(34,82,9)+part('snout',0,77,happy(0,86,.8)+part('mouth',0,79,muzzle(0,77,.93,'#413c38'))))+
  part('otherArm',34,113,prop(24,136,g(line('M48 155L-5 112','#64884c',3.4)+line('M6 122L8 119M25 137L27 134','#b5c880',1.8)+
    path('M16 129Q14 113 7 104Q6 119 16 129M2 118Q-8 107 -21 109Q-7 122 2 118M21 133Q7 128 -9 141Q9 141 21 133','#739a70',edge('#55793f'))+
    line('M17 132L-12 112M13 125L9 110','#acca74',1.3),bust?tr(-4,-4):''))+
   path('M29 103Q58 113 40 143Q24 157 18 141Q32 113 20 104Z','@charcoal'))
 }}
};
const CAST=['lion','bunny','elephant','penguin','koala','panda','fox','frog','bear','duck','piglet'];
const rigs=new Set();
function createAnimalRig(id,mode='full',options={}){
 const spec=ANIMAL_SPECS[id],bust=mode==='bust';
 if(!spec||(!bust&&mode!=='full'))throw Error('Invalid passenger');
 const node=document.createElementNS(scene.namespaceURI,'g');
 node.dataset.animal=id;node.dataset.mode=mode;node.setAttribute('class','critter');
 const [scale,top]=spec.bust,framing=bust?tr(0,-52+top,scale):tr(0,-200*spec.full,spec.full);
 node.innerHTML=g(part('body',0,bust?103:198,spec.draw(bust)+
  (options.ticket&&id!=='bear'?part('pass',...spec.hand,ticket(spec.hand[0]+Math.sign(spec.hand[0])*7,spec.hand[1]-8,.97,Math.sign(spec.hand[0])*22)):'')+
  part('sparkles',0,0,'')),framing);
 const joints={};node.querySelectorAll('[data-part]').forEach(q=>{joints[q.dataset.part]={el:q,xy:q.dataset.joint.split(' ').map(Number)}});
 const rig={id,node,mode,bust,joints,ui:!!options.ui,phase:rand(0,TAU),started:-1e6,wave:0,walk:0};
 rigs.add(rig);pose(rig,0);
 if(node.querySelector('[transform*="NaN"], [transform*="Infinity"]'))throw Error('Invalid rig transform');
 return rig
}
function attachAnimal(parent,id,mode='full',opts={}){
 const rig=createAnimalRig(id,mode,opts);parent.append(rig.node);return rig
}
function playAnimalSignature(id,rig,quiet=false){
 const t=rig.ui?uiTime:time;
 if(t-rig.started<330)return;
 rig.started=t;
 if(!quiet)sound.animal(id);
 const layer=rig.joints.sparkles.el, mini=rig.bust;
 const fx=(art,x,y,dx,dy,delay=75,spin=0,duration=740)=>particle(layer,art,x,y,dx,dy,duration,spin,delay,rig.ui);
 const twin=(art,x,y)=>{for(const d of [-1,1])fx(art,d*x,y,d*13,-42,100+(d+1)*65,38*d)};
 const sprout=(x,y)=>{for(let i=0;i<2;i++)fx(leaf(0,0,.65,-25,'#80b57e'),x,y,(-1+i*2)*25,-46,i*210+150,i?85:-80)};
 switch(id){
  case 'bear':twin(spark(0,0,9,'#ffdb50'),43,59);fx(star(0,0,6,'#f4ac2d'),-33,81,-19,-46,250,83);break;
  case 'fox':sprout(-38,88);break;
  case 'frog':fx(bubble(0,0,9),53,48,7,-12,0,0,370);fx(spark(0,0,13,'#fff6ad'),57,38,-5,-17,305,90,425);break;
  case 'duck':for(let i=0;i<2;i++)fx(note(0,0,.88,15,'#357e8e'),30,69,20+i*6,-42,120+240*i,12);break;
  case 'penguin':twin(repeat(3,i=>g(line('M0 -10V10M-3 -8L0 -5L3 -8M-3 8L0 5L3 8','#9fd8f3',2.2),tr(0,0,1,1,60*i))),43,65);break;
  case 'bunny':fx(path('M0 10C-23 -5 -7 -17 0 -7C10 -17 21 -4 0 10','#f38a94'),36,78,14,-56,100,-18);break;
  case 'elephant':for(let i=0;i<4;i++)fx(bubble(0,0,[9,6,11,7][i]),51,43,[-8,17,-18,12][i],mini?-37:-61,120+125*i);break;
  case 'piglet':twin(g(c(0,0,8,cream)+c(9,-4,5,white)+c(-2,-9,4,white),'',opacity(.87)),38,mini?98:173);break;
  case 'koala':sprout(1,91);break;
  case 'lion':for(let i=0;i<2;i++)fx(line('M0 -9Q9 0 0 9','#ffdf77',3.9),24,84,22+8*i,-2,185+i*120,0,460);twin(star(0,0,7,'#ffdb50'),44,49);break;
  case 'panda':sprout(14,111);break;
 }
}
function pose(rig,clock){
 const {id,joints:J,phase,bust}=rig;
 const seconds=clock/1000, t=seconds+phase,breathe=sin(t*2.6),swing=sin(t*3.3);
 const p=clamp((clock-rig.started)/1060),env=sin(PI*p), wig=env*sin(TAU*4*p), two=sin(p*TAU)**2;
 const jump=sin(PI*clamp(p*1.38)), walk=rig.walk*sin(t*14);
 function move(name,a=0,sx=1,sy=sx,dx=0,dy=0){
  const joint=J[name];if(!joint)return;
  tf(joint.el,pivot(...joint.xy,a,sx,sy,dx,dy))
 }
 let tilt=1.15*swing,up=0,scaleX=1,scaleY=1+breathe*.009,arm=0,other=0,headA=breathe*1.9,headY=1.25*swing,tailA=swing*4;
 let blinkPeriod=3.5+.16*phase,duration=id==='koala'?.47:.17;
 for(const [side,delta] of [['L',0],['R',id==='frog'?.28:0]]){
  const blink=sin(PI*clamp(((seconds+phase+delta)%blinkPeriod)/duration))**3;
  move('eye'+side,0,1,1-blink*.995);move('lid'+side,0,blink,blink)
 }
 switch(id){
  case 'bear':
   move('scarf',6*sin(t*4)+32*wig);arm=(bust?124:142)*env+16*wig;other=3*swing+12*wig;
   move('prop',-arm-49*env+18*wig,1,1,(bust?13:5)*env,(bust?-7:10)*env);headA+=7*wig;up=9*jump;break;
  case 'fox':
   tailA=13*sin(2.4*t)+43*wig;move('tail',tailA,1+.15*wig,1- .08*wig,bust?21:0,(bust?-14:0)+13*sin(p*TAU*2)*env);
   move('earL',4*sin(t*3)+18*jump);move('earR',-3*swing-16*jump);up=30*jump;headA+=8*wig;arm-=16*env;break;
  case 'frog':{
   let flick=sin(PI*clamp((p-.1)/.39));
   move('throat',0,1+.05*breathe,1+.15*breathe+.1*env);
   move('prop',0,flick*.95,flick);arm=23*jump;other=-62*jump;
   up=43*jump;scaleY+=.075*jump-.065*wig;scaleX-=.055*jump;break
  }
  case 'duck':
   headY+=2.4*sin(t*4.7);move('earL',9*swing);move('prop',11*sin(t*4)+9*wig);
   arm=38*wig;other=-30*wig-24*env;move('mouth',0,1,.53+two*.7,0,4*two);up=13*two;break;
  case 'penguin':
   tilt+=2.2*breathe;move('prop',7*swing+19*wig);arm=-116*env+46*wig;other=55*env-33*wig;
   headY+=10*env;scaleY-=.08*env;scaleX+=.055*env;break;
  case 'bunny':
   move('earL',-20*Math.max(0,sin(t*2))**8+13*env+5*wig,1,1+.06*env);move('earR',-10*env-5*wig);
   up=31*two;tailA=28*wig;arm=16*two;other=-27*two;break;
  case 'elephant':
   move('earL',5*breathe+14*wig,1+swing*.052+wig*.1,1);move('earR',-5*breathe-14*wig,1+swing*.052+wig*.1,1);
   move('snout',-3*swing-27*env);move('prop',4*breathe-7*env);up=7*jump;other=-18*env;break;
  case 'piglet':
   move('earL',6*swing+21*wig);move('earR',-6*swing-21*wig);
   move('snout',8*wig,1+wig*.12,1-wig*.2,0,wig*6);
   move('tail',6*breathe-14*wig,1+breathe*.08+wig*.44,1-.48*env);tilt+=8*wig;up=15*two;break;
  case 'koala':
   tilt+=2.25*sin(t*1.7);other=14*two;
   move('prop',-12*env,1,1,-5*env,-20*env);move('mouth',0,1,1+.25*two,0,4*two);
   headY+=5*two;headA+=6*env;arm=4*swing;break;
  case 'lion':
   move('chest',0,1+.1*env,1+.13*env);move('prop',14*wig,1+.023*breathe+.08*env);
   headA+=6*wig;move('mouth',0,.98*env,env);tailA=13*breathe;up=6*env;other=-18*env;break;
  case 'panda':
   tilt+=2*sin(2*t)+11*env*sin(PI*4*p);headY+=9*env;other=15*env;
   move('prop',47*wig,1,1,4*env,-25*env);arm=23*wig;scaleY-=.09*env;break;
 }
 if(!['piglet','fox'].includes(id))move('tail',tailA);
 if(rig.wave){arm+=21*sin(t*12);other+=-8*swing}
 move('waveArm',arm+walk*9);if(J.pass){const [ax,ay]=J.waveArm.xy;tf(J.pass.el,pivot(ax,ay,arm+walk*9))}move('otherArm',other-walk*8);
 move('footL',walk*13,1,1,0,Math.min(0,walk*8));move('footR',-walk*13,1,1,0,Math.min(0,-walk*8));
 move('head',headA,1,1,0,headY);move('body',tilt,scaleX,scaleY,0,-up*(bust?.25:1)-abs(walk)*4);
}
function updateAnimalIdle(t){
 for(const rig of rigs){
  if(!rig.node.isConnected){rigs.delete(rig);continue}
  if(paused!==rig.ui)continue;
  pose(rig,rig.ui?uiTime:t)
 }
}
/* Envelopes and partials only. The master volume covers noise and oscillators. */
class SoundEngine{
 constructor(){this.muted=false;this.scale=[196,261.6256,293.6648,329.6276,349.2282,391.9954,440,493.8833,523.2511,587.3295,659.2551]}
 unlock(){
  if(!this.ctx){
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   try{
    const ctx=this.ctx=new C();this.master=ctx.createGain();this.master.gain.value=this.muted?0:.31;
    const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-17;limiter.ratio.value=6;
    this.master.connect(limiter);limiter.connect(ctx.destination);
    this.air=ctx.createBuffer(1,ctx.sampleRate*.7,ctx.sampleRate);
    const a=this.air.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   }catch{this.ctx=null;return}
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 toggle(){this.muted=!this.muted;if(this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.31,this.ctx.currentTime,.012)}
 tone(f,secs=.2,vol=.16,delay=0,type='sine',end=f,attack=.009){
  if(!this.ctx||this.muted)return;
  const a=this.ctx,t=a.currentTime+delay,osc=a.createOscillator(),gain=a.createGain();
  osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+secs*.76);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,t+secs);
  osc.connect(gain);gain.connect(this.master);osc.start(t);osc.stop(t+secs+.03)
 }
 noise(hz=2400,len=.27,vol=.12){
  if(!this.ctx||this.muted)return;
  const a=this.ctx,t=a.currentTime,no=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();
  no.buffer=this.air;f.type='bandpass';f.frequency.value=hz;f.Q.value=.63;
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.025);v.gain.exponentialRampToValueAtTime(.0001,t+len);
  no.connect(f);f.connect(v);v.connect(this.master);no.start(t);no.stop(t+len)
 }
 engine(on){
  const a=this.ctx;if(!a)return;
  if(!this.motor){
   const v=this.motor=a.createGain();v.gain.value=0;v.connect(this.master);
   for(const hz of [62,64,125]){const oscillator=a.createOscillator();oscillator.type='triangle';oscillator.frequency.value=hz;oscillator.connect(v);oscillator.start()}
  }
  this.motor.gain.setTargetAtTime(on?.042:0,a.currentTime,on?.13:.046)
 }
 marimba(k,delay=0,level=1){
  const f=this.scale[clamp(k,0,10)];this.tone(f,.81,.36*level,delay);this.tone(f*2,.38,.105*level,delay);
  this.tone(f*3.99,.13,.046*level,delay);this.tone(f*1.006,.5,.07*level,delay)
 }
 click(){this.tone(690,.058,.115,0,'triangle',435);this.tone(1110,.035,.037)}
 door(){this.noise(2300,.43,.2);this.tone(151,.24,.106,.19,'triangle',93)}
 horn(){for(const d of [0,.21]){this.tone(349,.32,.19,d,'triangle',330,.037);this.tone(440,.28,.115,d,'triangle',420,.04)}}
 boing(){this.tone(135,.39,.22,0,'triangle',550,.02);this.tone(480,.27,.12,.125,'sine',222)}
 chirp(){this.tone(890,.18,.094,0,'sine',1570);this.tone(920,.22,.073,.13,'sine',1430)}
 sign(){this.noise(890,.26,.06);[4,6,8].forEach((n,i)=>this.marimba(n,i*.08,.42))}
 fanfare(){[1,3,5,8,7,8,10,8].forEach((n,i)=>this.marimba(n,i*.145,.84));[1,3,5].forEach(n=>this.marimba(n,1.03,.57))}
 animal(id){
  const note=(f,t,d,v,a=0,w='triangle')=>this.tone(f,d,v,a,w,t,.02);
  switch(id){
   case'bear':note(168,102,.4,.17);this.marimba(3,.04,.62);this.marimba(5,.16,.48);break;
   case'fox':note(392,880,.19,.15);note(720,475,.21,.11,.13,'sine');break;
   case'frog':for(const d of [0,.174]){note(179,334,.22,.21,d);note(363,411,.125,.06,d)}break;
   case'duck':for(const d of [0,.215]){note(436,236,.25,.18,d);note(878,457,.21,.082,d);note(1197,760,.17,.038,d)}break;
   case'penguin':note(570,1150,.23,.115,0,'sine');note(895,680,.22,.08,.14,'sine');break;
   case'bunny':this.boing();this.marimba(9,.24,.56);break;
   case'elephant':note(265,420,.57,.21);note(400,620,.52,.115);note(540,810,.42,.044);break;
   case'piglet':for(const d of [0,.22]){note(190,273,.19,.24,d);note(334,165,.19,.15,d+.064)}this.noise(790,.26,.07);break;
   case'koala':this.marimba(6,.02,.6);this.marimba(8,.255,.48);this.noise(1850,.17,.06);break;
   case'lion':for(const h of [1,1.5,2])note(210*h,131*h,.64,.15/h,.01);this.noise(492,.42,.105);break;
   case'panda':for(const d of [0,.186]){note(520,335,.195,.22,d);note(1080,690,.09,.073,d)}break;
  }
 }
}
const sound=new SoundEngine();
/* Each strip below tiles at its own speed. Left and right endpoints match. */
const flower=(x,y,s,f)=>g(line('M0 0Q-1 8 1 21','#668c59',2.4)+
 path('M0 17Q-10 17 -10 9Q-3 8 0 17M0 14Q8 15 9 6Q3 5 0 14','#699862')+
 repeat(5,i=>e(0,-5,3.65,4.3,f,rot(i*72)))+c(0,0,3.4,'#f7ba55'),tr(x,y,s));
const grass=(x,y,s=1)=>g(line('M-6 0Q-7 -5 -11 -10M1 -2L0 -15M6 0Q7 -7 10 -9','#87a969',3.3),tr(x,y,s));
const flowerColors=['#ee8e7a','#fff6dc','#ffd276','#fff9e7','#f49c7e'];
function shrubs(x,y,s,f){
 return g(path('M0 0A27 27 0 0 1 35 -24A46 46 0 0 1 117 -38A33 33 0 0 1 170 -23A26 26 0 0 1 201 0Z',f)+
  [[31,-13],[70,-42],[100,-20],[132,-31],[163,-13]].map(([x,y],i)=>c(x,y,3+(i%2),flowerColors[i])).join(''),tr(x,y,s))
}
function tree(x,y,s,tint=0){
 const colors=[['#6e9f6f','#8dbb7c','#9ec17c'],['#568e74','#6ba388','#7eb393'],['#729e5d','#91b86e','#a4c57a']][tint];
 const top=path('M-6 -40Q-55 -42 -44 -95Q-51 -121 -30 -139Q-29 -176 1 -178Q32 -177 32 -140Q53 -124 45 -94Q57 -47 8 -40Z',colors[0])+
  path('M-33 -122Q-30 -136 -24 -138Q-25 -170 3 -176Q33 -176 32 -140Q53 -124 45 -94Q44 -72 19 -70Q-25 -64 -33 -122',colors[1])+
  path('M-21 -135Q-21 -167 2 -170Q19 -167 21 -146Q-1 -153 -21 -135',colors[2],opacity(.72));
 return g(e(0,0,34,6,'#577a56',opacity(.19))+g(top,'','class="canopy"')+
  path('M-6 0L-2 -81L-24 -106L-22 -110L-2 -91L-2 -118H2L3 -73L21 -92L23 -88L4 -64L6 0Z','#8d6f52')+
  hit(-46,-178,92,176,36),tr(x,y,s),act('tree',tint,-1))
}
function cloud(x,y,s){
 return g(g(path('M-110 0Q-107 -26 -80 -22Q-71 -39 -57 -33C-44 -75 5 -81 25 -37Q62 -46 74 -17Q101 -21 110 0Z',P.cloud),'','class="puff"')+hit(-108,-67,216,76,30),tr(x,y,s),act('cloud','',-1))
}
function hedge(side){
 let sprig=line('M0 0Q-2 -70 29 -115','#568a61',4)+repeat(7,i=>leaf(-1+i*2.9,-15-i*14,1.42-i*.07,i%2?56:-46,i<3?'#4e9176':'#70a174'));
 return g(path('M-150 100V-60Q-41 -161 45 -58Q93 -86 139 -35Q185 -40 206 22Q230 -28 268 49L290 100Z','#96bb7b')+
  path('M-116 80V-5Q-24 -73 58 -10Q108 -28 146 15Q230 -7 250 54L236 90Z','#76a570')+
  g(sprig,tr(12,4,1.14))+g(sprig,tr(93,29,.6,.63,19))+flower(150,-37,1.45,side?'#ee8e7a':'#ffd36f')+
  grass(54,10,1.9),tr(0,0,side?-1:1,1))
}
function parkGate(){
 return pair(rect(-231,-13,34,228,10,'#4a9178')+rect(-225,-7,8,216,4,'#a3c595')+
   rect(-242,185,56,29,7,'#408269')+c(-214,-13,25,'#4a9178')+c(-214,-13,17,'#ffe393'))+
  line('M-214 27Q0 -194 214 27','#458269',44)+line('M-214 27Q0 -194 214 27','#79b183',32)+
  line('M-202 25Q0 -174 202 25','#fbe3ab',4,'stroke-dasharray="6 18"')+
  repeat(9,i=>g(path('M-14 0L0 25L14 0Z',['#f2b74a','#ef8c71','#a6d6cf'][i%3]),tr((i-4)*41,20-49*(1-((i-4)/4)**2),1,1,(i-4)*5)))+
  line('M-204 44Q0 -102 204 44','#8e7954',3)+
  g(c(0,0,51,'#458269')+c(0,0,43,'#fff3d2')+star(0,0,31,'#f0b53f'),tr(0,-86))+
  group('parkFlag',line('M0 -134V-206','#3f746a',6)+path('M3 -203Q47 -226 93 -197L73 -180L93 -159Q55 -178 3 -161Z','#ef805b'))+
  shrubs(-323,220,.77,'#78b278')+shrubs(159,220,.8,'#6ba779')+pair(flower(-246,197,1.13,'#fff7dc'))
}
const layout={dx:0,dy:0};
class ParallaxWorld{
 constructor(){
  this.position=0;this.afternoon=0;this.strips=[];
  const sun=group('rays',repeat(12,i=>rect(-3,-96,6,15,3,'#f6cf65',rot(i*30))), 'opacity=".68"')+
   c(0,0,70,'@sun')+c(-20,-34,19,'#fff5b9',opacity(.23))+c(0,0,83,'transparent','class="hit"');
  $('world').innerHTML=rect(-5000,-5000,11600,5000,0,P.sky[0])+rect(-5000,-2,11600,535,0,'@sky')+
    group('lateSky',rect(-5000,-5000,11600,5000,0,gradients.late[0])+rect(-5000,-2,11600,535,0,'@late'),'opacity="0"')+
    group('sunGlow',c(0,0,325,'@glow'),'class="decoration"')+group('sunDisc',sun,act('sun'))+
    group('clouds')+group('hills')+group('grove')+
    group('meadow',rect(-5000,510,11600,78,0,'@lawn'))+group('greenery')+group('highway',
     rect(-5000,570,11600,44,0,'#fff3d9')+rect(-5000,604,11600,11,0,'#d9c5a5')+
     rect(-5000,614,11600,141,0,P.road)+rect(-5000,614,11600,7,0,'#718089')+
     rect(-5000,621,11600,130,0,'#adbcba',opacity(.24))+
     rect(-5000,749,11600,5400,0,'#f4e9d0')+rect(-5000,749,11600,390,0,'@walk')+
     rect(-5000,764,11600,4,0,'#d9c8ac'))+
    group('dashes')+group('paving')+group('parkGrass')+group('arch')+group('borderLeft',hedge(0))+group('borderRight',hedge(1));
  const sky=cloud(418,146,1)+cloud(661,211,.66)+cloud(1044,154,.91)+cloud(1504,189,.54)+
    cloud(73,356,1.42)+cloud(1567,337,.78)+cloud(760,-124,1.33)+cloud(1370,-218,1.17)+cloud(217,-346,1.41);
  this.tile('clouds',sky,1700,.05);
  this.tile('hills',path('M0 407Q129 311 351 393T713 374Q933 278 1160 401T1600 407V570H0Z',P.far),1600,.135);
  this.tile('hills',path('M0 374C143 315 294 512 487 430S801 363 975 405S1205 451 1376 394Q1519 331 1600 374V575H0Z','#9cc7a8'),1600,.22);
  this.tile('hills',path('M0 436C159 490 304 352 518 458S901 443 1113 445S1430 384 1600 436V576H0Z',P.mid),1600,.31);
  this.tile('hills',repeat(17,i=>g(path('M0 67L0 29Q10 4 28 21Q49 -18 85 19Q101 -3 127 18L139 67Z',i%2?'#78b08d':'#7bb07e'),tr(i*100-11,441+sin(i*2)*14))),1700,.42);
  this.tile('grove',path('M0 463C217 404 339 566 615 477S997 530 1239 489Q1461 438 1600 463L1600 565H0Z','#c7d98f')+
   tree(155,465,.68,1)+tree(73,474,.96,0)+tree(345,467,.6,2)+tree(712,480,1,0)+tree(811,479,.72,1)+tree(1068,461,.65,2)+
   tree(1269,482,.65,1)+tree(1505,481,1.03,2)+tree(1572,483,.63,0),1600,.55);
  this.tile('greenery',path('M0 510Q170 484 370 511T767 517Q1147 461 1472 501L1600 510V570H0Z','@lawn')+
    shrubs(-33,556,.94,'#559574')+shrubs(408,561,.76,'#70ac7d')+shrubs(970,556,1,'#659c6e')+shrubs(1463,558,.78,'#5c9870')+
    repeat(10,i=>grass(200+i*145,546+13*sin(i),.8+.2*cos(i)))+
    [[124,491],[182,505],[354,541],[561,524],[774,504],[948,551],[1080,511],[1291,539],[1424,513],[1458,489]].map(([x,y],i)=>flower(x,y,i%2?1.32:1,flowerColors[i%5])).join(''),1600,.82);
  this.tile('dashes',path('M47 686L61 677H196L182 686Z','#e7ecee',opacity(.87)),445,1);
  this.tile('paving',repeat(4,i=>line(`M${i*430-46} 570l-56 34M${i*430-60} 767l${(i-2)*121} 154L${i*430-60+(i-2)*412} 2867`,'#d9c9ae',3)),1720,1);
  $('arch').innerHTML=parkGate();$('parkGrass').innerHTML=
   group('parkField',path('M-5000 711Q-300 690 220 560Q830 417 1331 505Q1875 573 6600 508V4000H-5000Z','@lawn'))+
   [[18,652],[73,727],[111,712],[148,751],[531,720],[560,742],[628,786],[917,742],[1452,727],[1510,697],[1557,714]].map(([x,y],i)=>flower(x,y,1+sin(i*18)*.3,flowerColors[i%5])).join('')+grass(102,757,1.4)+grass(570,763)+grass(1497,743,1.5)+
   repeat(11,i=>grass(40+150*i,518+cos(i)*20));
  this.park(0);this.scroll(0)
 }
 tile(id,art,width,rate){
  const groupNode=add($(id),g());
  this.strips.push({groupNode,width,rate,art,copies:[]})
 }
 syncTiles(){
  for(const strip of this.strips){
   const {width,groupNode,art}=strip,lo=-Math.ceil((layout.dx+149)/width),hi=Math.ceil((1600+layout.dx+149)/width);
   if(strip.lo===lo&&strip.hi===hi)continue;
   strip.lo=lo;strip.hi=hi;groupNode.replaceChildren();strip.copies=[];
   for(let i=lo;i<=hi;i++)strip.copies.push({x:i*width,el:add(groupNode,g(art,tr(i*width)))})
  }
  this.scroll(this.position)
 }
 scroll(x){
  this.position=x;
  for(const {groupNode,width,rate,copies} of this.strips){
   const phase=(x*rate)%width;tf(groupNode,tr(-phase));
   for(const tile of copies){
    const v=tile.x+width-phase>-layout.dx-155&&tile.x-phase<1755+layout.dx;
    if(v!==tile.visible){vis(tile.el,v);tile.visible=v}
   }
  }
  const sunX=1387-23*sin(x/602);tf($('sunDisc'),tr(sunX,278));tf($('sunGlow'),tr(sunX,278));
 }
 park(p,twoRows=false){
  vis($('arch'),p>0);vis($('parkGrass'),p>0);
  tf($('arch'),tr(1138+(1-p)*(1400+layout.dx),twoRows?250:349));
  tf($('parkField'),tr(0,twoRows?-88:0));
  tf($('parkFlag'),twoRows?tr(-214,131,.85,1):tr(0));
  tf($('parkGrass'),tr(0,(1-p)*(610+layout.dy)));attr($('parkGrass'),'opacity',p);
  attr($('highway'),'opacity',1-.88*p);attr($('dashes'),'opacity',1-p);attr($('paving'),'opacity',1-p)
 }
 sun(){
  this.afternoon=1-this.afternoon;let a=Number($('lateSky').getAttribute('opacity'));
  if(this.mood)this.mood.cancel=true;
  this.mood=tween(850,p=>{
   attr($('lateSky'),'opacity',mix(a,this.afternoon,ease(p)));
   tf($('rays'),tr(0,0,1+.36*sin(PI*p),1+.36*sin(PI*p),p*30))
  });sound.marimba(this.afternoon?5:8);sound.marimba(this.afternoon?3:10,.17,.5)
 }
 play(el,kind){
  let treeHit=kind==='tree',bit=el.querySelector(treeHit?'.canopy':'.puff');
  if(bit._anim)bit._anim.cancel=true;
  if(treeHit){
   bit._anim=tween(690,p=>tf(bit,pivot(0,-44,12*sin(TAU*3*p)*(1-p))));
   sound.noise(1890,.48,.105);
   for(let i=0;i<3;i++)particle(el,leaf(0,0,.84,24,'#f1cb68'),rand(-35,32),-92,rand(-70,80),58,880,215,i*110, false,45);
   if(Math.random()<.38){sound.chirp();particle(el,path('M-14 0Q-5 -3 0 5Q7 -6 16 -1Q4 3 0 10Q-5 2 -14 0',teal),0,-165,130,-98,1300,-25)}
  }else{
   bit._anim=tween(540,p=>tf(bit,pivot(0,-22,0,1+.13*sin(TAU*p)*(1-p),1-.41*sin(TAU*p)*(1-p))));
   particle(el,c(0,0,18,white)+pair(c(-6,-2,2.1,teal))+line('M-4 4Q0 9 4 4',teal,1.8)+spark(19,-16,9,'#f3bc56'),6,-29,46,-68,1050,12);
   sound.marimba(9,0,.64)
  }
 }
}
const world=new ParallaxWorld();
/* Bus geometry is shared by the physical motion, guidance and hit testing. */
const rimColor='#3e5660';
function wheel(i){
 const hub=c(0,0,34,'#304249')+c(0,0,31.5,'@hub')+c(0,0,24,'#e0cca8')+
 c(0,0,20,'#f5ebd6')+c(0,0,10.5,'#cbb897')+
 repeat(5,j=>c(0,-16,2.45,'#bca885',rot(j*72)));
 return g(group('tire'+i,c(0,0,57,'#303f46')+c(0,-1,54,'@rubber')+
    line('M-46 -14A48 48 0 0 1 36 -32','#52656b',3.5,opacity(.7))+
    group('axle'+i,group('hub'+i,hub)))+c(0,0,61,'transparent','class="hit"'),tr(i?860:418,671),act('wheel',i))
}
function bodyArt(){
 const hull='M252 347Q252 277 325 277H1037Q1097 273 1147 275Q1178 277 1180 314L1215 500L1216 650Q1217 678 1184 678H259Q252 678 252 666Z';
 const roof=path('M258 325Q268 279 326 278H1039L1147 275Q1177 277 1181 316L1214 513L1213 557L1173 565Q1136 508 1064 508V363Q1061 321 1024 321H268Z','@roof');
 const side=path('M252 496H951V528H252Z',P.red)+path('M1040 502Q1145 497 1171 551Q1187 520 1215 512V549Q1190 557 1177 583H1160Q1136 536 1063 535H1040Z',P.red)+
   path('M252 624H946V677H252Z','#d9882b',opacity(.58))+
   line('M257 621H939','#ffd569',2.2,opacity(.7))+
   line('M266 335Q271 325 295 325H1014','#ffcf65',3.5)+
   line('M271 305Q288 285 327 285H1028','#fffdf1',4.4)+
   repeat(3,i=>rect(260,557+8*i,15,3.5,1.7,'#bf7d2b'))+
   rect(244,550,10,35,5,'#efa743',stroke('#af7031',2))+rect(243,591,12,29,5,'#d55542',stroke('#ac553e',2))+
   rect(240,639,55,40,9,'#354853')+rect(243,642,49,32,7,'#52666f')+
   rect(1074,638,150,43,12,'#354853')+rect(1078,642,142,32,8,'#556a71')+rect(1182,646,32,6,3,'#829398');
 const windshield=path('M1076 362Q1076 340 1100 340H1188L1217 499H1104Q1076 499 1076 472Z',rimColor)+
  clipped('windClip',rect(1084,345,128,150,0,'@cab')+
   path('M1082 391Q1082 365 1103 365H1134Q1154 365 1154 385V453Q1154 469 1137 469H1080Z','#edfae6',opacity(.7))+
   path('M1064 469L1193 327H1216L1064 501ZM1110 472L1213 358V370L1118 477Z','#ffffff',opacity(.29))+
   path('M1135 496Q1168 455 1209 492V508H1130Z','#5a7b84')+
   line('M1117 501Q1123 477 1146 466Q1165 459 1164 476M1131 478L1148 495','#395b64',6.6)+
   group('hat',g(path('M-14 -1V-9Q1 -19 16 -10L15 0Z','#3d9b95')+rect(-14,-4,30,5,2,'#2a646b')+
    rect(-14,-1,37,4,2,'#345663')+rect(-11,-5,21,2,1,'#ffd06a'),tr(1147,461,1,1,-18))))+
   line('M1071 358H1093Q1105 358 1105 377V395',rimColor,6)+
   rect(1090,376,25,56,9,'#354952')+rect(1093,379,18,49,7,'#526771');
 const lamp=e(1113,595,22,30,'#bd7b2b')+e(1116,594,20,27,'#7c908f')+
  e(1119,594,16,25,'@hub')+e(1121,593,12,21,'#fff9df')+e(1123,585,6,9,white)+
  rect(1204,578,11,25,5,'#ec7a44')+line('M1195 608H1209','#f7d062',3);
 const counter=group('counter',path('M1098 297Q1098 275 1122 274L1171 276Q1192 277 1192 298V314Q1192 333 1172 333H1119Q1098 333 1098 314Z','@roof',stroke('#bc8d49',2.5))+
  rect(1108,281,74,45,12,'#203e48')+rect(1111,284,68,39,10,P.panel)+group('count'));
 return group('coachwork',group('beamCone',path('M1121 575L1477 467V715L1121 614Z','@beam')+c(1123,592,80,'@glow'),'class="fx" opacity="0"')+
  rect(309,607,802,74,25,'#374953')+
  [409,875].map(x=>rect(x,261,119,37,17,'#c5872e')+rect(x+3,264,113,32,14,'@gold')).join('')+
  path(hull,'@body',stroke('#b67c2c',3.25))+roof+side+
  [418,860].map(x=>path(`M${x-69} 680a69 76 0 0 1 138 0Z`,'#2d4148')+line(`M${x-70} 677a70 76 0 0 1 140 0`,'#ca8023',3)).join('')+
  group('rowTrim')+group('seats')+group('rowFlash','','class="fx"')+
  doorArt()+g(windshield+lamp+counter+hit(1066,338,148,291)+hit(1091,266,106,77),'',act('horn')))
}
function doorArt(){
 const panel=(x,i)=>group('fold'+i,rect(x,341,53,326,8,rimColor)+rect(x+3,345,47,316,6,'@gold')+
  rect(x+7,354,39,268,15,rimColor)+rect(x+11,359,31,257,12,'@cab')+path(`M${x+11} 462l31 -33v35l-31 33Z`,'#ffffff',opacity(.33))+
  rect(x+3,499,47,30,0,P.red)+rect(x+13,502,27,4,2,'#b65240'));
 return rect(944,340,118,328,18,'#3b4f59')+
 clipped('doorClip',rect(950,346,106,316,0,'@door')+rect(950,346,102,211,0,'#86abb3')+
  rect(949,368,42,113,14,'#e7f0dd')+rect(1007,368,49,113,13,'#deeede')+
  path('M950 431Q1012 457 1059 445V483H950Z','#b7d0bc',opacity(.83))+
  path('M1032 582L1049 582V460Q1037 450 1006 457Q993 460 997 479L1007 542Q1008 559 1032 559Z','#47636d')+
  line('M955 491Q971 491 971 508V595','#d5d9c6',5)+line('M958 493Q974 493 974 508V595','#5c7780',2)+
  repeat(3,i=>rect(950,589+i*27,110,28,0,i%2?'#819499':'#94a6a8')+rect(950,588+i*27,110,5,1,'#e6e6d5'))+
  panel(950,0)+panel(1003,1))
}
class BusView{
 constructor(){
  $('busStage').innerHTML=group('exhaust')+
    path('M244 723Q277 700 393 700H1098Q1191 699 1221 720Q1236 733 1177 734H270Q222 734 244 723','#526971',opacity(.38))+
    e(418,723,92,14,'@softShadow')+e(860,723,92,14,'@softShadow')+
    group('suspension',bodyArt())+wheel(0)+wheel(1);
  this.offset=0;this.scale=1;this.angle=0;this.hop=0;this.open(1);
 }
 position(p=0){
  this.scale=mix(1,.653,p);this.offset=-129*p;this.drop=147*p;
  tf($('busStage'),tr(this.offset,this.drop,this.scale));
 }
 global(x,y){return [this.offset+x*this.scale,this.drop+y*this.scale]}
 coords(i){return [345+130*(i%5),this.capacity===5?459:(i<5?397:526)]}
 build(capacity){
  this.capacity=capacity;this.values=Array.from({length:capacity},()=>null);this.rigs=[];
  $('rowTrim').innerHTML=capacity===5?rect(284,383,642,153,31,'#f1b235')+
   line('M306 373H905M306 558H905','#fbc95e',4)+repeat(5,i=>c(345+i*130,583,5,'#e29f33')):'';
  $('seats').innerHTML=repeat(capacity,i=>{
   const [x,y]=this.coords(i);
   return g(rect(-57,-55,114,115,19,'#cc892d')+
    rect(-57,-57,114,114,19,rimColor)+rect(-52,-52,104,104,14,'@glass')+
    clipped('port',path('M-55 31L28 -54H50L-55 54ZM-46 54L54 -46V-33L-32 54Z',white,opacity(.45))+
    group('occupant'+i)+path('M-52 -52H52V-46H-52Z','#4b899f',opacity(.1))+
    rect(-52,49,104,3,1,'#649ca7',opacity(.3)))+
    group('hint'+i,rect(-54,-54,108,108,16,'none',stroke('#fff8c7',5))+
     rect(-58,-58,116,116,20,'none',stroke('#ffce4e',3)),'opacity="0"')+
    hit(-64,-63,128,126,15),tr(x,y),`id="seat${i}" ${act('seat',i)}`)
  });$('rowFlash').innerHTML='';
 }
 render(values,animate=true){
  if(values.length>this.capacity||new Set(values).size!==values.length)throw Error('Seat error');
  for(let i=0;i<this.capacity;i++){
   const next=values[i]||null;if(this.values[i]===next)continue;
   this.values[i]=next;const box=$('occupant'+i);box.replaceChildren();tf(box,tr(0));
   this.rigs[i]=next?attachAnimal(box,next,'bust'):null;
   if(next&&animate)bounce(box,0,43,.14,370)
  }
  $('count').innerHTML=number(values.length,1145,303.5,30);
  if(animate)bounce($('counter'),1145,304,.29,480);
  if(Number($('count').firstElementChild.dataset.number)!==this.values.filter(Boolean).length)throw Error('Counter error')
 }
 anchor(){
  const y=this.coords(0)[1],el=$('rowFlash');
  el.innerHTML=rect(280,y-64,650,128,25,'none',stroke('#ffe676',11))+rect(280,y-64,650,128,25,'none',stroke(cream,4))+
   repeat(6,i=>spark(280+130*i,y-59,14,'#fff9ce')+spark(280+130*i,y+61,12));
  tween(600,p=>attr(el,'opacity',sin(p*PI)**.6),()=>el.replaceChildren())
 }
 open(p){this.door=p;tf($('fold0'),pivot(950,346,0,1-.75*p,1));tf($('fold1'),pivot(1056,346,0,1-.72*p,1))}
 roll(degrees,y=0){
  this.angle=degrees;for(let i=0;i<2;i++)tf($('axle'+i),tr(0,0,1,1,degrees%360));
  this.y=y;this.suspend()
 }
 suspend(){tf($('suspension'),tr(0,this.y+this.hop))}
 honk(){
  if(time-(this.lastHonk??-10000)<510)return;
  this.lastHonk=time;sound.horn();
  tween(620,p=>{let k=sin(p*PI*2)**2*(1-p*.5);this.hop=sin(p*TAU*2)*6*(1-p);this.suspend();
   tf($('hat'),pivot(1146,458,18*k,1,1,0,-12*k));attr($('beamCone'),'opacity',k)})
 }
 wheel(i){
  const hub=$('hub'+i),tire=$('tire'+i);
  if(tire._anim)tire._anim.cancel=true;
  sound.boing();
  tire._anim=tween(740,p=>{let v=.22*sin(p*TAU*2)*(1-p)**2;
   tf(tire,pivot(0,56,0,1+v,1-v));tf(hub,tr(0,0,1,1,360*out(p)))})
 }
}
const bus=new BusView();
/* All control faces and markings are geometry, including the digits. */
const resetArrow=(color=teal)=>line('M16 -9A20 20 0 1 0 19 7',color,6)+path('M20 -21L21 -5L5 -6Z',color,stroke(color,3));
const pawMark=(f=teal)=>path('M-18 14Q-19 9 -11 2Q0 -9 10 1C24 16 17 24 7 21Q0 18 -7 21Q-16 23 -18 14',f)+
 pair(e(-8,-13,5.7,8.3,f,rot(-15,-8,-13))+e(-21,-2,5.4,7.8,f,rot(-34,-21,-2)));
const speaker=path('M-22 -8H-14L-2 -18Q1 -20 1 -16V16Q1 20 -2 18L-14 8H-22Z',teal)+
 group('volume',line('M9 -10Q17 0 9 10M16 -16Q30 0 16 16',teal,4.2))+
 group('quiet',line('M10 -7L23 7M23 -7L10 7',teal,4.5),'class="hidden"');
const hudIcon=(kind,x,icon)=>g(g(c(0,3,42,'#527367',opacity(.24))+c(0,0,40.5,'@button',stroke(teal,3.5)+' class="rim"')+icon+
 c(0,0,46,'transparent','class="hit"'),'','class="hud-face"'),tr(x,0),act(kind)+' class="hud" id="'+kind+'Button"');
const miniBus=(f,glass)=>path('M-21 -9Q-21 -15 -15 -15H12Q18 -15 20 -7L23 0V8H-21Z',f)+
 repeat(3,i=>rect(-18+i*9,-12,7,9,1.7,glass))+path('M10 -12H14Q17 -12 19 -3H10Z',glass)+
 pair(c(-12,8,5.3,glass)+c(-12,8,4,f));
function pips(n,x,y,r,f,space=3){
 return repeat(n,i=>c(x+(i-(n-1)*.5)*r*space,y,r,f))
}
function spinner(){
 const disc=['#fac4ac','#b9dcb2','#a8d9d9'].map((f,i)=>g(path('M0 0V-80A80 80 0 0 1 69.282 40Z',f,stroke('#fff6e4',3.3)),tr(0,0,1,1,i*120))).join('')+
  c(-38,-22,7.2,teal)+c(28,-32,7,teal)+c(46,-15,7,teal)+c(0,34,7,teal)+pips(2,0,54,7,teal,3.35)+
  repeat(3,i=>g(c(0,-81,4.7,'#fff5dc'),tr(0,0,1,1,i*120)))+
  c(0,2,11,'#c9b992')+c(0,0,10.5,'#fff9e7')+c(-1,-1,4,'#f1cc7b');
 return group('spinnerPulse',c(0,5,90,'#678779',opacity(.21))+c(0,0,89,'@button',stroke(teal,3.5))+
   group('rotor',disc)+group('pointer',
   path('M-17 -95Q-21 -106 -12 -109H12Q21 -106 17 -95L4 -66Q0 -60 -4 -66Z','#bc6343')+
   path('M-16 -98Q-20 -108 -11 -111H11Q20 -108 16 -98L4 -70Q0 -64 -4 -70Z','@coral',stroke('#fbf2d8',2))+
   c(0,-97,6.5,'#ea6049')+c(0,-98,4.5,'#fff2ce'))+
   c(0,0,97,'transparent','class="hit"'),act('spin'))
}
const routeX=i=>-438+125.15*i;
function track(){
 return line('M-438 0H438','#c8bfa9',5)+line('M-438 0H438',teal,5,'id="progress" pathLength="7" stroke-dasharray="0 8"')+
  repeat(8,i=>g(group('dot'+i)+hit(-43,-30,86,73,25),tr(routeX(i),0),act('dot',i)))+
  group('marker',path('M0 -17L-14 -34C-31 -59 -1 -75 15 -58Q25 -44 13 -33Z','#375d64')+c(0,-46,16.5,'@gold')+group('currentMark')+
   g(miniBus(teal,cream),tr(0,34,1.08))+
   c(0,0,14,'#fff6dd',stroke(teal,4)),'class="decoration"')
}
function signFace(plus,left){
 const green=plus||left===0,f=green?'#358465':'#c26635';
 return c(0,0,59,f)+c(0,-1,56,green?'@green':'@orange')+
   c(0,-1,49,'none',stroke(cream,3.4))+
   (left?number((plus?'+':'-')+left,0,-9,38)+group('signPips',pips(left,0,25,6,cream,3.24)):
    g(miniBus(cream,'#4ca376'),tr(-1,1,1.53)))+
   c(0,0,72,'transparent','class="hit"')
}
class Controls{
 constructor(){
  $('controls').innerHTML=group('spinner',group('invitation',c(0,0,96,'none',stroke('#fff7cf',4))+spark(98,-49,12,'#ffe090')+spark(-81,78,10,'#fffdf4')+spark(78,80,14,'#ffce63'),'class="decoration"')+spinner())+
   group('hud',hudIcon('sound',-309,speaker)+hudIcon('grid',-206,group('capacityIcon'))+
    hudIcon('gallery',-103,pawMark())+hudIcon('reset',0,resetArrow()+c(0,0,40,'none',stroke('#eb8759',6)+' id="resetRing" opacity="0" pathLength="1" stroke-dasharray="0 2" transform="rotate(-90)"')));
  $('route').innerHTML=track();
  $('signStage').innerHTML=group('signRoot',
    e(0,334,29,6,'#73634a',opacity(.22))+
    group('signSpring',rect(-7,33,14,301,5,'#426e65')+rect(-4,41,8,291,3,'#a8c8ab')+
     hit(-28,0,56,338)+group('face')) ,act('sign'));
  this.sign(0,0);this.moveSign(0);this.angle=0
 }
 capacity(n){
  $('capacityIcon').innerHTML=repeat(n,i=>rect(-28+11.55*(i%5),(n===5?-5:i<5?-11:1.5),9.1,9.5,1.25,i<5?teal:'none',stroke(teal,i<5?.5:1.7)))
 }
 sound(){vis($('quiet'),sound.muted);vis($('volume'),!sound.muted)}
 route(stops){
  for(let i=0;i<8;i++){
   $('dot'+i).innerHTML=i===0?c(0,0,12,teal):i===7?c(0,0,12,'#b9b79d')+
     line('M0 0V-36',teal,3.6)+path('M2 -35Q13 -40 25 -33L19 -26L25 -20Q13 -26 2 -20Z','#64a675'):
     c(0,0,18,stops[i]?'@green':'@orange',stroke(stops[i]?'#378768':'#d2723c',2.8))+number(stops[i]?'+':'-',0,0,22,cream,8)
  }
 }
 marker(pos){
  this.pos=pos;tf($('marker'),tr(routeX(pos)));
  attr($('progress'),'stroke-dasharray',`${Math.max(0,pos)} 8`);
  const marker=$('marker').children[1],n=Math.round(pos);
  const symbol=n===0||n===7?'*':game.stops[n]?'+':'-';
  if(this.mark!==symbol){
   this.mark=symbol;
   $('currentMark').innerHTML=symbol==='*'?star(0,-46,9.5,cream):number(symbol,0,-46,24,cream,7.9)
  }
  attr(marker,'fill',pos===0||pos===7?'url(#gold)':(game.stops[Math.round(pos)]?'url(#green)':'url(#orange)'))
 }
 sign(plus,left,flip=false){
  let done=false;const show=()=>{$('face').innerHTML=signFace(plus,left)};
  if(flip)tween(320,p=>{if(p>=.5&&!done){show();done=true}tf($('face'),tr(0,0,Math.max(.05,abs(cos(PI*p))),1))});
  else{show();tf($('face'),tr(0))}

 }
 moveSign(dx){tf($('signStage'),tr(1320+dx,431));this.signX=1320+dx}
 wobble(){
  if(this.wiggle)this.wiggle.cancel=true;
  sound.sign();
  this.wiggle=tween(730,p=>{
   const k=sin(TAU*p*2.5)*(1-p)**2;
   tf($('signSpring'),pivot(0,332,5*k));
   if($('signPips'))tf($('signPips'),pivot(0,25,11*k,1,1,0,9*k))
  });
  for(let i=0;i<3;i++)particle($('effects'),note(0,0,1,i*24,P.minus),this.signX,381,(i-1)*74,-50-i*11,660,28,i*80)
 }
 spin(n,complete){
  const target=[0,60,300,180][n],start=this.angle;
  const travel=720+((target-start)%360+360)%360;
  let boundary=Math.floor(start/120),deflect=-99;
  tween(1540,p=>{
   const angle=start+travel*(1-(1-p)**2.46);
   if(Math.floor(angle/120)>boundary){boundary=Math.floor(angle/120);sound.click();deflect=p}
   const swing=clamp((p-deflect)*12);
   tf($('pointer'),pivot(0,-98,-27*sin(swing*PI*1.25)*(1-swing)));
   tf($('rotor'),tr(0,0,1,1,angle))
  },()=>{
   this.angle=target;tf($('pointer'),tr(0));
   sound.marimba(n+2,0,.76);bounce($('spinnerPulse'),0,0,.085);later(230,complete)
  })
 }
}
const controls=new Controls();
/* All transactions run on the stage clock. A new trip invalidates pending jobs.
   A modal only advances the UI clock, including its animal performances. */
const IDLE_SPIN='IDLE_SPIN',SPINNING='SPINNING',DRIVING='DRIVING',STOP_PLUS='STOP_PLUS',STOP_MINUS='STOP_MINUS',ARRIVE_COUNTING='ARRIVE_COUNTING',FINALE_PARTY='FINALE_PARTY';
function stopMath(plus,total,capacity,draw){
 if(total===0)plus=true;else if(total===capacity)plus=false;
 return {plus,k:Math.min(draw,plus?capacity-total:total)}
}
const curbSpots=n=>n===1?[1430]:n===2?[1209,1436]:[1170,1339,1502];
function footprint(){
 const print=e(-10,0,8,13,'#fff9de',stroke('#73877d',2)+' stroke-dasharray="4 4"')+
   repeat(3,i=>c(-15+i*5,-16-2*sin(i*PI/2),2.3,'#70837b'));
 return g(e(0,0,48,23,'#fff8e2',stroke('#f9efd6',3.5)+' stroke-dasharray="6 7" opacity=".78"')+g(print,tr(0,3,1,1,-12))+mirror(g(print,tr(0,1,1,1,-12))))
}
class GameController{
 constructor(){this.state=IDLE_SPIN;this.capacity=10;this.busy=false}
 set(next){this.state=next;attr(scene,'data-state',next)}
 reset(cap=this.capacity){
  epoch++;jobs=[];this.busy=false;this.set(IDLE_SPIN);this.capacity=cap;attr($('spinner'),'opacity',1);
  this.stop=0;this.stops=[null,true,false,true,false,true,false,null];this.remaining=0;
  this.parade=[];this.finalTotal=0;this.queue=[];this.waiting=[];
  const deck=shuffle(CAST);
  this.deck=deck.slice(0,10);this.onboard=this.deck.slice(0,2);this.reserve=deck[10];
  this.drawPile=this.deck.slice(2);this.recycled=[];
  for(const id of ['curb','flight','effects','guide','parkBack','parkAnimals','win','exhaust'])$(id).replaceChildren();
  for(const id of ['spinner','signStage','route','busStage'])vis($(id),true);
  for(const id of ['signSpring','counter','hat','rotor','spinnerPulse','pointer','hub0','hub1','tire0','tire1'])tf($(id),tr(0));
  for(const el of $('world').querySelectorAll('.canopy,.puff'))el.removeAttribute('transform');
  for(const el of $('world').querySelectorAll('.fx'))el.remove();
  for(let i=0;i<8;i++)tf($('dot'+i),tr(0));
  attr($('lateSky'),'opacity',world.afternoon);tf($('rays'),tr(0));attr($('beamCone'),'opacity',0);
  bus.hop=0;bus.position(0);bus.roll(0);bus.open(1);bus.build(cap);bus.lastHonk=-10000;
  sound.engine(false);world.scroll(0);world.park(0);
  controls.angle=0;controls.capacity(cap);controls.sound();controls.route(this.stops);controls.marker(0);
  controls.moveSign(0);controls.sign(true,0);this.render(false);this.hints();
  attr(scene,'data-capacity',cap)
 }
 get total(){return this.onboard.length}
 render(animated=true){
  const passengers=this.onboard.concat(this.queue);
  if(this.total<0||this.total>this.capacity||new Set(passengers).size!==passengers.length||passengers.some(id=>!CAST.includes(id)))throw Error('Trip invariant');
  bus.render(this.onboard,animated)
 }
 hints(){
  this.lit=[];
  for(let i=0;i<this.capacity;i++){
   const active=!this.busy&&((this.state===STOP_PLUS&&i===this.total)||
     ((this.state===STOP_MINUS||this.state===ARRIVE_COUNTING)&&i<this.total));
   attr($('hint'+i),'opacity',active?1:0);if(active)this.lit.push($('hint'+i))
  }
  vis($('invitation'),this.state===IDLE_SPIN);
  $('guide').replaceChildren();
  if(this.state===STOP_PLUS&&!this.busy&&this.queue.length){
   const [x,y]=bus.coords(this.total),q=curbSpots(this.queue.length)[0];
   const d=`M${q-45} 652Q1080 663 1004 608Q${(1004+x)/2} ${y+204} ${x+12} ${y+11}`;
   $('guide').innerHTML=line(d,'#bd8839',7.5,'stroke-dasharray="12 13" opacity=".22"')+
   line(d,'#fff9df',5.4,'id="march" stroke-dasharray="12 13"')+g(path('M-12 -11L19 0L-12 11L-7 0Z',cream),tr(x+9,y+11,1,1,-126))
  }
 }
 animateHints(t){
  const k=sin(t*.0053),idle=this.state===IDLE_SPIN;
  for(const el of this.lit)attr(el,'opacity',.7+.29*k);
  if(idle){
   attr($('invitation'),'opacity',.71+.28*k);tf($('invitation'),tr(0,0,1.01+.022*k));
   if(!jobs.includes($('spinnerPulse')._anim))tf($('spinnerPulse'),tr(0,0,1+.017*k))
  }
  if($('march'))attr($('march'),'stroke-dashoffset',(t*.044)%25);
  if(this.state===FINALE_PARTY&&$('againPulse')){
   tf($('againPulse'),tr(0,0,1+.033*k));
   tf($('prizeFloat'),tr(0,6*sin(t*.003)))
  }
 }
 spin(){
  if(this.state!==IDLE_SPIN||this.busy)return;
  this.set(SPINNING);this.hints();
  const steps=1+Math.floor(Math.random()*3),target=Math.min(7,this.stop+steps);
  controls.spin(steps,()=>this.drive(target))
 }
 drive(target){
  this.set(DRIVING);this.hints();sound.door();
  const from=this.stop,span=target-from,start=world.position,angle=bus.angle;
  const final=target===7,totalDistance=1720*span,duration=1480+395*span;
  const answer=stopMath(this.stops[target],this.total,this.capacity,1+Math.floor(Math.random()*3));
  tween(350,p=>bus.open(1-ease(p)),()=>{
   sound.engine(true);let swapped=false,lastPuff=-1000;
   tween(duration,p=>{
    const progress=ease(p),velocity=sin(p*PI),distance=totalDistance*progress;
    world.scroll(start+distance);controls.marker(from+progress*span);
    bus.roll(angle+distance*180/(57*PI),velocity*(3*sin(p*TAU*7)+1.6*sin(p*TAU*13)));
    if(velocity>.22&&time-lastPuff>207){
     lastPuff=time;particle($('exhaust'),g(c(0,0,15,'#fff8e1')+c(14,-6,10,'#fffae8'),'',opacity(.58)),250,659,-rand(96,191),-41,716,-22)
    }
    if(progress<.5)controls.moveSign(-progress*2*(1700+layout.dx));
    else if(!final){
     if(!swapped){swapped=true;controls.sign(this.stops[target],answer.k)}
     controls.moveSign((1-progress)*2*(1700+layout.dx))
    }else vis($('signStage'),false);
    if(final){
     const k=ease(clamp((progress-.33)/.67));world.park(k,this.total>5);bus.position(k);
     attr($('spinner'),'opacity',1-k)
    }
   },()=>{
    this.stop=target;controls.marker(target);sound.engine(false);sound.door();
    bus.roll(bus.angle%360);attr($('spinner'),'opacity',1);
    if(final)vis($('spinner'),false);
    const flip=!final&&this.stops[target]!==answer.plus;
    if(flip){this.stops[target]=answer.plus;controls.route(this.stops);controls.marker(target);controls.sign(answer.plus,answer.k,true)}
    tween(360,p=>bus.open(ease(p)),()=>{
     if(final)this.arrive();else this.station(answer.plus,answer.k)
    })
   })
  })
 }
 draw(){
  let id=this.drawPile.shift();
  if(id===undefined)id=this.recycled.shift();
  if(id===undefined){id=this.reserve;this.reserve=null}
  if(!id||this.onboard.includes(id)||this.queue.includes(id))throw Error('Passenger draw');
  return id
 }
 station(plus,k){
  this.set(plus?STOP_PLUS:STOP_MINUS);this.remaining=k;this.queue=[];
  if(plus)for(let i=0;i<k;i++)this.queue.push(this.draw());
  this.drawCurb(true);this.hints();controls.wobble()
 }
 drawCurb(first=false){
  $('curb').replaceChildren();this.waiting=[];
  if(this.remaining<=0){controls.sign(true,0);return}
  const xs=curbSpots(this.remaining),plus=this.state===STOP_PLUS;
  controls.sign(plus,this.remaining);
  if(plus&&this.queue.length!==this.remaining)throw Error('Waiting count');
  xs.forEach((x,i)=>{
   if(plus){
    const id=this.queue[i],s=this.remaining===3?.98:1.15;
    const holder=add($('curb'),g(e(0,0,60,10,'#986d48',opacity(.21))+g('','','class="friend"')+hit(-82,-220,164,227,34),tr(x,777,s),act('wait',i)));
    const rig=attachAnimal(holder.querySelector('.friend'),id,'full',{ticket:true});
    this.waiting.push({holder,rig,x,s});
    if(first)tf(holder,tr(x,777,0));
    if(first)tween(400,p=>tf(holder,tr(x,777-14*sin(p*PI),s*pop(p))),null,i*65)
   }else{
    const h=add($('curb'),g(footprint(),tr(x,774)));
    if(first)bounce(h.firstElementChild,0,0,.23,450)
   }
  })
 }
 seat(index){
  if(this.busy)return;
  if(index>=this.total){if(this.state===STOP_PLUS&&index===this.total)this.board(0);return}
  if(this.state===STOP_MINUS||this.state===ARRIVE_COUNTING)this.depart(index);
  else playAnimalSignature(this.onboard[index],bus.rigs[index])
 }
 board(i){
  if(this.state!==STOP_PLUS||this.busy||!this.waiting[i])return;
  this.busy=true;this.hints();
  const {holder,x,s}=this.waiting[i],id=this.queue[i];
  holder.remove();const [tx,ty]=bus.coords(this.total);
  const fly=add($('flight'),g());const rig=attachAnimal(fly,id,'full',{ticket:true});
  rig.wave=1;
  sound.tone(345,.29,.065,0,'sine',610);
  tween(470,p=>{
   let k=ease(p);tf(fly,tr(mix(x,1003,k),mix(777,643,k)-137*sin(PI*p),mix(s,.64,k),mix(s,.64,k),-7*sin(p*PI)))
  },()=>{const pass=fly.querySelector('[data-part="pass"]');if(pass)pass.remove();
   tween(455,p=>{
    let k=ease(p);tf(fly,tr(mix(1003,tx,k),mix(643,ty+52,k)-65*sin(p*PI),mix(.64,.49,k)));
    attr(fly,'opacity',clamp((1-p)*6))
   },()=>{
    fly.remove();this.queue.splice(i,1);this.onboard.push(id);this.remaining--;
    this.render();sound.marimba(this.total);burst(tx,ty,5);if(this.total===5)bus.anchor();this.afterMove()
   })
  })
 }
 afterMove(){
  this.busy=false;
  if(this.remaining===0){
   this.set(IDLE_SPIN);bounce($('spinnerPulse'),0,0,.14,570)
  }
  this.drawCurb();this.hints()
 }
 depart(index){
  if(this.busy||index<0||index>=this.total)return;
  const end=this.state===ARRIVE_COUNTING,id=this.onboard[index],[sx,sy]=bus.global(...bus.coords(index));
  const [doorX,doorY]=bus.global(1003,649);
  const to=end?this.parkSpot(this.parade.length):{x:curbSpots(this.remaining)[0],y:776,s:1.03};
  this.busy=true;this.hints();this.onboard.splice(index,1);this.render();
  if(!end){
   this.remaining--;sound.marimba(this.total);
   if(this.reserve){this.drawPile.unshift(this.reserve);this.reserve=null}
   this.recycled.push(id);this.drawCurb()
  }
  const fly=add($('flight'),g());const rig=attachAnimal(fly,id);rig.wave=1;
  const size=bus.scale*.52;
  tween(370,p=>{
   let k=ease(p);tf(fly,tr(mix(sx,doorX,k),mix(sy+54*bus.scale,doorY,k)-65*sin(PI*p),size*(1+.22*k)))
  },()=>{
   tween(end?600:480,p=>{
    let k=ease(p),s=mix(1.22*size,to.s,k);tf(fly,tr(mix(doorX,to.x,k),mix(doorY,to.y,k)-130*sin(PI*p),s,s,7*sin(PI*p)))
   },()=>{
    if(end){fly.remove();this.placeAtPark(id,to);return}
    later(375,()=>{
     rig.walk=1;
     tween(1070,p=>tf(fly,tr(mix(to.x,1790+layout.dx,p),to.y-6*abs(sin(PI*5*p)),to.s)),()=>fly.remove())
    });
    this.afterMove()
   })
  })
 }
 arrive(){
  this.finalTotal=this.total;this.parade=[];this.set(ARRIVE_COUNTING);this.hints();
  if(!this.total){
   this.busy=true;
   tween(750,p=>{bus.hop=-27*abs(sin(TAU*p))*(1-p);bus.suspend()},()=>this.party())
  }
 }
 parkSpot(i){
  let n=this.finalTotal,rows=n>5?2:1,cols=rows===1?n:Math.ceil(n/2);
  const r=i>=cols?1:0,count=r?n-cols:cols,dist=Math.min(195,820/count);
  return {x:1131+((i%cols)-(count-1)/2)*dist,y:rows===1?637:475+253*r,s:rows===1?Math.min(1.2,dist/165):.802}
 }
 placeAtPark(id,{x,y,s}){
  const n=this.parade.length+1,spot=add($('parkAnimals'),g(e(0,0,65,9,'#6f874b',opacity(.29))+g('','','class="companion"')+
   g(star(0,0,33,'#ca8a39')+star(0,-2,30,'@badge')+number(n,0,-1,23,'#69492c',7),tr(0,24), 'class="stone"')+
   hit(-79,-190,158,242,23),tr(x,y),act('parkFriend',n-1)));
  const rig=attachAnimal(spot.querySelector('.companion'),id);tf(rig.node,tr(0,0,s));
  this.parade.push(rig);sound.marimba(n);burst(x,y+24);bounce(spot.querySelector('.companion'),0,0,.18);
  this.busy=false;this.hints();if(!this.total){this.busy=true;later(450,()=>this.party())}
 }
 party(){
  this.set(FINALE_PARTY);this.busy=false;this.hints();
  const prize=group('prizeFloat',star(0,0,125,'#d99534')+star(0,-6,123,'@badge')+
   c(0,0,68,'#fff5d0')+c(0,0,63,'none',stroke('#efa93e',3))+
   number(this.finalTotal,0,0,this.finalTotal===10?74:86,P.panel,7.6)+spark(-110,-74,21)+spark(112,-86,16)+spark(89,91,15));
  const again=g(group('againPulse',c(0,6,65,'#236a58')+c(0,0,65,'@mint',stroke('#fff8dd',6))+
   line('M-43 -25Q-10 -67 35 -36','#c7f3ce',4,opacity(.74))+g(resetArrow(cream),tr(0,0,1.72))+
   c(0,0,81,'transparent','class="hit"')),tr(366,733),act('again'));
  $('win').innerHTML=group('award',prize)+again;
  sound.fanfare();
  tween(620,p=>tf($('award'),tr(779,167,pop(p))));
  this.parade.forEach(r=>{playAnimalSignature(r.id,r,true);
   const parent=r.node.parentNode;
   tween(815,p=>tf(parent,tr(0,-34*abs(sin(TAU*p))*(1-p*.38))))
  });
  for(let i=0;i<99;i++){
   const col=['#ee8568','#ffce57','#62b594','#84bed6','#fff4cc','#e79eae'][i%6];
   const art=i%6?rect(-5,-9,10,18,2,col):star(0,0,11,col);
   const x=rand(-layout.dx,1600+layout.dx);
   particle($('effects'),art,x,rand(-140,-8),rand(-151,151),rand(319,562),rand(1910,3310),rand(-570,570),rand(0,825),false,610)
  }
 }
}
const game=new GameController();
class ShowcaseModal{
 open(){
  if(paused)return;
  this.previous=game.state;paused=true;game.set('SHOWCASE_MODAL');sound.engine(false);cancelHold();
  this.members=[];
  $('showcase').innerHTML=rect(-5500,-5500,12600,11900,0,'#264953',opacity(.37))+
   group('postcard',rect(46,40,1508,837,50,'#365452',opacity(.16))+
    rect(46,32,1508,834,50,'@card',stroke('#fffaf0',6))+
    group('galleryArt')+
    g(c(0,4,35,'#d6cfae')+c(0,0,35,'#fffdf4',stroke(teal,3))+
     line('M-12 -12L12 12M-12 12L12 -12',teal,6.3)+hit(-46,-46,92,92,32),tr(1496,90),act('close')));
  CAST.forEach((id,i)=>{
   const upper=i<6, x=upper?204+i*238:310+(i-6)*245,y=upper?451:808;
   const size=(id==='elephant'||id==='koala'?1.42:id==='bunny'?1.57:1.54);
   const cell=add($('galleryArt'),g(e(0,0,77,9,'@softShadow')+g('','','class="doll"')+
    hit(-116,-337,232,346,25),tr(x,y),act('animal',i)));
   const rig=attachAnimal(cell.querySelector('.doll'),id,'full',{ui:true});tf(rig.node,tr(0,0,size));
   this.members.push(rig)
  });
  for(const el of scene.children)if(el.id&&el.id!=='showcase')el.setAttribute('aria-hidden','true');
  tween(260,p=>tf($('postcard'),pivot(800,450,0,.9+.1*pop(p))),null,0,true);
  sound.marimba(5,0,.41);sound.marimba(8,.1,.42)
 }
 close(){
  if(!paused)return;
  $('showcase').replaceChildren();this.members=[];paused=false;game.set(this.previous);jobs=jobs.filter(j=>!j.ui);
  for(const el of scene.children)el.removeAttribute('aria-hidden');
  if(game.state===DRIVING&&bus.door===0)sound.engine(true)
 }
}
const gallery=new ShowcaseModal();
let hold=null;
function cancelHold(){
 hold=null;attr($('resetRing'),'opacity',0);attr($('resetRing'),'stroke-dasharray','0 2')
}
function handle(el,event){
 if(!el)return;
 const {act:kind,index}=el.dataset,i=Number(index);
 if(paused){
  if(kind==='close')gallery.close();
  if(kind==='animal'){const member=gallery.members[i];playAnimalSignature(member.id,member)}
  return
 }
 switch(kind){
  case 'sound':sound.toggle();controls.sound();if(!sound.muted)sound.marimba(5,0,.55);break;
  case 'grid':cancelHold();game.reset(game.capacity===10?5:10);sound.marimba(game.capacity,0,.62);break;
  case 'reset':
   if(!hold){attr($('resetRing'),'opacity',1);hold={start:performance.now(),pointer:event.pointerId,el};sound.click()}break;
  case 'gallery':gallery.open();break;
  case 'spin':game.spin();break;
  case 'wait':game.board(i);break;
  case 'seat':game.seat(i);break;
  case 'again':if(game.state===FINALE_PARTY){game.reset();sound.marimba(2)}break;
  case 'parkFriend':{let r=game.parade[i];if(r)playAnimalSignature(r.id,r);break}
  case 'horn':bus.honk();break;
  case 'wheel':bus.wheel(i);break;
  case 'sign':controls.wobble();break;
  case 'cloud':case 'tree':world.play(el,kind);break;
  case 'sun':world.sun();break;
  case 'dot':sound.marimba(i+1);bounce($('dot'+i),0,0,.55);break
 }
}
scene.addEventListener('pointerdown',ev=>{
 if(ev.button!==0)return;ev.preventDefault();sound.unlock();
 const el=ev.target.closest('[data-act]');
 if(hold&&ev.pointerId!==hold.pointer)return;
 handle(el,ev)
});
scene.addEventListener('pointermove',ev=>{
 if(hold&&hold.pointer===ev.pointerId){
  const r=hold.el.getBoundingClientRect();
  if(ev.clientX<r.left-9||ev.clientX>r.right+9||ev.clientY<r.top-9||ev.clientY>r.bottom+9)cancelHold()
 }
});
function finishHold(){
 cancelHold();game.reset();sound.marimba(1);sound.marimba(5,.13)
}
for(const type of ['pointercancel','pointerup'])window.addEventListener(type,ev=>{
 if(!hold||hold.pointer!==ev.pointerId)return;
 if(type==='pointerup'&&performance.now()-hold.start>=800)finishHold();
 else cancelHold()
});
window.addEventListener('blur',cancelHold);
scene.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',ev=>{
 if(ev.repeat)return;
 if(ev.key==='Escape'){gallery.close();return}
 if(ev.key==='Tab'&&paused){
  const buttons=[...$('showcase').querySelectorAll('[data-act]')];
  let i=buttons.indexOf(document.activeElement);ev.preventDefault();
  buttons[(i+(ev.shiftKey?-1:1)+buttons.length)%buttons.length].focus();return
 }
 if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();sound.unlock();handle(document.activeElement.closest('[data-act]')||$('spinnerPulse'),ev)}
});
window.addEventListener('keyup',ev=>{if(hold&&(ev.key===' '||ev.key==='Enter'))cancelHold()});
function resize(){
 const w=scene.clientWidth,h=scene.clientHeight,s=Math.min(w/1600,h/900);
 if(s<=0)return;
 const dx=layout.dx=Math.max(0,(w/s-1600)/2),dy=layout.dy=Math.max(0,(h/s-900)/2);
 world.syncTiles();
 const yOffset=Math.min(420,dy*.59), uiScale=1+Math.min(.46,dy/715),xOffset=Math.min(245,dx*.7);
 tf($('spinner'),tr(131-xOffset+(uiScale-1)*106,135-yOffset+(uiScale-1)*111,uiScale));
 tf($('hud'),tr(1517+xOffset-(uiScale-1)*53,82-yOffset+(uiScale-1)*55,uiScale));
 const trackScale=Math.min(1.44,1+dy/1470+Math.min(.1,dx/1630));
 tf($('route'),tr(800,Math.min(845+Math.min(413,dy*.69),900+dy-trackScale*52),trackScale));
 tf($('borderLeft'),tr(42-dx,903+dy,1+Math.min(.8,dy/830)));
 tf($('borderRight'),tr(1558+dx,903+dy,1+Math.min(.8,dy/830)))
}
let lastStamp=0,lastRig=-1000;
function frame(now){
 const dt=lastStamp?clamp(now-lastStamp,0,355):0;lastStamp=now;
 uiTime+=dt;if(!paused)time+=dt;
 if(hold){
  const k=clamp((now-hold.start)/800);attr($('resetRing'),'stroke-dasharray',k+' 2');
  if(k>=1)finishHold()
 }
 tickJobs();
 if(!paused)game.animateHints(time);
 if(uiTime-lastRig>=31){updateAnimalIdle(time);lastRig=uiTime}
 requestAnimationFrame(frame)
}
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
 cancelHold();lastStamp=0;
 if(!sound.ctx)return;
 if(document.hidden)sound.ctx.suspend().catch(()=>{});
 else sound.ctx.resume().catch(()=>{})
});
resize();game.reset();requestAnimationFrame(frame);
