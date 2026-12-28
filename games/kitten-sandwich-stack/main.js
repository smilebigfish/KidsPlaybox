'use strict';
const $=id=>document.getElementById(id);
const labels={toast:'吐司',cheese:'起司',tomato:'番茄',lettuce:'生菜',ham:'火腿',egg:'荷包蛋'};
const types=Object.keys(labels);
const levels=[
  {fillings:2,repeat:0},
  {fillings:3,repeat:0},
  {fillings:4,repeat:.42}
];
const config={hold:800,next:2600,hintAfter:2};
const svg=(body,view='0 0 320 180')=>`<svg viewBox="${view}" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const toastFace="M19 76L103 42Q105 20 149 13C204 4 289 40 299 65Q306 82 290 92L186 141Q171 149 149 142L21 101Q1 90 19 76Z";
const cheeseFace="M9 80L68 57C79 63 100 54 96 46L157 19L207 39C205 48 221 53 232 49L310 79L244 109C231 105 211 112 214 122L165 145L9 90Z";
const specks=(coords,color)=>coords.map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.72}" fill="${color}"/>`).join('');
function getIngredientSVG(type,variant='stack'){
 const dock=variant==='dock';
 let art='',view='0 0 320 180';
 switch(type){
 case 'toast':
 if(dock){
 view='0 0 196 166';
 art=`<path d="M31 76Q0 25 74 11C142 -1 195 35 168 76V140Q168 159 148 159H55Q31 159 31 140Z" fill="url(#crust)" stroke="#af6b38" stroke-width="5"/>
 <path d="M27 73C-5 36 43 8 88 9C136 9 181 37 152 73V142Q152 158 137 158H42Q27 158 27 142Z" fill="#f5ba75" stroke="#b9783e" stroke-width="5"/>
 <path d="M36 68C10 37 52 19 88 19S166 38 142 68L141 137Q141 148 131 148H47Q37 148 37 137Z" fill="url(#bread)" stroke="#edbd7f" stroke-width="3"/>
 ${specks([[62,42,4],[102,53,3],[50,83,3],[85,106,4],[99,80,2],[72,126,2],[120,119,3],[126,37,2]],'#f3cd91')}`;
 }else{
 art=`<path d="M11 87V119Q11 130 28 136L146 173Q168 180 188 171L289 124Q302 118 302 102V73Z" fill="url(#crust)" stroke="#ad6b3b" stroke-width="4"/>
 <path d="M171 148V174L188 169L285 124V88Z" fill="#c2824a" opacity=".39"/>
 <path d="${toastFace}" fill="#edb674" stroke="#b37442" stroke-width="4"/>
 <path d="M26 81L111 48C120 6 248 24 287 65Q297 78 281 85L181 131Q169 138 151 132L28 94Q14 89 26 81Z" fill="url(#bread)" stroke="#fce0aa" stroke-width="3"/>
 ${specks([[75,80,3],[116,67,3],[132,88,4],[174,44,3.6],[148,51,2],[219,69,3],[170,98,3.5],[261,75,2.5],[100,99,2],[196,80,2.5],[152,116,2],[221,52,2]],'#f3cd90')}
 ${specks([[36,124,3],[49,128,2],[134,154,3],[252,130,2.5],[273,120,3.3]],'#f6c482')}`;
 }break;
 case 'cheese':
 art=`<path d="${cheeseFace}" transform="translate(0 11)" fill="#f2a63b" stroke="#cf8734" stroke-width="4"/>
 <path d="${cheeseFace}" fill="url(#cheddar)" stroke="#d59236" stroke-width="4"/>
 <path d="M17 86L164 139L206 120M245 103L296 80" stroke="#fff0a8" stroke-width="4"/>
 ${specks([[101,81,14],[154,53,11],[215,77,16],[165,111,12]],'#eaa239')}
 ${specks([[101,83,14],[154,55,11],[215,79,16],[165,113,12]],'#f4b745')}`;
 if(dock)art=`<g transform="translate(29 -12) scale(.82 1.24)">${art}</g>`;
 break;
 case 'tomato':
 art=`<path d="M23 84V101A137 65 0 0 0 297 101V84Z" fill="#df5640" stroke="#b34733" stroke-width="4"/>
 <ellipse cx="160" cy="83" rx="137" ry="66" fill="url(#tom)" stroke="#bd4a34" stroke-width="4"/>
 <ellipse cx="160" cy="83" rx="121" ry="54" stroke="#ffad84" stroke-width="4" fill="#e8513b"/>
 <g transform="translate(160 83) scale(1 .46)">
 ${[0,72,144,216,288].map(a=>`<g transform="rotate(${a})"><path d="M-9 -25Q-11 -56 -19 -110Q0 -123 16 -110Q11 -55 12 -24" fill="#ff976f"/><g fill="#ffd082"><ellipse cx="40" cy="-77" rx="5" ry="10" transform="rotate(15 40 -77)"/><ellipse cx="57" cy="-55" rx="5" ry="10" transform="rotate(45 57 -55)"/><ellipse cx="76" cy="-40" rx="5" ry="10" transform="rotate(62 76 -40)"/></g></g>`).join('')}
 <path fill="#ffa47b" d="M-17 -47Q0 -73 18 -46T51 -9Q76 10 39 25T0 53Q-15 57 -29 32T-56 -2Q-65 -19 -44 -24Z"/></g>
 <path d="M49 61Q69 43 106 36" stroke="#ffd1ae" stroke-width="6"/>`;
 if(dock)art=`<g transform="translate(44 -10) scale(.72 1.1)">${art}</g>`;
 break;
 case 'lettuce':{
 const edge="M30 98C-5 79 15 62 40 60Q41 34 74 39Q91 15 119 29Q144 3 166 23Q199 5 218 33Q257 22 265 47C311 44 316 69 296 84C321 103 298 121 273 119Q266 147 236 137Q217 160 186 147Q159 169 131 149Q93 160 84 136Q47 143 48 124Q5 124 30 98Z";
 art=`<path d="${edge}" transform="translate(0 7)" fill="#7cab57" stroke="#66924a" stroke-width="4"/><path d="${edge}" fill="url(#leaf)" stroke="#689a4f" stroke-width="4"/>
 <path d="M41 112Q135 77 266 65M106 91L97 55M152 82L162 46M209 72L227 49M105 91L142 127M171 80L203 114M219 71L256 93" stroke="#d9efa5" stroke-width="6"/>
 <path d="M45 69Q45 48 74 50M175 30Q196 21 210 42" stroke="#d5ec97" stroke-width="5"/>`;
 if(dock)art=`<g transform="translate(1 22) rotate(-18 160 90) scale(.96 .82)"><path d="M35 143L51 107C24 86 38 62 63 57Q55 30 96 31Q103 1 143 13Q171 -8 197 15Q237 8 240 38Q279 48 260 82Q275 112 235 117Q223 154 179 140Q149 164 122 142Q94 126 43 157Z" fill="url(#leaf)" stroke="#628b44" stroke-width="6"/><path d="M46 146Q131 89 223 45M97 113L86 66M137 91L146 46M102 110L164 114M165 77L223 84" stroke="#daefa5" stroke-width="7"/></g>`;
 break;}
 case 'ham':
 art=`<ellipse cx="160" cy="98" rx="140" ry="67" fill="#de8177" stroke="#b26254" stroke-width="4"/>
 <ellipse cx="160" cy="86" rx="140" ry="67" fill="#ffdbbf" stroke="#bd7261" stroke-width="4"/>
 <ellipse cx="160" cy="86" rx="129" ry="57" fill="url(#pink)"/>
 <path d="M94 35Q93 69 155 74T233 132M120 69Q81 75 69 122" stroke="#ffdbca" stroke-width="8"/>
 <path d="M45 76Q56 60 78 55M175 39Q216 41 236 56" stroke="#ffe7d4" stroke-width="7"/>`;
 if(dock)art=`<g transform="translate(29 29) scale(.82 .68) rotate(-29 160 90)">${art}</g>`;
 break;
 case 'egg':{
 const edge="M53 49C103 46 100 14 152 14C205 14 206 42 250 43C308 45 332 113 259 122C217 129 217 155 162 155C114 155 110 126 56 124C-6 120 1 55 53 49Z";
 art=`<path d="${edge}" transform="translate(0 9)" fill="#f3dcba" stroke="#bd976e" stroke-width="4"/>
 <path d="${edge}" fill="url(#white)" stroke="#c7a27d" stroke-width="4"/>
 <ellipse cx="158" cy="87" rx="68" ry="35" fill="#f7e2c3"/>
 <ellipse cx="158" cy="78" rx="64" ry="36" fill="#ffb62a" stroke="#e6952c" stroke-width="4"/>
 <ellipse cx="158" cy="73" rx="59" ry="30" fill="#ffca41"/>
 <path d="M113 71Q120 57 143 55" stroke="#fff0a6" stroke-width="9"/><circle cx="154" cy="55" r="4" fill="#fff4be"/>`;
 if(dock)art=`<g transform="translate(29 0) scale(.82 1.05)">${art}</g>`;break;}
 default:throw Error('未知食材');
 }
 return svg(art,view);
}

// Keep large touch targets on tablets and reflow the dock on narrow phones.
function resize(){
 const w=innerWidth,h=innerHeight,portrait=w/h<1.03;
 const width=portrait?820:1600;
 const height=Math.max(portrait?1140:900, Math.min(portrait?1850:1210,width*h/w));
 const scale=Math.min(w/width,h/height);
 const board=$('board');
 board.classList.toggle('portrait',portrait);
 board.style.height=height+'px';
 board.style.transform='translate(-50%,-50%) scale('+scale+')';
 board.classList.toggle('tall',portrait && height>=1410);
 board.style.setProperty('--zoom',portrait?(height>=1410 ? .93 : .84):Math.min(1.21,(height-383)/517));
 board.style.setProperty('--catScale',portrait ? (height>=1410 ? Math.min(1.17,(height-1208)/438) : Math.min(.57,(height-912)/438)) : Math.min(1.21,(height-420)/480));
}
resize();
window.addEventListener('resize',resize);

// Short synthesized effects. The game remains playable with muted or unavailable audio.
let context=null,master=null,enabled=true,audioError='',unlockBound=false;
function unlock(){
 try{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   if(!context){
     context=new AC();
     master=context.createGain();
     master.gain.value=enabled ? .42 : 0;
     master.connect(context.destination);
   }
   if(context.state!=='running'){
     const pending=context.resume();
     if(pending)pending.catch(e=>audioError=String(e));
   }
 }catch(e){audioError=String(e);}
}
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('keydown',unlock,true);
unlockBound=true;
function note(freq,end,len,amp,delay=0,shape='sine',bend=0){
 if(!context||!master||!enabled)return;
 try{
   const t=context.currentTime+delay,o=context.createOscillator(),g=context.createGain();
   o.type=shape;o.frequency.setValueAtTime(freq,t);
   if(bend)o.frequency.exponentialRampToValueAtTime(bend,t+len*.34);
   o.frequency.exponentialRampToValueAtTime(end,t+len);
   g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(amp,t+.013);
   if(bend)g.gain.linearRampToValueAtTime(amp*.62,t+len*.63);
   g.gain.exponentialRampToValueAtTime(.0001,t+len);
   if(shape==='triangle'){
     const f=context.createBiquadFilter();
     f.type='lowpass';f.frequency.value=1590;
     o.connect(f);f.connect(g);
   }else o.connect(g);
   g.connect(master);o.start(t);o.stop(t+len+.02);
 }catch(e){audioError=String(e);}
}
function effect(what){
 switch(what){
  case 'land':note(570,180,.19,.46,.045);note(185,104,.13,.32,.155);note(690,495,.07,.09,.16);break;
  case 'knock':note(245,191,.17,.35);note(419,342,.085,.12);break;
  case 'tink':note(815,788,.25,.21);note(1240,1200,.16,.095);break;
  case 'hat':note(560,872,.16,.27);note(750,1050,.18,.22,.11);break;
  case 'pop':note(286,592,.19,.24);break;
  case 'win':
   note(510,405,.5,.33,.17,'triangle',917);
   note(1010,810,.44,.055,.2,'sine',1760);
   [523.25,659.25,784,987.77,1046.5].forEach((hz,i)=>{
    note(hz,hz,.4,.27,.7+i*.107);
    note(hz*2,hz*2,.12,.046,.7+i*.107);
   });break;
 }
}
$('sound').onclick=()=>{
 enabled=!enabled;
 $('sound').setAttribute('aria-pressed',String(enabled));
 if(master)master.gain.setTargetAtTime(enabled ? .42 : 0,context.currentTime,.012);
 if(enabled)effect('tink');
};
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('selectstart',e=>e.preventDefault());

// Orders are stored in the same sequence in which the player builds them.
const randomIndex=n=>Math.floor(Math.random()*n);
function generate(mode){
 const cfg=levels[mode],pool=types.slice(1),middle=[];
 for(let i=0;i<cfg.fillings;i++)middle.push(pool.splice(randomIndex(pool.length),1)[0]);
 if(cfg.repeat && Math.random()<cfg.repeat){
   const [a,b]=[[0,2],[1,3],[0,3]][randomIndex(3)];
   middle[b]=middle[a];
 }
 return ['toast',...middle,'toast'];
}
function fresh(mode,last){
 const recipe=generate(mode);
 if(recipe.join()===last.join())recipe.reverse();
 return recipe;
}
function validRecipe(order,mode){
 const middle=order.slice(1,-1);
 return order.length===levels[mode].fillings+2&&order[0]==='toast'&&order[order.length-1]==='toast'&&
 middle.every((type,i)=>types.slice(1).includes(type)&&type!==middle[i-1])&&
 new Set(middle).size>=middle.length-(levels[mode].repeat?1:0);
}
const transitions={
 READY:['STACKING','NEXT_ROUND'],STACKING:['STACKING','WIN','NEXT_ROUND'],
 WIN:['NEXT_ROUND'],NEXT_ROUND:['READY']
};
const KEYS=['easy','normal','hard'],LABELS=['簡單','普通','困難'],store=window.KPBStorage?.('kitten-sandwich-stack');
let state='NEXT_ROUND',difficulty=Math.max(0,KEYS.indexOf(store?.get('diff'))),currentOrder=[],currentLayerIndex=0,wrongAttempts=0;
let timer,catTimer,burstTimer;
const cards={},diffBtn=$('diff');
function paintDiff(){
 const label=LABELS[difficulty];
 diffBtn.textContent=label;diffBtn.setAttribute('aria-label','目前難度'+label+'，點一下選擇難度');
 if(window.KPBDiffPicker)KPBDiffPicker.refresh()
}
function setDiff(key){
 const i=KEYS.indexOf(key);if(i<0||i===difficulty)return;
 difficulty=i;store?.set('diff',key);round();effect('pop');paintDiff()
}
const stack=$('stack'),ticket=$('order'),cat=$('mascot'),ghost=$('ghost');
const tick=svg('<circle cx="20" cy="20" r="19" fill="#85bc70" stroke="#fffcf1" stroke-width="2"/><path d="M11 20L17 26L29 14" stroke="white" stroke-width="5"/>','0 0 40 40');
function move(to){
 if(!transitions[state].includes(to))throw Error('無效的遊戲狀態');
 state=to;$('board').dataset.state=state;
}
function animate(el,name,seconds,delay=0){
 el.style.animation='none';
 void el.getBoundingClientRect();
 el.style.animation=name+' '+seconds+'s '+delay+'s ease-in-out';
 el.onanimationend=e=>{if(e.target===el){el.style.removeProperty('animation');el.onanimationend=null}};
}
function react(kind){
 clearTimeout(catTimer);
 cat.className='';void cat.offsetWidth;cat.className=kind;
 if(kind!=='party')catTimer=setTimeout(()=>cat.className='',kind==='ok'?630:830);
}
function showGhost(){
 const bottom=currentLayerIndex===0;
 const path=bottom?toastFace:'M12 83Q10 77 22 72L148 22Q160 17 174 22L298 67Q315 73 302 82L176 139Q164 145 148 140L23 98Q9 93 12 83Z';
 const guide=bottom?'<path d="M13 93V122Q16 130 26 133L149 173Q170 179 187 170L288 123Q301 117 301 104V78" stroke="#d09a5e" fill="#ffdf9e" fill-opacity=".58" stroke-dasharray="8 9" stroke-width="4"/>':'<path d="M13 86V121M305 78V107M163 144V164" stroke="#dca76d" stroke-width="4" stroke-dasharray="6 7"/>';
 const shine=svg('<use href="#spark"/>','0 0 40 46');
 ghost.innerHTML='<i class="glimmer">'+shine+'</i><i class="glimmer">'+shine+'</i><i class="glimmer">'+shine+'</i>'+
   svg(guide+'<path d="'+path+'" stroke="'+(bottom?'#cf9050':'#d7a575')+'" stroke-dasharray="8 9" stroke-width="4" fill="'+(bottom?'#ffefc8':'#fffdfa')+'" fill-opacity="'+(bottom?'.85':'.55')+'"/>'+
   (bottom?specks([[92,84,4],[127,58,3],[152,100,4],[196,69,4],[213,86,3],[153,42,3],[243,62,3]],'#efd09e'):''));
 ghost.hidden=false;
 ghost.style.bottom=(bottom?100:65+(stack.offsetHeight-194)+(currentLayerIndex===1?85:70))+'px';
}
function highlight(){
 Array.from(ticket.children).forEach((row,i)=>{
    const active=i===currentLayerIndex;
    row.classList.toggle('current',active);
    row.classList.remove('help');
    row.setAttribute('aria-current',active?'step':'false');
    row.setAttribute('aria-label',labels[currentOrder[i]]+(active?'，現在放這個':i<currentLayerIndex?'，完成':''));
    if(i<currentLayerIndex&&!row.querySelector('.tick')){
      const mark=document.createElement('span');mark.className='tick';mark.innerHTML=tick;row.append(mark);
    }
 });
 for(const card of Object.values(cards))card.classList.remove('help');
 if(state==='WIN')ghost.hidden=true;else showGhost();
}
function round(reset=false){
 clearTimeout(timer);clearTimeout(catTimer);clearTimeout(burstTimer);cancelHold();
 if(state!=='NEXT_ROUND')move('NEXT_ROUND');
 if(!reset)currentOrder=fresh(difficulty,currentOrder);
 wrongAttempts=currentLayerIndex=0;
 stack.replaceChildren();stack.className='';stack.style.animation='';cat.className='';
 stack.removeAttribute('tabindex');stack.removeAttribute('role');stack.removeAttribute('aria-label');
 $('party').replaceChildren();$('burst').replaceChildren();
 paintDiff();
 ticket.innerHTML=currentOrder.map(t=>'<li data-type="'+t+'"><span class="mini">'+getIngredientSVG(t,'ticket')+'</span></li>').join('');
 $('prompt').textContent='照著左邊點餐單，把三明治疊起來吧！';
 move('READY');highlight();
 if(reset)animate(ticket,'pop',.32);
}
function take(type){
 if(state==='WIN'){round();return}
 const expected=currentOrder[currentLayerIndex];
 if(type!==expected){
   wrongAttempts++;
   effect('knock');react('curious');animate(cards[type],'shake',.34);
   $('prompt').textContent='哎呀，看一看左邊點餐單的下一個喔！';
   if(wrongAttempts>=config.hintAfter){
     ticket.children[currentLayerIndex].classList.add('help');
     cards[expected].classList.add('help');
     $('prompt').textContent='喵～試試看放上'+labels[expected]+'吧！';
   }
   return;
 }
 const el=document.createElement('div');
 el.className='layer'+(currentLayerIndex===1?' afterToast':type==='toast'&&currentLayerIndex?' topper':'');
 el.innerHTML=getIngredientSVG(type,'stack');
 el.style.animation='drop .39s ease-out';
 stack.append(el);effect('land');
 currentLayerIndex++;wrongAttempts=0;
 if(currentLayerIndex===currentOrder.length){
    move('WIN');
    stack.className='done';stack.tabIndex=0;
    stack.setAttribute('role','button');stack.setAttribute('aria-label','拍拍完成的三明治');
    $('prompt').textContent='喵嗚！美味三明治完成囉！';
    animate(stack,'jelly',.64,.17);react('party');effect('win');
    burstTimer=setTimeout(celebrate,180);
    timer=setTimeout(()=>round(),config.next);
 }else{
    move('STACKING');react('ok');
    $('prompt').textContent=currentLayerIndex===currentOrder.length-1?'最後再蓋上一片吐司吧！':'好棒！再放下一層喔！';
 }
 highlight();
}
function celebrate(){
 const colors=['#e8a347','#f79277','#92c677','#f7c43b','#f4a4b8','#7ecbc4'];
 const particle=(parent,kind,x,y,color,size)=>{
   const el=document.createElement('i');
   el.innerHTML=svg('<use href="#'+kind+'"/>','0 0 40 46');
   el.style.cssText='color:'+color+';width:'+size+'px;height:'+size+'px;--x:'+x+'px;--y:'+y+'px';
   parent.append(el);return el;
 };
 for(let i=0;i<33;i++){
   const el=particle($('party'),'star',randomIndex(230)-115,$('board').offsetHeight+100,colors[i%colors.length],18+randomIndex(26));
   el.style.left=randomIndex(98)+'%';el.style.top='0';
   el.style.setProperty('--delay',Math.random()*.48+'s');
   el.style.setProperty('--time',(1.45+Math.random()*.55)+'s');
 }
 $('burst').style.bottom=(stack.offsetHeight-23)+'px';
 for(let i=0;i<15;i++){
   const a=i*2*Math.PI/15;
   particle($('burst'),'spark',245*Math.cos(a),157*Math.sin(a),i%2?'#f5b133':'#ffda60',30+randomIndex(26));
 }
}
types.forEach(type=>{
 const card=document.createElement('button');card.className='tile';card.dataset.type=type;
 card.innerHTML=getIngredientSVG(type,'dock')+'<span>'+labels[type]+'</span>';
 card.onclick=()=>take(type);
 cards[type]=card;$('dock').append(card);
});
diffBtn.onclick=()=>{if(window.KPBDiffPicker)KPBDiffPicker.open()};
if(window.KPBDiffPicker)KPBDiffPicker.mount({getDiff:()=>KEYS[difficulty],setDiff});
$('hat').onclick=()=>{animate($('hatArt'),'hop',.57);effect('hat')};
$('plate').onclick=()=>{effect('tink');animate($('plate'),'jelly',.31)};
stack.onclick=()=>{if(state==='WIN'){animate(stack,'jelly',.5);effect('pop')}};
stack.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();stack.click()}};
$('board').addEventListener('click',e=>{
 if(state==='WIN'&&!e.target.closest('button,#stack'))round();
},true);

// The ring has no background stroke. Releasing early clears the entire arc.
const ring=$('progress'),resetButton=$('reset'),circumference=2*Math.PI*55;
ring.setAttribute('stroke-dasharray',circumference+' '+circumference);
let hold=null;
function cancelHold(){
 if(hold){cancelAnimationFrame(hold.frame);clearTimeout(hold.timer)}
 hold=null;
 ring.setAttribute('stroke-dashoffset',circumference);
}
function startHold(id){
 if(hold)return;
 const now=performance.now();
 hold={id};
 function paint(t){
   if(!hold)return;
   const fraction=Math.min(1,Math.max(0,(t-now)/config.hold));
   ring.setAttribute('stroke-dashoffset',circumference*(1-fraction));
   hold.frame=requestAnimationFrame(paint);
 }
 hold.timer=setTimeout(()=>{cancelHold();round(true);effect('pop');animate(resetButton,'jelly',.35)},config.hold);
 hold.frame=requestAnimationFrame(paint);
}
resetButton.onpointerdown=e=>{
 if(hold||e.button!==0)return;
 e.preventDefault();resetButton.setPointerCapture(e.pointerId);startHold(e.pointerId);
};
for(const evt of ['pointerup','pointercancel','lostpointercapture']){
 resetButton.addEventListener(evt,e=>{if(hold&&hold.id===e.pointerId)cancelHold()});
}
resetButton.onpointermove=e=>{
 if(hold&&e.pointerId===hold.id){
   const r=resetButton.getBoundingClientRect();
   if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-12||e.clientY>r.bottom+12)cancelHold();
 }
};
resetButton.onkeydown=e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)startHold('key')}
};
resetButton.onkeyup=e=>{if(hold&&hold.id==='key'&&['Enter',' '].includes(e.key))cancelHold()};
resetButton.onblur=()=>{if(hold&&hold.id==='key')cancelHold()};
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
round();

window.SELF_CHECK=function(){
 const checks=[];
 const check=(name,value,detail)=>checks.push({name,passed:Boolean(value),detail:String(detail)});
 const flow=['READY','STACKING','STACKING','WIN','NEXT_ROUND','READY'];
 const coherent=state==='READY'?currentLayerIndex===0:state==='STACKING'?currentLayerIndex>0&&currentLayerIndex<currentOrder.length:state==='WIN'&&currentLayerIndex===currentOrder.length;
 check('state_machine_valid',flow.slice(1).every((s,i)=>transitions[flow[i]].includes(s))&&coherent&&stack.children.length===currentLayerIndex,state+' '+currentLayerIndex+'/'+currentOrder.length);
 const offset=Number(ring.getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',hold?offset>=0&&offset<=circumference:Math.abs(offset-circumference)<.1,offset+' / '+circumference);
 check('valid_recipe_layers',validRecipe(currentOrder,difficulty)&&levels.every((_,i)=>Array.from({length:60},()=>generate(i)).every(x=>validRecipe(x,i))),currentOrder.map(t=>labels[t]).join('、'));
 const doc=document.documentElement.outerHTML;
 const external=document.querySelector('img[src],script[src],link[href],audio[src],video[src],iframe[src],image[href]');
 check('zero_emoji_and_external_refs',!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u.test(doc)&&!external,'離線單檔與內嵌圖形');
 check('audio_unlock_ready',unlockBound&&!!(window.AudioContext||window.webkitAudioContext)&&!audioError&&(!context||typeof context.resume==='function'),audioError||(context?context.state:'等待首次觸控'));
 return {passed:checks.every(x=>x.passed),checks};
};
