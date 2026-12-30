'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('stage'),svgNS=stage.namespaceURI;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function add(tag,attrs={},parent){
 const el=document.createElementNS(svgNS,tag);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 if(parent)parent.appendChild(el);return el;
}
const set=(el,k,v)=>el.setAttribute(k,v);
const group=(parent,x=0,y=0,attrs={})=>add('g',{transform:'translate('+x+' '+y+')',...attrs},parent);
const ref=(parent,name,x=0,y=0,s=1,attrs={})=>add('use',{href:'#'+name,transform:'translate('+x+' '+y+') scale('+s+')',...attrs},parent);
const circ=(parent,r,fill,attrs={})=>add('circle',{r,fill,...attrs},parent);
const line=(parent,d,stroke,w,attrs={})=>add('path',{d,fill:'none',stroke,'stroke-width':w,...attrs},parent);
function show(el,on){set(el,'display',on?'inline':'none')}
function animate(el,frames,duration,delay=0){
 if(el.animate&&!reduced.matches)return el.animate(frames,{duration,delay,easing:'ease-in-out',fill:'backwards'});
}
function temp(el,ms){setTimeout(()=>el.remove(),ms);return el}
// 所有圖案共用輪廓資料。只有內部裝飾會在影子版本中省略。
const hues=['#e86a5a','#6eb5e5','#a48ad4','#75c9a1','#f4b956'];
const charcoal='#2b2b2e',navy='#34485b',white='#fff6de',peach='#ffd0a6';
const bases=['休旅車','跑車','廂型車','皮卡車','小熊','狐狸','小貓','兔子','螺旋槳飛機','拖船','直升機','火箭'];
const variants=[['平頂','行李架','備胎','尾翼'],['雙手舉高','舉左手','舉右手','雙手放下'],['基本款','尾翼或旗子','天線','側掛艙']];
function shade(hex,f){
 return '#'+[1,3,5].map(i=>{const a=parseInt(hex.slice(i,i+2),16);return Math.round(f>0?a+(255-a)*f:a*(1+f)).toString(16).padStart(2,'0')}).join('');
}
function illustration(parent,id,hue,shadow=null){
 const b=id>>2,v=id%4,main=hues[hue],dark=shade(main,-.22),light=shade(main,.41),pale=shade(main,.67),ink=shade(main,-.38);
 const g=group(parent);
 const color=c=>shadow||c;
 const P=(d,c)=>add('path',{d,fill:color(c)},g);
 const C=(x,y,r,c,ry=r)=>add('ellipse',{cx:x,cy:y,rx:r,ry,fill:color(c)},g);
 const R=(x,y,w,h,r,c)=>add('rect',{x,y,width:w,height:h,rx:r,fill:color(c)},g);
 const L=(d,c,w)=>line(g,d,color(c),w);
 const detail=f=>{if(!shadow)f()};
 const wheel=(x,y,r)=>{C(x,y,r,navy);detail(()=>{C(x,y,r*.52,'#a7bcc8');C(x,y,r*.19,'#d9e2dc')})};
 // 車身與四款車外零件
 function automobile(){
  const roof=[-38,-22,-44,-32][b],sx=[-84,-89,-85,-87][b];
  if(v===1){
   R(-56,roof-19,77,13,5,light);R(-48,roof-19,61,13,4,main);
   R(b===3?-30:b===1?-26:-47,roof-9,5,13,2,navy);R(14,roof-9,5,13,2,navy);R(-65,roof-10,94,4,2,navy);
  }else if(v===2){
   R(sx-21,-6,24,38,7,navy);R(sx-8,-1,14,26,4,dark);detail(()=>R(sx-17,1,4,23,2,'#64788b'));
  }else if(v===3){
   P('M-91 7L-97-38L-86-38L-73 7Z',dark);P('M-111-51L-77-45Q-72-44-69-35L-105-36Z',main);
  }
  let rear=-51,front=54,ty=37;
  if(b===0){
   P('M-88 32V-9L-77-33Q-75-38-69-38H27Q32-38 36-32L53-6L88 0Q94 2 94 12V32Z',main);
   detail(()=>{
    P('M-76-6L-69-31H-45L-49-6ZM-41-6L-37-31H-7V-6ZM2-6V-31H26L42-6Z',hue===0?'#ffe2a1':'#e7f6f4');
    L('M-44-34L-49-1V8Q-32 9-31 28M-3-32V29M2 2H10M-37 2H-30',dark,2.3);
    R(37,-14,8,12,2,dark);
   });rear=-54;front=61;
  }else if(b===1){
   P('M-93 20L-86-1L-66-5Q-35-26 9-22Q26-21 47-2Q96 0 99 18L97 33H-89Z',main);
   detail(()=>{
    P('M-48-6Q-32-16-17-16L-14-1L-44-2ZM-11-17Q18-20 35-2L-8-1Z','#cde8f5');
    P('M-84 2L-73 2L-79 10H-86Z','#ff9b74');
    L('M-11 2L-14 13L-7 29M-2 7H9',dark,2.5);P('M68 6Q85 6 91 15L78 14Z',white);
   });rear=-53;front=59;ty=33;
  }else if(b===2){
   P('M-88 31V-28Q-88-44-72-44H47Q66-44 73-24L89 5V31Z',main);
   detail(()=>{
    R(-78,-34,35,28,5,'#d9f4f4');R(-37,-34,35,28,5,'#d9f4f4');R(4,-34,30,28,5,'#d9f4f4');
    P('M42-34H52Q62-34 68-16L73-6H42Z',white);R(-82,3,160,5,2,light);
    L('M-40-1V26M38-3V23M-30 14H-19',dark,2.6);
   });rear=-55;front=55;
  }else{
   P('M-94 29V-5H-34V-27Q-34-32-29-32H26Q32-32 34-26L48-5L87-2Q98 0 98 14V30Z',main);
   R(-96,-9,59,6,3,dark);
   detail(()=>{P('M-27-6V-26H-6V-6ZM1-6V-26H24L37-6Z','#d6eef8');
    L('M-33 2V27M36 1V27M-17 2H-8',dark,2.7);R(-88,1,46,6,3,light);
   });rear=-61;front=63;
  }
  R(b===3?-96:-91,26,b===2?184:192,10,4,dark);
  detail(()=>{if(b!==1){R(b===2?79:86,10,7,10,2,'#ffdf83');R(-87,10,6,10,1,'#ffb666')}});
  wheel(rear,ty,19);wheel(front,ty,19);
 }
 function animal(){
  const bunny=b===7,yy=bunny?9:0;
  if(b===5){
   P('M23 48Q62 47 58 6Q58-13 76-24Q96 2 83 30Q76 55 34 60Z',dark);
   detail(()=>P('M60 1Q61-12 76-21Q83-11 84-3L74 2L72-5L65 5Z',white));
  }
  if(b===6){L('M22 49Q76 54 76 20Q76 6 67 9Q60 12 64 19',dark,13);detail(()=>L('M76 19Q76 6 67 9Q60 12 64 17',light,9))}
  if(bunny){C(35,42,14,pale);C(43,44,8,pale)}
  for(const side of [-1,1]){
   const up=v===0||(v===1&&side<0)||(v===2&&side>0),x=side*(up?58:45),y=up?-22+yy:45;
   L('M'+(side*21)+' '+(15+yy)+'Q'+(side*43)+' '+(up?9+yy:14+yy)+' '+x+' '+y,main,19);
   C(x,y,11,main);
   detail(()=>{if(up){C(x,y+1,4.5,pale);for(let i=-1;i<2;i++)C(x+5*i,y-5+Math.abs(i),1.6,pale)}});
   R(side*18-12,47,24,26,9,main);C(side*19,70,13,dark,5);
  }
  C(0,28+yy/2,34,main,37-yy/3);
  detail(()=>C(0,32,20,pale,24));
  for(const side of [-1,1]){
   if(b===4){C(31*side,-52,13,main);detail(()=>C(31*side,-52,8,ink))}
   if(b===5||b===6){
    const ear=b===5?'M12-47L41-76L40-17Z':'M11-51L36-67L40-21Z';
    const a=P(ear,main);set(a,'transform','scale('+side+' 1)');
    detail(()=>{const e=P(b===5?'M21-48L36-64L36-37Z':'M22-47L32-58L35-39Z','#f59e87');set(e,'transform','scale('+side+' 1)')});
   }
   if(bunny){
    const x=side*17,rot='rotate('+(side*11)+' '+x+' -52)';
    set(C(x,-52,11.5,main,30),'transform',rot);
    detail(()=>set(C(x,-53,5.5,'#ffb9b0',22),'transform',rot));
   }
  }
  const cy=-28+yy;
  if(b===5)P('M-42-28Q-40-56 0-57Q40-56 42-28L47-14Q38-7 26-6Q0 15-26-6Q-42-8-47-14Z',main);
  else C(0,cy,bunny?36:40,main,bunny?29:34);
  detail(()=>{
   if(b===5)P('M-43-16Q-24-27 0-10Q22-27 43-16Q29-8 22-8Q0 11-22-8Z',white);
   if(b===6){L('M-8-55L-6-47M5-55L5-46M-34-22L-24-19M35-22L25-19',dark,3)}
   C(0,cy+8,15,b===4?'#ffe0ac':white,12);
   for(const side of [-1,1]){
    C(side*17,cy-4,3.5,navy,4.2);C(side*17-1,cy-5,.92,white);
    C(side*24,cy+5,5,'#f49a80',2.6);
   }
   C(0,cy+4,5.7,navy,3.3);
   L('M0 '+(cy+6)+'v3q-4 7-8 2M0 '+(cy+9)+'q4 7 8 2',navy,1.9);
   const scarf=hue===0?'#479d9f':'#e96854';
   L('M-23 '+(3+yy)+'Q0 '+(13+yy)+' 23 '+(3+yy),scarf,10);
   L('M12 '+(8+yy)+'L19 '+(28+yy),scarf,11);
  });
 }
 function sky(){
  if(b===11){
   if(v===1){P('M-13 25L-55 2L-74 57L-26 48Z',dark);P('M14 25L56 2L75 57L26 48Z',dark)}
   if(v===2){L('M0-53V-78',navy,5);C(0,-78,6,main)}
   if(v===3)for(const k of [-1,1]){R(k*47-10,0,20,60,10,main);R(k*47-10,39,20,12,4,dark)}
   P('M-21 0Q-46 20-44 57L-14 44H14L44 57Q46 20 21 0',dark);
   P('M-11 41Q-15 60 0 77Q15 60 11 41Z','#ed9451');
   P('M0-69Q-42-40-22 44H22Q42-40 0-69Z',main);
   detail(()=>{
    P('M0-65Q-15-53-19-37H19Q15-53 0-65',light);
    C(0,-10,17,white);C(0,-10,12,navy);C(-4,-14,4,'#b9e7fa');
    R(-21,29,42,8,3,light);P('M0 48Q-6 56 0 68Q7 57 0 48',white);
   });return;
  }
  if(v===1){
   L('M-55-3L-55-64',navy,5);P('M-54-65H-90L-79-53L-90-41H-54Z',main);
  }
  if(v===2){
   let x=b===10?18:1;
   R(x-2,-71,5,63,2,navy);C(x,-71,8,main);L('M'+(x-17)+'-57H'+(x+17),dark,5);
  }
  if(v===3){
   for(const x of [-56,47]){R(x-6,10,12,49,4,navy);R(x-32,46,64,20,10,dark);detail(()=>R(x-25,50,45,5,2.5,light))}
  }
  if(b===8){
   P('M-19-8L-55-47Q-43-56-26-48L42-6Z',dark);
   P('M-81 4L-98-43Q-95-51-80-42L-54-12Z',main);
   R(-97,-6,56,12,6,dark);
   L('M-14 18L-7 38M48 15L47 32',navy,5);wheel(-7,37,9);wheel(47,33,8);
   P('M-87-4Q-42-21 32-18Q77-18 82 7Q80 27 42 27Q-57 18-87 3Z',main);
   L('M88-24L82 37',navy,7);C(82,6,9,dark);
   detail(()=>{
    P('M44-15Q65-14 73-1H42Z','#c8ecf1');
    for(let x=-28;x<36;x+=19)C(x,-5,5,white);
   });
   P('M-5 5L-60 46Q-54 53-35 52L40 12Z',dark);
   detail(()=>P('M-4 10L-46 44L25 15Z',main));
  }else if(b===9){
   R(-57,-26,28,46,5,dark);R(-62,-31,38,9,3,navy);
   R(-25,-40,72,58,7,light);R(-31,-46,84,10,4,main);
   R(-11,-55,23,11,4,navy);
   detail(()=>{R(-16,-30,21,19,3,navy);R(11,-30,25,19,3,navy)});
   P('M-91 2L47 2Q75-12 99-10Q84 26 60 45H-56Q-81 31-91 2Z',main);
   detail(()=>{P('M-77 23H78L67 36H-65Z',dark);for(let j=-56;j<=53;j+=34){C(j,16,8,white);C(j,16,5,navy)}});
   C(-21,24,15,'#f7edca');detail(()=>{C(-21,24,9,dark);L('M-22 10V15M-22 33V38','#f18164',6)});
  }else{
   L('M-24 20L-32 43M44 17L51 43M-54 43L64 43Q76 43 81 36',navy,6);
   P('M-6-8L-87-20L-104-44H-85L-67-24L18-22Z',dark);
   C(-83,-20,7,navy);L('M-98-32L-68-8M-95-5L-71-35',main,5.5);
   R(7,-48,19,32,6,navy);R(-62,-51,157,7,3,navy);
   P('M-47 4Q-44-32 0-32H28Q64-31 86 4Q90 30 55 31H-14Q-46 29-47 4Z',main);
   detail(()=>{P('M26-25Q56-24 76 4H26Z','#ceebee');R(-7,-24,25,28,5,'#cceaf3');R(-28,0,11,5,2,dark);L('M24 12H66',light,6)});
  }
 }
 if(b<4)automobile();else if(b<8)animal();else sky();
 return g;
}
// 同主題裡混入相近的造型，困難模式還會出現同一底圖的不同配件。
const DIFFS=['easy','normal','hard'],levels=['簡單','普通','困難'],modes=['物件找影','影子對對'],store=window.KPBStorage('toucan-shadow-find');
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
const seq=n=>Array.from({length:n},(_,i)=>i);
const random=n=>Math.floor(Math.random()*n);
const mix=list=>{let a=list.slice();for(let i=a.length-1;i>0;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const choose=list=>list[random(list.length)];
function permutations(a){
 if(a.length===1)return [a];
 return a.flatMap(i=>permutations(a.filter(j=>j!==i)).map(rest=>[i,...rest]));
}
const deranged=[3,4,5].map(n=>permutations(seq(n)).filter(a=>a.every((v,i)=>v!==i)));
function mayFlip(id,ids){
 const b=id>>2,v=id%4;
 if(b===4)return (v===1||v===2)&&!ids.includes(16+(3-v));
 if(b===11)return false;
 return true;
}
function family(theme,n,twins){
 const bases=mix(seq(4).map(i=>theme*4+i)),out=[];
 if(twins&&n>1){
  const first=bases.shift(),types=mix(seq(4));
  out.push(first*4+types[0],first*4+types[1]);
 }
 while(out.length<n)out.push(bases.shift()*4+random(4));
 return out;
}
function roundData(l,first=false){
 const n=l+3;
 let ids,colors,order,paint,flip=[];
 if(first&&l===1){
  ids=[1,7,16,32];colors=[0,1,4,3];order=[1,3,0,2];paint=[1,3,0,2];
 }else{
  const [a,b,c]=mix([0,1,2]);
  if(!l)ids=[...family(a,1),...family(b,1),...family(c,1)];
  else{
   const k=l===2?3:2+random(2);
   ids=[...family(a,k,l===2),...family(b,n-k,l===2&&random(3)===0)];
  }
  ids=mix(ids);colors=mix(seq(5)).slice(0,n);
  order=choose(deranged[l]);paint=choose(deranged[l]);
  if(l===2){
   const allowed=mix(seq(n).filter(i=>mayFlip(ids[i],ids)));
   if(!allowed.length)return roundData(l);
   flip=allowed.slice(0,1+random(2));
  }
 }
 return {n,order,items:ids.map((id,i)=>({id,hue:colors[i],shade:colors[paint[i]],flip:flip.includes(i)}))};
}
function checkBoard(q,l){
 const {n,order,items}=q,ids=items.map(i=>i.id);
 const counts=seq(3).map(t=>ids.filter(id=>(id>>4)===t).length).sort().join('');
 const flipped=items.filter(i=>i.flip);
 return n===3+l&&new Set(ids).size===n&&new Set(order).size===n&&order.every((i,j)=>i!==j)&&
  items.every(i=>i.hue!==i.shade&&(!i.flip||mayFlip(i.id,ids)))&&
  new Set(items.map(i=>i.hue)).size===n&&new Set(items.map(i=>i.shade)).size===n&&
  (l===2?flipped.length>0&&flipped.length<3:!flipped.length)&&
  (l===0?counts==='111':l===1?(['022','013'].includes(counts)||ids.join(',')==='1,7,16,32'):counts==='023');
}
window.SELF_CHECK=()=>{
 let tested=0;const failures=[];
 for(let l=0;l<3;l++){
  if(deranged[l].length!==[2,9,44][l])failures.push('顏色排列');
  for(let i=0;i<100;i++){
   tested++;if(!checkBoard(roundData(l,i===0),l))failures.push(levels[l]+i);
  }
 }
 return {ok:!failures.length,tested,failures};
};
function feature(id){
 const b=id>>2,v=id%4;
 if(b<4){
  const roof=[-38,-22,-44,-32][b];
  return v===0?[10,roof+9,37]:v===1?[-18,roof-9,37]:v===2?[-94,13,27]:[-93,-36,29];
 }
 if(b<8){
  if(v===0)return [-55,-17,26];
  if(v===1)return [-57,-17,25];
  if(v===2)return [57,-17,25];
  return [-45,39,24];
 }
 if(b===11)return [[0,-46,31],[54,31,29],[0,-71,22],[47,17,27]][v];
 return [[[-79,-21,28],[32,-26,29],[30,-47,29]][b-8],[-68,-52,30],[b===10?18:0,-64,26],[48,52,32]][v];
}
let audio=null,enabled=true;
function unlock(){
 if(!enabled)return;
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function sound(f,ms,gain=.08,to=f,delay=0,triangle=false){
 if(!audio||!enabled)return;
 const t=audio.currentTime+delay/1000,end=t+ms/1000,g=audio.createGain(),o=audio.createOscillator();
 o.type=triangle?'triangle':'sine';
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,end);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0001,end);
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(end+.01);
}
function notes(list,interval,dur,gain,tri=false){list.forEach((f,i)=>sound(f,dur,gain,f,interval*i,tri))}
function mute(){
 enabled=!enabled;show($('loud'),enabled);show($('muted'),!enabled);set($('sound'),'aria-pressed',enabled);
 if(enabled){unlock();sound(520,80,.09,620)}
 else if(audio)audio.suspend().catch(()=>{});
}
// 版面、選項與關卡的暫存狀態
let level=readDiff(),mode=0,black=false,night=false,covered=false,round=1,total=0;
let board,matched=[],won=false,selected=-1,locked=false,portrait=false,focusPair=-1;
let cards=[[],[]],slotPos=[],pointer=null,epoch=0,curtainTimer=0,tipTimer=0,hintTimer=0;
let lit=new Map(),flight=0;
const call=(fn,delay)=>{const active=epoch;return setTimeout(()=>{if(epoch===active)fn()},delay)};
const translate=(x,y)=>'translate('+x+' '+y+')';
function pressGroup(container,list,tag,x,y,step,w,h,fill,font){
 return list.map((label,i)=>{
  const el=group($(container),x+step*i,y,{id:tag+i,class:'btn',role:'button',tabindex:0,'aria-label':label});
  add('rect',{x:-step/2,y:-h/2-11,width:step,height:h+22,rx:19,class:'hit'},el);
  const inner=group(el,0,0,{class:'press'});
  const back=add('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:h/2,fill},inner);
  const t=add('text',{'font-size':font,y:font*.35},inner);t.textContent=label;
  return {el,back,t};
 });
}
const ways=pressGroup('modeButtons',modes,'mode',94,36,176,173,56,'url(#teal)',26);
function controls(){
 ways.forEach(({el,back,t},i)=>{
  set(el,'aria-pressed',i===mode);show(back,i===mode);set(t,'fill',i===mode?'#fffef7':'#898883');
 });
 set($('black'),'aria-pressed',black);
 set($('blackBg'),'fill',black?charcoal:'#fff4dc');set($('blackText'),'fill',black?'#fffdf4':'#46423b');
 set($('blackDot'),'fill',black?'#fffdf4':charcoal);
 set($('nightlight'),'aria-pressed',night);
 set($('nightBg'),'fill',night?'#506385':'#e6eff5');set($('nightText'),'fill',night?'#fff6d0':'#64809a');set($('nightMoon'),'fill',night?'#ffda79':'#7995ad');
 set($('hint'),'aria-disabled',won);$('hint').style.opacity=won?.49:1;
}
function info(){
 const mark=$('round'),label=levels[level];
 mark.textContent=label;
 set(mark,'font-size',24);
 set($('diffPlaque'),'aria-label','目前難度'+label+'，點一下選擇難度');
 window.KPBDiffPicker?.refresh();
 $('total').textContent='已配對 '+total+' / ∞';
 set($('total'),'font-size',total<100?23.5:total<1000?21:18);
 const g=$('stars');g.replaceChildren();
 for(let i=0;i<3;i++)ref(g,'star',i*34,0,.72,{fill:won?'url(#gold)':'#fff9e6',stroke:'#e6ae52'});
}
function speak(line,ms=0){
 clearTimeout(tipTimer);
 $('tip').textContent=line|| (won?'太棒了！':mode?'找一樣的影子！':'連起來找影子！');
 if(ms)tipTimer=call(()=>speak(),ms);
}
function position(id,x,y,scale=1){
 set($(id),'transform',translate(x,y)+' scale('+scale+')');
}
function layout(){
 portrait=stage.clientWidth/stage.clientHeight<.91;
 set(stage,'viewBox',portrait?'0 0 1000 1460':'0 0 1600 900');
 if(portrait){
  position('header',0,29,1.14);position('modes',46,223,1.21);position('settings',551,267,1.42);
  position('actions',594,101,1.35);position('tray',500,396,1.27);
  position('coach',697,1100,.86);position('victory',500,804,1.13);
  position('bubble',-218,240,.94);position('bird',3,112,.83);
  position('totalGroup',116,359,1.1);
 }else{
  position('header',0,48);position('modes',589,53);position('settings',975,89);position('actions',1291,89);
  position('tray',800,201);position('coach',1314,321);position('victory',800,522);
  position('bubble',0,0);position('bird',0,122);position('totalGroup',122,417);
 }
}
function metrics(side,i){
 const n=board.n;
 const step=(portrait?709:591)/n;
 const x=portrait?(side?766:234):(side?1110:490);
 const y=(portrait?475:265)+(i+.5)*step;
 const anchor=x+(side?-1:1)*(portrait?173:151);
 return {x,y,anchor,step};
}
function objectScale(id){
 const b=id>>2;
 const h=b===1?122:b<4?133:b<8?163:b===11?169:151;
 const w=portrait?286:254;
 const maxWidth=b<4||b>=8?218:178;
 return Math.min(w/maxWidth,((portrait?709:591)/board.n-11)/h);
}
function drawPiece(parent,side,i,colorOnly=false){
 const it=board.items[i],turn=side===1&&it.flip&&!colorOnly;
 const size=objectScale(it.id);
 const model=group(parent,0,0,{transform:'scale('+(turn?-size:size)+' '+size+')'});
 const shadow=colorOnly?null:(side||mode?(black?charcoal:hues[side?it.shade:it.hue]):null);
 illustration(model,it.id,it.hue,shadow);return model;
}
function makeCard(side,row,index){
 const item=board.items[index],{x,y,anchor,step}=metrics(side,row);
 const el=group($('field'),x,y,{id:'piece'+side+'_'+index,class:'piece',role:'button',tabindex:0,'aria-label':(side?'右邊影子':'左邊圖案')+'，第 '+(row+1)+' 個','data-side':side,'data-index':index});
 const inner=group(el);
 const halo=add('ellipse',{rx:153,ry:step*.55,fill:'url(#warm)',class:'pulse',display:'none'},inner);
 const art=group(inner);
 drawPiece(art,side,index);
 if(side&&item.flip)ref(inner,'mirror',portrait?148:134,-step*.27,portrait?.94:.82);
 let veil=null;
 if(!side){
  veil=group(inner,0,0,{display:'none'});
  const height=Math.min(151,step-14),width=portrait?278:244;
  add('rect',{x:-width/2,y:-height/2,width,height,rx:height*.3,fill:'url(#night)',stroke:'#f6e6c9','stroke-width':3},veil);
  add('ellipse',{rx:height*.62,ry:height*.44,fill:'url(#warm)',class:'pulse'},veil);
  ref(veil,'lamp',-2,3,height/114);
  ref(veil,'spark',-width*.3,-height*.1,.47,{fill:'#fffef4'});ref(veil,'spark',width*.31,height*.17,.68,{fill:'#fffef4'});
 }
 const point=circ(inner,10,'#c9bfa9',{cx:anchor-x,class:'point'});
 const width=portrait?389:334;
 add('rect',{x:-width/2-7,y:-step/2+1,width:width+14,height:step-2,rx:20,class:'hit'},el);
 circ(el,31,'transparent',{cx:anchor-x,class:'hit'});
 cards[side][index]={el,inner,halo,art,veil,point,index,side,row,x,y,anchor,step};
}
function drawTray(){
 const tray=$('slots');tray.replaceChildren();$('badges').replaceChildren();
 slotPos=[];
 const spacing=630/board.n,offset=(board.n-1)/2;
 for(let i=0;i<board.n;i++){
  const x=(i-offset)*spacing;
  add('rect',{x:x-51,y:-36,width:102,height:72,rx:19,fill:'#fff8e9',stroke:'#e5d4b4','stroke-width':2.5,'stroke-dasharray':'6 7'},tray);
  slotPos.push(x);
 }
 matched.forEach(addBadge);
}
function addBadge(i,k){
 const item=board.items[i],slot=group($('badges'),slotPos[k],0);
 const badge=group(slot);
 illustration(group(badge,0,0,{transform:'scale(.405)'}),item.id,item.hue);
 ref(badge,'tick',41,-26,.82);
 return badge;
}
function redraw(){
 $('field').replaceChildren();cards=[[],[]];
 for(let i=0;i<board.n;i++){
  if(!matched.includes(i))makeCard(0,i,i);
  if(!matched.includes(board.order[i]))makeCard(1,i,board.order[i]);
 }
 controls();syncVisible();info();
}
function syncVisible(){
 cards[0].forEach((c,i)=>{
  const dim=night&&covered&&!lit.has(i)&&focusPair!==i;
  show(c.art,!dim);show(c.veil,dim);show(c.halo,selected===i&&!dim);
  set(c.el,'aria-pressed',selected===i);set(c.point,'stroke',selected===i?'#f5b649':'none');set(c.point,'stroke-width',4);
 });
}
function nightStart(){
 clearTimeout(curtainTimer);
 lit.forEach(v=>clearTimeout(v));lit.clear();covered=false;
 if(night&&!won){
  curtainTimer=call(()=>{
   covered=true;syncVisible();
   cards[0].forEach(c=>animate(c.veil,[{opacity:0},{opacity:1}],410));
  },3000);
 }
 syncVisible();
}
function peek(i){
 if(!night||!covered)return;
 clearTimeout(lit.get(i));
 const timer=call(()=>{lit.delete(i);syncVisible()},1750);
 lit.set(i,timer);syncVisible();
}
function clearHint(){
 clearTimeout(hintTimer);focusPair=-1;$('lights').replaceChildren();syncVisible();
}
function hint(){
 if(won||locked)return;
 clearHint();
 const i=selected>=0?selected:choose(seq(board.n).filter(k=>!matched.includes(k)));
 focusPair=i;syncVisible();
 const {id,flip}=board.items[i],size=objectScale(id),[x,y,r]=feature(id);
 for(let j=0;j<2;j++){
  const card=cards[j][i],cx=card.x+x*size*(j&&flip?-1:1),cy=card.y+y*size;
  const glow=group($('lights'),cx,cy,{class:'pulse'});
  circ(glow,r*size+5,'none',{stroke:'#ffd26d','stroke-width':14,filter:'url(#blur)'});
  circ(glow,r*size+3,'none',{stroke:'#fffbee','stroke-width':7});
  circ(glow,r*size+3,'none',{stroke:'#efab3b','stroke-width':3.4,'stroke-dasharray':'9 7'});
  ref(glow,'spark',r*size*.72,-r*size*.73,.72,{fill:'#ffca42',stroke:'#fff9e8','stroke-width':2});
 }
 notes([659,988,1318],62,310,.062);
 hintTimer=call(clearHint,2000);
}
// 連線和一對一的收藏動畫
let recoil=0,prevKey='';
function sparkle(x,y,count,radius){
 if(reduced.matches)return;
 for(let i=0;i<count;i++){
  const t=Math.PI*2*i/count,r=radius*(.55+Math.random()*.55);
  const g=temp(group($('fx'),x,y),960),a=group(g);
  ref(a,'spark',0,0,.3+.5*Math.random(),{fill:i%3?'#f6c258':'#fff6c2',stroke:'#fffef0','stroke-width':1.8});
  animate(a,[{transform:'scale(.1)',opacity:0},{opacity:1,offset:.25},{transform:'translate('+r*Math.cos(t)+'px,'+r*Math.sin(t)+'px) scale(1.15)',opacity:0}],780,random(118));
 }
}
function confetti(){
 if(reduced.matches)return;
 const W=portrait?1000:1600,H=portrait?1460:900;
 for(let j=0;j<57;j++){
  const g=temp(group($('fx'),W*(.15+Math.random()*.7),-30),2870);
  const el=add('rect',{x:-5,y:-9,width:10,height:17,rx:4,fill:hues[j%5]},g);
  animate(el,[{opacity:.96,transform:'rotate(0deg)'},{opacity:.88,offset:.71},{transform:'translate('+(Math.random()*290-145)+'px,'+(H+110)+'px) rotate('+(j%2?475:-429)+'deg)',opacity:.04}],1380+random(920),random(415));
 }
}
function finish(){
 won=true;selected=-1;stage.classList.add('won');show($('victory'),true);
 $('bigStars').replaceChildren();info();controls();speak();
 for(let i=0;i<3;i++){
  const g=group($('bigStars'),(i-1)*118,i===1?-52:-24);
  const grow=group(g);ref(grow,'star',0,0,i===1?3.6:2.85,{fill:'url(#gold)',stroke:'#fffcf3',filter:'url(#lift)'});
  animate(grow,[{transform:'scale(.01)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],490,i*130);
 }
 confetti();notes([523.25,659.25,784,1046.5],123,376,.1,true);
}
function clearLine(){
 cancelAnimationFrame(recoil);recoil=0;
 $('drag').replaceChildren();
}
function connect(x1,y1,x2,y2,hot=false){
 const target=$('drag');
 if(!target.firstChild){
  line(target,'','#fffefa',11,{opacity:.85});line(target,'','#e86a5a',6);
  circ(target,10,'#e86a5a');circ(target,10,'#e86a5a');
 }
 const col=hot?'#efab3d':'#e86a5a',w=(x2-x1)*.43;
 const path='M'+x1+' '+y1+'C'+(x1+w)+' '+(y1-(hot?21:0))+' '+(x2-w)+' '+y2+' '+x2+' '+y2;
 const [edge,cord,a,b]=target.children;
 set(edge,'d',path);set(cord,'d',path);set(cord,'stroke',col);
 set(a,'fill',col);set(a,'cx',x1);set(a,'cy',y1);set(b,'fill',col);set(b,'cx',x2);set(b,'cy',y2);
}
function snap(a,x,y){
 clearLine();if(reduced.matches)return;
 const t=performance.now();
 function tick(now){
  const u=Math.min(1,Math.max(0,(now-t)/283));
  if(u===1){clearLine();return}
  const f=(1-u)**2;
  connect(a.anchor,a.y,a.anchor+(x-a.anchor)*f,a.y+(y-a.y)*f+Math.sin(u*6.28)*32);
  recoil=requestAnimationFrame(tick);
 }
 tick(t);
}
function settle(){
 if(!locked)return;
 cancelAnimationFrame(flight);flight=0;locked=false;clearLine();$('flying').replaceChildren();
 const badge=addBadge(matched.at(-1),matched.length-1);
 animate(badge,[{transform:'scale(.75)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],230);
 if(matched.length===board.n)finish();
}
function pair(i,j){
 if(locked||won||i<0||j<0||matched.includes(i)||matched.includes(j))return;
 clearLine();clearHint();const a=cards[0][i],b=cards[1][j];
 if(i!==j){
  sound(350,198,.075,155);sound(196,156,.054,255,74);
  animate(b.inner,[0,-9,7,-4,3,0].map(x=>({transform:'translateX('+x+'px)'})),365);
  snap(a,b.anchor,b.y);peek(i);return;
 }
 locked=true;selected=-1;matched.push(i);total++;info();clearTimeout(lit.get(i));lit.delete(i);
 notes([523.25,659.25,784],101,306,.083);
 connect(a.anchor,a.y,b.anchor,b.y,true);
 show(a.el,false);show(b.el,false);
 const layer=$('flying');layer.replaceChildren();
 const left=group(layer,a.x,a.y),right=group(layer,b.x,b.y);
 drawPiece(left,0,i);drawPiece(right,1,i);
 const item=board.items[i],full=group(layer,a.x,a.y);illustration(full,item.id,item.hue);
 set(full,'opacity',0);
 const x=(portrait?500:800)+slotPos[matched.length-1]*(portrait?1.27:1),y=portrait?396:201;
 const size=objectScale(item.id),finalSize=.405*(portrait?1.27:1);
 if(reduced.matches){settle();return}
 const time=performance.now();let litUp=false;
 function frame(now){
  if(!locked)return;
  const ms=now-time;
  if(ms>=200)clearLine();
  if(ms<380){
   const t=Math.min(1,Math.max(0,(ms-60)/320)),e=t*t*(3-2*t);
   const xx=b.x+(a.x-b.x)*e,yy=b.y+(a.y-b.y)*e-52*Math.sin(e*Math.PI);
   set(right,'transform',translate(xx,yy)+' scale('+(item.flip?Math.cos(Math.PI*e):1)+' 1)');
  }else{
   if(!litUp){
    litUp=true;show(left,false);show(right,false);set(full,'opacity',1);sparkle(a.x,a.y,10,119);
   }
   const t=Math.min(1,Math.max(0,(ms-461)/405)),e=t*t*(3-2*t);
   const xx=a.x+(x-a.x)*e,yy=a.y+(y-a.y)*e-81*Math.sin(e*Math.PI);
   const k=size+(finalSize-size)*e+.105*Math.sin(Math.min(1,(ms-380)/147)*Math.PI);
   set(full,'transform',translate(xx,yy)+' scale('+k+')');
  }
  if(ms>=866){settle();return}
  flight=requestAnimationFrame(frame);
 }
 flight=requestAnimationFrame(frame);
}
function select(i){
 if(locked||won||matched.includes(i))return;
 clearLine();
 if(focusPair!==i)clearHint();
 selected=i;peek(i);syncVisible();sound(440,115,.094,550,0,true);
}
function begin(fresh=true,first=false){
 epoch++;cancelAnimationFrame(flight);flight=0;locked=false;
 clearLine();clearHint();$('flying').replaceChildren();$('fx').replaceChildren();
 if(fresh){
  for(let n=0;n<15;n++){
   board=roundData(level,first);
   const key=board.items.map(it=>it.id).join(',')+'/'+board.order.join(',');
   if(key!==prevKey){prevKey=key;break}
  }
 }
 matched=[];won=false;selected=-1;show($('victory'),false);stage.classList.remove('won');
 drawTray();redraw();nightStart();speak();
}
function act(id){
 if(id==='sound'){mute();return}
 if(id==='bird'){
  animate($('plume'),[{transform:'none'},{transform:'translateY(-17px) rotate(3deg)'},{transform:'none'}],495);
  notes([720,983,870],82,150,.078);sparkle(portrait?838:1468,portrait?1250:517,7,75);return;
 }
 if(id==='hint'){hint();return}
 if(id==='next'){if(won){round++;begin();sound(510,130,.08,723)}return}
 if(id==='diffPlaque'){window.KPBDiffPicker?.open();return}
 if(id.startsWith('mode')||id==='black'||id==='nightlight'){
  settle();clearLine();clearHint();selected=-1;
  if(id.startsWith('mode'))mode=+id.slice(4);
  if(id==='black')black=!black;
  if(id==='nightlight')night=!night;
  redraw();speak();if(id==='nightlight')nightStart();
  sound(490,109,.065,645);
  return;
 }
 if(id.startsWith('piece')){
  const [side,i]=id.slice(5).split('_').map(Number);
  if(!side)select(i);
  else if(selected>=0)pair(selected,i);
  else if(!locked&&!won)speak('先點左邊的圖案！',1700);
 }
}
// 長按重置、觸控和滑鼠的輸入處理
const circumference=2*Math.PI*54;
let hold=null,holdFrame=0,holdValue=0,keyHold=false;
set($('holdRing'),'stroke-dasharray',circumference);
function ring(n){
 holdValue=n;set($('holdRing'),'stroke-dashoffset',circumference*(1-n));
 set($('holdRing'),'visibility',n>0?'visible':'hidden');
}
function resetNow(){
 hold=null;cancelAnimationFrame(holdFrame);ring(0);
 begin(false);notes([523,392,330],85,167,.072);
}
function startHold(){
 if(hold!==null)return;
 cancelAnimationFrame(holdFrame);ring(0);hold=performance.now();
 function tick(){
  if(hold===null)return;
  const n=Math.min(1,(performance.now()-hold)/800);
  if(n>=1){resetNow();return}
  ring(n);holdFrame=requestAnimationFrame(tick);
 }
 tick();
}
function stopHold(cancel=false){
 if(hold===null)return;
 if(!cancel&&performance.now()-hold>=800){resetNow();return}
 hold=null;cancelAnimationFrame(holdFrame);
 const t=performance.now(),value=holdValue;
 function fade(){
  const n=Math.max(0,1-(performance.now()-t)/140);
  ring(value*n);if(n>0)holdFrame=requestAnimationFrame(fade);
 }
 fade();
}
const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
const control=el=>el?.closest?.('.btn,.piece');
function findRight(pos){
 const c=cards[1].find(r=>r&&!matched.includes(r.index)&&Math.abs(r.y-pos.y)<=r.step/2+1&&pos.x>=r.anchor-34&&pos.x<=r.x+(portrait?200:174));
 return c?c.index:-1;
}
function down(e){
 if(pointer||keyHold||e.button!==0)return;
 const el=control(e.target);if(!el)return;
 e.preventDefault();unlock();
 const a=local(e),id=el.id;
 if(id.startsWith('piece')&&(locked||won))return;
 const i=id.startsWith('piece0_')?Number(id.split('_')[1]):-1;
 pointer={id:e.pointerId,el,a,i,from:cards[0][i],drag:false,over:-1};
 stage.setPointerCapture(e.pointerId);
 if(i>=0)select(i);
 else if(id==='reset')startHold();
 else el.classList.add('down');
}
function move(e){
 if(e.pointerId!==pointer?.id)return;
 const p=pointer,b=local(e);
 if(p.el.id==='reset'&&Math.hypot(b.x-p.a.x,b.y-p.a.y)>75)stopHold(true);
 if(p.i<0)return;
 if(!p.drag&&Math.hypot(b.x-p.a.x,b.y-p.a.y)>Math.max(10,5/stage.getScreenCTM().a))p.drag=true;
 if(!p.drag)return;
 const j=findRight(b);
 if(j!==p.over){
  if(p.over>=0)show(cards[1][p.over].halo,false);
  if(j>=0)show(cards[1][j].halo,true);
  p.over=j;
 }
 connect(p.from.anchor,p.from.y,b.x,b.y);
}
function up(e){
 if(e.pointerId!==pointer?.id)return;
 move(e);const p=pointer;pointer=null;p.el.classList.remove('down');
 if(p.el.id==='reset'){stopHold();return}
 if(p.i>=0){
  if(p.drag){
   if(p.over>=0){
    show(cards[1][p.over].halo,false);pair(p.i,p.over);
   }else{
    const b=local(e);snap(p.from,b.x,b.y);
   }
  }
  return;
 }
 if(control(document.elementFromPoint(e.clientX,e.clientY))===p.el)act(p.el.id);
}
function cancel(e){
 if(e?.pointerId!==undefined&&e.pointerId!==pointer?.id)return;
 if(pointer?.over>=0)show(cards[1][pointer.over].halo,false);
 pointer?.el?.classList.remove('down');
 pointer=null;keyHold=false;stopHold(true);
 if(!locked)clearLine();
}
stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',cancel);
stage.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer?.id)cancel(e)});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('click',e=>{
 if(e.detail===0&&!pointer){const el=control(e.target);if(el){unlock();act(el.id)}}
});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||pointer||keyHold||e.repeat)return;
 const k=e.key;
 if(k==='Escape'){selected=-1;clearHint();return}
 if(k==='?'||k==='h'||k==='H'){unlock();hint();return}
 if(k!==' '&&k!=='Enter')return;
 e.preventDefault();unlock();const el=control(e.target);
 if(el?.id==='reset'){keyHold=true;startHold()}
 else if(el)act(el.id);
 else if(won)act('next');
});
window.addEventListener('keyup',e=>{if(keyHold&&(e.key==='Enter'||e.key===' ')){keyHold=false;stopHold()}});
window.addEventListener('blur',cancel);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.addEventListener('resize',()=>{
 cancel();settle();clearHint();selected=-1;
 layout();drawTray();redraw();
});
window.KPBDiffPicker?.mount({
 getDiff:()=>DIFFS[level],
 setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===level)return;level=i;store.set('diff',key);begin();sound(427,130,.075,582)}
});
layout();ring(0);begin(true,true);
})();
