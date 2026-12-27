// 《三隻山羊》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
// 找小青蛙
const SK=(x,y,s=.7)=>({img:'frog',hap:'frog.h',x,y,s,keep:1});
const clouds=(A,list)=>list.forEach(([n,x,y,s,id='cloud'])=>A.sc(n,id,x+Math.sin(A.t*.12+y)*22,y,s,{hop:10,fx:['puff']}));
const tapped=(n,d=1.2)=>(now-(fix[n]??-9))<d, flap=(n,a,b,d=1.2,r=14)=>tapped(n,d)&&Math.sin(now*r)>0?b:a;
// 背景會動的
const socks=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x,y,s,{swing:18,fx:['creak']}));
const sock3=(A,x0,x1,y,n)=>socks(A,[[n+'1','sock.a',x0+(x1-x0)*.2,y+14,.8],[n+'2','sock.b',x0+(x1-x0)*.48,y+19,.8],[n+'3','sock.c',x0+(x1-x0)*.76,y+14,.8]]);
const splashAt=(A,x,y,a,s=.6)=>{if(a>.02)A.put('splash',x,y,s*a,0,s*Math.min(1,a*1.2));};
BOOK({side:'#ead7b6',tray:'#9fcbe6',pages:[
// 1 草吃光了
{bg:'bg.1',FT:6,sk:SK(768,484,.6),
 st:{kid:S('kid',782,932,1,seq([.3,'bell'],[.8,'bell'],[1.2,'squeak'])),mid:S('mid',1220,944,.95,seq([.3,'wood',260],[.9,'wood',260],[1.3,'hey',300])),big:S('big',978,720,.8,seq([.4,'hey',190],[1.2,'hey',170])),grass:S('grass',1004,964,.9,seq([.2,'puff'],[1,'puff']),{ts:1.2,T:2.2})},
 fgo:()=>{play('tummy');later(1,()=>play('tummy',1));later(2.2,()=>play('tummy'));later(3.6,()=>play('hey',320));},
 draw(A){const k=A.e('kid'),n=A.e('mid'),b=A.e('big'),g=A.e('grass'),f=A.f;
  clouds(A,[['c1',760,200,.55],['c2',1240,280,.42]]);
  A.sc('door','door',690,700,1,{id2:'door.o',hop:0,fx:['creak'],say:'羊圈的門嘎一聲。'});A.seek();
  const look=f>=2.6, gr=f>=.2&&f<2.6;
  A.item('big',{id:m(b,.3,2.2)?'big.baa':look?'big.look':0,dx:gr?wig(f,.4,2.4,10,6):0});
  A.item('grass',{r:wig(g,.1,2,6,9)+(gr?wig(f,.4,2.4,6,5):0)});
  A.item('kid',{id:m(k,.3,1.9)?'kid.hop':look?'kid.look':0,dy:-hopA(k,.2,2,2,70),dx:gr?wig(f,.2,2.2,10,6):0});
  A.item('mid',{id:m(n,.2,.8)||m(n,1.1,1.7)?'mid.stomp':look?'mid.side':0,dx:gr?wig(f,.3,2.3,10,6):0});}},
// 2 對面好多草
{bg:'bg.2',FT:6,sk:SK(930,996,.66),
 st:{hill:S('hill',1010,572,1,seq([.2,'blow'],[1.2,'note',700]),{ts:1}),kid:S('kid.rear',744,930,1.05,seq([.3,'bell'],[1.2,'hey',440])),sun:S('sun',756,262,.62,seq([.2,'bell'],[.9,'note',880]),{ts:1}),fly:S('fly',1248,866,1,seq([.2,'tweet']),{ts:1.3})},
 fgo:()=>{play('note',660);later(1,()=>play('note',784));later(2,()=>play('note',880));later(3.6,()=>play('bell'));},
 draw(A){const h=A.e('hill'),k=A.e('kid'),s=A.e('sun'),y=A.e('fly'),f=A.f,t=A.t;
  clouds(A,[['c1',1010,210,.6],['c2',1260,150,.45]]);
  A.hit('river',760,640,520,110,['water'],'河水嘩啦嘩啦流。');if(tapped('river')){const a=(now-fix.river)/1.2;fade(A,1-a,()=>A.put('ring',1030,700,.5+a));}
  A.item('hill',{k:1+(h>=0?hopA(h,.2,2.2,3,.045):0),r:wig(h,.2,2.4,4,1.2)+(f>=0?wig(f,.3,3,4,1):0)});
  A.item('sun',{id:m(s,.3,2.1)?(Math.sin(s*9)>0?'sun.r':'sun'):0,k:1+(s>=0?A.hump(0,.6,1.6,2.4,s)*.14:0)});
  A.seek();
  A.item('kid',{id:m(k,.3,2)?'kid.rear2':0,dy:-hopA(k,.2,2.1,2,56)+(f>=0?-hopA(f,3.4,4.8,2,30):0)});
  // 蝴蝶：演出飛一圈回來；結尾飛到對面山上停著
  const q=A.q('fly');q.after=null;const go=f>=0?ss(.4,3.4,f):0;
  if(go>0&&A.on('fly')){const x=lerp(1248,1118,go)+Math.sin(go*9)*46,yy=lerp(866,486,go)-Math.sin(go*Math.PI)*90;A.put(go<1&&Math.sin(f*16)>0?'fly2':'fly',x,yy,lerp(1,.6,go));q.after=()=>({x,y:yy,s:lerp(1,.6,go)});}
  else A.item('fly',{id:y>=0&&Math.sin(y*16)>0&&y>.2&&y<2.4?'fly2':0,dx:wig(y,.2,2.4,2,-70),dy:-wig(y,.2,2.4,1,120)});}},
// 3 一座木橋
{bg:'bg.3',FT:6.4,sk:SK(1322,972,.66),
 st:{bridge:S('bridge',1000,660,.93,seq([.3,'wood',300],[.6,'wood',340],[.9,'wood',380],[1.2,'wood',420]),{ts:1}),troll:S('t.sleep',1000,962,.8,seq([.3,'tummy'],[1.6,'blip']),{ts:1}),fish:S('fish',712,988,.95,seq([.3,'dip'],[1.4,'dip'])),sign:S('sign',724,446,.8,seq([.2,'creak'],[1,'creak']))},
 fgo:()=>{play('blow');later(1.6,()=>play('tummy'));later(3.4,()=>play('wood',220));later(4.4,()=>play('blow'));},
 draw(A){const b=A.e('bridge'),t=A.e('troll'),h=A.e('fish'),g=A.e('sign'),f=A.f;
  clouds(A,[['c1',870,230,.55],['c2',1210,170,.5]]);
  A.sc('bd','bird',806,452,.55,{id2:'bird.fly',hop:30,fx:['tweet'],say:'小鳥叫：啾啾！'});
  A.item('troll',{id:m(f,.3,2.4)?'t.yawn':m(f,2.4,4)?'t.wink':m(t,.3,1)||m(t,1.6,2.2)?'t.wink':0,dy:(t>=0?wig(t,.1,2.4,4,7):0)-(f>=0?A.hump(.2,1,2,2.6,f)*18:0)});
  if(A.on('troll')){A.put('ripple',1000,914,.86);if(t>=0){const a=ss(.2,1.6,t);if(t<1.7){if(t>.2)A.put('bubbles',1062,850-a*30,a*.8);}else splashAt(A,1070,800,A.hump(1.7,1.8,1.9,2.3,t),.22);}}
  A.item('bridge',{dy:-hopA(b,.2,1.8,4,16)});
  A.item('sign',{r:wig(g,.1,2.2,6,9)});
  A.seek();
  A.item('fish',{id:m(h,.3,2)?'fish.j':0,dy:-hopA(h,.2,2.2,2,110),r:wig(h,.2,2.2,2,14)});}},
// 4 小山羊上橋
{bg:'bg.4',FT:6,sk:SK(808,872,.62),
 st:{kid:S('kid',1004,656,1,seq([.2,'wood',700],[.6,'wood',520],[1,'wood',700],[1.4,'wood',520])),mid:S('mid',748,656,.82,seq([.3,'hey',320],[1.2,'hey',300])),duck:S('duck',1110,906,.9,seq([.3,'quack'],[1.4,'water'])),bloom:S('bloom',1278,658,.75,seq([.2,'note',880],[.8,'note',1040]),{ts:1.2})},
 fgo:()=>{play('gulu');later(1.2,()=>play('gulu',5));later(2.6,()=>play('gulu',6));later(3.6,()=>play('hey',460));},
 draw(A){const k=A.e('kid'),n=A.e('mid'),d=A.e('duck'),l=A.e('bloom'),f=A.f;
  clouds(A,[['c1',830,260,.55],['c2',1150,180,.42]]);
  A.sc('vn','vane',1086,369,.85,{r:A.t*12+(tapped('vn',2)?ss(0,2,now-fix.vn)*720:0),hop:0,fx:['creak'],say:'風車轉呀轉。'});
  A.put('bridge',1000,660);A.seek();
  A.item('bloom',{id:m(l,.3,.8)||m(l,1.3,1.8)?'bloom2':0,r:wig(l,.2,2.3,4,7)});
  if(f>.3){const a=ss(.3,1.2,f);A.put(Math.sin(f*7)>0?'bubbles':'bubbles2',930,790+(1-a)*40,a*.9);A.put('bubbles',1062,812,a*.55);}
  const stop=f>=2.4;
  A.item('mid',{id:m(n,.2,.7)||m(n,1,1.5)||m(n,1.8,2.3)?'mid.stomp':0});
  A.item('kid',{id:stop?'kid.scare':m(k,.2,2.1)?(Math.sin(k*11)>0?'kid.hop':'kid.walk'):0,dy:-hopA(k,.2,2.1,4,34),dx:k>=0?wig(k,.2,2.3,1,60):0});
  A.item('duck',{dx:wig(d,.2,2.4,1,-150),dy:Math.sin(A.t*1.6)*5,r:wig(d,.2,2.4,6,5)});}},
// 5 誰在橋上走
{bg:'bg.5',FT:8,endAt:3.4,say:'是誰在我的橋上走？山怪舔舔嘴巴，想吃小山羊。',sk:SK(712,810,.6),
 st:{troll:S('t.peek',1044,798,1.05,seq([.3,'hey',140],[.8,'tummy'])),kid:S('kid.scare',752,744,.95,seq([.3,'bell'],[.6,'bell'],[.9,'bell'])),think:S('think',780,520,.85,seq([.2,'pop'],[1.2,'blip']),{ts:1}),pot:S('pot',1272,748,.8,seq([.3,'clank'],[.9,'clank'],[1.5,'clank']))},
 fgo:()=>{play('yum');later(1.6,()=>play('wood',220));later(3.4,()=>play('hey',180));later(4.6,()=>play('wood',600));later(5,()=>play('wood',640));later(5.4,()=>play('wood',600));later(5.8,()=>play('wood',640));},
 draw(A){const t=A.e('troll'),k=A.e('kid'),h=A.e('think'),p=A.e('pot'),f=A.f;
  clouds(A,[['c1',900,240,.5],['c2',1220,190,.55]]);sock3(A,1070,1330,846,'s');
  A.put('bridge',1000,760,1.15);
  A.item('troll',{id:m(t,.3,1.9)?'t.shout':m(f,.2,1.6)?'t.yum':m(f,1.6,2.6)?'t.think':f>=2.6&&f<4.2?'t.yum':0,dy:(t>=0?-A.hump(.2,.6,1.6,2.2,t)*22:0)+(f>=2.8?wig(f,2.8,4,4,10):0)});
  A.item('pot',{id:m(p,.3,.6)||m(p,.9,1.2)||m(p,1.5,1.8)?'pot.a':m(p,.6,.9)||m(p,1.2,1.5)?'pot.b':0,r:wig(p,.2,2,6,4)});
  A.seek();
  // 想法泡泡：小山羊跑走時一起縮起來
  const gone=f>=4.2?ss(4.2,7.2,f):0,shr=f>=4?ss(4,4.8,f):0;
  if(shr<1)A.item('think',{id:m(h,.5,1)||m(h,1.6,2.1)?'think.w':0,dy:wig(h,.1,2.4,4,-20)+Math.sin(A.t*1.4)*6,k:1-shr});
  const q=A.q('kid');q.after=null;
  if(gone>0&&A.on('kid')){const x=lerp(752,1500,gone),y=744-Math.abs(Math.sin(f*7))*26;A.put(gone<1?(Math.sin(f*14)>0?'kid.hop':'kid.walk'):'kid.walk',x,gone<1?y:744,.95);q.after=()=>({img:'kid.walk',x:1500,y:744});}
  else A.item('kid',{dx:wig(k,.2,2.2,14,9)});}},
// 6 中山羊上橋
{bg:'bg.6',FT:6,sk:SK(676,664,.62),
 st:{mid:S('mid',902,656,1,seq([.3,'wood',300],[.8,'wood',300],[1.4,'wood',300],[1.9,'wood',300])),bird:S('bird',1166,550,1,seq([.3,'tweet'],[1.1,'tweet'],[1.8,'note',990])),boat:S('boat',1000,934,1,seq([.3,'water'])),kid:S('kid.eat2',1258,424,.82,seq([.3,'yum'],[1.4,'yum']))},
 fgo:()=>{play('wood',220);later(.5,()=>play('wood',200));later(1,()=>play('creak'));later(2,()=>play('gulu',6));later(3.4,()=>play('gulu',5));later(4,()=>play('hey',280));},
 draw(A){const n=A.e('mid'),b=A.e('bird'),o=A.e('boat'),k=A.e('kid'),f=A.f,shake=f>=0?A.hump(.2,.6,1.6,2.2,f):0,dy=Math.sin(A.t*18)*9*shake;
  clouds(A,[['c1',930,200,.55],['c2',1220,180,.4]]);
  A.sc('wf','ripple',712,582,.56,{hop:22,fx:['water'],say:'小瀑布嘩啦嘩啦。'});
  A.put('bridge',1000,660+dy);A.seek();
  if(f>1.6){const a=ss(1.6,2.6,f);A.put(Math.sin(f*7)>0?'bubbles':'bubbles2',932,806+(1-a)*40,a);A.put('bubbles2',1080,830,a*.6);}
  A.item('boat',{dx:wig(o,.2,2.5,1,-190)+Math.sin(A.t*.8)*14,dy:Math.sin(A.t*1.7)*5,r:wig(o,.2,2.5,4,8)});
  A.item('kid',{id:m(k,.3,.7)||m(k,1,1.4)||m(k,1.7,2.1)?'kid':0,dy:-hopA(k,2.1,2.5,1,16)});
  A.item('mid',{id:f>=3?'mid.look':m(n,.2,2.2)?(Math.sin(n*9)>0?'mid.stomp':'mid.walk2'):0,dy:dy-hopA(n,.2,2.2,3,26),dx:wig(n,.2,2.4,1,56)});
  A.item('bird',{id:m(b,.3,.8)||m(b,1.1,1.6)||m(b,1.8,2.3)?'bird.sing':0,dy:dy-hopA(b,.2,2.3,3,18)});
  if(b>=0&&b<2.4)[0,.7,1.4].forEach((d,i)=>{const a=(b-d-.3)/1;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI),()=>A.put('note',1228+i*26+Math.sin(a*5)*14,470-a*130,.8));});}},
// 7 山怪又來了
{bg:'bg.7',FT:8,endAt:3,say:'山怪想一想，最大的比較好吃！好吧，你走吧。',sk:SK(690,980,.66),
 st:{troll:S('t.belly',862,940,1.05,seq([.3,'tummy'],[1.2,'tummy',1])),mid:S('mid',1182,548,.9,seq([.3,'hey',300],[.9,'hey',340],[1.5,'wood',300])),turtle:S('turtle',1094,980,.9,seq([.3,'dip'],[1.7,'blip'])),cook:S('cook',1274,914,.8,seq([.2,'gulu'],[1,'gulu',5],[1.8,'puff']))},
 fgo:()=>{play('yum');later(1.4,()=>play('hey',170));later(3,()=>play('wood',300));later(3.5,()=>play('wood',320));later(4,()=>play('wood',340));later(4.5,()=>play('wood',360));later(5,()=>play('wood',380));},
 draw(A){const t=A.e('troll'),n=A.e('mid'),u=A.e('turtle'),c=A.e('cook'),f=A.f;
  clouds(A,[['c1',760,170,.5],['c2',1250,230,.42]]);sock3(A,1074,1250,634,'t');A.sc('lan','lantern',1000,652,.85,{swing:16,fx:['creak'],say:'燈籠晃呀晃。'});
  A.put('bridge',1000,560,1.05);A.seek();
  const sink=f>=1.2?ss(1.2,2.6,f):0;
  A.item('troll',{id:m(t,.3,.8)||m(t,1.2,1.7)?'t.belly2':m(f,.2,1.2)?'t.yum':f>=1.2?'t.sigh':0,dy:sink*34+(t>=0?wig(t,.2,2.2,6,6):0),r:wig(t,.2,2.2,4,3)});
  if(A.on('troll'))A.put('ripple',862,884,1.14);
  const q=A.q('mid');q.after=null;const go=f>=2.8?ss(2.8,6.4,f):0;
  if(go>0&&A.on('mid')){const x=lerp(1182,1540,go),y=548-(go<1?Math.abs(Math.sin(f*7))*22:0);A.put(go<1&&Math.sin(f*14)>0?'mid.stomp':'mid.walk3',x,y,.9);q.after=()=>({img:'mid.walk3',x:1540,y:548});}
  else A.item('mid',{id:m(n,.3,.7)||m(n,1.1,1.5)?'mid.no':m(n,.7,1.1)||m(n,1.5,1.9)?'mid.no2':0,dy:-hopA(n,1.9,2.4,2,20)});
  A.item('turtle',{id:m(u,.3,1.8)?'turtle.h':0,dy:hopA(u,.3,.9,1,8),r:wig(u,1.8,2.4,2,6)});
  A.item('cook',{id:m(c,.2,2.3)?(Math.sin(c*11)>0?'cook.a':'cook.b'):0});
  if(c>=0)[0,.6,1.2].forEach(d=>{const a=(c-d-.2)/1.1;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI),()=>A.put('steam',1274+wig(a,0,1,2,22),770-a*110,.5+a*.6));});}},
// 8 轟轟的腳步
{bg:'bg.8',FT:6,dark:false,sk:SK(676,668,.66),
 st:{big:S('big',958,656,.95,seq([.3,'dong'],[.9,'dong'],[1.5,'dong'],[2.1,'dong'])),bird:S('bird',704,300,.9,seq([.3,'tweet'],[1,'tweet']),{ts:1.3}),apple:S('apple',706,452,.8,seq([.3,'wood',420],[.8,'wood',460],[1.3,'wood',420]),{ts:1.3}),pals:S('pals',1244,420,.72,seq([.3,'hey',420],[1,'hey',360],[1.6,'laugh']),{ts:1})},
 fgo:()=>{play('dong');later(.7,()=>play('dong'));later(1.4,()=>play('dong'));later(2,()=>play('creak'));later(2.6,()=>play('water'));later(3.6,()=>play('dong'));},
 draw(A){const g=A.e('big'),b=A.e('bird'),p=A.e('apple'),l=A.e('pals'),f=A.f;
  // 重踏時整座橋跟著震
  const thud=(g>=0?hopA(g,.3,2.3,4,1)*A.hump(.2,.4,2.1,2.4,g):0),bend=f>=0?wig(f,.3,3.3,5,26)*(1-ss(.3,3.3,f)*.5):0,dy=thud*14+bend;
  clouds(A,[['c1',900,180,.6],['c2',1220,230,.45]]);
  A.sc('lv','leaves',724,348,.85,{swing:22,fx:['puff'],say:'蘋果樹的葉子沙沙響。'});
  A.put('bridge',1000,660+dy);A.seek();
  if(f>=0){const a=A.hump(1,1.6,2.6,3.4,f);splashAt(A,720,820,a,.7);splashAt(A,1282,820,a,.7);}
  A.item('pals',{id:m(l,.3,.8)||m(l,1.1,1.6)||m(l,1.8,2.3)||(f>3&&Math.sin(f*7)>0)?'pals.up':0});
  A.item('apple',{r:wig(p,.2,2.3,8,24)+(f>=0?wig(f,.3,3.2,10,18):0)});
  A.item('big',{id:m(g,.3,.75)||m(g,1.25,1.75)?'big.stomp':m(g,.75,1.25)||m(g,1.75,2.3)?'big.walk2':0,dy:dy-thud*30});
  const q=A.q('bird');q.after=null;
  A.item('bird',{id:(b>.2&&b<2.4&&Math.sin(b*18)>0)?'bird.fly':0,dx:b>=0?wig(b,.2,2.4,2,110):0,dy:b>=0?-A.hump(.2,.9,1.7,2.4,b)*150:0});}},
// 9 我才不怕你
{bg:'bg.9',FT:6,sk:SK(1322,966,.66),
 st:{troll:S('t.stand',1158,712,.95,seq([.2,'wood',200],[.5,'hey',130],[1,'hey',120])),big:S('big',816,712,.92,seq([.3,'wood',220],[.8,'wood',220],[1.4,'blow'])),cloud:S('cloud.f',1000,236,.8,seq([.3,'puff'],[1.2,'blip']),{ts:1}),peek:S('peek',1232,398,.78,seq([.3,'blip'],[1.5,'blip']),{ts:1})},
 fgo:()=>{play('blow');later(.8,()=>play('wood',200));later(1.6,()=>play('dong'));later(2.6,()=>play('hey',520));},
 draw(A){const t=A.e('troll'),g=A.e('big'),c=A.e('cloud'),p=A.e('peek'),f=A.f;
  A.sc('sd','sunset',726,302,.86,{hop:14,fx:['bell'],say:'太陽公公要下山了。'});
  A.hit('river',760,830,520,150,['water'],'河水好深喔。');if(tapped('river')){const a=(now-fix.river)/1.2;fade(A,1-a,()=>A.put('ring',1000,900,.6+a*1.2));}
  A.put('bridge',1000,720,1.05);A.seek();
  A.item('cloud',{id:m(c,.3,.9)||m(c,1.4,2)?'cloud.f2':f>1.6?'cloud.f2':0,dx:Math.sin(A.t*.5)*14+wig(c,.2,2.4,2,40)});
  A.item('peek',{id:m(p,.3,1)?'peek.out':m(p,1.2,2)?'peek.hide':f>=2.6?'peek.out':0});
  const back=f>=1.2?ss(1.2,2,f):0;
  A.item('troll',{id:m(t,.3,2)?'t.roar':f>=1.4?'t.back':0,dy:-hopA(t,.2,1,1,60)-(back>0&&back<1?Math.sin(back*Math.PI)*34:0),dx:back*44});
  if(f>=0&&A.on('troll')){const q=A.q('troll');q.after=()=>({img:'t.back',x:1202,y:712});}else A.q('troll').after=null;
  A.item('big',{id:f>=.3?(f<1.2?'big.low':'big.brave'):m(g,.3,.8)||m(g,1,1.4)?'big.stomp':m(g,1.4,2.3)?'big.snort':0,dy:-hopA(g,.3,1.4,2,20),dx:f>=0?A.hump(.3,.8,1.2,1.8,f)*30:0});
  if(g>1.4&&g<2.4){const a=(g-1.4)/1;fade(A,Math.sin(a*Math.PI),()=>{A.put('steam',928+a*46,650+a*14,.34+a*.2);A.put('steam',748-a*46,650+a*14,.34+a*.2,0,.34+a*.2,-(.34+a*.2));});}}},
// 10 咚！頂下去
{bg:'bg.10',FT:7,sk:SK(702,890,.62),
 st:{big:S('big.low',830,712,.8,seq([.2,'wood',260],[.9,'heave'],[1.2,'wood',300])),troll:S('t.fly',1236,384,.74,seq([.2,'hey',520],[.9,'hey',600]),{ts:1}),bang:S('bang',1072,548,.66,seq([.2,'clank'],[.4,'pop']),{ts:1}),fish:S('fish.j',1240,950,1,seq([.3,'dip'],[1.5,'dip']))},
 fgo:()=>{play('heave');later(.7,()=>play('clank'));later(.8,()=>play('hey',560));later(2.5,()=>{play('dip');play('water');});later(3.4,()=>play('water'));later(5,()=>play('win'));},
 draw(A){const g=A.e('big'),t=A.e('troll'),n=A.e('bang'),h=A.e('fish'),f=A.f;
  clouds(A,[['c1',790,200,.55],['c2',1230,190,.42]]);
  A.sc('rd','reed',1290,1004,.8,{swing:16,fx:['creak']});A.sc('rd2','reed',736,1006,.7,{swing:16,fx:['creak']});
  A.put('bridge',1000,720);A.seek();
  const fall=f>=.7?ss(.7,2.5,f):0;
  A.item('fish',{dy:-hopA(h,.2,2.3,2,120)-(f>=2.4?hopA(f,2.6,4,1,90):0),r:wig(h,.2,2.3,6,16)});
  A.item('big',{id:f>=4?'big.baa':0,dx:g>=0?-A.hump(.2,.6,.8,1,g)*50+A.hump(.9,1.2,1.5,2.3,g)*86:A.hump(.2,.6,.7,1.3,f>=0?f:0)*96});
  if(A.on('bang'))A.item('bang',{k:1+(n>=0?wig(n,.2,1.8,3,.3):0)+(f>=0?A.hump(.5,.7,.9,1.5,f)*.4:0),r:n>=0?ss(.2,2.2,n)*360:0});else A.item('bang');
  const q=A.q('troll');q.after=null;
  if(fall>0&&A.on('troll')){
   if(f<2.5)A.put('t.fly',lerp(1220,1076,fall),lerp(390,930,fall*fall),.78,fall*540);
   else{const up=ss(2.7,3.6,f);A.put('t.float',1064,918+(1-up)*40+Math.sin(A.t*1.8)*4,.62*(.4+.6*up));q.after=()=>({img:'t.float',x:1064,y:918,s:.62});}
   splashAt(A,1064,900,A.hump(2.3,2.7,3.3,4.2,f),1);}
  else A.item('troll',{r:t>=0?ss(.2,2.2,t)*360:Math.sin(A.t*2)*4});}},
// 11 山怪漂走了
{bg:'bg.11',FT:8,sk:SK(1318,804,.66),
 st:{splash:S('splash',1216,704,.8,seq([.2,'water'],[1.2,'dip']),{ts:1}),duck:S('ducks',768,660,.72,seq([.3,'quack'],[1.2,'quack']),{ts:1}),troll:S('t.float',998,812,.9,seq([.3,'water'],[.9,'water']),{ts:1}),lily:S('lily',760,944,.85,seq([.2,'blip'],[1.4,'blip']))},
 fgo:()=>{play('water');later(1.2,()=>play('hey',200));later(2.4,()=>play('water'));later(3.6,()=>play('hey',180));later(5.4,()=>play('bell'));},
 draw(A){const t=A.e('troll'),l=A.e('lily'),d=A.e('duck'),s=A.e('splash'),f=A.f;
  clouds(A,[['c1',940,190,.55],['c2',1230,170,.45]]);
  A.sc('fl','flag',1000,452,.55,{id2:'flag.b',hop:12,fx:['note',740],say:'橋上的小旗飄呀飄。'});A.put(Math.sin(A.t*4)>0?'flag':'flag.b',916,458,.45);
  A.item('splash',{id:m(s,.3,.9)||m(s,1.3,1.9)?'splash2':0,k:1+(s>=0?wig(s,.2,2.2,4,.08):0)});
  A.item('duck',{id:m(d,.5,1)||m(d,1.6,2.1)?'ducks.b':0,dx:wig(d,.2,2.4,1,-110),dy:Math.sin(A.t*1.5)*4});
  A.seek();
  const q=A.q('troll');q.after=null;const go=f>=.4?ss(.4,6.6,f):0;
  // 山怪的位置和大小；荷葉漂過去戴在他頭上
  const tx=lerp(998,1000,go)+Math.sin(go*7)*60,ty=lerp(812,566,go),tz=lerp(.9,.3,go),cap=f>=0?ss(.2,2.2,f):0,z=tz/.9;
  const lq=A.q('lily');lq.after=null;
  if(go>0&&A.on('troll')){A.put(Math.sin(f*7)>0?'t.wave':'t.float2',tx,ty,tz);q.after=()=>({img:'t.wave',x:1000,y:566,s:.3});}
  else A.item('troll',{id:m(t,.3,.7)||m(t,1,1.4)||m(t,1.7,2.1)?'t.float2':0,dy:Math.sin(A.t*1.6)*6+(t>=0?wig(t,.2,2.2,6,9):0),r:wig(t,.2,2.2,4,4)});
  if(cap>0&&A.on('lily')){const hx=tx-106*z,hy=ty-126*z,k=.55*z,x=lerp(760,hx,cap),y=lerp(944,hy,cap)-Math.sin(cap*Math.PI)*120,s=lerp(.85,k,cap);A.put('lily',x,y,s);lq.after=()=>({x:1000-106/3,y:566-42,s:.18});}
  else A.item('lily',{r:wig(l,.2,2.2,2,24),dy:-hopA(l,.2,2.2,2,30)});}},
// 12 吃得胖胖的
{bg:'bg.12',FT:8,sk:SK(674,872,.66),
 st:{big:S('big.fat',986,744,.8,seq([.4,'tummy'],[1,'hey',130])),kid:S('kid.fat',748,954,.9,seq([.3,'laugh'],[1.4,'bell'])),mid:S('mid.fat',1224,928,.85,seq([.3,'yum'],[1.5,'yum'])),hay:S('hay',992,966,.9,seq([.3,'note',760],[.9,'note',900])),sun:S('sun',1240,300,.66,seq([.2,'bell'],[1,'note',990]),{ts:1})},
 fgo:()=>{play('yum');later(1.4,()=>play('tummy'));later(2.4,()=>play('tummy',1));later(3.4,()=>play('laugh'));later(5,()=>play('win'));},
 draw(A){const k=A.e('kid'),n=A.e('mid'),g=A.e('big'),h=A.e('hay'),s=A.e('sun'),f=A.f,burp=f>=1.2&&f<3.6,full=f>=3.6;
  clouds(A,[['c1',770,210,.55],['c2',990,120,.42]]);
  A.sc('bee',flap('bee','bee','bee2',1.6,30),1130+Math.sin(A.t*.9)*30+(tapped('bee',1.6)?Math.sin((now-fix.bee)/1.6*6.283)*90:0),500+Math.sin(A.t*2.1)*16-(tapped('bee',1.6)?Math.sin((now-fix.bee)/1.6*3.1416)*90:0),.9,{hop:0,fx:['squeak'],say:'小蜜蜂嗡嗡嗡。'});
  A.item('sun',{id:m(s,.3,.7)||m(s,1,1.4)||f>=1.2?'sun.h':0,k:1+(s>=0?A.hump(0,.6,1.6,2.4,s)*.12:0)});
  A.item('big',{id:m(g,.4,1.9)?'big.burp':burp?'big.burp':full?'big.fat':0,dy:-hopA(g,.4,1.2,2,22)-(burp?hopA(f,1.3,2.1,2,24):0)});
  A.seek();
  A.item('hay',{id:m(h,.3,.8)||m(h,1.3,1.8)?'hay2':0,r:wig(h,.2,2.3,4,5)});
  A.item('kid',{id:burp&&f>1.6?'kid.burp':m(k,.3,2)?'kid.burp':0,r:wig(k,.2,2.2,2,22),dx:wig(k,.2,2.2,2,34),dy:-(burp?hopA(f,1.7,2.5,2,20):0)});
  A.item('mid',{id:burp&&f>2?'mid.burp':m(n,.3,.6)||m(n,.9,1.2)||m(n,1.5,1.8)||m(n,2.1,2.4)?'mid.fat2':0,dy:-(burp?hopA(f,2.1,2.9,2,20):0)});}}
]});}

START();
