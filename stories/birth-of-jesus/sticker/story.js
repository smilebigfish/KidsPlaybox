// 《耶穌降生》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、nat.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const DV=(x,y,s=.5)=>({img:'dove',hap:'dove.up',x,y,s,keep:1});
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const clouds=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*26,y,s,{hop:10,fx:['puff']}));
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
const twinkle=(A,list,say='星星眨眨眼。')=>list.forEach(([x,y,s],i)=>A.sc('tw'+i,'stars3',x,y,s+sway(A,2+i,.02),{say,fx:['note',880+i*120],hop:12}));
const bird=(A,x,y,s=.5,say='小鳥飛過去，啾啾！')=>tap(A,'bird',Math.sin(A.t*6)>0?'bird':'bird.up',x+sway(A,.6,30),y+sway(A,1.7,10),s,say,['tweet'],{hop:30});
const flower=(A,n,x,y,s=.75)=>tap(A,n,'flw',x,y,s,'小花搖一搖。',['blip'],{hop:14});
// 光點往上飄：結尾用
const motes=(A,f,x,y,w,h,n=10)=>{if(f<.3)return;const a=ss(.3,1,f)*(1-ss(4.4,5.6,f));if(a>0)fade(A,a,()=>{for(let i=0;i<n;i++){const u=(f*.22+i/n)%1;A.put('mote',x+Math.sin(i*2.4)*w+Math.sin(A.t*2+i)*12,y-u*h,.6+(i%3)*.25);}});};
const notes=(A,f,x,y,n=6)=>{if(f<.3||f>5.6)return;for(let i=0;i<n;i++){const u=(f*.3+i/n)%1;fade(A,1-u,()=>A.put('note.g',x+(i-(n-1)/2)*96+Math.sin(u*6+i)*16,y-u*170,.9));}};
// 一張貼紙：alt 是依時間換的圖，沒換就回原樣
const it=(A,id,alt,o={})=>A.item(id,{id:alt||0,...o});
const flick=(t,a,b,k=8)=>Math.sin(t*k)>0?a:b;
const BK_={side:'#ead7b6',tray:'#6f8fae',pages:[
// 1 回家鄉報名
{bg:'bg.1',FT:6,sk:DV(1338,748,.46),
 st:{herald:S('h.stand',748,952,.57,seq([.3,'wood',330],[.6,'wood',360],[1,'hey',260]),{T:3}),joseph:S('j.stand',912,962,.6,seq([.3,'hey',240],[1.2,'hey',300])),mary:S('m.stand',1086,966,.59,seq([.4,'note',660],[1.4,'note',784]),{T:2.8}),neighbor:S('f.stand',1258,970,.56,seq([.4,'hey',460],[1.2,'yum']))},
 fgo:()=>{play('dong');later(1,()=>play('hey',260));later(2.4,()=>play('hey',300));later(3.4,()=>play('note',784));later(4.8,()=>play('bell'));},
 draw(A){const h=A.e('herald'),j=A.e('joseph'),y=A.e('mary'),n=A.e('neighbor'),f=A.f;
  clouds(A,[['c1','cloud',790,300,.4],['c2','cloud',1230,330,.45]]);bird(A,1010,372,.5);
  flower(A,'fl1',650,884,.7);flower(A,'fl2',1346,878,.6);
  it(A,'herald',m(h,.3,2.4)?flick(h*.5,'h.read','h.read2',6):m(f,0,2.2)?'h.read':null,{dy:-hopA(h,.3,.8,1,12)});
  A.seek();
  it(A,'joseph',m(j,.3,2.2)?flick(j,'j.wave','j.wave2'):m(f,2.2,5.4)?flick(f,'j.wave','j.wave2'):null);
  it(A,'mary',m(y,.3,2.2)?'m.look':m(f,1.6,2.6)?'m.look':m(f,2.6,5.4)?'m.wave':null);
  it(A,'neighbor',m(n,.3,2.2)?'f.give':m(f,3,5.2)?'f.give':null,{dy:-hopA(n,.3,1,1,14)});
  motes(A,f,1000,900,330,300,7);}},
// 2 寶寶出生了
{bg:'bg.2',FT:6,dark:true,sk:DV(1336,418,.44),
 st:{baby:S('baby',996,830,.82,seq([.3,'note',988],[1,'note',1175],[1.8,'bell']),{ts:1.05}),mary:S('m.kneel',808,972,.62,seq([.4,'note',523],[1,'note',659])),joseph:S('j.lamp',1222,958,.56,seq([.2,'blip'],[.9,'bell'])),cloth:S('cloth',1120,1002,.76,seq([.2,'puff'],[.8,'blip']),{ts:1.25})},
 fgo:()=>{play('bell');later(1.2,()=>play('note',784));later(2,()=>play('note',988));later(3,()=>play('note',1175));later(4.6,()=>play('bell'));},
 draw(A){const b=A.e('baby'),y=A.e('mary'),j=A.e('joseph'),c=A.e('cloth'),f=A.f;
  tap(A,'lampH','warm',1000,190,.6+sway(A,3,.02),'油燈晃一晃。',['blip'],{swing:6,hop:6});
  A.hit('win',690,240,140,240,['note',660],'外面的房子都住滿了人。');
  if(A.on('joseph')){const up=m(j,.4,2)||m(f,.6,4.6);A.put('warm',up?1294:1298,up?958-452*.56:958-290*.56,(up?1.4:1)+sway(A,6,.02));}
  if(f>=.4)fade(A,A.hump(.4,1.4,4.6,5.8,f),()=>A.put('glow',996,790,.9));
  it(A,'joseph',m(j,.4,2)?'j.lamp2':m(f,.6,4.6)?'j.lamp2':null);
  it(A,'mary',m(y,.3,2.1)?(Math.sin(y*9)>0?'m.pat':'m.kneel'):m(f,1.6,3.6)?(Math.sin(f*6)>0?'m.pat':'m.kneel'):null);
  it(A,'baby',m(b,.3,2.2)||m(f,.8,4.6)?'baby.smile':null,{r:wig(b,.3,2.2,4,4)+wig(f,.8,3,4,3)});
  it(A,'cloth',m(c,.2,.6)||m(c,.9,1.3)?'cloth.b':null,{dy:-hopA(c,.2,1.6,3,18)});A.seek();
  motes(A,f,1000,860,200,330);}},
// 3 野地的牧羊人
{bg:'bg.3',FT:6,dark:true,sk:DV(656,804,.46),
 st:{shep:S('s.stand',742,950,.58,seq([.4,'hey',260],[1.4,'hey',330])),fire:S('fire',978,972,.94,seq([.2,'puff'],[.8,'wood',200],[1.4,'puff']),{ts:1.2}),old:S('o.sit',1150,968,.64,seq([.3,'hey',200],[1,'heave'])),boy:S('b.stand',1308,988,.64,seq([.3,'note',880],[.9,'note',988],[1.5,'note',1047]),{ts:1.1})},
 fgo:()=>{play('puff');later(1,()=>play('hey',260));later(2,()=>play('note',880));later(3,()=>play('hey',520));later(4.8,()=>play('dong'));},
 draw(A){const s=A.e('shep'),o=A.e('old'),b=A.e('boy'),r=A.e('fire'),f=A.f;
  twinkle(A,[[900,170,.3],[1120,290,.24],[1300,140,.3]]);
  tap(A,'lamb1',m(f,3,4.6)?'lamb.happy':'lamb.stand',882,744,.36,'小羊咩咩叫。',['hey',520],{hop:14});
  tap(A,'ewe1','ewe.stand',1074,724,.4,'羊媽媽咩了一聲。',['hey',300],{hop:12});
  if(A.on('fire'))A.put('warm',978,918,1.2+(m(r,.2,2.2)?.5:0)+(f>=0?A.hump(.2,1,4,5,f)*.7:0)+sway(A,9,.03));
  it(A,'shep',m(s,.3,2.2)?'s.look':m(f,.8,2.4)?'s.look':m(f,3,4.8)?'s.think':null);A.seek();
  it(A,'old',m(o,.3,1.7)?'o.warm':m(f,1.4,3)?'o.warm':null);
  it(A,'boy',m(b,.3,2.2)?'b.point':m(f,1.8,4)?'b.point':null,{dy:-hopA(b,.3,.9,1,16)});
  const big=m(r,.2,2.2)||m(f,.2,4.4);it(A,'fire',big?flick((r>=0?r:f),'fire.b','fire.c',14):flick(A.t,'fire','fire.c',5),{k:big?1.12:1});
  motes(A,f,978,900,90,260,8);}},
// 4 天使來了
{bg:'bg.4',FT:6.4,sk:DV(1340,700,.42),
 st:{angel:S('an.stand',1000,610,.6,seq([.2,'bell'],[.8,'note',988],[1.4,'note',1319]),{ts:.8,T:2.8}),shep:S('s.stand',748,958,.56,seq([.3,'hey',300],[1,'puff'])),old:S('o.stand',1232,958,.56,seq([.3,'hey',200],[1.2,'wood',180])),boy:S('b.stand',1052,996,.6,seq([.3,'hop'],[.6,'hey',520]),{ts:1.1})},
 fgo:()=>{play('bell');later(.8,()=>play('note',988));later(1.6,()=>play('note',1175));later(2.6,()=>play('note',1319));later(4.6,()=>play('win'));},
 draw(A){const a=A.e('angel'),s=A.e('shep'),o=A.e('old'),b=A.e('boy'),f=A.f;
  clouds(A,[['c1','cloud.p',760,330,.42],['c2','cloud.p',1270,300,.42]]);
  tap(A,'lamb1','lamb.happy',872,772,.32,'小羊也抬頭看。',['hey',520],{hop:14});tap(A,'ewe1','ewe.stand',1130,762,.36,'羊媽媽咩了一聲。',['hey',300],{hop:12});
  const bob=A.on('angel')?sway(A,1.5,8):0,g=(a>=0?A.hump(0,.6,1.8,2.6,a):0)+(f>=0?A.hump(.2,1,5,6.2,f):0);
  if(A.on('angel'))fade(A,.75+clamp(g)*.25,()=>A.put('glow',1000,430+bob,1+clamp(g)*.25));
  it(A,'angel',m(a,.3,2.3)?'an.tell':m(f,.4,4.8)?'an.up':null,{dy:bob-hopA(a,.3,1.2,1,16)});
  it(A,'shep',m(s,.3,2.2)?'s.lost':m(f,.3,1.8)?'s.lost':m(f,1.8,5)?'s.look':null,{dx:wig(s,.3,1.6,8,5)});A.seek();
  it(A,'old',m(o,.3,2.3)?'o.fear':m(f,.5,2)?'o.fear':m(f,3,5.4)?'o.joy':null,{dx:wig(o,.3,1.4,6,5)});
  it(A,'boy',m(b,.2,2.2)?'b.fear':m(f,.3,2)?'b.fear':m(f,2.4,5.2)?'b.point':null,{dy:-hopA(b,.2,1,1,30)});
  motes(A,f,1000,760,300,420,9);}},
// 5 好多天使
{bg:'bg.5',FT:6.6,sk:DV(1338,772,.42),
 st:{a1:S('a1.stand',772,602,.52,seq([.2,'note',523],[.8,'note',659],[1.4,'note',784]),{ts:.85}),a2:S('a2.stand',1228,602,.52,seq([.2,'note',587],[.8,'note',740],[1.4,'note',880]),{ts:.85}),a3:S('a3.stand',1000,452,.62,seq([.2,'note',988],[.7,'note',1175],[1.2,'note',1319]),{ts:.95}),boy:S('b.stand',1000,992,.66,seq([.3,'hey',520],[1,'hey',660]),{ts:1.1})},
 fgo:()=>{[523,659,784,1047,784,880,1047].forEach((n,i)=>later(.3+i*.55,()=>play('note',n)));later(4.6,()=>play('bell'));},
 draw(A){const a=A.e('a1'),b=A.e('a2'),c=A.e('a3'),y=A.e('boy'),f=A.f;
  clouds(A,[['c1','cloud.p',760,686,.4],['c2','cloud.p',1260,736,.4]]);
  tap(A,'house','warm',760,820,.55,'伯利恆的窗戶亮著。',['blip'],{hop:6});
  if(f>=0)fade(A,A.hump(.2,1.2,5,6.4,f),()=>A.put('glow',1000,340,1.5));
  [['a1',a,772,602,0],['a2',b,1228,602,2],['a3',c,1000,452,4]].forEach(([id,e,x,y0,k])=>{const bob=A.on(id)?Math.sin(A.t*1.6+k)*9:0;if(A.on(id))fade(A,.6,()=>A.put('glow',x,y0-160+bob,.55));
   const spin=id==='a3'&&e>.3&&e<1.9?ss(.3,1.9,e)*360:0;
   if(spin&&A.on(id)){const h=ss(.3,.5,e)*(1-ss(1.7,1.9,e));A.item(id,{id:id+'.up',dy:bob,r:wig(e,.3,1.9,4,14)*h});}
   else it(A,id,m(e,.3,2.2)?id+'.up':m(f,.3,5.2)?flick(f+k*.2,id+'.up',id+'.tell',4):null,{dy:bob-hopA(e,.3,1.4,2,14)-hopA(f,.6,4.6,4,18)});});
  A.seek();
  it(A,'boy',m(y,.3,2.3)?flick(y,'b.wave','b.wave2'):m(f,.8,2.6)?'b.point':m(f,2.6,5.4)?flick(f,'b.wave','b.wave2'):null);
  notes(A,f,1000,720);}},
// 6 找到寶寶了
{bg:'bg.6',FT:6,dark:true,sk:DV(656,500,.42),
 st:{old:S('o.stand',738,872,.5,seq([.3,'hey',200],[1,'hey',260]),{ts:1.1}),baby:S('baby',996,830,.82,seq([.3,'note',988],[1,'note',1175],[1.8,'bell']),{ts:1.05}),mary:S('m.kneel',808,996,.56,seq([.4,'note',523],[1,'note',659])),shep:S('s.kneelL',1180,976,.6,seq([.3,'hey',300],[1.2,'hey',380])),boy:S('b.stand',1308,990,.56,seq([.3,'hey',520],[1,'hop']),{ts:1.2})},
 fgo:()=>{play('bell');later(1,()=>play('note',784));later(2,()=>play('note',988));later(3.2,()=>play('hey',380));later(4.6,()=>play('win'));},
 draw(A){const b=A.e('baby'),y=A.e('mary'),s=A.e('shep'),o=A.e('old'),k=A.e('boy'),f=A.f;
  twinkle(A,[[762,306,.22],[1200,300,.26]]);
  tap(A,'lampH','warm',1000,190,.6+sway(A,3,.02),'油燈晃一晃。',['blip'],{swing:6,hop:6});
  if(f>=.3)fade(A,A.hump(.3,1.3,4.6,5.8,f),()=>A.put('glow',996,790,.9));
  it(A,'old',m(o,.3,2.2)?'o.joy':m(f,2,4.6)?'o.joy':null,{dy:-hopA(o,.3,1.6,2,16)});
  it(A,'baby',m(b,.3,2.2)||m(f,.6,5)?'baby.smile':null,{r:wig(b,.3,2.2,4,4)+wig(f,.6,3,4,3)});
  it(A,'mary',m(y,.3,2.1)?(Math.sin(y*9)>0?'m.pat':'m.kneel'):m(f,1,2.6)?(Math.sin(f*6)>0?'m.pat':'m.kneel'):null);
  it(A,'shep',m(s,.3,2.2)?'s.kneel2L':m(f,1.4,4.6)?'s.kneel2L':null);A.seek();
  it(A,'boy',m(k,.3,2.3)?flick(k,'b.wave','b.wave2'):m(f,2.4,5)?flick(f,'b.wave','b.wave2'):null,{dy:-hopA(k,.3,1.5,3,22)});
  motes(A,f,1000,860,220,330);}},
// 7 好消息傳開了
{bg:'bg.7',FT:6,sk:DV(890,546,.46),
 st:{shep:S('s.stand',734,962,.58,seq([.3,'hey',300],[1,'hey',520],[1.6,'bell'])),mary:S('m.hold',890,826,.58,seq([.4,'note',523],[1.2,'note',659]),{ts:1.1}),kid:S('k.stand',970,992,.68,seq([.3,'hop'],[.8,'hey',520],[1.4,'hop']),{ts:1.1}),aunt:S('a.sit',1128,998,.62,seq([.3,'hey',480],[1.2,'hey',560])),grandpa:S('gp.stand',1272,930,.56,seq([.4,'wood',300],[.9,'wood',300],[1.4,'wood',330]))},
 fgo:()=>{play('win');later(1.2,()=>play('hey',480));later(2,()=>play('hey',300));later(3,()=>play('note',659));later(3.8,()=>play('note',523));later(5,()=>play('bell'));},
 draw(A){const s=A.e('shep'),y=A.e('mary'),k=A.e('kid'),a=A.e('aunt'),g=A.e('grandpa'),f=A.f;
  clouds(A,[['c1','cloud',760,230,.42],['c2','cloud',1220,300,.45]]);bird(A,1020,250,.5,'小鳥也聽到了。');
  flower(A,'fl1',646,1004,.7);flower(A,'fl2',1346,996,.7);
  it(A,'mary',m(y,.3,2.3)?'m.hold2':m(f,2.6,6)?'m.hold2':null);
  it(A,'shep',m(s,.3,2.2)?flick(s,'s.joy','s.joy2',7):m(f,0,2.6)?flick(f,'s.joy','s.joy2',7):null,{dy:-hopA(s,.3,1.7,3,22)});A.seek();
  it(A,'grandpa',m(g,.3,2.2)?flick(g,'gp.clap','gp.clap2',12):m(f,1,3.6)?flick(f,'gp.clap','gp.clap2',12):null);
  it(A,'aunt',m(a,.3,2.1)?'a.joy':m(f,.8,3.4)?'a.joy':m(f,3.4,5.4)?'a.lean':null,{dy:-hopA(a,.3,1.5,2,12)});
  it(A,'kid',m(k,.3,2.2)?flick(k,'k.wave','k.wave2'):m(f,.6,4)?flick(f,'k.wave','k.wave2'):null,{dy:-hopA(k,.3,1.9,4,30)-hopA(f,.6,3,4,26)});
  if(f>=3)motes(A,f,890,760,80,220,5);}},
// 8 東方的星星
{bg:'bg.8',FT:6.4,dark:true,sk:DV(656,932,.46),
 st:{star:S('bstar',1000,320,.86,seq([.2,'bell'],[.8,'note',1319],[1.4,'note',1568]),{ts:.95}),mg1:S('mg1.stand',750,968,.56,seq([.3,'hey',200],[1,'hey',260])),mg2:S('mg2.stand',1148,956,.56,seq([.3,'hey',300],[1,'hey',360])),mg3:S('mg3.gift',1290,994,.54,seq([.3,'blip'],[1,'bell']),{ts:1.05})},
 fgo:()=>{play('bell');later(1,()=>play('note',1047));later(1.8,()=>play('note',1319));later(3,()=>play('note',1568));later(4.8,()=>play('win'));},
 draw(A){const s=A.e('star'),a=A.e('mg1'),b=A.e('mg2'),c=A.e('mg3'),f=A.f;
  twinkle(A,[[760,210,.24],[1240,180,.3],[1310,430,.2]],'小星星也眨眼睛。');
  tap(A,'palm','palm.a',652,800,1.1,'棕櫚樹葉沙沙響。',['puff'],{swing:6,hop:6});
  if(A.on('star')){const g=(s>=0?A.hump(0,.6,1.8,2.6,s):0)+(f>=0?A.hump(.2,1.2,5,6.2,f):0);fade(A,.5+clamp(g)*.5,()=>A.put('glow',1000,320,.6+clamp(g)*.5));}
  it(A,'star',m(s,.2,2.2)||m(f,.2,5)?flick((s>=0?s:f),'bstar.b','bstar.c',7):null,{k:1+sway(A,2,.025),r:wig(s,.2,2.2,2,8)});
  it(A,'mg1',m(a,.3,2.3)?'mg1.point':m(f,.4,3)?'mg1.point':m(f,3,5.6)?'mg1.joy':null);A.seek();
  it(A,'mg2',m(b,.3,2.2)?'mg2.joy':m(f,1,3)?'mg2.point':m(f,3,5.6)?'mg2.joy':null,{dy:-hopA(b,.3,1.6,2,20)});
  it(A,'mg3',m(c,.3,2.2)?'mg3.gift2':m(f,1.6,4.6)?'mg3.gift2':null);
  motes(A,f,1000,520,260,300,8);}},
// 9 王宮裡問一問
{bg:'bg.9',FT:6.6,sk:DV(1250,498,.4),
 st:{herod:S('hr.sit',782,872,.64,seq([.3,'hey',180],[1.3,'hey',160])),scribe:S('sc.stand',936,978,.54,seq([.3,'puff'],[1,'hey',200])),mg1:S('mg1.stand',1104,972,.55,seq([.3,'hey',240],[1.2,'hey',280])),mg2:S('mg2.stand',1262,976,.55,seq([.3,'hey',320],[1.2,'hey',380]))},
 fgo:()=>{play('dong');later(.8,()=>play('puff'));later(2,()=>play('hey',200));later(3.2,()=>play('hey',180));later(4.6,()=>play('note',659));later(5.4,()=>play('bell'));},
 draw(A){const h=A.e('herod'),s=A.e('scribe'),a=A.e('mg1'),b=A.e('mg2'),f=A.f;
  tap(A,'l1','warm',880,216,.7+sway(A,3,.02),'燈火晃一晃。',['blip'],{hop:8});tap(A,'l2','warm',1180,216,.7+sway(A,3.4,.02),'燈火晃一晃。',['blip'],{hop:8});
  tap(A,'flg','flag.a',1340,520,.7,'小旗子飄呀飄。',['puff'],{swing:14});
  it(A,'herod',m(h,.3,2.3)?'hr.think':m(f,2.4,4)?'hr.think':m(f,4,6)?'hr.point':null);
  it(A,'scribe',m(s,.3,2.2)?'sc.read':m(f,.4,2.8)?'sc.read':m(f,2.8,4)?'sc.look':null);A.seek();
  it(A,'mg1',m(a,.3,2.2)?'mg1.ask':m(f,0,1.4)?'mg1.ask':m(f,4.6,6.2)?'mg1.wave':null);
  it(A,'mg2',m(b,.3,2.2)?'mg2.point':m(f,.6,1.8)?'mg2.point':m(f,4.8,6.4)?'mg2.wave':null);}},
// 10 星星停住了
{bg:'bg.10',FT:6.4,dark:true,sk:DV(1338,646,.4),
 st:{star:S('bstar',1000,352,.86,seq([.2,'bell'],[.8,'note',1319],[1.4,'note',1568]),{ts:.95}),mg1:S('mg1.stand',736,968,.56,seq([.3,'hey',200],[1,'hop'])),mg2:S('mg2.stand',1148,962,.56,seq([.3,'hey',300],[1,'hop'])),mg3:S('mg3.gift',1294,998,.52,seq([.3,'blip'],[1,'bell']),{ts:1.05})},
 fgo:()=>{play('win');later(1,()=>play('hop'));later(1.6,()=>play('hop'));later(2.4,()=>play('note',1319));later(4,()=>play('note',1568));later(5,()=>play('bell'));},
 draw(A){const s=A.e('star'),a=A.e('mg1'),b=A.e('mg2'),c=A.e('mg3'),f=A.f;
  twinkle(A,[[750,200,.26],[1270,220,.28]]);
  tap(A,'door','warm',960,780,.7+sway(A,2,.02),'房子裡有燈光。',['note',660],{hop:8});
  tap(A,'palm','palm.a',620,850,1.25,'棕櫚樹葉沙沙響。',['puff'],{swing:6,hop:6});
  if(A.on('star')){const g=(s>=0?A.hump(0,.6,1.8,2.6,s):0)+(f>=0?A.hump(.2,1,5,6.2,f):0);fade(A,.6+clamp(g)*.4,()=>A.put('glow',1000,352,.6+clamp(g)*.45));
   if(f>=0)fade(A,A.hump(.3,1.4,4.8,6,f),()=>A.put('beam',1000,400,1,0,.45));}
  it(A,'star',m(s,.2,2.2)||m(f,.2,5)?flick((s>=0?s:f),'bstar.b','bstar.c',7):null,{k:1+sway(A,2,.025)});
  it(A,'mg1',m(a,.3,2.2)?'mg1.joy':m(f,.4,5)?'mg1.joy':null,{dy:-hopA(a,.3,1.5,2,30)-hopA(f,.8,3.6,4,30)});A.seek();
  it(A,'mg2',m(b,.3,2.2)?'mg2.joy':m(f,.8,5.4)?'mg2.joy':null,{dy:-hopA(b,.3,1.5,2,30)-hopA(f,1.2,4,4,30)});
  it(A,'mg3',m(c,.3,2.2)?'mg3.gift2':m(f,1.6,5)?'mg3.gift2':null);
  motes(A,f,1000,780,200,380,8);}},
// 11 獻上禮物
{bg:'bg.11',FT:6.4,sk:DV(1336,502,.42),
 st:{child:S('m.hold',1000,902,.68,seq([.3,'note',988],[1,'note',1175]),{ts:1}),mg1:S('mg1.kneel',752,972,.66,seq([.3,'wood',330],[.8,'bell'])),mg2:S('mg2.kneel',1248,968,.66,seq([.3,'puff'],[1,'note',784])),mg3:S('mg3.kneel',1104,1006,.56,seq([.3,'blip'],[1,'bell']),{ts:1.15})},
 fgo:()=>{play('bell');later(1,()=>play('note',784));later(1.8,()=>play('note',988));later(2.6,()=>play('note',1175));later(3.6,()=>play('win'));},
 draw(A){const y=A.e('child'),a=A.e('mg1'),b=A.e('mg2'),c=A.e('mg3'),f=A.f;
  tap(A,'wstar','bstar',1000,272,.5,'窗外的星星還亮著。',['bell'],{hop:8});
  tap(A,'l1','warm',740,270,.65+sway(A,3,.02),'油燈晃一晃。',['blip'],{hop:8});tap(A,'l2','warm',1262,270,.65+sway(A,3.3,.02),'油燈晃一晃。',['blip'],{hop:8});
  if(f>=.3)fade(A,A.hump(.3,1.3,5,6.2,f),()=>A.put('glow',1000,760,1));
  it(A,'child',m(y,.3,2.2)||m(f,1.6,5.4)?'m.joy':null,{dy:-hopA(y,.3,1.2,2,8)});
  it(A,'mg1',m(a,.3,2.2)?'mg1.kneel2':m(f,.3,4.8)?'mg1.kneel2':null);A.seek();
  it(A,'mg2',m(b,.3,2.3)?'mg2.kneel2':m(f,.8,5.2)?'mg2.kneel2':null);
  it(A,'mg3',m(c,.3,2.2)?'mg3.kneel2':m(f,1.3,5.6)?'mg3.kneel2':null);
  motes(A,f,1000,900,320,340,11);}},
// 12 走別的路回家
{bg:'bg.12',FT:7,sk:DV(668,806,.44),
 st:{sun:S('sun',1250,286,.8,seq([.2,'bell'],[1,'note',1047]),{ts:1}),mg1:S('mg1.stand',756,968,.55,seq([.3,'hey',200],[1,'hey',260])),mg2:S('mg2.stand',946,984,.55,seq([.3,'hey',300],[1,'hey',360])),mg3:S('mg3.stand',1138,972,.55,seq([.3,'hey',360],[1,'hey',420]))},
 fgo:()=>{play('note',784);[.8,1.5,2.2,2.9,3.6].forEach((d,i)=>later(d,()=>play('hop')));later(4.6,()=>play('note',659));later(5.6,()=>play('bell'));},
 draw(A){const s=A.e('sun'),a=A.e('mg1'),b=A.e('mg2'),c=A.e('mg3'),f=A.f;
  clouds(A,[['c1','cloud.p',800,320,.4],['c2','cloud.p',1100,200,.45]]);bird(A,924,458,.45,'小鳥說再見。');
  tap(A,'moon1','moon',760,210,.45,'月亮要去睡覺了。',['note',660],{hop:10});
  if(A.on('sun'))fade(A,.7,()=>A.put('glow',1250,286,.55));
  const spin=A.on('sun')&&s>.2&&s<2.2;if(spin)A.put('sunr',1250,286,.8,ss(.2,2.2,s)*360);it(A,'sun',spin?'sunf':null);
  // 結尾：一個接一個走上右邊那條路，越走越小
  [['mg1',a,756,968,1.6,1205,790],['mg2',b,946,984,1,1250,760],['mg3',c,1138,972,.4,1292,722]].forEach(([id,e,x,y,d,tx,ty])=>{const q=A.q(id);q.after=null;const go=f>=0?ss(d,d+4.2,f):0;
   if(go>0&&A.on(id)){const nx=lerp(x,tx,go),ny=lerp(y,ty,go),z=lerp(.55,.27,go),walk=go<1?Math.abs(Math.sin(f*8+d*3))*12*(1-go):0;A.put(go>=1?id+'.wave':id+'.stand',nx,ny-walk,z);q.after=()=>({img:id+'.wave',x:nx,y:ny,s:z});}
   else it(A,id,id==='mg3'?(m(e,.3,2.2)?'mg3.point':null):(m(e,.3,2.2)?id+'.wave':m(f,0,1)?id+'.wave':null));});
  A.seek();}}
]};BOOK(BK_);}

START();
