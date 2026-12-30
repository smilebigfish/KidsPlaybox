'use strict';
const $=id=>document.getElementById(id),svg=$('game'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)];
const el=(name,attrs={})=>{const g=document.createElementNS(svg.namespaceURI,name);for(const k in attrs)g.setAttribute(k,attrs[k]);return g};
const place=(g,x,y,s=1)=>g.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
function mix(a){for(let k=a.length-1;k>0;k--){let j=rand(k+1);[a[k],a[j]]=[a[j],a[k]]}return a}
const index=b=>31-Math.clz32(b&-b);
function count(m){let k=0;while(m){m&=m-1;k++}return k}
const modes=[[3,4,3],[4,4,4],[5,5,6]].map(([r,c,k])=>{
 const n=r*c,full=(1<<n)-1,ids=Array.from({length:n},(_,i)=>i);
 const near=ids.map(i=>(i>=c?1<<(i-c):0)|(i<n-c?1<<(i+c):0)|(i%c?1<<(i-1):0)|(i%c<c-1?1<<(i+1):0));
 const line=ids.map(i=>ids.reduce((m,j)=>i!==j&&(i%c===j%c||Math.floor(i/c)===Math.floor(j/c))?m|1<<j:m,0));
 return {r,c,n,full,ids,near,line,k};
});
function union(map,m){let out=0;for(;m;m&=m-1)out|=map[index(m)];return out}
function flood(p,m){
 let wave=m&-m,seen=wave;
 while(wave){wave=union(p.near,wave)&m&~seen;seen|=wave}
 return seen;
}
function connected(p,m){return m!==0&&flood(p,m)===m}
function conflicts(p,a){
 return p.ids.map(i=>p.ids.reduce((m,j)=>a[j]===a[i]&&(p.line[i]&(1<<j))?m|1<<j:m,0));
}
function valid(t,m){
 const {p,pairs}=t,green=p.full^m;
 return !(union(p.near,m)&m)&&connected(p,green)&&!(union(pairs,green)&green);
}
// Enumerate Hitori solutions of every size. A stone forces its neighbours to stay.
// Keeping a cell forces all its repeated partners to become stones.
function solve(t,limit=2){
 const {p,pairs}=t,answers=[];
 function search(black,white){
  if(answers.length>=limit)return;
  for(;;){
   white|=union(p.near,black);
   if(white&black)return;
   const forced=union(pairs,white)&~black;
   if(!forced)break;
   black|=forced;
  }
  const green=p.full^black;
  if(!connected(p,green))return;
  const free=green&~white;
  let best=0,max=0;
  for(let bits=free;bits;bits&=bits-1){
   const i=index(bits),d=count(pairs[i]&green);
   if(d>max){best=1<<i;max=d}
  }
  if(!best){
   answers.push(black);
   // Check optional removals too, even when no duplicates remain.
   if(answers.length<limit)for(let bits=free;bits;bits&=bits-1){
    const b=bits&-bits;
    if(connected(p,green^b)){answers.push(black|b);break}
   }
   return;
  }
  search(black|best,white);search(black,white|best);
 }
 search(0,0);return answers;
}
function sample(p,k){
 for(;;){
  let free=p.full,black=0;
  for(let j=0;j<k&&free;j++){
   const i=pick(p.ids.filter(i=>free&(1<<i)));
   black|=1<<i;free&=~((1<<i)|p.near[i]);
  }
  const green=p.full^black;
  if(count(black)!==k||!connected(p,green))continue;
  // An optional extra non-touching stone would always yield a second solution.
  if(!p.ids.some(i=>free&(1<<i)&&connected(p,green^(1<<i))))return black;
 }
}
function fill(p,m){
 const a=Array(p.n).fill(-1),rows=Array(p.r).fill(0),cols=Array(p.c).fill(0);
 const order=mix(p.ids.filter(i=>!(m&(1<<i))));
 function step(pos){
  if(pos===order.length)return true;
  let best=pos,opts=0,d=100;
  for(let j=pos;j<order.length;j++){
   const i=order[j],mask=((1<<p.c)-1)&~(rows[Math.floor(i/p.c)]|cols[i%p.c]),size=count(mask);
   if(!size)return false;
   if(size<d){best=j;d=size;opts=mask}
  }
  [order[pos],order[best]]=[order[best],order[pos]];
  const i=order[pos],r=Math.floor(i/p.c),c=i%p.c;
  const values=[];for(let bits=opts;bits;bits&=bits-1)values.push(index(bits));
  for(const v of mix(values)){
   a[i]=v;rows[r]|=1<<v;cols[c]|=1<<v;
   if(step(pos+1))return true;
   a[i]=-1;rows[r]^=1<<v;cols[c]^=1<<v;
  }
  return false;
 }
 if(!step(0))return null;
 for(const i of p.ids)if(m&(1<<i))a[i]=a[pick(order.filter(j=>p.line[i]&(1<<j)))];
 return a;
}
const recent=[];
function generate(p,history=recent){
 const k=p.k+rand(2);
 for(;;){
  const solution=sample(p,k),a=fill(p,solution);if(!a)continue;
  const canonical=[...new Set(a)],sig=a.map(v=>canonical.indexOf(v)).join('');
  if(canonical.length!==p.c||history.includes(sig))continue;
  const t={p,k,a,solution,sig,pairs:conflicts(p,a)};
  const ans=solve(t);if(ans.length===1&&ans[0]===solution)return t;
 }
}
function verify(t){
 const {p,k,a,solution:m,pairs}=t,ans=solve(t);
 return k>=p.k&&k<=p.k+1&&count(m)===k&&a.length===p.n&&new Set(a).size===p.c&&
 p.ids.every(i=>!(m&(1<<i))||(pairs[i]&~m))&&valid(t,m)&&ans.length===1&&ans[0]===m;
}
function SELF_CHECK(){
 for(const p of modes)for(let j=0;j<6;j++)if(!verify(generate(p,[])))throw Error('菜園檢查失敗');
 console.info('SELF_CHECK PASS · 三種難度各 6 題，移除數、唯一解、相鄰、重複和連通檢查通過');
}
const C=150,names=['胡蘿蔔','番茄','青花菜','玉米','茄子','小蘿蔔'];
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('badger-garden-weed');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=DIFF_NAMES[mode];$('diffLabel').textContent=name;$('diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
let game,mode=readDiff(),won=false,stones=0,view,hold=null,pointer=null,ctx,muted=false,tip=-1,hover=false,messageTimer;
function woodFrame(w,h){
 const layer=(pad,fill,stroke='none',sw=0,y=0)=>`<rect x="${-pad}" y="${-pad+y}" width="${w+pad*2}" height="${h+pad*2}" rx="${Math.max(3,pad*.18)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 $('frame').innerHTML=`<g filter="url(#drop)">
 ${layer(36,'#a3784c','#77482a',3,7)}${layer(36,'url(#wood)','#8b5d38',2.6)}
 ${layer(32,'url(#grain)','#f1d1a1',2.3)}
 <path d="M-26-27L-5-5M${w+27}-27L${w+5}-5M-26 ${h+27}L-4 ${h+4}M${w+27} ${h+27}L${w+4} ${h+4}" fill="none" stroke="#a37449" stroke-width="2.6"/>
 ${layer(9,'#7e5835','#986742',3)}${layer(2,'#d6ae80','#ae7e53',2)}
 </g>`;
}
function resize(){
 const width=svg.clientWidth,height=svg.clientHeight,s=Math.min(width/1600,height/900),W=width/s,H=height/s;
 const top=450-H/2,{r,c}=game.p,bw=c*C,bh=r*C,hard=c===5,portrait=width/height<1.16;
 $('phoneGuide').setAttribute('visibility','hidden');
 let bs,cy;
 if(!portrait){
  const extra=Math.min(165,(H-900)/2),side=Math.min(W/2,986),left=800-side+(hard?220:241),right=800+side-(hard?214:222);
  const hs=hard?.85:.96;
  place($('header'),left,92-extra*.75,hs);
  place($('controls'),right,105-extra*.75);
  place($('guide'),left,442,hard?.91:1);
  place($('extras'),left,763+extra*.5,1.1);
  place($('helper'),right,309+extra*.1,1);
  place($('speechBox'),0,-18);place($('mascot'),0,267);place($('progress'),0,521);
  place($('next'),left,483,1.15);
  bs=Math.min((hard?655:c===4&&r===3?649:598)/bw+(side-800)*1.05/bw,(693+extra*1.03)/bh);
  cy=hard?463:r===3?484:516;
  $('guide').style.visibility='visible';
 }else{
  const high=H>2290,compact=H<1880,hs=high?2:compact?1.32:1.71,cs=high?2.13:compact?1.40:1.76;
  place($('header'),high?485:451,top+69*hs,hs);
  place($('controls'),high?1250:1206,top+87*cs,cs);
  place($('extras'),high?1250:1206,top+249*cs,cs*1.06);
  $('guide').style.visibility='hidden';
  const head=high?782:compact?495:605,remain=H-head,foot=Math.min(761,remain*.30);
  bs=Math.min(1460/(bw+72),(remain-foot-32)/(bh+82));
  cy=top+head+(remain-foot)/2;
  const gap=cy-(bh/2+35)*bs-0-(top+295*cs);
  if(gap>=159){
   $('phoneGuide').setAttribute('visibility','visible');place($('phoneGuide'),800,top+295*cs+gap*.47+18,Math.min(gap/159,1.22));
  }
  const k=Math.min(1.94,foot/410),y=cy+(bh/2+36)*bs+foot/2+Math.max(0,remain-foot-(bh+72)*bs)*.19;
  place($('helper'),800,y,k);
  place($('mascot'),-187,-10,.87);place($('speechBox'),172,-94,1.05);
  place($('progress'),161,won?24:67,1.1);
  place($('next'),800+161*k,y+131*k,k*1.09);
 }
 const x=800-bw*bs/2,y=cy-bh*bs/2;
 place($('tray'),x,y,bs);view={x,y,bs,bw,bh,portrait};
}
function animate(node,frames,duration=300,delay=0){
 if(!node?.animate||calm)return null;
 return node.animate(frames,{duration,delay,easing:'ease-out'});
}
function bob(node){animate(node,[{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],360)}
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
function point(e){
 const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function cellAt(pt,grace=0){
 const x=(pt.x-view.x)/view.bs,y=(pt.y-view.y)/view.bs;
 if(x< -grace||x>=view.bw+grace||y< -grace||y>=view.bh+grace)return -1;
 return Math.max(0,Math.min(game.p.c-1,Math.floor(x/C)))+game.p.c*Math.max(0,Math.min(game.p.r-1,Math.floor(y/C)));
}
const tile=i=>$('cells').children[i],pos=i=>[C*(i%game.p.c+.5),C*(Math.floor(i/game.p.c)+.5)];
function draw(){
 const {p,a,palette}=game;
 woodFrame(p.c*C,p.r*C);
 $('cells').innerHTML=p.ids.map(i=>{
  const [x,y]=pos(i),v=palette[a[i]];
  let flecks='';
  for(let j=0;j<11;j++){
   const cx=(j%2?1:-1)*(34+rand(23)),cy=(j%4<2?-1:1)*(25+rand(33)),r=2+rand(4);
   flecks+=`<ellipse cx="${cx}" cy="${cy}" rx="${r*1.23}" ry="${r*.82}" fill="${j%3?'#835638':'#d5a77d'}" opacity=".48"/>`;
  }
  return `<g role="button" class="tile" data-i="${i}" tabindex="0" transform="translate(${x} ${y})">
   <rect x="-69" y="-68" width="138" height="137" rx="16" fill="url(#soil)" stroke="#875938" stroke-width="2.6"/>
   <path d="M-66-33V-48Q-65-65-48-65H47Q63-65 66-52" fill="none" stroke="#865330" stroke-width="4" opacity=".37"/>
   ${flecks}
   <g class="piece">
    <g class="veg"><g filter="url(#cut)"><use href="#veg${v}" filter="url(#sticker)" transform="scale(.91)"/></g></g>
    <g class="rock"><use href="#stone" filter="url(#cut)"/></g>
   </g>
   <circle r="63" class="dup"/>
   <rect class="hit" x="-75" y="-75" width="150" height="150" rx="13"/>
  </g>`
 }).join('');
}
function checkGarden(){
 const {p,pairs}=game,green=p.full^stones;
 const duplicate=union(pairs,green)&green,adjacent=union(p.near,stones)&stones;
 let groups=[],left=green;
 while(left){const g=flood(p,left);groups.push(g);left^=g}
 groups.sort((a,b)=>count(b)-count(a));
 const isolated=green&~(groups[0]||0);
 return {green,duplicate,adjacent,isolated};
}
function say(s){
 $('speech').style.fontSize=(s.length>10?24:s.length>9?27:30)+'px';
 $('speech').textContent=s;$('live').textContent=s+'，'+$('count').textContent;
}
function message(){
 clearTimeout(messageTimer);
 const {green,adjacent,isolated,duplicate}=game.status;
 if(won)say('菜園好整齊，太棒了！');
 else if(adjacent)say('石板不能靠一起喔！');
 else if(isolated||!green)say('要把菜園連在一起喔！');
 else if(!duplicate||count(stones)>=game.k)say('點石板，讓蔬菜回來！');
 else say('長按拔掉重複的！');
}
function reveal(){ $('cells').classList.toggle('reveal',!won&&(hover||tip>=0||!!(hold&&hold.i>=0))) }
function update(){
 const {p,a,palette}=game;
 game.status=checkGarden();
 const {green,duplicate,adjacent,isolated}=game.status;
 let warnings='';
 for(const i of p.ids){
  const b=1<<i,node=tile(i),isStone=!!(b&stones);
  node.classList.toggle('removed',isStone);
  node.classList.toggle('duplicate',!!(b&duplicate));
  node.setAttribute('aria-pressed',String(isStone));
  node.setAttribute('aria-label',`第 ${Math.floor(i/p.c)+1} 排第 ${i%p.c+1} 格，${isStone?'石板，點一下還原':names[palette[a[i]]]+(duplicate&b?'，重複':'')}`);
  const [x,y]=pos(i);
  if(adjacent&b){
   for(const j of [i+1,i+p.c]){
    if(!(p.near[i]&stones&1<<j))continue;
    const d=j===i+1?`M${x+75} ${y-54}v108`:`M${x-54} ${y+75}h108`;
    warnings+=`<g class="alert"><path d="${d}" stroke="#a15429" stroke-width="11"/><path d="${d}" stroke="#ffdb75" stroke-width="7" stroke-dasharray="10 11"/></g>`
   }
  }
  if(isolated&b)warnings+=`<rect x="${x-68}" y="${y-68}" width="136" height="136" rx="15" class="island"/>`;
 }
 $('violations').innerHTML=warnings;
 $('count').textContent=`已拔 ${count(stones)} / ${game.k}`;
 if(green&&!duplicate&&!adjacent&&!isolated){
  won=true;svg.classList.add('won');resize();
  document.querySelectorAll('.star').forEach((s,i)=>animate(s,[{transform:'scale(.64)'},{transform:'scale(1.23)'},{transform:'scale(1)'}],430,i*105));
  bob($('hop'));fanfare();celebrate();
 }
 reveal();message();
}
function clearTip(){tip=-1;$('tips').replaceChildren();reveal()}
function hint(){
 if(won){bob($('next').querySelector('.tap'));return}
 const wrong=stones&~game.solution;
 const mask=wrong||((game.solution&~stones)&game.status.duplicate)||(game.solution&~stones);
 if(!mask)return;
 tip=index(mask);
 const [x,y]=pos(tip);
 $('tips').innerHTML=`<g transform="translate(${x} ${y})"><g class="hint">
 <rect x="-67" y="-67" width="134" height="134" rx="18" stroke="#8d5426" stroke-width="10" fill="#ffe782" fill-opacity=".12"/>
 <rect x="-67" y="-67" width="134" height="134" rx="18" stroke="#ffda5e" stroke-width="6" fill="none"/>
 <path d="M-55-33Q-53-53-33-55M55 33Q53 53 33 55" stroke="#fff5bc" stroke-width="5" fill="none"/>
 </g></g>`;
 clearTimeout(messageTimer);say(wrong?'點這塊石板還原！':'長按拔掉這一株！');messageTimer=setTimeout(message,3600);
 reveal();tone(780,.21,.077);
}
function fly(i){
 if(calm)return;
 const [cx,cy]=pos(i),x=view.x+view.bs*cx,y=view.y+view.bs*cy;
 const t=svg.createSVGPoint().matrixTransform(svg.getScreenCTM().inverse().multiply($('basketPos').getScreenCTM()));
 for(let j=0;j<4;j++){
  const n=el('use',{href:j===0?'#sprout':'#leaf',visibility:'hidden'});
  $('party').appendChild(n);
  const begin=performance.now()+j*60,ax=(rand(180)-90)*view.bs,ay=(190+rand(110))*view.bs;
  function run(now){
   if(!n.isConnected)return;
   const k=Math.max(0,(now-begin)/690),z=4*k*(1-k);
   if(k>=1){n.remove();if(!j)bob($('basket'));return}
   n.setAttribute('visibility','visible');
   n.setAttribute('transform',`translate(${x+(t.x-x)*k+z*ax} ${y+(t.y-y)*k-z*ay}) rotate(${j*65+250*k}) scale(${view.bs*(.52+z*.68)})`);
   n.setAttribute('opacity',Math.min(1,10*(1-k),16*k));requestAnimationFrame(run);
  }
  requestAnimationFrame(run);
 }
}
function celebrate(){
 if(calm)return;
 for(let i=0;i<48;i++){
  const n=el('use',{href:i%5?'#leaf':'#veg'+pick(game.palette)});
  $('party').appendChild(n);
  const x=view.x+Math.random()*view.bw*view.bs,y=view.y+view.bh*view.bs*.65;
  const rise=(290+rand(320))*view.bs,side=(Math.random()-.5)*450*view.bs,sz=(i%5?.64+Math.random()*.56:.26)*view.bs;
  const start=performance.now()+rand(235);
  function run(now){
   if(!n.isConnected)return;
   const k=Math.max(0,(now-start)/1580);
   if(k>=1){n.remove();return}
   n.setAttribute('transform',`translate(${x+side*k} ${y-rise*(3.6*k-4.1*k*k)}) rotate(${i*28+k*432}) scale(${sz})`);
   n.setAttribute('opacity',Math.min(k*15,1,4-k*4));requestAnimationFrame(run);
  }
  run(start);
 }
}
function change(i){
 if(won)return;
 clearTip();
 const restoring=!!(stones&(1<<i));
 stones^=1<<i;
 if(restoring){
  tone(940,.22,.08);tone(1480,.23,.048,.04);
 }else{
  tone(320,.146,.135,0,'sine',920);tone(720,.19,.06,.064,'sine',1130);fly(i);
 }
 update();
 if(game.status.adjacent||game.status.isolated)tone(280,.24,.12,.09,'sine',167);
 const piece=tile(i).querySelector('.piece');
 piece.getAnimations?.().forEach(a=>a.cancel());
 animate(piece,[{transform:'translateY(-17px) scale(.54)',opacity:.12},{transform:'translateY(3px) scale(1.06)',opacity:1},{transform:'translateY(0) scale(1)'}],290);
}
function reset(){
 cancelHold();clearTip();hover=false;stones=0;won=false;svg.classList.remove('won');
 $('party').replaceChildren();document.querySelectorAll('.star').forEach(s=>s.getAnimations?.().forEach(a=>a.cancel()));
 resize();update();
}
function fresh(k){
 mode=k;game=generate(modes[k]);
 game.palette=(!recent.length&&k===1)?[0,1,2,3]:mix([0,1,2,3,4,5]).slice(0,game.p.c);
 recent.push(game.sig);if(recent.length>20)recent.shift();
 paintDiff();
 draw();reset();
}
function cancelHold(){
 if(!hold)return;
 const h=hold;hold=null;
 cancelAnimationFrame(h.raf);clearTimeout(h.timer);
 if(h.i>=0)tile(h.i).classList.remove('pulling');
 h.ring.setAttribute('visibility','hidden');reveal();
}
function commit(){
 if(!hold)return;
 const i=hold.i;
 cancelHold();
 if(i<0){reset();tone(420,.18,.09,0,'sine',760)}
 else change(i);
}
function beginHold(i){
 if(hold)return;
 const pulling=i>=0,ms=pulling?500:800;
 const ring=$(pulling?'holdRing':'ring'),arc=$(pulling?'pullArc':'ring'),length=2*Math.PI*(pulling?65:54);
 if(pulling){
  place(ring,...pos(i));tile(i).classList.add('pulling');
  tone(185,.26,.05,0,'triangle',246);
 }
 const h=hold={i,then:performance.now(),ms,ring,timer:setTimeout(commit,ms)};
 reveal();
 function frame(){
  if(hold!==h)return;
  const k=Math.min(1,(performance.now()-h.then)/ms);
  arc.setAttribute('stroke-dasharray',(k*length)+' '+length);
  ring.setAttribute('visibility',k>0?'visible':'hidden');
  h.raf=requestAnimationFrame(frame);
 }
 frame();
}
function dispatch(b){
 if(b.id==='diffPlaque'){window.KPBDiffPicker?.open()}else if(b.id==='hint')hint();
 else if(b.id==='audio')toggleAudio();
 else if(b.id==='fresh'||(won&&b.id==='next')){clickSound();fresh(mode)}
}
function release(){
 if(pointer){
  pointer.target.classList.remove('pressed');
  if(svg.hasPointerCapture(pointer.id))svg.releasePointerCapture(pointer.id);
 }
 pointer=null;cancelHold();
}
function within(e){
 const pt=point(e),b=pointer.target,local=pt.matrixTransform(b.getCTM().inverse().multiply(svg.getCTM()));
 return pointer.i>=0?Math.max(Math.abs(local.x),Math.abs(local.y))<81:b.id==='reset'?Math.hypot(local.x,local.y)<=74:Math.hypot(local.x,local.y)<110;
}
svg.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||pointer||hold)return;
 const i=cellAt(point(e)),target=i>=0?tile(i):e.target.closest('[role=button]');
 if(!target||(i>=0&&won))return;
 e.preventDefault();unlock();document.activeElement?.blur?.();
 pointer={id:e.pointerId,target,i,restore:i>=0&&!!(stones&1<<i)};
 svg.setPointerCapture(e.pointerId);
 if(i>=0){
  if(!pointer.restore)beginHold(i);
 }else if(target.id==='reset')beginHold(-1);
 else target.classList.add('pressed');
});
svg.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!pointer){const active=cellAt(point(e))>=0;if(active!==hover){hover=active;reveal()}}
 if(pointer?.id===e.pointerId&&!within(e))release();
});
svg.addEventListener('pointerleave',()=>{hover=false;reveal()});
svg.addEventListener('pointerup',e=>{
 if(pointer?.id!==e.pointerId)return;
 if(!within(e)){release();return}
 const {i,restore,target}=pointer;
 if(hold&&performance.now()-hold.then>=hold.ms)commit();
 release();
 if(restore)change(i);
 if(i<0&&target.id!=='reset')dispatch(target);
});
for(const type of ['lostpointercapture','pointercancel'])svg.addEventListener(type,e=>{if(e.pointerId===pointer?.id)release()});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('keydown',e=>{
 const b=e.target.closest('[role=button]');if(!b||pointer)return;
 if(e.key==='Escape'){clearTip();cancelHold();message();return}
 const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
 if(d!==-1&&b.hasAttribute('data-i')){
  e.preventDefault();const i=+b.dataset.i,c=game.p.c;
  if((d===3&&i%c===0)||(d===1&&i%c===c-1))return;
  tile(i+[-c,1,c,-1][d])?.focus();return;
 }
 if(e.key!=='Enter'&&e.key!==' ')return;
 e.preventDefault();if(e.repeat||hold)return;
 unlock();
 if(b.id==='reset')beginHold(-1);
 else if(b.hasAttribute('data-i')){
  if(won)return;
  const i=+b.dataset.i;
  if(stones&1<<i)change(i);else beginHold(i);
 }else dispatch(b);
});
svg.addEventListener('keyup',e=>{if(!pointer&&(e.key===' '||e.key==='Enter'))cancelHold()});
svg.addEventListener('focusout',()=>{if(!pointer)cancelHold()});
svg.addEventListener('click',e=>{
 const b=e.target.closest('[role=button]');
 if(b&&e.detail===0){unlock();if(b.hasAttribute('data-i'))change(+b.dataset.i);else dispatch(b)}
});
window.addEventListener('resize',()=>{release();resize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
window.addEventListener('blur',release);
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);clickSound();fresh(i)}});
SELF_CHECK();fresh(readDiff());
