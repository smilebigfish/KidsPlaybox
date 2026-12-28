'use strict';
(()=>{
const $=id=>document.getElementById(id);
const stage=$('stage'), board=$('choices'), promptBox=$('prompt'), targetIcon=$('target');
const levels=$('levels'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const DIFFS=['easy','normal','hard'], DIFF_NAMES=['簡單','普通','困難'];
const store=window.KPBStorage('owl-window-match');
function readMode(){try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}return 0}
function persistMode(){try{store.set('diff',DIFFS[mode])}catch{}}
function paintDiff(){
  const name=DIFF_NAMES[mode];
  levels.textContent=name;
  levels.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
  window.KPBDiffPicker?.refresh();
}
const random=(a,b)=>a+(b-a)*Math.random(), pick=list=>list[Math.floor(Math.random()*list.length)];
function shuffle(a){
  const b=[...a];
  for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  return b;
}
function layout(){
  const w=$('game').clientWidth,h=$('game').clientHeight;
  const portrait=w/h<1.04;
  const scale=portrait?Math.min(w/1080,h/1440):Math.min(w/1600,h/900);
  const extra=Math.max(0,(h/scale-(portrait?1440:900))/2);
  stage.classList.toggle('tall',portrait);
  stage.style.setProperty('--scale',scale);
  stage.style.setProperty('--space',Math.min(portrait?145:117,extra*.69)+'px');
}
addEventListener('resize',layout);layout();
document.addEventListener('contextmenu',e=>e.preventDefault());
function scenery(){
  let s='',wood='';
  for(let i=0;i<390;i++){
    const x=random(-700,2300),y=random(-670,1730);
    if(x>300&&x<1300&&y>255&&y<790)continue;
    s+=`<circle cx="${x|0}" cy="${y|0}" r="${random(1,3).toFixed(1)}" fill="${pick(['#ffe6a0','#abbcdc','#fff7d6'])}" opacity="${random(.36,.92).toFixed(2)}"/>`;
  }
  [[147,291,1],[65,420,.75],[539,75,.68],[1061,196,.78],[1420,332,.85],[1512,428,.6],[132,534,.65],[1024,80,.54],[1412,747,.64],[233,810,.5],[82,744,.76],[151,222,.38],[1264,255,.63],[505,231,.43],[374,263,.48],[1490,669,.55]].forEach(([x,y,k],i)=>{
    s+=`<g transform="translate(${x} ${y}) scale(${k})" class="twinkle" style="animation-delay:-${i*.39}s"><circle r="38" fill="url(#goldGlow)" opacity=".44"/><use href="${i%3?'#sparkle':'#star'}" color="#ffe7a2" transform="rotate(${i%3?0:-14})"/></g>`
  });
  $('stars').innerHTML=s;
  for(let i=0;i<10;i++){
    const y=222+64*i;
    wood+=`<path d="M480 ${y}q240 1 660 0" fill="none" stroke="#8f593b" stroke-width="4"/><path d="M480 ${y+4}h660" stroke="#ffcc8b" opacity=".44" stroke-width="3"/>`;
    for(let j=0;j<12;j++){
      const x=random(494,1082),dy=y+random(10,54),l=random(8,64);
      wood+=`<path d="M${x|0} ${dy|0}q${l*.5|0} ${random(-7,6)|0} ${l|0} 0" fill="none" stroke="${pick(['#78412c','#ffe4aa'])}" opacity=".23" stroke-width="2.5" stroke-linecap="round"/>`
    }
  }
  $('planks').innerHTML=wood;
}
scenery();

// 各模式只改變出題參數，沒有關卡順序。
const shapes={
 circle:['圓形窗','M0-72A72 72 0 1 1 0 72A72 72 0 1 1 0-72Z'],
 arch:['拱門窗','M-65 66V-9A65 65 0 0 1 65-9V66Q65 73 58 73H-58Q-65 73-65 66Z'],
 heart:['愛心窗','M0 70C-10 65-81 16-81-28C-81-68-33-86 0-47C33-86 81-68 81-28C81 16 10 65 0 70Z'],
 star:['星星窗','M-6-73Q0-85 6-73L28-31 75-24Q87-22 78-13L44 20 52 66Q54 78 43 72L0 50-43 72Q-54 78-52 66L-44 20-78-13Q-87-22-75-24L-28-31Z'],
 square:['方形窗','M-58-68H58Q68-68 68-58V58Q68 68 58 68H-58Q-68 68-68 58V-58Q-68-68-58-68Z'],
 diamond:['菱形窗','M-6-78Q0-84 6-78L76-6Q82 0 76 6L6 78Q0 84-6 78L-76 6Q-82 0-76-6Z']
};
const colors={cream:['奶油白','#fff7e6'],gold:['暖黃色','#f5c451'],sky:['天空藍','#8cc3e0'],rose:['粉紅色','#f0a1a8']};
const allShapes=Object.keys(shapes),allColors=Object.keys(colors);
const modes=[
 {count:4,types:allShapes.slice(0,4),color:false,double:.26,tip:'點選符合形狀的窗戶，幫小動物開燈吧！'},
 {count:6,types:allShapes,color:false,double:.4,tip:'看看牌子，找出形狀一樣的窗戶！'},
 {count:6,types:allShapes,color:true,double:.35,tip:'找出形狀和窗框顏色都一樣的窗戶！'}
];
const positions=[
 [[800,359],[655,519],[945,519],[800,676]],
 [[620,467],[800,467],[980,467],[620,657],[800,657],[980,657]]
];
let mode=readMode(),round,wrongAttempts=0,phase='READY',nextTimer,flightFrame;
const transitions={READY:['SEARCHING'],SEARCHING:['WIN','NEXT_ROUND'],WIN:['NEXT_ROUND'],NEXT_ROUND:['SEARCHING']};
function change(next){
  if(!transitions[phase].includes(next))throw Error('無效的遊戲狀態');
  phase=next;stage.dataset.state=phase;
}
function match(w,t,config){return w.shape===t.shape&&(!config.color||w.color===t.color)}
function makeRound(kind,first=false){
  const config=modes[kind];
  const target={shape:first?'arch':pick(config.types),color:config.color?pick(allColors):'cream'};
  const rest=shuffle(config.types.filter(s=>s!==target.shape));
  const list=[{...target}];
  if(!first&&Math.random()<config.double)list.push({...target});
  if(config.color){
    list.push({shape:target.shape,color:pick(allColors.filter(c=>c!==target.color))});
    list.push({shape:rest.pop(),color:target.color});
  }
  while(list.length<config.count)list.push({shape:rest.pop(),color:config.color?pick(allColors):'cream'});
  const items=first?['circle','heart','arch','star'].map(shape=>({shape,color:'cream'})):shuffle(list);
  const animals=shuffle(['兔子','小熊','狐狸','小鳥','松鼠','小貓']);
  items.forEach((w,i)=>Object.assign(w,{animal:animals[i],open:false}));
  return {target,items,config};
}
function label(w){return (round.config.color?colors[w.color][0]:'')+shapes[w.shape][0]}
function animal(name){
  const bunny=name==='兔子',bear=name==='小熊',fox=name==='狐狸',bird=name==='小鳥',squirrel=name==='松鼠';
  const coat=bunny?'#fff2dc':bear?'#bc8157':fox?'#f48a45':bird?'#8bbcd4':squirrel?'#d88a50':'#b0a3b7';
  const line=bunny?'#b78563':bird?'#527891':'#87523d';
  const ear=bunny?'<ellipse rx="10" ry="25" cx="15" cy="-19" transform="rotate(12 15 -19)"/><ellipse rx="4.6" ry="16" cx="15" cy="-21" transform="rotate(12 15 -21)" fill="#ffbfa5" stroke="none"/>':
    bear?'<circle cx="26" cy="-10" r="13"/><circle cx="26" cy="-10" r="7" fill="#ffcca4" stroke="none"/>':
    bird?'':'<path d="M32 6L33-23Q34-36 22-28L4-15"/><path d="M26-7L27-21 13-11" fill="#ffbeb1" stroke="none"/>';
  return `<g fill="${coat}" stroke="${line}" stroke-width="3" stroke-linejoin="round">
    ${squirrel?'<path d="M18 58Q65 28 39-4Q33-35 53-23C89 0 74 64 18 74" fill="#c37c44"/><path d="M40 52Q70 21 51-5" stroke="#fff0b9" stroke-width="8" fill="none"/>':''}
    <ellipse cy="56" rx="30" ry="32"/><ellipse cy="59" rx="20" ry="22" fill="#ffedcc" stroke="none"/>
    <g class="paw"><ellipse cx="35" cy="34" rx="9" ry="18" transform="rotate(30 35 34)"/><ellipse cx="39" cy="28" rx="4" ry="5" fill="#ffbf99" stroke="none"/></g>
    ${ear}<g transform="scale(-1 1)">${ear}</g>
    ${bird?'<path d="M-7-14Q-27-42 0-25Q12-39 6-13"/>':''}
    <ellipse cy="10" rx="34" ry="29"/>
    <g stroke="none" fill="#fff1ce">
    ${fox||bird||squirrel?'<path d="M-32 8Q-8 2 0 17Q10 2 32 8Q32 36 0 37Q-31 36-32 8"/>':'<ellipse cx="0" cy="21" rx="14" ry="10"/>'}
    </g>
    <path class="face pivot" d="M-21 10q5-8 11 0M10 10q6-8 11 0" stroke="#50342c" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <g fill="#f3977c" stroke="none"><ellipse cx="-22" cy="18" rx="6" ry="3.5"/><ellipse cx="22" cy="18" rx="6" ry="3.5"/></g>
    ${bird?'<path d="M-8 17Q0 10 8 17L0 24Z" fill="#ffad42" stroke="#ac5b2c" stroke-width="2"/>':'<path d="M-5 16Q0 13 5 16Q0 24-5 16" fill="#613927" stroke="none"/><path d="M-7 22q4 4 7-1q4 5 7 1" stroke="#673d2a" stroke-width="2" fill="none" stroke-linecap="round"/>'}
  </g>`;
}
function shutter(side){
  return `<g class="shutter ${side===1?'right':'left'}"><g transform="scale(${side} 1)">
    <rect width="94" height="190" y="-95" fill="url(#shut)"/>
    <path d="M4-94V94M34-94V94M65-94V94" stroke="#dda371" stroke-width="3" opacity=".55"/>
    <path d="M0-94V94M31-94V94M62-94V94" stroke="#76442d" stroke-width="3" opacity=".9"/>
    <path d="M13-58l1 20m11 0q-2 8 0 22M49-46q-4 19-1 29M41 14l1 13M20 45v19M55 5v10M70-33v32M8 21v15" stroke="#855237" stroke-width="2.7" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="15" cy="8" r="8" fill="#653922"/><circle cx="15" cy="6" r="6" fill="#db9d5c"/><circle cx="13" cy="4" r="2.7" fill="#ffcc85"/>
  </g></g>`;
}
function drawWindow(w,id,preview=false){
  const shape=shapes[w.shape][1], dual=round.config.color;
  const frame=dual?colors[w.color][1]:preview?'#d29b61':'#ffdeb4';
  const fat=dual?(preview?18:14):11;
  const light=`<circle class="light" r="141" fill="url(#goldGlow)"/><g class="halo" style="transform-origin:0 0"><circle r="111" fill="url(#goldGlow)"/><circle r="107" stroke="#fff19d" stroke-width="6" stroke-dasharray="11 15" stroke-linecap="round" fill="none"/></g>`;
  const room=preview&&dual?shutter(-1)+shutter(1):preview?'<path d="M0-90V92M-91 2H91" stroke="#b88150" stroke-width="9"/>':
    `<g class="inside"><circle r="95" fill="url(#lit)"/><g class="animal"><g transform="translate(0 ${w.shape==='star'?0:4}) scale(${w.shape==='star'?.77:1})">${animal(w.animal)}</g></g></g>${shutter(-1)}${shutter(1)}`;
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true">
   <defs><clipPath id="hole${id}"><path d="${shape}"/></clipPath></defs>
   ${preview?'':light}
   <path d="${shape}" transform="translate(0 ${preview?2:6})" fill="#7d4a30" stroke="${preview?'#9f653c':'#76432c'}" stroke-width="${fat+9}" stroke-linejoin="round"/>
   <path d="${shape}" fill="url(#pane)"/>
   <g clip-path="url(#hole${id})">${room}</g>
   <path d="${shape}" fill="none" stroke="${preview?'#995b32':'#734128'}" stroke-width="${fat+6}" stroke-linejoin="round"/>
   <path d="${shape}" fill="none" stroke="${frame}" stroke-width="${fat}" stroke-linejoin="round"/>
   </svg>`;
}
function start(first=false){
  cancelHold();clearTimeout(nextTimer);cancelAnimationFrame(flightFrame);
  $('flight').removeAttribute('transform');$('shadow').style.opacity='';$('world').style.zIndex='';
  $('effects').replaceChildren();
  if(phase!=='READY')change('NEXT_ROUND');
  round=makeRound(mode,first);wrongAttempts=0;
  paintDiff();
  $('gable').style.display=mode?'':'none';
  promptBox.textContent=round.config.tip;
  targetIcon.innerHTML=drawWindow(round.target,'Goal',true);
  targetIcon.setAttribute('aria-label',label(round.target));
  Object.assign(targetIcon.dataset,round.target);
  board.replaceChildren();
  round.items.forEach((w,i)=>{
    const [x,y]=positions[mode?1:0][i],size=mode?183:209;
    const b=document.createElement('button');
    b.className='win';b.style.cssText=`left:${x-size/2}px;top:${y-size/2}px;width:${size}px;height:${size}px;animation-delay:${i*.035}s`;
    b.innerHTML=drawWindow(w,i);
    b.dataset.shape=w.shape;b.dataset.color=w.color;
    b.setAttribute('aria-label',label(w));b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>choose(w));
    board.append(b);Object.assign(w,{b,x,y});
  });
  change('SEARCHING');
}
function correct(w){return match(w,round.target,round.config)}
function animate(el,cls){
  el.classList.remove(cls); void el.getBoundingClientRect();el.classList.add(cls);
}
function choose(w){
  if(phase!=='SEARCHING')return;
  if(w.open){animate(w.b,'again');chime([987.77,1318.51]);burst(w.x,w.y,6,70);return}
  if(!correct(w)){
    wrongAttempts++;
    animate(w.b,'knock');knock();
    promptBox.textContent=mode===2?'再看看形狀和窗框的顏色喔！':'再看看上面牌子的形狀喔！';
    if(wrongAttempts>=2){
      for(const item of round.items)if(correct(item)&&!item.open)item.b.classList.add('hint');
      promptBox.textContent='跟著閃閃的光圈找找看！';
    }
    return;
  }
  w.open=true;wrongAttempts=0;
  w.b.classList.remove('knock');w.b.classList.add('open');
  w.b.setAttribute('aria-pressed','true');w.b.setAttribute('aria-label',label(w)+'裡的'+w.animal);
  for(const item of round.items)item.b.classList.remove('hint');
  burst(w.x,w.y,12,124);animate($('owl'),'happy');openSound();
  if(round.items.some(item=>correct(item)&&!item.open)){
    promptBox.textContent='太棒了！再找一扇一樣的窗戶喔！';
  }else{
    change('WIN');
    promptBox.textContent='晚安～小動物的燈都亮起來囉！';
    chime([523.25,659.26,783.99,1046.5,1318.51],.93,.14);
    for(const [x,y] of [[605,385],[800,320],[985,385],[785,654]])burst(x,y,13,210);
    fly();nextTimer=setTimeout(()=>start(),2600);
  }
}
function burst(x,y,n,r){
  if(reduced.matches)return;
  for(let i=0;i<n;i++){
    const a=(i+Math.random()*.7)*6.283/n,d=r*random(.55,1.14);
    $('effects').insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y}) scale(${random(.36,.87)})"><g class="spark" style="--x:${Math.cos(a)*d*1.6}px;--y:${Math.sin(a)*d*1.6-45}px;--life:${random(.8,1.8)}s"><use href="${i%2?'#star':'#sparkle'}" color="${pick(['#ffe084','#fffad1','#ffd46a'])}"/></g></g>`);
    const node=$('effects').lastElementChild;
    node.addEventListener('animationend',()=>node.remove(),{once:true});
  }
}
function fly(){
  if(reduced.matches)return;
  const startTime=performance.now();
  $('shadow').style.opacity=0;$('world').style.zIndex=1;
  function move(time){
    const t=Math.max(0,Math.min(1,(time-startTime)/2450)),arc=Math.sin(Math.PI*t);
    const pos=arc*arc,s=1-.36*arc;
    const x=350+835*pos,y=544-316*arc+36*pos;
    $('flight').setAttribute('transform',`translate(${x} ${y}) rotate(${12*Math.sin(2*Math.PI*t)}) scale(${s}) translate(-350 -544)`);
    if(t<1)flightFrame=requestAnimationFrame(move);
    else{$('shadow').style.opacity='';$('world').style.zIndex=''}
  }
  flightFrame=requestAnimationFrame(move);
}

// 所有聲音皆在本機產生。
let ctx,master,audioError=false,soundOn=true;
const AudioEngine=window.AudioContext||window.webkitAudioContext;
function unlock(){
  if(!AudioEngine)return;
  try{
    if(!ctx){
      ctx=new AudioEngine();
      master=ctx.createGain();master.gain.value=soundOn?.68:0;master.connect(ctx.destination);
    }
    if(ctx.state!=='running')ctx.resume().then(()=>audioError=false).catch(()=>audioError=true);
  }catch{audioError=true}
}
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('keydown',unlock,true);
function note(f,delay,length,level,end=f,attack=.013){
  if(!master||!soundOn)return;
  const osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime+delay;
  osc.frequency.setValueAtTime(f,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+length*.72);
  env.gain.setValueAtTime(.0001,t);
  env.gain.exponentialRampToValueAtTime(level,t+attack);
  env.gain.exponentialRampToValueAtTime(.0001,t+length);
  osc.connect(env);env.connect(master);osc.start(t);osc.stop(t+length+.01);
}
function chime(notes,delay=0,step=.11){
  notes.forEach((f,i)=>{
    note(f,delay+i*step,1.1,.105);
    note(f*2.01,delay+i*step,.36,.019);
    note(f*3.03,delay+i*step,.18,.009);
  });
}
function hoot(d=0){for(const t of [d,d+.27]){
  note(486,t,.4,.15,335,.085);note(493,t,.43,.065,340,.085);
}}
function knock(){for(const t of [0,.145]){
  note(281,t,.14,.14,192,.005);note(467,t,.115,.07,371,.004);
}}
function openSound(){
  note(329,0,.16,.054,530,.035);note(296,.074,.14,.05,408,.03);
  chime([659.26,783.99,987.77],.08);hoot(.41);
}
$('sound').onclick=()=>{
  soundOn=!soundOn;
  $('sound').setAttribute('aria-pressed',soundOn);
  if(master)master.gain.setTargetAtTime(soundOn?.68:0,ctx.currentTime,.01);
  if(soundOn)chime([659,988]);
};
$('moonBtn').onclick=()=>{animate($('moon'),'rock');chime([659,988,1318],0,.16);burst(420,152,9,103)};
$('birdBtn').onclick=()=>{animate($('bird'),'hop');note(1120,0,.18,.074,1850);note(1550,.13,.24,.07,1110)};
$('owlBtn').onclick=()=>{animate($('owl'),'happy');hoot();burst(461,595,6,80)};
levels.onclick=()=>{window.KPBDiffPicker?.open()};
function setDiff(key){
  const i=DIFFS.indexOf(key);
  if(i>=0&&i!==mode){mode=i;persistMode();start();chime([523,783])}
}
const full=$('full'),root=document.documentElement;
full.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
full.onclick=async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{full.hidden=true}
};
function resizeIcon(){
 const active=document.fullscreenElement||document.webkitFullscreenElement;
 $('corners').setAttribute('d',active?'M7 17H17V7M31 7V17H41M41 31H31V41M17 41V31H7':'M7 17V7H17M31 7H41V17M41 31V41H31M17 41H7V31');
 full.setAttribute('aria-label',active?'退出全螢幕':'全螢幕');layout();
}
['fullscreenchange','webkitfullscreenchange'].forEach(e=>document.addEventListener(e,resizeIcon));

// 按住滿 800 毫秒才重置，放手、滑出或切換視窗都會取消。
const ring=$('ring'),reset=$('reset'),circ=2*Math.PI*ring.r.baseVal.value;
ring.setAttribute('stroke-dasharray',String(circ));
let holding=null,holdFrame,holdStart;
function cancelHold(){
  holding=null;cancelAnimationFrame(holdFrame);
  ring.setAttribute('stroke-dashoffset',String(circ));
}
function tick(){
  const p=Math.min(1,(performance.now()-holdStart)/800);
  ring.setAttribute('stroke-dashoffset',String(circ*(1-p)));
  if(p<1)holdFrame=requestAnimationFrame(tick);
  else{start();chime([523,659])}
}
function hold(id){
  if(holding!==null)return;
  holding=id;holdStart=performance.now();tick();
}
reset.addEventListener('pointerdown',e=>{
 if(e.button!==0||holding!==null)return;
 reset.setPointerCapture(e.pointerId);hold(e.pointerId);
});
reset.addEventListener('pointermove',e=>{
  if(holding!==e.pointerId)return;
  const r=reset.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelHold();
});
reset.addEventListener('pointerup',e=>{
  if(e.pointerId===holding){if(performance.now()-holdStart>=800)tick();cancelHold()}
});
for(const name of ['pointercancel','lostpointercapture'])reset.addEventListener(name,e=>{if(e.pointerId===holding)cancelHold()});
reset.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)hold('key')}});
reset.addEventListener('keyup',()=>{if(holding==='key')cancelHold()});
reset.addEventListener('blur',cancelHold);window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
$('game').addEventListener('click',e=>{
  if(phase==='WIN'&&!e.target.closest('#reset,#levels,.tool')){
    e.stopPropagation();start();
  }
},true);

window.SELF_CHECK=()=>{
  const checks=[];
  const check=(name,ok,detail)=>checks.push({name,passed:!!ok,detail:String(detail)});
  const path=['READY','SEARCHING','WIN','NEXT_ROUND','SEARCHING'];
  check('state_machine_valid',path.slice(1).every((s,i)=>transitions[path[i]].includes(s))&&phase in transitions&&stage.dataset.state===phase,phase);
  const offset=Number(ring.getAttribute('stroke-dashoffset'));
  check('reset_ring_idle_blank',holding===null&&Math.abs(offset-circ)<.1,offset+' / '+circ);
  const wins=Array.from(board.children).filter(el=>match(el.dataset,targetIcon.dataset,round.config)).length;
  check('target_window_exists',wins>=1&&wins<=2&&wins===round.items.filter(correct).length&&targetIcon.getAttribute('aria-label')===label(round.target),label(round.target)+' × '+wins);
  const external=document.querySelector('img[src],script[src],link[href],audio[src],video[src],iframe[src],image[href],use:not([href^="#"])');
  const emoji=/\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F/u.test(document.documentElement.outerHTML);
  check('zero_emoji_and_external_refs',!external&&!emoji,'外部資源 '+Number(!!external)+'，表情符號 '+Number(emoji));
  check('audio_unlock_ready',!!AudioEngine&&!audioError&&(!ctx||ctx.state!=='closed'),ctx?ctx.state:'等待首次觸控');
  check('difficulty_layout',board.children.length===modes[mode].count&&levels.textContent===DIFF_NAMES[mode],levels.textContent);
  return {passed:checks.every(c=>c.passed),checks};
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff});
start(true);
})();
