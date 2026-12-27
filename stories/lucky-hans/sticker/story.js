// 《幸運的漢斯》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#f0c566'],blue=['#fffaf0','#28587a'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const dust=(A,x,y,t,a,b,s=1)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*2.2+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('dust',x-k*66*s-i*10,y-k*20,s*(.5+k*.7)));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<2;i++){const k=((t-a)*.9+i*.5)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+Math.sin(k*5+i)*16+i*26,y-k*90,.9));}};
const hearts=(A,x,y,f,a,b)=>{if(!m(f,a,b))return;for(let i=0;i<3;i++){const k=((f-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,f),()=>A.put('heart',x+(i-1)*56+Math.sin(k*6+i)*12,y-k*120,.7));}};
const sparks=(A,x,y,t,a,b,id='spark.g',r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.4+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*r*(.5+k*.6),y+Math.sin(g)*r*(.4+k*.5),.6+k*.5,k*90));}};
const splash=(A,x,y,t,a)=>{if(!m(t,a,a+.6))return;const k=(t-a)/.6;for(const i of[-2,-1,1,2])fade(A,1-k,()=>A.put('drop',x+i*34*(1+k),y-Math.sin(k*Math.PI)*(110-Math.abs(i)*22),1.3,i*22));};
const rope=(A,x1,y1,x2,y2,sag=34)=>{const c=A.c;c.save();c.strokeStyle='#a9482f';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag,x2,y2);c.stroke();c.restore();};
const cloud=(A,n,x,y,s)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*26,y,s,{hop:22,fx:['puff']});
const bird=(A,x,y,s=.8)=>A.sc('bd','bird.a',x+Math.sin(A.t*.6)*20,y+Math.sin(A.t*1.3)*8,s,{id2:'bird.b',hop:40,fx:['tweet']});
const M={img:'sn.a',hap:'sn.h'};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const gone=()=>({x:-600,y:0});
BOOK({side:'#ead7b6',tray:'#a9cbe0',pages:[
// 1 七年的工錢
{bg:'bg.1',FT:4.4,sk:{...M,x:1298,y:362,s:.55},
 st:{hans:{img:'h.stand',x:1232,y:980,s:.55,T:2.4,go:()=>{later_(.3,'hey',420);}},master:{img:'m.a',x:752,y:978,s:.55,T:2.4,go:()=>{later_(.3,'blip');}},gold:{img:'gold',x:1000,y:822,s:.82,ts:1.2,after:gone,T:2.2,go:()=>{play('bell');later_(.7,'bell');}},dog:{img:'dog',x:1000,y:1000,s:.6,ts:1.2,T:2.4,go:()=>{[.2,.7].forEach(t=>later_(t,'quack'));later_(1.3,'hop');}}},
 fgo:()=>{later_(.2,'puff');later_(1.2,'pop');later_(1.6,'quack');later_(2.3,'quack');later_(3.2,'win');},
 draw(A){const h=A.e('hans'),r=A.e('master'),g=A.e('gold'),d=A.e('dog'),f=A.f;
  A.sc('wm','wm',1036,436,.4,{id2:'wm.b',hop:6,fx:['creak']});A.sc('pan','pan',640,88,1,{swing:14,fx:['clank']});A.sc('herb','herb',1352,88,1,{swing:18,fx:['rattle']});A.seek();
  A.item('master',{id:m(r,.3,.8)||m(r,1.1,1.7)?'m.nod':m(f,1.4,3.6)?alt(f,3,'m.wave','m.b'):f>=3.6?'m.b':0,dy:-hopA(r,.3,1.7,2,8)});
  // 金塊：結尾飛到漢斯懷裡，縮成紅布包
  const fly=f>0?ss(.3,1.2,f):0;if(fly<1)A.item('gold',{id:m(g,.2,2)?alt(g,5,'gold.b','gold'):0,r:wig(g,.3,1.8,7,11),dx:fly*225,dy:-Math.sin(fly*Math.PI)*120+fly*52,k:1-.55*fly});
  if(m(g,.2,2))sparks(A,1000,776,g,.2,2,'spark',84);
  A.item('hans',{id:f>=1.2?'h.bag':m(h,.3,1.9)?alt(h,4,'h.wave','h.wave2'):0,dy:-hopA(f,1.2,2.6,2,20)});
  A.item('dog',{id:m(d,.2,2.1)?alt(d,6,'dog.b','dog.c'):m(f,1.4,3.4)?alt(f,6,'dog.b','dog.c'):0,dy:-hopA(d,1.2,1.9,1,44)-hopA(f,1.4,3.4,4,40),dx:arc(1.4,3.4,f)*60});
  word(A,'謝謝主人！',1150,560,hump(2,2.3,3.8,4.3,f),44,...gold);}},
// 2 好重的金子
{bg:'bg.2',FT:4,sk:{...M,x:1324,y:766,s:.55},
 st:{hans:{img:'h.carry',x:752,y:988,s:.55,T:2.6,go:()=>{later_(.3,'heave');later_(1.3,'blow');}},sun:{img:'sun.a',x:742,y:300,s:.62,T:2.4,go:()=>{play('bell');}},sign:{img:'sign',x:990,y:884,s:.8,T:2,go:()=>{play('creak');}},rider:{img:'rmL.a',x:1220,y:992,s:.44,after:()=>({x:1170,y:992}),T:2.4,go:()=>[.2,.45,.8,1.05,1.4,1.65].forEach(t=>later_(t,'wood',300))}},
 fgo:()=>{[.3,.55,.9,1.15].forEach(t=>later_(t,'wood',300));later_(1.9,'hey',300);later_(3,'win');},
 draw(A){const h=A.e('hans'),s=A.e('sun'),g=A.e('sign'),r=A.e('rider'),f=A.f;cloud(A,'c1',990,200,.56);cloud(A,'c2',1270,330,.46);
  A.sc('sc','scare',1096,760,.62,{id2:'scare.b',hop:30,fx:['rattle']});A.seek();
  A.item('sun',{id:m(s,.2,2.2)?alt(s,3,'sun.b','sun.a'):0,k:1+.1*(arc(.2,1.2,s)+arc(1.2,2.2,s))});
  A.item('sign',{r:wig(g,.2,1.8,7,10)});
  A.item('hans',{id:m(h,.3,1.9)?'h.wipe':f>=1.6?'h.look':0,sy:1-.04*(arc(.1,.5,h)+arc(1.9,2.4,h))});
  const tx=f>0?-50*ss(.2,1.5,f):0;dust(A,1290+tx,984,r,.2,2,.8);
  A.item('rider',{id:m(r,.2,2)?alt(r,6,'rmL.b','rmL.a'):m(f,.2,1.5)?alt(f,6,'rmL.b','rmL.a'):m(f,1.8,3.4)?'rmL.c':0,dx:tx,dy:-hopA(r,.2,2,5,12)-hopA(f,.2,1.5,3,14)});
  word(A,'嘿咻！',850,560,hump(.3,.55,1.2,1.5,h),40,...blue);word(A,'好快喔！',860,540,hump(2,2.3,3.5,3.9,f),44,...gold);}},
// 3 金子換小馬
{bg:'bg.3',FT:4.4,sk:{...M,x:696,y:806,s:.55},
 st:{horse:{img:'horse',x:1040,y:938,s:.52,T:2.2,go:()=>{later_(.2,'hey',600);later_(.5,'hey',520);}},rider:{img:'r.a',x:744,y:964,s:.54,after:()=>({x:722,y:964}),T:2.2,go:()=>{later_(.2,'hey',360);}},gold:{img:'bundle',x:884,y:1002,s:.8,ts:1.2,after:gone,T:2,go:()=>{play('pop');later_(.6,'bell');}},hans:{img:'h.happy',x:1268,y:986,s:.52,after:()=>({x:1228,y:986}),T:2.2,go:()=>{[.25,.95].forEach(t=>later_(t,'hop'));}}},
 fgo:()=>{later_(.3,'heave');later_(1,'wood',300);later_(1.5,'wood',300);later_(2.2,'hey',600);later_(3.3,'win');},
 draw(A){const o=A.e('horse'),r=A.e('rider'),g=A.e('gold'),h=A.e('hans'),f=A.f;cloud(A,'c1',990,190,.5);
  bird(A,640,430);A.sc('mu','mush',690,930,.8,{hop:30,fx:['pop']});A.sc('mu2','mush',1330,900,.6,{hop:30,fx:['pop']});A.seek();
  A.item('horse',{id:m(o,.2,1.5)?'horse.up':m(f,2.2,3)?'horse.nei':0,dy:-hopA(f,2.2,3,1,16)});
  // 大哥抱起紅布包，往左邊走
  const take=f>=.6,walk=f>0?ss(1,2.8,f):0;if(!take)A.item('gold',{sy:1+.1*(arc(.2,.6,g)+arc(.8,1.2,g))-.06*arc(.6,.8,g),dy:-hopA(g,.2,1.2,2,30)});
  if(m(g,.4,1.8))sparks(A,884,940,g,.4,1.8);
  A.item('rider',{id:take?'r.hold':m(r,.2,1.9)?alt(r,4,'r.c','r.b'):0,dx:-22*walk,dy:-hopA(f,1,2.8,4,16)});
  A.item('hans',{id:m(h,.2,1.9)?alt(h,4,'h.happy2','h.happy'):f>=2?(m(f,2.4,2.8)||m(f,3.2,3.6)?'h.pat2':'h.pat'):0,dx:f>0?-46*ss(1.6,2.4,f):0,dy:-hopA(h,.2,1.9,2,46)});
  hearts(A,1140,640,f,2.4,5);word(A,'換好了！',900,600,hump(.8,1.1,2.2,2.6,f),46,...gold);}},
// 4 馬兒跑太快
{bg:'bg.4',FT:4.8,endAt:3,sk:{...M,x:690,y:743,s:.55},
 st:{ride:{img:'ride',x:866,y:990,s:.5,T:2.4,go:()=>[.3,.6,.9,1.2,1.5].forEach(t=>later_(t,'wood',420))},hay:{img:'hay',x:1146,y:1000,s:.74,T:2,go:()=>{play('puff');later_(.9,'puff');}},farmer:{img:'f.a',x:1292,y:930,s:.47,after:()=>({x:1050,y:940}),T:2.2,go:()=>{[.3,1].forEach(t=>later_(t,'hey',440));}},cow:{img:'cow',x:1110,y:740,s:.4,ts:1.2,T:2.4,go:()=>{later_(.4,'hey',180);}}},
 fgo:()=>{[.1,.3,.5,.7].forEach(t=>later_(t,'wood',420));later_(.9,'hey',700);later_(1,'blow');later_(1.9,'puff');later_(2,'pop');later_(2.6,'hey',440);later_(3.8,'win');},
 draw(A){const r=A.e('ride'),q=A.e('hay'),g=A.e('farmer'),w=A.e('cow'),f=A.f;cloud(A,'c1',960,190,.56);cloud(A,'c2',1270,290,.46);
  A.sc('mill','wm',690,720,.62,{id2:'wm.b',hop:8,fx:['creak']});A.seek();
  A.item('cow',{id:m(w,.3,1.9)?'cow.graze':m(f,2,3.4)?'cow.moo':0});
  // 馬衝出去、漢斯飛進草堆、農夫拉住馬
  const gal=m(f,.1,1),gx=f>0?110*ss(.1,1,f)*(1-ss(1.4,2.4,f)):0,off=f>=1,walk=f>0?ss(1.5,2.6,f):0,fly=f>0?clamp((f-1)/.9):0;
  A.item('farmer',{id:f>=2.6?'f.c':m(g,.2,1.9)?alt(g,5,'f.b','f.a'):m(f,.3,2.6)?'f.b':0,dx:-242*walk,dy:10*walk-hopA(f,1.5,2.6,4,14)});
  dust(A,800+gx,990,r,.2,1.8,.8);dust(A,810+gx,990,f,.1,1.2,1);
  if(!off)A.item('ride',{id:m(r,.2,1.9)?alt(r,5,'ride.a','ride'):gal?alt(f,7,'ride.a','ride.b'):0,dx:gx,dy:-hopA(r,.2,1.9,5,16)-hopA(f,.1,1,3,28)});
  else A.put(m(f,1,1.5)?'horse.up':m(f,1.5,2.4)?alt(f,6,'horse.g2','horse'):'horse',866+gx,990,.5);
  if(!off){A.item('hay',{sy:1-.18*(arc(.2,.6,q)+arc(1,1.4,q))+.06*(arc(.6,.9,q))});}
  else{A.item('hay',{sy:1-.3*arc(1.9,2.3,f)-.18*(arc(.2,.6,q)+arc(1,1.4,q))});
   if(f<1.9)A.put('h.fly',lerp(866+gx,1146,fly),lerp(760,880,fly)-Math.sin(fly*Math.PI)*260,.5,fly*360);
   else{A.put('h.pop',1146,928-(1-ss(1.9,2.3,f))*-30,.48);A.put('hay.front',1146,1001,.76,0,1.12);}
   if(m(f,1.9,2.9))for(let i=0;i<9;i++){const k=f-1.9;fade(A,1-k,()=>A.put('straw',1146+(i-4)*30*(1+k*1.6),880-Math.sin(k*Math.PI)*(90+(i%3)*30),1,i*40+k*300));}}
  word(A,'駕！',990,560,hump(.1,.25,.8,1,f),62,...gold);word(A,'咚！',1140,640,hump(1.9,2,2.6,2.9,f),70);word(A,'停！',930,610,hump(2.5,2.7,3.6,4,f),52,...gold);}},
// 5 小馬換母牛
{bg:'bg.5',FT:4.4,sk:{...M,x:1320,y:870,s:.55},
 st:{cow:{img:'cow',x:986,y:980,s:.52,after:()=>({x:926,y:980}),T:2.4,go:()=>{later_(.3,'hey',170);}},hans:{img:'h.leadR',x:1230,y:988,s:.55,after:()=>({x:1170,y:988}),T:2.2,go:()=>{[.2,.8].forEach(t=>later_(t,'hop'));}},milk:{img:'milk',x:950,y:500,s:.82,T:2.2,go:()=>{play('water');}},cheese:{img:'cheese',x:1150,y:440,s:.82,T:2.2,go:()=>{play('yum');}},farmer:{img:'fmL.a',x:742,y:790,s:.34,ts:1.3,after:()=>({x:700,y:770}),T:2.4,go:()=>[.3,.6,.9,1.2,1.5,1.8].forEach(t=>later_(t,'wood',500))}},
 fgo:()=>{[.3,.8,1.3,1.8].forEach(t=>later_(t,'wood',200));later_(1,'hey',170);later_(2.4,'bell');later_(3.3,'win');},
 draw(A){const w=A.e('cow'),h=A.e('hans'),k=A.e('milk'),z=A.e('cheese'),r=A.e('farmer'),f=A.f;cloud(A,'c2',1290,200,.46);
  A.sc('sm1','smoke',692,470,.6,{hop:26,fx:['puff']});A.sc('sm2','smoke',1426,452,.6,{hop:26,fx:['puff']});A.sc('p1','pot',655,940,.9,{swing:12,fx:['pop']});A.seek();
  const far=f>0?ss(.2,2.6,f):0;A.item('farmer',{id:m(r,.2,2.1)?alt(r,6,'fmL.b','fmL.a'):m(f,.2,2.6)?alt(f,6,'fmL.b','fmL.a'):0,dx:-42*far,dy:-20*far-hopA(r,.2,2.1,6,8),k:1-.18*far});
  const tx=f>0?-60*ss(.3,2.4,f):0;
  A.item('cow',{id:m(w,.2,2.1)?alt(w,3,'cow.tail','cow.tail2'):m(f,1,2)?'cow.moo':0,dx:tx,dy:-hopA(f,.3,2.4,5,10)});
  if(A.on('cow')&&A.on('hans'))rope(A,986+tx+78,862-hopA(f,.3,2.4,5,10),1230+tx+56,813-hopA(f,.3,2.4,5,14)-hopA(h,.2,1.8,3,26),46);
  A.item('hans',{id:m(h,.2,1.9)?alt(h,3,'h.leadR2','h.leadR'):m(f,2.4,5.6)?'h.leadR2':0,dx:tx,dy:-hopA(h,.2,1.8,3,26)-hopA(f,.3,2.4,5,14)});
  A.item('milk',{id:m(k,.2,2)?alt(k,4,'milk.b','milk.c'):0,dy:-arc(.2,2,k)*16});
  A.item('cheese',{id:m(z,.2,2)?alt(z,4,'cheese.b','cheese.c'):0,dy:-arc(.2,2,z)*16});
  hearts(A,1050,720,f,2.3,5);word(A,'哞～',800,840,Math.max(hump(.3,.5,1.4,1.7,w),hump(1,1.2,2,2.3,f)),40);}},
// 6 擠不出牛奶
{bg:'bg.6',FT:4.6,endAt:2.6,sk:{...M,x:672,y:852,s:.55},
 st:{cow:{img:'cow',x:1110,y:946,s:.58,T:2.2,go:()=>{later_(.2,'blow');later_(1,'blow');}},hans:{img:'h.milk',x:918,y:980,s:.55,after:()=>({x:836,y:988}),T:2.4,go:()=>[.3,.9,1.5].forEach(t=>later_(t,'squeak'))},sun:{img:'sun.a',x:742,y:330,s:.6,T:2.4,go:()=>{play('bell');}},bee:{img:'bee.a',x:1262,y:600,s:.9,ts:1.3,T:2.6,go:()=>{[0,.4,.8,1.2,1.6].forEach(t=>later_(t,'note',300));}}},
 fgo:()=>{later_(.2,'squeak');later_(.7,'squeak');later_(1.2,'hey',150);later_(1.5,'dong');later_(1.6,'tweet');later_(2.4,'tweet');later_(3.8,'win');},
 draw(A){const w=A.e('cow'),h=A.e('hans'),s=A.e('sun'),b=A.e('bee'),f=A.f;cloud(A,'c1',1030,180,.46);
  A.sc('br','branch',694,806,1,{swing:9,fx:['creak']});A.sc('lz','liz',1290,990,.9,{id2:'liz.b',hop:22,fx:['rattle']});A.seek();
  A.item('sun',{id:m(s,.2,2.2)?alt(s,3,'sun.b','sun.a'):0,k:1+.1*(arc(.2,1.2,s)+arc(1.2,2.2,s))});
  A.item('cow',{id:m(w,.2,2)?alt(w,3,'cow.tail','cow.tail2'):m(f,1.2,1.9)?'cow.kick':m(f,2.6,3.4)?'cow.moo':0,dy:-arc(1.2,1.6,f)*14});
  const out=f>0?ss(1.3,1.7,f):0;
  A.item('hans',{id:f>=1.45?(m(f,2,2.4)||m(f,2.8,3.2)||m(f,3.6,4)?'h.sit2':'h.sit'):m(h,.3,.7)||m(h,.9,1.3)?'h.milk2':m(h,1.5,2.3)?'h.peek':m(f,.2,.5)||m(f,.7,1)?'h.milk2':0,dx:-82*out,dy:-Math.sin(out*Math.PI)*110+2*out});
  const c=b<0?0:ss(.2,2.4,b),g=c*6.2832;A.item('bee',{id:m(b,.2,2.4)?alt(b,9,'bee.b','bee.a'):0,dx:Math.sin(g)*74,dy:(Math.cos(g)-1)*54});
  word(A,'沒有牛奶？',930,600,hump(1.5,1.7,2,2.3,h),40,...blue);word(A,'咚！',950,640,hump(1.55,1.7,2.4,2.8,f),76);}},
// 7 母牛換小豬
{bg:'bg.7',FT:4.6,sk:{...M,x:1330,y:786,s:.55},
 st:{cow:{img:'cow',x:752,y:908,s:.42,after:()=>({x:700,y:848}),T:2.2,go:()=>{later_(.3,'hey',160);}},man:{img:'man.a',x:1046,y:964,s:.47,T:2.4,go:()=>[.3,.8,1.3].forEach(t=>later_(t,'creak'))},pig:{img:'pig',x:1144,y:998,s:.58,ts:1.1,T:2.2,go:()=>{[.3,.6].forEach(t=>later_(t,'squeak'));later_(1,'hop');}},hans:{img:'h.sit',x:1276,y:986,s:.47,T:2.4,go:()=>{later_(.3,'hey',330);later_(1.2,'hey',290);}}},
 fgo:()=>{later_(.3,'blip');[.6,1.1,1.6,2.1].forEach(t=>later_(t,'wood',200));[2.2,2.5].forEach(t=>later_(t,'squeak'));later_(3,'hop');later_(3.6,'win');},
 draw(A){const w=A.e('cow'),g=A.e('man'),p=A.e('pig'),h=A.e('hans'),f=A.f;cloud(A,'c1',800,190,.5);cloud(A,'c2',1240,150,.46);
  A.sc('sg','isign',570,566,1,{swing:14,fx:['creak']});A.sc('ck','cask',652,900,.8,{hop:26,fx:['wood',240]});A.seek();
  const go=f>0?ss(.5,2.4,f):0;if(f>=.5&&A.on('cow')&&A.on('man'))rope(A,1003,822,752-52*go+50*(1-.3*go),908-60*go-72*(1-.3*go),40);A.item('cow',{id:m(w,.2,2)?alt(w,3,'cow.shake','cow.shake2'):m(f,.5,2.4)?alt(f,3,'cow.tail','cow'):0,dx:-52*go,dy:-60*go-hopA(f,.5,2.4,5,10),k:1-.3*go});
  const push=f>0?0:40*arc(.3,2,g);A.item('man',{id:m(g,.3,2)?alt(g,3,'man.b','man.a'):m(f,.3,3)?'man.wave':0,dx:-push});
  A.item('pig',{id:m(p,.2,2)?alt(p,5,'pig.wag','pig.happy'):m(f,2,4)?alt(f,5,'pig.happy','pig.wag'):0,dx:f>0?30*ss(2,2.8,f):0,dy:-hopA(p,.9,1.7,1,50)-hopA(f,2,3.4,3,34)});
  A.item('hans',{id:f>=3?'h.sitok':m(h,.3,1.9)?alt(h,4,'h.sitrub','h.sit2'):0,r:wig(h,.3,1.9,4,13),dy:-hopA(f,3,3.8,2,22)});
  if(m(p,.2,1.4))word(A,'齁齁！',1130,760,hump(.2,.4,1.1,1.4,p),40,...gold);word(A,'換小豬！',930,520,hump(2.2,2.5,4,4.5,f),48,...gold);}},
// 8 抱鵝的小哥
{bg:'bg.8',FT:4.4,sk:{...M,x:690,y:716,s:.55},
 st:{pen:{img:'pen',x:746,y:914,s:.68,ts:1.15,T:2,go:()=>{play('creak');later_(.8,'creak');}},hans:{img:'h.leadR',x:928,y:988,s:.53,T:2.2,go:()=>{[.2,.8].forEach(t=>later_(t,'hop'));}},pig:{img:'pigR',x:1066,y:1000,s:.52,ts:1.1,T:2.4,go:()=>[.3,.7,1.3].forEach(t=>later_(t,'blow'))},boy:{img:'b.goose',x:1246,y:978,s:.68,T:2.2,go:()=>{[.3,.9].forEach(t=>later_(t,'quack'));}}},
 fgo:()=>{later_(.3,'blip');later_(1,'creak');later_(1.8,'hey',300);later_(2.4,'squeak');later_(3.4,'win');},
 draw(A){const n=A.e('pen'),h=A.e('hans'),p=A.e('pig'),b=A.e('boy'),f=A.f;cloud(A,'c1',960,200,.56);cloud(A,'c2',1250,320,.44);
  A.sc('w1','ripple',800,724+Math.sin(A.t)*3,.8,{hop:12,fx:['water']});A.sc('dk','duck',1022+Math.sin(A.t*.5)*26,872,.62,{id2:'duck.b',hop:22,fx:['quack']});A.sc('w2','ripple',1150,726+Math.sin(A.t+2)*3,.7,{hop:12,fx:['water']});A.seek();
  A.item('pen',{id:m(n,.2,1.8)?alt(n,4,'pen.b','pen.c'):m(f,.8,2)?alt(f,4,'pen.b','pen.c'):0});
  if(A.on('hans')&&A.on('pig'))rope(A,982,819-hopA(h,.2,1.8,3,24),1052+wig(p,.3,2,9,9),950+20*(m(p,.3,2)?1:0),40);
  A.item('hans',{id:m(h,.2,1.9)?alt(h,3,'h.leadR2','h.leadR'):f>=1.6?(m(f,2,2.4)||m(f,2.8,3.2)?'h.scratch2':'h.scratch'):0,dy:-hopA(h,.2,1.8,3,24)});
  A.item('pig',{id:m(p,.2,2.1)?'pigR.sniff':m(f,2.2,3.2)?'pigR.sniff':0,dx:wig(p,.3,2,9,9)});
  A.item('boy',{id:m(b,.2,1.9)?alt(b,3,'b.goose2','b.goose'):f>=.3?'b.point':0,dy:-hopA(f,.3,.9,1,20)});
  if(f>=1.8&&f<9){const k=ss(1.8,2.2,f)*(1-ss(3.6,4.2,f));fade(A,k,()=>A.put('q',960,560-10*Math.sin(f*5),1.6));}
  word(A,'嘿！',1180,620,hump(.3,.55,1.4,1.7,b),44,...gold);}},
// 9 小豬換大鵝
{bg:'bg.9',FT:4.4,sk:{...M,x:1324,y:992,s:.55},
 st:{goose:{img:'goose',x:1002,y:984,s:.7,after:gone,T:2.2,go:()=>{[.2,.7].forEach(t=>later_(t,'quack'));}},hans:{img:'h.open',x:802,y:990,s:.54,after:()=>({x:940,y:990}),T:2.2,go:()=>{later_(.3,'hey',420);}},pillow:{img:'pillow',x:872,y:490,s:.82,T:2,go:()=>{play('puff');later_(.9,'puff');}},feather:{img:'feather',x:1150,y:560,s:1.05,ts:1.25,T:2.8,go:()=>{later_(.2,'blow');}},boy:{img:'bl.a',x:1228,y:858,s:.4,ts:1.1,after:()=>({x:1262,y:842}),T:2.4,go:()=>{later_(.3,'squeak');later_(1,'hey',520);}}},
 fgo:()=>{[.3,.6,.9].forEach(t=>later_(t,'wood',300));later_(1.4,'quack');later_(2,'quack');later_(2.2,'bell');later_(3.4,'win');},
 draw(A){const g=A.e('goose'),h=A.e('hans'),p=A.e('pillow'),t=A.e('feather'),b=A.e('boy'),f=A.f;cloud(A,'c1',1000,230,.44);cloud(A,'c2',1270,140,.46);
  A.sc('w1','ripple',880,658+Math.sin(A.t)*3,1,{hop:14,fx:['water']});A.sc('fr','frog',1016,646,.56,{id2:'frog.jump',hop:50,fx:['quack']});A.seek();
  const away=f>0?ss(.3,2.6,f):0;A.item('boy',{id:m(b,.2,2.1)?'bl.b':0,dx:34*away,dy:-16*away-hopA(f,.3,2.6,6,8),k:1-.14*away});
  const walk=f>0?ss(.3,1.2,f):0,got=f>=1.2;
  A.item('hans',{id:got?(m(f,1.4,1.9)||m(f,2,2.5)?'h.hug2':'h.hug'):m(h,.2,1.9)?alt(h,3,'h.reach','h.open'):0,dx:138*walk,dy:-hopA(f,.3,1.2,3,18)-hopA(f,2.6,3.6,2,24),r:m(h,.2,1.9)?wig(h,.2,1.9,3,8):0});
  if(!got)A.item('goose',{id:m(g,.2,1.9)?alt(g,4,'goose.up','goose.flap'):m(f,.3,1.2)?'goose.flap':0,dy:-hopA(g,.2,1.9,3,22)});
  A.item('pillow',{id:m(p,.2,1.8)?alt(p,4,'pillow.b','pillow'):0,dy:-arc(.2,1.8,p)*16});
  const k=t<0?0:ss(.1,2.7,t),a=k*6.2832;A.item('feather',{dx:Math.sin(a)*56,dy:(1-Math.cos(a))*36,r:Math.sin(a*2)*26});
  hearts(A,940,610,f,2,4.8);word(A,'嘎嘎！',1120,760,Math.max(hump(.2,.4,1.4,1.7,g),hump(1.4,1.6,2.4,2.7,f)),40,...gold);}},
// 10 磨刀叔叔
{bg:'bg.10',FT:4.8,endAt:2.8,sk:{...M,x:752,y:712,s:.55},
 st:{hans:{img:'h.listen',x:736,y:988,s:.52,T:2.4,go:()=>[.2,.6,1,1.4].forEach((t,i)=>later_(t,'note',523+i*60))},goose:{img:'goose',x:866,y:996,s:.6,ts:1.1,after:()=>({x:1198,y:1002}),T:2.2,go:()=>{later_(.3,'quack');}},stone:{img:'grind',x:984,y:1002,s:.68,ts:1.6,T:2,go:()=>{play('wood',220);later_(.8,'wood',220);}},cart:{img:'cart',x:1104,y:990,s:.68,T:2.4,go:()=>[.2,.5,.8,1.1,1.4,1.7].forEach(t=>later_(t,'rattle'))},grinder:{img:'g.a',x:1272,y:978,s:.52,T:2.4,go:()=>{[.3,.9].forEach(t=>later_(t,'clank'));}}},
 fgo:()=>{later_(.3,'quack');later_(1.2,'quack');later_(1.7,'pop');later_(2,'bell');[2.4,2.8].forEach(t=>later_(t,'note',660));later_(3.8,'win');},
 draw(A){const h=A.e('hans'),g=A.e('goose'),s=A.e('stone'),c=A.e('cart'),r=A.e('grinder'),f=A.f;cloud(A,'c1',950,210,.46);cloud(A,'c2',1270,120,.46);
  A.sc('bs','bsign',690,530,.9,{swing:14,fx:['creak']});A.sc('pg','pigeon',1002,792,.6,{id2:'pigeon.b',hop:56,fx:['owl']});A.seek();
  A.item('hans',{id:m(h,.2,2.1)?alt(h,3,'h.listen2','h.listen'):f>=2.6?'h.happy':0,r:wig(h,.2,2.1,5,6),dy:-hopA(f,2.6,4,3,30)});if(m(h,.2,2.2))notes(A,790,620,h,.2,2.2);
  const th=s<0?0:360*ss(.2,1.7,s),rad=th*Math.PI/180,hr=62*.68;A.item('stone',{id:m(s,.2,1.8)?alt(s,6,'grind.b','grind'):0,r:th,dx:-hr*Math.sin(rad),dy:hr*(Math.cos(rad)-1)});
  A.item('cart',{id:m(c,.2,2.2)?alt(c,12,'cart.a','cart.b'):m(f,2.8,4.4)?alt(f,8,'cart.a','cart.b'):0});if(m(c,.3,2.1))sparks(A,1080,890,c,.3,2.1,'spark.g',62);
  A.item('grinder',{id:f>=1.7?'g.rock':m(r,.2,2)?alt(r,4,'g.b','g.a'):0,dy:-hopA(f,1.7,2.3,1,18)});
  const go=f>0?ss(.3,1.5,f):0;A.item('goose',{id:m(g,.2,1.9)?'goose.look':m(f,.3,1.5)?alt(f,5,'goose.flap','goose'):m(f,2,2.6)?'goose.honk':0,dx:332*go,dy:6*go-hopA(f,.3,1.5,3,90)});
  word(A,'磨剪刀囉！',1150,540,hump(.3,.55,1.7,2,r),40,...gold);word(A,'再送你一塊！',1140,540,hump(1.9,2.2,3.4,3.8,f),40,...gold);}},
// 11 井邊喝水
{bg:'bg.11',FT:5.2,endAt:3,sk:{...M,x:1332,y:882,s:.55},
 st:{hans:{img:'h.sigh',x:1262,y:990,s:.55,after:()=>({x:1220,y:990}),T:2.4,go:()=>{later_(.3,'blow');later_(1.3,'blow');}},stone:{img:'grind',x:912,y:868,s:.76,ts:1.5,after:gone,T:2,go:()=>{play('wood',260);later_(.7,'wood',300);}},rock:{img:'rock',x:1088,y:870,s:.82,ts:1.25,after:gone,T:2,go:()=>{play('wood',180);later_(.6,'wood',180);}},frog:{img:'frog',x:744,y:988,s:.8,ts:1.2,T:2.2,go:()=>{play('hop');later_(.9,'quack');}}},
 fgo:()=>{later_(.3,'blow');later_(1.2,'clank');later_(1.7,'dip');later_(1.75,'water');later_(2.1,'dip');later_(2.15,'water');later_(3,'hey',520);[3.3,3.9].forEach(t=>later_(t,'hop'));later_(4.6,'win');},
 draw(A){const h=A.e('hans'),s=A.e('stone'),k=A.e('rock'),g=A.e('frog'),f=A.f;
  A.sc('ow','owl',566,570,1.1,{id2:'owl.b',hop:6,fx:['owl']});A.sc('wb','wbucket',1000,606,1,{swing:13,fx:['creak']});A.seek();
  // 石頭掉下去：先從井邊翻向井口，再躲到井的前牆後面
  const d1=f>0?clamp((f-1.2)/.55):0,d2=f>0?clamp((f-1.55)/.6):0;
  const drop=(id,d,fromX,toX)=>{if(d<=0||d>=1)return;const q=A.q(id),x=lerp(fromX,toX,ss(0,.6,d)),y=q.y-Math.sin(Math.min(1,d/.55)*Math.PI)*70+ss(.45,1,d)*150;A.put(q.img,x,y,q.s*(1-.35*ss(.5,1,d)),d*200*(toX<fromX?-1:1));};
  drop('rock',d1,1088,1040);drop('stone',d2,912,962);
  A.put('well.front',1000,842);
  if(d1<=0)A.item('rock',{r:wig(k,.2,1.6,6,9)});if(d2<=0)A.item('stone',{r:wig(s,.2,1.6,14,7),dx:wig(s,.2,1.6,16,7)});
  splash(A,1040,840,f,1.62);splash(A,962,840,f,2.05);
  const lean=f>0?ss(.2,.9,f):0;
  A.item('hans',{id:f>=2.9?(m(f,3.4,3.8)||m(f,4.2,4.6)?'h.happy2':'h.joy'):f>=2.3?'h.sigh':f>=.9?alt(f,3,'h.drink','h.drink2'):m(h,.3,1.9)?'h.wipe2':0,dx:-42*lean,dy:-hopA(f,3,4.8,3,80),sy:1-.03*(arc(.3,1,h)+arc(1.3,2,h))});
  A.item('frog',{id:m(g,.2,1.2)||m(f,1.7,2.6)?'frog.jump':0,dy:-hopA(g,.2,1.2,1,80)-hopA(f,1.7,2.6,1,100)});
  word(A,'撲通！',1060,720,hump(1.65,1.8,2.2,2.5,f),54,...blue);word(A,'撲通！',930,640,hump(2.05,2.2,2.7,3,f),54,...blue);word(A,'好輕鬆！',1140,520,hump(3.2,3.5,4.8,5.4,f),52,...gold);}},
// 12 回到媽媽家
{bg:'bg.12',FT:5,endAt:2.4,sk:{...M,x:1105,y:449,s:.5},
 st:{mom:{img:'mom.a',x:796,y:988,s:.56,after:gone,T:2.2,go:()=>{later_(.3,'hey',520);}},hans:{img:'h.run',x:1160,y:988,s:.54,after:()=>({x:852,y:988}),T:2.2,go:()=>[.2,.5,.8,1.1].forEach(t=>later_(t,'wood',320))},soup:{img:'soup',x:1002,y:842,s:.54,ts:1.2,T:2.4,go:()=>{[.2,.6,1].forEach(t=>later_(t,'clank'));later_(1.6,'yum');}},cat:{img:'cat',x:1298,y:992,s:.6,ts:1.2,T:2.4,go:()=>{later_(.3,'hey',760);}}},
 fgo:()=>{[.3,.55,.8,1.05].forEach(t=>later_(t,'wood',320));later_(1.3,'pop');later_(1.5,'win');later_(2.6,'bell');later_(3.4,'hey',760);later_(4,'bell');},
 draw(A){const o=A.e('mom'),h=A.e('hans'),s=A.e('soup'),c=A.e('cat'),f=A.f;
  A.sc('fire','flame.a',300,792,.9,{id2:'flame.b',hop:8,fx:['puff']});A.sc('hb','herb',668,88,1,{swing:18,fx:['rattle']});A.sc('bd','bird.a',1050,436,.55,{id2:'bird.b',hop:20,fx:['tweet']});A.seek();
  A.item('soup',{id:m(s,.2,2)?alt(s,5,'soup.b','soup'):0});
  const run=f>0?ss(.2,1.3,f):0,hug=f>=1.3;
  if(!hug)A.item('mom',{id:m(o,.2,1.9)?alt(o,3,'mom.b','mom.a'):m(f,.3,1.3)?'mom.b':0,r:wig(o,.2,1.9,4,8)});
  A.item('cat',{id:m(c,.2,2.1)?'cat.b':m(f,1.6,5)?alt(f,3,'cat.c','cat'):0,dx:f>0?-40*ss(1.6,2.6,f):0,dy:-hopA(f,2.6,4.4,3,26)});
  A.item('hans',{id:hug?alt(Math.min(f,4.6),2,'hug','hug2'):m(h,.2,1.9)?alt(h,5,'h.run2','h.run'):m(f,.2,1.3)?alt(f,6,'h.run2','h.run'):0,dx:-308*run,dy:-hopA(h,.2,1.9,4,30)-hopA(f,.2,1.3,3,36)});
  hearts(A,860,630,f,1.5,6);word(A,'媽媽！',1000,560,hump(.2,.45,1.2,1.5,f),56,...gold);word(A,'我最幸運！',1100,610,hump(2.6,2.9,4.6,5.2,f),50,...gold);}},
]});
}

START();
