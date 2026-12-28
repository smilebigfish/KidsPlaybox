'use strict';
const modes=[
 {w:6,h:4,min:8,max:12,forks:1},
 {w:8,h:5,min:12,max:18,forks:2},
 {w:8,h:6,min:15,max:24,forks:4}
];
function shuffle(a){
 for(let j=a.length-1;j>0;j--){const i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const distance=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w));
function graph(w,h){
 return Array.from({length:w*h},(_,i)=>[i-1,i+1,i-w,i+w].filter(j=>j>=0&&j<w*h&&distance(i,j,w)===1));
}
function solve(targets,neighbors,limit=2){
 const seen=new Uint8Array(targets.length), route=[];
 let count=0,first=[];
 function walk(i){
  if(count>=limit||!targets[i]||seen[i])return;
  seen[i]=1;route.push(i);
  if(i===targets.length-1){if(!count)first=route.slice();count++}
  else for(const n of neighbors[i])walk(n);
  route.pop();seen[i]=0;
 }
 walk(0);
 return {count,first,safe:seen instanceof Uint8Array&&seen.length===targets.length};
}
// A new cell can touch only its parent. This keeps the corridor free of shortcuts.
function tryMaze(mode,recent){
 const {w,h,min,max,forks}=modes[mode], n=w*h, end=n-1, near=graph(w,h);
 const lengths=[];
 for(let l=w+h-1;l<=max;l+=2)if(l>=min)lengths.push(l);
 const len=shuffle(lengths)[0], mask=new Uint8Array(n), path=[];
 const open=(i)=>near[i].filter(j=>mask[j]);
 let budget=3500,answer;
 function branch(){
  const anchors=shuffle(path.slice(1,-2)), used=[];
  function attach(k){
   if(used.length===forks)return true;
   for(let i=k;i<anchors.length;i++){
    const a=anchors[i];
    for(const b of shuffle(near[a].slice())){
     if(mask[b]||open(b).length!==1)continue;
     mask[b]=1;used.push(b);
     if(attach(i+1))return true;
     used.pop();mask[b]=0;
    }
   }
   return false;
  }
  if(!attach(0))return false;
  for(const tip of shuffle(used)){
   let cur=tip;
   for(let t=0;t<(mode===2?2:1)&&Math.random()<.57;t++){
    const next=shuffle(near[cur].slice()).find(i=>!mask[i]&&open(i).length===1);
    if(next===undefined)break;
    mask[next]=1;cur=next;
   }
  }
  return true;
 }
 function dive(i){
  if(--budget<0||path.length+1+distance(i,end,w)>len)return false;
  mask[i]=1;path.push(i);
  if(i===end){
   const turns=path.filter((v,k)=>k>1&&v-path[k-1]!==path[k-1]-path[k-2]).length;
   if(path.length===len&&turns>=3+mode&&!recent.includes(path.join(','))&&branch()){
    const s=solve(mask,near,2);
    if(s.count===1){answer={w,h,mask,solution:s.first,near};return true}
    mask.fill(0);path.forEach(v=>mask[v]=1);
   }
  }else if(path.length<len){
   for(const j of shuffle(near[i].slice())){
    if(!mask[j]&&open(j).length===1&&dive(j))return true;
   }
  }
  path.pop();mask[i]=0;return false;
 }
 if(dive(0))return answer;
 // Retry from a clean grid with a different random order and length.
 return null;
}
function makeMaze(mode,recent=[]){
 let maze;
 do{maze=tryMaze(mode,recent)}while(!maze);
 return maze;
}
const $=q=>document.querySelector(q);
const board=$('#board'),grid=$('#grid'),trail=$('#trail'),ring=$('#ring'),win=$('.win');
const types=[
 ['三角形','#f9d547','#d69c28','<path d="M47 10Q50 5 53 10L94 84Q97 89 91 89H9Q3 89 6 84Z"/>'],
 ['圓形','#8dc97a','#609951','<circle cx="50" cy="50" r="43"/>'],
 ['正方形','#7db8e2','#528fbb','<rect x="9" y="9" width="82" height="82" rx="5"/>'],
 ['長方形','#f2926e','#ce6a4a','<rect x="5" y="22" width="90" height="56" rx="4"/>'],
 ['梯形','#f3a85a','#d27a3e','<path d="M23 19H77L96 81H4Z"/>'],
 ['橢圓形','#8fa8de','#627fbb','<ellipse cx="50" cy="50" rx="46" ry="29"/>'],
 ['星形','#fce07e','#dda431','<use href="#star"/>']
];
const DIFFS=['easy','normal','hard'], DIFF_NAMES=['簡單','普通','困難'];
const store=window.KPBStorage('shape-path-maze');
function readMode(){try{const i=DIFFS.indexOf(store.get('diff'));if(i>=0)return i}catch{}return 0}
function persistMode(){try{store.set('diff',DIFFS[mode])}catch{}}
function paintDiff(){
 const name=DIFF_NAMES[mode];
 $('#diffLabel').textContent=name;
 $('#diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
}
let mode=readMode(),mono=false,goal=0,maze,tiles,values=[],route=[],won=false,hintIndex=-1,misses=0;
let histories=[[],[],[]],pointer=null,completion,step,ctx,enabled=true;
const circumference=2*Math.PI*52;
ring.style.strokeDasharray=String(circumference);
ring.style.strokeDashoffset=String(circumference);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const last=a=>a[a.length-1];
function icon(k){
 const [,fill,edge]=types[mono?0:k];
 return '<svg class="symbol" viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-width="4.3" fill="'+fill+'" stroke="'+edge+'">'+types[k][3]+'</svg>';
}
function layout(){
 const W=$('main').clientWidth,H=$('main').clientHeight,port=H>=W;
 const unit=port?Math.min(W/820,H/1120):Math.min(W/1500,H/860);
 document.documentElement.style.setProperty('--u',unit+'px');
 const {w,h}=maze;
 const upper=port?H*.302:Math.min(H*.196,166*unit);
 const lower=port?H*.773:H*.947;
 const size=Math.min(W*(port?.845:W/H<1.53?.72:.693)/(w+.45),(lower-upper)/(h+.45));
 const thick=Math.max(2,size*.027);
 const width=(w+.39)*size+2*thick,height=(h+.39)*size+2*thick;
 const gutter=(W-width)/2,top=upper+(lower-upper-height)*(port?.46:.44);
 step=size;
 const px=n=>n+'px';
 function place(sel,props){for(const [key,val] of Object.entries(props))$(sel).style[key]=px(val)}
 board.style.setProperty('--step',px(size));
 board.style.setProperty('--wall',px(thick));
 place('#board',{width,height,top,left:gutter});
 $('#stars').style.transform=port?'':'translateX('+px(Math.min(0,gutter-$('.brand').getBoundingClientRect().left-$('.brand').offsetWidth*.5-68*unit))+')';
 const sideWidth=port?Math.min(W*.618,H*.495):Math.min(gutter*.933,245*unit,(H-top-size*1.04)/2.02);
 place('#side',{width:sideWidth,left:port?W*.035:(gutter-sideWidth)/2,fontSize:port?sideWidth*.053:sideWidth*.093});
 place('#cottage',{width:port?W*.33:Math.min(gutter*.9,258*unit),right:port?W*.01:(gutter-Math.min(gutter*.9,258*unit))/2});
 const house=$('#cottage');
 if(!port){
  const maxHouse=Math.max(0,gutter-size*.57);
  house.style.width=px(Math.min(gutter*.82,234*unit,maxHouse*1.28));
  house.style.right=px(gutter*.015);
 }
 const colorWidth=port?Math.min(W*.388,H*.226):Math.min(gutter*.95,240*unit);
 const colors=$('#colors');
 colors.style.fontSize=px(colorWidth*.098);
 place('#colors',{left:W-(port?W*.246:gutter/2)-colors.offsetWidth/2,top:port?H*.112:top+size*.31});
 place('#bee',{width:port?W*.145:Math.min(gutter*.78,190*unit),right:port?W*.015:gutter*.08,top:port?H*.795:top+height*.35});
 $('#cloud').style.visibility=(!port&&gutter>W*.179)?'hidden':'visible';
 $('#bee').style.visibility=(port||W/H<1.17)?'hidden':'visible';
 if(port){
  $('.brand').style.fontSize=px(unit*20);
  $('.top').style.fontSize=px(unit*25);
  $('.actions').style.fontSize=px(unit*19);
 }else for(const el of document.querySelectorAll('.brand,.top,.actions'))el.style.fontSize='';
}
function paint(){
 const label=types[goal][0];
 $('#kind').textContent=$('#name').textContent=label;
 $('#mini').innerHTML=$('#target').innerHTML=icon(goal);
 tiles.forEach((el,i)=>{el.innerHTML=icon(values[i]);el.setAttribute('aria-label',types[values[i]][0])});
 document.querySelectorAll('#colors button').forEach((el,i)=>el.setAttribute('aria-pressed',i===+mono));
}
function newMaze(){
 cancelHold();pointer=null;
 maze=makeMaze(mode,histories[mode]);
 const {w,h,mask,solution}=maze;
 histories[mode].push(solution.join(','));
 if(histories[mode].length>6)histories[mode].shift();
 const choices=types.map((_,i)=>i).filter(k=>k!==goal);
 values=[];
 let bag=[];
 mask.forEach((yes,i)=>{
  if(!bag.length)bag=shuffle(choices.slice());
  if(!yes&&bag.length>1&&[values[i-1],values[i-w]].includes(last(bag)))bag.unshift(bag.pop());
  values.push(yes?goal:bag.pop());
 });
 grid.style.setProperty('--cols',w);grid.style.setProperty('--rows',h);
 grid.innerHTML='<div class="tile" role="img"></div>'.repeat(w*h);
 tiles=Array.from(grid.children);
 trail.setAttribute('viewBox','0 0 '+w*100+' '+h*100);
 paintDiff();
 paint();resetRoute();layout();
}
function say(text){$('#message').innerHTML=text}
function guide(){say('從箭頭出發，沿著<br>'+types[goal][0]+'走回家吧！')}
function resetRoute(){
 clearTimeout(completion);pointer=null;won=false;misses=0;hintIndex=-1;
 route=[0];$('.win').hidden=true;$('#party').replaceChildren();$('#rainbow').style.display='none';
 guide();draw();
}
function draw(){
 const {w,solution}=maze;
 const points=route.map(i=>[i%w*100+50,Math.floor(i/w)*100+50]);
 let path='M'+points[0].join(' ');
 for(let i=1;i<points.length-1;i++){
  const [x,y]=points[i],a=points[i-1],b=points[i+1];
  path+=' L'+(x+(a[0]-x)*.12)+' '+(y+(a[1]-y)*.12)+' Q'+x+' '+y+' '+(x+(b[0]-x)*.12)+' '+(y+(b[1]-y)*.12);
 }
 if(points.length>1)path+=' L'+last(points).join(' ');
 for(const p of trail.querySelectorAll('path'))p.setAttribute('d',path);
 $('#nodes').innerHTML=points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===route.length-1?9:6.4)+'" fill="#f98e43" stroke="#fff8ce" stroke-width="'+(i===route.length-1?3:1.3)+'"/>').join('');
 tiles.forEach((el,i)=>{
  el.classList.toggle('seen',route.includes(i));
  el.classList.toggle('tail',!won&&last(route)===i);
  el.classList.toggle('halo',hintIndex===i&&!won);
 });
 const progress=route.filter(i=>solution.includes(i)).length-1;
 const stars=won?3:Math.min(2,Math.floor(progress*3/(solution.length-1)));
 if($('#stars').children.length===0)$('#stars').innerHTML='<svg viewBox="0 0 100 100"><use href="#star"/></svg>'.repeat(3);
 [...$('#stars').children].forEach((el,i)=>el.classList.toggle('on',i<stars));
 $('#stars').setAttribute('aria-label','已點亮 '+stars+' 顆星');
}
function unlock(){
 if(!enabled)return;
 try{
  if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio)ctx=new Audio()}
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 }catch{}
}
function tone(hz,len,delay=0,volume=.085,end=hz,kind='sine'){
 if(!ctx||!enabled||ctx.state!=='running')return;
 const t=ctx.currentTime+delay,node=ctx.createOscillator(),gain=ctx.createGain();
 node.type=kind;node.frequency.setValueAtTime(hz,t);node.frequency.exponentialRampToValueAtTime(end,t+len*.7);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.007);
 gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 node.connect(gain).connect(ctx.destination);node.start(t);node.stop(t+len+.01);
}
function plink(hz,delay=0){tone(hz,.34,delay,.094);tone(hz*2.005,.12,delay,.024)}
function sparkle(){tone(940,.24);tone(1410,.32,.093,.042)}
function showHint(){
 if(won)return;
 const k=maze.solution.indexOf(last(route));
 hintIndex=k<0?route[route.length-2]:maze.solution[k+1];
 say(k<0?'這邊走不通，<br>往亮亮的格子退！':'找到發光的格子，<br>往那裡走吧！');
 sparkle();draw();
}
function wiggle(i,spin=false){
 if(reduced)return;
 const el=tiles[i].firstElementChild;
 el.getAnimations().forEach(anim=>anim.cancel());
 const frames=spin?['rotate(0)','scale(.82) rotate(160deg)','rotate(360deg)']:['rotate(0)','rotate(-10deg)','rotate(9deg)','rotate(-6deg)','rotate(0)'];
 el.animate(frames.map(transform=>({transform})),{duration:spin?480:315,easing:'ease-in-out'});
}
function attempt(i,tap=false){
 const t=last(route);
 if(won||i<0||i>=tiles.length||t===i)return;
 if(distance(t,i,maze.w)!==1){
  if(tap&&values[i]!==goal)wiggle(i,true);
  return;
 }
 const back=i===route[route.length-2];
 if(back){
  route.pop();tone(525,.19,0,.065,342);
 }else if(values[i]!==goal){
  wiggle(i);tone(275,.17,0,.082,159,'triangle');
  if(++misses>=2){misses=0;showHint()}
  else say('再找一找，<br>哪一格是'+types[goal][0]+'？');
  return;
 }else if(!route.includes(i)){
  route.push(i);plink(380*Math.pow(2,(route.length-1)/18));
 }else return;
 misses=0;hintIndex=-1;won=i===tiles.length-1;
 if(won)say('走到出口了，<br>謝謝你帶我回家！');
 else if(maze.near[i].every(j=>!maze.mask[j]||route.includes(j)))say('前面沒路了，<br>退一格試試看！');
 else if(route.length===1)guide();
 else if(back)say('繼續找找看，<br>還有哪條路呢？');
 else say('沿著'+types[goal][0]+'走，<br>也可以一格格點！');
 draw();if(won)celebrate();
}
function celebrate(){
 pointer=null;
 $('#rainbow').style.display='';
 [523.25,659.26,783.99,1046.5].forEach((v,i)=>plink(v,.1+i*.125));
 const party=$('#party');
 if(!reduced){
  const palette=['#e67765','#8cc973','#61b3e0','#ffc942','#be89df'];
  for(let i=0;i<65;i++){
   const g=document.createElementNS('http://www.w3.org/2000/svg','g');
   g.innerHTML=i%4?'<rect width="9" height="17" rx="3"/>':'<use href="#star" transform="scale(.22)"/>';
   g.setAttribute('fill',palette[i%5]);party.append(g);
   const x=Math.random()*innerWidth;
   const a=g.animate([{transform:'translate('+x+'px,-32px) rotate(0deg)'},{transform:'translate('+(x+160*Math.random()-80)+'px,'+(innerHeight+60)+'px) rotate(620deg)'}],{duration:1500+Math.random()*1350,delay:Math.random()*650,fill:'both'});
   a.onfinish=()=>g.remove();
  }
 }
 completion=setTimeout(()=>{win.hidden=false;$('#next').focus({preventScroll:true})},reduced?150:1200);
}
function at(x,y,drag=false){
 const r=grid.getBoundingClientRect(),a=(x-r.left)/r.width*maze.w,b=(y-r.top)/r.height*maze.h;
 if(a<0||a>=maze.w||b<0||b>=maze.h)return -1;
 if(drag&&Math.hypot(a%1-.5,b%1-.5)>.455)return -1;
 return Math.floor(a)+maze.w*Math.floor(b);
}
board.addEventListener('pointerdown',e=>{
 if(won||pointer||e.button!==0||!e.isPrimary||hold!==null)return;
 e.preventDefault();
 const fromEntry=e.target.closest('#entry');
 if(fromEntry&&route.length>1)return;
 const i=fromEntry?0:at(e.clientX,e.clientY);
 if(i<0)return;
 if(i!==last(route)&&distance(last(route),i,maze.w)!==1){attempt(i,true);return}
 board.setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,cell:i};
 attempt(i,true);
});
function move(e){
 if(!pointer||e.pointerId!==pointer.id)return;
 const p=pointer,dx=e.clientX-p.x,dy=e.clientY-p.y;
 const samples=Math.ceil(Math.hypot(dx,dy)/(step*.18));
 for(let j=1;j<=samples&&pointer;j++){
  const i=at(p.x+dx*j/samples,p.y+dy*j/samples,true);
  if(i>=0&&i!==p.cell){p.cell=i;attempt(i)}
 }
 p.x=e.clientX;p.y=e.clientY;
}
board.addEventListener('pointermove',move);
board.addEventListener('pointerup',e=>{move(e);if(pointer?.id===e.pointerId)pointer=null});
for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{if(pointer?.id===e.pointerId)pointer=null});
let hold=null,frame=0,timeout=0;
function cancelHold(){
 clearTimeout(timeout);cancelAnimationFrame(frame);hold=null;
 ring.style.strokeDashoffset=String(circumference);
}
function finishHold(){
 if(!hold)return;
 if(performance.now()-hold.start<800){timeout=setTimeout(finishHold,1);return}
 cancelHold();resetRoute();tone(420,.25,0,.08,610);
}
function beginHold(id){
 if(hold||pointer||won)return;
 hold={id,start:performance.now()};
 function tick(){
  if(!hold)return;
  const f=Math.min(1,(performance.now()-hold.start)/800);
  ring.style.strokeDashoffset=String(circumference*(1-f));
  if(f<1)frame=requestAnimationFrame(tick);
 }
 tick();timeout=setTimeout(finishHold,800);
}
const reset=$('#reset');
reset.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 e.preventDefault();reset.setPointerCapture(e.pointerId);beginHold(e.pointerId);
});
reset.addEventListener('pointermove',e=>{
 if(hold?.id!==e.pointerId)return;
 const r=reset.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancelHold();
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])reset.addEventListener(type,e=>{
 if(hold?.id===e.pointerId){
  if(type==='pointerup'&&performance.now()-hold.start>=800)finishHold();else cancelHold();
 }
});
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)beginHold('keyboard')}};
reset.onkeyup=()=>{if(hold?.id==='keyboard')cancelHold()};
reset.onblur=()=>{if(hold?.id==='keyboard')cancelHold()};
window.addEventListener('blur',()=>{pointer=null;cancelHold()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pointer=null;cancelHold()}});
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
 unlock();
 if(!win.hidden&&e.key==='Tab'){e.preventDefault();$('#next').focus();return}
 const d={ArrowUp:-maze.w,ArrowDown:maze.w,ArrowLeft:-1,ArrowRight:1}[e.key];
 if(d&&!e.repeat&&!won&&!pointer){e.preventDefault();attempt(last(route)+d)}
});
$('#diffPlaque').onclick=()=>{window.KPBDiffPicker?.open()};
function setDiff(key){
 const i=DIFFS.indexOf(key);
 if(i<0||i===mode)return;
 mode=i;persistMode();newMaze();plink(495);
}
document.querySelectorAll('#colors button').forEach((el,i)=>el.onclick=()=>{mono=!!i;paint();plink(640)});
$('#sound').onclick=()=>{
 enabled=!enabled;$('#sound').setAttribute('aria-pressed',enabled);
 if(enabled){unlock();plink(620)}else if(ctx)ctx.suspend().catch(()=>{});
};
$('#hint').onclick=showHint;
$('#next').onclick=()=>{goal=(goal+1)%(types.length-1);newMaze();plink(530)};
addEventListener('resize',layout);
window.SELF_CHECK=function(){
 const cfg=modes[mode],flags=Uint8Array.from(values,k=>+(k===goal));
 const s=solve(flags,graph(cfg.w,cfg.h),2);
 const test=new Uint8Array(48);test.fill(1,0,8);for(let i=15;i<48;i+=8)test[i]=1;
 const large=solve(test,graph(8,6),2);
 return {
  gridDimensions:maze.w===cfg.w&&maze.h===cfg.h&&grid.children.length===cfg.w*cfg.h,
  uniqueSolution:s.count===1&&s.first.join(',')===maze.solution.join(','),
  noDiagonalMoves:[maze.solution,route].every(seq=>seq.every((v,i)=>!i||distance(v,seq[i-1],cfg.w)===1)),
  usesSafeVisitedStructure:maze.mask instanceof Uint8Array&&s.safe&&large.safe&&large.count===1&&last(large.first)===47,
  resetRingIdle:hold===null&&Math.abs(parseFloat(ring.style.strokeDashoffset)-circumference)<.001
 };
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff});
newMaze();
