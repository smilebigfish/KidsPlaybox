'use strict';
// 1. Game data. Coordinates are row, column. Nothing is reflected.
const CONFIG={cell:180,drag:8,hold:800,hintTime:2500,idleTime:8000};
const PALETTE={ink:'#5A402D',paper:'#FAF4E6',rim:'#E7D5B6',under:'#CBB28E',grass:'#95C466',leaf:'#76AA4D',grid:'#EAE7CA',hud:'#F7EEDB',night:'#394E66'};
const PIECES={
 straw:[[0,1,'H'],[1,0,'G'],[1,1,'G']],
 wood:[[0,0,'H'],[0,1,'G']],
 brick:[[0,0,'H']]
};
const ids=Object.keys(PIECES), names={straw:'稻草屋',wood:'木屋',brick:'磚屋'};
const bit=(r,c)=>1<<(r*3+c);
const maskOf=pigs=>pigs.reduce((n,[r,c])=>n|bit(r,c),0);
function level(pigs,wolf,stars,exact,shapes){
 return {pigs,wolf,stars,exact,shapes,night:!!wolf,pigsMask:maskOf(pigs),wolfMask:wolf?bit(...wolf):0};
}
const FALLBACK={
 day:level([[0,0],[1,1],[2,2]],null,2,8,4),
 night:level([[0,0],[0,1],[1,0]],[1,1],1,1)
};
const DIFFS={
 easy:{night:false,unique:false,label:'簡單'},
 normal:{night:true,unique:false,label:'普通'},
 hard:{night:true,unique:true,label:'困難'}
};
// 2. BitmaskSolver
function clockwise(cells){
 const turn=cells.map(([r,c,t])=>[c,-r,t]);
 const a=Math.min(...turn.map(p=>p[0])), b=Math.min(...turn.map(p=>p[1]));
 return turn.map(([r,c,t])=>[r-a,c-b,t]);
}
const rotations={};
for(const id of ids){
 let cells=PIECES[id];rotations[id]=[];
 for(let rot=0;rot<4;rot++){
  const rows=1+Math.max(...cells.map(p=>p[0])),cols=1+Math.max(...cells.map(p=>p[1]));
  rotations[id].push({cells,rows,cols,w:cols*180,h:rows*180});
  cells=clockwise(cells);
 }
}
function precomputePlacements(id){
 const placements=[],seen=new Set();
 rotations[id].forEach(({cells,rows,cols},rot)=>{
  for(let dr=0;dr<=3-rows;dr++)for(let dc=0;dc<=3-cols;dc++){
   let occ=0,house=0;
   for(const [r,c,t] of cells){const b=bit(dr+r,dc+c);occ|=b;if(t==='H')house=b}
   const key=(occ<<9)|house;
   if(!seen.has(key)){seen.add(key);placements.push({id,occ,house,rot,dr,dc,cells})}
  }
 });
 return placements;
}
const orients=ids.map(precomputePlacements);
function countSolutions(pigsMask,wolfMask,isNight,orients,idx=0,used=0,limit=2){
 if(idx===orients.length)return 1;
 let total=0;
 for(const p of orients[idx]){
  if((p.occ&used)||(p.occ&wolfMask))continue;
  if(isNight){
   if((p.house&pigsMask)!==p.house||((p.occ^p.house)&pigsMask)!==0)continue;
  }else if((p.occ&pigsMask)!==0)continue;
  total+=countSolutions(pigsMask,wolfMask,isNight,orients,idx+1,used|p.occ,limit-total);
  if(total>=limit)return total;
 }
 return total;
}
function countShapeSolutions(pigsMask,orients){
 const shapes=orients.map(list=>[...new Map(list.map(p=>[p.occ,p])).values()]);
 return countSolutions(pigsMask,0,false,shapes,0,0,Infinity);
}
function legal(l,p,used=0){
 return !!p&&!(p.occ&(used|l.wolfMask))&&((p.occ&l.pigsMask)===(l.night?p.house:0));
}
const same=(a,b)=>!!a&&!!b&&a.occ===b.occ&&a.house===b.house;
function solveLevelFromState(l,fixedPiecesMap={}){
 const answers=[],partial={};
 function visit(i,used){
  if(i===3){answers.push({...partial});return}
  const id=ids[i],fixed=fixedPiecesMap instanceof Map?fixedPiecesMap.get(id):fixedPiecesMap[id];
  for(const p of orients[i]){
   if((fixed&&!same(p,fixed))||!legal(l,p,used))continue;
   partial[id]=p;visit(i+1,used|p.occ);
  }
 }
 visit(0,0);return answers;
}
function bestHint(l,fixed,turns){
 let answers=solveLevelFromState(l,fixed);
 if(!answers.length)answers=solveLevelFromState(l);
 const cost=a=>ids.reduce((s,id)=>s+(fixed[id]&&!same(a[id],fixed[id])?20:0)+((a[id].rot-turns[id]+4)%4),0);
 const a=answers.sort((a,b)=>cost(a)-cost(b))[0];
 if(!a)return null;
 const changes=ids.filter(id=>!same(a[id],fixed[id]));
 const free=changes.filter(id=>!ids.some(other=>other!==id&&fixed[other]&&(fixed[other].occ&a[id].occ)));
 const list=free.length?free:changes;
 const id=list.find(id=>fixed[id])||list[0];
 return id?a[id]:null;
}
const toPair=i=>[Math.floor(i/3),i%3],randInt=n=>Math.floor(Math.random()*n);
function generateRandomLevel(night,unique,current){
 const fresh=l=>!current||l.pigsMask!==current.pigsMask||l.wolfMask!==current.wolfMask;
 for(let tries=0;tries<320;tries++){
  const pool=Array.from({length:9},(_,i)=>i),pop=()=>toPair(pool.splice(randInt(pool.length),1)[0]);
  const l=level([pop(),pop(),pop()],night?pop():null,1);
  if(!fresh(l))continue;
  const n=countSolutions(l.pigsMask,l.wolfMask,night,orients);
  if(!n||(night&&unique&&n!==1))continue;
  const count=night?countSolutions(l.pigsMask,l.wolfMask,true,orients,0,0,Infinity):countShapeSolutions(l.pigsMask,orients);
  l.stars=count===1?3:count<=4?2:1;
  return l;
 }
 const sample=night?FALLBACK.night:FALLBACK.day;let {pigs,wolf}=sample;
 const turn=([r,c])=>[c,2-r];
 for(let n=0,k=randInt(4);n<4;n++){
  for(let i=0;i<(n===0?k:1);i++){pigs=pigs.map(turn);wolf=wolf&&turn(wolf)}
  const l=level(pigs,wolf,sample.stars);
  if(fresh(l)&&countSolutions(l.pigsMask,l.wolfMask,night,orients))return l;
 }
 return sample;
}
function verify(){
 let ok=0;
 for(const diff of Object.keys(DIFFS))for(let i=0;i<4;i++){
  const spec=DIFFS[diff], l=generateRandomLevel(spec.night,spec.unique,null);
  const n=countSolutions(l.pigsMask,l.wolfMask,l.night,orients,0,0,Infinity);
  const pass=n>0&&(!spec.unique||!spec.night||n===1);
  console.assert(pass,'關卡驗證失敗',diff,l,n);if(pass)ok++;
 }
 const all=countSolutions(0,0,false,orients,0,0,Infinity),shapes=countShapeSolutions(0,orients);
 console.assert(all===640&&shapes===320,'拼圖組合驗證失敗');
 console.info(`關卡驗證 ${ok}/12，單面旋轉 ${all} 組，形狀 ${shapes} 組。`);
}
verify();

// 3. Web Audio. Each sound is synthesized locally after the first gesture.
const SoundEngine=(()=>{
 let ctx,master,noise,muted=false;
 function unlock(){
  try{
   if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ctx=new AC();master=ctx.createGain();master.gain.value=.62;master.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch(e){ctx=null}
 }
 function toggle(){
  muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.62,ctx.currentTime,.015);
  if(!muted)play('bell');
 }
 function tone(freq,end,duration,vol,type='sine',delay=0,attack=.009){
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration*.82);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.01);
 }
 function air(from,to,duration,vol,delay=0){
  const t=ctx.currentTime+delay,o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  o.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(from,t);
  f.frequency.exponentialRampToValueAtTime(to,t+duration);f.Q.value=.9;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+duration*.27);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+duration);
 }
 function mallet(f,d=0,v=.2){tone(f,f,.48,v,'sine',d);tone(f*3.01,f*3,.105,v*.27,'sine',d)}
 function play(s){
  if(!ctx||muted)return;
  switch(s){
   case 'turn':tone(520,280,.085,.18,'triangle');tone(850,620,.07,.07,'sine',.024);air(2200,600,.065,.14);break;
   case 'pick':air(480,2200,.22,.12);tone(310,540,.15,.055);break;
   case 'snap':tone(246,85,.17,.32,'triangle');air(1300,340,.09,.23);mallet(660,.055,.12);break;
   case 'boing':tone(210,500,.16,.2,'triangle');tone(490,122,.4,.15,'sine',.09);break;
   case 'pig':for(let i=0;i<3;i++)tone(530+i*48,900-i*65,.15,.125,'triangle',i*.095);air(700,380,.18,.12,.29);break;
   case 'wolf':tone(275,547,.32,.14,'sine',0,.13);tone(550,335,.77,.17,'sine',.19,.105);tone(1080,670,.55,.027,'sine',.2,.12);break;
   case 'wind':air(250,1250,.56,.34);air(820,230,.56,.25,.12);break;
   case 'squirrel':tone(860,1480,.12,.11);tone(1060,1680,.17,.09,'sine',.105);break;
   case 'bird':[0,.085,.24].forEach((d,i)=>tone(1290+i*130,2450-i*220,.165,.09,'sine',d));break;
   case 'leaves':for(let i=0;i<4;i++)air(3300,1150,.17,.08,i*.056);break;
   case 'knock':[0,.12].forEach(d=>tone(320,138,.14,.24,'triangle',d));mallet(988,.28,.105);mallet(1318,.4,.08);break;
   case 'bell':[784,988,1319].forEach((f,i)=>mallet(f,i*.09,.125));break;
   case 'win':[523,659,784,1047,988,1175,1319].forEach((f,i)=>mallet(f,i*.124));[523,659,784,1047].forEach(f=>mallet(f,1.04,.12));break;
   default:mallet(587,0,.12);
  }
 }
 return {unlock,play,toggle,get muted(){return muted}};
})();
const sound=s=>SoundEngine.play(s);

// 4. SVGDefs and SceneBuilder. Artwork uses only paths and native vector primitives.
const $=id=>document.getElementById(id),svg=$('game'),ink=PALETTE.ink;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const tr=(x,y,s=1)=>`translate(${x} ${y}) scale(${s})`;
const group=(tf,body,attrs='')=>`<g transform="${tf}" ${attrs}>${body}</g>`;
const at=(x,y,body,s=1,attrs='')=>group(tr(x,y,s),body,attrs);
const use=(id,x=0,y=0,s=1,angle=0,attrs='')=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${s})" ${attrs}/>`;
const stroke=(c,w)=>c?` stroke="${c}" stroke-width="${w}"`:'';
const path=(d,fill='none',color=ink,width=2,more='')=>`<path d="${d}" fill="${fill}"${stroke(color,width)} ${more}/>`;
const line=(d,c=ink,w=2,more='')=>path(d,'none',c,w,more);
const fill=(d,c,more='')=>path(d,c,null,0,more);
const ellipse=(x,y,rx,ry,f,c='',w=2,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${stroke(c,w)} ${a}/>`;
const circ=(x,y,r,f,c='',w=2,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${stroke(c,w)} ${a}/>`;
const rect=(x,y,w,h,r,f,c='',sw=2,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${stroke(c,sw)} ${a}/>`;
const txt=(x,y,t,size=24,color=ink,anchor='middle',more='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}" ${more}>${t}</text>`;
const url=id=>`url(#${id})`;
const def=(id,body)=>`<g id="${id}">${body}</g>`;
const gradient=(id,colors,radial=false,extras='')=>{
 const tag=radial?'radialGradient':'linearGradient';
 return `<${tag} id="${id}" ${extras||(!radial?'x1="0" y1="0" x2="0" y2="1"':'')}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c.split('/')[0]}" stop-opacity="${c.split('/')[1]||1}"/>`).join('')}</${tag}>`;
};
function rng(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
function paperDefs(){
 const ramps={
  kraft:['#f6deb8','#e7cca5','#e1bf94','#ebcea7'],edge:['#d2ad7f','#c59b6e','#ac8057'],
  ivory:['#fff8e7','#f7eedb','#f8ecd0'],cream:['#fff9eb','#fbf1dc','#f8e7c7'],
  blue:['#283654','#394e72','#34476b'],green:['#b9d879','#89bb5b','#7aab4a'],
  lawnG:['#95b95e','#a8c866','#b0c961','#99be5c','#84ac50'],turf:['#93bb60','#b3cb68','#9fbd54'],
  strawWall:['#b28032','#eed078','#dbab4b'],strawRoof:['#fff0a1','#eac25b','#d5a543'],
  tileRoof:['#eb8b65','#cc664b','#ad4938'],plank:['#ffbb72','#e49348','#bf6c34'],
  logs:['#efb96b','#c18246','#ac6534'],clay:['#d07b5e','#e9a783','#d68563'],
  piggy:['#ffdad0','#f8bcb5','#ed9b96'],ear:['#f6b4ae','#e49190','#ffcbc3'],
  wolfG:['#9c9da0','#8c9196','#72777e'],fur:['#fff7e0','#ded7c7','#c4beb3'],
  scarf:['#a4d1c6','#79b0ad','#639497'],bark:['#986445','#b97c4b','#99643c'],
  canopy:['#a6bd54','#7da44e','#699c54','#4f7f3e'],bushG:['#96b347','#719f48','#4f7f3e'],
  birdG:['#8fcee3','#5aa6cf','#4681af'],squirrelG:['#f3ab55','#d47a42','#b76130'],
  trayG:['#bd8858','#d8a972','#e3b77f','#dbad74','#e5bb83','#cca06b'],
  inset:['#8a5936','#b78554','#cf9f6b','#c49662'],butter:['#fff3a4','#ffdc63','#edb740']
 };
 let s=Object.entries(ramps).map(([id,colors])=>gradient(id,colors)).join('');
 s+=gradient('sky',['#fff9e9','#faf4e6','#f4ead2'],true)
    +gradient('sunGlow',['#ffe6a1/.58','#fff1b8/0'],true)
    +gradient('moonGlow',['#edf0fc/.62','#c3cbea/0'],true)
    +gradient('blush',['#e67971/.68','#e67971/0'],true)
    +gradient('halo',['#fff6a0/.02','#fffaac/.05','#ffef73/.28','#fff49d/0'],true)
    +gradient('shine',['#ffeeb4/.4','#ebde75/0'],true)
    +gradient('bevel',['#edc994','#e5b780','#d4a06b','#ecc996'],false,'x1="0" y1="0" x2=".2" y2="1"');
 for(const [id,dy,blur,opacity] of [['soft',5,4,.26],['cut',3,2.5,.32],['high',10,8,.37],['tiny',1.8,1.4,.33]]){
  s+=`<filter id="${id}" x="-30%" y="-35%" width="160%" height="185%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#653d21" flood-opacity="${opacity}"/></filter>`;
 }
 // One repeating grain sample, only on the tabletop.
 s+=`<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
 <pattern id="paper" width="184" height="184" patternUnits="userSpaceOnUse"><rect width="184" height="184" filter="url(#grain)" opacity=".13"/></pattern>`;
 // Short irregular fibres for exposed card edges.
 let rnd=rng(51);
 s+=`<pattern id="fibres" width="87" height="43" patternUnits="userSpaceOnUse">${repeat(43,i=>line(`M${(rnd()*87).toFixed(1)} ${(rnd()*43).toFixed(1)}l${(rnd()*3+.6).toFixed(1)} ${(rnd()-.5).toFixed(1)}`,i%3?'#ac773f':'#fffae1',rnd()+.4,'opacity=".13"'))}</pattern>`;
 return s;
}
function plaque(x,y,w,h,r=22,face='ivory',rim=7,depth=6){
 let shape=rect(x,y+depth,w,h,r,url('edge'),'#865e3f',2.25)+rect(x,y+depth-2,w,h,r,'none','#c59665',1.5)
 +rect(x,y,w,h,r,url('kraft'),'#906541',2.1)+rect(x+2.2,y+2.2,w-4.4,h-4.4,r-2,'none','#ffe8c4',1.8)
 +rect(x+1,y+1,w-2,h-2,r,url('fibres'));
 if(face)shape+=rect(x+rim,y+rim,w-rim*2,h-rim*2,Math.max(6,r-rim+1),url(face),'#d3b38b',1.35);
 return `<g filter="url(#soft)">${shape}</g>`;
}
function buttonBase(r){
 return `<g filter="url(#cut)">`+circ(0,5,r,url('edge'),'#845739',2)+circ(0,0,r,url('kraft'),'#825b3e',2.15)
 +circ(0,-.5,r-2,'none','#f9e5c3',1.7)+circ(0,0,r-5.8,url('cream'),'#dcb989',1.3)+circ(0,0,r-4,url('fibres'))+'</g>';
}
function button(id,label,x,y,body,extra=''){
 return at(x,y,`<g class="press">${body}</g>`,1,`id="${id}" role="button" tabindex="0" aria-label="${label}" data-act="${id}" ${extra}`);
}
function icons(){
 const brown='#805636',gold='#a86d2c';
 let s=def('star',path('M0 -14 Q1 -14 2 -12 L5 -5 L12 -4 Q15 -4 13 -1 L7 5 L8 12 Q8 15 5 13 L0 10 L-6 13 Q-9 14 -8 11 L-7 5 L-13 -1 Q-15 -4 -12 -4 L-5 -5 L-2 -12 Q-1 -14 0 -14Z',url('butter'),'#92602c',1.65)+line('M-9 -2L-3 -3L0 -10','#fff7bb',1.5))
 +def('spark',fill('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10','#fff3ad'))
 +def('heart',path('M0 11C-4 7 -15 0 -12 -7C-9 -14 -2 -12 0 -7C3 -12 10 -13 12 -7C15 0 4 7 0 11Z','#ef8e88','#a7524f',1.45)+line('M-9 -5Q-8 -9 -5 -8','#ffdbcd',2.2))
 +def('sun',repeat(8,i=>group(`rotate(${45*i})`,path('M-3 -21L-1 -29Q0 -33 1 -29L3 -21Q3 -19 0 -19Q-3 -19 -3 -21Z','#ffdb6e',gold,1.1)))+circ(0,0,15.6,url('butter'),gold,1.45)+line('M-12 -4Q-10 -11 -3 -12','#fff2ad',2.8))
 +def('moon',use('star',-29,15,.48,-14)+use('star',27,-23,.39,12)+use('spark',-25,-23,.59)+use('spark',29,4,.4)+use('spark',-34,-5,.31)+use('spark',19,22,.3)+
 path('M6 -25C-16 -22 -26 -4 -17 12Q-12 25 3 25Q18 25 25 10Q10 17 -1 4Q-11 -8 6 -25Z',url('butter'),'#aa742e',1.5)+
 line('M-15 3q2 4 4 1M-6 6q2 4 4 0M-11 10q1 3 3 2',brown,1.35)+
 path('M2 -12Q14 -32 24 -17L28 -11Q20 -16 17 -5Z','#85b6c9','#293e58',1.35)+
 path('M2 -14Q11 -13 19 -7L18 -2Q10 -8 0 -9Z','#e1f2ef','#3d5265',1.4)+circ(28,-10,3.5,'#f6f1db','#495c71',1.2))
 +def('spin',line('M12 -9A15.8 15.8 0 1 0 14 6',brown,5.3)+path('M14 -17L14 -6L3 -7Z',brown,brown,2.5))
 +def('speaker',path('M-18 -8L-11 -8L0 -16Q2 -17 2 -14L2 14Q2 17 0 16L-11 8L-18 8Q-21 8 -21 5L-21 -5Q-21 -8 -18 -8Z',brown,brown,1))
 +def('waves',line('M9 -7Q16 0 9 7M15 -13Q27 0 15 13',brown,3.8))
 +def('silent',line('M9 -6L21 6M9 6L21 -6',brown,4.3))
 +def('helpMark',line('M-10 -10C-9 -23 12 -22 10 -10C10 -3 0 -3 0 5',brown,6.8)+circ(0,16,4,brown))
 +def('closeMark',line('M-8 -8L8 8M-8 8L8 -8',brown,4.7))
 +def('arrow',path('M-16 -4H1V-10L15 0L1 10V4H-16Z',brown,brown,1.5))
 +def('die',group('rotate(12)',rect(-17,-14,34,34,7,'#bf8951',brown,2.3)+rect(-17,-17,34,33,7,'#fff4cf',brown,2.3)+[[0,0],[-9,-9],[-9,8],[9,8],[9,-9]].map(([x,y])=>circ(x,y,3.1,brown)).join('')))
 +def('lock',line('M-6 -1V-5A6 6 0 0 1 6 -5V-1',brown,3)+rect(-10,-2,20,14,3,brown)+line('M0 3V7','#fff4cb',3))
 +def('unlocked',line('M-6 -1V-5A6 6 0 0 1 6 -6',brown,3)+rect(-10,-2,20,14,3,'#eed9ac',brown,2.2)+line('M0 3V7',brown,3))
 +def('tick',line('M-7 0L-2 5L8 -6','#fff9dc',4))
 +def('pointer',line('M-14 -8A7.5 7.5 0 1 1 -1 -14',brown,1.9)+
 path('M-6 6L-11 -11C-12 -15 -7 -16 -6 -12L-3 -3Q0 -8 3 -4Q6 -7 8 -3Q12 -5 13 -1L15 8Q15 19 4 19Q0 19 -3 16L-13 7Q-15 2 -10 3Z','#f4c996',ink,2)+line('M-3 -3L-2 2M3 -4L4 0M8 -3L9 0',brown,1.5))
 +def('bulb',repeat(7,i=>group(`rotate(${i*40-120})`,line('M0 -17V-21','#c28825',2)))+
 path('M-6 12C-6 5 -13 5 -13 -4A13 13 0 1 1 13 -4C13 5 6 5 6 12Z',url('butter'),gold,1.6)+
 line('M-2 10L-5 0Q-3 2 0 0Q3 2 5 0L2 10','#d7a547',1.25)+line('M-9 -5Q-8 -11 -3 -12','#fff5be',3)+
 path('M-6 10H6V16L3 20H-3L-6 16Z','#dad0b2',ink,1.3)+line('M-5 13H5M-4 16H4','#8d765a',1.35));
 return s+def('roundButton',buttonBase(37))+def('rotateChip',buttonBase(24)+use('spin',0,0,.78));
}

function animalDefs(){
 const pink=url('piggy'),eye='#50362b',rose='#bb6660';
 const nose=ellipse(0,8,12.5,8.5,'#e98680',ink,1.5)+line('M-9 5Q-4 -1 5 2','#ffc1ac',1.55)+ellipse(-4.6,8,1.65,3,'#8b443e')+ellipse(4.6,8,1.65,3,'#8b443e');
 const ear=path('M-18 -27Q-25 -39 -31 -31Q-44 -30 -41 -23L-37 -13Q-33 -9 -28 -12Q-24 -16 -24 -23L-20 -25Z',url('ear'),ink,1.8)+
 fill('M-35 -25Q-26 -32 -26 -24Q-28 -14 -33 -14Q-36 -18 -35 -25','#df8885')+line('M-38 -23Q-39 -27 -32 -28Q-29 -33 -26 -30','#ffe3ce',2);
 const pigHead=path('M-32 -16C-29 -35 -11 -34 0 -33C15 -35 31 -29 32 -15C37 -5 40 9 31 18Q23 29 0 29Q-25 29 -33 18C-40 10 -37 -7 -32 -16Z',pink,ink,1.95)+
 fill('M-36 7Q-27 25 -2 25Q27 26 36 6Q33 28 0 28Q-34 28 -36 7','#ec9f99')+
 line('M-23 -26Q-12 -33 -2 -30M2 -31L6 -31','#ffe5d8',2.3)+
 [-1,1].map(i=>ellipse(i*23.5,8,12,7,url('blush'))+ellipse(i*16.7,-1,2.8,3.65,eye)+circ(i*16.7-.6,-2.4,.85,'#fff0da')+line(`M${i*15} -11q${i*2} -3 ${i*4} 0`,'#91564a',1.2)).join('')+
 nose+line('M-5 20Q0 24 5 20',eye,1.7)+
 `<g class="ears pivot">${ear}${group('scale(-1 1)',ear)}</g>`;
 const arm=path('M-19 7Q-28 10 -35 22L-28 27L-18 20',pink,ink,1.9)+path('M-35 22L-30 17L-24 23L-28 28Z','#b76d65',ink,1.45);
 const pigBody=path('M-20 0Q-31 22 -23 34L-19 49L-10 50L-7 42Q0 44 7 42L10 50L19 49L23 34Q31 22 20 0Z',pink,ink,1.95)+
 ellipse(0,24,20,14,'#ffd3bf','','','opacity=".55"')+line('M-16 35Q0 42 16 35','#df8c83',1.3)+
 [-1,1].map(i=>group(`scale(${i} 1)`,path('M-20 44L-18 50L-10 50L-10 45Z','#b76d65',ink,1.45)+arm)).join('');
 const pigShape='M-25 -49Q-35 -48 -39 -43Q-47 -40 -40 -26L-35 -20Q-43 1 -26 10L-36 24Q-38 29 -27 30L-21 48Q-21 53 -10 52L-4 45H5L10 52Q20 53 21 48L27 30Q37 30 36 24L27 10Q44 0 35 -21L41 -31Q45 -43 35 -44Q29 -52 19 -47Q0 -54 -16 -48Z';
 const rim=d=>`<g filter="url(#cut)">`+group('translate(0 4)',path(d,'#ba8c5c','#845938',17))+group('translate(0 3)',path(d,'#c69b70','#c69b70',14))+
 path(d,'#f3d8ad','#855b3e',17)+path(d,'#f3d8ad','#ffe6be',14)+path(d,'#ead0a8','#e4bf91',11)+'</g>';
 let s=def('pigFace',pigHead)+def('pigRim',rim(pigShape))+def('pigBody',pigBody)+def('pigPlain',pigBody+at(0,-16,pigHead));
 // Seated wolf, folded kerchief, plumed tail.
 const wolfShape='M-40 -29L-38 -53Q-38 -77 -21 -53L-18 -49Q-9 -51 2 -48L15 -61Q30 -74 26 -39L25 -25L34 -10L29 1L20 6L27 22Q35 2 54 1Q60 1 56 14Q68 48 38 54L22 59L10 66L-30 65Q-39 64 -32 52L-28 48L-28 30L-31 9L-47 6Q-60 1 -60 -10Q-60 -16 -48 -21Z';
 const wolfEars=path('M-38 -27Q-43 -56 -34 -63Q-29 -65 -17 -47L4 -46Q16 -65 22 -63Q29 -59 23 -23Z',url('wolfG'),ink,2.35)+
 path('M-34 -36Q-37 -49 -34 -56L-24 -44Z M9 -43L20 -56Q23 -47 19 -33Z','#e3a39d',ink,1.65)+line('M-33 -49L-30 -44M17 -48L16 -41','#b97875',1.2);
 const wolfFace=path('M-43 -21C-39 -37 -25 -50 -15 -48L-18 -52Q-11 -52 -7 -48L-7 -51Q-2 -51 1 -46Q16 -45 23 -28L26 -20L30 -19L27 -17L35 -11L29 -9L33 -5L24 -4L26 0Q15 9 -3 9L-29 5Z',url('wolfG'),ink,2.05)+
 fill('M-35 -27Q-27 -39 -21 -40L-24 -37L-16 -38Q-23 -35 -24 -25Q-26 -20 -35 -16','#b2b1ad')+
 path('M-43 -23Q-38 -37 -32 -32Q-29 -30 -30 -21Q-22 -18 -17 -26Q-4 -43 4 -25Q5 -21 4 -17Q15 -18 24 -10L16 -9L23 -5L13 -5L14 -2Q-10 16 -39 4L-49 -1Z',url('fur'),'#615141',1.3)+
 path('M-55 -15Q-43 -22 -27 -17Q-21 -14 -17 -11Q-10 -9 -8 -6Q-24 9 -46 3Q-55 0 -55 -15Z','#f2e6d3',ink,1.8)+
 path('M-59 -16Q-56 -21 -45 -18Q-40 -16 -43 -11Q-46 -6 -51 -6Q-58 -8 -59 -16Z','#443832','#3e322c',1.8)+
 ellipse(-53,-15,3.7,1.7,'#a09686')+line('M-51 -6Q-52 2 -43 -1Q-29 3 -18 -6M-20 -7Q-17 -8 -16 -5','#51382a',1.7)+
 ellipse(-36,-24,2.65,4,'#40352d')+ellipse(-8,-21,3.3,4.6,'#40352d')+circ(-36,-25,1,'#fff6dc')+circ(-8.5,-22.3,1.15,'#fff6dc')+
 line('M-12 -33Q-8 -38 -3 -34M-38 -32L-36 -34','#5c473a',1.6)+ellipse(4,-11,8,4,'#dd9785',null,0,'opacity=".4"')+
 line('M9 -30L12 -27M15 -26L18 -22M-23 -45L-22 -47','#666263',1.4);
 const tail=path('M10 46Q21 36 28 21Q38 1 55 2Q50 9 56 18Q65 49 33 53L13 54Z',url('wolfG'),ink,2.1)
 +path('M31 17Q40 2 55 2Q52 9 56 19L51 16L52 23L45 18L42 26L38 19L33 24Z',url('fur'),'#776d63',1.2)+line('M31 46Q53 42 54 27M34 42L38 40','#62666b',1.5);
 const wolfBody=tail+path('M-28 1Q-32 25 -22 37L-20 53Q-31 53 -31 61Q-27 65 -16 61L9 58Q35 59 31 33Q29 15 11 1Z',url('wolfG'),ink,2.2)+
 path('M-27 7Q-33 25 -21 42L-18 38L-15 45L-10 39L-6 42L2 15L4 4Z',url('fur'),'#67574a',1.6)+
 path('M5 23Q0 41 2 53Q13 57 11 63Q6 67 -9 64Q-12 62 -11 53L-10 30',url('wolfG'),ink,1.8)+
 path('M-22 32L-24 51Q-34 52 -33 61Q-26 64 -19 60L-16 38',url('wolfG'),ink,1.7)+
 path('M25 37Q15 24 7 36Q3 48 18 52Q5 54 7 61Q19 64 27 57',url('wolfG'),ink,1.85)+
 line('M-29 61Q-30 57 -26 56M-24 61Q-25 58 -22 57M-6 64Q-7 59 -4 58M-1 64Q-2 61 0 60M11 61Q11 57 14 56','#514338',1.25)+
 path('M9 9L27 2L22 10L29 13Q18 17 9 12Z',url('scarf'),ink,1.8)+
 path('M-30 4Q-9 11 13 0L13 9L-17 30L-28 15Z',url('scarf'),ink,2.1)+
 line('M-25 12L-17 23L6 9','#daebd5',2.1)+line('M-24 8Q-12 16 6 6','#547e81',1.45)+ellipse(13,7,4.3,4.6,url('scarf'),ink,1.6);
 s+=def('wolfRim',rim(wolfShape))+def('wolfEars',wolfEars)+def('wolfFace',wolfFace)+def('wolfBody',wolfBody)+def('wolfPlain',wolfBody+wolfEars+wolfFace);
 return s;
}
function meadowDefs(){
 let s=def('tuft',fill('M-15 2Q-16 -6 -22 -13Q-13 -11 -11 1ZM-6 2Q-10 -9 -8 -18Q-2 -11 -2 1ZM3 1Q4 -11 10 -17Q10 -7 7 2ZM13 2Q15 -7 23 -10Q18 -2 18 2Z','currentColor'))
 +def('sprig',fill('M-11 0Q-11 -8 -18 -12Q-9 -11 -6 0ZM-3 0Q-3 -10 3 -17Q2 -8 1 0ZM6 0Q7 -7 14 -10Q10 -3 10 0Z','currentColor'))
 +def('leaf',path('M0 0Q-5 -13 14 -19Q18 -4 0 0Z','currentColor','#59613a',1.45)+line('M0 0L9 -13','#626435',1.1))
 +def('clover',line('M2 3Q4 8 2 22','#637b38',2.4)+repeat(4,i=>group(`rotate(${i*90})`,path('M0 2Q-16 -3 -11 -10Q-8 -15 0 -11Q6 -16 10 -10Q16 -4 0 2Z','#7fac4a','#526e35',1.6)+line('M0 0L0 -7','#94bd62',1.5))))
 +def('blossom',repeat(5,i=>group(`rotate(${i*72})`,path('M-1.6 0Q-7 -6 -4.8 -10Q0 -15 4.8 -10Q7 -6 1.6 0Z','currentColor','#755333',1.05)))+circ(0,0,3.9,'#ffdb67','#966830',1.1)+circ(-1,-1,1.5,'#fff1ac'))
 +def('daisy',repeat(5,i=>group(`rotate(${i*72})`,ellipse(0,-6,4.2,6.5,'currentColor')))+circ(0,0,3.3,'#eeb950'))
 +def('stem',line('M0 24Q3 15 0 0','#5f7932',2)+fill('M0 24Q-14 17 -13 9Q-2 15 0 24M1 23Q14 17 15 7Q3 13 1 23','#6e9034')+use('blossom'))
 +def('bush',path('M-78 11Q-86 -3 -72 -10Q-72 -25 -57 -24Q-54 -45 -36 -36Q-25 -56 -10 -40Q7 -61 21 -41Q44 -50 46 -28Q63 -29 62 -15Q80 -10 75 3Q91 17 68 19L-62 19Q-87 18 -78 11Z',url('bushG'),'#4e6836',2.1)
 +fill('M-75 7Q-65 -3 -54 1Q-44 -14 -30 -7Q-17 -21 -2 -8Q10 -22 24 -11Q45 -20 51 -1Q64 -8 72 5L70 15L-71 16Z','#4c8045','opacity=".66"')
 +repeat(18,i=>ellipse(-68+(i*27%131),8-i*17%31,4.5,2.45,i%3?'#abbd58':'#426e3e',null,0,`opacity=".52" transform="rotate(${i%2?32:-35} ${-68+(i*27%131)} ${8-i*17%31})"`)));
 const treeCrown='M-135 41Q-166 34 -151 4Q-179 -27 -143 -47Q-148 -80 -117 -78Q-112 -111 -76 -100Q-59 -135 -25 -113Q-2 -147 28 -116Q60 -128 76 -101Q116 -106 119 -71Q154 -65 144 -34Q175 -15 153 18Q171 48 139 56Q142 91 108 89Q93 122 61 103Q39 131 12 105Q-14 119 -31 99Q-54 123 -80 104Q-120 119 -120 82Q-154 77 -135 41Z';
 let rnd=rng(840);
 s+=def('crown',path(treeCrown,url('canopy'),'#4e6538',3)+
 fill('M-146 4Q-120 22 -101 12Q-106 38 -78 31Q-68 61 -43 41Q-18 52 -10 32Q8 53 24 37Q46 49 56 30Q88 44 91 17Q110 31 127 9Q144 15 151 -4Q161 16 138 36Q133 64 115 63Q99 91 71 74Q54 100 36 83Q15 100 -3 80Q-36 103 -54 81Q-85 95 -98 68Q-131 67 -129 44Q-149 39 -146 4','#518545','opacity=".44"')+
 fill('M-120 -40Q-102 -84 -64 -71Q-23 -108 12 -75Q54 -94 78 -65Q114 -70 121 -25Q108 -5 96 -17Q83 11 58 -3Q44 13 20 4Q2 16 -14 6Q-41 28 -57 3Q-75 15 -91 -3Q-123 0 -120 -40','#b1c257','opacity=".28"')+
 repeat(94,i=>{
  let a=rnd()*6.28,b=Math.sqrt(rnd()),x=Math.round(134*b*Math.cos(a)),y=Math.round(94*b*Math.sin(a));
  return ellipse(x,y,3+rnd()*5,2+rnd()*2,['#d0d568','#457f46','#eff095','#5a8d46'][i%4],null,0,`opacity="${(.14+rnd()*.25).toFixed(2)}" transform="rotate(${i%2?-40:35} ${x} ${y})"`);
 })+[[67,-38,32],[-45,13,-102],[-43,12,38],[43,9,-15],[76,36,68],[-91,-43,74],[-34,-53,-30]].map(([x,y,a],i)=>use('leaf',x,y,.96,a,`color="${i%2?'#b4bf54':'#94a944'}"`)).join(''));
 s+=def('trunk',path('M-46 193Q-14 173 -23 102Q-23 75 -54 54L-74 37L-65 29L-27 55L-34 4L16 1L15 51Q39 44 59 9L71 16Q59 48 28 70Q12 83 21 139Q24 179 52 192L20 190L27 201L1 195L-18 203L-16 190Z',url('bark'),'#634329',3)+
 fill('M-32 60Q-11 68 -9 100L-10 157L-15 176L-3 160L-3 187L8 176L13 188L33 188Q9 166 12 116Q10 74 38 56L16 68L6 65L10 18H-16L-13 73Z','#c78e58','opacity=".62"')+
 line('M-12 80Q0 137 -12 171M4 98Q11 134 6 155M14 160Q20 180 28 185M-9 180Q0 171 -4 151M-43 49L-22 69M25 63L45 44M-18 154L-21 175L-28 185','#7f502f',2,'opacity=".7"')+
 line('M1 82L2 126M-1 142Q2 174 -5 185M16 102Q11 139 19 162','#d49d60',2,'opacity=".7"'));
 return s;
}

function critters(){
 const squirrel=path('M-6 20C-29 28 -11 -27 -41 -28C-66 -30 -73 7 -50 9Q-35 9 -39 -3Q-42 -11 -51 -5Q-44 -16 -36 -9Q-28 -3 -32 19Q-32 39 -3 44Z',url('squirrelG'),ink,2.4)+
 fill('M-17 29Q-32 30 -26 5C-21 -18 -49 -31 -59 -10Q-63 4 -51 7Q-39 7 -41 -2Q-44 -7 -50 -3C-31 -13 -32 6 -32 18Q-32 38 -9 41Z','#f7c27d')+
 path('M-10 -2Q-22 11 -20 33L11 36Q24 15 12 -4Z',url('squirrelG'),ink,2)+
 ellipse(5,21,11,16,'#ffe4b8')+
 path('M-14 -23Q-27 -46 -13 -38L-3 -30L15 -33Q23 -51 25 -37L24 -24Z',url('squirrelG'),ink,2)+
 path('M-19 -16Q-21 -32 -3 -34Q13 -40 25 -25Q39 -9 22 1Q5 13 -11 3Q-21 -3 -19 -16Z',url('squirrelG'),ink,2)+
 fill('M-14 -6C-13 -27 0 -25 6 -14Q17 -32 24 -21Q35 -7 21 0Q5 10 -8 1Z','#ffe2b5')+
 ellipse(0,-13,2.8,4,ink)+ellipse(19,-16,2.6,3.8,ink)+circ(-.6,-14,1,'#fffae8')+circ(18,-17,.85,'#fffae8')+
 path('M7 -9Q10 -12 14 -10L12 -6Z',ink,ink,1.4)+line('M6 -4Q12 1 16 -6M11 -7V-3',ink,1.45)+
 path('M-5 10Q0 16 9 15Q11 22 5 24Q-1 23 -9 18',url('squirrelG'),ink,1.7);
 const bird=line('M-6 11L-4 20L-8 21M2 12L4 20L0 22','#6f4a2c',2)+
 path('M11 3Q24 4 31 -8Q40 -13 35 -4L28 4Q39 6 29 9L12 11Z',url('birdG'),ink,1.7)+
 path('M-19 -9Q-16 -22 -2 -16Q4 -15 12 -3L22 6Q21 17 6 17Q-11 18 -17 6Q-19 1 -19 -9Z',url('birdG'),ink,1.8)+
 fill('M-17 -6Q-8 -8 -4 -1Q0 9 17 11C6 22 -20 14 -17 -6','#ffe0ac')+
 path('M-18 -9L-25 -6L-18 -4Z','#e7a143',ink,1.1)+circ(-11,-9,2.55,ink)+circ(-11.7,-9.7,.9,'#fffce5')+
 path('M1 -5Q7 -8 15 1L26 6L21 8L23 10Q5 11 1 1',url('birdG'),'#465963',1.5)+line('M8 0L16 4M7 3L13 6','#b4e0e5',1.5);
 return def('squirrelArt',squirrel)+def('bird',bird);
}
const doors={straw:[-18,34],wood:[-30,34],brick:[-27,34]};
function houseDefs(){
 const b='#623922',dark='#53331f',light='#ffdb93',roof='#a6472d';
 const wallLine=(d)=>line(d,'#9b592e',1.3);
 const shadow=ellipse(0,62,73,10,'#507934',null,0,'opacity=".43"')+use('sprig',-62,60,.83,-20,'color="#507639"')+use('sprig',62,60,.94,10,'color="#567b34"');
 const door=path('M-16 29V-9A16 16 0 0 1 16 -9V29Q0 33 -16 29Z','#ac6436',dark,2.1)+
 path('M-12 29V-8A12 12 0 0 1 12 -8V29Z',url('logs'),b,1.6)+
 wallLine('M-5 -18V26M4 -18V27')+line('M-10 -4V19M-3 -16V14','#f3bd76',1)+circ(7,6,3.1,'#eeac40',dark,1.7);
 const win=rect(-14,-15,28,30,3,'#e1a550',dark,2)+rect(-10,-11,20,22,1,'#634131',b,1.5)+line('M0 -11V11M-10 0H10','#edbb73',2.1)+line('M-15 15H15',b,3);
 const chimney=path('M-11 4V-17L-15 -18V-25L5 -28L16 -25V-19L12 -18V9L6 12Z','#b17d55',dark,2)+
 path('M-11 -17L6 -14V11L-11 6Z','#cc9d70',b,1.45)+path('M-15 -25L5 -28L16 -25L-1 -21Z','#eed3a1',dark,1.6)+
 line('M-8 -24L4 -25M-14 -18L5 -15L14 -19',b,1.7)+line('M-8 -14V4','#e8bb90',1.7);
 let straw=shadow+
 path('M-57 -9Q-60 34 -54 53Q-45 65 -3 66Q37 68 57 54Q61 29 58 -11Z',url('strawWall'),dark,2.3)+
 repeat(32,i=>{
  let x=-54+i*3.48,y=61-(x*x/300);
  return line(`M${x} ${y-2}q${i%3-1} ${-10-i%7} ${i%3-1} ${-18-i*17%25}`,i%3?'#ba8331':'#ffdf82',1.4,`opacity="${i%2?.7:.48}"`);
 })+fill('M-57 -4Q0 3 57 -5L57 12Q0 26 -57 10Z','#935128','opacity=".28"')+
 at(-18,34,door)+group('translate(31 32) skewY(-6) scale(.84)',win)+
 path('M-17 -51Q-45 -42 -73 -4L-68 -5L-71 2L-63 0L-60 5L-53 2L-55 8L-45 5L-42 9L-35 5L-33 11L-27 7L-23 12L-18 8L-13 12L-8 9L-2 15L3 9L8 13L12 8L19 11L22 7L27 10L31 6L37 10L40 5L48 8L48 3L56 6L58 2L67 3L65 -2L73 1Q56 -27 16 -51Z',url('strawRoof'),dark,2.25)+
 repeat(29,i=>{
  const x=(i-14)*4.5,y=8-Math.abs(x)*.15-i%4;
  return line(`M${x*.23} -48Q${x*.63} -29 ${x} ${y}`,i%3?'#b97d28':'#ffea98',i%2?1.15:1.6,'opacity=".82"');
 })+repeat(20,i=>{
  const x=(i-10)*6.15,y=9-Math.abs(x)*.15-i%5;
  return line(`M${x*.86} ${y-7-i%6}L${x} ${y}`,'#86501f',1.35);
 })+
 path('M-13 -50Q-15 -61 -22 -67L-17 -66L-18 -71L-12 -68L-12 -74L-6 -70L-4 -76L0 -73L5 -76L7 -72L13 -73L13 -68L19 -71L18 -65L23 -66Q16 -60 13 -50Z',url('strawRoof'),b,1.9)+
 wallLine('M-14 -65L-8 -54M-7 -68L-4 -55M2 -69L1 -55M10 -66L6 -55M15 -63L10 -55')+
 path('M-14 -55Q0 -51 14 -55L15 -48Q0 -43 -15 -48Z','#99512d',dark,1.9)+line('M-12 -51Q0 -48 12 -51','#cf8052',1.4);
 let wood=shadow+path('M-65 -8L-31 -48L62 -7V47L7 67L-65 53Z','#9c582e',dark,2.1);
 for(let i=0;i<6;i++){
  const y=-10+i*12;
  wood+=path(`M-65 ${y}l71 9v11l-71 -10q-6 -5 0 -10Z`,url('logs'),b,1.6)+
  path(`M6 ${y+9}L63 ${y-9}v11L6 ${y+20}Z`,'#ab6031',dark,1.6)+
  line(`M10 ${y+12}L60 ${y-4}M-61 ${y+3}L2 ${y+12}`,'#e4a05b',1.65);
  for(const [x,dy] of [[-64,6],[6,15],[63,-3]]){
   wood+=ellipse(x,y+dy,5.5,6.1,'#e9ac65',dark,1.85)+ellipse(x,y+dy,2.8,3.6,'none','#af703a',1.05);
  }
 }
 wood+=path('M-64 -11L-32 -54L6 -2Z',url('logs'),b,1.6)+wallLine('M-53 -22L-4 -16M-46 -32L-17 -28')+
 circ(-32,-21,10,'#f3b86c',b,2)+circ(-32,-21,6.7,'#623b24',dark,1.55)+
 group('translate(-30 34) skewY(7)',rect(-17,-25,34,51,1,'#a95e2a',dark,2.3)+rect(-13,-22,26,49,1,url('plank'),b,1.7)+wallLine('M-6 -21V25M4 -21V25')+line('M-16 -25H18',light,1.8)+circ(8,4,2.8,'#e6b24f',dark,1.5))+
 group('translate(37 26) skewY(-17) scale(1.03 .95)',win)+
 path('M-75 -10L-34 -63L29 -70L73 -21L73 -14L9 8L-32 -44L-71 -4Z','#9c4b28',dark,2.5)+
 path('M-34 -63L28 -71L73 -21L10 0Z',url('plank'),dark,2.1)+
 repeat(6,i=>{let x=-29+i*10.4,y=-63-i*1.25;return line(`M${x} ${y}l43 ${60-i*2.27}`,'#994b23',1.65)+line(`M${x+2} ${y}l43 ${59-i*2.27}`,'#ffc77d',1.5)})+
 path('M-78 -11L-35 -63Q-33 -66 -30 -63L14 -1L8 5L-32 -51L-72 -6Z','#ee9850',dark,2.1)+
 line('M-73 -12L-34 -60L9 -1','#ffd088',2.1)+at(29,-55,chimney,.85);
 let brick=shadow+path('M-65 -13L-29 -56L63 -17L61 49L10 66L-65 55Z',url('clay'),dark,2.25)+
 path('M8 -3L63 -19L61 50L8 66Z','#b96a4d',b,2)+
 repeat(7,i=>repeat(4,j=>{
  let x=-62+j*17+(i%2)*6,y=-8+i*8.8+(x+62)*.138;
  if((i*5+j)%3===0)return '';
  return fill(`M${x} ${y}l13 1.9v5.6l-13 -1.9Z`,i%2===0?'#ba5b42':'#dd7e55','opacity=".8"');
 }))+
 repeat(7,i=>repeat(3,j=>{
  let x=11+j*16+i%2*5,y=3+i*8.3-(x-11)*.3;
  return fill(`M${x} ${y}l12 -3.8v5.6l-12 3.8Z`,(i+j)%3?'#a9533e':'#d58463','opacity=".8"');
 }))+
 group('translate(36 28) skewY(-15)',win)+
 group('translate(-27 34) skewY(7)',line('M-20 25V-6A20 20 0 0 1 20 -6V25',dark,9)+line('M-20 25V-6A20 20 0 0 1 20 -6V25','#f7c28d',6.7,'stroke-dasharray="5.6 3.6"')+door)+
 path('M-39 -9V-19A10 10 0 0 1 -19 -19V-6Z','#f4bd89',dark,1.9)+path('M-35 -12V-19A6 6 0 0 1 -23 -19V-10Z','#623f2d',dark,1)+line('M-29 -23V-10M-39 -8L-19 -5',b,1.7)+
 path('M-76 -13L-32 -63L28 -69L75 -17L74 -10L10 8L-31 -50L-71 -6Z','#a14234',dark,2.3)+
 path('M-32 -63L29 -70L74 -17L11 1Z',url('tileRoof'),dark,2.4)+
 repeat(4,i=>repeat(4,j=>{
  const x=-31+i*10.45+j*15.45,y=-62+i*15-j*(1.83+i*.61);
  return path(`M${x} ${y}l15.4 ${-1.9-i*.59}l10.6 ${13.3-j*.6}q-4 6 -15.4 ${2+i*.57}Z`,['#cb5a42','#d76b4b','#c45643','#eb7c58'][(i+j*3)%4],'#823c2c',1.45)+line(`M${x+4} ${y+1}l7 ${10-j*.5}`,'#f99568',1.5);
 }))+
 path('M-76 -14L-34 -63Q-31 -66 -29 -63L15 0L9 6L-32 -52L-71 -8Z','#d5614c',dark,2.1)+line('M-73 -14L-32 -60L11 0','#f49367',1.8)+
 at(30,-55,chimney+path('M-10 -15L6 -12V11L-10 5Z','#ba6144',b,1.45)+line('M-9 -7L5 -4M-9 0L4 3M-2 -5V0','#e59066',1.5),.86);
 const fence=rect(-67,1,119,9,1,'#b8793d',b,1.6)+repeat(6,i=>at(i*21-61,0,path('M0 21V-9L5 -16L11 -9V21Z',url('logs'),b,1.6)+line('M2 18V-7','#f0bf72',1.55)+circ(5.5,6,1.4,b)));
 return def('strawHouse',straw)+def('woodHouse',wood)+def('brickHouse',brick)+def('fence',fence);
}

function meadow(x,y,s,icon,color,angle=0){return use(icon,x,y,s,angle,`color="${color}"`)}
const petals=['#f49189','#ffcd62','#fff0cb','#b79ad0','#fcab74'];
const flower=(x,y,i=0,s=1,stem=false)=>meadow(x,y,s,stem?'stem':'blossom',petals[i%5],i*23%28-12);
function blades(w,h,seed,n){
 const rnd=rng(seed);
 return repeat(n,i=>{
  const x=14+rnd()*(w-28),y=20+rnd()*(h-32);
  return meadow(x,y,.43+.41*rnd(),i%3?'sprig':'tuft',['#729d49','#d4dd82','#86ae53','#c8d579'][i%4],rnd()*42-21);
 });
}
function setupDefs(){
 $('defs').innerHTML=paperDefs()+icons()+meadowDefs()+animalDefs()+critters()+houseDefs();
}
function makeLayout(){
 const aspect=innerWidth/innerHeight,portrait=aspect<1.03;
 const W=portrait?800:1600,H=portrait?Math.max(1316,Math.min(1510,Math.round(W/aspect))):900;
 const s=portrait?1+(H-1316)*.00074:1.036;
 const B=portrait?{x:400-270*s,y:309,s}:{x:181,y:251,s};
 const ty=B.y+540*s+54+(H-1316)*.09;
 const T=portrait?{x:22,y:ty,w:756,h:H-ty-110}:{x:894,y:185,w:586,h:580};
 return {W,H,portrait,B,T};
}
let layout=makeLayout();
const state={diff:'easy',mode:'day',level:FALLBACK.day,index:0,unique:false,placed:{},turns:{straw:0,wood:0,brick:0},modal:'',won:false,misses:0,random:false};
const banks={easy:[],normal:[],hard:[]};
function puzzleAt(diff,index){
 const bank=banks[diff], spec=DIFFS[diff];
 while(bank.length<=index) bank.push(generateRandomLevel(spec.night,spec.unique,bank[bank.length-1]||null));
 return bank[index];
}
function syncDiffs(){
 const bar=document.getElementById('diffs');
 if(bar) bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===state.diff)));
}
function scene(){
 const {W,H,portrait:p,B}=layout;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const night=state.level.night;
 $('table').innerHTML=rect(-10000,-10000,20000,20000,0,PALETTE.paper)+
 ellipse(W/2,H/2,Math.max(W,1200),H*1.16,url('sky'))+
 rect(-10000,-10000,20000,20000,0,'#ffedbf',null,0,`id="tint" opacity="${night?0:.18}"`)+
 ellipse(152,85,490,385,url('moonGlow'),null,0,`id="glow" opacity="${night?.86:0}"`)+
 ellipse(97,68,425,365,url('sunGlow'),null,0,`id="dayGlow" style="transition:opacity .75s" opacity="${night?0:.38}"`)+
 rect(-10000,-10000,20000,20000,0,url('paper'));
 const bushes=p?[[52,594,.9],[744,489,1],[741,746,.86],[50,307,.69],[71,H-35,.8],[756,H-35,.9]]:
 [[72,510,.78],[129,848,.84],[304,203,.83],[808,490,.78],[811,561,.59],[1117,845,.9],[1530,645,.71],[1540,233,.6],[99,220,.61],[1621,492,.79],[-88,586,.9]];
 let decor=bushes.map(([x,y,s],i)=>meadow(x,y,s,'tuft',i%3?'#c9d09d':'#d1d6a7',i%2?6:-7)).join('');
 decor+=meadow(53,p?551:365,1.04,'stem','#b795c6')+meadow(90,p?830:822,1,'daisy','#e7b9cb')+meadow(p?740:817,p?704:522,1,'daisy','#dcb8c2')+meadow(p?759:837,p?726:543,.76,'daisy','#efc2ad');
 const left=p?[42,331,.84]:[103,210,1],right=p?[771,312,.81]:[774,183,1];
 const tree=(x,y,s,isLeft)=>{
  const rightBranch=path('M-8 59C-53 20 -117 28 -182 12Q-128 35 -95 34L-29 69Z',url('bark'),'#61452d',2)+
  line('M-145 22L-172 3M-154 19L-181 25','#71522b',2)+meadow(-165,10,.92,'leaf','#88aa45',-75)+meadow(-177,17,.97,'leaf','#a2b954',-104)+meadow(-151,19,.9,'leaf','#7f9d46',-53)+meadow(-143,23,.88,'leaf','#acc460',178);
  return at(x,y,
  ellipse(0,191,98,18,'#b1bf69',null,0,'opacity=".29"')+meadow(-54,196,1,'tuft','#759d49')+meadow(42,191,.79,'sprig','#668944')+
  use('bush',44,179,.69)+use('crown',0,-12,1)+use('trunk')+
  group('translate(-5 -33) scale(.98 .86)',isLeft?'<g id="foliage" class="pivot">'+use('crown')+'</g>':use('crown'))+
  meadow(-40,-15,1,'leaf','#dea34e',-44)+meadow(49,2,1,'leaf','#9fb444',-89)+meadow(69,20,.83,'leaf','#b1c259',-66)+
  (isLeft?'':rightBranch+(p?path('M-7 97L-46 87Q-31 95 -12 103L7 121Z',url('bark'),ink,1.8)+meadow(-27,91,.89,'leaf','#b8c858',-67):'')+at(p?-14:-118,p?72:7,`<g id="birdHop" class="feet">${use('bird',0,-2,.87)}</g>`+circ(0,-4,32,'transparent'),1,'role="button" tabindex="0" data-act="bird" aria-label="藍色小鳥"')),
  s,isLeft?'data-act="tree" role="button" tabindex="0" aria-label="大樹"':'');
 };
 decor+=tree(...left,true)+tree(...right,false);
 const sx=p?Math.max(33,B.x-64):B.x-65,sy=B.y+455*B.s;
 decor+=at(sx,sy,ellipse(5,61,99,16,'#c4c67d',null,0,'opacity=".36"')+
 `<g id="squirrel"><g transform="translate(-8 -36)"><use href="#squirrelArt"/><g id="paw" class="feet">${path('M9 15Q19 10 20 3Q26 -3 28 6Q30 15 16 20Z',url('squirrelG'),ink,1.8)}</g></g></g>`+
 at(-1,32,'<g id="shrub" class="feet">'+use('bush',1,0,1.31,-4)+use('bush',52,-30,1.1)+meadow(-53,27,.84,'tuft','#537432')+
 flower(-42,-8,4,.79)+flower(-4,-23,2,.75)+flower(43,-36,1,.82)+flower(16,3,3,.57)+'</g>')+
 rect(-93,-60,183,123,18,'transparent'),.96,'role="button" tabindex="0" data-act="bush" aria-label="小松鼠的樹叢"');
 decor+=meadow(B.x+539*B.s,B.y+546*B.s,1.74,'tuft','#86a447',-12);
 $('grove').innerHTML=decor;
 $('field').setAttribute('transform',tr(B.x,B.y,B.s));
 lawn();tray();
}
function lawn(){
 let s=plaque(-24,-23,588,587,36,null,0,7);
 const turf='M27 1Q60 3 85 0Q125 -3 180 3Q210 -1 238 1Q302 4 360 1Q394 -2 420 0Q468 4 501 0Q542 -3 540 32L539 88Q543 147 538 180Q542 256 539 302Q537 341 540 360Q543 425 539 477L540 509Q542 542 509 539Q476 537 433 540Q389 542 360 539Q295 542 246 540Q200 537 180 540Q117 538 95 540L28 540Q-1 542 0 506Q3 445 0 390L1 360Q-1 323 1 292Q4 237 0 180Q-2 122 1 99L0 29Q0 1 27 1Z';
 s+=path(turf,url('lawnG'),'#6b833f',3)+path(turf,url('fibres'),null,0,'opacity=".42"')+
 fill('M1 79Q123 8 253 47T539 134V286Q439 229 302 309Q175 406 1 350Z','#eddf74','opacity=".1"')+
 fill('M1 451Q126 500 291 435T539 419L539 496Q416 468 269 511Q170 539 9 527Q0 518 1 451','#eeec9c','opacity=".11"')+
 ellipse(270,253,235,228,url('shine'))+
 blades(540,540,71,35)+
 [[-1,87,-74],[130,4,3],[331,3,8],[452,1,6],[535,94,73],[537,275,67],[538,460,76],[469,537,167],[2,459,-72],[1,241,-75]].map(([x,y,a])=>meadow(x,y,.82,'tuft','#709242',a)).join('')+
 line('M180 3V537M360 3V537M3 180H537M3 360H537',PALETTE.grid,3,'stroke-dasharray="8 9" opacity=".72"')+
 [[217,37,.79],[38,316,1],[67,329,.65],[476,511,.75],[503,503,.91],[246,413,.5]].map(([x,y,s])=>use('clover',x,y,s,-13)).join('')+
 flower(244,49,0,.69)+flower(318,133,1,.92,true)+flower(125,247,1,.82)+flower(496,220,3,1.05)+flower(470,240,2,.74)+flower(222,400,0,1.02,true)+flower(464,391,3,.8)+flower(498,399,3,1)+flower(321,489,1,1,true)+
 [[43,228],[142,211],[310,52],[210,147],[398,210],[480,327],[144,327],[219,510],[414,454],[320,398],[289,145]].map(([x,y],i)=>meadow(x,y,.76,'sprig',i%3?'#799e47':'#659144',i*8%30-12)).join('');
 $('lawn').innerHTML=s;
}
function tray(){
 const {x,y,w,h}=layout.T,p=layout.portrait;
 const footer=p?58:62,innerH=h-footer-25;
 const rnd=rng(500);
 const wood=repeat(54,i=>{
  const yp=38+rnd()*(innerH-38),x1=31+rnd()*(w*.47),len=48+rnd()*(w-x1-79),dy=rnd()*14-7;
  return line(`M${x1} ${yp}q${len*.24} ${dy} ${len*.51} ${dy*.66}t${len*.48} ${dy*-.42}`,i%4===0?'#ffdaa1':'#935831',.75+rnd()*2,`opacity="${.072+rnd()*.08}"`);
 })+repeat(p?2:4,i=>{
  const xx=(i%2?w*.74:w*.2),yy=(i+1)*innerH/(p?3:5);
  return at(xx,yy,line('M-73 -4Q-40 -3 -22 -8Q-4 -16 23 -8T86 -2M-66 5Q-40 3 -21 7Q-6 14 17 8Q31 2 64 4M-50 0Q-25 0 -13 -4T12 -2Q28 1 42 0','#9e6439',1.65,'opacity=".13"')+ellipse(-1,1,14,3,'none','#975f34',1.6,'opacity=".15"'));
 });
 let s=plaque(0,0,w,h,40,null,0,8)+rect(4,4,w-8,h-8,37,url('bevel'))+rect(4,4,w-8,h-8,37,url('fibres'))+
 rect(14,15,w-28,h-footer+1,30,'#f1d497','#f4cf94',4)+rect(16,16,w-32,h-footer-2,28,url('inset'),'#8c5b34',2.4)+
 rect(26,31,w-52,innerH-4,23,url('trayG'),'#8b5b32',2.15)+wood+
 rect(30,35,w-60,innerH-12,21,'none','#895127',8,'opacity=".12"')+
 line(`M25 37L34 46M${w-24} 37L${w-32} 46M25 ${h-footer+6}l9 -12M${w-24} ${h-footer+6}l-9 -12`,'#8f5f3c',2,'opacity=".59"')+
 line(`M31 ${h-10}H${w-31}M53 9H${w-61}`,'#ffdc9e',1.6,'opacity=".64"');
 const off=w/2;
 s+=at(off,h-22,use('pointer',-202,-2,.85)+txt(-181,7,'拖曳拼圖到草地上',20,ink,'start')+use('spin',19,-1,.69)+txt(40,7,'點擊拼圖可旋轉 90°',20,ink,'start'),p?1.09:1);
 $('dock').innerHTML=at(x,y,s);
}
function drawAnimals(){
 const {level:l,placed}=state;
 const covered=Object.values(placed).reduce((n,o)=>n|o.house,0);
 let s='';
 for(const [r,c] of l.pigs){
  if(covered&bit(r,c))continue;
  const i=r*3+c;
  const ring=l.night?`<g class="pivot target pass">${circ(0,0,88,url('halo'))}${circ(0,0,74,'none','#ffe06a',12,'opacity=".21"')}${circ(0,0,74,'none','#fff292',5,'stroke-dasharray="12 14"')}</g>`:'';
  s+=at(c*180+90,r*180+90,ring+ellipse(0,53,42,10,'#726736',null,0,'opacity=".22"')+
   `<g id="pig${i}" class="feet">${use('pigRim')}${use('pigBody')}${at(0,-16,$('pigFace').innerHTML,1,`id="face${i}" class="pivot"`)}</g>`+circ(0,0,67,'transparent'),1,`data-act="pig" data-cell="${i}" role="button" tabindex="0" aria-label="草地上的小豬"`);
 }
 if(l.night){
  const [r,c]=l.wolf,i=r*3+c;
  s+=at(c*180+90,r*180+87,ellipse(1,66,47,9,'#6f5c2a',null,0,'opacity=".22"')+
  `<g id="wolfBodyLive" class="feet">${use('wolfRim')}${use('wolfBody')}<g id="wolfEarLive" class="pivot">${use('wolfEars')}</g>${use('wolfFace')}</g>`+circ(0,0,72,'transparent'),1,`data-act="wolf" data-cell="${i}" role="button" tabindex="0" aria-label="大野狼"`);
 }
 $('animals').innerHTML=s;
}

function counts(l){
 return l.night?countSolutions(l.pigsMask,l.wolfMask,true,orients,0,0,Infinity):countShapeSolutions(l.pigsMask,orients);
}
function banner(){
 const night=state.level.night;
 const mini=ellipse(0,26,44,9,'#acc665')+rect(-29,-10,53,34,1,'#ffe198',ink,1.6)+rect(10,-33,9,16,1,'#aa6a44',ink,1.4)+
 path('M-29 -10L-2 -34L24 -10Z','#f4d791',ink,1.5)+path('M-36 -10L-3 -39L32 -10L28 -6L-3 -31L-32 -5Z','#d87044',ink,1.7)+
 rect(-24,-1,11,12,0,'#afdae0',ink,1.4)+line('M-18.5 -1V11M-24 5H-13',ink,1)+path('M-7 24V7A7 7 0 0 1 7 7V24Z','#ad7442',ink,1.55)+circ(4,14,1.1,ink);
 const art=night?at(66,64,mini+use('pigPlain',17,12,.344))+use('arrow',126,58,.88)+ellipse(182,90,38,7,'#aec669')+use('wolfPlain',181,57,.535):
 at(67,63,mini)+line('M122 49V70M112 59H132','#85552c',4.4)+ellipse(178,88,37,9,'#acc665')+use('pigPlain',178,56,.62);
 return plaque(0,0,701,119,24,'ivory',7,5)+art+
 txt(236,55,night?'夜晚模式':'白天模式',25,night?'#293f69':'#9d5628','start')+
 txt(337,55,night?'：把 3 間房屋蓋在小豬身上，':'：讓小豬在戶外草地玩耍，',25,ink,'start')+
 txt(236,88,night?'保護小豬躲大野狼！':'房屋不能蓋住小豬！',25,ink,'start');
}
function topControls(){
 const night=state.level.night,l=state.level,n=counts(l);
 const uniqueText=night?(n===1?'唯一解':n+' 解'):(n===1?'形狀唯一':n+' 種排法');
 let s=plaque(0,0,260,119,23,null,0,5);
 for(let i=0;i<2;i++){
  const active=i===Number(night),label=i?'夜晚模式':'白天模式';
  s+=button(i?'night':'day',label,11+122*i,10,
   rect(0,0,115,100,15,url(active?(i?'blue':'butter'):'cream'),active?(i?'#2b3855':'#c0873a'):'#e1c599',1.55,'filter="url(#cut)"')+
   (i?(!active?circ(57.5,34,30,url('blue')):'')+use('moon',57.5,34,active?1:.81):use('sun',57.5,34,.88))+
   txt(57.5,89,label,21.5,i&&active?'#fff4da':'#795031'),`aria-pressed="${active}"`);
 }
 const title=String(state.index+1).padStart(2,'0');
 s+=button('level','關卡 '+title+'，'+uniqueText+'，點擊換下一關',279,0,
  plaque(0,0,101,119,21,'ivory',6,5)+txt(50.5,28,'關卡',19,'#805338')+
  txt(50.5,65,title,state.random?29:39,'#825536')+
  repeat(l.stars,i=>use('star',50.5+(i-(l.stars-1)*.5)*23,80,.722))+
  rect(10,93,81,21,9,'#efdbb7')+txt(50.5,109,uniqueText,14.5,'#76502e'));
 s+=button('shuffle','隨機產生有解的關卡',444,34,buttonBase(33)+use('die',0,0,.97));
 const locked=state.unique&&night;
 s+=button('unique',night?'隨機關卡僅唯一解':'白天模式的唯一排法',390,81,
 plaque(0,0,110,37,16,locked?'green':'ivory',3,3)+use(night?(locked?'lock':'unlocked'):'star',17,17,.69)+txt(65,24,night?'僅唯一解':'排法說明',16.5,locked?'#3f5028':'#795032'),`aria-pressed="${locked}"`);
 return s;
}
function bottomControls(){
 const p=layout.portrait;
 let left=button('hint','提示',0,0,`<g class="pivot" id="hintPulse">${plaque(0,0,153,62,31,'ivory',6,5)}${use('bulb',42,32,.94)}${txt(98,42,'提示',29,ink)}</g>`);
 let right=plaque(0,0,385,62,31,'ivory',6,5)+`<g id="progress"></g>`;
 return p?at(52,layout.H-87,left,1.08)+at(334,layout.H-87,right,1.08):at(894,802,left)+at(1184,802,right);
}
function drawHUD(){
 const p=layout.portrait;
 const tools=button('sound','切換音效',0,0,use('roundButton')+`<g id="volume"></g>`)+
  button('help','遊戲規則',92,0,use('roundButton')+use('helpMark'))+
  button('reset','長按 0.8 秒重新開始',184,0,use('roundButton')+use('spin',0,0,1.12)+
  circ(0,0,34,'none','#74a646',5.5,'id="resetRing" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)"'));
 $('hud').innerHTML=at(p?18:31,p?19:28,topControls(),p?.942:1)+
 at(p?31:548,p?141:28,banner(),p?1.052:1)+at(p?555:1347,p?65:65,tools,p?1.005:1)+bottomControls();
 updateSound();progress();
}
function updateSound(){
 $('volume').innerHTML=use('speaker',0,0,.94)+use(SoundEngine.muted?'silent':'waves',0,0,.94);
 $('sound').setAttribute('aria-label',SoundEngine.muted?'開啟音效':'關閉音效');
 $('sound').setAttribute('aria-pressed',String(!SoundEngine.muted));
}
function progress(){
 const n=Object.keys(state.placed).length;
 $('progress').innerHTML=txt(28,42,`${n} / 3 房屋已建造`,27.8,ink,'start')+
 repeat(3,i=>rect(256+i*37,19,26,26,4,i<n?'#7eaa4e':'#ecdcbf',i<n?'#638139':'#b39a7e',2.3)+(i<n?use('tick',269+i*37,32):line(`M${260+i*37} 22h17`,'#e2c59f',2)));
}
// Boundary of a connected polyomino. Eliminate shared edges, inset the contour,
// then trim convex and concave corners before joining them with quadratic curves.
function outline(cells,inset=4,radius=20){
 const edges=new Map(),key=(a,b)=>a.join(',')+'|'+b.join(',');
 for(const [r,c] of cells){
  const v=[[c,r],[c+1,r],[c+1,r+1],[c,r+1]];
  v.forEach((a,i)=>{const b=v[(i+1)%4];if(!edges.delete(key(b,a)))edges.set(key(a,b),[a,b])});
 }
 const next=new Map([...edges.values()].map(([a,b])=>[a.join(','),b]));
 let a=edges.values().next().value[0],v=[];
 for(let i=0;i<edges.size;i++){v.push(a);a=next.get(a.join(','))}
 const sign=(p,q)=>[Math.sign(q[0]-p[0]),Math.sign(q[1]-p[1])];
 const k=v.length;
 v=v.filter((a,i)=>{const b=v[(i+k-1)%k],c=v[(i+1)%k];return b[0]!==c[0]&&b[1]!==c[1]});
 return v.map(([x,y],i)=>{
  const [inX,inY]=sign(v[(i+v.length-1)%v.length],[x,y]),[outX,outY]=sign([x,y],v[(i+1)%v.length]);
  const cx=x*180-(inY+outY)*inset,cy=y*180+(inX+outX)*inset;
  const r=inX*outY-inY*outX>0?radius:Math.min(radius,10+inset*.65);
  return `${i?'L':'M'}${cx-r*inX} ${cy-r*inY}Q${cx} ${cy} ${cx+r*outX} ${cy+r*outY}`;
 }).join('')+'Z';
}
function tileSkin(id,rot){
 const {cells,w,h}=rotations[id][rot];
 const outer=outline(cells,4,23),base=outline(cells,6.3,21),inner=outline(cells,15,15);
 let s=group('translate(0 5)',path(outer,url('edge'),'#825531',2.4))+
 path(outer,url('kraft'),'#926641',2.25)+line(base,'#fae2bd',2.3)+fill(outer,url('fibres'))+
 path(inner,url('turf'),'#a3ae57',1.4)+fill(inner,url('fibres'),'opacity=".47"');
 for(const [r,c,type] of cells){
  let d=blades(132,128,300+r*115+c*33+ids.indexOf(id),11);
  if(type==='G'){
   if(id==='wood'){
    d+=use('fence',55,14,.96)+use('bush',92,31,.55)+flower(69,25,1,.36)+flower(95,15,1,.39)+flower(117,25,1,.4)+
     flower(90,72,1,.72)+flower(4,108,3,.73)+meadow(49,119,.8,'sprig','#588139');
   }else if(r===cells[1][0]&&c===cells[1][1]){
    d+=meadow(24,28,.94,'tuft','#60873b',-10)+flower(108,18,1,.78)+use('bush',52,110,.77,14)+use('bush',92,125,.5)+
    flower(17,82,1,.41)+flower(32,101,4,.93)+flower(80,116,4,.74)+flower(110,125,3,.61)+flower(22,125,3,.62)+flower(52,121,1,.4);
   }else d+=flower(100,31,0,.84,true)+flower(73,81,1,.72)+meadow(9,105,.9,'tuft','#679345');
  }
  s+=at(c*180+23,r*180+23,d);
 }
 return s;
}
function houseArt(id,occupied){
 const [x,y]=doors[id];
 const pig=at(x,y,`<g class="peek feet"><g class="guest feet">`+
  path('M-16 11V-6Q-16 -22 0 -22Q16 -22 16 -6V11Z','#704128','#64381e',1.15)+use('pigFace',0,-4,.421)+
  ellipse(-11,7,4.7,3.8,'#f5aa9d',ink,1.05)+ellipse(11,7,4.7,3.8,'#f5aa9d',ink,1.05,'class="wave pivot"')+line('M-17 12H17','#ffe0a0',3.5)+'</g></g>');
 return `<g class="cottage feet">${use(id+'House')}${occupied?pig+rect(x-22,y-27,44,56,9,'transparent',null,0,`data-door="${id}"`):''}</g>`;
}
function dockPos(id){
 const {T,portrait:p}=layout;
 if(p){
  const s=Math.min(.715,(T.h-101)/360),v=state.turns.wood%2===1;
  const x=v?{straw:191,wood:457,brick:625}:{straw:174,wood:450,brick:646};
  return {x:x[id]+T.x,y:T.y+(T.h-31)*.5,s};
 }
 const vertical=state.turns.wood%2===1;
 return (vertical?{straw:{x:1256,y:376,s:.8},wood:{x:1034,y:542,s:.82},brick:{x:1351,y:616,s:.81}}:
 {straw:{x:1187,y:376,s:.8},wood:{x:1094,y:616,s:.82},brick:{x:1349,y:616,s:.82}})[id];
}
function gridPos(p){
 const {x,y,s}=layout.B,{w,h}=rotations[p.id][p.rot];
 return {x:x+s*(p.dc*180+w/2),y:y+s*(p.dr*180+h/2),s};
}
const getPos=id=>state.placed[id]?gridPos(state.placed[id]):dockPos(id);
function drawPiece(id,pos=getPos(id),dragging=false){
 const rot=state.turns[id],g=rotations[id][rot],{cells,w,h}=g;
 const [r,c]=cells[0],placed=state.placed[id];
 const far=Math.max(...cells.filter(a=>a[0]===g.rows-1).map(a=>a[1]));
 const rx=far*180+143,ry=h-37;
 const size=(layout.portrait&&!placed?1.24:1);
 const badge=dragging?'':at(rx,ry,use('rotateChip')+circ(0,0,30,'transparent'),size,`data-rotate="${id}" aria-label="旋轉${names[id]}"`);
 const label=names[id]+(placed?'，已放上草地':'，在托盤中')+'，點擊旋轉或拖曳放置';
 const body=tileSkin(id,rot)+at(c*180+90,r*180+89,houseArt(id,placed&&state.level.night&&!dragging),.948)+badge;
 return at(pos.x,pos.y,`<g class="tileMotion"><g class="tileTurn">`+
  at(-w/2,-h/2,body,1,`filter="url(#${dragging?'high':'soft'})"`)+'</g></g>',pos.s,dragging?'id="floating"':`id="tile-${id}" data-id="${id}" class="tile" role="button" tabindex="0" aria-label="${label}"`);
}
function drawPieces(peekId){
 $('pieces').innerHTML=ids.map(id=>{
  const art=drawPiece(id);return id===peekId?art:art.replace('peek feet','feet');
 }).join('');
 progress();
}
function paint(peekId){drawAnimals();drawPieces(peekId)}

// 5. DragController
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function animate(node,frames,ms,options={}){
 if(!node||!node.animate)return;
 return node.animate(frames,{duration:reduced.matches?1:ms,easing:'ease-in-out',...options});
}
function motion(node,list,time,options){return animate(node,list.map(transform=>({transform})),time,options)}
function spring(node){motion(node,['scale(1)','scale(1.07,.94)','scale(.96,1.055)','scale(1.018,.99)','scale(1)'],340)}
function hop(node,h=15){
 motion(node,['translateY(0) scale(1)','scale(1.1,.9)',`translateY(-${h}px) scale(.94,1.08) rotate(-5deg)`,'scale(1.08,.91) rotate(3deg)','scale(1)'],490);
}
function wobble(node,a=6,time=335){
 motion(node,['rotate(0)',`rotate(${-a}deg)`,`rotate(${a}deg)`,`rotate(${-a*.54}deg)`,`rotate(${a*.33}deg)`,'rotate(0)'],time);
}
function animateFrom(id,start,ms=270,elastic=false){
 const end=getPos(id),node=$('tile-'+id)?.querySelector('.tileMotion');
 const dx=(start.x-end.x)/end.s,dy=(start.y-end.y)/end.s,k=start.s/end.s;
 if(Math.abs(dx)+Math.abs(dy)+Math.abs(k-1)<.1){if(elastic)spring(node);return}
 const frames=[`translate(${dx}px,${dy}px) scale(${k})`,'translate(0,0) scale(1)'];
 if(elastic)frames.push('translate(0,-5px) scale(1.04,.96)','translate(0,0) scale(1)');
 motion(node,frames,ms,{easing:'cubic-bezier(.2,.74,.23,1.035)'});
}
function occupied(except){
 return ids.reduce((m,id)=>id===except?m:m|(state.placed[id]?.occ||0),0);
}
function placementAt(id,rot,dr,dc){
 return orients[ids.indexOf(id)].find(p=>p.rot===rot&&p.dr===dr&&p.dc===dc);
}
function snapAt(id,x,y){
 const {B}=layout,rot=state.turns[id],{w,h}=rotations[id][rot];
 const dc=Math.round(((x-B.x)/B.s-w/2)/180);
 const dr=Math.round(((y-B.y)/B.s-h/2)/180);
 return candidate(id,rot,dr,dc);
}
function candidate(id,rot,dr,dc){
 const {rows,cols}=rotations[id][rot],p=placementAt(id,rot,dr,dc);
 return {id,rot,dr,dc,p,valid:legal(state.level,p,occupied(id)),near:dr<3&&dc<3&&dr+rows>0&&dc+cols>0};
}
let gesture=null,ghostKey='',keyboard=null;
function ghost(a){
 const key=a&&a.near?[a.id,a.rot,a.dr,a.dc,a.valid].join(':'):'';
 if(key===ghostKey)return;
 ghostKey=key;
 if(!key){$('ghost').innerHTML='';return}
 const {id,rot,dr,dc,valid}=a,{B}=layout;
 const d=outline(rotations[id][rot].cells,6,21);
 const s=path(d,valid?'#cded5c':'#fa7962',valid?'#688429':'#b74733',11,'fill-opacity=".22"')+
 line(d,valid?'#f8fc82':'#ffb29e',6.5,'stroke-dasharray="17 10"');
 $('ghost').innerHTML=at(B.x+dc*180*B.s,B.y+dr*180*B.s,`<g class="ghost">${s}</g>`,B.s);
}
function clearKeyboard(){keyboard=null;ghost(null)}
function toLocal(e){
 const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(svg.getScreenCTM().inverse());
}
function rotatePiece(id){
 const old=Object.fromEntries(ids.map(k=>[k,getPos(k)])),fixed=state.placed[id];
 const rot=state.turns[id]=id==='brick'?0:(state.turns[id]+1)%4;
 if(fixed){
  const [r0,c0]=fixed.cells[0],[r1,c1]=rotations[id][rot].cells[0];
  const a=candidate(id,rot,fixed.dr+r0-r1,fixed.dc+c0-c1);
  if(a.valid)state.placed[id]=a.p;else delete state.placed[id];
 }
 sound('turn');paint();if(guideItem)guideText(guideItem);
 for(const k of ids)animateFrom(k,old[k],300);
 const el=$('tile-'+id).querySelector('.tileTurn');
 motion(el,['rotate(-90deg) scale(.93)','rotate(4deg) scale(1.025)','rotate(-1.5deg) scale(.99)','rotate(0deg) scale(1)'],335,{easing:'cubic-bezier(.16,.8,.32,1)'});
}
function accept(id,a,start){
 state.placed[id]=a.p;state.misses=0;clearGuide();paint(id);animateFrom(id,start,158,true);
 sound('snap');announce(names[id]+'蓋好了，已建造 '+Object.keys(state.placed).length+' 間。');
 if(Object.keys(state.placed).length===3)celebrate();
}
function dragStart(g){
 g.dragging=true;g.time=performance.now();
 g.fixed=state.placed[g.id];
 if(g.fixed){delete state.placed[g.id];drawAnimals();progress()}
 $('tile-'+g.id).setAttribute('visibility','hidden');
 $('lift').innerHTML=drawPiece(g.id,g.pos,true);
 svg.classList.add('moving');sound('pick');
 g.avatar=$('floating');
 function ease(){
  if(gesture!==g)return;
  dragUpdate(g);
  if(performance.now()-g.time<140)requestAnimationFrame(ease);
 }
 requestAnimationFrame(ease);
}
function dragUpdate(g){
 const s=layout.B.s,f=reduced.matches?1:1-(1-Math.min((performance.now()-g.time)/122,1))**3;
 const scale=g.pos.s+(s-g.pos.s)*f;
 const x=g.now.x-g.ox*scale,y=g.now.y-g.oy*scale;
 g.live={x,y,s:scale};g.avatar.setAttribute('transform',tr(x,y,scale));
 // Keep the point under the fingertip fixed, even for a corner of the L.
 g.snap=snapAt(g.id,g.now.x-g.ox*s,g.now.y-g.oy*s);
 g.avatar.setAttribute('opacity',g.snap.near?'.83':'1');ghost(g.snap);
}
function finishLift(){
 svg.classList.remove('moving');$('lift').innerHTML='';ghost(null);
}
function dragEnd(g,cancel=false){
 finishLift();
 if(cancel){
  if(g.fixed)state.placed[g.id]=g.fixed;paint();animateFrom(g.id,g.live||g.pos);return;
 }
 if(g.snap.valid){accept(g.id,g.snap,g.live);return}
 paint();animateFrom(g.id,g.live,430,true);if(guideItem)guideText(guideItem);
 if(g.fixed&&!g.snap.near){sound('turn');announce(names[g.id]+'回到托盤。')}
 else{sound('boing');state.misses++;announce('這裡放不下，試試別的格子。')}
}
function pointerDown(e){
 svg.classList.remove('keyboard');
 if(e.isPrimary===false||e.button!==0||gesture||state.won&&!state.modal)return;
 const node=e.target.closest('[data-act],[data-id]');
 if(!node||state.modal&&!$('overlay').contains(node))return;
 e.preventDefault();SoundEngine.unlock();touchIdle();clearKeyboard();
 const start=toLocal(e),id=node.dataset.id,act=node.dataset.act;
 if(id&&e.target.closest('[data-rotate]')){rotatePiece(id);return}
 const g=gesture={pointer:e.pointerId,node,id,act,start,now:start,max:0,door:!!e.target.closest('[data-door]')};
 try{svg.setPointerCapture(e.pointerId)}catch{}
 if(id){
  g.pos=getPos(id);g.ox=(start.x-g.pos.x)/g.pos.s;g.oy=(start.y-g.pos.y)/g.pos.s;
 }else if(act==='reset')holdReset(g);
}
function pointerMove(e){
 const g=gesture;if(!g||e.pointerId!==g.pointer)return;
 g.now=toLocal(e);g.max=Math.max(g.max,Math.hypot(g.now.x-g.start.x,g.now.y-g.start.y));
 if(g.id){
  if(g.max>=CONFIG.drag&&!g.dragging)dragStart(g);
  if(g.dragging)dragUpdate(g);
 }else if(g.act==='reset'&&g.max>44)endReset(g);
}
function pointerUp(e){
 const g=gesture;if(!g||g.pointer!==e.pointerId)return;
 pointerMove(e);gesture=null;
 if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
 if(g.id){
  if(g.dragging)dragEnd(g);
  else if(g.door&&state.placed[g.id]&&state.level.night)knock(g.id);
  else rotatePiece(g.id);
 }else if(g.act==='reset'){
  if(!g.finished&&g.max<44){if(performance.now()-g.holdAt>=CONFIG.hold)finishReset(g);else shortReset()}
  endReset(g);
 }else if(g.max<35)action(g.act,g.node);
 touchIdle();
}
function cancelGesture(){
 const g=gesture;gesture=null;
 if(g?.dragging)dragEnd(g,true);
 if(g?.act==='reset')endReset(g);
 if(g?.pointer!==undefined&&svg.hasPointerCapture(g.pointer))svg.releasePointerCapture(g.pointer);
 clearKeyboard();
}
function holdReset(g){
 g.holdAt=performance.now();
 g.ring=$('resetRing').animate([{strokeDashoffset:'100'},{strokeDashoffset:'0'}],{duration:CONFIG.hold,fill:'forwards',easing:'linear'});
 g.timer=setTimeout(()=>{if(g===gesture&&!g.finished)finishReset(g)},CONFIG.hold);
}
function finishReset(g){
 if(g.finished)return;
 g.finished=true;sound('snap');resetGame();
}
function endReset(g){clearTimeout(g.timer);g.ring?.cancel();g.finished=true}
function shortReset(){
 wobble($('reset').querySelector('.press'),12,395);
 toast('長按 0.8 秒，就能重新開始',1750);
}
svg.addEventListener('pointerdown',pointerDown);
svg.addEventListener('pointermove',pointerMove);
svg.addEventListener('pointerup',pointerUp);
svg.addEventListener('pointercancel',cancelGesture);
svg.addEventListener('lostpointercapture',e=>{if(gesture?.pointer===e.pointerId)cancelGesture()});
svg.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',cancelGesture);

// 6. GameController, hints, rules and celebrations
let idleTimer,hintTimer,toastTimer,run=0,guideItem=null;
const announce=t=>{$('live').textContent=t};
function toast(text,time=2400){
 clearTimeout(toastTimer);announce(text);
 const {W,H,portrait:p}=layout;
 const size=p?24:22,w=Math.min(W-26,text.length*size+62);
 $('toast').innerHTML=at(W/2,p?H-68:190,`<g class="enter pivot">${plaque(-w/2,-26,w,52,23,'ivory',5,4)}${txt(0,8,text,size,ink)}</g>`);
 toastTimer=setTimeout(()=>$('toast').replaceChildren(),time);
}
function touchIdle(){
 clearTimeout(idleTimer);
 const mark=$('hintPulse');
 if(!mark)return;
 mark.classList.remove('pulse');
 if(state.modal||state.won)return;
 function blink(){
  if(!gesture&&!state.modal&&!state.won)mark.classList.add('pulse');
 }
 if(state.misses>=2)blink();else idleTimer=setTimeout(blink,CONFIG.idleTime);
}
function clearGuide(){guideItem=null;clearTimeout(hintTimer);$('guide').replaceChildren()}
function giveHint(){
 state.misses=0;clearGuide();
 const a=bestHint(state.level,state.placed,state.turns);if(!a)return;
 const {id,rot,dr,dc,cells}=a,{B}=layout;guideItem=a;
 const [r,c]=cells[0],d=outline(cells,9,22);
 const target=path(d,'#ffe581','#916026',10,'fill-opacity=".22" stroke-dasharray="16 10" class="hintLine"')+
 line(d,'#ffed68',6.3,'stroke-dasharray="16 10" class="hintLine"')+at(c*180+90,r*180+90,
 circ(0,0,55,'#fff5c7','#eda935',3,'fill-opacity=".86"')+use(id+'House',0,0,.6));
 $('guide').innerHTML=at(B.x+dc*180*B.s,B.y+dr*180*B.s,`<g class="ghost">${target}</g>`,B.s);
 const tile=$('tile-'+id).querySelector('.tileMotion');
 motion(tile,['scale(1)','scale(1.044)','scale(1)'],720,{iterations:3});
 guideText(a);sound('bell');hintTimer=setTimeout(clearGuide,CONFIG.hintTime);
}
function guideText(a){
 const {id,rot}=a;
 $('hintText')?.remove();
 const dRot=(rot-state.turns[id]+4)%4;
 const blocked=ids.find(k=>k!==id&&state.placed[k]&&(state.placed[k].occ&a.occ));
 let message=blocked?'先把'+names[blocked]+'移回托盤，再放'+names[id]:names[id]+(dRot?'轉 '+dRot+' 次，再':'')+'放到金色框裡';
 if(layout.portrait){
  const {T}=layout;
  $('guide').insertAdjacentHTML('beforeend',at(400,T.y+T.h-23,rect(-338,-21,676,43,14,'#f5d49f')+txt(0,8,message,24),1,'id="hintText"'));
 }else{
  $('guide').insertAdjacentHTML('beforeend',at(1187,743,rect(-264,-21,528,43,16,'#f0cd99')+txt(0,8,message,21.5),1,'id="hintText"'));
 }
 announce(message);
}
function after(delay,cb){
 const n=run;
 return setTimeout(()=>{if(run===n)cb()},reduced.matches?Math.min(70,delay):delay);
}
function resetGame(){
 ++run;lastShake=0;shakes=0;$('world').querySelectorAll('[tabindex]').forEach(el=>el.setAttribute('tabindex','0'));clearGuide();clearKeyboard();clearTimeout(toastTimer);$('toast').replaceChildren();
 $('effects').replaceChildren();$('overlay').replaceChildren();$('world').removeAttribute('aria-hidden');
 announce('');state.placed={};state.turns={straw:0,wood:0,brick:0};state.won=false;state.modal='';state.misses=0;
 drawHUD();paint();touchIdle();
 animate($('animals'),[{opacity:.3},{opacity:1}],280);
}
function choose(diff,num,random=false){
 const spec=DIFFS[diff]||DIFFS.easy;
 state.diff=diff;state.mode=spec.night?'night':'day';state.unique=spec.unique;
 state.index=Math.max(0,num);
 state.level=random?generateRandomLevel(spec.night,spec.unique,state.level):puzzleAt(diff,state.index);state.random=random;
 if(random) banks[diff][state.index]=state.level;
 const n=state.level.night;
 for(const [id,val] of [['glow',n?.86:0],['dayGlow',n?0:.38],['tint',n?0:.18]])$(id).setAttribute('opacity',val);
 syncDiffs();
 resetGame();
 announce(spec.label+(n?'，夜晚':'，白天')+'，第 '+(state.index+1)+' 關');
}
function next(){
 choose(state.diff,state.index+1);
}
function chooseDiff(nextDiff){
 if(!DIFFS[nextDiff]||nextDiff===state.diff)return;
 banks[nextDiff]=[];
 choose(nextDiff,state.index+1);
}
const RULES=[
 ['moon','夜晚模式（有大野狼）：大野狼來了！必須把 3 間房屋正好蓋在 3 隻小豬身上，把小豬藏進屋子裡，並讓大野狼留在屋外草地上！'],
 ['sun','白天模式（沒有大野狼）：天氣真好！小豬要在屋外草地上玩耍，房屋不能蓋住小豬，要讓小豬露在外面曬太陽！'],
 ['spin','點擊旋轉：點擊拼圖或角落的旋轉按鈕，可以將拼圖順時針旋轉 90 度（本版採單面固定，不需翻面）。'],
 ['pointer','拖曳放置：用手指將拼圖拖進 3×3 草地盤面，對齊格子放好。'],
 ['bulb','小提示：卡關時點擊下方的「提示」按鈕，系統會即時幫你找出解法，並用金色虛線框出其中一塊拼圖的位置！'],
 ['star','關卡標章：關卡旁邊會自動檢查並顯示「唯一解」或「多解」，也可以點隨機按鈕產生保證有解的新關卡。']
];
const secret='連點 3 下左邊樹叢可以找躲貓貓的小松鼠，點擊樹上的小鳥、草地上的小豬、大野狼，或是已蓋好的房子敲敲門，都有好玩的小驚喜與聲音喔！';
function wrapWords(str,n){
 const lines=[];let line='',units=0;
 for(const [i,ch] of [...str].entries()){
  const width=ch.charCodeAt(0)<128?.57:1;
  if(units+width>n&&!('，、：！。）」。'.includes(ch))){
   lines.push(line);line='';units=0;
  }
  line+=ch;units+=width;
 }
 if(line)lines.push(line);
 return lines;
}
function largeButton(id,x,y,w,label,green=false){
 return button(id,label,x,y,plaque(0,0,w,65,26,green?'green':'cream',5.5,5)+
 line(`M25 10H${w-25}`,green?'#d9eb9c':'#fffef3',2.7)+txt(w/2,43,label,27,green?'#364922':ink));
}
function rulesCard(){
 const p=layout.portrait,w=p?746:987,mid=w/2,fs=p?25:21,lh=p?35:29;
 let s=txt(mid,61,'三隻小豬躲大野狼｜遊戲規則',p?35:34)+txt(mid,99,'大家來動動腦！幫助小豬蓋好房子吧！',p?25:22,'#8a6034')+
 button('close','關閉遊戲規則',w-52,50,buttonBase(24)+use('closeMark',0,0,.83));
 let y=124;
 for(const [icon,t] of RULES){
  let lines=wrapWords(t,Math.floor((w-151)/fs)-1),h=lines.length*lh+(p?21:16);
  s+=line(`M38 ${y}H${w-38}`,'#dac398',1.35,'stroke-dasharray="3 7"');
  const cy=y+h/2;
  s+=circ(67,cy,25,url(icon==='moon'?'blue':'cream'),'#dec297',1.5)+use(icon,67,cy,['sun','moon'].includes(icon)?.64:icon==='star'?1.3:.89);
  s+=lines.map((row,i)=>txt(110,y+fs+5+i*lh,row,fs,ink,'start')).join('');
  y+=h;
 }
 const extra=wrapWords(secret,Math.floor((w-162)/fs)-1),hh=extra.length*lh+62;
 s+=rect(29,y,w-58,hh,20,'#f2dfba','#d7b384',1.8)+use('squirrelArt',83,y+hh/2+5,.75)+
 txt(131,y+33,'互動小彩蛋',fs+2,'#8c4b27','start')+extra.map((v,i)=>txt(131,y+36+(i+1)*lh,v,fs,ink,'start')).join('');
 y+=hh+17;
 s+=largeButton('okay',mid-117,y,234,'知道了',true);
 const h=y+97;
 return {w,h,art:plaque(0,0,w,h,38,'ivory',11,7)+s};
}
function victoryCard(){
 const w=642,h=415;
 let s=plaque(0,0,w,h,38,'ivory',11,7)+ellipse(321,168,176,18,'#bdd479')+
 use('pigPlain',210,118,.92,-8)+use('pigPlain',432,118,.92,8)+use('pigPlain',321,111,1.23);
 s+=use('star',250,47,1.25,-11)+use('star',321,32,1.48)+use('star',392,47,1.25,11)+use('heart',144,90,.84,-17)+use('heart',495,83,1,11)+
 txt(321,252,'挑戰成功！',56,'#7f4b29')+txt(321,292,state.level.night?'三隻小豬都住進安全的小屋了！':'小豬們可以一起在草地上玩了！',25,'#72522c')+
 largeButton('again',65,317,233,'再玩一次')+largeButton('next',344,317,233,'下一關',true);
 return {w,h,art:s};
}
function openModal(type){
 clearGuide();clearKeyboard();clearTimeout(idleTimer);$('toast').replaceChildren();state.modal=type;
 const help=type==='help',{w,h,art}=help?rulesCard():victoryCard(),{W,H}=layout;
 const scale=Math.min((W-32)/w,(H-42)/h,help?1.02:1.13);
 const shade=rect(-8000,-8000,16000,16000,0,'#362718',null,0,`fill-opacity=".49" ${help?'data-act="dismiss"':''}`);
 $('overlay').innerHTML=shade+at((W-w*scale)/2,(H-h*scale)/2,`<g class="pivot enter">${art}</g>`,scale,`role="dialog" aria-modal="true" aria-label="${help?'遊戲規則':'挑戰成功！'}"`);
 $('world').setAttribute('aria-hidden','true');
 $('world').querySelectorAll('[tabindex]').forEach(el=>el.setAttribute('tabindex','-1'));
 $(help?'okay':'next').focus({preventScroll:true});
}
function closeRules(){
 state.modal='';$('overlay').replaceChildren();$('world').removeAttribute('aria-hidden');
 $('world').querySelectorAll('[tabindex]').forEach(el=>el.setAttribute('tabindex','0'));touchIdle();
 $('help').focus({preventScroll:true});
}

function particle(x,y,art,frames,duration,delay=0){
 if(reduced.matches)return;
 const ns=svg.namespaceURI,node=document.createElementNS(ns,'g'),anim=document.createElementNS(ns,'g');
 node.setAttribute('transform',tr(x,y));anim.innerHTML=art;node.append(anim);$('effects').append(node);
 const a=animate(anim,frames,duration,{easing:'ease-out',fill:'both',delay});
 if(a)a.onfinish=()=>node.remove();else node.remove();
}
function cellCenter(i){
 const {B}=layout;return {x:B.x+(i%3+.5)*180*B.s,y:B.y+(Math.floor(i/3)+.5)*180*B.s};
}
function hearts(i,n=1){
 const {x,y}=cellCenter(i);
 for(let j=0;j<n;j++){
  const dx=(j%2?-1:1)*(26+randInt(33));
  particle(x,y-42,use(j%3===2?'star':'heart',0,0,j%2?.76:1.06),[
   {transform:'scale(.2)',opacity:0},{transform:`translate(${dx*.6}px,-40px) scale(1.21) rotate(14deg)`,opacity:1,offset:.42},
   {transform:`translate(${dx}px,-91px) scale(.91) rotate(-8deg)`,opacity:0}
  ],900,j*97);
 }
}
function pigPlay(i){
 const node=$('pig'+i);if(!node)return;
 hop(node,20);wobble($('face'+i).querySelector('.ears'),11,510);sound('pig');hearts(i);
}
function knock(id){
 const cottage=$('tile-'+id).querySelector('.cottage'),guest=cottage.querySelector('.guest');
 sound('knock');wobble(cottage,3.7,350);
 motion(guest,['scale(1)','scale(1.55) translateY(-3px)','scale(1.4) translateY(-2px)','scale(1)'],740);
 const p=state.placed[id];hearts(Math.log2(p.house));
}
let lastShake=0,shakes=0;
function shakeTree(bush){
 const time=performance.now();shakes=time-lastShake<890?shakes+1:1;lastShake=time;
 sound('leaves');wobble($('foliage'),4,435);wobble($('shrub'),6,401);
 const {B}=layout;
 const x=Math.max(14,B.x-108),y=bush?B.y+394*B.s:B.y-17;
 for(let i=0;i<7;i++){
  const travel=randInt(112)-56;
  particle(x+randInt(85)-22,y,meadow(0,0,.53+Math.random()*.45,'leaf',['#d9ae4b','#a9b955','#8f9f41','#d68649'][i%4]),
   [{transform:'scale(.6) rotate(0deg)',opacity:.8},{transform:`translate(${travel}px,50px) rotate(131deg)`,opacity:1,offset:.58},{transform:`translate(${travel*.45}px,109px) rotate(250deg)`,opacity:0}],930,i*55);
 }
 if(shakes>=3){
  shakes=0;sound('squirrel');
  motion($('squirrel'),['translateY(0)','translateY(-38px)','translateY(-33px)','translateY(-34px)','translateY(-32px)','translateY(0)'],2010);
  motion($('paw'),['rotate(0deg)','rotate(-43deg)','rotate(16deg)','rotate(0deg)'],265,{delay:280,iterations:5});
 }
}
function confetti(){
 const {W,H,B}=layout,palette=['#e88770','#f7ce4e','#88b7d5','#aa91cb','#94ba57','#f9acb8'];
 for(let i=0;i<75;i++){
  const x=B.x+270*B.s+(randInt(255)-126),y=B.y+210*B.s;
  const end=randInt(W+120)-60-x,top=-(randInt(380)+132);
  const icon=i%6===0?use('star',0,0,.62):rect(-5,-7,10,14,2,palette[i%6]);
  particle(x,y,icon,[{transform:'rotate(0deg) scale(.1)',opacity:.65},
   {transform:`translate(${end*.62}px,${top}px) rotate(180deg) scale(1)`,opacity:1,offset:.33},
   {transform:`translate(${end*.85}px,${(H-y)*.22}px) rotate(-90deg)`,opacity:.95,offset:.72},
   {transform:`translate(${end}px,${H-y+50}px) rotate(200deg)`,opacity:.05}],1380+randInt(900),randInt(340));
 }
}
function blow(id){
 const [r,c]=state.level.wolf,w=cellCenter(r*3+c);
 const b=state.placed[id],p=cellCenter(Math.log2(b.house));
 const dir=Math.atan2(p.y-w.y,p.x-w.x),dx=Math.cos(dir),dy=Math.sin(dir);
 const fromX=w.x+dx*48,fromY=w.y+dy*42-10;
 const wind='M-70 -6Q-42 -3 -10 -9C26 -16 0 -43 -5 -25M-60 6Q-42 3 0 6C26 9 21 30 9 25Q2 22 7 17M-77 15L-29 13M-42 0Q36 -2 28 -22';
 const puff=group(`rotate(${dir*180/Math.PI})`,line(wind,'#96b7b5',8,'opacity=".53"')+line(wind,'#fffbe5',4.8));
 const dX=p.x-fromX,dY=p.y-fromY;
 sound('wind');motion($('wolfBodyLive'),['scale(1)',`rotate(${dx*10}deg) scale(1.08,.94)`,'scale(1)'],421);
 particle(fromX,fromY,puff,[{transform:'scale(.21)',opacity:0},{transform:`translate(${dX*.43}px,${dY*.43}px) scale(.84)`,opacity:1,offset:.46},{transform:`translate(${dX}px,${dY}px) scale(1.12)`,opacity:0}],650);
 after(275,()=>{
  const tile=$('tile-'+id);wobble(tile.querySelector('.cottage'),{straw:8,wood:4,brick:1.3}[id],462);
  motion(tile.querySelector('.guest'),['scale(1)','scale(1.33)','scale(1.22)','scale(1)'],695);
  motion(tile.querySelector('.wave'),['translateY(0)','translateY(-9px)','translateY(0)'],190,{iterations:4});
 });
}
function celebrate(){
 state.won=true;clearGuide();clearTimeout(idleTimer);
 const night=state.level.night;
 if(night){
  ids.forEach((id,i)=>after(320+i*514,()=>blow(id)));
  after(2080,()=>{
   const wolf=$('wolfBodyLive');
   wolf?.insertAdjacentHTML('beforeend',ellipse(-36,-24,4.3,5.6,'#ede7d7')+ellipse(-8,-21,6.2,6.2,'#e7dfce')+line('M-40 -23Q-36 -29 -33 -23M-13 -20Q-8 -26 -3 -20M-37 1Q-24 9 -18 -5','#50392d',1.9));
   motion(wolf,['scale(1)','translateY(-13px) rotate(-8deg)','scale(1.12,.84) rotate(9deg)','scale(.98,1.04) rotate(-4deg)','scale(1)'],680);
   const [r,c]=state.level.wolf,{x,y}=cellCenter(r*3+c);
   for(let j=0;j<5;j++)particle(x,y-69,use('star',0,0,.58),[
    {transform:'translate(-48px,5px) scale(.4)',opacity:0},{transform:'translate(0,-24px) rotate(120deg)',opacity:1},{transform:'translate(48px,6px) rotate(265deg) scale(.6)',opacity:0}],791,j*127);
  });
 }else{
  state.level.pigs.forEach(([r,c],j)=>{
   const i=r*3+c;
   for(let k=0;k<3;k++)after(215+j*111+k*571,()=>{hop($('pig'+i),23);hearts(i,3)});
  });
 }
 after(night?2260:385,()=>{sound('win');confetti();announce('挑戰成功！')});
 after(night?3540:2160,()=>openModal('victory'));
}
function action(act,node){
 switch(act){
  case 'sound':SoundEngine.toggle();updateSound();break;
  case 'night':case 'day':
   if(state.mode!==act){sound('bell');chooseDiff(act==='day'?'easy':'hard')}
   else sound('tap');break;
  case 'level':sound('turn');choose(state.diff,state.index+1);break;
  case 'shuffle':sound('turn');choose(state.diff,state.index,true);wobble($('shuffle').querySelector('.press'),36,425);break;
  case 'unique':
   sound('tap');
   if(!state.level.night){toast('白天的唯一排法扣除旋轉與鏡射後，只有一種。',3100);break}
   state.unique=!state.unique;drawHUD();
   toast(state.unique?'之後擲骰子，只會出現唯一解的關卡。':'擲骰子也能抽到多解關卡。');break;
  case 'hint':giveHint();break;
  case 'help':sound('tap');openModal('help');break;
  case 'okay':case 'close':case 'dismiss':sound('tap');closeRules();break;
  case 'again':sound('tap');resetGame();break;
  case 'next':sound('bell');next();break;
  case 'tree':case 'bush':shakeTree(act==='bush');break;
  case 'bird':hop($('birdHop'),22);sound('bird');break;
  case 'pig':pigPlay(Number(node.dataset.cell));break;
  case 'wolf':wobble($('wolfEarLive'),10,477);wobble($('wolfBodyLive'),6,644);sound('wolf');break;
 }
}
// Keyboard controls share the same placement checks and long-press safeguard.
window.addEventListener('keydown',()=>svg.classList.add('keyboard'),true);
svg.addEventListener('keydown',e=>{
 const node=e.target.closest('[data-act],[data-id]');
 if(!node||gesture||state.won&&!state.modal)return;
 SoundEngine.unlock();touchIdle();
 if(state.modal&&e.key==='Tab'){
  e.preventDefault();
  const items=[...$('overlay').querySelectorAll('[tabindex]')];
  items[(items.indexOf(node)+(e.shiftKey?-1:1)+items.length)%items.length].focus();return;
 }
 if(e.key==='Escape'){
  clearKeyboard();if(state.modal==='help')closeRules();return;
 }
 const id=node.dataset.id,dir={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
 if(id&&dir){
  e.preventDefault();clearGuide();
  const rot=state.turns[id],{rows,cols}=rotations[id][rot],old=keyboard?.id===id?keyboard:state.placed[id];
  const dr=old?Math.max(0,Math.min(3-rows,old.dr+dir[0])):0;
  const dc=old?Math.max(0,Math.min(3-cols,old.dc+dir[1])):0;
  keyboard=candidate(id,rot,dr,dc);ghost(keyboard);
  announce(`第 ${dr+1} 列，第 ${dc+1} 格，${keyboard.valid?'可以放置':'無法放置'}`);return;
 }
 if(![' ','Enter'].includes(e.key)||e.repeat)return;
 e.preventDefault();
 if(id){
  if(keyboard?.id===id&&e.key==='Enter'){
   if(keyboard.valid){accept(id,keyboard,getPos(id));clearKeyboard()}else sound('boing');
  }else{clearKeyboard();rotatePiece(id)}
  if(!state.won)$('tile-'+id).focus();
 }else if(node.dataset.act==='reset'){gesture={act:'reset',key:e.key};holdReset(gesture)}
 else{
  const prev=node.id;action(node.dataset.act,node);
  if(!state.modal&&!node.isConnected&&$(prev))$(prev).focus();
 }
});
window.addEventListener('keyup',e=>{
 const g=gesture;
 if(g&&g.key===e.key){
  if(!g.finished)shortReset();
  endReset(g);gesture=null;
 }
});
svg.addEventListener('focusout',()=>{if(keyboard)clearKeyboard()});
window.addEventListener('resize',()=>{
 if(!svg.isConnected)return;
 cancelGesture();clearGuide();layout=makeLayout();scene();drawHUD();paint();touchIdle();
 if(state.modal)openModal(state.modal);
});
// An optional copyable single code block, assembled before the game mutates the SVG.
const sourceMode=location.hash==='#source';
window.addEventListener('hashchange',()=>{if((location.hash==='#source')!==sourceMode)location.reload()});
if(sourceMode){
 const html=['<!doctype html>','<html lang="zh-Hant-TW">','<head>','<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">',
  '<meta name="theme-color" content="#faf4e6">','<title>三隻小豬躲大野狼</title>',$('gameStyle').outerHTML,
  '</head>','<body>',svg.outerHTML,$('live').outerHTML,'<scr'+'ipt>'+document.currentScript.textContent+'<\/script>','</body>','</html>',''].join('\n');
 document.body.className='source';
 document.body.innerHTML='<header><strong>三隻小豬躲大野狼｜完整原始碼</strong><button id="copyCode">複製全部</button><a href="#game">回到遊戲</a></header><pre><code id="code"></code></pre>';
 $('code').textContent=html;
 $('copyCode').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(html);$('copyCode').textContent='已複製'}
  catch{const selection=window.getSelection();selection.selectAllChildren($('code'));$('copyCode').textContent='已全選，請複製'}
 });
}else{setupDefs();scene();drawHUD();paint();touchIdle();document.getElementById('diffs')?.addEventListener('click',e=>{const b=e.target.closest('[data-diff]');if(b)chooseDiff(b.dataset.diff)});choose('easy',0)}
