// 《創造天地》每一頁怎麼擺、怎麼演。文字在 story.json；圖在 animals.js、things.js、people.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,up=(e,a,b,h)=>arc(a,b,e)*h,hop=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0,cyc=(e,a,b,ids,r=7)=>m(e,a,b)?ids[Math.floor((e-a)*r)%ids.length]:0;
const seq=(e,a,step,ids)=>e>=a&&e<a+step*ids.length?ids[Math.floor((e-a)/step)]:0;
const seqs=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.8,...o});
const HG=(i,x,y,s=.95)=>({img:'hw.'+i,hap:'hw.'+i+'h',x,y,s,keep:1});
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const full=(A,id)=>{A.put(id,0,0);if(W>2000){A.put(id,2,0,1,0,1,-1);A.put(id,3998,0,1,0,1,-1);}};
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
// 貼好以後才有的光暈，跟貼紙分開畫
const glow=(A,id,s=1,dy=0,sy)=>{const q=A.q(id);q.on&&A.put('halo',q.x,q.y+dy,s,0,sy);};
const n_=A=>A.p.st.filter(q=>q.on).length;
const chime=(n,d=.6,a=0)=>()=>{for(let i=0;i<n;i++)later(a+i*d,()=>play('note',523*Math.pow(1.122,i)));};
const BK_={side:'#ead7b6',tray:'#9c7868',pages:[
// 1 起初
{bg:'bg.1',FT:6,dark:true,sk:HG(1,700,790),
 st:{wbig:S('wbig',808,892,.82,seqs([.2,'water'],[1.1,'dip'])),splash:S('splash',1218,880,.9,seqs([.3,'blip'],[.6,'blip'],[1.2,'dip'])),rings:S('rings',1000,998,.88,seqs([.2,'note',392],[.8,'note',440],[1.4,'note',523])),spirit:S('spirit',1000,560,1.12,seqs([.2,'blow'],[1.4,'note',330]),{T:3,ts:1.1})},
 fgo:()=>{play('blow');later(.8,()=>play('water'));later(2.4,()=>play('water'));later(4.4,()=>play('bell'));},
 draw(A){const w=A.e('wbig'),s=A.e('splash'),r=A.e('rings'),p=A.e('spirit'),f=A.f;
  tap(A,'crest','crest',726+sway(A,.6,10),420,.62,'小浪頭搖一搖。',['water'],{hop:26});
  tap(A,'bub','bub',1286,426+sway(A,1.1,8),.9,'啵啵，水泡泡。',['blip'],{hop:30});
  glow(A,'spirit',1.45,0,.5);
  A.item('spirit',{id:cyc(p,.2,2.8,['spirit.b','spirit.c','spirit'],5)||cyc(f,.3,4.4,['spirit.b','spirit.c','spirit'],4),dx:wig(p,.2,2.8,2,36)+wig(f,.3,4.4,2,50)});
  A.seek();
  A.item('wbig',{id:m(w,.4,2)||m(f,1,2.2)||m(f,3,4.2)?'wbig.b':0,dy:-up(w,.2,1.2,44)+up(w,1.2,2,14)-up(f,.8,2.4,40)-up(f,2.8,4.4,34)});
  A.item('splash',{id:cyc(s,.2,2,['splash.b','splash'],3)||cyc(f,1.2,3.6,['splash.b','splash'],2.5),dy:-up(s,.2,1,16)});
  A.item('rings',{id:cyc(r,.2,2.4,['rings.b','rings'],2.5)||cyc(f,.6,4,['rings.b','rings'],2),dy:-up(f,2,3.6,14)});}},
// 2 要有光
{bg:'bg.1',FT:6.5,dark:true,rate:1.4,endAt:3.6,sk:HG(2,1000,772),
 level:A=>A.on('light')?1:0,
 st:{night:S('night',790,338,.98,seqs([.2,'blow'],[1.2,'note',262])),light:S('light',1158,430,.92,seqs([.1,'bell'],[.7,'note',880],[1.3,'note',1047])),gwave:S('gwave',826,924,.92,seqs([.2,'water'],[1,'note',660])),glint:S('glint',1172,944,1.06,seqs([.2,'note',988],[.6,'note',1175],[1,'note',1319]))},
 fgo:()=>{play('bell');later(.8,()=>play('blow'));later(3.4,()=>play('note',262));later(3.9,()=>play('note',784));},
 draw(A){const n=A.e('night'),l=A.e('light'),g=A.e('gwave'),t=A.e('glint'),f=A.f,k=A.lev;
  fade(A,k,()=>full(A,'bg.2L'));
  // 光和黑暗分開：左邊回到深藍
  const d=f>=0?ss(.4,2.6,f):0;fade(A,d*.97,()=>A.clip(c=>{c.moveTo(-2000,-10);c.lineTo(990,-10);c.bezierCurveTo(1080,220,900,380,1000,560);c.bezierCurveTo(1100,740,930,860,1010,1020);c.lineTo(-2000,1020);c.closePath();},()=>full(A,'bg.1')));
  tap(A,'crest','crest',1300,716,.6,'小浪頭搖一搖。',['water'],{hop:26});
  tap(A,'bub','bub',702,620+sway(A,1.1,8),.85,'啵啵，水泡泡。',['blip'],{hop:30});
  A.seek();
  glow(A,'light',1.12);glow(A,'glint',.9,-60,.5);
  A.item('night',{id:cyc(n,.2,2.6,['night.b','night','night.c','night'],4)||cyc(f,1.6,4.4,['night.b','night','night.c','night'],3),dy:-up(n,.2,2.6,18)});
  A.item('light',{id:cyc(l,.2,2.4,['light.b','light'],3)||cyc(f,.6,3.6,['light.b','light'],2.4),dy:-up(l,.2,2.4,26),r:wig(l,.2,2.4,3,4)});
  A.item('gwave',{id:cyc(g,.2,2.2,['gwave.b','gwave'],3.5)||cyc(f,1.4,3.4,['gwave.b','gwave'],3),dx:up(g,.2,2.4,54),dy:-up(f,3.6,5,20)});
  A.item('glint',{id:cyc(t,.2,2.4,['glint.a','glint.b','glint.c'],6)||cyc(f,3.4,5.6,['glint.a','glint.b','glint.c'],5)});}},
// 3 水分開了
{bg:'bg.3',FT:6,rate:.7,endAt:3.4,sk:HG(3,706,790),
 level:A=>A.f>=0?1:A.on('air')?.72:0,
 st:{upw:S('upw',1000,262,1.12,seqs([.2,'dip'],[.9,'hop'])),air:S('air',1000,556,1.14,seqs([.2,'blow'],[1.3,'blow'])),downw:S('downw',940,944,1.08,seqs([.2,'water'],[1.2,'water'])),drops:S('drops',1270,884,.98,seqs([.2,'note',784],[.8,'note',880],[1.4,'note',988]))},
 fgo:()=>{play('water');later(1,()=>play('blow'));later(2.6,()=>play('dong'));},
 draw(A){const u=A.e('upw'),a=A.e('air'),d=A.e('downw'),r=A.e('drops'),f=A.f,k=A.lev;
  if(k>0)A.put('sky3',1000,556,1,0,k);
  tap(A,'bub','bub',708,640+sway(A,1.1,8),.8,'啵啵，水泡泡。',['blip'],{hop:30});
  tap(A,'crest','crest',1296,664+sway(A,.8,6),.6,'小浪頭搖一搖。',['water'],{hop:26});
  A.seek();
  A.item('upw',{id:cyc(u,.2,2.2,['upw.b','upw'],4)||cyc(f,.3,2.8,['upw.b','upw'],3),dy:up(u,.2,1.1,44)-up(u,1.1,2,14)-up(f,.4,3,48)});
  A.item('air',{id:cyc(a,.2,2.6,['air.a','air.b','air'],5)||cyc(f,.4,3.4,['air.a','air.b','air'],4),dx:up(a,.2,2.6,76),k:1+up(f,.8,3.4,.1)});
  A.item('downw',{id:cyc(d,.2,2.4,['downw.b','downw'],3)||cyc(f,.3,2.8,['downw.b','downw'],2.4),dy:-up(d,.2,1,22)+up(f,.4,3,30)});
  A.item('drops',{id:seq(r,.2,.36,['drops.a','drops.b','drops.c','drops.a','drops.b','drops.c'])||seq(f,2.6,.34,['drops.a','drops.b','drops.c','drops.a','drops.b','drops.c'])});}},
// 4 地露出來了
{bg:'bg.4',FT:6,rate:.8,endAt:3,sk:HG(4,700,770),
 level:A=>A.f>=0?1:(A.on('mount')+A.on('ground'))*.42,
 st:{mount:S('mount',1152,852,.94,seqs([.2,'heave'],[1,'dong'])),ground:S('ground',882,990,.96,seqs([.3,'wood',200],[.9,'wood',240])),rock:S('rock',792,930,1.02,seqs([.2,'wood',420],[.7,'wood',380],[1.2,'wood',420],[1.8,'wood',360])),sea:S('sea',1216,992,.72,seqs([.2,'water']),{ts:1.1})},
 fgo:()=>{play('water');later(.6,()=>play('heave'));later(1.4,()=>play('water'));later(3,()=>play('dong'));},
 draw(A){const t=A.e('mount'),g=A.e('ground'),r=A.e('rock'),s=A.e('sea'),f=A.f;
  fade(A,A.lev,()=>full(A,'land4'));
  tap(A,'crest','crest',694,564+sway(A,.8,6),.6,'小浪頭搖一搖。',['water'],{hop:26});
  tap(A,'bub','bub',880+sway(A,.7,8),590,.7,'啵啵，水泡泡。',['blip'],{hop:30});
  A.seek();
  A.item('mount',{sy:1+up(t,.2,2,.11)+up(f,.6,2.6,.09)});
  A.item('ground',{dy:-hop(g,.2,1.6,2,22)-hop(f,1.4,3,2,18)});
  if(m(g,.6,1.4))[-190,190].forEach(x=>A.lines(882+x,940,A.hump(.6,.8,1.1,1.4,g),'#8a5a34',x<0?2.6:-.5,x<0?3.7:.6));
  A.item('sea',{id:cyc(s,.2,2.2,['sea.b','sea'],3)||cyc(f,.4,3,['sea.b','sea'],3),dx:-up(s,.2,1.8,46)});
  A.item('rock',{dx:up(r,.2,2.4,130),r:wig(r,.2,2.4,6,9),dy:-hop(r,.2,2.4,4,10)});
  // 水往兩邊退
  if(m(f,.3,2.8)){const k=ss(.3,2.8,f),a=A.hump(.3,.7,2,2.8,f);fade(A,a,()=>{A.put('splash',1000-90-k*260,866,.5);A.put('splash',1000+90+k*260,866,.5);});}}},
// 5 長出來了
{bg:'bg.5',FT:6,rate:.6,endAt:3,sk:HG(5,902,752),
 level:A=>A.f>=0?1:n_(A)*.25,
 st:{ptree:S('ptree',1152,880,.82,seqs([.2,'puff'],[1,'puff'])),veg:S('veg',858,892,.95,seqs([.2,'pop'],[.8,'pop'],[1.4,'pop'])),grass:S('grass',824,1002,.86,seqs([.2,'puff'],[.8,'blip'])),peach:S('peach',1214,996,.84,seqs([.3,'pop'],[1,'bell'],[2.3,'wood',300]),{T:3})},
 fgo:()=>{play('pop');later(.7,()=>play('pop'));later(1.4,()=>play('pop'));later(3,()=>play('bell'));},
 draw(A){const t=A.e('ptree'),v=A.e('veg'),g=A.e('grass'),h=A.e('peach'),f=A.f;
  fade(A,A.lev,()=>full(A,'green5'));
  tap(A,'sprout','sprout',704,736,1,'小芽冒出來了。',['pop'],{hop:20});
  tap(A,'flw','flw',884,600,.8,'紅色的小花搖一搖。',['blip'],{hop:16});
  A.item('ptree',{id:cyc(t,.2,2.4,['ptree.b','ptree','ptree.c','ptree'],6)||cyc(f,.4,3.2,['ptree.b','ptree','ptree.c','ptree'],5),sy:1+up(f,.2,1.6,.05)});
  A.seek();
  A.item('veg',{id:seq(v,.2,.42,['veg.a','veg.b','veg.c','veg.a','veg.b','veg.c'])||seq(f,1,.36,['veg.a','veg.b','veg.c','veg.a','veg.b','veg.c'])});
  A.item('grass',{id:cyc(g,.2,2.4,['grass.b','grass','grass.c','grass'],6)||cyc(f,.3,3.4,['grass.b','grass','grass.c','grass'],5)});
  A.item('peach',{id:m(h,.35,2.4)?'peach.open':m(f,2.2,4.2)?'peach.open':0,dy:-up(h,.1,.7,26)-up(f,4.4,5,20)});}},
// 6 白天的大光
{bg:'bg.6',FT:6,endAt:3.2,sk:HG(6,1006,982,.9),
 st:{sun:S('sun',1188,332,.94,seqs([.2,'bell'],[1,'note',660],[1.7,'note',784])),otree:S('otree',816,906,.8,seqs([.2,'puff'],[1.1,'puff'])),sunf:S('sunf',1212,998,.9,seqs([.2,'note',523],[.8,'note',659],[1.4,'note',784])),glit:S('glit',1176,694,.86,seqs([.2,'note',988],[.6,'note',1175],[1,'note',1319]),{ts:1.1})},
 fgo:()=>{play('bell');later(1,()=>play('note',659));later(1.8,()=>play('note',784));later(2.6,()=>play('note',1047));},
 draw(A){const s=A.e('sun'),t=A.e('otree'),h=A.e('sunf'),g=A.e('glit'),f=A.f;
  tap(A,'cl1','cloud',760+sway(A,.1,20),186,.5,'白白的雲飄呀飄。',['puff'],{hop:10});
  tap(A,'flw','flw',1044,884,.7,'紅色的小花搖一搖。',['blip'],{hop:16});
  // 有太陽，樹下才有清楚的影子
  if(A.on('sun')&&A.on('otree')){const c=A.c;c.save();c.globalAlpha=.28;c.fillStyle='#2c5a2a';c.beginPath();c.ellipse(728+wig(t,.2,2.6,2,50)+wig(s,.2,2.6,2,40)+wig(f,.3,3.6,2,60),912,150,26,0,0,7);c.fill();c.restore();}
  A.item('glit',{id:cyc(g,.2,2.4,['glit.a','glit.b','glit.c'],6)||cyc(f,1,4,['glit.a','glit.b','glit.c'],5)});
  const q=A.q('sun');if(q.on){const rot=(s>=0?ss(.2,2.6,s)*360:0)+(f>=0?ss(.2,3.8,f)*360:0);A.put('sunr',q.x,q.y,q.s*(1+up(s,.2,2.6,.08)),rot);}
  A.item('sun',{id:q.on?'sunc':0,k:1+up(f,.4,3,.08)});
  A.item('otree',{id:cyc(t,.2,2.4,['otree.b','otree','otree.c','otree'],6)});
  A.seek();
  A.item('sunf',{id:seq(h,.2,.4,['sunf.a','sunf.b','sunf.c','sunf.a','sunf.b','sunf.c'])||seq(f,1.4,.36,['sunf.a','sunf.b','sunf.c','sunf.a','sunf.b','sunf.c'])});}},
// 7 晚上的小光
{bg:'bg.7',FT:6,dark:true,rate:.7,endAt:3.2,sk:HG(7,700,950),
 level:A=>A.f>=0?1:n_(A)*.25,
 st:{moon:S('moon',1200,332,1,seqs([.2,'bell'],[1,'note',587])),bstar:S('bstar',786,300,.96,seqs([.2,'note',1175],[.9,'note',1319])),sstars:S('sstars',990,530,1.06,seqs([.2,'note',784],[.55,'note',880],[.9,'note',988],[1.25,'note',1047],[1.6,'note',1175],[1.95,'note',1319])),mref:S('mref',1204,786,.95,seqs([.2,'water']))},
 fgo:()=>{chime(6,.45,.3)();later(3.2,()=>play('bell'));},
 draw(A){const o=A.e('moon'),b=A.e('bstar'),s=A.e('sstars'),r=A.e('mref'),f=A.f;
  fade(A,A.lev,()=>A.put('stars7',0,0));
  tap(A,'crest','crest',706,724,.55,'晚上的海，靜靜的。',['water'],{hop:24});
  tap(A,'tiny','bstar',1010,196+sway(A,1.3,4),.28,'小星星眨眨眼。',['note',1568],{hop:16});
  glow(A,'mref',.62,-86);glow(A,'moon',.82);glow(A,'bstar',.64);
  A.item('mref',{id:cyc(r,.2,2.4,['mref.b','mref','mref.c','mref'],4)||cyc(f,.6,3.8,['mref.b','mref','mref.c','mref'],3)});
  A.item('moon',{id:m(o,.3,2.3)||m(f,2.6,4.6)?'moon.b':0,r:wig(o,.2,2.4,3,13),dy:-up(f,2.6,4.6,26)});
  A.item('bstar',{id:m(b,.3,2.2)||m(f,3,4.6)?'bstar.b':0,r:b>=0?ss(.3,2.2,b)*360:0});
  const six=['sstars.0','sstars.1','sstars.2','sstars.3','sstars.4','sstars.5'];
  A.item('sstars',{id:seq(s,.2,.36,six)||seq(f,.3,.45,six)});
  A.seek();}},
// 8 水裡有誰
{bg:'bg.8',FT:6,endAt:2.8,sk:HG(8,1288,992,.9),
 st:{bfish:S('bfish',884,614,.9,seqs([.2,'water'],[1.4,'note',220]),{T:3.2}),school:S('school',1188,382,.94,seqs([.2,'blip'],[.7,'blip'],[1.2,'blip'])),jelly:S('jelly',1222,648,.94,seqs([.2,'hop'],[1,'hop'],[1.8,'hop'])),crab:S('crab',800,986,1.45,seqs([.2,'wood',520],[.45,'wood',520],[1,'wood',480],[1.25,'wood',480]),{ts:1.1})},
 fgo:()=>{play('water');later(1,()=>play('blip'));later(2,()=>play('hop'));later(3,()=>play('bell'));},
 draw(A){const b=A.e('bfish'),s=A.e('school'),j=A.e('jelly'),c=A.e('crab'),f=A.f;
  for(let i=0;i<5;i++){const x=[668,742,1052,1338,968][i],t=(A.t*42+i*190)%880;A.put('bub',x+Math.sin(A.t+i)*8,900-(A.t?t:i*190%880),.34+i%3*.08);}
  tap(A,'bub','bub',706,330+sway(A,1.1,10),.95,'啵啵，水泡泡。',['blip'],{hop:30});
  tap(A,'starfish','starfish',1090,968,.85,'小海星扭一扭。',['blip'],{swing:14});
  A.item('bfish',{id:cyc(b,.2,3,['bfish.b','bfish','bfish.c','bfish'],5)||cyc(f,.2,4.4,['bfish.b','bfish','bfish.c','bfish'],4),dx:up(b,.2,3,130)+up(f,.4,4.4,90),dy:wig(b,.2,3,2,-40)+wig(f,.4,4.4,2,-30)});
  A.item('school',{id:cyc(s,.2,2.6,['school.a','school','school.b','school'],5)||cyc(f,.2,4.4,['school.a','school','school.b','school'],4),dx:-up(s,.2,2.8,140)-up(f,.6,4.4,110)});
  A.item('jelly',{id:cyc(j,.2,2.4,['jelly.b','jelly'],2.6)||cyc(f,.4,3.6,['jelly.b','jelly'],2.4),dy:-up(j,.2,2.6,96)-up(f,.8,4,70)});
  A.seek();
  A.item('crab',{id:cyc(c,.2,2.4,['crab.w','crab'],3)||cyc(f,1,3.6,['crab.w','crab'],3),dx:wig(c,.2,2.6,2,66)+wig(f,1,4,2,40)});}},
// 9 天上有誰
{bg:'bg.9',FT:6,endAt:2.8,sk:HG(9,706,968,.9),
 st:{wbird:S('wbird',1158,352,.96,seqs([.2,'blow'],[.9,'blow'],[1.6,'blow']),{T:3}),bbird:S('bbird',786,642,.96,seqs([.2,'tweet'],[1,'tweet']),{ts:1.1}),rbird:S('rbird',990,633,.92,seqs([.2,'hop'],[.9,'tweet']),{ts:1.15}),nest:S('nest',1190,894,.9,seqs([.3,'wood',600],[.8,'wood',650],[1.3,'wood',700]))},
 fgo:()=>{play('tweet');later(.8,()=>play('tweet'));later(1.6,()=>play('tweet'));later(3,()=>play('bell'));},
 draw(A){const w=A.e('wbird'),b=A.e('bbird'),r=A.e('rbird'),n=A.e('nest'),f=A.f;
  tap(A,'cl1','cloud',760+sway(A,.1,20),300,.46,'白白的雲飄呀飄。',['puff'],{hop:10});
  tap(A,'crest','crest',966,760+sway(A,.8,5),.55,'浪花拍呀拍。',['water'],{hop:24});
  tap(A,'flw','flw2',928,988,.82,'紫色的小花搖一搖。',['blip'],{hop:16});
  A.item('nest',{id:cyc(n,.2,2.2,['nest.a','nest','nest.b','nest'],6)||cyc(f,1,2.8,['nest.a','nest','nest.b','nest'],5)});
  A.item('bbird',{id:m(b,.2,.8)||m(b,1.2,2)||m(f,.4,1.4)||m(f,2,3.2)?'bbird.sing':0,dy:-hop(b,.2,2,3,26)-hop(f,.4,3.2,4,22)});
  A.item('rbird',{id:cyc(r,.2,2.2,['rbird.up','rbird.dn'],6)||cyc(f,1,3,['rbird.up','rbird.dn'],6),dy:-up(r,.2,2.3,100)-up(f,1,3.2,70)});
  A.seek();
  const k=w>=0?ss(0,3,w):f>=0?ss(.4,4.4,f):0;
  A.item('wbird',{id:cyc(w,.2,2.8,['wbird.b','wbird.h'],5)||cyc(f,.4,4.4,['wbird.b','wbird.h'],4),dx:-Math.sin(k*Math.PI)*190,dy:-Math.sin(k*Math.PI*2)*80});}},
// 10 地上有誰
{bg:'bg.10',FT:6,endAt:2.8,sk:HG(10,996,690,.85),
 st:{lion:S('lion',800,818,.6,seqs([.3,'hey',140],[.9,'hey',120])),eleph:S('eleph',1178,818,.88,seqs([.3,'hey',260],[.7,'hey',330])),sheep:S('sheep',792,1000,.68,seqs([.2,'hey',420],[.7,'hop'],[1.3,'hey',390])),cow:S('cow',1170,1000,.84,seqs([.3,'hey',170],[1.2,'hey',150])),cater:S('cater',978,1002,.95,seqs([.2,'blip'],[.8,'blip'],[1.4,'blip']),{ts:1.3})},
 fgo:()=>{play('hey',140);later(.7,()=>play('hey',330));later(1.4,()=>play('hey',420));later(2.1,()=>play('hey',170));later(2.8,()=>play('blip'));later(3.6,()=>play('bell'));},
 draw(A){const l=A.e('lion'),e=A.e('eleph'),s=A.e('sheep'),c=A.e('cow'),t=A.e('cater'),f=A.f;
  A.put('sunr',744,190,.4);A.put('sunc',744,190,.4);
  tap(A,'bird',Math.sin(A.t*6)>0?'rbird.up':'rbird.dn',1010+sway(A,.5,14),430+sway(A,1.2,8),.6,'小鳥飛過去，啾啾！',['tweet'],{hop:30});
  tap(A,'bfly',Math.sin(A.t*9)>0?'bfly':'bfly.b',960+sway(A,.7,16),588+sway(A,1.6,10),.75,'蝴蝶飛呀飛。',['blip'],{hop:30});
  A.seek();
  A.item('lion',{id:m(l,.3,2.1)?'lion.roar':m(f,.2,1.6)?'lion.roar':m(f,3.4,5)?'lion.hap':0,dy:-hop(f,3.4,4.6,2,26)});
  if(m(l,.5,2.1))A.lines(884,660,A.hump(.5,.8,1.7,2.1,l),'#8a4a2a',-.7,.5);
  A.item('eleph',{id:m(e,.3,2.3)||m(f,.8,2.4)?'eleph.up':0,dy:-hop(e,.5,1.8,2,16)-hop(f,3.6,4.8,2,24)});
  A.item('sheep',{id:m(s,.2,2.2)||m(f,1.4,3)?'sheep.hap':0,dy:-hop(s,.2,2.2,3,54)-hop(f,1.4,4.6,5,44)});
  A.item('cow',{id:m(c,.3,2.2)||m(f,2,3.6)?'cow.moo':0,dy:-hop(f,3.8,5,2,22)});
  A.item('cater',{id:cyc(t,.2,2.6,['cater.b','cater'],3.4)||cyc(f,2.6,4.8,['cater.b','cater'],3),dx:up(t,.2,2.8,76)});}},
// 11 男人和女人
{bg:'bg.11',FT:6.4,endAt:3,sk:HG(11,1296,690,.85),
 st:{man:S('man',826,988,.68,seqs([.2,'hey',220],[.9,'hey',260])),woman:S('woman',1140,988,.68,seqs([.2,'hey',440],[.9,'note',784])),basket:S('basket',984,1004,.74,seqs([.2,'pop'],[.9,'wood',300]),{ts:1.15}),lamb:S('lamb',1290,996,.64,seqs([.3,'hey',520],[1.1,'yum']),{ts:1.3})},
 fgo:()=>{play('note',523);later(.7,()=>play('note',659));later(1.4,()=>play('note',784));later(2.4,()=>play('bell'));later(3.6,()=>play('hey',520));},
 draw(A){const a=A.e('man'),w=A.e('woman'),b=A.e('basket'),l=A.e('lamb'),f=A.f;
  A.put('sunr',1262,182,.4);A.put('sunc',1262,182,.4);
  A.sc('eleph',m(f,1,4)?'eleph.up':'eleph',718,748,.3,{say:'大象在遠遠的地方。',fx:['hey',260],hop:22});
  A.sc('cow',m(f,1.6,4.2)?'cow.moo':'cow',1262,790,.32,{say:'母牛哞哞叫。',fx:['hey',170],hop:22});
  A.sc('lion',m(f,2,4.4)?'lion.hap':'lion',976,746,.2,{say:'獅子乖乖坐著。',fx:['hey',140],hop:22});
  tap(A,'bird',Math.sin(A.t*6)>0?'rbird.up':'rbird.dn',1000+sway(A,.5,14),356+sway(A,1.2,8),.6,'小鳥飛過去，啾啾！',['tweet'],{hop:30});
  tap(A,'bfly',Math.sin(A.t*9)>0?'bfly':'bfly.b',704+sway(A,.7,14),498+sway(A,1.6,10),.75,'蝴蝶飛呀飛。',['blip'],{hop:30});
  A.item('man',{id:cyc(a,.2,2.4,['man.wave','man.wave2'],4)||(m(f,.2,3.6)?cyc(f,.2,3.6,['man.wave','man.wave2'],3):0)});
  A.item('woman',{id:cyc(w,.2,2.4,['woman.joy','woman.joy2'],3)||cyc(f,.5,3.8,['woman.joy','woman.joy2'],2.6)});
  A.seek();
  A.item('basket',{id:m(b,.3,.8)||m(b,1.2,1.7)||m(f,1.4,2)||m(f,2.6,3.2)?'basket.up':0,dy:-hop(b,.2,2,2,18)});
  A.item('lamb',{id:m(l,.3,2.2)?'lamb.eat':m(f,3.4,5.2)?'lamb.hap':0,dy:-hop(f,3.4,5.2,3,30)});}},
// 12 第七天
{bg:'bg.12',FT:7,endAt:3.6,sk:HG(12,904,592,.85),
 st:{mrest:S('man.rest',806,904,.66,seqs([.3,'hey',200],[1.4,'note',392])),wrest:S('woman.rest',1040,904,.66,seqs([.3,'note',523],[1,'note',659])),nap:S('lion.nap',1210,916,.54,seqs([.3,'hey',110],[1.5,'blow']),{T:3}),seven:S('seven',1000,1001,.92,chime(7,.32,.2),{T:3,ts:1.15})},
 fgo:()=>{chime(7,.6,.4)();later(5.2,()=>play('bell'));},
 draw(A){const a=A.e('mrest'),w=A.e('wrest'),n=A.e('nap'),s=A.e('seven'),f=A.f;
  tap(A,'bird','bbird',702,548,.5,'小鳥在樹上休息。',['tweet'],{hop:24});
  tap(A,'bfly',Math.sin(A.t*5)>0?'bfly':'bfly.b',1130+sway(A,.5,16),600+sway(A,1.1,10),.75,'蝴蝶慢慢飛。',['blip'],{hop:30});
  A.sc('sheep','sheep',1296,720,.34,{say:'綿羊也在休息。',fx:['hey',420],hop:18});
  A.sc('cow','cow',1052,596,.26,{say:'母牛也在休息。',fx:['hey',170],hop:18});
  A.item('mrest',{id:m(a,.3,2.2)?'man.stretch':0});
  A.item('wrest',{id:m(w,.3,2.2)?'woman.smile':m(f,4.8,6.6)?'woman.smile':0,dy:-up(w,.3,1.4,10)});
  A.item('nap',{id:m(n,.4,2.2)?'lion.yawn':0,sy:1+Math.sin(A.t*1.6)*.012});
  A.seek();
  const sv=['seven.0','seven.1','seven.2','seven.3','seven.4','seven.5','seven.6'];
  A.item('seven',{id:seq(s,.2,.34,sv)||seq(f,.4,.6,sv)});
  // 七朵花，一朵一天：天上一個一個冒出那一天造的
  if(f>=.4){const day=[[x=>A.put('light',x,0,.2)],[x=>A.put('upw',x,-8,.13),x=>A.put('downw',x,34,.12)],[x=>A.put('ptree',x,42,.19)],[x=>A.put('sun',x-6,6,.23),x=>A.put('moon',x+28,20,.2)],[x=>A.put('bfish',x+6,0,.24)],[x=>A.put('man',x-18,42,.13),x=>A.put('woman',x+18,42,.13)],[x=>A.put('hw.10',x,30,.95)]];
   day.forEach((d,i)=>{const t=.4+i*.6,k=ss(t,t+.4,f);if(k<=0)return;const x=730+i*90,y=(i%2?318:236),c=A.c;c.save();c.translate(x,y);c.scale(k*(1+arc(t,t+.6,f)*.18),k*(1+arc(t,t+.6,f)*.18));A.put('bubble7',0,0,.82);d.forEach(g=>g(0));c.restore();});}}},
]};
BOOK(BK_);}

START();
