// 《老鼠開會》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、scenes.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const tog=(t,r=9)=>Math.sin(t*r)>0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SK=(x,y,s=.5)=>({img:'bug',hap:'bug.h',x,y,s,keep:1});
const tapped=(n,d=1.2)=>(now-(fix[n]??-9))<d;
const hearts=(A,f,t0,list)=>list.forEach(([x,y],i)=>{const k=clamp((f-t0-i*.35)*1.4);if(k>0&&f<t0+3.2)fade(A,1-ss(t0+2.6,t0+3.2,f),()=>A.put('heart',x,y-k*46,(.45+.45*k)*(1+.06*Math.sin(f*6+i))));});
const sparks=(A,f,t0,d,list,s=1)=>{if(f<t0||f>t0+d)return;const k=(f-t0)/d;list.forEach(([x,y],i)=>fade(A,Math.sin(clamp(k*1.4-i*.08)*Math.PI),()=>A.put('spark',x,y,s*(.6+.6*k),i*30+k*120)));};
const notes=(A,f,t0,d,x,y,n=3,s=1)=>{if(f<t0||f>t0+d)return;for(let i=0;i<n;i++){const k=((f-t0)*.7+i/n)%1;fade(A,Math.sin(k*Math.PI)*hump(t0,t0+.3,t0+d-.4,t0+d,f),()=>A.put('note',x+(i-(n-1)/2)*56+Math.sin(k*6+i)*14,y-k*110,s,Math.sin(k*5+i)*12));}};
const floatUp=(A,e,a,d,id,x,y,s=1,h=90)=>{const k=(e-a)/d;if(k>0&&k<1)fade(A,Math.sin(k*Math.PI),()=>A.put(id,x+Math.sin(k*6)*8,y-k*h,s*(.7+k*.4)));};
const OFF=()=>({x:-3000,y:-3000});
const dim=(A,a,col='#1a1230')=>{if(a<=.005)return;const c=A.c;c.save();c.globalAlpha=a;c.fillStyle=col;c.fillRect(-1000,0,4000,1010);c.restore();};
// 拱門形裁切：洞口裡的東西
const arch=(x,y,s)=>c=>{const w=92*s;c.moveTo(x-w,y+2);c.lineTo(x-w,y-108*s);c.quadraticCurveTo(x-w,y-202*s,x,y-202*s);c.quadraticCurveTo(x+w,y-202*s,x+w,y-108*s);c.lineTo(x+w,y+2);c.closePath();};
const confetti=(A,f,t0,d)=>{if(f<t0||f>t0+d)return;for(let i=0;i<34;i++){const k=(f-t0)*(.34+(i%5)*.03)-(i%7)*.09;if(k<0||k>1.15)continue;fade(A,1-ss(t0+d-.5,t0+d,f),()=>A.put('conf'+i%4,650+(i*97)%700+Math.sin(f*3+i)*24,80+k*780,1.1,(f*140+i*40)%360));}};
BOOK({side:'#ead7b6',tray:'#bcdcec',pages:[
// 1 廚房的小洞
{bg:'bg.1',FT:6.6,sk:SK(1372-70,370),
 st:{mi:S('mi',740,940,.78,seq([.3,'hey',520],[1.2,'hey',620])),mama:S('mama',924,768,.68,seq([.3,'wood',500],[.65,'wood',500],[1,'wood',500])),fat:S('fat',1212,944,.74,seq([.3,'hop'],[1.1,'hop'],[1.6,'yum'])),cheese:S('cheese',1020,940,.9,seq([.3,'wood',300],[1.1,'blip']),{ts:1.15})},
 fgo:()=>{play('hey',600);[.6,1.2,1.8,2.4,3,3.6].forEach((t,i)=>later(t,()=>play('note',[523,587,659,698,784,880][i])));later(4.4,()=>play('laugh'));},
 draw(A){const a=A.e('mi'),b=A.e('mama'),c=A.e('fat'),h=A.e('cheese'),f=A.f;
  A.sc('pa','pan',690,292,1,{swing:12,fx:['clank'],say:'鍋子噹噹晃。'});A.sc('pb','pan.b',770,286,.8,{swing:14,fx:['clank'],say:'小鍋子也晃一晃。'});
  const bx=1030+Math.sin(A.t*.6)*16;A.clip(c_=>c_.rect(880,96,300,230),()=>A.sc('bd',tog(A.t,3)?'bird':'bird.b',bx+50,250,.55,{hop:26,fx:['tweet'],say:'窗外的小鳥啾啾叫。'}));
  A.seek();
  const d=f>=.4&&f<5.2,beat=d?Math.abs(Math.sin((f-.4)*Math.PI*1.3)):0,sway=d?Math.sin((f-.4)*Math.PI*1.3)*34:0;
  A.item('mama',{id:d?(beat>.45?'mama.joy':'mama.clap2'):m(b,.3,1.5)?(tog(b,14)?'mama.clap':'mama.clap2'):0,dy:-beat*30,dx:sway});
  A.item('mi',{id:d?(beat>.45?'mi.jump':'mi.joy'):m(a,.3,2)?(tog(a,10)?'mi.wave':'mi.wave2'):0,dy:-beat*44,dx:sway});
  A.item('fat',{id:d?(beat>.45?'fat.jump':'fat.joy'):m(c,.3,1.7)?'fat.joy':m(c,1.7,2.3)?'fat.eat':0,dy:-(d?beat*36:hopA(c,.3,1.7,2,60)),dx:-sway});
  A.item('cheese',{r:wig(h,.2,1.5,5,7)+(d?Math.sin(f*8)*4:0)});
  if(m(h,.6,2.1)){const k=(h-.6)/1.5;[[-70,0],[-36,16],[74,6]].forEach(([x,y],i)=>fade(A,Math.sin(k*Math.PI),()=>A.put('crumb',1020+x*ss(0,.5,k),870-Math.sin(Math.min(1,k*1.6)*Math.PI)*60+k*70+y,1)));}
  if(f>=.6)hearts(A,f,3.4,[[960,700],[1070,680],[1150,720]]);}},
// 2 大花貓來了
{bg:'bg.2',FT:6.8,endAt:2.8,sk:SK(564+110,462),
 st:{cat:S('cat.walk',1128,872,.86,seq([.3,'hey',240],[1.4,'hey',300]),{T:2.8}),mi:S('mi.run',752,900,.72,seq([.3,'hop'],[.8,'hop'],[1.3,'hop'])),baby:S('baby.run',884,978,.6,seq([.3,'squeak'],[1.2,'squeak']),{ts:1.1}),yarn:S('yarn',1216,996,.66,seq([.3,'wood',260],[1.6,'wood',300]),{ts:1.3})},
 fgo:()=>{play('hey',240);later(1,()=>play('puff'));later(1.2,()=>{play('squeak');play('hop');});later(2.6,()=>play('wood',160));later(3.6,()=>play('hey',300));later(4.8,()=>play('squeak'));},
 draw(A){const c=A.e('cat'),a=A.e('mi'),b=A.e('baby'),y=A.e('yarn'),f=A.f;
  A.sc('ck','clock',880,150,1,{swing:9,fx:['dong'],say:'掛鐘噹一聲。'});
  A.hit('cu',1010,100,280,240,['puff'],'窗簾飄一飄。');if(tapped('cu',1.4)){const k=(now-fix.cu)/1.4;fade(A,Math.sin(k*Math.PI),()=>[[1040,180],[1260,240],[1070,300]].forEach(([x,yy],i)=>A.put('spark',x+Math.sin(k*9+i)*20,yy,.7,k*120)));}
  A.seek();
  const qc=A.q('cat'),qm=A.q('mi'),qb=A.q('baby');qc.after=qm.after=qb.after=null;
  A.item('yarn',{r:wig(y,.2,2.2,2,70),dx:-wig(y,.2,2.2,2,1)*0-(y>0&&y<2.2?Math.sin(y/2.2*Math.PI)*84:0)});
  // 貓：蹲一下、往前撲、坐下看
  if(f>=.3&&A.on('cat')){
   if(f<1)A.put('cat.walk',1128,872+ss(.3,.7,f)*14,.86);
   else if(f<2.2){const k=ss(1,2.2,f);A.put(f<2?'cat.pounce':'cat.sit',lerp(1128,1096,k),lerp(886,900,k)-Math.sin(k*Math.PI)*110,f<2?.82:.8);}
   else A.put(f<3.6?'cat.sit':'cat.sit',1096,900-hopA(f,3.6,4.4,1,24),.8,f>=4.4&&f<6?Math.sin((f-4.4)*5)*2:0);
   qc.after=()=>({img:'cat.sit',x:1096,y:900,s:.8});if(c>=0&&f>=2.2)floatUp(A,c,.3,1.6,'note',1000,620,1);
  } else A.item('cat',{id:m(c,.3,2.3)?(tog(c,7)?'cat.walk2':'cat.meow'):0,dx:c>0&&c<2.4?-Math.sin(c/2.4*Math.PI)*40:0});
  // 兩隻小老鼠跑進洞
  [['mi',752,900,.72,744,.5,qm,a],['baby',884,978,.6,824,.52,qb,b]].forEach(([id,x0,y0,s0,x1,s1,q,e],i)=>{
   if(f>=1+i*.15&&A.on(id)){const k=ss(1+i*.15,2.6+i*.2,f),x=lerp(x0,x1,k),yy=lerp(y0,724,k),s=lerp(s0,s1,k),img=k<1?(tog(f,11)?id+'.run':id+'.run2'):id==='mi'?(e>=0||f>4.6&&f<5.6?'mi.peek2':'mi.peek'):(e>=0?'baby.joy':f>4.8?'baby.shy':'baby');
    if(k>.72)A.clip(arch(776,726,1.25),()=>A.put(img,x,yy,s));else A.put(img,x,yy-Math.abs(Math.sin(f*12))*12,s);
    q.after=()=>({img:id==='mi'?'mi.peek':'baby',x:x1,y:724,s:s1});}
   else A.item(id,{id:m(e,.3,2.2)?(tog(e,9)?id+'.run2':id+'.run'):0,dy:-hopA(e,.3,2.2,4,20),dx:-wig(e,.3,2.2,1,30)});});
  if(m(a,.4,2))floatUp(A,a,.4,1.4,'dust',820,910,.9,20);}},
// 3 不敢出門
{bg:'bg.3',FT:7,sk:SK(694,532),
 st:{plate:S('plate',990,990,.8,seq([.3,'clank'],[1.4,'clank']),{ts:1.3}),fat:S('fat.tummy',750,934,.8,seq([.3,'tummy'],[1.3,'tummy',1])),baby:S('baby',978,884,.68,seq([.3,'squeak'],[1.5,'dip']),{ts:1.1}),paw:S('paw',1142,754,.72,seq([.3,'creak'],[1.6,'puff']),{ts:1})},
 fgo:()=>{play('creak');later(1.6,()=>play('squeak'));later(2.8,()=>play('tummy'));later(4.6,()=>play('creak'));},
 draw(A){const p=A.e('plate'),a=A.e('fat'),b=A.e('baby'),w=A.e('paw'),f=A.f;
  A.sc('la',tapped('la',1.4)?'lamp.a':'lamp',1180,414,.9,{swing:8,fx:['blip'],say:'小油燈亮一亮。'});
  A.sc('bd','mbed',770,716,.82,{hop:14,fx:['wood',300],say:'火柴盒做的小床。'});
  A.seek();
  const reach=f>=0?hump(.3,1.8,4.4,5.8,f):0,scared=f>=.8&&f<5.4,back=f>=0?hump(.8,1.6,5,5.8,f):0;
  A.item('plate',{r:wig(p,.2,2.2,4,9),dy:-hopA(p,.2,1,2,14)});
  A.item('baby',{id:scared?'baby.shy':m(b,.3,2.2)?'baby.shy':0,dx:-back*44,k:1-(m(b,.3,2.2)?Math.sin((b-.3)/1.9*Math.PI)*.1:0)});
  A.item('fat',{id:scared?(f>2.8&&f<4.2?'fat.tummy2':'fat.look2'):m(a,.3,1.3)?'fat.tummy2':m(a,1.3,1.9)?'fat.tummy':m(a,1.9,2.4)?'fat.tummy2':0,dx:-back*20+wig(a,.3,2.4,6,4)});
  if(m(a,.4,2.3))fade(A,Math.abs(Math.sin((a-.4)*Math.PI*2)),()=>A.put('rumble',750,862,1));
  const pdx=-reach*96-(w>0&&w<2.4?Math.sin(w/2.4*Math.PI)*74:0),claw=m(w,.8,2)||reach>.5;
  A.item('paw',{id:pdx<-12?(claw?'paw.long.a':'paw.long'):claw?'paw.a':0,dx:pdx});
  A.put('jamb',1282,752,1);
  A.q('paw').after=null;
  if(scared&&f<5){floatUp(A,f%1.6,.1,1.3,'drop',1020,700,.8,-40);floatUp(A,f,1.2,1.4,'drop',800,640,.8,-40);}}},
// 4 開會了
{bg:'bg.4',FT:7.2,sk:SK(1350-40,148),
 st:{table:S('table',1000,880,.86,seq([.3,'wood',200],[.9,'wood',240]),{ts:1}),gp:S('gp',806,938,.8,seq([.3,'wood',200],[.9,'wood',200],[1.5,'wood',200])),mama:S('mama',1212,930,.76,seq([.3,'hey',380],[1,'wood',500],[1.4,'wood',500])),fat:S('fat.sit',1004,998,.66,seq([.3,'hop'],[1,'blip'],[1.7,'blip']),{ts:1.1})},
 fgo:()=>{[.5,1.3,2.1].forEach(t=>later(t,()=>play('wood',150)));later(3,()=>play('hey',420));later(3.6,()=>play('hey',520));later(5,()=>play('bell'));},
 draw(A){const t=A.e('table'),g=A.e('gp'),a=A.e('mama'),c=A.e('fat'),f=A.f;
  const knock=f>=.2&&f<2.6,hit=knock?((f-.2)%.8)/.8:0,strike=knock&&hit>.35&&hit<.65,shake=knock&&strike?Math.sin(f*60)*3:0;
  A.sc('lp','hlamp',1000,116,1,{swing:7,fx:['creak'],say:'掛燈晃一晃。',r:knock?Math.sin(f*9)*3:0});
  A.sc('bt','button',758,372,1,{swing:40,fx:['blip'],say:'大鈕扣轉呀轉。'});
  A.seek();
  A.item('table',{dy:-hopA(t,.2,.8,1,26)-hopA(t,.8,1.3,1,12)+shake,sy:1-wig(t,.8,1.6,4,.05)});
  A.item('gp',{id:knock?(strike?'gp.knock':'gp.knock2'):f>=2.6&&f<5.6?'gp.smile':m(g,.3,2.2)?(tog(g-.3,10)?'gp.knock':'gp.knock2'):0});
  const up=f>=2.9&&f<6;
  A.item('mama',{id:up?'mama.joy':m(a,.3,.8)?'mama.nod':m(a,.8,2)?(tog(a,13)?'mama.clap':'mama.clap2'):0,dy:-(up?hopA(f,2.9,4.1,2,26):0)});
  A.item('fat',{id:up?'fat.joy':m(c,.3,1)?'fat.sit.l':m(c,1,1.7)?'fat.sit.r':0,dy:-(up?hopA(f,3.2,4.4,2,22):hopA(c,.2,.6,1,14))});
  if(strike)sparks(A,hit,.35,.3,[[944,752],[996,736]],.8);
  if(f>=3&&f<6)sparks(A,(f-3)%1.5,0,1.5,[[780,640],[1230,640],[1000,600]],.9);}},
// 5 想辦法
{bg:'bg.5',FT:8,sk:SK(720,534),
 st:{wall:S('wall',726,890,.68,seq([.3,'wood',300],[.6,'wood',360],[1.3,'wood',200],[2,'wood',420]),{ts:1}),fat:S('fat.block',862,968,.68,seq([.3,'heave'],[1.2,'heave'])),mama:S('mama.sweep',1100,904,.72,seq([.3,'page'],[.9,'page'],[1.5,'page'])),baby:S('baby.mask',1234,972,.66,seq([.3,'hey',700],[1.2,'hop']))},
 fgo:()=>{play('creak');[.8,1.9,3].forEach((t,i)=>later(t,()=>play('note',392+i*130)));later(3,()=>play('hop'));later(4.6,()=>play('dip'));later(5.4,()=>play('dip'));},
 draw(A){const w=A.e('wall'),a=A.e('fat'),b=A.e('mama'),c=A.e('baby'),f=A.f;
  A.sc('tb','thimble',1340,610,1,{hop:30,fx:['clank'],say:'頂針叮一聲。'});
  A.hit('ch',780,262,440,230,['page'],'黑板上畫一張笑臉。');if(tapped('ch',2)){const k=(now-fix.ch)/2;fade(A,Math.sin(k*Math.PI),()=>A.put('doodle',880,400,.9+Math.sin(k*Math.PI*3)*.05));}
  A.seek();
  // 黑板畫出大花貓跳過高牆
  if(f>=.4&&f<6.4)fade(A,hump(.4,.8,5.8,6.4,f),()=>A.put(f<1.8?'chalk1':f<3?'chalk2':'chalk3',1006,480,1));
  const no=f>=3.8&&f<6.6;
  const fall=w>0&&w<2.4?hump(.3,.9,1.6,2.2,w):0;
  A.item('wall',{id:fall>.04?'wall.b':0,r:wig(w,.2,1.4,5,3)});
  if(fall>.04){const s=A.q('wall').s;A.put('cube',726-4*s+fall*86,890-273*s+fall*fall*200,s,fall*190);}
  A.item('fat',{id:no?(tog(f,4)?'fat.no':'fat.no2'):m(a,.3,.9)||m(a,1.3,1.9)?'fat.block2':0,dy:-hopA(a,.3,2,2,18)});
  A.item('mama',{id:no?(f<5.4?'mama.nod':'mama'):m(b,.3,2.3)?(tog(b-.3,11)?'mama.sweep2':'mama.sweep'):0,r:no?Math.sin(f*5)*3:0});
  if(m(b,.4,2.2))floatUp(A,(b-.4)%.6,0,.6,'dust',1190,905,.9,34);
  A.item('baby',{id:no?'baby.mask2':m(c,.3,1)||m(c,1.6,2.2)?'baby.mask2':0,dy:-hopA(c,1,1.8,2,40),r:no?Math.sin(f*5+1)*3:0});
  if(f>=4&&f<6.4){floatUp(A,f,4,1.2,'ques',862,720,.9,30);floatUp(A,f,4.4,1.2,'ques',1180,640,.9,30);}}},
// 6 小米有辦法
{bg:'bg.6',FT:7.6,sk:SK(906,316),
 st:{box:S('box',1000,990,.86,seq([.3,'creak'],[1.6,'wood',300]),{ts:1}),mi:S('mi.up',1000,918,.74,seq([.3,'hey',560],[1,'hey',700])),think:S('think',1184,668,.66,seq([.3,'bell'],[.8,'bell'],[1.3,'bell']),{ts:1}),gp:S('gp',772,950,.78,seq([.3,'hey',200],[1.3,'blip']))},
 fgo:()=>{play('pop');[1,1.6,2.2,2.8,3.4,4].forEach(t=>later(t,()=>play('bell')));later(4.6,()=>play('laugh'));},
 draw(A){const b=A.e('box'),a=A.e('mi'),t=A.e('think'),g=A.e('gp'),f=A.f;
  A.sc('fl','flags',1180,176,1,{swing:7,fx:['page'],say:'小旗子飄呀飄。'});
  A.hit('du',700,420,200,220,['note',880],'陽光裡的小灰塵在跳舞。');if(tapped('du',1.6))sparks(A,now-fix.du,0,1.6,[[800,480],[860,560],[740,590],[830,620],[770,450]],.55);
  A.seek();
  A.item('box',{id:m(b,.3,1.7)?'box.a':0,dx:-wig(b,.3,1.7,1,10)});
  const go=f>=.4&&f<5.6,walk=go?Math.sin(f*6):0;
  A.item('think',{id:go?(walk>0?'think.a':'think.b'):m(t,.3,2.2)?(tog(t,9)?'think.a':'think.b'):0,r:wig(t,.2,2,3,4)+(go?walk*2:0),dy:-hopA(t,.1,.5,1,20)});
  if(go)notes(A,f,.6,5,1184,476,3,.8);
  const spin=f>=1&&f<5.6,beat=spin?Math.abs(Math.sin((f-1)*Math.PI*1.2)):0;
  A.item('mi',{id:spin?(beat>.45?'mi.jump':'mi.joy'):f>=5.6&&f<6.8?'mi.hands':m(a,.3,2)?(tog(a,6)?'mi.joy':'mi.up'):0,dy:-(spin?beat*46:hopA(a,.3,1.2,2,26))});
  A.item('gp',{id:f>=1.4&&f<3.4?'gp.glass2':f>=3.4&&f<6?'gp.smile':m(g,.3,1)||m(g,1.5,2)?'gp.glass':m(g,1,1.5)?'gp.glass2':0});
  if(m(g,.6,2))sparks(A,g,.6,1.4,[[742,796],[806,796]],.6);}},
// 7 太棒了
{bg:'bg.7',FT:7,sk:SK(718,150),
 st:{mama:S('mama',756,884,.66,seq([.3,'wood',500],[.6,'wood',500],[.9,'wood',500],[1.2,'wood',500])),mi:S('mi.hands',998,868,.72,seq([.3,'hey',560],[1.2,'laugh'])),fat:S('fat',1234,892,.66,seq([.3,'hop'],[.9,'hop'],[1.5,'hop'])),baby:S('baby',1132,996,.56,seq([.3,'squeak'],[1,'bell'],[1.6,'bell']),{ts:1.2}),drum:S('drum',862,992,.66,seq([.3,'wood',110],[.7,'wood',110],[1.1,'wood',150],[1.5,'wood',110]),{ts:1.1})},
 fgo:()=>{play('win');[.6,1.1,1.6,2.1,2.6,3.1,3.6,4.1,4.6].forEach((t,i)=>later(t,()=>play('wood',i%2?110:150)));later(1.5,()=>play('laugh'));later(3.4,()=>play('bell'));},
 draw(A){const a=A.e('mama'),b=A.e('mi'),c=A.e('fat'),d=A.e('baby'),u=A.e('drum'),f=A.f;
  A.sc('f1','flags',800,176,.9,{swing:6,fx:['page'],say:'彩旗飄起來。'});A.sc('f2','flags',1200,176,.9,{swing:6,fx:['page'],say:'彩旗飄起來。'});
  A.hit('lg',720,262,560,110,['note',1047],'小燈一閃一閃。');if(tapped('lg',1.6))sparks(A,now-fix.lg,0,1.6,[[760,304],[880,336],[1000,348],[1120,336],[1240,304]],.8);
  A.seek();
  const d_=f>=.3&&f<5.6,bt=(o)=>d_?Math.abs(Math.sin((f-.3+o)*Math.PI*1.4)):0,sw=d_?Math.sin((f-.3)*Math.PI*1.4)*22:0;
  A.item('mama',{id:d_?(bt(0)>.5?'mama.joy':'mama.clap2'):m(a,.3,2.2)?(tog(a,14)?'mama.clap':'mama.clap2'):0,dy:-bt(0)*30,dx:sw*.5});
  A.item('mi',{id:d_?(bt(.3)>.5?'mi.jump':'mi.joy'):m(b,.3,2)?(b<1?'mi.wave':'mi.hands'):0,dy:-(d_?bt(.3)*40:hopA(b,.3,1,1,24)),r:wig(b,1,2.2,3,4)});
  A.item('fat',{id:d_?(bt(.6)>.5?'fat.jump':'fat.joy'):m(c,.3,2.1)?(hopA(c,.3,2.1,3,1)>.5?'fat.jump':'fat.joy'):0,dy:-(d_?bt(.6)*40:hopA(c,.3,2.1,3,70))});
  A.item('drum',{id:(d_&&tog(f,11))||(m(u,.3,2)&&tog(u-.3,16))?'drum.a':0,dy:-hopA(u,.3,2,4,8)});
  A.item('baby',{id:d_?(tog(f,5)?'baby.spin':'baby.spin2'):m(d,.3,2.2)?(tog(d-.3,7)?'baby.spin':'baby.spin2'):0,dy:-(d_?bt(.15)*24:hopA(d,.3,2.2,3,18))});
  if(m(u,.4,2))notes(A,u,.4,1.6,862,880,2,.7);
  confetti(A,f,.3,6.4);}},
// 8 找鈴鐺
{bg:'bg.8',FT:7.2,sk:SK(712,664),
 st:{sewbox:S('sewbox',750,892,.7,seq([.3,'creak'],[1.8,'wood',260]),{ts:1}),bell:S('bell',980,932,.86,seq([.3,'bell'],[.9,'bell'],[1.5,'bell'])),ribbon:S('ribbon',1066,1000,.68,seq([.3,'page'],[1,'page']),{ts:1.3}),mi:S('mi.pull',1220,930,.72,seq([.3,'heave'],[1.2,'heave']))},
 fgo:()=>{play('page');later(1,()=>play('page'));later(2.6,()=>play('pop'));later(3.2,()=>play('bell'));later(4,()=>play('bell'));later(4.8,()=>play('bell'));},
 draw(A){const s=A.e('sewbox'),b=A.e('bell'),r=A.e('ribbon'),a=A.e('mi'),f=A.f;
  A.sc('jb','jarb',710,430,.72,{swing:9,fx:['rattle'],say:'鈕扣罐沙沙響。'});
  const cx=990+(tapped('cl',2)?Math.sin((now-fix.cl)/2*Math.PI)*60:Math.sin(A.t*.25)*10);A.clip(c_=>c_.rect(900,300,200,170),()=>A.put('cloud',cx,370,.8));A.hit('cl',900,300,200,170,['puff'],'天窗外的雲飄過去。');
  A.seek();
  const qb=A.q('bell'),qr=A.q('ribbon');qb.after=qr.after=null;
  A.item('sewbox',{id:m(s,.3,1.9)?'sewbox.a':0,dy:-hopA(s,.2,.6,1,14)});
  if(f>=2.5&&A.on('bell')){const sw=f<5.6?Math.sin((f-2.5)*7)*(1-ss(4.6,5.6,f)):0,img=sw>.3||(b>=0&&tog(b,8))?'bellbow.a':'bellbow';A.put(img,980,932-hopA(f,2.6,3.6,1,60),.86,sw*8+wig(b,.2,2.2,5,10));qb.after=()=>({img:'bellbow',x:980,y:932});}
  else A.item('bell',{id:m(b,.3,2.1)?(tog(b-.3,8)?'bell.l':'bell.r'):0});
  if(m(b,.4,2.2)){fade(A,Math.abs(Math.sin((b-.4)*Math.PI*1.7)),()=>A.put('dong',980,860,.9));}
  if(f>=.4&&A.on('ribbon')){if(f<2.5){const k=ss(.4,2.5,f);A.put(tog(f,7)?'ribbon.a':'ribbon.b',lerp(1066,980,k),lerp(1000,820,k)-Math.sin(k*Math.PI)*170,.68*(1-.25*ss(.7,1,k)),Math.sin(k*Math.PI*2)*30);}qr.after=OFF;}
  else A.item('ribbon',{id:m(r,.3,2.1)?(tog(r,8)?'ribbon.a':'ribbon.b'):0,dy:-hopA(r,.3,1.5,2,24),r:wig(r,.3,2.1,3,6)});
  const pull=f>=.6&&f<2.6;
  A.item('mi',{id:pull?(tog(f,5)?'mi.pull2':'mi.pull'):f>=2.8&&f<6?(tog(f,7)?'mi.jump':'mi.joy'):m(a,.3,2.2)?(tog(a-.3,5)?'mi.pull2':'mi.pull'):0,dy:-(f>=2.8&&f<6?hopA(f,2.8,6,5,36):0),dx:wig(a,.3,2.2,2,14)});
  if(f>=2.5&&f<4)sparks(A,f,2.5,1.4,[[890,790],[1070,780],[980,730],[900,900],[1066,904]],1);}},
// 9 誰去掛
{bg:'bg.9',FT:8,sk:SK(880,330),
 st:{collar:S('collar',1000,790,.7,seq([.3,'bell'],[1.2,'bell']),{ts:1.2}),gp:S('gp.ask',766,944,.8,seq([.3,'hey',200],[1.3,'hey',260])),mi:S('mi.scratch',1150,918,.7,seq([.3,'blip'],[1.2,'blip'])),fat:S('fat',1250,1000,.56,seq([.3,'hey',160],[1.4,'blip']),{ts:1.15})},
 fgo:()=>{play('hey',220);[2,2.6,3.2,3.8,4.4,5].forEach((t,i)=>later(t,()=>play('wood',i%2?700:560)));later(6.2,()=>play('blip'));},
 draw(A){const u=A.e('collar'),g=A.e('gp'),a=A.e('mi'),c=A.e('fat'),f=A.f;
  A.sc('mn','moon',770,330,1,{swing:18,fx:['note',660],say:'月亮彎彎看著大家。'});
  A.sc('cd',tapped('cd',1.4)||tog(A.t,5)?'candle.a':'candle',1270,610,1,{hop:8,fx:['blip'],say:'小蠟燭晃一晃。'});
  // 桌子（背景的一部分，不是貼紙）
  A.put('table',1000,930,.95);
  A.seek();
  A.item('collar',{id:m(u,.3,2)?(tog(u-.3,8)?'collar.l':'collar.r'):0,dy:-hopA(u,.2,1.4,3,16)});
  const q=f>=.3&&f<6.6,turn=q?Math.floor((f-1.2)/.8)%2:0;
  A.item('gp',{id:q?(f<2?(tog(f,5)?'gp.ask':'gp.ask2'):f<5.2?(turn?'gp.peek':'gp'):'gp.ask'):m(g,.3,2.2)?(tog(g-.3,5)?'gp.ask2':'gp.ask'):0});
  A.item('mi',{id:q&&f>1.6?(turn?'mi.peek':'mi.scratch2'):m(a,.3,2.2)?(tog(a-.3,4)?'mi.scratch2':'mi.scratch'):0});
  A.item('fat',{id:q&&f>1.6?(turn?'fat.look2':'fat.look'):m(c,.3,2.2)?(tog(c-.3,4)?'fat.look2':'fat.look'):0});
  if(q&&f>2)floatUp(A,f,2,4,'ques',1000,560,1,40);
  if(f>=0)dim(A,hump(1.8,3,5,6.4,f)*.3);}},
// 10 我不行啦
{bg:'bg.10',FT:7.8,sk:SK(700,654),
 st:{fat:S('fat.no',746,932,.7,seq([.3,'puff'],[1,'puff'],[1.7,'puff'])),baby:S('baby.tip',882,982,.62,seq([.3,'hop'],[1.2,'squeak'])),mama:S('mama.pot',1096,920,.72,seq([.3,'gulu',3],[1.3,'gulu',3])),mi:S('mi.foot',1230,978,.66,seq([.3,'hey',600],[.8,'hop'],[1.3,'hop']))},
 fgo:()=>{[.4,1.2,2,2.8].forEach((t,i)=>later(t,()=>play('wood',300-i*40)));later(3.4,()=>play('bell'));later(4.6,()=>play('dip'));},
 draw(A){const a=A.e('fat'),b=A.e('baby'),c=A.e('mama'),d=A.e('mi'),f=A.f;
  A.sc('co','coat',720,300,1,{swing:14,fx:['page'],say:'小外套晃一晃。'});
  A.hit('dr',922,500,156,224,['wood',200],'叩叩叩，有人在家嗎？');if(tapped('dr',1.2))fade(A,Math.sin((now-fix.dr)/1.2*Math.PI),()=>A.put('dong',1000,590,.8));
  A.seek();
  // 大家一步一步往後退，項圈孤單單留在中間
  const steps=f>=.3?Math.min(1,Math.floor((f-.3)/.8+1)/4)*(1-ss(5.4,6.6,f)):0,back=steps>0,bob=back&&f<3.4?Math.abs(Math.sin((f-.3)/.8*Math.PI))*10:0;
  A.put(f>=3.4&&f<5?(tog(f,8)?'collar.l':'collar.r'):'collar',990,1000,.56);
  A.item('fat',{id:m(a,.3,2.2)?(tog(a-.3,7)?'fat.tummy':'fat.no'):back?'fat.no':0,dx:-steps*14,dy:-steps*34-bob,k:1-steps*.08});
  if(m(a,.5,2.2))floatUp(A,(a-.5)%.8,0,.8,'drop',800,760,.8,30);
  A.item('baby',{id:m(b,.3,2.3)?(tog(b-.3,6)?'baby.tip2':'baby.tip'):back?'baby.shy':0,dx:-steps*30,dy:-steps*46-bob-hopA(b,.3,2.3,3,30),k:1-steps*.08});
  A.item('mama',{id:m(c,.3,2.3)?(tog(c-.3,6)?'mama.pot2':'mama.pot'):back?'mama.pot2':0,dx:steps*28,dy:-steps*34-bob,k:1-steps*.08});
  if(m(c,.3,2.4)){floatUp(A,c,.3,1.2,'steam',1080,800,.8,60);floatUp(A,c,.9,1.2,'steam',1125,800,.8,60);}
  A.item('mi',{id:m(d,.3,2.3)?(hopA(d,.3,2.3,4,1)>.5?'mi.foot2':'mi.foot'):back?'mi.foot':0,dx:steps*16,dy:-steps*38-bob-hopA(d,.3,2.3,4,30),k:1-steps*.08});
  if(f>=3.6&&f<5.4)fade(A,hump(3.6,4,4.9,5.4,f),()=>A.put('ques',990,790,1));}},
// 11 偷看貓咪
{bg:'bg.11',FT:8,sk:SK(1320,374,.45),
 st:{cat:S('cat.sleep',1150,902,.82,seq([.3,'puff'],[1.4,'puff']),{ts:1}),mi:S('mi.peek',742,724,.54,seq([.3,'squeak'],[1.6,'blip']),{ts:1.1}),gp:S('gp.peek',856,724,.54,seq([.3,'blip'],[.8,'blip']),{ts:1.1}),collar:S('collar',900,990,.62,seq([.3,'bell']),{ts:1.2})},
 fgo:()=>{play('puff');later(1.4,()=>play('heave'));later(2.2,()=>{play('hey',180);});later(2.6,()=>{play('squeak');play('bell');});later(5,()=>play('puff'));later(6.2,()=>play('squeak'));},
 draw(A){const c=A.e('cat'),a=A.e('mi'),g=A.e('gp'),u=A.e('collar'),f=A.f;
  A.sc('fr',tog(A.t,6)?'fire.a':'fire.b',1250,682,tapped('fr',1.4)?1.25:.9,{hop:0,fx:['puff'],say:'爐火劈啪響。'});
  A.sc('mn','moon',900,170,.8,{swing:20,fx:['note',660],say:'月亮晚安。'});
  A.seek();
  const yawn=f>=1.6&&f<3.8,hide=f>=0?hump(2.4,3,5.6,6.4,f):0;
  A.item('cat',{id:yawn?'cat.yawn':f>=1&&f<1.6?'cat.wake':f>=3.8&&f<4.6?'cat.wake':c>=0?(m(c,.3,2.3)&&tog(c-.3,4)?'cat.sleep2':0):f>=0&&tog(f,2.4)?'cat.sleep2':0});
  if(m(c,.2,2.5))floatUp(A,c,.2,2.2,'zz',1120,660,.9,40);else if(f>=5&&f<8)floatUp(A,f,5,2.8,'zz',1120,660,.9,40);else if(f<0&&A.on('cat'))floatUp(A,(A.t%3.4),.2,3,'zz',1120,660,.8,40);
  [['mi',742,a],['gp',856,g]].forEach(([id,x,e],i)=>{const s=A.q(id);const out=e>0&&e<2.2?Math.sin(e/2.2*Math.PI*2):0;
   const img=id==='mi'?(hide>.2?'mi.peek2':m(e,.3,1.8)?'mi.peek2':0):(hide>.2?'gp.glass':m(e,.3,.6)||m(e,.9,1.2)?'gp.blink':0);
   if(!s.on){A.item(id);return;}A.clip(arch(792,726,1.35),()=>A.item(id,{id:img,k:1-hide*.2,dy:-hide*24,dx:out*22+(i?1:-1)*0-hide*(i?8:-8)}));});
  if(hide>.1&&f<4.6){floatUp(A,f,2.6,1.4,'drop',720,500,.8,-30);floatUp(A,f,2.9,1.4,'drop',880,490,.8,-30);}
  A.item('collar',{id:f>=2.6&&f<4.4?(tog(f,10)?'collar.l':'collar.r'):m(u,.3,1.8)?(tog(u-.3,8)?'collar.l':'collar.r'):0,dy:-(f>=2.6&&f<3.4?hopA(f,2.6,3.4,1,46):hopA(u,.2,1,2,20))});
  if(m(u,.3,1.8)||f>=2.6&&f<3.8)fade(A,.9,()=>A.put('dong',900,940,.8));}},
// 12 說很容易
{bg:'bg.12',FT:8,sk:SK(1240,388,.45),
 st:{bellw:S('bellw',1000,668,.78,seq([.3,'bell'],[1.2,'bell']),{ts:1}),gp:S('gp',760,934,.76,seq([.3,'hey',200],[1.5,'laugh'])),mi:S('mi',1232,884,.66,seq([.3,'hey',520],[1,'hey',620])),cheese:S('cheese',966,882,.54,seq([.3,'wood',300],[1,'yum']),{ts:1.4}),baby:S('bed',1176,1002,.6,seq([.3,'dip'],[1.5,'puff']),{ts:1})},
 fgo:()=>{play('bell');later(1.6,()=>play('note',523));later(2.4,()=>play('note',440));later(3.2,()=>play('note',392));later(4.6,()=>play('bell'));later(6,()=>play('note',330));},
 draw(A){const b=A.e('bellw'),g=A.e('gp'),a=A.e('mi'),c=A.e('cheese'),d=A.e('baby'),f=A.f;
  A.sc('la',tapped('la',1.4)?'lamp.a':'lamp',660,590,1,{swing:8,fx:['blip'],say:'小油燈亮一亮。'});
  A.sc('ph','photo',800,460,1,{swing:14,fx:['wood',420],say:'相框晃一晃。'});
  A.put('rtable',966,950,1);
  A.seek();
  const warm=f>=0?hump(.6,1.8,5.6,7,f):0;
  A.item('bellw',{id:m(b,.3,2.2)?(tog(b-.3,7)?'bellw.l':'bellw.r'):f>=.4&&f<2.4?(tog(f,5)?'bellw.l':'bellw.r'):f>=4.6&&f<6?(tog(f,5)?'bellw.l':'bellw.r'):0});
  A.item('gp',{id:f>=1.4&&f<3.6?(tog(f,4)?'gp.beard':'gp.beard2'):f>=3.6&&f<6?'gp.smile':m(g,.3,1.6)?(tog(g-.3,5)?'gp.beard':'gp.beard2'):m(g,1.6,2.4)?'gp.smile':0});
  A.item('mi',{id:f>=2&&f<6?(f%1.2<.6?'mi.nod':'mi'):m(a,.3,2)?(a%.7<.35?'mi.nod':'mi'):0});
  A.item('cheese',{id:m(c,.3,2.3)?'cheese.cut':0,dy:-hopA(c,.3,.8,1,26)});
  if(m(c,.5,2))floatUp(A,c,.5,1.5,'heart',966,780,.7,80);
  A.item('baby',{id:m(d,.3,2.2)?'bed.a':f>=2.6&&tog(f,2.2)&&f<6.6?'bed.a':0,r:wig(d,.3,1.4,2,3)});
  if(m(d,.4,2.4))floatUp(A,d,.4,2,'zz',1090,890,.7,50);else if(f>=3&&f<6.6)floatUp(A,(f-3)%1.8,0,1.8,'zz',1090,890,.7,50);
  if(f>=1&&f<6)notes(A,f,1,4.6,1000,400,3,.8);
  if(warm>0)fade(A,warm*.9,()=>{A.put('lamp.a',660,590,1);});dim(A,warm*.14,'#ff9a3c');
  if(f>=4&&f<7)sparks(A,(f-4)%1.5,0,1.5,[[900,480],[1100,500],[1000,420]],.8);}},
]});}

START();
