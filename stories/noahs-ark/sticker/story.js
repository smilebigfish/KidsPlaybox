// 《挪亞方舟》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、animals.js、things.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子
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
const SN=(x,y,s=.55)=>({img:'snail',hap:'snail.h',x,y,s});
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*12,y,s,{hop:20,fx:['puff']});
const butterfly=(A,n,x,y)=>A.sc(n,'bfly',x+Math.sin(A.t*.7+x)*16,y+Math.sin(A.t*1.6+x)*9,.55,{id2:'bfly.b',hop:30,fx:['pop']});
const rain=(A,n,a)=>{if(thumb||a<=0)return;const c=A.c,t=A.t;c.save();c.globalAlpha*=a*.6;c.strokeStyle='#e4f2fc';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<n;i++){const x=600+(i*137.5)%820,y=((i*233.3+t*620)%1100)-60;c.moveTo(x,y);c.lineTo(x-9,y+30);}c.stroke();c.restore();};
// 三兄弟、三媳婦：一個接一個
const one3=(e,p)=>m(e,.2,.8)?p+'.0':m(e,.8,1.4)?p+'.1':m(e,1.4,2)?p+'.2':0;
BOOK({side:'#e6dcc4',tray:'#7fb0d2',pages:[
// 1 挪亞聽神的話
{bg:'bg.1',FT:6,sk:SN(1180,770),
 st:{noah:{img:'n.std',x:988,y:975,s:.66,T:2.4,go:()=>{lst([.3,.9],'hey',220);}},
  wife:{img:'w.jar',x:765,y:965,s:.62,T:2.4,go:()=>{later_(.3,'blip');later_(1.1,'water');}},
  sons:{img:'sons',x:1204,y:975,s:.5,T:2.4,go:()=>{lst([.3,.9,1.5],'hop');}},
  light:{img:'light',x:830,y:262,s:.95,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}}},
 fgo:()=>{lst([.3,.9,1.5],'bell');later_(2,'note',520);later_(2.4,'note',660);later_(2.8,'note',780);later_(5,'win');},
 draw(A){const n=A.e('noah'),w=A.e('wife'),s=A.e('sons'),l=A.e('light'),f=A.f;cloud(A,'c1',1250,190,.9);
  A.sc('tn','tent',704,690,.6,{swing:5,fx:['puff']});A.sc('fl','fl',1304,696,.75,{swing:14,fx:['pop']});butterfly(A,'bf',690,560);A.seek();
  const g=f>0?hump(.5,1.6,5,5.9,f):0;if(g>0)fade(A,g,()=>A.put('ark.ghost',1004,520,.82*(.9+.1*ss(.5,2,f))));
  A.item('light',{id:m(l,.2,2)?alt(l,3,'light.b','light'):f>0&&f<5.6?alt(f,2,'light.b','light'):0,r:wig(l,.2,2,4,5),k:1+.08*arc(.3,1.8,l)});
  A.item('wife',{id:m(w,.2,1.9)?'w.jar2':f>.5?'w.jar2':0,r:wig(w,.3,1.8,5,9)});
  A.item('sons',{id:one3(s,'sons')||(f>1?'sons.all':0),dy:-hopA(f,1,2.2,2,24)});
  A.item('noah',{id:m(n,.2,1.9)?alt(n,3,'n.up','n.up2'):f>.4?'n.up':0});
  sparks(A,1000,360,f,1,4.5,220);word(A,'造一隻方舟吧',1000,640,hump(2.2,2.6,4.6,5.2,f),50,...gold);}},
// 2 大家造方舟
{bg:'bg.2',FT:6.2,sk:SN(690,985),
 st:{noah:{img:'n.board',x:872,y:985,s:.66,T:2.4,go:()=>{lst([.3,1],'heave');}},
  shem:{img:'s.ham2',x:728,y:714,s:.6,T:2.4,go:()=>{lst([.35,.85,1.35],'wood',300);}},
  ham:{img:'h.saw',x:1120,y:985,s:.64,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5],'rattle');}},
  japheth:{img:'j.paint',x:1274,y:714,s:.6,T:2.4,go:()=>{lst([.3,.8,1.3],'blow');}}},
 fgo:()=>{lst([.3,1,1.7,2.4,3.1],'wood',240);later_(3.8,'hey',440);later_(5,'win');},
 draw(A){const n=A.e('noah'),s=A.e('shem'),h=A.e('ham'),j=A.e('japheth'),f=A.f;cloud(A,'c1',860,170,.9);
  A.sc('bd','bird',1120,300,.6,{id2:'bird.f',hop:36,fx:['tweet']});A.sc('lg','logs',672,900,.62,{swing:6,fx:['wood']});A.seek();
  // 船板一塊一塊滑上去
  // 只鋪兩座鷹架中間，閃和雅弗腳下的平台不會被蓋住
  for(let i=0;i<5;i++){const t=f>0?ss(.3+i*.6,1.1+i*.6,f):0;if(t>0)fade(A,t*3,()=>A.put('boardL',1000+(1-t)*(i%2?260:-260),790-i*68,1.02));}
  A.item('shem',{id:m(s,.2,1.9)?alt(s,4,'s.ham','s.ham2'):m(f,.3,3.8)?alt(f,3,'s.ham','s.ham2'):f>=3.8?'s.yay':0});
  A.item('japheth',{id:m(j,.2,1.9)?alt(j,3,'j.paint2','j.paint'):m(f,.3,3.8)?alt(f,2,'j.paint2','j.paint'):f>=3.8?'j.yay':0});
  A.item('noah',{id:m(n,.2,1.9)||m(f,.3,3.8)?alt(m(n,.2,1.9)?n:f,2.2,'n.board2','n.board'):f>=3.8?'n.board2':0});
  A.item('ham',{id:m(h,.2,1.9)?alt(h,4,'h.saw2','h.saw'):m(f,.3,3.8)?alt(f,4,'h.saw2','h.saw'):f>=3.8?'h.yay':0});
  if(m(h,.3,1.9))bits(A,1180,912,h,.3,1.9,'chip');
  if(m(s,.3,1.9))sparks(A,780,640,s,.3,1.9,40);
  word(A,'叩叩叩！',760,420,hump(.6,.9,2,2.4,f),48,...red);word(A,'鋸鋸鋸！',1220,420,hump(1.8,2.1,3.2,3.6,f),48,...blue);word(A,'做好了！',1000,330,hump(4,4.3,5.4,5.9,f),56,...green);}},
// 3 搬食物上船
{bg:'bg.3',FT:6,sk:SN(1300,615,.5),
 st:{wife:{img:'w.bread',x:760,y:952,s:.62,T:2.4,go:()=>{lst([.3,.9],'hop');}},
  wives:{img:'wives',x:1208,y:952,s:.5,T:2.4,go:()=>{lst([.3,.9,1.5],'hey',440);}},
  grain:{img:'grain',x:974,y:954,s:.66,T:2.2,go:()=>{lst([.3,.7],'rattle');}},
  hay:{img:'hay',x:930,y:632,s:.82,T:2.2,go:()=>{lst([.3,.9],'puff');}},
  fruit:{img:'fruit',x:1000,y:332,s:.82,ts:1.1,T:2.4,go:()=>{lst([.3,.6,.9],'blip');later_(1.6,'wood',300);}}},
 fgo:()=>{lst([.4,1,1.6],'bell');lst([2.2,2.5,2.8,3.1,3.4],'wood',300);later_(5,'win');},
 draw(A){const w=A.e('wife'),ws=A.e('wives'),g=A.e('grain'),h=A.e('hay'),r=A.e('fruit'),f=A.f;
  const lit=(n,x,y,i)=>A.sc(n,f>.4+i*.6?'lamp.b':'lamp',x,y,.9,{id2:'lamp.b',swing:14,fx:['bell']});
  lit('l1',880,226,0);lit('l2',1120,226,1);A.sc('pt','pots',1108,620,.62,{swing:6,fx:['clank']});A.seek();
  A.item('fruit',{id:m(r,.2,.5)||m(r,.8,1.1)||m(r,1.4,1.7)?'fruit.up':0,dy:-hopA(f,2,3.6,3,18)});
  A.item('hay',{id:m(h,.2,.8)||m(h,1.1,1.7)?'hay.b':0,sy:1-.06*arc(.8,1.1,h)});
  A.item('grain',{id:m(g,.2,.9)?'grain.pop':0,dy:-hopA(g,.2,1.4,3,26)-hopA(f,2.2,3.4,2,22)});
  A.item('wife',{id:m(w,.2,1.9)?alt(w,2,'w.bread2','w.bread'):m(f,.4,5)?alt(f,2,'w.bread2','w.bread'):0,dy:-hopA(w,.3,1.4,2,18)});
  A.item('wives',{id:m(ws,.2,2)?alt(ws,2.4,'wives.a','wives.b'):m(f,2,5.4)?'wives.yay':0,dy:-hopA(f,2,4,4,16)});
  word(A,'上層、中層、下層',1000,450,hump(.6,1,3,3.5,f),46,...gold);word(A,'都裝好了！',1000,460,hump(3.8,4.1,5.4,5.9,f),52,...green);}},
// 4 動物來了
{bg:'bg.4',FT:6.4,sk:SN(940,702,.45),
 st:{lions:{img:'lions',x:828,y:992,s:.46,T:2.4,go:()=>{lst([.4,1.2],'heave');later_(.5,'hey',120);}},
  elephants:{img:'eles',x:1202,y:838,s:.48,T:2.4,go:()=>{later_(.4,'hey',190);later_(1.1,'water');}},
  giraffes:{img:'girs',x:768,y:824,s:.48,T:2.4,go:()=>{lst([.5,1.1],'note',420);}},
  rabbits:{img:'rabs',x:1112,y:990,s:.6,ts:1.1,T:2.4,go:()=>{lst([.3,.8,1.3,1.7],'hop');}},
  doves:{img:'doves',x:1226,y:330,s:.6,T:2.4,go:()=>{lst([.3,.9,1.5],'owl');}}},
 fgo:()=>{lst([.3,.9,1.5,2.1,2.7,3.3],'wood',260);later_(3.8,'tweet');later_(5,'win');},
 draw(A){const l=A.e('lions'),el_=A.e('elephants'),g=A.e('giraffes'),r=A.e('rabbits'),d=A.e('doves'),f=A.f;cloud(A,'c1',830,150,.85);
  butterfly(A,'bf',690,560);A.sc('fl','fl.o',1012,804,.55,{swing:14,fx:['pop']});A.seek();
  const step=(a,dir)=>({dx:dir*46*hump(a,a+.9,3.8,4.6,f),dy:-hopA(f,a,a+1.8,4,20)});
  const g_=step(.3,1),e_=step(.8,-1),l_=step(1.3,1),r_=step(1.8,-1);
  A.item('giraffes',{id:m(g,.2,.5)?'girs.mid':m(g,.5,1.7)?'girs.kiss':m(g,1.7,2)?'girs.mid':f>.3?'girs.joy':0,...g_});
  A.item('elephants',{id:m(el_,.2,1.9)?alt(el_,2,'eles.up','eles.up2'):m(f,.8,4.6)?alt(f,3,'eles.step','eles'):f>=4.6?'eles.up':0,...e_});
  if(m(el_,.5,2))bits(A,1290,730,el_,.5,2);
  A.item('doves',{id:m(d,.2,1.9)?alt(d,4,'doves.a','doves.b'):m(f,3.4,5.4)?alt(f,4,'doves.a','doves.b'):0,dy:-hopA(d,.2,1.4,3,14)});
  A.item('lions',{id:m(l,.2,1.2)?'lions.roar':m(l,1.2,2)?'lions.roar2':f>=1.3?'lions.smile':0,...l_});
  A.item('rabbits',{id:m(r,.2,1.9)?alt(r,3,'rabs.a','rabs.b'):m(f,1.8,3.8)?alt(f,3,'rabs.a','rabs.b'):0,...r_});
  if(m(l,.4,1.9))word(A,'吼～',830,790,hump(.4,.6,1.5,1.9,l),48,...gold);
  word(A,'一對、一對，走上船',1000,470,hump(1.2,1.6,4.4,5,f),46,...blue);}},
// 5 神關上門
{bg:'bg.5',FT:6.6,sk:SN(1290,640,.5),
 st:{sheep:{img:'flock',x:772,y:970,s:.55,T:2.4,go:()=>{lst([.3,.8],'hey',520);later_(1.3,'hey',600);}},
  turtles:{img:'turts',x:985,y:990,s:.66,ts:1.1,T:2.4,go:()=>{lst([.4,1.1],'wood',200);}},
  family:{img:'couple',x:1222,y:962,s:.5,T:2.4,go:()=>{lst([.3,.9],'hey',300);}},
  door:{img:'door.open',x:1000,y:800,s:1,T:2.2,go:()=>{lst([.3,.8],'creak');}}},
 fgo:()=>{lst([.3,.8,1.3,1.8],'wood',300);later_(3,'creak');later_(4.2,'dong');later_(4.4,'dong');later_(5.6,'win');},
 draw(A){const s=A.e('sheep'),t=A.e('turtles'),c_=A.e('family'),d=A.e('door'),f=A.f;
  cloud(A,'c1',780,110,1);A.sc('sh','shrub',668,848,.6,{swing:6,fx:['puff']});A.seek();
  const shut=f>=4,mid=m(f,3,4);
  A.item('door',{id:shut?'door.shut':mid?'door.mid':0,r:wig(d,.2,1.6,1.4,10)});
  if(f>=4&&!thumb)fade(A,hump(4,4.5,5.8,6.6,f)*.9+(f>6?.25:0),()=>A.put('door.glow',1000,800));
  // 大家走進門：往門口走、變小、進到門裡
  const inn=(a,x0,y0,tx=1000,ty=780)=>{const k=f>0?ss(a,a+1.4,f):0;return{dx:(tx-x0)*k,dy:(ty-y0)*k,k:1-.6*k,gone:k>=.98};};
  const S1=inn(.3,772,970),C1=inn(1,1222,962),T1=inn(1.5,985,1000);
  if(!S1.gone||f<0)A.item('sheep',{id:m(s,.2,1.9)?['flock.a','flock.b','flock.c'][Math.floor(s*4)%3]:m(f,.3,1.7)?alt(f,5,'flock.a','flock.b'):0,dx:S1.dx,dy:S1.dy-hopA(f,.3,1.7,5,14),k:S1.k});
  if(!C1.gone||f<0)A.item('family',{id:m(c_,.2,1.9)?alt(c_,3,'couple.wave','couple.wave2'):m(f,.2,1)?'couple.wave':0,dx:C1.dx,dy:C1.dy-hopA(f,1,2.4,5,14),k:C1.k});
  if(!T1.gone||f<0)A.item('turtles',{id:m(t,.2,1.9)?alt(t,3,'turts.a','turts.b'):m(f,.3,3)?alt(f,4,'turts.a','turts.b'):0,dx:T1.dx+wig(t,.2,1.9,4,8)-(m(t,.2,1.9)?40*hump(.2,.9,1.3,1.9,t):0),dy:T1.dy,k:T1.k});
  word(A,'快進來喔',1000,470,hump(.5,.8,2.4,2.8,f),48,...gold);word(A,'神把門關上了',1000,430,hump(4.3,4.6,5.8,6.4,f),50,...blue);}},
// 6 下大雨了
{bg:'bg.6',FT:6.8,sk:SN(1286,940,.55),
 st:{ark:{img:'ark',x:1000,y:860,s:.84,T:2.2,go:()=>{later_(.3,'creak');}},
  cloud:{img:'dcloud',x:860,y:215,s:.92,T:2.4,go:()=>{later_(.4,'dong');}},
  rain:{img:'rain',x:1236,y:310,s:.82,T:2.4,go:()=>{later_(.2,'water');}},
  spring:{img:'spring',x:718,y:982,s:.7,ts:1.1,T:2.4,go:()=>{lst([.3,.9],'water');later_(.3,'pop');}}},
 fgo:()=>{lst([.3,1.4,2.5,3.6],'water');later_(2.6,'creak');later_(4.4,'creak');later_(5.6,'win');},
 draw(A){const a=A.e('ark'),c_=A.e('cloud'),r=A.e('rain'),s=A.e('spring'),f=A.f;
  A.sc('tr','tree',668,792,.7,{swing:8,fx:['blow']});A.sc('pd','puddle',1140,985,.8,{id2:'ripple',hop:6,fx:['dip']});
  if(A.on('rain'))rain(A,80,f>0?1:.6);
  const wy=f>0?lerp(1090,728,ss(.4,4.6,f)):1090,lift=Math.min(0,wy+28-860);
  A.item('ark',{r:wig(a,.2,1.8,2,7)+(f>2.5?Math.sin(A.t*1.3)*1.4:0),dy:lift});
  if(wy<1060){A.put('sea.b',1000+Math.sin(A.t*.8)*26,wy);A.put('sea',1000-Math.sin(A.t*.6)*30,wy+52);}
  A.seek();
  A.item('cloud',{id:0,k:1+.1*arc(.2,.8,c_)+.08*arc(.9,1.6,c_),dx:wig(c_,.2,1.8,8,6)});
  if(m(c_,.5,1)||m(c_,1.2,1.5))A.put('bolt',870,352,1);
  A.item('rain',{id:m(r,.2,2.2)?['rain','rain.b','rain.big'][Math.floor(r*5)%3]:f>0?['rain','rain.b','rain.big'][Math.floor(f*4)%3]:0,k:1+.06*arc(.3,1.8,r)});
  A.item('spring',{id:m(s,.2,1.9)?alt(s,4,'spring.b','spring'):f>0&&f<5.5?alt(f,3,'spring.b','spring'):0,dy:f>0?lift*.8:0});
  if(!thumb&&m(c_,.5,.62)){const c=A.c;c.save();c.globalAlpha=.22;c.fillStyle='#ffffff';c.fillRect(0,0,2000,1010);c.restore();}
  word(A,'四十天、四十夜',1000,470,hump(1.4,1.8,4,4.5,f),50,...blue);word(A,'方舟浮起來了！',1000,420,hump(4.8,5.1,6.2,6.7,f),50,...gold);}},
// 7 水上漂啊漂
{bg:'bg.7',FT:6.6,sk:SN(1108,760,.45),
 st:{ark:{img:'ark.f',x:990,y:800,s:.86,T:2.4,go:()=>{later_(.3,'creak');later_(1,'hey',420);}},
  sun:{img:'sun',x:752,y:240,s:.9,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  moon:{img:'moon',x:1248,y:240,s:.86,T:2.4,go:()=>{lst([.4,.9],'owl');}},
  fish:{img:'fish',x:1246,y:952,s:1,ts:1.15,T:2.2,go:()=>{later_(.3,'dip');later_(1.4,'dip');}}},
 fgo:()=>{lst([.3,1.6,2.9,4.2],'note',520);lst([1,2.3,3.6],'water');later_(5.6,'win');},
 draw(A){const a=A.e('ark'),s=A.e('sun'),mn=A.e('moon'),fi=A.e('fish'),f=A.f;
  cloud(A,'c1',1000,130,.8);A.sc('fs','fish',712,962,.55,{id2:'fish.j',hop:60,fx:['dip']});A.sc('wv','ripple',830,884,.8,{hop:30,fx:['water']});
  // 太陽和月亮繞著天空輪流走（只在屋頂上方），一天又一天
  const go=f>0&&f<5.6,ph=go?ss(.2,5.6,f)*3:0,an=ph*Math.PI*2,sdx=248*(1-Math.cos(an)),sdy=-Math.sin(an)*88;
  if(go&&!thumb){fade(A,(1-Math.cos(an))/2*.28,()=>{const c=A.c;c.fillStyle='#14264a';c.fillRect(0,0,2000,1010);});}
  A.item('sun',{r:m(s,.2,1.9)?ss(.2,1.9,s)*360:0,dy:sdy,dx:sdx});
  if(A.on('sun')&&m(s,.3,1.9))sparks(A,752,240,s,.3,1.9,110);
  A.item('moon',{id:m(mn,.2,1.9)?'moon.o':0,r:wig(mn,.2,1.9,12,7),dy:-sdy,dx:-sdx});
  const bob=Math.sin(A.t*1.2)*6,rk=Math.sin(A.t*.9)*1.6+wig(a,.2,2,3,5);
  A.item('ark',{id:m(a,.2,2)?alt(a,2.5,'ark.f2','ark.f3'):f>0?alt(Math.min(f,5.8),1.6,'ark.f3','ark.f2'):0,r:rk,dy:bob});
  A.put('sea.b',1000+Math.sin(A.t*.8)*30,806);A.put('sea',1000-Math.sin(A.t*.55)*36,878);
  A.seek();
  const j=m(fi,.2,1.6)?(fi-.2)/1.4:f>0?clamp((f-4.4)/1.2):0;
  A.item('fish',{id:j>0&&j<1?'fish.j':0,dy:-Math.sin(clamp(j)*Math.PI)*170,dx:-Math.sin(clamp(j)*Math.PI)*60,r:j>0&&j<1?lerp(20,-50,j):0});
  if(m(fi,1.4,2.1))bits(A,1246,930,fi,1.4,2.1);
  word(A,'一天、兩天、好多天',1000,448,hump(1,1.4,4.4,5,f),46,...gold);}},
// 8 風來了
{bg:'bg.8',FT:6.8,sk:SN(1250,880,.5),
 st:{wind:{img:'wind',x:862,y:250,s:.95,T:2.4,go:()=>{later_(.3,'blow');later_(.9,'blow');}},
  ark:{img:'ark',x:872,y:752,s:.55,T:2.2,go:()=>{later_(.4,'creak');}},
  peak:{img:'ararat',x:1150,y:912,s:.92,T:2.2,go:()=>{lst([.3,.6,.9],'dip');}},
  sun:{img:'sun',x:1246,y:232,s:.8,ts:1.1,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}}},
 fgo:()=>{lst([.3,1,1.7],'blow');later_(2.6,'water');later_(4.3,'clank');later_(4.4,'wood',160);lst([4.6,5,5.4],'pop');later_(5.8,'win');},
 draw(A){const w=A.e('wind'),a=A.e('ark'),p_=A.e('peak'),s=A.e('sun'),f=A.f;
  cloud(A,'c1',1000,130,.9);A.sc('fs','fish',702,940,.55,{id2:'fish.j',hop:60,fx:['dip']});
  // 遠遠的山頭一個一個露出來
  [[700,664,.34,3.6],[1010,640,.26,4.1],[1310,672,.3,4.6]].forEach(([x,y,z,t0])=>{const k=f>0?ss(t0,t0+1.2,f):0;if(k>0)A.clip(c=>c.rect(x-200,y-200,400,208),()=>A.put('ararat',x,y+(1-k)*70,z));});
  if(A.on('wind')&&!thumb){const g=m(w,.2,2)?w:f>0&&f<4.4?f:-1;if(g>=0)for(let i=0;i<3;i++){const k=(g*.8+i/3)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('gust',800+k*340,300+i*120+Math.sin(k*5)*14,.8));}}
  A.item('wind',{id:m(w,.2,1.9)||m(f,.2,4)?'wind.b':0,k:1+.07*arc(.3,1,w)+.07*arc(1.1,1.8,w)+(m(f,.2,4)?.04*Math.sin(f*7):0),dx:wig(w,.2,1.9,6,9)});
  A.item('sun',{r:m(s,.2,1.9)?ss(.2,1.9,s)*360:f>0?ss(.3,5,f)*360:0,k:1+.1*arc(.4,1.6,s)});
  A.item('peak',{id:m(p_,.2,1.6)?'ararat.d':0,dy:-hopA(p_,.2,1.2,1,22),r:wig(p_,.2,1.4,2,14)});
  const sail=f>0?ss(1.2,4.3,f):0,ax=lerp(872,1131,sail),ay=lerp(752,766,sail)+Math.sin(A.t*1.3)*5*(1-sail);
  if(f<0||sail<.99){if(sail<.9)A.put('ripple',ax-120,ay+8,1),A.put('ripple',ax+130,ay+14,.9);}
  A.item('ark',{r:wig(a,.2,1.8,6,8)+(sail>0&&sail<1?Math.sin(f*4)*3:0)+(m(w,.3,2)?3*arc(.3,2,w):0),dx:ax-872,dy:ay-752,});
  A.seek();
  word(A,'呼～呼～',920,420,hump(.4,.8,2,2.5,f),54,...blue);word(A,'水退了一些',1000,450,hump(2.6,2.9,3.9,4.3,f),48,...green);word(A,'方舟停在山上',1000,440,hump(4.6,4.9,6.2,6.7,f),50,...gold);}},
// 9 烏鴉和鴿子
{bg:'bg.9',FT:6.8,sk:SN(690,772,.5),
 st:{noah:{img:'nb.std',x:1064,y:638,s:.9,T:2.4,go:()=>{later_(.4,'hey',220);}},
  raven:{img:'rv',x:750,y:554,s:1.05,T:2.4,after:()=>({x:702,y:262,s:.7}),go:()=>{lst([.3,1.3],'quack');}},
  dove:{img:'dv',x:1248,y:792,s:1.05,T:2.4,go:()=>{lst([.3,.9,1.5],'owl');}},
  pane:{img:'pane',x:1184,y:508,s:1,T:2.2,go:()=>{later_(.3,'creak');later_(1,'wood',260);}}},
 fgo:()=>{lst([.3,1.1],'quack');lst([2.6,3.2],'owl');later_(5,'blip');later_(5.8,'win');},
 draw(A){const n=A.e('noah'),rv=A.e('raven'),d=A.e('dove'),pn=A.e('pane'),f=A.f;
  cloud(A,'c1',760,230,.8);A.sc('rp','coil',716,690,.7,{swing:18,fx:['creak']});A.sc('wv','ripple',850,972,.8,{hop:26,fx:['water']});
  A.item('pane',{id:m(pn,.35,1)?'pane.half':0});
  A.item('noah',{id:m(n,.2,1.9)?alt(n,1.6,'nb.look','nb.look2'):m(f,.3,2.6)?'nb.look':m(f,2.6,4.6)?'nb.look2':f>=4.6?'nb.hand':0});
  A.seek();
  // 烏鴉飛出去、飛過來飛過去，再回到木架
  const loop=(e,a,b,rx,ry)=>{const k=clamp((e-a)/(b-a));return{dx:Math.sin(k*Math.PI*4)*rx*Math.sin(k*Math.PI),dy:-Math.sin(k*Math.PI)*ry,k};};
  // 經文 8:7：烏鴉飛出去後一直飛來飛去，不回木架
  const out=f>0?ss(.3,5.4,f):0,away=f>=5.4;
  const rl=m(rv,.2,2.2)?loop(rv,.2,2.2,40,away?50:170):f>0&&!away?loop(f,.3,5.4,40,90):{dx:0,dy:0,k:0},rf=(rl.k>0&&rl.k<1)||f>0;
  A.item('raven',{id:rf?alt(A.t,away?3:7,'rv.u','rv.d'):m(rv,.1,.2)?'rv.caw':0,dx:rl.dx+out*(702-750),dy:rl.dy+out*(262-554)+(away?Math.sin(A.t*2)*8:0),k:1-.33*out});
  // 鴿子繞一圈找不到地方停，回到挪亞手上
  let dx=0,dy=0,id=0;
  if(m(d,.2,2.2)){const k=(d-.2)/2;dx=Math.sin(k*Math.PI*2)*110;dy=-Math.sin(k*Math.PI)*190;id=alt(d,7,'dv.u','dv.d');}
  if(f>0){const hx=936-1248,hy=554-792;
   if(f<4.6){const k=clamp((f-1.6)/3),a=ss(0,1,k);dx=lerp(0,hx,a)+Math.sin(k*Math.PI*2)*-230;dy=lerp(0,hy,a)-Math.sin(k*Math.PI)*260+Math.sin(k*Math.PI*4)*40;id=k>0&&k<1?alt(A.t,7,'dv.u','dv.d'):0;}else{dx=hx;dy=hy;id='dv';}}
  A.item('dove',{id,dx,dy});
  word(A,'嘎！嘎！',760,260,hump(.4,.7,1.8,2.2,f),48,...gold);word(A,'都是水，沒地方停',1000,752,hump(2.6,2.9,4,4.4,f),46,...blue);word(A,'回來啦',900,700,hump(4.8,5.1,6.2,6.7,f),50,...green);}},
// 10 橄欖葉子
{bg:'bg.10',FT:7.4,sk:SN(960,940,.5),
 st:{tree:{img:'olive',x:782,y:874,s:.8,T:2.2,go:()=>{lst([.3,.6,.9],'puff');}},
  noah:{img:'nb.std',x:1246,y:688,s:.66,ts:1.1,T:2.4,go:()=>{lst([.3,.9],'hey',220);}},
  dove:{img:'dv.d',x:1004,y:404,s:1.05,T:2.4,go:()=>{lst([.3,.9,1.5],'owl');}},
  dusk:{img:'sun.o',x:1056,y:566,s:.72,T:2.4,go:()=>{later_(.4,'note',300);}}},
 fgo:()=>{later_(.4,'owl');later_(1.6,'puff');later_(3.1,'bell');later_(4.6,'note',300);later_(5,'owl');later_(6.4,'win');},
 draw(A){const t=A.e('tree'),n=A.e('noah'),d=A.e('dove'),s=A.e('dusk'),f=A.f;
  cloud(A,'c1',760,250,.75);A.sc('fl','fl',690,975,.62,{swing:14,fx:['pop']});A.sc('pd','puddle',1200,968,.66,{id2:'ripple',hop:6,fx:['dip']});
  if(f>4.4&&!thumb)fade(A,hump(4.4,5,5.6,6.2,f)*.45,()=>{const c=A.c;c.fillStyle='#1c2450';c.fillRect(0,0,2000,1010);});
  A.item('dusk',{dy:(m(s,.2,2.2)?46*hump(.2,1,1.4,2.2,s):0)+(f>0?(f<5.6?110*hump(4.2,5,5.2,5.8,f):0):0),r:wig(s,.2,2,4,4)});
  A.item('tree',{id:m(t,.2,1.9)||m(f,1.4,2.2)?alt(m(f,1.4,2.2)?f:t,6,'olive.a','olive.b'):0});
  A.item('noah',{id:m(n,.2,1.9)?alt(n,3,'nb.wave','nb.wave2'):m(f,2.8,4.4)?'nb.hand':f>=6?'nb.wave':0});
  A.seek();
  let dx=0,dy=0,id=0,k_=1;
  if(m(d,.2,2.2)){const k=(d-.2)/2;dx=Math.sin(k*Math.PI*2)*70;dy=-Math.sin(k*Math.PI*2)*50;id=alt(d,7,'dv.u','dv.d');}
  if(f>0){const leg=(x0,y0,x1,y1,a,b,lift=70)=>{const k=ss(a,b,f);dx=lerp(x0,x1,k)-1004;dy=lerp(y0,y1,k)-404-Math.sin(k*Math.PI)*lift;};
   if(f<1.7){leg(1004,404,852,690,.3,1.6);id=alt(A.t,7,'dv.u','dv.d');}
   else if(f<3){leg(852,690,1152,622,2,2.9);id=f<2?'dv.leaf':alt(A.t,7,'dv.leafu','dv.leafd');}
   else if(f<4.6){leg(1152,622,1152,622,3,3.1,0);id='dv.leaf';}
   else{leg(1152,622,912,612,5,6.6,200);k_=lerp(1,.55,ss(5,6.6,f));id=f<6.6?alt(A.t,7,'dv.u','dv.d'):'dv';}}
  A.item('dove',{id,dx,dy,k:k_});
  word(A,'橄欖葉！',1010,480,hump(2.8,3.1,4,4.4,f),52,...green);word(A,'過了七天……',1000,330,hump(4.5,4.8,5.6,5.9,f),46,...blue);word(A,'這次牠不回來了',1000,420,hump(6,6.3,7,7.4,f),46,...gold);}},
// 11 走出方舟
{bg:'bg.11',FT:6.4,sk:SN(1262,985,.5),
 st:{family:{img:'family',x:1014,y:962,s:.5,T:2.4,go:()=>{lst([.3,.8,1.3],'hop');}},
  lions:{img:'lions',x:784,y:820,s:.44,T:2.6,go:()=>{lst([.5,1.4],'heave');}},
  elephants:{img:'eles',x:1220,y:806,s:.45,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',120);later_(1.4,'hey',190);}},
  rabbits:{img:'rabs',x:800,y:990,s:.55,ts:1.15,T:2.4,go:()=>{lst([.3,.8,1.3,1.7],'hop');}}},
 fgo:()=>{later_(.3,'hey',420);lst([1,1.5,2,2.5],'hop');lst([3,3.4,3.8,4.2,4.6],'pop');later_(5.2,'win');},
 draw(A){const fm=A.e('family'),l=A.e('lions'),el_=A.e('elephants'),r=A.e('rabbits'),f=A.f;cloud(A,'c1',760,160,.9);
  butterfly(A,'bf',1300,520);A.sc('sp','sprout',1304,928,.8,{swing:16,fx:['pop']});A.sc('bd','bird',690,400,.55,{id2:'bird.f',hop:36,fx:['tweet']});
  [[668,930],[730,780],[900,990],[1150,1000],[1330,910],[1290,760],[1090,770],[905,765]].forEach(([x,y],i)=>{const k=f>0?ss(2.8+i*.24,3.3+i*.24,f):0;if(k>0)A.put(i%2?'fl':'fl.o',x,y,.42*k);});
  const out=(a,dir,far=26)=>({dx:dir*far*(f>0?hump(a,a+1,4.6,5.6,f):0),dy:-hopA(f,a,a+1.6,3,26)});
  A.item('lions',{id:m(l,.2,2.3)?'lions.stretch':f>.5?'lions.smile':0,...out(1,-1)});
  A.item('elephants',{id:m(el_,.2,1.9)?alt(el_,3,'eles.step','eles.up'):m(f,1.3,3)?alt(f,3,'eles.step','eles'):f>=3?'eles.up2':0,dy:-hopA(el_,.2,1.4,3,20)-hopA(f,1.3,3,3,20),dx:out(1.3,1).dx});
  A.item('family',{id:m(fm,.2,1.9)?'family.yay':f>.3?'family.yay':0,dy:-hopA(fm,.3,1.5,3,30)-hopA(f,.3,2,4,28)});
  A.item('rabbits',{id:m(r,.2,1.9)?alt(r,3,'rabs.a','rabs.b'):m(f,2,4)?alt(f,3,'rabs.a','rabs.b'):0,dy:-hopA(r,.2,1.8,4,24),dx:out(2,-1,20).dx+wig(r,.2,1.8,14,4)});
  A.seek();
  word(A,'地乾了！',1000,450,hump(.4,.8,2.4,2.9,f),56,...green);word(A,'大家出來囉',1000,430,hump(3.2,3.5,5.4,5.9,f),50,...gold);}},
// 12 天上的彩虹
{bg:'bg.12',FT:7,sk:SN(1300,842,.5),
 st:{altar:{img:'altar',x:778,y:962,s:.82,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',200);later_(1.4,'puff');}},
  family:{img:'kneel',x:1118,y:986,s:.54,T:2.4,go:()=>{later_(.4,'note',440);later_(1,'note',520);}},
  rainbow:{img:'rainbow',x:984,y:440,s:1,T:2.6,go:()=>{[523,587,659,698,784,880,988].forEach((n,i)=>later_(.3+i*.24,'note',n));}},
  cloud:{img:'wcloud',x:1238,y:446,s:.72,ts:1.1,T:2.2,go:()=>{lst([.3,.9],'puff');}}},
 fgo:()=>{[523,659,784,988,1175].forEach((n,i)=>later_(.4+i*.3,'note',n));later_(2.6,'bell');later_(3.6,'bell');later_(5.6,'win');},
 draw(A){const al=A.e('altar'),fm=A.e('family'),rb=A.e('rainbow'),cl=A.e('cloud'),f=A.f;
  A.sc('fl','fl.o',690,800,.7,{swing:14,fx:['pop']});A.sc('lm','lamb',1286,780,.55,{hop:30,fx:['hey',560]});butterfly(A,'bf',700,560);
  const big=f>0?ss(.3,2.6,f):0;
  A.item('rainbow',{id:m(rb,.2,2.2)?'rainbow.'+Math.min(6,Math.floor((rb-.2)*3.6)):0,k:1+.2*big,dy:36*big});
  if(f>.6&&!thumb)sparks(A,1000,250,f,.6,5.8,260);
  A.item('cloud',{sy:1+.1*(arc(.2,.6,cl)-arc(.6,1,cl))+.06*arc(1.1,1.6,cl),dx:wig(cl,.2,1.8,10,6)});
  // 石頭一塊一塊疊起來
  const lay_=m(al,.2,1.3);
  A.item('altar',{id:lay_?(al<.55?'altar.1':al<.9?'altar.2':0):0,sy:1-.05*(arc(.5,.7,al)+arc(.85,1.05,al)+arc(1.25,1.45,al))});
  if(A.on('altar')&&!thumb){const g=f>0?1:hump(1.4,1.6,1.9,2.3,al);if(g>0){fade(A,g,()=>A.put('flame',778,884,.62+.06*Math.sin(A.t*9)));for(let i=0;i<3;i++){const k=(A.t*.34+i/3)%1;fade(A,Math.sin(k*Math.PI)*.85*g,()=>A.put('puff',790+Math.sin(k*5)*20,830-k*190,.6+k*.6));}}}
  A.item('family',{id:m(fm,.2,1.9)?alt(fm,1.6,'kneel.bow','kneel.up'):m(f,.2,1.6)?'kneel.bow':f>=1.6?'kneel.up':0});
  A.seek();
  if(f>=3.5)hearts(A,1110,820,f,3.5,6.4);
  word(A,'彩虹是約定的記號',1000,560,hump(2.2,2.6,5.6,6.4,f),48,...red);}}
]});}

START();
