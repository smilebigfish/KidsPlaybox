// 《傑克與豌豆》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 donkey.js、humans.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b,id='note')=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(id,x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const zzz=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,t),()=>A.put('zz',x+k*56+Math.sin(k*6)*8,y-k*120,.7+k*.7));}};
const bits=(A,x,y,t,a,b,id='drop')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.5+i/6)%1,g=-2.6+i*.42;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*k*90,y+Math.sin(g)*k*110+k*k*80,.9,i*60*k));}};
const puffs=(A,x,y,t,a,w=1)=>{if(!m(t,a,a+.8))return;const k=(t-a)/.8;for(let i=0;i<6;i++){const g=i*1.047;fade(A,1-k,()=>A.put('dust',x+Math.cos(g)*(40+110*k)*w,y+Math.sin(g)*(14+40*k)-20*k,1+k*.8));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*190,.8+k*.4));}};
const rings=(A,x,y,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c;for(let i=0;i<4;i++){const k=((t-a)*.9+i/4)%1;c.save();c.globalAlpha*=(1-k)*hump(a,a+.2,b-.4,b,t);c.strokeStyle='#fffaf0';c.lineWidth=12*(1-k)+4;c.beginPath();c.arc(x,y,90+k*330,0,6.2832);c.stroke();c.restore();}};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],green=['#fffaf0','#3f8a4a'],red=['#fffaf0','#c8502e'];
const M={img:'bug',hap:'bug.h'};
const moo=t=>{later_(t,'hey',150);later_(t+.3,'hey',120);},chirp=t=>later_(t,'tweet'),squeak=t=>later_(t,'squeak');
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*14,y,s,{hop:20,fx:['puff']});
// 水花、汗、滴水
const splashAt=(A,x,y,t,a,s=1)=>{if(!m(t,a,a+.9)||thumb)return;const k=(t-a)/.9;fade(A,1-ss(.55,1,k),()=>A.put(k<.4?'splash':'splash.b',x,y-18*Math.sin(k*Math.PI),s*(.55+.55*ss(0,.5,k))));};
const dripping=(A,x,y,t,a,b,w=200)=>{if(!m(t,a,b)||thumb)return;for(let i=0;i<5;i++){const k=((t-a)*1.4+i*.23)%1;fade(A,hump(a,a+.2,b-.3,b,t)*(1-k*.4),()=>A.put('drop',x+(i-2)*w/5,y+k*110,.9));}};
const sm=(a,n,x,y,s,o)=>a.sc(n,o.id||n,x,y,s,o);
const gait=(t,a,b,x,y,sp=5)=>m(t,a,b)?(Math.floor(t*sp)%2?y:x):0;
BOOK({side:'#e6dcc4',tray:'#9cc6e0',pages:[
// 1 沒有牛奶了
{bg:'bg.1',FT:6,sk:{...M,x:696,y:580,s:.55},
 st:{mom:{img:'m.std',x:1246,y:974,s:.9,T:2.4,go:()=>{lst([.3,.8],'hey',330);}},
  jack:{img:'j.std',x:975,y:978,s:.82,T:2.4,go:()=>{later_(.3,'hop');later_(1,'hey',420);}},
  cow:{img:'cow',x:784,y:982,s:.9,T:2.4,go:()=>{moo(.3);moo(1.2);}},
  pail:{img:'pail',x:1112,y:978,s:.85,ts:1.3,T:2.2,go:()=>{lst([.3,.6,.9],'wood',420);}}},
 fgo:()=>{moo(.3);later_(1,'hop');lst([2.2,2.8,3.4,4],'wood',230);later_(5,'win');},
 draw(A){const m_=A.e('mom'),j=A.e('jack'),w=A.e('cow'),k=A.e('pail'),f=A.f;cloud(A,'c1',760,170,.9);
  A.sc('sm','smoke',893,466,.7,{swing:14,fx:['puff']});A.sc('fl','blossom',1290,500,1,{swing:24,fx:['pop']});A.seek();
  const go_=f>0?ss(2,4.6,f):0;
  A.item('cow',{id:m(w,.2,1.9)?alt(w,2.6,'cow.moo','cow'):m(f,.3,1.4)?'cow.moo':(gait(f,2,4.6,'cow.a','cow.b',3)||0),dx:-go_*46});
  A.item('pail',{r:wig(k,.2,1.7,10,13),dy:-hopA(k,.2,1.3,2,30)});
  A.item('jack',{id:m(j,.2,1.9)?'j.hooray':m(f,.3,2)?'j.wave':m(f,4.6,5.6)?'j.hooray':0,dx:-go_*40,dy:-hopA(j,.3,1.4,2,44)-hopA(f,2,4.6,5,18)});
  A.item('mom',{id:m(m_,.2,1.9)?alt(m_,3,'m.wave','m.wave2'):m(f,.3,1.6)?'m.wave':f>=1.6?alt(Math.min(f,5.4),3,'m.wave','m.wave2'):0});
  word(A,'哞～',820,640,hump(.3,.6,1.6,2,f),56,...gold);word(A,'去市場賣母牛',1000,470,hump(2.2,2.5,4.6,5.2,f),48,...blue);}},
// 2 神奇豆子
{bg:'bg.2',FT:6.2,sk:{...M,x:770,y:702,s:.5},
 st:{jack:{img:'j.std',x:945,y:976,s:.82,T:2.4,go:()=>{lst([.3,.8],'hey',420);}},
  cow:{img:'cow',x:766,y:986,s:.8,T:2.4,go:()=>{moo(.7);}},
  oldman:{img:'o.std',x:1246,y:976,s:.9,T:2.4,go:()=>{lst([.3,.8],'bell');}},
  beans:{img:'beans',x:1100,y:983,s:.66,ts:1.3,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5],'note',520);}}},
 fgo:()=>{lst([.3,.8,1.3,1.8,2.3],'pop');moo(3);later_(5,'win');},
 draw(A){const j=A.e('jack'),w=A.e('cow'),o_=A.e('oldman'),b=A.e('beans'),f=A.f;cloud(A,'c1',880,160,.9);
  A.sc('ml','mill',1170,590,.62,{swing:14,fx:['creak']});A.sc('cr','crow',705,668,.66,{swing:16,fx:['rattle']});A.seek();
  const got=f>=2.8,go_=f>0?ss(3,5,f):0;
  A.item('cow',{id:m(w,.2,1.9)?alt(w,1.6,'cow.eat','cow.moo'):m(f,3,3.8)?'cow.moo':(gait(f,3.8,5,'cow.a','cow.b',3)||0),dx:go_*360,dy:-go_*40,k:1-.3*go_});
  A.item('oldman',{id:m(o_,.2,1.9)?alt(o_,2.4,'o.offer2','o.offer'):m(f,.2,2.6)?'o.offer':m(f,2.6,5)?'o.wave':f>=5?'o.std':0,dx:go_*30});
  if(!got){const q=f>0?ss(2.2,2.8,f):0;A.item('beans',{dx:(948-1100)*q,dy:(800-1000)*q-Math.sin(q*Math.PI)*120,k:1-.6*q,sy:1-.1*(arc(.3,.6,b)+arc(.9,1.2,b))});
   if(m(b,.2,2))for(let i=0;i<5;i++){const t=b-.2-i*.25;if(t>0&&t<.5)A.put('bean1',1045+i*28,940-Math.sin(t/.5*Math.PI)*110,.6);}}
  A.item('jack',{id:m(j,.2,1.9)?alt(j,3,'j.wave','j.wave2'):got?alt(Math.min(f,5.6),2.4,'j.hug','j.hug'):0,dy:-hopA(j,.3,1.4,2,24)-hopA(f,3,5.4,5,34)});
  sparks(A,1095,900,f,.3,2.2,90);word(A,'一、二、三、四、五！',1000,480,hump(.4,.7,2.4,2.9,f),48,...gold);word(A,'換到神奇豆子',960,480,hump(3.3,3.6,5.4,5.9,f),48,...green);}},
// 3 丟出窗外
{bg:'bg.3',FT:6.4,sk:{...M,x:900,y:466,s:.45},
 st:{mom:{img:'m.std',x:1232,y:986,s:.92,T:2.4,go:()=>{lst([.3,.9],'hey',300);}},
  jack:{img:'j.std',x:832,y:988,s:.84,T:2.4,go:()=>{later_(.4,'hey',260);}},
  beans:{img:'beanpile',x:985,y:780,s:.85,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1],'note',600);}},
  moon:{img:'moon',x:1188,y:322,s:.82,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}}},
 fgo:()=>{later_(.6,'hey',330);later_(1.6,'blow');lst([2.2,2.4,2.6],'pop');later_(4,'hey',200);later_(5.2,'win');},
 draw(A){const u=A.e('mom'),j=A.e('jack'),b=A.e('beans'),n=A.e('moon'),f=A.f;
  A.sc('fr','fire',690,790,.55,{hop:26,fx:['puff']});A.sc('pc','pic',880,330,.9,{swing:12,fx:['creak']});A.seek();
  A.item('moon',{r:wig(n,.2,2,3,9),k:1+.08*arc(.3,1,n)+.08*arc(1.1,1.9,n)});
  const thrown=f>=1.6,q=f>0?ss(1.6,2.6,f):0;
  if(!thrown)A.item('beans',{dy:-hopA(b,.2,1.6,3,56),r:wig(b,.2,1.6,4,14),sy:1,k:1});
  else for(let i=0;i<5;i++){const t=clamp(q*1.3-i*.07);A.put('bean1',lerp(1130,1070+i*52,t),lerp(690,520+(i%2)*14,t)-Math.sin(t*Math.PI)*230,.55,t*360);}
  A.item('mom',{id:m(u,.2,1.9)?alt(u,3,'m.hips','m.hips2'):m(f,.3,1)?'m.hold':m(f,1,1.6)?'m.hips':m(f,1.6,3)?'m.throw':f>=3?'m.hips2':0,dx:thrown?0:0});
  A.item('jack',{id:m(j,.2,1.9)?'j.sad':f>.3&&f>=0?'j.sad':0,dx:f>0?-ss(4,5.6,f)*40:0,dy:-hopA(j,.2,.8,1,12)});
  if(f>=4.4)zzz(A,800,560,f,4.4,60);
  word(A,'只換到豆子？',1100,520,hump(.3,.6,1.4,1.7,f),48,...red);word(A,'咻～',1100,420,hump(1.7,2,2.8,3.2,f),60,...gold);word(A,'晚安',830,470,hump(4,4.3,5.6,6.2,f),52,...blue);}},
// 4 長到天上
{bg:'bg.4',FT:5.8,sk:{...M,x:1338,y:612,s:.5},
 st:{stalk:{img:'stalk',x:1050,y:966,s:.9,T:2.4,go:()=>{lst([.3,.6,.9],'blip');}},
  jack:{img:'j.std',x:790,y:986,s:.84,T:2.4,go:()=>{later_(.3,'hop');later_(.9,'hop');}},
  sun:{img:'sun',x:716,y:262,s:.9,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  bird:{img:'bird',x:1266,y:782,s:.95,ts:1.2,T:2.4,go:()=>{chirp(.3);chirp(1.1);}}},
 fgo:()=>{lst([.3,.8,1.3,1.8,2.3],'blip');later_(3,'hop');later_(4.6,'win');},
 draw(A){const k=A.e('stalk'),j=A.e('jack'),s=A.e('sun'),b=A.e('bird'),f=A.f;cloud(A,'c1',900,130,.8);
  A.sc('sm','smoke',654,512,.6,{swing:14,fx:['puff']});A.sc('fl','blossom',1296,500,.9,{swing:24,fx:['pop']});A.seek();
  A.item('stalk',{r:wig(k,.2,1.9,2.5,8),sy:f>0?1+.2*ss(.3,2.8,f):1+.03*arc(.3,1.4,k)});
  if(A.on('sun'))A.put('sunr',716,262,.9,ss(.2,2.2,s)*360);
  A.item('sun',{id:m(s,.2,.9)?'sun.o':0,k:1+.08*arc(.9,1.8,s)});
  A.item('jack',{id:m(j,.2,1.9)?alt(j,2,'j.point','j.hooray'):m(f,.3,3)?'j.up':f>=3?'j.point':0,dy:-hopA(j,.3,1.6,3,46)-hopA(f,3,4.2,2,34)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bird.f','bird.w'):m(f,.3,2.4)?'bird.w':0,dy:-hopA(b,.2,1.6,3,30)-hopA(f,.3,1.5,3,26)});
  sparks(A,1050,330,f,1.4,3.4,110);word(A,'哇！好高！',870,470,hump(3,3.3,5,5.6,f),56,...green);}},
// 5 爬呀爬
{bg:'bg.5',FT:6,sk:{...M,x:1068,y:300,s:.48},
 st:{jack:{img:'j.climb',x:958,y:860,s:.9,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'wood',380);}},
  cloud:{img:'cloudy',x:766,y:430,s:.85,T:2.4,go:()=>{lst([.3,.9],'puff');}},
  bird:{img:'bird',x:1268,y:450,s:.85,ts:1.2,T:2.4,go:()=>{chirp(.3);chirp(1.1);}}, 
  leaf:{img:'bigleaf',x:1156,y:760,s:.85,T:2.2,go:()=>{lst([.3,.8],'pop');}}},
 fgo:()=>{lst([.4,.9,1.4,1.9,2.4,2.9,3.4],'wood',420);later_(4.4,'win');},
 draw(A){const j=A.e('jack'),k=A.e('cloud'),b=A.e('bird'),l=A.e('leaf'),f=A.f;
  A.sc('rb','rainbow',820,262,.44,{hop:14,fx:['bell']});A.sc('kt','kite',1322,590,.8,{swing:16,fx:['blow']});A.seek();
  A.item('cloud',{id:m(k,.2,1.6)?'cloudy.o':0,dx:wig(k,.2,1.9,9,7),sy:1+.08*(arc(.3,.7,k)-arc(.7,1.1,k))});
  A.item('leaf',{r:wig(l,.2,1.8,7,11)});
  const q=m(b,.2,2.2)?(b-.2)/2:0;
  A.item('bird',{id:q?alt(b,6,'bird.f','bird.w'):m(f,.3,4)?alt(f,6,'bird.f','bird.w'):0,dx:Math.sin(q*6.2832)*60,dy:-Math.sin(q*Math.PI)*90-(f>0?ss(.3,3.8,f)*170:0)});
  A.item('jack',{id:m(j,.2,1.9)?alt(j,3,'j.climb2','j.climb'):m(f,.3,3.8)?alt(f,3,'j.climb2','j.climb'):f>=3.8?'j.climbwave':0,dy:-hopA(j,.2,1.8,3,40)-(f>0?ss(.4,3.6,f)*230:0)});
  word(A,'爬呀爬，爬呀爬！',900,500,hump(.5,.9,3,3.5,f),50,...green);word(A,'到雲上面了！',1000,190,hump(3.9,4.2,5.4,5.9,f),52,...blue);}},
// 6 雲上大房子
{bg:'bg.6',FT:6.4,sk:{...M,x:700,y:822,s:.5},
 st:{castle:{img:'castle',x:1000,y:792,s:1,T:2.4,go:()=>{lst([.3,.7,1.1],'bell');}},
  wife:{img:'w.std',x:1230,y:984,s:.94,T:2.4,go:()=>{lst([.3,.8],'hey',290);}},
  jack:{img:'j.std',x:945,y:990,s:.8,T:2.4,go:()=>{later_(.3,'tummy');later_(1.2,'hey',420);}},
  bread:{img:'bread',x:760,y:975,s:.85,ts:1.2,T:2.2,go:()=>{later_(.3,'puff');later_(.9,'pop');}}},
 fgo:()=>{later_(.3,'hey',290);later_(1.2,'yum');lst([3.2,3.6,4],'bell');later_(5.4,'win');},
 draw(A){const h=A.e('castle'),w=A.e('wife'),j=A.e('jack'),b=A.e('bread'),f=A.f;
  A.sc('fg','flagp',700,470,1,{swing:18,fx:['rattle']});A.sc('fk','flock',1300,330,.8,{hop:30,fx:['tweet']});A.seek();
  A.item('castle',{id:(m(h,.2,1.9)&&alt(h,3,1,0))||(f>0&&m(f,.2,5))?'castle.lit':0,k:1});
  if(m(h,.2,1.9))sparks(A,1000,560,h,.2,1.9,150);
  A.item('bread',{dy:-hopA(b,.3,1.4,2,44),sy:1-.08*arc(1.4,1.8,b)});
  if(m(b,.2,2)){for(let i=0;i<3;i++){const k=((b-.2)*.8+i/3)%1;fade(A,hump(.2,.5,1.6,2,b)*(1-k),()=>A.put('steam',700+i*46,900-k*80,.7));}}
  A.item('wife',{id:m(w,.2,1.9)?alt(w,3,'w.wave','w.wave2'):m(f,.3,2.8)?'w.bread':m(f,2.8,5.4)?'w.std':f>=5.4?'w.wave':0,dy:hopA(w,.2,.9,1,10)});
  A.item('jack',{id:m(j,.2,1.9)?'j.tummy':m(f,1.1,2.8)?'j.eat':m(f,2.8,5)?'j.up':f>=5?'j.hooray':0,dy:-hopA(j,1.3,1.8,1,26)});
  const t=hump(2.9,3.2,5.2,5.6,f);if(t>0&&!thumb){fade(A,t,()=>{A.put('cloudbank',1000,500,.95);A.put('coin',890,478,1.6);A.put('hen',1000,520,.55);A.put('harp',1122,516,.34);});}
  word(A,'吃麵包吧！',1090,480,hump(.3,.6,2,2.4,f),48,...gold);word(A,'這是爸爸的寶物',1000,330,hump(3,3.3,5.2,5.7,f),46,...blue);}},
// 7 咚咚咚
{bg:'bg.7',FT:6.4,sk:{...M,x:925,y:386,s:.45},
 st:{giant:{img:'g.std',x:1202,y:980,s:1,T:2.4,go:()=>{lst([.3,.6],'wood',130);later_(1.2,'hey',140);}},
  wife:{img:'w.std',x:916,y:968,s:.84,T:2.4,go:()=>{lst([.3,.8],'hey',290);}},
  pot:{img:'pot',x:758,y:984,s:1,T:2.4,go:()=>{later_(.3,'blip');later_(1.4,'pop');}},
  soup:{img:'soup',x:1060,y:992,s:.72,ts:1.15,T:2.2,go:()=>{lst([.3,.6,.9,1.2],'gulu',1);}}},
 fgo:()=>{lst([.3,.9,1.5],'wood',120);later_(2.2,'hey',140);later_(3.4,'gulu',1);later_(4.4,'yum');later_(5.4,'win');},
 draw(A){const g=A.e('giant'),w=A.e('wife'),p=A.e('pot'),s=A.e('soup'),f=A.f;
  A.sc('pn','pan',700,420,.85,{swing:16,fx:['bell']});A.sc('hb','herb',1400-560,200,1,{swing:14,fx:['creak']});A.seek();
  A.item('wife',{id:m(w,.2,1.9)?'w.soup':m(f,1.6,3.2)?'w.soup':m(f,3.2,6)?'w.std':f>=6?'w.hush':0,dy:-hopA(w,.3,1.2,2,16)});
  A.item('giant',{id:m(g,.2,1.9)?alt(g,2,'g.sniff','g.sniff2'):m(f,.3,2.8)?alt(f,1.6,'g.sniff','g.sniff2'):f>=2.8?'g.wave':0,dy:-hopA(g,.3,.9,2,14)-hopA(f,.3,1.8,3,18),dx:f>0?-ss(.2,1.6,f)*0:0});
  A.item('pot',{id:m(p,.2,.8)?'pot.hide':m(p,.8,1.9)?'pot.peek':m(f,.3,3.6)?'pot.hide':f>=3.6?'pot.peek':0,r:wig(p,.2,.8,4,20)});
  A.item('soup',{r:wig(s,.2,1.4,2,12)});
  if(A.on('soup')){for(let i=0;i<3;i++){const k=(A.t*.35+i/3)%1;fade(A,Math.sin(k*Math.PI)*((m(s,.2,2)||m(f,3,5.6))?1:0),()=>A.put('steam',1026+i*34,830-k*90,.7));}}
  word(A,'咚！咚！咚！',1120,470,hump(.3,.6,1.9,2.3,f),54,...red);word(A,'是誰來啦？',1150,440,hump(2.3,2.6,3.6,4,f),50,...blue);word(A,'呼嚕，好喝！',1100,460,hump(4.2,4.5,5.8,6.3,f),50,...gold);}},
// 8 拿回金幣
{bg:'bg.8',FT:6.4,sk:{...M,x:862,y:512,s:.45},
 st:{giant:{img:'g.sleep',x:1220,y:815,s:.98,T:2.6,go:()=>{lst([.3,1.3],'gulu',1);}},
  gold:{img:'gold',x:1016,y:828,s:.82,ts:1.15,T:2.4,go:()=>{lst([.3,.55,.8,1.05],'bell');}},
  jack:{img:'j.std',x:742,y:988,s:.82,T:2.4,go:()=>{later_(.4,'blip');}},
  candle:{img:'candle',x:868,y:828,s:.85,ts:1.2,T:2.4,go:()=>{lst([.3,.7],'blow');}}},
 fgo:()=>{lst([.4,1,1.6],'gulu',1);lst([2,2.4],'bell');lst([3.6,4,4.4,4.8],'wood',520);later_(5.6,'win');},
 draw(A){const g=A.e('giant'),o_=A.e('gold'),j=A.e('jack'),k=A.e('candle'),f=A.f;
  A.sc('st','star',712,300,.6,{hop:26,fx:['bell']});A.sc('pc','pic',1014,312,.8,{swing:10,fx:['creak']});A.seek();
  A.item('giant',{id:m(g,.2,2.2)?alt(g,1.4,'g.sleep2','g.sleep'):f>0?alt(Math.min(f,6),.9,'g.sleep','g.sleep2'):0,sy:1+.02*(arc(.3,1.2,g)+arc(1.3,2.2,g))});
  zzz(A,1270,480,g,.2,2.4);zzz(A,1270,480,f,.2,6);
  A.item('candle',{id:m(k,.2,1.9)?alt(k,7,'candle.a','candle.b'):0});
  const taken=f>=2.6,q=f>0?ss(3,5.4,f):0;
  if(!taken){const up=f>0?ss(2,2.6,f):0;A.item('gold',{id:m(o_,.2,1.9)?alt(o_,4,'gold.j','gold'):0,dx:(790-1016)*up,dy:(900-828)*up-Math.sin(up*Math.PI)*170,k:1-.15*up});}
  A.item('jack',{id:m(j,.2,1.9)?alt(j,2,'j.hush','j.hush2'):m(f,.3,2.6)?'j.hush':f>=2.6?'j.gold':0,dx:-q*40,dy:-hopA(f,3.4,5.4,4,12)-hopA(j,.3,1.5,2,14)});
  if(taken)sparks(A,690,850,f,2.6,4,90);
  word(A,'呼嚕～',1150,430,hump(.3,.6,1.8,2.2,f),50,...blue);word(A,'噓！輕輕走',850,470,hump(2.6,2.9,4.8,5.4,f),48,...gold);}},
// 9 下金蛋
{bg:'bg.9',FT:6.6,sk:{...M,x:884,y:126,s:.45},
 st:{giant:{img:'g.sit',x:1234,y:815,s:.93,T:2.4,go:()=>{lst([.3,.9],'hey',140);}},
  hen:{img:'hen',x:930,y:818,s:.8,T:2.4,go:()=>{lst([.3,.6,1.2],'quack');}},
  egg:{img:'egg',x:1084,y:822,s:.78,ts:1.35,T:2.4,go:()=>{lst([.3,.6,.9],'bell');}},
  jack:{img:'j.std',x:744,y:988,s:.82,T:2.4,go:()=>{later_(.3,'hop');}}},
 fgo:()=>{later_(.3,'hey',140);later_(1,'quack');later_(1.6,'pop');later_(2.6,'blow');later_(3.6,'quack');lst([4.4,4.8,5.2],'wood',520);later_(5.8,'win');},
 draw(A){const g=A.e('giant'),h=A.e('hen'),e=A.e('egg'),j=A.e('jack'),f=A.f;
  A.sc('wb','winbird',762,462,.7,{hop:26,fx:['tweet']});A.sc('hb','herb',962,200,1,{swing:14,fx:['creak']});A.seek();
  A.item('giant',{id:m(g,.2,1.9)?'g.point':m(f,.2,1.6)?'g.point':m(f,2.4,3.4)?'g.yawn':f>=3.4?alt(Math.min(f,6),.9,'g.sleep','g.sleep2'):0,dy:-hopA(g,.3,.9,1,14)});
  zzz(A,1280,480,f,3.5,6.4);
  if(A.on('egg')||f>0)sparks(A,1084,750,f,1.6,3,80);
  A.item('egg',{r:(m(e,.2,1.9)?ss(.2,1.9,e)*360:0),dy:m(e,.2,1.9)?-arc(.2,1.9,e)*90:-(m(f,1.6,2.4)?arc(1.6,2.4,f)*110:0)});
  if(m(e,.2,2.2))sparks(A,1084,750,e,.2,2.2,90);
  const q=f>0?ss(3.8,4.4,f):0,take=f>=4.4,go_=f>0?ss(4.4,6.2,f):0;
  if(!take)A.item('hen',{id:m(h,.2,1.9)?alt(h,6,'hen.f','hen'):m(f,.8,1.8)?alt(f,6,'hen.f','hen'):0,dy:-hopA(h,.2,1.5,3,30)-hopA(f,.8,1.8,2,26)-Math.sin(q*Math.PI)*150+q*90,dx:-q*180,k:1-.1*q});
  A.item('jack',{id:m(j,.2,1.9)?'j.hush':m(f,1.6,3.4)?'j.up':m(f,3.4,4.4)?'j.reach':take?'j.hen':0,dx:-go_*36,dy:-hopA(j,.3,1.3,2,28)-hopA(f,4.6,6.2,3,14)});
  word(A,'下蛋！',1140,450,hump(.3,.6,1.4,1.7,f),60,...red);word(A,'金蛋！',1030,560,hump(1.8,2.1,3,3.4,f),56,...gold);word(A,'母雞跟我回家',900,470,hump(4.6,4.9,6,6.5,f),46,...green);}},
// 10 唱歌的豎琴
{bg:'bg.10',FT:6.6,sk:{...M,x:842,y:126,s:.45},
 st:{harp:{img:'harp',x:934,y:818,s:.85,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5],'note',520);}},
  giant:{img:'g.sit',x:1234,y:815,s:.93,T:2.4,go:()=>{later_(.8,'blow');}},
  jack:{img:'j.std',x:744,y:988,s:.82,T:2.4,go:()=>{later_(.3,'hop');}},
  cat:{img:'cat',x:1058,y:986,s:.78,ts:1.15,T:2.4,go:()=>{later_(.4,'hey',600);}}},
 fgo:()=>{lst([.3,.7,1.1,1.5],'note',520);later_(2.4,'hey',600);lst([2.8,3.3],'hey',700);later_(3.7,'wood',110);later_(5.6,'win');},
 draw(A){const h=A.e('harp'),g=A.e('giant'),j=A.e('jack'),k=A.e('cat'),f=A.f;
  A.sc('mn','moon',760,296,.5,{swing:10,fx:['bell']});A.sc('tp','tapestry',1064,330,.9,{swing:8,fx:['creak']});A.seek();
  const take=f>=2.4,woke=f>=3.4;
  A.item('giant',{id:m(g,.2,1.9)?alt(g,1.4,'g.sleep','g.sleep2'):m(f,.3,3.4)?alt(f,.9,'g.sleep','g.sleep2'):woke?'g.point':0,dy:woke?-arc(3.4,4,f)*30:0});
  zzz(A,1280,480,f,.6,3.3);
  if(!take){A.item('harp',{id:m(h,.2,2)||m(f,.2,2.4)?'harp.sing':0,r:wig(h,.2,1.8,3,10)});notes(A,934,540,h,.2,2.2);notes(A,934,540,f,.2,2.4);}
  A.item('cat',{id:m(k,.2,1.9)?'cat.s':m(f,.8,2.6)?'cat.s':0,dy:-hopA(f,3.5,4,1,60)});
  const go_=f>0?ss(3.8,6,f):0;
  A.item('jack',{id:m(j,.2,1.9)?'j.hooray':m(f,1.6,2.4)?'j.reach':take?(woke?'j.harp2':'j.harp'):0,dx:-go_*44,dy:-hopA(j,.3,1.4,2,36)-hopA(f,3.8,6,4,22)});
  if(woke)notes(A,720,640,f,3.4,6);
  word(A,'啦～啦～',930,470,hump(.3,.6,1.8,2.2,f),52,...blue);word(A,'主人！主人！',860,470,hump(2.8,3.1,4.6,5,f),56,...red);word(A,'誰拿我的豎琴？',1110,400,hump(4.2,4.5,5.8,6.4,f),44,...gold);}},
// 11 快砍豆藤
{bg:'bg.11',FT:7,sk:{...M,x:1346,y:500,s:.48},
 st:{giant:{img:'g.climb',x:1186,y:622,s:.78,T:2.4,go:()=>{lst([.3,.9],'hey',140);}},
  mom:{img:'m.std',x:1246,y:988,s:.86,T:2.4,go:()=>{lst([.3,.8],'hey',330);}},
  jack:{img:'j.std',x:950,y:986,s:.82,T:2.4,go:()=>{later_(.3,'hop');}},
  harp:{img:'harp',x:746,y:982,s:.8,ts:1.1,T:2.4,go:()=>{lst([.3,.6,.9],'note',700);}}},
 fgo:()=>{lst([1,1.8,2.6],'wood',110);later_(3,'creak');later_(4.6,'creak');later_(5,'water');later_(5.8,'win');},
 draw(A){const g=A.e('giant'),u=A.e('mom'),j=A.e('jack'),h=A.e('harp'),f=A.f;
  A.sc('wb','winbird',790,488,.7,{hop:26,fx:['tweet']});A.sc('fl','blossom',668,632,.8,{swing:24,fx:['pop']});A.seek();
  const fall=f>0?ss(4.2,5.4,f):0;
  A.put('bigstalk',1090+(m(f,1,3.2)?Math.sin(f*30)*5*(arc(1,1.4,f)+arc(1.8,2.2,f)+arc(2.6,3,f)):0),1010,1,0,1-.9*fall,1);
  const up=f>0?ss(2.9,4.2,f):0;
  A.item('giant',{id:m(g,.2,1.9)?alt(g,2.4,'g.climb2','g.climb'):m(f,.3,4.2)?alt(f,3,'g.climb2','g.climb'):f>=4.2?'g.climbwave':0,r:wig(g,.2,1.6,3,12),dy:-up*310,dx:up*4});
  A.put('cloudbank',1170,240,1.2);
  puffs(A,1090,960,f,4.6,1.4);puffs(A,1090,900,f,5,1);
  const chop=f>=.7&&f<3.4;
  A.item('jack',{id:m(j,.2,1.9)?'j.reach':chop?(m((f-.7)%.8,.4,.8)?'j.chop2':'j.chop'):m(f,.2,.7)?'j.reach':f>=3.4?'j.hooray':0,dy:-hopA(j,.3,1.3,2,26)-hopA(f,5.4,6.6,2,34)});
  A.item('mom',{id:m(u,.2,1.9)?alt(u,3,'m.axeup','m.axe'):m(f,.1,.7)?'m.axe':m(f,.7,4)?'m.hips':f>=4?alt(Math.min(f,6.6),3,'m.clap','m.clap2'):0,dy:-hopA(u,.3,1.2,2,14)});
  if(!A.on('jack')&&A.on('mom')&&f<0){}
  A.item('harp',{id:m(h,.2,1.9)?alt(h,3,'harp.shout','harp.sing'):f>5?'harp.sing':0,r:wig(h,.2,1.8,3,12)});
  word(A,'咚！',1000,640,hump(1,1.1,1.4,1.6,f)+hump(1.8,1.9,2.2,2.4,f)+hump(2.6,2.7,3,3.2,f),64,...red);word(A,'爬回去！',960,330,hump(3.2,3.5,4.2,4.6,f),52,...blue);word(A,'我回去睡覺囉',960,420,hump(4.8,5.1,6.4,6.9,f),46,...gold);}},
// 12 快樂的家
{bg:'bg.12',FT:6.4,sk:{...M,x:704,y:560,s:.48},
 st:{mom:{img:'m.std',x:1244,y:980,s:.88,T:2.4,go:()=>{lst([.3,.6,.9],'wood',420);}},
  jack:{img:'j.std',x:1074,y:986,s:.82,T:2.4,go:()=>{later_(.3,'hop');later_(1.1,'hop');}},
  hen:{img:'hen',x:748,y:976,s:.82,T:2.4,go:()=>{lst([.3,.8],'quack');later_(1.4,'pop');}},
  harp:{img:'harp',x:898,y:896,s:.66,ts:1.3,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'note',620);}}},
 fgo:()=>{lst([.3,.7,1.1,1.5,1.9,2.3],'note',520);later_(1,'quack');later_(1.6,'pop');later_(3,'hop');later_(5,'win');},
 draw(A){const u=A.e('mom'),j=A.e('jack'),h=A.e('hen'),p=A.e('harp'),f=A.f;
  A.sc('mg','minig',1236,262,.85,{hop:18,fx:['gulu']});A.sc('rb','rainbow',850,330,.46,{hop:14,fx:['bell']});A.seek();
  A.put('nest',748,988,.9);
  A.item('hen',{id:m(h,.2,1.9)?alt(h,6,'hen.f','hen'):m(f,.6,1.8)?alt(f,6,'hen.f','hen'):0,dy:-hopA(h,.2,1.5,3,34)-hopA(f,.6,1.8,3,30)});
  const egg=(t,a,x)=>{if(t>a){const k=ss(a,a+.5,t);A.put('egg',x,985+Math.sin(k*Math.PI)*-50,.36*k);}};
  if(m(h,1.2,2.1))A.put('egg',800,985,.36*ss(1.2,1.5,h)*(1-ss(1.8,2.1,h))+.001);if(f>1.6)egg(f,1.6,800);if(f>2.6)egg(f,2.6,700);
  A.item('harp',{id:m(p,.2,2)||f>0?'harp.sing':0,r:wig(p,.2,1.8,3,10)});notes(A,898,660,p,.2,2.2);notes(A,898,660,f,.2,6);
  A.item('jack',{id:m(j,.2,1.9)?alt(j,2.4,'j.hooray','j.wave'):m(f,.3,5)?alt(f,1.6,'j.hooray','j.wave'):f>=5?'j.hooray':0,dy:-hopA(j,.3,1.5,2,50)-hopA(f,3,5,4,36)});
  A.item('mom',{id:m(u,.2,1.9)?alt(u,4,'m.clap','m.clap2'):m(f,.3,5.4)?alt(f,4,'m.clap','m.clap2'):f>=5.4?'m.wave':0});
  hearts(A,1160,560,f,2.6,6);word(A,'咕咕！金蛋！',800,640,hump(1.8,2.1,3.2,3.6,f),46,...gold);word(A,'真快樂！',1050,470,hump(3.8,4.1,5.8,6.3,f),60,...red);}},
]});}

START();
