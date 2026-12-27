// 《但以理在獅子坑》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、animals.js、things.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子（結尾留下的改變除外，重貼才還原）
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const zzz=(A,x,y,t,a,b,id='note')=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(id,x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const bits=(A,x,y,t,a,b,id='drop')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.5+i/6)%1,g=-2.6+i*.42;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*k*90,y+Math.sin(g)*k*110+k*k*80,.9,i*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*170,.8+k*.4));}};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],green=['#fffaf0','#3f8a4a'],red=['#fffaf0','#c8502e'];
// 三兄弟、三媳婦：一個接一個
const DV=(x,y,s=.5)=>({img:'dove',hap:'dove.h',x,y,s});
const bfly=(A,n,x,y)=>A.sc(n,'bfly',x+Math.sin(A.t*.7+x)*14,y+Math.sin(A.t*1.6+x)*8,.5,{id2:'bfly.b',hop:30,fx:['pop']});
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const bird=(A,n,x,y,s=.45)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:30,fx:['tweet']});
const lamp=(A,n,x,y,s=.8)=>A.sc(n,'lamp',x,y,s,{id2:'lamp.b',hop:8,fx:['bell']});
const vase=(A,n,x,y,s=.6)=>A.sc(n,'vase',x,y,s,{id2:'vase.b',swing:10,fx:['clank']});
const plant=(A,n,x,y,s=.6)=>A.sc(n,'palm',x,y,s,{id2:'palm.b',swing:8,fx:['puff']});
const flower=(A,n,x,y,s=.65,id='fl')=>A.sc(n,id,x,y,s,{swing:14,fx:['pop']});
const star=(A,n,x,y,s=.6)=>A.sc(n,'star',x,y,s*(1+.06*Math.sin(A.t*2+x)),{id2:'star.b',hop:18,fx:['bell']});
const tint=(A,col,a,x,y,w,h)=>fade(A,a,()=>{A.c.fillStyle=col;A.c.fillRect(x,y,w,h);});
const PIT={x:985,y:880,rx:160,ry:66};
// 坑口以下（前緣外面）的東西看不到
const inpit=(A,g)=>A.clip(c=>{const{x,y,rx,ry}=PIT;c.moveTo(-100,-600);c.lineTo(2100,-600);c.lineTo(2100,y);c.lineTo(x+rx,y);c.ellipse(x,y,rx,ry,0,0,Math.PI);c.lineTo(-100,y);c.closePath();},g);
const inpit_=(A,up,g)=>up<.55?inpit(A,g):g();
const ropeLine=(A,pts)=>{const c=A.c;c.save();c.lineCap='round';c.lineJoin='round';for(const[col,w]of[['#8a6230',11],['#e0b46c',6]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}c.restore();};
BOOK({side:'#e8dcc0',tray:'#7fb0d2',pages:[
// 1 忠心的但以理
{bg:'bg.1',FT:5.6,sk:DV(905,520),
 st:{king:{img:'k.sit',x:1224,y:972,s:.55,T:2.4,go:()=>{lst([.3,.9],'hey',200);later_(1.4,'bell');}},
  daniel:{img:'d.std',x:878,y:975,s:.6,T:2.4,go:()=>{later_(.3,'page');later_(1.5,'blip');}},
  chest:{img:'chest',x:738,y:975,s:.6,T:2.4,go:()=>{later_(.3,'creak');lst([.6,.9,1.2],'note',880);later_(1.9,'wood',200);}},
  desk:{img:'desk',x:1044,y:988,s:.56,ts:1.1,T:2.4,go:()=>{later_(.3,'page');later_(1.6,'page');}}},
 fgo:()=>{later_(.5,'hey',330);later_(1.6,'bell');lst([2.2,2.5,2.8],'hop');later_(4.6,'win');},
 draw(A){const k=A.e('king'),d=A.e('daniel'),h=A.e('chest'),t=A.e('desk'),f=A.f;
  vase(A,'lp',1092,668,.55);bird(A,'bd',1098,522,.42);plant(A,'pm',682,790,.55);A.seek();
  A.item('king',{id:m(k,.2,1.9)?alt(k,2,'k.sit.nod','k.sit.up'):m(f,1.5,3.6)?'k.sit.up':f>=3.6?'k.sit.nod':0});
  A.item('daniel',{id:m(d,.2,1.9)?(d<1.2?'d.read':'d.read2'):m(f,.4,2.2)?'d.bow':f>=2.2?'d.happy':0,dy:-hopA(f,2.4,3.6,2,22)});
  A.item('chest',{id:m(h,.25,1.9)?'chest.open':0});
  A.item('desk',{id:m(t,.25,1.8)?'desk.open':0});
  if(m(h,.4,1.9))sparks(A,738,860,h,.4,1.9,56);
  if(m(f,1.6,4.6))sparks(A,1000,700,f,1.6,4.6,190);
  word(A,'你真忠心！',1070,620,hump(2,2.3,4,4.6,f),48,...gold);}},
// 2 找不到錯處
{bg:'bg.2',FT:6,sk:DV(1135,744,.45),
 st:{off1:{img:'a.std',x:766,y:982,s:.57,T:2.4,go:()=>{later_(.3,'blip');later_(1.3,'blip');}},
  off2:{img:'b.read',x:1234,y:982,s:.57,T:2.4,go:()=>{lst([.3,.8,1.3],'page');}},
  pile:{img:'pile',x:1000,y:988,s:.6,ts:1.1,T:2.4,go:()=>{lst([.3,.9],'rattle');}},
  dwork:{img:'d.read',x:1000,y:748,s:.5,T:2.4,go:()=>{later_(.4,'note',520);later_(.8,'note',660);}}},
 fgo:()=>{lst([.4,.9,1.4,1.9,2.4],'page');later_(3.6,'owl');later_(5,'win');},
 draw(A){const a=A.e('off1'),b=A.e('off2'),p=A.e('pile'),d=A.e('dwork'),f=A.f;
  bird(A,'bd',1064,436,.4);lamp(A,'lp',868,742,.75);vase(A,'vs',1142,884,.6);A.seek();
  A.item('dwork',{id:m(d,.2,1.9)?'d.read2':m(f,.3,5)?(Math.floor(f*.8)%2?'d.read2':0):f>=5?'d.read2':0});
  const busy=m(f,.3,3.4);
  A.item('off1',{id:m(a,.2,1.9)?alt(a,1.6,'a.look','a.look2'):busy?alt(f,2,'a.look','a.look2'):f>=3.4?'a.shrug':0,dx:busy?40*Math.sin(f*2.2):0});
  A.item('off2',{id:m(b,.2,1.9)?alt(b,2.4,'b.read2','b.read'):busy?alt(f,3,'b.read2','b.read'):f>=3.4?'b.shrug':0,dx:busy?-40*Math.sin(f*2.2):0});
  A.item('pile',{id:m(p,.2,.8)||m(p,1.1,1.7)||(busy&&Math.floor(f*2.5)%2)?'pile.up':0});
  if(busy)bits(A,1000,880,f,.4,3.4,'note');
  word(A,'找找找……',1000,460,hump(.5,.8,2.6,3.2,f),46,...blue);word(A,'什麼錯也沒有！',1000,460,hump(3.6,3.9,5.4,5.9,f),50,...red);}},
// 3 王蓋了印
{bg:'bg.3',FT:6,sk:DV(1244,668,.45),
 st:{kingsit:{img:'k.sit.plain',x:1000,y:806,s:.58,T:2.4,go:()=>{later_(.3,'hey',200);}},
  offs:{img:'offs',x:772,y:982,s:.54,T:2.4,go:()=>{lst([.4,1],'hey',300);}},
  decree:{img:'decree',x:1228,y:928,s:.62,T:2.2,go:()=>{lst([.3,.9],'page');}},
  seal:{img:'seal',x:1088,y:984,s:.62,ts:1.15,T:2.2,go:()=>{later_(.3,'pop');later_(1.2,'wood',220);}}},
 fgo:()=>{later_(.4,'hey',320);later_(1.6,'blip');later_(2.7,'dong');later_(5,'win');},
 draw(A){const k=A.e('kingsit'),o=A.e('offs'),d=A.e('decree'),s=A.e('seal'),f=A.f;
  lamp(A,'lp',1136,806,.6);plant(A,'pm',700,668,.5);vase(A,'vs',1306,792,.62);A.seek();
  A.item('kingsit',{id:m(k,.2,1.9)?'k.sit.lean':m(f,.3,1.4)?'k.sit.think':m(f,1.4,3.4)?'k.sit.lean':0});
  A.item('offs',{id:m(o,.2,1.9)?alt(o,1.4,'offs.bow','offs'):m(f,.3,1.6)?'offs.bow':f>=3.2?'offs.sly':0,dy:-hopA(o,1.4,2,1,14)});
  A.item('decree',{id:f>=2.75?'decree.s':0,r:wig(d,.2,1.8,7,8)});
  const fly=m(f,1.6,4);
  A.item('seal',{id:fly?'cushion':m(s,.2,.5)||m(s,.9,1.3)?'seal.up':0,dy:-hopA(s,.3,1.2,1,30)});
  if(fly){const go=ss(1.6,2.5,f),back=ss(3.1,3.9,f),g=go*(1-back),x=lerp(1088,1228,g),y=lerp(954,884,g)-Math.sin(g*Math.PI)*120+30*arc(2.5,2.95,f);A.put('stamp',x,y,.62);}
  if(m(f,2.7,4.2))sparks(A,1228,850,f,2.7,4.2,60);
  word(A,'蓋印！',1228,640,hump(2.7,2.9,3.8,4.2,f),56,...red);word(A,'誰也不能改',1000,440,hump(4,4.3,5.5,6,f),50,...gold);}},
// 4 照常禱告
{bg:'bg.4',FT:7,sk:DV(668,468,.42),
 st:{window:{img:'window',x:976,y:756,s:.9,T:2.4,go:()=>{later_(.4,'creak');later_(1.5,'tweet');}},
  mat:{img:'mat',x:976,y:962,s:.95,T:2.2,go:()=>{later_(.3,'puff');}},
  dpray:{img:'d.pray',x:976,y:958,s:.6,T:2.6,go:()=>{later_(.4,'note',520);later_(1.4,'note',660);}},
  sun:{img:'sunst',x:735,y:330,s:.55,ts:1.2,T:2.4,go:()=>{lst([.3,.8,1.3],'note',880);}}},
 fgo:()=>{later_(.6,'bell');later_(2.6,'bell');later_(4.6,'bell');later_(6,'win');},
 draw(A){const w=A.e('window'),mt=A.e('mat'),d=A.e('dpray'),s=A.e('sun'),f=A.f;
  vase(A,'vs',1238,330,.55);plant(A,'pm',1304,860,.62);A.seek();
  // 早上、中午、傍晚：窗裡的天色跟著換，太陽走過去再回來
  const am=f>0?hump(.2,.6,1.8,2.3,f):0,pm=f>0?hump(4.2,4.7,5.8,6.4,f):0;
  A.clip(c=>{c.moveTo(640,468);c.lineTo(640,300);c.quadraticCurveTo(640,206,735,206);c.quadraticCurveTo(830,206,830,300);c.lineTo(830,468);c.closePath();},()=>{tint(A,'#ff9ab0',am*.45,630,190,220,290);tint(A,'#ff8a2a',pm*.55,630,190,220,290);});
  let dx=0,dy=0;if(f>0){const P=[[0,0,0],[.6,-42,66],[2.4,0,-52],[4.6,44,66],[6.4,0,0]];for(let i=1;i<P.length;i++)if(f<=P[i][0]){const a=P[i-1],b=P[i],k=ss(a[0],b[0],f);dx=lerp(a[1],b[1],k);dy=lerp(a[2],b[2],k);break;}}
  A.item('sun',{id:m(s,.2,1.9)?alt(s,3,'sunst.b','sunst'):0,dx,dy,k:1+.12*arc(.3,1.6,s),r:0});
  A.item('window',{id:m(w,.25,1.3)?'window.half':0});
  A.item('mat',{id:m(mt,.2,.8)||m(mt,1.1,1.6)?'mat.b':0});
  const bow=m(f,.4,1.8)||m(f,2.4,3.8)||m(f,4.4,5.8);
  A.item('dpray',{id:m(d,.2,2.2)?'d.look':bow?'d.pray2':0});
  word(A,'早上',1190,600,hump(.4,.7,1.8,2.2,f),56,...gold);word(A,'中午',1190,600,hump(2.4,2.7,3.8,4.2,f),56,...blue);word(A,'傍晚',1190,600,hump(4.4,4.7,5.8,6.2,f),56,...red);}},
// 5 被看見了
{bg:'bg.5',FT:6,sk:DV(926,214,.45),
 st:{dwin:{img:'dwin',x:1056,y:588,s:.62,T:2.4,go:()=>{later_(.4,'note',520);later_(1.3,'note',660);}},
  hide:{img:'hide',x:770,y:978,s:.6,T:2.4,go:()=>{later_(.3,'puff');later_(1.4,'puff');}},
  point:{img:'a.point',x:1236,y:978,s:.58,T:2.4,go:()=>{lst([.3,.9],'hey',520);}},
  cat:{img:'cat',x:1010,y:986,s:.62,ts:1.15,T:2.2,go:()=>{later_(.3,'squeak');later_(1.1,'squeak');}}},
 fgo:()=>{later_(.3,'pop');later_(1,'hey',480);lst([2.4,2.7,3,3.3,3.6,3.9],'wood',320);later_(5,'win');},
 draw(A){const w=A.e('dwin'),h=A.e('hide'),p=A.e('point'),c=A.e('cat'),f=A.f;
  cloud(A,'c1',790,160,.8);bird(A,'bd',1190,214,.42);A.sc('sb','shrub',702,700,.45,{swing:9,fx:['puff']});flower(A,'fl',920,842,.55,'fl.o');A.seek();
  A.item('dwin',{id:m(w,.2,1.9)?(w<1.2?'dwin.bow':'dwin.up'):0});
  const run=m(f,2.2,4.6),dx=run?-34*Math.abs(Math.sin((f-2.2)*1.9)):0;
  A.item('hide',{id:m(h,.2,1.6)?'hide.peek':m(h,1.6,2.1)?'hide.duck':m(f,.3,5)?'hide.peek':f>=5?'hide.peek':0,dx,dy:run?-hopA(f,2.2,4.6,6,16):0});
  A.item('point',{id:m(p,.2,1.9)?alt(p,2.4,'a.point2','a.point'):run?alt(f,3,'a.point2','a.point'):0,dx,dy:-hopA(f,2.2,4.6,6,18)});
  A.item('cat',{id:m(c,.2,.8)||m(c,1.1,1.8)?'cat.b':m(f,.4,2)?'cat.b':0,r:wig(c,.2,1.8,3,10)});
  word(A,'他在禱告！',1000,700,hump(.8,1.1,2.2,2.6,f),50,...red);word(A,'快去告訴王！',1000,700,hump(2.8,3.1,4.6,5.2,f),50,...red);}},
// 6 王好著急
{bg:'bg.6',FT:7,sk:DV(712,494,.45),
 st:{ksad:{img:'k.sad',x:990,y:972,s:.62,T:2.6,go:()=>{later_(.3,'hey',180);later_(1.4,'hey',160);}},
  rule:{img:'b.rule',x:1232,y:978,s:.55,T:2.4,go:()=>{lst([.3,.9],'page');}},
  oask:{img:'a.std',x:756,y:978,s:.56,T:2.4,go:()=>{lst([.3,.9],'hey',300);}},
  sunset:{img:'sunset',x:790,y:330,s:.66,T:2.4,go:()=>{later_(.4,'note',392);later_(1,'note',330);}}},
 fgo:()=>{lst([.4,1,1.6,2.2,2.8,3.4],'wood',160);later_(3.4,'hey',300);later_(5,'dong');later_(6,'win');},
 draw(A){const k=A.e('ksad'),r=A.e('rule'),o=A.e('oask'),s=A.e('sunset'),f=A.f;
  cloud(A,'c1',1180,250,.8);flower(A,'f1',676,800,.55);flower(A,'f2',1330,800,.55,'fl.o');A.hit('pool',840,676,80,80,['water']);A.seek();
  const sink=f>0?ss(.8,5.6,f):0;if(sink>0)tint(A,'#2a2050',sink*.22,0,0,2000,1010);
  A.clip(c=>c.rect(0,-200,2000,696),()=>A.item('sunset',{id:m(s,.2,1.9)?'sunset.b':0,dy:sink*130+(m(s,.2,2)?44*arc(.2,2,s):0)}));
  const pace=m(f,.3,5),px=pace?Math.sin((f-.3)*1.55)*100:0;
  A.item('rule',{id:m(r,.2,1.9)?'b.rule2':m(f,3.4,5.4)?'b.rule2':0,dy:-hopA(r,.3,1.4,2,16)});
  A.item('oask',{id:m(o,.2,1.9)?alt(o,2.2,'a.ask','a.std'):m(f,3.4,5.4)?'a.ask':0});
  A.item('ksad',{id:m(k,.2,2.2)?alt(k,1.4,'k.think','k.sad2'):pace?alt(f,1,'k.think','k.sad'):f>=5?'k.sad2':0,dx:px+(m(k,.2,2.2)?Math.sin((k-.2)*3.14)*60:0),dy:-hopA(k,.2,2.2,4,8)-(pace?Math.abs(Math.sin(f*6))*8:0)});
  word(A,'怎麼救他呢？',1000,560,hump(.6,.9,2.6,3.2,f),48,...blue);word(A,'命令不能改！',1000,560,hump(3.5,3.8,5.2,5.8,f),50,...red);}},
// 7 獅子坑
{bg:'bg.7',FT:7,sk:DV(1316,656,.42),
 st:{dstand:{img:'d.calm',x:744,y:806,s:.56,T:2.4,go:()=>{later_(.4,'note',660);},after:()=>({x:985,y:1500})},
  kbless:{img:'k.std',x:1244,y:806,s:.54,T:2.4,go:()=>{later_(.4,'hey',260);}},
  lions:{img:'H.pair',x:985,y:920,s:.46,T:2.4,go:()=>{later_(.4,'heave');later_(1.1,'hey',130);}},
  stone:{img:'stone',x:1258,y:988,s:.66,T:2.2,go:()=>{lst([.3,.7],'wood',110);later_(1.2,'dong');},after:()=>({x:985,y:956})},
  seals:{img:'seals',x:748,y:982,s:.62,ts:1.15,T:2.2,go:()=>{lst([.3,.7,1.1],'blip');},after:()=>({x:985,y:925})}},
 fgo:()=>{later_(.3,'hey',330);later_(1.4,'hop');later_(2,'blow');lst([3.6,4,4.4],'wood',90);later_(4.7,'dong');lst([5.4,5.8],'wood',260);later_(6.4,'win');},
 draw(A){const d=A.e('dstand'),k=A.e('kbless'),l=A.e('lions'),s=A.e('stone'),se=A.e('seals'),f=A.f;
  star(A,'s1',856,250,.7);star(A,'s2',1130,190,.6);star(A,'s3',724,330,.6);A.seek();
  const down=f>0?ss(.6,1.8,f):0,sink=f>0?ss(1.9,3.2,f):0;
  inpit(A,()=>{if(f<3.3)A.item('dstand',{id:m(d,.2,1.9)?'d.calm.up':f>.3?'d.calm':0,dx:241*down,dy:74*down-Math.sin(down*Math.PI)*110+260*sink});
   A.item('lions',{id:m(l,.2,1.9)?'H.pair.yawn':m(f,2.2,3.6)?'H.pair':0,dy:-hopA(f,2.4,3.4,2,10)});});
  A.item('kbless',{id:m(k,.2,1.9)?'k.look':m(f,.2,2.6)?'k.point':f>=2.6?'k.sad':0});
  const roll=f>0?ss(3.5,4.7,f):0;
  A.item('stone',{dx:-273*roll,dy:-32*roll,k:1+.75*roll,sy:1-.36*roll,r:wig(s,.2,1.6,6,9)+(m(f,3.5,4.7)?Math.sin(f*22)*2:0),id:f>=5.9?'stone.s':0});
  const put_=f>0?ss(5,5.8,f):0;if(put_<1)A.item('seals',{id:m(se,.2,1.9)?'seals.up':0,dx:237*put_,dy:-70*put_-Math.sin(put_*Math.PI)*110,k:1-.3*put_});
  if(m(f,5.8,7))sparks(A,985,880,f,5.8,7,110);
  word(A,'你的神一定救你！',1000,560,hump(.4,.7,2.6,3.2,f),46,...gold);word(A,'咚！',1000,740,hump(4.6,4.8,5.3,5.6,f),60,...red);word(A,'蓋上封印',1000,620,hump(5.6,5.9,6.6,7,f),48,...blue);}},
// 8 坑裡的夜晚
{bg:'bg.8',FT:6.6,dark:1,sk:DV(668,806,.42),
 st:{dsit:{img:'d.sit',x:1000,y:936,s:.58,T:2.4,go:()=>{later_(.4,'note',520);later_(1.2,'note',660);}},
  angel:{img:'ag',x:1000,y:588,s:.56,T:2.6,go:()=>{lst([.3,.55,.8],'bell');later_(1.6,'blow');}},
  bigl:{img:'L.sit',x:762,y:928,s:.4,T:2.4,go:()=>{later_(.3,'heave');later_(.8,'hey',130);}},
  lioness:{img:'F.lie',x:1234,y:922,s:.4,T:2.4,go:()=>{later_(.4,'hey',180);}},
  cub:{img:'C.sit',x:872,y:1000,s:.3,ts:1.15,T:2.4,go:()=>{lst([.4,1,1.4],'squeak');}}},
 fgo:()=>{later_(.5,'blow');later_(1.3,'heave');later_(2.3,'heave');later_(3.3,'squeak');lst([4.6,5.4],'owl');later_(6,'win');},
 draw(A){const d=A.e('dsit'),a=A.e('angel'),b=A.e('bigl'),l=A.e('lioness'),c=A.e('cub'),f=A.f;
  A.sc('b1','bloom',682,602,.9,{swing:16,fx:['pop']});A.sc('b2','bloom',1318,562,.9,{swing:16,fx:['pop']});
  if(A.on('angel'))fade(A,.3+.06*Math.sin(A.t*2),()=>{const g=A.c.createRadialGradient(1000,460,20,1000,460,240);g.addColorStop(0,'#fff8c8');g.addColorStop(1,'rgba(255,248,200,0)');A.c.fillStyle=g;A.c.fillRect(760,220,480,480);});
  A.seek();
  A.item('angel',{id:m(a,.2,2.2)?(a<1.3?'ag.open':'ag.hush'):m(f,.3,3.4)?'ag.hush':0,dy:Math.sin(A.t*1.4)*5-12*arc(.2,1.2,a)});
  A.item('dsit',{id:m(d,.2,1.9)?alt(d,1.6,'d.pet','d.sit.nod'):m(f,1,4.4)?'d.sit.nod':f>=4.4?'d.pet':0});
  A.item('bigl',{id:m(b,.2,1.9)?'L.yawn':m(f,.8,1.9)?'L.yawn':f>=1.9?'L.sleep':0});
  A.item('lioness',{id:m(l,.2,1.9)?'F.up':m(f,1.8,2.9)?'F.yawn':f>=2.9?'F.sleep':0});
  A.item('cub',{id:m(c,.2,1.9)?alt(c,2,'C.happy','C.sit'):m(f,2.8,3.8)?'C.happy':f>=3.8?'C.sleep':0,dy:-hopA(c,.2,1.4,3,16)});
  if(f>=4.2){zzz(A,740,790,f%3,0,3,'note');zzz(A,1250,800,(f+1.4)%3,0,3,'note');}
  word(A,'噓──',1000,250,hump(.5,.8,2,2.6,f),60,...blue);word(A,'呼嚕……呼嚕……',1000,680,hump(4.4,4.7,6,6.6,f),46,...gold);}},
// 9 王睡不著
{bg:'bg.9',FT:6.4,dark:1,sk:DV(1182,500,.42),
 st:{kbed:{img:'kbed',x:1008,y:944,s:.6,T:2.6,go:()=>{later_(.4,'hey',160);later_(1.6,'blow');}},
  moon:{img:'moon',x:770,y:330,s:.7,T:2.4,go:()=>{lst([.3,.9],'note',990);}},
  dinner:{img:'dinner',x:754,y:988,s:.6,ts:1.1,T:2.4,go:()=>{later_(.3,'clank');}},
  candle:{img:'candle',x:1244,y:988,s:.68,T:2.4,go:()=>{lst([.3,.8],'puff');}}},
 fgo:()=>{later_(.4,'note',330);later_(1.8,'hey',150);later_(3,'owl');later_(4.6,'tweet');later_(5.4,'win');},
 draw(A){const k=A.e('kbed'),mn=A.e('moon'),d=A.e('dinner'),c=A.e('candle'),f=A.f;
  const dawn=f>0?ss(2.6,5.4,f):0;if(dawn>0)A.clip(x=>{x.moveTo(690,500);x.lineTo(690,250);x.quadraticCurveTo(690,140,1000,140);x.quadraticCurveTo(1310,140,1310,250);x.lineTo(1310,500);x.closePath();},()=>{const g=A.c.createLinearGradient(0,140,0,500);g.addColorStop(0,'#8a9ad8');g.addColorStop(1,'#ffc8a0');fade(A,dawn*.72,()=>{A.c.fillStyle=g;A.c.fillRect(690,140,620,360);});});
  star(A,'s1',900,224,.55);star(A,'s2',1096,192,.5);vase(A,'vs',1322,770,.6);A.seek();
  const go=f>0?ss(.3,4.8,f):0;
  A.item('moon',{id:m(mn,.2,1.9)?'moon.b':0,dx:468*go,dy:-Math.sin(go*Math.PI)*90+go*40,r:wig(mn,.2,1.8,9,7)});
  A.item('kbed',{id:m(k,.2,2.3)?(k<.9?'kbed.l':k<1.6?'kbed.r':'kbed.sigh'):m(f,.3,4.4)?['kbed.l','kbed.r','kbed.sigh','kbed.up'][Math.floor((f-.3)/1.05)%4]:f>=4.4?'kbed.up':0});
  A.item('dinner',{id:m(d,.2,1.9)?'dinner.b':0,r:wig(d,.2,.8,2,20)});
  A.item('candle',{id:m(c,.2,1.9)?alt(c,5,'candle.b','candle'):0});
  word(A,'睡不著……',1000,610,hump(.8,1.1,2.8,3.4,f),48,...blue);word(A,'天快亮了！',1000,610,hump(4.4,4.7,5.8,6.3,f),52,...gold);}},
// 10 天一亮
{bg:'bg.10',FT:6.6,sk:DV(1320,664,.42),
 st:{kcall:{img:'k.kneel',x:752,y:858,s:.55,T:2.4,go:()=>{lst([.3,.9],'hey',300);}},
  dup:{img:'d.up',x:914,y:928,s:.56,T:2.4,go:()=>{lst([.4,1],'hey',420);}},
  lsleep:{img:'H.sleep',x:1066,y:938,s:.42,ts:1.1,T:2.4,go:()=>{later_(.5,'owl');}},
  sunrise:{img:'sunst',x:1222,y:430,s:.72,T:2.4,go:()=>{lst([.3,.7,1.1],'note',780);}}},
 fgo:()=>{later_(.4,'hey',260);later_(2,'hey',440);lst([4,4.3,4.6],'hop');later_(4.2,'bell');later_(5.8,'win');},
 draw(A){const k=A.e('kcall'),d=A.e('dup'),l=A.e('lsleep'),s=A.e('sunrise'),f=A.f;
  cloud(A,'c1',880,190,.8);flower(A,'fl',690,980,.55);A.put('stone',1264,996,.66);A.seek();
  A.item('sunrise',{id:m(s,.2,1.9)?alt(s,3,'sunst.b','sunst'):f>.5?(Math.floor(f*1.5)%2&&f<5?'sunst.b':0):0,dy:(m(s,.2,2.2)?-36*arc(.2,2.2,s):0)-(f>0?24*ss(0,4,f):0)});
  A.item('kcall',{id:m(k,.2,1.9)?'k.call':m(f,.3,1.9)?'k.call':m(f,1.9,3.9)?'k.hear':f>=3.9?'k.kneel.joy':0,dy:-hopA(f,4,5.4,3,20)});
  inpit(A,()=>{A.item('dup',{id:m(d,.2,1.9)?alt(d,2.5,'d.up.a','d.up.b'):m(f,1.9,5.6)?alt(f,2.5,'d.up.a','d.up.b'):f>=5.6?'d.up.a':0});
   A.item('lsleep',{id:m(l,.3,1.6)?'H.yawn':0,dy:Math.sin(A.t*1.6)*2});});
  if(A.on('lsleep'))zzz(A,1110,840,A.t%3,0,3,'note');
  word(A,'但以理！',830,620,hump(.4,.7,1.8,2.2,f),54,...red);word(A,'王啊，我在這裡！',1010,690,hump(2,2.3,3.8,4.2,f),48,...green);word(A,'太好了！',1000,600,hump(4.2,4.5,6,6.6,f),56,...gold);}},
// 11 平安上來
{bg:'bg.11',FT:6.6,sk:DV(1104,416,.42),
 st:{pull:{img:'g.pull',x:752,y:884,s:.55,T:2.4,go:()=>{lst([.3,1],'heave');}},
  drope:{img:'d.rope',x:985,y:988,s:.52,T:2.4,go:()=>{lst([.3,1,1.7],'creak');},after:()=>({x:975,y:1002})},
  kjoy:{img:'k.joy',x:1232,y:854,s:.53,T:2.4,go:()=>{lst([.3,.8,1.3],'hop');}},
  rolled:{img:'stone',x:1244,y:990,s:.62,T:2.2,go:()=>{lst([.3,.8],'wood',120);}}},
 fgo:()=>{lst([.4,1,1.6,2.2],'heave');later_(3.4,'hop');later_(4,'bell');later_(4.6,'bell');later_(5.6,'win');},
 draw(A){const p=A.e('pull'),d=A.e('drope'),k=A.e('kjoy'),s=A.e('rolled'),f=A.f;
  bird(A,'bd',760,330,.45);flower(A,'f1',682,992,.6);flower(A,'f2',1322,552,.5,'fl.o');A.seek();
  const up=f>0?ss(.5,3,f):0,out=f>=3.4;
  const tug=m(p,.2,1.9)?alt(p,2.4,'g.pull2','g.pull'):m(f,.4,3)?alt(f,3,'g.pull2','g.pull'):f>=3.4?'g.joy':0;
  // 繩子：滑輪到坑裡，滑輪到拉的人手上
  const sway=m(d,.2,2.2)?Math.sin((d-.2)*5)*22*(1-(d-.2)/2):0,dy=-186*up;
  ropeLine(A,[[985,452],out?[985,830]:[985+sway,988+dy-244]]);
  ropeLine(A,out?[[985,452],[880,720],[838,880]]:[[985,452],[802,766],[772,778],[716,884]]);
  if(!out)inpit_(A,up,()=>A.item('drope',{id:m(d,.2,1.9)?'d.rope2':0,dx:sway,dy}));
  else A.item('drope',{id:'d.wave',dx:-10,dy:14-hopA(f,3.4,4.2,1,40)});
  A.item('pull',{id:tug});
  A.item('kjoy',{id:m(k,.2,1.9)?alt(k,2.4,'k.joy2','k.joy'):f>0&&f<3.4?'k.look':f>=3.4?alt(Math.min(f,5.8),2,'k.joy','k.joy2'):0,dy:-hopA(k,.3,1.6,3,20)-hopA(f,3.6,5.4,3,18)});
  A.item('rolled',{r:wig(s,.2,1.8,7,8)});
  if(f>=3.6)sparks(A,975,860,f,3.6,6.4,150);
  word(A,'嘿咻！嘿咻！',850,600,hump(.5,.8,2.6,3,f),48,...blue);word(A,'一點傷也沒有！',1010,610,hump(3.8,4.1,6,6.6,f),52,...gold);}},
// 12 告訴天下
{bg:'bg.12',FT:6,sk:DV(836,662,.45),
 st:{kwrite:{img:'k.write',x:1000,y:902,s:.58,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5],'wood',700);}},
  djoy:{img:'d.stand',x:754,y:978,s:.57,T:2.4,go:()=>{lst([.3,.9],'hey',300);}},
  runner:{img:'m.std',x:1236,y:978,s:.56,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5],'wood',300);}},
  letters:{img:'letters',x:1000,y:992,s:.44,ts:1.5,T:2.2,go:()=>{lst([.3,.8],'pop');}}},
 fgo:()=>{later_(.4,'bell');later_(1,'hey',380);lst([1.6,2,2.4,2.8],'hop');later_(3,'laugh');later_(5,'win');},
 draw(A){const k=A.e('kwrite'),d=A.e('djoy'),r=A.e('runner'),l=A.e('letters'),f=A.f;
  A.sc('g1','flag',778,624,.9,{id2:'flag.b',swing:8,fx:['puff']});A.sc('g2','flag',1226,624,.9,{id2:'flag.b',swing:8,fx:['puff']});flower(A,'f1',668,806,.55);flower(A,'f2',1330,696,.55,'fl.o');bfly(A,'bf',870,460);A.seek();
  const joy=m(f,1,5);
  A.item('djoy',{id:m(d,.2,1.9)?alt(d,3,'d.wave','d.wave2'):joy?alt(f,2,'d.wave','d.wave2'):f>=5?'d.wave':0});
  A.item('kwrite',{id:m(k,.2,1.9)?alt(k,4,'k.write2','k.write'):f>.5?'k.write.up':0});
  A.item('runner',{id:m(r,.2,1.9)?alt(r,4,'m.run1','m.run2'):joy?'m.up':f>=5?'m.up':0,dy:-hopA(r,.2,1.9,5,18)-hopA(f,1.4,3.4,4,24)});
  A.item('letters',{id:m(l,.2,.7)||m(l,.9,1.5)||m(f,1.6,2.2)||m(f,2.8,3.4)?'letters.b':0});
  if(f>=1.4){hearts(A,880,700,f,1.4,5.4);sparks(A,1000,420,f,1.4,5.6,220);}
  word(A,'祂是永活的神！',1000,520,hump(1,1.3,3.2,3.8,f),50,...gold);word(A,'祂能拯救人！',1000,520,hump(3.8,4.1,5.4,6,f),50,...green);}}
]});}

START();
