// 《穿靴子的貓》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、pr.js、bg.js
// 規矩：角色不轉零件，換整張姿勢
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70,id='spark')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*46,y-k*180,.7+k*.4));}};
const fallP=(A,t,a,b,id,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-(i%5)*.3)/(b-a-1.3));if(k<=0||k>=1)return;fade(A,hump(0,.1,.8,1,k),()=>A.put(id,x+Math.sin(k*8+i)*36,lerp(y0,y1,k),1.3,Math.sin(k*7+i*2)*60));});};
const pow=(A,x,y,f,a,t='啵！')=>{sparks(A,x,y,f,a,a+.8,56,'spark.y');word(A,t,x,y-34,hump(a,a+.15,a+.6,a+.9,f),44,...gold);};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const hi=(t,f)=>lst([t,t+.2],'hey',f);
const cloud=(A,n,x,y,s=.5)=>A.sc(n,'cl',x+Math.sin(A.t*.1+x)*16,y,s,{id2:'cl.b',hop:20,fx:'puff'});
const bird=(A,n,x,y,s=.7)=>A.sc(n,'bird',x,y,s,{hop:40,fx:'tweet',id2:'bird.b'});
const bfly=(A,n,x,y,s=.9)=>A.sc(n,'bf',x,y+Math.sin(A.t*2+x)*6,s,{id2:'bf2',hop:40,fx:'blip'});
const sk=(x,y,s=.9)=>({img:'ms',hap:'ms.h',x,y,s});
// 貼紙的小演出裡換姿勢
const flip2=(e,a,b,sp,x,y,base=0)=>m(e,a,b)?alt(e-a,sp,x,y):base;
const puff=(A,x,y,f,a,k=1)=>{const d=f-a;if(d<0||d>.7)return;fade(A,1-ss(.3,.7,d),()=>A.put('puff',x,y,k*(.5+ss(0,.35,d)*.9)));sparks(A,x,y,f,a,a+.9,90*k,'spark.y');};
// 走一段：回傳位移，途中小小彈跳
const walk=(f,a,b,dx,dy=0,h=14,n=4)=>({dx:dx*ss(a,b,f),dy:dy*ss(a,b,f)-hopA(f,a,b,n,h)});
const moved=(x,y,s)=>()=>({x,y,s});
BOOK({side:'#e6dcc4',tray:'#6f9bb0',pages:[
// 1 三兄弟分東西
{bg:'bg.1',FT:6.6,sk:sk(1086,1004,.85),
 st:{b1:{img:'b1.stand',x:718,y:984,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,280);lst([.6,.95,1.3],'clank');}},
  b2:{img:'b2.stand',x:862,y:988,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,330);}},
  dk:{img:'dk',x:1002,y:970,s:.56,T:2.4,go:()=>{lst([.3,1],'hey',210);lst([.3,1],'hop');}},
  bo:{img:'bo.stand',x:1164,y:988,s:.64,T:2.4,go:()=>{hi(.3,520);}},
  cat:{img:'cat.stand',x:1266,y:996,s:.52,ts:1.3,T:2.4,go:()=>{lst([.3],'squeak');hi(.7,720);},after:moved(1072,1000,.52)}},
 fgo:()=>{lst([.4,.75],'clank');lst([1.2,1.9],'hey',210);lst([2.2,2.6,3],'hop');lst([3.5,4.1],'squeak');lst([4],'wood',260);lst([6],'win');},
 draw(A){const x=A.e('b1'),h=A.e('b2'),d=A.e('dk'),y=A.e('bo'),c=A.e('cat'),f=A.f;
  cloud(A,'c1',930,190,.55);cloud(A,'c2',1220,330,.4);
  A.sc('wh','mwheel',944,736,.95,{id2:'mwheel.b',swing:40,fx:'water'});bird(A,'bd',1120,500,.6);A.seek();
  A.item('b1',{id:m(x,.2,1.9)||m(f,.2,1.4)?alt(Math.max(x,f),3.4,'b1.key','b1.key2'):f>=1.4?'b1.key':0,dy:-hopA(f,.4,1.6,3,14)});
  A.item('b2',{id:m(h,.2,1.9)?alt(h,3,'b2.wave','b2.wave2'):m(f,1,2.6)?'b2.pat':f>=2.6?alt(f,1.6,'b2.wave','b2.wave2'):0,dy:-hopA(f,1,2.6,3,10)});
  A.item('dk',{id:m(d,.2,2)?alt(d,2.4,'dk.bray','dk.ear'):m(f,1,2.6)?alt(f,2.4,'dk.bray','dk'):0,dy:-hopA(d,.2,1.6,3,14)-hopA(f,1.1,2.4,3,12)});
  A.item('bo',{id:m(y,.2,2)?'bo.shrug':m(f,.3,2.4)?'bo.shrug':m(f,2.4,4)?'bo.stand':f>=4?'bo.joy':0});
  const g=walk(f,2.1,3.3,-194,4,70,2);
  A.item('cat',{id:m(c,.2,1.9)?alt(c,3,'cat.wave','cat.wave2'):f>=3.3?'cat.chest':m(f,2.1,3.3)?'cat.ask':0,dx:g.dx,dy:g.dy-hopA(c,.2,1,2,26)});
  if(f>=3.6)sparks(A,1090,860,f,3.6,5.8,90,'spark.y');
  word(A,'磨坊歸我！',760,640,hump(.2,.4,1.4,1.7,f),40,...gold);word(A,'驢子歸我！',930,700,hump(1.3,1.5,2.4,2.7,f),40,...blue);
  word(A,'只有一隻貓呀。',1180,640,hump(.2,.4,1.8,2.2,f),38,...sage);word(A,'喵，包在我身上！',1100,700,hump(3.7,4,6,6.5,f),48,...gold);
  word(A,'咿喔！',930,760,hump(.3,.5,1.5,1.9,d),38,...sage);word(A,'喵！',1270,800,hump(.3,.5,1.4,1.8,c),40,...gold);}},
// 2 給我一雙靴子
{bg:'bg.2',FT:7,sk:sk(764,1002,.8),
 st:{bo:{img:'bo.stand',x:1244,y:988,s:.64,T:2.4,go:()=>{hi(.3,520);}},
  cat:{img:'cat.stand',x:985,y:992,s:.56,ts:1.3,T:2.4,go:()=>{lst([.3],'squeak');hi(.6,720);},after:moved(985,992,.56)},
  boots:{img:'boots',x:852,y:996,s:.62,ts:1.4,T:2.2,go:()=>{lst([.4,.8,1.2,1.6],'wood',300);}},
  hat:{img:'hatp',x:872,y:690,s:.66,ts:1.2,T:2.4,go:()=>{lst([.3,1],'bell');}},
  bag:{img:'bag',x:1112,y:994,s:.62,ts:1.25,T:2.4,go:()=>{lst([.3,1.1],'blow');}}},
 fgo:()=>{hi(.3,720);lst([1.3],'pop');lst([2.3],'pop');lst([3.3],'pop');lst([3.6],'bell');lst([4.2,4.6,5,5.4],'wood',320);hi(5.6,760);lst([6.4],'win');},
 draw(A){const x=A.e('bo'),c=A.e('cat'),t=A.e('boots'),h=A.e('hat'),g=A.e('bag'),f=A.f;
  A.sc('fl','flame',705,810,.9,{id2:'flame.b',hop:8,fx:'puff'});bird(A,'bd',1062,436,.6);A.seek();
  A.item('bo',{id:m(x,.2,2)||m(f,.2,3)?'bo.think':f>=5.4?'bo.joy':0,dy:-hopA(f,5.5,6.8,3,18)});
  const to=(a,q,tx,ty)=>{const k=ss(a,a+.8,f);return{dx:(tx-q.x)*k,dy:(ty-q.y)*k-Math.sin(k*Math.PI)*120,k:Math.max(.001,1-.99*ss(a+.65,a+.85,f))};};
  if(f>=.6){A.item('boots',to(.6,A.q('boots'),985,985));A.item('hat',to(1.6,A.q('hat'),985,890));A.item('bag',to(2.6,A.q('bag'),960,930));}
  else{A.item('boots',{id:m(t,.3,1.9)?alt(t,2.6,'boots.a','boots.b'):0});A.item('hat',{id:m(h,.2,2)?alt(h,2.4,'hatp.a','hatp.b'):0});A.item('bag',{id:m(g,.2,2)?alt(g,2.2,'bag.open','bag.shut'):0});}
  const pose=f>=6?'catb.proud':f>=4.2?alt(f,2.4,'catb.step','catb.stand'):f>=3.3?'catb.proud':f>=2.3?'cat.booted':f>=1.3?'cat.boots':f>=.2?'cat.ask':m(c,.2,2)?'cat.ask':0;
  A.item('cat',{id:pose,dx:m(f,4.2,5.9)?Math.sin((f-4.2)/1.7*6.2832)*46:0,dy:-hopA(c,.2,1.2,2,26)-hopA(f,4.2,5.9,4,18)});
  pow(A,985,940,f,1.3);pow(A,985,850,f,2.3);pow(A,940,900,f,3.3);
  word(A,'你要靴子做什麼？',1180,620,Math.max(hump(.2,.5,1.8,2.2,f),hump(.3,.5,1.7,2,x)),38,...blue);word(A,'包在我身上！',985,720,hump(4.4,4.7,6.4,7,f),52,...gold);
  word(A,'給我靴子和袋子！',985,720,hump(.3,.5,1.7,2,c),42,...gold);}},
// 3 袋子裡有客人
{bg:'bg.3',FT:7,sk:sk(1150,1004,.8),
 st:{puss:{img:'puss.lie',x:758,y:982,s:.56,ts:1.1,T:2.4,go:()=>{lst([.4],'squeak');}},
  bag:{img:'bag.lie',x:975,y:980,s:.74,T:2.2,go:()=>{lst([.3,1],'blow');}},
  veg:{img:'veg',x:1090,y:994,s:.62,ts:1.3,T:2.2,go:()=>{lst([.3,.6,.9],'wood',520);}},
  rab:{img:'rab',x:1220,y:984,s:.64,ts:1.15,T:2.4,go:()=>{lst([.3,1],'hop');hi(.4,800);}}},
 fgo:()=>{lst([.5,1.1,1.7],'hop');lst([2.6,3,3.4],'yum');lst([3.9],'heave');lst([4.6],'pop');hi(5,720);lst([6.2],'win');},
 draw(A){const x=A.e('puss'),g=A.e('bag'),v=A.e('veg'),r=A.e('rab'),f=A.f,done=f>=4.6;
  cloud(A,'c1',760,180,.45);bfly(A,'bf',900,500,.9);A.sc('mo','mole',1318,938,.9,{id2:'mole.b',hop:10,fx:'squeak'});bird(A,'bd',1150,380,.55);A.seek();
  A.item('puss',{id:done?'puss.rope2':f>=3.8?'puss.rope':m(x,.2,2)?alt(x,1.6,'puss.lie2','puss.lie'):m(f,2.4,3.8)?'puss.lie2':0,dx:f>=3.8?26:0});
  if(!done){A.item('bag',{id:m(g,.2,2)?alt(g,2.6,'bag.lie2','bag.lie'):m(f,1.6,2.4)?'bag.lie2':0,r:wig(f,3,3.8,3,16)});
   const k=ss(2.4,3.2,f);A.item('veg',{id:m(v,.2,1.8)?alt(v,5,'veg.w','veg'):0,dx:-60*k,k:1-.45*k});
   const h=ss(.4,2.4,f),sm=ss(2.4,3.4,f);A.item('rab',{id:m(r,.2,1.9)?alt(r,2.4,'rab.up','rab.hop'):m(f,.4,2.4)?alt(f,3,'rab.hop','rab'):m(f,2.4,3.6)?'rab.eat':0,dx:(1070-1220)*h-60*sm,dy:-hopA(r,.2,1.6,2,40)-hopA(f,.4,2.4,3,54)-18*sm,k:Math.max(.001,1-.99*ss(2.9,3.8,f))});}
  else{A.item('bag',{id:'rabbag',r:wig(f,4.6,6,5,14)});A.item('veg',{k:.001});A.item('rab',{k:.001});}
  puff(A,975,900,f,4.5,.8);
  word(A,'噓！',800,830,hump(.3,.5,1.4,1.8,x),42,...sage);word(A,'好香喔！',1150,780,hump(.5,.8,2,2.3,f),42,...gold);word(A,'喀滋喀滋！',985,760,hump(2.6,2.9,3.6,3.9,f),42,...blue);word(A,'抓到啦！',900,700,hump(4.8,5.1,6.4,7,f),56,...gold);}},
// 4 送禮給國王
{bg:'bg.4',FT:7,sk:sk(1134,1002,.8),
 st:{kg:{img:'kg.stand',x:1010,y:872,s:.56,T:2.4,go:()=>{hi(.3,200);}},
  puss:{img:'puss.stand',x:762,y:992,s:.55,ts:1.2,T:2.4,go:()=>{hi(.3,720);}},
  rabbag:{img:'rabbag',x:915,y:998,s:.6,ts:1.2,T:2.4,go:()=>{lst([.5],'pop');lst([1.5],'blip');}},
  guard:{img:'gd.stand',x:1240,y:990,s:.56,ts:1.15,T:2.4,go:()=>{hi(.3,300);lst([.5],'note',523);lst([.8],'note',659);}}},
 fgo:()=>{hi(.4,720);lst([2],'pop');lst([2.4,3],'hop');lst([3.8,4.2,4.6],'wood',420);hi(3.6,230);lst([5],'bell');lst([6.2],'win');},
 draw(A){const k=A.e('kg'),x=A.e('puss'),r=A.e('rabbag'),g=A.e('guard'),f=A.f,out=f>=2;
  A.sc('l1','lant',846,96,.85,{id2:'lant.b',swing:12,fx:'bell'});A.sc('l2','lant',1154,96,.85,{id2:'lant.b',swing:12,fx:'bell'});A.sc('bd','bird',820,404,.55,{id2:'bird.b',hop:24,fx:'tweet'});A.seek();
  A.item('kg',{id:m(k,.2,2)?alt(k,1.8,'kg.beard','kg.stand'):m(f,2,3.4)?'kg.wow':f>=3.4?alt(f,3,'kg.clap','kg.clap2'):0,dy:-hopA(f,3.6,5.2,3,10)});
  A.item('puss',{id:m(x,.2,1.9)?'puss.bow':m(f,.2,2.2)?'puss.bow':f>=5?'puss.joy':f>=2.2?'puss.pointup':0});
  A.item('guard',{id:m(g,.2,1.9)||m(f,4.4,6.2)?alt(Math.max(g,f),2.6,'gd.wave','gd.wave2'):0});
  A.item('rabbag',{id:out?'bag.open':m(f,1,2)?'rabbag.up':m(r,.2,2)?alt(r,1.6,'rabbag.up','rabbag.in'):0,r:wig(f,.4,1.2,5,16)+wig(r,.2,1,4,14)});
  if(out){const q=ss(2,3.2,f);A.put(f<3.3?'rab.hop':alt(f,1.4,'rab','rab.up'),lerp(915,1085,q),lerp(905,930,q)-Math.sin(q*Math.PI)*150-hopA(f,3.4,5,3,22),lerp(.3,.55,ss(2,2.5,f)));}
  hearts(A,1070,800,f,3.6,5.8);
  word(A,'卡拉巴侯爵送您的！',862,640,Math.max(hump(.3,.6,1.8,2.2,f),0),42,...gold);word(A,'好可愛的小兔子！',1050,540,hump(3.6,3.9,5.4,5.9,f),46,...blue);
  word(A,'國王您好！',790,700,hump(.3,.5,1.5,1.9,x),40,...gold);word(A,'有客人到！',1210,620,hump(.3,.5,1.5,1.9,g),38,...sage);word(A,'誰送我禮物呀？',1000,520,hump(.3,.5,1.6,2,k),40,...blue);}},
// 5 禮物送不停
{bg:'bg.5',FT:7.4,sk:sk(1316,1002,.8),
 st:{puss:{img:'puss.rope',x:742,y:990,s:.54,ts:1.15,T:2.4,go:()=>{lst([.4],'squeak');lst([.4,.9],'hop');}},
  bag:{img:'bag.grain',x:926,y:988,s:.68,ts:1.35,T:2.2,go:()=>{lst([.3,1],'blow');}},
  pt1:{img:'pt1',x:1068,y:986,s:.7,ts:1.25,T:2.4,go:()=>{lst([.3],'hey',600);lst([.8,1.3],'wood',600);}},
  pt2:{img:'pt2',x:1204,y:990,s:.7,ts:1.25,T:2.4,go:()=>{lst([.3],'tweet');lst([.6,1.1],'hop');}},
  coin:{img:'coin',x:838,y:1002,s:.72,ts:1.9,T:2.2,go:()=>{lst([.3],'bell');lst([1.1],'note',880);}}},
 fgo:()=>{lst([.4,.9,1.4],'hop');lst([2.2],'pop');hi(2.6,720);[3.2,3.6,4,4.4].forEach(t=>later(t,()=>play('wood',300)));lst([5.3,5.6,5.9],'bell');lst([6.6],'win');},
 draw(A){const x=A.e('puss'),g=A.e('bag'),a=A.e('pt1'),b=A.e('pt2'),c=A.e('coin'),f=A.f,carry=m(f,2.4,5.2);
  cloud(A,'c1',880,160,.5);A.sc('sc','scare',686,760,.95,{id2:'scare.b',hop:14,fx:'wood'});bird(A,'bd',1150,440,.6);A.seek();
  A.item('coin',{id:m(c,.2,1.8)?['coin.s','coin.n','coin.s','coin'][Math.floor(c*7)%4]:0,dy:-hopA(c,.2,1.6,2,40)-hopA(f,5.3,6.6,3,24)});
  // 兩隻鳥走進袋子
  const into=(id,e,t,poses)=>{const q=A.q(id),k=ss(t,t+1.1,f);A.item(id,{id:m(e,.2,1.9)?alt(e,2.8,poses[0],poses[1]):m(f,t,t+1.1)?alt(f,4,id+'.flap',id):0,dx:(926-q.x)*k,dy:-110*k-hopA(f,t,t+1.1,2,46)-hopA(e,.2,1.6,2,18),k:Math.max(.001,1-.99*ss(t+.8,t+1.15,f))});};
  const away=ss(2.6,3.8,f)-ss(4.2,5.2,f);
  A.item('bag',{id:f>=5.2?'bag.open':f>=2?'bag.birds':f>=1.2?'bag.a':m(g,.2,2)?alt(g,2.4,'bag.grain2','bag.grain'):0,dx:260*away,dy:-190*away-hopA(f,2.6,5.2,6,16),k:1-.55*away,r:wig(f,1.9,2.4,4,16)});
  into('pt1',a,.3,['pt1.peck','pt1']);into('pt2',b,.9,['pt2.flap','pt2']);
  A.item('puss',{id:carry?alt(f,3,'puss.hold','puss.stand'):f>=5.2?'puss.joy':m(x,.2,1.9)?'puss.peek':m(f,.2,2.4)?alt(f,.9,'puss.rope','puss.rope2'):0,dx:370*away,dy:-190*away-hopA(x,.2,1.6,3,20)-hopA(f,2.6,5.2,6,20),k:1-.5*away});
  if(f>=5.2){for(let i=0;i<3;i++){const k=ss(5.2+i*.25,5.9+i*.25,f);if(k>0)A.put('coin',[668,1010,1110][i],lerp(700,1000,k)-Math.sin(k*Math.PI*2)*30*(1-k),.5);}sparks(A,860,900,f,5.3,6.8,100,'spark.y');}
  word(A,'咕咕！啾啾！',1130,800,hump(.3,.6,1.4,1.7,f),40,...blue);word(A,'送去給國王！',820,620,hump(2.3,2.6,3.6,4,f),46,...gold);word(A,'叮叮！',860,780,hump(5.3,5.6,6.6,7.2,f),54,...gold);
  word(A,'咕咕！',1060,840,hump(.3,.5,1.4,1.8,a),36,...sage);word(A,'啾啾！',1210,840,hump(.3,.5,1.4,1.8,b),36,...sage);}},
// 6 快去河裡洗澡
{bg:'bg.6',FT:6.8,sk:sk(806,1004,.75),
 st:{bo:{img:'bath',x:764,y:880,s:.74,T:2.4,go:()=>{lst([.3,.8,1.3],'water');}},
  puss:{img:'puss.pointL',x:1276,y:988,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,720);},after:moved(1228,992,.54)},
  old:{img:'old',x:938,y:992,s:.66,T:2.2,go:()=>{lst([.3,.9],'blow');},after:moved(1108,972,.66)},
  rock:{img:'rock',x:1096,y:996,s:.68,T:2.2,go:()=>{lst([.3,.7],'wood',150);}}},
 fgo:()=>{lst([.5,1.1],'water');hi(1,520);lst([1.8,2.4,3],'heave');lst([3.8],'pop');hi(4.6,720);lst([4.9,5.4],'water');lst([6],'win');},
 draw(A){const x=A.e('bo'),c=A.e('puss'),o=A.e('old'),r=A.e('rock'),f=A.f;
  cloud(A,'c1',830,170,.5);A.sc('fi','fish',938,842,.8,{id2:'fish.b',hop:34,fx:'water'});A.sc('df','dfly',1150,640,1,{id2:'dfly.b',hop:40,fx:'blip'});A.put('ripple',1130+Math.sin(A.t)*20,800,.8);A.seek();
  A.item('bo',{id:m(x,.2,2)||m(f,4.8,6.2)?alt(Math.max(x,f),2.8,'bath.splash','bath.splash2'):f>=6.2?'bath.wave':0,dy:Math.sin(A.t*1.6)*3});
  const k=ss(1.8,3.4,f);
  A.item('old',{id:m(o,.2,2)?alt(o,3.4,'old.w','old'):0,dx:170*k,dy:-20*k});
  A.item('rock',{r:wig(r,.2,1.2,6,14)});
  A.item('puss',{id:m(c,.2,1.9)?alt(c,2,'puss.pointL','puss.waveL'):m(f,.2,1.4)?'puss.pointL':m(f,1.6,3.6)?alt(f,3,'puss.hold','puss.stand'):f>=4.4?'puss.thumb':0,dx:-48*ss(1.3,2.2,f),dy:-hopA(f,1.6,3.4,5,12)-hopA(c,.2,1.2,2,22)});
  puff(A,1110,900,f,3.5,.6);
  word(A,'快下水，聽我的！',1170,760,Math.max(hump(.2,.4,1.4,1.8,f),hump(.3,.5,1.5,1.9,c)),40,...gold);word(A,'藏好囉！',1120,780,hump(4,4.3,6,6.6,f),50,...gold);word(A,'好涼好舒服！',780,610,hump(.3,.5,1.7,2.1,x),40,...blue);}},
// 7 快來人呀
{bg:'bg.7',FT:7.4,sk:sk(1150,1004,.75),
 st:{coach:{img:'coach',x:1210,y:906,s:.54,ts:1.1,T:2.6,go:()=>{lst([.3,.55,.8,1.05,1.3,1.55],'wood',240);}},
  puss:{img:'puss.stand',x:1002,y:998,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,760);}},
  bo:{img:'bath',x:740,y:982,s:.6,T:2.4,go:()=>{lst([.3],'water');hi(.6,520);},after:moved(846,988,.6)},
  guard:{img:'gd.ready',x:906,y:988,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,300);},after:moved(928,988,.54)}},
 fgo:()=>{hi(.2,760);hi(.9,760);lst([1.6,1.85,2.1],'wood',240);hi(2.4,230);lst([3.4],'heave');lst([4.4],'water');lst([4.6],'pop');hi(5.4,520);lst([6.6],'win');},
 draw(A){const h=A.e('coach'),x=A.e('puss'),b=A.e('bo'),g=A.e('guard'),f=A.f;
  cloud(A,'c1',860,170,.5);A.sc('at','atree',676,792,.86,{id2:'atree.b',swing:5,fx:'wood'});bird(A,'bd',950,440,.6);A.seek();
  const roll=m(h,.2,2.2)||m(f,1.4,2.6);
  A.item('coach',{id:roll?alt(Math.max(h,f),5,'coach.a','coach.b'):m(f,2.4,5)?'coach.say':0,dx:-20*ss(1.4,2.6,f),dy:roll?-Math.abs(Math.sin(Math.max(h,f)*16))*4:0});
  A.item('puss',{id:m(x,.2,1.9)||m(f,.1,2.4)?'puss.shout':f>=5.4?'puss.thumb':f>=2.4?'puss.pointL':0,dy:-hopA(x,.2,1.4,3,18)-hopA(f,.2,2,4,20)});
  if(f<4.4)A.item('bo',{id:m(b,.2,2)?alt(b,2.6,'bath.wave','bath.wave2'):m(f,.2,4.4)?alt(f,2,'bath.wow','bath.wave'):0,dx:46*ss(3.4,4.4,f),dy:Math.sin(A.t*1.6)*3});
  else A.item('bo',{id:'bo.wrap',dx:106,dy:6,k:1});
  A.item('guard',{id:m(g,.2,1.9)?'gd.reach':m(f,2.8,4.6)?'gd.reach':f>=4.8?'gd.joy':0,dx:22*ss(2.6,3.2,f)});
  puff(A,800,900,f,4.3,1);
  word(A,'快來人呀！侯爵掉進河裡了！',950,560,hump(.2,.4,2,2.3,f),44,...blue);word(A,'快去幫忙！',1180,650,hump(2.4,2.7,3.8,4.2,f),46,...gold);word(A,'沒事了，好溫暖！',850,640,hump(5,5.3,6.8,7.4,f),44,...gold);
  word(A,'快來人呀！',1040,720,hump(.3,.5,1.5,1.9,x),42,...blue);word(A,'我的衣服不見了！',790,700,hump(.3,.5,1.6,2,b),36,...sage);}},
// 8 漂亮的新衣服
{bg:'bg.8',FT:7,sk:sk(872,1006,.75),
 st:{mq:{img:'mq.stand',x:954,y:990,s:.64,T:2.4,go:()=>{hi(.3,520);lst([.5],'bell');}},
  kg:{img:'kg.stand',x:758,y:988,s:.52,ts:1.15,T:2.4,go:()=>{hi(.3,200);}},
  pr:{img:'pr.stand',x:1150,y:990,s:.54,ts:1.15,T:2.4,go:()=>{hi(.3,430);}},
  puss:{img:'puss.stand',x:1284,y:1000,s:.5,ts:1.25,T:2.4,go:()=>{hi(.3,720);lst([.7],'pop');}}},
 fgo:()=>{hi(.3,520);lst([1.4],'bell');hi(2.2,430);hi(3.2,200);[3.8,4.1,4.4,4.7,5].forEach(t=>later(t,()=>play('wood',240)));lst([6.2],'win');},
 draw(A){const x=A.e('mq'),k=A.e('kg'),p=A.e('pr'),c=A.e('puss'),f=A.f;
  A.sc('bs','blossom',716,560,.9,{id2:'blossom.b',swing:14,fx:'blip'});bird(A,'bd',1180,430,.6);
  if(f>=3.4){const q=ss(3.4,5.2,f),roll=m(f,3.4,5.2);A.put(roll?alt(f,5,'coach.a','coach.b'):'coach',lerp(1900,1180,q),790,.46);}
  A.seek();
  A.item('kg',{id:m(k,.2,2)?alt(k,1.8,'kg.ask','kg.ask2'):m(f,3,5.2)?alt(f,1.6,'kg.ask','kg.ask2'):f>=5.2?'kg.clap':0});
  A.item('mq',{id:m(x,.2,2)?alt(x,1.6,'mq.open','mq.bow'):m(f,.3,1.8)?'mq.bow':m(f,1.8,3.4)?'mq.hold':f>=3.4?'mq.joy':0,dy:-hopA(x,.2,.9,1,20)});
  A.item('pr',{id:m(p,.2,2)?'pr.curtsy':m(f,1.2,2.8)?'pr.curtsy':f>=2.8?alt(f,1.6,'pr.wave','pr.stand'):0});
  A.item('puss',{id:m(c,.2,2)||m(f,.3,3)?'puss.thumb':f>=3?alt(f,2,'puss.wave','puss.wave2'):0,dy:-hopA(c,.2,1,2,18)-hopA(f,5.2,6.4,2,24)});
  hearts(A,1060,790,f,1.6,4.6);fallP(A,f,.4,6.6,'petal',[690,790,880,1040,1110,1230,1320],300,960);
  word(A,'我穿新衣服啦！',960,640,hump(.2,.5,1.6,1.9,f),42,...gold);word(A,'侯爵，請上車！',800,590,Math.max(hump(3.2,3.5,5.4,5.8,f),hump(.3,.5,1.6,2,k)),44,...blue);
  word(A,'你好！',1150,660,hump(.3,.5,1.5,1.9,p),40,...sage);word(A,'太好了！',1270,780,hump(.3,.5,1.5,1.9,c),38,...gold);}},
// 9 這是誰的田
{bg:'bg.9',FT:7.6,sk:sk(876,1004,.75),
 st:{puss:{img:'puss.hips',x:1000,y:996,s:.55,ts:1.2,T:2.4,go:()=>{hi(.3,720);}},
  mw:{img:'mw.stand',x:756,y:986,s:.55,ts:1.2,T:2.4,go:()=>{hi(.3,250);lst([.7,1.3],'wood',200);}},
  rp:{img:'rp.stand',x:1232,y:990,s:.55,ts:1.2,T:2.4,go:()=>{hi(.3,520);lst([.6],'blow');}},
  coach:{img:'coach',x:1014,y:752,s:.44,ts:1.2,T:2.6,go:()=>{lst([.3,.55,.8,1.05,1.3,1.55],'wood',240);}}},
 fgo:()=>{lst([.3,.55,.8,1.05],'wood',240);hi(1.5,230);[3.4,3.7,4,4.3].forEach((t,i)=>later(t,()=>play('note',[392,440,494,587][i])));hi(3.4,260);hi(3.4,520);lst([5.6],'bell');lst([6.8],'win');},
 draw(A){const x=A.e('puss'),a=A.e('mw'),b=A.e('rp'),h=A.e('coach'),f=A.f;
  cloud(A,'c1',760,190,.5);A.sc('wm','wm',756,628,.95,{id2:'wm.b',swing:6,fx:'blow'});A.sc('lb','lamb',1236,686,.9,{id2:'lamb.b',hop:26,fx:'hey'});bird(A,'bd',1100,350,.55);A.seek();
  const roll=m(h,.2,2.2)||m(f,.2,1.4);
  A.item('coach',{id:roll?alt(Math.max(h,f),5,'coach.a','coach.b'):m(f,1.4,3.2)?'coach.say':0,dy:14*ss(.2,1.4,f)-(roll?Math.abs(Math.sin(Math.max(h,f)*16))*4:0)});
  A.item('mw',{id:m(a,.2,2)?alt(a,2.4,'mw.rake','mw.hi'):m(f,3.2,5.6)?'mw.shout':f>=5.6?'mw.hi':0,dy:-hopA(f,3.4,5,4,16)});
  A.item('rp',{id:m(b,.2,2)?alt(b,2,'rp.up','rp.hi'):m(f,3.2,5.6)?'rp.shout':f>=5.6?'rp.up':0,dy:-hopA(f,3.4,5,4,16)});
  A.item('puss',{id:m(x,.2,2)||m(f,.2,1.4)?alt(Math.max(x,f),2,'puss.point','puss.hips'):m(f,1.4,3.2)?'puss.pointup':f>=5.6?'puss.joy':f>=3.2?'puss.wave':0,dy:-hopA(f,5.8,7,2,24)});
  word(A,'這是誰的田呀？',1000,520,hump(1.5,1.8,3,3.3,f),50,...blue);word(A,'卡拉巴侯爵的！',1000,630,hump(3.3,3.55,6,6.5,f),66,...gold);
  word(A,'要說侯爵的喔！',1000,740,hump(.3,.5,1.6,2,x),40,...gold);word(A,'記住了！',780,650,hump(.3,.5,1.5,1.9,a),40,...sage);word(A,'包在我身上！',1200,650,hump(.3,.5,1.5,1.9,b),40,...sage);}},
// 10 大怪物變獅子
{bg:'bg.10',FT:7.6,dark:1,sk:sk(876,1006,.75),
 st:{og:{img:'og.stand',x:1000,y:988,s:.64,T:2.4,go:()=>{hi(.3,160);lst([1],'dong');}},
  puss:{img:'puss.think',x:762,y:994,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,720);},after:moved(1250,734,.54)},
  cab:{img:'cab',x:1248,y:984,s:.62,T:2.4,go:()=>{lst([.3],'creak');lst([1.6],'wood',200);}},
  lamp:{img:'lamp',x:1128,y:996,s:.6,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'puff');}}},
 fgo:()=>{hi(.3,160);lst([1.4],'pop');lst([2],'tummy',1);lst([2.1],'dong');hi(2.5,800);lst([3],'heave');lst([3.6,3.9,4.2],'squeak');lst([5.4],'pop');hi(6,180);lst([6.8],'win');},
 draw(A){const o=A.e('og'),x=A.e('puss'),b=A.e('cab'),l=A.e('lamp'),f=A.f,lion=m(f,1.5,5.5);
  A.sc('ch','chand',1000,80,1,{id2:'chand.b',swing:5,fx:'bell'});A.sc('fl','flame',780,776,.85,{id2:'flame.b',hop:8,fx:'puff'});A.seek();
  A.item('cab',{id:m(b,.2,1.8)||m(f,2.8,3.4)?'cab.open':0,r:wig(f,3.3,4.6,2.2,24)});
  A.item('lamp',{id:m(l,.2,2)?alt(l,4,'lamp.a','lamp.b'):lion?alt(f,5,'lamp.a','lamp.b'):0});
  A.item('og',{id:m(o,.2,2)?alt(o,1.6,'og.up','og.proud'):m(f,.3,1.5)?'og.up':f>=5.5?'og.laugh':0,k:lion?.001:1,dy:-hopA(o,.2,1,1,18)});
  if(lion)A.put(m(f,2,3.2)||m(f,4.2,4.9)?'lion.roar':'lion',1000,992,.62*(.7+.3*ss(1.5,1.9,f))*(1+.03*Math.sin(f*30)*hump(2,2.2,3,3.2,f)));
  const up=ss(2.5,3.2,f);
  A.item('puss',{id:f>=5.6?'puss.thumb':f>=4.2?'puss.cling':f>=3.3?alt(f,3,'puss.slip','puss.cling'):f>=2.2?'puss.cling':m(x,.2,2)?alt(x,1.6,'puss.think','puss.no'):m(f,.2,1.5)?'puss.think':0,dx:(1250-762)*up+(m(f,3.3,4.2)?Math.sin(f*16)*14:0),dy:(734-994)*up-Math.sin(up*Math.PI)*130-hopA(x,.2,1.2,2,20)});
  puff(A,1000,850,f,1.4,1.7);puff(A,1000,860,f,5.3,1.7);
  word(A,'看我的！',1000,540,hump(.3,.5,1.2,1.5,f),48,...gold);word(A,'吼嗚！',1000,600,hump(2,2.2,3.1,3.4,f),70,...blue);word(A,'哎呀呀！好滑！',1140,480,hump(3.4,3.7,4.6,5,f),44,...gold);word(A,'哈哈！厲害吧？',1000,520,hump(5.8,6.1,7,7.5,f),46,...sage);
  word(A,'我最會變身！',1000,520,hump(.3,.5,1.6,2,o),44,...gold);word(A,'真的嗎？',780,720,hump(.3,.5,1.5,1.9,x),40,...sage);}},
// 11 變成小老鼠
{bg:'bg.11',FT:8.2,sk:sk(884,1006,.75),
 st:{og:{img:'og.stand',x:986,y:988,s:.64,T:2.4,go:()=>{lst([.3,.6,.9],'laugh');}},
  puss:{img:'puss.stand',x:762,y:994,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,720);}},
  bag:{img:'bag',x:1148,y:996,s:.62,ts:1.25,T:2.4,go:()=>{lst([.3,1.1],'blow');}},
  chz:{img:'chz',x:1270,y:998,s:.6,ts:1.15,T:2.4,go:()=>{lst([.3],'hop');lst([1],'wood',260);}}},
 fgo:()=>{lst([.3,.6,.9],'laugh');lst([1.7],'pop');lst([2.2,2.5],'squeak');lst([2.9],'heave');lst([3.8],'pop');lst([4,4.4],'squeak');[5,5.4,5.8,6.2].forEach(t=>later(t,()=>play('wood',300)));hi(7,720);lst([7.4],'win');},
 draw(A){const o=A.e('og'),x=A.e('puss'),g=A.e('bag'),z=A.e('chz'),f=A.f;
  A.sc('pn','pan',690,120,1,{id2:'pan.b',swing:16,fx:'clank'});bird(A,'bd',1048,430,.6);A.sc('pn2','pan',1310,120,.85,{id2:'pan.b',swing:16,fx:'clank'});A.seek();
  A.item('chz',{id:m(z,.2,2)?alt(z,2.4,'chz.a','chz.b'):0});
  const small=f>=1.8;
  A.item('og',{id:m(o,.2,2)?alt(o,3,'og.laugh','og.laugh2'):m(f,.2,1.8)?alt(f,3,'og.laugh','og.laugh2'):0,k:small?.001:1});
  if(small&&f<3.8){const q=ss(2.2,3,f);A.put(f<2.9?alt(f,3,'mm','mm.up'):'mm.up',lerp(986,1090,q),lerp(988,990,q)-hopA(f,1.9,3,3,30),.95);}
  const inbag=f>=3.8&&f<7.4,go=ss(4.6,5.6,f),back=ss(6.2,7.2,f),away=go-back;
  if(!inbag)A.item('bag',{id:m(g,.2,2)?alt(g,2.2,'bag.open','bag.shut'):m(f,2.6,3.8)?'bag.open':f>=7.4?'bag.open':0});else A.item('bag',{k:.001});
  const jump=ss(2.8,3.7,f),home=ss(3.9,4.6,f),px=(1070-762)*jump*(1-home);
  A.item('puss',{id:m(x,.2,2)?alt(x,3,'puss.no','puss.no2'):m(f,.2,1.6)?alt(f,2,'puss.no','puss.no2'):m(f,2.8,3.7)?'puss.pounce':inbag?alt(f,3,'puss.carry','puss.carry2'):f>=7.4?'puss.joy':0,
   dx:px-330*away,dy:-Math.sin(jump*Math.PI)*170*(1-home)-hopA(x,.2,1.2,2,22)-hopA(f,4.6,7.2,8,18),k:1-.42*away});
  puff(A,986,860,f,1.6,1.7);pow(A,1090,900,f,3.6);
  sparks(A,762-330*away,850,f,5.4,6.4,80);
  word(A,'小老鼠？太簡單了！',986,540,hump(.2,.4,1.4,1.7,f),44,...gold);word(A,'吱吱！',1060,860,hump(2.2,2.4,3,3.2,f),40,...sage);word(A,'抓到了！',950,640,hump(3.9,4.2,5,5.4,f),54,...gold);word(A,'送到很遠的森林！',860,620,hump(5.3,5.6,6.8,7.2,f),46,...blue);
  word(A,'哈哈哈！',990,540,hump(.3,.5,1.6,2,o),44,...gold);word(A,'你一定變不小。',790,720,hump(.3,.5,1.6,2,x),38,...sage);}},
// 12 城堡的主人
{bg:'bg.12',FT:7.8,sk:sk(848,1006,.75),
 st:{mq:{img:'mq.stand',x:936,y:990,s:.62,T:2.4,go:()=>{hi(.3,520);}},
  pr:{img:'pr.stand',x:1076,y:990,s:.54,ts:1.15,T:2.4,go:()=>{hi(.3,430);lst([.5],'bell');}},
  kg:{img:'kg.stand',x:1196,y:988,s:.52,ts:1.15,T:2.4,go:()=>{hi(.3,200);lst([.6,.9,1.2],'wood',380);}},
  puss:{img:'puss.stand',x:756,y:996,s:.54,ts:1.2,T:2.4,go:()=>{hi(.3,720);}},
  cake:{img:'cake',x:1296,y:1002,s:.6,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'bell');}}},
 fgo:()=>{lst([.3,1,1.7],'dong');hi(1,520);hi(2,200);[3,3.3,3.6,3.9,4.2,4.5].forEach((t,i)=>later(t,()=>play('note',523+[0,131,262,131,262,524][i])));lst([5.6],'squeak');lst([7],'win');},
 draw(A){const x=A.e('mq'),p=A.e('pr'),k=A.e('kg'),c=A.e('puss'),w=A.e('cake'),f=A.f,dance=m(f,2.4,6.8);
  A.sc('bl','bell',1000,372,.7,{swing:30,fx:'dong'});A.sc('b1','bunt',800,200,.85,{id2:'bunt.b',hop:14,fx:'blow'});A.sc('b2','bunt',1200,200,.85,{id2:'bunt.b',hop:14,fx:'blow'});A.seek();
  A.item('cake',{id:m(w,.2,1.9)?alt(w,4,'cake.lit','cake'):f>=1?'cake.lit':0});
  A.item('kg',{id:m(k,.2,2)?alt(k,3,'kg.clap','kg.clap2'):m(f,1.8,3)?'kg.say':f>=3?alt(f,2.4,'kg.clap','kg.clap2'):0});
  A.item('mq',{id:m(x,.2,2)?'mq.open':m(f,.2,2.4)?'mq.open':dance?alt(f,1.8,'mq.joy','mq.bow'):f>=6.8?'mq.joy':0,dy:-hopA(f,2.6,6.6,6,20)});
  A.item('pr',{id:m(p,.2,2)?alt(p,2.4,'pr.spin','pr.curtsy'):dance?alt(f,1.8,'pr.spin','pr.joy'):f>=6.8?'pr.joy':0,dy:-hopA(f,2.8,6.4,5,18)});
  const play_=ss(5,5.8,f);
  A.item('puss',{id:m(c,.2,2)?'puss.bow':m(f,.2,2)?'puss.bow':f>=5.4?'puss.play':f>=2?alt(f,2,'puss.wave','puss.wave2'):0,dy:-hopA(f,2,5,6,16)});
  if(f>=5){const q=ss(5,6,f);A.put('ms',lerp(660,842,q),1000-hopA(f,5,7.6,6,40),1.1,f<7.6?q*360:0);}
  fallP(A,f,.3,7.2,'petal',[660,760,860,960,1060,1160,1260,1340],250,960);fallP(A,f,.8,7.6,'petal.w',[710,810,910,1010,1110,1210,1300],240,950);
  hearts(A,1005,760,f,2.4,6.4);
  word(A,'你當我的女婿好嗎？',1080,560,hump(1.6,1.9,3.2,3.6,f),44,...blue);word(A,'恭喜恭喜！',1000,520,hump(3.8,4.1,5.6,6,f),56,...gold);word(A,'貓大人追著玩！',820,700,hump(5.8,6.1,7.2,7.8,f),42,...gold);
  word(A,'歡迎光臨！',936,660,hump(.3,.5,1.5,1.9,x),40,...gold);word(A,'好美呀！',1080,660,hump(.3,.5,1.5,1.9,p),38,...sage);}},
]});}

START();
