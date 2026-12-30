"use strict";
const $=id=>document.getElementById(id), game=$("game");
const colors=["#EE6B6B","#4E8AD3","#F5C44E"], rims=["#dc525c","#3778ba","#e5a735"], names=["紅色","藍色","黃色"];
// Size, movement range, palette size, and inclusive segment limits.
const modes=[
 {name:"簡單",n:3,kind:0,k:1,min:2,max:4},
 {name:"普通",n:4,kind:2,k:3,min:4,max:7},
 {name:"困難",n:4,kind:3,k:3,min:6,max:8}
];

function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
function geometry(n){
 const points=Array.from({length:n*n},(_,i)=>[i%n,Math.floor(i/n)]);
 const xy=points.map(([x,y])=>[56+x*310/(n-1),56+y*310/(n-1)]);
 const edges=[],ids=new Map(),key=(a,b)=>Math.min(a,b)*16+Math.max(a,b);
 points.forEach(([x,y],a)=>points.forEach(([X,Y],b)=>{
  let u=Math.abs(X-x),v=Math.abs(Y-y);
  if(a>=b||gcd(u,v)!==1)return;
  let type=!u||!v?0:u===v?1:Math.max(u,v)===2?2:3;
  ids.set(key(a,b),edges.length);edges.push({a,b,type,bit:1n<<BigInt(edges.length)});
 }));
 function split(a,b){
  let [x,y]=points[a],[X,Y]=points[b],g=gcd(Math.abs(X-x),Math.abs(Y-y)),s=(b-a)/g;
  return Array.from({length:g},(_,j)=>ids.get(key(a+j*s,a+(j+1)*s)));
 }
 return {points,xy,edges,split};
}
const grids={3:geometry(3),4:geometry(4)};
function masks(g,map){
 let out=[0n,0n,0n];for(const [i,c] of map)out[c]|=g.edges[i].bit;
 return out;
}
const signature=(g,map)=>g.xy.length+"|"+masks(g,map).join("/");
function orient([x,y],[a,b],[c,d]){return (a-x)*(d-y)-(b-y)*(c-x)}
function crosses(a,b,c,d){
 return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0;
}
// Form short chains in each color. Prefer open space and unambiguous junctions.
function generate(p,rng=Math.random){
 const g=grids[p.n], count=p.min+Math.floor(rng()*(p.max-p.min+1));
 const order=Array.from({length:p.k},(_,i)=>i);
 for(let i=order.length-1;i;i--){let j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const map=new Map(),deg=new Array(p.n*p.n).fill(0),pos=g.points;
 let long=0;
 for(let j=0;j<order.length;j++){
  let end=-1,prev=-1;
  const len=Math.floor(count/p.k)+(j<count%p.k?1:0);
  for(let t=0;t<len;t++){
   let best=-Infinity,pick;
   g.edges.forEach(({a,b,type},i)=>{
    if(type>p.kind||map.has(i))return;
    if(b===end||end===-1&&rng()<.5)[a,b]=[b,a];
    let score=rng()*3.8;
    if(end!==-1&&a!==end)score-=8;
    if(end===-1||a!==end)score-=deg[a]*3;
    score-=deg[b]*2.5;
    if(prev!==-1&&a===end&&orient(pos[prev],pos[a],pos[b])===0)score-=1.7;
    if(type>=2)score+=p.kind===3&&long===0?4.5:p.kind===2&&long===0?-1:-2.6;
    if(type===1)score-=.32;
    for(let id of map.keys()){
     let {a:u,b:v}=g.edges[id];
     if(crosses(pos[a],pos[b],pos[u],pos[v]))score-=p.kind===3?1.6:4;
     for(let x of [a,b])if(x===u||x===v){
      let q=pos[x],z=pos[x===a?b:a],w=pos[x===u?v:u];
      let dx=z[0]-q[0],dy=z[1]-q[1],fx=w[0]-q[0],fy=w[1]-q[1];
      if(dx*fx+dy*fy>.82*Math.hypot(dx,dy)*Math.hypot(fx,fy))score-=6;
     }
    }
    if(score>best){best=score;pick={i,a,b,type}}
   });
   const {i,a,b,type}=pick;deg[a]++;deg[b]++;prev=a;end=b;
   map.set(i,order[j]);if(type>=2)long++;
  }
 }
 return map;
}
function runSelfCheck(){
 let seed=13579,errors=[],passed=0,last="";
 function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(const g of Object.values(grids)){
  if(g===grids[4]&&(g.edges.length!==86||g.edges.filter(e=>e.type<=1).length!==42))errors.push("4x4 edge count");
  g.points.forEach(([x,y],a)=>g.points.forEach(([X,Y],b)=>{
   let path=g.split(a,b),reverse=g.split(b,a).reverse();
   if(path.length!==gcd(Math.abs(X-x),Math.abs(Y-y))||path.some((i,j)=>!g.edges[i]||i!==reverse[j]))errors.push([a,b]);
  }));
  if(masks(g,g.edges.map((e,i)=>[i,0]))[0]!==((1n<<BigInt(g.edges.length))-1n))errors.push("bitmask");
 }
 // These are validation samples only. Play always generates a fresh puzzle.
 for(let i=0;i<100;i++){
  const p=i%4===3?{n:3,k:2,kind:1,min:3,max:5}:modes[i%4],g=grids[p.n],m=generate(p,rng),sig=signature(g,m);
  if(sig===last||m.size<p.min||m.size>p.max||new Set(m.values()).size!==p.k||[...m].some(([id,c])=>!g.edges[id]||g.edges[id].type>p.kind||c>=p.k))errors.push(i);
  else passed++;last=sig;
 }
 const report={totalSamples:100,validSamples:passed,errors};console.info("[SELF_CHECK]",report);return report;
}
window.__SELF_CHECK__=runSelfCheck();window.runSelfCheck=runSelfCheck;
const KEYS=["easy","normal","hard"],store=window.KPBStorage?.("rainbow-pegboard");
let savedMode=KEYS.indexOf(store?.get("diff"));
let mode=savedMode>=0?savedMode:0,params=modes[mode],grid,goal,goalBits,lines=new Map(),historyList=[],recent=[];
let lastDiff=mode;
let color=0,armed=null,drag=null,hintTimer,resetting=null,won=false,muted=false,ctx,custom;
let portrait=false,layoutHeight=720;
const tr=(x,y,s=1)=>"translate("+x+" "+y+") scale("+s+")";
function place(id,...args){$(id).setAttribute("transform",tr(...args))}
function bind(el,fn){
 el.addEventListener("click",fn);
 el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&!e.repeat){e.preventDefault();fn(e)}});
}
function unlock(){
 if(muted)return;
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume().catch(()=>{})}catch{}
}
document.addEventListener("pointerdown",unlock,true);
document.addEventListener("keydown",unlock,true);
function tone(freq,time=.25,vol=.1,delay=0,bend=1){
 if(!ctx||muted)return;
 let t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain();
 o.frequency.setValueAtTime(freq*bend,t);o.frequency.exponentialRampToValueAtTime(freq,t+.065);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+time);
 o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+time+.02);
}
function pluck(c){let f=[392,493.88,587.33][c];tone(f,.48,.135,0,1.24);tone(f*2.02,.22,.038,.012)}
function tick(){tone(420,.13,.092,0,1.15)}
function erase(){tone(282,.24,.09,0,.85)}
function layout(){
 let w=innerWidth,h=innerHeight,ratio=w/h;
 portrait=ratio<1.03;
 let vw=portrait?640:1280,H=layoutHeight=portrait?Math.max(940,Math.min(1270,vw/ratio)):720;
 game.setAttribute("viewBox","0 0 "+vw+" "+H);
 document.body.style.setProperty("--dot",Math.max(15,22*Math.min(w/vw,h/H))+"px");
 $("decor").style.display=portrait?"none":"";
 if(portrait){
  place("brand",16,52,.9);place("utility",399,47,.99);place("modes",320,159,1.29);
  let room=H-435,s=Math.min(1.01,room/887),r=Math.min(1.26,(room-422*s)/422);
  let top=246, low=top+422*s+58;
  place("reference",221-211*s,top,s);place("buddy",532,top+46,Math.min(1.02,s*1.09));
  place("right",320-211*r,low,r);place("tools",275,H-62,1.04);
 }else{
  place("brand",34,58);place("modes",639,57);place("utility",1038,54);
  place("reference",149,151);place("right",629,151);place("buddy",1165,270);place("tools",600,653);
 }
 $("say").innerHTML=won?"太棒了！":speech();
 cancelDrag();cancelHold();
}
function speech(){
 return '<tspan x="2" y="-6">'+(portrait?"看上面，":"看左邊，")+'</tspan><tspan x="2" y="23">拉出一樣的線！</tspan>';
}
function drawModes(){
 const i=mode===3?lastDiff:mode,name=modes[i].name;
 let s='<rect x="-201" y="-31" width="402" height="62" rx="31" class="box soft"/>';
 s+='<g class="ui" role="button" aria-label="目前難度'+name+'，點一下選擇難度" tabindex="0" id="diff" transform="translate(-70 0)"><g><rect x="-110" y="-25" width="220" height="50" rx="25" fill="url(#mint)"/>';
 for(let j=0;j<3;j++)s+='<rect x="'+(-78+j*8)+'" y="'+(2-j*6)+'" width="5.7" height="'+(9+j*6)+'" rx="2.8" fill="white" opacity="'+(j<=i?1:.28)+'"/>';
 s+='<text x="18" y="7" font-size="20" class="white">'+name+'</text></g></g>';
 s+='<g id="settings" role="button" aria-label="自訂題目" tabindex="0" class="ui" transform="translate(168 0)"><g><circle r="25" fill="'+(mode===3?'#43b5aa':'transparent')+'"/><g stroke="'+(mode===3?'white':'#7295ab')+'" stroke-width="3.3" stroke-linecap="round"><path d="M-12-9H12M-12 0H12M-12 9H12"/><g fill="white"><circle cx="-4" cy="-9" r="3"/><circle cx="5" r="3"/><circle cy="9" cx="-3" r="3"/></g></g></g></g>';
 $("modes").innerHTML=s;
 bind($("diff"),()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()});
 bind($("settings"),settings);
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0)return;
 lastDiff=i;store?.set("diff",key);
 if(mode===i){if(window.KPBDiffPicker)KPBDiffPicker.refresh();return}
 mode=i;params=modes[i];start();if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function tray(){
 let k=params.k,w=28+82*k;
 let s='<rect x="'+(-w/2)+'" y="-44" width="'+w+'" height="88" rx="42" class="box soft"/>';
 for(let c=0;c<k;c++){
  let x=82*(c-(k-1)/2);
  s+='<g class="ui" tabindex="0" aria-label="'+names[c]+'" role="button" id="sw'+c+'" transform="'+tr(x,0)+'"><g><circle r="39" fill="transparent"/><circle class="halo" r="36.8" fill="white" stroke="#ffc85a" stroke-width="4" style="filter:drop-shadow(0 0 4px #ffcd56aa)"/><circle cy="2" r="30" fill="'+rims[c]+'"/><circle cy="-1" r="29.5" fill="'+colors[c]+'"/><path d="M-20-14Q-12-26 4-24" stroke="white" stroke-width="4" stroke-linecap="round" fill="none" opacity=".32"/><path class="check" d="M-12-1L-4 7 13-10" stroke="white" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
 }
 $("palette").innerHTML=s;
 place("undo",-w/2-63,0);place("next",w/2+107,0);
 for(let c=0;c<k;c++)bind($("sw"+c),()=>{select(c);pluck(c)});
 select(color);
}
function select(c){
 color=c;
 for(let i=0;i<params.k;i++){
  const el=$("sw"+i);el.setAttribute("aria-pressed",c===i);
  el.querySelectorAll(".halo,.check").forEach(node=>node.style.visibility=c===i?"visible":"hidden");
 }
 halo();
}
function halo(){
 let i=drag?.from??armed;
 $("chosen").innerHTML=i==null?"":'<g transform="'+tr(...grid.xy[i])+'"><circle r="25" class="pulse" fill="'+colors[color]+'" fill-opacity=".26" stroke="'+colors[color]+'" stroke-width="3"/></g>';
}
function draw(map,where){
 let s="",pins=new Map();
 for(let c=0;c<3;c++){
  let path="";
  for(let [id,col] of map)if(c===col){
   let {a,b}=grid.edges[id];path+="M"+grid.xy[a]+"L"+grid.xy[b];
   for(let i of [a,b]){if(!pins.has(i))pins.set(i,new Set());pins.get(i).add(c)}
  }
  if(path)s+='<g fill="none" stroke-linecap="round" opacity=".94"><path d="'+path+'" stroke="'+rims[c]+'" stroke-width="22"/><path d="'+path+'" stroke="'+colors[c]+'" stroke-width="17"/></g>';
 }
 for(const [i,set] of pins){
  let j=0;
  for(let c of set){
   let part=100/set.size;
   s+='<circle transform="'+tr(...grid.xy[i])+' rotate('+(-90+j*part*3.6)+')" r="16.4" fill="none" stroke="'+colors[c]+'" stroke-width="7" pathLength="100" stroke-dasharray="'+part+' '+(100-part)+'"/>';j++;
  }
 }
 $(where).innerHTML=s;
}
function board(){
 let pins="",hit="";
 grid.xy.forEach(([x,y],i)=>{
  pins+='<use href="#peg" x="'+x+'" y="'+y+'"/>';
  hit+='<circle class="key" role="button" tabindex="0" aria-label="第 '+(Math.floor(i/params.n)+1)+' 排，第 '+(i%params.n+1)+' 個釘子" cx="'+x+'" cy="'+y+'" r="34" fill="transparent" data-pin="'+i+'"/>';
 });
 $("leftPins").innerHTML=$("rightPins").innerHTML=pins;
 $("answer").innerHTML='<rect width="422" height="422" rx="30" fill="transparent"/>'+hit;
 draw(goal,"target");
}
function start(first=false){
 cancelHold();cancelDrag();clearHint();armed=null;won=false;color=0;lines=new Map();historyList=[];
 grid=grids[params.n];
 if(first){
  goal=new Map();
  for(const [c,...seq] of [[1,0,4,5],[2,1,10,11],[0,8,13,11]])for(let i=1;i<seq.length;i++)for(const id of grid.split(seq[i-1],seq[i]))goal.set(id,c);
 }else{
  let tries=0;
  do{goal=generate(params)}while(recent.includes(signature(grid,goal))&&++tries<30);
  tick();
 }
 recent.push(signature(grid,goal));if(recent.length>20)recent.shift();
 goalBits=masks(grid,goal);$("confetti").innerHTML="";$("fox").classList.remove("cheer");
 $("nextLabel").textContent="換一題";$("next").setAttribute("aria-label","換一題");$("say").innerHTML=speech();
 drawModes();board();tray();refresh();
}
function refresh(){
 draw(lines,"bands");
 let count=0;for(let [id,c] of goal)if(lines.get(id)===c)count++;
 const extra=[...lines.keys()].filter(id=>!goal.has(id)).length;
 $("meter").setAttribute("width",158*count/(goal.size+extra));
 $("count").textContent=count+" / "+(goal.size+extra);
 $("undo").classList.toggle("inactive",!historyList.length);
 $("undo").setAttribute("aria-disabled",!historyList.length);
 let solved=masks(grid,lines).every((m,c)=>m===goalBits[c]);
 if(solved&&!won)celebrate();
 if(!solved){
  if(won){$("fox").classList.remove("cheer");$("confetti").innerHTML=""}
  $("nextLabel").textContent="換一題";$("next").setAttribute("aria-label","換一題");
  $("say").innerHTML=count===goal.size&&extra?'<tspan x="0" y="-6">多了一點線，</tspan><tspan x="0" y="23">按 ? 看看吧！</tspan>':speech();
 }
 won=solved;
}
function remember(){historyList.push(new Map(lines));if(historyList.length>120)historyList.shift()}
function connect(a,b){
 if(a===b||won)return;
 clearHint();armed=null;halo();remember();
 let ids=grid.split(a,b);
 let remove=ids.every(i=>lines.get(i)===color);
 for(let i of ids)if(remove)lines.delete(i);else lines.set(i,color);
 if(remove)erase();else pluck(color);
 refresh();
}
function bounce(el){el.classList.remove("bounce");void el.getBoundingClientRect();el.classList.add("bounce")}
function celebrate(){
 clearHint();bounce($("bands"));bounce($("target"));$("fox").classList.add("cheer");
 $("say").textContent="太棒了！";$("nextLabel").textContent="下一題";$("next").setAttribute("aria-label","下一題");bounce($("next").firstElementChild);
 [523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,.55,.106,.11+i*.12));
 let bits="";
 for(let i=0;i<65;i++){
  let x=Math.random()*(portrait?640:1280),y=-Math.random()*240;
  bits+='<rect x="'+x+'" y="'+y+'" rx="3" width="9" height="17" class="bit" fill="'+[...colors,"#62cdb5","#c2a5f2"][i%5]+'" style="--dy:'+(layoutHeight+270)+'px;--dx:'+(Math.random()*280-140)+'px;--t:'+(1.35+Math.random()*1.25)+'s;--roll:'+(Math.random()*700)+'deg"/>';
 }
 $("confetti").innerHTML=bits;
}

function guide(a,b,c){
 let d="M"+a+"L"+b;
 return '<g fill="none" stroke-linecap="round"><path d="'+d+'" stroke="'+colors[c]+'" stroke-width="25" opacity=".23"/><path d="'+d+'" stroke="white" stroke-width="14" opacity=".9"/><path d="'+d+'" stroke="'+colors[c]+'" class="dash" stroke-width="10" stroke-dasharray="12 16"/></g>';
}
function clearHint(){clearTimeout(hintTimer);$("hints").innerHTML=""}
function hint(){
 if(won||drag)return;
 clearHint();armed=null;
 let missing=[...goal].filter(([i,c])=>lines.get(i)!==c);
 let [id,c]=missing.find(([i,k])=>k===color)??missing[0]??[...lines].find(([i])=>!goal.has(i));
 select(c);let {a,b}=grid.edges[id],s=guide(grid.xy[a],grid.xy[b],c);
 for(let i of [a,b])s+='<g transform="'+tr(...grid.xy[i])+'"><circle r="24" class="pulse" stroke="'+colors[c]+'" stroke-width="4" fill="none"/></g>';
 if(!missing.length)$("say").innerHTML='<tspan x="0" y="-6">再連一次，</tspan><tspan x="0" y="23">就能擦掉囉！</tspan>';
 $("hints").innerHTML=s;hintTimer=setTimeout(clearHint,2000);
 tone(784,.34,.09);tone(1046,.45,.08,.14);
}
function local(e){
 const pt=game.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 return pt.matrixTransform($("right").getScreenCTM().inverse());
}
function nearest(pt){
 let best=null,d=Math.max(params.n===3?49:39,44/$("right").getScreenCTM().a);
 grid.xy.forEach(([x,y],i)=>{let v=Math.hypot(pt.x-x,pt.y-y);if(v<=d){best=i;d=v}});
 return best;
}
function cancelDrag(){drag=null;$("preview").innerHTML="";halo()}
function tap(i){
 if(won)return;
 if(armed==null||armed===i){armed=armed===i?null:i;halo();tick()}
 else connect(armed,i);
}
const pad=$("answer");
pad.addEventListener("pointerdown",e=>{
 if(e.button!==0||drag||won||resetting||!e.isPrimary)return;
 e.preventDefault();let from=nearest(local(e));
 if(from==null){armed=null;halo();return}
 pad.setPointerCapture(e.pointerId);drag={id:e.pointerId,from,x:e.clientX,y:e.clientY,moved:false};
 halo();tick();
});
pad.addEventListener("pointermove",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
 drag.moved=true;let p=local(e),to=nearest(p);
 let pt=to!=null&&to!==drag.from?grid.xy[to]:[Math.max(0,Math.min(422,p.x)),Math.max(0,Math.min(422,p.y))];
 $("preview").innerHTML=guide(grid.xy[drag.from],pt,color);
});
pad.addEventListener("pointerup",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let {from,moved}=drag,to=nearest(local(e));cancelDrag();
 if(to!=null&&to!==from)connect(from,to);
 else if(!moved&&to===from)tap(from);
});
for(let event of ["pointercancel","lostpointercapture"])pad.addEventListener(event,e=>{if(drag?.id===e.pointerId)cancelDrag()});
pad.addEventListener("keydown",e=>{
 if(e.target.dataset.pin==null)return;
 let i=Number(e.target.dataset.pin),n=params.n;
 if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)tap(i);return}
 let next=i+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key]??0);
 if(next!==i&&grid.xy[next]){e.preventDefault();pad.querySelector('[data-pin="'+next+'"]').focus()}
});
pad.addEventListener("click",e=>{if(e.detail===0&&e.target.dataset.pin!=null)tap(Number(e.target.dataset.pin))});
function cancelHold(){
 if(resetting)cancelAnimationFrame(resetting.frame);resetting=null;
 $("ring").setAttribute("opacity",0);$("ring").setAttribute("stroke-dashoffset",100);
}
function finishReset(){
 cancelHold();cancelDrag();clearHint();armed=null;halo();if(lines.size)remember();lines.clear();erase();refresh();
}
function beginHold(id){
 if(resetting||drag)return;
 resetting={id,start:performance.now()};$("ring").setAttribute("opacity",1);
 function advance(){
  if(!resetting)return;
  let fraction=Math.min(1,(performance.now()-resetting.start)/800);
  $("ring").setAttribute("stroke-dashoffset",100-100*fraction);
  if(fraction>=1)finishReset();else resetting.frame=requestAnimationFrame(advance);
 }
 advance();
}
$("reset").addEventListener("pointerdown",e=>{
 if(e.button!==0||!e.isPrimary||resetting)return;e.preventDefault();$("reset").setPointerCapture(e.pointerId);beginHold(e.pointerId);
});
$("reset").addEventListener("pointermove",e=>{
 if(e.pointerId!==resetting?.id)return;
 let pt=game.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;pt=pt.matrixTransform($("reset").getScreenCTM().inverse());
 if(Math.hypot(pt.x,pt.y)>49)cancelHold();
});
for(let ev of ["pointercancel","lostpointercapture","pointerup"])$("reset").addEventListener(ev,e=>{
 if(e.pointerId!==resetting?.id)return;
 if(ev==="pointerup"&&performance.now()-resetting.start>=800)finishReset();else cancelHold();
});
$("reset").onkeydown=e=>{if([" ","Enter"].includes(e.key)){e.preventDefault();if(!e.repeat)beginHold("key")}};
$("reset").onkeyup=e=>{if(resetting?.id==="key"&&[" ","Enter"].includes(e.key))cancelHold()};
$("reset").onblur=cancelHold;
window.addEventListener("blur",()=>{cancelDrag();cancelHold()});
document.addEventListener("visibilitychange",()=>{cancelDrag();cancelHold()});
bind($("undo"),()=>{
 if(!historyList.length)return;
 cancelDrag();clearHint();armed=null;halo();lines=historyList.pop();erase();refresh();
});
bind($("next"),()=>start());
bind($("help"),hint);
bind($("sound"),()=>{
 muted=!muted;
 $("sound").setAttribute("aria-label",muted?"開啟音效":"關閉音效");
 $("wave").setAttribute("d",muted?"M6-6L17 6M17-6L6 6":"M7-7Q14 0 7 7M13-13Q25 0 13 13");
 if(!muted){unlock();tick()}
});
function settings(){
 cancelDrag();cancelHold();custom={...params,min:goal.size,max:goal.size};
 $("shade").hidden=false;game.setAttribute("inert","");game.style.pointerEvents="none";
 options();$("close").focus();
}
function options(){
 $("range").textContent=["只出水平線和垂直線","加入 45° 斜線","加入跨兩格、偏一格的斜線",custom.n===3?"包含所有九釘板的連線方向":"包含跨三格的長斜線"][custom.kind];
 const rows=[
 ["n","釘板",["3 × 3","4 × 4"],3],["k","顏色",["1 色","2 色","3 色"],1],
 ["min","線段",["2","3","4","5","6","7","8"],2],
 ["kind","方向",["橫直","斜線","跳格","全部"],0]];
 $("options").innerHTML=rows.map(([key,label,choices,base])=>'<div class="row"><span>'+label+'</span>'+choices.map((name,i)=>'<button data-key="'+key+'" data-value="'+(base+i)+'" aria-pressed="'+(custom[key]===base+i)+'">'+name+'</button>').join("")+'</div>').join("");
}
$("options").onclick=e=>{
 let {key,value}=e.target.dataset;if(!key)return;
 custom[key]=+value;
 if(key==="k")custom.min=Math.max(custom.min,custom.k);
 custom.k=Math.min(custom.k,custom.min);custom.max=custom.min;
 options();$("options").querySelector('[data-key="'+key+'"][data-value="'+value+'"]').focus();tick();
};
function closeSettings(){
 $("shade").hidden=true;game.removeAttribute("inert");game.style.pointerEvents="";$("settings").focus({preventScroll:true});
}
$("close").onclick=closeSettings;
$("shade").onclick=e=>{if(e.target===$("shade"))closeSettings()};
$("apply").onclick=()=>{closeSettings();mode=3;params={...custom};start()};
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  if(!$("shade").hidden)closeSettings();else{armed=null;cancelDrag();clearHint()}
 }
 if(!$("shade").hidden&&e.key==="Tab"){
  if(e.shiftKey&&document.activeElement===$("close")){e.preventDefault();$("apply").focus()}
  else if(!e.shiftKey&&document.activeElement===$("apply")){e.preventDefault();$("close").focus()}
 }
});
window.addEventListener("resize",layout);layout();
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[mode===3?lastDiff:mode],setDiff});
start(mode===1);
