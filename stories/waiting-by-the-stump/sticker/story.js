// 《守株待兔》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、rabbit.js、props.js、things.js、critters.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子（結尾留下的改變除外，重貼才還原）
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(Math.max(0,e)*sp)%2?y:x;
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
const bird=(A,n,x,y,s=.55)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const cloud=(A,n,x,y,s=.7)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const bfly=(A,n,x,y,s=.55)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*16,y+Math.sin(A.t*1.9+x)*12,s,{id2:'bfly.b',hop:50,fx:['note']});
const twinkle=(A,n,x,y)=>{const k=A.wob(n),c=A.c;if(!thumb){const r=22+Math.abs(k)*26+Math.sin(A.t*2+x)*3;c.save();c.fillStyle='#fff4b8';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+(k||0),q=i%2?r*.3:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();c.restore();}A.hit(n,x-40,y-40,80,80,'bell');};
const SN=(x,y,s=.55)=>({img:'snail',hap:'snail.w',x,y,s});
const rain=(A,x,y,t,a,b,w=150,h=520)=>{if(t<a||t>b||thumb)return;for(let i=0;i<14;i++){const k=((t-a)*1.5+i*.171)%1;fade(A,hump(a,a+.2,b-.3,b,t),()=>A.put('drop',x-w/2+(i*67)%w,y+k*h,1.1));}};
const seeds=(A,x0,y0,t,a,b,dir=1)=>{if(t<a||t>b||thumb)return;for(let i=0;i<10;i++){const k=((t-a)*1.1+i/10)%1,tx=x0+dir*(20+(i*47)%150),ty=900+(i*29)%80;fade(A,hump(a,a+.15,b-.2,b,t),()=>A.put('seed',lerp(x0,tx,k),lerp(y0,ty,k*k)-Math.sin(k*Math.PI)*90,1,k*200));}};
const sprout=(A,x,y,s,k)=>{if(k>.01)A.put('sp.s',x,y,s*(.3+.7*ss(0,1,k)));};
const orbit=(A,x,y,t,a,b,rx=70,s=.8)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const g=t*4+i*2.094;fade(A,hump(a,a+.2,b-.25,b,t),()=>A.put('star',x+Math.cos(g)*rx,y+Math.sin(g)*rx*.28,s*(.85+Math.sin(g)*.15),g*30));}};
const steam=(A,x,y,q)=>{if(thumb)return;const c=A.c;c.save();c.strokeStyle='#fffaf0';c.lineWidth=7;c.lineCap='round';for(let i=0;i<3;i++){const px=x+i*24,p=(A.t*.7+i*.33)%1;c.globalAlpha=Math.sin(p*Math.PI)*q;c.beginPath();c.moveTo(px,y-p*40);c.quadraticCurveTo(px+11,y-18-p*40,px,y-36-p*40);c.stroke();}c.restore();};
const rb=(t,sp=3)=>alt(t,sp,'r.run','r.run2');
BOOK({side:'#8aa58a',tray:'#9cc8d8',pages:[
// 1 春天種田
{bg:'bg.1',FT:5.6,sk:SN(1318,1004),
 st:{farmer:{img:'f.hoe',x:848,y:994,s:.66,T:2.6,go:()=>{lst([.4,1.2],'wood',200);}},
  bucket:{img:'bucket',x:716,y:988,s:.74,ts:1.2,T:2.4,go:()=>{later_(.4,'water');}},
  sp:{img:'sp.s',x:1205,y:978,s:.8,ts:1.15,T:2.4,go:()=>{later_(.3,'blip');later_(.9,'blip');}},
  bird:{img:'sparrow',x:1042,y:998,s:.66,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.3,1,1.7],'wood',220);[2.2,2.7,3.2,3.7].forEach((t,i)=>later_(t,'note',440+i*90));later_(4.6,'win');},
 draw(A){const d=A.e('farmer'),k=A.e('bucket'),p=A.e('sp'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,170);cloud(A,'c2',1090,310,.55);bfly(A,'bf',960,470);A.seek();
  if(f>0)[[712,838,.42,1.8],[850,828,.4,2.2],[955,842,.44,2.6],[1170,836,.4,3],[1310,848,.46,3.4]].forEach(([x,y,s,t])=>sprout(A,x,y,s,(f-t)/.6));
  A.item('bucket',{dy:-hopA(k,.2,1.4,2,30),r:-9*hump(.2,.6,1.2,1.7,k)});
  if(A.on('bucket'))drops(A,745,890,k,.4,1.8,7,70,80,1.2);
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,2.2,'f.hoe2','f.hoe'):m(f,.3,2.2)?alt(f,2.4,'f.hoe2','f.hoe'):0});
  A.item('sp',{r:wig(p,.2,2,5,9),k:1+.1*arc(.3,1.4,p)+.1*arc(1.6,2.4,f)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,4,'sparrow.f','sparrow'):m(f,2.4,4)?alt(f,4,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,40)-hopA(f,2.4,3.8,3,28)});
  seeds(A,930,850,f,.5,2.6);
  word(A,'嘿咻嘿咻！',985,400,hump(.5,.8,3,3.6,f),54,...gold);}},
// 2 兔子跑來
{bg:'bg.2',FT:6,sk:SN(712,1002),
 st:{rabbit:{img:'r.run',x:826,y:988,s:.66,T:2.4,go:()=>{lst([.2,.5,.8,1.1],'wood',440);}},
  farmer:{img:'f.wipe',x:1262,y:994,s:.62,T:2.4,go:()=>{later_(.3,'puff');}},
  bfly:{img:'bfly',x:992,y:770,s:.7,ts:1.3,T:2.4,go:()=>{lst([.3,1],'note',520);}},
  frog:{img:'frog',x:1152,y:998,s:.6,ts:1.35,T:2.4,go:()=>{lst([.3,1],'quack');}}},
 fgo:()=>{lst([.4,.7,1,1.3,1.6,1.9,2.2,2.5,2.8],'wood',460);later_(3.6,'hey',520);later_(4.8,'win');},
 draw(A){const r=A.e('rabbit'),d=A.e('farmer'),b=A.e('bfly'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',760,230,.6);bird(A,'b1',1080,320);A.seek();
  A.item('farmer',{id:m(d,.2,2.1)?alt(d,2.4,'f.wipe2','f.wipe'):m(f,2.8,6)?'f.wipe2':0});
  A.item('frog',{id:m(g,.2,1.9)?alt(g,2.6,'frog.p','frog'):m(f,3.2,4.6)?alt(f,2.6,'frog.p','frog'):0,dy:-hopA(g,.2,1,1,44)});
  const go=m(f,.3,3)?ss(.3,3,f)*108:f>=3?108:0;
  A.item('bfly',{id:m(b,.2,2.1)||m(f,.3,3)?alt(Math.max(b,f),6,'bfly.b','bfly'):0,dx:(m(b,.2,2.2)?Math.sin((b-.2)*3.14)*60:0)+go*1.25,dy:(m(b,.2,2.2)?-Math.abs(Math.sin((b-.2)*3.14))*70:0)+Math.sin(go*.08)*26});
  A.item('rabbit',{id:m(r,.2,2.1)?rb(r,5):m(f,.3,3)?rb(f,6):f>=3?'r.run':0,dx:go,dy:-hopA(r,.2,2,4,28)-hopA(f,.3,3,7,40)});
  if(m(f,.4,3.4)||m(r,.3,2))for(let i=0;i<3;i++)fade(A,.8*Math.max(hump(.4,.8,2.8,3.4,f),hump(.3,.6,1.6,2,r)),()=>A.put('dust',756+go-i*26,976-i*4,1-i*.2));
  word(A,'衝呀衝！',1000,480,hump(.5,.8,2.4,2.8,f),56,...red);word(A,'看路呀！',1000,480,hump(3.4,3.7,5.4,6,f),56,...blue);}},
// 3 咚
{bg:'bg.3',FT:6,sk:SN(1155,1004),
 st:{rabbit:{img:'r.dizzy',x:962,y:990,s:.68,T:2.6,go:()=>{later_(.3,'blip');later_(1,'blip');}},
  farmer:{img:'f.oh',x:786,y:994,s:.64,T:2.4,go:()=>{later_(.3,'hey',300);}},
  bird:{img:'sparrow',x:1262,y:994,s:.66,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}},
  sun:{img:'sun.o',x:1246,y:306,s:.84,ts:1.3,T:2.6,go:()=>{lst([.3,.9,1.5],'bell');}}},
 fgo:()=>{later_(.4,'dong');lst([1.4,1.9,2.4,2.9,3.4],'bell');later_(5,'win');},
 draw(A){const r=A.e('rabbit'),d=A.e('farmer'),b=A.e('bird'),s=A.e('sun'),f=A.f;
  cloud(A,'c1',750,180);cloud(A,'c2',1030,310,.55);bfly(A,'bf',930,460);A.seek();
  A.put('sunr',1246,306,.84,(s>=0?ss(.2,2.2,s):0)*360);
  A.item('sun',{id:m(s,.2,2)?'sun':0});
  A.item('farmer',{id:m(d,.2,2)?alt(d,2,'f.oh2','f.oh'):m(f,.2,1.6)?'f.oh':m(f,1.6,6)?'f.oh2':0,dy:-hopA(d,.2,.9,1,34)-hopA(f,.3,1,1,44)});
  A.item('rabbit',{id:m(r,.2,2.2)?alt(r,2,'r.dizzy2','r.dizzy'):m(f,.3,5)?alt(f,1.6,'r.dizzy2','r.dizzy'):0,r:wig(r,.2,2.2,4,6)+wig(f,.3,1.4,7,18)});
  orbit(A,962,800,r,.2,2.3,82);orbit(A,962,800,f,.5,6,90,.95);
  A.item('bird',{id:m(b,.2,1.9)?alt(b,5,'sparrow.f','sparrow'):m(f,.3,2)?alt(f,5,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,1,80)-hopA(f,.3,1.6,1,90)});
  word(A,'咚！',962,660,hump(.3,.5,1.5,2,f),90,...red);word(A,'頭暈暈～',962,660,hump(2.4,2.7,5.2,5.8,f),52,...blue);}},
// 4 撿到兔子
{bg:'bg.4',FT:6,sk:SN(1142,1005),
 st:{farmer:{img:'f.hold',x:868,y:996,s:.68,T:2.4,go:()=>{later_(.4,'note',440);later_(1,'note',523);}},
  basket:{img:'basket',x:1240,y:992,s:.72,T:2.4,go:()=>{later_(.3,'wood',300);}},
  dog:{img:'dog',x:712,y:990,s:.6,ts:1.25,T:2.4,go:()=>{lst([.3,.8],'hey',600);}},
  hoe:{img:'hoe.lie',x:1028,y:1003,s:.64,ts:1.4,T:2.4,go:()=>{later_(.3,'clank');}}},
 fgo:()=>{later_(.4,'hey',560);later_(1,'laugh');[1.6,2.1,2.6].forEach((t,i)=>later_(t,'note',523+i*110));later_(5,'win');},
 draw(A){const d=A.e('farmer'),b=A.e('basket'),g=A.e('dog'),h=A.e('hoe'),f=A.f;
  cloud(A,'c1',760,200,.65);bird(A,'b1',1120,330);bfly(A,'bf',980,470);A.seek();
  A.item('basket',{dy:-hopA(b,.2,1.4,2,40),r:wig(b,.2,1.6,4,9)});
  A.item('dog',{id:m(g,.2,2)?alt(g,3,'dog.b','dog'):m(f,.5,4)?alt(f,3,'dog.b','dog'):0,dy:-hopA(g,.2,1.2,2,30)-hopA(f,1,3.4,4,30)});
  A.item('hoe',{id:m(h,.3,1.6)?'hoe.up':0,dy:-hopA(h,.3,1.6,1,26)});
  A.item('farmer',{id:m(d,.2,2.1)?alt(d,1.8,'f.hold2','f.hold'):m(f,.3,4.4)?alt(f,1.8,'f.hold2','f.hold'):0,dy:-hopA(f,1.2,3.8,3,34),r:wig(d,.2,2,2.5,5)});
  hearts(A,880,680,f,1.2,4.6);
  word(A,'有兔子了！',1010,440,hump(1.2,1.5,4.6,5.4,f),58,...red);}},
// 5 兔子回家
{bg:'bg.5',FT:6.4,sk:SN(1150,1005),
 st:{rabbit:{img:'r.rub',x:922,y:992,s:.62,T:2.6,go:()=>{later_(.4,'squeak');}},
  mom:{img:'m.stand',x:1246,y:986,s:.76,T:2.4,go:()=>{lst([.3,.9],'hey',520);}},
  farmer:{img:'f.oh2',x:744,y:996,s:.6,T:2.4,go:()=>{later_(.3,'hey',260);}},
  flower:{img:'flower',x:1064,y:996,s:.6,ts:1.3,T:2.4,go:()=>{lst([.3,.8,1.3],'note',600);}}},
 fgo:()=>{later_(.4,'squeak');lst([1.6,2.2,2.8],'wood',460);later_(3.6,'laugh');later_(5.2,'win');},
 draw(A){const r=A.e('rabbit'),mm=A.e('mom'),d=A.e('farmer'),w=A.e('flower'),f=A.f;
  twinkle(A,'st1',1010,170);twinkle(A,'st2',800,300);bfly(A,'bf',1080,470);A.seek();
  A.item('flower',{id:m(w,.2,2)?alt(w,3,'flower2','flower'):0,r:wig(w,.2,2,4,8)});
  A.item('mom',{id:m(mm,.2,2)?alt(mm,3,'m.wave2','m.wave'):m(f,.6,3.4)?alt(f,3,'m.wave2','m.wave'):f>=3.4?'m.open':0,dy:-hopA(mm,.2,1.2,2,34)});
  A.item('farmer',{id:m(d,.2,2)?alt(d,1.8,'f.oh','f.oh2'):m(f,.3,3.6)?'f.oh':f>=3.6?'f.wave':0});
  const go=f>0?ss(1.5,3.4,f)*172:0;
  A.item('rabbit',{id:m(r,.2,2.2)?alt(r,2.4,'r.rub2','r.rub'):m(f,.3,1.5)?alt(f,3,'r.rub2','r.rub'):m(f,1.5,3.4)?rb(f,5):f>=3.4?'r.joy':0,dx:go,dy:-hopA(f,1.5,3.4,3,90)});
  if(f>=3.4)hearts(A,1160,720,f,3.4,6);
  word(A,'我要回家啦！',1000,600,hump(1.2,1.5,3.6,4.2,f),52,...gold);word(A,'掰掰！',1000,520,hump(4.3,4.6,5.8,6.4,f),56,...red);}},
// 6 坐著等
{bg:'bg.6',FT:6,sk:SN(1178,1006),
 st:{farmer:{img:'f.sit',x:908,y:996,s:.68,T:2.6,go:()=>{lst([.3,.7],'wood',240);later_(1.2,'note',392);}},
  hoe:{img:'hoe.lie',x:734,y:1002,s:.6,ts:1.4,T:2.4,go:()=>{later_(.3,'clank');}},
  lunch:{img:'lunch',x:1262,y:994,s:.64,ts:1.25,T:2.4,go:()=>{later_(.3,'yum');}},
  bird:{img:'sparrow',x:1090,y:854,s:.62,ts:1.4,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{later_(.6,'note',392);later_(1.4,'note',440);later_(2.2,'note',392);later_(3.6,'owl');later_(5,'win');},
 draw(A){const d=A.e('farmer'),h=A.e('hoe'),l=A.e('lunch'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,180);cloud(A,'c2',1100,320,.55);bfly(A,'bf',940,440);A.seek();
  A.item('hoe',{id:m(h,.3,1.6)?'hoe.up':0,dy:-hopA(h,.3,1.6,1,26)});
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,2,'f.sit2','f.sit'):m(f,.3,3)?alt(f,1.5,'f.pray','f.sit'):m(f,3,6)?'f.eat':f>=6?'f.sit':0});
  A.item('lunch',{id:m(l,.2,1.8)?'lunch2':0,dy:-hopA(l,.2,1,1,16)});
  A.item('bird',{id:m(b,.2,2)?alt(b,4,'sparrow.f','sparrow'):m(f,1,4)?alt(f,3,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,44)-hopA(f,1.4,3.4,2,34)});
  word(A,'坐著等就好！',1000,500,hump(.8,1.1,4.6,5.4,f),56,...gold);}},
// 7 等呀等
{bg:'bg.7',FT:6.4,sk:SN(1070,1008),
 st:{farmer:{img:'f.look',x:904,y:996,s:.68,T:2.6,go:()=>{later_(.4,'hey',240);later_(1.4,'hey',200);}},
  sun:{img:'sun.o',x:1244,y:308,s:.95,T:2.6,go:()=>{lst([.3,.9,1.5],'bell');}},
  turtle:{img:'turtle',x:1242,y:996,s:.82,ts:1.3,T:3,go:()=>{lst([.4,1.2,2],'blip');}},
  pot:{img:'pot',x:722,y:994,s:.64,ts:1.25,T:2.4,go:()=>{lst([.3,.8],'clank');}}},
 fgo:()=>{later_(.6,'hey',520);later_(2,'hey',520);later_(3.6,'owl');later_(5.4,'win');},
 draw(A){const d=A.e('farmer'),s=A.e('sun'),t=A.e('turtle'),p=A.e('pot'),f=A.f;
  cloud(A,'c1',750,200,.55);bird(A,'b1',980,330);bfly(A,'bf',900,480);A.seek();
  A.put('sunr',1244,308,.95,(s>=0?ss(.2,2.2,s):0)*360+(f>0?ss(.3,5,f)*360:0));
  A.item('sun',{id:m(s,.2,2)?'sun':0});
  A.item('pot',{id:m(p,.3,1.8)?'pot2':0,r:wig(p,.2,1.8,3,14)});
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,1.5,'f.look2','f.look'):m(f,.3,2.8)?alt(f,1.4,'f.call','f.look'):m(f,2.8,4.6)?'f.look2':m(f,4.6,6.4)?'f.sit':f>=6.4?'f.sit':0});
  A.item('turtle',{id:m(t,.2,2.6)?alt(t,2,'turtle.w','turtle'):m(f,2,5)?alt(f,2,'turtle.w','turtle'):0,dx:(m(t,.2,2.8)?-60*hump(.2,1.6,1.9,2.8,t):0)-70*hump(2,3.4,4,5.2,f)});
  if(m(f,3.4,5.6))for(let i=0;i<3;i++){const k=((f-3.4)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(3.4,3.7,5.2,5.6,f),()=>A.put('puff',720+k*420,620+i*70,.8));}
  word(A,'兔子兔子，快點來！',1000,460,hump(.5,.8,3,3.4,f),48,...red);word(A,'呼～只有風',1000,460,hump(3.8,4.1,5.8,6.4,f),48,...blue);}},
// 8 下雨也等
{bg:'bg.8',FT:6.4,sk:SN(1108,1006),
 st:{farmer:{img:'f.leaf',x:914,y:996,s:.68,T:2.6,go:()=>{later_(.3,'puff');later_(1.2,'puff');}},
  rain:{img:'rc',x:1228,y:300,s:.96,T:2.6,go:()=>{lst([.3,.8,1.3],'dip');}},
  frog:{img:'frog',x:1240,y:995,s:.72,ts:1.3,T:2.4,go:()=>{lst([.3,1],'quack');}},
  puddle:{img:'puddle',x:742,y:1002,s:.66,ts:1.25,T:2.4,go:()=>{lst([.3,1],'water');}}},
 fgo:()=>{lst([.3,.9,1.5,2.1],'dip');later_(2.8,'hey',240);later_(3.4,'dong');later_(5.4,'win');},
 draw(A){const d=A.e('farmer'),r=A.e('rain'),g=A.e('frog'),p=A.e('puddle'),f=A.f;
  cloud(A,'c1',780,200,.7);cloud(A,'c2',1030,440,.6);A.seek();
  A.item('puddle',{id:m(p,.3,2)?alt(p,2.4,'puddle2','puddle'):m(f,.4,3)?alt(f,2.4,'puddle2','puddle'):0});
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,1.8,'f.leaf2','f.leaf'):m(f,.3,3)?alt(f,1.4,'f.leaf2','f.leaf'):m(f,3.2,4.6)?'f.sneeze':0,dy:-hopA(f,3.3,3.9,1,20)});
  A.item('frog',{id:m(g,.2,1.9)?alt(g,2.6,'frog.p','frog'):m(f,1,3)?alt(f,2.6,'frog.p','frog'):0,dy:-hopA(g,.2,1,1,44)-hopA(f,1.2,2.6,2,40)});
  A.item('rain',{id:m(r,.2,2.2)||m(f,.3,4)?'rc.r':0,r:wig(r,.2,1.8,4,8),dy:-hopA(r,.2,1.2,2,20)});
  if(A.on('rain')){rain(A,1228,360,r,.3,2.2,130,420);rain(A,1228,360,f,.3,3.2,130,460);rain(A,980,120,f,.6,3.4,640,520);}
  word(A,'哈啾！',1060,560,hump(3.3,3.6,4.8,5.4,f),64,...blue);}},
// 9 長滿野草
{bg:'bg.9',FT:6.6,sk:SN(1068,1008),
 st:{weed:{img:'weed',x:752,y:998,s:.76,T:2.6,go:()=>{lst([.3,.8,1.3],'creak');}},
  farmer:{img:'f.sleep',x:934,y:996,s:.68,T:2.6,go:()=>{later_(.4,'owl');}},
  hopper:{img:'hopper',x:1166,y:996,s:.62,ts:1.35,T:2.4,go:()=>{lst([.3,1.1],'squeak');}},
  scare:{img:'scare',x:1286,y:998,s:.66,T:2.4,go:()=>{lst([.3,.9],'wood',180);}}},
 fgo:()=>{[.4,.9,1.4,1.9,2.4,2.9,3.4].forEach((t,i)=>later_(t,'blip'));later_(4,'hey',700);later_(5.6,'win');},
 draw(A){const w=A.e('weed'),d=A.e('farmer'),h=A.e('hopper'),s=A.e('scare'),f=A.f;
  cloud(A,'c1',770,190,.65);cloud(A,'c2',1100,320,.55);bfly(A,'bf',980,450);A.seek();
  if(f>0)[[860,858,.34,.3],[1010,850,.4,.8],[700,868,.38,1.3],[1180,852,.36,1.8],[1330,866,.4,2.3],[1090,868,.3,2.8],[930,880,.3,3.2]].forEach(([x,y,sc,t])=>{const k=(f-t)/.6;if(k>0)A.put('weed',x,y,sc*(.3+.7*ss(0,1,k)));});
  A.item('weed',{id:m(w,.2,2.2)?alt(w,3,'weed2','weed'):0,r:wig(w,.2,2.2,4,5),k:1+.12*arc(.4,1.8,w)+.14*(f>0?ss(.3,1.6,f):0)});
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,1.3,'f.sleep2','f.sleep'):m(f,.3,3.9)?alt(f,1.2,'f.sleep2','f.sleep'):m(f,3.9,6.6)?'f.wake':f>=6.6?'f.wake':0,dy:-hopA(f,3.9,4.7,1,30)});
  if(m(d,.3,2.4)||m(f,.3,3.9)){const t=Math.max(d,f);for(let i=0;i<3;i++){const k=((t*.7+i/3)%1);fade(A,Math.sin(k*Math.PI),()=>A.put('puff',985+k*70,745-k*130,.35+k*.35));}}
  A.item('hopper',{id:m(h,.2,2)?alt(h,2.4,'hopper.j','hopper'):m(f,1,4)?alt(f,2,'hopper.j','hopper'):0,dy:-hopA(h,.2,1.8,2,90)-hopA(f,1,3.6,3,70)});
  A.item('scare',{id:m(s,.2,2.2)?alt(s,2,'scare2','scare'):m(f,2,4.4)?alt(f,2,'scare2','scare'):0});
  word(A,'呼嚕呼嚕',990,620,hump(.6,.9,3.2,3.7,f),48,...blue);word(A,'我的田呢？',1000,460,hump(4.2,4.5,6,6.6,f),60,...red);}},
// 10 兔子路過
{bg:'bg.10',FT:6.6,sk:SN(786,1008),
 st:{rabbit:{img:'r.sit',x:866,y:992,s:.6,T:2.4,go:()=>{later_(.3,'wood',460);later_(1,'squeak');}},
  mom:{img:'m.stand',x:722,y:994,s:.72,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',520);}},
  farmer:{img:'f.real',x:1256,y:996,s:.62,T:2.4,go:()=>{later_(.3,'hey',240);}},
  wilt:{img:'sp.w',x:1130,y:1003,s:.52,ts:1.3,T:2.4,go:()=>{later_(.4,'dip');}}},
 fgo:()=>{later_(.4,'wood',460);later_(1.4,'squeak');later_(2.6,'wood',420);later_(3.8,'hey',220);later_(5.6,'win');},
 draw(A){const r=A.e('rabbit'),mm=A.e('mom'),d=A.e('farmer'),w=A.e('wilt'),f=A.f;
  cloud(A,'c1',750,210,.65);bird(A,'b1',1050,300);bfly(A,'bf',930,470);A.seek();
  A.item('wilt',{id:m(w,.3,2)?alt(w,2.4,'sp.w2','sp.w'):0});
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,1.8,'f.real2','f.real'):m(f,.3,3.6)?'f.real':f>=3.6?'f.real2':0});
  A.item('mom',{id:m(mm,.2,2)?alt(mm,3,'m.wave2','m.wave'):m(f,.3,5)?alt(f,2,'m.wave2','m.wave'):0,dy:-hopA(mm,.2,1,1,30)});
  const hop=hump(.5,1.6,2.4,3.5,f),over=m(f,.5,1.6)||m(f,2.4,3.5);
  A.item('rabbit',{id:m(r,.2,1.7)?'r.run':over?'r.run':m(f,1.6,2.4)?'r.joy':m(f,3.5,6)?'r.wave':0,dx:150*hop,dy:-hopA(r,.2,1.5,1,130)-200*Math.sin(Math.PI*clamp(hop))*(over?1:0)-190*hump(1.2,1.6,2.4,2.8,f)});
  word(A,'我會看路啦！',900,520,hump(1.4,1.7,3.6,4.1,f),52,...gold);word(A,'哎呀，我的田！',1060,460,hump(4.2,4.5,6,6.6,f),54,...red);}},
// 11 重新種
{bg:'bg.11',FT:6.8,sk:SN(1198,1008),
 st:{farmer:{img:'f.weed',x:884,y:996,s:.66,T:2.6,go:()=>{later_(.4,'heave');later_(1.2,'pop');}},
  rabbit:{img:'r.sit',x:722,y:994,s:.62,ts:1.15,T:2.4,go:()=>{lst([.3,1],'squeak');}},
  sp:{img:'sp.s',x:1100,y:996,s:.7,ts:1.2,T:2.4,go:()=>{later_(.3,'blip');later_(.9,'blip');}},
  bucket:{img:'bucket',x:1284,y:992,s:.64,ts:1.3,T:2.4,go:()=>{later_(.4,'water');}}},
 fgo:()=>{lst([.4,1.2,2],'heave');[2.8,3.4,4,4.6].forEach((t,i)=>later_(t,'note',440+i*110));later_(5.6,'win');},
 draw(A){const d=A.e('farmer'),r=A.e('rabbit'),p=A.e('sp'),k=A.e('bucket'),f=A.f;
  cloud(A,'c1',750,190);cloud(A,'c2',1060,300,.55);bfly(A,'bf',980,470);A.seek();
  if(f>0)[[700,838,.44,2.4],[840,826,.42,2.8],[970,844,.46,3.2],[1190,830,.42,3.6],[1320,846,.46,4],[1000,930,.34,4.3]].forEach(([x,y,sc,t])=>sprout(A,x,y,sc,(f-t)/.7));
  A.item('rabbit',{id:m(r,.2,2)?alt(r,3,'r.joy2','r.joy'):m(f,.3,5)?alt(f,2,'r.joy2','r.joy'):f>=5?'r.joy':0,dy:-hopA(r,.2,1.5,2,44)-hopA(f,.5,4.5,6,34)});
  A.item('farmer',{id:m(d,.2,2.2)?alt(d,1.6,'f.weed2','f.weed'):m(f,.3,2.6)?alt(f,1.7,'f.weed2','f.weed'):f>=4.6?'f.joy':0});
  if(m(f,.6,2.8))for(let i=0;i<4;i++){const q=((f-.6)*1.1+i/4)%1;fade(A,(1-q)*hump(.6,.8,2.4,2.8,f),()=>A.put('dust',960+q*150,800+q*160,.7));}
  A.item('sp',{r:wig(p,.2,2,5,9),k:1+.1*arc(.3,1.4,p)+.12*arc(2.6,3.6,f)});
  A.item('bucket',{dy:-hopA(k,.2,1.4,2,30),r:-9*hump(.2,.6,1.2,1.7,k)-12*hump(2,2.4,3.4,3.9,f)});
  if(A.on('bucket')){drops(A,1255,900,k,.4,1.8,7,70,80,1.2);drops(A,1200,880,f,2.4,3.8,8,120,90,1.3);}
  word(A,'自己種！',1000,400,hump(.6,.9,3,3.6,f),62,...red);word(A,'長出來囉！',1000,400,hump(4,4.3,6.2,6.8,f),56,...gold);}},
// 12 豐收
{bg:'bg.12',FT:7,sk:SN(1128,1008),
 st:{farmer:{img:'f.carry',x:892,y:996,s:.66,T:2.4,go:()=>{lst([.3,.9],'heave');later_(1.3,'laugh');}},
  rabbit:{img:'r.eat',x:732,y:994,s:.6,T:2.4,go:()=>{lst([.3,.8,1.3],'yum');}},
  mom:{img:'m.stand',x:1046,y:998,s:.68,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',520);}},
  veg:{img:'veg',x:1232,y:998,s:.7,T:2.4,go:()=>{later_(.3,'pop');later_(.8,'pop');}},
  bird:{img:'sparrow',x:1228,y:542,s:.62,ts:1.4,T:2.4,go:()=>{lst([.3,.9,1.5],'tweet');}}},
 fgo:()=>{later_(.5,'bell');later_(1,'note',523);later_(1.5,'note',659);later_(2,'note',784);later_(2.6,'laugh');later_(4,'tweet');later_(5.8,'win');},
 draw(A){const d=A.e('farmer'),r=A.e('rabbit'),mm=A.e('mom'),v=A.e('veg'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,180);cloud(A,'c2',1040,310,.55);bfly(A,'bf',940,440);A.seek();
  A.item('farmer',{id:m(d,.2,2)?alt(d,2,'f.carry2','f.carry'):m(f,.3,5.6)?alt(f,1.6,'f.carry2','f.carry'):0,dy:-hopA(d,.2,1.4,2,20)});
  A.item('rabbit',{id:m(r,.2,2.1)?alt(r,3,'r.eat2','r.eat'):m(f,.3,5.6)?alt(f,2.4,'r.eat2','r.eat'):0,dy:-hopA(r,.2,1,1,20)});
  A.item('mom',{id:m(mm,.2,2)?alt(mm,3,'m.wave2','m.wave'):m(f,.6,5.6)?alt(f,2,'m.wave2','m.open'):f>=5.6?'m.open':0,dy:-hopA(mm,.2,1.2,2,34)-hopA(f,1,4.6,4,34)});
  A.item('veg',{dy:-hopA(v,.2,1.4,2,30),r:wig(v,.2,1.6,3,10)});
  A.item('bird',{id:m(b,.2,2)?alt(b,4,'sparrow.f','sparrow'):m(f,1,5)?alt(f,3,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.6,2,50)-hopA(f,1,4,4,40)});
  if(f>=1)confetti(A,f,1,6.8);if(f>=2.6)hearts(A,940,700,f,2.6,5);
  word(A,'大豐收！',1000,300,hump(2.2,2.5,6,6.8,f),68,...red);}}
]});}

START();
