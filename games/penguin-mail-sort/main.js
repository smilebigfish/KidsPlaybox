'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('stage'),letter=$('letter');
function set(el,attrs){for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
function pos(el,x,y,k=1,a=0,sy=k){el.setAttribute('transform',`translate(${x} ${y}) rotate(${a}) scale(${k} ${sy})`)}
function use(id,x=0,y=0,k=1,c='inherit',rot=0){return `<use href="#${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" fill="${c}"/>`}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=v=>Math.max(0,Math.min(1,v)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,p)=>a+(b-a)*p;
function shuffle(a){for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function replay(el,name){el.classList.remove(name);void el.getBoundingClientRect();el.classList.add(name)}
const palette=[
 ['#e8836b','#f39780','#b65c4d','#d9705a','#ffb29a','珊瑚紅'],
 ['#95c5df','#add3e7','#628ba5','#8bb6cf','#d4eaf6','天藍'],
 ['#f6d377','#ffda80','#c18b3f','#ecb65d','#ffe9a1','金黃'],
 ['#a8d5ba','#b4e0c2','#5c9377','#84bb9c','#d7f1be','薄荷綠'],
 ['#c8b5e2','#d7c2ef','#8d72aa','#b09ad3','#eee0fa','淡紫']
];
const animals=['bear','bunny','cat','fox'],animalNames=['小熊','小兔','小貓','狐狸'];
const symbols=['circle','star','heart','diamond'],symbolNames=['圓形','星星','愛心','菱形'];
const ink=['#e9ad2c','#ed934a','#51ab9d','#9671c6'];
const modes=[{name:'簡單',count:3,change:6},{name:'普通',count:4,change:4},{name:'困難',count:4,change:3}];
const artPatterns=['spots','stripes','waves','plaid'];
const routes={
 READY_TO_STAMP:['STAMPING','STAMPED','READY_TO_STAMP'],STAMPING:['STAMPED','READY_TO_STAMP'],
 STAMPED:['DRAGGING','FLYING','READY_TO_STAMP'],DRAGGING:['STAMPED','RETURNING','FLYING','READY_TO_STAMP'],
 FLYING:['DELIVERED','READY_TO_STAMP'],RETURNING:['STAMPED','READY_TO_STAMP'],DELIVERED:['READY_TO_STAMP']
};
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('penguin-mail-sort');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=modes[mode].name;const label=$('diffLabel');if(label)label.textContent=name;const plaque=$('diffPlaque');if(plaque){plaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');plaque.setAttribute('aria-pressed','true')}window.KPBDiffPicker?.refresh()}
let state='READY_TO_STAMP',mode=readDiff(),boxes=[],targetId='',pattern='',count=0,streak=0,misses=0;
let width,height,portrait,home,stampPos,stampPoint,boxScale,positions,text='';
let drag=null,anim=null,arrival=null,particles=[],flight=null,now=0,last=0;
function change(next){
 if(!routes[state].includes(next))throw Error('Unknown state change '+state+' → '+next);
 state=next;stage.dataset.state=state
}
function hint(s){
 text=s;const font=Math.min(34,(portrait?667:566)/(s.length+1)),w=Math.max(393,s.length*(font+1)+72);
 set($('bubble'),{x:-w/2,width:w});set($('message'),{'font-size':font,y:font*.36}).textContent=s
}
function badge(n,x,y,k=1){
 const points=repeat(32,i=>{const a=i*Math.PI/16,r=i%2?25.6:29;return (r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)).toFixed(2)+' '});
 return `<g transform="translate(${x} ${y}) scale(${k})">
 <polygon points="${points}" fill="#7a4933" opacity=".16" transform="translate(0 3)"/>
 <polygon points="${points}" stroke="${ink[n]}" fill="#fffae9" stroke-width="3"/>
 ${use(symbols[n],0,0,.93,ink[n])}</g>`
}
function mailbox(b){
 const [paint,face,line,side,soft,cn]=palette[b.color],a=b.animal;
 return `<g class="mailbox" data-id="${b.id}" data-color="${b.color}" data-shape="${symbols[b.shape]}" data-animal="${animals[a]}">
 <g class="body">
 <g role="button" tabindex="0" aria-label="${cn}色${animalNames[a]}信箱，${symbolNames[b.shape]}" class="boxHit">
 <g stroke="${line}" stroke-width="3.5">
 <path d="M-16 46H53V95L35 103H-16Z" fill="${side}"/>
 <path d="M-16 49H35V104H-16Z" fill="${face}"/>
 <path d="M-15 55H34V85Q17 75-15 78" stroke="none" fill="${line}" opacity=".31"/>
 <path d="M-19-170L41-175C117-179 176-131 176-53V17Q176 27 167 33L119 56L-34 20Z" fill="${side}"/>
 <path d="M-19-170L41-175Q124-178 160-112L87-87Z" fill="${soft}" opacity=".46" stroke="none"/>
 <path d="M-127 44V-50C-127-208 127-208 127-50V44Q127 60 111 60H-111Q-127 60-127 44Z" fill="${face}"/>
 <path d="M-115 40V-50C-115-190 115-190 115-50V40Q115 48 107 48H-107Q-115 48-115 40Z" fill="none" stroke-width="3" opacity=".58"/>
 <path d="M-107-119Q-77-161-16-165" stroke="${soft}" fill="none" stroke-width="5.6" opacity=".83"/>
 </g>
 ${use(animals[a],0,a===1?-68:-77,a===1?.95:1.01)}
 <ellipse class="light" rx="152" ry="68" fill="url(#aura)"/>
 <rect x="-101" y="-23" width="202" height="46" rx="23" stroke="${line}" stroke-width="3.1" fill="none" stroke-dasharray="7 8" opacity=".61"/>
 <g class="slot">
  <rect rx="15" x="-89" y="-12" width="178" height="29" fill="${soft}" opacity=".76"/>
  <rect rx="14" x="-89" y="-14" width="178" height="28" fill="${line}"/>
  <rect rx="10" x="-85" y="-8" width="170" height="19" fill="${side}" opacity=".57"/>
 </g>
 ${badge(b.shape,83,-31,mode===2?1.18:1)}
 <rect class="hit" x="-138" y="-179" width="305" height="290" rx="54"/>
 </g>
 <g class="flag" role="button" tabindex="0" aria-label="${animalNames[a]}的信箱旗" transform="translate(146 -64)">
  <g class="flagArm" stroke="${line}" stroke-width="3.8">
   <path d="M0-105H35Q41-105 41-99V-72Q41-65 34-65L0-62Z" fill="${paint}"/>
   <path d="M9-98H33" stroke="${soft}" stroke-width="4" opacity=".75"/>
   <rect x="-5.6" y="-109" width="11.2" height="113" rx="6" fill="${soft}"/>
   <rect class="hit" x="-15" y="-118" width="70" height="118" stroke="none" rx="12"/>
  </g>
  <ellipse cx="0" rx="13" ry="18" fill="${side}" stroke="${line}" stroke-width="3.4"/>
  <ellipse cx="5" rx="8.5" ry="16" fill="${soft}" stroke="${line}" stroke-width="3.1"/>
  <circle r="26" class="hit"/>
 </g>
 </g></g>`
}
function buildBoxes(fresh){
 const old=boxes.map(b=>b.id).join(',');
 const pair=shuffle([0,1,2,3,4]).slice(0,2);
 const shapes=shuffle([0,1,2,3]).slice(0,2);
 const animalsOrder=shuffle([0,1,2,3]);
 boxes=Array.from({length:modes[mode].count},(_,i)=>{
  const animal=mode===2?animalsOrder[i]:i;
  return {id:animals[animal],animal,color:mode===2?pair[Math.floor(i/2)]:i,shape:mode===2?shapes[i%2]:i}
 });
 if(!fresh||mode)shuffle(boxes);
 if(!fresh&&boxes.map(b=>b.id).join(',')===old)boxes.push(boxes.shift());
 $('boxes').innerHTML=boxes.map(mailbox).join('');
 boxes.forEach((b,i)=>{b.el=$('boxes').children[i];b.flag=b.el.querySelector('.flag')});
 locateBoxes()
}
function locateBoxes(){
 boxes.forEach((b,i)=>{
  Object.assign(b,positions[i]);pos(b.el,b.x,b.y,boxScale)
 })
}
function drawControls(){
 $('modes').insertAdjacentHTML('beforeend',`<g class="tab" id="diffPlaque" role="button" tabindex="0" aria-label="目前難度${modes[mode].name}，點一下選擇難度" transform="translate(140 0)">
  <rect class="selected shadow" x="5" y="6" width="130" height="70" rx="35" fill="#fff8e8"/>
  <text id="diffLabel" x="70" y="53">${modes[mode].name}</text>
  <rect class="hit" width="140" height="82" rx="41"/></g>`)
}
function layout(){
 const ratio=innerWidth/innerHeight;
 portrait=ratio<1.07;width=portrait?960:1600;height=portrait?Math.min(1780,Math.max(1350,width/ratio)):Math.min(1175,Math.max(867,width/ratio));
 set(stage,{viewBox:`0 0 ${width} ${height}`});
 const extra=height-900,top=portrait?44:58+extra*.16;
 pos($('title'),portrait?32:62,top,portrait?.74:1);
 pos($('modes'),portrait?426:952,top+(portrait?4:10),portrait?.87:1);
 pos($('reset'),width-(portrait?85:88),top+(portrait?40:51),portrait?.78:.95);
 const n=modes[mode].count;
 if(!portrait){
  boxScale=(mode?.928:1.025)+extra*.00029;
  positions=Array.from({length:n},(_,i)=>({x:mode?205+i*353:398+i*388,y:height*.45+extra*.064+(mode?7:0)}));
 }else{
  const diff=height-1350;
  boxScale=1.035+diff*.00027;
  positions=Array.from({length:n},(_,i)=>({x:!mode&&i===2?602:246+396*(i%2),y:409+diff*.27+Math.floor(i/2)*(331+diff*.27)}));
 }
 if(boxes.length===n)locateBoxes();
 const deskY=height-(portrait?334:291)-Math.max(0,extra)*.042;
 const deskScale=portrait?.789:1;
 pos($('tray'),portrait?562:963,deskY,deskScale);
 pos($('pad'),portrait?789:1251,deskY+95*deskScale,deskScale);
 stampPos={x:portrait?789:1254,y:deskY+91*deskScale,k:deskScale,a:12};
 home={x:portrait?469:893,y:deskY+49*deskScale,k:portrait?.96:1,a:-7};
 const angle=home.a*Math.PI/180;
 stampPoint={x:home.x+(111*Math.cos(angle)+48*Math.sin(angle))*home.k,y:home.y+(111*Math.sin(angle)-48*Math.cos(angle))*home.k};
 pos($('guide'),portrait?668:1132,deskY-23,portrait?.54:.97);
 pos($('penguin'),portrait?146:271,height-(portrait?305:Math.min(235,210+extra*.42)),portrait?.832:Math.min(1,.963+extra*.001));
 pos($('prompt'),portrait?421:1021,height-(portrait?80:66));
 pos($('sound'),width-(portrait?84:204),height-(portrait?80:66),portrait?1.04:.93);
 $('decor').innerHTML=portrait?use('flower',74,862,.87,'#f8ceb2'):use('flower',117,height-268,1,'#f7cdb2')+use('flower',1399,height-360,1.13,'#f1c4a8',15)+use('flower',1450,height-284,.9,'#b7d8c7')+use('blinkStar',141,height-346,.61,'#f1cf80');
 if(portrait&&!mode){
  home.y-=9;stampPoint.y-=9;
  pos($('penguin'),230,positions[2].y-15,1.02);
  pos($('tray'),480,deskY,.95);pos($('pad'),797,deskY+90,.94);
  stampPos.x=797;stampPos.y=deskY+86;stampPos.k=.91;
 }
 restStamp();restLetter();hint(text)
}
function restStamp(){pos($('stamp'),stampPos.x,stampPos.y,stampPos.k,stampPos.a)}
function restLetter(){pos(letter,home.x,home.y-(state==='STAMPED'?11:0),home.k,home.a)}

// Stamping and sorting
const target=()=>boxes.find(b=>b.id===targetId);
function reset(m=mode){
 cancelHold();drag=anim=arrival=flight=null;particles=[];$('fx').replaceChildren();$('plane').setAttribute('visibility','hidden');
 count=streak=0;mode=m;boxes=[];change('READY_TO_STAMP');layout();buildBoxes(true);
 paintDiff();
 nextLetter(false)
}
function nextLetter(slide=true){
 if(slide&&count&&count%modes[mode].change===0)buildBoxes(false);
 boxes.forEach(b=>{b.el.classList.remove('hint','deliver','shake','near');b.flag.removeAttribute('data-up')});
 targetId=pick(boxes.filter(b=>b.id!==targetId)).id;
 pattern=pick(artPatterns.filter(p=>p!==pattern));
 set($('pattern'),{fill:'url(#'+pattern+')'});
 change('READY_TO_STAMP');misses=0;anim=null;
 set(letter,{opacity:1,'data-target':targetId,'aria-label':'點信封或印章蓋郵戳'});
 $('seal').replaceChildren();$('seal').classList.remove('show');
 $('corner').style.display='';$('faint').style.display='';$('tinyWaves').style.display='';
 $('paperArt').classList.add('shadow');letter.removeAttribute('filter');
 hint('先點印章蓋郵戳吧！');
 restStamp();restLetter();
 arrival=slide?{start:now}:null;
 if(slide){pos(letter,home.x+147,home.y+38,home.k*.85,5);letter.setAttribute('opacity',0)}
}
function mark(){
 if($('seal').children.length)return;
 const b=target(),[main,face,line,side,soft,cn]=palette[b.color];
 $('corner').style.display='none';$('faint').style.display='none';$('tinyWaves').style.display='none';
 $('seal').innerHTML=`<g transform="translate(109 -47)">
  <rect x="-33" y="-34" width="66" height="68" rx="5" fill="${face}" stroke="${line}" stroke-width="4.8" stroke-dasharray="2 6"/>
  <rect x="-27" y="-28" width="54" height="56" rx="4" fill="#fffaf0" stroke="${line}" stroke-width="1.8"/>
  ${use(animals[b.animal],0,b.animal===1?11:4,.46)}
 </g>
 <path d="M27-42q12-6 24 0t24 0t23 0M27-32q12-6 24 0t24 0t23 0M27-22q12-6 24 0t24 0t23 0" fill="none" stroke="${line}" opacity=".7" stroke-width="2.4"/>
 <g transform="translate(-14 1)">
  <circle r="82" fill="#996247" opacity=".16" cy="5"/>
  <circle r="81" fill="${face}" stroke="${line}" stroke-width="4.5"/>
  <circle r="73" fill="none" stroke="#fffbec" stroke-width="3.1" stroke-dasharray="6 6"/>
  ${mode===2?badge(b.shape,0,0,1.64):use(animals[b.animal],-4,b.animal===1?22:7,1.05)+badge(b.shape,53,41,1.14)}
 </g>`;
 replay($('seal'),'show');
 letter.setAttribute('aria-label',cn+'色'+symbolNames[b.shape]+'，寄給'+animalNames[b.animal]);
 play('stamp');replay($('bird'),'yes');spark(stampPoint.x,stampPoint.y,8)
}
function stamped(){
 mark();anim=null;restStamp();change('STAMPED');restLetter();
 hint(mode===2?'找找顏色和圖形都一樣的信箱！':'把信件送進對應的信箱吧！')
}
function stamp(){
 if(state==='STAMPED'){replay($('stamp'),'boop');play('pad');return}
 if(state!=='READY_TO_STAMP'||drag)return;
 arrival=null;set(letter,{opacity:1});restLetter();change('STAMPING');anim={start:now}
}
function animateStamp(){
 const elapsed=now-anim.start;
 const p=elapsed<353?ease(elapsed/353):1-ease((elapsed-480)/330);
 const x=mix(stampPos.x,stampPoint.x,p),y=mix(stampPos.y,stampPoint.y,p)-Math.sin(p*Math.PI)*83;
 const s=mix(stampPos.k,home.k*.76,p);
 pos($('stamp'),x,y,s,mix(stampPos.a,-7,p),s*(1-.14*Math.max(0,1-Math.abs(elapsed-410)/60)));
 if(elapsed>=353)mark();
 if(elapsed>=810)stamped()
}
function toggleFlag(b){
 if(state==='DELIVERED')return;
 const up=b.flag.dataset.up==='false';b.flag.dataset.up=up;
 if(up){b.flag.querySelector('.flagArm').animate?.([{transform:'rotate(35deg)'},{transform:'rotate(-13deg)'},{transform:'rotate(0deg)'}],{duration:305})}
 play('click')
}
function point(e){
 const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(stage.getScreenCTM().inverse())
}
function hit(x,y){
 let nearest=null,best=Infinity;
 for(const b of boxes){
  const dx=(x-b.x-11)/boxScale,dy=(y-b.y)/boxScale;
  const score=Math.hypot(dx,dy*.6);
  if(Math.abs(dx)<179&&dy>-204&&dy<113&&score<best){best=score;nearest=b}
 }
 return nearest
}
function begin(e){
 if(drag||holding||!['STAMPED','STAMPING','READY_TO_STAMP'].includes(state))return;
 if(state==='STAMPING')stamped();
 arrival=null;set(letter,{opacity:1});restLetter();
 drag={id:e.pointerId,p:point(e),x:home.x,y:home.y-11,a:home.a,moved:false,near:null};
 try{stage.setPointerCapture(e.pointerId)}catch{}
}
function moveDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const p=point(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(!drag.moved){
  if(Math.hypot(dx,dy)<11)return;
  if(state==='READY_TO_STAMP')stamped();
  change('DRAGGING');drag.moved=true;play('paper');
  $('paperArt').classList.remove('shadow');letter.setAttribute('filter','url(#lift)');
 }
 const x=home.x+dx,y=home.y-11+dy;
 drag.a=Math.max(-11,Math.min(11,.62*drag.a+(x-drag.x)*.13));drag.x=x;drag.y=y;
 drag.near=hit(p.x,p.y)||hit(x,y);
 boxes.forEach(b=>b.el.classList.toggle('near',b===drag.near));
 pos(letter,x,y,home.k*1.05,drag.a)
}
function endDrag(e,cancel=false){
 if(!drag||drag.id!==e.pointerId)return;
 if(!cancel)moveDrag(e);
 const d=drag;drag=null;boxes.forEach(b=>b.el.classList.remove('near'));
 if(!d.moved){if(!cancel&&state==='READY_TO_STAMP')stamp();else if(!cancel&&state==='STAMPED')play('paper');return}
 if(cancel){change('STAMPED');restLetter();letter.removeAttribute('filter');$('paperArt').classList.add('shadow');return}
 send(d.near,d)
}
function send(b,d){
 if(!['STAMPED','DRAGGING'].includes(state))return;
 const ok=b?.id===targetId;
 change(ok?'FLYING':'RETURNING');
 letter.removeAttribute('filter');$('paperArt').classList.add('shadow');
 anim={start:now,box:b,from:d||{x:home.x,y:home.y-10,a:home.a},viaTap:!d};
 if(b&&!ok){
  misses++;streak=0;play('knock');replay(b.el,'shake');
  hint(mode===2?'再看看，顏色和圖形都要一樣喔！':'再看一看，哪個圖案和信封一樣呢？');
  if(misses>=2)target().el.classList.add('hint')
 }
}
function animateSend(){
 const {start,box:b,from:f,viaTap}=anim,t=now-start;
 if(state==='FLYING'){
  const duration=viaTap?460:320;
  const q=ease(t/duration),v=ease((t-duration)/205);
  const scale=mix(home.k*1.05,boxScale*.52,q);
  pos(letter,mix(f.x,b.x,q),mix(f.y,b.y+38*boxScale,q)-38*boxScale*v-60*Math.sin(q*Math.PI),scale*(1-.16*v),mix(f.a,0,q),scale*(1-v*.97));
  letter.setAttribute('opacity',1-v**4);
  if(v===1){
   anim={start:now};change('DELIVERED');count++;streak++;
   b.flag.dataset.up='true';b.el.classList.remove('hint');
   replay(b.el,'deliver');$('bird').classList.remove('yes');replay($('bird'),'cheer');play('ding');spark(b.x,b.y,17);
   hint('叮咚！送對囉！');
   if(streak%3===0){flight={start:now};play('swoosh')}
  }
  return
 }
 const duration=viaTap?265:115;
 if(b&&t<duration){
  const p=ease(t/duration);
  pos(letter,mix(f.x,b.x,p),mix(f.y,b.y+26,p),home.k*mix(1,.68,p),mix(f.a,4,p));return
 }
 const q=ease((t-(b?duration:0))/(b?443:282));
 pos(letter,mix(b?b.x:f.x,home.x,q),mix(b?b.y+26:f.y,home.y-11,q)-Math.sin(q*Math.PI)*43,home.k*mix(b?.68:1.05,1,q),mix(b?4:f.a,home.a,q)+6*Math.sin(q*Math.PI*2));
 if(q===1){anim=null;change('STAMPED');restLetter()}
}
function spark(x,y,n){
 for(let i=0;i<n;i++){
  const el=document.createElementNS(stage.namespaceURI,'g'),a=(i+.32)*6.283/n;
  el.innerHTML=use(i%2?'star':'blinkStar',0,0,.35+Math.random()*.45,pick(['#ffd164','#ff9e87','#fff0ae','#79c9bd','#ceb8ed']));
  pos(el,x,y,0);$('fx').append(el);
  const distance=(n===8?50:102)*(1+Math.random()*.62);
  particles.push({el,x,y,dx:Math.cos(a)*distance,dy:Math.sin(a)*distance-30,start:now,life:480+Math.random()*375})
 }
}
function effects(){
 for(let i=particles.length-1;i>=0;i--){
  const b=particles[i],p=clamp((now-b.start)/b.life),q=1-(1-p)**3;
  if(p>=1){b.el.remove();particles.splice(i,1);continue}
  pos(b.el,b.x+b.dx*q,b.y+b.dy*q+47*p*p,Math.min(1,p*6,(1-p)*4),p*153)
 }
 if(flight){
  const q=clamp((now-flight.start)/1380);
  $('plane').setAttribute('visibility',q===1?'hidden':'visible');
  pos($('plane'),-120+q*(width+280),205+44*Math.sin(6.283*q),1,16*Math.cos(6.283*q));
  if(q>=1)flight=null
 }
}

// Synthesized sound effects
const AudioEngine=window.AudioContext||window.webkitAudioContext;
let ctx=null,master=null,muted=false,audioError=false;
function unlock(){
 if(!AudioEngine)return;
 try{
  if(!ctx){ctx=new AudioEngine();master=ctx.createGain();master.gain.value=muted?0:.61;master.connect(ctx.destination)}
  if(ctx.state!=='running')ctx.resume().then(()=>audioError=false,()=>audioError=true);else audioError=false
 }catch{audioError=true}
}
function tone(f,dur,volume,delay=0,to=f,wave='sine'){
 const time=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain();
 o.type=wave;o.frequency.setValueAtTime(f,time);o.frequency.exponentialRampToValueAtTime(to,time+dur*.77);
 v.gain.setValueAtTime(.0001,time);v.gain.exponentialRampToValueAtTime(volume,time+Math.min(.015,dur*.1));v.gain.exponentialRampToValueAtTime(.0001,time+dur);
 o.connect(v);v.connect(master);o.start(time);o.stop(time+dur+.02)
}
function noise(dur,cutoff,volume){
 const src=ctx.createBufferSource(),v=ctx.createGain(),filter=ctx.createBiquadFilter(),time=ctx.currentTime;
 const buffer=ctx.createBuffer(1,Math.ceil(dur*ctx.sampleRate),ctx.sampleRate);
 const samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/samples.length);
 src.buffer=buffer;filter.type='lowpass';filter.frequency.value=cutoff;v.gain.value=volume;
 src.connect(filter);filter.connect(v);v.connect(master);src.start(time)
}
function play(id){
 if(!ctx||!master||muted||audioError)return;
 switch(id){
 case 'stamp':tone(197,.19,.32,0,83);tone(304,.18,.21,.077,146,'triangle');noise(.132,950,.31);break;
 case 'paper':noise(.146,3300,.123);tone(634,.09,.075,0,375);break;
 case 'knock':tone(292,.2,.19,0,180,'triangle');tone(247,.16,.12,.15,156);break;
 case 'ding':tone(294,.13,.17,0,499);[659.26,783.99,1046.5].forEach((f,i)=>{tone(f,.53,.19,.08+.112*i);tone(f*2.01,.21,.045,.08+.112*i)});break;
 case 'click':tone(728,.084,.15,0,385,'triangle');tone(516,.12,.12,.075,249);break;
 case 'chirp':tone(705,.16,.17,0,1140);tone(807,.23,.14,.135,1260);break;
 case 'pad':tone(320,.23,.18,0,655);break;
 case 'swoosh':noise(.68,2150,.106);tone(411,.59,.065,.21,1319);break
 }
}
function toggleSound(){
 muted=!muted;$('sound').setAttribute('aria-pressed',!muted);
 $('speaker').setAttribute('d',muted?'M6-7L19 7M6 7L19-7':'M6-8q7 8 0 16M12-14q14 14 0 28');
 if(master)master.gain.setTargetAtTime(muted?0:.61,ctx.currentTime,.01);play('click')
}
const ring=$('ring'),circumference=2*Math.PI*Number(ring.getAttribute('r'));
let holding=null;
set(ring,{'stroke-dasharray':circumference+' '+circumference,'stroke-dashoffset':circumference});
function cancelHold(){holding=null;ring.setAttribute('stroke-dashoffset',circumference)}
function holdTick(time){
 const p=clamp((time-holding.start)/800);
 ring.setAttribute('stroke-dashoffset',circumference*(1-p));
 if(p===1){reset();play('click')}
}
function action(el,e){
 if(!el)return;
 if(el.id==='reset'){
  if(drag||holding)return;
  holding={id:e?e.pointerId:'key',start:performance.now()};if(e)try{el.setPointerCapture(e.pointerId)}catch{}
 }else if(el.id==='sound')toggleSound();
 else if(el.matches('.tab')){
  window.KPBDiffPicker?.open()
 }else if(el.id==='penguin'){replay($('hat'),'pop');play('chirp')}
 else if(el.id==='stamp')stamp();
 else if(el.id==='letter'){if(e)begin(e);else stamp()}
 else if(el.closest('.mailbox')){
  const b=boxes.find(b=>b.el===el.closest('.mailbox'));
  if(el.matches('.flag'))toggleFlag(b);
  else if(!drag&&!holding){
   if(state==='STAMPING')stamped();
   if(state==='STAMPED')send(b);
   else if(state==='READY_TO_STAMP'){replay($('stamp'),'boop');hint('先點一下印章或信封喔！')}
  }
 }
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;unlock();action(e.target.closest('[role=button]'),e)
});
document.addEventListener('pointermove',moveDrag);
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 document.addEventListener(name,e=>{
  if(holding&&e.pointerId===holding.id){if(name==='pointerup')holdTick(performance.now());cancelHold()}
  if(drag?.id===e.pointerId)endDrag(e,name!=='pointerup')
 })
}
function abort(){cancelHold();if(drag)endDrag({pointerId:drag.id},true)}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){abort();return}
 if(e.repeat||![' ','Enter'].includes(e.key))return;
 e.preventDefault();unlock();action(e.target.closest('[role=button]'),null)
});
document.addEventListener('keyup',e=>{if(holding?.id==='key'&&[' ','Enter'].includes(e.key))cancelHold()});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',abort);
document.addEventListener('visibilitychange',()=>{abort();last=0});
window.addEventListener('resize',()=>{abort();layout()});
function tick(time){
 const delta=Math.max(0,Math.min(50,time-(last||time)));last=time;now+=delta;
 if(holding)holdTick(time);
 if(state==='STAMPING')animateStamp();
 else if(state==='FLYING'||state==='RETURNING')animateSend();
 else if(state==='DELIVERED'&&now-anim.start>=1200)nextLetter();
 if(arrival){
  const q=ease((now-arrival.start)/385);
  pos(letter,home.x+147*(1-q),home.y+38*(1-q),home.k*(.85+.15*q),mix(5,home.a,q));
  letter.setAttribute('opacity',clamp(q*2));if(q===1)arrival=null
 }
 effects();requestAnimationFrame(tick)
}
window.SELF_CHECK=()=>{
 const checks=[],check=(name,v,detail)=>checks.push({name,passed:!!v,detail:String(detail)});
 const route=['READY_TO_STAMP','STAMPING','STAMPED','DRAGGING','RETURNING','STAMPED','DRAGGING','FLYING','DELIVERED','READY_TO_STAMP'];
 check('state_machine_valid',state===stage.dataset.state&&route.slice(1).every((s,i)=>routes[route[i]].includes(s))&&(state==='DRAGGING')===!!drag?.moved,state);
 const n=Number(ring.getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',holding?n>=0&&n<=circumference:Math.abs(n-circumference)<.1,n+' / '+circumference);
 const ids=[...document.querySelectorAll('.mailbox')].map(el=>el.dataset.id);
 check('valid_target_mailbox',targetId===letter.dataset.target&&ids.length===modes[mode].count&&ids.filter(id=>id===targetId).length===1&&new Set(boxes.map(b=>b.color+'-'+b.shape)).size===ids.length,targetId+' / '+ids.join(','));
 const html=document.documentElement.outerHTML;
 check('zero_emoji_and_external_refs',!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(html)&&!document.querySelector('script[src],img[src],link[href],image[href],use:not([href^="#"])'),'全內嵌');
 check('audio_unlock_ready',!!AudioEngine&&!audioError&&typeof unlock==='function',ctx?ctx.state:'等待首次操作');
 return {passed:checks.every(c=>c.passed),checks}
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);reset(i);play('click')}});
drawControls();reset();requestAnimationFrame(tick)
})();
