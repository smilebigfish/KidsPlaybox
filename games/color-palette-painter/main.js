'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const game=$('#game'),talk=$('#talk'),deck=$('#cards'),lab=$('#lab'),bowl=$('.bowl'),fx=$('#effects');
const config=[
 {name:'簡單',count:3,light:[84,55,26],jars:4,recipes:3},
 {name:'普通',count:5,light:[84,70,56,40,24],jars:4,recipes:6},
 {name:'困難',count:7,light:[88,76,64,52,40,28,16],jars:5,recipes:7}
];
const hues=[215,4,138,28,272,332,180];
const colors={r:['紅色','#f25750'],y:['黃色','#ffdc35'],b:['藍色','#387ee4'],w:['白色','#fff'],g:['綠色','#43bd77']};
const recipes=[
 ['ry','橘色','#ff9139'],['by','綠色','#43bd77'],['rb','紫色','#9b62dc'],['rw','粉紅色','#ffabc9'],['bw','淺藍色','#97d7ff'],['yw','淺黃色','#fff2a0'],['gw','淺綠色','#a9eac3']
];
const pair=(a,b)=>[a,b].sort().join('');
const pigments=Object.fromEntries(recipes.map(([p,,c])=>[pair(...p),c]));
Object.assign(pigments,{bg:'#159caa',gr:'#99623f',gy:'#a3d949'});
const mix=(a,b)=>pigments[pair(a,b)];
const choose=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const solved=a=>a.every((v,i)=>v===i);
function makeRound(setting,prev){
 let hue=choose(hues.filter(h=>h!==prev)),order=shuffle(setting.light.map((_,i)=>i));
 if(solved(order))[order[0],order[1]]=[order[1],order[0]];
 return {hue,order,light:setting.light.slice()};
}
const KEYS=['easy','normal','hard'],store=window.KPBStorage?.('color-palette-painter');
let mode='sort',difficulty=Math.max(0,KEYS.indexOf(store?.get('diff')||'normal')),lastHue=-1,lastTarget='',lastShape=-1,order=[],selected=null,target,first='',isAnimating=false;
if(difficulty<0)difficulty=1;
function paintDiff(){
 const cfg=config[difficulty],btn=$('#diff');
 btn.innerHTML='<svg viewBox="0 0 '+(24*(difficulty+1))+' 24" fill="currentColor" aria-hidden="true">'+Array.from({length:difficulty+1},(_,j)=>'<use href="#star" x="'+(12+j*24)+'" y="12"/>').join('')+'</svg><span>'+cfg.name+'</span>';
 btn.setAttribute('aria-label','目前難度'+cfg.name+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0||i===difficulty)return;
 difficulty=i;store?.set('diff',key);tap();newRound()
}
let jobs=new Set(),hintJob;
function later(fn,ms){const id=setTimeout(()=>{jobs.delete(id);fn()},ms);jobs.add(id);return id}
function ready(){return !isAnimating}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function animate(el,steps,duration,delay=0){
 if(!el.animate)return;
 return el.animate(steps,{duration:reduced.matches?1:duration,delay:reduced.matches?0:delay,easing:'ease-in-out'});
}
function hop(el){animate(el,[{transform:'scale(1)'},{transform:'translateY(-12%) rotate(-4deg) scale(1.06)'},{transform:'scale(1)'}],300)}
let audio,enabled=true;
function unlock(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return;
  if(!audio)audio=new C();
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{}
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,true);
function tone(freq,duration,gain=.12,wait=0,type='sine'){
 if(!enabled||!audio)return;
 const o=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+wait;
 o.type=type;o.frequency.setValueAtTime(freq[0],t);
 for(let i=1;i<freq.length;i++)o.frequency.linearRampToValueAtTime(freq[i],t+duration*i/(freq.length-1));
 vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(gain,t+.008);vol.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(vol);vol.connect(audio.destination);o.start(t);o.stop(t+duration+.01);
}
const tap=()=>tone([520,620],.06,.17);
$('#sound').onclick=()=>{enabled=!enabled;$('#sound').setAttribute('aria-pressed',enabled);$('#waves').setAttribute('d',enabled?'M26 14Q31 20 26 26M31 8Q41 20 31 32':'M26 15L36 25M26 25L36 15');tap()};
function point(el){let b=el.getBoundingClientRect(),r=game.getBoundingClientRect();return [b.x+b.width/2-r.x,b.y+b.height/2-r.y]}
function effect(x,y,w,h,view,content,steps,ms){
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
 el.setAttribute('viewBox',view);el.innerHTML=content;
 el.style.cssText='left:'+(x-w/2)+'px;top:'+(y-h/2)+'px;width:'+w+'px;height:'+h+'px';
 fx.append(el);animate(el,steps,ms);later(()=>el.remove(),ms);
}
function burst(el,n=10){
 if(reduced.matches)return;
 const [x,y]=point(el),unit=game.offsetWidth/90;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,s=(1.2+Math.random()*1.4)*unit,dist=el.offsetWidth*.48+unit*(2+Math.random()*3);
  const to=d=>'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px)';
  effect(x,y,s,s,'-22 -22 44 44','<use href="'+(i%3?'#shine':'#star')+'" fill="'+choose(['#ffbd30','#ffe06c','#ff985c'])+'" stroke="white" stroke-width="1.2"/>',
   [{transform:to(dist*.42)+' scale(.2)',opacity:0},{transform:to(dist*.8)+' scale(1.12)',opacity:1,offset:.45},{transform:to(dist)+' scale(.35)',opacity:0}],680+Math.random()*320);
 }
}
const messages={sort:'點兩張卡片換位置，\n把顏色排整齊喔！',mix:'點兩罐顏料倒進\n盆子裡試試看！',win:'太棒了！你是最棒的\n小畫家！',retry:'喔喔，再加別的\n顏色試試看！'};
function say(key){talk.textContent=messages[key]}
function win(){
 isAnimating=true;say('win');game.classList.add('won');
 [523.25,659.25,784,1046.5].forEach((f,i)=>tone([f],.45,.17,i*.105));
 if(mode==='sort')$$('.chip').forEach((el,i)=>later(()=>{hop(el);burst(el,7)},i*95));
 else{$('#figure g').style.transition='fill .26s ease';$('#figure g').setAttribute('fill',target[2]);hop($('#figure'));burst(bowl,18);burst($('#figure'),10)}
 later(newRound,1500);
}
function clearHint(){clearTimeout(hintJob);$$('.suggest').forEach(el=>el.classList.remove('suggest'))}
function unselect(){
 if(selected!==null)deck.children[selected].setAttribute('aria-pressed','false');
 selected=null;
}
function drawSort(setting){
 const round=makeRound(setting,lastHue);lastHue=round.hue;order=round.order;
 selected=null;
 $('#sort').style.setProperty('--cw',({3:23,5:16.75,7:12})[setting.count]+'%');
 $('.slots').innerHTML='<div class="slot"></div>'.repeat(order.length);
 deck.replaceChildren();
 order.forEach((rank,i)=>{
  let el=document.createElement('button');el.className='card';el.setAttribute('aria-pressed','false');
  el.setAttribute('aria-label','第'+(i+1)+'張色卡');el.dataset.rank=rank;
  el.style.setProperty('--color','hsl('+lastHue+', '+(lastHue===28?81:68)+'%, '+round.light[rank]+'%)');
  el.innerHTML='<span class="chip"></span>';el.onclick=()=>pick(i);deck.append(el);
 });
}
function pick(i){
 if(!ready())return;
 clearHint();
 if(selected===null){selected=i;deck.children[i].setAttribute('aria-pressed','true');tap();return}
 if(i===selected){unselect();tap();return}
 isAnimating=true;
 const j=selected,a=deck.children[j],b=deck.children[i],[x,y]=point(a),[x2,y2]=point(b),dx=x2-x,u=game.offsetWidth/90;
 unselect();tone([420,660],.1,.125,0,'triangle');
 a.style.transition='none';void a.offsetWidth;a.style.transition='';a.style.zIndex=4;b.style.zIndex=3;
 const move=(e,d,up)=>animate(e.querySelector('.chip'),[
 {transform:up?'translateY(-13%) rotate(-3deg)':'none'},
 {transform:'translate('+d*.5+'px,'+(up?-4.5:2.6)*u+'px) rotate('+(up?6:-6)+'deg) scale(.94)'},
 {transform:'translateX('+d+'px)'}],390);
 move(a,dx,true);move(b,-dx,false);
 if(!reduced.matches)effect((x+x2)/2,(y+y2)/2,8*u,7*u,'0 0 120 100','<path d="M9 29Q45 3 86 19L92 7L113 39L76 40L81 30Q48 15 13 37Z M111 71Q75 97 34 81L28 93L7 61L44 60L39 70Q72 85 107 63Z" stroke="white" stroke-width="4" stroke-linejoin="round" fill="#efa636" style="filter:drop-shadow(0 2px 4px #76533766)"/>',[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.8)'}],440);
 later(()=>{
  [order[j],order[i]]=[order[i],order[j]];
  const c=a.style.getPropertyValue('--color');a.style.setProperty('--color',b.style.getPropertyValue('--color'));b.style.setProperty('--color',c);
  a.dataset.rank=order[j];b.dataset.rank=order[i];a.style.zIndex=b.style.zIndex='';
  if(solved(order))win();else isAnimating=false;
 },390);
}
const shapes=[
 '<path d="M80 46Q72 22 85 11" stroke="#988262" fill="none"/><path d="M82 33Q87 3 119 14Q112 38 82 33Z" fill="#a7d47e" stroke="#80b063"/><path d="M80 47C31 17 4 77 40 123Q57 147 80 135Q110 149 129 108C149 65 130 22 80 47Z"/><path d="M45 72Q47 62 57 61" stroke="#fff" fill="none"/>',
 '<use href="#star" transform="translate(80 74) scale(5.85)" stroke-width=".85"/>',
 '<path d="M80 137C-31 72 42-12 80 41C117-12 191 72 80 137Z"/>',
 '<path d="M82 106Q65 116 78 130T74 147" fill="none"/><path d="M80 104L70 117H90Z"/><path d="M80 108C57 108 35 80 35 53A45 44 0 1 1 125 53C125 80 103 108 80 108Z"/><path d="M54 43Q58 30 70 28" stroke="#fff" fill="none"/>',
 '<path d="M43 81C10 50 51 6 82 33Q99 47 89 72Q106 86 139 66Q149 127 77 133Q6 129 43 81Z"/><path d="M41 50Q24 55 14 52Q11 71 40 69Z" stroke="#de8d42" fill="#ffc061"/><circle cx="55" cy="47" r="5" stroke="none" fill="#5c5351"/><path d="M72 92Q92 96 115 88Q98 120 72 106" fill="none"/>',
 '<path d="M111 89Q132 82 121 56Q115 39 124 26Q136 34 137 46Q143 38 153 39Q154 60 140 66Q143 124 77 130Q16 129 12 87C7 31 88 17 111 89Z"/><circle cx="43" cy="83" r="6" stroke="none" fill="#48525d"/><path d="M14 97Q26 105 36 98M73 93Q78 110 98 105" fill="none"/>'
];
function jar(code){
 const [name,color]=colors[code];
 const el=document.createElement('button');
 el.className='paint';el.setAttribute('aria-label',name+'顏料');el.dataset.code=code;el.setAttribute('aria-pressed','false');
 el.innerHTML='<svg viewBox="0 0 152 156" aria-hidden="true"><ellipse cx="76" cy="148" rx="61" ry="8" fill="#996238" opacity=".2"/>'+
 '<path d="M26 34H126L127 45Q143 52 143 72L139 129Q139 151 76 151T13 129L9 72Q9 52 25 45Z" fill="#f2faff" stroke="#a5c4cb" stroke-width="3.5"/>'+
 '<path d="M18 69Q43 61 76 66T134 69L131 126Q131 143 76 143T21 126Z" fill="'+color+'" stroke="#61737b" stroke-opacity=".18" stroke-width="2"/>'+
 '<path d="M23 117Q65 135 130 118V128Q120 144 76 143T22 127Z" fill="#485476" opacity=".1"/>'+
 '<rect x="17" y="16" width="118" height="29" rx="10" fill="#ccdde4" stroke="#94b6c5" stroke-width="3"/>'+
 '<ellipse cx="76" cy="18" rx="59" ry="14" fill="white" stroke="#9ebfca" stroke-width="3"/>'+
 '<path d="M25 20V45Q26 57 38 56Q48 55 48 46V42Q48 36 55 37H77Q87 36 87 49V56Q87 67 99 65Q107 64 107 51V44Q110 37 121 37Q128 36 128 29V17Z" fill="'+color+'" stroke="#62767b" stroke-opacity=".18" stroke-width="2"/>'+
 '<ellipse cx="76" cy="18" rx="51" ry="9" fill="'+color+'"/><ellipse cx="76" cy="17" rx="47" ry="7" fill="#63443e" opacity=".12"/>'+
 '<path d="M30 79L32 100M33 111V114M39 15Q52 11 62 12" stroke="white" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>'+
 '<path d="M77 78Q112 118 77 122Q42 118 77 78Z" stroke="#778997" stroke-opacity=".22" stroke-width="2" fill="white" fill-opacity=".8"/>'+
 '<path d="M77 87Q99 115 77 115Q55 115 77 87Z" fill="'+color+'" stroke="#94acb9" stroke-width="1" stroke-opacity=".5"/></svg>';
 el.onclick=()=>pour(code,el);return el;
}
function rinse(){
 first='';$('#paintFill').style.transform='translateY(123px)';
 $$('.paint').forEach(el=>el.setAttribute('aria-pressed','false'));clearHint();
}
function drawMix(setting){
 rinse();
 target=choose(recipes.slice(0,setting.recipes).filter(r=>r[0]!==lastTarget));lastTarget=target[0];
 lastShape=choose(shapes.map((_,i)=>i).filter(i=>i!==lastShape));
 $('#figure').innerHTML='<g stroke-width="4.4" stroke="#acb5b8" stroke-linecap="round" stroke-linejoin="round" fill="currentColor">'+shapes[lastShape]+'</g>';
 $('#figure').style.color='#fff';$('#figure').style.transition='none';
 $('#colorName').textContent=target[1];$('#swatch').style.background=target[2];
 let codes=Object.keys(colors).slice(0,setting.jars);
 $('#paints').replaceChildren(...(difficulty===2?shuffle(codes):codes).map(jar));
}
function stream(el,c){
 if(reduced.matches)return;
 const [x,y]=point(el),[X,Y]=point(bowl),u=game.offsetWidth/90;
 for(let i=0;i<5;i++){
 const s=u*(1.6-i*.18);
 effect(x,y,s,s,'-12 -12 24 24','<circle r="10" fill="'+c+'" stroke="#b1ae9e" stroke-opacity=".38" stroke-width="1.5"/><circle cx="-3" cy="-4" r="2.8" fill="white" opacity=".6"/>',
 [{opacity:0,transform:'scale(.5)'},{opacity:1,offset:.07+i*.065,transform:'translateY(-1em)'},{opacity:1,offset:.55+i*.05,transform:'translate('+(X-x)*.55+'px,'+(Y-y-5*u)+'px)'},{opacity:0,transform:'translate('+(X-x)+'px,'+(Y-y)+'px) scale(.6)'}],310+i*17);
 }
}
function pour(code,el){
 if(!ready())return;
 clearHint();hop(el);
 if(first===code){tap();return}
 isAnimating=true;
 el.setAttribute('aria-pressed','true');tone([300,550,480],.18,.16);
 const c=colors[code][1],liquid=$('#liquid'),fill=$('#paintFill');
 stream(el,c);
 later(()=>{
   if(!first){
    liquid.style.transition='none';liquid.setAttribute('fill',c);fill.style.transform='translateY(47px)';
    first=code;
    later(()=>{isAnimating=false},125);
   }else{
    const result=mix(first,code);
    const swirl=$('#swirl');
    swirl.setAttribute('stroke',c);
    animate(swirl,[{strokeDasharray:'0 100',opacity:1},{strokeDasharray:'100 100',opacity:.95,offset:.52},{strokeDasharray:'100 100',opacity:0}],510);
    liquid.style.transition='fill .38s ease';fill.style.transform='translateY(6px)';
    animate(liquid,[{transform:'translateX(0)'},{transform:'translate(-24px,-7px) skewY(4deg)'},{transform:'translate(16px,9px) skewY(-4deg)'},{transform:'translateX(0)'}],500);
    later(()=>liquid.setAttribute('fill',result),120);
    later(()=>{
      if(pair(code,first)===pair(...target[0])){win()}
      else{
       say('retry');tone([329.63],.25,.14);tone([261.63],.25,.14,.135);
       animate(bowl,[{rotate:'0deg'},{rotate:'-4deg'},{rotate:'4deg'},{rotate:'0deg'}],450);
       later(()=>{rinse();say('mix');later(()=>isAnimating=false,260)},1100);
      }
    },525);
   }
 },245);
}
bowl.onclick=()=>{if(!ready())return;rinse();hop(bowl);tone([570,320],.2,.11)};
$('#hint').onclick=()=>{
 if(!ready())return;
 clearHint();tone([880],.25,.13);
 let list;
 if(mode==='sort'){
  unselect();const i=order.findIndex((n,i)=>i!==n);if(i===-1)return;
  list=[deck.children[i],deck.children[order.indexOf(i)]];
 }else{
  if(first&&!target[0].includes(first))rinse();
  list=$$('.paint').filter(el=>target[0].includes(el.dataset.code));
 }
 list.forEach(el=>{void el.offsetWidth;el.classList.add('suggest')});
 hintJob=setTimeout(clearHint,2150);
};
function newRound(){
 jobs.forEach(id=>clearTimeout(id));jobs.clear();clearHint();fx.replaceChildren();
 game.getAnimations?.({subtree:true}).forEach(a=>{if(!a.animationName&&!a.transitionProperty)a.cancel()});
 game.classList.remove('won');isAnimating=false;game.dataset.mode=mode;
 const sort=mode==='sort';
 $('#sort').hidden=!sort;lab.hidden=sort;
 $('#task').textContent=sort?'從最淺排到最深吧！':'選兩罐顏料，調出這個顏色吧！';
 say(mode);
 $$('.mode').forEach((el,i)=>el.setAttribute('aria-pressed',i===Number(!sort)));
 paintDiff();
 if(sort)drawSort(config[difficulty]);else drawMix(config[difficulty]);
}
$$('.mode').forEach((el,i)=>el.onclick=()=>{tap();mode=i?'mix':'sort';newRound()});
$('#diff').onclick=()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()};
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[difficulty],setDiff});
const reset=$('#reset'),arc=$('#arc');
let holding=null,frame=0,progress=0;
function ring(v){progress=v;arc.setAttribute('stroke-dasharray',v+' 100')}
function endHold(){
 if(holding===null)return;
 holding=null;cancelAnimationFrame(frame);
 const v=progress,t=performance.now();
 function clear(now){const remaining=Math.max(0,1-(now-t)/140);ring(v*remaining);if(remaining>0)frame=requestAnimationFrame(clear)}
 frame=requestAnimationFrame(clear);
}
function beginHold(id){
 if(holding!==null)return;
 cancelAnimationFrame(frame);holding=id;ring(0);
 const start=performance.now();
 function update(now){
  if(holding!==id)return;
  let p=Math.max(0,(now-start)/800);
  if(p>=1){holding=null;ring(0);tone([660,490,580],.23);newRound();return}
  ring(p*100);frame=requestAnimationFrame(update);
 }
 frame=requestAnimationFrame(update);
}
reset.onpointerdown=e=>{if(e.button!==0||holding!==null)return;e.preventDefault();reset.setPointerCapture(e.pointerId);beginHold(e.pointerId)};
reset.onpointermove=e=>{if(holding!==e.pointerId)return;let r=reset.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)endHold()};
reset.onpointercancel=reset.onpointerup=reset.onlostpointercapture=e=>{if(e.pointerId===holding)endHold()};
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)beginHold('key')}};
reset.onkeyup=e=>{if(holding==='key'&&[' ','Enter'].includes(e.key))endHold()};
reset.oncontextmenu=e=>e.preventDefault();
window.addEventListener('blur',endHold);reset.addEventListener('blur',endHold);document.addEventListener('visibilitychange',endHold);
window.SELF_CHECK=function(){
 const checks=[],check=(name,pass)=>checks.push({name,pass:!!pass});
 for(const s of config){
  let prev=-1,ok=true;
  for(let i=0;i<100;i++){
   const r=makeRound(s,prev);
   ok=ok&&!solved(r.order)&&r.hue!==prev&&r.order.length===s.count&&new Set(r.order).size===s.count&&r.light.every((v,j)=>!j||r.light[j-1]-v>=12);
   prev=r.hue;
  }
  check(s.name+'色卡隨機與明度差（100 題）',ok);
 }
 check('配方唯一、雙向混色',new Set(recipes.map(([p])=>pair(...p))).size===recipes.length&&recipes.every(([[a,b],,c])=>a!==b&&mix(a,b)===c&&mix(b,a)===c));
 check('所有目標均可調出',config.every(s=>recipes.slice(0,s.recipes).every(([p])=>[...p].every(c=>Object.keys(colors).slice(0,s.jars).includes(c)))));
 const saved=isAnimating,before=JSON.stringify([selected,first,order,mode,jobs.size]);
 isAnimating=true;
 try{pick(0);pick(1);pour('r',null);pour('y',null);check('動畫期間阻擋連點',!ready()&&before===JSON.stringify([selected,first,order,mode,jobs.size]))}
 catch{check('動畫期間阻擋連點',false)}finally{isAnimating=saved}
 check('重置圓環待機留白',holding!==null||progress===0&&parseFloat(arc.getAttribute('stroke-dasharray'))===0);
 const result={passed:checks.every(c=>c.pass),checks};
 console.info('小畫家調色盤',result.passed?'PASS':'FAIL',checks.filter(c=>c.pass).length+'/'+checks.length);
 return result;
};
newRound();window.SELF_CHECK();
