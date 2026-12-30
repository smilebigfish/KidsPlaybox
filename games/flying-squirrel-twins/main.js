'use strict';
(()=>{
// 三種設定共用同一組移動規則，位置以列優先的格子編號表示。
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('flying-squirrel-twins');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
const modes=[
 {name:'簡單',cols:3,rocks:2,mirror:false,min:3,max:6},
 {name:'普通',cols:3,rocks:2,mirror:true,min:4,max:9},
 {name:'困難',cols:4,rocks:3,mirror:true,min:6,max:12}
];
const dr=[-1,0,1,0],dc=[0,1,0,-1];
function board(cfg){
 const pool=Array.from({length:cfg.cols*3},(_,i)=>i);
 const take=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
 return [take(),take(),...Array.from({length:cfg.rocks},take)];
}
function makePuzzle(mode,L,R){
 const cfg=modes[mode],c=cfg.cols,n=c*3;
 function build(a,mirror){
  const steps=new Uint8Array(n*4), rocks=a.slice(2);
  for(let i=0;i<n;i++)for(let d=0;d<4;d++){
   const y=Math.floor(i/c)+dr[d],x=i%c+(mirror?-dc[d]:dc[d]);
   const k=y*c+x;
   steps[i*4+d]=y<0||y>2||x<0||x>=c||rocks.includes(k)?i:k;
  }
  return steps;
 }
 const left=build(L,false),right=build(R,cfg.mirror);
 const next=new Uint8Array(n*n*4);
 for(let l=0;l<n;l++)for(let r=0;r<n;r++)for(let d=0;d<4;d++)
  next[(l*n+r)*4+d]=left[l*4+d]*n+right[r*4+d];
 return {cfg,mode,L,R,n,next,start:L[0]*n+R[0],goal:L[1]*n+R[1]};
}
function split(p,s){return [Math.floor(s/p.n),s%p.n]}
function offset(p,a,b){return a!==b&&(a%p.n===b%p.n||Math.floor(a/p.n)===Math.floor(b/p.n))}
// 在雙飛鼠的聯合狀態空間做廣度優先搜尋。每條邊都表示一次有效操作。
function solve(p,start=p.start){
 const prev=new Int16Array(p.n*p.n).fill(-1),via=new Uint8Array(prev.length),q=[start];
 prev[start]=start;
 for(let j=0;j<q.length;j++){
  const s=q[j];
  if(s===p.goal){
   const path=[];let bump=false;
   for(let k=s;k!==start;k=prev[k]){
    path.push(via[k]);bump=bump||offset(p,prev[k],k);
   }
   return {path:path.reverse(),bump};
  }
  for(let d=0;d<4;d++){
   const t=p.next[s*4+d];
   if(prev[t]!==-1)continue;
   prev[t]=s;via[t]=d;q.push(t);
  }
 }
 return null;
}
// 排除走錯之後必須重置的局面，確保每一個提示都可以從當前位置直接帶回家。
function safeFromDetours(p){
 const back=Array.from({length:p.n*p.n},()=>[]),seen=new Set([p.start]);
 for(const s of seen){
  if(s===p.goal)continue;
  for(let d=0;d<4;d++){
   const t=p.next[s*4+d];
   if(t!==s){back[t].push(s);seen.add(t)}
  }
 }
 const good=new Set([p.goal]);
 for(const s of good)for(const t of back[s])good.add(t);
 return seen.size===good.size;
}
function accept(p){
 const sol=solve(p);
 if(!sol||!sol.bump||sol.path.length<p.cfg.min||sol.path.length>p.cfg.max||!safeFromDetours(p))return false;
 p.optSteps=sol.path.length;
 return true;
}
const reserve=[
 [[0,4,8,6],[0,3,2,8]],
 [[6,5,3,8],[7,5,4,0]],
 [[11,0,3,10,9],[10,9,11,3,5]]
];
function generate(mode,old){
 const cfg=modes[mode];
 for(let i=0;i<300;i++){
  const p=makePuzzle(mode,board(cfg),board(cfg));
  if(old&&p.mode===old.mode&&p.start===old.start&&p.goal===old.goal)continue;
  if(accept(p))return p;
 }
 const p=makePuzzle(mode,...reserve[mode]);
 if(accept(p))return p;
 throw Error('備用題目無解');
}
const $=id=>document.getElementById(id),svg=$('game'),NS=svg.namespaceURI;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function node(tag,attrs={},parent){
 const el=document.createElementNS(NS,tag);
 for(let [key,val] of Object.entries(attrs))el.setAttribute(key,val);
 if(parent)parent.append(el);
 return el;
}
function use(id,transform,parent,props={}){return node('use',{href:'#'+id,transform,...props},parent)}
function animate(el,frames,ms,delay=0,easing='ease-out'){
 if(el.animate&&!reduced.matches)return el.animate(frames,{duration:ms,easing,delay});
}
function show(el,on){el.setAttribute('display',on?'inline':'none')}
function put(el,x,y){el.setAttribute('transform','translate('+x+' '+y+')')}
let soundOn=true,ctx,noise;
function unlock(){
 if(!soundOn)return;
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.16),ctx.sampleRate);
   const a=noise.getChannelData(0);
   for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
function tone(freq,dur,volume,delay=0,end=freq){
 if(!ctx||!soundOn)return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.009);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.01);
}
function hop(){
 if(!ctx||!soundOn)return;
 const t=ctx.currentTime,s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();
 s.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(660,t);f.frequency.exponentialRampToValueAtTime(1670,t+.14);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.081,t+.055);g.gain.linearRampToValueAtTime(0,t+.15);
 s.connect(f).connect(g).connect(ctx.destination);s.start();tone(390,.15,.043,0,660);
}
function knock(t=0){tone(313,.106,.085,t,162);tone(742,.068,.041,t,498)}
function bell(f,t=0){tone(f,.61,.088,t);tone(2.005*f,.25,.019,t)}
function chime(notes,interval=.1){notes.forEach((f,i)=>bell(f,i*interval))}
const palettes=[['#b7e2d7','#7ac2b3','#468b86'],['#c5e3f2','#93bfd6','#507f9a'],['#ffdf94','#edbc60','#b48132'],['#fac0aa','#ea9679','#b4614c']];
const dirNames=['上','右','下','左'];
const keys=palettes.map(([bg,line,ink],i)=>{
 const btn=node('g',{id:'key'+i,transform:'translate('+77*dc[i]+' '+77*dr[i]+')',class:'btn',role:'button',tabindex:0,'aria-label':'向'+dirNames[i]},$('pad'));
 node('rect',{x:-48,y:-48,width:96,height:96,rx:20,fill:'transparent'},btn);
 const halo=node('g',{class:'halo',fill:'none',stroke:'#ffb946'},btn);
 node('circle',{r:43,'stroke-width':12,opacity:'.25'},halo);
 node('circle',{r:42,'stroke-width':4},halo);
 const face=node('g',{class:'presser'},btn);
 node('rect',{x:-33,y:-31,width:66,height:66,rx:14,fill:line},face);
 node('rect',{x:-32,y:-33,width:64,height:64,rx:13,fill:bg,stroke:line,'stroke-width':2.8,class:'face'},face);
 use('arrow','translate(0 -1) rotate('+90*i+')',face,{stroke:ink});
 return btn;
});
const center=[492,1002],middle=410,circ=2*Math.PI*62;
let p,state,moves,history,cell,pitch,avatars,won=false,hintTimer,round=0;
function pos(i,k){
 return [center[i]+(k%p.cfg.cols-(p.cfg.cols-1)/2)*pitch,middle+(Math.floor(k/p.cfg.cols)-1)*pitch];
}
function draw(){
 const cfg=p.cfg,c=cfg.cols;
 center[0]=c===4?451:492;center[1]=c===4?1043:1002;
 cell=c===3?120:108;pitch=cell+(c===3?13:11);
 const w=pitch*(c-1)+cell+32,h=pitch*2+cell+32;
 $('islands').replaceChildren();$('gliders').replaceChildren();
 avatars=[p.L,p.R].map((a,i)=>{
  const g=node('g',{},$('islands'));
  node('rect',{x:center[i]-w/2,y:middle-h/2,width:w,height:h,rx:27,fill:'#fffdf9',filter:'url(#shadow)'},g);
  for(let k=0;k<p.n;k++){
   const [x,y]=pos(i,k),tile=node('g',{transform:'translate('+(x-cell/2)+' '+(y-cell/2)+') scale('+cell/120+')'},g);
   if(a[1]===k)use('home','',tile);
   else if(a.slice(2).includes(k))use('rock','',tile);
   else node('rect',{width:120,height:120,rx:16,fill:(k%c+Math.floor(k/c)+i)%2?'#f8f1e4':'#ddebe6'},tile);
  }
  const wrap=node('g',{id:'glider'+i,color:i?'#eb8b78':'#4fa8a8'},$('gliders'));
  const motion=node('g',{},wrap);
  const avatar=node('g',{},motion);
  use('twin','translate(-60 -60)',avatar);
  return {wrap,motion,avatar};
 });
 $('difficulty').textContent=cfg.name;
 $('diffPlaque').setAttribute('aria-label','目前難度'+cfg.name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
 $('rule').textContent=cfg.mirror?'鏡像':'同向';
 $('rule').setAttribute('fill',cfg.mirror?'#9c503a':'#407469');
 $('syncBg').setAttribute('fill',cfg.mirror?'#ffe3cb':'#d7ede0');
 $('pairArrows').setAttribute('stroke',cfg.mirror?'#d87951':'#4e9682');
 $('arrA').setAttribute('transform',cfg.mirror?'translate(-14 -14) rotate(-90) scale(.68)':'translate(-10 -14) scale(.73)');
 $('arrB').setAttribute('transform',cfg.mirror?'translate(14 -14) rotate(90) scale(.68)':'translate(10 -14) scale(.73)');
}
function speech(n){
 const lines=won?['太棒了！','雙胞胎同時回家囉！']:n?['差一隻囉，','讓兩隻同時進窩！']:p.cfg.mirror?['左右鏡像！','撞石頭可停下來','等夥伴！']:['一次滑動，','兩隻一起回樹窩！'];
 const box=$('speech');box.replaceChildren();
 lines.forEach((s,i)=>node('tspan',{x:0,y:10+(i-(lines.length-1)/2)*(lines.length===3?35:43),'font-size':s.length>=9?25:s.length>=8?28:30},box).textContent=s);
}
function update(){
 const [l,r]=split(p,state),home=[l===p.L[1],r===p.R[1]],n=Number(home[0])+Number(home[1]);
 won=n===2;
 $('count').textContent='已回窩 '+n+' / 2';
 $('filled').replaceChildren();
 home.forEach((inNest,i)=>{
  if(inNest){
   node('circle',{cx:211+48*i,cy:34,r:14,fill:'#84b38c'},$('filled'));
   node('path',{d:'M'+(204+48*i)+' 34l5 5 9-10',stroke:'white','stroke-width':3.4,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},$('filled'));
  }
 });
 speech(n);
 svg.classList.toggle('solved',won);
 $('undo').setAttribute('aria-disabled',!history.length);
 $('hint').setAttribute('aria-disabled',won);
 $('hint').style.opacity=won?.5:1;
 show($('pad'),!won);show($('next'),won);
 $('stars').replaceChildren();
 if(won){
  const score=moves<=p.optSteps?3:moves<=p.optSteps+2?2:1;
  for(let i=0;i<score;i++){
   const slot=node('g',{transform:'translate('+(529+46*i)+' 48)'},$('stars'));
   const star=use('star','',slot);
   animate(star,[{transform:'scale(0)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],420,100+i*145);
  }
 }
}
function bump(i,k,d){
 const [x,y]=pos(i,k),gap=cell/2+3;
 const arc=node('g',{transform:'translate('+(x+gap*dc[d])+' '+(y+gap*dr[d])+') rotate('+90*d+')'},$('fx'));
 const wave='M-29 0 Q-22 9-14 0T1 0T16 0T30 0';
 for(let j=0;j<2;j++)node('path',{d:wave,fill:'none',stroke:j?'#f4a261':'#fff5cb','stroke-width':j?4.5:10,'stroke-linecap':'round'},arc);
 animate(arc,[{opacity:.25},{opacity:1,offset:.2},{opacity:1,offset:.47},{opacity:0}],490);
 setTimeout(()=>arc.remove(),490);
}
function place(before=null,dir=-1){
 const now=split(p,state),last=before===null?now:split(p,before);
 now.forEach((k,i)=>{
  const {wrap,motion,avatar}=avatars[i],goal=(i?p.R:p.L)[1],inNest=k===goal;
  const [x,y]=pos(i,k),[ox,oy]=pos(i,last[i]),s=cell/120*(inNest?.69:1);
  put(wrap,x,y);
  avatar.setAttribute('transform','translate(0 '+(inNest?8:1)+') scale('+(i?-s:s)+' '+s+')');
  motion.getAnimations().forEach(a=>a.cancel());
  if(before===null)return;
  if(last[i]!==k){
   animate(motion,[{transform:'translate('+(ox-x)+'px,'+(oy-y)+'px)'},{transform:'translate('+((ox-x)*.42)+'px,'+((oy-y)*.42-12)+'px) scale(1.04)',offset:.51},{transform:'translateY(0) scale(1)'}],205);
   if(inNest&&!won)bell(784,.1);
  }else if(dir>=0){
   const d=i&&p.cfg.mirror&&dir%2?4-dir:dir;
   const m='translate('+(dc[d]*8)+'px,'+(dr[d]*8)+'px) scale('+(dc[d]?'.86,1.07':'1.07,.86')+')';
   animate(motion,[{transform:'none'},{transform:m},{transform:'rotate('+((i?1:-1)*5)+'deg)'},{transform:'none'}],260);
   bump(i,k,d);
  }
 });
}
function cheer(){
 chime([523.25,659.25,783.99,1046.5],.135);
 avatars.forEach(({motion},i)=>animate(motion,[{transform:'translateY(0)'},{transform:'translateY(-22px) rotate('+(i?6:-6)+'deg)'},{transform:'translateY(0)'},{transform:'translateY(-12px)'},{transform:'translateY(0)'}],760,215,'ease-in-out'));
 if(reduced.matches)return;
 const box=$('celebrate');
 for(let j=0;j<68;j++){
  const x=150+Math.random()*1280,y=-240*Math.random(),size=Math.random()*.6+.45;
  const a=node('g',{transform:'translate('+x+' '+y+')',fill:['#ffc15d','#ef9475','#8dc6aa','#ffcd56','#ffd980'][j%5]},box);
  const bit=j%3?node('rect',{x:-5,y:-10,width:10,height:20,rx:4},a):use('star','',a,{'stroke-width':0});
  const anim=animate(bit,[{transform:'translate(0,-25px) scale('+size+')'},{transform:'translate('+(Math.random()*260-130)+'px,1080px) rotate('+(j%2?600:-540)+'deg) scale('+size+')'}],1650+Math.random()*1200,Math.random()*350,'ease-in');
  if(anim)anim.onfinish=()=>a.remove();else a.remove();
 }
}
function clearHint(){
 clearTimeout(hintTimer);keys.forEach(e=>e.classList.remove('hinted'));$('guide')?.remove();
}
function hint(){
 if(won)return;
 clearHint();
 const d=solve(p,state).path[0];
 keys[d].classList.add('hinted');
 const [x,y]=pos(0,split(p,state)[0]);
 const g=node('g',{id:'guide',transform:'translate('+x+' '+(y-cell*.52-(d===2?21:0))+') rotate('+d*90+')'},$('fx'));
 for(const color of ['#fff9df','#efa22d']){
  const w=color==='#fff9df'?11:5;
  node('path',{d:'M0 26V-17',stroke:color,'stroke-dasharray':'6 9','stroke-linecap':'round','stroke-width':w},g);
  node('polygon',{points:'0,-34 12,-14 -12,-14',fill:color,stroke:color,'stroke-width':w-4,'stroke-linejoin':'round'},g);
 }
 chime([659,988],.085);hintTimer=setTimeout(clearHint,1400);
}
function move(d){
 if(won)return;
 clearHint();
 const old=state,next=p.next[4*old+d];
 const btn=keys[d];btn.classList.add('pressed');clearTimeout(btn.release);btn.release=setTimeout(()=>btn.classList.remove('pressed'),145);
 if(old===next){knock();knock(.1);place(old,d);return}
 history.push({state:old,moves});state=next;moves++;
 if(offset(p,old,state))knock();else hop();
 update();place(old,d);
 if(won)cheer();
}
function undo(){
 if(!history.length)return;
 clearHint();$('celebrate').replaceChildren();$('fx').replaceChildren();
 const old=state;({state,moves}=history.pop());
 update();place(old);chime([784,523],.077);
}
function begin(mode,refresh=true){
 clearHint();$('celebrate').replaceChildren();$('fx').replaceChildren();
 if(refresh)p=generate(mode,p);
 state=p.start;moves=0;history=[];round++;
 if(refresh)draw();
 update();place();
 if(round>1)chime(refresh?[523,659]:[659,494],.08);
}
let finger=null,frame=0,hold=null,progress=0,keyboardReset=false;
function ring(f){
 progress=f;$('ring').setAttribute('stroke-dashoffset',circ*(1-f));$('ring').setAttribute('visibility',f>0?'visible':'hidden');
}
function stopHold(){
 if(hold===null)return;
 hold=null;cancelAnimationFrame(frame);
 const t=performance.now(),start=progress;
 function fade(now){
  const f=Math.max(0,1-(now-t)/145);ring(start*f);
  if(f>0)frame=requestAnimationFrame(fade);
 }
 frame=requestAnimationFrame(fade);
}
function startHold(){
 if(hold!==null)return;
 cancelAnimationFrame(frame);ring(0);hold=performance.now();
 function tick(){
  if(hold===null)return;
  const f=Math.min(1,(performance.now()-hold)/800);ring(f);
  if(f>=1){hold=null;ring(0);begin(p.mode,false);return}
  frame=requestAnimationFrame(tick);
 }
 tick();
}
function activate(id){
 if(id==='undo')undo();
 else if(id==='hint')hint();
 else if(id==='next'&&won)begin(p.mode);
 else if(id==='sound'){
  soundOn=!soundOn;$('sound').setAttribute('aria-pressed',soundOn);
  show($('waves'),soundOn);show($('quiet'),!soundOn);
  if(soundOn){unlock();bell(660)}
 }
 else if(id.startsWith('key'))move(+id[3]);
 else if(id==='diffPlaque')window.KPBDiffPicker?.open();
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
function target(e){return e.closest?.('.btn')||null}
svg.addEventListener('pointerdown',e=>{
 if(e.button!==0||finger||keyboardReset)return;
 e.preventDefault();unlock();
 const btn=target(e.target);
 finger={id:e.pointerId,btn,pt:point(e)};
 svg.setPointerCapture(e.pointerId);
 btn?.classList.add('pressed');
 if(btn===$('reset'))startHold();
});
svg.addEventListener('pointermove',e=>{
 if(finger?.id!==e.pointerId||finger.btn!==$('reset'))return;
 const pt=point(e);
 if(Math.hypot(pt.x-1468,pt.y-104)>78)stopHold();
});
function release(){
 finger?.btn?.classList.remove('pressed');
 finger=null;stopHold();
}
svg.addEventListener('pointerup',e=>{
 if(finger?.id!==e.pointerId)return;
 const {btn,pt}=finger;
 if(btn===$('reset')&&hold!==null&&performance.now()-hold>=800){
  cancelAnimationFrame(frame);hold=null;ring(0);begin(p.mode,false);
 }
 release();
 if(btn){
  if(target(document.elementFromPoint(e.clientX,e.clientY))===btn)activate(btn.id);
  return;
 }
 const to=point(e),x=to.x-pt.x,y=to.y-pt.y;
 if(Math.max(Math.abs(x),Math.abs(y))>=Math.max(24,12/svg.getScreenCTM().a))move(Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0));
});
for(const ev of ['pointercancel','lostpointercapture'])svg.addEventListener(ev,e=>{if(finger?.id===e.pointerId)release()});
function cancelInput(){keyboardReset=false;release()}
window.addEventListener('blur',cancelInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('click',e=>{if(e.detail===0&&target(e.target)){unlock();activate(target(e.target).id)}});
const dirs=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||finger)return;
 const d=dirs.indexOf(e.key),btn=target(e.target);
 const press=e.key==='Enter'||e.key===' ';
 if(d<0&&!press&&!['z','Z','?','h','H','Backspace'].includes(e.key))return;
 e.preventDefault();
 if(e.repeat||keyboardReset)return;
 unlock();
 if(d>=0)move(d);
 else if(press){
  if(btn===$('reset')){keyboardReset=true;startHold()}
  else if(btn)activate(btn.id);
  else if(won)begin(p.mode);
 }else if(['z','Z','Backspace'].includes(e.key))undo();else hint();
});
window.addEventListener('keyup',e=>{if(keyboardReset&&(e.key==='Enter'||e.key===' ')){keyboardReset=false;stopHold()}});
window.SELF_CHECK=()=>{
 let tested=0;const failures=[];
 for(let m=0;m<3;m++)for(let j=0;j<10;j++){
  tested++;
  try{
   const a=generate(m),b=solve(a),c=m===2?4:3;
   if(!b||!b.bump||a.optSteps!==b.path.length||a.optSteps<[3,4,6][m]||a.optSteps>[6,9,12][m])throw Error('解答或步數');
   if(a.cfg.mirror!==(m!==0)||a.n!==3*c)throw Error('方向或尺寸');
   for(const cells of [a.L,a.R])if(cells.length!==c+1||new Set(cells).size!==cells.length||cells.some(k=>k<0||k>=a.n))throw Error('棋盤配置');
   let s=a.start,blocked=false;
   for(const d of b.path){
    const at=split(a,s),dest=at.map((k,i)=>{
     const y=Math.floor(k/c)+[-1,0,1,0][d],x=k%c+[0,1,0,-1][d]*(i&&m?-1:1);
     return x<0||x>=c||y<0||y>=3||(i?a.R:a.L).slice(2).includes(y*c+x)?k:y*c+x;
    });
    if(dest[0]===at[0]&&dest[1]===at[1])throw Error('無效步');
    if(dest[0]===at[0]||dest[1]===at[1])blocked=true;
    s=a.next[s*4+d];
    if(s!==dest[0]*a.n+dest[1])throw Error('移動方向');
   }
   if(!blocked||s!==a.goal)throw Error('同步回窩');
  }catch(e){failures.push(modes[m].name+' '+(j+1)+' '+e.message)}
 }
 if(hold===null&&(+$('ring').getAttribute('stroke-dashoffset')!==circ||$('ring').getAttribute('visibility')!=='hidden'))failures.push('重置環');
 return {ok:!failures.length,tested,failures};
};
window.KPBDiffPicker?.mount({
 getDiff:()=>DIFFS[p?.mode??readDiff()],
 setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===p?.mode)return;store.set('diff',key);begin(i)}
});
ring(0);begin(readDiff());
})();
