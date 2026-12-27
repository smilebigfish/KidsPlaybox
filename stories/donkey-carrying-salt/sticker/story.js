// 《驢子馱鹽》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 donkey.js、humans.js、bg.js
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
const M={img:'snail',hap:'snail.h'};
const bubbles=(A,x,y,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c;for(let i=0;i<7;i++){const k=((t-a)*1.1+i/7)%1;c.save();c.globalAlpha*=(1-k)*hump(a,a+.2,b-.3,b,t);c.strokeStyle='#ffffff';c.lineWidth=5;c.beginPath();c.arc(x+(i-3)*34+Math.sin(k*8+i)*10,y-k*110,8+(i%3)*5,0,6.2832);c.stroke();c.restore();}};
const bray=t=>{later_(t,'hey',300);later_(t+.3,'hey',230);},chirp=t=>later_(t,'tweet'),squeak=t=>later_(t,'squeak');
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*14,y,s,{hop:20,fx:['puff']});
// 水花、汗、滴水
const splashAt=(A,x,y,t,a,s=1)=>{if(!m(t,a,a+.9)||thumb)return;const k=(t-a)/.9;fade(A,1-ss(.55,1,k),()=>A.put(k<.4?'splash':'splash.b',x,y-18*Math.sin(k*Math.PI),s*(.55+.55*ss(0,.5,k))));};
const dripping=(A,x,y,t,a,b,w=200)=>{if(!m(t,a,b)||thumb)return;for(let i=0;i<5;i++){const k=((t-a)*1.4+i*.23)%1;fade(A,hump(a,a+.2,b-.3,b,t)*(1-k*.4),()=>A.put('drop',x+(i-2)*w/5,y+k*110,.9));}};
const water=(A,x,y,s=1,id='wfront')=>A.put(id,x+Math.sin(A.t*1.3)*5,y,s);
const gait=(t,a,b,x,y,sp=5)=>m(t,a,b)?(Math.floor(t*sp)%2?y:x):0;
BOOK({side:'#e6dcc4',tray:'#9cc6e0',pages:[
// 1 出門囉
{bg:'bg.1',FT:5.8,sk:{...M,x:1296,y:838,s:.75},
 st:{donkey:{img:'d.std',x:892,y:975,s:.92,T:2.4,go:()=>{bray(.3);later_(1.2,'hop');}},
  man:{img:'m.std',x:1188,y:972,s:1,T:2.4,go:()=>{lst([.3,.8],'hey',200);}},
  sacks:{img:'sacks',x:738,y:983,s:.9,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'puff');}},
  bird:{img:'bird',x:716,y:494,s:.8,ts:1.2,T:2.4,go:()=>{chirp(.3);chirp(1.1);}}},
 fgo:()=>{later_(.3,'hop');later_(1.2,'pop');bray(1.8);lst([2.8,3.3,3.8,4.3],'wood',260);later_(5,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),k=A.e('sacks'),b=A.e('bird'),f=A.f;cloud(A,'c1',760,150,.9);
  A.sc('sm','smoke',870,372,.75,{swing:14,fx:['puff']});A.sc('ap','apple',1262,500,1.15,{swing:24,fx:['pop']});A.seek();
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bird.f','bird.w'):m(f,.3,2)?'bird.w':0,dy:-hopA(b,.2,1.6,3,30)-hopA(f,.3,1.5,3,30)});
  const loaded=f>=1.5,go_=f>0?ss(2.6,4.8,f):0,dx=go_*46;
  A.item('man',{id:m(u,.2,1.9)?alt(u,3,'m.wave','m.wave2'):m(f,.2,1.4)?'m.cheer':loaded?alt(Math.min(f,5),3,'m.wave','m.wave2'):0,dx:go_*40,dy:-hopA(f,2.6,4.8,4,18)});
  A.item('donkey',{id:m(d,.2,.9)?'d.happy':m(d,.9,1.8)?'d.hop':loaded?(gait(f,2.6,4.8,'d.emp.a','d.emp.b')||(m(f,1.5,2.4)?'d.hop':'d.emp')):0,dx,dy:-hopA(d,.9,1.8,2,46)-hopA(f,1.5,2.4,2,40)});
  // 空袋子飛到背上
  const q=f>0?ss(.8,1.5,f):0;
  if(!(loaded))A.item('sacks',{r:wig(k,.2,1.9,7,11),dx:(850-738)*q,dy:(820-983)*q-Math.sin(q*Math.PI)*190-hopA(k,.2,1.4,3,34),k:1-.35*q});
  puffs(A,850,830,f,1.45,.8);sparks(A,860,760,f,1.6,2.8,90);
  word(A,'咿～喔～',1000,560,hump(1.8,2.1,3,3.4,f),52,...blue);word(A,'出發！',1000,440,hump(3,3.3,5,5.6,f),58,...gold);}},
// 2 過小河
{bg:'bg.2',FT:5.6,sk:{...M,x:1038,y:786,s:.62},
 st:{donkey:{img:'d.emp',x:884,y:975,s:.9,T:2.4,go:()=>{lst([.4,1.1],'dip');later_(.3,'water');}},
  man:{img:'m.bal',x:1204,y:912,s:.95,T:2.4,go:()=>{lst([.3,.9],'wood',380);}},
  frog:{img:'frog',x:714,y:860,s:.85,ts:1.1,T:2.4,go:()=>{later_(.4,'quack');later_(1,'hop');}},
  fish:{img:'fish',x:1090,y:986,s:1,ts:1.1,T:2.4,go:()=>{later_(.3,'blip');later_(1.1,'dip');}}},
 fgo:()=>{later_(.2,'water');lst([.5,1.1,1.7,2.3],'dip');later_(2.6,'hop');bray(3.4);later_(4.6,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),g=A.e('frog'),h=A.e('fish'),f=A.f;cloud(A,'c1',880,170,.9);
  A.sc('tb','bird',990,430,.6,{id2:'bird.w',hop:30,fx:['tweet']});A.sc('r2','reed',672,772,.7,{swing:14,fx:['creak']});A.seek();
  A.item('frog',{id:m(g,.2,1.8)?alt(g,3,'frog.p','frog'):m(f,2.4,3.6)?'frog.p':0,dy:-hopA(g,.9,1.6,1,60)});
  A.item('man',{id:m(u,.2,1.9)?alt(u,3,'m.bal2','m.bal'):m(f,.3,3)?alt(f,3,'m.bal2','m.bal'):f>=3?'m.wave':0,dy:-hopA(f,.6,2.8,4,24)});
  const go_=f>0?ss(.5,2.6,f):0,dx=go_*62;
  A.item('donkey',{id:m(d,.2,1.8)?alt(d,4,'d.emp.a','d.emp.b'):gait(f,.5,2.6,'d.emp.a','d.emp.b'),dx,dy:-hopA(d,.3,1.5,2,20)-hopA(f,.5,2.6,4,18)});
  if(A.on('donkey'))water(A,884+dx,966,.92);
  splashAt(A,800,950,d,.3,.55);splashAt(A,960,955,d,1.1,.55);splashAt(A,830+dx,950,f,.8,.55);splashAt(A,940+dx,950,f,1.7,.55);
  const j=hopA(h,.3,1.4,1,170)+hopA(f,1.2,2.4,1,190)+hopA(f,2.8,3.8,1,150);
  A.item('fish',{id:j>30?'fish.j':0,dy:-j});if(A.on('fish')){water(A,1090,984,.34);splashAt(A,1090,975,h,1.35,.4);}
  word(A,'嘩啦嘩啦',900,560,hump(1,1.3,2.4,2.8,f),52,...blue);}},
// 3 海邊買鹽
{bg:'bg.3',FT:6,sk:{...M,x:724,y:788,s:.66},
 st:{aunt:{img:'a.std',x:1232,y:968,s:1,T:2.4,go:()=>{lst([.3,.8],'hey',330);}},
  salt:{img:'salt',x:1048,y:906,s:.92,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'bell');}},
  donkey:{img:'d.std',x:818,y:982,s:.86,T:2.4,go:()=>{later_(.4,'hop');bray(1);}},
  gull:{img:'gull',x:723,y:644,s:.82,ts:1.15,T:2.4,go:()=>{lst([.3,.6,1.6],'quack');}}},
 fgo:()=>{lst([.3,1.1,1.9,2.7],'puff');lst([1.5,3.1],'pop');later_(4.8,'win');},
 draw(A){const a=A.e('aunt'),s=A.e('salt'),d=A.e('donkey'),g=A.e('gull'),f=A.f;cloud(A,'c1',860,160,.9);
  A.sc('bt','boat',1170,524,.8,{swing:12,fx:['water']});A.sc('cb','crab',1066,976,.56,{id2:'crab.w',hop:30,fx:['blip']});A.seek();
  A.item('salt',{k:1+.04*arc(.3,1.4,s)});
  sparks(A,1030,800,s,.3,2.2,90);sparks(A,1060,760,f,.3,3,80);
  A.item('gull',{id:m(g,.2,1.9)?alt(g,5,'gull.f','gull'):m(f,.3,1.5)?alt(f,5,'gull.f','gull'):0,dy:-arc(.3,1.9,g)*70,dx:arc(.3,1.9,g)*20});
  const sc=m(f,.2,3.2);
  A.item('aunt',{id:m(a,.2,1.9)?alt(a,3,'a.wave','a.wave2'):sc?alt(f,2.6,'a.scoop','a.scoop2'):f>=3.2?alt(Math.min(f,5),2,'a.wave','a.wave2'):0,dy:-hopA(a,.3,1.4,2,20)});
  A.item('donkey',{id:m(d,.2,1)?'d.happy':m(d,1,1.9)?'d.hop':m(f,3.3,4.6)?'d.happy':0,dy:-hopA(d,1,1.9,2,44)-hopA(f,3.3,4.4,2,36)});
  // 兩袋鹽一袋一袋裝好
  if(f>0){const p1=ss(.6,1.5,f),p2=ss(2.2,3.1,f);if(p1>0)A.put('sack1',968,1000,.82*p1*(1+.1*arc(1.5,1.9,f)));if(p2>0)A.put('sack1',1068,1004,.82*p2*(1+.1*arc(3.1,3.5,f)));
   sparks(A,968,940,f,1.5,2.4,70);sparks(A,1068,944,f,3.1,4,70);}
  word(A,'曬呀曬，變成鹽',1000,470,hump(1,1.4,3,3.4,f),46,...blue);word(A,'買兩大袋！',1000,470,hump(3.5,3.8,5.2,5.8,f),52,...gold);}},
// 4 好重的鹽
{bg:'bg.4',FT:5.8,endAt:3.4,sk:{...M,x:1318,y:722,s:.72},
 st:{donkey:{img:'d.salt',x:894,y:982,s:.92,T:2.4,go:()=>{later_(.3,'tummy');later_(1.2,'blow');}},
  man:{img:'m.std',x:1206,y:950,s:.94,T:2.4,go:()=>{lst([.3,.8],'hey',200);}},
  sun:{img:'sun',x:760,y:236,s:.92,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  bfly:{img:'bfly',x:728,y:560,s:.85,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}}},
 fgo:()=>{lst([.4,1.2,2,2.8],'wood',200);later_(3.3,'blow');later_(4.8,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),s=A.e('sun'),y=A.e('bfly'),f=A.f;cloud(A,'c1',980,190,.8);
  A.sc('ml','mill',1042,590,.66,{swing:16,fx:['creak']});A.sc('lb','lamb',682,732,.52,{hop:26,fx:['squeak']});A.seek();
  if(A.on('sun'))A.put('sunr',760,236,.92,ss(.2,2.2,s)*360+(m(f,.3,4)?ss(.3,4,f)*360:0));
  A.item('sun',{id:m(s,.2,.9)?'sun.o':0,k:1+.08*arc(.9,1.8,s)});
  const go_=f>0?ss(.4,3.2,f):0,dx=go_*44;
  A.item('man',{id:m(u,.2,1.9)?alt(u,3,'m.cheer','m.std'):m(f,.3,3.2)?alt(f,2,'m.cheer','m.std'):f>=3.2?'m.wave':0,dx:go_*40,dy:-hopA(u,.3,1.5,2,26)});
  A.item('donkey',{id:m(d,.2,1.1)?'d.salt.a':m(d,1.1,2)?'d.salt.b':(gait(f,.4,3.2,'d.salt.a','d.salt.b',3)||(f>=3.2?'d.salt.b':0)),dx,sy:1-.03*(arc(.4,1.4,d))});
  const u1=y>0?clamp((y-.2)/2):0;A.item('bfly',{id:m(y,.2,2.2)&&alt(y,7,0,1)?'bfly.b':0,dx:Math.sin(u1*6.2832)*70,dy:-Math.sin(u1*Math.PI)*110});
  dripping(A,894+dx,650,f,.6,5,190);
  word(A,'嘿咻！嘿咻！',940,500,hump(.6,1,2.8,3.3,f),54,...red);}},
// 5 撲通！
{bg:'bg.5',FT:6.2,endAt:2.4,sk:{...M,x:722,y:736,s:.68},
 st:{donkey:{img:'d.salt',x:920,y:978,s:.9,T:2.4,go:()=>{later_(.3,'creak');later_(1,'dip');}},
  stone:{img:'stone',x:1188,y:974,s:.8,ts:1.15,T:2.2,go:()=>{lst([.3,.6,.9],'blip');}},
  man:{img:'m.std',x:1246,y:766,s:.82,T:2.4,go:()=>{later_(.3,'hey',330);later_(.7,'hey',260);}},
  frog:{img:'frog',x:716,y:902,s:.8,ts:1.15,T:2.4,go:()=>{later_(.4,'quack');later_(.9,'hop');}}},
 fgo:()=>{later_(.3,'creak');later_(1.1,'dip');later_(1.15,'water');later_(1.5,'gulu');later_(3.4,'water');bray(4.2);later_(5.2,'win');},
 draw(A){const d=A.e('donkey'),k=A.e('stone'),u=A.e('man'),g=A.e('frog'),f=A.f;cloud(A,'c1',1030,200,.85);
  A.sc('lt','lotus',1288,880,.9,{hop:20,fx:['water']});A.sc('tb','bird',752,470,.62,{id2:'bird.w',hop:30,fx:['tweet']});A.seek();
  A.item('man',{id:m(u,.2,1.9)?'m.oh':m(f,.3,2.6)?'m.oh':m(f,2.6,4.6)?alt(f,2,'m.scratch','m.scratch2'):f>=4.6?'m.scratch':0,dy:-hopA(u,.2,.8,1,24)});
  A.item('frog',{id:m(g,.2,1.8)?'frog.p':m(f,1.1,2.6)?'frog.p':0,dy:-hopA(g,.3,1.2,1,80)-hopA(f,1.15,2,1,90)});
  A.item('stone',{r:wig(k,.2,1.6,6,14)});
  const fall=f>=1.1;
  A.item('donkey',{id:m(d,.2,1.7)?alt(d,3,'d.slip','d.salt'):m(f,.3,1.1)?'d.slip':m(f,1.1,2.1)?'d.fall':m(f,2.1,3.4)?'d.sitflat':f>=3.4?'d.flat':0,r:wig(d,.2,1.7,5,12),dy:m(f,1.1,3.4)?8:-hopA(f,3.4,4.2,1,30)});
  if(A.on('donkey'))water(A,920,fall&&f<3.4?952:970,fall&&f<3.4?1.05:.92);
  bubbles(A,840,930,k,.3,2);bubbles(A,900,940,f,1.5,3.4);
  splashAt(A,920,940,f,1.05,1.25);splashAt(A,920,950,f,3.35,.6);splashAt(A,870,960,d,1,.45);dripping(A,920,800,f,3.4,5.6,240);
  word(A,'撲通！',920,520,hump(1.15,1.4,2.3,2.7,f),84,...blue);word(A,'袋子扁掉了',960,560,hump(3.6,3.9,5.4,6,f),48,...gold);}},
// 6 咦？變輕了
{bg:'bg.6',FT:5.8,sk:{...M,x:742,y:790,s:.68},
 st:{donkey:{img:'d.flat',x:890,y:978,s:.92,T:2.4,go:()=>{later_(.3,'hop');later_(1,'hop');bray(1.6);}},
  man:{img:'m.scratch',x:1214,y:966,s:.98,T:2.4,go:()=>{later_(.4,'hey',180);later_(1,'hey',240);}},
  idea:{img:'idea',x:868,y:566,s:.92,T:2.4,go:()=>{lst([.3,.6,.9],'bell');}},
  bfly:{img:'bfly',x:712,y:574,s:.8,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}}},
 fgo:()=>{lst([.3,.9,1.5,2.1,2.7],'hop');bray(3.1);later_(3.8,'bell');later_(5,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),b=A.e('idea'),y=A.e('bfly'),f=A.f;cloud(A,'c1',1150,180,.85);
  A.sc('tb','bird',1216,420,.6,{id2:'bird.w',hop:30,fx:['tweet']});A.sc('s2','sunf',666,714,.55,{swing:12,fx:['bell']});A.seek();
  A.item('idea',{k:1+.07*(arc(.3,.8,b)+arc(.9,1.4,b))+.08*arc(3.6,4.4,f),dy:-arc(.2,2.2,b)*16});
  A.item('man',{id:m(u,.2,1.9)?alt(u,3,'m.scratch2','m.scratch'):m(f,.3,3)?'m.oh':f>=3?alt(Math.min(f,5),2,'m.scratch','m.scratch2'):0});
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,2.4,'d.flat.hop','d.flat.g'):m(f,.2,3.1)?alt(f,3.3,'d.flat.hop','d.flat.g'):f>=3.1?'d.flat.g':0,dy:-hopA(d,.2,1.8,3,70)-hopA(f,.2,3,5,90),dx:m(f,.2,3)?Math.sin((f-.2)/2.8*6.2832)*70:0});
  A.item('bfly',{id:(m(y,.2,2.2)||m(f,.3,4))&&alt(Math.max(y,f),7,0,1)?'bfly.b':0,dx:y>0?Math.sin(clamp((y-.2)/2)*6.2832)*60:0,dy:y>0?-Math.sin(clamp((y-.2)/2)*Math.PI)*100:-hopA(f,.3,3,5,40)});
  notes(A,1000,640,d,.3,2.2);notes(A,1040,620,f,.4,4);hearts(A,880,600,f,3.2,5);
  word(A,'好輕喔！',1030,440,hump(.6,.9,2.6,3,f),60,...gold);word(A,'跌進水裡就變輕',1000,440,hump(3.3,3.6,5.2,5.8,f),44,...blue);}},
// 7 再買一次
{bg:'bg.7',FT:6,sk:{...M,x:690,y:728,s:.68},
 st:{aunt:{img:'a.std',x:1240,y:906,s:.86,T:2.4,go:()=>{lst([.3,.8],'hey',330);}},
  man:{img:'m.pay',x:1076,y:970,s:.9,T:2.4,go:()=>{lst([.3,.55,.8,1.05],'bell');}},
  stack:{img:'stack',x:724,y:994,s:.64,T:2.4,go:()=>{lst([.3,.8,1.3],'note',520);}},
  donkey:{img:'d.sly',x:876,y:978,s:.82,T:2.4,go:()=>{later_(.6,'laugh');}}},
 fgo:()=>{lst([.4,1.1,1.8],'pop');later_(2.6,'tummy');later_(3.4,'laugh');later_(5,'win');},
 draw(A){const a=A.e('aunt'),u=A.e('man'),k=A.e('stack'),d=A.e('donkey'),f=A.f;
  A.sc('fl','flags',1206,398,.9,{swing:8,fx:['rattle']});A.sc('bt','boat',776,546,.75,{swing:12,fx:['water']});A.seek();
  A.item('aunt',{id:m(a,.2,1.9)?alt(a,3,'a.wave','a.wave2'):m(f,.3,3)?'a.wave':f>=3?alt(Math.min(f,5.2),2,'a.wave','a.wave2'):0,dy:-hopA(a,.3,1.4,2,20)});
  A.item('man',{id:m(u,.2,1.9)?alt(u,4,'m.pay2','m.pay'):m(f,.2,2.4)?'m.cheer':f>=2.4?'m.std':0});
  const loaded=f>=2.4;
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,3,'d.sly','d.std'):m(f,.3,2.4)?'d.std':m(f,2.4,3.4)?'d.salt':f>=3.4?'d.salt3':0,dy:hopA(f,2.4,2.9,1,-14)-hopA(d,.5,1.3,2,16),sy:1-.06*arc(2.35,2.8,f)});
  if(!loaded){const q=f>0?ss(1.6,2.4,f):0;A.item('stack',{dx:(876-724)*q,dy:-hopA(k,.2,1.8,3,44)+(840-996)*q-Math.sin(q*Math.PI)*220,k:1-.2*q});}
  puffs(A,892,840,f,2.35,1);notes(A,1010,640,d,.5,2.2);notes(A,1010,640,f,3.4,5.4);
  word(A,'三大袋！',960,480,hump(1,1.3,2.6,3,f),62,...gold);word(A,'嘿嘿嘿',900,520,hump(3.5,3.8,5.2,5.8,f),52,...red);}},
// 8 故意跌倒
{bg:'bg.8',FT:6.4,endAt:3.6,sk:{...M,x:700,y:744,s:.66},
 st:{donkey:{img:'d.salt3',x:906,y:978,s:.86,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',240);later_(1.4,'laugh');}},
  man:{img:'m.chin',x:1262,y:768,s:.82,T:2.4,go:()=>{later_(.5,'hey',170);}},
  frog:{img:'frog',x:716,y:890,s:.8,ts:1.15,T:2.4,go:()=>{later_(.4,'quack');later_(1.2,'quack');}},
  splash:{img:'splash',x:1158,y:980,s:.82,ts:1.1,T:2.2,go:()=>{later_(.2,'water');later_(.3,'dip');}}},
 fgo:()=>{later_(.6,'hop');later_(1.3,'dip');later_(1.35,'water');later_(1.8,'gulu');bray(3.2);bray(4);later_(5.4,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),g=A.e('frog'),p=A.e('splash'),f=A.f;
  A.sc('lt','lotus',1298,884,.9,{hop:20,fx:['water']});
  A.sc('f1','firefly',738+Math.sin(A.t*.9)*16,566+Math.sin(A.t*1.4)*14,.9,{hop:40,fx:['bell']});A.sc('f2','firefly',1040+Math.sin(A.t*.7+2)*18,520+Math.sin(A.t*1.2+1)*14,.8,{hop:40,fx:['bell']});A.seek();
  A.item('man',{id:m(u,.2,1.9)?alt(u,2,'m.std','m.chin'):m(f,.3,3.2)?'m.chin':f>=3.2?'m.arms':0,dy:hopA(f,3.6,4.4,2,-8)});
  A.item('frog',{id:m(g,.2,1.9)?alt(g,3,'frog.p','frog'):m(f,1.3,3)?'frog.p':0,r:wig(g,.3,1.8,8,8),dy:-hopA(f,1.35,2.2,1,60)});
  const sit=f>=1.3;
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,3,'d.salt3.a','d.salt3'):m(f,.3,1.3)?'d.salt3.a':m(f,1.3,2.8)?'d.flop':f>=2.8?'d.sitbray':0,r:wig(d,.2,1.8,6,9)+(m(f,1.8,2.8)?Math.sin(f*11)*4:0),dy:sit?8:-hopA(f,.6,1.3,1,50)});
  if(A.on('donkey'))water(A,906,sit?950:970,sit?1.05:.92,'wfront.p');
  if(A.on('splash')){const big=m(p,.2,1.4)||m(f,1.3,2.1);A.item('splash',{id:big?'splash.b':0,k:1+.12*arc(.2,.9,p)-.05*arc(.9,1.6,p),dy:-arc(.2,1,p)*26});}else A.item('splash');
  splashAt(A,890,950,f,1.25,1.2);bubbles(A,900,940,f,1.8,3.2);notes(A,1060,620,f,3.2,6);
  word(A,'撲通！',920,500,hump(1.35,1.6,2.4,2.8,f),80,...blue);word(A,'咿喔！又變輕啦！',950,470,hump(3.2,3.5,5.6,6.2,f),48,...gold);}},
// 9 換成海綿
{bg:'bg.9',FT:6,endAt:3.4,sk:{...M,x:850,y:574,s:.66},
 st:{grandpa:{img:'g.std',x:1242,y:940,s:.92,T:2.4,go:()=>{lst([.3,.8,1.3],'squeak');}},
  sponges:{img:'sponges',x:992,y:986,s:.66,ts:1.15,T:2.2,go:()=>{lst([.3,.7,1.1],'blip');}},
  man:{img:'m.idea',x:1090,y:948,s:.92,T:2.4,go:()=>{later_(.3,'bell');later_(1,'hey',240);}},
  donkey:{img:'d.emp',x:812,y:978,s:.84,T:2.4,go:()=>{later_(.3,'hop');later_(1,'hop');bray(1.6);}}},
 fgo:()=>{lst([.4,1,1.6],'pop');later_(2.4,'blip');bray(3.4);later_(5,'win');},
 draw(A){const g=A.e('grandpa'),k=A.e('sponges'),u=A.e('man'),d=A.e('donkey'),f=A.f;cloud(A,'c1',860,160,.85);
  A.sc('bt','boat',724,548,.72,{swing:12,fx:['water']});A.sc('sf','starf',1300,988,.56,{swing:30,fx:['pop']});A.seek();
  A.item('grandpa',{id:m(g,.2,1.9)?alt(g,3,'g.hold','g.sq'):m(f,.2,2.4)?'g.hold':f>=2.4?alt(Math.min(f,5),2,'g.hold','g.sq'):0});
  A.item('man',{id:m(u,.2,1.9)?'m.idea':m(f,.2,2.4)?'m.cheer':f>=2.4?'m.std':0,dy:-hopA(u,.3,1.2,2,24)});
  const loaded=f>=2.4;
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,3,'d.emp.a','d.emp.b'):loaded?(m(f,3.4,4.8)?'d.spg.a':'d.spg'):0,dy:-hopA(d,.2,1.6,3,54)-hopA(f,3.4,4.6,3,60),sy:1-.03*arc(2.35,2.8,f)});
  A.item('sponges',{sy:1-.12*(arc(.3,.6,k)+arc(.7,1,k)),dy:-hopA(k,.3,1.5,3,36)});
  // 海綿一塊一塊跳到背上
  if(f>0)for(let i=0;i<5;i++){const q=ss(.3+i*.32,1.2+i*.32,f);if(q>0&&q<1)A.put('sponge1',lerp(992,790+i*18,q),lerp(920,790-i*8,q)-Math.sin(q*Math.PI)*260,.9,q*360);}
  puffs(A,812,850,f,2.35,1);sparks(A,830,760,f,2.5,3.8,110);notes(A,960,640,d,1,2.4);
  if(m(u,.3,2.2))fade(A,hump(.3,.6,1.8,2.2,u),()=>A.put('spark',1112,470,1.6,u*90));
  word(A,'好多海綿！',1000,470,hump(1,1.3,2.6,3,f),52,...gold);word(A,'好輕喔！',940,500,hump(3.4,3.7,5.2,5.8,f),62,...green);}},
// 10 又撲通
{bg:'bg.10',FT:6,endAt:2.8,sk:{...M,x:712,y:742,s:.66},
 st:{donkey:{img:'d.spg.b',x:906,y:980,s:.88,T:2.4,go:()=>{later_(.3,'hop');bray(1);}},
  man:{img:'m.arms',x:1262,y:768,s:.84,T:2.4,go:()=>{later_(.4,'laugh');}},
  fish:{img:'fish',x:1176,y:984,s:1,ts:1.1,T:2.4,go:()=>{later_(.3,'blip');later_(1.1,'dip');}}},
 fgo:()=>{later_(.5,'hop');later_(1.1,'dip');later_(1.15,'water');lst([2,2.6,3.2],'gulu',3);later_(4.4,'tummy');later_(5,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),h=A.e('fish'),f=A.f;cloud(A,'c1',1000,170,.85);
  A.sc('b1','blossom',706,500,1,{swing:20,fx:['bell']});A.sc('b2','blossom',810,520,.9,{swing:20,fx:['bell']});A.sc('df','dfly',1130+Math.sin(A.t*.8)*30,590+Math.sin(A.t*1.6)*16,.8,{hop:50,fx:['blip']});A.seek();
  A.item('man',{id:m(u,.2,1.9)?alt(u,2.4,'m.clap','m.arms'):m(f,1.2,4)?'m.arms':f>=4?'m.chin':0,dy:-hopA(u,.3,1.4,3,10)});
  const sit=f>=1.1,grow=f>0?ss(2,3.6,f):0;
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,3,'d.spg.a','d.spg.b'):m(f,.3,1.1)?'d.spg.a':m(f,1.1,2.8)?'d.spg.sit':f>=2.8?(f<4.2?'d.sw.sit':'d.sw.sit2'):0,dy:sit?8:-hopA(f,.5,1.1,1,56),k:1+.06*arc(2.6,3.2,f)+(m(f,1.6,2.8)?Math.sin(f*16)*.015:0)});
  if(A.on('donkey'))water(A,906,sit?950+grow*14:970,sit?1.08:.92,'wfront.g');
  splashAt(A,890,950,f,1.05,1.2);bubbles(A,860,930,f,1.6,3.8);bubbles(A,960,930,f,2,4.2);
  const j=hopA(h,.3,1.4,1,170)+hopA(f,1.15,2.3,1,200)+hopA(f,3,4,1,150);
  A.item('fish',{id:j>30?'fish.j':0,dy:-j});if(A.on('fish')){water(A,1176,982,.34,'wfront.g');splashAt(A,1176,975,h,1.35,.4);}
  word(A,'咕嘟咕嘟',960,520,hump(2,2.3,3.8,4.2,f),56,...blue);word(A,'好重！',920,520,hump(4.3,4.6,5.6,6,f),70,...red);}},
// 11 好重好重
{bg:'bg.11',FT:6.6,endAt:4,sk:{...M,x:1338,y:884,s:.68},
 st:{donkey:{img:'d.sw.sit',x:936,y:954,s:.86,T:2.4,go:()=>{later_(.3,'tummy');later_(1.2,'blow');}},
  man:{img:'m.help',x:1194,y:964,s:.96,T:2.4,go:()=>{lst([.3,.8],'hey',200);}},
  bucket:{img:'bucket',x:712,y:980,s:.76,ts:1.1,T:2.2,go:()=>{lst([.3,.7,1.1],'clank');}},
  bird:{img:'bird',x:713,y:576,s:.8,ts:1.2,T:2.4,go:()=>{chirp(.3);chirp(1.1);}}},
 fgo:()=>{lst([.5,1.3,2.1],'gulu',3);lst([.6,1.4,2.2],'dip');later_(3,'heave');later_(3.8,'hop');later_(4.6,'hey',220);later_(5.4,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),k=A.e('bucket'),b=A.e('bird'),f=A.f;
  A.sc('lp','lamp',682,742,.8,{swing:8,fx:['bell']});A.sc('cr','crow',962,648,.7,{swing:16,fx:['creak']});A.seek();
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bird.f','bird.w'):m(f,3.6,5.4)?alt(f,6,'bird.f','bird'):0,dy:-hopA(b,.2,1.6,3,30)-hopA(f,3.8,5,3,30)});
  const full=f>=2.2;
  A.item('bucket',{id:full?'bucket.f':0,r:wig(k,.2,1.6,7,12),k:1+.05*(arc(1,1.4,f)+arc(1.8,2.2,f))});
  const sq=m(f,.3,2.7);
  A.item('man',{id:m(u,.2,1.9)?alt(u,3,'m.pat','m.help'):sq?alt(f,2.5,'m.squeeze','m.help'):m(f,2.7,4)?'m.help':f>=4?'m.pat':0,dx:sq?-18:0});
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,1.6,'d.sw.sit2','d.sw.sit'):m(f,.3,2.2)?alt(f,2.5,'d.sw.sit2','d.sw.sit'):m(f,2.2,3)?'d.sw':m(f,3,4)?'d.ok':f>=4?(m(f,4,5.2)?'d.spg':'d.ok'):0,dy:-hopA(f,3.8,4.8,2,34),k:1+(sq?.02*Math.sin(f*14):0)});
  // 擠出來的水飛進桶子
  if(sq&&!thumb)for(let i=0;i<6;i++){const q=(f*1.6+i/6)%1;A.put('drop',lerp(860,712,q),lerp(820,910,q)-Math.sin(q*Math.PI)*150,1.3,-60+q*120);}
  dripping(A,936,760,d,.3,2.2,230);hearts(A,1040,620,f,4.4,6.4);
  word(A,'擠一擠！',940,480,hump(.6,.9,2.4,2.8,f),56,...gold);word(A,'下次不敢了',930,480,hump(4,4.3,6,6.5,f),52,...blue);}},
// 12 慢慢走
{bg:'bg.12',FT:6.2,endAt:3.8,sk:{...M,x:984,y:792,s:.64},
 st:{donkey:{img:'d.care',x:850,y:976,s:.88,T:2.4,after:()=>({x:1072}),go:()=>{lst([.4,1.2],'dip');}},
  man:{img:'m.std',x:1148,y:792,s:.84,T:2.4,go:()=>{lst([.3,.55,.8,1.05,1.3],'wood',420);}},
  carrot:{img:'carrot',x:1262,y:926,s:.9,ts:1.15,T:2.2,go:()=>{later_(.3,'hop');later_(.9,'hop');}},
  bird:{img:'bird',x:724,y:786,s:.82,ts:1.2,T:2.4,go:()=>{chirp(.3);chirp(1.1);}}},
 fgo:()=>{lst([.5,1.2,1.9,2.6],'dip');later_(3.1,'yum');bray(4.6);later_(5.2,'win');},
 draw(A){const d=A.e('donkey'),u=A.e('man'),k=A.e('carrot'),b=A.e('bird'),f=A.f;
  A.sc('rb','rainbow',1000,500,1,{hop:14,fx:['bell']});A.sc('tf','tiny',1052,968-hopA((A.t%9),7,8,1,60),1,{hop:120,fx:['dip']});cloud(A,'c1',700,250,.6);A.seek();
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bird.f','bird.w'):m(f,3.4,5.4)?alt(f,6,'bird.f','bird.w'):0,dy:-hopA(b,.2,1.6,3,30)-hopA(f,3.6,5,3,30)});
  A.item('man',{id:m(u,.2,1.9)?alt(u,4,'m.clap','m.clap2'):m(f,.3,3)?'m.std':f>=3?alt(Math.min(f,5.6),4,'m.clap','m.clap2'):0,dy:-hopA(f,3.2,5,4,18)});
  const go_=f>0?ss(.4,3,f):0,dx=go_*222;
  A.item('donkey',{id:m(d,.2,1.9)?alt(d,2.4,'d.care.a','d.care.b'):(gait(f,.4,3,'d.care.a','d.care.b',2.6)||(m(f,3,4.6)?'d.eat':m(f,4.6,5.6)?'d.proud':f>=5.6?'d.care':0)),dx,dy:-hopA(d,.3,1.6,2,12)-hopA(f,4.6,5.4,2,40)});
  if(A.on('donkey'))water(A,850+dx,966,.92);
  splashAt(A,820+dx,952,f,1.2,.34);splashAt(A,940+dx,952,f,2.1,.34);
  if(!(f>=3.1))A.item('carrot',{r:wig(k,.2,1.5,9,10),dy:-hopA(k,.2,1.4,2,46)});
  if(m(f,3.1,4.4))bits(A,1216,800,f,3.1,4.4,'spark');
  hearts(A,1080,640,f,3.4,5.8);
  word(A,'一步一步',930,520,hump(.6,.9,2.4,2.8,f),56,...blue);word(A,'鹽都還在！',960,480,hump(3.8,4.1,5.6,6.1,f),54,...gold);}},
]});}

START();
