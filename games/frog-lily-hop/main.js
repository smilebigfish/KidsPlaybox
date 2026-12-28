'use strict';
(()=>{
// 可在這裡調整排數、步數、花色及規律。規律會循環到指定的步數。
const MODES={
 easy:   {cols:4,rows:2,flowers:['lotus','sun'],rules:['A']},
 normal: {cols:5,rows:2,flowers:['lotus','sun','sky'],rules:['AB']},
 hard:   {cols:5,rows:3,flowers:['lotus','sun','sky'],rules:['AB','AAB','ABC']}
};
const TIMES={hop:530,dock:620,hold:800,again:2600}, HINT_AT=2;
const FLOWERS={lotus:'粉紅荷花',sun:'黃色荷花',sky:'藍色小花'};
const STATES={READY:['HOPPING','NEXT_ROUND'],HOPPING:['READY','WIN','NEXT_ROUND'],WIN:['NEXT_ROUND'],NEXT_ROUND:['READY']};
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const game=$('game'),frog=$('frog'),guide=$('guide'),pads=$('pads'),prompt=$('prompt'),ring=$('ring'),reset=$('reset');
const ns='http://www.w3.org/2000/svg', reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function svg(tag,parent,attrs={}){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
 parent.appendChild(el);return el;
}
function move(el,x,y,s=1){el.setAttribute('transform','translate('+x+' '+y+') scale('+s+')')}
function replay(el,cls){el.classList.remove(cls);el.getBoundingClientRect();el.classList.add(cls)}
function fit(){
 const w=innerWidth,h=innerHeight,rotate=h>w*1.08;
 const zoom=rotate?Math.min(h/1600,w/900):Math.min(w/1600,h/900);
 game.style.transform='translate(-50%,-50%) rotate('+(rotate?90:0)+'deg) scale('+zoom+')';
}
fit();addEventListener('resize',fit);
document.addEventListener('contextmenu',e=>e.preventDefault());
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function shuffled(a){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b;
}
function makeRound(mode){
 const c=MODES[mode],rule=pick(c.rules),palette=shuffled(c.flowers);
 const pattern=Array.from({length:c.cols},(_,i)=>palette[rule.charCodeAt(i%rule.length)-65]);
 const grid=pattern.map(goal=>shuffled([goal,...shuffled(palette.filter(x=>x!==goal)).slice(0,c.rows-1)]));
 return {mode,rule,pattern,grid};
}
// 水面的筆觸只繪製一次。
for(let i=0;i<49;i++){
 const x=30+((i*257+113)%1550),y=425+(i*113%360);
 if(i%6===0)svg('use',$('shimmers'),{href:'#spark',x,y,class:'glint',style:'animation-delay:-'+(i%5)*.3+'s'});
 else svg('path',$('shimmers'),{d:'M'+x+' '+y+'q10 -3 20 0t20 0',stroke:i%5?'#f5ffef':'#7db9b7','stroke-width':2+i%3,opacity:.32+(i%3)*.09,fill:'none'});
}
// Web Audio 音效。第一次觸控時才建立並解鎖音訊。
let ctx=null,sound=true,audioError='',unlockInstalled=false;
function unlock(){
 if(!sound)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!ctx)ctx=new Audio();
  if(ctx.state!=='running')ctx.resume().catch(e=>{audioError=e.message});
 }catch(e){audioError=e.message}
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,true);unlockInstalled=true;
function tone(a,b,d,vol,delay=0,type='sine',filter=false){
 if(!ctx||!sound||ctx.state==='closed')return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.8);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(filter){
  const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=(a+b)/2;f.Q.value=4;o.connect(f);f.connect(g);
 }else o.connect(g);
 g.connect(ctx.destination);o.start(t);o.stop(t+d+.02);
}
function plop(delay=0){tone(440,1100,.27,.16,delay,'sine',true);tone(350,710,.14,.055,delay)}
function croak(t=0){
 tone(240,440,.135,.068,t,'triangle');tone(415,178,.21,.09,t+.085,'triangle');
 tone(690,470,.12,.022,t+.105);
}
function knock(){tone(245,175,.22,.11);tone(520,425,.087,.04)}
function cheer(){
 [523.25,659.25,784,987.77,1046.5].forEach((f,i)=>{tone(f,f,.58,.077,i*.107);tone(f*2,f*2,.24,.021,i*.107)});
 croak(.64);croak(1.04);
}
$('sound').onclick=()=>{
 sound=!sound;$('sound').setAttribute('aria-pressed',sound);
 if(sound){unlock();plop()}else if(ctx){ctx.close().catch(()=>{});ctx=null}
};
const home={x:191,y:581,size:1},dock={x:1384,y:556,size:.84};
const store=window.KPBStorage('frog-lily-hop');
const savedDiff=store.get('diff',null);
let round,mode=MODES[savedDiff]?savedDiff:'easy',state='NEXT_ROUND',currentStep=0,wrongAttemptsInStep=0,position=home;
let columns=[],cues=[],serial=0,transitionsOK=true,hold=null,holdRAF=0;
function transition(to){
 if(!STATES[state].includes(to)){transitionsOK=false;throw Error('狀態錯誤 '+state+' / '+to)}
 state=to;game.dataset.phase=state;
}
function later(fn,ms){const token=serial;setTimeout(()=>{if(token===serial)fn()},ms)}
function animate(ms,draw,end){
 const token=serial,start=performance.now();
 function frame(t){
  if(serial!==token)return;
  const p=Math.max(0,Math.min(1,(t-start)/ms));draw(p);
  if(p<1)requestAnimationFrame(frame);else if(end)end();
 }
 requestAnimationFrame(frame);
}
function ripple(x,y,size=1){
 const g=svg('g',$('waterFX'),{transform:'translate('+x+' '+y+') scale('+size+')'});
 const a=svg('g',g,{class:'splash',fill:'none',stroke:'#f5fffa','stroke-width':3});
 svg('ellipse',a,{rx:88,ry:42});svg('ellipse',a,{rx:73,ry:35,opacity:.65});
 later(()=>g.remove(),890);
}
function bubble(scale=1){
 const x=position.x+position.size*49,y=position.y-position.size*109;
 const g=svg('g',$('effects'),{stroke:'white','stroke-width':2.4,fill:'url(#bubble)'});
 svg('circle',g,{r:28});svg('path',g,{d:'M-18-7Q-16-15-6-19',fill:'none','stroke-width':4});svg('circle',g,{cx:14,cy:12,r:3,fill:'white'});
 move(g,x,y,.01);
 animate(1150,p=>{
  move(g,x+52*p+9*Math.sin(5*p),y-132*p*p,Math.min(1,p*4)*scale);
  g.style.opacity=Math.min(1,(1-p)*6);
 },()=>g.remove());
}
function drawSequence(){
 const row=$('sequence');row.replaceChildren();
 cues=round.pattern.map((f,i)=>{
  if(i)svg('path',svg('svg',row,{width:34,height:36,viewBox:'0 0 34 36','aria-hidden':true}),{d:'M3 18H30M19 8L30 18L19 28',stroke:'#775239','stroke-width':4.5,fill:'none'});
  const cue=document.createElement('span');cue.className='cue';cue.setAttribute('aria-label',FLOWERS[f]);row.appendChild(cue);
  svg('use',svg('svg',cue,{width:67,height:67,viewBox:'-41 -41 82 82'}),{href:'#'+f,y:2});return cue;
 });
}
function textStep(){return '找找看，下一朵是'+FLOWERS[round.pattern[currentStep]]+'喔！'}
function drawPond(){
 pads.replaceChildren();
 const {rows,cols}=MODES[mode],dense=rows===3;
 game.classList.toggle('dense',dense);
 $('lake').setAttribute('transform',dense?'translate(0 -79) scale(1 1.094)':'');
 const span=cols===4?236:185,base=800-span*(cols-1)/2;
 const sx=cols===4?1.08:.9,sy=dense?.911:1.07;
 columns=round.grid.map((arr,c)=>arr.map((f,r)=>{
  const x=base+span*c+(r-(rows-1)/2)*((c-2)*5);
  const y=(dense?436:490)+r*(dense?130:170)+Math.sin(c*3.04+r*2.3+1)*7;
  const dir=(c+r*2)%4<2?1:-1,angle=pick([-7,-4,0,4,6]);
  const el=svg('g',pads,{class:'pad',transform:'translate('+x+' '+y+')',role:'button','aria-label':FLOWERS[f]+'，第'+(c+1)+'排，'+(rows===3?['上方','中間','下方']:['上方','下方'])[r],tabindex:-1});
  el.innerHTML='<ellipse rx="'+(span/2-2)+'" ry="'+(dense?61:79)+'" fill="transparent"/>'+
   '<g transform="scale('+sx+' '+sy+')">'+
   '<ellipse cy="11" rx="95" ry="53" fill="#478782" opacity=".27"/><use href="#ripples" y="6"/>'+
   '<g class="halo" fill="none" stroke="#fffef1"><ellipse cy="2" rx="103" ry="61" stroke-width="5"/><ellipse cy="2" rx="110" ry="67" stroke-width="2" opacity=".74"/></g>'+
   '<g class="leaf"><g transform="rotate('+angle+') scale('+dir+' 1)"><use class="gold" href="#padShape" stroke="#ffb936" stroke-width="15" fill="#fff097"/><use href="#lily"/></g>'+
   '<g class="blossom"><ellipse cy="1" rx="33" ry="9" fill="#597837" opacity=".43"/><use href="#'+f+'" transform="translate(0 -15) scale(1.05)"/></g></g></g>';
  const pad={x,y:y+4,size:dense?.55:.685,el,c,r,f};
  el.addEventListener('click',()=>choose(pad));return pad;
 }));
 replay(pads,'fresh');
}
function highlight(){
 cues.forEach((cue,i)=>{
  cue.classList.toggle('now',i===currentStep);cue.classList.toggle('done',i<currentStep);
  if(i===currentStep)cue.setAttribute('aria-current','step');else cue.removeAttribute('aria-current');
 });
 columns.forEach((col,c)=>col.forEach(({el})=>{
  const active=c===currentStep;
  el.classList.toggle('active',active);el.classList.toggle('future',c>currentStep);el.classList.toggle('past',c<currentStep);
  el.classList.remove('hint');el.setAttribute('tabindex',active?0:-1);
 }));
 $('trail').replaceChildren();
 if(currentStep===0&&mode==='easy'){
  const end=columns[0][0].x-60;
  svg('path',$('trail'),{d:'M282 529 Q'+(end-24)+' 524 '+end+' 574'});
 }
}
function newRound(nextMode=mode,repeat=false){
 serial++;cancelHold();
 if(state!=='NEXT_ROUND')transition('NEXT_ROUND');
 game.classList.remove('win');frog.removeAttribute('class');guide.classList.remove('excited');
 $('lady').classList.remove('show');$('effects').replaceChildren();$('waterFX').replaceChildren();
 if(!repeat){
  let next;
  do{next=makeRound(nextMode)}while(round&&next.mode===mode&&JSON.stringify(next)===JSON.stringify(round));
  round=next;
 }
 mode=nextMode;currentStep=0;wrongAttemptsInStep=0;position=home;
 store.set('diff',mode);
 const plaque=$('diffPlaque');
 plaque.textContent=mode==='easy'?'簡單':mode==='normal'?'普通':'困難';
 plaque.setAttribute('aria-label','目前難度'+plaque.textContent+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh();
 move(frog,home.x,home.y);move($('frogScale'),0,0);move($('frogPose'),0,0);$('shadow').style.opacity=1;
 $('hindLeg').removeAttribute('transform');$('frontLeg').removeAttribute('transform');
 move(guide,mode==='easy'?337:269,mode==='easy'?313:302);drawSequence();drawPond();highlight();
 prompt.textContent='幫小青蛙跳過荷葉去對岸吧！';transition('READY');
}
function choose(pad){
 if(state!=='READY')return;
 if(pad.c!==currentStep){
  prompt.textContent='先從發亮的這一排開始跳喔！';return;
 }
 if(pad.f!==round.pattern[currentStep]){
  wrongAttemptsInStep++;knock();replay(pad.el,'wrong');replay(frog,'tilt');ripple(pad.x,pad.y,.9);
  prompt.textContent='哎呀，看一看上面的花朵顏色喔！';
  if(wrongAttemptsInStep>=HINT_AT){
   columns[currentStep].find(p=>p.f===round.pattern[currentStep]).el.classList.add('hint');
   prompt.textContent='找到金色圈圈了嗎？跳過去吧！';
  }
  return;
 }
 transition('HOPPING');$('trail').replaceChildren();
 frog.classList.remove('puff','tilt');pad.el.classList.remove('hint');
 guide.classList.add('excited');
 hop(pad,()=>{
  currentStep++;wrongAttemptsInStep=0;highlight();
  if(currentStep===columns.length){
   prompt.textContent='最後一跳，去對岸囉！';
   later(()=>hop(dock,win),235);
  }else{
   guide.classList.remove('excited');transition('READY');
   prompt.textContent=currentStep===columns.length-1?'剩下最後一片荷葉囉！':pick(['跳得真好！再跳一步喔！','好棒！看看下一朵花吧！',textStep()]);
  }
 });
}
function hop(to,done){
 const from=position,final=to===dock,duration=reduced.matches?210:final?TIMES.dock:TIMES.hop;
 const arch=reduced.matches?13:Math.min(115,78+Math.abs(to.y-from.y)*.18);
 const a=guide.transform.baseVal.getItem(0).matrix,gx=a.e,gy=a.f;
 tone(255,840,.28,.109);croak(.095);plop(.035);
 animate(duration,t=>{
  let p=Math.max(0,Math.min(1,(t-.11)/.77));
  const h=4*p*(1-p),s=from.size+(to.size-from.size)*p;
  const squash=t<.11?Math.sin(t/.11*Math.PI)*.18:t>.88?Math.sin((t-.88)/.12*Math.PI)*.14:0;
  move(frog,from.x+(to.x-from.x)*p,from.y+(to.y-from.y)*p-arch*h,s);
  $('frogPose').setAttribute('transform','rotate('+(h*8)+') scale('+(1+squash-.055*h)+' '+(1-squash+.085*h)+')');
  $('shadow').style.opacity=1-h;
  $('hindLeg').setAttribute('transform','translate(-55 -65) rotate('+(h*29)+') scale(1 '+(1+.28*h)+') translate(55 65)');
  $('frontLeg').setAttribute('transform','translate(-10 -58) rotate('+(-h*38)+') translate(10 58)');
  if(from.el&&p>.1)from.el.classList.remove('occupied');
  if(to.el&&p>.68)to.el.classList.add('occupied');
  const aimX=(mode==='easy'?318:260)+currentStep*4;
  move(guide,gx+(aimX-gx)*t+Math.sin(t*Math.PI)*27,gy+(300-gy)*t-Math.sin(t*Math.PI)*57,.92);
 },()=>{
  position=to;move(frog,to.x,to.y,to.size);move($('frogPose'),0,0);$('shadow').style.opacity=1;
  if(!final){replay(to.el,'landed');ripple(to.x,to.y,1.08);plop()}else knock();
  done();
 });
}
function celebrate(){
 const confetti=Array.from({length:47},(_,i)=>{
  const el=svg('rect',$('effects'),{x:-5,y:-7,width:9,height:15,rx:2,fill:pick(['#f78d81','#fff4bb','#f6c04b','#85bfc9','#bdce78','#e89ca9']),opacity:0});
  return {el,lag:i/90,x:285+i*22+Math.random()*50,y:325+Math.random()*90,spin:Math.random()*630};
 });
 animate(2470,p=>{
  if(!reduced.matches){
   const phase=(p+0.5)*2*Math.PI;
   move(guide,800+513*Math.cos(phase),415-48*Math.sin(2*phase)+58*Math.sin(phase)-110*(1-p)**12,.96);
  }
  for(const k of confetti){
   const t=(p-k.lag)*1.85;
   k.el.setAttribute('opacity',t<0?0:Math.min(1,Math.max(0,(1-t)*3)));
   if(t>=0)k.el.setAttribute('transform','translate('+(k.x+35*Math.sin(k.spin+t*6))+' '+(k.y+t*365)+') rotate('+(t*k.spin)+')');
  }
 },()=>confetti.forEach(k=>k.el.remove()));
}
function win(){
 transition('WIN');game.classList.add('win');frog.classList.add('win');
 prompt.textContent='哇！小青蛙安全過河囉！';cheer();celebrate();bubble();
 later(()=>bubble(.62),365);later(()=>bubble(.82),775);
 later(()=>newRound(),TIMES.again);
}
game.addEventListener('click',e=>{
 if(state==='WIN'&&!e.target.closest('button')){
  e.stopPropagation();newRound();
 }
},true);
$('art').addEventListener('click',e=>{
 if(e.target.closest('[role=button]'))return;
 const p=$('art').createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 const pt=p.matrixTransform($('art').getScreenCTM().inverse());
 if(pt.y>(mode==='hard'?376:407)&&pt.y<820){ripple(pt.x,pt.y,.58);plop()}
});
frog.addEventListener('click',()=>{if(state==='READY'){replay(frog,'puff');croak();bubble(.93)}});
$('flowers').addEventListener('click',()=>{replay($('lady'),'show');plop();plop(.14)});
document.addEventListener('keydown',e=>{
 if(e.target.matches('[role=button]')&&(e.key==='Enter'||e.key===' ')){
  e.preventDefault();if(!e.repeat)e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
 }
});
$('diffPlaque').onclick=()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()};
if(window.KPBDiffPicker)KPBDiffPicker.mount({
 getDiff:()=>mode,
 setDiff:next=>{if(!MODES[next]||next===mode)return;plop();newRound(next)}
});
// 重置只重玩眼前這一輪，鬆手、切換分頁、失去觸控都會取消。
const circumference=2*Math.PI*ring.r.baseVal.value;
ring.setAttribute('stroke-dasharray',circumference);
function cancelHold(){
 cancelAnimationFrame(holdRAF);hold=null;ring.setAttribute('stroke-dashoffset',circumference);
}
function startHold(pointer){
 if(hold)return;
 hold={start:performance.now(),pointer};
 function update(now){
  if(!hold)return;
  const ratio=Math.min(1,Math.max(0,(now-hold.start)/TIMES.hold));
  ring.setAttribute('stroke-dashoffset',circumference*(1-ratio));
  if(ratio===1){cancelHold();newRound(mode,true);plop()}
  else holdRAF=requestAnimationFrame(update);
 }
 holdRAF=requestAnimationFrame(update);
}
reset.addEventListener('pointerdown',e=>{
 if(e.button!==0||hold)return;
 e.preventDefault();if(reset.hasPointerCapture && e.isTrusted)reset.setPointerCapture(e.pointerId);startHold(e.pointerId);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(hold&&hold.pointer===e.pointerId){
 if(type==='pointerup'&&performance.now()-hold.start>=TIMES.hold){newRound(mode,true);plop()}else cancelHold();
}});
reset.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('keyboard')}});
reset.addEventListener('keyup',e=>{if(['Enter',' '].includes(e.key))cancelHold()});
reset.addEventListener('blur',cancelHold);addEventListener('blur',cancelHold);document.addEventListener('visibilitychange',cancelHold);
window.SELF_CHECK=()=>{
 const checks=[];
 const add=(name,passed,detail)=>checks.push({name,passed:!!passed,detail});
 const path=['NEXT_ROUND','READY','HOPPING','READY','HOPPING','WIN','NEXT_ROUND'];
 add('state_machine_valid',transitionsOK&&STATES[state]&&path.slice(1).every((v,i)=>STATES[path[i]].includes(v))&&currentStep>=0&&currentStep<=columns.length,state+' '+currentStep+'/'+columns.length);
 const offset=+ring.getAttribute('stroke-dashoffset');
 add('reset_ring_idle_blank',hold?offset>=0&&offset<=circumference:Math.abs(offset-circumference)<.1,'圓周 '+circumference+'，偏移 '+offset);
 const valid=columns.map((col,i)=>col.filter(p=>p.f===round.pattern[i]).length);
 add('unique_correct_pad_per_step',columns.length===round.pattern.length&&columns.every((col,i)=>valid[i]===1&&new Set(col.map(p=>p.f)).size===MODES[mode].rows),valid.join(','));
 const html=document.documentElement.outerHTML;
 const hasEmoji=/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u20E3]/u.test(html);
 const external=all('img[src],script[src],link[href],image[href],use[href]').some(el=>/^(?:https?:)?\/\//i.test(el.getAttribute('src')||el.getAttribute('href')));
 add('zero_emoji_and_external_refs',!hasEmoji&&!external,'圖示檢查 '+hasEmoji+'，外部資源 '+external);
 add('audio_unlock_ready',unlockInstalled&&!!(window.AudioContext||window.webkitAudioContext)&&!audioError,audioError||(ctx?ctx.state:'等待觸控'));
 return {passed:checks.every(c=>c.passed),checks};
};
newRound();
})();
