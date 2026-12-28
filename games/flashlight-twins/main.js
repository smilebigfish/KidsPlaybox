'use strict';
const $=id=>document.getElementById(id);
const game=$('game'),board=$('board'),friend=$('friend'),goal=$('goal'),bubble=$('bubble'),choices=$('choices');
const DIFFS=['easy','normal','hard'], DIFF_NAMES=['簡單','普通','困難'];
const store=window.KPBStorage('flashlight-twins');
function readMode(){try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}return 1}
function persistMode(){try{store.set('diff',DIFFS[mode])}catch{}}
function paintDiff(){
 const name=DIFF_NAMES[mode];
 choices.textContent=name;
 choices.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
}
function setDiff(key){
 const i=DIFFS.indexOf(key);
 if(i<0||i===mode)return;
 stopHold();mode=i;persistMode();clickSound();start()
}
const CONFIG=[
 {cols:2,rows:2,show:3000,poses:[0,1]},
 {cols:3,rows:2,show:3500,poses:[0,1,2,3]},
 {cols:4,rows:2,show:4000,poses:[0,1,2,3,4,5,6,7]}
];
const colors=['#357ec3','#148679','#9a59b7','#d65c40','#455eb4','#ba4878'];
// Each vector is a single asymmetric silhouette. Negative spaces are transparent.
const shapes=[
 ['小鳥','M3 87L34 57Q7 43 17 8L53 37L60 26C66 15 81 15 86 27L99 33L87 38Q87 72 62 77L69 89H77Q80 89 79 93H45Q42 91 45 89H49L42 77L32 73L20 87ZM48 78L55 89H63L56 78ZM80 29a3.1 3.1 0 1 1-6.2 0a3.1 3.1 0 1 1 6.2 0'],
 ['小兔','M28 55C12 51 5 68 16 76Q19 79 24 78C27 90 35 92 46 92H85C90 87 83 81 75 81L73 68C98 62 96 43 80 35C91 8 78 -2 68 32L63 33C53 -9 35 3 51 39L45 48Q36 48 28 55ZM80 47a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
 ['小魚','M26 45Q37 34 43 33Q47 18 68 11L65 30Q89 33 99 55Q88 78 57 80Q52 91 36 90L39 77L25 65L4 84L10 54L4 26ZM82 50a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
 ['小恐龍','M4 43Q19 64 43 49Q54 44 54 25Q56 7 76 7Q95 8 96 33L73 34L74 39L90 39Q85 49 72 47L70 55L84 58L82 65L68 63L64 74L69 88H76V94H55L49 78H37L31 89H39V94H17L24 73Q7 64 4 43ZM75 20a3.1 3.1 0 1 1-6.2 0a3.1 3.1 0 1 1 6.2 0'],
 ['大象','M10 48Q12 25 42 28Q70 3 90 34L92 63Q92 68 98 63V76Q82 89 80 60L72 61L72 90H56L54 70H36L34 90H17L16 57L10 72L5 75L2 66L6 62ZM80 38a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
 ['小鴨','M6 44L30 54L53 49C33 27 59 3 77 19Q82 23 84 32L98 35L96 43L81 44L75 51Q92 63 75 79C60 92 24 89 14 72Q8 64 6 44ZM75 29a3.3 3.3 0 1 1-6.6 0a3.3 3.3 0 1 1 6.6 0'],
 ['鯨魚','M2 14Q15 14 21 25Q27 14 43 14Q42 32 26 37Q28 51 42 45C65 16 100 36 97 63Q95 85 58 85Q14 84 15 37Q3 34 2 14ZM85 56a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0'],
 ['小狗','M14 51Q3 47 5 29Q9 24 12 30Q15 42 26 42H48L57 25L53 7Q67 11 72 21Q83 22 84 34L97 36Q100 53 76 53L70 67V83Q80 83 78 92H58L55 68H38L32 83Q43 83 40 92H17L18 65ZM76 32a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
 ['小貓','M29 85C-1 87 0 44 15 41C24 39 24 47 18 52Q7 72 30 75Q25 53 53 44Q47 36 49 11L65 22H76L90 10L91 32Q92 51 75 54L74 83Q87 82 85 92H29ZM69 34a2.9 2.9 0 1 1-5.8 0a2.9 2.9 0 1 1 5.8 0M85 34a2.9 2.9 0 1 1-5.8 0a2.9 2.9 0 1 1 5.8 0'],
 ['小馬','M6 36Q18 26 29 42H51Q57 18 69 20L74 6L80 23L98 41L90 52L78 46L71 66L79 93H65L55 70H39L30 93H16L24 66L21 49Q19 47 17 55L5 72Q1 48 6 36ZM80 33a3 3 0 1 1-6 0a3 3 0 1 1 6 0']
];
// Pre-sampled 5x5 masks, one bit per cell with at least 30% SVG coverage.
const gridMasks=[13056960,15202692,5242240,10958744,11534272,4702080,1014112,10976672,15185792,10977024];
function canonicalMask(mask,pose){
 const cells=[];let minX=5,minY=5,res=0;
 for(let i=0;i<25;i++)if(mask&(1<<i)){
  let x=i%5,y=Math.floor(i/5);
  for(let r=0;r<(pose&3);r++)[x,y]=[4-y,x];
  if(pose>=4)x=4-x;
  minX=Math.min(minX,x);minY=Math.min(minY,y);cells.push([x,y]);
 }
 for(const [x,y] of cells)res|=1<<(5*(y-minY)+x-minX);
 return res;
}
const masks=[];
function face(id,pose,color){return {id,pose,color,mask:masks[id][pose]}}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a,random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function puzzle(mode,id,pose,color,random=Math.random){
 const c=CONFIG[mode],target=face(id,pose,color);
 const windows=c.poses.map(k=>face(id,(pose&4)^((pose+k)%4)^(k&4),color));
 const others=shuffle(shapes.map((_,i)=>i).filter(i=>i!==id),random);
 while(windows.length<c.cols*c.rows)windows.push(face(others.pop(),0,color));
 shuffle(windows,random);
 return {mode,target,windows,color}
}
function check(ok,msg){if(!ok)throw Error(msg)}
function verify(p){
 const {target,windows,mode,color}=p,c=CONFIG[mode];
 check(windows.length===c.cols*c.rows,'窗戶數量錯誤');
 check(target.color===color&&windows.every(w=>w.color===color),'圖案顏色不一致');
 check(windows.filter(w=>w.mask===target.mask).length===1,'答案數量錯誤');
 check(windows.every(w=>((w.id===target.id&&w.pose===target.pose)===(w.mask===target.mask))),'方向比對錯誤');
 check(new Set(windows.map(w=>w.mask)).size===windows.length,'圖案重複');
 return p;
}
function runSelfCheck(){
 const all=new Set();
 masks.length=0;
 shapes.forEach(([name],id)=>{
  const mask=gridMasks[id],orbit=Array.from({length:8},(_,i)=>canonicalMask(mask,i));
  check(new Set(orbit).size===8&&orbit.every(m=>m&&!all.has(m)),name+' 方向檢查失敗');
  orbit.forEach(m=>all.add(m));masks.push(orbit)
 });
 // Thirty reproducible test cases only. Play never uses a level list.
 let seed=818;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const cases=CONFIG.flatMap((_,m)=>shapes.map((_,i)=>puzzle(m,i,i%8,colors[i%colors.length],rand)));
 check(cases.length===30,'測試題數錯誤');cases.forEach(verify);
 for(let m=0;m<3;m++)for(let i=0;i<shapes.length;i++)for(let k=0;k<8;k++)verify(puzzle(m,i,k,colors[0],rand));
 console.info('SELF_CHECK PASSED: 30/30 levels verified');
}
let audioCtx=null, muted=false, master;
function unlock(){
 if(muted)return;
 try{
  if(!audioCtx){
   audioCtx=new (window.AudioContext||window.webkitAudioContext)();
   master=audioCtx.createGain();master.gain.value=.58;master.connect(audioCtx.destination)
  }
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
 }catch{}
}
function tone(hz,dur,vol,delay=0,end=hz){
 if(muted||!master)return;
 const t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)
}
function clickSound(){tone(470,.105,.18,0,785);tone(890,.09,.08,.016,920)}
function success(){[523.25,659.25,783.99,1046.5].forEach((n,i)=>tone(n,.84,.16,.12+i*.052))}
let mode=readMode(),p,total=0,phase='boot',tiles=[],peekTimer,roundTimer,hintTimer,previewFrame,holdFrame,holding=null,bag=[];
const track=$('memoryTrack'),reset=$('reset'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
function layout(){
 const w=game.clientWidth,h=game.clientHeight,tall=w/h<1.12;
 game.classList.toggle('tall',tall);
 const unit=tall?Math.min(w/685,h/1010):Math.min(w/1240,h/706);
 document.documentElement.style.fontSize=unit+'px';
 const c=CONFIG[mode],cols=tall&&w/h<(mode===2?.585:.54)?2:c.cols,rows=c.rows*c.cols/cols;
 const start=h*(tall?.435:.366),end=h*(tall?.965:.941);
 const gap=Math.max(6,Math.round(tall?Math.min(w*.043,h*.016):unit*(mode===2?19:28)));
 const rightLimit=w*.958-258*unit;
 const available=tall?w*.908:rightLimit-w*.065;
 const size=Math.floor(Math.min((available-gap*(cols-1))/cols,(end-start-gap*(rows-1))/rows));
 const gridWidth=size*cols+(cols-1)*gap;
 board.style.left=(tall?w/2:Math.min(w/2,rightLimit-gridWidth/2))+'px';
 board.style.setProperty('--cols',cols);board.style.setProperty('--gap',gap+'px');board.style.setProperty('--s',size+'px');
 board.style.top=(start+(end-start-size*rows-gap*(rows-1))*.5)+'px';
 // Split a narrow gutter at its midpoint, preserving the extra 14 px on outer edges.
 const cut=Math.max(0,14-gap/2)+'px';
 Array.from(board.children).forEach((tile,i)=>{
  tile.style.setProperty('--cropL',i%cols===0?'0px':cut);
  tile.style.setProperty('--cropR',i%cols===cols-1?'0px':cut);
  tile.style.setProperty('--cropT',i<cols?'0px':cut);
  tile.style.setProperty('--cropB',i>=(rows-1)*cols?'0px':cut)
 });
}
function animal(a){
 return '<svg aria-hidden="true" class="animal" viewBox="0 0 100 100" style="color:'+a.color+'"><path fill-rule="evenodd" transform="translate(50 50) scale('+(a.pose>=4?-1:1)+' 1) rotate('+(a.pose%4)*90+') translate(-50 -50)" d="'+shapes[a.id][1]+'"/></svg>'
}
const panels=['left','right'].map(side=>'<div class="door '+side+'"><svg viewBox="0 0 100 200" preserveAspectRatio="none"><use href="#panel"/></svg></div>').join('');
function stars(won=false){
 const n=won&&total%3===0?3:total%3;
 $('stars').innerHTML=[0,1,2].map(i=>'<svg viewBox="0 0 38 38" class="'+(i<n?'earned':'')+(won&&i===n-1?' new':'')+'"><use href="#star"/></svg>').join('');
 $('count').textContent='已找到 '+total+' 組';
}
function celebrate(tile){
 if(reduced.matches||!tile.animate)return;
 const r=tile.getBoundingClientRect(),origin=game.getBoundingClientRect();
 for(let i=0;i<17;i++){
  const angle=Math.PI*2*i/17,el=document.createElement('span'),size=r.width*(.065+Math.random()*.085);
  const dx=Math.sin(angle)*r.width,dy=Math.cos(angle)*r.width;
  el.className='particle';el.innerHTML='<svg viewBox="0 0 38 38"><use href="#'+(i%3?'star':'spark')+'"/></svg>';
  el.style.cssText='color:'+['#ffb11e','#ff8650','#ffda4f','#62caa9'][i%4]+';width:'+size+'px;left:'+(r.left-origin.left+(r.width-size)/2)+'px;top:'+(r.top-origin.top+(r.height-size)/2)+'px';
  game.append(el);
  const mov=(d,y,s)=>'translate('+dx*d+'px,'+(dy*d+y)+'px) scale('+s+') rotate('+i*d*21+'deg)';
  const anim=el.animate([{transform:mov(.22,0,.1),opacity:0},{transform:mov(.65,0,1.05),opacity:1,offset:.36},{transform:mov(1,r.height*.3,.45),opacity:0}],{delay:i*8,duration:820,easing:'ease-out',fill:'both'});
  anim.onfinish=()=>el.remove()
 }
}
function clearHint(){
 clearTimeout(hintTimer);goal.classList.remove('flash');
 tiles.forEach(t=>t.classList.remove('hint'))
}
function closePeek(){
 clearTimeout(peekTimer);
 tiles.forEach(t=>{if(t.classList.contains('peek')){t.classList.remove('peek','open');t.setAttribute('aria-expanded','false')}});
 friend.classList.remove('lit');
}
function preview(){
 phase='memory';bubble.textContent='記住位置喔！';
 tiles.forEach(t=>{t.className='window open';t.setAttribute('aria-expanded','true')});
 const duration=CONFIG[mode].show,begin=performance.now();
 track.style.strokeDashoffset=0;
 function step(now){
  const elapsed=Math.max(0,now-begin);
  track.style.strokeDashoffset=Math.min(100,100*elapsed/duration);
  if(elapsed<duration){previewFrame=requestAnimationFrame(step);return}
  tiles.forEach(t=>{t.className='window';t.setAttribute('aria-expanded','false')});
  phase='find';bubble.textContent='找一找一樣的！';tone(430,.12,.08,0,290)
 }
 previewFrame=requestAnimationFrame(step)
}
function start(first=false){
 cancelAnimationFrame(previewFrame);clearTimeout(roundTimer);clearHint();closePeek();
 friend.classList.remove('happy');
 document.querySelectorAll('.particle').forEach(e=>e.remove());
 if(!bag.length){
  bag=shuffle(shapes.map((_,i)=>i),Math.random);
  if(bag[bag.length-1]===p?.target.id)bag.unshift(bag.pop())
 }
 if(first)bag.splice(bag.indexOf(0),1);
 const id=first?0:bag.pop(),color=first?colors[0]:pick(colors.filter(c=>c!==p?.color));
 const pose=first||mode===0?0:mode===1?pick([0,4]):Math.floor(Math.random()*8);
 p=puzzle(mode,id,pose,color);
 if(first&&mode===1)p.windows=shuffle([face(0,3,color),p.target,face(1,0,color),face(2,0,color),face(0,2,color),face(0,1,color)],Math.random);
 verify(p);
 paintDiff();
 goal.innerHTML=animal(p.target);
 $('target').setAttribute('aria-label','尋找目標，'+shapes[id][0]);
 const boardFocused=board.contains(document.activeElement);
 board.replaceChildren();
 tiles=p.windows.map((a,i)=>{
  const t=document.createElement('button');
  t.setAttribute('aria-label','第 '+(i+1)+' 扇窗戶');
  t.innerHTML='<div class="interior"><div class="glow"></div><div class="art">'+animal(a)+'</div>'+panels+'</div>';
  t.onclick=()=>reveal(i);
  board.append(t);return t
 });
 layout();
 if(boardFocused)tiles[0].focus({preventScroll:true});
 stars();preview()
}
function reveal(i){
 unlock();
 if(phase==='memory'){
   if(!bubble.classList.contains('flash')){
    bubble.classList.add('flash');bubble.onanimationend=()=>bubble.classList.remove('flash');
   }
   return
 }
 if(phase!=='find')return;
 const t=tiles[i],a=p.windows[i];
 clearHint();closePeek();clickSound();
 t.setAttribute('aria-expanded','true');t.classList.add('open');friend.classList.add('lit');
 if(a.mask===p.target.mask){
  phase='won';total++;stars(true);t.classList.add('win');friend.classList.add('happy');
  bubble.textContent='找到了！好厲害！';success();celebrate(t);
  roundTimer=setTimeout(()=>start(),1500);
 }else{
  t.classList.add('peek');
  bubble.textContent=a.id===p.target.id?'看看方向喔！':'再找找看！';
  tone(390,.14,.14,.19,300);tone(330,.15,.12,.29,260);
  peekTimer=setTimeout(()=>{closePeek();bubble.textContent='找一找一樣的！'},1200);
 }
}
function hint(){
 if(phase==='won')return;
 clearHint();closePeek();tone(740,.32,.14);tone(987,.41,.12,.09);
 void goal.offsetWidth;goal.classList.add('flash');
 const idx=p.windows.findIndex(a=>a.mask===p.target.mask);
 tiles[idx].classList.add('hint');bubble.textContent='看看發光的窗！';
 hintTimer=setTimeout(()=>{clearHint();bubble.textContent=phase==='memory'?'記住位置喔！':'找一找一樣的！'},1570)
}
function stopHold(short=false){
 if(!holding)return;
 cancelAnimationFrame(holdFrame);holding=null;$('hold').setAttribute('stroke-dashoffset','100');
 if(short){reset.classList.remove('pinging');void reset.offsetWidth;reset.classList.add('pinging')}
}
function completeHold(){
 stopHold();total=0;bag=[];clickSound();start()
}
function beginHold(id){
 if(holding)return;
 holding={id,start:performance.now()};
 function frame(now){
  if(!holding)return;
  const fraction=Math.min(1,Math.max(0,(now-holding.start)/800));
  $('hold').setAttribute('stroke-dashoffset',100-fraction*100);
  if(fraction===1)completeHold();else holdFrame=requestAnimationFrame(frame)
 }
 holdFrame=requestAnimationFrame(frame)
}
function release(id){
 if(holding?.id!==id)return;
 if(performance.now()-holding.start>=800)completeHold();else stopHold(true)
}
function connect(){
 window.addEventListener('resize',layout);
 if(window.ResizeObserver)new ResizeObserver(layout).observe(game);
 document.addEventListener('pointerdown',unlock,{passive:true});
 document.addEventListener('keydown',unlock);
 document.addEventListener('contextmenu',e=>e.preventDefault());
 choices.onclick=()=>{window.KPBDiffPicker?.open()};
 $('hint').onclick=hint;
 $('sound').onclick=()=>{
  muted=!muted;
  if(master)master.gain.value=muted?0:.58;
  $('sound').setAttribute('aria-pressed',muted);
  $('sound').setAttribute('aria-label',muted?'開啟音效':'關閉音效');
  if(!muted){unlock();clickSound()}
 };
 reset.onpointerdown=e=>{
  if(e.button!==0||holding)return;
  reset.setPointerCapture(e.pointerId);beginHold(e.pointerId)
 };
 reset.onpointermove=e=>{
  if(holding?.id!==e.pointerId)return;
  const b=reset.getBoundingClientRect();
  if(e.clientX<b.left-6||e.clientX>b.right+6||e.clientY<b.top-6||e.clientY>b.bottom+6)stopHold()
 };
 reset.onpointerup=e=>release(e.pointerId);
 reset.onlostpointercapture=reset.onpointercancel=e=>{if(holding?.id===e.pointerId)stopHold()};
 reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)beginHold('key')}};
 reset.onkeyup=e=>{if([' ','Enter'].includes(e.key))release('key')};
 reset.onblur=()=>stopHold();
 window.addEventListener('blur',()=>stopHold());
 document.addEventListener('visibilitychange',()=>{
  stopHold();
  if(!document.hidden&&phase==='memory'){clearHint();cancelAnimationFrame(previewFrame);preview()}
 });
}
try{
 runSelfCheck();
 for(const [x,y,size] of [[8,43,25],[12,40,10],[16,72,16],[5,78,10],[90,29,17],[95,75,20],[76,13,11],[24,27,14]]){
  game.insertAdjacentHTML('beforeend','<svg class="twinkle" aria-hidden="true" viewBox="0 0 32 40" style="top:'+y+'%;left:'+x+'%;width:'+size+'rem;animation-delay:-'+(x%4)+'s"><use href="#spark"/></svg>')
 }
 window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff});
 start(true);connect()
}catch(e){
 $('diagnostic').hidden=false;$('diagnostic').textContent='遊戲啟動檢查失敗，請重新開啟檔案。'+e.message;
 throw e
}
