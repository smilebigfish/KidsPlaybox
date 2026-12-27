// 《三隻小熊》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const alt=(t,a,b,s=9)=>Math.sin(t*s)>0?a:b;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SK=(x,y,s=.55)=>({img:'btn',hap:'btn.h',x,y,s,keep:1});
const clouds=(A,list)=>list.forEach(([n,x,y,s])=>A.sc(n,'cloud',x+Math.sin(A.t*.12+y)*18,y,s,{hop:10,fx:['puff'],say:'雲朵軟綿綿。'}));
const tapped=(n,d=1.2)=>(now-(fix[n]??-9))<d;
const leafFall=(A,key,x,y)=>{if(!tapped(key,1.4))return;const k=(now-fix[key])/1.4;[[-70,0],[10,30],[80,-10]].forEach(([dx,dy],i)=>fade(A,Math.sin(k*Math.PI),()=>A.put('leaf',x+dx+Math.sin(k*7+i*2)*24,y+dy+k*170,1,Math.sin(k*6+i)*60)));};
// 往上飄的東西（熱氣、愛心、Z、小冰花）。e 是演到第幾秒
const rise=(A,e,id,x,y,s=1,n=3,d=.5,h=120,sp=30)=>{if(e<0)return;for(let i=0;i<n;i++){const a=(e-i*d)/1.3;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI)*1.4,()=>A.put(id,x+(i-(n-1)/2)*sp+Math.sin(a*5+i)*12,y-a*h,s*(.6+a*.5)));}};
const pop=(A,f,a,b,id,x,y,s=1)=>{if(f<a||f>=b)return;const k=ss(a,a+.25,f)*(1-ss(b-.25,b,f));if(k>.02)A.put(id,x,y,s*k*(1+.08*Math.sin(f*12)));};
// 拋物線飛過去
const toss=(A,f,t0,d,from,to,h,img,s)=>{if(f<t0||f>=t0+d)return;const k=(f-t0)/d;A.put(img,lerp(from[0],to[0],k),lerp(from[1],to[1],k)-Math.sin(k*Math.PI)*h,s);};
// 一張貼紙：貼著演 act(e)；全部貼好後照 fin(f) 走。fin 回傳 {img,x,y,s,dy,r}。演完再點，act 疊在結尾的位置上
const who=(A,id,act,fin)=>{const q=A.q(id),e=A.e(id),f=A.f,v=e>=0?act(e):{};q.after=null;
 if(A.on(id)&&f>=0&&fin){const t=fin(f);if(t){if(t.gone){q.after=()=>({img:t.img||q.img,x:t.x,y:t.y,s:t.s||q.s});return t;}
   const x=(t.x??q.x)+(v.dx||0),y=(t.y??q.y)+(v.dy||0)-hopY(q),s=(t.s??q.s)*(v.k||1),k=sqz(q),img=v.id||t.img||q.img;
   A.put(img,x,y,s*(2-k),(t.r||0)+(v.r||0),s*k*(v.sy||1));q.after=()=>({img:t.img||q.img,x:t.x??q.x,y:t.y??q.y,s:t.s??q.s});return t;}}
 A.item(id,v);return null;};
// 走路：從 a 到 b（[x,y,s]），t0 開始走 d 秒，一步一跳
const walk=(f,t0,d,a,b,img,img2,step=16,sp=8)=>{const k=ss(t0,t0+d,f),mv=k>0&&k<1;return{img:mv?alt(f,img,img2,sp):img,x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],k),s:lerp(a[2],b[2],k),dy:0,hop:mv?Math.abs(Math.sin(f*sp))*step*lerp(1,b[2]/a[2],k):0};};
const W2=(f,t0,d,a,b,img,img2,step,sp)=>{const w=walk(f,t0,d,a,b,img,img2,step,sp);w.y-=w.hop;return w;};
// 跳過去：拋物線
const leap=(f,t0,d,a,b,h)=>{const k=clamp((f-t0)/d);return{x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],k)-Math.sin(k*Math.PI)*h,air:k>0&&k<1};};
const chimney=(A,key,x,y,s=1)=>{A.hit(key,x-30,y-20,70,90,['puff'],'煙囪冒煙了。');if(tapped(key,1.8))rise(A,now-fix[key],'smoke',x,y,.45*s,3,.25,130,10);};
const hearth=A=>{A.sc('fire','fire',1070,786,.82,{hop:4,fx:['puff'],say:'火爐暖呼呼。'});if(tapped('fire'))A.put(alt(A.t,'fire.a','fire.b',14),1070,786,.9);};
const clock=A=>{A.put('pend',1300,276,.9,A.t?Math.sin(now*3)*16:0);A.hit('clock',1240,130,120,170,['wood',600],'滴答滴答。');if(tapped('clock'))rise(A,now-fix.clock,'note',1300,160,.6,2,.3,70,40);};
const lampAt=A=>{const on=tapped('lamp',2.4);A.sc('lamp',on?'lamp.on':'lamp',1300,600,.8,{hop:6,fx:['note',880],say:'小燈亮了。'});};
BOOK({side:'#ead7b6',tray:'#9fcbe6',pages:[
// 1 熊熊的家
{bg:'bg.1',FT:7.4,sk:SK(1322,796),
 st:{papa:S('papa',760,980,.74,seq([.3,'hey',220],[1,'hey',250])),mama:S('mama',930,984,.72,seq([.3,'hey',360],[1.2,'blip'])),baby:S('baby',1085,986,.72,seq([.3,'hop'],[1.2,'hop'])),honey:S('honey',1243,952,.9,seq([.3,'wood',500],[1.6,'wood',420]),{ts:1.2})},
 fgo:()=>{play('hey',220);later(1.6,()=>play('hey',360));later(2.9,()=>play('hey',560));later(4.4,()=>play('laugh'));later(5.4,()=>play('win'));},
 draw(A){const f=A.f;
  A.sc('bd','birdie',900,368,.75,{id2:'birdie.b',hop:30,fx:['tweet'],say:'屋頂上的小鳥啾啾叫。'});
  A.sc('fl','bloom',1345,920,.72,{id2:'bloom2',hop:14,fx:['note',740],say:'花圃的花點點頭。'});
  A.seek();
  const jumpAll=f>=4.5&&f<6.4?Math.abs(Math.sin((f-4.5)*Math.PI*1.3))*42:0;
  who(A,'papa',e=>({id:m(e,.3,2.2)?alt(e,'papa.wave','papa.wave2'):0}),f=>({img:m(f,.3,1.5)?alt(f,'papa.wave','papa.wave2'):f>=4.4?'papa.hug':'papa',y:980-jumpAll}));
  who(A,'mama',e=>({id:m(e,.3,2.2)?alt(e,'mama.spin','mama.spin2',6):0,r:wig(e,.3,2.2,4,4)}),f=>({img:m(f,1.6,2.8)?'mama.wave':f>=4.4?'mama.hug':'mama',y:984-jumpAll}));
  who(A,'baby',e=>({id:m(e,.3,1.9)?'baby.jump':0,dy:-hopA(e,.3,1.9,2,70)}),f=>({img:m(f,2.9,4.2)?'baby.jump':f>=4.4?'baby.hug':'baby',y:986-hopA(f,2.9,4.2,2,70)-jumpAll}));
  const open=A.e('honey');who(A,'honey',e=>({id:m(e,.3,1.8)?'honey.open':0,r:wig(e,1.8,2.4,4,5)}),null);
  if(open>.4)rise(A,open-.4,'heart',1243,840,.5,3,.3,90);
  if(f>=4.6&&f<7)[[830,640],[1010,620],[1180,700]].forEach(([x,y],i)=>pop(A,f,4.6+i*.25,6.8,'heart',x,y-(f-4.6)*14,.8));}},
// 2 煮麥片粥
{bg:'bg.2',FT:8.2,sk:SK(1098,407,.5),
 st:{mama:S('mama.ladle',744,956,.74,seq([.3,'wood',300],[.9,'gulu',3],[1.8,'wood',340]),{ts:1}),
  bowlL:S('bowlL',902,874,.8,seq([.3,'wood',240],[1.2,'wood',260]),{ts:1,grp:'b'}),bowlM:S('bowlM',1086,874,.8,seq([.3,'wood',420],[1,'hop']),{ts:1,grp:'b'}),bowlS:S('bowlS',1240,874,.8,seq([.3,'hop'],[.9,'wood',720]),{ts:1,grp:'b'})},
 gap:230,fgo:()=>{[1,2.4,3.8].forEach((t,i)=>later(t,()=>play('gulu',3)));later(5,()=>play('blow'));later(6.2,()=>play('hey',400));},
 draw(A){const f=A.f;
  A.sc('pan','pan',724,98,.9,{swing:18,fx:['clank'],say:'平底鍋叮叮噹。'});
  A.sc('pot',tapped('pot')?alt(A.t,'pot','pot.a',10):'pot',1268,620,.72,{hop:14,fx:['gulu',4],say:'鍋子咕嘟咕嘟。'});
  if(tapped('pot',1.6))rise(A,now-fix.pot,'steam',1268,520,.42,3,.25,110);
  A.seek();
  const T={bowlL:1,bowlM:2.4,bowlS:3.8},full=id=>f>=T[id]+.8;
  who(A,'mama',e=>({id:m(e,.3,2.2)?alt(e,'mama.ladle.up','mama.ladle',7):0}),f=>({img:(m(f,.5,1)||m(f,1.9,2.4)||m(f,3.3,3.8))?'mama.ladle.up':(m(f,1,1.9)||m(f,2.4,3.3)||m(f,3.8,4.7))?'mama.ladle.pour':f>=5.4?'mama.ladle.up':'mama.ladle'}));
  A.put('table.a',0,0,1);
  for(const[id,x]of[['bowlL',902],['bowlM',1086],['bowlS',1240]]){
   who(A,id,e=>({r:id==='bowlL'?wig(e,.3,1.8,4,9):id==='bowlM'?wig(e,.3,1.6,2,7):0,dy:-hopA(e,.3,1.8,id==='bowlS'?2:1,id==='bowlL'?14:46),id:full(id)&&f>=0?id+'.full':0}),f=>full(id)?{img:id+'.full'}:null);
   if(A.on(id)&&f>=T[id]&&f<T[id]+1)for(let i=0;i<4;i++)toss(A,f,T[id]+i*.18,.45,[880,716],[x-20+i*12,780],90-i*8,'porr',.9);
   if(A.on(id)&&f>=T[id]+.9){const t=f-T[id]-.9;if(f<8.2)rise(A,t%2.2,'wisp',x,770,.55,2,.7,80,24);else fade(A,.8,()=>A.put(alt(A.t,'wisp','wisp.b',3),x,768,.5));}
   const e=A.e(id);if(e>=0&&!(f>=0))rise(A,e-.2,'spark',x,760,.45,3,.3,70,40);}
  if(f>=5.4&&f<7.6)[[940,640],[1100,640]].forEach(([x,y],i)=>pop(A,f,5.4+i*.4,7.6,'bang',x,y,.8));}},
// 3 去散步
{bg:'bg.3',FT:9,sk:SK(742,912),
 st:{papa:S('papa.cane',1012,988,.72,seq([.3,'wood',200],[1,'wood',200],[1.7,'wood',200])),mama:S('mama.basket',1180,990,.68,seq([.3,'blip'],[1.2,'blip'])),baby:S('baby.reach',846,990,.72,seq([.3,'hop'],[1,'hop'],[1.6,'hop'])),fly:S('fly',1294,782,.66,seq([.3,'tweet'],[1.6,'blip']),{ts:1.2})},
 fgo:()=>{[1,1.5,2,2.5,3,3.5].forEach((t,i)=>later(t,()=>play('wood',300+(i%2)*60)));later(4.6,()=>play('creak'));later(6,()=>play('hey',420));later(7,()=>play('hey',560));},
 draw(A){const f=A.f;
  clouds(A,[['c1',840,170,.62],['c2',1100,268,.46]]);
  chimney(A,'ch',882,500);
  // 小屋的門：結尾被風吹開一條縫
  const open=f>=4.4?ss(4.4,5.6,f):0;if(open>0){A.put('doorway',737,790,.62);A.put('door',737,790,.62,0,.62,.62*(1-open*.45));}
  A.sc('fl','bloom',1296,922,1,{id2:'bloom2',hop:8,fx:['note',740],say:'高高的花點點頭。'});
  A.seek();
  const go=(id,t0,a,b,i0,i1,i2,act)=>who(A,id,act,f=>{const w=W2(f,t0,3.4,a,b,i0,i1,14,8);if(f>=t0+3.8&&f<t0+6.2)w.img=alt(f,i2,i0,6);return w;});
  go('mama',1.3,[1180,990,.68],[1262,712,.38],'mama.basket','mama.basket2','mama.basket.back',e=>({id:m(e,.3,2)?alt(e,'mama.basket2','mama.basket'):0,r:wig(e,.3,2,4,4)}));
  go('papa',1,[1012,988,.72],[1168,724,.4],'papa.cane','papa.cane2','papa.cane.back',e=>({id:m(e,.3,2.2)?alt(e,'papa.cane2','papa.cane'):0}));
  go('baby',1.6,[846,990,.72],[1080,770,.42],'baby','baby.jump','baby.wave',e=>({id:m(e,.3,2.1)?alt(e,'baby.catch','baby.reach',7):0,dy:-hopA(e,.3,2.1,3,56)}));
  who(A,'fly',e=>{const k=clamp(e/2.2),a=k*Math.PI*2;return e<2.2?{id:alt(e,'fly','fly.b',22),dx:-Math.sin(a)*90*ss(0,.4,e),dy:-(1-Math.cos(a))*70}:{};},null);
  }},
// 4 金髮妹妹
{bg:'bg.4',FT:9.6,sk:SK(1318,992,.55),
 st:{girl:S('girl.basket',752,992,.72,seq([.4,'blow'],[1.4,'hey',600])),flower:S('flower',918,984,.72,seq([.3,'note',660],[.8,'note',880]),{ts:1}),bunny:S('bunny',1058,972,.72,seq([.3,'hop'],[1.2,'hop'])),bird:S('birdie',1292,802,.8,seq([.3,'tweet'],[1.3,'tweet']),{ts:1.3})},
 fgo:()=>{play('blow');later(2.8,()=>play('hop'));later(3.6,()=>play('hop'));[5.2,5.7,6.2].forEach(t=>later(t,()=>play('wood',220)));later(7.2,()=>play('creak'));later(8.8,()=>play('page'));},
 draw(A){const f=A.f;
  clouds(A,[['c1',820,130,.5]]);
  chimney(A,'ch',1298,500);
  A.hit('lv',600,520,180,200,['puff'],'樹葉沙沙響。');leafFall(A,'lv',700,560);
  // 門：先開一條縫，敲完門打開
  const open=A.on('girl')&&f>=6.9?ss(6.9,7.7,f):0;A.put('door',1131,834,.72,0,.72,.72*lerp(.72,.22,open));
  A.seek();
  // 香味從窗戶飄過來
  if(f>=0&&f<2.6)for(let i=0;i<3;i++){const k=(f-i*.5)/1.5;if(k>0&&k<1)fade(A,Math.sin(k*Math.PI)*1.5,()=>A.put('wisp',lerp(1058,800,k),lerp(720,700,k)-Math.sin(k*Math.PI)*60,.55,-70));}
  who(A,'flower',e=>({id:m(e,.3,2)?alt(e,'flower.a','flower.b',8):0}),null);
  who(A,'bunny',e=>({id:m(e,.3,2)?alt(e,'bunny.a','bunny.b',7):0,dy:-hopA(e,.9,1.9,1,70)}),null);
  who(A,'bird',e=>{const k=clamp((e-.2)/2);return m(e,.2,2.2)?{id:alt(e,'birdie.b','birdie',14),dy:-Math.sin(k*Math.PI)*110,dx:Math.sin(k*Math.PI*2)*30}:{};},null);
  who(A,'girl',e=>({id:m(e,.3,2.2)?'girl.smell':0,r:wig(e,.3,2.2,2,3)}),f=>{
   if(f<2.6)return{img:f<.6?'girl.basket':'girl.smell'};
   if(f<4.8){const w=W2(f,2.6,2.2,[752,992,.72],[1062,960,.62],'girl.basket','girl.basket.q',18,9);return w;}
   if(f<6.9)return{img:m(f,5.1,5.4)||m(f,5.6,5.9)||m(f,6.1,6.4)?'girl.knock':f<5.1?'girl.basket.q':'girl.basket',x:1074,y:950,s:.6};
   if(f<7.7)return{img:'girl.basket.q',x:1074,y:950,s:.6};
   const w=W2(f,7.7,1.3,[1074,950,.6],[1188,838,.36],'girl.basket','girl.basket.q',12,10);return w;});
  if(A.on('girl')){[5.2,5.7,6.2].forEach((t,i)=>pop(A,f,t,t+.45,'spark',1122+i*8,780-i*26,.55));pop(A,f,6.5,7,'quest',1070,700,.8);}}},
// 5 喝喝看
{bg:'bg.5',FT:10,sk:SK(1102,522,.5),
 st:{girl:S('girl.sp',752,932,.74,seq([.3,'hey',600],[1.2,'blip'])),
  bowlL:S('bowlL.full',902,874,.8,seq([.3,'blow'],[1.2,'blow']),{ts:1,grp:'b'}),bowlM:S('bowlM.full',1086,874,.8,seq([.3,'note',1320],[.7,'note',1560]),{ts:1,grp:'b'}),bowlS:S('bowlS.full',1240,874,.8,seq([.3,'yum'],[1.4,'bell']),{ts:1,grp:'b'})},
 gap:230,fgo:()=>{later(.9,()=>play('yum'));later(1.6,()=>play('hey',800));later(3.5,()=>play('yum'));later(4.2,()=>play('tummy',0));later(5.9,()=>play('yum'));later(6.9,()=>play('yum'));later(8,()=>play('laugh'));},
 draw(A){const f=A.f;
  A.sc('pan','pan',724,98,.9,{swing:18,fx:['clank'],say:'平底鍋叮叮噹。'});
  A.sc('bd','birdie',930,406,.6,{id2:'birdie.b',hop:30,fx:['tweet'],say:'窗外的小鳥啾啾叫。'});
  A.seek();
  who(A,'girl',e=>({id:m(e,.3,2.2)?alt(e,'girl.sp.l','girl.sp.r',5):0}),f=>{
   const go=(t0,d,a,b)=>W2(f,t0,d,[a,932,.74],[b,932,.74],'girl.sp','girl.sp.r',12,10);
   if(f<.9)return go(0,.9,752,774);
   if(f<2.7)return{img:f<1.5?'girl.sp.yum':'girl.sp.hot',x:774,dy:0};
   if(f<3.4)return go(2.7,.7,774,962);
   if(f<5)return{img:f<4?'girl.sp.yum':'girl.sp.cold',x:962+(f>4?Math.sin(f*40)*3:0)};
   if(f<5.8)return go(5,.8,962,1122);
   return{img:f<8?alt(f,'girl.sp.yum','girl.sp',6):'girl.sp.yum',x:1122};});
  A.put('table.a',0,0,1);
  const done=A.on('girl')&&f>=7.6;
  who(A,'bowlL',e=>({r:wig(e,.3,1.4,6,3)}),null);
  who(A,'bowlM',e=>({dx:wig(e,.3,1.4,12,5)}),null);
  who(A,'bowlS',e=>({dy:-hopA(e,.3,1.2,1,30),id:done?'bowlS.done':0}),f=>done?{img:'bowlS.done'}:null);
  const eL=A.e('bowlL'),eM=A.e('bowlM'),eS=A.e('bowlS');
  if(eL>=0)rise(A,eL-.1,'steam',902,740,.45,4,.3,150,26);
  if(eM>=0)rise(A,eM-.1,'frost',1086,760,.9,4,.3,110,40);
  if(eS>=0)rise(A,eS-.1,'heart',1240,770,.55,3,.35,110,34);
  if(A.on('bowlL')&&A.t&&!(f>=2.7))fade(A,.75,()=>A.put(alt(A.t,'wisp','wisp.b',3),902,745,.55));
  if(A.on('girl')){
   if(m(f,1.5,2.7)){rise(A,f-1.5,'steam',902,730,.5,4,.2,160,28);pop(A,f,1.5,2.7,'bang',860,640,.9);}
   if(m(f,4,5.2))rise(A,f-4,'frost',1076,716,.9,4,.2,90,36);
   if(f>=6.6&&f<9.6)rise(A,f-6.6,'heart',1150,700,.7,4,.4,130,44);}}},
// 6 坐坐看
{bg:'bg.6',FT:10.4,sk:SK(1032,530,.5),
 st:{chairL:S('chairL',766,988,.78,seq([.3,'wood',200],[.9,'wood',200]),{grp:'c',ts:1}),chairM:S('chairM',954,990,.76,seq([.3,'puff'],[1.4,'blip']),{grp:'c',ts:1}),chairS:S('chairS',1118,990,.76,seq([.3,'creak'],[1.3,'creak']),{grp:'c',ts:1.12}),girl:S('girl.stand',1264,992,.68,seq([.3,'hey',560],[1.3,'hop']))},
 gap:230,fgo:()=>{later(.6,()=>play('hop'));later(1.4,()=>play('wood',160));later(2.8,()=>play('hop'));later(3.6,()=>play('puff'));later(5,()=>play('hop'));later(5.8,()=>play('bell'));later(7,()=>play('creak'));later(7.4,()=>{play('wood',130);play('rattle');});later(8.6,()=>play('hey',300));},
 draw(A){const f=A.f;
  hearth(A);clock(A);
  A.seek();
  const brk=A.on('girl')&&f>=7.2;
  who(A,'chairL',e=>({r:wig(e,.3,1.4,4,4)}),null);
  who(A,'chairM',e=>({id:m(e,.3,.9)||m(e,1.4,1.9)?'chairM.sink':0,sy:1-hopA(e,.3,2,2,.06)}),f=>A.on('girl')&&m(f,3.4,5)?{img:'chairM.sink'}:null);
  who(A,'chairS',e=>({r:wig(e,.3,2,4,6),id:brk?'chairS.broken':0}),f=>brk?{img:f<7.6?alt(f,'chairS.broken2','chairS.broken',20):'chairS.broken'}:null);
  const G0=[1264,992],L1=[766,866],M1=[954,915],S1=[1118,922];
  who(A,'girl',e=>({id:m(e,.3,2)?'girl.spin':0,r:wig(e,.3,2,2,5),dy:-hopA(e,.3,2,2,20)}),f=>{
   if(f<.5)return{img:'girl.stand'};
   if(f<1.4){const p=leap(f,.5,.9,G0,L1,190);return{img:p.air?'girl.jump':'girl.sit.hard',x:p.x,y:p.y};}
   if(f<2.8)return{img:'girl.sit.hard',x:L1[0],y:L1[1]-hopA(f,1.4,2.2,2,16)};
   if(f<3.6){const p=leap(f,2.8,.8,L1,M1,170);return{img:'girl.jump',x:p.x,y:p.y};}
   if(f<5)return{img:'girl.sit.soft',x:M1[0],y:M1[1]+ss(3.6,4.1,f)*20};
   if(f<5.8){const p=leap(f,5,.8,M1,S1,150);return{img:'girl.jump',x:p.x,y:p.y};}
   if(f<7.2)return{img:'girl.sit.happy',x:S1[0],y:S1[1],r:f>6.6?Math.sin(f*40)*3:0};
   const k=ss(7.2,7.6,f),p=leap(f,7.6,.9,[1118,975],[1262,978],60);
   if(f<7.6)return{img:'girl.fall',x:1118,y:lerp(922,975,k)};
   return{img:f<9?'girl.fall':'girl.fall.laugh',x:p.x,y:p.y};});
  if(A.on('girl')){pop(A,f,1.6,2.8,'bang',830,640,.9);pop(A,f,3.9,5,'quest',1010,690,.9);pop(A,f,6,6.9,'heart',1150,700,.8);
   if(m(f,7.2,8)){pop(A,f,7.2,8,'crack',1020,950,.8);pop(A,f,7.25,8,'crack',1228,940,.6);rise(A,f-7.3,'dust',1118,1000,.42,3,.1,40,90);}}}},
// 7 睡睡看
{bg:'bg.7',FT:10.4,sk:SK(1092,424,.5),
 st:{bedL:S('bedL',758,948,.82,seq([.3,'wood',200],[.8,'wood',200]),{grp:'d',ts:1}),bedM:S('bedM',964,948,.82,seq([.3,'puff'],[1.3,'puff']),{grp:'d',ts:1}),bedS:S('bedS',1142,948,.82,seq([.3,'page'],[1.4,'page']),{grp:'d',ts:1.12}),girl:S('girl.yawn',1284,988,.66,seq([.4,'blow'],[1.6,'blow']))},
 gap:230,fgo:()=>{later(.8,()=>play('hop'));later(1.8,()=>play('wood',160));later(3,()=>play('hop'));later(3.8,()=>play('puff'));later(5,()=>play('hop'));[6.6,8,9.4].forEach(t=>later(t,()=>play('blow')));},
 draw(A){const f=A.f;
  clouds(A,[['c1',984,288,.42]]);
  lampAt(A);
  A.seek();
  const inS=A.on('girl')&&f>=5.8;
  who(A,'bedL',e=>({id:m(e,.3,.7)||m(e,.9,1.3)?'bedL.pat':0,sy:1-hopA(e,.3,1.3,2,.03)}),f=>A.on('girl')&&m(f,1.8,3)?{img:'bedL.hard'}:null);
  who(A,'bedM',e=>({id:m(e,.3,1)||m(e,1.3,2)?'bedM.puff':0}),f=>A.on('girl')&&m(f,3.8,5)?{img:'bedM.puff'}:null);
  who(A,'bedS',e=>({id:inS?(m(e,.3,1.6)?alt(e,'sleep.roll','sleep.roll2',4):'sleep'):m(e,.3,1.8)?'bedS.fold':0}),f=>inS?{img:f<6.6?'sleep.open':m(f,8,8.7)?'sleep.roll':m(f,8.7,9.2)?'sleep.roll2':'sleep'}:null);
  const G0=[1284,988],L1=[758,874],M1=[964,876],S1=[1142,900];
  who(A,'girl',e=>({id:m(e,.3,1.4)?'girl.yawn2':0,sy:1+hopA(e,.3,1.4,1,.05)}),f=>{
   if(f<.8)return{img:f<.4?'girl.yawn':'girl.yawn2'};
   if(f<1.8){const p=leap(f,.8,1,G0,L1,200);return{img:p.air?'girl.jump':'girl.sit.hard',x:p.x,y:p.y};}
   if(f<3)return{img:'girl.sit.hard',x:L1[0],y:L1[1]-hopA(f,1.8,2.6,2,14)};
   if(f<3.8){const p=leap(f,3,.8,L1,M1,160);return{img:'girl.jump',x:p.x,y:p.y};}
   if(f<5)return{img:'girl.sit.soft',x:M1[0],y:M1[1]+ss(3.8,4.3,f)*30};
   if(f<5.8){const p=leap(f,5,.8,M1,S1,140);return{img:p.air?'girl.jump':'girl.sleepy',x:p.x,y:p.y};}
   return{gone:1,img:'sleep',x:1142,y:948,s:.82};});
  const g=A.e('girl');if(g>=0&&inS)A.put(alt(g,'sleep.roll','sleep','4'),1142,948,.82);
  if(A.on('girl')){pop(A,f,2,3,'bang',820,640,.9);pop(A,f,4,5,'quest',1030,690,.9);
   if(f>=6.4){const t=(f-6.4)%2.6;if(f<10.4)rise(A,t,'zed',1180,780,.9,3,.45,150,34);else{fade(A,.95,()=>{A.put('zed',1176,772,.6);A.put('zed',1208,726,.8);A.put('zed',1242,676,1);});}}}}},
// 8 熊熊回家
{bg:'bg.8',FT:8,sk:SK(1180,408,.5),
 st:{papa:S('papa.gasp',774,962,.74,seq([.3,'hey',200],[1,'hey',180])),mama:S('mama.gasp',944,962,.72,seq([.3,'hey',360],[1,'hey',320])),baby:S('baby.cry',1264,986,.74,seq([.3,'squeak'],[1.3,'squeak'])),bowl0:S('bowlS.done',1112,902,.8,seq([.3,'wood',640],[1,'wood',500]),{ts:1.5})},
 fgo:()=>{play('hey',180);later(2,()=>play('hey',340));later(3.9,()=>play('squeak'));later(4.5,()=>play('squeak'));later(6,()=>play('tummy',1));},
 draw(A){const f=A.f;
  clouds(A,[['c1',962,250,.42]]);
  A.sc('pot',tapped('pot')?alt(A.t,'pot','pot.a',10):'pot',1268,620,.72,{hop:14,fx:['clank'],say:'鍋子空空響。'});
  A.seek();
  who(A,'papa',e=>({id:m(e,.3,2)?alt(e,'papa.ask','papa.gasp',6):0,dy:-hopA(e,.3,1,1,40)}),f=>({img:m(f,.3,1.9)?alt(f,'papa.ask','papa.gasp',6):f>=3.9?'papa.point':'papa.gasp',y:962-hopA(f,.1,.7,1,40)}));
  who(A,'mama',e=>({id:m(e,.3,2)?alt(e,'mama.ask','mama.gasp',6):0,r:wig(e,.3,2,6,3)}),f=>({img:m(f,2,3.7)?alt(f,'mama.ask','mama.gasp',6):'mama.gasp',y:962-hopA(f,1.9,2.5,1,40)}));
  A.put('table.b',0,0,1);
  A.put('bowlL.sp',794,906,.62);A.put('bowlM.sp',964,906,.62);
  who(A,'baby',e=>({id:m(e,.3,2.2)?alt(e,'baby.cry2','baby.cry',6):0,r:wig(e,.3,2.2,6,3)}),f=>({img:m(f,3.8,5.8)?'baby.sadpoint':f>=5.8?alt(f,'baby.cry','baby.cry2',4):'baby.cry'}));
  who(A,'bowl0',e=>{const k=ss(.3,.9,e)*(1-ss(1.7,2.3,e));return{r:-k*62,dy:-k*40};},null);
  if(A.on('papa'))pop(A,f,.3,1.9,'quest',690,600,1);
  if(A.on('mama'))pop(A,f,2,3.7,'quest',900,640,1);
  if(A.on('baby')){pop(A,f,3.9,5.8,'bang',1310,740,.8);if(f>=5.8&&f<8)rise(A,f-5.8,'porr',1230,850,.5,2,.5,-90,60);}}},
// 9 誰坐過
{bg:'bg.9',FT:8,sk:SK(668,1000,.55),
 st:{papa:S('papa.point',858,986,.72,seq([.3,'hey',200],[1.2,'wood',240])),mama:S('mama.cush',1006,986,.72,seq([.3,'puff'],[1,'puff'])),baby:S('baby.leg',1140,986,.72,seq([.3,'squeak'],[1.2,'wood',420])),broken:S('chairS.broken',1272,980,.64,seq([.3,'creak'],[.9,'wood',160]),{ts:1.3})},
 fgo:()=>{play('hey',200);later(1.4,()=>play('hey',340));later(2.8,()=>play('squeak'));later(4.6,()=>play('blip'));later(5.6,()=>play('note',660));later(6.4,()=>play('win'));},
 draw(A){const f=A.f;
  A.sc('fire','fire',1070,786,.82,{hop:4,fx:['puff']});clock(A);hits.splice(hits.findIndex(h=>h[0]==='fire'),1);
  for(const[n,x]of[['cd1',980],['cd2',1160]]){A.hit(n,x-40,420,80,110,['note',990],'蠟燭亮晶晶。');if(tapped(n))rise(A,now-fix[n],'spark',x,440,.5,3,.2,90,34);}
  A.sc('cl','chairL.messy',726,934,.7,{hop:8,fx:['wood',200],say:'大椅子的坐墊歪了。'});
  A.put('chairM.flat',1000,928,.7);
  A.seek();
  who(A,'papa',e=>({id:m(e,.3,2)?alt(e,'papa.look','papa.point',5):0}),f=>({img:m(f,.3,2.4)?alt(f,'papa.point','papa.tilt',3):f>=2.8?'papa.tilt':'papa.point'}));
  const k=ss(3.2,4.2,f);
  who(A,'mama',e=>({id:m(e,.3,2)?alt(e,'mama.cush.pat','mama.cush',8):0}),f=>f<3.2?{img:m(f,1.4,2.8)?'mama.cush.pat':'mama.cush'}:f<4.2?{img:'mama.cush',x:lerp(1006,1034,k),dy:0}:{img:f<6?alt(f,'mama.pat.cush2','mama.pat.cush',6):'mama.pat.cush',x:1034});
  who(A,'baby',e=>({id:m(e,.3,2.2)?alt(e,'baby.leg.up','baby.leg',5):0,r:wig(e,.3,2.2,2,4)}),f=>({img:m(f,2.6,4.8)?'baby.leg.up':f>=5.2?'baby.leg.ok':'baby.leg'}));
  who(A,'broken',e=>({id:m(e,.3,1.6)?alt(e,'chairS.broken2','chairS.broken',14):0,r:wig(e,.3,1.6,4,5)}),null);
  if(A.on('papa'))pop(A,f,.4,2.4,'quest',760,600,1);
  if(A.on('baby')&&A.on('mama'))rise(A,f-5.2,'heart',1100,760,.6,4,.35,130,40);}},
// 10 床上有人
{bg:'bg.10',FT:8.4,sk:SK(902,424,.5),
 st:{papa:S('papa.tilt',750,988,.72,seq([.3,'hey',200],[1.3,'hey',220])),mama:S('mama.shh',908,988,.7,seq([.4,'blow'])),baby:S('baby.point',1062,988,.7,seq([.3,'hop'],[.9,'hey',620])),sleep:S('sleep',1262,978,.98,seq([.3,'blow'],[1.6,'blow']),{ts:1.1})},
 fgo:()=>{play('hey',640);later(.6,()=>play('hey',720));later(2.2,()=>play('blip'));later(3,()=>play('hey',560));later(3.6,()=>play('hey',220));},
 draw(A){const f=A.f;
  clouds(A,[['c1',984,288,.42]]);
  lampAt(A);
  A.put('bedL.messy',752,890,.72);A.put('bedM.messy',950,890,.72);
  A.seek();
  who(A,'papa',e=>({id:m(e,.3,2)?alt(e,'papa.look','papa.tilt',4):0}),f=>f>=3.2?{img:f<5?'papa.gasp':'papa.tilt'}:null);
  who(A,'mama',e=>({r:wig(e,.3,1.8,2,5),dy:-hopA(e,.3,1,1,16)}),f=>f>=3.2?{img:f<5.6?'mama.gasp':'mama.shh'}:null);
  who(A,'baby',e=>({id:m(e,.3,1.8)?'baby.point.jump':0,dy:-hopA(e,.3,1.8,2,50)}),f=>({img:m(f,.2,2.2)?'baby.point.jump':f>=3.2&&f<5?'baby.wave':'baby.point',y:988-hopA(f,.2,2.2,3,46)}));
  const up=A.on('baby')&&f>=2.2;
  who(A,'sleep',e=>({id:up?(m(e,.3,1.8)?alt(e,'sleep.wake2','sleep.wake',5):0):m(e,.3,2)?alt(e,'sleep.roll','sleep.roll2',3.5):0,dy:up?-hopA(e,.3,1,1,30):0}),f=>up?{img:f<2.9?'sleep.open':f<5.4?'sleep.wake':'sleep.wake2',dy:0,y:978-hopA(f,2.9,3.5,1,36)}:null);
  if(A.on('sleep')&&!up){if(A.t)rise(A,(A.t%3),'zed',1300,800,.6,2,.6,110,26);}
  if(A.on('baby'))pop(A,f,.4,2.4,'bang',1120,700,1);
  if(up)pop(A,f,3,4.6,'quest',1290,700,1);}},
// 11 跑回家
{bg:'bg.11',FT:10,sk:SK(694,966),
 st:{hay:S('hay',1122,988,.78,seq([.3,'puff'],[1.2,'puff']),{ts:1}),girl:S('girl.sit',1126,722,.68,seq([.3,'hey',640],[1,'hey',700]),{ts:1}),baby:S('win.baby',964,642,.74,seq([.3,'hey',620],[1.3,'hey',700])),both:S('win.both',762,642,.7,seq([.3,'hey',260],[1,'hey',360]),{ts:1})},
 fgo:()=>{play('hey',720);later(1.4,()=>play('hop'));later(2.2,()=>play('puff'));[3.4,3.8,4.2,4.6,5,5.4].forEach((t,i)=>later(t,()=>play('wood',300+(i%2)*60)));later(4,()=>play('hey',620));later(6.4,()=>play('hey',660));},
 draw(A){const f=A.f;
  A.hit('lv',1400,560,200,220,['puff'],'森林的樹沙沙響。');leafFall(A,'lv',1340,540);A.hit('lv2',1240,520,130,100,['puff'],'森林的樹沙沙響。');leafFall(A,'lv2',1310,520);
  A.sc('fl','bloom',668,912,.7,{id2:'bloom2',hop:14,fx:['note',740],say:'花圃的花點點頭。'});
  A.seek();
  who(A,'both',e=>({id:m(e,.3,2.2)?'win.both.look':0,dy:-hopA(e,.3,1.2,1,14)}),f=>({img:f>=6?alt(f,'win.both.wave','win.both',5):f>=.6?'win.both.look':'win.both'}));
  who(A,'baby',e=>({id:m(e,.3,2.2)?alt(e,'win.baby.wave','win.baby.wave2'):0}),f=>({img:f>=3.2&&f<8?alt(f,'win.baby.wave','win.baby.wave2',8):'win.baby'}));
  const landed=A.on('girl')&&f>=2.2&&f<3.2;
  who(A,'hay',e=>({id:m(e,.3,.8)||m(e,1.2,1.7)?'hay.puff':0}),f=>landed?{img:'hay.squash'}:null);
  who(A,'girl',e=>({id:m(e,.3,2)?alt(e,'girl.sit.happy','girl.sit.soft',6):0,dy:-hopA(e,.3,1.2,1,18)}),f=>{
   if(f<.3)return{img:'girl.sit'};
   if(f<1.4)return{img:'girl.sit.soft',x:1126,y:722-hopA(f,.3,1,1,26)};
   if(f<2.2){const p=leap(f,1.4,.8,[1126,722],[1122,942],150);return{img:'girl.jump',x:p.x,y:p.y};}
   if(f<3.2)return{img:'girl.fall',x:1122,y:920+hopA(f,2.2,2.7,1,-12)};
   if(f<3.6){const p=leap(f,3.2,.4,[1122,920],[1224,990],60);return{img:'girl.run',x:p.x,y:p.y};}
   if(f<5)return W2(f,3.6,1.4,[1224,990,.68],[1304,852,.5],'girl.run','girl.run2',16,10);
   if(f<6.4)return W2(f,5,1.4,[1304,852,.5],[1282,712,.3],'girl.run','girl.run2',10,10);
   return{img:f<8.8?alt(f,'girl.wave','girl.wave2',7):'girl.wave',x:1282,y:712,s:.3};});
  if(A.on('hay')&&m(f,2.2,3))rise(A,f-2.2,'dust',1122,960,.45,3,.05,70,90);
  if(A.on('girl'))pop(A,f,.4,1.4,'bang',1180,560,.9);}},
// 12 說對不起
{bg:'bg.12',FT:9,sk:SK(1148,806,.5),
 st:{girl:S('girl.honey',1258,987,.7,seq([.3,'hey',560],[1.3,'hey',420])),mama:S('mama.pot',752,988,.72,seq([.3,'puff'],[1.2,'clank'])),papa:S('papa.hammer',914,988,.72,seq([.6,'wood',300],[1.2,'wood',300],[1.8,'wood',300])),sit:S('sit',1096,988,.74,seq([.3,'laugh'],[1.4,'hop']))},
 fgo:()=>{play('hey',520);[2.6,3.2,3.8].forEach(t=>later(t,()=>play('wood',300)));later(4.6,()=>play('bell'));later(5.4,()=>play('laugh'));later(6.6,()=>play('win'));},
 draw(A){const f=A.f;
  A.hit('vase',1150,556,96,90,['note',740],'桌上的小花香香的。');if(tapped('vase'))rise(A,now-fix.vase,'heart',1196,560,.45,3,.2,90,34);
  A.hit('bt',760,160,520,110,['bell'],'彩旗飄呀飄。');if(tapped('bt',1.4))rise(A,now-fix.bt,'spark',1020,250,.6,5,.12,60,110);
  A.seek();
  const happy=f>=5,j=f>=5&&f<7.6?Math.abs(Math.sin((f-5)*Math.PI*1.2))*34:0;
  who(A,'mama',e=>({id:m(e,.3,2.2)?'mama.pot.up':0,dy:-hopA(e,.3,1.2,1,20)}),f=>happy?{img:'mama.pot.up',y:988-j}:null);
  const e=A.e('mama');if(e>=0)rise(A,e-.3,'steam',752,760,.4,3,.35,120,20);
  who(A,'papa',e=>({id:m(e,.3,2.2)?(Math.sin(e*10.5)>0?'papa.hammer.down':'papa.hammer.up'):0}),f=>m(f,2.4,4.4)?{img:Math.sin((f-2.4)*10.5)>0?'papa.hammer.down':'papa.hammer.up'}:happy?{img:'papa.hammer.up',y:988-j}:null);
  who(A,'sit',e=>({id:m(e,.3,2.2)?alt(e,'sit.kick','sit',7):0}),f=>happy?{img:alt(f,'sit.clap','sit.kick',6)}:null);
  who(A,'girl',e=>({id:m(e,.3,2.2)?'girl.sorry':0}),f=>m(f,.3,2.6)?{img:'girl.sorry',y:987+ss(.3,.8,f)*6}:happy?{img:'girl.happy.honey',y:987-j}:null);
  if(A.on('papa')&&m(f,2.4,4.4)&&Math.sin((f-2.4)*10.5)>0)A.put('spark',1040,884,.45);
  if(f>=5&&A.on('girl')){[[800,620],[960,560],[1100,640],[1240,590]].forEach(([x,y],i)=>pop(A,f,5+i*.25,8.6,'heart',x,y-(f-5)*10,.8));}}},
]});}

START();
