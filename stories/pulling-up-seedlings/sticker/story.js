// 《拔苗助長》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、things.js、critters.js、bg.js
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
const SN=(x,y,s=.62)=>({img:'snail',hap:'snail.w',x,y,s});
// 揠苗用的小東西
const fire=(A,n,x,y)=>{const k=A.wob(n),c=A.c;if(!thumb){c.save();for(let i=0;i<3;i++){const a=A.t*(.9+i*.3)+i*2,px=x+Math.cos(a)*(16+i*9)+(i-1)*26,py=y+Math.sin(a*1.7)*(12+i*4)+(i-1)*14-Math.abs(k)*40;c.globalAlpha=.35;c.fillStyle='#f4ff8a';c.beginPath();c.arc(px,py,15+Math.abs(k)*10,0,7);c.fill();c.globalAlpha=1;c.fillStyle='#fdffd0';c.beginPath();c.arc(px,py,5.5,0,7);c.fill();}c.restore();}A.hit(n,x-60,y-44,120,88,'blip');};
const twinkle=(A,n,x,y)=>{const k=A.wob(n),c=A.c;if(!thumb){const r=22+Math.abs(k)*26+Math.sin(A.t*2+x)*3;c.save();c.fillStyle='#fff4b8';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+(k||0),q=i%2?r*.3:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();c.restore();}A.hit(n,x-40,y-40,80,80,'bell');};
const rain=(A,x,y,t,a,b,w=150,h=520)=>{if(t<a||t>b||thumb)return;for(let i=0;i<14;i++){const k=((t-a)*1.5+i*.171)%1;fade(A,hump(a,a+.2,b-.3,b,t),()=>A.put('drop',x-w/2+(i*67)%w,y+k*h,1.1));}};
const seeds=(A,x0,y0,t,a,b,dir=1)=>{if(t<a||t>b||thumb)return;for(let i=0;i<12;i++){const k=((t-a)*1.1+i/12)%1,tx=x0+dir*(20+(i*47)%190),ty=880+(i*29)%90;fade(A,hump(a,a+.15,b-.2,b,t),()=>A.put('seed',lerp(x0,tx,k),lerp(y0,ty,k*k)-Math.sin(k*Math.PI)*110,1.15,k*200));}};
// 背景裡一叢叢長出來的小苗
const sprout=(A,id,x,y,s,k)=>{if(k>.01)A.put(id,x,y,s*(.3+.7*ss(0,1,k)));};
BOOK({side:'#4a7a48',tray:'#86bcd4',pages:[
// 1 撒種子
{bg:'bg.1',FT:5.6,sk:SN(1168,944),
 st:{dad:{img:'d.sow',x:858,y:988,s:.66,T:2.6,go:()=>{lst([.3,.9,1.5],'puff');}},
  kid:{img:'k.std',x:1252,y:992,s:.5,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',520);}},
  bag:{img:'bag',x:716,y:984,s:.74,ts:1.3,T:2.4,go:()=>{lst([.2,.7],'wood',360);later_(.9,'blip');}},
  bird:{img:'sparrow',x:1096,y:990,s:.72,ts:1.3,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.3,1.1,1.9,2.7],'puff');later_(1,'tweet');later_(3.4,'laugh');later_(4.6,'win');},
 draw(A){const d=A.e('dad'),k=A.e('kid'),g=A.e('bag'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,170,.7);cloud(A,'c2',1270,330,.6);bfly(A,'bf',1010,480,.55);A.seek();
  A.item('bag',{dy:-hopA(g,.2,1.2,2,44)});if(m(g,.3,1.6))for(let i=0;i<6;i++){const q=((g-.3)*1.3+i/6)%1;fade(A,1-q*q,()=>A.put('seed',716+(i-2.5)*34*q,900-Math.sin(q*Math.PI)*90+q*60,1.1));}
  A.item('dad',{id:m(d,.2,2.2)?alt(d,1.8,'d.sow2','d.sow'):m(f,.2,3.4)?alt(f,1.7,'d.sow2','d.sow'):f>=3.4?'d.proud':0});
  A.item('kid',{id:m(k,.2,1.9)?alt(k,3,'k.wave','k.wave2'):m(f,1,4.4)?alt(f,2,'k.joy','k.joy2'):f>=4.4?'k.wave':0,dy:-hopA(k,.2,1.4,2,34)-hopA(f,1.2,4,4,24)});
  A.item('bird',{id:m(b,.2,1.8)?alt(b,4,'sparrow.f','sparrow'):m(f,2,3.6)?alt(f,4,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,40)-hopA(f,2,3.4,3,28)});
  seeds(A,958,758,d,.4,2.2);seeds(A,958,758,f,.4,3.6);
  word(A,'撒呀撒！',1000,330,hump(.5,.8,3,3.6,f),56,...gold);}},
// 2 冒出小苗
{bg:'bg.2',FT:6,sk:SN(720,948),
 st:{sun:{img:'sun.o',x:1256,y:310,s:.92,T:2.6,go:()=>{lst([.3,.9,1.5],'bell');}},
  bucket:{img:'bucket',x:852,y:983,s:.82,ts:1.15,T:2.4,go:()=>{later_(.4,'dip');later_(.6,'water');}},
  sp:{img:'sp.s',x:1052,y:906,s:1.05,T:2.4,go:()=>{later_(.3,'blip');later_(.9,'blip');}},
  frog:{img:'frog',x:1256,y:988,s:.78,ts:1.3,T:2.4,go:()=>{lst([.3,1],'quack');}}},
 fgo:()=>{lst([.3,.9],'water');[1.4,1.9,2.4,2.9,3.4].forEach((t,i)=>later_(t,'note',440+i*90));later_(3.8,'quack');later_(5,'win');},
 draw(A){const s=A.e('sun'),b=A.e('bucket'),p=A.e('sp'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',780,170,.7);cloud(A,'c2',1060,300,.55);fsh(A,'f1',1000,744,.4);bfly(A,'bf',700,520,.55);A.seek();
  if(f>0)[[740,812,.5,1.4],[1224,830,.5,1.9],[900,842,.55,2.4],[1330,890,.55,2.9],[680,892,.55,3.4]].forEach(([x,y,sc,t])=>sprout(A,'sp.s',x,y,sc,(f-t)/.6));
  A.put('sunr',1256,310,.92,(s>=0?ss(.2,2.2,s):0)*360+(f>0?ss(.3,4,f)*360:0));
  A.item('sun',{id:m(s,.2,2)?'sun':m(f,.3,5)?'sun':0});
  A.item('sp',{r:wig(p,.2,2,5,9),k:1+.1*arc(.3,1.4,p)+.12*arc(1.2,2.2,f)});
  A.item('bucket',{r:-10*hump(.2,.6,1.4,1.9,b),dy:-hopA(b,.2,1.6,1,30)});
  if(A.on('bucket'))drops(A,930,850,b,.5,1.7,7,80,90,1.3);
  drops(A,1052,800,f,.3,1.6,8,140,90,1.4);
  A.item('frog',{id:m(g,.2,1.9)?alt(g,2.6,'frog.p','frog'):m(f,3.7,5.2)?alt(f,2.6,'frog.p','frog'):0,dy:-hopA(g,.2,1,1,44)-hopA(f,3.8,4.6,1,50)});
  word(A,'冒出來了！',1000,420,hump(2.4,2.7,5,5.6,f),56,...red);}},
// 3 天天去看
{bg:'bg.3',FT:6.2,sk:SN(720,948),
 st:{dad:{img:'d.look',x:790,y:986,s:.7,T:2.6,go:()=>{later_(.4,'heave');later_(1.4,'hey',220);}},
  stick:{img:'stick',x:986,y:982,s:.86,ts:1.3,T:2.4,go:()=>{later_(.3,'bell');later_(1,'bell');}},
  sp:{img:'sp.s2',x:1134,y:980,s:.82,ts:1.15,T:2.4,go:()=>{later_(.3,'blip');}},
  bird:{img:'sparrow',x:1298,y:988,s:.68,ts:1.3,T:2.4,go:()=>{lst([.3,.9,1.5],'tweet');}}},
 fgo:()=>{later_(.6,'note',392);later_(1.8,'note',440);later_(3,'note',330);later_(4.2,'hey',180);later_(5.2,'win');},
 draw(A){const d=A.e('dad'),k=A.e('stick'),p=A.e('sp'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',720,190,.6,'cloud');cloud(A,'c2',1270,190,.7);bfly(A,'bf',1100,520,.5);A.seek();
  A.item('sp',{r:wig(p,.2,2,5,9)});
  A.item('stick',{id:m(k,.2,2)||m(f,1.6,3.4)?alt(Math.max(k,f),3,'stick.on','stick'):0,dy:-hopA(k,.2,1,1,26)});
  A.item('dad',{id:m(d,.2,2.2)?alt(d,1.6,'d.look2','d.look'):m(f,.3,3.6)?alt(f,1.4,'d.look2','d.look'):m(f,3.6,5.6)?'d.stomp':0,dx:m(f,3.6,5.6)?Math.sin(f*9)*9:0});
  A.item('bird',{id:m(b,.2,2)?alt(b,3,'sparrow.f','sparrow'):m(f,.4,1.8)?alt(f,3,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.4,2,36)});
  [[1.2,'一點點',1100,720],[3.8,'快快長！',900,420],[4.5,'快快長！',1100,350]].forEach(([t,w,x,y],i)=>word(A,w,x,y,hump(t,t+.3,5.6,6,f),i?58:44,...(i?red:gold)));}},
// 4 長得好慢
{bg:'bg.4',FT:6.2,sk:SN(718,948),
 st:{dad:{img:'d.stomp',x:802,y:988,s:.66,T:2.4,go:()=>{lst([.3,.8,1.3],'dong');}},
  turtle:{img:'turtle',x:978,y:988,s:1,ts:1.3,T:3,go:()=>{lst([.4,1.2,2],'blip');}},
  sp:{img:'sp.s2',x:1132,y:916,s:.9,ts:1.15,T:2.4,go:()=>{later_(.4,'blip');}},
  kid:{img:'k.std',x:1286,y:994,s:.5,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',520);}}},
 fgo:()=>{lst([.5,1.1,1.7,2.3],'wood',150);later_(3,'hey',240);later_(4,'owl');later_(5.2,'win');},
 draw(A){const d=A.e('dad'),t=A.e('turtle'),p=A.e('sp'),k=A.e('kid'),f=A.f;
  cloud(A,'c1',720,260,.65);cloud(A,'c2',1250,200,.75);bfly(A,'bf',1060,500,.55);fsh(A,'f1',960,744,.4);A.seek();
  A.item('sp',{r:wig(p,.2,2,5,9),k:1+.07*arc(3.4,4.4,f)});
  const walk=m(f,.3,3.2)?Math.sin((f-.3)*2.2)*70:0;
  A.item('dad',{id:m(d,.2,1.9)?alt(d,3,'d.stomp2','d.stomp'):m(f,.3,3.2)?alt(f,3,'d.stomp2','d.stomp'):m(f,3.2,6)?alt(f,1.2,'d.think2','d.think'):0,dx:walk,dy:-hopA(d,.2,1.8,4,24)-hopA(f,.3,3.2,8,18)});
  A.item('turtle',{id:m(t,.2,2.6)?alt(t,2,'turtle.w','turtle'):0,dx:m(t,.2,2.8)?40*hump(.2,1.6,1.9,2.8,t):0});
  A.item('kid',{id:m(k,.2,1.9)?alt(k,3,'k.wave','k.wave2'):m(f,3,6)?alt(f,1.6,'k.ask','k.std'):0,dy:-hopA(k,.2,1,1,24)});
  [[.8,'一天……',900,330],[2,'兩天……',1100,400]].forEach(([a,w,x,y])=>word(A,w,x,y,hump(a,a+.3,4,4.5,f),48,...gold));
  word(A,'怎麼這麼慢！',990,320,hump(4.3,4.6,5.8,6.2,f),56,...red);}},
// 5 睡不著
{bg:'bg.5',FT:5.8,sk:SN(1180,1004),
 st:{dad:{img:'d.think',x:908,y:992,s:.68,T:2.6,go:()=>{later_(.3,'owl');later_(1.5,'bell');}},
  moon:{img:'moon',x:1262,y:310,s:1,T:2.4,go:()=>{lst([.3,.9],'bell');}},
  lamp:{img:'lamp',x:720,y:953,s:.92,ts:1.3,T:2.4,go:()=>{later_(.3,'puff');later_(.9,'puff');}},
  frog:{img:'frog',x:1094,y:994,s:.7,ts:1.35,T:2.4,go:()=>{lst([.3,1],'quack');}}},
 fgo:()=>{later_(.5,'note',330);later_(1.2,'note',392);later_(2.2,'bell');later_(2.5,'clank');later_(4.8,'win');},
 draw(A){const d=A.e('dad'),mo=A.e('moon'),l=A.e('lamp'),g=A.e('frog'),f=A.f;
  twinkle(A,'st1',790,150);twinkle(A,'st2',1010,240);fire(A,'ff1',1000,560);fire(A,'ff2',740,640);A.seek();
  A.item('moon',{r:wig(mo,.2,2,12,6)});
  A.item('lamp',{id:m(l,.2,2)||m(f,2.2,4.8)?alt(Math.max(l,f),5,'lamp.b','lamp'):0,dy:-hopA(l,.2,.9,1,24)});
  A.item('dad',{id:m(d,.2,1.3)?'d.think2':m(d,1.3,2.3)?'d.aha':m(f,.2,1.4)?'d.think2':m(f,1.4,2.2)?'d.think':m(f,2.2,4.6)?alt(f,1.6,'d.aha','d.aha2'):f>=4.6?'d.aha':0,dy:-hopA(f,2.2,3,1,40)});
  A.item('frog',{id:m(g,.2,1.9)?alt(g,2.6,'frog.p','frog'):0,dy:-hopA(g,.2,1,1,40)-hopA(f,2.3,3,1,44)});
  if(f>=2.2)sparks(A,1000,600,f,2.2,4.6,90);
  word(A,'有了！',1040,520,hump(2.3,2.6,4.6,5.2,f),66,...red);}},
// 6 往上拔
{bg:'bg.6',FT:6.4,sk:SN(690,948),
 st:{dad:{img:'d.pull',x:776,y:984,s:.74,T:2.6,go:()=>{later_(.3,'heave');later_(1.2,'pop');}},
  sp:{img:'sp.s',x:1070,y:962,s:.82,ts:1.15,T:2.4,go:()=>{later_(.4,'blip');}},
  bird:{img:'sparrow',x:1215,y:700,s:.74,ts:1.3,T:2.4,go:()=>{lst([.3,.9],'tweet');}},
  frog:{img:'frog',x:1282,y:994,s:.7,ts:1.35,T:2.4,go:()=>{lst([.3,1],'quack');}}},
 fgo:()=>{lst([.5,1.5,2.5,3.5],'heave');lst([.9,1.9,2.9,3.9],'pop');later_(4.4,'tweet');later_(5.4,'win');},
 draw(A){const d=A.e('dad'),p=A.e('sp'),b=A.e('bird'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',760,180,.7);cloud(A,'c2',1090,290,.6);bfly(A,'bf',900,420,.55);A.seek();
  // 後面那一排一棵一棵變高
  [[700,826,.46,1],[860,818,.46,2],[1190,834,.48,3],[1330,862,.5,4]].forEach(([x,y,s,t])=>A.put(f>=t?'sp.t':'sp.s',x,y,s*(1+.18*arc(t,t+.5,f))));
  A.item('sp',{id:m(p,.3,1.7)?'sp.t2':f>=1.4?'sp.t':0,sy:1+.08*arc(.3,.9,p)+.1*arc(1.4,2,f)});
  const pulling=m(d,.2,2.2)?((d>.9&&d<1.7)?'d.pull2':0):m(f,.3,4.3)?alt(f-.3,2,'d.pull','d.pull2'):f>=4.3?'d.pull2':0;
  A.item('dad',{id:pulling});
  A.item('bird',{id:m(b,.2,2)?alt(b,5,'sparrow.f','sparrow'):m(f,1,4.6)?alt(f,4,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.6,1,110)-hopA(f,1,4,3,70)});
  A.item('frog',{id:m(g,.2,1.9)?alt(g,2.6,'frog.p','frog'):m(f,3,5)?alt(f,2,'frog.p','frog'):0,dy:-hopA(g,.2,1,1,36)});
  [[.8,930,560],[1.8,1090,470],[2.8,900,400],[3.8,1100,560]].forEach(([t,x,y],i)=>word(A,i%2?'長高！':'嘿咻！',x,y,hump(t,t+.2,t+1,t+1.4,f),52,...(i%2?red:gold)));}},
// 7 太陽下山
{bg:'bg.7',FT:6.2,sk:SN(690,948),
 st:{dad:{img:'d.wipe',x:796,y:990,s:.68,T:2.6,go:()=>{later_(.3,'puff');later_(1.3,'puff');}},
  sp:{img:'sp.t',x:1032,y:962,s:.82,ts:1.15,T:2.4,go:()=>{lst([.4,1],'creak');}},
  sun:{img:'sunset',x:1236,y:600,s:.92,T:2.6,go:()=>{lst([.3,1],'bell');}},
  dog:{img:'dog',x:1244,y:985,s:.74,ts:1.2,T:2.4,go:()=>{lst([.3,.8],'hey',600);}}},
 fgo:()=>{later_(.6,'note',523);later_(1.4,'note',440);later_(2.2,'note',392);later_(3.4,'hey',300);later_(5.2,'win');},
 draw(A){const d=A.e('dad'),p=A.e('sp'),s=A.e('sun'),g=A.e('dog'),f=A.f;
  cloud(A,'c1',730,190,.7,'cloud');cloud(A,'c2',1070,280,.6);bird(A,'b1',920,400,.5);A.seek();
  A.item('sun',{dy:(m(s,.2,2.4)?-40*arc(.2,2.2,s):0)+(f>0?64*ss(.3,3.4,f):0),k:1+.08*arc(.2,2.2,s)});
  [[700,826,.46],[860,818,.46],[1170,836,.48],[1330,862,.5]].forEach(([x,y,s])=>A.put('sp.t',x,y,s));
  A.item('sp',{r:wig(p,.2,2.2,6,5),id:m(p,.3,2)?alt(p,2,'sp.t2','sp.t'):0});
  A.item('dad',{id:m(d,.2,2.2)?alt(d,2.4,'d.wipe2','d.wipe'):m(f,.3,2.8)?alt(f,2,'d.wipe2','d.wipe'):m(f,2.8,6.2)?alt(f,1.4,'d.proud','d.proud2'):f>=6.2?'d.proud':0,dy:-hopA(f,2.8,4,2,22)});
  A.item('dog',{id:m(g,.2,2)?alt(g,3,'dog.b','dog'):m(f,2.4,4.6)?alt(f,2,'dog.b','dog'):0,dy:-hopA(g,.2,1,1,30)});
  word(A,'長高了！',950,500,hump(3,3.3,5.4,6,f),58,...red);}},
// 8 回到家
{bg:'bg.8',FT:6.6,sk:SN(944,424),
 st:{dad:{img:'d.sit',x:842,y:987,s:.72,T:2.8,go:()=>{lst([.3,.6,.9],'wood',200);later_(1.6,'puff');}},
  kid:{img:'k.std',x:1042,y:994,s:.52,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',520);}},
  table:{img:'table',x:1236,y:986,s:.82,T:2.4,go:()=>{later_(.3,'puff');later_(.9,'yum');}},
  lamp:{img:'lamp',x:760,y:523,s:.9,ts:1.25,T:2.4,go:()=>{lst([.3,.9],'puff');}}},
 fgo:()=>{later_(.5,'hey',220);later_(1.3,'hey',280);later_(3,'hey',640);later_(3.2,'dong');later_(5.6,'win');},
 draw(A){const d=A.e('dad'),k=A.e('kid'),t=A.e('table'),l=A.e('lamp'),f=A.f;
  A.hit('win',934,234,212,184,'owl');A.hit('corn',1262,140,136,130,'rattle','玉米搖呀搖。');
  const wk=A.wob('win'),ck=A.wob('corn');if(wk)twinkle(A,'__t',990,290);if(ck)sparks(A,1330,220,A.t%3,0,3,70);
  A.seek();
  A.item('lamp',{id:m(l,.2,2)||m(f,.3,4)?alt(Math.max(l,f),4,'lamp.b','lamp'):0,dy:-hopA(l,.2,.9,1,18)});
  A.item('dad',{id:m(d,.2,2.2)?alt(d,3,'d.sit2','d.sit'):m(f,.3,5)?'d.sitsay':f>=5?'d.sit2':0});
  A.item('kid',{id:m(k,.2,1.9)?'k.ask':m(f,.5,2.8)?'k.ask':m(f,2.8,6)?'k.wow':f>=6?'k.wow':0,dy:-hopA(k,.2,1,1,26)-hopA(f,2.9,4.3,2,60)});
  A.item('table',{dy:-hopA(t,.2,.9,1,14)});
  if(A.on('table')&&!thumb){const q=m(t,.2,2.2)?1:.45;const c=A.c;c.save();c.strokeStyle='#fffaf0';c.lineWidth=8;c.lineCap='round';for(let i=0;i<3;i++){const x=1192+i*26,p=(A.t*.7+i*.33)%1;c.globalAlpha=Math.sin(p*Math.PI)*q;c.beginPath();c.moveTo(x,888-p*46);c.quadraticCurveTo(x+12,870-p*46,x,852-p*46);c.stroke();}c.restore();}
  word(A,'今天累壞了！',1000,560,hump(.5,.8,2.4,2.8,f),50,...gold);word(A,'我幫秧苗長高了！',1000,490,hump(1.4,1.7,4,4.5,f),52,...red);word(A,'什麼？！',1110,620,hump(3,3.3,5.6,6.2,f),52,...blue);}},
// 9 快去看看
{bg:'bg.9',FT:6.4,sk:SN(680,950),dark:1,
 st:{kid:{img:'k.run',x:784,y:992,s:.6,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',420);}},
  wa:{img:'sp.w',x:1056,y:962,s:1,T:2.4,go:()=>{later_(.4,'dip');}},
  dog:{img:'dog',x:1270,y:986,s:.72,ts:1.2,T:2.4,go:()=>{lst([.3,.8],'hey',620);}},
  moon:{img:'moon',x:1262,y:300,s:.96,T:2.4,go:()=>{lst([.3,.9],'bell');}}},
 fgo:()=>{lst([.3,.6,.9,1.2,1.5],'wood',420);later_(2,'hey',700);later_(2.2,'dong');later_(4,'owl');later_(5.6,'win');},
 draw(A){const k=A.e('kid'),w=A.e('wa'),g=A.e('dog'),mo=A.e('moon'),f=A.f;
  twinkle(A,'st1',800,160);twinkle(A,'st2',1050,230);fire(A,'ff1',960,620);fire(A,'ff2',700,560);A.seek();
  A.item('moon',{r:wig(mo,.2,2,12,6)});
  [[720,832,.46],[900,820,.44],[1210,836,.46],[1340,880,.5]].forEach(([x,y,s])=>A.put('sp.w',x,y,s));
  A.item('wa',{id:m(w,.3,2)?alt(w,2.4,'sp.w2','sp.w'):0});
  const go=f>0?ss(.3,1.8,f)*92:0,running=m(f,.3,1.8);
  A.item('kid',{id:m(k,.2,2)?alt(k,4,'k.run2','k.run'):running?alt(f,4,'k.run2','k.run'):m(f,1.8,4)?'k.wow':f>=4?'k.sad':0,dx:go,dy:-hopA(k,.2,2,4,26)-hopA(f,.3,1.8,4,26)});
  A.item('dog',{id:m(g,.2,2)?alt(g,3,'dog.b','dog'):m(f,.3,2.6)?alt(f,3,'dog.b','dog'):0,dy:-hopA(g,.2,1.4,2,26)-hopA(f,.5,2,3,30)});
  word(A,'哎呀！',1000,520,hump(2,2.3,3.8,4.3,f),64,...red);word(A,'秧苗枯掉了',1000,520,hump(4.3,4.6,5.8,6.4,f),52,...blue);}},
// 10 根要抓緊
{bg:'bg.10',FT:6.8,sk:SN(672,944),
 st:{dad:{img:'d.sad',x:740,y:990,s:.64,T:2.6,go:()=>{later_(.4,'hey',160);}},
  kid:{img:'k.hug',x:896,y:996,s:.5,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',520);}},
  root:{img:'root.a',x:1092,y:980,s:1.02,T:2.8,go:()=>{lst([.4,.8,1.2],'blip');later_(1.6,'water');}},
  worm:{img:'worm',x:1276,y:988,s:.92,ts:1.3,T:2.4,go:()=>{lst([.3,.9],'squeak');}}},
 fgo:()=>{later_(.8,'water');later_(2.2,'bell');later_(3.6,'note',440);later_(4.4,'note',523);later_(5.6,'win');},
 draw(A){const d=A.e('dad'),k=A.e('kid'),r=A.e('root'),w=A.e('worm'),f=A.f;
  cloud(A,'c1',740,180,.7);cloud(A,'c2',1240,300,.6);bfly(A,'bf',980,460,.55);A.seek();
  [[700,832,.46],[860,822,.44],[1200,836,.46],[1340,880,.5]].forEach(([x,y,s])=>A.put('sp.w',x,y,s));
  A.item('dad',{id:m(d,.2,2.2)?alt(d,1.4,'d.sad2','d.sad'):m(f,.3,2.4)?'d.sad2':m(f,4,6.8)?'d.nod':f>=6.8?'d.nod':0});
  A.item('kid',{id:m(k,.2,2)?alt(k,2,'k.hug2','k.hug'):m(f,.3,2)?'k.hug2':m(f,2,4.6)?'k.ask':f>=4.6?'k.hug2':0,dy:-hopA(k,.2,1,1,20)});
  A.item('root',{id:m(r,.9,2.4)||f>=1.6?'root.b':0,k:1+.08*arc(.9,1.5,r)+.1*arc(1.6,2.2,f)});
  A.item('worm',{id:m(w,.2,2)?alt(w,3,'worm.b','worm'):m(f,2,4)?alt(f,2,'worm.b','worm'):0});
  if(f>=1.6)sparks(A,1092,870,f,1.6,4,110);
  word(A,'根在喝水',1090,660,hump(2,2.3,3.8,4.3,f),50,...blue);word(A,'要抓緊泥土',1000,370,hump(4.2,4.5,6.2,6.8,f),54,...gold);}},
// 11 重新種
{bg:'bg.11',FT:7,sk:SN(690,948),
 st:{dad:{img:'d.sow',x:822,y:990,s:.66,T:2.6,go:()=>{lst([.3,.9,1.5],'puff');}},
  kid:{img:'k.water',x:1098,y:994,s:.54,ts:1.1,T:2.4,go:()=>{later_(.5,'water');later_(1.1,'water');}},
  sun:{img:'sun.o',x:748,y:300,s:.82,T:2.6,go:()=>{lst([.3,.9,1.5],'bell');}},
  rain:{img:'rc',x:1236,y:290,s:1,T:2.6,go:()=>{lst([.3,.8,1.3],'dip');}}},
 fgo:()=>{lst([.4,1,1.6,2.2],'dip');[2.8,3.4,4,4.6].forEach((t,i)=>later_(t,'note',440+i*110));later_(5.8,'win');},
 draw(A){const d=A.e('dad'),k=A.e('kid'),s=A.e('sun'),r=A.e('rain'),f=A.f;
  cloud(A,'c1',950,200,.6);bfly(A,'bf',980,480,.55);bfly(A,'bf2',1110,430,.5);A.seek();
  if(f>0)[[706,838,.48,2.6],[900,826,.46,3],[1010,890,.55,3.4],[1200,842,.48,3.8],[1300,946,.62,4.2],[930,976,.66,4.6]].forEach(([x,y,sc,t])=>sprout(A,'sp.s',x,y,sc,(f-t)/.7));
  A.put('sunr',748,300,.82,(s>=0?ss(.2,2.2,s):0)*360+(f>0?ss(.3,5,f)*360:0));
  A.item('sun',{id:m(s,.2,2)||m(f,.3,6)?'sun':0});
  A.item('rain',{id:m(r,.2,2.2)||m(f,.3,3)?'rc.r':0,r:wig(r,.2,1.8,4,8),dy:-hopA(r,.2,1.2,2,20)});
  if(A.on('rain')){rain(A,1236,350,r,.3,2.2,130,420);rain(A,1236,350,f,.4,3,140,540);rain(A,1000,330,f,1,3,300,560);}
  A.item('dad',{id:m(d,.2,2.2)?alt(d,1.8,'d.sow2','d.sow'):m(f,.3,2.6)?alt(f,1.7,'d.sow2','d.sow'):f>=4.4?'d.clap':0});
  seeds(A,912,758,d,.4,2.2);seeds(A,912,758,f,.3,2.6);
  A.item('kid',{id:m(k,.2,2)?alt(k,2,'k.water2','k.water'):m(f,.6,3)?alt(f,1.6,'k.water2','k.water'):f>=4.4?'k.joy':0,dy:-hopA(f,4.6,6.2,3,24)});
  if(A.on('kid'))drops(A,1190,880,k,.6,1.9,5,40,30,1.1);
  word(A,'這次不拔了',1000,370,hump(.6,.9,2.6,3,f),52,...gold);word(A,'慢慢長，我等你',1000,440,hump(3.4,3.7,6.4,7,f),54,...red);}},
// 12 稻子熟了
{bg:'bg.12',FT:7,sk:SN(1180,840,.56),
 st:{rice:{img:'rice',x:772,y:985,s:.9,T:2.4,go:()=>{lst([.3,1],'puff');}},
  dad:{img:'d.rice',x:944,y:994,s:.66,T:2.4,go:()=>{lst([.3,.9],'heave');later_(1.3,'laugh');}},
  kid:{img:'k.std',x:1100,y:996,s:.5,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',560);later_(.9,'laugh');}},
  bowl:{img:'bowl',x:1262,y:986,s:.8,ts:1.2,T:2.4,go:()=>{later_(.3,'yum');}},
  bird:{img:'sparrow',x:1226,y:680,s:.76,ts:1.3,T:2.4,go:()=>{lst([.3,.9,1.5],'tweet');}}},
 fgo:()=>{later_(.5,'bell');later_(1,'note',523);later_(1.5,'note',659);later_(2,'note',784);later_(2.6,'laugh');later_(4,'tweet');later_(5.8,'win');},
 draw(A){const r=A.e('rice'),d=A.e('dad'),k=A.e('kid'),w=A.e('bowl'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',720,170,.7);cloud(A,'c2',1090,300,.6);bfly(A,'bf',900,440,.55);bfly(A,'bf2',1100,520,.5);A.seek();
  A.item('rice',{r:wig(r,.2,2.2,6,5)+wig(f,.4,5,3,4)});
  A.item('dad',{id:m(d,.2,2)?alt(d,2,'d.rice2','d.rice'):m(f,.3,5.6)?alt(f,1.6,'d.rice2','d.rice'):0,dy:-hopA(d,.2,1.4,2,20)});
  A.item('kid',{id:m(k,.2,1.9)?alt(k,2.6,'k.joy','k.joy2'):m(f,.3,5.6)?alt(f,2,'k.joy','k.joy2'):f>=5.6?'k.joy':0,dy:-hopA(k,.2,1.4,2,44)-hopA(f,.5,5,6,40)});
  A.item('bowl',{dy:-hopA(w,.2,.9,1,22)});
  if(A.on('bowl')&&!thumb){const q=m(w,.2,2.2)?1:.4;const c=A.c;c.save();c.strokeStyle='#fffaf0';c.lineWidth=8;c.lineCap='round';for(let i=0;i<3;i++){const x=1240+i*28,p=(A.t*.7+i*.33)%1;c.globalAlpha=Math.sin(p*Math.PI)*q;c.beginPath();c.moveTo(x,834-p*46);c.quadraticCurveTo(x+12,816-p*46,x,798-p*46);c.stroke();}c.restore();}
  A.item('bird',{id:m(b,.2,2)?alt(b,4,'sparrow.f','sparrow'):m(f,1,5)?alt(f,3,'sparrow.f','sparrow'):0,dy:-hopA(b,.2,1.6,2,60)-hopA(f,1,4,4,44)});
  if(f>=1)confetti(A,f,1,6.8);if(f>=2.6)hearts(A,980,720,f,2.6,5);
  word(A,'長大了！',1000,320,hump(2.2,2.5,6,6.8,f),66,...red);}}
]});}

START();
