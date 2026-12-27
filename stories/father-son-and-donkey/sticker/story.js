// 《父子騎驢》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 donkey.js、humans.js、others.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(Math.max(0,e)*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const dust=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*1.1+i/4)%1,g=i%2?1:-1;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put('dust',x+g*(30+k*110),y-k*30-(i>1?14:0),.6+k*.4));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+i*50-50+Math.sin(k*6)*14,y-k*130,.6,Math.sin(k*5)*14));}};
const confetti=(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();};
const leaves=(A,t,a,b,col)=>{if(!m(t,a,b)||thumb)return;const c=A.c;c.save();c.fillStyle=col;c.globalAlpha*=hump(a,a+.3,b-.5,b,t);for(let i=0;i<12;i++){const k=((t-a)*.5+i*.137)%1,x=660+(i*131)%680+Math.sin(k*7+i)*24,y=200+k*520;c.save();c.translate(x,y);c.rotate(.7+Math.sin(k*6+i)*.6);c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(0,-12,13,0);c.quadraticCurveTo(0,12,-13,0);c.fill();c.fillRect(-19,-1.5,7,3);c.restore();}c.restore();};
// 爸爸牽驢子的繩子：從籠頭到爸爸左手（兩張都貼好才畫）
const lead=(A,hx,hy,px,py)=>{if(thumb)return;const c=A.c;c.save();c.strokeStyle='#c4553a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo((hx+px)/2,Math.max(hy,py)+46,px,py);c.stroke();c.restore();};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],red=['#fffaf0','#c8502e'];
const cloud=(A,n,x,y,s=.7)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const bfly=(A,n,x,y,s=.55)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*16,y+Math.sin(A.t*1.9+x)*12,s,{id2:'bfly.b',hop:50,fx:['note']});
const bird=(A,n,x,y,s=.55)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const MS=(x,y=1004,s=.55)=>({img:'mouse',hap:'mouse.w',x,y,s});
const S=.62;
// 走路換圖
const dw=(e,sp=3)=>alt(e,sp,'d.walkA','d.walkB'),fw=(e,sp=3)=>alt(e,sp,'f.walkA','f.walkB'),sw=(e,sp=3.4)=>alt(e,sp,'s.walkA','s.walkB');
BOOK({side:'#8aa58a',tray:'#9cc8d8',pages:[
// 1 進城去
{bg:'bg.1',FT:5.6,sk:MS(1082,1008,.45),
 st:{donkey:{img:'d.std',x:815,y:994,s:S,T:2.4,go:()=>{later_(.3,'hey',300);later_(.8,'hey',240);}},
  son:{img:'s.stand',x:1010,y:996,s:S,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'note',600);}},
  dad:{img:'f.stand',x:1150,y:996,s:S,T:2.4,go:()=>{later_(.4,'hey',260);}},
  lunch:{img:'lunch',x:1290,y:998,s:.6,ts:1.25,T:2.4,go:()=>{later_(.3,'wood',320);}}},
 fgo:()=>{lst([.4,.9,1.4,1.9,2.4,2.9,3.4],'wood',300);[3.6,4,4.4].forEach((t,i)=>later_(t,'note',523+i*110));later_(5,'win');},
 draw(A){const d=A.e('donkey'),s=A.e('son'),p=A.e('dad'),l=A.e('lunch'),f=A.f;
  cloud(A,'c1',880,160);cloud(A,'c2',1120,400,.55);bfly(A,'bf',960,480);bird(A,'b1',1100,300);A.seek();
  A.item('lunch',{dy:-hopA(l,.2,1.4,2,36),r:wig(l,.2,1.6,4,9)});
  A.item('donkey',{id:m(d,.2,1.9)?'d.happy':m(f,.3,3.8)?dw(f):f>=3.8?0:0,dy:-hopA(d,.2,1.2,2,22)-hopA(f,.3,3.8,7,16)});
  A.item('son',{id:m(s,.2,2)?alt(s,3,'s.wave','s.wave2'):m(f,.3,3.8)?sw(f):m(f,3.8,5.6)?'s.joy':0,dy:-hopA(s,.2,1.6,3,34)-hopA(f,.3,3.8,7,20)-hopA(f,3.9,5,2,30)});
  A.item('dad',{id:m(p,.2,2)?alt(p,2.6,'f.wave','f.wave2'):m(f,.3,3.8)?fw(f):m(f,3.8,5.6)?alt(f,2.6,'f.wave','f.wave2'):0,dy:-hopA(f,.3,3.8,7,12)});
  dust(A,800,990,f,.5,3.8);word(A,'出發囉！',1000,480,hump(.5,.8,3.4,4,f),58,...gold);}},
// 2 井邊的阿姨
{bg:'bg.2',FT:6,sk:MS(1010,1006,.5),
 st:{aunt:{img:'w.a',x:1272,y:996,s:S,T:2.4,go:()=>{later_(.4,'laugh');}},
  donkey:{img:'d.std',x:850,y:994,s:S,T:2.4,go:()=>{lst([.3,.8,1.3],'wood',300);}},
  dad:{img:'f.hold',x:1110,y:996,s:S,T:2.4,go:()=>{later_(.3,'blip');}},
  bucket:{img:'bucket',x:700,y:996,s:.62,ts:1.35,T:2.4,go:()=>{later_(.4,'water');}}},
 fgo:()=>{later_(.4,'laugh');later_(1.8,'hey',420);later_(3.2,'blip');later_(4.4,'note',659);later_(5.2,'win');},
 draw(A){const a=A.e('aunt'),d=A.e('donkey'),p=A.e('dad'),k=A.e('bucket'),f=A.f;
  cloud(A,'c1',760,170);cloud(A,'c2',1110,300,.55);bird(A,'b1',960,320);A.seek();
  A.item('bucket',{dy:-hopA(k,.2,1.4,2,30),r:-9*hump(.2,.6,1.2,1.7,k)});
  if(A.on('bucket'))drops(A,706,900,k,.4,1.8,7,60,80,1.2);
  A.item('donkey',{id:m(d,.2,2)?dw(d):m(f,1.8,3.6)?'d.look':0,dy:-hopA(d,.2,2,4,16)});
  if(A.on('donkey')&&A.on('dad'))lead(A,909,916,1043,852);
  A.item('dad',{id:m(p,.2,2.1)?alt(p,1.6,'f.shrug','f.shrug2'):m(f,1.8,3.2)?'f.think':m(f,3.2,4.4)?'f.think2':m(f,4.4,6)?'f.shrug2':0});
  A.item('aunt',{id:m(a,.2,2.2)?'w.b':m(f,.3,3.2)?'w.b':0,dy:-hopA(a,.3,1.5,3,14)-hopA(f,.4,1.8,3,14)});
  word(A,'有驢子不騎？',1130,470,hump(.5,.8,2.6,3,f),50,...red);word(A,'好吧好吧，聽你的！',1000,470,hump(3.4,3.7,5.6,6,f),48,...blue);}},
// 3 小麥騎驢
{bg:'bg.3',FT:6,sk:MS(1012,1008,.45),
 st:{ride:{img:'r.son',x:868,y:994,s:S,T:2.6,go:()=>{lst([.3,.8,1.3],'wood',300);later_(1.6,'laugh');}},
  dad:{img:'f.hold',x:1130,y:996,s:S,T:2.4,go:()=>{lst([.3,.9],'wood',240);}},
  dog:{img:'dog',x:1284,y:992,s:.58,ts:1.25,T:2.4,go:()=>{lst([.3,.8],'hey',600);}},
  bfly:{img:'bfly',x:1070,y:610,s:.7,ts:1.3,T:2.4,go:()=>{lst([.3,1],'note',520);}}},
 fgo:()=>{lst([.4,1,1.6,2.2,2.8,3.4,4],'wood',300);later_(2,'laugh');later_(5,'win');},
 draw(A){const r=A.e('ride'),p=A.e('dad'),g=A.e('dog'),b=A.e('bfly'),f=A.f;
  cloud(A,'c1',760,180,.6);cloud(A,'c2',1100,300,.55);bird(A,'b1',900,330);A.seek();
  const by=hopA(r,.2,2,4,14)+hopA(f,.3,4.6,9,14);
  A.item('ride',{id:m(r,.2,.8)||m(r,1.6,2.4)?'r.son.w':m(r,.8,1.6)?alt(r,3,'r.son.a','r.son.b'):m(f,.3,3.6)?alt(f,3,'r.son.a','r.son.b'):m(f,3.6,5)?'r.son.w':0,dy:-by});
  if(A.on('ride')&&A.on('dad'))lead(A,928,916-by,1063,852-hopA(f,.3,4.6,9,10));
  A.item('dad',{id:m(p,.2,2)?fw(p,2.6):m(f,.3,4.6)?fw(f):0,dy:-hopA(p,.2,2,4,10)-hopA(f,.3,4.6,9,10)});
  A.item('dog',{id:m(g,.2,2)?alt(g,3,'dog.b','dog'):m(f,.5,5)?alt(f,3,'dog.b','dog'):0,dy:-hopA(g,.2,1.2,2,30)-hopA(f,1,4,5,26)});
  A.item('bfly',{id:m(b,.2,2.1)||m(f,.3,4)?alt(Math.max(b,f),6,'bfly.b','bfly'):0,dx:(m(b,.2,2.2)?Math.sin((b-.2)*3.14)*70:0)+(m(f,.3,4.3)?Math.sin((f-.3)*1.57)*60:0),dy:(m(b,.2,2.2)?-Math.abs(Math.sin((b-.2)*3.14))*60:0)-(m(f,.3,4.3)?Math.abs(Math.sin((f-.3)*3.14))*40:0)});
  leaves(A,f,.4,5.8,'#6f9a52');word(A,'坐高高！',880,480,hump(.6,.9,3,3.5,f),56,...gold);word(A,'慢慢走喔',1130,480,hump(3.3,3.6,5.3,5.9,f),48,...blue);}},
// 4 老爺爺
{bg:'bg.4',FT:6.2,sk:MS(1030,1008,.45),
 st:{grandpa:{img:'g.a',x:720,y:996,s:S,T:2.6,go:()=>{lst([.3,.9,1.5],'wood',200);}},
  donkey:{img:'d.std',x:910,y:994,s:S,T:2.4,go:()=>{later_(.3,'blip');}},
  son:{img:'s.sad',x:1125,y:996,s:S,ts:1.15,T:2.4,go:()=>{later_(.3,'dip');}},
  dad:{img:'f.stand',x:1270,y:996,s:S,T:2.4,go:()=>{later_(.3,'blip');later_(1,'blip');}}},
 fgo:()=>{later_(.4,'hey',180);lst([.9,1.4,1.9],'wood',200);later_(3,'blip');lst([4.2,4.5,4.8],'wood',420);later_(5.4,'win');},
 draw(A){const g=A.e('grandpa'),d=A.e('donkey'),s=A.e('son'),p=A.e('dad'),f=A.f;
  cloud(A,'c1',990,170);bfly(A,'bf',1180,480);bird(A,'b1',1150,320);A.seek();
  A.item('donkey',{id:m(d,.2,2)?'d.look':m(f,.5,3.4)?'d.look':0});
  A.item('grandpa',{id:m(g,.2,2.2)?alt(g,2.4,'g.b','g.c'):m(f,.3,2.8)?alt(f,2.4,'g.b','g.c'):0});
  A.item('son',{id:m(s,.2,2)?'s.pat':m(f,4,6.2)?'s.stand':0});
  A.item('dad',{id:m(p,.2,2.2)?alt(p,1.3,'f.think','f.think2'):m(f,1.8,3.8)?alt(f,1.1,'f.think','f.think2'):m(f,3.8,6.2)?'f.shrug2':0,dy:-hopA(f,4,4.8,2,20)});
  word(A,'哎呀呀，不行不行！',890,500,hump(.4,.7,2.6,3,f),46,...red);word(A,'好吧好吧，聽你的！',1060,500,hump(3.8,4.1,5.8,6.2,f),46,...blue);}},
// 5 爸爸騎驢
{bg:'bg.5',FT:6,sk:MS(1018,1008,.45),
 st:{ride:{img:'r.dad',x:880,y:994,s:S,T:2.6,go:()=>{lst([.3,.8,1.3],'wood',280);later_(1.7,'hey',260);}},
  son:{img:'s.stand',x:1120,y:996,s:S,ts:1.15,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',520);}},
  bird:{img:'sparrow',x:705,y:996,s:.62,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}},
  flower:{img:'flower',x:1278,y:1000,s:.66,ts:1.25,T:2.4,go:()=>{lst([.3,.8,1.3],'note',600);}}},
 fgo:()=>{lst([.4,.9,1.4,1.9,2.4,2.9,3.4],'wood',280);lst([.6,1.1,1.6,2.1,2.6,3.1],'wood',520);later_(3.8,'tweet');later_(5,'win');},
 draw(A){const r=A.e('ride'),s=A.e('son'),b=A.e('bird'),w=A.e('flower'),f=A.f;
  cloud(A,'c1',1060,190);cloud(A,'c2',760,330,.55);bfly(A,'bf',1190,430);A.seek();
  const go=hump(.3,1.6,3,4.4,f);
  A.item('flower',{id:m(w,.2,2)?alt(w,3,'flower2','flower'):0,r:wig(w,.2,2,3,8)});
  A.item('ride',{id:m(r,.2,.8)||m(r,1.6,2.4)?'r.dad.w':m(r,.8,1.6)?alt(r,3,'r.dad.a','r.dad.b'):m(f,.3,4.4)?alt(f,3,'r.dad.a','r.dad.b'):m(f,4.4,5.4)?'r.dad.w':0,dx:44*go,dy:-hopA(r,.2,2,4,14)-hopA(f,.3,4.4,8,14)});
  A.item('son',{id:m(s,.2,2)?sw(s):m(f,.3,4.4)?sw(f,4):m(f,4.4,6)?'s.wave':0,dx:30*go,dy:-hopA(s,.2,2,4,22)-hopA(f,.3,4.4,10,24)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,4,'sparrow.f','sparrow'):m(f,1,4)?alt(f,4,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,44)-hopA(f,1,3.4,3,30)});
  dust(A,880,990,f,.6,4.2);word(A,'換我坐！',920,440,hump(.5,.8,2.6,3,f),54,...gold);word(A,'等等我～',1150,620,hump(2.6,2.9,4.8,5.4,f),48,...blue);}},
// 6 洗衣大嬸
{bg:'bg.6',FT:6.2,sk:MS(1026,1010,.45),
 st:{washer:{img:'m.a',x:724,y:996,s:S,T:2.6,go:()=>{lst([.3,.9,1.5],'water');}},
  donkey:{img:'d.drink',x:890,y:994,s:S,T:2.6,go:()=>{lst([.4,1.2],'water');later_(1.8,'yum');}},
  dad:{img:'f.stand',x:1145,y:996,s:S,T:2.4,go:()=>{later_(.3,'blip');}},
  son:{img:'s.stand',x:1280,y:996,s:S,ts:1.15,T:2.4,go:()=>{later_(.3,'dip');}}},
 fgo:()=>{later_(.4,'hey',420);later_(.8,'water');later_(2.4,'blip');lst([3.8,4.1,4.4],'wood',420);later_(5.4,'win');},
 draw(A){const w=A.e('washer'),d=A.e('donkey'),p=A.e('dad'),s=A.e('son'),f=A.f;
  cloud(A,'c1',760,180,.6);cloud(A,'c2',1060,330,.55);bfly(A,'bf',940,470);bird(A,'b1',1130,440);A.seek();
  A.item('donkey',{id:m(d,.2,2.3)?alt(d,2,'d.eat2','d.drink'):0,dy:0});
  if(A.on('donkey'))drops(A,975,925,d,.3,2.3,6,50,60,.9);
  A.item('washer',{id:m(w,.2,2.2)?alt(w,3,'m.b','m.c'):m(f,.3,2.8)?alt(f,3,'m.b','m.c'):0,dy:-hopA(f,.3,1,1,20)});
  if(A.on('washer'))drops(A,724,930,w,.3,2.3,7,80,80,1);
  A.item('dad',{id:m(p,.2,2.2)?alt(p,1.6,'f.shrug','f.shrug2'):m(f,1.4,3.4)?alt(f,1.1,'f.think','f.think2'):m(f,3.4,6.2)?'f.joy':0,dy:-hopA(f,3.6,4.6,2,24)});
  A.item('son',{id:m(s,.2,2.2)?alt(s,2.4,'s.wipe','s.wipe2'):m(f,.3,3.4)?alt(f,2,'s.wipe','s.wipe2'):m(f,3.6,6.2)?'s.joy':0,dy:-hopA(f,3.8,4.8,2,30)});
  word(A,'小孩走得好累呀！',880,500,hump(.4,.7,2.6,3,f),46,...red);word(A,'那就一起坐！',1120,470,hump(3.6,3.9,5.6,6.2,f),50,...gold);}},
// 7 兩個人一起騎
{bg:'bg.7',FT:6.4,sk:MS(1080,1010,.45),
 st:{ride:{img:'r.both',x:900,y:994,s:S,T:2.8,go:()=>{lst([.5,1.4],'heave');later_(2,'hey',160);}},
  sun:{img:'sun.o',x:1246,y:308,s:.95,T:2.6,go:()=>{lst([.3,.9,1.5],'bell');}},
  turtle:{img:'turtle',x:1262,y:998,s:.8,ts:1.3,T:3,go:()=>{lst([.4,1.2,2],'blip');}},
  bird:{img:'sparrow',x:704,y:996,s:.62,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.6,1.6,2.6,3.6],'wood',180);later_(.8,'heave');later_(2.4,'heave');later_(4,'owl');later_(5.4,'win');},
 draw(A){const r=A.e('ride'),s=A.e('sun'),t=A.e('turtle'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,170,.55);cloud(A,'c2',960,330,.5);bfly(A,'bf',1080,470);A.seek();
  A.put('sunr',1246,308,.95,(s>=0?ss(.2,2.2,s):0)*360+(f>0?ss(.3,5,f)*360:0));
  A.item('sun',{id:m(s,.2,2)?'sun':0});
  A.item('ride',{id:m(r,.2,2.5)?alt(r,1.8,'r.both.a','r.both.b'):m(f,.3,5)?alt(f,1.6,'r.both.a','r.both.b'):0,dx:18*hump(.3,2,4,5.4,f),dy:-hopA(r,.2,2.5,4,7)-hopA(f,.3,5,7,7)});
  if(A.on('ride')){drops(A,960,690,r,.3,2.6,4,120,70,1);drops(A,960,690,f,.6,5,5,140,80,1.1);}
  A.item('turtle',{id:m(t,.2,2.6)?alt(t,2,'turtle.w','turtle'):m(f,2,5.4)?alt(f,2,'turtle.w','turtle'):0,dx:(m(t,.2,2.8)?-60*hump(.2,1.6,1.9,2.8,t):0)-90*hump(2,3.6,4.2,5.6,f)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,4,'sparrow.f','sparrow'):m(f,1,5)?alt(f,3,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,44)-hopA(f,1.4,4.4,4,34)});
  word(A,'呼～好重呀！',920,480,hump(.8,1.1,3.6,4.1,f),52,...red);word(A,'栗子加油！',920,480,hump(4.3,4.6,5.9,6.4,f),52,...blue);}},
// 8 城門口
{bg:'bg.8',FT:6.2,sk:MS(1215,1010,.45),
 st:{uncle:{img:'u.a',x:1280,y:996,s:S,T:2.4,go:()=>{later_(.3,'hey',200);later_(1,'hey',180);}},
  donkey:{img:'d.tired',x:890,y:994,s:S,T:2.4,go:()=>{lst([.4,1.2],'heave');}},
  dad:{img:'f.stand',x:1120,y:996,s:S,T:2.4,go:()=>{later_(.3,'blip');}},
  son:{img:'s.stand',x:712,y:996,s:S,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'note',500);}}},
 fgo:()=>{later_(.4,'hey',200);later_(1.4,'heave');later_(3,'blip');lst([3.8,4.2],'wood',300);later_(5.4,'win');},
 draw(A){const u=A.e('uncle'),d=A.e('donkey'),p=A.e('dad'),s=A.e('son'),f=A.f;
  cloud(A,'c1',780,200,.6);cloud(A,'c2',1090,250,.55);bird(A,'b1',1000,330);bfly(A,'bf',760,450);A.seek();
  A.item('donkey',{id:m(d,.2,2.1)?alt(d,1.6,'d.tired2','d.tired'):m(f,.3,3.6)?alt(f,1.4,'d.tired2','d.tired'):0});
  A.item('son',{id:m(s,.2,2)?alt(s,3,'s.wave','s.wave2'):m(f,1,3.4)?alt(f,3,'s.wave','s.wave2'):m(f,3.8,6.2)?'s.idea':0});
  A.item('dad',{id:m(p,.2,2.2)?alt(p,1.6,'f.shrug','f.shrug2'):m(f,1.6,3.4)?alt(f,1,'f.think','f.think2'):m(f,3.4,6.2)?'f.joy':0,dy:-hopA(f,3.5,4.4,2,20)});
  A.item('uncle',{id:m(u,.2,2.2)?alt(u,2,'u.b','u.c'):m(f,.3,2.8)?alt(f,2,'u.b','u.c'):0});
  word(A,'驢子好累！',1180,480,hump(.4,.7,2.6,3,f),52,...red);word(A,'找一根長棍子！',1000,470,hump(3.6,3.9,5.6,6.2,f),50,...gold);}},
// 9 抬著驢子走
{bg:'bg.9',FT:6.4,sk:MS(1190,1012,.45),
 st:{carry:{img:'c',x:940,y:994,s:.66,T:2.6,go:()=>{lst([.3,.9,1.5,2.1],'heave');}},
  dog:{img:'dog',x:690,y:994,s:.52,ts:1.3,T:2.4,go:()=>{lst([.3,.8],'hey',600);}},
  kids:{img:'k.a',x:1254,y:998,s:.6,T:2.4,go:()=>{later_(.3,'laugh');}},
  bird:{img:'sparrow',x:1190,y:430,s:.66,ts:1.35,T:2.4,go:()=>{lst([.3,.9,1.5],'tweet');}}},
 fgo:()=>{lst([.4,1,1.6,2.2,2.8,3.4,4,4.6],'heave');later_(2,'laugh');later_(5.4,'win');},
 draw(A){const c=A.e('carry'),g=A.e('dog'),k=A.e('kids'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,180);cloud(A,'c2',960,340,.55);bfly(A,'bf',880,460);A.seek();
  A.item('carry',{id:m(c,.2,2.4)?alt(c,2.6,'c.a','c.b'):m(f,.3,5)?alt(f,2.4,'c.a','c.b'):0,dx:14*hump(.3,1,4.4,5.2,f)*Math.sin((f-.3)*3.77),dy:-hopA(c,.2,2.4,5,12)-hopA(f,.3,5,11,12)});
  A.item('dog',{id:m(g,.2,2)?alt(g,3,'dog.b','dog'):m(f,.5,5)?alt(f,3,'dog.b','dog'):0,dy:-hopA(g,.2,1.2,2,30)-hopA(f,1,4,5,22)});
  A.item('kids',{id:m(k,.2,2.1)?'k.b':m(f,.6,5.6)?alt(f,2,'k.b','k.a'):0,dy:-hopA(k,.2,1.6,3,30)-hopA(f,1,5,6,28)});
  A.item('bird',{id:m(b,.2,2.1)||m(f,.3,5)?alt(Math.max(b,f),5,'sparrow.f','sparrow'):0,dx:(m(b,.2,2.2)?Math.sin((b-.2)*3.14)*70:0)+(m(f,.3,5.3)?Math.sin((f-.3)*1.256)*90:0),dy:(m(b,.2,2.2)?-Math.abs(Math.sin((b-.2)*3.14))*50:0)-(m(f,.3,5.3)?Math.abs(Math.sin((f-.3)*3.77))*30:0)});
  dust(A,940,990,f,.5,4.8);word(A,'嘿咻嘿咻！',940,470,hump(.5,.8,3,3.5,f),56,...gold);word(A,'哈哈哈！',1240,640,hump(3.4,3.7,5.8,6.4,f),50,...red);}},
// 10 橋上
{bg:'bg.10',FT:6.6,sk:MS(1070,1014,.45),
 st:{donkey:{img:'d.free',x:930,y:994,s:S,T:2.6,go:()=>{lst([.3,.9],'hey',280);later_(1.4,'wood',200);}},
  dad:{img:'f.oh',x:1185,y:996,s:S,T:2.4,go:()=>{later_(.3,'hey',240);}},
  son:{img:'s.oh',x:722,y:996,s:S,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',520);}},
  bird:{img:'sparrow',x:1310,y:752,s:.6,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.3,.8],'hey',300);later_(1.6,'dong');later_(2.4,'wood',160);later_(3.6,'laugh');later_(5.4,'win');},
 draw(A){const d=A.e('donkey'),p=A.e('dad'),s=A.e('son'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,180);cloud(A,'c2',1060,310,.55);bfly(A,'bf',960,470);A.seek();
  A.item('dad',{id:m(p,.2,2)?alt(p,2.4,'f.oh2','f.oh'):m(f,.2,3)?alt(f,2,'f.oh','f.oh2'):m(f,3,6.6)?'f.joy':0,dy:-hopA(p,.2,.9,1,34)-hopA(f,3.4,4.6,2,26)});
  A.item('son',{id:m(s,.2,2)?alt(s,2.4,'s.oh2','s.oh'):m(f,.2,3)?alt(f,2,'s.oh','s.oh2'):m(f,3,6.6)?'s.joy':0,dy:-hopA(s,.2,.9,1,40)-hopA(f,3.6,4.8,2,30)});
  A.item('donkey',{id:m(d,.2,1.4)?'d.kick':m(d,1.4,2.3)?'d.happy':m(f,.3,1.4)?'d.kick':m(f,1.4,2.3)?'d.free':m(f,2.3,6.6)?'d.happy':0,dy:-hopA(d,.2,1.4,2,44)-hopA(f,.3,1,1,44)-hopA(f,1.3,2.3,1,90)});
  dust(A,930,990,d,1.3,2.4);dust(A,930,990,f,2.2,3.4);
  A.item('bird',{id:m(b,.2,1.9)?alt(b,4,'sparrow.f','sparrow'):m(f,.5,4)?alt(f,4,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,44)-hopA(f,.5,3,3,40)});
  word(A,'我要自己走！',930,460,hump(.5,.8,2.2,2.6,f),52,...gold);word(A,'穩穩站好！',930,460,hump(3,3.3,5.6,6.2,f),56,...blue);}},
// 11 到底聽誰的
{bg:'bg.11',FT:6.6,sk:MS(1215,1012,.45),
 st:{dad:{img:'f.sit',x:1130,y:998,s:S,T:2.6,go:()=>{later_(.4,'blip');later_(1.4,'blip');}},
  son:{img:'s.sit',x:990,y:998,s:S,ts:1.15,T:2.4,go:()=>{later_(.4,'note',659);later_(.8,'note',784);}},
  donkey:{img:'d.std',x:780,y:994,s:S,T:2.6,go:()=>{lst([.5,1.2],'yum');}},
  frog:{img:'frog',x:1290,y:998,s:.6,ts:1.35,T:2.4,go:()=>{lst([.3,1],'quack');}}},
 fgo:()=>{later_(.5,'blip');later_(1.8,'note',659);later_(2.2,'note',784);later_(3.8,'laugh');later_(5.4,'win');},
 draw(A){const p=A.e('dad'),s=A.e('son'),d=A.e('donkey'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',1040,170,.55);bird(A,'b1',960,320);bfly(A,'bf',1150,470);A.seek();
  A.item('donkey',{id:m(d,.2,2.3)?alt(d,2.4,'d.eat','d.eat2'):m(f,.3,3.6)?alt(f,1.4,'d.eat','d.eat2'):m(f,3.6,6.6)?'d.happy':0});
  A.item('dad',{id:m(p,.2,2.2)?alt(p,1.3,'f.sit2','f.sit'):m(f,.3,1.6)?'f.sit2':m(f,3,6.6)?'f.sitj':0});
  A.item('son',{id:m(s,.2,2)?alt(s,2,'s.sitidea','s.sitidea2'):m(f,1.6,3.8)?alt(f,2,'s.sitidea','s.sitidea2'):m(f,3.8,6.6)?'s.sit':0,dy:-hopA(s,.2,.9,1,16)});
  A.item('frog',{id:m(g,.2,1.9)?alt(g,2.6,'frog.p','frog'):m(f,3.4,5)?alt(f,2.6,'frog.p','frog'):0,dy:-hopA(g,.2,1,1,44)-hopA(f,3.6,4.8,2,36)});
  if(f>=3.4)hearts(A,1060,720,f,3.4,6.4);
  word(A,'聽誰的呢？',1120,520,hump(.4,.7,1.6,1.9,f),50,...blue);word(A,'我們自己想！',990,520,hump(1.8,2.1,3.6,4,f),52,...gold);word(A,'好，一起想！',1100,520,hump(4.1,4.4,5.9,6.6,f),52,...red);}},
// 12 自己的辦法
{bg:'bg.12',FT:7,sk:MS(1012,1012,.45),
 st:{ride:{img:'r.son',x:885,y:994,s:S,T:2.6,go:()=>{lst([.3,.8,1.3],'wood',300);later_(1.6,'laugh');}},
  dad:{img:'f.hold',x:1140,y:996,s:S,T:2.4,go:()=>{lst([.3,.9],'wood',240);}},
  bell:{img:'bell',x:1290,y:996,s:.62,ts:1.15,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'bell');}},
  apples:{img:'apples',x:700,y:998,s:.62,ts:1.25,T:2.4,go:()=>{later_(.3,'pop');later_(.8,'pop');}}},
 fgo:()=>{lst([.4,1,1.6,2.2,2.8],'wood',300);lst([1.5,1.9,2.3],'bell');later_(3,'note',523);later_(3.4,'note',659);later_(3.8,'note',784);later_(4.2,'laugh');later_(5.8,'win');},
 draw(A){const r=A.e('ride'),p=A.e('dad'),b=A.e('bell'),a=A.e('apples'),f=A.f;
  cloud(A,'c1',760,180);cloud(A,'c2',1040,310,.55);bfly(A,'bf',960,430);bird(A,'b1',1130,420);A.seek();
  const by=hopA(r,.2,2,4,14)+hopA(f,.3,3.6,7,14);
  A.item('apples',{dy:-hopA(a,.2,1.4,2,30),r:wig(a,.2,1.6,3,10)});
  A.item('bell',{id:m(b,.2,2)?alt(b,4,'bell.l','bell.r'):m(f,1.4,4.6)?alt(f,4,'bell.l','bell.r'):0});
  A.item('ride',{id:m(r,.2,.8)||m(r,1.6,2.4)?'r.son.w':m(r,.8,1.6)?alt(r,3,'r.son.a','r.son.b'):m(f,.3,3.6)?alt(f,3,'r.son.a','r.son.b'):m(f,3.6,6.4)?'r.son.w':0,dy:-by-hopA(f,4,5.6,3,18)});
  if(A.on('ride')&&A.on('dad'))lead(A,945,916-by-hopA(f,4,5.6,3,18),1073,852-hopA(f,.3,3.6,7,10));
  A.item('dad',{id:m(p,.2,2)?fw(p,2.6):m(f,.3,3.6)?fw(f):m(f,3.6,6.4)?'f.hold2':0,dy:-hopA(p,.2,2,4,10)-hopA(f,.3,3.6,7,10)});
  if(f>=1.2)confetti(A,f,1.2,6.8);notes(A,1260,800,f,1.5,4.4);if(f>=3.6)hearts(A,940,600,f,3.6,6.4);
  word(A,'叮噹！',1200,640,hump(1.5,1.8,3.2,3.6,f),50,...gold);word(A,'聽我們自己的！',990,390,hump(3.6,3.9,6.4,7,f),56,...red);}}
]});}

START();
