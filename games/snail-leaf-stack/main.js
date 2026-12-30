(()=>{
'use strict';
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
// 以整數的正負號記錄荷葉正反面。陣列從最上方往下數。
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('snail-leaf-stack');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
const modes=[
 {name:'簡單',n:4,both:false,min:2,size:24},
 {name:'普通',n:5,both:false,min:2,size:120},
 {name:'困難',n:5,both:true,min:3,size:3840}
];
const range=n=>Array.from({length:n},(_,i)=>i);
function flip(stack,k,both){
 const a=stack.slice();
 for(let i=0;i<=k;i++)a[i]=stack[k-i]*(both?-1:1);
 return a;
}
const seated=(v,i)=>v===i+1;
const solved=a=>a.every(seated);
function key(a){
 let v=0;
 for(let i=0;i<a.length;i++)v=(v<<4)|(a[i]+5);
 return v;
}
// 翻同一疊兩次會回到原狀，因此從終點反向走訪，第一次找到的路徑一定最短。
function compute(mode){
 const goal=range(mode.n).map(i=>i+1),queue=[{a:goal,dist:0,k:-1}],map=new Map([[key(goal),queue[0]]]);
 for(let i=0;i<queue.length;i++){
  const src=queue[i];
  for(let k=mode.both?0:1;k<mode.n;k++){
   const a=flip(src.a,k,mode.both),id=key(a);
   if(map.has(id))continue;
   const node={a,dist:src.dist+1,k};
   map.set(id,node);queue.push(node);
  }
 }
 return {map,pool:queue.filter(node=>node.dist>=mode.min)};
}
const tables=modes.map(compute);
function puzzle(level,last){
 const pool=tables[level].pool;
 let i=Math.floor(Math.random()*pool.length);
 if(pool[i]===last)i=(i+1+Math.floor(Math.random()*(pool.length-1)))%pool.length;
 return pool[i];
}
function rating(moves,best){return moves<=best?3:moves<=best+2?2:1}
let level=1,initial,stack=[],moves=0,undoList=[],busy=false,won=false,seq=0;
let messageTimer,hintTimer,previewIndex=-1,hover=-1,held=null,frame=0,progress=0,pointer=null,keyHold=false;
const circumference=2*Math.PI*67;
const width=[0,224,279,333,386,437];
const colors=['#759994','#e58c80','#efc86d','#8bc192','#7eb0cc','#6b9b64'];
const outlines=['#426968','#a65342','#af7436','#54855a','#466e82','#476c40'];
const labels=['#446a68','#ffddd2','#fff0bf','#ddf0cb','#d6ecf2','#d8e7b8'];
const at=(x,y)=>'translate('+x+' '+y+')';
const yOf=i=>635-(stack.length-1-i)*(level===0?120:100);
const mode=()=>modes[level];
const leafPath='M-185-17C-170-31-153-32-145-32L-141-38Q-91-54-28-51Q-7-50 0-51Q58-56 105-44L89-30Q131-40 145-34C199-21 222 16 150 39L76 22L104 46C48 58-42 57-88 49Q-98 47-110 47C-172 42-224 16-185-17Z';
function guide(){
 const n=stack.length,ex=$('examples');ex.textContent="";
 const top=n===4?372:344,dy=n===4?63:52,bottom=top+dy*(n-1);
 const path='M-44 '+(top-24)+'L-127 '+(bottom+25)+'M44 '+(top-24)+'L127 '+(bottom+25);
 line(ex,path,'#d3c2a3',3,{'stroke-dasharray':'5 6',opacity:.74});
 for(let i=0;i<n;i++){
  const g=group(ex,0,top+dy*i);
  add('path',{d:leafPath,transform:'scale('+((94+32*i)/394)+' '+(.34+.047*i)+')',fill:'#c6b18d',opacity:.63},g);
  add('text',{y:10,'font-size':28,fill:'#fffdf3'},g).textContent=i+1;
 }
 set($('mark'),'transform',at(level===2?-29:0,bottom+68));
 set($('sun'),'transform',at(29,bottom+68));show($('sun'),level===2);
}
function stars(count){
 const panel=$('stars');panel.textContent="";
 for(let i=0;i<3;i++){
  const g=group(panel,i*61,0);
  ref(g,'star',0,1,1,{fill:'#ffefd0',stroke:'#fff5de','stroke-width':7});
  ref(g,'star',0,0,.93,{fill:'#e9d8b8',stroke:'#d0b997','stroke-width':2.4});
  if(i<count){
   const s=group(g);
   ref(s,'star',0,0,.94,{stroke:'#b57737',fill:'url(#gold)','stroke-width':2.7});
   line(s,'M-16-6L-8-7L-2-18','#ffecae',3);
   animate(s,[{transform:'scale(0) rotate(-15deg)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],398,i*145);
  }
 }
}
function pad(i,v){
 const k=Math.abs(v),back=v<0,c=back?0:k,w=width[k],color=colors[c],edge=outlines[c];
 const root=group($('stack'),800,yOf(i),{id:'cut'+i,role:'button',tabindex:won?-1:0,class:'pad','aria-label':'第 '+(i+1)+' 片，大小 '+k+(mode().both?(back?'，背面':'，正面'):'')});
 if(won)root.style.cursor='default';
 const art=group(root,0,0,{class:'pass'});
 const leaf=group(art,0,-4,{transform:'translate(0 -4) scale('+(k===2||k===5?-1:1)*w/394+' '+(.76+.08*k)+')'});
 function shape(g,fill,stroke,sw,y=0,attrs={}){
  return add('path',{d:leafPath,fill,stroke,'stroke-width':sw,transform:at(0,y),'vector-effect':'non-scaling-stroke',...attrs},g);
 }
 const halo=shape(leaf,'#5bc489','#5bc489',17,6,{filter:'url(#fuzz)',opacity:.82});
 show(halo,seated(v,i));
 const base=group(leaf,0,0,{filter:'url(#shade)'});
 shape(base,'#fff5dd',seated(v,i)?'#d7f3cf':'#fff4e3',12,9);
 shape(base,'#fff4e3',seated(v,i)?'#d7f3cf':'#fff4e3',12,0);
 shape(leaf,edge,edge,2.8,10);
 shape(leaf,color,edge,2.4,7);
 shape(leaf,'#543118','none',0,7,{opacity:.23});
 shape(leaf,color,edge,3);
 shape(leaf,'url(#gloss)','none',0);
 const veins=group(leaf,0,0,{opacity:back?.8:.51});
 add('path',{fill:back?'#b9d4cf':edge,d:'M-12 0Q-98-15-165-1Q-112-9-12 3M-3-1Q-33-25-98-35Q-43-22-3 3M-8 1Q-59 9-101 37Q-48 10-5 5M2 1Q59-20 164 2Q93-8 0 5M2-1Q19-24 72-33Q30-18 0 3M3 0Q62 11 78 30Q47 10 3 5M-3-1Q-6-36 4-44L0 1Z'},veins);
 line(leaf,'M-178-7Q-175-19-154-25M-128-35Q-94-45-55-45M114 0L151 6M-145 13L-129 8M-120 6L-115 5','#ffffdf',4,{opacity:.28});
 line(leaf,'M-149 31Q-91 52-36 49M78 44L91 42M110 26L147 34','#fff8c8',3,{opacity:.27});
 if(back){
  ref(leaf,'drop',-106,-4,1.01);ref(leaf,'drop',-132,8,.56);ref(leaf,'drop',102,5,.86);
 }
 const badge=group(art,0,6,{filter:'url(#soft)'});
 const bw=Math.max(54,16+k*13.5);
 add('rect',{x:-bw/2,y:-27,rx:12,width:bw,height:56,fill:labels[c],stroke:back?'#c6e3db':'#fffced','stroke-opacity':back?.9:.55,'stroke-width':back?2.8:1.4,'stroke-dasharray':back?'5 4':'none'},badge);
 add('text',{y:5,'font-size':33,fill:back?'#e5f5df':'#654327'},badge).textContent=k;
 for(let j=0;j<k;j++)circ(badge,5.1,back?'#ffb19a':'#da7759',{cx:(j-(k-1)/2)*13.5,cy:17});
 const outline=shape(leaf,'none','#ffb846',5,2,{display:'none'});
 add('rect',{x:-w/2-14,y:-60,width:w+28,height:122,rx:39,class:'hit'},root);
 return {root,art,outline,halo};
}
let pads=[];
function draw(){
 $('stack').textContent="";pads=[];
 for(let i=stack.length-1;i>=0;i--)pads[i]=pad(i,stack[i]);
}
function preview(i,flash=false){
 const g=$('bracket');g.textContent="";previewIndex=i;
 for(const row of pads)show(row.outline,false);
 if(i<0||won||busy||(!i&&!mode().both))return;
 const hw=Math.max(...stack.slice(0,i+1).map(v=>width[Math.abs(v)]))/2+28;
 const y1=yOf(0)-70,y2=yOf(i)+(i===stack.length-1?76:51);
 const layer=group(g,800,0,{class:flash?'suggest':''});
 const brackets='M'+(30-hw)+' '+y1+'Q'+(-hw)+' '+y1+' '+(-hw)+' '+(y1+28)+'V'+(y2-28)+'Q'+(-hw)+' '+y2+' '+(30-hw)+' '+y2;
 for(const dir of [-1,1]){
  const side=group(layer,0,0,{transform:'scale('+dir+' 1)'});
  line(side,brackets,'#fff7de',8);
  line(side,brackets,'#f4a261',5,{'stroke-dasharray':'8 6',class:'dash'});
 }
 const arrow=group(layer,hw+24,(y1+y2)/2);
 const d='M0-46Q53 0 0 46M0-46L17-42M0-46L3-29M0 46L17 42M0 46L3 29';
 line(arrow,d,'#fff9e7',9);line(arrow,d,'#e19c47',5);
 show(pads[i].outline,true);
}
function speak(knock=false){
 clearTimeout(messageTimer);
 const lines=won?['太棒了！荷葉疊得','整整齊齊！']:knock?['最上面這片翻不動，','點下面幾片試試！']:mode().both?['翻整疊，大在下','小在上且正面朝上！']:['點荷葉翻整疊，','大在下小在上！'];
 const tip=$('tip');tip.textContent="";
 lines.forEach((s,i)=>add('tspan',{x:-1,y:i?427:382,'font-size':s.length>8?27:31},tip).textContent=s);
 if(knock)messageTimer=setTimeout(()=>speak(),2500);
}
function status(){
 const n=stack.length;
 $('moves').textContent='步數 '+moves;
 $('status').textContent='已排好 '+stack.filter(seated).length+' / '+n;
 $('dots').textContent="";
 stack.forEach((v,i)=>{
  const x=(i-(n-1)/2)*32,good=seated(v,i);
  circ($('dots'),9.2,good?'url(#fresh)':'#f2e1c7',{cx:x,stroke:good?'#64976b':'#c7a783','stroke-width':2.3});
  if(good)line($('dots'),'M'+(x-3.6)+' -3L'+(x-.5)+' -5','#e6f9d9',2);
 });
 for(const [id,disabled] of [['undo',!undoList.length],['hint',won]]){
  set($(id),'aria-disabled',disabled);set($(id),'tabindex',disabled?-1:0);
 }
 stage.classList.toggle('won',won);show($('next'),won);speak();
 stars(won?rating(moves,initial.dist):0);
}
function glitter(x,y,n,radius){
 if(reduced.matches)return;
 for(let j=0;j<n;j++){
  const holder=temp(group($('fx'),x,y),1600),obj=group(holder);
  const t=2*Math.PI*j/n,r=radius*(.56+Math.random()*.65);
  ref(obj,'spark',0,0,.45+.6*Math.random(),{fill:['#ffdd72','#fffcde','#e5ffc9'][j%3],stroke:'#f6bc5c','stroke-width':1.1});
  animate(obj,[{transform:'scale(.1)',opacity:0},{opacity:1,offset:.32},{opacity:0,transform:atAnim(Math.cos(t)*r,Math.sin(t)*r-25)+' rotate(140deg) scale(1.3)'}],850,Math.random()*260);
 }
}
const atAnim=(x,y)=>'translate('+x+'px,'+y+'px)';
function swish(){
 if(!audio||!enabled)return;
 const length=Math.ceil(audio.sampleRate*.32),buf=audio.createBuffer(1,length,audio.sampleRate);
 const arr=buf.getChannelData(0);
 for(let i=0;i<length;i++)arr[i]=(Math.random()*2-1)*Math.sin(i*Math.PI/length);
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
 filter.type='bandpass';filter.frequency.value=700;filter.frequency.linearRampToValueAtTime(2150,audio.currentTime+.32);
 g.gain.value=.064;src.buffer=buf;src.connect(filter);filter.connect(g);g.connect(audio.destination);src.start();
}
function clearPreview(){
 clearTimeout(hintTimer);hintTimer=0;hover=-1;preview(-1);
}
function begin(l,repeat=false){
 seq++;busy=false;won=false;clearPreview();$('fx').textContent="";
 level=l;
 if(!repeat)initial=puzzle(l,initial);
 stack=initial.a.slice();moves=0;undoList=[];
 $('level').textContent=mode().name;
 set($('diffPlaque'),'aria-label','目前難度'+mode().name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
 guide();draw();status();
}
function hint(){
 if(busy||won)return;
 clearPreview();speak();
 const k=tables[level].map.get(key(stack)).k;
 preview(k,true);
 notes([523.25,659.25,783.99],75,275,.075);
 hintTimer=setTimeout(clearPreview,1400);
}
function settle(before,reversing){
 busy=false;won=solved(stack);
 draw();status();
 if(!reversing){
  sound(310,144,.108,161,0,true);sound(490,98,.057,300,18);
  let nth=0;
  stack.forEach((v,i)=>{
   if(seated(v,i)&&!seated(before[i],i)){
    if(!won)sound([659,784,880,988,1175][nth++],310,.078,undefined,95+nth*48);
    glitter(800+width[v]*.32,yOf(i),5,58);
   }
  });
 }
 if(won){
  notes([523.25,659.25,783.99,1046.5],136,530,.105,true);
  glitter(800,459,30,353);glitter(530,696,9,111);glitter(1060,707,9,112);
  animate($('next'),[{opacity:0},{opacity:1}],410);
 }
}
function toss(k,dest,back=false){
 const token=++seq,before=stack.slice();
 clearPreview();speak();busy=true;
 if(back)notes([695,493],102,245,.08);else swish();
 const center=(yOf(0)+yOf(k))/2;
 const start=performance.now();
 let turned=false;
 function frameTick(now){
  if(seq!==token)return;
  const t=reduced.matches?1:Math.max(0,Math.min(1,(now-start)/380));
  const angle=Math.PI*t,rot=Math.cos(angle),lift=Math.sin(angle);
  if(!turned&&t>=.5){stack=dest;turned=true;draw()}
  if(t>=1){settle(before,back);return}
  for(let i=0;i<=k;i++){
   const row=pads[i],original=turned?k-i:i;
   const dy=(yOf(original)-center)*rot,drift=lift*(original-k/2)*31;
   const y=center+dy-41*lift;
   set(row.root,'transform',at(800+drift,y));
   set(row.art,'transform','scale('+(1+.045*lift)+' '+Math.max(.09,Math.abs(rot))+')');
   show(row.halo,false);
  }
  requestAnimationFrame(frameTick);
 }
 frameTick(start);
}
function choose(i){
 if(won||busy||i<0||i>=stack.length)return;
 if(i===0&&!mode().both){
  clearPreview();speak(true);sound(361,123,.076,202,0,true);
  animate(pads[0].art,[0,-7,6,-4,0].map(x=>({transform:atAnim(x,0)})),325);
  return;
 }
 undoList.push({stackCopy:stack.slice(),moves,k:i});
 moves++;toss(i,flip(stack,i,mode().both));
}
function undo(){
 if(busy||!undoList.length)return;
 const old=undoList.pop();moves=old.moves;won=false;status();toss(old.k,old.stackCopy,true);
}
let portrait=false;
function layout(){
 portrait=innerWidth/innerHeight<.94;
 set(stage,'viewBox',portrait?'0 0 900 1420':'0 0 1600 900');
 const ui={
 banner:['translate(303 100)','translate(269 79) scale(.91)'],
 tools:['','translate(-200 147) scale(.69)'],
 plaque:['translate(1410 800)','translate(727 108) scale(1.06)'],
 model:['translate(227 0)','translate(146 831) scale(.85)'],
 coach:['translate(1340 0)','translate(463 738) scale(1.08)'],
 mascot:['translate(1284 486)','translate(626 1055) scale(1.02)'],
 step:['translate(0 699)','translate(371 565) scale(1.26)'],
 next:['translate(1335 244)','translate(461 1310)'],
 };
 for(const id in ui)set($(id),'transform',ui[id][portrait?1:0]);
 for(const id of ['play','pond','fx'])set($(id),'transform',(portrait?'translate(-350 182) ':'')+(id==='pond'?'translate(800 670)':''));
}
set($('ring'),'stroke-dasharray',circumference);
function ring(n){
 progress=n;set($('ring'),'stroke-dashoffset',circumference*(1-n));set($('ring'),'visibility',n>0?'visible':'hidden');
}
function resetNow(){
 held=null;cancelAnimationFrame(frame);ring(0);begin(level,true);notes([493,392,330],76,161,.063);
}
function startHold(){
 if(held!==null)return;
 cancelAnimationFrame(frame);ring(0);held=performance.now();
 function tick(){
  if(held===null)return;
  const n=Math.min(1,(performance.now()-held)/800);
  if(n>=1)resetNow();
  else{ring(n);frame=requestAnimationFrame(tick)}
 }
 tick();
}
function stopHold(cancel=false){
 if(held===null)return;
 if(!cancel&&performance.now()-held>=800){resetNow();return}
 held=null;cancelAnimationFrame(frame);
 const start=performance.now(),val=progress;
 function fade(){
  const n=Math.max(0,1-(performance.now()-start)/150);
  ring(n*val);if(n>0)frame=requestAnimationFrame(fade);
 }
 fade();
}
function action(id){
 if(id==='sound')mute();
 else if(id==='hint')hint();
 else if(id==='undo')undo();
 else if(id==='next'&&won){begin(level);notes([523,659],80,157,.072)}
 else if(id==='diffPlaque')window.KPBDiffPicker?.open();
 else if(id.startsWith('cut'))choose(+id.slice(3));
}
function local(e,el=stage){return new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse())}
function pick(e){
 if(won||busy)return -1;
 const q=local(e),x=q.x+(portrait?350:0),y=q.y-(portrait?182:0);
 let index=-1,score=Infinity;
 for(let i=0;i<stack.length;i++){
  const size=Math.abs(stack[i]),dx=Math.abs(x-800),dy=Math.abs(y-yOf(i)-4);
  if(dx>width[size]/2+14||dy>57+size*3)continue;
  const cost=dy+Math.max(0,dx-width[size]*.42)*.35;
  if(cost<score){index=i;score=cost}
 }
 return index;
}
function down(e){
 if(pointer||keyHold||e.button!==0)return;
 e.preventDefault();unlock();
 const btn=e.target.closest('.btn');
 if(btn){
  if(btn.getAttribute('aria-disabled')==='true')return;
  pointer={id:e.pointerId,btn};btn.classList.add('down');
  if(btn.id==='reset'){clearPreview();startHold()}
 }else{
  const i=pick(e);clearPreview();if(i<0)return;
  preview(i);pointer={id:e.pointerId,i};
 }
 stage.setPointerCapture(e.pointerId);
}
function move(e){
 if(pointer){
  if(pointer.id!==e.pointerId)return;
  const btn=pointer.btn;
  if(btn){
   if(btn.id==='reset'){
    const q=local(e,btn);if(Math.hypot(q.x,q.y)>86)stopHold(true);
   }
  }else{
   const i=pick(e);pointer.i=i;if(i!==previewIndex)preview(i);
  }
 }else if(e.pointerType==='mouse'&&!busy&&!won&&!hintTimer){
  const i=pick(e);if(hover!==i){hover=i;preview(i)}
 }
}
function up(e){
 if(!pointer||e.pointerId!==pointer.id)return;
 move(e);
 const {btn,i}=pointer;pointer=null;
 if(btn){
  btn.classList.remove('down');
  if(btn.id==='reset')stopHold();
  else if(btn.contains(document.elementFromPoint(e.clientX,e.clientY)))action(btn.id);
 }else{clearPreview();choose(i)}
}
function cancel(e){
 if(e&&e.pointerId!==undefined&&(!pointer||e.pointerId!==pointer.id))return;
 if(pointer&&pointer.btn)pointer.btn.classList.remove('down');
 pointer=null;keyHold=false;stopHold(true);clearPreview();
}
stage.addEventListener('pointerdown',down);
stage.addEventListener('pointermove',move);
stage.addEventListener('pointerup',up);
stage.addEventListener('pointercancel',cancel);
stage.addEventListener('pointerleave',()=>{if(!pointer&&!hintTimer)clearPreview()});
stage.addEventListener('lostpointercapture',e=>{if(pointer&&pointer.id===e.pointerId)cancel(e)});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('click',e=>{
 if(e.detail!==0||pointer)return;
 const el=e.target.closest('.btn,.pad');if(el){unlock();action(el.id)}
});
window.addEventListener('keydown',e=>{
 if(e.repeat||pointer||keyHold||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key,el=e.target.closest&&e.target.closest('.btn,.pad');
 if(k==='Escape'){clearPreview();return}
 if(/^[1-5]$/.test(k)){unlock();choose(+k-1);return}
 if(k==='Backspace'||k.toLowerCase()==='z'){e.preventDefault();unlock();undo();return}
 if(k==='?'||k.toLowerCase()==='h'){unlock();hint();return}
 if(k!=='Enter'&&k!==' ')return;
 e.preventDefault();unlock();
 if(el&&el.id==='reset'){keyHold=true;startHold()}
 else if(el)action(el.id);
 else if(won)action('next');
});
window.addEventListener('keyup',e=>{if(keyHold&&(e.key==='Enter'||e.key===' ')){keyHold=false;stopHold()}});
window.addEventListener('resize',()=>{cancel();layout()});
window.addEventListener('blur',cancel);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.SELF_CHECK=()=>{
 const failures=[];let tested=0;
 modes.forEach((m,l)=>{
  const table=tables[l];
  if(table.map.size!==m.size)failures.push(m.name+' 排列總數');
  for(let i=0;i<10;i++){
   tested++;
   try{
    const node=puzzle(l);let a=node.a;
    if(node.dist<m.min||a.map(Math.abs).sort().join('')!==range(m.n).map(i=>i+1).join(''))throw Error('排列');
    for(let d=node.dist;d>0;d--){
     const k=table.map.get(key(a)).k;
     if(k<(m.both?0:1)||k>=m.n)throw Error('提示位置');
     a=flip(a,k,m.both);
     if(table.map.get(key(a)).dist!==d-1)throw Error('提示步數');
    }
    if(!solved(a)||m.both&&solved(flip(a,0,true)))throw Error('正反面');
   }catch(err){failures.push(m.name+' '+(i+1)+' '+err.message)}
  }
 });
 if(held===null&&progress===0&&(Number($('ring').getAttribute('stroke-dashoffset'))!==circumference||$('ring').getAttribute('visibility')!=='hidden'))failures.push('重置環');
 return {ok:!failures.length,tested,failures};
};
window.KPBDiffPicker?.mount({
 getDiff:()=>DIFFS[level],
 setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===level)return;store.set('diff',key);begin(i);sound(477,125,.083,311)}
});
layout();ring(0);begin(readDiff());
})();
