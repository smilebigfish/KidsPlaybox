'use strict';
const $=id=>document.getElementById(id), game=$('game'), chips=[$('diffPlaque')];
const DIFFS=['easy','normal','hard'],DIFF_NAMES=['簡單','普通','困難'],store=window.KPBStorage('hippo-pull-strips');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
function paintDiff(){const name=DIFF_NAMES[mode];$('diffLabel').textContent=name;$('diffPlaque').setAttribute('aria-label','目前難度'+name+'，點一下選擇難度');window.KPBDiffPicker?.refresh()}
function frame(x,y,w,h,light){
 const wood=light?'vertical':'grain',d=light?28:36;
 const panel=(inset,r,fill,stroke='none',sw=2,opacity=1)=>`<rect x="${inset}" y="${inset}" width="${w-2*inset}" height="${h-2*inset}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`;
 return `<g class="pop" transform="translate(${x} ${y})"><g transform="translate(0 6)">${panel(0,31,'#ac794e','#986440',3)}</g>
 ${panel(0,31,'url(#rim)','#a06b42',3)}${panel(4,28,'none','#ffe0b1',3,.65)}${panel(0,31,'url(#'+wood+')')}
 ${panel(18,20,'url(#wall)','#ad7748',2)}${panel(20,19,'url(#'+wood+')')}
 ${!light?'<path d="M9 9L39 39M'+(w-9)+' 9L'+(w-39)+' 39M9 '+(h-9)+'L39 '+(h-39)+'M'+(w-9)+' '+(h-9)+'L'+(w-39)+' '+(h-39)+'" fill="none" stroke="#85522c" opacity=".5" stroke-width="3"/>':''}
 ${panel(d,15,light?'url(#lightWood)':'url(#inside)','#84512d',3)}${panel(d,15,'url(#'+wood+')','none',0,.72)}
 ${panel(d+3,12,'none','#84522d',5,.12)}</g>`
}
$('frames').innerHTML=frame(83,269,616,560,false)+frame(748,269,524,560,true);
const names=['red','amber','yellow','blue','green','lavender','coral'], labels=['紅色斜紋','琥珀木紋','黃色圓點','藍色波浪','綠色葉子','紫色格紋','珊瑚色扇紋'];
const pictures=[
 ['帆船',[.59,.73,.85,.97,1,.97,.85],`<path d="M-5 86V-221Q0 -231 5 -221V86ZM6 -214L69 -190L6 -168Z"/><path d="M-14 -171L-181 69L-14 81ZM14 -171L179 61L14 78ZM-212 101Q0 141 212 101L181 187Q165 222 132 222H-128Q-170 222 -182 187Z"/><path d="M-200 137Q0 176 201 137M-187 174Q0 203 187 174" fill="none"/>`],
 ['小屋',[.52,.7,.89,1,.9,.9,.9],`<path d="M-176 -20V214H176V-20L0 -191Z"/><path d="M-152 -82V-193H-94V-103ZM-214 -27L-7 -217Q0 -224 7 -217L214 -27L190 1L0 -157L-190 1Z"/><rect x="-48" y="79" width="96" height="135" rx="8"/><circle cx="0" cy="-94" r="25"/>`],
 ['火箭',[.46,.65,.71,.75,.79,1,.56],`<path d="M-101 12Q-188 60 -182 188L-69 119M101 12Q188 60 182 188L69 119M-50 100Q-57 170 0 229Q57 170 50 100Z"/><path d="M-94 124Q-169 -91 0 -219Q169 -91 94 124Z"/><path d="M-98 -104Q0 -75 98 -104M-96 84H96" fill="none"/><circle cy="-20" r="54"/><circle cy="-20" r="40"/>`],
 ['松樹',[.41,.65,.85,.71,.93,.81,1],`<path d="M-34 94H34V220H-34Z"/><path d="M0 -221L-135 -66H-84L-177 41H-112L-208 155H208L112 41H177L84 -66H135Z"/><path d="M-37 -84L0 -124L37 -84M-87 86L0 16L87 86" fill="none"/>`],
 ['蘑菇',[.5,.83,1,1,.59,.65,.73],`<path d="M-72 3Q-69 80 -123 166Q-135 214 0 214Q135 214 123 166Q69 80 72 3Z"/><path d="M-194 33Q-237 31 -191 -70C-115 -268 118 -268 191 -70Q237 31 194 33Z"/><circle cx="-117" cy="-60" r="34"/><circle cy="-136" r="30"/><circle cx="121" cy="-56" r="42"/>`],
 ['燈塔',[.45,.57,.74,.59,.65,.76,1],`<path d="M0 -226V-203M-92 -140L0 -209L92 -140ZM-70 -139H70V-61H-70Z"/><path d="M-69 -72L-121 174H121L69 -72Z"/><path d="M-145 -69H145V-46H-145ZM-177 175H177V211H-177Z"/><path d="M-96 -111L-196 -156M96 -111L196 -156M-92 -98L-207 -89M92 -98L207 -89" fill="none"/>`],
 ['熱氣球',[.55,.84,1,1,.85,.66,.5],`<path d="M-68 94L-51 169H51L68 94Z"/><path d="M-67 112C-269 -27 -152 -220 0 -220S269 -27 67 112Z"/><path d="M-31 112Q-160 -79 0 -220Q160 -79 31 112ZM-71 153H71L56 219H-56Z"/>`],
 ['城堡',[.47,.55,1,.9,1,1,1],`<path d="M0 -164V-221L59 -205L0 -190M-82 -76L0 -178L82 -76V124H-82Z"/><path d="M-174 -38H174V212H-174Z"/><path d="M-193 -45L-142 -136L-91 -45ZM193 -45L142 -136L91 -45Z"/><path d="M-51 212V134A51 51 0 0 1 51 134V212Z"/>`]
];
// 每次出題從配置中取樣。序號只用於隨機化，沒有解鎖順序。
const difficulty=[{counts:[3],preview:3000},{counts:[4,5],preview:3000},{counts:[6,7],preview:2500}];
const HOLD=550,RESET=800,rad=Math.PI/180;
const layouts=[
 [[0,0,45],[0,0,15],[0,0,-44]],
 [[-8,41,-21],[-10,-5,62],[23,-90,3]],
 [[-10,-12,83],[11,-115,-6],[0,99,9]],
 [[-75,2,-64],[57,8,65],[0,2,-15]],
 [[0,-17,14],[48,35,-42],[-81,0,68]]
];
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
function rng(seed){
 let z=seed>>>0;return ()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296}
}
function mix(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function corners(s){
 const u=s.angleDeg*rad,c=Math.cos(u)*s.length/2,d=Math.sin(u)*s.length/2,w=-Math.sin(u)*s.width/2,h=Math.cos(u)*s.width/2;
 return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([m,n])=>[s.cx+c*m+w*n,s.cy+d*m+h*n])
}
function touches(a,b){
 const A=corners(a),B=corners(b);
 for(const s of [a,b])for(const dir of [0,90]){
  const t=(s.angleDeg+dir)*rad,x=Math.cos(t),y=Math.sin(t);
  const proj=([px,py])=>px*x+py*y;
  const u=A.map(proj),v=B.map(proj);
  if(Math.max(...u)<=Math.min(...v)||Math.max(...v)<=Math.min(...u))return false
 }
 return true
}
function deal(mode,seed,theme,variant){
 const r=rng(seed),counts=difficulty[mode].counts,n=counts[(variant%counts.length+counts.length)%counts.length];
 const tribute=mode===1&&theme===0&&n===5;
 const sample=mode===0&&theme===0&&variant===0;
 const order=tribute?[0,1,2,3,4]:sample?[2,3,4]:mix([0,1,2,3,4,5,6],r).slice(0,n);
 const centers=n===3?[-110,6,131]:n===4?[-130,-39,52,143]:n===5?[-142,-64,14,92,170]:n===6?[-157,-88,-19,50,119,188]:[-162,-104,-46,12,70,128,186];
 const thickness=[0,0,0,82,69,60,51,44][n];
 const slots=centers.map((y,i)=>{
  const idx=Math.round(i*6/(n-1)),ratio=pictures[theme][1][idx];
  const length=tribute?[239,292,329,373,345][i]:sample?[314,361,339][i]:Math.round(139+ratio*221+i*2);
  return {cx:1010,cy:551+y,length,width:thickness,round:[.44,.25,.35,.48][(i+theme)%4]*thickness,patternId:order[i]}
 });
 const poses=n===3?layouts[variant%layouts.length].map(a=>a.slice()):[
 [-12,8,45],[12,5,15],[0,0,-43],[-24,0,79],[4,-60,-9],[4,56,35],[7,-6,-64]
 ].slice(0,n);
 if(n>3&&variant%4!==1){
  const baseAngle=r()*40-20;
  for(let i=0;i<n;i++)poses[i]=[r()*188-94,r()*204-102,(i*53+baseAngle+90)%180-90];
 }
 if(n>3&&variant%3===2){poses[n-2]=[0,-101,7];poses[n-1]=[0,90,6]}
 const flip=sample||tribute?1:(r()>.5?1:-1);
 const pieces=poses.map(([x,y,a],i)=>{
  const slotIndex=n-1-i,slot=slots[slotIndex];
  const angleDeg=flip*(a+(sample||tribute?0:(r()-.5)*11)),t=angleDeg*rad;
  const width=slot.width*(n===3?1:1.13),co=Math.abs(Math.cos(t)),si=Math.abs(Math.sin(t));
  const length=Math.min(slot.length*1.34,(508-si*width)/Math.max(.001,co),(458-co*width)/Math.max(.001,si));
  const dx=254-(Math.abs(Math.cos(t))*length+Math.abs(Math.sin(t))*width)/2;
  const dy=229-(Math.abs(Math.sin(t))*length+Math.abs(Math.cos(t))*width)/2;
  const cx=391+clamp(flip*x+(sample||tribute?0:r()*26-13),-dx,dx),cy=549+clamp(y+(sample||tribute?0:r()*26-13),-dy,dy);
  return {cx,cy,length,width,angleDeg,zIndex:i,slotIndex,patternId:slot.patternId,round:slot.round*width/slot.width,blockers:0}
 });
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(touches(pieces[i],pieces[j]))pieces[i].blockers|=1<<j;
 return {pieces,slots,mode,theme,seed,variant,n}
}
const templates=Array.from({length:30},(_,i)=>{
 const m=Math.floor(i/10),v=i%10;
 return deal(m,1024+1597*i,v===0?0:(v+m*2)%pictures.length,m===1?(v+1)%10:v)
});
let board,mode=readDiff(),mask=0,state='start',hold=null,helping=false,round=0;
let previewTimer,feedbackTimer,quietTimer,flyFrame,ringFrame,confettiFrame;
const all=n=>(1<<n)-1;
const free=(p,bits)=>!(p.blockers&bits);
const active=(p,bits=mask)=>!!(bits&(1<<p.zIndex));
const count=()=>board.pieces.filter(s=>!active(s)).length;
function rounded(w,h,r,fill,stroke='none',sw=0,extra=''){
 return `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${Math.min(h/2,r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`
}
function face(p,loose){
 const w=p.length,h=p.width,r=p.round;
 return (loose?rounded(w,h,r,'#fdf0d6','#fff0d6',15):'')+
 rounded(w,h,r,'url(#'+names[p.patternId]+')','#895b38',loose?3.6:3.2)+
 rounded(w-3,h-3,r-1,'url(#card)','#fdf0c8',2,'stroke-opacity=".46"')+
 rounded(w-7,h-7,r-3,'url(#fibers)','none',0,'opacity=".18"')
}
const translate=p=>'translate('+p.cx+' '+p.cy+')';
const pose=p=>translate(p)+' rotate('+p.angleDeg+')';
function drawStack(){
 $('stack').innerHTML=board.pieces.map(p=>{
  const w=p.length,h=p.width,r=p.round;
  return `<g id="s${p.zIndex}" class="strip" role="button" aria-label="${labels[p.patternId]}紙條" data-id="${p.zIndex}" tabindex="0">
  <g transform="${pose(p)}"><g class="halo">${rounded(w+14,h+14,r+7,'none','#ffcf53',26,'filter="url(#lit)"')}${rounded(w+14,h+14,r+7,'none','#fff2af',10)}</g>
  <g filter="url(#stripShadow)">${face(p,true)}</g>${rounded(w+28,h+28,r+14,'transparent')}</g></g>`
 }).join('')
}
function drawRight(){
 $('picture').innerHTML='<g fill="#d7aa77" fill-opacity=".48" stroke="#a87b53" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity=".84">'+pictures[board.theme][2]+'</g>';
 $('grooves').innerHTML=board.slots.map(s=>'<g transform="'+translate(s)+'">'+rounded(s.length+4,s.width+5,s.round+2,'#ffe5b9','#f6d7a7',3,'transform="translate(0 2)"')+rounded(s.length,s.width,s.round,'url(#groove)','#956840',2.7)+'</g>').join('');
 $('peek').innerHTML=board.slots.map((s,i)=>'<g id="p'+i+'" transform="'+translate(s)+'">'+face(s,false)+'</g>').join('');
 $('complete').innerHTML=''
}
function status(){
 const done=count(),lights=Math.floor(3*done/board.n);
 $('count').textContent='已填 '+done+' / '+board.n;
 $('stars').innerHTML=[0,1,2].map(i=>`<g transform="translate(${353+i*55},195)"><g class="star ${i<lights?'on':''}"><use href="#star" stroke="#fae8c9" stroke-width="13"/><use href="#star" fill="${i<lights?'url(#honey)':'#cea678'}" stroke="#96643d" stroke-width="3"/>${i<lights?'<path d="M-11 -6L-6 -7L-2 -15" fill="none" stroke="#fff4aa" stroke-width="4" stroke-linecap="round"/>':''}</g></g>`).join('')
}
function cue(words){$('cue').textContent=words}
const promptText='按住最上面那條！';
function topStrip(){return [...board.pieces].reverse().find(s=>active(s)&&free(s,mask))}
function calm(){
 clearTimeout(quietTimer);clearTimeout(feedbackTimer);
 $('hand').classList.remove('show');
 for(const e of document.querySelectorAll('.guided'))e.classList.remove('guided')
}
function guide(){
 if(state!=='play'||hold||!mask)return;
 const p=topStrip();$('s'+p.zIndex).classList.add('guided');
 const t=p.angleDeg*rad,x=p.cx+.24*p.length*Math.cos(t),y=p.cy+.24*p.length*Math.sin(t);
 $('hand').setAttribute('transform','translate('+x+' '+y+') scale(.89)');$('hand').classList.add('show')
}
function waitHint(){clearTimeout(quietTimer);quietTimer=setTimeout(guide,mode===0?3400:6500)}
function endPreview(){
 clearTimeout(previewTimer);$('peek').style.opacity='0';state='play';cue(promptText);
 if(helping||round===1)guide();else waitHint()
}
function preview(tapped=false){
 if(state==='fly'||state==='win')return;
 cancelHold(true);calm();clearTimeout(previewTimer);state='preview';helping=tapped;
 $('peek').style.opacity='1';cue('記住順序喔！');
 previewTimer=setTimeout(endPreview,difficulty[mode].preview)
}
function start(next,repeat=false){
 cancelHold(true);clearTimeout(previewTimer);calm();cancelAnimationFrame(flyFrame);cancelAnimationFrame(confettiFrame);
 $('confetti').replaceChildren();$('flight').replaceChildren();$('next').classList.add('hide');$('mascot').classList.remove('yay');
 if(!repeat){
  mode=next;
  const seed=Math.floor(Math.random()*4294967296);
  const theme=round===0?0:(board.mode!==mode&&mode===1?0:(board.theme+1+Math.floor(Math.random()*(pictures.length-1)))%pictures.length);
  const variant=round===0?0:mode===1&&theme===0?1:Math.floor(Math.random()*100);
  board=deal(mode,seed,theme,variant);round++
 }
 mask=all(board.n);state='start';
 paintDiff();
 drawRight();drawStack();status();preview()
}
// 聲音由裝置即時合成，沒有外部音訊。
let audio,volume,enabled=true;
function unlock(){
 try{
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine)return;
  if(!audio){audio=new Engine();volume=audio.createGain();volume.gain.value=enabled?.37:0;volume.connect(audio.destination)}
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
function tone(a,b,ms,amp=.18,delay=0,wave='sine'){
 if(!audio||!volume||!enabled)return;
 const at=audio.currentTime+delay,end=at+ms/1000;
 const osc=audio.createOscillator(),g=audio.createGain();osc.type=wave;
 osc.frequency.setValueAtTime(a,at);osc.frequency.exponentialRampToValueAtTime(b,end);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.012);g.gain.exponentialRampToValueAtTime(.0001,end);
 osc.connect(g);g.connect(volume);osc.start(at);osc.stop(end+.03)
}
function knock(){tone(340,137,160,.34,0,'triangle');tone(592,391,84,.11)}
function bell(f,delay=0){tone(f,f,510,.28,delay);tone(2*f,2*f,260,.06,delay)}
function slide(){
 tone(290,670,244,.14,0,'triangle');
 if(!audio||!enabled||!volume)return;
 const len=Math.floor(audio.sampleRate*.18),buf=audio.createBuffer(1,len,audio.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<len;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/len)*.18;
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
 source.buffer=buf;filter.type='bandpass';filter.frequency.value=1450;source.connect(filter);filter.connect(volume);source.start()
}
// 指標轉回 SVG 座標，優先選中手指下實際可見的紙條，其次才用加寬範圍。
function point(e){
 const p=game.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(game.getScreenCTM().inverse())
}
function atPoint(pt){
 for(const pad of [7,14])for(let i=board.n-1;i>=0;i--){
  const p=board.pieces[i];if(!active(p))continue;
  const x=pt.x-p.cx,y=pt.y-p.cy,t=p.angleDeg*rad;
  const dx=Math.max(0,Math.abs(x*Math.cos(t)+y*Math.sin(t))-p.length/2+p.round);
  const dy=Math.max(0,Math.abs(y*Math.cos(t)-x*Math.sin(t))-p.width/2+p.round);
  if(dx*dx+dy*dy<=(p.round+pad)**2)return p
 }
}
const pullC=2*Math.PI*39,resetC=2*Math.PI*55;
$('pullRing').setAttribute('stroke-dasharray',pullC);
function ring(reset,fraction){
 const el=reset?$('resetRing'):$('pullRing');
 el.setAttribute('stroke-dashoffset',(reset?resetC:pullC)*(1-clamp(fraction,0,1)))
}
function cancelHold(instant=false){
 if(instant) {cancelAnimationFrame(ringFrame);$('progress').setAttribute('opacity','0');ring(true,0)}
 if(!hold)return;
 const h=hold;hold=null;cancelAnimationFrame(h.raf);
 if(h.reset)ring(true,0);
 else if(!instant){
  const t0=performance.now();
  function unwind(t){
   const f=clamp((t-t0)/155,0,1);ring(false,h.fraction*(1-f));$('progress').setAttribute('opacity',1-f);
   if(f<1)ringFrame=requestAnimationFrame(unwind)
  }
  ringFrame=requestAnimationFrame(unwind);waitHint()
 }
 if(typeof h.id==='number'&&game.hasPointerCapture(h.id))game.releasePointerCapture(h.id)
}
function begin(id,p,pt){
 if(hold)return;
 const reset=!p,duration=reset?RESET:HOLD;
 if(!reset){
  if(state==='preview')endPreview();
  if(state!=='play'||!active(p))return;
  calm();cue(promptText);
  if(!free(p,mask)){
   knock();cue('被壓住啦！');
   const el=$('s'+p.zIndex);el.classList.remove('shake');void el.getBoundingClientRect();el.classList.add('shake');
   let hidden=p.blockers&mask;
   for(const b of board.pieces)if(hidden&(1<<b.zIndex))hidden|=b.blockers&mask;
   for(const b of board.pieces)if((hidden&(1<<b.zIndex))&&free(b,mask))$('s'+b.zIndex).classList.add('guided');
   feedbackTimer=setTimeout(()=>{calm();cue(promptText);waitHint()},1500);
   return
  }
  cancelAnimationFrame(ringFrame);$('progress').setAttribute('transform',translate({cx:pt.x,cy:pt.y}));$('progress').setAttribute('opacity',1)
 }
 ring(reset,0);
 const h=hold={reset,p,id,pt,start:performance.now(),fraction:0};
 if(typeof id==='number')game.setPointerCapture(id);
 function tick(t){
  if(hold!==h)return;
  h.fraction=clamp((t-h.start)/duration,0,1);ring(reset,h.fraction);
  if(h.fraction<1)h.raf=requestAnimationFrame(tick);
  else finish(h)
 }
 h.raf=requestAnimationFrame(tick)
}
function finish(h){
 if(hold!==h)return;
 cancelHold(true);
 if(h.reset){knock();start(mode,true)}else fly(h.p)
}
function release(id){
 if(!hold||hold.id!==id)return;
 if(performance.now()-hold.start>=(hold.reset?RESET:HOLD))finish(hold);
 else cancelHold()
}
function fly(p){
 state='fly';calm();slide();$('s'+p.zIndex).remove();
 const to=board.slots[p.slotIndex],t0=performance.now();
 $('flight').innerHTML='<g filter="url(#stripShadow)">'+face(p,true)+'</g>';
 function move(t){
  const f=clamp((t-t0)/640,0,1),ease=f*f*(3-2*f),lift=Math.sin(Math.PI*f);
  const x=p.cx+(to.cx-p.cx)*ease,y=p.cy+(to.cy-p.cy)*ease-161*lift;
  const sx=1+ease*(to.length/p.length-1)+.15*Math.sin(Math.PI*Math.min(f*2,1));
  const sy=1+ease*(to.width/p.width-1)+.15*Math.sin(Math.PI*Math.min(f*2,1));
  $('flight').setAttribute('transform','translate('+x+' '+y+') rotate('+(1-ease)*p.angleDeg+') scale('+sx+' '+sy+')');
  if(f<1){flyFrame=requestAnimationFrame(move);return}
  $('flight').replaceChildren();mask&=~(1<<p.zIndex);$('p'+p.slotIndex).style.visibility='hidden';
  $('complete').insertAdjacentHTML('beforeend','<g class="soft" transform="'+translate(to)+'">'+face(to,false)+'</g>');
  const landed=$('complete').lastElementChild;
  landed.animate([{transform:'translate('+to.cx+'px,'+to.cy+'px) scale(1.03,.91)'},{transform:'translate('+to.cx+'px,'+to.cy+'px) scale(.99,1.04)'},{transform:'translate('+to.cx+'px,'+to.cy+'px)'}],{duration:250});
  status();bell(522+count()*46);
  if(mask){state='play';cue(promptText);waitHint()}else win()
 }
 move(t0)
}
function win(){
 state='win';cue('太棒了！');$('mascot').classList.add('yay');$('next').classList.remove('hide');
 [523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(f,.13+i*.115));
 const dots=Array.from({length:72},(_,i)=>({x:Math.random()*1570,y:-Math.random()*590-40,r:Math.random()*360,s:1060+Math.random()*600,a:20+Math.random()*85}));
 $('confetti').innerHTML=dots.map((d,i)=>i%6===0?'<use href="#star" fill="#ffd56a" stroke="#b2793c" stroke-width="2"/>':'<rect width="14" height="24" rx="4" fill="url(#'+names[i%7]+')"/>').join('');
 const elems=[...$('confetti').children],t0=performance.now();
 function fall(time){
  const f=(time-t0)/3100;
  dots.forEach((d,i)=>elems[i].setAttribute('transform','translate('+(d.x+d.a*Math.sin(f*8+i))+' '+(d.y+d.s*f)+') rotate('+(d.r+530*f)+') scale('+(i%6?.9:.55)+')'));
  if(f<1)confettiFrame=requestAnimationFrame(fall);else $('confetti').replaceChildren()
 }
 confettiFrame=requestAnimationFrame(fall)
}
function action(button){
 if(hold)return;
 if(button===$('sound')){
  enabled=!enabled;$('loud').classList.toggle('hide',!enabled);$('silent').classList.toggle('hide',enabled);button.setAttribute('aria-pressed',String(enabled));
  if(volume)volume.gain.setTargetAtTime(enabled?.37:0,audio.currentTime,.008);bell(680)
 }else if(button===$('diffPlaque')||chips.includes(button)){
  window.KPBDiffPicker?.open()
 }else if(button===$('next')&&state==='win'){knock();start(mode)}
 else if(button===$('hint')||button===$('mascot')){
  if(state==='win'){bell(784);return}
  if(state==='fly')return;
  bell(659);preview(true);
  if(button===$('mascot')){$('s'+topStrip().zIndex).classList.add('guided')}
 }
}
game.addEventListener('pointerdown',e=>{
 unlock();if(e.button!==0||hold)return;
 e.preventDefault();
 const btn=e.target.closest('.btn');
 if(btn===$('reset'))begin(e.pointerId,null,point(e));
 else if(btn)action(btn);
 else if(state==='play'||state==='preview'){
  const pos=point(e),p=atPoint(pos);if(p)begin(e.pointerId,p,pos);
  else if(state==='preview'&&pos.x>748&&pos.x<1273&&pos.y>269&&pos.y<830)endPreview()
 }
});
game.addEventListener('pointermove',e=>{
 if(!hold||hold.id!==e.pointerId)return;
 const pt=point(e);if(Math.hypot(pt.x-hold.pt.x,pt.y-hold.pt.y)>(hold.reset?81:90))cancelHold()
});
game.addEventListener('pointerup',e=>release(e.pointerId));
for(const event of ['pointercancel','lostpointercapture'])game.addEventListener(event,e=>{if(hold?.id===e.pointerId)cancelHold()});
game.addEventListener('keydown',e=>{
 if(![' ','Enter'].includes(e.key))return;
 e.preventDefault();if(e.repeat||hold)return;unlock();
 const btn=e.target.closest('.btn'),strip=e.target.closest('.strip');
 if(btn===$('reset'))begin('key',null,{x:1490,y:114});
 else if(btn)action(btn);
 else if(strip){const p=board.pieces[+strip.dataset.id];begin('key',p,{x:p.cx,y:p.cy})}
});
window.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key))release('key')});
window.addEventListener('blur',()=>cancelHold(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold(true)});
document.addEventListener('contextmenu',e=>e.preventDefault());
// 遍歷每種剩餘紙條組合，驗證任一合法抽取分支都能清空。
function inspect(b){
 const unique=b.n===b.slots.length&&b.pieces.length===b.n&&new Set(b.pieces.map(p=>p.slotIndex)).size===b.n&&b.pieces.every(p=>b.slots[p.slotIndex]?.patternId===p.patternId);
 const bound=b.pieces.every(p=>corners(p).every(([x,y])=>x>119&&x<663&&y>305&&y<793));
 let rest=all(b.n);
 for(let k=0;k<b.n;k++){
  const candidate=b.pieces.find(p=>active(p,rest)&&free(p,rest));
  if(!candidate)break;
  rest&=~(1<<candidate.zIndex)
 }
 let solvable=true;
 for(let bits=1;bits<=all(b.n);bits++)if(!b.pieces.some(p=>active(p,bits)&&free(p,bits)))solvable=false;
 const exact=b.pieces.every(p=>b.pieces.every(q=>!!(p.blockers&(1<<q.zIndex))===(q.zIndex>p.zIndex&&touches(p,q))));
 return {unique,bound,dag:rest===0,solvable,exact}
}
window.SELF_CHECK=()=>{
 const checks=[],cases=[...templates,board].map(inspect);
 const add=(name,passed,detail)=>checks.push({name,passed:!!passed,detail:String(detail)});
 for(const key of ['unique','bound','dag','solvable','exact'])add(key,cases.every(c=>c[key]),cases.filter(c=>c[key]).length+' / '+cases.length);
 add('templates',new Set(templates.map(t=>JSON.stringify(t.pieces))).size===30,'30 組配置');
 add('patterns',names.every(n=>$(n)),names.length);
 add('reset_idle_blank',hold?.reset||Math.abs(Number($('resetRing').getAttribute('stroke-dashoffset'))-resetC)<.1,RESET);
 add('timing',HOLD===550&&RESET===800,'550 / 800');
 add('offline',![...game.querySelectorAll('[href]')].some(e=>!e.getAttribute('href').startsWith('#'))&&!document.querySelector('script[src],link[href],img[src]'),'內嵌圖形及音效');
 return {passed:checks.every(c=>c.passed),checks}
};
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);knock();start(i)}});
start(readDiff());window.SELF_CHECK();
