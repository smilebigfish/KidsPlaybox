'use strict';
const $=id=>document.getElementById(id), svg=$('game'),board=$('board');
const SVG='http://www.w3.org/2000/svg', calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('penguin-track-station');
const modes=[
 {name:'簡單',rows:3,cols:3,station:4,lo:3,hi:4,ratio:.5},
 {name:'普通',rows:3,cols:4,station:5,lo:4,hi:5,ratio:.73},
 {name:'困難',rows:4,cols:4,station:5,lo:5,hi:6,ratio:1}
];
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=modes[mode].name;$('diffLabel').textContent=name;$('diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
const paint=[
 ['#E87A6D','#cf6057','珊瑚紅'],['#72C4A0','#439f89','薄荷綠'],['#F2BC57','#d39740','琥珀黃'],
 ['#A98FD1','#8669aa','薰衣紫'],['#6BA8D9','#4385b3','天空藍'],['#F09A6E','#d8754b','蜜桃橘']
];
const rand=n=>Math.floor(Math.random()*n);
function mix(a){for(let k=a.length-1;k>0;k--){let j=rand(k+1);[a[k],a[j]]=[a[j],a[k]]}return a}
const bits=[1,2,4,8],opp=[4,8,1,2],degree=m=>bits.filter(d=>m&d).length;
const spin=m=>((m<<1)&15)|(m>>3);
const variants=Array.from({length:16},(_,m)=>[...new Set([m,spin(m),spin(spin(m)),spin(spin(spin(m)))])]);
for(const p of modes){
 const {rows:r,cols:c}=p;p.n=r*c;
 p.near=Array.from({length:p.n},(_,i)=>[i>=c?i-c:-1,i%c<c-1?i+1:-1,i<p.n-c?i+c:-1,i%c?i-1:-1]);
}
function flood(a,p){
 const dist=a.map(()=>-1),parent=a.map(()=>-1),q=[p.station];
 dist[p.station]=0;
 for(let i=0;i<q.length;i++){
  let u=q[i];p.near[u].forEach((v,d)=>{
   if(v>=0&&dist[v]<0&&(a[u]&bits[d])&&(a[v]&opp[d])){
    dist[v]=dist[u]+1;parent[v]=(d+2)%4;q.push(v);
   }
  });
 }
 return {dist,parent,size:q.length,count:q.filter(i=>degree(a[i])===1).length};
}
function fits(a,p){return a.every((m,i)=>p.near[i].every((j,d)=>!!(m&bits[d])===(j>=0&&!!(a[j]&opp[d]))))}
function tree(a,p){return a.length===p.n&&degree(a[p.station])>=2&&a.every(m=>m>0&&degree(m)<=3)&&a.reduce((s,m)=>s+degree(m),0)===2*(p.n-1)&&fits(a,p)&&flood(a,p).size===p.n}
// Search distinct orientations, cutting off once a second valid tree is found.
function solve(a,p,limit=2){
 const answers=[],b=[],domains=a.map((m,i)=>(i===p.station?[m]:variants[m]).filter(n=>p.near[i].every((j,d)=>j>=0||!(n&bits[d]))));
 function walk(i){
  if(i===p.n){if(tree(b,p))answers.push(b.slice());return}
  for(const m of domains[i]){
   if(i>=p.cols&&!!(m&1)!==!!(b[i-p.cols]&4))continue;
   if(i%p.cols&&!!(m&8)!==!!(b[i-1]&2))continue;
   b[i]=m;walk(i+1);if(answers.length>=limit)return;
  }
 }
 walk(0);return answers;
}
function prim(p){
 const a=Array(p.n).fill(0),seen=new Set(),edges=[];
 function visit(u){seen.add(u);p.near[u].forEach((v,d)=>{if(v>=0&&!seen.has(v))edges.push([u,v,d])})}
 visit(p.station);
 while(edges.length&&seen.size<p.n){
  const [u,v,d]=edges.splice(rand(edges.length),1)[0];
  if(seen.has(v)||degree(a[u])>=3)continue;
  a[u]|=bits[d];a[v]|=opp[d];visit(v);
 }
 return seen.size===p.n&&degree(a[p.station])>=2?a:null;
}
const history20=[];
const sig=a=>a.map(m=>m.toString(16)).join('');
const seed=[2,14,10,8,6,11,14,12,3,8,1,1];
function arrange(p,solution,start,opening){
 const colors=opening?[0,1,2,3,4]:mix([0,1,2,3,4,5]);
 const homes=solution.map(m=>degree(m)===1?colors.shift():-1);
 return {p,solution,start,opening,homes,total:homes.filter(h=>h>=0).length};
}
function tribute(){
 const a=seed.slice();a[6]=7;a[10]=2;
 return arrange(modes[1],seed.slice(),a,true);
}
function generate(p,recent=history20){
 for(;;){
  const a=prim(p);if(!a||recent.includes(sig(a)))continue;
  const n=a.filter(m=>degree(m)===1).length;
  if(n<p.lo||n>p.hi||solve(a,p).length!==1)continue;
  const b=a.slice(),ids=mix(a.map((_,i)=>i).filter(i=>i!==p.station));
  for(const i of ids.slice(0,Math.ceil(ids.length*p.ratio))){
   const v=variants[a[i]].slice(1);b[i]=v[rand(v.length)];
  }
  return arrange(p,a,b,false);
 }
}
function SELF_CHECK(){
 const ok=value=>{if(!value)throw Error('軌道自我檢查失敗')};
 const s=tribute();ok(tree(s.solution,s.p)&&solve(s.start,s.p).length===1&&s.total===5&&flood(s.start,s.p).count===3);
 for(const p of modes)for(let k=0;k<6;k++){
  const t=generate(p,[]),answers=solve(t.start,p);
  ok(tree(t.solution,p)&&answers.length===1&&sig(answers[0])===sig(t.solution)&&t.start.filter((m,i)=>m!==t.solution[i]).length>=(p.n-1)/2);
 }
 console.info('SELF_CHECK PASS · 參考題 3/5 · 三種難度各 6 題');
}
const pts=[[0,-94],[94,0],[0,94],[-94,0]];
function tracks(m,from){
 const dirs=[0,1,2,3].filter(d=>m&bits[d]);
 let base='',flow='';
 if(dirs.length===2){
  if(dirs[1]===from)dirs.reverse();
  let a=pts[dirs[0]],b=pts[dirs[1]];
  base=`M${a}L${a.map(x=>x*.54)}Q0 0 ${b.map(x=>x*.54)}L${b}`;
  flow=base;
 }else{
  for(const d of dirs){
   const end=pts[d].join(' ');
   base+='M0 0L'+end;
   flow+=d===from?'M'+end+'L0 0':'M0 0L'+end;
  }
 }
 return ['glow','pipe','core','sheen','flow'].map(k=>`<path class="${k}" d="${k==='flow'?flow:base}"/>`).join('');
}
function igloo(k){
 const [color,edge]=paint[k];
 const dome='M-59 29C-59-23-36-48 0-48S59-23 59 29V32Q51 45 0 45T-59 32Z';
 return `<g transform="translate(0 1)">
 <ellipse cy="40" rx="60" ry="10" fill="#6496a6" opacity=".14"/>
 <path d="${dome}" fill="${color}"/>
 <path d="${dome}" fill="url(#frost)" stroke="${edge}" stroke-width="3.4"/>
 <g fill="none" stroke="${edge}" stroke-width="2.4" opacity=".75">
  <path d="M-25-43Q0-34 25-43M-44-27Q0-11 44-27M-55-7Q0 11 55-7M-58 13Q0 35 58 13"/>
  <path d="M-13-39Q-20-33-21-21M13-39Q20-33 21-21M0-19V2M-31-23Q-36-14-37-2M31-23Q36-14 37-2M-22 1L-24 21M22 1L24 21M-43 18V40M43 18V40"/>
 </g>
 <path d="M-39-19L-35-24M-45-7L-44-10" stroke="#fff" stroke-width="6" opacity=".60"/>
 <path d="M-26 45V20A26 26 0 0 1 26 20V45Z" fill="${color}" stroke="${edge}" stroke-width="3.6"/>
 <path d="M-23 43V20A23 23 0 0 1 23 20V43Z" fill="white" opacity=".45"/>
 <path d="M-16 45V21A16 16 0 0 1 16 21V45Z" fill="${edge}" stroke="${edge}" stroke-width="2.7"/>
 <path d="M-16 45V21A16 16 0 0 1 16 21V45Z" fill="#344467" opacity=".28"/>
 <g class="lantern">
  <ellipse cy="29" rx="38" ry="36" fill="url(#light)"/>
  <path d="M-16 45V21A16 16 0 0 1 16 21V45Z" fill="url(#lamp)" stroke="${edge}" stroke-width="2.5"/>
  <use href="#spark" x="42" y="-36" fill="#ffcd59" class="twinkle"/>
  <use href="#spark" transform="translate(54 -46) scale(.44)" fill="#ffdc7d"/>
 </g></g>`;
}
const rect='x="-90" y="-90" width="180" height="180" rx="21"';
const el=(name,attrs={})=>{const g=document.createElementNS(SVG,name);for(const k in attrs)g.setAttribute(k,attrs[k]);return g};
const place=(g,x,y,s=1)=>g.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
let game,tiles=[],mode=readDiff(),won=false,flowState,initial=false,tip=-1,messageTimer,view,muted=false;
function draw(){
 const {p,homes}=game;
 const w=200*p.cols+30,h=200*p.rows+30;
 board.innerHTML=`<rect x="${-w/2}" y="${-h/2+4}" width="${w}" height="${h}" rx="31" fill="#b7d9e3"/>
 <rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="31" fill="url(#tray)" stroke="#e4f5f7" stroke-width="2"/>`;
 tiles=game.a.map((m,i)=>{
  const fixed=i===p.station,home=homes[i];
  const x=(i%p.cols-(p.cols-1)/2)*200,y=(Math.floor(i/p.cols)-(p.rows-1)/2)*200;
  const g=el('g',{role:'button',tabindex:0,'data-i':i,class:fixed?'anchor':'tile'});
  place(g,x,y);
  g.innerHTML=`<clipPath id="tile${i}"><rect ${rect}/></clipPath>
   <rect class="hit" x="-100" y="-100" width="200" height="200"/>
   <g class="lift" pointer-events="none">
    <rect ${rect} fill="${fixed?'#3272a4':'#a6c8d4'}" transform="translate(0 3)" filter="url(#shadow)"/>
    <rect ${rect} fill="url(#${fixed?'blue':'ice'})"/>
    <g clip-path="url(#tile${i})">
     <g class="track"></g>
     <g class="art">${fixed?'<use href="#station"/>':home>=0?igloo(home):''}</g>
    </g>
    <rect ${rect} class="rim" fill="none" stroke="${fixed?'#306da1':'#aac8d4'}" stroke-width="3"/>
    <rect ${rect} class="halo" fill="none" stroke="#ffcc65" stroke-width="5" filter="url(#shine)"/>
   </g>
   ${fixed?'':`<g transform="translate(70 -70)" pointer-events="none"><g class="guide">
    <circle r="23" fill="#fff8e7" stroke="#dbb36e" stroke-width="2.8" filter="url(#soft)"/>
    <path d="M10 3A11 11 0 1 1 9-6L10-13M9-6L2-6" stroke="#a67b45" fill="none" stroke-width="3.3"/>
   </g></g>`}`;
  board.appendChild(g);
  return {g,x,y,track:g.querySelector('.track'),lift:g.querySelector('.lift'),art:g.querySelector('.art'),angle:0,raf:0};
 });
}
function resize(){
 const w=svg.clientWidth,h=svg.clientHeight,scale=Math.min(w/1600,h/900),W=w/scale,H=h/scale;
 const left=800-W/2,top=450-H/2,portrait=w/h<1.19;
 const {p}=game,bw=p.cols*200+30,bh=p.rows*200+30;
 let bx,by,bs;
 $('flakes').style.display=portrait?'none':'';
 place($('modes'),0,127);
 const column=portrait&&H>2520;
 $('ribbon').setAttribute('x',column?'0':'-900');
 $('ribbon').setAttribute('width',column?'492':'1382');
 [$('audio'),$('fresh'),$('hint')].forEach((g,i)=>place(g,column?(i-3)*146:[-353,-245,-127][i],0));
 if(!portrait){
  const extra=Math.min((H-900)/2,128),span=Math.min(W/2,960);
  place($('heading'),800-span,45-extra*.77);
  place($('controls'),800+span-103,100-extra*.77);
  const square=p.cols===p.rows;
  bs=Math.min(((square?707:630)+extra*1.56)/bh,square?826/bw:912/bw);
  bx=800;by=square?502:540;
  if(square)place($('heading'),800-span,45-extra*.77,.875);
  const fx=Math.min(800+span-171,800+bw*bs/2+192);
  place($('friend'),fx,won?326:413);
  place($('penguin'),0,211);place($('bubble'),0,0);place($('countBadge'),0,411);
  place($('next'),fx,824);
 }else{
  const tall=H>2230;
  const v=tall?1.58:Math.min(1.55,H/1320);
  place($('heading'),left,top+42,v);
  place($('controls'),1600-102*v,top+96*v,v);
  if(tall)place($('modes'),-36,207,1.98);
  if(column){
   place($('heading'),800-246*2.6,top+55,2.6);
   place($('modes'),-49,130,1.16);
   place($('controls'),800+219*2.41,top+663,2.41);
  }
  const header=column?904:tall?512:80+151*v;
  const room=H-header,footer=Math.min(680,room*.26);
  bs=Math.min((room-footer-40)/bh,1490/bw);
  bx=800;by=top+header+(room-footer)/2;
  const fs=Math.min(2.48,footer/265);
  const fy=by+bh*bs/2+footer*.54+Math.max(0,(room-footer-bh*bs)*.13);
  place($('friend'),800,fy,fs);
  place($('penguin'),-188,0,.86);place($('bubble'),76,-52);place($('countBadge'),won?4:76,56,won?.82:1);
  place($('next'),800+191*fs,fy+56*fs,fs*.8);
 }
 place(board,bx,by,bs);view={bx,by,bs,W,H};
}
function labelTile(i){
 const m=game.a[i],fixed=i===game.p.station,k=game.homes[i];
 const kind=fixed?'車站':k>=0?paint[k][2]+'冰屋':degree(m)===3?'三岔路':(m===5||m===10)?'直軌':'彎軌';
 const ports=['上','右','下','左'].filter((s,d)=>m&bits[d]).join('、');
 return kind+'，開口向'+ports+(flowState.dist[i]>=0?'，已連通':'，未連通');
}
function update(){
 const {a,p,total}=game,old=flowState;flowState=flood(a,p);
 tiles.forEach(({g,track,art},i)=>{
  const lit=flowState.dist[i]>=0;
  g.classList.toggle('lit',lit);
  g.setAttribute('aria-label',labelTile(i));
  const key=a[i]+'_'+flowState.parent[i];
  if(key!==track.dataset.key){
   track.innerHTML=tracks(a[i],flowState.parent[i]);track.dataset.key=key;
  }
  if(old&&lit&&old.dist[i]<0&&game.homes[i]>=0)pop(art);
 });
 $('count').textContent='已連 '+flowState.count+' / '+total;
 $('live').textContent=$('count').textContent;
 if(old&&flowState.count>old.count){chime();jump()}
 if(flowState.count===total&&flowState.size===p.n&&fits(a,p))finish();
}
function pop(g){
 if(calm||!g.animate)return;
 g.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.48},{transform:'scale(1)'}],{duration:330,easing:'ease-out'});
}
function jump(){
 if(calm||!$('hop').animate)return;
 $('hop').animate([{transform:'translateY(0)'},{transform:'translateY(-17px)',offset:.44},{transform:'translateY(0)'}],{duration:410,easing:'ease-in-out'});
}
function animateTurn(t){
 if(calm)return;
 cancelAnimationFrame(t.raf);const start=performance.now(),a=t.angle-90;
 function frame(now){
  const k=Math.min(1,(now-start)/260),z=k-1;
  const e=1+2.05*z*z*z+1.05*z*z;
  t.angle=a*(1-e);t.track.setAttribute('transform','rotate('+t.angle+')');
  const f=Math.sin(k*Math.PI);
  place(t.lift,0,-3.6*f,1-.08*f);
  if(k<1)t.raf=requestAnimationFrame(frame);
 }
 frame(start);
}
function selectHint(i){
 tip=i;
 tiles.forEach(({g},j)=>{g.classList.toggle('suggest',i===j);g.classList.remove('first')});
}
function rotate(i){
 if(won)return;
 if(i===game.p.station){
  pop(tiles[i].art);boop();say('車站固定在這裡喔！',1850);return;
 }
 selectHint(-1);say();game.a[i]=spin(game.a[i]);clickSound();
 update();animateTurn(tiles[i]);
}
function hint(){
 if(won){pop($('next').querySelector('.tap'));return}
 let best=-1,score=-Infinity;
 game.a.forEach((m,i)=>{
  if(m===game.solution[i])return;
  const links=game.p.near[i].some((j,d)=>j>=0&&(game.solution[i]&bits[d])&&(game.a[j]&opp[d])&&flowState.dist[j]>=0);
  const s=(links?10:0)+(flowState.dist[i]>=0?4:0)+(game.homes[i]<0?1:0);
  if(s>score){score=s;best=i}
 });
 if(best>=0){selectHint(best);pop(tiles[best].lift);tone(720,.16,.075);say('轉轉發光的這一格！',2200)}
}
function say(msg='轉動軌道連通冰屋！',duration=0){
 clearTimeout(messageTimer);$('speech').textContent=msg;
 if(duration){$('live').textContent=msg;messageTimer=setTimeout(()=>say(),duration)}
}
function start(t){
 document.querySelectorAll('#stars use').forEach(g=>g.getAnimations?.().forEach(a=>a.cancel()));
 cancelHold();tiles.forEach(t=>cancelAnimationFrame(t.raf));
 game=t;game.a=t.start.slice();won=false;tip=-1;flowState=null;
 svg.classList.remove('won');board.classList.remove('done');$('party').replaceChildren();
 paintDiff();
 say();draw();resize();update();
 if(game.opening)tiles[6].g.classList.add('first');
}
function fresh(k){
 mode=k;
 const t=(!initial&&mode===1)?tribute():generate(modes[mode]);
 if(mode===1)initial=true;
 history20.push(sig(t.solution));if(history20.length>20)history20.shift();
 start(t);
}
function finish(){
 won=true;svg.classList.add('won');board.classList.add('done');
 say('全部冰屋都連通啦！');$('live').textContent=$('speech').textContent;
 resize();jump();celebrate();fanfare();
 if(!calm)document.querySelectorAll('#stars use').forEach((g,i)=>{
  if(g.animate)g.animate([{transform:'scale(.6)'},{transform:'scale(1.42)'},{transform:'scale(1)'}],{duration:440,delay:115*i});
 });
}
function celebrate(){
 if(calm)return;
 const group=$('party'),{bx,by,bs}=view;
 for(let i=0;i<66;i++){
  const node=el('use',{href:rand(4)?'#spark':'#crystal',color:['#58bcd8','#fcb842','#f7937b','#78cfb4','#ac97db'][i%5],fill:'currentColor'});
  group.appendChild(node);
  const side=i%2?-1:1,x=bx+side*(game.p.cols*100-30)*bs,y=by+100*bs;
  const speed=side*(Math.random()-.62)*600*bs,up=(360+Math.random()*380)*bs,s=(.38+Math.random()*.6)*bs;
  const startTime=performance.now()+rand(200);
  function tick(now){
   if(!node.isConnected)return;
   const t=Math.max(0,(now-startTime)/1700);
   if(t>=1){node.remove();return}
   node.setAttribute('transform',`translate(${x+speed*t} ${y-3*up*t+3.6*up*t*t}) rotate(${i*34+390*t}) scale(${s})`);
   node.setAttribute('opacity',Math.min(1,4-4*t,t*18));requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
 }
}
// Short synthesized effects. No recordings or network access.
let ctx;
function unlock(){
 if(muted)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!ctx)ctx=new Audio();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
function tone(freq,duration,vol,delay=0,type='sine',end=freq){
 if(!ctx||muted)return;
 const now=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(end,now+duration);
 gain.gain.setValueAtTime(.00001,now);gain.gain.exponentialRampToValueAtTime(vol,now+.006);
 gain.gain.exponentialRampToValueAtTime(.00001,now+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+duration+.01);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
function clickSound(){tone(590,.072,.115,0,'triangle',170);tone(1030,.046,.072,.032,'sine',550)}
function boop(){tone(300,.23,.115,0,'sine',155)}
function chime(){tone(990,.5,.074,.045);tone(1485,.43,.041,.093)}
function fanfare(){[660,880,1100,1320].forEach((f,i)=>{tone(f,.62,.085,.19+i*.115);tone(2.01*f,.3,.02,.19+i*.115)})}
function toggleAudio(){
 muted=!muted;$('audio').setAttribute('aria-pressed',String(!muted));
 $('waves').style.display=muted?'none':'';$('mute').setAttribute('display',muted?'inline':'none');
 if(!muted){unlock();chime()}
}
let hold=null,pointer=null;
function cancelHold(){
 if(hold){cancelAnimationFrame(hold.raf);clearTimeout(hold.timer)}
 hold=null;$('ring').setAttribute('visibility','hidden');
}
function resetNow(){
 if(!hold)return;
 cancelHold();start(game);tone(420,.18,.09,0,'sine',740);pop($('reset').querySelector('.rim'));
}
function beginHold(){
 if(hold)return;
 const then=performance.now(),ring=$('ring'),length=Math.PI*108;
 hold={then,timer:setTimeout(resetNow,800)};
 const frame=()=>{
  if(!hold)return;
  const t=Math.min(1,(performance.now()-then)/800);
  ring.setAttribute('stroke-dasharray',(t*length)+' '+length);
  ring.setAttribute('visibility',t>0?'visible':'hidden');
  hold.raf=requestAnimationFrame(frame);
 };
 frame();
}
function dispatch(el){
 const id=el.id;
 if(el.hasAttribute('data-i'))rotate(+el.dataset.i);
 else if(id==='diffPlaque'){window.KPBDiffPicker?.open()}else if(id==='audio')toggleAudio();
 else if(id==='hint')hint();
 else if(id==='fresh'||(id==='next'&&won)){clickSound();fresh(mode)}
}
function clientPoint(e){
 const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function at(e,pt){
 const d=e.target.closest('[role=button]');
 if(d&&!d.hasAttribute('data-i'))return d;
 const {p}=game,x=(pt.x-view.bx)/view.bs+100*p.cols,y=(pt.y-view.by)/view.bs+100*p.rows;
 if(x>=0&&x<p.cols*200&&y>=0&&y<p.rows*200)return tiles[Math.floor(y/200)*p.cols+Math.floor(x/200)].g;
 return null;
}
function release(){
 if(pointer&&svg.hasPointerCapture(pointer.id))svg.releasePointerCapture(pointer.id);
 pointer=null;cancelHold();
}
svg.addEventListener('pointerdown',e=>{
 if(pointer||e.button!==0||!e.isPrimary||hold)return;
 unlock();const pt=clientPoint(e),target=at(e,pt);if(!target)return;
 e.preventDefault();
 if(document.activeElement?.blur)document.activeElement.blur();
 pointer={id:e.pointerId,pt,target};svg.setPointerCapture(e.pointerId);
 if(target.id==='reset')beginHold();
});
function inRange(e){
 const pt=clientPoint(e);
 if(pointer.target.id==='reset'){
  const p=pt.matrixTransform($('reset').getCTM().inverse().multiply(svg.getCTM()));
  return Math.hypot(p.x,p.y)<=74;
 }
 const size=pointer.target.hasAttribute('data-i')?view.bs*85:Math.max(60,24/svg.getScreenCTM().a);
 return Math.hypot(pt.x-pointer.pt.x,pt.y-pointer.pt.y)<size;
}
svg.addEventListener('pointermove',e=>{if(pointer?.id===e.pointerId&&!inRange(e))release()});
svg.addEventListener('pointerup',e=>{
 if(pointer?.id!==e.pointerId)return;
 const ok=inRange(e),target=pointer.target;
 if(ok&&hold&&performance.now()-hold.then>=800)resetNow();
 release();if(ok&&target.id!=='reset')dispatch(target);
});
for(const type of ['pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{if(pointer?.id===e.pointerId)release()});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('keydown',e=>{
 const b=e.target.closest('[role=button]');if(!b||pointer)return;
 const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
 if(d>=0&&b.hasAttribute('data-i')){
  e.preventDefault();const n=game.p.near[+b.dataset.i][d];if(n!==-1)tiles[n].g.focus();return;
 }
 if(e.key!==' '&&e.key!=='Enter')return;
 e.preventDefault();if(e.repeat)return;
 unlock();if(b.id==='reset')beginHold();else dispatch(b);
});
svg.addEventListener('keyup',e=>{if(!pointer&&(e.key===' '||e.key==='Enter'))cancelHold()});
svg.addEventListener('focusout',()=>{if(!pointer)cancelHold()});
svg.addEventListener('click',e=>{if(e.detail===0&&e.target.closest('[role=button]')){unlock();dispatch(e.target.closest('[role=button]'))}});
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
window.addEventListener('resize',()=>{release();resize()});
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);clickSound();fresh(i)}});
SELF_CHECK();fresh(readDiff());
