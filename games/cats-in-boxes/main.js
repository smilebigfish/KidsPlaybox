'use strict';
// CONFIG — adjust cat counts and shortest-path ranges here.
const CONFIG = {
  size:5, cell:138, hold:800,
  modes:[
    {id:'easy',name:'簡單',cats:3,min:1,max:3},
    {id:'normal',name:'普通',cats:4,min:3,max:5},
    {id:'hard',name:'困難',cats:5,min:5,max:8}
  ],
  pieces:[
    {cells:[[0,0],[0,1],[1,0]], holes:[[0,0]]},
    {cells:[[0,0],[0,1],[1,1]], holes:[[0,1]]},
    {cells:[[0,1],[1,0],[1,1],[1,2]], holes:[[1,1]]},
    {cells:[[0,0],[1,0],[1,1]], holes:[[1,0]]}
  ],
  cats:['G','B','Y','C','M'], names:['橘貓','黑白貓','灰貓','三花貓','暹羅貓']
};
const EXTRA = CONFIG.pieces.map((p,i)=>i===2?{cells:p.cells,holes:[[1,1],[0,1]]}:p);
const pos=n=>({r:Math.floor(n/5),c:n%5}), idx=p=>p.r*5+p.c;
const keyOf=pp=>pp.map(p=>p.r*5+p.c).join(',');
const canonical=l=>l.catMask+'|'+keyOf(l.positions);
const bits=arr=>arr.reduce((m,n)=>m|(1<<n),0);
const fullLevel=(mode,anchors,cats)=>({mode,pieces:cats.length===5?EXTRA:CONFIG.pieces,
  positions:anchors.map(pos),cats,catMask:bits(cats)});
// PRESETS — the first layout uses the cardboard frame reference.
const INTRO=fullLevel('normal',[0,3,6,15],[0,17,8,20]);
const PRESETS={easy:[],normal:[INTRO],reference:[],hard:[]};
// ENGINE — no browser APIs or mutable game state.
const ENGINE=(()=>{
 const FULL_MASK=(1<<25)-1, cache=new WeakMap(),dirs=[[-1,0],[1,0],[0,-1],[0,1]];
 function mulberry32(seed) {
   return ()=>{let t=seed=(seed+0x6D2B79F5)|0;
     t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
     return ((t^(t>>>14))>>>0)/4294967296};
 }
 function getPieceMask(piece,r,c){
   if(!Number.isInteger(r)||!Number.isInteger(c)||r<0||r>=5||c<0||c>=5)return null;
   if(!cache.has(piece)){
     const masks=[];
     for(let k=0;k<25;k++){
       const {r:y,c:x}=pos(k);
       function mask(offsets){let m=0;for(const [dy,dx] of offsets){
         const a=y+dy,b=x+dx;
         if(a<0||a>=5||b<0||b>=5)return null;
         m|=1<<(a*5+b);
       }return m}
       const coverMask=mask(piece.cells),holeMask=mask(piece.holes);
       masks.push(coverMask===null||holeMask===null?null:{coverMask,holeMask});
     }
     cache.set(piece,masks);
   }
   return cache.get(piece)[r*5+c];
 }
 const masks=(l,pp)=>pp.map((p,i)=>getPieceMask(l.pieces[i],p.r,p.c));
 const holes=(l,pp)=>masks(l,pp).reduce((a,x)=>a|x.holeMask,0);
 function validateState(l,pp){
   const errors=[];let used=0;
   if(!Array.isArray(pp)||pp.length!==4||l.pieces.length!==4)return {valid:false,errors:['piece count']};
   if(!Number.isInteger(l.catMask)||l.catMask<1||l.catMask>FULL_MASK)errors.push('cat mask');
   for(let i=0;i<4;i++){
     const m=pp[i]&&getPieceMask(l.pieces[i],pp[i].r,pp[i].c);
     if(!m){errors.push('bounds '+i);continue}
     const {coverMask:a,holeMask:b}=m;
     if(!b||(b&a)!==b||a===b)errors.push('holes '+i);
     if(a&used)errors.push('overlap '+i);used|=a;
   }return {valid:!errors.length,errors};
 }
 function isSolved(l,pp){return (holes(l,pp)&l.catMask)===l.catMask}
 function getLegalMoves(l,pp){
   const mm=masks(l,pp),all=mm.reduce((a,m)=>a|m.coverMask,0),moves=[];
   for(let i=0;i<4;i++){
     const others=all^mm[i].coverMask;
     for(const [dr,dc] of dirs){
       const r=pp[i].r+dr,c=pp[i].c+dc,m=getPieceMask(l.pieces[i],r,c);
       if(m&&!(m.coverMask&others)){
         const nextPositions=pp.slice();nextPositions[i]={r,c};
         moves.push({pieceId:i,dr,dc,nextPositions});
       }
     }
   }return moves;
 }
 const same=(a,b)=>a.pieceId===b.pieceId&&a.dr===b.dr&&a.dc===b.dc;
 function solveBFS(l,start,{maxDepth=8,maxVisited=60000}={}){
   const queue=[start],parents=[-1],actions=[null],depth=[0],seen=new Set([keyOf(start)]);
   function result(k,hitLimit=false){
     const solutionSteps=[];
     for(let j=k;j>0;j=parents[j])solutionSteps.push(actions[j]);
     solutionSteps.reverse();
     return {solvable:k>=0,alreadySolved:k===0,hitLimit,optimalMoves:k>=0?solutionSteps.length:null,
       solutionSteps,nextMove:solutionSteps[0]||null,visitedCount:queue.length}
   }
   if(!validateState(l,start).valid)return result(-1);
   if(isSolved(l,start))return result(0);
   let cut=false;
   for(let h=0;h<queue.length;h++){
     if(depth[h]>=maxDepth){cut=true;continue}
     for(const {pieceId,dr,dc,nextPositions:np} of getLegalMoves(l,queue[h])){
       const code=keyOf(np);if(seen.has(code))continue;
       if(seen.size>=maxVisited)return result(-1,true);
       seen.add(code);queue.push(np);parents.push(h);actions.push({pieceId,dr,dc});depth.push(depth[h]+1);
       if(isSolved(l,np))return result(queue.length-1);
     }
   }return result(-1,cut);
 }
 function verifySolution(l,start,steps){
   let pp=start;
   if(!validateState(l,pp).valid)return {valid:false,reachedTarget:false,error:'bad initial state'};
   for(const s of steps){
     const move=getLegalMoves(l,pp).find(m=>same(m,s));
     if(!move||!validateState(l,move.nextPositions).valid)return {valid:false,reachedTarget:false,error:'invalid step'};
     pp=move.nextPositions;
   }
   const reachedTarget=isSolved(l,pp);
   return reachedTarget?{valid:true,reachedTarget}:{valid:false,reachedTarget,error:'not solved'};
 }
 function generateValidatedLevel(mode,minMoves,maxMoves,seed,existingKeys=new Set()){
   const count=CONFIG.modes.find(m=>m.id===mode)?.cats??4;
   const pieces=count===5?EXTRA:CONFIG.pieces,random=mulberry32(seed);
   const pick=arr=>arr[Math.floor(random()*arr.length)];
   const valid=pieces.map(p=>Array.from({length:25},(_,i)=>i).filter(n=>getPieceMask(p,Math.floor(n/5),n%5)));
   for(let trial=0;trial<8000;trial++){
     let used=0,pp=[],cats=[];
     for(let i=0;i<4;i++){
       const choices=valid[i].filter(n=>!(getPieceMask(pieces[i],Math.floor(n/5),n%5).coverMask&used));
       if(!choices.length)break;
       const p=pos(pick(choices));pp.push(p);
       used|=getPieceMask(pieces[i],p.r,p.c).coverMask;
       for(const [dr,dc] of pieces[i].holes)cats.push(idx(p)+dr*5+dc);
     }
     if(pp.length!==4)continue;
     for(let i=cats.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[cats[i],cats[j]]=[cats[j],cats[i]]}
     cats.length=count;
     const l=fullLevel(mode,pp.map(idx),cats);
     let prev=null,walk=0;
     for(;walk<maxMoves+2;walk++){
       const moves=getLegalMoves(l,pp).filter(m=>!prev||m.pieceId!==prev.pieceId||m.dr!==-prev.dr||m.dc!==-prev.dc);
       if(!moves.length)break;prev=pick(moves);pp=prev.nextPositions;
     }
     if(walk<maxMoves+2)continue;
     l.positions=pp;
     if(existingKeys.has(canonical(l))||isSolved(l,pp))continue;
     // Keep every cat visible when a new puzzle first appears.
     if(masks(l,pp).some(m=>(m.coverMask^m.holeMask)&l.catMask))continue;
     const solution=solveBFS(l,pp,{maxDepth:maxMoves});
     if(solution.solvable&&!solution.hitLimit&&solution.optimalMoves>=minMoves&&solution.optimalMoves<=maxMoves&&
       verifySolution(l,pp,solution.solutionSteps).valid){
       l.optimalMoves=solution.optimalMoves;return l;
     }
   }
   return null;
 }
 return {FULL_MASK,getPieceMask,masks,holes,validateState,isSolved,getLegalMoves,solveBFS,verifySolution,generateValidatedLevel,mulberry32,same};
})();
// AUDIO — all sounds are made locally, on the first gesture.
const AUDIO=(()=>{
 let ctx,bus,grain,on=true;
 function unlock(){
   if(!on)return;
   try{
     if(!ctx){
       ctx=new (window.AudioContext||window.webkitAudioContext)();
       bus=ctx.createGain();bus.gain.value=.42;bus.connect(ctx.destination);
       grain=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
       const a=grain.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   }catch(e){ctx=null}
 }
 function note(f,to,len,vol,type='sine',delay=0){
   if(!ctx||!on)return;
   const t=ctx.currentTime+delay,src=ctx.createOscillator(),g=ctx.createGain();
   src.type=type;src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(to,t+len*.78);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+len);
   src.connect(g);g.connect(bus);src.start(t);src.stop(t+len+.02);
 }
 function rub(){
   if(!ctx||!on)return;
   const t=ctx.currentTime,s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();
   s.buffer=grain;b.type='bandpass';b.frequency.setValueAtTime(1050,t);b.frequency.linearRampToValueAtTime(380,t+.16);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.21,t+.046);g.gain.exponentialRampToValueAtTime(.001,t+.18);
   s.connect(b);b.connect(g);g.connect(bus);s.start(t,Math.random()*.55,.19);
 }
 function play(key){
   if(!on||!ctx)return;
   switch(key){
     case 'slide':rub();note(234,94,.15,.32,'triangle',.112);note(510,305,.075,.08,'sine',.115);break;
     case 'block':note(145,88,.13,.25,'triangle');break;
     case 'meow':note(490,880,.24,.21,'triangle');note(835,640,.25,.16,'sine',.105);break;
     case 'purr':for(let i=0;i<14;i++)note(102+i,66,.09,.14,'triangle',.042*i);break;
     case 'mouse':note(1130,1870,.11,.11);note(1420,960,.13,.095,'sine',.11);break;
     case 'hint':note(812,812,.33,.18);note(1220,1220,.38,.16,'sine',.095);break;
     case 'win':play('purr');[523.25,784,659.25,987.77,1046.5].forEach((f,i)=>{
       note(f*1.018,f,.53,.31,'sine',.15*i+.12);note(f*3,f*3,.077,.046,'sine',.15*i+.12)});break;
     default:note(510,381,.082,.13,'sine');
   }
 }
 function toggle(){on=!on;if(on)unlock();if(bus)bus.gain.value=on?.42:0;if(on)play('tick')}
 return {play,unlock,toggle,get on(){return on}};
})();
// RENDERER — cut-paper shapes, ink lines, tape, embossed stamps.
const $=s=>document.getElementById(s),svg=$('stage'),S=CONFIG.cell;
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tr=(x,y,k=1,a=0)=>'translate('+x+' '+y+') rotate('+a+') scale('+k+')';
const g=(t,html,attr='')=>`<g transform="${t}" ${attr}>${html}</g>`;
const use=(name,t='',a='')=>`<use href="#${name}" transform="${t}" ${a}/>`;
const rect=(x,y,w,h,r,f,s='none',b=1,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${b}" ${a}/>`;
const circle=(x,y,r,f,s='none',b=1,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${b}" ${a}/>`;
const path=(d,f='none',s='none',b=1,a='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${b}" ${a}/>`;
const txt=(x,y,n,t,f='#5c3e29',a='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${n}" fill="${f}" ${a}>${t}</text>`;
const shadow='filter="url(#shadow)"',ls='filter="url(#lightShadow)"',ink='#5a402d';
const ui=(key,label,content,w=72,h=w)=>`<g class="btn" data-act="${key}" role="button" tabindex="0" aria-label="${label}"><title>${label}</title><g class="face">${content}</g>${rect(-w/2-12,-h/2-12,w+24,h+24,12,'transparent')}</g>`;
const grad=(id,colors,diag=false)=>`<linearGradient id="${id}" x2="${diag?'.35':'0'}" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
function patterns(){
 const rand=ENGINE.mulberry32(487);
 const speck=(name,num,k)=>`<pattern id="${name}" width="129" height="115" patternUnits="userSpaceOnUse">${range(4,j=>{
   let d='';for(let i=0;i<num;i++)d+='M'+(rand()*129).toFixed(1)+' '+(rand()*115).toFixed(1)+'l'+((rand()-.5)*k).toFixed(1)+' '+(rand()-.5).toFixed(1);
   return path(d,'none',j%2?'#fff9dc':'#784321',.65+j*.25,'opacity=".21"')
 })}</pattern>`;
 $('library').insertAdjacentHTML('beforeend',[
   grad('board',['#eed6ad','#dab78c','#d2ac7e'],true),grad('edge',['#d3af81','#98683f']),
   grad('ivory',['#fff4d8','#f6e4c3','#ecd4ae']),grad('sheet',['#fffbeb','#fff2d7']),
   grad('gold',['#fff19a','#ffd058','#eda236']),grad('tile',['#dec5a1','#d4b38b'],true),
   grad('tape',['#eed6ad','#f7dfbb','#e7c59a']),grad('b0',['#e3b578','#d9a86c','#d4a066'],true),
   grad('b1',['#efd1a2','#e3bf8d','#ddb584'],true),grad('b2',['#c4996b','#b38559','#b88c5e'],true),
   grad('b3',['#dfbb8b','#d5ab7d','#cda06c'],true),grad('kraft',['#f6dfb4','#d9b389']),
   grad('orange',['#e99147','#f5ae5c','#ffd598']),grad('grey',['#a19992','#c7c2b9','#e1dcd2']),
   grad('black',['#37302d','#473e3b','#514640']),grad('calico',['#fff1d6','#fff9ec','#f7e8d3']),
   grad('siam',['#edd2ad','#f5e3c3']),grad('yarn',['#f7b28d','#d87d64']),
   speck('fibre',46,5),speck('cork',330,1.8)
 ].join(''));
}
function ornament(){
 let leaf=path('M4 33 Q-3 8 11 7 Q26 8 4 33 M10 34 Q21 11 30 21 Q35 32 10 34 M1 28 Q-12 20 -5 16 Q0 14 1 28','#a77b4f');
 let curl=path('M24 5 Q51-11 80 2 T117 1 Q123-5 120-7','none','#a77b4f',3)+circle(119,-6,4,'#a77b4f')+path('M44 4 Q62-1 65 10 Q59 15 44 4 M76-6 Q90-12 100-6 Q94 0 76-6 M30 11 Q27 16 24 10Q26 4 30 11','#a77b4f');
 return g('translate(27 29) rotate(-42)',leaf)+g('translate(34 28)',curl)+g('translate(28 34) scale(1 -1) rotate(-90)',curl);
}
function renderFrame(){
 const frame=rect(0,5,810,810,42,'url(#edge)','#875f40',2.5)+rect(0,0,810,810,42,'url(#board)','#a17b55',2.4)+
 rect(4,4,802,800,39,'none','#f8e4bd',2.2)+rect(13,13,784,784,28,'none','#b38b5e',3.3)+
 rect(15,16,780,781,26,'none','#efd1a3',1.5)+rect(2,2,806,805,41,'url(#fibre)')+
 range(4,i=>g('rotate('+90*i+' 405 405)',ornament(),'opacity=".78"'))+
 rect(46,46,718,718,22,'#f1d7ae')+rect(46,44,718,718,22,'#9a734e','#a87e55',2)+
 rect(49,49,712,712,20,'#c09970')+rect(50,52,710,708,19,'#f5e4c4')+
 range(25,i=>g(tr(63+i%5*S,63+Math.floor(i/5)*S),
   rect(0,0,132,132,10,'url(#tile)','#d2b48e',.9)+rect(0,0,132,132,10,'url(#cork)')+
   [[12,12],[120,12],[12,120],[120,120]].map(([x,y])=>circle(x,y,4,'#f7dfbd','none',0,'opacity=".76"')).join('')));
 $('frame').innerHTML=g('',frame,shadow);
}
const outlines=[
 [[5,5],[271,5],[271,133],[133,133],[133,271],[5,271]],
 [[5,5],[271,5],[271,271],[143,271],[143,133],[5,133]],
 [[143,5],[271,5],[271,143],[409,143],[409,271],[5,271],[5,143],[143,143]],
 [[5,5],[133,5],[133,143],[271,143],[271,271],[5,271]]
];
function contour(i){
 const p=outlines[i],n=p.length;
 const near=(v,a)=>v.map((x,j)=>x+Math.sign(a[j]-x)*11);
 let d='M'+near(p[0],p[n-1]);
 for(let k=0;k<n;k++){
   const v=p[k],b=p[(k+1)%n],from=near(v,b),to=near(b,v);
   d+=' Q'+v+' '+from;
   for(let j=1;j<=5;j++)d+=' L'+from.map((x,l)=>(x+(to[l]-x)*j/5+(j===5?0:.72*Math.sin(i+3*k+8*j+l))).toFixed(2));
 }return d+'Z';
}
function tape(x,y,a,len=44){
 const d='M-15 0 H15V'+len+' l-3 -3 -3 3 -3 -3 -3 3 -3 -3 -3 3 -3 -3 -3 3 -3 -3 -3 3 Z';
 return g(tr(x,y,1,a),path(d,'url(#tape)','#936b48',1.45)+path('M-14 4L14 24V35L-14 15Z','#fff8e4','none',0,'opacity=".25"')+path('M-12 2H12','none','#fff1d5',2),'opacity=".9"');
}
function postmark(){
 const teeth=range(4,i=>g('rotate('+90*i+')',path('M-21-21'+'q3.5 6 7 0'.repeat(6),'none','#946641',1.45)));
 return g('translate(103 45) rotate(-12)',teeth+rect(-16,-16,32,32,1,'none','#926441',1.3)+use('paw',tr(0,2,.43,-15),'fill="#966842"')+
   range(4,i=>path('M-62 '+(i*5-1)+' q8-7 17-2t17-2t18-1','none','#8f5f39',1.65)),'opacity=".64"');
}
function carton(i,piece){
 const outer=contour(i),centers=piece.holes.map(([r,c])=>[69+c*S,69+r*S]);
 const d=outer+centers.map(([x,y])=>' M'+(x-48)+' '+y+'a48 48 0 1 0 96 0a48 48 0 1 0 -96 0Z').join('');
 const layers=path(outer,'#916441','#785132',2.7,'transform="translate(0 5)"')+path(outer,'#ae8052','#986939',2,'transform="translate(0 2.5)"')+
   path(outer,'#f4d39e','#805937',2.4)+centers.map(([x,y])=>circle(x,y,49,'url(#hole)')+circle(x,y,46,'url(#cork)','none',1,'opacity=".67"')).join('')+
   path(d,'url(#b'+i+')','#88603e',2,'fill-rule="evenodd"')+path(d,i===1?'url(#cross)':'url(#ridge)','none',0,'fill-rule="evenodd"')+
   path(d,'url(#fibre)','none',0,'fill-rule="evenodd" opacity=".86"');
 const seams=[
  'M138 16 L137 71 139 120 M13 138 L84 137 125 139',
  'M138 13L139 82 137 120 M151 138 L213 139 263 137',
  'M138 154 L139 207 137 262 M276 154 L275 210 277 260 M8 207L95 207 141 205 M270 208 L350 207 407 207',
  'M13 138L85 136 124 138 M138 152L139 211 137 264'
 ][i];
 const crease=['M231 131l-12-8 -15 2 -7-4 -16 2 -9-6 M8 237l13-18 11-9 6-13 20-17','M269 160l-26 23 -3 7 -23 17 -6 10 -36 12','M322 145l-10 17 -10 5 -4 12 -15 16 M52 267l13-19 20-12 7-15 18-11','M7 67L36 40 41 23 57 6 M262 266L248 251 228 243 223 236'][i];
 const tabs=[tape(270,69,90,38)+tape(69,271,180,37),tape(6,69,-90,34)+tape(207,270,180,37)+postmark(),tape(6,207,-90,44)+tape(408,207,90,46)+(centers.length===1?tape(207,5,0,61):''),tape(69,6,0,37)+tape(270,207,90,36)][i];
 const detail=path(seams,'none','#875933',3,'opacity=".38"')+path(seams,'none','#f8d7a0',1.6,'transform="translate(2 2)" opacity=".72"')+
   path(crease,'none','#905e36',1.4,'opacity=".36"')+path(crease,'none','#ffe5b8',2,'transform="translate(1.6 1.8)" opacity=".58"')+tabs+
   path(outer,'none','#fbe2b4',2.3,'transform="translate(3 3) scale('+(i===2?'.985':'.978')+' .977)" opacity=".72"')+
   centers.map(([x,y])=>circle(x,y,48,'none','#805534',2.5)+path('M'+(x-42)+' '+(y+25)+'a49 49 0 0 0 84 0','none','#fce1af',2.2)).join('');
 return g('',layers+detail,shadow);
}
const catColors=[
 ['url(#orange)','#bb622c','#ffe2ae','#63391e','#f39f50'],
 ['url(#black)','#282225','#fff3db','#352822','#403836'],
 ['url(#grey)','#77706b','#f6eee1','#4e4039','#b3aaa2'],
 ['url(#calico)','#e69549','#fff8e8','#543a2a','#fff5de'],
 ['url(#siam)','#795041','#fdf0d2','#553a2b','#f4dbb3']
];
function cat(i,home=false,small=false){
 const [fur,stripe,cream,line,base]=catColors[i],isTab=i===0||i===2;
 const draw=(d,f,b=2.25)=>path(d,f,line,b);
 const mir=h=>h+g('scale(-1 1)',h);
 const legs=(home?'M-9 34 Q-19 30-21 37 Q-25 48-13 48 Q-2 49-3 42 Q-3 36-9 34Z':'M-8 45 Q-17 46-16 53 Q-16 59-5 58 Q-1 57-2 52');
 const paws=mir(draw(legs,cream,1.9)+path(home?'M-15 47L-14 44 M-9 47L-9 44':'M-11 58L-11 55 M-6 58L-6 55','none',line,1.3));
 const tail='M20 47 Q47 51 44 27 Q41 10 52 9';
 const body=home?draw('M-27 39 Q-28 15 0 17 Q28 15 27 39 Q1 53-27 39Z',fur)+path('M-17 41Q-14 22 0 25Q16 24 16 42Q0 49-17 41',cream):
   path(tail,'none',line,13)+path(tail,'none',i===4?stripe:base,9)+
   (isTab||i===3?path('M42 34l5-1 M41 24h6 M45 14l4 3','none',i===3?'#473632':stripe,5):'')+
   draw('M-23 0C-19 13-36 26-33 43Q-32 56-20 55 L18 55 Q33 56 33 40 C31 22 20 15 22 0Z',fur)+
   path('M-18 5 Q-16 32-6 34L-6 52H6L7 34Q15 30 18 5Z',cream)+
   (isTab?mir(path('M-25 13Q-14 19-18 19Q-24 21-27 18 M-31 28 Q-21 28-20 33 Q-27 33-32 32 M-32 38Q-22 36-21 39Q-25 42-32 42',stripe)):'')+
   (i===3?path('M-23 10Q-22 17-30 28 Q-20 32-15 19L-13 8','#463733')+path('M24 12 Q30 21 32 33 Q15 30 19 14',stripe):'')+
   mir(draw('M-21 53Q-29 55-28 48Q-27 43-17 45L-15 53',i===4?stripe:base,1.65)+
   path('M-20 28Q-18 33-17 44L-14 53Q-12 58-6 56 Q-1 56-2 52L-3 32','none',line,1.85));
 const head='M-32-11 Q-36-23-32-36 Q-30-41-15-28 Q0-33 15-28 Q30-41 32-36 Q36-22 32-11 Q41 5 31 17 Q22 30 0 30 Q-22 30-31 17 Q-41 5-32-11Z';
 const ears=mir(path('M-30-16 Q-32-26-30-33 Q-26-32-19-26Z','#f49b87',line,1.35)+path('M-29-19 L-28-29 -23-25','#ffc2ac'));
 const markings=isTab?
   mir(path('M-12-28Q-12-17-7-17 Q-5-22-7-29 M-34-5Q-23-3-23 0Q-24 2-35 1 M-35 6Q-23 4-23 7Q-30 12-34 11',stripe))+path('M-3-30Q-2-12 1-15Q4-21 4-30',stripe):
   i===1?path('M0-6C-2 10-17 7-18 18Q-15 29 0 29Q15 29 18 18C17 7 2 10 0-6',cream):
   i===3?path('M-32-11Q-35-22-31-36Q-26-35-15-27Q-7-30-1-29Q-1-9-13 1Q-23 15-33 11Q-38 2-32-11Z',stripe)+path('M3-29L15-27Q29-39 31-36Q35-22 31-11Q37-1 35 6Q19 11 10-3Q3-11 3-29','#473936'):
   mir(path('M16-27Q29-38 31-36Q34-27 32-12Q23-21 16-27',stripe))+path('M-28-7Q-21-18-8-12Q0-7 9-12 Q25-18 29-4 Q32 10 15 17Q0 31-15 17Q-32 11-28-7',stripe);
 const eyes=home?mir(path('M-21 1 Q-16-8-10 1','none',i===1?'#ffdc86':i===4?'#bee5fa':i===3?'#221b17':line,3.1)):
   mir((i===1||i===4?circle(-15,-1,7,i===1?'#ffda79':'#9ddcf2',line,1.4):'')+
   '<ellipse cx="-15" cy="-.4" rx="4" ry="5.25" fill="#39281f"/>'+circle(-16.4,-2.5,1.35,'#fffcec'));
 const muzzle=(isTab||i===4?path('M0 4Q-11 2-15 11Q-18 23 0 25Q18 23 15 11Q11 2 0 4',cream):'')+
   mir('<ellipse cx="-23" cy="9" rx="6.4" ry="3.4" fill="#f18c79" opacity=".56"/>')+
   (home?draw('M-6 13Q-5 23 0 22Q6 22 6 13Z','#f78f88',1.65):'')+
   draw('M-3 6Q0 4 3 6Q5 7 0 10Q-5 7-3 6','#ef9382',1.6)+mir(path('M0 10Q-3 17-8 12','none',line,1.85))+
   mir(path('M-26 5L-42 2 M-26 10L-44 10 M-24 14L-39 19','none',line,1.45));
 const face=draw(head,fur)+markings+g('',ears,'class="ears"')+muzzle+g('',(i===3&&home?path('M9 1 Q15-9 21 1','none','#f4c981',5.6):'')+eyes,'class="blink" style="animation-delay:-'+(i*1.14)+'s"');
 if(small)return face;
 return (home?'':'<ellipse cx="1" cy="54" rx="39" ry="6" fill="#78502e" opacity=".23"/>')+
   body+g(tr(0,home?1:-19,home?.94:1),face)+paws;
}
function daisy(x,y,scale=1){
 return g(tr(x,y,scale,13),range(9,i=>g('rotate('+40*i+')','<ellipse cy="-10" rx="3.9" ry="9.8" fill="#fffdf1" stroke="#b18d69" stroke-width="1.15"/>'))+circle(0,0,6,'url(#gold)','#aa7746',1.25),ls);
}
function yarn(){
 const lines='M-30-4Q-5 12 13 6M-30 3Q-8 15 7 11 M-28 10 Q-11 18 1 16 M-25-16 Q-5 2 20 0 M-20-22 Q-1-6 24-6 M-16-26 Q1-12 27-12 M-6-29Q6-20 22-19 M-28-10Q-13 3 15 4 M24-17Q14 13-19 23 M28-11Q18 16-12 27 M30-4 Q23 19-2 30 M29 5Q26 17 9 29 M-13-26Q-19-18-19-12 M-6-21Q-11-13-11-7 M1-17Q-4-11-4-4 M7-13L3-3';
 const thread='M-18 22Q-60 45-70 25C-80 5-45 2-54 27Q-61 47-107 47Q-126 49-124 67';
 return path(thread,'none','#a55943',4.4)+path(thread,'none','#f0a287',2)+
   g('',circle(0,0,30,'url(#yarn)','#985339',2)+path(lines,'none','#a3614a',2)+path(lines,'none','#ffd6ab',1.1,'transform="translate(0 1.75)"'),'id="ball" '+ls);
}
function mouse(){
 const tail='M-17 6Q-59-1-56 14C-53 25-30 21-42 30';
 return g('',path(tail,'none','#96674b',4)+path(tail,'none','#f4baa1',1.8)+circle(21,-15,8,'#dcc5a5','#846443',1.8)+
 path('M-33 10C-36-7-17-25 4-18Q22-16 36 8Q31 15-3 15Q-27 15-33 10Z','#cfb698','#89634c',2)+
 path('M8-5 C-10-11-3-26 6-23 Q18-21 14-10','#f1ab99','#89634c',2)+circle(22,0,2.6,'#533523')+circle(36,8,4,'#e58a79')+
 path('M-30 4Q-14 15 28 10','none','#967054',1.3,'stroke-dasharray="3 3"'),'id="mouse" '+ls);
}
function pill(w,h,r=h/2){
 const x=-w/2,y=-h/2;
 return g('',rect(x,y+4,w,h,r,'url(#edge)','#8b6340',2)+rect(x,y,w,h,r,'url(#board)','#a47d54',2)+
 rect(x+2,y+2,w-4,h-5,r-2,'none','#f4d7a9',1.8)+
 rect(x+8,y+8,w-16,h-16,r-8,'url(#ivory)','#a98259',2)+
 rect(x+10,y+10,w-20,h-21,r-10,'none','#fff0cf',2)+
 rect(x+1,y+1,w-2,h-2,r-1,'url(#fibre)','none',1,'opacity=".78"'),shadow);
}
function icon(id){
 switch(id){
 case 'sound':return path('M-17-6H-11L-2-13Q1-15 1-11V11Q1 15-2 13L-11 6H-17Z',ink,ink,1.5)+
   path(AUDIO.on?'M6-6Q13 0 6 6M11-11Q23 0 11 11':'M7-5L17 5 M7 5L17-5','none',ink,3.5);
 case 'hint':return path('M-6 8C-6 1-12 1-12-6A12 12 0 1 1 12-6C12 1 6 1 6 8Z','url(#gold)',ink,2.45)+
   path('M-3 7L-4 0 0 2 4 0 3 7 M-5 12H5M-2 16H2M-18-4H-21 M18-4H21 M-14-15L-16-17M14-15L16-17','none',ink,2.35);
 case 'undo':return path('M-7-6Q15-10 16 5Q16 14 5 15Q14 4 2 2H-7V10L-19-2 -7-14Z',ink,ink,1.6);
 case 'reset':return path('M12-9A15 15 0 1 0 15 3','none',ink,4.8)+path('M14-17L14-5 3-6Z',ink,ink,2);
 case 'help':return path('M-9-8 C-9-19 10-19 9-8Q9-4 4-1Q0 1 0 5','none',ink,5.8)+circle(0,14,3.3,ink);
 case 'dice':return g('rotate(-12)',rect(-15,-15,30,30,6,'#fff6dd',ink,3)+[[0,0],[8,8],[-8,-8],[8,-8],[-8,8]].map(([x,y])=>circle(x,y,2.7,ink)).join(''));
 case 'moves':return path('M-21-15H7V-21L21-11 7-1V-7H-21Z M21 15H-7V21L-21 11 -7 1V7H21Z',ink,ink,1.7);
 case 'star':return use('star')+path('M-18-5L-7-7 -1-19','none','#fff5b2',3);
 case 'close':return path('M-11-11L11 11M-11 11L11-11','none',ink,5);
 }
}
function modeIcon(n){
 const data=[[[0,1,.44]], [[-8,-4,.33],[8,6,.33]], [[-10,-7,.27],[10,-7,.27],[0,9,.29]]];
 return data[n].map(([x,y,k])=>g(tr(x,y,k),path('M-32-10L-32-35Q-30-37-14-25Q0-29 14-25Q30-37 32-35L32-10C51 43-51 43-32-10Z','#fff2d6',ink,4.7)+circle(-14,0,3.8,ink)+circle(14,0,3.8,ink)+path('M-6 8Q-1 13 0 6Q2 13 6 8 M-3 5H3','none',ink,3.6))).join('');
}
function clipboard(){
 const shape='M-103-72 Q-103-94-81-94 H-58 Q-53-116-28-114 Q0-145 28-114 Q52-116 58-94 H81 Q103-94 103-72V104Q103 126 81 126H-81Q-103 126-103 104Z';
 return g('',path(shape,'#a47a52','#805636',2,'transform="translate(0 4)"')+path(shape,'url(#board)','#a27a51',2.3)+path(shape,'none','#b2895e',2.8,'transform="scale(.93)"')+path(shape,'url(#fibre)')+
 use('paw',tr(0,-99,.51),'fill="#a3754d"')+circle(-35,-95,4,'#dcb98b','#a67950',2)+circle(35,-95,4,'#dcb98b','#a67950',2)+
 rect(-79,-68,158,167,5,'#edd7b2','#a8815c',1.3,'transform="rotate(-6 0 12)"')+
 g('',path('M-74-68H73Q79-68 79-62V80L60 103H-74Q-80 103-80 97V-62Q-80-68-74-68Z','url(#sheet)','#bb946d',1.3)+
 path('M60 103L62 85Q63 79 79 80Z','#e5c79f','#bf946a',1.2),ls),shadow)+
 '<g id="portraits"></g>';
}
function renderList(changed=[]){
 const n=level.cats.length,inside=ENGINE.holes(level,pp);
 $('portraits').innerHTML=level.cats.map((v,i)=>{
   let x=i%2*73-36,y=i<2?-23:54,k=.53;
   if(n===3&&i===2)x=0;
   if(n===5){k=.42;y=i<2?-35:i<4?20:70;if(i===4)x=0}
   const done=inside&(1<<v);
   return g(tr(x,y),g(tr(0,0,k),g('',cat(i),'id="portrait'+i+'"'))+(done?g(tr(22,k*41,.94),
     path('M-10 0L-4 7 11-9','none','#fff7e6',9)+path('M-10 0L-4 7 11-9','none','#86613e',5.4),
     'class="'+(changed.includes(i)?'stamp':'')+'"'):''));
 }).join('');
}
let view;
function layout(){
 const box=svg.getBoundingClientRect(),aspect=box.width/box.height;
 const W=Math.min(1600,900*aspect),H=Math.min(900,1600/aspect);
 const L=(1600-W)/2,T=(900-H)/2,R=L+W,B=T+H;
 const portrait=aspect<1.02;
 const scale=portrait?Math.min((W-28)/810,(H-280)/810):Math.min((H-80*Math.min(1,H/900))/810,W/1310);
 const half=405*scale,margin=W/2-half,cx=800,cy=450;
 const panelScale=portrait?Math.min(W/700,(H/2-half)/210):Math.min((margin-26)/250,H/870,1.03);
 const left=L+margin*.45,right=R-margin*.47,top=T+Math.max(H*.05,14);
 view={W,H,L,R,T,B,portrait,scale,half,panelScale,left,right,top};
 $('tray').setAttribute('transform',tr(cx-half,cy-half,scale));
 const ps=panelScale,ph=H/2-half;
 let items='';
 const stat=(name,label,sym,num)=>ui(name,label,pill(202,90)+g(tr(-49,0,.92),icon(sym))+txt(27,18,String(num).length>3?31:String(num).length===3?44:55,num,ink,'id="'+name+'Num"'),202,90);
 const stars=stat('score','累計完成局數，按一下換新局','star',String(wins).padStart(2,'0'));
 const moves=stat('step','本局步數，按一下復原一步','moves',steps.length);
 const modes=pill(206,86)+rect(-95,-34,190,68,34,'#c3a079','#a6825e',1.4)+
 CONFIG.modes.map(({name},i)=>g(tr((i-1)*62,0),ui('mode'+i,name,
   (mode===i?g('',rect(-32,-34,64,68,31,'url(#ivory)','#a67a49',1.4)+rect(-29,-31,58,61,29,'none','#fff5db',1.7),ls):'')+
   g(tr(0,0,1.36),modeIcon(i),'opacity="'+(mode===i?1:.77)+'"'),39,50))).join('');
 const card=ui('list','看看哪隻貓還沒進紙箱',clipboard(),206,252);
 const controls=[['sound',AUDIO.on?'關閉音效':'開啟音效'],['hint','提示下一步'],['help','遊戲說明'],['undo','復原一步'],['reset','長按 0.8 秒重來'],['dice','隨機換新局']];
 const button=(a,n)=>ui(a,n,pill(72,72)+g(tr(0,0),icon(a),'id="'+a+'Icon"')+(a==='reset'?circle(0,0,33,'none','#d88836',5,'id="ring" stroke-dasharray="208" stroke-dashoffset="208" transform="rotate(-90)"'):''),72);
 let deco='';

 if(!portrait){
   items=g(tr(left,top,ps),g(tr(0,45),stars)+g(tr(0,158),moves)+g(tr(0,270),modes)+g(tr(0,495),card));
   items+=g(tr(right,top+36*ps,ps),controls.map(([a,n],i)=>g(tr((i%3-1)*89,Math.floor(i/3)*91),button(a,n))).join(''));

   deco=g(tr(right+36*ps,top+268*ps,ps),ui('yarn','毛線球',yarn(),78))+
     g(tr(left+60*ps,B-62*ps,ps),ui('mouse','玩具老鼠',mouse(),88,52))+
     daisy(left-76*ps,B-111*ps,ps*.9)+daisy(right-58*ps,top+414*ps,ps*.82)+daisy(right+78*ps,B-104*ps,ps*.7)+
     use('paw',tr(left-12*ps,B-163*ps,.94*ps,-17),'fill="#cfab7e" opacity=".66"')+
     range(3,i=>use('paw',tr(right-78*ps+49*ps*i,B-(68+72*i)*ps,ps*(.94+i*.04),i%2?-17:17),'fill="#c79d70" opacity=".59"'));
 }else{
   const up=T+ph/2,down=B-ph/2;
   items=g(tr(cx,up,ps),g(tr(-226,0),stars)+g(tr(0,0),moves)+g(tr(226,0),modes));
   const f=Math.min(ph/291,W/845);
   items+=g(tr(L+W*.20,down,f),card);
   items+=g(tr(L+W*.672,down,ps),controls.map(([a,n],i)=>g(tr((i%3-1)*108,(Math.floor(i/3)-.5)*93),button(a,n))).join(''));

   deco=g(tr(L+W*.943,down-6*ps,.5*ps),ui('yarn','毛線球',yarn(),84))+
     g(tr(L+W*.372,down+39*ps,.62*ps),ui('mouse','玩具老鼠',mouse(),85,54))+daisy(L+W*.385,down-46*ps,.56*ps);
 }
 $('decor').style.visibility='';$('decor').innerHTML=deco;$('hud').innerHTML=items;
 renderList();if(won)showReward();if(helpOpen)help();
}
function renderPieces(){
 $('boxes').innerHTML=pp.map((p,i)=>g(tr(p.c*S,p.r*S),carton(i,level.pieces[i]),'class="piece" id="p'+i+'" data-piece="'+i+'"')).join('');
}
function catStatus(positions){
 const mm=ENGINE.masks(level,positions);
 return level.cats.map(n=>{
   const owner=mm.findIndex(m=>m.coverMask&(1<<n));
   return owner<0?-1:mm[owner].holeMask&(1<<n)?owner:-2;
 });
}
function renderCats(from=[],bounce=false){
 const status=catStatus(pp);
 $('kitties').innerHTML=level.cats.map((n,i)=>{
   if(status[i]===-2)return '';
   const p=pos(n),happy=status[i]>=0;
   return g(tr(p.c*S+69,p.r*S+69,happy?1.05:.96),
    g('',cat(i,happy),'id="cat'+i+'" class="'+(bounce||from.length&&from[i]!==status[i]?'peek':'')+'"')+circle(0,0,happy?43:49,'transparent'),
    'class="cat" data-cat="'+i+'"');
 }).join('');
 renderList(status.map((v,i)=>v>=0&&from[i]!==v?i:-1));
}
function shiftPiece(i,x=0,y=0){
 $('p'+i).setAttribute('transform',tr(pp[i].c*S+x,pp[i].r*S+y));
}
function choiceArrows(){
 const el=$('arrows');el.innerHTML='';
 if(won||busy)return;
 let choices=ENGINE.getLegalMoves(level,pp).filter(m=>hint?ENGINE.same(m,hint):selected===null||selected===m.pieceId);
 // One spacious tab per box at rest. Selection reveals every legal direction.
 if(!hint&&selected===null){
   const open=level.cats.filter(n=>!(ENGINE.holes(level,pp)&(1<<n))).map(pos);
   const distance=m=>{
     const p=m.nextPositions[m.pieceId];
     const [y,x]=level.pieces[m.pieceId].holes[0];
     const d=Math.min(...open.map(q=>Math.abs(q.r-p.r-y)+Math.abs(q.c-p.c-x)));
     const contacts=catStatus(m.nextPositions);
     return contacts.filter(v=>v===-2).length*10-contacts.filter(v=>v>=0).length*4+d;
   };
   choices=[0,1,2,3].map(i=>choices.filter(m=>m.pieceId===i)
     .sort((a,b)=>distance(a)-distance(b)||(i%2?-1:1)*(Number(a.dc===0)-Number(b.dc===0)))[0]).filter(Boolean);
 }
 let h='';
 let seen=new Set();
 if(selected!==null||hint){
   const i=hint?hint.pieceId:selected,p=pp[i];
   h=g(tr(p.c*S,p.r*S),path(contour(i),'none',hint?'#ffe272':'#fff0bd',hint?6:4.5,'stroke-dasharray="'+(hint?'12 8':'8 7')+'"'),'pointer-events="none" class="'+(hint?'gleam':'')+'"');
 }
 for(const {pieceId:i,dr,dc} of choices){
   const p=pp[i],shape=level.pieces[i],mask=ENGINE.getPieceMask(shape,p.r,p.c).coverMask;
   const points=shape.cells.map(([r,c])=>({r:p.r+r+dr,c:p.c+c+dc})).filter(t=>!(mask&(1<<idx(t))));
   const rank=t=> (level.cats.includes(idx(t))?60:0)+(seen.has(idx(t))?30:0)+
     Math.abs(t.r-p.r-1-dr)+Math.abs(t.c-p.c-1-dc);
   points.sort((a,b)=>rank(a)-rank(b));
   const t=points[0],n=idx(t),catHere=level.cats.includes(n);
   if(!hint&&selected===null&&seen.has(n))continue;
   seen.add(n);
   const offset=catHere?62:38;
   const x=t.c*S+69-dc*offset,y=t.r*S+69-dr*offset;
   const a=Math.atan2(dr,dc)*180/Math.PI;
   h+=g(tr(x,y,catHere?.83:1,a),g('',g('',use('arrow','translate(0 2)','fill="#a46d3b" stroke="#a46d3b" stroke-width="3.5"')+
   use('arrow','','fill="'+(hint?'#ffe679':'#fff0cc')+'" stroke="'+(hint?'#b87626':'#cd9359')+'" stroke-width="2.8"')+
   path('M-20-5H0V-14L15-3','none','#fff8e9',2.2),ls),'class="'+(hint?'pulse':'')+'"')+
   rect(-37,-33,74,66,15,'transparent'),'class="btn" data-slide="'+[i,dr,dc].join(',')+'" role="button" aria-label="紙箱 '+(i+1)+' 往'+(dc===1?'右':dc===-1?'左':dr===1?'下':'上')+'" tabindex="0"');
 }
 el.innerHTML=h;
}
function sparkles(ids,full=false){
 const hearts=ids.map(i=>{
   const p=pos(level.cats[i]);
   return range(full?7:3,j=>{
     const x=p.c*S+69+Math.cos(j*4.8)*44,y=p.r*S+32+Math.sin(j*2)*19;
     return g(tr(x,y,.48+(j%3)*.19,j%2?-12:12),g('',use('heart','','fill="'+['#f4a399','#ffcf75','#eba48a','#f6bacc'][j%4]+'" stroke="#fff8e8" stroke-width="2"'),'class="fly" style="animation-delay:'+j*.12+'s"'));
   });
 }).join('');
 $('fx').innerHTML=hearts;
 clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>$('fx').innerHTML='',2650);
}
function showReward(){
 const {right,panelScale,portrait,half,W,H}=view;
 const stars=steps.length<=level.optimalMoves+1?3:steps.length<=level.optimalMoves+4?2:1;
 const body=pill(254,105)+range(3,i=>g(tr(-82+54*i,-2,.86),i<stars?icon('star'):use('star','','opacity=".22"')))+
   g(tr(83,0,.99),use('arrow','','fill="#875432" stroke="#784323" stroke-width="2.5"'));
 const where=portrait?tr(view.L+W*.67,450+half+(H/2-half)*.5,Math.min(W/511,(H/2-half)/128)):tr(right,450+H*.09,panelScale*.92);
 $('victory').innerHTML=g(where,g('',ui('next','再玩一局',body,254,105),'class="peek" id="reward"'));
 if(portrait){$('hud').lastElementChild.style.display='none';$('decor').style.visibility='hidden'}
}
function help(){
 helpOpen=true;
 const {W,H}=view,k=Math.min(W/760,H/660,1.1);
 const sample=g(tr(-95,0,.64),rect(-58,-58,116,116,11,'url(#b0)','#875938',3)+rect(-58,-58,116,116,11,'url(#ridge)')+tape(0,-58,0,25))+
   range(4,i=>g(tr(-95,0,1,i*90),use('arrow',tr(56,0,.52),'fill="#f8d98b" stroke="#986238" stroke-width="4"')));
 const boxCat=g(tr(92,0,.81),rect(-61,-61,122,122,10,'url(#b0)','#885e3b',3)+circle(0,0,48,'url(#hole)','#895e3b',2)+cat(0,true));
 const diagram=g(tr(0,-157),sample+use('arrow',tr(0,0,.65),'fill="#996239"')+boxCat);
 const instructions=['點紙箱看方向，再按箭頭或上下左右拖曳。','每次移動一格，讓每隻貓都從圓洞探頭。'];
 $('dialog').innerHTML=rect(0,0,1600,900,0,'#402812','none',0,'opacity=".44" data-act="close"')+
   g(tr(800,450,k),pill(714,615,44)+txt(0,-239,39,'紙箱圍貓咪')+
   g(tr(298,-249,.84),ui('close','關閉說明',pill(69,69)+icon('close')))+diagram+
   instructions.map((t,i)=>txt(0,-55+38*i,24,t)).join('')+
   path('M-290 9H290','none','#c29d71',2,'stroke-dasharray="5 6"')+
   [ ['hint','提示下一步'],['undo','退回一步'],['dice','換一局'],['reset','長按 0.8 秒重來'] ].map(([a,t],i)=>g(tr(-236+157*i,55),g(tr(0,0,1.12),icon(a))+txt(0,47,19,t))).join('')+
   txt(0,151,21,'點貓臉選難度，星星記錄完成的局數。')+
   CONFIG.modes.map((m,i)=>g(tr((i-1)*201,221),ui('mode'+i,m.name,
     rect(-91,-42,182,84,25,i===mode?'#e2b77a':'#fdf1d6','#b18b60',2)+g(tr(-49,-2,1.2),modeIcon(i))+
     txt(19,-3,23,m.name)+txt(19,24,16,m.cats+' 隻貓'),174,80))).join(''));
}
function closeHelp(){helpOpen=false;$('dialog').innerHTML=''}
// INPUT — all board distances use the inverse SVG screen matrix.
let finger=null,holdFrame=0,snapFrame=0,ringTimer=0;
function local(e,node){
 const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(node.getScreenCTM().inverse());
}
function pieceAt({x,y}){
 let best=Infinity,hit=null;
 pp.forEach((p,i)=>level.pieces[i].cells.forEach(([r,c])=>{
   const d=Math.max(Math.abs(x-(p.c+c+.5)*S),Math.abs(y-(p.r+r+.5)*S));
   if(d<=S/2+12&&d<best){best=d;hit=i}
 }));
 return hit;
}
function setRing(n,smooth=false){
 const ring=$('ring');if(!ring)return;
 ring.style.transition=smooth?'stroke-dashoffset .23s ease-out':'none';
 ring.setAttribute('stroke-dashoffset',208*(1-n));
}
function cancelHold(f){
 cancelAnimationFrame(holdFrame);clearTimeout(ringTimer);
 if(f&&f.act==='reset'&&!f.fired){
   if(performance.now()-f.started<220){setRing(.24);ringTimer=setTimeout(()=>setRing(0,true),120)}
   else setRing(0,true);
 }
}
function hold(f){
 clearTimeout(ringTimer);let ticks=-1;
 const next=()=>{
   if(f!==finger)return;
   const ratio=Math.min(1,(performance.now()-f.started)/CONFIG.hold);
   if(Math.floor(ratio*4)>ticks){ticks++;AUDIO.play('tick')}
   setRing(ratio);
   if(ratio>=1){f.fired=true;reset();ringTimer=setTimeout(()=>setRing(0,true),120)}
   else holdFrame=requestAnimationFrame(next);
 };next();
}
function down(e){
 if(finger||busy||e.button!==0||!e.isPrimary)return;
 e.preventDefault();AUDIO.unlock();
 const target=e.target.closest('[data-act],[data-slide],[data-cat],[data-piece]');
 if(helpOpen&&!$('dialog').contains(e.target))return;
 const start=local(e,$('grid')),act=target?.dataset.act;
 const kitty=target?.hasAttribute('data-cat')?+target.dataset.cat:null;
 const arrow=target?.dataset.slide;
 const piece=act||arrow||won?null:target?.hasAttribute('data-piece')?+target.dataset.piece:pieceAt(start);
 const f=finger={id:e.pointerId,start,target,act,kitty,piece,arrow,started:performance.now(),x:0,y:0,cancelled:false};
 svg.setPointerCapture(e.pointerId);
 if(target?.classList.contains('btn'))target.classList.add('pressed');
 if(act==='reset')hold(f);
}
function drag(e){
 const f=finger;if(!f||f.id!==e.pointerId||f.cancelled||f.fired)return;
 const q=local(e,$('grid')),dx=q.x-f.start.x,dy=q.y-f.start.y;
 if(f.piece===null){
   if(f.act==='reset'&&Math.hypot(dx,dy)>47){cancelHold(f);f.cancelled=true;f.target.classList.remove('pressed')}
   else if(f.act!=='reset'&&Math.hypot(dx,dy)>38)f.cancelled=true;
   return;
 }
 if(!f.axis&&Math.max(Math.abs(dx),Math.abs(dy))<10)return;
 if(!f.axis){
   f.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
   hint=null;selected=f.piece;$('arrows').innerHTML='';
   f.legal=ENGINE.getLegalMoves(level,pp).filter(m=>m.pieceId===f.piece);
 }
 const dist=f.axis==='x'?dx:dy,sign=Math.sign(dist);
 f.move=f.legal.find(m=>(f.axis==='x'?m.dc:m.dr)===sign);
 const offset=f.move?sign*Math.min(Math.abs(dist),S):0;
 f.x=f.axis==='x'?offset:0;f.y=f.axis==='y'?offset:0;
 f.dist=dist;
 if(!f.queued)f.queued=requestAnimationFrame(()=>{
   f.queued=0;if(finger!==f)return;
   shiftPiece(f.piece,f.x,f.y);
   const entering=f.move?catStatus(f.move.nextPositions):null,old=catStatus(pp);
   level.cats.forEach((_,i)=>{
     const cat=$('cat'+i);if(!cat)return;
     const fade=entering&&old[i]!==entering[i];
     cat.parentNode.style.opacity=fade?String(Math.max(.07,1-Math.hypot(f.x,f.y)/85)):'1';
   });
 });
}
function release(e,cancel=false){
 const f=finger;if(!f||f.id!==e.pointerId)return;
 if(!cancel&&f.id>=0)drag(e);
 if(!cancel&&!f.cancelled&&!f.fired&&f.act==='reset'&&performance.now()-f.started>=CONFIG.hold){
   f.fired=true;reset();
 }
 finger=null;cancelAnimationFrame(f.queued);cancelHold(f);
 f.target?.classList.remove('pressed');
 if(e.pointerId>=0&&svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
 if(f.axis){
   if(!cancel&&f.move&&Math.abs(f.dist)>=S*.24)slide(f.move,false,f.x,f.y);
   else{
     if(!cancel&&!f.move&&Math.abs(f.dist)>15)AUDIO.play('block');
     animate(f.piece,f.x,f.y,0,0,105,()=>{renderCats();choiceArrows()});
   }
   return;
 }
 if(cancel||f.cancelled||f.fired||f.act==='reset')return;
 if(f.act)action(f.act);
 else if(f.arrow)nudge(f.arrow);
 else if(f.kitty!==null){playCat(f.kitty);if(f.piece!==null)select(f.piece)}
 else if(!won)select(f.piece);
}
function select(i){
 hint=null;selected=selected===i?null:i;
 if(selected!==null&&!ENGINE.getLegalMoves(level,pp).some(m=>m.pieceId===i)){
   AUDIO.play('block');selected=null;
 }
 choiceArrows();
}
function nudge(data){
 const [pieceId,dr,dc]=data.split(',').map(Number);
 const move=ENGINE.getLegalMoves(level,pp).find(m=>ENGINE.same(m,{pieceId,dr,dc}));
 if(move&&!won)slide(move);
}
function bind(){
 svg.addEventListener('pointerdown',down);
 svg.addEventListener('pointermove',drag);
 svg.addEventListener('pointerup',e=>release(e));
 ['pointercancel','lostpointercapture'].forEach(k=>svg.addEventListener(k,e=>release(e,true)));
 svg.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('blur',()=>{if(finger)release({pointerId:finger.id},true)});
 window.addEventListener('resize',()=>{if(finger)release({pointerId:finger.id},true);layout()});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){if(helpOpen)closeHelp();else if(!busy&&!finger)select(null);return}
   if(busy||finger||e.repeat)return;
   const a=e.target.closest?.('[data-act],[data-slide]');
   if((e.key==='Enter'||e.key===' ')&&a&&(!helpOpen||$('dialog').contains(a))){
     e.preventDefault();AUDIO.unlock();
     if(a.dataset.act==='reset'){
       finger={act:'reset',started:performance.now(),target:a,id:-1};hold(finger);
     }else if(a.dataset.act)action(a.dataset.act);else nudge(a.dataset.slide);
   }
 });
 document.addEventListener('keyup',e=>{if(finger?.id===-1&&(e.key==='Enter'||e.key===' ')){cancelHold(finger);finger=null}});
}
// EASTER_EGGS
function replay(el,cls){
 if(!el)return;el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);
}
function playCat(i){
 const c=$('cat'+i);c?.classList.remove('peek');replay(c,'wiggle');AUDIO.play('purr');AUDIO.play('meow');
}
function findCats(){
 AUDIO.play('meow');const list=$('portraits');replay(list,'wiggle');
 const current=catStatus(pp);
 current.forEach((s,i)=>{
   if(s>=0)return;
   const portrait=$('portrait'+i),c=$('cat'+i);
   if(!portrait)return;
   portrait.classList.add('pulse');if(c)replay(c,'wiggle');
   if(s===-2){
     const n=level.cats[i],p=pos(n);
     $('fx').insertAdjacentHTML('beforeend',g(tr(p.c*S+69,p.r*S+69),g('',cat(i,false,true),'class="gleam" opacity=".7"'),'class="where"'));
   }
   setTimeout(()=>{portrait.classList.remove('pulse');$('fx').querySelectorAll('.where').forEach(el=>el.remove())},2050);
 });
}
// GAME
let level=INTRO,pp=INTRO.positions,steps=[],mode=1,wins=0,busy=false,won=false,helpOpen=false;
let selected=null,hint=null,fadeTimer;
const recent=new Set();
try{wins=Math.max(0,parseInt(KPBStorage('cats-in-boxes').get('catTrayWins'),10)||0)}catch{}
function start(l){
 level=l;pp=l.positions;steps=[];selected=null;hint=null;won=false;
 recent.add(canonical(l));if(recent.size>80)recent.delete(recent.values().next().value);
 $('fx').innerHTML='';$('victory').innerHTML='';$('decor').style.visibility='';
 renderPieces();layout();renderCats();choiceArrows();
}
function newRound(){
 const m=CONFIG.modes[mode],name=m.id;
 let l=null;
 for(let i=0;i<3&&!l;i++){
   const max=Math.max(m.min,m.max-(Math.random()<.46?1:0));
   l=ENGINE.generateValidatedLevel(name,m.min,max,(Math.random()*4294967296)>>>0,recent);
 }
 if(!l)l=PRESETS[name].find(x=>!recent.has(canonical(x)))||PRESETS[name].find(x=>canonical(x)!==canonical(level));
 start(l);AUDIO.play('slide');
}
function reset(){if(!busy){start(level);AUDIO.play('slide')}}
function animate(i,ax,ay,bx,by,ms,done){
 busy=true;const begin=performance.now();
 function frame(t){
   const f=Math.min(1,Math.max(0,(t-begin)/ms)),s=1-Math.pow(1-f,3);
   shiftPiece(i,ax+(bx-ax)*s,ay+(by-ay)*s);
   if(f<1)snapFrame=requestAnimationFrame(frame);
   else{busy=false;done()}
 }
 snapFrame=requestAnimationFrame(frame);
}
function slide(m,back=false,x=0,y=0){
 if(won||busy)return;
 const {pieceId:i,dr,dc,nextPositions}=m;
 const old=catStatus(pp),next=catStatus(nextPositions);
 selected=null;hint=null;$('arrows').innerHTML='';$('fx').innerHTML='';
 AUDIO.play('slide');
 old.forEach((s,j)=>{
   if(s!==next[j]&&$('cat'+j))$('cat'+j).setAttribute('class','tuck');
 });
 animate(i,x,y,dc*S,dr*S,Math.max(85,192-90*Math.hypot(x,y)/S),()=>{
   if(back)steps.pop();else steps.push({pieceId:i,dr,dc});
   pp=nextPositions;$('stepNum').textContent=steps.length;$('stepNum').setAttribute('font-size',steps.length<100?55:steps.length<1000?44:31);
   won=ENGINE.isSolved(level,pp);
   renderCats(old,won);choiceArrows();
   const happy=next.map((s,j)=>s>=0&&s!==old[j]?j:-1).filter(j=>j>=0);
   if(won){
     wins++;try{KPBStorage('cats-in-boxes').set('catTrayWins',String(wins))}catch{}
     $('scoreNum').textContent=String(wins).padStart(2,'0');$('scoreNum').setAttribute('font-size',wins<100?55:wins<1000?44:31);
     sparkles(level.cats.map((_,j)=>j),true);showReward();AUDIO.play('win');
   }else if(happy.length){sparkles(happy);AUDIO.play('meow')}
 });
}
function undo(){
 const last=steps[steps.length-1];
 if(!last||won){AUDIO.play('tick');return}
 const m=ENGINE.getLegalMoves(level,pp).find(m=>m.pieceId===last.pieceId&&m.dr===-last.dr&&m.dc===-last.dc);
 if(m)slide(m,true);
}
function action(name){
 if(name==='close'){closeHelp();return}
 if(name.startsWith('mode')){
   const n=+name.slice(-1);if(helpOpen)closeHelp();
   if(n!==mode){mode=n;newRound()}else AUDIO.play('tick');
   return;
 }
 if(helpOpen)return;
 switch(name){
 case 'list':findCats();break;
 case 'yarn':replay($('ball'),'roll');AUDIO.play('hint');break;
 case 'mouse':replay($('mouse'),'scurry');AUDIO.play('mouse');break;
 case 'step':case 'undo':undo();break;
 case 'hint':
   if(won){replay($('reward'),'wiggle');return}
   hint=ENGINE.solveBFS(level,pp,{maxDepth:80,maxVisited:60000}).nextMove;
   selected=hint?.pieceId??null;choiceArrows();AUDIO.play('hint');break;
 case 'help':AUDIO.play('tick');help();break;
 case 'sound':
   AUDIO.toggle();$('soundIcon').innerHTML=icon('sound');
   $('soundIcon').closest('.btn').setAttribute('aria-label',AUDIO.on?'關閉音效':'開啟音效');
   $('soundIcon').closest('.btn').querySelector('title').textContent=AUDIO.on?'關閉音效':'開啟音效';break;
 case 'score':case 'dice':case 'next':newRound();break;
 }
}
// SELF_CHECK — on every offline launch, validate the preset bank and replay its solutions.
function selfCheck(){
 let checked=0;
 function check(ok,label){console.assert(ok,label);if(!ok)throw Error(label)}
 for(const [name,min,max,count] of [['easy',1,3,8],['normal',3,5,5],['reference',3,6,10],['hard',5,8,6]]){
   const seen=new Set();
   for(let i=0;i<count;i++){
     const l=PRESETS[name][i]||ENGINE.generateValidatedLevel(name,min,max,2756+1357*i,seen);
     check(!!l,'generation '+name);
     const result=ENGINE.solveBFS(l,l.positions);
     check(!seen.has(canonical(l)),'unique');seen.add(canonical(l));
     check(ENGINE.validateState(l,l.positions).valid,'valid starting state');
     for(const {coverMask:a,holeMask:b} of ENGINE.masks(l,l.positions))check(!!b&&a!==b&&(a&b)===b,'strict subset');
     check(!result.alreadySolved&&result.solvable&&!result.hitLimit&&result.optimalMoves>=min&&result.optimalMoves<=max,'BFS shortest path');
     check(ENGINE.verifySolution(l,l.positions,result.solutionSteps).reachedTarget,'legal replay');
     l.optimalMoves=result.optimalMoves;PRESETS[name][i]=l;checked++;
   }
 }
 const near=INTRO.positions.slice();near[1]=pos(2);const bad=near.slice();bad[0]=pos(1);
 check(!ENGINE.validateState(INTRO,bad).valid,'reject overlap');
 check(!ENGINE.getLegalMoves(INTRO,near).some(m=>m.pieceId===0&&m.dc===1),'reject blocked slide');
 console.info('Cats & Boxes | PASS | '+checked+' verified layouts | collisions, masks, shortest paths and replays');
}
selfCheck();patterns();renderFrame();start(INTRO);bind();
