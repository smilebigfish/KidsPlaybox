// game.js
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const board=$('main'), play=$('#play'), buddy=$('#buddy'), bubble=$('#bubble span'), modes=all('nav button'),reset=$('#reset'),ring=$('#ring');
document.body.insertAdjacentHTML('afterbegin',paints);
buddy.insertAdjacentHTML('beforeend',fox());
modes.forEach((el,i)=>el.insertAdjacentHTML('beforeend',[icon.box,icon.abc,icon.cup][i]+icon.shine));
const key='ABC.sound.treasure.collection.v1',letters=items.map(i=>i.letter);
const unlocked=new Set();
function storageError(){$('#storage').textContent='瀏覽器未開放儲存，本次收藏只保留到關閉遊戲。'}
try{
 const saved=JSON.parse(KPBStorage('abc-sound-treasure').get(key)||'[]');
 if(Array.isArray(saved))saved.forEach(a=>{if(letters.includes(a))unlocked.add(a)});
}catch{storageError()}
function save(){try{KPBStorage('abc-sound-treasure').set(key,JSON.stringify([...unlocked]))}catch{storageError()}}
const KEYS=['easy','normal','hard'],LABELS=['簡單','普通','困難'],CHOICES=[2,3,4],diffStore=window.KPBStorage?.('abc-sound-treasure');
let diff=Math.max(0,KEYS.indexOf(diffStore?.get('diff')||'easy'));
if(diff<0)diff=0;
let mode=0,caseIndex=0,round=null,previous=null,isAnimating=false,portrait=false,bag=[];
function choiceCount(){return CHOICES[diff]}
function paintDiff(){
 const label=LABELS[diff],btn=$('#diff');
 btn.textContent=label;btn.setAttribute('aria-label','目前難度'+label+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0||i===diff)return;
 diff=i;diffStore?.set('diff',key);paintDiff();sounds.sfx('tap');
 if(mode!==2)next();
}
let epoch=0,firstListen=true,viewed=null;
const timers=new Map();
function removeTimer(name){clearTimeout(timers.get(name));timers.delete(name)}
function later(name,fn,ms){removeTimer(name);timers.set(name,setTimeout(()=>{timers.delete(name);fn()},ms))}
function clean(){
 ++epoch;
 timers.forEach(clearTimeout);timers.clear();isAnimating=false;
 buddy.classList.remove('talk','happy');
}
function shuffled(list){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function makeTrial(m,prev,pool,preferred=null){
 if(!pool.length){
  const order=shuffled(items);
  pool.push(...order.filter(i=>unlocked.has(i.letter)),...order.filter(i=>!unlocked.has(i.letter)));
 }
 let index=pool.findIndex(i=>i.letter===preferred&&i.letter!==prev);
 if(index<0)index=pool.length-1;
 if(pool[index].letter===prev){
  if(pool.length===1)pool.unshift(...shuffled(items.filter(i=>i.letter!==prev)));
  index=pool.length-2;
 }
 const target=pool.splice(index,1)[0];
 const n=choiceCount(),others=shuffled(items.filter(i=>i.letter!==target.letter)).slice(0,n-1);
 const choices=preferred&&target.letter===preferred?items.slice(0,n):shuffled([target,...others]);
 return {target,choices};
}
function fit(){
 const w=$('#screen').clientWidth,h=$('#screen').clientHeight;
 portrait=w/h<1.03;
 board.classList.toggle('portrait',portrait);
 const z=Math.min(w/board.offsetWidth,h/board.offsetHeight);
 board.style.transform='scale('+z+')';
 board.style.left=(w-board.offsetWidth)/2+'px';board.style.top=(h-board.offsetHeight)/2+'px';
 document.body.style.setProperty('--grid',Math.max(14,z*24)+'px');
 if($('#plank'))$('#plank').innerHTML=shelf($('#stage').offsetWidth);
}
function restart(el,name,ms){
 if(!el)return;
 el.classList.remove(name);void el.offsetWidth;el.classList.add(name);
 if(ms)later(name,()=>el.classList.remove(name),ms);
}
function message(line,special=''){
 bubble.textContent='';
 if(!special||!line.includes(special)){bubble.textContent=line;return}
 const i=line.lastIndexOf(special),em=document.createElement('em');
 em.textContent=special;bubble.append(line.slice(0,i),em,line.slice(i+special.length));
}
function defaultMessage(){
 if(mode===2){message('Look at all your treasures!');return}
 const a=round.target.letter;
 message(mode===0?'Find the treasure for '+a+'!':'Tap the letter '+a+'!',a);
}
function replay(){
 if(isAnimating||mode===2)return;
 removeTimer('retry');removeTimer('restore');
 defaultMessage();restart(buddy,'talk',1350);
 return sounds.speakEn(mode===0?round.target.phonicsPrompt:round.target.letter);
}
function clue(){
 const el=$('.card[data-letter="'+round.target.letter+'"]');
 restart(el,'clue',1400);
}
function palette(i){
 const a=i.color.slice(1).match(/../g).map(n=>Math.round(parseInt(n,16)*.65+255*.35));
 return '--ink:'+i.color+';--bg:'+i.pastelBg+';--edge:rgb('+a.join(',')+');';
}
const cases=['Aa','A','a'];
function display(i){
 const upper=i.letter,lower=upper.toLowerCase();
 return [upper+lower,upper,lower][caseIndex];
}
function variants(){
 all('#cases button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===caseIndex)));
 all('.letter').forEach((b,j)=>{
  if(b.classList.contains('revealed'))return;
  const a=round.choices[j],v=display(a);
  b.querySelector('span').textContent=v;
  b.style.setProperty('--letter-size',(caseIndex===0?('WM'.includes(a.letter)?96:117):155)+'px');
  b.setAttribute('aria-label',v);
 });
}
function renderRound(){
 clean();
 const a=round.target,L=a.letter;
 board.dataset.mode=mode;
 const prompt=mode===0?`<button id="letter" style="${palette(a)}" aria-label="Listen to ${L}"><span class="glyph">${L}</span>${icon.sound}</button>
 <button class="pad" id="question">${icon.sound}<span>Which one starts with <em>${L}</em>?</span></button>`:
 `<button class="pad" id="question">${icon.waves}${icon.sound}<span>Which letter is <em>${L}</em>?</span>${icon.waves}</button>
 <div class="pad" id="cases" role="group" aria-label="字母大小寫">${cases.map((v,i)=>`<button title="${['大小寫','大寫','小寫'][i]}">${v}</button>`).join('')}</div>`;
 const cards=round.choices.map(i=>{
  const style=palette(i)+'--label:'+(i.word.length>7?30:37)+'px';
  return `<button data-letter="${i.letter}" class="card ${mode===1?'letter':'object'}" style="${style}" aria-label="${i.word}">${mode===0?picture(i)+'<span class="word"><em>'+i.letter+'</em>'+i.word.slice(1)+'</span>':'<span></span>'}${icon.party}</button>`;
 }).join('');
 play.innerHTML=`<div id="prompt">${prompt}</div><div id="stage"><div id="plank"></div><div id="cards">${cards}</div></div>`;
 $('#plank').innerHTML=shelf($('#stage').offsetWidth);
 $('#question').onclick=replay;
 if(mode===0)$('#letter').onclick=replay;
 else{
  variants();
  all('#cases button').forEach((b,j)=>b.onclick=()=>{caseIndex=j;variants();sounds.sfx('tap');if(!isAnimating)replay()});
 }
 all('.card').forEach((b,i)=>b.onclick=()=>answer(b,round.choices[i]));
 defaultMessage();
}
function next(preferred=null){
 round=makeTrial(mode,previous,bag,preferred);previous=round.target.letter;
 renderRound();
}
function answer(btn,i){
 if(isAnimating)return;
 removeTimer('retry');removeTimer('restore');removeTimer('clue');removeTimer('talk');
 buddy.classList.remove('talk');
 all('.card').forEach(b=>b.classList.remove('clue','shake'));
 if(i!==round.target){
  isAnimating=true;sounds.stop();sounds.sfx('try');message('Try again!');
  restart(btn,'shake',510);clue();
  later('unlock',()=>{isAnimating=false},350);
  later('retry',()=>{if(!isAnimating)sounds.speakEn(mode===0?round.target.phonicsPrompt:round.target.letter)},430);
  later('restore',defaultMessage,1850);return;
 }
 isAnimating=true;
 unlocked.add(i.letter);save();
 if(mode===1){
  btn.classList.add('revealed');btn.style.setProperty('--label',(i.word.length>7?30:37)+'px');
  btn.setAttribute('aria-label',i.word);
  btn.innerHTML=picture(i)+'<span class="word"><em>'+i.letter+'</em>'+i.word.slice(1)+'</span>'+icon.party;
 }
 sounds.sfx('win');restart(btn,'win');restart(buddy,'happy');
 message(i.phrase,i.word);
 const at=epoch;
 sounds.speakEn(i.phrase).then(()=>{if(epoch===at)later('next',()=>{next();replay()},3000)});
}
function renderBox(){
 clean();board.dataset.mode=2;viewed=null;
 const tile=i=>{
  const ready=unlocked.has(i.letter);
  return `<button class="tile${ready?'':' locked'}" data-letter="${i.letter}" aria-label="${ready?i.letter+' '+i.word+' '+i.zhLabel:i.letter+' 尚未解鎖'}" style="${palette(i)}--tile-size:${i.word.length>=8?14:16}px"><b>${i.letter}</b>${ready?picture(i)+'<span>'+i.word+'</span>'+icon.party:icon.lock}</button>`;
 };
 play.innerHTML='<div id="collection"><div class="pad" id="headline">Tap to see your alphabet treasures!</div><div class="pad" id="score">'+icon.cup+' Unlocked: '+unlocked.size+' / 26</div><div id="cabinet"><div id="rows">'+repeat(4,n=>'<div class="row">'+items.slice(n*7,n*7+7).map(tile).join('')+'</div>')+'</div></div></div>';
 all('.tile').forEach((el,i)=>el.onclick=()=>visit(i));
 defaultMessage();
}
function visit(i){
 const item=items[i],el=all('.tile')[i],ready=unlocked.has(item.letter);
 viewed=i;
 all('.tile').forEach(b=>b.classList.remove('win','shake'));
 sounds.sfx('tap');
 restart(el,ready?'win':'shake',ready?1150:540);restart(buddy,'talk',1300);
 const line=ready?item.phrase:'Play to unlock!';
 message(line,ready?item.word:'');sounds.speakEn(line);
 later('restore',defaultMessage,2900);
}
function help(){
 if(isAnimating)return;
 sounds.sfx('hint');
 if(mode===2){
  if(viewed!==null&&unlocked.has(items[viewed].letter))visit(viewed);
  else if(unlocked.size)visit(items.findIndex(i=>unlocked.has(i.letter)));
  else{message('Play to unlock!');sounds.speakEn('Play to unlock!');restart(modes[0],'clue',1400);later('restore',defaultMessage,2200)}
 }else{replay();clue()}
}
function select(m){
 if(mode===m){if(m===2){defaultMessage();sounds.speakEn('Look at all your treasures!')}else replay();return}
 sounds.stop();mode=m;
 modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===m)));
 modes[0].classList.remove('clue');
 if(m===2){renderBox();sounds.speakEn('Look at all your treasures!');return}
 const prefer=m===1&&firstListen&&previous!=='B'&&!unlocked.has('B')?'B':null;
 if(m===1)firstListen=false;
 next(prefer);replay();
}
modes.forEach((b,m)=>b.onclick=()=>{sounds.sfx('tap');select(m)});
$('#hint').onclick=help;
$('#diff').onclick=()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()};
paintDiff();
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[diff],setDiff});
$('#bubble').onclick=()=>{
 if(mode!==2)replay();
 else if(viewed!==null)visit(viewed);
 else sounds.speakEn('Look at all your treasures!');
};
function resetAll(){
 sounds.stop();sounds.sfx('tap');unlocked.clear();save();
 mode=0;caseIndex=0;firstListen=true;bag=[];previous=null;viewed=null;
 modes.forEach((b,j)=>{b.classList.remove('clue');b.setAttribute('aria-pressed',String(j===0))});
 next('A');replay();
}
let hold=null,frame=0,amount=0;
function progress(v){amount=v;ring.setAttribute('stroke-dasharray',v+' 100')}
function cancelHold(){
 if(!hold)return;
 hold=null;cancelAnimationFrame(frame);
 const v=amount,t=performance.now();
 function clear(now){
  progress(v*Math.max(0,1-(now-t)/125));
  if(amount)frame=requestAnimationFrame(clear);
 }
 frame=requestAnimationFrame(clear);
}
function startHold(id){
 if(hold)return;
 cancelAnimationFrame(frame);progress(0);hold={id,start:performance.now()};
 function tick(){
  if(!hold)return;
  const t=performance.now()-hold.start;
  if(t>=800){hold=null;progress(0);resetAll();return}
  progress(t/8);frame=requestAnimationFrame(tick);
 }
 tick();
}
reset.onpointerdown=e=>{
 if(e.button!==0||hold)return;
 e.preventDefault();reset.setPointerCapture(e.pointerId);startHold(e.pointerId);
};
reset.onpointermove=e=>{
 if(hold?.id!==e.pointerId)return;
 const b=reset.getBoundingClientRect();
 if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)cancelHold();
};
reset.onpointerup=e=>{
 if(hold?.id!==e.pointerId)return;
 if(performance.now()-hold.start>=800){hold=null;cancelAnimationFrame(frame);progress(0);resetAll()}else cancelHold();
};
reset.onpointercancel=reset.onlostpointercapture=e=>{if(hold?.id===e.pointerId)cancelHold()};
reset.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold(e.key)}};
reset.onkeyup=e=>{if(hold?.id===e.key)cancelHold()};
reset.onblur=cancelHold;
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelHold();sounds.stop()}});
document.addEventListener('pointerdown',e=>{
 sounds.unlock();
 if(!e.target.closest('button')&&mode!==2&&!sounds.busy)replay();
},{capture:true});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='?')help();
 else if(mode!==2&&e.key>='1'&&e.key<='4')all('.card')[Number(e.key)-1]?.click();
});
window.addEventListener('resize',fit);
window.SELF_CHECK=function(){
 const checks=[];
 const test=(name,passed)=>checks.push({name,passed:!!passed});
 test('A–Z',items.length===26&&new Set(items.map(i=>i.word)).size===26&&letters.join('')==='ABCDEFGHIJKLMNOPQRSTUVWXYZ');
 test('26 SVGs',items.every(i=>{
  try{
   const el=new DOMParser().parseFromString(picture(i),'image/svg+xml');
   return el.documentElement.localName==='svg'&&el.querySelector('path,ellipse,rect')&&!el.querySelector('parsererror');
  }catch{return false}
 }));
 for(let m=0;m<2;m++){
  const pool=[];let prev=null,valid=true,noRepeat=true;
  for(let j=0;j<100;j++){
   const {target,choices}=makeTrial(m,prev,pool);
   if(choices.length!==choiceCount()||new Set(choices.map(a=>a.letter)).size!==choiceCount()||!choices.includes(target))valid=false;
   if(target.letter===prev)noRepeat=false;
   prev=target.letter;
  }
  const title=m?'Find Letter':'Find Treasure';
  test(title+' unique choices ×100',valid);test(title+' fresh targets ×100',noRepeat);
 }
 test('Idle ring',!hold&&parseFloat(ring.getAttribute('stroke-dasharray'))===0);
 const passed=checks.every(x=>x.passed);
 console.info('ABC SELF_CHECK '+(passed?'PASS':'FAIL')+' '+checks.filter(x=>x.passed).length+'/'+checks.length);
 return {passed,checks};
};
fit();next(unlocked.size?null:'A');window.SELF_CHECK();
