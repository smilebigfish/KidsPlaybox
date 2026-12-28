'use strict';
// 1. CONFIG
const CONFIG = {
  width:1600,height:900,hold:800,ink:'#4A3525',paper:'#FAF5EA',water:'#8EC5D6',grass:'#8DB563',wood:'#B98552',
  names:['兔子','狐狸','烏龜','小熊','浣熊','小鴨','松鼠','青蛙','小貓','熊貓','小豬','小狗'],
  animals:['rabbit','fox','turtle','bear','raccoon','duck','squirrel','frog','cat','panda','pig','dog'],
  modes:[
    {name:'簡單',grids:[[2,2,3],[2,2,4],[2,3,5]],rocks:[0],max:1,doubles:0,starter:0,scale:1.22},
    {name:'普通',grids:[[3,3,8],[3,3,7],[3,3,8],[3,3,6]],rocks:[0,0,1],max:2,doubles:.28,starter:2,scale:1},
    {name:'困難',grids:[[4,4,9],[4,4,10],[4,4,11]],rocks:[1,2],max:2,doubles:.42,starter:0,scale:.79}
  ]
};
// 2. PRESETS
const PRESETS = [
  {"rows":2,"cols":2,"max":1,"islands":[{"id":0,"r":0,"c":0,"target":1,"animal":"rabbit"},{"id":1,"r":0,"c":1,"target":2,"animal":"fox"},{"id":2,"r":1,"c":1,"target":1,"animal":"turtle"}],"rocks":[],"solution":[{"u":0,"v":1,"count":1},{"u":1,"v":2,"count":1}]},
  {"rows":2,"cols":2,"max":2,"islands":[{"id":0,"r":0,"c":0,"target":4,"animal":"rabbit"},{"id":1,"r":0,"c":1,"target":3,"animal":"fox"},{"id":2,"r":1,"c":0,"target":4,"animal":"turtle"},{"id":3,"r":1,"c":1,"target":3,"animal":"bear"}],"rocks":[],"solution":[{"u":0,"v":1,"count":2},{"u":0,"v":2,"count":2},{"u":1,"v":3,"count":1},{"u":2,"v":3,"count":2}]},
  {"rows":2,"cols":3,"max":2,"islands":[{"id":0,"r":0,"c":0,"target":2,"animal":"rabbit"},{"id":1,"r":0,"c":1,"target":3,"animal":"fox"},{"id":2,"r":0,"c":2,"target":2,"animal":"turtle"},{"id":3,"r":1,"c":0,"target":2,"animal":"bear"},{"id":4,"r":1,"c":2,"target":1,"animal":"raccoon"}],"rocks":[],"solution":[{"u":0,"v":1,"count":1},{"u":0,"v":3,"count":1},{"u":1,"v":2,"count":2},{"u":3,"v":4,"count":1}]},
  {"rows":3,"cols":3,"max":2,"islands":[{"id":0,"r":0,"c":0,"target":2,"animal":"rabbit"},{"id":1,"r":0,"c":1,"target":2,"animal":"fox"},{"id":2,"r":0,"c":2,"target":3,"animal":"turtle"},{"id":3,"r":1,"c":0,"target":3,"animal":"bear"},{"id":4,"r":1,"c":2,"target":2,"animal":"raccoon"},{"id":5,"r":2,"c":0,"target":2,"animal":"duck"}],"rocks":[{"r":1,"c":1}],"solution":[{"u":0,"v":1,"count":1},{"u":0,"v":3,"count":1},{"u":1,"v":2,"count":1},{"u":2,"v":4,"count":2},{"u":3,"v":5,"count":2}]},
  {"rows":3,"cols":3,"max":2,"islands":[{"id":0,"r":0,"c":0,"target":4,"animal":"rabbit"},{"id":1,"r":0,"c":2,"target":3,"animal":"fox"},{"id":2,"r":1,"c":0,"target":3,"animal":"turtle"},{"id":3,"r":1,"c":1,"target":4,"animal":"bear"},{"id":4,"r":1,"c":2,"target":2,"animal":"raccoon"},{"id":5,"r":2,"c":0,"target":1,"animal":"duck"},{"id":6,"r":2,"c":1,"target":4,"animal":"squirrel"},{"id":7,"r":2,"c":2,"target":1,"animal":"frog"}],"rocks":[],"solution":[{"u":0,"v":1,"count":2},{"u":0,"v":2,"count":2},{"u":1,"v":4,"count":1},{"u":2,"v":3,"count":1},{"u":3,"v":4,"count":1},{"u":3,"v":6,"count":2},{"u":5,"v":6,"count":1},{"u":6,"v":7,"count":1}]},
  {"rows":4,"cols":4,"max":2,"islands":[{"id":0,"r":0,"c":0,"target":3,"animal":"bear"},{"id":1,"r":0,"c":3,"target":4,"animal":"raccoon"},{"id":2,"r":1,"c":1,"target":1,"animal":"squirrel"},{"id":3,"r":1,"c":3,"target":3,"animal":"frog"},{"id":4,"r":2,"c":0,"target":1,"animal":"duck"},{"id":5,"r":2,"c":2,"target":2,"animal":"dog"},{"id":6,"r":2,"c":3,"target":4,"animal":"pig"},{"id":7,"r":3,"c":1,"target":3,"animal":"cat"},{"id":8,"r":3,"c":3,"target":3,"animal":"rabbit"}],"rocks":[{"r":1,"c":2},{"r":3,"c":0}],"solution":[{"u":5,"v":6,"count":2},{"u":2,"v":7,"count":1},{"u":3,"v":6,"count":1},{"u":0,"v":4,"count":1},{"u":7,"v":8,"count":2},{"u":1,"v":3,"count":2},{"u":0,"v":1,"count":2},{"u":6,"v":8,"count":1}]}
];
// 3. ENGINE
const ENGINE = (()=>{
  function buildCandidateEdges(p){
    const edges=[], occupied=[...p.islands,...p.rocks];
    for(const [u,a] of p.islands.entries())for(const [v,b] of p.islands.entries()){
      if(u>=v || (a.r!==b.r && a.c!==b.c))continue;
      if(!occupied.some(q=>q!==a&&q!==b&&q.r>=Math.min(a.r,b.r)&&q.r<=Math.max(a.r,b.r)&&q.c>=Math.min(a.c,b.c)&&q.c<=Math.max(a.c,b.c)))edges.push({u,v});
    }
    return edges;
  }
  function edgesCross(e,f,islands){
    let a=islands[e.u],b=islands[e.v],c=islands[f.u],d=islands[f.v];
    if((a.r===b.r)===(c.r===d.r))return false;
    if(a.r!==b.r)[a,b,c,d]=[c,d,a,b];
    return Math.min(a.c,b.c)<c.c&&c.c<Math.max(a.c,b.c)&&Math.min(c.r,d.r)<a.r&&a.r<Math.max(c.r,d.r);
  }
  function isConnected(n,counts,edges){
    if(!n)return false;
    const adj=Array.from({length:n},()=>[]),q=[0],seen=new Set(q);
    edges.forEach(({u,v},i)=>{if(counts[i]>0){adj[u].push(v);adj[v].push(u)}});
    for(const v of q)for(const u of adj[v])if(!seen.has(u)){seen.add(u);q.push(u)}
    return seen.size===n;
  }
  function evaluateBoard(p,counts){
    const edges=buildCandidateEdges(p),deg=p.islands.map(()=>0),crossings=[];
    let valid=edges.length===counts.length;
    edges.forEach(({u,v},i)=>{
      const k=counts[i]??0;
      if(!Number.isInteger(k)||k<0||k>(p.max??2))valid=false;
      deg[u]+=k;deg[v]+=k;
      if(k)for(let j=0;j<i;j++)if(counts[j]&&edgesCross(edges[i],edges[j],p.islands))crossings.push([i,j]);
    });
    const connected=isConnected(deg.length,counts,edges),matched=deg.every((d,i)=>d===p.islands[i].target);
    return {degrees:deg,crossings,connected,matched,isWin:valid&&connected&&matched&&!crossings.length};
  }
  function countSolutions(p,limit=2){
    const edges=buildCandidateEdges(p),n=p.islands.length,max=p.max??2;
    const counts=edges.map(()=>0),need=p.islands.map(a=>a.target),cap=need.map(()=>0);
    const conflicts=edges.map((e,i)=>edges.map((f,j)=>j<i&&edgesCross(e,f,p.islands)?j:-1).filter(j=>j>=0));
    let found=0;
    function solve(i){
      if(found>=limit)return;
      cap.fill(0);
      for(let j=i;j<edges.length;j++){
        if(conflicts[j].some(k=>counts[k]))continue;
        const {u,v}=edges[j],slots=Math.min(max,need[u],need[v]);
        cap[u]+=slots;cap[v]+=slots;
      }
      if(need.some((v,j)=>v<0||v>cap[j]))return;
      if(i===edges.length){if(isConnected(n,counts,edges))found++;return}
      const {u,v}=edges[i],upper=conflicts[i].some(k=>counts[k])?0:Math.min(max,need[u],need[v]);
      for(let k=upper;k>=0&&found<limit;k--){
        counts[i]=k;need[u]-=k;need[v]-=k;solve(i+1);need[u]+=k;need[v]+=k;
      }
      counts[i]=0;
    }
    solve(0);return found;
  }
  const key=p=>[p.rows,p.cols,p.max,...[...p.islands,...p.rocks].map(a=>''+a.r+a.c+(a.target??'x')).sort()].join('-');
  const answer=p=>buildCandidateEdges(p).map(e=>p.solution.find(x=>x.u===e.u&&x.v===e.v)?.count||0);
  function shuffle(a){
    a=a.slice();
    for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}
    return a;
  }
  function generate(mode,avoid=[],shape=null){
    const spec=CONFIG.modes[mode];
    for(let attempt=0;attempt<1600;attempt++){
      const [rows,cols,n]=shape||shuffle(spec.grids)[0],k=shape?shape[3]:shuffle(spec.rocks)[0];
      const cells=shuffle(Array.from({length:rows*cols},(_,i)=>i)).slice(0,n+k);
      const pos=i=>({r:Math.floor(i/cols),c:i%cols}),animals=shuffle(CONFIG.animals);
      const p={rows,cols,max:spec.max,islands:cells.slice(0,n).sort((a,b)=>a-b).map((v,id)=>({id,...pos(v),target:0,animal:animals[id]})),rocks:cells.slice(n).map(pos),solution:[]};
      const edges=buildCandidateEdges(p),counts=edges.map(()=>0),group=p.islands.map(a=>a.id);
      if(edges.length<n-1)continue;
      if(k&&buildCandidateEdges({...p,rocks:[]}).length===edges.length)continue;
      if(mode===2&&attempt<90&&!edges.some(e=>edges.some(f=>edgesCross(e,f,p.islands))))continue;
      for(const i of shuffle(edges.map((_,j)=>j))){
        const e=edges[i],{u,v}=e;
        if(group[u]===group[v]&&Math.random()<.71)continue;
        if(edges.some((f,j)=>counts[j]&&edgesCross(e,f,p.islands)))continue;
        const a=group[u],b=group[v];group.forEach((x,j)=>{if(x===a)group[j]=b});
        const count=Math.random()<spec.doubles?2:1;
        counts[i]=count;p.islands[u].target+=count;p.islands[v].target+=count;p.solution.push({...e,count});
      }
      if(new Set(group).size!==1||p.islands.some(a=>a.target>6)||(mode>0&&!counts.includes(2))||avoid.slice(mode===0?-7:-18).includes(key(p)))continue;
      if(countSolutions(p)===1)return p;
    }
    if(shape)throw Error('shape');
    const fallback=PRESETS.filter(p=>p.max===spec.max&&(mode!==2||p.rows===4)&&(mode!==1||p.rows===3));
    return shuffle(fallback).find(p=>key(p)!==avoid.at(-1))||fallback[0];
  }
  return {buildCandidateEdges,edgesCross,isConnected,evaluateBoard,countSolutions,key,answer,generate,shuffle};
})();
// 4. AUDIO
const AUDIO=(()=>{
  let ctx,bus,muted=false;
  function unlock(){
    if(muted)return;
    try{
      if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.36;bus.connect(ctx.destination)}
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function note(f,d=.18,t=0,v=.3,end=f,type='sine'){
    if(!ctx||muted)return;
    let start=ctx.currentTime+t,o=ctx.createOscillator(),gain=ctx.createGain();o.type=type;
    o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end,start+d*.77);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(v,start+.008);gain.gain.exponentialRampToValueAtTime(.0001,start+d);
    o.connect(gain);gain.connect(bus);o.start(start);o.stop(start+d+.01);
  }
  function wood(f,t=0,d=.29){note(f,d,t,.5,f*.95);note(f*2.76,d*.32,t,.14);note(f*.6,.08,t,.28,f*.32,'triangle')}
  function play(s,i=0){
    if(s==='win')[392,494,587,784,988,1175,1568].forEach((f,j)=>wood(f,j*.115,.64));
    if(s==='bridge'){if(i)wood(i===1?260:392);else for(let j=0;j<4;j++)note(720-j*90,.17,j*.045,.22,200+j*85)}
    if(s==='beaver'){wood(330);wood(440,.16)}
    if(s==='water')note(430,.23,0,.34,1220);
    if(s==='tap')wood(586,0,.2);
    if(s==='animal'){
      const f=[784,659,330,294,494,988,587,392,880,330,440,523][i]||523;
      note(f*.82,.19,0,.31,f*1.3,i===3||i===2?'triangle':'sine');note(f*1.25,.23,.078,.22,f);
    }
  }
  return {play,unlock,get muted(){return muted},toggle(){muted=!muted;if(bus)bus.gain.value=muted?0:.36;unlock();play('tap')}};
})();
// 5. RENDERER
const RENDERER=(()=>{
 const svg=document.getElementById('pond'), $=id=>document.getElementById(id),ink='#54311e',outline='#654025';
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const g=(x,y,s,body,extra='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${body}</g>`;
 const turn=(angle,body,x=0,y=0)=>`<g transform="rotate(${angle} ${x} ${y})">${body}</g>`;
 const shape=(d,f='none',s=outline,w=3,ex='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${ex}/>`;
 const line=(d,c=ink,w=3,ex='')=>shape(d,'none',c,w,ex);
 const ell=(x,y,a,b,c,s='none',w=3,ex='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}" ${ex}/>`;
 const dot=(x,y,r,f,s='none',w=3,ex)=>ell(x,y,r,r,f,s,w,ex);
 const rect=(x,y,w,h,r,f,c='none',sw=3,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${sw}" ${ex}/>`;
 const label=(x,y,t,size,color=ink,w=.9)=>`<text x="${x}" y="${y}" font-size="${size}" style="fill:${color};stroke:${color};stroke-width:${w}">${t}</text>`;
 const use=(id,x=0,y=0,s=1,extra='')=>g(x,y,s,`<use href="#${id}"/>`,extra);
 const hot=(type,id,title)=>`data-act="${type}" data-id="${id}" aria-label="${title}" role="button" tabindex="0"`;
 const both=f=>f+`<g transform="scale(-1 1)">${f}</g>`;
 const grad=(k,a,b,c)=>`<linearGradient id="${k}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".56" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
 const fill=k=>`url(#${k})`;
 const seed=(n)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 function flower(color){
   return rep(6,i=>turn(i*60,ell(0,-10,5.6,9,color,'#93672b',1.35)))+dot(0,0,6,'#ffc549','#a76227',1.6)+dot(-2,-2,2,'#fff999');
 }
 function defs(){
  return `<defs>
  <filter id="grain" x="0%" y="0%" width="100%" height="100%"><feTurbulence baseFrequency=".49" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/></filter>
  <filter id="shadow" x="-35%" y="-35%" width="170%" height="190%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#402816" flood-opacity=".26"/></filter>
  ${[['river','#9adae0','#7ac7d3','#65b7ca'],['bank','#e2e992','#c2d773','#a7c85f'],['bush','#9cca5d','#70a74e','#49804e'],['turf','#e0ed86','#c4df65','#96c34e'],['earth','#d9a960','#b97a43','#985738'],['bark','#ffd392','#e7a65d','#c78042'],['wood','#ffe6ad','#f8c87e','#eaa15a'],['cream','#fff9d7','#fff1c9','#f5d190'],['white','#fffdf2','#fff3dd','#e8c79f'],['orange','#ffb051','#f48837','#cf5825'],['bear','#ce8d52','#ad6435','#814428'],['shell','#c0df5a','#88bb45','#528938'],['gold','#fff57b','#ffda44','#ffad22'],['grey','#bbafa7','#988779','#736459'],['pink','#ffbda7','#f99586','#e27a69'],['stone','#d8d4b6','#ada88f','#847b68']].map(a=>grad(...a)).join('')}
  <g id="paw">${shape('M-13 7Q-10 2 -6 -2Q0 -10 7 -1Q17 9 12 13Q9 16 1 13Q-10 17 -13 11Z','currentColor','none')+both(turn(-24,ell(-13,-10,4.2,6,'currentColor'),-13,-10)+ell(-5,-14,4.1,6.2,'currentColor'))}</g>
  <g id="star">${shape('M0 -14 Q2 -2 11 0 Q2 2 0 14 Q-2 2 -11 0 Q-2 -2 0 -14Z','#ffe260','#fff9ce',2)}</g>
  <g id="daisy">${flower('#fffce0')}</g><g id="buttercup">${flower('#ffcf44')}</g>
  <g id="grass">${shape('M-17 0Q-18 -6 -26 -14Q-13 -14 -7 -5Q-6 -21 1 -27Q6 -20 4 -6Q12 -17 22 -17Q14 -10 13 0','#83b445','#638737',2)}</g>
  <g id="sprout">${line('M-8 0l-5 -8M0 -3l-1 -13M7 -1l5 -8','#729239',3.6)}</g>
  <g id="rock">${shape('M-28 7L-19 -9Q-10 -20 7 -17L18 -12L28 5Q30 16 10 16L-17 15Q-31 13 -28 7Z',fill('stone'),'#685739',2.4)+shape('M-19 -6L-7 -15L8 -14L15 -9L0 -6L-8 2Z','#eae5c8','none')+line('M-18 10l16 2 13 -1','#746352',2)}</g>
  <g id="mush">${shape('M-6 -6Q-13 19 0 20Q13 20 6 -6',fill('white'))+shape('M-23 -5Q-16 -29 0 -29Q18 -27 24 -5Q25 4 0 3Q-25 4 -23 -5Z','#e9623d')+dot(-11,-12,4,'#fff1bf')+dot(5,-20,5,'#fff4d7')+dot(14,-7,3,'#ffeebc')+line('M-17 -13Q-12 -22 -5 -24','#ffac74',2)}</g>
  </defs>`;
 }
 const eye=(x,y,r=6.2)=>g(x,y,1,'<g class="eye">'+dot(0,0,r,'#3b2219','#452417',1)+dot(-r*.29,-r*.38,r*.33,'white')+dot(r*.39,r*.36,r*.14,'#fff7d7')+'</g>');
 const nose=(c=ink)=>shape('M-6 -2C-6 -6 7 -6 6 -2Q6 1 0 4Q-6 2 -6 -2',c,ink,1.6)+ell(-2,-2,2,1,'#fff6d4');
 const fur='#fff4d5',rose='#f5947b';
 function animal(name){
   const rabbit=name==='rabbit',fox=name==='fox',bear=name==='bear',beav=name==='beaver',rac=name==='raccoon',squ=name==='squirrel',frog=name==='frog',turt=name==='turtle',duck=name==='duck',panda=name==='panda',pig=name==='pig',dog=name==='dog',cat=name==='cat';
   let col=fill(rabbit||panda?'white':fox||squ?'orange':rac?'grey':turt||frog?'shell':duck?'gold':pig?'pink':cat||dog?'wood':'bear');
   let parts='',detail='',face='',head='',ears='',feet='';
   if(turt){
     parts=both(ell(27,49,14,12,col))+shape('M-56 29Q-79 27 -76 14Q-61 22 -46 11',col)+shape('M-61 31C-60 -26 -7 -46 27 -10Q39 6 40 30Z',fill('shell'));
     detail=shape('M-53 19L-42 -4L-25 -6L-16 9L-28 26L-45 24Z M-23 -7L-9 -20L8 -16L13 -1L-14 7Z M-12 10L13 2L29 24L-19 27Z','#699d3c','#416e33',2.6)+line('M-53 4Q-40 -17 -19 -17','#e7f77c',4);
     parts+=shape('M-61 23Q-19 34 37 19Q49 20 42 34Q4 57 -53 37Q-67 32 -61 23',fill('cream'));
     head=shape('M18 26Q24 18 16 7C-3 -40 64 -56 73 -8Q80 17 51 24Q49 54 28 52Q13 51 18 26',fill('shell'));
     face=eye(38,-10)+eye(62,-11,5)+ell(30,2,7,4,rose)+line('M43 4Q51 12 59 3',ink,2.6)+line('M24 -20Q30 -30 42 -30','#e4f984',4);
     feet=ell(-33,46,13,14,col)+ell(23,48,13,14,col);
   }else if(duck){
     parts=shape('M-14 37L-16 54Q-26 65 -5 62L4 57L21 62Q33 60 19 53L17 33Z','#ff9631')+shape('M-13 1C-59 -36 -9 -73 9 -60Q-2 -75 14 -67L21 -60Q63 -55 55 -16Q56 -2 33 5C65 66 -39 75 -59 24Q-69 1 -56 11Q-36 19 -13 1Z',col);
     face=shape('M-44 20Q-23 16 -11 12C24 9 5 49 -25 39Q-39 36 -44 20Z',fill('gold'))+line('M-33 24Q-24 28 -17 23','#f3ae22',2.6)+eye(9,-28,6.6)+eye(44,-28,5.3)+ell(1,-15,9,5,rose)+shape('M21 -15Q27 -26 37 -20L57 -14Q61 -6 40 -4Q25 3 19 -10Z','#ff9731',ink,2.5)+line('M24 -12Q36 -8 51 -12','#ad5926',2)+line('M-25 -32Q-22 -47 -7 -49','#fff8ab',5);
   }else if(frog){
     parts=both(turn(30,ell(40,35,17,29,col),40,35)+shape('M29 44L55 45Q69 46 54 51Q67 58 50 57Q49 66 34 56L18 53',col))+ell(0,26,36,34,col);
     detail=ell(0,32,24,24,'#fff1a3');
     head=shape('M-50 -21C-64 -68 -20 -74 -11 -52L12 -52C24 -78 65 -60 51 -22C75 21 -65 25 -50 -21Z',col);
     face=both(dot(32,-41,15,'#fffad8',ink,2)+eye(32,-42,10)+ell(39,-14,8,5,rose)+dot(6,-23,1.9,'#527326'))+line('M-24 -13Q0 9 24 -13',ink,3);
     feet=both(shape('M16 24L9 52Q4 65 14 58Q21 67 23 57Q36 58 26 50L29 24',col));
   }else{
     if(squ)parts+=shape('M-20 49C-90 69 -95 -48 -54 -47C-21 -51 -27 -6 -50 -16C-34 -1 -15 -8 -18 7Z',col);
     if(squ)detail+=line('M-30 37C-75 30 -81 -36 -54 -35Q-38 -34 -45 -26','#ffd38a',6);
     if(fox||rac||cat)parts+=shape('M12 44Q51 33 52 5Q53 -15 79 -21Q72 -4 80 18Q82 64 15 53Z',col);
     if(fox||rac||cat)detail+=shape('M54 5Q57 -12 76 -18Q72 -4 78 14L69 8L66 14Z',rac?'#44322a':fur,'none')+(rac?line('M52 18L73 31M41 37L50 50','#463935',10):'');
     if(beav){parts+='<g id="tail" style="transform-origin:43px 46px">'+turn(42,ell(63,23,19,43,'#965831'),63,23)+turn(42,line('M51 0l27 20M47 15l29 22M48 31l22 17M74 1L47 19M78 15L48 36M77 33L57 49','#60361e',2),63,23)+'</g>'}
     parts+=shape('M-25 -1Q-44 19 -33 48Q-26 62 0 59Q30 62 34 45Q40 21 25 -3Z',col);
     detail+=ell(0,33,23,24,beav||bear?'#f3bf80':fur);
     const limb=panda?'#433832':col;
     feet=both(turn(-19,ell(-28,49,15,13,limb),-28,49)+turn(-19,ell(-28,50,8,7,bear||beav?'#925432':'#f5bc90','none'),-28,50)+shape('M-32 17Q-36 43 -19 39Q-12 37 -17 20',limb));
     if(rabbit)ears=both(turn(-14,ell(-23,-65,14,38,col)+ell(-23,-66,7,28,'#ffa897'),-23,-65));
     else if(fox||rac||squ||cat||pig)ears=both(shape('M-46 -26Q-58 -72 -45 -69Q-25 -65 -12 -46Z',col)+shape('M-41 -37L-44 -59L-26 -47Z',rac?'#50413a':'#faad90',ink,1.8));
     else if(dog)ears=both(turn(18,ell(-42,-30,17,29,fill('bear')),-42,-30));
     else ears=both(dot(36,-44,17,panda?'#48352c':col,ink,3)+dot(36,-44,10,panda?'#715042':'#ec9b72',ink,2));
     head=shape(fox||rac?'M-52 -20Q-46 -55 0 -54Q45 -55 52 -20L60 -14L53 -11L57 -6Q35 16 0 17Q-35 16 -57 -6L-53 -11L-60 -14Z':'M-48 -15C-47 -40 -27 -55 0 -54C28 -55 48 -39 48 -13C51 8 27 19 0 17C-31 18 -52 6 -48 -15Z',col);
     if(fox||rac)face+=shape('M-54 -11Q-28 -18 0 1Q27 -17 54 -11Q32 14 0 15Q-35 13 -54 -11',fur,'none');
     if(rac)face+=both(shape('M-47 -14Q-22 -44 -4 -16L-11 -3Q-30 9 -47 -14','#47342a','none')+shape('M-38 -29Q-27 -43 -13 -30Q-25 -33 -38 -29',fur,'none'));
     if(panda||dog)face+=turn(25,ell(-21,-15,13,16,'#574036'),-21,-15)+(panda?turn(-25,ell(21,-15,13,16,'#574036'),21,-15):'');
     if(bear||beav||dog||squ)face+=ell(0,0,18,13,bear||beav?'#f6c58b':fur);
     if(cat||squ)face+=both(line('M-9 -49l2 9','#ca7037',5))+line('M0 -50v13','#ca7037',5);
     face+=both(eye(21,-15,rabbit?6:6.4)+ell(32,-3,7.5,4.5,rose,'none',0,'opacity=".85"'));
     if(beav)face+=rect(-7,5,14,13,3,'#fffeea',ink,2)+line('M0 6v10',ink,1.4);
     face+=pig?ell(0,-2,15,10,'#fe947e',ink,2.4)+both(ell(6,-2,2.5,4,ink)):g(0,-4,beav||bear?1.25:.88,nose(rabbit?'#d97568':ink))+line('M0 0v3M-9 2Q-6 9 0 3Q6 9 9 2',ink,2.1);
     if(rabbit||cat)face+=both(line('M-39 -5l-15 -3M-40 0l-13 3','#825637',1.8));
     face+=line('M-24 -42Q-16 -47 -8 -46','#ffedbf',3,'opacity=".65"');
     if(beav)feet+=shape('M-35 31Q0 38 35 31L35 40Q0 47 -35 40Z','#76411e',ink,2)+rect(-10,32,20,13,3,'#ffbf39',ink,2)+rect(-5,36,10,5,1,ink);
   }
   const body=parts+detail+ears+head+face+feet;
   const edge=(parts.replace(/<g id="tail".*?<\/g><\/g>/,'')+ears+head+feet).replace('id="tail"','').replace(/stroke="[^"]*"/g,'stroke="currentColor"').replace(/stroke-width="[^"]*"/g,'stroke-width="var(--edge)"');
   return `<g style="color:#794622;--edge:11" transform="translate(0 2)">${edge}</g><g style="color:#ffdfa2;--edge:8">${edge}</g>${body}`;
 }
 function bush(x,y,s=1){
   return g(x,y,s,shape('M-104 23Q-119 -18 -82 -16Q-83 -54 -50 -43Q-35 -79 -6 -51Q21 -81 39 -40Q78 -54 76 -24Q110 -26 109 17Q86 45 61 32Q45 61 18 42Q-9 65 -35 44Q-65 54 -79 30Q-100 40 -104 23Z',fill('bush'),'#4d6832',3)+line('M-75 -17Q-70 -35 -55 -30M-42 -41Q-34 -53 -24 -47M6 -50Q18 -57 27 -45','#c5df72',5)+rep(6,i=>turn(i*54,ell(44,6,4,10,'#b4d667')))+use('daisy',-35,-12,.6)+use('buttercup',14,-7,.47)+use('daisy',58,4,.55));
 }
 function reeds(x,y,s){
   return g(x,y,s,`<g class="reed">${both(shape('M0 0Q-5 -72 -49 -105Q-23 -57 -17 0','#7ca841','#4c652d',2.6)+shape('M-16 2Q-28 -32 -66 -49Q-31 -13 -29 0','#bfd357','#4c652d',2.6))+shape('M-9 0Q-13 -95 6 -126Q0 -42 9 0','#629340','#49682d',2)+[[-23,-111,-12],[23,-87,17]].map(([a,b,r])=>turn(r,line('M0 0V'+(b-28),'#684627',4)+rect(-9,b-18,18,44,9,'#9c5e31',ink,2.5)+line('M-4 '+(b-11)+'v20','#d89550',3),0,0)).join('')}</g>`);
 }
 function tree(x,y,s){
    return g(x,y,s,ell(4,9,86,17,'#82923c')+shape('M-66 9Q-21 -45 -35 -122L-89 -190L-66 -198L-21 -152L-21 -326H37L27 -173L75 -215L87 -189L36 -120Q20 -35 68 12L27 0Q20 25 2 12L-10 3L-41 19L-35 4Z',fill('earth'),'#653b21',4)+line('M-18 -192Q7 -80 -22 -24M5 -166Q-2 -107 13 -55M20 -113Q10 -54 40 -12M-26 -96L-21 -62','#854c29',4)+line('M-15 -123Q-5 -75 -18 -41','#e8ac63',4)+bush(1,-256,1.7)+bush(-46,-202,1.04)+bush(87,-234,1.31)+use('grass',-57,4,1.14)+use('grass',51,14,1));
 }
 function banks(){
   const rng=seed(251),side=(right)=>{
     const d=right?'M-450 -500H402L378 -170C344 30 218 44 261 206S318 357 260 460S198 606 256 697S267 820 343 935L391 1350H-450Z':'M-450 -500H346L356 -60C390 118 230 243 276 324S306 401 234 505S265 659 292 747S268 831 385 974L421 1320H-450Z';
     let dirt='';
     for(let i=0;i<93;i++){
       const x=rng()*239,y=rng()*948;
       dirt+=i%6===1?use('sprout',x,y,.55+rng()*.52):ell(x,y,2+rng()*10,1.2+rng()*3.6,i%3?'#ffef9e':'#98b34c','none',0,'opacity=".52"');
     }
     const clump=use('rock',171,502,1.24)+use('rock',210,515,.65)+use('grass',130,516,1.17)+use('daisy',148,491,.84)+use('buttercup',120,481,.6);
     return g(0,23,1,shape(d,'#426f58','#e0fff3',16,'opacity=".52"'))+g(0,18,1,shape(d,fill('earth'),'#674726',4))+g(0,9,1,shape(d,'#9eba51','#63471e',3))+shape(d,fill('bank'),'#5d7134',3)+dirt+
     (right?tree(42,359,1.31)+bush(2,377,1.03)+use('mush',144,360,1.03)+use('mush',180,370,.73)+use('grass',198,381,.75)+use('daisy',134,417,.72)+use('sprout',195,440)+use('rock',209,299,.63)+use('rock',230,307,.36)+reeds(22,778,1.22)+use('buttercup',187,798,1.23)+use('daisy',221,814,.97)+use('grass',201,844,1.47)+use('grass',239,813,.87)+bush(55,910,1.74)+bush(236,938,1.05):
     tree(32,386,1.24)+bush(11,383,1.13)+bush(120,407,.78)+use('mush',205,420,1.32)+use('mush',247,433,.82)+use('grass',164,440,.89)+clump+use('grass',235,307,.98)+use('daisy',207,302,.8)+reeds(23,722,1.13)+use('daisy',101,650,1.22)+use('buttercup',68,623,.88)+use('grass',74,674,1.56)+bush(5,845,1.37)+bush(157,930,1.57)+bush(292,965,1.6)+use('mush',246,842,1.16)+use('grass',268,862,1.03)+use('daisy',311,862,.74));
   };
   return side(false)+`<g transform="translate(1600 0) scale(-1 1)">${side(true)}</g>`;
 }
 function scene(){
   const rng=seed(42);
   return rect(-900,-1000,3400,3100,0,fill('river'))+
   rep(160,i=>g(249+rng()*1100,-30+rng()*1010,.46+rng(),i%4===0?ell(0,0,14,4,'#408fa1'):i%3===0?line('M-36 0q12 -8 24 0t24 0t24 0','#ecfff5',3):shape('M-30 0Q-14 -7 2 -3T55 -3Q25 1 -8 2Z',i%2?'#fffef4':'#3593a6','none'),`opacity="${.13+rng()*.25}"`))+
   `<g class="shine">${rep(37,i=>g(250+rng()*1100,25+rng()*900,.58+rng()*.7,line('M-19 0q9 -4 17 0t18 0t15 -2','#e8fff6',3)+dot(42,-3,2,'white'),'opacity=".54"'))}</g>`+banks()+rect(-40,-40,1680,980,0,'#fff','none',0,'filter="url(#grain)" opacity=".14" style="mix-blend-mode:multiply" pointer-events="none"');
 }
 function lily(x,y,s,rot,petal){
   const path='M-35 2C-39 -29 30 -28 35 -3L9 3L32 11C17 29 -33 24 -35 2Z';
   return g(x,y,s,ell(0,5,44,24,'none','#c0efea',2.3)+`<g class="pad">${turn(rot,g(0,4,1,shape(path,'#4d8843','#477044',2))+shape(path,fill('turf'),'#587933',2.4)+line('M-26 -7L5 3L-17 13M-8 -13L5 3L14 -15','#9abd48',2))+
     (petal?g(-9,-10,.95,both(turn(-55,ell(0,-11,8,18,'#ffb3a4','#ac604d',1.8))+turn(-25,ell(0,-13,7,17,'#ffe1d0','#b55d58',1.6)))+ell(0,0,11,5,'#ffcf4f','#b56e32',1.8)):'')}</g>`+ell(0,0,50,35,'transparent'),hot('pad',0,'荷葉'));
 }
 function boulder(x,y,s){
   return g(x,y,s,ell(0,7,71,32,'#5da2a4','#c3f6ee',4)+g(-15,5,.54,reeds(0,0,1))+use('rock',-13,0,1.57)+use('rock',29,11,1.02)+use('grass',-36,-12,.72)+use('rock',-47,20,.52));
 }
 function terrain(){
   const d='M-114 5Q-119 -21 -84 -41L-90 -55Q-78 -55 -71 -47Q-67 -61 -61 -62L-59 -51Q-12 -68 46 -55L51 -66L57 -51Q67 -60 76 -57L69 -46Q107 -34 114 -5Q121 22 94 40Q67 58 39 57Q9 67 -29 60Q-75 61 -102 36Q-117 27 -114 5Z';
   const rng=seed(727);
   return ell(0,28,122,64,'#3f8d9d','none',0,'opacity=".59"')+
   line('M-110 65Q-143 40 -127 6M-98 72Q-65 92 -17 92M51 86Q133 74 128 23','#b9eee9',4)+line('M-134 53Q-126 69 -115 71M101 79Q125 68 133 52','#e3fff7',2.6)+
   g(0,18,1,shape(d,fill('earth'),'#634322',3.7))+
   rep(21,i=>{let a=(i+1)*Math.PI/22,x=111*Math.cos(a),y=17+57*Math.sin(a);return line(`M${x} ${y-14}l${Math.cos(a)*-1.8} 11`,i%3?'#87552d':'#e2a55a',2)})+
   g(0,7,1,shape(d,'#86aa37','#664326',3.1))+shape(d,fill('turf'),'#607032',2.6)+
   line('M-108 5Q-111 -17 -87 -30M-94 33Q-58 62 -15 54M78 -36Q105 -25 108 2','#f4f498',3.3)+
   rep(26,i=>{let a=rng()*Math.PI*2;return ell(Math.cos(a)*(64+rng()*36),Math.sin(a)*(31+rng()*21),rng()*4+1,rng()*1.9+1,i%3?'#deec83':'#90b545')})+
   use('sprout',-85,16,.66)+use('sprout',83,-7,.65)+use('daisy',-65,31,.43)+use('buttercup',-78,34,.32)+use('grass',-67,39,.37)+ell(0,31,56,14,'#76952f','none',0,'opacity=".62"');
 }
 function badge(a,d){
   const good=d===a.target,over=d>a.target;
   return (good?dot(0,0,43,'#efff87','none',0,'opacity=".6" class="glow"'):'')+
   dot(0,4,36,'#ad6938',ink,3)+dot(0,0,36,good?'#8cc34f':over?'#ffa631':fill('wood'),ink,3)+dot(0,0,30.5,good?'#e4ffa9':over?'#ffe399':fill('cream'),'#a86d39',1.9)+
   turn(-14,use('paw',-13,0,.64,'style="color:#754023"'),-13,0)+label(11,13,a.target,37,ink,1.25)+
   (good?g(28,22,1,dot(0,2,15,'#47762c',ink,1.7)+dot(0,0,15,'#78bc3e','#537c29',1.8)+line('M-7 0l5 5L8 -6','#ffffea',4))+use('star',-24,-26,.8,'class="glow"')+use('star',-36,-9,.43):
    over?g(27,22,1,dot(0,0,14,'#ffab2d',ink,2)+line('M0 -7v8',ink,4)+dot(0,7,2.4,ink),'class="glow"'):'');
 }
 function plank(len,w=34){
    const a=len/2,b=w/2;
    let d=`M${-a+4} ${-b}Q0 ${-b+2} ${a-5} ${-b}Q${a} ${-b} ${a} ${-b+5}V${b-3}Q${a} ${b} ${a-5} ${b}Q0 ${b-1} ${-a+4} ${b}Q${-a} ${b} ${-a} ${b-4}V${-b+4}Z`;
    return g(0,6,1,shape(d,'#8c5028',ink,2.8))+shape(d,fill('bark'),ink,2.7)+line(`M${-a+4} ${-b+4}H${a-4}`,'#ffdb94',2.6)+line(`M${-a+4} -4Q${-a*.38} 1 -16 -3T${a-4} -4M${a-9} ${b-5}C${a*.38} ${b-2} -5 0 ${-a+6} ${b-5}M${-a+28} ${b+2}v3M${a-32} ${b+2}v3`,'#aa6232',1.6)+ell(-a*.28,3,8,2.5,'none','#b37137',1.6)+both(dot(a-10,-b+8,2.9,'#876140','#5d3b25',1.2)+dot(a-10,b-7,2.9,'#886246','#5d3b25',1.2)+dot(a-10.7,-b+7,1.1,'#ffdf96'));
 }
 function sign(w,h){
    const a=w/2,b=h/2;
    const d=`M${-a+14} ${-b}Q0 ${-b-8} ${a-12} ${-b}Q${a+2} ${-b+1} ${a} ${-b+13}L${a-2} -7L${a-11} -1L${a} 2L${a-3} ${b-12}Q${a-4} ${b} ${a-16} ${b}Q0 ${b-5} ${-a+15} ${b}Q${-a} ${b+2} ${-a} ${b-13}L${-a+2} 5L${-a+14} 0L${-a} -4L${-a+1} ${-b+15}Q${-a+1} ${-b} ${-a+14} ${-b}Z`;
    return g(0,8,1,shape(d,'#995329','#5b351e',4))+shape(d,fill('wood'),'#683c1e',4)+line(`M${-a+8} ${-b+19}Q${-a+8} ${-b+6} ${-a+20} ${-b+7}Q0 ${-b} ${a-13} ${-b+7}`,'#fff0bd',4)+line(`M${-a+8} ${b-10}Q0 ${b-18} ${a-10} ${b-9}M${-a+7} ${-b*.48}q29 -5 46 -3M${a-50} ${b*.59}q20 -2 42 0`,'#d7924c',2.4)+both(ell(a-29,b-12,10,3,'none','#d58b45',1.9));
 }
 const check=line('M-17 0l12 12L18 -13','#fffde1',8);
 function icon(type){
   switch(type){
     case 'sound':return shape('M-23 -8H-14L0 -20V20L-14 8H-23Z',ink,ink,3)+(AUDIO.muted?line('M10 -8l16 16m0 -16L10 8',ink,5):line('M10 -10Q20 0 10 10M18 -18Q36 0 18 18',ink,4.5));
     case 'help':return line('M-15 -10C-14 -32 19 -31 14 -11C12 -3 -1 -4 -1 6',ink,8.6)+dot(-1,19,5,ink);
     case 'reset':return line('M16 -11A20 20 0 1 0 18 10',ink,6.4)+shape('M19 -24L18 -7L2 -8Z',ink,ink,3);
     case 'undo':return line('M-17 -7H4Q22 -7 20 10Q19 21 -2 20M-5 -21L-20 -7L-5 6',ink,6.5);
     case 'new':return line('M-24 -14C-1 -14 -3 14 17 14M-24 14Q-15 14 -10 7M8 -9Q12 -14 20 -14M13 -22L22 -14L13 -6M13 6L22 14L13 22',ink,5.5);
     case 'close':return line('M-14 -14L14 14M14 -14L-14 14',ink,8);
     case 'hint':return shape('M-10 11C-10 3 -21 0 -21 -13A21 21 0 0 1 21 -13C21 0 10 3 10 11Z',fill('gold'),ink,3.3)+line('M-4 10L-6 -6L0 -2L7 -6L4 10',ink,2.6)+rect(-10,11,20,10,4,'#af9872',ink,3)+line('M-4 25h8M-31 -8l-5 2M31 -8l5 2M-26 -28l-5 -4M26 -28l5 -4',ink,4)+line('M-14 -13Q-13 -22 -6 -24','white',4);
     case 'next':return shape('M-25 -10H-4V-25L25 0L-4 25V10H-25Z','#fffed6',ink,3);
   }
 }
 function button(x,y,type,title,scale=1){
   return g(x,y,scale,dot(0,0,59,'transparent')+`<g class="button" filter="url(#shadow)">${dot(0,6,45,'#945429',ink,3.6)+dot(0,0,45,fill('bark'),ink,3.5)+dot(0,0,38,type==='next'?fill('shell'):fill('cream'),'#a45c28',2.7)+line('M-31 -11Q-25 -32 -3 -33','#fffce5',4)+icon(type)+(type==='reset'?dot(0,0,42,'none','#ffce35',7,'id="ring" stroke-dasharray="264" stroke-dashoffset="264" transform="rotate(-90)"'):'')}</g>`,hot(type,0,title)+' id="btn-'+type+'"');
 }
 function difficulty(i){
   return rep(3,j=>g((j-1)*19,0,.9,turn(-15,shape('M-5 12Q-17 -7 9 -15Q16 7 -5 12Z',j<=i?'#78ae39':'#e1b77c',j<=i?'#465825':'#b07e40',2.8)+line('M-7 15L4 -5',j<=i?'#475d21':'#b07e40',2.2))));
 }
 function ui(mode,win){
   let title=g(mode===2?162:185,89,mode===2?.81:.97,turn(-3,sign(345,108)+both(turn(-18,use('paw',-149,2,.79,'style="color:#935428"'),-149,2))+label(0,22,'動物架木橋',52,ink,2)),'filter="url(#shadow)"');
   let choice=g(mode===2?160:178,188,1,rect(-127,-47,254,94,34,'transparent')+`<g class="button" filter="url(#shadow)">${rect(-111,-29,222,67,33,'#905126',ink,3)+rect(-112,-34,224,66,33,fill('cream'),ink,3.6)+rect(-105,-28,210,54,28,'none','#d2a462',2)+g(-60,0,1,difficulty(mode))+label(11,11,CONFIG.modes[mode].name,33)+line('M61 -5l11 11l11 -11',ink,5)}</g>`,hot('difficulty',0,'選擇難度，目前'+CONFIG.modes[mode].name));
   return title+choice+button(1299,78,'sound',AUDIO.muted?'開啟音效':'關閉音效')+button(1410,78,'help','玩法說明')+button(1521,78,'reset','按住 0.8 秒重置')+button(79,748,'undo','復原一步')+button(190,748,'new','換一題')+carpenter(win);
 }
 function carpenter(win){
   const log=turn(8,rect(-94,54,184,55,22,fill('earth'),ink,3)+line('M-82 75q24 4 52 1t93 -1M-59 93q33 -4 105 2','#814329',3)+ell(80,81,20,28,fill('wood'),ink,3)+ell(80,81,13,19,'none','#a9642a',2)+ell(80,81,6,10,'none','#a9642a',2));
   const hammer=`<g id="hammer" style="transform-origin:34px 29px">${turn(31,rect(29,-26,11,63,4,fill('bark'),ink,2.6)+rect(12,-34,47,23,5,'#9a8d79',ink,3)+rect(9,-36,9,27,3,'#c9bca7',ink,2.5)+line('M23 -29H52','#e3d6c4',3),34,29)+ell(34,28,11,10,fill('bear'),ink,2.5)}</g>`;
   return g(1452,632,1.25,ell(0,105,108,23,'#83943b','none',0,'opacity=".62"')+log+
   g(0,0,1,`<g id="beaver">${animal('beaver')+hammer+ell(-38,26,11,10,fill('bear'),ink,2)}</g>`+rect(-70,-69,163,145,40,'transparent'),hot('beaver',0,'河狸木匠'))+
   turn(7,rect(-64,-134,12,198,2,fill('earth'),ink,2.8)+ell(-49,26,10,9,fill('bear'),ink,2.3)+g(-58,-111,1,rect(-68,-58,136,116,10,'transparent')+`<g class="button" filter="url(#shadow)"><g class="${win?'float':''}">${sign(111,84)+g(0,3,1,icon(win?'next':'hint'))}</g></g>`,hot(win?'next':'hint',0,win?'再玩一題':'提示')+' id="tip"'),-58,35));
 }
 function modal(type,mode){
   const help=type==='help',h=help?720:540,w=help?990:900;
   let content=rect(-w/2,-h/2+12,w,h,49,'#ae652f',ink,5)+rect(-w/2,-h/2,w,h,49,fill('wood'),ink,5)+rect(-w/2+15,-h/2+15,w-30,h-30,36,'#fff6d9','#bc7835',3)+label(0,-h/2+84,help?'一起幫動物架橋':'選擇難度',49,ink,1.6)+button(w/2-29,-h/2+29,'close','關閉',.9);
   if(help){
     const mini=(n)=>both(g(-71,0,.31,terrain()+g(0,-31,1,animal('bear'))))+rep(n,i=>g(0,i*23-(n-1)*11.5,.53,plank(164,33)));
     const rows=[
       [mini(1),'點虛線架橋，或把動物拖到另一座島。','也可以依序點兩隻動物，只能直走或橫走。'],
       [mini(mode?2:1),'腳印旁的數字就是這座島需要的橋數。',mode?'點木橋變雙橋，再點一次就能拆掉。':'簡單模式只有單橋，再點一下就能拆掉。'],
       [g(0,-2,.83,boulder(0,0,1)+both(line('M-112 0H-82','#52a6a5',7,'stroke-dasharray="4 10"'))),'木橋不能交叉，也不能穿過石頭或小島。','讓每座島都打勾，還要能走到所有動物身邊。'],
       [g(-63,0,.8,icon('hint'))+g(0,0,.8,icon('undo'))+g(65,0,.8,icon('new')),'點燈泡看提示，彎箭頭可退回上一步。','點交叉箭頭換一題，按住重置鈕 0.8 秒重來。']
     ];
     content+=rows.map(([diagram,t,b],i)=>g(0,-177+i*136,1,rect(-451,-56,230,112,30,i<3?'#a5dce0':'#fae1a3')+g(-336,0,1,diagram)+`<g style="text-anchor:start">${(label(-195,-6,t,28,ink,.55)+label(-195,36,b,25,'#785033',.25)).replaceAll('style="fill','style="text-anchor:start;fill')}</g>`)).join('');
   }else{
     content+=CONFIG.modes.map((m,i)=>g((i-1)*268,24,1,rect(-131,-143,262,310,30,'transparent')+`<g class="button">${rect(-118,-130,236,286,27,i===mode?'#e9f8b4':'#ffebbc',i===mode?'#749539':'#cf924b',5)+g(0,-90,1,difficulty(i))+g(0,-13,.71,animal(['duck','fox','bear'][i]))+label(0,83,m.name,36)+label(0,125,['3–5 座島・單橋','6–8 座島・雙橋','9–11 座島・岩石'][i],22,'#745232',.45)+(i===mode?g(95,-113,.73,dot(0,0,31,'#7db039',ink,3)+check):'')}</g>`,hot('mode',i,m.name))).join('')+label(0,226,'切換難度會換一題，隨時都可以再選。',24,'#7f552c',.4);
   }
   $('dialog').innerHTML=rect(-1500,-1500,4600,3900,0,'#213130a3','none',0,'data-act="close"')+g(800,450,1,`<g class="pop">${content}</g>`,'data-act="panel" role="dialog" aria-modal="true"');
 }

 let pts=[],scale=1,flip=false;
 function layout(){
   const w=innerWidth,h=innerHeight,ratio=w/h;
   flip=ratio<1;
   const unit=Math.max(w/1600,h/900);
   const a=(flip?h:w)/unit,b=(flip?w:h)/unit,k=Math.min(a/1600,b/900);
   const stretch=Math.min(1.37,b/k/900);
   $('world').setAttribute('transform',`translate(800 450) rotate(${flip?90:0}) scale(${k}) translate(-800 -450)`);
   $('scene').setAttribute('transform',`translate(800 450) scale(${Math.max(a/k/1600,1)} ${Math.max(1,b/k/900)}) translate(-800 -450)`);
   $('board').setAttribute('transform',`translate(800 450) scale(1 ${1+(stretch-1)*.28}) translate(-800 -450)`);
   $('ui').setAttribute('transform',`translate(0 ${-145*(stretch-1)})`);
 }
 function init(){
   svg.innerHTML=defs()+`<g id="world"><g id="scene">${scene()}</g><g id="board"><g id="lilies"/><g id="bases" pointer-events="none"/><g id="lanes"/><g id="animals"/><g id="drag" pointer-events="none"/></g><g id="ui"/><g id="dialog"/></g><g id="fx" pointer-events="none"/>`;
   layout();window.addEventListener('resize',layout);
 }
 function draw(st){
   const p=st.p,dx=p.cols===4?239:p.cols===3?342:512,dy=p.rows===4?218:p.rows===3?284:402;
   scale=p.cols===3&&st.mode===0?1.1:CONFIG.modes[st.mode].scale;
   const pos=a=>({x:800+(a.c-(p.cols-1)/2)*dx,y:472+(a.r-(p.rows-1)/2)*dy});
   pts=p.islands.map(pos);
   let leaves=[[886,306,.62,-5,false],[641,67,.82,25,true],[705,87,.47,9,false],[967,326,.81,-13,false],[995,365,.37,15,false],[640,609,.91,145,true],[929,861,.65,18,false],[319,612,.54,-22,false],[1258,576,.73,35,true],[924,84,.79,174,false],[982,58,.52,80,false],[1219,333,.62,25,false],[408,327,.71,0,false],[796,307,.95,5,true],[502,453,1.23,0,true],[1039,446,1,120,true],[814,642,.9,25,true]];
   $('lilies').innerHTML=leaves.filter(([x,y,s])=>!pts.some(q=>Math.abs(q.x-x)<130*scale+36*s&&Math.abs(q.y-y)<126*scale+30*s)&&!p.rocks.some(a=>Math.hypot(pos(a).x-x,pos(a).y-y)<100)&&!st.edges.some(({u,v})=>x>=pts[u].x-64&&x<=pts[v].x+64&&y>=pts[u].y-55&&y<=pts[v].y+55)).map(l=>lily(...l)).join('');
   $('bases').innerHTML=p.rocks.map(a=>boulder(pos(a).x,pos(a).y,scale)).join('')+pts.map(({x,y},i)=>g(x,y,scale,terrain()+ell(0,0,119,67,'none','#fff6a2',8,`opacity="0" id="halo${i}"`))).join('');
   $('animals').innerHTML=pts.map(({x,y},i)=>{
     const a=p.islands[i],name=CONFIG.names[CONFIG.animals.indexOf(a.animal)];
     return g(x,y,scale,ell(0,0,128,81,'transparent')+ell(0,-55,76,56,'transparent')+g(0,-27,1.08,`<g id="pet${i}" style="--blink:-${i*.71}s">${animal(a.animal)}</g>`)+g(77,58,1,dot(0,0,49,'transparent')+`<g id="badge${i}"/>`),hot('island',i,name+'，需要'+a.target+'座橋')+' class="isle"');
   }).join('');
   $('drag').innerHTML='';
   refresh(st);hud(st);
 }
 function hud(st){$('ui').innerHTML=ui(st.mode,st.result.isWin)}
 function refresh(st){
   const win=st.result.isWin;
   const order=st.edges.map((e,i)=>i).sort((i,j)=>st.counts[i]-st.counts[j]);
   $('lanes').innerHTML=order.map(i=>{
     const {u,v}=st.edges[i],a=pts[u],b=pts[v],vertical=a.x===b.x,n=st.counts[i],hint=i===st.hint;
     const length=(vertical?b.y-a.y:b.x-a.x)/scale-(vertical?96:188),span=length/2;
     const focus=u===st.selected||v===st.selected;
     const barred=st.edges.some((e,j)=>st.counts[j]&&ENGINE.edgesCross(st.edges[i],e,st.p.islands));
     const col=hint?'#fff787':focus&&!barred?'#fffbd2':'#edfff7';
     const guide=line(`M${-span+13} 0H${span-13}`,col,focus||hint?9:6,`stroke-dasharray="3 16" opacity="${barred?0:focus||hint?1:.68}" class="guide"`);
     const planks=rep(n,j=>g(0,n===1?0:j*42-21,1,plank(length,n===2?32:37)));
     const feet=win&&n?rep(Math.floor(length/26),j=>turn(90,use('paw',j%2?5:-5,span-15-26*j,.43,`class="foot" style="color:#fff185;animation-delay:${j*.15}s"`))):'';
     const hl=hint||focus&&!barred?rect(-span-5,-(n===2?46:28),length+10,n===2?98:61,21,hint?'#ffcc4455':'#fff5ab44',col,hint?6:3,'class="glow"'):'';
     return g((a.x+b.x)/2,(a.y+b.y)/2,scale,turn(vertical?90:0,rect(-span-13,-53,length+26,106,16,'transparent')+hl+(!n&&!win&&!barred?guide:'')+`<g id="plank${i}">${planks+feet}</g>`+(hint?g(0,vertical?-41:41,1,turn(vertical?-90:0,dot(0,0,24,fill('gold'),ink,2)+label(0,10,st.answer[i],29)),'class="glow"'):'')),hot('lane',i,'水道，目前 '+n+' 座橋')+' class="lane"');
   }).join('');
   pts.forEach((p,i)=>{
     $('badge'+i).innerHTML=badge(st.p.islands[i],st.result.degrees[i]);
     const halo=$('halo'+i),selected=st.selected===i,neighbor=st.edges.some((e,j)=>((e.u===i&&e.v===st.selected)||(e.v===i&&e.u===st.selected))&&!st.edges.some((f,k)=>st.counts[k]&&ENGINE.edgesCross(e,f,st.p.islands)));
     halo.setAttribute('opacity',selected||neighbor?1:0);
     halo.setAttribute('stroke',selected?'#ffbc20':'#fffece');
     halo.setAttribute('stroke-dasharray',selected?'none':'9 11');
   });
 }
 function trail(i,p){
   $('drag').innerHTML=p?line(`M${pts[i].x} ${pts[i].y}L${p.x} ${p.y}`,'#fff9ad',9,'stroke-dasharray="3 16"'):'';
 }
 return {init,draw,refresh,modal,hud,trail,svg,$,ell,shape,rect,label,icon,g};
})();
// 6. INPUT
const INPUT=(()=>{
 const {svg,$}=RENDERER;
 let down=null,frame=0;
 function point(e,el=svg){return new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse())}
 function target(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-act]')}
 function ring(t){$('ring')?.setAttribute('stroke-dashoffset',264*(1-t))}
 function tick(){
   if(!down||down.type!=='reset'||down.cancelled)return;
   const ratio=Math.min(1,(performance.now()-down.start)/CONFIG.hold);ring(ratio);
   if(ratio<1)frame=requestAnimationFrame(tick);
   else{down.done=true;GAME.reset()}
 }
 function clear(){
   cancelAnimationFrame(frame);down=null;ring(0);RENDERER.trail(0,null);
 }
 function start(e){
   if(down||e.button!==0)return;
   e.preventDefault();AUDIO.unlock();
   const el=target(e),type=el?.dataset.act;
   down={ptr:e.pointerId,el,type,i:Number(el?.dataset.id),p:point(e),start:performance.now()};
   svg.setPointerCapture(e.pointerId);
   if(type==='reset')tick();
   if(type==='island')EASTER_EGGS.pet(down.i,GAME.state.p.islands[down.i].animal);
 }
 function move(e){
   if(!down||e.pointerId!==down.ptr)return;
   const p=point(e);
   if(down.type==='reset'&&target(e)!==down.el){down.cancelled=true;ring(0)}
   if(Math.hypot(down.p.x-p.x,down.p.y-p.y)>12)down.drag=true;
   if(down.type==='island'&&down.drag&&!GAME.state.result.isWin)RENDERER.trail(down.i,point(e,$('board')));
 }
 function end(e){
   if(!down||down.ptr!==e.pointerId)return;
   const d=down,el=target(e),p=point(e);clear();
   if(d.cancelled||d.done)return;
   if(d.type==='island'&&el?.dataset.act==='island'&&el!==d.el){
     GAME.pair(d.i,Number(el.dataset.id));return;
   }
   if(d.el!==el)return;
   if(d.type==='reset'&&performance.now()-d.start>=CONFIG.hold)GAME.reset();
   else GAME.action(d.type,d.i,d.el,p);
 }
 function bind(){
   svg.addEventListener('pointerdown',start);svg.addEventListener('pointermove',move);svg.addEventListener('pointerup',end);
   for(const t of ['pointercancel','lostpointercapture'])svg.addEventListener(t,e=>{if(e.pointerId===down?.ptr)clear()});
   window.addEventListener('blur',clear);window.addEventListener('resize',clear);
   svg.addEventListener('contextmenu',e=>e.preventDefault());
   document.addEventListener('keydown',e=>{
     if(e.key==='Escape'){GAME.action('close');return}
     const el=document.activeElement;
     if(![' ','Enter'].includes(e.key)||!el?.dataset?.act||e.repeat||down)return;
     e.preventDefault();AUDIO.unlock();const type=el.dataset.act,id=Number(el.dataset.id);
     if(type==='reset'){down={type,el,start:performance.now()};tick()}
     else{if(type==='island')EASTER_EGGS.pet(id,GAME.state.p.islands[id].animal);GAME.action(type,id,el)}
   });
   document.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key)&&down?.type==='reset'){if(!down.done)EASTER_EGGS.resetTip();clear()}});
 }
 return {bind};
})();
// 7. EASTER_EGGS
const EASTER_EGGS=(()=>{
 const {$,g,ell,rect,label,shape}=RENDERER;
 const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
 function animate(el,arr,time=440,delay=0){
   if(el&&motion)el.animate(arr.map(transform=>({transform})),{duration:time,delay,easing:'ease-out'});
 }
 function hop(el,d){animate(el,['translateY(0)','translateY(-22px) rotate(-5deg)','translateY(0)','translateY(-5px)','translateY(0)'],510,d)}
 function shake(el){animate(el,['translateX(0)','translateX(-6px)','translateX(6px)','translateX(-4px)','translateX(0)'],330)}
 function pet(i,name){hop($('pet'+i),0);AUDIO.play('animal',CONFIG.animals.indexOf(name))}
 function beaver(){
   hop($('beaver'),0);animate($('hammer'),['rotate(0)','rotate(-30deg)','rotate(56deg)','rotate(-30deg)','rotate(56deg)','rotate(0)'],610);
   animate($('tail'),['rotate(0)','rotate(14deg)','rotate(-14deg)','rotate(12deg)','rotate(0)'],620);AUDIO.play('beaver');
 }
 function water(p){
   if(!p)return;
   AUDIO.play('water');
   for(const t of [0,135]){
     $('fx').insertAdjacentHTML('beforeend',g(p.x,p.y,1,ell(0,0,9,5,'none','#eefef6',2,'vector-effect="non-scaling-stroke"')));
     let wave=$('fx').lastElementChild;wave.firstChild.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(7)',opacity:0}],{duration:730,delay:t,fill:'both'}).onfinish=()=>wave.remove();
   }
 }
 function celebrate(st){
   st.p.islands.forEach((a,i)=>hop($('pet'+i),i*96));beaver();AUDIO.play('win');
   if(motion)for(let i=0;i<64;i++){
     let w=svgSize(),c=['#fff8ad','#ff9d71','#ffe24a','#fcf9e6','#b4e954'][i%5];
     const x=w.x+Math.random()*w.width;
     $('fx').insertAdjacentHTML('beforeend',g(x,w.y-15,1,shape('M-6 -9Q10 -7 5 9Q-12 8 -6 -9',c,'#845032',.8)));
     const el=$('fx').lastElementChild;
     el.firstChild.animate([{transform:'translateY(0)'},{transform:`translate(${Math.random()*260-130}px,${w.height+40}px) rotate(${360+i*16}deg)`}],{duration:1800+Math.random()*1500,delay:Math.random()*1040}).onfinish=()=>el.remove();
   }
 }
 function svgSize(){
   const inv=RENDERER.svg.getScreenCTM().inverse(),a=new DOMPoint(0,0).matrixTransform(inv);
   return {x:a.x,y:a.y,width:1600-2*a.x,height:900-2*a.y};
 }
 function tip(t,x=800,y=76){
   $('notice')?.remove();
   const w=t.length*29+54;
   $('world').insertAdjacentHTML('beforeend',g(x,y,1,rect(-w/2,-32,w,64,30,'#fff3c9','#86542b',3)+label(0,10,t,27),'id="notice" pointer-events="none" filter="url(#shadow)"'));
   const el=$('notice');el.animate([{opacity:1},{opacity:0}],{duration:360,delay:1800}).onfinish=()=>el.remove();
 }
 function resetTip(){shake($('btn-reset')?.querySelector('.button'));tip('按住 0.8 秒重置',1406,192)}
 return {water,beaver,celebrate,pet,animate,shake,tip,resetTip};
})();
// 8. GAME
const GAME=(()=>{
 const state={mode:1,history:[],past:[],selected:-1,hint:-1,modal:null},s=state,R=RENDERER,F=EASTER_EGGS;
 function load(p){
   s.p=p;s.past.push(ENGINE.key(p));if(s.past.length>18)s.past.shift();
   s.edges=ENGINE.buildCandidateEdges(p);s.answer=ENGINE.answer(p);
   s.initial=s.edges.map(()=>0);
   let starter=ENGINE.shuffle(s.answer.map((n,i)=>i).filter(i=>s.answer[i]>0)).slice(0,CONFIG.modes[s.mode].starter);
   if(p===PRESETS[4])starter=[1,3,5,8];
   starter.forEach(i=>s.initial[i]=s.answer[i]);
   reset(true);
 }
 function reset(quiet=false){
   s.counts=s.initial.slice();s.history=[];s.selected=s.hint=-1;s.result=ENGINE.evaluateBoard(s.p,s.counts);
   R.$('notice')?.remove();R.$('fx').innerHTML='';R.draw(s);
   if(!quiet){AUDIO.play('tap');F.tip('已重置')}
 }
 function update(i){
   const old=s.result;R.$('notice')?.remove();
   s.hint=s.selected=-1;
   s.result=ENGINE.evaluateBoard(s.p,s.counts);R.refresh(s);
   AUDIO.play('bridge',s.counts[i]);
   F.animate(R.$('plank'+i),['translateY(-12px)','translateY(2px)','translateY(0)'],210);
   s.p.islands.forEach((a,id)=>{
     if(s.result.degrees[id]===old.degrees[id])return;
     if(s.result.degrees[id]>a.target)F.shake(R.$('badge'+id));
     if(s.result.degrees[id]===a.target)F.animate(R.$('badge'+id),['scale(.82)','scale(1.13)','scale(1)'],340);
   });
   if(s.result.isWin!==old.isWin){R.hud(s);if(old.isWin){R.$('notice')?.remove();R.$('fx').innerHTML=''}}
   if(s.result.isWin){F.tip('大家都連在一起了！');F.celebrate(s)}
   else if(s.result.matched&&!s.result.connected)F.tip('還有小島沒連在一起喔');
 }
 function cycle(i){
   if(s.result.isWin||i<0)return;
   const block=s.edges.findIndex((e,j)=>s.counts[j]&&ENGINE.edgesCross(s.edges[i],e,s.p.islands));
   if(block>=0){F.shake(R.$('plank'+block));F.tip('木橋不能交叉喔');return}
   s.history.push([i,s.counts[i]]);
   s.counts[i]=(s.counts[i]+1)%(s.p.max+1);update(i);
 }
 function pair(a,b){
   if(s.result.isWin)return;
   const i=s.edges.findIndex(e=>e.u===Math.min(a,b)&&e.v===Math.max(a,b));
   if(i>=0)cycle(i);
   else if(a!==b){s.selected=b;s.hint=-1;R.refresh(s);F.shake(R.$('badge'+b));const x=s.p.islands[a],y=s.p.islands[b];F.tip(x.r===y.r||x.c===y.c?'木橋不能穿過石頭或小島':'只能直走或橫走喔')}
 }
 function panel(type){
   s.modal=type;R.$('notice')?.remove();
   for(const el of [R.$('board'),R.$('ui')]){el.setAttribute('aria-hidden',!!type);el.querySelectorAll('[data-act]').forEach(b=>b.setAttribute('tabindex',type?-1:0))}
   if(type)R.modal(type,s.mode);else R.$('dialog').innerHTML='';
 }
 function action(type,i,el,p){
   if(s.modal&&!['close','mode'].includes(type))return;
   switch(type){
    case 'island':
      if(s.result.isWin)return;
      if(s.selected>=0&&s.selected!==i){pair(s.selected,i);return}
      s.selected=s.selected===i?-1:i;s.hint=-1;R.refresh(s);return;
    case 'lane':cycle(i);return;
    case 'undo':
      if(s.history.length){let [j,n]=s.history.pop();s.counts[j]=n;update(j)}
      else F.shake(el.querySelector('.button'));return;
    case 'new':case 'next':AUDIO.play('tap');load(ENGINE.generate(s.mode,s.past));return;
    case 'mode':panel(null);if(i!==s.mode){s.mode=i;load(ENGINE.generate(i,s.past))}AUDIO.play('tap');return;
    case 'help':case 'difficulty':panel(type);AUDIO.play('tap');return;
    case 'close':panel(null);s.selected=s.hint=-1;R.refresh(s);return;
    case 'sound':AUDIO.toggle();R.hud(s);return;
    case 'reset':F.resetTip();return;
    case 'beaver':F.beaver();return;
    case 'hint':{
      const wrong=s.counts.findIndex((n,j)=>n>s.answer[j]);
      s.selected=-1;s.hint=wrong>=0?wrong:s.counts.findIndex((n,j)=>n<s.answer[j]);
      R.refresh(s);AUDIO.play('tap');
      F.tip(s.answer[s.hint]?'亮起的地方要有 '+s.answer[s.hint]+' 座橋':'點亮起的木橋，直到拆掉');return;
    }
    case 'pad':F.animate(el.querySelector('.pad'),['rotate(0)','translateY(-9px) rotate(21deg)','rotate(-8deg)','rotate(0)'],680);break;
   }
   if(s.selected>=0||s.hint>=0){s.hint=s.selected=-1;R.refresh(s)}
   F.water(p);
 }
 function start(){R.init();load(PRESETS[4]);INPUT.bind()}
 return {state,reset,action,pair,start};
})();
// 9. SELF_CHECK
const SELF_CHECK=(()=>{
 const keys=new Set();let errors=0;
 function check(ok,msg){console.assert(ok,msg);if(!ok)errors++}
 for(const p of PRESETS){
   const cells=new Set();
   for(const a of [...p.islands,...p.rocks]){
     const k=a.r+','+a.c;
     check(Number.isInteger(a.r)&&Number.isInteger(a.c)&&a.r>=0&&a.r<p.rows&&a.c>=0&&a.c<p.cols&&!cells.has(k),'格子位置錯誤');cells.add(k);
   }
   check(p.islands.every((a,i)=>i===a.id&&a.target>=1&&a.target<=6),'島嶼資料錯誤');
   const key=ENGINE.key(p);check(!keys.has(key),'重複盤面');keys.add(key);
   const counts=ENGINE.answer(p),ev=ENGINE.evaluateBoard(p,counts);
   check(counts.filter(Boolean).length===p.solution.length&&ev.isWin&&ev.connected&&!ev.crossings.length,'參考解答錯誤');
   check(ENGINE.countSolutions(p,2)===1,'盤面必須只有一個解');
 }
 if(!errors)console.info('SELF_CHECK PASS | '+keys.size+' unique, connected puzzles');
 return !errors;
})();
GAME.start();
