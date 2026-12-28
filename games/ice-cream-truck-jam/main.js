'use strict';
// CONFIG — every tier is available immediately.
const MODES = {
  easy:   {label:'簡單',size:5,moves:[1,4],count:[3,5],presets:8},
  normal: {label:'普通',size:6,moves:[4,5],count:[5,7],presets:8},
  hard:   {label:'困難',size:6,moves:[6,12],count:[6,11],presets:10}
};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const car=(id,orient,len,r,c)=>({id,orient,len,r,c,type:id});
const copy=a=>a.map(v=>({...v}));
const pos=v=>v.orient==='H'?v.c:v.r;
const keyFor=(a,n)=>n+':'+a.map(v=>(v.id==='I'?'I':v.orient)+v.len+v.r+v.c).sort().join('|');

// PRESETS
const starters={
  easy:[
    ['IH221','GV200','BH241'],
    ['IH220','PV213','OH202'],
    ['IH220','PV212','GH202','BH232'],
    ['IH220','CV222','PV223','BV203','FH242']
  ],
  normal:[],
  hard:[null,null,null,['IH221','OH203','PV213','BV314','GV240','FH342','TH253']]
};
function unpack(a){return a.map(([id,o,l,r,c])=>car(id,o,+l,+r,+c))}
const presets={easy:[],normal:[],hard:[]};

// VALIDATOR
function validateBoard(a,n){
  const errors=[];
  if(![5,6].includes(n)||!Array.isArray(a))return {valid:false,errors:['size or vehicles']};
  const used=new Set(), grid=new Uint8Array(n*n);
  let heroes=0;
  for(const v of a){
    if(!v){errors.push('empty vehicle');continue}
    const {id,orient,len,r,c}=v;
    if(typeof id!=='string'||!id.trim()||used.has(id)) errors.push('invalid id');
    used.add(id);
    if(id==='I'){heroes++;if(orient!=='H'||len!==2||r!==2)errors.push('hero')}
    if(!['H','V'].includes(orient)||![2,3].includes(len)||!Number.isInteger(r)||!Number.isInteger(c)){
      errors.push('invalid vehicle');continue
    }
    for(let i=0;i<len;i++){
      const y=r+(orient==='V'?i:0),x=c+(orient==='H'?i:0);
      if(y<0||x<0||y>=n||x>=n)errors.push('outside');
      else if(grid[y*n+x]++)errors.push('overlap');
    }
  }
  if(heroes!==1)errors.push('hero count');
  return {valid:!errors.length,errors}
}
function getDragBounds(a,n,id){
  const v=a.find(t=>t.id===id);
  if(!v)return null;
  const h=v.orient==='H',line=new Uint8Array(n);
  for(const t of a)if(t!==v)for(let k=0;k<t.len;k++){
    const r=t.r+(t.orient==='V'?k:0),c=t.c+(t.orient==='H'?k:0);
    if(h?r===v.r:c===v.c)line[h?c:r]=1
  }
  let lo=pos(v),hi=lo;
  while(lo>0&&!line[lo-1])lo--;
  while(hi+v.len<n&&!line[hi+v.len])hi++;
  return {minCoord:lo,maxCoord:hi}
}
function validateMove(a,n,id,r,c){
  const v=a.find(t=>t.id===id),no=reason=>({legal:false,reason});
  if(!v)return no('unknown');
  if(!Number.isInteger(r)||!Number.isInteger(c))return no('off grid');
  if(v.r===r&&v.c===c)return no('unchanged');
  if(v.orient==='H'?r!==v.r:c!==v.c)return no('axis');
  const {minCoord,maxCoord}=getDragBounds(a,n,id),p=v.orient==='H'?c:r;
  return p<minCoord||p>maxCoord?no('blocked'):{legal:true}
}

// SOLVER — one edge per continuous slide, independent of distance.
function solveBoard(a,n,{maxVisited=200000}={}){
  const fail=(hitLimit=false,visitedCount=0)=>({solvable:false,hitLimit,optimalMoves:-1,path:[],nextMove:null,visitedCount});
  if(!validateBoard(a,n).valid)return fail();
  const m=a.length, hero=a.findIndex(v=>v.id==='I'), stride=a.map(v=>v.orient==='H'?1:n),
    base=a.map(v=>v.orient==='H'?v.r*n:v.c), length=a.map(v=>v.len),
    power=a.map((_,i)=>n**i), start=Uint8Array.from(a,pos),grid=new Uint8Array(n*n);
  const encode=t=>t.reduce((k,p,i)=>k+p*power[i],0);
  const queue=[start],parents=[-1],actions=[-1],seen=new Set([encode(start)]);
  for(let head=0;head<queue.length;head++){
    const t=queue[head];
    if(t[hero]===n-2){
      const path=[];
      for(let j=head;j>0;j=parents[j]){
        const i=actions[j],v=a[i],h=stride[i]===1,from=queue[parents[j]][i],to=queue[j][i];
        path.push({vehicleId:v.id,fromR:h?v.r:from,fromC:h?from:v.c,toR:h?v.r:to,toC:h?to:v.c})
      }
      path.reverse();
      return {solvable:true,hitLimit:false,optimalMoves:path.length,path,nextMove:path[0]||null,visitedCount:queue.length}
    }
    const code=encode(t);
    grid.fill(0);
    for(let i=0;i<m;i++){
      let j=base[i]+stride[i]*t[i];grid[j]=grid[j+stride[i]]=1;
      if(length[i]===3)grid[j+2*stride[i]]=1
    }
    for(let i=0;i<m;i++)for(let d=-1;d<=1;d+=2){
      for(let p=t[i]+d;p>=0&&p<=n-length[i];p+=d){
        if(grid[base[i]+stride[i]*(d===1?p+length[i]-1:p)])break;
        const k=code+(p-t[i])*power[i];
        if(seen.has(k))continue;
        if(queue.length>=maxVisited)return fail(true,queue.length);
        seen.add(k);const next=new Uint8Array(t);next[i]=p;
        queue.push(next);parents.push(head);actions.push(i)
      }
    }
  }
  return fail(false,queue.length)
}
function verifySolutionPath(a,n,path){
  const bad=error=>({valid:false,reachedExit:false,error});
  if(!validateBoard(a,n).valid||!Array.isArray(path))return bad('input');
  const b=copy(a);
  for(const step of path){
    const v=b.find(t=>t.id===step.vehicleId);
    if(!v||v.r!==step.fromR||v.c!==step.fromC)return bad('origin');
    const check=validateMove(b,n,v.id,step.toR,step.toC);
    if(!check.legal)return bad(check.reason);
    v.r=step.toR;v.c=step.toC
  }
  const reachedExit=b.find(v=>v.id==='I').c===n-2;
  return reachedExit?{valid:true,reachedExit}:bad('exit')
}
function estimateBlockingDepth(a,n,path){
  // Follow the earlier moves that vacated each required cell.
  const cleared=new Map(),b=copy(a);
  let depth=0;
  for(const step of path){
    const v=b.find(t=>t.id===step.vehicleId),h=v.orient==='H',start=pos(v),end=h?step.toC:step.toR;
    const cell=p=>h?v.r*n+p:p*n+v.c;
    let need=0;
    for(let p=Math.min(start,end);p<Math.max(start,end)+v.len;p++){
      if(p<start||p>=start+v.len)need=Math.max(need,cleared.get(cell(p))||0)
    }
    if(v.id==='I')depth=Math.max(depth,need);
    for(let i=start;i<start+v.len;i++)if(i<end||i>=end+v.len)cleared.set(cell(i),need+1);
    v.r=step.toR;v.c=step.toC
  }
  return depth
}

// GENERATOR
function random32(seed){
  return ()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
}
function inspectLevel(a,n){
  const sol=solveBoard(a,n,{maxVisited:30000});
  if(!sol.solvable||sol.hitLimit||!verifySolutionPath(a,n,sol.path).valid)return null;
  return {vehicles:a,size:n,optimalMoves:sol.optimalMoves,blockingDepth:estimateBlockingDepth(a,n,sol.path),canonicalKey:keyFor(a,n),decoys:a.length-new Set(sol.path.map(m=>m.vehicleId)).size}
}
function generateValidatedLevel(mode,seed,existingKeys=new Set()){
  const search=candidates(mode,seed,existingKeys);
  for(;;){const s=search.next();if(s.done)return s.value}
}
function* candidates(mode,seed,existingKeys){
  const cfg=MODES[mode],n=cfg.size,hard=mode==='hard',easy=mode==='easy',rand=random32(seed);
  const pick=(lo,hi)=>lo+Math.floor(rand()*(hi-lo+1));
  const tryBoard=a=>{
    if(!validateBoard(a,n).valid||existingKeys.has(keyFor(a,n)))return null;
    if(!a.some(v=>v.orient==='V'&&v.c>a[0].c+1&&v.r<=2&&v.r+v.len>2))return null;
    const result=inspectLevel(a,n);
    if(!result||result.optimalMoves<cfg.moves[0]||result.optimalMoves>cfg.moves[1]||
      (hard&&(result.decoys<1||result.decoys>2||result.blockingDepth<2||result.blockingDepth>3))||
      (easy&&result.blockingDepth>2))return null;
    return result
  };
  for(let attempt=0;attempt<800;attempt++){
    yield;
    const count=pick(...cfg.count),a=[car('I','H',2,2,pick(0,hard?1:n-3))];
    const pool={V:['P','G','C','R','D','K','M','A'],H:['O','T','F','R','D','K','M','A']};
    const grid=new Uint8Array(n*n);
    grid[2*n+a[0].c]=grid[2*n+a[0].c+1]=1;
    const blocks=pick(1,Math.min(n-2-a[0].c,easy?2:hard?3:2));
    for(let j=0;j<95&&a.length<count;j++){
      const direct=a.length<=blocks&&j<30,vertical=direct||rand()<.46,o=vertical?'V':'H';
      const longId=vertical?'B':'F';
      const len=!easy&&!a.some(v=>v.id===longId)&&(rand()<(hard?.48:.23)||hard&&a.length===count-1&&!a.some(v=>v.len===3))?3:2;
      const r=direct?pick(3-len,2):pick(0,n-(vertical?len:1)),c=direct?pick(a[0].c+2,n-1):pick(0,n-(vertical?1:len));
      if(!vertical&&r===2)continue;
      const p=r*n+c,s=vertical?n:1;
      if(grid[p]||grid[p+s]||len===3&&grid[p+s*2])continue;
      const options=pool[o].filter(id=>!a.some(v=>v.id===id));
      const id=len===3?longId:options[pick(0,Math.min(2,options.length-1))];
      if(!id)continue;
      a.push(car(id,o,len,r,c));
      for(let k=0;k<len;k++)grid[p+k*s]=1
    }
    if(a.length!==count||hard&&!a.some(v=>v.len===3))continue;
    const result=tryBoard(a);if(result)return result
  }
  // Perturb known solutions by legal moves, re-solving before use.
  const samples=[...presets[mode].map(q=>q.vehicles),...starters[mode].filter(Boolean).map(unpack)];
  if(!samples.length)samples.push(unpack(starters.hard[3]));
  for(let k=0;k<180;k++){
    yield;
    const a=copy(samples[pick(0,samples.length-1)]);
    for(let j=0;j<=k%6;j++){
      const v=a[pick(0,a.length-1)],b=getDragBounds(a,n,v.id);
      v[v.orient==='H'?'c':'r']=pick(b.minCoord,b.maxCoord)
    }
    const result=tryBoard(a);if(result)return result
  }
  return yield* candidates(mode,(seed+941)>>>0,existingKeys)
}
function initPresets(){
  for(const [mode,cfg] of Object.entries(MODES)){
    const keys=new Set();
    for(let j=0;j<cfg.presets;j++){
      const list=starters[mode][j];
      const q=list?inspectLevel(unpack(list),cfg.size):generateValidatedLevel(mode,{easy:[0,0,0,0,21,28,57,4],normal:[56,12,33,75,23,30,52,70],hard:[12,59,177,0,204,478,52,209,410,98]}[mode][j],keys);
      keys.add(q.canonicalKey);presets[mode].push(q)
    }
  }
}

// AUDIO — small original bell phrases and tactile feedback.
let audio,sound=true;
function unlock(){
  try{
    if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
}
function tone(hz,d=.17,g=.065,wait=0,end=hz,type='sine'){
  if(!audio||!sound)return;
  const t=audio.currentTime+wait,o=audio.createOscillator(),volume=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
  volume.gain.setValueAtTime(.0001,t);volume.gain.exponentialRampToValueAtTime(g,t+.009);
  volume.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(volume).connect(audio.destination);o.start(t);o.stop(t+d+.01)
}
function bells(notes,pace=.12){
  notes.forEach((hz,i)=>{tone(hz,.57,.084,i*pace);tone(hz*2.01,.22,.014,i*pace)})
}
function swoosh(){
  if(!audio||!sound)return;
  const len=audio.sampleRate*.14|0,b=audio.createBuffer(1,len,audio.sampleRate),d=b.getChannelData(0);
  let z=0;for(let i=0;i<len;i++){z=z*.86+.14*(Math.random()*2-1);d[i]=z*.106*Math.sin(Math.PI*i/len)}
  const src=audio.createBufferSource();src.buffer=b;src.connect(audio.destination);src.start()
}
function snap(){tone(430,.2,.084,0,385);tone(1000,.085,.022)}
function thud(){tone(205,.2,.09,0,89);tone(340,.12,.034,0,140)}

// RENDERER
const $=id=>document.getElementById(id),svg=$('world'),ink='#49667b',white='#fffdf1',W=708,X=446,Y=96;
const rect=(x,y,w,h,r,f,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const circ=(x,y,r,f,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const oval=(x,y,w,h,f)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}"/>`;
const path=(d,f,extra='')=>`<path d="${d}" fill="${f}" ${extra}/>`;
const line=(d,f,w,extra='')=>path(d,'none',`stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const group=(tr,s,attrs='')=>`<g transform="${tr}" ${attrs}>${s}</g>`;
const at=(x,y,s=1,a=0)=>`translate(${x} ${y}) rotate(${a}) scale(${s})`;
const use=(name,x=0,y=0,s=1,a=0)=>`<use href="#${name}" transform="${at(x,y,s,a)}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tint=(name,a,b)=>`<linearGradient id="${name}" x2=".3" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const url=id=>'url(#'+id+')';
const set=(e,t)=>e.setAttribute('transform',t);
let n=6,S=W/n,mode='hard',current,number=4,vehicles=[],historyMoves=[],drag=null,press=null;
let won=false,busy=false,epoch=0,view,tip=null;
const colors={
  O:['#ffb762','#fb8749'],P:['#8fcfff','#4489c7'],G:['#a7eac9','#60c6a6'],T:['#dec8f3','#a58cd4'],
  B:['#ffdd72','#ffb832'],F:['#ff8472','#e45350'],I:['#fff5c9','#ffa7b4'],C:['#85e7e5','#30b5bf'],
  R:['#ffb4ce','#df6398'],D:['#fff2aa','#f3bf68'],K:['#a9c9e4','#608cad'],M:['#a8df94','#54b796'],A:['#9dbefa','#617fd0']
};
$('defs').insertAdjacentHTML('beforeend',Object.entries(colors).map(([k,[a,b]])=>tint('body'+k,a,b)).join('')+
  tint('leaves','#86d1a8','#4caa91')+tint('crown','#70c8a0','#409989')+tint('whitepaint','#fff','#cfe4ed'));
function egg(tag,s,x,y,scale=1,angle=0){
  return group(at(x,y,scale,angle),'<g>'+s+'</g>',`data-egg="${tag}"`)
}
function bush(x,y,s){
  const parts=[[-35,9,23],[-28,-13,23],[-6,-27,23],[17,-23,22],[33,-7,22],[36,13,18],[18,22,20],[-6,22,22],[-24,17,21],[0,0,36]];
  const body=f=>parts.map(([u,v,r])=>circ(u,v,r,f)).join('');
  return egg('bush',oval(6,37,55,19,'#508e7747')+body('#469d8a')+group(at(-5,-6,.92),body('#68bc98'))+
  [[-23,-21,-42],[3,-29,-16],[22,-10,47],[-4,5,-55],[10,12,64]].map(([u,v,a])=>group(at(u,v,1,a),oval(0,0,3.4,7.7,'#96d5a4'))).join(''),x,y,s)
}
function tree(x,y,s,round=false){
  const trunk='#466e78';
  let art=oval(6,0,33,11,'#4e8c7352');
  if(!round){
    const d='M0-220C-29-220-42-193-34-171Q-59-151-47-118C-71-77-41-35 0-35C47-35 68-76 48-116Q60-144 34-172C43-200 25-220 0-220';
    art+=path(d,'#45988a')+group(at(-6,-6,.97),path(d,url('leaves')))+
    line('M-1 0V-167M-1-58L-34-91M-1-90L25-116M-1-120L-23-142',trunk,5.6)+rect(-5,-57,9,59,4,trunk)
  }else{
    art+=circ(22,-107,53,'#448f83')+circ(-37,-113,46,'#4aa68e')+circ(48,-74,33,'#369483')+
      line('M0 0V-141M0-40L52-85M0-63L-48-107M0-97L34-128',trunk,7)+rect(-6,-70,12,71,4,trunk)+
      path('M-85-106A48 48 0 0 1 11-106Z','#75c79e')+path('M13-76A35 35 0 0 1 83-76Z','#6ec29a')+
      path('M-53-138A54 54 0 0 1 55-138Z',url('leaves'))+line('M-33-160Q-28-172-16-174M-70-122L-63-129','#a4dbb1',8)
  }
  return egg('tree',art,x,y,s)
}
function bench(x,y,s,angle){
  let b=rect(-48,18,108,24,6,'#55897043');
  for(const u of [-41,41])b+=rect(u-3,-24,6,57,2,'#557a80')+rect(u+2,7,6,34,2,'#52747b');
  b+=rect(-52,10,109,15,2,'#d5ab7d');
  for(let j=0;j<5;j++)b+=rect(-53+(j>1?j-1:0),[-21,-10,4,11,18][j],106,j<2?9:6,2,j%2?'#ffe9bc':'#fff0cb');
  b+=line('M-50-19H50M-48 5H51','#fff9de',2);
  return egg('bench',b,x,y,s,angle)
}
function flower(x,y,s){
  return group(at(x,y,s),oval(1,5,10,8,'#5e996230')+repeat(8,i=>group('rotate('+i*45+')',oval(0,-6.6,3.1,4.9,'#fffef0')))+circ(0,0,4.5,'#ffce62'))
}
function park(){
  const {l,r,t,b,h}=view;
  let lawn=rect(l-100,t-100,r-l+200,b-t+200,0,url('lawn'))+
    path(`M${l-100} 222 Q135 279 160 147 T360 42 Q418 4 403 ${t-120} H${r-340} Q${r-318} 82 ${r-200} 99 T${r+80} 230 V${b-180} Q${r-84} 709 ${r-116} 794 T1248 ${b+100} H389 Q417 803 254 795 T${l-100} 692Z`,'#c0dfa8')+
    oval(790,430,679,570,'#c7e2a941');

  let left=bush(79,271,.98)+bush(132,310,.55)+bush(38,364,.63)+bench(262,250,1,-26)+
    tree(89,737,.99)+tree(214,854,.92,true)+bush(23,856,1.55)+bush(100,902,.97);
  let right=bench(1468,171,1,26)+bush(1543,247,.62)+tree(1515,849,.87)+bench(1374,774,1,-26)+bush(1276,878,.96)+bush(1346,902,.63);
  const details=[[127,399,1],[171,657,.76],[339,647,1],[305,845,1],[354,193,.79],[344,329,.85],[1333,203,1],[1379,254,.83],[1274,720,1],[1393,678,.8],[1455,858,.88],[217,471,.6]];
  let decor=details.map(a=>flower(...a)).join('');
  for(const [x,y,s] of [[312,370,1],[214,485,.94],[80,454,.68],[261,586,.65],[363,760,.85],[1229,230,1],[1457,275,.65],[1497,349,1],[1519,605,.92],[1244,654,.86],[1543,687,.57],[1178,859,.59],[190,348,.55]]){
    decor+=group(at(x,y,s),line('M-8 0L-13-10M0-2L1-16M8 0L13-9','#8cc082',3.8,'opacity=".66"'))
  }
  const q=clamp((X-l-10)/422,.33,1.06);
  if(q<.94){
    // Keep the park silhouettes round in a narrow margin.
    left=bush(73,294,1.0)+bush(143,328,.57)+bench(254,253,.98,-26)+
      tree(102,749,1.04)+tree(245,845,.89,true)+bush(59,881,1.65);
    right=bench(1438,218,1,26)+bush(1534,268,.68)+tree(1498,829,1)+
      bench(1328,758,.92,-26)+bush(1310,890,1.15);
    const sm=q<.53?.65:.86;
    const unwarp=art=>art.replace(/<g transform="translate\(([-.0-9]+) ([-.0-9]+)\) rotate\(([-.0-9]+)\) scale\(([-.0-9]+)\)" data-egg/g,
       (_,x,y,a,s)=>`<g transform="translate(${x} ${y}) scale(1 ${q**sm}) rotate(${a}) scale(${s})" data-egg`);
    left=unwarp(left);right=unwarp(right);
    if(h>1250){
      decor+=tree(445,Math.min(49,t+360),.8,true)+bush(523,Math.min(47,t+360),.82)+
        bench(1074,Math.min(11,t+330),1,23)+tree(1112,b-66,1.17)+
        tree(946,b-37,1.1,true)+bench(523,b-167,1.2,-24)+bush(395,b-57,1.33)+bush(461,b-33,.78);
    }
  }
  $('park').innerHTML=lawn+decor+group(`translate(${X-435*q-8} 0) scale(${q} 1)`,left)+group(`translate(${1158-1158*q} 0) scale(${q} 1)`,right);
}
function board(){
  const cy=Y+2.5*S,y1=cy-S/2-4,y2=cy+S/2+4,end=view.r+100;
  const curb='#eef3f4',edge=X+W;
  let lot=rect(X-5,Y-3,W+24,W+24,32,'#3c776344')+
    rect(X-12,Y-12,W+24,W+24,32,curb)+rect(X,Y,W,W,21,url('lot'))+
    path('M446 143V116Q446 96 466 96H1134Q1154 96 1154 117Q1150 104 1134 104H470Q454 104 454 124V783Q446 773 446 756Z','#49647c87');
  let lanes='';
  for(let i=1;i<n;i++){
    lanes+=`M${X+i*S} ${Y+5}v698M${X+5} ${Y+i*S}h698`
  }
  lot+=line(lanes,'#e8efe9',4.2,'stroke-dasharray="14 15.5" opacity=".66"');
  lot+=path(`M${edge} ${y1-12}q0 12 12 12H${end}V${y2}H${edge+12}q-12 0-12 12Z`,url('road'))+
    line(`M${edge+6} ${y1-18}q0 12 12 12H${end}M${edge+6} ${y2+18}q0-12 12-12H${end}`,curb,12)+
    line(`M1170 ${y1+2}H${end}M1170 ${y2-2}H${end}`,'#e3d6b7',4);
  $('asphalt').innerHTML=lot;
  const awning=(x,y,flip)=>{
    const colors=['#89dfc4','#ff97ad','#fff1d2','#ff97ad','#99e5ce','#ffa1b1','#fff2d6','#ff9cb3'];
    let a=flip===1?rect(6,-44,166,47,6,'#46887341')+rect(6,-55,6,55,3,ink)+rect(145,-55,6,55,3,ink):rect(6,-91,166,53,6,'#46887341');
    a+=repeat(8,i=>group(at(i*19.5,0),path(`M${(4-i)*.85}-75h18.9L20-33H0Z`,colors[i])+path('M0-33H20V-29A10 10 0 0 1 0-29Z',colors[i])+path('M0-33H20V-29A10 10 0 0 1 0-29Z','#98536824')));
    a+=line('M5-74H151','#fff7e75c',3);
    return group(`translate(${x} ${y}) scale(1 ${flip})`,a)
  };
  const stream=repeat(6,i=>{
    const t=(i+.5)/6;
    return group(at(193*t,66*t*(1-t),1,18-36*t),path('M-12 1L0 23 12 1Z',['#ff91a3','#6ed4bb','#ffc568'][i%3]))
  })+line('M0 0Q96 34 193 0','#688796',2.3);
  const sign=oval(0,34,24,8,'#54896250')+rect(-4,-28,8,63,3,'#9db0b4')+
    path('M-28-6H18V-15L40 1 18 17V10H-28Z','#f2d8aa')+path('M-28-10H18V-19L40-3 18 13V6H-28Z','#fff9e1')+use('cone',0,-48,.96);
  const available=view.r-1164,k=clamp(available/335,.46,1);
  $('gate').innerHTML=group(`translate(1164 ${cy}) scale(${k})`,
    awning(28,-(S/2+9)/k,1)+awning(28,(S/2+14)/k-17,-1)+
    group(at(9,-(S/2+7)/k),'<g id="pennants">'+stream+'</g>')+
    egg('cone',sign,252,(S/2+7)/k+76))+
    group(at(1154+Math.min(available*.5,209),cy,clamp(k,.6,1)),repeat(3,i=>line(`M${-52+i*39}-21l22 21-22 21`,'#eab673',12,'opacity="'+(.47+.16*i)+'"')));
}

// All vehicles are built in local coordinates with the front to the right.
const carName={I:'冰淇淋車',P:'警車',B:'校車',F:'消防車',G:'薄荷綠小車',T:'紫色轎車',O:'橘色小車',C:'青色小車',R:'粉紅小車',K:'露營車',D:'奶油色小車',M:'綠色小車',A:'藍色小車'};
function compact(id){
  const f=url('body'+id),police=id==='P',top=police?url('whitepaint'):f;
  let s=rect(-91,-32,190,77,26,'#334f6754')+rect(-88,-29,191,78,24,'#42597429');
  for(const x of [-57,52])for(const y of [-41,27])s+=rect(x-15,y,31,14,7,'#334d60');
  s+=rect(-94,-36,188,74,23,'#3e596b')+rect(-94,-38,188,73,23,f)+
    path('M-89-8Q-92-34-68-35H65Q87-35 89-13Q83-31 64-31H-65Q-85-31-89-8','#ffffff66')+
    path('M-91 15 Q-86 28-65 29H70Q86 29 92 13Q89 35 69 35H-70Q-87 35-91 15','#48597933')+
    line('M-79-28Q-69-4-79 24M81-26L53-17M81 24L53 16','#74456333',1.9);
  if(police)s+=rect(-56,-36,112,70,7,top);
  const glass=url('window');
  s+=path('M-62-22Q-64-27-58-29L-42-23Q-35-1-42 22L-60 28Q-70 12-62-22Z',glass)+
    path('M42-23L60-29Q75-2 60 28L42 22Q49 0 42-23Z',glass)+
    path('M-58-27L-43-22L-42-11L-65 10Q-65-13-58-27M44-21L59-27Q64-18 64-10L46 6Z','#ffffff24')+
    rect(-42,-24,85,48,13,top)+path('M-40-3Q-41-22-26-22H26Q34-22 39-16L-27-18Q-38-18-40-3','#ffffff63');
  for(const dir of [-1,1]){
    s+=group('scale(1 '+dir+')',
      path('M-51 30L-36 24H-9V31H-49Z',glass)+path('M-5 31V24H35L49 30Z',glass)+
      path('M33 29L41 29L43 42Q34 42 33 29',police?ink:colors[id][1])+
      path('M74 30Q76 23 89 15Q87 29 74 30Z','#fff6d6')+
      line('M-86 17L-81 25','#fd7662',4))
  }
  if(id==='T'||id==='K')s+=rect(-11,-17,25,34,7,glass)+rect(-8,-15,19,29,6,'#776e99');
  if(id==='G'||id==='C')s+=line('M83-12Q86-3 83 12','#435f6f',3.5);
  if(police)s+=rect(-7,-25,16,51,7,'#2c4e6b44')+rect(-8,-24,13,48,5,'#f0f3ed')+rect(-8,-24,13,19,4,'#428dd7')+rect(-8,5,13,19,4,'#ff6259')+line('M-5-19V20','#ffffff76',3)+lights(0);
  return s
}
function lights(x){
  return group(at(x,0),'<g class="blink" opacity="0">'+circ(0,-17,18,'#a4ecffb8')+circ(0,-16,9,'white')+circ(0,17,18,'#ff9689be')+circ(0,16,9,'#fff1da')+'</g>')
}
function truck(id,len){
  const L=len===3?161:101,f=url('body'+id),bus=id==='B';
  let s=rect(-L+6,-34,2*L,83,11,'#354f694d')+rect(-L+11,-29,2*L,83,10,'#3b576e38');
  for(const x of [-L+34,L-37,...(!bus&&len===3?[-9]:[])])for(const side of [-1,1]){
    s+=oval(x,side*38,17,6,'#334b61')+oval(x,side*40,9,2.7,'#90a5b4')
  }
  s+=rect(-L,-39,2*L,79,11,'#405b73')+rect(-L,-41,2*L,78,10,f);
  if(bus){
    const num=len===3?7:4,delta=(2*L-60)/num;
    for(const j of [-1,1])s+=group('scale(1 '+j+')',
      repeat(num,i=>rect(-L+20+i*delta,29,delta-4,6,1.5,url('window')))+
      rect(-L+3,17,7,14,2,'#dc6749')+rect(L-11,18,7,12,3,white)+
      path(`M${L-44} 32h9l-3 13q-7-4-6-13`,ink));
    s+=rect(-L+4,-13,6,26,1,ink)+rect(-L+17,-26,2*L-66,51,6,'#ffd964')+
      line(`M${-L+24}-23H${L-56}`,'#ffe994',3)+
      path(`M${L-52}-31Q${L-36}-38 ${L-39} 31L${L-46} 33Q${L-41} 0 ${L-52}-31Z`,url('window'))+
      line(`M${L-32}-26L${L-16}-30V29`,'#ffe292',3);
    for(let i of [-1,1]){
      const x=i*(L-82)-15;
      s+=rect(x-12,-14,28,28,4,'#eeb044')+rect(x-14,-16,28,28,4,'#ffe590')+rect(x-11,-13,24,24,3,'#ffcf54')
    }
  }else{
    s+=rect(-L,-41,2*L-83,78,5,f)+rect(L-74,-41,74,78,11,f)+rect(L-81,-38,6,76,2,'#ae4945');
    for(const j of [-1,1])s+=group('scale(1 '+j+')',
      rect(-L+6,28,2*L-96,5,1,'#ffccc0')+rect(L-66,30,46,5,2,ink)+rect(L-13,24,8,7,3,white)+
      path(`M${L-20} 2l13 1v20l-15 3Z`,url('window')));
    s+=rect(L-42,-25,12,50,5,'#b64049')+rect(L-40,-24,8,47,3,'#ff9586')+rect(L-41,-7,10,14,1,'#fff8de')+lights(L-36);
    const end=L-52;
    s+=rect(-L+15,-13,2*L-63,32,3,'#a14d4a65')+
      rect(-L+21,-21,29,41,3,'#b4c4d2')+(len===3?rect(-26,-21,29,41,3,'#b4c4d2'):'')+
      repeat(len===3?18:10,i=>rect(-L+20+i*14,-13,4,26,1,'#fff9ed'))+
      rect(-L+12,-16,2*L-64,5,1,'#fff9ed')+rect(-L+12,10,2*L-64,5,1,'#fff9ed')
  }
  return s
}
function heroArt(){
  let s=rect(-87,-32,187,85,10,'#354d6944')+rect(-83,-29,187,87,10,'#37536a33')+
    rect(-97,-31,12,48,2,'#ff99af')+rect(-97,-21,12,10,0,white)+rect(-97,-2,12,10,0,white)+
    rect(-92,-38,181,85,8,'#bfd3db')+rect(-90,-43,177,84,5,url('pink'))+
    path('M40-43L77-36Q89-34 89-22V23Q89 35 78 35H40Z',url('cream'))+
    rect(69,-24,19,12,1,'#ff9db0')+rect(69,2,19,12,1,'#ff9db0')+
    rect(-89,-47,132,65,5,'#e2af80')+rect(-90,-49,132,64,5,url('cream'))+
    rect(-85,-45,122,54,3,'#fff6dc')+rect(-85,19,88,17,4,'#c04f6c66')+
    repeat(9,i=>rect(-84+9*i,18,9,15,2,i%2?'#fff8e5':'#ff91aa'))+
    rect(10,16,30,16,2,'#ffdfaf')+rect(13,18,24,11,2,url('window'))+
    path('M44-41L62-34V-11L44-18ZM44-13L62-6V23L44 14ZM43 18L59 29H43Z',url('window'))+
    path('M46-38L58-33L46-24ZM46-10L59-5L46 5Z','#ffffff35')+
    rect(86,-28,5,11,2,white)+rect(86,16,5,11,2,white)+line('M50-38V-49','#58748a',4);
  for(const x of [-52,56])s+=oval(x,42,15,7,'#3e5268')+oval(x,42,7,3,'#a4b5be');
  return s+group(at(-25,-15,.93,66),'<g class="swirl">'+oval(5,3,23,44,'#cd8f6547')+use('cone')+'</g>')
}
const artFor=v=>v.id==='I'?heroArt():['F','B'].includes(v.id)?truck(v.id,v.len):compact(v.id);
const center=(v,p=pos(v))=>v.orient==='H'?[X+(p+v.len/2)*S,Y+(v.r+.5)*S]:[X+(v.c+.5)*S,Y+(p+v.len/2)*S];
const carTransform=(v,p)=>at(...center(v,p),S/118,v.orient==='H'?0:-90);
function renderCars(){
  $('cars').innerHTML=vehicles.map(v=>{
    const w=v.len*59;
    return group(carTransform(v),rect(-w,-59,2*w,118,9,'transparent','class="hit"')+'<g class="chassis">'+artFor(v)+'</g>',
      `id="car${v.id}" data-id="${v.id}" class="vehicle" tabindex="0" role="button" aria-label="${carName[v.id]}，${v.orient==='H'?'左右':'上下'}移動"`)
  }).join('');
  showLane()
}
function showLane(){
  $('lane').style.visibility='';
  const ice=vehicles.find(v=>v.id==='I'),clear=getDragBounds(vehicles,n,'I').maxCoord===n-2;
  $('lane').innerHTML=!won&&clear?repeat(n-ice.c-2,i=>group(at(X+(ice.c+2.5+i)*S,Y+2.5*S),'<g class="invite">'+line('M-21-17L-4 0-21 17M5-17L22 0 5 17','#fff3ae',10)+'</g>')):''
}

const icons={
  sound:path('M-22-7H-13L-1-17Q3-20 3-15V15Q3 20-1 17L-13 7H-22Q-24 7-24 4V-4Q-24-7-22-7',ink)+line('M10-8Q17 0 10 8M16-15Q30 0 16 15',ink,4.6),
  mute:path('M-21-7H-13L-1-17Q3-20 3-15V15Q3 20-1 17L-13 7H-21Z',ink)+line('M10-7L23 7M10 7L23-7',ink,4.6),
  hint:path('M-8 10C-8 3-17 0-17-8A17 17 0 1 1 17-8C17 0 8 3 8 10Z',ink)+line('M-6 15H6M-3 21H3',ink,4.4)+line('M-10-8Q-9-16-3-17',white,2.8),
  undo:line('M-15-8H5C25-8 25 17 5 17H-6M-5-19L-17-8-5 3',ink,6.4),
  reset:line('M-7-16A18 18 0 1 1-18 3',ink,5.8)+path('M-14-15L2-27V-4Z',ink),
  help:line('M-12-10C-11-24 13-24 12-9C11-1 0-2 0 7',ink,7.4)+circ(0,18,4.2,ink),
  dice:group('rotate(12)',rect(-20,-20,40,40,9,ink)+[[-10,-10],[10,-10],[0,0],[-10,10],[10,10]].map(([x,y])=>circ(x,y,3.4,white)).join('')),
  car:path('M-28 8V-1Q-28-5-23-6L-15-16Q-13-18-8-18H6Q12-18 20-6Q30-4 30 2V8H-28',ink)+
    path('M-18-6L-12-15H-4V-6ZM0-15H7Q10-15 15-6H0Z','#eafaee')+
    [-17,18].map(x=>circ(x,8,8.5,ink,'stroke="#eafaee" stroke-width="2"')+circ(x,8,3,'#eafaee')).join(''),
  next:line('M-20 0H20M4-16L20 0 4 16',white,8)
};
const labels={sound:'音效',hint:'提示下一步',undo:'退回一步',reset:'長按 0.8 秒重來',help:'玩法說明',dice:'隨機新題',index:'換下一題',next:'再玩一題'};
function glass(w,h=62){
  return rect(-w/2,-h/2,w,h,h/2,url('glass'),'stroke="#ffffff" stroke-opacity=".9" stroke-width="3.5" class="glass" filter="url(#float)"')
}
function button(key,x,y,w,art,label=labels[key],base=true){
  return group(at(x,y),rect(-w/2-10,-41,w+20,82,22,'transparent')+'<g class="face">'+(base?glass(w):'')+art+'</g>',
   `role="button" tabindex="0" aria-label="${label}" data-action="${key}" id="btn-${key}"`)
}
function stars(num,step=20,scale=.43){
  return repeat(num,i=>use('star',(i-(num-1)/2)*step,0,scale))
}
function digit(id,x,val){
  return `<text id="${id}" x="${x}" y="15" text-anchor="middle" font-family="ui-rounded,Arial Rounded MT Bold,Trebuchet MS,Arial,sans-serif" font-size="42" font-weight="bold" fill="${ink}">${val}</text>`
}
const numStr=()=>String(number).padStart(2,'0');
function hud(){
  const {l,r,t,h,w}=view;
  const wide=w>=1150&&h<1000,small=w<1440;
  const k=wide?Math.min(1.03,(X-30-l)/346):Math.min(1.22,w/792);
  const margin=wide?Math.min(50,(X-l)*.106):22;
  const y=t+(wide?79:68)*k;
  const rk=wide?Math.min(small?Math.max(k,.79):1.04,(r-margin-1176)/(small?226:390)):k;
  let levels=glass(234,61);
  Object.entries(MODES).forEach(([key,cfg],i)=>{
    const active=mode===key;
    levels+=button(key,-76+76*i,0,67,
      (active?rect(-36,-26,72,52,25,'#509c87')+rect(-34,-24,68,47,23,'#69b59c'):'')+
      group(at(0,-10),repeat(3,j=>repeat(3,u=>rect(j*8-11,u*8-10,6.5,6.5,1.7,active?white:'#638176'))))+
      group(at(0,12),stars(i+1,16,.35)),cfg.label+'，'+cfg.size+' 乘 '+cfg.size,false)
  });
  const lgroup=button('index',72,0,144,use('star',-33,-2,.92)+digit('num',24,numStr()))+
    group(at(235,0),glass(142)+group(at(-30,0,.89),icons.car)+digit('count',29,historyMoves.length))+
    group(at(116,82),levels)+button('dice',275,82,62,group(at(0,0,.84),icons.dice));
  let rgroup='';
  for(const [i,key] of ['sound','hint','undo','reset','help'].entries()){
    const shift=wide&&small&&i>2;
    rgroup+=button(key,-31-(shift?4-i:(wide&&small?2:4)-i)*82,shift?82:0,62,
      group(at(0,0,key==='sound'?.82:.86),icons[key==='sound'&&!sound?'mute':key])+
      (key==='reset'?circ(0,0,32,'none','id="ring" stroke="#ffb45d" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" opacity="0" transform="rotate(-90)"'):''))
  }
  $('hud').innerHTML=group(at(l+margin,y,k),lgroup)+group(at(r-margin,y,rk),rgroup);
  $('btn-sound').setAttribute('aria-pressed',sound);
  for(const key in MODES)$('btn-'+key).setAttribute('aria-pressed',key===mode);
  updateCount()
}
function updateCount(){
  const counter=$('count');
  counter.textContent=historyMoves.length;counter.setAttribute('font-size',historyMoves.length>99?27:historyMoves.length>9?37:42);
  $('num').setAttribute('font-size',number>=100?30:42);
  $('btn-undo').setAttribute('opacity',historyMoves.length&&!won?1:.66);
  $('btn-undo').setAttribute('aria-disabled',!historyMoves.length||won)
}
function helpContent(){
  const pic=(w,h,s)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  const arrows=line('M15 52H215M27 40L15 52 27 64M203 40L215 52 203 64','#509c87',7);
  $('guide').innerHTML='<div>'+pic(230,100,arrows+group(at(115,52,.65),compact('O')))+'順著車身滑，拖幾格都算 1 步。</div><div>'+
    pic(230,100,group(at(72,50,.62),heroArt())+line('M149 50H197M181 34L197 50 181 66','#509c87',7)+group(at(217,50,.45),use('cone')))+'讓出車道，把冰淇淋車往右推。</div>';
  $('tools').innerHTML=[['hint','看下一步怎麼移'],['undo','退回上一步'],['dice','隨機換一題'],['reset','長按 0.8 秒重來'],['index','點星星編號換下一題'],['sound','開啟或關閉音效']].map(([key,msg])=>'<div>'+pic(56,56,group(at(28,28),key==='index'?use('star'):icons[key]))+msg+'</div>').join('');
  $('tiers').innerHTML=Object.entries(MODES).map(([key,cfg],i)=>`<button data-mode="${key}" aria-pressed="${mode===key}">${pic(94,23,group(at(47,10),stars(i+1)))}${cfg.label}</button>`).join('');
}
$('tiers').onclick=e=>{
  const key=e.target.closest('button')?.dataset.mode;
  if(key){$('help').close();action(key)}
};
$('help').onclick=e=>{if(e.target===$('help')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
function showHint(){
  const q=solveBoard(vehicles,n),m=q.nextMove;
  if(!m)return;
  tip=m;const v=vehicles.find(v=>v.id===m.vehicleId),h=v.orient==='H',p=h?m.toC:m.toR,d=Math.sign(p-pos(v));
  const [x,y]=center(v),[tx,ty]=center(v,p);
  const w=v.len*S,angle=h?0:90;
  const end=(Math.abs(p-pos(v))+.5*(v.len-1))*S;
  const mark=rect(-w/2+5,-S/2+5,w-10,S-10,18,'#fff49322','stroke="#fff2a2" stroke-width="5" stroke-dasharray="12 9"');
  const arrow=`M0 0H${end}M${end-21}-21L${end} 0 ${end-21} 21`;
  $('advice').innerHTML=group(at(tx,ty,1,angle),mark)+
    group(at(x,y,1,angle),'<g class="hint">'+rect(-w/2+5,-S/2+5,w-10,S-10,22,'none','stroke="#ffec84" stroke-width="6" filter="url(#lit)"')+'</g>')+
    group(at(x,y,1,angle+(d<0?180:0)),line(arrow,'#b88236',20)+line(arrow,'#fff599',13),'filter="url(#lit)"');
  bells([830,1245])
}
function clearHint(){tip=null;$('advice').innerHTML=''}
function layout(){
  cancelInput();
  const width=svg.clientWidth,height=svg.clientHeight;
  const base=Math.min(width/1600,height/900);
  const ratio=width/height;
  const scale=ratio>=1.28?height/900:Math.min(width/1000,height/1110);
  const w=width/scale,h=height/scale,shift=h>=1000?Math.min(80,(h-765)/2):0;
  const l=800-w/2,t=450-h/2-shift;
  view={l,r:l+w,t,b:t+h,w,h};
  const root=`translate(800 450) scale(${scale/base}) translate(-800 ${shift-450})`;
  for(const id of ['park','asphalt','gate','lane','cars','advice','hud','particles','prize'])set($(id),root);
  park();board();hud();
  if(won){set($('carI'),carTransform(vehicles.find(v=>v.id==='I'),n+4));award()}
}

// INPUT — capture one pointer and keep all distances in scene units.
function point(e){
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  const local=p.matrixTransform(svg.getScreenCTM().inverse());
  return local.matrixTransform($('cars').transform.baseVal.consolidate().matrix.inverse())
}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function runFor(ms,draw,done){
  const start=performance.now(),token=epoch;
  function frame(t){
    if(token!==epoch)return;
    const u=clamp((t-start)/ms,0,1);draw(u);
    if(u<1)requestAnimationFrame(frame);else if(done)done()
  }
  requestAnimationFrame(frame)
}
function ring(value){
  const elem=$('ring');if(elem){elem.setAttribute('stroke-dashoffset',100*(1-value));elem.setAttribute('opacity',value>0?1:0)}
}
function cancelInput(){
  if(drag){set(drag.el,carTransform(drag.v));drag=null;showLane()}
  if(press){
    press.el.classList.remove('pressed');press=null;ring(0)
  }
}
function resetHold(item){
  let ticks=0;
  function tick(){
    if(press!==item||item.off)return;
    const u=Math.min(1,(performance.now()-item.time)/800);
    ring(u);
    if(u*4>=ticks){tone(560+ticks*90,.079,.031);ticks++}
    if(u<1)requestAnimationFrame(tick);
    else{cancelInput();loadLevel(current,number);bells([510,765])}
  }
  tick()
}
function startPointer(e){
  if(e.button!==0||press||drag||busy||$('help').open)return;
  const el=e.target.closest('[data-id],[data-action],[data-egg]');
  if(!el)return;
  e.preventDefault();unlock();
  const p=point(e),id=e.pointerId;
  svg.setPointerCapture(id);
  if(el.dataset.id){
    if(won)return;
    const v=vehicles.find(v=>v.id===el.dataset.id);
    drag={id,v,p,el,begin:performance.now(),...getDragBounds(vehicles,n,v.id),travel:0,target:pos(v),touched:false,frame:false};
  }else{
    press={id,p,el,time:performance.now(),travel:0};
    el.classList.add('pressed');
    if(el.dataset.action==='reset')resetHold(press)
  }
}
function movePointer(e){
  if(!drag&&!press)return;
  const p=point(e);
  if(press&&press.id===e.pointerId){
    const a=press;a.travel=Math.max(a.travel,distance(a.p,p));
    if(a.travel>36&&!a.off){
      a.off=true;a.el.classList.remove('pressed');if(a.el.dataset.action==='reset')ring(0)
    }
  }
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag,{v}=d;
  d.travel=Math.max(d.travel,distance(d.p,p));
  if(d.travel<6)return;
  const delta=v.orient==='H'?p.x-d.p.x:p.y-d.p.y;
  const raw=pos(v)+delta/S;
  d.target=clamp(raw,d.minCoord,d.maxCoord);
  if(!d.moving){
    if(tip)clearHint();d.moving=true;
    if(v.id==='I')$('lane').style.visibility='hidden';
  }
  if(!d.started&&Math.abs(d.target-pos(v))>.055){d.started=true;swoosh()}
  if(!d.touched&&Math.abs(raw-d.target)>.095){
    d.touched=true;thud();animateClass(d.el.querySelector('.chassis'),'bump')
  }
  if(!d.frame){
    d.frame=true;requestAnimationFrame(()=>{if(drag===d)set(d.el,carTransform(v,d.target));d.frame=false})
  }
}
function finishPointer(e){
  if(e.type!=='pointerup'){
    if((drag||press)?.id===e.pointerId)cancelInput();
    return
  }
  movePointer(e);
  if(press&&press.id===e.pointerId){
    const a=press;press=null;a.el.classList.remove('pressed');
    if(a.off)return;
    const elapsed=performance.now()-a.time,key=a.el.dataset.action;
    if(key==='reset'){
      if(elapsed>=800){loadLevel(current,number);return}
      const val=Math.max(.17,elapsed/800);runFor(210,u=>{if(!press)ring(val*(1-u))})
    }else if(key)action(key);
    else if(a.travel<6&&elapsed<550)eggTap(a.el,a.p);
    return
  }
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(d.travel<6){if(performance.now()-d.begin<550)carTap(d.el,d.v);return}
  const target=Math.round(d.target);
  if(target===pos(d.v)){settle(d.v,d.target,target,false);return}
  playMove(d.v,target,d.target)
}
svg.addEventListener('pointerdown',startPointer);
svg.addEventListener('pointermove',movePointer);
for(const evt of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(evt,finishPointer);
window.addEventListener('blur',cancelInput);
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('keydown',e=>{
  if(busy||press||drag||e.repeat)return;
  const el=e.target.closest('[data-action],[data-id]');if(!el)return;
  const enter=e.key==='Enter'||e.key===' ';
  if(!enter&&!e.key.startsWith('Arrow'))return;
  e.preventDefault();unlock();
  if(el.dataset.action){
    if(enter){
      if(el.dataset.action==='reset'){press={id:-1,el,time:performance.now()};resetHold(press)}
      else action(el.dataset.action)
    }
    return
  }
  if(won)return;
  const v=vehicles.find(q=>q.id===el.dataset.id);
  if(enter){carTap(el,v);return}
  const dir=v.orient==='H'?{ArrowLeft:-1,ArrowRight:1}:{ArrowUp:-1,ArrowDown:1};
  if(dir[e.key])playMove(v,pos(v)+dir[e.key],pos(v))
});
window.addEventListener('keyup',e=>{if(press?.id===-1)cancelInput()});

// EASTER_EGGS
function animateClass(el,name){
  if(!el)return;
  el.classList.remove(name);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    el.classList.add(name);el.addEventListener('animationend',()=>el.classList.remove(name),{once:true})
  }))
}
function carTap(el,v){
  if(v.id==='I'){bells([784,988,1318,1175],.115);animateClass(el.querySelector('.swirl'),'wiggle')}
  else if(['P','F'].includes(v.id)){
    animateClass(el.querySelector('.blink'),'siren');
    tone(655,.16,.056,0,888);tone(840,.19,.04,.14,612)
  }else{tone(420,.15,.055,0,550);animateClass(el.querySelector('.chassis'),'bump')}
}
function flutter(x,y,type){
  const big=type==='win',spark=type==='cone',count=big?66:12;
  const parts=[];
  const layer=document.createElementNS('http://www.w3.org/2000/svg','g');$('particles').append(layer);
  const palette=big?['#fff8d4','#ff889f','#ffd560','#85efd4','#b99bed']:spark?['#ffdf75','#fff8e5']:['#5aae81','#fffbea','#8cd579'];
  layer.innerHTML=repeat(count,i=>{
    const a=i/count*Math.PI*2,col=palette[i%palette.length];
    parts.push({a,s:Math.random()*.6+.55,dx:big?(Math.random()-.5)*1000:Math.cos(a)*74,dy:big?-210-Math.random()*410:Math.sin(a)*68});
    return '<g>'+(big?i%2?rect(-6,-10,12,20,3,col):circ(0,0,6,col):spark?path('M-9 0L-2-3 0-10 3-3 10 0 3 3 0 10-2 3Z',col):oval(0,0,4,10,col))+'</g>'
  });
  runFor(big?1900:800,u=>{
    parts.forEach(({a,s,dx,dy},i)=>{
      const v=big?u:1-(1-u)**3;
      set(layer.children[i],at(x+dx*v*s,y+dy*v*s+u*u*(big?1020:spark?0:78),s*(1-u**4),a*57+v*370))
    })
  },()=>layer.remove())
}
function eggTap(el,p){
  const cone=el.dataset.egg==='cone';
  animateClass(el.firstElementChild,cone?'wiggle':'tree');flutter(p.x,p.y,el.dataset.egg);
  if(cone)bells([988,1318]);else tone(640,.19,.042,0,1010)
}

// GAME
function straight(v,p){return v.orient==='H'?[v.r,p]:[p,v.c]}
function playMove(v,p,from){
  const [r,c]=straight(v,p);
  if(!validateMove(vehicles,n,v.id,r,c).legal){thud();return}
  historyMoves.push({id:v.id,old:pos(v)});
  v.r=r;v.c=c;clearHint();updateCount();settle(v,from,p,true)
}
function settle(v,start,end,changed){
  busy=true;
  runFor(85+Math.min(150,Math.abs(end-start)*68),u=>{
    set($('car'+v.id),carTransform(v,start+(end-start)*(1-(1-u)**3)))
  },()=>{
    busy=false;if(changed)snap();
    if(v.id==='I'&&v.c===n-2)celebrate();else showLane()
  })
}
function undo(){
  if(!historyMoves.length||won)return;
  const {id,old}=historyMoves.pop(),v=vehicles.find(v=>v.id===id),start=pos(v);
  [v.r,v.c]=straight(v,old);clearHint();updateCount();settle(v,start,old,true)
}
function celebrate(){
  won=true;busy=true;showLane();updateCount();
  $('pennants').classList.add('flag');bells([659,880,1109,988,1318,1760],.142);
  const v=vehicles.find(v=>v.id==='I'),distance=Math.max(2.5,(view.r-X-W)/S+2.2);
  runFor(1120,u=>set($('carI'),carTransform(v,n-2+distance*u*u*(2-u))),()=>{
    busy=false;award();$('pennants').classList.remove('flag')
  });
  flutter(800,480,'win')
}
function award(){
  const extra=historyMoves.length-current.optimalMoves,score=extra<=1?3:extra<=4?2:1;
  const starsArt=repeat(3,i=>group(at(-100+i*65,0,1.22),i<score?use('star'):circ(0,0,15,'#d1e2dc')));
  $('prize').innerHTML=group(at(800,450),'<g class="pop">'+button('next',0,0,326,glass(326,110)+starsArt+circ(104,0,40,'#56b397')+iconsAt(104,0,'next'),score+' 顆星，再玩一題',false)+'</g>')
}
function iconsAt(x,y,key){return group(at(x,y),icons[key])}
const recent={easy:new Set(),normal:new Set(),hard:new Set()},queues={easy:[],normal:[],hard:[]};
// Slice candidate generation across idle frames. A quick second tap can finish the pending search.
const pending={};
function prepare(m,immediate=false){
  if(queues[m].length)return;
  if(!pending[m]){
    const seed=(Math.random()*4294967296)>>>0;
    const exclude=new Set([...recent[m],...presets[m].map(q=>q.canonicalKey)]);
    pending[m]=candidates(m,seed,exclude)
  }
  const search=pending[m];
  function chunk(){
    if(pending[m]!==search)return;
    const now=performance.now();
    if(immediate||(!busy&&!drag&&!press)){
      do{
        const step=search.next();
        if(step.done){queues[m].push(step.value);pending[m]=null;return}
      }while(immediate||performance.now()-now<5)
    }
    requestAnimationFrame(chunk)
  }
  chunk()
}
function fresh(){
  prepare(mode,true);
  return queues[mode].shift()
}
function loadLevel(q,num){
  epoch++;cancelInput();current=q;n=q.size;S=W/n;number=num;
  vehicles=copy(q.vehicles);historyMoves=[];busy=false;won=false;
  $('particles').innerHTML=$('prize').innerHTML='';clearHint();board();renderCars();hud();
  recent[mode].add(q.canonicalKey);
  if(recent[mode].size>180)recent[mode].delete(recent[mode].values().next().value);
  const warm=()=>{if(!pending[mode])prepare(mode)};
  if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1500});else setTimeout(warm,200)
}
function advance(shuffle=false){
  const num=number+1;
  const q=shuffle?fresh():presets[mode][num-1]||fresh();
  loadLevel(q,num);bells([587,784])
}
function action(key){
  if(key==='help'){helpContent();$('help').showModal();return}
  if(key==='sound'){
    sound=!sound;
    $('btn-sound').querySelector('.face').lastElementChild.innerHTML=icons[sound?'sound':'mute'];
    $('btn-sound').setAttribute('aria-pressed',sound);if(sound)bells([660,880]);return
  }
  if(key==='hint'){if(!won)showHint();return}
  if(key==='undo'){undo();return}
  if(key==='next'||key==='index'||key==='dice'){advance(key==='dice');return}
  if(MODES[key]&&mode!==key){
    mode=key;loadLevel(presets[mode][0],1);bells([587,784])
  }
}

// SELF_CHECK
function SELF_CHECK(){
  for(const [m,levels] of Object.entries(presets)){
    const keys=new Set();
    levels.forEach(({vehicles:a,size:n,canonicalKey:k},i)=>{
      const result=solveBoard(a,n),test=verifySolutionPath(a,n,result.path);
      console.assert(validateBoard(a,n).valid&&result.solvable&&test.valid&&test.reachedExit,m,i);
      console.assert(!keys.has(k),'duplicate',m,i);keys.add(k);
      if(m==='easy'&&i<4)console.assert(result.optimalMoves===i+1,m,i);
      if(m==='hard'&&i===3)console.assert(result.optimalMoves===6,'reference');
      const [min,max]=MODES[m].moves;console.assert(result.optimalMoves>=min&&result.optimalMoves<=max,m,i)
    })
  }
  const stuck=unpack(['IH220','AV302','BV232']);
  console.assert(solveBoard([car('I','H',2,2,1)],5).optimalMoves===1);
  console.assert(!solveBoard(stuck,5).solvable);
  console.assert(!validateMove(stuck,5,'I',3,1).legal&&!validateMove(stuck,5,'I',2,3).legal);
}
initPresets();SELF_CHECK();
current=presets.hard[3];vehicles=copy(current.vehicles);
layout();loadLevel(current,4);
window.addEventListener('resize',layout);
