"use strict";
// 1. CONFIG
const CONFIG = {
 width:1600,height:900,grid:680,hold:800,pop:350,ink:'#56361f',paper:'#faf5ea',grass:['#88b064','#759d54','#a3c67c'],
 modes:[{name:'簡單',n:4,trees:[3,4],logs:[1],start:1},{name:'普通',n:5,trees:[4,5,6],logs:[1,2],start:0},{name:'困難',n:6,trees:[7,8],logs:[2],start:0}]
};
const DIFFS=['easy','normal','hard'];
// 2. PRESETS. Coordinates are zero-based row-major indices.
const PRESETS = [
 {rows:4,cols:4,trees:[3,13,14],logs:[10],solution:[7,12,15],rowClues:[0,1,0,2],colClues:[1,0,0,2]},
 {rows:4,cols:4,trees:[2,11,8,7],logs:[13],solution:[1,10,12,3],rowClues:[2,0,1,1],colClues:[1,1,1,1]},
 {rows:5,cols:5,trees:[21,5,14,11],logs:[12,17],solution:[22,0,13,10],rowClues:[1,0,2,0,1],colClues:[2,0,1,1,0]},
 {rows:5,cols:5,trees:[1,2,14,15,23],logs:[6],solution:[0,7,9,16,24],rowClues:[1,2,0,1,1],colClues:[1,1,1,0,2]},
 {rows:5,cols:5,trees:[9,0,17,21,20,14],logs:[6,23],solution:[4,5,12,22,15,19],rowClues:[1,1,1,2,1],colClues:[2,0,2,0,2]},
 {rows:6,cols:6,trees:[11,2,7,25,17,35,15],logs:[34,20],solution:[5,3,6,24,16,29,14],rowClues:[2,1,2,0,2,0],colClues:[2,0,1,1,1,2]}
];
// 3. ENGINE
const ENGINE = (()=>{
 const row=(a,n)=>Math.floor(a/n),col=(a,n)=>a%n;
 const near=(a,b,n)=>Math.max(Math.abs(row(a,n)-row(b,n)),Math.abs(col(a,n)-col(b,n)))<=1;
 const next=(a,b,n)=>Math.abs(row(a,n)-row(b,n))+Math.abs(col(a,n)-col(b,n))===1;
 const neighbors=(i,n)=>[i-n,i+n,i-1,i+1].filter(j=>j>=0&&j<n*n&&next(i,j,n));
 const range=n=>Array.from({length:n},(_,i)=>i);
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const key=p=>[p.cols,...[p.trees,p.logs].map(a=>a.slice().sort((a,b)=>a-b).join('.')),p.rowClues,p.colClues].join('/');
 function match(trees,tents,n){
   const owners=new Map();
   function tryPlace(t,seen){
     for(const tree of trees){
       if(!next(t,tree,n)||seen.has(tree))continue;
       seen.add(tree);
       if(!owners.has(tree)||tryPlace(owners.get(tree),seen)){owners.set(tree,t);return true}
     }return false
   }
   for(const t of tents)tryPlace(t,new Set());
   return [...owners];
 }
 function isValidTreeTentPairing(trees,tents,n=PRESETS.find(p=>p.trees===trees)?.cols){
   return !!n&&trees.length===tents.length&&new Set([...trees,...tents]).size===2*trees.length&&match(trees,tents,n).length===trees.length;
 }
 function clues(tents,n){
   const rowClues=Array(n).fill(0),colClues=Array(n).fill(0);
   for(const t of tents){rowClues[row(t,n)]++;colClues[t%n]++}
   return {rowClues,colClues}
 }
 function evaluateBoard(p,tents){
   const n=p.cols,blocked=new Set([...p.trees,...p.logs]),bad=new Set(),pairs=match(p.trees,tents,n);
   for(const [i,t] of tents.entries()){
     if(!Number.isInteger(t)||t<0||t>=n*n||blocked.has(t)||!p.trees.some(b=>next(b,t,n)))bad.add(t);
     for(const u of tents.slice(i+1))if(near(t,u,n)){bad.add(t);bad.add(u)}
   }
   if(pairs.length<tents.length)for(const t of tents)if(!pairs.some(pair=>pair[1]===t))bad.add(t);
   const {rowClues:rc,colClues:cc}=clues(tents,n);
   const paired=pairs.length===tents.length&&pairs.length===p.trees.length;
   return {rc,cc,conflicts:[...bad],pairs,paired,isWin:!bad.size&&paired&&rc.every((v,i)=>v===p.rowClues[i])&&cc.every((v,i)=>v===p.colClues[i])}
 }
 // Enumerate sets of tents only once, even when several valid matchings exist.
 function countSolutions(p,limit=2){
   const n=p.cols,trees=p.trees,blocked=new Set([...trees,...p.logs]),rc=p.rowClues.slice(),cc=p.colClues.slice();
   const allowed=range(n*n).filter(t=>!blocked.has(t)&&rc[row(t,n)]&&cc[t%n]&&trees.some(x=>next(x,t,n)));
   let count=0;const chosen=[];
   function search(from){
     if(count>=limit)return;
     if(chosen.length===trees.length){
       if(rc.every(x=>x===0)&&cc.every(x=>x===0)&&isValidTreeTentPairing(trees,chosen,n))count++;
       return
     }
     const active=allowed.slice(from).filter(x=>rc[row(x,n)]>0&&cc[x%n]>0&&!chosen.some(t=>near(x,t,n)));
     if(trees.some(a=>!chosen.some(b=>next(a,b,n))&&!active.some(b=>next(a,b,n))))return;
     const rem=clues(active,n);
     if(rc.some((v,i)=>v>rem.rowClues[i]||cc[i]>rem.colClues[i]))return;
     const r=rc.findIndex(x=>x>0);
     for(const t of active){
       if(row(t,n)!==r)break;
       chosen.push(t);rc[r]--;cc[t%n]--;
       search(allowed.indexOf(t)+1);
       chosen.pop();rc[r]++;cc[t%n]++;
       if(count>=limit)return;
     }
   }search(0);return count
 }
 function create(n,k,l){
   const all=range(n*n);
   for(let attempt=0;attempt<500;attempt++){
     const solution=[],trees=[];
     for(const i of shuffle(all)){
       if(solution.every(t=>!near(t,i,n)))solution.push(i);
       if(solution.length===k)break
     }
     if(solution.length<k)continue;
     for(const t of solution){
       const opts=neighbors(t,n).filter(i=>!trees.includes(i)&&!solution.includes(i));
       if(!opts.length)break;
       trees.push(pick(opts));
     }
     if(trees.length!==k)continue;
     const logs=shuffle(all.filter(t=>!trees.includes(t)&&!solution.includes(t))).slice(0,l);
     const p={rows:n,cols:n,trees,logs,solution,...clues(solution,n)};
     if(countSolutions(p)===1)return p
   }
   return null
 }
 function generate(mode,seen){
   const m=CONFIG.modes[mode];
   for(let attempt=0;attempt<35;attempt++){
     const p=create(m.n,pick(m.trees),pick(m.logs));
     if(p&&!seen.has(key(p)))return p
   }
   return PRESETS.find(p=>p.rows===m.n&&!seen.has(key(p)))||create(m.n,m.trees[0],m.logs[0])||PRESETS.find(p=>p.rows===m.n)
 }
 return {row,col,near,next,neighbors,range,shuffle,key,clues,isValidTreeTentPairing,evaluateBoard,countSolutions,generate,create}
})();
// 4. AUDIO
const AUDIO=(()=>{
 let ctx,muted=false;
 function unlock(){
  try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
 }
 function tone(f,d=.23,v=.09,wait=0,drop=1){
  const t=ctx.currentTime+wait,o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*drop,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d+.01)
 }
 function noise(d,f,wait=0,v=.08){
  const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),data=b.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const o=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
  filter.type='bandpass';filter.frequency.value=f;g.gain.value=v;o.buffer=b;o.connect(filter).connect(g).connect(ctx.destination);o.start(ctx.currentTime+wait)
 }
 function play(name){
  if(!ctx||muted)return;
  switch(name){
   case 'win':[392,494,587,784,988,1175].forEach((f,i)=>{tone(f,.7,.106,.125*i);tone(2*f,.2,.022,.125*i)});break;
   case 'tent':tone(350,.18,.13,0,2.1);tone(830,.28,.06,.07);break;
   case 'flower':tone(980,.21);tone(1310,.18,.065,.07);break;
   case 'bad':tone(240,.26,.1,0,.6);break;
   case 'tree':noise(.37,3800);noise(.23,2450,.11);tone(740,.5,.06,.035);break;
   case 'bear':tone(315,.38,.11);tone(440,.45,.11,.13,1.13);break;
   case 'pack':noise(.32,3000);tone(310,.16,.05,0,2.4);break;
   case 'fire':noise(.6,600);for(let i=0;i<10;i++)noise(.04,1200+Math.random()*3900,Math.random()*.47,.18);break;
   case 'log':tone(480,.18,.09,0,1.6);tone(810,.28,.08,.14);break;
   default:tone(460,.18,.1,0,.74);noise(.04,910)
  }
 }
 return {play,unlock,get muted(){return muted},toggle(){muted=!muted;play('tap')}}
})();
// 5. RENDERER
const RENDERER=(()=>{
const svg=document.getElementById('scene'),$=id=>document.getElementById(id),ink=CONFIG.ink;
const path=(d,f='none',s=ink,w=3,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`,
  fill=(d,f)=>path(d,f,'none'),line=(d,s=ink,w=3)=>path(d,'none',s,w),
  oval=(x,y,a,b,f,s='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,
  circle=(x,y,r,f,s,w)=>oval(x,y,r,r,f,s,w),
  rect=(x,y,w,h,r,f,s='none',sw=3,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${extra}/>`,
  g=(body,x=0,y=0,k=1,a=0,at='')=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" ${at}>${body}</g>`,
  group=(body,at)=>`<g ${at}>${body}</g>`,
  use=(id,x=0,y=0,k=1,a=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`,
  label=(str,x,y,size,c=ink,w=0,at='')=>`<text x="${x}" y="${y}" font-size="${size}" style="fill:${c};stroke:${c};stroke-width:${w}px" ${at}>${str}</text>`,
  many=(n,fn)=>ENGINE.range(n).map(fn).join(''),url=id=>'url(#'+id+')',
  gradient=(id,c1,c2)=>`<linearGradient id="${id}" x2="0%" y2="100%"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`,
  hit=(action,name,body,w,h,x=0,y=0,cls='btn')=>group(group(body,`class="${cls}"`)+rect(x-w/2-12,y-h/2-12,w+24,h+24,14,'transparent','none',0,'class="target"'),`data-act="${action}" aria-label="${name}" role="button" tabindex="0"`);
const shadow='filter="url(#shade)"';
function defs(){
 const tier=(d,f)=>path(d,f,'#493923',2.5);
 const pineOutline='M-11 41V30 Q-18 35 -26 27Q-45 31 -43 20L-29 0Q-40 -2 -31 -12L-19 -30Q-27 -32 -20 -40L-4 -66Q0 -72 5 -65L23 -36Q26 -31 20 -29L34 -8Q38 0 30 1L44 21Q46 32 26 28Q21 35 11 30V42Q0 48 -11 41Z';
 const pine=path(pineOutline,'#af7742','#7b4f2b',10,'transform="translate(0 3)"')+path(pineOutline,'#f8d696','#f8d696',8)+
 path('M-8 18L-10 40Q0 45 10 40L8 18Z','#a96939','#543a24',2.4)+line('M-5 36V28M4 39V31','#d59a52',2)+
 tier('M-27 -14Q-32 5 -42 18Q-47 27 -26 23Q-18 35 -8 24Q1 38 11 24Q22 33 28 23Q48 28 41 18Q30 5 25 -12Z','#43754c')+
 fill('M-26 0L-39 20Q-30 24 -17 11Q-20 20 -20 23Q-10 21 0 8Q6 20 16 19L12 12Q26 23 39 20L22 -4Z','#609352')+
 tier('M-17 -35Q-21 -22 -34 -6Q-40 3 -22 0Q-15 10 -6 1Q1 12 10 1Q18 9 23 0Q39 5 34 -5Q23 -19 17 -35Z','#558850')+
 fill('M-19 -24L-32 -5Q-21 -5 -12 -15L-15 -5Q-5 -5 0 -15Q6 -5 16 -5L13 -13Q23 -6 31 -5L13 -30Z','#74a45a')+
 tier('M-3 -65Q1 -70 5 -61Q10 -49 23 -34Q26 -27 12 -30Q7 -20 0 -29Q-9 -19 -13 -30Q-27 -26 -22 -34Q-10 -48 -3 -65Z','#79a953')+
 fill('M-3 -60Q-9 -46 -19 -34Q-6 -38 0 -51Q1 -44 9 -41L1 -62Z','#a6c76b')+line('M-24 -10l4 -6M-15 -12l2 -3M-30 14l5 -8M-21 12l2 -4M6 14l2 4M13 -43l3 5','#b4d578',2.4);
 const tentOutline='M-54 27L-47 27L-24 -23L-23 -32L22 -43L28 -42L52 14L57 12L55 23L18 42L14 43L-54 34Z';
 const tent=path(tentOutline,'#ad6939','#774722',9,'transform="translate(0 3)"')+path(tentOutline,'#f9d99a','#f9d99a',7)+
 path('M-47 27L-22 -32L23 -41L51 17L13 38Z','#e86438')+
 path('M-21 -31Q6 -31 24 -41Q31 -18 51 15Q33 25 10 28Z',url('coral'),'#723820',2.5)+
 fill('M-15 -22Q6 -23 27 -32L30 -25Q8 -16 -11 -15ZM-6 -5Q16 -8 34 -16L37 -10Q16 -1 -3 2ZM2 11Q25 7 42 -1L45 5Q29 14 6 18Z','#ffb644')+
 path('M10 28L51 15L49 22L13 38Z','#bf4930','#67351f',2.3)+
 path('M-49 28Q-27 -5 -22 -32Q-14 -9 12 29L13 38Z','#ffbf4d','#693c22',2.7)+
 path('M-38 29Q-22 10 -21 -15Q-17 10 2 35Z','#6b3926','#623620',2.4)+
 fill('M-21 -3Q-18 14 -4 32L-15 30Z','#995134')+
 path('M-21 -15Q-18 6 2 22L-4 32Q-22 16 -21 -15Z','#ffda72','#87401d',1.8)+
 line('M-53 26l3 8M-51 30L-22 -32M-23 -35l2 6M12 29l9 11M21 36l-1 6M50 15l6 5M56 14v8','#5c3720',2.7)+line('M-16 -28Q6 -29 21 -36','#ffcf79',2.6);
 const log=path('M-38 -9L-3 -20L5 -31L14 -31L11 -23L29 -28C48 -32 59 5 39 11L-22 30C-44 39 -58 -1 -38 -9Z','#a96b3e','#764b2f',8,'transform="translate(0 2)"')+
 path('M-38 -9L-3 -20L5 -31L14 -31L11 -23L29 -28C48 -32 59 5 39 11L-22 30C-44 39 -58 -1 -38 -9Z','#edc387','#f4d290',7)+
 path('M-38 -9L-3 -20L5 -31L14 -31L11 -23L29 -28C48 -32 59 5 39 11L-22 30Z',url('bark'),'#5e3e24',2.5)+
 line('M-19 -8L-4 -12L5 -17M13 -17L30 -22M-8 2L18 -7L26 -6L38 -11M-13 18L12 10M20 7L37 1','#724326',2.6)+line('M-24 -10l19 -6M9 -12l17 -5M-12 8L2 4','#efb066',2.5)+
 g(oval(0,0,16,21,'#f6c580','#5e3b23',2.6)+oval(0,1,10,15,'#5b3420','#a46a38',2.5)+line('M-6 1Q-4 -14 3 -9','#362719',3),-30,11,1,-20);
 return `<defs>
 <filter id="shade" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="3.4" flood-color="#613814" flood-opacity=".23"/></filter>
 <filter id="paperNoise"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter>
 <radialGradient id="halo"><stop stop-color="#fff4a0"/><stop offset="1" stop-color="#ffda56" stop-opacity="0"/></radialGradient>
 ${gradient('wood','#ffe5a9','#edb876')+gradient('oak','#f9d798','#dea361')+gradient('bark','#d59251','#864424')+gradient('coral','#fc8146','#dd4d36')+gradient('lime','#d2df89','#afc76a')+gradient('leaf','#c3d880','#a6c067')+gradient('sage','#c7dc91','#a4c76e')+gradient('active','#a0c859','#689843')+gradient('fur','#cd8952','#a96639')+gradient('hills','#d5dc94','#a8be6b')}
 <g id="pine">${pine}</g><g id="tent">${tent}</g><g id="log">${log}</g>
 <g id="mini">${path('M-19 13L0 -13L19 13Z','#ea6843',ink,2.5)+path('M-6 13L0 1L6 13Z','#763b22',ink,2)+line('M-4 -18L1 -11L5 -18M-19 10v5M19 10v5',ink,2.3)}</g>
 <g id="tuft">${fill('M-10 4Q-11 -2 -15 -7Q-8 -7 -6 3M-3 3Q-5 -8 -1 -13Q2 -10 1 3M5 4Q6 -5 13 -6L9 4','#769449')}</g>
 <g id="daisy">${many(8,i=>g(oval(0,-9,4,7,'#fff9dd','#846238',1.4),0,0,1,45*i))+circle(0,0,6,'#ffbe33','#80522a',1.6)}</g>
 <g id="rock">${path('M-14 4Q-14 -3 -3 -7Q7 -11 14 2Q15 8 -4 7Q-14 7 -14 4Z','#b19f83','#786442',2)+fill('M-11 2Q-3 -10 7 -3Q9 2 -11 2','#e6d6ae')}</g>
 <g id="mush">${path('M-5 -5L-8 12Q-8 21 7 17Q11 16 6 -5Z','#ffe3ab')+path('M-22 -2C-23 -11 -10 -26 1 -26Q17 -26 23 -6Q26 2 2 3Q-22 5 -22 -2Z','#d76136')+circle(-9,-12,4,'#fff0c4')+circle(4,-19,3,'#fff0c4')+circle(12,-8,4,'#fff0c4')}</g>
 </defs>`
}
function landscape(){
 const fir=(x,y,k,c)=>g(fill('M-8 0V-36L-76 -28Q-51 -66 -40 -93L-62 -85L-32 -143L-51 -135Q-23 -175 0 -241Q25 -175 51 -135L32 -143L60 -85L40 -93Q52 -63 76 -28L8 -36V0Z',c),x,y,k);
 const shrub=(x,y,k,f)=>g(path('M-92 9Q-96 -25 -67 -24Q-64 -57 -35 -46C-30 -87 18 -79 26 -48Q56 -69 66 -30Q97 -34 95 10Q80 25 60 17Q27 32 3 22Q-30 32 -52 20Q-75 28 -92 9Z',f,'#577442',3)+line('M-48 -21l7 7M-33 -25l4 8M2 -54l6 8M30 -26l-3 7M69 -10l4 -6','#baca6b',5),x,y,k);
 const cloud=fill('M0 0Q-11 -21 17 -23C18 -53 57 -54 66 -38C84 -80 144 -62 143 -28Q180 -33 187 -3Z','#fffcf4');
 return rect(-500,-500,2600,1900,0,CONFIG.paper)+
 g(cloud,-42,349,1.35)+g(cloud,1296,275,1.6)+g(cloud,920,183,.95)+
 fill('M-20 572Q160 437 324 554T850 542T1248 567Q1507 372 1640 479V970H-20Z','#e6ead2')+
 many(27,i=>fir(i*65-30,686+Math.sin(i)*35,.52+(.5+.5*Math.cos(i*4.73))*.54,'#c9d9b4'))+
 many(20,i=>fir(i*91-10,701+Math.cos(i*3)*40,.5+(.5+.5*Math.sin(i*7.9))*.79,'#a4bd90'))+
 fill('M-100 672Q246 531 610 743Q936 809 1193 658Q1420 575 1720 659V1000H-100Z',url('hills'))+
 fill('M-30 838Q107 679 344 711Q202 773 198 964H-30Z','#e5d497')+
 oval(1385,795,229,72,'#e7cf8d')+oval(1360,782,170,55,'#efd99b')+
 g(use('pine'),-6,581,3.15,-5,'opacity=".74"')+g(use('pine'),1577,559,2.63,6,'opacity=".71"')+
 shrub(68,735,1.32,'#82a354')+shrub(171,721,.73,'#95b75b')+shrub(1557,708,1.12,'#7da153')+
 shrub(311,929,1.3,'#799a4b')+shrub(42,898,1.15,'#57854c')+shrub(1565,927,1.54,'#6a934c')+
 many(35,i=>use('tuft',((i*173+13)%1593),675+i*47%230,.48+i%6*.106,i%19-8))+
 [[92,837,1.4,-10],[120,853,.88,12],[1549,781,.81,14],[1468,854,1.08,-8],[266,862,.92,8]].map(p=>use('mush',...p)).join('')+
 [[92,712,.69],[58,697,.8],[212,862,.86],[237,845,.55],[1511,846,.9],[1577,825,.71],[1195,846,.58]].map(p=>use('daisy',...p)).join('')+
 use('rock',144,793,.92)+use('rock',166,796,.56)+use('rock',1425,849,.79)+use('rock',1183,771,.82)+
 line('M1190 304q9 -4 16 6q2 -10 11 -12M1231 273q9 -3 15 6q2 -10 13 -11M1274 299q7 -2 12 4q3 -7 10 -8','#ad9269',3.5)+
 rect(-10,-10,1620,920,0,'#99855f','none',0,'filter="url(#paperNoise)" opacity=".093" style="mix-blend-mode:multiply"')
}
function wood(w,h,active=false,r=15){
 const x=-w/2,y=-h/2,grain=active?'#507b37':'#ad6b35';
 return rect(x,y+6,w,h,r,'#a76836',ink,3)+rect(x,y,w,h,r,url(active?'active':'wood'),ink,3.4)+
 line(`M${x+7} ${y+17}q1 -11 13 -11h${w-42}`,active?'#bbda74':'#fff0bf',3)+
 group(line(`M${x+5} -4q${w*.2} -6 ${w*.35} -2M${x+5} 3l${w*.21} -3M${-x-4} 9q${-w*.18} 4 ${-w*.28} 1M${-x-5} ${y+13}l${-w*.26} 3M${x+11} ${-y-8}q${w*.22} -5 ${w*.45} -1`,grain,2),'opacity=".3"')
}
function banner(){
 const wing=path('M-143 -25L-196 -10L-176 15L-188 58L-128 49L-127 20Z','#d79a57',ink,4)+line('M-180 49L-137 41M-184 -5L-154 -14','#af6f35',3)+path('M-149 33L-128 49L-130 27Z','#88532e');
 const contour='M-164 -40Q-163 -50 -148 -52Q0 -81 148 -52Q164 -50 164 -39L155 31Q154 43 143 40Q0 16 -142 40Q-155 44 -156 33Z';
 return group(wing+group(wing,'transform="scale(-1 1)"')+
 path(contour,'#a86835',ink,4,'transform="translate(0 7)"')+path(contour,url('wood'),ink,4)+
 line('M-157 -36Q-158 -44 -145 -46Q-10 -72 145 -46Q156 -45 157 -38','#fff1bd',4)+
 line('M-150 30Q-68 16 0 18M74 21Q108 22 148 31M-157 -12L-135 -17M127 -14L157 -9','#c48143',2.5)+
 [...'帳篷露營記'].map((v,i)=>g(label(v,0,15,50,'#512e1b',1.6,'class="title"'),54*(i-2),-8+2.65*(i-2)**2,1,3.7*(i-2))).join('')+
 [-1,1].map(s=>group(line('M-166 -48Q-141 -39 -106 -63','#674426',2.4)+['#51a79e','#ffc343','#ec6948'].map((c,i)=>g(path('M-9 0L9 0L0 15Z',c,ink,1.7),-156+i*17,-46-i*i*2.3,.96,-13*i+5)).join(''),`transform="scale(${s} 1)"`)).join(''),shadow)
}
function coin(id){
 const icon=id==='help'?line('M-15 -10C-15 -30 16 -31 16 -12C16 0 0 0 0 10',ink,8)+circle(0,24,4.5,ink):
 id==='sound'?path('M-25 -8H-14L1 -22V22L-14 8H-25Z',ink,ink,3)+(AUDIO.muted?line('M12 -9l17 18m-17 0l17 -18',ink,5):line('M11 -10Q20 0 11 10M20 -19Q37 0 20 19',ink,4.5)):
 g(line('M19 -6A20 20 0 1 0 13 15M19 -21V-5H4',ink,5.8),0,-9,.91)+label('0.8 s',0,29,17,ink,.6);
 return group(circle(0,5,45,'#ae733f',ink,3.5)+circle(0,0,45,url('wood'),ink,3.5)+circle(0,0,37,'none','#c98d4a',2)+line('M-35 -16Q-22 -44 11 -38','#fff0ba',3)+icon,shadow)
}
function controls(){
 return ['sound','help','reset'].map((id,i)=>g(hit(id,[AUDIO.muted?'打開音效':'關閉音效','玩法說明','按住 0.8 秒重置'][i],coin(id),90,90)+(i===2?circle(0,1,53,'none','#a2794b55',7)+'<circle id="ring" cy="1" r="53" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" fill="none" stroke="#ea7938" stroke-width="8" transform="rotate(-90)"/>':''),116*(i-1),0,1,0,`id="${id}Control"`)).join('')
}
function mountains(level){
 return many(level+1,i=>g(path('M-21 14L-3 -13Q0 -18 3 -13L21 14Z',['#93b958','#60a481','#6b9480'][i],ink,2.7)+path('M-8 -5L-2 -15Q0 -18 3 -14L9 -4L3 -6L-2 -2Z','#fff4cd',ink,1.8),16*(i-level/2),2-i*3,1.09))
}
function modes(s,horizontal){
 const m=CONFIG.modes[s.mode],w=horizontal?190:222;
 const content=wood(w,67,true,25)+g(mountains(s.mode),horizontal?-49:-59,1,.96)+label(m.name,horizontal?29:23,11,30,'#fffce5',1.1)+
 (horizontal?'':circle(83,0,13,'#fff6cc','#547231',2)+line('M76 0l5 6l10 -12','#577d37',4));
 return g(hit('diff','目前難度'+m.name+'，點一下選擇難度',group(content,shadow),w,67),0,0,1,0,'aria-haspopup="dialog"')
}
function changeButton(win){
 const dice=g(rect(-21,-21,42,42,8,'#fff6d8',ink,3)+[[0,0],[-11,-11],[11,11],[11,-11],[-11,11]].map(([x,y])=>circle(x,y,3.6,'#b9512d')).join(''),-53,0,.94,-13);
 return hit('new',win?'再玩一題':'換一題',group(wood(204,66,win,26)+(win?g(path('M-22 -9H0V-19L23 0L0 19V9H-22Z','#fff2a0',ink,3),-67,0,.79):dice)+label(win?'再玩一題':'換一題',win?20:25,10,27,win?'#fffce4':ink,1),shadow),204,66)
}
function clue(target,count,down){
 const ok=count===target,over=count>target;
 const edge=down?'M-44 -27H44Q52 -27 52 -19V18Q52 27 44 27H10L0 39L-10 27H-44Q-52 27 -52 18V-18Q-52 -27 -44 -27Z':'M-44 -27H40Q48 -27 48 -19V-10L62 0L48 10V18Q48 27 40 27H-44Q-52 27 -52 18V-18Q-52 -27 -44 -27Z';
 return group(path(edge,'#ac743f','#744525',3,'transform="translate(0 4)"')+path(edge,url(ok?'active':'wood'),over?'#c66922':'#764825',3)+
 line('M-46 -15Q-46 -22 -39 -22H35',ok?'#c6e38e':'#ffefbe',3)+line('M-48 1l16 -2M26 18l15 -2',ok?'#63913c':'#d69f5b',2)+
 use('mini',-21,2,.92)+label(target,20,14,40,ok?'#fff9dc':ink,1.6)+
 (ok?g(circle(0,0,11,'#fff9cb','#537732',2.4)+line('M-5 0l4 4l7 -9','#4b7938',3.4),41,-20):over?g(circle(0,0,12,'#ffc24a','#a95522',2.5)+label('!',0,7,20),40,-20,1,0,'class="shine"'):''),shadow)
}
function bear(s){
 const ear=group(circle(0,0,24,'#ac6a38',ink,4)+circle(0,0,13,'#e4a869',ink,3),'class="ear"');
 const eye=group(oval(0,0,5.3,7.5,'#402617')+circle(-1.5,-2.7,1.7,'#fff1c9'),'class="eye"');
 const face=g(g(ear,-55,-49)+g(ear,55,-49)+
 path('M-73 -5Q-69 -62 -18 -66L-24 -73Q-13 -77 -2 -69L-7 -79Q9 -76 16 -66Q68 -58 72 -8L77 6L72 5C77 76 -69 82 -73 12L-79 14Z',url('fur'),ink,4)+
 line('M-62 -26Q-47 -56 -19 -59M-12 -60l8 -1','#e0a56a',4)+
 g(eye,-31,-7)+g(eye,31,-7)+line('M-38 -25q4 -4 10 -3M25 -29q7 -2 11 3','#764320',2.8)+
 oval(-48,12,13,7,'#d77f51')+oval(48,12,13,7,'#d77f51')+
 line('M-54 10l2 5M-46 8l2 5M43 9l2 5M51 8l2 5','#f6ac72',2.5)+
 oval(0,18,30,27,'#f4cc8e')+path('M-12 4Q-13 -2 0 -2Q14 -2 12 5Q3 17 -6 11Z','#472819',ink,1.5)+oval(-4,2,4,1.8,'#ab7047')+
 path('M-10 22Q0 18 10 22Q9 35 0 35Q-9 35 -10 22Z','#e57d60',ink,2.6)+line('M0 10V18Q-6 27 -15 19M0 18Q7 27 15 19',ink,3.2),47,-116,1.08,5);
 const body=path('M-2 -70Q-16 -37 -58 -62L-69 -28Q-35 -4 -16 -15C-46 101 138 85 118 -9Q107 -56 89 -74Z',url('fur'),ink,4)+
 oval(40,-3,45,57,'#e8b77c')+
 path('M0 27Q-32 8 -40 49L-41 65C-66 86 -20 101 -7 81L8 43','#aa6538',ink,4)+
 path('M100 19Q76 31 61 29Q31 27 31 68C8 88 45 105 69 86L81 63Q107 56 113 30','#b3713f',ink,4)+
 line('M-34 83l3 -6M-25 86l3 -6M39 89l2 -6M49 91l2 -6','#744020',3)+
 path('M104 -45Q122 -6 75 13Q55 22 49 4Q44 -6 58 -17Q80 -33 76 -48','#ba7745',ink,4)+
 line('M52 -4l5 -1M54 5l6 -3','#774123',2.4)+
 path('M91 -65Q122 -99 145 -79Q135 -62 117 -62Q139 -53 134 -36Q111 -36 97 -55Z','#efa634',ink,3.5)+
 path('M-14 -78Q23 -51 104 -77Q77 -43 27 -22Q0 -41 -14 -78Z','#ffbf33',ink,4)+
 line('M-4 -63L27 -31L73 -55','#ffde69',4)+line('M10 -62Q35 -51 53 -55','#b46620',2.8);
 const trunk=g(path('M-84 -37H89V37H-84Q-103 36 -103 0Q-103 -33 -84 -37Z',url('bark'),ink,4)+
 line('M-97 -15h30l14 -5h32M-101 8l35 -2M-95 20h65M20 9l40 1l14 4M48 -19h29M34 23h40','#733e23',3)+
 oval(88,0,25,37,'#e9b375',ink,4)+oval(88,0,18,28,'none','#b57a43',3)+oval(88,0,10,17,'none','#b57a43',3)+oval(88,0,3,7,'#bb8247'),60,43,1.14,6);
 const sign=g(rect(-10,0,20,238,4,'#ad713d',ink,3.5)+line('M-4 45v181M4 111v46','#77401f',2)+
 g(wood(273,104,false,12)+circle(-124,0,4,'#88512f')+circle(124,0,4,'#88512f')+
 use('pine',-66,8,.67)+line('M-26 0h42','#8e5a2c',4).replace('/>',' stroke-dasharray="2 10"/>')+use('tent',64,0,.76)+
 g(circle(0,0,25,'#fff1ae',ink,3)+path('M-5 7Q-5 3 -10 -3A12 12 0 1 1 10 -3Q5 3 5 7Z','#ffbf2d',ink,2.6)+line('M-4 12h8M-2 16h4',ink,2.6),121,-43),54,4),-100,-258,1,-7,shadow);
 const paw=path('M-84 -60Q-76 -76 -65 -72Q-59 -67 -62 -58Q-49 -57 -53 -42Q-65 -27 -80 -38Q-86 -46 -84 -60Z','#c8874b',ink,3.5)+line('M-80 -54l8 -2M-80 -46l7 -2','#894825',2.7);
 const pack=g(oval(0,52,52,11,'#6f57254d')+
 path('M-32 -29Q-62 33 -34 40L-3 -9Z','#72402a',ink,3)+
 rect(-45,-61,85,25,10,'#58877b',ink,3.6)+oval(-38,-49,9,12,'#89b9a2',ink,3)+oval(-38,-49,4,6,'none','#406056',2)+
 rect(-24,-62,9,28,3,'#a76339',ink,2)+rect(16,-62,9,28,3,'#a76339',ink,2)+
 rect(-35,-38,76,87,17,'#bd7136',ink,3.5)+rect(-47,4,18,37,5,'#dd9847',ink,3)+rect(-26,-39,68,40,13,'#eda946',ink,3)+
 rect(-14,12,46,28,7,'#e69a42',ink,3)+line('M-11 23H30','#88512a',2.6)+[-12,20].map(x=>rect(x,-10,9,19,3,'#935333',ink,2)).join('')+line('M-17 -32h44','#ffcd71',3),-136,16,.88,-7);
 const fire=g(oval(0,19,78,35,'#ab783148')+circle(0,-31,105,url('halo'))+
 group(many(7,i=>g(rect(-9,-8,74,17,5,'#a95d31',ink,2.6)+line('M20 -2H53','#d39250',3)+oval(63,0,7,9,'#efb46b',ink,2.2)+oval(63,0,3,5,'none','#af7135',1.8),0,1,1,51.4*i)),'transform="translate(0 12) scale(1 .68)"')+
 group(path('M-4 4Q-57 2 -42 -45Q-32 -68 -36 -82Q-18 -75 -20 -58C0 -79 -14 -95 11 -114Q10 -93 23 -81Q36 -64 30 -51Q41 -57 41 -68Q67 0 -4 4Z','#f58431','#9b4922',3.7)+
 fill('M0 0Q-41 -3 -31 -41L-22 -31Q-21 -51 3 -80Q0 -58 18 -45L24 -31L33 -42Q42 -2 0 0','#ffc238')+fill('M0 0Q-20 -5 -16 -30L-10 -21L3 -45Q3 -34 16 -21Q22 -3 0 0','#fff2a4')+
 path('M-44 -95q-10 -10 1 -23q8 14 -1 23M35 -91q-5 -7 4 -16q4 10 -4 16','#ffa13d','#a95628',2),'class="flame"'),-58,89,.98);
 return oval(57,85,131,21,'#74622b4a')+trunk+group(sign,'id="signArt"')+
 group(body+face+paw,'id="bearArt" class="anim"')+group(pack,'id="packArt" class="anim"')+fire+
 hit('bear','小熊','',168,275,50,-58)+hit('pack','背包','',88,110,-136,13)+hit('fire','營火','',124,135,-58,57)+
 hit('hint','點木牌，請小熊提示','',302,134,-48,-270)+group('','id="embers" pointer-events="none"')
}
function tile(i,n){
 const v=(i*23+Math.floor(i/3)*13+n)%19;
 return group(rect(-60,-54,120,115,16,'#b18049','#734724',2.9)+line('M-49 57h99','#ddb26e',2)+
 rect(-60,-60,120,115,16,url(['lime','leaf','sage','lime'][(i*3+Math.floor(i/n)*2)%4]),'#795126',3.1)+
 line('M-55 -41Q-55 -55 -43 -55H43Q53 -55 55 -45','#deea9a',2.8)+
 line('M-52 44Q-48 51 -41 50H42Q50 50 53 45','#92ae57',2.5)+
 group(many(10,j=>oval((i*61+j*43)%97-48,(i*31+j*17)%89-44,1+j%2,.9,'#7a983e')),'opacity=".26"')+
 use('tuft',v%2?31:-33,v%3?-31:27,.63+(i%3)*.11,v-8)+
 (v%4===0?use('rock',25,27,.8)+use('rock',8,32,.41):v%4===1?use('tuft',-23,25,.84):v%4===2?use('rock',-23,18,.62):use('tuft',29,29,.65)),shadow)
}
function marker(){
 return oval(0,33,32,8,'#53742755')+line('M0 31Q-4 14 0 -10','#42652b',5)+path('M-2 23Q-32 26 -31 5Q-6 4 -2 23M0 29Q24 3 32 12Q27 34 0 29Z','#69984a','#42652b',2.7)+use('daisy',0,-13,1.88)
}
function snail(){
 return group(oval(0,7,15,6,'#f7bf69',ink,2)+line('M6 0L4 -11M13 0L17 -10',ink,2.3)+circle(4,-12,3,ink)+circle(17,-11,3,ink)+circle(10,1,7,'#f8c677',ink,2)+circle(-6,-1,10,'#df643c',ink,2.5)+line('M-12 0q0 -9 8 -6q6 6 -1 8','#ffbc50',2.6),'class="sprout"')
}
let layout;
function metric(){
 const ratio=innerWidth/innerHeight,W=Math.min(1600,900*ratio),H=Math.min(900,1600/ratio),L=800-W/2,T=450-H/2;
 const portrait=ratio<1.12;
 const units=portrait?Math.max(1040,900/ratio):Math.min(1170,1600/ratio);
 const width=portrait?900:1600,scale=Math.min(W/width,H/units),height=H/scale;
 const y=height/2,extra=Math.max(0,Math.min(155,(height-900)/2));
 const b=portrait?Math.min(1.045,(height-260)/780):Math.min(1.09,height/895);
 const board=portrait?[503,233+431*b,b]:[814,y+43*b,b];
 const side=portrait?1:Math.min(1,height/840);
 const campScale=Math.min(1.46,Math.max(.01,(height-board[1]-340*b-62)/520));
 const pos=portrait?{
   title:[223,79,.99],controls:[676,77,1.08],modes:[339,180,1],change:[774,180,.96],board,
   camp:[524,height-160*campScale-38,campScale]
 }:{
   title:[202,y-332*side-extra*.5,.935*side],controls:[1385,y-345*side-extra*.5,side],
   modes:[172,y-144*side,side],change:[172,y+179*side,side],board,
   camp:[1382,y+219*side+extra*.61,side]
 };
 if(portrait&&pos.camp[2]<.55)pos.camp=[69,277,.31];
 return {L,T,W,H,portrait,width,height,scale,pos,base:[800-width*scale/2,T,scale]}
}
function board(s){
 const p=s.p,n=p.rows,step=CONFIG.grid/n;
 let tiles='',pieces='',targets='',signs='';
 for(let i=0;i<n*n;i++){
   const x=(i%n+.5)*step-340,y=(Math.floor(i/n)+.5)*step-340,k=step/134;
   tiles+=g(tile(i,n),x,y,k);
   pieces+=g('',x,y,k,0,`id="piece${i}" pointer-events="none"`);
   targets+=g(hit('cell'+i,cellName(s,i),'',step-12,step-12),x,y);
 }
 for(let i=0;i<n;i++){
   const coord=(i+.5)*step-340,scale=Math.min(1.045,step/121);
   signs+=g('',coord,-391,scale,0,`id="col${i}"`)+g('',-406,coord,scale,0,`id="row${i}"`);
 }
 return signs+tiles+pieces+group('','id="ropes"')+targets
}
function cellName(s,i){
 const p=s.p;return `第${1+Math.floor(i/p.cols)}橫排第${1+i%p.cols}格，${p.trees.includes(i)?'松樹':p.logs.includes(i)?'枯木':['空草地','帳篷','小花'][s.cells[i]]}`
}
function put(el,html){if(el._last!==html){el.innerHTML=html;el._last=html}}
function update(s,changed=-1){
 const p=s.p,n=p.cols,e=s.eval;
 for(let i=0;i<n;i++){
   put($('row'+i),clue(p.rowClues[i],e.rc[i],false));put($('col'+i),clue(p.colClues[i],e.cc[i],true))
 }
 for(let i=0;i<n*n;i++){
   const tree=p.trees.includes(i),log=p.logs.includes(i),tent=s.cells[i]===1,bad=e.conflicts.includes(i),has=tree||log||tent;
   let obj=tree?use('pine',0,3,1.01):log?use('log',0,4,.99)+g(snail(),-30,14,.84):tent?use('tent',0,5,.95)+(s.win?circle(-17,22,42,url('halo'))+path('M-24 31L-20 14L-11 33Z','#fff598','#ffe472',1.5):''):s.cells[i]===2?marker():'';
   if(s.hint===i&&s.cells[i]===2)obj='';
   let decoration=s.hint===i?group(rect(-59,-59,118,114,15,'#fff27977','#ffe575',6)+rect(-51,-51,102,98,11,'none','#fffcbe',4,'stroke-dasharray="10 10"')+(s.cells[i]===1?'':use('tent',0,2,.74).replace('/>',' opacity=".5"/>')),'class="shine"'):'';
   let warn=bad?g(circle(0,0,14,'#ffca54','#995127',2.8)+label('!',0,9,24),42,-38):'';
   const el=$('piece'+i);
   put(el,decoration+(has?oval(1,40,tree?37:48,10,'#53672661'):'')+group(obj,`class="anim" id="art${i}"`)+warn);
   if(changed===i)$('art'+i).classList.add(bad?'wiggle':'pop');
   if(changed===i||changed===-1)svg.querySelector('[data-act="cell'+i+'"]').setAttribute('aria-label',cellName(s,i))
 }
 put($('newButton'),changeButton(s.win));
 const coords=t=>[(t%n+.5)*680/n-340,(Math.floor(t/n)+.5)*680/n-340];
 put($('ropes'),s.win?group(e.pairs.map(([tree,t])=>path('M'+coords(tree).join(' ')+'L'+coords(t).join(' '),'none','#fff6a2',7,'stroke-dasharray="2 14"')).join(''),'class="rope"'):'');
}
function help(){
 const diagram=(i)=>{
 const miniature=(x,y,obj)=>g(rect(-29,-29,58,58,9,'#c4d985','#875429',2.5)+obj,x,y);
 return [
 miniature(-34,0,use('pine',0,3,.53))+miniature(34,0,use('tent',0,1,.47))+line('M-12 3H10','#fff699',4).replace('/>',' stroke-dasharray="1 6"/>'),
 miniature(-28,-16,use('tent',0,0,.46))+miniature(28,16,use('tent',0,0,.46))+line('M-11 -10L11 10M-11 10L11 -10','#ad4627',7),
 g(clue(2,0,false),-54,0,.66)+miniature(21,0,use('tent',0,0,.45))+miniature(85,0,use('tent',0,0,.45)),
 g(use('log'),-33,0,.76)+use('pine',50,4,.64),
 g(use('tent'),-59,0,.56)+g(marker(),15,0,.8)+g(use('tuft'),72,4,1.48)
 ][i]
 };
 const items=[['一棵樹配一頂帳篷','帳篷要搭在樹的上、下、左、右其中一格。'],['帳篷之間要留空','上下、左右和斜對角都不能相連。'],['看看木牌上的數字','每排、每列要放指定數量，剛好就會亮綠燈。'],['樹和枯木都不能搭帳篷','點點看，裡面可能藏著小動物。'],['點一下就能換圖案','草地變帳篷，再點變小花，第三下回到草地。']];
 return group(wood(832,772,false,35)+rect(-395,-365,790,730,24,'#fff8e7','#b58148',2)+
 label('露營小指南',0,-301,41,ink,1.4)+
 g(hit('close','關閉說明',circle(0,0,30,url('wood'),ink,3)+line('M-10 -10l20 20M10 -10l-20 20',ink,5),64,64),344,-312)+
 items.map(([head,desc],i)=>g(g(diagram(i),-262,-3,.97)+
 label(head,-132,-9,25,ink,.65,'text-anchor="start" class="start"')+label(desc,-132,25,21,'#734626',.28,'class="start"')+
 line('M-350 51H350','#ead5b3',2),0,-224+107*i)).join('')+
 label('點燈泡看提示，按住重置鍵 0.8 秒清空棋盤。',0,308,22,ink,.4)+label('骰子可以換題，切換難度也會換一張新地圖。',0,340,20,'#825532',.4),shadow)
}
function modal(s){
 const {W,H}=layout;
 $('overlay').innerHTML=s.help?rect(0,0,1600,900,0,'#3f2a1cb0','none',0,'data-act="close"')+g(help(),800,450,Math.min(W/895,H/840,1.06),0,'role="dialog" aria-modal="true" aria-label="玩法說明"'):'';
 $('play').setAttribute('aria-hidden',String(s.help));
 $('play').querySelectorAll('[data-act]').forEach(el=>el.setAttribute('tabindex',s.help?-1:0));
}
function draw(s){
 layout=metric();
 const {W,H,L,T,width,height,scale,pos,portrait,base}=layout;
 const back=portrait?g(landscape(),L+(width-1600*1.14)*scale,T+(height-900*1.14)*scale,1.14*scale):group(landscape(),`transform="translate(${L} ${T}) scale(${W/1600} ${H/900})"`);
 const stage=g(banner(),...pos.title)+g(modes(s,portrait),...pos.modes)+
 g(changeButton(s.win),...pos.change,0,'id="newButton"')+g(controls(),...pos.controls,0,'id="tools"')+
 (portrait&&pos.camp[2]<.55?g(hit('hint','小熊提示',circle(0,0,37,url('wood'),ink,3)+path('M-6 8Q-6 4 -13 -4A16 16 0 1 1 13 -4Q6 4 6 8Z','#ffbf2d',ink,3)+line('M-5 14h10M-2 20h4',ink,3),76,76),...pos.camp.slice(0,2)):g(bear(s),...pos.camp,0,'id="camp"'))+g(board(s),...pos.board,0,'id="board"');
 svg.innerHTML=defs()+back+g(stage,...base,0,'id="play"')+group('','id="celebrate" pointer-events="none"')+group('','id="overlay"');
 update(s);modal(s)
}
function report(text){$('status').textContent=text}
function sound(){ $('tools').innerHTML=controls() }
return {svg,$,g,rect,circle,group,many,draw,update,modal,sound,report,get layout(){return layout}}
})();

// 6. INPUT
const INPUT=(()=>{
 const {svg,$}=RENDERER;
 let held=null,frame=0;
 function point(e){
   return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 }
 function target(e){
   const id=e.target.closest('[data-act]')?.dataset.act;
   if(!id||!id.startsWith('cell'))return id;
   const local=new DOMPoint(e.clientX,e.clientY).matrixTransform($('board').getScreenCTM().inverse());
   const n=GAME.state.p.cols;
   const idx=v=>Math.max(0,Math.min(n-1,Math.floor((v+340)*n/680)));
   return 'cell'+(idx(local.y)*n+idx(local.x))
 }
 function progress(x){$('ring')?.setAttribute('stroke-dashoffset',1-x)}
 function cancel(){
  if(!held)return;
  const id=held.id;held=null;cancelAnimationFrame(frame);progress(0);
  if(id!==-1&&svg.hasPointerCapture(id))svg.releasePointerCapture(id)
 }
 function tick(){
   if(!held)return;
   const x=(performance.now()-held.time)/CONFIG.hold;progress(Math.min(x,1));
   if(x>=1){cancel();GAME.reset();return}
   frame=requestAnimationFrame(tick)
 }
 function down(action,id,p){
   if(held||!action)return;
   AUDIO.unlock();held={action,id,p,time:performance.now()};
   if(id!==-1)svg.setPointerCapture(id);
   if(action==='reset')tick()
 }
 function up(){
   if(!held)return;
   const {action,time}=held;cancel();
   if(action==='reset'){
     if(performance.now()-time>=CONFIG.hold)GAME.reset();
     else{EASTER_EGGS.animate('resetControl','wiggle');AUDIO.play('bad');RENDERER.report('請按住 0.8 秒')}
   }else GAME.act(action)
 }
 svg.addEventListener('pointerdown',e=>{
   if(e.button!==0||held)return;e.preventDefault();
   const p=point(e);down(target(e),e.pointerId,p)
 });
 function moved(e){
   const p=point(e),d=held.p;
   return Math.hypot(p.x-d.x,p.y-d.y)>(held.action==='reset'?42:31)*RENDERER.layout.scale
 }
 svg.addEventListener('pointermove',e=>{if(held?.id===e.pointerId&&moved(e))cancel()});
 svg.addEventListener('pointerup',e=>{if(held?.id===e.pointerId)moved(e)?cancel():up()});
 for(const name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,e=>{if(held?.id===e.pointerId)cancel()});
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'){cancel();if(GAME.state.help)GAME.act('close');return}
   if(![' ','Enter'].includes(e.key)||e.repeat)return;
   const id=e.target.closest?.('[data-act]')?.dataset.act;
   if(id){e.preventDefault();down(id,-1,null)}
 });
 window.addEventListener('keyup',e=>{if(held?.id===-1&&[' ','Enter'].includes(e.key))up()});
 window.addEventListener('resize',()=>{cancel();RENDERER.draw(GAME.state)});
 return {cancel}
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const {$,g,rect,circle,many,group}=RENDERER;
 function animate(id,cls){
   const el=['resetControl','newButton'].includes(id)?$(id)?.querySelector('.btn'):$(id);if(!el)return;
   el.classList.add('anim');el.classList.remove(cls);el.getBoundingClientRect();el.classList.add(cls)
 }
 function react(name,i){
   AUDIO.play(name);
   switch(name){
    case 'bear':animate('bearArt','wake');animate('bearArt','bounce');animate('signArt','wave');break;
    case 'pack':animate('packArt','bounce');break;
    case 'tree':animate('art'+i,'wave');break;
    case 'log':animate('art'+i,'peek');break;
    case 'fire':$('embers').innerHTML=many(18,i=>group(circle(-58+Math.random()*55-27,30,2+Math.random()*3,i%2?'#f48322':'#ffe86e'),`class="spark" style="--dx:${Math.random()*112-56}px;--dy:-${50+Math.random()*94}px;animation-delay:${i*.012}s"`));break
   }
 }
 function win(){
   AUDIO.play('win');animate('bearArt','bounce');animate('signArt','wave');animate('newButton','pop');
   const {W,H,L,T}=RENDERER.layout;
   $('celebrate').innerHTML=many(78,i=>g(group(rect(-5,-9,10,18,5,['#e76745','#f9b538','#87ad4c','#ef9694','#6cb7ad'][i%5]),`class="petal" style="--duration:${1.7+Math.random()*1.6}s;--delay:${Math.random()*.75}s;--dx:${Math.random()*220-110}px"`),L+Math.random()*W,T,H/900))
 }
 return {animate,react,win}
})();
// 8. GAME
const GAME=(()=>{
 const store=window.KPBStorage('tent-camping-logic');
 function readMode(){try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}return 0}
 function persistMode(){try{store.set('diff',DIFFS[s.mode])}catch{}}
 const s={p:null,mode:readMode(),cells:[],hint:-1,win:false,help:false,eval:null},seen=new Set();
 const tents=()=>s.cells.flatMap((v,i)=>v===1?[i]:[]);
 function start(mode,first=false){
   s.mode=mode;s.p=first?PRESETS[3]:ENGINE.generate(mode,seen);
   seen.add(ENGINE.key(s.p));if(seen.size>128)seen.delete(seen.values().next().value);
   s.cells=Array(s.p.cols**2).fill(0);
   const demos=first?[0,9]:ENGINE.shuffle(s.p.solution).slice(0,CONFIG.modes[mode].start);
   demos.forEach(t=>s.cells[t]=1);
   s.win=false;s.hint=-1;s.eval=ENGINE.evaluateBoard(s.p,tents());
   persistMode();
   RENDERER.draw(s);RENDERER.report(CONFIG.modes[mode].name+'，共需搭好 '+s.p.trees.length+' 頂帳篷')
 }
 function reset(){
   s.cells.fill(0);s.win=false;s.hint=-1;s.eval=ENGINE.evaluateBoard(s.p,[]);
   RENDERER.draw(s);AUDIO.play('tap');RENDERER.report('已清空棋盤')
 }
 function tip(){
   if(s.win)return EASTER_EGGS.react('bear');
   const wrong=tents().filter(i=>!s.p.solution.includes(i));
   const list=wrong.length?wrong:s.p.solution.filter(i=>s.cells[i]!==1);
   s.hint=list[(list.indexOf(s.hint)+1)%list.length];RENDERER.update(s);
   EASTER_EGGS.animate('signArt','wave');AUDIO.play('flower');
   RENDERER.report(wrong.length?'移除發亮的帳篷':'請在發亮處搭帳篷')
 }
 function cell(i){
   const p=s.p;
   if(p.trees.includes(i))return EASTER_EGGS.react('tree',i);
   if(p.logs.includes(i))return EASTER_EGGS.react('log',i);
   if(s.win)return;
   s.hint=-1;s.cells[i]=(s.cells[i]+1)%3;s.eval=ENGINE.evaluateBoard(p,tents());s.win=s.eval.isWin;
   RENDERER.update(s,i);
   if(s.win){EASTER_EGGS.win();RENDERER.report('全部搭好了！可以再玩一題。');return}
   const r=Math.floor(i/p.cols),c=i%p.cols;
   const bad=s.eval.conflicts.includes(i)||s.eval.rc[r]>p.rowClues[r]||s.eval.cc[c]>p.colClues[c];
   if(s.cells[i]===1&&bad){
     if(s.eval.rc[r]>p.rowClues[r])EASTER_EGGS.animate('row'+r,'wiggle');
     if(s.eval.cc[c]>p.colClues[c])EASTER_EGGS.animate('col'+c,'wiggle');
     AUDIO.play('bad');RENDERER.report('再看看數量和帳篷的位置')
   }else AUDIO.play(['tap','tent','flower'][s.cells[i]])
 }
 function act(a){
   if(s.help&&a!=='close')return;
   if(a.startsWith('cell'))return cell(Number(a.slice(4)));
   if(['bear','fire','pack'].includes(a))return EASTER_EGGS.react(a);
   if(a==='sound'){AUDIO.toggle();RENDERER.sound();return}
   if(a==='hint')return tip();
   AUDIO.play('tap');
   if(a==='help'||a==='close'){
     s.help=a==='help';RENDERER.modal(s);
     if(document.activeElement?.matches(':focus-visible'))RENDERER.svg.querySelector(s.help?'[role="dialog"] [data-act="close"]':'[data-act="help"]')?.focus({preventScroll:true})
   }else if(a==='new')start(s.mode);
   else if(a==='diff')window.KPBDiffPicker?.open()
 }
 return {state:s,start,act,reset}
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 const keys=new Set();let ok=true;
 function check(value,description){console.assert(value,description);if(!value)ok=false}
 for(const p of PRESETS){
   const n=p.cols,all=[...p.trees,...p.logs,...p.solution],key=ENGINE.key(p);
   check(p.rows===n&&n>=4&&n<=6&&p.rowClues.length===n&&p.colClues.length===n,'Dimensions');
   check(new Set(all).size===all.length&&all.every(i=>Number.isInteger(i)&&i>=0&&i<n*n),'Occupancy');
   check([p.rowClues,p.colClues].every(a=>a.reduce((t,v)=>t+v,0)===p.trees.length),'Totals');
   check(ENGINE.evaluateBoard(p,p.solution).isWin,'Rule and clue verification');
   check(ENGINE.isValidTreeTentPairing(p.trees,p.solution),'Matching');
   check(ENGINE.countSolutions(p,2)===1,'Uniqueness');
   check(!keys.has(key),'Duplicate');keys.add(key)
 }
 if(ok)console.info('SELF_CHECK PASS · 6 unique boards, exact clue counts and one-to-one pairings.');
 return ok
})();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[GAME.state.mode],setDiff:key=>{
 const i=DIFFS.indexOf(key);
 if(i>=0&&i!==GAME.state.mode)GAME.start(i);
}});
GAME.start(GAME.state.mode,GAME.state.mode===1);
