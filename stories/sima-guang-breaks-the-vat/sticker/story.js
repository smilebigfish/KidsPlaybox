// 《司馬光打破缸》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、things.js、critters.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子（結尾留下的改變除外，重貼才還原）
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const confetti=(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],red=['#fffaf0','#c8502e'];
const run=(f,a,b,c,d)=>f>0?hump(a,b,c,d,f):0;
// 背景裡點了會動的東西
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const cloud=(A,n,x,y,s=.8)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const lamp=(A,n,x,y,s=.85)=>A.sc(n,'lantern',x,y,s,{id2:'lantern.on',swing:12,r:Math.sin(A.t*1.3+x)*2,hop:0,fx:['dong']});
const bfly=(A,n,x,y,s=.6)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*16,y+Math.sin(A.t*1.9+x)*12,s,{id2:'bfly.b',hop:50,fx:['note']});
const frog=(A,n,x,y,s=.6)=>A.sc(n,'frog',x,y,s,{id2:'frog.p',hop:34,fx:['quack']});
const fsh=(A,n,x,y,s=.5)=>A.sc(n,'fish',x,y+Math.sin(A.t*1.3+x)*4,s,{id2:'fish',hop:56,fx:['water']});
const flag=(A,n,x,y)=>{const k=A.wob(n);if(k){const c=A.c;c.save();c.translate(x,y);c.fillStyle='#ffd04a';c.strokeStyle='#d8382a';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(34,4+k*24,66,14+k*30);c.lineTo(58,38);c.quadraticCurveTo(32,52+k*26,0,52);c.closePath();c.fill();c.stroke();c.restore();}A.hit(n,x,y-4,68,60,'puff');};
const TU=(x,y,s=.5)=>({img:'turtle',hap:'turtle.w',x,y,s});
const SN=(x,y=1004,s=.55)=>({img:'snail',hap:'snail.w',x,y,s});
const lf=(A,n,x,y,id='leaf')=>A.sc(n,id,x,y,1.4,{swing:30,r:Math.sin(A.t*1.4+x)*8,fx:['puff']});

const fish=(A,n,x,y,s=.5)=>A.sc(n,'fish',x,y+Math.sin(A.t*1.3+x)*4,s,{id2:'fish.j',hop:40,fx:['water']});
const TK=(x,y=1004,s=.6)=>({img:'turtle',hap:'turtle.w',x,y,s});
// 兩張姿勢輪流
const two=(e,sp,a,b)=>alt(Math.max(e,0),sp,a,b);
// 水缸：缸口裡面 → 缸裡的人 → 缸身
const jarAt=(A,x,y,s,inner,front='jar.f')=>{A.put('jar.b',x,y,s);inner&&inner();A.put(front,x,y,s);};
const shards=(A,f,t0,x,y)=>{if(!m(f,t0,t0+.9))return;const k=(f-t0)/.9;[[-1,-.8],[-.6,-1.2],[.4,-1.1],[1,-.7],[-1.3,-.3]].forEach(([a,b],i)=>fade(A,1-k,()=>A.put('shard',x+a*k*150,y+b*Math.sin(k*Math.PI)*120+k*k*60,.7,k*320+i*60)));};
BOOK({side:'#3f6b6c',tray:'#ead7b6',pages:[
// 1 愛看書的孩子
{bg:'bg.1',FT:5.2,sk:TK(668,1006,.5),
 st:{sg:{img:'sg.read',x:748,y:998,s:0.72,T:2.6,go:()=>{lst([.3,1.2],'page');}},
  ba:{img:'ba.std',x:916,y:998,s:0.82,T:2.4,go:()=>{later_(.3,'hey',220);}},
  books:{img:'books',x:1088,y:866,s:.92,T:2,go:()=>{lst([.3,.8],'wood',360);}},
  cat:{img:'cat',x:1262,y:1000,s:.7,T:2.2,go:()=>{lst([.3,1],'squeak');}}},
 fgo:()=>{lst([.3,1.6],'page');later_(2.6,'laugh');later_(4,'win');},
 draw(A){const a=A.e('sg'),b=A.e('ba'),d=A.e('books'),c=A.e('cat'),f=A.f;
  bfly(A,'bf',1000,300,.45);lamp(A,'l1',770,190,.8);lamp(A,'l2',1230,190,.8);A.seek();
  A.item('sg',{id:m(a,.2,2.2)?two(a,1.4,'sg.read2','sg.read'):m(f,.2,4.4)?two(f,1.1,'sg.read2','sg.read'):f>=4.4?'sg.read2':0,dy:-hopA(a,.3,1.5,2,14)});
  A.item('ba',{id:m(b,.2,2)?two(b,3,'ba.wave','ba.wave2'):f>=1.5?two(f,2,'ba.clap','ba.clap2'):0});
  A.item('books',{dy:-hopA(d,.2,1.4,3,40),r:wig(d,.2,1.5,6,14)});
  A.item('cat',{id:m(c,.2,1.9)?two(c,3,'cat.w','cat'):f>=2?two(f,2,'cat.w','cat'):0,dy:-hopA(c,.3,1.5,2,30)});
  if(f>=2)hearts(A,830,660,f,2,5.2);
  word(A,'再唸一個故事！',900,520,hump(.6,.9,4.4,5,f),50,...gold);}},
// 2 朋友來玩
{bg:'bg.2',FT:5.4,sk:TK(1325,1006,.45),
 st:{sg:{img:'sg.std',x:745,y:998,s:0.72,T:2.4,go:()=>{later_(.3,'hey',420);}},
  yu:{img:'yu.std',x:918,y:998,s:0.68,T:2.2,go:()=>{lst([.3,.7,1.1],'wood',520);}},
  ab:{img:'ab.std',x:1090,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'hey',300);}},
  fu:{img:'fu.std',x:1262,y:998,s:0.67,T:2.2,go:()=>{lst([.3,.8],'hop');}}},
 fgo:()=>{lst([.4,.9,1.4,1.9],'hop');later_(2.6,'laugh');later_(4,'win');},
 draw(A){const a=A.e('sg'),b=A.e('yu'),c=A.e('ab'),d=A.e('fu'),f=A.f;
  cloud(A,'c1',720,110,.65);cloud(A,'c2',1270,130,.6);bird(A,'b1',1000,406,.55);lamp(A,'l1',770,560,.9);lamp(A,'l2',1230,560,.9);A.seek();
  const jump=i=>hopA(f,.4+i*.35,1.6+i*.35,2,34)+hopA(f,2.6,3.8,2,26);
  A.item('sg',{id:m(a,.2,2)?two(a,3,'sg.wave','sg.wave2'):m(f,.3,4)?two(f,2,'sg.wave','sg.joy'):f>=4?'sg.wave':0,dy:-jump(0)});
  A.item('yu',{id:m(b,.2,1.9)?two(b,3,'yu.clap','yu.clap2'):m(f,.6,4)?two(f,2,'yu.clap','yu.joy'):f>=4?'yu.joy':0,dy:-jump(1)});
  A.item('ab',{id:m(c,.2,1.9)?two(c,2,'ab.joy','ab.wave'):f>=1?'ab.joy':0,dy:-hopA(c,.3,1.5,2,30)-jump(2)});
  A.item('fu',{id:m(d,.2,1.9)?two(d,3,'fu.wave','fu.wave2'):f>=1.3?'fu.joy':0,dy:-hopA(d,.3,1.6,3,34)-jump(3)});
  word(A,'我們一起玩！',1000,330,hump(1,1.3,4.6,5.2,f),54,...gold);}},
// 3 踢毽子
{bg:'bg.3',FT:5.8,sk:TK(668,1006,.45),
 st:{fu:{img:'fu.kick',x:752,y:998,s:0.7,T:2.4,go:()=>{lst([.3,1],'wood',420);}},
  shuttle:{img:'shuttle',x:915,y:640,s:1.15,ts:1.2,T:2.2,go:()=>{later_(.2,'blip');}},
  yu:{img:'yu.std',x:1082,y:998,s:0.68,T:2.2,go:()=>{lst([.3,.7,1.1],'wood',520);}},
  sg:{img:'sg.std',x:1256,y:998,s:0.7,T:2.4,go:()=>{lst([.4,1,1.6],'note',660);}}},
 fgo:()=>{lst([.4,1.6,2.8],'wood',420);later_(1,'note',520);later_(2.2,'note',660);later_(3.4,'note',780);later_(4.4,'win');},
 draw(A){const a=A.e('fu'),s=A.e('shuttle'),b=A.e('yu'),d=A.e('sg'),f=A.f;
  cloud(A,'c1',760,100,.6);cloud(A,'c2',1240,120,.55);bfly(A,'bf',1140,330,.5);lamp(A,'l1',830,500,.6);lamp(A,'l2',1170,500,.6);A.seek();
  const kick=m(f,.3,4)&&(f-.3)%1.2<.4,kk=m(f,.4,4)?Math.abs(Math.sin((f-.4)/1.2*Math.PI)):0,air=m(f,.4,4);
  A.item('fu',{id:m(a,.2,1.9)?two(a,2.4,'fu.kick2','fu.kick'):kick?'fu.kick2':f>=4.2?'fu.joy':0,dy:-hopA(a,.3,1.6,2,18)});
  const p=ss(.1,.4,f)*(1-ss(4,4.5,f));
  if(!(m(f,.1,4.5))&&A.on('shuttle')){const x=A.c;x.save();x.strokeStyle='#a9482f';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(886,668);x.quadraticCurveTo(880,690,868,704);x.moveTo(916,676);x.lineTo(914,706);x.moveTo(946,668);x.quadraticCurveTo(954,690,966,704);x.stroke();x.restore();}
  A.item('shuttle',{dx:p*-62,dy:p*(292-(air?kk*400:0))-hopA(s,.2,1.8,1,150),r:wig(s,.2,1.8,16,7)+(air?Math.sin(f*5.2)*14:0)});
  A.item('yu',{id:m(b,.2,1.9)?two(b,3,'yu.clap','yu.clap2'):m(f,.5,4)?two(f,2,'yu.clap','yu.clap2'):f>=4?'yu.joy':0});
  A.item('sg',{id:m(d,.2,2.2)?two(d,1.6,'sg.count','sg.count2'):m(f,.5,4.4)?two(f,1.7,'sg.count','sg.count2'):f>=4.4?'sg.joy':0});
  ['一','二','三'].forEach((t,i)=>word(A,t,880+i*110,380-i*40,hump(1+i*1.2,1.3+i*1.2,4.6,5.2,f),60,...(i===2?red:gold)));}},
// 4 捉迷藏
{bg:'bg.4',FT:6,sk:TK(668,1006,.45),gap:230,
 st:{sg:{img:'sg.cover',x:738,y:998,s:0.72,T:2.6,go:()=>{lst([.3,.8,1.3],'note',520);}},
  yu:{img:'yu.std',x:928,y:994,s:0.68,T:2.2,go:()=>{later_(.4,'hey',420);}},
  fu:{img:'fu.std',x:1112,y:990,s:0.68,T:2.2,go:()=>{later_(.4,'hey',300);}},
  dog:{img:'dog',x:1292,y:1002,s:.66,T:2.2,go:()=>{lst([.3,.8],'quack');}}},
 fgo:()=>{lst([.3,.9,1.5],'note',520);later_(2.4,'pop');later_(2.6,'laugh');lst([2.8,3.2],'hop');later_(4.6,'win');},
 draw(A){const a=A.e('sg'),b=A.e('yu'),c=A.e('fu'),d=A.e('dog'),f=A.f;
  cloud(A,'c1',720,100,.6);cloud(A,'c2',1290,130,.55);bfly(A,'bf',860,430,.55);bird(A,'b1',1006,590,.5);A.seek();
  const out=f>=2.3;
  A.item('sg',{id:m(a,.2,2.4)?two(a,1.2,'sg.peek','sg.cover'):out?two(f,2,'sg.joy','sg.clap'):0});
  A.item('yu',{id:m(b,.2,1.9)?two(b,2.4,'yu.wave','yu.wave2'):out?two(f,2,'yu.joy','yu.wave'):0,dy:-hopA(b,.2,1.8,1,80)-hopA(f,2.4,3.6,1,120)-hopA(f,3.6,4.8,2,30)});
  A.put('hide.bush',928,1006);
  A.item('fu',{id:m(c,.2,1.9)?two(c,2.4,'fu.wave','fu.wave2'):out?two(f,2,'fu.joy','fu.wave'):0,dy:-hopA(c,.2,1.8,1,80)-hopA(f,2.6,3.8,1,120)-hopA(f,3.8,5,2,30)});
  A.put('hide.rock',1114,1008);
  A.item('dog',{id:m(d,.2,1.9)?two(d,4,'dog.w','dog'):out?two(f,3,'dog.w','dog'):0,dy:-hopA(d,.2,1.5,3,34)-hopA(f,2.8,4,3,30)});
  ['一','二','三'].forEach((t,i)=>word(A,t,750+i*40,600-i*70,hump(.3+i*.6,.5+i*.6,2,2.3,f),56,...blue));
  word(A,'找到了！',1000,420,hump(2.5,2.8,5,5.6,f),62,...gold);}},
// 5 大水缸
{bg:'bg.5',FT:5.4,sk:TK(668,1006,.45),
 st:{jar:{img:'jar',x:1188,y:1000,s:.8,T:2.2,go:()=>{lst([.3,1],'water');}},
  rocks:{img:'rocks',x:928,y:996,s:.82,T:2,go:()=>{lst([.3,.8],'wood',240);}},
  ab:{img:'ab.std',x:738,y:998,s:0.68,T:2.4,go:()=>{later_(.3,'hey',380);}},
  bird:{img:'bird',x:866,y:510,s:.95,T:2.2,go:()=>{lst([.2,.8,1.3],'tweet');}}},
 fgo:()=>{later_(.4,'water');lst([1,1.6,2.2],'tweet');later_(2.6,'hey',380);later_(4,'win');},
 draw(A){const j=A.e('jar'),r=A.e('rocks'),a=A.e('ab'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',720,110,.65);cloud(A,'c2',1300,120,.6);bfly(A,'bf',1000,330,.5);lf(A,'lf1',1300,500);A.seek();
  A.item('rocks',{id:m(r,.2,1.8)?'rocks.f':0,dy:-hopA(r,.2,1,1,14)});
  A.item('jar',{id:m(j,.2,2)?two(j,3,'jar.w','jar'):m(f,.3,4)?two(f,2,'jar.w','jar'):0,r:wig(j,.2,1.4,2,12)});
  A.item('bird',{id:m(b,.2,1.8)?two(b,4,'bird.f','bird.w'):m(f,.8,3.4)?two(f,4,'bird.f','bird'):0,dy:-hopA(b,.2,1.6,3,26)-hopA(f,1,3,1,110)});
  A.item('ab',{id:m(a,.2,2.2)?two(a,1.6,'ab.point','ab.reachR'):m(f,.4,4)?two(f,1.4,'ab.point','ab.reachR'):f>=4?'ab.point':0});
  if(f>0){sparks(A,1188,672,f,.6,3.4,90);drops(A,1188,672,f,.4,2,6,80,80,1);}
  word(A,'好大的水缸！',1000,420,hump(1.4,1.7,4.4,5,f),54,...blue);}},
// 6 爬高高
{bg:'bg.6',FT:5.6,sk:TK(1332,1006,.45),
 st:{ab:{img:'ab.climb',x:964,y:890,s:0.68,T:2.6,go:()=>{lst([.3,.9,1.5],'hop');}},
  sg:{img:'sg.std',x:722,y:998,s:0.72,T:2.4,go:()=>{later_(.3,'hey',420);}},
  yu:{img:'yu.std',x:862,y:1000,s:0.6,T:2.2,go:()=>{lst([.3,.7],'wood',520);}},
  bfly:{img:'dfly',x:1226,y:520,s:1.1,T:2.6,go:()=>{later_(.2,'blip');}}},
 fgo:()=>{lst([.3,1,1.7],'hop');later_(2.4,'hey',420);later_(4.2,'win');},
 draw(A){const a=A.e('ab'),b=A.e('sg'),c=A.e('yu'),d=A.e('bfly'),f=A.f;
  cloud(A,'c1',740,100,.6);cloud(A,'c2',1180,90,.55);bird(A,'b1',720,470,.5);A.put('jar',1204,1002,.8);A.seek();
  A.item('ab',{r:9*hump(2,2.8,4.4,5.2,f),id:m(a,.2,2.2)?two(a,2,'ab.climb2','ab.climb'):m(f,.3,3.6)?two(f,1.6,'ab.climb2','ab.climb'):0,dy:-hopA(a,.3,1.6,2,10)-hopA(f,.4,3.4,4,8)});
  A.item('sg',{id:m(b,.2,2)?'sg.shout':m(f,1.8,4.8)?'sg.shout':f>=4.8?'sg.reachR':0,dy:-hopA(b,.3,1.4,2,16)});
  A.item('yu',{id:m(c,.2,1.9)?two(c,3,'yu.clap','yu.clap2'):m(f,2.4,4.8)?'yu.oh':f>=4.8?'yu.oh':0});
  const loop=(e,a0,b0)=>m(e,a0,b0)?ss(a0,b0,e)*6.2832:0,k=loop(d,.1,2.4)||loop(f,.3,3.6);
  A.item('bfly',{id:(m(d,.1,2.4)||m(f,.3,3.6))?(Math.floor(A.t*9)%2?'dfly.b':'dfly'):0,dx:-Math.sin(k)*130,dy:(Math.cos(k)-1)*80});
  word(A,'爬高高！',1090,420,hump(.4,.7,1.8,2.2,f),52,...gold);word(A,'小心呀！',780,500,hump(2.2,2.5,4.8,5.4,f),56,...red);}},
// 7 撲通
{bg:'bg.7',FT:5.4,sk:TK(668,1006,.45),
 st:{ab:{img:'ab.in',x:962,y:680,s:0.74,T:2.4,go:()=>{later_(.3,'hey',520);}},
  splash:{img:'splash',x:1106,y:688,s:.62,T:2,go:()=>{later_(.15,'water');later_(.2,'dip');}},
  yu:{img:'yu.oh',x:736,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'squeak');}},
  fu:{img:'fu.oh',x:1264,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'hey',300);}}},
 fgo:()=>{later_(.3,'dip');later_(.4,'water');later_(1.6,'water');later_(2.2,'hey',520);later_(3.4,'hey',520);later_(4.4,'bell');},
 draw(A){const a=A.e('ab'),s=A.e('splash'),b=A.e('yu'),c=A.e('fu'),f=A.f;
  cloud(A,'c1',720,110,.65);cloud(A,'c2',1270,100,.6);bird(A,'b1',1000,438,.5);lf(A,'lf1',700,430);lf(A,'lf2',1310,440,'leaf.r');A.seek();
  A.put('jar.b',972,1000,.85);
  A.item('ab',{id:m(a,.2,2.2)?two(a,3,'ab.in2','ab.in'):m(f,.3,4.6)?two(f,2,'ab.in2','ab.in'):0,dy:-hopA(a,.3,1.6,2,14)-hopA(f,.6,4.4,4,12)});
  A.put('jar.f',972,1000,.85);
  A.item('splash',{id:m(s,.2,1.6)?two(s,5,'splash.b','splash'):m(f,.3,1.8)?two(f,5,'splash.b','splash'):0,k:1+hopA(s,.15,1.2,1,.16)+hopA(f,.3,1.4,1,.18)});
  A.item('yu',{id:m(b,.2,1.9)?two(b,3,'yu.oh2','yu.oh'):m(f,.3,4)?two(f,2,'yu.oh2','yu.oh'):0,dy:-hopA(b,.2,1,1,40)-hopA(f,.3,1.1,1,40)});
  A.item('fu',{id:m(c,.2,1.9)?two(c,3,'fu.oh2','fu.oh'):m(f,.3,4)?two(f,2,'fu.oh2','fu.oh'):0,dy:-hopA(c,.2,1,1,40)-hopA(f,.4,1.2,1,40)});
  drops(A,972,650,f,.3,2.2,9,200,150,1.5);
  word(A,'撲通！',1000,330,hump(.3,.5,2,2.4,f),70,...blue);word(A,'哇！我出不來！',1000,330,hump(2.4,2.7,4.8,5.3,f),56,...red);}},
// 8 大家跑走了
{bg:'bg.8',FT:5.6,sk:TK(668,1008,.4),
 st:{yu:{img:'yu.run1',x:1122,y:998,s:0.62,T:2.2,go:()=>{lst([.3,.6,.9,1.2],'wood',420);},after:()=>({x:1112,y:880,s:.43})},
  fu:{img:'fu.run1',x:1256,y:1000,s:0.58,T:2.2,go:()=>{lst([.45,.75,1.05],'wood',300);},after:()=>({x:1242,y:858,s:.4})},
  sg:{img:'sg.fist',x:982,y:998,s:0.72,T:2.4,go:()=>{later_(.4,'hey',420);}},
  dog:{img:'dog',x:838,y:1002,s:.66,T:2.2,go:()=>{lst([.3,.8],'quack');}}},
 fgo:()=>{lst([.3,.6,.9,1.2,1.5,1.8],'wood',380);later_(2.6,'hey',420);later_(3.4,'quack');later_(4.6,'win');},
 draw(A){const a=A.e('yu'),b=A.e('fu'),c=A.e('sg'),d=A.e('dog'),f=A.f;
  cloud(A,'c1',760,90,.6);cloud(A,'c2',1240,110,.55);bfly(A,'bf',900,300,.45);lamp(A,'l1',830,500,.6);lamp(A,'l2',1170,500,.6);
  jarAt(A,722,930,.5,()=>A.put(f>0&&f<4?two(f,2,'ab.in2','ab.in'):'ab.in',720,738,.44));A.seek();
  const go=ss(.3,2.4,f),run=(e,n)=>m(e,.1,2)||m(f,.3,2.4)?two(m(f,.3,2.4)?f:e,5,n+'.run2',n+'.run1'):0;
  A.item('yu',{id:run(a,'yu'),dx:-10*go,dy:-118*go-hopA(a,.2,1.8,4,16)-hopA(f,.3,2.4,6,14),k:1-.3*go});
  A.item('fu',{id:run(b,'fu'),dx:-14*go,dy:-142*go-hopA(b,.2,1.8,4,16)-hopA(f,.4,2.5,6,14),k:1-.3*go});
  A.item('sg',{id:m(c,.2,2.2)?two(c,1.4,'sg.std','sg.fist'):m(f,2.4,4.4)?'sg.shout':0,dy:-hopA(c,.3,1.5,2,16)});
  A.item('dog',{id:m(d,.2,1.9)?two(d,4,'dog.w','dog'):m(f,3,5)?two(f,3,'dog.w','dog'):0,dy:-hopA(d,.2,1.5,3,34)-hopA(f,3.2,4.4,2,30)});
  word(A,'快跑呀！',1190,460,hump(.4,.7,2,2.4,f),50,...blue);word(A,'我不跑！',960,520,hump(2.6,2.9,5,5.5,f),58,...red);}},
// 9 想一想
{bg:'bg.9',FT:5.6,sk:TK(1335,1006,.45),
 st:{sg:{img:'sg.chin',x:742,y:998,s:0.74,T:2.6,go:()=>{later_(.4,'note',520);}},
  ab:{img:'ab.grip',x:1166,y:696,s:0.72,T:2.2,go:()=>{later_(.3,'hey',520);}},
  rock:{img:'rock',x:922,y:1000,s:1,T:2,go:()=>{lst([.3,.8],'wood',180);}},
  bird:{img:'bird',x:872,y:500,s:.95,T:2.2,go:()=>{lst([.2,.8,1.3],'tweet');}}},
 fgo:()=>{later_(.4,'hey',520);later_(1.4,'note',520);later_(2.6,'bell');later_(4.2,'win');},
 draw(A){const a=A.e('sg'),b=A.e('ab'),r=A.e('rock'),d=A.e('bird'),f=A.f;
  cloud(A,'c1',720,100,.6);cloud(A,'c2',1180,90,.55);bfly(A,'bf',1010,340,.45);lf(A,'lf1',720,420);A.seek();
  A.put('jar.b',1168,1000,.8);
  A.item('ab',{id:m(b,.2,2)?two(b,3,'ab.in','ab.grip'):m(f,.3,2)?two(f,3,'ab.in','ab.grip'):f>=3?'ab.grip2':0,dy:-hopA(b,.3,1.6,2,10)});
  A.put('jar.f',1168,1000,.8);
  A.item('rock',{r:wig(r,.2,1.4,7,9),dx:wig(r,.2,1.4,10,9),dy:-hopA(f,2.8,3.6,2,16)});
  A.item('sg',{id:m(a,.2,2.4)?two(a,1.2,'sg.chin','sg.chin2'):m(f,.3,2.5)?two(f,1,'sg.chin','sg.chin2'):m(f,2.5,4)?'sg.point':f>=4?'sg.reachR':0,dy:-hopA(f,2.5,3.2,1,40)});
  A.item('bird',{id:m(d,.2,1.8)?two(d,4,'bird.f','bird.w'):m(f,3,5)?two(f,4,'bird.f','bird'):0,dy:-hopA(d,.2,1.6,3,26)});
  sparks(A,922,930,f,2.6,4.8,110);
  word(A,'快來人呀！',850,400,hump(.4,.7,2,2.4,f),52,...blue);word(A,'有了！大石頭！',920,460,hump(2.7,3,5,5.5,f),58,...gold);}},
// 10 打破水缸
{bg:'bg.10',FT:6,sk:TK(668,1006,.45),
 st:{sg:{img:'sg.lift',x:792,y:1000,s:0.72,T:2.4,go:()=>{later_(.3,'heave');later_(1.1,'heave');}},
  ab:{img:'ab.grip',x:1108,y:690,s:0.72,T:2.2,go:()=>{later_(.3,'hey',520);}},
  dog:{img:'dog',x:1294,y:1002,s:.62,ts:1.35,T:2.2,go:()=>{lst([.3,.8],'quack');}}, 
  bird:{img:'bird',x:1288,y:520,s:.85,T:2.2,go:()=>{lst([.2,.8],'tweet');}}},
 fgo:()=>{later_(.3,'heave');later_(1.6,'blow');later_(2.2,'clank');later_(2.25,'pop');later_(2.5,'water');later_(3.6,'water');later_(4.8,'win');},
 draw(A){const a=A.e('sg'),b=A.e('ab'),d=A.e('dog'),e=A.e('bird'),f=A.f,hit=f>=2.2;
  cloud(A,'c1',730,120,.6);cloud(A,'c2',1270,140,.55);lamp(A,'l1',690,400,.9);lf(A,'lf1',1000,250,'leaf.r');A.seek();
  const sh=m(f,2.2,2.8)?Math.sin(f*60)*10*(1-(f-2.2)/.6):0;
  A.put(f>=3.4?'jar.d':'jar.b',1108+sh,1000,.82);
  A.item('ab',{id:m(b,.2,2)?two(b,2,'ab.grip2','ab.grip'):m(f,2.2,3.2)?'ab.in':f>=3.6?'ab.grip2':0,dx:sh,dy:-hopA(b,.3,1.6,2,10)+(f>2.6?ss(2.6,4,f)*14:0)});
  A.put(hit?'jar.hf':'jar.f',1108+sh,1000,.82);
  if(f>=2.4){const k=.25+.75*ss(2.4,3.8,f);A.put(Math.floor(f*4)%2&&f<5?'flow.b':'flow',1108,968,.66*k);}
  if(f>=2.2){const k=ss(2.2,2.7,f);A.put('rock',lerp(1064,956,k),lerp(960,1006,k)-Math.sin(k*Math.PI)*46,.86,-k*120*(1-k));}
  A.item('sg',{id:m(a,.2,2.2)?two(a,2,'sg.lift2','sg.lift'):m(f,.1,1)?'sg.lift2':m(f,1,1.65)?'sg.swing':m(f,1.65,3.6)?'sg.throw':f>=3.6?'sg.joy':0,dy:-hopA(a,.3,1.6,2,10)-hopA(f,4,5.2,2,24)});
  if(m(f,1.8,2.2)){const k=ss(1.8,2.2,f);A.put('rock',lerp(905,1064,k),lerp(830,960,k)-Math.sin(k*Math.PI)*60,.86,k*90);}
  A.item('dog',{id:m(d,.2,1.9)?two(d,4,'dog.w','dog'):m(f,3,5.6)?two(f,3,'dog.w','dog'):0,dy:-hopA(d,.2,1.5,3,34)-hopA(f,3.4,4.8,3,28)});
  A.item('bird',{id:m(e,.2,1.8)?two(e,4,'bird.f','bird.w'):m(f,2.2,4.4)?two(f,4,'bird.w','bird.f'):0,dy:-hopA(e,.2,1.6,3,24)-hopA(f,2.25,3.2,1,70)});
  shards(A,f,2.2,1100,920);
  word(A,'嘿呦！',850,440,hump(.2,.4,1.4,1.7,f),56,...blue);word(A,'咚！',1100,430,hump(2.2,2.35,3.4,3.8,f),90,...red);word(A,'缸破了！',1000,330,hump(3.8,4.1,5.4,5.9,f),58,...gold);}},
// 11 水流出來了
{bg:'bg.11',FT:5.6,sk:TK(1335,1008,.4),
 st:{flow:{img:'flow',x:1186,y:968,s:.82,T:2.2,go:()=>{lst([.2,1],'water');}},
  ab:{img:'ab.wet',x:1004,y:1000,s:0.68,T:2.4,go:()=>{later_(.3,'laugh');}},
  sg:{img:'sg.reachR',x:848,y:998,s:0.72,T:2.4,go:()=>{later_(.3,'hey',420);}},
  duck:{img:'duck',x:704,y:976,s:.72,T:2.4,go:()=>{lst([.2,.7,1.2],'quack');}}},
 fgo:()=>{later_(.2,'water');later_(1.4,'water');later_(2.4,'laugh');lst([3,3.5],'quack');later_(4.4,'win');},
 draw(A){const w=A.e('flow'),b=A.e('ab'),c=A.e('sg'),q=A.e('duck'),f=A.f;
  cloud(A,'c1',720,100,.6);cloud(A,'c2',1290,130,.55);bird(A,'b1',1000,330,.45);fish(A,'f1',762,838,.34);
  A.put('jar.hole',1186,972,.82);A.put('shards',1310,1000,.55);A.seek();
  A.item('flow',{id:m(w,.2,1.9)?two(w,5,'flow.b','flow'):m(f,.2,3.4)?two(f,4,'flow.b','flow'):0,k:1+hopA(w,.2,1.6,1,.12)+hopA(f,.2,2.2,1,.14)});
  A.item('ab',{id:m(b,.2,2)?two(b,2,'ab.wet2','ab.wet'):f>=2?two(f,1.6,'ab.wet2','ab.wet'):0,dy:-hopA(b,.3,1.6,2,34)-hopA(f,2.2,3.8,3,34)});
  A.item('sg',{id:m(c,.2,2.2)?two(c,1.6,'sg.reachR2','sg.reachR'):m(f,.3,2.2)?'sg.reachR2':f>=2.2?two(f,1.4,'sg.clap','sg.clap2'):0});
  A.item('duck',{id:m(q,.2,1.9)?two(q,4,'duck.f','duck'):m(f,2.6,4.8)?two(f,4,'duck.f','duck'):0,dx:wig(q,.2,2,14,4),dy:-hopA(f,3,4.2,2,20)});
  drops(A,1186,900,w,.2,1.8,8,130,90,1.1);drops(A,1150,900,f,.2,3,9,200,110,1.2);
  if(f>=2.4)hearts(A,930,660,f,2.4,5.4);
  word(A,'嘩啦啦！',1150,520,hump(.3,.6,2.2,2.6,f),58,...blue);word(A,'出來了！',950,440,hump(2.6,2.9,5,5.5,f),58,...gold);}},
// 12 平安了
{bg:'bg.12',FT:6.4,sk:TK(668,1008,.42),dark:1,
 st:{ma:{img:'ma.towel',x:742,y:998,s:0.8,T:2.4,go:()=>{later_(.3,'puff');}},
  ab:{img:'ab.towel',x:916,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'hey',520);}},
  sg:{img:'sg.std',x:1080,y:998,s:0.72,T:2.2,go:()=>{later_(.3,'hop');later_(.8,'hey',420);}},
  ba:{img:'ba.std',x:1250,y:998,s:0.82,T:2.4,go:()=>{later_(.4,'note',520);}}},
 fgo:()=>{later_(.4,'bell');later_(1.4,'note',660);later_(2.2,'note',780);later_(2.8,'laugh');later_(5.2,'win');},
 draw(A){const a=A.e('ma'),b=A.e('ab'),c=A.e('sg'),d=A.e('ba'),f=A.f;
  cloud(A,'c1',760,330,.55);A.sc('s1','star',940,190,1.3,{swing:40,fx:['bell']});A.sc('s2','star',1120,270,1,{swing:40,fx:['bell']});A.sc('mn','moon',1270,330,.9,{id2:'moon.w',swing:12,fx:['bell']});
  lamp(A,'l1',870,596,1);lamp(A,'l2',1130,596,1);
  if(f>=.4){const x=A.c;x.save();x.globalAlpha=.3*ss(.4,1.4,f);x.fillStyle='#f8d060';for(const q of[870,1130]){x.beginPath();x.arc(q,596,82,0,7);x.fill();}x.restore();A.put('lantern.on',870,596,1);A.put('lantern.on',1130,596,1);}
  A.seek();
  A.item('ma',{id:m(a,.2,2)?two(a,2,'ma.towel2','ma.towel'):m(f,.3,2)?two(f,2,'ma.towel2','ma.towel'):f>=2?'ma.towel':0});
  A.item('ab',{id:m(b,.2,1.9)?two(b,2,'ab.towel2','ab.towel'):f>=1.5?'ab.towel2':0,dy:-hopA(b,.3,1.5,2,20)});
  A.item('sg',{id:m(c,.2,1.9)?two(c,2,'sg.joy','sg.wave'):m(f,2,5)?two(f,1.6,'sg.joy','sg.wave'):f>=5?'sg.joy':0,dy:-hopA(c,.2,1.4,2,30)-hopA(f,3,4.6,3,22)});
  A.item('ba',{id:m(d,.3,2.2)?two(d,1.6,'ba.reachR2','ba.open'):m(f,.3,3)?'ba.point':f>=3?two(f,1.6,'ba.clap','ba.clap2'):0});
  if(f>=2)hearts(A,995,640,f,2,6);
  word(A,'遇到危險，找大人！',1000,440,hump(.6,.9,3.6,4,f),54,...gold);word(A,'謝謝你，司馬光！',1000,440,hump(4,4.3,6,6.4,f),54,...red);}}
]});}

START();
