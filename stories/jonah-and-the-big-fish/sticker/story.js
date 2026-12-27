// 《約拿和大魚》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,fr=A=>A.f>=0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
// 找小螃蟹
const SK=(x,y,s=.7)=>({img:'crab',hap:'crab.h',x,y,s,keep:1});
const blink=(e,n,a,b,r=14)=>m(e,a,b)&&Math.sin((e-a)*r)>0?n:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const clouds=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*26,y,s,{hop:10,fx:['puff']}));
// 雨
const rainFX=(A,a)=>{if(a<=.01||thumb)return;const c=A.c;c.save();c.globalAlpha*=.5*a;c.strokeStyle='#dbe6f4';c.lineWidth=3.5;c.lineCap='round';c.beginPath();for(let i=0;i<60;i++){const x=(i*137)%1500+300,y=((i*251)%760+A.t*520)%780;c.moveTo(x,y);c.lineTo(x-12,y+30);}c.stroke();c.restore();};
BOOK({side:'#ead7b6',tray:'#b9d4e3',pages:[
// 1 神叫約拿
{bg:'bg.1',FT:6,sk:SK(724,872,.72),
 st:{jonah:S('j.stand',900,952,.74,seq([.4,'hey',330])),light:S('shine',926,250,.8,seq([.1,'bell'],[1,'bell']),{T:3,ts:.9}),city:S('city',1196,628,.82,seq([.2,'creak'],[1.2,'note',700]),{ts:1.1})},
 fgo:()=>{play('dong');later(1.4,()=>play('bell'));later(3.6,()=>play('hey',220));},
 draw(A){const j=A.e('jonah'),l=A.e('light'),c=A.e('city'),f=A.f;
  clouds(A,[['c1','cloud',1000,208,.9],['c2','cloud',650,150,.5]]);A.sc('b','gull2',1280+Math.sin(A.t*.5)*40,250+Math.sin(A.t*1.3)*12,.5,{hop:20,fx:['tweet']});
  if(A.on('light')){const g=(l>=0?A.hump(0,.8,1.8,3,l):0)+(f>=0?A.hump(0,1,4.4,6,f):0);if(g>0)fade(A,g,()=>A.put('glow',926,250,1+g*.25));}
  A.item('light',{id:m(l,.3,2.3)?'shine2':0,k:1+.03*Math.sin(A.t*1.6)});
  if(f>=0&&A.on('city'))fade(A,A.hump(.3,1.4,4.6,5.8,f),()=>{A.put('beam',1196,240,.6,0,.6);A.put('glow',1196,560,.55);});
  A.item('city',{id:blink(c,'city.w',.2,2.4,9)||(f>1&&f<4.6&&Math.sin(f*9)>0?'city.w':0)});A.seek();
  A.item('jonah',{id:m(j,.3,2)?'j.listen':m(f,.4,1.6)?'j.listen':m(f,1.6,3.2)?'j.look':m(f,3.2,6)?'j.no':f>=6?'j.no':0,dx:f>=3.2?wig(f,3.2,4.4,4,9):0});}},
// 2 坐船逃走
{bg:'bg.2',FT:7,sk:SK(704,996,.72),
 st:{ship:S('ship',1122,830,.76,seq([.2,'blow'],[1,'water'])),jonah:S('j.bag',772,966,.6,seq([.3,'wood',300],[.9,'wood',330])),captain:S('c.ask',946,960,.6,seq([.4,'hey',230])),purse:S('purse',1262,884,.78,seq([.2,'clank'],[.8,'clank']),{ts:1.5,T:2})},
 fgo:()=>{play('wood',300);later(.6,()=>play('wood',320));later(1.2,()=>play('wood',340));later(1.8,()=>play('wood',360));later(3,()=>play('blow'));later(3.6,()=>play('water'));},
 draw(A){const s=A.e('ship'),j=A.e('jonah'),c=A.e('captain'),p=A.e('purse'),f=A.f;
  clouds(A,[['c1','cloud',820,250,.5],['c2','cloud',1240,150,.7]]);A.sc('g1','gull',1000+Math.sin(A.t*.6)*60,330+Math.sin(A.t*1.4)*16,.7,{id2:'gull2',hop:24,fx:['tweet'],say:'海鷗叫：啾啾！'});A.sc('g2','gull2',1330+Math.sin(A.t*.5+2)*40,270,.5,{hop:24,fx:['tweet']});
  A.put('light.h',908,582,.95);if((now-(fix.lh??-9))<1.6)A.put('light.b',908,582,.95);A.hit('lh',880,440,58,142,['blip'],'燈塔亮起來了。');
  // 船：演完開走
  const go=f>=3?ss(3,6.6,f):0,bob=Math.sin(A.t*1.2)*4+(s>=0?wig(s,.1,2.3,5,7):0);
  const bx=1122+go*110,by=830-go*206,bk=1-go*.56;
  if(A.on('ship')){const q=A.q('ship');q.after=go>.01?()=>({x:bx,y:by,s:q.s*bk}):null;
   if(go>.01){A.put(m(f,3,6)?'ship2':'ship',bx,by+bob,.76*bk);}else A.item('ship',{id:m(s,.3,2.1)?'ship2':0,dy:bob,r:wig(s,.2,2.4,4,1.6)});
  }else A.item('ship');
  A.put('wv.c1',-120+Math.sin(A.t*.7)*30,812,1,0,.3);
  if(A.on('ship'))A.put('plank',988,884,1,-58*(1-ss(3,3.8,f))*ss(.1,.7,A.since('ship')));
  A.seek();
  A.item('purse',{id:0,dy:-hopA(p,.1,1.6,3,34),r:wig(p,.1,1.6,6,8)});
  const wa=f>=0&&A.on('jonah')?ss(.2,3,f):-1,q=A.q('jonah'),sx=bx-52,sy=by-72*bk;
  if(wa>=1){const z=ss(3,3.3,f);A.put('j.bagl',lerp(1070,sx,z),lerp(760,sy,z)+bob,lerp(.34,.34*bk,z));A.put('hull',bx,by+bob,.76*bk);q.after=()=>({x:go>0?sx:1070,y:go>0?sy:760,s:go>0?.34*bk:.34});}
  A.item('captain',{id:blink(c,'c.wave',.3,2.2,9)||(m(f,.2,3)&&Math.sin(f*8)>0?'c.wave':f>=3?'c.stand':0)});
  // 約拿走上船
  if(wa>=0){if(wa<1){const up=clamp((wa-.6)/.4);A.put(Math.sin(f*9)>0?'j.bag':'j.bag2',wa<.6?lerp(772,988,wa/.6):lerp(988,1070,up),(wa<.6?lerp(966,884,wa/.6):lerp(884,760,up))-Math.abs(Math.sin(f*9))*9,lerp(.6,.34,wa));q.after=()=>({x:1070,y:760,s:.34});}}
  else{q.after=null;A.item('jonah',{id:m(j,.3,1.3)?(Math.sin(j*14)>0?'j.bag2':0):m(j,1.3,2.3)?'j.bagl':0,dx:m(j,.2,2.5)?36*A.hump(.2,1.1,1.6,2.5,j):0,dy:-hopA(j,.2,1.3,3,14)});}}},
// 3 大風大浪
{bg:'bg.3',FT:6,dark:true,sk:SK(704,996,.72),
 st:{cloud:S('storm',1004,268,.9,seq([.1,'blow'],[.9,'blow'],[1.6,'puff']),{ts:1}),rope:S('r.pull',786,966,.62,seq([.3,'heave'],[1.3,'heave'])),pray:S('g.pray',1012,962,.72,seq([.3,'hey',260],[1.4,'hey',230])),crate:S('crate',1236,952,1,seq([.3,'creak'],[1.3,'creak'],[2,'wood',200]))},
 fgo:()=>{play('water');later(.8,()=>play('blow'));later(1.8,()=>play('heave'));later(2.8,()=>{play('dip');play('water');});later(4,()=>play('water'));},
 draw(A){const c=A.e('cloud'),r=A.e('rope'),p=A.e('pray'),k=A.e('crate'),f=A.f,big=A.on('cloud')?1:.55,rough=(c>=0?A.hump(0,.6,1.8,2.5,c):0)+(f>=0?A.hump(0,1.2,4.4,6,f):0);
  A.sc('cd','cloud.d',700+Math.sin(A.t*.4)*24,240,1,{hop:12,fx:['puff']});A.sc('cd2','cloud.d',1330+Math.sin(A.t*.35+2)*24,330,.9,{hop:12,fx:['puff']});
  const hv=Math.sin(A.t*1.6)*(8+10*big)+Math.sin(A.t*7)*rough*8;
  A.put('wv.s1',-140+Math.sin(A.t*1.1)*46,628+hv-rough*44,1);A.put('wv.s2',-90-Math.sin(A.t*.9)*52,700-hv*.6-rough*20,1);
  A.hit('sea',700,640,600,70,['water'],'嘩啦！好大的浪。');
  A.put('rigging',0,0,1);A.sc('lt','lantern',1128,168,.9,{swing:14,fx:['creak']});
  // 貨物箱：演完丟進海裡，漂在欄杆後面
  const cq=A.q('crate'),cz=f>=2&&A.on('crate')?clamp((f-2)/1.1):0;cq.after=cz>0?()=>({x:1270,y:700,s:.56}):null;
  if(cz>=1){const t=f-3.1;A.put('crate',1270+Math.sin(A.t*1.3)*8,704+ss(0,.6,t)*6+Math.sin(A.t*2)*6,.56,150);if(t<.8)fade(A,1-t/.8,()=>A.put('splash',1270,700,1.3));}
  A.put('deck',0,0,1);A.put('coil',1350,986,.7);A.put('bucket',690,930,.9);
  // 大浪打上來
  if(f>=.6&&f<4)for(const[x,d]of[[700,.6],[1290,1.3],[900,2.2]]){const z=(f-d)/1.2;if(z>0&&z<1)fade(A,Math.sin(z*Math.PI),()=>A.put('splash',x,790,1.1+z*.6));}
  A.item('cloud',{id:m(c,.2,2.3)||m(f,.2,4.6)?'storm2':0,dx:Math.sin(A.t*.8)*8,k:1+(c>=0?A.hump(0,.6,1.8,2.5,c)*.06:0)});A.seek();
  A.item('rope',{id:m(r,.3,.9)||m(r,1.3,1.9)||(m(f,.3,5)&&Math.sin(f*5)>0)?'r.pull2':0});
  A.item('pray',{id:m(p,.3,1)||m(p,1.4,2.1)||(m(f,.4,4.6)&&Math.sin(f*4)>0)?'g.pray2':0});
  // 貨物箱飛在半空
  if(cz>0&&cz<1)A.put('crate',lerp(1236,1270,cz),lerp(952,720,cz)-Math.sin(cz*Math.PI)*190,1-.4*cz,cz*150);
  else if(cz<=0)A.item('crate',{dx:k>=0?wig(k,.2,2.3,2,-56):wig(f,.2,2,2,-40),r:wig(k,.2,2.3,4,4)});
  rainFX(A,.5+.5*big);}},
// 4 睡覺的約拿
{bg:'bg.4',FT:5.6,sk:SK(1330,752,.66),
 st:{jonah:S('j.sleep',922,928,.82,seq([.2,'blow'],[1.3,'blow']),{T:3}),lamp:S('lamp',1056,210,1,seq([.1,'creak'],[1.1,'creak']),{ts:1.1}),jar:S('jar',694,986,.9,seq([.3,'wood',260],[1,'wood',240],[1.6,'dip']),{ts:1.1}),captain:S('c.lean',1232,968,.66,seq([.3,'hey',300],[1.2,'hey',340]))},
 fgo:()=>{play('hey',300);later(.8,()=>play('hey',380));later(1.8,()=>play('wood',220));later(2.6,()=>play('pop'));later(3.4,()=>play('hey',420));},
 draw(A){const j=A.e('jonah'),l=A.e('lamp'),w=A.e('jar'),c=A.e('captain'),f=A.f;
  A.clip(g=>g.arc(820,440,74,0,7),()=>{const h=Math.sin(A.t*1.5)*14+wig((now-(fix.port??-9)),0,1,4,16);A.put('wv.s1',-200+Math.sin(A.t)*60,412+h,1,0,.6);A.put('wv.s2',-150-Math.sin(A.t*.8)*60,446-h*.5,1,0,.6);});
  A.hit('port',730,350,180,180,['water'],'圓窗外面，浪好大。');
  const sw=(l>=0?wig(l,.1,2.5,5,15):0)+Math.sin(A.t*1.4)*2.4+wig(f,0,2,4,10);
  if(A.on('lamp'))A.put('lamp.g',1056,210,1,sw*.5);
  A.item('lamp',{r:sw});A.hit('sack',1256,700,150,170,['puff'],'麻布袋軟軟的。');A.seek();
  const awake=f>=2.4,q=A.q('jonah');q.after=null;
  if(awake&&A.on('jonah')){A.put('j.wake',922,928,.82*(1+.08*A.hump(2.4,2.6,2.7,3,f)));q.after=()=>({img:'j.wake',x:922,y:928,s:.82});}
  else{A.item('jonah',{id:m(j,.4,1.4)||m(j,1.8,2.7)?'j.sleep2':0,dx:wig(f,1.6,2.4,6,8)});
   if(A.on('jonah')&&!thumb){const amp=j>=0?A.hump(0,.3,2.3,2.8,j):0,z=j>=0&&j<2.8?(j/1.4)%1:(A.t*.35)%1,x=806-z*30,y=800-z*120;fade(A,.6*(1-z)+.35*amp,()=>A.put('zz',x,y,.7+z*1.2+amp*.4));}}
  A.item('jar',{id:0,r:wig(w,.2,2.3,5,17)+wig(f,.4,1.8,4,8),dx:w>=0?wig(w,.3,2.2,2,22):0});
  A.item('captain',{id:blink(c,'c.call',.3,2.3,8)||(m(f,0,2.6)?'c.call':f>=2.6?'c.wave':0),dy:-hopA(f,.1,2,3,16)});}},
// 5 抽籤
{bg:'bg.5',FT:5.4,sk:SK(704,996,.72),
 st:{pot:S('pot',1010,880,.98,seq([.2,'rattle'],[1,'rattle']),{ts:1.5,T:2.4}),rope:S('r.stand',756,962,.6,seq([.4,'wood',520],[1.4,'pop'])),pray:S('g.stand',884,966,.66,seq([.3,'hey',300])),jonah:S('j.shy',1204,964,.66,seq([.3,'hey',230]))},
 fgo:()=>{play('rattle');later(.8,()=>play('rattle'));later(1.8,()=>play('pop'));later(2.9,()=>play('dong'));later(3.6,()=>play('hey',220));},
 draw(A){const p=A.e('pot'),r=A.e('rope'),g=A.e('pray'),j=A.e('jonah'),f=A.f;
  A.sc('cd','cloud.d',760+Math.sin(A.t*.3)*24,200,.9,{hop:12,fx:['puff']});A.sc('cd2','cloud.d',1280+Math.sin(A.t*.25+2)*24,280,.7,{hop:12,fx:['puff']});
  const hv=Math.sin(A.t*1.4)*12;A.put('wv.s1',-140+Math.sin(A.t)*40,646+hv,1);A.put('wv.s2',-90-Math.sin(A.t*.8)*44,710-hv*.6,1);A.hit('sea',700,650,600,60,['water'],'海浪嘩啦嘩啦。');
  A.put('rigging',0,0,1);A.sc('lt','lantern',872,168,.9,{swing:14,fx:['creak']});A.put('deck',0,0,1);A.put('bucket',690,930,.9);A.put('coil',1340,986,.7);
  A.item('pray',{id:m(g,.3,2.2)?'g.tilt':m(f,2.6,4)?'g.tilt':0});
  A.item('rope',{id:m(r,.3,1.3)?'r.draw':m(r,1.3,2.4)?'r.show':m(f,.4,1.8)?'r.draw':f>=3?'r.look':0});
  A.put('barrel',1010,976,1);
  A.item('pot',{r:wig(p,.1,2,9,12)+wig(f,.1,1.7,9,12),dy:-hopA(p,.2,1.8,4,12)});A.seek();
  A.item('jonah',{id:m(j,.3,2)?'j.shy2':m(f,2.6,3.6)?'j.look':f>=3.6?'j.shy2':0});
  // 黑色的籤跳出來
  if(f>=1.8&&!thumb){const z=clamp((f-1.8)/1);A.put('lot',lerp(1010,1110,z),lerp(792,966,z)-Math.sin(z*Math.PI)*190+(z>=1?-hopA(f,2.8,3.3,1,18):0),1.2,z*360);}}},
// 6 海安靜了
{bg:'bg.6',FT:8.4,sk:SK(1292,990,.66),
 st:{jonah:S('j.swim',918,884,.68,seq([.2,'dip'],[1.2,'dip'])),sun:S('sun',1228,240,.92,seq([.2,'bell']),{ts:1}),sailors:S('sailors',792,664,.5,seq([.3,'hey',300],[1.3,'hey',340]),{ts:1.3}),fish:S('fish',1190,944,.56,seq([.2,'gulu',3],[1.4,'water']),{ts:1,T:3})},
 level(A){return A.on('jonah')?1:0;},rate:.45,
 fgo:()=>{play('water');later(1.6,()=>play('win'));later(2.8,()=>play('gulu',5));later(4.6,()=>play('pop'));later(5.2,()=>play('dip'));later(6.6,()=>play('water'));},
 draw(A){const j=A.e('jonah'),s=A.e('sun'),w=A.e('sailors'),h=A.e('fish'),f=A.f,calm=Math.max(A.lev,f>=0?1:0),st=1-calm;
  if(calm>0)fade(A,calm,()=>A.put('sky6',0,0,1));
  fade(A,st,()=>{A.put('cloud.d',800+Math.sin(A.t*.4)*30,200,1);A.put('cloud.d',1260+Math.sin(A.t*.3)*30,150,1.2);});
  clouds(A,[['c1','cloud',700,330,.3]]);
  A.item('sun',{r:A.t*6+(s>=0?ss(0,2.3,s)*360:0),k:1+(s>=0?A.hump(0,.6,1.6,2.5,s)*.14:0)});
  const hv=Math.sin(A.t*1.3)*(5+20*st),rock=Math.sin(A.t*1.1)*(1+4*st);
  // 左邊的船
  A.put('ship.bare',800,712+hv*.5,.66,rock);
  A.item('sailors',{id:blink(w,'sailors2',.3,2.2,7)||(m(f,1.4,4.4)?'sailors3':f>=4.4?'sailors2':0),dy:hv*.5});
  A.put('hull',800,712+hv*.5,.66,rock);A.hit('ship',640,620,330,90,['creak'],'船搖啊搖。');
  if(st>.02)fade(A,st,()=>{A.put('wv.s1',-140+Math.sin(A.t*1.4)*50,668+hv,1);});fade(A,calm,()=>A.put('wv.c1',-140+Math.sin(A.t*.7)*30,690+hv,1));
  A.sc('fl1','fishlet',690+Math.sin(A.t*.6)*40,800,.6,{hop:44,fx:['dip'],say:'小魚跳出水面！'});
  // 約拿和大魚
  const come=f>=2.2?ss(2.2,3.8,f):0,open=m(f,3.4,4.9),gulp=f>=3.9?ss(3.9,4.8,f):0,back=f>=5.3?ss(5.3,7.6,f):0;
  const fx=lerp(lerp(1190,1100,come),1060,back),fy=944+Math.sin(A.t*1.4)*6-A.hump(3.6,4.4,4.8,5.4,f)*14,fs=.56+come*.1;
  const qj=A.q('jonah'),qf=A.q('fish');qj.after=qf.after=null;
  const jx=lerp(918,fx-170*fs,gulp),jy=lerp(884,fy-30,gulp)+Math.sin(A.t*1.8)*6,js=.68*(1-gulp*.62);
  if(A.on('fish')&&f>=2.2){const id=open?'fish.o':m(f,5.4,7.6)&&Math.sin(f*8)>0?'fish.t':Math.sin(A.t*2)>.7?'fish.u':'fish';
   if(gulp<1&&A.on('jonah')){A.put(id,fx,fy,fs);A.put(f<5?'j.swim3':'j.swim',jx,jy,js);}else{A.put(id,fx,fy,fs);}
   qf.after=()=>({x:fx,y:fy,s:fs});qj.after=()=>({x:-900,y:-900});}
  else{A.item('jonah',{id:m(j,.3,.9)||m(j,1.5,2.2)?'j.swim2':0,dy:Math.sin(A.t*1.8)*6+wig(j,.1,2.4,4,10)});
   A.item('fish',{id:m(h,.2,2.4)?(Math.sin(h*10)>0?'fish.t':'fish.u'):0,dy:Math.sin(A.t*1.4)*5,dx:wig(h,.1,2.8,2,-26)});if(h>=1.2&&h<2.4)fade(A,Math.sin((h-1.2)/1.2*Math.PI),()=>A.put('splash',1196,832,.8+(h-1.2)*.3));}
  // 前面的浪蓋住腰和魚肚
  const wy=848+hv*.5;if(st>.02)fade(A,st,()=>A.put('wv.s2',-90-Math.sin(A.t*1.1)*46,wy,1));fade(A,calm,()=>A.put('wv.c2',-90-Math.sin(A.t*.6)*30,wy,1));
  if(f>=4.7&&f<5.8)fade(A,Math.sin((f-4.7)/1.1*Math.PI),()=>A.put('foam',fx-120,884,1.1));
  A.put('drift',1300,996,.8,Math.sin(A.t*1.2)*3);A.seek();rainFX(A,st*.8);}},
// 7 在魚肚子裡
{bg:'bg.7',FT:6,dark:true,sk:SK(1130,994,.64),
 st:{jonah:S('j.pray',1006,950,.9,seq([.3,'hey',330],[1.4,'note',620]),{T:2.8}),weed:S('weed',758,940,.92,seq([.2,'dip'],[1.2,'dip'])),bubbles:S('bubbles',1240,956,.92,seq([.2,'gulu',4],[1.4,'blip']),{ts:1}),light:S('ray',1006,300,.82,seq([.2,'bell']),{ts:1,T:3})},
 fgo:()=>{play('gulu',3);later(1.2,()=>play('dong'));later(2.2,()=>play('note',660));later(2.8,()=>play('note',784));later(3.4,()=>play('note',880));later(4,()=>play('bell'));},
 draw(A){const j=A.e('jonah'),w=A.e('weed'),b=A.e('bubbles'),l=A.e('light'),f=A.f,br=Math.sin(A.t*1.1);
  // 魚肚子慢慢呼吸
  fade(A,.16+.1*br,()=>A.put('glow',1000,720,1.7+br*.06));
  [[700,'d1'],[880,'d2'],[1180,'d3'],[1300,'d4']].forEach(([x,n],i)=>{const k=(A.t*.34+i*.29)%1;if(!thumb)A.sc(n,'drop',x,130+k*k*740,.9,{hop:0,fx:['note',900+i*60],say:'滴答！'});});
  if(A.on('light')){const g=(l>=0?A.hump(0,1,1.8,3,l):0)+(f>=0?ss(.6,2.4,f):0);fade(A,.45+g*.55,()=>A.put('beam',1006,240,1,0,.9));if(g>0)fade(A,g*.8,()=>A.put('glow',1006,780,.9));}
  A.item('light',{id:m(l,.4,2.4)?'ray2':0,k:1+.03*br,r:Math.sin(A.t*.6)*3});
  A.hit('puddle',820,916,120,60,['water'],'啪嗒，水花！');
  A.item('weed',{id:m(w,.2,2.3)?(Math.sin(w*7)>0?'weed2':'weed3'):0,r:Math.sin(A.t*1.2)*1.6+wig(f,0,3,3,4)});
  A.item('jonah',{id:m(j,.4,1.9)?'j.pray2':m(f,.2,2.2)?'j.pray2':m(f,2.2,6)||f>=6?'j.thank':0});A.seek();
  A.item('bubbles',{dy:Math.sin(A.t*1.7)*3-(b>=0?A.hump(.1,1,1.6,2.5,b)*46:0),k:1+(b>=0?wig(b,.1,2.3,6,.06):0)});
  if(A.on('bubbles')&&!thumb&&(b>=0||f>=0)){const t=b>=0?b:f;for(let i=0;i<4;i++){const z=(t*.7-i*.2);if(z>0&&z<1)fade(A,Math.sin(z*Math.PI),()=>A.put('bubble.s',1180+i*40+Math.sin(z*8)*10,880-z*300,.5+i*.1));}}}},
// 8 回到陸地
{bg:'bg.8',FT:7,sk:SK(976,990,.6),
 st:{fish:S('fish',1182,826,.6,seq([.3,'gulu',3],[1.1,'water']),{ts:1,T:2.8}),jonah:S('j.sit',854,948,.82,seq([.2,'dip'],[.8,'dip'],[1.4,'hop'])),light:S('shine',980,250,.86,seq([.2,'bell'],[1,'bell']),{ts:.9,T:3})},
 fgo:()=>{play('bell');later(1.2,()=>play('hop'));later(2,()=>play('puff'));later(3,()=>play('wood',300));later(3.6,()=>play('wood',320));later(4.2,()=>play('wood',340));later(5,()=>play('hey',420));},
 draw(A){const h=A.e('fish'),j=A.e('jonah'),l=A.e('light'),f=A.f;
  clouds(A,[['c1','cloud.p',730,200,.5],['c2','cloud.p',1280,330,.4]]);A.sc('g1','gull2',1150+Math.sin(A.t*.6)*70,420+Math.sin(A.t*1.4)*14,.5,{id2:'gull',hop:24,fx:['tweet']});
  A.hit('palm',560,470,180,200,['puff'],'棕櫚樹沙沙響。');
  if(A.on('light')){const g=(l>=0?A.hump(0,.8,1.8,3,l):0)+(f>=0?A.hump(0,.6,2.4,3.6,f):0);if(g>0){fade(A,g,()=>{A.put('glow',980,250,1.1);A.put('beam',900,270,.85,13);});}}
  A.item('light',{id:m(l,.3,2.3)||m(f,0,2.6)?'shine2':0,k:1+.03*Math.sin(A.t*1.6)});
  A.hit('sea',1090,640,270,90,['water'],'海浪沖上沙灘。');
  A.item('fish',{id:m(h,.3,1.9)?'fish.o':Math.sin(A.t*2)>.8?'fish.u':0,dx:wig(h,.1,2.6,2,-22),dy:Math.sin(A.t*1.4)*5+wig(f,3,5,3,10)});
  if(A.on('fish')){A.put('shallow',1196+Math.sin(A.t*.9)*8,832+Math.sin(A.t*1.3)*3,1);A.put('foam',1160+Math.sin(A.t*.9)*10,838,.9);if(m(h,.9,2.4))fade(A,Math.sin((h-.9)/1.5*Math.PI),()=>A.put('splash',1040,790,.8+(h-.9)*.3,-20));}
  A.seek();
  const q=A.q('jonah');q.after=null;
  if(f>=2&&A.on('jonah')){const a=ss(2.8,5.4,f),x=lerp(854,744,a),y=lerp(948,962,a);
   if(f<2.8)A.put('j.up',x,948-hopA(f,2,2.6,1,20),.7);else if(a<1)A.put(Math.sin(f*9)>0?'j.walk':'j.stand',x,y-Math.abs(Math.sin(f*9))*10,.7);else A.put('j.walk',744,962,.7);
   // 頭上的海草掉到沙灘上
   const wk=ss(2,2.7,f);A.put('weedbit',lerp(854,900,wk),lerp(640,972,wk*wk),.9,wk*150);
   q.after=()=>({img:'j.stand',x,y,s:.7});}
  else A.item('jonah',{id:m(j,.3,2)?(Math.floor(j*6)%2?'j.shake':'j.shake2'):0,dy:-hopA(j,1.4,2,1,16)});}},
// 9 走進大城
{bg:'bg.9',FT:5.6,sk:SK(752,990,.62),
 st:{jonah:S('j.call',748,928,.6,seq([.3,'hey',300],[1.3,'hey',330])),mom:S('mk.stand',924,956,.6,seq([.4,'hey',520],[1.4,'hey',560])),seller:S('se.stand',1106,952,.6,seq([.4,'clank'],[1,'clank'],[1.8,'hey',260])),ox:S('ox',1270,968,.6,seq([.4,'hey',140],[1.6,'hey',130]))},
 fgo:()=>{play('hey',300);later(.6,()=>play('hey',340));later(1.6,()=>play('clank'));later(2.4,()=>play('hey',180));later(3.4,()=>play('hey',520));},
 draw(A){const j=A.e('jonah'),o=A.e('mom'),s=A.e('seller'),x=A.e('ox'),f=A.f;
  clouds(A,[['c1','cloud',760,230,.45],['c2','cloud',1260,170,.5]]);
  A.sc('g1','gull2',890+Math.sin(A.t*.7)*50,254+Math.sin(A.t*1.6)*10,.45,{id2:'gull',hop:24,fx:['tweet'],say:'小鳥飛過去。'});
  [[700,286,'fl1'],[1300,286,'fl2']].forEach(([x,y,n],i)=>A.sc(n,Math.sin(A.t*4+i)>0?'flag.a':'flag.b',x,y,1,{hop:14,fx:['note',700+i*90],say:'旗子飄呀飄。'}));
  // 石台
  A.put('block',748,968,1);
  A.item('mom',{id:m(o,.3,2.2)?'mk.tug':f>=1.4?'mk.worry':m(f,.3,1.4)?'mk.tug':0});
  A.item('seller',{id:m(s,.3,1.8)?(Math.sin(s*9)>0?'se.tip':'se.tip2'):f>=1.8?'se.worry':0});
  A.item('ox',{id:m(x,.3,2.2)?(Math.sin(x*9)>0?'ox.w':0):f>=2.4?'ox.sad':0});A.seek();
  A.item('jonah',{id:m(j,.3,.9)||m(j,1.3,2)?'j.call2':m(f,0,3)&&Math.sin(f*5)>0?'j.call2':0,dy:-hopA(j,.3,2,2,8)});
  if(!thumb)for(const t0 of [j>=0?.3:-99,j>=0?1.3:-99,f>=0?.2:-99,f>=0?1.4:-99]){const e=t0<-9?-1:(j>=0?j:f)-t0;if(e>0&&e<1)A.lines(786,612,e*1.4,'#fffaf0',-.6,.5);}}},
// 10 大家都回頭
{bg:'bg.10',FT:6,sk:SK(1330,996,.6),
 st:{throne:S('throne',1270,916,.76,seq([.2,'bell'],[1,'note',880]),{ts:1}),king:S('kg.sit',1074,968,.68,seq([.3,'hey',200])),mom:S('mk.sack',890,960,.56,seq([.4,'hey',480])),ox:S('ox.s',726,968,.46,seq([.3,'hey',140],[1.4,'hey',120]))},
 fgo:()=>{play('dong');later(1.4,()=>play('bell'));later(2.6,()=>play('note',784));later(3,()=>play('note',880));later(3.4,()=>play('note',988));later(4,()=>play('laugh'));},
 draw(A){const t=A.e('throne'),k=A.e('king'),o=A.e('mom'),x=A.e('ox'),f=A.f;
  A.sc('bd','gull2',800+Math.sin(A.t*.7)*30,450,.3,{id2:'gull',hop:14,fx:['tweet']});
  [[750,'dr1'],[1270,'dr2']].forEach(([px,n],i)=>A.sc(n,'drape',px,200,.85,{swing:7,fx:['puff'],say:'布簾搖一搖。'}));
  if(f>=1.2)fade(A,ss(1.2,2.8,f),()=>{A.put('beam',1000,-20,1.6);fade(A,.45,()=>A.put('glow',1000,640,1.4));});
  A.item('throne',{id:0,dy:0});if(A.on('throne')&&m(t,.1,2.3)){const q=A.q('throne');A.put('throne0',q.x,q.y,q.s);A.put('crown',q.x,q.y-124-A.hump(.1,.8,1.5,2.3,t)*62,q.s*1.06,wig(t,.3,2.1,4,14));}
  A.item('ox',{id:m(x,.3,2.2)?(Math.sin(x*8)>0?'ox.s2':'ox.s3'):f>=4?'ox.sj':0,dy:-hopA(f,4,5.6,3,14)});
  A.item('mom',{id:m(o,.3,1.9)?'mk.sack2':m(f,.2,2.4)?'mk.sack2':f>=3.2?'mk.joy':0});A.seek();
  A.item('king',{id:m(k,.3,1.9)?'kg.bow':m(f,.4,2.6)?'kg.bow':f>=3?'kg.joy':0});}},
// 11 約拿生氣了
{bg:'bg.11',FT:6.4,sk:SK(696,894,.62),
 st:{booth:S('booth',804,926,.82,seq([.2,'creak'],[1.2,'wood',260]),{ts:1}),jonah:S('j.angry',990,962,.66,seq([.3,'wood',200],[.8,'wood',200],[1.3,'hey',200])),plant:S('plant0',1222,962,1,seq([.3,'pop'],[1.4,'blip']),{ts:1.2}),sun:S('sun',1232,226,.84,seq([.2,'bell']),{ts:1})},
 fgo:()=>{play('pop');later(.8,()=>play('blip'));later(1.5,()=>play('pop'));later(2.2,()=>play('blip'));later(3,()=>play('bell'));later(3.8,()=>play('laugh'));},
 draw(A){const b=A.e('booth'),j=A.e('jonah'),p=A.e('plant'),s=A.e('sun'),f=A.f;
  clouds(A,[['c1','cloud',760,300,.5],['c2','cloud',1080,190,.6]]);A.sc('fg','flag.a',760,590,.5,{id2:'flag.b',hop:16,fx:['note',740],say:'大城的旗子飄呀飄。'});
  A.item('sun',{r:A.t*6+(s>=0?ss(0,2.3,s)*360:0),k:1+(s>=0?A.hump(0,.6,1.6,2.5,s)*.14:0)});
  A.item('booth',{id:m(b,.2,2.2)?(Math.sin(b*10)>0?'booth2':'booth3'):0});
  A.seek();
  const happy=f>=3;
  A.item('jonah',{id:m(j,.3,2)?'j.angry2':m(f,1.6,3)?'j.look':happy?'j.happy':0,dy:-hopA(j,.3,1.6,3,18)});
  // 蓖麻長高：留著
  const q=A.q('plant');q.after=null;
  if(f>=.2&&A.on('plant')){const a=ss(.2,3,f);if(a<.22)A.put('plant0',1222,962,1+a*1.4);else A.put('plant1',1222,962,lerp(.55,1,ss(.22,1,a))*(1+.015*Math.sin(A.t*1.6)));q.after=()=>({img:'plant1',x:1222,y:962,s:1});}
  else A.item('plant',{k:1+(p>=0?A.hump(.2,.8,1.4,2.3,p)*.45:0),r:wig(p,.2,2.3,6,6)});}},
// 12 神愛大家
{bg:'bg.12',FT:9,endAt:5,say:'蓖麻枯了，約拿嘟著嘴。神指著大城給約拿看。',sk:SK(690,990,.62),
 st:{city:S('city',780,648,.84,seq([.2,'creak'],[1.2,'note',700]),{ts:1}),wind:S('wind',1196,176,.8,seq([.1,'blow'],[1,'blow']),{ts:.9}),jonah:S('j.hot',970,962,.66,seq([.4,'puff'],[1.6,'hey',210])),worm:S('worm',1128,972,.86,seq([.3,'wood',520],[.9,'wood',560],[1.5,'wood',600]),{ts:1.3})},
 fgo:()=>{[.3,.8,1.3,1.8].forEach(t=>later(t,()=>play('wood',600)));later(2.2,()=>play('puff'));later(3.4,()=>play('hey',200));later(5,()=>play('dong'));later(6.2,()=>play('bell'));later(7,()=>play('note',784));later(7.5,()=>play('note',988));},
 draw(A){const c=A.e('city'),w=A.e('wind'),j=A.e('jonah'),o=A.e('worm'),f=A.f,dead=f>=2.2?ss(2.2,3.4,f):0;
  clouds(A,[['c1','cloud.p',760,230,.45],['c2','cloud.p',1020,130,.55]]);
  A.sc('sn','sun',1000,300,.5,{r:A.t*5,hop:8,fx:['bell']});
  if(f>=5){fade(A,ss(5,6.2,f),()=>{A.put('beam',780,-110,1,0,1);A.put('glow',780,560,1.05);});}
  A.item('city',{id:blink(c,'city.w',.2,2.4,9)||(f>6&&Math.sin(f*7)>0?'city.w':0),k:1+(f>=5?ss(5,6.6,f)*.16:0)});
  if(f>=6)fade(A,ss(6,7,f),()=>A.put('folk',780,670-hopA(f,6.6,8.6,3,6),1));
  A.item('wind',{id:m(w,.2,2.3)?'wind2':0,dx:wig(w,.1,2.4,2,-70)+Math.sin(A.t*1.6)*8+(f>=2?wig(f,2,3.6,2,-60):0)});
  // 大蓖麻：蟲咬了以後枯掉
  if(dead<1)fade(A,1-dead*dead,()=>A.put('plant1',1222,962,1,dead<=0?Math.sin(A.t*1.3)*.6+wig(f,.3,2.2,8,1.4):0));
  if(dead>.02)fade(A,dead,()=>A.put('plantw',1222,962,1));
  A.sc('lz',(now-(fix.lz??-9))<1.2&&Math.sin(now*16)>0?'lizard2':'lizard',1330,890,.78,{hop:12,fx:['squeak'],say:'蜥蜴搖搖尾巴。'});A.seek();
  const q=A.q('worm');q.after=null;
  const up=f>=0?A.hump(.2,1.8,7,8.4,f):0;
  A.item('worm',{id:m(o,.3,.8)||m(o,1.1,1.6)||(m(f,.3,2.4)&&Math.sin(f*12)>0)?'worm2':0,dx:o>=0?A.hump(.2,1.2,1.6,2.5,o)*46:f>=0?ss(.2,1.8,f)*52:0,dy:o>=0?-A.hump(.2,1.2,1.6,2.5,o)*70:f>=0?-ss(.2,1.8,f)*92:0});
  if(f>=0&&A.on('worm'))q.after=()=>({x:q.x+ss(.2,1.8,f)*52,y:q.y-ss(.2,1.8,f)*92});
  A.item('jonah',{id:m(j,.3,1)||m(j,1.5,2.2)?'j.hot2':m(f,2.8,6)?'j.pout':f>=6?'j.look':0});}}
]});}

START();
