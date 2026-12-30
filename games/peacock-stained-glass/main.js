'use strict';
(()=>{
// 花窗的節點和實際共用的木邊同時建立，避免圖案和判定不一致。
const families=[
 ['W4',4,5,8],['W6',6,7,12],['W8',8,9,16],
 ['W5',5,6,10],['DualCore-5',5,7,13],['Stagger-2R-3',3,7,15],
 ['Stagger-2R-4',4,9,20],['Stagger-2R-5',5,11,25],['Stagger-2R-6',6,13,30]
];
const tiers=['easy','normal','hard'],labels=['簡單','普通','困難'],store=window.KPBStorage('peacock-stained-glass');
function readDiff(){const i=tiers.indexOf(store.get('diff'));return i>=0?i:0}
const seq=n=>Array.from({length:n},(_,i)=>i);
function mix(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const polar=(r,a)=>[710+r*Math.cos(a),432+r*Math.sin(a)];
const pt=p=>p.map(v=>+v.toFixed(3)).join(' ');
const cubic=(a,b,c,d)=>[a,b,c,d];
const rev=s=>s.slice().reverse();
const curve=s=>s.length===2?'L'+pt(s[1]):'C'+s.slice(1).map(pt).join(' ');
const trace=(...segments)=>'M'+pt(segments[0][0])+segments.map(curve).join('');
const polygon=(...segments)=>trace(...segments)+'Z';
const edgeName=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
function shape(id,rotation=0){
 const [topoId,m,n]=families[id],index=Math.floor(id/3),tier=tiers[index],k=index?4:3;
 const dual=id===4,stagger=id>=5;
 const step=Math.PI*2/m,angle=i=>rotation-Math.PI/2+i*step;
 const adj=seq(n).map(()=>[]),edges=[],seams={},polygons=[],marks=[];
 function join(a,b,...s){
  adj[a].push(b);adj[b].push(a);edges.push([a,b]);seams[edgeName(a,b)]=trace(...s);
 }
 const radius=dual?134:stagger?76:96;
 const a=i=>polar(radius,angle(i));
 function circleArc(i,j){
  const len=4/3*Math.tan((j-i)*step/4)*radius;
  const handle=(x,l)=>{const [u,v]=a(x);return [u-l*Math.sin(angle(x)),v+l*Math.cos(angle(x))]};
  return cubic(a(i),handle(i,len),handle(j,-len),a(j));
 }
 const inner=seq(m).map(i=>dual&&([0,2].includes(i))?[circleArc(i-.5,i),circleArc(i,i+.5)]:[circleArc(i-.5,i+.5)]);
 if(dual){
  const split=[a(0),a(2)];
  polygons[0]=polygon(inner[0][1],...inner[1],inner[2][0],rev(split));
  polygons[1]=polygon(inner[2][1],...inner[3],...inner[4],inner[0][0],split);
  join(0,1,split);
  marks.push([polar(82,angle(1)),polar(107,angle(1)),.77],[polar(29,angle(3.5)),polar(96,angle(3.5)),1.02]);
 }else{
  polygons[0]=polygon(...inner.flat());
  marks.push([[710,432],polar(radius*.66,-Math.PI/4),stagger?.9:1.2]);
 }
 // 花瓣尖端和花瓣間的弧線，完全共用端點。
 const base=stagger?1+m:dual?2:1;
 const valley=stagger?235:(m===4?200:m===5?207:216);
 const top=i=>polar(274,angle(i+(stagger?.5:0)));
 const notch=i=>polar(valley,angle(i+(stagger?0:-.5)));
 const tipL=i=>cubic(notch(i),polar(valley+33,angle(i+(stagger?0:-.5)+.12)),polar(271,angle(i+(stagger?0:-.5)+.35)),top(i));
 const tipR=i=>cubic(top(i),polar(271,angle(i+(stagger?.5:0)+.15)),polar(valley+33,angle(i+(stagger?.5:0)+.38)),notch(i+1));
 const rim=[];
 if(!stagger){
  const side=i=>cubic(a(i-.5),polar(radius+33,angle(i-.5+.044)),polar(valley-34,angle(i-.5+.044)),notch(i));
  for(let i=0;i<m;i++){
   const v=base+i,t=base+(i+1)%m;
   const left=tipL(i),right=tipR(i);
   polygons[v]=polygon(...inner[i],side(i+1),rev(right),rev(left),rev(side(i)));
   join(v,t,side(i+1));
   if(dual&&i===0){join(1,v,inner[i][0]);join(0,v,inner[i][1])}
   else if(dual&&i===2){join(0,v,inner[i][0]);join(1,v,inner[i][1])}
   else join(dual&&i>2?1:0,v,...inner[i]);
   marks[v]=[polar(dual?190:174,angle(i)),polar(241,angle(i)),m===8?.9:1.05];
   rim.push(left,right);
  }
 }else{
  const valley2=i=>polar(m===3?136:145,angle(i-.5));
  const crown=i=>polar(181,angle(i));
  const stem=i=>[a(i-.5),valley2(i)];
  const L=i=>cubic(valley2(i),polar(166,angle(i-.39)),polar(180,angle(i-.16)),crown(i));
  const R=i=>cubic(crown(i),polar(180,angle(i+.16)),polar(166,angle(i+.39)),valley2(i+1));
  const rail=i=>[crown(i),notch(i)];
  for(let i=0;i<m;i++){
   const u=i+1,un=1+(i+1)%m,v=base+i,vn=base+(i+1)%m;
   polygons[u]=polygon(...inner[i],stem(i+1),rev(R(i)),rev(L(i)),rev(stem(i)));
   polygons[v]=polygon(R(i),L(i+1),rail(i+1),rev(tipR(i)),rev(tipL(i)),rev(rail(i)));
   join(0,u,...inner[i]);join(u,un,stem(i+1));join(v,u,R(i));join(v,un,L(i+1));join(v,vn,rail(i+1));
   marks[u]=[polar(123,angle(i)),polar(117,angle(i+.26)),.67];
   marks[v]=[polar(207,angle(i+.5)),polar(212,angle(i+.76)),.79];
   rim.push(tipL(i),tipR(i));
  }
 }
 return {id,tier,index,n,k,topoId,adj,edges,seams,polygons,marks,rim:polygon(...rim),rotation};
}
// DSATUR。選點時先看相鄰的顏色數量，再比較鄰居數量。
function solveColoring(n,adj,k,fixed={},limit=1,random=false,prefer=null){
 const a=new Int8Array(n).fill(-1),none={count:0,solution:null};
 for(const [u,c] of Object.entries(fixed)){
  if(!Number.isInteger(+u)||+u<0||+u>=n||!Number.isInteger(c)||c<0||c>=k)return none;
  a[u]=c;
 }
 for(let v=0;v<n;v++)if(a[v]>=0&&adj[v].some(w=>a[w]===a[v]))return none;
 let count=0,solution=null;
 const order=random?mix(seq(n)):seq(n);
 function search(){
  if(count>=limit)return;
  let v=-1,score=-1,blocked;
  for(const u of order){
   if(a[u]>=0)continue;
   let mask=0,s=0;
   for(const w of adj[u])if(a[w]>=0&&!(mask&(1<<a[w]))){mask|=1<<a[w];s++}
   const rank=s*16+adj[u].length;
   if(rank>score){v=u;score=rank;blocked=mask}
  }
  if(v<0){count++;if(!solution)solution=Array.from(a);return}
  const colors=random?mix(seq(k)):seq(k);
  if(prefer&&prefer[v]>=0)colors.unshift(...colors.splice(colors.indexOf(prefer[v]),1));
  for(const c of colors)if(!(blocked&(1<<c))){
   a[v]=c;search();a[v]=-1;
   if(count>=limit)return;
  }
 }
 search();return {count,solution};
}
const clashes=(p,c)=>p.edges.filter(([u,v])=>c[u]>=0&&c[u]===c[v]);
const valid=(p,c)=>c.length===p.n&&c.every(x=>Number.isInteger(x)&&x>=0&&x<p.k)&&!clashes(p,c).length&&Object.entries(p.fixed).every(([v,x])=>c[v]===x);
const blank=p=>seq(p.n).map(v=>p.fixed[v]??-1);
function generate(index,last=-1,forced){
 const pool=seq(3).map(i=>index*3+i).filter(i=>i!==last),id=forced??mix(pool)[0];
 const m=families[id][1];
 const p=shape(id,Math.random()*Math.PI*2/m);
 p.solution=solveColoring(p.n,p.adj,p.k,{},1,true).solution;
 p.fixed={};
 for(const v of mix(seq(p.n)).slice(0,id===0?1:2))p.fixed[v]=p.solution[v];
 if(!valid(p,p.solution)||!solveColoring(p.n,p.adj,p.k,p.fixed).count)throw Error('無解的花窗');
 return p;
}
// 保留玩家已完成的配色。若局部沒有衝突卻無法延伸，找出最少需改動的格子。
function recommend(p,c){
 const bad=clashes(p,c).flat(),canChange=v=>!(v in p.fixed);
 if(bad.length){
  const choices=bad.filter(v=>canChange(v)&&c[v]!==p.solution[v]);
  const v=choices.find(u=>p.adj[u].every(w=>c[w]!==p.solution[u]))??choices[0];
  return [v,p.solution[v]];
 }
 const current=c.flatMap((x,v)=>x>=0&&canChange(v)?[v]:[]);
 const solve=given=>solveColoring(p.n,p.adj,p.k,given,1,false,c).solution;
 const given={...p.fixed};current.forEach(v=>given[v]=c[v]);
 let answer=solve(given);
 if(answer){
  const empty=seq(p.n).filter(v=>c[v]===-1);
  empty.sort((i,j)=>p.adj[j].filter(u=>c[u]>=0).length-p.adj[i].filter(u=>c[u]>=0).length||p.adj[j].length-p.adj[i].length);
  return empty.length?[empty[0],answer[empty[0]]]:null;
 }
 function relax(at,left){
  if(!left)return solve(given);
  for(let i=at;i<=current.length-left;i++){
   const v=current[i];delete given[v];const result=relax(i+1,left-1);given[v]=c[v];if(result)return result;
  }
 }
 for(let i=1;!answer&&i<=current.length;i++)answer=relax(0,i);
 // 若兩片需要互換，先用同色點一下清空其中一片，防止指引往返。
 const change=current.filter(u=>answer[u]!==c[u]);
 const v=change.find(u=>p.adj[u].every(w=>c[w]!==answer[u]));
 return v===undefined?[change[0],c[change[0]]]:[v,answer[v]];
}
function SELF_CHECK(){
 const failures=[];
 families.forEach(([name,m,n,e],id)=>{
  try{
   const p=generate(Math.floor(id/3),-1,id);
   if(p.polygons.length!==n||p.edges.length!==e||Object.keys(p.seams).length!==e||!p.edges.every(([a,b])=>p.adj[b].includes(a)&&p.adj[a].includes(b)&&p.seams[edgeName(a,b)]))throw Error('木框接邊');
   if(solveColoring(n,p.adj,p.k-1,{}).count||!solveColoring(n,p.adj,p.k,{}).count)throw Error('色數');
   if(!valid(p,p.solution)||Object.keys(p.fixed).length!==(id===0?1:2)||clashes(p,blank(p)).length)throw Error('固定片');
  }catch(err){failures.push(name+' '+err.message)}
 });
 console.log('SELF_CHECK: '+(9-failures.length)+'/9 topologies verified');
 return {ok:failures.length===0,tested:9,failures};
}
window.ENGINE={solveColoring,generate,valid,clashes,recommend};window.SELF_CHECK=SELF_CHECK;
SELF_CHECK();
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
const icons=['dots','sun','waves','spark'],names=['珊瑚圓點','琥珀太陽','藍綠波浪','紫色星芒'];
const ink=['#9d4630','#aa6c20','#2e6770','#65486f'];
let puzzle,colors,active,records,won,hoverHint=null,hintTimer=0,panes=[],wells=[],pins={},dots=[],stroke=null;
let audio=null,enabled=true,lastErase=null;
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
const tailParts=[110,94,77,59,41,23,5].map((angle,i)=>{
 const g=group($('tail'),0,0,{transform:'rotate('+angle+')',color:['#589d9d','#9880b0','#af83af','#65a7ad','#efbd59','#df826b','#b28eb5'][i]});
 const part=group(g);ref(part,'feather',0,0,[.74,.91,1,1.03,1.04,1,.91][i]);
 return part;
});
function scatter(x,y,count,span=60){
 if(reduced.matches)return;
 for(let i=0;i<count;i++){
  const t=(i+.15)*2*Math.PI/count,r=span*(.55+.45*Math.random());
  const g=temp(group($('fx'),x+Math.cos(t)*r,y+Math.sin(t)*r),1150);
  const star=ref(g,'twinkle',0,0,.22+Math.random()*.47,{fill:i%2?'#fff5b7':'#ffcd52',stroke:'#e7a83b','stroke-width':2});
  animate(g,[{opacity:0},{opacity:1,offset:.26},{opacity:0}],860,Math.random()*160);
  animate(star,[{transform:'scale(.15)'},{transform:'rotate(20deg) scale(.68)'},{transform:'rotate(45deg) translateY(-13px) scale(.03)'}],1000);
 }
}
function fan(cheer=false){
 tailParts.forEach((g,i)=>{
  g.getAnimations?.().forEach(a=>a.cancel());
  const turn=(3-i)*6.4;
  animate(g,[{transform:'scale(1)'},{transform:'rotate('+turn+'deg) scale(1.095)',offset:.34},{transform:'rotate('+(turn*.9)+'deg) scale(1.075)',offset:.67},{transform:'scale(1)'}],cheer?1700:1000,i*24);
 });
 animate($('bird'),[{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],450);
 scatter(1415,624,9,110);if(!cheer)notes([740,988,880],55,82,.09);
}
function leafFall(){
 sound(410,120,.065,240);sound(580,120,.065,360,120);
 for(let i=0;i<2;i++){
  const holder=temp(group($('fx'),i?1382:1204,702),1760);
  const item=group(holder);ref(item,'leaf',0,0,.42,{color:i?'#e2a64f':'#90aa62'});
  animate(item,[{opacity:0,transform:'translateY(0)'},{opacity:1,transform:'translate(21px,13px) rotate(62deg)'},{opacity:1,transform:'translate(-7px,70px) rotate(148deg)'},{opacity:0,transform:'translate(26px,156px) rotate(248deg)'}],1350,i*200);
 }
}
function glint(v){
 const [x,y]=puzzle.marks[v][1];sound(880,55,.06);sound(1640,140,.034,1550,28);
 animate(pins[v],[{transform:'scale(1)'},{transform:'scale(1.33)'},{transform:'scale(1)'}],360);
 scatter(x,y,4,20);
}
function tray(){
 $('wells').replaceChildren();
 wells=seq(puzzle.k).map(i=>{
  const x=710+(i-(puzzle.k-1)/2)*(puzzle.k===3?154:122);
  const btn=group($('wells'),x,812,{id:'well'+i,class:'btn',role:'button','aria-label':names[i],tabindex:0});
  circ(btn,58,'transparent',{class:'hit'});
  const press=group(btn,0,0,{class:'push'});
  circ(press,44,'#ba8b5a',{stroke:'#a37145','stroke-width':2.6});
  const halo=group(press);
  circ(halo,47,'none',{stroke:'#ffef95','stroke-width':11,filter:'url(#aura)'});
  circ(halo,47,'none',{stroke:'#fff9d8','stroke-width':5});
  circ(press,38,'url(#c'+i+')',{stroke:ink[i],'stroke-width':3.1});
  line(press,'M-30-6Q-25-26-7-30','#fff6d7',5,{opacity:.54});
  line(press,'M12 29Q25 24 29 13','#fdf2c2',3,{opacity:.35});
  ref(press,icons[i],0,0,i===0?.63:.545,{opacity:.85});
  const pulse=circ(btn,49,'none',{class:'hinting',stroke:'#ffd449','stroke-width':8,'stroke-dasharray':'9 9'});
  return {btn,halo,pulse,x};
 });
 select(active,false);
}
function select(i,beep=true){
 lastErase=null;active=i;
 wells.forEach((w,j)=>{show(w.halo,i===j);set(w.btn,'aria-pressed',i===j);show(w.pulse,hoverHint?.[1]===j)});
 if(beep)sound(520,70,.1,620);
}
function buildWindow(){
 for(const id of ['glass','gesture','frame','rivets','slots','shine','alerts'])$(id).replaceChildren();
 pins={};const p=puzzle;
 panes=p.polygons.map((d,v)=>{
  const graphic=group($('glass'));
  const base=add('path',{d},graphic);
  const dots=add('path',{d,fill:'url(#polka)'},graphic);
  const [x,y]=p.marks[v][0],mark=group(graphic,x,y);
  add('path',{d,fill:'url(#sheen)'},graphic);
  const fixed=v in p.fixed;
  if(fixed){
   const [a,b]=p.marks[v][1],pin=group($('rivets'),a,b);
   pins[v]=ref(pin,'pin',0,0,1,{filter:'url(#lift)'});
  }
  const hit=add('path',{id:'pane'+v,d,class:'paint'+(fixed?' lock':''),fill:'transparent',role:'button',tabindex:0},$('gesture'));
  return {graphic,base,mark,dots,hit};
 });
 const frame=$('frame'),borders=Object.values(p.seams).join('')+p.rim;
 line(frame,borders,'#70401e',21,{opacity:.22,transform:'translate(0 3)'});
 line(frame,borders,'#996942',17);
 line(frame,borders,'#c89b6e',12.6);
 line(frame,borders,'#e7bc8a',9.6,{transform:'translate(0 -1)'});
 line(frame,borders,'#ffdaab',2.3,{opacity:.66,transform:'translate(0 -3.4)'});
 line(frame,borders,'url(#oak)',11);
 dots=seq(p.n).map(i=>circ($('slots'),7.4,'#fff7e3',{cx:(i-(p.n-1)/2)*Math.min(26,274/(p.n-1)),cy:18,stroke:'#c59a68','stroke-width':2.1}));
 for(let v=0;v<p.n;v++)renderPane(v);
}
function renderPane(v){
 const c=colors[v],view=panes[v];
 set(view.base,'fill',c<0?'url(#empty)':'url(#c'+c+')');
 show(view.dots,c===0);view.mark.replaceChildren();
 if(c>=0)ref(view.mark,icons[c],0,0,puzzle.marks[v][2],{opacity:c===0?.39:.58});
 set(view.hit,'aria-label','彩片 '+(v+1)+'，'+(v in puzzle.fixed?'固定':'')+(c<0?'未填色':names[c]));
}
const tips=[
 ['相鄰彩片，','不要塗同色喔！'],
 ['哎呀，這兩片','黏在一起同色囉！'],
 ['試試點亮','這片顏色吧！'],
 ['哇！彩繪花窗','好漂亮！']
];
function speak(){
 const text=$('speech'),tip=won?3:hoverHint?2:clashes(puzzle,colors).length?1:0;
 text.replaceChildren();
 tips[tip].forEach((str,i)=>{add('tspan',{x:0,y:i?26:-16},text).textContent=str});
}
function status(changed=-1){
 const conflicts=clashes(puzzle,colors),bad=new Set(conflicts.flat());
 const filled=colors.filter(c=>c>=0).length;
 $('progress').textContent='已填彩 '+filled+' / '+puzzle.n;
 dots.forEach((el,i)=>{
  set(el,'fill',bad.has(i)?'#f8ae41':colors[i]===-1?'#fff1cd':'#7fb38a');
  set(el,'stroke',bad.has(i)?'#bb7522':colors[i]===-1?'#caa274':'#5e855a');
 });
 set($('undo'),'aria-disabled',!records.length);
 const layer=$('alerts');layer.replaceChildren();
 for(const [a,b] of conflicts){
  const d=puzzle.seams[edgeName(a,b)];
  line(layer,d,'#fff4a9',13,{opacity:.96});
  line(layer,d,'#e69f38',9,{'stroke-dasharray':'7 13',class:'dash'});
  if(changed===a||changed===b){
   const flash=line(layer,d,'#ffce6a',15,{opacity:0});
   animate(flash,[{opacity:.95,strokeWidth:'8px'},{opacity:0,strokeWidth:'29px'}],510);
   for(const u of [a,b]){
    const el=panes[u].graphic;el.getAnimations?.().forEach(a=>a.cancel());
    animate(el,[{transform:'translateX(0)'},{transform:'translateX(3px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],330);
   }
  }
 }
 if(bad.has(changed))notes([210,210],72,74,.08,true);
 speak();
}
function clearHint(){
 clearTimeout(hintTimer);hoverHint=null;$('advice')?.remove();wells.forEach(w=>show(w.pulse,false));
}
function hint(){
 if(won)return;
 clearHint();hoverHint=recommend(puzzle,colors);if(!hoverHint)return;
 const [v,c]=hoverHint,g=group($('shine'),0,0,{id:'advice',class:'hinting'});
 line(g,puzzle.polygons[v],'#fff6ac',14,{filter:'url(#aura)'});
 line(g,puzzle.polygons[v],'#fffbe4',7);
 const [x,y]=puzzle.marks[v][0];
 circ(g,29,'url(#c'+c+')',{cx:x,cy:y,stroke:'#fffdf8','stroke-width':4,filter:'url(#lift)'});
 ref(g,icons[c],x,y,.48);show(wells[c].pulse,true);
 if(colors[v]===c){
  const badge=group(g,x+19,y+17);
  circ(badge,12,'#785840',{stroke:'#fffdf8','stroke-width':2});
  line(badge,'M-5 0H5','#fffdf8',3);
 }
 sound(587,220,.09,880);speak();
 hintTimer=setTimeout(()=>{clearHint();speak()},2200);
}
function finish(done){
 won=done;stage.classList.toggle('done',won);show($('palette'),!won);show($('next'),won);
 set($('hint'),'aria-disabled',won);$('hint').style.opacity=won?.55:1;
 $('rating').replaceChildren();$('shine').replaceChildren();
 if(!won)return;
 speak();
 for(let i=0;i<3;i++){
  const g=group($('rating'),-1+56*i,0);
  const star=ref(g,'star',0,0,.8,{fill:'url(#c1)',stroke:'#aa692d','stroke-width':2.5});
  animate(star,[{transform:'scale(0)'},{transform:'scale(1.18)'},{transform:'scale(.8)'}],420,110+i*150);
 }
 notes([523.25,659.25,784,1046.5],140,230,.14,true);
 if(!reduced.matches){
  const fx=temp(group($('shine')),1500);
  const clip=add('clipPath',{id:'sunlight'},fx);
  add('path',{d:puzzle.rim},clip);
  const span=group(fx,0,0,{'clip-path':'url(#sunlight)'});
  const ray=add('path',{d:'M220 125H444L174 735H-50Z',fill:'url(#beam)'},span);
  animate(ray,[{transform:'translateX(-100px)'},{transform:'translateX(1100px)'}],1420);
 }
 scatter(710,432,22,335);fan(true);
}
// 一次拖曳只寫入一筆歷史。相同顏色的單點在放開時擦除，滑過時不擦。
function beginStroke(){
 clearHint();speak();
 stroke={previous:colors.slice(),seen:new Set(),dirty:false};
}
function dab(v,erase=false){
 if(v<0||v in puzzle.fixed||stroke.seen.has(v))return;
 stroke.seen.add(v);
 const next=erase?-1:active;
 if(colors[v]===next)return;
 colors[v]=next;stroke.dirty=true;renderPane(v);
 animate(panes[v].graphic,[{opacity:.48},{opacity:1}],175);
 if(next<0)sound(390,80,.07,310);
 else{const f=[523.25,587.33,659.25,784][next];sound(f,110,.12,f,0,true)}
 status(v);
}
function endStroke(cancel=false){
 if(!stroke)return;
 const {previous,dirty}=stroke;stroke=null;
 if(!dirty)return;
 if(cancel){colors=previous;panes.forEach((_,i)=>renderPane(i));status();return}
 records.push(previous);if(records.length>60)records.shift();
 set($('undo'),'aria-disabled',false);
 if(valid(puzzle,colors))finish(true);
}
function tap(v){
 if(won)return;
 if(v in puzzle.fixed){glint(v);return}
 const erase=colors[v]===active;
 beginStroke();dab(v,erase);endStroke();
 lastErase=erase?{v,time:performance.now()}:null;
}
function undo(){
 if(!records.length)return;
 lastErase=null;clearHint();finish(false);colors=records.pop();panes.forEach((_,v)=>renderPane(v));status();
 sound(450,125,.075,310);
}
function newWindow(index,reset=false){
 clearHint();finish(false);$('fx').replaceChildren();
 if(!reset)puzzle=generate(index,puzzle?.id);
 records=[];stroke=null;colors=blank(puzzle);active=0;
 $('level').textContent=labels[index];
 set($('diffPlaque'),'aria-label','目前難度'+labels[index]+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
 buildWindow();tray();status();
}
let hold=null,raf=0,keyHold=false;
const perimeter=106*Math.PI;
set($('holdArc'),'stroke-dasharray',perimeter);
function ring(f){
 set($('holdArc'),'stroke-dashoffset',perimeter*(1-f));
 set($('holdArc'),'visibility',f>0?'visible':'hidden');
}
function commitReset(){
 hold=null;cancelAnimationFrame(raf);ring(0);
 newWindow(puzzle.index,true);notes([440,330,262],90,100,.08);
}
function holdStart(){
 if(hold!==null)return;
 hold=performance.now();ring(0);
 const update=()=>{
  if(hold===null)return;
  const f=Math.min(1,(performance.now()-hold)/800);
  if(f===1){commitReset();return}
  ring(f);raf=requestAnimationFrame(update);
 };
 update();
}
function holdEnd(cancel=false){
 if(hold===null)return;
 if(!cancel&&performance.now()-hold>=800){commitReset();return}
 hold=null;cancelAnimationFrame(raf);ring(0);sound(330,70);
}
function action(id){
 if(id==='hint')hint();
 else if(id==='sound')mute();
 else if(id==='undo')undo();
 else if(id==='peacock')fan();
 else if(id==='stump')leafFall();
 else if(id==='next'&&won)newWindow(puzzle.index);
 else if(id==='diffPlaque')window.KPBDiffPicker?.open();
 else if(id.startsWith('well')&&!won)select(+id.slice(4));
 else if(id.startsWith('pane'))tap(+id.slice(4));
}
let pointer=null;
const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
const distance=(x,y)=>Math.hypot(x.x-y.x,x.y-y.y);
const control=el=>el?.closest?.('.btn,.paint');
function hit(pt){
 if(Math.hypot(pt.x-710,pt.y-432)>277)return -1;
 return panes.findIndex(a=>a.hit.isPointInFill(pt));
}
function through(cur){
 const a=pointer.last,len=distance(cur,a),count=Math.max(1,Math.ceil(len/9));
 for(let j=1;j<=count;j++){
  const t=j/count,pt=new DOMPoint(a.x+(cur.x-a.x)*t,a.y+(cur.y-a.y)*t);
  const v=hit(pt);if(v>=0)dab(v);
 }
 pointer.last=cur;
}
function down(e){
 if(e.button!==0||pointer||keyHold)return;
 e.preventDefault();unlock();
 const start=local(e),el=control(e.target),id=el?.id||'';
 pointer={key:e.pointerId,start,last:start,el,id,drag:false,v:-1,brush:false};
 stage.setPointerCapture(e.pointerId);
 if(id.startsWith('well')&&!won){
  select(+id.slice(4));pointer.brush=true;
 }else if(id.startsWith('pane')&&!won){
  pointer.v=+id.slice(4);pointer.brush=true;
 }else if(!id&&!won&&Math.hypot(start.x-710,start.y-432)<310)pointer.brush=true;
 else if(id==='reset')holdStart();
 if(!id.startsWith('pane'))el?.classList.add('pressed');
}
function move(e){
 if(!pointer||pointer.key!==e.pointerId)return;
 const cur=local(e),p=pointer;
 if(p.id==='reset'&&Math.hypot(cur.x-1500,cur.y-74)>76)holdEnd(true);
 if(!p.brush)return;
 if(!p.drag&&distance(cur,p.start)>Math.max(12,6/stage.getScreenCTM().a)){
  p.drag=true;lastErase=null;beginStroke();
  if(p.v>=0)dab(p.v);
 }
 if(p.drag)through(cur);
}
function up(e){
 if(!pointer||pointer.key!==e.pointerId)return;
 move(e);
 const p=pointer;pointer=null;p.el?.classList.remove('pressed');
 if(p.id==='reset'){holdEnd();return}
 if(p.brush){
  if(p.drag)endStroke();
  else if(p.v>=0){
   // 已畫上同色時，雙點的第二下仍保留擦除結果。
   if(lastErase?.v===p.v&&performance.now()-lastErase.time<280)lastErase=null;
   else tap(p.v);
  }
  return;
 }
 if(p.el&&control(document.elementFromPoint(e.clientX,e.clientY))===p.el)action(p.id);
}
function cancel(e){
 if(e?.pointerId!==undefined&&pointer?.key!==e.pointerId)return;
 pointer?.el?.classList.remove('pressed');pointer=null;keyHold=false;holdEnd(true);endStroke(true);
}
stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',cancel);
stage.addEventListener('lostpointercapture',e=>{if(pointer?.key===e.pointerId)cancel(e)});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('click',e=>{if(!e.detail&&!pointer){const el=control(e.target);if(el){unlock();action(el.id)}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.addEventListener('blur',cancel);
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||pointer||keyHold||e.repeat)return;
 const k=e.key,el=control(e.target);
 if(k==='Enter'||k===' '){
  e.preventDefault();unlock();
  if(el?.id==='reset'){keyHold=true;holdStart()}
  else if(won&&(!el||el.id.startsWith('pane')))action('next');
  else if(el)action(el.id);
 }else if(['z','Z','Backspace','?','h','H','1','2','3','4'].includes(k)){
  e.preventDefault();unlock();
  if(['z','Z','Backspace'].includes(k))undo();
  else if(['?','h','H'].includes(k))hint();
  else if(+k<=puzzle.k&&!won)select(+k-1);
 }
});
window.addEventListener('keyup',e=>{if(keyHold&&(e.key==='Enter'||e.key===' ')){keyHold=false;holdEnd()}});
window.KPBDiffPicker?.mount({
 getDiff:()=>tiers[puzzle?.index??readDiff()],
 setDiff:key=>{const i=tiers.indexOf(key);if(i<0||i===puzzle?.index)return;store.set('diff',key);newWindow(i);sound(420,90,.075,560)}
});
ring(0);newWindow(readDiff());
})();
