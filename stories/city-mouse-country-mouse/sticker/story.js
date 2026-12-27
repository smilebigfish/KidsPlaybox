// 《城市老鼠和鄉下老鼠》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、scenes.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const tog=(t,r=9)=>Math.sin(t*r)>0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SK=(x,y,s=.55)=>({img:'bug',hap:'bug.h',x,y,s,keep:1});
const clouds=(A,list)=>list.forEach(([n,x,y,s])=>A.sc(n,'cloud',x+Math.sin(A.t*.12+y)*22,y,s,{hop:10,fx:['puff']}));
const tapped=(n,d=1.2)=>(now-(fix[n]??-9))<d;
const rise=(A,e,id,x,y,s=1,n=3,d=.6)=>{if(e<0)return;for(let i=0;i<n;i++){const a=(e-.2-i*d*.6)/1.1;if(a>0&&a<1)fade(A,Math.sin(a*Math.PI),()=>A.put(id,x+(i-1)*30+Math.sin(a*5)*12,y-a*120,s*(.6+a*.5)));}};
const hearts=(A,f,t0,list)=>list.forEach(([x,y],i)=>{const k=clamp((f-t0-i*.35)*1.4);if(k>0&&f<t0+4)A.put('heart',x,y-k*46,(.45+.45*k)*(1+.06*Math.sin(f*6+i)));});
const sparks=(A,f,t0,d,list,s=1)=>{if(f<t0||f>t0+d)return;const k=(f-t0)/d;list.forEach(([x,y],i)=>fade(A,Math.sin(clamp(k*1.4-i*.08)*Math.PI),()=>A.put('spark',x,y,s*(.6+.6*k),i*30+k*120)));};
// 毛線球：繞著球心滾
const roll=(A,x,y,s,a)=>{const t=a*D2,r=66*s;A.put('yarn',x+Math.sin(t)*r,y-r+Math.cos(t)*r,s,a);};
const OFF=()=>({x:-3000,y:-3000});
BOOK({side:'#ead7b6',tray:'#bcdcec',pages:[
// 1 麥田邊的家
{bg:'bg.1',FT:6.4,sk:SK(876,462,.55),
 st:{cm:S('cm',962,940,.82,seq([.3,'hey',520],[1.1,'hey',620])),pot:S('pot',1212,766,.82,seq([.3,'clank'],[1,'clank'],[1.4,'puff'])),sheaf:S('sheaf',742,948,.74,seq([.3,'puff'],[1.1,'puff'])),basket:S('basket',1268,950,.74,seq([.3,'hop'],[1.3,'wood',420]),{ts:1})},
 fgo:()=>{play('hey',660);later(1,()=>play('tweet'));later(2,()=>play('hop'));later(3,()=>play('tweet'));later(4,()=>play('bell'));},
 draw(A){const c=A.e('cm'),p=A.e('pot'),h=A.e('sheaf'),b=A.e('basket'),f=A.f;
  const spin=A.t*14+(tapped('mill',2)?Math.sin((now-fix.mill)/2*Math.PI/2)*360:0);A.put('blades',1190,490,.8,spin%360);A.hit('mill',1120,420,140,140,['creak'],'風車轉呀轉。');
  A.sc('bf','bfly.a',686+Math.sin(A.t*.7)*14,668+Math.sin(A.t*1.3)*10,.8,{id2:'bfly.b',hop:60,fx:['tweet'],say:'蝴蝶飛起來又停下。'});
  A.seek();
  A.item('pot',{id:m(p,.3,.8)||m(p,1.2,1.7)?'pot.b':0,dy:-hopA(p,.3,2,3,8)});
  if(p>0)rise(A,p-.2,'steam',1212,612,.6,3,.45);else if(f>=1&&f<5.6)rise(A,(f-1)%1.8,'steam',1212,612,.55,2,.5);
  A.item('sheaf',{r:wig(h,.2,2.3,4,9)+(f>=0&&f<5.4?Math.sin(f*4)*5*ss(0,.5,f)*(1-ss(4.8,5.4,f)):0)});
  A.item('basket',{r:wig(b,.2,1,2,4)});
  if(m(b,.35,1.75)){const k=(b-.35)/1.4;A.put('acorn',1268-Math.sin(k*Math.PI)*46,882-Math.sin(k*Math.PI)*200,.7,k*360);}
  const dance=f>=.3&&f<4.8,beat=dance?Math.abs(Math.sin((f-.3)*Math.PI*1.25)):0;
  A.item('cm',{id:dance?(beat>.45?'cm.jump':'cm.joy'):f>=4.8&&f<6.2?(tog(f)?'cm.wave':'cm.wave2'):m(c,.3,2.1)?(tog(c,10)?'cm.wave':'cm.wave2'):0,dy:-beat*44});
  if(f>=.8&&f<5.2){const k=(f-.8)/4.4;[0,1,2].forEach(i=>{const x=1440-k*900+i*76,y=300+i*44+Math.sin(f*3+i)*20;A.put(tog(f+i*.2,12)?'bird':'bird.b',x,y,.6,0,.6,-.6);});}}},
// 2 朋友來了
{bg:'bg.2',FT:6.6,sk:SK(1372-60,722,.5),
 st:{tm:S('tm',1090,902,.82,seq([.3,'hey',300],[1.2,'hey',380])),cm:S('cm',772,940,.82,seq([.3,'hop'],[.9,'hop'],[1.4,'hey',560])),case:S('suit',1226,962,.72,seq([.3,'wood',260],[1,'creak'],[1.8,'wood',300]),{ts:1.5}),sign:S('sign',1240,740,.82,seq([.3,'wood',380],[.9,'wood',420],[1.5,'wood',380]),{ts:1})},
 fgo:()=>{play('hey',520);later(.8,()=>play('hey',340));later(1.8,()=>play('bell'));later(3,()=>play('laugh'));},
 draw(A){const t=A.e('tm'),c=A.e('cm'),u=A.e('case'),g=A.e('sign'),f=A.f;
  clouds(A,[['c1',830,170,.55],['c2',1190,250,.45]]);
  A.sc('dk','duck',905+Math.sin(A.t*.5)*14,768,.8,{hop:22,fx:['quack'],say:'小鴨子呱呱叫。'});
  A.sc('bf','bfly.a',958+Math.sin(A.t*.8)*30,520+Math.sin(A.t*1.7)*18,.9,{id2:'bfly.b',hop:70,fx:['tweet'],say:'蝴蝶飛呀飛。'});
  A.seek();
  A.item('sign',{id:m(g,.3,.8)||m(g,1.3,1.8)?'sign.a':m(g,.8,1.3)||m(g,1.8,2.2)?'sign.b':0});
  const k=f>=0?ss(.4,1.8,f):0,qc=A.q('cm'),qt=A.q('tm');qc.after=qt.after=null;
  const walk=k>0&&k<1?Math.abs(Math.sin(f*9))*18:0,meet=f>=1.8;
  A.item('case',{id:m(u,.7,1.8)?'suit.open':0,dy:-hopA(u,.2,.7,1,50)});
  if(f>=.4&&A.on('cm')){const x=lerp(772,905,k),y=lerp(940,922,k);A.put(meet?'cm.hug':'cm.jump',x,y-walk-(f>=3.6&&f<5?hopA(f,3.6,5,2,30):0),.82);qc.after=()=>({img:'cm.hug',x:905,y:922});}
  else A.item('cm',{id:m(c,.3,1.6)?(hopA(c,.3,1.6,2,1)>.4?'cm.jump':'cm.joy'):m(c,1.6,2.3)?(tog(c,10)?'cm.wave':'cm.wave2'):0,dy:-hopA(c,.3,1.6,2,70)});
  if(f>=.4&&A.on('tm')){const x=lerp(1090,1052,k),y=lerp(902,920,k);A.put(meet?'tm.hug':'tm.open',x,y-walk-(f>=3.6&&f<5?hopA(f,3.6,5,2,30):0),.82);qt.after=()=>({img:'tm.hug',x:1052,y:920});}
  else A.item('tm',{id:m(t,.3,.7)?'tm.hat2':m(t,.7,1.8)?'tm.hat':m(t,1.8,2.2)?'tm.hat2':0});
  if(f>=1.9)hearts(A,f,1.9,[[975,690],[930,640],[1030,600]]);}},
// 3 樹下吃午餐
{bg:'bg.3',FT:8.2,endAt:4,sk:SK(1298,686,.55),
 st:{cm:S('cm.cup',742,932,.8,seq([.3,'water'],[1.4,'blip']),{ts:1}),beans:S('beans',922,950,.78,seq([.3,'hop'],[.8,'hop'],[1.6,'wood',500])),bread:S('bread',1066,872,.72,seq([.3,'pop'],[1,'wood',300]),{ts:1.1}),tm:S('tm.sit',1236,934,.8,seq([.3,'hey',300],[1.4,'blip']))},
 fgo:()=>{play('hey',600);later(1.2,()=>play('yum'));later(3.2,()=>play('hey',320));later(4.2,()=>play('pop'));later(5.6,()=>play('bell'));},
 draw(A){const c=A.e('cm'),b=A.e('beans'),d=A.e('bread'),t=A.e('tm'),f=A.f;
  A.sc('sq','squirrel',790,262,.95,{hop:30,fx:['squeak'],say:'小松鼠跳一跳。'});
  A.hit('lv',930,40,220,150,['puff'],'大樹的葉子沙沙響。');if(tapped('lv',1.5)){const k=(now-fix.lv)/1.5;[[-80,0],[10,40],[90,-10]].forEach(([x,y],i)=>fade(A,Math.sin(k*Math.PI),()=>A.put('leaf',1040+x+Math.sin(k*7+i*2)*26,180+y+k*200,1,Math.sin(k*6+i)*60)));}
  A.seek();
  A.item('bread',{dy:-hopA(d,.2,1.4,2,34),r:wig(d,.2,1.6,4,4)});
  if(m(d,.7,2.2)){const k=(d-.7)/1.5;[[-70,0],[60,10],[84,-6]].forEach(([x,y],i)=>fade(A,Math.sin(k*Math.PI),()=>A.put('crumb',1066+x*ss(0,.6,k),840+y+k*34,1)));}
  A.item('beans',{dy:-hopA(b,.2,.5,1,8)});
  if(m(b,.3,1.9))[[-28,0,120],[26,.3,96]].forEach(([x,t0,h],i)=>{const k=(b-.3-t0)/1.2;if(k>0&&k<1)A.put('bean1',922+x*(1+Math.sin(k*Math.PI)*.8),894-Math.sin(k*Math.PI)*h,.8,k*360);});
  const cheer=f>=.3&&f<3.2;
  A.item('cm',{id:cheer?(tog(f,6)?'cm.cup.up':'cm.cup'):f>=3.2&&f<6.4?'cm.cup':f>=6.4?'cm.cup.up':m(c,.3,2)?'cm.cup.up':0,dy:-(cheer?Math.abs(Math.sin(f*6))*14:0)});
  A.item('tm',{id:f>=1&&f<4?'tm.sit.tilt':f>=4?(f<6.6?'tm.sit.open':'tm.sit.joy'):m(t,.3,2.2)?'tm.sit.tilt':0,r:wig(t,.3,2.2,2,7)});
  if(f>=4){const k=ss(4,4.6,f);fade(A,k,()=>A.put('think',1110,540,.9*(.7+.3*k),0,.9*(.7+.3*k),-.9*(.7+.3*k)));}}},
// 4 一起進城
{bg:'bg.4',dark:1,FT:8,sk:SK(892,434,.5),
 st:{clock:S('clock',1272,738,.8,seq([.3,'dong'],[1.4,'dong']),{ts:1.1}),lamp:S('lamp',694,912,.95,seq([.3,'blip'],[.8,'bell']),{ts:1.1}),tm:S('tm.case',1082,918,.8,seq([.3,'wood',300],[.8,'wood',340],[1.3,'wood',300],[1.8,'wood',340])),cm:S('cm.bag',852,958,.78,seq([.3,'hey',520],[1.3,'hey',660]))},
 fgo:()=>{[.4,1,1.6,2.2,2.8,3.4].forEach((t,i)=>later(t,()=>play('note',520+i*80)));later(4,()=>play('dong'));[4.6,5,5.4,5.8,6.2].forEach(t=>later(t,()=>play('wood',300)));},
 draw(A){const k=A.e('clock'),l=A.e('lamp'),t=A.e('tm'),c=A.e('cm'),f=A.f;
  A.sc('mn','moon',700,190,.85,{swing:14,fx:['note',880],say:'月亮出來了。'});
  [['s1',786,378],['s2',1092,478]].forEach(([n,x,y],i)=>{const q=(A.t*.3+i*.5)%1,big=tapped(n,1.4);fade(A,big?1:.75,()=>A.put('smoke',x+Math.sin(q*4)*8,y-q*26-(big?(now-fix[n])*50:0),.8+q*.2+(big?.5:0)));A.hit(n,x-45,y-100,90,110,['puff'],'煙囪冒出白煙。');});
  A.seek();
  // 窗戶一扇一扇亮起來
  if(f>=0)[[674,520],[786,478],[700,600],[876,560],[932,620],[1052,590],[1300,480],[1352,560],[1010,400],[1240,420],[760,560],[1330,640]].forEach(([x,y],i)=>{const q=ss(.3+i*.3,.7+i*.3,f);if(q>0)fade(A,q,()=>{A.put('glow',x,y,.34);A.put('spark',x,y,.55*(f<6?1+.2*Math.sin(f*7+i):1),i*20);});});
  A.item('clock',{id:m(k,.3,.8)||m(k,1.3,1.8)?'clock.a':m(k,.8,1.3)||m(k,1.8,2.3)?'clock.b':0});
  if(k>0){const q=(k-.3)/1.8;if(q>0&&q<1)fade(A,Math.sin(q*Math.PI),()=>A.put('dong',1272,522,.9+q*.3));}
  A.item('lamp',{id:m(l,.3,2.3)||f>=.2?'lamp.on':0});
  A.q('lamp').after=f>=.2&&A.on('lamp')?()=>({img:'lamp.on'}):null;
  const g=f>=0?ss(4.4,7.4,f):0,step=g>0&&g<1?Math.abs(Math.sin(f*8))*14:0,qc=A.q('cm'),qt=A.q('tm');qc.after=qt.after=null;
  if(f>=4.4&&A.on('tm')){const x=lerp(1082,1138,g),y=lerp(918,824,g),z=lerp(.8,.58,g);A.put(g<1?(tog(f,8)?'tm.case2':'tm.case3'):'tm.case',x,y-step,z);qt.after=()=>({img:'tm.case',x:1138,y:824,s:.58});}
  else A.item('tm',{id:m(t,.3,2.2)?(tog(t,8)?'tm.case2':'tm.case3'):0,dy:-hopA(t,.3,2.2,4,16),dx:wig(t,.3,2.2,1,44)});
  if(f>=4.4&&A.on('cm')){const x=lerp(852,984,g),y=lerp(958,858,g),z=lerp(.78,.6,g);A.put(g<1?(tog(f+.2,8)?'cm.bag2':'cm.bag3'):'cm.bag.look',x,y-step,z);qc.after=()=>({img:'cm.bag.look',x:984,y:858,s:.6});}
  else A.item('cm',{id:m(c,.3,2.3)||f>=1.6?'cm.bag.look':0,dy:-hopA(c,.6,2,2,22)});}},
// 5 好大的餐桌
{bg:'bg.5',FT:6.8,endAt:4,sk:SK(736,252,.5),
 st:{cake:S('cake',1000,872,.95,seq([.3,'hop'],[.7,'hop'],[1.1,'blip'])),cheese:S('cheese',762,888,.72,seq([.3,'wood',300],[1,'bell']),{ts:1.1}),jelly:S('jelly',1240,890,.72,seq([.3,'gulu',5],[1.2,'gulu',3]),{ts:1.1}),grapes:S('grapes',990,1002,.68,seq([.3,'wood',560],[1.4,'blip']),{ts:1.2})},
 fgo:()=>{play('hey',600);later(.5,()=>play('hey',340));later(2,()=>play('yum'));later(4,()=>play('wood',140));later(4.6,()=>play('wood',140));later(5.2,()=>play('wood',140));},
 draw(A){const a=A.e('cake'),h=A.e('cheese'),j=A.e('jelly'),g=A.e('grapes'),f=A.f;
  A.sc('ch','chandelier',760,150,.62,{swing:10,fx:['bell'],say:'吊燈叮叮響。'});
  A.hit('st',880,200,240,150,['note',990],'窗外的星星一閃一閃。');if(tapped('st'))sparks(A,now-fix.st,0,1.2,[[900,240],[1060,210],[1110,300],[940,320]],.8);
  A.seek();
  // 兩隻老鼠站在桌子後面看
  const party=f>=.2&&f<4,hear=f>=4,beat=party?Math.abs(Math.sin(f*Math.PI*1.2)):0;
  A.put(hear?'cm.listen':party?(beat>.4?'cm.jump':'cm.joy'):'cm.wow',806,722-beat*40,.66);
  A.put(hear?'tm.wow':party?(beat>.4?'tm.jump':'tm.joy'):'tm.open',1200,718-beat*40,.6);
  if(hear&&f<6.6){const k=((f-4)%1.2)/1.2;fade(A,1-k,()=>A.put('dong',1300,560,.6+k*.4));}
  A.item('cake',{id:m(a,.3,.8)||m(a,1,1.5)?'cake.a':0});
  A.item('cheese',{id:m(h,.5,2.1)?'cheese.a':0,r:wig(h,.2,1.6,4,6)});
  A.item('jelly',{r:wig(j,.2,2.3,8,6),sy:1+wig(j,.2,2.3,10,.07)});
  A.item('grapes',{id:m(g,.3,2.1)?'grapes.a':0});
  if(m(g,.3,2.1)){const k=hump(.3,1.1,1.3,2.1,g);A.put('grape',lerp(980,852,k),lerp(960,990,k),.68,-k*300);}
  if(f>=.4&&f<4)sparks(A,(f-.4)%1.8,0,1.8,[[900,700],[1100,720],[730,780],[1280,780]],.8);}},
// 6 奶奶進來了
{bg:'bg.6',FT:9.4,endAt:6.4,sk:SK(724,172,.45),
 st:{granny:S('granny',1000,781,1.55,seq([.3,'hey',220],[1.3,'hey',250])),cup:S('cup',760,952,.8,seq([.3,'dip'],[1.5,'blip']),{ts:1}),napkin:S('napkin',1192,956,.74,seq([.3,'page'],[1.6,'page']),{ts:1}),glasses:S('glasses',988,908,.66,seq([.3,'bell'],[1.2,'note',880]),{ts:1.1})},
 fgo:()=>{play('hey',300);later(1,()=>play('pop'));later(2,()=>play('laugh'));later(3.8,()=>play('wood',160));later(4.5,()=>play('wood',160));later(5.6,()=>play('creak'));later(7,()=>play('blow'));later(7.8,()=>play('hey',560));},
 draw(A){const g=A.e('granny'),c=A.e('cup'),n=A.e('napkin'),e=A.e('glasses'),f=A.f;
  A.sc('cu','cuckoo',718,268,.8,{swing:7,fx:['tweet'],say:'咕咕！咕咕！'});if(tapped('cu',1.1))A.put('cuckoo.bird',718+22,232-Math.sin((now-fix.cu)/1.1*Math.PI)*8,Math.sin((now-fix.cu)/1.1*Math.PI)*1.4);
  A.sc('pc','pic',1308,142,1,{swing:14,fx:['wood',420],say:'牆上的畫晃一晃。'});
  A.seek();
  const worn=f>=1.6,gone=f>=6.2,qg=A.q('granny'),qe=A.q('glasses');qg.after=qe.after=null;
  if(f>=0&&A.on('granny')){
   if(f<5.4){const id=f<1.6?(tog(f,4)?'granny.look':'granny.look2'):f<2.6?'granny.glass':(tog(f,7)?'granny.wave':'granny.wave2');A.put(f<.3?'granny':id,1000,781,1.55);}
   else if(f<7.2){const k=ss(5.4,7,f);A.clip(c_=>c_.rect(822,190,356,600),()=>A.put('granny.glass',lerp(1000,1420,k),781-Math.abs(Math.sin(f*7))*10*(k<1?1:0),1.55));}
   qg.after=()=>f>=5.4?OFF():{img:'granny.glass'};}
  else A.item('granny',{id:m(g,.3,1.2)?'granny.look':m(g,1.2,2.2)?'granny.look2':0});
  if(f>=0&&A.on('glasses')){if(f<1)A.put('glasses',988,908,.66);else if(f<1.6){const k=(f-1)/.6;A.put('glasses',lerp(988,1000,k),lerp(908,781-200*1.55+22,k)-Math.sin(k*Math.PI)*80,lerp(.66,.4,k));}qe.after=OFF;}
  else{A.item('glasses',{r:wig(e,.2,1,2,6),dy:-hopA(e,.2,1,2,10)});if(m(e,.5,2)){const k=(e-.5)/1.5;fade(A,Math.sin(k*Math.PI),()=>{A.put('spark',957,872,.9,k*90);A.put('spark',1032,884,.6,-k*90);});}}
  const hide=f>=0&&f<7,out=f>=7;
  A.item('cup',{id:out?'cup.peek':hide?'cup.down':m(c,.3,1.4)?'cup.down':m(c,1.4,2.3)?'cup.peek':0});
  A.item('napkin',{id:out?'napkin.happy':hide?0:m(n,.3,1.6)?'napkin.peek':0,r:wig(n,.2,2,4,2)});
  if(f>=7.6)hearts(A,f,7.6,[[772,790],[1214,752]]);}},
// 7 大花貓
{bg:'bg.7',FT:9,sk:SK(1026,748,.45),
 st:{cat:S('cat',1166,908,.7,seq([.3,'bell'],[.8,'heave'],[1.8,'bell']),{ts:1}),cm:S('cm',935,1000,.68,seq([.3,'bell'],[.8,'hop'],[1.3,'squeak'])),tm:S('tm.beckon',862,826,.64,seq([.3,'squeak'],[1.2,'hey',420])),yarn:S('yarn',1100,992,.56,seq([.3,'wood',240],[1.4,'wood',260]),{ts:1.1})},
 fgo:()=>{play('bell');later(.6,()=>play('wood',240));later(1.4,()=>play('squeak'));later(2,()=>play('hop'));later(2.6,()=>play('hop'));later(3.4,()=>play('pop'));later(4.4,()=>play('wood',220));later(5.6,()=>play('heave'));later(6.6,()=>play('blow'));later(7.8,()=>play('blow'));},
 draw(A){const k=A.e('cat'),c=A.e('cm'),t=A.e('tm'),y=A.e('yarn'),f=A.f;
  A.put(tog(A.t,8)?'fire.a':'fire.b',1350,724,tapped('fr')?1.5:1.05);A.hit('fr',1270,620,170,110,['puff'],'爐火劈啪劈啪。');
  A.sc('pc','pic',1150,154,1,{swing:14,fx:['wood',420],say:'牆上的畫晃一晃。'});
  A.seek();
  // 兩隻老鼠跑進洞裡，只露出頭
  const inHole=()=>A.clip(q=>{q.moveTo(694,744);q.lineTo(694,680);q.quadraticCurveTo(694,600,762,600);q.quadraticCurveTo(830,600,830,680);q.lineTo(830,744);q.closePath();},()=>{const up=ss(4,5,f);if(A.on('cm'))A.put('cm',737,790-up*30,.44);if(A.on('tm'))A.put('tm',791,808-up*30,.4);});
  if(f>=3.4)inHole();
  const go=ss(1.6,3.4,f),qc=A.q('cm'),qt=A.q('tm');qc.after=qt.after=null;
  if(f>=1&&A.on('tm')){if(f<3.4){const x=lerp(862,785,go),yy=lerp(826,744,go)-Math.abs(Math.sin(go*Math.PI*3))*24;A.put(f<1.6?'tm.beckon':tog(f,10)?'tm.run':'tm.run2',x,yy,lerp(.64,.4,go));}qt.after=OFF;}
  else A.item('tm',{id:m(t,.3,2.2)?(tog(t,8)?'tm.beckon2':'tm.beckon'):0});
  if(f>=1&&A.on('cm')){if(f<3.4){const x=lerp(935,741,go),yy=lerp(1000,744,go)-Math.abs(Math.sin(go*Math.PI*4))*30;A.put(f<1.6?'cm.wow':tog(f,10)?'cm.run':'cm.run2',x,yy,lerp(.68,.42,go));}qc.after=OFF;}
  else A.item('cm',{id:m(c,.3,2.3)?(tog(c,9)?'cm.listen':'cm.listen2'):0,dy:-hopA(c,.7,1.3,1,40)});
  const done=f>=6.4,paw=f>=1.2&&f<5.2;
  A.item('cat',{id:done?(tog(f,1.6)?'cat.sleep':'cat.sleep2'):f>=5.2?'cat.yawn':paw?(f<1.8?'cat.look':'cat.paw'):m(k,.3,.8)?'cat.look':m(k,.8,2.2)?'cat.yawn':0,r:paw?wig(f,1.8,5.2,6,2):0});
  A.q('cat').after=done&&A.on('cat')?()=>({img:'cat.sleep'}):null;
  if(done)fade(A,ss(6.4,7,f),()=>A.put('zzz',1150,742+Math.sin(A.t*2)*5,.52));
  const qy=A.q('yarn');qy.after=null;
  if(f>=.4&&A.on('yarn')){const a=ss(.6,2.4,f),b=ss(2.8,4.2,f),x=lerp(lerp(1100,930,a),1046,b);roll(A,x,992,.56,(x-1100)*1.7);qy.after=()=>({x:1046});}
  else if(A.on('yarn')){const d=m(y,.3,2.3)?Math.sin((y-.3)/2*Math.PI)*-90:0;roll(A,1100+d,992,.56,d*1.7);}
  else A.item('yarn');}},
// 8 洞裡的悄悄話
{bg:'bg.8',FT:8.2,sk:SK(692,640,.45),
 st:{candle:S('candle',1000,832,.85,seq([.3,'blow'],[1.4,'note',880])),cm:S('cm.sit',776,918,.85,seq([.3,'hey',300],[1.3,'blow'])),tm:S('tm.sit',1224,918,.85,seq([.3,'hey',420],[1.2,'laugh'])),gift:S('gift',1000,972,.6,seq([.3,'pop'],[1.2,'bell']),{ts:1.1})},
 fgo:()=>{play('hey',320);later(1.4,()=>play('hey',460));later(3,()=>play('page'));later(4,()=>play('bell'));later(5,()=>play('win'));},
 draw(A){const l=A.e('candle'),c=A.e('cm'),t=A.e('tm'),g=A.e('gift'),f=A.f;
  A.put('hands',1000,392,1,tapped('ck',1.6)?ss(0,1.6,now-fix.ck)*360:0);A.hit('ck',930,322,140,140,['wood',600],'鈕扣時鐘滴答滴答。');
  A.sc('ac','acorn',764,518,.8,{hop:30,fx:['wood',520],say:'橡實咚咚跳。'});
  A.seek();
  A.item('candle',{id:m(l,.3,2.3)||f>=0&&f<8?(tog(f>=0?f:l,9)?'candle.a':'candle.b'):0});
  if(m(l,.4,2.2)){const k=(l-.4)/1.8;fade(A,Math.sin(k*Math.PI),()=>A.put('glow',1000,672,1.3+k*.4));}
  const move=ss(3,4,f),got=f>=4,qg=A.q('gift');qg.after=null;
  A.item('cm',{id:got?'cm.sit.gift':f>=0&&f<1.4?'cm.sit.miss':f>=1.4?'cm.sit.joy':m(c,.3,2.2)?(tog(c,4)?'cm.sit.miss':'cm.sit.miss2'):0});
  A.item('tm',{id:f>=1.4&&f<4?'tm.sit.hug':f>=4?'tm.sit.joy':m(t,.3,2.2)?'tm.sit.open':0,dy:-hopA(t,.3,1.2,1,30),r:wig(t,1.2,2.3,2,5)});
  if(f>=3&&A.on('gift')){if(f<4){A.put('gift',lerp(1000,776,move),lerp(972,882,move)-Math.sin(move*Math.PI)*120,lerp(.6,.55,move));}qg.after=OFF;}
  else A.item('gift',{id:m(g,.3,2)?'gift.a':0,dy:-hopA(g,.3,1.2,2,24)});
  if(got)hearts(A,f,4.2,[[900,640],[1090,620],[1000,560]]);}},
// 9 清晨回家
{bg:'bg.9',FT:8.4,sk:SK(1172,962,.45),
 st:{sun:S('sun',790,330,.62,seq([.3,'note',660],[.8,'note',880],[1.3,'bell']),{ts:1}),cm:S('cm.gift',924,930,.8,seq([.3,'wood',300],[.8,'wood',340],[1.3,'wood',300])),tm:S('tm.hat2',1224,902,.74,seq([.3,'hey',400],[1.2,'hey',520])),bird:S('bird',854,629,.74,seq([.3,'tweet'],[1.2,'tweet']),{ts:1.1})},
 fgo:()=>{play('tweet');[.8,1.3,1.8,2.3,2.8,3.3,3.8,4.3].forEach(t=>later(t,()=>play('wood',300)));later(2,()=>play('hey',520));later(5,()=>play('bell'));},
 draw(A){const s=A.e('sun'),c=A.e('cm'),t=A.e('tm'),b=A.e('bird'),f=A.f;
  clouds(A,[['c1',930,170,.5],['c2',1220,260,.6]]);
  A.sc('wh','wheat.s',1086,1004,.9,{swing:12,fx:['puff'],say:'麥子沙沙響。'});
  A.seek();
  if(A.on('sun')&&(f>=.3||m(s,.3,2.3))){const k=f>=0?((f*.5)%1):((s-.3)/1)%1;fade(A,(1-k)*ss(0,.15,k),()=>A.put('rays2',790,330,.62*(.8+k*.5)));}
  A.item('sun',{id:m(s,.3,2.3)||f>=.3?'sun.a':0,k:1+A.hump(.3,.8,1.6,2.3,s>=0?s:0)*.14});
  A.item('bird',{id:m(b,.3,2.2)||(f>=0&&f<5)?(tog(f>=0?f:b,12)?'bird.b':'bird'):0,dy:-hopA(b,.3,2.2,3,40)});
  // 沿著小路走回麥田的樹樁小屋
  const P=[[924,930,.8],[822,868,.68],[846,800,.56],[776,748,.42],[742,720,.34]],g=f>=0?ss(.6,5.6,f):0,qc=A.q('cm');qc.after=null;
  if(f>=.6&&A.on('cm')){const q=Math.min(g*4,3.999),i=Math.floor(q),k=q-i,a=P[i],d=P[i+1],step=g<1?Math.abs(Math.sin(f*8))*13:0;A.put(g<1?(tog(f,8)?'cm.gift2':'cm.gift3'):'cm.gift',lerp(a[0],d[0],k),lerp(a[1],d[1],k)-step,lerp(a[2],d[2],k));qc.after=()=>({x:742,y:720,s:.34});}
  else A.item('cm',{id:m(c,.3,2.2)?(tog(c,8)?'cm.gift2':'cm.gift3'):0,dy:-hopA(c,.3,2.2,4,18),dx:-wig(c,.3,2.2,1,56)});
  A.item('tm',{id:f>=.3?(f<7.6&&tog(f,7)?'tm.hat':'tm.hat2'):m(t,.3,2.2)?(tog(t,8)?'tm.hat':'tm.hat2'):0,dy:-hopA(t,.3,2.2,3,14)});}},
// 10 回到家了
{bg:'bg.10',FT:8.6,endAt:4.6,sk:SK(756,580,.42),
 st:{cm:S('cm.sit',806,948,.9,seq([.3,'blow'],[1.6,'blip'])),beans:S('beans',1058,806,.66,seq([.3,'hop'],[.8,'hop'],[1.6,'wood',500]),{ts:1.1}),gift:S('gift',1194,808,.52,seq([.3,'pop'],[1.2,'bell']),{ts:1.7}),card:S('card',1134,444,.86,seq([.3,'page'],[1,'hey',420]),{ts:1})},
 fgo:()=>{play('hey',600);[1.4,2.4,3.4].forEach(t=>later(t,()=>play('yum')));later(4.6,()=>play('hey',380));later(6,()=>play('win'));},
 draw(A){const c=A.e('cm'),b=A.e('beans'),g=A.e('gift'),d=A.e('card'),f=A.f;
  A.clip(q=>q.arc(870,370,112,0,7),()=>A.put('blades',914,344,.44,(A.t*16+(tapped('wm',2)?(now-fix.wm)*240:0))%360));A.hit('wm',760,258,220,224,['creak'],'窗外的風車轉呀轉。');
  A.put(tog(A.t,8)?'fire.a':'fire.b',1360,750,tapped('fr')?1.4:1);A.hit('fr',1290,640,140,120,['puff'],'爐火暖呼呼。');
  A.seek();
  const eat=f>=1.2&&f<7;
  A.item('card',{id:f>=.3?(f<2?(tog(f,7)?'card.wave':'card.wave2'):'card.cake'):m(d,.3,2.2)?(tog(d,7)?'card.wave':'card.wave2'):0,r:wig(d,.2,2.4,4,3)});
  A.item('gift',{id:m(g,.3,2)?'gift.a':0,dy:-hopA(g,.3,1.2,2,22)});
  A.item('beans',{dy:-hopA(b,.2,.5,1,6)});
  if(m(b,.3,1.9))[[-24,0,104],[20,.3,82]].forEach(([x,t0,h])=>{const k=(b-.3-t0)/1.2;if(k>0&&k<1)A.put('bean1',1058+x*(1+Math.sin(k*Math.PI)*.8),758-Math.sin(k*Math.PI)*h,.66,k*360);});
  if(f>=0)rise(A,(f%2.4),'steam',1058,730,.45,2,.5);
  A.item('cm',{id:eat?(tog(f,5)?'cm.sit.eat':'cm.sit'):f>=7?'cm.sit.joy':f>=0?'cm.sit.joy':m(c,.3,2.2)?'cm.sit.stretch':0,k:1+A.hump(.3,.8,1.6,2.3,c>=0?c:0)*.05});
  if(f>=5)hearts(A,f,5,[[900,660],[960,590]]);}}
]});}

START();
