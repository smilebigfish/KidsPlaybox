// 《狐狸和鶴》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 fc.js、pr.js、bg.js
// 規矩：角色不轉零件，換整張姿勢；演完回到演之前的樣子
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*46,y-k*180,.7+k*.4));}};
const steam=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('steam',x+(i-1)*34+Math.sin(k*6+i)*8,y-k*60,.55+k*.4));}};
const fallP=(A,t,a,b,id,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-i*.14)/(b-a-1));if(k<=0||k>=1)return;fade(A,hump(0,.1,.8,1,k),()=>A.put(id,x+Math.sin(k*8+i)*36,lerp(y0,y1,k),1.1,Math.sin(k*7+i*2)*60));});};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const hi=(t,f)=>lst([t,t+.2],'hey',f),yip=t=>hi(t,620),krr=t=>hi(t,330),pk=(t)=>lst([t],'wood',520);
const M={img:'bug',hap:'bug.h'};
// 雲、鳥這些點了會動的
const cloud=(A,n,x,y,s=.5)=>A.sc(n,'cl',x+Math.sin(A.t*.1+x)*16,y,s,{id2:'cl.b',hop:20,fx:['puff']});
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{hop:40,fx:['tweet'],id2:'bird.b'});
const star=(A,n,x,y,s=.9)=>A.sc(n,'spark',x,y,s,{hop:20,fx:['bell']});
const fly_=(A,n,x,y,s=.7)=>A.sc(n,'bf',x,y+Math.sin(A.t*2+x)*6,s,{id2:'bf2',hop:40,fx:['blip']});
const sk=(x,y,s=.9)=>({...M,x,y,s});
// 貼紙的姿勢看旁邊貼了沒：有盤子才舔、有瓶子才伸嘴
BOOK({side:'#e6dcc4',tray:'#8fb4c9',pages:[
// 1 兩個鄰居
{bg:'bg.1',FT:5.2,sk:sk(1322,998,.75),
 st:{fox:{img:'fo.stand',x:828,y:984,s:.95,T:2.6,go:()=>{yip(.3);yip(1.3);}},
  crane:{img:'he.stand',x:1212,y:986,s:.82,T:2.6,go:()=>{krr(.3);lst([.9,1.5],'puff');}},
  mail:{img:'mb',x:1000,y:992,s:.85,T:2.4,go:()=>{lst([.3],'wood',300);lst([.5],'bell');lst([1.9],'wood',220);}},
  frog:{img:'f.sit',x:952,y:724,s:.52,ts:1.2,T:2.4,go:()=>{lst([.3,.9],'quack');lst([1.4],'hop');}}},
 fgo:()=>{yip(.3);krr(1);lst([1.8],'quack');lst([2.4],'bell');lst([4.4],'win');},
 draw(A){const x=A.e('fox'),h=A.e('crane'),q=A.e('mail'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',860,210,.5);cloud(A,'c2',1180,330,.4);A.sc('wm','blades',1060,561,.62,{swing:40,fx:['creak']});bird(A,'bd',1300,440,.55);A.seek();
  A.item('frog',{id:m(g,.2,2)||m(f,1.6,4)?alt(Math.max(g,f),3,'f.jump','f.sit'):0,dy:-hopA(g,.2,1.8,2,46)-hopA(f,1.6,4,3,50)});
  A.item('fox',{id:m(x,.2,2.3)?alt(x,3,'fo.wave','fo.wave2'):m(f,.2,4)?alt(f,3,'fo.wave','fo.wave2'):f>=4?'fo.glad':0,dy:-hopA(f,1.6,3.4,3,22)});
  A.item('crane',{id:m(h,.2,2.3)?alt(h,3,'he.wave','he.wave2'):m(f,.6,4.4)?alt(f,3,'he.wave2','he.wave'):f>=4.4?'he.happy':0,dy:-hopA(h,.2,1.6,2,18)});
  A.item('mail',{id:m(q,.3,1.9)||m(f,2.4,3.8)?'mb.o':0,dy:-hopA(q,.2,.8,1,14),r:wig(q,1.9,2.3,4,24)});
  word(A,'早安！',800,600,Math.max(hump(.3,.6,1.8,2.3,x),hump(.3,.6,1.8,2.3,f)),46,...gold);
  word(A,'早安呀！',1190,560,Math.max(hump(.3,.6,1.8,2.3,h),hump(1,1.3,2.8,3.3,f)),46,...blue);
  word(A,'呱呱！',960,650,hump(.3,.6,1.6,2,g),40,...sage);
  word(A,'我們是鄰居！',1000,500,hump(2.6,2.9,4.4,5,f),50,...gold);hearts(A,1000,640,f,2.8,5);}},
// 2 香香的湯
{bg:'bg.2',FT:5.8,endAt:2.6,sk:sk(702,652,.75),
 st:{fox:{img:'fo.cook',x:828,y:984,s:.95,T:2.6,go:()=>{lst([.3,.7,1.1,1.5],'water');}},
  pot:{img:'pot.c',x:1200,y:874,s:.9,T:2.6,go:()=>{lst([.3,.6,.9,1.2],'gulu',3);lst([1.9],'clank');}},
  basket:{img:'vg',x:985,y:990,s:.85,T:2.4,go:()=>{lst([.3,.55,.8],'pop');lst([1.7],'wood',300);}},
  dish:{img:'pl',x:1000,y:712,s:.66,ts:1.2,T:2.2,go:()=>{lst([.3,.6],'bell');}}},
 fgo:()=>{lst([.3,.8],'gulu',4);lst([1.6],'blow');lst([2.8,3.1,3.4],'blip');lst([3.6],'hey',520);lst([5],'win');},
 draw(A){const x=A.e('fox'),p=A.e('pot'),q=A.e('basket'),d=A.e('dish'),f=A.f;
  A.sc('sp1','pot.c',724,330,.34,{hop:26,fx:['clank']});bird(A,'bd',950,455,.5);A.sc('ld','pl.e',1276,470,.38,{swing:14,fx:['bell']});A.seek();
  A.item('dish',{id:m(d,.3,1.6)?'pl.r':0,r:wig(d,.2,1.8,7,12),dy:-hopA(d,.2,1,1,20)});
  A.item('pot',{id:(m(p,.3,1.9)||m(f,.1,5))?'pot.u':0,r:wig(p,.2,1.9,3,26)});
  if(A.on('pot')){steam(A,1200,740,p,.3,2.3);steam(A,1200,740,f,.2,4.6);}
  A.item('basket',{id:m(q,.3,1.7)||m(f,.6,1.8)?'vg.p':0,dy:-hopA(q,.2,1.6,3,22)});
  A.item('fox',{id:m(x,.2,2.3)?alt(x,3,'fo.cook2','fo.cook'):m(f,.1,1.2)?alt(f,3,'fo.cook2','fo.cook'):m(f,1.2,3)?'fo.smell':f>=3?'fo.sly':0});
  notes(A,800,620,x,.3,2.4);word(A,'好香喔！',800,590,hump(1.3,1.6,2.7,3,f),46,...gold);
  if(f>0){const k=hump(3,3.5,5.2,5.8,f);fade(A,k,()=>A.put('tk',1010,480,.5+.5*ss(3,3.5,f)));}
  word(A,'嘿嘿嘿！',785,600,hump(3.6,3.9,5.2,5.8,f),46,...blue);word(A,'咕嘟咕嘟！',1190,620,hump(.4,.7,2,2.4,p),42,...blue);}},
// 3 請你來吃飯
{bg:'bg.3',FT:5.8,endAt:2.8,sk:sk(1110,900,.75),
 st:{fox:{img:'fo.invite',x:828,y:984,s:.95,T:2.4,go:()=>{yip(.3);lst([.8,1.3],'page');}},
  crane:{img:'he.stand',x:1212,y:986,s:.82,T:2.6,go:()=>{krr(.3);lst([.6,1,1.4],'hop');}},
  sparrow:{img:'s.sit',x:985,y:752,s:.8,ts:1.2,T:2.4,go:()=>{lst([.3,.6,1.1,1.4],'tweet');}},
  bfly:{img:'bf',x:975,y:560,s:.76,ts:1.15,T:2.8,go:()=>{lst([.3,.8,1.3,1.8],'blip');}}},
 fgo:()=>{lst([.6],'blow');lst([1.6],'bell');krr(2);yip(3.4);lst([5],'win');},
 draw(A){const x=A.e('fox'),h=A.e('crane'),q=A.e('sparrow'),b=A.e('bfly'),f=A.f;
  cloud(A,'c1',870,190,.5);cloud(A,'c2',1220,130,.55);bird(A,'bd1',720,420,.55);bird(A,'bd2',1290,400,.5);A.seek();
  A.item('sparrow',{id:m(q,.2,2)||m(f,2.2,4.6)?alt(Math.max(q,f),4,'s.chirp','s.sit'):0,dy:-hopA(q,.2,1.6,2,40)-hopA(f,2.2,4.4,3,34)});
  const got=f>=1.7;
  A.item('fox',{id:m(x,.2,2.1)?'fo.invite2':m(f,.2,.8)?'fo.invite2':f>=.8?'fo.glad':0,dy:-hopA(x,.2,1.8,3,18)-hopA(f,3,4.6,3,24)});
  A.item('crane',{id:m(h,.2,2.3)?alt(h,3,'he.dance','he.happy'):got?(m(f,2.4,4.6)?alt(f,3,'he.card','he.happy').replace('he.happy','he.card'):'he.card'):0,dy:-hopA(h,.2,2,4,24)-hopA(f,2.2,4.4,4,20)});
  if(m(f,.8,1.7)&&A.on('fox')&&A.on('crane')){const k=ss(.8,1.7,f);A.put('card.fly',lerp(895,1120,k),lerp(850,806,k)-Math.sin(k*Math.PI)*150,.9,k*360);}
  const u=b>0?clamp((b-.2)/2.4):0,v=f>0?clamp((f-1)/4):0;
  A.item('bfly',{id:(m(b,.2,2.6)||m(f,1,5))&&alt(Math.max(b,f),8,0,1)?'bf2':0,dx:Math.sin(u*6.2832)*110+Math.sin(v*6.2832)*90,dy:-Math.sin(u*Math.PI)*90-Math.sin(v*Math.PI)*110});
  word(A,'請來吃飯！',800,590,Math.max(hump(.3,.6,1.8,2.2,x),hump(.2,.4,1.1,1.5,f)),44,...gold);
  word(A,'哇！謝謝你！',1185,560,Math.max(hump(.3,.6,1.8,2.3,h),hump(2,2.3,3.6,4,f)),42,...blue);
  word(A,'啾啾！',985,660,hump(.3,.6,1.6,2,q),38,...sage);word(A,'傍晚見！',990,480,hump(3.8,4.1,5.2,5.8,f),52,...gold);}},
// 4 鶴來作客
{bg:'bg.4',FT:5.8,endAt:2.8,dark:1,sk:sk(700,1000,.75),
 st:{crane:{img:'he.flowers',x:1205,y:986,s:.82,T:2.6,go:()=>{lst([.3,.55,.8],'wood',320);krr(1.3);}},
  fox:{img:'fo.welcome',x:835,y:984,s:.95,T:2.4,go:()=>{yip(.3);yip(1.1);}},
  lamp:{img:'lt',x:700,y:664,s:.86,ts:1.15,T:2.6,go:()=>{lst([.3],'bell');lst([.9],'wood',600);}},
  pots:{img:'fp',x:1000,y:996,s:.85,T:2.4,go:()=>{lst([.3,.7,1.1],'blip');}}},
 fgo:()=>{lst([.3,.55,.8],'wood',260);yip(1.6);lst([2.2],'creak');lst([3],'bell');lst([4.8],'win');},
 draw(A){const h=A.e('crane'),x=A.e('fox'),q=A.e('lamp'),p=A.e('pots'),f=A.f;
  star(A,'s1',830,130);star(A,'s2',1160,160,.8);A.sc('w2','owl',1232,664,.55,{id2:'owl.b',hop:14,fx:['owl']});A.seek();
  if(f>0)fade(A,ss(2.2,3,f)*.8,()=>A.put('glow',1000,710,2.5+Math.sin(f*3)*.08));
  A.item('pots',{id:m(p,.2,2)||m(f,2.6,4.8)?alt(Math.max(p,f),3,'fp.n','fp'):0,dy:-hopA(p,.2,1,1,16)});
  A.item('lamp',{id:m(q,.3,2.2)||f>=2.2?'lt.on':0,r:wig(q,.2,2.4,10,7)+wig(f,2.2,4,6,7)});
  A.item('fox',{id:m(x,.2,2)?alt(x,2.4,'fo.bowIn','fo.welcome'):m(f,1.4,4.8)?alt(f,2,'fo.bowIn','fo.welcome'):f>=4.8?'fo.bowIn':0});
  A.item('crane',{id:m(h,.2,2.2)?alt(h,2.6,'he.flowers2','he.flowers'):m(f,.2,1.4)?alt(f,4,'he.flowers2','he.flowers'):m(f,3,4.6)?alt(f,2.6,'he.flowers2','he.flowers'):0,dx:-34*(f>0?ss(3,4.6,f):0),dy:-hopA(f,3,4.6,3,14)});
  word(A,'叩叩叩！',1160,560,Math.max(hump(.3,.6,1.6,2,h),hump(.2,.4,1.3,1.6,f)),46,...blue);
  word(A,'快請進！',820,590,Math.max(hump(.3,.6,1.6,2,x),hump(1.5,1.8,3.2,3.6,f)),46,...gold);
  word(A,'花兒送給你！',1080,500,hump(3.4,3.7,5,5.6,f),44,...gold);hearts(A,1020,780,f,3.6,5.6);}},
// 5 淺淺的盤子
{bg:'bg.5',FT:5.4,sk:sk(1000,1006,.7),
 st:{dish:{img:'pl',x:1000,y:935,s:.88,T:2.4,go:()=>{lst([.3],'water');lst([.9],'gulu',3);}},
  fox:{img:'fo.serve',x:828,y:984,s:.95,T:2.4,go:()=>{yip(.3);lst([.9,1.4],'wood',500);}},
  crane:{img:'he.stand',x:1212,y:986,s:.82,T:2.4,go:()=>{krr(.3);lst([1.2,1.5],'blip');}},
  candle:{img:'cd',x:1000,y:542,s:.85,ts:1.2,T:2.2,go:()=>{lst([.3,.7,1.1],'puff');}}},
 fgo:()=>{yip(.3);lst([1],'bell');krr(1.6);lst([2.4],'gulu',4);lst([4.6],'win');},
 draw(A){const d=A.e('dish'),x=A.e('fox'),h=A.e('crane'),q=A.e('candle'),f=A.f;
  A.sc('ck','spark',1230,250,.9,{hop:12,fx:['dong']});A.sc('fr','spark',1010,220,.9,{hop:12,fx:['pop']});A.sc('fr2','spark',1010,372,.8,{hop:12,fx:['pop']});bird(A,'bd',790,378,.45);A.seek();
  A.item('candle',{id:m(q,.2,2)?alt(q,5,'cd.b','cd'):m(f,.2,4.6)?alt(f,3,'cd.b','cd'):0,sy:1+.04*arc(.3,1,q)});
  A.item('dish',{id:m(d,.3,1.8)||m(f,2.2,3.6)?'pl.r':0,r:wig(d,.2,1.2,3,26)});
  if(A.on('dish')){steam(A,1000,880,d,.3,2.3);steam(A,1000,880,f,.3,4.8);}
  A.item('fox',{id:m(x,.2,2)?alt(x,2.6,'fo.serve2','fo.serve'):m(f,.2,2)?alt(f,2.6,'fo.serve2','fo.serve'):f>=2?'fo.serve2':0,dy:-hopA(f,1.2,2.4,2,18)});
  A.item('crane',{id:m(h,.2,2.2)?alt(h,2.4,'he.look','he.look2'):m(f,.8,2.4)?'he.look':m(f,2.4,4.4)?alt(f,2,'he.look2','he.look'):f>=4.4?'he.look':0});
  word(A,'開飯囉！',800,590,Math.max(hump(.3,.6,1.6,2,x),hump(.3,.6,1.8,2.2,f)),46,...gold);
  word(A,'看起來好好喝！',1150,560,hump(.3,.6,1.8,2.3,h),40,...blue);word(A,'熱呼呼！',1000,780,hump(.4,.7,1.6,2,d),40,...gold);
  word(A,'盤子好淺喔！',1090,540,hump(2.4,2.7,4.6,5.2,f),44,...blue);}},
// 6 鶴喝不到
{bg:'bg.6',FT:6,endAt:3.4,sk:sk(694,884,.72),
 st:{dish:{img:'pl',x:1000,y:935,s:.88,T:2.2,go:()=>{lst([.3],'water');lst([.8],'blip');}},
  fox:{img:'fo.lap',x:828,y:984,s:.95,T:2.6,go:()=>{lst([.3,.7,1.1,1.5],'dip');yip(1.9);}},
  crane:{img:'he.peck',x:1212,y:986,s:.82,T:2.6,go:()=>{pk(.4);pk(1);pk(1.6);krr(2);}},
  mouse:{img:'mu.peek',x:1000,y:650,s:.85,ts:1.2,T:2.4,go:()=>{lst([.3],'squeak');lst([.9],'squeak');}}},
 fgo:()=>{lst([.3,.6,.9,1.2,1.5,1.8],'dip');pk(.5);pk(1.1);pk(1.7);lst([2.4],'hey',520);lst([3.6],'squeak');lst([5],'win');},
 draw(A){const d=A.e('dish'),x=A.e('fox'),h=A.e('crane'),q=A.e('mouse'),f=A.f;
  A.sc('fi','spark',1000,800,1.3,{hop:26,fx:['puff']});A.sc('w1','spark',725,300,.8,{hop:14,fx:['bell']});A.sc('w2','spark',1275,360,.8,{hop:14,fx:['bell']});A.seek();
  A.item('mouse',{id:m(q,.6,2)||m(f,2.8,5)?'mu.hide':f>=5?'mu.hide':0,dy:-hopA(q,.2,.7,1,22)});
  // 鶴沒有盤子時低頭找；有盤子才啄
  const on=A.on('dish'),licked=f>=2.6;
  A.item('fox',{id:m(x,.2,2.3)?alt(x,3.4,on?'fo.lap2':'fo.look',on?'fo.lap':'fo.glad'):m(f,.2,2.4)?alt(f,3.4,'fo.lap2','fo.lap'):f>=2.4?'fo.glad':on?0:'fo.look'});
  A.item('crane',{id:m(h,.2,2)?alt(h,3.2,'he.peck2','he.peck'):m(h,2,2.45)?'he.sad':m(f,.2,2.2)?alt(f,3.2,'he.peck2','he.peck'):f>=2.2?'he.sad':on?0:'he.look'});
  A.item('dish',{id:m(d,.3,1.6)?'pl.r':m(f,.4,2.6)?'pl.r':licked?'pl.e':0,r:wig(d,.2,1,3,26)});
  word(A,'唏哩呼嚕！',820,620,Math.max(hump(.3,.6,1.8,2.2,x),hump(.3,.6,1.8,2.2,f)),42,...gold);
  word(A,'叩、叩、叩！',1180,620,Math.max(hump(.4,.7,1.8,2.2,h),hump(.5,.8,2,2.3,f)),42,...blue);
  word(A,'喝不到耶！',1000,500,Math.max(hump(.6,.9,1.8,2.2,q),hump(3.6,3.9,5,5.6,f)),40,...sage);
  word(A,'湯不好喝嗎？',830,560,hump(2.6,2.9,3.8,4.2,f),42,...gold);word(A,'我喝不到呀……',1190,600,hump(4.2,4.5,5.4,6,f),42,...blue);}},
// 7 餓著回家
{bg:'bg.7',FT:6,endAt:3,dark:1,sk:sk(696,952,.75),
 st:{crane:{img:'he.sadwalk',x:1030,y:988,s:.82,T:2.6,go:()=>{lst([.3],'tummy');lst([1.3],'tummy',1);}},
  moon:{img:'mn',x:762,y:250,s:.82,T:2.6,go:()=>{lst([.3,.9,1.5],'bell');}},
  fly:{img:'ff',x:775,y:790,s:1.6,ts:1.3,T:2.8,go:()=>{lst([.3,.8,1.3,1.8],'blip');}},
  owl:{img:'owl',x:1226,y:402,s:1.15,ts:1.2,T:2.4,go:()=>{lst([.3],'owl');}}},
 fgo:()=>{lst([.3],'tummy');lst([1.5],'bell');krr(2);lst([3.4],'owl');lst([5],'win');},
 draw(A){const h=A.e('crane'),q=A.e('moon'),y=A.e('fly'),o=A.e('owl'),f=A.f;
  star(A,'s1',930,130);star(A,'s2',1100,290,.7);A.sc('hs','spark',760,520,.7,{hop:8,fx:['bell']});cloud(A,'c1',1120,200,.36);A.seek();
  A.item('moon',{id:m(q,.4,2.2)||m(f,3,5)?'mn.w':0,r:wig(q,.2,2.4,9,5)});
  A.item('owl',{id:m(o,.3,1.8)||m(f,3.4,5.2)?'owl.b':0,dy:-hopA(o,.2,1.4,2,20)});
  A.item('crane',{id:m(h,.2,2.2)?'he.tummy':m(f,.2,1.4)?'he.tummy':m(f,1.4,2)?'he.idea':m(f,2,4.8)?alt(f,2.4,'he.wave','he.wave2'):f>=4.8?'he.welcome':0,dx:wig(h,.3,2,4,30)+wig(f,.3,1.3,4,30)});
  const u=y>0?clamp((y-.2)/2.4):0,v=f>0?clamp((f-1)/4.4):0;
  A.item('fly',{id:(m(y,.2,2.6)||m(f,1,5.4))&&alt(Math.max(y,f),5,0,1)?'ff.2':0,dx:Math.sin(u*6.2832)*80+Math.sin(v*6.2832)*70,dy:-Math.sin(u*Math.PI)*100-Math.sin(v*Math.PI)*120});
  if(A.on('fly'))for(let i=0;i<5;i++)fade(A,.55+.45*Math.sin(A.t*3+i*2),()=>A.put('glow',[672,760,872,1290,1340][i]+Math.sin(A.t+i)*12,[720,880,700,760,880][i]+Math.cos(A.t*1.3+i)*10,.34));
  word(A,'咕嚕咕嚕……',1040,590,Math.max(hump(.3,.6,1.8,2.3,h),hump(.3,.6,1.2,1.5,f)),46,...blue);
  word(A,'呼呼！',1220,270,hump(.3,.6,1.6,2,o),40,...sage);
  word(A,'謝謝你請我！',900,560,hump(2.2,2.5,3.5,3.9,f),42,...gold);word(A,'明天換我請你！',900,560,hump(4,4.3,5.4,6,f),46,...gold);}},
// 8 鶴煮飯
{bg:'bg.8',FT:5.8,endAt:3,sk:sk(1320,1000,.75),
 st:{crane:{img:'he.cook',x:1205,y:986,s:.82,T:2.6,go:()=>{lst([.3,.8,1.3,1.8],'water');}},
  pot:{img:'pot2.c',x:744,y:832,s:.84,T:2.6,go:()=>{lst([.3,.6,.9,1.2],'gulu',3);lst([1.9],'clank');}},
  jar:{img:'jr',x:938,y:864,s:.85,T:2.2,go:()=>{lst([.3],'note',880);lst([.8],'note',990);}},
  basket:{img:'mk',x:904,y:997,s:.72,ts:1.15,T:2.4,go:()=>{lst([.3,.55,.8],'pop');lst([1.7],'wood',300);}}},
 fgo:()=>{lst([.3],'gulu',4);lst([1.2,1.8,2.4],'dip');lst([3.2],'bell');krr(3.6);lst([5],'win');},
 draw(A){const h=A.e('crane'),p=A.e('pot'),j=A.e('jar'),q=A.e('basket'),f=A.f;
  cloud(A,'c1',870,170,.45);A.sc('du','bird',1090,668,.5,{id2:'bird.b',hop:20,fx:['quack']});A.sc('rd','rd',670,690,.6,{swing:10,fx:['puff']});A.seek();
  A.item('pot',{id:(m(p,.3,1.9)||m(f,.1,4.6))?'pot2.u':0,r:wig(p,.2,1.9,3,26)});
  if(A.on('pot')){steam(A,744,700,p,.3,2.3);steam(A,744,700,f,.2,4.4);}
  A.item('jar',{r:wig(j,.2,1.8,7,12)});
  A.item('basket',{id:m(q,.3,1.7)?'mk.p':0,dy:-hopA(q,.2,1.6,3,20)});
  A.item('crane',{id:m(h,.2,2.3)?alt(h,3,'he.cook2','he.cook'):m(f,.2,3)?alt(f,2.6,'he.cook2','he.cook'):f>=3?'he.cook':0,dy:-hopA(f,3.4,4.8,3,18)});
  if(f>0&&A.on('jar')&&A.on('pot'))for(let i=0;i<3;i++){const k=clamp((f-.7-i*.6)/.9);if(k>0&&k<1)A.put('ball',lerp(750,938,k),lerp(730,690,k)-Math.sin(k*Math.PI)*190,1-.4*ss(.85,1,k),k*200);}
  if(A.on('jar')){steam(A,938,660,j,.3,2);steam(A,938,660,f,2.8,5.4);sparks(A,938,700,f,3.2,4.8,80);}
  word(A,'攪一攪！',1180,590,hump(.3,.6,1.8,2.3,h),44,...blue);word(A,'咕嘟咕嘟！',770,590,hump(.4,.7,2,2.4,p),42,...gold);word(A,'叮！',938,590,hump(.3,.5,1.2,1.6,j),48,...gold);
  word(A,'裝進瓶子裡！',1010,520,hump(3.2,3.5,5,5.6,f),50,...gold);}},
// 9 狐狸來了
{bg:'bg.9',FT:5.6,endAt:2.6,sk:sk(1112,1004,.72),
 st:{fox:{img:'fo.bib',x:828,y:984,s:.95,T:2.4,go:()=>{lst([.3,.8],'yum');yip(1.5);}},
  crane:{img:'he.welcome',x:1215,y:986,s:.82,T:2.4,go:()=>{krr(.3);lst([1.1],'puff');}},
  squirrel:{img:'q.sit',x:1000,y:780,s:.66,ts:1.2,T:2.4,go:()=>{yip(.3);lst([1,1.4],'squeak');}},
  rose:{img:'rs',x:1000,y:998,s:.82,T:2.4,go:()=>{lst([.3,.55,.8],'blip');lst([1.4],'bell');}}},
 fgo:()=>{lst([.3],'yum');krr(1);yip(1.8);lst([2.6],'bell');lst([4.6],'win');},
 draw(A){const x=A.e('fox'),h=A.e('crane'),q=A.e('squirrel'),r=A.e('rose'),f=A.f;
  cloud(A,'c1',830,240,.4);cloud(A,'c2',1250,330,.35);A.sc('bee','bee',1120,420+Math.sin(A.t*2)*8,.8,{id2:'bee2',hop:40,fx:['blip']});fly_(A,'bf',870,450);A.seek();
  A.item('squirrel',{id:m(q,.2,2)?alt(q,3,'q.cheer','q.sit'):m(f,1.6,4)?alt(f,3,'q.cheer','q.sit'):f>=4?'q.cheer':0,dy:-hopA(q,.2,1.6,2,26)});
  A.item('rose',{id:m(r,.2,2)?alt(r,3,'rs.t','rs'):m(f,2.4,4.6)?alt(f,3,'rs.t','rs'):0,dy:-hopA(r,.2,1,1,12)});
  A.item('fox',{id:m(x,.2,2.1)?alt(x,2.6,'fo.bib2','fo.bib'):m(f,.2,2.4)?alt(f,2.6,'fo.bib2','fo.bib'):f>=2.4?'fo.bib2':0,dy:-hopA(f,2.6,4,3,24)});
  A.item('crane',{id:m(h,.2,2.2)?alt(h,2.4,'he.bow','he.welcome'):m(f,.8,3.4)?alt(f,2,'he.bow','he.welcome'):0});
  fallP(A,f,1.8,5.4,'petal',[700,800,900,1100,1200,1300,1000],330,900);fallP(A,r,.4,2.4,'petal',[950,1010,1070],820,990);
  word(A,'好香喔！',800,590,Math.max(hump(.3,.6,1.6,2,x),hump(.3,.6,1.8,2.2,f)),46,...gold);
  word(A,'請坐請坐！',1170,560,Math.max(hump(.3,.6,1.6,2,h),hump(1,1.3,2.8,3.2,f)),44,...blue);
  word(A,'你好呀！',1000,620,hump(.3,.6,1.6,2,q),40,...sage);word(A,'好期待喔！',830,500,hump(3,3.3,4.8,5.4,f),50,...gold);}},
// 10 高高的瓶子
{bg:'bg.10',FT:6,endAt:3.2,sk:sk(1005,1004,.72),
 st:{jar:{img:'jr',x:1010,y:915,s:.95,T:2.2,go:()=>{lst([.3],'note',880);lst([.9],'note',660);}},
  crane:{img:'he.look',x:1158,y:986,s:.82,T:2.8,go:()=>{lst([.3,.8],'yum');krr(1.8);}},
  fox:{img:'fo.look',x:845,y:984,s:.95,T:2.6,go:()=>{lst([.3,.8,1.3],'dip');lst([1.9],'hey',300);}},
  sparrow:{img:'s.sit',x:742,y:756,s:.78,ts:1.2,T:2.2,go:()=>{lst([.3,.6],'tweet');}}},
 fgo:()=>{lst([.3,.7],'yum');lst([1,1.4,1.8],'dip');krr(2.2);lst([3.4],'tummy');lst([5.2],'win');},
 draw(A){const j=A.e('jar'),h=A.e('crane'),x=A.e('fox'),q=A.e('sparrow'),f=A.f;
  A.sc('l1','spark',760,190,.8,{hop:14,fx:['bell']});A.sc('l2','spark',1240,190,.8,{hop:14,fx:['bell']});A.sc('l3','spark',1080,190,.7,{hop:14,fx:['bell']});bird(A,'fi',1270,380,.5);A.seek();
  const on=A.on('jar');
  A.item('sparrow',{id:m(q,.2,1.8)||m(f,3.6,5.4)?alt(Math.max(q,f),4,'s.chirp','s.sit'):0,dy:-hopA(q,.2,1.4,2,24)});
  // 鶴在瓶子後面，瓶口蓋住嘴尖
  A.item('crane',on?{id:m(h,.2,2.4)?alt(Math.max(0,h-.2),1.6,'he.jar2','he.jar'):m(f,.2,4)?alt(f,1.6,'he.jar','he.jar2'):'he.jar'}:{id:m(h,.2,2)?alt(h,2.4,'he.look2','he.look'):0});
  A.item('jar',{r:on&&A.on('crane')?0:wig(j,.2,1.8,6,12)});
  if(on)steam(A,1010,690,j,.3,2);
  A.item('fox',on?{id:m(x,.2,2.2)?alt(x,3,'fo.lick2','fo.lick'):m(x,2.2,2.45)?'fo.sad':m(f,.2,2.8)?alt(f,3,'fo.lick2','fo.lick'):f>=2.8?'fo.rumble':'fo.lick'}:{id:m(x,.2,2)?alt(x,2.4,'fo.rumble','fo.look'):0});
  word(A,'嗯，好吃！',1190,500,Math.max(hump(.3,.6,1.8,2.3,h),hump(.3,.6,2,2.4,f)),44,...blue);
  word(A,'舔不到……',800,590,Math.max(hump(.6,.9,2,2.5,x),hump(1.6,1.9,3,3.4,f)),42,...gold);
  word(A,'跟昨天一樣耶！',820,520,Math.max(hump(.3,.5,1.5,1.9,q),hump(3.8,4.1,5,5.4,f)),40,...sage);
  word(A,'咕嚕咕嚕……',840,600,hump(3.4,3.7,5.4,6,f),46,...gold);}},
// 11 狐狸懂了
{bg:'bg.11',FT:6.4,endAt:3.4,dark:1,sk:sk(698,1002,.75),
 st:{fox:{img:'fo.sad',x:836,y:984,s:.95,T:2.6,go:()=>{lst([.3],'tummy');lst([1.4],'tummy',1);}},
  think:{img:'tk',x:895,y:545,s:.95,T:2.6,go:()=>{pk(.5);pk(1.1);pk(1.7);}},
  crane:{img:'he.ask',x:1212,y:986,s:.82,T:2.4,go:()=>{krr(.3);},after:()=>({x:1052,y:986})},
  leaf:{img:'lv',x:1008,y:966,s:.72,T:2.6,go:()=>{lst([.2,.4,.6],'puff');}}},
 fgo:()=>{lst([.3],'tummy');lst([1.2],'bell');lst([2.4,2.7,3],'wood',260);krr(3.6);lst([4],'bell');lst([5.6],'win');},
 draw(A){const x=A.e('fox'),t=A.e('think'),h=A.e('crane'),q=A.e('leaf'),f=A.f;
  A.sc('sun','spark',1150,430,1.6,{hop:14,fx:['bell']});A.sc('l1','leafb',700,300,1,{swing:30,fx:['puff']});A.sc('l2','leafb',900,200,1,{swing:30,fx:['puff']});A.sc('sh','leafb',1270,300,1,{swing:30,fx:['puff']});A.seek();
  A.item('think',{id:m(t,.3,2.2)?alt(t,3.2,'tk.2','tk'):0,dy:Math.sin(A.t*1.6)*5});
  const go_=f>0?ss(2.2,3.8,f):0;
  A.item('fox',{id:m(x,.2,2.2)?'fo.rumble':m(f,.2,1)?'fo.think':m(f,1,4.2)?'fo.sorry':f>=4.2?'fo.hugged':0});
  A.item('crane',{id:m(h,.2,2)?alt(h,2.2,'he.ask','he.look2'):m(f,.6,2.2)?'he.look':m(f,2.2,3.8)?alt(f,4,'he.walk','he.walk2'):f>=3.8?'he.hug':0,dx:-160*go_});
  A.item('leaf',{id:m(q,.2,1.9)?'lv.f':0,dy:-hopA(q,.2,.8,1,10)});
  word(A,'咕嚕……',800,610,hump(.3,.6,1.8,2.3,x),46,...gold);
  word(A,'你怎麼啦？',1150,580,hump(.3,.6,1.8,2.3,h),44,...blue);word(A,'沙沙沙！',1000,780,hump(.3,.5,1.4,1.8,q),40,...sage);
  word(A,'鶴，對不起。',820,590,hump(1.2,1.5,3.6,4,f),48,...gold);word(A,'沒關係！',1120,560,hump(3.9,4.2,5.6,6.2,f),48,...blue);hearts(A,900,640,f,4,6.4);}},
// 12 一起吃飯
{bg:'bg.12',FT:6.2,endAt:3.4,sk:sk(1322,1004,.72),
 st:{dish:{img:'pl',x:928,y:935,s:.8,T:2.2,go:()=>{lst([.3],'water');}},
  jar:{img:'jr',x:1080,y:915,s:.95,T:2.2,go:()=>{lst([.3],'note',880);lst([.9],'note',990);}},
  fox:{img:'fo.look',x:828,y:984,s:.95,T:2.6,go:()=>{lst([.3,.7,1.1,1.5],'dip');yip(1.9);}},
  crane:{img:'he.look',x:1228,y:986,s:.82,T:2.6,go:()=>{lst([.3,.9],'yum');krr(1.8);}},
  frog:{img:'f.sit',x:1000,y:772,s:.58,ts:1.2,T:2.4,go:()=>{lst([.3,.9],'quack');lst([1.4],'hop');}}},
 fgo:()=>{lst([.3,.7,1.1],'dip');lst([.5,1.2],'yum');yip(2.4);krr(2.8);lst([3.2],'bell');lst([3.8,4.2,4.6],'quack');lst([5.4],'win');},
 draw(A){const d=A.e('dish'),j=A.e('jar'),x=A.e('fox'),h=A.e('crane'),g=A.e('frog'),f=A.f;
  A.sc('rb','spark',1000,262,1.4,{hop:18,fx:['bell']});A.sc('r2','spark',800,330,.8,{hop:18,fx:['bell']});A.sc('r3','spark',1200,330,.8,{hop:18,fx:['bell']});bird(A,'bd',760,230,.55);fly_(A,'bf',1240,500);A.seek();
  const dn=A.on('dish'),jn=A.on('jar');
  A.item('frog',{id:m(g,.2,2)||m(f,3.4,5.6)?alt(Math.max(g,f),3,'f.jump','f.sit'):0,dy:-hopA(g,.2,1.8,2,46)-hopA(f,3.6,5.6,4,40)});
  A.item('crane',jn?{id:m(h,.2,2.4)?alt(Math.max(0,h-.2),1.6,'he.jar2','he.jar'):m(f,.2,2.4)?alt(f,1.6,'he.jar','he.jar2'):f>=2.4?'he.jar2':'he.jar'}:{id:m(h,.2,2)?alt(h,2.4,'he.look2','he.look'):0});
  A.item('jar',{r:jn&&A.on('crane')?0:wig(j,.2,1.8,6,12)});
  if(jn){steam(A,1080,700,j,.3,2);}
  A.item('dish',{id:m(d,.3,1.8)||m(f,.3,2)?'pl.r':f>=2?'pl.e':0,r:wig(d,.2,1,3,26)});
  A.item('fox',dn?{id:m(x,.2,2.2)?alt(x,3.4,'fo.lap2','fo.lap'):m(f,.2,2.2)?alt(f,3.4,'fo.lap2','fo.lap'):f>=2.2?'fo.glad':'fo.lap'}:{id:m(x,.2,2)?alt(x,2.4,'fo.glad','fo.look'):0});
  word(A,'唏哩呼嚕！',820,620,hump(.3,.6,1.8,2.2,x),42,...gold);word(A,'好好吃！',1170,520,hump(.3,.6,1.8,2.3,h),44,...blue);word(A,'呱！',1000,650,hump(.3,.6,1.6,2,g),40,...sage);
  word(A,'這次我也吃飽了！',850,560,hump(2.4,2.7,4,4.4,f),40,...gold);word(A,'謝謝你請我！',1150,500,hump(2.9,3.2,4.4,4.8,f),40,...blue);
  word(A,'大家都吃飽囉！',1000,430,hump(4.6,4.9,5.8,6.4,f),48,...gold);hearts(A,1000,720,f,3.2,6);sparks(A,1000,300,f,3,5.8,240);}}]});
}

START();
