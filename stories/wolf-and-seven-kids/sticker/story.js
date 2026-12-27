// 《狼和七隻小羊》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SK=(x,y,s=.7)=>({img:'bug',hap:'bug.h',x,y,s,keep:1});
const clouds=(A,list)=>list.forEach(([n,x,y,s])=>A.sc(n,'cloud',x+Math.sin(A.t*.12+y)*22,y,s,{hop:10,fx:['puff']}));
const tapped=(n,d=1.2)=>(now-(fix[n]??-9))<d;
// 演到一半往上飄的東西
const rise=(A,e,id,x,y,s=1,n=3,d=.6)=>{if(e<0)return;for(let i=0;i<n;i++){const a=(e-.2-i*d*.6)/1.1;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI),()=>A.put(id,x+(i-1)*30+Math.sin(a*5)*12,y-a*120,s*(.6+a*.5)));}};
const gone=()=>({x:-900,y:0,s:.01});
BOOK({side:'#ead7b6',tray:'#9fcbe6',pages:[
// 1 媽媽要出門
{bg:'bg.1',FT:8,sk:SK(1062,676,.55),
 st:{mom:S('mom',1112,912,.74,seq([.3,'hey',300],[1.1,'hey',340])),basket:S('basket',1286,962,.68,seq([.3,'wood',420],[.8,'wood',500]),{ts:1.1}),k1:S('k1',724,906,.72,seq([.3,'hey',420],[.9,'note',660])),k7:S('k7',890,958,.78,seq([.3,'hey',560],[1,'hey',620]),{ts:1.1})},
 fgo:()=>{play('hey',300);later(1,()=>play('wood',300));later(1.6,()=>play('wood',320));later(2.2,()=>play('wood',300));later(5.2,()=>play('blip'));later(6,()=>play('tummy'));},
 draw(A){const mm=A.e('mom'),b=A.e('basket'),a=A.e('k1'),k=A.e('k7'),f=A.f;
  clouds(A,[['c1',800,180,.55],['c2',1210,250,.42]]);
  A.hit('veg',1330,760,300,130,['puff'],'菜園裡的菜長得好好。');A.sc('fl','bloom',672,668,.55,{id2:'bloom2',hop:12,fx:['note',740],say:'花圃的花搖一搖。'});
  A.seek();
  // 大野狼在樹後面探頭
  if(f>=4.4){const p=ss(4.6,6,f);A.put('w.grin',1420-p*156,774,.46);}A.put('bush1',1310,782,.8);
  A.item('k1',{id:m(a,.3,2)?'k1.salute':f>=.4&&f<5?'k1.joy':0,dy:-hopA(a,.3,.9,1,20)});
  A.item('k7',{id:m(k,.3,2)?'k7.jump':f>=1&&f<5?'k7.joy':0,dy:-hopA(k,.3,2,2,70)});
  const q=A.q('mom');q.after=null;const go=f>=1.8?ss(1.8,6.2,f):0;
  if(go>0&&A.on('mom')){const x=lerp(1112,1168,go),y=lerp(912,590,go),s=lerp(.74,.28,go);A.put(go<1&&Math.sin(f*9)>0?'mom.walk':'mom.wave',x,y-(go<1?Math.abs(Math.sin(f*7))*10:0),s);q.after=()=>({img:'mom.wave',x:1168,y:590,s:.28});}
  else A.item('mom',{id:m(mm,.3,2.1)?(Math.sin(mm*10)>0?'mom.wave':'mom.wave2'):f>=.2?(Math.sin(f*9)>0?'mom.wave':'mom.wave2'):0});
  A.item('basket',{dy:-hopA(b,.2,.6,1,10),id:m(b,.3,.8)||m(b,1.2,1.7)?'basket.hop':0,r:wig(b,.2,2,4,3)});}},
// 2 咚咚咚
{bg:'bg.2',FT:7,endAt:2.6,say:'開門呀，媽媽回來了！聲音好粗好粗。',sk:SK(884,742,.55),
 st:{wolf:S('wolf',1128,956,.72,seq([.3,'wood',200],[.8,'wood',200],[1.3,'wood',200],[1.8,'hey',130])),k4:S('k4.half',760,590,.74,seq([.3,'blip'],[1.2,'blip']),{ts:1}),k2:S('k2.half',1240,590,.74,seq([.3,'hey',520],[1.2,'hey',480]),{ts:1}),bird:S('bird',708,686,.8,seq([.3,'tweet'],[1.2,'tweet']),{ts:1.3})},
 fgo:()=>{play('wood',200);later(.5,()=>play('wood',200));later(1.2,()=>play('hey',140));later(2.8,()=>play('hey',520));later(3.2,()=>play('hey',560));later(4.4,()=>play('gulu',3));},
 draw(A){const w=A.e('wolf'),a=A.e('k4'),b=A.e('k2'),d=A.e('bird'),f=A.f;
  A.sc('bell','doorbell',1000,254,1,{swing:22,fx:['bell'],say:'門上的小鈴鐺叮叮響。'});
  A.put('door.c',1000,748,.86);A.hit('pot',820,700,120,110,['puff'],'花盆裡的葉子沙沙響。');
  const no=f>=2.6&&f<5;
  A.item('k4',{id:m(a,.3,2.1)?(Math.sin(a*8)>0?'k4.half3':'k4.half'):no?'k4.half2':0,r:no?wig(f,2.6,5,6,8):wig(a,.3,2.1,4,4)});
  A.item('k2',{id:m(b,.3,2)?'k2.half2':no?'k2.half2':0,r:wig(b,.2,2.2,6,12)+(no?wig(f,2.6,5,6,-8):0)});
  A.put('sill.2',760,590);A.put('sill.2',1240,590);A.seek();
  const sad=f>=4.2,back=ss(4.2,5.6,f>=0?f:0);
  A.item('wolf',{id:m(w,.2,2.2)?(Math.sin(w*12.5)>0?'w.knock':'w.knock2'):f>=0&&f<2.6?(Math.sin(f*11)>0?'w.knock':'w.knock2'):sad?'w.sad':0,dx:sad?back*76:0});
  const q=A.q('wolf');q.after=sad&&A.on('wolf')?()=>({img:'w.sad',x:1204,y:956}):null;
  A.item('bird',{id:(d>.2&&d<2.2&&Math.sin(d*18)>0)?'bird.fly':m(d,.2,2.2)?'bird.sing':0,dy:-A.hump(.2,.8,1.6,2.3,d>=0?d:0)*80});
  if(w>=0)rise(A,w,'note',1000,620,.6,2,.6);}},
// 3 買一支粉筆
{bg:'bg.3',FT:7,sk:SK(704,262,.55),
 st:{wolf:S('w.eat',770,988,.72,seq([.5,'wood',600],[1.1,'yum'],[1.9,'puff']),{ts:1}),grocer:S('bunny',1096,768,.82,seq([.3,'hey',600],[1.1,'blip']),{ts:1}),chalk:S('chalk',972,718,.8,seq([.3,'wood',700],[1,'wood',760]),{ts:1.2}),jar:S('jar',1258,718,.78,seq([.3,'clank'],[.8,'clank']),{ts:1.2})},
 fgo:()=>{play('yum');later(1.2,()=>play('hey',180));later(2.4,()=>play('note',660));later(3,()=>play('note',784));later(3.6,()=>play('note',880));later(4.4,()=>play('note',1047));},
 draw(A){const w=A.e('wolf'),g=A.e('grocer'),c=A.e('chalk'),j=A.e('jar'),f=A.f;
  A.sc('p1','pan',858,100,.9,{swing:14,fx:['clank'],say:'鍋子叮噹響。'});A.sc('p2','hangspoon',1150,100,.9,{swing:16,fx:['wood',380],say:'大湯匙晃呀晃。'});A.hit('jars',900,180,260,100,['clank'],'瓶瓶罐罐排排站。');A.seek();
  A.item('grocer',{id:m(g,.3,.9)||m(g,1.4,1.9)?'bunny.ear':m(g,.9,1.4)?'bunny.ear2':f>=2.6&&f<6?'bunny.ear2':0,dy:-hopA(g,.3,1.6,2,14)});
  A.put('counter',1100,920,1);
  A.item('chalk',{id:m(c,.2,2)&&Math.sin(c*7)>0?'chalk.hop':0,dy:-hopA(c,.2,.5,1,6)});
  A.item('jar',{id:m(j,.2,2.2)?(Math.sin(j*14)>0?'jar.a':0):0,r:wig(j,.2,2.2,6,9)});
  const sing=f>=2.2;
  A.item('wolf',{id:m(w,.3,1.9)?(Math.sin(w*10)>0?'w.bite':'w.bite2'):f>=.2&&f<2.2?(Math.sin(f*10)>0?'w.bite':'w.bite2'):sing?(f<5.6&&Math.sin(f*4)>0?'w.sing2':'w.sing'):0,r:sing?wig(f,2.2,6,4,3):0});
  if(w>.9)rise(A,w-.9,'poof',850,740,.5,3,.3);if(f>=.6&&f<2.4)rise(A,f-.6,'poof',850,730,.55,3,.4);
  if(sing)for(let i=0;i<6;i++){const a=(f-2.2-i*.55)/1.8;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI),()=>A.put('note',858+i*24+Math.sin(a*6)*26,740-a*260,.9+(i%2)*.3));}}},
// 4 黑黑的腳
{bg:'bg.4',FT:7,sk:SK(742,398,.55),
 st:{paw:S('pawb',1000,622,1,seq([.3,'wood',160],[.9,'wood',160],[1.5,'wood',180]),{ts:1}),k3:S('k3',734,908,.7,seq([.3,'hey',460],[1.1,'hey',500])),k6:S('k6',934,976,.68,seq([.3,'bell'],[.7,'bell'],[1.1,'bell'],[1.5,'bell'])),k5:S('k5.p',1240,930,.7,seq([.4,'puff'],[1.2,'hey',380]))},
 fgo:()=>{play('hey',480);later(.6,()=>play('hey',520));later(1.2,()=>play('bell'));later(3,()=>play('creak'));},
 draw(A){const p=A.e('paw'),a=A.e('k3'),b=A.e('k6'),c=A.e('k5'),f=A.f;
  A.sc('pic','pic',690,222,.8,{id2:'pic2',hop:8,fx:['wood',500],say:'掛畫裡的小羊動了一下。'});A.sc('clk','clock.s',1252,358,.9,{swing:12,fx:['bell'],say:'小鬧鐘叮鈴鈴。'});A.seek();
  const down=f>=3?ss(3,5,f):0;
  const q=A.q('paw');q.after=down>.95&&A.on('paw')?()=>({x:1000,y:728}):null;
  A.clip(c=>c.rect(700,200,600,424),()=>A.item('paw',{id:m(p,.2,2.2)?(Math.sin(p*11)>0?'pawb.o':'pawb'):f>=0&&f<3?(Math.sin(f*8)>0?'pawb.w':'pawb'):0,dy:down*106,dx:wig(p,.2,2.2,4,16)}));
  const no=f>=.4&&f<5;
  A.item('k3',{id:m(a,.3,2)?(Math.sin(a*8)>0?'k3.point2':'k3.point'):no?'k3.point':0,dy:-hopA(a,.3,2,3,18)});
  A.item('k6',{id:m(b,.2,2.2)?(Math.sin(b*9)>0?'k6.no':'k6.no2'):no?(Math.sin(f*9)>0?'k6.no':'k6.no2'):0});
  A.item('k5',{id:m(c,.3,2.2)?'k5.p2':no?'k5.p2':0,r:wig(c,.3,2.2,4,4)});}},
// 5 麵團和麵粉
{bg:'bg.5',FT:8,sk:SK(1330,676,.55),
 st:{wolf:S('w.paw.b',962,940,.7,seq([.3,'hey',170],[1.2,'hey',190])),baker:S('bear',718,876,.72,seq([.3,'hey',220],[1,'blip']),{ts:1}),dough:S('dough',808,988,.8,seq([.3,'gulu',3],[1.4,'pop'])),miller:S('pig',1214,860,.7,seq([.3,'hey',260],[.7,'hey',240]),{ts:1}),flour:S('flour',1292,986,.74,seq([.4,'puff'],[1.2,'puff']),{ts:1.1})},
 fgo:()=>{play('hey',200);later(1.4,()=>play('gulu',4));later(3,()=>play('hey',130));later(4.2,()=>play('puff'));later(4.6,()=>play('puff'));later(5.8,()=>play('hey',520));},
 draw(A){const w=A.e('wolf'),b=A.e('baker'),d=A.e('dough'),p=A.e('miller'),fl=A.e('flour'),f=A.f;
  clouds(A,[['c1',870,170,.5],['c2',1110,240,.4]]);
  A.sc('vn','vane',1280,366,.72,{r:A.t*14+(tapped('vn',2)?ss(0,2,now-fix.vn)*360:0),hop:0,fx:['creak'],say:'風車轉呀轉。'});
  A.sc('sm','smoke',558,296,1+A.wob('sm')*.2,{hop:26,fx:['puff'],say:'麵包爐冒出香香的煙。'});
  A.seek();
  const dabbed=f>=1.8,white=f>=4.4;
  A.item('baker',{id:m(b,.3,1.9)?(Math.sin(b*9)>0?'bear.hat':'bear'):f>=.6&&f<2.6?'bear.roll':0,dy:-hopA(b,.3,1.9,3,14)});
  A.item('miller',{id:m(p,.3,2)?'pig.snort':f>=2.8&&f<3.8?'pig.scare':f>=3.8&&f<6?'pig.pour':0,dx:f>=3.8&&f<5.4?-A.hump(3.8,4.2,4.8,5.4,f)*26:0,r:wig(p,.3,1.9,6,4)});
  A.item('wolf',{id:white?(Math.sin(f*5)>0&&f<7?'w.paw2.w':'w.paw.w'):f>=2.8&&f<3.8?'w.glare':dabbed?'w.paw.d':m(w,.3,2.2)?(Math.sin(w*8)>0?'w.paw2.b':'w.paw.b'):0});
  const q=A.q('wolf');q.after=f>=4.4&&A.on('wolf')?()=>({img:'w.paw.w'}):null;
  A.item('dough',{id:m(d,.2,.8)||m(d,1.4,2)?'dough.up':m(d,.8,1.4)?'dough.down':f>=1&&f<2?'dough.down':0});
  A.item('flour',{id:0,r:wig(fl,.2,2.2,4,8)+(f>=3.8&&f<5.6?wig(f,3.8,5.6,6,16):0)});
  if(f>=1.2&&f<2.2){const a=ss(1.2,1.8,f);A.put('dough.down',lerp(808,1072,a),lerp(940,774,a)-Math.sin(a*Math.PI)*120,.28);}
  if(fl>.3)rise(A,fl-.3,'poof',1290,860,.7,3,.4);
  if(f>=4&&f<5.6){const a=(f-4)/1.6;fade(A,Math.sin(a*Math.PI),()=>{A.put('poof',1076,790,.9+a*.6);A.put('poof',1140,752,.6+a*.5);});}}},
// 6 白白的腳
{bg:'bg.6',FT:6.4,sk:SK(1236,962,.55),
 st:{paw:S('paww',780,566,.88,seq([.3,'wood',520],[.9,'wood',560],[1.5,'wood',520]),{ts:1}),k1:S('k1.reach',946,902,.7,seq([.4,'creak'],[1.2,'wood',300])),k2:S('k2',734,968,.66,seq([.3,'hey',520],[1,'hey',600])),k4:S('k4',1276,936,.66,seq([.3,'blip'],[1.3,'blip']))},
 fgo:()=>{play('hey',600);later(1.4,()=>play('creak'));later(3,()=>play('dong'));later(3.6,()=>play('hey',130));},
 draw(A){const p=A.e('paw'),a=A.e('k1'),b=A.e('k2'),c=A.e('k4'),f=A.f;
  A.sc('hk','hat.rack',1246,300,1,{swing:14,fx:['creak'],say:'掛著的帽子晃一晃。'});A.sc('tk','tick',1146,196,.8,{id2:'tick2',hop:10,fx:['bell'],say:'時鐘滴答滴答。'});
  const open=f>=2.6;
  A.put(open?'door.o':'door.c',1086,766,.96);
  if(open){const k=ss(2.8,3.8,f);A.clip(c=>c.rect(978,330,216,436),()=>A.put('w.grin',1086,790+(1-k)*30,.64+k*.1));}
  else A.put('latch',1064,724,.9);
  A.seek();
  A.item('paw',{id:m(p,.3,2.1)?(Math.sin(p*10)>0?'paww.w':'paww'):f>=0&&f<2.6?(Math.sin(f*9)>0?'paww.w':'paww'):0,dx:wig(p,.2,2.2,6,14)});
  const scare=f>=3.4;
  A.item('k1',{id:scare?'k1.stone'&&'k1':m(a,.3,2)?'k1.pull':f>=1&&f<2.6?'k1.pull':0,dx:scare?-ss(3.4,4.4,f)*66:wig(a,.3,2.1,4,8)});
  A.item('k2',{id:scare?'k2.half3'&&0:m(b,.3,2)||(f>=0&&f<3.4&&Math.sin(f*8)>0)?'k2.jump':0,dy:-hopA(b,.3,2,3,46)-(f<3.4&&f>=0?hopA(f,0,3.4,6,30):0)});
  A.item('k4',{r:wig(c,.3,2.1,2,12)+(scare?wig(f,3.4,5.4,8,6):0),id:m(c,.6,1.8)?'k4.joy':0});
  const q=A.q('k1');q.after=scare&&A.on('k1')?()=>({img:'k1',x:880,y:902}):null;
  if(f>=3.2){const a=ss(3.2,3.6,f);fade(A,a,()=>{A.put('bang',848,620,.5*a);A.put('bang',1264,600,.45*a);});}}},
// 7 快躲起來
{bg:'bg.7',FT:6.5,sk:SK(676,461,.55),
 st:{k3:S('k3',816,984,.6,seq([.3,'blip'],[1.3,'blip'])),k5:S('k5.half',1108,704,.7,seq([.3,'puff'],[1.2,'puff'])),k6:S('k6.half',1248,912,.74,seq([.3,'bell'],[1.4,'bell'])),k2:S('k2.half',838,722,.74,seq([.3,'hey',600],[1.2,'hey',520]),{ts:1})},
 fgo:()=>{play('blip');later(.8,()=>play('wood',240));later(1.8,()=>play('dong'));later(2.8,()=>play('dong'));later(3.6,()=>play('creak'));},
 draw(A){const a=A.e('k3'),b=A.e('k5'),c=A.e('k6'),d=A.e('k2'),f=A.f;
  A.sc('pic','pic',1270,292,.7,{id2:'pic2',hop:8,fx:['wood',500],say:'掛畫晃一晃。'});
  // 大野狼的影子出現在門口
  if(f>=1.6){const k=ss(1.6,3,f);fade(A,k,()=>A.put('shade',1000,756,1+k*.12));}
  A.item('k2',{id:m(d,.3,2)?'k2.half2':f>=.3?'k2.half3':0,dx:wig(d,.3,2.3,1,56)-(f>=0?ss(.4,1.4,f)*34:0)});
  A.put('curtain',728,724,.84);
  A.put('bed.b',1176,736,.78);
  A.item('k5',{id:m(b,.4,2)?'k5.half2':f>=.3?'k5.half3':0,dy:-hopA(b,.2,.9,1,26)+(f>=0?ss(.4,1.4,f)*28:0)});
  A.put('bed.f',1176,736-hopA(b,1,2.2,3,12),.78);
  A.put('tub.b',1248,968,.86);
  A.item('k6',{id:m(c,.4,1.9)?'k6.peek':f>=.3?'k6.half3':0,dy:-hopA(c,.2,2.2,1,48)+(f>=0?ss(.6,1.6,f)*30:0)});
  A.put('tub.f',1248,968,.86);
  A.item('k3',{id:m(a,.3,2)?'k3.point':f>=.3?'k3':0,dy:(a>=0?A.hump(.3,.7,1.6,2.1,a)*22:0)+(f>=0?ss(.4,1.4,f)*14:0),dx:wig(a,.3,2.1,2,18)});
  A.put('table',816,988,.74);A.sc('cd','candle2',890,788,.72,{id2:'candle3',hop:8,fx:['puff'],say:'小蠟燭搖一搖。'});A.seek();}},
// 8 咕嚕吞下肚
{bg:'bg.8',FT:8.6,sk:SK(762,466,.55),
 st:{k1:S('k1.half',756,742,.66,seq([.3,'blip'],[1.3,'wood',500])),k4:S('k4',850,988,.55,seq([.4,'note',990],[1.4,'note',880]),{ts:1.1}),k7:S('k7',968,790,.62,seq([.3,'dip'],[1.3,'blip']),{ts:1.1}),wolf:S('w.look',1232,968,.7,seq([.3,'hey',160],[1.3,'hey',140]))},
 fgo:()=>{play('hey',130);[1,1.8,2.6,3.4,4.2,5].forEach((t,i)=>later(t,()=>play('gulu',3)));later(6,()=>play('tummy'));later(6.8,()=>play('tummy',1));},
 draw(A){const a=A.e('k1'),b=A.e('k4'),c=A.e('k7'),w=A.e('wolf'),f=A.f;
  A.sc('sp','hangspoon',872,90,1,{swing:18,fx:['clank'],say:'大湯匙叮叮噹。'});A.sc('pl','plates',1192,330,.95,{hop:12,fx:['clank'],say:'盤子喀啦喀啦。'});
  A.put('cupb',756,776,.66);A.put('clockc',968,826,.8);A.put('pend',968,536+0,.8,Math.sin(A.t*2.4)*16+(c>=0?wig(c,.2,2.4,6,16):0));
  // 要吞下去的小羊飛向大野狼嘴巴
  const mx=1232,my=968-290*.7*.9,fly=(t0,x,y,s,img)=>{if(f<t0||f>=t0+.9)return;const k=ss(t0,t0+.9,f);A.put(img,lerp(x,mx,k),lerp(y,my+60*(1-k),k)-Math.sin(k*Math.PI)*110,s*(1-k*.82),k*200);};
  const eaten=(t)=>f>=t&&A.on('wolf');
  if(!eaten(3.4))A.item('k1',{id:m(a,.3,2.1)?'k1.half2':f>=0?'k1.half3':0,dy:(a>=0?wig(a,.3,2.1,2,16):0),dx:wig(a,.3,2.3,2,14)});
  if(!eaten(4.2))A.item('k4',{id:m(b,.4,2)?'k4.joy':0,r:wig(b,.3,2.2,4,6)});
  A.put('basin',850,992,.76);
  A.item('k7',{id:m(c,.3,2)?'k7':0,dy:wig(c,.3,2.1,2,10),sy:1-(f>=0?A.hump(.8,1.4,5.6,6.4,f)*.04:0),r:wig(c,.3,2.3,4,5)});
  A.put('clock.f',968,826,.8);A.seek();
  const n=f>=0?[1,1.8,2.6,3.4,4.2,5].filter(t=>f>=t+.8).length:0,fat=n>=6;
  A.item('wolf',{id:f>=.4&&f<6?(f%.8<.45?'w.gulp':'w.gulpfat'):f>=6?(Math.sin(f*4)>0&&f<7.8?'w.fat2':'w.fat'):m(w,.3,1.2)?'w.look':m(w,1.2,2.2)?'w.look2':0,k:1+(f>=1&&f<6?n*.012:0),dy:f>=6?0:-(f>=1?hopA(f,1,6,6,12):0)});
  const q=A.q('wolf');q.after=f>=6&&A.on('wolf')?()=>({img:'w.fat'}):null;
  for(const id of['k1','k4'])A.q(id).after=fat&&A.on('wolf')?gone:null;
  if(A.on('wolf')){fly(1,520,720,.55,'k3.jump');fly(1.8,520,900,.55,'k5.jump');if(A.on('k1'))fly(3.4,756,742,.66,'k1.jump');if(A.on('k4'))fly(4.2,850,988,.55,'k4.jump');fly(2.6,560,860,.55,'k6.jump');fly(5,520,800,.55,'k2.jump');}}},
// 9 媽媽回來了
{bg:'bg.9',FT:7,sk:SK(1328,962,.55),
 st:{mom:S('mom.oh',760,880,.7,seq([.3,'hey',300],[1.2,'hey',260])),k7:S('k7.half',1230,780,.78,seq([.3,'wood',500],[.6,'hey',620]),{ts:1}),chair:S('chair',1046,968,.82,seq([.3,'wood',260],[.7,'wood',220],[1.1,'wood',200]),{ts:1}),pillow:S('pillow',848,988,.72,seq([.3,'puff'],[1.2,'puff']))},
 fgo:()=>{play('hey',300);later(1.2,()=>play('hey',600));later(3,()=>play('note',660));later(3.5,()=>play('note',880));later(5,()=>play('blip'));},
 draw(A){const a=A.e('mom'),b=A.e('k7'),c=A.e('chair'),d=A.e('pillow'),f=A.f;
  A.sc('pic','pic',1110,206,.66,{id2:'pic2',hop:10,fx:['wood',400],say:'掛畫歪歪的。'});A.sc('sp','spoons',1190,930,.8,{hop:30,fx:['clank'],say:'湯匙匡噹一聲。'});
  A.put('clockc',1230,826,.8);
  const q=A.q('k7');q.after=null;const go=f>=.8?ss(.8,2.4,f):0;
  if(go>0&&A.on('k7')){const k7x=lerp(1230,1010,go),k7y=lerp(786,866,go);if(f<3)A.put('k7.jump',k7x,k7y-Math.sin(go*Math.PI)*150,.62);q.after=()=>({img:'k7.joy',x:852,y:868,s:.66});}
  else A.item('k7',{id:m(b,.3,2.1)?'k7.half2':0,dy:-A.hump(.3,.8,1.6,2.2,b>=0?b:0)*66});
  A.put('clock.f',1230,826,.8);A.seek();
  A.item('chair',{r:wig(c,.2,2.2,4,9),dy:-hopA(c,.2,1.4,2,26)});
  const m2=A.q('mom');m2.after=null;const hug=f>=2.4;
  if(f>=1.4&&A.on('mom')){const k=ss(1.4,3,f),x=lerp(760,930,k),y=lerp(880,866,k);const pick=f>=4.8;A.put(f<2.6?(Math.sin(f*10)>0?'mom.walk':'mom.oh'):pick?'mom.pick':'mom.hug',x,y,.72);m2.after=()=>({img:'mom.pick',x:930,y:866,s:.72});if(f>=3&&A.on('k7'))A.put('k7.joy',pick?lerp(934,852,ss(4.8,5.6,f)):934,pick?868:828,.66);}
  else A.item('mom',{id:m(a,.3,.9)||m(a,1.6,2.2)?'mom.look':m(a,.9,1.6)?'mom.look2':0});
  A.item('pillow',{id:m(d,.3,.7)||m(d,1.3,1.7)?'pillow.a':m(d,.7,1.3)?'pillow.b':0});
  if(f>=3.2&&f<5){rise(A,f-3.2,'note',934,760,.6,2,.5);}}},
// 10 哈啾！
{bg:'bg.10',FT:11,endAt:3,say:'羽毛搔一搔，哈啾！哈啾！',sk:SK(890,998,.55),
 st:{wolf:S('s.fat',1124,968,.68,seq([.3,'tummy'],[1.3,'blow']),{ts:1}),mom:S('mom.tip',772,872,.6,seq([.3,'blip'],[1,'blip'])),k7:S('k7.point',692,986,.6,seq([.3,'hey',600],[1,'hey',660]),{ts:1.1}),bird:S('bird',1120,432,.8,seq([.3,'tweet'],[1.1,'tweet']),{ts:1.3})},
 fgo:()=>{play('blip');later(1,()=>play('blip'));later(2,()=>play('hey',300));later(2.6,()=>{play('pop');play('blow');});[3.2,4,4.8,5.6,6.4,7.2].forEach(t=>later(t,()=>{play('pop');play('hey',520);}));later(8.6,()=>play('bell'));},
 draw(A){const w=A.e('wolf'),a=A.e('mom'),b=A.e('k7'),d=A.e('bird'),f=A.f;
  clouds(A,[['c1',820,190,.55],['c2',1010,110,.4]]);
  A.sc('lv','leaves',1240,286,.9,{swing:24,fx:['puff'],say:'大樹的葉子沙沙響。'});A.sc('fl','bloom',1326,998,.6,{id2:'bloom2',hop:14,fx:['note',740],say:'小花搖搖頭。'});
  A.seek();
  const out=['k1','k2','k3','k4','k5','k6'],pos=[[706,620],[842,668],[962,640],[1070,690],[1186,646],[1300,694]],start=[982,884],n=f>=0?out.filter((_,i)=>f>=3.2+i*.8).length:0;
  // 跳出來的小羊站到後面的小丘上
  if(f>=3.2&&A.on('wolf'))out.forEach((k,i)=>{const t0=3.2+i*.8;if(f<t0)return;const q=ss(t0,t0+1,f),[x,y]=pos[i];A.put(q<1?k+'.jump':(Math.sin(f*6+i*2)>0&&f<10?k+'.joy':k),lerp(start[0],x,q),lerp(start[1],y,q)-Math.sin(q*Math.PI)*260,lerp(.1,.52,q),q<1?(1-q)*(i%2?40:-40):0);});
  const sneeze=f>=2.6&&f<8.2,empty=n>=6&&A.on('wolf');
  A.item('wolf',{id:empty?(m(w,.4,1.8)?'s.empty2':f>=8.4?(Math.sin(f*2.4)>0?'s.empty2':'s.empty'):'s.empty'):sneeze?((f-2.6)%.8<.35?'s.sneeze':'s.fat'):m(w,.3,1)?'s.fat2':m(w,1,1.6)?'s.kick':m(w,1.6,2.2)?'s.kick2':0,dy:sneeze&&(f-2.6)%.8<.35?-10:0});
  const q=A.q('wolf');q.after=empty?()=>({img:'s.empty'}):null;
  A.item('mom',{id:f>=.3&&f<2.6?(Math.sin(f*9)>0?'mom.tickle':'mom.tickle2'):f>=2.6&&f<8.6?'mom.oh':f>=8.6?'mom.dance':m(a,.3,.9)||m(a,1.4,2)?'mom.tip2':m(a,.9,1.4)?'mom.shh':0,dx:f>=0&&f<2.6?ss(0,.8,f)*98:f>=2.6?98-ss(2.6,3.2,f)*98:wig(a,.3,2.2,2,10),dy:f>=0&&f<2.6?ss(0,.8,f)*108:f>=2.6?108-ss(2.6,3.2,f)*108:0});
  A.item('k7',{id:f>=8.6?'k7.joy':m(b,.3,2)?(Math.sin(b*9)>0?'k7.point2':'k7.point'):0,dy:-hopA(b,.3,2,3,26)});
  A.item('bird',{id:(d>.2&&d<2.2&&Math.sin(d*18)>0)?'bird.fly':m(d,.2,2.2)||(f>=8.6&&f<10.6)?'bird.sing':0,dy:-hopA(d,.2,2.2,3,26)});
  if(sneeze&&(f-2.6)%.8<.35){A.put('dust',900,850,.5);}
  if(w>=0||f<0){const t=w>=0?w:-1;if(t>=0)rise(A,t,'zz',960,830,.8,3,.5);}}},
// 11 裝石頭
{bg:'bg.11',FT:9,sk:SK(694,748,.55),
 st:{k1:S('k1.stone',728,968,.68,seq([.3,'heave'],[1.2,'heave'])),k3:S('k3.push',900,990,.66,seq([.3,'wood',160],[.9,'wood',180],[1.5,'wood',160])),k5:S('k5.stones',1276,982,.66,seq([.3,'clank'],[.9,'clank'],[1.5,'clank'])),mom:S('mom.sew',760,786,.56,seq([.3,'note',700],[1.1,'note',880]),{ts:1})},
 fgo:()=>{play('heave');[1.2,2.4,3.6].forEach(t=>later(t,()=>{play('heave');later(.6,()=>play('wood',140));}));[5,5.6,6.2,6.8].forEach((t,i)=>later(t,()=>play('note',700+i*90)));later(7.6,()=>play('blow'));},
 draw(A){const a=A.e('k1'),b=A.e('k3'),c=A.e('k5'),d=A.e('mom'),f=A.f;
  clouds(A,[['c1',1000,170,.5],['c2',1280,250,.4]]);
  A.hit('river',640,556,720,110,['water'],'河水嘩啦嘩啦流。');if(tapped('river')){const k=(now-fix.river)/1.2;fade(A,1-k,()=>A.put('ring',1000,610,.6+k));}
  A.sc('rd','reed',662,708,.6,{swing:16,fx:['creak'],say:'蘆葦沙沙響。'});A.sc('rd2','reed',1344,720,.55,{swing:16,fx:['creak']});
  const q=A.q('mom');q.after=null;const go=f>=4.4?ss(4.4,5.2,f):0;
  if(go>0&&A.on('mom')){const x=lerp(760,1096,go),y=lerp(786,790,go)-Math.sin(go*Math.PI)*40;A.put(f<7.4&&Math.sin(f*9)>0?'mom.sew2':'mom.sew',x,y,.56);q.after=()=>({x:1096,y:790});}
  else A.item('mom',{id:m(d,.3,.8)||m(d,1.2,1.7)?'mom.sew2':0});
  const full=f>=4.2,sewn=f>=5.4;
  A.put(f>=0?(sewn?(f>=7.4&&Math.sin(f*2.6)>0?'s.sewn2':'s.sewn'):full?'s.stone1':'s.empty'):(Math.sin(A.t*1.6)>0?'s.empty2':'s.empty'),1128,852,.62);
  A.hit('wolf',920,720,420,130,['tummy'],'呼嚕呼嚕，大野狼睡得好熟。');
  if(go>=1&&f<7.4){const c=A.c,w=Math.sin(f*9)>0;c.save();c.strokeStyle='#e8484a';c.lineWidth=4;c.beginPath();c.moveTo(w?1158:1134,w?668:705);c.quadraticCurveTo(1200,710,1176,776);c.stroke();c.restore();}
  A.seek();
  // 石頭一顆一顆放進口袋
  const th=(t0,x,y,tx,img,s)=>{if(f<t0||f>=t0+1)return;const k=ss(t0,t0+1,f);A.put(img,lerp(x,tx,k),lerp(y,720,k)-Math.sin(k*Math.PI)*170,s*(1-k*.35),k*120);};
  A.item('k1',{id:f>=2.2&&A.on('mom')?'k1.joy':0,r:wig(a,.3,2.2,4,8),dy:-hopA(a,.3,2.2,2,18)});
  A.item('k3',{id:f>=3.4?'k3':0,dx:wig(b,.3,2.3,2,40)});
  A.item('k5',{id:m(c,.3,.7)||m(c,1,1.4)||m(c,1.7,2.1)?'k5.stones2':f>=4.6?'k5.joy':0,dy:-hopA(c,.3,2.1,3,16)});
  if(A.on('k1'))th(1.2,728,920,1106,'stone',.8);if(A.on('k3'))th(2.4,968,962,1180,'stone.m',.9);if(A.on('k5'))th(3.2,1230,900,1100,'stone.s',1);
  if(f>=1)for(const[t,x]of[[2.2,1106],[3.4,1180],[4.2,1106]])if(f>=t&&f<t+.5)fade(A,1-(f-t)*2,()=>A.put('dust',x,740,.5+(f-t)));
  if(f>=7.6)rise(A,(f-7.6),'zz',1010,720,.8,2,.5);}},
// 12 撲通
{bg:'bg.12',FT:12,endAt:3.6,say:'口袋叩叩叩，好重呀！撲通！',sk:SK(1344,996,.55),
 st:{well:S('well',970,852,.72,seq([.3,'creak'],[1,'water']),{ts:1}),wolf:S('w.walk',1228,930,.7,seq([.3,'yum'],[1.2,'yum'])),mom:S('mom',732,744,.54,seq([.3,'hey',300],[1.1,'hey',340]),{ts:1}),kids:S('kids',790,982,.76,seq([.3,'hey',520],[.9,'hey',580],[1.5,'laugh']),{ts:1})},
 fgo:()=>{play('wood',180);later(.6,()=>play('wood',180));later(1.2,()=>play('wood',180));later(2,()=>play('yum'));later(3.4,()=>play('hey',560));later(4.2,()=>{play('dip');play('water');});later(5.4,()=>play('water'));later(6.4,()=>play('hey',240));later(8.2,()=>play('win'));later(9,()=>play('laugh'));},
 draw(A){const w=A.e('well'),a=A.e('wolf'),b=A.e('mom'),c=A.e('kids'),f=A.f,dance=f>=8;
  clouds(A,[['c1',840,150,.45],['c2',1180,120,.4]]);
  A.sc('lt','lantern',1330,240,.9,{swing:18,fx:['creak'],say:'小燈籠晃呀晃。'});A.sc('fl','bloom',1124,864,.56,{id2:'bloom2',hop:14,fx:['note',740],say:'井邊的花點點頭。'});
  A.seek();
  A.item('well',{id:m(w,.3,.9)||m(w,1.5,2)?'well.a':m(w,.9,1.5)?'well.b':f>=4.2&&f<5.8&&Math.sin(f*16)>0?'well.a':0});
  const wq=A.q('wolf');wq.after=null;
  if(f>=0&&A.on('wolf')){const walk=ss(.2,1.8,f);
   if(f<1.8)A.put(Math.sin(f*8)>0?'w.walk':'w.walk2',lerp(1228,1128,walk),930-Math.abs(Math.sin(f*8))*10,.7);
   else if(f<3.3)A.put(Math.sin(f*7)>0?'w.lean':'w.lick',1128,916,.7);
   else if(f<4.3){const k=ss(3.6,4.3,f);A.put('w.tip',lerp(1128,985,k),lerp(916,800,k)-Math.sin(k*Math.PI)*120,.7*(1-k*.72),-k*70);}
   if(f>=4.2&&f<6){const k=A.hump(4.2,4.5,5.4,6,f);A.put('splash',970,736,.95*k+.2);A.put('splash2',1006,712,.6*k);}
   if(f>=6&&f<8.4){const out=ss(6,6.8,f),run=ss(6.8,8.4,f);A.put(Math.sin(f*11)>0?'w.wet':'w.wet2',lerp(970,1140,out)+run*470,lerp(790,930,out)-Math.sin(out*Math.PI)*90-(run>0?Math.abs(Math.sin(f*9))*22:0),.62);}
   if(f>=8.4)wq.after=gone;else wq.after=()=>({img:'w.walk',x:1128,y:930});}
  else A.item('wolf',{id:m(a,.3,2)?(Math.sin(a*8)>0?'w.walk2':'w.walk'):0,r:wig(a,.3,2.2,2,4)});
  const mq=A.q('mom');mq.after=null;const md=f>=8?ss(8,9,f):0;
  if(md>0&&A.on('mom')){A.put(Math.sin(f*5)>0?'mom.dance':'mom.dance2',lerp(732,1150,md),lerp(744,906,md)-hopA(f,9,12,4,30),.6);mq.after=()=>({img:'mom.dance',x:1150,y:906,s:.6});}
  else A.item('mom',{id:m(b,.3,2.2)?(Math.sin(b*9)>0?'mom.call':'mom.call2'):f>=1.8?'mom.oh':0});
  // 七隻小羊圍著井跳舞
  if(dance&&A.on('kids')){const k=ss(8,9,f);[['k1',1262,988],['k3',1070,996],['k5',1298,884],['k7',920,1000]].forEach(([n,x,y],i)=>fade(A,k,()=>A.put(Math.sin(f*6+i*2)>0?n+'.jump':n,x,y-(f<11.6?Math.abs(Math.sin(f*6+i*2))*24:0),.5)));}
  A.item('kids',{id:dance?(Math.sin(f*6)>0?'kids.jump':'kids.joy'):m(c,.3,2.2)?(Math.sin(c*8)>0?'kids.jump':'kids.joy'):0,dy:-hopA(c,.3,2.2,3,22)-(dance&&f<11.6?Math.abs(Math.sin(f*6))*20:0)});}}
]});}

START();
