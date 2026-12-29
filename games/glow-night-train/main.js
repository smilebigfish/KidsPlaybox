'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('scene'),ns=stage.namespaceURI;
const set=(el,attrs)=>{for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);return el};
function pos(el,x,y,s=1,a=0){el.setAttribute('transform',`translate(${x} ${y}) rotate(${a}) scale(${s})`)}
function stamp(id,x=0,y=0,s=1,c='inherit',a=0){return `<use href="#${id}" fill="${c}" style="color:${c}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`}
function add(parent,attrs={}){const el=set(document.createElementNS(ns,'g'),attrs);parent.append(el);return el}
function replay(el,c){el.classList.remove(c);void el.getBoundingClientRect();el.classList.add(c)}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const mod=(n,m)=>(n%m+m)%m,clamp=v=>Math.max(0,Math.min(1,v)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,p)=>a+(b-a)*p;
const rand=a=>a[Math.floor(Math.random()*a.length)];
function shuffled(a,r=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const animals=['rabbit','bear','cat','duck','elephant','whale'];
const cn={rabbit:'兔子',bear:'小熊',cat:'小貓',duck:'小鴨',elephant:'大象',whale:'鯨魚'};
const animalScale={rabbit:.68,bear:.81,cat:.78,duck:.73,elephant:.66,whale:.68};
const levelsOfPlay=['簡單','普通','困難'];
const configs=[
 {n:12,ticks:[11,1,5,7],len:2,coast:0,flash:3500,speed:875},
 {n:14,ticks:[12,2,5,8,10],len:2,coast:0,flash:3500,speed:704},
 {n:16,ticks:[14,2,6,8,10,12],len:3,coast:1,flash:4000,speed:603},
 {n:18,ticks:[16,2,7,9,11,14],len:4,coast:1,flash:4500,speed:580}
];
function inside(s,p,n){return p===s.tick||p===(s.tick+1)%n}
function compose(tier,order,route,len,start){
 const c=configs[tier],stations=c.ticks.map((tick,i)=>({tick,id:animals[order[i]],place:i}));
 const sequence=route.slice(0,len).map(i=>stations[i].id);
 const first=stations.find(s=>s.id===sequence[0]);
 while(inside(first,start,c.n))start=(start+1)%c.n;
 return {tier,trackTicks:c.n,coastTicks:c.coast,flash:c.flash,speed:c.speed,stations,sequence,startTick:start}
}
// Verified route templates seed the practice pool. Live trips also remix passengers and destinations.
const LEVELS=[

 compose(0,[0, 1, 3, 2],[3],1,9),
 compose(0,[1, 0, 2, 3],[1],1,2),
 compose(0,[2, 0, 1, 3],[1, 2],2,0),
 compose(0,[5, 3, 4, 0],[0, 2],2,9),
 compose(0,[3, 1, 4, 5],[0, 3],2,1),
 compose(0,[0, 1, 2, 5],[3, 2],2,9),
 compose(1,[3, 0, 4, 5, 2],[0, 1],2,7),
 compose(1,[0, 5, 4, 1, 2],[4, 3],2,9),
 compose(1,[2, 4, 1, 5, 0],[4, 3],2,12),
 compose(1,[2, 3, 1, 5, 4],[4, 3],2,5),
 compose(1,[4, 5, 1, 0, 3],[1, 4],2,11),
 compose(1,[2, 0, 3, 1, 5],[0, 3],2,4),
 compose(1,[1, 5, 0, 2, 4],[4, 3],2,9),
 compose(1,[4, 3, 1, 2, 5],[4, 1],2,6),
 compose(2,[4, 2, 5, 0, 3, 1],[4, 3, 5],3,14),
 compose(2,[2, 4, 0, 3, 5, 1],[0, 5, 3],3,11),
 compose(2,[3, 4, 1, 2, 5, 0],[0, 5, 3],3,8),
 compose(2,[4, 1, 3, 0, 5, 2],[2, 1, 5],3,5),
 compose(2,[2, 0, 1, 5, 4, 3],[4, 3, 5],3,15),
 compose(2,[1, 3, 5, 2, 4, 0],[4, 5, 1],3,10),
 compose(2,[5, 4, 3, 2, 1, 0],[0, 4, 3],3,9),
 compose(2,[5, 0, 2, 1, 3, 4],[2, 5, 4],3,0),
 compose(3,[2, 3, 1, 0, 5, 4],[4, 2, 5, 0],4,17),
 compose(3,[4, 0, 1, 2, 5, 3],[0, 5, 3, 2],4,7),
 compose(3,[3, 0, 5, 4, 2, 1],[4, 1, 0, 5],4,7),
 compose(3,[5, 1, 2, 4, 0, 3],[0, 5, 2, 4],4,0),
 compose(3,[1, 3, 0, 5, 2, 4],[3, 1, 2, 5],4,7),
 compose(3,[0, 4, 1, 5, 2, 3],[2, 0, 5, 1],4,14),
 compose(3,[5, 2, 3, 0, 4, 1],[0, 5, 1, 4],4,10),
 compose(3,[3, 1, 4, 0, 5, 2],[0, 2, 1, 3],4,4),
];
function verify(L){
 const n=L.trackTicks,all=L.stations.flatMap(s=>[s.tick,(s.tick+1)%n]);
 const ids=new Set(L.stations.map(s=>s.id));
 const valid=v=>Number.isInteger(v)&&v>=0&&v<n;
 return {
  non_overlapping_windows:new Set(all).size===L.stations.length*2,
  unique_sequence:L.sequence.length>0&&L.sequence.every(id=>ids.has(id))&&new Set(L.sequence).size===L.sequence.length&&ids.size===L.stations.length,
  safe_start:!L.stations.some(s=>s.id===L.sequence[0]&&inside(s,L.startTick,n)),
  reachable:valid(L.startTick)&&L.stations.every(s=>valid(s.tick)&&Array.from({length:n},(_,i)=>(L.startTick+i+1+L.coastTicks)%n).includes(s.tick)),
  valid_coast:[0,1].includes(L.coastTicks)
 }
}
function runSelfCheck(){
 const levels=current?[...LEVELS,current]:LEVELS,report=levels.map(verify);
 const checks=[{name:'level_count',passed:LEVELS.length===30,detail:String(LEVELS.length)}];
 for(const key of Object.keys(report[0])){
  const fails=report.flatMap((v,i)=>v[key]?[]:[i+1]);checks.push({name:key,passed:!fails.length,detail:fails.length?fails.join(','):report.length+' / '+report.length})
 }
 return {passed:checks.every(c=>c.passed),checks}
}
window.SELF_CHECK=window.runSelfCheck=runSelfCheck;
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('glow-night-train');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=document.querySelector('#tabs .tab');if(!plaque)return;const name=levelsOfPlay[mode];plaque.querySelector('text').textContent=name;plaque.setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');plaque.setAttribute('aria-pressed','true');window.KPBDiffPicker?.refresh()}
let current=null,mode=readDiff(),phase='preview',step=0,tick=0,fraction=0,drive=null,hold=null;
let time=0,last=0,since=0,hintUntil=0,noiseAt=0,puffAt=0,wrongAt=-10000,arrive=null,hover=-1,preview=-1;
let w,h,portrait,geo,carSize,stationSize,sparks=[],puffs=[],lastRoute='',templateBag=[];
function nextTrip(){
 const tiers=mode===0?[0]:mode===1?[1]:[2,3];
 let l;
 do{
  if(!templateBag.length)templateBag=shuffled(LEVELS.filter(q=>tiers.includes(q.tier)));
  const preset=templateBag.pop(),c=configs[preset.tier];
  if(Math.random()<.24)l=preset;
  else{
   const order=shuffled([0,1,2,3,4,5]),r=shuffled(c.ticks.map((_,i)=>i));
   l=compose(preset.tier,order,r,mode===0?(Math.random()<.25?1:2):c.len,Math.floor(Math.random()*c.n));
  }
 }while(l.sequence.join(',')===lastRoute);
 return l
}
function sceneState(s){phase=s;stage.dataset.state=s;since=time}
function stationFor(index=step){return current.stations.find(s=>s.id===current.sequence[index])}
function speak(a,b){$('line1').textContent=a;$('line2').textContent=b}
function cardPath(x,y,r){return `M${x} ${y}h${geo.line}a${r} ${r} 0 0 1 0 ${2*r}h${-geo.line}a${r} ${r} 0 0 1 0 ${-2*r}Z`}
function coord(t){
 const {left,right,top,r,line,perimeter}=geo;
 const arc=Math.PI*r;
 let d=mod(t/current.trackTicks*perimeter+line/2,perimeter);
 if(d<=line)return {x:left+d,y:top,a:0};
 d-=line;
 if(d<arc){const a=d/r;return {x:right+r*Math.sin(a),y:top+r-r*Math.cos(a),a}}
 d-=arc;
 if(d<=line)return {x:right-d,y:top+2*r,a:Math.PI};
 const a=Math.PI+(d-line)/r;
 return {x:left+r*Math.sin(a),y:top+r-r*Math.cos(a),a}
}
function drawTrack(){
 const {r,left,top,perimeter}=geo;
 const path=cardPath(left,top,r);
 const count=current.trackTicks*Math.max(3,Math.round(perimeter/current.trackTicks/35));
 const ties=repeat(count,i=>{
  const {x,y,a}=coord(i/count*current.trackTicks);
  return `<g transform="translate(${x} ${y}) rotate(${a*180/Math.PI})">
  <rect x="-6.5" y="-28" width="13" height="56" rx="2" fill="#c69160" stroke="#825334" stroke-width="2.2"/>
  <path d="M-2-24V7m0 5v10M2-6v23" stroke="#f7c792" stroke-width="1.9" fill="none"/>
  </g>`
 });
 const rails=[-17.5,17.5].map(o=>{
 const d=cardPath(left,top-o,r+o);
 return `<path d="${d}" stroke="#784c32" stroke-width="9"/><path d="${d}" stroke="#989497" stroke-width="5.4"/><path d="${d}" stroke="#e4d9bd" stroke-width="2" transform="translate(0 -1.5)"/>`
 }).join('');
 const marks=repeat(current.trackTicks,i=>{
  const {x,y,a}=coord(i-.5);
  return `<circle cx="${x}" cy="${y}" r="6" fill="#fae8be" stroke="#b68b5d" stroke-width="2"/>`
 });
 $('track').innerHTML=`<g fill="none" class="card"><path d="${path}" stroke="#fff0d4" stroke-width="72"/><path d="${path}" stroke="#e8ceaa" stroke-width="65"/><path d="${path}" stroke="#fae9c9" stroke-width="60"/>${ties}${rails}${marks}</g>`
}
function silhouette(id,x=0,y=0,scale=1,color='#774529'){
 return stamp(id,x,y+({rabbit:5,bear:2,cat:2,elephant:1,duck:2,whale:3}[id]||0)*scale,scale*animalScale[id],color)
}
function stationPos(s){
 const c=coord(s.tick);
 const side=s.place===current.stations.length-1&&current.stations.length>4;
 if(side)return {x:geo.left-geo.r-(portrait?166:155),y:c.y+(portrait?8:0)};
 const upper=s.place<2;
 const sx=portrait&&!upper?Math.max(548,Math.min(1052,c.x)):c.x;
 return {x:sx,y:upper?geo.top-159*stationSize-24:geo.top+2*geo.r-163*stationSize-25}
}
function drawStations(){
 $('stops').innerHTML=current.stations.map(s=>{
   const {x,y}=stationPos(s),id=s.id;const c=coord(s.tick);
   return `<g data-animal="${id}" class="station">
   <g transform="translate(${x} ${y}) scale(${stationSize})">
    <ellipse class="glow" rx="165" ry="144" fill="url(#halo)" cy="-9"/>
    <g class="card"><use href="#station"/></g>
    <g class="lit">
     <rect x="-62" y="-26" width="124" height="60" fill="#ffe178" opacity=".39"/>
     <circle cx="-48" cy="0" r="59" fill="url(#halo)"/><circle cx="48" cy="0" r="59" fill="url(#halo)"/>
    </g>
    <g transform="translate(0 -52)">
     <g class="sign">
      <g class="lite"><circle r="41" fill="#dcad75" stroke="#fff0cd" stroke-width="8"/>
      <circle r="36" fill="#ffe3aa" stroke="#af7646" stroke-width="3"/></g>
      <circle r="35" class="lit" fill="#fff8be"/>
      ${silhouette(id)}
      <g class="taken" transform="translate(31 -19)"><circle r="15" fill="#6b9873" stroke="#fff3cd" stroke-width="3"/>${stamp('check',0,0,.75)}</g>
     </g>
    </g>
   </g>
   <g transform="translate(${c.x} ${c.y}) rotate(${c.a*180/Math.PI})">
    <ellipse rx="96" ry="55" class="lit" fill="url(#halo)"/>
    <g class="platform"><ellipse rx="82" ry="54" fill="url(#halo)"/><path d="M-28-32H28M-28 32H28" fill="none" stroke="#fffdd2" stroke-width="11"/></g>
    <path d="M-24-34H24M-24 34H24" fill="none" stroke="#a86535" stroke-width="8"/>
    <g class="platform"><ellipse rx="82" ry="54" fill="url(#halo)"/><path d="M-28-32H28M-28 32H28" fill="none" stroke="#fffdd2" stroke-width="11"/></g>
    <path d="M-24-34H24M-24 34H24" fill="none" stroke="#f9be52" stroke-width="4.5"/>
    <path class="lit" d="M-8-47H8L0-38ZM-8 47H8L0 38Z" fill="#fff6b1" stroke="#c57e34" stroke-width="2.3"/>
   </g></g>`
 }).join('');
 updateLights()
}
function updateLights(){
 const lit=phase==='preview'?preview:(phase==='boarding'||time<hintUntil)?step:-1;
 current.stations.forEach((s,i)=>{
  const node=$('stops').children[i];if(!node)return;
  node.classList.toggle('active',current.sequence[lit]===s.id);
  node.classList.toggle('picked',current.sequence.slice(0,step).includes(s.id))
 })
}
function drawBoard(){
 const n=current.sequence.length,span=105,half=Math.max(91,span*n/2+13);
 $('board').innerHTML=`<rect x="${-half}" width="${2*half}" height="112" rx="21" class="paper"/>
 <rect x="-78" y="91" width="156" height="61" class="paper" rx="17"/>
 <rect x="${-half+9}" y="9" width="${2*half-18}" height="94" rx="12" fill="url(#cream)" stroke="#c5a27b" stroke-width="3.4"/>
 <text y="138" font-size="27">接送順序</text>`;
 $('slots').innerHTML=current.sequence.map((id,i)=>{
  const shown=i<step||phase==='preview'||(i===step&&(time<hintUntil||phase==='boarding'));
  const active=phase==='preview'?preview===i:i===step;
  const x=(i-(n-1)/2)*span;
  return `<g transform="translate(${x} 55)" data-shown="${shown}">
   ${i===0?'':`<path d="M-66 0H-40L-48-8M-40 0L-48 8" stroke="#95643c" stroke-width="4" fill="none"/>`}
   <g class="${active&&shown?'reveal':''}">
    ${active?'<circle r="36" fill="#ffe79b" stroke="#e0a34a" stroke-width="3" stroke-dasharray="6 5"/>':''}
    ${shown?silhouette(id,0,0,.92,i<step?'#799463':'#74472e'):`<circle r="28" fill="#ecd5b3" opacity=".95"/><text y="14" font-size="39" style="fill:#a1724e;stroke:none">?</text>`}
    ${i<step?'<circle cx="22" cy="17" r="12.5" fill="#6a985d" stroke="#fffbe6" stroke-width="3"/>'+stamp('check',22,17,.64):''}
   </g></g>`
 }).join('');
 $('score').textContent=step+' / '+n;
 const lit=Math.floor(3*step/n);
 $('starsEarned').innerHTML=repeat(3,i=>`<g transform="translate(${-61+28*i} 0)"><g class="${i<lit?'on':''}"><use href="#star" transform="scale(.53)" fill="${i<lit?'#ffc950':'#f3dfb7'}" stroke="#a26b3d" stroke-width="3.8"/></g></g>`);
 updateLights()
}
function background(){
 const fit=Math.max(w/innerWidth,h/innerHeight);
 for(const id of ['horizon','haze'])set($(id),{x:(w-innerWidth*fit)/2-1,y:(h-innerHeight*fit)/2-1,width:innerWidth*fit+2,height:innerHeight*fit+2});
 const mx=portrait?1304:1127,my=portrait?270:106;
 pos($('moon'),mx,my,portrait?1.38:1);
 $('clouds').innerHTML=stamp('cloud',mx+57,my+56,.84)+stamp('cloud',portrait?224:500,portrait?360:138,.79)+stamp('cloud',62,geo.top-86,1.03)+stamp('cloud',1513,geo.top-134,.82);
 $('stars').innerHTML=repeat(78,i=>{
  const x=(i*537+43)%1651-30,y=22+(i*193+65)%(h-40);
  let big=i%6===0;
  return `<g class="twinkle" style="animation-delay:-${i%9*.32}s;animation-duration:${1.6+(i%6)*.33}s">
  ${big?stamp(i%12?'star':'glint',x,y,.53+(i%5)*.053,'#ffde84',i%30-14):`<circle cx="${x}" cy="${y}" r="${1.8+(i%4)*.67}" fill="#fff1bd"/>`}</g>`
 })
}
function layout(){
 const ratio=innerWidth/innerHeight;portrait=ratio<1.15;w=1600;
 h=portrait?Math.max(1540,Math.min(2660,w/ratio)):Math.min(1200,Math.max(891,w/ratio));
 set(stage,{viewBox:'0 0 '+w+' '+h});
 const ext=h-900;
 let top=portrait?568+(h-1540)*.22:411+ext*.38;
 let r=portrait?Math.min(353,237+(h-1540)*.18):153+ext*.135;
 const left=(portrait?319:306)+r,right=1600-left,line=right-left;
 geo={left,right,top,r,line,perimeter:line*2+2*Math.PI*r};
 stationSize=portrait?1.23:.89+Math.max(-20,Math.min(120,ext))*.00073;
 carSize=portrait?1.02:.865;
 const topMargin=portrait?65:34+Math.max(0,ext)*.11;
 pos($('title'),portrait?18:5,topMargin,portrait?1.32:1);
 pos($('route'),portrait?837:800,portrait?75:32+Math.max(0,ext)*.1,portrait?1.15:1);
 pos($('hintButton'),portrait?1221:1326,topMargin+70,portrait?1.38:1);
 pos($('reset'),portrait?1447:1486,topMargin+70,portrait?1.34:1);
 const mascotX=portrait?1359:1462,mascotY=portrait?h-257:geo.top+geo.r+38;
 pos($('conductor'),mascotX,mascotY,portrait?1.31:1);
 pos($('bubble'),portrait?-39:-10,-201,1);
 pos($('owl'),0,0,.86);
 pos($('counter'),-6,132);
 pos($('sound'),portrait?166:92,h-(portrait?155:85),portrait?1.66:1.03);
 pos($('control'),800,h-(portrait?160:85),portrait?1.74:.991);
 background();drawTrack();drawStations();drawBoard();renderTrain();if(phase==='moving'){hover=-2;updateProximity()}
}

// The only logical position is an integer tick. The fraction interpolates the drawing.
function setTick(v){tick=mod(v,current.trackTicks);stage.dataset.tick=tick}
function pose(){
 const c=coord(tick+fraction-.5),dir=Math.cos(c.a)>=0?1:-1;
 const tilt=Math.sin(c.a)*dir*14;
 return {...c,dir,tilt}
}
function renderTrain(){
 const c=pose();
 pos($('engine'),c.x,c.y,carSize,c.tilt);
 $('car').setAttribute('transform','scale('+c.dir+' 1)');
 const a=(tick+fraction)*720;
 for(const [i,x,y,s] of [[1,-44,1,1],[2,6,4,.78],[3,44,4,.78]])pos($('w'+i),x,y,s,a);
 pos($('rod'),5*Math.cos(a*Math.PI/180),5*Math.sin(a*Math.PI/180))
}
function start(l){
 current=l;lastRoute=l.sequence.join(',');
 if(!Object.values(verify(l)).every(Boolean))throw Error('路線資料有誤');
 cancelReset();releaseDrive();sceneState('preview');
 step=0;preview=0;hover=-1;arrive=null;hintUntil=0;wrongAt=-10000;
 fraction=0;setTick(l.startTick);puffs=[];sparks=[];$('mist').replaceChildren();$('fx').replaceChildren();
 stage.dataset.coast=l.coastTicks;stage.dataset.picked=0;stage.dataset.stops=l.sequence.length;
 paintDiff();
 layout();speak('先記住','接送順序！');sound('bell',0)
}
function reveal(){
 if(phase==='won'||phase==='boarding')return;
 if(phase==='preview'){
   preview=step;since=time;hintUntil=0
 }else hintUntil=time+3500;
 drawBoard();speak('下一站是',cn[current.sequence[step]]+'站！');
 sound('bell',step);replay($('owl'),'cheer')
}
function waitingText(){
 if(phase==='preview'){speak('先記住','接送順序！');return}
 if(time<hintUntil){speak('下一站是',cn[current.sequence[step]]+'站！');return}
 if(current.coastTicks)speak('提前放開','滑行一格！');
 else speak('按住前進，','放開停車！')
}
function pressDrive(id){
 if(drive!==null||hold||phase==='won')return;
 drive=id;$('control').setAttribute('aria-pressed','true');
 if(phase==='idle')beginMove()
}
function beginMove(){
 sceneState('moving');noiseAt=time;puffAt=time;
 hover=-2;updateProximity()
}
function releaseDrive(){
 drive=null;$('control').setAttribute('aria-pressed','false')
}
function brake(cancel=false){
 if(drive===null)return;
 releaseDrive();
 if(phase!=='moving')return;
 if(cancel){sceneState('idle');waitingText();return}
 if(current.coastTicks){
  sceneState('coasting');arrive={at:fraction,endTick:mod(tick+1,current.trackTicks)};
  sound('brake')
 }else evaluate()
}
function updateProximity(){
 const stop=mod(tick+current.coastTicks,current.trackTicks);
 const near=current.stations.findIndex(s=>inside(s,stop,current.trackTicks));
 if(near===hover)return;
 hover=near;
 [...$('stops').children].forEach((el,i)=>el.classList.toggle('close',i===near));
 if(near!==-1)speak(cn[current.stations[near].id]+'站','放開停車！');
 else waitingText()
}
function evaluate(){
 const target=stationFor(),hit=inside(target,tick,current.trackTicks);
 if(hit){
  const delta=mod(tick-target.tick,current.trackTicks);
  arrive={at:fraction,to:.5-delta,station:target,passenger:null};
  sceneState('boarding');hintUntil=0;
  speak(cn[target.id]+'上車','坐好囉！');
  drawBoard();sound('bell',step);replay($('owl'),'cheer');
  const station=stationPos(target);burst(station.x,station.y-24,11,false)
 }else{
  sceneState('idle');hover=-1;wrongAt=time;
  replay($('train'),'shake');sound('rumble');speak('再繞一圈','試試看！')
 }
}
function boardPassenger(){
 const t=time-since;
 const a=arrive;
 fraction=mix(a.at,a.to,ease(t/260));
 renderTrain();
 if(t<192)return;
 if(!a.passenger){
  a.passenger=add($('fx'),{class:'lite'});
  a.passenger.innerHTML='<circle r="34" fill="#ffdc92" stroke="#fff2ce" stroke-width="6"/>'+silhouette(a.station.id,0,0,.85)
 }
 const p=ease((t-192)/557),from=stationPos(a.station),c=pose();
 const x=mix(from.x,c.x-41*carSize*c.dir,p),y=mix(from.y-53*stationSize,c.y-60*carSize,p)-Math.sin(p*Math.PI)*98;
 pos(a.passenger,x,y,stationSize*(1-.74*p),Math.sin(p*Math.PI*2)*13);
 if(p<1)return;
 a.passenger.remove();
 // Normalize the station midpoint to the second stop tick.
 setTick(a.station.tick+1);fraction=-.5;
 step++;stage.dataset.picked=step;arrive=null;hover=-1;
 burst(c.x,c.y-50,9,false);wrongAt=-10000;
 if(step>=current.sequence.length){
   sceneState('won');releaseDrive();speak('太棒了！','全部送達！');sound('whistle');replay($('owl'),'cheer');
   burst(800,geo.top+geo.r,44,true)
 }else{
   sceneState('idle');speak('接到了！','下一站呢？');sound('up');
   if(drive!==null)beginMove()
 }
 drawBoard()
}
function smoke(){
 const c=pose(),a=c.tilt*Math.PI/180,x=c.x+(49*c.dir*Math.cos(a)+101*Math.sin(a))*carSize,y=c.y+(49*c.dir*Math.sin(a)-101*Math.cos(a))*carSize;
 const el=add($('mist'));
 el.innerHTML='<g fill="#fffaf0"><circle r="13"/><circle cx="11" cy="4" r="8"/><circle cx="-10" cy="2" r="9"/></g>';
 puffs.push({el,x,y,dx:-c.dir*(31+Math.random()*38),start:time,size:.57+Math.random()*.45})
}
function burst(x,y,count,win){
 for(let i=0;i<count;i++){
  const el=add($('fx'));
  el.innerHTML=stamp(i%3?'star':'glint',0,0,.28+Math.random()*.53,rand(['#ffda6a','#fff8cd','#ffd99f','#fff0c2','#fa9974']));
  const a=(i+Math.random())*Math.PI*2/count,d=(win?306:58)*(1+Math.random());
  sparks.push({el,x,y,dx:Math.cos(a)*d,dy:Math.sin(a)*d*(win?.64:1)-64,start:time,life:win?1400:721,win})
 }
}
function particles(){
 for(let i=puffs.length-1;i>=0;i--){
  const b=puffs[i],q=clamp((time-b.start)/1140);
  if(q===1){b.el.remove();puffs.splice(i,1);continue}
  pos(b.el,b.x+q*b.dx,b.y-83*q,b.size*(.5+q),q*40);
  b.el.setAttribute('opacity',.86*(1-q*q))
 }
 for(let i=sparks.length-1;i>=0;i--){
  const b=sparks[i],q=clamp((time-b.start)/b.life),p=1-(1-q)**3;
  if(q===1){b.el.remove();sparks.splice(i,1);continue}
  pos(b.el,b.x+b.dx*p,b.y+b.dy*p+q*q*(b.win?231:48),Math.min(1,q*9,(1-q)*3),q*198)
 }
}
function animate(raw){
 const dt=Math.min(64,Math.max(0,raw-(last||raw)));time+=dt;last=raw;
 if(hold)resetProgress(raw);
 if(phase==='preview'){
   const i=Math.floor((time-since)/current.flash*current.sequence.length);
   if(i>=current.sequence.length){
    preview=-1;sceneState('idle');waitingText();drawBoard();
    if(drive!==null)beginMove()
   }else if(i!==preview){preview=i;drawBoard();sound('bell',i)}
 }else if(phase==='moving'){
   fraction+=dt/current.speed;
   while(fraction>=.5){fraction-=1;setTick(tick+1)}
   updateProximity();renderTrain();
   if(time>=noiseAt){noiseAt=time+323;sound('chug')}
   if(time>=puffAt){puffAt=time+202;smoke()}
 }else if(phase==='coasting'){
   const q=clamp((time-since)/383);
   fraction=mix(arrive.at,1,1-(1-q)**2);
   renderTrain();
   if(q===1){setTick(arrive.endTick);fraction=0;arrive=null;evaluate()}
 }else if(phase==='boarding')boardPassenger();
 else if(phase==='won'&&time-since>=1600)start(nextTrip());
 else if(phase==='idle'&&wrongAt>0&&time-wrongAt>1810){wrongAt=-10000;waitingText()}
 if(hintUntil&&time>=hintUntil){
  hintUntil=0;drawBoard();
  if(phase==='idle'||phase==='moving'){hover=-2;if(phase==='moving')updateProximity();else waitingText()}
 }
 particles();requestAnimationFrame(animate)
}
// Oscillator and filtered air noise effects require no audio assets.
const AudioEngine=window.AudioContext||window.webkitAudioContext;
let ctx,out,muted=false;
function unlock(){
 if(!AudioEngine)return;
 try{
  if(!ctx){ctx=new AudioEngine();out=ctx.createGain();out.gain.value=.53;out.connect(ctx.destination)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
function ping(from,duration,level,delay=0,to=from,type='sine'){
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration*.64);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+Math.min(.045,duration*.12));
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(out);o.start(t);o.stop(t+duration+.03)
}
function wind(d,frequency,gain){
 const o=ctx.createBufferSource(),buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate);
 const arr=buffer.getChannelData(0);
 for(let i=0;i<arr.length;i++)arr[i]=(2*Math.random()-1)*Math.sin(Math.PI*i/arr.length)*(1-i/arr.length);
 o.buffer=buffer;const f=ctx.createBiquadFilter(),v=ctx.createGain();v.gain.value=gain;f.frequency.value=frequency;
 o.connect(f);f.connect(v);v.connect(out);o.start()
}
function sound(type,n=0){
 if(!ctx||!out||muted)return;
 switch(type){
 case 'bell':{const hz=[587,698,784,880][n%4];ping(hz,.62,.2);ping(hz*2.02,.31,.055);break}
 case 'rumble':ping(148,.25,.123,0,95,'triangle');ping(127,.21,.12,.105,93);wind(.18,400,.22);break;
 case 'chug':wind(.19,1150,.245);ping(134,.182,.091,0,74,'triangle');ping(91,.089,.062,.12,80);break;
 case 'brake':wind(.245,1700,.16);break;
 case 'whistle':wind(.54,1800,.106);for(const d of [0,.33]){ping(672,.64,.15,d,813);ping(856,.64,.092,d,1045)}break;
 case 'up':ping(817,.285,.139,0,1040);break
 }
}
function mute(){
 muted=!muted;$('sound').setAttribute('aria-pressed',!muted);
 $('volume').setAttribute('d',muted?'M6-7L19 7M6 7L19-7':'M6-8q7 8 0 16M12-14q14 14 0 28');
 if(out)out.gain.setTargetAtTime(muted?0:.53,ctx.currentTime,.015);
 if(!muted)sound('bell')
}
const ring=$('ring'),circ=2*Math.PI*+ring.getAttribute('r');
set(ring,{'stroke-dasharray':circ+' '+circ,'stroke-dashoffset':circ});
function cancelReset(){hold=null;ring.setAttribute('stroke-dashoffset',circ)}
function resetProgress(t){
 const p=clamp((t-hold.start)/800);ring.setAttribute('stroke-dashoffset',circ*(1-p));
 if(p>=1)start(current)
}
function choose(el,id){
 if(el?.id==='reset'){
  if(!hold&&drive===null)hold={id,start:performance.now()};
 }else if(el?.matches('.tab')){
  window.KPBDiffPicker?.open()
 }else if(el?.id==='sound')mute();
 else if(el?.id==='hintButton'||el?.id==='owl')reveal();
 else pressDrive(id)
}
function cancelInput(){cancelReset();brake(true)}
function end(id,cancel){
 if(hold?.id===id){if(!cancel)resetProgress(performance.now());cancelReset()}
 if(id===drive)brake(cancel)
}
function setup(){
 $('tabs').innerHTML=`<g class="tab" id="diffPlaque" tabindex="0" role="button" aria-label="目前難度${levelsOfPlay[mode]}，點一下選擇難度" transform="translate(120 76)">
 <rect x="2" y="2" rx="22.5" width="107" height="47" class="selected lite" fill="url(#gold)" stroke="#c48a49" stroke-width="2.5"/>
 <text x="55" y="35">${levelsOfPlay[mode]}</text><rect x="-1" y="-5" width="112" height="62" class="hit" rx="21"/></g>`;
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('#kpb-diff-picker'))return;
  e.preventDefault();unlock();const id=e.pointerId;
  try{stage.setPointerCapture(id)}catch{}
  const fresh=phase==='preview'&&!ctx?.played;
  choose(e.target.closest('[role=button]'),id);
  if(fresh&&ctx){ctx.played=true;if(drive!==null)sound('bell',preview)}
 });
 document.addEventListener('pointerup',e=>end(e.pointerId,false));
 for(const name of ['pointercancel','lostpointercapture'])document.addEventListener(name,e=>end(e.pointerId,true));
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){cancelInput();return}
  if(![' ','Enter','ArrowRight'].includes(e.key)||e.repeat)return;
  e.preventDefault();unlock();choose(e.key==='ArrowRight'?null:e.target.closest('[role=button]'),'key')
 });
 document.addEventListener('keyup',e=>{if([' ','Enter','ArrowRight'].includes(e.key))end('key',false)});
 window.addEventListener('blur',cancelInput);
 document.addEventListener('visibilitychange',()=>{cancelInput();last=0});
 window.addEventListener('resize',layout);
 window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);templateBag=[];start(nextTrip())}});
 start(LEVELS[2]);requestAnimationFrame(animate)
}
const result=runSelfCheck();
if(!result.passed){
 $('diagnostic').hidden=false;$('diagnostic').textContent='路線檢查未通過，請重新開啟遊戲。';
 throw new Error(JSON.stringify(result))
}
console.log('SELF_CHECK PASSED: 30/30 levels verified');
setup();
})();
