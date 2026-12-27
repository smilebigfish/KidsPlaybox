// 《好撒馬利亞人》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const flip=(e,n,a,b,r=9)=>m(e,a,b)?(Math.sin((e-a)*r)>=0?n[0]:n[1]):0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SP=(x,y,s=1)=>({img:'bug',hap:'bug.h',x,y,s,keep:1});
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
const clouds=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*24,y,s,{hop:10,fx:['puff'],say:'雲慢慢飄過去。'}));
const sunT=(A,x,y,s=1)=>{A.put('sun.r',x,y,s,A.t*8);A.sc('sun','sun.c',x,y,s,{say:'太陽好大好熱。',fx:['bell'],hop:10});};
// 演完換位置的貼紙：走過去、停在新地方，之後點它在新地方演
const move=(A,id,t0,t1,to,o={})=>{const q=A.q(id),f=A.f,e=A.e(id);q.after=null;
 if(f<t0||!A.on(id)){A.item(id,{id:o.id||0,dx:o.dx0||0,dy:o.dy0||0});return false;}
 const k=ss(t0,t1,f),x=lerp(q.x,to.x,k),y=lerp(q.y,to.y,k),s=lerp(q.s,to.s,k),going=f<t1;
 const img=going&&o.walk?(Math.sin(f*10)>0?o.walk[0]:o.walk[1]):(o.egg||o.end);
 A.put(img,x,y-(going&&o.walk?Math.abs(Math.sin(f*10))*10:0)-(o.hop||0),s);q.after=()=>({img:o.end,x:to.x,y:to.y,s:to.s});return true;};
const BK_={side:'#ead7b6',tray:'#a9c4be',pages:[
// 1 有人來問耶穌
{bg:'bg.1',FT:6.4,sk:SP(724,560),
 st:{yesus:S('y.stand',728,968,.6,seq([.3,'note',660],[1.1,'note',784])),law:S('lw.stand',904,976,.6,seq([.3,'hey',300],[1.2,'hey',380])),scroll:S('scroll',1074,984,.82,seq([.3,'puff'],[.8,'bell']),{ts:1.1}),friends:S('d.stand',1258,972,.48,seq([.3,'hey',340],[1.2,'hey',280]))},
 fgo:()=>{play('hey',300);later(.9,()=>play('hey',360));later(2,()=>play('puff'));later(3,()=>play('note',659));later(3.8,()=>play('bell'));later(4.8,()=>play('win'));},
 draw(A){const y=A.e('yesus'),l=A.e('law'),k=A.e('scroll'),d=A.e('friends'),f=A.f;
  clouds(A,[['c1','cloud',850,260,.5],['c2','cloud',1180,330,.36]]);
  tap(A,'olive','olives',676,372,1,'橄欖樹上有小果子。',['blip'],{swing:14});
  tap(A,'dove','dove',1250,690,.8,'小鳥咕咕叫。',['tweet'],{hop:22});
  A.item('scroll',{id:m(k,.3,2.2)?'scroll.open':m(f,2,7)||f>=7?'scroll.open':0});
  A.item('yesus',{id:flip(y,['y.wave','y.wave2'],.3,2.2,7)||(m(f,3.4,7)||f>=7?(f<5&&Math.sin(f*6)>0?'y.nod':'y.stand'):0)});
  A.item('law',{id:flip(l,['lw.ask','lw.ask2'],.3,2.2,6)||flip(f,['lw.ask','lw.ask2'],.2,1.9,5)||(m(f,1.9,3)?'lw.think':m(f,3,4.4)?'lw.ask':f>=4.4?'lw.nod':0)});
  A.seek();
  A.item('friends',{id:m(d,.3,2.2)?'d.look':m(f,.6,2)?'d.look':0});
  if(f>=3.6){const k2=ss(3.6,4.6,f);A.put('heart',820+sway(A,1.6,6),lerp(520,420,k2),1.25*k2);}}},
// 2 誰是鄰舍
{bg:'bg.2',FT:6.4,sk:SP(690,112),
 st:{yesus:S('y.sit',740,978,.62,seq([.3,'note',660],[1.1,'note',784])),law:S('lw.think',922,978,.6,seq([.3,'hey',300],[1.2,'hey',380])),kid:S('k.stand',1102,990,.66,seq([.3,'hop'],[.9,'hop'],[1.5,'laugh']),{ts:1.15}),bubble:S('bubble',1010,356,.86,seq([.3,'wood',300],[.9,'wood',330],[1.5,'wood',300]),{T:2.8,ts:.95})},
 fgo:()=>{play('puff');later(1,()=>play('hop'));[1.6,2.3,3,3.7].forEach((d,i)=>later(d,()=>play('wood',290+i%2*30)));later(4.4,()=>play('bell'));later(5,()=>play('win'));},
 draw(A){const y=A.e('yesus'),l=A.e('law'),k=A.e('kid'),b=A.e('bubble'),f=A.f;
  clouds(A,[['c1','cloud',760,230,.34]]);
  tap(A,'grape','grapes',1300,100,1,'一串紫紫的葡萄。',['blip'],{swing:12});
  tap(A,'dove','dove',1290,800,.8,'小鳥站在石牆上。',['tweet'],{hop:22});
  A.item('bubble',{id:flip(b,['bubble.a','bubble.b'],.3,2.3,4)||(m(f,1.5,3.2)?'bubble.a':f>=3.2?'bubble.b':0),dy:wig(b,.3,2.5,3,10)+(f>=0?sway(A,1.8,4):0),k:f>=0?1+.06*ss(.4,1.4,f):1});
  A.item('yesus',{id:flip(y,['y.sit2','y.sit'],.3,2.3,7)||flip(f,['y.sit2','y.sit3'],1.2,4.8,4)||(f>=4.8?'y.sit2':0)});A.seek();
  A.item('law',{id:flip(l,['lw.ask','lw.think'],.3,2.2,5)||(m(f,.2,1.3)?'lw.ask':0)});
  move(A,'kid',.8,2,{x:1066,y:990,s:.66},{walk:['k.jump','k.stand'],end:'k.stand',egg:m(k,.2,2.1)?'k.jump':0,hop:hopA(k,.2,2.1,3,56)+hopA(f,4.8,6,2,40),dy0:-hopA(k,.2,2.1,3,56),id:m(k,.2,2.1)?'k.jump':0});}},
// 3 出發了
{bg:'bg.3',FT:6.8,sk:SP(704,268,.8),
 st:{gate:S('gate',736,974,.66,seq([.3,'creak'],[2,'wood',200]),{ts:1.05}),man:S('m.stand',914,978,.6,seq([.3,'hey',300],[1.2,'hey',380])),bag:S('bag',1096,990,.8,seq([.3,'hop'],[1,'hop']),{ts:1.1}),gourd:S('gourd',1262,988,.8,seq([.4,'water'],[1.4,'blip']),{ts:1.15})},
 fgo:()=>{play('creak');[1.2,1.6,2,2.4,2.8,3.2,3.6].forEach((d,i)=>later(d,()=>play('wood',300+i%2*30)));later(4.4,()=>play('hey',420));later(5.4,()=>play('win'));},
 draw(A){const g=A.e('gate'),mn=A.e('man'),b=A.e('bag'),gd=A.e('gourd'),f=A.f;
  clouds(A,[['c1','cloud',1040,200,.46]]);
  tap(A,'flag',Math.sin(A.t*4)>0?'flag':'flag.a',690,368,.9,'城牆上的旗子飄啊飄。',['puff'],{hop:14});
  tap(A,'goat',Math.sin(A.t*1.7)>.8?'goat.a':'goat',1280,790,.55,'小山羊咩咩叫。',['hey',600],{hop:14});
  A.item('gate',{id:m(g,.3,2.2)?'gate.a':f>=.2?'gate.a':0});
  // 出城下山：包袱和水葫蘆跟著人走
  const go=f>=0?ss(1.1,3.9,f):0,ok=A.on('man'),x=lerp(914,1150,go),y=lerp(978,940,go),s=lerp(.6,.55,go),walking=m(f,1.1,3.9);
  const qb=A.q('bag');qb.after=null;const kb=f>=0&&ok?ss(.3,1.1,f):0;
  if(kb>0&&A.on('bag')){const bx=lerp(1096,x-52,kb),by=lerp(990,y-150,kb)-Math.sin(kb*Math.PI)*120,bs=lerp(.8,.56,kb);A.put(m(b,.3,2)?'bag.a':'bag',bx,by-hopA(b,.3,1.6,2,18),bs);qb.after=()=>({img:'bag',x:x-52,y:y-150,s:.56});}
  else A.item('bag',{id:m(b,.3,.7)||m(b,1,1.5)?'bag.a':0,dy:-hopA(b,.3,1.8,2,34)});
  move(A,'man',1.1,3.9,{x:1150,y:940,s:.55},{walk:['m.walk1','m.walk2'],end:f>=4.2&&f<6.4&&Math.sin(f*7)<0?'m.wave2':'m.wave',egg:flip(mn,['m.wave','m.wave2'],.3,2.2,7),id:flip(mn,['m.wave','m.wave2'],.3,2.2,7)});
  if(go>=1)A.q('man').after=()=>({img:'m.stand',x:1150,y:940,s:.55});
  A.seek();
  const qg=A.q('gourd');qg.after=null;const kg=f>=0&&ok?ss(.6,1.4,f):0;const gimg=m(gd,.3,1.6)?'gourd.a':m(gd,1.6,2.2)?'gourd.b':0;
  if(kg>0&&A.on('gourd')){const gx=lerp(1262,x+48,kg),gy=lerp(988,y-60,kg)-Math.sin(kg*Math.PI)*90,gs=lerp(.8,.5,kg);A.put(gimg||'gourd',gx,gy,gs);qg.after=()=>({img:'gourd',x:x+48,y:y-60,s:.5});}
  else A.item('gourd',{id:gimg,r:wig(gd,1.6,2.4,4,8)});}},
// 4 遇到強盜
{bg:'bg.4',FT:6.8,sk:SP(690,420),
 st:{rock:S('rock',738,982,.7,seq([.3,'dong'],[1,'wood',160]),{ts:1.1}),man:S('m.hug',904,978,.6,seq([.3,'hey',520],[1.1,'hey',440])),rob1:S('r1.stand',1092,980,.6,seq([.3,'hey',190],[1,'hey',170])),rob2:S('r2.stand',1266,976,.58,seq([.3,'hey',140],[1.2,'blip']))},
 fgo:()=>{play('hey',180);later(.9,()=>play('puff'));later(1.4,()=>play('puff'));later(1.9,()=>play('puff'));[2.8,3.1,3.4,3.7,4].forEach(d=>later(d,()=>play('wood',260)));later(5,()=>play('dong'));},
 draw(A){const rk=A.e('rock'),mn=A.e('man'),a=A.e('rob1'),b=A.e('rob2'),f=A.f;
  clouds(A,[['c1','cloud.g',830,230,.5],['c2','cloud.g',1190,290,.4]]);
  tap(A,'gecko',Math.sin(A.t*2.2)>.7?'gecko.a':'gecko',1310,520,.55,'小壁虎趴在石壁上。',['squeak'],{hop:12});
  A.item('rock',{id:flip(rk,['rock.a','rock.b'],.3,1.8,8)});A.seek();
  const hid=m(f,1.3,2.5),done=f>=2.5;
  // 人：灰塵蓋住的時候換成坐在地上
  const qm=A.q('man');qm.after=null;
  if(done&&A.on('man')){A.put(m(mn,.3,2.3)?'n.sit.up':f>=5.4?'n.sit':'n.sit.up',900,980,.6);qm.after=()=>({img:'n.sit',x:900,y:980,s:.6});}
  else A.item('man',{id:flip(mn,['m.hug2',0],.3,2.3,8)||(m(f,.2,2.5)?'m.hug2':0),dx:wig(mn,.3,2,6,7)});
  // 兩個強盜：靠近、躲進灰塵、抱著東西往山谷裡面跑遠
  [['rob1',a,1000,960,752,.6,['r1.run1','r1.run2'],'r1.grab','r1.stand'],['rob2',b,1150,1046,746,.58,['r2.run1','r2.run2'],'r2.look','r2.stand']].forEach(([id,e,nx,fx,fy,s0,run,egg,st],i)=>{const q=A.q(id);q.after=null;
   const eggImg=flip(e,[egg,st],.3,2.3,6);
   if(f<0||!A.on(id)){A.item(id,{id:eggImg,dy:-hopA(e,.3,1.4,2,18)});return;}
   if(!done){const k=ss(.2,1.2,f);A.put(f<1.2?(i?'r2.look':'r1.grab'):run[0],lerp(q.x,nx,k),q.y,s0);return;}
   const k=ss(2.6,4.8,f),x=lerp(nx,fx,k),y=lerp(q.y,fy,k)-(k<1?Math.abs(Math.sin(f*11))*16*(1-k*.6):0),s=lerp(s0,.25,k);
   A.put(k<1?(Math.sin(f*11)>0?run[0]:run[1]):(m(e,.3,2.3)?(Math.sin(e*8)>0?run[0]:run[1]):run[0]),x,y-hopA(e,.3,1.6,3,20),s);q.after=()=>({img:run[0],x:fx,y:fy,s:.25});});
  if(f>=.9&&f<3.2){const k=ss(.9,1.4,f)*(1-ss(2.5,3.2,f));A.put('dust',955+Math.sin(f*19)*14,840,1.35*k+.01,wig(f,1,3,7,8));}}},
// 5 祭司走過去
{bg:'bg.5',FT:7,sk:SP(886,556,.8),
 st:{priest:S('p.stand',746,978,.6,seq([.3,'hey',260],[1.3,'wood',220])),hurt:S('n.lie',1140,930,.56,seq([.3,'hey',330],[1.2,'hey',290])),bird:S('bird',1300,790,.66,seq([.3,'tweet'],[1,'tweet'],[1.7,'tweet']),{ts:1.35}),sandal:S('sandal',930,1002,.8,seq([.3,'wood',400],[.9,'wood',300]),{ts:1.65})},
 fgo:()=>{play('hey',300);later(1.5,()=>play('wood',220));[2.6,3,3.4,3.8,4.2,4.6,5].forEach((d,i)=>later(d,()=>play('wood',260+i%2*40)));later(5.8,()=>play('dong'));},
 draw(A){const p=A.e('priest'),h=A.e('hurt'),b=A.e('bird'),sn=A.e('sandal'),f=A.f;
  sunT(A,1210,200,.75);
  clouds(A,[['c1','cloud',850,300,.4]]);
  // 祭司：看一看，從路的另一邊走過去
  const q=A.q('priest');q.after=null;
  if(f>=2.4&&A.on('priest')){const k1=ss(2.4,3.4,f),k2=ss(3.2,5.6,f),x=lerp(lerp(746,840,k1),1190,k2),y=lerp(lerp(978,866,k1),770,k2),s=lerp(lerp(.6,.44,k1),.32,k2),go=f<5.6;
   A.put(go?(Math.sin(f*9)>0?'p.walk1':'p.away'):(m(p,.3,2.2)?'p.look':'p.away'),x,y-(go?Math.abs(Math.sin(f*9))*8:0),s);q.after=()=>({img:'p.away',x:1190,y:770,s:.32});}
  else A.item('priest',{id:flip(p,['p.look','p.no'],.3,2.3,3.5)||(m(f,1.2,2.4)?'p.look':0)});
  A.item('bird',{id:flip(b,['bird.a',0],.3,2.2,9)||flip(f,['bird.a',0],5.2,6.6,9),dy:-hopA(b,.3,1.8,3,34)-hopA(f,5.2,6.4,3,26)});A.seek();
  A.item('hurt',{id:flip(h,['n.lie.help','n.lie.help2'],.3,2.3,6)||flip(f,['n.lie.help','n.lie.help2'],.2,2,5)||(m(f,2,2.6)?'n.lie.open':0)});
  A.item('sandal',{id:flip(sn,['sandal.a','sandal.b'],.3,1.8,6),dy:-hopA(sn,.3,1.8,3,30)});}},
// 6 又一個走過去
{bg:'bg.6',FT:7.4,sk:SP(700,692,.9),
 st:{hurt:S('n.lie',822,968,.56,seq([.3,'hey',330],[1.2,'hey',290])),lizard:S('lizard',1010,696,.85,seq([.3,'squeak'],[1.2,'squeak']),{ts:1.15}),levite:S('v.stand',1160,978,.6,seq([.3,'hey',280],[1.2,'hey',240])),bush:S('bush',1302,992,.78,seq([.3,'puff'],[1.2,'puff']),{ts:1.1})},
 fgo:()=>{[.4,.8,1.2].forEach(d=>later(d,()=>play('wood',300)));later(2,()=>play('hey',260));[3.6,4,4.4,4.8,5.2].forEach((d,i)=>later(d,()=>play('wood',260+i%2*40)));later(6.2,()=>play('dong'));},
 draw(A){const h=A.e('hurt'),z=A.e('lizard'),v=A.e('levite'),bs=A.e('bush'),f=A.f;
  clouds(A,[['c1','cloud.p',880,200,.5],['c2','cloud.p',1200,330,.34]]);
  A.item('lizard',{id:flip(z,['lizard.a','lizard.b'],.3,2.3,8),dy:-hopA(f,2.4,3.4,2,16)});
  // 利未人：走近彎腰看，再往遠處走掉
  const q=A.q('levite');q.after=null;
  if(f>=.3&&A.on('levite')){const k1=ss(.3,1.8,f),k2=ss(3.6,5.8,f),x=lerp(lerp(1160,1056,k1),1270,k2),y=lerp(978,868,k2),s=lerp(.6,.44,k2),go1=f<1.8,go2=m(f,3.6,5.8);
   A.put(go1||go2?(Math.sin(f*9)>0?(go2?'v.away':'v.walk1'):'v.walk2'):f<3.6?'v.bend':m(v,.3,2.2)?'v.bend':'v.away',x,y-(go1||go2?Math.abs(Math.sin(f*9))*8:0),s);q.after=()=>({img:'v.away',x:1270,y:868,s:.44});}
  else A.item('levite',{id:flip(v,['v.bend','v.stand'],.3,2.3,3.2)});A.seek();
  A.item('hurt',{id:flip(h,['n.lie.help','n.lie.help2'],.3,2.3,6)||(m(f,.8,3.4)?(Math.sin(f*4)>0?'n.lie.help':'n.lie.open'):m(f,3.4,9)||f>=9?'n.lie.open':0)});
  A.item('bush',{id:flip(bs,['bush.a','bush.b'],.3,2.3,8)||flip(f,['bush.a','bush.b'],4.4,6,8)});}},
// 7 好心的撒馬利亞人
{bg:'bg.7',FT:7,sk:SP(776,616,.8),
 st:{donkey:S('dk.stand',766,982,.54,seq([.3,'hey',190],[1,'hey',150])),sam:S('s.stand',946,982,.6,seq([.3,'note',523],[1.1,'note',659])),hurt:S('n.lie',1204,890,.54,seq([.3,'hey',330],[1.2,'hey',380])),pack:S('pack',1150,1004,.7,seq([.3,'wood',300],[.9,'clank']),{ts:1.1})},
 fgo:()=>{[.4,.8,1.2,1.6].forEach(d=>later(d,()=>play('wood',300)));later(2.4,()=>play('hey',420));later(3.4,()=>play('note',659));later(4.2,()=>play('bell'));later(5.2,()=>play('win'));},
 draw(A){const d=A.e('donkey'),sm=A.e('sam'),h=A.e('hurt'),pk=A.e('pack'),f=A.f;
  clouds(A,[['c1','cloud.p',830,200,.44],['c2','cloud.p',1110,130,.32]]);
  tap(A,'dove','dove',1340,700,.7,'小鳥回家了。',['tweet'],{hop:22});
  A.item('donkey',{id:flip(d,['dk.bray','dk.stand'],.3,2.3,5)||flip(f,['dk.nod','dk.stand'],3,4.8,6)});
  A.seek();
  A.item('hurt',{id:flip(h,['n.lie.help','n.lie.open'],.3,2.3,4)||(m(f,1.4,2.6)?'n.lie.open':m(f,2.6,4)?'n.lie.help':f>=4?'n.lie.smile':0)});
  const q=A.q('sam');q.after=null;
  if(f>=.3&&A.on('sam')){const k=ss(.3,2,f),x=lerp(946,966,k),go=f<2;
   A.put(go?(Math.sin(f*8)>0?'s.walk1':'s.walk2'):f<2.6?'s.worry':flip(sm,['s.kneel.nod','s.kneel'],.3,2.3,5)||(f<4.4?'s.kneel.look':'s.kneel'),x,982-(go?Math.abs(Math.sin(f*8))*9:0),.6);q.after=()=>({img:'s.kneel',x:966,y:982,s:.6});}
  else A.item('sam',{id:m(sm,.3,2.3)?'s.worry':0});
  A.item('pack',{id:m(pk,.3,2.2)?'pack.a':f>=3.6?'pack.a':0,dy:-hopA(pk,.3,.9,1,20)});
  if(f>=4){const k=ss(4,5,f);A.put('heart',1100+sway(A,1.6,6),lerp(720,610,k),.95*k);}}},
// 8 幫他包傷口
{bg:'bg.8',FT:7.6,sk:SP(704,562,.9),
 st:{sam:S('s.kneel',944,948,.6,seq([.3,'note',659],[1.1,'note',784])),hurt:S('n.sit',1140,948,.57,seq([.3,'hey',330],[1.2,'hey',380])),oil:S('oil',748,996,.74,seq([.4,'water'],[1.4,'blip']),{ts:1.2}),wine:S('wine',846,998,.66,seq([.4,'water'],[1.4,'blip']),{ts:1.5}),cloth:S('cloth',1300,998,.8,seq([.3,'puff'],[1.1,'puff']),{ts:1.9})},
 fgo:()=>{later(.8,()=>play('water'));later(2.4,()=>play('water'));[3.9,4.3,4.7,5.1].forEach((d,i)=>later(d,()=>play('puff')));later(5.6,()=>play('bell'));later(6.2,()=>play('win'));},
 draw(A){const sm=A.e('sam'),h=A.e('hurt'),o=A.e('oil'),w=A.e('wine'),c=A.e('cloth'),f=A.f,both=A.on('sam');
  clouds(A,[['c1','cloud.p',950,230,.42]]);
  tap(A,'dove','dove',862,634,.7,'小鳥停在石頭上。',['tweet'],{hop:22});
  tap(A,'gecko',Math.sin(A.t*2.2)>.7?'gecko.a':'gecko',1220,532,.55,'小壁虎曬太陽。',['squeak'],{hop:12});
  const act=(k,a,b)=>(f>=0&&both&&A.on(k))?ss(a,a+.3,f)*(1-ss(b-.3,b,f)):0;
  const uo=act('oil',.4,2),uw=act('wine',2,3.6),uc=act('cloth',3.6,5.6);
  const simg=flip(sm,['s.kneel.nod','s.kneel'],.3,2.3,5)||(uo>.5?'s.kneel.oil':uw>.5?'s.kneel.wine':uc>.5?(Math.sin(f*7)>0?'s.kneel.wrap':'s.kneel.wrap2'):0);
  const qm=A.q('hurt');qm.after=null;const wrapped=A.on('cloth')&&both&&f>=4.6;
  if(wrapped&&A.on('hurt')){A.put(flip(h,['b.sit2','b.sit'],.3,2.3,4)||(f>=5.6?'b.sit2':'b.sit'),1140,948-hopA(f,4.6,5.2,1,14),.57);qm.after=()=>({img:'b.sit2',x:1140,y:948,s:.57});}
  else A.item('hurt',{id:flip(h,['n.sit.up','n.sit.hand'],.3,2.3,4)||(m(f,.3,4.6)?'n.sit.up':f>=4.6?'n.sit.hand':0)});
  A.item('sam',{id:simg});A.seek();
  A.item('oil',{id:m(o,.3,2.2)?'oil.a':0,k:uo?Math.max(.001,1-uo*2):1,dy:-hopA(o,.3,1,1,18)});
  A.item('wine',{id:m(w,.3,2.2)?'wine.a':0,k:uw?Math.max(.001,1-uw*2):1,dy:-hopA(w,.3,1,1,18)});
  A.item('cloth',{id:m(c,.3,2.2)?'cloth.a':0,k:uc?Math.max(.001,1-uc*2):1,dy:-hopA(c,.3,1,1,18)});}},
// 9 騎上小驢子
{bg:'bg.9',FT:7.6,sk:SP(1232,494,.75),
 st:{sam:S('s.stand',722,982,.58,seq([.3,'note',523],[1.1,'note',659])),donkey:S('dk.stand',900,978,.57,seq([.3,'hey',190],[1,'hey',150])),man:S('b.stand',1130,980,.58,seq([.3,'hey',300],[1.2,'hey',260])),blanket:S('blanket',1296,852,.72,seq([.3,'puff'],[1,'puff']),{ts:1.15})},
 fgo:()=>{play('puff');later(1.4,()=>play('hop'));later(2.8,()=>play('pop'));[4,4.4,4.8,5.2,5.6,6].forEach((d,i)=>later(d,()=>play('wood',250+i%2*40)));later(6.6,()=>play('win'));},
 draw(A){const sm=A.e('sam'),d=A.e('donkey'),mn=A.e('man'),bl=A.e('blanket'),f=A.f;
  clouds(A,[['c1','cloud.p',950,250,.4]]);
  tap(A,'s1','star',760,230,.7+sway(A,2.4,.05),'第一顆星星出來了。',['note',1047],{hop:12});
  tap(A,'lan','lantern.a',1340,640,.8,'路邊的燈亮了。',['bell'],{swing:12});
  const ride=A.on('donkey')&&A.on('man'),up=ride&&f>=2.8,go=f>=0?ss(3.8,6.4,f):0;
  const qd=A.q('donkey'),qm=A.q('man');qd.after=qm.after=null;
  if(up){const x=lerp(900,966,go),walking=m(f,3.8,6.4),img=walking?(Math.sin(f*8)>0?'rd.walk1':'rd.walk2'):'rd.stand';
   A.put(m(d,.3,2.2)||m(mn,.3,2.2)?(Math.sin(A.t*9)>0?'rd.walk2':'rd.stand'):img,x,978-hopA(f,2.8,3.4,1,26)-hopA(mn,.3,1.4,2,12)-hopA(d,.3,1.4,2,12),.57);
   qd.after=()=>({img:'rd.stand',x:966,y:978,s:.57});qm.after=()=>({img:'b.stand',x:944,y:800,s:.34});}
  else{A.item('donkey',{id:flip(d,['dk.bray','dk.stand'],.3,2.3,5)});}
  // 撒馬利亞人扶他上去，再走到前面牽
  const q=A.q('sam');q.after=null;
  if(f>=.4&&A.on('sam')){const k=ss(3.6,6.2,f),x=lerp(722,1226,k),walking=m(f,3.6,6.2),img=walking?(Math.sin(f*8)>0?'s.walk1':'s.lead'):f>=6.2?(flip(sm,['s.lead2','s.lead'],.3,2.3,7)||'s.lead'):f<2?'s.stand':'s.reach';
   A.put(img,x,982-(walking?Math.abs(Math.sin(f*8))*9:0),.58);q.after=()=>({img:'s.lead',x:1226,y:982,s:.58});}
  else A.item('sam',{id:m(sm,.3,2.3)?'s.reach':0});
  A.seek();
  if(!up)A.item('man',{id:flip(mn,['b.sway','b.stand'],.3,2.3,5)});
  // 毯子鋪到驢背上
  const qb=A.q('blanket');qb.after=null;const kb=f>=.2&&A.on('donkey')?ss(.2,1.6,f):0;
  if(kb>0&&A.on('blanket')){if(!up){A.put(kb<.8?'blanket.a':'blanket',lerp(1296,890,kb),lerp(852,850,kb)-Math.sin(kb*Math.PI)*150,lerp(.72,.5,kb));}qb.after=()=>({img:'blanket',x:890,y:850,s:.3});}
  else A.item('blanket',{id:m(bl,.3,2)?'blanket.a':0,dy:-hopA(bl,.3,1.6,2,24)});}},
// 10 客店裡照顧他
{bg:'bg.10',FT:6.6,sk:SP(1134,452,.8),
 st:{bed:S('bed',890,956,.82,seq([.3,'note',660],[1.3,'note',784]),{ts:1}),sam:S('s.kneel.cup.L',1152,968,.6,seq([.3,'note',523],[1.1,'note',659])),soup:S('soup',1286,996,.72,seq([.3,'gulu',3],[1.2,'blip']),{ts:1.1}),lamp:S('lamp',726,600,.86,seq([.3,'puff'],[1,'bell']),{ts:1.15})},
 fgo:()=>{play('bell');later(1.2,()=>play('note',659));later(2.4,()=>play('yum'));later(3.8,()=>play('note',784));later(5,()=>play('win'));},
 draw(A){const b=A.e('bed'),sm=A.e('sam'),sp=A.e('soup'),l=A.e('lamp'),f=A.f;
  tap(A,'moon','moon',1000+(f>=0?ss(.3,4,f)*40:0),310,.85,'窗外的月亮出來了。',['note',1047],{hop:14});
  tap(A,'lan','lantern',838,190,.9,'小燈籠晃一晃。',['bell'],{swing:12});
  A.item('lamp',{id:flip(l,['lamp.a',0],.3,2.3,5)||(f>=.3?'lamp.a':0)});
  A.item('bed',{id:m(b,.3,2.2)?'bed.open':m(f,1.2,3.6)?'bed.open':f>=3.6?'bed.smile':0});A.seek();
  A.item('sam',{id:flip(sm,['s.kneel.cup2.L',0],.3,2.3,5)||(m(f,1.6,4.4)?'s.kneel.cup2.L':0),dx:-hopA(f,1.6,4.4,2,16)});
  A.item('soup',{id:flip(sp,['soup.a',0],.3,2.3,6)||flip(f,['soup.a',0],.4,3,4),dy:-hopA(sp,.3,1,1,14)});}},
// 11 兩個銀幣
{bg:'bg.11',FT:7.4,sk:SP(704,440,.9),
 st:{sam:S('s.stand',724,980,.6,seq([.3,'note',523],[1.1,'note',659])),coins:S('coins',912,998,.74,seq([.3,'clank'],[1,'clank']),{ts:1.1}),keeper:S('kp.stand',1100,978,.6,seq([.3,'hey',220],[1.2,'laugh'])),window:S('window',1278,668,.82,seq([.3,'hey',330],[1.2,'hey',380]),{ts:.95})},
 fgo:()=>{play('clank');later(1.6,()=>play('clank'));later(2.6,()=>play('clank'));later(3.8,()=>play('laugh'));later(4.8,()=>play('hey',420));later(5.6,()=>play('win'));},
 draw(A){const sm=A.e('sam'),c=A.e('coins'),k=A.e('keeper'),w=A.e('window'),f=A.f;
  clouds(A,[['c1','cloud',860,200,.42]]);
  tap(A,'dove','dove',1020,308,.8,'屋頂上的小鳥。',['tweet'],{hop:22});
  A.item('window',{id:flip(w,['window.w','window.a'],.3,2.3,7)||flip(f,['window.w','window.a'],4.4,7,7)||(f>=7?'window.a':0)});
  // 兩個銀幣一個一個跳到店主手上
  const kc=A.on('keeper'),n=f<0?0:f>=1.3?(f>=2.3?2:1):0;
  A.item('coins',{id:kc&&n?(n===1?'coins.1':'coins.0'):flip(c,['coins.a','coins.b'],.3,2,8),dy:-(kc&&n?0:hopA(c,.3,1.8,3,30))});
  if(kc&&A.on('coins')&&f>=1.3)for(let i=0;i<2;i++){const t=(f-1.3-i)/.9;if(t>0&&t<1)A.put('coin',lerp(882+i*64,1040,t),lerp(964,766,t)-Math.sin(t*Math.PI)*190,1,0,Math.cos(t*9)*.5+.55);}
  const have=A.on('coins')&&f>=3.3;
  A.item('keeper',{id:m(k,.3,2.2)?'kp.ok':m(f,.9,3.3)&&A.on('coins')?'kp.take':have?'kp.hold':f>=3.3?'kp.welcome':0,dy:-hopA(k,.3,1.5,2,14)});A.seek();
  const q=A.q('sam');q.after=null;
  if(f>=4.4&&A.on('sam')){const x=lerp(724,704,ss(4.4,5,f));A.put(flip(sm,['s.wave','s.wave2'],.3,2.3,7)||(f<7&&Math.sin(f*7)<0?'s.wave2':'s.wave'),x,980,.6);q.after=()=>({img:'s.wave',x:704,y:980,s:.6});}
  else A.item('sam',{id:m(sm,.3,2.3)?(A.on('coins')?'s.reach':'s.give'):m(f,.2,4.4)?'s.reach':0});}},
// 12 誰是好鄰舍
{bg:'bg.12',FT:7.2,sk:SP(1334,878,.85),
 st:{yesus:S('y.stand',790,978,.62,seq([.3,'note',660],[1.1,'note',880])),law:S('lw.stand',1196,980,.62,seq([.3,'hey',300],[1.2,'hey',380])),cardp:S('cp',842,440,.82,seq([.3,'wood',300],[1,'wood',260]),{ts:.95}),cardv:S('cv',996,432,.82,seq([.3,'wood',320],[.7,'wood',320],[1.1,'wood',320]),{ts:.95}),cards:S('cs',1160,440,.82,seq([.3,'note',784],[1,'bell']),{ts:.95})},
 fgo:()=>{play('hey',420);later(1,()=>play('wood',260));later(1.9,()=>play('wood',300));later(2.9,()=>play('bell'));later(3.8,()=>play('note',988));later(4.6,()=>play('laugh'));later(5.4,()=>play('win'));},
 draw(A){const y=A.e('yesus'),l=A.e('law'),p=A.e('cardp'),v=A.e('cardv'),s=A.e('cards'),f=A.f;
  tap(A,'olive','olives',694,560,1,'橄欖樹上有小果子。',['blip'],{swing:14});
  tap(A,'s1','star',1322,220,.7+sway(A,2.4,.05),'天上有一顆亮星星。',['note',1047],{hop:12});
  if(f>=2.8){const k=ss(2.8,3.8,f);fade(A,k,()=>A.put('glow',1160,340,1));}
  A.item('cardp',{id:flip(p,['cp.a','cp.b'],.3,2.2,4)||(m(f,.8,1.8)?'cp.a':0),r:wig(p,.3,2,4,6)+wig(f,.8,1.8,3,7)});
  A.item('cardv',{id:flip(v,['cv.a','cv.b'],.3,2.2,6)||(m(f,1.8,2.8)?'cv.a':0),r:wig(v,.3,2,4,6)+wig(f,1.8,2.8,3,7)});
  A.item('cards',{id:flip(s,['cs.a',0],.3,2.3,5)||(f>=2.8?(f<6&&Math.sin(f*4)<0?'cs':'cs.a'):0),r:wig(s,.3,2,4,5),dy:-hopA(f,2.8,4,2,18),k:f>=0?1+.12*ss(2.8,3.6,f):1});
  if(f>=3.6){const k=ss(3.6,4.6,f);A.put('heart',1160+sway(A,1.6,5),lerp(220,150,k),.85*k);}
  A.item('yesus',{id:flip(y,['y.open','y.stand'],.3,2.3,3)||(m(f,.2,3)?'y.open':m(f,3,4.6)?'y.nod':f>=4.6?'y.open':0)});A.seek();
  A.item('law',{id:flip(l,['lw.nod','lw.clap'],.3,2.3,5)||(m(f,3.2,4.6)?'lw.nod':f>=4.6?(f<6.8&&Math.sin(f*7)>0?'lw.clap':'lw.joy'):0),dy:-hopA(f,4.8,6.4,3,22)});}}
]};BOOK(BK_);}

START();
