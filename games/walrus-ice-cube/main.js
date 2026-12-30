'use strict';
(()=>{
// 上、底、前、後、左、右。方向依順時針為上、右、下、左。
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('walrus-ice-cube');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
const options=[
 {name:'簡單',C:3,R:3,H:0,T:1,min:2,max:5},
 {name:'普通',C:4,R:3,H:1,T:1,min:3,max:7},
 {name:'困難',C:4,R:4,H:2,T:2,min:5,max:12}
];
const dr=[-1,0,1,0],dc=[0,1,0,-1],perms=[[2,3,1,0,4,5],[4,5,2,3,1,0],[3,2,0,1,4,5],[5,4,2,3,0,1]];
const seq=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.floor(Math.random()*a.length)];
const poses=[seq(6)],turns=[];
for(let o=0;o<poses.length;o++){
 turns.push(perms.map(permutation=>{
  const f=permutation.map(i=>poses[o][i]);
  let k=poses.findIndex(row=>row.every((v,i)=>v===f[i]));
  if(k<0){k=poses.length;poses.push(f)}
  return k;
 }));
}
function neighbor(p,t,d){
 const x=t%p.C+dc[d],y=Math.floor(t/p.C)+dr[d];
 return x<0||x>=p.C||y<0||y>=p.R?-1:y*p.C+x;
}
function layout(level,holes){
 const p={...options[level],level,holes,goals:[]};
 p.N=p.R*p.C;
 p.free=seq(p.N).filter(t=>!holes.includes(t));
 p.links=seq(p.N).map(t=>seq(4).map(d=>{
  const dest=neighbor(p,t,d);
  return holes.includes(dest)||holes.includes(t)?-1:dest;
 }));
 return p;
}
function connected(p){
 const reached=new Set([p.free[0]]);
 for(const t of reached)for(const v of p.links[t])if(v>=0)reached.add(v);
 return reached.size===p.free.length;
}
function hasSquare(p){
 return p.free.some(t=>p.links[t][1]>=0&&p.links[t][2]>=0&&p.links[p.links[t][1]][2]>=0);
}
const initial=p=>({t:p.start,o:0,stamped:0,moves:0});
function advance(p,s,d){
 const t=p.links[s.t][d];if(t<0)return null;
 const o=turns[s.o][d],goal=p.goals[s.stamped];
 const stamp=goal&&t===goal.t&&poses[o][0]===goal.face;
 return {t,o,stamped:s.stamped+(stamp?1:0),moves:s.moves+1};
}
// 完整狀態包含格子、24 種立方體方向中的一種，以及已蓋章數。
// 困難模式保留所有抵達第一個印台的方向，確保提示是兩段合計的最短路線。
function shortest(p,start=initial(p)){
 const id=s=>(p.N*s.stamped+s.t)*24+s.o;
 const before=new Int16Array(p.N*72).fill(-1),via=new Uint8Array(before.length),queue=[start];
 before[id(start)]=id(start);
 for(let h=0;h<queue.length;h++){
  const s=queue[h],here=id(s);
  if(s.stamped===p.goals.length){
   const path=[];for(let i=here;i!==id(start);i=before[i])path.push(via[i]);
   return path.reverse();
  }
  for(let d=0;d<4;d++){
   const a=advance(p,s,d);if(!a||before[id(a)]!==-1)continue;
   before[id(a)]=here;via[id(a)]=d;queue.push(a);
  }
 }
 return null;
}
// 每個「格子＋頂面圖案」只採用首次抵達的步數。
function targets(p,t,o,min,max,exclude){
 const visited=new Uint8Array(p.N*24),seen=new Uint8Array(p.N*6);
 const q=[{t,o,n:0}],choices=[];visited[t*24+o]=1;
 for(let h=0;h<q.length;h++){
  const s=q[h],face=poses[s.o][0],key=s.t*6+face;
  if(!seen[key]&&s.n>=min&&!exclude.includes(s.t))choices.push({...s,face});
  seen[key]=1;
  if(s.n>=max)continue;
  for(let d=0;d<4;d++){
   const v=p.links[s.t][d],r=turns[s.o][d];
   if(v<0||visited[v*24+r])continue;
   visited[v*24+r]=1;q.push({t:v,o:r,n:s.n+1});
  }
 }
 return choices;
}
function generate(level,previous){
 const cfg=options[level];
 for(let attempt=0;attempt<150;attempt++){
  const bag=seq(cfg.C*cfg.R),holes=[];
  for(let j=0;j<cfg.H;j++)holes.push(bag.splice(Math.floor(Math.random()*bag.length),1)[0]);
  const p=layout(level,holes);
  if(!connected(p)||!hasSquare(p))continue;
  p.start=pick(p.free);
  const a=pick(targets(p,p.start,0,p.T===2?2:p.min,p.T===2?6:p.max,[p.start]));
  if(!a)continue;
  p.goals.push({t:a.t,face:a.face});
  if(p.T===2){
   const b=pick(targets(p,a.t,a.o,Math.max(1,p.min-a.n),p.max-a.n,[p.start,a.t]).filter(x=>x.face!==a.face));
   if(!b)continue;p.goals.push({t:b.t,face:b.face});
  }
  if(previous&&previous.level===level&&p.start===previous.start&&p.goals[0].t===previous.goals[0].t&&p.goals[0].face===previous.goals[0].face)continue;
  const route=shortest(p);if(!route||route.length<p.min||route.length>p.max)continue;
  p.optSteps=route.length;return p;
 }
 // 極端情況下亦用搜尋得到符合範圍的題目。
 const p=layout(level,[[],[5],[5,10]][level]);p.start=0;
 for(const a of targets(p,0,0,p.min,Math.min(6,p.max),[0])){
  p.goals=[{t:a.t,face:a.face}];
  if(p.T===2){
   const b=targets(p,a.t,a.o,1,5,[0,a.t]).find(x=>x.face!==a.face);
   if(!b)continue;p.goals.push({t:b.t,face:b.face});
  }
  p.optSteps=shortest(p).length;if(p.optSteps>=p.min&&p.optSteps<=p.max)return p;
 }
 throw Error('花樣配置錯誤');
}
function SELF_CHECK(){
 const failures=[];let tested=0;
 if(poses.length!==24||poses.some((f,i)=>new Set(f).size!==6||f.some((x,k)=>f[k^1]!== (x^1))||turns[i].some((j,d)=>turns[j][(d+2)%4]!==i)))failures.push('立方體方向');
 for(let level=0;level<3;level++){
  let last;
  for(let j=0;j<10;j++){
   tested++;
   try{
    const p=generate(level,last);last=p;
    if(!connected(p)||!hasSquare(p)||p.holes.length!==p.H)throw Error('冰面');
    if(p.goals.length!==p.T||new Set([p.start,...p.holes,...p.goals.map(g=>g.t)]).size!==1+p.H+p.T)throw Error('位置重疊');
    if(p.T===2){const a=shortest({...p,goals:p.goals.slice(0,1)});if(!a||a.length<2||a.length>6)throw Error('第一個印台')}
    const path=shortest(p);if(!path||path.length!==p.optSteps||path.length<p.min||path.length>p.max)throw Error('步數');
    let s=initial(p);for(const d of path){s=advance(p,s,d);if(!s||p.holes.includes(s.t)||!poses[s.o])throw Error('翻滾')}
    if(s.stamped!==p.T)throw Error('蓋章');
   }catch(err){failures.push(options[level].name+' '+(j+1)+' '+err.message)}
  }
 }
 if(hold===null&&progress===0&&(+ch('holdArc').getAttribute('stroke-dashoffset')!==circumference||ch('holdArc').getAttribute('visibility')!=='hidden'))failures.push('重置環');
 return {ok:failures.length===0,tested,failures};
}
const $=id=>document.getElementById(id),stage=$('stage'),svgNS=stage.namespaceURI;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function add(tag,attrs={},parent){
 const el=document.createElementNS(svgNS,tag);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 if(parent)parent.appendChild(el);return el;
}
const set=(el,k,v)=>el.setAttribute(k,v);
const group=(parent,x=0,y=0,attrs={})=>add('g',{transform:'translate('+x+' '+y+')',...attrs},parent);
const ref=(parent,name,x=0,y=0,s=1,attrs={})=>add('use',{href:'#'+name,transform:'translate('+x+' '+y+') scale('+s+')',...attrs},parent);
const circ=(parent,r,fill,attrs={})=>add('circle',{r,fill,...attrs},parent);
const line=(parent,d,stroke,w,attrs={})=>add('path',{d,fill:'none',stroke,'stroke-width':w,...attrs},parent);
function show(el,on){set(el,'display',on?'inline':'none')}
function animate(el,frames,duration,delay=0){
 if(el.animate&&!reduced.matches)return el.animate(frames,{duration,delay,easing:'ease-in-out',fill:'backwards'});
}
function temp(el,ms){setTimeout(()=>el.remove(),ms);return el}
let audio=null,enabled=true;
function unlock(){
 if(!enabled)return;
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function sound(f,ms,gain=.08,to=f,delay=0,triangle=false){
 if(!audio||!enabled)return;
 const t=audio.currentTime+delay/1000,end=t+ms/1000,g=audio.createGain(),o=audio.createOscillator();
 o.type=triangle?'triangle':'sine';
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,end);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0001,end);
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(end+.01);
}
function notes(list,interval,dur,gain,tri=false){list.forEach((f,i)=>sound(f,dur,gain,f,interval*i,tri))}
function mute(){
 enabled=!enabled;show($('loud'),enabled);show($('muted'),!enabled);set($('sound'),'aria-pressed',enabled);
 if(enabled){unlock();sound(520,80,.09,620)}
 else if(audio)audio.suspend().catch(()=>{});
}
const ch=$,icons=['starFace','heart','fish','moon','shell','snow'],names=['星星','愛心','魚','月亮','貝殼','雪花'];
const palette=['#F5D576','#F0A59B','#E9A082','#F2C48D','#D6CEBF','#78B3A7'];
const direction=['上','右','下','左'];
let p,s,history=[],spots=[],size=84,won=false,busy=false,rolling=0,queued=-1,peekTimer=0,hintTimer=0,talkTimer=0,peeking=false;
function noise(ms,high,low,amount){
 if(!audio||!enabled)return;
 const n=Math.ceil(audio.sampleRate*ms/1000),buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0);
 for(let j=0;j<n;j++)data[j]=(Math.random()*2-1)*Math.sin(j/n*Math.PI);
 const a=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime;
 a.buffer=buffer;f.type='bandpass';f.frequency.setValueAtTime(high,t);f.frequency.exponentialRampToValueAtTime(low,t+ms/1000);
 g.gain.value=amount;a.connect(f);f.connect(g);g.connect(audio.destination);a.start();
}
function sparkle(x,y,n,rad){
 if(reduced.matches)return;
 for(let i=0;i<n;i++){
  const angle=(i+.2)*Math.PI*2/n,r=rad*(.63+Math.random()*.5);
  const g=temp(group($('fx'),x,y),1350),star=ref(g,'twinkle',0,0,.34+Math.random()*.52,{fill:['#fff9cc','#ffca5c','#edffff'][i%3],stroke:i%3===2?'#99cdd7':'#efb451','stroke-width':1.6});
  animate(g,[{transform:'translate('+x+'px,'+y+'px) scale(.1)',opacity:0},{opacity:1,offset:.34},{transform:'translate('+(x+r*Math.cos(angle))+'px,'+(y+r*Math.sin(angle))+'px) scale(1.1)',opacity:0}],870,Math.random()*235);
 }
}
const slab='M-95-50 Q-95-72-74-72 Q-45-74-16-72 Q9-70 43-72 L72-72 Q96-72 96-49 L99 49 Q100 72 77 72 Q49 70 29 72 Q3 75-22 72 Q-49 70-76 72 Q-101 72-99 50 Z';
function buildBoard(){
 const w=p.level===0?218:186,h=[160,151,129][p.level],cy=[488,487,488][p.level],top=cy-h*p.R/2;
 size=[96,84,74][p.level];
 $('waterLayer').replaceChildren();$('tiles').replaceChildren();
 ref($('waterLayer'),'sea',775,cy,1,{transform:'translate(775 '+cy+') scale('+(p.level===0?.915:1)+' '+(h*p.R/461)+')'});
 spots=seq(p.N).map(t=>{
  const r=Math.floor(t/p.C),c=t%p.C,offset=c-(p.C-1)/2;
  const pitch=w*(1+(r-(p.R-1)/2)*.045),x=775+offset*pitch,y=top+(r+.5)*h;
  const matrix='matrix('+[pitch/200,0,offset*w*.045/150,h/150,x,y].join(' ')+')';
  const tile=group($('tiles'),0,0,{transform:matrix,id:'tile'+t});
  add('path',{d:slab,transform:'translate(0 23)',fill:'#5988a3',opacity:.26,filter:'url(#aura)'},tile);
  add('path',{d:slab,transform:'translate(0 18)',fill:'url(#edge)',stroke:'#709caf','stroke-width':3},tile);
  add('path',{d:slab,fill:'url(#ice)',stroke:'#7ea6b6','stroke-width':3.6,class:'tileEdge'},tile);
  line(tile,'M-90-32L-90-49Q-89-67-72-66L-12-66M41 67L77 67Q92 67 92 48','#fbffff',4.3,{opacity:.85});
  add('path',{d:'M-82-39Q-85-60-61-59L-34-59Q-59-53-82-26M80 55Q65 62 41 60Q67 53 83 34',fill:'#fff',opacity:.71},tile);
  if(p.holes.includes(t))ref(tile,'hole');
  add('rect',{x:-114,y:-89,width:228,height:178,rx:26,class:'hit'},tile);
  return {x,y,matrix,tile,pitch,h};
 });
}
function activeTiles(){
 spots.forEach(({tile},t)=>{
  const d=seq(4).find(i=>neighbor(p,s.t,i)===t),near=d!==undefined&&!won;
  set(tile,'class',near?'playable':'');
  set(tile,'role',near?'button':'presentation');set(tile,'tabindex',near?0:-1);
  set(tile,'aria-label',near?'向'+direction[d]+'翻滾'+(p.holes.includes(t)?'，冰洞':''):'');
 });
}
function targetsView(){
 $('seals').replaceChildren();
 p.goals.forEach(({face,t},i)=>{
  const {x,y}=spots[t],done=s.stamped>i,hot=s.stamped===i,k=[1.1,1,.86][p.level];
  const g=group($('seals'),0,0,{transform:'translate('+x+' '+(y-3)+') scale('+k+')',opacity:done?.82:hot?1:.58});
  if(hot)add('ellipse',{rx:99,ry:84,fill:'url(#halo)',class:'hinting'},g);
  const ring=group(g,0,0,{transform:'scale(1 .73)'});
  circ(ring,73,hot?'url(#metal)':done?'#76ad92':'#9cb2b5',{cy:12,stroke:hot?'#b17c31':done?'#689980':'#75949e','stroke-width':3});
  circ(ring,72,hot?'url(#c1)':done?'#a8d8b1':'#d1dde0',{stroke:hot?'#cb9344':done?'#589675':'#7293a2','stroke-width':3});
  circ(ring,60,done?'#efffe8':hot?'#fff8d7':'#f8fcfb',{stroke:hot?'#d69a3f':done?'#5b9679':'#8fa4ad','stroke-width':3});
  line(ring,'M-63-19A66 66 0 0 1 50-43M62 24Q57 43 38 54','#fffdec',5,{opacity:.84});
  if(face===5)circ(g,37,palette[5]);
  ref(g,icons[face],0,0,1.31);
  if(hot){
   ref(g,'twinkle',-64,-39,.69,{fill:'#fffdf1',class:'glint'});
   ref(g,'twinkle',62,32,.48,{fill:'#fffdf1',class:'glint'});
  }
  if(p.T===2||done){
   const num=group(g,55,-39);
   circ(num,18,done?'#629f83':hot?'#b8772b':'#708f99',{stroke:'#fffdf5','stroke-width':3});
   if(done)line(num,'M-9 1L-2 7L10-7','#fffdf6',4.6);
   else add('text',{y:8,'font-size':22,style:'fill:#fff'},num).textContent=i+1;
  }
 });
}
// 建立六個實體面。局部座標的兩個基向量決定每張圖案的朝向。
const axes=[[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[-1,0,0],[1,0,0]];
const basis=[[5,2],[5,3],[5,1],[4,1],[2,1],[3,1]];
const faces=seq(6).map(i=>{
 const g=group($('cube'));
 function square(side,r,fill,stroke,width){
  return add('rect',{x:-side/2,y:-side/2,width:side,height:side,rx:r,fill,stroke,'stroke-width':width},g);
 }
 square(100,6,'url(#lightwood)','#8f603c',3.3);
 square(96,6,'url(#oak)','#f9dfb2',2.4);
 square(84,7,palette[i],'#ac7650',2.6);
 square(81,7,'url(#glaze)','none',0);
 line(g,'M-36-27L-36-32Q-36-36-31-36L3-36','#fff6d7',2.8,{opacity:.58});
 ref(g,icons[i],0,0,1.06);
 return g;
});
function vector(v,d,theta){
 const [x,y,z]=v,c=Math.cos(theta),q=Math.sin(theta);
 return dc[d]?[c*x+dc[d]*q*z,y,c*z-dc[d]*q*x]:[x,c*y+dr[d]*q*z,c*z-dr[d]*q*y];
}
const project=([x,y,z])=>[.87*(x-y),.46*(x+y)-.98*z];
function renderCube(start,end=start,d=0,f=0){
 const theta=f*Math.PI*.5,travel=(1-Math.cos(theta)+Math.sin(theta))*.5;
 const a=spots[start.t],b=spots[end.t],x=a.x+(b.x-a.x)*travel,y=a.y+(b.y-a.y)*travel;
 const h=(Math.sin(theta)+Math.cos(theta))*.5;
 const pose=poses[start.o],scale=size/100,cx=x,cy=y-size*(h*.98-.09);
 const tilt=i=>project(vector(axes[pose.indexOf(i)],d,theta));
 for(let i=0;i<6;i++){
  const [u,v]=basis[i],[ux,uy]=tilt(u),[vx,vy]=tilt(v);
  const visible=ux*vy-uy*vx>.002;show(faces[i],visible);
  if(!visible)continue;
  const [nx,ny]=tilt(i);
  set(faces[i],'transform','matrix('+[scale*ux,scale*uy,scale*vx,scale*vy,cx+size*nx*.5,cy+size*ny*.5].join(' ')+')');
 }
 const shadow=$('cubeShadow');set(shadow,'cx',x);set(shadow,'cy',y+size*.32);set(shadow,'rx',size*.91);set(shadow,'ry',size*.34);
 set($('cube'),'aria-label',names[poses[end.o][0]]+'面朝上');
}
function netView(){
 const g=$('net');g.replaceChildren();
 // 前面為十字中心，背面接在右側面外緣，上下兩面各在前面的正上、正下方。
 const positions=[[-24,-26],[-24,70],[-24,22],[72,22],[-72,22],[24,22]];
 poses[s.o].forEach((face,i)=>{
  const [x,y]=positions[i],part=group(g,x,y,{'data-face':face});
  add('rect',{x:-24,y:-24,width:48,height:48,rx:3,fill:palette[face],stroke:'#895b39','stroke-width':1.8},part);
  ref(part,icons[face],0,0,.59);
 });
 add('rect',{x:-48,y:-50,width:48,height:48,rx:6,fill:'none',stroke:'#f9b73e','stroke-width':5},g);
 add('rect',{x:-45,y:-47,width:42,height:42,rx:4,fill:'none',stroke:'#fff6ce','stroke-width':2},g);
}
function fold(open,quiet=false){
 clearTimeout(peekTimer);
 if(peeking!==open){
  if(!quiet)noise(open?200:145,open?1100:2600,open?2800:840,.1);
  animate($('netFace'),[{transform:'scale(.89,.55)',opacity:.6},{transform:'scale(1.03,1.03)',opacity:1},{transform:'scale(1)'}],240);
 }
 peeking=open;
 show($('folded'),!open);show($('unfolded'),open);
 set($('peek'),'aria-expanded',open);
 if(open){netView();peekTimer=setTimeout(()=>fold(false),2200)}
}
function say(type='normal'){
 clearTimeout(talkTimer);
 const name=names[p.goals[Math.min(p.T-1,s.stamped)].face];
 let lines=won?['太棒了！','全部都蓋好囉！']:['翻滾方塊，','讓'+name+'面朝上！'];
 if(type==='splash')lines=['噗通！那裡有冰洞，','換個方向滾！'];
 if(type==='first')lines=['蓋好第一個囉，','繼續滾向第二個！'];
 const box=$('speech');box.replaceChildren();
 lines.forEach((str,i)=>add('tspan',{x:0,y:i?41:-3,'font-size':str.length>8?28:32},box).textContent=str);
 const g=$('goalIcon');g.replaceChildren();
 circ(g,34,'url(#wood)',{stroke:'#fffaf1','stroke-width':5,filter:'url(#lift)'});
 const face=p.goals[Math.min(p.T-1,s.stamped)].face;
 circ(g,28,won?'#81b397':palette[face],{stroke:won?'#4f9375':'#b07d49','stroke-width':2});
 if(won)line(g,'M-13 0L-3 10L15-11','#fffef2',6);
 else ref(g,icons[face],0,0,.69);
 if(type!=='normal')talkTimer=setTimeout(()=>say(),1800);
}
function update(justStamped=false){
 won=s.stamped===p.T;stage.classList.toggle('done',won);show($('next'),won);
 set($('undo'),'aria-disabled',!history.length);set($('hint'),'aria-disabled',won);
 $('hint').style.opacity=won?.55:1;
 const count=$('count');set(count,'x',p.T===1?-26:-42);
 count.textContent='已蓋章 '+s.stamped+' / '+p.T;
 $('stampSlots').replaceChildren();
 p.goals.forEach(({face},i)=>{
  const g=group($('stampSlots'),p.T===1?100:62+43*i,0);
  circ(g,17,i<s.stamped?palette[face]:'#efd9b9',{stroke:i<s.stamped?'#bc8441':'#ceb189','stroke-width':3,'stroke-dasharray':i<s.stamped?'none':'4 3'});
  if(i<s.stamped)ref(g,icons[face],0,0,.42);
 });
 targetsView();activeTiles();netView();say(justStamped&&!won?'first':'normal');
 $('stars').replaceChildren();
 if(won){
  const earned=s.moves<=p.optSteps?3:s.moves<=p.optSteps+3?2:1;
  for(let i=0;i<earned;i++){
   const holder=group($('stars'),i*55,0),star=ref(holder,'star',0,0,.8,{fill:'url(#c1)',stroke:'#b4732c','stroke-width':2.6});
   animate(star,[{transform:'scale(.1)'},{transform:'scale(1.16)'},{transform:'scale(.8)'}],420,i*130);
  }
 }
}
function clearHint(){
 clearTimeout(hintTimer);$('advice').replaceChildren();$('guide').replaceChildren();
}
function hint(){
 if(won)return;
 if(busy){queued=-1;completeRoll()}
 if(won)return;
 clearHint();fold(true);
 const path=shortest(p,s);if(!path?.length)return;
 const d=path[0],a=spots[s.t],b=spots[p.links[s.t][d]];
 const g=group($('advice'),0,0,{transform:b.matrix,class:'hinting'});
 line(g,slab,'#ffce5d',16,{filter:'url(#aura)'});
 line(g,slab,'#fff9df',11);line(g,slab,'#efa835',6,{'stroke-dasharray':'12 10',class:'dash'});
 const horizontal=d%2,sgn=dc[d];
 const x1=a.x+sgn*size*.64,y1=a.y+(horizontal?-.83:d===0?-1.19:.49)*size;
 const x2=b.x-sgn*12,y2=b.y+(horizontal?-.26:d===0?-.23:.06)*size;
 const mx=(x1+x2)*.5+(horizontal?0:9),my=(y1+y2)*.5-(horizontal?45:0);
 const arc='M'+x1+' '+y1+' Q'+mx+' '+my+' '+x2+' '+y2;
 line($('guide'),arc,'#fffcf2',11,{opacity:.95});
 line($('guide'),arc,'#e59b30',5.5,{'stroke-dasharray':'7 13',class:'dash'});
 const arrow=group($('guide'),0,0,{transform:'translate('+x2+' '+y2+') rotate('+((d-1)*90+(horizontal?sgn*29:0))+')'});
 add('path',{d:'M14 0L-13-15L-8 0L-13 15Z',stroke:'#fff9de','stroke-width':3.6,fill:'#e49a29'},arrow);
 sound(660,180,.068,860);hintTimer=setTimeout(clearHint,2200);
}
function bump(d){
 const a=spots[s.t],dest=neighbor(p,s.t,d);
 const {x,y}=dest>=0?spots[dest]:{x:a.x+dc[d]*a.pitch*.59,y:a.y+dr[d]*a.h*.59};
 animate($('cube'),[{transform:'none'},{transform:'translate('+dc[d]*12+'px,'+dr[d]*10+'px)'},{transform:'translate('+-dc[d]*4+'px,'+-dr[d]*4+'px)'},{transform:'none'}],310);
 sound(275,160,.093,545);sound(520,170,.044,340,86);noise(150,740,1660,.056);say('splash');
 if(!reduced.matches){
  const water=temp(group($('fx'),x,y),720);
  for(let i=0;i<2;i++){
   const drop=add('ellipse',{rx:42,ry:24,fill:'none',stroke:'#ecffff','stroke-width':4},water);
   animate(drop,[{opacity:0,transform:'scale(.28)'},{opacity:1,offset:.25},{opacity:0,transform:'scale(1.4)'}],510,i*130);
  }
  for(let i=0;i<5;i++){
   const drop=circ(water,4+i%2*2,'#9ddce8',{stroke:'#f0fcff','stroke-width':2});
   animate(drop,[{transform:'translateY(0)',opacity:0},{transform:'translate('+(i-2)*16+'px,'+(-47+Math.abs(i-2)*10)+'px)',opacity:1},{transform:'translate('+(i-2)*23+'px,3px)',opacity:0}],465,i*17);
  }
 }
}
let origin=null;
function cancelRoll(){
 cancelAnimationFrame(rolling);busy=false;queued=-1;origin=null;
}
function completeRoll(){
 if(!busy)return;
 const stamped=s.stamped>origin.stamped,next=queued;
 cancelRoll();renderCube(s);update(stamped);
 sound(181,125,.107,89);sound(398,91,.04,244);noise(63,390,620,.087);
 if(stamped){
  const {x,y}=spots[s.t];sparkle(x,y-28,13,135);
  if(won){
   notes([523.25,659.25,784,1046.5],134,378,.108,true);
   sparkle(775,465,30,435);sparkle(1395,550,11,158);
   animate($('cube'),[{transform:'translateY(0)'},{transform:'translateY(-17px)'},{transform:'translateY(0)'}],460);
  }else notes([880,1174.66],105,285,.086);
 }
 if(!won&&next!==-1)roll(next);
}
function roll(d){
 if(won||d<0||d>3)return;
 if(busy){queued=d;return}
 clearHint();
 const dest=advance(p,s,d);
 if(!dest){bump(d);return}
 say();history.push(s);origin=s;s=dest;busy=true;
 $('cube').getAnimations?.().forEach(a=>a.cancel());
 if(reduced.matches){completeRoll();return}
 const start=performance.now();
 function frame(now){
  if(!busy)return;
  const u=Math.min(1,Math.max(0,(now-start)/320));
  if(u===1){completeRoll();return}
  renderCube(origin,s,d,u*u*(3-2*u));rolling=requestAnimationFrame(frame);
 }
 rolling=requestAnimationFrame(frame);
}
function undo(){
 if(!history.length)return;
 cancelRoll();clearHint();$('fx').replaceChildren();
 $('cube').getAnimations?.().forEach(a=>a.cancel());
 const old=s;s=history.pop();
 renderCube(s);update();
 const a=spots[old.t],b=spots[s.t];
 animate($('cube'),[{transform:'translate('+(a.x-b.x)*.45+'px,'+(a.y-b.y)*.45+'px)',opacity:.58},{transform:'none',opacity:1}],164);
 notes([784,523],86,174,.079);
}
function begin(level,reset=false){
 cancelRoll();clearHint();fold(false,true);$('fx').replaceChildren();$('cube').getAnimations?.().forEach(a=>a.cancel());
 if(!reset){p=generate(level,p);buildBoard()}
 history=[];s=initial(p);$('level').textContent=p.name;
 set($('diffPlaque'),'aria-label','目前難度'+p.name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
 renderCube(s);update();
}
let hold=null,holdFrame=0,progress=0,keyHold=false,pointer=null;
const circumference=2*Math.PI*53;
set($('holdArc'),'stroke-dasharray',circumference);
function ring(f){
 progress=f;set($('holdArc'),'stroke-dashoffset',circumference*(1-f));
 set($('holdArc'),'visibility',f>0?'visible':'hidden');
}
function resetNow(){
 hold=null;cancelAnimationFrame(holdFrame);ring(0);begin(p.level,true);
 notes([523,392,330],86,180,.063);
}
function startHold(){
 if(hold!==null)return;
 cancelAnimationFrame(holdFrame);ring(0);hold=performance.now();
 function tick(){
  if(hold===null)return;
  const f=Math.min(1,(performance.now()-hold)/800);
  if(f>=1){resetNow();return}
  ring(f);holdFrame=requestAnimationFrame(tick);
 }
 tick();
}
function stopHold(cancel=false){
 if(hold===null)return;
 if(!cancel&&performance.now()-hold>=800){resetNow();return}
 hold=null;cancelAnimationFrame(holdFrame);
 const start=performance.now(),value=progress;
 function clear(){
  const fraction=Math.max(0,1-(performance.now()-start)/142);
  ring(value*fraction);if(fraction>0)holdFrame=requestAnimationFrame(clear);
 }
 clear();
}
function action(id){
 if(id==='sound')mute();
 else if(id==='undo')undo();
 else if(id==='hint')hint();
 else if(id==='peek')fold(true);
 else if(id==='next'&&won){begin(p.level);notes([494,659],86,145,.064)}
 else if(id==='diffPlaque')window.KPBDiffPicker?.open();
 else if(id.startsWith('tile')){const d=seq(4).find(i=>neighbor(p,s.t,i)===+id.slice(4));if(d!==undefined)roll(d)}
}
const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
const button=target=>target?.closest?.('.btn');
function tileAt(pt){
 let best=-1,score=Infinity;
 spots.forEach((a,t)=>{
  const dy=pt.y-a.y,dx=pt.x-a.x-(a.x-775)*.045*dy/a.h;
  const r=(dx/a.pitch)**2+(dy/a.h)**2;
  if(Math.abs(dx)<=a.pitch/2+14&&Math.abs(dy)<=a.h/2+14&&r<score){best=t;score=r}
 });
 return best;
}
function down(e){
 if(pointer||keyHold||e.button!==0)return;
 e.preventDefault();unlock();
 const el=button(e.target),a=local(e);
 pointer={id:e.pointerId,el,a,t:tileAt(a),cube:!!e.target?.closest?.('#cube')};
 stage.setPointerCapture(e.pointerId);
 el?.classList.add('pressed');if(el?.id==='reset')startHold();
}
function move(e){
 if(pointer?.id!==e.pointerId||pointer.el?.id!=='reset')return;
 const q=local(e);if(Math.hypot(q.x-1474,q.y-110)>87)stopHold(true);
}
function up(e){
 if(pointer?.id!==e.pointerId)return;
 const {el,a,t,cube}=pointer;pointer=null;el?.classList.remove('pressed');
 const b=local(e);
 if(el){
  if(el.id==='reset'){stopHold(Math.hypot(b.x-1474,b.y-110)>87);return}
  if(button(document.elementFromPoint(e.clientX,e.clientY))===el)action(el.id);
  return;
 }
 if(won||(!cube&&t<0))return;
 const x=b.x-a.x,y=b.y-a.y;
 if(Math.max(Math.abs(x),Math.abs(y))>Math.max(24,11/stage.getScreenCTM().a)){
  roll(Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0));return;
 }
 if(!cube&&t>=0)action('tile'+t);
}
function cancel(e){
 if(e?.pointerId!==undefined&&pointer?.id!==e.pointerId)return;
 pointer?.el?.classList.remove('pressed');pointer=null;keyHold=false;stopHold(true);
}
stage.addEventListener('pointerdown',down);
stage.addEventListener('pointermove',move);
stage.addEventListener('pointerup',up);
stage.addEventListener('pointercancel',cancel);
stage.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer?.id)cancel(e)});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('click',e=>{if(e.detail===0&&!pointer){
 const el=e.target?.closest?.('.btn,.playable');if(el){unlock();action(el.id)}
}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.addEventListener('blur',cancel);
const arrows=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
window.addEventListener('keydown',e=>{
 if(pointer||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key,d=arrows.indexOf(k);
 if(d<0&&!['Enter',' ','z','Z','Backspace','?','h','H'].includes(k))return;
 e.preventDefault();if(keyHold||e.repeat)return;
 unlock();
 if(d>=0){roll(d);return}
 if(['Backspace','z','Z'].includes(k)){undo();return}
 if(['?','h','H'].includes(k)){hint();return}
 const el=e.target?.closest?.('.btn,.playable');
 if(el?.id==='reset'){keyHold=true;startHold()}
 else if(el)action(el.id);
 else if(won)action('next');else fold(true);
});
window.addEventListener('keyup',e=>{if(keyHold&&(e.key==='Enter'||e.key===' ')){keyHold=false;stopHold()}});
window.KPBDiffPicker?.mount({
 getDiff:()=>DIFFS[p?.level??readDiff()],
 setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===p?.level)return;store.set('diff',key);begin(i);sound(490,87,.077,639)}
});
window.SELF_CHECK=SELF_CHECK;
ring(0);begin(readDiff());
})();
