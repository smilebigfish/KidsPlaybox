'use strict';
const $=id=>document.getElementById(id), scene=$('scene');
const COLORS=[
 {name:'紅',fill:'#ed6869',edge:'#ac413e',low:'#d94a4f'},
 {name:'黃',fill:'#ffd054',edge:'#c27d22',low:'#eca02b'},
 {name:'綠',fill:'#56bbaa',edge:'#26786d',low:'#309483'}
];
const MODES=[
 {name:'簡單',types:[[6,2,2]],extra:[2,1,0]},
 {name:'普通',types:[[8,3,2],[9,3,3]],extra:[1,0,0]},
 {name:'困難',types:[[12,4,3]],extra:[1,0,0],scatter:true}
];
const pick=(list,rng)=>list[Math.floor(rng()*list.length)];
function mix(list,rng){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list;
}
function primitive(pattern){
 const n=pattern.length;
 for(let d=1;d<n;d++)if(n%d===0&&pattern.every((v,i)=>v===pattern[i%d]))return false;
 return true;
}
function makeBoard(mode,prev=null,rng=Math.random,first=false){
 const spec=MODES[mode];
 for(let tries=0;tries<100;tries++){
  const [len,p,k]=pick(spec.types,rng);
  let pattern=first?[0,1]:mix([0,1,2],rng).slice(0,k);
  while(pattern.length<p)pattern.push(pick(pattern,rng));
  if(p>k)mix(pattern,rng);
  if(!primitive(pattern)||prev&&String(prev.pattern)===String(pattern))continue;
  const goal=Array.from({length:len},(_,i)=>pattern[i%p]);
  const masks=[];
  for(let r=0;r<spec.extra.length;r++){
   let clue;
   do{
    clue=Array.from({length:p},(_,i)=>spec.scatter?i+p*Math.floor(rng()*(len/p)):i);
    const rest=goal.map((v,i)=>i).filter(i=>!clue.includes(i));
    if(spec.scatter)mix(rest,rng);
    clue.push(...rest.slice(0,spec.extra[r]));clue.sort((a,b)=>a-b);
   }while(spec.scatter&&(clue.at(-1)-clue[0]<p+1||masks.some(m=>String(m)===String(clue))));
   masks.push(clue);
  }
  const board={mode,len,pattern,goal,masks};validate(board,prev);return board;
 }
 throw Error('無法產生新規律');
}
function validate(b,prev){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 check(primitive(b.pattern),'重複週期有誤');
 check(MODES[b.mode].types.some(([l,p,k])=>b.len===l&&b.pattern.length===p&&new Set(b.pattern).size===k),'難度參數有誤');
 check(b.goal.length===b.len&&b.goal.every((v,i)=>COLORS[v]&&v===b.pattern[i%b.pattern.length]),'缺少顏色');
 check(b.masks.length===3,'缺少彩帶');
 for(const mask of b.masks){
  check(new Set(mask).size===mask.length&&mask.every(i=>i>=0&&i<b.len)&&mask.length<=b.len-2,'線索數量有誤');
  check(b.pattern.every((_,m)=>mask.some(i=>i%b.pattern.length===m)),'缺少規律線索');
 }
 check(!prev||prev.len!==b.len||String(prev.pattern)!==String(b.pattern)||JSON.stringify(b.masks)!==JSON.stringify(prev.masks),'題目重複');
}
function runSelfCheck(){
 let seed=3500;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const LEVELS=[];
 for(let m=0;m<3;m++){
  let last=null;
  for(let i=0;i<10;i++){last=makeBoard(m,last,rand,m===0&&i===0);LEVELS.push(last)}
 }
 if(LEVELS.length!==30||new Set(LEVELS.map(b=>b.len)).size!==4)throw Error('自檢未涵蓋所有題型');
 console.log('SELF_CHECK PASSED: 30/30 levels verified');
}
const KEYS=['easy','normal','hard'],store=window.KPBStorage?.('cat-ribbon-paint');
let mode=Math.max(0,KEYS.indexOf(store?.get('diff'))),board,rows,selected,cleared,advance,feedback,muted=false,audio,master,swish,drag,hold,hintOn=false,round=0;
const previous=[null,null,null];
function unlock(){
 if(muted)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.48;master.connect(audio.destination);
   swish=audio.createBuffer(1,Math.ceil(audio.sampleRate*.14),audio.sampleRate);
   const samples=swish.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/samples.length);
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch(e){audio=null}
}
function note(hz,delay=0,duration=.23,volume=.15){
 if(!audio||muted)return;
 const t=audio.currentTime+delay;
 for(const [harmonic,amp] of [[1,1],[2.01,.18]]){
 const osc=audio.createOscillator(),g=audio.createGain();
 osc.frequency.value=hz*harmonic;osc.connect(g);g.connect(master);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume*amp,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.start(t);osc.stop(t+duration+.03);
 }
}
function strokeSound(i){
 if(!audio||muted)return;
 let s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
 s.buffer=swish;f.type='bandpass';f.frequency.value=1650;g.gain.value=.095;
 s.connect(f);f.connect(g);g.connect(master);s.start();note([392,440,523,587,659,784][i%6]);
}
const bind=(el,fn)=>{
 el.addEventListener('click',()=>{unlock();fn()});
 el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();unlock();fn()}});
};
function setup(){
 let flags='';
 for(let side=0;side<2;side++){
  flags+='<g transform="'+(side?'translate(1600 0) scale(-1 1)':'')+'"><path d="M-50 63Q285 227 638 -24Q730 -96 754 -340L780 -890" stroke="#a97246" stroke-width="4" fill="none"/>';
  for(let n=0;n<7;n++){
   const a=.058+n*.135, x=-50+670*a+18*a*a,y=63+328*a-415*a*a,ang=Math.atan2(328-830*a-38,670+36*a)*180/Math.PI;
   flags+='<use href="#flag" color="'+['#f39a77','#f9cc60','#81c6b4','#f2867b','#f6c359','#81c6b4','#f39578'][(n+side*2)%7]+'" transform="translate('+x+' '+y+') rotate('+ang+') scale(.94)"/>';
  }
  flags+='</g>';
 }
 $('bunting').innerHTML=flags;
 $('modes').innerHTML=`<g transform="translate(788 94)"><g class="mode" role="button" tabindex="0" id="diff" filter="url(#deep)">
 <rect class="base" x="-118" y="-37" width="236" height="74" rx="36"/><rect x="-111" y="-30" width="222" height="60" rx="29" stroke="#fff" stroke-opacity=".72" stroke-width="2" fill="none"/>
 <use href="#paw" class="paw" transform="translate(-72 0) rotate(-14) scale(.94)" color="#fff7d9"/><text id="diffLabel" x="18" y="12" style="font-size:34px;stroke-width:.8px">${MODES[mode].name}</text></g></g>`;
 bind($('diff'),()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()});
 if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[mode],setDiff:key=>{
  const i=KEYS.indexOf(key);if(i<0||i===mode)return;
  mode=i;store?.set('diff',key);note(523);loadBoard();if(window.KPBDiffPicker)KPBDiffPicker.refresh()
 }});
 const tool=(name,x,label,content)=>`<g id="${name}" class="tool" role="button" tabindex="0" aria-label="${label}" transform="translate(${x} 86)"><g class="press" filter="url(#deep)"><circle r="51" fill="url(#milk)" stroke="#a26d47" stroke-width="3.3"/><circle r="41" fill="none" stroke="#e4bd88" stroke-width="4"/>${content}</g></g>`;
 $('tools').innerHTML=tool('mute',1206,'關閉音效',`<g stroke="#824823" stroke-linecap="round" stroke-width="4.6" fill="none"><path d="M-25 -9H-15L-1 -22Q3 -25 3 -20V20Q3 25 -1 22L-15 9H-25Z" fill="#efa85f"/><path id="waves" d="M13 -12Q25 0 13 12M22 -21Q41 0 22 21"/><path id="off" d="M13 -10L31 10M31 -10L13 10" display="none"/></g>`)+
 tool('hint',1331,'提示',`<path d="M-17 -11C-18 -32 21 -33 17 -13C16 -3 0 -5 0 8M0 24v.1" fill="none" stroke="#885130" stroke-width="11"/>`)+
 tool('reset',1480,'按住 0.8 秒重置',`<circle id="ring" r="41" transform="rotate(-90)" stroke="#f09b23" stroke-width="9" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/><text y="10" style="font-size:29px;stroke-width:1.2px">重置</text>`)+
 '<text x="1480" y="177" style="font-size:22px;stroke:#ffedcc;stroke-width:5">按住 0.8 秒</text>';
 bind($('mute'),()=>{muted=!muted;if(master)master.gain.value=muted?0:.48;$('waves').setAttribute('display',muted?'none':'inline');$('off').setAttribute('display',muted?'inline':'none');$('mute').setAttribute('aria-label',muted?'開啟音效':'關閉音效');if(!muted){unlock();note(622)}});
 bind($('hint'),hint);
 const reset=$('reset');
 reset.onpointerdown=e=>{if(e.button!==0)return;reset.setPointerCapture(e.pointerId);startHold(e.pointerId)};
 reset.onpointermove=e=>{if(hold?.id===e.pointerId){let pt=localPoint(e,reset);if(Math.hypot(pt.x,pt.y)>62)stopHold()}};
 reset.onpointerup=e=>{if(hold?.id===e.pointerId)endHold()};
 reset.onpointercancel=reset.onlostpointercapture=e=>{if(hold?.id===e.pointerId)stopHold()};
 reset.onkeydown=e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();startHold('key')}};
 reset.onkeyup=e=>{if(hold?.id==='key'&&(e.key===' '||e.key==='Enter'))endHold()};
 reset.onblur=()=>{if(hold?.id==='key')stopHold()};
 window.addEventListener('blur',()=>{stopHold();drag=null});
 const blob='M-43 1C-38 -17 -25 -15 -19 -24C-13 -37 6 -26 14 -39C23 -41 32 -26 31 -15C55 -2 50 23 27 28C17 31 13 40 -2 36C-14 32 -14 27 -27 27C-47 26 -53 14 -43 1Z';
 $('paints').innerHTML=COLORS.map((c,i)=>`<g transform="translate(${(i-1)*110} ${i===1?-19:-2})"><g class="paint" id="paint${i}" tabindex="0" role="radio" aria-label="${c.name}色"><rect x="-54" y="-62" width="108" height="122" rx="28" fill="transparent"/>
 <g class="blob" pointer-events="none">
 <g class="selected" filter="url(#light)"><path d="${blob}" fill="#fff5bf" stroke="#fff7bc" stroke-width="16"/></g>
 <g filter="url(#shade)" transform="rotate(${[-7,12,27][i]})"><path d="${blob}" transform="translate(0 4)" fill="${c.low}" stroke="${c.edge}" stroke-width="4"/>
 <path d="${blob}" fill="${c.fill}" stroke="${c.edge}" stroke-width="3"/><path d="${blob}" fill="url(#shine)"/>
 <path d="M-31 -2Q-27 -9 -19 -9T-4 -16M-35 6v1" fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="6"/>
 <path d="M4 24Q11 24 18 19T32 13" fill="none" stroke="#fff" stroke-width="4" opacity=".39"/></g>
 <g class="selected"><use href="#spark" transform="translate(-39 -34) scale(.85)"/><use href="#spark" transform="translate(41 20) scale(.67)"/><path d="M-10 1L-2 9L15 -9" stroke="#763b19" stroke-opacity=".32" stroke-width="9" fill="none"/><path d="M-10 0L-2 8L15 -10" stroke="#fff" stroke-width="6.4" fill="none"/></g>
 <ellipse class="target" rx="51" ry="48" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="6 10"/></g></g></g>`).join('');
 COLORS.forEach((c,i)=>bind($('paint'+i),()=>{if(!cleared){choose(i);note([392,523,659][i],0,.24,.14);if(hintOn)hint(false);else say('現在用'+c.name+'色，','找找看塗在哪裡？',2400)}}));
}
function startHold(id){
 if(hold||cleared)return;
 hold={id,t:performance.now()};unlock();
 function tick(){
  if(!hold)return;
  const f=Math.min(1,(performance.now()-hold.t)/800);$('ring').setAttribute('stroke-dashoffset',100-f*100);
  if(f>=1){endHold();return}
  hold.frame=requestAnimationFrame(tick);
 }
 tick();
}
function endHold(){const ok=hold&&performance.now()-hold.t>=800;stopHold();if(ok){loadBoard(true);note(330);note(440,.08)}}
function stopHold(){if(hold)cancelAnimationFrame(hold.frame);hold=null;$('ring').setAttribute('stroke-dashoffset',100)}
function choose(i){
 selected=i;COLORS.forEach((c,j)=>$('paint'+j).setAttribute('aria-checked',i===j));
 $('rollerInk').setAttribute('fill',COLORS[i].fill);$('brushTip').setAttribute('color',COLORS[i].fill);
}
function say(a='動動手指，',b='照著規律塗色吧！',duration=0){
 clearTimeout(feedback);$('talk1').textContent=a;$('talk2').textContent=b;$('live').textContent=a+b;
 if(duration)feedback=setTimeout(()=>say(),duration);
}
function nextSpace(){
 for(const row of rows){const cell=row.cells.find(s=>!s.done);if(cell)return cell}
}
function noHint(){
 hintOn=false;document.querySelectorAll('.hint').forEach(n=>n.classList.remove('hint'));$('nudge')?.remove();
}
function hint(sound=true){
 if(cleared)return;noHint();const s=nextSpace();if(!s)return;
 hintOn=true;s.el.classList.add('hint');$('paint'+s.goal).classList.add('hint');
 say(selected===s.goal?'選對顏色了！':'選'+COLORS[s.goal].name+'色顏料，','塗在閃亮的格子。');
 if(sound){note(587);note(784,.12)}
}

const left=390,W=795,H=88;
function ribbonPath(x,y,w,h){
 const cut=h*.32;
 return 'M'+x+' '+y+'h'+w+'l'+(-cut)+' '+h/2+'l'+cut+' '+h/2+'h'+(-w)+'l'+cut+' '+(-h/2)+'Z';
}
function drawSample(){
 const w=304,h=38,x=-w/2,y=-32,d=ribbonPath(x,y,w,h);
 $('sample').innerHTML=`<clipPath id="previewClip"><path d="${d}"/></clipPath><g clip-path="url(#previewClip)">`+board.goal.map((v,i)=>`<rect x="${x+w*i/board.len}" y="${y}" width="${w/board.len+1}" height="${h}" fill="${COLORS[v].fill}" stroke="#965935" stroke-width="2.4"/>`).join('')+`</g><path d="${d}" fill="none" stroke="#905530" stroke-width="3"/>`;
 $('rule').textContent='彩帶規律：'+board.pattern.map(c=>COLORS[c].name).join(' → ');
 $('rule').style.fontSize=['26px','24px','22px'][board.pattern.length-2];
}
function loadBoard(reset=false){
 stopHold();clearTimeout(advance);drag=null;noHint();cleared=false;round++;
 $('cat').classList.remove('dance');$('party').replaceChildren();
 if(!reset)board=previous[mode]=makeBoard(mode,previous[mode],Math.random,round===1&&mode===0);
 $('diffLabel').textContent=MODES[mode].name;$('diff').setAttribute('aria-label','目前難度'+MODES[mode].name+'，點一下選擇難度');$('diff').setAttribute('aria-checked','true');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh();
 drawSample();
 rows=[];const w=W/board.len,d=ribbonPath(0,0,W,H);
 let html='';
 board.masks.forEach((mask,r)=>{
  const y=246+r*164;
  const row={cells:[],y,complete:false,r};rows.push(row);
  html+=`<g transform="translate(${left} ${y})">
  <clipPath id="sil${r}"><path d="${d}"/></clipPath>
  <g class="art" filter="url(#deep)"><path d="${d}" stroke="#986044" stroke-width="26" fill="#fff6e5"/><path d="${d}" fill="#fff4df" stroke="#fff8e9" stroke-width="21"/></g>
  <g clip-path="url(#sil${r})" class="art"><rect width="${W}" height="${H}" fill="#fff6e2"/><rect width="${W}" height="6" fill="#cfac7e" opacity=".15"/></g>
  <path d="${d}" stroke="#c5a17b" stroke-width="3.8" fill="none" stroke-dasharray="10 11" class="art"/>`;
  for(let i=0;i<board.len;i++){
   const done=mask.includes(i),x=i*w,id='s'+r+'_'+i,goal=board.goal[i];
   row.cells.push({done,x,w,id,goal,i,r});
   if(i)html+=`<path d="M${x} 1v86" stroke="#c5a17b" stroke-width="3.6" stroke-dasharray="10 11" class="art"/>`;
   const cut=H*.32,shape=i===0?`M0 0H${w}V${H}H0L${cut} 44Z`:i===board.len-1?`M0 0H${w}L${w-cut} 44L${w} 88H0Z`:`M0 0H${w}V88H0Z`;
   html+=`<g id="${id}" class="cell" transform="translate(${x} 0)">
   <path id="${id}shape" d="${shape}" fill="#fff8dc" fill-opacity="0" class="hover"/>
   <clipPath id="${id}mask"><path d="${shape}"/></clipPath>
   <g class="ink art"></g>
   <g class="target art"><path d="${shape}" stroke="#fab531" stroke-width="8" fill="${COLORS[goal].fill}" fill-opacity=".38"/><circle cx="${w/2+(i===0?11:i===board.len-1?-11:0)}" cy="44" r="16" fill="${COLORS[goal].fill}" stroke="#fff" stroke-width="5"/></g>
   <rect x="0" y="-14" width="${w}" height="${H+28}" fill="transparent"/></g>`;
  }
  html+=`<g id="bow${r}" class="art" transform="translate(${W-10} 44)"></g></g>`;
 });
 $('ribbons').innerHTML=html;
 for(const row of rows)for(const s of row.cells){
  s.el=$(s.id);
  if(s.done)fill(s,false);
  else{
   s.el.setAttribute('tabindex',0);s.el.setAttribute('role','button');s.el.setAttribute('aria-label','第'+(s.r+1)+'條，第'+(s.i+1)+'格');
   s.el.onkeydown=e=>{if(!e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();unlock();paint(s);if(s.done)nextSpace()?.el.focus()}};
   s.el.onclick=e=>{if(e.detail===0&&!e.pointerType){unlock();paint(s)}};
  }
 }
 const s=nextSpace();choose(s.goal);
 s.el.insertAdjacentHTML('beforeend',`<g class="art" transform="translate(${s.w/2+(s.i===0?12:s.i===board.len-1?-12:0)} 44)"><g id="nudge" stroke="#e7a53b" stroke-width="6" fill="none"><path d="M-12 -10L-2 0L-12 10M3 -10L13 0L3 10"/></g></g>`);
 updateProgress();say();
}
function fill(s,animated=true){
 const c=COLORS[s.goal],ink=s.el.querySelector('.ink');
 s.done=true;s.el.classList.add('done');s.el.removeAttribute('tabindex');s.el.removeAttribute('role');s.el.removeAttribute('aria-label');
 ink.innerHTML=`<g clip-path="url(#${s.id}mask)"><g class="layer"><rect x="-2" y="-2" width="${s.w+4}" height="92" fill="${c.fill}"/>
 <rect width="${s.w}" height="88" fill="url(#streaks)"/><rect width="${s.w}" height="6" fill="white" opacity=".17"/>
 <rect width="${s.w}" height="7" y="81" fill="${c.low}" opacity=".37"/>
 <path d="M12 69L${s.w-18} 28M23 71L${s.w-26} 37" opacity=".095" stroke="#fff" stroke-width="5"/></g></g>
 <use href="#${s.id}shape" fill="none" stroke="#965332" stroke-width="3.5"/>`;
 if(animated)ink.querySelector('.layer').animate([{transform:'translateX(-105%) skewX(-9deg)'},{transform:'translateX(0) skewX(0)'}],{duration:190,easing:'ease-out'});
}
function paint(s){
 if(cleared||s.done)return;
 $('nudge')?.remove();
 if(selected!==s.goal){
  const ink=s.el.querySelector('.ink');
  if(ink.firstChild)return;
  ink.innerHTML=`<g class="shake"><use href="#${s.id}shape" fill="${COLORS[selected].fill}" stroke="${COLORS[selected].edge}" stroke-width="3"/></g>`;
  const node=ink.firstChild;setTimeout(()=>node.remove(),275);
  if(!hintOn)say('再看一下，','這格是什麼顏色？',2100);
  return;
 }
 noHint();fill(s);strokeSound(s.i);const row=rows[s.r];
 if(row.cells.every(c=>c.done)){
  row.complete=true;bow(s.r);updateProgress();say('彩帶打個結，','好漂亮呀！',1600);
  if(rows.every(r=>r.complete)){finish();return}
 }else say('塗對了！','再找找下一格。',1800);
}
function bow(r){
 $('bow'+r).innerHTML=`<g class="pop"><g filter="url(#deep)" stroke="#98541f" stroke-width="3.4" fill="url(#gold)">
 <path d="M0 1Q-34 -16 -39 -60L-23 -56L-14 -70L2 -17Q22 -62 38 -52L52 -35Q56 -21 10 0Q52 13 53 30L37 47Q28 54 5 19L0 71L-16 58L-30 63Q-27 20 0 1Z" stroke="#fff6dc" stroke-width="17"/>
 <path d="M0 1Q-34 -16 -39 -60L-23 -56L-14 -70L2 -17Q22 -62 38 -52L52 -35Q56 -21 10 0Q52 13 53 30L37 47Q28 54 5 19L0 71L-16 58L-30 63Q-27 20 0 1Z"/>
 <path d="M6 -5Q18 -32 39 -37M3 7Q28 19 35 36M-4 7Q-15 24 -15 43M-3 -8Q-18 -24 -20 -35" fill="none" stroke="#c87925"/>
 <rect x="-12" y="-11" width="26" height="23" rx="6"/></g><use href="#spark" transform="translate(25 -39)"/><use href="#spark" transform="translate(-28 29) scale(.74)"/></g>`;
 [523,659,784].forEach((h,i)=>note(h,.1+.07*i,.32,.12));
}
function updateProgress(){
 const n=rows.filter(r=>r.complete).length;
 $('count').textContent=n+' / '+rows.length;
 $('stars').innerHTML=rows.map((row,i)=>`<g transform="translate(${i*46-103} -1) scale(.8)"><use href="#star" stroke="${row.complete?'#ac641f':'#bd9162'}" stroke-width="4" fill="${row.complete?'url(#gold)':'#f9e2bd'}"/></g>`).join('');
}
function finish(){
 cleared=true;stopHold();drag=null;say('塗好了！','真漂亮！');$('cat').classList.add('dance');
 [523,659,784,988,1046,784,1046].forEach((v,i)=>note(v,.34+i*.13,.36,.15));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<65;i++){
 const conf=document.createElementNS(scene.namespaceURI,'rect');conf.setAttribute('width',8+Math.random()*8);conf.setAttribute('height',16);conf.setAttribute('rx',3);
 conf.setAttribute('fill',['#f65c56','#ffc02e','#43b9aa','#fff8da','#f2955a'][i%5]);
 const x=260+Math.random()*1060,y=Math.random()*190-220;
 $('party').append(conf);conf.animate([{transform:'translate('+x+'px,'+y+'px) rotate(0deg)'},{transform:'translate('+(x-180+Math.random()*360)+'px,950px) rotate('+(Math.random()*960)+'deg)'}],{delay:Math.random()*300,duration:1100+Math.random()*550,easing:'ease-in',fill:'both'});
 }}
 advance=setTimeout(()=>loadBoard(),1600);
}
function localPoint(e,el){
 const p=scene.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(el.getScreenCTM().inverse());
}
function hit(p){
 if(p.x<left-10||p.x>left+W+10)return null;
 const row=rows.find(r=>p.y>=r.y-14&&p.y<=r.y+H+14);
 return row?.cells[Math.max(0,Math.min(board.len-1,Math.floor((p.x-left)*board.len/W)))];
}
function strokeTo(p){
 const d=drag;if(!d)return;
 const a=d.last,n=Math.max(1,Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/16));
 for(let i=1;i<=n&&drag===d;i++){
  const cell=hit({x:a.x+(p.x-a.x)*i/n,y:a.y+(p.y-a.y)*i/n});
  if(cell&&!d.seen.has(cell)){d.seen.add(cell);paint(cell)}
 }
 d.last=p;
}
function input(){
 scene.addEventListener('pointerdown',e=>{
 if(cleared||drag||hold||e.button!==0)return;
 const p=localPoint(e,$('ribbons'));if(!hit(p))return;
 unlock();scene.setPointerCapture(e.pointerId);drag={id:e.pointerId,last:p,seen:new Set()};strokeTo(p);e.preventDefault();
 });
 scene.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)strokeTo(localPoint(e,$('ribbons')))});
 scene.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){strokeTo(localPoint(e,$('ribbons')));drag=null}});
 scene.onpointercancel=scene.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 document.addEventListener('contextmenu',e=>e.preventDefault());
}
function resize(){
 const portrait=innerWidth/innerHeight<1.12;
 const tr=(el,value)=>{if(portrait)el.setAttribute('transform',value);else el.removeAttribute('transform')};
 scene.setAttribute('viewBox',portrait?'0 0 1040 1480':'0 0 1600 900');
 tr($('bunting'),'translate(0 -60)');tr($('ribbons'),'translate(-268 120)');tr($('studio'),'translate(-268 120)');
 tr($('modes'),'translate(-505 99) scale(1.3)');tr($('tools'),'translate(-560 0)');
 const card=$('goalcard'),tray=$('paints').parentNode;
 card.setAttribute('transform',portrait?'translate(250 1030) scale(1.16) rotate(-4)':'translate(223 770) rotate(-4)');
 tray.setAttribute('transform',portrait?'translate(764 1032) scale(1.2)':'translate(788 775)');
 $('brushTip').parentNode.style.display=portrait?'none':'';
 const bubble=$('talk1').parentNode,badge=$('stars').parentNode;
 tr($('cat').parentNode,'translate(-651 653)');
 bubble.setAttribute('transform',portrait?'translate(921 631) scale(1.38)':'translate(1430 365) rotate(1)');
 badge.setAttribute('transform',portrait?'translate(915 761) scale(1.28)':'translate(1421 851)');
 if(portrait&&innerHeight/innerWidth>=1.72){
  scene.setAttribute('viewBox','0 0 1040 2000');
  tr($('studio'),'translate(-268 180) scale(1 1.19)');
  tr($('ribbons'),'translate(-268 180) scale(1 1.19)');
  tr($('modes'),'translate(-700 141) scale(1.55)');
  tr($('tools'),'translate(-974 6) scale(1.29)');
  card.setAttribute('transform','translate(251 1288) scale(1.2) rotate(-4)');
  tray.setAttribute('transform','translate(764 1286) scale(1.26)');
  tr($('cat').parentNode,'translate(-1148 897) scale(1.33)');
  bubble.setAttribute('transform','translate(1057 571) scale(1.26)');
  badge.setAttribute('transform','translate(1057 725) scale(1.21)');
 }
 drag=null;
}
try{runSelfCheck();setup();loadBoard();resize();input();window.addEventListener('resize',resize)}
catch(e){$('err').hidden=false;$('err').textContent='遊戲檢查未通過，請重新整理。'+e.message;throw e}
