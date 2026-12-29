'use strict';
const $=q=>document.querySelector(q), play=$('#play'), flock=$('#flock'), mother=$('#mother'), bear=$('#bear'), fx=$('#fx'),light=$('#light'), reset=$('#reset'),ring=$('#ring'),sound=$('#sound');
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('duck-crosswalk');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=$('#diffPlaque');plaque.textContent=DIFF_NAMES[mode];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[mode]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
const modes=[
 {sizes:[1.12,.96,.82,.68,.56],rules:['big','small']},
 {sizes:[1.07,.94,.82,.71,.61,.52],rules:['number','big','small']},
 {sizes:[1.14,1.02,.91,.81,.72,.63,.55],rules:['color','number','big']}
];
const rainbow=['#fa837c','#ffab55','#ffe05b','#81d89a','#79d2f4','#8492eb','#c799ee'];
const colors=['紅','橙','黃','綠','天藍','靛','紫'];
const caps=['#ffd2b3','#a9dfed','#f7dba8','#c5e3bf','#f6bfb9','#d5c2f5','#b5d9ec'];
const prompts={big:'幫小鴨由大到小排隊過馬路吧！',small:'幫小鴨由小到大排隊過馬路吧！',color:'照著顏色，從左到右排隊喔！',number:'照著帽子數字排隊喔！'};
const routes={READY:['LINING_UP','NEXT_ROUND'],LINING_UP:['CROSSING','NEXT_ROUND'],CROSSING:['WIN','NEXT_ROUND'],WIN:['NEXT_ROUND'],NEXT_ROUND:['READY']};
let phase='NEXT_ROUND',mode=readDiff(),rule='big',birds=[],expected=0,misses=0,bag=[],run=0,transitionOK=true,holding=null;
const timers=new Set(),frames=new Set(),rand=n=>Math.floor(Math.random()*n);
function go(next){
 if(!routes[phase].includes(next)){transitionOK=false;throw Error(phase+' → '+next)}
 phase=next;play.dataset.phase=phase;
}
function later(ms,fn){
 const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id
}
function animate(ms,draw,end){
 const key=run,start=performance.now();
 function tick(now){
  frames.delete(id);if(key!==run)return;
  const p=Math.min(1,Math.max(0,(now-start)/ms));draw(p);
  if(p<1){id=requestAnimationFrame(tick);frames.add(id)}else if(end)end()
 }
 let id=requestAnimationFrame(tick);frames.add(id)
}
function restart(el,cls){
 el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function say(text){
 $('#message').textContent=text;
 $('#swatches').innerHTML=rule==='color'&&expected<birds.length?rainbow.map((c,i)=>'<i style="background:'+c+'" class="'+(i===expected?'next':i<expected?'done':'')+'"></i>').join(''):''
}
function remind(){
 say(rule==='number'?'照數字 1 到 '+birds.length+' 排隊，下一隻是 '+(expected+1)+' 喔！':prompts[rule])
}
// 短音效全部由瀏覽器即時合成。
let ctx=null,master=null,enabled=true,audioError=false;
const AudioEngine=window.AudioContext||window.webkitAudioContext;
function unlock(){
 if(!AudioEngine)return;
 try{
  if(!ctx){ctx=new AudioEngine();master=ctx.createGain();master.gain.value=enabled?.38:0;master.connect(ctx.destination)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{audioError=true})
 }catch(e){audioError=true}
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,true);
function tone(hz,end,len,volume=.13,delay=0,type='sine'){
 if(!enabled||!ctx||!master||ctx.state==='closed')return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.77);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.012);
 v.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(v);v.connect(master);o.start(t);o.stop(t+len+.02)
}
function quack(i=0){const f=415+i*19;tone(f,f*1.53,.135,.22,0,'triangle');tone(2*f,1.8*f,.12,.085);tone(f*1.33,f*.86,.155,.14,.065,'triangle')}
function tweet(){tone(1120,1640,.145,.09,.11);tone(1530,1390,.14,.08,.195)}
function bell(f,d=0){tone(f,f,.55,.29,d);tone(f*2.01,f*2,.21,.055,d)}
function ding(){bell(659.25);bell(523.25,.25)}
function winSound(){[523.25,587.33,659.25,783.99,880,1046.5].forEach((f,i)=>bell(f,i*.108))}
sound.onclick=()=>{enabled=!enabled;sound.setAttribute('aria-pressed',String(enabled));if(master)master.gain.setTargetAtTime(enabled?.38:0,ctx.currentTime,.01);bell(784)};
// 小鴨的帽子、羽毛和腳可以各自動作。
function duckSVG(cap,num){
 return `<svg viewBox="-12 0 176 200" aria-hidden="true">
 <use href="#duckfeet"/>
 <g stroke="#976338" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.25">
 <path fill="url(#feather)" d="M44 101C23 114 14 142 33 162C50 185 99 184 125 166Q153 148 152 114Q152 105 144 111Q150 91 137 100Q122 113 107 107L89 98Z"/>
 <path d="M33 149Q60 181 110 162Q135 155 147 131Q143 155 120 167Q61 193 33 149" stroke="none" fill="#f3bd58"/>
 <path fill="#ffe589" d="M73 126Q67 146 87 152Q105 157 116 147Q130 146 123 137Q136 131 124 126Q109 125 99 119"/>
 <path d="M102 124Q111 129 119 129" fill="none" stroke="#fff1ac" stroke-width="3"/>
 <path fill="url(#feather)" d="M76 118C102 110 113 80 102 55C89 24 45 20 22 47C-3 79 12 111 44 117" />
 <path d="M17 67Q21 52 34 47" stroke="#fff2a3" fill="none"/>
 <use href="#bill"/>
 <ellipse cx="67" cy="88" rx="9.6" ry="6.6" fill="#ffa581" stroke="none" opacity=".85"/>
 <g fill="#66412b" stroke="none">
 <ellipse class="eye" cx="55" cy="74" rx="5.6" ry="7.4"/><ellipse class="eye" cx="17" cy="70" rx="3.6" ry="5.7"/>
 <circle fill="#fff6df" cx="56.5" cy="71.8" r="1.8"/></g>
 <g transform="rotate(9 59 48)">
 <ellipse cx="66" cy="9" rx="6.5" ry="5.5" fill="${cap}"/>
 <path fill="${cap}" d="M12 48Q23 8 65 9Q106 10 109 55Q99 59 86 57L35 49Z"/>
 <path d="M65 11Q84 20 84 53L105 54Q104 20 65 11" fill="#805526" opacity=".115" stroke="none"/>
 <path d="M65 10Q84 17 85 54M31 41Q32 20 58 11" stroke="#835632" stroke-opacity=".5" stroke-width="2.1" fill="none"/>
 <path d="M11 47Q-18 42 -4 53Q19 66 78 55Q82 54 71 51Q34 42 11 47Z" fill="${cap}"/>
 <path d="M4 51Q38 47 67 54" fill="none" stroke="#fff" opacity=".48" stroke-width="3"/>
 <path d="M22 35Q27 23 43 18" fill="none" stroke="#fff" opacity=".5" stroke-width="4.3"/>
 ${num?'<circle cx="55" cy="30" r="19" fill="#fff8df" stroke="#a67951" stroke-width="1.75"/><text class="digit" x="55" y="42" font-family="Arial,sans-serif" text-anchor="middle" font-weight="900" font-size="33" fill="#694128" stroke="#694128" stroke-width=".65">'+num+'</text>':''}
 </g></g></svg>`
}
// 座標以 1600 × 900 畫布的腳底為基準。
const momStart=[332,450],queue=[[203,444],[119,444],[43,466],[95,538],[180,539],[265,539],[350,539]];
const cw=x=>x/16+'cqw';
function position(el,x,y){el.style.transform='translate3d('+cw(x)+','+cw(y)+',0) translate(-50%,-100%)'}
function place(b,x,y,s){
 b.x=x;b.y=y;b.scale=s;position(b.el,x,y);
 b.figure.style.transform='scale('+(s/b.base)+')'
}
function localScale(b){return (rule==='big'||rule==='small')?.307+.152*b.base:.456}
function makeBird(k,x,y,idx){
 const size=rule==='big'||rule==='small',steps=modes[mode].sizes;
 const base=size?steps[rule==='big'?k:steps.length-1-k]*(mode===2?.77:mode===1?.94:1):mode===2?.83:1.01;
 const el=document.createElement('button');el.className='bird waiting';el.dataset.order=k;
 const label=rule==='number'?'帽子數字 '+(k+1):rule==='color'?colors[k]+'色帽子':(rule==='big'?'由大到小':'由小到大')+'第 '+(k+1)+' 隻';
 el.setAttribute('aria-label',label+'的小鴨');
 el.style.setProperty('--delay',-idx*.64+'s');
 const w=176*base,h=200*base;
 el.style.width=cw(Math.max(146,w+21));el.style.height=cw(Math.max(132,h+8));
 const cap=rule==='color'?rainbow[k]:caps[(idx+run)%7];
 el.innerHTML='<div class="figure"><div class="shadow"></div><div class="motion"><div class="face"><div class="float">'+duckSVG(cap,rule==='number'?k+1:null)+'</div></div></div></div>';
 let figure=el.firstChild;figure.style.width=cw(w);figure.style.height=cw(h);
 let b={orderValue:k,base,el,figure,motion:el.querySelector('.motion'),status:'waiting'};
 place(b,x,y,base);el.onclick=()=>tap(b);flock.append(el);return b
}
let reminder=0;
function clearRound(){
 run++;timers.forEach(clearTimeout);timers.clear();frames.forEach(cancelAnimationFrame);frames.clear();
 flock.replaceChildren();fx.replaceChildren();bear.className='';mother.className='';
 mother.querySelector('.motion').style.transform='';mother.querySelector('.float').style.animation='';mother.querySelector('.float').style.transform='';
 position(mother,...momStart);play.classList.remove('green','win');light.classList.remove('blink');
}
function newRound(repeat=false){
 cancelHold();
 if(phase!=='NEXT_ROUND')go('NEXT_ROUND');clearRound();
 if(!repeat){
  if(!bag.length){
   bag=shuffle([...modes[mode].rules]);
   if(bag[0]===rule)bag.push(bag.shift());
  }
  rule=bag.shift()
 }
 expected=misses=0;let n=modes[mode].sizes.length;
 const spots=n===5?[[268,747],[530,748],[800,746],[1070,747],[1332,747]]:
 n===6?[[210,741],[445,742],[681,745],[919,741],[1155,744],[1390,742]]:
 [[535,660],[835,660],[1135,660],[383,790],[685,790],[987,790],[1289,790]];
 const keys=Array.from({length:n},(_,i)=>i),previous=birds.map(b=>b.orderValue).join();
 do{shuffle(keys)}while(keys.filter((k,i)=>k===i).length>n-3||keys.filter((k,i)=>k===n-1-i).length>n-3||keys.join()===previous);
 birds=keys.map((k,i)=>makeBird(k,spots[i][0]+rand(13)-6,spots[i][1]+(mode===2?0:rand(7)-3),i));
 go('READY');remind()
}
$('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);paintDiff();bag=[...modes[i].rules];const first=bag.shift();bag=shuffle(bag);bag.unshift(first);newRound();bell(585+i*75)}});
paintDiff();
function tap(b){
 if(phase!=='READY'&&phase!=='LINING_UP')return;
 if(b.status==='queued'){ripple();return}
 if(b.status!=='waiting'||expected===birds.length)return;
 clearTimeout(reminder);timers.delete(reminder);
 if(b.orderValue!==expected){
  misses++;restart(b.el,'wrong');restart(bear,'tilt');
  tone(330,155,.15,.31,0,'triangle');tone(611,389,.07,.08);
  say('哎呀，再看看哪一隻應該排在前面喔！');
  if(misses>=2)birds.find(d=>d.orderValue===expected).el.classList.add('hint');
  reminder=later(1650,remind);return
 }
 if(phase==='READY')go('LINING_UP');
 misses=0;b.status='hopping';b.el.style.pointerEvents='none';b.el.classList.remove('hint','wrong','waiting');b.el.style.zIndex=8;
 const from=[b.x,b.y],to=queue[expected++],s=localScale(b);
 quack(b.orderValue);tweet();restart(bear,'wave');
 if(expected===birds.length)say('排好隊，等綠燈！');else remind();
 const right=b.orderValue<3;
 animate(535,p=>{
  let t=1-(1-p)**2,arc=4*p*(1-p);
  const x=from[0]+t*(to[0]-from[0]),y=from[1]+t*(to[1]-from[1]);
  place(b,x,y,b.base+(s-b.base)*t);
  b.motion.style.transform='translateY('+cw(-115*arc)+') rotate('+(-9*arc)+'deg)';
  if(right&&p>.38)b.el.classList.add('right')
 },()=>{
  b.status='queued';b.el.style.pointerEvents='';b.motion.style.transform='';b.el.style.zIndex=b.orderValue<3?4:5;
  b.el.style.width=cw(76);b.el.style.height=cw(88);
  b.motion.animate([{transform:'scale(1.14,.84)'},{transform:'scale(.95,1.08)'},{transform:'none'}],{duration:230});
  if(birds.every(d=>d.status==='queued'))later(285,cross)
 })
}
let lastRipple=-Infinity;
function ripple(){
 if(performance.now()-lastRipple<850)return;
 lastRipple=performance.now();
 birds.filter(b=>b.status==='queued').forEach(b=>later(110*b.orderValue,()=>{
  if(phase!=='LINING_UP')return;
  quack(b.orderValue);b.motion.animate([{transform:'none'},{transform:'translateY(-17%) rotate(8deg)'},{transform:'none'}],{duration:360})
 }))
}
// 遊行路線按距離取樣，後方的小鴨會沿著同一條路線轉彎。
function makePath(points){
 const lengths=[0];let distance=0;
 for(let i=1;i<points.length;i++){distance+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(distance)}
 return {lengths,distance,at(d){
  d=Math.max(0,Math.min(distance,d));let i=1;while(i<points.length-1&&lengths[i]<d)i++;
  const t=(d-lengths[i-1])/(lengths[i]-lengths[i-1]);
  return points[i-1].map((a,j)=>a+(points[i][j]-a)*t)
 }}
}
function cross(){
 go('CROSSING');play.classList.add('green');bear.className='';say('綠燈亮了，鴨鴨出發！');ding();
 const train=[...birds].sort((a,b)=>a.orderValue-b.orderValue);
 const path=makePath([...queue].reverse().concat([momStart,[535,451],[800,450],[1100,451],[1230,468],[1350,480],[1444,490],[1505,517],[1530,558],[1535,620],[1512,690],[1465,727],[1400,740],[806,740]]));
 const start=path.lengths[7],finish=path.distance,move=finish-start;
 const momMotion=mother.querySelector('.motion');
 later(475,()=>{
  mother.classList.add('walking');train.forEach(b=>b.el.classList.add('walking'));
  animate(6150,p=>{
   const ease=p<.1?5*p*p/.9:p>.9?1-5*(1-p)**2/.9:(p-.05)/.9;
   const dist=ease*move;
   const [x,y]=path.at(start+dist);
   const beat=p*33*Math.PI,amp=Math.min(1,p*18,(1-p)*18);
   position(mother,x,y);
   momMotion.style.transform='translateY('+cw(-10*Math.abs(Math.sin(beat))*amp)+') rotate('+4*Math.sin(beat)*amp+'deg)';
   if(y>565)mother.classList.add('turn');
   train.forEach((b,i)=>{
    const d=path.lengths[6-i]+dist;
    const [bx,by]=path.at(d);
    const t=beat-i*.83;
    place(b,bx,by,localScale(b));
    b.el.classList.toggle('right',d>path.lengths[4]&&d<finish-800);
    b.motion.style.transform='translateY('+cw(-10*Math.abs(Math.sin(t))*amp)+') rotate('+6*Math.sin(t)*amp+'deg)';
    b.el.style.zIndex=by>480?6:4;
   })
  },celebrate)
 })
}
function celebrate(){
 go('WIN');play.classList.add('win');
 mother.className='turn dancing';mother.querySelector('.motion').style.transform='';
 mother.querySelector('.float').style.animation='none';mother.querySelector('.float').style.transform='scaleX(-1)';
 birds.forEach((b,i)=>{b.el.classList.remove('walking');b.el.classList.add('dancing');b.motion.style.transform='';b.motion.style.animationDelay=-i*.14+'s'});
 say('太棒了！全部平安過馬路囉！');winSound();
 const drops=Array.from({length:70},(_,i)=>({x:rand(1600),y:rand(525)-520,s:600+rand(650),r:rand(360),w:23+rand(70)}));
 fx.innerHTML=drops.map((d,i)=>i%6===0?'<use href="#spark"/>':'<rect width="10" height="21" rx="4" fill="'+rainbow[i%7]+'"/>').join('');
 let parts=[...fx.children];
 animate(2780,t=>drops.forEach((d,i)=>parts[i].setAttribute('transform','translate('+(d.x+d.w*Math.sin(9*t+i))+' '+(d.y+t*d.s)+') rotate('+(d.r+480*t)+')')));
 later(2800,()=>newRound())
}
play.addEventListener('click',e=>{
 if(phase==='WIN'&&!e.target.closest('nav,#reset,#sound')){e.stopPropagation();newRound()}
},true);
light.onclick=()=>{restart(light,'blink');bell(784)};
document.querySelectorAll('.flower').forEach((el,i)=>el.onclick=()=>{
 if(phase==='WIN'||fx.querySelector('.bee'+i))return;
 tone(245,358,.51,.069,0,'triangle');bell(988,.27);
 fx.insertAdjacentHTML('beforeend','<g class="bee'+i+'"><g stroke="#936e41" stroke-width="2.5"><path fill="#fffdf4" d="M-6 -6C-31 -29 3 -35 0 -10C7 -39 30 -22 7 -6Z"/><ellipse rx="18" ry="13" fill="#ffda68"/><path d="M-7 -11Q-14 0 -7 11M0 -12Q-5 0 0 12" stroke-width="4" fill="none"/><circle cx="10" cy="-2" r="1.25" fill="#765434"/></g></g>');
 const bee=fx.lastElementChild;
 animate(1670,t=>{
  const x=143+213*t,y=826-165*Math.sin(Math.PI*t)-22*Math.sin(Math.PI*6*t);
  bee.setAttribute('transform','translate('+(i?1600-x:x)+' '+y+') scale('+(i?-1:1)+' 1) rotate('+(Math.sin(t*22)*14)+') scale('+Math.min(t*10,1,(1-t)*6)+')')
 },()=>bee.remove())
});
// 長按重置。中途鬆手或失去焦點時，進度環立即回到空白。
const circumference=2*Math.PI*Number(ring.getAttribute('r'));
function cancelHold(){
 if(holding)cancelAnimationFrame(holding.id);
 holding=null;ring.setAttribute('stroke-dashoffset',circumference)
}
function startHold(pointer){
 if(holding)return;
 const h=holding={start:performance.now(),pointer};
 function fill(time){
  if(h!==holding)return;
  const progress=Math.max(0,(time-h.start)/800);
  ring.setAttribute('stroke-dashoffset',circumference*(1-Math.min(1,progress)));
  if(progress>=1){newRound(true);bell(523);return}
  h.id=requestAnimationFrame(fill)
 }
 h.id=requestAnimationFrame(fill)
}
reset.addEventListener('pointerdown',e=>{
 if(holding||e.button!==0)return;
 e.preventDefault();reset.setPointerCapture(e.pointerId);startHold(e.pointerId)
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])reset.addEventListener(type,e=>{if(holding?.pointer===e.pointerId)cancelHold()});
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('key')}};
reset.onkeyup=reset.onblur=cancelHold;
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.SELF_CHECK=()=>{
 const checks=[],check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 const chain=['READY','LINING_UP','CROSSING','WIN','NEXT_ROUND','READY'];
 check('state_machine_valid',transitionOK&&chain.includes(phase)&&chain.slice(1).every((s,i)=>routes[chain[i]].includes(s)),phase);
 const offset=Number(ring.getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',holding?offset>=0&&offset<=circumference:Math.abs(offset-circumference)<.1,offset);
 const values=birds.map(b=>b.orderValue);
 check('duckling_count_and_unique_order',birds.length===5+mode&&flock.children.length===birds.length&&birds.every((b,i)=>values.includes(i)&&Number(b.el.dataset.order)===b.orderValue),values.join(','));
 const noExternal=![...document.querySelectorAll('[src],[href]')].some(e=>/^(?:https?:)?\/\//i.test(e.getAttribute('src')||e.getAttribute('href')));
 const noEmoji=!(new RegExp('[\\p{Extended_Pictographic}\\p{Regional_Indicator}]','u')).test(document.documentElement.outerHTML);
 check('zero_emoji_and_external_refs',noExternal&&noEmoji,'離線素材與向量圖示');
 check('audio_unlock_ready',!!AudioEngine&&!audioError&&typeof unlock==='function',ctx?ctx.state:'等待首次觸控');
 check('grass_shuffled',values.some((k,i)=>k!==i)&&values.some((k,i)=>k!==values.length-i-1),rule);
 return {passed:checks.every(c=>c.passed),checks}
};
newRound(true);
