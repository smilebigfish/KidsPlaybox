// 《小紅帽》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c0453a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#ffd86a'],blue=['#fffaf0','#47759f'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const hearts=(A,x,y,f,a,b)=>{if(!m(f,a,b))return;for(let i=0;i<3;i++){const k=((f-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,f),()=>A.put('heart',x+(i-1)*56+Math.sin(k*6+i)*12,y-k*120,.8));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<2;i++){const k=((t-a)*.9+i*.5)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+Math.sin(k*5+i)*16+i*30,y-k*90,1));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.4+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.5+k*.6),y+Math.sin(g)*r*(.4+k*.5),.5+k*.5,k*90));}};
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*26,y,s,{hop:22,fx:['puff']});
const M={img:'hog',hap:'hog.h'};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const gone=()=>({x:-600,y:0});
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
// 第 5、8、12 頁的門：k=0 關著，1 打開
const door=(A,n,k,say)=>{const w=A.wob(n);A.put('door',1045,890,1,0,1,1-.8*k+w*.05);A.hit(n,1045,628,130,262,'wood',say);};
const curtains=(A,k)=>{const w=.36+.64*k;A.put('curtain.l',778,640,1,0,1,w);A.put('curtain.r',942,640,1,0,1,w);A.put('rod',860,640,1);};
BOOK({side:'#e9d6bb',tray:'#86aec9',pages:[
// 1 紅紅的小帽子
{bg:'bg.1',FT:4.6,sk:{...M,x:1052,y:436,s:.55},
 st:{red:{img:'r.stand',x:1242,y:986,s:.55,after:()=>({x:1052,y:990}),T:2.4,go:()=>{later_(.3,'hey',520);}},mom:{img:'m.a',x:752,y:986,s:.5,T:2.4,go:()=>{later_(.3,'hey',380);later_(1.3,'blip');}},cake:{img:'cake',x:938,y:796,s:.92,after:gone,T:2,go:()=>{play('pop');later_(.7,'bell');}},juice:{img:'juice',x:1068,y:796,s:.92,after:gone,T:2,go:()=>{play('water');}}},
 fgo:()=>{later_(.3,'hop');later_(.9,'hop');later_(1.5,'pop');later_(2.7,'hey',520);later_(3.6,'win');},
 draw(A){const r=A.e('red'),q=A.e('mom'),k=A.e('cake'),j=A.e('juice'),f=A.f;
  A.sc('pan','pan',700,92,.85,{swing:14,fx:['clank']});A.sc('hb','herb',1352,92,1,{swing:18,fx:['rattle']});A.seek();
  A.item('mom',{id:m(q,.2,1.3)?'m.point':m(q,1.3,2.2)?alt(q,4,'m.nod','m.a'):m(f,2.6,4.4)?alt(f,3,'m.wave','m.wave2'):f>=4.4?'m.wave':0});
  // 蛋糕和果汁跳進籃子；小紅帽走過來提起籃子
  const hand=f>=2.4;
  const jump=(id,a,b,tx)=>{const u=f>0?clamp((f-a)/(b-a)):0;if(u>=1)return null;const q0=A.q(id);return{dx:(tx-q0.x)*u,dy:(912-q0.y)*u-Math.sin(u*Math.PI)*190,k:1-.45*u};};
  const jc=jump('cake',.2,1.1,975),jj=jump('juice',.8,1.7,1028);
  if(jc)A.item('cake',{id:m(k,.2,1.8)?alt(k,5,'cake.b','cake'):0,...jc,dy:jc.dy-hopA(k,.2,1,2,26)});
  if(jj)A.item('juice',{id:m(j,.2,1.8)?alt(j,5,'juice.b','juice'):0,...jj,r:wig(j,.2,1.8,9,12)});
  if(!(hand&&A.on('red')))A.put(f>=1.1?'basket.full':'basket',1000,994,.9);
  if(m(f,1.6,2.6))sparks(A,1000,900,f,1.6,2.6,90);
  const walk=f>0?ss(1.8,2.4,f):0;
  A.item('red',{id:hand?(m(f,2.8,4.4)?alt(f,3,'r.basket2','r.basket'):'r.basket'):m(r,.3,2)?alt(r,3,'r.sway','r.sway2'):0,dx:-190*walk,dy:4*walk-hopA(f,1.8,2.4,2,14)});}},
// 2 走在小路上
{bg:'bg.2',FT:4.6,sk:{...M,x:1190,y:996,s:.65},
 st:{red:{img:'r.basket',x:1006,y:988,s:.55,after:()=>({x:1124,y:968}),T:2.2,go:()=>{lst([.4,1],'hop');}},mom:{img:'m.a',x:752,y:966,s:.48,T:2.4,go:()=>{later_(.3,'hey',420);}},sign:{img:'sign',x:1278,y:958,s:.92,T:2,go:()=>{play('creak');}},cat:{img:'cat',x:874,y:998,s:.66,ts:1.15,T:2.4,go:()=>{later_(.4,'hey',760);later_(1.3,'hey',700);}}},
 fgo:()=>{lst([.3,.7,1.1],'wood',420);later_(1.7,'hey',560);later_(2.4,'hey',420);later_(3.6,'win');},
 draw(A){const r=A.e('red'),q=A.e('mom'),g=A.e('sign'),c=A.e('cat'),f=A.f;cloud(A,'c1',900,330,.46);cloud(A,'c2',1290,260,.54);
  A.sc('sm','dust',791,372,1.5,{hop:30,fx:['puff']});A.sc('pk','pumpkin',668,998,.8,{hop:22,fx:['wood',300]});A.seek();
  A.item('mom',{id:m(q,.2,2.2)?alt(q,3,'m.wave','m.wave2'):m(f,1.4,4)?alt(f,3,'m.wave','m.wave2'):f>=4?'m.wave':0});
  A.item('sign',{r:wig(g,.2,1.8,8,10)});
  const go=f>0?ss(.3,1.4,f):0;
  A.item('red',{id:m(r,.2,1.9)?alt(r,3,'r.basket2','r.basket'):m(f,1.7,4)?alt(f,3,'r.wave','r.basket'):f>=4?'r.wave':0,dx:118*go,dy:-20*go-hopA(r,.3,1.7,2,44)-hopA(f,.3,1.4,3,24),k:1-.06*go});
  A.item('cat',{id:m(c,.2,1.3)?'cat.b':m(c,1.3,2.2)?alt(c,5,'cat.c','cat'):m(f,1.6,3.4)?alt(f,4,'cat.c','cat'):0});
  word(A,'路上小心！',880,600,hump(1.7,2,3.4,3.9,f),44,...gold);}},
// 3 遇見大野狼
{bg:'bg.3',FT:4.6,endAt:2.2,sk:{...M,x:1322,y:984,s:.6},
 st:{red:{img:'r.basket',x:1180,y:990,s:.55,T:2.4,go:()=>{later_(.3,'hey',540);later_(1.1,'hey',600);}},wolf:{img:'w.stand',x:786,y:988,s:.48,T:2.6,go:()=>{later_(.3,'hey',220);later_(1.6,'hey',200);}},house:{img:'house',x:996,y:330,s:.96,T:2.4,go:()=>{play('bell');later_(1,'bell');}},squirrel:{img:'squirrel',x:1262,y:446,s:.86,ts:1.2,T:2.2,go:()=>{lst([.2,.5,.8],'squeak');}}},
 fgo:()=>{later_(.3,'wood',200);later_(.8,'note',300);later_(1.3,'note',360);later_(2.2,'hey',180);later_(3.6,'win');},
 draw(A){const r=A.e('red'),w=A.e('wolf'),h=A.e('house'),q=A.e('squirrel'),f=A.f;
  A.hit('m1',894,776,56,48,'pop');A.hit('m2',1262,916,110,66,'pop');A.sc('br','bg.bird',702,246,.7,{id2:'bg.bird2',hop:34,fx:['tweet']});A.seek();
  A.item('house',{id:m(h,.2,2.2)?alt(h,2.6,'house.b','house'):0,k:1+.05*arc(.1,.9,h),dy:-arc(.1,2.3,h)*14});
  A.item('squirrel',{id:m(q,.2,2)?alt(q,5,'squirrel.b','squirrel.c'):0,dy:-hopA(q,.2,1.6,3,14)});
  A.item('wolf',{id:m(w,.3,2.2)?(m(w,.3,1.2)||m(w,1.7,2.2)?'w.bow2':'w.bow'):m(f,.2,4.6)?alt(f,1.4,'w.think','w.think2'):f>=4.6?'w.think':0,dy:-arc(.2,.6,f)*14});
  A.item('red',{id:m(r,.2,2)?alt(r,2.6,'r.btalk','r.bpoint'):0,dy:-hopA(r,.2,2,3,16)});
  if(m(f,.6,2.4))notes(A,830,690,f,.6,2.4);word(A,'嘿嘿……',830,660,hump(2,2.3,3.8,4.4,f),48,'#fffaf0','#6c606e');}},
// 4 好多漂亮的花
{bg:'bg.4',FT:5,endAt:2.6,sk:{...M,x:668,y:896,s:.6},
 st:{red:{img:'r.pick0',x:988,y:990,s:.55,T:2.6,go:()=>{later_(.4,'pop');later_(1.3,'hey',640);}},flower:{img:'flower',x:768,y:990,s:.92,T:2.2,go:()=>{play('pop');later_(.8,'bell');}},butterfly:{img:'bfly',x:778,y:446,s:.92,ts:1.3,T:2.8,go:()=>{lst([0,.5,1,1.5],'note',880);}},bunny:{img:'bunny',x:1228,y:988,s:.72,ts:1.15,T:2.2,go:()=>{lst([.3,.9],'hop');}}},
 fgo:()=>{later_(.3,'pop');later_(.7,'bell');lst([1.6,2,2.4,2.8,3.2],'wood',260);later_(4,'win');},
 draw(A){const r=A.e('red'),g=A.e('flower'),b=A.e('butterfly'),n=A.e('bunny'),f=A.f;cloud(A,'c1',1010,300,.42);
  A.sc('sun','sun',1000,172,.9,{swing:30,fx:['bell']});cloud(A,'c2',730,200,.5);cloud(A,'c3',1280,240,.5);A.sc('bd','bg.bird',1200,430,.5,{id2:'bg.bird2',hop:40,fx:['tweet']});
  // 大野狼在遠處偷偷往左邊溜走
  if(f>1){const u=ss(1.4,4.6,f),x=lerp(1600,470,u);fade(A,ss(1,1.5,f)*(1-ss(4.3,4.8,f)),()=>A.put(alt(f,5,'w.walk','w.walk2'),x,724-Math.abs(Math.sin(f*7))*8,.27,0,.27,-.27));}
  A.seek();
  A.put('basket.full',1102,992,.62);
  A.item('flower',{id:m(g,.3,1.7)?'flower.b':0,r:wig(g,.2,1.9,4,8)});
  A.item('red',{id:f>=.6?(m(f,.6,4.2)?alt(f,2,'r.bunch','r.bunch2'):'r.bunch'):m(r,.2,1.2)?'r.pick':m(r,1.2,2.4)?'r.pick2':0,dy:-hopA(f,.6,2,2,26)});
  const c=b<0?0:ss(.2,2.6,b),a=c*6.2832;A.item('butterfly',{id:m(b,.2,2.6)?alt(b,9,'bfly.b','bfly'):0,dx:Math.sin(a)*96,dy:(1-Math.cos(a))*60,r:Math.sin(a*2)*14});
  A.item('bunny',{id:m(n,.2,1.9)?alt(n,4,'bunny.b','bunny.c'):m(f,1,3)?alt(f,4,'bunny.b','bunny'):0,dy:-hopA(n,.2,1.6,2,62)});
  if(m(g,.3,1.9))sparks(A,768,812,g,.3,1.9,86);
  word(A,'好漂亮！',1000,620,hump(.6,.9,2.2,2.7,f),46,...gold);}},
// 5 叩叩叩
{bg:'bg.5',FT:5.4,endAt:2.8,sk:{...M,x:1326,y:996,s:.6},
 st:{wolf:{img:'w.knock',x:990,y:912,s:.46,after:gone,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',240);}},granny:{img:'g.win',x:860,y:808,s:.57,ts:1.1,T:2.4,go:()=>{later_(.4,'hey',430);}},bird:{img:'bird',x:1298,y:842,s:.76,ts:1.3,T:2.2,go:()=>{lst([.2,.8],'tweet');}},pot:{img:'flowerpot',x:1222,y:962,s:.9,ts:1.2,T:2,go:()=>{play('pop');}}},
 fgo:()=>{later_(.3,'creak');later_(1.1,'hop');later_(1.7,'creak');later_(2.3,'dip');later_(2.5,'gulu',5);later_(3.4,'page');later_(4.4,'win');},
 draw(A){const w=A.e('wolf'),g=A.e('granny'),b=A.e('bird'),p=A.e('pot'),f=A.f;
  A.sc('o1','acorn',808,296,1.2,{swing:30,fx:['wood',300]});A.sc('o2','acorn',1150,278,1.2,{swing:30,fx:['wood',360]});A.sc('sm','dust',908,218,1.6,{hop:30,fx:['puff']});
  A.put('post',1298,940,1);A.seek();
  A.item('granny',{id:m(g,.3,1.9)?'g.win2':0,dy:-arc(.2,.6,g)*8});
  // 窗簾、門、大野狼進門
  curtains(A,f>0?ss(1.9,2.6,f):0);
  const open=f>0?ss(.2,.7,f)*(1-ss(1.7,2.1,f)):0,walk=f>0?ss(.8,1.6,f):0;
  A.put('door',1045+(m(f,2.2,3)?wig(f,2.2,3,5,34):0),890,1,0,1,1-.8*open);
  if(f<0||walk<1)A.item('wolf',{id:m(w,.2,2)?alt(w,3.6,'w.knock2','w.knock'):f>0?alt(f,5,'w.walk','w.walk2'):0,dx:120*walk,dy:-22*walk-hopA(f,.8,1.6,3,12),k:1-.3*walk});
  if(f>=1.6&&f<1.9)fade(A,1-(f-1.6)/.3,()=>A.put('w.back',1110,890,.32));
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bird.up','bird.sing'):0,dy:-hopA(b,.2,1.6,2,34)});
  A.item('pot',{r:wig(p,.2,1.8,10,11),sy:1+.08*arc(.2,.8,p)});
  word(A,'叩叩叩',1180,600,hump(.3,.5,1.7,2.1,w),44,...gold);word(A,'啊嗚！',1110,540,hump(2.2,2.4,2.8,3.05,f),60);word(A,'咕嚕！',980,520,hump(3.1,3.3,4.2,4.8,f),48,...blue);
  A.hit('hs',1190,640,80,200,'wood');}},
// 6 假裝是外婆
{bg:'bg.6',FT:4.2,sk:{...M,x:1322,y:982,s:.55},
 st:{cap:{img:'cap',x:1000,y:506,s:.98,ts:1.2,T:2,go:()=>{play('hop');}},glasses:{img:'glasses',x:1000,y:596,s:1.18,T:2,go:()=>{play('bell');}},quilt:{img:'quilt',x:1000,y:718,s:1,T:2,go:()=>{play('puff');later_(.9,'puff');}},slippers:{img:'slippers',x:770,y:988,s:1,ts:1.2,T:2,go:()=>{lst([.2,.6,1,1.4],'wood',520);}}},
 fgo:()=>{later_(.3,'blow');later_(1.6,'hey',520);later_(3.2,'win');},
 draw(A){const c=A.e('cap'),g=A.e('glasses'),q=A.e('quilt'),s=A.e('slippers'),f=A.f;
  A.sc('cd','flame',1340,586,1.2,{swing:24,fx:['bell']});A.sc('fr','frame.p',1160,262,1,{swing:9,fx:['wood',260]});A.seek();
  A.put('gown',1000,690,1);
  A.put(f>.5?'bw.happy':'bw.sly',1000,610,1.2);
  const up=f>0?ss(.2,1,f):0;
  A.item('quilt',{dy:-26*up,sy:1+.14*arc(.2,.9,q)-.08*arc(.9,1.4,q)+.04*arc(1.4,1.9,q)});
  A.item('cap',{id:m(c,.2,1.8)?alt(c,4,'cap.b','cap.c'):0,dy:-arc(.2,.8,c)*14});
  A.item('glasses',{id:m(g,.2,1.6)?'glasses.b':0,dy:-arc(.2,1,g)*12});
  A.item('slippers',{dy:-hopA(s,.2,1.8,4,34),r:wig(s,.2,1.8,5,8)});
  word(A,'嘿嘿，像不像？',1000,330,hump(1.4,1.7,3.4,3.9,f),46,'#fffaf0','#6c606e');}},
// 7 耳朵好大
{bg:'bg.7',FT:5,endAt:3,sk:{...M,x:688,y:986,s:.55},
 st:{red:{img:'r.tilt',x:1304,y:990,s:.5,after:gone,T:2.2,go:()=>{later_(.3,'hey',520);}},ears:{img:'ears',x:1000,y:520,s:1.1,T:2,go:()=>{play('squeak');}},eyes:{img:'eyes',x:1000,y:592,s:.95,ts:1.2,T:2,go:()=>{lst([.4,1],'blip');}},hands:{img:'hands',x:1000,y:750,s:.85,T:2,go:()=>{lst([.3,.7,1.1],'wood',300);}},mouth:{img:'mouth',x:1000,y:672,s:.86,ts:1.4,after:()=>({x:1000,y:672}),T:2.4,go:()=>{later_(.3,'blow');}}},
 fgo:()=>{later_(.3,'heave');later_(1.1,'gulu',6);later_(1.2,'puff');later_(1.4,'pop');later_(3.2,'gulu',4);later_(4,'win');},
 draw(A){const r=A.e('red'),a=A.e('ears'),y=A.e('eyes'),h=A.e('hands'),mm=A.e('mouth'),f=A.f;
  A.sc('cd','flame',662,586,1.2,{swing:24,fx:['bell']});A.sc('fr','frame.p',840,262,1,{swing:9,fx:['wood',260]});A.seek();
  A.put('gown',1000,690,1);A.put('bw.blank',1000,610,1.2);A.put('cap',1000,506,.98);
  A.put('quilt',1000,718-hopA(f,1,1.9,2,46),1,0,1+(f>0?.16*ss(1.6,2.2,f):0));
  A.item('ears',{id:m(a,.2,1.8)?alt(a,6,'ears.b','ears.c'):0});
  A.item('eyes',{id:m(y,.4,.7)||m(y,1,1.3)?'eyes.shut':f>=3?'eyes.shut':0});
  const gape=f>0?ss(.2,.8,f)*(1-ss(1.9,2.4,f)):0;
  A.item('mouth',{id:f>=.2&&f<2.2?'mouth.big':m(mm,.3,1.8)?'mouth.big':0,k:1+.7*gape+.12*arc(.3,1.8,mm),dy:14*gape});
  A.item('hands',{id:m(h,.2,1.8)?alt(h,5,'hands.b','hands'):0,dy:-hopA(f,1,1.9,2,46)-hopA(h,.2,1.6,2,16)});
  // 小紅帽咕嚕不見了：往大嘴巴飛，一邊縮小，躲進白煙後面
  const u=f>0?ss(.6,1.4,f):0;if(u<.98){if(A.on('red'))A.item('red',{id:f>=.2?'r.back':m(r,.3,1.8)?'r.back':0,dx:-290*u-22*arc(.3,1.8,r),dy:-240*u,k:1-.78*u,r:-40*u});else A.item('red');}
  if(m(f,1.1,2.8))fade(A,hump(1.1,1.3,2.2,2.8,f),()=>A.put(alt(f,6,'puff','puff.b'),1000,690,1+.5*ss(1.1,2,f)));
  word(A,'啊嗚！',1000,350,hump(.3,.5,1.6,2,f),76);word(A,'咕嚕！',1000,350,hump(2.6,2.8,4.2,4.8,f),56,...blue);}},
// 8 呼嚕呼嚕
{bg:'bg.8',FT:4.4,sk:{...M,x:684,y:988,s:.6},
 st:{hunter:{img:'h.a',x:1282,y:984,s:.48,after:()=>({x:1206,y:962}),T:2.6,go:()=>{later_(.4,'hey',260);}},dog:{img:'dog',x:1070,y:998,s:.72,ts:1.15,T:2.2,go:()=>{lst([.3,.8],'quack');}},snore:{img:'snore',x:850,y:626,s:1,T:2.4,go:()=>{lst([.2,1.2],'tummy');}},owl:{img:'owl',x:1284,y:386,s:.82,ts:1.2,T:2.2,go:()=>{play('owl');}}},
 fgo:()=>{lst([.3,.7,1.1],'wood',260);later_(1.8,'creak');later_(3.2,'win');},
 draw(A){const h=A.e('hunter'),d=A.e('dog'),s=A.e('snore'),o=A.e('owl'),f=A.f;cloud(A,'c1',1000,230,.42);
  A.sc('o1','acorn',808,296,1.2,{swing:30,fx:['wood',300]});A.sc('sm','dust',908,218,1.6,{hop:30,fx:['puff']});A.put('branch',1290,400,1);A.seek();
  curtains(A,.55);
  door(A,'dr',f>0?ss(1.8,2.6,f):0);
  A.item('owl',{id:m(o,.3,.8)||m(o,1.2,1.7)?'owl.b':m(f,2,2.5)?'owl.b':0,dy:-arc(.8,1.2,o)*10+arc(1.7,2.1,o)*10});
  A.item('snore',{k:1+.16*(arc(.2,1.2,s)+arc(1.2,2.2,s)),dy:-arc(.2,2.2,s)*12});
  const go=f>0?ss(.2,1.6,f):0;
  A.item('dog',{id:m(d,.2,2)?alt(d,6,'dog.b','dog.c'):m(f,.2,2)?alt(f,6,'dog.b','dog.c'):0,dy:-hopA(d,.2,1.4,2,30)});
  A.item('hunter',{id:m(h,.3,2.2)?alt(h,2,'h.listen','h.listen2'):m(f,2.6,4.4)?'h.tip':0,dx:-76*go,dy:-22*go-hopA(f,.2,1.6,4,10)});
  word(A,'呼嚕……',800,460,hump(.2,.4,2,2.4,s),40,...blue);word(A,'咿呀——',1180,600,hump(1.9,2.2,3.4,3.9,f),44,...gold);}},
// 9 哈哈哈
{bg:'bg.9',FT:5.2,endAt:2.4,rate:1.4,level:A=>(+A.on('granny')+ +A.on('red'))/2,sk:{...M,x:1190,y:368,s:.55},
 st:{hunter:{img:'h.tickle',x:1295,y:976,s:.48,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'squeak');}},dog:{img:'dog.lick',x:1074,y:998,s:.76,T:2.2,go:()=>{lst([.3,.9],'quack');}},granny:{img:'g.a',x:724,y:990,s:.47,T:2.4,go:()=>{play('pop');later_(.7,'blow');}},red:{img:'r.stand',x:878,y:996,s:.52,T:2.4,go:()=>{play('pop');later_(.8,'hey',600);}}},
 fgo:()=>{[.2,.9,1.6].forEach(t=>later_(t,'laugh'));later_(2.4,'bell');later_(3.6,'win');},
 draw(A){const h=A.e('hunter'),d=A.e('dog'),g=A.e('granny'),r=A.e('red'),f=A.f;
  A.sc('cd','flame',662,586,1.2,{swing:24,fx:['bell']});A.sc('fr','frame.p',840,262,1,{swing:9,fx:['wood',260]});A.seek();
  // 大肚子：裡面的人出來了就慢慢扁下去。大笑時整床抖一抖
  const laugh=f>0?hump(.1,.3,3.4,4,f):0,shake=Math.sin((f>0?f:0)*22)*laugh;
  A.put('belly',1058+shake*9,806,1,shake*2.4,(1-.34*A.lev)*(1+shake*.05));
  A.put('feet',1184,868+shake*8,1,shake*6+wig(h,.3,2,6,18)+wig(d,.3,1.9,5,14));
  const hx=876+shake*10,hy=600-Math.abs(shake)*9,face=laugh>.2?alt(f,5,'bw.laugh','bw.laugh2'):f>=3.6?'bw.laugh':m(h,.3,2.2)||m(d,.3,2)?'bw.happy':'bw.sleep';
  A.put(face,hx,hy,1.05,shake*5);A.put('cap',hx,hy-91,.86,shake*9);A.put('glasses',hx,hy-13,1.03,shake*5);
  const out=(id,o)=>{if(!A.on(id))return A.item(id,o);const q0=A.q(id),u=ss(0,.75,A.since(id));A.item(id,{...o,dx:(o.dx||0)+(1048-q0.x)*(1-u),dy:(o.dy||0)+(800-q0.y)*(1-u)-Math.sin(u*Math.PI)*150,k:.45+.55*u});};
  out('granny',{id:m(g,.3,1.2)?'g.phew':m(g,1.2,2.1)?'g.phew2':f>=.4?alt(Math.min(f,4.4),2.4,'g.clap','g.clap2'):0,dx:f>0?14*ss(1,2,f):0});
  out('red',{id:m(r,.3,2)?alt(r,3,'r.up','r.up2'):f>=.4?alt(Math.min(f,4.4),2.6,'r.up2','r.up'):0,dy:-hopA(r,.3,1.6,2,40)-hopA(f,1.4,3.8,4,30),dx:f>0?-16*ss(1,2,f):0});
  A.item('dog',{id:m(d,.3,1.9)?alt(d,5,'dog.lick2','dog.lick'):f>=.3?alt(Math.min(f,4.6),4,'dog.lick','dog.lick2'):0,dx:wig(d,.3,1.9,3,12)});
  A.item('hunter',{id:m(h,.2,2.2)?alt(h,6,'h.tickle2','h.tickle3'):m(f,.1,3.4)?alt(f,6,'h.tickle2','h.tickle3'):0});
  word(A,'哈哈哈！',920,380,Math.max(hump(.2,.4,1.6,2,f),hump(2.2,2.4,3.8,4.4,f)),60,...gold);}},
// 10 重重的石頭
{bg:'bg.10',FT:5.6,endAt:2.6,sk:{...M,x:1316,y:764,s:.55},
 st:{round:{img:'s.round',x:928,y:878,s:.92,ts:1.3,after:gone,T:1.8,go:()=>{play('wood',220);later_(.8,'wood',220);}},long:{img:'s.long',x:1040,y:842,s:.9,ts:1.2,after:gone,T:1.8,go:()=>{play('wood',180);}},flat:{img:'s.flat',x:1150,y:886,s:.92,ts:1.2,after:gone,T:1.8,go:()=>{play('wood',260);}},red:{img:'r.stone',x:1300,y:992,s:.5,T:2.4,go:()=>{later_(.3,'heave');later_(1.3,'heave');}}},
 fgo:()=>{lst([.4,.7,1],'wood',200);later_(1.6,'puff');later_(2,'hey',240);lst([2.8,3.3,3.8,4.3],'wood',150);later_(2.8,'heave');later_(5,'win');},
 draw(A){const a=A.e('round'),b=A.e('long'),c=A.e('flat'),r=A.e('red'),f=A.f;cloud(A,'c1',990,250,.5);
  A.sc('p1','pumpkin',700,762,.62,{hop:24,fx:['pop']});A.sc('p2','pumpkin',1345,945,.9,{hop:24,fx:['wood',300]});A.seek();
  const shut=f>=1.5,taken=f>=2.6,sink=f>0?ss(.2,1.2,f):0;
  if(!shut){A.put('sack.back',1040,990,1);
   if(f<1.2){A.item('long',{r:wig(b,.2,1.6,9,9),dy:96*sink,k:1-.3*sink});A.item('round',{r:a<0?0:360*ss(.2,1.2,a),dy:80*sink-hopA(a,.2,1.2,2,30),k:1-.3*sink});A.item('flat',{sy:1-.3*arc(.2,.6,c)+.14*arc(.6,1,c),dy:70*sink-hopA(c,1,1.6,1,30),k:1-.3*sink});}
   A.put('sack.front',1040,990,1);}
  else if(!taken){const u=ss(1.9,2.6,f);A.put('sack.shut',lerp(1040,790,u),990-Math.sin(u*Math.PI)*60,1-.4*u);}
  if(taken){const u=ss(2.7,5.4,f);fade(A,1-ss(4.9,5.6,f),()=>A.put(f>=5.4?'w.sack':alt(f,3,'w.sack','w.sack2'),lerp(790,590,u),976-hopA(f,2.7,5.4,7,8),.5-.04*u,0,.5-.04*u,-(.5-.04*u)));}
  else A.put(f>=1.9?'w.wake':'w.nap',770,978,.5,0,.5*(1+.012*Math.sin(A.t*2)));
  if(f<0||f<1.9){const k=(A.t*.4)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',850+k*40,760-k*70,.6));}
  A.item('red',{id:m(r,.2,2.2)?(m(r,.4,.9)||m(r,1.4,1.9)?'r.stone2':'r.stone'):f>=1.6?(f<5?alt(f,2.4,'r.up2','r.up'):'r.up'):0,dy:-hopA(f,1.6,4.6,5,22)});
  word(A,'嘿咻！',1190,620,hump(.3,.55,1.5,1.9,r),42,...blue);word(A,'好重喔……',850,640,hump(3,3.3,4.6,5.2,f),46,'#fffaf0','#6c606e');}},
// 11 開心吃點心
{bg:'bg.11',FT:4.6,sk:{...M,x:684,y:992,s:.6},
 st:{granny:{img:'g.a',x:782,y:982,s:.47,T:2.2,go:()=>{lst([.3,.6,.9,1.2],'wood',600);}},red:{img:'r.bunch',x:1184,y:992,s:.5,T:2.2,go:()=>{later_(.3,'hey',560);}},hunter:{img:'h.a',x:1290,y:986,s:.47,T:2.2,go:()=>{play('yum');}},cake:{img:'cake',x:938,y:808,s:.86,T:2,go:()=>{play('pop');later_(.6,'bell');}},juice:{img:'juice',x:1066,y:808,s:.86,ts:1.1,T:2,go:()=>{play('water');}}},
 fgo:()=>{later_(.3,'blip');later_(1.4,'bell');later_(1.5,'clank');later_(2.2,'hey',520);later_(3.6,'win');},
 draw(A){const g=A.e('granny'),r=A.e('red'),h=A.e('hunter'),k=A.e('cake'),j=A.e('juice'),f=A.f;
  A.sc('fr','frame.d',706,330,1,{swing:12,fx:['wood',260]});A.sc('hb','herb',720,92,1,{swing:18,fx:['rattle']});A.seek();
  A.item('granny',{id:m(g,.2,1.9)?alt(g,4,'g.clap','g.clap2'):f>=.6?'g.cup':0,dy:-hopA(f,1.4,2.6,2,14)});
  A.item('cake',{id:m(k,.2,1.6)?alt(k,5,'cake.b','cake'):0,dy:-hopA(k,.2,1.2,2,26)});
  A.item('juice',{id:m(j,.2,1.8)?alt(j,5,'juice.b','juice'):0,r:wig(j,.2,1.8,9,12)});
  A.item('red',{id:m(r,.2,1.9)?alt(r,2.4,'r.bunch2','r.bunch'):f>=.6?'r.cup':0,dy:-hopA(r,.2,1.2,2,24)-hopA(f,1.4,3.4,3,20)});
  A.item('hunter',{id:m(h,.2,1.9)?alt(h,3,'h.tip','h.a'):f>=.6?'h.cup':0,sy:1-.03*(arc(.2,.8,h)+arc(1,1.6,h))});
  // 舉起杯子乾杯
  if(f>=.6&&f<2)sparks(A,1000,700,f,.8,2,110);
  hearts(A,1000,520,f,2,4.4);word(A,'乾杯！',1000,370,hump(1.4,1.7,3.2,3.7,f),56,...gold);}},
// 12 不離開小路
{bg:'bg.12',FT:5.6,endAt:2.6,sk:{...M,x:676,y:932,s:.6},
 st:{red:{img:'r.basket',x:890,y:990,s:.52,T:2,go:()=>{later_(.3,'hey',580);}},granny:{img:'g.a',x:748,y:976,s:.47,T:2.2,go:()=>{later_(.3,'hey',420);}},wolf:{img:'w.roof',x:1112,y:342,s:.62,after:gone,T:2.4,go:()=>{lst([.3,.9],'blow');}},trough:{img:'trough',x:1222,y:992,s:.92,T:2,go:()=>{play('water');}},sausage:{img:'pot',x:1042,y:996,s:.9,ts:1.2,T:2,go:()=>{play('clank');later_(1,'clank');}}},
 fgo:()=>{later_(.3,'blow');later_(1.2,'blow');later_(2,'creak');later_(2.7,'dip');later_(2.75,'water');later_(3.4,'quack');lst([3.6,3.9,4.2,4.5],'wood',320);later_(5,'win');},
 draw(A){const r=A.e('red'),g=A.e('granny'),w=A.e('wolf'),t=A.e('trough'),s=A.e('sausage'),f=A.f;cloud(A,'c1',760,190,.4);
  A.sc('o1','acorn',808,296,1.2,{swing:30,fx:['wood',300]});A.sc('sm','dust',908,218,1.6,{hop:30,fx:['puff']});A.seek();
  curtains(A,.2);door(A,'dr',0);
  A.item('granny',{id:m(g,.2,2)?alt(g,3,'g.come','g.come2'):f>=3.2?alt(Math.min(f,5.2),2.4,'g.clap','g.clap2'):0});
  A.item('red',{id:m(r,.2,1.8)?alt(r,3,'r.basket2','r.basket'):f>=3.4?alt(Math.min(f,5.2),2.4,'r.basket2','r.wave'):0,dy:-hopA(r,.3,1.4,2,20)-hopA(f,3.6,5,3,26)});
  // 大野狼聞香味、滑下屋頂、掉進水槽、濕答答跑走
  const slide=f>0?ss(1.9,2.7,f):0,sn=m(w,.3,2)?alt(w,3,'w.sniff','w.sniff2'):0;
  if(f<0||f<1.9){const k=f>0?ss(.2,1.8,f):0;A.item('wolf',{id:f>0?alt(f,2.6,'w.sniff','w.sniff2'):sn,dx:46*k,dy:4*k-hopA(w,.3,1.8,3,12)});}
  else if(f<2.7){const q0=A.q('wolf'),x=lerp(q0.x+46,1225,slide),y=lerp(q0.y+4,930,slide*slide)-Math.sin(slide*Math.PI)*60;A.put('w.slide',x,y,.62*(1-.25*slide),slide*66);}
  A.item('sausage',{id:m(s,.3,.8)||m(s,1.1,1.6)?'pot.open':0,dy:-hopA(s,.2,1.6,3,8)});
  A.item('trough',{sy:1+.04*arc(.2,.6,t)-.03*arc(.6,1,t)+(f>0?.06*arc(2.7,3.1,f):0)});
  if(A.on('sausage')){const k=(A.t*.3)%1;if(!thumb)fade(A,.3+.5*Math.sin(k*Math.PI),()=>A.put('steam',1042,900-k*22,.6));}
  if(A.on('trough'))fade(A,m(t,.2,1.8)?1:.55,()=>A.put('steam',1222,896-(m(t,.2,1.8)?((t-.2)*30)%40:0),m(t,.2,1.8)?1:.7));
  if(f>=2.7&&f<3.5){fade(A,1-ss(3.1,3.5,f),()=>A.put('splash',1225,906,1,0,.6+ss(2.7,2.9,f)*.7));}
  if(f>=3.3&&f<5.4){const u=ss(3.3,5.2,f);fade(A,1-ss(4.9,5.4,f),()=>A.put(alt(f,6,'w.wet','w.wet2'),lerp(1225,1430,u),988-Math.sin(clamp((f-3.3)/.5)*Math.PI)*150-hopA(f,3.8,5.2,5,16),.44));}
  word(A,'好香喔……',930,240,hump(.3,.5,1.5,1.9,f),42,'#fffaf0','#6c606e');word(A,'咻——',1000,560,hump(1.9,2,2.5,2.7,f),52,...blue);word(A,'噗通！',1180,780,hump(2.7,2.85,3.6,4,f),60,...blue);}},
]});
}

START();
