// 《狐狸和葡萄》每一頁怎麼擺、怎麼演。角色不轉手腳，換整張姿勢；演完回到演之前的樣子（結尾留下的改變除外）
{const m=(e,a,b)=>e>=a&&e<b,hop=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=14)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(Math.max(0,e)*sp)%2?y:x;
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const word=(A,t,x,y,k,sz=54,col='#fffaf0',bg='#c4553a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const drop=(A,x,y,t,a,b,s=1.3)=>{if(!m(t,a,b))return;const k=(t-a)/(b-a);fade(A,1-k*k,()=>A.put('drop',x,y+k*k*90,s));};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*70,y-k*150,.6+k*.35));}};
const sparks=(A,x,y,t,a,b,r=90)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.2+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.7+k*.5),y+Math.sin(g)*r*(.6+k*.4),.45+k*.45,k*90));}};
const dust=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;const k=(t-a)/(b-a);fade(A,1-k,()=>{A.put('dust',x-60-k*40,y,.6+k*.5);A.put('dust',x+60+k*40,y,.6+k*.5);});};
const red=['#fffaf0','#c4553a'],gold=['#4a2a24','#f7dc92'],blue=['#fffaf0','#28587a'];
// 點了會動的背景
const cloud=(A,n,x,y,s=.8)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const flower=(A,n,x,y,s=.8)=>A.sc(n,'flower',x,y,s,{id2:'flower.o',hop:20,fx:['blip']});
const bfly=(A,n,x,y,s=.55)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*14,y+Math.sin(A.t*1.9+x)*10,s,{id2:'bfly.b',hop:44,fx:['note']});
const twinkle=(A,n,x,y)=>{const k=A.wob(n),c=A.c;if(!thumb){const r=24+Math.abs(k)*26+Math.sin(A.t*2+x)*3;c.save();c.fillStyle='#fff4b8';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+(k||0),q=i%2?r*.3:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();c.restore();}A.hit(n,x-40,y-40,80,80,'bell');};
const SK=(x,y,s=.6)=>({img:'cat',hap:'cat.h',x,y,s});
// 葡萄：一顆掉下來
const berry=(A,t,a,b,x,y0,y1)=>{if(!m(t,a,b))return;const k=(t-a)/(b-a);fade(A,hump(a,a+.1,b-.25,b,t),()=>A.put('berry',x+k*40,y0+(y1-y0)*Math.min(1,k*k*1.5),1));};
const G0={img:'grape',x:1000,y:226,s:1.08,T:2.4,go:()=>{lst([.3,.9],'bell');}};
const swing=(e,f=-1)=>wig(e,.2,2.1,7,7)+wig(f,.3,3,4,6);
const GR=(o={})=>({...G0,...o});
const sunPut=(A,id,x,y,s,a)=>{A.put('sun.r',x,y,s,a);A.put(id,x,y,s);};
BOOK({side:'#8aa58a',tray:'#9cc8d8',pages:[
// 1 好熱的下午
{bg:'bg.1',FT:5.6,sk:SK(1318,1002,.55),
 st:{fox:{img:'fx.hot',x:900,y:994,s:.74,T:2.6,go:()=>{lst([.3,.9,1.5],'blow');}},
  sun:{img:'sun',x:1232,y:300,s:1,T:2.4,go:()=>{later(.3,()=>play('bell'));}},
  flask:{img:'flask',x:1100,y:994,s:.8,ts:1.2,T:2.6,go:()=>{lst([.3,.7,1.1],'wood',300);later(1.7,()=>play('blip'));}},
  bfly:{img:'bfly',x:730,y:520,s:.72,ts:1.35,T:2.6,go:()=>{lst([.3,1.1],'tweet');}}},
 fgo:()=>{lst([.3,1,1.7],'blow');lst([2.6,3],'wood',300);later(3.6,()=>play('blip'));later(4.6,()=>play('tummy'));},
 draw(A){const d=A.e('fox'),sn=A.e('sun'),fl=A.e('flask'),b=A.e('bfly'),f=A.f;
  cloud(A,'c1',760,200);cloud(A,'c2',1030,360,.6);flower(A,'fw',1215,860,.9);A.seek();
  if(A.on('sun')){const q=A.q('sun');A.put('sun.r',q.x,q.y,1,sn>=0?ss(.2,2,sn)*360:0);A.item('sun',{id:m(sn,.3,2)?'sun.h':m(f,.3,5)?'sun.h':0,k:1+.12*arc(.2,1,sn)});}else A.item('sun');
  A.item('fox',{id:m(d,.2,2.2)?alt(d,3,'fx.hot2','fx.hot'):m(f,.3,2.4)?alt(f,3,'fx.hot2','fx.hot'):m(f,2.4,4.4)?'fx.up':m(f,4.4,99)?'fx.hot':0});
  A.item('flask',{r:wig(fl,.2,1.6,16,16)-70*hump(2.4,2.8,4,4.4,f),dy:-90*hump(2.4,2.8,4,4.4,f),dx:-20*hump(2.4,2.8,4,4.4,f)});
  if(A.on('flask'))drop(A,1140,890,fl,1.5,2.4);drop(A,1040,800,f,3.4,4.4,1.6);
  A.item('bfly',{id:m(b,.15,2.2)?alt(b,7,'bfly.b','bfly'):0,dx:m(b,0,2.4)?Math.sin(b/2.4*Math.PI*2)*46:0,dy:-arc(0,2.4,b)*110});
  word(A,'好熱喔！',900,560,hump(.6,1,2.2,2.5,f),54,...red);word(A,'沒水了！',1010,560,hump(3.3,3.6,5,5.4,f),54,...blue);}},
// 2 甜甜的香味
{bg:'bg.2',FT:5.8,sk:SK(712,1004,.55),
 st:{fox:{img:'fx.sniff',x:830,y:994,s:.74,T:2.6,go:()=>{lst([.3,1.1],'blow');later(1.8,()=>play('yum'));}},
  gate:{img:'gate',x:1062,y:842,s:1,T:2.8,go:()=>{later(.3,()=>play('creak'));later(1.9,()=>play('creak'));}},
  bee:{img:'bee',x:826,y:520,s:.8,ts:1.35,T:2.6,go:()=>{lst([.3,1.2],'rattle');}},
  hog:{img:'hg',x:1232,y:998,s:.8,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'hop');}}},
 fgo:()=>{later(.4,()=>play('creak'));lst([1.2,2.2],'blow');later(3,()=>play('yum'));later(4.2,()=>play('bell'));},
 draw(A){const d=A.e('fox'),g=A.e('gate'),b=A.e('bee'),h=A.e('hog'),f=A.f;
  cloud(A,'c1',760,210);cloud(A,'c2',1180,300,.65);bfly(A,'bf',1240,620);A.seek();
  A.item('gate',{id:m(g,.3,2)||f>=.4?'gate.o':0});
  if(f>.5)for(let i=0;i<3;i++){const k=((f-.5)*.5+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(.5,.9,5,5.6,f),()=>{const c=A.c;c.save();c.strokeStyle='#fffaf0';c.lineWidth=9;c.lineCap='round';c.beginPath();const x=1070-k*200,y=760-k*90+i*22;c.moveTo(x,y);c.quadraticCurveTo(x-30,y-28,x-58,y-6);c.quadraticCurveTo(x-84,y+16,x-112,y-4);c.stroke();c.restore();});}
  A.item('bee',{id:m(b,.15,2.2)?alt(b,9,'bee.b','bee'):0,dx:m(b,0,2.4)?Math.sin(b/2.4*Math.PI*2)*60:0,dy:m(b,0,2.4)?(Math.cos(b/2.4*Math.PI*2)-1)*40:0});
  A.item('hog',{id:m(h,.2,2)?'hg.cheer':m(f,3,99)?'hg.wow':0,dy:-hop(h,.2,1.8,2,44)-hop(f,3,4.4,2,30)});
  A.item('fox',{id:m(d,.2,2.2)?alt(d,2,'fx.sniff2','fx.sniff'):m(f,.6,3)?alt(f,2,'fx.sniff2','fx.sniff'):m(f,3,99)?'fx.yay':0,dy:-hop(f,3,4,1,30)});
  word(A,'好香喔！',830,560,hump(1.2,1.6,2.8,3.2,f),54,...gold);word(A,'是葡萄！',1060,580,hump(3.6,4,5.4,5.8,f),54,...red);}},
// 3 好大一串葡萄
{bg:'bg.3',FT:5.4,sk:SK(712,1004,.55),
 st:{grape:GR(),
  fox:{img:'fx.up',x:880,y:994,s:.74,T:2.6,go:()=>{later(.4,()=>play('yum'));later(1.6,()=>play('tummy'));}},
  leaf:{img:'vleaf',x:1222,y:330,s:1,ts:1.15,T:2.4,go:()=>{later(.3,()=>play('puff'));}},
  bird:{img:'bd',x:1216,y:996,s:.8,ts:1.3,T:2.4,go:()=>{lst([.3,1],'tweet');}}},
 fgo:()=>{lst([.4,1.6],'bell');later(2.2,()=>play('yum'));later(3.4,()=>play('tweet'));},
 draw(A){const g=A.e('grape'),d=A.e('fox'),l=A.e('leaf'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,360,.7);cloud(A,'c2',1250,460,.55);bfly(A,'bf',720,640);A.seek();
  A.item('grape',{r:swing(g,f)});
  A.item('leaf',{r:wig(l,.2,2,18,9)+wig(f,.5,2.5,10,8)});
  A.item('fox',{id:m(d,.2,2.2)?'fx.up2':m(f,1,99)?'fx.up2':0});
  drop(A,880,835,d,1,2,1);drop(A,880,835,f,2.4,3.6,1);
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bd.f','bd'):m(f,3,4.6)?alt(f,6,'bd.f','bd'):0,dy:-hop(b,.2,1.6,2,60)-hop(f,3,4.4,2,40)});
  if(f>=0)sparks(A,1000,360,f,.6,3,150);word(A,'好大一串！',880,570,hump(1,1.4,3.4,3.8,f),54,...red);}},
// 4 跳一跳
{bg:'bg.4',FT:5.6,sk:SK(1318,1004,.55),
 st:{grape:GR(),
  fox:{img:'fx.ready',x:940,y:994,s:.74,T:2.4,go:()=>{later(.6,()=>play('hop'));later(1.3,()=>play('wood',220));}},
  hog:{img:'hg',x:1218,y:998,s:.78,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'hey',520);}},
  bird:{img:'bd',x:734,y:996,s:.76,ts:1.3,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{later(.3,()=>play('heave'));later(1.1,()=>play('hop'));later(2.1,()=>play('wood',220));later(3,()=>play('hey',330));},
 draw(A){const g=A.e('grape'),d=A.e('fox'),h=A.e('hog'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,360,.7);cloud(A,'c2',1240,380,.6);bfly(A,'bf',1180,620);A.seek();
  A.item('grape',{r:wig(g,.2,2.1,7,7)});
  A.item('fox',{id:m(d,.55,1.35)?'fx.jump':m(d,1.35,2)?'fx.miss':m(f,1.1,1.9)?'fx.jump':m(f,1.9,2.8)?'fx.miss':m(f,2.8,99)?'fx.up':0,dy:-arc(.55,1.35,d)*100-arc(1.1,1.9,f)*130});
  dust(A,940,985,d,1.3,2);dust(A,940,985,f,1.9,2.6);
  A.item('hog',{id:m(h,.2,2)?'hg.cheer':m(f,.2,2)?'hg.cheer':m(f,2.6,99)?'hg.ask':0,dy:-hop(h,.2,1.6,2,40)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bd.f','bd'):m(f,.5,2.4)?alt(f,6,'bd.f','bd'):0,dy:-hop(b,.2,1.8,1,110)});
  word(A,'跳！',940,540,hump(1.1,1.3,1.8,2.1,f),64,...gold);word(A,'差好多！',1150,560,hump(2.6,3,4.8,5.3,f),54,...red);}},
// 5 跑過來再跳
{bg:'bg.5',FT:6,sk:SK(712,1004,.55),
 st:{fox:{img:'fx.run',x:1176,y:994,s:.72,T:2.4,go:()=>{lst([.3,.6,.9,1.2,1.5,1.8],'wood',260);},
   after(){return {x:1030,y:994};}},
  hog:{img:'hg',x:738,y:998,s:.76,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'hop');}},
  bird:{img:'bd',x:890,y:998,s:.7,ts:1.35,T:2.4,go:()=>{lst([.4,1.1],'tweet');}},
  bee:{img:'bee',x:1244,y:520,s:.76,ts:1.35,T:2.6,go:()=>{lst([.3,1.2],'rattle');}}},
 fgo:()=>{lst([.3,.55,.8,1.05,1.3],'wood',300);later(1.6,()=>play('heave'));later(1.9,()=>play('hop'));later(2.9,()=>play('wood',220));later(3.5,()=>play('hey',330));},
 draw(A){const d=A.e('fox'),h=A.e('hog'),b=A.e('bird'),be=A.e('bee'),f=A.f,q=A.q('fox');
  cloud(A,'c1',760,360,.7);cloud(A,'c2',1230,340,.6);bfly(A,'bf',756,640);A.put('grape',1000,226,1.08,wig(f,2.1,3.6,6,8));A.seek();
  A.item('hog',{id:m(h,.2,2)?'hg.point':m(f,.2,2.6)?'hg.point':m(f,3.2,99)?'hg.wow':0,dy:-hop(h,.2,1.8,2,30)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,3,'bd.t','bd.s'):m(f,3.4,99)?'bd.t':0,dy:-hop(b,.2,1,1,24)});
  if(f<0||!q.on)A.item('fox',{id:m(d,.1,2.1)?alt(d,4,'fx.run2','fx.run'):0,dx:m(d,.1,2.1)?Math.sin(d*4*Math.PI)*8:0,dy:-hop(d,.1,2.1,8,14)});
  else{const k=ss(1,1.9,f),dx=40*hump(0,.3,.5,.9,f)-146*k,dy=-arc(1.9,2.9,f)*170-hop(f,.1,1.8,7,14);
   A.item('fox',{id:f<1.8?alt(f,4,'fx.run','fx.run2'):f<1.9?'fx.ready':f<2.9?'fx.jump':f<3.8?'fx.miss':'fx.up',dx,dy});}
  dust(A,1180,985,d,.2,1.2);dust(A,1030,985,f,2.9,3.6);
  if(A.on('bee'))A.item('bee',{id:m(be,.15,2.2)?alt(be,9,'bee.b','bee'):0,dx:m(be,0,2.4)?-Math.sin(be/2.4*Math.PI*2)*50:0,dy:m(be,0,2.4)?(Math.cos(be/2.4*Math.PI*2)-1)*44:0});else A.item('bee');
  word(A,'衝呀！',1180,560,hump(.3,.6,1.4,1.7,f),56,...gold);word(A,'差一點點！',880,570,hump(3.2,3.5,5.2,5.7,f),54,...red);}},
// 6 一次又一次
{bg:'bg.6',FT:6.4,sk:SK(1318,1004,.55),
 st:{fox:{img:'fx.tip',x:1000,y:994,s:.74,T:2.4,go:()=>{lst([.4,1.2],'heave');}},
  hog:{img:'hg',x:742,y:998,s:.76,ts:1.15,T:2.6,go:()=>{[.3,.9,1.5].forEach((t,i)=>later(t,()=>play('note',523+i*130)));}},
  bird:{img:'bd',x:1230,y:998,s:.76,ts:1.3,T:2.4,go:()=>{lst([.3,1],'tweet');}},
  bfly:{img:'bfly',x:736,y:560,s:.7,ts:1.35,T:2.8,go:()=>{lst([.3,1.2],'tweet');}}},
 fgo:()=>{[.3,1.7,3.1].forEach((t,i)=>{later(t,()=>play('hop'));later(t+.5,()=>play('note',523+i*130));});later(4.6,()=>play('tummy'));},
 draw(A){const d=A.e('fox'),h=A.e('hog'),b=A.e('bird'),bf=A.e('bfly'),f=A.f;
  cloud(A,'c1',760,350,.7);cloud(A,'c2',1240,420,.6);flower(A,'fw',872,992,.7);A.put('grape',1000,226,1.08,wig(bf,.8,2.2,4,8));A.seek();
  const J=[.3,1.7,3.1],j=J.find(t=>f>=t&&f<t+1);
  A.item('fox',{id:m(d,.2,2)?alt(d,2,'fx.tip','fx.up'):j!=null?(f<j+.2?'fx.ready':f<j+.85?'fx.jump':'fx.ready'):m(f,4.3,99)?'fx.miss':0,dy:-hop(d,.2,2,3,16)-(j!=null?arc(j+.2,j+.85,f)*110:0)});
  if(j!=null)dust(A,1000,985,f,j+.85,j+1);
  A.item('hog',{id:m(h,.2,2.3)?alt(h,1.7,'hg.cheer','hg.point'):m(f,.3,4.2)?alt(f,1.4,'hg.point','hg.cheer'):m(f,4.4,99)?'hg.ask':0});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bd.f','bd'):m(f,.3,4.2)?alt(f,4,'bd.f','bd'):0,dy:-hop(b,.2,1.6,2,56)});
  A.item('bfly',{id:m(bf,.15,2.4)?alt(bf,7,'bfly.b','bfly'):0,dx:m(bf,0,2.6)?arc(0,2.6,bf)*150:0,dy:m(bf,0,2.6)?-arc(0,2.6,bf)*130:0});
  ['一次！','兩次！','三次！'].forEach((t,i)=>word(A,t,[800,1200,800][i],560,hump(J[i]+.2,J[i]+.45,J[i]+1.1,J[i]+1.35,f),56,...[gold,blue,red][i]));}},
// 7 好累呀
{bg:'bg.7',FT:5.6,dark:false,sk:SK(1318,1004,.55),
 st:{fox:{img:'fx.sit',x:900,y:996,s:.74,T:2.6,go:()=>{lst([.3,1.2],'blow');}},
  hog:{img:'hg.fan',x:1234,y:998,s:.74,ts:1.1,T:2.6,go:()=>{lst([.3,.9,1.5],'puff');}},
  flask:{img:'flask',x:1070,y:996,s:.74,ts:1.2,T:2.6,go:()=>{lst([.3,.7,1.1],'wood',300);later(1.7,()=>play('blip'));}},
  bird:{img:'bd',x:722,y:998,s:.66,ts:1.4,T:2.4,go:()=>{lst([.4,1.1],'tweet');}}},
 fgo:()=>{later(.4,()=>play('tummy'));later(1.8,()=>play('tummy',1));later(3,()=>play('blow'));later(4,()=>play('tweet'));},
 draw(A){const d=A.e('fox'),h=A.e('hog'),fl=A.e('flask'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,360,.7);cloud(A,'c2',1230,430,.55);bfly(A,'bf',1180,680);A.put('grape',1000,226,1.08,0);A.seek();
  A.item('fox',{id:m(d,.2,2.2)?alt(d,2,'fx.sit2','fx.sit'):m(f,.3,99)?'fx.sit2':0,k:1+.03*Math.sin(Math.max(d,0)*7)*hump(.1,.4,2,2.4,d)});
  A.item('hog',{id:m(h,.2,2.2)?alt(h,4,'hg.fan2','hg.fan'):m(f,.3,4)?alt(f,3,'hg.fan2','hg.fan'):0});
  A.item('flask',{r:wig(fl,.2,1.6,16,16)});if(A.on('flask'))drop(A,1108,900,fl,1.5,2.4);
  A.item('bird',{id:m(b,.2,1.9)?alt(b,3,'bd.t','bd.s'):m(f,3,99)?'bd.t':0,dy:-hop(b,.2,1,1,24)});
  word(A,'咕嚕咕嚕！',900,560,hump(.5,.9,3,3.4,f),56,...red);word(A,'跳不動了',900,560,hump(3.4,3.8,5,5.5,f),54,...blue);}},
// 8 一定是酸的
{bg:'bg.8',FT:6.4,sk:SK(712,1004,.55),
 st:{fox:{img:'fx.huff',x:872,y:994,s:.74,T:2.4,go:()=>{lst([.3,1],'hey',300);},after(){return {x:1140,y:930,s:.54};}},
  lemon:{img:'lemon',x:1062,y:628,s:.9,ts:1,T:2.4,go:()=>{lst([.3,1],'squeak');},after(){return {x:1278,y:620,s:.66};}},
  grape:GR(),
  bird:{img:'bd',x:734,y:998,s:.74,ts:1.3,T:2.4,go:()=>{lst([.4,1.1],'tweet');}}},
 fgo:()=>{later(.3,()=>play('hey',260));lst([2.4,2.8,3.2,3.6,4,4.4],'wood',240);later(5,()=>play('owl'));},
 draw(A){const d=A.e('fox'),l=A.e('lemon'),g=A.e('grape'),b=A.e('bird'),f=A.f;
  cloud(A,'c1',760,360,.7);cloud(A,'c2',1240,420,.55);flower(A,'fw',1305,998,.7);
  A.item('grape',{r:wig(g,.2,2.1,7,7)});A.seek();
  {const v=ss(2.2,5,f);A.item('lemon',{dx:216*v,dy:-8*v-arc(.2,2,l)*30,r:wig(l,.2,2,8,9),k:(1+.08*arc(.2,1,l))*(1-.27*v)});}
  const w=ss(2.2,5,f),walk=m(f,2.2,5);
  A.item('fox',{id:f<0?(m(d,.2,2)?alt(d,1.6,'fx.huff2','fx.huff'):0):f<1.6?'fx.huff2':f<2.2?'fx.back':walk?alt(f,3.6,'fx.back','fx.back2'):'fx.back',dy:-hop(d,.2,1.4,2,14)-64*w-(walk?Math.abs(Math.sin(f*11))*8:0),dx:268*w,k:1-.27*w});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,3,'bd.t','bd.s'):m(f,2.4,99)?'bd.t':0,dy:-hop(b,.2,1,1,24)});
  word(A,'一定是酸的！',872,560,hump(.3,.6,2,2.3,f),54,...red);}},
// 9 真的嗎
{bg:'bg.9',FT:5.6,dark:true,sk:SK(712,1004,.55),
 st:{fox:{img:'fx.think',x:884,y:994,s:.74,T:2.6,go:()=>{lst([.4,1.4],'blip');}},
  wish:{img:'wish',x:1076,y:590,s:.9,ts:1,T:2.4,go:()=>{lst([.3,.8],'bell');}},
  hog:{img:'hg',x:1226,y:998,s:.76,ts:1.15,T:2.4,go:()=>{lst([.3,1],'hey',560);}},
  bird:{img:'bd',x:738,y:996,s:.66,ts:1.4,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{later(.4,()=>play('tummy'));later(2,()=>play('note',523));later(2.5,()=>play('note',659));later(3,()=>play('bell'));},
 draw(A){const d=A.e('fox'),w=A.e('wish'),h=A.e('hog'),b=A.e('bird'),f=A.f;
  twinkle(A,'s1',760,190);twinkle(A,'s2',1040,330);cloud(A,'c1',1180,230,.7);A.seek();
  A.item('wish',{id:m(w,.3,2)||f>=.6?'wish.h':0,dy:-arc(.2,2,w)*30,k:1+.08*arc(.2,1,w)+.1*arc(.6,1.6,f)});
  A.item('fox',{id:m(d,.2,2.2)?alt(d,1.4,'fx.think','fx.up'):m(f,.4,2)?'fx.shy':m(f,2,99)?'fx.ask':0});
  A.item('hog',{id:m(h,.2,2)?'hg.ask':m(f,.2,2.4)?'hg.ask':m(f,2.6,99)?'hg.cheer':0,dy:-hop(f,2.6,4,2,30)});
  A.item('bird',{id:m(b,.2,1.9)?alt(b,6,'bd.f','bd'):m(f,2.6,4.4)?alt(f,6,'bd.f','bd'):0,dy:-hop(b,.2,1.6,2,50)});
  if(f>=0)hearts(A,900,620,f,2.2,5);word(A,'我好想吃喔',884,560,hump(2,2.4,4.8,5.4,f),54,...gold);}},
// 10 熊奶奶
{bg:'bg.10',FT:5.4,sk:SK(712,1004,.55),
 st:{fox:{img:'fx.ask',x:874,y:996,s:.74,T:2.4,go:()=>{lst([.4,1.2],'blip');}},
  bear:{img:'br',x:1150,y:1002,s:.86,ts:1,T:2.6,go:()=>{later(.3,()=>play('hey',220));later(1,()=>play('hey',260));}},
  hog:{img:'hg',x:720,y:940,s:.66,ts:1.3,T:2.4,go:()=>{lst([.3,1],'hop');}}},
 fgo:()=>{later(.4,()=>play('blip'));later(1.6,()=>play('hey',240));later(2.6,()=>play('laugh'));later(3.6,()=>play('bell'));},
 draw(A){const d=A.e('fox'),br=A.e('bear'),h=A.e('hog'),f=A.f;
  cloud(A,'c1',760,200);cloud(A,'c2',1270,240,.65);bfly(A,'bf',760,520);A.seek();
  A.item('bear',{id:m(br,.2,2.2)?alt(br,2.4,'br.wave','br.wave2'):m(f,1.6,99)?(f<4.6?alt(f,2,'br.wave','br.wave2'):'br.wave'):0});
  A.item('hog',{id:m(h,.2,2)?'hg.wow':m(f,2.6,99)?'hg.cheer':0,dy:-hop(h,.2,1.4,2,30)-hop(f,2.8,4.4,2,30)});
  A.item('fox',{id:m(d,.2,2)?alt(d,2,'fx.shy','fx.ask'):m(f,.2,2.6)?'fx.ask':m(f,2.6,99)?'fx.yay':0,dy:-hop(f,2.8,4.4,2,36)});
  if(f>=0)hearts(A,1000,640,f,2.8,5);word(A,'請幫幫我',874,560,hump(.3,.7,1.6,1.9,f),54,...blue);word(A,'沒問題！',1130,500,hump(1.8,2.1,4.6,5.2,f),56,...red);}},
// 11 一起摘葡萄
{bg:'bg.11',FT:6,sk:SK(712,1004,.55),
 st:{grape:{img:'grape',x:932,y:430,s:.8,T:2.4,go:()=>{lst([.3,.9],'bell');},after(){return {x:868,y:852,s:.3};}},
  bear:{img:'br.reach',x:1150,y:1002,s:1.04,ts:1,T:2.6,go:()=>{lst([.4,.9,1.4],'clank');}},
  fox:{img:'fx.hold',x:868,y:996,s:.74,T:2.4,go:()=>{lst([.4,1.2],'hey',480);}},
  bird:{img:'bd.f',x:728,y:520,s:.62,ts:1.4,T:2.6,go:()=>{lst([.3,1.2],'tweet');}}},
 fgo:()=>{later(.6,()=>play('clank'));later(1.2,()=>play('page'));later(2,()=>play('pop'));later(2.7,()=>play('laugh'));later(3.6,()=>play('bell'));},
 draw(A){const g=A.e('grape'),br=A.e('bear'),d=A.e('fox'),b=A.e('bird'),f=A.f,q=A.q('grape'),fall=ss(1.1,2,f),in_=f>=2;
  cloud(A,'c1',760,380,.7);bfly(A,'bf',722,700);A.seek();
  // 掛著葡萄的藤
  {const c=A.c;c.save();c.strokeStyle='#4f7660';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(1010,206);c.quadraticCurveTo(1004,320,986,372);if(!in_)c.quadraticCurveTo(968,428,932,434);c.stroke();c.restore();}
  if(!q.on)A.item('grape');else if(!in_)A.item('grape',{r:wig(g,.2,2.1,7,7),dx:-64*fall,dy:(850-420)*fall*fall,k:1-.45*fall});
  A.item('fox',{id:in_?'fx.full':m(d,.2,2)?alt(d,2,'fx.hold','fx.full').replace('fx.full','fx.hold'):0,dy:-hop(d,.2,1.6,2,24)-hop(f,2.2,3.8,3,34)});
  A.item('bear',{id:m(br,.2,2.2)?alt(br,3,'br.snip','br.reach'):m(f,.3,1.3)?alt(f,4,'br.snip','br.reach'):m(f,1.3,2.4)?'br.snip':m(f,2.4,99)?'br.wave':0});
  A.item('bird',{id:alt(A.t,4,'bd.f','bd'),dx:m(b,0,2.4)?Math.sin(b/2.4*Math.PI*2)*54:0,dy:m(b,0,2.4)?(Math.cos(b/2.4*Math.PI*2)-1)*50:0});
  if(f>=0)sparks(A,868,860,f,2,3.6,80);word(A,'喀嚓！',860,330,hump(.7,.9,1.5,1.8,f),60,...gold);word(A,'接住了！',868,540,hump(2.2,2.5,5,5.6,f),56,...red);}},
// 12 好甜喔
{bg:'bg.12',FT:6,sk:SK(1322,1004,.5),
 st:{fox:{img:'fx.eat',x:866,y:994,s:.74,T:2.4,go:()=>{lst([.3,.8,1.3],'yum');}},
  hog:{img:'hg.eat',x:726,y:990,s:.7,ts:1.2,T:2.4,go:()=>{lst([.5,1.1],'yum');}},
  bear:{img:'br',x:1176,y:1002,s:.84,ts:1,T:2.6,go:()=>{later(.4,()=>play('yum'));later(1.3,()=>play('laugh'));}},
  basket:{img:'basket.f',x:1018,y:1000,s:.78,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'hop');}}},
 fgo:()=>{lst([.3,.8],'yum');later(1.6,()=>play('laugh'));[2.4,2.9,3.4].forEach((t,i)=>later(t,()=>play('note',523+i*130)));later(4.2,()=>play('bell'));},
 draw(A){const d=A.e('fox'),h=A.e('hog'),br=A.e('bear'),bk=A.e('basket'),f=A.f;
  cloud(A,'c1',760,370,.7);cloud(A,'c2',1240,420,.6);bfly(A,'bf',730,620);A.put('grape.s',740,248,1.1);A.put('grape.s',1262,252,1.1);A.seek();
  A.item('bear',{id:m(br,.2,2.2)?alt(br,1.6,'br.eat','br'):m(f,.4,99)?(f<4?alt(f,1.4,'br.eat','br'):'br.eat'):0});
  A.item('fox',{id:m(d,.2,2.2)?alt(d,3,'fx.eat2','fx.eat'):m(f,.3,4)?alt(f,2.4,'fx.eat2','fx.eat'):f>=4?'fx.eat2':0,dy:-hop(f,4,5.2,2,24)});
  A.item('hog',{id:m(h,.2,2.2)?alt(h,3,'hg.cheer','hg.eat'):0,dy:-hop(h,.2,1.4,2,24)-hop(f,3,5,3,28)});
  A.item('basket',{dy:-hop(bk,.2,1.4,2,36),r:wig(bk,.2,1.6,8,12)});
  if(A.on('basket'))[[0,0],[1,.2],[2,.4]].forEach(([i,t])=>{if(m(bk,.3+t,1.3+t)){const k=bk-.3-t;A.put('berry',1018+(i-1)*70*k,915-Math.sin(k*Math.PI)*120,.9);}});
  if(f>=0){hearts(A,940,650,f,1.6,5.6);}word(A,'好甜喔！',866,560,hump(.6,1,3,3.4,f),58,...red);word(A,'一點也不酸！',1000,500,hump(3.4,3.8,5.6,6,f),56,...gold);}}
]});}

START();
