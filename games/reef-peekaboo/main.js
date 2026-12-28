'use strict';
// CONFIG
const MODES = [
 {name:'簡單',fixed:2,min:2,max:3,presets:8},
 {name:'普通',fixed:1,min:3,max:4,presets:9},
 {name:'困難',fixed:0,min:2,max:4,presets:10}
];
const TYPES = ['T','S','O','F','C','H'], NAMES=['海龜','海星','章魚','小魚','螃蟹','海馬'];
const pieceDefs = [
 {cells:[0,1,2,5],hole:1,color:'#EB6F57',light:'#fd8965',accent:'#c44940',flora:'#ffc6a3',name:'珊瑚紅'},
 {cells:[0,1,5,6],hole:6,color:'#E6B052',light:'#ffc868',accent:'#bf782c',flora:'#fff0a4',name:'琥珀黃'},
 {cells:[0,1,2,5],hole:2,color:'#E56B92',light:'#fa8ba1',accent:'#b5426a',flora:'#ffc6bb',name:'莓果粉'},
 {cells:[0,1,2,4],hole:0,color:'#2F848C',light:'#43afa8',accent:'#1a6774',flora:'#87d5c1',name:'孔雀綠'}
];
const CELL=155, FULL=65535, BX=490,BY=151, CENTER=800, R=55;
// PRESETS : initial seeds, followed by unrestricted live generation.
const PRESETS=MODES.map((mode,m)=>Array.from({length:mode.presets},(_,i)=>({seed:90271+1009*i+77773*m,iconic:i===4&&m===2})));
const BANK=[[],[],[]];
// ENGINE : geometry and puzzle logic have no DOM dependencies.
function mulberry32(seed){
 return ()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
}
function rotateCell(x,y,k){while(k-->0)[x,y]=[-y,x];return [x,y]}
function orientation(def,k){
 let pts=def.cells.map(n=>rotateCell(n%4,n>>2,k)),left=Math.min(...pts.map(q=>q[0])),top=Math.min(...pts.map(q=>q[1]));
 let cells=pts.map(([x,y])=>[x-left,y-top]);
 return {cells,ox:-left,oy:-top,w:1+Math.max(...cells.map(q=>q[0])),h:1+Math.max(...cells.map(q=>q[1]))};
}
function enumerateAllPlacements(defs){
 return defs.map((def,id)=>{
  const out=[],seen=new Set();
  for(let k=0;k<4;k++){
   const o=orientation(def,k);
   for(let y=0;y<=4-o.h;y++)for(let x=0;x<=4-o.w;x++){
    let coverMask=0,holeMask=0;
    o.cells.forEach(([dx,dy],i)=>{let bit=1<<((y+dy)*4+x+dx);coverMask|=bit;if(def.cells[i]===def.hole)holeMask|=bit});
    const key=coverMask+','+holeMask;
    if(seen.has(key))continue;
    seen.add(key);out.push({id,k,x,y,coverMask,holeMask,ax:x+o.ox,ay:y+o.oy});
   }
  }
  return out;
 });
}
const placements=enumerateAllPlacements(pieceDefs);
function precomputeAllValidTilings(){
 const result=[],path=[];
 function walk(id,mask,visibleMask){
  if(id===4){if(mask===FULL)result.push({pieces:path.slice(),visibleMask,coverMask:mask});return}
  for(const p of placements[id])if(!(mask&p.coverMask)){
   path[id]=p;walk(id+1,mask|p.coverMask,visibleMask|p.holeMask);
  }
 }
 walk(0,0,0);return result;
}
const startCache=performance.now(),tilings=precomputeAllValidTilings(),cacheTime=performance.now()-startCache;
function evaluateTargetCounts(board,visibleMask){
 const counts={};
 for(let i=0;i<16;i++)if((visibleMask>>i&1)&&board[i])counts[board[i]]=(counts[board[i]]||0)+1;
 return counts;
}
function signature(c){return Object.keys(c).filter(k=>c[k]).sort().map(k=>k+c[k]).join('')}
function same(a,b){return !!a&&!!b&&a.coverMask===b.coverMask&&a.holeMask===b.holeMask}
function solvePuzzle(level){
 const goal=signature(level.targetCounts);
 const solutions=tilings.filter(t=>(level.fixedPieces||[]).every(p=>same(p,t.pieces[p.id]))&&signature(evaluateTargetCounts(level.board,t.visibleMask))===goal);
 return {solutionCount:solutions.length,solutions,firstSolution:solutions[0]};
}
function keyFor(level){return level.board.map(v=>v||'-').join('')+'/'+signature(level.targetCounts)}
function generateUniqueLevel(mode,seed,existingKeys=new Set(),iconic=false){
 const cfg=MODES[mode],rand=mulberry32(seed),pick=a=>a[Math.floor(rand()*a.length)];
 function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 for(;;){
  let tile=pick(tilings),holes=shuffled(Array.from({length:16},(_,i)=>i).filter(i=>tile.visibleMask>>i&1));
  let targetSize=cfg.min+Math.floor(rand()*(1+cfg.max-cfg.min)),kinds=shuffled(TYPES);
  let wanted=iconic?['T','T','S']:mode===0?[kinds[0],kinds[1],kinds[0]].slice(0,targetSize):Array.from({length:targetSize},(_,i)=>i<2?kinds[i]:pick(kinds.slice(0,3)));
  let board=shuffled([...TYPES,...TYPES,...shuffled(TYPES).slice(0,4)]);
  holes.forEach((n,i)=>board[n]=wanted[i]||null);
  const fixedPieces=shuffled(tile.pieces).slice(0,cfg.fixed);
  if(fixedPieces.length&&fixedPieces.filter(p=>board[Math.log2(p.holeMask)]).length===wanted.length)continue;
  const targetCounts=evaluateTargetCounts(board,tile.visibleMask);
  let level={mode,board,targetCounts,fixedPieces,seed};
  if(existingKeys.has(keyFor(level)))continue;
  const result=solvePuzzle(level);
  if(result.solutionCount===1){level.solution=result.firstSolution;return level}
 }
}
function buildPresets(){
 PRESETS.forEach((seeds,m)=>{
  const used=new Set();
  for(let {seed,iconic} of seeds){const level=generateUniqueLevel(m,seed,used,iconic);BANK[m].push(level);used.add(keyFor(level))}
 });
}
buildPresets();
const starter={mode:0,board:["F","O","T","H","H","C","F","T","O","F","C","S",null,"F","O","S"],targetCounts:{T:2,S:1},fixedPieces:tilings[4].pieces.slice(0,2)};
starter.solution=solvePuzzle(starter).firstSolution;BANK[0][0]=starter;

// AUDIO : short synthesized effects, no audio assets.
const sound=(()=>{
 let ctx,master,enabled=true;
 function unlock(){
  try{
   if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);master.gain.value=enabled?.52:0}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
 }
 function tone(hz,end,dur,amp,delay=0,type='sine'){
  if(!enabled||!ctx||!master)return;
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur*.82);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.025);
 }
 function play(what){
  if(what==='win'||what==='hint'){
   (what==='win'?[523,784,988,880,1319]:[790,1185]).forEach((v,i)=>{tone(v,v,.49,.27,.125*i);tone(v*2,v*2,.22,.065,.125*i)});
   return;
  }
  const bank={lift:[295,645,.2,.26],drop:[390,905,.23,.34],turn:[830,510,.1,.25],back:[500,156,.34,.24],pop:[820,1720,.16,.18],tap:[520,890,.18,.21],tick:[760,680,.07,.13],splash:[310,720,.29,.19]};
  tone(...bank[what]);
 }
 return {unlock,play,get on(){return enabled},toggle(){enabled=!enabled;if(master)master.gain.value=enabled?.52:0;play('tap')}};
})();
// RENDERER
const $=id=>document.getElementById(id),sea=$('sea');
const node=(tag,attrs={},parent)=>{
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 if(parent)parent.append(el);return el;
};
const use=(id,x=0,y=0,s=1,more='')=>'<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+s+')" '+more+'/>';
const group=(x,y,html,attr='')=>'<g transform="translate('+x+' '+y+')" '+attr+'>'+html+'</g>';
const rect=(x,y,w,h,r,fill,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+attr+'/>';
const dot=(x,y,r,c,attr='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+attr+'/>';
const label=(x,y,str,size,extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" '+extra+'>'+str+'</text>';
const action=(id,name)=>'role="button" tabindex="0" data-act="'+id+'" aria-label="'+name+'"';
const iconStroke='fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const icons={
 sound:'<path d="M-20 -7H-13L-3 -16Q1 -20 1 -15V15Q1 20 -3 16L-13 7H-20Q-23 7 -23 4V-4Q-23 -7 -20 -7"/><path d="M8 -9Q16 0 8 9M15 -16Q29 0 15 16" '+iconStroke+'/>',
 mute:'<path d="M-20 -7H-13L-3 -16Q1 -20 1 -15V15Q1 20 -3 16L-13 7H-20Z"/><path d="M9 -6L21 6M9 6L21 -6" '+iconStroke+'/>',
 hint:'<path d="M-7 10C-7 4 -14 2 -14 -7A14 14 0 0 1 14 -7C14 2 7 4 7 10Z"/><path d="M-6 15H6M-3 21H3M-23 -6H-20M23 -6H20M-18 -21L-15 -18M15 -18L18 -21" '+iconStroke+' stroke-width="3"/>',
 reset:'<path d="M-16 1A17 17 0 1 0 1 -16H-6" '+iconStroke+'/><path d="M-15 -16L-1 -26V-6Z"/>',
 help:'<path d="M-10 -10C-10 -23 12 -23 11 -10C11 -1 0 -3 0 6" '+iconStroke+' style="stroke-width:6"/>'+dot(0,17,3.8,'currentColor'),
 roll:'<g transform="rotate(14)">'+rect(-17,-17,34,34,7,'currentColor')+[-9,9].map(x=>[-9,9].map(y=>dot(x,y,3,'#fffaec')).join('')).join('')+dot(0,0,3,'#fffaec')+'</g>',
 turn:'<path d="M14 7A16 16 0 1 1 13 -9" '+iconStroke+' style="stroke-width:4.5"/><path d="M4 -8L19 -3 20 -19Z"/>',
 next:'<path d="M-16 0H14M1 -14L16 0 1 14" '+iconStroke+' style="stroke-width:7"/>',
 lock:rect(-10,-1,20,15,4,'currentColor')+'<path d="M-6 -1V-6A6 6 0 0 1 6 -6V0" '+iconStroke+' style="stroke-width:4"/>'
};
const DIFFS=['easy','normal','hard'];
const store=KPBStorage('reef-peekaboo');
function readMode(){try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}return 0}
function persistMode(){try{store.set('diff',DIFFS[state.mode])}catch{}}
let state={mode:readMode(),stars:0,level:null,pieces:[],won:false,seen:new Set(),serial:0},drag=null,holding=null;
let layout={};
function kelp(x,y,s,col,flip=1){
 let a='';
 for(let i=-2;i<=2;i++)a+='<g transform="translate('+i*10+' 0) rotate('+(i*11)+') scale('+(i%2?-1:1)+' '+(.82+.3*Math.cos(i*1.55))+')"><g class="leaf" style="animation-delay:'+i*.76+'s">'+use('weed',0,0,1,'fill="'+col[i+2]+'"')+'</g></g>';
 return group(x,y,'<g transform="scale('+s*flip+' '+s+')"><g class="wig">'+a+'</g></g>','data-fun="plant"');
}
function coral(x,y,s,col,flip=1){return group(x,y,'<g transform="scale('+s*flip+' '+s+')" color="'+col+'"><g class="wig">'+use('twig')+'</g></g>','data-fun="plant"')}
function fan(x,y,s,color){
 let sprigs='';
 for(let i=0;i<5;i++){
  const py=-28-i*28;
  for(const f of [-1,1])sprigs+='<g transform="translate(0 '+py+') rotate('+f*(28+i*3)+')"><path d="M0 0Q0 -28 0 -35M0 -11Q-22 -14 -24 -31M0 -11Q22 -14 24 -31M0 -11Q-10 -16 -13 -36M0 -11Q10 -16 13 -36"/></g>';
 }
 return group(x,y,'<g transform="scale('+s+') rotate(10)"><g class="wig" stroke="'+color+'" fill="none" stroke-width="3.7" stroke-linecap="round"><path d="M0 0V-165"/>'+sprigs+'</g></g>','data-fun="plant"');
}
function sponge(x,y,s,a,b){
 let str='';
 for(let [dx,k,h] of [[-18,-29,61],[17,24,67],[0,-5,89]]){
  str+='<g transform="translate('+dx+' 0) rotate('+k+')"><rect x="-15" y="-'+h+'" width="30" height="'+(h+9)+'" rx="13" fill="'+a+'"/><ellipse cy="-'+(h-7)+'" rx="14.5" ry="8" fill="'+a+'"/><ellipse cy="-'+(h-7)+'" rx="10" ry="5.5" fill="'+b+'"/>'+dot(-7,23-h,3,'#fff','opacity=".2"')+'</g>';
 }
 return group(x,y,'<g transform="scale('+s+')"><g class="wig">'+str+'</g></g>','data-fun="plant"');
}
function scene(){
 const {w,h}=layout;
 let s=rect(0,0,1600,900,0,'url(#ocean)')+'<ellipse cx="814" cy="30" rx="910" ry="730" fill="url(#sun)"/>';
 s+='<path d="M408 0H510L44 780H-30ZM564 0H876L472 820H95ZM1000 0H1168L1590 783H1370ZM1218 0H1259L1596 562H1522Z" fill="url(#ray)"/>';
 s+='<path fill="#a8f5e8" opacity=".095" d="M270 27Q385 0 457 21T710 18Q700 32 530 40T271 27M928 36Q1002 18 1126 35T1348 26Q1280 69 1173 58T928 36"/>';
 s+='<path fill="#177788" opacity=".29" d="M0 228C174 199 249 451 552 433S1098 607 1288 422S1480 324 1600 361V900H0Z"/><path fill="#176273" opacity=".57" d="M0 478C139 413 247 641 443 607S801 752 1145 619S1430 660 1600 460V900H0Z"/>';
 s+='<g transform="scale('+(1600/w)+' '+(900/h)+')">';
 for(let [x,y,k] of [[w*.84,h*.39,1],[w*.18,h*.14,-.6],[w*.91,h*.49,.59]]){
  s+=group(x,y,'<g transform="scale('+k+' '+Math.abs(k)+')" opacity=".27" fill="#0d6072"><g class="school" style="animation:swim 10s alternate infinite ease-in-out">'+[[0,0,1],[56,-27,.77],[52,20,.65],[-46,34,.61],[116,0,.51]].map(v=>use('schoolfish',...v)).join('')+'</g></g>');
 }
 const green=['#4a9b83','#72b175','#9acc76','#70ad70','#428f79'],blue=['#1b7078','#25858a','#388f8a','#257d80','#196773'];
 s+=kelp(24,h-161,1.6,blue)+kelp(w-25,h-189,1.75,blue,-1)+kelp(w-175,h-100,1.3,blue);
 s+='<path fill="#154e5b" d="M0 '+(h-270)+'Q70 '+(h-244)+' 122 '+(h-142)+'T432 '+(h-29)+'L'+(w-500)+' '+h+'Q'+(w-420)+' '+(h-115)+' '+(w-260)+' '+(h-100)+'T'+w+' '+(h-298)+'V'+h+'H0Z"/>';
 s+=kelp(70,h-70,1.48,green)+kelp(w-90,h-68,1.8,green,-1)+fan(w-248,h-69,1.18,'#eb9878')+coral(w-340,h-10,1.62,'#398b92',-1)+coral(w-40,h-9,1.3,'#21868c')+coral(415,h+8,1.5,'#32878a')+coral(129,h-17,1.06,'#feb17f')+coral(18,h-36,1.2,'#4aa4a0');
 s+='<path fill="#103f4a" d="M0 '+(h-109)+'Q102 '+(h-90)+' 185 '+(h-43)+'T388 '+h+'H0ZM'+w+' '+(h-120)+'Q'+(w-96)+' '+(h-133)+' '+(w-195)+' '+(h-55)+'T'+(w-485)+' '+h+'H'+w+'Z"/>';
 s+=sponge(w-126,h-62,1.03,'#419da0','#1e606b')+sponge(w-306,h-31,1.02,'#f38a6c','#a84c53')+sponge(248,h-22,.72,'#d77fa3','#984d78');
 for(const [x,y,r] of [[31,49,8],[63,55,12],[104,26,6],[w-62,47,10],[w-39,60,6],[w-152,24,12]])s+='<ellipse cx="'+x+'" cy="'+(h-y)+'" rx="'+r+'" ry="'+r*.56+'" fill="#2a6970"/>';
 const bubbles=[[.077,.39,1.05],[.047,.46,.62],[.064,.51,.33],[.085,.31,.29],[.913,.318,1.1],[.93,.267,.53],[.89,.36,.4],[.797,.6,1],[.823,.55,.41],[.781,.71,.62],[.732,.24,.38],[.218,.91,.45],[.391,.954,.6],[.569,.97,.39],[.75,.84,.32],[.68,.146,.48]];
 bubbles.forEach(([x,y,r],i)=>{s+=group(x*w,y*h,'<g class="drift" style="animation-duration:'+(9+i%5)+'s;animation-delay:-'+((i*3.11+5)%10)+'s"><g data-fun="bubble">'+dot(0,0,21,'transparent')+use('orb',0,0,r)+'</g></g>')});
 $('world').setAttribute('transform','translate('+(800-w/2)+' '+(450-h/2)+') scale('+(w/1600)+' '+(h/900)+')');
 $('world').innerHTML=s+'</g>';
}
function resize(){
 if(drag)cancelDrag();
 const ar=innerWidth/innerHeight, portrait=ar<1.03;
 const w=Math.min(1600,900*ar),h=Math.min(900,1600/ar);
 let scale=Math.min(h/(portrait?1190:880),w/(portrait?748:1010)),u=w/scale,v=h/scale;
 const boardShift=portrait?0:Math.max(0,(1420-u)*.36);
 const tx=portrait?800:Math.max(800-u/2+151-boardShift,282);
 layout={w,h,scale,u,v,portrait,tx,ty:portrait?925:461,hudY:portrait?60:450-v/2+68};
 const shift=portrait?450-592*scale:450-450*scale;
 $('play').setAttribute('transform','translate('+(800-(800-boardShift)*scale)+' '+shift+') scale('+scale+')');
 layout.cx=800-boardShift;
 scene();drawFrame();renderHUD();renderDock();drawCard();
 if(state.level){for(let p of state.pieces){stopMove(p);paint(p,pose(p))}if(state.won)winButton()}
 if(!$('help').hasAttribute('hidden'))showHelp();
}
function drawFrame(){
 let f=rect(471,132,658,658,35,'#F5EFE0','class="shadow"')+rect(BX,BY,620,620,19,'url(#board)');
 for(let i=1;i<4;i++)f+='<path d="M'+(BX+i*CELL)+' '+BY+'v620M'+BX+' '+(BY+i*CELL)+'h620" stroke="#fff" stroke-opacity=".14" stroke-width="3"/>';
 $('frame').innerHTML=f;
}
function cellXY(i){return [BX+(i%4+.5)*CELL,BY+((i>>2)+.5)*CELL]}
function drawAnimals(){
 $('animals').innerHTML=state.level.board.map((code,i)=>{
 const [x,y]=cellXY(i);
 return group(x,y,code?'<g id="a'+i+'" class="idle" style="animation-delay:-'+(i*.37)+'s">'+use(code,0,0,.92)+'</g>'+dot(0,0,55,'transparent'):use('orb',-8,9,.5)+use('orb',10,-12,.27),code?'data-animal="'+i+'"':'');
 }).join('');
}
function button(x,y,id,name,icon,r=34){
 return group(x,y,dot(0,0,r+12,'transparent')+'<g class="press">'+dot(0,0,r,'url(#cream)','class="shadow"')+icons[icon]+'</g>',action(id,name));
}
function renderHUD(){
 let {cx,u,hudY:y,portrait}=layout,l=cx-u/2+40,r=cx+u/2-40;
 let left=group(0,0,rect(-12,-46,168,92,44,'transparent')+'<g class="press">'+rect(0,-34,144,68,34,'url(#cream)','class="shadow"')+use('gold',37,-1,.88)+label(96,14,String(state.stars).padStart(2,'0'),40,'textLength="'+(state.stars>99?66:54)+'" lengthAdjust="spacingAndGlyphs"')+'</g>',action('pick','已完成 '+state.stars+' 題，換一題'));
 let toggle=rect(0,-34,168,68,34,'url(#cream)','class="shadow"')+label(84,10,MODES[state.mode].name,28);
 left+=group(166,0,rect(-12,-46,192,92,44,'transparent')+'<g class="press">'+toggle+'</g>',action('diff','目前難度'+MODES[state.mode].name+'，點一下選擇難度'))+button(430,0,'new','隨機換題','roll');
 let right=button(-306,0,'sound',sound.on?'關閉音效':'開啟音效',sound.on?'sound':'mute')+button(-216,0,'hint','提示，放好一片','hint')+button(-126,0,'reset','按住 0.8 秒重新開始','reset')+button(-36,0,'help','玩法說明','help')+
 group(-126,0,'<circle id="progress" r="30" transform="rotate(-90)" fill="none" stroke="#ffad33" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="no"/>');
 let z=Math.min(1,(u-79)/900);
 $('hud').innerHTML=group(l,y,'<g transform="scale('+z+')" color="#184f59">'+left+'</g>')+group(r,y,'<g transform="scale('+z+')" color="#184f59">'+right+'</g>');
}

function drawCard(){
 if(!state.level)return;
 const {tx,portrait}=layout,items=TYPES.filter(c=>state.level.targetCounts[c]),n=items.length;
 const width=portrait?636:203,height=portrait?106:191,x=portrait?800:tx,y=portrait?862:233;
 let card=rect(-width/2-12,-height/2-12,width+24,height+24,26,'transparent');
 if(!portrait)card+=rect(-118,-77,190,180,21,'#e9c8a1','transform="rotate(-9)" class="shadow"');
 card+=rect(-width/2,-height/2,width,height,22,'url(#cream)','class="shadow"');
 items.forEach((code,i)=>{
  let s=portrait?1:n===3?.75:1,dx=portrait?(i-(n-1)/2)*188:0,dy=portrait?0:(i-(n-1)/2)*(n===3?58:82);
  card+=group(dx,dy,'<g transform="scale('+s+')">'+dot(-39,0,34,'#efe3c9')+use(code,-39,0,.55)+label(41,13,'× '+state.level.targetCounts[code],38)+'</g>','data-clue="'+code+'"');
 });
 $('clue').innerHTML=group(x,y,'<g id="cardFace">'+card+'</g>',action('clue',items.map(c=>NAMES[TYPES.indexOf(c)]+' '+state.level.targetCounts[c]+' 隻').join('，')));
}
function freeTiles(){return state.pieces.filter(p=>!p.at)}
function renderDock(){
 const {portrait,tx}=layout,free=freeTiles(),n=free.length;
 let bg=portrait?rect(459,937,682,221,27,'#efe5cf','class="shadow"')+rect(470,948,660,199,19,'url(#sand)'):
 rect(tx-125,345,250,440,31,'#efe5cf','class="shadow"')+rect(tx-114,356,228,418,22,'url(#sand)')+rect(tx-54,315,108,49,14,'#ead2b0','filter="url(#soft)"');
 if(!n){
  let center=portrait?[800,1048]:[tx,555];
  bg+=group(...center,use('twig',0,65,1.35,'color="#b88857" opacity=".27"')+use('orb',40,-58,.64)+use('orb',10,-78,.34));
  if(!state.won)bg+=group(center[0],center[1]+65,dot(0,0,43,'transparent')+dot(0,0,32,'#fff6e4')+icons.hint,action('hint','提示')+' color="#215565"');
 }
 free.forEach((p,i)=>{
  let o=orientation(pieceDefs[p.id],p.k);
  let midX,midY,unit,btnX,btnY;
  if(portrait){
   let step=Math.min(290,655/n);
   midX=800+(i-(n-1)/2)*step;midY=1029;unit=Math.min(67,(step-21)/o.w,136/o.h);btnX=midX;btnY=1120;
  }else{
   let step=414/n;
   midX=tx-21;midY=565+(i-(n-1)/2)*step;unit=Math.min(84,161/o.w,(step-15)/o.h);
   btnX=tx+86;btnY=midY;
   if(i)bg+=rect(tx-86,midY-step/2-1,172,2,1,'#c99666','opacity=".36"');
  }
  p.slot={x:midX,y:midY,s:unit/CELL,a:p.k*90};
  bg+=group(btnX,btnY,dot(0,0,34,'transparent')+'<g class="press">'+dot(0,0,22,'#fff3d8','opacity=".86"')+'<g transform="scale(.74)" fill="#487479" color="#487479">'+icons.turn+'</g></g>',action('turn'+p.id,'旋轉'+pieceDefs[p.id].name+'拼片'));
 });
 $('dock').innerHTML=bg;
}
// Follow the boundary edges and round convex and concave corners.
function outline(def){
 const edges=new Map(),set=new Set(def.cells);
 function edge(x,y,u,v){edges.set(x+','+y,[u,v])}
 for(const c of def.cells){
  let x=c%4,y=c>>2;
  if(!set.has(c-4))edge(x,y,x+1,y);
  if(!set.has(c+1))edge(x+1,y,x+1,y+1);
  if(!set.has(c+4))edge(x+1,y+1,x,y+1);
  if(!set.has(c-1))edge(x,y+1,x,y);
 }
 let all=[],v=[0,0];
 do{all.push(v);v=edges.get(v.join(','))}while(v[0]||v[1]);
 const get=(a,i)=>a[(i+a.length)%a.length],dir=(p,q)=>[Math.sign(q[0]-p[0]),Math.sign(q[1]-p[1])];
 let corners=all.filter((p,i)=>{const a=get(all,i-1),b=get(all,i+1);return a[0]!==b[0]&&a[1]!==b[1]});
 return corners.map((p,i)=>{
  const [a,b]=dir(get(corners,i-1),p),[c,d]=dir(p,get(corners,i+1)),inset=2.5;
  let x=(p[0]-1.5)*CELL-(b+d)*inset,y=(p[1]-1)*CELL+(a+c)*inset,r=18;
  return (i?'L':'M')+(x-a*r)+' '+(y-b*r)+'Q'+x+' '+y+' '+(x+c*r)+' '+(y+d*r);
 }).join('')+'Z';
}
function localCell(c){return [(c%4-1)*CELL,((c>>2)-.5)*CELL]}
function buildArt(){
 let defs='';
 pieceDefs.forEach((d,i)=>{
  const [x,y]=localCell(d.hole),shape=outline(d)+' M'+(x+R)+' '+y+'a'+R+' '+R+' 0 1 0 -110 0a55 55 0 1 0 110 0Z';
  defs+='<linearGradient id="paint'+i+'" x2=".15" y2="1"><stop stop-color="'+d.light+'"/><stop offset="1" stop-color="'+d.color+'"/></linearGradient><path id="form'+i+'" d="'+shape+'" fill-rule="evenodd" clip-rule="evenodd"/><clipPath id="clip'+i+'"><path d="'+shape+'" clip-rule="evenodd"/></clipPath>';
  let botanical='',n=0;
  for(const c of d.cells){
   let [px,py]=localCell(c);
   if(c===d.hole){
    botanical+=group(px,py,dot(55,-52,7,d.flora,'opacity=".58"')+dot(40,-64,4,d.flora,'opacity=".5"')+dot(-60,45,5,d.accent,'opacity=".54"'));continue;
   }
   let b='';
   if(n===0||n===2){
    b+='<path d="M-77 54Q-52 11 -17 46T77 59Q49 85 3 77T-77 54Z" fill="'+d.accent+'" opacity=".38"/>';
    b+=use('twig',n===0?-20:16,66,n===0?1.28:1.07,'color="'+d.accent+'" opacity=".66"');
    b+=use('twig',n===0?38:-39,82,.75,'color="'+d.flora+'" opacity=".73"');
   }else{
    b+='<g transform="translate(28 55)" color="'+d.accent+'" opacity=".55" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="10"><path d="M0 0Q-31 -27 -28 -58M0 0Q-39 -15 -47 -36M0 0Q-9 -40 -5 -70M0 0Q17 -37 16 -56M0 0Q46 -26 42 -44"/></g>';
   }
   b+=dot(41,-47,9,d.accent,'opacity=".56"')+dot(57,-26,5,d.accent,'opacity=".54"')+dot(15,-57,4,d.accent,'opacity=".46"')+dot(-51,-25,6,d.flora,'opacity=".45"')+dot(-45,-43,4,d.flora,'opacity=".52"');
   botanical+=group(px,py,b);n++;
  }
  defs+='<g id="art'+i+'"><use href="#form'+i+'" fill="url(#paint'+i+')"/><g clip-path="url(#clip'+i+')" class="no">'+botanical+'</g></g>';
 });
 $('defs').insertAdjacentHTML('beforeend',defs);
}
function createPieces(){
 $('tiles').innerHTML='';
 state.pieces.forEach(p=>{
  let d=pieceDefs[p.id],el=node('g',{'data-piece':p.id,'aria-label':d.name+'拼片'+(p.fixed?'，已固定':''),tabindex:p.fixed?-1:0,role:'button'},$('tiles'));
  p.el=el;
  const [x,y]=localCell(d.hole);
  el.innerHTML='<use class="hit" href="#form'+p.id+'" fill="transparent" stroke="transparent" stroke-width="26" pointer-events="all"/><g class="surface"><use href="#art'+p.id+'" filter="url(#soft)"/></g>'+dot(x,y,R,'transparent','data-hole="'+p.id+'"')+
  (p.fixed?group(x-48,y+49,dot(0,0,15,'#fff6dd','opacity=".84"')+'<g transform="rotate('+(-90*p.k)+') scale(.68)" color="'+d.accent+'">'+icons.lock+'</g>','class="no"'):'');
  if(p.fixed)el.style.cursor='default';
  paint(p,pose(p));
 });
 $('preview').innerHTML=pieceDefs.map((_,i)=>'<use href="#form'+i+'" id="ghost'+i+'" opacity=".46" visibility="hidden"/>').join('');
}
function atPose(p){
 const o=orientation(pieceDefs[p.id],p.k);
 return {x:BX+(p.x+o.w/2)*CELL,y:BY+(p.y+o.h/2)*CELL,a:p.k*90,s:1};
}
function pose(p){return p.at?atPose(p.at):p.slot}
function matrix(q){return 'translate('+q.x+' '+q.y+') rotate('+q.a+') scale('+q.s+')'}
function paint(p,q){
 p.view=q;p.el.setAttribute('transform',matrix(q));
 p.el.firstElementChild.setAttribute('stroke-width',26/Math.max(.12,q.s));
}
function stopMove(p){if(p.frame)cancelAnimationFrame(p.frame);p.frame=null}
function animate(p,ms=275){
 stopMove(p);
 const src=p.view,dst=pose(p),t0=performance.now();
 if(!src||!dst)return;
 const angle=((dst.a-src.a+900)%360)-180;
 function step(now){
  let t=Math.min(1,Math.max(0,(now-t0)/ms)),f=1-Math.pow(1-t,3)*(1-2.1*t);
  const mix=k=>src[k]+(dst[k]-src[k])*f;
  paint(p,{x:mix('x'),y:mix('y'),a:src.a+angle*f,s:mix('s')});
  if(t<1)p.frame=requestAnimationFrame(step);else{paint(p,dst);p.frame=null}
 }
 p.frame=requestAnimationFrame(step);
}
function refresh(p,ms){
 renderDock();for(let other of state.pieces)if(other===p||!other.at)animate(other,ms);
}
function ripple(x,y,r=54,color='#fff5a6'){
 const g=node('g',{transform:'translate('+x+' '+y+')'},$('effects'));
 node('circle',{r,fill:'none',stroke:color,'stroke-width':7,class:'twinkle'},g);
 setTimeout(()=>g.remove(),980);
}
function burst(x,y,n=7,big=false){
 for(let i=0;i<n;i++){
  let g=node('g',{transform:'translate('+(x+(Math.random()-.5)*(big?620:55))+' '+(y+(Math.random()-.5)*(big?465:26))+')'},$('effects'));
  let s=node('g',{class:'fx',style:'--dx:'+(Math.random()*94-47)+'px;--dy:-'+(big?135+Math.random()*250:48+Math.random()*86)+'px;animation-delay:'+Math.random()*(big?.84:.2)+'s'},g);
  s.innerHTML=use(i%3?'orb':'shine',0,0,(big?.44:.26)+Math.random()*(big?1:.55));setTimeout(()=>g.remove(),2400);
 }
}
function showHelp(){
 const g=$('help');g.removeAttribute('hidden');
 const {cx,u,v,portrait}=layout,cy=portrait?595:450;
 const rows=[
 ['拖曳珊瑚拼片','把拼片拖到棋盤上，拼滿 16 格。','有小鎖的拼片已經固定。'],
 ['輕點就能旋轉','每點一下，拼片就會向右轉 90 度。','也可以按托盤裡的旋轉按鈕。'],
 ['找出卡片上的動物','圓洞裡的動物和數量要跟卡片一樣。','其他動物都要藏好，空洞沒關係。'],
 ['想再試一次嗎？','按住重來鍵 0.8 秒，就能重玩這題。','燈泡幫你放一片，骰子換新題。']
 ];
 const pics=['<g transform="translate(-25 0) scale(.17)">'+use('art0')+'</g><g transform="translate(43 0)">'+rect(-26,-26,52,52,7,'#367f87')+'<path d="M17 -24V24M-17 -24V24M0 -24V24M-25 0H25M-25 -16H25M-25 16H25" stroke="#fff" opacity=".4"/></g>',
 '<g transform="translate(-25 0) rotate(90) scale(.17)">'+use('art3')+'</g>'+group(33,0,icons.turn),dot(-26,0,35,'#e97864')+dot(-26,0,27,'#215969')+use('T',-26,0,.42)+label(37,11,'× 2',29),dot(0,0,34,'none','stroke="#f7b344" stroke-width="6" stroke-dasharray="164 80"')+icons.reset];
 let panel=rect(-343,-392,686,784,38,'url(#cream)','class="shadow"')+label(0,-319,'海底礁石躲貓貓',37);
 rows.forEach(([a,b,c],i)=>{panel+=group(0,-229+i*139,group(-235,0,pics[i],'color="#26767e"')+label(-142,-29,a,25,'style="text-anchor:start"')+label(-142,7,b,21,'style="text-anchor:start;font-weight:550"')+label(-142,38,c,21,'style="text-anchor:start;font-weight:550"'))});
 panel+=group(0,284,[0,1,2].map(i=>group((i-1)*174,0,use('gold',-47,0,.58)+label(8,8,MODES[i].name,22)+label(54,8,'×'+(i+1),19))).join(''))+label(0,348,'完成就能收集星星，隨時都能換難度。',21);
 panel+=group(288,-339,dot(0,0,42,'transparent')+dot(0,0,26,'#e0ece3')+'<path d="M-9 -9L9 9M-9 9L9 -9" '+iconStroke+'/>',action('close','關閉說明')+' color="#24656c"');
 g.innerHTML=rect(-5000,-5000,10000,10000,0,'#072d3c','opacity=".67" data-act="close"')+group(cx,cy,'<g class="popin">'+panel+'</g>');
 g.querySelector('[role=button]').focus({preventScroll:true});
}


// INPUT
function point(e){
 const q=sea.createSVGPoint();q.x=e.clientX;q.y=e.clientY;
 const s=q.matrixTransform(sea.getScreenCTM().inverse());
 return s.matrixTransform($('play').transform.baseVal.consolidate().matrix.inverse());
}
function occupied(except){return state.pieces.reduce((m,p)=>m|(p!==except&&p.at?p.at.coverMask:0),0)}
function turn(p){
 if(p.fixed||state.won)return;
 p.k=(p.k+1)%4;
 if(p.at){
  const old=atPose(p.at),busy=occupied(p);
  const options=placements[p.id].filter(a=>a.k===p.k&&!(busy&a.coverMask)).map(a=>{const q=atPose(a);return {a,d:Math.hypot(q.x-old.x,q.y-old.y)}}).sort((a,b)=>a.d-b.d);
  p.at=options.length&&options[0].d<CELL*1.18?options[0].a:null;
 }
 $('tiles').append(p.el);sound.play('turn');refresh(p,260);checkWin();
}
function startDrag(e,p){
 const pt=point(e),v=p.view;
 if(state.won||p.fixed){
  if(e.target.hasAttribute('data-hole'))tickle(Math.log2(p.at.holeMask));
  else if(p.fixed)ripple(...cellXY(Math.log2(p.at.holeMask)),58);
  return;
 }
 stopMove(p);
 drag={p,pointer:e.pointerId,start:pt,pt,started:false,hole:e.target.hasAttribute('data-hole'),
 dx:(pt.x-v.x)/v.s,dy:(pt.y-v.y)/v.s,frame:0,candidate:null};
 sea.setPointerCapture(e.pointerId);
}
function moveDrag(e){
 if(!drag||e.pointerId!==drag.pointer)return;
 let d=drag;d.pt=point(e);
 if(!d.started&&Math.hypot(d.pt.x-d.start.x,d.pt.y-d.start.y)>=8){
  d.started=true;d.p.el.classList.add('held');$('tiles').append(d.p.el);sound.play('lift');
 }
 if(!d.frame&&d.started)d.frame=requestAnimationFrame(updateDrag);
}
function updateDrag(){
 const d=drag;if(!d)return;
 d.frame=0;
 const {p,pt}=d,o=orientation(pieceDefs[p.id],p.k);
 const reach=Math.min(1,Math.max(0,layout.portrait?(1000-pt.y)/222:(pt.x-layout.tx-62)/139));
 const s=p.at?1:p.slot.s+(1-p.slot.s)*reach;
 const x=pt.x-d.dx*s,y=pt.y-d.dy*s;
 paint(p,{x,y,a:p.k*90,s});
 const cx=Math.round((x-BX)/CELL-o.w/2),cy=Math.round((y-BY)/CELL-o.h/2);
 let candidate=placements[p.id].find(a=>a.k===p.k&&a.x===cx&&a.y===cy);
 if(s<.92||pt.x<BX-25||pt.y<BY-25||pt.x>BX+645||pt.y>BY+645)candidate=null;
 const ghost=$('ghost'+p.id);
 if(candidate){
  const legal=!(occupied(p)&candidate.coverMask);
  ghost.setAttribute('visibility','visible');ghost.setAttribute('transform',matrix(atPose(candidate)));
  ghost.setAttribute('fill',legal?'#c1fff3':'#ff947b');
  ghost.setAttribute('stroke',legal?'#b5fff0':'#ffd3b8');ghost.setAttribute('stroke-width',8);
  d.candidate=legal?candidate:null;
 }else{ghost.setAttribute('visibility','hidden');d.candidate=null}
}
function endDrag(e,cancel=false){
 if(!drag||(e&&e.pointerId!==drag.pointer))return;
 const d=drag,p=d.p;
 if(e&&!cancel)moveDrag(e);
 cancelAnimationFrame(d.frame);
 if(d.started&&!cancel)updateDrag();
 drag=null;p.el.classList.remove('held');
 $('ghost'+p.id).setAttribute('visibility','hidden');
 if(sea.hasPointerCapture(d.pointer))sea.releasePointerCapture(d.pointer);
 if(cancel){animate(p);return}
 if(!d.started){
  if(d.hole&&p.at&&state.level.board[Math.log2(p.at.holeMask)]){tickle(Math.log2(p.at.holeMask));animate(p)}
  else turn(p);
  return;
 }
 if(d.candidate){
  p.at=d.candidate;sound.play('drop');refresh(p,185);checkWin();
 }else{
  let dock=layout.portrait?d.pt.y>=930&&d.pt.y<1165&&Math.abs(d.pt.x-800)<345:Math.abs(d.pt.x-layout.tx)<130&&d.pt.y>345&&d.pt.y<795;
  if(dock&&p.at){p.at=null;refresh(p,285)}else animate(p,310);
  sound.play('back');
 }
}
function cancelDrag(){endDrag(null,true)}
function beginHold(id){
 if(holding)return;
 let ring=$('progress');ring.getAnimations().forEach(a=>a.cancel());
 holding={id,t:performance.now(),tick:-1,ring};
 function step(now){
  if(!holding)return;
  const h=holding,f=Math.min(1,(now-h.t)/800);
  h.ring.setAttribute('stroke-dashoffset',1-f);
  if(Math.floor(f*4)>h.tick){h.tick=Math.floor(f*4);sound.play('tick')}
  if(f>=1){holding=null;loadLevel(state.level,true);sound.play('splash');return}
  h.frame=requestAnimationFrame(step);
 }
 holding.frame=requestAnimationFrame(step);
}
function endHold(id){
 if(!holding||holding.id!==id)return;
 const h=holding;holding=null;cancelAnimationFrame(h.frame);
 const f=(performance.now()-h.t)/800;
 if(f>=1){loadLevel(state.level,true);sound.play('splash');return}
 h.ring.setAttribute('stroke-dashoffset',1);
 h.ring.animate([{strokeDashoffset:String(1-Math.max(.24,f))},{strokeDashoffset:'1'}],{duration:300,easing:'ease-out'});
}
function act(id,target){
 if(id==='close'){$('help').setAttribute('hidden','');sound.play('tap');return}
 if(id==='sound'){sound.toggle();renderHUD();return}
 if(id==='hint'){hint();return}
 if(id==='clue'){showClue(target);return}
 if(id.startsWith('turn')){turn(state.pieces[+id.slice(-1)]);return}
 if(id==='reset')return;
 sound.play('tap');
 if(id==='new')newPuzzle(state.mode);
 if(id==='pick'){
  const fresh=BANK[state.mode].find(q=>!state.seen.has(keyFor(q)));
  if(fresh)loadLevel(fresh);else newPuzzle(state.mode);
 }
 if(id==='diff'){window.KPBDiffPicker?.open();return}
 if(id==='help')showHelp();
}
sea.addEventListener('pointerdown',e=>{
 if(drag||holding||e.button!==0||!e.isPrimary)return;
 e.preventDefault();sound.unlock();
 const t=e.target,b=t.closest('[data-act]'),piece=t.closest('[data-piece]'),a=t.closest('[data-animal]'),fun=t.closest('[data-fun]');
 if(b){
  if(b.dataset.act==='reset'){sea.setPointerCapture(e.pointerId);beginHold(e.pointerId)}
  else act(b.dataset.act,t);
 }else if(piece)startDrag(e,state.pieces[+piece.dataset.piece]);
 else if(a)tickle(+a.dataset.animal);
 else if(fun)playWith(fun,e);
});
sea.addEventListener('pointermove',moveDrag);
sea.addEventListener('pointerup',e=>{endDrag(e);endHold(e.pointerId)});
for(const name of ['pointercancel','lostpointercapture'])sea.addEventListener(name,e=>{endDrag(e,true);endHold(e.pointerId)});
window.addEventListener('blur',()=>{cancelDrag();if(holding)endHold(holding.id)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('help').setAttribute('hidden','');cancelDrag();return}
 if(drag||holding||e.repeat||!['Enter',' '].includes(e.key))return;
 let b=e.target.closest('[data-act]'),p=e.target.closest('[data-piece]');
 if(!$('help').hasAttribute('hidden')&&!$('help').contains(e.target))return;
 e.preventDefault();sound.unlock();
 if(b){if(b.dataset.act==='reset')beginHold('key');else act(b.dataset.act,b)}
 else if(p)turn(state.pieces[+p.dataset.piece]);
});
window.addEventListener('keyup',()=>endHold('key'));
sea.addEventListener('contextmenu',e=>e.preventDefault());
// EASTER_EGGS
function wiggle(el){
 if(el)el.animate([{transform:'rotate(0)'},{transform:'rotate(13deg)'},{transform:'rotate(-10deg)'},{transform:'rotate(6deg)'},{transform:'rotate(0)'}],{duration:670,easing:'ease-in-out'});
}
function tickle(i){if(!$('a'+i))return;wiggle($('a'+i));burst(...cellXY(i),5);sound.play('pop')}
function playWith(el,e){
 if(el.dataset.fun==='plant'){wiggle(el.querySelector('.wig'));sound.play('splash')}
 else{
  const p=point(e);burst(p.x,p.y,4);sound.play('pop');
  el.animate([{transform:'scale(1)'},{transform:'scale(1.45)',opacity:0,offset:.13},{transform:'scale(.1)',opacity:0,offset:.8},{transform:'scale(1)',opacity:1}],{duration:1190});
 }
}
function showClue(target){
 const code=target.closest('[data-clue]')?.dataset.clue;
 $('cardFace').animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],{duration:430});
 let shown=0;
 for(const p of state.pieces){
  if(!p.at)continue;
  let i=Math.log2(p.at.holeMask),c=state.level.board[i];
  if(c&&state.level.targetCounts[c]&&(!code||c===code)){ripple(...cellXY(i));wiggle($('a'+i));shown++}
 }
 if(!shown)state.level.board.forEach((c,i)=>{if(c&&(!code||code===c)&&state.level.targetCounts[c]&&!(occupied()>>i&1))ripple(...cellXY(i))});
 sound.play('tap');
}
// GAME
function loadLevel(level,retry=false){
 for(let p of state.pieces)stopMove(p);
 state.mode=level.mode;state.level=level;state.won=false;state.serial++;
 if(!retry)state.scored=false;
 state.seen.add(keyFor(level));
 $('effects').innerHTML=$('next').innerHTML='';
 state.pieces=pieceDefs.map((def,id)=>{
  let at=level.fixedPieces.find(p=>p.id===id)||null;
  return {id,at,fixed:!!at,k:at?at.k:level.mode===0?level.solution.pieces[id].k:0};
 });
 renderDock();drawCard();drawAnimals();createPieces();renderHUD();
}
function setDiff(key){
 const i=DIFFS.indexOf(key);
 if(i>=0&&i!==state.mode){newPuzzle(i);persistMode()}
}
function newPuzzle(mode){
 const seed=Math.floor(Math.random()*4294967296);
 let level=generateUniqueLevel(mode,seed,state.seen);
 loadLevel(level);
}
function hint(){
 if(state.won){burst(800,515,25,true);return}
 const answer=state.level.solution.pieces,miss=state.pieces.filter(p=>!same(p.at,answer[p.id]));
 const p=miss.find(t=>!(occupied(t)&answer[t.id].coverMask))||miss.find(t=>t.at)||miss[0];
 if(!p)return;
 const goal=answer[p.id];
 for(const other of miss)if(other!==p&&other.at&&(other.at.coverMask&goal.coverMask))other.at=null;
 p.at=goal;p.k=goal.k;
 $('tiles').append(p.el);refresh(p,475);sound.play('hint');
 const serial=state.serial;
 setTimeout(()=>{if(serial===state.serial&&p.at===goal){ripple(...cellXY(Math.log2(goal.holeMask)));burst(...cellXY(Math.log2(goal.holeMask)),6)}},410);
 checkWin();
}
function winButton(){
 const {portrait,tx}=layout;
 const x=portrait?800:tx,y=portrait?1049:557;
 $('next').innerHTML=group(x,y,'<g class="popin">'+rect(-111,-57,222,114,53,'transparent')+rect(-100,-43,200,86,43,'url(#cream)','class="shadow"')+[-1,0,1].map(i=>use('gold',-29+i*35,i?5:-5,i?.64:.94)).join('')+group(62,0,icons.next,'color="#1f6670"')+'</g>',action('new','完成，再玩一題'));
}
function checkWin(){
 let mask=0,holes=0;
 for(let p of state.pieces){
  if(!p.at||p.at.coverMask&mask)return;
  mask|=p.at.coverMask;holes|=p.at.holeMask;
 }
 if(mask!==FULL)return;
 if(signature(evaluateTargetCounts(state.level.board,holes))!==signature(state.level.targetCounts)){
  for(let p of state.pieces)if(!same(p.at,state.level.solution.pieces[p.id]))ripple(...cellXY(Math.log2(p.at.holeMask)),53,'#ffe8bc');
  return;
 }
 state.won=true;renderDock();
 if(!state.scored){state.stars++;state.scored=true;saveStars()}
 renderHUD();const serial=state.serial;
 setTimeout(()=>{
  if(state.serial!==serial)return;
  sound.play('win');burst(800,524,55,true);winButton();
  for(let i=0;i<16;i++)if((holes>>i&1)&&$('a'+i)){$('a'+i).setAttribute('class','winner');ripple(...cellXY(i))}
 },350);
}
function saveStars(){try{KPBStorage('reef-peekaboo').set('reef-peek-stars',String(state.stars))}catch{}}
function readStars(){try{state.stars=Math.max(0,parseInt(KPBStorage('reef-peekaboo').get('reef-peek-stars'),10)||0)}catch{}}
// SELF_CHECK
function SELF_CHECK(){
 let checks=0;
 function verify(ok,name){console.assert(ok,name);if(!ok)throw Error(name);checks++}
 for(const ps of placements)for(let p of ps){
  verify((p.holeMask&p.coverMask)===p.holeMask&&p.holeMask!==p.coverMask&&p.holeMask!==0,'hole subset');
  verify(p.coverMask.toString(2).replace(/0/g,'').length===4,'four cells');
 }
 verify(tilings.length>0,'tilings');
 for(let t of tilings){
  let m=0;
  for(let p of t.pieces){verify(!(m&p.coverMask),'overlap');m|=p.coverMask}
  verify(m===FULL&&t.coverMask===FULL,'exact cover');
 }
 for(let bank of BANK){
  let seen=new Set();
  for(let level of bank){
   verify(solvePuzzle(level).solutionCount===1,'unique solution');
   verify(!seen.has(keyFor(level)),'distinct puzzle');seen.add(keyFor(level));
  }
 }
 verify(signature(BANK[2][4].targetCounts)==='S1T2','turtle challenge');
 let test=Array(16).fill(null);test[0]='T';test[1]='S';test[2]='C';
 verify(signature(evaluateTargetCounts(test,7))!==signature({T:1,S:1})&&evaluateTargetCounts(test,7).C===1,'extra animal');
 let altered={...starter,board:starter.board.slice(),fixedPieces:starter.solution.pieces};
 altered.board[12]='C';verify(solvePuzzle(altered).solutionCount===0,'reject extra');
 console.info('SELF_CHECK PASS | '+checks+' checks | '+tilings.length+' tilings in '+cacheTime.toFixed(2)+' ms | '+BANK.flat().length+' unique presets');
}
SELF_CHECK();readStars();buildArt();resize();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[state.mode],setDiff});
if(state.mode===0)loadLevel(starter);else newPuzzle(state.mode);
window.addEventListener('resize',resize);
