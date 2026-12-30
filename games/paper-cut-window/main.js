'use strict';
// CONFIG — geometry in paper coordinates, with the fold intersection at the origin.
const SHAPES=['none','triangle','circle','crescent','heart'];
const NAMES=['留白','三角形','圓形','月牙','愛心'];
const MODES=['fold1','fold2','fold3'];
const CONFIG={
 fold1:{label:'簡單',min:1,max:2,pose:[292,422,.99,-9],slots:[[33,-136,27,0],[141,0,30,0],[33,136,27,0]]},
 fold2:{label:'普通',min:2,max:3,pose:[259,638,1.64,-13],slots:[[31,-136,24,0],[105,-105,29,0],[136,-31,24,0],[54,-54,23,0]]},
 fold3:{label:'困難',min:2,max:4,pose:[172,489,1.9,16],slots:[[70,-29,18,0],[146,-31,20,0],[125,-81,20,0],[106,-44,16,0]]}
};
const SHAPE_PATH={
 triangle:'M0 -1.05Q.065 -1.05 .135 -.94L1 .64Q1.1 .85 .87 .85H-.87Q-1.1 .85 -1 .64L-.135 -.94Q-.065 -1.05 0 -1.05Z',
 circle:'M0 -1A1 1 0 1 0 0 1A1 1 0 1 0 0 -1Z',
 crescent:'M.13 -1C-.54 -1.09 -1 -.53 -1 .025A1.01 1.01 0 0 0 .99 .25Q1.02 .12 .88 .18C.12 .51 -.42 -.39 .18 -.89Q.26 -.98 .13 -1Z',
 heart:'M0 -.55C-.39 -1.19 -1.08 -.89 -1.04 -.28C-1 .18 -.55 .55 0 1C.55 .55 1 .18 1.04 -.28C1.08 -.89 .39 -1.19 0 -.55Z'
};
const $=id=>document.getElementById(id),svg=$('scene');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const S={earned:false,mode:'fold2',level:null,cuts:[],tool:'heart',wins:0,won:false,phase:'folded',hint:null,sound:true,modal:false};
const historyKeys=new Set();
const slotName=s=>NAMES[SHAPES.indexOf(s)];
const seq=n=>Array.from({length:n},(_,i)=>i);
const clamp=x=>Math.max(0,Math.min(1,x));
const use=(id,attrs='')=>'<use href="#'+id+'" '+attrs+'/>';
const at=(x,y,content,attrs='')=>`<g transform="translate(${x} ${y})" ${attrs}>${content}</g>`;
const circle=(x,y,r,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`;
const rect=(x,y,w,h,r,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`;
const path=(d,a='')=>`<path d="${d}" ${a}/>`;
const label=(x,y,t,size,a='')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${a}>${t}</text>`;
const shape=(name,x,y,r,a='',rot=0)=>path(SHAPE_PATH[name],`transform="translate(${x} ${y}) rotate(${rot}) scale(${r})" ${a}`);
const translate=(id,x,y,k=1)=>$(id).setAttribute('transform',`translate(${x} ${y}) scale(${k})`);
// PRESETS — starter combinations, never a progression or an unlock condition.
const PRESETS=[
 ['040','100','002','300','420','013','201','034'],
 ['0401','1200','0034','4012','0243','2101','3040','4103'],
 ['1403','2004','3124','4211','0132','2243','4300','4011','3442','1042']
].flatMap((rows,i)=>rows.map(row=>({mode:MODES[i],slotCount:row.length,targetCuts:[...row].map(v=>SHAPES[+v])})));
// ENGINE
function getSlotCount(mode){return CONFIG[mode]?.slots?.length||0}
function validateLevel(level){
 const errors=[],cuts=level?.targetCuts;
 if(!MODES.includes(level?.mode))errors.push('mode');
 if(!Array.isArray(cuts)||cuts.length!==getSlotCount(level?.mode)||level.slotCount!=null&&level.slotCount!==cuts.length)errors.push('slotCount');
 if(!Array.isArray(cuts)||Array.from(cuts).some(s=>!SHAPES.includes(s)))errors.push('shape');
 if(!Array.isArray(cuts)||!cuts.some(s=>s!=='none'))errors.push('empty');
 return {valid:errors.length===0,errors};
}
function checkMatch(playerCuts,targetCuts){
 const mismatchIndices=[];
 for(let i=0;i<Math.max(playerCuts.length,targetCuts.length);i++)if(playerCuts[i]!==targetCuts[i])mismatchIndices.push(i);
 return {matched:mismatchIndices.length===0,mismatchIndices};
}
function getHintAction(playerCuts,targetCuts){
 const slotIndex=checkMatch(playerCuts,targetCuts).mismatchIndices[0];
 return slotIndex==null?null:{slotIndex,requiredShape:targetCuts[slotIndex]};
}
function mulberry32(seed){
 return ()=>{let n=seed+=0x6D2B79F5;n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return ((n^n>>>14)>>>0)/4294967296};
}
const keyOf=l=>l.mode+':'+l.targetCuts.join(',');
function generateValidatedLevel(mode,seed,existingKeys=new Set()){
 if(!MODES.includes(mode))throw new RangeError('mode');
 const rnd=mulberry32(seed),n=getSlotCount(mode),{min,max}=CONFIG[mode];
 const make=targetCuts=>({mode,slotCount:n,targetCuts});
 for(let t=0;t<72;t++){
  const cuts=Array(n).fill('none'),pool=seq(n),count=min+Math.floor(rnd()*(max-min+1));
  for(let j=0;j<count;j++)cuts[pool.splice(Math.floor(rnd()*pool.length),1)[0]]=SHAPES[1+Math.floor(rnd()*4)];
  const l=make(cuts);
  if(!existingKeys.has(keyOf(l))&&validateLevel(l).valid)return l;
 }
 const unused=[];
 for(let j=1;j<5**n;j++){
  const l=make(seq(n).map(i=>SHAPES[Math.floor(j/5**i)%5])),k=l.targetCuts.filter(v=>v!=='none').length;
  if(k>=min&&k<=max&&!existingKeys.has(keyOf(l)))unused.push(l);
 }
 return unused[Math.floor(rnd()*unused.length)]||null;
}
// AUDIO — short synthesized UI sounds, no audio files.
let ac,master,noise;
function unlock(){
 if(!S.sound)return;
 try{
  if(!ac){
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   ac=new C();master=ac.createGain();master.gain.value=.52;master.connect(ac.destination);
   noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.8),ac.sampleRate);
   const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
function tone(hz,duration=.17,volume=.19,delay=0,type='sine'){
 if(!S.sound||!ac||!master)return;
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02);
}
function rustle(duration=.45,delay=0,snip=false){
 if(!S.sound||!ac||!noise)return;
 const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+delay;
 o.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(snip?7300:690,t);f.frequency.exponentialRampToValueAtTime(snip?2300:3200,t+duration);f.Q.value=.78;
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(snip?.32:.14,t+duration*.24);g.gain.exponentialRampToValueAtTime(.001,t+duration);
 o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+duration);
}
function clickSound(delay=0){tone(820,.066,.18,delay,'triangle');tone(1830,.04,.08,delay+.014)}
function snip(delay=0){rustle(.116,delay,true);clickSound(delay+.052)}
function chime(win=false){(win?[523.25,659.26,783.99,1046.5,1174.66]:[659.26,880]).forEach((f,i)=>{tone(f,.49,.24,i*.107);tone(f*2,.15,.035,i*.107)})}
// RENDERER — die-cut edges, recessed faces and engraved wood.
function plate(w,h,r,face='ivory',depth=7){
 const layer=(i,dy,style)=>rect(-w/2+i,-h/2+i+dy,w-2*i,h-2*i,r-i,style);
 return '<g class="raised">'+layer(0,depth,'fill="url(#edge)" stroke="#805838" stroke-width="3.5"')+
 layer(0,depth*.56,'fill="#c19668" stroke="#986840" stroke-width="2"')+
 layer(0,0,'fill="url(#kraft)" stroke="#805737" stroke-width="3.4"')+
 layer(4,-.7,'fill="none" stroke="#ffedc6" stroke-width="2" opacity=".8"')+
 layer(10,.8,'fill="#ab764b" stroke="#9b714b" stroke-width="2.6"')+
 layer(12,2.6,`fill="url(#${face})" stroke="#e4c59c" stroke-width="2.3"`)+
 layer(15,1,'fill="none" stroke="#fff8df" stroke-width="1.7" opacity=".79"')+'</g>';
}
function button(id,title,x,y,w,h,inside,round=false,pad=14){
 const hit=round?circle(0,0,w/2+pad,'class="hit"'):rect(-w/2-pad,-h/2-pad,w+2*pad,h+2*pad,Math.min(h/2,28),'class="hit"');
 return at(x,y,`<g class="press">${inside}</g>${hit}`,`id="${id}" role="button" tabindex="0" aria-label="${title}"`);
}
function hud(){
 const icons=[['sound','音效','volume'],['hint','提示','bulb'],['reset','長按 0.8 秒重新剪紙','resetIcon'],['help','玩法說明','question']];
 $('hud').innerHTML=button('score','已完成的窗花，點一下換圖案',128,0,184,88,plate(184,88,44)+at(-40,0,use('goldStar','transform="scale(.84)"'))+label(26,18,'00',51,'id="count"'))+
 at(449,0,plate(220,88,44,'kraft')+button('diffPlaque','目前難度'+CONFIG[S.mode].label+'，點一下選擇難度',0,0,180,50,
   rect(-90,-31,180,65,31,'id="selDiff" fill="url(#slot)" stroke="#a27145"')+label(0,15,CONFIG[S.mode].label,32)))+
 button('random','隨機換一張窗花',722,0,86,86,plate(86,86,43)+use('die'),true)+
 icons.map(([id,name,icon],i)=>button(id,name,1201+i*106,0,84,84,plate(84,84,42)+use(icon,`id="${id}Icon"`)+(id==='reset'?circle(0,0,37,'id="timer" fill="none" stroke="#e25635" stroke-width="6" transform="rotate(-90)" stroke-dasharray="233" stroke-dashoffset="233" opacity="0"'):''),true)).join('');
}
function syncHud(){
 const plaque=$('diffPlaque');
 if(plaque){
  plaque.setAttribute('aria-label','目前難度'+CONFIG[S.mode].label+'，點一下選擇難度');
  const text=plaque.querySelector('text');if(text)text.textContent=CONFIG[S.mode].label;
 }
 window.KPBDiffPicker?.refresh();
 $('count').textContent=String(S.wins).padStart(2,'0');
 $('count').setAttribute('font-size',Math.min(51,128/$('count').textContent.length));
 $('score').setAttribute('aria-label','已完成 '+S.wins+' 張，點一下換圖案');
 $('soundIcon').setAttribute('href',S.sound?'#volume':'#quiet');
 $('sound').setAttribute('aria-pressed',S.sound);
}
function mat(){
 const board=(i,y,a)=>rect(79+i,166+i+y,716-2*i,535-2*i,40-i*.64,a);
 $('mat').innerHTML='<g class="raised">'+board(0,10,'fill="url(#edge)" stroke="#805535" stroke-width="4"')+
 board(0,6,'fill="url(#kraft)" stroke="#a6784e" stroke-width="2"')+board(0,0,'fill="url(#maple)" stroke="#815938" stroke-width="3.5"')+
 board(4,0,'fill="none" stroke="#ffebc7" stroke-width="3"')+board(1,0,'fill="url(#birch)"')+
 board(27,0,'fill="none" stroke="#ad8054" stroke-width="3.6" opacity=".6"')+
 board(29,2,'fill="none" stroke="#fff2d1" stroke-width="2" opacity=".46"')+
 '<g stroke="#b8895d" opacity=".51">'+seq(7).map(i=>path(`M${106+(i+1)*82.75} 193v481`,`stroke-width="${i===3?3:2.1}"`)).join('')+
 seq(5).map(i=>path(`M106 ${193+(i+1)*481/6}h662`,`stroke-width="${i===2?3:2.1}"`)).join('')+'</g></g>';
 $('scissors').innerHTML=button('snippers','動一動剪刀',657,326,180,108,'<g transform="rotate(-37) scale(.88)" class="raised">'+use('blades')+'</g>');
 scissorAngle(0);
}
function frame(){
 // One side including its two scalloped shoulders, repeated around the mount.
 const side='C14 -337 24 -329 27 -320 Q52 -334 72 -314 L209 -314 Q232 -341 266 -318 C307 -335 335 -307 318 -266 Q341 -232 314 -209 L314 -72 Q334 -52 320 -27 C329 -24 337 -14 337 0';
 const edge=seq(4).map(i=>{
  const rot=([x,y])=>[[x,y],[-y,x],[-x,-y],[y,-x]][i];
  return side.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>rot([+x,+y]).join(' '));
 }).join(' ');
 const rim='M0 -337 '+edge+'Z';
 const filigree=seq(4).map(i=>`<g transform="rotate(${90*i})">`+
 path('M0 -286C-27 -324 27 -324 0 -286Z','fill="#c29564" stroke="#996c45" stroke-width="3"')+
 [1,-1].map(k=>`<g transform="scale(${k} 1)">`+
 path('M16 -286 C24 -321 71 -316 61 -292 C57 -281 39 -286 47 -297 Q34 -301 16 -286 M66 -300 H210 Q226 -300 226 -290 C226 -280 208 -284 211 -298 M225 -287 C220 -311 259 -311 267 -285 M237 -294 Q254 -299 259 -284','class="carved"')+
 path('M276 -276 C277 -312 322 -307 293 -282Q286 -277 276 -276Z','fill="#c59968" stroke="#996c45" stroke-width="3"')+'</g>').join('')+'</g>').join('');
 const matte=(r,a)=>rect(-r,-r,r*2,r*2,Math.max(10,r-250),a);
 $('gallery').innerHTML=`<g class="raised">`+path(rim,'transform="translate(0 8)" fill="url(#edge)" stroke="#795335" stroke-width="3.8"')+
 path(rim,'transform="translate(0 4)" fill="#c9a375" stroke="#926743" stroke-width="2"')+
 path(rim,'fill="url(#kraft)" stroke="#805737" stroke-width="3.6"')+
 path(rim,'transform="scale(.987)" stroke="#ffe8bf" stroke-width="2.5" fill="none"')+
 '<g transform="translate(0 1.8)" opacity=".46" style="filter:brightness(1.9)">'+filigree+'</g>'+filigree+
 matte(275,'fill="none" stroke="#a17852" stroke-width="3.4"')+
 matte(270,'fill="none" stroke="#fce5c0" stroke-width="2.8"')+
 matte(264,'fill="url(#edge)" stroke="#845533" stroke-width="3"')+
 matte(260,'transform="translate(0 3)" fill="url(#linen)" stroke="#cfa878" stroke-width="2.6"')+
 '</g><g id="goal"></g><g id="guides"></g>'+
 button('target','顯示對稱摺線',0,0,626,626,'')+
 button('badge','轉動金星',210,-209,72,72,'<g id="starSpin" class="smallshadow">'+use('star','fill="url(#kraft)" stroke="#805435" stroke-width="5.5" transform="translate(0 3) scale(1.28)"')+use('star','transform="scale(1.28)" fill="url(#ivory)" stroke="#ad7b4b" stroke-width="3"')+use('goldStar','transform="scale(.91)"')+'</g>',true);
}
function dock(){
 const body=rect(-257,-65+7,514,130,33,'fill="url(#edge)" stroke="#805533" stroke-width="3"')+
 rect(-257,-65,514,130,33,'fill="url(#kraft)" stroke="#805533" stroke-width="3.3"')+
 rect(-253,-61,506,122,29,'fill="none" stroke="#ffebc0" stroke-width="2.4"')+
 rect(-246,-54,492,108,24,'fill="none" stroke="#a57649" stroke-width="2.8" stroke-dasharray="8 9"');
 $('tools').innerHTML='<g class="raised">'+body+'</g><g id="stamps"></g>';
 paintTools();
}
function paintTools(){
 $('stamps').innerHTML=SHAPES.slice(1).map((s,i)=>{
  const chosen=S.tool===s,focus=S.hint?.requiredShape===s;
  const icon=(dy,r,fill,stroke,width)=>shape(s,0,dy,r,`fill="${fill}" stroke="${stroke}" stroke-width="${width/r}"`);
  return button('tool'+i,slotName(s),-172.5+i*115,0,86,80,
  (focus?circle(0,0,49,'class="flash" fill="#fff7ba" stroke="#ffbd24" stroke-width="6"'):'')+
  '<g class="smallshadow">'+icon(5,40,'#a36c40','#784c2e',4)+icon(2,40,'#dfb88a','#956c46',2)+
  icon(-2,40,chosen?'url(#gold)':'url(#ivory)',chosen?'#99511f':'#835832',3.2)+
  icon(-2,29,chosen?'url(#red)':'url(#slot)',chosen?'#9f3120':'#865632',3.5)+'</g>');
 }).join('');
 SHAPES.slice(1).forEach((s,i)=>$('tool'+i).setAttribute('aria-pressed',S.tool===s));
}
function action(){
 let open=S.phase==='open',win=S.won,ready=!open&&checkMatch(S.cuts,S.level.targetCuts).matched;
 const inward='<g class="ink">'+use('foldIcon')+path('M-59 0H-35L-44 -9M-35 0L-44 9M59 0H35L44 -9M35 0L44 9')+'</g>';
 const next=at(-31,0,use('goldStar','transform="scale(.8)"'))+path('M6 0H49L32 -17M49 0L32 17','class="ink" style="stroke-width:7"');
 $('action').innerHTML=button('unfold',win?'再剪一張':open?'摺回去':'展開窗花',437,699,172,86,
 ((ready||win)?rect(-91,-48,182,96,30,'class="flash" fill="#ffc537" stroke="#ffdb54" stroke-width="6"'):'')+
 plate(172,86,25,win?'gold':'ivory')+
 (win?next:open?inward:use('arrows')));
 if(win)pop('unfold');
}
function animate(key,ms,paint,done){
 const token=Symbol();running.set(key,token);let start=performance.now();
 function step(now){
  if(running.get(key)!==token)return;
  const t=clamp((now-start)/ms);paint(t);
  if(t<1)requestAnimationFrame(step);else{running.delete(key);if(done)done()}
 }
 step(start);
}
const running=new Map();
function pop(id){
 const node=$(id)?.querySelector('.press');if(!node||reduced.matches)return;
 animate('pop'+id,345,t=>node.style.transform='scale('+(1+.13*Math.sin(t*Math.PI)*(1-t))+')',()=>node.style.transform='');
}
function layout(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),f=Math.max(w/1600,h/900),vw=w/f,vh=h/f;
 const x=(1600-vw)/2,y=(900-vh)/2;
 if(w/h>=1.1){
  const k=Math.min(vw/1600,vh/900),space=vh-k*900,dx=vw-k*1600;
  translate('hud',x+dx/2,y+82*k+space*.24,k);
  translate('board',x+dx*.45,y+space*.47,k);
  translate('gallery',x+dx*.55+1193*k,y+space*.5+496*k,k);
  translate('tools',x+dx*.45+437*k,y+space*.47+823*k,k);
  translate('scraps',x+dx/2,y+space*.47,k);
 }else{
  const k=Math.min(vw/800,vh/1510),dy=(vh-k*1510)/2+y;
  translate('hud',800-800*k/2,dy+52*k,k/2);
  translate('gallery',800,dy+405*k,.87*k);
  translate('board',800-437*k,dy+559*k,k);
  translate('tools',800,dy+1382*k,k);
  translate('scraps',800-800*k/2,dy+330*k,k/2);
 }
 translate('dialog',800,450,Math.min(1,vw/904,vh/680));
}
function localPoint(event,node=svg){
 const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;
 const point=p.matrixTransform(svg.getScreenCTM().inverse());
 return node===svg?point:point.matrixTransform(node.getScreenCTM().inverse().multiply(svg.getScreenCTM()));
}
function toScene(node,x=0,y=0){
 const p=svg.createSVGPoint();p.x=x;p.y=y;
 return p.matrixTransform(svg.getScreenCTM().inverse().multiply(node.getScreenCTM()));
}
// The scalloped rim is traced in 22.5 degree arcs. All holes, including
// decorative leaves, are subtracted from the same sector as the player's cuts.
const halfArc=[[228,0],[228,-11],[220,-18],[213,-20],[217,-30],[213,-44],[198,-45],[198,-57],[188,-63],[177,-61],[197,-61],[202,-79],[213.5,-88.4346]];
const rad=Math.PI/180;
function turn([x,y],a){return [x*Math.cos(a*rad)-y*Math.sin(a*rad),x*Math.sin(a*rad)+y*Math.cos(a*rad)]}
const xy=pt=>pt.map(x=>x.toFixed(3)).join(' ');
function sectorData(mode){
 const start=mode==='fold1'?90:0,n=mode==='fold1'?4:mode==='fold2'?2:1;
 let rim='M0 0L'+xy(turn([228,0],start)),lace='',facets='';
 for(let j=0;j<n;j++){
  const a=start-j*45;
  const pts=halfArc.map(p=>turn(p,a)).concat(halfArc.slice(0,-1).reverse().map(([x,y])=>turn([x,-y],a-45)));
  let arc='';
  for(let k=1;k<pts.length;k+=3)arc+='C'+pts.slice(k,k+3).map(xy).join(' ');
  rim+=arc;
  facets+=path('M0 0L'+xy(pts[0])+arc+'Z',`fill="${j%2?'#a2141a':'#ff8472'}" opacity=".12"`)+
   path('M0 0L'+xy(pts[0])+'L'+xy(turn([223,0],a-11))+'Z','fill="#ffb498" opacity=".078"');
  lace+=`<g transform="rotate(${a-22.5})">`+
    path('M-2 -14L25 -10Q59 0 25 10L-2 14Z')+
    path('M158 0C172 -1 179 -13 178 -27Q188 -18 184 -7Q195 -12 203 0Q195 12 184 7Q188 18 178 27C179 13 172 1 158 0Z')+
    '</g>';
 }
 for(let k=0;k<=n;k++)lace+=path('M180 0Q197 -11 189 -28Q201 -21 199 -8Q204 -10 209 0Q204 10 199 8Q201 21 189 28Q197 11 180 0Z',`transform="rotate(${start-k*45})"`);
 if(mode==='fold2')lace+=path('M62 0L84 -13L101 0L84 13Z')+path('M0 -62L13 -84L0 -101L-13 -84Z');
 return {rim:rim+'Z',lace,facets};
}
function defineSector(prefix,cuts){
 const {rim,lace,facets}=sectorData(S.mode),id=prefix+'-sector',mask=prefix==='base'?'sector-mask':prefix+'-mask';
 const punches=CONFIG[S.mode].slots.map(([x,y,r,a],i)=>cuts[i]==='none'?'':shape(cuts[i],x,y,r,'',a)).join('');
 return `<mask id="${mask}" maskUnits="userSpaceOnUse" x="-240" y="-240" width="480" height="480">`+
 rect(-240,-240,480,480,0,'fill="white"')+'<g fill="black">'+lace+punches+'</g></mask>'+
 `<g id="${id}" mask="url(#${mask})">`+
 path(rim,'fill="url(#red)" stroke="#bd3029" stroke-width=".65"')+facets+
 path(rim,'fill="none" stroke="#a92521" stroke-width=".8" opacity=".67"')+'</g>'+
 `<g id="${prefix}-back" mask="url(#${mask})">`+path(rim,'fill="#aa2a23" stroke="#8b241c" stroke-width="2.9"')+'</g>';
}
// Reflection matrices are built from nested folds, so the 3rd fold opens
// across the diagonal first, then the horizontal and the vertical creases.
function buildSymmetrySVG(prefix,extra=''){
 const depth=MODES.indexOf(S.mode)+1;
 let parts='';
 for(let i=0;i<2**depth;i++){
  const v=i&1,h=i&2,d=i&4;
  parts+=`<g data-copy="${i}" transform="scale(${v?-1:1} ${h?-1:1})${d?' rotate(-45) scale(1 -1) rotate(45)':''}">`+use(prefix+'-sector')+extra+'</g>';
 }
 return parts;
}
function renderDefs(){
 $('dynamicDefs').innerHTML=defineSector('base',S.cuts)+defineSector('target',S.level.targetCuts);
}
function renderGoal(){
 $('goal').innerHTML=buildSymmetrySVG('target');
 $('guides').innerHTML='';
}
function hotspot(i){
 const [x,y,r]=CONFIG[S.mode].slots[i],value=S.cuts[i],empty=value==='none',focus=S.hint?.slotIndex===i;
 const remove=focus&&S.hint.requiredShape==='none';
 const rr=r+(empty?0:4);
 let s=empty?circle(0,0,r,'fill="#fff2cd" fill-opacity=".16" stroke="#a02b1e" stroke-width="4" stroke-opacity=".28"'):'';
 if(empty)s+=circle(0,0,r,'fill="none" stroke="#ffdd78" stroke-opacity=".26" stroke-width="4" filter="url(#halo)"')+circle(0,0,r,`fill="none" stroke="#fff1c3" stroke-width="${r*.094}" stroke-dasharray="${r*.24} ${r*.22}"`)+
    path(`M${-r*.28} 0h${r*.56}M0 ${-r*.28}v${r*.56}`,`stroke="#ffe9bb" stroke-width="${r*.11}"`);
 if(focus){
  s+='<g class="flash">'+circle(0,0,rr+3,'fill="none" stroke="#ffda36" stroke-width="8" filter="url(#halo)"')+
    circle(0,0,rr+3,'fill="none" stroke="#ffe554" stroke-width="3.8"')+'</g>';
  if(remove)s+=circle(0,0,r*.59,'fill="#ffdc77" stroke="#a1591f" stroke-width="1.2"')+path(`M${-r*.31} 0h${r*.62}`,'stroke="#9f431a" stroke-width="3.1"');
  else if(empty)s+=circle(0,0,r*.72,'fill="#d54330"')+shape(S.hint.requiredShape,0,0,r*.59,'fill="#ffe89e"');
 }
 // Overlapping hit halos are resolved by nearest-center distance on input.
 return at(x,y,s+circle(0,0,r+14,'class="hit"'),`id="spot${i}" role="button" tabindex="0" aria-label="剪孔 ${i+1}，${slotName(value)}"`);
}
function pose([x,y,z,a]){return `translate(${x} ${y}) rotate(${a}) scale(${z})`}
function moveScissors(p){
 const d=S.mode==='fold3'?.47:0,t=d+(1-d)*p;
 $('scissors').setAttribute('transform',`translate(${657+46*t} ${326-65*t}) scale(${1-.42*t}) translate(-657 -326)`);
}
function folded(){
 moveScissors(0);
 const {pose:pos,slots}=CONFIG[S.mode];
 $('paper').innerHTML=`<g id="folded" transform="${pose(pos)}">`+
 '<g class="raised">'+seq(5).reverse().map(i=>use('base-back',`transform="translate(${i*.45} ${i*.97})"`)).join('')+
 use('base-back')+use('base-sector')+'</g>'+
 '<g id="spots">'+slots.map((_,i)=>hotspot(i)).join('')+'</g></g>';
 paintTools();action();
}
function updateHints(){
 if($('spots'))$('spots').innerHTML=CONFIG[S.mode].slots.map((_,i)=>hotspot(i)).join('');
 paintTools();
}
function mismatch(){
 const errors=checkMatch(S.cuts,S.level.targetCuts).mismatchIndices;
 const dots=errors.map(i=>{
  const [x,y,r]=CONFIG[S.mode].slots[i];
  return circle(x,y,r+3,'fill="#ffca52" fill-opacity=".18" stroke="#ffcb40" stroke-width="4" stroke-dasharray="6 5"');
 }).join('');
 $('paper').innerHTML='<g id="opened" transform="translate(437 420) scale(.982)">'+buildSymmetrySVG('base','<g class="flash">'+dots+'</g>')+'</g>';
}
function foldMotion(opening,after){
 const depth=MODES.indexOf(S.mode)+1,from=CONFIG[S.mode].pose,to=[437,420,.982,0];
 S.phase='moving';S.hint=null;paintTools();
 $('shine').innerHTML='';$('action').style.visibility='hidden';
 $('paper').innerHTML='<g id="opened">'+buildSymmetrySVG('base')+'</g>';
 const root=$('opened'),copies=[...root.children];
 rustle(.48);if(depth>1)rustle(.35,.31);
 const ease=t=>(1-Math.cos(clamp(t)*Math.PI))/2;
 animate('fold',reduced.matches?110:540+depth*155,t=>{
  const p=opening?t:1-t,progress=ease(p);
  moveScissors(progress);root.setAttribute('transform',pose(from.map((v,i)=>v+(to[i]-v)*progress)));
  let fold=bit=>Math.cos(Math.PI*clamp((p*(1+.57*(depth-1))-.57*(depth-1-bit))));
  const sx=fold(0),sy=fold(1),sd=fold(2);
  copies.forEach((node,i)=>{
   node.setAttribute('transform',`scale(${i&1?sx:1} ${i&2?sy:1})${i&4?' rotate(-45) scale(1 '+sd+') rotate(45)':''}`);
   node.setAttribute('opacity',((i&1)&&sx===1||(i&2)&&sy===1||(i&4)&&sd===1)?0:1);
  });
 },()=>{
  $('action').style.visibility='';
  S.phase=opening?'open':'folded';
  after();
 });
}
function helpDiagram(){
 const info=[
  [shape('heart',0,0,29,'fill="url(#red)" stroke="#a53322" stroke-width=".1"'),'選形狀','點一下下方的印章'],
  [rect(-31,-31,62,62,7,'fill="url(#red)"')+circle(0,0,22,'stroke="#fff1bc" stroke-width="3" stroke-dasharray="4 5" fill="none"')+shape('heart',0,0,13,'fill="#fff5df"'),'剪一刀','點紅紙上的虛線圈'],
  [use('arrows','transform="scale(.8)"'),'展開看看','和框裡的窗花比一比']
 ];
 $('modal').innerHTML=rect(0,0,1600,900,0,'fill="#4d2d13" opacity=".47" id="scrim"')+
 '<g id="dialog" role="dialog" aria-label="玩法說明">'+plate(846,594,52)+label(0,-219,'窗花對摺剪剪樂',43)+
 button('close','關閉說明',350,-223,62,62,plate(62,62,31)+path('M-9 -9L9 9M9 -9L-9 9','class="ink"'),true)+
 info.map(([icon,title,desc],i)=>at((i-1)*259,-118,circle(0,0,55,'fill="#efd1a1" stroke="#bd8e5c" stroke-width="3"')+icon+label(0,102,(i+1)+'　'+title,28)+label(0,142,desc,21))).join('')+
 path('M-365 55H365','stroke="#b38459" stroke-width="2.5" stroke-dasharray="7 8"')+
 [[use('bulb','transform="scale(.83)"'),'點燈泡看提示。選原來的形狀再點剪孔，就能補回紅紙。'],
  [use('resetIcon','transform="scale(.79)"'),'長按重來鍵 0.8 秒，清除這張紙上的剪孔。'],
  [use('die','transform="scale(.8)"'),'點骰子換圖案。點難度提示可以選簡單、普通、困難。'],
  [use('goldStar','transform="scale(.7)"'),'每完成一朵就得到一顆星。隨時都能換難度！']
 ].map(([icon,t],i)=>at(-335,96+i*48,icon+label(43,8,t,21,'style="text-anchor:start"'))).join('')+'</g>';
}

// INPUT — one tap at a time, independent of the tablet's display scale.
let pointer=null,resetStart=0,resetFired=false,lastKeyInput=false;
function resetRing(p,opacity){
 $('timer').setAttribute('stroke-dashoffset',233*(1-p));$('timer').setAttribute('opacity',opacity);
}
function startReset(){
 resetStart=performance.now();resetFired=false;let tick=-1;
 animate('hold',800,t=>{
  let n=Math.floor(t*5);if(tick!==n){tick=n;tone(510+60*n,.08,.12)}
  resetRing(t,1);
 },()=>finishReset());
}
function finishReset(){
 if(resetFired)return;
 resetFired=true;running.delete('hold');resetPaper();
 animate('hold',220,t=>resetRing(1,1-t));
}
function stopReset(cancel){
 if(resetFired)return;
 const p=clamp((performance.now()-resetStart)/800);
 if(p>=1&&!cancel){finishReset();return}
 animate('hold',p<.29?420:210,t=>resetRing(p<.29?.98:p*(1-t),p<.29?.63*Math.sin(Math.PI*t):1-t));
}
function hitId(e){
 let id=e.target.closest('[role=button]')?.id;
 if(S.modal)return id==='close'||e.target.id==='scrim'?'close':null;
 if(S.phase==='moving'&&id!=='sound')return null;
 if(id?.startsWith('spot')){
  const p=localPoint(e,$('folded'));
  let best=1e6;
  CONFIG[S.mode].slots.forEach(([x,y,r],i)=>{
   const distance=Math.hypot(p.x-x,p.y-y);
   if(distance<best&&distance<=r+14){best=distance;id='spot'+i}
  });
 }
 return id;
}
function down(e){
 if(pointer||e.button!==0)return;
 lastKeyInput=false;
 e.preventDefault();unlock();
 const id=hitId(e);if(!id)return;
 const pt=localPoint(e);
 pointer={id,pid:e.pointerId,x:pt.x,y:pt.y};
 svg.setPointerCapture?.(e.pointerId);
 $(id).classList.add('held');
 if(id==='reset')startReset();
}
function end(e,cancel=false){
 if(!pointer||e&&pointer.pid!==e.pointerId)return;
 const {id}=pointer;pointer=null;
 $(id)?.classList.remove('held');
 if(id==='reset')stopReset(cancel);
 else if(!cancel)activate(id);
}
svg.addEventListener('pointerdown',down);
svg.addEventListener('pointermove',e=>{
 if(!pointer||e.pointerId!==pointer.pid)return;
 const p=localPoint(e);if(Math.hypot(p.x-pointer.x,p.y-pointer.y)>54)end(e,true);
});
svg.addEventListener('pointerup',e=>end(e));
['pointercancel','lostpointercapture'].forEach(k=>svg.addEventListener(k,e=>end(e,true)));
window.addEventListener('blur',()=>end(null,true));
window.addEventListener('resize',layout);
svg.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
 lastKeyInput=true;
 if(e.key==='Escape'&&S.modal){showHelp(false);return}
 if(S.modal&&e.key==='Tab'){e.preventDefault();$('close').focus();return}
 if(!['Enter',' '].includes(e.key)||e.repeat||pointer||S.phase==='moving')return;
 const id=e.target.closest?.('[role=button]')?.id;if(!id||S.modal&&id!=='close')return;
 e.preventDefault();unlock();if(id==='reset')startReset();else{activate(id);$(id)?.focus({preventScroll:true})}
});
document.addEventListener('keyup',e=>{
 if(['Enter',' '].includes(e.key)&&running.has('hold')&&!pointer&&!resetFired)stopReset(false);
});
function activate(id){
 if(id==='sound'){
  S.sound=!S.sound;unlock();if(master)master.gain.value=S.sound?.52:0;syncHud();clickSound();return;
 }
 if(id==='help'||id==='close'){clickSound();showHelp(id==='help');return}
 if(id==='random'||id==='score'){newPuzzle(S.mode);return}
 if(id==='diffPlaque'||MODES.includes(id)){window.KPBDiffPicker?.open();return}
 if(id==='reset')return;
 if(id==='hint'){hint();return}
 if(id==='unfold'){unfold();return}
 if(id.startsWith('tool')){
  if(S.won){pop('unfold');return}
  S.tool=SHAPES[1+Number(id.slice(4))];tone(480+SHAPES.indexOf(S.tool)*72,.155,.18);
  if(S.phase==='open')back();else{paintTools();pop(id)}
  return;
 }
 if(id.startsWith('spot')){stamp(Number(id.slice(4)));return}
 easterEgg(id);
}
function showHelp(show){
 S.modal=show;$('modal').classList.toggle('hidden',!show);
 if(show)$('close').focus({preventScroll:true});else if(lastKeyInput)$('help').focus({preventScroll:true});else $('close').blur();
}
// EASTER_EGGS
function scissorAngle(t){
 $('bladeA').setAttribute('transform','rotate('+(-22+21*t)+')');
 $('bladeB').setAttribute('transform','rotate('+(22-21*t)+')');
}
function scissors(twice=false){
 const n=twice?2:1;
 animate('scissor',260*n,t=>scissorAngle(Math.sin(Math.PI*t*n)**2));
 snip();if(twice)snip(.27);
}
function scenery(){
 const rng=mulberry32(111);
 $('fibers').innerHTML=seq(355).map(()=>path(`M${rng()*1600} ${rng()*900}q${rng()*5-3} ${rng()*6-3} ${rng()*15-7} ${rng()*12-6}`,'stroke="#c79664" stroke-width="1.45" opacity=".12" fill="none"')).join('');
 const scraps=[[844,121,-33],[966,68,48],[1050,119,-29],[39,608,68],[103,793,-16],[141,850,-47],[747,812,34],[811,762,65],[1563,318,32],[994,855,-22],[1481,864,48],[840,196,76]];
 const forms=['M-15 -6Q-2 -2 12 -8L14 2Q0 9 -13 5Z','M-9 -6L7 -6L8 5L-6 6Z','M-19 -6Q5 1 18 -7L15 5Q2 12 -16 7Z'];
 $('scraps').innerHTML=scraps.map(([x,y,a],i)=>button('scrap'+i,'小紙片',x,y,31,24,path(forms[i%3],`class="smallshadow" transform="rotate(${a})" fill="url(#red)" stroke="#a33824" stroke-width="1.8"`))).join('');
 $('mat').insertAdjacentHTML('beforeend',[[157,327,16],[173,550,-17],[220,243,-11],[675,570,35],[625,630,-5],[722,467,27]].map(([x,y,a],i)=>button('chip'+i,'紅紙屑',x,y,25,20,path([forms[1],'M-18 14L5 -17L19 13Z',forms[0],SHAPE_PATH.heart,forms[2],forms[1]][i],`class="smallshadow" transform="rotate(${a}) scale(${i===3?16:1})" fill="url(#red)" stroke="#9c3223" stroke-width="${i===3?.15:2}"`))).join(''));
}
let serial=0;
function burst(point,count,large=false){
 if(reduced.matches)return;
 const id='burst'+serial++,k=$('board').getCTM().a/svg.getCTM().a;
 const parts=seq(count).map((_,i)=>({a:Math.random()*6.283,v:(large?260:35)+Math.random()*(large?540:58),s:Math.random()*2+1,color:['#e54836','#f8b839','#ffde77','#bd2728'][i%4]}));
 $('fx').insertAdjacentHTML('beforeend',`<g id="${id}">`+parts.map((p,i)=>i%5===1?use('spark'):rect(-6,-3,12,6,1,`fill="${p.color}"`)).join('')+'</g>');
 const g=$(id),nodes=Array.from(g.children);
 animate(id,large?1800:525,t=>{
  const p=1-(1-t)**2;g.setAttribute('opacity',clamp((1-t)*3));
  nodes.forEach((el,i)=>{
   const b=parts[i],x=point.x+k*b.v*p*Math.cos(b.a),y=point.y+k*(b.v*p*Math.sin(b.a)+(large?720:84)*t*t-(large?210:42)*p);
   el.setAttribute('transform',`translate(${x} ${y}) rotate(${t*b.s*220}) scale(${k*(i%5===1?.44:1)*b.s*.56} ${k*Math.cos(9*t+b.a)})`);
  });
 },()=>g.remove());
}
function spinStar(){
 animate('star',660,t=>$('starSpin').setAttribute('transform',`rotate(${360*(1-(1-t)**3)}) scale(${1+.17*Math.sin(Math.PI*t)})`));
}
function guides(){
 const count=2**MODES.indexOf(S.mode),g=$('guides');
 g.innerHTML='<g fill="none" stroke="#a9692e" stroke-width="3" stroke-dasharray="6 9">'+circle(0,0,238)+seq(count).map(i=>path('M0 -238V238',`transform="rotate(${180*i/count})"`)).join('')+'</g>';
 animate('guides',2450,t=>g.setAttribute('opacity',Math.min(1,Math.sin(t*Math.PI)*3)*(.74+.24*Math.sin(t*15))),()=>g.innerHTML='');
}
function easterEgg(id){
 if(id==='snippers'){scissors(true);burst(toScene($('scissors'),561,399),12);return}
 if(id==='badge'){spinStar();chime();return}
 if(id==='target'){guides();tone(883,.28,.11);return}
 if(/^(chip|scrap)/.test(id)){
  const g=$(id).querySelector('.press');rustle(.27);
  animate(id,1100,t=>{const s=Math.sin(Math.PI*t);g.setAttribute('transform',`translate(${95*s*Math.cos(6*t)} ${-139*s}) rotate(${t*720})`)},()=>g.removeAttribute('transform'));
 }
}
// GAME
function loadPuzzle(level){
 S.earned=false;S.level=level;S.mode=level.mode;historyKeys.add(keyOf(level));
 S.cuts=level.targetCuts.map(()=>'none');S.phase='folded';S.hint=null;S.won=false;
 S.tool=level.targetCuts.includes('heart')?'heart':level.targetCuts.find(s=>s!=='none');
 running.delete('guides');running.delete('win');
 $('shine').innerHTML='';renderDefs();renderGoal();folded();syncHud();
}
function newPuzzle(mode){
 const seed=Math.floor(Math.random()*2**32);
 let next;
 if(!Array.from(historyKeys).some(k=>k.startsWith(mode+':')))next=PRESETS.find(l=>l.mode===mode);
 else next=generateValidatedLevel(mode,seed,historyKeys);
 if(!next){
  for(const k of historyKeys)if(k.startsWith(mode+':'))historyKeys.delete(k);
  historyKeys.add(keyOf(S.level));
  next=generateValidatedLevel(mode,seed,historyKeys);
 }
 loadPuzzle(next);rustle(.29);pop('random');
}
function resetPaper(){
 const alreadyEarned=S.earned;
 loadPuzzle(S.level);S.earned=alreadyEarned;rustle(.34);tone(523,.21,.18);
}
function stamp(i){
 if(S.phase!=='folded')return;
 const p=toScene($('spot'+i)),remove=S.cuts[i]===S.tool||(S.hint?.slotIndex===i&&S.hint.requiredShape==='none');
 S.cuts[i]=remove?'none':S.tool;
 if(S.hint?.slotIndex===i&&S.hint.requiredShape===S.cuts[i])S.hint=null;
 renderDefs();folded();
 if(remove){rustle(.17);tone(440,.125,.14)}else{scissors();burst(p,9)}
 if(checkMatch(S.cuts,S.level.targetCuts).matched){S.hint=null;pop('unfold')}
}
function hint(){
 if(S.won){pop('unfold');spinStar();return}
 if(S.phase==='open'){back(true);return}
 chime();S.hint=getHintAction(S.cuts,S.level.targetCuts);
 if(!S.hint){pop('unfold');return}
 updateHints();
}
function back(withHint=false){
 foldMotion(false,()=>{
  folded();if(withHint)hint();
 });
}
function unfold(){
 if(S.won){newPuzzle(S.mode);return}
 if(S.phase==='open'){back(true);return}
 foldMotion(true,()=>{
  const result=checkMatch(S.cuts,S.level.targetCuts);
  if(result.matched){
   S.won=true;if(!S.earned)S.wins++;S.earned=true;syncHud();celebrate();
  }else{mismatch();tone(440,.24,.12);tone(523,.29,.1,.14)}
  action();
 });
}
function celebrate(){
 spinStar();chime(true);
 const opened=$('opened');
 $('shine').innerHTML=seq(9).map(i=>at(437+249*Math.cos(i*.698),420+223*Math.sin(i*.698),use('spark','class="pulse"'))).join('');
 burst(toScene($('board'),437,410),52,true);burst(toScene($('gallery')),33,true);
 animate('win',reduced.matches?100:1490,t=>{
  const a=Math.sin(t*Math.PI)*Math.sin(2*Math.PI*t)*11;
  opened.setAttribute('transform',`translate(437 420) rotate(${a}) scale(${.982+.032*Math.sin(t*Math.PI)})`);
  $('shine').setAttribute('opacity',.75+.23*Math.sin(t*16));
 });
}
// SELF_CHECK
function SELF_CHECK(){
 const keys=new Set();
 for(const l of PRESETS){
  console.assert(validateLevel(l).valid,'Invalid preset',l);
  const key=keyOf(l);console.assert(!keys.has(key),'Duplicate',key);keys.add(key);
  const t=l.targetCuts;console.assert(checkMatch(t,t).matched&&getHintAction(t,t)===null,'Match',key);
  t.forEach((s,i)=>{
   const p=t.slice();p[i]=s==='none'?'heart':'none';
   const r=checkMatch(p,t),h=getHintAction(p,t);
   console.assert(!r.matched&&r.mismatchIndices.length===1&&r.mismatchIndices[0]===i,'Mismatch',key);
   console.assert(h.slotIndex===i&&h.requiredShape===s,'Hint',key);
  });
 }
 MODES.forEach((m,i)=>{
  console.assert(PRESETS.filter(l=>l.mode===m).length===[8,8,10][i],'Preset count');
  const level=generateValidatedLevel(m,71,keys);
  console.assert(validateLevel(level).valid&&!keys.has(keyOf(level))&&keyOf(level)===keyOf(generateValidatedLevel(m,71,keys)),'Generator',m);
 });
}
const DIFFS=['easy','normal','hard'],store=window.KPBStorage('paper-cut-window');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[MODES.indexOf(S.mode)],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||MODES[i]===S.mode)return;store.set('diff',key);newPuzzle(MODES[i])}});
S.mode=MODES[readDiff()];
SELF_CHECK();hud();mat();scenery();frame();dock();helpDiagram();layout();loadPuzzle(PRESETS[readDiff()===0?0:readDiff()===2?16:8]);
