// 《一捆筷子》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、things.js、bg.js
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
const ball=(A,n,x,y,id='ball',s=.6)=>A.sc(n,id,x,y,s,{hop:40,fx:['boing']});
const sweat=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(const e of[-1,1]){const k=((t-a)*1.5+(e>0?.5:0))%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+e*(56+k*30),y+k*36,.8,e*-40));}};
const toss=(A,n,x,y,id,s=.8)=>A.sc(n,id,x,y,s,{swing:24,r:Math.sin(A.t*1.1+x)*6,fx:['puff']});
BOOK({side:'#3f6b6c',tray:'#c3dcd8',pages:[
// 1 熱鬧的一家
{bg:'bg.1',FT:5.2,sk:SN(1335),
 st:{ba:{img:'b.welcome',x:788,y:998,s:.84,T:2.4,go:()=>{later_(.3,'hey',220);}},
  g1:{img:'g1.hi',x:966,y:998,s:.76,T:2.2,go:()=>{later_(.3,'hop');}},
  g2:{img:'g2.std',x:1118,y:998,s:.69,T:2.2,go:()=>{lst([.4,.8,1.2],'wood',520);}},
  d:{img:'d.joy',x:1262,y:998,s:.6,T:2.2,go:()=>{lst([.3,.8],'hop');}}},
 fgo:()=>{later_(.4,'laugh');later_(1.6,'note',660);later_(3.8,'win');},
 draw(A){const b=A.e('ba'),g=A.e('g1'),h=A.e('g2'),d=A.e('d'),f=A.f,all=m(f,.4,4.2);
  cloud(A,'c1',720,120,.7);cloud(A,'c2',1290,110,.6);bird(A,'b1',1190,470,.45);A.seek();
  A.item('ba',{id:m(b,.2,2)?alt(b,3,'b.welcome','b.clap'):all?alt(f,2,'b.clap','b.welcome'):f>=4.2?'b.welcome':0});
  A.item('g1',{id:m(g,.2,1.9)?alt(g,3,'g1.hi','g1.hi2'):all?alt(f,2,'g1.hi2','g1.hi'):f>=4.2?'g1.hi2':0,dy:-hopA(g,.3,1.6,2,34)-hopA(f,.6,3.8,4,22)});
  A.item('g2',{id:m(h,.2,1.9)?alt(h,3,'g2.clap','g2.clap2'):all?alt(f,2,'g2.clap','g2.clap2'):f>=4.2?'g2.clap':0,dy:-hopA(f,.8,4,4,20)});
  A.item('d',{id:m(d,.2,1.9)?alt(d,3,'d.joy','d.clap'):all?alt(f,2,'d.joy','d.clap'):f>=4.2?'d.joy':0,dy:-hopA(d,.2,1.6,3,36)-hopA(f,1,4.2,5,30)});
  word(A,'爸爸和三兄弟！',1000,330,hump(.8,1.1,4.4,5,f),54,...gold);}},
// 2 搶小木馬
{bg:'bg.2',FT:5.8,sk:SN(668,622,.5),
 st:{g1:{img:'g1.std',x:752,y:998,s:.76,T:2.2,go:()=>{later_(.3,'hey',260);}},
  horse:{img:'horse',x:936,y:1000,s:.82,T:2.4,go:()=>{lst([.3,.9,1.5],'wood',300);}},
  g2:{img:'g2.think',x:1124,y:998,s:.69,T:2.2,go:()=>{later_(.3,'hey',300);}},
  d:{img:'d.std',x:1272,y:998,s:.58,T:2.2,go:()=>{later_(.3,'squeak');}}},
 fgo:()=>{lst([.4,1.4,2.4],'wood',300);later_(.6,'hey',240);later_(1.6,'hey',320);later_(3.6,'squeak');},
 draw(A){const a=A.e('g1'),h=A.e('horse'),b=A.e('g2'),d=A.e('d'),f=A.f,tug=m(f,.3,3.6),side=tug?Math.sin((f-.3)*5.6):0;
  cloud(A,'c1',990,300,.4);ball(A,'ba',762,620,'ball',.55);ball(A,'bl',1296,660,'blocks',.55);bird(A,'b1',1052,480,.4);A.seek();
  A.item('horse',{r:wig(h,.2,2,10,6)+side*9,dx:side*22});
  A.item('g1',{id:m(a,.2,1.9)?alt(a,2,'g1.reachR','g1.std'):tug?'g1.reachR':f>=3.6?'g1.pout':0,dx:tug?side*14:0});
  A.item('g2',{id:m(b,.2,1.9)?alt(b,2,'g2.reachL','g2.std'):tug?'g2.reachL':f>=3.6?'g2.pout2':0,dx:tug?side*14:0});
  A.item('d',{id:m(d,.2,2)?alt(d,1.6,'d.pout','d.pout2'):f>=.8?'d.pout':0,dy:-hopA(d,.2,1,2,14)});
  word(A,'我的！',800,520,hump(.6,.9,1.9,2.3,f),56,...red);word(A,'我的！',1140,560,hump(1.6,1.9,3,3.4,f),56,...blue);word(A,'哼！',1272,690,hump(3.6,3.9,5.2,5.7,f),48,...gold);}},
// 3 包子也要搶
{bg:'bg.3',FT:5.6,sk:SN(925,461,.5),
 st:{g1:{img:'g1.std',x:740,y:998,s:.74,T:2.2,go:()=>{later_(.3,'hey',260);}},
  buns:{img:'buns',x:935,y:852,s:.92,T:2.2,go:()=>{lst([.3,.9],'pop');}},
  g2:{img:'g2.pout',x:1128,y:998,s:.69,T:2.2,go:()=>{later_(.3,'squeak');}},
  d:{img:'d.wave',x:1272,y:998,s:.58,T:2.2,go:()=>{lst([.3,.8],'hop');}}},
 fgo:()=>{later_(.5,'hey',260);later_(1.2,'hey',360);later_(1.9,'hey',460);lst([2.4,3],'pop');later_(4,'squeak');},
 draw(A){const a=A.e('g1'),k=A.e('buns'),b=A.e('g2'),d=A.e('d'),f=A.f,grab=m(f,.4,3.8);
  bird(A,'b1',1060,404,.45);toss(A,'on',830,300,'leaf');A.seek();
  A.item('buns',{id:m(k,.2,1.8)?'buns.w':grab&&Math.floor(f*2)%2?'buns.w':0,dx:f>2.2&&f<3.6?Math.sin((f-2.2)/.7*Math.PI*2)*18:0,dy:-hopA(k,.2,1,2,26)});
  A.item('g1',{id:m(a,.2,1.9)?alt(a,2,'g1.reachR','g1.std'):grab?'g1.reachR':f>=3.8?'g1.pout2':0,dy:-hopA(f,.5,1.3,1,28)});
  A.item('g2',{id:m(b,.2,2)?alt(b,1.6,'g2.pout','g2.pout2'):grab?'g2.reachL':f>=3.8?'g2.pout':0,dy:-hopA(f,1.2,2,1,28)});
  A.item('d',{id:m(d,.2,1.9)?alt(d,2.4,'d.joy','d.wave'):grab?alt(f,2,'d.joy','d.wave'):f>=3.8?'d.pout':0,dy:-hopA(d,.2,1.6,3,34)-hopA(f,1.9,3.5,3,30)});
  word(A,'大的是我的！',790,520,hump(.5,.8,2.2,2.6,f),48,...red);word(A,'是我先看到的！',1140,500,hump(2,2.3,4.4,5,f),46,...blue);}},
// 4 爸爸想辦法
{bg:'bg.4',FT:5.6,sk:SN(700,432,.5),
 st:{ba:{img:'b.think',x:756,y:998,s:.9,T:2.6,go:()=>{later_(1.3,'bell');}},
  holder:{img:'holder',x:952,y:872,s:.9,ts:1.4,T:2.2,go:()=>{lst([.3,.7,1.1],'wood',620);}},
  pot:{img:'pot',x:1108,y:870,s:.86,ts:1.2,T:2.2,go:()=>{later_(.3,'note',520);}},
  cat:{img:'cat',x:1272,y:1000,s:.75,ts:1.2,T:2.2,go:()=>{lst([.3,1],'quack');}}},
 fgo:()=>{later_(.5,'wood',500);later_(1,'wood',600);later_(2.4,'bell');later_(4,'win');},
 draw(A){const b=A.e('ba'),h=A.e('holder'),p=A.e('pot'),c=A.e('cat'),f=A.f;
  lamp(A,'l1',730,240,.7);ball(A,'st',1080,300,'star',1.6);bfly(A,'bf',1010,600,.35);A.seek();
  A.item('holder',{id:m(h,.2,1.6)?alt(h,4,'holder.w','holder'):m(f,.4,2.2)?alt(f,3,'holder.w','holder'):0,dy:-hopA(h,.2,1.4,3,20),r:wig(f,.4,2,7,14)});
  A.item('pot',{id:m(p,.2,1.9)?'pot.w':m(f,.3,4.4)?'pot.w':0,r:wig(p,.2,1.4,8,10)});
  A.item('cat',{id:m(c,.2,1.9)?alt(c,3,'cat.w','cat'):f>=2.6?'cat.w':0,dy:-hopA(c,.2,1.2,2,24)-hopA(f,2.8,3.8,2,26)});
  A.item('ba',{id:m(b,.2,1.1)?'b.think2':m(b,1.1,2.4)?'b.idea':m(f,.3,2.4)?alt(f,1,'b.think','b.think2'):f>=2.4?'b.idea':0,dy:-hopA(f,2.4,3,1,24)});
  sparks(A,880,560,f,2.5,4.6,80);word(A,'有辦法了！',1010,480,hump(2.5,2.8,5,5.6,f),56,...gold);}},
// 5 一人一根
{bg:'bg.5',FT:5.6,sk:SN(690,602,.5),
 st:{ba:{img:'b.give',x:790,y:998,s:.86,T:2.4,go:()=>{later_(.4,'wood',600);}},
  g1:{img:'g1.hold',x:976,y:998,s:.74,T:2.2,go:()=>{later_(.3,'pop');}},
  g2:{img:'g2.hold',x:1140,y:998,s:.69,T:2.2,go:()=>{lst([.3,.9],'hop');}},
  d:{img:'d.hold',x:1280,y:998,s:.6,T:2.2,go:()=>{lst([.3,.8],'hop');}}},
 fgo:()=>{later_(.4,'wood',560);later_(1.2,'wood',620);later_(2,'wood',700);later_(3.6,'win');},
 draw(A){const b=A.e('ba'),a=A.e('g1'),g=A.e('g2'),d=A.e('d'),f=A.f;
  bird(A,'b1',960,300,.45);bfly(A,'bf',1060,520,.45);A.seek();
  A.item('ba',{id:m(b,.2,2)?alt(b,2,'b.give2','b.give'):m(f,.3,3)?alt(f,1.6,'b.give2','b.give'):f>=3?'b.clap':0});
  A.item('g1',{id:m(a,.2,1.9)?'g1.bend':0,dy:-hopA(a,.3,1.5,2,18)-hopA(f,.4,1.2,1,40)-hopA(f,3,4.2,2,24)});
  A.item('g2',{dy:-hopA(g,.2,1.6,3,30)-hopA(f,1.2,2,1,40)-hopA(f,3.1,4.3,2,24),r:wig(g,.2,1.6,3,8)});
  A.item('d',{dy:-hopA(d,.2,1.6,3,34)-hopA(f,2,2.8,1,40)-hopA(f,3.2,4.4,2,24),r:wig(d,.2,1.6,4,9)});
  word(A,'折折看！',870,480,hump(2.8,3.1,4.8,5.4,f),56,...gold);}},
// 6 啪！斷了
{bg:'bg.6',FT:6,sk:SN(1330,1006,.5),
 st:{g1:{img:'g1.hold',x:756,y:998,s:.74,T:2.2,go:()=>{later_(.3,'squeak');}},
  g2:{img:'g2.hold',x:922,y:998,s:.69,T:2.2,go:()=>{later_(.3,'squeak');}},
  d:{img:'d.hold',x:1078,y:998,s:.6,T:2.2,go:()=>{later_(.3,'squeak');}},
  ba:{img:'b.std',x:1252,y:998,s:.86,T:2.2,go:()=>{lst([.4,.8,1.2],'wood',520);}}},
 fgo:()=>{later_(1,'wood',200);later_(2,'wood',240);later_(3,'wood',280);later_(4.2,'laugh');},
 draw(A){const a=A.e('g1'),g=A.e('g2'),d=A.e('d'),b=A.e('ba'),f=A.f;
  cloud(A,'c1',760,190,.6);cloud(A,'c2',1240,200,.55);bird(A,'b1',1000,230,.45);A.seek();
  const kid=(q,e,t)=>A.item(q,{id:m(e,.2,1.9)?q+'.bend':f>=t?q+'.snap':m(f,t-.7,t)?q+'.bend':0,r:wig(e,.2,1.6,3,30),dy:-hopA(f,t,t+.6,1,26)});
  kid('g1',a,1);kid('g2',g,2);kid('d',d,3);
  A.item('ba',{id:m(b,.2,1.9)?alt(b,3,'b.clap','b.clap2'):f>=4?alt(f,2,'b.clap','b.clap2'):0});
  word(A,'啪！',756,620,hump(1,1.15,1.9,2.2,f),72,...red);word(A,'啪！',922,590,hump(2,2.15,2.9,3.2,f),72,...gold);word(A,'啪！',1078,640,hump(3,3.15,3.9,4.2,f),72,...blue);
  word(A,'一根筷子，斷了！',1000,400,hump(3.8,4.1,5.4,6,f),50,...gold);}},
// 7 綁成一捆
{bg:'bg.7',FT:6,sk:SN(1318,648,.5),
 st:{ba:{img:'b.tie',x:750,y:998,s:.9,T:2.4,go:()=>{lst([.4,1.2],'squeak');}},
  loose:{img:'loose',x:942,y:862,s:.74,T:2.2,go:()=>{lst([.2,.6,1],'wood',600);}},
  string:{img:'string',x:1102,y:862,s:.84,ts:1.3,T:2.2,go:()=>{later_(.3,'note',760);}},
  d:{img:'d.std',x:1262,y:998,s:.6,T:2.2,go:()=>{lst([.4,.8,1.2],'wood',520);}}},
 fgo:()=>{lst([.4,.8,1.2],'wood',600);later_(2,'squeak');later_(2.6,'squeak');later_(3.4,'bell');later_(4.4,'win');},
 draw(A){const b=A.e('ba'),l=A.e('loose'),s=A.e('string'),d=A.e('d'),f=A.f,done=f>=3.1;
  ball(A,'ba',1272,459,'ball',.45);bird(A,'b1',1130,458,.4);A.seek();
  const sq=f>0?ss(.6,1.8,f)*(1-ss(3.1,3.5,f)):0;
  A.item('loose',done?{id:'bundle',k:.95}:{r:wig(l,.2,1.5,7,18),dy:-hopA(l,.2,1.2,3,18),sx:1-sq*.25});
  if(m(f,1.8,3.1)){const k=ss(1.8,2.6,f);fade(A,1,()=>A.put('string',lerp(1102,950,k),862-Math.sin(k*Math.PI)*120,.84-k*.2,k*360));}
  A.item('string',f>=1.8?{k:.001}:{id:m(s,.2,1.9)&&alt(s,4,1,0)?'string.w':0,r:wig(s,.2,1.6,14,9),dy:-hopA(s,.2,1.2,2,30)});
  A.item('ba',{id:m(b,.2,2)?alt(b,2,'b.tie2','b.tie'):m(f,.3,3.4)?alt(f,2.4,'b.tie2','b.tie'):f>=3.4?'b.wave':0});
  A.item('d',{id:m(d,.2,1.9)?alt(d,3,'d.clap','d.clap2'):f>=3.3?alt(f,2,'d.clap','d.clap2'):0,dy:-hopA(f,3.3,4.6,2,30)});
  sparks(A,942,820,f,3.2,5,110);word(A,'變成一捆了！',1010,560,hump(3.4,3.7,5.4,5.9,f),50,...gold);}},
// 8 大哥折折看
{bg:'bg.8',FT:6,sk:SN(668,1006,.5),
 st:{ba:{img:'b.std',x:746,y:998,s:.86,T:2.2,go:()=>{later_(.3,'hey',220);}},
  g1:{img:'g1.bun',x:928,y:998,s:.79,T:2.6,go:()=>{later_(.3,'squeak');later_(1.3,'squeak');}},
  dog:{img:'dog',x:1102,y:1000,s:.7,T:2.2,go:()=>{lst([.3,.8],'quack');}},
  bird:{img:'bird',x:1226,y:606,s:.85,ts:1.3,T:2.2,go:()=>{lst([.2,.8,1.3],'tweet');}}},
 fgo:()=>{lst([.5,1.7,2.9],'squeak');later_(4.4,'puff');},
 draw(A){const b=A.e('ba'),g=A.e('g1'),d=A.e('dog'),q=A.e('bird'),f=A.f,try_=m(f,.3,4.2);
  cloud(A,'c1',720,110,.7);cloud(A,'c2',1000,80,.55);toss(A,'lf1',840,520,'leaf');toss(A,'lf2',1080,430,'leaf.r');A.seek();
  A.item('ba',{id:m(b,.2,2)?alt(b,1.6,'b.open','b.point'):m(f,.3,2)?'b.point':f>=4.4?'b.think':0});
  A.item('g1',{id:m(g,.2,2.3)?alt(g,1.8,'g1.strain','g1.strain2'):try_?alt(f,1.6,'g1.strain','g1.strain2'):f>=4.2?'g1.tired':0,dx:wig(f,.4,4,3,40)});
  A.item('dog',{id:m(d,.2,1.9)?alt(d,4,'dog.w','dog'):try_?alt(f,3,'dog.w','dog'):0,dy:-hopA(d,.2,1.5,3,34)-hopA(f,.8,3.8,4,22)});
  A.item('bird',{id:m(q,.2,1.8)?alt(q,4,'bird.f','bird.w'):0,dy:-hopA(q,.2,1.6,3,26)-hopA(f,1.4,2.4,2,20)});
  sweat(A,928,704,f,1,4.2);word(A,'嗯——！',930,520,hump(.6,.9,2.4,2.8,f),56,...red);word(A,'折不斷！',1000,450,hump(4.4,4.7,5.5,6,f),56,...gold);}},
// 9 換我試試
{bg:'bg.9',FT:6,sk:SN(700,676,.5),
 st:{ba:{img:'b.std',x:744,y:998,s:.86,T:2.2,go:()=>{later_(.3,'hey',220);}},
  g2:{img:'g2.bun',x:922,y:998,s:.72,T:2.6,go:()=>{later_(.3,'squeak');later_(1.3,'squeak');}},
  d:{img:'d.bun',x:1092,y:998,s:.63,T:2.6,go:()=>{later_(.3,'squeak');later_(1.3,'squeak');}},
  frog:{img:'frog',x:1268,y:990,s:.8,ts:1.3,T:2.2,go:()=>{lst([.2,.9],'quack');}}},
 fgo:()=>{lst([.5,1.7,2.9],'squeak');later_(4.4,'puff');},
 draw(A){const b=A.e('ba'),g=A.e('g2'),d=A.e('d'),q=A.e('frog'),f=A.f,try_=m(f,.3,4.2);
  cloud(A,'c1',720,130,.6);bfly(A,'bf',1020,480,.45);bird(A,'b1',1200,440,.4);A.seek();
  A.item('ba',{id:m(b,.2,2)?alt(b,2,'b.open','b.std'):m(f,.3,1.6)?'b.point':f>=4.4?'b.clap':0,r:m(b,.3,1.6)?Math.sin(b*7)*2:0});
  const kid=(n,e,o)=>A.item(n,{id:m(e,.2,2.3)?alt(e,1.8,n+'.strain',n+'.strain2'):try_?alt(f+o,1.6,n+'.strain',n+'.strain2'):f>=4.2?n+'.tired':0,dx:wig(f,.4,4,3,40+o*7)});
  kid('g2',g,0);kid('d',d,.5);
  A.item('frog',{id:m(q,.2,1.9)?alt(q,2.4,'frog.p','frog'):m(f,.5,4)?alt(f,2,'frog.p','frog'):0,dy:-hopA(q,.3,1.6,2,40)-hopA(f,4.3,5.2,1,36)});
  sweat(A,922,730,f,1,4.2);sweat(A,1092,765,f,1.4,4.2);word(A,'好硬喔！',1005,500,hump(4.4,4.7,5.5,6,f),56,...gold);}},
// 10 爸爸的話
{bg:'bg.10',FT:6,sk:SN(1310,708,.5),
 st:{ba:{img:'b.open',x:800,y:998,s:.86,T:2.4,go:()=>{later_(.3,'hey',220);}},
  broken:{img:'broken',x:946,y:856,s:.6,T:2,go:()=>{later_(.3,'wood',300);}},
  bundle:{img:'bundle',x:1118,y:856,s:.62,T:2.2,go:()=>{later_(.3,'bell');}},
  d:{img:'d.think',x:1266,y:998,s:.6,T:2.4,go:()=>{later_(1.3,'pop');}}},
 fgo:()=>{later_(.6,'wood',300);later_(2,'bell');later_(3.4,'bell');later_(4.4,'win');},
 draw(A){const b=A.e('ba'),k=A.e('broken'),u=A.e('bundle'),d=A.e('d'),f=A.f,ok=f>=3.6;
  lamp(A,'l1',1180,270,.6);bird(A,'b1',960,224,.4);A.seek();
  A.put(ok?alt(f,2,'g1.clap','g1.clap2'):'g1.std',978,940,.6);A.put(ok?alt(f,2,'g2.clap2','g2.clap'):'g2.std',1098,936,.58);A.put('stool',1006,1000,1);
  A.item('broken',{r:wig(k,.2,1.4,9,9),dy:-hopA(k,.2,1,1,40)-hopA(f,.5,1.3,1,44)});
  A.item('bundle',{dy:-hopA(u,.2,1.2,2,40)-hopA(f,1.9,2.7,1,50)});
  A.item('ba',{id:m(b,.2,2)?alt(b,1.6,'b.open2','b.open'):m(f,.3,3.6)?alt(f,.8,'b.open2','b.open'):ok?'b.clap':0});
  A.item('d',{id:m(d,.2,1.2)?'d.think':m(d,1.2,2.2)?'d.joy':m(f,.3,3.4)?'d.think':ok?'d.clap':0,dy:-hopA(d,1.2,2,1,30)});
  sparks(A,1096,820,u,.2,2,90);sparks(A,1096,820,f,2,3.8,90);word(A,'一根，斷了',890,500,hump(.6,.9,3,3.4,f),46,...blue);word(A,'一捆，不斷',1110,560,hump(2,2.3,3.6,4,f),46,...red);word(A,'三個人一起！',1000,440,hump(3.9,4.2,5.4,6,f),56,...gold);}},
// 11 一起玩
{bg:'bg.11',FT:6,sk:SN(1000,612,.5),
 st:{g1:{img:'g1.std',x:752,y:998,s:.74,T:2.2,go:()=>{later_(.3,'hop');}},
  ride:{img:'ride',x:946,y:1000,s:.94,T:2.6,go:()=>{lst([.3,.9,1.5],'wood',300);later_(.6,'laugh');}},
  g2:{img:'g2.clap',x:1108,y:998,s:.69,T:2.2,go:()=>{lst([.4,.8,1.2],'note',660);}},
  ba:{img:'b.wave',x:1222,y:998,s:.82,T:2.2,go:()=>{later_(.3,'hey',220);}}},
 fgo:()=>{later_(.4,'laugh');lst([.8,1.8,2.8],'wood',300);later_(3.6,'note',660);later_(4.6,'win');},
 draw(A){const a=A.e('g1'),r=A.e('ride'),g=A.e('g2'),b=A.e('ba'),f=A.f,rock=m(f,.4,4.8);
  cloud(A,'c1',720,110,.65);cloud(A,'c2',1140,90,.6);bfly(A,'bf',1070,480,.45);A.seek();
  const sw=rock?Math.sin((f-.4)*5)*8*hump(.4,.8,4.2,4.8,f):0;
  A.item('ride',{id:m(r,.2,2.2)?alt(r,2,'ride.j','ride'):rock?alt(f,1.4,'ride.j','ride'):0,r:wig(r,.2,2.2,10,6)+sw});
  A.item('g1',{id:m(a,.2,1.9)?alt(a,2,'g1.reachR','g1.std'):rock?alt(f,1.6,'g1.reachR','g1.std'):f>=4.8?'g1.clap':0});
  A.item('g2',{id:m(g,.2,1.9)?alt(g,3,'g2.clap','g2.clap2'):rock?alt(f,2.4,'g2.clap','g2.clap2'):f>=4.8?'g2.joy':0,dy:-hopA(f,4.8,5.6,1,30)});
  A.item('ba',{id:m(b,.2,2)?alt(b,3,'b.wave','b.wave2'):f>=3.4?alt(f,2,'b.wave','b.clap'):0});
  hearts(A,1000,620,f,3,5.6);word(A,'等一下換我！',1130,500,hump(1,1.3,3,3.4,f),46,...blue);word(A,'好，換你！',900,430,hump(3.4,3.7,5.4,6,f),50,...gold);}},
// 12 一起吃飯
{bg:'bg.12',FT:6,sk:SN(884,496,.5),
 st:{ba:{img:'b.eat',x:764,y:896,s:.9,T:2.2,go:()=>{later_(.4,'wood',620);}},
  g1:{img:'g1.eat',x:934,y:898,s:.8,T:2.2,go:()=>{later_(.4,'wood',680);}},
  g2:{img:'g2.eat',x:1086,y:900,s:.75,T:2.2,go:()=>{later_(.4,'note',660);}},
  d:{img:'d.eat',x:1234,y:900,s:.67,T:2.2,go:()=>{later_(.4,'squeak');}}},
 fgo:()=>{later_(.5,'wood',620);later_(1.2,'wood',700);later_(2,'laugh');later_(4,'win');},
 draw(A){const f=A.f,who=[['ba','b'],['g1','g1'],['g2','g2'],['d','d']];
  ball(A,'mo',884,300,'moon',.45);ball(A,'st',1120,290,'star',1.5);A.seek();
  who.forEach(([q,p],i)=>{const e=A.e(q),all=m(f,.3+i*.2,4.4);A.item(q,{id:m(e,.2,2)?alt(e,2,p+'.eat2',p+'.eat'):all?alt(f+i*.3,1.4,p+'.eat2',p+'.eat'):f>=4.4?p+'.eat2':0,dy:-hopA(e,.3,1.5,2,16)-hopA(f,3+i*.15,3.8+i*.15,1,22)});});
  A.put('dtable',1000,1014,1);hearts(A,1000,640,f,2.4,5.2);word(A,'好好吃！',1000,520,hump(1.6,1.9,3.4,3.8,f),52,...gold);word(A,'以後要互相幫忙！',1000,470,hump(4,4.3,5.4,6,f),50,...blue);}},
]});}

START();
