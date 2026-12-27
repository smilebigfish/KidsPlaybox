// 《孔融讓梨》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、things.js、critters.js、bg.js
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
// 梨子從 p0 飛到 p1，中間拱起 h
const fly=(A,f,a,b,p0,p1,h,s0,s1=s0,id='pear.b')=>{if(!m(f,a,b))return;const k=ss(a,b,f);A.put(id,lerp(p0[0],p1[0],k),lerp(p0[1],p1[1],k)-Math.sin(k*Math.PI)*h,lerp(s0,s1,k),Math.sin(k*Math.PI*2)*14);};
const leaves=(A,f,a,b,y0=380,n=14)=>{if(!m(f,a,b)||thumb)return;for(let i=0;i<n;i++){const k=(f-a)/(b-a)*1.5-i/n*.5;if(k<=0||k>=1)continue;fade(A,Math.sin(k*Math.PI),()=>A.put(i%3?'leaf':'leaf.r',660+(i*167)%690+Math.sin(k*9+i)*26,y0+k*(640-y0*.6),.9,k*300+i*40));}};
const lf=(A,n,x,y,id='leaf')=>A.sc(n,id,x,y,1.4,{swing:30,r:Math.sin(A.t*1.4+x)*8,fx:['puff']});
BOOK({side:'#3f6b6c',tray:'#ead7b6',pages:[
// 1 梨子熟了
{bg:'bg.1',FT:5.2,sk:SN(1320),
 st:{rong:{img:'r.std',x:815,y:996,s:0.7,T:2.4,go:()=>{later_(.3,'hey',520);}},
  ba:{img:'b.std',x:1185,y:996,s:0.84,T:2.6,go:()=>{later_(.3,'hey',220);}},
  pear:{img:'pear.hang',x:1000,y:556,s:.9,T:2,go:()=>{later_(.3,'pop');}},
  bird:{img:'bird',x:1248,y:446,s:.8,T:2.2,go:()=>{lst([.2,.8,1.3],'tweet');}}},
 fgo:()=>{later_(.3,'puff');later_(1,'laugh');later_(3.6,'win');},
 draw(A){const r=A.e('rong'),b=A.e('ba'),p=A.e('pear'),d=A.e('bird'),f=A.f;
  cloud(A,'c1',690,110,.7);cloud(A,'c2',1330,120,.65);lf(A,'lf1',720,900);lf(A,'lf2',1000,936,'leaf.r');A.seek();
  A.item('pear',{r:wig(p,.1,1.7,12,9)+wig(f,.3,3.6,11,9)});
  A.item('bird',{id:m(d,.2,1.8)?alt(d,4,'bird.f','bird.w'):m(f,.5,4)?alt(f,4,'bird.f','bird'):0,dy:-hopA(d,.2,1.6,3,26)});
  A.item('rong',{id:m(r,.2,1.9)?alt(r,3,'r.wave','r.wave2'):m(f,.5,3.8)?alt(f,2,'r.joy','r.wave'):f>=3.8?'r.joy':0,dy:-hopA(f,.8,3.4,4,26)});
  A.item('ba',{id:m(b,.2,2)?alt(b,2,'b.point','b.point2'):f>=.5&&f<3.8?alt(f,1.6,'b.point','b.clap'):f>=3.8?'b.clap':0});
  leaves(A,f,.3,4.6,420);word(A,'好多梨子喔！',1000,230,hump(1,1.3,4,4.6,f),52,...gold);}},
// 2 摘梨子
{bg:'bg.2',FT:5.8,sk:SN(1325),
 st:{ba:{img:'b.pole',x:756,y:998,s:0.84,T:2.4,go:()=>{lst([.4,1.2],'wood',300);}},
  g1:{img:'g1.bk',x:976,y:998,s:0.72,T:2.2,go:()=>{later_(.3,'hop');}},
  rong:{img:'r.std',x:1138,y:996,s:0.66,T:2.2,go:()=>{later_(.3,'hey',560);}},
  dog:{img:'dog',x:1288,y:1000,s:.7,T:2.2,go:()=>{lst([.3,.8],'quack');}}},
 fgo:()=>{lst([.4,1.6,2.8],'wood',260);lst([1.2,2.4,3.6],'pop');later_(4.4,'win');},
 draw(A){const b=A.e('ba'),g=A.e('g1'),r=A.e('rong'),d=A.e('dog'),f=A.f;
  cloud(A,'c1',700,110,.7);cloud(A,'c2',1100,90,.55);bfly(A,'bf',1180,720);bird(A,'b1',1300,690,.5);A.seek();
  const hit=m(f,.3,3.4)&&(f-.3)%1.2<.45;
  A.item('ba',{id:(m(b,.3,.7)||m(b,1.1,1.5)||hit)?'b.pole2':0});
  A.item('rong',{id:m(r,.2,1.9)?alt(r,2.4,'r.point','r.point2'):m(f,.3,4.2)?alt(f,2,'r.point','r.point2'):f>=4.2?'r.joy':0,dy:-hopA(r,.3,1.4,2,24)});
  A.item('g1',{id:m(g,.2,1.9)?alt(g,2,'g1.bk2','g1.bk'):f>=3.6?'g1.bk3':m(f,.3,3.6)?'g1.bk':0,dy:-hopA(g,.3,1.5,2,18),dx:m(f,.3,3.6)?Math.sin(f*2.6)*12:0});
  A.item('dog',{id:m(d,.2,1.9)?alt(d,4,'dog.w','dog'):m(f,.5,4.6)?alt(f,3,'dog.w','dog'):0,dy:-hopA(d,.2,1.5,3,34)-hopA(f,3.8,4.8,2,30)});
  for(let i=0;i<3;i++){const t0=.5+i*1.2;fly(A,f,t0,t0+.75,[930+i*46,560-i*14],[950+i*26,836],-10,.5,.45);}
  word(A,'咚！',870,540,hump(.4,.6,1.1,1.4,f),52,...red);word(A,'咚！',1070,500,hump(1.6,1.8,2.3,2.6,f),52,...red);word(A,'咚！掉進籃子裡！',1000,330,hump(2.9,3.2,5,5.6,f),48,...gold);}},
// 3 洗梨子
{bg:'bg.3',FT:5.4,sk:SN(700,1006,.5),
 st:{ma:{img:'m.wash',x:790,y:998,s:0.81,T:2.4,go:()=>{lst([.3,1],'water');}},
  tub:{img:'tub',x:974,y:1002,s:.8,T:2,go:()=>{later_(.2,'water');}},
  g2:{img:'g2.pail',x:1140,y:998,s:0.7,T:2.2,go:()=>{later_(.4,'water');}},
  frog:{img:'frog',x:1300,y:984,s:.74,ts:1.35,T:2.2,go:()=>{lst([.2,.9],'quack');}}},
 fgo:()=>{lst([.3,1.2,2.1,3],'water');later_(4,'win');},
 draw(A){const a=A.e('ma'),t=A.e('tub'),g=A.e('g2'),q=A.e('frog'),f=A.f;
  cloud(A,'c1',760,110,.65);cloud(A,'c2',1270,130,.6);bfly(A,'bf',940,420);lf(A,'lf1',660,610);A.seek();
  A.item('g2',{id:m(g,.2,1.9)?alt(g,2,'g2.pail2','g2.pail'):m(f,.5,4)?alt(f,1.5,'g2.pail2','g2.pail'):0,dy:-hopA(g,.3,1.4,2,20)});
  A.item('ma',{id:m(a,.2,2)?alt(a,3,'m.wash2','m.wash'):m(f,.2,4.2)?alt(f,3,'m.wash2','m.wash'):0});
  A.item('tub',{id:m(t,.15,.9)?'tub.s':m(f,.3,4)?alt(f,1.8,'tub.s','tub'):0});
  A.item('frog',{id:m(q,.2,1.9)?alt(q,2.4,'frog.p','frog'):m(f,.5,4)?alt(f,2,'frog.p','frog'):0,dy:-hopA(q,.3,1.6,2,40)});
  drops(A,974,925,t,.2,1.4,8,110,110,1.2);drops(A,974,925,f,.4,4,9,130,150,1.2);sparks(A,974,900,f,3,5,100);
  word(A,'嘩啦嘩啦！',990,520,hump(.4,.7,2.6,3.2,f),54,...blue);word(A,'亮晶晶！',990,520,hump(3.2,3.5,4.8,5.3,f),54,...gold);}},
// 4 七個兄弟
{bg:'bg.4',FT:7,sk:SN(668,1006,.45),
 st:{g1:{img:'g1.std',x:716,y:998,s:0.75,T:2.2,go:()=>{later_(.3,'hey',240);}},
  g3:{img:'g3.std',x:884,y:998,s:0.7,T:2.2,go:()=>{later_(.3,'hey',300);}},
  rong:{img:'r.std',x:1086,y:998,s:0.64,T:2.2,go:()=>{later_(.3,'hey',480);}},
  di:{img:'d.std',x:1274,y:998,s:0.56,T:2.2,go:()=>{lst([.3,.8],'hop');}}},
 fgo:()=>{for(let i=0;i<7;i++)later_(.4+i*.66,'note',440+i*60);later_(5.4,'laugh');later_(6,'win');},
 draw(A){const a=A.e('g1'),b=A.e('g3'),r=A.e('rong'),d=A.e('di'),f=A.f,tm=i=>.4+i*.66,on=i=>f>=tm(i)&&f<tm(i)+.8,all=f>=5.2;
  cloud(A,'c1',720,70,.5);bird(A,'b1',870,200,.5);lamp(A,'l1',742,262,.8);lamp(A,'l2',1258,262,.8);A.seek();
  [['g2',1,806],['g4',3,976],['g5',4,1180]].forEach(([g,i,x])=>A.put(g+(on(i)?'.wave':all?'.joy':'.std'),x,856-hopA(f,tm(i),tm(i)+.7,1,34),.63));
  A.item('g1',{id:m(a,.2,1.9)?alt(a,3,'g1.wave','g1.wave2'):on(0)?'g1.wave':all?'g1.joy':0,dy:-hopA(a,.2,1.4,2,30)-hopA(f,tm(0),tm(0)+.7,1,34)});
  A.item('g3',{id:m(b,.2,1.9)?alt(b,3,'g3.clap','g3.clap2'):on(2)?'g3.wave':all?'g3.joy':0,dy:-hopA(f,tm(2),tm(2)+.7,1,34)});
  A.item('rong',{id:m(r,.2,1.9)?alt(r,2,'r.joy','r.wave'):on(5)?'r.wave':all?'r.joy':0,dy:-hopA(r,.2,1.4,2,28)-hopA(f,tm(5),tm(5)+.7,1,34)});
  A.item('di',{id:m(d,.2,1.9)?alt(d,3,'d.joy','d.clap'):on(6)?'d.wave':all?'d.joy':0,dy:-hopA(d,.2,1.6,3,34)-hopA(f,tm(6),tm(6)+.7,1,34)});
  [[716,958],[806,562],[884,958],[976,562],[1180,562],[1086,958],[1274,958]].forEach(([x,y],i)=>word(A,String(i+1),x,y,hump(tm(i),tm(i)+.3,6.3,6.9,f),46,...(i===5?gold:blue)));
  word(A,'七個兄弟！',1000,480,hump(5.2,5.5,6.6,7,f),58,...red);}},
// 5 大梨小梨
{bg:'bg.5',FT:5.6,sk:SN(1335,1004,.5),gap:220,
 st:{pb:{img:'pear.big',x:932,y:856,s:1,T:2,grp:'p',go:()=>{later_(.3,'dong');}},
  pm:{img:'pear.mid',x:1096,y:856,s:1,ts:1.2,T:2,grp:'p',go:()=>{later_(.3,'pop');}},
  ps:{img:'pear.sm',x:1228,y:856,s:1,ts:1.5,T:2,grp:'p',go:()=>{later_(.3,'note',880);}},
  rong:{img:'r.std',x:738,y:998,s:0.7,T:2.4,go:()=>{later_(.4,'squeak');}}},
 fgo:()=>{later_(.5,'dong');later_(1.6,'pop');later_(2.7,'note',880);later_(4,'win');},
 draw(A){const a=A.e('pb'),b=A.e('pm'),c=A.e('ps'),r=A.e('rong'),f=A.f;
  A.sc('wb','bird',1112,484,.55,{id2:'bird.f',hop:30,fx:['tweet']});lamp(A,'l1',820,250,.8);lamp(A,'l2',1180,250,.8);A.seek();
  A.item('pb',{dy:-hopA(a,.2,1.3,2,50)-hopA(f,.4,1.4,1,70)});
  A.item('pm',{r:wig(b,.2,1.6,16,10),dy:-hopA(f,1.5,2.5,1,70)});
  A.item('ps',{r:m(c,.2,1.2)?ss(.2,1.2,c)*360:0,dy:-(m(c,.2,1.2)?Math.sin((c-.2)*Math.PI)*46+0:0)-hopA(f,2.6,3.6,1,70)});
  A.item('rong',{id:m(r,.2,2.1)?alt(r,1.6,'r.chin','r.chin2'):m(f,.3,3.6)?alt(f,1.2,'r.point','r.chin'):f>=3.6?'r.clap':0});
  word(A,'大！',932,560,hump(.4,.7,4.8,5.4,f),66,...red);word(A,'中！',1096,620,hump(1.5,1.8,4.8,5.4,f),54,...gold);word(A,'小！',1228,680,hump(2.6,2.9,4.8,5.4,f),44,...blue);}},
// 6 你先拿
{bg:'bg.6',FT:5.6,sk:SN(668,1006,.45),
 st:{ba:{img:'b.std',x:742,y:998,s:0.84,T:2.4,go:()=>{later_(.3,'hey',220);}},
  rong:{img:'r.std',x:906,y:998,s:0.68,T:2.4,go:()=>{later_(.4,'squeak');}},
  ps:{img:'pear.sm',x:1086,y:880,s:.74,ts:1.7,T:1.8,go:()=>{later_(.3,'note',880);}},
  ma:{img:'m.std',x:1262,y:998,s:0.79,T:2.2,go:()=>{lst([.4,.8,1.2],'wood',520);}}},
 fgo:()=>{later_(.4,'hey',220);later_(2,'pop');later_(3.3,'bell');later_(4.4,'win');},
 draw(A){const b=A.e('ba'),r=A.e('rong'),p=A.e('ps'),a=A.e('ma'),f=A.f;
  lamp(A,'l1',862,262,.75);bfly(A,'bf',1150,450,.5);A.sc('wb','bird',722,452,.5,{id2:'bird.f',hop:30,fx:['tweet']});A.seek();
  const took=f>=2.9;
  A.item('ba',{id:m(b,.2,2)?alt(b,1.5,'b.reachR','b.open'):m(f,.3,2.6)?'b.reachR':f>=3.6?alt(f,2,'b.clap','b.clap2'):0});
  A.item('ma',{id:m(a,.2,1.9)?alt(a,3,'m.clap','m.clap2'):f>=3.4?alt(f,2,'m.clap','m.clap2'):0});
  A.item('rong',{id:m(r,.2,2)?alt(r,1.6,'r.reachR','r.chin'):took?(m(f,3.4,4.8)?'r.hold2':'r.hold'):m(f,.6,2.9)?'r.reachR':0});
  A.item('ps',f>=2?{k:.001}:{r:wig(p,.2,1.4,18,10)});
  fly(A,f,2,2.9,[1086,852],[906,862],80,.6,.55,'pear.b');
  sparks(A,906,870,f,3,4.6,90);word(A,'融兒，你先拿。',860,480,hump(.4,.7,2,2.5,f),46,...blue);word(A,'我拿小的！',1000,520,hump(3,3.3,5,5.5,f),54,...gold);}},
// 7 大梨給大哥
{bg:'bg.7',FT:6,sk:SN(1332,1006,.45),
 st:{basket:{img:'basket.2',x:716,y:1000,s:.74,T:2,go:()=>{later_(.3,'pop');}},
  g1:{img:'g1.std',x:866,y:998,s:0.7,T:2.2,go:()=>{later_(.3,'hey',240);}},
  rong:{img:'r.std',x:1032,y:998,s:0.66,T:2.2,go:()=>{later_(.3,'hey',480);}},
  g2:{img:'g2.std',x:1204,y:998,s:0.7,T:2.2,go:()=>{later_(.3,'hey',300);}}},
 fgo:()=>{later_(.3,'pop');later_(2,'bell');later_(2.5,'pop');later_(4.1,'bell');later_(4.8,'win');},
 draw(A){const k=A.e('basket'),a=A.e('g1'),r=A.e('rong'),b=A.e('g2'),f=A.f;
  cloud(A,'c1',760,90,.6);cloud(A,'c2',1240,110,.55);bird(A,'b1',1036,330,.5);lf(A,'lf1',700,520,'leaf.r');lf(A,'lf2',1300,500,'leaf.r');A.seek();
  A.item('basket',{id:f>=2.4?'basket.0':f>=.3?'basket.1':0,dy:-hopA(k,.2,1.3,2,30)});
  A.item('g1',{id:m(a,.2,1.9)?alt(a,2,'g1.reachR','g1.std'):f>=1.9?'g1.big':m(f,.6,1.9)?'g1.reachR':0,dy:-hopA(f,2.2,3,1,30)});
  A.item('g2',{id:m(b,.2,1.9)?alt(b,3,'g2.wave','g2.reachL'):f>=4?'g2.big':m(f,2.8,4)?'g2.reachL':0,dy:-hopA(f,4.3,5.1,1,30)});
  A.item('rong',{id:m(r,.2,2)?alt(r,1.6,'r.big','r.bigup'):m(f,1.1,1.9)?'r.giveL':m(f,3.3,4)?'r.giveR':f>=4.6?'r.joy':m(f,.3,1.1)||m(f,2.5,3.3)?'r.reachL':0});
  fly(A,f,.3,1.1,[716,915],[967,844],300,.45,.57);fly(A,f,2.5,3.3,[716,915],[1097,844],330,.45,.57);
  word(A,'大的給哥哥！',1000,450,hump(1.1,1.4,2.6,3,f),52,...gold);word(A,'二哥也有！',1070,450,hump(3.4,3.7,5.4,5.9,f),52,...gold);}},
// 8 哥哥都有大梨
{bg:'bg.8',FT:5.8,sk:SN(668,1006,.45),
 st:{g3:{img:'g3.std',x:736,y:998,s:0.7,T:2.2,go:()=>{later_(.3,'hey',300);}},
  g4:{img:'g4.std',x:896,y:998,s:0.7,T:2.2,go:()=>{lst([.4,.8,1.2],'wood',520);}},
  g5:{img:'g5.std',x:1056,y:998,s:0.7,T:2.2,go:()=>{lst([.3,.9],'hop');}},
  rong:{img:'r.hold',x:1232,y:998,s:0.66,T:2.2,go:()=>{later_(.3,'note',880);}}},
 fgo:()=>{lst([.5,1.6,2.7],'pop');lst([1.4,2.5,3.6],'bell');later_(4.4,'win');},
 draw(A){const a=A.e('g3'),b=A.e('g4'),c=A.e('g5'),r=A.e('rong'),f=A.f;
  cloud(A,'c1',800,100,.6);cloud(A,'c2',1220,120,.55);bfly(A,'bf',1000,300);bird(A,'b1',1140,438,.45);A.seek();
  A.put(f>=2.7?'basket.1':f>=1.6?'basket.2':f>=.5?'basket.3':'basket.full',1000,780,.8);
  const pose=(n,e,t0,alt1,alt2)=>m(e,.2,1.9)?alt(e,2.4,alt1,alt2):f>=t0+.9?n+'.big':f>=t0?n+'.reach':0;
  A.item('g3',{id:pose('g3',a,.5,'g3.wave','g3.wave2'),dy:-hopA(f,4.2,5.2,2,26)});
  A.item('g4',{id:pose('g4',b,1.6,'g4.clap','g4.clap2'),dy:-hopA(f,4.3,5.3,2,26)});
  A.item('g5',{id:pose('g5',c,2.7,'g5.wave','g5.joy'),dy:-hopA(c,.2,1.6,3,32)-hopA(f,4.4,5.4,2,26)});
  A.item('rong',{id:m(r,.2,1.9)?alt(r,1.6,'r.hold2','r.hold'):f>=3.8?'r.up':0,dy:-hopA(f,4.5,5.5,2,22)});
  [[736,.5],[896,1.6],[1056,2.7]].forEach(([x,t0])=>fly(A,f,t0,t0+.9,[1000,700],[x,858],150,.45,.66));
  word(A,'大的給哥哥，小的給我！',1000,480,hump(3.8,4.1,5.3,5.8,f),48,...gold);}},
// 9 為什麼呀
{bg:'bg.9',FT:6.6,sk:SN(668,1006,.45),
 st:{ba:{img:'b.std',x:752,y:998,s:0.84,T:2.4,go:()=>{later_(.3,'hey',220);}},
  rong:{img:'r.hold',x:932,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'note',760);}},
  ma:{img:'m.std',x:1116,y:998,s:0.79,T:2.2,go:()=>{later_(.3,'hey',420);}},
  cat:{img:'cat',x:1272,y:1000,s:.66,T:2.2,go:()=>{lst([.3,1],'squeak');}}},
 fgo:()=>{later_(.3,'hey',220);later_(2.4,'note',760);later_(4.4,'laugh');later_(5.4,'win');},
 draw(A){const b=A.e('ba'),r=A.e('rong'),a=A.e('ma'),c=A.e('cat'),f=A.f;
  lamp(A,'l1',820,190,.7);lamp(A,'l2',1180,190,.7);bfly(A,'bf',1000,240,.45);A.seek();
  A.item('ba',{id:m(b,.2,2)?alt(b,1.5,'b.ask','b.ask2'):m(f,.2,2.2)?alt(f,1.2,'b.ask','b.ask2'):m(f,2.2,4.2)?'b.chin':f>=4.2?alt(f,2,'b.clap','b.clap2'):0});
  A.item('rong',{id:m(r,.2,1.9)?alt(r,1.6,'r.hold2','r.hold'):m(f,2.2,4.4)?'r.hold2':f>=4.4?'r.up':0,dy:-hopA(f,4.6,5.6,2,24)});
  A.item('ma',{id:m(a,.2,1.9)?'m.chin':f>=4.4?alt(f,2,'m.clap','m.clap2'):m(f,.4,4.4)?'m.chin2':0});
  A.item('cat',{id:m(c,.2,1.9)?alt(c,3,'cat.w','cat'):f>=4.4?alt(f,3,'cat.w','cat'):0,dy:-hopA(c,.3,1.5,2,30)});
  if(f>=4.4)hearts(A,932,640,f,4.4,6.4);
  word(A,'怎麼拿最小的呀？',880,460,hump(.3,.6,2,2.4,f),48,...blue);word(A,'我年紀小，小的剛剛好！',1000,460,hump(2.4,2.7,5.8,6.4,f),48,...gold);}},
// 10 弟弟呢
{bg:'bg.10',FT:6.4,sk:SN(1335,1006,.45),
 st:{rong:{img:'r.big',x:876,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'hey',480);}},
  di:{img:'d.std',x:1058,y:998,s:0.62,T:2.2,go:()=>{lst([.3,.8],'hop');}},
  ma:{img:'m.std',x:1232,y:998,s:0.77,T:2.2,go:()=>{later_(.3,'hey',420);}},
  duck:{img:'duck',x:712,y:984,s:.72,T:2.4,go:()=>{lst([.2,.7,1.2],'quack');}}},
 fgo:()=>{later_(.3,'hey',420);later_(2.2,'hey',480);later_(3.6,'pop');later_(4,'laugh');later_(5.2,'win');},
 draw(A){const r=A.e('rong'),d=A.e('di'),a=A.e('ma'),q=A.e('duck'),f=A.f;
  cloud(A,'c1',720,100,.6);cloud(A,'c2',1290,130,.55);fsh(A,'f1',770,800,.45);bird(A,'b1',1000,330,.45);A.seek();
  A.item('duck',{id:m(q,.2,1.9)?alt(q,4,'duck.f','duck'):m(f,4,5.6)?alt(f,4,'duck.f','duck'):0,dx:wig(q,.2,2,14,4)});
  A.item('ma',{id:m(a,.2,1.9)?alt(a,1.6,'m.chin','m.chin2'):m(f,.3,2.2)?'m.ask':m(f,2.2,3.8)?'m.chin':f>=3.8?alt(f,2,'m.clap','m.clap2'):0});
  A.item('rong',{id:m(r,.2,1.9)?alt(r,1.6,'r.big','r.bigup'):m(f,2.2,2.8)?'r.bigup':m(f,2.8,3.6)?'r.giveR':f>=3.6?alt(f,2,'r.clap','r.clap2'):0});
  A.item('di',{id:m(d,.2,1.9)?alt(d,3,'d.clap','d.reach'):f>=3.6?(m(f,4.2,5.4)?'d.big2':'d.big'):m(f,2.6,3.6)?'d.reachL':0,dy:-hopA(d,.3,1.6,3,26)-hopA(f,4,5.2,2,28)});
  if(f>=3.8)hearts(A,975,660,f,3.8,5.8);
  word(A,'弟弟比你小呀？',1090,480,hump(.3,.6,1.9,2.3,f),48,...blue);word(A,'我是哥哥呀！',920,480,hump(2.3,2.6,5.6,6.2,f),54,...gold);}},
// 11 一起吃梨
{bg:'bg.11',FT:6,sk:SN(1335,1006,.45),
 st:{g1:{img:'g1.eat',x:748,y:998,s:0.7,T:2.4,go:()=>{lst([.5,1.3],'yum');}},
  rong:{img:'r.eat',x:922,y:998,s:0.68,T:2.4,go:()=>{lst([.5,1.3],'yum');}},
  di:{img:'d.eat',x:1098,y:998,s:0.62,T:2.4,go:()=>{lst([.5,1.3],'yum');}},
  dog:{img:'dog',x:1270,y:1000,s:.7,T:2.2,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{lst([.4,1.4,2.4,3.4],'yum');later_(2,'laugh');later_(4.6,'win');},
 draw(A){const a=A.e('g1'),r=A.e('rong'),d=A.e('di'),g=A.e('dog'),f=A.f;
  cloud(A,'c1',690,90,.6);bfly(A,'bf',1000,560);bird(A,'b1',1248,468,.5);lf(A,'lf1',740,480);lf(A,'lf2',1240,560,'leaf.r');A.seek();
  const eat=(n,e,o)=>m(e,.3,2.1)?alt(e-.3,1.4,n+'.eat2',n+'.eat'):m(f,.4+o,4.4)?alt(f-.4-o,1.6,n+'.eat2',n+'.eat'):f>=4.4?n+'.eat2':0;
  A.item('g1',{id:eat('g1',a,0),dy:-hopA(a,.3,1.5,2,16)});
  A.item('rong',{id:eat('r',r,.3),dy:-hopA(r,.3,1.5,2,16)-hopA(f,4.6,5.6,2,22)});
  A.item('di',{id:eat('d',d,.6),dy:-hopA(d,.3,1.5,2,16)});
  A.item('dog',{id:m(g,.2,1.9)?alt(g,3,'dog.w','dog'):m(f,1,5)?alt(f,3,'dog.w','dog'):0,dy:-hopA(g,.3,1.5,2,30)-hopA(f,3,4.2,3,30)});
  [[752,860,.5],[932,862,.8],[1106,872,1.1]].forEach(([x,y,t0])=>{for(let i=0;i<5;i++){if(!m(f,t0,4.2))return;const k=((f-t0)*1.4+i/5)%1,g=i<2.5?-1:1;fade(A,1-k,()=>A.put('juice',x+g*(34+k*46),y-Math.sin(k*Math.PI)*34+k*40,.8,g*60));}});
  word(A,'咔嚓！',800,620,hump(.4,.6,1.6,2,f),54,...red);word(A,'咔嚓！',1080,640,hump(1.4,1.6,2.6,3,f),54,...red);word(A,'好甜喔！',960,520,hump(3,3.3,5.4,5.9,f),58,...gold);}},
// 12 甜甜的一天
{bg:'bg.12',FT:6.4,sk:SN(668,1006,.45),dark:1,
 st:{ba:{img:'b.std',x:752,y:998,s:0.84,T:2.6,go:()=>{later_(.4,'note',520);}},
  rong:{img:'r.std',x:930,y:998,s:0.68,T:2.2,go:()=>{later_(.3,'hop');later_(.8,'hey',560);}},
  ma:{img:'m.std',x:1112,y:998,s:0.79,T:2.2,go:()=>{later_(.3,'hey',420);}},
  moon:{img:'moon',x:1262,y:420,s:.95,T:2.2,go:()=>{lst([.3,.9],'bell');}}},
 fgo:()=>{later_(.4,'bell');later_(1.4,'note',660);later_(2.2,'note',780);later_(2.8,'laugh');later_(5.2,'win');},
 draw(A){const b=A.e('ba'),r=A.e('rong'),a=A.e('ma'),o=A.e('moon'),f=A.f;
  cloud(A,'c1',760,300,.55);A.sc('s1','star',940,190,1.3,{swing:40,fx:['bell']});A.sc('s2','star',1120,270,1,{swing:40,fx:['bell']});lamp(A,'l1',690,470,.7);lamp(A,'l2',1310,640,.7);
  if(f>0){const c=A.c;c.save();c.globalAlpha=.34*hump(.2,1.4,9,10,f);c.fillStyle='#f8d060';for(const x of[880,1120]){c.beginPath();c.arc(x,608,82,0,7);c.fill();}c.restore();A.put('lantern.on',880,608,.92);A.put('lantern.on',1120,608,.92);}
  A.seek();
  A.item('moon',{id:m(o,.2,1.8)?alt(o,2.4,'moon.w','moon'):m(f,.6,5)?alt(f,1.2,'moon.w','moon'):0,r:wig(o,.2,2,8,4)});
  A.item('ba',{id:m(b,.3,2.2)?alt(b,1.6,'b.pat','b.pat2'):m(f,.3,5)?alt(f,1.6,'b.pat','b.pat2'):f>=5?'b.pat':0});
  A.item('rong',{id:m(r,.2,1.9)?'r.joy':m(f,3,5.4)?alt(f,2,'r.joy','r.clap'):f>=.3&&f<3?'r.hold':f>=5.4?'r.joy':0,dy:-hopA(r,.2,1.4,2,30)-hopA(f,3.2,5,3,22)});
  A.item('ma',{id:m(a,.2,1.9)?alt(a,1.6,'m.open','m.open2'):m(f,1,5)?alt(f,1.4,'m.open','m.open2'):f>=5?'m.open':0});
  if(f>=2)hearts(A,940,640,f,2,6);
  word(A,'今天的梨子，特別甜！',1000,330,hump(1,1.3,4.2,4.6,f),50,...gold);word(A,'晚安，孔融。',1000,330,hump(4.6,4.9,6.1,6.4,f),54,...blue);}}
]});}

START();
