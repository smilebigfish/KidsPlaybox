// 《薑餅人》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#3a5a9a'],green=['#fffaf0','#3f8a4a'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b,id='note')=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(id,x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const zzz=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,t),()=>A.put('zz',x+k*56+Math.sin(k*6)*8,y-k*120,.7+k*.7));}};
const bits=(A,x,y,t,a,b,id='drop')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.5+i/6)%1,g=-2.6+i*.42;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*k*90,y+Math.sin(g)*k*110+k*k*80,.9,i*60*k));}};
const puffs=(A,x,y,t,a,w=1)=>{if(!m(t,a,a+.8))return;const k=(t-a)/.8;for(let i=0;i<6;i++){const g=i*1.047;fade(A,1-k,()=>A.put('dust',x+Math.cos(g)*(40+110*k)*w,y+Math.sin(g)*(14+40*k)-20*k,1+k*.8));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*190,.8+k*.4));}};
const rings=(A,x,y,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c;for(let i=0;i<4;i++){const k=((t-a)*.9+i/4)%1;c.save();c.globalAlpha*=(1-k)*hump(a,a+.2,b-.4,b,t);c.strokeStyle='#fffaf0';c.lineWidth=12*(1-k)+4;c.beginPath();c.arc(x,y,90+k*330,0,6.2832);c.stroke();c.restore();}};
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*20,y,s,{hop:22,fx:['puff']});
const leaffall=(A,t,a,b,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-i*.12)/(b-a-.8));if(k<=0||k>=1)return;fade(A,hump(0,.1,.82,1,k),()=>A.put(i%2?'leafa':'leafb',x+Math.sin(k*9+i)*44,lerp(y0,y1,k),1.1,Math.sin(k*7+i*2)*50));});};
const M={img:'sn',hap:'sn.h'};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
// 聲音
const squeak=t=>later_(t,'squeak'),chirp=t=>later_(t,'tweet'),laugh=t=>later_(t,'laugh'),step_=(t,n=4)=>lst([...Array(n)].map((_,i)=>t+i*.25),'hop'),ding=t=>later_(t,'bell'),
 meow=t=>{later_(t,'hey',620);},moo=t=>{later_(t,'hey',130);later_(t+.2,'hey',110);},oink=t=>{later_(t,'hey',240);later_(t+.22,'hey',210);},crow=t=>{later_(t,'hey',520);later_(t+.3,'hey',660);},fsay=t=>later_(t,'hey',300),splat=t=>later_(t,'water');
// 跑步：兩張姿勢輪流
const run2=(e,sp,a,b)=>Math.floor(e*sp)%2?b:a;
// 背景裡點了會動的小鳥、雲
const tap_bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{hop:40,fx:['tweet'],id2:'bird.f'});
// 後面追的人：結尾時才從畫面左邊跑進來，停在遠處小路上（腳踩在路上）
const chasers=(A,f,list,y=590)=>{if(f<=0)return;list.forEach(([who,x1,s=.34],i)=>{const k=ss(.6+i*.35,3.2+i*.3,f),x=lerp(540-i*40,x1,k),run=k<1,who_=who;
 const id=who_[0]==='p'?(run?run2(f,4,'pg.runA','pg.runB'):'pg.happy'):who_==='cw'?(run?run2(f,3,'cw.walkA','cw.walkB'):'cw.stand'):run?run2(f,4,who_+'.'+(who_[0]==='t'?'runS':who_[0]==='m'?'runR':'runA'),who_+'.'+(who_[0]==='t'?'runT':who_[0]==='m'?'runS':'runB')):who_+'.'+(who_[0]==='g'?'wave':'stand');
 A.put(id,x,y-(run?Math.abs(Math.sin(f*9+i))*8:0),who_==='cw'?s:s,0,s,who_==='cw'?-s:s);});};
// 水花
const splashAt=(A,x,y,t,a,b)=>{if(t<a||t>b)return;const k=(t-a)/(b-a);fade(A,Math.sin(k*Math.PI),()=>A.put('splash',x,y-20*k,.7+k*.5));};
// 嘴巴喊的話
const chant=(A,f,x,y,a,b,t='跑呀跑，追不到！')=>word(A,t,x,y,hump(a,a+.35,b-.4,b,f),48,...gold);
const gumArc=(A,i,f,a,sx,sy,tx,ty)=>{const k=ss(a,a+.7,f);if(k<=0||k>=1)return;A.put('gum.'+'ryg'[i],lerp(sx,tx,k),lerp(sy,ty,k)-Math.sin(k*Math.PI)*170,.9,k*360);};
BOOK({side:'#e6dcc4',tray:'#9cc6e0',pages:[
// 1 做薑餅人
{bg:'bg.1',FT:5.6,sk:{...M,x:1262,y:232,s:.8},
 st:{gma:{img:'gm.roll',x:762,y:984,s:.9,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'wood',240);}},
  gpa:{img:'gp.jar',x:1240,y:984,s:.9,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'rattle');}},
  dough:{img:'dough',x:1000,y:800,s:.82,ts:1.15,T:2.4,go:()=>{lst([.3,.8],'blip');ding(1.3);}},
  cat:{img:'c.sit',x:1000,y:984,s:.66,ts:1.2,T:2.4,go:()=>{meow(.3);meow(1.3);}}},
 fgo:()=>{lst([.3,.55,.8],'blip');ding(1.7);later_(2.2,'pop');meow(2.8);laugh(3.2);later_(4.6,'win');},
 draw(A){const g=A.e('gma'),p=A.e('gpa'),d=A.e('dough'),q=A.e('cat'),f=A.f;
  tap_bird(A,'bd',760,398,.5);A.sc('ck','clk',1000,338,.55,{swing:16,fx:['bell']});A.seek();
  A.item('gma',{id:m(g,.2,2.1)?alt(g,3.4,'gm.roll2','gm.roll'):m(f,1.9,4.2)?alt(f,3,'gm.roll2','gm.roll'):f>=4.2?'gm.roll2':0,dx:wig(g,.2,2.1,16,9.4),dy:-hopA(f,2.2,3.4,3,30)});
  A.item('gpa',{id:m(p,.2,2)?alt(p,2.2,'gp.jar2','gp.jar'):m(f,.2,4.2)?'gp.jar2':f>=4.2?'gp.jar2':0,r:wig(p,.2,2,5,14),dy:-hopA(f,2.2,3.4,3,30)});
  const got=f>=1.9;
  A.item('dough',{id:got?'dough.g':0,dy:-hopA(d,.2,1.8,3,30)-hopA(f,2,2.8,2,20),sy:1+.04*arc(.3,1.8,d)});
  if(A.on('dough')&&m(f,.2,1.9)){[[0,1000,712],[1,1000,730],[2,1000,746]].forEach(([i,x,y])=>gumArc(A,i,f,.3+i*.25,1240,800,x,y));}
  A.item('cat',{id:m(q,.2,2)?alt(q,2.6,'c.lick','c.sit'):m(f,2.4,4.4)?alt(f,2.6,'c.lick','c.look'):0,dy:-hopA(f,2.4,3,1,30)});
  if(m(d,.3,2.2))sparks(A,1000,700,d,.3,2.2,100);sparks(A,1000,710,f,1.8,3.2,120);
  notes(A,770,560,g,.3,2.2,'heart');word(A,'喵～',1000,860,hump(.3,.6,1.6,2,q),40,...blue);
  word(A,'擀呀擀！',790,520,hump(.3,.6,1.9,2.3,g),44,...gold);word(A,'做好囉！',1000,540,hump(2.6,2.9,4.6,5.3,f),52,...gold);}},
// 2 跳出烤爐
{bg:'bg.2',FT:6,endAt:3,sk:{...M,x:1335,y:865,s:.62},
 st:{gb:{img:'gb.wave',x:990,y:982,s:.95,T:2.4,go:()=>{lst([.3,1],'pop');laugh(1.4);},after:()=>({x:-999,y:0})},
  gma:{img:'gm.stand',x:768,y:984,s:.88,T:2.4,go:()=>{later_(.3,'hey',420);}},
  clock:{img:'clk',x:1295,y:862,s:.8,ts:1.2,T:2.4,go:()=>{lst([.3,.55,.8,1.05,1.3,1.55],'bell');}},
  cat:{img:'c.curl',x:1160,y:969,s:.68,ts:1.15,T:2.4,go:()=>{meow(.5);}}},
 fgo:()=>{lst([.3,.9],'hop');lst([.4],'pop');later_(1.4,'hey',420);step_(2.2,7);crow(3.2);later_(5,'win');},
 draw(A){const q=A.e('gb'),g=A.e('gma'),k=A.e('clock'),c=A.e('cat'),f=A.f;
  A.put('door',1600,992,1);A.sc('pn','pan',740,436,.9,{swing:24,fx:['clank']});A.sc('po2','posy',668,452,.55,{swing:14,fx:['pop']});
  const open=A.on('gb');A.put(open?'oven.o':'oven.c',1000,812);
  if(open&&(m(q,0,2)||m(f,0,2.2)))fade(A,hump(0,.3,1.4,2,Math.max(q,f)),()=>A.put('steamw',1000,700-Math.max(q,f)*40,1.3));
  A.seek();
  A.item('gma',{id:m(g,.2,2)?'gm.oh':m(f,.6,3.2)?'gm.oh':f>=3.2?'gm.oh':0,dy:-hopA(g,.2,.9,1,44)-hopA(f,.6,1.4,1,44)});
  A.item('clock',{id:m(k,.2,2)?alt(k,11,'clk.a','clk.b'):m(f,.3,2)?alt(f,11,'clk.a','clk.b'):0,dx:wig(k,.2,2,5,44)});
  A.item('cat',{id:m(c,.3,1.8)?'c.wake':m(f,1,4)?'c.wake':f>=4?'c.wake':0,dy:-hopA(c,.3,.9,1,24)-hopA(f,2.4,3,1,40)});
  const go_=f>0?ss(2.2,4.4,f):0;
  if(go_<1||!A.on('gb'))A.item('gb',{id:m(q,.2,1)?'gb.jump':m(q,1,2.1)?alt(q,4,'gb.wave2','gb.wave'):m(f,.1,2.2)?alt(f,2,'gb.jump','gb.happy'):go_>0?run2(f,5,'gb.runA','gb.runB'):0,dx:650*go_,dy:-hopA(q,.2,1,1,170)-hopA(f,.3,.9,1,90)-hopA(f,1.3,1.9,1,90)-hopA(f,2.2,4.4,6,46),k:1-.12*ss(.6,1,go_)});
  notes(A,1295,600,k,.3,2.3,'spark');word(A,'叮！',1000,560,hump(.1,.3,1,1.4,q),60,...gold);word(A,'哎呀！',780,540,hump(.4,.7,1.6,2,g),46,...blue);
  word(A,'跑呀跑，追不到，',990,470,hump(1.6,1.9,4.6,5.4,f),48,...gold);word(A,'我是薑餅人！',990,545,hump(2.3,2.6,4.6,5.4,f),52,...gold);}},
// 3 奶奶快追
{bg:'bg.3',FT:5.8,endAt:2.8,sk:{...M,x:664,y:930,s:.8},
 st:{gb:{img:'gb.runA',x:1196,y:987,s:.9,T:2.4,go:()=>{step_(.3,5);laugh(1.5);}},
  gma:{img:'gm.runB',x:768,y:986,s:.84,T:2.4,go:()=>{step_(.3,5);}},
  gpa:{img:'gp.runA',x:962,y:986,s:.82,T:2.6,go:()=>{step_(.3,3);later_(1.6,'blow');}},
  rooster:{img:'r.stand',x:1002,y:488,s:.66,ts:1.2,T:2.4,go:()=>{crow(.4);crow(1.3);}}},
 fgo:()=>{step_(.3,10);crow(1.2);laugh(2.6);later_(4.8,'win');},
 draw(A){const q=A.e('gb'),g=A.e('gma'),p=A.e('gpa'),r=A.e('rooster'),f=A.f;cloud(A,'c1',800,170,.8);
  A.sc('bf','bfly',1320,756,.7,{hop:60,fx:['blip'],id2:'bfly.b'});A.seek();
  const go_=f>0?ss(.2,3.8,f):0;
  A.item('rooster',{id:m(r,.2,2)?alt(r,2.4,'r.crow','r.flap'):m(f,.8,3)?alt(f,2.4,'r.crow','r.stand'):0,dy:-hopA(r,.2,1.6,3,20)});
  A.item('gma',{id:m(g,.2,2)?run2(g,5,'gm.runA','gm.runB'):m(f,.2,3.8)?run2(f,5,'gm.runA','gm.runB'):0,dx:38*arc(.2,2,g)+44*go_,dy:-hopA(g,.2,2,6,18)-hopA(f,.2,3.8,12,18)});
  A.item('gpa',{id:m(p,.2,1.4)?run2(p,4,'gp.runA','gp.runB'):m(p,1.4,2.4)?'gp.oh':m(f,.2,3.8)?run2(f,4,'gp.runB','gp.runA'):f>=3.8?'gp.oh':0,dx:30*arc(.2,2.4,p)+40*go_,dy:-hopA(p,.2,1.4,4,16)-hopA(f,.2,3.8,10,16),sy:1+.03*(arc(1.5,1.9,p)+arc(1.9,2.3,p))});
  A.item('gb',{id:m(q,.2,1.3)?run2(q,6,'gb.runA','gb.runB'):m(q,1.3,2.2)?'gb.wave':m(f,.2,3.8)?run2(f,6,'gb.runB','gb.runA'):f>=3.8?'gb.wave':0,dx:40*arc(.2,2.3,q)+66*go_,dy:-hopA(q,.2,1.4,4,30)-hopA(f,.2,3.8,12,30)});
  puffs(A,1150,975,q,.3,.6);puffs(A,800,975,f,.5);puffs(A,1150,975,f,1.4);
  chant(A,q,1150,640,1.2,2.4,'來追我呀！');word(A,'等等呀！',780,540,hump(.4,.7,1.8,2.2,g),44,...blue);
  word(A,'咕咕咕！',1000,300,hump(.3,.6,1.7,2.2,r),46,...gold);chant(A,f,1080,590,2.2,5.6);}},
// 4 穀倉前面
{bg:'bg.4',FT:6,endAt:3.2,sk:{...M,x:676,y:734,s:.72},
 st:{gb:{img:'gb.stand',x:935,y:984,s:.88,T:2.4,go:()=>{step_(.3,4);laugh(1.4);},after:()=>({x:1282,y:902})},
  t1:{img:'t1.stand',x:750,y:986,s:.82,T:2.4,go:()=>{later_(.3,'hey',220);lst([.9,1.3],'puff');}},
  t2:{img:'t2.stand',x:1108,y:986,s:.82,T:2.4,go:()=>{later_(.3,'hey',380);lst([.9,1.3],'puff');}},
  hay:{img:'hay',x:1264,y:990,s:.64,T:2.6,go:()=>{lst([.3,.5,.7],'puff');chirp(1.1);chirp(1.5);}}},
 fgo:()=>{step_(.3,6);later_(1.3,'pop');chirp(1.8);laugh(2.8);later_(5,'win');},
 draw(A){const q=A.e('gb'),a=A.e('t1'),b=A.e('t2'),h=A.e('hay'),f=A.f;cloud(A,'c1',760,160,.75);
  A.sc('bw','bwin',1050,520,.9,{hop:22,fx:['tweet']});tap_bird(A,'bd',1230,300,.55);chasers(A,f,[['gm',700],['gp',780]]);A.seek();
  const go_=f>0?ss(.4,1.6,f):0;
  A.item('t1',{id:m(a,.2,2)?alt(a,2.6,'t1.lift','t1.stand'):m(f,.6,3.6)?run2(f,4,'t1.runS','t1.runT'):f>=3.6?'t1.lift':0,dx:38*arc(.2,2,a)+40*(f>0?ss(.6,3.6,f):0),dy:-hopA(a,.2,2,4,20)-hopA(f,.6,3.6,8,16)});
  A.item('hay',{id:(m(h,1,2.3)||m(f,1.8,4.8))?'hay.c':0,r:wig(h,.2,1.1,3,30)});
  const hopx=(1282-935)*go_;
  A.item('gb',{id:m(q,.2,2.2)?(m(q,.2,1.4)?'gb.jump':'gb.happy'):m(f,.4,1.6)?'gb.leap':m(f,1.6,4.6)?alt(f,3,'gb.wave2','gb.wave'):f>=4.6?'gb.wave':0,dx:(f>0?hopx:0),dy:(f>0?-90*go_-Math.sin(go_*Math.PI)*190:0)-hopA(q,.2,1.6,2,110),r:m(q,.2,1.4)?Math.sin((q-.2)/1.2*6.2832)*14:0});
  A.item('t2',{id:m(b,.2,2)?alt(b,2.6,'t2.lift','t2.stand'):m(f,1.4,3.6)?run2(f,4,'t2.runS','t2.runT'):f>=3.6?'t2.lift':0,dy:-hopA(b,.2,2,4,20)-hopA(f,1.4,3.6,6,16)});
  bits(A,750,600,a,.6,1.9,'leafb');bits(A,1108,600,b,.6,1.9,'leafb');puffs(A,1282,950,h,.3);
  word(A,'咦？餅乾在跑！',830,560,hump(.3,.6,1.8,2.3,a),40,...blue);word(A,'停一下！',1100,560,hump(.3,.6,1.8,2.3,b),44,...blue);word(A,'啾！',1282,760,hump(1.1,1.4,2.2,2.6,h),44,...gold);
  chant(A,f,1000,440,2.4,5.8);}},
// 5 割草的草地
{bg:'bg.5',FT:6,endAt:3.2,sk:{...M,x:1330,y:815,s:.7},
 st:{gb:{img:'gb.stand',x:916,y:986,s:.84,T:2.4,go:()=>{lst([.3,.9],'hop');laugh(1.4);},after:()=>({x:-999,y:0})},
  m1:{img:'m1.stand',x:748,y:987,s:.8,T:2.4,go:()=>{later_(.3,'hey',200);lst([.8,1.2],'wood',300);}},
  m2:{img:'m2.stand',x:1088,y:987,s:.8,T:2.4,go:()=>{later_(.3,'hey',400);step_(.8,3);}},
  cart:{img:'cart',x:1247,y:996,s:.54,T:2.4,go:()=>{lst([.3,.55,.8,1.05,1.3],'wood',160);}}},
 fgo:()=>{step_(.3,10);laugh(2);later_(5,'win');},
 draw(A){const q=A.e('gb'),a=A.e('m1'),b=A.e('m2'),k=A.e('cart'),f=A.f;cloud(A,'c1',1180,170,.8);
  A.sc('sq','squ',1225,610,.5,{hop:40,fx:['squeak'],id2:'squ.j'});A.sc('fg','frog',1300,660,.55,{hop:70,fx:['blip'],id2:'frog.p'});chasers(A,f,[['gm',680],['gp',748],['t1',816]]);A.seek();
  A.item('cart',{id:m(k,.2,2)?alt(k,7,'cart.a','cart.b'):m(f,.4,3)?alt(f,7,'cart.a','cart.b'):0,dy:-hopA(k,.2,2,6,8)});
  A.item('m1',{id:m(a,.2,2)?alt(a,2.4,'m1.sweep','m1.wave'):m(f,.8,3.8)?run2(f,4,'m1.runR','m1.runS'):f>=3.8?'m1.wave':0,dx:30*(f>0?ss(.8,3.8,f):0),dy:-hopA(a,.2,2,4,14)-hopA(f,.8,3.8,10,14)});
  const go_=f>0?ss(1.4,3.8,f):0;
  if(go_<1||!A.on('gb'))A.item('gb',{id:m(q,.2,1)?'gb.leap':m(q,1,2.2)?'gb.giggle':m(f,.2,1.4)?alt(f,3,'gb.wave2','gb.wave'):go_>0?run2(f,6,'gb.runA','gb.runB'):0,dy:-hopA(q,.2,1.1,1,210)-hopA(f,1.4,3.8,3,200),dx:(f>0?750*go_:0)});
  A.item('m2',{id:m(b,.2,2)?alt(b,3,'m2.runR','m2.runS'):m(f,1.6,3.8)?run2(f,4,'m2.runR','m2.runS'):f>=3.8?'m2.wave':0,dx:30*arc(.2,2,b)+40*(f>0?ss(1.6,3.8,f):0),dy:-hopA(b,.2,2,4,16)-hopA(f,1.6,3.8,8,14)});
  bits(A,1270,890,k,.3,1.9,'leafb');puffs(A,916,975,q,1);
  word(A,'好香呀！',760,520,hump(.3,.6,1.8,2.3,a),44,...blue);word(A,'聊聊天嘛！',1090,520,hump(.3,.6,1.8,2.3,b),42,...blue);word(A,'嘿嘿！',916,640,hump(1,1.3,1.9,2.4,q),44,...gold);
  chant(A,f,980,450,2.4,5.8);}},
// 6 大母牛
{bg:'bg.6',FT:6,endAt:3.2,sk:{...M,x:668,y:756,s:.72},
 st:{gb:{img:'gb.stand',x:766,y:984,s:.88,T:2.4,go:()=>{lst([.5,.9,1.3],'blip');laugh(1.5);},after:()=>({x:-999,y:0})},
  cow:{img:'cw.stand',x:1181,y:989,s:.9,T:2.4,go:()=>{moo(.4);ding(1);ding(1.4);}},
  pail:{img:'pail',x:946,y:990,s:.58,ts:1.2,T:2.2,go:()=>{lst([.3,.8],'water');}},
  bfly:{img:'bfly',x:905,y:700,s:.9,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}}},
 fgo:()=>{moo(.3);step_(1.2,8);moo(2.6);ding(2.8);later_(5,'win');},
 draw(A){const q=A.e('gb'),w=A.e('cow'),p=A.e('pail'),y=A.e('bfly'),f=A.f;cloud(A,'c1',930,170,.8);
  A.put('blades',700,371,1,(A.t*22+(f>0?f*60:0)+Math.max(0,(now-(fix.wm??-9)<1.6?(now-fix.wm)*230:0)))%360);A.hit('wm',630,310,140,160,'blow');
  A.sc('ap1','apple',1318,452,.8,{swing:22,fx:['pop']});A.sc('ap2','apple',1262,540,.7,{swing:22,fx:['pop']});chasers(A,f,[['gm',668],['m1',740],['m2',816]]);A.seek();
  A.put('tallflower',905,860,1);
  const u=y>0?clamp((y-.2)/2):0;
  A.item('bfly',{id:(m(y,.2,2.2)||m(f,.4,4))&&alt(Math.max(y,f),7,0,1)?'bfly.b':0,dx:Math.sin(u*6.2832)*70,dy:-Math.sin(u*Math.PI)*130-(f>0?Math.sin(ss(.4,4,f)*Math.PI)*150:0)});
  A.item('pail',{id:m(p,.2,1.8)?alt(p,6,'pail.a','pail.b'):0,r:wig(p,.2,1.8,9,12)});
  const go_=f>0?ss(1.6,3.6,f):0,cg=f>0?ss(1.2,4.4,f):0;
  if(go_<1||!A.on('gb'))A.item('gb',{id:m(q,.2,2.1)?alt(q,2.6,'gb.giggle','gb.happy'):m(f,.3,1.6)?'gb.taunt':go_>0?run2(f,6,'gb.runB','gb.runA'):0,dy:-hopA(q,.2,2,4,34)-hopA(f,1.6,3.6,4,60),dx:-420*go_});
  A.item('cow',{id:m(w,.2,2.1)?'cw.moo':m(f,.2,1.2)?'cw.moo':m(f,1.2,4.4)?run2(f,3,'cw.walkA','cw.walkB'):f>=4.4?'cw.moo':0,dx:-110*cg,dy:-hopA(w,.2,.8,1,20)-hopA(f,1.2,4.4,8,14)});
  word(A,'哞～～',1150,480,hump(.4,.7,1.9,2.4,w),60,...blue);word(A,'你追得到嗎？',790,610,hump(.3,.6,1.7,2.2,q),38,...gold);word(A,'哞哞！等一等！',1080,490,hump(.2,.5,1.4,1.8,f),48,...blue);chant(A,f,900,420,2.6,5.8);}},
// 7 泥巴裡的豬
{bg:'bg.7',FT:6,endAt:3.2,sk:{...M,x:1338,y:1003,s:.66},
 st:{gb:{img:'gb.stand',x:760,y:984,s:.88,T:2.4,go:()=>{laugh(.4);laugh(1.2);},after:()=>({x:-999,y:0})},
  pig:{img:'pg.stand',x:1100,y:982,s:.94,T:2.4,go:()=>{oink(.3);oink(1.2);splat(.5);}},
  apple:{img:'ab',x:922,y:994,s:.56,ts:1.2,T:2.2,go:()=>{lst([.3,.7,1.1],'wood',420);}},
  bird:{img:'bird',x:1214,y:536,s:.92,ts:1.15,T:2.4,go:()=>{chirp(.3);chirp(.9);chirp(1.5);}}},
 fgo:()=>{splat(.2);oink(.6);step_(1.4,8);oink(2.8);chirp(3.2);later_(5,'win');},
 draw(A){const q=A.e('gb'),p=A.e('pig'),a=A.e('apple'),d=A.e('bird'),f=A.f;
  A.sc('sun','sun',800,190,.75,{swing:20,fx:['bell'],id2:'sun.o'});A.sc('ap','apple',1338,470,.8,{swing:22,fx:['pop']});chasers(A,f,[['t2',668],['m1',744],['cw',850,.3]],602);A.seek();
  A.item('bird',{id:m(d,.2,2.1)?alt(d,6,'bird.w','bird.f'):m(f,1,4)?alt(f,6,'bird.w','bird.f'):0,dy:-hopA(d,.2,1.8,4,26)-hopA(f,1,4,6,26)});
  const go_=f>0?ss(1.4,3.4,f):0,pg_=f>0?ss(1.8,4.6,f):0;
  if(go_<1||!A.on('gb'))A.item('gb',{id:m(q,.2,2.2)?alt(q,2.4,'gb.giggle','gb.look'):m(f,.2,1.4)?'gb.oh':go_>0?run2(f,6,'gb.runB','gb.runA'):0,dy:-hopA(q,.2,1.8,3,18)-hopA(f,1.4,3.4,4,60),dx:-430*go_});
  A.item('apple',{id:m(a,.2,1.9)?alt(a,3,'ab.a','ab'):0,dy:-hopA(a,.2,1.9,3,30)});
  A.item('pig',{id:m(p,.2,2.1)?alt(p,3,'pg.happy','pg.oh'):m(f,.2,1.8)?'pg.oh':m(f,1.8,4.6)?run2(f,5,'pg.runA','pg.runB'):f>=4.6?'pg.happy':0,r:wig(p,.2,2,5,13)+wig(f,.2,1.6,7,30),dx:-130*pg_,dy:-hopA(p,.2,1,1,30)-hopA(f,1.8,4.6,8,26)});
  if(m(p,.3,1.6))bits(A,1090,950,p,.3,1.6,'mudb');bits(A,1100,900,f,.2,1.6,'mudb');puffs(A,1000,975,f,2.4);
  word(A,'呼嚕呼嚕！',1100,620,hump(.3,.6,1.9,2.4,p),46,...blue);word(A,'嘻嘻！',765,610,hump(.3,.6,1.7,2.2,q),44,...gold);chant(A,f,900,420,2.4,5.8);}},
// 8 大河擋住了
{bg:'bg.8',FT:5.8,endAt:3,sk:{...M,x:672,y:868,s:.72},
 st:{gb:{img:'gb.worry',x:775,y:978,s:.86,T:2.4,go:()=>{later_(.3,'hey',260);later_(1.2,'hey',230);},after:()=>({x:932,y:934})},
  fox:{img:'fxl.sit',x:1030,y:989,s:.86,T:2.4,go:()=>{fsay(.3);fsay(1.2);},after:()=>({x:1056,y:992})},
  frog:{img:'frog',x:1285,y:868,s:.82,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',160);later_(.8,'hey',160);}},
  duck:{img:'du',x:1196,y:716,s:.86,ts:1.15,T:2.4,go:()=>{lst([.3,.8],'quack');splat(.4);}}},
 fgo:()=>{fsay(.3);later_(1.6,'blow');later_(2.4,'hop');later_(2.9,'pop');lst([.6,3.6],'quack');later_(4.6,'win');},
 draw(A){const q=A.e('gb'),x=A.e('fox'),g=A.e('frog'),d=A.e('duck'),f=A.f;cloud(A,'c1',1000,180,.85);
  A.sc('df','dfly',666,690,.6,{hop:60,fx:['blip'],id2:'dfly.b'});A.sc('ct','cattail',1345,715,.7,{swing:12,fx:['puff']});A.seek();
  A.item('duck',{id:m(d,.2,2.1)?alt(d,5,'du.f','du.w'):m(f,.6,4)?alt(f,4,'du.w','du'):0,dx:Math.sin(clamp((d-.2)/2)*6.2832)*70*(d>0?1:0),dy:-hopA(d,.2,1.8,3,14)});
  A.item('frog',{id:m(g,.2,2)?alt(g,2.6,'frog.p','frog'):m(f,2.6,4.6)?alt(f,2.6,'frog.p','frog'):0,dy:-hopA(g,.2,1.4,2,56)});
  const turn=f>=1.4,sit=f>0?ss(2.3,3.1,f):0;
  if(!turn||!A.on('fox'))A.item('fox',{id:m(x,.2,2.1)?alt(x,2.4,'fxl.talk','fxl.sly'):m(f,0,1.4)?'fxl.talk':0,dx:wig(x,.2,2,8,6),dy:-hopA(x,.2,.8,1,14)});
  else A.put(f<3.4?'fx.talk':'fx.sly',1056,992-hopA(f,1.4,1.9,1,50),.86);
  A.item('gb',{id:m(q,.2,2.2)?(m(q,.2,1.3)?'gb.oh':'gb.look'):m(f,.3,1.4)?'gb.look':m(f,1.4,2.3)?'gb.stand':m(f,2.3,3.1)?'gb.leap':f>=3.1?'gb.sit':0,k:1-.26*sit,dy:(f>0?(934-978)*sit-Math.sin(sit*Math.PI)*170:0)-hopA(q,.2,.9,1,20),dx:(f>0?(932-775)*sit:0)+wig(q,.2,1.3,6,30)});
  splashAt(A,1196,720,d,.2,1.2);
  word(A,'我揹你過河，好不好？',1030,540,hump(.3,.6,1.9,2.4,x),38,...blue);word(A,'怎麼辦？',775,660,hump(.3,.6,1.6,2,q),44,...gold);
  word(A,'我揹你過河！',1060,560,hump(.2,.5,1.4,1.9,f),46,...blue);word(A,'出發！',960,520,hump(3.4,3.7,5,5.6,f),54,...gold);}},
// 9 坐上尾巴
{bg:'bg.9',FT:6,endAt:3,sk:{...M,x:1330,y:700,s:.66},
 st:{fox:{img:'fs.swim',x:1010,y:884,s:1.12,T:2.4,go:()=>{splat(.3);splat(1.3);},after:()=>({x:1062,y:884})},
  gb:{img:'gb.sit',x:820,y:842,s:.68,ts:1.2,T:2.4,go:()=>{laugh(.4);ding(1.2);},after:()=>({x:872,y:842})},
  fish:{img:'fish',x:1284,y:936,s:.82,ts:1.2,T:2.4,go:()=>{splat(.3);later_(.4,'hop');splat(1.6);}},
  dfly:{img:'dfly',x:1236,y:520,s:.82,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}}},
 fgo:()=>{splat(.3);splat(1.5);laugh(1.2);splat(2.7);later_(4.6,'win');},
 draw(A){const x=A.e('fox'),q=A.e('gb'),h=A.e('fish'),d=A.e('dfly'),f=A.f;
  A.sc('sun','sun',740,230,.7,{swing:20,fx:['bell'],id2:'sun.o'});A.sc('lt','lotus',960,640,.5,{hop:20,fx:['pop'],id2:'lotus.a'});A.seek();
  const go_=f>0?ss(.3,4,f):0,bob=Math.sin(Math.max(0,f)*5)*7*hump(.3,.8,3.6,4.2,f);
  A.item('dfly',{id:(m(d,.2,2.2)||m(f,.3,4))&&alt(Math.max(d,f),9,0,1)?'dfly.b':0,dx:(d>0?Math.sin(clamp((d-.2)/2)*6.2832)*90:0)-180*(f>0?Math.sin(ss(.3,4,f)*Math.PI):0),dy:d>0?-Math.sin(clamp((d-.2)/2)*Math.PI)*90:0});
  if(!A.on('fox'))A.put('pad',820,848,1.05);
  A.item('fox',{id:m(x,.2,2.1)?alt(x,2.4,'fs.swim2','fs.talk'):m(f,.3,4)?alt(f,2.4,'fs.swim2','fs.swim'):f>=4?'fs.swim2':0,dx:30*arc(.2,2.2,x)+52*go_,dy:bob});
  A.item('gb',{id:m(q,.2,2)?alt(q,2.4,'gb.sit2','gb.sit'):m(f,.3,4)?alt(f,2,'gb.sit2','gb.sit'):f>=4?'gb.sit2':0,dy:bob-hopA(q,.2,1.4,2,40),dx:52*go_+30*arc(.2,2.2,x)});
  const j=h>0?clamp((h-.3)/1.4):0,j2=m(f,1.6,3.2)?(f-1.6)/1.6:0,jj=j>0&&j<1?j:j2;
  A.item('fish',{id:jj>0?'fish.b':0,dy:-Math.sin(jj*Math.PI)*230,dx:jj>0?-90*Math.sin(jj*Math.PI):0,r:jj>0?(jj-.5)*90:0});
  if(m(h,.3,.9))splashAt(A,1290,930,h,.3,.9);splashAt(A,1284,930,h,1.6,2.2);splashAt(A,1284,930,f,3.1,3.7);
  word(A,'抓好喔！',1100,640,hump(.3,.6,1.8,2.3,x),44,...blue);word(A,'好像坐小船！',850,680,hump(.3,.6,1.8,2.3,q),38,...gold);word(A,'噗通！',1280,740,hump(.5,.8,1.6,2,h),40,...blue);word(A,'嘿咻、嘿咻！',980,470,hump(2,2.4,4.6,5.4,f),50,...gold);}},
// 10 爬到鼻子上
{bg:'bg.10',FT:6,endAt:3,sk:{...M,x:690,y:700,s:.66},
 st:{fox:{img:'fs.nose',x:944,y:904,s:1.12,T:2.6,go:()=>{fsay(.3);splat(.8);fsay(1.4);}},
  gb:{img:'gb.stand',x:1155,y:742,s:.52,ts:1.3,T:2.4,go:()=>{later_(.3,'hey',300);later_(1.1,'hey',330);}},
  turtle:{img:'tt',x:1272,y:976,s:.78,ts:1.2,T:2.4,go:()=>{lst([.4,1.2],'blip');}},
  lotus:{img:'lotus',x:730,y:952,s:.86,ts:1.2,T:2.4,go:()=>{ding(.4);ding(1.4);}}},
 fgo:()=>{fsay(.3);splat(.8);later_(1.6,'hop');fsay(2.6);splat(3);later_(4.6,'win');},
 draw(A){const x=A.e('fox'),q=A.e('gb'),t=A.e('turtle'),o=A.e('lotus'),f=A.f;
  A.sc('s1','star',800,110,.8,{hop:20,fx:['bell']});A.sc('s2','star',1220,210,.65,{hop:20,fx:['bell']});A.sc('fi','fish',1300,640,.45,{hop:90,fx:['water'],id2:'fish.b'});A.seek();
  A.item('lotus',{id:m(o,.2,2.1)?alt(o,2.2,'lotus.a','lotus'):m(f,.6,3)?alt(f,2,'lotus.a','lotus'):0,dy:Math.sin(Math.max(0,o)*4)*5*hump(.2,.5,1.8,2.2,o)});
  A.item('turtle',{id:m(t,.2,2.1)?alt(t,2.4,'tt.b','tt'):m(f,.6,4)?alt(f,2,'tt.b','tt'):0,dx:-30*arc(.2,2.2,t),dy:-hopA(t,.2,2,3,12)});
  if(!A.on('fox'))A.put('pad',1155,750,.9);
  A.item('fox',{id:m(x,.3,2.2)?alt(x,2.4,'fs.nose2','fs.nose'):m(f,.4,1.6)?'fs.talk':m(f,1.6,4.6)?'fs.nose2':f>=4.6?'fs.nose':0});
  // 「到我背上來」時薑餅人先在背上，再跳到鼻子上
  const back=f>0?ss(.1,.6,f)-ss(1.6,2.3,f):0;
  A.item('gb',{id:m(q,.2,2)?alt(q,3,'gb.oh','gb.hug'):m(f,.1,1.6)?'gb.sit':m(f,1.6,2.3)?'gb.leap':m(f,2.3,4.6)?'gb.worry':0,r:wig(q,.2,2,7,9),dx:-260*back,dy:118*back-(f>0?Math.sin(ss(1.6,2.3,f)*Math.PI)*120+Math.sin(ss(.1,.6,f)*Math.PI)*80:0)-hopA(q,.2,.8,1,30)});
  splashAt(A,1180,890,x,.8,1.6);splashAt(A,760,890,f,.8,1.5);
  word(A,'坐到我鼻子上！',920,590,hump(.3,.6,1.9,2.4,x),44,...blue);word(A,'好高喔！',960,590,hump(.3,.6,1.7,2.2,q),42,...gold);
  word(A,'到我背上來！',930,530,hump(.3,.6,1.7,2.1,f),46,...blue);word(A,'再到我鼻子上！',960,530,hump(2.2,2.5,4.4,5,f),46,...blue);}},
// 11 啊嗚！跳！
{bg:'bg.11',FT:6.4,endAt:3.4,dark:1,sk:{...M,x:668,y:745,s:.66},
 st:{fox:{img:'fs.nose',x:928,y:922,s:1.05,T:2.4,go:()=>{later_(.3,'hey',190);later_(.9,'wood',200);later_(1.5,'hey',190);}},
  gb:{img:'gb.worry',x:1099,y:770,s:.52,ts:1.3,T:2.4,go:()=>{later_(.3,'hop');laugh(1);},after:()=>({x:1258,y:872})},
  pad:{img:'bpad',x:1236,y:884,s:.7,T:2.2,go:()=>{splat(.3);splat(1.1);}},
  frog:{img:'frog',x:1292,y:708,s:.74,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',160);later_(.7,'hey',180);later_(1.1,'hey',200);}}},
 fgo:()=>{later_(.3,'hey',150);later_(1.1,'blow');later_(1.3,'pop');splat(2.2);later_(2.1,'wood',120);laugh(3);later_(3.4,'bell');later_(5.2,'win');},
 draw(A){const x=A.e('fox'),q=A.e('gb'),d=A.e('pad'),g=A.e('frog'),f=A.f;
  A.sc('s1','star',760,100,.75,{hop:20,fx:['bell']});A.sc('s2','star',1300,150,.6,{hop:20,fx:['bell']});A.sc('ct','cattail',672,690,.7,{swing:12,fx:['puff']});A.seek();
  const jump=f>0?ss(1.2,2.1,f):0;
  A.item('frog',{id:m(g,.2,2)?alt(g,3,'frog.p','frog'):m(f,2.6,5)?alt(f,3,'frog.p','frog'):f>=5?'frog.p':0,dy:-hopA(g,.2,1.6,3,50)-hopA(f,2.6,4.8,4,40)});
  A.item('pad',{id:(m(d,.3,1.8)||m(f,2.1,2.8))?'bpad.d':0,dy:10*arc(.3,1,d)+10*arc(1,1.8,d)+16*arc(2.1,2.7,f)});
  const openF=f>0&&m(f,.4,2.1);
  if(!A.on('fox')&&jump<1)A.put('pad',1099,778,.9);
  A.item('fox',{id:m(x,.2,2.2)?alt(x,2,'fs.open','fs.nose'):openF?'fs.open':m(f,2.1,3.4)?'fs.snap':f>=3.4?'fs.wow':0,dx:(m(f,1.6,2.1)?30*arc(1.6,2.1,f):0)});
  const onFox=A.on('fox'),openNow=(m(x,.2,2.2)&&Math.floor(x*2)%2===0)||openF;
  const tx=1258-1099,ty=872-770;
  A.item('gb',{id:m(q,.2,1.9)?alt(q,2.4,'gb.jump','gb.oh'):m(f,.4,1.2)?'gb.oh':m(f,1.2,2.1)?'gb.leap':m(f,2.1,4.4)?'gb.happy':f>=4.4?'gb.wave':0,dy:(f>0?ty*jump-Math.sin(jump*Math.PI)*260:0)-hopA(q,.2,1.6,2,140)+(onFox&&openNow&&jump===0?-8:0),dx:f>0?tx*jump:0,k:1+.25*jump});
  splashAt(A,1070,900,f,2.1,2.9);splashAt(A,960,900,x,1,1.6);
  word(A,'啊——嗚！',880,600,Math.max(hump(.3,.6,1.6,2.1,x),hump(.4,.7,1.5,1.9,f)),58,...blue);word(A,'喀！',1090,650,hump(2,2.2,2.8,3.2,f),62,...blue);word(A,'我跳！',1180,620,hump(1.2,1.5,2.4,2.8,f),54,...gold);
  word(A,'只咬到水！',930,560,hump(3.2,3.5,5,5.8,f),48,...gold);hearts(A,1258,700,f,3.2,5.4);}},
// 12 回家囉
{bg:'bg.12',FT:6.6,endAt:3.2,dark:1,sk:{...M,x:668,y:918,s:.66},
 st:{gma:{img:'gm.stand',x:756,y:985,s:.86,T:2.4,go:()=>{later_(.4,'hey',420);ding(1.2);}},
  gpa:{img:'gp.milk',x:1090,y:986,s:.84,T:2.4,go:()=>{lst([.5,1.3],'clank');laugh(1);}},
  gb:{img:'gb.stand',x:920,y:985,s:.86,T:2.4,go:()=>{lst([.3,.9],'hop');laugh(1.2);},after:()=>({x:846,y:940})},
  fox:{img:'fxl.bread',x:1251,y:995,s:.6,T:2.4,go:()=>{lst([.5,.9,1.3],'wood',260);fsay(1.7);}}},
 fgo:()=>{lst([.3],'hop');later_(1,'bell');moo(1.8);oink(2.6);laugh(3.4);later_(4,'bell');later_(5.4,'win');},
 draw(A){const g=A.e('gma'),p=A.e('gpa'),q=A.e('gb'),x=A.e('fox'),f=A.f;
  A.sc('l1','lamp',835,330,.8,{swing:20,fx:['bell']});A.sc('l2','lamp',1170,330,.8,{swing:20,fx:['bell']});A.sc('s1','star',780,110,.75,{hop:20,fx:['bell']});A.sc('s2','star',1150,100,.6,{hop:20,fx:['bell']});
  if(f>0){const k=ss(1,3.2,f);A.put(k<1?run2(f,3,'cw.walkA','cw.walkB'):'cw.moo',lerp(520,676,k),742,.42,0,.42,-.42);A.put(k<1?run2(f,5,'pg.runA','pg.runB'):'pg.happy',lerp(1490,1318,ss(1.8,3.8,f)),748,.46,0,.46,-.46);}
  A.seek();
  const hug=f>0?ss(.6,1.5,f):0;
  A.item('gma',{id:m(g,.2,2)?'gm.hug':m(f,.3,1.5)?'gm.hug':f>=1.5?'gm.hug':0,dy:-hopA(g,.2,1,1,22)});
  A.item('gpa',{id:m(p,.2,2)?alt(p,2,'gp.milk2','gp.milk'):m(f,.8,4.6)?alt(f,2,'gp.milk2','gp.milk'):f>=4.6?'gp.milk2':0,dy:-hopA(p,.2,1.6,3,16)-hopA(f,2,4,4,20)});
  A.item('fox',{id:m(x,.2,2.1)?alt(x,3,'fxl.bread2','fxl.bread'):m(f,1.5,4.4)?alt(f,2.4,'fxl.bread2','fxl.bread'):f>=4.4?'fxl.bread2':0,dy:-hopA(x,.2,.8,1,16)});
  A.item('gb',{id:m(q,.2,2)?(m(q,.2,1.4)?'gb.jump':'gb.happy'):m(f,.3,.6)?'gb.happy':m(f,.6,1.5)?'gb.leap':f>=1.5?'gb.hug':0,dx:(846-920)*hug,dy:(940-996)*hug-Math.sin(hug*Math.PI)*150-hopA(q,.2,1.6,2,100)-hopA(f,3.6,5,2,40)});
  hearts(A,830,620,f,1.4,6);hearts(A,930,640,q,.4,2.2);sparks(A,1000,360,f,2.6,5.6,260);
  word(A,'抱一個！',760,520,hump(.3,.6,1.8,2.3,g),46,...gold);word(A,'暖呼呼！',1090,520,hump(.3,.6,1.8,2.3,p),42,...blue);word(A,'對不起……',1240,700,hump(1,1.3,2.1,2.4,x),36,...blue);
  word(A,'跑呀跑，跑回家，',1000,450,hump(3,3.3,5.8,6.5,f),48,...gold);word(A,'我是薑餅人！',1000,525,hump(3.6,3.9,5.8,6.5,f),52,...gold);}}]});
}

START();
