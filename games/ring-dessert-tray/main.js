'use strict';
// CONFIG — offsets relative to a pivot. Only quarter turns are used.
const CONFIG={
  modes:{easy:{locks:3,stars:1},normal:{locks:2,stars:2},hard:{locks:1,stars:3}},
  colors:[
    ['#EB6378','#D4485E','#ff98a1','#ae334f','#fa5666'],
    ['#F4C94E','#DFA92E','#ffe887','#c58726','#ffe553'],
    ['#8A63C7','#6E48AD','#b08aea','#5c3d91','#8061c6'],
    ['#5EB36A','#459250','#97da93','#317a51','#a8cd56'],
    ['#EE8A4B','#D66D2E','#ffb56b','#b5572a','#ff9c35']
  ],
  recipes:['133 231 332 233 13','333 332 232 131 13','333 231 133 132 23',
           '132 331 333 132 23','132 232 133 333 13','233 331 231 233 13',
           '132 133 332 133 23','333 231 132 233 13'],
  get pieces(){return this.shapes[0]},
  shapes:[]
};
CONFIG.shapes=CONFIG.recipes.map(recipe=>recipe.split(' ').map((a,i)=>[...a].map((v,j)=>{
    const type=Number(v);
    let [dr,dc]=[[0,1],[0,0],i===3?[0,-1]:[1,0]][j];
    return {dr,dc,type}
  })));
const PRESETS={easy:[],normal:[],hard:[]};
function createEngine(pieces){
 const {modes}=CONFIG;
 function rotate(n,turn){
   let {dr,dc,type}=n;for(let i=0;i<turn;i++) [dr,dc]=[dc,-dr];
   return {dr,dc,type}
 }
 function enumeratePlacements(pieceDefs){
   return pieceDefs.map((shape,pieceId)=>{
     const found=new Map();
     for(let rot=0;rot<4;rot++){
       const offsets=shape.map(n=>rotate(n,rot));
       for(let r0=0;r0<3;r0++)for(let c0=0;c0<4;c0++){
         let mask=0,cells=0;
         const nodes=offsets.map(n=>({...n,r:r0+n.dr,c:c0+n.dc}));
         if(nodes.some(n=>n.r<0||n.r>=3||n.c<0||n.c>=4))continue;
         for(const {r,c,type} of nodes){
           const idx=r*4+c;mask|=type<<(idx*2);cells|=1<<idx;
         }
         if(!found.has(mask))found.set(mask,{pieceId,mask,rot,r0,c0,nodes,cells});
       }
     }
     return [...found.values()];
   })
 }
 const placements=enumeratePlacements(pieces);
 const canPlacePiece=(boardMask,pieceMask)=>(boardMask & pieceMask)===0;
 function countSharedLinks(list){
   let rings=0,beads=0;
   for(const p of list)if(p)for(const {r,c,type} of p.nodes){
     if(type===1)rings|=1<<(4*r+c);
     if(type===2)beads|=1<<(4*r+c);
   }
   return pop(rings&beads)
 }
 function pop(n){let x=0;while(n){x++;n&=n-1}return x}
 function mulberry32(a){return ()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
 function shuffle(arr,rng){let copy=arr.slice();for(let i=copy.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[copy[j],copy[i]]=[copy[i],copy[j]]}return copy}
 function solveBoard(fixedPlacements,maxSolutions=2,rng=null){
   const stack=Array(5).fill(null),solutions=[],none={solutionCount:0,solutions};
   let board=0,used=0;
   for(const f of fixedPlacements){
     const p=placements[f?.pieceId]?.find(p=>p.mask===f.mask);
     if(!p||stack[p.pieceId]||!canPlacePiece(board,p.mask))return none;
     stack[p.pieceId]=p;board|=p.mask;used|=p.cells;
   }
   const open=placements.map((a,i)=>stack[i]?null:a.filter(p=>canPlacePiece(board,p.mask))).filter(Boolean).sort((a,b)=>a.length-b.length);
   const choices=rng?open.map(a=>shuffle(a,rng)):open;
   let left=[0];for(let i=0;i<choices.length;i++)left.push(left[i]+(choices[i][0]?.nodes.length||0));
   function walk(d,m,u){
     if(d===choices.length){
       if(u===4095&&countSharedLinks(stack)===2)solutions.push(stack.slice());
       return
     }
     for(const p of choices[d]){
       if(m&p.mask)continue;
       let next=u|p.cells;
       if(pop(next)+left[choices.length]-left[d+1]<12)continue;
       stack[p.pieceId]=p;
       walk(d+1,m|p.mask,next);
       if(solutions.length>=maxSolutions)return
     }
   }
   if(maxSolutions>0)walk(0,board,used);
   return {solutionCount:solutions.length,solutions}
 }
 function validateLevel(level){
   const errors=[];let mask=0;
   let fixed=level?.fixedPlacements;
   if(!Array.isArray(fixed))return {valid:false,errors:['Missing placements']};
   for(let f of fixed){
     if(!f||!placements[f.pieceId]?.some(p=>p.mask===f.mask)){errors.push('Invalid placement');continue}
     if(mask&f.mask)errors.push('Collision');
     mask|=f.mask;
   }
   if(!errors.length&&!solveBoard(fixed,2).solutionCount)errors.push('No solution');
   return {valid:!errors.length,errors}
 }
 const keyOf=a=>a.map(p=>p.pieceId+'-'+p.mask).sort().join('/');
 function subsets(n,start=0,a=[]){
   if(!n)return [a];let out=[];
   for(let j=start;j<=5-n;j++)out.push(...subsets(n-1,j+1,a.concat(j)));
   return out
 }
 function generateUniqueLevel(mode,seed,existingKeys=new Set()){
   mode=mode.toLowerCase();const rng=mulberry32(seed),sets=shuffle(subsets(modes[mode].locks),rng);
   const seen=new Set();
   for(const solution of solveBoard([],Infinity,rng).solutions){
     for(const ids of sets){
       const fixedPlacements=ids.map(i=>solution[i]),key=keyOf(fixedPlacements);
       if(seen.has(key)||existingKeys.has(key))continue;
       seen.add(key);
       if(solveBoard(fixedPlacements).solutionCount===1)
         return {mode,seed,key,fixedPlacements,solution}
     }
   }
   return null
 }
 return {placements,rotate,canPlacePiece,enumeratePlacements,countSharedLinks,solveBoard,validateLevel,generateUniqueLevel,shuffle,mulberry32,keyOf};
}
const engines=CONFIG.shapes.map(createEngine);
const ENGINE=engines[0];
let active=ENGINE,shapes=CONFIG.pieces,recipeIndex=0,portrait=false;
// AUDIO — short, original bell and candy effects, activated by a gesture.
const AUDIO=(()=>{
 let ctx,on=true;
 function unlock(){
   if(!on)return;
   try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch{}
 }
 function note(hz,len=.4,vol=.08,delay=0,end=hz){
   if(!on||!ctx)return;
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.64);
   g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);
   g.gain.exponentialRampToValueAtTime(.00001,t+len);
   o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+len+.02)
 }
 function bell(hz,t=0,l=.72,v=.09){note(hz,l,v,t);note(2.01*hz,l*.77,v*.27,t);note(3.98*hz,.19,v*.1,t)}
 function play(id){
   switch(id){
    case 'win':[523.25,659.25,783.99,1174.66,1046.5].forEach((h,i)=>bell(h,i*.126,.96,.084));break;
    case 'link':bell(784);bell(1175,.08);break;
    case 'cup':bell(1100);bell(1458,.092,.78,.04);break;
    case 'sugar':bell(1396);bell(1760,.08);bell(2093,.17);break;
    case 'tick':note(584,.087,.064,0,387);note(985,.066,.016);break;
    case 'bump':note(216,.25,.08,0,103);break;
    case 'pop':note(400,.17,.091,0,810);bell(988,.045,.33,.04);break;
    default:bell(880,0,.36,.055)
   }
 }
 return {unlock,play,toggle(){on=!on;unlock();play('pop');return on},get on(){return on}}
})();
// RENDERER — all artwork, hit areas and effects are local vector shapes.
const $=id=>document.getElementById(id),svg=$('game'),ns=svg.namespaceURI;
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const T=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')';
const g=(tr,html,attr='')=>'<g transform="'+tr+'" '+attr+'>'+html+'</g>';
const use=(id,x=0,y=0,k=1,more='')=>'<use href="#'+id+'" transform="'+T(x,y,k)+'" '+more+'/>';
const circle=(x,y,r,fill,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>';
const rect=(x,y,w,h,r,f,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+more+'/>';
const line=(d,c,w,attr='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+attr+'/>';
const path=(d,f,more='')=>'<path d="'+d+'" fill="'+f+'" '+more+'/>';
const label=(x,y,txt,size,c='#855f40',w=700)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-weight="'+w+'" font-size="'+size+'" fill="'+c+'">'+txt+'</text>';
const btn=(id,name)=>'id="'+id+'" role="button" tabindex="0" aria-label="'+name+'"';
const grad=(id,colors,radial=false)=>(radial?'<radialGradient cx=".34" cy=".24" r=".77"':'<linearGradient x2=".3" y2="1"')+' id="'+id+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+(radial?'</radialGradient>':'</linearGradient>');
const S=174,X=646,Y=319,CX=X+1.5*S,CY=Y+S;
const at=(r,c)=>({x:X+c*S,y:Y+r*S});
const nodesOf=(i,rot)=>shapes[i].map(n=>active.rotate(n,rot));
const DIFFS=['easy','normal','hard'], DIFF_NAMES={easy:'簡單',normal:'普通',hard:'困難'};
const store=window.KPBStorage('ring-dessert-tray');
function readMode(){try{const v=store.get('diff');if(DIFFS.includes(v))return v}catch{}return 'easy'}
function persistMode(){try{store.set('diff',mode)}catch{}}
let mode=readMode(),level,placed,locked,rots,colors,historyList,won=false,total=0,drag=null,hold=null;
let parts=[],homes=[],tweens=[],recent={easy:[],normal:[],hard:[]},rounds=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function artDefs(){
 $('lemon').innerHTML=circle(0,3,32,'#984b27','opacity=".48"')+circle(0,0,31,'#ffcf52')+circle(0,0,28,'#fff3b9')+each(8,i=>g('rotate('+i*45+')',path('M2-5L2-22Q2-26 6-24Q13-23 16-19Q18-17 15-15L5-5Q2-2 2-5',i%2?'#fdc646':'#ffda5a')));
 $('dust').innerHTML=[[679,68,1],[710,92,.46],[722,49,.42],[434,817,.85],[474,850,.45],[390,863,.43],[1409,538,.56],[1435,558,1.1],[1459,535,.4],[1439,235,.65],[1404,302,.5],[1500,198,.9],[87,47,.7],[54,71,.4],[847,105,.4]].map(([x,y,k],i)=>use('spark',x,y,k,'class="tw" style="animation-delay:-'+(i%6)*.47+'s"')).join('');
 $('defs').insertAdjacentHTML('beforeend',CONFIG.colors.map(([a,b,h,d,j],i)=>{
  const icon=[
   path('M-17-8C-17-25 19-25 18-7Q15 11 3 19Q0 21-4 18Q-15 10-17-8','#ff7981')+path('M-12-13Q-7-18-3-16L-1-23L3-17L12-16L7-12L12-8L2-10L-3-6L-5-11L-13-9','#ffce94')+each(5,k=>circle([-8,1,9,-4,4][k],[-2,1,-2,7,10][k],1.55,'#ffe5ae')),
   path('M-20 11C-16 4-21-4-10-14Q-1-21 9-18L16-21L17-14Q23 12 0 17L-10 16L-18 19Z','#fff16a')+line('M-11-2Q-8-11 2-12','#fffbc1',4),
   path('M-2-9Q4-16 9-13L7-6L13-2L6 2L4 10L-3 6L-11 9L-10 0L-16-5L-7-7L-6-15Z','#513e94'),
   path('M-14 14Q-21-13 16-18Q21 15-10 16Z','#dded7c')+line('M-15 17L8-8','#83b753',3.2),
   circle(0,0,19,'#ffdf90')+each(6,k=>g('rotate('+k*60+')',path('M2-4L2-16Q9-16 13-9L3-2Z','#ff9d39')))
  ][i];
  const gloss=line('M-52-6A53 53 0 0 1-7-53','#fff9ee',6.2,'opacity=".46"')+circle(3,-53,3,'#fff9ee','opacity=".47"')+line('M50 13Q45 36 22 47','#fff',4.4,'opacity=".23"');
  const bead=circle(1,3,28,d)+circle(0,0,27,'url(#j'+i+')')+circle(0,-1,24,'none','stroke="'+h+'" stroke-width="1.8"')+line('M-18-5Q-16-16-6-18','#fff',6,'opacity=".65"')+circle(-2,-19,2.5,'#fff','opacity=".77"');
  const full=circle(0,4,64,d)+circle(0,1,64,b)+circle(0,-2,62,'url(#f'+i+')')+gloss+circle(0,1,35,b)+circle(0,2,31,'#ffdfab')+bead+icon;
  const arc='M34 34 A48 48 0 1 1 34 -34';
  const ring=g('translate(2 7)',line(arc,'#967354',34,'opacity=".18"'))+g('translate(0 4)',line(arc,d,32))+line(arc,b,33)+g('translate(0 -2)',line(arc,'url(#f'+i+')',30));
  const rim=line('M-52-5A53 53 0 0 1-7-54','#fff8f2',6.3,'opacity=".51"')+line('M-15 36Q9 46 28 29','#fffaeb',4.5,'opacity=".38"')+circle(29,-42,3,'#fff8f2','opacity=".57"');
  return grad('f'+i,[h,a,a,b])+grad('j'+i,[h,j,b],true)+[ring,bead,full,rim].map((v,k)=>'<g id="n'+i+'_'+(k+1)+'">'+v+'</g>').join('')
 }).join(''))
}
function trayArt(){
 const outline='M-270-330H270Q415-330 415-186V-175C415-133 447-150 447-104V104C447 150 415 133 415 175V186Q415 330 270 330H-270Q-415 330-415 186V175C-415 133-447 150-447 104V-104C-447-150-415-133-415-175V-186Q-415-330-270-330Z';
 const band=(len,y,n)=>g(T(0,y),each(n,i=>g('translate('+((i-(n-1)/2)*len/n)+' 0) scale('+len/n/100+' 1)',use('orn')))+each(n+1,i=>circle((i-n/2)*len/n,0,4.5,'#d7bf9d')));
 const end=g(T(0,-293),each(2,i=>g('scale('+(i?-1:1)+' 1)',line('M279-19Q397-16 397 113','#d8c5a5',3)+line('M265 3Q375 4 375 115','#d8c5a5',3)+path('M326 1L354 7L353 35L326 29Z','#e3cda9')+rect(331,9,16,16,2,'#fff7df'))));
 let plate=g(T(14,21),path(outline,'#052b30','opacity=".42"'))+g(T(0,6),path(outline,'#d9c4a5'))+path(outline,'url(#milk)','stroke="#fff9e9" stroke-width="6"')+g('scale(.971 .963)',line(outline,'#dac6a8',3.5))+rect(-373,-289,746,578,105,'url(#edge)')+rect(-368,-281,736,566,102,'url(#ivory)')+rect(-379,-295,758,590,113,'none','stroke="#fffdf0" stroke-width="4"');
 plate+=g('translate(0 -3)',band(540,-300,5))+band(540,306,5)+end+g('scale(1 -1)',end)+each(2,i=>g('rotate('+(90+i*180)+')',band(343,390,4)+path('M-35 389L0 425L35 389L0 372Z','#f9efdb')+path('M-17 392L0 409L17 392L0 375Z','#ddc5a4')+path('M-10 392L0 402L10 392L0 382Z','#fffaec')));
 let wells='';
 for(let i=0;i<12;i++){
   const r=i>>2,c=i%4,{x,y}=at(r,c);
   const dash='stroke-dasharray="1 9"';
   if(c<3)wells+=line('M'+x+' '+y+'h174','#d8c8ae',4,dash);
   if(r<2)wells+=line('M'+x+' '+y+'v174','#d8c8ae',4,dash);
   if(r<2&&c<3)wells+=g(T(x+87,y+87),use('spark',0,0,.72,'color="#e1d1b6"')+circle(-21,0,2.6,'#e1d1b6')+circle(21,0,2.6,'#e1d1b6'));
 }
 for(let i=0;i<12;i++){
   const {x,y}=at(i>>2,i%4);
   wells+=g(T(x,y),circle(0,3,76,'#fffcf1')+circle(-1,-1,75,'#cdbb9e')+circle(1,2,74,'url(#cavity)')+circle(3,5,71,'#ecdfc9','opacity=".58"'))
 }
 $('tray').innerHTML=g(T(CX,CY),plate,'color="#dec9a8"')+wells;
}
function panel(x,y,w,h){
 return rect(x+9,y+13,w,h,34,'#062d34','opacity=".42"')+rect(x,y+4,w,h,34,'#d9c5a7')+rect(x,y,w,h,34,'url(#milk)" stroke="#fff9ec" stroke-width="5')
}
function stars(n,step=25,k=.5){return each(n,j=>use('star',(j-(n-1)/2)*step,0,k))}
function sideArt(){
 let out=panel(75,73,330,322)+rect(89,87,302,225,22,'url(#edge)')+rect(92,91,296,218,19,'url(#ivory)')+rect(182,38,116,57,16,'#d6bf9e')+rect(182,32,116,57,16,'url(#milk)" stroke="#fff7e7" stroke-width="3')+use('star',211,59,.72)+'<g id="score"></g><g id="mini"></g>'+g('',rect(75,26,330,287,18,'transparent'),btn('target','看看固定的甜點'));
 out+=rect(88,320,304,63,31,'#dfd1b7')+rect(89,323,302,60,30,'#e9dcc4')+g(T(240,352),rect(-120,-41,240,82,28,'transparent')+'<g class="press">'+rect(-108,-26,216,56,27,'#ba9f74')+rect(-108,-28,216,55,27,'#fffaf0')+'<g id="diffName"></g></g>',btn('diff','選擇難度'));
 out='<g id="topcard">'+out+'</g><g id="bottomcard">';
 out+=panel(75,426,330,403)+rect(87,438,306,380,26,'url(#edge)')+rect(91,445,300,371,24,'#f1e6d2')+'<g id="slots"></g>';
 $('side').innerHTML=out+'</g>'
}
function hudArt(){
 const audio='<path d="M-21-8H-12L1-20Q4-22 4-17V17Q4 22 1 20L-12 8H-21Q-23 8-23 5V-5Q-23-8-21-8" fill="currentColor"/><g id="wave">'+line('M11-9Q20 0 11 9M18-16Q34 0 18 16','currentColor',4.5)+'</g><g id="mute" class="none">'+line('M12-8L26 8M12 8L26-8','currentColor',4.5)+'</g>';
 const icons=[
 ['mix','隨機換題','#e3d7f5','#76599d',g('rotate(-14)',rect(-18,-18,36,36,9,'currentColor')+[-11,0,11].map(x=>circle(x,x,3.6,'#efe4ff')+(x?circle(x,-x,3.6,'#efe4ff'):'')).join(''))],
 ['audio','音效','#bce2de','#34696f',audio],
 ['hint','提示一塊','#ffe095','#a46e2f',line('M-8 10C-8 1-16 1-16-8A16 16 0 1 1 16-8C16 1 8 1 8 10ZM-6 17H6M-2 23H2','currentColor',4.2)+line('M0 8V-1L-5-6M0-1L5-6','currentColor',3)],
 ['undo','復原','#cde5bf','#4e7952',line('M-19-7H5Q21-7 21 6Q21 19 7 19H-2M-7-19L-20-7L-7 5','currentColor',5.8)],
 ['reset','長按 0.8 秒重來','#ffbeb5','#aa5e4a',use('turn',0,2,1.21)],
 ['info','怎麼玩','#f8eddb','#8e6b4c',line('M-12-10Q-11-21 1-21C16-21 17-7 8-2Q0 3 0 8','currentColor',6)+circle(0,20,3.8,'currentColor')]];
 $('hud').innerHTML=icons.map(([id,name,bg,fg,ico],i)=>g(T(986+102*i,76),circle(0,0,51,'transparent')+'<g class="press">'+circle(5,8,38,'#092f35','opacity=".48"')+circle(0,3,38,fg)+circle(0,0,38,bg)+line('M-31-12Q-23-32-3-33','#fff',3,'opacity=".4"')+ico+'</g>'+(id==='reset'?circle(0,0,44,'none','id="progress" stroke="#ffe897" stroke-width="6" stroke-linecap="round" transform="rotate(-90)" stroke-dasharray="277" stroke-dashoffset="277"'):'') ,btn(id,name)+' color="'+fg+'"')).join('');
}
function artwork(i,k,layer,turn){
 const [a,b,h,d]=CONFIG.colors[k],shape=shapes[i];
 let out='';
 if(layer===0){
   for(const n of shape){
     if(!n.dr&&!n.dc)continue;
     let end=S-(n.type===1?50:0),start=0;
     const bar='M'+start+' 0H'+end;
     const bridge='M50-39Q62-19 78-19H96Q112-19 124-39V39Q112 19 96 19H78Q62 19 50 39Z';
     const smooth='M50-36Q62-16 78-16H96Q112-16 124-36V36Q112 16 96 16H78Q62 16 50 36Z';
     out+=g('rotate('+Math.atan2(n.dr,n.dc)*180/Math.PI+')',(n.type===2?line(bar,d,39)+line(bar,b,36)+line(bar,a,31):path(bridge,d)+path(smooth,a))+line('M69 -9H'+(n.type===2?148:104),h,5,'opacity=".65"'))
   }
 }
 for(let {dr,dc,type} of shape){
   const x=dc*S,y=dr*S;
   if(layer===0&&type!==1)out=circle(x+3,y+6,type===2?30:65,'#967354','opacity=".17"')+out;
   if((type===1&&layer!==1)||(type!==1&&layer===1)){
     let angle=type===1?Math.atan2(dr,dc)*180/Math.PI:-90*turn;
     out+=g('translate('+x+' '+y+') rotate('+angle+')',use('n'+k+'_'+(layer===2?4:type)))
   }
 }
 return out
}
function mini(){
 let v='';
 for(let i=0;i<12;i++)v+=circle(X+i%4*S,Y+(i>>2)*S,73,'#dfd1b6')+circle(X+i%4*S+3,Y+(i>>2)*S+7,69,'#eaddc6');
 for(let l=0;l<3;l++)for(let p of level.fixedPlacements)v+=g('translate('+at(p.r0,p.c0).x+' '+at(p.r0,p.c0).y+') rotate('+p.rot*90+')',artwork(p.pieceId,colors[p.pieceId],l,p.rot));
 $('mini').innerHTML=g('translate(240 201) scale(.405) translate(-907 -493)',v);
 $('score').innerHTML=label(260,72,String(total).padStart(2,'0'),total>99?25:34);
 const name=DIFF_NAMES[mode];
 $('diffName').innerHTML=label(0,8,name,26);
 $('diff').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
}
function setupParts(){
 let free=placed.map((_,i)=>i).filter(i=>!locked.has(i));
 const n=free.length;
 homes=[];let slots='',buttons='';
 if(n===3)free.sort((a,b)=>Number(b===3)-Number(a===3));
 free.forEach((i,j)=>{
   let row=n===3?(j===0?0:1):n===2?j:j>>1,wide=n===2||(n===3&&row===0);
   let x=wide?240:166+148*(n===3?j-1:j%2),y=538+184*row;
   homes[i]={x:wide?x-17:x,y:wide?y:y-20,w:wide?226:129,h:wide?159:127};
   if(!wide&&x<200)slots+=line('M240 '+(y-78)+'v156','#d6c4a6',3,'stroke-dasharray="2 9"');
   buttons+=g(T(wide?359:x,wide?y:y+61),circle(0,0,32,'transparent')+'<g class="press">'+circle(0,0,20,'#fff7e8')+use('turn',0,1,.71,'color="#b08e69"')+'</g>',btn('rot'+i,'旋轉甜點')+' data-rot="'+i+'"')
 });
 $('slots').innerHTML=slots+line('M111 630H369','#d6c4a6',3,'stroke-dasharray="2 9"');
 $('handles').innerHTML=buttons;
 $('pieces').innerHTML=each(3,l=>'<g id="layer'+l+'">'+each(5,i=>'<g id="piece'+l+i+'"></g>')+'</g>');
 parts=placed.map((p,i)=>({els:[0,1,2].map(l=>$('piece'+l+i)),pose:null,angle:null}));
 $('under').innerHTML=each(12,j=>g(T(X+j%4*S,Y+(j>>2)*S),circle(0,0,73,'#fff4c0','id="pad'+j+'" opacity=".69" stroke-width="5"')+circle(0,0,96,'url(#aura)','id="shine'+j+'"'),'id="preview'+j+'" visibility="hidden"'));
}
function pose(i){
 let p=placed[i],rot=rots[i],angle=rot*90;
 if(p)return {...at(p.r0,p.c0),k:1,angle};
 let {x,y,w,h}=homes[i],nodes=nodesOf(i,rot);if(portrait){x+=807;y+=450}
 let rows=nodes.map(n=>n.dr),cols=nodes.map(n=>n.dc),a=Math.min(...rows),b=Math.max(...rows),c=Math.min(...cols),d=Math.max(...cols);
 let k=Math.min(w/((d-c)*S+138),h/((b-a)*S+138));
 return {x:x-(c+d)*S*k/2,y:y-(a+b)*S*k/2,k,angle}
}
function transform(i,p){
 let part=parts[i];part.pose=p;
 let tr='translate('+p.x+' '+p.y+') scale('+p.k+') rotate('+p.angle+')';
 for(let el of part.els)el.setAttribute('transform',tr)
}
function stylePiece(i){
 const part=parts[i];if(part.angle===rots[i])return;
 part.angle=rots[i];part.els.forEach((el,l)=>el.innerHTML=artwork(i,colors[i],l,rots[i]));
}
function move(i,duration=280,action=''){
 const part=parts[i],b=pose(i),a=part.pose||b;
 if($('rot'+i))$('rot'+i).style.display=placed[i]?'none':'';
 cancelAnimationFrame(tweens[i]);
 if(!duration||reduced){transform(i,b);stylePiece(i);return}
 const t0=performance.now(),delta=action==='rot'?90:((b.angle-a.angle+540)%360)-180;
 function step(now){
   let f=Math.max(0,Math.min(1,(now-t0)/duration)),u=1-Math.pow(1-f,3);
   if(f>=1){transform(i,b);stylePiece(i);return}
   let jolt=action==='bad'?13*Math.sin(f*6*Math.PI)*(1-f):0;
   let lift=action==='hint'?80*Math.sin(f*Math.PI):0;
   let bounce=action==='pulse'?.105*Math.sin(f*Math.PI):.048*Math.sin(2*f*Math.PI);
   transform(i,{x:a.x+(b.x-a.x)*u+jolt,y:a.y+(b.y-a.y)*u-lift,k:(a.k+(b.k-a.k)*u)*(1+bounce),angle:a.angle+delta*u});
   tweens[i]=requestAnimationFrame(step)
 }
 tweens[i]=requestAnimationFrame(step)
}
function links(without=-1){
 let map=Array.from({length:12},()=>[]);
 placed.forEach((p,i)=>{if(p&&i!==without)p.nodes.forEach(n=>map[n.r*4+n.c].push(i))});return map
}
function accents(without=-1){
 $('over').innerHTML=links(without).map((ids,j)=>{
   if(ids.length<2)return '';
   const {x,y}=at(j>>2,j%4);
   return g(T(x,y),circle(0,0,32,'none','stroke="#ffcd42" stroke-width="6"')+circle(0,0,34,'none','stroke="#fff6ac" stroke-width="3"')+use('spark',-30,-27,1.02)+use('spark',26,26,.74),'color="#fff8c7" class="glow"')
 }).join('')
}
function fx(html,frames,duration=700,delay=0){
 let el=document.createElementNS(ns,'g');el.innerHTML=html;$('fx').append(el);
 let a=el.animate(frames,{duration:reduced?10:duration,delay:reduced?0:delay,fill:'both',easing:'ease-out'});
 a.onfinish=()=>el.remove()
}
function flash(x,y,color='#ffcd45',delay=0){
 fx(circle(0,0,70,'none','stroke="'+color+'" stroke-width="9"'),[{transform:'translate('+x+'px,'+y+'px) scale(.56)',opacity:1},{transform:'translate('+x+'px,'+y+'px) scale(1.25)',opacity:0}],560,delay)
}
function burst(x,y,n=12,delay=0){
 for(let i=0;i<n;i++){
   let a=i*2*Math.PI/n,r=58+Math.random()*70;
   const tr=(r,b,s)=>'translate('+(x+r*Math.cos(a))+'px,'+(y+r*Math.sin(a)+b)+'px) scale('+s+') rotate('+b*2+'deg)';
   let c=['#ffe68a','#fff9db','#ff9298','#fffef2','#94e3d8'][i%5];
   fx(i%3?use('spark',0,0,1,'color="'+c+'"'):rect(-5,-7,10,14,3,c),[{transform:tr(14,0,.4),opacity:0},{transform:tr(r*.78,-35,1),opacity:1,offset:.4},{transform:tr(r,35,.6),opacity:0}],850,delay+Math.random()*120)
 }
}
function helpArt(){
 let content=rect(-418,-346,836,692,45,'url(#milk)" stroke="#fffbec" stroke-width="6')+label(0,-270,'扣環甜點共享盤',43);
 const demo=(k,t,x,s=.49)=>use('n'+k+'_'+t,x,0,s);
 const row=(y,icon,t,sub)=>g(T(0,y),g(T(-247,0),icon)+label(96,-3,t,27)+label(96,33,sub,21,'#937957',500));
 let arrow=line('M-20 0H20M10-10L20 0L10 10','#a5875a',4);
 let plus=line('M-7 0H7M0-7V7','#a78b67',4);
 content+=row(-182,demo(4,3,-65)+arrow+circle(68,0,35,'#dfd0b2')+demo(4,3,68,.4),'拖進盤子，填滿 12 格','小卡上的甜點已固定，其他都能拖動。');
 content+=row(-80,g(T(-38,0,.19),artwork(0,0,0,0)+artwork(0,0,1,0))+use('turn',46,0,1.24,'color="#aa8055"'),'輕點甜點，向右轉 90°','把甜點拖回備用盤，就能拿起來重排。');
 content+=row(24,demo(0,1,-88,.41)+g(T(-51,0),plus)+demo(3,2,-21,.56)+g(T(21,0,.64),arrow)+demo(0,1,77)+demo(3,2,77),'糖珠放進開口環，扣出兩組','只要在同一格，開口朝哪裡都可以。');
 content+=row(128,demo(1,1,-81,.39)+demo(1,1,-56,.39)+demo(2,2,1,.58)+demo(2,2,18,.58)+line('M60-15L90 15M90-15L60 15','#d57764',7),'兩個環或兩顆糖珠不能疊','中間已有糖果的實心環，要自己占一格。');
 content+=row(232,g(T(-46,0),stars(3,28,.58))+use('turn',53,1,1.12,'color="#bd7058"'),'星星越多，挑戰越難','骰子換題，燈泡幫忙。長按重來鍵 0.8 秒。');
 content+=g(T(355,-286),circle(0,0,44,'transparent')+circle(0,0,29,'#f6c1ae')+line('M-10-10L10 10M-10 10L10-10','#965b45',5),btn('close','關閉'));
 $('help').innerHTML=rect(-3000,-3000,7600,7600,0,'#062f35','opacity=".77" id="shade"')+g(T(800,450),content,'id="sheet"')
}
// INPUT — coordinates stay in game space even on a resized or rotated tablet.
function point(e){
 const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform($('layout').getScreenCTM().inverse())
}
function pick(p){
 let options=[];
 for(let i=0;i<5;i++){
   let {x,y,k}=parts[i].pose,ns=nodesOf(i,rots[i]);
   for(let n of ns){
     let u=x+n.dc*S*k,v=y+n.dr*S*k,dist=Math.hypot(p.x-u,p.y-v);
     let a=Math.max(0,Math.min(1,((p.x-x)*(u-x)+(p.y-y)*(v-y))/(S*S*k*k)));
     let bar=(n.dr||n.dc)&&Math.hypot(p.x-x-(u-x)*a,p.y-y-(v-y)*a)<19*k+14;
     if(dist>(n.type===2?29:66)*k+17&&!bar)continue;
     const score=(locked.has(i)?300:0)+(n.type===1?Math.abs(dist-47*k):dist);
     options.push({i,n,score,dist,u,v})
   }
 }
 return options.sort((a,b)=>a.score-b.score)[0]
}
function resetHold(e){
 let start=performance.now(),step=-1;
 hold={id:e.pointerId,done:false};svg.setPointerCapture(e.pointerId);
 let el=$('progress');el.style.transition='none';
 function progress(t){
   if(!hold)return;
   let f=Math.max(0,Math.min(1,(t-start)/800));
   if(Math.floor(f*5)>step){step++;AUDIO.play('tick')}
   el.setAttribute('stroke-dashoffset',277*(1-f));
   if(f===1){hold.done=true;restart();flash(1394,76);return}
   hold.frame=requestAnimationFrame(progress)
 }
 hold.frame=requestAnimationFrame(progress)
}
function endHold(){
 if(!hold)return;
 cancelAnimationFrame(hold.frame);
 let el=$('progress');el.style.transition='stroke-dashoffset .29s';
 if(!hold.done&&Number(el.getAttribute('stroke-dashoffset'))>225)el.setAttribute('stroke-dashoffset','207');
 el.getBoundingClientRect();el.setAttribute('stroke-dashoffset',277);hold=null
}
function rotatePiece(i){
 if(locked.has(i)||won)return;
 const r=(rots[i]+1)%4,p=placed[i];
 let next=null;
 if(p){
   const candidates=active.placements[i].filter(q=>q.rot===r&&legal(i,q)).sort((a,b)=>Math.hypot(a.r0-p.r0,a.c0-p.c0)-Math.hypot(b.r0-p.r0,b.c0-p.c0));
   next=candidates.find(q=>Math.abs(q.r0-p.r0)+Math.abs(q.c0-p.c0)<=1);
 }
 remember();rots[i]=r;placed[i]=next;
 move(i,310,'rot');accents();AUDIO.play('tick')
}
function legal(i,q){
 let m=0;
 for(let j=0;j<5;j++)if(j!==i&&placed[j])m|=placed[j].mask;
 return active.canPlacePiece(m,q.mask)&&active.countSharedLinks(placed.map((p,j)=>j===i?q:p))<=2
}
function start(e){
 if(drag||hold||e.button>0)return;
 AUDIO.unlock();
 if(!$('help').classList.contains('none'))return;
 const control=e.target.closest('[role=button]');
 if(control){
   if(control.id==='reset'){e.preventDefault();resetHold(e)}
   return
 }
 let p=point(e),hit=pick(p);if(!hit)return;
 e.preventDefault();
 let {i,n,u,v}=hit;
 let cell=placed[i]?4*(placed[i].r0+n.dr)+placed[i].c0+n.dc:-1;
 let linked=cell>=0&&links()[cell].length===2;
 drag={i,id:e.pointerId,p,last:p,n,linked,cell,ox:p.x-u,oy:p.y-v,active:false,free:!locked.has(i)&&!won,tiles:links(i)};
 svg.setPointerCapture(e.pointerId)
}
function follow(e){
 if(hold&&e.pointerId===hold.id){
   let p=point(e);if(Math.hypot(p.x-(portrait?933:1394),p.y-76)>70)endHold();return
 }
 if(!drag||drag.id!==e.pointerId)return;
 let d=drag,p=point(e);d.last=p;
 if(!d.active&&Math.hypot(p.x-d.p.x,p.y-d.p.y)>=8){
   d.active=true;
   if(!d.free)return;
   svg.classList.add('dragging');
   cancelAnimationFrame(tweens[d.i]);stylePiece(d.i);
   parts[d.i].els.forEach(el=>{el.parentNode.append(el);el.setAttribute('opacity','.83')});accents(d.i)
 }
 if(d.active&&d.free&&!d.frame)d.frame=requestAnimationFrame(()=>{if(drag===d){d.frame=null;preview(d)}})
}
function hidePreview(){for(let j=0;j<12;j++)$('preview'+j).setAttribute('visibility','hidden')}
function preview(d){
 const {i,n,last,ox,oy}=d;
 let x=last.x-ox-n.dc*S,y=last.y-oy-n.dr*S;
 const r0=Math.round((y-Y)/S),c0=Math.round((x-X)/S);
 const q=active.placements[i].find(p=>p.r0===r0&&p.c0===c0&&p.rot===rots[i]);
 const ok=q&&legal(i,q);
 const tr=at(r0,c0);
 if(q){x+=(tr.x-x)*.44;y+=(tr.y-y)*.44}
 transform(i,{x,y,k:1,angle:rots[i]*90});
 if(d.r===r0&&d.c===c0)return;
 d.r=r0;d.c=c0;d.q=q;d.ok=ok;d.linkedNow=false;
 hidePreview();
 for(let node of nodesOf(i,rots[i])){
   let r=r0+node.dr,c=c0+node.dc,j=r*4+c;
   if(r<0||c<0||r>2||c>3)continue;
   let link=ok&&d.tiles[j].length>0;
   if(link)d.linkedNow=true;
   let pad=$('pad'+j);pad.setAttribute('fill',ok?(link?'#ffde68':CONFIG.colors[colors[i]][2]):'#ffaca2');pad.setAttribute('stroke',ok?(link?'#ffc02b':'#fffbee'):'#ed7769');
   $('shine'+j).setAttribute('opacity',link?1:0);
   $('preview'+j).setAttribute('visibility','visible')
 }
}
function finish(e,cancel=false){
 if(hold&&hold.id===e.pointerId){endHold();return}
 if(!drag||drag.id!==e.pointerId)return;
 if(!cancel)follow(e);
 let d=drag,i=d.i;
 drag=null;cancelAnimationFrame(d.frame);
 if(!d.active){
   if(cancel)return;
   if(d.linked)jelly(d.cell);
   else if(d.free)rotatePiece(i);
   else{move(i,350,'pulse');AUDIO.play('tick')}
   return
 }
 if(!d.free)return;
 svg.classList.remove('dragging');
 parts[i].els.forEach(el=>el.removeAttribute('opacity'));
 if(!cancel)preview(d);
 hidePreview();
 if(cancel){move(i);accents();return}
 if(portrait?d.last.y>850:(d.last.x<432&&d.last.y>403)){
   if(placed[i]){remember();placed[i]=null;AUDIO.play('pop')}
   move(i);accents();return
 }
 if(!d.ok){
   flash(d.last.x,d.last.y,'#ef8976');AUDIO.play('bump');move(i,410,'bad');accents();return
 }
 if(placed[i]!==d.q)remember();
 placed[i]=d.q;move(i,180);accents();AUDIO.play(d.linkedNow?'link':'pop');
 d.q.nodes.forEach(({r,c})=>{if(d.tiles[r*4+c].length){const {x,y}=at(r,c);flash(x,y);burst(x,y,6)}});
 checkWin()
}
svg.addEventListener('pointerdown',start);
svg.addEventListener('pointermove',e=>{
 if(drag||hold)follow(e);
 else if(e.pointerType==='mouse'&&!e.target.closest('[role=button]')){
   const hit=pick(point(e));svg.style.cursor=hit?(!won&&!locked.has(hit.i)?'grab':'pointer'):'default'
 }
});
svg.addEventListener('pointerup',e=>finish(e));
for(let event of ['pointercancel','lostpointercapture'])svg.addEventListener(event,e=>finish(e,true));
svg.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{if(drag)finish({pointerId:drag.id},true);endHold()});
// EASTER_EGGS
function jelly(j){
 links()[j].forEach(i=>move(i,370,'pulse'));
 const {x,y}=at(j>>2,j%4);burst(x,y,8);AUDIO.play('link')
}
function tea(){
 AUDIO.play('cup');
 for(let i=0;i<3;i++){
   const x=(portrait?1294:1421)+i*(portrait?23:36),y=portrait?428:0;
   fx(line('M0 0Q-20-22 0-42T0-86','#fff7df',6),[{transform:'translate('+x+'px,'+(733+y)+'px)',opacity:0},{transform:'translate('+(x+10)+'px,'+(690+y)+'px)',opacity:.7},{transform:'translate('+(x-8)+'px,'+(624+y)+'px)',opacity:0}],1500,i*160)
 }
}
function control(id){
 if(drag||hold)return;
 if(id==='close'||id==='shade'){showHelp(false);return}
 if(!$('help').classList.contains('none'))return;
 AUDIO.unlock();
 if(id==='diff'){window.KPBDiffPicker?.open();return}
 if(id.startsWith('rot')){rotatePiece(+id.slice(3));return}
 switch(id){
   case 'target':locked.forEach(i=>move(i,500,'pulse'));AUDIO.play('tick');break;
   case 'cup':tea();break;
   case 'sugar':portrait?burst(1317,976,14):burst(1437,244,18);AUDIO.play('sugar');break;
   case 'mix':case 'again':nextGame();break;
   case 'audio':$('wave').classList.toggle('none',!AUDIO.toggle());$('mute').classList.toggle('none',AUDIO.on);$('audio').setAttribute('aria-pressed',AUDIO.on);break;
   case 'hint':hint();break;
   case 'undo':undo();break;
   case 'info':showHelp(true);break
 }
}
svg.addEventListener('click',e=>{let id=e.target.closest('[role=button]')?.id;if(id||e.target.id==='shade')control(id||'shade')});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')showHelp(false);
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button]')&&!e.repeat){
   e.preventDefault();if(e.target.id==='reset'){if(!drag&&!hold){hold={id:-1};hold.frame=requestAnimationFrame(function run(t){if(!hold)return;hold.time??=t;let u=Math.min(1,(t-hold.time)/800);$('progress').setAttribute('stroke-dashoffset',277*(1-u));if(u===1){hold.done=true;restart()}else hold.frame=requestAnimationFrame(run)})}}else control(e.target.id)
 }
});
document.addEventListener('keyup',()=>{if(hold?.id===-1)endHold()});
function showHelp(show){
 $('help').setAttribute('aria-hidden',!show);
 $('help').classList.toggle('none',!show);
 $('layout').style.pointerEvents=show?'none':'';
 if(show){AUDIO.play('tick');$('close').focus()}else $('info').focus({preventScroll:true})
}
// GAME — a continuous draw, with a rolling exclusion list rather than a final stage.
let originalRot=[],awardGiven=false,ticket=0;
function remember(){
 historyList.push({placed:placed.slice(),rots:rots.slice()});
 if(historyList.length>120)historyList.shift()
}
function undo(){
 if(!historyList.length){AUDIO.play('tick');return}
 const last=historyList.pop();won=false;$('win').innerHTML='';ticket++;
 placed=last.placed;rots=last.rots;
 parts.forEach((_,i)=>move(i));accents();AUDIO.play('tick')
}
function hint(){
 if(won){links().forEach((ids,j)=>{if(ids.length===2)jelly(j)});return}
 const unfilled=level.solution.filter((p,i)=>placed[i]?.mask!==p.mask);
 let best=unfilled.map(p=>{
   const blockers=placed.filter(q=>q&&q.pieceId!==p.pieceId&&(q.mask&p.mask));
   return {p,blockers,weight:10*blockers.length+(placed[p.pieceId]?0:1)}
 }).sort((a,b)=>a.weight-b.weight)[0];
 if(!best)return;
 remember();const {p,blockers}=best,i=p.pieceId;
 for(let q of blockers){placed[q.pieceId]=null;move(q.pieceId,360)}
 placed[i]=p;rots[i]=p.rot;
 while(active.countSharedLinks(placed)>2){
   let j=placed.findIndex((q,j)=>q&&q.mask!==level.solution[j].mask);
   if(j<0)break;placed[j]=null;move(j)
 }
 move(i,560,'hint');accents();
 for(let n of p.nodes){let {x,y}=at(n.r,n.c);flash(x,y,'#ffd04d',370)}
 AUDIO.play('link');checkWin(560)
}
function checkWin(delay=200){
 if(placed.some(p=>!p)||active.countSharedLinks(placed)!==2)return;
 const result=active.solveBoard(placed);
 if(result.solutionCount!==1)return;
 won=true;
 if(!awardGiven){total+=CONFIG.modes[mode].stars;awardGiven=true;mini()}
 const tag=++ticket;
 setTimeout(()=>{
  if(tag!==ticket||!won)return;
  AUDIO.play('win');
  links().forEach((ids,j)=>{if(ids.length===2){
    const {x,y}=at(j>>2,j%4);
    flash(x,y);burst(x,y,20);flash(x,y,'#ffe883',380);
    ids.forEach(i=>move(i,430,'pulse'))
  }});
  $('win').innerHTML=g(portrait?T(1254,74,.92):T(700,74),'<g class="pop">'+rect(-122,-34,244,79,40,'#092f35','opacity=".52"')+rect(-122,-40,244,78,39,'url(#milk)" stroke="#fff9ea" stroke-width="5')+g(T(-28,-2),stars(CONFIG.modes[mode].stars,42,.88))+line('M49 0H87M71-17L88 0L71 17','#5ca076',8)+'</g>'+rect(-135,-52,270,104,45,'transparent'),btn('again','再玩一盤'))
 },reduced?0:delay)
}
function restart(){
 ticket++;won=false;historyList=[];$('win').innerHTML='';
 placed=level.solution.map((p,i)=>locked.has(i)?p:null);rots=originalRot.slice();
 parts.forEach((_,i)=>move(i,420));accents();AUDIO.play('pop')
}
function nextGame(first=false){
 ticket++;won=false;awardGiven=false;historyList=[];$('win').innerHTML='';$('fx').innerHTML='';
 tweens.forEach(cancelAnimationFrame);tweens=[];
 const seed=(Math.random()*4294967296)>>>0,rng=ENGINE.mulberry32(seed);
 recipeIndex=first?0:(recipeIndex+1+Math.floor(rng()*(engines.length-1)))%engines.length;
 active=engines[recipeIndex];shapes=CONFIG.shapes[recipeIndex];
 if(first){
   const solution=active.solveBoard([],Infinity).solutions[187],fixedPlacements=[solution[0],solution[2],solution[3]];
   level={mode,solution,fixedPlacements,key:active.keyOf(fixedPlacements)}
 }else{
   const excluded=new Set(recent[mode].filter(o=>o.id===recipeIndex).map(o=>o.key));
   level=active.generateUniqueLevel(mode,seed,excluded);
   if(!level)level=active.generateUniqueLevel(mode,seed);
   AUDIO.play('pop')
 }
 recent[mode].push({id:recipeIndex,key:level.key});if(recent[mode].length>52)recent[mode].shift();
 colors=first?[0,1,2,3,4]:active.shuffle([0,1,2,3,4],rng);
 locked=new Set(level.fixedPlacements.map(p=>p.pieceId));
 placed=level.solution.map((p,i)=>locked.has(i)?p:null);
 originalRot=level.solution.map((p,i)=>placed[i]||mode==='easy'?p.rot:(p.rot+(mode==='normal'?(rng()<.5?0:3):Math.floor(rng()*4)))%4);
 if(mode!=='easy'&&originalRot.every((r,i)=>r===level.solution[i].rot)){
   let i=placed.indexOf(null);originalRot[i]=(originalRot[i]+3)%4
 }
 rots=originalRot.slice();rounds++;
 mini();setupParts();parts.forEach((_,i)=>move(i,0));accents();
 if(!first&&!reduced)$('pieces').animate([{opacity:.2},{opacity:1}],{duration:300})
}
function adapt(){
 const ratio=innerWidth/innerHeight;
 const before=portrait;portrait=ratio<1.08;
 svg.setAttribute('viewBox',portrait?'407 0 1000 1340':ratio<1.6?'33 0 1540 900':'0 0 1600 900');
 const adjust=(id,small,big='')=>$(id).setAttribute('transform',portrait?small:big);
 adjust('topcard',T(398,870));adjust('bottomcard',T(807,450));adjust('handles',T(807,450));
 adjust('hud',T(-461,0));adjust('cup',T(1317,1172,.64),T(1463,744));adjust('sugar',T(1317,976,.65),T(1437,244));
 adjust('sheet',T(907,655,1.1),T(800,450));
 $('napkin').style.display=portrait?'none':'';
 $('dust').style.display=portrait?'none':'';
 if($('again'))adjust('again',T(1254,74,.92),T(700,74));
 if(before!==portrait&&parts.length){
   if(drag)finish({pointerId:drag.id},true);
   parts.forEach((_,i)=>move(i,0))
 }
}
window.addEventListener('resize',adapt);
// SELF_CHECK — the initial banks are regression tests, never a limit on play.
function SELF_CHECK(){
 let checks=0,failed=0;
 function check(ok,title){checks++;if(!ok)failed++;console.assert(ok,title)}
 let {canPlacePiece:can}=ENGINE;
 check(can(1,2)&&can(2,1)&&!can(1,1)&&!can(2,2)&&!can(3,1)&&!can(3,2)&&!can(3,3),'Bit rules');
 check(CONFIG.pieces.flat().length===14,'Node count');
 CONFIG.pieces.forEach(shape=>{
   let seen=new Set([shape[0]]);
   for(let n of seen)for(let m of shape)if(Math.abs(n.dr-m.dr)+Math.abs(n.dc-m.dc)===1)seen.add(m);
   check(seen.size===shape.length&&shape.every(n=>[1,2,3].includes(n.type)),'Orthogonal piece')
 });
 for(let [name,n] of Object.entries({easy:8,normal:10,hard:10})){
   let keys=new Set();
   for(let j=0;j<n;j++){
     let l=ENGINE.generateUniqueLevel(name,901+j,keys);check(!!l,'Generator '+name);
     if(!l)break;
     keys.add(l.key);PRESETS[name].push(l);
     let answer=ENGINE.solveBoard(l.fixedPlacements);
     check(ENGINE.validateLevel(l).valid&&answer.solutionCount===1&&ENGINE.countSharedLinks(answer.solutions[0])===2,'Solution '+name+' '+j)
   }
   check(keys.size===n,'Unique '+name)
 }
 for(let i=1;i<engines.length;i++){
   const e=engines[i],l=e.generateUniqueLevel('hard',460+i);
   check(l&&e.solveBoard(l.fixedPlacements).solutionCount===1&&e.countSharedLinks(l.solution)===2,'Extra recipe '+i)
 }
 console.info('Dessert Tray | '+(checks-failed)+'/'+checks+' checks passed | 8 easy, 10 normal, 10 hard')
}
SELF_CHECK();artDefs();trayArt();sideArt();hudArt();helpArt();adapt();
window.KPBDiffPicker?.mount({getDiff:()=>mode,setDiff:key=>{
 if(DIFFS.includes(key)&&key!==mode){mode=key;persistMode();nextGame()}
}});
nextGame(mode==='easy');
console.assert(ENGINE.solveBoard(level.fixedPlacements).solutionCount===1,'First tray');
