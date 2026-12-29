'use strict';
(()=>{
const $=id=>document.getElementById(id), game=$('game'), NS=game.namespaceURI;
const PI=Math.PI,TAU=PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rand=(lo,hi)=>lo+Math.random()*(hi-lo);
function node(tag,attrs,parent){
 const e=document.createElementNS(NS,tag);
 for(const k in attrs)e.setAttribute(k,attrs[k]);
 if(parent)parent.appendChild(e);
 return e;
}
const tr=(e,x,y,a=0,sx=1,sy=sx)=>e.setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+sx+' '+sy+')');
const pivot=(e,x,y,deg)=>e.setAttribute('transform','rotate('+deg+' '+x+' '+y+')');
const show=(e,on)=>e.setAttribute('display',on?'inline':'none');
function use(p,key,x,y,z=1,a=0,fill){
 const e=node('use',{href:'#'+key},p);tr(e,x,y,a,z);
 if(fill)e.setAttribute('fill',fill);
 return e;
}
const group=(p,attrs={})=>node('g',attrs,p);
const path=(p,d,fill,stroke='none',w=3.8)=>node('path',{d,fill,stroke,'stroke-width':w},p);
const oval=(p,cx,cy,rx,ry,fill,stroke='none',w=3.8)=>node('ellipse',{cx,cy,rx,ry,fill,stroke,'stroke-width':w},p);
const ink='#664432',cream='url(#cream)',cheek='#f8a69b';
const mood=['#ffae9c','#fff5d9','#ffd889','#f8cad8'];
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const cos=Math.cos,sin=Math.sin;
const animals=[
 {key:'bunny',label:'小兔子',edge:'#bb8377',pink:'#f7b2a8',size:1,tempo:2.06},
 {key:'bear',label:'小熊',edge:'#a86a47',pink:'#da886d',size:1.08,tempo:1.55},
 {key:'fox',label:'小狐狸',edge:'#bd6944',pink:'#ffad91',size:.99,tempo:2.5},
 {key:'penguin',label:'小企鵝',edge:'#4e7696',pink:'#ffb29c',size:1.08,tempo:2.86}
];
const levels=[
 {label:'簡單',min:3.5,max:5,warning:1.8,look:2},
 {label:'普通',min:2.8,max:4.5,warning:1.45,look:2.1},
 {label:'困難',min:2,max:4,warning:1.1,look:2.2}
];
const WALK='WALK_BACK',WARN='WARNING',LOOK='LOOKING',WIN='WIN';
const states=[WALK,WARN,LOOK,WIN],GRACE=.25,CELEBRATE=2.5,HOLD=800,CIRC=TAU*81;
const X0=250,X1=1202,STEP=26,SPEED=102;
const normalNext={[WALK]:WARN,[WARN]:LOOK,[LOOK]:WALK,[WIN]:WALK};
function duration(s,m,r=Math.random()){
 const l=levels[m];return s===WALK?l.min+r*(l.max-l.min):s===WARN?l.warning:s===LOOK?l.look:CELEBRATE;
}
function retreat(distance){return Math.max(0,distance-2*STEP)}
const len=X1-X0;
function road(x){
 const t=(x-X0)/len;
 if(t<0)return 743+24*t;
 if(t>1)return 686-(t-1)*49;
 return 743-57*ease(t)-43*sin(PI*t)**2-27*sin(TAU*t)**3;
}
function landscape(){
 let d='';
 for(let i=-1500;i<=1280;i+=10)d+=(i===-1500?'M':'L')+i+' '+road(Math.max(-150,i));
 for(const k of ['path','pathEdge','pathShade'])$(k).setAttribute('d',d);
 const back=$('backPlants'),front=$('frontPlants');
 for(const [x,y,z,a,i] of [[73,648,.52,-14,1],[121,633,.56,4,1],[409,584,.39,-17,0],[448,577,.48,10,1],[802,584,.42,-9,2],[1093,582,.51,-17,1],[1516,617,.62,12,0],[109,792,1.02,19,0],[212,835,.74,19,1],[1427,809,.89,-12,1],[1500,765,.94,-22,0],[1369,853,.55,21,2],[1226,649,.71,-21,2],[1438,649,.63,17,0]]){
  use(y<691?back:front,'daisy',x,y,z,a,mood[i]);
 }
 for(const [x,y,z,a] of [[347,682,.6,10],[605,606,.62,-11],[1006,579,.81,14],[1527,672,.8,4],[1198,721,.8,-5],[1461,709,.7,18],[67,862,.72,-10],[330,862,.85,-1],[510,803,.62,18],[1081,843,.58,-17],[1291,857,.95,18],[100,605,.5,11],[1550,897,.6,9]]){
  use(y<704?back:front,'grass',x,y,z,a);
 }
 for(const [x,y,z] of [[419,608,.82],[453,596,.45],[829,621,.54],[1170,776,1],[1121,761,.78],[454,854,.9],[392,794,.44]])use(y<691?back:front,'stone',x,y,z);
 for(let k=0;k<23;k++){
  const x=k*54+18,side=k%2?1:-1,y=road(x)+side*(27+12*sin(7*k));
  oval($('pebbles'),x,y,5+(k*7)%9,3+(k%3),'#ebd9b8');
  if(k%3===1)oval($('pebbles'),x+17,y-6,4,2.5,'#f1dcb4');
 }
 for(let i=0;i<8;i++)use($('rays'),'beam',0,0,1,i*45);
}
const clouds=[[241,313,.78],[812,265,1.04],[534,462,.51],[984,451,.56]].map(([x,y,z],i)=>{
 const el=group($('clouds'),{role:'button',tabindex:0,'aria-label':'吹動雲朵'});
 use(el,'cloud',0,0);return {x,y,z,i,el,bump:10};
});
const flowers=[[1173,411,.73],[1232,334,.62],[1293,283,.59],[1360,310,.49],[1454,327,.63],[1500,420,.6],[1391,466,.74],[1253,463,.51],[1199,508,.52],[1474,515,.53],[1335,500,.52],[1160,448,.41]].map(([x,y,z],i)=>({el:use($('blooms'),'blossom',x,y,z,0,mood[i%4]),x,y,z}));
function makeHead(parent,i){
 const cfg=animals[i],edge=cfg.edge,fur='url(#'+cfg.key+'Fur)',g=group(parent),ears=[];
 const peng=i===3;
 for(const side of [-1,1]){
  const ear=group(g);ears.push(ear);
  const e=group(ear);tr(e,0,0,0,side,1);
  if(i===0){
   path(e,'M8-42C6-77 11-137 34-137C61-137 50-77 35-42Z',fur,edge);
   path(e,'M18-57Q16-117 34-119Q49-116 28-51Z','#f9afa7');
   path(e,'M21-107Q24-118 31-121','none','#ffcfbc',4);
  }else if(i===1){
   oval(e,52,-43,25,25,fur,edge);
   oval(e,53,-43,15,15,'#b56a4a');oval(e,54,-40,12,12,'#f6b193');
  }else if(i===2){
   path(e,'M20-43Q39-88 64-90Q74-88 66-21Z',fur,edge);
   path(e,'M35-45Q49-72 59-73L58-34Z','#ffd9ba');
   path(e,'M47-74Q64-100 66-68L60-75Z','#9d5c42');
  }
 }
 if(!peng){
  path(g,i===2?'M-77 9Q-63-58-13-61Q38-70 64-16L81 6L73 9L80 19Q58 54 3 54Q-54 57-79 22L-71 17L-83 11Z':'M-72 7C-72-33-45-63-3-63C36-63 70-35 73 5C79 73-75 73-72 7Z',fur,edge);
  if(i===2)path(g,'M-71 6Q-19 9 1 33Q28 8 73 5L64 14L72 19C41 63-50 58-72 20L-63 16Z',cream);
  else path(g,'M-61-9Q-53-41-26-49','none',i===0?'#fffaf0':'#fbd096',6);
  if(i===1)oval(g,9,20,34,22,cream);
 }else{
  path(g,'M-68 10C-68-34-48-57-16-63L-24-74Q-13-77 0-66Q17-77 19-71L14-63C48-59 67-30 68 9Q72 59 4 59Q-71 62-68 10Z',fur,edge);
  path(g,'M-56 14C-56-27-19-50 4-20C30-49 62-24 60 13Q64 51 2 53Q-57 52-56 14Z',cream);
 }
 const face=group(g),eyes=[],eyesClosed=[],blush=[];
 for(const j of [-1,1]){
  const cx=30*j,eye=group(face);eyes.push(eye);
  oval(eye,cx,-1,6.9,9.4,ink);
  oval(eye,cx+1.7,-4.6,2.35,2.6,'#fffdf4');
  eyesClosed.push(path(face,'M'+(cx-8)+' 1q8-12 16 0','none',ink,4.4));
  blush.push(oval(face,j*45,16,12.5,7.6,cfg.pink));
 }
 const nose=group(face);
 if(peng)path(nose,'M-13 8Q-5-1 7 2Q21 6 9 13L0 19Z','#ffcb61','#cd8340',2.4);
 else{
  path(nose,'M0 13V18Q-7 28-14 19M0 18Q7 28 14 19','none',ink,3.7);
  path(nose,'M-8 8Q-8 3 0 4Q11 3 8 9L0 15Z',i===0?'#f28f8d':ink);
 }
 const laugh=path(face,'M-10 19Q-1 24 10 19Q1 43-10 19Z','#ef9c8d',ink,2.4);
 show(laugh,false);eyesClosed.forEach(e=>show(e,false));tr(face,11,-1);
 if(i===0){pivot(ears[0],-22,-45,-26);pivot(ears[1],22,-45,4)}
 return {g,face,ears,eyes,eyesClosed,nose,laugh,blush};
}
function createAnimal(i,parent){
 const a=animals[i],edge=a.edge,fur='url(#'+a.key+'Fur)';
 const g=group(parent,{'data-kind':a.key}),feet=[],paws=[],tail=group(g);
 if(i===0){
  oval(tail,-48,-56,18,17,cream,edge,3.4);oval(tail,-55,-60,6,7,'#fff');
 }else if(i===2){
  path(tail,'M-22-42C-93-33-54-109-132-119Q-155-29-63-22Q-31-19-22-42Z',fur,edge,3.6);
  path(tail,'M-129-114Q-108-111-96-97L-112-96L-105-80L-118-82L-124-65Q-137-86-129-114',cream);
 }
 for(const side of [-1,1]){
  const foot=group(g),f=group(foot);feet.push(foot);tr(f,0,0,0,side,1);
  if(i===3)path(f,'M8-24Q41-25 51-11Q58 1 24-2Q4-2 8-24Z','#ffca64','#ce8942',3.4);
  else{
   path(f,'M8-36Q30-46 38-28Q64-28 58-13Q54 0 24-4Q8-7 8-36Z',fur,edge,3.5);
   path(f,'M49-23l-1 4M54-19l-2 2','none',edge,2.2);
  }
 }
 const body=group(g);
 oval(body,0,-77,i===3?62:i===1?59:52,66,fur,edge);
 oval(body,10,-72,i===3?45:33,47,cream);
 if(i===2)path(body,'M-28-107L42-108L41-83L28-90L13-69L2-82L-9-73Z',cream);
 const head=makeHead(g,i);
 for(let j=0;j<2;j++){
  const hand=group(g),f=group(hand);paws.push(hand);
  tr(f,0,0,0,j===0?-1:1,1);
  if(i===3)path(f,'M-10-4C0-27 27-3 34 33C35 48 12 38 0 26',fur,edge);
  else{
   path(f,'M-9-8C3-21 26-3 37 8C53 28 33 38 17 25L-5 10',fur,edge,3.4);
   path(f,'M35 13L31 15M38 19L34 20','none',edge,2.15);
  }
 }
 const veil=group(g);if(i===2)use(veil,'foxVeil',0,0);
 const puff=group(g);
 oval(puff,72,-129,12,9,'#fffbef');oval(puff,87,-134,9,8,'#fffbef');oval(puff,93,-126,8,6,'#fffbef');
 return {g,feet,paws,body,head,tail,veil,puff,i};
}
const foxVeil=group(game.querySelector('defs'),{id:'foxVeil'});
path(foxVeil,'M-34-31Q-95-32-101-92Q-110-173 47-158Q32-97-32-101Q-87-85-34-31Z','url(#foxFur)','#bf7043',4);
path(foxVeil,'M43-154Q36-127 13-116L14-132L-3-123L3-144L-14-149L-2-155Z',cream);

// Rhythm and play state. Distances are measured along the meadow in SVG units.
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('red-light-green-light');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let chosen=0,level=readDiff(),phase=WALK,elapsed=0,limit=0,playing=false,down=null,hold=null;
let clock=0,last=null,progress=0,shown=0,steps=.16,walkBlend=0,wiggle=4,baby=4;
let caught=false,gracePassed=false,retreatAge=2,beforeRetreat=0,returning=null,actor;
let audioCtx=null,unlocked=false,soundOn=true,lastCue='',callAge=0;
const particles=[],portraits=[],pills=[];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function unlock(){
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  if(!audioCtx)audioCtx=new Context();
  if(!unlocked||audioCtx.state!=='running'){
   const resume=audioCtx.resume();
   if(resume&&resume.catch)resume.catch(()=>{unlocked=false});
   unlocked=true;
  }
 }catch{audioCtx=null;unlocked=false}
}
function bindAudio(){
 if(typeof window.addEventListener!=='function')return false;
 window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
 return true;
}
function tone(start,end,ms,volume=.05,delay=0,type='sine',lowpass=0){
 const a=audioCtx;
 if(!a||!soundOn||a.state==='closed')return;
 const o=a.createOscillator(),gain=a.createGain(),t=a.currentTime+delay,d=ms*.001;
 o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+d*.82);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(lowpass){const f=a.createBiquadFilter();f.frequency.value=lowpass;f.type='lowpass';o.connect(f);f.connect(gain)}
 else o.connect(gain);
 gain.connect(a.destination);o.start(t);o.stop(t+d+.02);
}
function chime(f,delay=0){
 tone(f,f,430,.065,delay);tone(f*2,f*2,230,.012,delay,'triangle');
}
function chirp(high=false){tone(high?1070:870,high?1770:1390,130,.031);tone(1290,high?2050:1060,105,.023,.12)}
function knock(){tone(294,122,138,.106);tone(242,111,163,.098,.145)}
function breeze(){
 const a=audioCtx;if(!a||!soundOn)return;
 const n=a.createBuffer(1,Math.floor(a.sampleRate*.4),a.sampleRate),v=n.getChannelData(0);
 for(let i=0;i<v.length;i++)v[i]=rand(-1,1);
 const o=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;o.buffer=n;
 f.type='bandpass';f.frequency.setValueAtTime(620,t);f.frequency.linearRampToValueAtTime(1450,t+.32);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+.115);g.gain.linearRampToValueAtTime(0,t+.4);
 o.connect(f).connect(g).connect(a.destination);o.start();
}
function bit(kind,x,y,vx,vy,life,size,color){
 if(particles.length>108)return;
 let e;
 if(kind==='dust')e=oval($('dust'),0,0,1,.72,color);
 else e=use($('effects'),kind,0,0,.001,0,color);
 particles.push({kind,x,y,vx,vy,life,size,e,age:0,spin:rand(-180,180)});
}
function glitter(x,y,n){
 for(let i=0;i<n;i++)bit('star',x+rand(-36,36),y,rand(-108,108),rand(-165,-30),rand(.5,1.05),rand(9,23),i%2?'#fff8be':'#ffc856');
}
function tickBits(dt){
 for(let i=particles.length-1;i>=0;i--){
  const b=particles[i],t=b.age+=dt,q=t/b.life;
  if(q>=1){b.e.remove();particles.splice(i,1);continue}
  const falling=b.kind==='petal',dust=b.kind==='dust';
  const s=b.size*(dust?.5+q:Math.min(1,6*q,5-5*q));
  tr(b.e,b.x+b.vx*t+(falling?sin(t*5)*24:0),b.y+b.vy*t+(falling?45:dust?16:98)*t*t,b.spin*t,s,falling?s*(.66+.34*cos(8*t)):s);
  b.e.setAttribute('opacity',dust?.68*(1-q):Math.min(1,(1-q)*4));
 }
}
function clearBits(){particles.forEach(b=>b.e.remove());particles.length=0}
function tapAnimal(){
 wiggle=0;
 if(chosen===1){tone(520,710,136);tone(560,880,157,.046,.12)}
 else chirp(chosen===3);
 glitter(X0+shown,road(X0+shown)-177,4);
}
function buildUI(){
 animals.forEach((a,i)=>{
  const e=group($('selector'),{role:'button',tabindex:0,'aria-label':a.label});
  tr(e,46+i*91,46);
  const back=oval(e,0,0,41,41,'url(#card)','#ecd6bd',3);back.setAttribute('filter','url(#nearShadow)');
  const model=makeHead(e,i);
  tr(model.g,0,[14,3,10,6][i],0,[.375,.40,.39,.418][i]);
  const mark=group(e);
  oval(mark,29,29,12,12,'#80b787','#fffdf4',2.5);
  path(mark,'M23 29L28 34L35 25','none','#fff',3.6);
  portraits.push({e,back,mark});
  press(e,()=>{select(i);chirp();wiggle=0});
 });
 {
  const e=group($('modes'),{id:'diffPlaque',role:'button',tabindex:0,'aria-label':'目前難度'+levels[level].label+'，點一下選擇難度'});
  tr(e,165.5,42.5);
  node('rect',{x:-80,y:-41,width:160,height:82,fill:'transparent'},e);
  const bg=node('rect',{x:-78,y:-35,width:156,height:70,rx:35,fill:'url(#card)',filter:'url(#nearShadow)'},e);
  const label=node('text',{y:12,'font-size':33},e);label.textContent=levels[level].label;
  pills.push({e,bg,label});
  press(e,()=>window.KPBDiffPicker?.open());
 }
}
function select(i){
 chosen=i;$('actor').replaceChildren();actor=createAnimal(i,$('actor'));$('animal').setAttribute('aria-label',animals[i].label);
 portraits.forEach(({e,back,mark},j)=>{
  e.setAttribute('aria-pressed',i===j);show(mark,i===j);back.setAttribute('stroke',i===j?'#eb9b78':'#e9d1b6');
  back.setAttribute('stroke-width',i===j?5:3);back.setAttribute('fill',i===j?'#ffe4c8':'url(#card)');
 });
 pose();
}
function setDifficulty(i){
 level=i;
 const name=levels[level].label;
 pills.forEach(({e,label})=>{
  e.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
  label.textContent=name;
 });
 window.KPBDiffPicker?.refresh();
 if(phase!==WIN&&!returning)enter(WALK,false);
}
function cue(){
 let text,icon,face,lip;
 if(phase===WIN){text='再走一次';icon='walkIcon';face='#ffe18d';lip='#e7ad56'}
 else if(phase===LOOK){
  text=caught?'休息一下':down!==null?'快放手':'保持不動';icon='stopIcon';face='#bce3f5';lip='#7fb3cc';
 }else if(phase===WARN){text=down===null?'保持不動':'準備放手';icon='warningIcon';face='#ffe399';lip='#e8b557'}
 else {text=down===null?'按住前進':'前進中';icon='walkIcon';face='url(#peach)';lip='#df8e74'}
 if(lastCue!==phase+text){
  lastCue=phase+text;$('goText').textContent=text;$('go').setAttribute('aria-label',text);
  $('goFace').setAttribute('fill',face);$('goFace').setAttribute('stroke',lip);$('goLip').setAttribute('fill',lip);
  $('goGlyph').setAttribute('href','#'+icon);$('status').textContent=text;
 }
 tr($('goMove'),0,down===null?0:5,0,down===null?1:.965);
}
function enter(s,fx=true){
 phase=s;elapsed=0;limit=duration(phase,level);caught=false;gracePassed=false;callAge=0;
 if(s===WALK&&fx)chirp();
 if(s===WARN&&fx){chime(783.99);tone(1000,1440,300,.036,.25)}
 if(s===WIN){
  down=null;playing=true;wiggle=4;
  [523.25,587.33,659.25,783.99,880,1046.5].forEach((f,i)=>chime(f,i*.115));
  glitter(1250,529,18);
  for(let i=0;i<58;i++)bit('petal',rand(35,1580),rand(85,402),rand(-100,40),rand(55,170),rand(1.4,2.58),rand(.26,.59),mood[i%4]);
 }
 show($('banner'),s===WIN);cue();
}
function restart(finished=false){
 const from=shown;progress=0;playing=false;down=null;steps=.16;walkBlend=0;wiggle=4;retreatAge=2;beforeRetreat=0;
 returning=from>1?{from,age:0,finished}:null;
 clearBits();cancelHold();enter(WALK,false);
 if(!returning)shown=0;
}
function catchMove(){
 if(caught)return;
 caught=true;beforeRetreat=progress;progress=retreat(progress);retreatAge=0;wiggle=4;
 knock();cue();
}
function walking(){return playing&&down!==null&&(phase===WALK||phase===WARN)&&!returning}
function update(dt){
 clock+=dt;wiggle+=dt;baby+=dt;retreatAge+=dt;
 const moving=walking();
 if(returning){
  returning.age+=dt;
  const q=returning.age/(returning.finished?.44:.55);
  if(returning.finished)shown=q<.5?returning.from:0;
  else shown=returning.from*(1-ease(q));
  if(q>=1){returning=null;shown=0}
 }else if(playing){
  elapsed+=dt;callAge+=dt;
  if(moving){
   const before=steps;steps+=dt*animals[chosen].tempo;
   progress=clamp(progress+SPEED*dt,0,len);
   if(Math.floor(before*2)!==Math.floor(steps*2)){
    tone(189+Math.floor(steps*2)%2*32,74,113,.061,0,'triangle',490);
    const x=X0+progress;
    for(let i=0;i<3;i++)bit('dust',x-36,road(x)-6,rand(-80,-20),rand(-63,-27),rand(.32,.6),rand(6,12),'#fff9e8');
   }
  }
  if(phase===WALK&&callAge>=1.86&&limit-elapsed>.4){callAge=0;chirp()}
  if(phase===LOOK&&elapsed>=GRACE){
   if(down!==null&&!caught)catchMove();
   if(!gracePassed&&!caught)tone(732,910,95,.034);
   gracePassed=true;
  }
  if(phase!==WIN&&progress>=len)enter(WIN);
  else if(elapsed>=limit){
   if(phase===WIN)restart(true);
   else enter(normalNext[phase]);
  }
  if(!returning)shown=retreatAge<.68?beforeRetreat+(progress-beforeRetreat)*ease(retreatAge/.68):progress;
 }
 walkBlend+=(Number(moving)-walkBlend)*(1-Math.exp(-dt*19));
 tickBits(dt);
}
function pose(){
 if(!actor)return;
 const i=chosen,a=actor,bunny=i===0,bear=i===1,fox=i===2,peng=i===3;
 const caughtNow=caught&&phase===LOOK,frozen=phase===LOOK&&!caughtNow,win=phase===WIN;
 const egg=wiggle<1.04&&!caughtNow&&!win?sin(PI*wiggle/1.04):0;
 const move=frozen||caughtNow?0:walkBlend,u=steps*TAU,s=sin(u),hop=Math.abs(s),bounce=Math.abs(sin(elapsed*8.5));
 const sh=sin(clock*3.2),blush=caughtNow?1:.72,back=caughtNow?Math.min(1,retreatAge*6):0;
 let h=move*(bunny?27*hop:fox?13*hop:7*hop),tilt=move*(bunny?5:fox?3:s*(bear?7:9)),sy=1+move*(bunny?.1:.027)*(hop-.5);
 let sw=1,scale=animals[i].size;
 if(!movingOrHeld()&&!frozen&&!caughtNow&&!win){sy+=.009*sh;tilt+=.7*sh}
 if(frozen){h=bunny?13:fox?6:0;sy=bear?1.015:1;tilt=0}
 if(caughtNow){h=bear?Math.abs(sin(retreatAge*10))*9*(1-ease(retreatAge)):0;tilt=-9*back;sy=1-.06*back}
 if(win){
  h=(bunny?74:peng?57:fox?27:17)*bounce;tilt=sin(elapsed*13)*(bear?12:6);sy=1+.06*(bounce-.5);
  if(fox){sw=cos(elapsed*TAU*1.39);if(Math.abs(sw)<.1)sw=sw<0?-.1:.1}
 }
 if(peng)h+=egg*Math.abs(sin(wiggle*8))*20;
 if(returning&&returning.finished)scale*=Math.max(.01,Math.abs(1-2*clamp(returning.age/.44)));
 const x=X0+shown;
 tr($('animal'),x,road(x));tr($('floorShadow'),0,1,0,scale*(1-h/195),scale);
 const tap=win&&elapsed<.38?sin(PI*elapsed/.38):0;
 tr(a.g,26*tap,-h,tilt,scale*sw*(2-sy),scale*sy);
 tr(a.body,0,0,0,frozen&&peng?1.11:1,1);
 const headY=peng?-153:bear?-159:fox?-160:-163;
 let headAngle=(bunny?-7:fox?-4:-3)+egg*(peng?22:3);
 if(caughtNow)headAngle+=bear?13:8;
 if(win)headAngle+=sin(elapsed*13)*7;
 tr(a.head.g,3,headY,headAngle);
 tr(a.head.face,11+(bunny&&egg?1.5*sin(wiggle*39):0),0);
 tr(a.head.nose,0,bunny?egg*3*sin(42*wiggle):0,0,1+.2*egg);
 const blink=clock%4.8>4.64&&!frozen&&!win;
 for(let j=0;j<2;j++){
  const side=j===0?-1:1;
  const closed=win||blink||(caughtNow&&!fox)||(fox&&j===1&&egg>.1)||(bear&&egg>.18);
  show(a.head.eyes[j],!closed);show(a.head.eyesClosed[j],closed);
  a.head.blush[j].setAttribute('opacity',blush);
  tr(a.head.eyes[j],bunny?-side*egg*17:0,0,0,frozen&&fox?1.11:1);
  let ea=bunny?(-17+side*11-23*move*hop):0;
  if(bunny&&frozen)ea=j===0?-40:6;
  if(bunny&&caughtNow)ea=side*(65+10*sin(retreatAge*7))*back;
  if(bunny&&win)ea=side*18+sin(elapsed*23+j)*31;
  if(fox)ea=side*(egg*16*sin(wiggle*29)+(frozen?-6:0));
  pivot(a.head.ears[j],side*(fox?46:22),-43,ea);
  const still=bunny&&frozen?1:0;
  const stride=move*s+(frozen?still:0);
  const stepAngle=side===1?-21:15;
  const shift=(bunny?12:8)*move;
  tr(a.feet[j],side*shift-5*stride,-Math.max(0,side*stride)*9+move*4,bunny?stepAngle*stride:side*(stride*17-(frozen&&fox?17:0)));
  let px=side*(peng?49:42),py=peng?-103:-104;
  let pa=(peng?0:side*13)+s*move*(bear?54:28);
  if(!movingOrHeld()&&!frozen&&!caughtNow&&!win)pa=side*(j===0?5:-43);
  if(frozen)pa=peng?side*19:bear?-side*27:fox?-side*3:(j===0?-17:-46);
  if(caughtNow){
   if(bunny||peng){px=side*34+8;py=peng?-124:-135;pa=-side*(peng?165:157)}
   if(bear&&j===1){px=61;py=-139;pa=-130+11*sin(retreatAge*21)}
   if(fox)pa=side*62;
  }
  if(win)pa=-side*(peng?76+35*sin(elapsed*27):bear?94+14*sin(elapsed*18):86+20*cos(elapsed*12));
  if(win&&j===1&&tap>0){pa=-22;px+=12*tap}
  if(bear&&egg>.02){px=side*27+9*sin(wiggle*18);py=-89+3*cos(wiggle*14);pa=side*121}
  tr(a.paws[j],px,py,pa);
 }
 show(a.head.laugh,(win||egg>.28||bear&&caughtNow)&&!peng);
 show(a.puff,bear&&frozen);
 show(a.veil,fox&&caughtNow);show(a.tail,!(fox&&caughtNow));
 pivot(a.tail,-39,-45,fox?(frozen?24:win?28*sin(elapsed*15):move*22*sin(u)+4*sh):move*10*s);
}
function movingOrHeld(){return walking()||walkBlend>.1}

function scenery(dt){
 const danger=phase===WARN,looking=phase===LOOK,win=phase===WIN;
 const motion=reduced?.3:1;
 for(const c of clouds){
  c.bump+=dt;
  const k=clamp(c.bump/1.33),n=sin(k*PI);
  tr(c.el,c.x+motion*35*sin(clock*.091+c.i*2)+n*68,c.y+motion*7*cos(clock*.51+c.i)-n*15,-n*6,c.z);
 }
 const puff=danger?sin(elapsed*12):0;
 pivot($('crown'),1330,491,danger?motion*(1.3*sin(23*elapsed)+puff*.7):win?sin(elapsed*8)*1.4:motion*.48*sin(clock*1.4));
 const visible=looking||win;
 const turn=visible?ease(elapsed/.25):playing&&phase===WALK?1-ease(elapsed/.20):0;
 show($('treeFace'),turn>.001);
 tr($('treeFace'),1312-(1-turn)*78,389,0,turn||.001,1);
 show($('treeHappy'),win);show($('treeEyes'),!win);
 show($('sun'),!visible&&(!playing||danger));
 show($('greenLight'),playing&&phase===WALK&&turn<.45);
 if(!visible){
  const pulse=danger?.99+.13*puff:!playing?.92+.04*sin(clock*3.4):.5;
  tr($('sun'),1225,391,0,pulse);
  $('sun').setAttribute('opacity',!playing||danger?1:.55);
  $('rays').setAttribute('opacity',danger?.83+.16*puff:!playing?.62:.15);
  tr($('rays'),0,0,clock*motion*(danger?29:5));
 }
 show($('blooms'),win);
 if(win){
  flowers.forEach(({el,x,y,z},i)=>{
   const k=clamp((elapsed-i*.035)/.34);
   tr(el,x,y,k*84+i*64,z*(ease(k)+.24*sin(k*PI)+.04*sin(elapsed*8+i)*k));
  });
 }
 const frozen=looking,beat=sin(clock*13);
 const signal=danger?1.14:1;
 tr($('bird'),0,win?-Math.abs(beat)*21:danger?-4:frozen?0:motion*(sin(clock*4)-1)*1.3,win?beat*12:danger?-5:0,signal);
 pivot($('birdWing'),-14,-27,frozen?126:danger?-28:win?beat*53:motion*beat*21);
 pivot($('farWing'),18,-24,frozen?49:danger?-16:motion*-beat*22);
 show($('birdNotes'),!frozen&&(danger||beat>-.38||!playing));
 $('birdEye').setAttribute('d',frozen?'M8-45v2':danger?'M7-47v4':'M4-43Q7-51 12-44');
 show($('chick'),baby<1.35);
 if(baby<1.35)tr($('chick'),0,0,7*sin(12*baby),1,Math.max(.01,Math.min(ease(baby/.2),ease((1.35-baby)/.23))));
}
function cancelHold(){
 hold=null;$('resetRing').setAttribute('stroke-dashoffset',CIRC);
}
function checkHold(t){
 if(!hold)return;
 const q=clamp((t-hold.at)/HOLD);
 $('resetRing').setAttribute('stroke-dashoffset',CIRC*(1-q));
 if(q>=1){restart();chime(523.25)}
}
function beginReset(id){
 if(hold||down!==null)return;
 hold={at:performance.now(),id};
}
function endReset(id){
 if(!hold||hold.id!==id)return;
 checkHold(performance.now());cancelHold();
}
function press(el,fn){
 el.addEventListener('click',ev=>{ev.stopPropagation();fn()});
 el.addEventListener('keydown',ev=>{
  if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();if(!ev.repeat){unlock();fn()}}
 });
}
function walkStart(id){
 if(hold||down!==null)return;
 if(phase===WIN){restart(true);return}
 if(returning){returning=null;progress=shown=0}
 if(!playing){playing=true;chirp();wiggle=4}
 down=id;cue();
 if(phase===LOOK&&elapsed>=GRACE)catchMove();
}
function walkEnd(id){
 if(down===id){down=null;cue()}
}
function wire(){
 const reset=$('reset'),go=$('go');
 reset.addEventListener('pointerdown',e=>{
  if(e.button!==0||hold||down!==null)return;
  e.preventDefault();beginReset(e.pointerId);reset.setPointerCapture(e.pointerId);
 });
 reset.addEventListener('pointermove',e=>{
  if(!hold||hold.id!==e.pointerId)return;
  const b=reset.getBoundingClientRect();
  if(Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>b.width*.56)cancelHold();
 });
 reset.addEventListener('pointerup',e=>endReset(e.pointerId));
 for(const k of ['lostpointercapture','pointercancel'])reset.addEventListener(k,e=>{if(hold&&hold.id===e.pointerId)cancelHold()});
 reset.addEventListener('keydown',e=>{
  if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat){unlock();beginReset('key')}}
 });
 reset.addEventListener('keyup',e=>{if(['Enter',' '].includes(e.key))endReset('key')});
 reset.addEventListener('blur',()=>{if(hold&&hold.id==='key')cancelHold()});
 for(const stage of [$('meadow'),go]){
  stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||down!==null||hold)return;
   const special=e.target.closest('[role="button"]');
   if(phase===WIN){e.preventDefault();restart(true);return}
   if(special&&special!==go){
    if(special===$('animal')){
     if(phase===LOOK){e.preventDefault();tapAnimal();return}
    }else return;
   }
   e.preventDefault();stage.setPointerCapture(e.pointerId);walkStart(e.pointerId);
  });
  for(const k of ['pointerup','lostpointercapture','pointercancel'])stage.addEventListener(k,e=>walkEnd(e.pointerId));
 }
 $('animal').addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();unlock();tapAnimal()}});
 press($('banner'),()=>restart(true));
 press($('nest'),()=>{baby=0;chirp(true)});
 clouds.forEach(c=>press(c.el,()=>{c.bump=0;breeze()}));
 press($('volume'),()=>{
  soundOn=!soundOn;$('volume').setAttribute('aria-pressed',soundOn);
  show($('cross'),!soundOn);show($('soundWaves'),soundOn);if(soundOn)chirp();
 });
 window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if((e.key===' '||e.key==='ArrowRight'||e.key==='Enter'&&e.target===go)&&
   (e.target===go||!e.target.closest('[role="button"]')||e.key==='ArrowRight')){
   e.preventDefault();unlock();walkStart('key');
  }
 });
 window.addEventListener('keyup',e=>{if([' ','ArrowRight','Enter'].includes(e.key))walkEnd('key')});
 const blur=()=>{walkEnd(down);cancelHold();last=null};
 window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur);
 game.addEventListener('contextmenu',e=>e.preventDefault());
}
function layout(){
 const b=game.getBoundingClientRect();
 if(!b.width||!b.height)return;
 const ar=b.width/b.height;
 let w=Math.max(1600,900*ar),h=w/ar;
 if(ar>2.16){w=1944;h=900}
 const compact=ar<1.19;
 if(compact){w=1520;h=Math.min(w/ar,3700)}
 const left=(1600-w)/2,extra=h-900,top=-extra*(compact?.63:.53),bottom=top+h;
 tr($('shrubs'),0,bottom-900);
 tr($('frontPlants'),0,Math.min(46,extra*.18));
 tr($('tallDecor'),0,bottom-900);
 show($('tallDecor'),bottom>1010);
 show($('tip'),compact&&h>2450);
 tr($('tip'),800,top+640,0,1.12);
 game.setAttribute('viewBox',[left,top,w,h].join(' '));
 if(compact){
  const k=clamp((h-1277)/1000);
  tr($('brand'),100,top+54,0,1.25+k*.4);
  tr($('guide'),740+k*172,top+132+38*k,0,1.34+k*.36);
  tr($('reset'),1398-k*42,top+148+k*36,0,1.38+k*.39);
  tr($('selector'),104,top+259+72*k,0,1.68+.19*k);
  tr($('levels'),840,top+291+53*k,0,1.85+.1*k);
  tr($('go'),800,bottom-156-k*69,0,1.69+k*.67);
  tr($('volume'),1405,bottom-145-k*49,0,1.42+.53*k);
  tr($('banner'),790,Math.min(188,top+805),0,1.36);
  clouds[0].y=268-extra*.27;clouds[1].y=306-extra*.21;clouds[2].y=432;clouds[3].y=468;
 }else{
  const x=Math.max(left+48,-56),edge=1600-x;
  tr($('brand'),x,top+52);
  tr($('guide'),x+514,top+115);
  tr($('reset'),edge-83,top+114);
  tr($('levels'),edge-526,top+71);
  tr($('selector'),edge-914,top+67);
  tr($('go'),800,Math.min(1040,bottom-94),0,1+Math.min(.21,extra/1300));
  tr($('volume'),edge-45,bottom-69);
  tr($('banner'),788,top+309+extra*.16);
  clouds[0].y=323-extra*.22;clouds[1].y=296-extra*.36;clouds[2].y=498-extra*.13;clouds[3].y=461-extra*.18;
 }
}
function frame(t){
 const dt=last===null?0:clamp((t-last)*.001,0,.06);last=t;
 checkHold(t);update(dt);pose();scenery(dt);requestAnimationFrame(frame);
}
window.SELF_CHECK=()=>{
 const checks=[];
 function check(name,ok,detail){checks.push({name,passed:Boolean(ok),detail:String(detail)})}
 check('state_machine_valid',states.length===4&&states.includes(phase)&&normalNext[WALK]===WARN&&normalNext[WARN]===LOOK&&normalNext[LOOK]===WALK&&normalNext[WIN]===WALK&&levels.every((l,i)=>states.every(s=>duration(s,i,.5)>0))&&GRACE===.25&&CELEBRATE===2.5,phase);
 const offset=Number($('resetRing').getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',HOLD===800&&Number($('resetRing').getAttribute('stroke-dasharray'))===CIRC&&(hold?offset>=0&&offset<=CIRC:offset===CIRC),offset+' / '+CIRC);
 check('no_harsh_penalty_clamp',retreat(1)===0&&retreat(0)===0&&retreat(len/2)>0&&retreat(len/2)===len/2-2*STEP,retreat(len/2));
 const sample=group(null);
 const renders=animals.map((a,i)=>{sample.replaceChildren();return createAnimal(i,sample).g.getAttribute('data-kind')});
 check('characters_available',renders.join(',')==='bunny,bear,fox,penguin'&&portraits.length===4&&$('actor').firstElementChild.getAttribute('data-kind')===animals[chosen].key,renders.join(' / '));
 const external=[...document.querySelectorAll('img,script,link,image,use')].filter(el=>/^(https?:)?\/\//i.test(el.getAttribute('src')||el.getAttribute('href')||''));
 const emoji=/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u.test(document.documentElement.outerHTML);
 check('zero_emoji_and_external_refs',!external.length&&!emoji,'外部資源 '+external.length);
 check('audio_unlock_ready',typeof unlock==='function'&&audioBound&&(!audioCtx||typeof audioCtx.resume==='function'),audioCtx?audioCtx.state:'等待第一次觸碰');
 return {passed:checks.every(c=>c.passed),checks};
};
const audioBound=bindAudio();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[level],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===level)return;store.set('diff',key);setDifficulty(i);chime(660)}});
landscape();buildUI();select(0);setDifficulty(readDiff());wire();cancelHold();layout();scenery(0);
window.addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(game);
requestAnimationFrame(frame);
})();
