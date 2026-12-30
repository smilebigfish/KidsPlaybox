'use strict';
// CONFIG
const $=id=>document.getElementById(id),svg=$('farm'),S=208,
  modes=[{name:'簡單',locks:2,water:false},{name:'普通',locks:1,water:true},{name:'困難',locks:0,water:true}],
  shapes=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2],[1,2]]],
  names=['長柵欄','短柵欄','轉角柵欄'], reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('fence-pasture');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),level,solution,won=false,stars=0,selected=-1,pieces=[],drag=null,reset=null,modal=false,
 W,H,X,Y,tray,portrait,scale,seed=Date.now()>>>0,animId=0,priorLayout='',used=new Set();
const range=n=>Array.from({length:n},(_,i)=>i);
const turn=([x,y],k)=>[[x,y],[-y,x],[-x,-y],[y,-x]][k&3];
const shape=(i,k)=>shapes[i].map(pt=>turn(pt,k));
function bounds(i,k){let pts=shape(i,k),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;
 return {cx:l+w/2,cy:t+h/2,w,h}}
// PRESETS. The first pasture is the illustrated example.
const reference={animals:{H:[0,2],S:[3,7],C:[4,9],P:[6,11]},troughs:[1,8,10],checkTroughs:true,fixedFences:[7,0,0]};
let presets=[[],[],[]];
// ENGINE. Bit 0..7 separates rows, bit 8..16 separates columns.
function bit(x,y,X,Y){return (y===Y?(y>0&&y<3&&Math.min(x,X)>=0&&Math.max(x,X)<=4 ? 1<<((y-1)*4+Math.min(x,X)):0) : (x>0&&x<4&&Math.min(y,Y)>=0&&Math.max(y,Y)<=3?1<<(8+Math.min(y,Y)*3+x-1):0))}
function enumeratePiecePlacements(){return shapes.map(s=>{
let v=new Map;
for (let k=0;k<4;k++){
 for(let x=0;x<=4;x++) for(let y=0;y<=3;y++){
 let m=0;for(let i=1;i<s.length;i++){
 const [u,w]=s[i-1],[U,W]=s[i],e=bit(x+u,y+w,x+U,y+W);
 if(!e){m=0;break}m|=e}
 if(m&&!v.has(m)) v.set(m,{mask:m,x,y,k})
 }s=s.map(([x,y])=>[-y,x])
}return [...v.values()]})}

const PLACES=enumeratePiecePlacements();
const edges=range(12).map(i=>[-1,1,-4,4].map(d=>{
 const n=i+d,j=Math.min(i,n),mask=Math.abs(d)==4?1<<j:1<<(8+Math.floor(j/4)*3+j%4);
 return n<0||n>=12||(Math.abs(d)==1&&j%4==3)?null:[n,mask]
}).filter(Boolean));
function getRegions(mask){
 const r=new Int8Array(12).fill(-1),sizes=[],queue=new Uint8Array(12);
 for(let i=0;i<12;i++)if(r[i]<0){
   let size=1,g=sizes.length;queue[0]=i;r[i]=g;
   for(let h=0;h<size;h++)for(const edge of edges[queue[h]]){
     const j=edge[0];if(r[j]<0&&!(mask&edge[1])){r[j]=g;queue[size++]=j}
   }
   sizes.push(size)
 }
 return {regionIdByCell:r,regionCount:sizes.length,regionSizes:sizes}
}
function precomputeAllValidBoards(){
 const out=[];
 for(const a of PLACES[0])for(const b of PLACES[1])if(!(a.mask&b.mask))for(const c of PLACES[2]){
   if(c.mask&(a.mask|b.mask))continue;
   let combinedMask=a.mask|b.mask|c.mask;
   out.push({parts:[a,b,c],combinedMask,...getRegions(combinedMask)})
 }
 return out
}
const SOLVER=precomputeAllValidBoards(),four=SOLVER.filter(e=>e.regionCount===4);
const viable=[four.filter(e=>Math.min(...e.regionSizes)>=2),four.filter(e=>e.regionSizes.slice().sort().join('')==='2334')];
function checkPuzzleState(l,mask,cached){
 const r=(cached||getRegions(mask)).regionIdByCell;
 let occupied=0,watered=0;
 for(const cells of Object.values(l.animals)){
   let id=r[cells[0]],b=1<<id;
   if((occupied&b)||cells.some(j=>r[j]!==id))return false;
   occupied|=b
 }
 if(l.checkTroughs){
   if(l.troughs.length!==3)return false;
   for(const t of l.troughs){
     const b=1<<r[t];if(!(b&occupied)||watered&b)return false;watered|=b
   }
 }
 return true
}
function solveLevel(l){
 const solutions=SOLVER.filter(e=>l.fixedFences.every((m,i)=>!m||m===e.parts[i].mask)&&checkPuzzleState(l,e.combinedMask,e));
 return {solutionCount:solutions.length,solutions,firstSolution:solutions[0]}
}
function key(l){
 let cells=Array(12).fill('_');
 for(let [k,arr] of Object.entries(l.animals))for(let j of arr)cells[j]=k;
 for(let j of l.troughs)cells[j]='W';
 return cells.join('')
}
function generateUniqueLevel(m,seed,existingKeys,avoid=''){
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const shuffle=a=>{a=a.slice();for(let j=a.length-1;j>0;j--){let i=Math.floor(rnd()*(j+1));[a[j],a[i]]=[a[i],a[j]]}return a};
 const cfg=modes[m],pool=viable[+cfg.water];
 for(let attempt=0;attempt<256;attempt++){
   const e=pool[Math.floor(rnd()*pool.length)];
   if(e.regionIdByCell.join('')===avoid&&attempt<80)continue;
   const l={animals:{},troughs:[],checkTroughs:cfg.water,fixedFences:[0,0,0]},species=shuffle([...'HCSP']);
   for(let g=0;g<4;g++){
     let arr=shuffle(range(12).filter(i=>e.regionIdByCell[i]===g));
     l.animals[species[g]]=arr.slice(0,2);
     if(cfg.water&&arr.length>=3)l.troughs.push(arr[2])
   }
   for(let i of shuffle([0,1,2]).slice(0,cfg.locks))l.fixedFences[i]=e.parts[i].mask;
   if(!existingKeys.has(key(l))&&solveLevel(l).solutionCount===1)return l
 }
 return null
}
function buildPresets(){
 for(let m of [0,1,2]){
   let keys=new Set([key(reference)]),prev='';
   for(let i=0;i<(m?10:8);i++){
     let l=m===1&&i===4?reference:generateUniqueLevel(m,93783+9317*i+157*m,keys,prev);
     if(m===2&&i===4)l={...reference,fixedFences:[0,0,0]};
     presets[m].push(l);keys.add(key(l));prev=solveLevel(l).firstSolution.regionIdByCell.join('')
   }
 }
}
// AUDIO. All sounds come from short oscillator envelopes.
let audio,sound=true;
function unlock(){
 if(!sound)return;
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function ping(f,to,d=.17,amp=.075,delay=0,wave='sine'){
 if(!sound||!audio)return;
 const osc=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+delay;
 osc.type=wave;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+d*.77);
 vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(amp,t+.009);
 vol.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(vol);vol.connect(audio.destination);osc.start(t);osc.stop(t+d+.02)
}
function fx(k){
 switch(k){
 case 'snap':ping(285,91,.16,.19,0,'triangle');ping(700,370,.09,.09);break;
 case 'back':ping(300,132,.16,.09);ping(142,270,.24,.07,.1);break;
 case 'hint':ping(790,790,.4);ping(1185,1185,.46,.07,.115);break;
 case 'win':[523,659,784,1047,1318].forEach((n,i)=>{ping(n,n,.61,.103,i*.133,'triangle');ping(n*2,n*2,.32,.025,i*.133)});break;
 case 'H':ping(520,780,.22,.09,0,'triangle');ping(710,388,.23,.07,.13);break;
 case 'C':ping(154,117,.55,.14,0,'triangle');ping(280,239,.45,.082,.04);break;
 case 'S':for(let i=0;i<3;i++)ping(455-i*28,355-i*28,.176,.12,.094*i,'triangle');break;
 case 'P':ping(310,191,.14,.115,0,'triangle');ping(335,170,.16,.11,.12,'triangle');break;
 case 'W':ping(540,1160,.23,.085);ping(710,1280,.2,.05,.13);break;
 case 'tick':ping(660,460,.065,.048);break;
 default:ping(590,310,.096,.088,0,'triangle');ping(930,700,.06,.036)
 }
}
// RENDERER
function tr(x,y,s=1,a=0){return `translate(${x} ${y}) rotate(${a}) scale(${s})`}
function group(content,x=0,y=0,s=1,a=0,attr=''){return `<g transform="${tr(x,y,s,a)}" ${attr}>${content}</g>`}
function use(id,x=0,y=0,s=1,a=0){return `<use href="#${id}" transform="${tr(x,y,s,a)}"/>`}
function rect(x,y,w,h,r,f,c='none',b=2){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${b}"/>`}
function circle(x,y,r,f,c='none',b=2){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${b}"/>`}
function label(x,y,size,t){return `<text x="${x}" y="${y}" font-size="${size}">${t}</text>`}
const grad=id=>'url(#'+id+')',ink='#795437',light='#fff0cf',hit='transparent';
function button(action,title,body,x,y,s=1){
 return group(`<title>${title}</title><g class="press">${body}</g>`,x,y,s,0,`role="button" aria-label="${title}" tabindex="0" data-action="${action}"`)
}
function panel(w,h,r,small=false){
 let d=small?4:7;
 return `<g filter="url(#shade)">`+rect(0,d,w,h,r,grad('edge'),ink,2.6)+rect(0,0,w,h,r,grad('card'),ink,2.5)+
 rect(4,3,w-8,h-9,r-4,'none','#ffedcd',2)+
 rect(10,10,w-20,h-20,r-9,'none','#af8050',2)+rect(13,13,w-26,h-26,r-12,'none',light,2)+'</g>'
}
function medal(icon,r=41,active=false){
 return `<g filter="url(#shade)">`+circle(0,4,r,grad('edge'),ink,2.6)+circle(0,0,r,grad('card'),ink,2.4)+circle(0,-1,r-4,'none',light,2)+circle(0,0,r-8,active?grad('gold'):grad('ivory'),'#956b42',2.8)+icon+'</g>'+circle(0,0,r+14,hit)
}
function tokenDefs(){
 for(let k of 'HCSPW'){
 const cut=`#${k}-cut`;
 $('defs').insertAdjacentHTML('beforeend',`<g id="${k}"><g transform="translate(-88 -72)" stroke-linejoin="round">
 <use href="${cut}" fill="#94643e" stroke="#704825" stroke-width="15.6" y="4"/>
 <use href="${cut}" fill="#ab794a" stroke="#bf925c" stroke-width="12.6" y="3.5"/>
 <use href="${cut}" fill="#f6dfb4" stroke="#825832" stroke-width="15"/>
 <use href="${cut}" fill="#fae4bc" stroke="#fae4bc" stroke-width="12"/>
 <use href="#${k}-art"/></g></g>`)
 }
 $('defs').insertAdjacentHTML('beforeend',`<g id="flower">${range(9).map(i=>`<ellipse transform="rotate(${i*40})" cy="-12" rx="4.7" ry="10.5" fill="url(#ivory)" stroke="#ad956a" stroke-width=".85"/>`).join('')}${circle(0,0,7,grad('gold'),'#bf8c37',1)}</g>`)
}
function meadow(i){
 let h=183,content=rect(-92,-91,184,182,16,'#cce592','#728e43',3.3)+rect(-89,-87,178,175,13,grad(i%3?'meadow':'green'))+
 `<path d="M-80 77Q-38 65 6 73T86 62V75Q86 86 75 86H-73Q-80 86-80 77" fill="#7da14b" opacity=".14"/>`;
 for(let n=0;n<4;n++){
   let x=(n%2?1:-1)*(61+(i*11+n*7)%13),y=(n<2?-1:1)*(58+(i*7+n*3)%15);
   content+=group(use('grass'),x,y,.58+(n*3+i)%6*.063,((i*43+n*17)%40)-20,`color="${(i+n)%3===0?'#e3ee98':'#759741'}" opacity=".74"`)
 }
 for(let j=1;j<16;j++)content+=circle((i*51+j*47)%154-76,(i*39+j*31)%159-79,1+(j%4)/4,j%2?'#90af52':'#c5dd7e');
 return content
}
function board(){
 let a=panel(912,704,46);
 a+=rect(15,15,882,674,34,grad('edge'),'#885a37',2.6)+rect(24,25,864,657,26,grad('card'),'#774927',2.5)+rect(27,28,858,651,23,'none','#ffefc9',2.3);
 for(let j=0;j<104;j++)a+=circle(46+(j*67)%820,6+(j*53)%693,.85,'#ceaa81');
 let board='';
 for(let i=0;i<12;i++)board+=group(meadow(i),(i%4+.5)*S,(Math.floor(i/4)+.5)*S);
 for(let i=0;i<17;i++){
   const v=i>=8,n=i-8,x=v?(1+n%3)*S:(i%4+.5)*S,y=v?(Math.floor(n/3)+.5)*S:(1+Math.floor(i/4))*S;
   board+=group(rect(-87,-3,174,10,5,'#ffedce')+rect(-87,-5,174,10,5,'#966e47')+rect(-86,-3,172,8,4,'#bc966b')+rect(-101,-24,202,48,16,hit),x,y,1,v?90:0,`data-groove="${i}"`)
 }
 for(let x=1;x<=3;x++)for(let y=1;y<=2;y++)board+=group(circle(0,2,15,light)+circle(0,0,13.6,'#8d6240','#714724',2)+circle(0,2,11.4,'#b58b5d'),S*x,S*y);
 return group(a,X-40,Y-40)+group(board,X,Y)
}
function slot(i){
 if(portrait)return {x:W/2+(i-1)*301,y:tray+110,w:261,h:174};
 let h=[122,122,202][i];
 return {x:tray,y:Y+312+[-173,-34,145][i],w:222,h}
}
function supply(){
 let a=portrait?group(panel(900,220,39),W/2-450,tray):group(panel(272,546,39),tray-136,Y+39);
 for(let i=0;i<3;i++){
   let {x,y,w,h}=slot(i);
   a+=group(rect(-w/2,-h/2+3,w,h,18,'#f8e8c5')+rect(-w/2,-h/2,w,h,18,grad('inner'),'#b28859',1.4),x,y);
   if(level.fixedFences[i]){
    const f=home(i,0);
    a+=group(fence(i,0,true,true),x,y,f.s,0,'opacity=".23"')+group(circle(0,0,25,grad('ivory'),'#be9764',2)+use('lock',0,-1,.94),x,y)
   }
 }
 return a
}
function cell(i){return [X+(i%4+.5)*S,Y+(Math.floor(i/4)+.5)*S]}
function populate(){
 let list=Array(12).fill(''),seen={};
 for(let [k,cells] of Object.entries(level.animals))for(let i of cells)list[i]=k;
 level.troughs.forEach(i=>list[i]='W');
 $('animals').innerHTML=list.map((k,i)=>{
  let [x,y]=cell(i);
  if(!k)return [[-55,44,.55],[-30,65,.35],[55,-60,.56],[31,-42,.32]].map(([u,v,s])=>flower(x+u,y+v,s)).join('');
  let flip=!!seen[k]&&'HC'.includes(k);seen[k]=true;
  return group(rect(-84,-80,168,160,25,hit)+`<g id="token${i}"><g filter="url(#shade)" transform="scale(${flip?-1:1} 1)">${use(k,0,-2,k==='W'?.86:.83)}</g>${k==='W'?`<ellipse id="wave${i}" rx="36" ry="7" cy="-9" fill="none" stroke="white" stroke-width="2.4" opacity="0"/>`:''}</g>`,x,y,1,0,`data-token="${i}" data-kind="${k}"`)
 }).join('')
}


function fence(i,k,ghost=false,mini=false){
 const {sx,sy}=mini?home(i,k):{sx:1,sy:1};
 const b=bounds(i,k),pts=shape(i,k).map(([x,y])=>[(x-b.cx)*S*sx,(y-b.cy)*S*sy]);
 let cuts='',rails='',posts='',touch='';
 for(let j=0;j<pts.length;j++){
   const [x,y]=pts[j];
   cuts+=rect(x-20,y-34,40,68,18,'currentColor');
   posts+=group(`<path d="M-12-19H12V21Q11 31 0 30Q-13 30-12 20Z" fill="#804723" stroke="#613b22" stroke-width="2.4"/>
    <path d="M-12-20H12V19C12 30-12 30-12 19Z" fill="url(#pole)" stroke="#63381e" stroke-width="2.5"/>
    <path d="M-6-9V16M3 3V20M7-6V8" stroke="#995327" fill="none" stroke-width="1.4"/>
    <ellipse cy="-20" rx="13.3" ry="8.3" fill="#f1c382" stroke="#643b21" stroke-width="2.4"/>
    <ellipse cy="-20" rx="8" ry="4" fill="none" stroke="#b57f4a" stroke-width="1.65"/>
    <ellipse cy="-20" rx="3" ry="1.6" fill="#c89052"/>`,x,y);
   if(!j)continue;
   let [u,v]=pts[j-1],vertical=x===u,xx=(x+u)/2,yy=(y+v)/2,angle=vertical?90:0,len=vertical?sy:sx;
   cuts+=group(rect(-105*len,vertical?-18:-26,210*len,vertical?36:52,5,'currentColor'),xx,yy,1,angle);
   touch+=group(rect(-104*len-35,-51,208*len+70,102,30,hit),xx,yy,1,angle);
   const plank=vertical?9:13;
   rails+=group(group([-1,1].map(n=>group(rect(-100,-plank/2+2,200,plank,3,'#8e522e','#64391f',2)+
     rect(-100,-plank/2,200,plank,3,grad('cedar'),'#643820',2.2)+
     `<path d="M-91 ${2-plank/2}H91" stroke="#ffd59c" stroke-width="1.7"/><path d="M-83 1Q-64 -1 -42 1T-13 1M26 1L54 1M65 0H84" fill="none" stroke="#a46538" stroke-width="1.1"/>`,0,n*(vertical?6.3:12))).join(''),0,0,1,0,'style="transform:scaleX('+len+')"'),xx,yy,1,angle)
 }
 if(ghost)return `<g color="#815534">${cuts}</g>`;
 return `<g color="#ae7649" stroke="#68401f" stroke-width="4" transform="translate(0 4)">${cuts}</g><g color="#f5dcb0" stroke="#794b28" stroke-width="3">${cuts}</g><g color="#f5dcb0">${cuts}</g>${rails}${posts}${touch}`
}
function home(i,k){
 const b=bounds(i,k),{x,y,w,h}=slot(i);
 let s=Math.min(.88,(h-20)/(b.h*72+72),(w-26)/(b.w*63+48));
 let sx=b.w?(w-27-s*44)/(b.w*S*s):1,sy=b.h?(h-18-s*76)/(b.h*S*s):1;
 if(i===2&&!portrait&&b.h===1)sy*=.92;
 if(i===2&&portrait&&b.w===1)sx*=.76;
 return {x,y,k,s,sx,sy}
}
function pose(i,pl,k){
 if(!pl)return home(i,k);
 let b=bounds(i,pl.k);
 return {x:X+(pl.x+b.cx)*S,y:Y+(pl.y+b.cy)*S,k,s:1}
}
function paint(i){
 let p=pieces[i],el=$('piece'+i);
 const {x,y,s,k}=p.view,angle=p.view.a||0;
 if(p.drawn!==k||el.childNodes.length===0){
  let small=!p.place&&drag?.i!==i,art=fence(i,k,false,small),slotInfo=slot(i);
  let catcher=(!p.place&&drag?.i!==i)?rect(-(slotInfo.w/2+13)/s,-(slotInfo.h/2+14)/s,(slotInfo.w+26)/s,(slotInfo.h+28)/s,34,hit):'';
  el.innerHTML=catcher+`<g ${drag?.i===i?'':'filter="url(#small)"'}>${art}</g>`;
  p.drawn=k
 }
 el.setAttribute('transform',tr(x,y,s,angle));
}
function refresh(i){pieces[i].drawn=-1;paint(i)}
function lerp(a,b,t){return a+(b-a)*t}
function tween(ms,paintFrame,done){
 let start=performance.now(),cancelled=false;
 function frame(time){
   if(cancelled)return;
   let t=reduce?1:Math.min(1,Math.max(0,(time-start)/ms));
   paintFrame(t);if(t<1)requestAnimationFrame(frame);else done?.()
 }
 requestAnimationFrame(frame);return ()=>cancelled=true
}
function settle(i,ms=270,spin=false,finish){
 let p=pieces[i];p.stop?.();
 let from={...p.view},to=pose(i,p.place,p.k);
 p.drawn=-1;
 p.stop=tween(ms,t=>{
   let u=1-Math.pow(1-t,3)+.55*Math.sin(t*Math.PI)*(1-t)*t;
   p.view={x:lerp(from.x,to.x,u),y:lerp(from.y,to.y,u),s:lerp(from.s,to.s,u),k:to.k,a:(spin?-90+(from.a||0):from.a||0)*(1-u)};
   paint(i)
 },()=>{p.view=to;refresh(i);showTools();finish?.()})
}
let hideTool;
function showTools(){
 clearTimeout(hideTool);
 const el=$('tools');el.innerHTML='';
 if(selected<0||drag||won||modal)return;
 const p=pieces[selected];if(p.locked)return;
 let f=pose(selected,p.place,p.k),{w,h}=bounds(selected,p.k);
 let x=f.x+w*S*f.s/2+41,y=f.y-h*S*f.s/2-38;
 if(!p.place){let sl=slot(selected);x=sl.x+sl.w/2-1;y=sl.y-sl.h/2+5}
 else {if(y<143)y+=102;if(x>W-43)x=f.x-48}
 if(p.place)hideTool=setTimeout(()=>{el.innerHTML=''},3600);
 el.innerHTML=button('rotate','旋轉柵欄',medal(use('rotate',0,0,.76),31,true),x,y)
}
const icons={
 sound:`<path d="M-23-8H-14L-3-17Q1-20 1-16V16Q1 20-3 17L-14 8H-23Z" fill="#644226"/><path d="M8-9Q16 0 8 9M16-16Q30 0 16 16" stroke="#644226" fill="none" stroke-width="4.3"/>`,
 muted:`<path d="M-23-8H-14L-3-17Q1-20 1-16V16Q1 20-3 17L-14 8H-23Z" fill="#644226"/><path d="M9-7L23 7M23-7L9 7" stroke="#a34b2c" fill="none" stroke-width="4.3"/>`,
 hint:`<g stroke="#734721" stroke-width="2.9"><path d="M-7 10C-7 3-14 3-14-6A14 14 0 1 1 14-6C14 3 7 3 7 10Z" fill="url(#gold)"/><path d="M-6 15H6M-3 20H3M-20-5H-24M20-5H24M-15-18L-18-21M15-18L18-21M0-24V-27"/><path d="M-8-7Q-8-13-2-14" stroke="#fff7bd"/></g>`,
 reset:use('rotate',0,0,1.03),
 help:`<path d="M-11-11C-10-25 13-24 12-10Q12-4 5 0Q0 3 0 7" fill="none" stroke="#684228" stroke-width="8"/>`+circle(0,19,4.6,'#684228'),
 random:group(rect(-18,-18,36,36,7,'#fff2d1','#765031',3.4)+[[-9,-9],[9,-9],[0,0],[-9,9],[9,9]].map(([x,y])=>circle(x,y,3.45,'#84542d')).join(''),0,0,1,-13),
 close:'<path d="M-12-12L12 12M12-12L-12 12" stroke="#744728" stroke-width="7"/>',
 next:'<path d="M-19 0H19M5-15L20 0 5 15" fill="none" stroke="#70431e" stroke-width="7"/>'
};
function hud(){
 let y=portrait?83:73,margin=portrait?(W-704)/2:Math.max(42,(W-1700)/2),a='';
 const badge=group(panel(163,76,38,true)+use('star',42,37,1.02)+label(106,52,stars>99?31:43,String(stars).padStart(2,'0')),margin,y-38);
 let tabs=rect(0,5,180,77,39,grad('edge'),ink,2.6)+rect(0,0,180,77,39,grad('card'),ink,2.5)+rect(5,5,170,67,34,grad('inner'),'#be966a',2);
 tabs+=button('diffPlaque','目前難度'+modes[mode].name+'，點一下選擇難度',rect(-63,-29,126,63,32,'#b77f3e','#885628',2)+rect(-63,-32,126,63,32,grad('gold'),'#92632b',2.4)+rect(-59,-28,118,55,28,'none','#fff1ac',2)+label(0,10,27,modes[mode].name)+rect(-65,-51,130,102,24,hit),90,38);
 a+=badge+group(tabs,margin+190,y-38)+button('random','換一題',medal(icons.random),margin+662,y);
 const buttons=[['sound',sound?'關閉音效':'開啟音效'],['hint','提示：幫忙放一片'],['reset','長按 0.8 秒重來'],['help','玩法說明']];
 for(let i=0;i<4;i++){
   let [id,title]=buttons[i],x=W-margin-42-(3-i)*107,cy=y;
   if(portrait){x=W/2+(i-1.5)*139;cy=H-83}
   let icon=icons[id==='sound'&&!sound?'muted':id];
   let progress=id==='reset'?`<circle id="ring" r="46" stroke="#db8920" stroke-width="7" fill="none" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100" transform="rotate(-90)"/>`:'';
   a+=button(id,title,medal(icon)+progress,x,cy,portrait?1.18:1)
 }
 $('controls').innerHTML=a
}
function help(){
 modal=true;showTools();
 let waterDiagram=use('C',-63,-13,.35)+use('W',-2,-13,.33)+use('S',63,-13,.35);
 let diagram=rect(-95,-36,85,72,12,grad('green'),'#74914a')+rect(10,-36,85,72,12,grad('green'),'#74914a')+use('P',-54,0,.4)+use('S',52,0,.4)+group(fence(1,1),0,0,.22);
 const rows=[
 [diagram,'沿著草格中間的木槽，拖放柵欄。','同一條槽只能放一片，柱子可以相接。'],
 [group(fence(2,0),-62,-4,.13)+use('rotate',0,0,.9)+group(fence(2,1),63,0,.13),'輕點柵欄，順時針轉 90 度。','已放好的也能移動。鎖住的柵欄不能動。'],
 [use('H',-39,0,.43)+use('H',36,0,.43),'同一種動物住一起，不同種要分開。','簡單固定兩片，普通固定一片，困難自己全放。'],
 [waterDiagram+group(fence(1,1),29,-8,.16),'普通和困難還要分水槽。','三個水槽各給一種動物，剩下一種不用水槽。'],
 [group(icons.hint,-62,0)+use('rotate')+group(icons.random,62,0),'點燈泡幫你放一片，長按圓箭頭 0.8 秒重來。','點骰子隨時換題，左上角的星星記錄完成次數。']
 ];
 let body=panel(938,688,44)+label(469,68,39,'柵欄圍牧場')+button('close','關閉',medal(icons.close,36),875,55);
 rows.forEach(([fig,l1,l2],i)=>{
   let y=147+i*113;
   body+=group(fig,143,y)+`<g><text x="274" y="${y-6}" style="text-anchor:start" font-size="25">${l1}</text><text x="274" y="${y+30}" style="text-anchor:start;fill:#815734" font-size="23" font-weight="600">${l2}</text></g>`;
   if(i!==4)body+=rect(53,y+54,830,2,1,'#cfa97b')
 });
 $('dialog').innerHTML=`<rect data-action="close" width="${W}" height="${H}" fill="#432b18" opacity=".42"/>`+group(body,W/2-469,H/2-344);
 if(document.activeElement!==document.body)$('dialog').querySelector('[role]').focus()
}


// INPUT
function point(e){
 let pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 pt=pt.matrixTransform(svg.getScreenCTM().inverse()).matrixTransform($('world').getCTM().inverse().multiply(svg.getCTM()));
 return pt
}
function busyMask(except){
 return pieces.reduce((m,p,i)=>i===except?m:m|(p.place?.mask||0),0)
}
function nearest(i,k,x,y){
 let best=null,distance=Infinity;
 for(let pl of PLACES[i]){
   if(i===2?pl.k!==(k&3):pl.k!==(k&1))continue;
   const pos=pose(i,pl,k),d=Math.hypot(pos.x-x,pos.y-y);
   if(d<distance){best=pl;distance=d}
 }
 return distance<110?best:null
}
function preview(i,pl,valid){
 if(!pl){$('preview').innerHTML='';return}
 const v=pose(i,pl,pl.k);
 let pts=shape(i,pl.k).map(([x,y])=>[(pl.x+x)*S+X,(pl.y+y)*S+Y]);
 let color=valid?'#ffd864':'#ce7954';
 $('preview').innerHTML=`<polyline points="${pts.join(' ')}" stroke="${color}" stroke-width="29" fill="none" opacity=".84"/>`+
 pts.map(([x,y])=>circle(x,y,20,color,light,3)).join('')
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function startDrag(i,e){
 if(pieces[i].locked||won){let p=$('piece'+i);p.animate([{opacity:.62},{opacity:1}],{duration:320});fx('tick');return}
 $('preview').innerHTML='';selected=i;let p=pieces[i],start=point(e);p.stop?.();
 p.view=pose(i,p.place,p.k);paint(i);
 const b=bounds(i,p.k),v=p.view;
 let dx=clamp((start.x-v.x)/v.s/(v.sx||1),-b.w*S/2,b.w*S/2),dy=clamp((start.y-v.y)/v.s/(v.sy||1),-b.h*S/2,b.h*S/2);
 drag={i,id:e.pointerId,start,cur:start,dx,dy,moved:false,initial:v,frame:0};
 svg.setPointerCapture(e.pointerId);
 $('pieces').appendChild($('piece'+i));showTools()
}
function dragFrame(){
 if(!drag||!drag.moved)return;
 const d=drag,p=pieces[d.i];
 d.frame=0;
 let ratio=clamp((performance.now()-d.time)/126,0,1),s=lerp(d.initial.s,1,1-(1-ratio)**3);
 const x=d.cur.x-d.dx,y=d.cur.y-d.dy;
 const pl=nearest(d.i,p.k,x,y),valid=pl&&!(busyMask(d.i)&pl.mask);
 let tx=d.cur.x-d.dx*s,ty=d.cur.y-d.dy*s;
 if(valid){
   const snap=pose(d.i,pl,p.k);
   tx=lerp(tx,snap.x,.56*ratio);ty=lerp(ty,snap.y,.56*ratio)
 }
 if(d.last!==pl){preview(d.i,pl,valid);d.last=pl}
 p.view={x:tx,y:ty,s,k:p.k};paint(d.i);
 if(ratio<1)d.frame=requestAnimationFrame(dragFrame)
}
function move(e){
 let d=drag;if(!d||d.id!==e.pointerId)return;
 d.cur=point(e);
 if(!d.moved&&Math.hypot(d.cur.x-d.start.x,d.cur.y-d.start.y)>=8){
  d.moved=true;d.time=performance.now();if(!pieces[d.i].place)d.initial.s*=Math.min(d.initial.sx,d.initial.sy);svg.classList.add('dragging');refresh(d.i)
 }
 if(d.moved&&!d.frame)d.frame=requestAnimationFrame(dragFrame)
}
function rotate(i){
 $('preview').innerHTML='';
 let p=pieces[i];if(!p||p.locked||won)return;
 selected=i;p.k=(p.k+1)&3;
 if(p.place){
  const old=pose(i,p.place,p.k);
  let options=PLACES[i].filter(q=>(i===2?q.k===p.k:q.k===p.k%2)&&!(q.mask&busyMask(i)));
  let score=q=>{let v=pose(i,q,p.k);return Math.hypot(v.x-old.x,v.y-old.y)};
  options.sort((a,b)=>score(a)-score(b));
  p.place=options.length&&score(options[0])<=S*1.18?options[0]:null
 }
 $('pieces').appendChild($('piece'+i));$('tools').innerHTML='';fx('turn');settle(i,265,true);checkWin()
}
function finishDrag(e,cancel=false){
 if(reset&&e.pointerId===reset.id)stopReset(!cancel);
 let d=drag;if(!d||e.pointerId!==d.id)return;
 if(!cancel)move(e);
 cancelAnimationFrame(d.frame);
 let p=pieces[d.i];drag=null;svg.classList.remove('dragging');
 $('preview').innerHTML='';
 if(svg.hasPointerCapture(d.id))svg.releasePointerCapture(d.id);
 if(!cancel&&!d.moved){rotate(d.i);return}
 let pl=cancel?null:nearest(d.i,p.k,d.cur.x-d.dx,d.cur.y-d.dy);
 if(pl&&!(busyMask(d.i)&pl.mask)){p.place=pl;fx('snap')}
 else if(!cancel&&p.place&&Math.abs(d.cur.x-slot(d.i).x)<(portrait?450:145)&&
    (portrait?Math.abs(d.cur.y-tray-110)<125:Math.abs(d.cur.y-Y-312)<276)){
    p.place=null;fx('tick')
 }else if(!cancel)fx('back');
 settle(d.i,pl?175:320);checkWin()
}
let ringCancel;
function beginReset(e){
 const id=e.pointerId;
 if(id>=0)svg.setPointerCapture(id);ringCancel?.();let last=-1;reset={id,t:0};
 ringCancel=tweenHold();
 function tweenHold(){
   let start=performance.now(),handle;
   function step(time){
    if(!reset||reset.id!==id)return;
    reset.t=Math.max(0,(time-start)/800);
    let t=reset.t,n=Math.floor(t*5);
    $('ring').setAttribute('stroke-dashoffset',100-100*Math.min(1,t));
    if(n!==last){fx('tick');last=n}
    if(t>=1){reset=null;fx('snap');loadLevel(level);return}
    handle=requestAnimationFrame(step)
   }
   handle=requestAnimationFrame(step);return ()=>cancelAnimationFrame(handle)
 }
}
function stopReset(show){
 let t=reset.t;reset=null;ringCancel?.();
 if(!show){$('ring')?.setAttribute('stroke-dashoffset',100);return}
 ringCancel=tween(330,u=>$('ring')?.setAttribute('stroke-dashoffset',100-100*(t*(1-u)+(t<.25?.31:0)*Math.sin(u*Math.PI))))
}
function action(a,e){
 if(modal&&a!=='close')return;
 if(a==='close'){modal=false;$('dialog').innerHTML='';showTools();fx('tap');return}
 if(a==='reset'){if(e?.pointerId!==undefined)beginReset(e);else if(e?.type==='keydown')beginReset({pointerId:-1});return}
 if(a==='sound'){sound=!sound;unlock();hud();fx('hint');return}
 if(a==='hint'){hint();return}
 if(a==='rotate'){rotate(selected);return}
 fx('tap');
 if(a==='help')help();
 else if(a==='next'||a==='random')newPuzzle();
 else if(a==='diffPlaque'||a.startsWith('mode')){
   window.KPBDiffPicker?.open()
 }
}
svg.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag||reset||!e.isPrimary)return;
 e.preventDefault();unlock();
 let node=e.target.closest('[data-action],[data-piece],[data-token],[data-fun]');
 if(!node){if(!modal){selected=-1;showTools()}return}
 const attr=node.dataset;
 if(attr.action)return action(attr.action,e);
 if(modal)return;
 if(attr.piece!==undefined)return startDrag(+attr.piece,e);
 if(attr.token!==undefined)return bounce(+attr.token,attr.kind);
 if(attr.fun)playDecor(node)
});
svg.addEventListener('pointermove',move);
svg.addEventListener('pointerup',e=>finishDrag(e));
svg.addEventListener('pointercancel',e=>finishDrag(e,true));
svg.addEventListener('lostpointercapture',e=>finishDrag(e,true));
window.addEventListener('blur',()=>{if(reset)stopReset(false);if(drag)finishDrag({pointerId:drag.id},true)});
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keyup',e=>{if(reset?.id===-1&&['Enter',' '].includes(e.key))stopReset(true)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&modal){action('close');return}
 if(drag||reset||e.repeat||!['Enter',' '].includes(e.key))return;
 unlock();let a=e.target.dataset.action;
 if(a){e.preventDefault();action(a,e)}
 else if(!modal&&e.target.dataset.piece!==undefined)rotate(+e.target.dataset.piece)
});
// EASTER_EGGS
function flower(x,y,s=1){
 return group(`<g>${use('flower')}${circle(0,0,32,hit)}</g>`,x,y,s,0,'filter="url(#small)" data-fun="flower"')
}
function decor(){
 let wide=W>1470&&!portrait;
 $('decor').innerHTML=flower(trayX()+92,Y-21,.86)+flower(trayX()+56,Y+19,.54)+flower(trayX()-33,Y+S*3+.8,.75)+
 (wide?flower(X+933,Y+61,1)+flower(X+977,Y+114,.59)+flower(W-128,Y+604,.8):'')+
 group(`<g>${use('bug')}${circle(0,0,33,hit)}</g>`,portrait?W-96:wide?W-140:W-51,portrait?Y-92:wide?Y+522:H-44,1.06,-31,'filter="url(#small)" data-fun="bug"')
 function trayX(){return portrait?W/2-471:tray}
}
function playDecor(node){
 fx('W');let el=node.firstElementChild;
 el.stop?.();
 if(node.dataset.fun==='bug'){
   let dir=node.dataset.away?-1:1,x0=dir>0?0:-24;
   if(dir>0)node.dataset.away='1';else delete node.dataset.away;
   el.stop=tween(940,t=>{let x=x0-24*dir*(1-Math.cos(Math.PI*t))/2;el.setAttribute('transform',tr(x,x*.67,1+.09*Math.sin(51*t)*Math.sin(Math.PI*t),13*Math.sin(27*t)))})
 }else el.stop=tween(710,t=>el.setAttribute('transform',tr(0,-6*Math.sin(t*Math.PI),1+.17*Math.sin(t*Math.PI),120*(1-(1-t)**3))))
}
function bounce(i,k,silent=false){
 let el=$('token'+i);if(!el)return;
 if(!silent)fx(k);
 el.stop?.();
 if(k==='W'){
  let r=$('wave'+i);
  el.stop=tween(900,t=>{let u=t*2%1;r.setAttribute('rx',9+u*48);r.setAttribute('ry',2+u*9);r.setAttribute('opacity',Math.sin(u*Math.PI))})
 }else{
  el.stop=tween(520,t=>{
   let jump=Math.sin(Math.PI*clamp((t-.1)/.72,0,1)),stretch=.09*jump-.095*Math.sin(Math.PI*clamp(t/.13,0,1))-.07*Math.sin(Math.PI*clamp((t-.8)/.2,0,1));
   el.setAttribute('transform',`translate(0 ${-22*jump-stretch*45}) rotate(${jump*(i%2?5:-5)}) scale(${1-stretch} ${1+stretch})`)
  })
 }
}
// GAME
function setupPieces(){
 $('pieces').innerHTML=pieces.map((p,i)=>`<g id="piece${i}" data-piece="${i}" ${p.locked?'': 'class="movable" role="button" tabindex="0"'} aria-label="${names[i]}${p.locked?'已固定':''}"></g>`).join('');
 pieces.forEach((p,i)=>{p.stop?.();p.view=pose(i,p.place,p.k);refresh(i)})
}
function layout(){
 if(reset)stopReset(false);
 if(drag){cancelAnimationFrame(drag.frame);drag=null;svg.classList.remove('dragging')}
 let w=innerWidth,h=innerHeight;
 portrait=w/h<1.12;
 let ap=Math.max(w/1600,h/900),unit=Math.min(w/(portrait?1010:1360),h/(portrait?1510:900));
 scale=unit/ap;W=w/unit;H=h/unit;
 $('world').setAttribute('transform',`translate(${800-w/(2*ap)} ${450-h/(2*ap)}) scale(${scale})`);
 X=portrait?W/2-416:W/2+53-416;
 Y=portrait?H/2-470:H/2-262;
 tray=portrait?Y+710:X-230;
 if(!portrait&&W<1510){X+=Math.min(53,(1510-W)*.35);tray=Math.max(165,X-230)}
 $('base').innerHTML=board()+supply();
 $('preview').innerHTML='';$('particles').innerHTML='';
 populate();decor();setupPieces();hud();showTools();
 if(modal)help();if(won)reward(false)
}
function loadLevel(l){
 animId++;level=l;solution=solveLevel(l).firstSolution;priorLayout=solution.regionIdByCell.join('');used.add(key(l));won=false;
 selected=-1;pieces.forEach(p=>p.stop?.());
 pieces=l.fixedFences.map((m,i)=>{
   let place=m?solution.parts[i]:null;
   let k=place?.k||0;
   if(!place&&mode===0)k=solution.parts[i].k;
   return {locked:!!m,place,k,drawn:-1}
 });
 $('reward').innerHTML='';layout()
}
function newPuzzle(){
 let l=generateUniqueLevel(mode,seed+=36871,used,priorLayout);
 if(!l){used.clear();used.add(key(level));l=generateUniqueLevel(mode,seed+=13417,used,priorLayout)}
 loadLevel(l||presets[mode][0])
}
function hint(){
 if(won)return;
 const wrong=pieces.map((p,i)=>p.place?.mask!==solution.parts[i].mask?i:-1).filter(i=>i>=0);
 if(!wrong.length)return;
 const i=wrong.find(j=>pieces[j].place)||wrong[0],q=solution.parts[i],p=pieces[i];
 for(let j of wrong)if(j!==i&&pieces[j].place?.mask&q.mask){pieces[j].place=null;settle(j)}
 selected=-1;showTools();p.place=q;p.k=q.k;
 $('pieces').appendChild($('piece'+i));preview(i,q,true);
 const flash=$('preview').firstElementChild;
 flash?.setAttribute('stroke-width',66);flash?.setAttribute('class','glow');
 fx('hint');settle(i,480);
 setTimeout(()=>{if(flash&&flash.parentNode)$('preview').innerHTML=''},950);
 checkWin()
}
// Point out one rule to revisit, without a penalty or a failure screen.
function encourage(){
 const r=getRegions(busyMask(-1)).regionIdByCell;
 const groups=Object.values(level.animals),owners=new Map();
 let cells=groups.find(a=>r[a[0]]!==r[a[1]]);
 if(!cells)for(const pair of groups){
   const id=r[pair[0]];
   if(owners.has(id)){cells=owners.get(id).concat(pair);break}
   owners.set(id,pair)
 }
 if(!cells){
   const seen=new Map();
   for(let t of level.troughs){
    if(!owners.has(r[t])){cells=[t];break}
    if(seen.has(r[t])){cells=[seen.get(r[t]),t];break}
    seen.set(r[t],t)
   }
 }
 for(const i of cells||[]){
   const [x,y]=cell(i);
   const halo=document.createElementNS(svg.namespaceURI,'rect');
   Object.entries({x:x-87,y:y-86,width:174,height:172,rx:16,fill:'none',stroke:'#fff29a','stroke-width':7}).forEach(([a,v])=>halo.setAttribute(a,v));
   $('preview').appendChild(halo);
   tween(1700,t=>halo.setAttribute('opacity',Math.sin(2*Math.PI*t)**2),()=>halo.remove());
   bounce(i,level.troughs.includes(i)?'W':'',true)
 }
 const bulb=document.querySelector('[data-action="hint"] .press');
 if(!reduce)bulb.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{iterations:2,duration:620})
}
function checkWin(){
 if(won||pieces.some(p=>!p.place))return;
 if(!checkPuzzleState(level,busyMask(-1))){
  encourage();
  return
 }
 won=true;selected=-1;showTools();
 if(!level.awarded){stars++;level.awarded=true}
 hud();
 const id=animId;
 setTimeout(()=>{
   if(id!==animId)return;
   fx('win');confetti();reward(true);
   for(let el of $('animals').querySelectorAll('[data-token]')){
    let {token,kind}=el.dataset;
    for(let n=0;n<2;n++)setTimeout(()=>{if(id===animId)bounce(+token,kind,true)},solution.regionIdByCell[token]*127+n*650)
   }
 },410)
}
function reward(animate){
 let n=mode+1,w=105+n*43;
 let art=group(panel(w,78,39,true)+range(n).map(j=>use('star',39+43*j,38,.81)).join('')+group(icons.next,w-43,39),-w/2,-39);
 let x=portrait?W/2:tray,y=portrait?tray+110:slot(1).y;
 $('reward').innerHTML=button('next','下一題',art,x,y,1.09);
 if(animate){
   let el=$('reward').firstElementChild;tween(530,t=>el.setAttribute('transform',tr(x,y+25*(1-t)**3,1.09*(1-(1-t)**3+.16*Math.sin(Math.PI*t*2)*(1-t)))))
 }
}
let clearParticles;
function confetti(){
 clearParticles?.();let box=$('particles'),random=Math.random;
 let bits=range(84).map(i=>({x:X+S*(i%2?.45:3.55),y:Y+450,vx:(i%2?1:-1)*(random()*540-75),vy:random()*420+530,a:random()*360,col:['#e57950','#f3bd3c','#6eaa75','#65baca','#dc8890'][i%5]}));
 box.innerHTML=bits.map((b,i)=>i%11===0?group(use('star',0,0,.45)):rect(-5,-9,10,18,2,b.col)).join('');
 const items=[...box.children];
 clearParticles=tween(1990,t=>{let q=t*1.95;bits.forEach((b,i)=>{
   items[i].setAttribute('transform',tr(b.x+b.vx*q,b.y-b.vy*q+410*q*q,Math.min(1,4*(1-t)),b.a+t*520));
 })},()=>box.innerHTML='')
}
// SELF_CHECK
function selfCheck(){
 let count=0,errors=0;
 function test(ok,msg){count++;console.assert(ok,msg);if(!ok)errors++}
 test(PLACES.map(a=>a.length).join(',')==='7,12,14','合法位置');
 test(SOLVER.length===330&&four.length===144&&new Set(SOLVER.map(e=>e.regionIdByCell.join(''))).size===289,'棋盤組合');
 test(solveLevel(reference).solutionCount===1&&solveLevel({...reference,fixedFences:[0,0,0]}).solutionCount===1,'示範題唯一解');
 for(let batch of presets){
  test(new Set(batch.map(key)).size===batch.length,'題目不重複');
  for(let l of batch)test(solveLevel(l).solutionCount===1,'唯一解')
 }
 const good=solveLevel(reference).firstSolution;
 test(!checkPuzzleState(reference,0),'不同動物混住');
 test(!checkPuzzleState({...reference,animals:{C:[4,9],S:[3,7],P:[6,11]}},good.combinedMask),'水槽落單');
 test(!checkPuzzleState({...reference,troughs:[1,8,5]},good.combinedMask),'水槽重複');
 test(checkPuzzleState(presets[0][0],solveLevel(presets[0][0]).firstSolution.combinedMask),'簡單模式');
 console.info('柵欄圍牧場 | '+(count-errors)+'/'+count+' checks passed | '+SOLVER.length+' boards')
}
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;mode=i;store.set('diff',key);newPuzzle()}});
buildPresets();selfCheck();tokenDefs();mode===1?loadLevel(reference):newPuzzle();window.addEventListener('resize',layout);
