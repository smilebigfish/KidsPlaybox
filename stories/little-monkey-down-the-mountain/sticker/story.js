// 《小猴子下山》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 monkeys.js、things.js、food.js、critters.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子（結尾留下的改變除外，重貼才還原）
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const confetti=(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],red=['#fffaf0','#c8502e'];
const run=(f,a,b,c,d)=>f>0?hump(a,b,c,d,f):0;
// 背景裡點了會動的東西
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const cloud=(A,n,x,y,s=.8)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const bfly=(A,n,x,y,s=.6)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*16,y+Math.sin(A.t*1.9+x)*12,s,{id2:'bfly.b',hop:50,fx:['note']});
const frog=(A,n,x,y,s=.6)=>A.sc(n,'frog',x,y,s,{id2:'frog.p',hop:34,fx:['quack']});
// 點了冒出小花、光點的地方
const spot=(A,n,x,y,w,h,fx='wood')=>{const k=(now-(fix[n]??-9))/.9;A.hit(n,x-w/2,y-h/2,w,h,fx);if(k<1)for(let i=0;i<5;i++){const g=i*1.256-1.57;fade(A,Math.sin(k*Math.PI),()=>A.put('spark',x+Math.cos(g)*(20+k*50),y+Math.sin(g)*(14+k*40),.4+k*.5,k*120));}};
const MU=(x,y,s=.6)=>({img:'mush',hap:'mush.w',x,y,s});
const AT=(x,y,s,o={})=>({x,y,s,...o});
const S_=(img,x,y,s,go,o={})=>({img,x,y,s,T:2.4,go,...o});
BOOK({side:'#4a8a5a',tray:'#a8d8bc',pages:[
// 1 下山去囉
{bg:'bg.1',FT:6,sk:MU(1110,1004,.55),
 st:{mama:S_('mm.wave',778,938,.8,()=>{later_(.3,'hey',300);}),
  monkey:S_('m.walk',982,994,.82,()=>{lst([.2,.7],'hop');later_(1.1,'hey',560);}),
  bird:S_('sp',1228,592,.82,()=>{lst([.2,1.1],'tweet');},{ts:1.2}),
  sun:S_('sun',1232,204,.95,()=>{later_(.2,'bell');},{ts:.85,T:2.6})},
 fgo:()=>{later_(.4,'hey',560);lst([1,1.5,2,2.5,3,3.5],'hop');later_(1.6,'tweet');later_(4.2,'hey',300);later_(5,'win');},
 draw(A){const ma=A.e('mama'),mk=A.e('monkey'),b=A.e('bird'),su=A.e('sun'),f=A.f;
  cloud(A,'c2',1196,432,.55);bfly(A,'bf',1090,640,.5);spot(A,'fl',1000,668,110,60,'note');A.seek();
  if(A.on('sun'))A.put('sunr',1232,204,.95,su>=0?ss(.1,2.3,su)*360:f>0?ss(.3,4,f)*360:0);
  A.item('sun',{id:m(su,.2,2.2)||m(f,.3,5)?'sun.o':0});
  A.item('mama',{id:m(ma,.2,1.9)?alt(ma,2.4,'mm.wave2','mm.wave'):m(f,.4,4.8)?alt(f,2,'mm.wave2','mm.wave'):0});
  // 小猴子沿著小路蹦過去再蹦回來
  const go=f>0?ss(.6,2.6,f)-ss(3.4,5.2,f):0;
  A.item('monkey',{id:m(mk,.2,1.9)?alt(mk,3,'m.wave2','m.jump'):f>0&&f<3?alt(f,3,'m.jump','m.wave'):m(f,3,5.2)?alt(f,2,'m.walk','m.walk2'):f>=5.2?'m.wave':0,dx:go*170,dy:-hopA(mk,.2,1.5,2,40)-hopA(f,.6,2.6,4,46)-hopA(f,3.4,5.2,4,22)});
  A.item('bird',{id:m(b,.2,1.9)||m(f,1.2,4)?alt(b>=0?b:f,5,'sp.fly','sp'):0,dy:-hopA(b,.2,1.4,2,34)});
  word(A,'下山囉！',1010,470,hump(.8,1.1,3.4,4,f),58,...gold);}},
// 2 好多玉米
{bg:'bg.2',FT:6,sk:MU(1076,1004,.55),
 st:{corn:S_('corn.plant',782,980,.84,()=>{lst([.3,.8],'wood',300);}),
  monkey:S_('m.std',968,998,.8,()=>{later_(.3,'hey',540);}),
  scare:S_('sc',1158,972,.82,()=>{later_(.4,'creak');}),
  bird:S_('sp',1296,718,.7,()=>{lst([.2,1.2],'tweet');},{ts:1.35})},
 fgo:()=>{later_(.5,'rattle');later_(1.4,'hey',560);lst([2,2.5,3],'hop');later_(3.4,'rattle');later_(5,'win');},
 draw(A){const c=A.e('corn'),mk=A.e('monkey'),sc=A.e('scare'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',730,180,.7);cloud(A,'c2',1270,250,.65);bfly(A,'bf',990,380,.55);spot(A,'mill',760,420,150,130,'creak');A.seek();
  A.item('corn',{r:wig(c,.1,2,4,9)+wig(f,.3,4.6,4,7)});
  A.item('scare',{id:m(sc,.4,1.8)||m(f,1,4.6)?'sc.w':0,r:wig(sc,.2,2,3,7)+wig(f,1,4.6,3,6)});
  A.item('monkey',{id:m(mk,.2,.9)?'m.wow':m(mk,.9,2)?'m.joy':m(f,.2,1.6)?'m.point':m(f,1.6,4)?alt(f,2.5,'m.joy','m.clap'):f>=4?'m.joy':0,dy:-hopA(mk,.9,1.9,2,34)-hopA(f,1.8,3.8,4,40)});
  A.item('bird',{id:m(b,.2,1.9)||m(f,2,3.6)?alt(b>=0?b:f,6,'sp.fly','sp'):0,dy:-hopA(b,.2,1.8,1,120)-hopA(f,2,3.6,1,90)});
  word(A,'我要一個！',990,520,hump(1.4,1.7,4.4,5,f),56,...gold);}},
// 3 扛著大玉米
{bg:'bg.3',FT:6.4,sk:MU(892,1004,.55),
 st:{monkey:S_('m.carry',1000,996,.92,()=>{lst([.3,.8,1.3],'wood',220);}),
  frog:S_('frog',742,986,.95,()=>{lst([.3,.9],'quack');},{ts:1.15}),
  butterfly:S_('bfly',1268,720,.82,()=>{lst([.3,1.1],'note',760);},{ts:1.15,T:2.8}),
  snail:S_('snail',1262,934,.72,()=>{later_(.4,'blip');},{ts:1.25})},
 fgo:()=>{lst([.6,1.2,1.8,2.4,3,3.6,4.2],'wood',220);later_(2,'quack');later_(3.2,'tweet');later_(5.6,'win');},
 draw(A){const mk=A.e('monkey'),fr=A.e('frog'),bu=A.e('butterfly'),sn=A.e('snail'),f=A.f;
  cloud(A,'c1',730,200,.75);cloud(A,'c2',1160,150,.6);bird(A,'b1',756,700,.42);spot(A,'tree',1250,522,200,110,'rattle');A.seek();
  const walk=m(mk,.1,2)||m(f,.3,5),wt=mk>=0?mk:f,go=f>0?Math.sin(clamp((f-.3)/4.7)*Math.PI*2)*70:0;
  A.item('monkey',{id:walk?alt(wt,2.6,'m.carry2','m.carry'):0,dx:go+(mk>=0?Math.sin(mk/2.4*Math.PI*2)*30*hump(0,.2,2.1,2.4,mk):0),dy:walk?-Math.abs(Math.sin(wt*8.2))*12*hump(.1,.4,f>0?4.6:1.6,f>0?5:2,wt):0});
  A.item('frog',{id:m(fr,.2,1.9)||m(f,1.8,3.2)?'frog.p':0,dy:-hopA(fr,.3,1.5,2,30)});
  const t=bu>=0?ss(0,2.6,bu):f>0?clamp((f-.6)/4):0,an=t*Math.PI*2;
  A.item('butterfly',{id:(m(bu,.15,2.45)||m(f,.6,4.6))&&Math.floor(A.t*8)%2?'bfly.b':0,dx:-Math.sin(an)*90,dy:-(1-Math.cos(an))*70});
  A.item('snail',{id:m(sn,.2,2)||m(f,1.4,5)?'snail.l':0});
  word(A,'嘿唷！嘿唷！',960,420,hump(.8,1.1,4.2,4.8,f),56,...gold);}},
// 4 紅紅的桃子
{bg:'bg.4',FT:6.2,sk:MU(1086,1004,.55),
 st:{branch:S_('branch',1004,322,1.12,()=>{lst([.3,.9],'rattle');},{ts:.9}),
  monkey:S_('m.carryUp',884,996,.86,()=>{later_(.3,'hey',420);later_(1.2,'yum');}),
  bee:S_('bee',1234,520,.9,()=>{lst([.2,.9,1.6],'note',880);},{ts:1.2}),
  squirrel:S_('sq',1252,940,.74,()=>{lst([.3,.9],'squeak');})},
 fgo:()=>{later_(.4,'rattle');later_(1.6,'rattle');later_(2.4,'yum');later_(3.4,'bell');later_(5.4,'win');},
 draw(A){const br=A.e('branch'),mk=A.e('monkey'),be=A.e('bee'),sq=A.e('squirrel'),f=A.f;
  bfly(A,'bf',1080,640,.55);spot(A,'crown',800,96,200,100,'rattle');A.seek();
  A.put('stump',1252,998,.9);
  A.item('branch',{r:wig(br,.1,2.2,3,8)+wig(f,.3,3.6,3.2,7)});
  A.item('monkey',{id:m(mk,.2,1.9)?alt(mk,2.2,'m.carryUp2','m.carryUp'):m(f,.4,4.6)?alt(f,2,'m.carryUp2','m.carryUp'):f>=4.6?'m.carryUp2':0,dy:-hopA(f,2.4,3.6,2,30)});
  const t=be>=0?ss(0,2.2,be):f>0?clamp((f-.5)/3.5):0,an=t*Math.PI*2;
  A.item('bee',{id:(m(be,.15,2.05)||m(f,.5,4))&&Math.floor(A.t*14)%2?'bee.b':0,dx:-Math.sin(an)*110,dy:-(1-Math.cos(an))*55});
  A.item('squirrel',{id:m(sq,.2,1.9)?alt(sq,3,'sq.tail','sq'):m(f,1,4.6)?alt(f,2,'sq.tail','sq'):0});
  word(A,'好大的桃子！',1010,590,hump(2,2.3,4.8,5.4,f),56,...red);}},
// 5 桃子更好
{bg:'bg.5',FT:6.2,sk:MU(876,1004,.55),
 st:{cob:S_('corn.lie',752,976,.86,()=>{later_(.3,'wood',160);later_(.8,'wood',200);}),
  monkey:S_('m.peach',986,996,.9,()=>{lst([.3,.8],'hey',600);}),
  peach:S_('peach.big',1170,994,.82,()=>{lst([.3,.8],'hop');},{ts:1.15}),
  squirrel:S_('sq',1262,858,.68,()=>{later_(.2,'squeak');later_(.7,'hop');},{ts:1.15})},
 fgo:()=>{later_(.4,'yum');lst([1.2,1.8,2.4],'hop');later_(2,'laugh');later_(5.2,'win');},
 draw(A){const co=A.e('cob'),mk=A.e('monkey'),pe=A.e('peach'),sq=A.e('squirrel'),f=A.f;
  cloud(A,'c1',730,230,.7);cloud(A,'c2',1270,330,.6);bfly(A,'bf',820,520,.6);bird(A,'b1',1130,688,.42);A.seek();
  A.put('stump',1264,908,.82);
  A.item('cob',{r:co>=0?Math.sin(clamp(co/1.6)*Math.PI*3)*16*(1-clamp(co/1.6)):0,dy:-hopA(co,.1,.9,2,22)});
  A.item('monkey',{id:m(mk,.2,1.9)?alt(mk,2.4,'m.peach2','m.peach'):m(f,.3,4.6)?alt(f,2,'m.peach2','m.peach'):f>=4.6?'m.peach2':0,r:wig(mk,.2,2,4,7)+wig(f,.8,4.2,6,5)});
  A.item('peach',{dy:-hopA(pe,.2,1.3,2,70)-hopA(f,1.2,3,3,50)});
  A.item('squirrel',{id:m(sq,.1,1.9)?'sq.wow':m(f,1,4.6)?alt(f,2,'sq.tail','sq.wow'):0,dy:-hopA(sq,.5,1.4,1,60)});
  if(f>=1)hearts(A,986,700,f,1,4.6);
  word(A,'桃子更好！',990,480,hump(.6,.9,3.6,4.2,f),62,...red);word(A,'玉米不要了',830,780,hump(4,4.3,5.6,6.1,f),44,...gold);}},
// 6 圓圓的西瓜
{bg:'bg.6',FT:6.2,sk:MU(912,1004,.55),
 st:{melonv:S_('melonv',1058,978,.84,()=>{lst([.3,.9,1.5],'wood',150);}),
  monkey:S_('m.peachWow',798,996,.82,()=>{later_(.3,'hey',620);}),
  hedgehog:S_('hg',1282,994,.66,()=>{lst([.4,.8,1.2],'blip');},{ts:1.2}),
  butterfly:S_('bfly',1262,566,.78,()=>{lst([.3,1.1],'note',760);},{ts:1.2,T:2.8})},
 fgo:()=>{later_(.5,'wood',130);later_(1.4,'hey',620);lst([2,2.6,3.2],'hop');later_(3,'laugh');later_(5.2,'win');},
 draw(A){const me=A.e('melonv'),mk=A.e('monkey'),hg=A.e('hedgehog'),bu=A.e('butterfly'),f=A.f;
  cloud(A,'c1',720,190,.75);cloud(A,'c2',1110,330,.55);bird(A,'b1',1000,560,.4);spot(A,'vine',712,650,150,60,'rattle');A.seek();
  const roll=(t,a,b)=>m(t,a,b)?Math.sin((t-a)/(b-a)*Math.PI*4)*hump(a,a+.2,b-.4,b,t):0,rv=roll(me,.2,2.2)+roll(f,.4,4);
  A.item('melonv',{dx:rv*16,r:rv*4});
  A.item('monkey',{id:m(mk,.2,1.9)?alt(mk,1.5,'m.peach2','m.peachWow'):m(f,.4,4.6)?alt(f,2,'m.peach2','m.peachWow'):f>=4.6?'m.peach2':0,dy:-hopA(mk,.2,1,1,30)-hopA(f,2,3.8,3,42)});
  A.item('hedgehog',{id:m(hg,.2,2)?alt(hg,4,'hg.sniff','hg'):m(f,.6,4.6)?alt(f,3,'hg.sniff','hg'):0});
  const t=bu>=0?ss(0,2.6,bu):f>0?clamp((f-.6)/4):0,an=t*Math.PI*2;
  A.item('butterfly',{id:(m(bu,.15,2.45)||m(f,.6,4.6))&&Math.floor(A.t*8)%2?'bfly.b':0,dx:-Math.sin(an)*110,dy:(1-Math.cos(an))*40});
  word(A,'好大的西瓜！',990,470,hump(1.2,1.5,4.4,5,f),58,...gold);}},
// 7 抱起大西瓜
{bg:'bg.7',FT:6.4,sk:MU(884,1004,.55),
 st:{monkey:S_('m.melon',1006,996,.94,()=>{lst([.3,.9],'heave');}),
  peaches:S_('peaches.lie',756,978,.86,()=>{lst([.3,.6,.9],'wood',260);}),
  frog:S_('frog',1272,982,.92,()=>{later_(.2,'hop');later_(.7,'quack');},{ts:1.15}),
  sun:S_('sun',1236,196,.9,()=>{later_(.2,'bell');},{ts:.9,T:2.6})},
 fgo:()=>{lst([.6,1.5,2.4,3.3,4.2],'heave');later_(2,'quack');later_(5.6,'win');},
 draw(A){const mk=A.e('monkey'),pe=A.e('peaches'),fr=A.e('frog'),su=A.e('sun'),f=A.f;
  cloud(A,'c1',730,190,.75);cloud(A,'c2',1040,300,.55);bfly(A,'bf',770,520,.6);spot(A,'well',700,700,160,150,'water');A.seek();
  if(A.on('sun'))A.put('sunr',1236,196,.9,su>=0?ss(.1,2.3,su)*360:f>0?ss(.3,4,f)*360:0);
  A.item('sun',{id:m(su,.2,2.2)||m(f,.3,5)?'sun.o':0});
  A.item('peaches',{dx:pe>=0?Math.sin(clamp(pe/2)*Math.PI*2)*22:0,r:pe>=0?Math.sin(clamp(pe/2)*Math.PI*2)*7:0});
  const walk=m(mk,.1,2.1)||m(f,.3,5.2),wt=mk>=0?mk:f,go=f>0?Math.sin(clamp((f-.3)/4.9)*Math.PI*2)*56:0;
  A.item('monkey',{id:walk?alt(wt,2,'m.melon2','m.melon'):0,dx:go,r:walk?Math.sin(wt*5)*5*hump(.1,.4,f>0?4.8:1.7,f>0?5.2:2.1,wt):0});
  A.item('frog',{id:m(fr,.2,1.9)||m(f,1.8,3.4)?'frog.p':0,dy:-hopA(fr,.2,1.2,1,80)-hopA(f,1.8,3,2,40)});
  word(A,'嘿唷！好重！',990,470,hump(.8,1.1,4.6,5.2,f),58,...red);}},
// 8 跳出小兔子
{bg:'bg.8',FT:6.4,sk:MU(948,1004,.55),
 st:{monkey:S_('m.melon',806,996,.86,()=>{later_(.4,'hey',460);}),
  bush:S_('bush',1216,968,.82,()=>{lst([.2,.6,1],'rattle');}),
  rabbit:S_('rb.hop',1068,988,.8,()=>{lst([.2,.9],'hop');}),
  bird:S_('sp',736,526,.76,()=>{lst([.2,1.1],'tweet');},{ts:1.3})},
 fgo:()=>{later_(.4,'rattle');lst([1.2,1.9,2.6,3.3],'hop');later_(2.2,'hey',600);later_(4,'laugh');later_(5.6,'win');},
 draw(A){const mk=A.e('monkey'),bu=A.e('bush'),ra=A.e('rabbit'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',840,200,.7);cloud(A,'c2',1240,240,.65);bfly(A,'bf',960,420,.55);spot(A,'mill',990,500,150,130,'creak');A.seek();
  A.item('bush',{id:m(bu,.2,1.8)&&Math.floor(bu*7)%2||m(f,.2,1.4)&&Math.floor(f*7)%2?'bush.b':0,r:wig(bu,.2,1.8,2,14)+wig(f,.2,1.4,2,14)});
  const hopx=f>0?Math.sin(clamp((f-1)/3)*Math.PI*2)*66:0;
  A.item('rabbit',{id:m(ra,.2,1.9)?alt(ra,2.6,'rb.hop2','rb.hop'):m(f,1,4)?alt(f,2.6,'rb.hop2','rb.hop'):0,dx:hopx,dy:-hopA(ra,.2,1.7,2,90)-hopA(f,1,4,4,100)});
  A.item('monkey',{id:m(mk,.2,1.9)?'m.melonLook':m(f,.8,3)?'m.melonLook':f>=3?'m.melonWow':0});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'sp.fly','sp'):0,dy:-hopA(b,.2,1.4,2,30)});
  word(A,'小兔子！',1080,620,hump(1.8,2.1,4.6,5.2,f),60,...red);}},
// 9 追小兔子
{bg:'bg.9',FT:6.4,sk:MU(1090,1004,.55),
 st:{monkey:S_('m.run',914,996,.88,()=>{lst([.3,.6,.9,1.2],'wood',300);}),
  rabbit:S_('rb.go',1234,944,.72,()=>{lst([.2,.9],'hop');}),
  melon:S_('melon.one',722,994,.6,()=>{later_(.3,'wood',140);},{ts:1.2}),
  butterfly:S_('bfly',1056,548,.8,()=>{lst([.3,1.1],'note',760);},{ts:1.2,T:2.8})},
 fgo:()=>{lst([.6,1,1.4,1.8,2.2],'hop');lst([.8,1.3,1.8,2.3],'wood',300);later_(3,'hey',600);later_(5.6,'win');},
 draw(A){const mk=A.e('monkey'),ra=A.e('rabbit'),me=A.e('melon'),bu=A.e('butterfly'),f=A.f;
  cloud(A,'c1',730,200,.75);cloud(A,'c2',1250,300,.6);frog(A,'fr',744,690,.4);spot(A,'fish',1000,664,200,60,'water');A.seek();
  // 先往前追，再跑回原地
  const go=f>0?ss(.5,2.6,f)-ss(3.6,5.6,f):0,run=m(mk,.1,2.1)||m(f,.4,5.6),wt=mk>=0?mk:f;
  A.item('melon',{r:me>=0?Math.sin(clamp(me/1.8)*Math.PI*3)*24*(1-clamp(me/1.8)):0});
  A.item('rabbit',{id:m(ra,.2,1.9)?alt(ra,2.6,'rb.go2','rb.go'):m(f,.4,5.4)?alt(f,2.6,'rb.go2','rb.go'):0,dx:go*46,dy:-hopA(ra,.2,1.7,2,110)-hopA(f,.5,2.6,3,120)-hopA(f,3.6,5.6,3,60)});
  A.item('monkey',{id:run?alt(wt,3.2,'m.run2','m.run'):0,dx:go*120+(mk>=0?Math.sin(clamp(mk/2.2)*Math.PI)*60:0),dy:run?-Math.abs(Math.sin(wt*10))*16*hump(.1,.4,f>0?5.2:1.7,f>0?5.6:2.1,wt):0});
  const t=bu>=0?ss(0,2.6,bu):f>0?clamp((f-.6)/4):0,an=t*Math.PI*2;
  A.item('butterfly',{id:(m(bu,.15,2.45)||m(f,.6,4.6))&&Math.floor(A.t*8)%2?'bfly.b':0,dx:Math.sin(an)*130,dy:-(1-Math.cos(an))*40});
  word(A,'等等我！',920,470,hump(.8,1.1,4,4.6,f),62,...red);}},
// 10 兔子不見了
{bg:'bg.10',FT:6.8,sk:MU(1010,1004,.55),
 st:{monkey:S_('m.look',850,994,.86,()=>{later_(.3,'hey',420);later_(1.3,'hey',500);}),
  rabbit:S_('rb.peek',1186,968,.82,()=>{lst([.3,.9],'squeak');},{ts:1.1}),
  owl:S_('owl',1132,440,.82,()=>{later_(.3,'owl');},{ts:1.05}),
  squirrel:S_('sq',706,796,.62,()=>{later_(.3,'squeak');},{ts:1.25})},
 fgo:()=>{later_(.5,'hop');later_(1.8,'hey',420);later_(3,'owl');later_(4,'hey',360);later_(5.8,'win');},
 draw(A){const mk=A.e('monkey'),ra=A.e('rabbit'),ow=A.e('owl'),sq=A.e('squirrel'),f=A.f;
  bfly(A,'bf',990,300,.55);bird(A,'b1',700,330,.45);spot(A,'leaf',900,130,200,110,'rattle');spot(A,'toad',1040,792,90,50,'blip');A.seek();
  A.put('stump',706,842,.74);A.put('hole.b',1186,992,1);
  // 兔子往洞裡一縮就看不到了（用洞口下緣裁掉）
  const down=f>0?ss(.5,1.5,f):0;
  if(A.on('rabbit'))A.clip(c=>c.rect(900,0,600,984),()=>A.item('rabbit',{id:m(ra,.2,1.9)?alt(ra,2.4,'rb.peek2','rb.peek'):0,dy:down*230-(ra>=0?Math.abs(Math.sin(ra*3.6))*26*hump(0,.3,1.7,2.1,ra):0)}));else A.item('rabbit');
  A.put('hole.f',1186,994,1);
  A.item('monkey',{id:m(mk,.2,1)?'m.lookR':m(mk,1,2)?'m.look':m(f,.3,1.6)?'m.wow':m(f,1.6,2.8)?'m.lookR':m(f,2.8,4)?'m.look':f>=4?'m.where':0});
  A.item('owl',{id:m(ow,.2,1.9)?alt(ow,2.2,'owl.w','owl.b'):m(f,2.8,5)?alt(f,2,'owl.w','owl.b'):0});
  A.item('squirrel',{id:m(sq,.2,1.9)?alt(sq,3,'sq.tail','sq'):m(f,2,5)?alt(f,2,'sq.tail','sq'):0,r:wig(sq,.2,1.8,5,9)});
  word(A,'咦？不見了！',990,620,hump(1.8,2.1,5.4,6,f),56,...gold);}},
// 11 回家的路
{bg:'bg.11',FT:6.4,sk:MU(912,1006,.52),
 st:{monkey:S_('m.sad',936,946,.82,()=>{later_(.4,'blow');}),
  pecker:S_('pecker',770,980,.8,()=>{lst([.3,.6,1.1,1.4],'tweet');}),
  hedgehog:S_('hg.eat',1272,946,.7,()=>{later_(.3,'yum');},{ts:1.1}),
  ants:S_('ants',1092,988,.84,()=>{lst([.3,.7,1.1,1.5],'blip');},{ts:1.15})},
 fgo:()=>{later_(.5,'tweet');later_(1.2,'yum');lst([2,2.4,2.8,3.2],'blip');later_(3.6,'blow');later_(5.4,'win');},
 draw(A){const mk=A.e('monkey'),pe=A.e('pecker'),hg=A.e('hedgehog'),an=A.e('ants'),f=A.f;
  cloud(A,'c1',730,230,.7);cloud(A,'c2',1270,300,.6);spot(A,'mill',720,470,140,130,'creak');spot(A,'lamp',1200,612,80,90,'bell');A.seek();
  A.item('monkey',{id:m(mk,.2,1.1)?'m.sigh':m(mk,1.1,2)?'m.scratch':m(f,.3,2)?'m.sigh':m(f,2,4)?'m.scratch':f>=4?'m.up':0});
  A.item('pecker',{id:(m(pe,.2,2)&&Math.floor(pe*4)%2===0)||(m(f,.3,5)&&Math.floor(f*3)%2===0)?'pecker.b':0});
  A.item('hedgehog',{id:m(hg,.2,2)?alt(hg,4,'hg.eat2','hg.eat'):m(f,.3,5)?alt(f,3,'hg.eat2','hg.eat'):0});
  const walk=m(an,.1,2.2)||m(f,.8,5),wt=an>=0?an:f;
  A.item('ants',{id:walk?alt(wt,5,'ants.b','ants'):0,dx:an>=0?Math.sin(clamp(an/2.3)*Math.PI*2)*26:f>0?Math.sin(clamp((f-.8)/4.2)*Math.PI*2)*40:0});
  word(A,'兩手空空',940,520,hump(2.6,2.9,5.4,6,f),54,...blue);}},
// 12 媽媽抱抱
{bg:'bg.12',FT:7,sk:MU(912,1004,.55),dark:true,
 st:{mama:S_('mm.open',800,984,.92,()=>{later_(.3,'hey',300);}),
  monkey:S_('m.std',1078,996,.82,()=>{later_(.3,'hey',540);}),
  moon:S_('moon',1228,196,.9,()=>{later_(.2,'bell');}),
  lamp:S_('lantern',1204,584,1,()=>{lst([.3,.9],'dong');},{ts:1.15})},
 fgo:()=>{later_(.3,'hey',300);lst([1,1.4,1.8],'hop');later_(2.5,'bell');later_(2.8,'bell');later_(5.8,'win');},
 draw(A){const ma=A.e('mama'),mk=A.e('monkey'),mo=A.e('moon'),la=A.e('lamp'),f=A.f;
  cloud(A,'c1',1150,372,.55);spot(A,'win',735,625,80,80,'bell');spot(A,'star',1000,120,220,120,'note');spot(A,'fire',1240,690,100,80,'blip');A.seek();
  A.item('moon',{r:wig(mo,.1,2.1,10,5)+wig(f,2.6,5.6,7,4)});
  A.item('lamp',{id:(m(la,.2,2)&&Math.floor(la*3)%2===0)||f>=2.6?'lantern.on':0,r:wig(la,.1,2.2,9,5)});
  const hug=f>=2.3;
  if(!hug){A.item('mama',{id:m(ma,.2,1.9)?alt(ma,2,'mm.nod','mm.std'):0});
   A.item('monkey',{id:m(mk,.2,1.9)?alt(mk,2,'m.up','m.std'):m(f,.6,2.3)?alt(f,3,'m.walk','m.walk2'):0,dx:f>0?-ss(.7,2.3,f)*190:0,dy:-hopA(mk,.3,1.3,2,26)-hopA(f,.8,2.3,3,36)});}
  else{A.item('mama',{id:f<5.4&&Math.floor(f*1.4)%2?'mm.hug2':'mm.hug',dx:34});}
  if(f>=2.4)hearts(A,830,640,f,2.4,5.6);
  word(A,'抱抱！',980,470,hump(2.6,2.9,4.6,5.2,f),66,...red);word(A,'下次拿好一樣！',1000,480,hump(5,5.3,6.5,7,f),48,...gold);}}
]});}

START();
