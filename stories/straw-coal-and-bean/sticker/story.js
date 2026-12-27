// 《麥稈、煤炭和豆子》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SK=(x,y,s=.55)=>({img:'btn',hap:'btn.h',x,y,s,keep:1});
const clouds=(A,list)=>list.forEach(([n,x,y,s])=>A.sc(n,'cloud',x+Math.sin(A.t*.12+y)*22,y,s,{hop:10,fx:['puff']}));
const tapped=(n,d=1.2)=>(now-(fix[n]??-9))<d;
// 演到一半往上飄的東西
const rise=(A,e,id,x,y,s=1,n=3,d=.6)=>{if(e<0)return;for(let i=0;i<n;i++){const a=(e-.2-i*d*.6)/1.1;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI),()=>A.put(id,x+(i-1)*30+Math.sin(a*5)*12,y-a*120,s*(.6+a*.5)));}};
// 拋物線飛過去
const toss=(A,f,t0,d,from,to,h,img,s,spin=0)=>{if(f<t0||f>=t0+d)return false;const k=(f-t0)/d;A.put(img,lerp(from[0],to[0],k),lerp(from[1],to[1],k)-Math.sin(k*Math.PI)*h,s,k*spin);return true;};
// 水面的圈
const leafFall=(A,key,x,y)=>{if(!tapped(key,1.4))return;const k=(now-fix[key])/1.4;[[-70,0],[10,30],[80,-10]].forEach(([dx,dy],i)=>fade(A,Math.sin(k*Math.PI),()=>A.put('leaf',x+dx+Math.sin(k*7+i*2)*24,y+dy+k*170,1,Math.sin(k*6+i)*60)));};
const ripple=(A,key,x,y,s=1)=>{if(!tapped(key))return;const k=(now-fix[key])/1.2;fade(A,1-k,()=>A.put('ring',x,y,s*(.6+k)));};
BOOK({side:'#ead7b6',tray:'#9fcbe6',pages:[
// 1 煮豆子
{bg:'bg.1',FT:8.4,sk:SK(1102,444),
 st:{granny:S('granny',1244,975,.74,seq([.3,'hey',340],[1.1,'hey',380])),pot:S('pot',880,662,.78,seq([.3,'clank'],[1,'clank'],[1.4,'puff'])),fire:S('fire',880,892,.6,seq([.3,'puff'],[1,'blow'])),bundle:S('bundle',1052,974,.8,seq([.3,'wood',420],[.8,'wood',460],[1.3,'wood',420]))},
 fgo:()=>{play('hey',340);later(1.2,()=>play('page'));later(2.1,()=>play('blow'));[2.8,3.3,3.8,4.3,4.8].forEach((t,i)=>later(t,()=>play('note',660+i*60)));later(5.6,()=>play('clank'));later(6.4,()=>play('pop'));later(7.2,()=>play('hop'));},
 draw(A){const g=A.e('granny'),p=A.e('pot'),r=A.e('fire'),b=A.e('bundle'),f=A.f;
  A.sc('pan','pan',1352,96,1.05,{swing:18,fx:['clank'],say:'鍋子叮叮噹。'});
  A.sc('bd','birdie',1196,444,.72,{id2:'birdie.b',hop:26,fx:['tweet'],say:'窗邊的小鳥啾啾叫。'});
  A.seek();
  const open=f>=2.4&&f<5.6;
  A.item('pot',{id:open?'pot.b':m(p,.3,.8)||m(p,1.1,1.6)?'pot.a':m(p,1.6,2)?'pot.b':0,dy:-hopA(p,.3,2,3,8)});
  if(p>0)rise(A,p-.2,'steam',880,540,.45,3,.45);
  const hot=f>=2.2&&f<6;
  A.item('fire',{id:(m(r,.2,2.3)||hot)?(Math.sin((hot?f:r)*11)>0?'fire.a':'fire.b'):0,k:1+A.hump(.2,.8,1.7,2.4,r>=0?r:0)*.16+(f>=0?A.hump(2,2.6,5.6,6.4,f)*.14:0)});
  A.item('bundle',{id:m(b,.2,2.2)?(Math.sin(b*10)>0?'bundle.a':'bundle.b'):0,r:wig(b,.2,2.2,4,5)});
  const holding=f>=.4&&f<2.6;
  A.item('granny',{id:m(g,.3,2.1)?(Math.sin(g*10)>0?'granny.wave':'granny.wave2'):holding?(f<1.4?'granny.hold':'granny.toss'):f>=2.6&&f<5.6?'granny.toss':f>=6.2&&f<7.6?'granny.wave':0});
  if(A.on('granny')){
   if(f>=1.5)toss(A,f,1.5,.7,[1150,780],[884,850],120,'stalk',1,-200);
   if(open)[2.6,3.1,3.6,4.1,4.6].forEach(t=>toss(A,f,t,.8,[1156,790],[880,560],210,'beanlet',.9));}
  // 掉出來的豆子、麥稈和一小塊煤炭，停在地上
  if(f>=5.8){if(!toss(A,f,5.8,.7,[880,540],[786,984],170,'beanlet',.9)&&f>=6.5)A.put('beanlet',786,984,.9);
   if(!toss(A,f,6.1,.6,[880,850],[706,976],100,'stalk',1,-360)&&f>=6.7)A.put('stalk',706,976,1);
   if(!toss(A,f,6.4,.7,[880,860],[928,988],150,'lump',.62,360)&&f>=7.1)A.put('lump',928,988,.62);
   if(f>=7.1&&f<8.1){fade(A,1-(f-7.1),()=>A.put('dust',928,972,.4+(f-7.1)*.3));}}}},
// 2 跳出來了
{bg:'bg.2',FT:7,sk:SK(1092,668),
 st:{pot:S('pot',766,624,.72,seq([.3,'gulu',3],[1,'clank'],[1.6,'clank'])),bean:S('bean',752,978,.72,seq([.3,'hop'],[1.2,'puff'])),straw:S('straw',950,982,.66,seq([.3,'wood',560],[1,'wood',620],[1.6,'wood',560])),coal:S('coal.hot',1182,978,.7,seq([.3,'hop'],[1,'pop'],[1.6,'hop']))},
 fgo:()=>{play('hey',420);later(.8,()=>play('hey',520));later(1.6,()=>play('hop'));later(2.2,()=>play('hop'));later(2.8,()=>play('hop'));later(4,()=>play('bell'));later(4.8,()=>play('laugh'));},
 draw(A){const p=A.e('pot'),b=A.e('bean'),s=A.e('straw'),c=A.e('coal'),f=A.f;
  A.sc('br','broom',1318,908,.9,{swing:9,fx:['wood',300],say:'掃帚搖一搖。'});A.sc('bk','bucket',1232,832,.78,{hop:14,fx:['water'],say:'水桶裡的水晃呀晃。'});
  A.seek();
  A.item('pot',{id:m(p,.3,.8)||m(p,1.2,1.7)?'pot.a':m(p,.8,1.2)||m(p,1.7,2.2)?'pot.b':0,dx:wig(p,.2,2.4,8,5)});
  if(p>0)rise(A,p-.2,'steam',766,500,.45,3,.45);
  const go=f>=1.4?ss(1.4,3.4,f):0,hop=f>=1.4&&f<4.4?Math.abs(Math.sin((f-1.4)*Math.PI*1.4))*44:0;
  const who=[['bean',752,978,832,'bean.look','bean.jump','bean.joy'],['straw',950,982,976,'straw.sway','straw.jump','straw.joy'],['coal',1182,978,1118,'coal.hot','coal.hot.jump','coal.hot.joy']];
  A.item('bean',f>=0?{id:f<1.4?'bean.look':f<4.4?(hop>16?'bean.jump':'bean.joy'):f<5.4?'bean.phew':'bean.joy',dx:go*80,dy:-hop}:{id:m(b,.3,1)?'bean.jump':m(b,1.2,2.2)?'bean.phew':0,dy:-hopA(b,.3,1,1,60)});
  A.item('straw',f>=0?{id:f<1.4?(Math.sin(f*6)>0?'straw.sway':'straw.sway2'):f<4.4?(hop>16?'straw.jump':'straw.joy'):f<5.4?'straw.phew':'straw.joy',dx:go*26,dy:-hop}:{id:m(s,.3,.9)||m(s,1.5,2.1)?'straw.sway':m(s,.9,1.5)?'straw.sway2':0,r:wig(s,.2,2.3,4,6)});
  A.item('coal',f>=0?{id:f<1.4?'coal.hot':f<4.4?(hop>16?'coal.hot.jump':'coal.hot.joy'):f<5.4?'coal.hot.phew':'coal.hot.joy',dx:-go*64,dy:-hop}:{id:m(c,.3,1.2)?'coal.hot.jump':m(c,1.2,2.2)?'coal.hot.joy':0,dy:-hopA(c,.3,2.2,3,44)});
  for(const[id,x,y,to,i0,i1,i2]of who)A.q(id).after=f>=3.4&&A.on(id)?()=>({img:i2,x:to,y}):null;
  if(f>=4&&A.on('bean')){[[880,720],[1010,690]].forEach(([x,y],i)=>{const k=clamp((f-4-i*.4)*1.6);if(k>0)A.put('heart',x,y-k*40,(.5+.4*k));});}}},
// 3 一起去旅行
{bg:'bg.3',FT:8,sk:SK(1294,862),
 st:{sign:S('sign',1270,768,.76,seq([.3,'wood',300],[.9,'wood',340],[1.5,'wood',300]),{ts:1}),bean:S('bean.pack',744,988,.62,seq([.3,'blip'],[1,'hop'])),straw:S('straw.hat',932,988,.62,seq([.3,'pop'],[1.4,'wood',520])),coal:S('coal.flag',1100,988,.62,seq([.3,'note',660],[1,'note',880]))},
 fgo:()=>{play('hey',520);[.9,1.5,2.1,2.7,3.3,3.9].forEach((t,i)=>later(t,()=>play('wood',300+(i%2)*60)));later(4.8,()=>play('hey',660));later(5.6,()=>play('hey',740));later(6.6,()=>play('win'));},
 draw(A){const g=A.e('sign'),b=A.e('bean'),s=A.e('straw'),c=A.e('coal'),f=A.f;
  clouds(A,[['c1',820,170,.62],['c2',1190,250,.5]]);
  A.sc('fl','bloom',1335,985,.75,{id2:'bloom2',hop:14,fx:['note',740],say:'路邊的花點點頭。'});
  A.seek();
  A.item('sign',{id:m(g,.3,.8)||m(g,1.3,1.8)?'sign.a':m(g,.8,1.3)||m(g,1.8,2.2)?'sign.b':0});
  // 沿著小路走遠，走到了回頭揮手
  const W=[['coal',1100,988,1134,628,'coal.flag','coal.flag3','coal.flag2',.3],['straw',932,988,1064,650,'straw.hat','straw.hat2','straw.hat.w',.55],['bean',744,988,988,674,'bean.pack','bean.pack2','bean.pack.w',.8]];
  for(const[id,x0,y0,x1,y1,i0,i1,i2,t0]of W){const q=A.q(id);q.after=null;const e=id==='bean'?b:id==='straw'?s:c,k=f>=0?ss(t0,t0+3.8,f):0;
   if(f>=t0&&A.on(id)){const step=k<1?Math.abs(Math.sin(f*7+t0*9))*16*(1-k*.5):0,x=lerp(x0,x1,k)+Math.sin(k*Math.PI)*40,y=lerp(y0,y1,k),z=lerp(.62,.29,k);
    A.put(k<1?(Math.sin(f*7+t0*9)>0?i0:i1):(f<t0+6.4&&Math.sin(f*8)>0?i2:i1),x,y-step,z);q.after=()=>({img:i2,x:x1,y:y1,s:.29});}
   else if(id==='bean')A.item(id,{id:m(b,.4,2.1)?(Math.sin(b*8)>0?'bean.pack2':'bean.pack'):0,r:wig(b,.3,2.2,4,7)});
   else if(id==='straw')A.item(id,{id:m(s,.3,.9)?'straw.hat2':m(s,1.3,2)?'straw.hat.w':0,dy:-hopA(s,.3,1.2,1,50)});
   else A.item(id,{id:m(c,.3,2.2)?(Math.sin(c*8)>0?'coal.flag2':'coal.flag3'):0,dy:-hopA(c,.3,2.2,3,14)});}}},
// 4 小溪沒有橋
{bg:'bg.4',FT:7,sk:SK(1298,886),
 st:{bridge:S('bridge',1000,834,.8,seq([.3,'creak'],[1.2,'creak']),{ts:1}),coal:S('coal.hot',728,756,.56,seq([.3,'hop'],[1,'hop'],[1.4,'hey',420])),bean:S('bean',722,990,.62,seq([.3,'blip'],[1.3,'blip'])),frog:S('frog',1010,988,.62,seq([.3,'owl'],[1.3,'quack']),{ts:1})},
 fgo:()=>{play('creak');later(1,()=>play('hop'));later(2.2,()=>play('wood',240));later(2.8,()=>play('hey',520));later(3.6,()=>play('quack'));later(4.6,()=>play('win'));},
 draw(A){const b=A.e('bridge'),c=A.e('coal'),n=A.e('bean'),r=A.e('frog'),f=A.f;
  clouds(A,[['c1',830,150,.5],['c2',1220,230,.42]]);
  A.hit('water',880,860,250,90,['water'],'溪水嘩啦嘩啦。');ripple(A,'water',1008,900,1.1);
  A.sc('rd','reed',1322,812,.66,{swing:15,fx:['creak'],say:'蘆葦沙沙響。'});
  A.seek();
  const on=f>=2;
  A.item('bridge',{id:m(b,.3,2.2)?(Math.sin(b*9)>0?'bridge.a':'bridge.b'):on?'bridge.brace':f>=.3?'bridge.a':0});
  const q=A.q('coal');q.after=null;
  if(f>=.8&&A.on('coal')){const k=ss(1.2,2,f),x=lerp(728,866,k),y=lerp(756,780,k)-Math.sin(k*Math.PI)*130;A.put(k<1&&k>0?'coal.hot.jump':f>=4&&f<6.6?'coal.hot.joy':'coal.brave',x,y+(on&&A.on('bridge')?wig(f,2,3,2,7):0),.56);q.after=()=>({img:'coal.brave',x:866,y:780});}
  else A.item('coal',{id:m(c,.2,1.2)?'coal.hot.jump':m(c,1.2,2.2)?'coal.brave':0,dy:-hopA(c,.2,1.6,2,46)});
  const cheer=f>=2.4;
  A.item('bean',{id:cheer?(f<6.4&&Math.sin(f*7)>0?'bean.wave':'bean.joy'):m(n,.3,1.2)?'bean.look':m(n,1.4,2.2)?'bean.oh':0,r:wig(n,.3,2.2,2,9)});
  A.put('lily',1010,996,.62);
  A.item('frog',{id:m(r,.3,.9)||m(r,1.3,1.9)?'frog.croak':f>=3.4&&f<6?(Math.sin(f*7)>0?'frog.croak':'frog.sit'):0,dy:-hopA(r,.9,1.3,1,30)});
  if(r>.2)rise(A,r-.2,'note',1070,880,.45,2,.6);}},
// 5 噗通
{bg:'bg.5',FT:9.4,say:'水聲嘩啦啦，小煤炭不敢走了！',endAt:4.2,sk:SK(1326,604),
 st:{coal:S('coal.scared',1000,688,.6,seq([.3,'tummy',1],[1.2,'blip'])),bean:S('bean.wave',732,990,.62,seq([.3,'hey',520],[1,'hey',600])),fish:S('fish',916,978,.8,seq([.4,'dip'],[1.5,'water']),{ts:1.1}),duck:S('duck',1226,966,.7,seq([.3,'quack'],[1.3,'quack']),{ts:1})},
 fgo:()=>{play('water');later(.7,()=>play('tummy',1));later(1.6,()=>play('creak'));later(2.4,()=>play('creak'));later(3.5,()=>{play('dip');play('water');});later(4.4,()=>play('blow'));later(5.6,()=>play('pop'));later(6.8,()=>play('laugh'));},
 draw(A){const c=A.e('coal'),b=A.e('bean'),h=A.e('fish'),d=A.e('duck'),f=A.f;
  clouds(A,[['c1',840,130,.5],['c2',1210,220,.42]]);
  A.hit('water',840,780,320,100,['water'],'溪水嘩啦嘩啦。');ripple(A,'water',1000,860,1.2);
  A.sc('rd','reed',668,706,.6,{swing:15,fx:['creak'],say:'蘆葦沙沙響。'});
  A.seek();
  const BS=1.22,fall=f>=3.3?ss(3.3,4,f):0,bob=f>=4?Math.sin(A.t*2.2)*5:0;
  const sag=f<1.6?0:f<2.2?12:f<2.8?34:56;
  if(f<0){A.put('bridge',1000,764,BS);}
  else if(fall<1){A.put(f<.4?'bridge':sag?(sag>40?'bridge.hot3':sag>20?'bridge.hot2':'bridge.hot'):'bridge.a',1000,lerp(764,858,fall),lerp(BS,.98,fall));}
  else{A.put(f<5.6?'bridge.wet2':'bridge.wet',990,856+bob,.98);A.put('wave',990,858+bob,.98);}
  const q=A.q('coal');q.after=null;
  if(f>=0&&A.on('coal')){
   if(f<3.3){const sh=f>.4?Math.sin(f*34)*3:0;A.put(f<.4?'coal.scared':f<1.6?(Math.sin(f*7)>0?'coal.scared2':'coal.scared'):'coal.scared',1000+sh,688+sag*BS,.6);}
   else if(f<4.7){A.put(f<4?'coal.scared':'coal.cool',lerp(1000,1040,fall),lerp(756,796,fall)+(f>=4?bob:0),.56);}
   else A.put(f>=6.6&&f<8.8?'coal.cool.joy':'coal.cool',1040,796+bob,.56);
   q.after=f>=3.3?()=>({img:'coal.cool',x:1040,y:796,s:.56}):null;
   if(f>=3.5&&f<4.9){const k=A.hump(3.5,3.8,4.4,4.9,f);A.put('splash',930,900,.5+.5*k);A.put('splash',1140,892,.3+.4*k);}
   if(f>=4.2&&f<6.4)rise(A,f-4.2,'steam',1040,660,.55,3,.5);}
  else A.item('coal',{id:m(c,.2,2.2)?(Math.sin(c*9)>0?'coal.scared2':'coal.scared'):0,dx:wig(c,.2,2.2,14,4)});
  A.item('bean',{id:f>=.3&&f<4?(Math.sin(f*9)>0?'bean.wave2':'bean.oh'):f>=4&&f<5.8?'bean.oh':f>=5.8?'bean.joy':m(b,.3,2.2)?(Math.sin(b*9)>0?'bean.wave2':'bean.wave'):0,dy:-hopA(b,.3,2.2,3,16)});
  const up=A.hump(.3,.9,1.1,1.8,h>=0?h:0);
  A.item('fish',{id:m(h,.3,1.9)?'fish.jump':0,dy:-up*130,r:wig(h,.3,1.9,1,26)});
  if(m(h,1.7,2.4)){fade(A,1-(h-1.7)/.7,()=>A.put('ring',916,972,.5+(h-1.7)*.6));}
  A.item('duck',{id:m(d,.3,.8)||m(d,1.3,1.8)?'duck.a':m(d,.8,1.3)||m(d,1.8,2.3)?'duck.b':0,r:wig(d,.3,2.3,4,5)});}},
// 6 笑到裂開
{bg:'bg.6',FT:7.6,sk:SK(746,702),
 st:{bean:S('bean.laugh',900,980,.82,seq([.3,'laugh'],[1.2,'laugh'])),raft:S('raft',1216,930,.55,seq([.3,'water'],[1.3,'hey',420]),{ts:1}),frog:S('frog.sit',1046,724,.55,seq([.3,'quack'],[1.1,'hop']),{ts:1}),puff:S('puff',720,988,.68,seq([.3,'blow'],[1.6,'blip']))},
 fgo:()=>{play('laugh');later(1,()=>play('laugh'));later(2,()=>play('laugh'));later(3.4,()=>{play('pop');});later(4.2,()=>play('hey',300));later(5,()=>play('quack'));},
 draw(A){const b=A.e('bean'),r=A.e('raft'),g=A.e('frog'),p=A.e('puff'),f=A.f;
  clouds(A,[['c1',1000,130,.5],['c2',1280,260,.42]]);
  A.hit('lv',690,300,240,190,['puff'],'大樹的葉子沙沙響。');leafFall(A,'lv',810,420);A.sc('fl','bloom',1052,994,.66,{id2:'bloom2',hop:14,fx:['note',740],say:'小花搖一搖。'});
  A.seek();
  const popped=f>=3.4;
  A.item('frog',{id:m(g,.3,2)?'frog.laugh':f>=.4&&f<3.4?'frog.laugh':popped&&f<5.6?'frog':popped?'frog.croak':0,dy:-hopA(g,.3,1.8,2,34)});
  A.item('raft',{id:m(r,.3,1.3)?'raft.a':m(r,1.3,2.2)?'raft.b':f>=.3&&f<3.4?'raft.a':popped&&f<6?'raft.look':0,r:wig(r,.2,2.4,4,4),dy:wig(r,.2,2.4,6,7)});
  A.item('puff',{id:m(p,.3,1.1)?'puff.a':m(p,1.1,2.1)?'puff.bare':0,r:wig(p,.2,2.3,4,7)});
  if(m(p,.35,2.35)){const a=(p-.35)/2,o=Math.sin(a*Math.PI);[[60,-60],[110,-10],[40,-130],[-30,-90],[90,-110],[130,-60]].forEach(([x,y],i)=>A.put('seed',720+x*o+Math.sin(a*9+i)*8,864+y*o,.9*Math.min(1,o*3),Math.sin(a*7+i)*25));}
  const q=A.q('bean');q.after=popped&&A.on('bean')?()=>({img:'bean.crack'}):null;
  const lg=f>=0&&f<3.4;
  A.item('bean',{id:popped?(f<4.4?'bean.pop':f<5.8?'bean.crack2':'bean.crack'):lg?(Math.sin(f*(8+f*2))>0?'bean.laugh2':'bean.laugh'):m(b,.3,2.2)?(Math.sin(b*10)>0?'bean.laugh2':'bean.laugh'):0,r:lg?Math.sin(f*11)*(3+f*2):wig(b,.3,2.2,6,9),dy:-(lg?Math.abs(Math.sin(f*7))*(6+f*6):hopA(b,.3,2.2,4,20)),k:lg?1+ss(1,3.4,f)*.08:1});
  if(f>=3.4&&f<4.8&&A.on('bean')){const k=(f-3.4)/1.4;fade(A,1-k,()=>{[[-130,-190],[130,-200],[-150,-80],[150,-90]].forEach(([x,y],i)=>A.put('spark',900+x*(.7+k*.4),980+y*(.8+k*.3),.8,i*30+k*90));});}}},
// 7 好心的裁縫
{bg:'bg.7',FT:10.5,sk:SK(700,662),
 st:{tailor:S('tailor',1220,982,.8,seq([.3,'hey',200],[1.2,'hey',230])),bean:S('bean.crack',862,980,.8,seq([.3,'hey',420],[1.3,'blip'])),spool:S('spool',1010,736,.68,seq([.3,'wood',500],[.8,'wood',560],[1.3,'wood',500]),{ts:1.2}),sewbox:S('sewbox',716,988,.57,seq([.3,'creak'],[1.7,'wood',300]),{ts:1.1})},
 fgo:()=>{play('hey',220);later(1,()=>play('hop'));[1.9,2.8,3.7,4.6,5.5].forEach((t,i)=>later(t,()=>play('note',620+i*70)));later(6.8,()=>play('win'));later(7.6,()=>play('hop'));later(8.2,()=>play('hop'));},
 draw(A){const t=A.e('tailor'),b=A.e('bean'),s=A.e('spool'),x=A.e('sewbox'),f=A.f;
  clouds(A,[['c1',800,160,.55],['c2',1230,200,.45]]);
  A.sc('cl','cloth',950,386,1,{swing:13,fx:['puff'],say:'晾著的布飄呀飄。'});A.sc('bd','birdie',1122,362,.75,{id2:'birdie.b',hop:30,fx:['tweet'],say:'樹枝上的小鳥啾啾叫。'});
  A.seek();
  // 麥稈和小煤炭在後面的草地上曬太陽，縫好了一起歡呼
  A.hit('rest',820,520,160,150,['hey',520],'麥稈和小煤炭在曬太陽。');A.put(f>=6.6?'straw.sun.joy':'straw.sun',862,666,.36);A.put(f>=6.6?'coal.dry.hug':'coal.dry',936,668,.38);
  A.item('sewbox',{id:m(x,.3,2)||(f>=.8&&f<1.9)?'sewbox.open':0,dy:-hopA(x,2,2.4,1,10)});
  const roll=m(s,.2,2.2)?Math.floor((s-.2)/.25)%4:0;
  A.item('spool',{id:roll?['spool','spool.a','spool.b','spool.c'][roll]:0,dx:-A.hump(.2,1,1.2,2.2,s>=0?s:0)*46});
  const walk=f>=.4?ss(.4,1.4,f):0,sewing=f>=1.4&&f<6.6,done=f>=6.6;
  const n=f<1.9?0:f<2.8?1:f<3.7?2:f<4.6?3:f<5.5?4:4;
  const bx=lerp(862,1004,walk),q=A.q('bean');q.after=null;
  if(f>=.4&&A.on('bean')){const hop=walk<1?Math.abs(Math.sin(walk*Math.PI*2))*30:done&&f>=7.4&&f<9.6?Math.abs(Math.sin((f-7.4)*Math.PI*1.4))*50:0;
   A.put(walk<1?'bean.crack':sewing?'bean.sew'+(f<1.9?0:n):done?(f<7.4?'bean.seam':hop>16?'bean.seam.jump':'bean.seam.joy'):'bean.crack',bx,980-hop,.8);q.after=()=>({img:done?'bean.seam.joy':'bean.sew4',x:1004});}
  else A.item('bean',{id:m(b,.3,2.1)?'bean.crack2':0,r:wig(b,.3,2.3,2,8)});
  const phase=sewing?((f-1.4)%.9)/.9:0,pose=phase<.3?'tailor.sew.a':phase<.62?'tailor.sew':'tailor.sew2';
  A.item('tailor',{id:sewing?pose:done?(f<9.4&&Math.sin(f*9)>0?'tailor':'tailor.clap'):m(t,.3,2.1)?(Math.sin(t*7)>-.3?'tailor.hat':'tailor'):0,r:wig(t,.3,2.1,2,3)});
  if(sewing&&f>=1.6&&A.on('tailor')&&A.on('bean')){const tip=pose==='tailor.sew.a'?[1142,838]:pose==='tailor.sew'?[1120,854]:[1085,815];const c=A.c;c.save();c.strokeStyle='#241c22';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(tip[0],tip[1]);c.quadraticCurveTo((tip[0]+1006)/2,Math.max(tip[1],930)+44,1006,912+n*8);c.stroke();c.restore();}
  if(done&&f<8.6){const k=(f-6.6)/2;fade(A,Math.sin(clamp(k)*Math.PI),()=>{[[900,760],[1110,740],[880,900]].forEach(([x,y],i)=>A.put('spark',x,y-k*40,.7,i*30+k*120));});}}},
// 8 一條黑線
{bg:'bg.8',FT:9,sk:SK(1302,674),
 st:{bean:S('bean.seam',760,982,.7,seq([.3,'hey',520],[1.2,'hey',600])),straw:S('straw.sun',986,988,.62,seq([.3,'blow'],[1.4,'wood',520])),coal:S('coal.dry',1214,982,.72,seq([.3,'hop'],[1.2,'laugh'])),pod:S('pod',1000,566,.8,seq([.3,'pop'],[1.8,'wood',420]),{ts:1})},
 fgo:()=>{play('pop');[1,1.4,1.8,2.2,2.6,3].forEach((t,i)=>later(t,()=>play('note',660+i*70)));later(4,()=>play('win'));later(5,()=>play('laugh'));later(6,()=>play('bell'));},
 draw(A){const b=A.e('bean'),s=A.e('straw'),c=A.e('coal'),p=A.e('pod'),f=A.f;
  A.hit('sun',1130,230,140,140,['bell'],'太陽暖呼呼的。');if(tapped('sun')){const k=(now-fix.sun)/1.2;A.put('spark',1100-k*30,240-k*30,.9,k*90);A.put('spark',1300+k*30,280,.7,-k*90);}
  A.hit('lv',870,320,110,170,['puff'],'豆架上的葉子沙沙響。');leafFall(A,'lv',910,370);
  A.seek();
  A.item('pod',{id:m(p,.3,2.2)||f>=.4?'pod.open':0,r:wig(p,.2,2.4,4,9)});
  if(m(p,.5,2)){fade(A,Math.sin((p-.5)/1.5*Math.PI),()=>A.put('spark',1000,420,.8,p*90));}
  A.q('pod').after=f>=.4&&A.on('pod')?()=>({img:'pod.open'}):null;
  const party=f>=4,beat=party&&f<8.6?Math.abs(Math.sin((f-4)*Math.PI*1.6)):0;
  const minis=[[690,826,1],[876,826,1.3],[1102,826,1.6],[1308,830,1.9],[874,1004,2.2],[1094,1004,2.5]];
  const drawMini=(front)=>{if(f<0||!A.on('pod'))return;minis.forEach(([x,y,t],i)=>{if((y>900)!==front||f<t)return;const k=clamp((f-t)/.9),swap=party&&f<8.6&&Math.sin(f*6+i*2)>0;A.put(swap?'mini.b':'mini',lerp(1000,x,k),lerp(480,y,k)-Math.sin(k*Math.PI)*150-(k>=1?beat*(i%2?26:18):0),.3+.4*k,k<1?k*360:0);});};
  drawMini(false);
  A.item('bean',{id:party?(beat>.4?'bean.seam.jump':'bean.seam.joy'):m(b,.3,2.2)?'bean.seam.show':0,dy:-(party?beat*26:0),k:1+A.hump(.3,.7,1.8,2.3,b>=0?b:0)*.08});
  A.item('straw',{id:party?(Math.sin(f*5)>0&&f<8.6?'straw.sun2':'straw.sun.joy'):m(s,.3,2.1)?'straw.sun2':0,dy:-(party?beat*30:0),r:party&&f<8.6?Math.sin(f*5)*4:wig(s,.3,2.1,2,5)});
  A.item('coal',{id:party?(beat>.4?'coal.dry.jump':'coal.dry.hug'):m(c,.3,2.2)?'coal.dry.hug':0,dy:-(party?beat*28:0)-hopA(c,.3,1,1,30),r:wig(c,1,2.2,2,6)});
  drawMini(true);
  if(f>=5&&f<8.6){[[760,700],[1214,760]].forEach(([x,y],i)=>{const k=((f-5-i*.5)%1.6)/1.4;if(k>0&&k<1)fade(A,Math.sin(k*Math.PI),()=>A.put('heart',x,y-k*90,.6));});}}}
]});}

START();
