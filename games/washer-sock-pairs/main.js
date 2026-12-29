'use strict';
const $=id=>document.getElementById(id);
const game=$('game'), grid=$('grid'), rack=$('rack');
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],PAIRS=[2,3,4],store=window.KPBStorage('washer-sock-pairs');
function paintDiff(){const i=PAIRS.indexOf(mode),plaque=$('diffPlaque');plaque.textContent=DIFF_NAMES[i];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[i]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
function shuffle(items){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
const colors=[
  ['red','珊瑚紅','#EB736B','#C9524A','#ae453e'],
  ['yellow','陽光黃','#F6D05C','#D6A936','#ae7628'],
  ['purple','薰衣草紫','#A988D8','#7F5FB0','#74519a'],
  ['mint','薄荷綠','#79BEB4','#51968C','#418377'],
  ['blue','天空藍','#7AB8E8','#518EBD','#3e7eac'],
  ['orange','蜜桃橘','#F5A472','#CE7B49','#b4663a']
];
const designs=[['stripes','橫條紋'],['stars','星星'],['dots','圓點點'],['zigzag','波浪紋'],['hearts','愛心'],['solid','雙環邊條']];
function design(c,p){
  return {c,p,key:colors[c][0]+'_'+designs[p][0],name:colors[c][1]+designs[p][1]+'襪子'};
}
function makeBoard(n,first=false){
  const order=first?[0,1,3,2]:shuffle([0,1,2,3,4,5]);
  const prints=first?order:shuffle([0,1,2,3,4,5]);
  const pairs=order.slice(0,n).map((c,i)=>design(c,prints[i]));
  return shuffle([...pairs,...pairs]);
}
const contour='M61 10Q62 4 69 5Q95 10 121 9Q129 9 128 17L120 81Q119 87 122 98C127 117 117 129 103 134Q87 139 66 156C47 172 23 170 12 156Q-1 140 12 122Q20 111 42 95Q53 87 54 73Z';
function printPattern(p){
  let s='';
  switch(designs[p][0]){
    case 'stripes':
      s='<path d="M47 42Q77 50 130 50M45 61Q80 70 128 69M41 80Q80 90 123 88M36 94Q71 105 79 149M20 106Q52 113 64 157" fill="none" stroke="currentColor" stroke-width="8"/>';break;
    case 'zigzag':
      for(let y of [42,62,82])s+='<path d="M43 '+y+'l12 11 13-10 12 12 14-10 12 12 14-11 13 11" stroke="currentColor" stroke-width="7" fill="none"/>';break;
    case 'solid':s='<path d="M50 43Q80 51 131 51M49 59Q80 67 130 67" fill="none" stroke="currentColor" stroke-width="8"/>';break;
    default:
      const dot=p===2;
      for(let j=0;j<6;j++){
        for(let i=0;i<5;i++){
          const x=i*32+((j%2)?17:1),y=41+j*24+x*.055;
          if(y<90&&x<41)continue;
          if(dot)s+='<circle cx="'+x+'" cy="'+y+'" r="6.4"/>';
          else if(p===1)s+='<use href="#star" transform="translate('+(x-11)+' '+(y-11)+') scale(.22)"/>';
          else s+='<path transform="translate('+x+' '+y+') rotate(6)" d="M0-5C-9-16-18-3 0 8C18-3 9-16 0-5"/>';
        }
      }
  }
  return s;
}
const patterns=designs.map((_,i)=>printPattern(i));
function sockArt(d,id){
  const [,,base,trim,edge]=colors[d.c];
  let ribs='';
  for(let i=0;i<6;i++){let x=69+i*10;ribs+='M'+x+' '+(10+i*.7)+'l-2 16'}
  return `<svg viewBox="0 0 136 174" aria-hidden="true" focusable="false">
  <defs><clipPath id="${id}"><path d="${contour}"/></clipPath></defs>
  <path fill="#bc854d" opacity=".22" transform="translate(1 5)" d="${contour}"/>
  <path fill="${base}" d="${contour}"/>
  <g clip-path="url(#${id})">
    <g fill="#fffae7" color="#fffae7" opacity=".91">${patterns[d.p]}</g>
    <g fill="${trim}" stroke="${edge}" stroke-width="2.3">
      <path d="M55 1H133V32Q91 34 54 26Z"/>
      <path d="M130 85Q107 87 94 99Q89 113 99 136L132 132Z"/>
      <path d="M3 122Q46 121 56 167L29 178 0 165Z"/>
    </g>
    <path d="${ribs}" stroke="${edge}" opacity=".67" stroke-width="2.4"/>
    <path d="M56 12Q87 16 123 14L122 33Q82 33 56 25ZM126 92L125 120 100 135 96 102ZM6 126Q43 126 51 162L17 171 0 149Z" fill="${base}" opacity=".49"/>
    <path d="M62 10Q90 14 114 13M63 32L58 74Q57 88 45 98L22 116" stroke="#fff" opacity=".25" stroke-width="5" fill="none"/>
    <path d="M119 8L110 78Q108 88 112 103Q115 118 100 124Q81 131 58 148T11 150L13 171H117L136 112V8Z" fill="${edge}" opacity=".22"/>
    <path d="M12 137Q11 149 23 155" stroke="white" opacity=".23" stroke-width="5" fill="none"/>
  </g><path fill="none" d="${contour}" stroke="${edge}" stroke-width="3.2"/></svg>`;
}
$('weave').innerHTML=Array.from({length:6},(_,j)=>{
  let row='';
  for(let i=0;i<8;i++){
    const x=41+24*i+((j%2)*6),y=81+12*j+13*(1-((x-126)/95)**2);
    if(x<40+j*1.5||x>214-j*1.7)continue;
    row+='<path d="M'+x+' '+y+'l13 '+((130-x)*.037)+'"/>';
  }return row;
}).join('');

// All sound is synthesized locally after the first gesture.
let audio, soundOn=true;
function unlock(){
  try{
    if(!audio){const AudioEngine=window.AudioContext||window.webkitAudioContext;if(AudioEngine)audio=new AudioEngine()}
    if(audio&&audio.state!=='running')audio.resume().catch(()=>{});
  }catch(e){}
}
document.addEventListener('pointerdown',unlock,{capture:true});
document.addEventListener('keydown',unlock,{capture:true});
function tone(f,end,len,delay=0,vol=.075,type='sine'){
  if(!soundOn||!audio||audio.state!=='running')return;
  const t=audio.currentTime+delay,osc=audio.createOscillator(),amp=audio.createGain();
  osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+len);
  amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(vol,t+.009);amp.gain.exponentialRampToValueAtTime(.0001,t+len);
  if(type==='triangle'){
    const low=audio.createBiquadFilter();low.type='lowpass';low.frequency.value=f*3;osc.connect(low);low.connect(amp);
  }else osc.connect(amp);
  amp.connect(audio.destination);osc.start(t);osc.stop(t+len+.01);
}
function swoosh(){
  if(!soundOn||!audio||audio.state!=='running')return;
  const t=audio.currentTime,noise=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();
  noise.buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.35),audio.sampleRate);
  let data=noise.buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=rand(-1,1);
  filter.type='bandpass';filter.frequency.setValueAtTime(280,t);filter.frequency.exponentialRampToValueAtTime(1400,t+.29);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.1,t+.13);gain.gain.linearRampToValueAtTime(0,t+.35);
  noise.connect(filter);filter.connect(gain);gain.connect(audio.destination);noise.start();
}
function chime(won=false){
  [523.25,659.25,783.99,1046.5].slice(0,won?4:3).forEach((freq,i)=>{
    const lag=i*(won ? .115 : .086);
    tone(freq,freq,.4,lag,.065);tone(freq,freq,.28,lag,.037,'triangle');
  });
}
$('sound').onclick=()=>{
  soundOn=!soundOn;$('sound').setAttribute('aria-pressed',String(soundOn));
  if(soundOn)tone(440,680,.14);
};

// Coordinates are in the scene's design units, including during a resize.
let scale=1,extra=0,tall=false,loaded=false,mode=4,stars=0,board=[],socks=[],slots=[],hung=0,picked=null;
let phase='enter',loadId=0,tipTimer,queue=new Set();
const welcome='點選一對一樣的襪子，\n掛上晾衣架吧！';
function say(msg){$('cue').textContent=msg}
function later(fn,ms){
  const id=setTimeout(()=>{queue.delete(id);fn()},ms);
  queue.add(id);return id;
}
function centre(el){
  const r=el.getBoundingClientRect(),g=game.getBoundingClientRect();
  return {x:(r.left+r.width/2-g.left)/scale,y:(r.top+r.height/2-g.top)/scale};
}
function local(el,x,y){
  const r=el.getBoundingClientRect(),g=game.getBoundingClientRect();
  return {x:(r.left+x*r.width-g.left)/scale,y:(r.top+y*r.height-g.top)/scale};
}
function resize(){
  const w=$('room').clientWidth,h=$('room').clientHeight;
  const prevTall=tall,prevExtra=extra;
  tall=w/h<1.08;
  extra=tall?0:Math.round(Math.min(320,Math.max(0,h/w*1600-900)));
  const change=prevTall!==tall||prevExtra!==extra;
  game.classList.toggle('tall',tall);
  game.style.height=tall?'':900+extra+'px';
  for(const [id,base] of [['machine',217],['rack',200],['basket',249],['mat',473]]){
    $(id).style.top=tall?'':base+extra*.31+'px';
  }
  $('mat').style.height=tall?'':386+extra*.63+'px';
  $('helper').style.bottom=tall?'':extra*.14+'px';
  $('helper').style.transformOrigin='left bottom';
  $('helper').style.transform=tall?'':'scale('+(1+extra*.00012)+')';
  $('banner').style.transformOrigin='left top';
  $('tools').style.transformOrigin='right top';
  for(const id of ['banner','tools'])$(id).style.transform=tall?'':'scale('+(1+extra*.00055)+')';
  const W=game.offsetWidth,H=game.offsetHeight;
  scale=Math.min(w/W,h/H);
  const top=(h-scale*H)/2,left=(w-scale*W)/2;
  game.classList.toggle('compact',scale<(tall ? .43 : .5)&&(tall||extra<100));
  game.style.transform='translate('+left+'px,'+top+'px) scale('+scale+')';
  $('floor').style.top=(top+(tall?438:408+extra*.31)*scale)+'px';
  if(loaded&&change){
    bubbles();
    for(const f of $('flights').children)for(const a of f.getAnimations())a.finish();
  }
}
resize();window.addEventListener('resize',resize);
if(window.visualViewport)visualViewport.addEventListener('resize',resize);

function buildRack(){
  const space=660/mode,dist=mode===4?77:94,k=mode===4 ? .565 : .69;
  slots=[];let pegs='';
  for(let i=0;i<2*mode;i++){
    const x=31+space*(Math.floor(i/2)+.5)+(i%2 ? .5 : -.5)*dist+12;
    const u=(x-31)/660,y=50+140*u*(1-u);
    slots.push({x,y,k});
    pegs+='<use href="#peg" transform="translate('+x+' '+y+') rotate('+(i%2?-5:5)+')"/>';
  }
  $('pins').innerHTML=pegs;$('laundry').replaceChildren();
}
function hang(index,d){
  const {x,y,k}=slots[index],art=sockArt(d,'h'+index);
  $('laundry').insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y+1})"><g class="hung"><g transform="scale(${k}) translate(-94 -11)">${art.replace(/^<svg /,'<svg width="136" height="174" ')}</g></g></g>`);
}
function moveSock(index,slot){
  const el=socks[index],out=slot!==undefined,from=out?centre(el):local($('machine'),226/380,185/360);
  const goal=out?slots[slot]:null,unit=rack.offsetWidth/722;
  const dest=out?local(rack,(goal.x-26*goal.k)/722,(goal.y+1+76*goal.k)/260):centre(el);
  const flyer=document.createElement('div');flyer.className='fly';
  flyer.innerHTML=sockArt(board[index],'f'+index);
  const size=Math.min(el.clientHeight*(game.classList.contains('compact') ? .81 : .91),el.clientWidth*.96*174/136)/174;
  flyer.style.cssText='width:136px;height:174px;left:'+(from.x-68)+'px;top:'+(from.y-87)+'px';
  $('flights').append(flyer);
  const dx=dest.x-from.x,dy=dest.y-from.y;
  const t=(p,h,a,k)=>'translate('+dx*p+'px,'+(dy*p-h)+'px) rotate('+a+'deg) scale('+k+')';
  const frames=out?[
    {transform:t(0,0,0,size)},{transform:t(.5,90,index%2?16:-16,size*.9),offset:.46},
    {transform:t(1,0,0,unit*goal.k)}
  ]:[
    {transform:t(0,0,-45,.13),opacity:0},{transform:t(.14,50,4,.45),offset:.19,opacity:1},
    {transform:t(.55,tall?80:134,18,size*.87),offset:.54},{transform:t(1,0,0,size),opacity:1}
  ];
  const a=flyer.animate(frames,{duration:reduce.matches?1:out?600:580,delay:reduce.matches?0:out?0:160+index*53,easing:'cubic-bezier(.32,0,.29,1)',fill:'both'});
  const revision=loadId;
  return a.finished.then(()=>{
    if(revision!==loadId)return;
    flyer.remove();
    if(out)hang(slot,board[index]);else el.classList.remove('gone');
  },()=>{});
}
function spark(pos,number=8,spread=76,kind='shine'){
  if(reduce.matches)return;
  for(let i=0;i<number;i++){
    const bit=document.createElement('div'),isBubble=kind==='bubble';
    const dim=isBubble?rand(22,65):rand(12,32);
    const angle=2*Math.PI*(i+Math.random()*.55)/number;
    const dx=Math.cos(angle)*rand(.5,1.2)*spread,dy=isBubble?-rand(.45,1.5)*spread:Math.sin(angle)*spread;
    bit.className='bit';bit.style.cssText='left:'+(pos.x-dim/2)+'px;top:'+(pos.y-dim/2)+'px;width:'+dim+'px';
    bit.innerHTML=isBubble?'<svg viewBox="0 0 100 100"><use href="#bubble"/></svg>':'<svg viewBox="0 0 24 24"><use href="#shine" fill="'+['#ffc343','#ff9872','#63c7b4','#ffd650'][i%4]+'" stroke="white"/></svg>';
    $('effects').append(bit);
    const path='translate('+dx+'px,'+dy+'px)';
    bit.animate([{transform:'scale(.2)',opacity:0},{opacity:1,offset:.15},{transform:path+' scale(1.1)',opacity:1,offset:.72},{transform:path+' scale(.4)',opacity:0}],{duration:isBubble?rand(890,1800):rand(490,850),easing:'ease-out'}).onfinish=()=>bit.remove();
  }
}
function party(){
  if(reduce.matches)return;
  const W=game.offsetWidth,H=game.offsetHeight;
  for(let i=0;i<66;i++){
    const p=document.createElement('span'),x=rand(0,W),drop=rand(.57,1.15)*H;
    p.className='bit';p.style.cssText='top:-28px;left:'+x+'px;width:12px;height:23px;border-radius:4px;background:'+colors[i%6][2];
    $('effects').append(p);
    p.animate([{transform:'translateY(0)'},{opacity:.9,offset:.63},{transform:'translate('+rand(-200,200)+'px,'+drop+'px) rotate('+rand(200,760)+'deg)',opacity:0}],{duration:rand(1300,2600),delay:rand(0,570)}).onfinish=()=>p.remove();
  }
  spark(centre($('mat')),15,320,'bubble');
}
function bubbles(){
  const box=$('floaters');box.replaceChildren();
  const places=tall?[[16,514,48],[918,516,62],[445,1080,47],[862,1135,67],[62,1050,28],[499,489,40]]:
  [[404,344,48],[453,399,29],[380,454,36],[496,253,33],[457,538,74],[327,620,27],[511,730,40],[763,462,49],[1137,451,34],[1493,461,55],[1534,692,45],[39,501,32]];
  for(const [x,baseY,w] of places){
    const y=baseY+extra*(baseY>600 ? .72 : .31);
    const b=document.createElement('button');b.tabIndex=-1;b.className='soap';b.setAttribute('aria-label','戳泡泡');
    b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+w+'px;--dx:'+rand(-12,12)+'px;--t:'+rand(2.2,4.5)+'s;animation-delay:-'+rand(0,3)+'s';
    b.innerHTML='<svg viewBox="0 0 100 100"><use href="#bubble"/></svg>';
    b.onclick=()=>{
      spark(centre(b),6,w*.6);tone(520,880,.05);b.style.visibility='hidden';
      later(()=>{b.style.visibility='';b.animate([{opacity:0},{opacity:1}],{duration:520})},rand(1400,3000));
    };
    box.append(b);
  }
}
function score(){
  $('total').textContent=String(stars);
  $('score').setAttribute('aria-label','收集了 '+stars+' 顆星星');
}
function clearTips(){
  clearTimeout(tipTimer);
  socks.forEach(b=>b.classList.remove('tip'));
}
function markTips(items,ms){
  clearTips();
  items.forEach(i=>socks[i].classList.add('tip'));
  tipTimer=setTimeout(clearTips,ms);
}
function twin(i){return board.findIndex((d,j)=>i!==j&&d.key===board[i].key)}
function help(){
  const buddy=$('friend');
  buddy.classList.remove('blow');void buddy.offsetWidth;buddy.classList.add('blow');
  spark(local(buddy,.89,.32),7,145,'bubble');tone(520,880,.05);tone(640,990,.06,.14);
  if(phase==='done'){say('按「再洗一桶」，\n一起繼續玩吧！');return}
  if(phase!=='ready')return;
  const i=picked??socks.findIndex(s=>!s.disabled);
  if(i<0)return;
  markTips(picked===null?[i,twin(i)]:[twin(i)],2900);
  say(picked===null?'看，這兩隻一樣！\n點點發光的襪子。':'找到另一隻了！\n點點發光的襪子。');
}
$('friend').onclick=$('hint').onclick=help;
function select(i,on){
  socks[i].classList.toggle('picked',on);
  socks[i].setAttribute('aria-pressed',String(on));
}
async function play(i){
  if(phase!=='ready'||socks[i].disabled)return;
  if(picked===null){
    if(!socks[i].classList.contains('tip'))clearTips();
    else socks[i].classList.remove('tip');
    picked=i;select(i,true);tone(320,480,.07);say('找一找，另一隻\n一樣的襪子在哪裡？');return;
  }
  const a=picked,b=i;picked=null;clearTips();
  if(a===b){select(i,false);tone(440,310,.07);say(welcome);return}
  select(b,true);
  if(board[a].key!==board[b].key){
    phase='miss';say('再找找看，\n試試發光的那一隻！');
    tone(260,260,.17,0,.075,'triangle');tone(200,200,.2,.14,.07,'triangle');
    [a,b].forEach(j=>socks[j].classList.add('miss'));
    markTips([twin(a)],2000);
    later(()=>{
      [a,b].forEach(j=>{select(j,false);socks[j].classList.remove('miss')});
      phase='ready';say('看看顏色和花紋，\n哪兩隻一樣呢？');
    },480);
    return;
  }
  phase='match';chime();say('配對成功！\n一起掛上去囉！');
  for(const j of [a,b]){
    spark(centre(socks[j]),10,99);select(j,false);
    socks[j].disabled=true;socks[j].classList.add('gone');
  }
  const revision=loadId;
  await Promise.all([moveSock(a,2*hung),moveSock(b,2*hung+1)]);
  if(revision!==loadId)return;
  tone(780,600,.035,0,.13,'triangle');tone(780,740,.03,.055,.09,'triangle');
  const slot=slots[hung*2];
  spark(local(rack,(slot.x+slots[2*hung+1].x)/1444,slot.y/260),8,61);
  hung++;
  if(hung===mode){
    phase='done';stars++;score();chime(true);party();
    $('finish').hidden=false;say('好棒！洗好一桶，\n得到一顆星星！');
    $('score').animate([{transform:'scale(1)'},{transform:'scale(1.17)'},{transform:'scale(1)'}],{duration:530});
  }else{
    phase='ready';say(hung===mode-1?'只剩最後一雙了，\n一起找出來吧！':'好眼力！\n再找一雙吧！');
  }
}
async function newLoad(n,first=false){
  cancelHold();clearTips();queue.forEach(clearTimeout);queue.clear();
  const revision=++loadId;
  for(const el of [$('flights'),$('effects')]){
    for(const a of el.getAnimations({subtree:true}))a.cancel();
    el.replaceChildren();
  }
  phase='enter';mode=n;picked=null;hung=0;
  $('finish').hidden=true;score();say(welcome);
  paintDiff();
  grid.style.setProperty('--n',n);board=makeBoard(n,first);
  buildRack();bubbles();grid.replaceChildren();
  socks=board.map((d,i)=>{
    const el=document.createElement('button');
    el.className='sock gone';el.setAttribute('aria-label',d.name);el.setAttribute('aria-pressed','false');el.dataset.key=d.key;
    el.innerHTML=sockArt(d,'sock'+i);el.onclick=()=>play(i);grid.append(el);return el;
  });
  game.classList.remove('wash');void game.offsetWidth;game.classList.add('wash');
  swoosh();spark(local($('machine'),.67,.58),11,167,'bubble');
  loaded=true;
  await Promise.all(socks.map((_,i)=>moveSock(i)));
  if(revision===loadId)phase='ready';
}
$('diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[PAIRS.indexOf(mode)],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||PAIRS[i]===mode)return;store.set('diff',key);newLoad(PAIRS[i])}});
$('next').onclick=()=>newLoad(mode);

// The reset progress path is always empty outside of an active hold.
const HOLD_MS=800,reset=$('reset'),ring=$('ring'),circ=2*Math.PI*Number(ring.getAttribute('r'));
let hold=null,frame=0;
ring.setAttribute('stroke-dasharray',circ+' '+circ);
function cancelHold(){
  hold=null;cancelAnimationFrame(frame);ring.setAttribute('stroke-dashoffset',String(circ));
}
function holdStart(id){
  if(hold)return;
  hold={id,start:performance.now()};
  function tick(){
    if(!hold)return;
    const p=Math.min(1,(performance.now()-hold.start)/HOLD_MS);
    ring.setAttribute('stroke-dashoffset',String(circ*(1-p)));
    if(p>=1){cancelHold();newLoad(mode)}else frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
}
reset.addEventListener('pointerdown',e=>{
  if(e.button!==0||hold)return;
  e.preventDefault();reset.setPointerCapture(e.pointerId);holdStart(e.pointerId);
});
reset.addEventListener('pointermove',e=>{
  if(hold?.id!==e.pointerId)return;
  const r=reset.getBoundingClientRect();
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.62)cancelHold();
});
for(const evt of ['pointerup','pointercancel','lostpointercapture']){
  reset.addEventListener(evt,e=>{if(hold?.id===e.pointerId){
      const complete=evt==='pointerup'&&performance.now()-hold.start>=HOLD_MS;
      cancelHold();if(complete)newLoad(mode);
    }});
}
reset.addEventListener('contextmenu',e=>e.preventDefault());
reset.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)holdStart('key')}};
reset.onkeyup=()=>{if(hold?.id==='key')cancelHold()};
reset.onblur=cancelHold;window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',cancelHold);
cancelHold();
window.SELF_CHECK=function(){
  const checks=[];
  const check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail});
  const art=new Set(colors.flatMap((_,c)=>designs.map((_,p)=>sockArt(design(c,p),'testClip'))));
  check('襪子圖形',art.size===36&&[...art].every(s=>s.includes('<clipPath')&&s.includes('<svg')),art.size+' 款獨立圖形');
  const paired=(items,n)=>{
    const keys=items.map(d=>d.key);
    return keys.length===n*2&&new Set(keys).size===n&&keys.every(k=>keys.filter(x=>x===k).length===2);
  };
  for(const n of [2,3,4]){
    const batch=Array.from({length:100},()=>makeBoard(n));
    check(n+' 雙配對',batch.every(row=>paired(row,n)),'隨機產生 100 桶，每款各兩隻');
    check(n+' 雙數量',batch.every(row=>row.length===n*2)&&PAIRS[n-2]===n,n*2+' 隻襪子');
  }
  check('目前畫面',paired(board,mode)&&grid.childElementCount===mode*2&&$('pins').childElementCount===mode*2,mode+' 雙');
  const outside=[...document.querySelectorAll('script[src],link[href],img[src],audio[src],source[src],use[href],image[href]')].filter(el=>/^(https?:)?\/\//i.test(el.getAttribute('src')||el.getAttribute('href')));
  check('離線資源',!outside.length,'外部依賴 '+outside.length+' 項');
  check('長按重置',HOLD_MS===800&&!hold&&Number(ring.getAttribute('stroke-dashoffset'))===circ&&Number(ring.getAttribute('stroke-dasharray').split(' ')[0])===circ,'按住 '+HOLD_MS+' 毫秒，待機偏移量 '+ring.getAttribute('stroke-dashoffset'));
  return {passed:checks.every(c=>c.passed),checks};
};
newLoad((()=>{const i=DIFFS.indexOf(store.get('diff'));return PAIRS[i>=0?i:0]})(),true);
