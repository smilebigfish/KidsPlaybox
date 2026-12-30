'use strict';
(()=>{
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
// 草坪幾何和出題。木樁從右上開始順時針編號，最上方是最後一根。
const CX=760,CY=460,R=290,TAU=2*Math.PI;
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('wombat-rope-lawn');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
const levels=[
 {name:'簡單',M:8,W:3,K:2,gap:.42,scale:.79},
 {name:'普通',M:8,W:4,K:2,gap:.42,scale:.74},
 {name:'困難',M:10,W:5,K:3,gap:.36,scale:.64}
];
const seq=n=>Array.from({length:n},(_,i)=>i);
const polar=(r,a)=>({x:CX+r*Math.cos(a),y:CY+r*Math.sin(a)});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const key=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
const cross=(a,b,q)=>(b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x);
const signed=(c,q)=>cross(c.start,c.end,q)/c.length;
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const pt=q=>q.x.toFixed(2)+' '+q.y.toFixed(2);
function template(M){
 const posts=seq(M).map(i=>polar(R,TAU*(i+1)/M-Math.PI/2)),chords=[];
 for(let a=0;a<M;a++)for(let b=a+2;b<M;b++){
  if(M-b+a<2)continue;
  const start=posts[a],end=posts[b];
  chords.push({a,b,start,end,id:key(a,b),length:distance(start,end)});
 }
 return {posts,chords};
}
const patterns={8:template(8),10:template(10)};
function assess(points,ropes){
 const keys=points.map(q=>ropes.reduce((value,c)=>2*value+Number(signed(c,q)>0),0));
 const solo=keys.map(v=>keys.indexOf(v)===keys.lastIndexOf(v));
 return {keys,solo,count:solo.filter(Boolean).length};
}
// 每個位元代表一對袋熊，聯集為全滿即代表任意兩隻都至少被一條繩分開。
function evaluate(level,points){
 const cfg=levels[level],{W,M,K}=cfg,{posts,chords}=patterns[M];
 const p={...cfg,level,posts,points,edges:{},answers:[],solutionChords:null};
 const full=(1<<(W*(W-1)/2))-1;
 const clean=[];
 for(const chord of chords){
  const sides=points.map(q=>signed(chord,q)),clearance=Math.min(...sides.map(Math.abs));
  let mask=0,bit=1;
  for(let i=0;i<W;i++)for(let j=i+1;j<W;j++){
   if((sides[i]>0)!==(sides[j]>0))mask|=bit;
   bit<<=1;
  }
  const c={...chord,mask,clearance};
  p.edges[c.id]=c;
  if(clearance>=R*.13&&mask)clean.push(c);
 }
 function find(at,group,covered){
  if(group.length===K){
   if(covered===full){
    const quality=Math.min(...group.map(c=>c.clearance));
    p.answers.push({ropes:group.slice(),quality});
   }
   return;
  }
  for(let i=at;i<=clean.length-K+group.length;i++){
   const c=clean[i],newMask=covered|c.mask;
   if(newMask===covered)continue;
   group.push(c);find(i+1,group,newMask);group.pop();
  }
 }
 find(0,[],0);
 if(p.answers.length){
  p.answers.sort((a,b)=>b.quality-a.quality);
  p.solutionChords=p.answers[0].ropes;
 }
 return p;
}
function fallback(level){
 const pts=[[[0,-173],[-156,100],[157,93]],[[0,-177],[172,0],[0,173],[-174,-1]],
  [[-160,-90],[0,-183],[164,-99],[-122,123],[124,122]]][level];
 return evaluate(level,pts.map(([x,y])=>({x:CX+x,y:CY+y})));
}
function generate(level){
 const cfg=levels[level];
 let best=null;
 for(let n=0;n<150;n++){
  const pts=[];
  for(let trial=0;trial<90&&pts.length<cfg.W;trial++){
   const q=polar(R*.756*Math.sqrt(Math.random()),TAU*Math.random());
   if(pts.every(b=>distance(q,b)>=R*cfg.gap+5))pts.push(q);
  }
  if(pts.length!==cfg.W)continue;
  const p=evaluate(level,pts);
  if(!p.solutionChords)continue;
  if(!best||best.answers[0].quality<p.answers[0].quality)best=p;
  if(best.answers[0].quality>=cfg.scale*80)return best;
 }
 return best||fallback(level);
}
// 圓盤逐繩分割成凸多邊形。房間著色和判定採用同一個有向距離函式。
const disk=seq(240).map(i=>polar(R+.25,TAU*i/240));
function clip(poly,c,side){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=signed(c,a)*side,v=signed(c,b)*side;
  if(u>=0)out.push(a);
  if((u<0)!==(v<0)){
   const t=u/(u-v);
   out.push({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)});
  }
 }
 return out;
}
function rooms(ropes){
 let cells=[{points:disk,value:0}];
 for(const c of ropes){
  const out=[];
  for(const cell of cells)for(let bit=0;bit<2;bit++){
   const points=clip(cell.points,c,bit?1:-1);
   // 三線共點時略過因浮點誤差產生的零面積區塊。
   if(points.length>=3&&points.some((q,i)=>Math.abs(cross(points[0],q,points[(i+1)%points.length]))>1e-7))out.push({points,value:2*cell.value+bit});
  }
  cells=out;
 }
 return cells;
}
function suggestion(p,ropes){
 let best=-1,answer;
 for(const a of p.answers){
  const keep=a.ropes.filter(c=>ropes.includes(c)),score=keep.length*1000+a.quality;
  if(score>best){best=score;answer=a.ropes}
 }
 const choices=answer.filter(c=>!ropes.includes(c));
 const replace=ropes.filter(c=>!answer.includes(c));
 if(ropes.length===p.K){
  for(const c of choices)for(const old of replace){
   if([c.a,c.b].some(i=>i===old.a||i===old.b))return {c,old};
  }
 }
 return {c:choices[0],old:ropes.length===p.K?replace[0]:null};
}
let p,ropes=[],selected=-1,won=false,posts=[],animals=[],solos=[],pointer=null;
let hintTimer=0,rejectTimer=0,hold=null,progress=0,holdFrame=0,keyHold=false;
const circumference=Math.PI*126;
const shift=(x,y)=>'translate('+x+' '+y+')';
const pos=(q,k=1)=>shift(q.x,q.y)+' scale('+k+')';
const scale=el=>el.getScreenCTM().a;
function soundRope(freq){
 sound(freq,322,.093,freq*.96,0,true);sound(freq*2,135,.026,freq*1.87,5);
}
function pegSound(){sound(358,88,.07,205);sound(687,66,.047,530)}
function leaves(q,n,r){
 if(reduced.matches)return;
 for(let i=0;i<n;i++){
  const a=TAU*i/n,rad=r*(.62+Math.random()*.6),x=rad*Math.cos(a),y=rad*Math.sin(a);
  const g=temp(group($('fx'),q.x,q.y),1320),child=group(g);
  if(i%3===0)add('path',{d:'M-9 7Q-11-10 10-8Q8 8-9 7',fill:i%2?'#f3bf56':'#f1de74'},child);
  else ref(child,'spark',0,0,.32+Math.random()*.49,{fill:i%2?'#ffcd55':'#fff8cf',stroke:'#e9b045','stroke-width':1.25});
  animate(child,[{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.29},{opacity:0,transform:'translate('+x+'px,'+y+'px) rotate('+i*64+'deg)'}],975,Math.random()*195);
 }
}
function renderStatic(){
 $('level').textContent=p.name;
 set($('diffPlaque'),'aria-label','目前難度'+p.name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
 $('pins').replaceChildren();$('sprouts').replaceChildren();$('animals').replaceChildren();
 posts=p.posts.map((q,i)=>{
  const a=TAU*(i+1)/p.M-Math.PI/2,label=polar(R+50,a);
  const g=group($('pins'),q.x,q.y,{id:'post'+i,class:'post',role:'button',tabindex:0,'aria-label':'木樁 '+(i+1)});
  const outer=circ(g,36,'#ffea9e',{opacity:.38,display:'none'});
  const ring=circ(g,33,'none',{stroke:'#f6ad37','stroke-width':5,display:'none'});
  const peg=ref(g,'stump',0,0,1,{class:'peg'});
  add('text',{x:label.x-q.x,y:label.y-q.y+11,'font-size':34,'stroke-width':1.4,stroke:'#304851'},g).textContent=i+1;
  circ(g,38,'transparent',{class:'hit'});
  circ(g,21,'transparent',{class:'hit',cx:label.x-q.x,cy:label.y-q.y});
  return {g,outer,ring,peg};
 });
 for(const k of [.47,1.43,2.65,4.64,5.38,6.72,7.55]){
  const angle=TAU*k/8,q=polar(R+6,angle);
  if(p.posts.every(a=>distance(a,q)>51))
   ref($('sprouts'),'sprout',0,0,1,{transform:pos(q,.77)+' rotate('+(angle*180/Math.PI+90)+')'});
 }
 animals=p.points.map((q,i)=>{
  const holder=group($('animals'),q.x,q.y);
  const sx=p.scale,dir=q.x>CX?-1:1;
  add('ellipse',{rx:66*sx,ry:12*sx,cy:44*sx,fill:'#59713a',opacity:.22},holder);
  const halo=add('ellipse',{rx:73*sx,ry:66*sx,fill:'none',stroke:'#f4a261','stroke-width':3.1,'stroke-dasharray':'7 5',class:'warn'},holder);
  const body=group(holder);
  ref(body,'wombat',0,0,1,{transform:'scale('+(dir*sx)+' '+sx+')'});
  return {body,holder,halo};
 });
}
function updateLawn(){
 const g=$('regions');g.replaceChildren();
 if(ropes.length){
  const palettes=[[],['#c7e0ae','#a8cc88'],['#d6e8bb','#9bc27b','#b1ce83','#c8de93'],['#dcebbf','#a2c77d','#a9cb87','#d4e8ae','#9bc27b','#c7e0ae','#d8e29b','#b1ca7f']];
  for(const cell of rooms(ropes)){
   add('path',{d:'M'+cell.points.map(pt).join('L')+'Z',fill:palettes[ropes.length][cell.value]},g);
  }
 }
 $('tufts').replaceChildren();
 for(let i=0;i<31;i++){
  const r=78+(i*67)%184,q=polar(r,i*2.4+.12);
  if(p.points.some(a=>distance(a,q)<83)||ropes.some(c=>Math.abs(signed(c,q))<26))continue;
  ref($('tufts'),'grass',q.x,q.y,.36+(i%5)*.112,{opacity:.32+(i%3)*.065});
 }
}
function braid(g,a,b,preview=false){
 const len=distance(a,b),angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
 const h=group(g,0,0,{transform:shift(a.x,a.y)+' rotate('+angle+')'});
 const d='M0 0H'+len;
 if(!preview)line(h,d,'#5e5528',15,{transform:'translate(0 3)',opacity:.23});
 line(h,d,'#956939',14.5);
 add('rect',{x:0,y:-5.75,width:len,height:11.5,rx:5,fill:'url(#braid)'},h);
 line(h,d,'#fff0b7',1.9,{transform:'translate(0 -4)',opacity:.48});
 if(!preview)line(h,d,'transparent',31,{class:'ropeHit','pointer-events':'stroke'});
 return h;
}
function drawRopes(){
 $('ropes').replaceChildren();
 ropes.forEach(c=>{
  const g=group($('ropes'),0,0,{class:'rope',id:'tie'+c.id,role:'button',tabindex:won?-1:0,'aria-label':'拆下木樁 '+(c.a+1)+' 和 '+(c.b+1)+' 之間的繩子'});
  braid(g,c.start,c.end);
  if(won)g.style.cursor='default';
 });
}
function mark(selectedPost=selected,snap=-1){
 posts.forEach(({g,outer,ring},i)=>{
  const lit=i===selectedPost||i===snap;
  set(g,'aria-pressed',lit);show(outer,lit);show(ring,lit);
  set(ring,'stroke',i===snap?'#fff8c1':'#f4b345');
 });
}
function badges(){
 const groupEl=$('badges');groupEl.replaceChildren();
 solos.forEach((solo,i)=>{
  const a=animals[i];show(a.halo,!solo);if(!solo)return;
  const q=p.points[i],d=q.x>CX?-1:1,k=p.scale;
  const positions=[[56*d,41],[-53*d,39],[57*d,-42],[-48*d,-39],[0,58],[0,-58]];
  let best=-Infinity,loc;
  for(const [x,y] of positions){
   const v={x:q.x+x*k,y:q.y+y*k};
   const margin=Math.min(R-distance(v,{x:CX,y:CY})-9,...ropes.map(c=>Math.abs(signed(c,v))-6),...p.points.map((b,j)=>j===i?Infinity:distance(b,v)-50*k));
   const score=Math.min(margin,23)-(x===0?3:0);
   if(score>best){best=score;loc=v}
  }
  ref(groupEl,'check',loc.x,loc.y,p.level===2?.8:.94);
 });
}
function plaque(n){
 $('status').textContent='已分 '+n+' / '+p.W+' 房';
 $('limit').textContent='繩子：'+ropes.length+' / '+p.K+' 條';
 const g=$('houses');g.replaceChildren();
 for(let i=0;i<p.W;i++){
  const top=p.W===5?3:2,row=i<top?0:1,num=row?p.W-top:top;
  const x=62+((row?i-top:i)-(num-1)/2)*36;
  ref(g,'house',x,row?75:37,p.W===5?.78:.9,{fill:i<n?'#8bbc69':'#eee3c8',stroke:i<n?'#7da35d':'#d8cbae','stroke-width':1});
 }
 const text=won?['太棒了！每隻袋熊','都有自己的房間！']:ropes.length===p.K?['還有袋熊擠在一起，','拉動繩子重切試試！']:['拉繩連木樁，','每隻袋熊一間房！'];
 $('tip').replaceChildren();
 text.forEach((str,i)=>add('tspan',{x:0,y:i?24:-16,'font-size':str.length>=9?25.5:27},$('tip')).textContent=str);
}
function bounce(el,amount=12){
 animate(el,[{transform:'translateY(0)'},{transform:'translateY(-'+amount+'px)'},{transform:'translateY(0)'}],380);
}
function shake(el){
 animate(el,[0,-5,4,-3,0].map(v=>({transform:'translateX('+v+'px)'})),370);
}
function update(feedback=true){
 const result=assess(p.points,ropes),previous=solos;
 solos=result.solo;
 won=result.count===p.W&&ropes.length<=p.K&&ropes.every(c=>c.clearance>=R*.13);
 stage.classList.toggle('win',won);
 set($('hint'),'aria-disabled',won);$('hint').style.opacity=won?.5:1;show($('next'),won);
 posts.forEach(({g})=>{set(g,'aria-disabled',won);g.style.cursor=won?'default':'grab'});
 mark();updateLawn();drawRopes();badges();plaque(result.count);
 $('stars').replaceChildren();
 if(!won){
  const earned=Math.ceil(2*result.count/(p.W-1));
  const before=Math.ceil(2*previous.filter(Boolean).length/(p.W-1));
  for(let i=0;i<earned;i++){
   const s=ref(group($('stars'),43*i,0),'star');
   if(i>=before)animate(s,[{transform:'scale(.25)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],320,i*75);
  }
 }
 if(!feedback)return;
 let chimes=0;
 animals.forEach((a,i)=>{
  if(won||solos[i]&&!previous[i]){
   bounce(a.body,won?16:11);
   if(!won){sound(784+chimes++*110,360,.072,undefined,100);leaves(p.points[i],5,77)}
  }else if(!solos[i])shake(a.body);
 });
 if(won){
  for(let i=0;i<3;i++){
   const g=group($('stars'),43*i,0),s=ref(g,'star');
   animate(s,[{transform:'scale(.1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],436,i*126);
  }
  notes([523.25,659.25,783.99,1046.5],128,446,.109,true);
  leaves({x:CX,y:CY},38,399);leaves({x:1370,y:605},11,143);
  animate($('next'),[{opacity:0},{opacity:1}],410,80);
 }
}
function clearGuides(){
 clearTimeout(hintTimer);clearTimeout(rejectTimer);$('guides').replaceChildren();$('preview').replaceChildren();
 for(const c of ropes){const g=$('tie'+c.id);if(g)set(g,'opacity',1)}
}
function limitPulse(){
 const el=$('limit');animate(el,[{fill:'#73654e'},{fill:'#e48c2e'},{fill:'#73654e'}],570);
 shake(el);sound(294,155,.058,335);
}
function blocked(c){
 const g=$('preview');g.replaceChildren();
 if(c){
  line(g,'M'+pt(c.start)+'L'+pt(c.end),'#fff4ca',11,{opacity:.71});
  line(g,'M'+pt(c.start)+'L'+pt(c.end),'#ed9c41',6,{'stroke-dasharray':'8 10'});
  p.points.forEach((q,i)=>{if(Math.abs(signed(c,q))<R*.13){shake(animals[i].body);circ(g,55,'none',{cx:q.x,cy:q.y,stroke:'#f3a345','stroke-width':4,'stroke-dasharray':'7 5'})}});
 }
 sound(284,172,.055,226);
 clearTimeout(rejectTimer);rejectTimer=setTimeout(()=>g.replaceChildren(),733);
}
function hint(){
 if(won)return;
 clearGuides();selected=-1;mark();
 const {c,old}=suggestion(p,ropes),g=$('guides');
 if(!c)return;
 if(old){
  const tie=$('tie'+old.id);if(tie)set(tie,'opacity',.38);
  const joint=[c.a,c.b].find(v=>v===old.a||v===old.b);
  if(joint===undefined){
   const pt1={x:old.start.x*.72+old.end.x*.28,y:old.start.y*.72+old.end.y*.28};
   const crossMark=group(g,pt1.x,pt1.y);
   circ(crossMark,15,'#e79b54',{stroke:'#fff9e4','stroke-width':3});
   line(crossMark,'M-6-6L6 6M-6 6L6-6','#fff',3.8);
  }else{
   const q=p.posts[old.a===joint?old.b:old.a];
   circ(g,32,'none',{cx:q.x,cy:q.y,stroke:'#e98658','stroke-width':4,'stroke-dasharray':'6 7'});
  }
 }
 const path='M'+pt(c.start)+'L'+pt(c.end);
 line(g,path,'#fff3a9',22,{filter:'url(#glow)',opacity:.85});
 line(g,path,'#fffbe2',11);
 line(g,path,'#eaa536',7,{'stroke-dasharray':'13 10',class:'dashes'});
 for(const q of [c.start,c.end]){
  circ(g,32,'none',{cx:q.x,cy:q.y,stroke:'#fff2b5','stroke-width':10});
  circ(g,32,'none',{cx:q.x,cy:q.y,stroke:'#efad3c','stroke-width':5,class:'highlight'});
 }
 notes([587.33,739.99,880],67,248,.071);
 hintTimer=setTimeout(clearGuides,1400);
}
function begin(level,reset=false){
 clearGuides();$('fx').replaceChildren();selected=-1;ropes=[];solos=[];
 if(!reset)p=generate(level);
 renderStatic();update(false);
}
function between(i,j){return p.edges[key(i,j)]}
function other(c,v){return c.a===v?c.b:c.a}
function ties(i){return ropes.filter(c=>i===c.a||i===c.b)}
function chooseTie(i,point){
 const candidates=ties(i);
 const old=p.posts[i];
 if(candidates.length<2||distance(old,point)<8)return candidates.at(-1);
 const score=c=>{
  const q=p.posts[other(c,i)];
  return ((q.x-old.x)*(point.x-old.x)+(q.y-old.y)*(point.y-old.y))/c.length;
 };
 return candidates.sort((a,b)=>score(b)-score(a))[0];
}
function remove(c){
 if(won||!ropes.includes(c))return;
 clearGuides();selected=-1;ropes=ropes.filter(x=>x!==c);update();
 sound(472,209,.086,256,0,true);
}
function place(a,b,moving=null){
 if(won)return false;
 clearGuides();selected=-1;mark();
 const c=between(a,b);
 if(!c||ropes.includes(c)){
  if(c!==moving){shake(posts[b].peg);sound(307,107,.048,243)}
  return false;
 }
 if(!moving&&ropes.length>=p.K){limitPulse();return false}
 if(c.clearance<R*.13){blocked(c);return false}
 if(moving)ropes=ropes.map(r=>r===moving?c:r);
 else ropes.push(c);
 soundRope(490-135*c.length/(2*R));update();
 animate($('tie'+c.id),[0,-2,2,-1,0].map(v=>({transform:'translateY('+v+'px)'})),245);
 return true;
}
function tap(i){
 if(won)return;
 clearGuides();
 if(i===selected){selected=-1;mark();return}
 if(selected<0){
  if(ropes.length>=p.K&&!ties(i).length){limitPulse();return}
  selected=i;mark();pegSound();return;
 }
 const a=selected;
 if(ropes.length===p.K){
  const candidates=ties(a),old=candidates.find(c=>{
   const next=between(other(c,a),i);return next&&!ropes.includes(next)&&next.clearance>=R*.13;
  })||candidates.at(-1);
  if(old){place(other(old,a),i,old);return}
 }
 place(a,i);
}
function nearest(q,r=39,validate=()=>true){
 let winner=-1,best=r;
 p.posts.forEach((post,i)=>{
  const d=distance(post,q);if(d<=best&&validate(i)){winner=i;best=d}
 });
 return winner;
}
function nearRope(q){
 let result=null,dist=19;
 for(const c of ropes){
  const t=((q.x-c.start.x)*(c.end.x-c.start.x)+(q.y-c.start.y)*(c.end.y-c.start.y))/(c.length*c.length);
  const diff=Math.abs(signed(c,q));
  if(t>0&&t<1&&diff<=dist){dist=diff;result=c}
 }
 return result;
}
function preview(a,q,old){
 const g=$('preview');g.replaceChildren();
 const b=nearest(q,52,k=>{
  const c=between(a,k);return c&&(!ropes.includes(c)||c===old);
 });
 const end=b>=0?p.posts[b]:q,c=b>=0?between(a,b):null;
 if(old)set($('tie'+old.id),'opacity',.18);
 mark(a,b);
 const path='M'+pt(p.posts[a])+'L'+pt(end);
 const danger=p.points.some(point=>{
  const A=p.posts[a],d=distance(A,end);
  if(!d)return false;
  const dot=(point.x-A.x)*(end.x-A.x)+(point.y-A.y)*(end.y-A.y);
  return dot>0&&dot<d*d&&Math.abs(cross(A,end,point))/d<R*.13;
 });
 if(danger){
  line(g,path,'#fff6ca',11,{opacity:.7});
  line(g,path,'#e49237',6,{'stroke-dasharray':'9 8'});
 }else{
  const braidGroup=braid(g,p.posts[a],end,true);set(braidGroup,'opacity',b===-1?.66:.95);
 }
 if(b===-1)circ(g,15,'#f5b646',{cx:end.x,cy:end.y,stroke:'#fff9ef','stroke-width':4});
 return b;
}
function act(id){
 if(id==='sound')mute();
 else if(id==='hint')hint();
 else if(id==='next'&&won){begin(p.level);notes([523,659],81,170,.079)}
 else if(id==='diffPlaque')window.KPBDiffPicker?.open();
 else if(id.startsWith('post'))tap(+id.slice(4));
 else if(id.startsWith('tie'))remove(p.edges[id.slice(3)]);
}
set($('ring'),'stroke-dasharray',circumference);
function ring(n){
 progress=n;set($('ring'),'stroke-dashoffset',circumference*(1-n));set($('ring'),'visibility',n>0?'visible':'hidden');
}
function resetNow(){
 hold=null;cancelAnimationFrame(holdFrame);ring(0);begin(p.level,true);notes([494,392,294],84,176,.065);
}
function startHold(){
 if(hold!==null)return;
 cancelAnimationFrame(holdFrame);ring(0);hold=performance.now();
 function tick(){
  if(hold===null)return;
  const n=Math.min(1,(performance.now()-hold)/800);
  if(n>=1){resetNow();return}
  ring(n);holdFrame=requestAnimationFrame(tick);
 }
 tick();
}
function stopHold(cancel=false){
 if(hold===null)return;
 if(!cancel&&performance.now()-hold>=800){resetNow();return}
 hold=null;cancelAnimationFrame(holdFrame);
 const t=performance.now(),value=progress;
 function fade(){
  const n=Math.max(0,1-(performance.now()-t)/150);
  ring(value*n);if(n>0)holdFrame=requestAnimationFrame(fade);
 }
 fade();
}
const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
const control=el=>el?.closest?.('.btn,.post,.rope');
function down(e){
 if(pointer||keyHold||e.button!==0)return;
 e.preventDefault();unlock();
 const el=control(e.target),q=local(e),id=el?.id||'';
 const state={id:e.pointerId,el,start:q,drag:false,i:-1,rope:null};
 if(el?.classList.contains('btn')){
  state.button=true;el.classList.add('down');
  if(id==='reset')startHold();
 }else{
  if(won)return;
  clearGuides();
  state.i=id.startsWith('post')?+id.slice(4):nearest(q);
  if(state.i<0){
   state.rope=nearRope(q);
   if(!state.rope){selected=-1;mark();return}
  }else{
   state.chosen=chooseTie(state.i,q);
   mark(state.i);
  }
 }
 pointer=state;stage.setPointerCapture(e.pointerId);
}
function move(e){
 const t=pointer;
 if(!t||t.id!==e.pointerId)return;
 const q=local(e);
 if(t.button){
  if(t.el.id==='reset'&&Math.hypot(q.x-1480,q.y-111)>85)stopHold(true);
  return;
 }
 if(!t.drag&&distance(q,t.start)>Math.max(13,6/scale(stage))){
  t.drag=true;
  if(t.rope){
   const c=t.rope;t.i=distance(c.start,t.start)<distance(c.end,t.start)?c.a:c.b;t.chosen=c;
  }
  t.old=t.chosen||null;t.anchor=t.old?other(t.old,t.i):t.i;
  selected=-1;pegSound();
  if(!t.old&&ropes.length===p.K){t.blocked=true;limitPulse();mark();return}
 }
 if(!t.drag||t.blocked)return;
 const snap=preview(t.anchor,q,t.old);
 if(snap>=0&&snap!==t.snap)pegSound();
 t.snap=snap;
}
function up(e){
 if(pointer?.id!==e.pointerId)return;
 move(e);const t=pointer;pointer=null;
 if(t.button){
  t.el.classList.remove('down');
  if(t.el.id==='reset')stopHold();
  else if(control(document.elementFromPoint(e.clientX,e.clientY))===t.el)act(t.el.id);
  return;
 }
 if(t.blocked)return;
 if(t.drag){
  clearGuides();mark();
  if(t.snap>=0)place(t.anchor,t.snap,t.old);
  else if(t.old)sound(320,126,.057,272);
 }else if(t.rope)remove(t.rope);
 else tap(t.i);
}
function cancel(e){
 if(e?.pointerId!==undefined&&pointer?.id!==e.pointerId)return;
 pointer?.el?.classList.remove('down');pointer=null;keyHold=false;stopHold(true);
 clearGuides();mark();
}
stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',cancel);
stage.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer?.id)cancel(e)});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('click',e=>{if(e.detail===0&&!pointer){const el=control(e.target);if(el){unlock();act(el.id)}}});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||pointer||keyHold)return;
 const k=e.key;const el=control(e.target);
 if(k==='Escape'){selected=-1;mark();clearGuides();return}
 if(k==='?'||k.toLowerCase()==='h'){unlock();hint();return}
 if(/^[0-9]$/.test(k)){const n=k==='0'?10:Number(k);if(n<=p.M){unlock();tap(n-1)}return}
 if(k==='Backspace'||k==='Delete'){e.preventDefault();if(ropes.length)remove(ropes.at(-1));return}
 if(k!=='Enter'&&k!==' ')return;
 e.preventDefault();unlock();
 if(el?.id==='reset'){keyHold=true;startHold()}
 else if(won&&(!el||el.id.startsWith('post')))act('next');
 else if(el)act(el.id);
});
window.addEventListener('keyup',e=>{if(keyHold&&(e.key==='Enter'||e.key===' ')){keyHold=false;stopHold()}});
window.addEventListener('blur',cancel);window.addEventListener('resize',cancel);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.SELF_CHECK=()=>{
 const failures=[];let tested=0;
 for(let l=0;l<3;l++)for(let j=0;j<10;j++){
  tested++;
  try{
   const b=generate(l),a=b.solutionChords;
   if(!a||a.length!==b.K||new Set(a.map(c=>c.id)).size!==b.K)throw Error('繩子數量');
   if(b.points.some((q,i)=>distance(q,{x:CX,y:CY})>R*.76||b.points.some((v,k)=>i!==k&&distance(q,v)<R*b.gap)))throw Error('袋熊間距');
   if(a.some(c=>c.b-c.a<2||c.b-c.a>b.M-2||b.points.some(q=>Math.abs(signed(c,q))<R*.13)))throw Error('繩子間距');
   if(new Set(assess(b.points,a).keys).size!==b.W)throw Error('分房');
  }catch(err){failures.push(levels[l].name+' '+(j+1)+' '+err.message)}
 }
 if(hold===null&&progress===0&&(+ $('ring').getAttribute('stroke-dashoffset')!==circumference||$('ring').getAttribute('visibility')!=='hidden'))failures.push('重置環');
 return {ok:!failures.length,tested,failures};
};
window.KPBDiffPicker?.mount({
 getDiff:()=>DIFFS[p?.level??readDiff()],
 setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===p?.level)return;store.set('diff',key);begin(i);pegSound()}
});
ring(0);begin(readDiff());
})();
