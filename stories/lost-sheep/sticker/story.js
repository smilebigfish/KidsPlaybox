// 《迷失的小羊》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、animals.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const HG=(x,y,s=.72)=>({img:'hog',hap:'hog.h',x,y,s,keep:1});
const blink=(e,n,a,b,r=14)=>m(e,a,b)&&Math.sin((e-a)*r)>0?n:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const clouds=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*26,y,s,{hop:10,fx:['puff']}));
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
// 一圈飛出去再回來
const loop=(e,T,w,h)=>{if(e<0||e>=T)return[0,0,false];const a=ss(0,1,e/T)*Math.PI*2;return[Math.sin(a)*w,-(1-Math.cos(a))*h/2,e>.15&&e<T-.15];};
const fireflies=(A,list)=>list.forEach(([x,y],i)=>A.sc('ff'+i,'fly',x+Math.sin(A.t*.7+i*2)*10,y+Math.cos(A.t*.9+i)*8,1,{hop:30,fx:['note',900+i*80],say:'螢火蟲亮晶晶。'}));
const BK_={side:'#ead7b6',tray:'#7399b2',pages:[
// 1 耶穌說故事
{bg:'bg.1',FT:6,sk:HG(884,996,.66),
 st:{yesus:S('y.stand',1000,946,.64,seq([.3,'note',660],[1.2,'note',784])),tax:S('t.sad',760,962,.6,seq([.4,'hey',300],[1.4,'blip'])),aunt:S('a.sit',1240,972,.66,seq([.3,'hey',480],[1.2,'hey',520])),grumble:S('g.stand',1222,730,.4,seq([.3,'hey',170],[1,'hey',150]),{ts:1.3})},
 fgo:()=>{play('dong');later(1.2,()=>play('note',660));later(2,()=>play('note',784));later(3,()=>play('hey',170));later(4.4,()=>play('bell'));},
 draw(A){const y=A.e('yesus'),t=A.e('tax'),a=A.e('aunt'),g=A.e('grumble'),f=A.f;
  clouds(A,[['c1','cloud',760,250,.5],['c2','cloud.p',1240,330,.5]]);
  tap(A,'boat','boat',884+sway(A,.3,8),624+sway(A,1.3,4),.55,'小船在湖上搖啊搖。',['water'],{hop:12});
  tap(A,'bird',Math.sin(A.t*6)>0?'bird':'bird.up',1110+sway(A,.6,40),420+sway(A,1.7,12),.55,'小鳥飛過去，啾啾！',['tweet'],{hop:30});
  tap(A,'fl1','flw',668,985,.8,'紅色的小花搖一搖。',['blip'],{hop:14});
  A.item('grumble',{id:m(g,.3,2.2)?'g.whisper':m(f,2.6,6)||f>=6?'g.whisper':0,dx:wig(g,.3,2.2,4,5)});
  if(f>=.4)fade(A,A.hump(.4,1.4,5,6,f),()=>A.put('glow',1000,760,.9));
  A.item('yesus',{id:m(y,.3,1.3)?'y.talk':m(y,1.3,2.3)?'y.open':m(f,.2,2.2)?'y.open':m(f,2.2,6)||f>=6?'y.talk':0});A.seek();
  A.item('tax',{id:m(t,.4,2.2)?'t.up':m(f,.8,6)||f>=6?'t.up':0,dy:-hopA(t,.5,1.5,2,12)});
  A.item('aunt',{id:m(a,.3,1.9)?'a.joy':m(f,.6,6)||f>=6?'a.lean':0,dy:-hopA(a,.3,1.5,2,14)});}},
// 2 一百隻羊
{bg:'bg.2',FT:6,sk:HG(938,998,.62),
 st:{shep:S('s.stand',792,936,.6,seq([.3,'hey',300],[1.2,'hey',380])),ram:S('ram.stand',1150,796,.9,seq([.2,'hey',130],[1,'hop'])),ewe:S('ewe.stand',1066,962,.92,seq([.4,'hey',260],[1.4,'yum'])),lamb:S('lamb.jump',1282,978,.64,seq([.2,'hey',520],[.7,'hop'],[1.3,'hop']),{ts:1.25})},
 fgo:()=>{play('hey',300);[.7,1.4,2.1].forEach((d,i)=>later(d,()=>play('hop')));later(3,()=>play('hey',130));later(3.5,()=>play('hey',260));later(4,()=>play('hey',520));later(4.8,()=>play('bell'));},
 draw(A){const s=A.e('shep'),r=A.e('ram'),w=A.e('ewe'),l=A.e('lamb'),f=A.f;
  clouds(A,[['c1','cloud',760,300,.42],['c2','cloud',1230,160,.62]]);
  tap(A,'bird',Math.sin(A.t*6)>0?'bird':'bird.up',1010+sway(A,.5,10),360+sway(A,1.2,6),.55,'小鳥說早安。',['tweet'],{hop:30});
  tap(A,'fl1','flw',668,880,.72,'小花跟你說早安。',['blip'],{hop:14});
  A.item('ram',{id:m(r,.3,2)?'ram.happy':m(f,.6,5)?'ram.happy':0,dy:-hopA(r,.4,1.6,2,40)-hopA(f,2.6,4,2,36)});
  A.item('shep',{id:m(s,.3,2.3)?(Math.sin(s*8)>0?'s.wave':'s.wave2'):m(f,0,3.4)?(Math.sin(f*7)>0?'s.wave':'s.wave2'):f>=3.4?'s.wave':0});A.seek();
  A.item('ewe',{id:m(w,.4,1.9)?'ewe.eat':m(f,2,3.4)?'ewe.happy':f>=3.4?'ewe.happy':0,dy:-hopA(f,3,4.6,2,30)});
  A.item('lamb',{id:m(l,.2,2.2)?'lamb.happy':0,dy:-hopA(l,.2,2.2,3,46)-hopA(f,.6,3.6,5,52),dx:wig(l,.2,2.2,2,-22)});}},
// 3 小羊走遠了
{bg:'bg.3',FT:7,sk:HG(720,990,.66),
 st:{bfly:S('bfly',1226,450,1.2,seq([.2,'blip'],[1,'blip'],[1.8,'blip']),{ts:.85,T:2.8}),lamb:S('lamb.stand',1190,952,.72,seq([.3,'hey',520],[1,'hop'],[1.6,'hop']),{ts:1.15}),ewe:S('ewe.eat',806,928,.94,seq([.3,'yum'])),bush:S('bush',1064,782,1,seq([.2,'puff'],[1.1,'puff']),{ts:.95})},
 fgo:()=>{play('blip');later(1,()=>play('hop'));later(1.7,()=>play('hop'));later(2.4,()=>play('hop'));later(3.4,()=>play('puff'));later(4.6,()=>play('yum'));later(5.6,()=>play('dong'));},
 draw(A){const b=A.e('bfly'),l=A.e('lamb'),w=A.e('ewe'),u=A.e('bush'),f=A.f;
  clouds(A,[['c1','cloud',800,320,.4],['c2','cloud',1180,200,.5]]);
  tap(A,'bird',Math.sin(A.t*6)>0?'bird':'bird.up',880+sway(A,.5,10),420+sway(A,1.2,6),.55,'小鳥唱歌給你聽。',['tweet'],{hop:30});
  tap(A,'fl1','flw',952,992,.8,'花兒點點頭。',['blip'],{hop:14});tap(A,'fl2','flw',1336,870,.7,'這朵花好香。',['blip'],{hop:14});
  A.item('ewe',{id:m(w,.4,1.9)?(Math.sin(w*9)>0?'ewe.happy':'ewe.stand'):m(f,4.4,6)?'ewe.happy':0});
  // 蝴蝶：演完往樹叢後面飛遠
  const q=A.q('bfly');q.after=null;const go=f>=0?ss(.3,3.4,f):0;
  if(go>0&&A.on('bfly')){const x=lerp(1226,1300,go),y=lerp(450,610,go)+Math.sin(f*5)*24;A.put(Math.sin(A.t*12)>0?'bfly':'bfly.b',x,y,1.2-go*.45);q.after=()=>({x,y,s:1.2-go*.45});}
  else{const[dx,dy,fly]=loop(b,2.6,-92,130);A.item('bfly',{id:(Math.sin(A.t*(fly?16:5))>0?0:'bfly.b'),dx:dx+sway(A,1.1,10),dy:dy+sway(A,2.3,10)});}
  // 小羊追過去，躲到樹叢後面
  const ql=A.q('lamb');ql.after=null;const run=f>=0?ss(1,4.6,f):0;
  if(run>0&&A.on('lamb')){const x=lerp(1190,1146,run),y=lerp(952,692,run),s=lerp(.72,.44,run);A.put(f<4.6?'lamb.jump':'lamb.happy',x,y-hopA(f,1,4.6,5,46),s);ql.after=()=>({img:'lamb.happy',x,y,s});}
  A.item('bush',{id:m(u,.2,2.2)||m(f,3.8,5.4)?(Math.sin(A.t*14)>0?'bush.b':'bush.c'):0});
  A.seek();
  if(!(run>0&&A.on('lamb')))A.item('lamb',{id:m(l,.3,2.2)?'lamb.jump':0,dy:-hopA(l,.3,2.2,3,50),dx:wig(l,.3,2.3,1,-40)});}},
// 4 少了一隻
{bg:'bg.4',FT:6.4,sk:HG(1140,996,.62),
 st:{shep:S('s.stand',1244,958,.6,seq([.4,'note',523],[1,'note',587],[1.6,'note',659]),{T:2.8}),ram:S('ram.stand',784,952,.84,seq([.2,'hey',130],[.8,'hop'])),ewe:S('ewe.stand',986,976,.88,seq([.3,'hey',270],[1.3,'hey',250])),flock:S('flock',878,786,.82,seq([.2,'hey',330],[.8,'hey',260],[1.4,'hey',420]),{ts:.9})},
 fgo:()=>{play('note',523);later(.8,()=>play('note',587));later(1.6,()=>play('note',659));later(2.6,()=>play('dong'));later(3.6,()=>play('hey',270));later(4.6,()=>play('hey',200));},
 draw(A){const s=A.e('shep'),r=A.e('ram'),w=A.e('ewe'),k=A.e('flock'),f=A.f;
  clouds(A,[['c1','cloud.p',790,330,.4],['c2','cloud.v',1220,220,.55]]);
  tap(A,'bird',Math.sin(A.t*3)>.6?'bird.sing':'bird',662,748,.5,'小鳥停在石牆上。',['tweet'],{hop:28});
  A.item('flock',{id:m(k,.2,.8)?'flock.a':m(k,.8,1.4)?'flock.b':m(k,1.4,2.2)?'flock.c':m(f,.3,1)?'flock.a':m(f,1,1.8)?'flock.b':m(f,1.8,2.6)?'flock.c':0});
  A.item('ram',{id:m(r,.3,2)?'ram.happy':f>=3?'ram.worry':0,dy:-hopA(r,.3,1.5,2,38)});
  A.item('shep',{id:m(s,.3,.9)?'s.count':m(s,.9,1.6)?'s.count2':m(s,1.6,2.5)?'s.think':m(f,.2,.9)?'s.count':m(f,.9,1.7)?'s.count2':m(f,1.7,2.6)?'s.count':f>=2.6&&f<4.4?'s.lost':f>=4.4?'s.lost2':0,dy:-hopA(f,2.6,3,1,22)});A.seek();
  A.item('ewe',{id:m(w,.3,2.2)?(Math.sin(w*6)>0?'ewe.worry':'ewe.call'):f>=3.4?(Math.sin(f*5)>0?'ewe.worry':'ewe.call'):0,dx:wig(w,.3,2.3,3,14)});}},
// 5 出發去找
{bg:'bg.5',FT:6.6,dark:true,sk:HG(1150,996,.64),
 st:{lamp:S('lamp',706,860,.95,seq([.2,'blip'],[.8,'bell']),{ts:1.1}),shep:S('s.stand',978,956,.62,seq([.3,'wood',300],[.9,'wood',330],[1.6,'hey',300])),flock:S('flock.lie',910,752,.92,seq([.3,'hey',300],[1.3,'hey',340]),{ts:.95}),ewe:S('ewe.stand',1252,962,.86,seq([.3,'hey',270],[1.1,'hey',290]))},
 fgo:()=>{play('wood',300);[.6,1.2,1.8,2.4,3].forEach((d,i)=>later(d,()=>play('wood',300+i%2*30)));later(3.8,()=>play('hey',270));later(4.6,()=>play('hey',320));later(5.6,()=>play('bell'));},
 draw(A){const l=A.e('lamp'),s=A.e('shep'),k=A.e('flock'),w=A.e('ewe'),f=A.f;
  for(const[n,x,y]of[['s1',760,190],['s2',1010,130],['s3',1260,230]])tap(A,n,'stars3',x,y,.3+sway(A,2+x%3,.03),'星星出來了。',['note',1047],{hop:12});
  tap(A,'sap','sap',1330,800,.8,'小樹搖一搖。',['puff'],{swing:8,hop:8});
  A.item('flock',{id:m(k,.3,2.2)?'flock.lie2':m(f,3.8,5.4)?'flock.lie2':0});
  if(A.on('lamp')){const g=(l>=0?A.hump(0,.6,1.8,2.6,l):0);A.put('warm',706,790,.9+g*.5);}
  A.item('lamp',{id:m(l,.2,2.2)?'lamp.b':0});
  A.item('ewe',{id:m(w,.3,2.2)?(Math.sin(w*7)>0?'ewe.call':'ewe.worry'):m(f,3.6,5.6)?'ewe.call':0,dy:-hopA(w,.3,1.5,2,16)});A.seek();
  const q=A.q('shep');q.after=null;const go=f>=0?ss(.4,5,f):0;
  if(go>0&&A.on('shep')){const x=lerp(978,1116,go),y=lerp(956,806,go),z=lerp(.62,.4,go);A.put(f<5&&Math.sin(f*8)>0?'s.go2':'s.go',x,y-(f<5?Math.abs(Math.sin(f*8))*14:0),z);q.after=()=>({img:'s.go',x,y,s:z});}
  else A.item('shep',{id:m(s,.3,1.6)?(Math.sin(s*10)>0?'s.go':'s.go2'):m(s,1.6,2.4)?'s.go':0,dy:-hopA(s,.3,1.6,4,14),dx:wig(s,.3,2.3,1,34)});}},
// 6 石頭後面
{bg:'bg.6',FT:6,sk:HG(1224,998,.6),
 st:{shep:S('s.stand',754,950,.62,seq([.4,'hey',300],[1.3,'hey',380])),rock:S('rock',1062,938,.98,seq([.2,'wood',180],[.9,'wood',160]),{ts:.95}),bunny:S('bunny',1282,958,.86,seq([.3,'hop'],[1,'squeak']),{ts:1.2}),lizard:S('lizard',936,996,.92,seq([.3,'squeak'],[1.2,'blip']),{ts:1.2})},
 fgo:()=>{play('hey',300);later(.7,()=>play('hey',380));later(1.7,()=>play('hop'));later(2.6,()=>play('squeak'));later(3.6,()=>play('wood',180));later(4.8,()=>play('dong'));},
 draw(A){const s=A.e('shep'),r=A.e('rock'),b=A.e('bunny'),z=A.e('lizard'),f=A.f;
  clouds(A,[['c1','cloud',820,230,.45],['c2','cloud',1260,160,.55]]);
  tap(A,'hawk','hawk',1010+Math.sin(A.t*.4)*26,330+Math.sin(A.t*.8)*10,.9,'老鷹在天上轉圈圈。',['tweet'],{hop:34});
  tap(A,'g1','drygrass',660,868,.85,'乾草沙沙響。',['puff'],{swing:14});tap(A,'g2','drygrass',1356,856,.8,'乾草搖一搖。',['puff'],{swing:14});
  A.item('rock',{r:wig(r,.2,2,8,4)+wig(f,2.8,3.8,6,3)});
  A.item('shep',{id:m(s,.3,1.1)?'s.look':m(s,1.1,2.4)?'s.call':m(f,0,.7)?'s.call':m(f,.7,1.6)?'s.call2':m(f,1.6,3.4)?'s.look':f>=3.4?'s.think':0});A.seek();
  A.item('bunny',{id:m(b,.3,2.1)?'bunny.up':m(f,1.6,3.6)?'bunny.up':f>=3.6?'bunny.h':0,dy:-hopA(b,.3,1.7,3,70)-hopA(f,1.6,3.6,3,80)});
  A.item('lizard',{id:m(z,.2,2.2)?(Math.sin(z*9)>0?'lizard2':'lizard'):m(f,3.4,5)&&Math.sin(f*9)>0?'lizard2':0,dx:wig(z,.2,2.4,1,24)});}},
// 7 爬上山坡
{bg:'bg.7',FT:6.6,dark:true,sk:HG(1134,996,.62),
 st:{shep:S('s.climb',822,956,.62,seq([.3,'heave'],[1.2,'heave'])),bird:S('bird',1004,372,1.2,seq([.2,'tweet'],[1,'tweet'],[1.8,'tweet']),{ts:1.15,T:2.8}),tree:S('tree',1230,948,.92,seq([.2,'puff'],[1,'creak']),{ts:.9})},
 fgo:()=>{[.4,1.2,2,2.8].forEach(d=>later(d,()=>play('heave')));later(1,()=>play('tweet'));later(3,()=>play('tweet'));later(5,()=>play('dong'));},
 draw(A){const s=A.e('shep'),b=A.e('bird'),t=A.e('tree'),f=A.f;
  clouds(A,[['c1','cloud.v',800,520,.42],['c2','cloud.p',1180,250,.55]]);
  tap(A,'fl1','flw',996,985,.7,'山上的小花點點頭。',['blip'],{hop:14});tap(A,'fl2','flw',660,890,.75,'小花搖啊搖。',['blip'],{hop:14});
  tap(A,'st1','stars3',780,190,.34,'第一顆星星出來了。',['note',1047],{hop:12});
  A.item('tree',{id:m(t,.2,2.3)?(Math.sin(t*9)>0?'tree.b':'tree.c'):0});
  const q=A.q('shep');q.after=null;const go=f>=0?ss(.3,5,f):0;
  if(go>0&&A.on('shep')){const x=lerp(822,1080,go),y=lerp(956,800,go)-(f<5?Math.abs(Math.sin(f*7))*16:0),z=lerp(.62,.42,go);A.put(f<5&&Math.sin(f*7)>0?'s.climb2':'s.climb',x,y,z);q.after=()=>({img:'s.climb',x,y:lerp(956,800,go),s:z});}
  else A.item('shep',{id:m(s,.3,.8)||m(s,1.2,1.7)?'s.climb2':0,dy:-hopA(s,.3,2.2,4,20),dx:wig(s,.3,2.4,1,36)});A.seek();
  const bt=f>=.6?f-.6:-1,[dx,dy,flying]=bt>=0?loop(bt,4,-300,140):loop(b,2.6,-230,110);
  A.item('bird',{id:flying?(Math.sin(A.t*18)>0?'bird.up':'bird.sing'):m(f,4.6,6)?'bird.sing':0,dx,dy:dy+sway(A,2,6)});}},
// 8 天黑了
{bg:'bg.8',FT:6.4,dark:true,sk:HG(1262,996,.62),
 st:{moon:S('moon',774,250,.95,seq([.2,'bell']),{ts:1.15}),stars:S('stars',1190,222,1.05,seq([.2,'note',880],[.7,'note',1047],[1.2,'note',1319]),{ts:.9}),owl:S('owl',1256,560,.84,seq([.3,'owl'],[1.4,'owl']),{ts:1}),shep:S('s.lamp',872,964,.62,seq([.3,'hey',260],[1.2,'bell']))},
 fgo:()=>{play('bell');later(.8,()=>play('note',880));later(1.6,()=>play('owl'));later(2.8,()=>play('hey',380));later(4,()=>play('hey',300));later(5.2,()=>play('dong'));},
 draw(A){const mo=A.e('moon'),st=A.e('stars'),o=A.e('owl'),s=A.e('shep'),f=A.f;
  fireflies(A,[[690,760],[1130,780],[1300,700],[1000,840]]);
  tap(A,'brook','ripple',1120,884,1,'小河咕嚕咕嚕流。',['gulu',3],{hop:10});
  if(A.on('moon')){const g=(mo>=0?A.hump(0,.7,1.8,2.6,mo):0)+(f>=0?ss(.2,1.4,f):0);if(g>0)fade(A,clamp(g),()=>A.put('glow',768,250,.6));}
  A.item('moon',{id:m(mo,.2,2.2)||m(f,.3,2.4)?'moon2':0,r:wig(mo,.2,2.3,4,12)+sway(A,.7,2)});
  A.item('stars',{id:m(st,.2,2.3)?(Math.sin(st*12)>0?'stars2':'stars3'):f>=.6&&Math.sin(f*7)>0?'stars2':0,k:1+sway(A,2.1,.03)});
  A.item('owl',{id:m(o,.3,.8)?'owl.b':m(o,.8,1.6)?'owl.r':m(o,1.6,2.2)?'owl.b':m(f,1.6,2.4)?'owl.r':m(f,2.4,3)?'owl.b':m(f,3,4)?'owl.l':0,dy:-hopA(o,.3,1,1,14)});
  if(A.on('shep')){const up=m(s,.4,2)||m(f,1.4,4.6),lx=872+(up?77:86),ly=up?964-512*.62:964-319*.62;A.put('warm',lx,ly,up?1.5:1.05+sway(A,6,.02));}
  A.seek();
  A.item('shep',{id:m(s,.4,2)?'s.lamp2':m(f,1.4,4.6)?'s.lamp2':f>=4.6?'s.lamp3':0});}},
// 9 咩咩聲
{bg:'bg.9',FT:7,endAt:4,say:'樹叢裡，有咩咩的聲音。',dark:true,sk:HG(1276,996,.6),
 st:{lamb:S('stuck',1166,952,.94,seq([.2,'hey',520],[1,'hey',480],[1.8,'puff']),{ts:.92}),shep:S('s.kneel',892,962,.68,seq([.3,'puff'],[1,'hey',300])),lamp:S('lamp',708,988,.86,seq([.2,'blip'],[.8,'bell']),{ts:1.15})},
 fgo:()=>{play('hey',520);later(1,()=>play('puff'));later(1.8,()=>play('puff'));later(2.6,()=>play('pop'));later(3.4,()=>play('bell'));later(4,()=>play('win'));},
 draw(A){const l=A.e('lamb'),s=A.e('shep'),p=A.e('lamp'),f=A.f;
  fireflies(A,[[700,640],[980,560],[1320,620],[1060,700]]);
  tap(A,'moonb','cloud.n',850,250,.45,'雲慢慢飄過月亮。',['puff'],{hop:10});
  if(A.on('lamp')){const g=(p>=0?A.hump(0,.6,1.8,2.6,p):0)+(f>=0?ss(0,1,f):0);A.put('warm',708,912,1+clamp(g)*1.1);}
  A.item('lamp',{id:m(p,.2,2.2)||m(f,0,7)||f>=7?'lamp.b':0});
  const out=f>=2.6&&A.on('lamb')&&A.on('shep');
  const q=A.q('lamb');q.after=null;
  if(out){A.put('bush.empty',1166+wig(f,2.6,3.6,6,6),952,.94);q.after=()=>({img:'bush.empty',x:1166,y:952,s:.94});}
  else A.item('lamb',{id:m(l,.3,2)?'stuck.call':m(f,0,2.6)&&Math.sin(f*7)>0?'stuck.call':0,dx:wig(l,.2,1.8,6,8)+wig(f,1,2.6,8,8)});
  A.seek();
  // 抱起小羊
  const qs=A.q('shep');qs.after=null;
  if(out){const a=ss(2.6,3.6,f),x=lerp(930,972,a),y=962,z=lerp(.6,.66,ss(2.6,3,f));A.put(f<3.6||Math.sin(f*4)>0?'s.hug':'s.hug2',x,y-hopA(f,3.6,4.8,2,18),z);qs.after=()=>({img:'s.hug',x,y,s:z});}
  else A.item('shep',{id:m(s,.3,2.1)?'s.kneel2':m(f,.6,2.6)?'s.kneel2':0});}},
// 10 扛在肩上
{bg:'bg.10',FT:7,sk:HG(690,992,.64),
 st:{carry:S('carry',960,968,.68,seq([.3,'hey',300],[1,'hey',520],[1.7,'hop'])),sun:S('sun',1232,250,.84,seq([.2,'bell']),{ts:1}),bird:S('bird',772,350,1.05,seq([.2,'tweet'],[.9,'tweet']),{ts:1.2,T:2.8}),bfly:S('bfly',1262,742,1,seq([.2,'blip'],[1.2,'blip']),{ts:1.1,T:2.8})},
 fgo:()=>{play('win');[.6,1.3,2,2.7,3.4].forEach((d,i)=>later(d,()=>play('hop')));later(1,()=>play('tweet'));later(2.4,()=>play('hey',520));later(4.2,()=>play('tweet'));later(5,()=>play('bell'));},
 draw(A){const c=A.e('carry'),s=A.e('sun'),b=A.e('bird'),y=A.e('bfly'),f=A.f;
  clouds(A,[['c1','cloud.p',760,180,.45],['c2','cloud',1020,330,.42]]);
  tap(A,'fl1','flw',1340,900,.85,'花兒跟你們打招呼。',['blip'],{hop:14});tap(A,'fl2','flw',664,884,.75,'小花開了。',['blip'],{hop:14});
  tap(A,'house','warm',1262,650,.35,'家就在前面了。',['bell'],{hop:6});
  if(A.on('sun'))A.put('sunr',1232,250-hopY(A.q('sun')),.84,(s>=0?ss(0,2.3,s)*360:0)+(f>=.4?ss(.4,3,f)*360:sway(A,.8,3)));
  A.item('sun',{id:'sunf',k:1+(s>=0?A.hump(0,.6,1.6,2.5,s)*.12:0)});
  A.item('carry',{id:m(c,.3,2.3)?(Math.sin(c*6)>0?'carry2':'carry3'):m(f,.2,5)?(Math.sin(f*5)>0?'carry2':'carry3'):f>=5?'carry2':0,dy:-hopA(c,.3,2.1,4,22)-hopA(f,.3,4.9,8,24),dx:wig(f,.3,5,2,40)});A.seek();
  {const bt=f>=.8?f-.8:-1,[dx,dy,fly]=bt>=0?loop(bt,3.6,100,150):loop(b,2.6,88,120);A.item('bird',{id:fly?(Math.sin(A.t*18)>0?'bird.up':'bird.sing'):0,dx,dy:dy+sway(A,2,6)});}
  {const bt=f>=1.4?f-1.4:-1,[dx,dy,fly]=bt>=0?loop(bt,3.6,-90,170):loop(y,2.6,-80,120);A.item('bfly',{id:Math.sin(A.t*(fly?16:5))>0?0:'bfly.b',dx:dx+sway(A,1.1,8),dy:dy+sway(A,2.3,10)});}}},
// 11 一起歡喜
{bg:'bg.11',FT:7,sk:HG(668,996,.62),
 st:{shep:S('s.stand0',1006,934,.58,seq([.3,'hey',300],[1.1,'hey',380])),friend:S('f.stand',768,960,.56,seq([.3,'hey',480],[1,'yum'])),grandpa:S('gp.stand',1262,950,.56,seq([.3,'wood',500],[.8,'wood',500],[1.3,'wood',500],[1.8,'hey',200])),kid:S('k.stand',1140,990,.62,seq([.3,'hey',560],[1,'hop']),{ts:1.15}),lamb:S('lamb.stand',894,1000,.6,seq([.2,'hey',520],[.9,'hop'],[1.5,'hop']),{ts:1.35})},
 fgo:()=>{play('win');later(1,()=>play('laugh'));[1.6,2.2,2.8,3.4].forEach(d=>later(d,()=>play('wood',500)));later(3,()=>play('hey',420));later(4.6,()=>play('win'));},
 draw(A){const s=A.e('shep'),fr=A.e('friend'),g=A.e('grandpa'),k=A.e('kid'),l=A.e('lamb'),f=A.f;
  clouds(A,[['c1','cloud',760,230,.45],['c2','cloud',1240,280,.42]]);
  [[770,424,'f1'],[1180,420,'f2']].forEach(([x,y,n],i)=>A.sc(n,Math.sin(A.t*4+i)>0?'flag.a':'flag.b',x,y,.8,{hop:14,fx:['note',700+i*90],say:'彩旗飄呀飄。'}));
  [[900,330],[1140,300]].forEach(([x,y],i)=>tap(A,'dv'+i,Math.sin(A.t*7+i)>0?'dove':'dove.up',x+sway(A,.5+i*.1,8),y+sway(A,1.2,6),.55,'鴿子咕咕叫。',['tweet'],{hop:30}));
  const all=f>=1&&f<6;
  A.item('shep',{id:m(s,.3,2.2)?(Math.sin(s*7)>0?'s.joy':'s.joy2'):all?(Math.sin(f*6)>0?'s.joy':'s.joy2'):f>=6?'s.joy':0,dy:-hopA(s,.3,1.7,2,26)-hopA(f,1,4,4,28)});
  A.item('friend',{id:m(fr,.3,2)||m(f,.4,3)?'f.give':0,dx:wig(fr,.3,2.2,1,18)});
  A.item('grandpa',{id:m(g,.3,2.3)?(Math.sin(g*12)>0?'gp.clap':'gp.clap2'):all?(Math.sin(f*11)>0?'gp.clap':'gp.clap2'):f>=6?'gp.clap2':0});A.seek();
  A.item('kid',{id:m(k,.3,2.2)?(Math.sin(k*9)>0?'k.wave':'k.wave2'):all?(Math.sin(f*8)>0?'k.wave':'k.wave2'):f>=6?'k.wave':0,dy:-hopA(k,.3,1.9,3,40)-hopA(f,1.2,5,6,40)});
  A.item('lamb',{id:m(l,.2,2.2)?'lamb.jump':m(f,.6,4.6)?'lamb.jump':f>=4.6?'lamb.happy':0,dy:-hopA(l,.2,2.1,3,52)-hopA(f,.6,4.6,6,52)});}},
// 12 天上也歡喜
{bg:'bg.12',FT:7,sk:HG(884,996,.66),
 st:{yesus:S('y.stand',1000,946,.64,seq([.3,'note',660],[1.2,'note',880])),light:S('light',1000,236,.98,seq([.2,'bell'],[1,'bell']),{ts:.82,T:3}),tax:S('t.pray',760,964,.6,seq([.4,'hey',380],[1.4,'note',784])),aunt:S('a.sit',1240,974,.66,seq([.3,'hey',480],[1.2,'hey',520]))},
 fgo:()=>{play('bell');later(1,()=>play('note',784));later(1.6,()=>play('note',880));later(2.2,()=>play('note',988));later(3,()=>play('win'));later(4.6,()=>play('bell'));},
 draw(A){const y=A.e('yesus'),l=A.e('light'),t=A.e('tax'),a=A.e('aunt'),f=A.f;
  tap(A,'boat','boat',884+sway(A,.3,8),624+sway(A,1.3,4),.55,'小船搖回家。',['water'],{hop:12});
  tap(A,'bird',Math.sin(A.t*6)>0?'bird':'bird.up',1276+sway(A,.6,8),500+sway(A,1.2,6),.55,'小鳥也好開心。',['tweet'],{hop:30});
  A.put('g.look',1220,730,.34);A.hit('gg',1150,520,140,190,['hey',200],'他們也抬頭看天上。');
  if(A.on('light')){const g=(l>=0?A.hump(0,.9,1.8,3,l):0),h=f>=0?ss(.3,2,f):0;fade(A,clamp(.35+g*.65+h),()=>A.put('beam',1000,240,1,0,.82));if(g+h>0)fade(A,clamp(g+h),()=>A.put('glow',1000,740,1.1));}
  A.item('light',{id:m(l,.2,2.4)||m(f,.3,3.6)?'light2':0,k:1+sway(A,1.6,.025)});
  if(f>=1.2)[[700,300,0],[860,150,.3],[1150,140,.6],[1300,320,.9],[720,470,1.2],[1290,480,1.5]].forEach(([x,y,d])=>{const z=ss(1.2+d,2+d,f);if(z>0)A.put('stars3',x,y,.34*z*(1+Math.sin(A.t*4+d*5)*.12));});
  A.item('yesus',{id:m(y,.3,2.2)?'y.up':m(f,.3,2.6)?'y.up':f>=2.6?'y.bless':0});A.seek();
  A.item('tax',{id:m(t,.3,2.2)?'t.joy':m(f,1.4,7)||f>=7?'t.joy':0,dy:-hopA(t,.3,1.7,2,26)-hopA(f,2,4.4,4,24)});
  A.item('aunt',{id:m(a,.3,2.1)?'a.joy':m(f,1.6,7)||f>=7?'a.joy':0,dy:-hopA(a,.3,1.6,2,14)});}}
]};BOOK(BK_);}

START();
