'use strict';
const $=id=>document.getElementById(id), svg=$('game'), ns=svg.namespaceURI;
const set=(el,a)=>{for(const [key,val] of Object.entries(a))el.setAttribute(key,val);return el};
const group=(parent,a={})=>parent.appendChild(set(document.createElementNS(ns,'g'),a));
const pos=(x,y,k=1)=>`translate(${x} ${y}) scale(${k})`;
const place=(id,...args)=>set($(id),{transform:pos(...args)});
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=28419;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const sprinkle=(x,y,k,r=0)=>`<use href="#crumb" transform="translate(${x} ${y}) rotate(${r}) scale(${k})" filter="url(#small)"/>`;
$('cloth').innerHTML=`<g filter="url(#lift)" fill="url(#gingham)" stroke="#c99469" stroke-width="3">
<g transform="translate(0 372) rotate(-28)"><rect x="-1600" y="-1200" width="2800" height="1200" rx="30"/><path d="M-1500 -12H1180" fill="none" stroke-dasharray="8 7"/></g>
<g transform="translate(70 571) rotate(-37)"><rect x="-1600" y="0" width="1690" height="1100" rx="30"/><path d="M-1500 12H43Q77 12 77 45V1100" fill="none" stroke-dasharray="8 7"/></g></g>
${[[83,414,1.1,16],[112,431,.6,-14],[46,491,.35],[133,380,.29],[1316,198,.8,-24],[1292,213,.36],[1024,178,1,25],[997,188,.41],[995,122,.24],[558,211,.63,-22],[586,193,.28],[1293,638,.45],[1267,528,.71,42],[1343,574,.33],[75,761,.91],[49,794,.43],[65,808,.25],[1534,211,.41],[1574,742,.7],[1301,884,.54]].map(a=>sprinkle(...a)).join('')}`;
$('grainLines').innerHTML=seq(68,i=>{
 let y=254+i*8.8,d=rand()*84-42,z=rand()*50-25;
 return `<path d="M87 ${y} C350 ${y+d} 540 ${y-d} 761 ${y} S1051 ${y+z} 1320 ${y-z}" fill="none" stroke="${i%4?'#ac6738':'#fff1ba'}" stroke-width="${rand()*5+.9}" opacity="${rand()*.12+.03}"/>`
})+seq(9,i=>`<g transform="${pos(180+rand()*1040,280+rand()*520,.5+rand())}" fill="none" stroke="#ac6635" opacity=".17"><path d="M-125 -5Q-84 -8 -38 -12T40 -7Q116 1 17 10T-112 7M-43 -2Q0 -10 28 -1Q20 7 -43 -2Z" stroke-width="3"/></g>`);
$('rope').innerHTML=[-74,74].map(x=>`<g transform="translate(${x} 38)"><circle r="10" fill="#845432" stroke="#cc9d69" stroke-width="4"/><path d="M0 1V-480" stroke="#88603e" stroke-width="13"/><path d="M0 0V-480" stroke="#d3a36a" stroke-width="9"/>${seq(57,i=>`<path d="M-4 ${-i*8}l8 -6" stroke="#986836" stroke-width="1.8"/>`)}</g>`).join('');


const cuts={
 WAVE:'L0 -42C0 -14 35 -38 35 0C35 38 0 14 0 42V99',
 ZIGZAG:'V-72L23 -48L-7 -24L23 0L-7 24L23 48L0 72V99',
 NOTCH:'V-29Q0 -25 5 -25H29Q33 -25 33 -21V21Q33 25 29 25H5Q0 25 0 29V99',
 STEPPED:'V-62H-19V-21H2V21H23V62H0V99',
 DOUBLE_CURVE:'V-60C0 -51 27 -54 27 -30S0 -10 0 0S27 6 27 30S0 51 0 60V99'
};
const stamps=['FLOWER','STAR','HEART','SWIRL'],cutNames=Object.keys(cuts),
 words={STAR:'星星',FLOWER:'花朵',HEART:'愛心',SWIRL:'螺旋',WAVE:'圓形凸榫',ZIGZAG:'鋸齒',NOTCH:'方形凸榫',STEPPED:'階梯',DOUBLE_CURVE:'雙圓弧'};
function radial(n,f){return seq(n,i=>{let a=i*2*Math.PI/n,r=f(i);return (i?'L':'M')+(Math.sin(a)*r).toFixed(2)+' '+(-Math.cos(a)*r).toFixed(2)})}
const decals={
 STAR:`<path d="${radial(10,i=>i%2?36:70)}Z"/>`+seq(5,i=>`<circle transform="rotate(${36+i*72})" cy="-62" r="1.5"/>`),
 HEART:'<path d="M0 60C-10 49 -70 14 -65 -24C-61 -62 -20 -70 0 -36C20 -70 61 -62 65 -24C70 14 10 49 0 60Z"/><path d="M-40 48l.1 0M40 48l.1 0M0 -66l.1 0"/>',
 FLOWER:'<circle r="13"/>'+seq(8,i=>`<path transform="rotate(${i*45})" d="M0 -20C-11 -20 -25 -64 0 -64S11 -20 0 -20Z"/>`),
 SWIRL:`<path d="${seq(150,i=>{let t=i*.107,r=1+i*.425;return (i?'L':'M')+(Math.cos(t)*r).toFixed(1)+' '+(Math.sin(t)*r).toFixed(1)})}"/>`
};
const outlines={F:'M0 -99A99 99 0 1 1 0 99A99 99 0 1 1 0 -99Z'};
for(const [key,path] of Object.entries(cuts)){
 for(const side of ['L','R']) outlines[side+key]=`M0 -99${path}A99 99 0 0 ${side==='L'?1:0} 0 -99Z`;
}
$('defs').insertAdjacentHTML('beforeend',`<g id="face"><circle r="99" fill="url(#toast)"/>
 <circle r="93" fill="none" stroke="#ffc76e" stroke-width="4" opacity=".54"/>
 <path d="M-91 -18A92 92 0 0 1 73 -55" fill="none" stroke="#ffe4a1" stroke-width="4" opacity=".77"/>
 ${seq(167,()=>{let a=rand()*Math.PI*2,r=96*Math.sqrt(rand());return `<ellipse cx="${Math.round(Math.cos(a)*r)}" cy="${Math.round(Math.sin(a)*r)}" rx="${(.5+rand()*2.1).toFixed(1)}" ry="${(.6+rand()*1.7).toFixed(1)}" opacity="${(.08+rand()*.29).toFixed(2)}" fill="${rand()>.46?'#aa501b':'#fff4ac'}"/>`})}
 <circle r="99" fill="url(#dust)"/></g>`+
 Object.entries(outlines).map(([id,d])=>`<path id="shape${id}" d="${d}"/><clipPath id="clip${id}"><path d="${d}"/></clipPath>`).join('')+
 stamps.map(s=>`<g id="draw${s}" fill="none">${decals[s]}<path d="${radial(168,i=>80+2.1*Math.cos(i*Math.PI/6))}Z"/></g>
 <g id="frost${s}">
 <use href="#draw${s}" stroke="#a4511b" stroke-width="13" opacity=".44" y="3"/>
 <use href="#draw${s}" stroke="#c97637" stroke-width="11"/>
 <use href="#draw${s}" stroke="#ffedbc" stroke-width="8"/>
 <use href="#draw${s}" stroke="#fffced" stroke-width="4.4" y="-1.5"/>
 </g>`).join(''));
function cookie(piece,side='F'){
 const key=side==='F'?'F':side+piece.c,ref='#shape'+key;
 return `<g filter="url(#small)"><use href="${ref}" y="11" fill="url(#crust)" stroke="#83451f" stroke-width="5"/>
 <use href="${ref}" y="6" fill="#d2843c" stroke="#b3652c" stroke-width="3"/>
 <use href="${ref}" fill="#eea957" stroke="#8d4d24" stroke-width="5"/>
 <g clip-path="url(#clip${key})"><use href="#face"/><use href="#frost${piece.s}"/>
 <use href="${ref}" fill="none" stroke="#ffdc8a" stroke-width="7" opacity=".46"/></g>
 <use href="${ref}" fill="none" stroke="#965023" stroke-width="3.8"/></g>`
}
const strip=`<path d="M-153 -54Q-112 -65 -63 -58T31 -57Q100 -62 155 -52L154 57Q86 52 30 58T-53 56Q-116 51 -153 57Z" fill="#fff6df" opacity=".54" stroke="#fff9de" stroke-width="7"/>
<path d="M-33 -60Q-4 -67 38 -60Q97 -61 150 -56L152 58Q79 53 28 61Q-20 68 -47 58Q-62 51 -49 37Q-33 23 -51 13Q-67 1 -44 -16Q-31 -26 -44 -41Q-55 -54 -33 -60Z" fill="url(#paper)" stroke="#f6dfb8" stroke-width="4"/>
<path d="M-34 -49Q-5 -56 36 -50T120 -48" stroke="white" stroke-width="6" opacity=".77" fill="none"/>`;


function button(parent,id,label,content,action){
 const b=group($(parent),{id,role:'button',tabindex:0,'aria-label':label});
 b.innerHTML=`<g class="pusher">${content}</g>`;
 if(action){
  b.addEventListener('click',()=>{if(!pointer){unlockAudio();action()}});
  b.onkeydown=e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();unlockAudio();action()}};
 }
 return b
}
function disc(content){
 return `<g filter="url(#lift)"><circle cy="6" r="61" fill="#bf8b52" stroke="#965d35" stroke-width="4"/>
 <circle r="61" fill="url(#paper)" stroke="#b27e50" stroke-width="3"/>
 <circle r="50" fill="url(#dust)" stroke="#dfba8a" stroke-width="5"/></g>${content}<circle r="67" fill="transparent" class="focus"/>`
}
const profiles=[{name:'簡單',n:3,types:3},{name:'普通',n:4,types:3},{name:'困難',n:5,types:4}];
const KEYS=['easy','normal','hard'],store=window.KPBStorage?.('cookie-stamp-match');
$('difficulty').innerHTML=`<g filter="url(#small)"><rect x="-231" y="-36" width="462" height="75" rx="37" fill="#c99b6a" stroke="#aa7645" stroke-width="3"/><rect x="-231" y="-40" width="462" height="75" rx="37" fill="url(#paper)" stroke="#ba8654" stroke-width="3"/></g>`;
button('difficulty','diff','目前難度，點一下選擇難度',`<g class="activeBg" filter="url(#small)"><rect y="-34" x="-150" width="300" height="63" rx="31" fill="url(#gold)" stroke="#b06c2f" stroke-width="3"/><path d="M-120 -19Q-110 -27 -80 -27H80" stroke="#fff2ab" stroke-width="4" fill="none"/></g><text id="diffLabel" font-size="31" y="9" letter-spacing="2">普通</text><rect x="-160" y="-35" rx="32" width="320" height="66" fill="transparent" class="focus"/>`,()=>{play('tap');if(window.KPBDiffPicker)KPBDiffPicker.open()});
button('controls','sound','關閉音效',disc(`<path d="M-32 -12H-20L-3 -26Q2 -29 2 -23V23Q2 29 -3 26L-20 12H-32Z" fill="#cc894c" stroke="#764426" stroke-width="5"/><path id="volume" d="M13 -13Q27 0 13 13M23 -25Q49 0 23 25" stroke="#764426" stroke-width="6.5" fill="none"/>`),()=>{
 muted=!muted;set($('sound'),{'aria-label':muted?'開啟音效':'關閉音效','aria-pressed':!muted});$('volume').setAttribute('d',muted?'M13 -10L33 10M33 -10L13 10':'M13 -13Q27 0 13 13M23 -25Q49 0 23 25');play('tap')
});
const question='M-19 -16C-17 -40 20 -37 19 -16C19 -2 0 -4 0 12M0 29V30';
button('controls','hint','提示',disc(`<path d="${question}" stroke="#77401e" stroke-width="16" fill="none"/><path d="${question}" stroke="#efb565" stroke-width="9" fill="none"/>`),hint);
const reset=button('controls','reset','按住 0.8 秒重置這一盤',disc(`<circle id="ring" r="50" stroke="#ef9f29" stroke-width="9" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)"/><text y="0" font-size="29">重置</text><text y="23" font-size="14.4" style="stroke-width:.3">按住 0.8 秒</text>`));
place('sound',-150,0,.84);place('hint',-12,0);place('reset',144,0,1.14);
button('again','next','換一盤',`<g filter="url(#small)"><rect x="-105" y="-34" width="210" height="72" rx="36" fill="#bc7238" stroke="#9c5f2d" stroke-width="4"/>
 <rect x="-105" y="-39" width="210" height="71" rx="35" fill="url(#gold)" stroke="#a86432" stroke-width="4"/><rect x="-97" y="-31" width="194" height="55" rx="28" fill="none" stroke="#fff1b0" stroke-width="3"/></g>
 <g transform="translate(-62 -4)" stroke="#793d1a" fill="none" stroke-width="4.5"><path d="M-17 -10A20 20 0 0 1 18 -6L18 -16M18 -6L8 -6M17 10A20 20 0 0 1 -18 6L-18 16M-18 6H-8"/></g>
 <text x="23" y="8" font-size="32" letter-spacing="1">換一盤</text><rect class="focus" x="-110" y="-44" width="220" height="85" rx="43" fill="transparent"/>`,()=>{play('tap');newRound()});
let audioCtx,muted=false;
function unlockAudio(){
 try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})}catch{}
}
function play(type){
 if(!audioCtx||muted)return;
 const ctx=audioCtx,tones={tap:[580],swap:[420,550],snap:[650,880],cheer:[710,970,1240],done:[580,750,890,1190],hint:[600,805],soft:[360]}[type];
 tones.forEach((f,i)=>{
  const osc=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.101;
  osc.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.09,t+.013);v.gain.exponentialRampToValueAtTime(.0001,t+.34);
  osc.connect(v).connect(ctx.destination);osc.start(t);osc.stop(t+.36)
 })
}


// Make one cycle of misplaced partners. Each recipe has one full matching.
function shuffle(list){
 const out=list.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
const fits=(a,b)=>a.c===b.c&&a.s===b.s;
function generate({n,types}){
 const s=shuffle(stamps),c=shuffle(cutNames);
 const pairs=Array.from({length:n},(_,i)=>({s:s[i%s.length],c:c[i%types]}));
 if(n===5)pairs[4].c=c[1];
 const L=shuffle(pairs),order=shuffle(L.map((_,i)=>i)),R=[];
 order.forEach((idx,i)=>R[idx]=L[order[(i+1)%n]]);
 const target=shuffle(L.filter(p=>L.filter(q=>q.s===p.s).length===1))[0].s;
 return {L,R,target}
}
function runSelfCheck({L,R,target}){
 if(L.length!==R.length||!L.some(p=>p.s===target)||L.some((p,i)=>fits(p,R[i])))return false;
 let count=0;
 function solve(i,mask){
  if(count>=2)return;
  if(i===L.length){count++;return}
  for(let j=0;j<R.length;j++)if(!(mask&(1<<j))&&fits(L[i],R[j]))solve(i+1,mask|(1<<j))
 }
 solve(0,0);
 return count===1
}
let mode=Math.max(0,KEYS.indexOf(store?.get('diff')||'normal')),round,layout=[],parts=[],solved=new Map(),selected=null,pointer=null,portrait=false,lockedInput=false,epoch=0,hold=null,hintTimer,feedback;
if(mode<0)mode=1;
function paintDiff(){
 const name=profiles[mode].name;
 $('diffLabel').textContent=name;$('diff').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0||i===mode)return;
 mode=i;store?.set('diff',key);paintDiff();play('tap');newRound()
}
const later=(fn,ms)=>{const token=epoch;return setTimeout(()=>{if(token===epoch)fn()},ms)};
const available=()=>parts.filter(p=>!solved.has(p.i));
const at=(side,i)=>parts.find(p=>p.i===i&&p.side===side);
function say(a='換一換，',b='接成完整餅乾！'){
 $('line1').textContent=a;$('line2').textContent=b;$('live').textContent=a+b;
}
function resting(){
 if(solved.size===round.L.length)say('好棒！','全部拼好了！');
 else if(hasTarget())say('繼續找，','拼好其他餅乾！');
 else say()
}
const hasTarget=()=>[...solved.values()].some(p=>p.s===round.target);
function updateScore(){
 const n=round.L.length,m=solved.size;
 $('progress').innerHTML=`<g transform="translate(-47 0)">${seq(n,i=>`<use href="#star" transform="${pos((i-(n-1)/2)*32,0,.48)}" fill="${i<m?'url(#gold)':'#fff7e5'}" stroke="${i<m?'#aa6727':'#c69c68'}" stroke-width="6"/>`)}</g><text x="82" y="12" font-size="37">${m} / ${n}</text>`;
 $('found').setAttribute('visibility',hasTarget()?'visible':'hidden');
 $('again').classList.toggle('complete',m===n);
 $('next').firstElementChild.classList.toggle('float',m===n);
}
function geometry(){
 const n=round.L.length;
 portrait=innerWidth/innerHeight<1.08;
 const h=portrait?Math.min(1740,Math.max(1190,900*innerHeight/innerWidth)):900;
 $('speech').firstElementChild.setAttribute('transform',portrait?'translate(0 -4) scale(1 .89)':'scale(1)');
 svg.setAttribute('viewBox',portrait?`0 0 900 ${h}`:'0 0 1600 900');
 if(portrait){
  place('brand',319,90,1.01);place('difficulty',319,206,1.15);place('recipe',753,4,1.11);
  const bh=h-563,sy=bh/583;
  $('wooden').setAttribute('transform',`translate(-84 ${278-252*sy}) scale(.76 ${sy})`);
  place('controls',217,h-115,.93);place('chef',789,h-108,.67);
  place('guide',540,h-178,.72);place('progress',546,h-110,.81);place('again',539,h-48,.90);
  layout=Array.from({length:n},(_,i)=>({x:450,y:278+bh*(i+.5)/n-6,k:Math.min(1.33,(bh/n)/242),gap:181}));
 }else{
  $('wooden').removeAttribute('transform');
  place('brand',331,85);place('difficulty',331,193);place('recipe',800,0);
  place('controls',1325,117,1.06);place('guide',1425,327,.99);
  place('chef',1449,572,.94);place('progress',1429,724);place('again',1427,807,1.06);
  const coords=n===5?[[455,355],[960,355],[444,540],[972,540],[706,726]]:
   n===4?[[457,401],[956,401],[433,679],[978,679]]:[[457,407],[956,407],[706,677]];
  layout=coords.map(([x,y],i)=>({x,y,k:n===5?.764:(i>1?1.15:1.07),gap:n===5?134:(i>1?121:114)}))
 }
}
function anchor(p){
 const {x,y,gap,k}=layout[p.i];
 return {x:x+(p.side==='L'?-gap:gap),y,k}
}
function move(p,{x,y,k}=anchor(p)){set(p.el,{transform:pos(x,y,k)})}
function draw(){
 geometry();$('rows').replaceChildren();$('pieces').replaceChildren();$('locked').replaceChildren();
 layout.forEach(({x,y,k,gap},i)=>{
  if(solved.has(i)){full(i,false);return}
  group($('rows'),{id:'strip'+i,transform:`translate(${x} ${y}) scale(${gap/141} ${k*.91})`}).innerHTML=strip
 });
 for(const p of available()){
  const left=p.side==='L',key=p.side+p.c;
  const el=p.el=group($('pieces'),{role:'button',tabindex:0,class:'piece','aria-label':(left?'左半':'右半')+words[p.s]+'餅乾，'+words[p.c],'aria-pressed':false});
  const w=portrait?Math.min(265,120+164/anchor(p).k):174;
  el.innerHTML=`<g class="shake"><g class="art">
   <g class="halo"><use href="#shape${key}" fill="#ffe487" stroke="#ffda52" stroke-width="32" filter="url(#shine)"/><use href="#shape${key}" fill="#fff9c6" stroke="#fffab4" stroke-width="19"/></g>
   ${cookie(p,p.side)}</g></g>
   <rect class="focus" fill="transparent" x="${left?-120:120-w}" y="-114" width="${w}" height="230" rx="31"/>`;
  el.onpointerdown=e=>down(e,p);
  el.onkeydown=e=>{if(!e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();unlockAudio();choose(p)}};
  el.onclick=e=>{if(e.detail===0&&!pointer)choose(p)};
  move(p)
 }
 updateScore();
}
function full(i,animate){
 const {x,y,k}=layout[i],p=solved.get(i);
 const el=group($('locked'),{transform:pos(x,y,k)});
 el.innerHTML=`<g class="${animate?'win':''}"><circle r="108" fill="#ffdc58" stroke="#fff5ac" stroke-width="7" opacity=".86"/>${cookie(p)}
 <use href="#spark" transform="translate(-87 -72)"/><use href="#spark" transform="translate(91 56) scale(.75)"/></g>`;
 if(animate)burst(x,y,k);
}
function newRound(replay=false){
 epoch++;endHold();lockedInput=false;pointer=null;selected=null;clearTimeout(hintTimer);clearTimeout(feedback);
 if(!replay){
  const old=JSON.stringify(round);
  do{round=generate(profiles[mode])}while(!runSelfCheck(round)||JSON.stringify(round)===old)
 }
 solved.clear();parts=['L','R'].flatMap(side=>round[side].map((p,i)=>({...p,i,side})));
 $('effects').replaceChildren();$('target').innerHTML=cookie({s:round.target});
 $('recipe').setAttribute('aria-label','尋找目標，'+words[round.target]);
 paintDiff();
 for(const id of ['arm','bear','foundMark'])$(id).removeAttribute('class');
 draw();say()
}
function burst(x,y,k,party=false){
 if(reduce)return;
 const box=svg.viewBox.baseVal;
 for(let i=0;i<(party?48:11);i++){
  const a=i*2.4,r=k*(135+Math.random()*40),dx=Math.cos(a)*r,dy=Math.sin(a)*r;
  const el=group($('effects'),{transform:party?pos(Math.random()*box.width,-35):pos(x,y)});
  el.innerHTML=party?`<rect width="13" height="23" rx="5" fill="${['#f68e5f','#ffc647','#81c397','#fff9da','#ffb68c'][i%5]}"/>`:'<use href="#spark"/>';
  const anim=el.firstElementChild.animate(party?[
    {transform:'translate(0,0) rotate(0deg)'},{transform:`translate(${dx}px,${box.height+60}px) rotate(620deg)`}
   ]:[{transform:`translate(${dx*.5}px,${dy*.5}px) scale(.25)`},{transform:`translate(${dx*.85}px,${dy*.85}px) scale(1)`,opacity:1,offset:.46},{transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}],
   {duration:party?1500+Math.random()*740:580,delay:Math.random()*(party?640:80),fill:'both',easing:party?'ease-in':'ease-out'});
  anim.onfinish=()=>el.remove()
 }
}
function restartAnim(id,name){
 const e=$(id);e.classList.remove(name);e.getBoundingClientRect();e.classList.add(name)
}
function unhint(){clearTimeout(hintTimer);parts.forEach(p=>p.el?.classList.remove('hinted'))}
function select(p){
 if(selected){selected.el.classList.remove('selected');selected.el.setAttribute('aria-pressed',false)}
 selected=p;
 if(p){p.el.classList.add('selected');p.el.setAttribute('aria-pressed',true)}
}
function hint(){
 if(lockedInput||pointer)return;
 clearTimeout(feedback);
 if(!available().length){restartAnim('arm','wave');play('cheer');say('換一盤，','再玩一次！');return}
 unhint();const a=selected||available().find(p=>p.s===round.target)||available()[0];
 const b=available().find(p=>p.side!==a.side&&fits(a,p));
 for(const p of [a,b])p.el.classList.add('hinted');
 play('hint');say('點一點，','發亮的兩半！');hintTimer=later(()=>{unhint();resting()},4700)
}
function choose(p){
 if(lockedInput||solved.has(p.i)||pointer)return;
 if(!selected){if(!p.el.classList.contains('hinted')){unhint();resting()}select(p);play('tap');return}
 if(selected===p){select(null);unhint();resting();return}
 pair(selected,p)
}
function pair(a,b,dragFrom){
 if(lockedInput||a===b)return;
 unhint();select(null);clearTimeout(feedback);
 if(a.side!==b.side&&!fits(a,b)){
  if(dragFrom)slide(a,dragFrom,anchor(a),190);play('soft');say('再找找，',a.s===b.s?'看看切口形狀！':'看看糖霜花紋！');
  for(const p of [a,b]){
   const e=p.el.firstElementChild;e.classList.remove('rock');e.getBoundingClientRect();e.classList.add('rock')
  }
  feedback=later(resting,1900);return
 }
 lockedInput=true;
 const other=a.side===b.side?a:at(b.side,a.i);
 if(other===b){resolvePairs();return}
 const u=anchor(other),v=anchor(b);
 [other.i,b.i]=[b.i,other.i];play('swap');
 if(dragFrom&&other!==a)slide(a,dragFrom,anchor(a),230);slide(other,dragFrom&&other===a?dragFrom:u,anchor(other),250);slide(b,v,anchor(b),250);
 later(resolvePairs,reduce?10:255)
}
function slide(p,from,to,ms){
 move(p,to);
 if(!reduce)p.el.animate([from,to].map(({x,y,k})=>({transform:`translate(${x}px,${y}px) scale(${k})`})),{duration:ms,easing:'cubic-bezier(.3,.05,.3,1)'})
}
function resolvePairs(){
 const matches=available().filter(p=>p.side==='L'&&fits(p,at('R',p.i)));
 if(!matches.length){lockedInput=false;resting();return}
 for(const p of matches){
  const {x,y,k}=layout[p.i];
  for(const half of [p,at('R',p.i)])slide(half,anchor(half),{x,y,k},220);
  $('strip'+p.i).animate([{opacity:1},{opacity:0}],{duration:190,fill:'forwards'})
 }
 later(()=>{
  const hit=matches.some(p=>p.s===round.target);
  for(const p of matches){
   const i=p.i;solved.set(i,p);p.el.remove();at('R',i).el.remove();$('strip'+i).remove();full(i,true)
  }
  updateScore();lockedInput=false;restartAnim('arm','wave');
  if(hit){restartAnim('foundMark','win');restartAnim('target','win');say('好棒！','找到目標餅乾了！')}
  if(!available().length){
   play('done');restartAnim('bear','dance');burst(0,0,1,true);
   if(!hit)resting();else feedback=later(resting,2300);
  }else if(hit){play('cheer');feedback=later(resting,2100)}
  else{play('snap');resting()}
 },reduce?10:225)
}


function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
function down(e,p){
 if(pointer||lockedInput||hold||!e.isPrimary||e.button!==0)return;
 unlockAudio();const start=point(e);
 pointer={p,start,id:e.pointerId,drag:false};p.el.setPointerCapture(e.pointerId);
}
function closest(q,except){
 let best,dist=Infinity;
 for(const p of available()){
  if(p===except)continue;
  const {x,y,k}=anchor(p),dx=Math.abs((q.x-x)/k+(p.side==='L'?42:-42)),dy=Math.abs((q.y-y)/k);
  if(dx<(portrait?Math.min(150,165/k):100)&&dy<120&&dx*dx+dy*dy<dist){dist=dx*dx+dy*dy;best=p}
 }
 return best
}
svg.onpointermove=e=>{
 if(!pointer||e.pointerId!==pointer.id)return;
 const {p,start}=pointer,q=point(e),dx=q.x-start.x,dy=q.y-start.y;
 if(!pointer.drag&&Math.hypot(dx,dy)>13){pointer.drag=true;select(null);unhint();play('tap');p.el.classList.add('dragging')}
 if(pointer.drag){
  let {x,y,k}=anchor(p);move(p,{x:x+dx,y:y+dy,k});
  const hover=closest(q,p);
  for(const item of available())item.el.classList.toggle('hinted',item===hover);
 }
};
function release(e,cancel=false){
 if(!pointer||e.pointerId!==pointer.id)return;
 const {p,drag,start}=pointer;pointer=null;
 if(drag){
  p.el.classList.remove('dragging');unhint();move(p);
  const drop=!cancel&&closest(point(e),p);
  if(drop){const from=anchor(p),q=point(e);from.x+=q.x-start.x;from.y+=q.y-start.y;pair(p,drop,from)}else resting()
 }else if(!cancel)choose(p)
}
svg.onpointerup=e=>release(e);svg.onpointercancel=e=>release(e,true);
svg.addEventListener('lostpointercapture',e=>release(e,true));
svg.addEventListener('pointerdown',e=>{
 if(!e.target.closest('[role="button"]')&&!pointer&&!lockedInput){unhint();select(null);resting()}
});
function endHold(){if(hold){clearTimeout(hold.timer);hold.ring.cancel();hold=null}}
function startHold(){
 if(hold||pointer)return;
 unlockAudio();
 const ring=$('ring').animate([{strokeDashoffset:'100'},{strokeDashoffset:'0'}],{duration:800,fill:'forwards'});
 hold={ring,timer:setTimeout(()=>{endHold();play('swap');newRound(true)},800)}
}
reset.onpointerdown=e=>{if(e.isPrimary&&e.button===0){reset.setPointerCapture(e.pointerId);startHold()}};
reset.onpointerup=reset.onpointercancel=reset.onlostpointercapture=reset.onblur=endHold;
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();startHold()}};
reset.onkeyup=endHold;
window.addEventListener('blur',()=>{endHold();if(pointer)release({pointerId:pointer.id},true)});
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(e.key==='Escape'){select(null);unhint();resting();endHold()}});
window.addEventListener('resize',()=>{
 endHold();if(pointer)release({pointerId:pointer.id},true);
 geometry();
 if(lockedInput){const done=()=>lockedInput?later(done,70):draw();done()}else{select(null);unhint();draw();resting()}
});
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[mode],setDiff});
newRound();
