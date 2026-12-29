'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const game=$('#game'),tray=$('#tray'),beach=$('#beach'),turtle=$('#turtle'),crab=$('#crab'),reset=$('#reset'),ring=$('#ring');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const choose=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function svgAdd(el,markup){el.insertAdjacentHTML('beforeend',markup)}
const defs=$('#defs');
$('#twine').setAttribute('d',Array.from({length:80},(_,i)=>'M19 '+(i*10-422)+'l14 -10').join(' '));
$('#seaBody').setAttribute('d',$('#shore').getAttribute('d')+'V-1000H-910Z');
$('#sea').setAttribute('d',$('#seaBody').getAttribute('d'));
function stitch(el,pad=10,rad=20){
 const w=el.clientWidth,h=el.clientHeight;
 const old=el.querySelector(':scope > .stitch');if(old)old.remove();
 el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="stitch" viewBox="0 0 '+w+' '+h+'"><rect x="'+pad+'" y="'+pad+'" rx="'+rad+'" width="'+(w-pad*2)+'" height="'+(h-pad*2)+'"/></svg>');
}
function grad(id,colors,radial=false){
 const g=radial?'radialGradient':'linearGradient';
 svgAdd(defs,'<'+g+' id="'+id+'" '+(radial?'cx=".42" cy=".28" r=".78"':'x1=".25" x2=".58" y2="1"')+'>'+colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</'+g+'>');
}
grad('star',['#fff2a4','#ffd064','#eba24a'],true);
grad('pearl',['#fffada','#ffde80','#d7943f'],true);
grad('pink',['#ffd4bc','#fa9b86','#d56a61']);
grad('purple',['#efe2fd','#c1a2de','#9066b1']);
grad('lip',['#9463ad','#ebcff7','#fff0fa']);
grad('inside',['#614279','#9265a4','#d7b1e6']);
grad('green',['#d5efac','#96d7ab','#55ac91']);
grad('heart',['#ffd9e2','#f899b7','#e16e95']);
grad('orange',['#ffe1ab','#ffc17a','#e58d51'],true);
function ridges(paths,deep,light){
 return paths.map(d=>'<path d="'+d+'" fill="none" stroke="'+deep+'" opacity=".23" stroke-width="6"/><path d="'+d+'" fill="none" stroke="'+light+'" opacity=".69" transform="translate(-2.7 -.5)" stroke-width="3.3"/><path d="'+d+'" fill="none" opacity=".61" stroke="'+deep+'" stroke-width="1.5"/>').join('')
}
const shapes={
starfish:{name:'海星',ink:'#b16c2e',color:'star',
d:'M52 16Q60 -1 68 16L77 38Q78 41 83 41L104 42Q122 43 109 56L90 72Q87 74 89 80L94 100Q97 118 81 108L64 96Q60 93 56 96L39 108Q23 118 26 100L31 79Q32 74 29 72L11 56Q-2 43 16 42L39 41Q43 41 44 37Z',
art:'<path d="M14 50Q13 47 24 47L40 46Q47 47 51 35L58 18M33 99L38 80M82 47L102 48" fill="none" stroke="#fff5ba" stroke-width="3"/>'+
 Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+' 60 63)"><circle cx="60" cy="44" r="4.3"/><circle cx="60" cy="32" r="3.2"/><circle cx="60" cy="22" r="2.3"/><circle cx="68" cy="52" r="2"/></g>').join('')+'<circle cx="60" cy="63" r="5"/>',dot:true},
scallop:{name:'扇貝',ink:'#ad5145',color:'pink',
d:'M60 109Q54 109 51 106L34 107Q23 108 27 91C11 81 1 67 13 49Q12 33 28 29Q33 13 48 17Q60 5 73 17Q90 14 93 29Q109 33 108 49Q121 71 93 91Q97 108 86 107L69 106Q65 109 60 109Z',
art:'<path d="M27 91L52 106M93 91L68 106" fill="none" stroke="#b3554a" stroke-width="2"/>'+
ridges(['M14 50Q21 71 49 93','M29 30Q34 54 53 91','M48 18L57 88','M73 18L63 88','M93 30Q83 60 68 91','M107 50Q96 75 72 93'],'#bf5e56','#ffe9d5')+
'<path d="M21 44Q21 40 25 38M36 28L39 24M55 23Q57 19 61 19M78 25L81 27M16 60L16 63" stroke="#fff3e7" stroke-width="3.5" fill="none"/>'},
conch:{name:'螺殼',ink:'#79508e',color:'purple',
d:'M12 101C31 81 14 63 34 43Q41 35 50 34Q54 24 67 23Q71 15 82 16C89 7 110 0 108 14Q108 25 102 32Q106 39 99 47Q101 57 93 66C97 88 76 107 55 105Q39 102 24 110Q5 118 12 101Z',
art:'<path d="M82 16Q97 19 102 32M67 23Q89 24 99 47M50 34Q81 31 93 66" fill="none" stroke="#7d518f" stroke-width="2.1"/><path d="M88 15L93 12M77 21L81 21M60 30Q67 27 72 30M30 62Q35 46 49 43M54 42L60 43" stroke="#fff6fa" stroke-width="4" opacity=".82" fill="none"/><path d="M14 105C45 91 35 62 67 60Q84 58 89 54Q102 104 54 104Q39 102 24 110Q11 114 14 105Z" fill="url(#lip)" stroke="#885d9c" stroke-width="1.2"/><path d="M24 104C50 91 40 69 67 66Q80 65 85 62Q89 98 55 98Q42 97 24 104Z" fill="url(#inside)" stroke="#794f88" stroke-width="1.5"/><path d="M39 89Q47 65 63 64L78 62" stroke="#fff3fb" fill="none" stroke-width="2"/>'},
clam:{name:'圓蛤',ink:'#438470',color:'green',
d:'M20 88Q3 83 7 63C12 35 33 18 60 18S110 37 113 65Q116 81 99 89L95 94Q88 101 77 98Q69 105 59 100Q48 105 40 98Q27 101 20 88Z',
art:ridges(['M26 86Q22 60 44 28','M42 96Q33 62 53 26','M59 98Q50 66 61 26','M77 97Q76 48 68 27','M94 86Q97 56 77 28'],'#488f73','#e4f7c4')+
'<path d="M16 72Q23 77 30 76Q40 85 48 82Q59 89 70 82Q83 85 89 76Q99 77 104 71" stroke="#e4f6c5" stroke-width="4" opacity=".68" fill="none"/><path d="M22 50Q30 31 45 26M51 24L56 23" stroke="#fffbe1" stroke-width="4.5" opacity=".85" fill="none"/>'},
heart_clam:{name:'愛心蛤',ink:'#b64d78',color:'heart',
d:'M60 32C38 0 1 23 11 56C17 75 43 95 56 104Q60 106 64 104C77 95 103 75 109 56C119 23 82 0 60 32Z',
art:ridges(['M20 48Q31 74 56 93','M34 31Q37 62 58 94','M60 33V94','M86 31Q83 62 62 94','M100 48Q90 74 64 93'],'#c4577d','#ffe6e6')+
'<path d="M18 43Q18 33 27 29M33 26L38 25M69 33Q73 27 82 26" stroke="#fff7e8" stroke-width="4" fill="none"/>'},
spiral:{name:'螺旋海螺',ink:'#ad5d33',color:'orange',
d:'M30 98C10 85 4 61 14 39C31 2 84 0 100 39Q109 57 99 76L112 94Q116 104 105 104L78 102Q54 116 30 98Z',
art:'<path d="M99 75Q84 109 53 102C24 96 14 64 29 44C42 25 74 29 79 54Q83 76 62 80Q46 83 44 65Q44 52 55 52Q64 52 61 62" fill="none" stroke="#be682f" stroke-width="5"/><path d="M100 79Q87 106 58 106M23 75C15 51 32 27 52 29M72 79Q83 71 82 57M42 60Q41 79 56 82" fill="none" stroke="#ffe3a0" stroke-width="3.5"/><path d="M21 42Q30 23 46 21M52 20L57 20M36 47Q44 38 55 39" stroke="#fff5d7" stroke-width="4" fill="none"/>'}
};
function getShellSVG(shapeId,isSilhouette=false){
 const s=shapes[shapeId],path='<path d="'+s.d+'" ';
 return '<svg class="art" aria-hidden="true" viewBox="0 0 120 120">'+(isSilhouette?
 path+'fill="#efdab8" stroke="#bd9873" stroke-width="3.1" stroke-dasharray="5 6"/>':
 path+'fill="#fff9e9" stroke="#fff9e9" stroke-width="12"/>'+path+'fill="url(#'+s.color+')" stroke="'+s.ink+'" stroke-width="2.7"/><g '+(s.dot?'fill="url(#pearl)" stroke="#d39644" stroke-width=".6"':'')+'>'+s.art+'</g>')+'</svg>'
}
const check='<svg class="mark" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="#78b669" stroke="#fff9e8" stroke-width="4"/><path d="M12 22L19 29L32 15" stroke="#fffbee" stroke-width="5" fill="none"/></svg>';
// 難度參數與橫向沙灘座標
const options=[
 {count:4,angles:[0],size:211,points:[[642,618],[873,493],[1101,636],[1320,484]]},
 {count:5,angles:[-12,12],size:182,points:[[627,492],[969,484],[1283,482],[786,672],[1122,667]]},
 {count:6,angles:[-25,-15,15,25],size:171,points:[[659,483],[985,486],[1291,477],[584,671],[879,659],[1176,672]]}
];
const starter='點一點貝殼，放進一樣形狀的沙坑吧！';
const states={READY:['SORTING','NEXT_ROUND'],SORTING:['WIN','NEXT_ROUND'],WIN:['NEXT_ROUND'],NEXT_ROUND:['READY']};
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('turtle-shell-sort');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const plaque=$('#diffPlaque');plaque.textContent=DIFF_NAMES[mode];plaque.setAttribute('aria-label','目前難度'+DIFF_NAMES[mode]+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
let transitionOK=true,state='NEXT_ROUND',mode=readDiff(),wrongAttempts=0,round=0,items=[],nextTimer,hintTimer,launchTimer;
function setState(s){if(!states[state].includes(s))transitionOK=false;state=s;game.dataset.state=s}
let W=1600,H=900,scale=1,tall=false,lastSize='';
function point(event){const r=game.getBoundingClientRect();return [(event.clientX-r.left)/scale,(event.clientY-r.top)/scale]}
function center(el){const r=el.getBoundingClientRect(),g=game.getBoundingClientRect();return [(r.left+r.width/2-g.left)/scale,(r.top+r.height/2-g.top)/scale]}
function place(it){
 let o=options[mode],p=o.points[it.index],size=o.size;
 let x=p[0],y=p[1]+(H-900)*(p[1]<550?.37:.63);
 if(!tall)size+=Math.min(34,(H-900)*.11);
 if(tall){
 const cols=mode===0?2:3,row=Math.floor(it.index/cols),n=Math.min(cols,o.count-row*cols);
 x=500+((it.index%cols)-(n-1)/2)*(cols===2?402:304);
 let free=H-1070;
 size=Math.min(cols===2?301:247,free*.428);
 y=600+free*(row?.756:.254)+(it.index%2?-.045:.045)*size;
 }
 it.x=x;it.y=y;it.size=size;
 Object.assign(it.piece.style,{width:size+'px',height:size+'px',left:x-size/2+'px',top:y-size/2+'px'})
}
function layout(){
 let w=innerWidth,h=innerHeight;
 tall=w/h<1.07; W=tall?1000:1600;
 H=tall?Math.min(2110,Math.max(1490,W*h/w)):Math.max(900,Math.min(1350,W*h/w));
 scale=Math.min(w/W,h/H);
 game.classList.toggle('tall',tall);
 Object.assign(game.style,{width:W+'px',height:H+'px',left:(w-W*scale)/2+'px',top:(h-H*scale)/2+'px',transform:'scale('+scale+')'});
 const extX=(w/scale-W)/2+4,extY=(h/scale-H)/2+4;
 for(const el of [$('#base'),$('#grain')]){
 el.setAttribute('width',W+2*extX);el.setAttribute('height',H+2*extY);
 if(el.id==='grain'){el.style.left=-extX+'px';el.style.top=-extY+'px'}
 else {el.setAttribute('x',-extX);el.setAttribute('y',-extY)}
 }
 $('#scene').setAttribute('transform',tall?'scale(.8 1.33)':'scale(1 '+(1+(H-900)/920)+')');
 if(tall)$('#turtle').style.width=Math.min(470,345+(H-1490)*.35)+'px';
 else $('#turtle').style.width='';
 stitch($('#title'),10,18);stitch($('#board'),11,20);
 stitch($('#sound'),6,60);stitch($('.face'),6,70);
 stitch($('#diffPlaque'),6,51);paintDiff();
 stitch($('#prompt'),7,50);
 items.forEach(it=>{place(it);stitch(it.slot,2,19)});
 if(lastSize!==W+'/'+H){scatter();lastSize=W+'/'+H}
}
function scatter(){
 let seed=1451;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 let dots='',foam='';
 for(let i=0;i<160;i++){
 const x=rnd()*(W+580)-290,y=rnd()*(H+100);
 if(y<(tall?796:575*(1+(H-900)/920))-x*.22)continue;
 const s=rnd()*4+1;
 dots+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+s*1.34+'" ry="'+s*.78+'" fill="'+(i%2?'#cb9052':'#d5ae68')+'" opacity="'+(.14+rnd()*.31)+'"/>';
 if(i%12===0)dots+='<path transform="translate('+x+' '+y+')" d="M-14 1Q-2 -16 13 -2Q18 3 8 4Q-14 7 -14 1Z" fill="#ebca92" stroke="#d7ab74" stroke-width="2.5" opacity=".72"/>'
 }
 const edge=$('#shore'),len=edge.getTotalLength();
 for(let i=0;i<270;i++){
 const p=edge.getPointAtLength(rnd()*len),s=rnd()*8+1;
 foam+='<ellipse cx="'+p.x+'" cy="'+(p.y-rnd()*82)+'" rx="'+s*1.6+'" ry="'+s+'" fill="#fffef3" opacity="'+(.14+rnd()*.45)+'"/>'
 }
 $('#specks').innerHTML=dots;$('#foam').innerHTML=foam;
}
function say(msg){$('#prompt span').textContent=msg;stitch($('#prompt'),7,50)}
function animate(el,frames,time=400,delay=0){
 if(reduced.matches||!el.animate)return;
 return el.animate(frames,{duration:time,delay,easing:'ease-in-out',fill:delay?'backwards':'none'})
}
function repeatClass(el,cls,ms){
 clearTimeout(el[cls+'Timer']);el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
 el[cls+'Timer']=setTimeout(()=>el.classList.remove(cls),ms)
}
// 所有聲音都由使用者第一次觸碰後的音訊環境合成
let ctx,bus,soundOn=true,audioError=false,unlockBound=false;
function unlock(){
 try{
 if(!ctx){
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
 ctx=new Audio();bus=ctx.createGain();bus.gain.value=soundOn?.32:0;bus.connect(ctx.destination);
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 }catch(e){audioError=true}
}
document.addEventListener('pointerdown',unlock,{capture:true});unlockBound=true;
document.addEventListener('keydown',unlock,{capture:true});
function tone(freq,dur=.34,delay=0,vol=.28,end=0){
 if(!soundOn||!ctx||!bus)return;
 const t=ctx.currentTime+delay;
 for(let i=0;i<2;i++){
 const o=ctx.createOscillator(),g=ctx.createGain(),f=i?2.015:1;
 o.frequency.setValueAtTime(freq*f,t);
 if(end)o.frequency.exponentialRampToValueAtTime(end*f,t+dur*.8);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*(i?.21:1),t+.012);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur*(i?.68:1));
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.02)
 }
}
function wash(){
 if(!ctx||!soundOn||!bus)return;
 const n=ctx.createBufferSource(),b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.2),ctx.sampleRate);
 let a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;
 f.type='lowpass';f.frequency.setValueAtTime(1200,t);f.frequency.exponentialRampToValueAtTime(350,t+1.18);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45,t+.25);g.gain.linearRampToValueAtTime(0,t+1.16);
 n.buffer=b;n.connect(f);f.connect(g);g.connect(bus);n.start(t)
}
$('#sound').onclick=()=>{
 soundOn=!soundOn;$('#sound').setAttribute('aria-pressed',String(soundOn));
 if(bus)bus.gain.setTargetAtTime(soundOn?.32:0,ctx.currentTime,.008);
 tone(784)
};
function fx(x,y,size,html,dx,dy,ms,delay=0,spin=0){
 if(reduced.matches||!game.animate||$$('.fx').length>90)return;
 const node=document.createElement('div');node.className='fx';node.innerHTML=html;
 Object.assign(node.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px'});
 game.append(node);
 const a=node.animate([{transform:'scale(.3)',opacity:0},{offset:.18,opacity:.98},{offset:.76,opacity:.9},{transform:'translate('+dx+'px,'+dy+'px) rotate('+spin+'deg) scale(1.15)',opacity:0}],{duration:ms,fill:'both',delay,easing:'ease-out'});
 a.onfinish=()=>node.remove()
}
function stars(x,y,r){
 for(let i=0;i<8;i++){
 const a=i*Math.PI/4+.17;
 fx(x+Math.cos(a)*r*.48,y+Math.sin(a)*r*.48,choose([19,27,32]),'<svg viewBox="-12 -12 24 24"><use href="#glint"/></svg>',Math.cos(a)*r*.83,Math.sin(a)*r*.83,525,i*13,50)
 }
}
function bubbles(x,y,n,range){
 for(let i=0;i<n;i++){
 let color=choose(['#96def4','#f8b8c8','#ffe79b','#b7eacc','#c8baf7']);
 fx(x+(Math.random()-.5)*range,y+Math.random()*42,20+Math.random()*48,'<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="'+color+'" fill-opacity=".62" stroke="#fffdf2" stroke-width="3"/><path d="M12 25Q14 16 24 12M42 46L45 43" stroke="white" stroke-width="5" fill="none"/></svg>',Math.random()*180-90,-170-Math.random()*350,1200+Math.random()*700,i*28)
 }
}
$('#sea').addEventListener('pointerdown',e=>{
 const [x,y]=point(e);wash();
 fx(x,y,104,'<svg viewBox="0 0 100 100"><path d="M1 75Q20 77 32 39C44 5 95 22 79 50C77 28 49 36 63 58Q74 76 97 72Q54 96 1 75Z" stroke="#fafff4" stroke-width="6" fill="#9fe1e3"/></svg>',6,-70,820);
 for(let i=0;i<8;i++)fx(x,y,9+Math.random()*15,'<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="#fffef4"/></svg>',Math.random()*148-74,-50-Math.random()*110,680)
});
turtle.onclick=()=>{
 repeatClass(turtle,'tuck',900);tone(380,.22,0,.27,790);tone(620,.2,.49,.22,1047);
 const [x,y]=center(turtle);bubbles(x+78,y-66,4,95)
};
crab.onclick=()=>{repeatClass(crab,'wave',1610);tone(523,.22);tone(784,.26,.125)};
function clearHints(){clearTimeout(hintTimer);$$('.hint').forEach(e=>e.classList.remove('hint'))}
function hint(it){
 clearHints();if(!it||it.status!=='available')return;
 it.slot.classList.add('hint');it.piece.classList.add('hint');
 hintTimer=setTimeout(clearHints,5400)
}
function wrong(it,target){
 wrongAttempts++;tone(205,.16,0,.33,128);
 animate(target,[0,-7,7,-5,4,0].map(x=>({transform:'translateX('+x+'px)'})),385);
 say('再找找看，哪個沙坑還空著呢？');
 if(wrongAttempts>=2)hint(it.status==='available'?it:items.find(t=>t.status==='available'))
}
function roundStart(fresh=true){
 clearTimeout(nextTimer);clearTimeout(launchTimer);clearHints();cancelHold();cancelDrag();
 if(state!=='NEXT_ROUND')setState('NEXT_ROUND');
 round++;wrongAttempts=0;turtle.classList.remove('cheer','win','tuck');crab.classList.remove('wave');
 $$('.fx').forEach(e=>e.remove());
 const config=options[mode];
 const ids=Object.keys(shapes).slice(0,config.count);
 const targets=fresh?shuffle(ids):items.map(t=>t.id);
 const sources=fresh?shuffle(ids):items.map(t=>t.id);
 if(fresh&&targets.join()===sources.join())sources.push(sources.shift());
 const previous=items;
 tray.replaceChildren();beach.replaceChildren();
 $('#board').classList.toggle('wide',mode!==0);
 items=targets.map((id,i)=>{
 const slot=document.createElement('button'),piece=document.createElement('button');
 const a=fresh?choose(config.angles):previous[i].a;
 const b=fresh?choose(config.angles.filter(v=>config.count!==6||v!==a)):previous[i].b;
 const it={id,a,b,slot,piece,index:fresh?sources.indexOf(id):previous[i].index,status:'available'};
 slot.className='slot';slot.dataset.shape=piece.dataset.shape=id;
 slot.setAttribute('aria-label',shapes[id].name+'沙坑，點一下提示');
 slot.style.setProperty('--angle',a+'deg');
 it.factor=mode===0?.88:id==='conch'?.73:.83;
 slot.innerHTML='<span class="icon">'+getShellSVG(id,true)+'</span>';
 slot.querySelector('.icon').style.inset=(1-it.factor)*50+'%';
 slot.onclick=()=>{if(it.status==='filled')wrong(it,slot);else if(it.status==='available'){hint(it);tone(659,.22);say('找找看，哪一顆和它一樣呢？')}};
 tray.append(slot);
 piece.className='piece';piece.setAttribute('aria-label',shapes[id].name);
 piece.style.setProperty('--angle',b+'deg');
 piece.innerHTML='<span class="icon">'+getShellSVG(id)+'</span>';
 piece.onpointerdown=e=>beginDrag(e,it);
 piece.onclick=e=>{if(e.detail===0&&it.status==='available')launch(it)};
 beach.append(piece);return it
 });
 setState('READY');say(starter);layout();
 items.forEach(it=>animate(it.piece,[{transform:'scale(.75) translateY(12px)',opacity:0},{transform:'scale(1.04)',opacity:1},{transform:'scale(1)'}],360,it.index*42))
}
function launch(it,dx=0,dy=0){
 if(it.status!=='available'||state==='WIN')return;
 clearHints();wrongAttempts=0;
 if(state==='READY')setState('SORTING');
 const current=round;it.status='flying';it.piece.classList.add('flying');it.piece.tabIndex=-1;
 tone(520,.13,0,.12,790);
 const start=performance.now(),duration=reduced.matches?30:dx||dy?305:590;
 function frame(now){
 if(current!==round)return;
 const t=Math.max(0,Math.min(1,(now-start)/duration)),u=t*t*(3-2*t);
 const [x,y]=center(it.slot);
 const arc=(dx||dy?33:Math.min(132,(it.y-y)*.4))*4*u*(1-u);
 const left=dx*(1-u)+(x-it.x)*u,top=dy*(1-u)+(y-it.y)*u-arc;
 const z=1+(it.slot.clientWidth*it.factor/it.size-1)*u+.11*Math.sin(Math.PI*u);
 it.piece.style.transform='translate('+left+'px,'+top+'px) rotate('+((it.a-it.b)*u)+'deg) scale('+z+')';
 if(t<1)requestAnimationFrame(frame);else land(it)
 }
 requestAnimationFrame(frame)
}
function land(it){
 it.status='filled';it.piece.remove();
 const s=it.slot;s.classList.add('filled');s.setAttribute('aria-label',shapes[it.id].name+'已排好');
 s.querySelector('.icon').innerHTML=getShellSVG(it.id);svgAdd(s,check);
 animate(s,[{transform:'scale(.91)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],350);
 const [x,y]=center(s);stars(x,y,s.clientWidth*.66);repeatClass(turtle,'cheer',1020);
 const num=items.filter(t=>t.status==='filled').length;
 tone([0,523.25,587.33,659.25,783.99,880,1046.5][num],.62);tone(1046.5,.42,.08,.12);
 if(num===items.length)win();
 else say(num===items.length-1?'只剩一顆囉！':'放對囉！再找下一顆吧！')
}
function win(){
 setState('WIN');clearHints();say('哇！全部貝殼都排好囉！');
 turtle.classList.add('win');repeatClass(crab,'wave',2100);
 clearTimeout(turtle.cheerTimer);
 [523.25,659.25,783.99,987.77,1046.5].forEach((f,i)=>tone(f,.63,.14+i*.119,.29));
 for(let i=0;i<6;i++)tone(310+i*68,.125,.79+i*.16,.13,720+i*119);
 bubbles(...center(turtle),14,240);bubbles(W*.6,H*.84,19,W*.8);
 for(let i=0;i<37;i++){
 const color=choose(['#ff9b8d','#a7d890','#ffcc66','#aa92d7','#68c6d1']);
 fx(Math.random()*W,Math.random()*H*.26,18+Math.random()*14,'<svg viewBox="0 0 22 22"><rect width="9" height="17" rx="4" fill="'+color+'"/></svg>',Math.random()*250-125,H*.8,1760+Math.random()*520,Math.random()*350,Math.random()*690-345)
 }
 nextTimer=setTimeout(()=>roundStart(),2600)
}
let drag=null;
function beginDrag(e,it){
 if(e.button!==0||drag||it.status!=='available'||state==='WIN')return;
 if(e.pointerType==='touch')e.preventDefault();
 const [x,y]=point(e);drag={it,x,y,id:e.pointerId,moved:false};
 it.piece.setPointerCapture(e.pointerId);it.piece.getAnimations().forEach(a=>a.cancel())
}
function dragTarget(x,y){
 return items.find(t=>{let [cx,cy]=center(t.slot);return Math.abs(cx-x)<t.slot.clientWidth/2+8&&Math.abs(cy-y)<t.slot.clientHeight/2+24})
}
function moveDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=point(e),{it}=drag;
 if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<17)return;
 drag.moved=true;it.piece.classList.add('drag');clearHints();
 it.piece.style.transform='translate('+(x-drag.x)+'px,'+(y-drag.y)+'px) scale(1.05)';
 const over=dragTarget(x,y);
 items.forEach(t=>t.slot.classList.toggle('hovering',t===over))
}
function cancelDrag(){
 if(!drag)return;
 drag.it.piece.classList.remove('drag');drag.it.piece.style.transform='';
 items.forEach(t=>t.slot.classList.remove('hovering'));drag=null
}
function finishDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const {it,moved,x,y}=drag,[px,py]=point(e),dest=dragTarget(px,py);
 cancelDrag();
 if(!moved||dest===it)launch(it,moved?px-x:0,moved?py-y:0);
 else{
 animate(it.piece,[{transform:'translate('+(px-x)+'px,'+(py-y)+'px)'},{transform:'translate(0,0)'}],280);
 if(dest)wrong(it,dest.slot);else hint(it)
 }
}
document.addEventListener('pointermove',moveDrag);
document.addEventListener('pointerup',finishDrag);
document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
$('#diffPlaque').onclick=()=>window.KPBDiffPicker?.open();
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const n=DIFFS.indexOf(key);if(n<0||n===mode)return;mode=n;store.set('diff',key);paintDiff();tone([523,659,784][mode],.28);roundStart()}});
const circumference=2*Math.PI*Number(ring.getAttribute('r'));
ring.setAttribute('stroke-dasharray',circumference+' '+circumference);
let hold=null;
function cancelHold(){
 if(hold){cancelAnimationFrame(hold.raf);clearTimeout(hold.timer);hold=null}
 ring.setAttribute('stroke-dashoffset',circumference)
}
function startHold(id){
 if(hold)return;
 const start=performance.now();
 hold={id,start};
 function tick(now){
 if(!hold)return;
 const p=Math.min(1,Math.max(0,(now-start)/800));
 ring.setAttribute('stroke-dashoffset',circumference*(1-p));
 if(p<1)hold.raf=requestAnimationFrame(tick)
 }
 hold.raf=requestAnimationFrame(tick);
 hold.timer=setTimeout(()=>{cancelHold();tone(392,.27);tone(523,.3,.105);roundStart(false)},800)
}
reset.onpointerdown=e=>{if(e.button===0){reset.setPointerCapture(e.pointerId);startHold(e.pointerId)}};
for(const name of ['pointercancel','pointerup','lostpointercapture'])reset.addEventListener(name,e=>{if(hold?.id===e.pointerId)cancelHold()});
reset.onkeydown=e=>{if([' ','Enter'].includes(e.key)&&!e.repeat)startHold('keyboard')};
reset.onkeyup=()=>{if(hold?.id==='keyboard')cancelHold()};
reset.onblur=()=>{if(hold?.id==='keyboard')cancelHold()};
window.addEventListener('blur',()=>{cancelHold();cancelDrag()});
document.addEventListener('pointerdown',e=>{
 if(state==='WIN'&&!e.target.closest('#reset,#sound,#diffPlaque,#kpb-diff-picker')){
 e.stopPropagation();e.preventDefault();roundStart()
 }
},true);
document.addEventListener('keydown',e=>{if(state==='WIN'&&[' ','Enter'].includes(e.key)&&!e.target.closest('#reset,#sound,#diffPlaque')){e.preventDefault();roundStart()}});
window.addEventListener('resize',()=>{cancelDrag();layout()});
window.SELF_CHECK=()=>{
 const checks=[];
 const check=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 check('state_machine_valid',transitionOK&&['READY','SORTING','WIN','NEXT_ROUND'].every(s=>states[s].length)&&states[state]&&((state==='WIN')===items.every(t=>t.status==='filled')),state);
 const offset=Number(ring.getAttribute('stroke-dashoffset'));
 check('reset_ring_idle_blank',!hold&&Math.abs(offset-circumference)<.1,hold?'按住中':offset);
 const unmatchedSlotsHaveSource=items.length===options[mode].count&&tray.children.length===items.length&&items.every(t=>tray.contains(t.slot)&&t.slot.dataset.shape===t.id&&(t.status==='filled'?t.slot.classList.contains('filled'):beach.contains(t.piece)&&t.piece.dataset.shape===t.id));
 check('all_slots_matchable',unmatchedSlotsHaveSource&&new Set(items.map(t=>t.id)).size===items.length,'unmatchedSlotsHaveSource = '+unmatchedSlotsHaveSource);
 const html=document.documentElement.outerHTML;
 check('zero_emoji_and_external_refs',!/[\p{Extended_Pictographic}\uFE0F\u20E3]/u.test(html)&&!document.querySelector('img[src],script[src],link[href],audio[src],video[src],iframe,svg image,use:not([href^="#"])')&&!/https?:\/\//i.test(html),'內嵌圖形與音效');
 check('audio_unlock_ready',unlockBound&&!audioError&&!!(window.AudioContext||window.webkitAudioContext),ctx?.state||'等待觸碰');
 return {passed:checks.every(c=>c.passed),checks}
};
cancelHold();roundStart();
