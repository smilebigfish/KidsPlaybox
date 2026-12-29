'use strict';
(()=>{
const $=id=>document.getElementById(id), svg=$('game'), NS=svg.namespaceURI;
function node(tag,attrs,parent){
 const n=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
 if(parent)parent.appendChild(n); return n;
}
function use(id,parent,t='',attrs={}){const n=node('use',{...attrs,transform:t},parent);n.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+id);return n}
const move=(el,t)=>el.setAttribute('transform',t);
const show=(n,yes)=>n.setAttribute('display',yes?'inline':'none');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const rand=(a,b)=>a+Math.random()*(b-a);
const sets=[
 {label:'簡單',n:3,radius:70,distance:86,w:140,h:118,step:145,food:.99,ys:[490,474,490],by:[654,676,654]},
 {label:'普通',n:4,radius:57,distance:147,w:111,h:109,step:117,food:.93,ys:[491,472,472,491],by:[639,678,678,639]},
 {label:'困難',n:5,radius:48,distance:188,w:91,h:100,step:96,food:.86,ys:[492,476,464,476,492],by:[622,665,684,665,622]}
];
const foods=['strawberry','broccoli','cookie','plaque'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const now=()=>performance.now();
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('brush-bubble-battle');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=$('diffPlaque');if(!plaque)return;const name=sets[mode].label;plaque.querySelector('text').textContent=name;plaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');plaque.setAttribute('aria-pressed','true');window.KPBDiffPicker?.refresh()}
let mode=readDiff(),teeth=[],phase='scrub',rinseAt=0,hintUntil=0,nextBlink=2600,blinkEnd=0,remind=0,started=false;
let drag=null,release=0,lastFrame=0,lastSound=0,lastPop=0,remaining=0;
const brush={x:858,y:577,tx:858,ty:577,angle:14};
const dims={w:1600,h:900,s:1,x:0,y:0};
const setPos=(id,x,y,s=1)=>move($(id),'translate('+x+' '+y+') scale('+s+')');
function layout(){
 const r=svg.getBoundingClientRect(), ar=r.width/r.height;
 if(!ar||!isFinite(ar))return;
 let w,h,s=1,y=0;
 if(ar>=1.14){
  w=Math.max(1600,900*ar);h=w/ar;
  if(ar>1.85)w=1665,h=Math.max(725,w/ar);
  const extra=clamp((h-900)*.45,0,125);
  s=clamp(1+(h-900)/2400,.94,1.096);
  y=h*.5-450*s;
  setPos('panel',Math.max(42,w/2-756),50+extra*.54,.955);
  setPos('actions',Math.min(w-465,w/2+340),54+extra*.7);
  const scaleGuide=clamp((h-330)/540,.80,.94);
  setPos('guide',Math.max(50,w/2-748),h-48-386*scaleGuide-extra*.7,scaleGuide);
  setPos('speech',140,0);setPos('otter',0,100);
  setPos('cup',Math.min(w-158,w/2+642),h-158-Math.max(0,extra*.84));
 }else{
  w=960;h=w/ar;
  s=Math.min(1.18,(h-465)/650);y=267-110*s;
  const foot=clamp((h-256-602*s)/282,.75,1.35);
  if(h>=1290)y+=(h-1290)*.24;
  setPos('panel',49,38,.95);setPos('actions',498,44,.96);
  setPos('guide',44,h-44-283*foot,foot);
  setPos('otter',0,0);
  const bubbleScale=Math.min(1.32,1.46/foot,(843-411*foot)/(279*foot));
  setPos('speech',205,167-60*bubbleScale,bubbleScale);
  const cupSize=Math.max(.90,foot);
  setPos('cup',w-50-102*cupSize,h-52-105*cupSize,cupSize);
 }
 const x=w/2-800*s;
 Object.assign(dims,{w,h,s,x,y});
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 setPos('scene',x,y,s);
 for(const [id,b] of [['card',22],['stitch',33]]){
  $(id).setAttribute('width',w-2*b);$(id).setAttribute('height',h-2*b);
 }
 if(ar<1.14)setPos('badge',531,198,1.05);
 else setPos('badge',92,275);
 show($('decor'),ar>=1.14);
 move($('trunk'),'translate(0 793) scale(1 '+Math.max(1,((h-y)/s-793)/323)+') translate(0 -793)');
 if(drag)stopDrag();
}
function grain(){
 const c=$('grain'),ctx=c.getContext('2d');c.width=1800;c.height=1200;
 const d=ctx.createImageData(c.width,c.height);
 for(let i=0;i<d.data.length;i+=4){let k=Math.random()*200+55;d.data[i]=k;d.data[i+1]=k*.95;d.data[i+2]=k*.85;d.data[i+3]=145}
 ctx.putImageData(d,0,0);
}

// Short sounds are synthesized on the device after the first gesture.
let audio,noiseBuffer,audible=true;
function unlock(){
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   audio=new AC();
   noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
   const a=noiseBuffer.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{}
}
window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
function voice(freq,dur,vol,delay=0,end=freq,type='sine'){
 if(!audio||!audible)return;
 const t=audio.currentTime+delay,g=audio.createGain(),o=audio.createOscillator();
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.01);
}
function shh(water=false){
 if(!audio||!audible||!noiseBuffer)return;
 const t=audio.currentTime,o=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),d=water?.7:.06;
 o.buffer=noiseBuffer;f.type='bandpass';f.Q.value=water?.62:1.1;
 f.frequency.setValueAtTime(water?400:rand(1620,1980),t);
 if(water){f.frequency.linearRampToValueAtTime(1100,t+.29);f.frequency.linearRampToValueAtTime(300,t+d)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(water?.19:.115,t+d*.27);g.gain.linearRampToValueAtTime(0,t+d);
 o.connect(f).connect(g).connect(audio.destination);o.start(t,rand(0,.23),d);
}
function pop(){voice(540,.061,.062,0,920)}
function bell(f,t=0){voice(f,.38,.052,t);voice(f*2,.17,.009,t,f*2,'triangle')}
function finishSound(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(f,i*.13))}
function say(a,b){
 $('cue1').textContent=a;$('cue2').textContent=b;
 $('status').textContent=a+b;
}
function cue(){
 if(phase==='done')say('好亮的牙齒！','再刷一次吧！');
 else if(phase==='ready')say('哇～亮晶晶！','快點漱口沖水吧！');
 else if(phase==='rinse')say('咕嚕咕嚕，','沖掉小泡泡！');
 else if(!started)say('刷一刷牙齒，','冒出泡泡變乾淨！');
 else if(remaining===1)say('剩最後一顆！','再刷一刷吧！');
 else if(remaining<=teeth.length/2)say('刷得真棒！','繼續來回刷喔！');
 else say('輕輕來回刷，','泡泡冒出來囉！');
}
function generate(m){
 const cfg=sets[m],arr=[];
 let bag=[];
 for(let row=0;row<2;row++)for(let i=0;i<cfg.n;i++){
  if(!bag.length)bag=foods.slice();
  const u=i-(cfg.n-1)/2;
  const x=800+cfg.step*u*(row?.96:1),y=(row?cfg.by:cfg.ys)[i];
  const angle=u*(row?-1:1)*[9,7,6][m]*(row?1.66:1);
  const dx=rand(-m*4,m*4),dy=(row?-1:1)*(Math.abs(u)>1.4?8:3)+rand(-m*2,m*2);
  const rad=angle*Math.PI/180;
  arr.push({x,y,row,angle,w:cfg.w,h:cfg.h,food:bag.splice(Math.floor(Math.random()*bag.length),1)[0],
   dx,dy,cx:x+dx*Math.cos(rad)-dy*Math.sin(rad),cy:y+dy*Math.cos(rad)+dx*Math.sin(rad),
   scale:cfg.food,tilt:rand(-15,15),cleanProgress:0,born:0});
 }
 return arr;
}
function placeTooth(t){
 const group=node('g',{transform:'translate('+t.x+' '+t.y+') rotate('+t.angle+')'},$('teeth'));
 const base=node('g',{transform:'scale('+t.w/100+' '+(t.row?-1:1)*t.h/100+')'},group);
 t.enamel=use('enamel',base,'',{fill:'url(#ivory)',stroke:'#8c5f46','stroke-width':4.1});
 node('path',{d:'M-36-8Q-34-32-12-35M-36 4v4',fill:'none',stroke:'#fff','stroke-width':6.2,opacity:'.95'},base);
 node('path',{d:'M-28 39Q-2 46 26 39',fill:'none',stroke:'#ffeebd','stroke-width':3,opacity:'.74'},base);
 const clip=node('g',{'clip-path':'url(#toothMask)'},base);
 t.stain=use(t.food,clip);
 paintFood(t);
 t.foam=use('foam',$('foamLayer'),'translate('+t.cx+' '+t.cy+')');
 show(t.foam,false);
 t.ring=node('ellipse',{cx:t.cx,cy:t.cy,rx:t.w*.36,ry:t.h*.355,fill:'none',stroke:'#ffd54c','stroke-width':5,'stroke-dasharray':'10 7',display:'none'},$('rings'));
 t.star=use('star',$('shine'),'',{fill:'#ffda51',stroke:'#fffce7','stroke-width':.14,display:'none'});
}
function paintFood(t){
 const p=t.cleanProgress/100,sz=t.scale*(1-.62*p);
 move(t.stain,'scale('+100/t.w+' '+(t.row?-100:100)/t.h+') translate('+t.dx+' '+t.dy+') rotate('+t.tilt+') scale('+sz+')');
 t.stain.setAttribute('opacity',1-p*.65);show(t.stain,p<1);
}
function isReadyToRinse(arr=teeth){return arr.length>0&&arr.every(t=>t.cleanProgress>=100)}
function updateCount(){
 remaining=teeth.filter(t=>t.cleanProgress<100).length;
 const n=teeth.length-remaining;
 $('count').textContent=n+' / '+teeth.length;
 [...$('dots').children].forEach((el,i)=>{
  el.setAttribute('fill',i<n?'#79c3ab':'#f2e3ca');el.setAttribute('stroke',i<n?'#499b81':'#d4bb94');
 });
 if(phase==='scrub'&&isReadyToRinse()){
  phase='ready';$('cup').classList.add('ready');show($('brushLayer'),false);show($('grip'),false);
  stopDrag();remind=0;hintUntil=0;
 }
 cue();
}
function newRound(m){
 stopDrag();cancelReset();
 mode=m;phase='scrub';started=false;remind=0;hintUntil=0;
 for(const id of ['foamLayer','teeth','shine','rings','fx','dots'])$(id).replaceChildren();
 particles.length=0;
 teeth=generate(m);
 teeth.forEach((t,i)=>{
  placeTooth(t);
  node('circle',{cx:123+(i+.5)*168/teeth.length,cy:-1,r:Math.min(8,61/teeth.length),'stroke-width':1.8},$('dots'));
 });
 paintDiff();
 $('cup').classList.remove('ready');$('cupLabel').textContent='漱口沖水';$('cup').setAttribute('aria-label','漱口沖水');
 show($('cupArt'),true);show($('againArt'),false);
 show($('brushLayer'),true);show($('grip'),true);show($('wash'),false);
 Object.assign(brush,{x:858,y:577,tx:858,ty:577,angle:14});
 updateCount();
}
const particles=[];
function spawn(x,y,type='orb',sz=rand(.22,.77),vx=rand(-45,45),vy=rand(-160,-58),life=rand(540,1030)){
 if(particles.length>=110)return;
 const item=use(type,$('fx'),'translate('+x+' '+y+') scale(0)',type==='star'?{fill:'#ffdc54',stroke:'#fff7cd','stroke-width':.12}:{});
 particles.push({item,x,y,vx,vy,sz,life,start:now(),type});
}
function puff(x,y,n=7,kind='orb'){
 for(let i=0;i<n;i++)spawn(x+rand(-23,23),y+rand(-16,15),kind,kind==='star'?rand(8,22):rand(.17,.75),rand(-95,95),rand(-165,-60));
}
function effects(time){
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i],v=clamp((time-p.start)/p.life,0,1),t=v*p.life/1000;
  if(v>=1){p.item.remove();particles.splice(i,1);continue}
  const x=p.x+p.vx*t+6*Math.sin(v*6),y=p.y+p.vy*t+(p.type==='droplet'?350:38)*t*t;
  move(p.item,'translate('+x+' '+y+') rotate('+(p.type==='star'?v*80:p.type==='droplet'?p.vx*.25:0)+') scale('+p.sz*Math.min(1,v*7,(1-v)*4)+')');
  p.item.setAttribute('opacity',Math.min(1,(1-v)*3));
 }
}
function wiggle(el){el.classList.remove('nudge');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('nudge')))}
function pointInScene(el,x,y){
 const pt=svg.createSVGPoint();pt.x=x;pt.y=y;
 return pt.matrixTransform($('scene').getScreenCTM().inverse().multiply(el.getScreenCTM()));
}
function hint(early=false){
 if(phase==='rinse')return;
 voice(660,.16,.08);wiggle($('otterHead'));
 const p=pointInScene($('otter'),110,92);
 spawn(p.x,p.y,'orb',1.03,69,-111,1430);puff(p.x,p.y,4);
 if(phase!=='scrub'){wiggle($('cupArt'));return}
 hintUntil=now()+3700;remind=hintUntil;
 say(early?'還有小污點喔！':'找找金色圈圈，','在圈圈裡來回刷！');
}
function rinse(){
 if(phase==='done'){pop();newRound(mode);return}
 if(phase==='rinse')return;
 if(!isReadyToRinse()){hint(true);return}
 phase='rinse';rinseAt=now();cue();$('cup').classList.remove('ready');show($('wash'),true);
 shh(true);for(let i=0;i<6;i++)voice(rand(290,410),.14,.055,.12*i,rand(510,830));
 for(let i=0;i<14;i++)spawn(1030,580,'droplet',rand(.44,.93),rand(-365,80),rand(-420,-205),850);
}
function wash(time){
 const v=clamp((time-rinseAt)/1270,0,1);
 const top=833-490*Math.sin(Math.PI*v);
 let path='M420 '+top;
 for(let k=0;k<10;k++){
  const x=420+k*80,dy=30*Math.sin(time*.01+k);
  path+='Q'+(x+40)+' '+(top+dy*2)+' '+(x+80)+' '+(top+dy);
 }
 $('wave').setAttribute('d',path+'V830H420Z');
 $('trail').setAttribute('d',path);move($('trail'),'translate(0 19)');
 for(const t of teeth){
  if((top<t.cy+10||v>=.5)&&!t.rinsed){
   t.rinsed=true;t.enamel.setAttribute('fill','url(#clean)');show(t.foam,false);puff(t.cx,t.cy,5);
  }
 }
 if(v>=1){
  phase='done';show($('wash'),false);finishSound();cue();
  show($('cupArt'),false);show($('againArt'),true);$('cupLabel').textContent='再刷一次';$('cup').setAttribute('aria-label','再刷一次');$('cup').classList.add('ready');
  teeth.forEach(t=>puff(t.cx,t.cy,3,'star'));
 }
}
// Integrate distance along the entire stroke so even fast swipes count.
function scrub(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
 if(d<.1||phase!=='scrub')return;
 const cfg=sets[mode],time=now(),len=Math.ceil(d/7),step=d/len;
 let touched=false;
 for(let k=0;k<len;k++){
  const x=a.x+dx*(k+.5)/len,y=a.y+dy*(k+.5)/len;
  for(const t of teeth){
   if(t.cleanProgress>=100||Math.hypot(x-t.cx,y-t.cy)>cfg.radius)continue;
   touched=true;
   t.cleanProgress=Math.min(100,t.cleanProgress+100*step/cfg.distance);
   if(t.cleanProgress>=100){
    paintFood(t);t.born=time;show(t.foam,true);show(t.ring,false);
    puff(t.cx,t.cy);puff(t.cx,t.cy,3,'star');
    pop();bell(1046.5,.032);bell(1318.51,.113);
    updateCount();
   }
  }
 }
 if(!started&&touched){started=true;cue()}
 if(b.x>507&&b.x<1093&&b.y>382&&b.y<784){
  if(time-lastSound>96){lastSound=time;shh()}
  drag&&(drag.dist+=d);
  if(drag&&drag.dist>13){
   drag.dist%=13;
   spawn(b.x+rand(-30,30),b.y+rand(-8,12),'orb',rand(.17,.49));
   if(touched&&time-lastPop>320){pop();lastPop=time}
  }
 }
}
function toLocal(e){
 const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 return pt.matrixTransform($('scene').getScreenCTM().inverse());
}
function startDrag(e){
 if(phase!=='scrub'||drag||hold||e.button!==0)return;
 e.preventDefault();
 const p=toLocal(e),byGrip=e.currentTarget===$('grip')&&p.x>1064;
 drag={id:e.pointerId,el:e.currentTarget,offX:byGrip?p.x-brush.x:0,offY:byGrip?p.y-brush.y:0,dist:0,byGrip};
 drag.el.setPointerCapture(e.pointerId);
 if(!byGrip){brush.x=brush.tx=clamp(p.x,493,1107);brush.y=brush.ty=clamp(p.y,362,795)}
 drag.pos={x:brush.tx,y:brush.ty};
 show($('idleWave'),false);
}
function onMove(e){
 if(!drag||drag.id!==e.pointerId)return;
 e.preventDefault();
 const p=toLocal(e),x=p.x-drag.offX,y=p.y-drag.offY;
 const b={x,y};brush.tx=clamp(x,493,1107);brush.ty=clamp(y,362,795);
 if(Math.abs(x)<4000&&Math.abs(y)<4000)scrub(drag.pos,b);
 if(drag)drag.pos=b;
}
function stopDrag(e){
 if(!drag||e&&e.pointerId!==drag.id)return;
 const d=drag;drag=null;release=now();
 if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);
}
for(const id of ['play','grip']){
 const n=$(id);n.addEventListener('pointerdown',startDrag);
 n.addEventListener('pointermove',onMove);
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(ev,stopDrag);
}
const HOLD_MS=800,CIRC=2*Math.PI*82;
let hold=null;
$('ring').setAttribute('stroke-dasharray',CIRC);
function cancelReset(){
 hold=null;$('ring').setAttribute('stroke-dashoffset',CIRC);
}
function beginReset(id){
 if(hold||drag)return;
 hold={id,start:now()};
}
function releaseReset(id){
 if(!hold||hold.id!==id)return;
 if(now()-hold.start>=HOLD_MS){newRound(mode);pop()}
 cancelReset();
}
const reset=$('reset');
reset.addEventListener('pointerdown',e=>{
 if(e.button!==0||hold||drag)return;
 e.preventDefault();reset.setPointerCapture(e.pointerId);beginReset(e.pointerId);
});
reset.addEventListener('pointermove',e=>{
 if(hold&&e.pointerId===hold.id){
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  const q=p.matrixTransform(reset.getScreenCTM().inverse());if(Math.hypot(q.x,q.y)>89)cancelReset();
 }
});
reset.addEventListener('pointerup',e=>releaseReset(e.pointerId));
for(const ev of ['pointercancel','lostpointercapture'])reset.addEventListener(ev,e=>{if(hold?.id===e.pointerId)cancelReset()});
reset.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)beginReset('key')}});
reset.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key))releaseReset('key')});
reset.addEventListener('blur',()=>{if(hold?.id==='key')cancelReset()});
function pause(){cancelReset();stopDrag()}
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',pause);
svg.addEventListener('contextmenu',e=>e.preventDefault());
function action(n,fn){
 n.addEventListener('click',fn);
 n.addEventListener('keydown',e=>{if(!e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();unlock();fn()}});
}
{
 const n=node('g',{id:'diffPlaque',class:'mode',role:'button',tabindex:0,'aria-label':'目前難度'+sets[mode].label+'，點一下選擇難度',transform:'translate(138 6)'},$('choices'));
 node('rect',{x:0,y:0,width:131,height:64,rx:32,fill:'transparent'},n);
 const bg=node('g',{class:'selected',filter:'url(#lightshadow)'},n);
 node('rect',{x:0,y:0,width:131,height:64,rx:32,fill:'url(#gold)',stroke:'#c49041','stroke-width':2.6},bg);
 node('path',{d:'M10 22Q14 7 34 6H98Q111 6 118 15',fill:'none',stroke:'#fff5be','stroke-width':3.6},bg);
 node('text',{x:65.5,y:43,'font-size':31},n).textContent=sets[mode].label;
 action(n,()=>window.KPBDiffPicker?.open());
}
action($('sound'),()=>{audible=!audible;$('sound').setAttribute('aria-pressed',audible);if(audible)pop()});
action($('cup'),rinse);action($('hint'),()=>hint());action($('otter'),()=>hint());
for(let i=0;i<9;i++){
 const x=-52+i*11.3;
 node('rect',{x,y:-24,width:12,height:39+(i%3===0?3:0),rx:4,fill:['#e3faf7','#fff8da','#bce3ef'][i%3]},$('bristles'));
}
function animate(time){
 const dt=clamp(time-lastFrame,0,65);lastFrame=time;
 if(hold){
  const f=clamp((time-hold.start)/HOLD_MS,0,1);
  $('ring').setAttribute('stroke-dashoffset',CIRC*(1-f));
  if(f===1){newRound(mode);pop()}
 }
 if(remind&&time>=remind){remind=0;cue()}
 if(time>=nextBlink&&!reduced){blinkEnd=time+170;nextBlink=time+rand(3100,6100)}
 const grin=time<blinkEnd||phase==='rinse'||phase==='done'&&time-rinseAt<2500;
 show($('lid'),!grin);show($('happy'),grin);
 if(phase==='scrub'){
  const idle=!drag&&time-release>200;
  if(idle){
   brush.tx=858+(reduced?0:10*Math.sin(time*.0034));
   brush.ty=577+(reduced?0:3*Math.sin(time*.0039));
  }
  const f=1-Math.exp(-dt/(drag?16:86));
  brush.x+=(brush.tx-brush.x)*f;brush.y+=(brush.ty-brush.y)*f;
  const a=drag&&!drag.byGrip?27:14;
  brush.angle+=(a-brush.angle)*(1-Math.exp(-dt/57));
  
  const angle=brush.angle;
  const tr='translate('+brush.x+' '+brush.y+') rotate('+angle+') scale('+Math.min(1,dims.w/(dims.s*988))+')';
  move($('brush'),tr);move($('grip'),tr);$('grip').setAttribute('d','M-45-23L346-42');
  show($('idleWave'),idle);
  move($('iris'),'translate('+(drag?clamp((brush.tx-800)*.022,-5,5):0)+' '+(drag?4:0)+')');
 }else move($('iris'),'translate(0 0)');
 if(phase==='rinse')wash(time);
 for(const [i,t] of teeth.entries()){
  if(t.cleanProgress<100){
   if(t.cleanProgress>0)paintFood(t);
   const lit=time<hintUntil;
   show(t.ring,lit);
   if(lit){t.ring.setAttribute('stroke-dashoffset',-time*.034);t.ring.setAttribute('opacity',.82+.18*Math.sin(time*.008))}
  }else if(!t.rinsed){
   const k=clamp((time-t.born)/230,0,1);
   const s=(k+.24*Math.sin(k*Math.PI))*t.w/119;
   move(t.foam,'translate('+t.cx+' '+(t.cy+(reduced?0:2.2*Math.sin(time*.004+i)))+') scale('+s+')');
  }
  if(t.rinsed||t.cleanProgress===100){
   const f=time*.004+i*2.4,r=(t.rinsed?13:7)*(1.1+(reduced?.2:.59*Math.sin(f)));
   show(t.star,true);
   move(t.star,'translate('+(t.cx+t.w*.24)+' '+(t.cy-t.h*.23)+') rotate('+(reduced?0:Math.sin(f)*12)+') scale('+r+')');
  }
 }
 effects(time);requestAnimationFrame(animate);
}
window.SELF_CHECK=()=>{
 const checks=[],check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 const samples=sets.map((_,i)=>generate(i)),all=[...samples.flat(),...teeth];
 const ctx=document.createElement('canvas').getContext('2d');
 const enamel=new Path2D($('enamel').getAttribute('d')),mouth=new Path2D($('smile').getAttribute('d'));
 const inside=all.every(t=>{
  for(let i=0;i<17;i++){
   const a=(i-1)*Math.PI/8,r=i===0?0:31*t.scale;
   const x=t.dx+r*Math.cos(a),y=t.dy+r*Math.sin(a),theta=a+t.angle*Math.PI/180;
   if(!ctx.isPointInPath(enamel,x*100/t.w,y*(t.row?-1:1)*100/t.h)||
      !ctx.isPointInPath(mouth,t.cx+r*Math.cos(theta),t.cy+r*Math.sin(theta)))return false;
  }
  return true;
 });
 check('污點位於牙齒及嘴內',inside,all.length+' 個位置，牙面裁切');
 check('難度與牙齒數量',samples.every((row,i)=>row.length===[6,8,10][i]&&row.every(t=>foods.includes(t.food))&&row.filter(t=>t.row).length===row.length/2)&&teeth.length===sets[mode].n*2,samples.map(a=>a.length).join(' / '));
 const fake=samples[0].map(()=>({cleanProgress:100}));
 const ready=isReadyToRinse(fake)&&fake.every((t,i)=>!isReadyToRinse(fake.map((v,j)=>i===j?{cleanProgress:99.99}:v)));
 check('全部刷乾淨才能漱口',ready&&isReadyToRinse()===(phase!=='scrub'),phase);
 const remote=[...document.querySelectorAll('script,link,img,image,audio,source,use')].filter(n=>/^(?:https?:)?\/\//i.test(n.getAttribute('src')||n.getAttribute('href')||n.getAttribute('xlink:href')||''));
 check('離線資源',!remote.length,remote.length+' 個外部連結');
 const offset=Number($('ring').getAttribute('stroke-dashoffset'));
 check('長按重置與進度環',HOLD_MS===800&&+($('ring').getAttribute('stroke-dasharray'))===CIRC&&(hold?offset>=0&&offset<=CIRC:offset===CIRC),HOLD_MS+' ms，'+(hold?'按住中':'待機')+' '+offset);
 return {passed:checks.every(c=>c.passed),checks};
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);newRound(i);pop()}});
grain();newRound(readDiff());layout();window.addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(svg);
requestAnimationFrame(animate);
})();
