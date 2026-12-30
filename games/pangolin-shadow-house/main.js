'use strict';
const $=id=>document.getElementById(id), canvas=$('scene'), main=document.querySelector('main');
let g=canvas.getContext('2d',{alpha:false});
const TAU=2*Math.PI, PI=Math.PI, brown='#593820',cream='#fff5db', green='#6ee7a8';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rng=(a,b)=>a+(b-a)*Math.random();
const modes=['簡單','普通','困難'],DIFFS=['easy','normal','hard'],store=window.KPBStorage('pangolin-shadow-house'),maps=[[],[],[]],bags=[[],[],[]],last=[-1,-1,-1];
function readDiff(){const i=DIFFS.indexOf(store.get('diff'));return i>=0?i:0}
let mode=readDiff(),n=2,H=2,board=new Uint8Array(9),goal,live,good=[false,false],won=false,count=0;
let clearHint=false,hint=-1,hintEnd=0,message='',msgEnd=0,peekEnd=0,winAt=0,cheerAt=-10000,glowAt=[-1e4,-1e4],anim=[],confetti=[],press=null,hover='',muted=false,now=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{count=Math.max(0,parseInt(store.get('pangolin.done.v1'))||0); muted=store.get('pangolin.mute.v1')==='1'}catch{}
function remember(){try{store.set('pangolin.done.v1',count);store.set('pangolin.mute.v1',muted?'1':'0')}catch{}}
// Every visible signature is backed by a real sculpture. The footprint and sum
// distinguish otherwise identical silhouettes in the three-view game.
function scan(b,N){
 let L=Array(N).fill(0),R=Array(N).fill(0),mask=0,sum=0;
 for(let i=0;i<N*N;i++){
  let v=b[i],r=Math.floor(i/N),c=i%N;
  if(v){L[c]=Math.max(L[c],v);R[r]=Math.max(R[r],v);mask|=1<<i;sum+=v}
 }
 return {L,R,mask,sum};
}
function buildPool(m){
 if(maps[m].length)return;
 let N=m===2?3:2,cap=m===1?3:2, b=new Uint8Array(9),groups=new Map();
 function walk(i){
  if(i<N*N){for(let k=0;k<=cap;k++){b[i]=k;walk(i+1)}return}
  let a=scan(b,N);if(!a.sum)return;
  let key=(a.L.concat(a.R)).reduce((p,v)=>p*4+v,0);
  if(m===2)key=(key*512+a.mask)*20+a.sum;
  if(!groups.has(key))groups.set(key,{...a,b:b.slice()});
  else if(m===2)groups.set(key,null);
 }
 walk(0);maps[m]=Array.from(groups.values()).filter(Boolean);
}
function drawPuzzle(m,first){
 buildPool(m);const pool=maps[m],bag=bags[m];
 if(!bag.length){
  for(let i=0;i<pool.length;i++)bag.push(i);
  for(let i=bag.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag[bag.length-1]===last[m]){let t=bag.pop();bag.unshift(t)}
 }
 if(first){const j=bag.findIndex(k=>pool[k].L.join('')==='21'&&pool[k].R.join('')==='12');bag.push(bag.splice(j,1)[0])}
 last[m]=bag.pop();return pool[last[m]]
}
const eq=(a,b)=>a.every((v,i)=>v===b[i]);
function matches(a,t,m){return eq(a.L,t.L)&&eq(a.R,t.R)&&(m!==2||(a.mask===t.mask&&a.sum===t.sum))}
function start(m,first=false,reset=false){
 mode=m;n=m===2?3:2;H=m===1?3:2;
 if(!reset)goal=drawPuzzle(m,first);
 board.fill(0);if(first)board.set([1,1,0,0]);
 live=scan(board,n);good=[eq(live.L,goal.L),eq(live.R,goal.R)];won=false;
 anim=[];confetti=[];hint=-1;msgEnd=peekEnd=0;glowAt=[-1e4,-1e4];cheerAt=-1e4;
 say(first?'點一下，加一塊！\n讓影子填滿金框':reset?'清好了！\n再試一次吧':m===2?'底點都要放，\n數量也要剛好！':'點一下加積木，\n長按可以清空喔！',4300);
 refreshControls();invalidate();
}
function say(t,ms=3000){message=t;msgEnd=performance.now()+ms;$('status').textContent=t.replace('\n',' ');invalidate()}
function change(i,clear=false){
 if(won||i<0||i>=n*n)return;
 const old=board[i];board[i]=clear?0:(old+1)%(H+1);
 if(old===board[i])return;
 const t=performance.now();hint=-1;msgEnd=0;
 anim=anim.filter(a=>a.i!==i);anim.push({i,t,v:board[i],old});
 if(board[i])knock(board[i]);else brush();
 live=scan(board,n);let before=good;good=[eq(live.L,goal.L),eq(live.R,goal.R)];
 let aligned=false;good.forEach((v,j)=>{if(v&&!before[j]){glowAt[j]=t;aligned=true}});
 if(aligned)cheerAt=t;
 if(matches(live,goal,mode)){
  won=true;winAt=cheerAt=t;peekEnd=0;count++;remember();burst();fanfare();
  say('好棒！兩面都對齊了！\n再來一題吧！',1e10);refreshControls();
 }else if(good[0]&&good[1]){
  say(live.mask!==goal.mask?'影子對了！\n再看看底點喔！':'影子對了！\n再數數積木吧！',4000);if(aligned)chime();
 }else if(aligned){chime();say((good[0]?'左':'右')+'邊對齊了！\n再看看另一邊！')}
 updateLabels();invalidate();
}
// Minimize the remaining taps across all valid answers. Keep any existing
// blocks that can stay, even if they differ from the original example.
function help(){
 if(won)return;
 peekEnd=0;
 let best=Infinity,solution=goal.b,b=new Uint8Array(9);
 function solve(i,cost){
  if(cost>=best)return;
  if(i===n*n){if(matches(scan(b,n),goal,mode)){best=cost;solution=b.slice()}return}
  let max=Math.min(goal.L[i%n],goal.R[Math.floor(i/n)]);
  for(let h=0;h<=max;h++){b[i]=h;solve(i+1,cost+(h>=board[i]?h-board[i]:1+h))}
 }
 if(mode!==2)solve(0,0);
 let i=board.findIndex((v,j)=>v>solution[j]);
 if(i<0)i=board.findIndex((v,j)=>v<solution[j]);
 clearHint=board[i]>solution[i];hint=i;hintEnd=performance.now()+5500;
 say(board[i]>solution[i]?'長按發亮的格子，\n先清空這一疊！':'點一下亮亮的格子，\n添一塊積木！',5500);
 tone(660,.23,.07);invalidate()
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
function knock(v){let f=[0,523.25,659.25,784][v];tone(f,.16,.24,0,1.045);tone(f*2.75,.05,.06);tone(f*.5,.105,.14);noise(.038,2300,.33)}
function brush(){noise(.29,1400,.29);tone(210,.15,.065,0,1.6)}
function chime(){tone(880,.48,.095,.055);tone(1318.5,.6,.075,.17)}
function fanfare(){[523.25,659.25,784,1046.5,1174.66,1568].forEach((v,i)=>{tone(v,.57,.13,.1+i*.097);tone(v*3,.09,.023,.1+i*.097)});tone(523.25,.74,.1,.59);tone(784,.74,.08,.59)}
// Paper, stitching and timber. All artwork uses local paths and seeded grain.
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
function timber(p,x,y,w,h,amt=1){
 save();g.clip(p);
 for(let i=0;i<h/3;i++){
  let Y=y+rand()*h,k=rand()*w*.6+ x-w*.15,l=w*(.2+rand()),j=(rand()-.5)*h*.22;
  g.globalAlpha*=amt;g.lineWidth=.65+rand()*1.8;g.strokeStyle=rand()<.6?'#71381320':'#fff3c840';
  g.beginPath();g.moveTo(k,Y);g.bezierCurveTo(k+l*.35,Y+j,k+l*.5,Y-j*.6,k+l,Y+j*.22);g.stroke();g.globalAlpha/=amt
 }
 restore()
}
function paper(x,y,w,h,r,fill='#fff5df',stitch='#cb9f6f',edge='#fbe9c8'){
 save();shadow(5,7);box(x,y+3,w,h,r,'#bd9670');flat();box(x,y,w,h,r,fill,edge,3);dash([7,7]);box(x+8,y+8,w-16,h-16,Math.max(4,r-7),null,stitch,2.3);restore()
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
function sprig(x,y,s,a){
 at(x,y,s,a);path('M0 0Q-15 -64 9 -135',null,'#709350',5);
 for(let k=0;k<5;k++)leaf(k<3?-5:0,-25-k*20,.9-k*.075,k%2?.92:-.94,['#719c62','#8eb45b','#6f9f72','#a0b461','#95b05b'][k]);leaf(7,-124,.74,.32,'#abc46f');restore()
}
function meadow(){
 shadow(4,6);sprig(28,820,1.33,-.04);sprig(310,847,.95,.35);
 path('M-680 869 L-110 820 Q-16 734 50 777Q173 729 310 785Q462 821 576 954Q890 1300 890 1760L-680 1760Z',grad(0,755,0,957,'#cbd57a','#88a852'));
 for(let i=0;i<33;i++){let x=rand()*450,y=803+rand()*95+.001*(x-130)**2;path('M'+x+' '+y+'l-4 -9m10 7l4 -7',null,'#fff6a55e',3)}
 flat();sprig(10,942,1,.25);leaf(47,911,1.4,-.42,'#608957');leaf(45,916,1.1,.8,'#7ca759');
 flower(61,819,.85);flower(357,859,.97);flower(395,875,.63);flower(117,875,.59);
}
function banner(){
 save();shadow(6,8);
 path('M65 77 Q144 47 155 -28L142 -510L195 -560L182 -28Q170 12 148 39L236 -15L592 -565L626 -561L256 -12Q209 31 159 63Z','#bb8250','#906038',3);
 leaf(158,-78,1.5,-.98,'#719754');leaf(164,-85,1.22,.45,'#abc35b');leaf(273,-53,1.25,1.46,'#699658');leaf(309,-116,1.36,-.47,'#8db865');
 leaf(135,27,.8,-.81,'#acbd5e');leaf(203,16,.9,1.89,'#779d56');leaf(517,63,.9,.53,'#739d59');leaf(541,72,.96,1.1,'#a8b95b');leaf(541,80,.93,2.41,'#6b965e');
 const d='M-580 25L-18 48Q78 52 129 42Q178 39 263 43Q332 48 422 39L524 39Q547 37 547 54L544 73L553 81L546 92L549 130Q549 152 527 151Q436 145 360 152Q258 156 178 151Q62 148 -18 177L-580 193Z';
 path(d,'#9f6639','#92572a',6);flat();move(0,-4);let p=path(d,grad(0,38,13,165,'#e0b379','#d59a5d','#c3874d'),'#a06b39',3);
 timber(p,-30,36,597,139,1.5);dash([8,8]);path('M-580 35L-5 58Q118 55 161 51Q318 59 421 48L524 48Q537 48 536 61L537 128Q536 141 522 141Q417 135 330 143Q86 134 -4 163L-580 180',null,'#986132',2.7);dash([]);
 path('M1 72 Q75 72 124 61 M509 119Q528 119 548 109M52 148Q112 129 155 130',null,'#8c522858',3);
 shadow(4,3,'#6934137a');label('小穿山甲雙牆造影屋',273,94,54,'#603a24','#fff1d2',10,.008);restore()
}
function mat(){
 at(870,661,1);g.transform(1,.54,-1,.54,0,0);
 const palette=['#edaf91','#93bab2','#f0ca85','#a2bcc9','#e8a387','#a1c789'];
 shadow(8,10);box(-345,-345,690,690,9,'#bf945e','#f6dca4',10);flat();
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  let x=i*115-345,y=j*115-345;
  box(x,y,115,115,2,palette[(i*2+j*3+i*j)%6],'#85634066',1.7);
  for(let u=0;u<115;u+=38.34){box(x+u,y,19,115,0,'#fff9eb20');box(x,y+u,115,19,0,'#fff9eb22')}
  dash([8,8]);box(x+6,y+6,103,103,2,null,'#926a504d',3);box(x+6,y+5,103,103,2,null,'#fff2d7cc',2);dash([])
 }restore()
}
// A hand-cut pangolin, drawn in layers so the arm, scarf and eyes move separately.
function scalePlate(x,y,r,a,t){
 at(x,y,r,a);path('M-21 -9 Q0 -27 21 -10Q21 10 2 26Q-19 13 -21 -9Z',grad(0,-17,0,24,t?'#daad6a':'#c48c52',t?'#b67c41':'#995e36'),'#744324',2.8);
 path('M-15 -7Q-2 -18 14 -8',null,'#ffe4a79c',3);path('M-11 3L-3 13M2 3L5 9',null,'#87512760',2);restore()
}
function mascot(t){
 let k=Math.max(0,1-(t-cheerAt)/(won?2700:1200)),hop=reduced?0:k*27*Math.abs(Math.sin((t-cheerAt)*.009));
 at(16,526-hop,.98);
 dot(161,323+hop,133,'#5a48193b',null,1,17);
 let ink='#673c24';
 const tail='M137 191Q94 269 8 268Q-2 272 11 285Q69 339 161 292Z',
 body='M173 110Q92 126 85 211Q76 264 115 288L123 313Q135 328 173 318L169 301L199 299Q207 323 239 312Q250 309 239 292L230 280Q261 209 209 149Z',
 head='M105 115Q86 23 181 11Q239 4 266 71Q270 83 295 89Q312 96 293 119Q272 148 215 155Q141 167 105 115Z';
 shadow(6,7);[tail,body,head].forEach(d=>path(d,'#e2b377','#f9dfad',13));flat();
 let p=path(tail,'#b37b45',ink,4);save();g.clip(p);
 for(let j=0;j<2;j++)for(let i=0;i<5;i++)scalePlate(131-28*i+j*13,260+j*28+i*5,.82-i*.065,1.04,i%2);restore();
 p=path(body,'#d9a463',ink,4);
 path('M185 142 C172 178 145 188 157 250 Q169 311 227 282 Q261 220 212 161Z',grad(175,149,231,292,'#f5c98c','#ffdfa6','#e8b77c'),'#ac713d',2.5);
 path('M128 300L140 314L145 304L157 317L162 308M212 304L216 295L228 308L230 298L239 304','#ffdfa9',ink,2);
 save();g.clip(p);for(let j=4;j>=0;j--)for(let i=0;i<3;i++)scalePlate(81+i*31+Math.sin(j*2)*8,147+j*30,.98,.34-i*.21,(i+j)%2);restore();
 at(216,178,1,k*.3*Math.sin(t*.018)-.1);
 path('M-6 13Q27 41 57 16Q83 -9 81 -30Q77 -46 68 -31Q69 -53 56 -40L51 -30Q42 -44 38 -34L37 -16Q20 4 0 -16','#b17a44',ink,4);
 path('M43 -14Q58 -5 73 -11L81 -31Q77 -46 68 -31Q69 -53 56 -40L51 -30Q42 -44 38 -34Z','#ffe0aa',ink,2.7);
 path('M15 14Q32 27 47 5Q28 6 21 -2','#d8a463',ink,2.4);restore();
 path('M118 167 Q87 147 69 161Q80 183 107 182Q78 185 77 212Q109 204 119 185','#f7bf54',ink,3.5);
 let scarf=path('M109 133Q157 167 237 141Q229 180 212 205Q208 214 199 210L112 165Q101 153 109 133Z','#ffdb87',ink,4);
 save();g.clip(scarf);move(110,134);g.rotate(.33);for(let i=-3;i<9;i++){box(i*17,-60,8,162,0,'#df7d2890');box(-22,i*17,160,8,0,'#df7d2890')}restore();
 path('M111 149Q177 186 231 157',null,'#834728',3);
 path('M129 178Q117 214 154 234L178 237L171 227L182 225L168 213L159 195','#b47a41',ink,3.4);
 scalePlate(147,206,.72,-.55,true);
 path('M167 227L180 234L175 223L185 224L172 211','#ffeac4',ink,2.6);
 at(183,127,1,k*.064*Math.cos(t*.013));move(-183,-127);
 p=path(head,grad(170,60,237,151,'#ffdfa9','#ffdfab','#f1bb7f'),ink,4);
 save();g.clip(p);
 let cap=path('M89 124Q116 130 157 91Q182 49 214 65Q247 87 271 82L257 3L116 -4L85 57Z','#b77740',ink,4);
 g.clip(cap);for(let j=3;j>=0;j--)for(let i=0;i<6;i++)scalePlate(94+i*34-j*5,6+j*27+.002*(i*34-70)**2,.94,-.68,(i+j)%2);restore();
 path(head,null,ink,4);
 path('M165 103C130 110 128 66 153 72Q165 73 171 84','#f9d39c',ink,3.2);
 path('M160 97Q144 94 149 83Q159 78 166 91','#df9172');
 dot(195,117,15,'#ef9470aa',null,0,10);
 path('M205 77Q212 70 220 76',null,ink,3.4);
 if(k>.05||(!reduced&&t%4750>4620))path('M204 98Q214 85 224 98',null,ink,4.5);
 else{dot(214,96,9,'#41271f',null,0,12);dot(217,91,3.5,'#fffefa');dot(212,101,1.7,'#e7bb8a')}
 path('M271 94Q289 83 298 95Q303 103 289 111Q279 110 271 94Z','#b96447',ink,3);
 dot(292,97,2.6,ink);dot(281,98,2,ink);
 path('M239 117Q251 125 265 119Q250 142 239 117','#8b392c',ink,2.7);
 path('M246 125Q251 121 257 125Q252 131 246 125','#ef9176');restore();restore()
}
// Two taped blueprint walls in independent oblique coordinate systems.
const CX=870,CY=609,S=Math.sin(35*PI/180), W=450, GW=383;
function wallSpace(j){move(CX,0);g.transform(j?1:-1,S,0,.82,0,0)}
function tape(x,y,a){
 at(x,y,1,a);let p=path('M-41 -12L-37 -8L-42 -4L-38 0L-41 3L-38 8L-41 12H42L38 8L42 4L39 0L42 -5L39 -8L41 -12Z','#fff2cb93','#ffedc574',1);timber(p,-41,-12,83,24,.64);restore()
}
function wallBase(j){
 save();wallSpace(j);
 shadow(9,12,'#53251061');
 box(0,37,W+14,401,18,'#9a623b','#80512e',4);flat();
 box(0,37,W+12,397,17,'#82522f','#d4a16a',3);
 let teeth='M16 47';for(let i=0;i<36;i++)teeth+='l6 -8l6 8';
 path(teeth,null,'#ebc18b',2.6);
 for(let i=0;i<31;i++)path('M451 '+(57+i*12)+'l8 6l-8 6',null,'#e6b77e',2.5);
 const p=box(2,47,W,391,15,grad(4,48,W,420,'#bf8751','#dead76','#c28a58'),'#996338',2.7);
 save();g.clip(p);for(let i=0;i<145;i++){let x=rand()*454;box(x,47,rand()*4,400,0,i%2?'#fff4c014':'#4e22180d')}restore();
 shadow(3,4,'#60382480');box(21,68,410,350,5,grad(30,394,361,64,'#214368','#2b5b84','#376b93'),'#75462b',1.8);flat();
 box(34,81,384,324,3,null,'#c3e7ec82',2);
 for(let i=0;i<17;i++)path('M36 '+(90+i*19)+'h381',null,'#fffef00d');
 for(let i=0;i<20;i++)path('M'+(40+i*19)+' 81v322',null,'#ffffeb0f');
 tape(35,82,-.76);tape(413,80,.77);tape(414,405,-.77);tape(33,405,.78);
 restore()
}
function silhouette(A,x,y,w,h,cap,rad,fill,stroke,line){
 let cw=w/A.length,step=h/cap;
 for(let i=0;i<A.length;){
  if(!A[i]){i++;continue}
  let pts=[[x+i*cw,y],[x+i*cw,y-step*A[i]]];
  do{
   let v=A[i++];if(v!==A[i]){pts.push([x+i*cw,y-step*v]);if(A[i])pts.push([x+i*cw,y-step*A[i]])}
  }while(A[i]);
  pts.push([x+i*cw,y]);poly(pts,rad,fill,stroke,line)
 }
}
function grid(x,y,w,h,cols,rows,c,width,all=true){
 for(let i=all?0:1;i<cols+(all?1:0);i++)path('M'+(x+i*w/cols)+' '+y+'v-'+h,null,c,width);
 for(let i=all?0:1;i<rows+(all?1:0);i++)path('M'+x+' '+(y-h*i/rows)+'h'+w,null,c,width)
}
function wall(j,t){
 let a=j?goal.R:goal.L,b=j?live.R:live.L,ok=good[j],q=clamp(1-(t-glowAt[j])/1200),pulse=q*Math.sin(q*PI*4);
 save();wallSpace(j);
 const x=48,y=388,w=355,h=239;
 if(ok){shadow(0,13+6*pulse,'#7befb7');box(26,73,400,340,5,null,green,4+2*pulse);flat()}
 save();move(226,108);g.scale(1,1.095);if(!j)g.scale(-1,1);
 if(ok){
  shadow(2,3);box(-102,-21,204,42,21,'#2d925f','#b3ffbf',3);flat();
  path('M-78 0l8 8l16 -18',null,'#faffd5',6);label('對齊！',24,-2,27,'#fffde8');
 }else{
  path('M-160 0h39M121 0h39',null,'#cde6eeaa',2.4);
  label(j?'右牆投影（側視）':'左牆投影（正視）',6,-3,26,'#fff6da')
 }restore();
 silhouette(a,x,y,w,h,H,9,ok?'#71ffba34':'#ffe29922',null,0);
 silhouette(b,x,y,w,h,H,8,grad(45,145,377,380,'#35345c','#3b3658','#55415b'),ok?'#8df8bf':'#b3d8e8',3);
 dash([9,8]);grid(x,y,w,h,n,H,'#e9f6ff68',2.1);dash([]);
 shadow(0,ok?17:9,ok?'#68ffa8':'#ffbf42a8');
 silhouette(a,x,y,w,h,H,9,null,ok?'#98ffae':'#ffcf6e',ok?7:6);flat();
 silhouette(a,x,y,w,h,H,9,null,ok?'#e2ffbe':'#ffe9a5',2);
 if(ok&&(won||q>0)&&!reduced){let v=(t%2400)/2400;for(let k=0;k<4;k++){
  let u=(v+k*.27)%1;at(49+u*348,k%2?132:398,.25+Math.sin(u*PI)*.65);path('M0 -12Q1 0 10 0Q0 1 0 12Q-1 0 -10 0Q-1 -1 0 -12','#fffdd4');restore()
 }}
 restore()
}
const diamond=(x,y,a,b)=>[[x,y-b],[x+a,y],[x,y+b],[x-a,y]];
function platform(){
 save();let a=438,b=a*S;
 shadow(12,15,'#51291577');poly(diamond(CX,CY+34,a,b),26,'#ab703f','#90552f',6);flat();
 for(let i=32;i>=0;i-=2)poly(diamond(CX,CY+i,a,b),26,grad(415,0,1312,0,'#b67540','#edbe82','#b47b47','#cb925a','#92552b'),i===0?'#9b6132':null,3);
 for(let i=1;i<6;i++)path('M446 '+(CY+i*5)+'L848 '+(CY+231+i*5)+'Q870 '+(CY+242+i*5)+' 892 '+(CY+231+i*5)+'L1294 '+(CY+i*5),null,i%2?'#78401846':'#ffe7b540',1.6);
 let p=poly(diamond(CX,CY,a,b),25,grad(674,536,981,804,'#d9a467','#f9dba5','#efc88a'),'#905a36',3.6);
 save();g.clip(p);move(CX,CY);g.transform(1,S,-1,S,0,0);let z=box(-233,-233,466,466,5,'#fff1c10b');timber(z,-245,-240,500,490,1.4);restore();
 poly(diamond(CX,CY-1,a-6,b-4),22,null,'#ffedbf',3.2);poly(diamond(CX,CY,GW,GW*S),12,null,'#a06438',5);
 let u=GW/n;for(let k=1;k<n;k++){
  let x=u*k,y=S*x;
  for(let d of [-1,1])path('M'+(CX+d*x)+' '+(CY-GW*S+y)+'l'+(-GW*d)+' '+(GW*S),null,'#ac7847',3.2)
 }
 for(let d of [-1,1]){at(CX+205*d,CY+112,1);g.transform(1,-S*d,0,1,0,0);box(-8,11,16,5,2.5,'#a26e41');restore()}
 restore()
}
function geom(i){
 let u=GW/n,r=Math.floor(i/n),c=i%n;
 return {x:CX+(r-c)*u,y:CY+(r+c+1-n)*u*S,u,a:u*(mode===1?.74:.815),b:u*(mode===1?.74:.815)*S,z:u*(mode===1?.47:.569)}
}
const colors=[
 ['#ffdfa0','#edbb78','#dca362','#c1864a','#a76436','#8b542c'],
 ['#ffdf77','#ffd769','#efb449','#e4a63c','#c58629','#945425'],
 ['#a5ddc6','#83c8b3','#6db3a5','#539c93','#428780','#386658'],
 ['#ffb28d','#ff996d','#f1805d','#e17051','#c94f3d','#93462d'],
 ['#fff0be','#ffdfa2','#edc183','#eeb97d','#cf9157','#a36336']
];
function block(x,y,a,b,z,col,face,t,i){
 let [top,l1,l2,r1,r2,line]=colors[col],r=8;
 at(x,y);g.scale(a/100,a/100);let h=z*100/a,B=b*100/a;
 let base=poly([[0,-h-B],[100,-h],[100,0],[0,B],[-100,0],[-100,-h]],r,grad(-100,-h,98,0,l1,r2),line,4.5);
 save();g.clip(base);
 for(let d of [-1,1]){
  save();g.transform(d,-B/100,0,1,0,B);
  let p=box(0,-h,101,h+1,1,grad(0,-h,100,0,...(d===1?[r1,r2]:[l1,l2])));
  save();g.clip(p);for(let k=0;k<22;k++){
   let v=(k*5.27+i*8.31)%103;
   path('M'+v+' 5 q'+(Math.sin(k)*7)+' -33 '+(Math.cos(v)*4)+' -83',null,k%3?'#69321312':'#fff3ce38',k%2?1.5:2.8)
  }restore();
  path('M3 -3H96V-69',null,d===1?'#6e341642':'#7d45271e',4);
  if(d===(x<CX?-1:1)&&face){
   if(d===1){move(100,0);g.scale(-1,1)}
   move(50,-h*.5);
   if(!reduced&&((t+i*953)%5170)>5020)path('M-28 -4q5 -6 10 0M18 -4q5 -6 10 0',null,'#623519',3.8);
   else for(let v of [-21,21])dot(v,-5,4.7,'#60351e',null,0,7.2);
   path('M-11 5Q0 20 11 5',null,'#62351e',4.2);
   for(let v of [-31,31])dot(v,6,6,'#ed80526e',null,0,3)
  }restore()
 }
 path('M0 '+(B-h)+'V'+(B-5),null,'#ffedbb77',5);
 let p=poly(diamond(0,-h,101,B),6,grad(-71,-h-30,70,-h+25,top,l1),'#fff5cdac',4);
 save();g.clip(p);move(0,-h);g.transform(1,-S,1,S,0,0);
 for(let k=0;k<20;k++){let v=k*5.7-52;path('M-65 '+v+'q37 '+Math.sin(k)*6+' 70 0t69 0',null,k%3?'#783d1819':'#fffee147',1.7)}restore();
 restore();paint(base,null,line,3.6);restore()
}
function ring(x,y,a,s,c='#ffba1b'){
 shadow(0,13,c);poly(diamond(x,y,a,a*S),10,'#ffe07037','#fff5bd',10*s);flat();poly(diamond(x,y,a,a*S),10,null,c,5*s)
}
function peg(x,y,lit,required,s=1){
 at(x,y,s);if(lit){shadow(0,15,'#ffb700');dot(0,0,27,'#ffdb55','#fffbdd',5,16);flat()}
 dot(0,2,required?16:12,'#ffedc5',null,0,required?10:7);
 dot(0,0,required?16:12,grad(0,-9,0,9,'#91522c','#c58a53'),null,0,required?10:7);
 if(required)dot(0,1,9,lit?'#fffdc5':'#ffcc50',null,0,5);restore()
}
function cells(t){
 let peek=peekEnd>t;
 for(let i=0;i<n*n;i++){
  let {x,y,u,a,b,z}=geom(i),req=!!(goal.mask&(1<<i));
  if(mode!==2||req)peg(x,y,peek&&req,mode===2);
  if(peek&&req)ring(x,y,u*.86,.87);
  if(!won&&!peek&&(hover==='c'+i||(press&&press.id==='c'+i)))poly(diamond(x,y,u-6,(u-6)*S),8,'#fff4bc70','#fff2c8',3)
 }
 let order=Array.from({length:n*n},(_,i)=>i).sort((a,b)=>(a%n+Math.floor(a/n))-(b%n+Math.floor(b/n)));
 for(let i of order){
  let {x,y,u,a,b,z}=geom(i),v=board[i],ani=anim.find(q=>q.i===i),hinted=hint===i&&t<hintEnd;
  if(hinted)ring(x,y,u*.96,1);
  if(!v)continue;
  save();if(peek)g.globalAlpha=.06;
  shadow(6,9,'#5c310b90',2);poly(diamond(x,y+4,a,b),9,'#89492677');flat();
  for(let k=0;k<v;k++){
   let j=ani&&k===v-1&&!reduced?clamp((t-ani.t)/290):1;
   let y0=y-k*z-32*(1-j)**3+6*Math.sin(j*PI*3)*(1-j);
   let col=(i*3+2*k+2)%5;
   if(i===1&&k===0&&n===2)col=1;
   block(x,y0,a,b,z,col,k===v-1,t,i)
  }
  restore()
 }
 if(peek){
  for(let i=0;i<n*n;i++){let {x,y}=geom(i);if(mode===2&&(goal.mask&(1<<i)))peg(x,y,true,true,1.3);
   if(hint===i&&t<hintEnd)ring(x,y,u*.82,1.1,'#f59824');
   if(board[i]){dot(x,y-2,20,mode===2&&!(goal.mask&(1<<i))?'#cb7352':'#467967','#fff6df',3);label(''+board[i],x,y-4,25,'#fff5dc')}
  }
 }else if(hint!==-1&&t<hintEnd){
  let {x,y,a,z}=geom(hint);y-=board[hint]*z;
  ring(x,y,a*(1+.045*Math.sin(t/147)),1);dot(x,y,22,'#f9b636','#fff7d9',4);label(clearHint?'－':'＋',x,y-3,31,'#753b15')
 }
 anim=anim.filter(q=>t-q.t<650);
 for(let q of anim){let {x,y,z,a}=geom(q.i),u=clamp((t-q.t)/650);
  if(!q.v||peek||reduced)continue;
  save();g.globalAlpha=Math.min(1,(1-u)*3);shadow(3,4);label('+1',x+a*.54,y-z*q.v-20-u*54,37,'#fff9d8','#8a492d',6);restore()
 }
}
// Invert the exact drawn diamonds and vertical faces. Occluding cubes get first dibs.
function hitCell(X,Y){
 for(let d=2*n-2;d>=0;d--)for(let r=n-1;r>=0;r--){
  let c=d-r;if(c<0||c>=n)continue;
  let i=r*n+c,{x,y,u,a,b,z}=geom(i),v=board[i],dx=Math.abs(X-x),dy=Y-y;
  if(v&&dx<=a&&dy>=-v*z-b+dx*S&&dy<=b-dx*S)return i;
  if(dx+Math.abs(dy)/S<=u)return i;
 }return -1
}
// Stitched controls and miniature reference silhouettes.
let extra=0,cw,ch,px,scale,ox,oy,portrait,stageX,stageY,helperX,helperY,base,grain,buttons=[],scheduled=0,wakeTimer;
function icon(id,x,y,s=1,color=brown){
 at(x,y,s);
 if(id==='sound'){
  path('M-26 -9H-16L-2 -21Q2 -23 2 -18V18Q2 23 -2 21L-16 9H-26Z',color);
  path(muted?'M11 -9L27 9M27 -9L11 9':'M11 -11Q22 0 11 11M19 -20Q38 0 19 20',null,color,5)
 }else if(id==='reset'){
  path('M19 -13A24 24 0 1 1 -3 -24',null,color,7);path('M-7 -36L10 -24L-7 -12Z',color,color,3)
 }else if(id==='hint'){label('?',0,-5,58,color,null,0,.048)}
 else if(id==='next'||id==='skip'){
  if(id==='next')path('M-10 -17L15 0L-10 17Z',color,color,5);
  else path('M-20 -11H-15C-1 -11 1 11 14 11H22M14 4L22 11L14 18M-20 11H-15Q-8 11 -5 6M4 -5Q10 -12 15 -11H22M14 -18L22 -11L14 -4',null,color,4.6)
 }else if(id==='peek'){
  path('M-26 0 Q0 -32 26 0Q0 32 -26 0Z',null,color,4);dot(0,0,10,color);dot(3,-3,3,cream)
 }restore()
}
function drawButton(o,t){
 let {id,x,y,w,h}=o,down=press&&press.id===id;
 at(x,y+(down?4:0),down?.965:hover===id?1.03:1,o.rot||0);
 if(id==='diffPlaque'){
  paper(-w/2,-h/2,w,h,17,'#89c2ad','#45846e','#daeed2');
  label(modes[mode],0,-2,31,'#214f44')
 }else if(['hint','sound','reset'].includes(id)){
  let red=id==='reset',blue=id==='hint',r=w/2-3;
  shadow(5,7);dot(0,4,r,red?'#bc6241':'#bb9061','#bc916a',2);flat();
  dot(0,0,r,red?'#f29b78':blue?'#f9ce72':'#fff0cf',red?'#f7c2a1':blue?'#ffe4a0':'#f4d5a4',3);
  dash([6,6]);dot(0,0,r-7,null,red?'#bc5e41':'#b5884f',2.4);dash([]);
  icon(id,0,0,red?1.06:blue?1:.85,red?'#813e29':'#79502f');
  label(red?'長按重來':blue?'提示':muted?'靜音':'音效',0,r+22,22);
 }else{
  let next=id==='next',peek=id==='peek';
  paper(-w/2,-h/2,w,h,19,next?'#83c599':peek?'#fff1d4':'#a6d3dc',next?'#377856':peek?'#cea476':'#558a9b',next?'#ccedba':peek?'#fce5c3':'#daeced');
  const c=next?'#164831':peek?'#694125':'#274c5d';
  const str=next?'下一題':peek?(peekEnd>t?'看積木':mode===2?'查看底點':'俯視積木'):'換一題';
  label(str,next?-20:21,-2,next?36:peek?27:30,c);
  icon(id,next?72:peek?-59:-53,0,peek?.71:.86,c)
 }restore()
}
function legend(x,y){
 at(x,y,portrait?1.23:1,.019);paper(-109,-106,218,212,23);
 tape(-4,-106,-.055);
 label('目標剪影',0,-70,27);
 for(let j=0;j<2;j++){
  save();move(j?50:-50,0);
  let a=j?goal.R:goal.L.slice().reverse(),w=78,h=H===3?102:77,Y=H===3?55:42;
  box(-w/2,Y-h,w,h,6,'#f0dfbd','#d3b17b',2);
  silhouette(a,-w/2,Y,w,h,H,4,'#86522e','#784124',2);
  grid(-w/2,Y,w,h,n,H,'#e8c686',2,false);
  if(good[j]){dot(34,Y-h,13,'#5ca365','#fff8dc',3);path('M28 '+(Y-h)+'l4 4l8 -9',null,'#fff9e7',3)}
  label(j?'側視':'正視',0,77,22,'#744a29');restore()
 }restore()
}
function badge(x,y,w,budget){
 at(x,y,1,budget?.018:-.025);paper(-w/2,-31,w,62,19,'#fff4d9','#dcb789');
 if(!budget){star(-w/2+35,-1,22,-.1);label('已建造 '+count,20,-2,count>999?22:26)}
 else label('積木 '+live.sum+' / '+goal.sum,0,-2,25,live.sum===goal.sum?'#38825b':brown);restore()
}
function speech(x,y,t){
 at(x,y,1,-.022);shadow(6,7);let p='M-112 -70Q-160 -70 -160 -28L-160 25Q-160 70 -113 70L30 70Q43 87 25 109Q66 97 76 70L116 70Q160 70 160 24L160 -24Q160 -70 110 -70Z';
 path(p,'#fff8e6','#f3dfbe',3);flat();save();g.scale(.94,.88);dash([8,8]);path(p,null,'#d6ae7c',2.8);restore();
 let msg=msgEnd>t?message:good[0]&&good[1]?'底點和數量，\n也要對上喔！':mode===2?'對齊兩面牆，\n別忘了底點喔！':'堆好積木，\n對齊影子喔！';
 msg.split('\n').forEach((s,i)=>label(s,0,i?20:-23,Math.min(34,268/s.length)));restore()
}
function burst(){
 if(reduced)return;
 for(let j=0;j<95;j++)confetti.push({x:j<58?helperX+178:CX+stageX,y:j<58?helperY+130:CY+stageY,vx:rng(-410,420),vy:rng(-810,-340),a:rng(0,6),s:rng(4,10),color:['#ffd344','#efa93b','#eb835e','#79bda3','#ffcf58'][j%5]})
}
function prize(t){
 let u=(t-winAt)/1000;
 for(let p of confetti){
  if(u>2.3)break;
  at(p.x+p.vx*u,p.y+p.vy*u+425*u*u,1,p.a+u*7);g.globalAlpha=clamp((2.3-u)*2);box(0,0,p.s*1.8,p.s,2,p.color);restore()
 }
 let b=buttons.find(o=>o.id==='next');if(!b)return;
 for(let i=-1;i<=1;i++){
  let r=clamp((u-(i+1)*.105)*4),amp=reduced?1:r+.26*Math.sin(PI*r);
  if(amp)star(b.x+i*62,b.y-105+14*Math.abs(i),(i?32:42)*amp,i*.21)
 }
}
function createGrain(){
 let a=document.createElement('canvas');a.width=a.height=360;let c=a.getContext('2d'),d=c.createImageData(360,360);
 for(let i=0;i<d.data.length;i+=4){let v=rand();d.data[i]=v>.5?255:68;d.data[i+1]=v>.5?246:39;d.data[i+2]=v>.5?225:18;d.data[i+3]=Math.abs(v-.5)*18}
 c.putImageData(d,0,0);
 for(let j=0;j<560;j++){c.fillStyle=j%2?'#885a3221':'#ffffff49';c.fillRect(rand()*360,rand()*360,rand()*2+.4,rand()*1.7+.4)}
 grain=g.createPattern(a,'repeat')
}
function setup(){
 cw=main.clientWidth;ch=main.clientHeight;
 portrait=cw/ch<1.11;
 let logicalW=portrait?1060:1600,logicalH=portrait?1540:900;
 scale=Math.min(cw/logicalW,ch/logicalH);ox=(cw/scale-logicalW)/2;oy=(ch/scale-logicalH)/2;
 px=scale*(window.devicePixelRatio||1);
 canvas.width=Math.round(cw*px/scale);canvas.height=Math.round(ch*px/scale);
 extra=portrait?Math.min(oy,380):0;stageX=portrait?-340:0;stageY=portrait?210-.19*extra:0;
 helperX=portrait?6:16;helperY=portrait?1190+.68*extra:526;
 press=null;hover='';refreshControls();invalidate()
}
function layout(){
 let list=[];
 function add(id,x,y,w,h,rot=0){list.push({id,x,y,w,h,rot})}
 if(portrait)add('diffPlaque',134,208-.61*extra,170,81,-.02);
 else add('diffPlaque',120,209,144,67,-.02);
 const X=portrait?702:1293,Y=76-.67*extra;
 add('sound',X,Y,portrait?100:87,portrait?100:87);
 if(!won)add('hint',X+(portrait?134:114),Y,portrait?106:93,portrait?106:93);
 add('reset',X+(portrait?268:229),Y,portrait?110:101,portrait?110:101);
 let x=portrait?520:1460;
 if(won)add('next',x,portrait?1446+.56*extra:707,portrait?255:225,portrait?110:88,-.026);
 else{
  add('peek',x,portrait?1309+.56*extra:619,portrait?245:209,portrait?93:70,.025);
  add('skip',x,portrait?1435+.56*extra:718,portrait?245:209,portrait?95:74,-.02)
 }
 return list
}
function updateLabels(){
 for(let i=0;i<n*n;i++){$('c'+i)?.setAttribute('aria-label','第'+(Math.floor(i/n)+1)+'列第'+(i%n+1)+'格，'+board[i]+'塊'+(mode===2&&(goal.mask&(1<<i))?'，有底點':''))}
}
function refreshControls(){
 if(!scale)return;
 base=null;buttons=layout();let layer=$('controls');layer.replaceChildren();
 const names={diffPlaque:'目前難度'+modes[mode]+'，點一下選擇難度',hint:'提示',reset:'長按 0.8 秒重來',sound:muted?'開啟音效':'關閉音效',next:'下一題',peek:mode===2?'查看底點':'俯視積木',skip:'換一題'};
 function add({x,y,w,h,id},cell){
  let el=document.createElement('button');el.id=id;el.setAttribute('aria-label',names[id]||id);
  Object.assign(el.style,{left:(ox+x-w/2)*scale+'px',top:(oy+y-h/2)*scale+'px',width:w*scale+'px',height:h*scale+'px'});
  if(cell)el.style.pointerEvents='none';
  el.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&e.clientX===0&&e.clientY===0&&id!=='reset'){unlock();act(id)}});layer.append(el)
 }
 buttons.forEach(b=>add(b,false));if(!won)for(let i=0;i<n*n;i++){let {x,y,u}=geom(i);add({id:'c'+i,x:x+stageX,y:y+stageY,w:u,h:u*.53},true)}
 updateLabels()
}
function resetContext(){g.setTransform(px,0,0,px,ox*px,oy*px);g.lineJoin='round';g.lineCap='round'}
function backdrop(){
 seed=778;let ctx=g;base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;g=base.getContext('2d',{alpha:false});resetContext();
 let p=g.createRadialGradient(786,403,36,773,447,1095);p.addColorStop(0,'#fff9e8');p.addColorStop(.7,'#fbf3df');p.addColorStop(1,'#eedbbd');
 box(-ox-1,-oy-1,cw/scale+2,ch/scale+2,0,p);
 at(stageX,stageY);mat();wallBase(0);wallBase(1);restore();
 at(0,portrait?664+.68*extra:0);meadow();restore();
 at(0,-.67*extra);banner();restore();
 if(!portrait){
  save();shadow(3,5);path("M1468 918Q1550 853 1617 868L2130 733V1410H1080Z","#a8bd6d");sprig(1572,950,1.24,-.22);sprig(1500,952,1.03,-.6);
  leaf(1601,903,1.32,-.88,'#abc06a');leaf(1561,921,1.04,.34,'#68956f');flower(1517,866,.92);flower(1574,819,.69);restore();
  save();shadow(6,7);block(1408,849,64,30,62,3,false,0,0);block(1321,889,58,27,56,4,false,0,0);restore();
 }
 g=ctx;createGrain()
}
function invalidate(){if(!scheduled)scheduled=requestAnimationFrame(render)}
function render(){
 scheduled=0;now=performance.now();let t=now;
 if(!base)backdrop();
 g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);resetContext();
 at(stageX,stageY);wall(0,t);wall(1,t);platform();cells(t);restore();
 at(helperX-16,helperY-526);mascot(t);restore();
 speech(portrait?203:207,portrait?1093+.59*extra:413,t);
 badge(portrait?624:120,portrait?216-.61*extra:297,188,false);
 if(mode===2)badge(portrait?858:310,portrait?216-.61*extra:297,169,true);
 legend(portrait?868:1460,portrait?1360+.56*extra:430);
 buttons.forEach(b=>drawButton(b,t));if(won)prize(t);
 if(press&&press.ms&&!press.used){
  let {x,y,ms,at:start,id}=press,r=34;
  if(id==='reset'){let b=buttons.find(v=>v.id===id);x=b.x;y=b.y;r=54}
  let q=clamp((t-start)/ms);save();g.beginPath();g.arc(x,y,r,-PI/2,-PI/2+q*TAU);g.strokeStyle='#fff8d9';g.lineWidth=10;g.stroke();g.strokeStyle='#46956e';g.lineWidth=6;g.stroke();restore()
 }
 g.setTransform(1,0,0,1,0,0);g.fillStyle=grain;g.fillRect(0,0,canvas.width,canvas.height);
 clearTimeout(wakeTimer);
 const moving=press||anim.length||t-cheerAt<2600||t<hintEnd||(won&&t-winAt<2600);
 if(moving)invalidate();else{
  let ms=reduced?3000:145;
  for(let z of [peekEnd,msgEnd,hintEnd])if(z>t)ms=Math.min(ms,z-t+1);
  wakeTimer=setTimeout(invalidate,ms)
 }
}
// Unified mouse, touch, stylus and keyboard actions.
function act(id,held=false){
 if(id==='sound'){
  muted=!muted;if(bus)bus.gain.value=muted?0:.64;remember();tone(784);$('sound').setAttribute('aria-label',muted?'開啟音效':'關閉音效')
 }else if(id==='reset'){
  if(held){brush();start(mode,false,true)}else say('按住重來按鈕，\n等圓圈跑完喔！')
 }else if(id==='hint'){help()}
 else if(id==='peek'){
  if(performance.now()<peekEnd){peekEnd=0;msgEnd=0}
  else{peekEnd=performance.now()+5000;say(mode===2?'金圈要放積木，\n數字是現在的高度！':'數字是積木高度，\n也可以直接點喔！',5000)}
  tone(590,.15,.1)
 }else if(id==='skip'||id==='next'){tone(700);start(mode)}
 else if(id==='diffPlaque'){window.KPBDiffPicker?.open()}
 else if(id[0]==='c'){if(peekEnd>performance.now())peekEnd=performance.now()+5000;change(+id.slice(1),held)}
 invalidate()
}
function point(e){return {x:e.clientX/scale-ox,y:e.clientY/scale-oy}}
function target(x,y){
 let o=buttons.find(b=>Math.abs(x-b.x)<=b.w/2+3&&Math.abs(y-b.y)<=b.h/2+4);
 if(o)return o.id;
 if(won)return '';
 const X=x-stageX,Y=y-stageY;
 if(peekEnd>performance.now()){
  for(let i=0;i<n*n;i++){let a=geom(i);if(Math.abs(a.x-X)+Math.abs(a.y-Y)/S<=a.u)return 'c'+i}return ''
 }
 if(hint>=0&&performance.now()<hintEnd){
  const {x,y,z}=geom(hint);
  if(Math.hypot(x-X,y-z*board[hint]-Y)<26)return 'c'+hint
 }
 let k=hitCell(X,Y);return k<0?'':'c'+k
}
function cancel(){if(press)clearTimeout(press.timer);press=null;invalidate()}
function begin(id,x,y,pointer){
 if(!id||press)return;unlock();
 let ms=id==='reset'?800:id[0]==='c'?500:0;
 let q=press={id,x,y,pointer,at:performance.now(),ms,used:false};
 if(ms)q.timer=setTimeout(()=>{if(q===press){q.used=true;act(id,true)}},ms);invalidate()
}
function finish(pointer){
 if(!press||press.pointer!==pointer)return;
 let p=press;cancel();
 if(!p.used)act(p.id,!!p.ms&&performance.now()-p.at>=p.ms)
}
main.addEventListener('pointerdown',e=>{
 if(press||e.button!==0)return;
 e.preventDefault();const {x,y}=point(e);let id=target(x,y);if(!id)return;
 main.setPointerCapture(e.pointerId);begin(id,x,y,e.pointerId)
});
main.addEventListener('pointermove',e=>{
 let {x,y}=point(e);
 if(press){
  if(press.pointer===e.pointerId&&Math.hypot(press.x-x,press.y-y)>Math.max(35,14/scale))cancel();
 }else if(e.pointerType==='mouse'){
  let id=target(x,y);if(id!==hover){hover=id;main.style.cursor=id?'pointer':'';invalidate()}
 }
});
main.addEventListener('pointerup',e=>finish(e.pointerId));
for(let name of ['pointercancel','lostpointercapture'])main.addEventListener(name,e=>{if(press?.pointer===e.pointerId)cancel()});
main.addEventListener('pointerleave',()=>{hover='';invalidate()});
main.addEventListener('contextmenu',e=>e.preventDefault());
main.addEventListener('keydown',e=>{
 if(e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key)){
  e.preventDefault();if(e.repeat)return;
  let b=e.target.getBoundingClientRect();begin(e.target.id,(b.left+b.width/2)/scale-ox,(b.top+b.height/2)/scale-oy,'key')
 }
});
window.addEventListener('keyup',e=>{if(press?.pointer==='key'&&[' ','Enter'].includes(e.key)){e.preventDefault();finish('key')}});
window.addEventListener('blur',cancel);window.addEventListener('resize',setup);
document.addEventListener('visibilitychange',()=>{cancel();if(!document.hidden)invalidate()});
window.KPBDiffPicker?.mount({getDiff:()=>DIFFS[mode],setDiff:key=>{const i=DIFFS.indexOf(key);if(i<0||i===mode)return;store.set('diff',key);tone(590);start(i);window.KPBDiffPicker?.refresh()}});
start(mode,mode===0&&count===0);setup();
