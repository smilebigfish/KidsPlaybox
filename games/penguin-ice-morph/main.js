'use strict';
// CONFIG
const CONFIG = { size: 5, cell: 125, left: 487.5, top: 137.5, snap: .67, hold: 800 };
const FULL_MASK = (1 << 25) - 1;
const PALETTE = [
  ['#A9DDF2','#84C8E5','#d2effa','#82c4df'],
  ['#A8E3D5','#7FD1BE','#cff3e9','#7ccab8'],
  ['#CBC2F0','#ACA0E2','#e5e1f8','#b3a9df'],
  ['#B8CCF2','#93AEE5','#d9e8fb','#99b8e6'],
  ['#F6D2B8','#EDB690','#fce8d5','#e7a586']
];
// Coordinates share a rigid origin. The last 'bar' cells translate together.
function piece(fixed, bar, shift, bird) {
  const moved = bar.map(([r,c]) => [r+shift[0],c+shift[1]]);
  return {cells:[fixed.concat(bar),fixed.concat(moved)], penguin:[bird,bird],
          split:fixed.length,shift};
}
const PIECES = [
  piece([[0,0],[0,1],[0,2]], [[1,0],[2,0]], [0,1], [0,0]),
  piece([[1,0],[1,1],[2,1]], [[0,0],[0,1]], [0,-1], [1,1]),
  piece([[0,0],[0,1],[1,0],[1,1]], [[1,2]], [-1,0], [1,1]),
  piece([[1,0],[1,1],[1,2],[0,0]], [[0,1]], [0,1], [1,1]),
  piece([[0,0],[0,1],[0,2]], [[1,0],[1,1]], [0,1], [0,2])
];
// PRESETS — [morph, clockwise turns, row, column] per ice floe, followed by locked IDs.
const PRESETS = {
  easy: [
    [[[0,0,0,0],[0,0,0,3],[0,1,1,1],[1,0,3,0],[0,3,2,3]],[1,2,3,4]],
    [[[0,1,2,2],[0,1,0,2],[1,2,3,1],[0,1,2,0],[0,0,0,0]],[0,1,2,4]],
    [[[0,0,0,0],[0,0,0,3],[1,0,3,0],[0,0,1,1],[0,2,3,2]],[0,1,3,4]],
    [[[0,0,0,0],[0,0,0,3],[0,0,1,1],[0,0,3,0],[1,0,3,2]],[0,1,2,3]],
    [[[1,0,2,1],[0,2,2,0],[0,3,2,3],[0,2,0,2],[1,2,0,0]],[1,3,4]],
    [[[0,3,2,0],[1,3,1,1],[0,2,3,2],[1,3,0,3],[0,0,0,0]],[0,2,3]],
    [[[0,0,2,0],[0,1,0,2],[1,0,3,1],[1,3,2,3],[0,0,0,0]],[0,1,4]],
    [[[1,1,1,0],[0,3,0,0],[0,1,0,3],[0,0,3,0],[1,1,2,3]],[2,3,4]]
  ],
  hard: [
    [[[0,3,2,0],[0,2,2,3],[1,3,1,1],[1,2,0,0],[0,1,0,3]],[0]],
    [[[0,0,0,0],[1,0,1,1],[0,3,2,0],[1,0,3,2],[0,1,0,3]],[2]],
    [[[1,0,0,1],[0,3,3,0],[1,3,0,0],[0,3,0,3],[0,2,3,2]],[]],
    [[[0,0,0,0],[1,2,1,1],[1,2,0,2],[1,3,2,3],[1,2,3,0]],[]],
    [[[0,0,2,0],[0,3,3,1],[0,0,0,0],[1,3,2,3],[1,0,0,2]],[]],
    [[[0,1,0,2],[0,0,1,2],[0,1,0,0],[1,0,3,2],[1,1,2,0]],[]],
    [[[0,1,0,2],[0,1,3,2],[1,1,0,0],[0,1,1,2],[0,3,2,0]],[]],
    [[[0,0,0,2],[0,2,2,0],[1,1,0,0],[1,0,3,2],[1,3,1,3]],[]],
    [[[0,1,0,2],[1,3,1,1],[0,1,0,0],[1,0,3,0],[0,3,2,3]],[]],
    [[[0,3,2,0],[0,3,0,0],[1,2,0,2],[1,3,2,3],[1,2,2,1]],[]]
  ]
};
// ENGINE — all coordinates and bitsets in this section are independent of the UI.
const ENGINE = (() => {
  function popcount(n) {
    let count=0;
    for (n>>>=0; n; n&=n-1) count++;
    return count;
  }
  function isConnectedPolyomino(cells) {
    if (!Array.isArray(cells) || cells.length!==5 ||
        cells.some(a=>!Array.isArray(a)||a.length!==2||!a.every(Number.isInteger))) return false;
    const left=new Set(cells.map(a=>a.join(',')));
    if (left.size!==5) return false;
    const queue=[cells[0]];
    left.delete(cells[0].join(','));
    for (const [r,c] of queue) {
      for (const point of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]) {
        if (left.delete(point.join(','))) queue.push(point);
      }
    }
    return !left.size;
  }
  function turn([r,c],rot) {
    switch (rot&3) {
      case 1:return [c,-r];
      case 2:return [-r,-c];
      case 3:return [-c,r];
      default:return [r,c];
    }
  }
  function shape(def,morph,rot) {
    const cells=def.cells[morph].map(a=>turn(a,rot)), bird=turn(def.penguin[morph],rot);
    const rs=cells.map(p=>p[0]), cs=cells.map(p=>p[1]);
    const minR=Math.min(...rs), minC=Math.min(...cs);
    const normal=([r,c])=>[r-minR,c-minC];
    return {cells:cells.map(normal), bird:normal(bird), minR, minC,
            rows:Math.max(...rs)-minR+1, cols:Math.max(...cs)-minC+1};
  }
  function enumeratePlacements(pieceDefs) {
    return pieceDefs.map((def,pieceId)=>{
      const list=[], seen=new Set();
      for(let morph=0;morph<2;morph++) for(let rot=0;rot<4;rot++){
        const s=shape(def,morph,rot);
        for(let r0=0;r0<=5-s.rows;r0++) for(let c0=0;c0<=5-s.cols;c0++){
          let coverMask=0;
          for (const [r,c] of s.cells) coverMask|=1<<((r+r0)*5+c+c0);
          const penguinBit=1<<((s.bird[0]+r0)*5+s.bird[1]+c0);
          const key=coverMask+':'+penguinBit;
          if (seen.has(key)) continue;
          seen.add(key);
          list.push({pieceId,morph,rot,r0,c0,coverMask,penguinBit});
        }
      }
      return list;
    });
  }
  const placements=enumeratePlacements(PIECES);
  const index=placements.map(list=>new Map(list.map(p=>[[p.morph,p.rot,p.r0,p.c0].join(),p])));
  const at=(id,morph,rot,r,c)=>index[id]?.get([morph,rot&3,r,c].join());
  const rangeOK=m=>Number.isInteger(m)&&m>=0&&m<=FULL_MASK&&popcount(m)===5;
  function prepare(target,fixed) {
    const assigned=Array(5).fill(null);
    let used=0,birds=0;
    if (!rangeOK(target)||!Array.isArray(fixed)) return null;
    for(const f of fixed){
      if(!f || !Number.isInteger(f.pieceId) || !Number.isInteger(f.rot) || f.rot<0 || f.rot>3) return null;
      const p=at(f.pieceId,f.morph,f.rot,f.r0,f.c0);
      if (!p || p.coverMask!==f.coverMask || p.penguinBit!==f.penguinBit ||
          assigned[p.pieceId] || (p.coverMask&used) || !(p.penguinBit&target)) return null;
      assigned[p.pieceId]=p;
      used|=p.coverMask;
      birds|=p.penguinBit;
    }
    return {assigned,used,birds};
  }
  function solveBoard(targetPenguinMask,fixedPlacements=[],maxSolutions=2) {
    const solutions=[], prepared=prepare(targetPenguinMask,fixedPlacements);
    if(!prepared || !(maxSolutions>0)) return {solutionCount:0,solutions};
    const {assigned,used,birds}=prepared;
    // A piece covering a second target would strand that target permanently.
    const possible=placements.map(list=>list.filter(p=>
       (p.penguinBit&targetPenguinMask)!==0 && (p.coverMask&targetPenguinMask)===p.penguinBit));
    function search(usedMask,usedPenguinMask) {
      if(usedMask===FULL_MASK){
        if (usedPenguinMask===targetPenguinMask) solutions.push(assigned.slice());
        return;
      }
      let best=null, reachable=usedMask;
      for(let i=0;i<5;i++){
        if(assigned[i]) continue;
        const choices=[];
        for(const p of possible[i]) if(!(p.coverMask&usedMask)){
          choices.push(p);
          reachable|=p.coverMask;
        }
        if(!choices.length) return;
        if(!best || choices.length<best.length) best=choices;
      }
      if(reachable!==FULL_MASK||!best) return;
      for(const p of best){
        assigned[p.pieceId]=p;
        search(usedMask|p.coverMask,usedPenguinMask|p.penguinBit);
        assigned[p.pieceId]=null;
        if(solutions.length>=maxSolutions) break;
      }
    }
    search(used,birds);
    return {solutionCount:solutions.length,solutions};
  }
  function validateLevel(level) {
    const errors=[], target=level?.targetPenguinMask, locks=level?.fixedPlacements;
    if(!rangeOK(target)) errors.push('需要五個棋盤內的企鵝位置');
    else if(!prepare(target,locks)) errors.push('固定浮冰的位置無效、重疊或企鵝未對位');
    else if(!solveBoard(target,locks,2).solutionCount) errors.push('無法完整拼合');
    return {valid:!errors.length,errors};
  }
  function mulberry32(seed){
    let a=seed|0;
    return ()=>{
      a=(a+0x6D2B79F5)|0;
      let t=Math.imul(a^(a>>>15),1|a);
      t^=t+Math.imul(t^(t>>>7),61|t);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function shuffle(arr,random){
    for(let i=arr.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  const byCell=Array.from({length:25},(_,i)=>placements.flat().filter(p=>p.coverMask&(1<<i)));
  function randomTiling(random){
    const result=Array(5);
    let fuel=6000;
    function fill(used,ids){
      if(used===FULL_MASK) return true;
      if(--fuel<0) return false;
      const free=FULL_MASK^used;
      const first=31-Math.clz32(free&-free);
      const choices=byCell[first].filter(p=>!(ids&(1<<p.pieceId))&&!(p.coverMask&used));
      shuffle(choices,random);
      for(const p of choices){
        result[p.pieceId]=p;
        if(fill(used|p.coverMask,ids|(1<<p.pieceId))) return true;
        if(fuel<0) break;
      }
      return false;
    }
    return fill(0,0)?result:null;
  }
  const key=lv=>lv.targetPenguinMask+'|'+lv.fixedPlacements.map(p=>[p.pieceId,p.coverMask,p.penguinBit].join('.')).sort().join('|');
  const targetOf=arr=>arr.reduce((mask,p)=>mask|p.penguinBit,0);
  function generateUniqueLevel(mode,seed,existingKeys=new Set()){
    const random=mulberry32(seed);
    for(let k=0;k<64;k++){
      const solution=randomTiling(random);
      if(!solution) continue;
      const order=shuffle(solution.slice(),random);
      const start=(mode==='easy'?3:0)+(random()<.34?1:0);
      for(let n=start;n<=(mode==='easy'?4:1);n++){
        const level={mode, targetPenguinMask:targetOf(solution),fixedPlacements:order.slice(0,n),solution};
        if(existingKeys.has(key(level))||existingKeys.has('t'+level.targetPenguinMask)) break;
        if(solveBoard(level.targetPenguinMask,level.fixedPlacements,2).solutionCount===1) return level;
      }
    }
    return null;
  }
  function readPreset(mode,[t,ids]){
    const solution=t.map(([m,rot,r,c],i)=>at(i,m,rot,r,c));
    return {mode,targetPenguinMask:targetOf(solution),fixedPlacements:ids.map(i=>solution[i]),solution};
  }
  return {popcount,isConnectedPolyomino,turn,shape,at,enumeratePlacements,placements,
          solveBoard,validateLevel,generateUniqueLevel,key,mulberry32,readPreset};
})();
// AUDIO — short synthesized voices, with no files or network requests.
const AUDIO=(()=>{
  let ctx,master,enabled=true;
  function unlock(){
    try{
      if(!enabled) return;
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio) return;
        ctx=new Audio();
        master=ctx.createGain();
        master.gain.value=.43;
        master.connect(ctx.destination);
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    }catch(e){ctx=null;}
  }
  function note(freq,duration=.2,vol=.18,delay=0,end=freq,type='sine'){
    if(!enabled||!ctx)return;
    const t=ctx.currentTime+delay, osc=ctx.createOscillator(), amp=ctx.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+duration*.72);
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime(vol,t+Math.min(.018,duration*.15));
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(amp);amp.connect(master);osc.start(t);osc.stop(t+duration+.01);
  }
  function bell(freq,offset=0,gain=.22,len=.66){
    note(freq,len,gain,offset);
    note(freq*2.004,len*.45,gain*.37,offset);
    note(freq*3.01,len*.32,gain*.1,offset);
  }
  function play(voice){
    if(!enabled||!ctx)return;
    switch(voice){
      case 'snap': note(680,.07,.31,0,325,'triangle');note(1240,.12,.13,.035,840);bell(987.77,.048,.12,.31);break;
      case 'morph': note(493,.23,.12,0,1320,'triangle');note(950,.07,.17,.18,440,'triangle');bell(1174.66,.21,.16,.32);break;
      case 'rotate': bell(783.99,0,.16,.42);bell(1046.5,.07,.11,.36);break;
      case 'back': note(405,.28,.14,0,165);note(245,.22,.115,.11,380);break;
      case 'win': [659.25,783.99,1046.5,1318.5,1174.66,1567.98].forEach((f,i)=>bell(f,i*.145,.21,.95));[523.25,659.25,1046.5].forEach(f=>bell(f,.9,.17,1.36));break;
      case 'hint': [783.99,987.77,1318.51,1567.98].forEach((f,i)=>bell(f,i*.073,.16,.8));break;
      case 'bird': note(820,.14,.13,0,1620);note(1040,.165,.105,.112,1750);break;
      case 'gull': note(880,.24,.1,0,1420);note(1270,.34,.09,.1,750);note(900,.27,.08,.34,680);break;
      case 'fish': [397,588,755].forEach((f,i)=>note(f,.095,.145,i*.07,f*1.7));break;
      case 'flake': bell(1396.91,0,.1);bell(2093,.07,.08);break;
      case 'tick': note(970,.055,.09,0,730);break;
      case 'reset': [880,659,988].forEach((f,i)=>bell(f,i*.084,.12,.43));break;
      default: bell(880,0,.115,.33);
    }
  }
  function set(on){
    enabled=on;
    if(on)unlock();
    if(ctx&&master)master.gain.setTargetAtTime(on ? .43 : 0,ctx.currentTime,.012);
  }
  return {unlock,play,set,get on(){return enabled}};
})();
// RENDERER
const $=id=>document.getElementById(id), svg=$('game'), NS=svg.namespaceURI;
const {cell}=CONFIG;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const rpx=x=>Math.round(x*100)/100;
const move=(x,y,k=1)=>'translate('+rpx(x)+' '+rpx(y)+') scale('+k+')';
const place=(el,x,y,k=1)=>el.setAttribute('transform',move(x,y,k));
function show(element,visible){
  element.toggleAttribute('hidden',!visible);
  if(visible)element.removeAttribute('aria-hidden');
  else element.setAttribute('aria-hidden','true');
}
const html=(node,str)=>node.insertAdjacentHTML('beforeend',str);
const group=(parent,cls='')=>{
  const g=document.createElementNS(NS,'g');
  if(cls)g.setAttribute('class',cls);
  parent.append(g); return g;
};
const icon=(name,attrs='')=>'<use href="#'+name+'" '+attrs+'/>';
const use=(el,id)=>el.setAttribute('href','#'+id);
const say=message=>$('live').textContent=message;
const names=['天藍','薄荷綠','淡紫','冰藍','蜜桃'];
const state={mode:'easy',level:3,current:null,active:null,items:[],won:false,help:false,random:false,busy:false,epoch:0,
             keys:{easy:new Set(),hard:new Set()},last:{easy:3,hard:0}};
let layout={}, gesture=null, spinId=0, winTimer=0, activeReset=null;
const ease=t=>1-Math.pow(1-t,3);
const smooth=t=>t*t*(3-2*t);
const spring=t=>1-Math.pow(1-t,3)*Math.cos(4.65*t);
const lerp=(a,b,t)=>a+(b-a)*t;
function animate(ms,frame,done,easing=ease){
  const start=performance.now(),epoch=state.epoch;
  let stop=false;
  function tick(now){
    if(stop||state.epoch!==epoch)return;
    const t=clamp((now-start)/ms,0,1);
    frame(easing(t),t);
    if(t<1)requestAnimationFrame(tick);else if(done)done();
  }
  requestAnimationFrame(tick);
  return ()=>{stop=true};
}
function relCells(id,morph,rot){
  const d=PIECES[id], [pr,pc]=d.penguin[morph];
  return d.cells[morph].map(([r,c])=>ENGINE.turn([r-pr,c-pc],rot));
}
function box(cells){
  const ys=cells.map(a=>a[0]),xs=cells.map(a=>a[1]);
  const top=Math.min(...ys),bottom=Math.max(...ys),left=Math.min(...xs),right=Math.max(...xs);
  return {w:right-left+1,h:bottom-top+1,cx:(left+right)*.5,cy:(top+bottom)*.5,top,bottom,left,right};
}
// Walk exterior edges clockwise. Soften the corners and notch straight joins.
function outline(cells,inset=7){
  const dict=new Map();
  for(const [r,c] of cells){
    const x=c*cell-cell/2,y=r*cell-cell/2;
    for(const [a,b,dx,dy] of [[x,y,1,0],[x+cell,y,0,1],[x+cell,y+cell,-1,0],[x,y+cell,0,-1]]){
      const end=[a+dx*cell,b+dy*cell];
      if(dict.has(end.toString())&&dict.get(end.toString()).some(e=>e.dx===-dx&&e.dy===-dy)){
        const keep=dict.get(end.toString()).filter(e=>!(e.dx===-dx&&e.dy===-dy));
        if(keep.length)dict.set(end.toString(),keep);else dict.delete(end.toString());
      }else{
        const key=[a,b].toString(),list=dict.get(key)||[];
        list.push({x:a,y:b,dx,dy,end});
        dict.set(key,list);
      }
    }
  }
  const edges=[],start=dict.values().next().value[0];
  let edge=start;
  do {edges.push(edge);edge=dict.get(edge.end.toString())[0]}while(edge!==start&&edges.length<30);
  const points=[];
  for(let i=0;i<edges.length;i++){
    const {x,y,dx,dy}=edges[i],old=edges[(i+edges.length-1)%edges.length], turn=old.dx*dy-old.dy*dx;
    if(turn){
      const X=x-inset*(dy+old.dy),Y=y+inset*(dx+old.dx), cut=turn>0?13:9;
      points.push([X-old.dx*cut,Y-old.dy*cut],[X+dx*cut,Y+dy*cut]);
    }else{
      for(const [along,notch] of [[-15,0],[-5,9],[5,9],[15,0]]){
        points.push([x+along*dx-(inset+notch)*dy,y+along*dy+(inset+notch)*dx]);
      }
    }
  }
  let d='';
  const near=(p,q)=>{
    const f=Math.min(.38,5/Math.hypot(q[0]-p[0],q[1]-p[1]));
    return [rpx(lerp(p[0],q[0],f)),rpx(lerp(p[1],q[1],f))].join(' ');
  };
  points.forEach((p,i)=>{
    d+=(i?'L':'M')+near(p,points[(i+points.length-1)%points.length])+'Q'+p.join(' ')+' '+near(p,points[(i+1)%points.length]);
  });
  return d+'Z';
}
function iceShape(id,cells,split,name){
  const palette=PALETTE[id],d=outline(cells),inside=outline(cells,11.7);
  const find=(r,c)=>cells.findIndex(a=>a[0]===r&&a[1]===c);
  let seams='',sheen='';
  cells.forEach(([r,c],i)=>{
    const x=c*cell,y=r*cell;
    for(const [dr,dc] of [[0,1],[1,0]]){
      const j=find(r+dr,c+dc);
      if(j<0)continue;
      const slide=(i<split)!==(j<split);
      const a=x+62.5*dc,b=y+62.5*dr;
      const from=find(r-dc,c-dr)>=0&&find(r+dr-dc,c+dc-dr)>=0?62.5:45;
      const to=find(r+dc,c+dr)>=0&&find(r+dr+dc,c+dc+dr)>=0?62.5:45;
      const path='M'+(a-dr*from)+' '+(b-dc*from)+'L'+(a+dr*to)+' '+(b+dc*to);
      seams+='<path d="'+path+'" stroke="'+palette[3]+'" stroke-opacity=".85" stroke-width="3.8" stroke-linecap="'+(slide?'round':'square')+'" '+(slide?'stroke-dasharray="8 9"':'')+'/>';
    }
    const small=find(r-1,c)>=0?8:0;
    sheen+='<g transform="translate('+x+' '+y+')" fill="#fff"><path d="M-43 -30L-31 -43H'+(7-small)+'L-43 '+(7-small)+'Z" opacity=".42"/><path d="M43 7V32L32 43H7Z" opacity=".36"/></g>';
  });
  return '<g id="'+name+'">'+
    '<path d="'+d+'" transform="translate(0 15)" fill="#0e435d" opacity=".12"/>'+
    '<path d="'+d+'" transform="translate(0 10)" fill="'+palette[1]+'"/>'+
    '<path d="'+d+'" transform="translate(0 5)" fill="url(#iceG'+id+')"/>'+
    '<path d="'+d+'" fill="url(#frost'+id+')"/>'+
    '<path d="'+inside+'" fill="url(#iceG'+id+')"/>'+
    '<path d="'+inside+'" fill="url(#glaze)"/>'+
    '<path d="'+d+'" stroke="#fff" stroke-width="1.2" stroke-opacity=".72" fill="none"/>'+
    sheen+seams+'</g>';
}
function makeIce(){
  let str='<linearGradient id="glaze" x1=".12" y1="0" x2=".87" y2="1"><stop stop-color="#fff" stop-opacity=".305"/><stop offset="1" stop-color="#fff" stop-opacity=".47"/></linearGradient>';
  for(let i=0;i<5;i++){
    const p=PALETTE[i],split=PIECES[i].split;
    str+='<linearGradient id="iceG'+i+'" x1=".15" y1="0" x2=".68" y2="1"><stop stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient>'+
      '<linearGradient id="frost'+i+'" x1=".12" y1="0" x2=".75" y2="1"><stop stop-color="#f8fdff"/><stop offset=".58" stop-color="'+p[2]+'"/><stop offset="1" stop-color="#e9f5f8"/></linearGradient>';
    for(let rot=0;rot<4;rot++){
      const base=relCells(i,0,rot);
      str+=iceShape(i,base.slice(0,split),8,'solid'+i+rot);
      str+=iceShape(i,base.slice(split),8,'bar'+i+rot);
      for(let morph=0;morph<2;morph++) str+=iceShape(i,relCells(i,morph,rot),split,'full'+i+rot+morph);
    }
  }
  html($('defs'),str);
}
function makeFloe(id){
  const f=group($('pieces'),'floe');
  f.dataset.piece=id;
  f.setAttribute('tabindex','0');
  f.setAttribute('role','button');
  f.setAttribute('aria-label',names[id]+'浮冰');
  f.innerHTML='<g class="art"><use class="whole"/><g class="sliding" hidden><use/><use/></g></g>'+
   '<g class="token" style="--delay:-'+(id*1.19)+'s"><ellipse cy="37" rx="31" ry="7" fill="#27557a" opacity=".16"/>'+
   '<g class="jumper"><g class="flapL">'+icon('flipper')+'</g><g class="flapR">'+icon('flipper','transform="scale(-1 1)"')+'</g>'+icon('penguinBody')+
   '<g class="eyes">'+icon('eyes')+'</g></g></g>'+
   '<path class="focus" fill="none"/><g class="pads">'+Array(5).fill('<rect class="hit" rx="14"/>').join('')+'</g>';
  return {id,f,art:f.firstElementChild,whole:f.querySelector('.whole'),slide:f.querySelector('.sliding'),
    token:f.querySelector('.token'),pads:[...f.querySelector('.pads').children],focus:f.querySelector('.focus'),pos:null,stop:null};
}
const atBoard=(c,r)=>({x:layout.bx+(c-2)*cell*layout.bs,y:layout.by+(r-2)*cell*layout.bs,s:layout.bs});
function boardPose(p){
  const i=31-Math.clz32(p.penguinBit);
  return atBoard(i%5,Math.floor(i/5));
}
const originPose=p=>p.placement?boardPose(p.placement):dockPose(p);
function drawPos(p,v){
  p.pos=v;
  place(p.f,v.x,v.y,v.s);
}
function drawBird(p){
  const scale=p.placement?1:Math.min(p.slot?.mini?1.4:1.22,1.36);
  p.token.setAttribute('transform','translate(0 '+(1-scale)*15+') scale('+scale+')');
}
function paint(p){
  const {id,rot,morph}=p;
  use(p.whole,'full'+id+rot+morph);
  show(p.whole,true);show(p.slide,false);p.art.removeAttribute('transform');
  const cells=relCells(id,morph,rot), extras=12/Math.min(p.slot?.s||layout.bs,layout.bs);
  p.cells=cells;
  p.focus.setAttribute('d',outline(cells));
  cells.forEach(([r,c],i)=>{
    const pad=p.pads[i];
    pad.setAttribute('x',c*cell-cell*.5-extras);
    pad.setAttribute('y',r*cell-cell*.5-extras);
    pad.setAttribute('width',cell+2*extras);pad.setAttribute('height',cell+2*extras);
  });
  p.f.classList.toggle('free',!p.locked&&!state.won);
  p.f.setAttribute('aria-label',names[id]+'浮冰'+(p.locked?'，已固定':p.placement?'，在棋盤上':'，在托盤中'));
  drawBird(p);
}
function stopMotion(p){if(p.stop){p.stop();p.stop=null}p.moving=false;}
function tweenPos(p,end,ms=270,finish=null,curve=spring,arc=0){
  stopMotion(p);
  if(!p.pos||!ms){drawPos(p,end);if(finish)finish();return}
  const start=p.pos;
  p.moving=true;
  p.stop=animate(reduced?100:ms,(t,u)=>{
    drawPos(p,{x:lerp(start.x,end.x,t),y:lerp(start.y,end.y,t)-arc*Math.sin(Math.PI*u),s:lerp(start.s,end.s,t)});
  },()=>{p.moving=false;p.stop=null;drawPos(p,end);if(finish)finish()},curve);
}
function measure(){
  const m=svg.getScreenCTM().inverse();
  const tl=new DOMPoint(0,0).matrixTransform(m);
  const br=new DOMPoint(innerWidth,innerHeight).matrixTransform(m);
  const w=br.x-tl.x,h=br.y-tl.y,X=tl.x,Y=tl.y,aspect=w/h;
  const tall=aspect<1.16,base=Math.min(1,h/900),wide=clamp((aspect-1.53)/.23,0,1);
  const hs=Math.min(h/900,w/826,1);
  const pad=Math.min(w*.031,47*hs), hy=Y+Math.min(h*.093,82*hs);
  const bx=tall?800:800+(1-wide)*.021*w;
  const bs=tall?Math.min(w*.915/700,(h-115*hs)*.652/700):Math.min(base,w/1340,(h-(1-wide)*116*hs)/745);
  const by=tall?hy+55*hs+352*bs:450+(1-wide)*40*base;
  const clearance=bx-350*bs-X;
  let ds=tall?Math.min((Y+h-by-370*bs)/342,w*.54/316):(clearance-54*base)/316;
  ds=Math.min(1,ds,base);
  const dx=tall?800:X+.523*clearance,dy=tall?((by+363*bs)+(Y+h))*.5:450+22*base;
  layout={w,h,X,Y,tall,hs,hy,pad,base,bx,by,bs,dx,dy,ds};
  $('iceboard').setAttribute('transform',move(bx,by,bs)+' translate(-800 -450)');
  place($('hudL'),X+pad,hy,hs);place($('hudR'),X+w-pad,hy,hs);
  const side=tall?Math.min(w/1100,.63):Math.min(base,w/1510);
  const rightY=tall?dy-18*ds:450;
  $('leftEdge').setAttribute('transform',move(X,tall?dy-174*side:450-450*side,side));
  $('rightEdge').setAttribute('transform',move(X+w,rightY,side)+' translate(-1600 -450)');
  const bsnow=Math.min(w/1280,h/850);
  place($('bottomL'),X,Y+h-900*bsnow,bsnow);
  place($('bottomR'),X+w-1600*bsnow,Y+h-900*bsnow,bsnow);
  place($('diagram'),800,450,Math.min(w/890,h/768));
  place($('next'),bx,by+339*bs,bs);
  padControls($('hud'),hs);
  padControls($('next'),bs);
  padControls($('modal'),Math.min(w/890,h/768));
  positionEggs();
}
function arrange(){
  const {X,Y,dx,dy,ds,by,bs,base,tall,hy,h,hs,w}=layout;
  const free=state.items.filter(p=>!p.placement);
  let pick=free.find(p=>p.id===state.active)||free[0];
  state.active=pick?.id??null;
  const rest=free.filter(p=>p!==pick);
  const n=rest.length,rows=Math.ceil(n/2);
  layout.remaining=free.length;positionEggs();
  let x=dx,y=dy,s=ds;
  const small=$('smallDocks');small.replaceChildren();
  if(tall&&n){
    s=Math.min(ds,w/684);
    x=800-165*s;
  }else if(n){
    const avail=h+Y-hy-91*hs;
    s=Math.min(ds,avail/(350+154*rows));
    y=hy+47*hs+avail*.5-rows*78*s;
  }
  layout.dock={x,y,s};
  place($('mainDock'),x,y,s);
  show($('emptyDock'),!pick&&!state.won);
  if(!pick)padControls($('emptyDock'),s);
  const slot=(p,x,y,size,mini)=>{
    const b=box(relCells(p.id,p.morph,p.rot));
    const step=mini?Math.min(38,121/b.w,107/b.h):Math.min(89,274/b.w,238/b.h);
    p.slot={x,y,s:size*step/cell,mini,size};
  };
  if(pick)slot(pick,x,y+2*s,s,false);
  for(const p of state.items)if(p.placement)p.slot=null;
  rest.forEach((p,i)=>{
    const odd=n%2&&i===n-1;
    const tx=(tall?800+163*s:x)+(odd?0:(i%2-.5)*164*s);
    const ty=tall?dy+(Math.floor(i/2)-(rows-1)*.5)*153*s:y+(253+Math.floor(i/2)*155)*s;
    html(small,'<g transform="'+move(tx,ty,s)+'"><rect x="-75" y="-62" width="150" height="136" rx="23" fill="#97c6d7"/><rect x="-75" y="-68" width="150" height="136" rx="23" fill="url(#tray)" stroke="#fff" stroke-width="4"/></g>');
    slot(p,tx,ty-2*s,s,true);
  });
}
function dockPose(p){
  const {x,y,s}=p.slot, b=box(relCells(p.id,p.morph,p.rot));
  return {x:x-b.cx*cell*s,y:y-b.cy*cell*s,s};
}
function redrawTargets(except=null){
  const {targetPenguinMask}=state.current;
  let used=0,birds=0,goals='',covered='';
  for(const f of state.items){
    if(f!==except&&f.placement){used|=f.placement.coverMask;birds|=f.placement.penguinBit;}
  }
  for(let j=0;j<25;j++){
    if(!(targetPenguinMask&(1<<j))||(birds&(1<<j)))continue;
    const x=(j%5-2)*cell,y=(Math.floor(j/5)-2)*cell;
    if(used&(1<<j)){
      const a=atBoard(j%5,Math.floor(j/5));
      covered+='<g transform="'+move(a.x,a.y,a.s*.88)+'">'+icon('ghost','fill="#fff" fill-opacity=".18" stroke="#538da1" opacity=".95"')+'</g>';
    }else{
      goals+='<g class="goal" transform="'+move(800+x,450+y)+'">'+icon('ghost','stroke="#fffbea" fill="#d1f1fb" fill-opacity=".05"')+'</g>';
    }
  }
  $('goals').innerHTML=goals;$('targetOverlay').innerHTML=covered;
}
function renderHandles(){
  const p=state.items[state.active];
  const visible=!!(p&&p.slot&&!p.moving&&!state.won&&!state.busy&&!gesture?.drag);
  show($('handles'),visible);
  if(!visible)return;
  const {x,y,s}=layout.dock;
  const loc=dockPose(p),bar=box(p.cells.slice(PIECES[p.id].split));
  const [dr,dc]=ENGINE.turn(PIECES[p.id].shift,p.rot);
  for(let j=0;j<2;j++){
    const sign=j===0?-1:1;
    const a=loc.x+(bar.cx+(dc?sign*(bar.w/2+.225):0))*cell*loc.s;
    const b=loc.y+(bar.cy+(dr?sign*(bar.h/2+.225):0))*cell*loc.s;
    const reach=116*s;
    const hx=dc?clamp(a,x-reach,x+reach):clamp(a,x-104*s,x+104*s);
    const vy=dr?clamp(b,y-reach,y+reach):clamp(b,y-104*s,y+104*s);
    const btn=$('morph'+j);
    btn.setAttribute('transform',move(hx,vy,s*.99)+' rotate('+(dr?(j===0?-90:90):(j===0?180:0))+')');
  }
  let side=1;
  if([...$('handles').querySelectorAll('[data-action=morph]')].some(btn=>{
    const m=btn.transform.baseVal.getItem(0).matrix;
    return m.e>x+66*s&&m.f<y-67*s;
  }))side=-1;
  place($('turnButton'),x+side*136*s,y-134*s,s*.84);
  padControls($('handles'),s*.84);
}
function repack(skip=null,ms=0){
  arrange();
  for(const p of state.items){
    if(p===skip)continue;
    if(p.placement&&ms)continue;
    stopMotion(p);paint(p);
    tweenPos(p,originPose(p),ms,()=>{if(state.active===p.id)renderHandles()});
  }
  renderHandles();
}
// Keep the extra touch margin at least twelve viewBox units after scaling.
function padControls(root,k){
  for(const button of root.querySelectorAll('.control')){
    const hit=button.querySelector('.hit'), frame=button.querySelector('.focus');
    const w=+frame.getAttribute('width')-5,h=+frame.getAttribute('height')-5;
    const pad=Math.max(+hit.dataset.pad,12/k);
    hit.setAttribute('x',-w/2-pad);hit.setAttribute('y',-h/2-pad);
    hit.setAttribute('width',w+pad*2);hit.setAttribute('height',h+pad*2);
    hit.setAttribute('rx',h/2+pad);
  }
}
function ctrl(id,action,label,w,h,art,cls='',pad=15){
  return '<g class="control '+cls+'" id="'+id+'" data-action="'+action+'" role="button" tabindex="0" aria-label="'+label+'"><g class="face">'+art+'</g><rect class="hit" data-pad="'+pad+'" x="'+(-w/2-pad)+'" y="'+(-h/2-pad)+'" width="'+(w+2*pad)+'" height="'+(h+2*pad)+'" rx="'+(h/2+pad)+'"/><rect class="focus" x="'+(-w/2-2.5)+'" y="'+(-h/2-2.5)+'" width="'+(w+5)+'" height="'+(h+5)+'" rx="'+(h/2+2.5)+'" fill="none" pointer-events="none"/></g>';
}
const INK='#386577';
const roundFace=ico=>'<g filter="url(#lift)">'+icon('peg')+'</g>'+ico;
const restartIcon='<path d="M11-13A16 16 0 1 0 16 4" fill="none" stroke="'+INK+'" stroke-width="4.6" stroke-linecap="round"/><path d="M14-19Q16-22 16-18V-7Q16-5 14-5H3Q0-5 2-8Z" fill="'+INK+'"/>';
const twistIcon='<rect x="-11" y="-6" width="16" height="16" rx="3" fill="#87c7e0" transform="rotate(19)"/><path d="M-14 10A17 17 0 1 1 15 6" fill="none" stroke="#477a90" stroke-width="4" stroke-linecap="round"/><path d="M8 1L9 14Q9 16 11 15L21 9Z" fill="#477a90"/>';
function modeArt(hard){
  let grid='';
  const n=hard?5:4,width=36,step=width/n;
  for(let i=0;i<n*n;i++)grid+='<rect x="'+(i%n*step-width/2+.77)+'" y="'+(Math.floor(i/n)*step-width/2-5+.77)+'" width="'+(step-1.54)+'" height="'+(step-1.54)+'" rx="1" fill="currentColor"/>';
  return grid+(hard?[-12,0,12]:[0]).map(x=>icon('star','transform="translate('+x+' 20) scale(.235)"')).join('');
}
function hud(){
  const level=ctrl('level','level','切換到下一關',144,67,'<rect x="-72" y="-33.5" width="144" height="67" rx="33.5" fill="url(#pearl)" filter="url(#lift)"/>'+icon('star','transform="translate(-35 0) scale(.99)"')+'<text id="levelNo" fill="'+INK+'" font-weight="800" font-family="Arial, sans-serif" font-size="43" text-anchor="middle" x="23" y="15">04</text>');
  const mode='<g id="mode" transform="translate(236 0)"><rect x="-74" y="-33.5" width="148" height="67" rx="33.5" fill="url(#pearl)" filter="url(#lift)"/>'+
      '<rect id="modeSlide" x="-33" y="-28" width="66" height="56" rx="28" fill="url(#buttonOn)"/>'+
      ctrl('easy','easy','簡單模式，一顆星',54,52,modeArt(false),'',13)+ctrl('hard','hard','挑戰模式，三顆星',54,52,modeArt(true),'',13)+'</g>';
  const dice='<g transform="rotate(13)"><rect x="-15.4" y="-15.4" width="30.8" height="30.8" rx="6" fill="none" stroke="'+INK+'" stroke-width="3.6"/>'+
    [[0,0],[-8,-8],[-8,8],[8,-8],[8,8]].map(([x,y])=>'<circle fill="'+INK+'" cx="'+x+'" cy="'+y+'" r="2.55"/>').join('')+'</g>';
  const sound='<path d="M-18-7H-11L-2-15Q1-17 1-13V13Q1 17-2 15L-11 7H-18Q-20 7-20 4V-4Q-20-7-18-7Z" fill="'+INK+'"/>'+
    '<g fill="none" stroke="'+INK+'" stroke-width="3.8" stroke-linecap="round"><path id="wavesOn" d="M7-8Q15 0 7 8M13-14Q26 0 13 14"/><path id="muted" d="M8-6L19 6M19-6L8 6" hidden/></g>';
  const bulb='<path d="M-7.5 8C-7.5 1-13.5 0-13.5-7A13.5 13.5 0 0 1 13.5-7C13.5 0 7.5 2 7.5 8Z M-7 11H7V14H-7ZM-5 16H5Q0 24-5 16Z" fill="'+INK+'"/><path d="M-9-7Q-9-12-5-14" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>';
  const q='<path d="M-10-9Q-9-17 0-17C13-17 14-6 7-1Q0 3 0 8" fill="none" stroke="'+INK+'" stroke-width="5.6" stroke-linecap="round"/><circle cy="17" r="3.3" fill="'+INK+'"/>';
  $('hud').innerHTML='<g id="hudL">'+level+mode+ctrl('dice','random','隨機新關卡',67,67,roundFace(dice))+'</g>'+
    '<g id="hudR">'+ctrl('sound','sound','遊戲音效',67,67,roundFace(sound))+ctrl('hint','hint','提示，幫一塊浮冰回家',67,67,roundFace(bulb))+
    ctrl('reset','reset','按住 0.8 秒重來',67,67,roundFace(restartIcon)+'<circle id="hold" r="30.2" fill="none" stroke="#ffb343" stroke-width="5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" stroke-linecap="round" transform="rotate(-90)"/>')+
    ctrl('help','help','玩法說明',67,67,roundFace(q))+'</g>';
  place($('level'),72,0);place($('easy'),-35.5,0);place($('hard'),35.5,0);place($('dice'),360,0);
  ['sound','hint','reset','help'].forEach((a,i)=>place($(a),-298.5+i*88,0));
  $('handles').innerHTML=[0,1].map(i=>ctrl('morph'+i,'morph','滑動浮冰變形',69,46,'<g class="arrowMotion">'+icon('morphIcon')+'</g>','',18)).join('')+
    ctrl('turnButton','rotate','順時針轉九十度',56,56,'<circle r="28" fill="url(#pearl)" filter="url(#lift)"/>'+twistIcon,'',17);
  $('next').innerHTML='<g class="pop">'+ctrl('go','next','下一關',206,78,'<rect x="-103" y="-34" width="206" height="78" rx="39" fill="#a6cbd7" filter="url(#lift)"/><rect x="-103" y="-39" width="206" height="78" rx="39" fill="url(#pearl)"/><g id="reward"></g><path d="M37 0H74M59-14L74 0 59 14" stroke="'+INK+'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')+'</g>';
  $('emptyDock').innerHTML=ctrl('recall','recall','將放錯的浮冰拿回托盤',270,270,
    '<g opacity=".9">'+icon('ghost','fill="#d6ecf5" stroke="#7faec2" transform="translate(0 -22) scale(1.56)"')+
    '<path d="M42 72C42 42-33 42-45 68M-44 45L-47 72-21 75" fill="none" stroke="#649ab4" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/></g>');
  helpScreen();
  show($('modal'),false);
}
function hudState(){
  const easy=state.mode==='easy';
  $('levelNo').textContent=state.random?'?':String(state.level+1).padStart(2,'0');
  $('modeSlide').setAttribute('transform','translate('+(easy?-35.5:35.5)+' 0)');
  for(const name of ['easy','hard']){
    const on=name===state.mode;
    $(name).style.color=on?'#457e92':'#a9bdc3';
    $(name).setAttribute('aria-pressed',on);
    $(name).querySelector('.face').style.opacity=on?1:.78;
  }
  show($('muted'),!AUDIO.on);show($('wavesOn'),AUDIO.on);
  $('sound').setAttribute('aria-pressed',AUDIO.on);
}
function helpScreen(){
  const dot=(n,x,y,s)=>icon(n,'transform="'+move(x,y,s)+'"');
  const curve='<path d="M-16 0H16M7-8L16 0 7 8" stroke="#6599ad" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
  const illustrations=[
    dot('full000',-84,-28,.21)+dot('littleBird',-84,-28,.25)+curve+dot('full010',83,-28,.21)+dot('littleBird',83,-28,.25),
    dot('full400',-28,-14,.21)+dot('littleBird',-28,-14,.25)+dot('morphIcon',0,0,.36)+dot('full401',84,-14,.21)+dot('littleBird',84,-14,.25),
    dot('littleBird',-50,-3,.79)+curve+'<rect x="22" y="-34" width="68" height="68" rx="14" fill="#286882"/>'+icon('ghost','transform="translate(56 0) scale(.64)" fill="none" stroke="#fff6d3"'),
    '<circle r="35" fill="#f9fcfd" stroke="#d3e8ee" stroke-width="6"/><circle r="35" fill="none" stroke="#ffbc4b" stroke-width="6" stroke-dasharray="170 55" stroke-linecap="round" transform="rotate(-90)"/>'+restartIcon
  ];
  const labels=[['點一下，轉一轉','輕點浮冰，順時針轉 90 度。'],['推一推，變形狀','點橘色箭頭，或沿虛線滑動小冰塊。'],['帶企鵝回家','拖曳浮冰填滿棋盤，讓每隻企鵝站上虛線。'],['按住重來','按住重來鍵 0.8 秒，等橘色圓圈跑完。']];
  let body='<rect id="veil" width="1600" height="900" fill="#103f56" opacity=".62"/><g id="diagram"><g class="pop">'+
    '<rect x="-422" y="-347" width="844" height="705" rx="52" fill="#b7d5e0" filter="url(#shade)"/><rect x="-422" y="-355" width="844" height="705" rx="52" fill="url(#tray)" stroke="#fff" stroke-width="6"/>'+
    '<g fill="#315d72" font-weight="700">'+dot('littleBird',-314,-285,.94)+
    '<text x="-257" y="-269" font-size="42">企鵝浮冰變形記</text>';
  labels.forEach(([title,explain],i)=>{
    body+='<g transform="translate(0 '+(-170+125*i)+')"><rect x="-378" y="-56" width="756" height="112" rx="25" fill="#fff" opacity=".94"/>'+
      '<rect x="-366" y="-46" width="207" height="92" rx="17" fill="#e6f4f8"/><g transform="translate(-262 0)">'+illustrations[i]+'</g>'+
      '<text x="-132" y="-6" font-size="27">'+title+'</text><text x="-132" y="30" font-size="22" font-weight="500" fill="#527885">'+explain+'</text></g>';
  });
  body+='<text x="0" y="312" text-anchor="middle" font-weight="600" font-size="21" fill="#51798c">卡住了嗎？點燈泡幫忙。星星換關，骰子隨機出題。</text></g>'+
    ctrl('close','close','知道了，繼續玩',64,64,roundFace('<path d="M-10-10L10 10M10-10L-10 10" stroke="#47768a" stroke-width="5" stroke-linecap="round"/>'))+'</g></g>';
  $('modal').innerHTML=body;
  place($('close'),344,-283);
}
function toggleHelp(on,keyboard=false){
  if(on===state.help)return;
  state.help=on;show($('modal'),on);
  if(on&&keyboard)$('close').focus({preventScroll:true});
  else if(!on&&keyboard)$('help').focus({preventScroll:true});
}
function previewLayers(p,rot){
  show(p.whole,false);show(p.slide,true);
  use(p.slide.firstElementChild,'solid'+p.id+rot);
  use(p.slide.lastElementChild,'bar'+p.id+rot);
}
function slideTo(p,value){
  const [dr,dc]=ENGINE.turn(PIECES[p.id].shift,p.rot);
  place(p.slide.lastElementChild,dc*cell*value,dr*cell*value);
}
function shiftAnimation(p,from,oldRot,oldMorph,end,ms,finish,arc=0){
  stopMotion(p);
  const twist=(p.rot-oldRot+4)%4,theta=(twist===3&&ms>=400?-1:twist)*90,sliding=oldMorph!==p.morph;
  paint(p);
  if(sliding)previewLayers(p,p.rot);
  p.moving=true;
  const oldBird=from.s<layout.bs*.72?1.22:1;
  const update=(t,u)=>{
    const fraction=ms>=400?smooth(clamp(u/.65,0,1)):t;
    drawPos(p,{x:lerp(from.x,end.x,t),y:lerp(from.y,end.y,t)-Math.sin(Math.PI*u)*arc,s:lerp(from.s,end.s,t)});
    if(twist)p.art.setAttribute('transform','rotate('+rpx(theta*(fraction-1))+')');
    if(sliding)slideTo(p,lerp(oldMorph,p.morph,fraction));
    if(p.placement&&oldBird>1)p.token.setAttribute('transform','scale('+lerp(oldBird,1,t)+')');
  };
  update(0,0);
  p.stop=animate(reduced?125:ms,update,()=>{
    p.stop=null;p.moving=false;
    paint(p);drawPos(p,end);
    if(finish)finish();
  },ms>=400?smooth:spring);
}
function outlinePreview(g){
  const frag=group($('guides'));
  const path=outline(g.p.cells,8.5);
  frag.innerHTML='<path d="'+path+'" fill="'+PALETTE[g.p.id][2]+'" fill-opacity=".56" stroke="#ecfbff" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round"/>'+icon('ghost','fill="#fff" fill-opacity=".28" stroke="#fffef5"');
  g.guide=frag;show(frag,false);
}
function burst(pos,amount=9,golden=false){
  const root=group($('fx'));
  place(root,pos.x,pos.y,pos.s||1);
  const colors=golden?['#ffc85e','#ffea8b','#fff7ba','#fff']:['#ffffff','#aff6f3','#ffe8ab'];
  let marks='';
  for(let k=0;k<amount;k++)marks+=icon('shine','color="'+colors[k%colors.length]+'"');
  root.innerHTML=marks;
  const el=[...root.children];
  animate(630,(t,u)=>{
    for(let k=0;k<amount;k++){
      const a=k*6.283/amount+u*.32,l=26+t*(k%2?68:40);
      place(el[k],l*Math.cos(a),l*Math.sin(a),Math.sin(Math.PI*u)*(.55+(k%3)*.24));
    }
    root.style.opacity=1-u*u;
  },()=>root.remove());
}
function goldenPulse(p){
  const glow=group($('fx'));
  place(glow,p.pos.x,p.pos.y,p.pos.s);
  glow.innerHTML='<path d="'+outline(p.cells,7)+'" stroke="#ffda66" stroke-width="8" fill="#fff6ad" fill-opacity=".36"/>';
  animate(820,(_,u)=>{glow.style.opacity=Math.sin(Math.sqrt(u)*Math.PI)},()=>glow.remove());
  burst(p.pos,13,true);
}
// INPUT
function world(ev){
  return new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
function pieceHit(q){
  let best=null,score=Infinity;
  // An exact hit always beats a neighbour's extended touch region.
  for(const p of state.items){
    if(!p.pos||p.moving)continue;
    const {x,y,s}=p.pos;
    const local={x:(q.x-x)/s,y:(q.y-y)/s};
    p.cells.forEach(([r,c],i)=>{
      const dx=local.x-c*cell,dy=local.y-r*cell;
      const dist=Math.max(Math.abs(dx),Math.abs(dy));
      if(dist>cell*.5+14/s)return;
      const d=dist*s+(p.locked?3:0);
      if(d<score){
        best={p,local,index:i,bird:Math.abs(local.x)<41&&Math.abs(local.y)<49};
        score=d;
      }
    });
  }
  if(!best){
    const mini=state.items.find(p=>p.slot?.mini&&!p.moving&&
      Math.abs(q.x-p.slot.x)<75*p.slot.size&&Math.abs(q.y-p.slot.y)<68*p.slot.size);
    if(mini)best={p:mini,local:{x:0,y:0},index:0,bird:false};
  }
  return best;
}
function occupied(except){
  let occ=0;
  for(const p of state.items)if(p!==except&&p.placement)occ|=p.placement.coverMask;
  return occ;
}
function snapAt(p,v,assist=true){
  const {bx,by,bs}=layout;
  const origin=box(p.cells);
  const rawR=2+(v.y-by)/(bs*cell)+origin.top,rawC=2+(v.x-bx)/(bs*cell)+origin.left;
  const r=Math.round(rawR),c=Math.round(rawC),mask=occupied(p);
  let best=null,score=Infinity;
  for(const y of [r,r-1,r+1])for(const x of [c,c-1,c+1]){
    const d=Math.hypot(rawR-y,rawC-x);
    const candidate=ENGINE.at(p.id,p.morph,p.rot,y,x);
    if(!candidate||(mask&candidate.coverMask))continue;
    const target=state.current.targetPenguinMask&candidate.penguinBit;
    const range=(assist&&state.mode==='easy'&&target) ? .83 : CONFIG.snap;
    if(d>range||(!assist&&d>.05))continue;
    const cost=d-(target ? .19 : 0);
    if(cost<score){best=candidate;score=cost}
  }
  return best;
}
function moveFrame(g){
  if(gesture!==g||!g.drag)return;
  g.frame=0;
  const {p,point:q}=g,dx=q.x-g.start.x,dy=q.y-g.start.y;
  const [dr,dc]=ENGINE.turn(PIECES[p.id].shift,p.rot);
  const along=(dx*dc+dy*dr)*(p.morph?-1:1),across=Math.abs(dx*dr-dy*dc);
  const extent=cell*g.base.s;
  const d=layout.dock;
  const inDock=Math.abs(q.x-d.x)<177*d.s&&Math.abs(q.y-d.y)<172*d.s;
  const onBar=g.index>=PIECES[p.id].split&&!p.slot?.mini;
  const willSlide=onBar&&along>6&&across<Math.max(15,along*.45)&&
    (p.placement?along<extent*1.28:inDock);
  if(willSlide){
    if(!g.sliding){previewLayers(p,p.rot);drawPos(p,g.base);drawBird(p)}
    g.sliding=true;g.preview=null;show(g.guide,false);
    g.amount=clamp(along/extent,0,1);
    slideTo(p,lerp(p.morph,1-p.morph,g.amount));
    return;
  }
  if(g.sliding){paint(p);g.sliding=false}
  const t=smooth(Math.min(1,g.distance/Math.max(65,103*g.base.s)));
  const s=lerp(g.base.s,layout.bs,t);
  const target={x:q.x-g.local.x*s,y:q.y-g.local.y*s,s};
  drawPos(p,target);p.token.setAttribute('transform','scale(1)');
  const placeable=snapAt(p,target);
  if(g.preview!==placeable){
    g.preview=placeable;
    show(g.guide,!!placeable);
    if(placeable){
      const v=boardPose(placeable);
      place(g.guide,v.x,v.y,v.s);
    }
  }
}
function beginDrag(g){
  const p=g.p;
  if(p.locked||p.moving||state.busy||state.won)return;
  g.drag=true;g.base=p.pos;
  p.f.classList.add('drag');$('pieces').append(p.f);
  show($('handles'),false);
  outlinePreview(g);
  redrawTargets(p);
}
function releasePiece(g,cancel=false){
  const p=g.p;
  if(g.frame)cancelAnimationFrame(g.frame);
  if(g.drag&&!cancel)moveFrame(g);
  gesture=null;
  if(!g.drag){
    if(!cancel&&g.distance<8){
      if(g.bird||p.locked||state.won)chirp(p);
      if(!p.locked&&!state.won&&!state.busy&&!p.moving){
        if(p.slot?.mini)selectPiece(p);
        else transformPiece(p,'rotate');
      }
    }
    return;
  }
  p.f.classList.remove('drag');g.guide.remove();
  const d=layout.dock;
  if(g.sliding){
    const value=lerp(p.morph,1-p.morph,g.amount);
    if(!cancel&&g.amount>=.28){transformPiece(p,'morph',value);return;}
    p.moving=true;
    p.stop=animate(168,t=>slideTo(p,lerp(value,p.morph,t)),()=>{
      p.moving=false;p.stop=null;paint(p);renderHandles();
    });
    redrawTargets();return;
  }
  if(!cancel&&g.preview){
    land(p,g.preview);
  }else if(!cancel&&p.placement&&Math.abs(g.point.x-d.x)<180*d.s&&Math.abs(g.point.y-d.y)<176*d.s){
    p.placement=null;state.active=p.id;
    repack(null,270);redrawTargets();AUDIO.play('snap');
  }else{
    if(!cancel)AUDIO.play('back');
    drawBird(p);tweenPos(p,originPose(p),310,()=>renderHandles(),spring,14*layout.bs);
    redrawTargets();renderHandles();
  }
}
function holdStart(g){
  if(activeReset)activeReset();
  g.began=performance.now();g.ticks=0;g.done=false;
  const ring=$('hold');
  ring.setAttribute('stroke-dashoffset',100);
  activeReset=animate(CONFIG.hold,(t,u)=>{
    g.progress=u;
    ring.setAttribute('stroke-dashoffset',100-100*u);
    if(Math.floor(5*u)>g.ticks){AUDIO.play('tick');g.ticks++;}
  },()=>{
    if(gesture!==g)return;
    g.done=true;
    g.el.classList.remove('pressed');
    ring.setAttribute('stroke-dashoffset',100);
    activeReset=null;resetGame();
  },t=>t);
}
function holdEnd(g){
  if(g.done)return;
  if(activeReset)activeReset();
  const initial=g.progress||0;
  activeReset=animate(290,(t,u)=>{
    const amount=initial*(1-t)+(initial<.24 ? .26*Math.sin(u*Math.PI) : 0);
    $('hold').setAttribute('stroke-dashoffset',100*(1-amount));
  },()=>{$('hold').setAttribute('stroke-dashoffset',100);activeReset=null});
  say('按住重來鍵 0.8 秒');
}
function down(e){
  if(gesture||e.button!==0||!e.isPrimary)return;
  e.preventDefault();AUDIO.unlock();
  const q=world(e),control=e.target.closest('.control'),egg=e.target.closest('[data-egg]');
  const g={id:e.pointerId,start:q,point:q,distance:0};
  if(state.help){
    if(control?.dataset.action==='close'||e.target.id==='veil'){
      g.action='close';g.el=$('close');
    }else return;
  }else if(control){
    g.el=control;g.action=control.dataset.action;
  }else{
    const hit=pieceHit(q);
    if(hit)Object.assign(g,hit);
    else if(egg)g.egg=egg;
    else return;
  }
  gesture=g;
  try{svg.setPointerCapture(e.pointerId)}catch{}
  if(g.el){
    g.el.classList.add('pressed');
    if(g.action==='reset')holdStart(g);
  }
}
function updatePointer(g,q){
  g.point=q;
  g.distance=Math.max(g.distance,Math.hypot(q.x-g.start.x,q.y-g.start.y));
  if(g.p&&!g.drag&&g.distance>=8)beginDrag(g);
}
function pointerMove(e){
  const g=gesture;
  if(!g||e.pointerId!==g.id)return;
  updatePointer(g,world(e));
  if(g.action==='reset'&&g.distance>52*layout.hs&&!g.done){
    cancelInput();return;
  }
  if(g.drag&&!g.frame)g.frame=requestAnimationFrame(()=>moveFrame(g));
}
function end(e,cancel=false){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  if(!cancel)updatePointer(g,world(e));
  if(g.p){releasePiece(g,cancel);return}
  gesture=null;
  if(g.el){
    g.el.classList.remove('pressed');
    if(g.action==='reset'){
      if(!cancel&&!g.done&&performance.now()-g.began>=CONFIG.hold){
        if(activeReset)activeReset();
        activeReset=null;g.done=true;resetGame();
      }else holdEnd(g);
      return;
    }
    if(!cancel&&g.action==='morph'&&g.distance<167*layout.dock.s){
      activate('morph');return;
    }
    if(!cancel&&g.distance<38*layout.hs)activate(g.action);
  }else if(!cancel&&g.egg&&g.distance<32)eggTap(g.egg);
}
function cancelInput(){
  if(gesture)end({pointerId:gesture.id},true);
}
function activate(action,keyboard=false){
  if(state.help&&action!=='close')return;
  switch(action){
    case 'sound': AUDIO.set(!AUDIO.on);AUDIO.play('on');hudState();break;
    case 'help': AUDIO.play();toggleHelp(true,keyboard);break;
    case 'close': AUDIO.play();toggleHelp(false,keyboard);break;
    case 'level': case 'next': AUDIO.play();nextLevel(action==='next');break;
    case 'easy': case 'hard':
      if(state.mode!==action){AUDIO.play('rotate');loadLevel(action,state.last[action]);}
      else AUDIO.play();
      break;
    case 'random': randomLevel();break;
    case 'hint': hint();break;
    case 'recall': recall();break;
    case 'morph':case 'rotate': {
      const p=state.items[state.active];
      if(p&&!p.moving&&!state.busy&&!state.won)transformPiece(p,action);
      break;
    }
  }
}
function keys(e){
  if(e.key==='Escape'){cancelInput();if(state.help)toggleHelp(false,true);return}
  if(e.key==='Tab'&&state.help){e.preventDefault();$('close').focus();return;}
  if(e.repeat||gesture||e.ctrlKey||e.metaKey||e.altKey)return;
  const btn=e.target.closest?.('.control');
  const on=e.key==='Enter'||e.key===' ';
  if(on&&btn){
    e.preventDefault();AUDIO.unlock();
    if(btn.dataset.action==='reset'){
      gesture={id:-1,el:btn,action:'reset',distance:0};holdStart(gesture);
    }else activate(btn.dataset.action,true);
    return;
  }
  if(state.help||state.busy||state.won)return;
  const f=e.target.closest?.('.floe'),p=f?state.items[+f.dataset.piece]:state.items[state.active];
  if(e.key==='?'||e.key==='h'){activate(e.key==='?'?'help':'hint',true);return}
  if(!p||p.moving)return;
  if(on||e.key.toLowerCase()==='m'||e.key.toLowerCase()==='r'){
    e.preventDefault();AUDIO.unlock();
    if(p.locked)chirp(p);
    else if(p.slot?.mini)selectPiece(p);
    else transformPiece(p,e.key.toLowerCase()==='m'?'morph':'rotate');
  }
}
function input(){
  svg.addEventListener('pointerdown',down);
  svg.addEventListener('pointermove',pointerMove);
  svg.addEventListener('pointerup',e=>end(e));
  svg.addEventListener('pointercancel',e=>end(e,true));
  svg.addEventListener('lostpointercapture',e=>end(e,true));
  svg.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('keydown',keys);
  document.addEventListener('keyup',e=>{if(gesture?.id===-1&&(e.key==='Enter'||e.key===' '))end({pointerId:-1},true)});
  window.addEventListener('blur',cancelInput);
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(spinId);
    spinId=requestAnimationFrame(()=>{
      cancelInput();measure();repack();redrawTargets();
      state.busy=false;if(!state.won)checkWin();
    });
  });
}
// EASTER_EGGS
const secrets=[];
function makeScenery(){
  // Fractions run from each outside edge toward the tray.
  const extras=[
    ['berglet',1,.705,.385,.84],['berglet',0,.64,.79,.68],
    ['flake',0,.53,.191,.59],['flake',0,.72,.257,.99],['flake',0,.09,.654,.59],
    ['flake',1,.72,.228,.57],['flake',1,.41,.29,.98],['flake',0,.91,.89,.53],
    ['fish',0,.728,.843,.99],['fish',1,.625,.758,-1.02],
    ['bubble',1,.62,.326,.9],['bubble',0,.82,.828,.67],['bubble',1,.807,.859,1.09]
  ];
  for(const [type,side,u,v,k] of extras){
    const el=group($('tidbits'),'secret');
    if(type==='fish'){
      el.setAttribute('data-egg','fish');
      el.innerHTML='<g class="swim"><g class="splash">'+icon('fishBody')+'<ellipse rx="54" ry="34" class="hit"/></g>'+
        '<g class="bubble">'+icon('bubble','transform="translate(27 -14) scale(.53)"')+'<circle cx="38" cy="-38" r="3.7" fill="#d5f2fd"/></g>'+
        '<g class="bubble" style="animation-delay:-3s">'+icon('bubble','transform="translate(33 -23) scale(.35)"')+'</g></g>';
    }else if(type==='flake'){
      el.setAttribute('data-egg','flake');
      el.innerHTML='<g class="rest"><g class="swivel"><g class="spark">'+icon(type)+'</g><circle class="hit" r="42"/></g></g>';
      el.querySelector('.spark').style.animationDelay=-(u+v)*6+'s';
    }else{
      el.style.pointerEvents='none';
      el.innerHTML='<g class="rest" opacity="'+(type==='bubble'?.72:.9)+'">'+icon(type)+'</g>';
    }
    el.firstElementChild.style.animationDelay=-(u+v)*4.4+'s';
    secrets.push({el,type,side,u,v,k});
  }
  for(const [side,u,v,r] of [[0,.857,.177,6],[0,.11,.525,6],[0,.791,.803,5],[0,.816,.775,4],[1,.42,.186,6],[1,.769,.694,3.5],[1,.802,.715,6],[1,.816,.818,6],[1,.17,.337,3]]){
    const el=group($('tidbits'));
    el.innerHTML='<circle r="'+r+'" fill="#d4f1f8" opacity=".43"/>';
    el.style.pointerEvents='none';
    secrets.push({el,type:'dot',side,u,v,k:1});
  }
}
function positionEggs(){
  const {X,Y,w,h,base,bx,by,bs,tall,dy,ds}=layout;
  for(const {el,type,side,u,v,k} of secrets){
    const room=side?X+w-bx-350*bs:bx-350*bs-X;
    const x=tall?X+w*(side?1-.25*(1-u):.25*(1-u)):(side?X+w-u*room:X+u*room);
    const y=tall?dy+(v-.56)*440*ds:Y+h*v;
    const scale=Math.min(base,w/1470)*Math.abs(k);
    place(el,x,y,scale);
    if(k<0)el.setAttribute('transform',move(x,y,scale)+' scale(-1 1)');
    const count=layout.remaining||0;
    const covered=!side&&!tall&&(
      (type==='berglet'&&count>1)||
      (type==='fish'&&count>2)||
      (type==='dot'&&count>1&&v>.4)||
      (type==='flake'&&count>2&&v<.4)||
      (type==='flake'&&v>.5&&v<.7&&x+27*scale+4>layout.dx-158*ds)||
      (type==='flake'&&v>.8&&w/h<1.58)||
      (type==='bubble'&&count>2));
    show(el,tall?(type==='fish'||type==='flake'&&v<.26):!covered);
  }
}
function restartCSS(el,cls,ms){
  clearTimeout(el.timeout);
  el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);
  el.timeout=setTimeout(()=>el.classList.remove(cls),ms);
}
function chirp(p){
  restartCSS(p.token,'happy',1150);AUDIO.play('bird');
}
function eggTap(el){
  const type=el.dataset.egg;
  restartCSS(el,'play',1230);AUDIO.play(type);
  if(type==='fish'){
    const pool=group(el,'spray');
    pool.style.pointerEvents='none';
    for(let i=0;i<6;i++)html(pool,icon('bubble'));
    const bubbles=[...pool.children];
    animate(1190,(t,u)=>{
      bubbles.forEach((b,i)=>{
        const k=clamp((u-i*.053)*1.4,0,1);
        place(b,23+Math.sin(k*7+i)*10+i*5,-8-k*(55+i*11),(.22+i*.066)*Math.sin(k*Math.PI));
      });
    },()=>pool.remove(),smooth);
  }
}
// GAME
const bank={};
const same=(a,b)=>!!(a&&b&&a.coverMask===b.coverMask&&a.penguinBit===b.penguinBit);
function selectPiece(p){
  if(!p||p.placement||state.busy)return;
  state.active=p.id;
  $('pieces').append(p.f);
  repack(null,235);AUDIO.play();
}
function transformPiece(p,action,startMorph=p.morph){
  if(p.locked||p.moving||state.busy||state.won)return;
  const start=p.pos,oldRot=p.rot,old=p.placement;
  if(action==='rotate')p.rot=(p.rot+1)&3;
  else p.morph=1-p.morph;
  p.cells=relCells(p.id,p.morph,p.rot);
  if(old)p.placement=snapAt(p,start,false);
  if(!p.placement)state.active=p.id;
  state.busy=true;
  $('pieces').append(p.f);
  if(old&&!p.placement)repack(p,250);else arrange();
  redrawTargets();show($('handles'),false);
  AUDIO.play(action);
  shiftAnimation(p,start,oldRot,startMorph,originPose(p),old&&!p.placement?380:267,()=>{
    state.busy=false;renderHandles();redrawTargets();checkWin();
  });
}
function land(p,placement){
  const onBoard=!!p.placement;
  p.placement=placement;
  state.busy=true;
  if(!onBoard)repack(p,265);else arrange();
  paint(p);redrawTargets();renderHandles();AUDIO.play('snap');
  tweenPos(p,boardPose(placement),190,()=>{
    if(state.current.targetPenguinMask&placement.penguinBit)burst(p.pos,7);
    state.busy=false;renderHandles();checkWin();
  });
}
function recall(){
  if(state.busy||state.won||state.active!==null)return;
  const p=state.items.find(piece=>!piece.locked&&!same(piece.placement,state.current.solution[piece.id]));
  if(!p)return;
  p.placement=null;state.active=p.id;
  $('pieces').append(p.f);
  repack(null,300);redrawTargets();AUDIO.play('back');
}
function hint(){
  if(state.busy||state.won)return;
  const solution=state.current.solution;
  const wrong=state.items.filter(p=>!same(p.placement,solution[p.id]));
  if(!wrong.length){checkWin();return;}
  const p=wrong.find(q=>q.placement)||wrong.find(q=>q.id===state.active)||wrong[0];
  const target=solution[p.id];
  state.busy=true;
  for(const other of state.items){
    if(other!==p&&other.placement&&(other.placement.coverMask&target.coverMask))other.placement=null;
  }
  const start=p.pos,rot=p.rot,morph=p.morph;
  Object.assign(p,{rot:target.rot,morph:target.morph,placement:target});
  $('pieces').append(p.f);
  repack(p,285);redrawTargets(p);AUDIO.play('hint');
  shiftAnimation(p,start,rot,morph,boardPose(target),610,()=>{
    goldenPulse(p);AUDIO.play('snap');
    state.busy=false;renderHandles();redrawTargets();checkWin();
  },62*layout.bs);
}
function celebrate(){
  const root=group($('fx'));
  const {bx,by,bs}=layout;
  const palette=['#ffe393','#e7faff','#d5caff','#a4eee5','#ffa883'];
  const flakes=[];
  place(root,bx,by,bs);
  for(let i=0;i<(reduced?14:52);i++){
    const fl=group(root);
    fl.style.opacity=0;
    fl.innerHTML=i%3===0?icon('flake'):icon('shine','color="'+palette[i%5]+'"');
    flakes.push({fl,x:Math.random()*705-353,delay:Math.random()*.43,amp:Math.random()*37+7,speed:1.18+Math.random()*.53,scale:(.58+.5*Math.random())*(i%3===0 ? .56 : 1)});
  }
  animate(3620,(_,u)=>{
    flakes.forEach(({fl,x,delay,amp,speed,scale},i)=>{
      const t=clamp((u-delay)*speed,0,1);
      if(!t||t===1){fl.style.opacity=0;return}
      fl.style.opacity=Math.min(1,t*6,(1-t)*5);
      fl.setAttribute('transform',move(x+amp*Math.sin(i+t*9),t*757-390,scale*(.85+.16*Math.sin(t*25)))+' rotate('+(i+t*182)+')');
    });
  },()=>root.remove());
}
function checkWin(){
  if(state.won||state.busy)return;
  let board=0,birds=0;
  for(const {placement:p} of state.items){
    if(!p||p.coverMask&board)return;
    board|=p.coverMask;birds|=p.penguinBit;
  }
  if(board!==FULL_MASK||birds!==state.current.targetPenguinMask)return;
  state.won=true;renderHandles();show($('dock'),false);
  for(const p of state.items){
    p.f.classList.remove('free');p.token.classList.add('dance');
  }
  AUDIO.play('win');celebrate();
  say('過關了！五隻企鵝都回家了。');
  $('reward').innerHTML=(state.mode==='easy'?[-28]:[-66,-26,14]).map(x=>icon('star','transform="'+move(x,0,state.mode==='easy'?1.13:.87)+'"')).join('');
  winTimer=setTimeout(()=>show($('next'),true),780);
}
function loadLevel(mode,index,special=null){
  state.epoch++;clearTimeout(winTimer);
  if(activeReset)activeReset();
  $('hold').setAttribute('stroke-dashoffset',100);
  const level=special||bank[mode][index];
  Object.assign(state,{mode,level:index,current:level,active:null,won:false,busy:false,random:!!special});
  state.last[mode]=index;
  show($('next'),false);show($('dock'),true);
  $('fx').replaceChildren();$('guides').replaceChildren();
  document.querySelectorAll('.spray').forEach(a=>a.remove());
  if(!state.items.length)state.items=PIECES.map((_,i)=>makeFloe(i));
  for(const p of state.items){
    stopMotion(p);
    const locked=level.fixedPlacements.find(a=>a.pieceId===p.id);
    p.f.classList.remove('drag');
    p.token.classList.remove('happy','dance');
    Object.assign(p,{placement:locked||null,rot:locked?.rot??0,morph:locked?.morph??0,locked:!!locked});
    if(!p.locked&&state.active===null)state.active=p.id;
  }
  repack();redrawTargets();hudState();
  say((mode==='easy'?'簡單模式':'挑戰模式')+(special?'，隨機關卡':'，第 '+(index+1)+' 關'));
}
function resetGame(){
  AUDIO.play('reset');loadLevel(state.mode,state.level,state.random?state.current:null);
  burst({x:layout.bx,y:layout.by,s:layout.bs},12);
}
function nextLevel(afterWin){
  if(afterWin&&state.random){randomLevel();return}
  loadLevel(state.mode,(state.level+1)%bank[state.mode].length);
}
function remember(level){
  const set=state.keys[level.mode];set.add(ENGINE.key(level));set.add('t'+level.targetPenguinMask);
}
function randomLevel(){
  const mode=state.mode,seed=Math.floor(Math.random()*4294967296);
  let lv=ENGINE.generateUniqueLevel(mode,seed,state.keys[mode]);
  if(!lv){
    const previous=state.current;
    state.keys[mode].clear();bank[mode].forEach(remember);remember(previous);
    lv=ENGINE.generateUniqueLevel(mode,seed+1,state.keys[mode]);
  }
  if(!lv){nextLevel(false);return;}
  remember(lv);AUDIO.play('rotate');loadLevel(mode,state.level,lv);
}
// SELF_CHECK
function SELF_CHECK(){
  const {isConnectedPolyomino,popcount,solveBoard,validateLevel}=ENGINE;
  for(const def of PIECES)for(const m of [0,1]){
    const cells=def.cells[m],bird=def.penguin[m];
    console.assert(cells.length===5&&new Set(cells.map(String)).size===5&&isConnectedPolyomino(cells),'浮冰形狀錯誤');
    console.assert(cells.some(([r,c])=>r===bird[0]&&c===bird[1]),'企鵝必須在浮冰上');
  }
  for(const list of ENGINE.placements){
    const distinct=new Set();
    for(const p of list){
      console.assert(popcount(p.coverMask)===5&&popcount(p.penguinBit)===1&&(p.coverMask&p.penguinBit)===p.penguinBit,'佔格錯誤');
      distinct.add([p.coverMask,p.penguinBit].join());
    }
    console.assert(distinct.size===list.length,'重複佔格');
  }
  for(const mode of ['easy','hard']){
    const levels=bank[mode]=PRESETS[mode].map(p=>ENGINE.readPreset(mode,p)),seen=new Set();
    console.assert(levels.length===(mode==='easy'?8:10),'關卡數量錯誤');
    for(const lv of levels){
      const key=ENGINE.key(lv), locks=lv.fixedPlacements.length;
      const result=solveBoard(lv.targetPenguinMask,lv.fixedPlacements,2);
      console.assert((mode==='easy'?[3,4]:[0,1]).includes(locks),'固定浮冰數量錯誤');
      console.assert(validateLevel(lv).valid&&result.solutionCount===1,'每個關卡需要唯一解');
      console.assert(result.solutions[0].every((p,i)=>same(p,lv.solution[i])),'預設解答不符');
      console.assert(!seen.has(key),'關卡重複');
      seen.add(key);remember(lv);
    }
  }
  const impossible=solveBoard(0b11111,[]);
  console.assert(impossible.solutionCount===0&&!impossible.solutions.length,'無解情形錯誤');
}
SELF_CHECK();
makeIce();
makeScenery();
hud();
measure();
loadLevel('easy',3);
input();
