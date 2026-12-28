'use strict';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const NAME={FOX:'小狐狸',LION:'小獅子',BEAR:'小熊',BUNNY:'小兔子',CAT:'小貓咪',FROG:'小青蛙'};
const PALETTE={
 R:['#FF6B6B','#ff9380','#f5515c','#ffb6a1'],
 O:['#FFA726','#ffbf57','#ff8b2e','#ffdb89'],
 Y:['#FFD54F','#ffe66e','#ffbd36','#fff29a'],
 G:['#66BB6A','#8ce881','#48c884','#adf59e'],
 B:['#4FC3F7','#6ce2ee','#309fef','#a0f5ff'],
 P:['#AB47BC','#ce88f9','#9554de','#e5afff']
};
const DIFFS={
 easy:{k:2,mode:'independent',band:[1,3],preview:4000,tier:0,name:'簡單',tip:'兩圈，點一下轉四分之一圈'},
 normal:{k:3,mode:'independent',band:[3,5],preview:3500,tier:1,name:'普通',tip:'三圈，找出相同的顏色'},
 hard:{k:4,mode:'coupled',band:[4,7],preview:2500,tier:3,name:'困難',tip:'四圈連動，記住顏色再轉'}
};
const ANIMALS=Object.keys(NAME), COLORS=Object.keys(PALETTE);
const FALLBACK={
 easy:{animal:'FOX',start:[1,0],rings:[{segments:['R','B','Y','P']},{segments:['P','G','B','O']}]},
 normal:{animal:'LION',start:[1,2,3],rings:[{segments:['P','O','B','Y']},{segments:['R','Y','P','G']},{segments:['G','O','Y','B']}]},
 hard:{animal:'FROG',start:[1,2,2,2],rings:[{segments:['P','Y','B','G']},{segments:['B','O','R','P']},{segments:['P','Y','B','O']},{segments:['G','B','O','R']}]}
};
function ringSegments(){
 for(let t=0;t<40;t++){
  const s=Array.from({length:4},()=>COLORS[Math.floor(Math.random()*COLORS.length)]);
  if([1,2,3].every(k=>s.some((x,j)=>x!==s[(j+k)%4])))return s;
 }
 return ['R','B','Y','P'];
}
function packLevel(id,diff,raw){
 const spec=DIFFS[diff];
 return {id,diff,tier:spec.tier,preview:spec.preview,animal:raw.animal,start:raw.start.slice(),
  ringCount:spec.k,mode:spec.mode,rings:raw.rings.map(r=>({segments:r.segments.slice()}))};
}
function makePuzzle(id,diff){
 const spec=DIFFS[diff]||DIFFS.easy;
 for(let attempt=0;attempt<400;attempt++){
  const rings=Array.from({length:spec.k},()=>({segments:ringSegments()}));
  let start=Array(spec.k).fill(0);
  const steps=spec.band[0]+Math.floor(Math.random()*(spec.band[1]-spec.band[0]+3));
  for(let s=0;s<steps;s++)start=moved(start,Math.floor(Math.random()*spec.k),spec.mode);
  if(start.every(v=>!v))continue;
  const path=solve(start,spec.mode);
  if(!path||path.length<spec.band[0]||path.length>spec.band[1])continue;
  return packLevel(id,diff,{animal:ANIMALS[Math.floor(Math.random()*ANIMALS.length)],start,rings});
 }
 return packLevel(id,diff,FALLBACK[diff]||FALLBACK.easy);
}
function validPuzzle(raw,diff){
 const spec=DIFFS[diff];
 if(!raw||!spec||!NAME[raw.animal]||!Array.isArray(raw.start)||!Array.isArray(raw.rings))return false;
 if(raw.start.length!==spec.k||raw.rings.length!==spec.k)return false;
 if(!raw.start.every(n=>Number.isInteger(n)&&n>=0&&n<4)||raw.start.every(n=>!n))return false;
 return raw.rings.every(r=>Array.isArray(r.segments)&&r.segments.length===4&&r.segments.every(c=>PALETTE[c])
  &&[1,2,3].every(k=>r.segments.some((x,j)=>x!==r.segments[(j+k)%4])));
}
function moved(a,i,mode){
 const next=a.slice();
 next[i]=(a[i]+1)%4;
 if(mode==='coupled'&&i+1<a.length)next[i+1]=(a[i+1]+1)%4;
 return next;
}
// Breadth-first search over packed two-bit orientations. On ties the outermost ring goes first.
function solve(start,mode){
 const n=start.length, size=1<<(2*n);
 const origin=start.reduce((code,v,i)=>code|(v<<(i*2)),0);
 if(!origin)return [];
 const via=new Int16Array(size).fill(-1), how=new Uint8Array(size), queue=new Uint16Array(size);
 via[origin]=origin; queue[0]=origin;
 let head=0,tail=1;
 while(head<tail){
  const v=queue[head++];
  for(let i=0;i<n;i++){
   const offset=i*2;
   let u=(v&~(3<<offset))|(((((v>>offset)&3)+1)&3)<<offset);
   if(mode==='coupled'&&i+1<n){
    const j=offset+2;
    u=(u&~(3<<j))|(((((v>>j)&3)+1)&3)<<j);
   }
   if(via[u]!==-1)continue;
   via[u]=v; how[u]=i;
   if(!u){
    const path=[];
    for(let t=0;t!==origin;t=via[t])path.push(how[t]);
    return path.reverse();
   }
   queue[tail++]=u;
  }
 }
 return null;
}
const rad=Math.PI/180;
const pt=(r,angle)=>[+(r*Math.sin(angle*rad)).toFixed(3),+(-r*Math.cos(angle*rad)).toFixed(3)];
function arc(r,a,b){return `M${pt(r,a)}A${r} ${r} 0 0 1 ${pt(r,b)}`}
function wedge(inner,outer,pad=5,curve=6){
 const d=(r,z=0)=>Math.asin((pad+z)/r)/rad;
 const a=d(outer,curve),b=d(inner,curve);
 return `${arc(outer,a,90-a)}
 Q${pt(outer,90-d(outer))} ${pt(outer-curve,90-d(outer-curve))}
 L${pt(inner+curve,90-d(inner+curve))}
 Q${pt(inner,90-d(inner))} ${pt(inner,90-b)}
 A${inner} ${inner} 0 0 0 ${pt(inner,b)}
 Q${pt(inner,d(inner))} ${pt(inner+curve,d(inner+curve))}
 L${pt(outer-curve,d(outer-curve))}
 Q${pt(outer,d(outer))} ${pt(outer,a)}Z`;
}
function geometry(n){
 const outer=287,inner=[0,0,117,93,80][n],gap=[0,0,16,13,12][n];
 const width=(outer-inner-(n-1)*gap)/n;
 return Array.from({length:n},(_,i)=>{
  const out=outer-i*(width+gap),inn=out-width;
  return {inn,out,middle:(inn+out)/2,width,gap};
 });
}
function addPaint(){
 const defs=$('game').querySelector('defs');
 let markup='';
 for(const [key,[main,light,dark,edge]] of Object.entries(PALETTE)){
  markup+=`<linearGradient id="paint-${key}" x1=".15" y1="0" x2=".85" y2="1">
    <stop stop-color="${light}"/><stop offset=".50" stop-color="${main}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <linearGradient id="edge-${key}" x2=".4" y2="1"><stop stop-color="${edge}"/><stop offset="1" stop-color="${light}"/></linearGradient>`;
 }
 let lights='',gems='';
 for(let j=0;j<12;j++){
  const center=j*30;
  lights+=`<path d="${arc(358,center+3.9,center+26.1)}"/><path d="${arc(304,center+6.4,center+23.6)}"/>`;
  gems+=`<use href="#bead" transform="rotate(${center}) translate(0 -332)"/>`;
 }
 markup+=`<g id="chassis">
  <circle cy="6" r="377" fill="#18283c"/>
  <circle r="378" fill="url(#rim)"/><circle r="373" fill="url(#case)"/>
  <circle r="366" fill="none" stroke="#455a73" stroke-width="1.6" opacity=".67"/>
  <circle r="296" fill="#132035" stroke="#15273b" stroke-width="8"/>
  <g fill="none" stroke="#5ae5ff" stroke-width="5.6" stroke-linecap="round" filter="url(#blueGlow)">${lights}</g>
  <g fill="none" stroke="#bafaff" stroke-width="1.5" stroke-linecap="round">${lights}</g>
  <g fill="#ffcc49" filter="url(#goldGlow)">${gems}</g>
 </g>`;
 defs.insertAdjacentHTML('beforeend',markup);
}
function bandSVG(L,i,geo,main){
 const {inn,out,middle,width}=geo,seg=L.rings[i].segments;
 const pad=L.ringCount===2?6:4.5;
 const shape=wedge(inn+2.5,out-2.5,pad+2.5,6);
 const gapIn=4.5+Math.asin((pad+4)/out)/rad;
 let under='',paint='';
 seg.forEach((color,j)=>{
  const turn=`rotate(${90*j})`;
  under+=`<path transform="${turn}" d="${shape}" fill="${PALETTE[color][0]}"/>`;
  paint+=`<g transform="${turn}">
   <path class="tile" data-color="${color}" fill="url(#paint-${color})" stroke="url(#edge-${color})" stroke-width="5" d="${shape}"/>
   <path d="${arc(out-5,gapIn,90-gapIn)}" stroke="#fff" stroke-opacity=".24" stroke-width="2" stroke-linecap="round" fill="none"/>
  </g>`;
 });
 const detail=main?`<circle r="${middle}" fill="none" stroke="#fff" stroke-width="${width}" class="engaged" stroke-opacity=".24"/>
  <g class="hintHalo" fill="none" stroke="#fff4a1" stroke-width="6" filter="url(#blueGlow)"><circle r="${out+1.5}"/><circle r="${inn-1.5}"/></g>
  <g class="lockFlash" stroke="#fff899" stroke-width="4" fill="none"><circle r="${out}"/><circle r="${inn}"/></g>
  <circle class="focusRing" r="${middle}"/>
  <circle class="hit" r="${middle}" stroke-width="${width+28}" stroke="transparent" fill="none"/>
 `:'';
 return `<g class="band" data-index="${i}" ${main?`data-spin="${i}" tabindex="0" role="button" aria-label="轉動${ringName(i,L.ringCount)}"`:''}>
  <g class="turn">
   <g opacity=".63" filter="url(#blur)">${under}</g>
   ${paint}
   ${main?`<g class="aura" fill="#fff" style="mix-blend-mode:screen" opacity="0"><g opacity=".21">${under}</g></g>
   <g class="goldCover" filter="url(#goldGlow)">${seg.map((_,j)=>`<path d="${shape}" transform="rotate(${90*j})" stroke="#fff8aa" stroke-width="6" fill="#ffdb54"/>`).join('')}</g>`:''}
  </g>${detail}</g>`;
}
function ringName(i,n){
 return i===0?'最外圈':i===n-1?'最內圈':n===3?'中間圈':i===1?'第二圈':'第三圈';
}
function dialMarkup(L,main){
 const geo=geometry(L.ringCount);
 const hub=geo[geo.length-1].inn-9;
 const faceScale=(hub/110)*(L.animal==='LION'?.98:1.018);
 return `<g class="surface">
  <g ${main?'filter="url(#deepShadow)"':''}><use href="#chassis"/></g>
  <g class="bands">${geo.map((g,i)=>bandSVG(L,i,g,main)).join('')}</g>
  <circle r="${hub+2}" fill="#172538"/>
  <circle r="${hub-2}" fill="url(#hub)" stroke="#425974" stroke-width="3"/>
  <g class="animalTurn"><g class="faceDance"><use class="emblem" href="#${L.animal}" transform="scale(${faceScale.toFixed(4)})"/></g></g>
  ${main?'':`<use href="#marker" transform="translate(0 -389)"/>`}
 </g>`;
}
function draw(container,L,main=false){container.innerHTML=dialMarkup(L,main)}
function runSelfCheck(){
 const assert=(condition,reason)=>{if(!condition)throw new Error(reason)};
 const large=document.createElementNS(NS,'g'),small=document.createElementNS(NS,'g');
 for(const diff of Object.keys(DIFFS)){
  const spec=DIFFS[diff];
  for(let n=0;n<8;n++){
   const L=makePuzzle(n+1,diff), label=`${spec.name}第 ${n+1} 題`;
   assert(validPuzzle(L,diff),label+' 題目格式錯誤');
   assert(L.start.length===L.ringCount&&L.rings.length===spec.k,label+' 起始角度錯誤');
   const path=solve(L.start,L.mode);
   assert(path&&path.length>=spec.band[0]&&path.length<=spec.band[1]&&path.length>=1,label+' 難度錯誤');
   assert(path.reduce((a,i)=>moved(a,i,L.mode),L.start).every(v=>!v),label+' 無法完成');
   draw(large,L,true);draw(small,L);
   for(const view of [large,small]){
    const groups=view.querySelectorAll('.band');
    assert(groups.length===L.ringCount,label+' 圓環數量錯誤');
    assert(view.querySelector('.emblem').getAttribute('href')==='#'+L.animal&&$(L.animal),label+' 動物不符');
    L.rings.forEach(({segments},i)=>{
     const paths=groups[i].querySelectorAll('.tile');
     assert(paths.length===4&&segments.every((c,j)=>paths[j].getAttribute('fill')===`url(#paint-${c})`&&paths[j].parentNode.getAttribute('transform')===`rotate(${j*90})`),label+' 目標圖案不符');
    });
   }
   assert(Array.from(small.querySelectorAll('.tile')).every((p,j)=>p.getAttribute('d')===large.querySelectorAll('.tile')[j].getAttribute('d')),label+' 目標形狀不符');
  }
 }
}
const root=$('game'),big=$('spinner'),mini=$('mini'),tutorial=$('tutorial');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const SAVE_KEY='neon-little-spinner.v1';
let stored={};
try{stored=JSON.parse(KPBStorage('neon-spinner').get(SAVE_KEY))||{}}catch{}
const cleared=new Set(Array.isArray(stored.done)?stored.done.filter(n=>Number.isInteger(n)&&n>=1):[]);
let muted=!!stored.muted, audio=null;
let diff=['easy','normal','hard'].includes(stored.diff)?stored.diff:'easy';
const boards={};
if(stored.boards&&typeof stored.boards==='object'){
 for(const [key,raw] of Object.entries(stored.boards)){
  const id=Number(key);
  if(Number.isInteger(id)&&id>=1&&validPuzzle(raw,raw.diff||diff))boards[id]=packLevel(id,raw.diff||diff,raw);
 }
}
function puzzle(id){
 if(!boards[id])boards[id]=makePuzzle(id,diff);
 boards[id].id=id;
 return boards[id];
}
function save(){
 try{KPBStorage('neon-spinner').set(SAVE_KEY,JSON.stringify({level:level.id,done:Array.from(cleared),muted,diff,boards}))}catch{}
}
function syncDiffs(){
 const bar=$('diffs');
 if(!bar)return;
 bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.diff===diff)));
}
function chooseDiff(next){
 if(!DIFFS[next]||next===diff)return;
 diff=next;
 const id=(level&&level.id||1)+1;
 delete boards[id];
 syncDiffs();
 loadLevel(id-1);
}
function wake(){
 if(muted)return;
 try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return;
  if(!audio)audio=new C();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tune(notes,vol=.06,type='sine'){
 if(!audio||muted||document.hidden)return;
 const now=audio.currentTime;
 notes.forEach(([pitch,wait,dur,to])=>{
  const t=now+wait,o=audio.createOscillator(),g=audio.createGain();
  o.type=type; o.frequency.setValueAtTime(pitch,t);
  if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur*.8);
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);
  g.gain.exponentialRampToValueAtTime(.00001,t+dur);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur+.015);
 });
}
const sounds={
 click:()=>tune([[840,0,.075,300],[380,.03,.067,165]],.065,'triangle'),
 lock:()=>tune([[659,0,.28],[988,.09,.36]],.057),
 hint:()=>tune([[523,0,.28],[784,.1,.39]],.055),
 reset:()=>tune([[587,0,.24],[440,.085,.31]],.05),
 yay:()=>{tune([[523,0,.42],[659,.105,.48],[784,.21,.53],[1046,.34,.75],[1318,.54,.63]],.074);
  tune([[392,.34,.75],[523,.34,.74],[659,.34,.62]],.032,'triangle')},
};
function muteToggle(){
 muted=!muted;syncSound();save();
 if(muted&&audio){audio.close().catch(()=>{});audio=null}
 else{wake();sounds.hint()}
}
function syncSound(){
 $('soundBtn').setAttribute('aria-pressed',String(muted));
 $('soundBtn').setAttribute('aria-label',muted?'開啟音效':'靜音');
}
let level,state,angles,geo,bands,turns,face,mode='boot',moves=0,handIndex=-1,appHint=false;
let dx=790,dy=465,scale=1,portrait=false;
let pending=[],wantHint=false,holding=null,anim=0,particleFrame=0;
let suspended=false,activeMotion=null,atFinish=false;
const timers=new Map();
function cancel(key){const t=timers.get(key);if(t)clearTimeout(t.id);timers.delete(key)}
function schedule(key,ms,fn){
 cancel(key);
 const t={left:ms,go:fn};
 timers.set(key,t);
 if(!suspended)arm(key,t);
}
function arm(key,t){
 t.due=performance.now()+t.left;
 t.id=setTimeout(()=>{timers.delete(key);t.go()},t.left);
}
function pauseIfNeeded(){
 const pause=document.hidden||!!document.querySelector('dialog[open]');
 if(suspended===pause)return;
 suspended=pause;
 if(pause){
  stopHold();
  for(const t of timers.values()){clearTimeout(t.id);t.left=Math.max(0,t.due-performance.now())}
  if(activeMotion){cancelAnimationFrame(anim);activeMotion.offset=performance.now()-activeMotion.since}
 }else{
  for(const [k,t] of timers)arm(k,t);
  if(activeMotion){activeMotion.since=performance.now()-activeMotion.offset;anim=requestAnimationFrame(tweenFrame)}
 }
}
function place(id,x,y,s=1){$(id).setAttribute('transform',`translate(${x} ${y}) scale(${s})`)}
function layout(){
 const ratio=root.clientWidth/Math.max(1,root.clientHeight);
 portrait=ratio<1.02;
 if(!portrait){
  root.setAttribute('viewBox','0 0 1600 900');
  const extra=Math.min(156,Math.max(0,(1600/ratio-900)/2));
  const wide=Math.min(145,Math.max(0,(900*ratio-1600)/2));
  dx=790;dy=465;scale=1+Math.min(.071,extra/1750);
  place('titleCard',40-wide*.78,36-extra*.62);
  place('mapButton',44-wide*.78,222-extra*.56);
  place('targetCard',48-wide*.78,503+extra*.65);
  place('actions',1250+wide*.73,106-extra*.62);
  place('bubble',1253+wide*.7,296-extra*.08);
  place('wizard',1421+wide*.7,585+extra*.12);
  place('count',1418+wide*.7,748+extra*.25);
  place('tapLabel',1160,811+extra*.41);
 }else{
  const vh=Math.max(1320,Math.min(1690,820/ratio));
  root.setAttribute('viewBox',`0 0 820 ${vh}`);
  const gap=(vh-1320);
  const top=20+gap*.1;
  place('titleCard',25,top,.97);
  place('actions',437,top+60,1.08);
  dx=410;scale=.905+Math.min(.107,gap/1700);dy=184+gap*.44+scale*410;
  const base=dy+scale*384+24+gap*.04;
  const side=Math.min(1.11,(vh-base-18)/342);
  place('targetCard',34,base,side);
  place('mapButton',615,base+8,.99);
  place('count',470,base+42,.93);
  place('bubble',420,base+103,.975);
  place('wizard',604,base+358,.87);
  if(vh-base<440){
   place('wizard',618,base+291,.742);
   place('bubble',390,base+84,.79);
   place('mapButton',612,base,.86);
   place('count',466,base+32,.86);
  }
 }
 $('holdLabel').setAttribute('font-size',portrait?26:23);
 $('sparkles').style.display=portrait?'none':'';
 $('tapLabel').style.display=portrait?'none':'';
 place('dialFrame',dx,dy,scale);
 if(handIndex>=0)pointAt(handIndex);
}
function restart(el,cls){
 el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);
}
function speak(a,b){
 $('sayA').textContent=a;$('sayB').textContent=b;
 for(const id of ['sayA','sayB']){
  const el=$(id);
  el.setAttribute('font-size',Math.min(34.5,253/[...el.textContent].length));
 }
 restart($('speechText'),'fade');
 $('live').textContent=`第 ${level.id} 關。${a}${b}`;
}
function usualSpeech(){
 if(level.mode==='coupled'&&mode==='play'&&moves<2)speak('先轉外圈，','內圈也會轉！');
 else speak('轉一轉，',`拼出${NAME[level.animal]}！`);
}
function progress(){
 const n=state.length,count=state.filter(r=>r===0).length;
 const predicted=level.start.filter(r=>!r).length;
 const stars=cleared.has(level.id)?3:Math.round(3*(mode==='preview'||mode==='mix'?predicted:count)/n);
 $('levelLabel').textContent=`第 ${level.id} 關`;
 $('counter').textContent=`${count} / ${n}`;
 const watching=mode==='preview';
 $('watching').style.display=watching?'':'none';
 $('markCount').style.display=$('counter').style.display=watching?'none':'';
 $('count').setAttribute('aria-label',watching?'先看一看，記住顏色':`已對齊 ${count} 圈，共 ${n} 圈`);
 $('markCount').firstElementChild.setAttribute('fill',count?'#32bb8f':'#b1b7b7');
 Array.from($('indicatorStars').children).forEach((e,i)=>{
  e.setAttribute('stroke',i<stars?'#eb9d27':'#d9b97f');
  e.setAttribute('fill',i<stars?'url(#amber)':'#fff9e8');
  e.classList.toggle('lit',i<stars);
 });
 bands.forEach((b,i)=>b.setAttribute('aria-label',`${ringName(i,n)}，${state[i]?'尚未對齊':'已對齊'}，點選順時針轉四分之一圈${level.mode==='coupled'&&i<n-1?'，也會帶動相鄰的內圈':''}`));
}
function targetVisibility(show){
 const dim=level.tier===2&&!show,fog=level.tier===3&&!show;
 mini.classList.toggle('dim',dim);mini.classList.toggle('fog',fog);
 $('peek').classList.toggle('show',fog);
}
function links(){
 $('connection').innerHTML=level.mode==='coupled'?geo.slice(0,-1).map((g,i)=>{
  const r=(g.inn+geo[i+1].out)/2;
  return `<g class="bridge" transform="rotate(${[56,124,238][i]}) translate(0 -${r})"><rect x="-10" y="-17" width="20" height="34" rx="10" fill="#233e58" stroke="#86f9ff" stroke-width="2.5"/><path d="M0-4V4M-4-1V-8A4 4 0 0 1 4-8V-5M4 1V8A4 4 0 0 1-4 8V5" stroke="#aeffff" stroke-width="2.7" stroke-linecap="round" fill="none"/></g>`;
 }).join(''):'';
}
function highlight(i,active){
 bands.forEach((b,j)=>{b.classList.toggle('hover',active&&j===i);b.classList.toggle('linked',active&&level.mode==='coupled'&&j===i+1)});
 Array.from($('connection').children).forEach((b,j)=>b.classList.toggle('on',active&&i===j));
}
function pointAt(i){
 handIndex=i;
 const [x,y]=pt(geo[i].middle,129);
 place('tipAt',dx+x*scale,dy+y*scale,scale*(portrait?.85:1));
 tutorial.classList.add('on');
}
function clearHelp(){
 cancel('attention');cancel('hint');appHint=false;handIndex=-1;
 tutorial.classList.remove('on');bands.forEach(b=>b.classList.remove('light'));highlight(-1,false);
}
function suggest(){
 if(mode!=='play')return;
 const [i]=solve(state,level.mode);
 if(i!=null)pointAt(i);
}
function idleHelp(){
 cancel('attention');
 if(level.id<=3&&moves===0)suggest();
 else if(level.id<=6)schedule('attention',7500,suggest);
}
function hint(){
 if(mode==='won')return;
 if(mode!=='play'){
  wantHint=true;
  if(mode==='preview')mix();
  return;
 }
 cancel('message');clearHelp();const path=solve(state,level.mode);if(!path?.length)return;
 const i=path[0];
 appHint=true;targetVisibility(true);highlight(i,true);
 bands[i].classList.add('light');pointAt(i);
 speak(`點一下${ringName(i,state.length)}，`,'跟著手指轉！');sounds.hint();
 schedule('hint',8400,()=>{clearHelp();targetVisibility(false);usualSpeech();idleHelp()});
}
function paintTurns(degrees){
 degrees.forEach((a,i)=>turns[i].setAttribute('transform',`rotate(${a})`));
 if(level.mode==='coupled')face.setAttribute('transform',`rotate(${degrees[degrees.length-1]})`);
}
function tweenFrame(time){
 const m=activeMotion;
 if(!m||suspended)return;
 const t=Math.min(1,Math.max(0,(time-m.since)/m.duration));
 const f=m.mixing?t*t*(3-2*t):1-Math.pow(1-t,3);
 paintTurns(m.from.map((a,i)=>a+(m.to[i]-a)*f));
 if(t<1)anim=requestAnimationFrame(tweenFrame);
 else{activeMotion=null;angles=m.to.slice();paintTurns(angles);m.done()}
}
function rotateTo(to,duration,done){
 activeMotion={from:angles.slice(),to,since:performance.now(),offset:0,mixing:mode==='mix',duration:reduceMotion.matches?1:duration,done};
 anim=requestAnimationFrame(tweenFrame);
}
function loadLevel(index,skip=false){
 stopHold();for(const k of Array.from(timers.keys()))cancel(k);
 cancelAnimationFrame(anim);cancelAnimationFrame(particleFrame);activeMotion=null;
 $('confetti').replaceChildren();$('wizard').classList.remove('celebrate');
 level=puzzle(index+1);atFinish=false;mode=skip?'play':'preview';moves=0;pending=[];wantHint=false;syncDiffs();
 geo=geometry(level.ringCount);state=skip?level.start.slice():level.start.map(()=>0);angles=state.map(s=>s*90);
 draw(big,level,true);draw(mini,level);
 big.setAttribute('class',mode);bands=Array.from(big.querySelectorAll('.band'));turns=bands.map(b=>b.querySelector('.turn'));face=big.querySelector('.animalTurn');
 clearHelp();links();paintTurns(angles);progress();targetVisibility(!skip);usualSpeech();save();
 if(skip){idleHelp();speak('重新開始，','再轉轉看！');schedule('message',1550,usualSpeech)}
 else schedule('mix',level.preview,mix);
}
function mix(){
 if(mode!=='preview')return;
 cancel('mix');mode='mix';big.setAttribute('class','mix');
 state=level.start.slice();progress();
 rotateTo(state.map(v=>v===3?-90:v*90),550,()=>{
  mode='play';big.setAttribute('class','play');targetVisibility(false);usualSpeech();progress();idleHelp();nextInput();
 });
}
function nextInput(){
 if(pending.length)act(pending.shift());
 else if(wantHint){wantHint=false;hint()}
}
function act(i){
 if(mode==='won'||suspended||holding||!(i>=0&&i<state.length))return;
 if(mode!=='play'){
  if(pending.length<3)pending.push(i);
  if(mode==='preview')mix();
  return;
 }
 cancel('message');clearHelp();highlight(i,true);
 const old=state;
 mode='turn';moves++;state=moved(state,i,level.mode);
 const dest=angles.map((a,j)=>old[j]!==state[j]?a+90:a);
 sounds.click();
 rotateTo(dest,315,()=>{
  const locks=bands.filter((b,j)=>old[j]&&!state[j]);
  locks.forEach(b=>restart(b,'lit'));
  mode='play';progress();highlight(-1,false);
  if(state.every(v=>!v)){win();return}
  if(locks.length){sounds.lock();restart($('lockCount'),'boop')}
  targetVisibility(false);usualSpeech();idleHelp();nextInput();
 });
}
function celebrate(){
 if(reduceMotion.matches)return;
 const pieces=Array.from({length:56},(_,i)=>{
  const a=(i*137.5)%360*rad,speed=185+Math.random()*300,el=document.createElementNS(NS,i%4===0?'path':'rect');
  if(i%4===0)el.setAttribute('d','M0-13Q3-2 11 0Q3 2 0 13Q-3 2-11 0Q-3-2 0-13');
  else for(const [key,value] of Object.entries({x:-5,y:-8,width:10,height:16,rx:3}))el.setAttribute(key,value);
  el.setAttribute('fill',i%4===0?'#ffce48':Object.values(PALETTE)[i%6][0]);
  $('confetti').appendChild(el);
  return {el,ax:Math.cos(a),ay:Math.sin(a),speed,spin:(Math.random()-.5)*640};
 });
 const since=performance.now();
 function step(now){
  const t=Math.max(0,(now-since)/1000);
  if(t>1.54){$('confetti').replaceChildren();return}
  for(const p of pieces){
   const radius=138+p.speed*(1-Math.exp(-t*2.6));
   p.el.setAttribute('transform',`translate(${dx+p.ax*radius*scale} ${dy+(p.ay*radius+t*t*162-134*t)*scale}) rotate(${p.spin*t})`);
   p.el.setAttribute('opacity',Math.min(1,t*12,(1.55-t)*2.3));
  }
  particleFrame=requestAnimationFrame(step);
 }
 particleFrame=requestAnimationFrame(step);
}
function win(){
 mode='won';pending=[];wantHint=false;clearHelp();stopHold();
 const oldSize=cleared.size;cleared.add(level.id);save();progress();targetVisibility(true);
 big.setAttribute('class','won');$('wizard').classList.add('celebrate');
 speak('拼好了！','好厲害！');sounds.yay();celebrate();
 schedule('advance',1600,()=>loadLevel(level.id));
}
function finishGame(){
 atFinish=true;
 $('finishHeading').textContent='拼好了！';
 $('finishText').textContent=`你已經完成 ${cleared.size} 關，再轉一題吧！`;
 $('again').textContent='再玩一次';
 showModal('finish');
}
function firstRemaining(){
 let id=1;
 while(cleared.has(id))id++;
 return id-1;
}
function showModal(id){
 stopHold();
 const el=$(id);el.showModal();pauseIfNeeded();
}
function closeModal(el){
 el.close();pauseIfNeeded();
}
function openLevels(){
 if(mode==='won'&&!atFinish)return;
 if($('finish').open)closeModal($('finish'));
 $('total').textContent=`已完成 ${cleared.size} 關`;
 const last=Math.max(level.id,...cleared,1), from=Math.max(1,last-11);
 $('tiers').innerHTML=`<section class="tier">
 <div class="tierLine"><b>${DIFFS[diff].name}</b><span>${DIFFS[diff].tip}</span></div><div class="row">
 ${Array.from({length:last-from+1},(_,i)=>{
  const id=from+i, L=puzzle(id);
  return `<button class="pick ${L.animal==='BUNNY'?'bunny':''} ${level.id===id?'chosen':''} ${cleared.has(id)?'done':''}" data-level="${id}" aria-current="${level.id===id}" aria-label="第 ${id} 關，${NAME[L.animal]}${cleared.has(id)?'，已完成':''}"><svg viewBox="-109 -109 218 218" aria-hidden="true"><use href="#${L.animal}"/></svg>${id}</button>`;
 }).join('')}
 </div></section>`;
 showModal('levels');
 $('levels').querySelector('.chosen').scrollIntoView({block:'nearest'});
}
function enlarge(){
 if(mode==='won')return;
 draw($('targetLarge'),level);
 $('zoomText').textContent=level.mode==='independent'?'讓大轉盤的顏色和這裡一樣。':'先對齊最外圈，再一圈一圈往內轉。';
 showModal('zoom');
}
function stopHold(){
 if(holding){cancelAnimationFrame(holding.frame);clearTimeout(holding.timer);holding=null}
 $('resetBtn').classList.remove('down');
 $('progress').style.strokeDashoffset='1';
}
function finishHold(){
 if(!holding||suspended)return;
 stopHold();sounds.reset();loadLevel(level.id-1,true);restart($('resetBtn'),'wiggle');
}
function startHold(pointer){
 if(mode==='won'||suspended||holding)return;
 cancel('message');const now=performance.now();holding={pointer,now};
 $('resetBtn').classList.add('down');
 function step(t){
  if(!holding)return;
  const fraction=Math.min(1,Math.max(0,(t-now)/800));
  $('progress').style.strokeDashoffset=1-fraction;
  if(fraction<1)holding.frame=requestAnimationFrame(step);
 }
 holding.frame=requestAnimationFrame(step);
 holding.timer=setTimeout(finishHold,800);
}
function endHold(id){
 if(!holding||holding.pointer!==id)return;
 if(performance.now()-holding.now>=800)finishHold();
 else{
  stopHold();restart($('resetBtn'),'wiggle');
  if(mode==='play'||mode==='preview'){
   speak('按住重置，','等金圈繞一圈！');schedule('message',1900,()=>{if(!appHint&&mode!=='won')usualSpeech()});
  }
 }
}
function positionIn(el,event){
 const p=root.createSVGPoint();p.x=event.clientX;p.y=event.clientY;
 return p.matrixTransform(el.getScreenCTM().inverse());
}
function ringAt(distance,layout=geo){
 // Radial boundaries overlap on purpose. The innermost eligible band wins.
 for(let i=layout.length-1;i>=0;i--){
  if(distance>=layout[i].inn-14&&distance<=layout[i].out+14)return i;
 }
 if(distance>layout[0].out&&distance<=383)return 0;
 return -1;
}
function hit(e){
 const p=positionIn($('dialFrame'),e);
 return ringAt(Math.hypot(p.x,p.y));
}
function bindButton(id,fn){
 const el=$(id);el.addEventListener('click',fn);
 el.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)fn()}
 });
}
function bind(){
 document.addEventListener('visibilitychange',pauseIfNeeded);
 window.addEventListener('resize',layout);
 window.addEventListener('blur',stopHold);
 document.addEventListener('pointerdown',wake,{capture:true,passive:true});
 document.addEventListener('keydown',wake,true);
 bindButton('hintBtn',hint);bindButton('mapButton',openLevels);bindButton('soundBtn',muteToggle);bindButton('targetCard',enlarge);
 $('titleCard').addEventListener('click',openLevels);$('titleCard').style.cursor='pointer';
 $('dialFrame').addEventListener('click',e=>{
  if(e.button>0||mode==='won')return;
  const el=e.target.closest('[data-spin]');
  const idx=!e.detail&&el?Number(el.dataset.spin):hit(e);
  if(idx>=0)act(idx);
  else if(mode==='play'){restart(big.querySelector('.faceDance'),'bop');sounds.hint();suggest()}
 });
 big.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.hasAttribute('data-spin')){
   e.preventDefault();if(!e.repeat)act(+e.target.dataset.spin);
  }
 });
 let hovered=-1;
 $('dialFrame').addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||mode!=='play'||appHint)return;
  const i=hit(e);if(i!==hovered){hovered=i;highlight(i,true)}
 });
 $('dialFrame').addEventListener('pointerleave',()=>{hovered=-1;if(!appHint&&mode==='play')highlight(-1,false)});
 const reset=$('resetBtn');
 reset.addEventListener('contextmenu',e=>e.preventDefault());
 reset.addEventListener('pointerdown',e=>{
  if(e.button!==0||holding)return;
  e.preventDefault();reset.setPointerCapture(e.pointerId);startHold(e.pointerId);
 });
 reset.addEventListener('pointermove',e=>{
  if(holding?.pointer!==e.pointerId)return;
  const p=positionIn(reset,e);if(Math.hypot(p.x,p.y)>74)stopHold();
 });
 reset.addEventListener('pointerup',e=>endHold(e.pointerId));
 for(const type of ['pointercancel','lostpointercapture'])reset.addEventListener(type,e=>{if(holding?.pointer===e.pointerId)stopHold()});
 reset.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('key')}});
 reset.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();endHold('key')}});
 reset.addEventListener('blur',()=>{if(holding?.pointer==='key')stopHold()});
 document.querySelectorAll('dialog').forEach(d=>{
  d.addEventListener('close',()=>{
   pauseIfNeeded();
   if(!document.querySelector('dialog[open]')&&atFinish&&d.id==='levels')finishGame();
  });
  if(d.id==='finish'){d.addEventListener('cancel',e=>{e.preventDefault();openLevels()});return}
  const close=d.querySelector('.close');
  close.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
  close.addEventListener('click',()=>closeModal(d));
  d.addEventListener('click',e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal(d);
  });
 });
 $('targetLarge').addEventListener('click',()=>closeModal($('zoom')));
 $('tiers').addEventListener('click',e=>{
  const b=e.target.closest('[data-level]');if(!b)return;
  closeModal($('levels'));loadLevel(+b.dataset.level-1);
 });
 $('browse').addEventListener('click',openLevels);
 $('again').addEventListener('click',()=>{closeModal($('finish'));loadLevel(firstRemaining())});
}
function boot(){
 try{
  addPaint();runSelfCheck();
  layout();syncSound();bind();
  const index=Number.isInteger(stored.level)&&stored.level>=1?stored.level-1:0;
  syncDiffs();
  const bar=$('diffs');
  if(bar)bar.addEventListener('click',e=>{const b=e.target.closest('[data-diff]');if(b)chooseDiff(b.dataset.diff)});
  loadLevel(index);pauseIfNeeded();
 }catch(e){
  $('report').hidden=false;
  $('report').textContent='遊戲檢查未通過，請重新開啟網頁。\n'+e.message;
  throw e;
 }
}
boot();
