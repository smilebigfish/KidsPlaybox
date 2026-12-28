'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const game=$('#game'),board=$('#board'),choices=$('#choices'),message=$('#message'),badge=$('#badge'),big=$('#bigNumber'),reset=$('#reset'),sound=$('#sound');
const modes=all('.mode'),rows=[],tiles=[null];
const KEYS=['easy','normal','hard'],LABELS=['簡單','普通','困難'],store=window.KPBStorage?.('number-station-100');
const rowColors=['#F8BBD0','#FFCCBC','#FFF0A5','#C8E6C9','#B2DFDB','#B3E5FC','#C5CAE9','#D1C4E9','#E1BEE7','#F0C6DC'];
const config=[{max:20,guide:true,decades:.35},{max:50,guide:false,decades:.35},{max:100,guide:false,decades:.35}];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let mode=1,level=Math.max(0,KEYS.indexOf(store?.get('diff')||'normal')),target=24,enabled=true,scale=1,seen=new Set(),lastCount=0,drag=null,isAnimating=false;
if(level<0)level=1;
let audio=null,hold=null,hintTimer,reminder;
const pending=new Set();
function later(fn,ms){const id=setTimeout(()=>{pending.delete(id);fn()},ms);pending.add(id);return id}
function symbol(name,cls=''){return '<svg class="'+cls+'" aria-hidden="true"><use href="#'+name+'"/></svg>'}
function fit(){
 const w=$('#view').clientWidth,h=$('#view').clientHeight,portrait=w<h;
 game.classList.toggle('portrait',portrait);
 const width=portrait?740:1440,height=portrait?1480:810;
 scale=Math.min(w/width,h/height);
 game.style.cssText='left:'+((w-width*scale)/2)+'px;top:'+((h-height*scale)/2)+'px;transform:scale('+scale+')';
}
fit();window.addEventListener('resize',()=>{cancelDrag();fit()});
function paintDiff(){
 const b=$('#difficulty'),label=LABELS[level];
 b.innerHTML='<span class="stars">'+symbol('star').repeat(level+1)+'</span>'+label;
 b.setAttribute('aria-label','目前難度'+label+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0||i===level)return;
 store?.set('diff',key);tone([523,659,784][i],.16);start(mode,i,false);
 message.textContent=LABELS[i]+'　1 到 '+config[i].max;
 reminder=setTimeout(promptText,1350);paintDiff()
}
rowColors.forEach((color,i)=>{
 const row=document.createElement('div');row.className='row';row.style.setProperty('--bg',color);
 rows.push(row);board.append(row);
 for(let j=1;j<=10;j++){
  const n=i*10+j,t=document.createElement('button');
  t.className='tile';t.textContent=n;t.dataset.n=n;
  t.onclick=()=>tileTap(n);tiles.push(t);row.append(t);
 }
});
function play(el,frames,ms,delay=0){
 if(reduced.matches||!el.animate)return;
 const a=el.animate(frames,{duration:ms,delay,easing:'ease-in-out'});
 return a;
}
function bounce(el){play(el,[{transform:'scale(1)'},{transform:'translateY(3px) scale(.87)'},{transform:'translateY(-3px) scale(1.08)'},{transform:'scale(1)'}],285)}
function shake(el){play(el,[0,-6,5,-4,3,0].map(x=>({transform:'translateX('+x+'px)'})),370)}
function center(el){
 const r=el.getBoundingClientRect(),o=game.getBoundingClientRect();
 return {x:(r.left+r.width/2-o.left)/scale,y:(r.top+r.height/2-o.top)/scale}
}
function sparkle(el){
 if(reduced.matches)return;
 const {x,y}=center(el);
 for(let i=0;i<10;i++){
  const s=document.createElement('div');s.className='spark';s.innerHTML=symbol(i%3?'glint':'star');
  s.style.cssText='left:'+(x-13)+'px;top:'+(y-13)+'px;color:'+(i%2?'#ffb626':'#ffda57');
  s.firstChild.setAttribute('width','25');s.firstChild.setAttribute('height','25');game.append(s);
  const angle=i*.6283,r=56+Math.random()*37;
  play(s,[{transform:'scale(.3)',opacity:0},{transform:'translate('+Math.cos(angle)*r*.63+'px,'+Math.sin(angle)*r*.63+'px) scale(1.1)',opacity:1,offset:.46},{transform:'translate('+Math.cos(angle)*r+'px,'+(Math.sin(angle)*r+16)+'px) scale(.45)',opacity:0}],660);
  later(()=>s.remove(),665);
 }
}
// Sound is generated locally. The device voice is optional.
function wake(){
 if(!enabled)return;
 try{if(!audio){const C=window.AudioContext||window.webkitAudioContext;if(C)audio=new C()}
 if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
document.addEventListener('pointerdown',wake,{capture:true});
document.addEventListener('keydown',wake,{capture:true});
function tone(f,d=.09,v=.105,delay=0){
 if(!audio||!enabled)return;
 const start=audio.currentTime+delay,osc=audio.createOscillator(),g=audio.createGain();
 osc.type='sine';osc.frequency.value=f;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(v,start+.009);g.gain.exponentialRampToValueAtTime(.0001,start+d);
 osc.connect(g).connect(audio.destination);osc.start(start);osc.stop(start+d+.01);
}
function chime(row=false){[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const t=i*(row ? .08 : .095);tone(f,.165,.105,t);tone(2.01*f,.07,.022,t)})}
function toot(){tone(698.46,.28,.062,.28);tone(880,.28,.06,.28)}
function stopSpeech(){try{window.speechSynthesis?.cancel()}catch{}}
function say(text){
 if(!enabled||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 try{
  const ss=window.speechSynthesis;ss.cancel();
  const voices=ss.getVoices(),voice=voices.find(v=>/^zh[-_]TW/i.test(v.lang)&&v.localService)||voices.find(v=>/^zh[-_](TW|Hant)/i.test(v.lang));
  if(voices.length&&!voice&&!voices.some(v=>/^zh/i.test(v.lang)))return;
  const utter=new SpeechSynthesisUtterance(String(text));utter.lang='zh-TW';if(voice)utter.voice=voice;utter.rate=.9;utter.volume=.92;ss.speak(utter);
 }catch{}
}
function speakHunt(){say('找一找，數字 '+target+' 躲在哪裡呢？')}
sound.onclick=()=>{
 enabled=!enabled;sound.setAttribute('aria-pressed',enabled);
 if(!enabled){stopSpeech();if(audio)audio.suspend().catch(()=>{});return}
 wake();tone(880,.25);if(mode===2)speakHunt();
};
// The transition pool is sampled separately so its total probability stays near 35%.
function pick(pool){return pool[Math.floor(Math.random()*pool.length)]}
function generate(which,difficulty,previous){
 const {max,decades}=config[difficulty],numbers=Array.from({length:max},(_,i)=>i+1).filter(n=>n!==previous);
 let pool=numbers;
 if(which===1){
  const transition=Math.random()<decades;
  pool=numbers.filter(n=>(n>=19&&(n%10===9||n%10===0))===transition);
 }
 const goal=pick(pool.length?pool:numbers);
 let nearby=[goal-10,goal+10,goal-1,goal+1].filter(n=>n>=1&&n<=max);
 const pair=nearby.filter(n=>Math.abs(n-goal)===10);
 if(difficulty===2&&pair.length===2&&Math.random()<.7)nearby=pair;
 const answers=[goal];
 while(answers.length<3)answers.push(nearby.splice(Math.floor(Math.random()*nearby.length),1)[0]);
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[answers[i],answers[j]]=[answers[j],answers[i]]}
 return {goal,answers};
}
function rowFor(n){return rows[Math.floor((n-1)/10)]}
function promptText(){
 if(mode===0)message.textContent='點點看數字，聽聽牠叫什麼名字！';
 else if(mode===1)message.innerHTML='找一找，問號<span class="q" role="img" aria-label="問號">'+symbol('question')+'</span>裡是哪一個數字呢？';
 else message.innerHTML='找一找，數字<b>'+target+'</b>躲在哪裡呢？';
}
function setButtons(buttons,index){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function clearHint(){
 clearTimeout(hintTimer);rows.forEach(r=>r.classList.remove('guide'));
 all('.next').forEach(el=>el.classList.remove('next'));
}
function hint(n,ms=1400,precise=false){
 clearHint();const row=rowFor(n);
 void row.offsetWidth;row.classList.add('guide');
 if(precise)tiles[n].classList.add('next');
 hintTimer=setTimeout(clearHint,ms);
}
function nextCount(){
 const max=config[level].max;
 for(let k=0;k<max;k++){
  const i=(Math.min(lastCount,max)+k)%max+1;
  if(!seen.has(i))return i;
 }
 for(let i=max+1;i<=100;i++)if(!seen.has(i))return i;
 return 1;
}
function updateGuidance(){
 rows.forEach(r=>r.classList.remove('easy'));
 if(config[level].guide)rowFor(mode===0?nextCount():target).classList.add('easy');
}
function round(first=false){
 cancelDrag();clearHint();clearTimeout(reminder);
 pending.forEach(clearTimeout);pending.clear();isAnimating=false;
 game.getAnimations?.({subtree:true}).forEach(a=>{if(a.constructor.name==='Animation')a.cancel()});
 all('.spark,.ghost').forEach(x=>x.remove());
 for(let n=1;n<=100;n++){
  const t=tiles[n];t.className='tile';t.textContent=n;t.removeAttribute('aria-label');t.removeAttribute('aria-pressed');
  if(mode===0){t.setAttribute('aria-pressed',seen.has(n));t.classList.toggle('lit',seen.has(n))}
 }
 const q=first?{goal:24,answers:[14,24,34]}:generate(mode,level,target);
 target=q.goal;
 setButtons(modes,mode);paintDiff();
 choices.replaceChildren();choices.hidden=mode!==1;badge.hidden=mode===1;
 $('#sign').textContent=['點點數','數字卡片','找朋友'][mode];
 if(mode===1){
  const t=tiles[target];t.classList.add('missing');t.setAttribute('aria-label','問號');
  t.innerHTML=symbol('question')+symbol('glint','twinkle')+symbol('glint','twinkle');
  q.answers.forEach((n,i)=>{
   const b=document.createElement('button');b.className='token '+['blue','red','green'][i];b.textContent=n;b.dataset.n=n;
   b.onpointerdown=startDrag;b.onpointermove=moveDrag;b.onpointerup=endDrag;b.onpointercancel=cancelDrag;b.onlostpointercapture=()=>{if(drag?.el===b)cancelDrag()};
   b.onclick=e=>{if(e.detail===0&&!drag)submit(n,b)};
   choices.append(b);
  });
 }else{
  big.textContent=mode===0?(lastCount||nextCount()):target;
  big.setAttribute('aria-label','再聽一次，'+big.textContent);
  if(mode===2)speakHunt();
 }
 promptText();updateGuidance();
}
function start(m=mode,d=level,clear=true){
 cancelHold();stopSpeech();mode=m;level=d;
 if(clear){seen.clear();lastCount=0}
 round();
}
modes.forEach((b,i)=>b.onclick=()=>{if(mode!==i){tone(660,.13);start(i,level,false)}});
$('#difficulty').onclick=()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()};
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[level],setDiff});
big.onclick=()=>{if(isAnimating)return;tone(880,.16);bounce(big);if(mode===2)speakHunt();else say(big.textContent)};
$('#hint').onclick=()=>{
 if(isAnimating)return;
 tone(880,.25);const n=mode===0?nextCount():target;
 hint(n,1400,mode===0&&level!==2);
 if(mode===2)speakHunt();
 else if(mode===1){const b=choices.querySelector('[data-n="'+target+'"]');play(b,[{transform:'scale(1)'},{transform:'scale(1.14)',boxShadow:'0 0 0 6px #ffd34a,0 0 22px #ffc638'},{transform:'scale(1)'}],1400)}
 else say(n);
};
function tileTap(n){
 if(isAnimating||drag)return;
 if(mode===2){submit(n,tiles[n]);return}
 if(mode===1&&n===target){$('#hint').click();return}
 const t=tiles[n];bounce(t);tone([523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5,1174.66,1318.51][(n-1)%10]);say(n);
 if(mode!==0)return;
 clearHint();clearTimeout(reminder);promptText();
 if(seen.size===100){
  seen.clear();tiles.slice(1).forEach(x=>{x.classList.remove('lit');x.setAttribute('aria-pressed','false')});
 }
 const fresh=!seen.has(n);seen.add(n);lastCount=n;t.classList.add('lit');t.setAttribute('aria-pressed','true');
 big.textContent=n;big.setAttribute('aria-label','再聽一次，'+n);bounce(big);updateGuidance();
 const group=[...rowFor(n).children];
 if(fresh&&group.every(el=>el.classList.contains('lit'))){
  chime(true);sparkle(big);celebrate();
  group.forEach((el,i)=>play(el,[{translate:'0 0'},{translate:'0 -11px'},{translate:'0 0'}],320,i*48));
  reminder=setTimeout(promptText,1450);
 }
}
function celebrate(){
 message.innerHTML='<svg class="response" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#75be81"/><path d="M10 20L17 27L30 13" stroke="white" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>答對了！好棒喔！';
 play($('#bear'),[0,-18,0,-8,0].map(y=>({transform:'translateY('+y+'px)'})),630);
 play($('#train'),[{transform:'translateX(0)'},{transform:'translateX(-20px) rotate(-2deg)'},{transform:'translateX(0)'}],700);
}
function lock(){if(isAnimating)return false;isAnimating=true;return true}
function submit(n,el,from=null){
 if(!lock())return;
 clearHint();clearTimeout(reminder);
 if(n!==target){
  stopSpeech();tone(329.63,.14,.14);tone(261.63,.12,.105,.10);shake(el);hint(target,1100);
  message.innerHTML='<svg class="response" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#ffbc86"/><path d="M14 14L26 26M26 14L14 26" stroke="white" stroke-width="5" stroke-linecap="round"/></svg>再看一次喔！';
  later(()=>{isAnimating=false},400);reminder=setTimeout(promptText,1280);return;
 }
 const goal=tiles[n];
 function reveal(){
  goal.className='tile found';goal.textContent=n;goal.removeAttribute('aria-label');
  sparkle(goal);bounce(goal);celebrate();chime();say(n);
  if(mode===2)toot();
 }
 if(mode===1){
  const startPoint=from||center(el),endPoint=center(goal);
  const token=makeCopy(el,startPoint);el.style.opacity='.22';
  const dx=endPoint.x-startPoint.x,dy=endPoint.y-startPoint.y;
  play(token,[{transform:'translate(0,0) scale(1)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-45)+'px) scale(.84)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.51)'}],290);
  later(()=>{token.remove();reveal()},reduced.matches?0:290);
 }else reveal();
 later(()=>round(),mode===1?1000:950);
}
function makeCopy(el,p){
 const copy=document.createElement('div');copy.className=el.className+' ghost';copy.textContent=el.textContent;copy.dataset.n=el.dataset.n;copy.setAttribute('aria-hidden','true');
 place(copy,p);game.append(copy);return copy
}
function place(el,p){el.style.left=(p.x-48)+'px';el.style.top=(p.y-48)+'px'}
function point(e){const o=game.getBoundingClientRect();return{x:(e.clientX-o.left)/scale,y:(e.clientY-o.top)/scale}}
function startDrag(e){
 if(e.button!==0||!e.isPrimary||isAnimating||drag)return;
 const el=e.currentTarget;el.setPointerCapture(e.pointerId);
 drag={el,id:e.pointerId,start:point(e),copy:null};
}
function moveDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 const p=point(e),d=drag;
 if(!d.copy&&Math.hypot(p.x-d.start.x,p.y-d.start.y)>10){
  d.copy=makeCopy(d.el,p);d.el.style.opacity='.28';
 }
 if(d.copy){place(d.copy,p);tiles[target].classList.toggle('over',atGoal(p))}
}
function atGoal(p){const c=center(tiles[target]);return Math.abs(p.x-c.x)<46&&Math.abs(p.y-c.y)<46}
function cancelDrag(){
 if(!drag)return;const {el,id,copy}=drag;drag=null;
 el.style.opacity='';copy?.remove();tiles[target].classList.remove('over');
 if(el.hasPointerCapture(id))el.releasePointerCapture(id);
}
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 moveDrag(e);const {el,copy}=drag,p=point(e),n=Number(el.dataset.n),hit=atGoal(p);cancelDrag();
 if(!copy||hit)submit(n,el,copy?p:null);
 else{shake(el);hint(target,950)}
}
function cancelHold(){
 if(hold!==null){clearTimeout(hold.timer);hold=null}
 reset.classList.remove('holding');
}
function beginHold(id){
 if(hold!==null)return;
 const arc=$('#arc');arc.style.transition='none';arc.getBoundingClientRect();arc.style.transition='';
 reset.classList.add('holding');
 hold={id,timer:setTimeout(()=>{cancelHold();start();tone(523.25,.16);tone(784,.19,.09,.11);bounce(reset)},800)};
}
reset.onpointerdown=e=>{if(e.isPrimary&&e.button===0){reset.setPointerCapture(e.pointerId);beginHold(e.pointerId)}};
reset.onpointerup=reset.onpointercancel=reset.onlostpointercapture=e=>{if(hold?.id===e.pointerId)cancelHold()};
reset.onpointermove=e=>{if(hold?.id===e.pointerId){const r=reset.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelHold()}};
reset.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)beginHold('key')}};
reset.onkeyup=e=>{if((e.key===' '||e.key==='Enter')&&hold?.id==='key')cancelHold()};
reset.onblur=cancelHold;window.addEventListener('blur',()=>{cancelHold();cancelDrag();stopSpeech()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelHold();cancelDrag();stopSpeech()}});
game.oncontextmenu=e=>e.preventDefault();
window.SELF_CHECK=function(){
 const checks=[],test=(name,passed)=>checks.push({name,passed:!!passed});
 test('百數板 10 × 10',board.children.length===10&&rows.every((r,i)=>r.children.length===10&&[...r.children].every((b,j)=>Number(b.dataset.n)===10*i+j+1&&(b.classList.contains('missing')?b===tiles[target]:Number(b.textContent)===10*i+j+1))));
 let distinct=true,valid=true;
 config.forEach(({max},d)=>{
  for(const m of [1,2]){
   let prev=0;
   for(let i=0;i<200;i++){
    const {goal,answers}=generate(m,d,prev);
    distinct=distinct&&prev!==goal;
    if(m===1)valid=valid&&answers.length===3&&new Set(answers).size===3&&answers.includes(goal)&&answers.every(x=>x>0&&x<=max&&[0,1,10].includes(Math.abs(x-goal)));
    prev=goal;
   }
  }
 });
 test('每種難度各 200 題，三個有效選項',valid);
 test('躲貓貓與找朋友不連續重複',distinct);
 const saved=isAnimating;isAnimating=false;test('防止重複送出',lock()&&!lock());isAnimating=saved;
 const ring=getComputedStyle($('#arc'));test('重置環閒置時為空',hold!==null||Number(ring.opacity)===0||parseFloat(ring.strokeDashoffset)===100);
 const passed=checks.every(c=>c.passed);console.info('數字小車站 100',checks.filter(c=>c.passed).length+'/'+checks.length,passed?'通過':'請檢查');return {passed,checks}
};
round(true);window.SELF_CHECK();
