// 《曹沖秤象》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、elephant.js、things.js、critters.js、bg.js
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
// ---------- 船和河水。原點在船舷中間；紅線在船身上
const BS=.9,LIGHT=745,MID=768,LOADED=795,WL=880,MKX=-60,MKY=86;
const mkPos=by=>[1050+MKX*BS,by+MKY*BS];
const riverF=(A,id='river')=>A.put(id,1000+Math.sin(A.t*.9)*22,WL+Math.sin(A.t*1.7)*2,1);
const boatB=(A,x,by,s=BS)=>A.put('boat.b',x,by,s);
const boatF=(A,x,by,s=BS)=>A.put('boat.f',x,by,s);
const dock=A=>A.put('dock',1000,0,1);
const mkOn=(A,by,id='mark')=>{const[x,y]=mkPos(by);A.put(id,x,y,BS);};
const rope=(A,x0,y0,x1,y1,sag=0)=>{const c=A.c;c.save();c.strokeStyle='#8a6230';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+sag,x1,y1);c.stroke();c.strokeStyle='#e8bc74';c.lineWidth=4;c.stroke();c.restore();};
// 秤上拉繩子的伯伯：拳頭位置和 humans.js 的 PULL 一樣
const O1S=.62,O1X=708,O1Y=992,fistAt=k=>{const P=k?[[38,-204],[72,-250]]:[[58,-214],[88,-262]];return P.map(([a,b])=>[O1X+a*O1S,O1Y+b*O1S]);};
BOOK({side:'#2f6a80',tray:'#86bcd4',pages:[
// 1 大象來了
{bg:'bg.1',FT:5.6,sk:TU(674,1002,.46),
 st:{ele:{img:'e.std',x:1048,y:884,s:1.16,T:2.6,go:()=>{later_(.5,'blow');later_(1.3,'dong');}},
  keeper:{img:'k.std',x:1284,y:978,s:.6,T:2.4,go:()=>{later_(.3,'hey',260);}},
  cao:{img:'cc.std',x:750,y:976,s:.66,T:2.4,go:()=>{later_(.3,'hey',200);}},
  chong:{img:'c.std',x:888,y:994,s:.54,T:2.4,go:()=>{later_(.2,'hop');later_(.8,'hey',520);}}},
 fgo:()=>{later_(.4,'blow');later_(1.2,'laugh');later_(2.6,'dong');later_(4.6,'win');},
 draw(A){const e=A.e('ele'),k=A.e('keeper'),c=A.e('cao'),h=A.e('chong'),f=A.f;
  cloud(A,'c1',720,150);cloud(A,'c2',1290,130,.65);bird(A,'b1',1000,214,.55);lamp(A,'l1',872,414);lamp(A,'l2',1128,414);flag(A,'fg1',764,358);flag(A,'fg2',1244,358);A.seek();
  A.item('ele',{id:m(e,.3,2)?alt(e,2.4,'e.up','e.up2'):m(f,.3,4)?alt(f,1.6,'e.up','e.up2'):f>=4?'e.flap':0});
  A.item('keeper',{id:m(k,.2,1.9)?alt(k,3,'k.wave','k.wave2'):m(f,.6,4.6)?alt(f,2,'k.wave','k.wave2'):f>=4.6?'k.nod':0});
  A.item('cao',{id:m(c,.2,1.9)?alt(c,1.6,'cc.open','cc.open2'):m(f,.6,4.6)?alt(f,2,'cc.clap','cc.clap2'):f>=4.6?'cc.joy':0});
  A.item('chong',{id:m(h,.2,1.9)?alt(h,3,'c.wave','c.wave2'):m(f,.4,4.6)?alt(f,2,'c.joy','c.wave'):f>=4.6?'c.joy':0,dy:-hopA(h,.2,1.4,2,34)-hopA(f,.6,3.6,4,24)});
  word(A,'咚！咚！咚！',1000,300,hump(.5,.8,2.8,3.4,f),56,...gold);}},
// 2 好大的大象
{bg:'bg.2',FT:6.2,sk:TU(1330,1000,.46),
 st:{ele:{img:'e.std',x:1006,y:872,s:1.18,T:2.4,go:()=>{lst([.3,.9],'puff');}},
  cane:{img:'cane.a',x:760,y:992,s:.82,T:2.4,go:()=>{lst([.3,.8],'wood',320);later_(1.3,'yum');}},
  chong:{img:'c.std',x:1262,y:990,s:.56,T:2.4,go:()=>{later_(.3,'hey',480);}},
  bird:{img:'bird',x:1270,y:622,s:.72,ts:1.3,T:3,go:()=>{lst([.2,1.4,2.6],'tweet');}}},
 fgo:()=>{later_(.5,'yum');later_(1.8,'yum');later_(1,'tweet');later_(3,'laugh');later_(5.2,'win');},
 draw(A){const e=A.e('ele'),g=A.e('cane'),h=A.e('chong'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',720,150);cloud(A,'c2',1270,240,.65);bfly(A,'bf',1000,330);frog(A,'fr',690,668,.5);A.seek();
  A.item('ele',{id:m(g,.9,2)&&A.on('ele')?alt(g,1.8,'e.eat','e.eat2'):m(e,.2,1.9)?alt(e,2.6,'e.flap','e.std'):m(f,.4,4.4)?alt(f,1.4,'e.eat','e.eat2'):f>=4.4?'e.flap':0});
  A.item('cane',{id:m(g,.2,1.4)?alt(g,4,'cane.b','cane.a'):0,dy:-hopA(g,.2,1.2,2,30)});
  A.item('chong',{id:m(h,.2,1)?'c.look':m(h,1,2)?'c.reachup':m(f,.3,3)?'c.look':m(f,3,5.4)?alt(f,4,'c.clap','c.clap2'):f>=5.4?'c.joy':0});
  // 小鳥飛到大象頭上再飛回假山
  const go=b>=0?clamp(b/2.7):f>0?clamp((f-.6)/3.6):0;let bx=0,by=0,fly=0;
  if(go>0&&go<1){const tx=1010-1270,ty=(A.on('ele')?486:430)-622,k=go<.4?ss(0,.4,go):go<.6?1:1-ss(.6,1,go);bx=tx*k;by=ty*k-90*Math.sin(Math.PI*k);fly=(go<.4||go>.6)&&Math.floor(go*(b>=0?30:36))%2;}
  A.item('bird',{id:fly?'bird.f':0,dx:bx,dy:by});}},
// 3 大象有多重
{bg:'bg.3',FT:6,sk:TU(674,1002,.46),
 st:{ele:{img:'e.std',x:1196,y:806,s:.86,T:2.4,go:()=>{lst([.3,.9],'puff');}},
  cao:{img:'cc.std',x:978,y:838,s:.7,T:2.6,go:()=>{later_(.4,'note',330);}},
  off1:{img:'o1.std',x:756,y:990,s:.66,T:2.4,go:()=>{later_(.4,'note',440);}},
  off2:{img:'o2.std',x:1120,y:996,s:.64,T:2.4,go:()=>{later_(.4,'note',390);}}},
 fgo:()=>{later_(.5,'note',520);later_(1.2,'note',440);later_(2,'note',330);later_(3,'owl');later_(5,'win');},
 draw(A){const e=A.e('ele'),c=A.e('cao'),a=A.e('off1'),b=A.e('off2'),f=A.f;
  bird(A,'b1',1000,166,.55);lamp(A,'l1',767,388,.8);lamp(A,'l2',1233,388,.8);A.seek();
  A.item('ele',{id:m(e,.2,1.9)?alt(e,3,'e.flap','e.std'):m(f,1,4)?alt(f,1.6,'e.flap','e.std'):0});
  A.item('cao',{id:m(c,.2,2.2)?alt(c,1.6,'cc.chin','cc.chin2'):m(f,.3,2.4)?'cc.ask':m(f,2.4,4.6)?alt(f,1.4,'cc.chin','cc.chin2'):f>=4.6?'cc.chin':0});
  A.item('off1',{id:m(a,.2,1.9)?alt(a,3,'o1.scratch','o1.scratch2'):m(f,.8,4.4)?alt(f,2,'o1.scratch','o1.scratch2'):f>=4.4?'o1.scratch':0});
  A.item('off2',{id:m(b,.2,1.9)?alt(b,2,'o2.chin','o2.chin2'):m(f,1.2,4.8)?alt(f,1.6,'o2.chin2','o2.chin'):f>=4.8?'o2.chin2':0});
  [[784,640,1.4],[1090,678,2],[944,496,2.6]].forEach(([x,y,t])=>word(A,'？',x,y,hump(t,t+.3,4.4,5,f),54,...gold));
  word(A,'有多重呀？',980,250,hump(.4,.7,3,3.6,f),54,...red);}},
// 4 秤子太小了
{bg:'bg.4',FT:6.4,sk:TU(1330,1000,.46),
 st:{scale:{img:'scale.a',x:784,y:975,s:1,T:2.4,go:()=>{lst([.3,.9],'creak');}},
  ele:{img:'e.std',x:1112,y:976,s:1.04,T:2.4,go:()=>{lst([.5,1.3],'dong');}},
  off1:{img:'o1.std',x:O1X,y:O1Y,s:O1S,ts:1.15,T:2.4,go:()=>{lst([.3,1],'heave');}},
  off2:{img:'o2.std',x:1292,y:996,s:.6,T:2.4,go:()=>{later_(.3,'hey',430);}}},
 fgo:()=>{later_(.5,'creak');later_(1.4,'dong');later_(1.6,'clank');later_(2.4,'hey',420);later_(3.4,'laugh');later_(5.4,'win');},
 draw(A){const s=A.e('scale'),e=A.e('ele'),a=A.e('off1'),b=A.e('off2'),f=A.f;
  cloud(A,'c1',760,190,.7);bird(A,'b1',1180,463,.55);A.hit('slamp',1316,618,56,84,'bell','石燈籠亮了。');A.seek();
  const lk=A.wob('slamp');if(lk){A.c.save();A.c.globalAlpha*=Math.min(1,Math.abs(lk)*1.6)*.7;A.c.fillStyle='#ffe36a';A.c.beginPath();A.c.arc(1346,690,52,0,7);A.c.fill();A.c.restore();}
  const has=A.on('scale'),press=(m(e,.5,1)||m(e,1.3,1.8))||f>=1.4,onPan=A.on('ele'),down=has&&onPan&&press;
  A.item('scale',{id:down?'scale.b':m(s,.2,1.9)?alt(s,3,'scale.c','scale.a'):0,dy:-hopA(f,1.4,2,1,14)});
  A.item('ele',{id:has?(down?'e.press':'e.reach'):m(e,.2,1.9)?alt(e,2.4,'e.reach','e.std'):0});
  const pulling=has&&(m(a,.2,1.9)||m(f,.2,5));
  A.item('off1',{id:pulling?alt(a>=0?a:f,2,'o1.pull','o1.pull2'):m(a,.2,1.9)?alt(a,3,'o1.open','o1.std'):f>=5?'o1.nod':0});
  if(pulling){const k=Math.floor((a>=0?a:f)*2)%2,[[x0,y0],[x1,y1]]=fistAt(k),[lx,ly]=[666,523+(down?-19:0)];rope(A,lx,ly,x1,y1-6);rope(A,x1,y1+4,x0,y0-4);rope(A,x0,y0+8,x0-16,y0+86,14);
   // 拳頭蓋在繩子上面
   A.c.save();A.c.fillStyle='#f2c096';for(const[x,y]of[[x0,y0],[x1,y1]]){A.c.beginPath();A.c.ellipse(x,y,10,9,0,0,7);A.c.fill();}A.c.restore();}
  A.item('off2',{id:m(b,.2,1.9)?'o2.wow':m(f,1.4,4)?'o2.wow':f>=4?'o2.chin2':0,dy:-hopA(b,.2,1,1,30)-hopA(f,1.4,2.2,1,44)});
  if(f>=1.6)sparks(A,700,450,f,1.6,3,80);
  word(A,'翹起來了！',1040,330,hump(1.6,1.9,3.8,4.4,f),56,...red);}},
// 5 我有辦法
{bg:'bg.5',FT:6.2,sk:TU(674,1002,.46),
 st:{off1:{img:'o1.std',x:1262,y:872,s:.66,T:2.4,go:()=>{later_(.3,'hey',260);}},
  cao:{img:'cc.std',x:766,y:986,s:.72,T:2.4,go:()=>{later_(.4,'hey',180);}},
  chong:{img:'c.std',x:968,y:978,s:.64,T:2.4,go:()=>{later_(.2,'hop');later_(.5,'bell');}},
  tub:{img:'tub.a',x:1184,y:988,s:.8,T:2.6,go:()=>{later_(.9,'dip');later_(1,'water');}}},
 fgo:()=>{later_(.4,'note',520);later_(1.6,'dip');later_(1.7,'water');later_(2.6,'note',784);later_(5.2,'win');},
 draw(A){const o=A.e('off1'),c=A.e('cao'),h=A.e('chong'),t=A.e('tub'),f=A.f;
  lamp(A,'l1',836,226,.85);lamp(A,'l2',1164,226,.85);bfly(A,'bf',930,372,.5);A.sc('b1','bird',1090,540,.5,{id2:'bird.f',hop:30,fx:['tweet']});A.seek();
  A.item('off1',{id:m(o,.2,1.9)?'o1.wow':m(f,1.8,4.6)?'o1.wow':f>=4.6?'o1.nod':0});
  A.item('cao',{id:m(c,.2,1.9)?alt(c,2,'cc.bend','cc.nod'):m(f,.3,4.6)?'cc.bend':f>=4.6?'cc.joy':0});
  A.item('chong',{id:m(h,.2,1.9)?alt(h,2.2,'c.up','c.up2'):m(f,.2,1.4)?'c.up':m(f,1.4,4.6)?alt(f,1.6,'c.point','c.point2'):f>=4.6?'c.up2':0,dy:-hopA(h,.1,.9,1,30)});
  // 小石頭從上面放進小船，船沉一點
  const drop=(u)=>{if(u>.2&&u<1)fade(A,1,()=>A.put('stone.big',1181,lerp(640,806,ss(.2,1,u)),.2));};
  const sunk=m(t,1,2.2)||(f>=1.7);
  A.item('tub',{id:sunk?'tub.b':0});
  if(A.on('tub')){drop(t);if(f>0&&f<1.7)drop(f-.7);drops(A,1150,816,t,1,1.6,5,60,50,1);drops(A,1150,816,f,1.7,2.4,5,60,50,1);}
  word(A,'我有辦法！',940,540,hump(.3,.6,1.8,2.3,f),52,...gold);word(A,'船沉下去了！',1040,460,hump(2.4,2.7,4.8,5.4,f),50,...blue);}},
// 6 大象上船
{bg:'bg.6',FT:6.6,sk:TU(1330,996,.46),
 st:{ele:{img:'e.std',x:788,y:984,s:.8,T:2.4,go:()=>{lst([.5,1.3],'wood',160);},after:()=>({x:1112,y:LOADED+16})},
  keeper:{img:'k.std',x:900,y:995,s:.54,ts:1.15,T:2.4,go:()=>{lst([.3,1],'heave');}},
  chong:{img:'c.std',x:1290,y:990,s:.54,T:2.4,go:()=>{later_(.3,'hey',480);}},
  duck:{img:'duck',x:1150,y:944,s:.66,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{lst([.5,1.3,2.1,2.9],'wood',150);later_(3.6,'creak');later_(3.7,'water');later_(4.6,'blow');later_(5.6,'win');},
 draw(A){const e=A.e('ele'),k=A.e('keeper'),h=A.e('chong'),d=A.e('duck'),f=A.f,BX=1112,BZ=.86;
  cloud(A,'c1',730,230,.7);cloud(A,'c2',1270,330,.6);bird(A,'b1',1340,596,.4);A.seek();
  const walkK=f>0?clamp((f-.5)/3):0,sink=f>0?ss(2.6,3.9,f):0,by=lerp(LIGHT+6,LOADED,sink);
  const x=lerp(788,1112,ss(0,1,walkK)),y=walkK<.3?lerp(984,968,walkK/.3):walkK<.75?lerp(968,by-18,ss(0,1,(walkK-.3)/.45)):lerp(by-18,by+16,ss(0,1,(walkK-.75)/.25));
  const st=walkK>0&&walkK<1?alt(f,3,'e.step','e.step2'):0,onB=walkK>.75,s=lerp(.8,.92,walkK);
  const ele=()=>A.item('ele',{id:st||(m(e,.2,1.9)?alt(e,2.4,'e.step','e.std'):f>=5?'e.flap':m(f,3.8,5)?'e.up':0),dx:x-788,dy:y-984,k:s/.8});
  boatB(A,BX,by,BZ);if(onB)ele();boatF(A,BX,by,BZ);riverF(A);dock(A);fsh(A,'f1',1010,934,0.4);
  // 跳板：寬木板加橫條，從棧道搭到船邊
  {const c=A.c,x0=956,y0=972,x1=1012,y1=by+10;c.save();c.fillStyle='#d89a5a';c.strokeStyle='#8a5428';c.lineWidth=6;c.lineJoin='round';c.beginPath();c.moveTo(x0-46,y0);c.lineTo(x0+46,y0);c.lineTo(x1+32,y1);c.lineTo(x1-32,y1);c.closePath();c.fill();c.stroke();
   for(let i=1;i<6;i++){const u=i/6,y=lerp(y0,y1,u),x=lerp(x0,x1,u),w=lerp(42,30,u);c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y);c.stroke();}c.restore();}
  if(!onB)ele();
  A.item('keeper',{id:m(k,.2,1.9)?alt(k,2,'k.rope','k.rope2'):m(f,0,1.5)?alt(f,2,'k.rope','k.rope2'):f>=1.5?'k.wave':'k.rope'});
  if(A.on('keeper')&&A.on('ele')&&f<1.5){const kk=Math.floor(m(k,.2,1.9)?k*2:f>0?f*2:0)%2;rope(A,900+(kk?-124:-108)*.54,995+(kk?-208:-232)*.54,x+56*s/.8,y-60*s/.8,30);}
  A.item('chong',{id:m(h,.2,1.9)?alt(h,1.8,'c.pointL','c.pointL2'):m(f,.2,3.6)?alt(f,1.4,'c.pointL','c.pointL2'):f>=3.6?'c.joy':0});
  A.item('duck',{id:m(d,.2,1.9)?alt(d,3,'duck.f','duck'):m(f,3.6,5)?alt(f,3,'duck.f','duck'):0,dy:Math.sin(A.t*2)*3-hopA(d,.2,1,1,30)-hopA(f,3.6,4.4,1,40)});
  drops(A,900,WL,f,3.5,4.4,7,110,90);drops(A,1330,WL,f,3.5,4.4,5,60,60);
  word(A,'一步、一步……',1000,400,hump(.5,.8,2.8,3.3,f),52,...gold);word(A,'上船了！',1000,330,hump(4,4.3,5.8,6.4,f),56,...red);}},
// 7 畫一條線
{bg:'bg.7',FT:6.2,sk:TU(674,1002,.46),
 st:{chong:{img:'c.std',x:1290,y:990,s:.54,T:2.4,go:()=>{later_(.3,'hey',480);}},
  painter:{img:'p.std',x:838,y:996,s:.6,T:2.4,go:()=>{lst([.3,.8,1.3],'puff');}},
  mark:{img:'mark',x:1050+MKX*BS,y:LOADED+MKY*BS,s:BS,ts:1.5,T:2.4,go:()=>{lst([.3,.9],'bell');}},
  duck:{img:'duck',x:1150,y:944,s:.66,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{lst([.4,1,1.6,2.2],'puff');later_(2.8,'bell');later_(3.4,'quack');later_(5,'win');},
 draw(A){const h=A.e('chong'),p=A.e('painter'),k=A.e('mark'),d=A.e('duck'),f=A.f;
  cloud(A,'c1',720,230,.7);cloud(A,'c2',1290,300,.6);bird(A,'b1',1340,596,.4);A.seek();
  boatB(A,1050,LOADED);A.put(m(f,3,5)?alt(f,1.6,'e.flap','e.std'):'e.std',1096,LOADED+18,.94);boatF(A,1050,LOADED);riverF(A);dock(A);fsh(A,'f1',1038,934,0.4);
  A.item('mark',{id:m(k,.2,1.9)||m(f,2.6,4.8)?alt(A.t,3,'mark.glow','mark'):0,k:1+.12*arc(.2,1,k)+.12*arc(2.6,3.4,f)});
  A.item('painter',{id:m(p,.2,1.9)?alt(p,2.5,'p.brush','p.brush2'):m(f,.3,3)?alt(f,2.5,'p.brush','p.brush2'):f>=3?'p.std':0});
  A.item('chong',{id:m(h,.2,1.9)?alt(h,1.8,'c.pointL','c.pointL2'):m(f,.2,4)?'c.pointL':f>=4?'c.joy':0});
  A.item('duck',{id:m(d,.2,1.9)?alt(d,3,'duck.f','duck'):m(f,3.2,4.6)?alt(f,3,'duck.f','duck'):0,dy:Math.sin(A.t*2)*3-hopA(d,.2,1,1,30)-hopA(f,3.2,4,1,36)});
  if(f>=2.8)sparks(A,996,870,f,2.8,4.6,80);
  word(A,'在這裡畫一條線！',1000,330,hump(.5,.8,3,3.6,f),50,...red);}},
// 8 大象下船
{bg:'bg.8',FT:6.6,sk:TU(1330,996,.46),
 st:{ele:{img:'e.std',x:783,y:986,s:.8,T:2.4,go:()=>{later_(.5,'blow');}},
  keeper:{img:'k.std',x:890,y:995,s:.54,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',260);}},
  banana:{img:'ban.a',x:712,y:997,s:.62,ts:1.3,T:2.4,go:()=>{lst([.3,.8],'wood',320);later_(1.3,'yum');}},
  chong:{img:'c.std',x:1290,y:990,s:.54,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',500);}}},
 fgo:()=>{later_(.5,'water');later_(1.5,'water');later_(2.6,'bell');later_(3.4,'bell');later_(5.6,'win');},
 draw(A){const e=A.e('ele'),k=A.e('keeper'),b=A.e('banana'),h=A.e('chong'),f=A.f;
  cloud(A,'c1',720,230,.7);cloud(A,'c2',1270,300,.6);bfly(A,'bf',1000,330);A.seek();
  const up=f>0?ss(.5,2.6,f):0,by=lerp(LOADED,LIGHT,up);
  boatB(A,1050,by);boatF(A,1050,by);mkOn(A,by,f>=2.6&&f<5&&Math.floor(f*3)%2?'mark.glow':'mark');riverF(A);dock(A);fsh(A,'f1',1060,930,0.45);
  A.item('ele',{id:m(b,.9,2)&&A.on('ele')?alt(b,1.8,'e.yum','e.yum2'):m(e,.3,2)?alt(e,2.4,'e.up','e.up2'):m(f,2.4,5)?alt(f,1.6,'e.yum','e.yum2'):f>=5?'e.flap':0});
  A.item('keeper',{id:m(k,.2,1.9)?alt(k,2,'k.pat','k.pat2'):m(f,.6,4.6)?alt(f,2,'k.pat','k.pat2'):f>=4.6?'k.nod':0});
  A.item('banana',{id:m(b,.2,1.4)?alt(b,4,'ban.b','ban.a'):0,dy:-hopA(b,.2,1.2,2,30)});
  A.item('chong',{id:m(h,.2,1.9)?alt(h,3,'c.clap','c.clap2'):m(f,.3,2.6)?'c.look':m(f,2.6,5)?alt(f,2,'c.pointL','c.pointL2'):f>=5?'c.joy':0,dy:-hopA(f,2.6,3.6,2,24)});
  drops(A,780+50,WL,f,.8,2,6,70,50);drops(A,1330,WL,f,.8,2,6,60,50);
  if(f>=2.6)sparks(A,996,822,f,2.6,4.6,80);
  word(A,'船浮起來了！',1040,560,hump(1.4,1.7,3,3.6,f),50,...blue);word(A,'紅線跑上來了！',1040,560,hump(3.8,4.1,5.8,6.4,f),50,...red);}},
// 9 搬石頭
{bg:'bg.9',FT:7,sk:TU(676,998,.44),
 st:{pile:{img:'pile',x:734,y:990,s:.56,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',220);}},
  chong:{img:'c.std',x:836,y:999,s:.52,ts:1.1,T:2.4,go:()=>{lst([.3,1],'hey',480);}},
  carry:{img:'carry.a',x:1140,y:998,s:.6,T:2.6,go:()=>{lst([.3,.9,1.5],'heave');}},
  porter:{img:'po.a',x:1298,y:994,s:.58,T:2.4,go:()=>{later_(.4,'heave');}}},
 fgo:()=>{lst([1,2.2,3.4],'wood',180);lst([1.1,2.3,3.5],'water');later_(4.4,'creak');later_(6,'win');},
 draw(A){const p=A.e('pile'),h=A.e('chong'),c=A.e('carry'),po=A.e('porter'),f=A.f;
  cloud(A,'c1',730,260,.7);cloud(A,'c2',1270,330,.55);bird(A,'b1',1340,596,.4);bfly(A,'bf',740,560,.5);A.seek();
  const n=f<0?0:f>=4.4?3:f>=3.4?3:f>=2.2?2:f>=1.1?1:0,sink=f>0?ss(1,1.4,f)*.34+ss(2.2,2.6,f)*.33+ss(3.4,3.8,f)*.33:0,by=lerp(LIGHT,MID,sink);
  boatB(A,1050,by);
  [[-160,-22,52,0],[-60,-18,56,1],[46,-20,50,2]].slice(0,n).forEach(([x,y],i)=>A.put(['stone.big','stone.big','stone.big'][i],1050+x*BS,by+(y+34)*BS,.62*BS));
  boatF(A,1050,by);mkOn(A,by);riverF(A);dock(A);
  A.item('pile',{id:m(p,.3,.6)||m(p,.9,1.2)?'pile.hop':0});
  A.item('chong',{id:m(h,.2,1.9)?alt(h,2.6,'c.call','c.call2'):m(f,.2,4.6)?alt(f,2,'c.call','c.call2'):f>=4.6?'c.joy':0});
  const moving=m(c,.2,2.2)||m(f,.4,4.4),ct=c>=0?c:f;
  A.item('carry',{id:moving?alt(ct,3,'carry.b','carry.a'):0,dx:moving?Math.sin(ct*2.4)*14*hump(.2,.6,c>=0?1.8:4,c>=0?2.2:4.4,ct):0,dy:moving?-Math.abs(Math.sin(ct*9.4))*5:0});
  A.item('porter',{id:m(po,.2,1.9)?alt(po,2.2,'po.b','po.a'):m(f,.3,4.4)?alt(f,1.8,'po.b','po.a'):0});
  // 石頭從石頭堆飛上船
  [[0,-160],[1,-60],[2,46]].forEach(([i,x])=>{const a=.3+i*1.15,u=f>0?clamp((f-a)/.8):0;if(u>0&&u<1&&f<a+.8){const tx=1050+x*BS,ty=by+12*BS;A.put('stone.big',lerp(755,tx,u),lerp(930,ty,u)-Math.sin(u*Math.PI)*300,.62*BS,u*300);}});
  drops(A,860,WL,f,1.1,1.8,5,60,70);drops(A,1240,WL,f,2.25,2.95,5,60,70);drops(A,860,WL,f,3.4,4.1,5,60,70);
  word(A,'嘿咻！嘿咻！',1000,420,hump(.6,.9,3,3.6,f),54,...gold);word(A,'船又沉下去了',1000,420,hump(4.4,4.7,6.2,6.8,f),50,...blue);}},
// 10 碰到紅線了
{bg:'bg.10',FT:6.4,sk:TU(676,998,.44),
 st:{stone:{img:'stone.big',x:1058,y:668,s:.78,T:2.4,go:()=>{later_(.6,'wood',120);later_(.7,'water');}},
  chong:{img:'c.std',x:1290,y:990,s:.54,T:2.4,go:()=>{later_(.3,'hey',520);}},
  painter:{img:'p.std',x:846,y:996,s:.6,T:2.4,go:()=>{later_(.5,'blip');}},
  duck:{img:'duck',x:1150,y:944,s:.66,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{later_(.5,'creak');later_(1.4,'water');later_(2.4,'bell');later_(2.7,'bell');later_(3.4,'laugh');later_(5.4,'win');},
 draw(A){const s=A.e('stone'),h=A.e('chong'),p=A.e('painter'),d=A.e('duck'),f=A.f;
  cloud(A,'c1',720,240,.7);cloud(A,'c2',1280,320,.6);bird(A,'b1',1340,596,.4);A.seek();
  const sink=f>0?ss(.5,2.4,f):0,by=lerp(MID+8,LOADED,sink),dyB=by-(MID+8);
  boatB(A,1050,by);A.put('bp.2',1050,by,BS);
  A.item('stone',{id:0,dy:dyB-44*arc(.1,.7,s)});
  boatF(A,1050,by);mkOn(A,by,f>=2.4&&Math.floor(A.t*3)%2&&f<5?'mark.glow':'mark');riverF(A);dock(A);fsh(A,'f1',1032,934,0.4);
  A.item('painter',{id:m(p,.2,1.9)?alt(p,1.6,'p.bend','p.bend2'):m(f,.3,2.4)?'p.bend':f>=2.4?'p.bend2':0});
  A.item('chong',{id:m(h,.2,1.9)?'c.stop':m(f,2.4,4)?'c.stop':f>=4?'c.joy':0,dy:-hopA(h,.2,.9,1,26)-hopA(f,4,5,2,26)});
  A.item('duck',{id:m(d,.2,1.9)?alt(d,3,'duck.f','duck'):m(f,3,4.6)?alt(f,3,'duck.f','duck'):0,dy:Math.sin(A.t*2)*3-hopA(d,.2,1,1,30)});
  drops(A,780+50,WL,f,1,2,6,70,50);drops(A,1330,WL,f,1,2,6,60,50);
  if(f>=2.4)sparks(A,996,868,f,2.4,4.6,90);
  word(A,'停！',1000,380,hump(2.4,2.7,3.8,4.4,f),66,...red);word(A,'剛剛好！',1000,380,hump(4.4,4.7,5.8,6.4,f),56,...gold);}},
// 11 一顆一顆秤
{bg:'bg.11',FT:6.8,sk:TU(674,1002,.46),
 st:{scale2:{img:'hs.a',x:1000,y:952,s:.94,T:2.4,go:()=>{lst([.3,.9],'clank');}},
  porter:{img:'po.a',x:778,y:994,s:.62,T:2.4,go:()=>{later_(.6,'heave');later_(1.2,'clank');}},
  off2:{img:'o2.std',x:1180,y:996,s:.62,T:2.4,go:()=>{lst([.3,.6,1.1,1.4],'blip');}},
  chong:{img:'c.std',x:1306,y:996,s:.52,ts:1.1,T:2.4,go:()=>{lst([.4,.9,1.4],'note',660);}}},
 fgo:()=>{later_(.8,'clank');later_(1.1,'note',523);later_(2.2,'clank');later_(2.5,'note',659);later_(3.6,'clank');later_(3.9,'note',784);later_(5.8,'win');},
 draw(A){const s=A.e('scale2'),po=A.e('porter'),o=A.e('off2'),h=A.e('chong'),f=A.f;
  cloud(A,'c1',720,190,.7);cloud(A,'c2',1290,170,.6);bfly(A,'bf',880,440,.5);bird(A,'b1',1000,526,.45);A.seek();
  const cyc=f>0&&f<4.6?(f%1.4)/1.4:-1,loaded=(m(po,1,2.2)&&A.on('porter'))||(cyc>=.55&&A.on('porter'))||f>=4.6;
  A.item('scale2',{id:A.on('scale2')&&loaded?(cyc>=.55&&cyc<.75||m(po,1,1.4)?'hs.c':'hs.d'):m(s,.2,1.9)?alt(s,3,'hs.b','hs.a'):0});
  // 秤子還沒貼好時，石頭先放著不畫
  A.item('porter',{id:m(po,.2,.7)?'po.a':m(po,.7,1)?'po.put':m(po,1,2)?'po.empty':cyc>=0?(cyc<.3?'po.a':cyc<.55?'po.put':'po.empty'):f>=4.6?'po.empty':0});
  A.item('off2',{id:m(o,.2,2)?alt(o,2.4,'o2.write','o2.write2'):m(f,.6,4.6)?alt(f,2,'o2.write','o2.write2'):f>=4.6?'o2.nod':0});
  A.item('chong',{id:m(h,.2,2)?alt(h,2.4,'c.count','c.count2'):m(f,.3,4.8)?alt(f,1.6,'c.count','c.count2'):f>=4.8?'c.joy':0});
  if(f>=.8)[[1.1,'一'],[2.5,'二'],[3.9,'三']].forEach(([t,w],i)=>word(A,w,930+i*78,470,hump(t,t+.3,5,5.6,f),54,...gold));
  word(A,'全部加起來！',1000,370,hump(5,5.3,6.2,6.8,f),56,...red);}},
// 12 知道了
{bg:'bg.12',FT:6.8,sk:TU(674,1002,.46),
 st:{ele:{img:'e.std',x:1036,y:886,s:1.08,T:2.6,go:()=>{later_(.4,'blow');later_(1,'water');}},
  cao:{img:'cc.std',x:758,y:988,s:.7,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',520);}},
  chong:{img:'c.std',x:962,y:996,s:.58,T:2.4,go:()=>{later_(.2,'hop');later_(.6,'laugh');}},
  off1:{img:'o1.std',x:1264,y:992,s:.66,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',480);}}},
 fgo:()=>{later_(.3,'blow');lst([.8,1.4,2],'water');later_(1.2,'laugh');later_(2.6,'bell');later_(3,'bell');later_(5.6,'win');},
 draw(A){const e=A.e('ele'),c=A.e('cao'),h=A.e('chong'),o=A.e('off1'),f=A.f;
  cloud(A,'c1',720,150,.7);lamp(A,'l1',700,420,.75);lamp(A,'l2',1300,420,.75);flag(A,'fg',1150,200);A.hit('bunt',800,330,400,70,'rattle','彩旗飄呀飄。');A.seek();
  const k=A.wob('bunt');if(k)sparks(A,1000,372,A.t%3,0,3,150);
  A.item('ele',{id:m(e,.3,2.1)?alt(e,2.4,'e.up','e.up2'):m(f,.3,5)?alt(f,1.4,'e.up','e.up2'):f>=5?'e.up':0});
  drops(A,1036+128*1.08,886-250*1.08,e,.6,2,9,120,110);drops(A,1036+128*1.08,886-250*1.08,f,.8,4,9,140,130);
  A.item('cao',{id:m(c,.2,1.9)?alt(c,3,'cc.clap','cc.clap2'):m(f,.3,4.8)?alt(f,2,'cc.clap','cc.clap2'):f>=4.8?'cc.joy':0});
  A.item('chong',{id:m(h,.2,1.9)?'c.joy':m(f,.3,4.8)?alt(f,1.4,'c.joy','c.wave'):f>=4.8?'c.joy':0,dy:-hopA(h,.2,1.4,2,36)-hopA(f,.6,4,5,30)});
  A.item('off1',{id:m(o,.2,1.9)?alt(o,3,'o1.clap','o1.clap2'):m(f,.5,4.8)?alt(f,2,'o1.clap','o1.clap2'):f>=4.8?'o1.joy':0});
  if(f>=1)confetti(A,f,1,6.6);if(f>=2.6)hearts(A,962,720,f,2.6,4.8);
  word(A,'曹沖好聰明！',1000,300,hump(2.4,2.7,5.6,6.4,f),56,...gold);}}
]});}

START();
