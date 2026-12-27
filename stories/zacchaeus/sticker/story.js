// 《撒該爬上樹》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const flip=(e,n,a,b,r=9)=>m(e,a,b)?(Math.sin((e-a)*r)>=0?n[0]:n[1]):0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SP=(x,y,s=.6)=>({img:'spw',hap:'spw.h',x,y,s,keep:1});
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
const clouds=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*24,y,s,{hop:10,fx:['puff'],say:'白白的雲飄過去。'}));
const BK_={side:'#ead7b6',tray:'#a9c4be',pages:[
// 1 收稅的撒該
{bg:'bg.1',FT:6,sk:SP(1012,530,.55),
 st:{chest:S('chest',716,986,.74,seq([.3,'creak'],[.8,'pop'],[1.2,'rattle']),{ts:1.1}),zac:S('z.stand',880,964,.62,seq([.3,'clank'],[1.2,'note',880])),desk:S('desk',1082,972,.8,seq([.3,'clank'],[.9,'clank'],[1.5,'rattle'])),bags:S('bags',1272,988,.8,seq([.3,'rattle'],[1.1,'rattle']),{ts:1.1})},
 fgo:()=>{play('clank');later(.7,()=>play('rattle'));later(1.6,()=>play('note',784));later(2.4,()=>play('rattle'));later(3.4,()=>play('clank'));later(4.6,()=>play('bell'));},
 draw(A){const c=A.e('chest'),z=A.e('zac'),d=A.e('desk'),b=A.e('bags'),f=A.f;
  clouds(A,[['c1','cloud',820,300,.4]]);
  A.sc('palm1','palm',654,380,1,{swing:7,fx:['puff'],say:'棕櫚葉沙沙響。'});A.sc('palm2','palm',1308,340,1,{swing:7,fx:['puff'],say:'棕櫚葉搖啊搖。'});
  tap(A,'flag',Math.sin(A.t*4)>0?'flag':'flag.a',1190,530,.9,'小旗子飄啊飄。',['puff'],{hop:14});
  A.item('chest',{id:m(c,.3,.8)?'chest.a':m(c,.8,1.8)?'chest.b':m(c,1.8,2.2)?'chest.a':m(f,.6,1)?'chest.a':m(f,1,4.6)?'chest.b':m(f,4.6,5)?'chest.a':0});
  A.item('zac',{id:m(z,.3,1.2)?'z.coin':m(z,1.2,2.2)?'z.coin2':m(f,.2,1)?'z.coin':f>=1?(f<5&&Math.sin(f*5)>0?'z.coin':'z.coin2'):0});A.seek();
  A.item('desk',{id:flip(d,['desk.a','desk.b'],.3,2.1)||flip(f,['desk.a','desk.b'],.5,4.8,8)});
  A.item('bags',{id:flip(b,['bags.a',0],.3,2,8)||flip(f,['bags.a',0],1.2,4.8,7),dy:-hopA(b,.3,1.9,3,20)-hopA(f,1.2,4.6,6,20)});}},
// 2 大家皺眉頭
{bg:'bg.2',FT:6,sk:SP(1306,590,.55),
 st:{zac:S('z.coin',756,976,.62,seq([.3,'clank'],[1.1,'clank'],[1.9,'clank'])),farmer:S('f.stand',934,968,.6,seq([.4,'rattle'],[1.3,'hey',220])),aunt:S('a.stand',1098,972,.6,seq([.3,'hey',420],[1,'hey',360])),grandpa:S('gp.stand',1262,968,.58,seq([.3,'wood',300],[.9,'wood',300],[1.5,'hey',200]))},
 fgo:()=>{play('hey',220);later(1,()=>play('hey',330));later(1.8,()=>play('hey',200));later(2.8,()=>play('wood',220));later(3.8,()=>play('wood',180));later(4.8,()=>play('dong'));},
 draw(A){const z=A.e('zac'),fr=A.e('farmer'),a=A.e('aunt'),g=A.e('grandpa'),f=A.f;
  tap(A,'bucket','bucket',656,772,.68,'水桶晃啊晃。',['water'],{swing:14});
  tap(A,'dove1','dove',872,410,.85,'鴿子咕咕叫。',['hey',520],{hop:24});tap(A,'dove2','dove',1150,410,.85,'鴿子點點頭。',['hey',560],{hop:24});
  A.item('zac',{id:flip(z,['z.coin2',0],.3,2.3,7)||(f>=3?'z.sad':0)});A.seek();
  A.item('farmer',{id:m(fr,.3,1.3)?'f.flip':m(fr,1.3,2.2)?'f.sigh':m(f,.3,2)?'f.flip':f>=2?(f<4.6&&Math.sin(f*5)>0?'f.hips2':'f.hips'):0});
  A.item('aunt',{id:flip(a,['a.shake','a.shake2'],.3,2.2,8)||(f>=1?(f<4.6&&Math.sin(f*8)<0?'a.shake2':'a.shake'):0)});
  A.item('grandpa',{id:flip(g,['gp.shake','gp.shake2'],.3,2.1,8)||(f>=1.6?(f<4.6&&Math.sin(f*7)<0?'gp.shake2':'gp.shake'):0)});}},
// 3 耶穌進城了
{bg:'bg.3',FT:6,sk:SP(812,424,.55),
 st:{friends:S('d.stand',744,970,.5,seq([.3,'wood',300],[.8,'wood',340],[1.4,'hey',380])),yesus:S('y.stand',948,976,.62,seq([.3,'note',660],[1.1,'note',784])),kid:S('k.stand',1122,990,.62,seq([.3,'hop'],[.9,'hop'],[1.4,'hey',560]),{ts:1.15}),aunt:S('a.stand',1264,962,.55,seq([.3,'hey',460],[1.2,'hey',520]))},
 fgo:()=>{play('win');[.5,1.1,1.7].forEach(d=>later(d,()=>play('hop')));later(2.2,()=>play('hey',560));later(3.2,()=>play('hey',460));later(4.6,()=>play('bell'));},
 draw(A){const d=A.e('friends'),y=A.e('yesus'),k=A.e('kid'),a=A.e('aunt'),f=A.f,fl=x=>Math.sin(A.t*4+x)>0?'flag':'flag.a';
  clouds(A,[['c1','cloud',880,190,.4]]);
  tap(A,'flag1',fl(0),690,262,1,'城門上的旗子飄啊飄。',['puff'],{hop:14});tap(A,'flag2',fl(2),1310,262,1,'旗子揮揮手。',['puff'],{hop:14});
  tap(A,'dove','dove',1000,262,.9,'鴿子在城門上看。',['hey',540],{hop:24});
  A.item('friends',{id:flip(d,['d.wave','d.wave2'],.3,2.2,7)||flip(f,['d.wave','d.wave2'],.2,4.8,7)||(f>=4.8?'d.wave':0),dy:-hopA(d,.3,1.9,4,14)});
  A.item('yesus',{id:flip(y,['y.wave','y.wave2'],.3,2.2,7)||flip(f,['y.wave','y.wave2'],.2,4.8,6)||(f>=4.8?'y.wave':0)});A.seek();
  A.item('kid',{id:m(k,.2,2.1)?'k.jump':m(f,.4,4.4)?'k.jump':f>=4.4?'k.wave':0,dy:-hopA(k,.2,2.1,3,60)-hopA(f,.4,4.4,6,50)});
  A.item('aunt',{id:flip(a,['a.call','a.clap'],.3,2.2,6)||flip(f,['a.call','a.clap'],.6,4.8,6)||(f>=4.8?'a.call':0)});}},
// 4 看不到
{bg:'bg.4',FT:6.6,sk:SP(1346,306,.58),
 st:{zac:S('z.look',742,976,.62,seq([.3,'hop'],[1,'hop'],[1.7,'hey',330])),tall:S('tb.stand',916,976,.62,seq([.4,'hey',240],[1.4,'blip'])),jar:S('j.stand',1084,976,.62,seq([.3,'wood',260],[.8,'water'],[1.4,'wood',300])),dad:S('dk.stand',1262,976,.6,seq([.3,'laugh'],[1.2,'wood',500],[1.6,'wood',500]))},
 fgo:()=>{[.5,1.6,2.7,3.8].forEach(d=>later(d,()=>play('hop')));later(1,()=>play('wood',220));later(2.1,()=>play('wood',200));later(3.2,()=>play('wood',180));later(4.8,()=>play('dong'));},
 draw(A){const z=A.e('zac'),t=A.e('tall'),j=A.e('jar'),d=A.e('dad'),f=A.f;
  clouds(A,[['c1','cloud',800,170,.45]]);
  tap(A,'curtain',Math.sin(A.t*1.6)>0?'curtain':'curtain.a',800,432,.82,'窗邊的布簾搖啊搖。',['puff'],{hop:8});
  tap(A,'dove','dove',756,342,.85,'鴿子在屋頂上看熱鬧。',['hey',520],{hop:24});
  // 撒該往左跳、往右跳；前面的人跟著挪一下擋住
  const q=A.q('zac'),go=f>=0&&f<4.6,dx=go?(f<1.6?wig(f,.3,1.6,1,-34):f<3?wig(f,1.6,3,1,38):wig(f,3,4.4,1,-24)):0;
  A.item('tall',{id:m(t,.3,2.2)?'tb.look':m(f,.5,1.4)||m(f,3.2,4.2)?'tb.look':0,dx:go?wig(f,.3,1.6,1,-22):0});
  A.item('jar',{id:flip(j,['j.tip','j.tip2'],.3,2.2,7)||flip(f,['j.tip','j.tip2'],1.6,3,6),dx:go?wig(f,1.6,3,1,-22):0});
  A.item('dad',{id:flip(d,['dk.clap','dk.clap2'],.2,2.2,9)||flip(f,['dk.clap','dk.clap2'],2.4,4.8,8),dy:-hopA(d,.3,1.8,3,14)});A.seek();
  A.item('zac',{id:m(z,.2,.9)?'z.tip':m(z,.9,1.7)?'z.jump':m(z,1.7,2.3)?'z.tip':m(f,.4,4.4)?(Math.sin((f-.4)*5.7)>0?'z.jump':'z.tip'):f>=4.4?'z.huff':0,dx,dy:-hopA(z,.2,2.2,3,56)-hopA(f,.4,4.4,4,70)});}},
// 5 往前跑
{bg:'bg.5',FT:6.6,sk:SP(760,634,.52),
 st:{goat:S('goat',716,972,.72,seq([.3,'hey',600],[1,'hop'],[1.5,'hey',560]),{ts:1.1}),zac:S('z.look',870,976,.62,seq([.3,'wood',300],[.6,'wood',330],[.9,'wood',300],[1.2,'wood',330],[1.5,'wood',300])),hen:S('hen',1040,992,.7,seq([.3,'quack'],[1.1,'hop']),{ts:1.2}),tree:S('tree',1256,900,.62,seq([.3,'puff'],[1.1,'puff']))},
 fgo:()=>{[.3,.6,.9,1.2,1.5,1.8,2.1,2.4,2.7,3].forEach((d,i)=>later(d,()=>play('wood',300+i%2*30)));later(1.4,()=>play('quack'));later(2.2,()=>play('hey',600));later(3.6,()=>play('puff'));later(4.6,()=>play('bell'));},
 draw(A){const g=A.e('goat'),z=A.e('zac'),h=A.e('hen'),t=A.e('tree'),f=A.f;
  clouds(A,[['c1','cloud',990,300,.45]]);
  {const fx=940+sway(A,.7,24),fy=560+sway(A,1.9,14);tap(A,'bfly',Math.sin(A.t*7)>0?'bfly':'bfly.b',fx,fy,.75,'蝴蝶飛呀飛。',['blip'],{hop:22});}
  tap(A,'fl1','flw',956,1006,.62,'路邊的花點點頭。',['blip'],{hop:12});
  A.item('tree',{id:flip(t,['tree.a','tree.b'],.3,2.1,9)||flip(f,['tree.a','tree.b'],3.4,5,9)});
  A.item('goat',{id:m(g,.3,2)?'goat.a':m(f,1.8,4)?'goat.a':0,dy:-hopA(g,.3,1.7,3,44)-hopA(f,1.8,4,3,40)});A.seek();
  // 撒該沿路跑到樹下
  const q=A.q('zac');q.after=null;const go=f>=0?ss(.3,3.4,f):0;
  if(go>0&&A.on('zac')){const x=lerp(870,1150,go),y=lerp(976,930,go),s=lerp(.62,.54,go),run=f<3.4;
   A.put(run?(Math.sin(f*11)>0?'z.run1':'z.run2'):f>4?'z.joy':'z.look',x,y-(run?Math.abs(Math.sin(f*11))*14:0),s);q.after=()=>({img:f>4?'z.joy':'z.look',x,y,s});}
  else A.item('zac',{id:flip(z,['z.run1','z.run2'],.3,2.2,11),dy:-hopA(z,.3,2.2,7,14),dx:wig(z,.3,2.3,1,40)});
  // 母雞讓路
  const qh=A.q('hen');qh.after=null;const aside=f>=0?ss(1,2,f):0;
  if(aside>0&&A.on('hen')){const x=lerp(1040,1008,aside);A.put(m(f,1,2.6)?(Math.sin(f*12)>0?'hen.a':'hen.b'):'hen',x,992,.7);qh.after=()=>({img:'hen',x,y:992,s:.7});}
  else A.item('hen',{id:flip(h,['hen.a','hen.b'],.3,2.1,10),dy:-hopA(h,.3,1.7,2,30),dx:wig(h,.3,2.3,1,-30)});}},
// 6 爬上桑樹
{bg:'bg.6',FT:6.6,sk:SP(776,374,.6),
 st:{nest:S('nest',752,566,.9,seq([.3,'tweet'],[1,'tweet'],[1.7,'tweet']),{ts:1.1}),zac:S('z.hug',970,980,.62,seq([.3,'heave'],[1,'heave'],[1.7,'heave'])),leaves:S('leaves',1212,400,.95,seq([.2,'puff'],[1,'puff']),{ts:.9}),figs:S('figs',1270,682,.95,seq([.3,'blip'],[.9,'blip'],[1.5,'blip']),{ts:1.05})},
 fgo:()=>{[.4,1,1.6,2.2].forEach(d=>later(d,()=>play('heave')));later(3,()=>play('hop'));later(3.4,()=>play('tweet'));later(4,()=>play('puff'));later(4.8,()=>play('win'));},
 draw(A){const n=A.e('nest'),z=A.e('zac'),l=A.e('leaves'),g=A.e('figs'),f=A.f;
  clouds(A,[['c1','cloud',742,452,.42]]);
  tap(A,'gecko',Math.sin(A.t*2.2)>.7?'gecko.a':'gecko',1180,940,.56,'小壁虎看著你。',['squeak'],{hop:12});
  A.item('leaves',{id:flip(l,['leaves.a','leaves.b'],.2,2.2,9)||flip(f,['leaves.a','leaves.b'],3,5,9)});
  A.item('figs',{r:wig(g,.3,2.3,6,11)+wig(f,3,4.8,6,9)});
  A.item('nest',{id:flip(n,['nest.a','nest.b'],.3,2.2,8)||flip(f,['nest.a','nest.b'],3.2,4.8,8)});A.seek();
  const q=A.q('zac');q.after=null;
  if(f>=.4&&A.on('zac')){
   if(f<2.8){const k=ss(.4,2.8,f);A.put(Math.sin(f*7)>0?'z.hug':'z.hug2',lerp(970,996,k),lerp(980,760,k),.62);}
   else{const k=ss(2.8,3.5,f),x=lerp(1000,1116,k),y=lerp(700,600,k)-Math.sin(k*Math.PI)*60;A.put(f<4.8&&f>=3.5?'z.happy':'z.sit',x,y,.62,0);q.after=()=>({img:'z.sit',x:1116,y:600,s:.62});}}
  else A.item('zac',{id:flip(z,['z.hug2',0],.3,2.3,7),dy:-hopA(z,.3,2.3,3,46)});}},
// 7 撒該快下來
{bg:'bg.7',FT:6.6,sk:SP(934,382,.6),say:undefined,
 st:{crowd:S('c.stand',742,986,.47,seq([.4,'hey',300],[1.3,'hey',420])),zac:S('z.sit',872,556,.62,seq([.3,'puff'],[1,'blip'])),yesus:S('y.stand',1060,978,.62,seq([.3,'wood',300],[.8,'wood',320],[1.4,'note',660])),friends:S('d.stand',1248,972,.5,seq([.3,'hey',340],[1.2,'hey',300]))},
 fgo:()=>{play('wood',300);later(.6,()=>play('wood',300));later(1.4,()=>play('note',523));later(2.2,()=>play('bell'));later(3,()=>play('hey',520));later(4,()=>play('hey',360));later(5,()=>play('dong'));},
 draw(A){const c=A.e('crowd'),z=A.e('zac'),y=A.e('yesus'),d=A.e('friends'),f=A.f;
  clouds(A,[['c1','cloud',900,210,.42]]);
  tap(A,'dove','dove',1184,642,.8,'小鳥站在石牆上。',['tweet'],{hop:22});
  tap(A,'fl1','flw',964,1006,.62,'路邊的小花搖一搖。',['blip'],{hop:12});
  A.item('crowd',{id:m(c,.3,2.2)?'c.point':m(f,2.6,7)||f>=7?'c.up':0});
  A.item('yesus',{id:m(y,.2,1)?(Math.sin(y*9)>0?'y.walk':'y.walk2'):m(y,1,2.3)?'y.look':m(f,.1,1.2)?(Math.sin(f*9)>0?'y.walk':'y.walk2'):m(f,1.2,2.2)?'y.look':f>=2.2?'y.call':0,dx:wig(y,.2,2.3,1,-22)});A.seek();
  A.item('friends',{id:m(d,.3,2.2)?'d.look':m(f,3,7)||f>=7?'d.up':0});
  A.item('zac',{id:m(z,.3,2.2)?'z.peek':m(f,2.8,5.4)?'z.wow':f>=5.4?'z.happy':0,dy:-hopA(f,2.8,3.4,1,22)});}},
// 8 歡迎耶穌
{bg:'bg.8',FT:6.6,sk:SP(1248,334,.55),
 st:{yesus:S('y.stand',722,976,.62,seq([.3,'note',660],[1.2,'note',784])),zac:S('z.look',906,976,.62,seq([.3,'hop'],[.9,'hop'],[1.5,'hey',520])),door:S('door',1114,964,.92,seq([.3,'creak'],[1,'hey',700]),{ts:.95}),pot:S('pot',1300,988,.85,seq([.3,'blip'],[.9,'note',988]),{ts:1.15})},
 fgo:()=>{[.3,.6,.9,1.2,1.5].forEach(d=>later(d,()=>play('wood',320)));later(2,()=>play('creak'));later(2.8,()=>play('hey',700));later(3.6,()=>play('note',784));later(4.4,()=>play('win'));},
 draw(A){const y=A.e('yesus'),z=A.e('zac'),d=A.e('door'),p=A.e('pot'),f=A.f;
  clouds(A,[['c1','cloud',860,230,.42]]);
  tap(A,'cur1',Math.sin(A.t*1.6)>0?'curtain':'curtain.a',880,416,.78,'窗邊的布飄啊飄。',['puff'],{hop:8});
  tap(A,'lamp',(Math.sin(A.t*5)>.9)?'lantern.a':'lantern',1022,402,1,'小燈籠晃一晃。',['bell'],{swing:12});
  A.item('door',{id:m(d,.3,.7)?'door.a':m(d,.7,1.9)?'door.b':m(d,1.9,2.3)?'door.a':m(f,2,2.6)?'door.a':f>=2.6?'door.b':0});
  A.item('pot',{id:m(p,.2,.6)?'pot.a':m(p,.6,2)?'pot.b':m(p,2,2.4)?'pot.a':m(f,3.4,3.9)?'pot.a':f>=3.9?'pot.b':0});A.seek();
  const qy=A.q('yesus');qy.after=null;const gy=f>=0?ss(2.4,4.4,f):0;
  if(gy>0&&A.on('yesus')){const x=lerp(722,806,gy);A.put(f<4.4?(Math.sin(f*8)>0?'y.walk':'y.walk2'):'y.open',x,976,.62);qy.after=()=>({img:'y.open',x,y:976,s:.62});}
  else A.item('yesus',{id:m(y,.3,2.3)?'y.open':0});
  const q=A.q('zac');q.after=null;const go=f>=0?ss(.2,1.8,f):0;
  if(go>0&&A.on('zac')){const x=lerp(906,980,go),run=f<1.8;A.put(run?(Math.sin(f*11)>0?'z.run1':'z.run2'):f<2.6?'z.down':'z.bow',x,976-(run?Math.abs(Math.sin(f*11))*12:0),.62);q.after=()=>({img:'z.bow',x,y:976,s:.62});}
  else A.item('zac',{id:flip(z,['z.joy','z.joy2'],.2,2.2,7),dy:-hopA(z,.2,2,3,50)});}},
// 9 大家嘀咕
{bg:'bg.9',FT:6,sk:SP(724,316,.55),
 st:{grumble:S('g.stand',748,980,.5,seq([.3,'hey',170],[1,'hey',150],[1.7,'hey',180])),window:S('window',1000,540,.84,seq([.3,'clank'],[1,'laugh']),{ts:.8}),aunt:S('a.stand',1108,982,.55,seq([.3,'hey',480],[1,'hey',440])),farmer:S('f.stand',1280,978,.56,seq([.4,'hey',220],[1.3,'hey',190]))},
 fgo:()=>{[.3,.9,1.5,2.1].forEach((d,i)=>later(d,()=>play('hey',160+i%2*60)));later(2.8,()=>play('clank'));later(3.4,()=>play('laugh'));later(4.8,()=>play('dong'));},
 draw(A){const g=A.e('grumble'),w=A.e('window'),a=A.e('aunt'),fr=A.e('farmer'),f=A.f;
  clouds(A,[['c1','cloud.p',830,200,.42]]);
  tap(A,'smoke',Math.sin(A.t*1.5)>0?'smoke':'smoke.a',1289,232,.8,'煙囪冒出白白的煙。',['puff'],{hop:14});
  tap(A,'lamp',(Math.sin(A.t*5)>.9)?'lantern.a':'lantern',716,452,.9,'門邊的小燈晃一晃。',['bell'],{swing:12});
  A.item('window',{id:m(w,.3,2.2)?'window.a':m(f,2.6,7)||f>=7?'window.a':0});
  A.item('grumble',{id:flip(g,['g.whisper',0],.3,2.3,4)||(f>=.3?'g.whisper':0),dx:wig(g,.3,2.2,4,5)});A.seek();
  A.item('aunt',{id:m(a,.3,2.2)?'a.hush':m(f,.6,7)||f>=7?'a.hush':0,dx:wig(a,.3,2.2,3,7)});
  A.item('farmer',{id:flip(fr,['f.hips','f.hips2'],.3,2.3,6)||(f>=1?'f.hips2':0)});
  if(f>=.5){const k=ss(.5,1,f),k2=ss(1.2,1.7,f);if(A.on('grumble'))A.put('dots',786,646+sway(A,3,4),.8*k);if(A.on('aunt')&&k2>0)A.put('dots',1150,628+sway(A,3.4,4),.7*k2);}}},
// 10 一半給窮人
{bg:'bg.10',FT:7,sk:SP(1132,444,.55),
 st:{coins:S('coins',742,988,.9,seq([.3,'rattle'],[1,'clank'],[1.8,'rattle'])),zac:S('z.look',902,972,.62,seq([.3,'note',660],[1.1,'note',784])),granny:S('n.stand',1074,974,.6,seq([.4,'hey',300],[1.3,'hey',260])),yesus:S('y.stand',1262,970,.6,seq([.3,'note',523],[1,'note',659]))},
 fgo:()=>{play('note',660);[1.4,1.9,2.4,2.9,3.4,3.9].forEach(d=>later(d,()=>play('clank')));later(4.8,()=>play('hey',420));later(5.4,()=>play('win'));},
 draw(A){const k=A.e('coins'),z=A.e('zac'),n=A.e('granny'),y=A.e('yesus'),f=A.f;
  tap(A,'moon','moon',1000,300,.9,'窗外的月亮出來了。',['note',1047],{hop:14});
  tap(A,'jar','jar',712,382,.72,'大陶罐叩叩響。',['wood',240],{hop:14});
  A.item('coins',{id:m(k,.3,.8)?'coins.a':m(k,.8,1.8)?'coins.b':m(k,1.8,2.2)?'coins.a':f>=1?'coins.b':0});
  A.item('zac',{id:m(z,.3,1.3)?'z.vow':m(z,1.3,2.3)?'z.vow2':m(f,.2,4.8)?'z.vow':f>=4.8?'z.joy':0});
  A.item('yesus',{id:m(y,.3,2.3)?(Math.sin(y*6)>0?'y.nod':0):m(f,2,5)?'y.nod':f>=5?'y.bless':0});A.seek();
  A.item('granny',{id:m(n,.3,2.2)?'n.look':m(f,.6,1.8)?'n.look':m(f,1.8,4.8)?'n.full':f>=4.8?'n.joy':0});
  // 金幣一枚一枚跳進碗裡
  if(f>=1&&A.on('coins')&&A.on('granny'))for(let i=0;i<6;i++){const t=(f-1-i*.5)/.7;if(t<=0||t>=1)continue;A.put('coin',lerp(786,1074,t),lerp(936,806,t)-Math.sin(t*Math.PI)*190,.8,t*180);}}},
// 11 還他四倍
{bg:'bg.11',FT:7.4,sk:SP(1092,86,.55),
 st:{pouches:S('pouches',768,992,.78,seq([.2,'note',523],[.7,'note',587],[1.2,'note',659],[1.7,'note',698]),{T:2.8}),zac:S('z.give',950,970,.62,seq([.3,'clank'],[1.2,'hey',420])),farmer:S('f.stand',1114,970,.58,seq([.3,'hey',300],[1,'hop'])),aunt:S('a.stand',1272,974,.56,seq([.3,'hey',480],[.9,'wood',500],[1.4,'wood',500]))},
 fgo:()=>{[.6,1.6,2.6,3.6].forEach((d,i)=>later(d+.7,()=>{play('clank');play('note',523+i*80);}));later(5,()=>play('hey',420));later(5.8,()=>play('win'));},
 draw(A){const p=A.e('pouches'),z=A.e('zac'),fr=A.e('farmer'),a=A.e('aunt'),f=A.f;
  clouds(A,[['c1','cloud.p',900,224,.42]]);
  tap(A,'g1','grapes',716,128,1.1,'一串紫紫的葡萄。',['blip'],{swing:12});tap(A,'g2','grapes',1284,128,1.1,'葡萄甜甜的。',['blip'],{swing:12});
  tap(A,'jar','jar',666,888,.72,'水缸咕嚕咕嚕。',['gulu',3],{hop:14});
  A.item('zac',{id:m(z,.3,1.8)?'z.give2':m(f,.3,5)&&Math.sin(f*6.28)>0?'z.give2':0,dy:-hopA(z,1.8,2.3,1,18)});
  A.item('farmer',{id:m(fr,.3,2.2)?'f.joy':m(f,.6,4.8)?'f.reach':f>=4.8?'f.joy':0,dy:-hopA(fr,.3,1.6,2,24)-hopA(f,5,6.2,2,26)});A.seek();
  A.item('aunt',{id:flip(a,['a.clap','a.happy'],.3,2.2,7)||flip(f,['a.clap','a.happy'],4.6,6.8,7)||(f>=6.8?'a.clap':0)});
  // 四袋錢：數到哪一袋，那一袋跳起來；演出時一袋一袋跳到大叔腳邊
  const q=A.q('pouches');q.after=null;
  if(f>=.6&&A.on('pouches')){for(let i=0;i<4;i++){const t=ss(.6+i,1.3+i,f),x0=768+(i-1.5)*76*.78,x1=1048+i*52,x=lerp(x0,x1,t),y=lerp(992,1006,t)-Math.sin(t*Math.PI)*150;A.put('bag1',x,y,lerp(.78,.56,t));}
   q.after=()=>({img:'pouches',x:1126,y:1006,s:.56});}
  else A.item('pouches',{id:m(p,.2,.7)?'pouches.0':m(p,.7,1.2)?'pouches.1':m(p,1.2,1.7)?'pouches.2':m(p,1.7,2.2)?'pouches.3':0});}},
// 12 得救的一家
{bg:'bg.12',FT:7,sk:SP(902,396,.55),
 st:{grandpa:S('gp.stand',714,976,.58,seq([.3,'hey',260],[1.2,'hey',330])),zac:S('z.look',886,976,.62,seq([.3,'hop'],[.9,'hop'],[1.5,'hey',520])),yesus:S('y.stand',1054,968,.62,seq([.3,'note',660],[1.1,'note',880])),table:S('table',1256,988,.66,seq([.3,'clank'],[1,'yum']),{ts:1.05})},
 fgo:()=>{play('bell');later(.9,()=>play('note',784));later(1.6,()=>play('note',880));later(2.3,()=>play('note',988));later(3,()=>play('win'));later(4.4,()=>play('laugh'));later(5.4,()=>play('bell'));},
 draw(A){const g=A.e('grandpa'),z=A.e('zac'),y=A.e('yesus'),t=A.e('table'),f=A.f;
  tap(A,'s1','stars',716,214,1+sway(A,2.1,.05),'星星眨眨眼。',['note',1047],{hop:12});tap(A,'s2','star',1300,196,.8+sway(A,2.7,.05),'好亮的星星。',['note',1319],{hop:12});
  tap(A,'lan1',f>=.8?'lantern.a':'lantern',800,474,.9,'小燈籠搖一搖。',['bell'],{swing:12});tap(A,'lan2',f>=1.5?'lantern.a':'lantern',1180,472,.9,'燈籠亮亮的。',['bell'],{swing:12});
  if(f>=1.6){const k=ss(1.6,2.8,f);fade(A,k,()=>A.put('glow',1000,760,1.25));
   [[860,150,0],[1000,230,.4],[1140,140,.8],[760,330,1.2],[1250,330,1.6]].forEach(([x,y2,d])=>{const q=ss(2+d,2.8+d,f);if(q>0)A.put('star',x,y2,.55*q*(1+Math.sin(A.t*4+d*5)*.14));});}
  A.item('grandpa',{id:m(g,.3,2.2)?'gp.cheer':m(f,1.6,7)||f>=7?'gp.cheer':0,dy:-hopA(g,.3,1.5,2,16)});
  A.item('yesus',{id:m(y,.3,2.3)?'y.bless':m(f,.3,7)||f>=7?'y.bless':0});A.seek();
  A.item('zac',{id:flip(z,['z.joy','z.joy2'],.2,2.2,7)||flip(f,['z.joy','z.joy2'],1.8,5.6,6)||(f>=5.6?'z.joy':0),dy:-hopA(z,.2,2,3,48)-hopA(f,2,5,6,36)});
  A.item('table',{id:flip(t,['table.a','table.b'],.3,2.3,7)||flip(f,['table.a','table.b'],2.4,5,6),dy:-hopA(t,.3,1.3,2,10)});}}
]};BOOK(BK_);}

START();
