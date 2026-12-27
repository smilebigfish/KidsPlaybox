// 《盲人摸象》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 elephant.js、humans.js、poses.js、things.js、critters.js、bg.js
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
const lf=(A,n,x,y,id='leaf')=>A.sc(n,id,x,y,1.4,{swing:30,r:-32+Math.sin(A.t*1.4+x)*8,fx:['puff']});

const fish=(A,n,x,y,s=.5)=>A.sc(n,'fish',x,y+Math.sin(A.t*1.3+x)*4,s,{id2:'fish.j',hop:40,fx:['water']});
const TK=(x,y=1004,s=.6)=>({img:'turtle',hap:'turtle.w',x,y,s});
// 兩張姿勢輪流
const two=(e,sp,a,b)=>alt(Math.max(e,0),sp,a,b);
const LB=(x,y,s=.55)=>({img:'lady',hap:'lady.w',x,y,s});
const BUB=.92;
// 摸大象的一頁共用：朋友摸一摸、想像的東西跳一下。rest 是停著的姿勢
const feel=(A,id,pose,a,f,from=9)=>A.item(id,{id:m(a,.2,2.2)?two(a,1.8,pose+'2',pose):m(f,.2,from)?two(f,1.6,pose+'2',pose):0});
const think=(A,id,o,f,t0=1)=>A.item(id,{dy:-hopA(o,.2,1.6,2,28)-hopA(f,t0,t0+1.2,2,30),r:wig(o,.2,1.8,4,8),k:1+hopA(f,t0,t0+1.2,1,.08)});
const say=(A,t,f,x=1000,y=330,a=2.4,b=5.6,col=gold)=>word(A,t,x,y,hump(a,a+.3,b-.4,b,f),56,...col);
BOOK({side:'#7a9a70',tray:'#f4e4c0',pages:[
// 1 大樹下的朋友
{bg:'bg.1',FT:5.6,sk:LB(1038,640,.5),gap:172,
 st:{gr:{img:'gr.std',x:702,y:998,s:.68,T:2.4,go:()=>{later_(.3,'note',440);}},
  tu:{img:'tu.std',x:850,y:998,s:.68,T:2.4,go:()=>{later_(.3,'hey',300);}},
  ch:{img:'ch.std',x:1000,y:998,s:.68,T:2.4,go:()=>{lst([.3,.8],'wood',260);}},
  hu:{img:'hu.std',x:1148,y:998,s:.68,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',520);}},
  bi:{img:'bi.std',x:1292,y:998,s:.68,T:2.4,go:()=>{later_(.3,'blip');}}},
 fgo:()=>{lst([.4,.9,1.4],'wood',520);later_(2.4,'laugh');later_(4.4,'win');},
 draw(A){const a=A.e('gr'),b=A.e('tu'),c=A.e('ch'),d=A.e('hu'),e=A.e('bi'),f=A.f;
  cloud(A,'c1',720,130,.6);cloud(A,'c2',1270,110,.55);bird(A,'b1',830,500,.5);bfly(A,'bf',1180,560,.5);A.seek();
  const clap=(t)=>two(t,4,'clap','clap2');
  A.item('gr',{id:m(a,.2,2.2)?two(a,2,'gr.think2','gr.think'):m(f,.3,4.2)?'gr.'+clap(f):f>=4.2?'gr.joy':0});
  A.item('tu',{id:m(b,.2,2.2)?two(b,3,'tu.wave','tu.wave2'):m(f,.3,4.2)?'tu.'+clap(f):f>=4.2?'tu.joy':0,dy:-hopA(b,.3,1.6,2,24)});
  A.item('ch',{id:m(c,.2,2)?two(c,3,'ch.belly','ch.belly2'):m(f,.3,4.2)?'ch.'+clap(f):f>=4.2?'ch.joy':0,dy:-hopA(c,.3,1.5,3,14)});
  A.item('hu',{id:m(d,.2,2)?two(d,4,'hu.clap','hu.clap2'):m(f,.3,4.2)?'hu.'+clap(f):f>=4.2?'hu.joy':0});
  A.item('bi',{id:m(e,.2,2.2)?two(e,1.6,'bi.hear2','bi.hear'):m(f,.3,4.2)?'bi.'+clap(f):f>=4.2?'bi.joy':0});
  say(A,'我們是好朋友！',f);if(f>=2)hearts(A,1000,640,f,2,5.4);}},
// 2 咚咚咚
{bg:'bg.2',FT:6,sk:LB(668,604,.5),gap:200,
 st:{ele:{img:'ele',x:1050,y:1000,s:.84,T:2.6,go:()=>{lst([.3],'bell');lst([.5,1.1],'wood',180);}},
  km:{img:'km.std',x:716,y:998,s:.57,T:2.4,go:()=>{later_(.3,'hey',320);}},
  bi:{img:'bi.std',x:1296,y:998,s:.57,T:2.4,go:()=>{later_(.3,'blip');}},
  bird:{img:'bird',x:1110,y:612,s:.75,ts:1.2,T:2.2,go:()=>{lst([.2,.7],'squeak');}}},
 fgo:()=>{lst([.3,.9,1.5],'wood',150);later_(2.2,'bell');later_(3.4,'laugh');later_(4.8,'win');},
 draw(A){const a=A.e('ele'),b=A.e('km'),c=A.e('bi'),d=A.e('bird'),f=A.f;
  cloud(A,'c1',760,130,.6);cloud(A,'c2',1270,150,.55);bfly(A,'bf',900,420,.55);A.sc('dk','duck',712,664,.34,{id2:'duck.f',hop:40,fx:['quack']});A.seek();
  const stomp=hopA(f,.3,2,3,16);
  A.item('ele',{id:m(a,.3,2.2)?'ele.up':m(f,2.2,4.6)?two(f,1.6,'ele.up','ele.upf'):f>=4.6?'ele.blink':0,dy:-hopA(a,.3,1.5,2,12)-stomp});
  A.item('km',{id:m(b,.2,2.2)?two(b,3,'km.wave','km.wave2'):m(f,2,4.8)?'km.point':f>=4.8?'km.wave':0});
  A.item('bi',{id:m(c,.2,2.2)?two(c,1.6,'bi.hear2','bi.hear'):m(f,.3,2)?'bi.hear':m(f,2.2,3.6)?'bi.open':f>=3.6?'bi.joy':0,dy:-hopA(f,2.3,3.2,1,34)});
  A.item('bird',{id:m(d,.2,1.9)?two(d,4,'bird.f','bird.w'):m(f,2.2,4.4)?two(f,4,'bird.w','bird.f'):0,dx:wig(d,.2,1.9,18,5),dy:-hopA(d,.2,1.8,2,34)-hopA(f,2.3,4.2,2,60)});
  ['咚','咚','咚'].forEach((t,i)=>word(A,t,880+i*110,430-i*26,hump(.3+i*.5,.45+i*.5,1.9,2.2,f),62,...blue));
  word(A,'叭！',930,470,hump(2.3,2.5,3.6,4,f),70,...red);say(A,'大象來囉！',f,1000,340,4.2,6);}},
// 3 先打招呼
{bg:'bg.3',FT:6,sk:LB(668,420,.5),gap:200,
 st:{ban:{img:'ban',x:995,y:1000,s:.9,T:2.2,go:()=>{lst([.3,.8],'wood',380);}},
  km:{img:'km.std',x:1285,y:998,s:.72,T:2.4,go:()=>{later_(.3,'hey',320);}},
  gr:{img:'gr.std',x:706,y:998,s:.72,T:2.4,go:()=>{later_(.4,'note',440);}},
  ch:{img:'ch.std',x:850,y:998,s:.7,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',520);}}},
 fgo:()=>{later_(.6,'blip');lst([1.6,2.1,2.6],'wood',300);later_(3.2,'laugh');later_(4.8,'win');},
 draw(A){const a=A.e('ban'),b=A.e('km'),c=A.e('gr'),d=A.e('ch'),f=A.f;
  cloud(A,'c1',780,110,.6);cloud(A,'c2',1230,120,.55);bird(A,'b1',1020,300,.5);bfly(A,'bf',760,520,.55);
  const near=m(a,.2,2)||m(b,.2,2)||m(c,.2,2)||m(d,.2,2);
  A.put(m(f,.8,5.2)?'ele.eat':f>=5.2||near?'ele.blink':'ele',1215,1005,.85);A.seek();
  A.item('ban',{dy:-hopA(a,.2,1.6,2,56)-hopA(f,.2,.8,1,30),r:wig(a,.2,1.8,7,10)});
  A.item('km',{id:m(b,.2,2.2)?two(b,2,'km.open','km.wave'):m(f,.3,4.4)?'km.open':f>=4.4?'km.wave':0});
  A.item('gr',{id:m(c,.2,2.2)?two(c,3,'gr.wave','gr.wave2'):m(f,.3,3)?two(f,2.4,'gr.wave','gr.wave2'):f>=3?'gr.joy':0});
  A.item('ch',{id:m(d,.2,2.2)?two(d,4,'ch.clap','ch.clap2'):m(f,1.6,5)?two(f,3,'ch.clap','ch.clap2'):f>=5?'ch.joy':0,dy:-hopA(f,3.2,4.6,3,18)});
  word(A,'大象你好！',820,470,hump(.3,.6,2.4,2.8,f),52,...gold);word(A,'啊嗚！',1010,480,hump(2.6,2.9,4,4.4,f),56,...red);}},
// 4 摸到一條腿
{bg:'bg.4',FT:5.8,sk:LB(668,470,.55),gap:200,
 st:{bi:{img:'bi.leg',x:1000,y:998,s:.8,T:2.6,go:()=>{lst([.4,1.2],'puff');}},
  pil:{img:'pil',x:1095,y:440,s:BUB,T:2.2,go:()=>{lst([.3],'bell');}},
  mouse:{img:'mouse',x:706,y:1000,s:.75,ts:1.15,T:2.2,go:()=>{lst([.3,.7],'squeak');}},
  flw:{img:'redf',x:1292,y:1004,s:.85,T:2.2,go:()=>{lst([.3],'blip');}}},
 fgo:()=>{lst([.4,1.2,2],'puff');later_(2.4,'bell');later_(3.6,'laugh');later_(4.6,'win');},
 draw(A){const a=A.e('bi'),o=A.e('pil'),c=A.e('mouse'),d=A.e('flw'),f=A.f;
  cloud(A,'c1',720,120,.6);cloud(A,'c2',1270,130,.55);bird(A,'b1',870,330,.5);bfly(A,'bf',690,760,.5);
  A.put(m(a,.4,2.2)||m(f,.6,4.8)?'ele.blink':'ele',930,1005,1.15);A.seek();
  feel(A,'bi','bi.leg',a,f);
  think(A,'pil',o,f,2);
  A.item('mouse',{id:m(c,.2,1.9)?two(c,3,'mouse.w','mouse'):m(f,2,4.6)?'mouse.w':0,dy:-hopA(c,.3,1.6,3,30)-hopA(f,2.4,4,3,24)});
  A.item('flw',{r:wig(d,.2,1.9,12,9)+wig(f,2,4.2,9,7)});
  say(A,'像一根大柱子！',f,1000,340,2.4,5.8);}},
// 5 摸到耳朵
{bg:'bg.5',FT:5.8,sk:LB(668,560,.55),gap:200,
 st:{tu:{img:'tu.ear',x:1180,y:998,s:.8,T:2.6,go:()=>{lst([.4,1.2],'puff');}},
  fan:{img:'fan',x:1222,y:460,s:BUB,T:2.2,go:()=>{lst([.3],'bell');lst([.6,1.2],'puff');}},
  bfly:{img:'bfly',x:712,y:560,s:.85,T:2.4,go:()=>{lst([.3],'note',700);}},
  frog:{img:'frog',x:712,y:1000,s:.85,T:2.2,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{lst([.3,.9,1.5,2.1],'puff');later_(2.4,'bell');later_(3.6,'laugh');later_(4.6,'win');},
 draw(A){const a=A.e('tu'),o=A.e('fan'),c=A.e('bfly'),d=A.e('frog'),f=A.f;
  cloud(A,'c1',760,130,.6);cloud(A,'c2',1120,110,.55);bird(A,'b1',960,360,.5);lf(A,'lf',850,420);
  A.put(m(f,.4,4.8)?two(f,2.4,'ele.flap','ele.blink'):m(a,.5,2.2)?two(a,2,'ele.flap','ele.blink'):'ele',1094,1005,1.15);A.seek();
  feel(A,'tu','tu.ear',a,f);
  A.item('fan',{r:wig(o,.2,2,18,9)+wig(f,.4,3.8,20,9),dy:-hopA(o,.2,1,1,20)});
  A.item('bfly',{id:m(c,.2,2.2)?two(c,8,'bfly.b','bfly'):m(f,.3,3.6)?two(f,8,'bfly.b','bfly'):0,dx:run(c,.1,.5,1.8,2.2)*Math.sin(c*3.6)*70+wig(f,.4,3.6,26,8),dy:-hopA(c,.2,2.2,2,80)-hopA(f,.4,3.6,3,60)});
  A.item('frog',{id:m(d,.2,1.9)?two(d,2,'frog.p','frog'):m(f,2,4.6)?two(f,2,'frog.p','frog'):0,dy:-hopA(d,.3,1.5,2,44)});
  ['呼','呼'].forEach((t,i)=>word(A,t,780+i*110,640-i*40,hump(.5+i*.4,.7+i*.4,2,2.4,f),50,...blue));
  say(A,'像一把大扇子！',f,1000,300,2.4,5.8);}},
// 6 摸到尾巴
{bg:'bg.6',FT:5.8,sk:LB(1318,400,.5),gap:200,
 st:{hu:{img:'hu.tail',x:1220,y:998,s:.8,T:2.6,go:()=>{lst([.4,1.1,1.8],'wood',480);}},
  rope:{img:'rope',x:1190,y:500,s:BUB,T:2.2,go:()=>{lst([.3],'bell');}},
  duck:{img:'duck',x:712,y:992,s:.75,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'quack');}},
  dfly:{img:'dfly',x:720,y:520,s:.95,ts:1.1,T:2.4,go:()=>{lst([.3],'note',700);}}},
 fgo:()=>{lst([.3,.9,1.5,2.1],'wood',420);later_(2.4,'bell');later_(3.6,'laugh');later_(4.6,'win');},
 draw(A){const a=A.e('hu'),o=A.e('rope'),c=A.e('duck'),d=A.e('dfly'),f=A.f;
  cloud(A,'c1',760,120,.6);cloud(A,'c2',1090,160,.55);fsh(A,'f1',1010,975,.32);
  // 尾巴甩一甩：大象和阿姨的手一起換圖，才不會脫手
  const sw=(m(a,.3,2.3)&&two(a,1.6,0,1))||(m(f,.3,4.5)&&two(f,1.8,0,1));
  A.put(sw?'ele.tail':(m(f,3,5)?'ele.blink':'ele'),806,1005,.95);A.seek();
  A.item('hu',{id:sw?'hu.tail2':0});
  think(A,'rope',o,f,2);
  A.item('duck',{id:m(c,.2,1.9)?two(c,4,'duck.f','duck'):m(f,2,4.4)?two(f,4,'duck.f','duck'):0,dx:wig(c,.2,1.9,14,4),dy:-hopA(f,2.4,3.8,2,22)});
  A.item('dfly',{id:m(d,.2,2.2)?two(d,8,'dfly.b','dfly'):m(f,.3,3.6)?two(f,8,'dfly.b','dfly'):0,dx:run(d,.1,.5,1.8,2.2)*Math.sin(d*3.4)*66,dy:-hopA(d,.2,2.2,2,60)-hopA(f,.4,3.6,3,50)});
  say(A,'像一條長繩子！',f,930,330,2.4,5.8);}},
// 7 摸到肚子
{bg:'bg.7',FT:5.8,sk:LB(1318,700,.5),gap:200,
 st:{ch:{img:'ch.belly',x:1040,y:998,s:.8,T:2.6,go:()=>{lst([.4,1.2],'wood',220);}},
  wal:{img:'wal',x:1040,y:450,s:BUB,T:2.2,go:()=>{lst([.3],'bell');}},
  dog:{img:'dog',x:690,y:1002,s:.66,T:2.2,go:()=>{lst([.3,.8],'quack');}},
  flw:{img:'sunf',x:1288,y:1004,s:.9,T:2.2,go:()=>{lst([.3],'blip');}}},
 fgo:()=>{lst([.4,1.2,2],'wood',220);later_(2.4,'bell');later_(3.6,'laugh');later_(4.6,'win');},
 draw(A){const a=A.e('ch'),o=A.e('wal'),c=A.e('dog'),d=A.e('flw'),f=A.f;
  cloud(A,'c1',780,150,.6);cloud(A,'c2',1260,140,.55);bird(A,'b1',1300,330,.5);bfly(A,'bf',720,400,.55);
  A.put(m(a,.4,2.2)||m(f,.6,4.8)?'ele.blink':'ele',950,1005,1.15);A.seek();
  feel(A,'ch','ch.belly',a,f);
  think(A,'wal',o,f,2);
  A.item('dog',{id:m(c,.2,1.9)?two(c,4,'dog.w','dog'):m(f,2,4.6)?two(f,3,'dog.w','dog'):0,dy:-hopA(c,.2,1.5,3,30)});
  A.item('flw',{r:wig(d,.2,1.9,10,9)+wig(f,2,4.2,8,7)});
  word(A,'嘿咻！',820,520,hump(.4,.7,2,2.4,f),52,...blue);say(A,'像一面高高的牆！',f,1000,300,2.4,5.8);}},
// 8 摸到鼻子
{bg:'bg.8',FT:6,sk:LB(1318,380,.5),gap:200,
 st:{gr:{img:'gr.trunk',x:805,y:998,s:.8,T:2.6,go:()=>{lst([.4,1.2],'puff');}},
  hos:{img:'hos',x:768,y:440,s:BUB,T:2.4,go:()=>{lst([.3,1],'water');}},
  duck:{img:'duck',x:1290,y:992,s:.75,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'quack');}},
  pail:{img:'pail',x:686,y:1002,s:.72,ts:1.45,T:2.2,go:()=>{lst([.3,.9],'water');}}},
 fgo:()=>{lst([1.4,2,2.6,3.2],'water');later_(3,'laugh');later_(4.8,'win');},
 draw(A){const a=A.e('gr'),o=A.e('hos'),c=A.e('duck'),d=A.e('pail'),f=A.f;
  cloud(A,'c1',940,120,.6);cloud(A,'c2',1280,140,.55);fsh(A,'f1',1010,742,.36);
  const spray=m(f,1.2,5);
  A.put(spray?'ele.up':m(a,.4,2.2)||f>=5?'ele.blink':'ele',1251,1005,1.15);A.seek();
  if(m(f,1.2,5)){A.item('gr',{id:two(f,2,'gr.joy','gr.open')});}else feel(A,'gr','gr.trunk',a,0);
  A.item('hos',{dy:-hopA(o,.2,1.6,2,24)-ss(.9,1.3,f)*(1-ss(5,5.6,f))*185,r:wig(o,.2,1.8,6,9)});drops(A,A.on('hos')?843:-999,395,o,.3,2,7,60,90,1);
  A.item('duck',{id:m(c,.2,1.9)?two(c,4,'duck.f','duck'):m(f,1.6,5)?two(f,4,'duck.f','duck'):0,dy:-hopA(c,.3,1.4,2,20)-hopA(f,2,4.4,4,24)});
  A.item('pail',{r:wig(d,.2,1.7,8,11)});drops(A,A.on('pail')?686:-999,930,d,.2,1.8,7,60,90,1);
  if(spray){drops(A,790,455,f,1.3,4.8,16,170,100,1.7);drops(A,780,560,f,1.6,5,12,140,60,1.3);}
  say(A,'像一條大水管！',f,1150,300,2.4,6);word(A,'嘩啦啦！',1010,400,hump(1.4,1.7,3,3.4,f),56,...blue);}},
// 9 怎麼不一樣
{bg:'bg.9',FT:6.4,sk:LB(668,420,.5),gap:172,dark:0,
 st:{pil:{img:'pil.o',x:706,y:580,s:.95,T:2,go:()=>{later_(.2,'note',520);}},
  fan:{img:'fan.o',x:852,y:540,s:.9,T:2,go:()=>{later_(.2,'note',580);lst([.6],'puff');}},
  rope:{img:'rope.o',x:990,y:585,s:.95,T:2,go:()=>{later_(.2,'note',660);}},
  wal:{img:'wal.o',x:1130,y:570,s:.82,T:2,go:()=>{later_(.2,'note',740);}},
  hos:{img:'hos.o',x:1270,y:575,s:.72,T:2.2,go:()=>{later_(.2,'note',820);lst([.6],'water');}}},
 fgo:()=>{lst([.4,1.1,1.8,2.5,3.2],'wood',440);later_(4,'pop');later_(5,'win');},
 draw(A){const f=A.f,ids=['pil','fan','rope','wal','hos'],who=['bi','tu','hu','ch','gr'];
  cloud(A,'c1',760,140,.6);cloud(A,'c2',1270,120,.55);bird(A,'b1',1010,160,.45);
  who.forEach((w,i)=>{const e=A.e(ids[i]),t=.3+i*.7;A.put(m(e,.2,1.5)?(w+(Math.floor(e*3)%2?'.wave2':'.wave')):m(f,t,t+.7)?w+'.point':f>=4?w+'.think'+(f>=5?'':'2'):w+'.think',700+i*150,998,.66);});
  A.seek();
  ids.forEach((id,i)=>{const e=A.e(id),t=.3+i*.7;A.item(id,{dy:-hopA(e,.2,1.5,2,40)-hopA(f,t,t+.8,1,50),r:wig(e,.2,1.6,8,9),k:1+hopA(f,t,t+.8,1,.16)});});
  say(A,'咦？怎麼都不一樣？',f,1000,350,4,6.4,red);}},
// 10 換一換
{bg:'bg.10',FT:6,sk:LB(668,590,.5),gap:200,
 st:{tu:{img:'tu.p10',x:1305,y:998,s:.68,T:2.6,go:()=>{lst([.4,1.2],'wood',300);}},
  bi:{img:'bi.p10',x:712,y:998,s:.68,T:2.6,go:()=>{lst([.4,1.2],'puff');}},
  km:{img:'km.std',x:1085,y:998,s:.68,T:2.4,go:()=>{later_(.3,'hey',320);}},
  bird:{img:'bird',x:1180,y:640,s:.72,ts:1.25,T:2.2,go:()=>{lst([.2,.7],'squeak');}}},
 fgo:()=>{lst([.3,1.1],'wood',440);later_(2,'bell');later_(3.4,'laugh');later_(4.8,'win');},
 draw(A){const a=A.e('tu'),b=A.e('bi'),c=A.e('km'),d=A.e('bird'),f=A.f;
  cloud(A,'c1',870,140,.6);cloud(A,'c2',1270,120,.55);lf(A,'lf',700,440);
  A.put(m(a,.4,2)||m(b,.4,2)||m(f,.5,5)?'ele.blink':'ele',1050,1005,1);A.seek();
  feel(A,'tu','tu.p10',a,f);feel(A,'bi','bi.p10',b,f);
  A.item('km',{id:m(c,.2,2.2)?two(c,2,'km.open','km.wave'):m(f,1.8,4.4)?'km.point':f>=4.4?'km.open':0});
  A.item('bird',{id:m(d,.2,1.9)?two(d,4,'bird.f','bird.w'):m(f,2,4.4)?two(f,4,'bird.w','bird.f'):0,dy:-hopA(d,.2,1.7,3,34)-hopA(f,2.2,4,3,30)});
  word(A,'真的像水管！',800,480,hump(.3,.6,1.9,2.2,f),46,...blue);word(A,'真的像柱子！',1200,500,hump(1,1.3,2.6,2.9,f),46,...gold);
  say(A,'你說得也對！',f,1000,330,3,6,red);}},
// 11 原來是大象
{bg:'bg.11',FT:8,sk:LB(1318,520,.5),gap:172,
 st:{gr:{img:'gr.p11',x:692,y:998,s:.55,T:2.4,go:()=>{lst([.3,1],'puff');}},
  tu:{img:'tu.p11',x:1015,y:998,s:.55,T:2.4,go:()=>{lst([.3,1],'puff');}},
  bi:{img:'bi.p11',x:862,y:998,s:.55,T:2.4,go:()=>{lst([.3,1],'wood',420);}},
  ch:{img:'ch.p11',x:1162,y:998,s:.55,T:2.4,go:()=>{lst([.3,1],'wood',220);}},
  hu:{img:'hu.p11',x:1292,y:998,s:.55,T:2.4,go:()=>{lst([.3,1],'wood',520);}}},
 fgo:()=>{[.3,1.4,2.5,3.6,4.7].forEach((t,i)=>later_(t,'note',440+i*90));later_(6,'bell');later_(6.8,'win');},
 draw(A){const f=A.f,who=['gr','tu','bi','ch','hu'];
  cloud(A,'c1',730,120,.6);cloud(A,'c2',1280,130,.55);bird(A,'b1',850,420,.5);bfly(A,'bf',1180,440,.55);
  A.put(m(f,5.9,8)?two(f,1.2,'ele.up','ele.upf'):who.some(w=>m(A.e(w),.3,2))||m(f,.3,5.9)?'ele.blink':'ele',1018,1005,.96);A.seek();
  who.forEach(w=>{const e=A.e(w);if(w==='gr'&&m(f,5.9,8))A.item(w,{id:'gr.joy'});else A.item(w,{id:m(e,.2,2.2)?two(e,1.8,w+'.p112',w+'.p11'):m(f,.3,5.9)?two(f,1.4,w+'.p112',w+'.p11'):f>=5.9?w+'.p112':0});});
  [['鼻子像水管',790,560,.3],['耳朵像扇子',930,450,1.4],['腿像柱子',830,650,2.5],['肚子像牆壁',1180,520,3.6],['尾巴像繩子',1230,660,4.7]].forEach(([t,x,y,a])=>word(A,t,x,y,hump(a,a+.3,5.6,6,f),42,...(a===.3||a===2.5||a===4.7?blue:gold)));
  say(A,'合起來就是大象！',f,1000,320,6,8,red);if(f>=6.2)confetti(A,f,6.2,8);}},
// 12 一起玩水
{bg:'bg.12',FT:6.6,sk:LB(668,420,.5),gap:172,
 st:{rain:{img:'rain',x:1090,y:440,s:.95,ts:1,T:2.2,go:()=>{lst([.2],'bell');lst([.6,1],'note',700);}},
  km:{img:'km.std',x:690,y:998,s:.7,T:2.4,go:()=>{later_(.3,'hey',320);}},
  bi:{img:'bi.std',x:838,y:998,s:.7,T:2.4,go:()=>{later_(.3,'hop');}},
  ch:{img:'ch.std',x:1292,y:998,s:.7,T:2.4,go:()=>{later_(.3,'laugh');}},
  duck:{img:'duck',x:1110,y:992,s:.72,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'quack');}}},
 fgo:()=>{lst([.6,1.4,2.2,3],'water');later_(2.4,'laugh');lst([3.4,3.9],'quack');later_(5.2,'win');},
 draw(A){const a=A.e('rain'),b=A.e('km'),c=A.e('bi'),d=A.e('ch'),e=A.e('duck'),f=A.f;
  cloud(A,'c1',760,160,.6);cloud(A,'c2',1290,150,.55);bfly(A,'bf',690,560,.5);fsh(A,'f1',1310,700,.34);
  const sp=m(f,.4,5.2);
  A.put(sp?two(f,1.4,'ele.up','ele.upf'):'ele.blink',1160,1005,.85);A.seek();
  A.item('rain',{k:1+hopA(a,.2,1.6,1,.08)+hopA(f,2,3.4,1,.1),dy:-hopA(a,.2,1.6,2,20)});sparks(A,1090,330,a,.2,2,150);sparks(A,1090,330,f,2,5,170);
  A.item('km',{id:m(b,.2,2.2)?two(b,3,'km.wave','km.wave2'):m(f,.4,5.2)?two(f,1.6,'km.open','km.joy'):f>=5.2?'km.wave':0});
  A.item('bi',{id:m(c,.2,2)?two(c,2,'bi.joy','bi.open'):m(f,.6,5.4)?two(f,2,'bi.joy','bi.open'):f>=5.4?'bi.joy':0,dy:-hopA(c,.3,1.6,2,34)-hopA(f,1,4.6,4,30)});
  A.item('ch',{id:m(d,.2,2)?two(d,4,'ch.clap','ch.clap2'):m(f,1,5)?two(f,3,'ch.open','ch.clap'):f>=5?'ch.joy':0,dy:-hopA(d,.3,1.5,3,16)});
  A.item('duck',{id:m(e,.2,1.9)?two(e,4,'duck.f','duck'):m(f,2.4,4.8)?two(f,4,'duck.f','duck'):0,dy:-hopA(e,.3,1.4,2,22)-hopA(f,3,4.4,3,24)});
  if(sp){drops(A,826,590,f,.5,4.8,18,160,90,1.6);drops(A,780,690,f,1,5.2,10,110,60,1.3);}
  if(f>=3)hearts(A,900,640,f,3,6.6);
  say(A,'大象再見！',f,1000,300,4.4,6.6);}}
]});}

START();
