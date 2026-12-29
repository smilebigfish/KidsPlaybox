'use strict';
const $=id=>document.getElementById(id), game=$('game');
const set=(el,attrs)=>{for(const key in attrs)el.setAttribute(key,attrs[key]);return el};
const move=(id,x,y,s=1)=>set($(id),{transform:'translate('+x+' '+y+') scale('+s+')'});
const use=(id,x=0,y=0,s=1,a=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const add=(el,markup)=>el.insertAdjacentHTML('beforeend',markup);
const choose=a=>a[Math.floor(Math.random()*a.length)];
function mix(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function group(parent,html){
 const g=document.createElementNS(game.namespaceURI,'g');g.innerHTML=html;parent.append(g);return g;
}
const modes=[
 {label:'簡單',sizes:[3,4],counts:[2,3],ms:600,shape:false},
 {label:'普通',sizes:[5],counts:[3],ms:700,shape:false},
 {label:'困難',sizes:[5],counts:[3],ms:800,shape:true}
];
const colors={
 orange:['橘色','#ee8a49','#ffbf57','#d65b24','#a44d25','#b7cc5a','#76a34d','#54662d'],
 yellow:['黃色','#f2ca59','#ffed93','#e6a733','#a66b27','#ffdd68','#e5ae37','#956623'],
 purple:['紫紅色','#c46a7c','#f39793','#a73958','#893e40','#dc8588','#ae4e69','#853e43']
};
const keys=Object.keys(colors),leafName={round:'圓葉',zigzag:'鋸齒葉'};
function defineArt(){
 const cord=(d,w)=>`<path d="${d}" stroke="#87532f" stroke-width="${w+6}"/><path d="${d}" stroke="url(#cane)" stroke-width="${w}"/><path d="${d}" stroke="#ab713c" stroke-width="${w-1}" stroke-linecap="butt" stroke-dasharray="2 16" opacity=".8"/>`;
 const body='M-118-17Q-114 70-82 87C-51 108 55 108 85 86Q114 68 118-18Z';
 const rim='M-119-23C-119 24 119 24 119-23';
 add($('art'),`<clipPath id="weave"><path d="${body}"/></clipPath>
 <g id="basketBack" class="ink" stroke-width="4">
 <path d="${body}" fill="url(#cane)"/><ellipse cy="-22" rx="121" ry="34" fill="#a96c41"/>
 ${cord('M-119-23C-119-65 119-65 119-23',14)}
 <path d="M-101-28Q0-54 101-28M-103-17Q0-43 103-17" stroke="#754829" stroke-width="3" opacity=".6"/>
 ${cord('M-84-39C-77-194 69-190 80-20',13)}
 </g><g id="basketFront" class="ink">
 <path d="M-118-19C-103 22 104 22 118-19Q114 68 85 86C55 108-51 108-82 87Q-114 70-118-19Z" fill="url(#cane)" stroke-width="4"/>
 <g clip-path="url(#weave)" stroke-width="2.2">
 ${times(11,i=>{let x=(i-5)*22;return `<path d="M${x} ${6-x*x*.0018}Q${x*.98} 60 ${x*.76} 102" stroke="#a46739" opacity=".8"/><path d="M${x+4} ${6-x*x*.0018}Q${x*.98+4} 60 ${x*.76+4} 102" stroke="#ffe0a1" opacity=".73"/>`})}
 ${times(8,i=>`<path d="M-117 ${i*11-11}Q0 ${i*11+38} 117 ${i*11-11}" stroke="#a66a38" stroke-dasharray="11 10" stroke-dashoffset="${i%2?4:13}" opacity=".82"/><path d="M-117 ${i*11-8}Q0 ${i*11+41} 117 ${i*11-8}" stroke="#ffe0a0" stroke-dasharray="12 9" stroke-dashoffset="${i%2?4:13}" opacity=".7"/>`)}
 </g>${cord(rim,16)}
 <path d="M-93-46Q-84-40-75-46M-93-40Q-84-34-75-40M73-27Q85-22 88-29M73-21Q85-16 88-23" stroke-width="5" stroke="#9a6235"/>
 </g>`);
 for(const c of keys){
  const [,base,light,deep,border,leafHi,leafLo,line]=colors[c];
  add($('art'),`<radialGradient id="skin${c}" cx=".29" cy=".22" r=".81"><stop stop-color="${light}"/><stop offset=".54" stop-color="${base}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
  <linearGradient id="leaf${c}" x2=".25" y2="1"><stop stop-color="${leafHi}"/><stop offset="1" stop-color="${leafLo}"/></linearGradient>
  <g id="root${c}" stroke="${border}" stroke-width="4.3">
  <path d="M0-6C-46-9-51 28-34 76Q-18 129-4 138C7 147 21 118 34 76C53 12 30-7 0-6Z" fill="url(#skin${c})"/>
  <path d="M-37 21Q-29 27-15 27M-37 46Q-27 52-17 52M37 34Q28 39 15 38M33 69Q24 71 19 70M-29 84L-16 88M16 110L9 111" opacity=".58" stroke-width="2.8" fill="none"/>
  <path d="M-27 12Q-24 19-9 18" fill="none" stroke="#fff4cb" stroke-width="6" opacity=".55"/></g>`);
  for(const shape of ['round','zigzag']){
   const id=c+shape;
   const blade=shape==='round'?'M0-35C-31-44-34-107-2-114C33-120 32-45 0-35Z':'M0-34Q-28-59-15-61Q-34-94-15-84C-20-121 8-144 12-99Q33-114 16-74Q35-79 13-50Z';
   add($('art'),`<g id="blade${id}" stroke="${line}" stroke-width="3.6" fill="url(#leaf${c})">
   <path d="${blade}"/><path d="M0-7Q-4-55 2-94M-1-56L-13-74M-1-65L11-82" stroke-width="2.8" opacity=".82" fill="none"/>
   <path d="M-8-94L-11-85" stroke="#fffac3" stroke-width="4" opacity=".45"/></g>
   <g id="leaves${id}">
   <path d="M-10 1L-27-48H-21L-4-9L-3-60H4L4-9L22-48H28L10 1Z" stroke="${line}" fill="${leafLo}" stroke-width="3.3"/>
   ${use('blade'+id,-5,0,.91,-39)}${use('blade'+id,5,0,.91,39)}${use('blade'+id,0,0,1.04,6)}
   </g>`);
  }
 }
}
function veggie(c,shape,gold=false,live=false){
 return use('root'+c)+`<g class="${live?'leafage':''}">`+use('leaves'+c+shape)+(gold?use('crown',11,-121,1,8)+use('spark',43,-117,.85):'')+'</g>';
}
function plants(){
 $('greenery').innerHTML=[[162,562,1.35],[225,536,.77],[486,529,1.05],[645,520,.85],[1010,516,.85],[1430,550,1.3],[1475,578,.86],[157,706,.7],[204,773,1.1],[412,783,.83],[452,624,.63],[1104,796,1],[1352,791,.75],[1468,644,.6],[281,782,.48]].map(([x,y,s],i)=>`<g opacity="${i<7?.36:.57}">${use('grass',x,y,s,i%2?8:-6)}</g>`).join('')+
 [[157,701,.82],[211,759,.67],[246,771,.51],[1445,568,.73],[1381,774,.82],[1405,764,.53],[472,554,.6]].map(([x,y,s])=>use('daisy',x,y,s,x%39)).join('');
}
defineArt();plants();
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('rabbit-pull-carrot');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=modes[level].label;$('options').innerHTML=`<g id="diffPlaque" role="button" class="mode" tabindex="0" aria-pressed="true" aria-label="目前難度${name}，點一下選擇難度" transform="translate(112 9)">
 <g class="tab" filter="url(#shadow)"><rect class="card" width="103" height="74" rx="37"/><rect class="stitch" x="7" y="7" width="89" height="60" rx="30" style="stroke-width:2;stroke-dasharray:6 7"/></g>
 <text x="51.5" y="48" font-size="31">${name}</text><rect class="hit focus" rx="34" width="103" height="74"/></g>`;window.KPBDiffPicker?.refresh()}
// Garden model. Each recipe supplies the full set of required roots before shuffling.
const transitions={NEXT_ROUND:['READY'],READY:['PULLING','NEXT_ROUND'],PULLING:['READY','POPPED','NEXT_ROUND'],POPPED:['READY','WIN','NEXT_ROUND'],WIN:['NEXT_ROUND']};
let state='NEXT_ROUND',valid=true,level=readDiff(),round,layout,hold=null,resetHold=null;
let streak=0,bonus=false,wrongAttempts=0,showGuide=true,first=true;
let autoTimer,feedbackTimer,resizePending=false,animators=new Set(),lastTarget='';
const circumference=2*Math.PI*62;
set($('resetRing'),{'stroke-dasharray':circumference,'stroke-dashoffset':circumference});
function change(next){
 if(!transitions[state].includes(next)){valid=false;throw Error(state+' -> '+next)}
 state=next;game.dataset.state=state;
}
const match=(item,r=round)=>item.color===r.color&&(!modes[r.level].shape||item.leaf===r.leaf);
const nextGood=()=>round.items.findIndex(v=>!v.picked&&match(v));
function recipe(l,opening=false,avoid=''){
 const mode=modes[l],n=choose(mode.sizes),count=Math.min(n-1,choose(mode.counts));
 const choices=keys.flatMap(c=>(mode.shape?['round','zigzag']:['zigzag']).map(s=>[c,s])).filter(([c,s])=>c+s!==avoid);
 const [color,leaf]=choose(choices);
 const others=mix(keys.filter(k=>k!==color)),items=[];
 for(let i=0;i<n;i++){
  const d=i-count;
  items.push({color:d<0||mode.shape&&d===0?color:others[d%2],leaf:mode.shape&&d===0?(leaf==='round'?'zigzag':'round'):leaf});
 }
 const r=opening?{level:0,count:2,color:'orange',leaf:'zigzag',items:['purple','orange','yellow','orange'].map(color=>({color,leaf:'zigzag'}))}:{level:l,count,color,leaf,items:mix(items)};
 r.harvest=[];return r;
}
function title(){return colors[round.color][0]+(modes[level].shape?leafName[round.leaf]:'')+'蘿蔔'}
function prompt(msg){
 const t=$('message');t.textContent=msg||'長按葉子，把'+title()+'拔出來吧！';
 set(t,{'font-size':36});
 if(t.getComputedTextLength()>layout.width-130)set(t,{'font-size':36*(layout.width-130)/t.getComputedTextLength()});
 const w=Math.min(layout.width-48,t.getComputedTextLength()+75);
 set($('promptCard'),{width:w,x:-w/2});set($('promptStitch'),{width:w-18,x:9-w/2});
}
function banner(){
 const target='拔 '+round.count+' 根'+title();
 $('goal').textContent=target;set($('goal'),{'font-size':modes[level].shape?(round.color==='purple'?28:30):36});
 if($('goal').getComputedTextLength()>331)set($('goal'),{'font-size':Number($('goal').getAttribute('font-size'))*331/$('goal').getComputedTextLength()});
 $('slots').innerHTML=times(round.count,i=>{
  const done=round.harvest[i],x=313+(i-(round.count-1)/2)*88;
  return `<g transform="translate(${x} 139) rotate(43) scale(.343)" class="${done?'filled':'vacant'}">${done?veggie(done.color,done.leaf,done.gold):`<g opacity=".53">${veggie(round.color,round.leaf)}</g>`}</g>`;
 });
}
function basketSlot(i){
 const count=round.count,off=(i-(count-1)/2)/(count===3?1:.5);
 return {x:off*49,y:-35+(off===0?-23:0),a:off*23,s:.61};
}
function basket(){
 $('harvest').innerHTML=round.harvest.map((v,i)=>{let p=basketSlot(i);return `<g transform="translate(${p.x} ${p.y}) rotate(${p.a}) scale(${p.s})">${veggie(v.color,v.leaf,v.gold)}</g>`}).join('');
}
function earth(){
 const {start,end,step,y,s}=layout;
 const w=step/215;
 let bed=`<path d="M-100 68Q-118 38-76 28Q-67 7-30 11L${(end-start)/w+33} 11Q${(end-start)/w+85} 5 ${(end-start)/w+105} 52Q${(end-start)/w+111} 80 ${(end-start)/w+42} 86H-33Q-96 82-100 68" fill="#ae754d"/>`;
 $('earth').innerHTML=`<g transform="translate(${start} ${y}) scale(${w} ${s})">${bed}</g>`;
 $('beds').innerHTML=round.items.map((v,i)=>{
  const x=start+i*step,empty=v.picked;
  const rock=times(12,k=>{let a=(k*79+33*i)%179-89,b=(k*17+47*i)%36+40;return `<ellipse cx="${a}" cy="${b}" rx="${(k%5)+3}" ry="${k%3+2}" fill="${['#7e482a','#f3cc94','#975630'][k%3]}" opacity=".43"/>`});
  return `<g transform="translate(${x} ${y})" class="mound" id="bed${i}" data-bed="${i}" role="button" tabindex="0" aria-label="${empty?'小土堆':colors[v.color][0]+(modes[level].shape?leafName[v.leaf]:'')+'蘿蔔'}">
  <g id="shake${i}">
  <g transform="scale(${w} ${s})">
  <path d="M-113 48Q-107 22-83 15Q-63-11-30 1Q0-15 38-2Q73-10 91 18Q112 23 115 49C133 78 63 94 28 88Q-3 99-65 86Q-132 88-113 48Z" fill="url(#dirt)"/>
  <path d="M-110 43Q-101 19-83 15Q-63-11-30 1M38-2Q73-10 91 18Q106 24 111 38" fill="none" stroke="#915938" stroke-width="4"/>
  <path d="M-80 27Q-69 12-52 16M52 9Q73 9 78 20" stroke="#f0c389" stroke-width="7" opacity=".6" fill="none"/>
  <ellipse cy="39" rx="62" ry="23" fill="#824b2d"/>
  <ellipse cy="44" rx="51" ry="18" fill="#643924"/>
  ${rock}</g>
  <g transform="scale(${s})">
  ${empty?'':`<g clip-path="url(#cut)"><g class="plant" id="plant${i}">${veggie(v.color,v.leaf,v.gold,true)}</g></g>`}
  </g>
  <g transform="scale(${w} ${s})"><path d="M-74 57Q-65 39-46 47Q-27 38-5 56Q13 42 31 46Q56 36 75 53L79 69L-73 68Z" fill="#b97e51"/>
  <path d="M-74 57Q-65 39-46 47Q-27 38-5 56Q13 42 31 46Q56 36 75 53" fill="none" stroke="#895233" stroke-width="4"/>
  <path d="M-38 51Q-30 48-22 53M16 53L24 52" stroke="#e0ad74" stroke-width="5" fill="none"/>
  <path d="M53 69Q65 51 78 68Q81 75 57 74Q48 74 53 69" stroke="#915937" stroke-width="2.5" fill="#dbac76"/>
  </g></g>
  <rect class="hit focus" x="${-step*.49}" y="${(empty?-8:-146)*s}" width="${step*.98}" height="${(empty?97:235)*s}" rx="34"/></g>`;
 }).join('');
 $('front').innerHTML=use('grass',start-step*.32,y+85*s,.92,-6)+use('grass',end+step*.23,y+84*s,1.09,6)+times(round.items.length-1,i=>use('sprout',start+step*(i+.5),y+(i%2?88:12)*s,.88,i%2?-13:14));
 $('front').setAttribute('class','pass');
}
add($('art'),'<clipPath id="cut"><rect x="-132" y="-210" width="264" height="272"/></clipPath>');
function setupLayout(){
 const ratio=innerWidth/Math.max(innerHeight,1),portrait=ratio<1.06;
 const width=portrait?1040:1600,h=portrait?Math.min(1500,Math.max(1330,1040/ratio)):Math.min(1160,Math.max(900,1600/ratio)),dy=h-900;
 set(game,{viewBox:`0 0 ${width} ${h}`});
 const n=round.items.length;
 if(portrait){
  move('badge',35,48,.95);move('levels',507,61,1.03);move('reset',935,102,.96);
  move('sign',241,235,1.1);move('rabbitPlace',-30,h-1110,.72);move('meadow',-310,h-971,1.02);
  layout={width,h,portrait,y:h-272,bx:765,by:h-577,bs:1.22,start:n===3?196:137,end:n===3?844:903};
 }else{
  const spacious=dy/260;
  move('badge',60,74+dy*.22,.99);move('sign',538,66+dy*.22);move('levels',1065,90+dy*.22,.975);move('reset',1490,132+dy*.22);
  move('rabbitPlace',-6-91*spacious,dy-2-151*spacious,.79+.16*spacious);
  set($('meadow'),{transform:`translate(0 ${dy-75-119*spacious}) scale(1 ${1.09+.14*spacious})`});
  layout={width,h,portrait,y:620+dy,bx:1300,by:393+dy-49*spacious,bs:.96+.19*spacious,start:n===5?540:n===3?643:579,end:n===5?1362:n===3?1270:1328};
 }
 const l=layout;
 l.step=(l.end-l.start)/(n-1);l.s=Math.min(1.07,l.step/202);
 move('basketPlace',l.bx,l.by,l.bs);move('prompt',width/2,h-111);
 banner();basket();earth();guide(showGuide);prompt();
}
function guide(visible,help=false){
 $('hint').innerHTML='';$('guide').style.display='none';
 if(!visible||nextGood()<0)return;
 const i=nextGood(),{start,step,y,s,portrait,bx}=layout,x=start+i*step;
 $('hint').innerHTML=`<g transform="translate(${x} ${y-79*s}) scale(${s})"><circle class="halo" r="119" fill="url(#halo)"/>${help?'':'<circle r="89" fill="none" stroke="#c59b69" stroke-width="7" stroke-dasharray="19 16" opacity=".65"/><text y="-114" font-size="34">長按拔起</text>'}</g>`;
 if(portrait&&!help)set($('hint').querySelector('text'),{x:93,y:-97});
 if(!help&&!portrait&&x<bx-307){move('guide',x+94,y-164*s-(layout.h-900)*.1,(bx-x-245)/198);$('guide').style.display=''}
}
function animate(ms,step,end){
 let t0=performance.now(),frame;
 function stop(){cancelAnimationFrame(frame);animators.delete(stop)}
 function draw(t){const p=Math.min(1,Math.max(0,(t-t0)/ms));step(p);if(p<1)frame=requestAnimationFrame(draw);else{stop();if(end)end()}}
 animators.add(stop);draw(t0);return stop;
}
function replay(el,name){
 el.classList.remove(name);void el.getBoundingClientRect();el.classList.add(name);
}
function bunny(cls=''){$('bunny').setAttribute('class','ink '+cls)}
function plantBonus(){
 const i=nextGood();if(bonus&&i!==-1){round.items[i].gold=true;bonus=false}
}
function newRound(restart=false){
 if(state!=='NEXT_ROUND')change('NEXT_ROUND');
 resizePending=false;clearTimeout(autoTimer);clearTimeout(feedbackTimer);
 for(const stop of [...animators])stop();
 quiet();clearReset();hold=null;wrongAttempts=0;
 for(const id of ['effects','arrival','rings'])$(id).innerHTML='';
 if(restart){round.harvest=[];round.items.forEach(v=>v.picked=false);streak=0;bonus=false}
 else {round=recipe(level,first,lastTarget);lastTarget=round.color+round.leaf}
 showGuide=first;first=false;plantBonus();bunny();
 paintDiff();
 setupLayout();replay($('beds'),'enter');change('READY');
}
// Short synthesized sound effects. Start the context only from a user gesture.
let audio,bus,noiseBuffer,tension,unlockFailed=false,listenerReady=false;
function unlock(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!audio){
   audio=new AC();bus=audio.createGain();bus.gain.value=.38;bus.connect(audio.destination);
   noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.18),audio.sampleRate);
   let data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  if(audio.state!=='running')audio.resume().catch(()=>{unlockFailed=true});
 }catch(e){unlockFailed=true}
}
function tone(f,to,d=.16,vol=.22,delay=0,type='sine'){
 if(!bus||audio.state==='closed')return;
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+d*.72);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(g);g.connect(bus);osc.start(t);osc.stop(t+d+.03);return g;
}
function puff(){
 if(!noiseBuffer)return;
 const src=audio.createBufferSource(),lp=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=noiseBuffer;lp.frequency.value=1320;g.gain.setValueAtTime(.21,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);
 src.connect(lp);lp.connect(g);g.connect(bus);src.start();
}
function quiet(){
 if(tension){tension.gain.cancelScheduledValues(audio.currentTime);tension.gain.setTargetAtTime(.0001,audio.currentTime,.01);tension=null}
}
function bells(notes,step=.1){notes.forEach((n,i)=>{tone(n,n,.46,.24,i*step);tone(2*n,2*n,.2,.044,i*step)})}
function creak(){tone(277,387,.18,.12,0,'triangle');tone(493,408,.12,.09,.08)}
// Touch feedback and harvest animation
function dirt(x,y,n=11){
 const particles=Array.from({length:n},()=>({x:(Math.random()-.5)*174,h:18+Math.random()*73}));
 const g=group($('effects'),times(n,i=>`<ellipse rx="${3+i%5}" ry="${3+i%3}" fill="${['#a4653a','#dca262','#895435'][i%3]}"/>`));
 animate(n>4?435:310,p=>{particles.forEach((q,i)=>set(g.children[i],{cx:x+q.x*p,cy:y-4*p*(1-p)*q.h+21*p}));g.style.opacity=1-p*p},()=>g.remove());
}
function worm(x,y){
 const old=$('worm');if(old)old.remove();
 const w=group($('effects'),'<ellipse rx="31" ry="8" fill="#865330" opacity=".47"/><g><path fill="none" stroke="#954c44" stroke-width="25"/><path fill="none" stroke="#f4a299" stroke-width="19"/><g><ellipse rx="18" ry="16" fill="#ffb3aa" stroke="#964d43" stroke-width="3"/><path d="M-3 5Q0 9 4 5" stroke="#834335" fill="none" stroke-width="2.4"/><g fill="#654233"><ellipse cx="-7" cy="-2" rx="2.3" ry="4"/><ellipse cx="7" cy="-2" rx="2.3" ry="4"/></g></g></g>');
 set(w,{id:'worm',transform:`translate(${x} ${y})`});tone(410,610,.17,.12);
 const body=w.lastChild,head=body.lastChild;
 animate(1650,p=>{
  const f=Math.min(1,p*5,(1-p)*5),a=12*Math.sin(13*p),b=-49*f;
  for(let k=0;k<2;k++)set(body.children[k],{d:`M0-3Q${-a} ${b*.55} ${a} ${b}`});
  set(head,{transform:`translate(${a} ${b}) rotate(${a})`});set(head.lastChild,{transform:'scale(1 '+(Math.abs(p-.53)<.04?.1:1)+')'});w.style.opacity=Math.min(1,4*f)
 },()=>w.remove());
}
function butterfly(){
 replay($('hat'),'hop');bells([880,1175],.11);
 const g=group($('effects'),use('butterfly'));
 const pos=$('rabbitPlace').transform.baseVal.getItem(0).matrix,scale=$('rabbitPlace').transform.baseVal.getItem(1).matrix.a,x=pos.e+475*scale,y=pos.f+508*scale;
 animate(2160,p=>{set(g,{transform:`translate(${x+260*p} ${y-150*p+34*Math.sin(p*14)}) rotate(${Math.cos(13*p)*24}) scale(${.7+.35*Math.sin(p*57)} 1)`});g.style.opacity=Math.min(1,p*11,(1-p)*6)},()=>g.remove());
}
function celebrate(){
 change('WIN');prompt('哇！籃子裝滿囉！');bunny('cheer');replay($('basketBounce'),'bounce');
 bells([523.25,659.25,784,987.77,1046.5],.123);
 const pieces=Array.from({length:66},()=>({x:Math.random()*layout.width,v:.7+Math.random()*.6,start:Math.random()*.44}));
 const g=group($('effects'),pieces.map((v,i)=>i%6===0?'<g>'+use('spark')+'</g>':`<rect width="11" height="22" rx="4" fill="${['#f7b04f','#a2c880','#f39090','#ffda6f','#9ed1cc'][i%5]}"/>`).join(''));
 animate(2550,p=>{
  pieces.forEach((q,i)=>set(g.children[i],{transform:`translate(${q.x+51*Math.sin(11*p+i)} ${((p*1.55-q.start)*q.v)*layout.h-40}) rotate(${i*53+p*645})`}));
  g.style.opacity=Math.min(1,(1-p)*5);
 },()=>g.remove());
 autoTimer=setTimeout(()=>newRound(),2600);
}
function pop(i){
 change('POPPED');hold=null;quiet();wrongAttempts=0;
 const v=round.items[i],{start,step,y,s,bx,by,bs}=layout,x=start+step*i;
 v.picked=true;streak++;if(streak%3===0&&Math.random()<.65)bonus=true;
 plantBonus();earth();$('rings').innerHTML='';bunny('jump');
 tone(155,856,.19,.48);puff();dirt(x,y+24,19);
 if(v.gold)bells([784,988,1175,1568],.075);
 prompt(v.gold?'哇！找到金蘿蔔了！':'拔起來囉！');
 const fly=group($('effects'),veggie(v.color,v.leaf,v.gold)),slot=basketSlot(round.harvest.length);
 const fx=bx+slot.x*bs,fy=by+slot.y*bs;
 animate(690,t=>{
  const p=t*t*(3-2*t),lift=4*t*(1-t),xx=x+(fx-x)*p,yy=y-30+(fy-y+30)*p-Math.min(210,155+(y-fy)*.09)*lift;
  const size=s+(slot.s*bs-s)*p+.075*Math.sin(Math.PI*Math.min(1,t*3));
  const angle=slot.a*p+lift*(fx>x?24:-24);
  if(t>.66){
   if(fly.parentNode!==$('arrival'))$('arrival').append(fly);
   set(fly,{transform:`translate(${(xx-bx)/bs} ${(yy-by)/bs}) rotate(${angle}) scale(${size/bs})`});
  }else set(fly,{transform:`translate(${xx} ${yy}) rotate(${angle}) scale(${size})`});
 },()=>{
  fly.remove();round.harvest.push(v);banner();basket();bunny();if(resizePending){resizePending=false;setupLayout()}
  if(round.harvest.length>=round.count)celebrate();
  else{change('READY');bells([660,880],.079);replay($('basketBounce'),'bounce');prompt('再拔 '+(round.count-round.harvest.length)+' 根'+title()+'吧！')}
 });
}
function clearFeedback(){
 clearTimeout(feedbackTimer);bunny();guide(false);showGuide=false;
}
function wrong(i){
 wrongAttempts++;streak=0;tone(248,145,.18,.26);tone(501,375,.11,.07);
 replay($('shake'+i),'wobble');bunny('curious');guide(true,true);replay($('plant'+nextGood()),'wobble');
 prompt(round.items[i].color===round.color?'看看葉子的形狀，找找'+leafName[round.leaf]+'吧！':'看看籃子上的圖，找找'+title()+'吧！');
 feedbackTimer=setTimeout(()=>{bunny();prompt();guide(false)},2300);
}
function startPull(i,id){
 if(state!=='READY'||resetHold||hold)return;
 clearFeedback();
 if(round.items[i].picked){prompt();worm(layout.start+i*layout.step,layout.y+43);return}
 if(!match(round.items[i])){wrong(i);return}
 change('PULLING');bunny('effort');prompt('用一點力氣，快出來囉！');
 const {start,step,y,s}=layout,x=start+i*step,duration=modes[level].ms;
 const ring=group($('rings'),`<g transform="translate(${x} ${y-76*s}) scale(${s})" fill="none"><circle r="101" stroke="#fff9e9" stroke-width="14"/><circle r="101" stroke="#ddc29a" stroke-width="5" stroke-dasharray="7 11"/><circle r="101" stroke="#eda53e" stroke-width="10" transform="rotate(-90)" stroke-dasharray="${202*Math.PI}" stroke-dashoffset="${202*Math.PI}"/></g>`);
 const line=ring.firstChild.lastChild,plant=$('plant'+i),shake=$('shake'+i);
 let last=0;
 tension=tone(117,296,duration/1000+.55,.22,0,'sine');
 const h=hold={id,i,ring,line,plant,shake,since:performance.now(),duration};
 h.stop=animate(duration,p=>{
  h.p=p;set(line,{'stroke-dashoffset':202*Math.PI*(1-p)});
  const a=Math.sin(p*16+27*p*p);
  set(plant,{transform:`translate(${a*(1+p*4)} ${-p*28}) rotate(${a*p*6})`});
  set(shake,{transform:`translate(${-a*p*2.8} ${Math.abs(a)*p*3})`});
  if(p>last+.18){last=p;dirt(x+a*25,y+32,3);tone(137+170*p,196+230*p,.107,.13)}
 },()=>pop(i));
}
function cancelPull(){
 if(!hold)return;
 const h=hold;hold=null;h.stop();quiet();tone(403,142,.22,.2);puff();bunny();prompt('再試一次，按住葉子不要放喔！');
 change('READY');h.shake.removeAttribute('transform');
 const offset=h.p||0;animate(174,p=>{
  set(h.line,{'stroke-dashoffset':202*Math.PI*(1-offset*(1-p))});
  if(!hold||hold.i!==h.i)set(h.plant,{transform:'translate(0 '+(-28*offset*(1-p)*Math.cos(p*4))+')'});
 },()=>h.ring.remove());
}
function clearReset(){
 if(resetHold)resetHold.stop();
 resetHold=null;set($('resetRing'),{'stroke-dashoffset':circumference});
}
function startReset(id){
 if(hold||resetHold)return;
 const h=resetHold={id,since:performance.now()};
 h.stop=animate(800,p=>set($('resetRing'),{'stroke-dashoffset':circumference*(1-p)}),()=>{bells([493,392]);newRound(true)});
}
function down(target,id,pt){
 unlock();
 if(hold||resetHold)return;
 const option=target.closest('.mode,#diffPlaque,#levels');
 if(option){window.KPBDiffPicker?.open();return}
 if(target.closest('#reset')){startReset(id);return}
 if(state==='WIN'){newRound();return}
 if(state!=='READY')return;
 if(target.closest('#hat')){butterfly();return}
 const bed=target.closest('.mound');
 if(bed){startPull(Number(bed.dataset.bed),id);return}
 if(target.closest('#basketBounce')){if(round.harvest.length){replay($('basketBounce'),'bounce');creak()}return}
 if(pt&&target.closest('#meadow,#earth'))worm(pt.x,pt.y);
}
function up(id,canceled=false){
 if(resetHold&&resetHold.id===id){
  if(!canceled&&performance.now()-resetHold.since>=800){bells([493,392]);newRound(true)}else clearReset();
 }
 if(hold&&hold.id===id){
  if(!canceled&&performance.now()-hold.since>=hold.duration){hold.stop();pop(hold.i)}else cancelPull();
 }
}
game.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;e.preventDefault();
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 try{game.setPointerCapture(e.pointerId)}catch{}
 down(e.target,e.pointerId,p.matrixTransform(game.getScreenCTM().inverse()));
});
listenerReady=true;
window.addEventListener('pointerup',e=>up(e.pointerId));
for(const type of ['pointercancel','lostpointercapture'])game.addEventListener(type,e=>up(e.pointerId,true));
window.addEventListener('blur',()=>{cancelPull();clearReset()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelPull();clearReset()}});
document.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('keydown',e=>{
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)down(e.target,'key')}
});
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')up('key')});
window.addEventListener('resize',()=>{
 cancelPull();clearReset();
 if(state==='POPPED'){resizePending=true;return}
 setupLayout();if(state==='WIN')prompt('哇！籃子裝滿囉！');
});
window.SELF_CHECK=function(){
 const checks=[],test=(name,ok,detail)=>checks.push({name,passed:!!ok,detail:String(detail)});
 const path=['NEXT_ROUND','READY','PULLING','POPPED','READY','PULLING','POPPED','WIN','NEXT_ROUND'];
 test('state_machine_valid',valid&&state in transitions&&path.slice(1).every((v,i)=>transitions[path[i]].includes(v))&&transitions.PULLING.includes('READY'),state);
 const offset=Number($('resetRing').getAttribute('stroke-dashoffset'));
 test('reset_ring_idle_blank',resetHold?offset>=0&&offset<=circumference:Math.abs(offset-circumference)<.1,offset+' / '+circumference);
 const good=round.items.filter(v=>match(v)).length;
 test('enough_matching_carrots',good>=round.count&&round.items.filter(v=>match(v)&&!v.picked).length+round.harvest.length+(state==='POPPED'?1:0)>=round.count,good+' / '+round.count);
 const emoji=/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3]/u.test(document.documentElement.outerHTML);
 const refs=[...document.querySelectorAll('[src],[href]')].filter(n=>!String(n.getAttribute('src')||n.getAttribute('href')).startsWith('#'));
 test('zero_emoji_and_external_refs',!emoji&&!refs.length,JSON.stringify({emoji,refs:refs.length}));
 test('audio_unlock_ready',listenerReady&&!unlockFailed&&!!(window.AudioContext||window.webkitAudioContext),audio?audio.state:'待首次觸碰');
 return {passed:checks.every(c=>c.passed),checks};
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[level],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===level)return;level=i;store.set('diff',key);streak=0;bonus=false;bells([494,659],.08);newRound()}});
newRound();
