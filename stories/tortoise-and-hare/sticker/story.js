// 《龜兔賽跑》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#f0c566'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
// 腳邊揚起的灰塵
const dust=(A,x,y,t,a,b,s=1)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*2.2+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('dust',x-k*66*s-i*10,y-k*20,s*(.5+k*.7)));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<2;i++){const k=((t-a)*.9+i*.5)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+Math.sin(k*5+i)*16+i*26,y-k*90,.9));}};
const hearts=(A,x,y,f,a,b)=>{if(!m(f,a,b))return;for(let i=0;i<3;i++){const k=((f-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,f),()=>A.put('heart',x+(i-1)*56+Math.sin(k*6+i)*12,y-k*120,.7));}};
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*26,y,s,{hop:22,fx:['puff']});
const bfly=(A,x,y)=>A.sc('bf','bfly.a',x+Math.sin(A.t*.7)*26,y+Math.sin(A.t*1.6)*16,.8,{id2:'bfly.b',hop:44,fx:['note',880]});
const M={img:'hog.a',hap:'hog.h'};
// 小烏龜走路：兩張腳的位置輪流換
const step=(t,a='t.run',b='t.run2')=>alt(t,6,a,b);
BOOK({side:'#ead7b6',tray:'#a9cbe0',pages:[
// 1 兔子跑好快
{bg:'bg.1',FT:4.6,sk:{...M,x:690,y:978,s:.8},
 st:{hare:{img:'h.stand',x:868,y:938,s:.64,T:2.4,go:()=>[.3,.55,.8,1.05,1.3,1.55].forEach(t=>later(t,()=>play('wood',420)))},pinwheel:{img:'pin.a',x:1062,y:718,s:.76,ts:1.45,T:2.4,go:()=>{later(.2,()=>play('blow'));}},dande:{img:'dan.a',x:1190,y:978,s:.82,T:2.8,go:()=>{later(.2,()=>play('puff'));}},squirrel:{img:'sq.a',x:1262,y:796,s:.66,T:2.4,go:()=>{play('squeak');later(1,()=>play('hop'));}}},
 fgo:()=>{[.4,.9,1.4,2.3,2.8,3.3].forEach(t=>later(t,()=>play('hop')));later(.5,()=>play('blow'));later(3.9,()=>play('win'));},
 draw(A){const h=A.e('hare'),w=A.e('pinwheel'),d=A.e('dande'),q=A.e('squirrel'),f=A.f;cloud(A,'c1',800,250,.62);cloud(A,'c2',1080,150,.5);
  bfly(A,1000,480);if(!thumb)A.hit('burrow',664,690,118,120,['wood',260],'這是兔子的家。');A.seek();
  A.item('squirrel',{id:m(q,.2,1.9)||m(f,.3,3.6)?'sq.wow':0,dy:-hopA(q,.9,1.6,1,34),r:wig(q,.2,1.9,6,14)});
  const spin=m(w,.2,2.1)||m(f,.5,3.9);A.item('pinwheel',{id:spin?alt(f>0?f:w,11,'pin.b','pin.a'):0});
  const dx=f<2?250*ss(.3,1.9,f):250*(1-ss(2.2,3.8,f)),run=m(f,.3,3.8),on=A.on('hare');
  dust(A,830+(f>0?dx:0),930,f>0?f:h,.3,f>0?3.6:1.9,.9);
  A.item('hare',{id:m(h,.25,1.9)?alt(h,7,'h.go','h.go2'):run?alt(f,7,'h.go','h.go2'):0,dx:f>0?dx:0,dy:-hopA(h,.25,1.9,6,14)-hopA(f,.3,1.9,3,80)-hopA(f,2.2,3.8,3,80)});
  A.item('dande',{id:m(d,.25,2)||m(f,1.2,3.2)?'dan.b':0,sy:1+.08*arc(2,2.4,d)});
  if(A.on('dande'))for(const[t,a]of[[d,.25],[f,1.2]])if(m(t,a,a+2)){const k=(t-a)/2;for(let i=0;i<9;i++){const g=i/9*6.28;fade(A,1-ss(.7,1,k),()=>A.put('seed',1190+Math.cos(g)*(40+k*70)+k*40,870+Math.sin(g)*(36+k*40)-k*130+Math.sin(k*8+i)*8,1,Math.sin(k*6+i)*20));}}
  word(A,'咻！',980,640,hump(.4,.7,1.7,2,f),52,...gold);}},
// 2 慢慢的小烏龜
{bg:'bg.2',FT:4.4,endAt:2.4,sk:{...M,x:672,y:816,s:.8},
 st:{turtle:{img:'t.a',x:990,y:915,s:.8,T:2.4,go:()=>{later(.3,()=>play('pop'));later(1.7,()=>play('blip'));}},hare:{img:'h.laugh',x:750,y:905,s:.6,T:2.2,go:()=>{later(.2,()=>play('laugh'));later(1,()=>play('laugh'));}},snail:{img:'sn.a',x:1228,y:928,s:.9,ts:1.2,T:2.2,go:()=>{later(.3,()=>play('squeak'));}},frog:{img:'fr.a',x:1192,y:726,s:.68,T:2.2,go:()=>{play('hop');later(1.1,()=>play('quack'));}}},
 fgo:()=>{[.2,1,1.8].forEach(t=>later(t,()=>play('laugh')));later(2.2,()=>play('hey',260));later(3.4,()=>play('win'));},
 draw(A){const t=A.e('turtle'),h=A.e('hare'),s=A.e('snail'),g=A.e('frog'),f=A.f;cloud(A,'c1',990,250,.6);
  A.sc('w1','ripple',880,650+Math.sin(A.t)*3,1,{hop:14,fx:['water']});A.sc('w2','ripple',1080,590+Math.sin(A.t+2)*3,.8,{hop:14,fx:['water']});
  A.sc('bd','bird.a',830+Math.sin(A.t*.6)*18,400+Math.sin(A.t*1.3)*8,.8,{id2:'bird.b',hop:40,fx:['tweet']});A.seek();
  A.item('frog',{id:m(g,.25,1.1)?'fr.jump':m(g,1.1,1.8)?'fr.talk':0,dy:-hopA(g,.25,1.1,1,90)});
  A.item('turtle',{id:m(t,.3,1.8)?'t.tuck':f>=2.2?'t.lookL':0});
  A.item('hare',{id:m(h,.2,1.9)?alt(h,4,'h.laugh2','h.laugh'):m(f,.2,4)?alt(f,4,'h.laugh2','h.laugh'):0,dy:-hopA(h,.2,1.9,4,16)-hopA(f,.2,4,8,14)});
  A.item('snail',{id:m(s,.3,1.8)||m(f,1,3)?'sn.b':0,dx:0});
  word(A,'哈哈哈！',830,610,hump(.3,.6,1.8,2.1,f),42);word(A,'來比賽！',1040,720,hump(2.4,2.7,4,4.4,f),44,...gold);}},
// 3 請狐狸當裁判
{bg:'bg.3',FT:3.8,sk:{...M,x:1335,y:912,s:.8},
 st:{fox:{img:'f.stand',x:1092,y:892,s:.66,T:2.2,go:()=>{later(.35,()=>play('tweet'));later(.5,()=>play('tweet'));}},map:{img:'map',x:912,y:794,s:.74,T:3,go:()=>[.3,.6,.9,1.2,1.5,1.8].forEach((t,i)=>later(t,()=>play('note',520+i*60)))},turtle:{img:'t.a',x:764,y:952,s:.66,T:2,go:()=>[.3,1].forEach(t=>later(t,()=>play('wood',360)))},hare:{img:'h.brag',x:1250,y:960,s:.6,T:2,go:()=>{later(.3,()=>play('hey',480));}}},
 fgo:()=>{later(.3,()=>play('tweet'));later(1,()=>play('wood',360));later(1.8,()=>play('wood',420));later(2.8,()=>play('win'));},
 draw(A){const x=A.e('fox'),p=A.e('map'),t=A.e('turtle'),h=A.e('hare'),f=A.f;
  for(const[n,px,py]of[['p1',742,262],['p2',1268,250]])A.sc(n,'pcone',px,py,1.3,{swing:22,fx:['wood',560]});
  A.sc('bd','bird.a',1000+Math.sin(A.t*.6)*20,330+Math.sin(A.t*1.3)*8,.8,{id2:'bird.b',hop:40,fx:['tweet']});A.seek();
  A.item('map');if(A.on('map'))[[-80,-130],[-46,-142],[-30,-166],[0,-178],[32,-188],[58,-206]].forEach(([a,b],i)=>fade(A,Math.max(hump(.25+i*.3,.4+i*.3,2.4,2.8,p),hump(.4+i*.3,.6+i*.3,3,3.4,f)),()=>A.put('foot',912+a*.74,794+b*.74,.66,60)));
  A.item('fox',{id:m(x,.3,1.5)?'f.blow':m(f,.3,2.8)?'f.up':0,dy:-hopA(x,.3,.7,1,8)});
  A.item('turtle',{id:m(t,.3,.7)||m(t,1,1.4)||m(f,1,1.4)||m(f,1.8,2.2)?'t.nod':0});
  A.item('hare',{id:m(h,.3,1.5)?'h.chin':m(f,1.2,1.6)||m(f,2,2.4)?'h.nod':0,dy:-hopA(h,.3,.9,1,14)});
  word(A,'嗶！',1110,600,hump(.35,.55,1.3,1.6,x),46,...gold);word(A,'好！',780,790,hump(1,1.3,2.6,3,f),42);word(A,'好！',1220,720,hump(1.3,1.6,2.8,3.2,f),42);}},
// 4 一二三，跑！
{bg:'bg.4',FT:4,endAt:2.4,sk:{...M,x:1338,y:1000,s:.8},
 st:{flag:{img:'flag.a',x:1126,y:764,s:.8,T:2.2,go:()=>{later(.2,()=>play('blow'));}},hare:{img:'h.ready',x:806,y:892,s:.64,after:()=>({x:1010,y:688}),T:2,go:()=>[.3,.9].forEach(t=>later(t,()=>play('dip')))},turtle:{img:'t.ready',x:1022,y:976,s:.7,after:()=>({x:1062,y:976}),T:2.2,go:()=>{later(.3,()=>play('blow'));}},squirrel:{img:'sq.drum',x:1274,y:956,s:.66,T:2.4,go:()=>[.25,.5,.75,1,1.25,1.5].forEach((t,i)=>later(t,()=>play('wood',i%2?220:180)))}},
 fgo:()=>{later(.1,()=>play('hey',300));later(.5,()=>play('hey',360));later(.9,()=>play('hey',440));later(1.3,()=>play('bell'));later(1.6,()=>play('wood',420));later(2,()=>play('wood',420));later(3,()=>play('win'));},
 draw(A){const l=A.e('flag'),h=A.e('hare'),t=A.e('turtle'),q=A.e('squirrel'),f=A.f;cloud(A,'c1',850,200,.56);cloud(A,'c2',1190,170,.5);
  A.sc('b1','bunt',710,318,1.36,{swing:5,fx:['rattle']});A.sc('b2','bunt',1342,314,1.45,{swing:5,fx:['rattle']});A.seek();
  A.put(f<0?'f.flag':f<.3?'f.flag':f<1.3?'f.flagup':'f.flagdown',1270,770,.48);
  A.item('flag',{id:m(l,.2,1.9)||m(f,1.3,3)?alt(f>0?f:l,7,'flag.b','flag.a'):0});
  // 兔子沿著路往遠方的大樹衝出去，越跑越小
  const away=f>0?ss(1.4,2.8,f):0;A.item('hare',{id:m(f,1.3,2.8)?alt(f,7,'h.run','h.run2'):f>=2.8?(m(h,.3,.6)||m(h,.9,1.2)?'h.run2':'h.run'):m(h,.3,.6)||m(h,.9,1.2)?'h.ready2':0,dx:away*204,dy:-away*204-hopA(f,1.4,2.8,4,26),k:1-.48*away});
  const go=f>0?40*ss(1.5,2.8,f):0;A.item('turtle',{id:m(t,.3,1.6)?'t.ready2':m(f,1.5,2.8)?step(f):0,dx:go,k:1+.05*arc(.3,1.6,t)});
  A.item('squirrel',{id:m(q,.2,1.9)||m(f,0,1.3)?alt(f>0?f:q,5,'sq.drum2','sq.drum'):0});
  word(A,'一！',900,560,hump(.1,.25,.45,.55,f),66,...gold);word(A,'二！',1000,560,hump(.5,.65,.85,.95,f),66,...gold);word(A,'三！',1100,560,hump(.9,1.05,1.25,1.35,f),66,...gold);word(A,'跑！',1000,560,hump(1.3,1.5,2.6,3,f),90);}},
// 5 咻！好快
{bg:'bg.5',FT:3.8,sk:{...M,x:680,y:870,s:.8},
 st:{hare:{img:'h.run',x:1180,y:884,s:.64,after:()=>({x:1240,y:884}),T:2.2,go:()=>{play('blow');later(1.3,()=>play('wood',300));}},turtle:{img:'t.r',x:850,y:946,s:.74,after:()=>({x:894,y:946}),T:2.4,go:()=>[.3,.9,1.5].forEach(t=>later(t,()=>play('wood',240)))},sign:{img:'sign',x:976,y:768,s:.72,T:2,go:()=>{play('creak');}},butterfly:{img:'bfly.a',x:778,y:420,s:.95,ts:1.45,T:2.6,go:()=>{[.2,.8,1.4].forEach((t,i)=>later(t,()=>play('note',700+i*90)));}}},
 fgo:()=>{later(.2,()=>play('blow'));later(1,()=>play('wood',300));later(1.8,()=>play('wood',300));later(1.2,()=>play('wood',240));later(2.8,()=>play('win'));},
 draw(A){const h=A.e('hare'),t=A.e('turtle'),s=A.e('sign'),b=A.e('butterfly'),f=A.f;cloud(A,'c1',960,200,.56);cloud(A,'c2',1270,120,.46);
  A.sc('mill','sails',820,483,.8,{swing:40,fx:['creak']});A.seek();
  A.item('sign',{r:wig(s,.15,1.8,7,11)+wig(f,.2,2,5,11)});
  const k=b<0?0:ss(.2,2.3,b),g=k*6.2832;A.item('butterfly',{id:m(b,.2,2.3)?alt(b,9,'bfly.b','bfly.a'):0,dx:Math.sin(g)*70,dy:(Math.cos(g)-1)*46});
  const tx=f>0?44*ss(1,3,f):0;A.item('turtle',{id:m(t,.25,2.1)?step(t):m(f,1,3)?step(f):0,dx:tx+Math.sin(clamp((t-.25)/1.85)*Math.PI)*(t>=0?26:0)});
  const hx=f>0?30*ss(.3,1.1,f)+30*ss(1.3,2.1,f):0;dust(A,1100+hx,880,f>0?f:h,.2,f>0?2.4:1.6,1);
  A.item('hare',{id:m(h,.45,1.25)||m(f,.45,.95)||m(f,1.45,1.95)?'h.run2':0,dx:hx,dy:-arc(.2,1.5,h)*170-arc(.3,1.1,f)*110-arc(1.3,2.1,f)*110});
  word(A,'咻！',1100,590,hump(.3,.55,1.6,1.9,f),56,...gold);}},
// 6 一步又一步
{bg:'bg.6',FT:4.4,sk:{...M,x:694,y:976,s:.8},
 st:{turtle:{img:'t.r',x:970,y:924,s:.78,after:()=>({x:1042,y:924}),T:2.4,go:()=>[.3,.9,1.5].forEach(t=>later(t,()=>play('wood',240)))},flowers:{img:'flw.a',x:766,y:776,s:.92,T:2.6,go:()=>{later(.2,()=>play('blow'));later(.4,()=>play('bell'));}},berry:{img:'berry',x:1232,y:928,s:.78,T:2,go:()=>{play('hop');later(.6,()=>play('blip'));}},frog:{img:'fr.flag',x:1200,y:720,s:.66,T:2.2,go:()=>{play('hop');later(.3,()=>play('quack'));}}},
 fgo:()=>{later(.3,()=>play('hey',520));later(1.5,()=>play('wood',200));later(1.9,()=>play('wood',200));[2.4,2.8,3.2].forEach(t=>later(t,()=>play('wood',240)));later(3.6,()=>play('win'));},
 draw(A){const t=A.e('turtle'),w=A.e('flowers'),b=A.e('berry'),g=A.e('frog'),f=A.f;cloud(A,'c1',980,190,.56);cloud(A,'c2',760,330,.42);
  A.sc('m1','mush.s',752,978,1.2,{hop:30,fx:['pop']});A.sc('m2','mush.s',1318,996,1,{hop:30,fx:['pop']});bfly(A,1040,400);A.seek();
  A.item('flowers',{id:m(w,.2,2.2)?alt(w,5,'flw.b','flw.c'):0});
  if(A.on('flowers')&&m(w,.3,2.5)){const k=(w-.3)/2.2;for(let i=0;i<6;i++)fade(A,1-ss(.7,1,k),()=>A.put('petal',700+i*28+Math.sin(k*7+i)*22,690+k*(90+(i%3)*20),1,k*200+i*50));}
  A.item('frog',{id:m(g,.2,1.6)?alt(g,5,'fr.flagj','fr.flag2'):m(f,1.6,4)?alt(f,4,'fr.flag','fr.flag2'):0,dy:-hopA(g,.2,1.6,2,50)-hopA(f,2.4,4,3,30)});
  A.item('berry',{sy:1+.14*(arc(.2,.6,b)+arc(.8,1.2,b))-.08*arc(.6,.8,b),r:wig(b,.3,1.7,6,12),dy:-hopA(b,.2,1.2,2,34)});
  const tx=f>0?72*ss(2.3,3.8,f):0;A.item('turtle',{id:m(t,.25,2.1)?step(t):m(f,.3,1.5)?'t.rlook':m(f,1.5,2.3)?alt(f,4,'t.rno','t.r'):m(f,2.3,3.8)?step(f):0,dx:tx+(t>=0?Math.sin(clamp((t-.25)/1.85)*Math.PI)*26:0)});
  word(A,'加油！',1160,560,hump(.3,.55,1.6,1.9,g),44,...gold);word(A,'還是往前走！',1000,620,hump(2.5,2.8,4,4.4,f),44);}},
// 7 大樹下
{bg:'bg.7',FT:3.8,sk:{...M,x:1330,y:872,s:.8},
 st:{hare:{img:'h.look',x:878,y:920,s:.66,T:2.6,go:()=>{later(.3,()=>play('hey',520));later(1.4,()=>play('hey',420));}},bed:{img:'bed.a',x:1176,y:946,s:.9,T:2,go:()=>{play('puff');}},carrot:{img:'car.a',x:750,y:972,s:.8,ts:1.1,T:2.2,go:()=>{play('rattle');later(.8,()=>play('pop'));}},sun:{img:'sun.a',x:728,y:200,s:.66,T:2.4,go:()=>{play('bell');}}},
 fgo:()=>{later(.4,()=>play('blow'));later(1.2,()=>play('hey',260));later(3,()=>play('win'));},
 draw(A){const h=A.e('hare'),b=A.e('bed'),r=A.e('carrot'),s=A.e('sun'),f=A.f;cloud(A,'c1',950,120,.5);cloud(A,'c2',660,400,.46);
  A.sc('lv1','leaves',872,540,1.1,{swing:24,fx:['rattle']});A.sc('lv2','leaves',1330,536,1,{swing:24,fx:['rattle']});A.seek();
  A.item('sun',{id:m(s,.2,2.2)?alt(s,4,'sun.b','sun.a'):0,k:1+.1*(arc(.2,1.2,s)+arc(1.2,2.2,s))});
  A.item('bed',{id:m(b,.2,1.6)?'bed.b':0,sy:1+.12*arc(.2,.7,b)+.08*arc(1.6,1.95,b)});
  A.item('hare',{id:m(h,.3,.9)||m(h,1.4,2)?'h.look2':m(f,.4,2.8)?'h.yawn':0,sy:1+.05*arc(.4,2.8,f)});
  A.item('carrot',{id:m(r,.2,1.8)?alt(r,6,'car.b','car.c'):0});
  word(A,'哈啊～',940,540,hump(.6,.9,2.4,2.8,f),48,...gold);}},
// 8 呼嚕呼嚕
{bg:'bg.8',FT:4,sk:{...M,x:696,y:930,s:.8},
 st:{sleep:{img:'h.sleep',x:1012,y:928,s:.8,T:2.6,go:()=>{[.3,1.4].forEach(t=>later(t,()=>play('blow')));}},bubble:{img:'bub.a',x:858,y:860,s:.9,ts:1.45,T:2.6,go:()=>{later(.2,()=>play('blow'));later(1.3,()=>play('pop'));}},owl:{img:'owl.a',x:1112,y:366,s:.74,ts:1.4,T:2.4,go:()=>{later(.3,()=>play('owl'));}},sun:{img:'sun.a',x:1292,y:520,s:.56,after:()=>({x:1292,y:564}),T:2.6,go:()=>{play('note',420);later(1.3,()=>play('note',520));}}},
 fgo:()=>{later(.4,()=>play('blow'));later(1,()=>play('puff'));later(1.6,()=>play('note',420));later(2.2,()=>play('note',330));later(3.2,()=>play('win'));},
 draw(A){const h=A.e('sleep'),b=A.e('bubble'),o=A.e('owl'),s=A.e('sun'),f=A.f;
  A.sc('lv1','leaves',778,236,1.2,{swing:24,fx:['rattle']});A.sc('lv2','leaves',1268,214,1,{swing:24,fx:['rattle']});
  A.sc('fl1','flower1',792,994,1,{swing:18,fx:['note',880]});A.sc('fl2','flower1',1330,986,1,{swing:18,fx:['note',700]});A.seek();
  A.item('owl',{id:m(o,.3,.55)||m(o,.8,1.05)?'owl.b':m(o,1.2,2.1)?'owl.c':0,dy:-hopA(o,1.2,1.6,1,10)});
  const down=f>0?44*ss(.8,3,f):0;A.item('sun',{dy:down+arc(.2,2.3,s)*40,id:m(s,.2,2.3)?alt(s,3,'sun.b','sun.a'):0});
  A.item('sleep',{id:m(h,.3,.9)||m(h,1.4,2)?'h.sleep2':m(h,2,2.4)?'h.sleep3':m(f,1.6,3.2)?'h.sleep4':0,r:wig(f,.5,1.8,4,7),dy:-arc(.5,1.8,f)*10});
  const k=b<0?1:b<1.3?1+.65*ss(.2,1.3,b):b<1.45?.05:lerp(.05,1,ss(1.45,2.3,b));A.item('bubble',{k:Math.max(.05,k),dx:0});
  if(A.on('bubble')&&m(b,1.3,1.7))A.lines(858,860,(b-1.3)*3,'#fffaf0',-3.14,0);
  word(A,'呼嚕～',1080,760,Math.max(hump(.3,.6,2,2.4,h),hump(.4,.7,3,3.4,f)),38,'#fffaf0','#28587a');word(A,'噓！',1190,270,hump(1.2,1.4,2,2.3,o),40,...gold);}},
// 9 輕輕走過去
{bg:'bg.9',FT:3.8,sk:{...M,x:1336,y:892,s:.75},
 st:{turtle:{img:'t.tip',x:1058,y:946,s:.74,after:()=>({x:1120,y:946}),T:2.4,go:()=>[.3,.9,1.5].forEach(t=>later(t,()=>play('wood',180)))},sleep:{img:'h.sleep',x:806,y:868,s:.56,T:2.2,go:()=>{later(.3,()=>play('blow'));}},bird:{img:'bird.a',x:1246,y:828,s:.78,ts:1.3,T:2.4,go:()=>{[.3,1.1].forEach(t=>later(t,()=>play('tweet')));}},mushroom:{img:'mush',x:1266,y:988,s:.64,ts:1.4,T:2,go:()=>{play('pop');later(.8,()=>play('pop'));}}},
 fgo:()=>{[.4,1,1.6,2.2].forEach(t=>later(t,()=>play('wood',180)));later(1.4,()=>play('blow'));later(3,()=>play('win'));},
 draw(A){const t=A.e('turtle'),h=A.e('sleep'),b=A.e('bird'),u=A.e('mushroom'),f=A.f;cloud(A,'c1',980,250,.52);cloud(A,'c2',1220,140,.46);
  A.sc('tf1','tuft1',726,992,1.1,{swing:14,fx:['rattle']});A.sc('tf2','tuft1',1160,1000,1,{swing:14,fx:['rattle']});A.seek();
  A.item('sleep',{id:m(h,.3,.8)||m(h,1.2,1.6)?'h.sleep3':m(f,1.2,2.6)?'h.sleep4':0,r:wig(h,.3,1.8,3,6)+wig(f,1.2,2.4,3,6)});
  A.item('bird',{id:m(b,.3,.8)||m(b,1.1,1.6)?'bird.b':0,dy:-hopA(b,.3,1.6,2,16)});notes(A,1256,740,b,.3,2.3);
  A.item('mushroom',{sy:1+.14*(arc(.2,.6,u)+arc(.9,1.3,u)),dy:-hopA(u,.2,1.4,2,30)});
  const tx=f>0?62*ss(.3,2.8,f):0;A.item('turtle',{id:m(t,.25,2.1)?step(t,'t.tip2','t.tip'):m(f,.3,2.8)?step(f,'t.tip2','t.tip'):0,dx:tx+(t>=0?Math.sin(clamp((t-.25)/1.85)*Math.PI)*24:0)});
  word(A,'噓～',1010,700,Math.max(hump(.3,.55,1.6,1.9,t),hump(.5,.8,2.4,2.8,f)),40,'#fffaf0','#28587a');}},
// 10 過小橋
{bg:'bg.10',FT:5,endAt:2.6,sk:{...M,x:700,y:962,s:.75},
 st:{bridge:{img:'br.a',x:1006,y:800,s:.95,T:2.2,go:()=>[.25,.55,.85,1.15,1.45].forEach((t,i)=>later(t,()=>play('wood',300+i*40)))},turtle:{img:'t.r',x:724,y:836,s:.6,after:()=>({x:1248,y:845}),T:2.2,go:()=>{later(.4,()=>play('blip'));}},fish:{img:'fish',x:962,y:968,s:.72,ts:1.1,T:2,go:()=>{play('dip');later(1.2,()=>play('water'));}},duck:{img:'duck.a',x:1190,y:958,s:.7,T:2.6,go:()=>{play('quack');later(.6,()=>play('water'));}}},
 fgo:()=>{[.4,.9,1.4,1.9,2.4,2.9,3.4].forEach(t=>later(t,()=>play('wood',330)));later(4.2,()=>play('win'));},
 draw(A){const g=A.e('bridge'),t=A.e('turtle'),x=A.e('fish'),d=A.e('duck'),f=A.f;cloud(A,'c1',900,190,.56);cloud(A,'c2',1180,300,.42);
  A.sc('r1','reed1',668,910,1,{swing:14,fx:['rattle']});A.sc('r2','reed1',1340,902,1,{swing:14,fx:['rattle']});A.seek();
  A.item('bridge',{id:m(g,.25,1.75)?['br.1','br.2','br.3'][Math.floor((g-.25)*8)%3]:0});
  // 走過橋：橋面是一道拱，腳跟著橋面走
  const deck=px=>px<800?lerp(836,800,clamp((px-724)/76)):px>1212?lerp(800,850,clamp((px-1212)/50)):800-68*(1-((px-1006)/209)**2);
  const tx=f>0?lerp(724,1248,ss(.3,4,f)):724,ty=f>0?deck(tx):836,slope=f>0&&m(f,.3,4)?Math.atan2(deck(tx+20)-deck(tx-20),40)*57.3:0;
  A.item('turtle',{id:m(t,.3,1.7)?'t.peer':m(f,.3,4)?step(f):0,dx:tx-724,dy:ty-836,r:slope*.45});
  const jx=arc(.25,1.5,x);A.item('fish',{dy:-jx*96,r:x<0?0:-34*Math.sin(clamp((x-.25)/1.25)*6.2832)*(m(x,.25,1.5)?1:0)});
  if(A.on('fish')&&(m(x,.25,.7)||m(x,1.3,1.8))){const k=x<1?(x-.25)/.45:(x-1.3)/.5;for(const i of[-2,-1,1,2])fade(A,1-k,()=>A.put('drop',962+i*30*(1+k),940-Math.sin(k*Math.PI)*(70-Math.abs(i)*14),1,i*20));}
  A.item('duck',{dx:-arc(.2,2.4,d)*60,dy:Math.sin(Math.max(0,d)*9)*4*hump(.2,.4,2,2.4,d)});
  word(A,'走過去了！',1150,620,hump(3.6,3.9,4.8,5.4,f),46,...gold);}},
// 11 兔子醒了
{bg:'bg.11',FT:4,sk:{...M,x:1150,y:990,s:.75},
 st:{hare:{img:'h.wake',x:826,y:930,s:.68,after:()=>({x:1126,y:930}),T:2.2,go:()=>{play('hey',700);later(.9,()=>play('wood',300));}},far:{img:'t.r',x:1232,y:660,s:.42,ts:1.9,T:2.6,go:()=>[.3,.7,1.1,1.5].forEach(t=>later(t,()=>play('wood',520)))},sunset:{img:'dusk.a',x:1028,y:594,s:.68,T:2.6,go:()=>{play('note',392);later(1.2,()=>play('note',294));}},birds:{img:'flock.a',x:778,y:262,s:.9,T:2.6,go:()=>[.3,1,1.7].forEach(t=>later(t,()=>play('tweet')))}},
 fgo:()=>{later(.2,()=>play('hey',700));[1,1.35,1.7,2.05,2.4,2.75].forEach(t=>later(t,()=>play('hop')));later(3.4,()=>play('win'));},
 draw(A){const h=A.e('hare'),t=A.e('far'),s=A.e('sunset'),b=A.e('birds'),f=A.f;cloud(A,'c1',950,230,.5);cloud(A,'c2',1240,120,.46);
  A.clip(c=>c.rect(0,0,2000,595),()=>A.item('sunset',{id:m(s,.2,2.3)?alt(s,3,'dusk.b','dusk.a'):0,dy:arc(.2,2.4,s)*40}));
  A.sc('house','house2',960,692,.62,{hop:14,fx:['wood',300],say:'有人家裡開燈了。'});
  const k=b<0?0:ss(.2,2.3,b),g=k*6.2832;A.item('birds',{id:m(b,.2,2.3)?alt(b,7,'flock.b','flock.a'):0,dx:Math.sin(g)*56,dy:(Math.cos(g)-1)*34});
  const up=arc(.25,2.4,t);A.item('far',{id:m(t,.25,2.4)?step(t):0,dx:up*26,dy:-up*46});A.seek();
  const run=f>0?ss(1,3.2,f):0,hx=run*300,on=A.on('hare');dust(A,790+hx,930,f,1.1,3.6,1.1);
  A.item('hare',{id:m(h,.2,1.5)||m(f,.2,1)?'h.wake2':m(f,1,3.2)?alt(f,6,'h.run','h.run2'):f>=3.2?'h.run':0,dx:hx,dy:-arc(.2,1.1,h)*90-arc(.2,.9,f)*80-hopA(f,1,3.2,6,46)});
  word(A,'哇！',830,610,Math.max(hump(.2,.4,1.4,1.7,h),hump(.2,.4,1,1.2,f)),52,...gold);}},
// 12 誰先到了
{bg:'bg.12',FT:6,endAt:3,sk:{...M,x:716,y:990,s:.75},
 st:{ribbon:{img:'rib.a',x:1046,y:976,s:.9,T:2,go:()=>{play('rattle');}},turtle:{img:'t.r',x:892,y:946,s:.7,after:()=>({x:1132,y:946}),T:2,go:()=>{later(.3,()=>play('bell'));}},hare:{img:'h.pant',x:720,y:906,s:.56,T:2.2,go:()=>[.3,1.1].forEach(t=>later(t,()=>play('blow')))},fox:{img:'f.flag',x:1206,y:816,s:.56,T:2.2,go:()=>{later(.3,()=>play('tweet'));}},wreath:{img:'sq.wr',x:1284,y:980,s:.64,T:2.4,go:()=>{play('squeak');later(.4,()=>play('bell'));}}},
 fgo:()=>{[.4,.8].forEach(t=>later(t,()=>play('wood',240)));later(1.2,()=>play('pop'));later(1.3,()=>play('win'));later(2.4,()=>play('yum'));later(3,()=>play('bell'));later(3.8,()=>play('dong'));later(4.4,()=>play('win'));},
 draw(A){const r=A.e('ribbon'),t=A.e('turtle'),h=A.e('hare'),x=A.e('fox'),w=A.e('wreath'),f=A.f;cloud(A,'c1',860,160,.52);cloud(A,'c2',1250,120,.46);
  A.sc('b1','bunt2',1140,296,1,{swing:4,fx:['rattle']});A.seek();
  A.item('fox',{id:m(x,.3,1.8)?alt(x,4,'f.flagup','f.flag2'):m(f,1.3,5)?alt(f,4,'f.flagup','f.flag2'):f>=5?'f.flag':0,dy:-hopA(x,.3,1.2,1,18)});
  A.item('hare',{id:m(h,.3,.8)||m(h,1.2,1.7)?'h.pant2':f>=2.4?(m(f,2.4,5.2)?alt(f,5,'h.clap2','h.clap'):'h.clap'):f>0?'h.pant2':0,dy:-hopA(f,2.6,5,4,24),sy:1+.04*(arc(.3,1,h)+arc(1.2,1.9,h))});
  const tx=f>0?240*ss(.4,2.4,f):0,hit=892+tx>=958;
  const runTurtle=()=>A.item('turtle',{id:m(t,.3,1.6)?'t.rup':m(f,.4,2.4)?step(f):f>=2.4?'t.rup':0,dx:tx,dy:-hopA(t,.3,1.2,2,22)-hopA(f,4.2,5.4,2,18)});
  if(f>0&&hit){A.put('rib.xb',1046,976,.9);runTurtle();A.item('ribbon',{id:'rib.xf'});}else{runTurtle();A.item('ribbon',{id:m(r,.2,1.7)?alt(r,7,'rib.b','rib.a'):0});}
  A.item('wreath',{id:m(w,.3,1.8)?'sq.wr2':f>=2.6&&f<3.2?'sq.wr2':f>=3.2?'sq.cheer':0,dy:-hopA(w,.3,1,1,20)-hopA(f,4,5.4,3,26)});
  // 松鼠把花環拋到烏龜頭上
  if(f>=3.2&&A.on('wreath')){const k=ss(3.2,4,f),hx=892+240+82,hy=946-122-(hopA(f,4.2,5.4,2,18));A.put('wreath',lerp(1284,hx,k),lerp(826,hy,k)-Math.sin(k*Math.PI)*120,lerp(.64,.6,k),-8*k);}
  if(m(f,1.2,5.8))for(let i=0;i<26;i++){const k=((f-1.2)*.34+(i*.137))%1;fade(A,hump(1.2,1.5,4.8,5.6,f)*(1-ss(.85,1,k)),()=>A.put(['confetti','confetti2','confetti3'][i%3],680+((i*97)%660)+Math.sin(k*9+i)*20,200+k*700,1,k*500+i*40));}
  hearts(A,1190,690,f,3.8,6);word(A,'第一名！',1010,580,hump(1.5,1.8,4,4.5,f),54,...gold);}},
]});
}

START();
