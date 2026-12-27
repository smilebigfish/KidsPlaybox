'use strict';

const $=id=>document.getElementById(id), svg=$('room');
const PHASES=Object.freeze({IDLE_BAG:'IDLE_BAG',EXTRACTING:'EXTRACTING',ACTIVE_FURNITURE:'ACTIVE_FURNITURE',ACTIVE_MONSTER:'ACTIVE_MONSTER',ENDING:'ENDING'});
const {IDLE_BAG,EXTRACTING,ACTIVE_FURNITURE,ACTIVE_MONSTER,ENDING}=PHASES;
const slot=(cx,cy,w,h,r)=>({cx,cy,w,h,r});
const slots={
  rug:slot(720,775,360,120,135),bed:slot(485,625,280,165,125),
  lamp:slot(485,460,110,135,115),frame:slot(665,290,175,135,115),
  plush:slot(865,645,115,135,115),shelf:slot(1290,625,195,230,125)
};
const order=Object.keys(slots), home={x:680,y:540};
const themeNames=['bedroom','forest','beach','cloud'];
const rooms={
  bedroom:{name:'星光臥室',wall:'#1B2447',floor:'#141A33',high:'#394875',edge:'#626b98',lamp:'#FFD28A',sky:['#111b49','#21417b','#5696bb','#af9fc4'],wood:['#f4bf91','#ce8065','#985569'],cloth:['#90d8f0','#619fdc','#4e70b0']},
  forest:{name:'森林營地',wall:'#16302B',floor:'#0F211E',high:'#315c53',edge:'#598477',lamp:'#FFC078',sky:['#10253e','#245168','#3f9388','#caafb1'],wood:['#f4cc8c','#c98448','#805039'],cloth:['#a8e9bc','#66ba94','#348479']},
  beach:{name:'海邊小屋',wall:'#142D4C',floor:'#0E2038',high:'#285e80',edge:'#488199',lamp:'#FFB4A2',sky:['#131942','#2d527f','#788dc0','#f0b5ba'],wood:['#ffe0ab','#e69875','#b45f5b'],cloth:['#a4eeeb','#66bed1','#4581c2']},
  cloud:{name:'雲朵閣樓',wall:'#2B234A',floor:'#1E1836',high:'#574c84',edge:'#8170a8',lamp:'#FFE599',sky:['#1e1d53','#5a519a','#b780c2','#f6bbbd'],wood:['#ffdeb0','#e5929d','#b35f84'],cloth:['#ebcbff','#b6a2f3','#9580dc']}
};
// Each row describes one night. The same night has its own set of toys and view in each room.
const nights=[
 {motif:'star',a:'#ffcf76',b:'#ff8569',c:'#9574db',sky:'#87c8ff',trim:'#ffebac',weather:'clear'},
 {motif:'heart',a:'#ffada2',b:'#ec6181',c:'#81c9cb',sky:'#ff97ac',trim:'#ffe0b7',weather:'petals'},
 {motif:'kite',a:'#8ae1ef',b:'#468cd6',c:'#ffad5c',sky:'#5bd8fc',trim:'#c4ffff',weather:'wind'},
 {motif:'flower',a:'#ffbcce',b:'#c676c4',c:'#91cb82',sky:'#db88fd',trim:'#fff0b7',weather:'bloom'},
 {motif:'moon',a:'#b8b6ff',b:'#7470df',c:'#ffac75',sky:'#ab91ff',trim:'#ffe9ab',weather:'stars'},
 {motif:'leaf',a:'#a4e9ba',b:'#42b294',c:'#ff9c8b',sky:'#65f7d8',trim:'#f7ffbe',weather:'leaves'},
 {motif:'planet',a:'#91cbff',b:'#7780de',c:'#f791b7',sky:'#76adff',trim:'#fbf4c1',weather:'orbit'},
 {motif:'crown',a:'#ffe88a',b:'#ef964e',c:'#c18afa',sky:'#ffce85',trim:'#fff4cd',weather:'festival'}
];
const getSave=()=>{try{return JSON.parse(KPBStorage('chase-monsters-away').get('moonrooms-v1'))||{}}catch{return {}}};
const saved=getSave();
const state={
  themeId:themeNames.includes(saved.room)?saved.room:'bedroom',
  level:Number.isInteger(saved.level)&&saved.level>=0&&saved.level<8?saved.level:0,
  completed:Array.from({length:4},(_,i)=>(saved.cleared?.[i]|0)&255),
  monsterCount:[0,1,2,3].includes(saved.count)?saved.count:2,muted:saved.muted===true,
  phase:IDLE_BAG,bag:[],consecutiveMonsters:0,placedSlots:new Set(),banishedMonsters:[],
  activeItem:null,lampOn:true,idleTimer:0,epoch:0,press:null,hold:null,
  get theme(){return rooms[this.themeId]},get themeNum(){return themeNames.indexOf(this.themeId)},get design(){return nights[this.level]}
};
function persist(){try{KPBStorage('chase-monsters-away').set('moonrooms-v1',JSON.stringify({count:state.monsterCount,muted:state.muted,room:state.themeId,level:state.level,cleared:state.completed}))}catch{}}
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(attr,inside)=>`<g ${attr}>${inside}</g>`;
const at=(x,y,inside,scale=1,angle=0,attr='')=>g(`transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" ${attr}`,inside);
const paint=c=>c[0]==='@'?`url(#${c.slice(1)})`:c;
const shape=(tag,props,c,more)=>`<${tag} ${props} fill="${paint(c)}" ${more}/>`;
const p=(d,c,more='')=>shape('path',`d="${d}"`,c,more);
const e=(x,y,rx,ry,c,more='')=>shape('ellipse',`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`,c,more);
const dot=(x,y,r,c,more='')=>shape('circle',`cx="${x}" cy="${y}" r="${r}"`,c,more);
const rect=(x,y,w,h,r,c,more='')=>shape('rect',`x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`,c,more);
const stroke=(c,w)=>`stroke="${paint(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const line=(d,c,w,more='')=>p(d,'none',stroke(c,w)+' '+more);
const alpha=n=>`opacity="${n}"`;
const shadow=(x,y,w,h,opacity=.6)=>e(x,y,w,h,'@shade',alpha(opacity)+' pointer-events="none"');
const glow=(x,y,r,c='sun',a=1,ry=r)=>e(x,y,r,ry,'@'+c,alpha(a)+' pointer-events="none"');
const action=(id,label,body,attrs='')=>g(`data-action="${id}" tabindex="0" role="button" aria-label="${label}" ${attrs}`,body);
const hit=(x,y,w,h,r=0)=>rect(x-w/2,y-h/2,w,h,r,'transparent','pointer-events="all"');
const starD='M0 -20 Q2 -20 4 -15 L8 -7 17 -6 Q24 -5 19 1 L12 8 13 17 Q14 23 8 20 L0 16 -8 20 Q-14 23 -13 17 L-12 8 -19 1 Q-24 -5 -17 -6 L-8 -7 -4 -15 Q-2 -20 0 -20Z';
const star=(x,y,r,c='@gold',angle=0,more='')=>at(x,y,p(starD,c,more),r/20,angle);
const sparkD='M0 -12 Q2 -2 11 0 Q2 1 0 12 Q-2 2 -11 0 Q-2 -2 0 -12Z';
const spark=(x,y,r,c='#ffedac',more='')=>at(x,y,p(sparkD,c,more),r/12);
const eyeColor='#28264e';
function motif(x,y,r,c,angle=0,m=state.design.motif){
 let path={
 star:starD,heart:'M0 18 Q-28 -2 -17 -14 Q-8 -22 0 -12 Q10 -23 18 -12 Q26 0 0 18Z',
 kite:'M0 -21 L17 -2 0 21 -17 -2Z',flower:'M0 -10 C8 -31 24 -12 10 -5 C31 -2 16 20 6 9 C9 30 -14 23 -8 9 C-26 19 -27 -6 -11 -5 C-26 -21 0 -28 0 -10Z',
 moon:'M-3 -20 A20 20 0 1 0 20 5 A16 16 0 0 1 -3 -20Z',
 leaf:'M15 -18 Q21 12 -8 12 L-16 20 -18 17 -11 9 Q-23 -14 15 -18Z',
 planet:'M-17 0A17 17 0 1 0 17 0A17 17 0 1 0 -17 0Z',
 crown:'M-16 12L-21 -12 -9 -4 0 -18 9 -4 21 -12 16 12Z M-16 15H16V19H-16Z'}[m];
 let detail=m==='planet'?e(0,0,25,6,'none',stroke(c,3)+' transform="rotate(-24)"'):m==='flower'?dot(0,0,4,'#fff7ba'):m==='kite'?p('M0 -20L0 20 -16 -2Z','white',alpha(.43)):'';
 return at(x,y,p(path,c)+detail,r/20,angle)
}
function randGen(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function linear(id,colors,x2=0,y2=1){
 return '<linearGradient id="'+id+'" x2="'+x2+'" y2="'+y2+'">'+colors.map((item,i)=>{
   let [color,opacity=1,offset=i/(colors.length-1)]=Array.isArray(item)?item:[item];
   return `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
 }).join('')+'</linearGradient>'
}
const radial=(id,c1,c2,c3=c2,cx=.5,cy=.5,fade=false)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${fade?.5:.73}"><stop stop-color="${c1}"/><stop offset="${fade?.44:.65}" stop-color="${c2}" stop-opacity="${fade?.45:1}"/><stop offset="1" stop-color="${c3}" stop-opacity="${fade?0:1}"/></radialGradient>`;
const aura=(id,c,c2=c)=>radial(id,c,c2,c2,.5,.5,true);
function gradients(){
 const t=state.theme, d=state.design;
 return [
 linear('wall',[t.wall,t.high,t.wall],1200,665).replace('<linearGradient','<linearGradient gradientUnits="userSpaceOnUse"'),
 linear('floor',[t.wall,t.floor,t.wall,'#0F172A'],0,1080).replace('<linearGradient','<linearGradient gradientUnits="userSpaceOnUse" y1="635"'),
 linear('ceiling',[['#0F172A',.95],[t.wall,0]],0,0).replace('<linearGradient','<linearGradient gradientUnits="userSpaceOnUse" y1="-220"'),
 linear('panel',[[t.edge,.3],[t.edge,.64],[t.edge,.3]],.65,.36),
 linear('sky',t.sky),linear('glass',[['#73bbff',.09],['#6589cb',.37]]),
 linear('trim',[t.edge,t.high,t.wall]),linear('sill',[t.edge,t.high]),
 linear('wood',t.wood,.22,.91),linear('fabric',t.cloth,.12,.96),
 linear('paint',[d.a,d.b],.2,1),linear('accent',[d.a,d.c],.33,.9),
 linear('gold',['#fff8cb','#ffde80','#ffa955'],.27,1),
 linear('ivory',['#fffce3','#ffe7bc','#ffa671']),
 linear('pillow',['#fffdf0','#f8e5ce','#e4b6ab']),
 linear('stroke',[['#d5e4ff',.52],['#b7d1ff',.15]]),
 linear('pill',[['#cbdeff',.24],['#a0b2de',.18],['#7790bf',.24]],.22,1),
 linear('key',[['#f8fdff',.27],['#d6e1ff',.08],['#c4e5ff',.2]]),
 linear('tentkey',['#88ddbb','#448d82']),linear('seakey',['#76c6e6','#4167a8']),linear('cloudkey',['#c7a6e4','#7561b0']),
 linear('lampkey',['#efb96c','#a56a54']),linear('starlet',['#ffe4ab','#ff9968']),
 linear('plank',[['#bbace4',.11],['#d398db',.02]]),
 linear('hand',[['#fffcf2',.92],['#ffdfa1',.49]],.18,.93),
 linear('guide',[['#fff0ae',.04],['#fff3ba',.38]],.34,.66),
 linear('rays',[['#c2e3ff',.11],['#90c7ff',0]],.1,1),
 linear('bagRim',['#ffe499','#ffb959','#fa7650'],.05,1),
 linear('strap',['#ffedac','#ffbc58','#e57243']),
 linear('cushion',['#afa3e7','#7467ae','#443b75']),
 linear('pot',['#e4aa89','#bb7368','#844a5b'],.24,.97),
 linear('plant',['#88d5b0','#448a86','#285673'],.06,1),
 linear('plant2',['#6fabc1','#477692','#334671'],.6,.75),
 radial('moon','#fffbd1','#ffed93','#ffbc67',.4,.36),radial('bag','#ffdc82','#ffa453','#eb644c',.37,.27),
 radial('velvet','#b7abe9','#8e80cd','#635499',.39,.47),
 radial('blue','#afe4ff','#74B9FF','#4A7BD0',.35,.19),
 radial('pink','#ffc2a0','#FF8A7A','#E85D75',.35,.19),
 radial('green','#bcf8c6','#6EE7B7','#34B38A',.35,.19),
 radial('eye','#524773','#26244c','#191d40',.6,.83),
 radial('bear','#ffe3a5','#eeb577','#d27b5d',.34,.23),
 radial('lightbulb','#fffde2','#ffe9a8','#ffb864',.43,.56),
 radial('button','#ffdb9f','#fe917a','#ee6475',.35,.19),
 aura('sun','#fff0a9','#ffb859'),aura('lamp',t.lamp,'#ff914d'),aura('faint',t.edge),
 aura('moonlight','#fff0b6','#ffe077'),aura('bluehaze','#abe4ff','#84a2ff'),aura('tint',d.sky),
 aura('shade','#080c24'),aura('rosy','#ff8a7b','#fd6484'),aura('white','#fff6d7'),aura('corner',t.wall),
 `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
 <filter id="cast" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#070c20" flood-opacity=".38"/></filter>
 <filter id="shine" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <clipPath id="picture"><path transform="scale(.79 .72)" d="${artShapes[state.level]}"/></clipPath>
 <clipPath id="view"><rect x="880" y="150" width="580" height="290" rx="23"/></clipPath>`
 ].join('');
}


// The eight toys on the cord double as the room's level selector.
function garland(){
 const n=state.themeNum,bits=state.completed[n];
 let cord='M21 150 Q285.5 301 550 145';
 return line(cord,'#0d1935',5,alpha(.33)) +line(cord,'#dac4a3',2,alpha(.75))+
 dot(21,150,6,'@wood')+dot(20,149,2,'#ffe5af')+dot(550,145,6,'@wood')+dot(549,144,2,'#ffe5af')+
 times(8,i=>{
   const t=(i+.5)/8, x=21+529*t,y=150+302*t-307*t*t,h=[43,32,49,33,46,29,40,35][i],
    chosen=i===state.level,won=bits&(1<<i),a=chosen?26:20;
   let color=won?'@gold':chosen?'@gold':'#99acce';
   return at(x,y,line(`M0 0v${h-12}`,'#ecd7bf',2,alpha(.66))+dot(0,0,3.5,'#edd3a6')+
    at(0,h,action('level'+i,`第${i+1}關${won?'，已完成':''}`,
     (won||chosen?glow(0,0,chosen?78:56,'sun',chosen?.63:.39):'')+
     g('class="control"',(chosen?dot(0,0,31,'none',stroke('#fff2b7',1.7)+' opacity=".84" class="shimmer"'):'')+
     at(0,0,star(0,3,a,'#12142a',0,alpha(.28))+
     star(0,0,a,color,0,stroke(chosen||won?'#ffecad':'#dbe2ff',1.25))+
     p('M-12 -4L-5 -5 -1 -14 -2 -3 -11 0Z','#fff',alpha(.38))+
     (chosen||won?dot(-6,2,1.7,'#ad603a')+dot(6,2,1.7,'#ad603a')+line('M-2 5Q0 8 2 5','#ad603a',1.5):''),
     1,[8,-9,0,13,5,-9,8,-8][i]))+hit(0,0,65,76,24),`aria-pressed="${chosen}"`)))
 })
}
function plant(x,y,sc,flip){
 const leaf=(a,l,w,c)=>at(0,-50,p(`M0 0 C${-w*1.5} ${-l*.4} ${-w*.8} ${-l*1.05} 0 ${-l} C${w*.55} ${-l*.97} ${w*1.8} ${-l*.63} 0 0Z`,c)+
 line(`M0 1q${w*.13} ${-l*.4} 0 ${-l*.78}`,'#bcffda',2,alpha(.21)),1,a);
 return at(x,y,shadow(0,0,93,16)+g(`transform="scale(${flip} 1)"`,
 leaf(9,142,24,'@plant2')+leaf(-34,117,27,'@plant')+leaf(45,110,24,'@plant')+
 leaf(-65,79,19,'@plant2')+leaf(25,90,23,'@plant2')+leaf(-8,101,21,'@plant')+leaf(65,74,17,'@plant')+
 p('M-43 -56H43L35 -11Q33 -1 15 0H-15Q-32 0 -34 -11Z','@pot')+
 rect(-49,-66,98,17,7,'@wood')+line('M-38 -57H38','#ffe1a9',2.6,alpha(.47))+
 line('M-36 -36Q-27 -24 -18 -36Q-9 -24 0 -36Q9 -24 18 -36Q27 -24 36 -36','#ffd59f',3,alpha(.63))),sc)
}
function interior(){
 const t=state.theme,d=state.design,rng=randGen(743);
 let b=rect(-2000,-2000,5600,2649,0,'@wall')+rect(-2000,-2000,5600,2000,0,'@ceiling')+
 glow(260,300,720,'faint',.27,600)+glow(433,563,585,'lamp',.12,510)+glow(1284,367,659,'bluehaze',.095)+
 glow(1570,35,492,'shade',.27);
 b+=times(105,i=>{
  let x=20+rng()*1560,y=111+rng()*478;
  return i%4===0?spark(x,y,rng()*7+2,t.edge,alpha(.32)):dot(x,y,1+rng()*2,'#e7ceff',alpha(.12))
 });
 b+=rect(-2000,635,5600,2300,0,'@floor')+rect(-2000,605,5600,32,0,t.wall,alpha(.69))+
 rect(-2000,604,5600,29,0,'@trim',alpha(.77))+rect(-2000,604,5600,3,1,t.edge,alpha(.72))+
 rect(-2000,616,5600,2,0,t.edge,alpha(.31))+rect(-2000,634,5600,6,0,'#0c1027',alpha(.31));
 b+=times(6,i=>{
   const y=[640,685,738,807,900,1012][i],h=[45,53,69,93,112,126][i],x0=[-278,-92,-351,-208,-275,-39][i];
   return times(9,k=>{
    const x=x0+402*(k-2);
    return rect(x,y,400,h-2,4,'@plank',alpha(.36+(k*i%3)*.2))+line(`M${x+4} ${y+1}h391`,'#b0b3da',1.6,alpha(.055))+
     (k%2?line(`M${x+137} ${y+h*.6} q68 -3 144 0`,'#a4abbe',2,alpha(.038)):'')
   })
 });
 b+=p('M875 406L1455 412 1127 900 257 900Z','@rays',alpha(.59))+
 glow(855,722,598,'bluehaze',.12,185)+glow(130,830,608,'tint',.08,258)+glow(1537,829,451,'shade',.53,255)+
 glow(84,695,353,'shade',.41,185);
 b+=g('id="softPool"',glow(456,448,548,'lamp',.36,455)+glow(467,686,548,'lamp',.27,206));
 b+=g('id="cord"',garland());
 b+=plant(1501,691,1.02,-1);
 // Wooden blocks in the corner of the playroom
 const cube=(x,y,ang,col,icon)=>at(x,y,
  rect(-28,-25,56,55,8,'#372d51')+rect(-28,-29,56,54,8,col)+
  rect(-24,-25,48,46,7,'none',stroke('#ffeac2',2)+` opacity=".42"`)+motif(0,-2,14,'#ffe3af',0,icon),1,ang);
 b+=g('opacity=".82"',shadow(72,724,104,19)+cube(46,692,-5,'#ad656b','heart')+cube(105,695,1,'#57759c',d.motif)+cube(71,638,5,'#bd8c63','star'));
 $('interior').innerHTML=b;
 $('lampGlow').innerHTML=glow(485,463,344,'lamp',.37,325)+glow(485,475,167,'moonlight',.19,199);
}
function cloud(x,y,s,c,a){
 return at(x,y,p('M-68 0C-104 0 -97 -34 -69 -32C-69 -55 -41 -65 -21 -52C-4 -100 60 -79 56 -39C99 -42 107 -1 76 0Z',c,alpha(a)),s)
}
function pine(x,y,s,c){
 return at(x,y,p('M0 -112L-20 -66 -10 -69 -32 -31 -19 -33 -43 -2H-4V12H5V-2H43L19 -33 31 -30 11 -69 21 -66Z',c),s)
}
function house(x,y,sc,col){
 return at(x,y,rect(-17,-18,34,20,2,col)+rect(7,-32,5,14,1,col)+p('M-23 -17L-2 -35 23 -17Z',col)+
 rect(-9,-14,6,7,1,'#ffd78e')+rect(3,-14,6,7,1,'#ffbd74')+glow(0,-11,23,'lamp',.29),sc)
}
function vista(){
 let k=state.themeNum,rng=randGen(333+state.level*768+304*k),d=state.design;
 let art=rect(873,137,599,312,0,'@sky')+glow(1127,423,413,'tint',.27,211);
 art+=cloud(957,315,.82,'#b7dafa',.106)+cloud(1048,319,.51,'#8ab9eb',.11)+cloud(1457,326,.79,'#f1cde6',.16);
 const skyStar=(i,bonus=false)=>{
   let x=885+rng()*573,y=154+rng()*193;
   if(Math.hypot(x-1365,y-235)<56||Math.hypot(x-1020,y-212)<26||Math.hypot(x-1256,y-188)<21||(x>1050&&x<1210&&y<305))return '';
   let a=i%8===0?5+rng()*6:1+rng()*1.4;
   return g(`class="twinkle" style="--d:-${i*.63}s;--t:${2.2+rng()*3.2}s"`,a>=5?glow(x,y,a*3.2,'moonlight',.32)+spark(x,y,a,'#fff4bd'):dot(x,y,a,bonus?'#fff3b9':'#eefaff',alpha(.51+rng()*.47)))
 };
 art+=times(42,skyStar)+g('id="bonusStars"',times(37,i=>skyStar(i,true)))+
 at(1020,212,g('class="twinkle"',glow(0,0,41,'moonlight',.48)+spark(0,0,15,'#fff0ab')))+
 at(1256,188,g('class="twinkle" style="--d:-1.3s"',glow(0,0,22,'moonlight',.45)+spark(0,0,10,'#ffefae')));
 if(k===0||k===1){
   let land=k?['#286466','#1c484e','#132f39']:['#395986','#22416a','#13294f'];
   art+=p('M864 370Q974 286 1083 367 Q1167 416 1277 354 Q1394 299 1470 337V453H864Z',land[0])+
   p('M852 348 Q912 316 1008 379 T1217 373 Q1325 334 1440 393 L1470 369 V457 H849Z',land[1]);
   if(k===0)art+=house(1221,378,.68,land[2])+house(1282,371,1,land[2])+house(1325,376,.72,land[2])+house(1051,395,.72,land[2]);
   art+=times(k?21:14,i=>{
      const x=860+32*i+(k?0:i*16), y=404+15*Math.sin((x-915)/81);
      return pine(x,y,(k?.54:.18)+rng()*.38+(i<2?.35:0),i%3===0?land[1]:land[2])
   })+p('M866 372 Q1020 456 1218 389T1470 377V452H874Z',land[2])+
   times(18,i=>dot(866+i*37,419+15*Math.sin(i*.31),14+rng()*23,k?'#112e34':'#132746'));
   if(k===1)art+=times(5,i=>at(903+114*i,340+rng()*66,g(`class="firefly" style="animation-delay:-${i*1.5}s"`,glow(0,0,24,'sun')+dot(0,0,4,'#fffe9b'))));
 }else if(k===2){
   art+=rect(869,358,602,90,0,'#296397')+line('M880 359H1464','#f5c3ba',3,alpha(.92))+
   p('M1170 440Q1183 404 1225 391Q1263 361 1310 369Q1345 383 1408 362L1466 327V440Z','#1e4171')+
   times(23,i=>line(`M${883+rng()*567} ${370+rng()*68}h${8+rng()*43}`,'#addbff',1.7,alpha(.48)))+
   p('M1289 336L941 318V228Z','#ffe8a1','class="beam" opacity=".23"')+
   at(1289,336,rect(-8,-9,16,13,2,'#ffeaa3')+p('M-14 -9L0 -21 14 -9Z','#dc6b76')+p('M-8 3H8L13 36H-13Z','#ffe2c4')+
    p('M-9 13H9L11 24H-11Z','#db6476')+glow(0,-3,29,'lamp',.78));
 }else{
    art+=g('class="drift"',cloud(929,384,1.12,'#c199e1',.9)+cloud(1144,406,1.34,'#e1acd9',.9)+cloud(1342,396,.9,'#feaacc',.85)+cloud(1462,384,1.35,'#e2bcf5',.9))+
    cloud(1006,460,1.8,'#867ac2',1)+cloud(1250,459,1.57,'#8e80ce',1)+cloud(1462,463,1.6,'#7362ae',1)
 }
 art+=weather(d.weather,rng);
 return art;
}


function moon(){
 const crescent='M-8 -49 A51 51 0 1 1 -49 21 A45 45 0 0 0 -8 -49Z';
 return at(1365,235,glow(0,0,110,'moonlight',.48)+glow(0,0,71,'sun',.52)+
  action('moon','月亮',g('id="moonBody"',
   p(crescent,'@moon')+line('M8 -45Q36 -40 45 -11','#ffffdc',3,alpha(.66))+
   dot(14,-27,6,'#ffce6f',alpha(.6))+dot(26,-21,3,'#ffce6f',alpha(.63))+
   dot(3,39,3.5,'#ffc46d',alpha(.57))+dot(-9,38,2.1,'#ffc46d',alpha(.55))+
   at(14,15,glow(-19,5,11,'rosy',.8,6)+glow(19,5,11,'rosy',.8,6)+
   g('id="moonOpen" class="blink"',e(-12,-1,3.1,4.7,'#77513c')+e(12,-1,3.1,4.7,'#77513c')+dot(-13,-3,1.1,'white')+dot(11,-3,1.1,'white'))+
   line('M-16 0q4 6 8 0 M8 0q4 6 8 0','#825039',2.6,'id="moonWink"')+
   line('M-4 5Q0 10 4 5','#825039',2.35,'id="moonSmile"')+
   line('M-4 6Q0 10 4 6','#825039',2.35,'id="sleepGrin"')+
   e(0,8,5,7,'#9c533e','id="moonMouth"'),1,-31)
  )+hit(0,0,135,139,55)))
}
function shutters(side){
 const sash=`M0 4 L-66 -20 Q-75 -23 -75 -13 L-75 299 Q-75 307 -65 304 L0 284 Z`;
 return g(`transform="translate(${side===1?883:1457} 151) scale(${side} 1)"`,
 p('M-67 -19L-81 -16L-81 298L-67 305Z','@trim')+
 p(sash,'@glass',stroke(state.theme.edge,10))+
 p('M-68 66L-24 4 -5 12 -5 36 -68 123Z M-68 168L-5 78 -5 92 -68 185Z','#aacbff',alpha(.15))+
 p('M-73 136L0 139V149L-73 149Z','@sill')+
 line('M-70 -16L-1 7V282L-71 303','#acaad1',3,alpha(.56))+
 line('M-68 -9V295','#8da1ca',2,alpha(.42))+
 line('M-80 132 Q-93 130 -93 144 V166 Q-93 174 -80 173','#e7bf92',6,alpha(.67))+
 rect(-6,14,7,47,3,'@wood')+rect(-6,220,7,47,3,'@wood'))
}
function windowArt(){
 $('landscape').innerHTML=
 rect(857,144,626,320,28,'#0c142e',alpha(.49))+rect(859,135,622,319,29,'@sill')+
 rect(871,142,598,304,24,'#151e42',stroke('#9b9dbe',3))+g('clip-path="url(#view)"',vista()+'<g id="shoot"></g>'+moon())+
 rect(879,149,582,292,21,'none',stroke('#141f47',5)+' opacity=".37"')+
 rect(852,443,638,18,7,state.theme.wall)+rect(843,436,654,16,5,'@sill')+rect(843,435,654,5,2,'#a0a5c4',alpha(.85))+
 shutters(1)+shutters(-1)
}


const buddies=[
 {body:'pink',feet:'#d95373',cheek:'#ff606e',horn:'#ffd295',tummy:'#ffe3c0'},
 {body:'blue',feet:'#4d75d1',cheek:'#ff94ac',horn:'#ffcc88',tummy:'#d6efff'},
 {body:'green',feet:'#27a684',cheek:'#ff9c98',horn:'#fee29c',tummy:'#dbffd4'}
];
function monsterFace(b,peek){
 const eyes=[-1,1].map(f=>at(26*f,-23,
  e(0,1,18.6,20.2,'#f9fbff')+e(-f*1.8,1,14.4,16,'@eye')+
  e(-f*1.7,9,9,5,'#726eb9',alpha(.6))+dot(-f*2-5,-6,5.6,'white')+dot(-f*2+5,5,2.9,'white'))).join('');
 return e(-46,-1,11.5,6.6,b.cheek,alpha(.89))+e(46,-1,11.5,6.6,b.cheek,alpha(.89))+
  line('M-50 -3l-2 4m9 -4l-2 4M44 -3l-2 4m9 -4l-2 4','#ffe7d2',1.35,alpha(.6))+
  g('class="blink"',eyes)+
  (peek?p('M-11 -4Q0 0 11 -4 C12 10 -10 15 -11 -4Z',eyeColor)+p('M-7 5Q-2 -1 7 5Q1 12 -7 5Z','#ff7895'):
  line('M-11 -3Q-2 9 10 -3',eyeColor,4.4))+
  dot(-42,-47,3,'#fff',alpha(.41))+dot(-34,-53,1.9,'#fff',alpha(.45))
}
function monster(idx,mode='main'){
 const b=buddies[idx],skin='@'+b.body,peek=mode==='peek';
 let body='';
 for(let f of [-1,1]){
    body+=g(`transform="scale(${f} 1)"`,
     p('M29 -57 Q54 -62 54 -79 Q56 -87 63 -79 Q79 -55 55 -38Z',b.feet,alpha(.83))+
     p('M32 -57 Q53 -64 55 -82 Q57 -90 63 -81 Q75 -58 54 -43Z','@ivory')+
     line('M49 -65Q57 -58 64 -61',b.horn,5)+
     at(32,71,e(0,0,16,22,b.feet)+e(1,2,15,18,skin)+line('M-3 17L-3 12 M4 16L4 11',b.feet,1.9,alpha(.58)),1,-14))
 }
 body+=p('M-70 3 C-70 -46 -47 -70 -8 -70 C37 -75 69 -46 70 6 C74 55 48 73 0 74 C-49 74 -74 49 -70 3Z',skin)+
 p('M-25 -61 Q-14 -68 -13 -77 Q-12 -90 4 -75 Q21 -84 17 -74 L12 -66 23 -64Z',skin)+
 p('M-15 -69Q-11 -74 -11 -79Q-4 -79 0 -73Z','white',alpha(.42))+
 e(0,39,42,29,b.tummy,alpha(.72))+e(-11,26,17,6,'white',alpha(.19))+
 monsterFace(b,peek);
 if(state.level>0) body+=at(1,39,motif(0,0,13,state.design.c,3),1,0,alpha(.86));
 const arm=p('M56 -9 Q76 -15 81 -31 Q83 -39 87 -37 L90 -32 Q92 -44 97 -41 Q100 -40 99 -32 Q106 -38 108 -33 Q110 -30 106 -25 Q117 -28 114 -20 Q96 13 60 24 Q52 19 56 -9Z',skin)+
 line('M72 11Q98 -2 107 -18',b.feet,3.6,alpha(.35));
 if(!peek)body+=g('transform="scale(-1 1)"',arm);
 body+=g(mode==='main'?'':'class="wave"',arm);
 if(peek) body+=at(-60,4,e(0,1,17,22,skin),1,35);
 return body
}
function bagArt(){
 const d=state.design;
 let art=shadow(0,95,176,27,.82)+e(0,71,134,39,'@cushion')+e(0,64,134,34,'@velvet')+
 e(0,62,133,34,'none',stroke('#efcffc',3.6)+' opacity=".77"')+
 e(0,67,115,23,'none',stroke('#dacbf8',1.7)+' stroke-dasharray="6 7" opacity=".77"')+
 line('M-105 88L-113 94M105 88l8 6M-75 96l-5 7M75 96l5 7','#504785',3,alpha(.68))+
 shadow(2,65,103,21,.75);
 art=g('transform="translate(-5 0) scale(.747 1)"',art);
 art+=g('id="bagGlow"',glow(0,-11,193,'sun',.45,189)+glow(0,8,145,'sun',.44,142)+
  g('class="shimmer"',spark(-93,-36,13)+spark(99,-5,10)+spark(-105,16,7)+spark(86,-47,6)+
  dot(78,-26,3,'#fff4cc')+dot(-84,-61,3,'#ffdc89')));
 if(state.monsterCount)art+=at(-16,-120,g('id="peek"',at(0,0,monster(1,'peek'),.96,-9)));
 const sack=p('M-29 -48 Q-40 -57 -48 -73 Q-53 -81 -42 -83 Q-29 -80 -18 -88 Q-3 -97 11 -88 Q22 -84 37 -87 Q54 -89 44 -71 L28 -48Z','@bagRim')+
  p('M-45 -78 Q-31 -75 -17 -83 Q-1 -91 9 -84 Q22 -79 38 -82 Q42 -78 35 -75 Q20 -68 4 -75 Q-1 -79 -16 -74Q-32 -67 -45 -78Z','#c56047')+
  line('M-42 -80Q-29 -78 -18 -85Q-4 -93 10 -86Q22 -81 39 -84','#ffe29b',4)+
  p('M-29 -71Q-13 -67 -10 -48L-19 -49Z M11 -48L25 -70Q25 -58 20 -50Z','#c35e3e',alpha(.56))+
  p('M-27 -50 C-59 -36 -77 -4 -76 36 Q-78 46 -83 55 Q-91 71 -72 70 L-52 68 Q-1 82 56 68 Q88 76 82 57 L76 41 C78 2 62 -31 28 -50Z','@bag')+
  p('M-73 16 C-73 55 -32 75 23 69 Q52 65 71 46 L76 62 Q53 61 45 71 Q-14 82 -55 67 L-79 66Z','#c94d4c',alpha(.34))+
  p('M-29 -45Q-38 -27 -40 -15Q-27 -34 -22 -42L-19 -25 -9 -45 M12 -44L16 -22 19 -40 33 -28 27 -46Z','#db6548',alpha(.73))+
  line('M-64 6Q-59 -15 -42 -26','#ffde9d',5,alpha(.62))+
  line('M-25 -48Q-2 -42 24 -48','#b96039',12)+line('M-26 -49Q-4 -44 25 -50','@gold',6)+
  line('M19 -49C15 -71 -7 -71 3 -57Q10 -49 22 -50C38 -75 65 -57 46 -48Q37 -44 22 -49Q45 -39 43 -15M22 -49Q23 -39 15 -24','#bd6041',8)+
  line('M19 -50C15 -72 -7 -72 3 -58Q10 -50 22 -51C38 -76 65 -58 46 -49Q37 -45 22 -50Q45 -40 43 -16M22 -50Q23 -40 15 -25','@gold',4.7)+
  dot(22,-50,6,'@gold')+dot(43,-15,5,'@gold')+dot(15,-24,4.8,'@gold')+
  motif(0,21,33,'#df714a',-5)+motif(0,17,33,'#fff3ba',-5)+
  (state.level===0?at(0,17,dot(-9,4,2.5,'#885341')+dot(9,4,2.5,'#885341')+line('M-4 8q4 5 8 0','#885341',2),1,-5):'')+
  spark(-40,9,6,'#ffe9ad')+spark(39,32,7,'#ffe9ad')+dot(49,22,2,'#ffecac');
 art+=g('id="jiggle"',g('class="bagBreath"',sack))+hit(0,-17,214,235,40);
 $('pouch').innerHTML=at(245,615,action('bag','抽一件玩具',art))
}
function people(){
 $('visitors').innerHTML=state.banishedMonsters.map((idx,i)=>at(955+i*110,385,
   action('visitor'+i,'和小怪獸打招呼',shadow(0,51,55,9)+at(0,0,g(`id="friend${i}"`,monster(idx,'sill')),.55,i%2?-6:5)+hit(0,0,108,115,26)))).join('')
}


function panel(x,w){
 return rect(x,32,w,74,37,'@pill',stroke('@stroke',2.2)+' filter="url(#cast)"')+
 rect(x+3,35,w-6,68,34,'none',stroke('#b6c3f4',1)+' opacity=".13"')
}
function countArt(){
 return rect(253,43,182,52,26,'#131c38',alpha(.56))+
  times(3,i=>{
   const lit=i<state.monsterCount;
   return at(291+i*52,69,(lit?glow(0,1,33,'rosy',.62):'')+
    p('M-16 -5Q-22 -13 -17 -19 Q-13 -13 -8 -13 Q0 -16 8 -13 Q14 -14 17 -19 Q22 -11 16 -5 C26 9 14 17 0 17 C-15 17 -25 8 -16 -5Z',lit?'@button':'#475569')+
    (lit?line('M-10 -7Q-7 -10 -3 -10','#ffd5ad',2.8,alpha(.78)):'')+
    e(-7,2,2.15,3.25,lit?'#8d3e55':'#28354e')+e(7,2,2.15,3.25,lit?'#8d3e55':'#28354e')+
    (lit?line('M-2 5Q0 8 2 5','#8d3e55',1.8):''),.94)
  })
}
function themeIcon(i){
 const a=['#fff0ae','#d6f7b2','#d8faff','#f2e2ff'][i],b=['#ffc581','#235e58','#a4e9ff','#c6a6eb'][i];
 return [
  p('M-12 -18H12L19 2H-19Z',a)+rect(-10,16,20,4,2,b)+e(0,9,7.5,8,b)+line('M0 7V0 M13 1v8',a,2.3)+dot(13,9,2,a),
  at(-15,11,pine(0,0,.24,b))+at(16,10,pine(0,0,.28,b))+
  p('M-20 15L0 -15 20 15Z',a)+p('M-7 15L0 -1 7 15Z',b)+line('M-4 -20L3 -10M4 -20L-2 -11',a,2.2),
  p('M-15 1Q-26 -4 -18 -11Q-18 -17 -12 -16Q-6 -22 0 -17Q6 -17 6 -11Q12 -5 -1 1L-5 5H-11Z',a)+
  line('M-10 -1L-17 -10M-8 -1L-10 -15M-6 -1L-2 -13',b,1.6)+p('M-22 14Q-13 9 -5 13Q4 15 6 6 C11 -11 27 2 18 13Q21 2 14 6Q14 23 -6 17Q-14 14 -22 17Z',a),
  at(6,-1,p('M-7 11C-10 1 -17 -2 -14 -11C-11 -23 9 -23 13 -12C18 -3 10 2 6 11Z',a)+
    p('M-4 9Q-14 -14 0 -19Q-6 -10 -2 9M4 9Q14 -14 0 -19Q6 -10 2 9',b)+rect(-4,13,8,6,1.5,a))+
    cloud(-12,13,.13,a,1)
 ][i]
}
function speaker(){
 const c='#ffefc6';
 return p('M-19 -7H-12L-1 -16Q3 -19 3 -14V14Q3 19 -1 16L-12 7H-19Q-21 7 -21 4V-4Q-21 -7 -19 -7Z',c)+
 (state.muted?line('M10 -6L21 6M21 -6L10 6',c,4):line('M10 -8Q17 0 10 8 M16 -14Q29 0 16 14',c,3.9))
}
function drawHud(){
 const t=state.themeNum;
 let hud=panel(40,410)+`<text x="63" y="81" fill="#F8FAFC" font-size="34" stroke="#F8FAFC" stroke-width=".7">趕走小怪獸</text>`+
 action('count','調整小怪獸數量',g('class="control"',countArt())+hit(341,69,194,74,37))+
 panel(615,370)+times(4,i=>{
   const active=i===t,col=['lampkey','tentkey','seakey','cloudkey'][i];
   return at(668+i*88,69,
    (active?glow(0,0,58,'sun',.52)+dot(0,0,33,'none',stroke('#ffcc62',4)+' filter="url(#shine)"')+dot(0,0,33,'none',stroke('#ffe59a',2)):'')+
    action('theme'+i,rooms[themeNames[i]].name,g('class="control"',
     dot(0,3,29,'#111c39',alpha(.38))+dot(0,0,28,'@'+col,stroke('@stroke',1.35))+
     dot(0,0,25,'none',stroke('white',1)+` opacity=".1"`)+themeIcon(i))+
     hit(0,0,84,77,37),`aria-pressed="${active}"`))
 })+panel(1380,180);
 const key=dot(0,3,28,'#162441',alpha(.53))+dot(0,0,28,'@key',stroke('@stroke',1.25));
 hud+=at(1429,69,action('sound',state.muted?'開啟聲音':'關閉聲音',g('class="control"',key+g('id="speaker"',speaker()))+hit(0,0,86,74,32),`aria-pressed="${state.muted}"`))+
 at(1512,69,glow(0,0,58,'sun',0).replace('opacity="0"','id="halo"')+
 action('reset',state.phase===ENDING?'下一關':'長按重新開始',g('class="control"',key+
  line('M12 -11 A16 16 0 1 0 15 6 M13 -19V-9H3','#ffebbd',4.6))+
  dot(0,0,34,'none',stroke('#ffda82',4.6)+' id="progress" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"')+
  dot(0,0,34,'none',stroke('#ffde87',4)+' id="replay"')+hit(0,0,84,74,36)));
 $('hud').innerHTML=hud
}


const frameOutline='M-75 -67H75Q87 -67 87 -55V55Q87 67 75 67H-75Q-87 67 -87 55V-55Q-87 -67 -75 -67Z';
const shelfOutline='M-79 -114H79Q97 -114 97 -96V99Q97 115 82 115H-82Q-97 115 -97 99V-96Q-97 -114 -79 -114Z';
const lampD=[
 'M-29 -65H29Q36 -65 38 -57L54 -9Q56 -1 45 0H15V9C38 22 30 44 17 52H22Q30 52 30 64H-30Q-30 52 -22 52H-17C-30 44 -38 22 -15 9V0H-45Q-56 -1 -54 -9L-38 -57Q-36 -65 -29 -65Z',
 'M-23 -45C-22 -76 22 -76 23 -45H33L46 -23Q48 -13 40 -12V39Q54 45 44 64H-44Q-54 45 -40 39V-12Q-48 -13 -46 -23L-33 -45Z',
 'M-54 -10Q-54 -63 0 -63T54 -10Q55 5 44 6C31 6 60 50 33 49Q21 48 19 14C8 13 24 65 0 65C-24 65 -8 13 -19 14Q-21 48 -33 49C-60 50 -31 6 -44 6Q-55 5 -54 -10Z',
 'M0 -65V-45L20 -15 51 -9Q59 -6 51 3L32 24 35 54Q36 66 26 61L0 48 -26 61Q-36 66 -35 54L-32 24 -51 3Q-59 -6 -51 -9L-20 -15 0 -45'
];
const bedD=[
 'M-139 71V-67Q-139 -82 -128 -82Q-117 -82 -117 -72V-46Q-80 -69 -42 -41H94V-49Q94 -63 108 -63H124Q139 -63 139 -48V71Q139 82 128 82H116Q105 82 105 71V59H-112V71Q-112 82 -125 82H-129Q-139 82 -139 71Z',
 'M-138 64L-31 -66Q-15 -84 14 -79L53 -65Q63 -63 73 -48L138 62Q144 80 120 80H-124Q-143 80 -138 64Z',
 'M-128 24 Q-159 -19 -115 -35Q-119 -75 -62 -62Q-36 -91 0 -75Q36 -91 62 -62Q119 -75 115 -35Q159 -19 128 24Q143 66 100 74H-100Q-143 66 -128 24Z',
 'M-115 4C-127 -53 -80 -65 -50 -51C-30 -91 39 -93 63 -42C96 -56 124 -30 114 1C156 13 144 72 100 65Q75 94 36 71Q5 93 -25 72Q-65 94 -94 68C-147 75 -158 16 -115 4Z'
];
const bearD='M-44 -34C-66 -57 -38 -81 -20 -60Q0 -67 20 -60C38 -81 66 -57 44 -34Q49 -12 33 0C44 6 66 23 52 35Q46 41 32 34C56 60 23 77 10 61H-10C-23 77 -56 60 -32 34Q-46 41 -52 35C-66 23 -44 6 -33 0Q-49 -12 -44 -34Z';
const plushD=[bearD,
 'M-44 -24L-46 -61Q-44 -72 -33 -63L-15 -46Q0 -52 15 -46L33 -63Q44 -72 46 -61L44 -24Q62 0 31 9Q64 42 32 37Q47 66 17 65L-20 65Q-51 66 -34 39C-66 39 -56 20 -31 9Q-61 0 -44 -24Z',
 'M-10 -54 Q0 -75 10 -54L23 -21 46 -16Q66 -12 51 6L31 21 34 51Q36 71 18 60L0 48 -18 60Q-36 71 -34 51L-31 21 -51 6Q-66 -12 -46 -16L-23 -21Z',
 'M-52 -31Q-49 -65 -21 -58Q1 -79 24 -56Q53 -57 49 -29Q67 -12 46 3Q61 40 29 44Q34 66 17 66H-17Q-34 66 -29 44Q-61 40 -46 3Q-67 -12 -52 -31Z'];
function outline(id){
 let i=state.themeNum;
 switch(id){
  case 'frame':return [artShapes[state.level],artShapes[state.level]];
  case 'shelf':return [shelfOutline,'M-80 -97H80V-44H-80Z M-80 -27H80V27H-80Z M-80 44H80V98H-80Z'];
  case 'lamp':return [lampD[i],['M-48 -2H45 M39 0V20 M-18 52H18','M-38 -14H38M-39 41H39M-24 -44H24','M-50 0Q-35 15 -15 0Q0 15 15 0Q35 15 50 0','M0 -64V-43'][i]];
  case 'bed':return [bedD[i],['M-116 -43V26H96V-42 M-116 7H96 M-54 -41Q-46 -4 -54 25 M-120 44H115','M-132 64H135 M-66 53L-11 -23L40 55 M-3 -75L75 55','M-126 21Q-4 -20 127 21 M-61 -58L-27 -8 M61 -58L27 -8','M-111 5H107 M-97 35Q-46 -4 2 35Q55 -5 90 36'][i]];
  case 'plush':return [plushD[i],['M-29 1Q0 18 29 1','M-32 7Q0 21 32 7','','M-34 0Q0 23 34 0'][i]];
  case 'rug':return ['M-179 0A179 59 0 1 0 179 0A179 59 0 1 0 -179 0Z','M-151 0A151 41 0 1 0 151 0A151 41 0 1 0 -151 0Z']
 }
}
function addTargets(){
 $('targets').innerHTML=order.map(id=>{
   let s=slots[id],[outside,inside]=outline(id);
   let main=p(outside,'inherit','stroke="inherit"'),detail=inside?p(inside,'none',(id==='frame'?'transform="scale(.80 .75)" ':'')+'stroke="inherit" stroke-width="3.3" stroke-dasharray="9 10" opacity=".77"'):'';
   let glowline=p(outside,'none',stroke('#ffd282',7)+' filter="url(#soft)" opacity=".32" stroke-dasharray="11 11"');
   let art=glowline+g(`id="line-${id}" fill="#ffe4b3" fill-opacity=".13" ${stroke('#ffe6b4',4.3)} stroke-opacity=".92" stroke-dasharray="11 11"`,main+detail);
   if(id==='lamp')art=action('lamp','切換燈光',art+hit(0,0,157,156,35));
   return at(s.cx,s.cy,art,1,0,`id="target-${id}"`)
 }).join('');
 $('placed').innerHTML=order.map(id=>at(slots[id].cx,slots[id].cy,'',1,0,`id="fixed-${id}"`)).join('');
}
function guide(id){
 order.forEach(key=>{
   $('line-'+key).classList.toggle('match',key===id);
   $('target-'+key).classList.toggle('mutedSlot',!!id&&key!==id);
 })
}
function rug(){
 const t=state.themeNum,d=state.design;
 let c=[['#d26861','#ff9575','#ffcca0'],['#418776','#7bc68d','#e0efad'],['#348bbb','#6bcde0','#ddfcfb'],['#a676cd','#d2aaf3','#ffebc1']][t];
 if(state.level)c=[d.b,d.a,d.trim];
 let art=shadow(0,13,203,67)+e(0,4,180,60,c[0])+e(0,-1,180,59,c[1])+e(0,-1,165,49,'none',stroke(c[2],7))+
 e(0,-1,147,41,c[0],alpha(.25))+e(0,-1,173,55,'none',stroke('#fff0c2',1.8)+' stroke-dasharray="5 8" opacity=".62"');
 if(t===0)art+=times(7,i=>at((i-3)*37,-1,p('M-3 -29L-3 29',c[0],stroke(i%2?c[2]:c[0],i%2?9:15)),1,26,alpha(.32)));
 if(t===1)art+=p('M-99 11Q-43 -54 108 -16Q51 44 -99 11Z','#428976')+line('M-108 12L91 -13M-36 4L-11 -20M-7 0L28 14M27 -5L54 -21',c[2],3);
 if(t===2)art+=times(3,i=>at(-98,-18+i*17,line('M0 0q14 13 28 0t28 0t28 0t28 0t28 0t28 0t28 0',c[2],5),1,0,alpha(.78)));
 if(t===3)art+=['#f38088','#ffc070','#ffed97','#79d8c6','#868dee'].map((co,i)=>p('M-92 14Q0 -61 92 14','none',stroke(co,9)+` transform="translate(0 ${i*7-18})"`)).join('')+cloud(-81,26,.36,'white',.94)+cloud(81,26,.36,'white',.94);
 return art+motif(-129,0,11,c[2],-8)+motif(129,0,11,c[2],8)
}
function bed(){
 const theme=state.themeNum,d=state.design,quilt=state.level?'@paint':'@fabric';
 let art=shadow(0,76,161,19,.81);
 const cushion=at(-80,-26,rect(-38,-19,76,39,15,'@pillow')+line('M-25 -12h46','white',3,alpha(.58)),1,-9);
 if(theme===0) art+=rect(-139,-82,24,164,10,'@wood')+rect(-133,-74,5,143,2,'#ffe7b0',alpha(.34))+
   rect(-122,8,245,51,5,'@wood')+rect(-121,-24,245,55,11,'@pillow')+cushion+
   p('M-56 -42 Q-36 -47 83 -44Q124 -45 130 -20L134 37Q62 44 -42 40Q-58 40 -58 30Z',quilt)+
   rect(-65,-45,32,88,8,'@pillow')+
   line('M-19 -31H111 M-21 29H121','#fff',2,alpha(.5)+' stroke-dasharray="5 7"')+
   rect(102,-63,37,145,11,'@wood')+rect(109,-55,7,126,4,'#ffe9b4',alpha(.38))+
   times(3,i=>motif(i*37+2,-3,i===1?15:8,d.trim,i*20-10));
 if(theme===1) art+=p(bedD[1],'@paint')+p('M-138 68L-20 -77L72 70Z','#ffcc81')+
   p('M-88 65L-20 -35L43 65Z','#453855')+line('M-20 -73L72 68H129','#ffefa9',5)+
   rect(-86,23,127,42,20,'@fabric')+at(-55,48,cushion,.62)+rect(-44,18,92,51,15,quilt)+
   times(3,i=>line(`M${-26+i*23} 25v37`,'#fceabf',3,alpha(.62)))+motif(49,-15,15,d.trim);
 if(theme===2)art+=p(bedD[2],'@accent')+
   times(5,i=>at(0,23,e(0,-49,31,50,i%2?'#ffc5bc':'#ffe0cf',alpha(.84)),1,34*(i-2)))+
   e(0,24,126,36,'@pillow')+at(-18,25,cushion,.8)+rect(-120,14,240,53,26,quilt)+
   times(5,i=>motif(i*41-84,41,10,d.trim,i*8));
 if(theme===3)art+=p(bedD[3],'@pillow')+rect(-109,-24,214,60,30,quilt)+at(-17,7,cushion,.85)+motif(32,-5,14,d.trim)+
    cloud(0,59,1.33,'#fffdf8',1)+times(6,i=>dot(i*38-95,44+8*Math.cos(i),27,'#fffdf8'));
 return art
}
function smallFace(x,y,s=1){
 return at(x,y,e(-15,-1,3.7,5,eyeColor)+e(15,-1,3.7,5,eyeColor)+dot(-16,-3,1.4,'white')+dot(14,-3,1.4,'white')+
 e(-22,6,5.5,3.1,'#ff9690')+e(22,6,5.5,3.1,'#ff9690')+
 line('M-4 5Q0 10 4 5',eyeColor,2.2),s)
}
function lamp(){
 const i=state.themeNum;
 let art=shadow(0,64,58,8)+glow(0,-13,113,'sun',.63,110).replace('opacity=', 'class="lightPart" opacity=');
 if(i===0)art+=rect(-29,51,58,13,6,'@wood')+rect(-9,-9,18,28,6,'#ce8360')+
   e(0,30,27,25,'@paint')+e(-10,20,7,4,'#fff7b0',alpha(.55))+
   line('M39 -4V20','#ffca71',2)+dot(39,21,4,'@gold')+
   p('M-35 -61Q-32 -65 0 -65T35 -61L54 -6Q55 0 0 1T-54 -6Z','#8c6b77')+
   g('class="lightPart"',p('M-35 -61Q-32 -65 0 -65T35 -61L54 -6Q55 0 0 1T-54 -6Z','@lightbulb')+
    e(0,-61,35,5,'#fff5bd')+line('M-50 -6Q0 3 50 -6','#fffad0',4))+motif(0,30,10,'#ffecb3');
 if(i===1)art+=line('M-22 -39C-26 -76 26 -76 22 -39','#fdcf7f',5)+
   rect(-37,-31,74,76,22,'#7f5747')+rect(-33,-20,66,66,14,'@lightbulb','class="lightPart"')+
   p('M-32 -43H32L46 -20Q46 -12 38 -12H-38Q-47 -12 -46 -20Z','@paint')+rect(-45,39,90,25,9,'@paint')+
   line('M-38 -13V42M38 -13V42','#d09c62',7)+motif(0,12,16,'#fffed2');
 if(i===2)art+=times(5,j=>line(`M${j*18-36} 2q-8 11 0 20t0 ${20+4*(j%2)}`,[state.design.a,'#ffb6d9'][j%2],12))+
   p('M-54 -5C-54 -82 54 -82 54 -5Q54 10 37 6Q29 15 14 5Q0 16 -14 5Q-31 14 -39 6Q-54 10 -54 -5Z','@accent')+
   e(0,-20,48,39,'@lightbulb','class="lightPart"')+smallFace(0,-16)+motif(-31,-38,7,'#fff9df');
 if(i===3)art+=line('M0 -65V-35','#ffe599',3)+star(0,8,52,'@paint')+star(0,8,49,'@lightbulb',0,'class="lightPart"')+smallFace(0,13);
 return art
}


function frame(){
 const i=state.themeNum,d=state.design;
 let art=rect(-72,-51,144,102,0,'@sky')+
  dot(-43,-24,12,d.trim)+spark(48,-22,7)+spark(4,-37,5);
 switch(i){
  case 0:art+=p('M-69 30L-18 -21 45 49H-69Z','#d2e7ff')+
     p('M-69 30L-34 -5 -25 -2 -15 -8 -5 0 1 -1 45 49H-69Z','#698fbd')+
     p('M-24 49L29 -7 69 28V49Z',d.b)+p('M11 12L29 -7 48 10 33 6 26 14 22 9Z','#fff4da')+
     p('M-69 35Q-17 14 69 44V49H-69Z','#437994')+pine(-43,43,.32,'#234f72')+pine(-25,47,.24,'#285577');break;
  case 1:art+=line('M-67 39L65 28','#825454',10)+
     p('M-29 -29L-10 -19H11L30 -29Q24 -12 30 2C40 45 -40 49 -30 1Z','@bear')+
     e(0,18,16,14,'#ffedbc')+times(2,j=>dot(-13+j*26,-2,14,'#ffedbc')+dot(-13+j*26,-2,7,eyeColor)+dot(-15+j*26,-4,3,'white'))+
     p('M-4 7H4L0 13Z','#c2723b');break;
  case 2:art+=p('M-69 16Q-40 25 0 19T69 15V49H-69Z','#4c8bbc')+
     p('M-38 12H43L30 26H-27Z','@wood')+
     p('M-27 7L0 -35V7Z',d.b)+p('M5 -25L36 7H5Z','#fff0c1')+
     line('M-49 32q11 9 22 0t22 0t22 0t22 0','#a5edff',4);break;
  case 3:art+=p('M-10 17C-12 6 -29 3 -25 -17C-19 -43 19 -43 25 -17C29 3 12 6 10 17Z','@paint')+
     e(0,-10,10,24,'#fff0ac')+rect(-9,21,18,11,3,'@wood')+cloud(-42,37,.27,'#ffe9dc',.9)+cloud(44,20,.26,'#ffdfdf',.93);break;
 }
 return art
}
function plush(){
 let i=state.themeNum,d=state.design;
 let art=shadow(0,62,63,10);
 if(i===2)return art+p(plushD[2],'@paint')+smallFace(0,0,1.1)+dot(0,-35,4,'#fff0b9')+
   times(5,j=>at(0,0,dot(0,-41,2.9,'#ffe8be'),1,j*72))+motif(0,27,9,d.trim);
 let color=i===0?'@bear':i===1?'@bag':'#fff3d4';
 art+=e(0,27,34,33,color)+e(0,31,22,23,'#fff3d5');
 for(let f of [-1,1]){
  art+=at(32*f,19,e(4*f,0,13,21,color),1,-f*44)+at(23*f,49,e(0,0,17,18,color)+e(0,2,11,11,i===2?'#ffc08e':'#eda289'),1,5*f);
  if(i===0) art+=dot(f*30,-49,17,color)+dot(f*30,-49,10,'#e79672');
  if(i===1)art+=at(f*28,-39,p('M-18 9L2 -26Q6 -33 10 -21L19 12Z',color)+p('M-5 3L5 -14 12 5Z','#f6b69a'),1,f*15);
 }
 if(i===3)art+=times(9,j=>at(0,-19,dot(0,-32,17,color),1,40*j))+e(0,-19,37,30,'#e1a484');
 else art+=e(0,-23,45,35,color)+
   (i===1?p('M-44 -26Q-8 -29 0 -2Q8 -29 44 -26Q42 11 0 13Q-42 11 -44 -26Z','#fff0cc'):e(0,-11,20,14,'#fff1cf'));
 art+=smallFace(0,-20,1.19)+e(0,-16,5,3.5,eyeColor)+
   line('M-22 10Q0 19 22 10',d.b,9)+motif(0,16,12,d.a);
 return art
}
function shelf(){
 let i=state.themeNum,d=state.design;
 const toys=['#ffb179','#e27576','#7ac8c6','#94a5eb','#ffdb77',d.c];
 let art=shadow(0,116,127,14)+rect(-97,-114,194,229,14,'@wood');
 const book=(x,y,n)=>at(x,y,times(n,j=>{
  let h=31+(j*8+state.level*5)%17;
  return rect(j*15,-h,14,h,2,toys[(j+state.level)%6])+rect(j*15+1,5-h,12,3,1,'#fff8cd',alpha(.68))+rect(j*15+1,-8,12,2,1,'#fff8cd',alpha(.66))
 }));
 const cone=at(0,-20,e(0,0,15,20,'@bear')+
   times(4,j=>at(0,j*7-10,line('M-10 0L-5 4 0 0 5 4 10 0','#a65d39',3))));
 const shell=p('M0 0L-19 -17Q-25 -27 -14 -30Q-12 -42 -3 -37Q7 -44 11 -33Q23 -33 21 -22Z','@pillow')+
   line('M0 -5L-12 -27 M0 -5V-32 M0 -5L12 -25','#f3b4a7',2.8);
 const ornament=[at(0,-21,star(0,0,20,'@gold')+smallFace(0,1,.45)),cone,shell,at(0,-18,cloud(0,8,.22,'#fff4fb',1))][i];
 for(let k=0;k<3;k++){
  let y=-97+k*70;
  art+=rect(-80,y,160,54,4,i===3?'#815785':'#764857')+rect(-79,y+6,158,48,4,'@wood',alpha(.29))+
  line(`M-78 ${y+55}H78`,'#ffe1af',3,alpha(.71));
  const n=(k+state.level)%3,b=y+53;
  if(n===0)art+=book(-71,b,5)+at(42,b,ornament);
  if(n===1)art+=rect(-67,b-34,60,34,5,'@fabric')+rect(-69,b-37,64,8,3,'#fff5c6')+motif(-37,b-17,9,d.trim)+book(13,b,4);
  if(n===2)art+=times(3,j=>at(-46+j*45,b-17,rect(-19,-18,37,35,4,toys[(j+i+state.level)%6])+motif(0,0,10,'#fff1cf',0,j===1?d.motif:['heart','star','moon'][j])));
 }
 if(i===1)art+=times(3,j=>at(-84+j*84,-106,motif(0,0,10,'#9fcb84',30,'leaf')));
 if(i===2)art+=times(3,j=>line(`M-86 ${-37+j*70}q43 -5 87 0t84 0`,'#864f49',2,alpha(.33)));
 return art
}
const furniture={rug,bed,lamp,frame:wallArt,plush,shelf};
function setDown(id){
 $('target-'+id).setAttribute('display','none');
 let support='';
 if(id==='lamp'){
   if(state.themeNum<2)support=rect(-58,61,116,11,5,'@wood')+line('M-53 63H53','#ffdcac',2,alpha(.7))+p('M-42 72H-24L-42 88Z M42 72H24L42 88Z',state.theme.wood[2]);
   else support=line('M0 -64V-106','#ddd0a7',2.6)+dot(0,-106,5,'@gold')
 }
 let art=support+g('class="landing"',furniture[id]());
 $('fixed-'+id).innerHTML=id==='lamp'?action('lamp','切換燈光',art+hit(0,0,148,150,24)):art
}


// A different little night scene for every stop on the garland.
function weather(kind,rng){
 const d=state.design;
 const fall=m=>times(9,i=>at(897+i*47,160,g(`class="fall" style="animation-delay:-${i*4.12}s;animation-duration:${8+rng()*6}s"`,motif(0,0,5+rng()*4,d.a,i*72,m))));
 switch(kind){
  case 'petals':
   return [[947,238,1.1],[995,266,.71],[1237,286,.66]].map(([x,y,s],i)=>at(x,y,g(`class="swing" style="animation-delay:-${i*2}s"`,line('M0 21C15 40 -16 46 -6 65','#eeccbd',1.8)+motif(0,0,27,'@paint',0,'heart')+e(-10,-9,5,3,'#ffe7d4',alpha(.66))+p('M0 19L-5 24H5Z',d.b)),s,-7*i)).join('');
  case 'wind':
   return at(962,234,g('class="swing"',line('M0 25Q12 50 -30 66T-51 116','#ffeec4',2)+
    motif(0,0,30,'@paint',0,'kite')+p('M-26 -3L0 31V-3Z',d.c)+p('M25 -3L0 -32V-3Z','#ffd389')+
    at(-12,58,p('M-9 -5L9 5V-5L-9 5Z',d.c),1,-12)+at(-44,73,p('M-9 -5L9 5V-5L-9 5Z',d.a),1,-23)),1,-18)+
    line('M1186 320Q1238 293 1272 315Q1294 330 1304 311M1225 332Q1247 321 1275 334','#d2f3ff',2.6,alpha(.51));
  case 'bloom':
   return line('M878 236Q925 184 1039 166 M929 199Q929 230 967 245M983 175L960 152','#4a385a',8)+
    times(11,i=>motif(890+13*i,201-i*3.4+rng()*20,rng()*9+9,i%3?d.a:'#f990af',i*13,'flower'))+fall('flower');
  case 'stars':return times(3,i=>at(1050+i*159,170+i*27,g(`class="comet" style="animation-delay:-${i*3.42}s"`,line('M0 0L97 -34','#ffebac',2.6,alpha(.69))+glow(0,0,23,'sun',.76)+spark(0,0,12))));
  case 'leaves':return line('M875 165Q928 187 963 150M920 169Q968 210 1010 191','#4b7267',4)+
   times(7,i=>motif(886+i*19,181+i*4,15+i%2*4,i%2?d.a:'#6ab883',-32+i*9,'leaf'))+fall('leaf');
  case 'orbit':return at(950,249,glow(0,0,75,'bluehaze',.34)+e(0,0,53,10,'none',stroke('#ffcbe4',5))+dot(0,0,30,'@paint')+line('M-27 0Q0 17 39 6','#ffcbe4',5)+dot(-5,-14,6,'white',alpha(.24)),1,-21)+
   at(1244,274,dot(0,0,16,'@accent')+dot(-18,-24,5,'#ffd69f'));
  case 'festival':return [929,983,1240,1286,1438].map((x,i)=>{
    const lantern=glow(0,0,45,'sun',.63)+rect(-8,-22,16,44,3,'#f7936e')+rect(-16,-19,32,38,12,'@gold')+
     line('M-14 -7H14 M-14 5H14','#ff9867',2,alpha(.84))+line('M0 21V33','#ff9768',4);
    return at(x,150,g(`class="swing" style="animation-delay:-${i*.98}s"`,
     line(`M0 0V${71+(i%2)*67}`,'#ffcb9b',1.6)+at(0,58+(i%2)*67,lantern)),.88)
   }).join('');
  default:return ''
 }
}
const artShapes=[
 frameOutline,
 'M-87 0A87 67 0 1 0 87 0 A87 67 0 1 0 -87 0Z',
 'M-86 -10L-13 -64Q0 -71 13 -64L86 -10V52Q86 66 72 66H-72Q-86 66 -86 52Z',
 'M-83 0Q-98 -40 -60 -44Q-47 -77 -9 -62Q11 -80 35 -58Q71 -65 71 -32Q97 -24 82 9Q92 42 61 48Q51 73 22 61Q-3 78 -27 60Q-59 74 -65 45Q-95 41 -83 0Z',
 'M-86 55V-5A86 62 0 0 1 86 -5V55Q86 67 74 67H-74Q-86 67 -86 55Z',
 'M-58 -67H58L87 -38V38L58 67H-58L-87 38V-38Z',
 'M-18 67A69 67 0 1 1 -18 -67H18A69 67 0 1 1 18 67Z',
 'M-85 53V-49Q-85 -61 -75 -55L-45 -37 -10 -63Q0 -71 10 -63L45 -37 75 -55Q85 -61 85 -49V53Q85 67 71 67H-71Q-85 67 -85 53Z'
];
function wallArt(){
 let n=state.level,shape=artShapes[n];
 return at(0,6,p(shape,'#12152b',alpha(.31)))+
   p(shape,n%2?'@paint':'@wood')+
   g('transform="scale(.89 .86)"',p(shape,'#fff4cc'))+
   g('clip-path="url(#picture)"',frame())+
   (n?motif(0,51,10,'@gold'):motif(65,-43,8,'@gold',10))
}


class AudioEngine {
 init(){
  try{
   if(!this.ctx){
    let Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    this.ctx=new Context();
    this.master=this.ctx.createGain();
    this.master.gain.value=state.muted?0:.48;
    this.master.connect(this.ctx.destination)
   }
   if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')this.ctx.resume().catch(()=>{});
  }catch{this.ctx=null}
 }
 mute(){if(this.ctx)this.master.gain.setTargetAtTime(state.muted?0:.48,this.ctx.currentTime,.025)}
 tone(a,b,dur,volume=.17,delay=0,type='sine'){
  const ctx=this.ctx;if(!ctx||state.muted)return;
  const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay;
  osc.type=type;
  osc.frequency.setValueAtTime(a,t);
  if(Array.isArray(b))b.forEach((f,i)=>osc.frequency.exponentialRampToValueAtTime(f,t+dur*(i+1)/b.length));
  else if(b)osc.frequency.exponentialRampToValueAtTime(b,t+dur*.85);
  amp.gain.setValueAtTime(0,t);
  amp.gain.linearRampToValueAtTime(volume,t+Math.min(.023,dur*.2));
  amp.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(amp);amp.connect(this.master);
  osc.start(t);osc.stop(t+dur+.01);
 }
 playBagShake(){
   const c=this.ctx;if(!c||state.muted)return;
   const data=c.createBuffer(1,Math.floor(c.sampleRate*.08),c.sampleRate),a=data.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/a.length)*.36;
   let src=c.createBufferSource(),f=c.createBiquadFilter();src.buffer=data;f.type='lowpass';f.frequency.value=1000;
   src.connect(f);f.connect(this.master);src.start();
   this.tone(220,360,.18,.24,.04)
 }
 playItemPop(){this.tone(392,523,.14,.22);this.tone(523,523,.34,.09,.09)}
 playSnapGood(last=false){(last?[523,659,784,1046]:[523,659,784]).forEach((v,i)=>this.tone(v,v,.58,.155,i*.06,'triangle'))}
 playBounceBack(){this.tone(260,190,.16,.19)}
 playMonsterToss(){this.tone(320,780,.34,.2);this.tone(470,890,.38,.09,.09)}
 giggle(){this.tone(580,658,.13,.17);this.tone(720,836,.2,.16,.105)}
 playLampToggle(on){this.tone(on?620:420,null,.045,.18,0,'triangle')}
 playMoonYawn(){this.tone(523,[392,330],.65,.155);this.tone(1046,784,.9,.04)}
 playEndingLullaby(){[523,659,784,988,1046].forEach((v,i)=>{this.tone(v,0,1.9,.13,i*.18);this.tone(v*2,0,1.15,.03,i*.18)})}
}
const sound=new AudioEngine();


const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
const mix=(a,b,t)=>a+(b-a)*t;
const quad=(a,b,c,t)=>mix(mix(a,b,t),mix(b,c,t),t);
const smooth=t=>t*t*(3-2*t);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function later(ms,fn){
 const epoch=state.epoch;
 return setTimeout(()=>{if(epoch===state.epoch)fn()},ms)
}
function tween(duration,update,finish=()=>{}){
 const epoch=state.epoch,start=performance.now();
 let cancelled=false;
 const tick=t=>{
  if(cancelled||epoch!==state.epoch)return;
  let f=clamp((t-start)/duration,0,1);
  update(f);
  if(f===1)finish();else requestAnimationFrame(tick)
 };
 requestAnimationFrame(tick);
 return ()=>{cancelled=true}
}
function put(el,x,y,sc=1,a=0){el.setAttribute('transform',`translate(${x} ${y}) rotate(${a}) scale(${sc})`)}
function add(layer,markup){
 let n=document.createElementNS(svg.namespaceURI,'g');
 n.innerHTML=markup;$(layer).appendChild(n);
 return n
}
function burst(x,y,r=90,count=9){
 const n=add('fx',times(count,i=>g('',i%3===2?dot(0,0,4,'#fff2aa'):spark(0,0,i%3===1?11:16,i%2?'#fffbd8':'#ffcf66'))));
 const rays=Array.from(n.children).map((el,i)=>({el,a:Math.PI*2*i/count-.55,r:r*(.79+Math.random()*.4)}));
 tween(870,f=>{
   const a=(1-(1-f)**3),b=1-smooth(clamp((f-.33)/.67,0,1));
   for(const q of rays)put(q.el,x+Math.cos(q.a)*q.r*a,y+Math.sin(q.a)*q.r*a+19*f*f,(.34+Math.sin(Math.PI*f)*.98)*b,90*f);
   n.setAttribute('opacity',b);
 },()=>n.remove())
}
function jiggle(little=false){
 const node=$('jiggle');
 state.shakeStop?.();
 state.shakeStop=tween(280,f=>put(node,0,0,1,Math.sin(4*Math.PI*f)*(little?4:8)),()=>node.removeAttribute('transform'))
}
const handPath='M44 66 Q34 63 24 58 Q16 56 14 63 Q12 69 20 74 L47 91 Q62 100 82 89 Q104 76 98 53 L88 31 Q85 25 79 27 Q76 28 75 33 L72 28 Q68 21 62 24 Q57 25 57 32 L53 28 Q49 22 43 25 Q38 27 38 34 L12 2 Q8 -4 2 0 Q-4 4 0 11Z';
const hand=at(0,0,p(handPath,'@hand',stroke('#fff6d7',4.7))+
 line('M38 34L45 44 M57 32L62 39 M75 33L78 38','#fff7e4',4.2),.86,-7,`filter="url(#cast)" opacity=".9"`);
function hideHint(){
 state.hintId=(state.hintId||0)+1;
 clearTimeout(state.idleTimer);$('handHint').replaceChildren()
}
function hintAfter(ms=5000){
 hideHint();
 state.idleTimer=later(ms,showHint)
}
function showHint(){
 hideHint();
 if(state.press||state.activeItem?.dragging)return;
 if(state.phase===IDLE_BAG){
   $('handHint').innerHTML=at(245,613,g('class="ripple"',dot(0,0,96,'none',stroke('#fff3b6',3.5))+dot(0,0,110,'none',stroke('#fff5c3',2.5)+' opacity=".78"')))+
    at(272,638,g('class="tapHand"',hand));
   return
 }
 const mon=state.phase===ACTIVE_MONSTER;
 if(!mon&&state.phase!==ACTIVE_FURNITURE)return;
 const id=state.hintId,item=state.activeItem;
 const dest=mon?{cx:1196,cy:323}:slots[item.slotId],
  dx=dest.cx-home.x,dy=dest.cy-home.y,len=Math.hypot(dx,dy),
  a=mon?{x:756,y:471}:{x:home.x+dx/len*44,y:home.y+dy/len*44},
  b=mon?{x:877,y:292}:{x:(a.x+dest.cx)*.5-dy/len*42,y:(a.y+dest.cy)*.5+dx/len*42},
  c={x:dest.cx,y:dest.cy},curve=`M${a.x} ${a.y} Q${b.x} ${b.y} ${c.x} ${c.y}`,
  arrow=at(c.x,c.y,p('M4 0L-27 -14Q-32 -17 -30 -11L-26 0 -30 11Q-32 17 -27 14Z','#fff0b8'),mon?1.1:.93,Math.atan2(c.y-b.y,c.x-b.x)*180/Math.PI);
 $('handHint').innerHTML=(mon?p(curve+`Q${b.x-80} ${b.y-20} 704 452Z`,'@guide'):'')+
  g('filter="url(#shine)"',line(curve,'#ffefb2',5,'stroke-dasharray="6 14"')+arrow)+g('id="demoHand"',hand);
 const node=$('demoHand'),start=performance.now(),duration=mon?2450:2300;
 function draw(now){
   if(id!==state.hintId||!node.isConnected)return;
   let f=((now-start)%duration)/duration,t=smooth(clamp((f-.18)/.53,0,1));
   put(node,quad(home.x+34,b.x,c.x,t),quad(home.y+7,b.y,c.y,t),.93+.08*Math.cos(t*6));
   node.setAttribute('opacity',Math.min(1,clamp((.92-f)*8,0,1)+.04));
   requestAnimationFrame(draw)
 }
 draw(start)
}
const constellations=[
 [[-60,-3],[-20,-6],[0,-50],[21,-6],[60,-3],[1,42]],
 [[0,40],[-58,-6],[-32,-33],[0,-13],[32,-33],[58,-6]],
 [[-50,33],[-28,9],[-47,-20],[2,-43],[44,-8],[-4,33]],
 [[-49,24],[-52,-23],[0,-9],[49,-25],[51,23],[0,12]],
 [[34,28],[-19,37],[-49,-3],[-10,-37],[15,-11],[1,17]],
 [[-50,36],[-22,4],[-34,-27],[10,-21],[53,-36],[24,14]],
 [[-64,2],[-27,-23],[16,-38],[55,-9],[26,20],[-30,29]],
 [[-44,24],[-62,-22],[-22,-3],[0,-33],[27,-1],[58,-25]]
];
function lightStars(){
 const k=state.placedSlots.size,m=constellations[state.level],d=state.design;
 const lit=m.slice(0,k);
 if(!$('pattern'))$('landscape').insertAdjacentHTML('beforeend','<g id="pattern" transform="translate(1130 236)"></g>');
 $('pattern').innerHTML=(k>1?line('M'+lit.map(s=>s.join(' ')).join('L')+(k===6?'Z':''),d.trim,2,alpha(.7)):'')+
   lit.map(([x,y])=>glow(x,y,17,'moonlight',.78)+spark(x,y,9,'#fff7bd')).join('')+
   (k===6?at(0,1,g('class="shimmer"',motif(0,0,14,d.a))):'');
 const [x,y]=lit[k-1];
 burst(1130+x,236+y,27,6)
}
function lampToggle(on=!state.lampOn,play=true){
 state.lampOn=on;
 svg.classList.toggle('dark',!on);
 if(play)sound.playLampToggle(on)
}
function yawn(play=true){
 if(play)sound.playMoonYawn();
 clearTimeout(state.wakeTimer);
 svg.classList.remove('dreaming');
 void svg.getBoundingClientRect().width;
 svg.classList.add('dreaming');
 state.wakeTimer=later(1850,()=>svg.classList.remove('dreaming'));
 if(state.themeNum===3){
   let n=add('shoot',line('M0 0L114 -44','#fff8c9',3,alpha(.58))+spark(0,0,15,'#fff7cc'));
   tween(1150,f=>{put(n,1290-f*370,164+f*158);n.setAttribute('opacity',Math.sin(Math.PI*f))},()=>n.remove())
 }
}
function cheer(i){
 let n=$('friend'+i);if(!n)return;
 sound.giggle();
 clearTimeout(n.cheerTimer);n.classList.remove('hop','excited');void n.getBoundingClientRect().width;
 n.classList.add('hop','excited');n.cheerTimer=later(1200,()=>n.classList.remove('hop','excited'))
}
function ending(){
 state.phase=ENDING;
 hideHint();svg.classList.add('busy');
 state.completed[state.themeNum]|=1<<state.level;
 $('cord').innerHTML=garland();persist();
 $('hud').querySelector('[data-action="reset"]').setAttribute('aria-label','下一關');
 later(600,()=>{
  lampToggle(false,false);
  svg.classList.add('resting');yawn(false);sound.playEndingLullaby();
  $('zCloud').innerHTML=times(3,i=>at(399,567,g(`class="sleepZ" style="animation-delay:${i*1.6}s"`,line('M-9 -10H9L-9 10H9','#fff0bf',4.5))))
 });
 later(2500,()=>svg.classList.add('again'))
}


function resetRoom(animate=true){
 ++state.epoch;
 hideHint();
 Object.assign(state,{
  phase:IDLE_BAG,activeItem:null,placedSlots:new Set(),banishedMonsters:[],press:null,hold:null,
  bag:order.map(slotId=>({kind:'furniture',slotId})),consecutiveMonsters:0,lampOn:true
 });
 for(let i=0;i<state.monsterCount;i++)state.bag.push({kind:'monster',monsterIdx:[1,2,0][i]});
 svg.setAttribute('class','');
 for(const name of ['visitors','stage','fx','zCloud'])$(name).replaceChildren();
 $('defs').innerHTML=gradients();
 interior();windowArt();addTargets();bagArt();drawHud();
 if(animate){
   persist();
   $('welcome').setAttribute('opacity',.48);
   tween(420,f=>$('welcome').setAttribute('opacity',.48*(1-f)**2));
 }else $('welcome').setAttribute('opacity',0);
 showHint()
}
function drawToken(){
 const options=state.bag.filter(t=>state.consecutiveMonsters<2||t.kind==='furniture');
 const pick=options[Math.floor(Math.random()*options.length)];
 if(!pick)return null;
 state.bag.splice(state.bag.indexOf(pick),1);
 state.consecutiveMonsters=pick.kind==='monster'?state.consecutiveMonsters+1:0;
 return pick
}
function transformItem(x,y,scale=1,angle=0){
 const a=state.activeItem;if(!a)return;
 a.x=x;a.y=y;put($('moving'),x,y,scale,angle)
}
function tapBag(){
 if(state.phase!==IDLE_BAG){
   jiggle(true);
   if(state.phase===ACTIVE_FURNITURE||state.phase===ACTIVE_MONSTER)showHint();
   return
 }
 const token=drawToken();
 if(!token)return;
 state.phase=EXTRACTING;hideHint();
 svg.classList.add('busy');
 jiggle();sound.playBagShake();
 const mon=token.kind==='monster',s=mon?{w:212,h:192}:slots[token.slotId];
 state.activeItem={...token,id:mon?token.monsterIdx:token.slotId,x:245,y:615,homeX:home.x,homeY:home.y,pointerId:null,dragging:false};
 const art=mon?monster(token.monsterIdx):furniture[token.slotId]();
 $('stage').innerHTML=at(245,600,g('id="floatWrap"',
   glow(0,3,Math.max(s.w*.8,140),'moonlight',.44,Math.max(s.h*.82,131))+
   action('piece',mon?'送小怪獸到窗邊':'移動家具',g('filter="url(#cast)"',art)+hit(0,0,Math.max(183,s.w+28),Math.max(174,s.h+28),35))),0,0,'id="moving"');
 later(130,()=>{
   sound.playItemPop();
   tween(500,f=>{
    const t=1-(1-f)**1.48;
    transformItem(quad(245,459,680,t),quad(574,259,540,t),Math.min(1,t*1.55)+.085*Math.sin(Math.PI*t),-12*Math.sin(Math.PI*t))
   },()=>{
    transformItem(home.x,home.y);state.phase=mon?ACTIVE_MONSTER:ACTIVE_FURNITURE;
    $('floatWrap').classList.add('float');guide(token.slotId);
    if(!state.press)showHint();else hintAfter();
   })
 })
}
function place(){
 const item=state.activeItem;
 if(state.phase!==ACTIVE_FURNITURE||!item)return;
 const id=item.slotId,s=slots[id];
 state.activeItem=null;
 $('stage').replaceChildren();hideHint();guide(null);
 state.placedSlots.add(id);setDown(id);
 const done=state.placedSlots.size===6;
 sound.playSnapGood(done);burst(s.cx,s.cy,Math.max(s.w*.57,s.h*.58)+31);
 lightStars();
 if(done){ending();return}
 state.phase=IDLE_BAG;svg.classList.remove('busy');hintAfter(5000)
}
function bounce(){
 const a=state.activeItem;
 if(!a)return;
 const x=a.x,y=a.y;
 hideHint();sound.playBounceBack();state.phase=EXTRACTING;
 tween(320,f=>{
   let t=1-(1-f)**2*Math.cos(f*4.7);
   transformItem(mix(x,home.x,t),mix(y,home.y,t),1+.056*Math.sin(2*Math.PI*f))
 },()=>{
   transformItem(home.x,home.y);
   state.phase=a.kind==='monster'?ACTIVE_MONSTER:ACTIVE_FURNITURE;
   hintAfter()
 })
}
function toss(){
 const a=state.activeItem;
 if(state.phase!==ACTIVE_MONSTER||!a)return;
 state.phase=EXTRACTING;hideHint();sound.playMonsterToss();
 let x=a.x,y=a.y,to=955+state.banishedMonsters.length*110;
 $('floatWrap').classList.remove('float');
 tween(760,f=>{
    const t=smooth(f);
    transformItem(quad(x,(x+to)*.5+52,to,t),quad(y,Math.max(80,Math.min(y,385)-235),385,t),1-.45*t,16*Math.sin(2*Math.PI*t)+t*5)
 },()=>{
   state.banishedMonsters.push(a.monsterIdx);
   $('stage').replaceChildren();state.activeItem=null;
   people();sound.giggle();burst(to,385,59,7);
   state.phase=IDLE_BAG;svg.classList.remove('busy');hintAfter()
 })
}
function screenPoint(event){
 const pt=svg.createSVGPoint();
 pt.x=event.clientX;pt.y=event.clientY;
 return pt.matrixTransform(svg.getScreenCTM().inverse())
}
function inWindow(pt){return pt.x>=880&&pt.x<=1480&&pt.y>=150&&pt.y<=460}
function wantsFlight(start,end,a,maxMotion){
 let dx=end.x-start.x,dy=end.y-start.y;
 return inWindow(end)||inWindow(a)||(dx>25&&dy< -25&&Math.hypot(dx,dy)>=60)||maxMotion<18
}
function moveTo(pt){
 let a=state.activeItem;
 if(!a||!a.dragging)return;
 const x=clamp(pt.x+a.offsetX,24,1576),y=clamp(pt.y+a.offsetY,28,875);
 transformItem(x,y,1.035);
 if(a.kind==='furniture'){
   let s=slots[a.slotId];
   if(Math.hypot(x-s.cx,y-s.cy)<=s.r){
     state.press.snapped=true;svg.classList.remove('held');place()
   }
 }
}
function progress(f){
 $('progress').setAttribute('stroke-dashoffset',100*(1-f));
 $('progress').style.opacity=f>0?'1':'0'
}
function holdReset(){
 state.rewind?.();
 const hold={amount:0,start:performance.now()};state.hold=hold;
 hold.cancel=tween(800,t=>{hold.amount=t;progress(t)},()=>{
    if(state.hold!==hold)return;
    sound.playItemPop();resetRoom()
 })
}
function releaseReset(){
 const h=state.hold;if(!h)return;
 h.cancel();state.hold=null;
 state.rewind=tween(260,t=>progress(h.amount*(1-t)**2))
}
function advance(){
 if(!state.completed.every(x=>x===255)){
  const cur=state.themeNum*8+state.level;
  for(let d=1;d<=32;d++){
   const n=(cur+d)%32,k=Math.floor(n/8);
   if(!(state.completed[k]&(1<<(n%8)))){
     state.themeId=themeNames[k];state.level=n%8;break
   }
  }
 }else{
  if(state.level===7)state.themeId=themeNames[(state.themeNum+1)%4];
  state.level=(state.level+1)%8
 }
 sound.playItemPop();resetRoom()
}
function activate(name,pt){
 if(name==='bag'){tapBag();return}
 if(name==='count'){
   state.monsterCount=(state.monsterCount+1)%4;
   sound.giggle();resetRoom();return
 }
 if(name.startsWith('theme')){
   const idx=+name.slice(5);
   state.themeId=themeNames[idx];
   let first=nights.findIndex((_,i)=>!(state.completed[idx]&(1<<i)));
   state.level=first>=0?first:0;
   sound.tone(392+idx*66,659,.31);resetRoom();return
 }
 if(name.startsWith('level')){
   const i=+name.slice(5);state.level=i;
   const pitch=[392,440,494,523,587,659,740,784][i];
   sound.tone(pitch,pitch,.58);
   resetRoom();return
 }
 if(name==='reset'&&state.phase===ENDING){advance();return}
 if(name==='sound'){
   state.muted=!state.muted;persist();sound.mute();
   $('speaker').innerHTML=speaker();
   const el=$('speaker').closest('[data-action]');
   el.setAttribute('aria-label',state.muted?'開啟聲音':'關閉聲音');el.setAttribute('aria-pressed',String(state.muted));
   if(!state.muted)sound.playItemPop()
 }else if(name==='lamp')lampToggle();
 else if(name==='moon')yawn();
 else if(name.startsWith('visitor'))cheer(+name.slice(7));
 else if(state.phase===ENDING&&pt){burst(pt.x,pt.y,50,6);sound.tone(523+pt.x*.155,0,.55,.105)}
 hintAfter()
}
function begin(event){
 if(event.button>0||state.press)return;
 event.preventDefault();sound.init();
 svg.setPointerCapture(event.pointerId);
 hideHint();
 const pt=screenPoint(event);
 let name=event.target.closest('[data-action]')?.dataset.action||'';
 const a=state.activeItem,active=state.phase===ACTIVE_FURNITURE||state.phase===ACTIVE_MONSTER;
 if(!name&&active&&distance(pt,a)<109)name='piece';
 state.press={pointerId:event.pointerId,name,start:pt,maxMotion:0};
 if(name==='reset'&&state.phase!==ENDING){holdReset();return}
 if(name==='piece'&&active){
  svg.classList.add('held');
  Object.assign(a,{dragging:true,pointerId:event.pointerId,offsetX:a.x-pt.x,offsetY:a.y-pt.y});
  transformItem(a.x,a.y,1.035)
 }
}
function track(event){
 const press=state.press;
 if(!press||press.pointerId!==event.pointerId||press.snapped)return;
 const pt=screenPoint(event);
 press.maxMotion=Math.max(press.maxMotion,distance(press.start,pt));
 if(press.name==='reset'&&press.maxMotion>80)releaseReset();
 if(state.activeItem?.dragging)moveTo(pt)
}
function release(event,cancelled=false){
 const press=state.press;
 if(!press||press.pointerId!==event.pointerId)return;
 const pt=cancelled?press.start:screenPoint(event);
 if(!cancelled&&!press.snapped&&state.activeItem?.dragging)moveTo(pt);
 state.press=null;svg.classList.remove('held');
 if(press.snapped){if(state.phase===IDLE_BAG)hintAfter();return}
 if(state.hold){
   const elapsed=performance.now()-state.hold.start;
   if(!cancelled&&elapsed>=800&&press.maxMotion<80){sound.playItemPop();resetRoom();return}
   releaseReset();hintAfter();return
 }
 let a=state.activeItem;
 if(a?.dragging){
   a.dragging=false;a.pointerId=null;
   if(!cancelled&&a.kind==='monster'&&wantsFlight(press.start,pt,a,Math.max(press.maxMotion,distance(pt,press.start))))toss();
   else bounce();
   return
 }
 if(cancelled||press.maxMotion>65){hintAfter();return}
 activate(press.name,pt)
}
svg.addEventListener('pointerdown',begin);
svg.addEventListener('pointermove',track);
svg.addEventListener('pointerup',ev=>release(ev));
svg.addEventListener('pointercancel',ev=>release(ev,true));
svg.addEventListener('lostpointercapture',ev=>release(ev,true));
svg.addEventListener('contextmenu',ev=>ev.preventDefault());
window.addEventListener('blur',()=>{
 if(state.press)release({pointerId:state.press.pointerId},true);
 if(state.hold)releaseReset()
});
svg.addEventListener('keydown',ev=>{
 if(!['Enter',' '].includes(ev.key)||ev.repeat||state.press)return;
 const thing=ev.target.closest('[data-action]');if(!thing)return;
 ev.preventDefault();sound.init();let name=thing.dataset.action;
 if(name==='piece'){
   if(state.phase===ACTIVE_MONSTER)toss();else if(state.phase===ACTIVE_FURNITURE)place()
 }else if(name==='reset'&&state.phase!==ENDING)holdReset();else activate(name)
});
window.addEventListener('keyup',ev=>{if(['Enter',' '].includes(ev.key))releaseReset()});
resetRoom(false);
