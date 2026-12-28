"use strict";
// 1. CONFIG
const CONFIG={
 width:1600,height:900,gap:.082,hold:800,step:120,hit:13,
 palette:{teal:'#185c58',cream:'#fff6da',honey:'#ffb440',lime:'#98c951'},
 levels:[
  {name:'簡單',shapes:[[3,3,1],[3,3,1],[3,4,2]],first:0},
  {name:'普通',shapes:[[4,4,3],[4,4,2],[4,5,4]],first:2},
  {name:'困難',shapes:[[5,5,5],[5,5,4],[5,5,3]],first:5}
 ],types:['mushroom','stone','berry']
};
// 2. PRESETS. A completely empty 3 by 3 square cannot have a unique route.
const PRESETS=[
 [3,3,[8],[0,1,2,5,4,3,6,7]],
 [3,3,[4],[0,3,6,7,8,5,2,1]],
 [4,4,[9,3,7],[0,1,2,6,5,4,8,12,13,14,10,11,15]],
 [4,4,[10,6],[0,4,8,12,13,9,5,1,2,3,7,11,15,14]],
 [4,5,[12,1,8,17],[0,5,10,15,16,11,6,7,2,3,4,9,14,13,18,19]],
 [5,5,[16,1,13,2,18],[0,5,6,7,8,3,4,9,14,19,24,23,22,17,12,11,10,15,20,21]]
].map(([rows,cols,blocks,route])=>{
 const coord=i=>({r:Math.floor(i/cols),c:i%cols}),solution=route.map(coord);
 return {rows,cols,start:solution[0],goal:solution[solution.length-1],obstacles:blocks.map((b,i)=>({...coord(b),type:CONFIG.types[i%3]})),solution};
});
// 3. ENGINE
const ENGINE=(()=>{
 const idx=(p,x)=>x.r*p.cols+x.c,coord=(p,i)=>({r:Math.floor(i/p.cols),c:i%p.cols}),
 bit=i=>1<<i,adjacent=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1,
 inside=(p,a)=>a&&Number.isInteger(a.r)&&Number.isInteger(a.c)&&a.r>=0&&a.r<p.rows&&a.c>=0&&a.c<p.cols,
 blockMask=p=>p.obstacles.reduce((m,b)=>m|bit(idx(p,b)),0),
 all=p=>bit(p.rows*p.cols)-1,key=p=>[p.rows,p.cols,idx(p,p.start),idx(p,p.goal),blockMask(p)].join('/'),
 valid=p=>p.rows*p.cols<=25&&[p.start,p.goal,...p.obstacles].every(x=>inside(p,x))&&new Set([p.start,p.goal,...p.obstacles].map(x=>idx(p,x))).size===p.obstacles.length+2,
 low=m=>31-Math.clz32(m&-m);
 const graphs=new Map();
 function graph(p){
  const k=p.rows*10+p.cols;
  if(!graphs.has(k)){
   let m=Array.from({length:p.rows*p.cols},(_,i)=>coord(p,i));
   graphs.set(k,m.map(a=>m.reduce((s,b,j)=>adjacent(a,b)?s|bit(j):s,0)));
  }
  return graphs.get(k)
 }
 function isValidSolution(p,path){
  if(!valid(p)||!path||path.length!==p.rows*p.cols-p.obstacles.length)return false;
  let seen=blockMask(p);
  for(let j=0;j<path.length;j++){
   const x=path[j],b=bit(idx(p,x));
   if(!inside(p,x)||(seen&b)||(j&&!adjacent(path[j-1],x)))return false;
   seen|=b
  }
  return seen===all(p)&&idx(p,path[0])===idx(p,p.start)&&idx(p,path[path.length-1])===idx(p,p.goal)
 }
 function isRemainingConnected(mask,currentIdx,targetMask,p){
  let seen=bit(currentIdx),front=seen,nb=graph(p);
  while(front){
   let next=0;
   for(let m=front;m;m&=m-1)next|=nb[low(m)];
   front=next&targetMask&~mask&~seen;seen|=front;
  }
  return (seen&targetMask)===targetMask
 }
 function countSolutions(p,limit=2){
  if(!valid(p)||limit<=0)return 0;
  const s=idx(p,p.start),g=idx(p,p.goal),end=bit(g),nb=graph(p),free=all(p)^blockMask(p);
  const color=i=>((i%p.cols+Math.floor(i/p.cols))%2)?-1:1;
  let delta=0,count=0;
  for(let m=free;m;m&=m-1)delta+=color(low(m));
  if(delta*2!==color(s)+color(g))return 0;
  function dfs(i,left){
   if(count>=limit)return;
   if(left===end){if(nb[i]&end)count++;return}
   let moves=nb[i]&left&~end,forced=0;
   if(!moves||!(nb[g]&left))return;
   for(let m=left&~end;m;m&=m-1){
    const j=low(m),n=nb[j]&left;
    if(!n)return;
    if(!(n&(n-1))){
     if(forced||!(moves&bit(j)))return;
     forced=bit(j)
    }
   }
   if(!isRemainingConnected(all(p)^left,i,left,p))return;
   for(let m=forced||moves;m&&count<limit;m&=m-1){const j=low(m);dfs(j,left^bit(j))}
  }
  dfs(s,free^bit(s));return count
 }
 const rand=n=>Math.floor(Math.random()*n);
 function generate(level,recent){
  const alternates=PRESETS.filter((p,i)=>[0,0,1,1,1,2][i]===level&&!recent.includes(key(p)));
  if(alternates.length&&rand(5)===0)return alternates[rand(alternates.length)];
  const shapes=CONFIG.levels[level].shapes;
  for(let attempt=0;attempt<240;attempt++){
   const [rows,cols,k]=shapes[rand(shapes.length)],p={rows,cols,obstacles:[]},N=rows*cols,nb=graph(p);
   let path=[],budget=140;
   function walk(j,used){
    if(--budget<0)return false;
    path.push(j);used|=bit(j);
    if(path.length===N-k)return true;
    let opts=[];
    for(let m=nb[j]&~used;m;m&=m-1)opts.push(low(m));
    while(opts.length&&budget>0)if(walk(opts.splice(rand(opts.length),1)[0],used))return true;
    path.pop();return false
   }
   if(!walk(rand(N),0))continue;
   p.solution=path.map(i=>coord(p,i));p.start=p.solution[0];p.goal=p.solution[p.solution.length-1];
   const type=rand(3);
   for(let i=0;i<N;i++)if(!path.includes(i))p.obstacles.push({...coord(p,i),type:CONFIG.types[(type+p.obstacles.length)%3]});
   if(recent.includes(key(p)))continue;
   if(level===2&&attempt<75){
    const choices=nb[path[0]]&~(blockMask(p)|bit(path[path.length-1]));
    if(!(choices&(choices-1)))continue
   }
   if(isValidSolution(p,p.solution)&&countSolutions(p)===1)return p
  }
  return PRESETS.filter((p,i)=>[0,0,1,1,1,2][i]===level&&key(p)!==recent[recent.length-1])[0]||
   {...PRESETS[5],start:PRESETS[5].goal,goal:PRESETS[5].start,solution:PRESETS[5].solution.slice().reverse()}
 }
 return {idx,coord,bit,adjacent,inside,valid,blockMask,key,isValidSolution,isRemainingConnected,countSolutions,generate}
})();
// 4. AUDIO
const AUDIO=(()=>{
 let ctx,on=true;
 function unlock(){
  try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
 }
 function tone(f,d=.18,v=.09,delay=0,to=f,type='sine'){
  if(!on||!ctx)return;
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.01)
 }
 function rustle(d){
  if(!on||!ctx)return;
  let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*.085*(1-i/a.length)**2;
  let n=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.frequency.value=3300;n.buffer=b;n.connect(f);f.connect(ctx.destination);n.start()
 }
 function play(kind,i=0){
  if(!on)return;
  switch(kind){
   case 'eat':{let hz=[392,440,523,587,659,784,880,1047,1175,1319][i%10];tone(hz*.86,.19,.12,0,hz*1.55);rustle(.07);break}
   case 'back':tone(475,.13,.08,0,240);break;
   case 'bird':tone(1400,.2,.045,0,2900);tone(2200,.22,.04,.14,1460);break;
   case 'berry':rustle(.32);tone(760,.15,.05,.08,485);break;
   case 'stone':case 'bug':for(let j=0;j<(kind==='bug'?5:2);j++)tone(820+j*103,.062,.07,j*.073,420+j*65,'triangle');break;
   case 'mushroom':tone(220,.32,.14,0,640);tone(440,.13,.07,0,760);break;
   case 'win':case 'guide':(kind==='win'?[392,523,659,784,1047,1319]:[523,659,784]).forEach((h,j)=>{tone(h,.48,.12,j*.105);tone(h*3,.095,.026,j*.105)});break;
   default:tone(550,.15,.065,0,805)
  }
 }
 return {play,unlock,toggle(){on=!on;play('tap')},enabled:()=>on}
})();

// 5. RENDERER
const RENDERER=(()=>{
 const $=id=>document.getElementById(id),svg=$('forest'),{teal,cream}=CONFIG.palette;
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
 G=(x,y,s,content,r=0,attr='')=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" ${attr}>${content}</g>`,
 P=(d,f,attr='')=>`<path d="${d}" fill="${f}" ${attr}/>`,
 L=(d,c,w,attr='')=>P(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}`),
 C=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`,
 E=(x,y,w,h,c,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" ${a}/>`,
 R=(x,y,w,h,r,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`,
 T=(x,y,label,size,c,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" ${extra}>${label}</text>`,
 U=(id,x=0,y=0,s=1,r=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`,
 grad=(id,a,b)=>`<linearGradient id="${id}" x1="15%" y1="0%" x2="70%" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
 ink=id=>'url(#'+id+')',
 sprig=(x,y,s,r,a,b)=>G(x,y,s,P('M0 0Q-36-31 0-73Q35-31 0 0',a)+P('M0 0V-73Q35-31 0 0',b),r),
 star=(x,y,s,f)=>G(x,y,s,P('M0-24L7-9 24-7 12 5 15 22 0 14-15 22-12 5-24-7-7-9Z',f,`stroke="${f}" stroke-width="3" stroke-linejoin="round"`)),
 button=(id,name,x,y,w,h,art,s=1)=>G(x,y,s,`<g class="press" pointer-events="none">${art}</g>`+R(-w/2-13/s,-h/2-13/s,w+26/s,h+26/s,Math.min(w,h)*.42,'transparent','class="hit"'),0,`data-act="${id}" tabindex="0" role="button" aria-label="${name}"`),
 disc=(r,stuff)=>C(0,6,r,'#073e433b')+C(0,3,r,'#e6d3a5')+C(0,0,r,'#fff8e3')+stuff;
 const dots=(x,y,r)=>C(x,y,r,'#ae3953')+C(x,y-1,r*.88,ink('berryG'))+C(x-r*.29,y-r*.36,r*.24,'#ffcacc');
 function face(guide=false){
  const eyes=many(2,i=>G(i?18:-18,0,1,E(0,0,10.5,13,'#fffbea')+E(guide?-1:1,1,8.1,10.6,'#233d42')+C(-2,-3.6,3,'#fff')+C(4,4,1.3,'#fff')));
  return L('M-21-31Q-20-54-34-61M20-31Q20-54 33-61','#206355',4.8)+C(-34,-61,6.6,teal)+C(33,-61,6.6,teal)+
   E(0,5,47,42,'#408954')+E(0,1,46.6,42,ink('headG'))+E(-13,-25,15,6,'#efffb765','transform="rotate(-13 -13 -25)"')+
   E(-31,13,8.6,6.4,'#fc9471')+E(31,13,8.6,6.4,'#fc9471')+`<g class="blink">${eyes}</g>`+
   P('M-13 14Q0 18 13 14C12 33-12 33-13 14','#453635')+P('M-8 24Q-3 18 9 23Q1 32-8 24','#ff8270')
 }
 function defs(){
  const colors={sky:['#abe3db','#ffefbd'],mint:['#e1f3cd','#bbe3c0'],leafG:['#b9db47','#60b449'],base:['#c5e69a','#9bd285'],block:['#f1dfb9','#e0c194'],berryG:['#ff7167','#c82f50'],gold:['#ffdf60','#f59b26'],cap:['#fc8052','#d8493b'],wood:['#bf7546','#884e37'],headG:['#d2ed57','#75c54d'],sign:['#23796c','#14595a'],green:['#bde655','#77bb43'],aqua:['#50d5b3','#159b91'],petals:['#ff8259','#e44151'],goal:['#fff1a3','#f5d773'],bill:['#ffdd69','#f59938'],pathG:['#e2ec99','#c8df83']};
  return `<defs>${Object.entries(colors).map(([k,v])=>grad(k,...v)).join('')}
  <radialGradient id="glow"><stop stop-color="#fffce2"/><stop offset="1" stop-color="#fffae1" stop-opacity="0"/></radialGradient>
  <g id="leaf">${
   P('M-36 33C-61-20-1-54 49-50Q55 3 18 29Q-5 46-36 33',ink('leafG'))+
   P('M-36 33L49-50Q55 3 18 29Q-5 46-36 33','#439c47')+
   P('M-39 14Q-37-29 37-46Q-22-26-39 14','#d2f17e')+
   L('M-49 47L35-36M-21 19L-21-10M-3 1L-2-26M-17 15L13 17M1-3L25-3','#317d46',4.4)+L('M-28 26L32-33','#91cb60',2.4)+
   E(27,-27,7,5,'#fffad68c','transform="rotate(-33 27 -27)"')
  }</g>
  <g id="twig">${L('M0 0Q5-54-14-100','#488553',4)+sprig(-1,-22,.75,49,'#93be50','#609d54')+sprig(-3,-46,.64,-57,'#67aa68','#3f8863')+sprig(-9,-77,.53,30,'#91c958','#65a653')}</g>
  <g id="stone">${sprig(22,21,.98,7,'#7aab54','#649345')+sprig(26,24,.85,32,'#99bd54','#668f49')+
   P('M-53 17Q-55-17-24-33Q3-47 22-19Q39 4 27 19C15 31-41 35-53 17','#596165')+
   P('M-53 12Q-50-23-19-35Q7-41 20-20Q18 10-11 18Q-40 24-53 12','#798486')+
   P('M-45-8Q-24-45 5-28Q-2-13-20-10Z','#98a4a3')+E(-27,-17,8,4,'#b4bcb7')+
   P('M7 32Q4 10 22 0C41-10 57 11 54 30Q32 42 7 32','#586066')+P('M9 24Q13-5 34 0Q45 24 9 24','#919a97')+E(-36,37,12,6,'#6f7675')+E(-9,42,7,4,'#949991')}</g>
  <g id="mushroom">${sprig(10,43,.51,52,'#95b748','#568f4b')+sprig(-9,43,.55,-51,'#7aaa48','#59914c')+
   P('M-11-14Q-15 1-20 27C-26 54 26 54 21 25L11-14','#ffedbf')+P('M-15 7L-11-12H12L17 12Q1 4-15 7','#efbe87')+E(0,-4,48,13,'#ae4933')+
   P('M-49-6C-44-25-29-51 1-51S46-26 50-6Q48 5 0 4T-49-6',ink('cap'))+E(-25,-24,9,11,'#fff0c4','transform="rotate(34 -25 -24)"')+C(5,-34,10,'#fff2d2')+C(30,-16,7,'#ffdeb0')+C(-4,-12,5,'#ffeec6')}</g>
  <g id="berry">${L('M-5 47Q6-2 30-32M-1 25Q0-6-27-23M1 18L29 13M-4 37L-32 26','#467350',5)+
   sprig(-2,21,.69,-87,'#44825b','#2b6956')+sprig(-6,39,.68,69,'#377b58','#235c54')+sprig(4,3,.74,-10,'#6ea04f','#387855')+sprig(11,-6,.56,76,'#54874f','#356e50')+
   [[-28,-19],[28,-29],[29,16],[-27,27]].map(([x,y])=>G(x,y,1,dots(-9,-4,10)+dots(9,-5,10)+dots(1,8,11)+dots(-1,-8,8))).join('')}</g>
  <g id="stump">${P('M-38-18Q-34 13-53 33L-23 31-32 43Q-7 40 0 33Q17 42 33 42L27 31L54 34Q34 11 39-20',ink('wood'))+L('M-26-9Q-23 13-31 24M-12 6L-14 28M3-10L3 15M21-5Q17 18 27 30','#7c4b36',4)+E(0,-18,39,17,'#915431')+E(0,-20,36,14,'#ffdb95')+E(0,-20,26,9,'none','stroke="#d39b57" stroke-width="2"')+E(0,-20,13,4,'#efbb72')}</g>
  <g id="flower">${L('M0 49V-9','#45834b',6)+sprig(0,47,.66,-60,'#639e41','#378653')+sprig(0,47,.66,60,'#82b542','#46953d')+
   G(0,-12,1,many(8,i=>G(0,0,1,E(0,-25,13.6,20,i%2?ink('petals'):'#f57c48'),45*i))+C(0,0,21,'#ffe680')+C(0,0,15.4,ink('gold'))+C(-5,-6,4,'#fff2a2'))}</g>
  <g id="face">${face()}</g>
  <g id="spark">${P('M0-13 Q1-1 11 0 Q1 1 0 13 Q-1 1-11 0 Q-1-1 0-13','#fffef1')}</g>
  </defs>`
 }
 function trunk(x,y,s,flip=1){
  return G(x,y,flip+' '+1,G(0,0,s,
   P('M-57 0Q-26-72-34-187L-115-295-107-309-29-240-35-430H33L26-282 118-373 131-359 31-228Q20-72 59 0',ink('wood'))+
   P('M-57 0Q-26-72-34-187L-115-295-107-309-16-210Q6-87-19 0','#814d3c')+
   L('M-25-10Q-8-59-16-116M-1-180Q14-208 6-314M13-104Q0-154 43-252L88-313','#df9b60',5)+
   L('M12-33Q4-86 20-73Q30-56 23-39','#a36342',4)+
   C(-88,-369,116,'#519f66')+C(75,-414,122,'#83b64d')+C(0,-485,115,'#9cc656')+C(-44,-428,88,'#73b959')+
   sprig(88,-301,.56,-130,'#acd559','#8abd50')+sprig(120,-353,.65,148,'#84bd4d','#64a858')))
 }
 function bird(){
  return P('M-14 17L-81-38-67-49-28-8-64-58-48-66-7-9','#205e61')+L('M-57-40L-25-6','#5ea488',5)+
   L('M0 24L6 43H15M16 21L24 42H32','#73402e',3.4)+P('M-52-11Q-21-4-3-18Q41-46 43-2Q42 40-2 32Q-36 27-52-11','#f6a241')+
   P('M-18 17Q2 31 36 2Q40 33 7 33Q-12 30-18 17','#ffde88')+P('M11-11C10-43 50-42 51-9L32 5Q8 13 11-11','#953f38')+C(31,-9,16,'#fcbb57')+P('M46-13L66-4 46-2','#7a4336')+
   C(37,-12,4.3,'#273d40')+C(38,-13,1.3,'white')+
   `<g class="wing">${P('M-56-19Q29-19 6 17Q-27 25-56-19','#197979')+P('M-56-19Q8-19 6 5Q-27 13-56-19','#48b3a2')+L('M-37-10L-14 0M-33-2L-15 8','#1e8581',3)}</g>`
 }
 function bug(){
  return L('M-22-16L-34-21M-27 0H-38M-22 14L-30 22M22-16L34-21M27 0H38M22 14L30 22M-5-27Q-8-44-18-41M5-27Q8-44 18-41','#293f42',3)+
   C(0,-21,16,'#283d40')+E(0,5,28,29,'#304242')+E(0,3,27,28,ink('cap'))+L('M0-24V30','#333e3e',3)+[-1,1].map(f=>C(13*f,-10,5,'#383a3d')+C(18*f,7,5.6,'#383a3d')+C(9*f,19,4.6,'#383a3d')).join('')
 }

 function scenery(W,H,small){
  const pine=(x,y,s,c)=>G(x,y,s,R(-6,-80,12,80,5,c)+P('M0-203L-41-126H-23L-57-80H-34L-70-32H70L34-80H57L23-126H41Z',c));
  const bush=(x,y,s,c)=>G(x,y,s,P('M-115 0A54 54 0 0 1-62-48A68 68 0 0 1 64-41Q110-55 121 0Z',c));
  const herbs=(x,y,s,r,c)=>G(x,y,s,P('M-10 0Q-11-18-22-27Q-5-24 0-6Q3-30 24-37Q13-22 11 0',c),r);
  let sky=R(-50,-80,W+100,H+160,'0','#fff5d9')+R(-50,-50,W+100,376,0,ink('sky'))+
   C(W*.525,70,62,'#fff4b3')+C(W*.525,70,140,ink('glow'))+
   G(W*.385,99,1.12,bush(0,0,.95,'#fffbdf'))+bush(W*.638,69,.69,'#fffbe3')+
   P(`M0 199Q${W*.2} 30 ${W*.49} 174Q${W*.73} 64 ${W} 119V360H0Z`,'#a3d8b1')+
   many(23,i=>pine(W*i/22,208+Math.sin(i)*22,.38+(i%5)*.13,['#86c6a6','#78bba3','#68ad96','#72bda3'][i%4]))+
   P(`M0 189Q${W*.25} 129 ${W*.51} 202Q${W*.78} 120 ${W} 166V356H0Z`,'#c8df98')+
   P(`M-30 265 Q${W*.45} 100 ${W+30} 226V${H+40}H-30Z`,'#fff5da');
  for(const side of [0,1]){
   let flip=side?'-1 1':1,z=small?.65:Math.min(1.15,W/1550);
   sky+=G(side?W:0,0,flip,G(0,0,z,
    P('M-60 150H347Q90 326 205 408T-60 569','#daebba')+
    trunk(48,475,1.27)+trunk(264,175,.69,-1)+
    bush(42,542,1.24,'#78bc77')+bush(11,474,.84,'#408c68')+bush(119,534,.67,'#a3c855')+
    G(103,484,.7,U('twig'),-22)+herbs(179,561,.84,7,'#bfd982')+
    U('mushroom',71,505,.74,-12)+U('mushroom',135,514,.47,15)+
    bush(11,562,.86,'#38886c')+bush(5,566,.58,'#236658')+herbs(55,566,1.19,7,'#97c84f')+
    sprig(23,280,1.2,62,'#81be48','#68a04b')+sprig(46,305,.72,123,'#a6c650','#90af45')+
    (side?'':sprig(289,138,.73,49,'#a0cd54','#80b748')+sprig(252,188,.51,118,'#a0cd54','#80b748'))));
   sky+=G(side?W:0,H,flip,G(0,0,z,
    E(-17,32,373,192,'#d4e9bd')+bush(185,36,1.15,'#8cbc65')+bush(67,12,1.6,'#58996b')+
    L('M-12 0Q87-135 213-125L268-138','#834b3b',15)+L('M65-78Q109-117 216-128L268-138','#bc7540',6)+
    (side?'':U('twig',248,-133,.63,37))+G(87,-56,1.5,'<g class="sway">'+U('twig')+'</g>',-23)+
    many(5,i=>sprig(3,14,2.4-i*.14,8+i*19,['#2f8164','#176557','#307954','#3f9867','#3f8459'][i],['#195854','#184e4c','#226349','#1f6e5a','#225a50'][i]))+
    G(159,19,1.12,L('M0 0Q12-70 71-73M22-48L9-77','#346954',5)+dots(8,-78,12)+dots(48,-91,11)+dots(71,-74,13)+sprig(29,-51,.7,74,'#93bf3a','#6aa343'))+
    U('mushroom',283,-23,.85,6)+U('mushroom',339,-8,.48,-8)+
    herbs(261,1,.8,-8,'#3f824d')+herbs(315,0,1.2,2,'#5fa649')+
    sprig(16,-21,1.4,65,'#98c448','#82b042')+sprig(3,-14,1.45,29,'#7fb545','#68a446')));
  }
  return sky+many(15,i=>{const x=(i*257+37)%W,y=242+(i*109)%(H-270);return (x>W*.2&&x<W*.72)?'':herbs(x,y,.39+(i%3)*.11,i%2?9:-10,'#e0e8b4')})+
   E(W*.444,H*.562,W*.34,380,ink('glow'))
 }
 function guide(){
  let legs='',body='';
  [[122,33,31,'green'],[75,28,36,'gold'],[24,26,40,'aqua'],[-26,28,40,'green'],[-68,20,42,'gold'],[-92,-15,40,'green']].forEach(([x,y,r,c],i)=>{
   legs+=L(`M${x} ${y+18}l-6 ${46-y}h10`,'#215851',11);
   body+=G(x,y,r/40,C(0,2,41,'#387b55')+C(0,0,39,ink(c))+E(0,11,36,25,'#35775627')+C(11,-23,7.8,'#ffeb79')+C(26,-10,4.5,'#fff09e'))
  });
  return legs+body+G(-92,-15,1,E(-4,11,31,26,'#e3e770')+L('M-27 0L-41 19M26 5Q17 21 9 20','#206657',12))+
   P('M-58-46L-10-61-18-41-6-30-61-34','#dc5a39')+R(-129,-53,77,20,10,'#ef6d3e')+
   G(-106,-86,1.14,face(true)+`<g class="hat">${G(0,-37,1,P('M-37 2Q-35-35 2-33Q36-32 38 3',ink('gold'))+P('M-27-10Q-17-35 7-31Q-6-23-7-8','#ffed9d')+R(-37,-9,74,14,7,'#cb7431')+E(-4,4,53,9,'#9f582c')+E(-4,1,53,8,'#ffc540')+sprig(23,-6,.37,44,'#59994b','#397952'),10)}</g>`,-5)
 }
 function logo(level){
  const label=(x,y,word,fill,stroke,w)=>T(x,y,word,68,fill,`stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke fill" letter-spacing="1"`);
  return R(-180,17,689,112,56,'#13474340')+R(-180,11,689,111,55,ink('sign'))+
   L('M-3 19H452Q485 19 499 52','#439584',3)+
   [[6,'#144c47',17],[0,'#fff4ce',15],[0,'#fff4ce',9]].map(([dy,c,w])=>label(145,89+dy,'毛毛蟲','#eb762d',c,w)+label(353,89+dy,'一筆畫','#248876',c,w)).join('')+
   sprig(463,38,.36,43,'#a9d34c','#77ac3b')+sprig(461,37,.25,-18,'#c3df65','#91c249')+
   button('levels','選擇難度，目前為'+CONFIG.levels[level].name,241,143,277,58,
    P('M-127-15H-180L-163 10-180 36H-109V-15M127-15H180L163 10 180 36H109V-15','#d97a2a')+
    P('M-138 28L-109 36V22M138 28L109 36V22','#a75129')+
    R(-138,-27,276,58,5,'#c16a23')+R(-138,-30,276,57,5,ink('gold'))+
    T(-78,11,CONFIG.levels[level].name,33,'#713c20')+
    many(3,i=>star(-8+i*36,-2,.68,i<=level?'#a85822':'#dc8a30')+star(-8+i*36,-3,.54,i<=level?'#fff7c1':'#f8bb54'))+
    L('M95-6l10 10 10-10','#814725',5))
 }
 const soundIcon=()=>P('M-22-8H-13L1-20V20L-13 8H-22Z',teal,'stroke="#185c58" stroke-width="4" stroke-linejoin="round"')+
  L(AUDIO.enabled()?'M10-10Q20 0 10 10M17-18Q35 0 17 18':'M11-8L26 8M26-8L11 8',teal,5);
 function top(){
  return R(-326,-130,445,267,72,ink('sign'))+
   button('sound','音效開關',-266,64,70,70,disc(35,'<g id="soundIcon">'+soundIcon()+'</g>'))+
   button('help','怎麼玩',-165,64,70,70,disc(35,T(0,18,'?',52,teal,'font-family="Arial,sans-serif"')))+
   button('reset','按住 0.8 秒重玩',-60,64,88,88,C(0,0,51,'#6da597')+
   C(0,0,47.5,'none','stroke="#ffbc43" stroke-width="7" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90)" id="ring"')+
   disc(41,L('M15-16A18 18 0 1 0 16 0M15-27V-15H3',teal,5.7)+T(0,30,'0.8 s',15,teal,'font-family="Arial,sans-serif"')))
 }
 function hintArt(){
  return P('M-13-15C-13-34 14-34 14-15Q14-9 7-2L6 5H-6L-7-2Q-13-9-13-15',ink('gold'))+
  L('M-6 10H6M-3 16H3M-21-14H-26M20-14H25M-15-30L-19-34M15-30L19-34','#c78025',4)
 }
 function nextArt(win){
  return R(-110,-27,220,65,32,'#20504633')+R(-110,-31,220,64,32,win?'#c5792c':'#174d48')+R(-110,-34,220,61,31,win?ink('gold'):ink('sign'))+
  T(22,8,win?'再玩一題':'換一題',29,win?'#70361f':cream)+
  G(win?-67:-59,-3,.89,L(win?'M-15 0H15M2-13L15 0 2 13':'M-19-11H-12C-1-11 0 11 11 11H18M12 4L19 11 12 18M-19 11H-12L-7 7M5-8L10-11H18M12-18L19-11 12-4',win?'#70361f':cream,5))
 }
 function counter(n,total){
  const per=total<=10?total:Math.ceil(total/2),gap=Math.min(45,327/per);
  return T(-14,0,n,54,'#c7692b','style="text-anchor:end" font-family="Arial,sans-serif"')+
   T(3,-2,'/',38,'#917454')+T(24,0,total,45,'#62442e','style="text-anchor:start" font-family="Arial,sans-serif"')+
   many(total,i=>{
    const x=((i%per)-(Math.min(per,total-Math.floor(i/per)*per)-1)/2)*gap,y=39+Math.floor(i/per)*gap;
    return G(x,y,gap/130,i<n?U('leaf'):P('M-36 33C-61-20-1-54 49-50Q55 3 18 29Q-5 46-36 33','#e5d6ad')+L('M-48 46L36-37','#cab789',6))
   })
 }
 let layout,cell,board,point,frame=0;
 function decor(l){
  const {W,H,small,xSide,z,gy,by,scale}=l;
  const egg=(id,name,x,y,w,h,art,s)=>button(id,name,x,y,w,h,`<g class="float"><g id="egg-${id}">${art}</g></g>`,s);
  let branch=P('M-196 61Q-9 82 157 49L345 7V104Q220 71 109 82Q-66 90-196 73Z','#854b34')+
   L('M-187 65Q-23 82 140 60L317 25','#b77341',8)+L('M-51 77L-129 120M184 51L233-43','#965b37',10)+
   sprig(-184,67,.56,-45,'#99c441','#65a348')+sprig(-181,70,.48,-109,'#8cbc4f','#528c47')+
   sprig(-127,118,.93,-121,'#94c948','#499650')+sprig(-109,108,.6,155,'#7bb142','#3d8d50')+
   sprig(212,-9,1.15,-33,'#87bb47','#48965a')+sprig(228,-33,1,24,'#b2cf44','#70af52')+sprig(204,13,.96,66,'#75af46','#368751');
  if(small)branch=G(0,0,'-1 1',branch);
  return G(0,0,scale,logo(GAME.level))+G(W,0,Math.min(1.1,W/1200),top())+
   (small?'':egg('bird1','小鳥',W*.101,H-159*Math.min(1.15,W/1550),140,90,bird(),Math.min(1.17,W/1510)))+
   egg('bird2','小鳥',small?W*.55:W*.655,small?Math.min(181,H*.12):107,130,102,G(0,0,'-1 1',bird(),-11),small?.67:.8)+
   egg('bug','瓢蟲',W-(small?62:59)*z,H-(small?78:114)*z,73,80,G(0,0,1,bug(),-29),small?.84:1.01)+
   G(xSide,gy,z,branch+button('guide','戴帽子的毛毛蟲',-6,-49,320,217,G(6,49,1,'<g id="egg-guide">'+guide()+'</g>'))+
   button('hint','提示下一步',42,-142,92,77,P('M-26 16L-53 50Q-22 46-4 24','#d8bc84')+E(0,3,51,40,'#d8bc84')+P('M-25 12L-46 45Q-17 39-3 20','#fff9e5')+E(0,0,50,39,'#fff9e5')+G(0,6,1.14,hintArt())))+
   G(small?W*.7:xSide,by,z,'<g id="counter"></g>')+
   G(small?W*.7:xSide,by+(small?165:158)*z,z,'<g id="next"></g>')
 }

 function fit(p){
  const ratio=innerWidth/innerHeight,small=ratio<1.18,H=small?Math.max(1400,900/ratio):900,W=H*ratio;
  const z=small?Math.min(1,W/950):Math.min(1.04,W/1550),xSide=small?W*.27:W-237*z,
  gy=small?H-183:440,by=small?H-253:gy+191*z,scale=Math.min(.956,W/1285);
  const area=small?Math.min(W*.93,H-622):Math.min(677,W*.585);
  cell=small?Math.min(area/p.rows,W*.92/p.cols):Math.min(area/p.rows,Math.min(W*.543,839)/p.cols);
  const cx=small?W/2:W*.432,cy=small?(H-210)/2:530;
  board={left:cx-p.cols*cell/2,top:cy-p.rows*cell/2};
  point=i=>({x:board.left+(i%p.cols+.5)*cell,y:board.top+(Math.floor(i/p.cols)+.5)*cell});
  const u=Math.min(1600/W,900/H),ox=(1600-W*u)/2,oy=(900-H*u)/2;
  layout={W,H,small,z,gy,by,xSide,scale,u,ox,oy}
 }
 function tile(p,i){
  const {x,y}=point(i),start=ENGINE.idx(p,p.start)===i,end=ENGINE.idx(p,p.goal)===i,b=p.obstacles.find(o=>ENGINE.idx(p,o)===i),s=cell*(1-CONFIG.gap)/140;
  const fg=start?U('stump',0,9,1.12):end?U('flower',0,2,1.14):b?U(b.type,0,2,1.04):
   U('leaf',-1,2,.98,(i%3-1)*5)+C(44,36,5.8,'#ffffff9e')+C(42,34,2.5,'white')+C(31,44,3,'#f4ffda');
  const f=b?'block':start?'base':end?'goal':'mint';
  return G(x,y,s,
   R(-70,-64,140,140,22,'#ab8c4821')+
   R(-70,-67,140,140,22,b?'#c9a97b':end?'#dfaa45':'#92c79b')+
   R(-70,-71,140,140,22,ink(f),`id="tile${i}"`)+
   L('M-60-58Q-55-67-44-67H41', '#ffffff4a',3)+
   (b||end||start?E(0,43,49,7,'#80532b25'):C(0,2,53,'#f7ffc825'))+
   `<g id="item${i}">${fg}</g>`+
   R(-70-13/s,-70-13/s,140+26/s,140+26/s,20,'transparent',`data-cell="${i}"`))
 }
 function mount(){
  cancelAnimationFrame(frame);const p=GAME.p;fit(p);
  const {W,H,u,ox,oy,small}=layout;
  svg.innerHTML=defs()+G(ox,oy,u,scenery(W,H,small)+G(0,0,1,many(p.rows*p.cols,i=>tile(p,i)),0,'id="board"')+
  '<g pointer-events="none"><g id="aura"></g><g id="worm"></g><g id="cue"></g></g>'+decor(layout)+
  '<g id="fx" pointer-events="none"></g><g id="dialog"></g>',0,'id="scene"');
  update();if(GAME.modal)modal(GAME.modal)
 }
 function body(arr,distance,win){
  const at=t=>{
   const j=Math.floor(t),a=point(arr[j]),b=point(arr[Math.min(arr.length-1,j+1)]);
   return {x:a.x+(b.x-a.x)*(t-j),y:a.y+(b.y-a.y)*(t-j)}
  };
  const head=at(distance),size=cell/160;
  let art='';
  const steps=Math.ceil(distance*3);
  if(steps>0){
   const points=arr.slice(0,Math.floor(distance)+1).map(i=>point(i)).concat([head]);
   const d=points.map(({x,y},i)=>(i?'L':'M')+x+' '+y).join('');
   art=L(d,'#206957',cell*.253)+L(d,'#72bb56',cell*.218)
  }
  for(let j=0;j<steps;j++){
   const t=j/3;if(t>distance-.2)break;
   let {x,y}=at(t),{x:nx,y:ny}=at(t+.12);
   const a=Math.atan2(ny-y,nx-x)*180/Math.PI,f=['aqua','green','gold'][j%3],sz=j===0?.84:1,
   leg=j%2?L('M0 17V35L8 35M-5-17V-34L4-34',teal,7.2):'';
   const bead=G(0,0,1,leg,a)+C(0,1,31,'#247259')+C(0,-.5,28.7,ink(f))+P('M-27 8Q2 33 28 3Q24 26 0 28Q-20 27-27 8','#14685328')+C(-9,-14,5.5,'#ffed89')+C(5,-18,3.3,'#fff4af');
   art+=G(x,y,size*sz,win?`<g class="ripple" style="animation-delay:${(steps-j)*23}ms">${bead}</g>`:bead)
  }
  art+=G(head.x,head.y+(distance===0?-4:2)*size,size*(distance===0?1.03:.96),
   (distance===0?L('M-25 31Q-39 47-30 47M25 31Q39 47 30 47',teal,8):'')+`<g class="${win?'ripple':distance===0?'bob':''}">${U('face')}</g>`);
  $('worm').innerHTML=art
 }
 function cue(id,hint=false){
  let head=GAME.path[GAME.path.length-1],a=point(head),b=point(id);
  const r=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  $('cue').innerHTML=(hint?G(b.x,b.y,cell/160,`<g class="pulse">${R(-70,-70,140,140,23,'#ffed6c44','stroke="#ffab2b" stroke-width="7"')}</g>`):'')+
   G((a.x+b.x)/2,(a.y+b.y)/2,cell/160,`<g class="prompt">${L('M-15-14L0 0-15 14','#fff9dc',16)+L('M-15-14L0 0-15 14','#ee9729',9)}</g>`,r)
 }
 function update(old=null){
  const {path,p,won,visitedMask}=GAME,total=p.solution.length-2,n=Math.min(path.length-1,total),
   g=ENGINE.idx(p,p.goal),s=ENGINE.idx(p,p.start),gp=point(g);
  for(let i=0;i<p.rows*p.cols;i++){
   if(i===g||i===s||ENGINE.blockMask(p)&ENGINE.bit(i))continue;
   const eaten=visitedMask&ENGINE.bit(i);
   $('tile'+i).setAttribute('fill',ink(eaten?'pathG':'mint'));
   $('item'+i).style.display=eaten?'none':''
  }
  $('counter').innerHTML=counter(n,total);
  $('next').innerHTML=button('next',won?'再玩一題':'換一題',0,0,220,64,nextArt(won));
  $('cue').innerHTML='';
  if(n===total&&!won)cue(g,true);
  if(n===0&&GAME.level===0)cue(ENGINE.idx(p,p.solution[1]));
  const flower=$('item'+g);
  flower.setAttribute('class',won?'bloom':n===total?'bob':'');
  $('aura').innerHTML=won?G(gp.x,gp.y,cell/155,C(0,0,99,ink('glow'))+many(12,j=>G(0,0,1,L('M0-59V-79','#fff5a1',7)+U('spark',0,-92,.7),j*30))):'';
  if(won)flower.innerHTML=G(0,0,1.32,many(10,j=>G(0,0,1,E(0,-32,14,25,j%2?'#f68040':'#ed5660'),j*36))+C(0,0,32,'#ffd858'));
  else if(n===0)flower.innerHTML=U('flower',0,2,1.14);
  cancelAnimationFrame(frame);
  if(!old||matchMedia('(prefers-reduced-motion: reduce)').matches){body(path,path.length-1,won);return}
  const t0=performance.now(),arr=path.length>old.length?path:old;
  function draw(t){
   const q=Math.min(1,Math.max(0,(t-t0)/CONFIG.step));
   body(arr,old.length-1+(path.length-old.length)*(1-(1-q)**2),q===1&&won);
   if(q<1)frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
 }
 function modal(type){
  const {W,H}=layout;
  $('board').style.pointerEvents=type?'none':'';
  for(const b of svg.querySelectorAll('[role=button]'))b.setAttribute('tabindex',type?-1:0);
  if(!type){$('dialog').innerHTML='';return}
  const width=825,height=568,x=width/2,y=height/2;
  let art=R(-x,-y+10,width,height,47,'#154b4466')+R(-x,-y,width,height,47,'#fff8e2')+
   T(0,-y+78,'怎麼玩？',43,teal)+
   button('close','關閉',x-51,-y+51,56,56,C(0,0,28,'#e1ebc8')+L('M-9-9L9 9M9-9L-9 9',teal,6));
   const demo=(id,x)=>G(x,0,.59,R(-66,-66,132,132,20,id==='flower'?'#ffea99':'#cfe8bc')+U(id));
   const arrow=L('M-13 0H13M4-9L13 0 4 9','#e9942c',6);
   art+=G(0,-104,1,demo('stump',-307)+G(-307,-11,.47,U('face'))+G(-243,0,1,arrow)+demo('leaf',-181)+G(-117,0,1,arrow)+demo('flower',-58)+
    T(31,-9,'從樹樁出發，上下左右走。',23,teal,'style="text-anchor:start"')+T(31,27,'吃完所有葉子，再到小花！',23,teal,'style="text-anchor:start"'))+
    G(0,13,1,demo('stone',-303)+demo('mushroom',-204)+demo('berry',-105)+T(31,-10,'繞過石頭、蘑菇和莓果。',23,teal,'style="text-anchor:start"')+T(31,26,'每格只走一次，不能斜走。',23,teal,'style="text-anchor:start"'))+
    G(0,125,1,many(4,i=>C(-305+i*48,0,27,['#61bd78','#29b09a','#ffbd4e','#a1cb52'][i]))+U('face',-112,0,.72)+L('M-171-40H-267M-252-52L-267-40-252-28','#e29429',6)+
    T(31,-11,'用手拖曳或點相鄰格。',23,teal,'style="text-anchor:start"')+T(31,25,'想退一步，就往回走。',23,teal,'style="text-anchor:start"'))+
    G(0,222,1,R(-365,-30,730,60,28,'#f7e9c5')+G(-316,4,.79,hintArt())+T(21,8,'點燈泡看下一步，按住重置鍵 0.8 秒重新開始。',23,'#845529'))
  $('dialog').innerHTML=R(0,0,W,H,0,'#113e40a6','data-act="close"')+G(W/2,H/2,Math.min((W-56)/width,(H-70)/height,1.15),'<g class="open">'+art+'</g>',0,'role="dialog" aria-modal="true"')
 }
 function position(x,y){
  let p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());
  return {x:(p.x-layout.ox)/layout.u,y:(p.y-layout.oy)/layout.u}
 }
 function pick(pt){
  const {cols,rows}=GAME.p,dx=(pt.x-board.left)/cell,dy=(pt.y-board.top)/cell,
   c=Math.max(0,Math.min(cols-1,Math.floor(dx))),r=Math.max(0,Math.min(rows-1,Math.floor(dy)));
  return Math.max(Math.abs(dx-c-.5),Math.abs(dy-r-.5))<.5*(1-CONFIG.gap)+13/cell?r*cols+c:-1
 }
 return {svg,$,mount,update,modal,position,pick,point:i=>point(i),cue,get layout(){return layout},get cell(){return cell},sound(){ $('soundIcon').innerHTML=soundIcon() },ring(q){$('ring').setAttribute('stroke-dashoffset',1-q)},G,C,P,E,U,L}
})();

// 6. INPUT
const INPUT=(()=>{
 const R=RENDERER,S=R.svg;
 let pointer=null,hold=0,active='',drag=false,last=-1,origin,resetDone=false;
 function stop(){
  cancelAnimationFrame(hold);R.ring(0);
  active='';pointer=null;last=-1;drag=false
 }
 function press(){
  const begin=performance.now();resetDone=false;
  function tick(t){
   if(active!=='reset')return;
   const q=Math.max(0,Math.min(1,(t-begin)/CONFIG.hold));R.ring(q);
   if(q>=1){resetDone=true;GAME.reset();return}
   hold=requestAnimationFrame(tick)
  }
  hold=requestAnimationFrame(tick)
 }
 function enter(i,tap){
  if(i<0||GAME.won)return;
  if(ENGINE.blockMask(GAME.p)&ENGINE.bit(i)){if(tap)EASTER_EGGS.obstacle(i);return}
  if(i===GAME.path[GAME.path.length-1]){drag=true;return}
  if(GAME.step(i))drag=true
 }
 function run(a){
  if(a==='close')GAME.show('');
  else if(a==='help')GAME.show(a);
  else if(a==='levels'){AUDIO.play('tap');window.KPBDiffPicker?.open()}
  else if(a==='sound'){AUDIO.toggle();R.sound()}
  else if(a==='next')GAME.change(GAME.level,true);
  else if(a==='hint')GAME.hint();
  else EASTER_EGGS.tap(a)
 }
 function down(e){
  if(e.button!==0||pointer!==null)return;
  e.preventDefault();AUDIO.unlock();
  pointer=e.pointerId;origin=R.position(e.clientX,e.clientY);active=e.target.closest('[data-act]')?.dataset.act||'';
  S.setPointerCapture(pointer);
  if(active==='reset')press();
  else if(!active&&!GAME.modal){last=R.pick(origin);enter(last,true)}
 }
 function move(e){
  if(pointer!==e.pointerId)return;
  const pt=R.position(e.clientX,e.clientY);
  if(active){
   if(Math.hypot(pt.x-origin.x,pt.y-origin.y)>(active==='reset'?62:37))stop();
   return
  }
  if(!drag||GAME.modal||GAME.won)return;
  const i=R.pick(pt);if(i===last||i<0)return;
  const center=R.point(i);
  if(Math.max(Math.abs(pt.x-center.x),Math.abs(pt.y-center.y))>.44*R.cell)return;
  last=i;enter(i,false)
 }
 function up(e){
  if(pointer!==e.pointerId)return;
  const a=active;stop();
  if(a==='reset'){if(!resetDone)EASTER_EGGS.animate(S.querySelector('[data-act="reset"] .press'),'shake')}
  else if(a)run(a)
 }
 function bind(){
  S.addEventListener('pointerdown',down);S.addEventListener('pointermove',move);S.addEventListener('pointerup',up);
  for(let ev of ['pointercancel','lostpointercapture'])S.addEventListener(ev,e=>{if(e.pointerId===pointer)stop()});
  S.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('blur',stop);
  addEventListener('resize',()=>{stop();R.mount()});
  addEventListener('keydown',e=>{
   if(pointer!==null)return;
   const a=e.target.closest?.('[data-act]')?.dataset.act;
   if(e.key==='Escape'&&GAME.modal){GAME.show('');return}
   if((e.key==='Enter'||e.key===' ')&&a){
    e.preventDefault();if(e.repeat)return;AUDIO.unlock();
    if(a==='reset'){active=a;press()}else run(a);return
   }
   if(GAME.modal)return;
   const dirs={ArrowRight:1,ArrowLeft:-1,ArrowUp:-GAME.p.cols,ArrowDown:GAME.p.cols};
   if(e.key in dirs){e.preventDefault();AUDIO.unlock();GAME.step(GAME.path[GAME.path.length-1]+dirs[e.key])}
  });
  addEventListener('keyup',e=>{if(active==='reset'&&pointer===null&&(e.key===' '||e.key==='Enter'))stop()})
 }
 return {bind}
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const R=RENDERER;
 function animate(el,k){
  if(!el)return;
  el.classList.remove(k);void el.getBoundingClientRect();el.classList.add(k);
  el.addEventListener('animationend',function end(e){if(e.target!==el)return;el.classList.remove(k);el.removeEventListener('animationend',end)})
 }
 function tap(a){
  const el=R.$('egg-'+a);if(!el)return;
  if(a==='guide'){animate(el,'bounce');animate(el.querySelector('.hat'),'tilt');AUDIO.play(a)}
  else if(a==='bug'){animate(el,'scuttle');AUDIO.play(a)}
  else{animate(el,'nod');animate(el.querySelector('.wing'),'flap');AUDIO.play('bird')}
 }
 function particle(x,y,art,dx,dy,t,delay=0){
  const el=document.createElementNS('http://www.w3.org/2000/svg','g');
  el.innerHTML=art;el.setAttribute('transform','translate('+x+' '+y+')');R.$('fx').append(el);
  if(!el.firstChild?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){el.remove();return}
  const dur=el.firstChild.animate([{transform:'translate(0px,0px)',opacity:1},{transform:`translate(${dx*.53+14}px,${dy*.3-21}px) rotate(126deg)`,opacity:1,offset:.48},{transform:`translate(${dx}px,${dy}px) rotate(315deg)`,opacity:0}],{duration:t,delay,fill:'both'});
  dur.onfinish=()=>el.remove()
 }
 function obstacle(i){
  const {type}=GAME.p.obstacles.find(o=>ENGINE.idx(GAME.p,o)===i);
  animate(R.$('item'+i),type==='mushroom'?'bounce':'shake');AUDIO.play(type);
  if(type==='berry'){
   const {x,y}=R.point(i);
   for(let j=-1;j<=1;j++)particle(x+17*j,y-22,R.C(0,0,8,'#cf4056'),j*52,79,590)
  }
 }
 function eat(i){
  const {x,y}=R.point(i);
  for(let j=0;j<5;j++)particle(x,y,R.C(0,0,j%2?5:7,j%2?'#fff3a6':'#7bb350'),Math.cos(j*1.256)*R.cell*.42,Math.sin(j*1.256)*R.cell*.4,360)
 }
 function win(){
  AUDIO.play('win');
  const {W,H}=R.layout;
  for(let j=0;j<73;j++){
   const c=['#f57956','#f2b82f','#83c44d','#36ab90','#ffcb58'][j%5];
   particle(Math.random()*W,-25-Math.random()*130,R.G(0,0,.72+Math.random()*.63,j%3?R.E(0,0,6,13,c):R.P('M-11 8Q-12-13 10-10Q13 10-11 8',c)),(Math.random()-.5)*420,H+200,1800+Math.random()*1100,Math.random()*840)
  }
  animate(R.$('egg-guide'),'bounce');animate(R.$('egg-guide')?.querySelector('.hat'),'tilt')
 }
 return {tap,obstacle,animate,eat,win}
})();
// 8. GAME
const GAME=(()=>{
 const DIFFS=['easy','normal','hard'];
 const store=window.KPBStorage('caterpillar-one-stroke');
 function readLevel(){try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}return 0}
 function persistLevel(){try{store.set('diff',DIFFS[state.level])}catch{}}
 const startLevel=readLevel();
 const R=RENDERER,history=[[],[],[]],state={level:startLevel,p:startLevel?ENGINE.generate(startLevel,[]):PRESETS[0],path:[],visitedMask:0,won:false,modal:''};
 function reset(silent=false){
  state.path=[ENGINE.idx(state.p,state.p.start)];state.visitedMask=ENGINE.bit(state.path[0]);state.won=false;
  if(!silent){AUDIO.play('back');R.$('fx').replaceChildren();R.update()}
 }
 function change(level,fresh=false){
  if(!fresh&&state.level===level){show('');return}
  state.modal='';state.level=level;persistLevel();
  const seen=history[level];
  state.p=seen.length?ENGINE.generate(level,seen):PRESETS[CONFIG.levels[level].first];
  seen.push(ENGINE.key(state.p));if(seen.length>32)seen.shift();
  reset(true);R.mount();window.KPBDiffPicker?.refresh();AUDIO.play('tap')
 }
 function show(name){
  state.modal=name;R.modal(name);AUDIO.play('tap');
  if(name)R.$('dialog').querySelector('[role=button]')?.focus?.({preventScroll:true})
 }
 function hint(){
  if(state.won){EASTER_EGGS.animate(R.$('next'),'bounce');return}
  const {path,p}=state;
  const right=path.every((i,j)=>i===ENGINE.idx(p,p.solution[j]));
  R.cue(right?ENGINE.idx(p,p.solution[path.length]):path[path.length-2],true);AUDIO.play('guide')
 }
 function step(i){
  const {p,path,visitedMask}=state,h=path[path.length-1],end=ENGINE.idx(p,p.goal);
  if(state.won||state.modal||i<0||i>=p.rows*p.cols||!ENGINE.adjacent(ENGINE.coord(p,h),ENGINE.coord(p,i)))return false;
  if(i===path[path.length-2]){
   state.path=path.slice(0,-1);state.visitedMask&=~ENGINE.bit(h);AUDIO.play('back')
  }else{
   if((visitedMask|ENGINE.blockMask(p))&ENGINE.bit(i))return false;
   if(i===end&&path.length!==p.solution.length-1){EASTER_EGGS.animate(R.$('item'+i),'shake');EASTER_EGGS.animate(R.$('counter'),'bounce');return false}
   state.path=path.concat(i);state.visitedMask|=ENGINE.bit(i);
   if(i===end)state.won=true;
   else{AUDIO.play('eat',path.length-1);EASTER_EGGS.eat(i)}
  }
  R.update(path);
  if(state.won)EASTER_EGGS.win();
  return true
 }
 function init(){
  history[state.level].push(ENGINE.key(state.p));reset(true);R.mount();INPUT.bind();
  window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[state.level],setDiff:key=>{
   const i=DIFFS.indexOf(key);if(i>=0)GAME.change(i);
  }});
 }
 return Object.assign(state,{reset,change,show,hint,step,init})
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 const keys=new Set();let ok=true;
 function check(test,msg){console.assert(test,msg);ok=ok&&test}
 PRESETS.forEach((p,i)=>{
  check(p.rows*p.cols<=25,'Mask size '+i);
  check(ENGINE.valid(p),'Tile overlap '+i);
  check(ENGINE.isValidSolution(p,p.solution),'Route '+i);
  check(ENGINE.countSolutions(p,2)===1,'Uniqueness '+i);
  check(!keys.has(ENGINE.key(p)),'Duplicate '+i);keys.add(ENGINE.key(p))
 });
 if(ok)console.info('SELF_CHECK PASS · 6 unique boards and solutions');
 GAME.init();return ok
})();
