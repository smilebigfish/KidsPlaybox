'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),main=document.querySelector('main');
let g=canvas.getContext('2d',{alpha:false});
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,u)=>a+(b-a)*u;
const randInt=n=>Math.floor(Math.random()*n), clock=()=>performance.now(),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const brown='#613d23',cocoa='#734626',cream='#fffae8',ink='#633c27';
const modes=['簡單','普通','困難'],DIFFS=['easy','normal','hard'],store=window.KPBStorage('marmot-pinecone-code'), config=[
 {w:3,h:3,stumps:1,limit:5,min:2},
 {w:4,h:4,stumps:3,limit:7,min:2},
 {w:5,h:4,stumps:4,limit:8,min:3}
];
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
const words={F:'直走',L:'左轉',R:'右轉',X:'×2',undo:'退一步'},dirs=['上','右','下','左'];
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
let mode=readDiff(),level,cards=[],phase='plan',current,seq=[],step=0,motion=null,phaseAt=0,active=-1,bad=-1,award=0,completed=0,muted=false;
let alertText='',alertEnd=0,hinted='',hintEnd=0,wiggleAt=-5000,lastAdd=-1,addedAt=-5000,trail=[],particles=[],hover='',press=null;
const recent=[[],[],[]];
try{completed=Math.max(0,parseInt(store.get('marmot-deliveries'))||0);muted=store.get('marmot-mute')==='1'}catch{}
function persist(){try{store.set('marmot-deliveries',completed);store.set('marmot-mute',muted?'1':'0')}catch{}}

// State encoding: low two bits = heading, remaining bits = cell index.
function advance(l,s,cmd){
 const p=s>>2,d=s&3;
 if(cmd==='L'||cmd==='R')return p*4+((d+(cmd==='L'?3:1))%4);
 const x=p%l.w+directions[d][0],y=Math.floor(p/l.w)+directions[d][1],q=y*l.w+x;
 if(x<0||x>=l.w||y<0||y>=l.h||l.logs.includes(q))return -1;
 return q*4+d
}
// Two slots for a prefix and its operand cost the same as the two actions.
// Thus BFS on elementary moves is also optimal with the repeat modifier.
function solve(l,start=l.start){
 const seen=new Uint8Array(l.w*l.h*4),queue=[start],paths=[''];seen[start]=1;
 for(let i=0;i<queue.length;i++){
  const s=queue[i],route=paths[i];if((s>>2)===l.goal)return route;
  for(const c of 'FLR'){
   const next=advance(l,s,c);
   if(next<0||seen[next])continue;
   seen[next]=1;queue.push(next);paths.push(route+c)
  }
 }
 return null
}
function template(m,mirror=false){
 const specs=[[6,1,2,[4]],[12,1,3,[1,5,10]],[15,1,4,[1,6,7,12]]];
 let [p,d,goal,logs]=specs[m],cfg=config[m];
 if(mirror){const flip=v=>v-2*(v%cfg.w)+cfg.w-1;p=flip(p);goal=flip(goal);logs=logs.map(flip);d=3}
 const l={...cfg,start:p*4+d,goal,logs};l.best=solve(l);return l
}
function signature(l){return [l.start,l.goal,...l.logs.slice().sort((a,b)=>a-b)].join('/')}
function generate(m,demo=false){
 const cfg=config[m],N=cfg.w*cfg.h,bag=recent[m];
 let out=demo?template(m):null;
 for(let i=0;!out&&i<500;i++){
  const p=randInt(N),q=randInt(N);
  if(Math.abs(p%cfg.w-q%cfg.w)+Math.abs(Math.floor(p/cfg.w)-Math.floor(q/cfg.w))<cfg.min)continue;
  const free=Array.from({length:N},(_,j)=>j).filter(j=>j!==p&&j!==q);
  const logs=[];while(logs.length<cfg.stumps)logs.push(free.splice(randInt(free.length),1)[0]);
  const l={...cfg,start:p*4+randInt(4),goal:q,logs};
  l.best=solve(l);if(!l.best||l.best.length>l.limit||!/[LR]/.test(l.best)||bag.includes(signature(l)))continue;
  if(m===0&&l.best[0]!=='F'&&i<25)continue;
  out=l
 }
 if(!out)out=template(m,bag.at(-1)===signature(template(m)));
 bag.push(signature(out));if(bag.length>18)bag.shift();return out
}
function expand(list){
 const actions=[];
 for(let i=0;i<list.length;i++){
  if(list[i]==='X'){
   if(!list[i+1]||list[i+1]==='X')return {actions,error:i};
   const op=list[++i];for(let k=0;k<2;k++)actions.push({op,i,repeat:k+1})
  }else actions.push({op:list[i],i,repeat:0})
 }
 return {actions,error:-1}
}
function preview(list){
 const {actions,error}=expand(list);let s=level.start,points=[s>>2],collision=-1;
 for(let a of actions){let q=advance(level,s,a.op);if(q<0){collision=a.i;break}
  if((q>>2)!==(s>>2))points.push(q>>2);s=q;if((s>>2)===level.goal)break}
 return {s,points,error,collision}
}
function notify(str,duration=3000){
 alertText=str;alertEnd=clock()+duration;$('status').textContent=str.replaceAll('\n',' ');redraw()
}
function guide(){
 if(alertEnd>clock())return alertText;
 if(phase==='won')return '松果送到了！\n好棒喔！';
 if(phase!=='plan')return '跟著卡片走，\n一步一步來！';
 if(bad>=0)return '看看亮起的卡，\n換一張試試！';
 if(cards.at(-1)==='X')return '再放一張卡，\n就會做兩次！';
 if(!cards.length)return mode===2?'「×2」後面的卡\n會做兩次喔！':'排好卡片，\n出發送松果囉！';
 return '點卡片拿掉，\n拖曳可以換位置！'
}
function clearFeedback(){bad=-1;alertEnd=hintEnd=0;hinted='';lastAdd=-1}
function rewind(){
 phase='plan';current=level.start;motion=null;active=-1;step=0;seq=[];trail=[current>>2];particles=[];clearFeedback()
}
function newBoard(m,demo=false){
 mode=m;level=generate(m,demo);cards=[];rewind();cache=null;layout();redraw()
}
function editDone(){
 clearFeedback();layout();redraw();
 if(cards.length===level.limit)notify('準備好了嗎？\n按出發試試看！',2200)
}
function pulse(id,str,duration=4000){
 hinted=id;hintEnd=clock()+duration;notify(str,duration);tone(783.99,.25,.08)
}
function append(op){
 if(cards.length>=level.limit){pulse('undo','卡片放滿了！\n可以退一步喔。');return}
 if(op==='X'&&cards.at(-1)==='X'){pulse('s'+(cards.length-1),'兩張 ×2 不能相連，\n換張動作卡吧！');return}
 cards.push(op);editDone();addedAt=clock();lastAdd=cards.length-1;pluck(cards.length);
 if(op==='X')notify('下一張卡片，\n會做兩次喔！')
}
function remove(i){
 if(i<0||i>=cards.length){wiggleAt=clock();notify('先選一張卡片吧！');return}
 cards.splice(i,1);if(cards[i-1]==='X'&&cards[i]==='X')cards.splice(i,1);editDone();tone(390,.17,.12,0,1.35)
}
function moveCard(from,to){
 const next=cards.slice(),v=next.splice(from,1)[0];next.splice(to,0,v);
 if(next.join('').includes('XX')){pulse('s'+from,'兩張 ×2 之間，\n要放一張動作卡！');return}
 cards=next;editDone();lastAdd=to;addedAt=clock();pluck(to+1)
}
// Preserve a viable prefix, suggesting just one action or the exact card to change.
function help(){
 if(phase!=='plan')return;
 clearFeedback();
 let s=level.start;
 for(let i=0;i<cards.length;i++){
  let op=cards[i],k=1,idx=i;
  if(op==='X'){
   if(i+1===cards.length){
    if(cards.length<level.limit)for(let z of 'FLR'){
     let first=advance(level,s,z);if(first<0)continue;
     let last=(first>>2)===level.goal?first:advance(level,first,z);
     if(last>=0){let rest=solve(level,last);if(rest!==null&&rest.length<=level.limit-i-2){pulse(z,'試試看，\n放一張「'+words[z]+'」！');return}}
    }
    pulse('s'+i,'這裡先拿掉 ×2，\n試試單張卡片！');return
   }
   op=cards[++i];k=2
  }
  let before=s;
  for(let j=0;j<k;j++){
   s=advance(level,s,op);if(s<0)break;
   if((s>>2)===level.goal){if(!cards.slice(i+1).includes('X')||expand(cards).error<0)pulse('go','路線排好了！\n按出發吧！');else pulse('undo','最後一張 ×2\n還沒有動作喔！');return}
  }
  let rest=s<0?null:solve(level,s);
  if(rest===null||rest.length>level.limit-i-1){
   let best=solve(level,before);
   pulse('s'+idx,k===2?'試著拿掉亮起的\n這張 ×2 吧！':'這裡試試看\n「'+words[best[0]]+'」！');return
  }
 }
 let best=solve(level,s);if(best)pulse(best[0],'下一張試試\n「'+words[best[0]]+'」！')
}
function startRun(){
 if(!cards.length){wiggleAt=clock();notify('先點下面的卡片，\n排好再出發！');tone(420,.24,.08);return}
 const result=expand(cards);
 if(result.error!==-1){bad=result.error;pulse('s'+bad,cards.length===level.limit?'拿掉最後的 ×2，\n換一張動作卡！':'×2 後面還要\n再放一張動作卡！');return}
 rewind();seq=result.actions;phase='run';layout();beginStep(clock())
}
function beginStep(t){
 if(step>=seq.length){
  phase='pause';phaseAt=t;active=-1;motion=null;notify('還沒到山洞，\n再想想下一步！',3600);return
 }
 const a=seq[step];active=a.i;
 const next=advance(level,current,a.op);
 motion={from:current,to:next,start:t,...a};
 if(next<0){phase='bonk';phaseAt=t;bad=active;giggle();notify('哎呀，走不過去！\n看看亮起的卡。',4000)}
 else if(a.op==='F')hop();else swish(a.op);
 redraw()
}
function update(t){
 if(phase==='run'&&t-motion.start>=420){
  current=motion.to;if(motion.op==='F')trail.push(current>>2);
  step++;
  if((current>>2)===level.goal){
   phase='won';phaseAt=t;motion=null;active=-1;
   const cost=cards.length;award=cost<=level.best.length?3:cost<=level.best.length+2?2:1;
   completed++;persist();celebrate();fanfare();layout();notify('松果送到了！\n好棒喔！',3500)
  }else beginStep(t)
 }else if(phase==='bonk'&&t-phaseAt>=700||phase==='pause'&&t-phaseAt>=860){
  phase='return';phaseAt=t;motion=null;active=-1
 }else if(phase==='return'&&t-phaseAt>=390){
  phase='plan';current=level.start;trail=[current>>2];layout()
 }
}
// Original procedural wooden percussion and soft feedback.
let ac,bus;
function unlock(){
 try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=muted?0:.64;bus.connect(ac.destination)}
 if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function tone(f,d=.2,vol=.12,delay=0,ratio=1){
 if(!ac||muted)return;
 let at=ac.currentTime+delay,o=ac.createOscillator(),a=ac.createGain();
 o.frequency.setValueAtTime(f*ratio,at);o.frequency.exponentialRampToValueAtTime(f,at+.022);
 a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(vol,at+.004);a.gain.exponentialRampToValueAtTime(.0001,at+d);
 o.connect(a);a.connect(bus);o.start(at);o.stop(at+d+.01)
}
function noise(d,hz,vol){
 if(!ac||muted)return;
 let s=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),p=b.getChannelData(0),f=ac.createBiquadFilter();
 for(let i=0;i<p.length;i++)p[i]=(Math.random()*2-1)*vol*(1-i/p.length)**2;
 f.type='bandpass';f.frequency.setValueAtTime(hz,ac.currentTime);f.frequency.exponentialRampToValueAtTime(hz*.3,ac.currentTime+d);
 s.buffer=b;s.connect(f);f.connect(bus);s.start()
}
// Drawing helpers and deterministic meadow details.
let seed=717;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const save=()=>g.save(),restore=()=>g.restore(),move=(x,y)=>g.translate(x,y);
function at(x,y,scale=1,angle=0){save();move(x,y);g.rotate(angle);g.scale(scale,scale)}
function shadow(y=5,blur=8,c='#62321e4d',x=0){g.shadowColor=c;g.shadowBlur=blur*px;g.shadowOffsetY=y*px;g.shadowOffsetX=x*px}
function flat(){g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0}
function grad(x,y,X,Y,...colors){let a=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function paint(p,f,s,w=1){if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}return p}
function path(d,...a){return paint(new Path2D(d),...a)}
function box(x,y,w,h,r,...a){let p=new Path2D();p.roundRect(x,y,w,h,r);return paint(p,...a)}
function dot(x,y,r,f,s,w=1,ry=r){let p=new Path2D();p.ellipse(x,y,r,ry,0,0,TAU);return paint(p,f,s,w)}
function poly(pts,r=0,...a){
 let p=new Path2D(),l=pts.length;
 p.moveTo((pts[l-1][0]+pts[0][0])/2,(pts[l-1][1]+pts[0][1])/2);
 pts.forEach(([x,y],i)=>{let [a,b]=pts[(i+1)%l];if(r)p.arcTo(x,y,a,b,r);else p.lineTo(x,y)});
 p.closePath();return paint(p,...a)
}
function dash(arr=[6,7]){g.setLineDash(arr)}
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","Noto Sans TC","Heiti TC",sans-serif';
function label(t,x,y,size,color=brown,outline=null,w=0,bold=.006){
 g.font='700 '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';
 if(outline){g.strokeStyle=outline;g.lineWidth=w;g.strokeText(t,x,y);flat()}
 g.fillStyle=color;g.fillText(t,x,y);if(bold){g.lineWidth=size*bold;g.strokeStyle=color;g.strokeText(t,x,y)}
}
function star(x,y,r,ang=0){
 at(x,y,r/25,ang);let pts=Array.from({length:10},(_,i)=>{let a=i*PI/5,b=i%2?14:26;return [Math.sin(a)*b,-Math.cos(a)*b]});
 shadow(2,3);poly(pts,2.2,'#ffcc44','#fff0bd',8);flat();poly(pts,2.2,grad(-4,-22,3,23,'#fff594','#ffd14b','#f3a231'),'#bc7027',2);
 path('M-17 -5 L-6 -7 L0 -19 L0 1 Z','#fffad7a8');path('M0 1 L16 -4 L9 4 L11 15 Z','#e6961e75');restore()
}
function leaf(x,y,s,angle,color='#7b9f59'){
 at(x,y,s,angle);path('M0 0Q-22 -34 1 -67Q28 -29 0 0',color,'#53642a32',1.4);
 path('M0 2Q4 -23 1 -56M2 -18L-8 -29M3 -30L11 -42',null,'#425b284f',2.4);restore()
}
function flower(x,y,s){
 at(x,y,s,.32);for(let i=0;i<6;i++){g.rotate(TAU/6);dot(0,-10,5,'#fff6d7',null,0,9)}dot(0,0,6,'#fcb940');restore()
}
function pluck(n){const f=420*2**(n/14);tone(f,.24,.17,0,1.04);tone(2*f,.09,.05);noise(.034,1900,.16)}
function hop(){tone(320,.13,.15,0,.67);tone(470,.15,.085,.06,.75);noise(.07,900,.17)}
function swish(op){noise(.24,1350,.28);tone(op==='R'?565:480,.18,.08,0,op==='R'?.75:1.33)}
function giggle(){tone(194,.19,.18,0,1.8);tone(716,.14,.08,.17,.68);tone(813,.16,.085,.32,.73)}
function fanfare(){[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>{tone(f,.48,.13,i*.11);tone(f*2,.125,.035,i*.11)});tone(523.25,.68,.09,.45);tone(784,.7,.08,.45)}
// Meadow and pinecone illustrations.
function pine(x,y,s=1,a=0){
 at(x,y,s,a);
 path('M-2 -25Q-3 -37 3 -36L3 -24','#926039','#714222',3);
 let p=path('M0 -28C17 -28 33 8 18 22Q0 36 -18 22C-33 6 -15 -28 0 -28Z',grad(-15,-18,12,23,'#e3a257','#9c542b'),'#743e20',3.4);
 save();g.clip(p);
 for(let j=0;j<5;j++)for(let i=-2;i<3;i++){
  at(i*14+(j%2?0:7),22-10*j,.99-Math.abs(2-j)*.064);
  path('M-9 -5Q0 -14 9 -5Q6 3 0 7Q-7 3 -9 -5',grad(-3,-8,4,5,'#f8ba6b','#b26935'),'#7c4023',2.2);
  path('M-5 -3L-2 0',null,'#ffdb8b',2);restore()
 }restore();paint(p,null,'#7b4326',3);restore()
}
function grass(x,y,s,col='#85a04e'){
 at(x,y,s);path('M-13 0Q-17 -10 -23 -14Q-10 -14 -5 -6L-7 -23Q4 -21 5 -6Q11 -17 21 -18L13 -1Z',col);
 path('M-6 -2L-9 -7M0 -1L-2 -13M7 -2L13 -9',null,'#5d803a69',1.9);restore()
}
function daisies(x,y,s){
 at(x,y,s);path('M0 0Q-3 -21 -15 -27M0 0Q2 -20 17 -40',null,'#648447',3);grass(0,2,1.1);
 flower(-15,-25,.68);flower(15,-39,.83);restore()
}
function sprout(x,y,s,a=0){
 at(x,y,s,a);path('M0 0Q2 -21 19 -30',null,'#694526',4);leaf(7,-19,.5,-.21,'#9abd50');leaf(13,-24,.43,1.3,'#83b456');restore()
}
function soil(x,y,s=1){
 at(x,y,s);
 dot(0,5,76,'#9f6f39',null,0,23);
 path('M-77 7Q-83 -6 -64 -11Q-55 -25 -34 -19Q-22 -28 -4 -24Q16 -28 39 -20Q63 -24 64 -10Q81 -6 75 8Q61 19 40 16Q29 27 12 21Q-5 27 -25 21Q-49 26 -55 17Q-75 18 -77 7Z','#c28a50','#946032',2.7);
 dot(0,-4,55,'#754528',null,0,16);
 for(let i=0;i<6;i++){let a=i*.51+.28;dot(Math.cos(a)*67,Math.sin(a)*18,7,'#e1ac6d','#a57447',1.5,4)}
 restore()
}
function stump(x,y,s){
 at(x,y,s);
 dot(1,1,78,'#6b581a38',null,0,21);
 path('M-49 -74C-50 -36 -49 -28 -73 -10Q-85 0 -69 3L-42 2Q-52 25 -34 21Q-7 6 6 10Q52 34 40 9Q37 -2 58 2Q90 7 70 -10Q48 -34 49 -72Z',grad(-54,-12,60,-10,'#9f5e34','#d49357','#b97943','#90512e'),'#7d492a',3.5);
 path('M-41 -59Q-38 -36 -58 -10Q-39 -18 -33 -46M-25 -48Q-13 -27 -30 5Q-8 -7 -11 -39M8 -50Q8 -18 26 3Q14 -21 20 -52M39 -38Q46 -14 60 -8Q44 -26 46 -53','#89482788');
 path('M-28 -50Q-25 -25 -41 -9M-3 -26L-4 -13M28 -44Q29 -25 43 -13',null,'#e5ae70',3);
 sprout(46,-41,.9,.26);
 dot(0,-69,50,'#e9b574','#824929',3.6,23.5);
 dot(0,-70,44,'#ffda94','#d09353',2,19);
 dot(-2,-70,32,null,'#cd8d4e',2,13);dot(0,-70,18,null,'#d49959',2,7);dot(0,-70,6,'#d89b5d',null,1,2.8);
 path('M-36 -54l8 13l3 -10 M26 -52l8 10l1 -14','#f3c78b','#95502f',2);restore()
}
function den(x,y,s,t){
 at(x,y,s);
 dot(0,3,93,'#76502241',null,0,22);
 path('M-90 -14Q-90 19 -62 21L65 21Q96 16 87 -18Z','#efbf7a','#a8723b',2.9);
 grass(-67,-54,1.23);grass(67,-52,1.09);
 path('M-92 -12Q-107 -19 -85 -47Q-61 -94 -8 -96Q51 -104 79 -53Q117 -10 86 -10L60 -10Q30 -18 3 -13L-67 -5Z',grad(-42,-86,15,0,'#e2ac68','#b77a45'),'#8f562e',3.4);
 path('M-61 -13Q-52 -72 0 -72Q49 -70 62 -12Z',grad(0,-72,0,-12,'#553321','#8a4926'),'#9e5e2d',4);
 path('M-70 -51Q-51 -84 -10 -86M46 -71L55 -63',null,'#f4c987',5);
 pine(-37,-19,.9,-.42);pine(4,-31,1.09,.15);pine(38,-16,.94,.49);pine(-5,-6,.97,-.22);
 for(let d of [-1,1]){dot(73*d,-7,12,'#f6d099','#a36837',2.5,8);dot(58*d,6,7,'#d39861','#905830',2,4.5)}
 at(24,-86,level.goal<level.w?1:.70,.16);
 path('M0 3V-74',null,'#704524',7);path('M-1 1V-72',null,'#d29b59',3);
 let f=4*Math.sin(t/380);
 path('M3 -73 C25 -85 43 '+(-58+f)+' 68 '+(-72+f)+' L57 -52 L70 '+(-32+f)+' C42 '+(-20+f)+' 25 -45 3 -30Z','#ffde88','#895125',2.7);
 dot(0,-76,5,'#ffc86e',brown,2);pine(30,-53,.52,.38);restore();
 for(let i=0;i<3;i++){let v=.68+.31*Math.sin(t/264+i*2.4);spark(-37+i*36,-47-i%2*16,v*(i===1?14:10))}
 restore()
}
function spark(x,y,s){
 at(x,y,s/12);
 shadow(0,9,'#ffe054');path('M0 -15Q2 -2 12 0Q2 2 0 15Q-2 2 -12 0Q-2 -2 0 -15','#fffed4');restore()
}
// The guide waves, and the travelling marmot has four distinct views.
function ear(x,y,s){
 at(x,y,s);dot(0,0,13,'#c38650',ink,2.9);dot(0,0,7,'#9e5d3c');restore()
}
function eye(x,y,size,closed){
 at(x,y,size);if(closed)path('M-6 2Q0 -6 6 2',null,'#512d1d',3.8);
 else{dot(0,0,6,'#4e2c1c',null,1,7.9);dot(1,-3,2.1,'white')}restore()
}
function scarf(side=false){
 path('M-44 -77Q-1 -51 43 -78L43 -66Q25 -51 2 -48Q-32 -53 -46 -65Z','#81ad48','#5c652c',2.9);
 path('M-33 -66Q-15 -58 5 -56',null,'#bee174',3);
 at(side?32:12,-57,.95);
 path('M0 0Q-20 5 -19 27Q-3 23 0 0Q5 24 22 23Q18 4 0 0Z','#739e3e','#58612d',2.7);
 path('M-3 6L-13 19M4 6L15 17',null,'#bada71',2.7);dot(0,0,7.8,'#a1c75c','#4e6321',2.7);restore()
}
function marmot(x,y,s,d,t,guide=false,shake=0,angle=0){
 const back=d===0,side=d===1||d===3,blink=!reduced&&t%3980>3830||shake!==0;
 at(x,y,s,angle);if(d===3)g.scale(-1,1);
 const fur=grad(-45,-160,35,1,'#efb979','#d7995e','#be7946'),muzzle='#ffe0a9';
 if(side)path('M-30 -12Q-56 -8 -65 -30C-86 -21 -61 6 -27 -2Z','#aa6635',ink,3.1);
 path('M-38 -90Q-66 -30 -39 -4Q-11 11 37 -3Q61 -27 34 -92Z',fur,ink,3.3);
 if(!back)dot(side?19:0,-30,side?23:33,muzzle,null,0,41);
 if(side){
  path('M-43 -36Q-10 -44 -8 -7Q-17 2 -40 -4','#d6955c',ink,2.8);
  path('M-7 -60Q-7 -39 17 -34Q32 -32 25 -44L12 -58','#c4814a',ink,2.8);
  path('M36 -63Q50 -37 41 -36Q36 -36 33 -41','#b67946',ink,2.6)
 }else if(guide){
  path('M-38 -64Q-53 -62 -74 -34Q-79 -26 -66 -24L-35 -38',fur,ink,3.1);
  at(35,-55,1,reduced?0:Math.sin(t/320)*.1);
  path('M1 -13Q23 -15 36 -39L46 -28Q35 0 6 9',fur,ink,3.2);
  path('M34 -33Q26 -48 31 -49Q35 -50 38 -44Q36 -57 42 -57Q47 -57 46 -46Q52 -57 56 -52Q60 -47 50 -35L44 -27Z','#9d5b32',ink,2.5);restore()
 }else if(!back){
  for(let a of [-1,1]){save();g.scale(a,1);path('M43 -57Q50 -27 22 -27Q11 -30 20 -43L26 -53','#ca864e',ink,2.5);restore()}
 }else{dot(0,-12,17,'#b56e3c',ink,2.4,11);path('M-25 -37l4 7M-16 -40l3 5',null,'#a26237',2)}
 if(!back)scarf(side);else path('M-42 -74Q0 -59 41 -73L41 -61Q2 -49 -42 -63Z','#89ae47','#566f29',3);
 if(!guide&&!back)pine(side?-30:0,side?-44:-33,.63,side?-.28:.2);
 at(0,-103,1,shake+(guide?-.08:0));move(0,103);
 ear(-39,-140,.95);ear(33,-143,.9);
 path('M-50 -121Q-46 -144 -17 -151L-8 -157L-5 -153Q3 -164 8 -161L7 -155Q41 -152 50 -117L56 -103L51 -102Q61 -77 32 -69Q0 -56 -33 -69Q-63 -80 -51 -102L-56 -102Z',fur,ink,3.3);
 path('M-37 -112l-4 5M-41 -102l-3 4M-30 -137l8 -5',null,'#af693998',2.2);
 if(!back){
  dot(side?7:-33,-97,9,'#faac85',null,1,5.1);
  if(!side)dot(33,-97,9,'#faac85',null,1,5.1);
  eye(side?20:-23,-112,1,blink);if(!side)eye(23,-112,1,blink);
  path(side?'M13 -126Q17 -130 22 -127':'M-30 -126Q-26 -130 -22 -127M20 -128Q25 -131 29 -127',null,ink,2.4);
  at(side?42:0,-93,side?.87:1);
  dot(0,2,27,muzzle,side?ink:null,side?2.4:0,23);
  if(side){path('M25 -4L42 -10M26 2L41 4M24 8L37 14',null,ink,1.7);move(8,0)}
  path('M-11 -12Q-9 -19 0 -18Q13 -18 11 -11Q10 -5 0 -5Q-9 -5 -11 -12Z','#62351e');dot(-3,-14,3,'#ffd090',null,0,1.6);
  if(!side){path('M-11 3Q0 28 11 3Z','#b44f3f',ink,2);path('M-6 11Q0 6 6 11Q0 19 -6 11','#ff9893')}
  box(-5,1,10,6,2,'#fffef5',ink,1.2);
  path('M0 -6V0M-14 -2Q-10 7 0 0Q10 7 14 -2',null,ink,2.4);restore()
 }else path('M-14 -123l5 5l7 -6l8 5l7 -5',null,'#aa6739',2.4);
 restore();restore()
}
// The board has the same coordinate system in landscape and portrait.
let portrait=false,extra=0,wideSpace=0,px=1,scale=1,ox=0,oy=0,cache,raf=0,wake,ui=[],slots=[],bx,by,boardScale,sy,py,guideY;
function cell(p){
 let row=Math.floor(p/level.w),col=p%level.w,ratio=row/(level.h-1);
 const w=(mode===0?765:906)/level.w*(.893+.107*ratio),h=479/level.h;
 return {x:819+(col-(level.w-1)/2)*w,y:147+(row+.5)*h,w,h,size:Math.min(w/192,h/121)}
}
function tile(i){
 let {x,y,w,h,size}=cell(i);
 const bright=(i%level.w+Math.floor(i/level.w))%2===1;
 let border=bright?'#9bA14e':'#84954d',r=19;
 w-=13;h-=12;
 at(x,y);
 const taper=3.4,left=-w/2,top=-h/2,bot=h/2;
 function slab(z,fill,stroke,line=3.5){
  return poly([[left+taper,top+z],[-left-taper,top+z],[-left,bot+z],[left,bot+z]],r,fill,stroke,line)
 }
 shadow(8,8,'#8a5d2938');slab(16,'#bb8251','#99643b',3);flat();
 for(let k=0;k<6;k++)dot((rand()-.5)*(w-24),bot+10,rand()*3+1,'#95603866',null,0,2);
 slab(7,bright?'#a2a658':'#869e43',border);
 let p=slab(0,grad(0,top,0,bot,...(bright?['#d9df87','#cbd87e']:['#bfda85','#aec970'])),border);
 save();g.clip(p);path('M'+(left+5)+' '+(top+12)+'q5 -9 18 -8h'+(w-52),null,'#fff3af65',4);
 for(let j=0;j<4;j++){
  let xx=(rand()-.5)*w,yy=(rand()-.5)*h;dot(xx,yy,9+rand()*18,j%2?'#f2f7971f':'#76933114',null,0,5+rand()*8)
 }
 restore();
 let u=rand()>.5?1:-1,ax=(w*.5-35)*u;
 if(i%5===0||i%7===3)grass(w*(.06+rand()*.24)*u,top+2,.55+rand()*.24,bright?'#afb961':'#8eaf57');
 if(!level.logs.includes(i)&&i!==level.goal&&i!==(level.start>>2)){
  const dec=(i*5+mode)%7;
  if(dec===2||dec===3)daisies(ax,bot-12,.66*size);
  else grass(ax,bot-13,.65*size,bright?'#a2b057':'#83a250');
 }
 at(-ax,top+27,.97);path('M-10 1l-4 -8M-3 -2L-5 -13M4 0l3 -7',null,'#f6f5a26e',3.5);restore();
 restore()
}
function paw(x,y,sz,r=0,c='#966031'){
 at(x,y,sz,r);path('M-8 5Q0 -8 8 5Q13 13 0 11Q-13 13 -8 5',c);
 for(let i=0;i<4;i++){let a=(i-1.5)*.61;dot(Math.sin(a)*12,-Math.cos(a)*11+2,2.8,c,null,0,4.1)}restore()
}
function drawTrail(points,alpha){
 save();g.globalAlpha*=alpha;g.lineWidth=4;g.strokeStyle='#a26b37';dash([8,13]);
 g.beginPath();points.forEach((p,i)=>{let {x,y}=cell(p);if(!i)g.moveTo(x,y);else g.lineTo(x,y)});g.stroke();dash([]);
 for(let i=1;i<points.length;i++){
  let a=cell(points[i-1]),b=cell(points[i]),angle=Math.atan2(b.y-a.y,b.x-a.x);
  for(let u of [.32,.68]){
   let side=u<.5?-11:11;
   paw(mix(a.x,b.x,u)-Math.sin(angle)*side,mix(a.y,b.y,u)+Math.cos(angle)*side,.89,angle+PI/2)
  }
 }restore()
}
function directionArrow(x,y,rot,sz,soft=false){
 at(x,y,sz,rot);shadow(2,4,'#874a1657');
 path('M-45 -10H4V-22Q3 -29 10 -25L44 -4Q48 0 44 4L10 25Q3 29 4 22V10H-45Z',soft?'#fffad9db':'#ffda5b','#ae722a',3.2);
 flat();path('M-42 -6H8V-19L38 0',null,'#fff9d4',3);restore()
}
function facing(pos,dir,t,alpha=1){
 let {x,y,size,h,w}=cell(pos),[dx,dy]=directions[dir],len=dx?w:h;
 let dist=len*(dir===0?.94:.53)+4*Math.sin(t/305);
 let edge=advance(level,pos*4+dir,'F')<0;
 if(edge)dist=Math.min(dist,len*(dir===0?.81:.47));
 save();g.globalAlpha*=alpha;
 directionArrow(x+dx*dist,y+dy*dist,Math.atan2(dy,dx),Math.min(size*1.08,len/149),false);restore()
}
function actor(t){
 const run=phase==='run',c=cell(current>>2),d=current&3;
 let x=c.x,y=c.y+17*c.size,size=c.size,view=d,shake=0,tilt=0,heading=d-1;
 if(run){
  let u=clamp((t-motion.start)/420),f=u*u*(3-2*u);
  if(motion.op==='F'){
   let b=cell(motion.to>>2);x=mix(x,b.x,f);y=mix(y,b.y+17*b.size,f)-(reduced?0:29*Math.sin(u*PI));size=mix(c.size,b.size,f);tilt=.05*Math.sin(TAU*u)
  }else{
   let sign=motion.op==='L'?-1:1;heading+=f*sign;view=u<.5?d:(motion.to&3);
   tilt=sign*Math.sin(u*TAU)*.15;size*=1-.14*Math.sin(PI*u);y-=Math.sin(PI*u)*9;
   at(c.x,c.y);g.rotate(heading*PI/2);directionArrow(c.w*.42,0,0,.78);restore()
  }
 }else if(phase==='bonk'){
  let u=clamp((t-phaseAt)/700),push=Math.sin(Math.min(1,u*2)*PI)*25;
  x+=directions[d][0]*push;y+=directions[d][1]*push;shake=Math.sin(u*PI*6)*.19
 }else if(phase==='return'){
  let a=cell(level.start>>2),u=clamp((t-phaseAt)/390);x=mix(x,a.x,u);y=mix(y,a.y+17*a.size,u)-67*Math.sin(PI*u);
  if(u>.5)view=level.start&3
 }else if(phase==='won'){
  let u=clamp((t-phaseAt)/560);size*=1-u;y-=Math.sin(PI*u)*42+u*20;if(u>=1)return
 }
 if(phase==='plan')y+=reduced?0:2.5*Math.sin(t/390);
 if((current>>2)!==(level.start>>2)||run)dot(x,y+1,49*size,'#70431e4a',null,0,12*size);
 marmot(x,y,.81*size,view,t,false,shake,tilt);
 if(phase==='plan'||phase==='pause'||phase==='bonk'){
  const planned=mode===0&&phase==='plan'&&cards.length?preview(cards):null;
  if(planned&&planned.collision<0&&(planned.s>>2)===(current>>2))facing(current>>2,planned.s&3,t);
  else facing(current>>2,d,t)
 }
}
function field(t){
 at(bx,by,boardScale);
 const a=cell(level.goal),home=cell(level.start>>2),planning=phase==='plan';
 if(planning){
  let pr=preview(cards);
  if(!cards.length&&mode===0)drawTrail(preview(level.best.split('')).points,.31);
  else if(cards.length)drawTrail(pr.points,.48);
  if(mode===0&&cards.length&&pr.collision===-1&&(pr.s>>2)!==level.goal&&(pr.s>>2)!==(level.start>>2)){
   const p=cell(pr.s>>2);
   dot(p.x,p.y,23,'#fff8c082','#fff9d7',3,13);facing(pr.s>>2,pr.s&3,t,.6)
  }
 }else drawTrail(trail,.56);
 soil(home.x,home.y+20*home.size,home.size);
 for(let i of level.logs){let p=cell(i);stump(p.x,p.y+25*p.size,p.size*1.02)}
 if(hintEnd>t||phase==='won'){
  shadow(0,24,'#ffca00');dot(a.x,a.y+7,89*a.size,'#ffe7686e','#fff6b3',5+1.8*Math.sin(t/133),43*a.size);flat()
 }
 den(a.x,a.y+21*a.size,a.size,t);
 actor(t);
 restore()
}
function landscape(){
 const left=-ox-2,right=1602+ox,bottom=902+oy;
 save();g.globalAlpha=.67;
 path('M'+left+' 501 Q106 456 301 539 Q540 462 819 571 Q1251 469 1474 493Q1620 422 '+right+' 403V'+bottom+'H'+left+'Z',grad(0,482,0,821,'#eee6b0','#f5eac7'));
 path('M'+left+' 577 Q229 477 471 604Q823 553 1130 604Q1464 561 '+right+' 513V'+bottom+'H'+left+'Z',grad(0,507,0,946,'#dce0a3','#f5e8bd'));
 restore();
 for(let [x,y,s] of [[1518,632,1.1],[51,597,.98],[1589,581,1.4],[134,640,1.34],[369,575,.78],[1332,627,.85]]){
  grass(x,y,s,'#acbf6e');if(x>1450||x===51)daisies(x-31,y+13,s)
 }
 path('M-682 854Q-76 602 142 671Q414 768 842 668Q1290 659 1510 637Q1800 579 2225 637V1800H-682Z','#e7d69d7a');
 for(let i=0;i<25;i++){let x=rand()*1600;dot(x,690+rand()*249,rand()*7+1,'#bd9e5740',null,0,3)}
 for(let side of [0,1]){
  at(side?1600:0,890+wideSpace*.8,1);if(side)g.scale(-1,1);
  leaf(5,15,1.95,.17,'#91ab69');leaf(8,19,1.8,.88,'#91b365');leaf(36,24,1.3,1.42,'#b7c265');
  grass(118,18,1.73);daisies(75,-21,1.15);pine(152,-12,1.13,.85);pine(200,-17,.88,-.62);
  restore()
 }
}
function backdrop(){
 let ctx=g;cache=document.createElement('canvas');cache.width=canvas.width;cache.height=canvas.height;
 g=cache.getContext('2d',{alpha:false});setupContext();seed=40057;
 let glow=g.createRadialGradient(800,353,23,791,360,1190);glow.addColorStop(0,'#fffaec');glow.addColorStop(.65,'#fdf2d6');glow.addColorStop(1,'#fae9be');
 g.fillStyle=glow;g.fillRect(-ox-1,-oy-1,canvas.width/px+2,canvas.height/px+2);
 if(!portrait){at(0,wideSpace*.20);landscape();restore()}
 else{at(-300,625+extra*1.3);landscape();restore()}
 at(bx,by,boardScale);for(let i=0;i<level.w*level.h;i++)tile(i);restore();
 g=ctx
}
// Rounded controls, program strip and command cards.
const palette={
 F:['#d0e89b','#a5d268','#70963c','#37571b'],
 L:['#bde2f7','#84c5eb','#4d8cbd','#254c70'],
 R:['#ffdfa1','#ffb76d','#d5893e','#7b441e'],
 X:['#dfd2ff','#b49ce4','#8c6ac0','#50357e'],
 undo:['#ffe2c9','#f9c6b1','#d79073','#864b33'],
 go:['#ff9572','#f1694c','#c64d32','#ffffff'],
 swap:['#c0e2ef','#90cbdc','#609cb4','#295775'],
 tab:['#fff8e1','#f9e8bc','#dbb57b','#76502d'],
 on:['#98d3ed','#69b0d3','#4c8daf','#fff'],
 sun:['#ffdf85','#ffc956','#da9837','#855017']
};
function keycap(x,y,w,h,r,colors,depth=6,shine=true){
 const [a,b,c]=colors;save();shadow(5,7,'#80411332');box(x-w/2,y-h/2+depth,w,h,r,c,c,2.6);
 flat();box(x-w/2,y-h/2,w,h,r,grad(0,y-h/2,0,y+h/2,a,b),c,3);
 if(shine){
  let p=box(x-w/2+4,y-h/2+4,w-8,h-8,Math.max(r-4,3),null,'#ffffff40',2.2);
  path('M'+(x-w/2+10)+' '+(y-h/2+r*.92)+'q2 '+(-r*.5)+' '+(r*.66)+' '+(-r*.54),null,'#ffffff76',4.6)
 }restore()
}
function symbol(id,x,y,s=1,color=brown){
 at(x,y,s);
 if(id==='sound'){
  path('M-26 -9H-16L-2 -21Q2 -23 2 -18V18Q2 23 -2 21L-16 9H-26Z',color);
  path(muted?'M11 -9L27 9M27 -9L11 9':'M11 -11Q22 0 11 11M19 -20Q38 0 19 20',null,color,5)
 }else if(id==='reset'){
  path('M19 -13A24 24 0 1 1 -3 -24',null,color,6.4);path('M-6 -36L9 -24L-6 -12Z',color,color,3)
 }else if(id==='hint'){label('?',0,-4,64,color,null,0,.025)}
 else if(id==='next'||id==='go')path('M-10 -17L15 0L-10 17Z',color,color,5);
 else if(id==='stop'){box(-14,-14,28,28,5,color)}
 else if(id==='swap')path('M-20 -11H-15C-1 -11 1 11 14 11H22M14 4L22 11L14 18M-20 11H-15Q-8 11 -5 6M4 -5Q10 -12 15 -11H22M14 -18L22 -11L14 -4',null,color,4.8);
 else if(id==='X')label('×2',0,-5,43,'#fff','#7555ac',5,.018);
 else{
  if(id==='L'||id==='undo')g.scale(-1,1);
  let d=id==='F'?'M-10 28V-3H-23L0 -32L23 -3H10V28Z':id==='undo'?'M-5 -6Q-32 -2 -20 17Q-14 27 4 21Q-9 18 -9 9Q-8 2 2 4L2 16L25 -3L2 -23V-7Z':'M-28 26V11Q-28 -15 1 -15V-28L28 -6L1 15V3Q-9 3 -9 13V26Z';
  path(d,'#fffef6',color,3.7)
 }restore()
}
function card(op,x,y,w,h,selected=false,large=false){
 const pal=palette[op];const col=pal[3];
 keycap(x,y,w,h,large?20:16,pal,large?6:4,true);
 if(large&&!portrait){
  let sm=op==='undo',fs=sm?28:32;
  symbol(op,x-(sm?50:43),y,.8,pal[2]);
  label(op==='X'?'重複':words[op],x+26,y-3,fs,col)
 }else{
  let z=Math.min(w/100,h/100);
  symbol(op,x,y-14*z,.79*z,pal[2]);
  label(op==='X'?'重複':words[op],x,y+29*z,z*(op==='undo'?21:24),col)
 }
 if(selected){box(x-w/2+2,y-h/2+2,w-4,h-4,13,null,'#fffde5',4)}
}
function outline(x,y,w,h,r,t){
 const f=reduced?.6:.5+.5*Math.sin(t/142);
 save();shadow(0,12+f*9,'#ffb11c');box(x-w/2-4,y-h/2-4,w+8,h+10,r,null,'#ffba22',6+f*3);
 flat();box(x-w/2-1,y-h/2-1,w+2,h+4,r-2,null,'#fff9d4',4);restore()
}
function header(t){
 let z=portrait?.99:1;
 at(0,portrait?10:7-wideSpace*.55,z);shadow(6,8,'#98551d30');
 box(-90,28,584,100,49,'#d49a45');flat();
 box(-90,24,584,98,49,grad(0,24,0,122,'#ffde8b','#ffca64'),'#d79c45',3.4);
 box(-93,30,581,84,42,null,'#fff0b072',3);
 leaf(44,61,.39,-1.09,'#85a843');leaf(44,59,.44,.8,'#749d51');pine(44,79,.88,.15);
 label('小土撥鼠編程送松果',273,70,44,brown);restore()
}
function guidePanel(t){
 const x=portrait?315:179,y=guideY,won=phase==='won',size=portrait?.93:1;
 at(x,y,size);
 let bounce=won&&!reduced?Math.abs(Math.sin((t-phaseAt)/177))*12:0;
 if(!portrait){
  dot(-18,0,126,'#93692e32',null,0,20);grass(-117,0,1.4);grass(77,7,.97);
  soil(-19,2,1.29);marmot(-20,8-bounce,1.2,2,t,true);
  path('M-82 10Q-18 32 45 10Q35 27 -17 29Q-66 28 -82 10Z','#ca9259');daisies(-118,8,.94);grass(68,6,1);pine(78,3,.78,.42)
 }else{
  soil(-150,10,1.1);marmot(-150,15-bounce,1,2,t,true)
 }
 at(portrait?94:-2,portrait?-78:-280,1);
 shadow(4,6,'#a96d2e25');
 const d=portrait?'M-114 -61H112Q146 -61 146 -28V28Q146 61 112 61H-114Q-146 61 -146 31L-146 19Q-169 16 -177 33Q-173 1 -146 -4V-29Q-146 -61 -114 -61Z':'M-111 -59H111Q145 -59 145 -27V27Q145 59 111 59H-22Q-29 80 -57 87Q-44 73 -47 59H-111Q-145 59 -145 27V-27Q-145 -59 -111 -59Z';
 path(d,'#fffdf6','#d2aa77',3.5);flat();
 let text=guide().split('\n');
 text.forEach((s,i)=>label(s,0,(text.length===1?-2:i===0?-23:18),Math.min(30,255/s.length),brown));
 restore();restore()
}
function counter(t){
 const x=portrait?790:1420,y=portrait?guideY-145:313;
 at(x,y);
 if(phase==='won'){
  for(let i=0;i<3;i++){
   let v=clamp((t-phaseAt-120*i)/240);
   if(i<award&&v>0)star((i-1)*67,i===1?-30:-13,(i===1?41:33)*(v+.25*Math.sin(PI*v)),.15*(i-1));
   else{save();g.globalAlpha=.22;star((i-1)*67,i===1?-30:-13,i===1?41:33,.15*(i-1));restore()}
  }
  label('已送達 '+completed,0,45,28)
 }else{
  keycap(0,0,222,70,35,palette.tab,3,false);
  pine(-74,-1,.8,.22);label('已送達 '+completed,22,-3,completed<100?28:23)
 }restore()
}
function drawButton(b,t){
 const {id,x,y,w,h}=b,down=press?.id===id&&!press?.drag,glow=hintEnd>t&&id===hinted;
 let u=0;if(words[id]&&t-wiggleAt<470&&!reduced)u=Math.sin((t-wiggleAt)/29)*6*(1-(t-wiggleAt)/470);
 at(x+u,y+(down?4:0),down?.962:hover===id?1.027:1);
 if(id==='diffPlaque'){
  let p=palette.on;
  keycap(0,0,w,h,h/2,p,4,false);
  label(modes[mode],0,-2,26,p[3])
 }else if(['hint','sound','reset'].includes(id)){
  let p=id==='reset'?palette.go:id==='hint'?palette.sun:palette.tab;
  keycap(0,0,w,h,h/2,p,5);
  symbol(id,0,0,id==='sound'?.84:id==='hint'?1.03:.96,p[3]);
  label(id==='sound'?muted?'靜音':'音效':id==='reset'?'長按重來':'提示',0,h/2+23,21)
 }else if(id==='swap'){
  keycap(0,0,w,h,31,palette.swap,5);
  symbol(id,-57,0,.82,palette.swap[3]);label('換一題',22,-2,29,palette.swap[3])
 }else if(id==='go'){
  const run=phase!=='plan'&&phase!=='won',victory=phase==='won';
  keycap(0,0,w,h,27,palette.go,7);
  label(victory?'下一題':run?'停止':'出發',-19,-3,victory?31:37,'#fffef3','#bc4e332b',2);
  symbol(run?'stop':'go',victory?57:52,0,.8,'white');
 }else if(words[id])card(id,0,0,w,h,false,true);
 if(glow)outline(0,0,w,h,22,t);
 if(id==='reset'&&down&&!press.used){
  g.beginPath();g.arc(0,0,w/2+6,-PI/2,TAU*clamp((t-press.at)/800)-PI/2);g.lineWidth=8;g.strokeStyle='#68a447';g.stroke()
 }
 restore()
}
function consoleBox(t){
 const x=portrait?500:800,y=sy-(portrait?58:0),w=portrait?960:1392,h=portrait?262:151;
 save();shadow(8,10,'#8654203d');
 box(x-w/2,y-h/2+7,w,h,32,'#b8814c','#b17d46',3);flat();
 box(x-w/2,y-h/2,w,h,32,grad(0,y-h/2,0,y+h/2,'#f0cc92','#dfa669'),'#bf8851',3);
 box(x-w/2+10,y-h/2+10,w-20,h-20,23,'#fff8e7','#d3a369',3);
 box(x-w/2+15,y-h/2+15,w-30,h-30,20,null,'#fffef8',3);restore();
 label('我的指令',portrait?168:236,portrait?sy-124:sy-4,portrait?38:33);
 if(portrait)label(cards.length+' / '+level.limit,402,sy-122,30,'#a17c4c');
 const drag=press?.drag?press:null;
 for(let i=0;i<slots.length;i++){
  const b=slots[i],{x,y,w,h,id}=b;
  save();dash([9,9]);box(x-w/2,y-h/2,w,h,15,'#f8eed8','#dec497',3.5);restore();
  if(!cards[i])label(''+(i+1),x,y-3,29,'#cbb487');
 }
 for(let i=0;i<slots.length;i++){
  const {x,y,w,h,id}=slots[i];
  let error=bad===i,lit=hinted===id&&hintEnd>t,playing=active===i||active===i+1&&cards[i]==='X';
  if(cards[i]&&drag?.from!==i){
   let v=x;
   if(drag&&drag.to>=0&&drag.from<0&&i>=drag.to&&cards.length<slots.length)v=slots[i+1].x;
   if(drag&&drag.to>=0&&drag.from>=0){if(i>drag.from&&i<=drag.to)v-=slots[1].x-slots[0].x;if(i<drag.from&&i>=drag.to)v+=slots[1].x-slots[0].x}
   let f=clamp((t-addedAt)/235),pop=i===lastAdd&&!reduced?.092*Math.sin(f*PI):0;
   at(v,y-(playing?6:0),press?.id===id&&!drag ? .97 : 1+pop);card(cards[i],0,0,w,h,playing);
   if(playing||lit||error)outline(0,0,w,h,17,t);
   if(error){dot(w/2-1,-h/2+2,15,'#ffbe43',cream,2.5);label('!',w/2-1,-h/2,21,brown)}
   restore()
  }
  if(drag?.to===i)outline(x,y,w,h,17,t)
 }
}
function celebrate(){
 if(reduced)return;
 particles=Array.from({length:78},(_,i)=>({v:Math.random()*450+180,a:Math.random()*PI+PI,k:Math.random()*7+4,c:['#efa446','#ffcc46','#e98257','#99bd58','#70c6d7'][i%5]}))
}
function drawCelebration(t){
 let u=(t-phaseAt)/1000;if(u>2.3)return;
 const p=cell(level.goal);
 for(let a of particles){
  at(bx+p.x*boardScale+u*a.v*Math.cos(a.a),by+p.y*boardScale+u*a.v*Math.sin(a.a)+323*u*u,1,a.a+u*6);
  g.globalAlpha=clamp(2.6-1.3*u);box(0,0,a.k,a.k*1.54,2,a.c);restore()
 }
}
// Input targets are sized independently from the painted borders.
function layout(){
 if(!level)return;
 const was=document.activeElement?.id;
 ui=[];slots=[];
 function put(id,x,y,w,h){ui.push({id,x,y,w,h})}
 put('diffPlaque',portrait?126:109,portrait?192:177-wideSpace*.55,portrait?164:140,portrait?65:57);
 const tx=portrait?640:1288,off=portrait?135:116;
 put('sound',tx,79-wideSpace*.55,portrait?92:78,portrait?92:78);put('hint',tx+off,79-wideSpace*.55,portrait?98:86,portrait?98:86);put('reset',tx+off*2,79-wideSpace*.55,portrait?98:86,portrait?98:86);
 if(phase!=='won')put('swap',portrait?790:1420,portrait?guideY-43:422,218,72);
 put('go',portrait?815:1369,portrait?sy-123:sy,portrait?235:187,portrait?86:94);
 const length=level.limit,dist=Math.min(172,(portrait?908:902)/length),center=portrait?500:801;
 for(let i=0;i<length;i++){
  const s={id:'s'+i,x:center+(i-(length-1)/2)*dist,y:sy,w:Math.min(125,dist-14),h:portrait?101:105};
  slots.push(s);if(cards[i])ui.push(s)
 }
 const names=mode===2?['F','L','R','X','undo']:['F','L','R','undo'];
 const space=portrait?963/names.length:Math.min(258,1130/names.length);
 names.forEach((id,k)=>put(id,(portrait?500:800)+(k-(names.length-1)/2)*space,py,Math.min(space-18,portrait?195:230),portrait?116:77));
 const nav=$('controls'),text={hint:'提示',sound:muted?'打開音效':'關閉音效',reset:'長按 0.8 秒重來',go:phase==='won'?'下一題':phase==='plan'?'出發':'停止',swap:'換一題',...words};
 nav.replaceChildren();
 for(let item of ui){
  const {id,x,y,w,h}=item;let el=document.createElement('button');el.id=id;
  let desc=id==='diffPlaque'?'目前難度'+modes[mode]+'，點一下選擇難度':text[id];
  if(/^s\d/.test(id))desc='第'+(+id[1]+1)+'張，'+words[cards[+id[1]]]+'，點一下移除';
  el.textContent=desc;el.setAttribute('aria-label',desc);
  Object.assign(el.style,{left:(ox+x-w/2)*scale+'px',top:(oy+y-h/2)*scale+'px',width:w*scale+'px',height:h*scale+'px'});
  el.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&e.clientX===0&&e.clientY===0&&id!=='reset'){unlock();act(id)}});
  nav.append(el)
 }
 if(was&&$(was)?.tagName==='BUTTON')$(was).focus({preventScroll:true});
}
function resize(){
 cancel();const w=main.clientWidth,h=main.clientHeight;
 portrait=w/h<1.11;
 const W=portrait?1000:1600,H=portrait?1520:900;
 scale=Math.min(w/W,h/H);ox=(w/scale-W)/2;oy=(h/scale-H)/2;
 px=scale*(window.devicePixelRatio||1);extra=portrait?Math.min(oy,440):0;
 canvas.width=Math.round(w*px/scale);canvas.height=Math.round(h*px/scale);
 wideSpace=portrait?0:Math.min(oy,220);
 boardScale=portrait?1.079:1+wideSpace*.00034;bx=(portrait?500:819)-819*boardScale;by=portrait?193+extra*.49:-wideSpace*.11;
 guideY=portrait?1105+extra*.99:597+wideSpace*.1;sy=portrait?1314+extra*1.23:716+wideSpace*.40;py=portrait?1439+extra*1.3:845+wideSpace*.58;
 if(portrait)oy-=.73*extra;
 cache=null;layout();redraw()
}
function setupContext(){g.setTransform(px,0,0,px,ox*px,oy*px);g.lineCap='round';g.lineJoin='round'}
function redraw(){if(!raf)raf=requestAnimationFrame(render)}
function render(){
 raf=0;let t=clock();update(t);if(!cache)backdrop();
 g.setTransform(1,0,0,1,0,0);g.drawImage(cache,0,0);setupContext();
 field(t);header(t);guidePanel(t);counter(t);consoleBox(t);
 ui.forEach(b=>{if(!/^s\d/.test(b.id))drawButton(b,t)});
 if(phase==='won')drawCelebration(t);
 if(press?.drag){let p=press;at(p.x,p.y-19,1.05,.11);shadow(10,14);card(p.op,0,0,109,112,true);restore()}
 clearTimeout(wake);
 let busy=press||phase!=='plan'&&phase!=='won'||phase==='won'&&t-phaseAt<2200||t-wiggleAt<500||t-addedAt<280||t<hintEnd;
 if(busy)redraw();else wake=setTimeout(redraw,reduced?300:bad>=0?48:96)
}
function act(id,held=false){
 if(id==='sound'){muted=!muted;if(bus)bus.gain.value=muted?0:.64;tone(740);persist();layout()}
 else if(id==='reset'){
  if(held){cards=[];rewind();noise(.25,1290,.33);layout();notify('清好囉！\n再排一次吧！')}
  else notify('按住重來按鈕，\n等圓圈跑完喔！')
 }else if(id==='diffPlaque'){window.KPBDiffPicker?.open()}
 else if(id==='swap'||id==='go'&&phase==='won'){tone(660);newBoard(mode)}
 else if(phase==='won'){notify('太棒了！\n按下一題繼續玩！')}
 else if(phase!=='plan'){
  rewind();layout();notify('停好了！\n可以改卡片喔。')
 }else if(id==='hint')help();
 else if(id==='go')startRun();
 else if(id==='undo')remove(cards.length-1);
 else if(/^s\d/.test(id))remove(Number(id.slice(1)));
 else if(words[id])append(id);
 redraw()
}
function locate(x,y){
 let best='',cost=Infinity;
 for(let b of ui){
  const dx=Math.abs(x-b.x),dy=Math.abs(y-b.y);
  if(dx>b.w/2+14/scale||dy>b.h/2+14/scale)continue;
  let c=(dx/b.w)**2+(dy/b.h)**2;if(c<cost){cost=c;best=b.id}
 }return best
}
function point(e){return {x:e.clientX/scale-ox,y:e.clientY/scale-oy}}
function cancel(){if(press)clearTimeout(press.timer);press=null;hover='';redraw()}
function begin(pointer,id,x,y){
 if(press||!id)return;unlock();
 const p=press={pointer,id,x,y,ox:x,oy:y,at:clock(),used:false,drag:false,from:-1,to:-1};
 if(id==='reset')p.timer=setTimeout(()=>{if(press===p){p.used=true;act('reset',true)}},800);
 else if(phase!=='plan'&&phase!=='won'&&id!=='sound'&&id!=='swap'&&id!=='diffPlaque'){
  p.used=true;act(id)
 }
 redraw()
}
function drag(e,x,y){
 const p=press;if(!p||p.pointer!==e.pointerId||p.used)return;
 let length=Math.hypot(p.ox-x,p.oy-y)*scale;
 const source=/^s\d/.test(p.id),paletteSource=['F','L','R','X'].includes(p.id);
 if(length>8&&phase==='plan'&&(source||paletteSource)){
  p.drag=true;p.from=source?+p.id.slice(1):-1;p.op=source?cards[p.from]:p.id
 }
 if(p.drag){
  p.x=x;p.y=y;
  let to=slots.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);
  p.to=Math.abs(y-sy)>114||x<slots[0].x-110||x>slots.at(-1).x+110?-1:Math.min(slots.indexOf(to),cards.length-(source?1:0),level.limit-1);
  redraw()
 }else if(length>Math.max(18,scale*40))cancel()
}
function finish(pointer){
 let p=press;if(!p||p.pointer!==pointer)return;cancel();if(p.used)return;
 if(p.drag){
  if(p.to===-1)return;
  if(p.from>=0)moveCard(p.from,p.to);
  else if(cards.length>=level.limit)pulse('undo','卡片放滿了！\n先拿掉一張吧！');
  else{
   let a=cards.slice();a.splice(p.to,0,p.op);
   if(a.join('').includes('XX')){notify('兩張 ×2 不能相連喔！');return}
   cards=a;editDone();lastAdd=p.to;addedAt=clock();pluck(cards.length)
  }
 }else act(p.id,p.id==='reset'&&clock()-p.at>=800)
}
main.addEventListener('pointerdown',e=>{
 if(press||e.button!==0)return;
 const {x,y}=point(e),id=locate(x,y);e.preventDefault();
 if(id){main.setPointerCapture(e.pointerId);begin(e.pointerId,id,x,y)}
});
main.addEventListener('pointermove',e=>{
 const {x,y}=point(e);
 if(press)drag(e,x,y);else if(e.pointerType==='mouse'){
  let id=locate(x,y);if(id!==hover){hover=id;main.style.cursor=id?'pointer':'';redraw()}
 }
});
main.addEventListener('pointerup',e=>finish(e.pointerId));
for(let name of ['lostpointercapture','pointercancel'])main.addEventListener(name,e=>{if(press?.pointer===e.pointerId)cancel()});
main.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.repeat||press)return;
 if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key)){
  e.preventDefault();begin('key',e.target.id,0,0);return
 }
 const id=({ArrowUp:'F',ArrowLeft:'L',ArrowRight:'R',Backspace:'undo',Enter:'go','2':mode===2?'X':null,Escape:'stop'})[e.key];
 if(id&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(id==='stop'&&['plan','won'].includes(phase))return;unlock();act(id)}
});
window.addEventListener('keyup',e=>{if(press?.pointer==='key'&&['Enter',' '].includes(e.key)){e.preventDefault();finish('key')}});
window.addEventListener('blur',cancel);window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',cancel);
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);tone(612);newBoard(i);window.KPBDiffPicker?.refresh()}});
newBoard(mode,completed===0);resize();
