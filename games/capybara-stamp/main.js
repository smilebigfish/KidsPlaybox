'use strict';
const $=id=>document.getElementById(id),game=$('game'),modes=[$('diffPlaque')];
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('capybara-stamp');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=DIFF_NAMES[mode];$('diffLabel').textContent=name;$('diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
const config=[{k:3,preview:4000},{k:4,preview:3000},{k:5,preview:2500}];
const palette=['#6bc4a6','#3b76b8','#eb6355','#f6ca56','#9a86c8','#f2995a'];
const colors=['薄荷綠','藍色','珊瑚紅','黃色','紫色','橘色'];
const shapeLabels=['橫長條','直長條','圓形','方形','三角形','拱門','菱形','轉角','斜長條','四分之一圓','五邊形','六邊形','半圓','十字','梯形','橢圓','平行四邊形','愛心'];
const tau=2*Math.PI,deg=Math.PI/180;
const range=n=>Array.from({length:n},(_,i)=>i);
const seqs=m=>{if(!m.length)return [[]];return m.flatMap((k,i)=>seqs(m.filter((_,j)=>j!==i)).map(a=>[k,...a]))};
const orders=[3,4,5].map(n=>seqs(range(n)));
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
function shuffled(a,r){
 const b=[...a];
 for(let i=b.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
function arc(x,y,rx,ry,start,end,n=24){
 return range(n+1).map(i=>{let t=(start+(end-start)*i/n)*deg;return [x+rx*Math.cos(t),y+ry*Math.sin(t)]})
}
function rounded(w,h,r){
 const x=w/2-r,y=h/2-r;
 return [...arc(x,-y,r,r,-90,0,7),...arc(x,y,r,r,0,90,7),...arc(-x,y,r,r,90,180,7),...arc(-x,-y,r,r,180,270,7)]
}
function smooth(poly,f=.11){
 const result=[];
 poly.forEach(([x,y],i)=>{
  let [a,b]=poly[(i+poly.length-1)%poly.length],[u,v]=poly[(i+1)%poly.length];
  for(let j=0;j<=7;j++){const t=j/7;result.push([x+f*((1-t)**2*(a-x)+t*t*(u-x)),y+f*((1-t)**2*(b-y)+t*t*(v-y))])}
 });
 return result
}
function primitive(id,w,h){
 const x=w/2,y=h/2;
 switch(id){
  case 0:case 1:case 3:case 8:return rounded(w,h,Math.min(w,h)*.15);
  case 2:case 15:return arc(0,0,x,y,0,360,68).slice(0,-1);
  case 4:return smooth([[0,-y],[x,y],[-x,y]],.073);
  case 5:return [...arc(0,0,x,y,180,360),[x,y],[-x,y]];
  case 6:return [[0,-y],[x,0],[0,y],[-x,0]];
  case 7:return smooth([[-x,-y],[-.15*x,-y],[-.15*x,.17*y],[x,.17*y],[x,y],[-x,y]],.07);
  case 9:return [[-x,y],...arc(-x,y,w,h,-90,0,36)];
  case 10:case 11:return smooth(range(id-5).map(i=>[x*Math.sin(tau*i/(id-5)),-y*Math.cos(tau*i/(id-5))]),.055);
  case 12:return arc(0,y,x,h,180,360,40);
  case 13:return smooth([[-.4*x,-y],[.4*x,-y],[.4*x,-.4*y],[x,-.4*y],[x,.4*y],[.4*x,.4*y],[.4*x,y],[-.4*x,y],[-.4*x,.4*y],[-x,.4*y],[-x,-.4*y],[-.4*x,-.4*y]],.08);
  case 14:return smooth([[-.6*x,-y],[.6*x,-y],[x,y],[-x,y]],.055);
  case 16:return smooth([[-.5*x,-y],[x,-y],[.5*x,y],[-x,y]],.08);
  case 17:return range(88).map(i=>{const t=tau*i/88;return [x*Math.sin(t)**3,-y*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.5)/14.5]})
 }
}
function bounds(pts){
 const xx=pts.map(a=>a[0]),yy=pts.map(a=>a[1]),l=Math.min(...xx),r=Math.max(...xx),t=Math.min(...yy),b=Math.max(...yy);
 return {l,r,t,b,x:(l+r)/2,y:(t+b)/2,w:r-l,h:b-t}
}
function path(pts){return 'M'+pts.map(([x,y])=>x.toFixed(4)+' '+y.toFixed(4)).join('L')+'Z'}
function inside(p,x,y){
 let hit=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j];
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function make(id,x,y,w,h,angle,color){
 const c=Math.cos(angle*deg),s=Math.sin(angle*deg);
 const pts=primitive(id,w,h).map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]);
 const box=bounds(pts),cell=new Uint8Array(256),indices=[];
 for(let j=Math.max(0,Math.floor(box.t));j<Math.min(16,box.b);j++)
 for(let i=Math.max(0,Math.floor(box.l));i<Math.min(16,box.r);i++){
  if(inside(pts,i+.5,j+.5)){cell[j*16+i]=1;indices.push(j*16+i)}
 }
 return {id,color,pts,d:path(pts),box,cell,indices}
}
// 沿重疊圖形的外緣接合線段，保留最外圈，不讓內部交線洩漏答案。
function outline(pieces){
 const poly=pieces.map(s=>{
  const p=s.pts;
  return area(p)<0?[...p].reverse():p
 });
 function area(p){return p.reduce((n,[x,y],i)=>{let q=p[(i+1)%p.length];return n+x*q[1]-y*q[0]},0)}
 const key=([x,y])=>Math.round(x*1e6)+','+Math.round(y*1e6),edges=new Map();
 poly.forEach((p,i)=>{
  p.forEach(([x,y],j)=>{
   const b=p[(j+1)%p.length],dx=b[0]-x,dy=b[1]-y,ts=[0,1];
   poly.forEach((other,k)=>{
    if(i===k)return;
    const bb=pieces[k].box;
    if(Math.min(x,b[0])>bb.r||Math.max(x,b[0])<bb.l||Math.min(y,b[1])>bb.b||Math.max(y,b[1])<bb.t)return;
    for(let l=0;l<other.length;l++){
     const [u,v]=other[l],q=other[(l+1)%other.length],ex=q[0]-u,ey=q[1]-v,den=dx*ey-dy*ex;
     if(Math.abs(den)<1e-10)continue;
     const t=((u-x)*ey-(v-y)*ex)/den,a=((u-x)*dy-(v-y)*dx)/den;
     if(t>0&&t<1&&a>=-1e-8&&a<=1+1e-8)ts.push(t)
    }
   });
   ts.sort((a,b)=>a-b);
   const at=t=>[x+dx*t,y+dy*t];
   for(let k=1;k<ts.length;k++){
    const u=ts[k-1],v=ts[k],[mx,my]=at((u+v)/2);
    if(poly.some((o,h)=>h!==i&&inside(o,mx,my)))continue;
    const a=at(u),b=at(v);
    if(key(a)!==key(b))edges.set(key(a),[a,key(b)])
   }
  })
 });
 let largest=[],size=0;
 while(edges.size){
  let first=edges.keys().next().value,cur=first,pts=[];
  do{let e=edges.get(cur);if(!e)break;edges.delete(cur);pts.push(e[0]);cur=e[1]}while(cur!==first);
  const n=Math.abs(area(pts));
  if(cur===first&&n>size){size=n;largest=pts}
 }
 return size>8?path(largest):''
}
function renderCells(stamps,order,buf=new Uint8Array(256)){
 buf.fill(0);
 for(const ix of order){
  const s=stamps[ix];for(const j of s.indices)buf[j]=s.color+1
 }
 return buf
}
function equal(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
function graph(stamps){
 const k=stamps.length,edges=range(k).map(()=>[]),indegree=range(k).fill(0);
 let minimum=256;
 for(let i=0;i<k;i++)for(let j=i+1;j<k;j++){
  let covered=0,visible=0;
  for(const c of stamps[i].indices){
   if(!stamps[j].cell[c])continue;
   covered++;let shown=true;
   for(let z=j+1;z<k;z++)if(stamps[z].cell[c]){shown=false;break}
   if(shown)visible++
  }
  if(covered){edges[i].push(j);indegree[j]++}
  if(j===i+1)minimum=Math.min(visible,minimum)
 }
 const seq=[];let unique=true;
 while(seq.length<k){
  const free=range(k).filter(i=>indegree[i]===0);
  if(!free.length)break;
  if(free.length!==1)unique=false;
  let i=free[0];seq.push(i);indegree[i]=-1;
  for(const v of edges[i])indegree[v]--
 }
 return {edges,seq,dag:seq.length===k,unique:unique&&seq.length===k,minimum}
}
function verify(stamps){
 const n=stamps.length,goal=renderCells(stamps,range(n)),freq=new Uint8Array(7);
 for(const c of goal)freq[c]++;
 const minShown=Math.min(...stamps.map(s=>freq[s.color+1]));
 const bounded=stamps.every(({box:b})=>b.l>=.14&&b.r<=15.86&&b.t>=.14&&b.b<=15.86);
 if(!bounded||minShown<6)return null;
 const g=graph(stamps);
 if(!g.dag||!g.unique||g.minimum<3)return null;
 const work=new Uint8Array(256);
 let matches=0;
 for(const perm of orders[n-3])if(equal(renderCells(stamps,perm,work),goal))matches++;
 if(matches!==1)return null;
 return {g,matches,minShown,goal,signature:Array.from(goal).join('')}
}
function reference(){
 return [make(0,8,11.35,14.34,3.46,0,0),make(1,5.35,8.06,3.61,13.21,0,1),make(2,9.78,7.05,7.23,7.23,0,2),make(6,9.78,7.05,4.58,4.58,0,3)]
}
function candidate(mode,r){
 const n=config[mode].k;
 const pool=mode===0?range(6):mode===1?[0,1,2,3,4,5,6,7,8,9,12,15,17]:range(shapeLabels.length);
 const ids=shuffled(pool,r),inks=shuffled(range(6),r);
 const span=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 const result=[];let last=[8,8],theta=r()*tau,spin=r()>.5?1:-1;
 for(let i=0;i<n;i++){
  const type=ids[i],f=i/(n-1),m=mode===2?.88:mode===1?.97:1.04;
  const len=span(7.3,9.3)*m*(1-f*.34);
  let w=len,h=len,A=0;
  if(type<=1||type===8){
   w=span(11.3,14.2)*(1-f*.21);h=span(3.1,4.15)*m;
   if(type===1)[w,h]=[h,w];
   if(type===8)A=pick([35,-35,45,-45]);
   else if(mode===2)A=pick([-28,-18,0,24,34])
  }else{
   if([4,6,7,9,13,17].includes(type)){w*=1.15;h*=1.15}
   if(type===5){h*=1.12;w*=.92}
   if(type===12||type===15){w*=1.23;h*=.76}
   if(type===7||type===9)A=pick([0,90,180,270]);
   if(mode===2&&type!==2)A+=pick([-25,0,20,30])
  }
  const spread=span(2.42,3.92);let x=8+spread*Math.cos(theta),y=8+spread*Math.sin(theta);
  if(i&&r()<.28){x=last[0]+span(-3.7,3.7);y=last[1]+span(-3.7,3.7)}
  const test=primitive(type,w,h),pc=Math.cos(A*deg),ps=Math.sin(A*deg);
  const b=bounds(test.map(([u,v])=>[pc*u-ps*v,ps*u+pc*v]));
  if(b.w>15.4||b.h>15.4)return null;
  x=clamp(x,.32-b.l,15.68-b.r);y=clamp(y,.32-b.t,15.68-b.b);
  last=[x,y];theta+=span(.7,1.63)*spin;
  const s=make(type,x,y,w,h,A,inks[i]);
  if(i&&s.indices.filter(k=>result[i-1].cell[k]).length<3)return null;
  result.push(s)
 }
 return result
}
function reserve(mode,r){
 const inks=shuffled(range(6),r),d=r()>.5?1:-1;
 return range(mode+3).map(i=>{
  const a=(i*61+115)*deg,t=3.22;
  const x=8+d*Math.cos(a)*t,y=8+Math.sin(a)*t;
  return make(2,x,y,7.36,7.36,0,inks[i])
 })
}
function puzzle(m,r,history,special=false){
 for(let attempt=0;attempt<132;attempt++){
  const stamps=special&&attempt===0?reference():attempt<96?candidate(m,r):reserve(m,r);
  if(!stamps)continue;
  const ok=verify(stamps);if(!ok||history.includes(ok.signature))continue;
  const line=outline(stamps);if(!line)continue;
  const tray=shuffled(range(stamps.length),r);
  if(tray.every((v,i)=>v===i))tray.push(tray.shift());
  if(special&&attempt===0)tray.splice(0,4,2,0,3,1);
  const box=bounds(stamps.flatMap(s=>s.pts));
  history.push(ok.signature);if(history.length>20)history.shift();
  return {stamps,box,line,tray,...ok}
 }
 throw Error('無法產生圖案')
}
// 介面及互動
let mode=readDiff(),board,choices=[],phase='preview',revealed=false,wrongPair=[];
let previewId,compareId,partyId,hold=null;
const recent=[],resetMs=800,ringSize=2*Math.PI*55;
const playingCue=()=>choices.length===0?'誰要最先蓋呢？':choices.length===board.stamps.length-1?'還差一個喔！':'接著蓋哪一個？';
const setCue=text=>$('cue').textContent=text;
const shape=(s,extra='')=>`<path d="${s.d}" fill="${palette[s.color]}" ${extra}/>`;
function fit(box,x,y,w,h){
 const scale=Math.min(w/box.w,h/box.h);
 return {transform:'translate('+x+' '+y+') scale('+scale+') translate('+(-box.x)+' '+(-box.y)+')',scale}
}
function guides(){
 const a=fit(board.box,324.5,579,388,365),b=fit(board.box,915,421,441,408);
 $('goal').setAttribute('transform',a.transform);$('field').setAttribute('transform',b.transform);
 function guide(scale,easy){
  const line=(d,width,dash,gap,c,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${width/scale}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash/scale} ${gap/scale}"/>`;
  return line(board.line,3.4,8.5,8,'#cbbfad','#f8f1e3')+(easy?board.stamps.map(s=>line(s.d,2.5,6,7,'#dcd1be')).join(''):'')
 }
 $('goalGuide').innerHTML=guide(a.scale,mode===0);
 $('outline').innerHTML=guide(b.scale,false);
 $('goalInk').innerHTML=board.stamps.map((s,i)=>shape(s,'id="target'+i+'"')).join('');
}
function drawTray(){
 const n=board.stamps.length,w=n===5?87:106,spacing=n===3?158:n===4?134:108;
 $('tray').innerHTML=board.tray.map((v,j)=>{
  const s=board.stamps[v],x=915+(j-(n-1)/2)*spacing,y=773;
  const tr=fit(s.box,0,0,w*.73,w*.73).transform;
  const h=w/2;
  return `<g class="stamp" id="tile${v}" data-stamp="${v}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${colors[s.color]+shapeLabels[s.id]}印章">
  <rect x="${-h-14}" y="${-h-14}" width="${w+28}" height="${w+28}" fill="transparent"/>
  <g class="mark"><rect x="${-h}" y="${-h}" width="${w}" height="${w}" rx="18" fill="none" stroke="#ffb22a" stroke-width="15" filter="url(#glow)"/></g>
  <rect class="tile" x="${-h}" y="${-h}" width="${w}" height="${w}" rx="18"/>
  <g class="art" transform="${tr}">${shape(s)}</g>
  <g class="badge" transform="translate(${h-9} ${-h+8})"><circle r="18" fill="#fffaf0" stroke="#cdbda7" stroke-width="3"/><text font-size="22" y="8" style="fill:#886a4e"></text></g></g>`
 }).join('')
}
function update(last=-1){
 const n=board.stamps.length;
 $('ink').innerHTML=choices.map(i=>shape(board.stamps[i],'id="placed'+i+'" class="'+(last===i?'inkPop':'')+'"')).join('');
 for(let i=0;i<n;i++){
  const tile=$('tile'+i),at=choices.indexOf(i);
  tile.classList.toggle('used',at!==-1);tile.classList.remove('fix');
  tile.setAttribute('aria-pressed',String(at!==-1));
  tile.querySelector('.badge text').textContent=at<0?'':at+1;
  $('target'+i).classList.remove('mismatch')
 }
 $('count').textContent='已蓋 '+choices.length+' / '+n;
 $('undo').classList.toggle('dim',!choices.length);
 $('undo').setAttribute('aria-disabled',String(!choices.length));
 $('undo').classList.toggle('hide',phase==='win');
 $('next').classList.toggle('hide',phase!=='win');
 $('outline').style.opacity=choices.length===n?'0':'1';
 game.classList.toggle('won',phase==='win')
}
function showGoal(show){
 $('goalInk').classList.toggle('veil',!show);
 $('goalGuide').style.visibility=show?'hidden':'visible'
}
function preview(duration){
 if(phase==='win'||phase==='checking')return;
 clearTimeout(previewId);
 if(phase==='mismatch'){highlight();return}
 revealed=true;showGoal(true);setCue('記住順序喔！');
 previewId=setTimeout(()=>{
  revealed=false;if(phase!=='play'&&phase!=='preview')return;
  phase='play';showGoal(false);setCue(playingCue())
 },duration)
}
function start(nextMode,reset=false){
 releaseReset();clearTimeout(previewId);clearTimeout(compareId);cancelAnimationFrame(partyId);$('party').replaceChildren();
 if(!reset){
  board=puzzle(nextMode,Math.random,recent,!board&&nextMode===1);
  mode=nextMode
 }
 choices=[];wrongPair=[];phase='preview';
 paintDiff();
 guides();drawTray();update();preview(config[mode].preview)
}
function highlight(){
 for(const ix of wrongPair){
  $('tile'+ix).classList.add('fix');$('placed'+ix).classList.add('mismatch');$('target'+ix).classList.add('mismatch')
 }
}
function compare(){
 if(choices.length!==board.stamps.length)return;
 clearTimeout(previewId);showGoal(true);revealed=false;
 if(equal(renderCells(board.stamps,choices),board.goal)){
  phase='win';setCue('太棒了！');update();fanfare();celebrate()
 }else{
  phase='mismatch';setCue('再看一次喔！');
  // 找出真正互相遮蓋的相鄰兩枚，不提示互不相交的圖塊。
  for(let i=0;i<board.stamps.length-1;i++){
   if(choices.indexOf(i)>choices.indexOf(i+1)){wrongPair=[i,i+1];break}
  }
  update();highlight();note(364,229,.19,.2,0,'triangle');note(291,237,.20,.14,.11)
 }
}
function useStamp(v){
 if(phase==='win'||hold)return;
 clearTimeout(compareId);
 const at=choices.indexOf(v),wasWrong=phase==='mismatch';
 if(phase==='checking'){revealed=false;showGoal(false)}
 wrongPair=[];phase='play';
 if(at!==-1){
  choices.splice(at,1);note(398,760,.16,.2);update();
  if(wasWrong)preview(1450)
 }else{
  choices.push(v);thump();update(v)
 }
 if(choices.length===board.stamps.length){
  clearTimeout(previewId);phase='checking';setCue('一起看看吧！');compareId=setTimeout(compare,385)
 }else if(!revealed){showGoal(false);setCue(playingCue())}
}
function celebrate(){
 const group=$('party'),r=Math.random;
 const drops=range(72).map(i=>({x:r()*1590,y:-r()*540-50,w:r()*63+24,angle:r()*360,distance:1110+r()*550}));
 group.innerHTML=drops.map((d,i)=>i%8===0?'<use href="#star" fill="#ffcf63"/>':i%3===0?'<circle r="7" fill="'+palette[i%6]+'"/>':'<rect width="12" height="21" rx="3.5" fill="'+palette[i%6]+'"/>').join('');
 const list=[...group.children],t0=performance.now();
 function spray(t){
  const f=(t-t0)/2800;
  drops.forEach((p,i)=>list[i].setAttribute('transform','translate('+(p.x+p.w*Math.sin(i+f*8))+' '+(p.y+f*p.distance)+') rotate('+(p.angle+480*f)+')'));
  if(f<1)partyId=requestAnimationFrame(spray);else group.replaceChildren()
 }
 partyId=requestAnimationFrame(spray)
}
let ctx,amp,sound=true;
function unlock(){
 try{
  const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;
  if(!ctx){ctx=new Engine();amp=ctx.createGain();amp.gain.value=sound?.38:0;amp.connect(ctx.destination)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
function note(a,b,length,level=.21,delay=0,kind='sine'){
 if(!sound||!ctx||!amp)return;
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
 o.type=kind;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+length*.7);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+length);
 o.connect(g);g.connect(amp);o.start(t);o.stop(t+length+.012)
}
function thump(){note(255,84,.135,.48,0,'triangle');note(657,215,.055,.18);note(156,115,.11,.21,.027)}
function fanfare(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>{note(f,f,.62,.3,i*.124);note(f*2,f*2,.24,.07,i*.124)})}
function doButton(el){
 if(hold)return;
 if(el.classList.contains('stamp')){useStamp(Number(el.dataset.stamp));return}
 if(el===$('diffPlaque')||modes.includes(el)){
  window.KPBDiffPicker?.open()
 }else if(el===$('next')&&phase==='win'){
  note(470,620,.17);start(mode)
 }else if(el===$('undo')&&choices.length){useStamp(choices[choices.length-1])}
 else if(el===$('hint')||el===$('capy')){
  note(580,830,.21);preview(2500)
 }else if(el===$('sound')){
  sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));
  $('mute').classList.toggle('hide',sound);$('loud').classList.toggle('hide',!sound);
  if(amp)amp.gain.setTargetAtTime(sound?.38:0,ctx.currentTime,.009);note(650,700,.22)
 }
}
function point(e){
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(game.getScreenCTM().inverse())
}
function releaseReset(){
 if(!hold)return;const h=hold;hold=null;cancelAnimationFrame(h.frame);
 $('resetRing').setAttribute('stroke-dashoffset',ringSize);
 if(typeof h.id==='number'&&game.hasPointerCapture(h.id))game.releasePointerCapture(h.id)
}
function resetNow(){releaseReset();note(540,355,.22);start(mode,true)}
function beginReset(id){
 if(hold)return;
 if(typeof id==='number')game.setPointerCapture(id);
 const ref=hold={id,t0:performance.now()};
 function fill(t){
  if(hold!==ref)return;
  const f=clamp((t-ref.t0)/resetMs,0,1);
  $('resetRing').setAttribute('stroke-dashoffset',ringSize*(1-f));
  if(f<1)ref.frame=requestAnimationFrame(fill);else resetNow()
 }
 ref.frame=requestAnimationFrame(fill)
}
function stop(id){
 if(hold?.id!==id)return;
 if(performance.now()-hold.t0>=resetMs)resetNow();else releaseReset()
}
game.addEventListener('pointerdown',e=>{
 unlock();if(e.button!==0||hold||!e.isPrimary)return;
 e.preventDefault();let btn=e.target.closest('.btn,.stamp');const p=point(e);
 if(btn===$('reset')){beginReset(e.pointerId);return}
 if(btn?.classList.contains('stamp')){
  // 加寬觸控區相交時，選取距離指尖最近的印章。
  const dist=el=>Math.abs(el.transform.baseVal.getItem(0).matrix.e-p.x);
  btn=[...$('tray').children].sort((a,b)=>dist(a)-dist(b))[0];
  if(phase!=='win'){
   const ripple=$('ripple');ripple.setAttribute('cx',p.x);ripple.setAttribute('cy',p.y);
   ripple.classList.remove('touch');void ripple.getBoundingClientRect();ripple.classList.add('touch')
  }
 }
 if(btn)doButton(btn)
});
game.addEventListener('pointermove',e=>{
 if(hold?.id===e.pointerId){const p=point(e);if(Math.hypot(p.x-1489,p.y-109)>79)releaseReset()}
});
game.addEventListener('pointerup',e=>stop(e.pointerId));
for(const type of ['pointercancel','lostpointercapture'])game.addEventListener(type,e=>{if(hold?.id===e.pointerId)releaseReset()});
game.addEventListener('keydown',e=>{
 if(![' ','Enter'].includes(e.key))return;
 e.preventDefault();if(e.repeat)return;unlock();
 const el=e.target.closest('.btn,.stamp');if(el===$('reset'))beginReset('key');else if(el)doButton(el)
});
window.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key))stop('key')});
window.addEventListener('blur',releaseReset);
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseReset()});
window.SELF_CHECK=()=>{
 const checks=[],test=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 let seed=6257239;
 const sampleRand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const history=[];
 for(let m=0;m<3;m++){
  let amount=0,visible=256,attempts=0,dag=true,mixed=true,unique=true;
  try{
   for(let i=0;i<10;i++){
    const prev=history.slice(),b=puzzle(m,sampleRand,history,m===1&&i===0);
    dag=dag&&b.g.dag&&b.g.unique&&b.g.seq.length===m+3;
    mixed=mixed&&b.tray.some((v,j)=>v!==j)&&!prev.includes(b.signature);
    unique=unique&&b.matches===1;attempts+=orders[m].length;
    visible=Math.min(visible,b.minShown);amount++
   }
  }catch(error){test('generator_'+m,false,error.message)}
  test('unique_order_'+m,amount===10&&unique&&dag&&mixed&&visible>=6,amount+' 題，'+attempts+' 種排列，最少可見 '+visible+' 格')
 }
 test('current_puzzle',board.matches===1&&board.g.unique&&board.minShown>=6,board.stamps.length);
 test('reset_idle_blank',hold||Math.abs(Number($('resetRing').getAttribute('stroke-dashoffset'))-ringSize)<.1,resetMs);
 test('stamp_library',shapeLabels.length>=14&&shapeLabels.every((_,i)=>primitive(i,5,5).length>=3),shapeLabels.length);
 test('offline',!document.querySelector('script[src],img[src],link[href]')&&[...game.querySelectorAll('[href]')].every(el=>el.getAttribute('href').startsWith('#')),'全部內嵌');
 return {passed:checks.every(c=>c.passed),checks}
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);note(470,620,.17);start(i)}});
start(readDiff());console.info('小水豚蓋印章',window.SELF_CHECK());
