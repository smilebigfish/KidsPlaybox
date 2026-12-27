// 《叼骨頭的狗》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x,
 path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const word=(A,t,x,y,k,sz=46,bg='#c8503c',col='#fffaf0')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const blue='#2f6c9a',green='#3f7c48',gold='#a86a14';
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('heart',x+(i-1)*52+Math.sin(k*6+i)*12,y-k*100,.7+k*.4));}};
const sparks=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.7,k*90));}};
const rings=(A,x,y,t,a,s=1)=>{for(let i=0;i<3;i++){const k=(t-a-i*.3)/1.1;if(k>0&&k<1)fade(A,1-k,()=>A.put('ring',x,y,s*(.3+k*.9)));}};
const splash=(A,x,y,t,a,s=1)=>{if(!m(t,a,a+.8))return;const k=(t-a)/.8;fade(A,1-k*k,()=>{A.put('splash',x,y,s*(.7+k*.5));for(let i=0;i<6;i++){const d=i<3?-1:1,j=i%3;A.put('drop',x+d*(30+k*90*(.6+j*.3)),y-Math.sin(k*Math.PI)*(80+j*30),.9*s,d*k*50);}});};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.2],'note',n));
const sk=(x,y,s=.8)=>({img:'lb',hap:'lb.h',x,y,s,keep:1});
// 小黃狗：x,y 給了就畫在那裡（走到別處），之後點牠也在新地方
const dog=(A,o={})=>{const q=A.q('dog');q.after=null;if(!A.on('dog')){A.item('dog');return;}const x=o.x??q.x,y=o.y??q.y;if(Math.abs(x-q.x)<1&&Math.abs(y-q.y)<1){A.item('dog',{id:o.img||0,dx:o.dx||0,dy:o.dy||0});if(o.img)q.after=()=>({img:o.img,x:q.x,y:q.y,s:q.s});}else{A.put(o.img||q.img,x+(o.dx||0),y+(o.dy||0),q.s);q.after=()=>({img:o.img||q.img,x,y,s:q.s});}};
const bark=(t)=>lst(t,'hey',300),step_=t=>lst(t,'wood',260);
// 水裡的倒影：貼上以後跟著水波晃
const refl=(A,img,o={})=>{const q=A.q('refl');q.after=null;if(!A.on('refl')){A.item('refl');return;}const e=A.e('refl'),base=img||q.img,id=(m(e,.2,2.2)?alt(e,4,base+'2',base):A.f>0&&A.f<6?alt(A.f,1.4,base,base+'2'):base);A.item('refl',{id,dx:wig(e,.2,2.2,12,9)+(o.dx||0),sy:1+wig(e,.2,2.2,.06,7)});};
const birdTap=(A,x,y,s,say)=>A.sc('bd','bird',x,y,s,{id2:'bird.b',hop:34,fx:['tweet'],say});
BOOK({side:'#d4ecd0',tray:'#8ab0c8',pages:[
// 1 一根大骨頭
{bg:'bg.1',FT:5.6,sk:sk(1345,806,.7),
 st:{gran:{img:'gr',x:701,y:994,s:.56,T:2.4,go:()=>{lst([.3],'hey',520);lst([.8],'blip');}},
  dog:{img:'dg.sit',x:944,y:996,s:.82,T:2.4,go:()=>{bark([.3,.8]);}},
  bone:{img:'bone',x:1132,y:848,s:.78,ts:1.1,T:2.2,go:()=>{lst([.3],'hop');lst([1.2],'bell');}},
  cat:{img:'cat',x:1262,y:996,s:.74,T:2.2,go:()=>{lst([.3],'squeak');}}},
 fgo:()=>{lst([.3],'hey',520);lst([1.1],'hop');lst([2.1],'pop');bark([2.6,3.1]);lst([4],'bell');lst([5],'win');},
 draw(A){const g=A.e('gran'),d=A.e('dog'),b=A.e('bone'),c=A.e('cat'),f=A.f,both=A.on('dog')&&A.on('bone');
  birdTap(A,882,356,.62,'小鳥停在屋頂上。');A.sc('bf','fly',1238,600,.5,{id2:'fly.b',hop:36,fx:['note',880],say:'蝴蝶拍拍翅膀。'});A.seek();
  A.item('gran',{id:m(g,.3,2)?alt(g,3,'gr.wave','gr.wave2'):m(f,.2,2)?alt(f,3,'gr.wave','gr.wave2'):0});
  A.item('cat',{id:m(c,.3,2)?'cat.h':m(f,2.2,5)?'cat.h':0,dy:-hopA(c,.4,1.4,2,28)-hopA(f,2.4,3.6,2,34)});
  dog(A,{img:m(d,.3,2)?alt(d,4,'dg.sit2','dg.sit'):f>=2?alt(f>=5.2?0:f,3.4,'dg.sitb','dg.sitb2'):f>=1?'dg.sit2':0,dy:-hopA(d,.3,1.5,3,26)-hopA(f,2.2,3.8,3,34)});
  const q=A.q('bone');q.after=null;
  if(f<1||!both)A.item('bone',{id:m(b,.3,2)?'bone.b':0,dy:-hopA(b,.3,1.4,2,80),r:m(b,.3,1.4)?ss(.3,1.4,b)*360:0});
  else{const k=ss(1,2,f);if(f<2)A.put('bone',lerp(q.x,1036,k),lerp(q.y,832,k)-Math.sin(k*Math.PI)*150,lerp(q.s,.74,k),k*360);q.after=()=>({img:'bone',x:-4000,y:0,s:1});}
  hearts(A,960,690,f,2.4,5.2);
  word(A,'給你，大骨頭！',900,430,hump(.3,.6,1.8,2.2,f),46,gold);word(A,'好香喔！',1100,640,hump(2.6,2.9,4.6,5,f),48);}},
// 2 叼著走
{bg:'bg.2',FT:5.8,sk:sk(668,838,.7),
 st:{dog:{img:'dg.bone',x:940,y:992,s:.82,T:2.4,go:()=>{step_([.3,.7,1.1,1.5]);}},
  chick:{img:'chick',x:722,y:998,s:.86,ts:1.15,T:2.2,go:()=>{lst([.4,1],'tweet');}},
  cat:{img:'cat',x:1262,y:994,s:.7,T:2.2,go:()=>{lst([.3],'squeak');}},
  fly:{img:'fly',x:1232,y:540,s:1,ts:1.2,T:2.6,go:()=>{tune(.3,[784,988,1175]);}}},
 fgo:()=>{step_([.3,.7,1.1,1.5,1.9,2.3,2.7,3.1]);lst([1,2.4],'tweet');lst([3.4],'squeak');lst([5],'win');},
 draw(A){const d=A.e('dog'),h=A.e('chick'),c=A.e('cat'),b=A.e('fly'),f=A.f;
  birdTap(A,990,420,.62,'小麻雀飛過村子。');A.sc('df','dfly',700,560,.6,{id2:'dfly.b',hop:36,fx:['squeak'],say:'蜻蜓飛一飛。'});A.seek();
  A.item('cat',{id:m(c,.3,2)||m(f,3.2,5)?'cat.h':0,dy:-hopA(c,.4,1.4,2,28)-hopA(f,3.3,4.5,2,30)});
  const[cx,cy]=path(f,[[.4,722,998],[3.4,780,998]]);const q=A.q('chick');q.after=null;
  if(f<0||!A.on('chick'))A.item('chick',{id:m(h,.3,2)?alt(h,4,'chick.p','chick'):0,dy:-hopA(h,.3,1.8,3,18)});else{A.put(m(f,3.6,4.4)?'chick.p':'chick',cx,cy-hopA(f,.4,3.4,8,22),q.s);q.after=()=>({img:'chick',x:780,y:998,s:q.s});}
  const[dx]=path(f,[[.3,940,0],[3.3,1004,0]]);
  dog(A,{x:f<0?940:dx,img:m(d,.3,2)?alt(d,4,'dg.walk1','dg.walk2'):m(f,.3,3.3)?alt(f,4,'dg.walk1','dg.walk2'):m(f,3.6,5.2)?'dg.bone2':0,dx:wig(d,.3,2,26,3.6)});
  const fk=m(b,.2,2.4)?ss(.2,2.4,b):m(f,.8,4.4)?ss(.8,4.4,f):0;
  A.item('fly',{id:(m(b,.2,2.4)||m(f,.8,4.4))&&Math.sin(A.f>=0&&m(f,.8,4.4)?f*16:b*16)>0?'fly.b':0,dx:-Math.sin(fk*6.2832)*90,dy:(Math.cos(fk*6.2832)-1)*60+Math.sin(A.t*2)*7});
  word(A,'走吧走吧！',900,620,hump(.5,.8,2.2,2.6,f),46,green);word(A,'慢慢啃',1020,520,hump(3.2,3.5,5,5.6,f),46,gold);}},
// 3 好香好香
{bg:'bg.3',FT:5.8,sk:sk(1352,760,.7),
 st:{dog:{img:'dg.bone',x:976,y:990,s:.8,T:2.4,go:()=>{lst([.3],'hey',260);lst([1],'wood',300);}},
  sheep:{img:'sheep',x:736,y:994,s:.74,T:2.2,go:()=>{lst([.3],'hey',640);lst([.9],'hop');}},
  hedge:{img:'hedge',x:1260,y:998,s:.82,T:2.2,go:()=>{lst([.3,.7],'puff');}},
  bird:{img:'bird',x:1214,y:560,s:.95,ts:1.2,T:2.2,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.3],'puff');lst([1],'hey',640);lst([1.5],'tweet');lst([2.6,3],'hey',260);lst([5],'win');},
 draw(A){const d=A.e('dog'),s=A.e('sheep'),h=A.e('hedge'),b=A.e('bird'),f=A.f;
  A.sc('sn','snail',700,772,.62,{id2:'snail.b',hop:14,fx:['wood'],say:'小蝸牛伸長脖子。'});A.sc('df','dfly',720,520,.6,{id2:'dfly.b',hop:36,fx:['squeak'],say:'蜻蜓飛一飛。'});A.seek();
  A.item('bird',{id:m(b,.3,2)?alt(b,7,'bird.b','bird'):m(f,1.2,2.4)?alt(f,7,'bird.b','bird'):0,dy:-hopA(b,.3,1.6,3,24)-hopA(f,1.2,2.4,3,24)});
  A.item('sheep',{id:m(s,.3,2)||m(f,.8,2.4)?'sheep.j':0,dy:-hopA(s,.3,1.6,2,44)-hopA(f,.9,2.4,3,40)});
  A.item('hedge',{id:m(h,.3,2)?'hedge.u':m(f,.3,5)?'hedge.u':0,dy:-hopA(h,.5,1.4,2,14)});
  dog(A,{img:m(d,.3,2)?alt(d,3,'dg.mine','dg.mine2'):m(f,2.4,4.6)?alt(f,3,'dg.mine','dg.mine2'):f>=4.6?'dg.mine':0});
  if(A.on('dog')&&m(f,.2,5))for(let i=0;i<3;i++){const k=(f*.6+i/3)%1;fade(A,Math.sin(k*Math.PI)*.9,()=>A.put('spark',1070+Math.sin(k*6+i)*40,860-k*180,.5));}
  word(A,'好香好香！',810,700,hump(.4,.7,2,2.4,f),44,green);word(A,'這是我的！',980,570,hump(2.5,2.8,5,5.5,f),54);}},
// 4 小河邊
{bg:'bg.4',FT:5.8,sk:sk(664,736,.7),
 st:{bridge:{img:'bridge',x:1022,y:858,s:1,T:2.2,go:()=>{lst([.3,.8],'creak');}},
  dog:{img:'dg.bone',x:782,y:938,s:.68,T:2.4,go:()=>{lst([.3],'blip');step_([.9]);}},
  frog:{img:'frog',x:956,y:984,s:.82,ts:1.1,T:2.2,go:()=>{lst([.3,.9],'quack');}},
  duck:{img:'duck',x:1036,y:690,s:.62,ts:1.3,T:2.2,go:()=>{lst([.3],'quack');lst([.8],'water');}}},
 fgo:()=>{lst([.3],'quack');step_([.6,1,1.4,1.8,2.2,2.6,3]);lst([3.6],'creak');lst([5],'win');},
 draw(A){const b=A.e('bridge'),d=A.e('dog'),r=A.e('frog'),k=A.e('duck'),f=A.f;
  A.sc('fi','fish',1100,998,.5,{id2:'fish.b',hop:40,fx:['dip'],say:'小魚游過去了。'});A.sc('rd','reed',1322,1000,.8,{id2:'reed.b',swing:5,fx:['puff'],say:'蘆葦沙沙響。'});A.seek();
  A.item('duck',{id:m(k,.3,2)?alt(k,5,'duck.b','duck'):m(f,.3,2)?alt(f,5,'duck.b','duck'):0,dx:wig(k,.3,2,14,4),dy:Math.sin(A.t*1.6)*3});
  A.item('bridge',{dy:wig(b,.3,2,6,12),r:wig(b,.3,2,1.2,9)});
  const walk=A.on('bridge')&&f>=.5;const[x,y]=path(f,[[.5,782,938],[1.6,862,862],[3.4,1008,844]]);
  dog(A,{x:walk?x:undefined,y:walk?y:undefined,img:m(d,.3,2)?alt(d,4,'dg.bone2','dg.bone'):walk&&f<3.4?alt(f,4,'dg.walk1','dg.walk2'):f>=3.4?'dg.bone2':0,dy:-hopA(d,.3,1.4,2,22)});
  A.item('frog',{id:m(r,.3,2)?alt(r,3,'frog.p','frog'):m(f,.3,2)?'frog.p':0,dy:-hopA(r,.4,1.4,2,34)});
  if(A.on('duck'))rings(A,1036,700,k,.3,.8);
  word(A,'有一座橋！',900,560,hump(.4,.7,2,2.4,f),46,blue);word(A,'嘎吱嘎吱',990,640,hump(3.4,3.7,5,5.6,f),44,gold);}},
// 5 走到橋中間
{bg:'bg.5',FT:5.8,sk:sk(655,628,.7),
 st:{dog:{img:'dg.bone',x:884,y:724,s:.8,T:2.4,go:()=>{step_([.3,.7,1.1,1.5]);}},
  fish:{img:'fish',x:760,y:890,s:.9,ts:1.15,T:2.2,go:()=>{lst([.4],'dip');lst([1.4],'water');}},
  lily:{img:'lily',x:1232,y:902,s:.9,ts:1.1,T:2.4,go:()=>{tune(.3,[659,880]);}},
  dfly:{img:'dfly',x:1228,y:470,s:.95,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'squeak');}}},
 fgo:()=>{step_([.3,.7,1.1,1.5,1.9]);lst([2],'dip');lst([3],'hey',520);lst([5],'win');},
 draw(A){const d=A.e('dog'),h=A.e('fish'),l=A.e('lily'),g=A.e('dfly'),f=A.f;
  birdTap(A,1288,626,.55,'小鳥停在欄杆上。');A.sc('f1','flw',648,1006,.8,{id2:'flw.b',hop:20,fx:['note',880],say:'小花搖一搖。'});A.seek();
  const[x]=path(f,[[.3,884,0],[2.4,958,0]]);
  dog(A,{x:f<0?884:x,img:m(d,.3,2)?alt(d,4,'dg.walk1','dg.walk2'):m(f,.3,2.4)?alt(f,4,'dg.walk1','dg.walk2'):m(f,2.6,3)?'dg.bone':f>=3?'dg.look':0,dx:wig(d,.3,2,24,3.6)});
  const jump=m(h,.3,1.5)?(h-.3)/1.2:m(f,1.8,3)?(f-1.8)/1.2:0;
  A.item('fish',{id:alt(Math.max(h,f,0),5,0,'fish.b'),dy:-Math.sin(jump*Math.PI)*90,r:jump?Math.cos(jump*Math.PI)*30:0});
  if(A.on('fish')){rings(A,760,904,h,.3);rings(A,760,904,f,3);}
  A.item('lily',{id:m(l,.3,2)||m(f,.6,9)?'lily.o':0,k:1+.06*hump(.3,.7,1.4,1.9,l)});
  const k=m(g,.2,2.2)?ss(.2,2.2,g):m(f,.8,3.4)?ss(.8,3.4,f):0;
  A.item('dfly',{id:Math.sin(A.t*20)>0&&k?'dfly.b':0,dx:-Math.sin(k*6.2832)*110,dy:(Math.cos(k*6.2832)-1)*50+Math.sin(A.t*3)*6});
  word(A,'嗒、嗒、嗒',880,460,hump(.4,.7,2,2.4,f),46,gold);word(A,'咦？橋下面……',1040,500,hump(3,3.3,5.2,5.6,f),46,blue);}},
// 6 水裡有隻狗
{bg:'bg.6',FT:5.8,sk:sk(1346,628,.7),
 st:{dog:{img:'dg.look',x:916,y:724,s:.8,T:2.4,go:()=>{lst([.3],'hey',520);}},
  refl:{img:'rf.big',x:916,y:768,s:.8,T:2.4,go:()=>{lst([.3],'water');}},
  fish:{img:'fish',x:700,y:902,s:.72,ts:1.55,T:2.2,go:()=>{lst([.4],'dip');}},
  frog:{img:'frog',x:1262,y:906,s:.8,ts:1.1,T:2.2,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{lst([.3],'water');lst([1.2],'hey',520);lst([2.6],'hey',300);lst([5],'win');},
 draw(A){const d=A.e('dog'),r=A.e('refl'),h=A.e('fish'),g=A.e('frog'),f=A.f;
  A.sc('f1','flw',648,1006,.8,{id2:'flw.b',hop:20,fx:['note',880],say:'小花搖一搖。'});birdTap(A,712,626,.55,'小鳥也往下看。');A.seek();
  refl(A,0,{dx:wig(f,1,4,10,6)});
  dog(A,{img:m(d,.3,2)?alt(d,2.5,'dg.look2','dg.look'):m(f,.8,4.6)?alt(f,1.6,'dg.look2','dg.look'):0,dy:-hopA(f,2.6,3.4,2,22)});
  const jump=m(h,.3,1.5)?(h-.3)/1.2:0;A.item('fish',{id:alt(Math.max(h,f,0),5,0,'fish.b'),dy:-Math.sin(jump*Math.PI)*80,r:jump?Math.cos(jump*Math.PI)*30:0});
  A.item('frog',{id:m(g,.3,2)?alt(g,3,'frog.p','frog'):m(f,3,4.6)?'frog.p':0,dy:-hopA(g,.4,1.4,2,34)});
  if(A.on('refl')){rings(A,1070,830,r,.2,.8);rings(A,1060,840,f,.4,.8);}
  word(A,'咦？',930,440,hump(.5,.8,2.2,2.6,f),56,blue);word(A,'水裡也有一隻狗！',1020,520,hump(2.6,2.9,5.2,5.6,f),48,blue);}},
// 7 那根比較大
{bg:'bg.7',FT:5.8,sk:sk(1290,630,.7),
 st:{dog:{img:'dg.look',x:916,y:724,s:.8,T:2.4,go:()=>{lst([.3],'tummy',true);}},
  refl:{img:'rf.big',x:916,y:768,s:.8,T:2.4,go:()=>{lst([.3],'water');lst([1],'bell');}},
  want:{img:'want',x:1214,y:436,s:.92,ts:1.1,T:2.4,go:()=>{tune(.3,[523,784,1047]);}},
  bird:{img:'bird',x:706,y:636,s:.8,ts:1.2,T:2.2,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.4],'bell');tune(1,[523,659,784,1047]);lst([2.8],'hey',600);lst([5],'win');},
 draw(A){const d=A.e('dog'),w=A.e('want'),b=A.e('bird'),f=A.f;
  A.sc('rd','reed',1348,1008,.7,{id2:'reed.b',swing:5,fx:['puff'],say:'蘆葦沙沙響。'});A.sc('fi','fish',668,930,.55,{id2:'fish.b',hop:40,fx:['dip'],say:'小魚游過去了。'});A.seek();
  refl(A,0);
  A.item('bird',{id:m(b,.3,2)||m(f,2.4,4)?alt(Math.max(b,f),7,'bird.b','bird'):0,dy:-hopA(b,.3,1.6,3,20)});
  dog(A,{img:m(d,.3,2)?alt(d,4,'dg.want','dg.look'):m(f,.6,4.8)?alt(f,3,'dg.want','dg.look2'):f>=4.8?'dg.want':0,dy:-hopA(f,2.8,3.8,3,20)});
  A.item('want',{id:m(w,.3,2)||m(f,.6,9)?'want.b':0,k:1+.14*hump(.3,.8,1.6,2.1,w)+.12*hump(.6,1.4,4.4,5.2,f),dy:Math.sin(A.t*1.5)*6});
  if(A.on('refl'))sparks(A,1060,860,f,1,4.6,70);
  word(A,'哇，好大！',800,450,hump(.5,.8,2.2,2.6,f),50,gold);word(A,'我也要！',990,520,hump(2.7,3,5.2,5.7,f),58);}},
// 8 撲通
{bg:'bg.8',FT:6.4,sk:sk(1346,628,.7),
 st:{dog:{img:'dg.look',x:916,y:724,s:.8,T:2.4,go:()=>{bark([.3]);}},
  refl:{img:'rf.mad',x:916,y:768,s:.8,T:2.4,go:()=>{lst([.3],'water');}},
  duck:{img:'duck',x:1254,y:912,s:.7,ts:1.15,T:2.2,go:()=>{lst([.3,.7],'quack');}},
  turtle:{img:'turtle',x:712,y:936,s:.76,ts:1.15,T:2.4,go:()=>{lst([.4],'hey',220);}}},
 fgo:()=>{lst([1.3],'hey',300);lst([1.55],'hey',330);lst([2.2],'dip');lst([2.22],'pop');lst([2.5],'water');lst([3.4],'quack');lst([4],'hey',200);lst([5.6],'win');},
 draw(A){const d=A.e('dog'),k=A.e('duck'),t=A.e('turtle'),f=A.f,fell=f>=1.3&&A.on('dog');
  A.sc('df','dfly',690,440,.7,{id2:'dfly.b',hop:40,fx:['squeak'],say:'蜻蜓飛一飛。'});A.sc('li','lily',700,842,.55,{id2:'lily.o',hop:20,fx:['note',880],say:'荷花開了。'});A.seek();
  refl(A,f>=2.2?'rf.oh':0,{dx:f>=2.2?wig(f,2.2,4.6,26,10):0});
  dog(A,{img:m(d,.3,2)?alt(d,3,'dg.want','dg.look'):m(f,.1,1.3)?'dg.look2':m(f,1.3,2.3)?'dg.bark':f>=2.3?'dg.oh':0,dy:-hopA(d,.3,1.2,2,18)-hopA(f,1.3,1.7,1,30)});
  A.item('turtle',{id:m(t,.3,2.1)||m(f,3,5.4)?'turtle.o':0});
  A.item('duck',{id:m(k,.3,2)?alt(k,5,'duck.b','duck'):m(f,2.3,3.8)?alt(f,7,'duck.b','duck'):0,dy:Math.sin(A.t*1.6)*3-hopA(f,2.3,2.9,1,30)});
  if(fell&&f<2.2){const q=ss(1.35,2.2,f);A.put('bone',lerp(1042,1096,q),lerp(622,826,q*q),.66,q*200);}
  if(fell){splash(A,1096,826,f,2.2,1.1);rings(A,1090,830,f,2.3,1.3);const s=ss(2.4,4.6,f);if(s>0&&s<1)fade(A,(1-s)*.9,()=>A.put('bone',1096+Math.sin(f*5)*14,834+s*130,.6*(1-s*.6),200+s*60));}
  word(A,'汪！',1150,520,hump(1.3,1.45,2.3,2.7,f),74);word(A,'撲通！',1190,720,hump(2.25,2.5,3.6,4,f),60,blue);word(A,'啊，我的骨頭！',900,450,hump(3.8,4.1,6,6.4,f),48,gold);}},
// 9 是我自己呀
{bg:'bg.9',FT:6.4,sk:sk(660,626,.7),
 st:{dog:{img:'dg.sad',x:916,y:724,s:.78,T:2.4,go:()=>{lst([.3],'hey',200);}},
  refl:{img:'rf.sad',x:916,y:768,s:.74,T:2.4,go:()=>{lst([.3],'water');}},
  frog:{img:'frog',x:1262,y:906,s:.8,ts:1.1,T:2.2,go:()=>{lst([.3,.9],'quack');}},
  turtle:{img:'turtle',x:712,y:936,s:.76,ts:1.15,T:2.4,go:()=>{lst([.4],'hey',220);}}},
 fgo:()=>{lst([.3],'quack');lst([1.6],'note',660);lst([2.4],'note',784);lst([3.4],'laugh');lst([4],'bell');lst([5.6],'win');},
 draw(A){const d=A.e('dog'),g=A.e('frog'),t=A.e('turtle'),f=A.f;
  A.sc('li','lily',720,838,.55,{id2:'lily.o',hop:20,fx:['note',880],say:'荷花開了。'});A.sc('fi','fish',1336,1000,.5,{id2:'fish.b',hop:40,fx:['dip'],say:'小魚游過去了。'});A.seek();
  refl(A,m(f,1.4,3.4)?'rf.wave':f>=3.4?'rf.happy':0);
  dog(A,{img:m(d,.3,2)?'dg.sad2':m(f,.8,1.4)?'dg.hmm':m(f,1.4,3.4)?alt(f,2.5,'dg.wave','dg.wave2'):f>=3.4?alt(f>=6?0:f,3,'dg.sit','dg.sit2'):0,dy:-hopA(f,3.6,4.8,3,22)});
  A.item('turtle',{id:m(t,.3,2.1)||m(f,.3,4)?'turtle.o':0});
  A.item('frog',{id:m(g,.3,2)?alt(g,3,'frog.p','frog'):m(f,.3,2)?alt(f,3,'frog.p','frog'):0,dy:-hopA(g,.4,1.4,2,34)-hopA(f,3.4,4.4,2,30)});
  if(A.on('dog'))hearts(A,930,520,f,3.6,6.2);
  word(A,'那是你呀！',1180,640,hump(.4,.7,2.2,2.6,f),44,green);word(A,'原來是我自己！',920,440,hump(3.2,3.5,6,6.4,f),50,blue);}},
// 10 回家吃飯飯
{bg:'bg.10',FT:6.8,sk:sk(778,298,.6),
 st:{gran:{img:'gr.bowl',x:734,y:998,s:.56,T:2.4,go:()=>{lst([.3],'hey',520);}},
  dog:{img:'dg.sit',x:934,y:996,s:.8,T:2.4,go:()=>{bark([.3,.8]);}},
  bowl:{img:'bowl',x:1134,y:992,s:.8,ts:1.2,T:2.2,go:()=>{lst([.3],'puff');lst([.9],'bell');}},
  cat:{img:'cat',x:1266,y:988,s:.68,T:2.2,go:()=>{lst([.3],'squeak');}}},
 fgo:()=>{lst([.3],'hey',520);[1.2,1.8,2.4,3].forEach(t=>lst([t],'yum'));lst([4.4],'puff');tune(4.6,[659,587,523]);lst([6],'win');},
 draw(A){const g=A.e('gran'),d=A.e('dog'),b=A.e('bowl'),c=A.e('cat'),f=A.f;
  A.sc('lp','lamp',876,196,.95,{id2:'lamp.b',swing:8,fx:['bell'],say:'燈亮亮的。'});A.sc('mo','moon',1236,262,.66,{id2:'moon.b',hop:18,fx:['note',784],say:'月亮對你笑。'});A.seek();
  A.item('gran',{id:m(g,.3,2)||m(f,.3,1.2)?'gr.wave':0,dy:-hopA(g,.3,1,1,14)});
  A.item('cat',{id:m(c,.3,2)||m(f,3.6,9)?'cat.h':0,dy:-hopA(c,.4,1.4,2,24)});
  dog(A,{x:f>=3.8?908:undefined,img:m(d,.3,2)?alt(d,4,'dg.sit2','dg.sit'):m(f,1,3.8)?alt(f,2.6,'dg.eat','dg.eat2'):f>=3.8?alt(f,.9,'dg.sleep','dg.sleep2'):0,dy:-hopA(d,.3,1.5,3,24)});
  A.item('bowl',{id:m(b,.2,2)||m(f,.2,6)?alt(Math.max(b,f),3,0,'bowl.b'):0,r:wig(b,.3,1.8,6,10)});
  hearts(A,950,780,f,3,4.4);
  if(f>=4.4)for(let i=0;i<2;i++){const k=((f-4.4)*.4+i/2)%1;fade(A,Math.sin(k*Math.PI)*(1-ss(8,9,f)),()=>A.put('note',1010+i*50+k*40,860-k*150,.9));}
  word(A,'回來啦，吃飯囉！',870,520,hump(.3,.6,2,2.4,f),44,gold);word(A,'呼嚕，呼嚕',930,800,hump(4.4,4.8,6.4,6.8,f),46,blue);}}
]});}

START();
