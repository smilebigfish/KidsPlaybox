// 《獅子和老鼠》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#3a5a9a'],green=['#fffaf0','#3f8a4a'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b,id='note')=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(id,x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const zzz=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,t),()=>A.put('zz',x+k*56+Math.sin(k*6)*8,y-k*120,.7+k*.7));}};
const bits=(A,x,y,t,a,b,id='drop')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.5+i/6)%1,g=-2.6+i*.42;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*k*90,y+Math.sin(g)*k*110+k*k*80,.9,i*60*k));}};
const puffs=(A,x,y,t,a,w=1)=>{if(!m(t,a,a+.8))return;const k=(t-a)/.8;for(let i=0;i<6;i++){const g=i*1.047;fade(A,1-k,()=>A.put('dust',x+Math.cos(g)*(40+110*k)*w,y+Math.sin(g)*(14+40*k)-20*k,1+k*.8));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*190,.8+k*.4));}};
const rings=(A,x,y,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c;for(let i=0;i<4;i++){const k=((t-a)*.9+i/4)%1;c.save();c.globalAlpha*=(1-k)*hump(a,a+.2,b-.4,b,t);c.strokeStyle='#fffaf0';c.lineWidth=12*(1-k)+4;c.beginPath();c.arc(x,y,90+k*330,0,6.2832);c.stroke();c.restore();}};
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*20,y,s,{hop:22,fx:['puff']});
const leaffall=(A,t,a,b,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-i*.12)/(b-a-.8));if(k<=0||k>=1)return;fade(A,hump(0,.1,.82,1,k),()=>A.put(i%2?'leafa':'leafb',x+Math.sin(k*9+i)*44,lerp(y0,y1,k),1.1,Math.sin(k*7+i*2)*50));});};
const M={img:'bug',hap:'bug.h'};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
// 聲音
const roar=t=>{later_(t,'hey',105);later_(t+.18,'hey',90);later_(t+.02,'blow');},snore=t=>later_(t,'tummy'),squeak=t=>later_(t,'squeak'),chirp=t=>later_(t,'tweet'),laugh=t=>later_(t,'laugh');
const rope=(A,id,x,y,sx=0)=>A.put(id,x+sx,y);
BOOK({side:'#e6dcc4',tray:'#9cc6e0',pages:[
// 1 大樹下的午覺
{bg:'bg.1',FT:5.6,sk:{...M,x:1296,y:990,s:.85},
 st:{lion:{img:'l.sleep',x:962,y:975,s:.92,T:2.6,go:()=>{snore(.3);snore(1.3);}},
  sun:{img:'sun',x:752,y:236,s:.95,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  bird:{img:'bird',x:1148,y:512,s:.95,ts:1.15,T:2.4,go:()=>{chirp(.3);chirp(1.1);}},
  bfly:{img:'bfly',x:714,y:776,s:.85,ts:1.2,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}}},
 fgo:()=>{snore(.3);roar(1);later_(2.2,'blow');chirp(3);later_(4.8,'win');},
 draw(A){const l=A.e('lion'),s=A.e('sun'),b=A.e('bird'),y=A.e('bfly'),f=A.f;cloud(A,'c1',880,150,.9);
  A.sc('ap1','apple',1232,184,1.1,{swing:22,fx:['pop']});A.sc('ap2','apple',1348,304,1,{swing:22,fx:['pop']});A.seek();
  if(A.on('sun'))A.put('sunr',752,236,.95,ss(.2,2.2,s)*360+(m(f,.4,4.8)?ss(.4,4.8,f)*360:0));
  A.item('sun',{id:m(s,.2,.9)?'sun.o':0,k:1+.08*arc(.9,1.8,s)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bird.f','bird.w'):m(f,1,2.4)?alt(f,6,'bird.f','bird.w'):m(f,2.4,3.6)?'bird.w':0,dy:-hopA(b,.2,1.6,3,26)-hopA(f,1,2.4,3,40)});
  A.item('lion',{id:m(l,.3,1)||m(l,1.3,2)?'l.snore':m(f,.3,1)?'l.snore':m(f,1,2.8)?'l.roll':m(f,2.8,3.6)?'l.snore':0,sy:1+.035*(arc(.3,1.2,l)+arc(1.3,2.2,l))});
  const u=y>0?clamp((y-.2)/2):0,u2=m(f,1.2,4.6)?(f-1.2)/3.4:0;
  A.item('bfly',{id:(m(y,.2,2.2)||m(f,1.2,4.6))&&alt(Math.max(y,f),7,0,1)?'bfly.b':0,dx:Math.sin(u*6.2832)*85+Math.sin(u2*6.2832)*110,dy:-Math.sin(u*Math.PI)*130-Math.sin(u2*Math.PI)*180});
  zzz(A,1060,690,l,.3,2.5);zzz(A,1060,690,f,3,5.4);
  word(A,'呼～嚕～～',960,560,hump(1.1,1.4,2.6,3,f),58,...blue);leaffall(A,f,1.4,5,[780,880,990,1090,1170,1260,1320],300,975);}},
// 2 小老鼠出門
{bg:'bg.2',FT:5.6,sk:{...M,x:838,y:520,s:.75},
 st:{mouse:{img:'m.stand',x:880,y:972,s:1.18,T:2.4,go:()=>{squeak(.3);later_(1,'hop');}},
  mum:{img:'u.stand',x:1118,y:970,s:1.18,T:2.4,go:()=>{squeak(.4);squeak(.9);}},
  basket:{img:'basket',x:722,y:984,s:.95,ts:1.15,T:2.2,go:()=>{lst([.3,.7,1.1],'wood',300);}},
  pot:{img:'pot',x:1255,y:714,s:.95,ts:1.15,T:2.4,go:()=>{lst([.3,.6],'clank');later_(1,'gulu');}}},
 fgo:()=>{squeak(.3);lst([1.2,1.6,2,2.4],'hop');squeak(2.9);later_(4.6,'win');},
 draw(A){const q=A.e('mouse'),u=A.e('mum'),b=A.e('basket'),p=A.e('pot'),f=A.f;
  A.sc('ck','clock',1000,300,1,{swing:14,fx:['bell']});{const w=Math.abs(A.wob('cd'));A.put('flame',690,475,1+.1*Math.sin(A.t*7)+w*1.2,Math.sin(A.t*5)*3);A.hit('cd',660,440,60,76,'puff');}A.seek();
  const go_=f>0?ss(1.1,2.8,f):0,mx=880-104*go_;
  A.item('mum',{id:m(u,.2,1.9)?alt(u,3,'u.wave','u.chest'):m(f,.3,1.2)?'u.chest':m(f,1.2,4.4)?alt(f,3,'u.wave','u.stand'):f>=4.4?'u.wave':0});
  A.item('pot',{id:m(p,.2,1.9)?alt(p,7,'pot.a','pot.b'):m(f,.3,2)?alt(f,4,'pot.a','pot.b'):0});
  if(m(p,.3,2.3))fade(A,hump(.3,.7,1.8,2.3,p),()=>A.put('steam',1255,590-(p-.3)*20,1));
  A.item('mouse',{id:m(q,.2,.9)?'m.wave':m(q,.9,2)?'m.jump':m(f,.3,1.1)?'m.wave':m(f,1.1,2.8)?'m.bag':f>=2.8?alt(Math.min(f,4.4),3,'m.bag','m.bag'):0,dx:mx-880,dy:-hopA(q,.9,1.8,2,50)-hopA(f,1.1,2.8,4,54)});
  // 提起籃子：籃子移到手邊跟著走
  const k=f>0?ss(.7,1.2,f):0,hx=mx+68*1.18,hy=972-58*1.18-hopA(f,1.1,2.8,4,54);
  A.item('basket',{r:wig(b,.2,1.9,9,10),dx:(hx+2-722)*k,dy:(hy+76-984)*k-hopA(b,.2,1.4,2,30),k:1-.28*k});
  bits(A,722,900,b,.4,1.6,'spark');notes(A,1100,700,u,.3,2.2,'heart');
  word(A,'我出門囉！',1000,520,hump(2.4,2.8,4.8,5.4,f),50,...gold);}},
// 3 踩到鼻子了
{bg:'bg.3',FT:6,endAt:3,sk:{...M,x:1290,y:800,s:.75},
 st:{mouse:{img:'m.runA',x:1222,y:830,s:.72,ts:1.15,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5],'blip');squeak(1.8);},after:()=>({x:930,y:994})},
  berry:{img:'berry',x:908,y:992,s:.82,ts:1.2,T:2.4,go:()=>{lst([.3,.6,.9],'wood',420);}},
  bird:{img:'bird',x:748,y:606,s:.9,ts:1.15,T:2.4,go:()=>{chirp(.3);chirp(.8);chirp(1.3);}},
  basket:{img:'basket.tip',x:790,y:942,s:.9,T:2.2,go:()=>{later_(.3,'wood',200);later_(.9,'pop');}}},
 fgo:()=>{lst([.3,.6,.9,1.2],'blip');later_(1.7,'blow');later_(2.4,'pop');roar(2.45);squeak(3);later_(5,'win');},
 draw(A){const q=A.e('mouse'),b=A.e('berry'),d=A.e('bird'),k=A.e('basket'),f=A.f;cloud(A,'c1',900,190,.8);
  A.sc('bs','sbush',690,776,1,{swing:8,fx:['puff']});A.seek();
  const lion=f>0?(m(f,.3,1.6)?'l.sleep':m(f,1.6,2.4)?'l.sneeze1':m(f,2.4,3.2)?'l.sneeze2':'l.peek'):'l.sleep';
  A.put(lion,1082,988,.95,0,1+(f>0?0:.012*Math.sin(A.t*2.2)));
  if(f<=0)zzz(A,940,720,A.t%4,0,4);
  A.item('bird',{id:m(d,.2,2)?alt(d,7,'bird.w','bird.f'):m(f,.3,3)?alt(f,7,'bird.w','bird.f'):0,dy:-hopA(d,.2,1.8,4,28)});
  A.item('basket',{r:wig(k,.2,1.9,7,12),dy:-hopA(k,.4,1.4,2,24)});
  A.item('berry',{dx:-60*arc(.2,2,b),r:-300*arc(.2,2,b),dy:-hopA(b,.2,2,3,40)-hopA(f,2.5,3.2,1,80)});
  // 小老鼠：從背上跑過頭頂、跳到鼻子前面
  let mx=1222,my=830;if(f>0){const P_=[[.3,1222,830],[.9,1150,770],[1.4,1060,700],[2,980,850],[2.4,900,930],[3.2,880,996]];for(let i=1;i<P_.length;i++){const[t1,x1,y1]=P_[i],[t0,x0,y0]=P_[i-1];if(f>=t0){const u=clamp((f-t0)/(t1-t0));mx=lerp(x0,x1,u);my=lerp(y0,y1,u)-Math.sin(u*Math.PI)*40;}}}
  A.item('mouse',{id:m(q,.2,1.8)?alt(q,6,'m.runA','m.runB'):m(f,.3,2.4)?alt(f,7,'m.runA','m.runB'):f>=2.4&&f<3.2?'m.jump':f>=3.2?'m.scare':0,dx:mx-1222+(m(q,.2,1.8)?Math.sin((q-.2)*3.9)*22:0),dy:my-830-hopA(q,.2,1.8,5,26)});
  puffs(A,900,900,f,2.45,1.4);
  word(A,'哈——啾！',1000,480,hump(2.4,2.7,3.8,4.4,f),62,...gold);word(A,'哎呀！',860,780,hump(3.4,3.7,5.2,5.8,f),46,...blue);}},
// 4 一把抓住
{bg:'bg.4',FT:5.4,sk:{...M,x:1332,y:868,s:.72},
 st:{lion:{img:'l.press',x:1032,y:978,s:.92,T:2.4,go:()=>{roar(.4);}},
  mouse:{img:'m.scare',x:752,y:988,s:.82,T:2.4,go:()=>{squeak(.3);squeak(.8);}},
  berry:{img:'berry',x:1296,y:996,s:.72,ts:1.2,T:2.2,go:()=>{lst([.3,.8],'wood',420);}},
  bird:{img:'bird',x:1188,y:566,s:.9,ts:1.15,T:2.4,go:()=>{chirp(.3);chirp(1);}}},
 fgo:()=>{later_(.3,'blow');later_(1.1,'dip');later_(1.1,'wood',90);squeak(1.5);squeak(1.9);roar(2.6);later_(4.6,'win');},
 draw(A){const l=A.e('lion'),q=A.e('mouse'),b=A.e('berry'),d=A.e('bird'),f=A.f;cloud(A,'c1',990,200,.6);
  A.sc('lz','liz',1316,706,.9,{hop:26,fx:['blip']});A.sc('gr','grass',676,752,.9,{swing:16,fx:['puff']});A.seek();
  A.item('bird',{id:m(d,.2,1.9)?alt(d,6,'bird.w','bird.f'):m(f,1.2,3)?alt(f,6,'bird.w','bird.f'):0,dy:-hopA(d,.2,1.6,3,30)-hopA(f,1.1,1.9,1,70)});
  A.item('mouse',{id:m(q,.2,2)?alt(q,5,'m.scare2','m.scare'):m(f,1.1,3.8)?'m.scare2':0,dx:wig(q,.2,2,6,40)+wig(f,1.1,3.8,6,42),dy:-hopA(f,1.1,1.6,1,30)});
  A.item('lion',{id:m(l,.3,1.8)?'l.press2':m(f,.3,1.1)?'l.lie':m(f,2.3,4.2)?'l.press2':0});
  A.item('berry',{dy:-hopA(b,.2,1.4,3,70)-hopA(f,1.1,2.1,2,56)});
  puffs(A,848,975,f,1.1);
  word(A,'啪！',850,790,hump(1.1,1.3,1.9,2.4,f),60,...gold);word(A,'是誰踩我鼻子？',1040,480,hump(2.5,2.8,4.4,5,f),48,...blue);word(A,'是誰？',1060,560,hump(.3,.6,1.6,2,l),46,...blue);}},
// 5 請放了我
{bg:'bg.5',FT:5.4,sk:{...M,x:668,y:806,s:.75},
 st:{mouse:{img:'m.beg',x:842,y:988,s:.92,T:2.4,go:()=>{squeak(.3);squeak(1);}},
  lion:{img:'l.chin',x:1114,y:982,s:.9,T:2.4,go:()=>{later_(.4,'hey',150);}},
  bubble:{img:'bubble',x:856,y:728,s:.95,T:2.8,go:()=>{later_(.3,'puff');lst([1,1.4,1.8],'bell');}},
  flower:{img:'flower',x:706,y:990,s:.82,ts:1.15,T:2.2,go:()=>{lst([.3,.7],'blip');}}},
 fgo:()=>{squeak(.3);later_(1,'puff');lst([1.4,1.9,2.4],'bell');later_(3,'hey',180);later_(4.6,'win');},
 draw(A){const q=A.e('mouse'),l=A.e('lion'),b=A.e('bubble'),w=A.e('flower'),f=A.f;cloud(A,'c1',1100,230,.6);
  A.sc('fs','fish',1290,628+Math.sin(A.t*1.6)*5,.9,{hop:80,fx:['water']});A.seek();
  A.item('flower',{r:wig(w,.2,1.9,8,9)+wig(f,.4,4.4,6,7)});
  A.item('bubble',{id:(m(b,.4,2.4)&&alt(b,3,0,1))||(m(f,1,4.4)&&alt(f,3,0,1))?'bubble.a':0,dy:-14*arc(.2,2.6,b),k:1+.14*hump(1,1.8,3.8,4.6,f)});
  A.item('mouse',{id:m(q,.2,2.1)?alt(q,2.6,'m.beg2','m.beg'):m(f,.3,4.2)?alt(f,2.2,'m.beg2','m.beg'):f>=4.2?'m.beg':0,dy:-hopA(q,.2,1.4,2,22)-hopA(f,.3,1.4,2,24)});
  A.item('lion',{id:m(l,.3,1.9)?'l.chin2':m(f,2.4,4.4)?'l.chin2':0});
  hearts(A,976,720,f,1.6,4.8);word(A,'好不好？',866,450,hump(.4,.6,1.8,2.3,q),44,...gold);
  word(A,'拜託拜託！',1000,400,hump(.4,.8,2,2.5,f),50,...gold);word(A,'嗯……',1090,610,hump(2.6,2.9,4.4,5,f),46,...blue);}},
// 6 哈哈哈
{bg:'bg.6',FT:6,endAt:3,sk:{...M,x:752,y:1003,s:.72},
 st:{lion:{img:'l.laugh',x:1036,y:972,s:.86,T:2.6,go:()=>{laugh(.3);laugh(1.2);}},
  mouse:{img:'m.bow',x:1252,y:990,s:.82,T:2.4,go:()=>{squeak(.4);later_(1,'hop');},after:()=>({x:1300,y:870})},
  frog:{img:'frog',x:722,y:884,s:.92,ts:1.15,T:2.2,go:()=>{lst([.3,1],'quack');}},
  flower:{img:'flower',x:838,y:994,s:.62,ts:1.3,T:2.2,go:()=>{lst([.3,.6,.9],'blip');}}},
 fgo:()=>{laugh(.3);laugh(1.1);later_(1.8,'hey',150);squeak(2.6);lst([3,3.4,3.8],'hop');later_(5,'win');},
 draw(A){const l=A.e('lion'),q=A.e('mouse'),g=A.e('frog'),w=A.e('flower'),f=A.f;cloud(A,'c1',870,170,.7);
  A.sc('ly','lily',660,976,1,{hop:20,fx:['water']});A.seek();
  A.item('frog',{id:m(g,.2,1.8)?'frog.p':m(f,.4,2)?'frog.p':0,dy:-hopA(g,.2,1.4,2,80)-hopA(f,.6,1.8,2,60)});
  A.item('lion',{id:m(l,.2,2.3)?alt(l,3,'l.laugh','l.laugh2'):m(f,.2,2)?alt(f,3,'l.laugh2','l.laugh'):m(f,2,4.8)?'l.smile':f>=4.8?'l.sit':0,sy:1+.03*Math.abs(wig(l,.2,2.3,1,11))+.03*Math.abs(wig(f,.2,2,1,11))});
  A.item('flower',{r:ss(.2,1.6,w)*360*(m(w,.2,1.6)?1:0),dy:-hopA(w,.2,1.6,2,40)});
  const u=f>0?ss(2.9,4.4,f):0;
  A.item('mouse',{id:m(q,.2,1.9)?alt(q,2.4,'m.happy','m.bow'):m(f,.3,2.2)?'m.happy':m(f,2.2,2.9)?'m.bow':m(f,2.9,4.4)?alt(f,4,'m.jump','m.happy2'):f>=4.4?alt(Math.min(f,5.4),3,'m.wave','m.wave'):0,dx:38*u,dy:-120*u-hopA(f,2.9,4.4,3,46)-hopA(q,.2,1.6,2,30),k:1-.3*u});
  word(A,'哈哈哈！',960,470,Math.max(hump(.2,.5,1.9,2.4,f),hump(.3,.6,1.9,2.4,l)),60,...gold);word(A,'走吧，小不點！',990,470,hump(2.6,2.9,4.6,5.2,f),48,...green);word(A,'掰掰！',1230,620,hump(4.4,4.7,5.6,6,f),44,...blue);}},
// 7 掛起大網子
{bg:'bg.7',FT:5.8,endAt:3,sk:{...M,x:700,y:940,s:.75},
 st:{tall:{img:'t.stand',x:762,y:858,s:.76,T:2.4,go:()=>{lst([.3,1],'creak');},after:()=>({x:716,y:842})},
  short:{img:'s.stand',x:1232,y:858,s:.76,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'wood',150);},after:()=>({x:1262,y:842})},
  net:{img:'net',x:1000,y:972,s:.94,T:2.2,go:()=>{lst([.3,.8],'puff');}},
  cart:{img:'cartw',x:1228,y:993,s:.74,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',240);}}},
 fgo:()=>{lst([.3,.8,1.3],'puff');later_(2.1,'blow');lst([3,3.4,3.8,4.2],'wood',150);later_(5,'win');},
 draw(A){const t=A.e('tall'),s=A.e('short'),n=A.e('net'),k=A.e('cart'),f=A.f;
  A.sc('sq','squ',846,436,.55,{hop:34,fx:['squeak'],id2:'squ.j'});A.sc('sh','shroom',898,664,.62,{hop:22,fx:['pop']});A.seek();
  const u=f>0?ss(2.8,4.4,f):0;
  A.item('tall',{id:m(t,.2,2)?alt(t,2.6,'t.pull','t.pull2'):m(f,.3,1.8)?alt(f,2.6,'t.pull','t.pull2'):m(f,1.8,2.8)?'t.shh':f>=2.8?(f<4.4?alt(f,3,'t.shh','t.stand'):'t.shh'):0,dx:-46*u,dy:-16*u-hopA(f,2.8,4.4,3,22)});
  A.item('net',{id:m(n,.2,1.9)?alt(n,5,'net.a','net'):m(f,.3,1.8)?alt(f,5,'net.a','net'):0,dy:-hopA(n,.2,1.6,3,20)});
  if(m(f,.3,2))for(let i=0;i<6;i++){const q=clamp((f-.3-i*.18)/.8);if(q>0&&q<1)A.put(i%2?'leafa':'leafb',lerp(1180,900+i*40,q),lerp(760,968,q)-Math.sin(q*Math.PI)*120,1.1,q*300+i*40);}
  leaffall(A,n,.2,2.2,[900,960,1040,1100],900,985);
  A.item('cart',{id:m(k,.2,1.9)?alt(k,9,'cartw.a','cartw'):0,dx:-44*arc(.2,2,k)});
  A.item('short',{id:m(s,.2,2)?alt(s,3,'s.tip','s.tip2'):m(f,.3,1.8)?alt(f,2.4,'s.leaf','s.stand'):m(f,1.8,2.8)?'s.shh':f>=2.8?(f<4.4?alt(f,3,'s.tip','s.tip2'):'s.shh'):0,dx:30*u,dy:-16*u-hopA(s,.2,1.8,4,26)-hopA(f,2.8,4.4,3,26)});
  word(A,'藏好藏好',1000,520,hump(.5,.8,1.7,2.1,f),48,...green);word(A,'噓——',1000,520,hump(2.1,2.4,3.6,4.2,f),56,...blue);}},
// 8 掉進網子
{bg:'bg.8',FT:6.2,endAt:3.4,sk:{...M,x:678,y:668,s:.72},
 st:{lion:{img:'l.walk',x:856,y:992,s:.74,T:2.4,go:()=>{lst([.3,.8,1.3,1.8],'wood',110);},after:()=>({x:1150,y:890})},
  net:{img:'net',x:1178,y:974,s:.9,T:2.2,go:()=>{lst([.3,.8],'puff');},after:()=>({x:-999,y:0})},
  bfly:{img:'bfly',x:1262,y:650,s:.9,ts:1.15,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');},after:()=>({x:1292,y:420})},
  bird:{img:'bird',x:746,y:524,s:.9,ts:1.15,T:2.4,go:()=>{chirp(.3);chirp(.9);chirp(1.5);}}},
 fgo:()=>{lst([.5,.9,1.3,1.7],'wood',110);later_(2.4,'heave');later_(2.5,'pop');roar(3.3);chirp(2.8);later_(5.4,'win');},
 draw(A){const l=A.e('lion'),n=A.e('net'),y=A.e('bfly'),d=A.e('bird'),f=A.f;cloud(A,'c1',1060,104,.7);
  A.sc('sq','squ',1278,214,.55,{hop:34,fx:['squeak'],id2:'squ.j'});A.seek();
  const up=f>=2.4,lift=f>0?ss(2.45,3.2,f):0;
  if(lift>0&&A.on('lion'))fade(A,lift,()=>A.put('netrope',1150,520));
  A.item('bird',{id:m(d,.2,2.1)?alt(d,6,'bird.w','bird.f'):m(f,1.6,4)?alt(f,6,'bird.w','bird.f'):f>=4?'bird.w':0,dy:-hopA(d,.2,1.8,4,26)-hopA(f,2.5,3.2,1,50)});
  if(!up)A.item('net',{id:m(n,.2,1.9)?alt(n,5,'net.a','net'):0,dy:-hopA(n,.2,1.6,3,16)});
  const walk=f>0?ss(.4,2.4,f):0;
  if(!up)A.item('lion',{id:m(l,.2,2)?alt(l,3.4,'l.walkA','l.walkB'):m(f,.4,2.4)?alt(f,3.4,'l.walkA','l.walkB'):0,dx:m(l,.2,2)?52*arc(.2,2,l):300*walk,dy:-hopA(f,.4,2.4,5,10)});
  else if(A.on('lion')){const sway=Math.sin(f*5)*14*(1-ss(3.4,5.6,f));
   A.put(m(l,0,2.4)?alt(l,3,'n.roar','n.roar2'):f<3.3?'n.wow':f<4.6?alt(f,3,'n.roar','n.roar2'):'n.sad',1150+sway+wig(l,.2,2.2,12,12),lerp(990,890,lift),lerp(.62,.86,ss(2.4,2.9,f)));}
  const fly=f>0?ss(.3,2.2,f):0,away=f>0?ss(2.3,3.6,f):0;
  A.item('bfly',{id:(m(y,.2,2.2)||m(f,.3,3.8))&&alt(Math.max(y,f),7,0,1)?'bfly.b':0,dx:Math.sin(clamp((y-.2)/2)*6.2832)*70*(y>0?1:0)-90*fly+120*away,dy:-Math.sin(clamp((y-.2)/2)*Math.PI)*110*(y>0?1:0)-Math.sin(fly*Math.PI)*60-230*away});
  puffs(A,1165,950,f,2.4,1.8);leaffall(A,f,2.45,4.6,[1000,1070,1140,1230,1300],700,985);
  word(A,'唰！',930,560,hump(2.45,2.6,3.3,3.8,f),66,...gold);word(A,'吼！放我下來！',950,420,hump(3.5,3.8,5.2,5.8,f),48,...blue);}},
// 9 誰來幫幫我
{bg:'bg.9',FT:6,endAt:3,dark:1,sk:{...M,x:1326,y:1005,s:.72},
 st:{lion:{img:'n.sad',x:984,y:902,s:.9,T:2.6,go:()=>{roar(.3);roar(1.3);}},
  bird:{img:'bird',x:734,y:626,s:.88,ts:1.15,T:2.4,go:()=>{chirp(.3);chirp(1);}},
  squirrel:{img:'squ',x:1235,y:944,s:.85,ts:1.1,T:2.4,go:()=>{lst([.3,.8,1.3],'squeak');}},
  moon:{img:'moon',x:1246,y:352,s:.86,ts:1.15,T:2.2,go:()=>{lst([.3,.8],'bell');}}},
 fgo:()=>{roar(.3);roar(1.3);roar(2.3);chirp(1);later_(3.4,'owl');later_(5,'win');},
 draw(A){const l=A.e('lion'),d=A.e('bird'),s=A.e('squirrel'),n=A.e('moon'),f=A.f;
  A.sc('s1','star',870,372,1,{hop:20,fx:['bell']});A.sc('s2','star',1330,96,.8,{hop:20,fx:['bell']});A.sc('sh','shroom',700,990,.9,{hop:22,fx:['pop']});A.seek();
  const sway=wig(l,.2,2.3,16,7)+wig(f,.2,4.2,22,7);
  rings(A,984,690,f,.3,4.4);rings(A,984,690,l,.3,2.3);
  A.put('netrope',984+sway*.4,520);
  A.item('moon',{id:m(n,.2,1.8)?'moon.o':m(f,1,4)?'moon.o':0,dy:-hopA(n,.2,1.4,2,24)});
  A.item('lion',{id:m(l,.2,2.3)?alt(l,3,'n.roar','n.roar2'):m(f,.2,4.2)?alt(f,3,'n.roar2','n.roar'):f>=4.2&&f<5.4?'n.sad2':0,dx:sway});
  const loop=d>0?clamp((d-.2)/2):0,loop2=m(f,.8,4)?(f-.8)/3.2:0;
  A.item('bird',{id:m(d,.2,2.2)?alt(d,8,'bird.w','bird.f'):m(f,.3,4)?alt(f,8,'bird.w','bird.f'):0,dx:Math.sin(loop*Math.PI)*90+Math.sin(loop2*Math.PI)*110,dy:-Math.sin(loop*6.2832)*70-Math.sin(loop2*Math.PI)*150});
  A.item('squirrel',{id:m(s,.2,2)?alt(s,3,'squ.j','squ'):m(f,.5,4)?alt(f,3,'squ.j','squ'):0,dy:-hopA(s,.2,1.9,3,56)-hopA(f,.5,4,6,44)});
  word(A,'吼——！',834,330,Math.max(hump(.3,.6,2,2.4,f),hump(.3,.6,1.8,2.2,l)),66,...gold);word(A,'誰來幫幫我！',1010,330,hump(2.6,2.9,4.8,5.4,f),50,...blue);}},
// 10 是牠的聲音
{bg:'bg.10',FT:6.2,endAt:3,dark:1,sk:{...M,x:1330,y:998,s:.7},
 st:{mouse:{img:'m.hear',x:878,y:976,s:1.14,T:2.4,go:()=>{squeak(.4);later_(1.1,'hop');},after:()=>({x:804,y:980})},
  mum:{img:'u.stand',x:1188,y:974,s:1.14,T:2.4,go:()=>{squeak(.5);}},
  lamp:{img:'lamp',x:724,y:990,s:.98,ts:1.15,T:2.2,go:()=>{lst([.3,.9],'bell');},after:()=>({x:-999,y:0})},
  window:{img:'window',x:1000,y:420,s:1,T:2.4,go:()=>{lst([.3,.9],'blow');}}},
 fgo:()=>{roar(.2);squeak(1);later_(1.2,'hop');later_(2.2,'bell');lst([4,4.4,4.8],'hop');later_(5.4,'win');},
 draw(A){const q=A.e('mouse'),u=A.e('mum'),p=A.e('lamp'),w=A.e('window'),f=A.f;
  A.sc('ck','clock',1262,222,.92,{swing:14,fx:['bell']});{const o=Math.abs(A.wob('cd'));A.put('flame',690,475,1+.1*Math.sin(A.t*7)+o*1.2,Math.sin(A.t*5)*3);A.hit('cd',660,440,60,76,'puff');}A.seek();
  A.item('window',{id:m(w,.2,2)?alt(w,3,'window.a','window.b'):m(f,.2,1.8)?alt(f,3,'window.a','window.b'):0});
  rings(A,1000,420,f,.2,1.8);
  const near=f>0?ss(1.8,2.4,f)-ss(2.7,3.1,f):0,out=f>0?ss(3.1,3.9,f):0,hold=f>=3.9;
  if(!hold)A.item('lamp',{id:m(p,.2,1.8)?alt(p,6,'lamp.b','lamp'):0,dy:-hopA(p,.3,1.2,2,26)});
  A.item('mum',{id:m(u,.2,2)?alt(u,2.4,'u.chest','u.stand'):m(f,.4,3.4)?'u.chest':f>=3.4?'u.wave':0,dx:-48*near});
  const mx=878+96*near-74*out;
  A.item('mouse',{id:m(q,.2,1)?alt(q,7,'m.hear2','m.hear'):m(q,1,2)?'m.jump':m(f,.2,1)?'m.hear':m(f,1,1.8)?'m.jump':m(f,1.8,3.1)?'m.chest':m(f,3.1,3.9)?'m.stand':hold?'m.lamp':0,dx:mx-878,dy:-hopA(q,1,1.8,2,60)-hopA(f,1,1.8,2,60)-hopA(f,3.1,3.9,2,30)-hopA(f,4.2,5.4,3,52)});
  word(A,'吼～～',800,300,hump(.2,.5,1.3,1.7,f),50,...blue);word(A,'是大獅子！',960,620,hump(1,1.3,2.2,2.6,f),50,...gold);word(A,'我去救牠！',960,620,hump(3.6,3.9,5.4,6,f),52,...gold);}},
// 11 咬呀咬
{bg:'bg.11',FT:6.4,endAt:3.4,dark:1,sk:{...M,x:1318,y:922,s:.7},
 st:{lion:{img:'n.hope',x:1046,y:906,s:.86,T:2.4,go:()=>{later_(.4,'hey',200);},after:()=>({x:1090,y:990})},
  mouse:{img:'m.gnawA',x:1071,y:472,s:.82,ts:1.1,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5,1.8],'wood',900);},after:()=>({x:840,y:990})},
  lamp:{img:'lamp',x:734,y:986,s:1,ts:1.15,T:2.2,go:()=>{lst([.3,.9],'bell');}},
  owl:{img:'owl',x:742,y:514,s:.86,ts:1.15,T:2.4,go:()=>{later_(.3,'owl');later_(1.3,'owl');}}},
 fgo:()=>{lst([.3,.55,.8,1.05,1.3,1.55,1.8],'wood',900);later_(2.3,'pop');later_(2.7,'heave');later_(2.75,'wood',90);laugh(3.6);squeak(4);later_(5.4,'win');},
 draw(A){const l=A.e('lion'),q=A.e('mouse'),p=A.e('lamp'),o=A.e('owl'),f=A.f;
  A.sc('s1','star',950,88,.9,{hop:20,fx:['bell']});A.sc('s2','star',1332,430,.7,{hop:20,fx:['bell']});
  A.sc('f1','fly',690+Math.sin(A.t*.9)*18,724+Math.sin(A.t*1.7)*16,1,{hop:40,fx:['blip']});A.sc('f2','fly',1322+Math.sin(A.t*.8+2)*18,630+Math.sin(A.t*1.4+1)*18,1,{hop:40,fx:['blip']});A.seek();
  const cut=f>=2.3,fall=f>0?ss(2.3,2.75,f):0,open=f>=3.1;
  if(!cut)A.put('netrope',1046+wig(l,.2,2,4,9),546);else A.put('stub',1046+Math.sin(f*7)*14*(1-ss(2.5,5,f)),266,1);
  if(open)A.put('net',1232,1002,.8);
  A.item('lamp',{id:m(p,.2,1.9)?alt(p,4,'lamp.b','lamp'):m(f,.3,2.3)?'lamp.b':0,dy:-hopA(p,.2,1.2,2,22)});
  A.item('owl',{id:m(o,.2,2)?alt(o,4,'owl.f','owl'):m(f,.3,2.3)?alt(f,4,'owl.f','owl'):f>=3.4&&f<5.6?alt(f,4,'owl.f','owl'):0,dy:-hopA(o,.2,1.8,3,24)-hopA(f,3.4,5.6,4,30)});
  if(!open)A.item('lion',{id:m(l,.2,2)?alt(l,2.6,'n.wow','n.hope'):m(f,.3,2.3)?'n.hope':cut?'n.wow':0,dx:wig(l,.2,2.2,14,8),dy:86*fall-hopA(f,2.75,3.1,1,26)});
  else A.item('lion',{id:f<4.8?'l.smile':'l.sit',dx:44,dy:84-hopA(f,3.2,4.2,2,30)-hopA(l,.2,1.6,2,30),k:1});
  // 咬：在繩子上；繩子斷了就跳下來
  if(!cut)A.item('mouse',{id:m(q,.2,2)?alt(q,7,'m.gnawA','m.gnawB'):m(f,.2,2.3)?alt(f,8,'m.gnawA','m.gnawB'):0});
  else{const u=ss(2.3,3.6,f);A.item('mouse',{id:f<3.6?'m.jump':f<5.2?alt(f,3,'m.happy','m.happy2'):'m.happy',dx:(840-1071)*u,dy:(990-472)*u-Math.sin(u*Math.PI)*150-hopA(q,.2,1.6,3,30)});}
  if(m(q,.3,2))bits(A,1046,420,q,.3,2,'chip');bits(A,1046,420,f,.3,2.3,'chip');
  puffs(A,1090,975,f,2.75,2);sparks(A,1060,760,f,3.2,4.8,200);
  word(A,'喀滋喀滋',830,330,Math.max(hump(.3,.6,1.9,2.3,f),hump(.3,.6,1.6,2,q)),50,...gold);word(A,'啪！',1180,420,hump(2.3,2.45,3,3.4,f),66,...gold);word(A,'自由了！',960,560,hump(3.4,3.7,5.4,6,f),58,...green);}},
// 12 好朋友
{bg:'bg.12',FT:6.4,endAt:3,sk:{...M,x:676,y:916,s:.75},
 st:{lion:{img:'l.sit',x:1012,y:980,s:.86,T:2.4,go:()=>{later_(.4,'hey',180);laugh(1);}},
  mouse:{img:'m.stand',x:806,y:990,s:.82,T:2.4,go:()=>{squeak(.3);lst([.8,1.2],'hop');},after:()=>({x:986,y:652})},
  mum:{img:'u.stand',x:1262,y:988,s:.82,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',500);}},
  flower:{img:'wreath',x:724,y:806,s:.8,ts:1.15,T:2.2,go:()=>{lst([.3,.6,.9],'bell');},after:()=>({x:1012,y:912})}},
 fgo:()=>{squeak(.3);lst([.6],'hop');later_(1.6,'bell');lst([2.4,2.8,3.2,3.6,4,4.4],'wood',130);laugh(4.8);later_(5.4,'win');},
 draw(A){const l=A.e('lion'),q=A.e('mouse'),u=A.e('mum'),w=A.e('flower'),f=A.f;cloud(A,'c1',1180,150,.55);
  A.sc('bd','bird',930,330,.62,{hop:40,fx:['tweet'],id2:'bird.f'});A.sc('ap','apple',1322,548,.82,{swing:22,fx:['pop']});A.seek();
  A.item('mum',{id:m(u,.2,2)?alt(u,5,'u.clap','u.clap2'):m(f,.6,5.6)?alt(f,4,'u.clap','u.clap2'):f>=5.6?'u.clap2':0});
  // 結尾：老鼠跳到頭上、戴花環、獅子載著牠走一小圈再坐下
  const jump=f>0?ss(.5,1.3,f):0,crownk=f>0?ss(1.4,2.1,f):0,walking=m(f,2.3,4.6),go_=walking?Math.sin((f-2.3)/2.3*Math.PI)*-58:0,bob=walking?hopA(f,2.3,4.6,6,10):0;
  const lx=1012+go_,hx=walking?lx-96:lx,hy=walking?777:750,nx=walking?lx-96:lx;
  A.item('lion',{id:walking?alt(f,4,'l.walkA','l.walkB'):m(l,.2,2.1)?'l.nod':m(f,1.4,2.3)||f>=4.6?'l.nod':0,dx:go_,dy:-bob-hopA(l,.8,1.8,2,20)});
  const wx=lerp(724,nx,crownk),wy=lerp(806,walking?922:930,crownk)-Math.sin(crownk*Math.PI)*150-bob;
  A.item('flower',{id:crownk>.85?'lei':0,dx:wx-724,dy:wy-806-hopA(w,.2,1.6,3,50),k:1+.14*crownk+.12*arc(.3,1.2,w)});
  const tx=hx-30,ty=walking?656-bob:652;
  A.item('mouse',{id:f>=1.3?(f<5.4?alt(f,3,'m.sitW','m.sit'):m(q,.2,2)?alt(q,3,'m.sitW','m.sitW2'):'m.sitW'):m(q,.2,2)?alt(q,3,'m.happy','m.happy2'):m(f,.3,1.3)?'m.jump':0,dx:(tx-806)*jump,dy:(ty-990)*jump-Math.sin(jump*Math.PI)*170-hopA(q,.2,1.8,3,44),k:1-.16*jump});
  sparks(A,724,750,w,.3,2,90);hearts(A,1012,520,f,4.6,6.4);notes(A,806,800,q,.3,2.2);
  word(A,'小小的朋友',1000,300,hump(4.4,4.8,6.2,6.8,f),52,...gold);word(A,'幫大忙！',1000,400,hump(4.8,5.2,6.2,6.8,f),56,...gold);}}
]});}

START();
