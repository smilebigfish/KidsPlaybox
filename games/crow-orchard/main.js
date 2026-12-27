'use strict';
const CONFIG={
  trees:[[185,268],[464,268],[185,641],[464,641]],
  branches:[[-9,-64],[62,-20],[-62,1],[13,39]],
  fruitNames:['紅蘋果','黃梨子','青蘋果','紫李子'],
  faces:['紅色','黃色','綠色','紫色','果籃','小烏鴉'],
  basket:[850,652], tray:[850,282],
  slots:[[-40,-113],[-96,-92],[-113,-35],[-39,-35]],
  stones:[[1201,775],[1320,700],[1422,601],[1412,479],[1305,393],[1183,317]],
  perches:[[1075,862],[1146,778],[1265,704],[1368,605],[1358,482],[1250,396],[1123,318]],
  notes:[[261.63,293.66,329.63,349.23],[392,440,493.88,523.25],[587.33,659.25,698.46,783.99],[880,783.99,659.25,523.25]],
  reduced:matchMedia('(prefers-reduced-motion:reduce)').matches
};
const PALETTE={
  ink:'#5A402D', kraft:'#E7D5B6',cream:'#FAF4E6',
  faces:['#DE4B3D','#F2C541','#7DBE51','#7E58A6'],
  leaves:[['#87b362','#5E9B60','#4A8350','#376440'],['#d5c85d','#B3B24D','#99993B','#83752e'],['#badb69','#8BC25B','#70A844','#568635'],['#78b6a0','#569B8F','#3E8176','#326862']],
  fruits:[['#ff9e63','#E64E3D','#cf3829','#a12e21'],['#fff189','#F5CA45','#efb93a','#c7862e'],['#d3e969','#90CF52','#83b93a','#59852e'],['#bd92da','#8058A8','#623f89','#4e345d']],
  basket:['#E16557','#F1D057','#98C868','#9A6DB2'],
  stones:[['#F2CE64','#a06027','#c68a3f'],['#EC9C5B','#97502b','#b66540'],['#99C26D','#4b6a37','#679250'],['#78B0CE','#375c71','#4d809d'],['#A78AC4','#684b78','#7b5c90'],['#E88A84','#a04c43','#bc605f']]
};
const $=id=>document.getElementById(id), board=$('board'), NS=board.namespaceURI;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const at=(x,y,scale=1,angle=0)=>`translate(${x} ${y}) rotate(${angle}) scale(${scale})`;
const g=(t,inner,attrs='')=>`<g transform="${t}" ${attrs}>${inner}</g>`;
const path=(d,f='none',s='none',w=1,attrs='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${attrs}/>`;
const oval=(x,y,rx,ry,f,s='none',w=1,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
const circle=(x,y,r,...args)=>oval(x,y,r,r,...args);
const box=(x,y,w,h,r,f,s='none',b=1,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${b}" ${a}/>`;
const use=(id,t='',a='')=>`<use href="#${id}" transform="${t}" ${a}/>`;
const color=id=>`url(#${id})`;
const hot=(x,y,r)=>circle(x,y,r,'transparent','none',0,'class="hot"');
const tap=(id,label,action,extra='')=>`id="${id}" class="tap ${extra}" role="button" tabindex="0" aria-label="${label}" data-act="${action}"`;
const rnd=(a,b)=>a+Math.random()*(b-a);
const INK=PALETTE.ink;
function tint(hex,value){
 const num=parseInt(hex.substring(1),16);
 return '#'+[16,8,0].map(shift=>{const n=(num>>shift)&255;return Math.round(n+(value>0?255-n:n)*value).toString(16).padStart(2,'0')}).join('');
}
const slotPoint=(i,k)=>{const [x,y]=CONFIG.slots[k];return [x*(i%2?-1:1),y*(i>1?-1:1)]};
function radial(id,arr,cx=.35,cy=.25,r=.83){
 return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(arr)}</radialGradient>`
}
function stops(arr){return arr.map((c,i)=>`<stop offset="${i/(arr.length-1)}" stop-color="${c[0]==='#'?c:c[0]}" stop-opacity="${typeof c==='string'?1:c[1]}"/>`).join('')}
function linear(id,arr,x=0,y=1){return `<linearGradient id="${id}" x2="${x}" y2="${y}">${stops(arr)}</linearGradient>`}
function shadow(id,dy,blur,alpha){
 return `<filter id="${id}" x="-45%" y="-45%" width="190%" height="210%" color-interpolation-filters="sRGB"><feDropShadow dx="1" dy="${dy}" stdDeviation="${blur}" flood-color="#6e3e1c" flood-opacity="${alpha}"/></filter>`
}
const SVGDefs={
 build(){
 let s=shadow('lift',6,4,.25)+shadow('token',3,2.1,.32)+shadow('large',11,9,.28)+shadow('dieShadow',9,6,.42)+
 linear('kraft',['#f8e6c4','#E7D5B6','#CBB28E'],.23)+linear('edge',['#bc8e5c','#e6c698','#b68a5c','#966539'],1,.1)+
 linear('cream',['#fffbed','#fcf0d4','#f2dbb6'],.21)+linear('paper',['#fdf6e3','#fcf3e0','#f5e6ca'],.15)+
 linear('wood',['#ab7142','#d19a64','#a57045','#ca915f','#895329'],1,0)+
 linear('rimWood',['#f2d4a3','#D8B484','#eaca99','#c49460'],.45)+
 linear('traySide',['#B58957','#e0b480','#C69661','#9c643a'],.12)+
 linear('inset',['#865532','#b7804d','#e2b884','#eac493'])+
 radial('planks',['#f6d5a2','#e4b77e','#ae7746'],.54,.56,.7)+
 linear('ivory',['#fff9e6','#F5ECD6','#E4D3B2'],.32)+
 radial('dieTop',['#fff8e2','#faeed4','#e8d2b1'],.48,.37,.66)+
 linear('dieLeft',['#efdabb','#e2c89f','#c49f77'],.85)+
 linear('dieRight',['#c39f75','#e5c89f','#b68e67'],.35)+
 linear('dieShine',['#fffcf0','#f8e6c5','#dfbf95','#b98c5b'],.23)+
 linear('rope',['#f3d59d','#D7B07C','#B0844E','#d19c5c'],.36)+
 linear('reed',['#ad783e','#e1b478','#f4d095','#c39256','#926031'],.85,.45)+
 radial('sunny',['#fff29a','#f9d562','#F5C947','#eba23b'],.42,.28,.8)+
 linear('scarfBlue',['#82d8cd','#4EA2A8','#338187'],.32)+linear('raven',['#646871','#434952','#30333b'],.36)+
 linear('beak',['#ffe493','#F2AD42','#db8032'],.33)+
 linear('glass',['#644835','#3c2b25','#553725'],.8,.75)+
 linear('leaf',['#c2d35a','#90b64e','#5b8d38'],.7,.85)+
 radial('warmHalo',[['#fff4b7',1],['#fffbea',1],['#ffeca3',.75],['#fff2bd',0]],.5,.5,.5)+
 radial('fade',[['#633615',.34],['#703a14',.22],['#71381a',0]],.5,.5,.5);
 for(let i=0;i<4;i++){
 const a=PALETTE.leaves[i],b=PALETTE.fruits[i],q=PALETTE.basket[i];
 s+=radial('crown'+i,a,.38,.26,.86)+radial('fruit'+i,b,.30,.22,.83)+linear('sector'+i,[tint(q,.1),q,tint(q,-.10)],.4)+
 linear('pit'+i,[tint(q,-.50),tint(q,-.22),tint(q,-.09)])+linear('cutout'+i,['#815838','#b5936c','#dbc598']);
 }
 PALETTE.stones.forEach(([c],i)=>s+=linear('stonePaint'+i,[tint(c,.39),tint(c,.16),tint(c,.08),tint(c,-.08)],.3));
 s+=`<clipPath id="bowlClip"><circle r="160"/></clipPath><clipPath id="plankClip"><rect x="-91" y="-84" width="182" height="170" rx="24"/></clipPath>`;
 return '<defs>'+s+this.miniatures()+times(4,i=>this.fruit(i))+'</defs>'
 },
 grain(){
  const cv=$('grain'),dpr=Math.min(1.5,devicePixelRatio||1);
  cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;
  let tile=document.createElement('canvas');tile.width=tile.height=192;
  let p=tile.getContext('2d'),px=p.createImageData(192,192);
  for(let j=0;j<px.data.length;j+=4){
   const k=Math.random();px.data.set(k<.5?[128,77,18,Math.random()*140]:[255,255,248,Math.random()*245],j)
  }
  p.putImageData(px,0,0);const c=cv.getContext('2d');c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,cv.width,cv.height)
 },
 fruit(i){
 const pear=i===1,plum=i===3;
 let d=pear?'M-4 -26C-19 -23 -14 -10 -25 2C-40 20 -28 37 -7 36C10 36 30 31 29 12C28 1 19 -7 15 -18Q10 -30 -4 -26Z':plum?'M4 -26C-11 -30 -28 -14 -29 7C-32 24 -22 36 -6 36C12 36 28 17 27 -4Q26 -25 4 -26Z':'M0 -22C-17 -32 -33 -19 -32 1C-31 19 -19 37 -6 34Q0 31 6 34C19 36 32 19 32 0C32 -18 17 -32 0 -22Z';
 let stem=pear?'M1 -23 Q-2 -35 7 -40':plum?'M4 -22Q3 -33 10 -39':'M0 -20 Q-1 -30 -8 -36';
 let leaf=plum?'M7 -33 Q23 -43 30 -20Q15 -18 7 -33Z':'M-1 -28Q0 -42 20 -42Q19 -25 -1 -28Z';
 let stroke=i===3?'#54344d':i===2?'#5f5229':'#804329', ink='#694322';
 const layers=(f,w)=>path(d,f,f,w)+path(stem,'none',f,w+5)+(pear?'':path(leaf,f,f,w));
 let s=g('translate(0 2)',layers('#8a5834',12))+layers('#6f492c',12)+layers('#c29a6a',10)+layers('#f6daaa',8)+
 path(stem,'none',ink,6)+path(stem,'none','#ae7442',2.4)+(pear?'':path(leaf,'url(#leaf)','#544728',2.2)+path(plum?'M9 -32Q18 -31 25 -24':'M1 -29Q7 -35 15 -38','none','#648131',1.65))+
 path(d,color('fruit'+i),stroke,2.7)+
 path(pear?'M-18 26Q8 42 24 17':plum?'M-20 25Q1 43 20 11':'M-22 22 Q-15 33 0 29Q14 34 23 17','none','#682f23',3.1,'opacity=".18"');
 if(!pear&&!plum)s+=path('M-8 -20Q1 -16 8 -20','none',stroke,2.4)+path('M-26 0Q-23 -27 -4 -20','none','#ffebaf',1.8,'opacity=".43"');
 if(plum)s+=path('M-12 29C-23 8 -3 -14 11 -23','none','#592e71',2.5,'opacity=".74"')+path('M-9 27Q-17 0 14 -20','none','#d8b5ed',1.7,'opacity=".5"');
 const lx=pear?-12:plum?-16:-18,ly=pear?-4:plum?-9:-9;
 s+=g(at(lx,ly,1,plum?40:27),oval(0,0,4.5,8.8,'#fff6cf','none',0,'opacity=".55"'))+circle(lx-5,ly+10,1.8,'#fff3bb','none',0,'opacity=".7"');
 if(pear)s+=times(10,k=>circle(7+(k*7)%14,10+(k*11)%16,1,'#b87620','none',0,'opacity=".46"'));
 return `<g id="piece${i}">${s}</g>`
 },
 miniatures(){
 const star='M-6 -30Q0 -42 7 -29L15 -15L31 -12Q45 -10 35 1L23 13L25 29Q26 40 15 35L0 27L-16 35Q-27 40 -25 27L-23 12L-36 0Q-45 -10 -31 -12L-15 -15Z';
 const eye=(x,y)=>oval(x,y,3.3,4.2,INK)+circle(x-1,y-2,1.1,'#fff7d9');
 let basket=path('M-25 -2C-25 -38 25 -38 25 -2','none','#734225',8)+path('M-25 -2C-25 -38 25 -38 25 -2','none','#d3a264',3.8)+
 path('M-31 -1L-26 20Q-25 28 -13 28H13Q25 28 26 20L31 -1Z','url(#rope)','#7b492a',3.4)+
 times(4,k=>g(at(0,4+6*k),path(`M${-27+k*2} 0h${54-k*4}`,'none','#986039',2)+times(3,j=>path(`M${-21+15*j+(k%2)*5} -1h7`,'none','#f3c98f',3.1))))+
 box(-34,-7,68,9,4,'url(#reed)','#784628',3)+path('M-29 -4H26','none','#f5cd8d',1.8);
 let bird=path('M-6 13L-8 27L-14 29M-8 27L-5 29M8 13L9 27L3 29M9 27L13 29','none','#553a27',2.8)+
 path('M-22 -6C-28 -34 2 -36 6 -19Q7 -10 16 -4L31 4L26 7Q38 16 25 15L16 12C3 25 -25 18 -22 -6Z','url(#raven)','#382c27',2.4)+
 path('M-6 -5Q-7 14 17 9Q11 18 -1 12Q-9 9 -6 -5Z','#929495')+path('M-19 -17Q-28 -16 -34 -8L-19 -6Z','url(#beak)',INK,2)+circle(-12,-17,3.9,'#f7ead2')+circle(-13,-17,2.4,INK)+circle(-13,-18,.8,'#fffaee');
 return `<g id="twinkle">${path('M0 -13Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z','#ffdc64','#fff9cb',1.6)}</g>
 <g id="happyStar">${path(star,'#b6854d',INK,11,'transform="translate(0 3)"')+path(star,color('kraft'),'#875630',10)+path(star,color('kraft'),'#f3d9ac',6)+g('scale(.9)',path(star,color('sunny'),'#bd762d',2.2)+path('M-30 -6L-12 -10L-2 -29','none','#fff3a8',3.6)+eye(-12,-1)+eye(12,-1)+path('M-6 7Q0 15 6 7','none','#754327',3.1)+oval(-19,6,4.8,3,'#efa055')+oval(19,6,4.8,3,'#efa055'))}</g>
 <g id="basketIcon">${basket}</g><g id="birdIcon">${bird}</g>
 <g id="leaflet">${path('M0 0Q-6 -14 14 -18Q20 -3 0 0Z','currentColor')+path('M0 0L11 -14','none','#584322',1.25,'opacity=".21"')}</g>
 <g id="flower">${times(5,j=>oval(0,-6.9,4.7,5.6,'currentColor','none',0,`transform="rotate(${j*72})"`))+circle(0,0,4,'#f4c448')}</g>
 <g id="foot">${path('M-6 -7C-16 -4 -13 10 -7 14L3 13C8 8 6 -12 -6 -7ZM-6 16L4 15Q9 26 1 26Q-5 26 -6 16Z','#bc9366')+times(5,k=>oval(-13+5*k,-9-[0,3,5,4,1][k],1.75+k*.31,2.6+k*.39,'#bc9366'))}</g>
 <g id="bluebird">${path('M-24 0Q-6 5 -7 -11C-3 -29 23 -19 18 -4Q25 17 2 17Q-15 17 -24 0Z','#7cb8db',INK,2)+path('M17 -10L28 -5L18 -2Z','#f4ad4b',INK,1.9)+circle(9,-10,2.6,INK)+path('M-1 3Q-29 -21 -22 -1Q-15 16 2 9','#bbdce6',INK,2)}</g>`
 }
};
function onBoard(x,y,s,attrs=''){return g(at(x,y),s,attrs)}
const uInk='#70482d',light='#fff5d7';
const leaf=(x,y,angle,c,scale=1)=>use('leaflet',at(x,y,scale,angle),`color="${c}"`);
const faceArt=(i,scale=1)=>g(`scale(${scale})`,i<4?circle(0,0,22,PALETTE.faces[i]):use(i===4?'basketIcon':'birdIcon','scale(.68)'));
function cardRect(x,y,w,h,r,face='paper',depth=5){
 return box(x,y+depth,w,h,r,'url(#edge)','#7d573a',2.6)+box(x,y,w,h,r,'url(#kraft)','#916841',2.3)+box(x+4,y+3,w-8,h-8,r-4,color(face),'#fff0cf',1.7)
}
function stamp(d,face,ink='#765235',rim=10,depth=5){
 return path(d,'#ac7748',ink,rim+3,`transform="translate(0 ${depth})"`)+path(d,'#d1a376','#d5ac80',rim,`transform="translate(0 ${depth-1})"`)+
 path(d,'url(#kraft)',ink,rim+3)+path(d,'url(#kraft)','url(#kraft)',rim)+path(d,face,ink,2.2)
}
function makeDie(){
 const outline='M-70 -8C-69 -35 -51 -53 -20 -64Q0 -73 22 -64Q63 -48 70 -11C74 19 57 49 26 64Q2 76 -22 65Q-73 47 -70 -8Z';
 let s=path(outline,'url(#dieShine)','#855839',2.5)+
 path('M-64 -12C-58 -20 -47 -19 -26 -7C-4 6 -2 23 -3 48C-4 70 -18 66 -31 57C-57 42 -73 15 -64 -12Z','url(#dieLeft)')+
 path('M65 -13C58 -23 45 -17 25 -6C5 6 2 27 5 52Q7 68 24 61C54 46 73 14 65 -13Z','url(#dieRight)')+
 path('M-50 -36C-49 -47 -29 -57 -14 -62Q0 -67 18 -61Q51 -49 52 -36C54 -25 33 -9 15 -6Q2 -2 -15 -7C-34 -11 -52 -23 -50 -36Z','url(#dieTop)','#f9ebcd',2.1)+
 path('M-50 -39C-54 -29 -40 -20 -20 -12Q-3 -5 11 -7M-64 -9Q-57 -18 -43 -11M-4 35Q-1 50 -6 57','none','#fff5d9',3.5,'opacity=".64"')+
 path('M-59 17Q-46 45 -18 57M14 58Q49 41 56 23','none','#9f7045',1.6,'opacity=".25"')+
 path('M-42 -41Q-23 -60 1 -61M-32 -46Q-27 -52 -11 -55','none','#ceaa77',1.4,'opacity=".25"')+
 '<g id="dieFaces">'+DieView.faces(0)+'</g>';
 return `<g id="woodDie">${s}</g>`
}
const DieView={
 faces(i){
  const sides=[[1,5],[2,4],[3,1],[4,0],[5,2],[0,3]][i];
  return g('matrix(1.38 0 0 .91 0 -34)',faceArt(i))+
  g('matrix(.94 .55 .06 1.08 -35 24)',faceArt(sides[0]),'opacity=".89"')+
  g('matrix(.91 -.51 .02 1.05 35 23)',faceArt(sides[1]),'opacity=".92"')
 },
 show(i){$('dieFaces').innerHTML=this.faces(i)},
 tray(){
  let s=box(-115,-96,230,222,38,'url(#traySide)','#82562e',2.7)+
  box(-115,-110,230,222,38,'url(#rimWood)','#815333',2.75)+
  box(-111,-106,222,214,34,'none','#fbe2ba',2.4)+
  box(-106,-101,212,204,32,'none','#95613a',1.4,'opacity=".38"')+
  box(-101,-96,202,194,27,'url(#inset)','#905a30',2.5)+
  box(-91,-84,182,170,24,'url(#planks)','#895531',2.4)+
  g('',times(21,k=>{
    const y=-80+k*8;
    return path(`M-101 ${y}q38 ${k%7-3} 77 0t63 0t69 0`,'none',k%3?'#874f2d':'#fff0ba',k%4===2?1.8:1,'opacity=".25"')+
    path(`M${-100+k*53%129} ${y+3}q15 -2 57 .1`,'none','#9d6323',1.3,'opacity=".25"')
  })+oval(-66,-55,18,3,'none','#935023',1.5,'opacity=".21"')+oval(-66,-55,9,1.4,'#aa6e40','none',1,'opacity=".31"'),'clip-path="url(#plankClip)"')+
  path('M-78 -109L-70 -86M78 -109L70 -86M-80 111L-71 86M80 111L71 86M-102 -73L-91 -62M102 -73L91 -62M-102 73L-91 63M102 73L91 63','none','#815333',2.3,'opacity=".48"')+
  path('M-76 118H69M-104 -88Q-95 -102 -80 -102H32M-112 6V63M85 102Q103 98 108 75','none','#f8dbac',2,'opacity=".69"')+
  path('M-65 -99H-21M41 102H73M107 33v-86M-108 45v-77M-71 122H58','none','#ae703e',1.8,'opacity=".5"');
  const die=oval(3,47,87,44,'url(#fade)')+g('translate(0 3)',`<g id="dieFloat"><g id="tumble" filter="url(#dieShadow)">${makeDie()}</g></g>`)+
    g(at(-67,-51),g('',use('twinkle'),'class="dieHint"'))+g(at(67,-31),g('',use('twinkle','scale(.65)'),'class="dieHint"'));
  return onBoard(...CONFIG.tray,box(-122,-118,244,251,36,'transparent')+g('',s,'id="trayKnock" filter="url(#large)"')+die+box(-118,-112,236,241,38,'transparent','none',0,'class="hot"'),tap('tray','擲木骰','roll','ready'))
 },
 legend(){
  return g(at(800,0),g('',cardRect(-269,3,538,109,23,'paper',6),'filter="url(#lift)"')+
    times(6,i=>g(at(-206+82.4*i,59),g('',box(-37,-37,74,74,16,'#ffce55','#ffe89e',5)+box(-34,-34,68,68,14,'#fff4c9','#f8b63f',3),'class="shine"')+
    g('',box(-32,-30,64,64,11,'#cea978','#866142',2.3)+box(-32,-32,64,63,11,'url(#cream)','#836146',2)+box(-29,-29,58,57,8,'none','#fff9e6',1.65)+
    faceArt(i,.98),'class="bob"'),`id="tile${i}"`)),'id="legend"')
 }
};
function critter(i){
 const eyes=(x,y,w)=>circle(x,y,2.35,'#493222')+circle(x+w,y,2.35,'#493222')+
  circle(x-.7,y-.9,.8,light)+circle(x+w-.7,y-.9,.8,light)+path(`M${x+w/2-3} ${y+4}q3 4 6 0`,'none',uInk,1.5);
 if(i===0)return path('M-7 16C-33 22 -14 -10 -32 -24C-54 -43 -73 -5 -52 -1C-39 1 -45 -14 -51 -9C-37 -14 -51 22 -27 29Q-17 35 -7 29Z','#cd7e3f',uInk,2.3)+
 path('M-54 -19Q-40 -29 -34 -13Q-35 13 -25 23Q-42 18 -38 1Q-38 -22 -54 -19Z','#f4b975')+
 oval(-9,13,15,21,'#c8783d',uInk,2)+oval(-4,14,10,16,'#ffe2a5')+
 path('M-19 -27Q-28 -44 -13 -34L-9 -31Q-3 -34 3 -32Q11 -48 14 -29C32 -9 9 3 -7 0Q-29 -4 -19 -27Z','#de8e4c',uInk,2.2)+
 path('M-19 -15Q-15 -7 -7 -9Q2 -15 8 -11Q16 -8 18 -15Q18 0 0 -1Q-18 -2 -19 -15Z','#ffe0ab')+
 path('M-13 -14q4 -5 7 0M4 -17q4 -5 7 -1M-1 -10q3 5 6 -1','none',INK,2)+oval(1,-13,2.6,1.8,INK)+
 path('M-11 6q9 3 20 -4Q17 4 9 10Q-2 18 -11 12','#e8995c',uInk,1.8)+oval(2,30,10,4,'#dd8847',uInk,1.7);
 if(i===1)return times(5,k=>circle(-26+12*k,6*Math.cos(k*1.8),10+k,['#a1ba48','#bcd656'][k%2],uInk,2))+
 circle(29,-6,17,'#bfdb64',uInk,2)+eyes(23,-9,12)+oval(17,-5,3,2,'#f29d6c')+oval(40,-5,3,2,'#f29d6c')+
 path('M16 -24Q15 -42 30 -41Q46 -41 42 -24Z','#f5c768',uInk,2)+box(15,-30,28,7,2,'#df8455',uInk,1.6)+oval(29,-22,24,4,'#ffdf80',uInk,2);
 if(i===2)return path('M-9 -27L-16 -38M7 -27L13 -38','none',INK,2.4)+circle(-16,-38,3,INK)+circle(13,-38,3,INK)+
 oval(0,-19,17,14,'#47424c',INK,2)+oval(-6,-22,4,5,light)+oval(6,-22,4,5,light)+circle(-5,-22,2,INK)+circle(5,-22,2,INK)+
 oval(0,5,25,24,'#e85a42',INK,2.5)+path('M0 -16V28','none',INK,2)+[[-14,-5],[13,-6],[-16,8],[15,8],[-8,20],[8,20],[0,1]].map(([x,y])=>circle(x,y,4.2,'#483739')).join('');
 return g('',path('M13 0L8 -21M26 0L32 -23','none',INK,3)+circle(8,-21,4,'#f7c475',INK,1.8)+circle(32,-23,4,'#f7c475',INK,1.8),'id="feelers"')+
 path('M-41 22Q-17 18 3 10C-3 -20 39 -18 36 6Q33 32 -8 27Z','#f5cb7a',uInk,2.1)+eyes(17,0,12)+
 circle(-15,1,24,'#d99465',uInk,2.3)+path('M-5 21C-30 34 -46 -7 -21 -14C1 -21 9 11 -10 13Q-27 14 -22 1Q-17 -6 -12 1','none','#ffe3ab',4.5)
}
function makeTree(i){
 const cl=PALETTE.leaves[i], crown='M-48 -98C-27 -136 26 -136 49 -98C89 -102 107 -75 103 -41C136 -19 131 36 99 52C103 89 72 111 45 103C25 126 -24 126 -46 103C-82 110 -104 86 -100 52C-135 31 -134 -19 -103 -41C-107 -77 -82 -101 -48 -98Z';
 const trunk='M-14 75Q-6 125 -16 167Q-19 177 -33 190Q-38 196 -24 195L-9 193Q0 205 9 193L28 195Q38 194 32 189Q17 177 15 157Q11 112 15 75L-14 75Z';
 const treeBase=oval(0,194,91,14,'url(#fade)')+g('',stamp(crown,color('crown'+i),'#775235',13,5)+
 path('M-96 -42Q-103 -95 -44 -92Q-9 -146 46 -92Q80 -98 93 -68M-105 -30Q-135 0 -103 40','none',cl[0],3.2,'opacity=".57"')+
 path('M-112 28Q-108 39 -93 47Q-97 94 -46 95Q-2 129 45 95Q89 99 93 48Q120 35 120 -6','none',cl[3],6,'opacity=".39"'),'filter="url(#lift)"');
 const leaves=[[-51,-61,-66,.82],[-78,-44,-118,.82],[-50,-46,-91,.5],[49,-60,-17,.94],[73,-51,14,.81],[85,25,100,.78],[53,44,74,.74],[-64,58,-180,.88],[-34,53,-204,.93],[-21,17,-77,.68],[17,-13,-65,.63],[32,-43,2,.58],[61,60,100,.73]];
 const lc=[['#abc05c','#cf6444','#79ad52','#a9bb5c'],['#9c7732','#e3ca64','#d9b545','#8f752d'],['#50873a','#bed958','#6f9e41','#43864b'],['#696490','#825d96','#7cb0a4','#5a557c']][i];
 const veins=leaves.map(([x,y,angle,scale],k)=>leaf(x,y,angle,lc[k%4],scale)).join('');
 const base=path(trunk,'#a26b43','#704427',16,'transform="translate(0 4)"')+path(trunk,'url(#kraft)','#774e30',14)+path(trunk,'url(#kraft)','url(#kraft)',11)+
 path('M-6 118Q-32 94 -45 71L-34 69Q-20 88 -5 97M6 97Q26 86 34 70L46 69Q32 99 7 118','url(#wood)','#68432b',2.4)+
 path(trunk,'url(#wood)','#674229',2.7)+path('M-2 85C-9 121 4 152 -20 185M8 112C3 127 10 150 7 169M12 173L20 186M-6 171L-11 181','none','#7d4c2b',2.4,'opacity=".7"')+
 path('M3 97Q7 123 -1 146M-3 164L-4 177M-15 178L-24 190','none','#e0aa74',2.6,'opacity=".73"')+
 path('M-17 135q3 -8 4 -17M8 105q1 -14 1 -14M-2 181v10','none','#673c20',1.5,'opacity=".47"');
 const cap=path('M-58 68Q-35 84 -16 68Q0 80 18 68Q37 81 53 69L43 61Q-9 61 -44 64Z',cl[2])+
 path('M-53 74Q-34 90 -15 69Q0 82 18 69Q36 84 52 73','none',cl[3],3.1);
 const holes=CONFIG.branches.map(([x,y])=>onBoard(x,y,circle(0,2,27.8,'#f2dcb6')+circle(0,0,27.4,color('cutout'+i),'#795338',1.8)+
 path('M-25 2A25 25 0 0 1 25 2','none','#7c5335',3.2,'opacity=".42"'),'class="treeHole"')).join('');
 let fruits=CONFIG.branches.map(([x,y],j)=>g(at(x,y),circle(0,0,55,'url(#warmHalo)','none',0,'class="halo"')+
 g('',g(at(0,0,.932,[-4,8,-8,4][j]+(i===1?5:0)),use('piece'+i),'class="skin" filter="url(#token)"'),'class="bob"')+
 hot(0,-3,39),tap(`fruit${i}-${j}`,CONFIG.fruitNames[i]+(j+1),`pick ${i} ${j}`,'hanging'))).join('');
 const crit=g(at(0,156),g(at(0,0,.05),critter(i),`id="pet${i}" opacity="0"`),'class="deco"');
 return onBoard(...CONFIG.trees[i],g('',g('',treeBase+veins,'class="treeArt"')+crit+
 g('',base+cap+holes,'class="treeArt"')+path(crown,'transparent','none',0,`data-act="tree ${i}" class="tap"`)+
 path(trunk,'transparent','none',0,`data-act="tree ${i}" class="tap"`)+fruits,`id="sway${i}"`),`id="tree${i}"`)
}
function weave(r,n,w,phase=0){
 const span=Math.PI*r/n;
 return times(n,k=>g(`rotate(${(k+phase)*360/n}) translate(0 ${-r})`,
  path(`M${-span*1.57} ${w/2}q${span*.6} ${-w*.8} ${span*1.28} ${-w}l${span*1.98} 0q${-span*.9} ${w*.26} ${-span*1.33} ${w}Z`,'url(#reed)','#976034',1.35)+
  path(`M${-.95*span} ${w*.28}q${span*.56} ${-w*.61} ${1.14*span} ${-w*.65}`,'none','#ffdc98',1.55,'opacity=".69"')))
}
function basketHandle(m){
 let d='M182 -56C237 -54 239 49 182 55';
 return g(`scale(${m} 1)`,path(d,'none','#744623',21)+path(d,'none','#c89658',17)+path(d,'none','url(#rope)',12)+
 times(15,k=>{let t=(k+.34)/15, x=182+161*t*(1-t), y=-56+6*t+306*t*t-201*t*t*t;
 let a=Math.atan2(6+612*t-603*t*t,161-322*t)*180/Math.PI;
 return g(at(x,y,1,a),path('M-5 8Q2 1 4 -8','none','#965e30',1.9)+path('M-3 8Q4 1 6 -7','none','#f6d29a',1.7))})+
 [1,-1].map(k=>g(at(183,55*k,1,k*-25),oval(0,0,11,15,'url(#reed)','#744623',2.3)+path('M-7 -6Q0 -1 8 -7M-8 1Q0 6 9 0M-7 8Q0 12 7 7','none','#865227',2))).join(''))
}
function makeBasket(){
 const bowl=circle(0,5,198,'url(#edge)','#734421',3)+circle(0,0,197,'url(#kraft)','#87532e',2)+circle(0,0,194,'url(#rope)','#a36a38',2)+
  circle(0,0,178,'#9f683b')+weave(188,54,14)+weave(176,46,8,.5)+weave(167,44,8)+
  circle(0,0,161,'#784325','#7b4925',3)+g('',times(4,i=>box(i%2?0:-162,i>1?0:-162,162,162,2,color('sector'+i),'#d0a45e',.8))+
  circle(0,0,160,'none','#6c3d1a',7,'opacity=".2"')+circle(0,0,156,'none','#7b461d',5,'opacity=".07"'),'clip-path="url(#bowlClip)"')+
  basketHandle(1)+basketHandle(-1);
 const holes=times(4,i=>g('',times(4,j=>{
  const [x,y]=slotPoint(i,j);
  return onBoard(x,y,circle(0,1.5,23.5,tint(PALETTE.basket[i],.41))+circle(0,-.35,23.3,color('pit'+i),tint(PALETTE.basket[i],-.18),1)+path('M-21 0A21 21 0 0 1 21 0','none','#603f2a',2.6,'opacity=".2"'),'class="bowlHole"')
 }),`id="quad${i}"`));
 const fruits=times(4,i=>times(4,j=>{
  const [x,y]=slotPoint(i,j);
  return onBoard(x,y,g('',use('piece'+i,at(0,0,.71,(j%2?-4:6))),`filter="url(#token)" class="keyArt" id="pluck${i}-${j}"`)+hot(0,0,31),tap(`key${i}-${j}`,CONFIG.fruitNames[i]+'木琴'+(j+1),`note ${i} ${j}`,'key')+' style="display:none"')
 }));
 return onBoard(...CONFIG.basket,g('',bowl,'filter="url(#large)"')+circle(0,0,199,'none','#ffe585',7,'class="sparkRing"')+
 circle(0,0,194,'none','#fff6cb',3,'class="sparkRing"')+holes+fruits,'id="basket"')
}
const numerals=[
 'M-10 -14L3 -22L3 21',
 'M-14 -13Q-12 -23 0 -23C16 -23 20 -8 7 4L-14 21H15',
 'M-13 -18C-2 -29 16 -22 12 -9Q10 -1 -1 -1C21 -1 17 24 -2 22Q-10 23 -15 16',
 'M8 21V-22H4L-17 7H17',
 'M13 -21H-9L-12 -1C-1 -7 16 -5 14 10C12 25 -5 25 -14 18',
 'M10 -21C-6 -29 -17 -11 -15 7C-13 28 13 27 14 8C15 -8 -6 -12 -14 3'
];
function makeRoad(){
 let trail=[[1176,687,36],[1467,711,31],[1420,744,60],[1532,549,-15],[1282,494,-76],[1196,428,-45],[1431,370,-33]].map(([x,y,a],i)=>g(at(x,y,1.29,a),use('foot',i%2?'scale(-1 1)':''),'opacity=".54"')).join('');
 let stones=CONFIG.stones.map(([x,y],i)=>{
  let d=[
   'M-86 5C-89 -17 -59 -28 -42 -35Q-4 -63 38 -37C59 -22 84 -22 86 3Q92 29 55 38C30 42 21 56 -7 53Q-33 51 -50 40C-78 31 -88 24 -86 5Z',
   'M-85 5Q-89 -22 -54 -32C-32 -37 -20 -53 3 -49Q24 -48 43 -35Q88 -24 86 3C87 25 73 30 55 38Q23 53 5 51Q-20 54 -47 39C-65 33 -84 30 -85 5Z',
   'M-79 -6Q-70 -44 -41 -46C-15 -49 -11 -43 14 -46Q59 -52 78 -24C91 -3 78 33 53 42Q23 57 -6 47C-35 39 -69 37 -79 12Q-82 3 -79 -6Z',
   'M-84 5Q-87 -17 -58 -29C-29 -39 -18 -55 9 -53C46 -54 46 -33 66 -19Q94 3 78 27C66 48 53 49 25 47Q-1 45 -27 48Q-65 50 -75 29Q-84 14 -84 5Z',
   'M-85 2Q-85 -22 -51 -31C-31 -37 -16 -53 6 -51C35 -52 43 -36 64 -28Q90 -18 85 9Q83 30 53 37Q17 57 -8 51Q-33 49 -51 38Q-88 29 -85 2Z',
   'M-85 -3Q-80 -35 -52 -42C-28 -49 -14 -45 9 -46Q63 -48 79 -22C98 4 76 25 56 31Q32 37 10 48C-10 54 -22 47 -44 44Q-95 36 -85 -3Z'][i];
  const [c,ink,side]=PALETTE.stones[i],border=tint(side,-.30);
  const layer=g('translate(0 11)',path(d,side,border,3))+g('translate(0 6)',path(d,'none',tint(side,.15),5))+
    path(d,'url(#kraft)',border,3.3)+path(d,color('stonePaint'+i),tint(c,.1),3.2,'transform="scale(.962 .945)"')+
    path(d,'none',tint(c,.5),1.4,'transform="scale(.917 .88)" opacity=".53"')+
    [[-55,-16,5,2.2],[-45,-21,2.2,1.6],[-61,9,4.2,2.7],[-52,15,2.7,2],[60,18,5.9,2.9],[67,9,2.6,1.7],[48,-22,2,1.3]].map(([dx,dy,rx,ry],k)=>g(at(dx,dy,1,k%2?28:-26),oval(0,0,rx,ry,k<2?'#fff9db':ink,'none',0,'opacity=".2"'))).join('');
  return g(at(x,y,1,[0,-1,3,-3,0,-2][i]),g('',layer,'filter="url(#lift)"')+
    path(numerals[i],'none',ink,10.6,`class="stoneNumber" transform="translate(${i===5?-4:4} 0)"`)+
    (i===5?path('M36 13L44 -24M44 -23L67 -15L61 -10L65 1L40 -6','none',ink,3.7)+path('M46 -20L64 -15L57 -11L61 -2L42 -7Z','#ee765e'):''),
    `id="stone${i+1}" aria-label="第 ${i+1} 塊石頭"`)
 }).join('');
 return `<g id="road">${trail+stones}</g>`
}
function makeGate(){
 const arch='M-56 61V-14C-56 -90 56 -90 56 -14V61';
 const half=path('M-124 60Q-135 53 -123 42Q-128 28 -112 26Q-111 6 -94 12Q-87 -10 -70 3Q-51 -6 -40 18L-50 60Z','url(#leaf)','#65703a',2)+
 path('M-124 52Q-117 31 -103 41Q-99 26 -87 30Q-78 18 -70 32L-65 59L-124 59Z','#779542','none',1,'opacity=".8"')+
 [[-110,44],[-99,28],[-83,23],[-92,48]].map(([x,y],k)=>use('flower',at(x,y,.39,k*25),`color="${k%2?'#ed9269':'#ffd179'}"`)).join('')+
 box(-62,-14,14,77,3,'url(#wood)',uInk,2.1)+
 g('translate(-48 58) skewY(-29)',box(-2,-46,24,48,2,'url(#wood)',uInk,2)+
 path('M5 -43V-1M14 -43V-1','none','#784621',1.5)+path('M0 -37H19M0 -7H19','none','#875126',4)+path('M1 -37H19M1 -7H19','none','#cb9557',2)+circle(17,-20,2.4,'#fdce79',uInk,1))+
 path('M-96 66L-100 55L-91 61Q-97 35 -85 55Q-79 29 -75 57Q-66 39 -69 57Q-58 46 -64 65Z','#a7b85f','#78833e',1.7);
 const flags=path('M-44 -36Q-2 -14 44 -36','none',uInk,2)+['#ed7660','#f4c754','#65a998','#ce89bc'].map((c,k)=>{
  let x=-31+21*k,y=(k===0||k===3)?-30:-25;
  return g(at(x,y,1,17-12*k),path('M-10 0H10L0 16Z',c,'#8b5334',1.7)+path('M-6 2L0 11','none',tint(c,.58),1.9))
 }).join('');
 const vines=path('M-56 -2Q-76 -52 -24 -72M59 -9Q74 -49 20 -73','none','#74803c',2.2)+
 [[-59,-23,-113],[-55,-30,-166],[-55,-48,-90],[-39,-61,-64],[-34,-62,-7],[6,-73,21],[31,-61,-62],[42,-50,0],[58,-34,-32],[61,-29,42],[56,-17,102]].map(([x,y,a],k)=>g(at(x,y,.75,a),path('M0 1Q-5 -16 15 -21Q22 -5 0 1Z',k%2?'#97b74b':'#b1c85a','#59642f',1.8)+path('M0 0L11 -14','none','#6d8338',1.5))).join('');
 const wood=path(arch,'none','#744823',18)+path(arch,'none','url(#rimWood)',14)+path(arch,'none','#b57842',7)+path(arch,'none','#ddac75',4.5)+
 path('M-51 -26Q-44 -63 -1 -64Q18 -65 36 -52','none','#fee3ab',2)+circle(-56,-16,2.6,uInk)+circle(56,-16,2.6,uInk);
 const treats=path('M-68 4L-49 -16H46L69 6Z','#de6b55',uInk,2)+path('M-49 -9H50M-32 -15L-40 3M1 -15V4M31 -15L40 3','none','#fff0c1',4)+
 g(at(0,-15,.71),use('basketIcon'))+
 g(at(-37,-12,.36),use('piece0'))+g(at(38,-22,.55),box(-14,-14,28,38,6,'#f3946b',uInk,2.6)+path('M-6 -11L0 -27L14 -32','none','#498889',5)+path('M-11 -2H11V12H-11Z','#fff3c8'));
 return onBoard(1183,198,oval(0,58,132,17,'url(#fade)')+g('',half+g('scale(-1 1)',half)+wood+vines,'filter="url(#token)"')+
 g('',flags,'id="flags"')+g(at(0,62),g('',treats,'id="picnic"'))+box(-130,-91,260,162,50,'transparent','none',0,'class="hot"'),tap('gate','拱門風鈴','gate'))
}
function makeSun(){
 const rays=times(12,k=>g('rotate('+k*30+')',path('M-7 -47L0 -63L7 -47Z','#fbd765','#c88b38',2.2)+path('M-4 -49L0 -57','none','#fff1ab',2.3)));
 const lens=path('M-35 -14Q-18 -17 -5 -13L-4 -8Q-9 11 -23 6Q-33 4 -33 -8Z','url(#glass)','#583a27',2.3)+path('M-29 -4L-22 -12M-24 1L-12 -11','none','#ffecca',2.8,'opacity=".29"');
 return onBoard(1460,211,g('',rays,'id="rays"')+circle(0,0,40,'url(#sunny)','#bd7530',2.4)+
 path('M-32 -18Q-19 -39 0 -37','none','#ffeda2',3.3)+
 oval(-22,9,6.8,4.8,'#f39b5f')+oval(22,9,6.8,4.8,'#f39b5f')+path('M-8 12Q-1 21 8 12','none','#643d25',2.7)+
 g('',path('M-22 -8L-13 -5L-22 -2','none',INK,2.8)+oval(19,-6,3.5,5,INK)+circle(18,-8,1.3,light),'id="wink"')+
 g('rotate(7)',g('',lens+g('scale(-1 1)',lens)+path('M-5 -8Q0 -11 5 -8','none','#47332a',4.4),'id="shades"'))+hot(0,0,70),tap('sun','墨鏡太陽','sun'))
}
function makeCrow(){
 const backing='M-28 -2Q-36 -5 -28 -17Q-49 -28 -43 -56L-48 -78Q-66 -80 -40 -99Q-33 -119 -12 -121Q9 -137 14 -118Q32 -108 30 -86Q53 -102 50 -79Q63 -68 45 -61Q75 -60 60 -43Q71 -26 30 -24L20 -16Q30 0 15 3Z';
 const feet=path('M-15 -25L-19 -10L-28 -7M-20 -10L-16 -5M-20 -10L-23 -4M7 -23L5 -10L-4 -6M5 -10L9 -5M5 -10L2 -3','none','#3d312a',3.6);
 const body=path('M13 -43C40 -32 54 -62 58 -51Q61 -46 51 -42Q69 -42 53 -34Q29 -24 9 -31Z','#414149','#352b27',2.5)+
 path('M-31 -79Q-54 -45 -27 -24C-13 -15 13 -13 26 -31Q34 -44 21 -70Z','url(#raven)','#382e2a',2.6)+
 path('M-33 -49Q-27 -25 -6 -23Q15 -21 22 -35Q-8 -28 -33 -49Z','#76767c','none',1,'opacity=".34"')+
 path('M-30 -40l5 5M-22 -41l4 5M-11 -36l4 5','none','#77777b',2.3);
 const head=path('M-40 -70C-57 -98 -29 -117 -15 -115L0 -124L-2 -117Q18 -126 11 -115C30 -104 33 -68 9 -62Q-23 -51 -40 -70Z','url(#raven)','#352c27',2.55)+
 path('M-37 -99Q-31 -111 -17 -111L-8 -115','none','#919296',2.8,'opacity=".7"')+
 oval(-31,-90,5.6,8.4,'#fcf5df','#392d29',1.7)+oval(-31,-89,4.1,6,'#362a25')+circle(-32,-92,1.7,'#fff8ea')+
 oval(-3,-87,7.8,10,'#fffaee','#342b27',1.8)+oval(-5,-86,5.8,7.6,'#352b25')+circle(-6,-90,2.4,'#fffdf1')+circle(-2,-84,1.2,light)+
 oval(6,-75,6,3.6,'#e58b71','none',1,'opacity=".83"')+
 path('M-51 -79Q-34 -61 -18 -77L-25 -85Z','#d78937','#593d28',2.1)+path('M-52 -79Q-37 -100 -19 -79Q-34 -76 -52 -79Z','url(#beak)','#563322',2.3)+
 path('M-44 -82Q-37 -88 -32 -86','none','#fff2ba',1.9)+oval(-33,-83,1.4,1,'#935425');
 const scarf=path('M16 -68Q28 -86 45 -85L42 -76Q36 -67 26 -68Q36 -70 47 -61Q34 -51 18 -63Z','url(#scarfBlue)','#294a4b',2.2)+
 path('M-37 -69Q-10 -53 17 -73L22 -63Q10 -52 -26 -46Q-39 -49 -37 -69Z','url(#scarfBlue)','#283c3c',2.3)+
 path('M-33 -63Q-11 -54 13 -65M26 -71L38 -79M29 -64L37 -62','none','#a3e3ce',2.35)+
 oval(20,-68,7.4,7.6,'url(#scarfBlue)','#304a46',1.9);
 const wing=path('M0 -56C13 -65 23 -48 37 -36Q36 -29 29 -33Q30 -28 23 -31Q20 -27 10 -31C-2 -36 -7 -49 0 -56Z','url(#raven)','#322928',2.35)+
 path('M9 -43Q14 -34 23 -31M17 -43Q24 -34 29 -33M2 -46Q9 -42 12 -48','none','#323138',1.9)+path('M5 -54Q10 -56 18 -49','none','#73747c',2.45);
 const hat=path('M-25 -113L-3 -156L16 -107Z','#ef7d6a',uInk,2)+path('M-18 -124L5 -137L9 -128L-14 -114L-24 -115ZM-11 -141L0 -148L2 -142L-16 -132Z','#ffe399')+circle(-3,-155,7,'#ffdd62',uInk,1.8)+path('M-24 -112Q-6 -105 16 -106','none','#f9edc3',5);
 const art=path(backing,'#ae7a46','#764b2c',6,'transform="translate(0 3)"')+path(backing,'url(#kraft)','#775234',3)+path(backing,'none','#f9dfaf',2.1,'transform="translate(0 -1) scale(.972 .972)"')+
 feet+body+head+g('',scarf,'id="scarf"')+g(at(3,-51),g('',g('translate(-3 51)',wing),'id="wing"'))+g('',hat,'id="crowHat"')+
 g('',use('flower',at(-19,-115,1.14,-12),'color="#ffaca0"')+leaf(-12,-120,13,'#a5bb56',.78),'id="crowFlower"');
 return g(at(...CONFIG.perches[0]),oval(0,4,55,11,'url(#fade)')+g('',g('',g('',art,'filter="url(#token)"')+
 oval(0,-60,65,74,'transparent','none',1,'class="hot"'),'id="tickle"'),'id="hop"'),tap('crow','搔癢小烏鴉','crow'))
}
function makeHUD(){
 const button=(x,id,label,icon)=>onBoard(x,64,g('',circle(0,5,38,'url(#edge)','#7b5238',2.7)+circle(0,2,37,'none','#e0b889',1.7)+circle(0,0,38,'url(#kraft)','#8b5c38',2.25)+circle(0,-1,33,'url(#cream)','#fff2d8',2)+circle(0,-1,30,'url(#paper)')+path('M-31 -14Q-18 -39 11 -33','none','#fff1c8',1.85),'filter="url(#lift)"')+
 g('',icon,'class="btnArt"')+hot(0,0,44),tap(id,label,id));
 const speaker=path('M-20 -6Q-20 -8 -17 -8H-11L0 -16V16L-11 8H-17Q-20 8 -20 6Z','#80522f','#80522f',1.5)+
 path('M7 -7Q13 0 7 7M14 -13Q26 0 14 13','none','#80522f',4.2,'id="audible"')+
 path('M8 -6L20 6M20 -6L8 6','none','#80522f',4,'id="silent"');
 const help=path('M-10 -11C-8 -22 13 -20 10 -8Q9 -5 5 -2Q0 1 0 6','none','#80522f',7.5)+circle(0,17,4.3,'#80522f');
 const reset=path('M13 -11A17 17 0 1 0 16 4','none','#80522f',5.7)+path('M3 -8L16 -7L15 -19Z','#80522f','#80522f',2.7)+
 circle(0,0,35,'none','#6aad3f',6,'id="meter" stroke-dasharray="220" stroke-dashoffset="220"');
 const pill=cardRect(-103,-31,206,63,31,'paper',5)+box(-93,-21,169,42,21,'#eeddbd','#fbf3d9',2)+
 box(-90,-19,0,38,19,'url(#sunny)','none',0,'id="fill"')+`<text id="score" x="-22" y="11" font-family="ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif" text-anchor="middle" font-weight="900" font-size="30" fill="#68421f" stroke="#68421f" stroke-width=".6">0 / 16</text>`+
 g(at(91,-3,1.02),g('',use('happyStar'),'id="star"'));
 return g('',button(1348,'sound','關閉音效',speaker)+button(1440,'help','遊戲規則',help)+button(1532,'reset','長按 0.8 秒重新開始',reset),'id="hud"')+
 onBoard(1436,832,g('',pill,'id="pill" filter="url(#lift)"'),'id="progress" aria-live="polite"')
}
function meadow(){
 const grass='M-11 1Q-17 -11 -12 -11Q-6 -7 -7 1ZM-3 1Q-4 -12 -7 -18Q-2 -22 2 -2L2 0ZM6 -1Q9 -18 14 -15L10 0Z';
 const bunch=(x,y,c,z,k)=>onBoard(x,y,g(at(0,0,z),path('M0 21Q2 0 -6 -12M2 21Q11 13 13 0','none','#93a954',2.8)+leaf(-1,21,-106,'#93a954',.56)+leaf(4,18,7,'#95ac55',.61)+
 use('flower',at(-7,-13,.88),'color="'+c+'"')+use('flower',at(13,-1,.58),'color="#f3bd58"'),'opacity=".7"')+hot(0,0,22),tap('flowers'+k,'小花','flora '+k));
 return g('',[[99,95,.99,-6],[318,130,1.2,5],[656,229,.95,3],[1327,175,.87,14],[1066,302,.93,-8],[1303,306,1,4],[1537,419,.84,8],[625,484,.99,2],[531,464,.92,18],[402,463,.94,-15],[1058,441,1.12,3],[1125,565,.92,-5],[1526,677,1,13],[121,836,1.16,-6],[248,838,.9,18],[398,835,1,-7],[522,838,1.1,13],[1036,875,.78,13],[61,494,.66,-11],[323,790,.95,11],[1472,123,.6,14],[658,99,.55,0]].slice(0,-2).map(([x,y,s,a],i)=>onBoard(x,y,g(at(0,0,s,a),path(grass,i%2?'#b2b766':'#b5b96d'),'opacity=".47"')+hot(0,-5,19),tap('grass'+i,'小草','flora '+(i+3)))).join('')+
 bunch(303,448,'#f3a2a0',1,0)+bunch(606,820,'#d395b6',1.08,1)+bunch(1156,506,'#f7a792',.78,2)+
 g(at(238,469),path('M-18 1Q-25 -28 -10 -10Q-4 -30 0 -12Q14 -38 11 -9Q32 -25 15 2Z','#a9b761','#8e944e',1.3)),'id="meadow"')
}
const BoardBuilder={
 build(){
   SVGDefs.grain();
   board.innerHTML=SVGDefs.build()+'<g id="scene">'+meadow()+
   g('',[[92,896],[578,938],[396,1288],[50,1255],[942,369],[974,735],[456,1039],[808,871],[61,509],[248,489],[513,495],[445,1366],[164,131],[996,622],[963,1006]].map(([x,y],i)=>onBoard(x,y,(i%3?path('M-10 0L-16 -14Q-9 -13 -5 0ZM-1 0Q-1 -14 -5 -21Q3 -20 4 0ZM7 0Q14 -16 18 -15L12 0Z','#bfc983'):use('flower',at(0,0,1.15),'color="#eeb59d"'))+hot(0,0,23),tap('tuft'+i,'花草','flora '+i))).join(''),'id="garden"')+g('',times(4,makeTree),'id="trees"')+DieView.tray()+makeBasket()+makeGate()+makeSun()+makeRoad()+makeCrow()+DieView.legend()+makeHUD()+
    '<g id="flight"></g><g id="effects"></g><g id="celebration"></g></g>';
 }
};


// The paper extends to the whole window. Portrait uses the same pieces in two rows.
const Layout={
 compact:false,width:1600,height:900,
 arrange(){
  const compact=innerWidth/innerHeight<1.14;
  this.compact=compact;
  this.width=compact?1030:1600;
  this.height=compact?1420:900;
  const scale=Math.min(innerWidth/this.width,innerHeight/this.height);
  board.style.width=1600*scale+'px';board.style.height=900*scale+'px';
  $('scene').setAttribute('transform',at((1600-this.width)/2,(900-this.height)/2));
  const pose=(id,normal,tall)=>$(id).setAttribute('transform',at(...(compact?tall:normal)));
  pose('legend',[800,0],[303,12,1.03]);
  pose('hud',[0,0],[-1050,2,1.3]);
  pose('trees',[0,0],[-17,14,1.02]);
  pose('tray',CONFIG.tray,[225,1103,1.42]);
  pose('basket',CONFIG.basket,[731,1152,1.13]);
  pose('gate',[1183,198],[725,205,.86]);
  pose('sun',[1460,211],[941,207,.96]);
  pose('road',[0,0],[-292,38,.86]);
  pose('progress',[1436,832],[220,1360,1.22]);
  $('meadow').style.display=compact?'none':'';
  $('garden').style.display=compact?'':'none';
  this.setCrow(GameFSM.crowPos||0);
 },
 perch(n){
  const [x,y]=CONFIG.perches[n];
  return this.compact?[x*.86-292,y*.86+38,.86]:[x,y,1]
 },
 setCrow(n){$('crow').setAttribute('transform',at(...this.perch(n)))},
 point(el,x=0,y=0){
  if(typeof el==='string') el=$(el);
  const matrix=$('scene').getCTM().inverse().multiply(el.getCTM());
  return [matrix.a*x+matrix.c*y+matrix.e,matrix.b*x+matrix.d*y+matrix.f]
 }
};
const SoundEngine={
 ctx:null,muted:false,master:null,
 unlock(){
  try{
   if(!this.ctx){
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return;
    const ctx=this.ctx=new C();
    this.master=ctx.createGain();this.master.gain.value=this.muted?0:.52;
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-15;compressor.ratio.value=5;
    this.master.connect(compressor).connect(ctx.destination);
    const b=this.noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.44),ctx.sampleRate);
    const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   }
   if(this.ctx.state==='suspended'||this.ctx.state==='interrupted') this.ctx.resume().catch(()=>{})
  }catch(e){this.ctx=null}
 },
 toggle(){
  this.muted=!this.muted;
  if(this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.52,this.ctx.currentTime,.014);
  $('sound').setAttribute('aria-label',this.muted?'開啟音效':'關閉音效');
  $('sound').setAttribute('aria-pressed',String(this.muted));
  $('audible').style.display=this.muted?'none':'inline';
  $('silent').style.display=this.muted?'inline':'none';
  if(!this.muted)this.tune([659,880],.07)
 },
 tone(freq,duration=.32,volume=.14,delay=0,wave='sine',end=freq,attack=.007){
  if(!this.ctx||this.muted)return;
  const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),a=c.createGain();
  o.type=wave;o.frequency.setValueAtTime(freq,t);
  if(freq!==end)o.frequency.exponentialRampToValueAtTime(end,t+duration*.75);
  a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(volume,t+attack);
  a.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(a).connect(this.master);o.start(t);o.stop(t+duration+.012)
 },
 air(freq,duration=.19,volume=.08,delay=0){
  if(!this.ctx||this.muted)return;
  const c=this.ctx,t=c.currentTime+delay,o=c.createBufferSource(),a=c.createGain(),f=c.createBiquadFilter();
  o.buffer=this.noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.81;
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(volume,t+duration*.19);
  a.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(f).connect(a).connect(this.master);o.start(t);o.stop(t+duration)
 },
 marimba(f,t=0,v=.3){this.tone(f,.72,v,t);this.tone(f*2,.20,v*.22,t,'triangle');this.tone(f*3.98,.085,v*.19,t)},
 tune(seq,step=.12){seq.forEach((f,k)=>{if(f)this.marimba(f,step*k,.19)})},
 wood(delay=0,f=290){
  this.tone(f,.14,.27,delay,'sine',f*.66,.002);this.tone(f*2.4,.064,.068,delay,'triangle',f*1.35,.002);this.air(1100,.065,.11,delay)
 },
 knock(){this.wood(0,253);this.wood(.115,295)},
 rattle(){[0,.095,.206,.335,.466,.56,.643].forEach((t,k)=>this.wood(t,260+80*Math.sin(k*7)))},
 fly(){this.tone(357,.42,.17,0,'triangle',1010,.034);this.air(1520,.39,.09);this.tone(790,.28,.07,.1,'sine',1300)},
 caw(){
  for(const [k,v] of [[1,.19],[2,.07],[3,.025]]){
   this.tone(385*k,.14,v,0,'sine',635*k,.034);
   this.tone(600*k,.32,v,.066,'sine',355*k,.022)
  }
  this.air(1050,.18,.055,.1)
 },
 rustle(){this.air(3200,.25,.105);this.air(1880,.29,.081,.06);this.wood(.08,205)},
 critter(i){this.tone(374,.18,.12,0,'sine',810);this.tone(i?580:1010,.13,.11,.088,'sine',i?910:1530);this.tone(i?980:1430,.16,.105,.192,'sine',i?700:920)},
 bells(){[784,988,1175,1568,1319].forEach((f,k)=>{this.tone(f,1.16,.095,k*.099);this.tone(f*2.73,.54,.026,k*.099)})},
 sparkle(){this.tone(498,.19,.16,0,'sine',1190);this.tune([784,1046,1319],.082)},
 gliss(){[523,587,659,784,880,1047,1319].forEach((f,i)=>this.tone(f,.37,.122,i*.055,'sine',f*1.09))},
 party(win){this.tune(win?[523,659,784,1047,0,784,880,988,1047,1319,1568]:[392,523,659,587,523,392,440,392,330,392,523],win?.125:.17)}
};
// A single frame clock. Replaying cancels both animation and delayed state transitions.
const Clock={
 time:0,last:0,jobs:new Map(),sequence:0,paused:false,frame:0,
 run(id,ms,update,done,delay=0){
  const key=id||++this.sequence;
  this.jobs.set(key,{start:this.time+delay,ms,update,done});
  if(!this.frame&&!this.paused&&!this.stepping)this.kick();
  return key
 },
 after(ms,cb,id){return this.run(id,0,null,cb,ms)},
 kick(){
  this.last=performance.now();this.frame=requestAnimationFrame(t=>this.step(t))
 },
 step(t){
  this.frame=0;if(this.paused)return;
  this.stepping=true;this.time+=Math.max(0,Math.min(t-this.last,100));this.last=t;
  for(const [key,job] of Array.from(this.jobs.entries())){
   if(this.jobs.get(key)!==job||this.time<job.start)continue;
   const p=job.ms?Math.min(1,(this.time-job.start)/job.ms):1;
   job.update?.(p);
   if(p>=1&&this.jobs.get(key)===job){this.jobs.delete(key);job.done?.()}
  }
  this.stepping=false;if(this.jobs.size&&!this.frame&&!this.paused)this.frame=requestAnimationFrame(now=>this.step(now))
 },
 pause(yes){
  this.paused=yes;
  if(yes){cancelAnimationFrame(this.frame);this.frame=0}
  else if(this.jobs.size&&!this.frame)this.kick()
 },
 clear(){this.jobs.clear();cancelAnimationFrame(this.frame);this.frame=0;this.time=0}
};
const PI=Math.PI,sin=Math.sin;
const move=(el,t)=>el.setAttribute('transform',t);
function motion(id,ms,fn,done,delay=0){
 const el=$(id);
 Clock.run('motion-'+id,ms,p=>move(el,fn(p)),()=>{el.removeAttribute('transform');done?.()},delay)
}
function spring(id,power=1){
 motion(id,450,p=>{const a=sin(p*PI*3)*Math.pow(1-p,1.6)*power;
 return at(0,-a*9,1+a*.14)})
}
function flick(id){
 motion(id,270,p=>at(0,3*sin(PI*p),1-.07*sin(PI*p)))
}
function fxGroup(inner,parent='effects'){
 const el=document.createElementNS(NS,'g');el.innerHTML=inner;$(parent).append(el);return el
}
const Effects={
 pop(x,y,count=9,size=53,kind='star'){
  const c=['#ed7660','#eec142','#83c77b','#8dc9ce','#c092d9','#f0a6ae'];
  const k=CONFIG.reduced?Math.min(4,count):count;
  for(let j=0;j<k;j++){
   const r=rnd(size*.45,size),angle=2*PI*(j+.15)/k,dx=Math.cos(angle)*r,dy=sin(angle)*r;
   let art=kind==='star'?use('twinkle'):kind==='dust'?circle(0,0,rnd(4,9),'#e0bf8d'):
    j%3===1?use('twinkle'):circle(0,0,rnd(4,7),c[j%6],'#fff5c9',1.6);
   const el=fxGroup(art);el.setAttribute('opacity',0);
   Clock.run(null,rnd(460,740),p=>{
    const u=1-(1-p)**2;
    move(el,at(x+dx*u,y+dy*u-32*sin(p*PI),.12+sin(PI*p)*.9,j*24+p*80));
    el.setAttribute('opacity',Math.min(1,(1-p)*2.6))
   },()=>el.remove(),rnd(0,85))
  }
 },
 trail(x,y){
  const el=fxGroup(use('twinkle'));move(el,at(x,y,.64));Clock.run(null,320,p=>{move(el,at(x,y+p*20,.66*(1-p),p*84))},()=>el.remove())
 },
 confetti(){
  const palette=['#ef8972','#ffc958','#81ba80','#79bbbc','#b59cd5','#efaba4'];
  const {width:w,height:h}=Layout;
  for(let i=0;i<(CONFIG.reduced?22:88);i++){
   const el=fxGroup(i%7?box(-5,-9,10,18,3,palette[i%6]):use('twinkle'),'celebration');
   const x=(i%2?.78:.22)*w,vx=rnd(-.36,.36)*w,top=rnd(.3,.9)*h,angle=rnd(0,180);
   el.setAttribute('opacity','0');
   Clock.run(null,rnd(2550,3650),p=>{
    const u=1-(1-p)**2;
    move(el,at(x+vx*u+18*sin(p*21),h*.58-4*p*(1-p)*top+p*h*.63,1,angle+630*p)+` scale(${.26+.74*Math.abs(sin(17*p))} 1)`);
    el.setAttribute('opacity',Math.min(p*11,1,4*(1-p)))
   },()=>el.remove(),rnd(0,720))
  }
 }
};

const EasterEggs={
 lastTree:-1,taps:0,tickles:0,visitors:new Set(),
 clear(){this.lastTree=-1;this.taps=this.tickles=0;this.visitors.clear()},
 quiet(){this.lastTree=-1;this.taps=0},
 tree(i){
  this.taps=this.lastTree===i?this.taps+1:1;this.lastTree=i;
  SoundEngine.rustle();
  motion('sway'+i,610,p=>`rotate(${5.5*sin(p*5*PI)*(1-p)**1.6} 0 149)`);
  const [x,y]=Layout.point('tree'+i);
  for(let j=0;j<3;j++){
   const sign=j%2?-1:1,xx=x+sign*rnd(63,101),yy=y+rnd(24,82);
   const el=fxGroup(leaf(0,0,0,['#dca66d','#bdcc69','#95bc72','#8ab99d'][(i+j)%4],.83));
   move(el,at(xx,yy,.01));
   Clock.run(null,1000+j*160,p=>{
    move(el,at(xx+sign*(sin(p*6)*21+13*p),yy+136*p,.36+.67*sin(p*PI),sign*(88+220*p)));
    el.setAttribute('opacity',Math.min(1,(1-p)*4))
   },()=>el.remove(),j*52)
  }
  if(this.taps===3){this.taps=0;this.peek(i,true)}
 },
 peek(i,loud=false){
  const el=$('pet'+i);
  if(!loud&&this.visitors.has(i))return;
  this.visitors.add(i);if(loud)SoundEngine.critter(i);
  const isBug=i===2,dir=(i===0||isBug)?-1:1;
  const duration=loud?3100:3800;
  Clock.run('visitor'+i,duration,p=>{
   const v=Math.min(1,p*6,(1-p)*4),k=1-(1-v)**3;
   let x=dir*k*(loud?[39,63,60,56][i]:29),y=8-k*4+sin(PI*p*6)*(loud?4:1.3),a=sin(PI*p*5)*6;
   if(isBug){
    const u=Math.max(0,Math.min(1,(p-.16)/.63));
    x-=30*(1-Math.cos(u*2*PI));y-=98*sin(PI*u);a-=360*u
   }
   if(i===1)y+=4*sin(PI*p*20);
   if(i===3)move($('feelers'),`scale(1 ${.35+.65*Math.min(1,Math.max(0,p*8-1.25),(1-p)*7)})`);
   el.setAttribute('opacity',Math.min(1,k*4));move(el,at(x,y,k*(loud?1:.9),a))
  },()=>{el.setAttribute('opacity',0);this.visitors.delete(i)})
 },
 crow(){
  if(GameFSM.state==='CROW_HOP')return;
  SoundEngine.caw();
  this.tickles=(this.tickles+1)%3;const flip=this.tickles===0;
  const tuft=$('crowFlower');
  const turn=(a,dy)=>`translate(0 ${dy-60}) rotate(${a}) translate(0 60)`;
  if(!flip){motion('tickle',640,p=>turn(20*sin(PI*p*4)*(1-p),-8*sin(PI*p)));return}
  motion('tickle',870,p=>turn(360*(p*p*(3-2*p)),-86*sin(PI*p)));
  Clock.after(735,()=>{
   if(GameFSM.state==='CROW_PICNIC')return;
   const [x,y]=Layout.point('crow',0,-112);
   Effects.pop(x,y,6,40);
   tuft.style.display='inline';motion('crowFlower',570,p=>at(0,-55*(1-p)**3,1,-35*(1-p)));
   motion('scarf',720,p=>at(-3*sin(4*p*PI),Math.abs(9*sin(3*p*PI))));
   Clock.after(2600,()=>{tuft.style.display='none'},'hideTuft')
  },'bloom')
 },
 note(i,j){
  if(j>=GameFSM.counts[i])return;
  SoundEngine.marimba(CONFIG.notes[i][j]);spring(`pluck${i}-${j}`,1.75);
  const [x,y]=Layout.point(`key${i}-${j}`);this.noteBubble(x,y-24,i)
 },
 noteBubble(x,y,i){
  const el=fxGroup(path('M0 0V-21L13 -17V-10L3 -14V0Z',PALETTE.faces[i%4],'#fff3d1',1.1)+oval(-4,0,7,5.5,PALETTE.faces[i%4],'#fff3d1',1.1));
  move(el,at(x,y,.25));Clock.run(null,900,p=>{
   move(el,at(x+17*sin(2*PI*p),y-78*p,.5+.65*sin(PI*p),17*sin(p*PI*3)));
   el.setAttribute('opacity',Math.min(1,(1-p)*2.4))
  },()=>el.remove())
 },
 sun(){
  SoundEngine.gliss();$('wink').style.display='inline';
  motion('shades',1340,p=>{const u=Math.min(1,p*5,(1-p)*4);return at(0,15*u,1,9*u)},()=>$('wink').style.display='none');
  motion('rays',1100,p=>at(0,0,1+.1*sin(p*5*PI),30*p));
  Effects.pop(...Layout.point('sun'),11,97)
 },
 gate(){
  SoundEngine.bells();
  motion('flags',1700,p=>`translate(${7*sin(PI*p*6)*(1-p)} 0) skewX(${-13*sin(PI*p*6)*(1-p)})`);
  Effects.pop(...Layout.point('gate',0,-24),7,54)
 },
 flora(el,i){
  const [x,y]=Layout.point(el);
  this.noteBubble(x,y,i);
  SoundEngine.tune([523,659,784,1047].slice(i%3),.09);
  if(i%3===0&&!$('visitorBird')){
   const bird=fxGroup(use('bluebird'));bird.id='visitorBird';move(bird,at(-50,100));
   Clock.run('bluebird',2600,p=>move(bird,at(-60+p*(Layout.width+120),136-62*sin(PI*p)+15*sin(PI*p*9),1.13,9*sin(PI*p*12))),()=>bird.remove())
  }
 },
 rim(){SoundEngine.knock();motion('trayKnock',300,p=>at(0,0,1,2.2*sin(p*PI*4)*(1-p)))}
};
const HelpModal={
 install(){
  const d=$('rules');
  const icons=[
   use('woodDie','scale(.32)'),
   times(4,i=>circle(i%2?11:-11,i>1?11:-11,9.2,PALETTE.faces[i],tint(PALETTE.faces[i],-.27),1.25)),
   use('basketIcon','scale(.66)'),use('birdIcon','scale(.72)'),
   path('M-3 2L-6 20H7L3 2Z','#bc8753',uInk,2)+path('M-17 -1C-23 -6 -18 -16 -10 -15Q-1 -30 10 -15C22 -16 23 -4 18 2Q17 12 1 10Q-15 12 -17 -1Z','#86b566','#516639',1.7)+
    times(4,i=>circle(i%2?7:-7,i>1?2:-9,4.4,'#e3ceaa','#80633e',1.25)),
   use('happyStar','scale(.52)')
  ];
  const texts=[
   '點擊木托盤裡的大木骰，看看擲到哪一種圖案。',
   '點擊對應顏色果樹上的水果，飛進果籃相同顏色的格子裡。',
   '可以自由挑選任一棵還有水果的樹，採摘 1 顆水果！',
   '小烏鴉會往前跳 1 塊石頭（1 → 6 號）。',
   '擲到已經空了的果樹沒關係，不用扣分，直接再擲一次就好！',
   '採完 16 顆水果就一起贏囉！要是烏鴉先踩到第 6 塊石頭進門，大家也會開心地一起開果園野餐！'
  ];
  $('ruleList').innerHTML=times(6,i=>`<div class="rule"><svg viewBox="-25 -25 50 50" aria-hidden="true">${icons[i]}</svg><p>${texts[i]}</p></div>`);
  d.querySelector('.close').onclick=$('okay').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.addEventListener('close',()=>{Clock.pause(false);board.getAnimations({subtree:true}).forEach(a=>a.play())})
 },
 open(){
  if($('rules').open)return;
  stopHold();Clock.pause(true);
  board.getAnimations({subtree:true}).forEach(a=>a.pause());
  $('rules').showModal();$('rules').querySelector('.scroll').scrollTop=0
 }
};


// Fruit ownership transfers on landing, so a flying piece still belongs to its tree.
const GameFSM={
 state:'IDLE_ROLL',face:null,crowPos:0,trees:[],counts:[],flying:null,
 get picked(){return this.counts.reduce((a,b)=>a+b,0)},
 get choosing(){return this.state==='PICK_COLOR'||this.state==='PICK_WILD'},
 get ended(){return this.state==='WIN_PARTY'||this.state==='CROW_PICNIC'},
 canPick(i,j){return this.choosing&&(this.face===4||this.face===i)&&this.trees[i][j]},
 reset(first=false){
  Clock.clear();EasterEggs.clear();stopHold();
  this.trees=Array.from({length:4},()=>Array(4).fill(true));
  this.counts=[0,0,0,0];this.crowPos=0;this.face=null;this.flying=null;
  $('finish').hidden=true;
  BoardBuilder.build();Layout.arrange();
  $('sound').setAttribute('aria-label',SoundEngine.muted?'開啟音效':'關閉音效');
  $('sound').setAttribute('aria-pressed',String(SoundEngine.muted));
  $('audible').style.display=SoundEngine.muted?'none':'inline';
  $('silent').style.display=SoundEngine.muted?'inline':'none';
  this.transition('IDLE_ROLL');
  if(!first)SoundEngine.tune([392,523,659],.085);
  const visit=()=>{
    if(!this.ended)EasterEggs.peek(0);
    Clock.after(13000,visit,'visit')
  };
  Clock.after(120,visit,'visit')
 },
 transition(next){
  this.state=next;
  board.dataset.state=next;
  const idle=next==='IDLE_ROLL';
  $('tray').classList.toggle('ready',idle);
  $('tray').setAttribute('aria-label',idle?'擲木骰':(this.choosing?'請採摘'+(this.face===4?'任一顆水果':CONFIG.fruitNames[this.face]):'木骰'));
  $('basket').classList.toggle('flashing',next==='PICK_WILD');
  for(let i=0;i<6;i++){
   $('tile'+i).classList.toggle('focus',this.face===i&&next!=='ROLLING'&&!this.ended);
   if(i>=4)continue;
   $('tree'+i).classList.toggle('dim',next==='PICK_COLOR'&&this.face!==i);
   for(let j=0;j<4;j++){
    const f=$(`fruit${i}-${j}`),b=$(`key${i}-${j}`);
    const air=this.flying&&this.flying.i===i&&this.flying.j===j;
    const hanging=this.trees[i][j]&&!air,landed=j<this.counts[i];
    f.style.display=hanging?'inline':'none';b.style.display=landed?'inline':'none';
    f.setAttribute('aria-hidden',String(!hanging));b.setAttribute('aria-hidden',String(!landed));
    f.classList.toggle('choose',this.canPick(i,j));
   }
  }
  $('score').textContent=`${this.picked} / 16`;
  $('fill').setAttribute('width',this.picked*10.1);
  this.check()
 },
 check(){
  const assert=(ok,msg)=>{if(!ok)throw new Error('Orchard invariant: '+msg)};
  assert(this.trees.flat().filter(Boolean).length+this.picked===16,'16 fruits');
  assert(this.crowPos>=0&&this.crowPos<=6&&Number.isInteger(this.crowPos),'crow');
  assert($('score').textContent===`${this.picked} / 16`,'score');
  for(let i=0;i<4;i++){
   assert(this.trees[i].length===4&&this.trees[i].filter(Boolean).length+this.counts[i]===4,'fruit color');
   assert($('tree'+i).querySelectorAll('.treeHole').length===4&&$('quad'+i).querySelectorAll('.bowlHole').length===4,'slots')
  }
 },
 roll(){
  if(this.state!=='IDLE_ROLL')return;
  const result=Math.floor(Math.random()*6);
  this.transition('ROLLING');SoundEngine.rattle();
  let prev=-1,spark=Math.random()<.44;
  const el=$('tumble'),[x,y]=Layout.point('tray');
  Clock.run('roll',CONFIG.reduced?390:765,p=>{
   const step=Math.floor(7*p);
   if(step!==prev){
    prev=step;DieView.show(step>=6?result:(result+step+1)%6);
    if(spark&&step<6)Effects.trail(x+rnd(-66,66),y+rnd(-100,5))
   }
   const u=p<.74?p/.74:1;
   const a=sin(u*PI),j=p<.74?0:sin(PI*(p-.74)/.26);
   const dx=CONFIG.reduced?0:sin(2*PI*u)*22;
   const dy=CONFIG.reduced?-8*a:-52*a-13*j;
   const rot=CONFIG.reduced?7*a:360*(1-(1-u)**1.36)+8*j;
   move(el,`translate(${dx} ${dy}) rotate(${rot}) scale(${1+.09*a+.06*j} ${1-.25*a*Math.abs(sin(3*u*PI))-.09*j})`)
  },()=>{
   move(el,'');DieView.show(result);this.face=result;SoundEngine.wood(0,280);
   this.resolve(result)
  })
 },
 resolve(face){
  if(face===5){
   this.crowPos++;this.markStone()
   this.transition('CROW_HOP');this.hop()
  }else if(face===4){
   this.transition('PICK_WILD');SoundEngine.sparkle();
   Effects.pop(...Layout.point('tray',0,-46),18,96,'rainbow')
  }else if(this.counts[face]===4){
   this.transition('EMPTY_COLOR_NOTICE');SoundEngine.sparkle();
   Effects.pop(...Layout.point('tree'+face,0,-27),19,110,'rainbow');
   Effects.pop(...Layout.point('tile'+face),9,44,'rainbow');
   Clock.after(480,()=>this.transition('IDLE_ROLL'),'empty')
  }else{
   this.transition('PICK_COLOR');SoundEngine.marimba(CONFIG.notes[face][0],0,.15)
  }
 },
 pick(i,j){
  if(!this.canPick(i,j))return;
  const k=this.counts[i],start=Layout.point(`fruit${i}-${j}`);
  this.flying={i,j};this.transition('FRUIT_FLYING');
  const [dx,dy]=slotPoint(i,k),end=Layout.point('basket',dx,dy);
  const el=fxGroup(use('piece'+i,'','filter="url(#token)"'),'flight');
  const top=Math.max(20,Math.min(start[1],end[1])-220);
  move(el,at(...start,.98));SoundEngine.fly();
  let last=0;
  Clock.run('flying',CONFIG.reduced?325:795,p=>{
   const t=p*p*(3-2*p),v=1-t;
   const x=start[0]*v+end[0]*t,y=start[1]*v*v+2*top*t*v+end[1]*t*t;
   const scale=.94-.23*t+.32*sin(p*PI)+(Layout.compact?.08*t:0);
   move(el,at(x,y,scale,-18*sin(PI*2*p)));
   if(p-last>.068&&p<.93){last=p;Effects.trail(x+rnd(-16,10),y+rnd(-3,20))}
  },()=>{
   el.remove();this.flying=null;this.trees[i][j]=false;this.counts[i]++;
   this.transition('CHECK_END');
   SoundEngine.wood(0,212);SoundEngine.marimba(CONFIG.notes[i][k],.036);
   spring('pill',.75);spring('star',1.66);spring(`pluck${i}-${k}`,1.8);
   Effects.pop(...Layout.point('basket',dx,dy),6,37);
   if(k===3)this.fullQuadrant(i);
   this.finishTurn()
  })
 },
 fullQuadrant(i){
  Clock.after(190,()=>{
   for(let j=0;j<4;j++){
    spring(`pluck${i}-${j}`,2);Effects.pop(...Layout.point('basket',...slotPoint(i,j)),5,37)
   }
   SoundEngine.tune(CONFIG.notes[i],.088)
  },'complete'+i)
 },
 markStone(){for(let i=1;i<=6;i++)$('stone'+i).classList.toggle('occupied',i===this.crowPos)},
 hop(){
  SoundEngine.caw();
  const pos=this.crowPos;
  Clock.run('jump',720,p=>{
   const [ax,ay,s]=Layout.perch(pos-1),[bx,by]=Layout.perch(pos);
   const u=Math.min(1,Math.max(0,(p-.09)/.68)),height=sin(PI*u)*(CONFIG.reduced?21:88);
   const squash=p<.09?.15*sin(PI*p/.09):p>.77?.23*sin((p-.77)*PI/.23):0;
   move($('crow'),at(ax+(bx-ax)*u,ay+(by-ay)*u-height,s));
   move($('hop'),`rotate(${sin(PI*u)*8*Math.sign(bx-ax)}) scale(${1+squash} ${1-squash})`)
  },()=>{
   Layout.setCrow(pos);move($('hop'),'');SoundEngine.wood(0,225);
   Effects.pop(...Layout.perch(pos).slice(0,2),8,34,'dust');
   this.transition('CHECK_END');this.finishTurn()
  })
 },
 finishTurn(){
  if(this.picked===16)this.end(true);
  else if(this.crowPos===6)this.end(false);
  else this.transition('IDLE_ROLL')
 },
 end(win){
  this.transition(win?'WIN_PARTY':'CROW_PICNIC');
  $('ending').textContent=win?'採果大成功！':'烏鴉來野餐囉！';
  Clock.after(790,()=>{$('finish').hidden=false;$('replay').focus({preventScroll:true})},'badge');
  Clock.after(win?570:240,()=>SoundEngine.party(win),'music');
  if(win){
   Effects.confetti();
   document.querySelectorAll('#basket .keyArt').forEach((el,i)=>{
    el.classList.add('dance');el.style.animationDelay=-(i%4)*.14+'s'
   });
   motion('wing',5000,p=>`rotate(${-48*Math.abs(sin(p*PI*13))})`);
   motion('star',3900,p=>at(6*Math.abs(sin(p*PI*6)),0,1+.24*Math.abs(sin(p*PI*6))));
   Effects.pop(...Layout.point('star'),14,66)
  }else{
   $('picnic').style.display='inline';$('crowFlower').style.display='none';$('crowHat').style.display='inline';
   motion('crowHat',540,p=>at(0,-80*(1-p)**3,1,24*(1-p)));
   motion('picnic',670,p=>at(0,0,1-(1-p)**4+.17*sin(p*3*PI)*(1-p)));
   EasterEggs.gate()
  }
  const shimmer=()=>{
   for(let i=0;i<4;i++)if(this.counts[i]){
    const k=Math.floor(Math.random()*this.counts[i]);
    Effects.pop(...Layout.point('basket',...slotPoint(i,k)),3,39)
   }
   if(!win)Effects.pop(...Layout.point('gate',4,42),5,48,'rainbow');
   else Effects.pop(...Layout.point('star'),5,48);
   Clock.after(1650,shimmer,'shimmer')
  };
  Clock.after(270,shimmer,'shimmer')
 }
};

let hold=null;
function stopHold(){
 if(hold){cancelAnimationFrame(hold.frame);hold=null}
 if($('meter'))$('meter').setAttribute('stroke-dashoffset',220)
}
function beginHold(pointer){
 if(hold||$('rules').open)return;
 SoundEngine.unlock();
 const time=performance.now();
 hold={pointer,frame:0};
 const pulse=t=>{
  if(!hold)return;
  const p=Math.max(0,Math.min(1,(t-time)/800));
  $('meter').setAttribute('stroke-dashoffset',String((1-p)*220));
  if(p>=1){stopHold();GameFSM.reset()}
  else hold.frame=requestAnimationFrame(pulse)
 };
 hold.frame=requestAnimationFrame(pulse)
}
function activate(el,ev){
 if(!el||$('rules').open)return;
 const [name,si,sj]=el.dataset.act.split(' '),i=Number(si),j=Number(sj);
 if(name==='reset')return;
 SoundEngine.unlock();
 if(name!=='tree'&&name!=='pick')EasterEggs.quiet();
 switch(name){
  case 'sound':SoundEngine.toggle();flickSound();break;
  case 'help':HelpModal.open();break;
  case 'roll':{
   if(GameFSM.ended)return;
   if(ev.detail){
    const loc=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(el.getScreenCTM().inverse());
    if(Math.hypot(loc.x,loc.y)>79)EasterEggs.rim()
   }
   if(GameFSM.choosing){
    const f=GameFSM.face;
    Effects.pop(...Layout.point(f===4?'basket':'tree'+f),7,70);SoundEngine.wood(0,295)
   }else GameFSM.roll();
   break
  }
  case 'pick':
   if(GameFSM.canPick(i,j)){EasterEggs.quiet();GameFSM.pick(i,j)}
   else if(GameFSM.state!=='FRUIT_FLYING') EasterEggs.tree(i);
   break;
  case 'tree':EasterEggs.tree(i);break;
  case 'crow':EasterEggs.crow();break;
  case 'note':EasterEggs.note(i,j);break;
  case 'gate':EasterEggs.gate();break;
  case 'sun':EasterEggs.sun();break;
  case 'flora':EasterEggs.flora(el,i);break
 }
}
function flickSound(){const el=$('sound').querySelector('.btnArt');el.id='speakerArt';flick('speakerArt')}
board.addEventListener('click',e=>activate(e.target.closest('[data-act]'),e));
board.addEventListener('pointerdown',e=>{
 if(e.button!==0||$('rules').open)return;
 SoundEngine.unlock();
 if(e.target.closest('#reset')&&!hold){
  e.preventDefault();$('reset').setPointerCapture(e.pointerId);beginHold(e.pointerId)
 }
});
board.addEventListener('pointermove',e=>{
 if(!hold||hold.pointer!==e.pointerId)return;
 const dst=new DOMPoint(e.clientX,e.clientY).matrixTransform($('reset').getScreenCTM().inverse());
 if(Math.hypot(dst.x,dst.y)>52)stopHold()
});
for(const type of ['pointerup','pointercancel','lostpointercapture']){
 document.addEventListener(type,e=>{if(hold?.pointer===e.pointerId)stopHold()})
}
window.addEventListener('blur',stopHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHold()});
board.addEventListener('keydown',e=>{
 if(!['Enter',' '].includes(e.key)||$('rules').open)return;
 e.preventDefault();if(e.repeat)return;
 const el=e.target.closest('[data-act]');
 if(el?.id==='reset')beginHold('keys');else activate(el,e)
});
document.addEventListener('keyup',e=>{if(hold?.pointer==='keys'&&['Enter',' '].includes(e.key))stopHold()});
board.addEventListener('focusout',e=>{if(e.target.id==='reset')stopHold()});
board.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
$('replay').addEventListener('click',()=>{if(GameFSM.ended)GameFSM.reset()});
let resizeFrame;
window.addEventListener('resize',()=>{
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>{Layout.arrange();SVGDefs.grain()})
});
GameFSM.reset(true);
HelpModal.install();
