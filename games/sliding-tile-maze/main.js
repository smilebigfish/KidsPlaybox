'use strict';
// CONFIG
const CONFIG = {
 easy:{size:3,min:1,max:1,name:'簡單'}, normal:{size:3,min:2,max:2,name:'普通'},
 hard:{size:5,min:3,max:3,name:'困難'}, slideMs:320, turnMs:210, holdMs:800
};
// PRESETS
const easy_01={size:3,grid:[[6,10,12],[5,10,3],[6,5,9]],spare:5,fox:{r:0,c:0},treasure:{r:2,c:2}};
const easy_02={size:3,grid:[[6,12,12],[10,10,5],[6,3,9]],spare:5,fox:{r:0,c:0},treasure:{r:2,c:2}};
const PRESETS={easy:[],normal:[],hard:[]};
// ENGINE
const ENGINE=(()=>{
 const VALID_MASKS=new Set([3,5,6,7,9,10,11,12,13,14]);
 const bits=[1,2,4,8], opposite=[4,8,1,2], dr=[-1,0,1,0],dc=[0,1,0,-1];
 const getSlideableIndices=n=>n===3?[0,1,2]:n===5?[1,3]:[];
 const rotCW=m=>((m<<1)|(m>>3))&15;
 const rotate=(m,k)=>{while(k-->0)m=rotCW(m);return m};
 const family=m=>m===5||m===10?'I':[3,6,9,12].includes(m)?'L':'T';
 const getUniqueRotations=m=>family(m)==='I'?[0,1]:[0,1,2,3];
 const key=s=>[...s.grid.flat(),{I:5,L:3,T:7}[family(s.spare)],s.fox.r,s.fox.c,s.treasure.r,s.treasure.c].join(',');
 function validateBoard(s){
   const errors=[],n=s?.size, inside=x=>Number.isInteger(x)&&x>=0&&x<n;
   if(n!==3&&n!==5)errors.push('size');
   if(!Array.isArray(s?.grid)||s.grid.length!==n)errors.push('grid');
   else for(const row of s.grid){
     if(!Array.isArray(row)||row.length!==n)errors.push('row');
     else for(const m of row)if(!VALID_MASKS.has(m))errors.push('mask');
   }
   if(!VALID_MASKS.has(s?.spare))errors.push('spare');
   for(const p of [s?.fox,s?.treasure])if(!inside(p?.r)||!inside(p?.c))errors.push('token');
   if(s?.fox?.r===s?.treasure?.r&&s?.fox?.c===s?.treasure?.c)errors.push('overlap');
   if(n===5&&(s.fox?.r!==0||s.fox?.c!==0||s.treasure?.r!==4||s.treasure?.c!==4||
     String(getSlideableIndices(n))!=='1,3'))errors.push('anchors');
   return {valid:!errors.length,errors};
 }
 function getConnectedCells(grid,n,r,c,tr,tc){
   const start=r*n+c,goal=tr*n+tc,q=[start],parent=new Int16Array(n*n).fill(-1);
   parent[start]=start;
   for(let i=0;i<q.length;i++){
     const p=q[i],y=Math.floor(p/n),x=p%n;
     for(let d=0;d<4;d++){
       if(!(grid[y][x]&bits[d]))continue;
       const a=y+dr[d],b=x+dc[d],v=a*n+b;
       if(a<0||b<0||a>=n||b>=n||parent[v]!==-1||!(grid[a][b]&opposite[d]))continue;
       parent[v]=p;q.push(v);
     }
   }
   const point=p=>({r:Math.floor(p/n),c:p%n}),path=[];
   if(parent[goal]>=0)for(let v=goal;;v=parent[v]){path.unshift(point(v));if(v===start)break}
   return {reachable:q.map(point),reachedTarget:path.length>0,path};
 }
 const connected=s=>getConnectedCells(s.grid,s.size,s.fox.r,s.fox.c,s.treasure.r,s.treasure.c);
 function getTileInventory(grid,spare){
   const v={I:0,L:0,T:0};for(const row of grid)for(const m of row)v[family(m)]++;v[family(spare)]++;return v;
 }
 const inventory=s=>JSON.stringify(getTileInventory(s.grid,s.spare));
 function applyPush(s,lineType,index,dir,spareRotSteps=0){
   const n=s.size,row=lineType==='row',plus=dir==='E'||dir==='S';
   if(!row&&lineType!=='col')throw Error('Invalid line type');
   if(!getSlideableIndices(n).includes(index))throw Error('Illegal slide index');
   if(!(row?['E','W']:['S','N']).includes(dir))throw Error('Invalid direction');
   if(!Number.isInteger(spareRotSteps)||spareRotSteps<0||spareRotSteps>3)throw Error('Invalid rotation');
   let spare=rotate(s.spare,spareRotSteps);
   const grid=s.grid.map(r=>r.slice());
   for(let i=0;i<n;i++){
     const j=plus?i:n-1-i,r=row?index:j,c=row?j:index;
     [spare,grid[r][c]]=[grid[r][c],spare];
   }
   function shift({r,c}){
     const a=plus?1:n-1;
     if(row&&r===index)c=(c+a)%n;
     if(!row&&c===index)r=(r+a)%n;
     return {r,c};
   }
   return {size:n,grid,spare,fox:shift(s.fox),treasure:shift(s.treasure)};
 }
 const move=(s,a)=>applyPush(s,a.lineType,a.index,a.dir,a.spareRotSteps??a.rotSteps??0);
 const lines=n=>getSlideableIndices(n).flatMap(index=>['E','W','S','N'].map(dir=>({lineType:'EW'.includes(dir)?'row':'col',index,dir})));
 // Yield periodically for hints on boards which have been moved far from the starting position.
 function* search(s,{maxDepth=4,maxVisited=60000}={}){
   const result={solvable:false,alreadySolved:false,hitLimit:false,optimalMoves:-1,solutionSteps:[],nextMove:null,visitedCount:0};
   if(!validateBoard(s).valid)return result;
   if(maxVisited<1)return {...result,hitLimit:true};
   result.visitedCount=1;
   if(connected(s).reachedTarget)return {...result,solvable:true,alreadySolved:true,optimalMoves:0};
   const seen=new Set([key(s)]),queue=[s],parents=[-1],actions=[null],list=lines(s.size);
   let head=0;
   for(let depth=1;depth<=maxDepth&&head<queue.length;depth++){
     const end=queue.length;
     for(;head<end;head++){
       const cur=queue[head];
       for(const k of getUniqueRotations(cur.spare))for(const line of list){
         const child=applyPush(cur,line.lineType,line.index,line.dir,k),id=key(child);
         if(seen.has(id))continue;
         if(seen.size>=maxVisited)return {...result,hitLimit:true};
         seen.add(id);result.visitedCount++;
         const a={...line,spareRotSteps:k};
         if(connected(child).reachedTarget){
           const steps=[a];for(let i=head;i>0;i=parents[i])steps.unshift(actions[i]);
           return {...result,solvable:true,optimalMoves:depth,solutionSteps:steps,nextMove:steps[0]};
         }
         if(depth<maxDepth){queue.push(child);parents.push(head);actions.push(a)}
         if(!(result.visitedCount%750))yield result.visitedCount;
       }
     }
   }
   return result;
 }
 function solveMaze(s,options){const it=search(s,options);let a;do{a=it.next()}while(!a.done);return a.value}
 function verifySolution(s,steps){
   try{
     if(!validateBoard(s).valid||!Array.isArray(steps))throw Error('Invalid input');
     if(connected(s).reachedTarget)return {valid:!steps.length,reachedTarget:true};
     const inv=inventory(s);
     for(const a of steps){
       s=move(s,a);
       if(!validateBoard(s).valid||inventory(s)!==inv)throw Error('Invalid transition');
     }
     const reachedTarget=connected(s).reachedTarget;return {valid:reachedTarget,reachedTarget};
   }catch(e){return {valid:false,reachedTarget:false,error:e.message}}
 }
 function mulberry32(seed){return ()=>{
   let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);
   t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;
 }}
 function base(n,rand){
   const one=a=>a[Math.floor(rand()*a.length)];
   const masks=[3,5,6,7,9,10,11,12,13,14,3,6,9,12,5,10,3,6,9,12];
   const fixed=[[6,14,12],[7,14,13],[3,11,9]];
   const grid=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>
     n===5&&!(r%2||c%2)?fixed[r/2][c/2]:one(masks)));
   let r=0,c=0,incoming=0;
   while(true){
     const last=r===n-1&&c===n-1;
     const out=last?0:r===n-1?2:c===n-1?4:rand()<.5?2:4;
     const need=incoming|out;
     if(n===3||r%2||c%2)grid[r][c]=one(masks.filter(m=>(m&need)===need));
     else if((grid[r][c]&need)!==need)grid[r][c]=one([7,11,13,14].filter(m=>(m&need)===need));
     if(last)break;
     if(out===2){c++;incoming=8}else{r++;incoming=1}
   }
   return {size:n,grid,fox:{r:0,c:0},treasure:{r:n-1,c:n-1},spare:one(masks)};
 }
 function generateValidatedLevel(mode,min,max,seed,existingKeys=new Set(),attempts=32){
   const n=CONFIG[mode].size,rand=mulberry32(seed),list=lines(n);
   for(let t=0;t<attempts;t++){
     let s=base(n,rand),prev=null;
     for(let i=max+(rand()<.5?1:0);i>0;i--){
       let a;do{a=list[Math.floor(rand()*list.length)]}while(prev&&prev.index===a.index&&prev.lineType===a.lineType&&prev.dir!==a.dir);
       s=applyPush(s,a.lineType,a.index,a.dir,Math.floor(rand()*4));prev=a;
     }
     const k=key(s);if(existingKeys.has(k)||connected(s).reachedTarget)continue;
     const x=solveMaze(s,{maxDepth:max,maxVisited:50000});
     if(x.solvable&&!x.hitLimit&&x.optimalMoves>=min&&x.optimalMoves<=max&&verifySolution(s,x.solutionSteps).valid)
       return {state:s,optimalMoves:x.optimalMoves,solutionSteps:x.solutionSteps,canonicalKey:k};
   }
   return null;
 }
 return {VALID_MASKS,rotCW,rotate,key,validateBoard,getSlideableIndices,getConnectedCells,connected,getTileInventory,inventory,applyPush,move,lines,getUniqueRotations,search,solveMaze,verifySolution,generateValidatedLevel};
})();
// AUDIO — short synthesized toy and nature sounds
const AUDIO=(()=>{
 let ctx,on=true;
 function unlock(){
   try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch{}
 }
 function tone(f,d=.18,v=.06,delay=0,end=f,type='sine'){
   if(!ctx||!on)return;
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);
   g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.01);
 }
 function play(k){
   if(!on||!ctx)return;
   if(k==='slide'){
     const count=Math.floor(ctx.sampleRate*.29),b=ctx.createBuffer(1,count,ctx.sampleRate),a=b.getChannelData(0);
     let v=0;for(let i=0;i<count;i++){v=.91*v+.09*(Math.random()*2-1);a[i]=v*Math.sin(i/count*Math.PI)*.33}
     const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start();tone(330,.22,.09,.27,220);
   }else if(k==='hop'){tone(345,.29,.09,0,920);tone(690,.16,.04,.18,520)}
   else if(k==='bird'||k==='fox'){const f=k==='bird'?1740:670;tone(f,.14,.052,0,f*1.8);tone(f*1.6,.17,.05,.11,f*.87)}
   else if(k==='clink'||k==='hint'){tone(1050,.39,.065);tone(1570,.38,.048,.12)}
   else if(k==='win'){[660,880,1100,1320,1760].forEach((f,i)=>{tone(f,.57,.076,i*.105);tone(f*2,.26,.019,i*.105)})}
   else if(k==='tick')tone(525,.058,.023);
   else {tone(470,.125,.074,0,260,'triangle');if(k==='turn')tone(650,.13,.043,.13,460)}
 }
 return {unlock,play,get on(){return on},toggle(){on=!on;play('turn')}};
})();
// RENDERER
const E=ENGINE,$=id=>document.getElementById(id),svg=$('scene');
const tr=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')';
const use=(id,x=0,y=0,s=1,attrs='')=>'<use href="#'+id+'" transform="'+tr(x,y,s)+'" '+attrs+'/>';
const group=(x,y,body,s=1,attr='')=>'<g transform="'+tr(x,y,s)+'" '+attr+'>'+body+'</g>';
const rect=(x,y,w,h,r,fill,attrs='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+attrs+'/>';
const circle=(x,y,r,f,attrs='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+attrs+'/>';
const path=(d,fill,attrs='')=>'<path d="'+d+'" fill="'+fill+'" '+attrs+'/>';
const line=(d,c,w,attrs='')=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+attrs);
const label=(x,y,txt,size,a='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" '+a+'>'+txt+'</text>';
const hit=(w,h=w)=>rect(-w/2-12,-h/2-12,w+24,h+24,15,'transparent','class="hit"');
const btn=(act,name,body,w=62,h=w)=>'<g data-act="'+act+'" role="button" tabindex="0" aria-label="'+name+'"><title>'+name+'</title>'+body+hit(w,h)+'</g>';
const cream='#fff8e8',green='#609f85',ink='#284c4e',yellow='#f6b959',coral='#ee8262';
const DIFFS=['easy','normal','hard'];
const store=window.KPBStorage('sliding-tile-maze');
function readMode(){try{const v=store.get('diff');if(DIFFS.includes(v))return v}catch{}return 'easy'}
function persistMode(){try{store.set('diff',mode)}catch{}}
let mode=readMode(),puzzle,state,historyStack=[],wins=0,busy=false,won=false,modal=false,hint=null,session=0;
const credited=new WeakSet(),known=new Set(),banksUsed={easy:0,normal:0,hard:0};
const pitch=()=>588/state.size,pos=i=>506+(i+.5)*pitch(),xy=p=>[pos(p.c),pos(p.r)-348];
function tween(ms,fn){
 return new Promise(resolve=>{let start=performance.now();function loop(t){
   let f=Math.max(0,Math.min((t-start)/ms,1));fn(f,f*f*(3-2*f));
   if(f<1)requestAnimationFrame(loop);else resolve();
 }requestAnimationFrame(loop)});
}
function landscape(){
 let b=rect(-3000,-4000,7600,9000,0,'#dff1dc')+rect(-3000,-500,7600,2100,0,'url(#sky)')+
 path('M-3000-750H388Q530 158 315 132Q220 115 205 168Q143 267-35 200L-3000 350ZM4600-750H1260Q1100 192 1355 143Q1430 125 1467 194Q1540 287 1750 174L4600 0Z','#c3e1b9')+
 path('M-3000 365H-20Q68 309 120 371Q166 342 191 390Q234 346 282 392Q333 374 367 437H1240Q1292 356 1365 388Q1406 329 1461 371Q1523 284 1625 361H4600V800H-3000Z','#b8dcb3')+
 path('M-3000 430Q-400 399 320 421Q900 433 1600 406L4600 410V5000H-3000Z','#d8edd7')+
 path('M-3000 652H-60Q97 628 182 736T362 832Q510 840 545 998L-3000 1500ZM1100 965Q1130 781 1298 800T1478 767Q1554 715 1672 755L4600 735V5000H1120Z','#c0dfb7');
 const plant=(id,x,y,s,c='',flip=1)=>{
  let kind=id==='flower'?'flower':id==='bird'?'bird':'tree';
  let content=use(id)+(id==='bird'?'<g class="wing">'+path('M10 1Q-22-1-28-30Q-4-22 10 1','currentColor')+'</g>'+circle(0,-6,34,'transparent'):'');
  b+=group(x,y,'<g data-egg="'+kind+'" style="color:'+c+'"><g transform="scale('+flip+' 1)">'+content+'</g></g>',s);
 };
 plant('roundtree',211,401,.99);plant('tall',86,434,1.04);plant('sprig',298,423,.68,'',-1);
 plant('bush',-6,475,1.45);plant('bush',116,510,1.08);
 plant('flower',243,517,.57,'#fff8df',-1);plant('flower',261,520,.46,'#fffdf0');
 plant('bird',324,226,1,'#ed7850');
 plant('roundtree',1386,420,1.13);plant('tall',1514,425,1.04,'',-1);plant('bush',1570,444,1.23);
 plant('sprig',1314,422,.7,'',-1);
 plant('bird',1334,596,1,'#589e88',-1);
 plant('tall',1510,816,1.18);plant('roundtree',1411,812,.78,'',-1);plant('bush',1370,837,.88);
 plant('flower',1264,816,.73,coral,-1);plant('flower',1294,825,.85,'#f8c553');
 plant('bush',1516,908,1.6);plant('bush',1609,882,1.1);plant('flower',1507,907,.6,'#fff0cd');
 plant('flower',354,924,1.33,coral);plant('flower',413,910,.8,'#fff7df');
 for(let [x,y,s] of [[60,558,.73],[315,542,.84],[1387,505,.78],[1219,855,.69],[1295,886,.98],[44,848,.88],[359,367,.6],[1553,523,.62]])b+=use('grass',x,y,s,'color="#a9cb9d"');
 for(let [x,y] of [[384,694],[115,635],[1224,285],[1352,694],[379,144]])b+=circle(x,y,3,'#fffde1')+circle(x+12,y-12,2,'#fffde1');
 $('land').innerHTML=b;
}
function miniTree(x,y,s,flip=1){
 return group(x,y,'<g transform="scale('+flip+' 1)">'+path('M-37 0V-11a24 24 0 0 1 48 0V0Z','url(#leaf)')+path('M-13 0v-12l-11-11 2-2 9 9v-10h3v10l9-9 2 2-11 11V0Z','#345f59')+
 path('M-4 0V-3a18 18 0 0 1 36 0V0Z','url(#lime)')+path('M12 0v-5l-7-7 2-2 5 5v-7h3v8l6-6 2 2-8 8v4Z','#47755e')+'</g>',s);
}
// All roads in a 180-unit tile are tangent at the same four midpoints.
function tile(m,id=0,bolt=false){
 let t=rect(-90,-86,180,180,17,'#142f36')+rect(-90,-90,180,180,17,'url(#teal)');
 let v=m===5||m===10?5:[3,6,12,9].includes(m)?3:14,a=0;
 while(v!==m){v=E.rotCW(v);a+=90}
 const d=m===5||m===10?'M0-90V90':[3,6,12,9].includes(m)?'M0-90V-31Q0 0 31 0H90':'M-90 0H90M0 0V90';
 t+='<g transform="rotate('+a+')">'+path(d,'none','stroke="#faf6ec" stroke-width="44"')+'</g>';
 const spots=[[-51,-50],[51,-50],[-51,51],[51,51]];
 let j=(id*7+2)%4,k=(j+3)%4;
 if(m===5||m===10)k=3-j;
 const [x,y]=spots[j],[u,w]=spots[k];
 if(id%4!==3)t+=miniTree(x,y+17,.82,id%2?-1:1);
 else t+=group(x,y+19,path('M-13 0Q-26-9-16-26Q-15-47 0-47Q16-47 16-26Q25-7 12 0Z','url(#lime)')+path('M-1 7v-39h3V7Z','#52856c'),.86);
 t+=use('grass',u,w+7,.72,'color="#679785"');
 if(id%3===1)t+=use('grass',-x,y+6,.48,'color="#78a98b"');
 if(bolt)for(let dx of [-76,76])for(let dy of [-76,76])t+=circle(dx,dy,3.6,'#f5e5be');
 return t;
}
const arrowShape=(col,angle=0)=>'<g transform="rotate('+angle+')"><path class="tri" d="M-22-23Q-22-31-14-27L23-6Q32 0 23 6L-14 27Q-22 31-22 23Z" stroke="'+cream+'" stroke-linejoin="round" stroke-width="6" fill="'+col+'" filter="url(#shade)"/></g>';
function edges(){
 let rails='',arrows='';
 for(const a of E.lines(state.size)){
   const {dir,index}=a,angle={E:0,S:90,W:180,N:-90}[dir],c=(state.size===3?index:index===3?1:0)%2?yellow:coral;
   const x=dir==='E'?429:dir==='W'?1171:pos(index),y=dir==='S'?81:dir==='N'?823:pos(index)-348;
   rails+=group(x,y,'<g transform="rotate('+angle+')">'+rect(-4,-17,96,34,14,c,'opacity=".46"')+[35,52,69].map(i=>circle(i,0,4,'#fff7db')).join('')+'</g>');
   const name={E:'向右推',W:'向左推',N:'往上推',S:'往下推'}[dir]+'第 '+(index+1)+(a.lineType==='row'?' 橫排':' 直排');
   arrows+=group(x,y,btn('push'+dir+index,name,'<g id="cue'+dir+index+'"></g>'+arrowShape(c,angle),68,68));
 }
 $('rails').innerHTML=rails;$('pushes').innerHTML=arrows;
}
function drawGrid(){
 let t='',bridges='',n=state.size,w=pitch(),s=w/196;
 state.grid.forEach((row,r)=>row.forEach((m,c)=>{
   const [x,y]=xy({r,c});
   if(c<n-1&&(m&2)&&(row[c+1]&8))bridges+=rect(x+89*s,y-22*s,18*s,44*s,0,'#faf6ec');
   if(r<n-1&&(m&4)&&(state.grid[r+1][c]&1))bridges+=rect(x-22*s,y+89*s,44*s,18*s,0,'#faf6ec');
   t+=group(x,y,tile(m,r*n+c,n===5&&!(r%2||c%2)),s,'id="t'+r+c+'"');
 }));
 $('cells').innerHTML=t+'<g id="bridges">'+bridges+'</g>';
 $('strip').replaceChildren();
 $('tokens').innerHTML=['fox','treasure'].map(id=>{
   let [x,y]=xy(state[id]),shape=$(id==='fox'?'fox':'chest').innerHTML;
   return group(x,y,'<g data-egg="'+id+'"><g class="body">'+shape+'</g>'+circle(0,0,55,'transparent')+'</g>',s*1.12,'id="token'+id+'"');
 }).join('');
}
const arc=()=>line('M-60 10Q0-21 60 10',cream,6)+path('M50-6L71 15 43 17Z',cream);
function dock(){
 $('dock').innerHTML=rect(-113,-113,226,226,26,'#fff7e6','filter="url(#shade)"')+rect(-105,-105,210,210,20,'#eddcba')+
 '<g id="dockcue"></g>'+btn('turn','順時針轉動備用磚','<g id="spare">'+tile(state.spare,0)+'</g>',188)+
 group(0,-139,btn('cw','向右轉九十度','<g id="cwcue"></g><g filter="url(#shade)">'+arc()+'</g>',152,31))+
 group(0,139,btn('ccw','向左轉九十度','<g id="ccwcue"></g><g transform="rotate(180)" filter="url(#shade)">'+arc()+'</g>',152,31));
}
function icon(k){
 switch(k){
 case 'sound':return path('M-20-8H-12L-1-18Q3-20 3-16V16Q3 20-1 18L-12 8H-20Z',green)+
 (AUDIO.on?line('M10-8Q17 0 10 8M16-15Q30 0 16 15',green,4):line('M10-6L22 6M22-6L10 6',coral,4));
 case 'hint':return path('M-9 8C-9 2-16 1-16-8A16 16 0 0 1 16-8C16 1 9 2 9 8Z','url(#gold)')+line('M-9-8Q-8-15-2-16','#fff9df',3)+line('M-6 13H6M-3 19H3',green,5);
 case 'undo':return line('M-13-7H5C25-7 23 15 7 15H-5',green,5)+path('M-21-7L-5-20V6Z',green);
 case 'reset':return line('M-15-7A17 17 0 1 1-16 7',green,5)+path('M-20-21V-3H-3Z',green);
 case 'help':return line('M-10-10C-9-23 12-22 10-9Q10-4 4 0Q0 2 0 6',green,6)+circle(0,16,3.8,green);
 case 'dice':return '<g transform="rotate(12)">'+rect(-17,-17,34,34,8,green)+[[-9,-9],[9,-9],[0,0],[-9,9],[9,9]].map(([x,y])=>circle(x,y,3.3,cream)).join('')+'</g>';
 case 'count':return rect(-20,-18,20,20,3,green)+rect(-2,0,20,20,3,ink)+line('M5-13H13V-6',ink,2.8)+path('M8-9L13-3 18-9Z',ink);
 case 'close':return line('M-10-10L10 10M10-10L-10 10',green,5);
 }
}
function dots(n,selected){
 let body='';for(let i=0;i<n*n;i++)body+=rect((i%n-n/2)*34/n,((i/n|0)-n/2)*34/n-6,34/n-1.8,34/n-1.8,1.1,selected?ink:green);
 return body;
}
const plate=(w=62,h=62)=>rect(-w/2,-h/2,w,h,h/2,cream,'class="surface"');
function hud(){
 const count=String(wins).padStart(2,'0'),num=historyStack.length;
 $('left').innerHTML=group(56,0,btn('another','完成題數，點一下換題',plate(112)+use('star',-26,0,.82)+label(19,11,count,count.length>2?23:32),112,62))+
 group(180,0,plate(98)+group(-19,0,icon('count'),.85)+label(18,11,num,num>99?22:32))+
 group(343,0,plate(190)+btn('diff','目前難度'+CONFIG[mode].name+'，點一下選擇難度',label(0,10,CONFIG[mode].name,28),150,46))+group(488,0,btn('dice','隨機換題',plate()+icon('dice')));
 $('right').innerHTML=['sound','hint','undo','reset','help'].map((k,i)=>group((i-4)*81,0,
 btn(k,[AUDIO.on?'關閉音效':'開啟音效','提示下一步','上一步','按住 0.8 秒重來','玩法說明'][i],plate()+
 '<g opacity="'+(k==='undo'&&!num ? .48 : 1)+'">'+icon(k)+'</g>'+(k==='reset'?circle(0,0,28,'none','id="ring" stroke="#efa748" stroke-width="5" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="176" transform="rotate(-90)"'):''))
 )).join('');
}
function layout(){
 const ratio=innerWidth/innerHeight,extra=Math.max(0,(1600/ratio-900)/2);
 const scale=ratio<1.17?Math.min(1.64,(1600/ratio-545)/825):1;
 const portrait=ratio<1.17,mid=portrait?96:0;
 $('maze').setAttribute('transform','translate(800 '+(450-mid)+') scale('+scale+') translate(-800 -450)');
 const y=portrait?-extra+104:79-Math.min(125,extra*.62);
 const hs=portrait?1.46:1;
 $('left').setAttribute('transform',tr(26,y,hs));
 $('right').setAttribute('transform',tr(1531,y,hs));
 $('dock').setAttribute('transform',portrait?tr(800,450+scale*410+188-mid,1.02):tr(179,711+Math.min(110,extra*.58)));
 $('land').setAttribute('transform',portrait?'translate(-225 0) scale(1.28 1)':'');
 $('popup').setAttribute('transform',tr(800,450,portrait?1.27:1));
}
function help(){
 modal=true;
 const items=[
  [use('fox',-32,0,.5)+use('chest',34,0,.49),'接通小路','讓小狐狸沿著小路走到寶箱。'],
  [group(0,0,tile(3,1),.32)+group(0,-38,arc(),.55),'轉動備用磚','點磚塊或彎箭頭旋轉，不算步數。'],
  [group(-43,0,arrowShape(coral),.61)+[0,1,2].map(i=>group(-12+i*27,0,tile(10,0),.135)).join(''),'推動整排磚塊','點三角形或滑動一排，每推一次算一步。'],
  [use('fox',-37,3,.4)+line('M-14 0Q0-28 19-2',green,4)+path('M6-3L23 3 20-14Z',green)+use('fox',43,3,.34),'簡單、普通　3 × 3','狐狸或寶箱被推出時，會從另一端跳回。'],
  [group(0,0,tile(6,1,true),.36),'困難　5 × 5','圓釘磚固定不動，沿著箭頭推就可以了。'],
  [group(-30,0,icon('hint'))+group(30,0,icon('reset')),'提示與重來','點燈泡看下一步，按住圓箭頭 0.8 秒重來。'],
  [group(-26,0,icon('dice'))+use('star',27,0,.77),'自由換題','點骰子換新題。星星旁的數字是完成題數。']
 ];
 $('popup').innerHTML=rect(-4000,-4000,8000,8000,0,'#193d3f','opacity=".43" data-act="close"')+
 rect(-408,-406,816,812,42,'#fff9ed','filter="url(#low)"')+label(0,-334,'移磚開路迷宮',38)+
 group(347,-348,btn('close','關閉說明',plate()+icon('close')))+
 items.map(([pic,title,text],i)=>group(-293,-268+i*98,rect(-81,-43,162,86,22,'#e0efdb')+pic+
 label(109,-5,title,25,'style="text-anchor:start"')+label(109,26,text,21,'style="text-anchor:start;font-weight:500"'))).join('');
 $('popup').querySelector('[role=button]').focus({preventScroll:true});
}
// INPUT
const coord=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
const local=(p,element)=>p.matrixTransform(element.getCTM().inverse().multiply(svg.getCTM()));
let touch=null,holdId=0;
function ring(p){$('ring')?.setAttribute('stroke-dashoffset',176*(1-p))}
function hold(){
 const id=++holdId,start=performance.now();let ticks=-1;
 function frame(t){
   if(holdId!==id)return;
   const progress=Math.min(1,Math.max(0,(t-start)/CONFIG.holdMs));
   ring(progress);
   if(Math.floor(progress*4)>ticks){AUDIO.play('tick');ticks++}
   if(progress>=1){touch=null;reset();return}
   requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
function cancelHold(){
 const id=++holdId,p=Math.max(.22,1-Number($('ring')?.getAttribute('stroke-dashoffset'))/176);
 tween(300,(t,v)=>{if(id===holdId)ring(p*(1-v))});
}
function abortTouch(){if(touch?.action==='reset')cancelHold();touch=null}
svg.addEventListener('pointerdown',e=>{
 if(busy||touch||e.button!==0)return;
 AUDIO.unlock();const p=coord(e),q=local(p,$('maze')),item=e.target.closest('[data-act],[data-egg]');
 const action=item?.dataset.act;
 if(modal&&action!=='close')return;
 if(won&&!['another','dice','diff','sound','help','close','reset','undo','next'].includes(action)&&!item?.dataset.egg)return;
 touch={id:e.pointerId,p,q,item,action,start:performance.now()};
 svg.setPointerCapture(e.pointerId);
 if(action==='reset')hold();
});
svg.addEventListener('pointermove',e=>{
 if(touch?.id!==e.pointerId||touch.action!=='reset')return;
 const p=coord(e);
 if(Math.hypot(p.x-touch.p.x,p.y-touch.p.y)>43)abortTouch();
});
svg.addEventListener('pointerup',e=>{
 if(touch?.id!==e.pointerId)return;
 const {p,q,action,item,start}=touch;touch=null;
 if(action==='reset'){if(performance.now()-start>=CONFIG.holdMs)reset();else cancelHold();return}
 const end=coord(e),dist=Math.hypot(end.x-p.x,end.y-p.y);
 if(dist>45&&!action&&!won&&!modal&&q.x>=506&&q.x<1094&&q.y>=158&&q.y<746){
   const dx=end.x-p.x,dy=end.y-p.y,row=Math.abs(dx)>Math.abs(dy);
   const index=Math.floor((row?q.y-158:q.x-506)/pitch()),dir=row?(dx>0?'E':'W'):(dy>0?'S':'N');
   if(E.getSlideableIndices(state.size).includes(index))push({lineType:row?'row':'col',index,dir});
 }else if(dist<46){
   if(action)activate(action);
   else if(item?.dataset.egg)egg(item,p);
 }
});
svg.addEventListener('pointercancel',abortTouch);
window.addEventListener('blur',abortTouch);
window.addEventListener('resize',layout);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&modal)activate('close');
 if(e.repeat||busy||touch)return;
 if(['Enter',' '].includes(e.key)&&e.target.dataset?.act){
   e.preventDefault();AUDIO.unlock();
   if(e.target.dataset.act==='reset'&&!modal){touch={action:'reset',id:'key'};hold()}
   else activate(e.target.dataset.act);
 }
});
window.addEventListener('keyup',e=>{if(touch?.id==='key'&&['Enter',' '].includes(e.key))abortTouch()});
function activate(k){
 if(busy||modal&&k!=='close')return;
 if(k==='close'){modal=false;$('popup').replaceChildren();return}
 if(k==='help'){help();return}
 if(k==='sound'){AUDIO.toggle();hud();return}
 if(k==='undo'){undo();return}
 if(k==='diff'){window.KPBDiffPicker?.open();return}
 if(['next','another','dice'].includes(k)){newPuzzle(mode,k==='dice');return}
 if(won)return;
 if(['cw','turn','ccw'].includes(k))turn(k==='ccw'?-1:1);
 else if(k.startsWith('push'))push({lineType:'EW'.includes(k[4])?'row':'col',index:+k[5],dir:k[4]});
 else if(k==='hint')showHint();
}
// EASTER_EGGS
function burst(p,kind,n){
 const layer=document.createElementNS(svg.namespaceURI,'g');$('fx').append(layer);
 const parts=Array.from({length:n},(_,i)=>{
   const color=['#ffd252','#f59b63','#8ace9c','#fff4ad'][i%4];
   const art=kind==='fox'?path('M0 8C-27-9-6-19 0-9C8-19 24-9 0 8','#f37f69'):kind==='tree'?use('petal',0,0,.7,'fill="#95c480"'):i%3===1?use('spark'):i%3===2?rect(-5,-8,10,16,3,color):circle(0,0,9,'url(#gold)')+circle(0,0,5,'#fff19b');
   const a=2*Math.PI*(i+Math.random()*.3)/n,s=(kind==='win'?205:75)*(.55+Math.random()*.55);
   return {art,x:Math.cos(a)*s,y:Math.sin(a)*s*.75-s*.6,w:Math.random()*360};
 });
 layer.innerHTML=parts.map(o=>'<g>'+o.art+'</g>').join('');
 tween(kind==='win'?1360:880,(t,v)=>{
   const f=1-(1-t)**2;
   parts.forEach((o,i)=>layer.children[i].setAttribute('transform',tr(p.x+o.x*f,p.y+o.y*f+120*t*t-59*t,Math.min(1,4*(1-t)))+' rotate('+o.w*t+')'));
   layer.setAttribute('opacity',Math.min(1,3*(1-t)));
 }).then(()=>layer.remove());
}
function egg(el,p){
 if(el.animating)return;
 const k=el.dataset.egg;el.animating=true;
 AUDIO.play(k==='treasure'?'clink':k);
 if(['tree','fox','treasure'].includes(k))burst(p,k,k==='tree'?6:8);
 const tail=el.querySelector('.tail'),ears=el.querySelector('.ears'),wing=el.querySelector('.wing');
 tween(660,t=>{
   const a=Math.sin(t*Math.PI),b=Math.sin(t*6*Math.PI)*a;
   if(tail){tail.setAttribute('transform','rotate('+b*19+' -16 35)');ears.setAttribute('transform','translate(0 '+(-a*6)+')')}
   if(wing)wing.setAttribute('transform','rotate('+b*48+')');
   el.setAttribute('transform',k==='flower'?'scale('+(1+a*.16)+')':k==='bird'?tr(0,-23*a):'rotate('+b*(k==='tree'?4:7)+')');
 }).then(()=>{el.removeAttribute('transform');el.animating=false});
}
// GAME
function clearHint(){
 hint=null;
 $('dockcue').replaceChildren();$('cwcue').replaceChildren();$('ccwcue').replaceChildren();
 for(const g of $('pushes').querySelectorAll('[id^=cue]'))g.replaceChildren();
}
function renderHint(){
 if(!hint)return;
 const attrs='class="hint" stroke="#ffbe24" stroke-width="9"';
 const dir=hint.spareRotSteps;
 $('dockcue').innerHTML=rect(-108,-108,216,216,23,'none',attrs);
 if(dir)$((dir===3?'ccw':'cw')+'cue').innerHTML=rect(-89,-24,178,48,24,'#ee9237','class="hint"');
 $('cue'+hint.dir+hint.index).innerHTML=circle(0,0,43,'#fff4ae',attrs);
}
async function showHint(){
 if(hint){clearHint();return}
 const ticket=++session;
 AUDIO.play('hint');
 const it=E.search(state,{maxDepth:4,maxVisited:45000});
 let res=it.next();
 while(!res.done){
   await new Promise(requestAnimationFrame);
   if(session!==ticket||busy||won)return;
   res=it.next();
 }
 hint=res.value.nextMove;
 // An inverse move is always legal. Walk back along the player's own trail if the search budget runs out.
 if(!hint&&historyStack.length){
   const prev=historyStack.findIndex(h=>E.key(h.state)===E.key(state));
   const h=historyStack[prev>0?prev-1:historyStack.length-1],a=h.action;
   let k=0;while(k<4&&E.rotate(state.spare,k)!==h.afterSpare)k++;
   hint={...a,dir:({N:'S',S:'N',W:'E',E:'W'})[a.dir],spareRotSteps:k%4};
 }
 renderHint();
}
async function turn(d){
 busy=true;session++;AUDIO.play('turn');
 const k=d===1?1:3;
 state={...state,spare:E.rotate(state.spare,k)};
 const old=hint;
 clearHint();
 if(old)hint={...old,spareRotSteps:(old.spareRotSteps+4-k)%E.getUniqueRotations(state.spare).length};
 const node=$('spare');
 await tween(CONFIG.turnMs,(t,v)=>node.setAttribute('transform','rotate('+d*90*v+')'));
 dock();renderHint();busy=false;
}
function render(){
 session++;holdId++;hint=null;won=false;
 $('route').replaceChildren();$('reward').replaceChildren();
 drawGrid();dock();edges();hud();
}
function reset(){state=puzzle.state;historyStack=[];render();AUDIO.play('turn')}
function undo(){
 if(!historyStack.length)return;
 state=historyStack.pop().state;render();AUDIO.play('turn');
}
async function newPuzzle(k,random){
 busy=true;session++;AUDIO.play('turn');
 const z=CONFIG[k];
 let next;
 if(!random&&banksUsed[k]<(k==='easy'?2:1))next=PRESETS[k][banksUsed[k]++];
 if(!next||known.has(next.canonicalKey)){
   next=null;let seed=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;
   for(let i=0;i<12&&!next;i++){
     next=E.generateValidatedLevel(k,z.min,z.max,seed+i*301,known,7);
     if(!next)await new Promise(requestAnimationFrame);
   }
   next??=PRESETS[k].find(x=>!known.has(x.canonicalKey));
   while(!next){
     await new Promise(requestAnimationFrame);
     next=E.generateValidatedLevel(k,z.min,z.max,seed+=907,known,12);
   }
 }
 mode=k;puzzle=next;known.add(puzzle.canonicalKey);
 reset();busy=false;
}
async function push(a){
 busy=true;session++;clearHint();
 const old=state,next=E.move(old,a),n=state.size,w=pitch(),s=w/196;
 console.assert(E.inventory(next)===E.inventory(state),'Tile inventory');
 historyStack.push({state,action:a,afterSpare:next.spare});
 const row=a.lineType==='row',d='ES'.includes(a.dir)?1:-1;
 const strip=$('strip'),sp=$('spare');
 const j=d===1?-1:n;
 strip.innerHTML=group(pos(row?j:a.index),pos(row?a.index:j)-348,tile(old.spare,0),s);
 for(let i=0;i<n;i++)strip.append($('t'+(row?a.index:i)+(row?i:a.index)));
 $('bridges').setAttribute('opacity','0');
 const riders=[];
 for(const name of ['fox','treasure']){
   const [x,y]=xy(old[name]),[u,v]=xy(next[name]);
   if(x===u&&y===v)continue;
   const wrap=Math.abs(u-x)+Math.abs(v-y)>w*1.5;
   if(wrap)AUDIO.play('hop');
   riders.push({node:$('token'+name),x,y,u,v,wrap});
 }
 AUDIO.play('slide');
 await tween(CONFIG.slideMs,(t,v)=>{
   strip.setAttribute('transform',tr(row?d*w*v:0,row?0:d*w*v));
   sp.setAttribute('opacity',1-.86*v);
   for(const r of riders){
     const hop=r.wrap?Math.sin(t*Math.PI):0;
     r.node.setAttribute('transform',tr(r.x+(r.u-r.x)*v+(row?0:hop*72),r.y+(r.v-r.y)*v-(row?hop*77:0),s*1.12*(1+hop*.24)));
   }
 });
 state=next;render();
 const result=E.connected(state);
 if(result.reachedTarget)await celebrate(result.path);
 busy=false;
}
async function celebrate(points){
 won=true;
 const node=$('tokenfox'),coords=points.map(xy),s=pitch()/196;
 const d='M'+coords.map(p=>p.join(' ')).join('L');
 $('route').innerHTML='<g class="hint">'+line(d,'#ffd661',26*s,'opacity=".56"')+line(d,'#ffb83e',10*s,'stroke-dasharray="1 '+21*s+'"')+'</g>';
 $('tokens').append(node);
 let face=1;
 for(let i=1;i<coords.length;i++){
   const [x,y]=coords[i-1],[u,v]=coords[i];
   if(u!==x)face=Math.sign(u-x);
   await tween(state.size===3?330:226,(t,f)=>{
     const end=i===coords.length-1?f:0;
     node.setAttribute('transform',tr(x+(u-x)*f-end*49*s,y+(v-y)*f-Math.sin(t*Math.PI)*11*s-end*35*s,s*(1.12-end*.36))+' scale('+face+' 1)');
   });
 }
 const chest=$('tokentreasure'),lid=chest.querySelector('.lid');
 $('tokens').append(chest);
 AUDIO.play('win');
 const p=new DOMPoint(0,0).matrixTransform(svg.getScreenCTM().inverse().multiply(chest.getScreenCTM()));
 burst(p,'win',35);
 await tween(440,(t,v)=>lid.setAttribute('transform',tr(0,-18*v-Math.sin(Math.PI*t)*9)+' rotate('+(-8*v)+')'));
 if(!credited.has(puzzle)){wins++;credited.add(puzzle)}hud();
 const stars=Math.max(1,3-Math.max(0,historyStack.length-puzzle.optimalMoves));
 let icons='';
 for(let i=0;i<stars;i++)icons+=use('star',-44+(i-(stars-1)/2)*58,0,1.12);
 $('reward').innerHTML=group(800,state.treasure.r===1&&state.size===3?648:452,'<g class="lift">'+btn('next','再玩一題，獲得 '+stars+' 顆星',plate(302,102)+icons+circle(96,0,37,green)+line('M79 0H112M100-14L114 0 100 14',cream,7),302,102)+'</g>');
}
// SELF_CHECK
function SELF_CHECK(){
 let count=0;
 function check(v,name){console.assert(v,name);if(!v)throw Error(name);count++}
 for(const m of E.VALID_MASKS)check(E.rotate(m,4)===m,'rotation');
 for(const m of [1,8])check(E.getConnectedCells([[2,m],[1,1]],2,0,0,0,1).reachedTarget===(m===8),'mutual edge');
 for(const state of [easy_01,easy_02]){
   const r=E.solveMaze(state);
   PRESETS.easy.push({state,optimalMoves:r.optimalMoves,solutionSteps:r.solutionSteps,canonicalKey:E.key(state)});
 }
 const seedBank={easy:[2,3,5,6,7,9],normal:[15,35,36,46,66,84,90,110],hard:[37,49,66,89,94,103,122,141,35,64]};
 for(const [k,seeds] of Object.entries(seedBank)){
   const z=CONFIG[k],bank=PRESETS[k],ids=new Set();
   for(const seed of seeds)bank.push(E.generateValidatedLevel(k,z.min,z.max,seed,ids,1));
   for(const p of bank){
     check(p&&E.validateBoard(p.state).valid&&!E.connected(p.state).reachedTarget,'preset board');
     const result=E.solveMaze(p.state,{maxDepth:z.max,maxVisited:50000});
     check(result.optimalMoves===p.optimalMoves&&p.optimalMoves===z.min&&E.verifySolution(p.state,p.solutionSteps).valid,'preset replay');
     check(!ids.has(p.canonicalKey),'duplicate');ids.add(p.canonicalKey);
   }
 }
 let s=easy_01,inv=E.inventory(s);
 for(let i=0;i<20;i++){
   s=E.applyPush(s,'row',i%2?2:0,i%2?'E':'W',i%4);
   check(inv===E.inventory(s)&&E.validateBoard(s).valid,'wrap');
   if(!i)check(s.fox.c===2,'fox hop');
   if(i===1)check(s.treasure.c===0,'treasure hop');
 }
 const hard=PRESETS.hard[0].state;
 for(const j of [0,2,4])for(const a of ['row','col']){
   let rejected=false;try{E.applyPush(hard,a,j,a==='row'?'W':'N')}catch{rejected=true}
   check(rejected,'fixed row or column');
 }
 const sealed={...hard,grid:Array.from({length:5},()=>Array(5).fill(9)),spare:9};
 check(!E.solveMaze(sealed,{maxDepth:3,maxVisited:300}).solvable,'sealed board');
 console.info('SELF_CHECK PASS | '+count+' checks | 8 easy, 8 normal, 10 hard');
}
window.ENGINE=ENGINE;
landscape();layout();SELF_CHECK();
window.KPBDiffPicker?.mount({getDiff:()=>mode,setDiff:key=>{
 if(DIFFS.includes(key)&&(key!==mode||won)){mode=key;persistMode();newPuzzle(key,false)}
}});
newPuzzle(mode,false);
