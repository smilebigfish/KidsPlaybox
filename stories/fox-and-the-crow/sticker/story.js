// 《狐狸和烏鴉》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 crow.js、fox.js、pr.js、people.js、bg.js
// 規矩：角色不轉零件，換整張姿勢
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*46,y-k*180,.7+k*.4));}};
const steam=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('steam',x+(i-1)*34+Math.sin(k*6+i)*8,y-k*60,.55+k*.4));}};
const fallP=(A,t,a,b,id,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-i*.14)/(b-a-1));if(k<=0||k>=1)return;fade(A,hump(0,.1,.8,1,k),()=>A.put(id,x+Math.sin(k*8+i)*36,lerp(y0,y1,k),1.1,Math.sin(k*7+i*2)*60));});};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const drops=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.4+i/6)%1,d=i<3?-1:1,j=i%3;fade(A,hump(a,a+.1,b-.2,b,t)*(1-k*k),()=>A.put('drop',x+d*(20+k*r*(.6+j*.3)),y-Math.sin(k*Math.PI)*(40+j*24)+k*30,.7,d*k*60));}};
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
// 翅膀搧風的線
const lines=(A,c,f)=>{const k=Math.max(hump(.3,.5,1.7,2,c),hump(.3,.5,2.3,2.6,f));if(k<=0)return;fade(A,k,()=>{A.lines(1240,470,1,'#fffaf0',-.6,.6);A.lines(930,470,1,'#fffaf0',2.6,3.7);});};
const M={img:'snail',hap:'snail.h'},sk=(x,y,s=.6)=>({...M,x,y,s});
const cloud=(A,n,x,y,s=.5)=>A.sc(n,'cl',x+Math.sin(A.t*.1+x)*14,y,s,{id2:'cl.b',hop:20,fx:['puff']});
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{hop:40,fx:['tweet'],id2:'bird.b'});
const bfly=(A,n,x,y,s=.6)=>A.sc(n,'bf',x,y+Math.sin(A.t*2+x)*6,s,{id2:'bf2',hop:40,fx:['blip']});
const sun=(A,n,x,y,s=.55)=>A.sc(n,'sun',x,y,s,{swing:12,fx:['bell']});
const ffly=(A,n,x,y,s=.6)=>A.sc(n,'ff',x+Math.sin(A.t*.8+x)*10,y+Math.sin(A.t*1.3+y)*8,s,{id2:'ff.2',hop:30,fx:['bell']});
const star=(A,n,x,y,s=1)=>A.sc(n,'spark',x,y,s,{hop:20,fx:['bell']});
const flap=(e,sp,u,d)=>Math.floor(e*sp)%2?d:u;
const path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const scr=()=>(window.innerWidth||0);
// 烏鴉一律面向左，停在 y 594 的樹枝上；狐狸面向右
const CX=1090,CY=594;
const cq=(img,o={})=>({img,x:CX,y:CY,s:1,T:2.6,go:()=>{lst([.3,.8],'quack');},...o});
BOOK({side:'#dcead8',tray:'#7fa8c4',pages:[
// 1 香香的起司
{bg:'bg.1',FT:5.4,sk:sk(1322,1000),
 st:{crow:{img:'cr.perch',x:1205,y:982,s:.92,T:2.4,go:()=>{lst([.3,.8],'quack');lst([1.3],'hop');}},
  cheese:{img:'cheese',x:998,y:958,s:1.3,ts:1.6,T:2.2,go:()=>{lst([.3],'pop');lst([.9],'bell');}},
  basket:{img:'basket',x:852,y:902,s:.82,T:2.4,go:()=>{lst([.3],'wood',300);lst([1.6],'wood',220);}},
  sparrow:{img:'s.sit',x:714,y:908,s:.72,ts:1.2,T:2.4,go:()=>{lst([.3,.6,1.1],'tweet');}}},
 fgo:()=>{lst([.5,1.1],'hop');lst([1.7],'pop');lst([2.2],'tweet');lst([3],'quack');lst([4.4],'win');},
 draw(A){const c=A.e('crow'),h=A.e('cheese'),b=A.e('basket'),p=A.e('sparrow'),f=A.f;
  sun(A,'su',760,170);cloud(A,'c1',1150,240,.55);bfly(A,'bf',700,560,.55);bird(A,'bd',1270,420,.5);A.seek();
  A.item('sparrow',{id:m(p,.3,1.8)||m(f,2,3.4)?flap(Math.max(p,f),6,'s.flap','s.chirp'):f>=3.4?'s.chirp':0,dy:-hopA(p,.3,1.5,2,34)-hopA(f,2,3.2,2,30)});
  A.item('basket',{id:m(b,.3,1.8)?'basket.o':0,dy:-hopA(b,.3,.9,1,18),r:wig(b,1.7,2.2,4,26)});
  const[dx,dy]=path(f,[[.4,0,0],[1.5,-112,-22]]);
  A.item('cheese',{id:m(h,.3,1.9)?'cheese.s':0,dy:-hopA(h,.3,1.3,2,30),k:f>=1.6?.001:1});
  A.item('crow',{id:m(c,.3,1.6)?flap(c,7,'cr.flyU','cr.flyD'):m(f,.4,1.5)?flap(f,7,'cr.flyU','cr.flyD'):m(f,1.5,1.7)?'cr.put':m(f,1.7,3.2)?'cr.hold':f>=3.2?'cr.holdH':0,dx:f<0?0:dx,dy:(f<0?0:dy)-hopA(c,.3,1.7,2,60)-hopA(f,.4,1.5,2,70)-hopA(f,3.2,4.2,2,40)});
  if(A.on('cheese')){steam(A,998,880,h,.3,2.1);sparks(A,998,905,h,.3,1.8,70);}
  word(A,'嘎嘎！',1190,650,hump(.3,.6,1.7,2.2,c),48,...blue);word(A,'香香的！',990,760,hump(.5,.8,1.8,2.2,h),44,...gold);
  word(A,'哇，起司！',960,640,hump(1.9,2.2,4.6,5.2,f),56,...gold);}},
// 2 飛上大樹
{bg:'bg.2',FT:5.4,sk:sk(905,1000),
 st:{crow:cq('cr.hold',{go:()=>{lst([.3,.6,.9],'puff');lst([1.4],'quack');}}),
  squirrel:{img:'q.sit',x:768,y:985,s:.92,T:2.4,go:()=>{lst([.3],'squeak');lst([.9],'hop');}},
  shroom:{img:'shroom',x:1240,y:990,s:1.05,ts:1.4,T:2.2,go:()=>{lst([.3],'pop');lst([.9],'blip');}},
  bee:{img:'bee',x:970,y:800,s:.85,ts:1.25,T:2.6,go:()=>{lst([.3,.8,1.3],'blip');}}},
 fgo:()=>{lst([.4,.8,1.2],'puff');lst([1.8],'quack');lst([2.6],'squeak');lst([4.4],'win');},
 draw(A){const c=A.e('crow'),q=A.e('squirrel'),h=A.e('shroom'),b=A.e('bee'),f=A.f;
  cloud(A,'c1',760,200,.6);cloud(A,'c2',900,370,.4);bird(A,'bd',720,480,.55);A.seek();
  A.item('crow',{id:m(c,.3,1.8)?flap(c,6,'cr.holdU','cr.holdD'):m(f,.3,2)?flap(f,6,'cr.holdU','cr.holdD'):f>=2?'cr.holdH':0,dy:-hopA(c,.3,1.5,2,30)-hopA(f,.3,2,3,46)});
  A.item('squirrel',{id:m(q,.3,1.9)||m(f,2.4,4.2)?'q.cheer':0,dy:-hopA(q,.3,1.7,2,50)-hopA(f,2.4,4.2,3,44)});
  A.item('shroom',{id:m(h,.3,1.7)||m(f,3,9)?'shroom.b':0,r:wig(h,.3,1.7,9,11),dy:-hopA(f,3,4,2,26)});
  const circ=(e,a,z,rx,ry)=>m(e,a,z)?[Math.sin((e-a)/(z-a)*6.2832)*rx,-(1-Math.cos((e-a)/(z-a)*6.2832))*ry]:[0,0];
  const[bx,by]=circ(b,.3,2.3,90,55),[fx,fy]=circ(f,2,4.6,110,60);
  A.item('bee',{id:m(b,.2,2.3)||m(f,2,4.6)?flap(Math.max(b,f),12,'bee','bee2'):0,dx:bx+fx,dy:by+fy+(A.on('bee')?Math.sin(A.t*3)*4:0)});
  word(A,'高高的！',880,380,hump(2,2.3,4.4,5,f),52,...blue);word(A,'好大喔！',790,800,hump(.3,.6,1.8,2.2,q),42,...sage);
  if(A.on('crow'))sparks(A,990,470,f,2.2,5,90);}},
// 3 狐狸來了
{bg:'bg.3',FT:6,sk:sk(1330,880,.55),
 st:{fox:{img:'fx.stand',x:928,y:986,s:.95,T:2.6,go:()=>{lst([.3],'blow');lst([1.2],'blow');lst([1.9],'hey',500);}},
  butterfly:{img:'bf',x:1210,y:690,s:.85,ts:1.3,T:2.4,go:()=>{lst([.3,.9],'blip');}},
  pot:{img:'fp',x:696,y:992,s:.85,T:2.2,go:()=>{lst([.3],'bell');}},
  leaves:{img:'lv',x:1210,y:964,s:.8,T:2.4,go:()=>{lst([.3],'blow');lst([1.3],'puff');}}},
 fgo:()=>{lst([.5,1.4],'blow');lst([1,1.4,1.8,2.2],'wood',260);lst([3.2],'hey',520);lst([4],'blow');lst([5.2],'win');},
 draw(A){const x=A.e('fox'),b=A.e('butterfly'),p=A.e('pot'),l=A.e('leaves'),f=A.f;
  A.sc('o1','mu.peek',690,712,.52,{id2:'mu.hide',hop:20,fx:['squeak']});bird(A,'bd',760,330,.6);bird(A,'bd2',1250,260,.5);A.seek();
  const[fx]=path(f,[[.9,0,0],[2.6,64,0]]),walking=m(f,.9,2.6),sn=m(x,.3,2.3);
  A.item('pot',{id:m(p,.3,1.8)||m(f,4,9)?'fp.n':0,r:wig(p,.3,1.8,7,10)});
  A.item('leaves',{id:m(l,.3,1.8)?'lv.f':0,dy:-hopA(l,.3,1,1,14)});
  A.item('fox',{id:sn?flap(x,2.2,'fx.sniff','fx.sniff2'):m(f,.3,.9)?'fx.sniff':walking?flap(f,5,'fx.walk','fx.walk2'):m(f,2.6,3.8)?'fx.sniff2':f>=3.8?'fx.sniff':0,dx:f<0?0:fx,dy:-(walking?Math.abs(Math.sin(f*7.8))*14:0)-hopA(x,1.8,2.3,1,18)});
  A.item('butterfly',{id:m(b,.3,2)||m(f,.3,5)?flap(Math.max(b,f),9,'bf','bf2'):0,dx:(m(b,.3,2)?Math.sin((b-.3)*3.7)*-90:0)+(m(f,.6,4)?Math.sin((f-.6)*1.85)*-130:0),dy:-hopA(b,.3,2,1,100)-hopA(f,.6,4,1,130)});
  if(A.on('fox')){const k=m(x,.3,2.3)?x:f;if(k>=0)[0,1,2].forEach(i=>{const t=((k-.3)*.7+i/3)%1;fade(A,Math.sin(t*Math.PI)*hump(.3,.7,4.4,5,k),()=>A.put('steam',lerp(1340,1040,t),740+i*22+Math.sin(t*9)*14,.9,-70));});}
  word(A,'好香喔！',990,600,Math.max(hump(1.2,1.5,2.2,2.6,x),hump(2.7,3,5.4,5.9,f)),54,...gold);word(A,'咕嚕咕嚕',760,660,hump(.3,.6,1,1.3,x),40,...sage);}},
// 4 抬頭一看
{bg:'bg.4',FT:5.6,sk:sk(690,1000),
 st:{crow:cq('cr.hold',{go:()=>{lst([.9],'quack');}}),
  fox:{img:'fx.up',x:808,y:986,s:.93,T:2.6,go:()=>{lst([.3],'hey',600);lst([.9],'hop');}},
  frog:{img:'f.sit',x:1228,y:962,s:.62,ts:1.2,T:2.4,go:()=>{lst([.3],'quack');lst([.8],'hop');}},
  flower:{img:'sf',x:1040,y:996,s:.6,ts:1.2,T:2.4,go:()=>{lst([.3],'bell');}}},
 fgo:()=>{lst([.5],'hey',560);lst([1.6],'gulu');lst([2.6],'tummy');lst([3.6],'quack');lst([4.6],'win');},
 draw(A){const c=A.e('crow'),x=A.e('fox'),g=A.e('frog'),w=A.e('flower'),f=A.f;
  sun(A,'su',700,135);cloud(A,'c1',950,230,.5);A.seek();
  A.item('crow',{id:m(c,.3,1)?'cr.holdL':m(c,1,1.8)?'cr.holdQ':m(f,.6,2.6)?'cr.holdL':f>=2.6?'cr.holdH':0,dy:-hopA(c,1,1.8,1,16)-hopA(f,2.8,3.6,2,20)});
  A.item('flower',{id:m(w,.3,2)||m(f,3,9)?'sf.happy':0,r:wig(w,.3,2,9,7)});
  A.item('frog',{id:m(g,.3,1.9)?'f.jump':m(f,3.4,4.6)?'f.jump':0,dy:-hopA(g,.3,1.9,2,90)-hopA(f,3.4,4.6,1,80)});
  A.item('fox',{id:m(x,.3,2.2)?'fx.point':m(f,.3,1.5)?'fx.point':m(f,1.5,2.5)?'fx.up2':m(f,2.5,4.2)?'fx.rumble':f>=4.2?'fx.up2':0,dy:-hopA(x,.6,1.6,2,32)-hopA(f,.4,1,1,28)});
  word(A,'樹上有起司！',880,640,hump(.5,.8,2,2.4,x),46,...gold);word(A,'好想吃喔！',880,640,hump(.8,1.1,2.4,2.8,f),52,...gold);word(A,'咕嚕……',930,780,hump(2.7,3,4,4.4,f),46,...sage);}},
// 5 想個好辦法
{bg:'bg.5',FT:5.6,sk:sk(690,1000),
 st:{fox:{img:'fx.think',x:850,y:978,s:.95,T:2.6,go:()=>{lst([.3],'hey',380);lst([1.4],'hey',460);}},
  bubble:{img:'bubble',x:1035,y:610,s:.95,T:2.2,go:()=>{lst([.3],'pop');lst([1],'pop');}},
  owl:{img:'owl',x:712,y:448,s:1.05,ts:1.2,T:2.4,go:()=>{lst([.3],'owl');}},
  fish:{img:'fish',x:1218,y:938,s:.9,ts:1.3,T:2.4,go:()=>{lst([.3],'water');lst([1.4],'dip');}}},
 fgo:()=>{lst([.5],'hey',360);lst([1.6],'pop');lst([2.4],'bell');lst([2.6],'laugh');lst([4.6],'win');},
 draw(A){const x=A.e('fox'),b=A.e('bubble'),o=A.e('owl'),h=A.e('fish'),f=A.f;
  cloud(A,'c1',1180,150,.55);A.sc('df','dfly',1170,720+Math.sin(A.t*2.2)*10,.75,{id2:'dfly2',hop:50,fx:['blip']});A.sc('rd','rd',650,880,.55,{swing:10,fx:['blow']});A.seek();
  A.item('owl',{id:m(o,.3,2)||m(f,2.6,4.4)?flap(Math.max(o,f),3,'owl.b','owl'):0,dy:-hopA(o,.3,1.4,2,28)});
  A.item('bubble',{id:m(b,.3,1.8)||m(f,1.4,2.4)?'bubble.b':0,k:1+.12*hump(.3,.7,1.1,1.6,b)+.14*hump(1.4,1.9,2.2,2.8,f),dy:Math.sin(A.t*1.8)*(A.on('bubble')?6:0)});
  const jump=Math.max(0,m(h,.3,1.6)?Math.sin((h-.3)/1.3*Math.PI):0);
  A.item('fish',{id:m(h,.3,1.9)||m(f,3,4.6)?'fish.b':0,dy:-jump*170-hopA(f,3,4.2,1,150),r:m(h,.3,1.6)?lerp(34,-34,(h-.3)/1.3):0});
  A.item('fox',{id:m(x,.3,1.4)?'fx.think2':m(x,1.4,2.3)?'fx.up':m(f,.3,1.4)?'fx.think2':m(f,1.4,2.2)?'fx.think':m(f,2.2,4)?'fx.idea':f>=4?'fx.sly':0,dy:-hopA(f,2.3,3.2,2,40)});
  if(A.on('fish'))drops(A,1218,930,h,.3,1.6,70);
  word(A,'嗯……',760,640,Math.max(hump(.3,.6,1.6,2,x),hump(.3,.6,1.8,2.1,f)),46,...sage);word(A,'有了！',800,620,hump(2.3,2.6,5,5.5,f),66,...gold);if(A.on('fox'))sparks(A,860,700,f,2.3,4.4,120);}},
// 6 好漂亮的羽毛
{bg:'bg.6',FT:5.6,sk:sk(1010,1000),
 st:{fox:{img:'fx.praise',x:805,y:986,s:.93,T:2.6,go:()=>{lst([.3],'hey',620);lst([1.2],'hop');}},
  crow:cq('cr.hold'),
  butterfly:{img:'bf',x:760,y:440,s:.8,ts:1.3,T:2.4,go:()=>{lst([.3,.9],'blip');}},
  rose:{img:'rs',x:1215,y:994,s:.85,T:2.4,go:()=>{lst([.3],'bell');}}},
 fgo:()=>{lst([.4],'hey',600);lst([1.6],'bell');lst([2.4],'quack');lst([3],'blow');lst([4.6],'win');},
 draw(A){const x=A.e('fox'),c=A.e('crow'),b=A.e('butterfly'),w=A.e('rose'),f=A.f;
  cloud(A,'c1',800,190,.6);bird(A,'bd',720,620,.5);A.seek();
  A.item('rose',{id:m(w,.3,2)||m(f,3,9)?'rs.t':0,r:wig(w,.3,1.8,5,9)});
  A.item('crow',{id:m(c,.3,2)?'cr.holdH':m(f,1,2.2)?'cr.holdL':m(f,2.2,3)?'cr.holdQ':f>=3?'cr.holdH':0,k:1+.07*hump(.3,.8,1.8,2.3,c)+.08*hump(3,3.6,4.8,5.4,f),dy:-hopA(c,.3,1.2,1,18)});
  A.item('fox',{id:m(x,.3,2.3)?flap(x,2.4,'fx.praise2','fx.praise'):m(f,.3,3)?flap(f,2.4,'fx.praise','fx.praise2'):f>=3?'fx.praise':0,dy:-hopA(x,.4,1.6,2,20)-hopA(f,.4,2,2,22)});
  const ang=Math.max(0,m(b,.3,2.3)?(b-.3)/2*6.2832:0);
  A.item('butterfly',{id:m(b,.2,2.3)||m(f,.2,5)?flap(Math.max(b,f),9,'bf','bf2'):0,dx:Math.sin(ang)*80+(m(f,.6,4.6)?Math.sin((f-.6)/4*6.2832)*110:0),dy:-(1-Math.cos(ang))*60-hopA(f,.6,4.6,1,90)});
  if(A.on('crow')){sparks(A,1060,440,c,.3,2.2,110);sparks(A,1070,450,f,3,5.6,140);}
  word(A,'你好漂亮喔！',850,620,Math.max(hump(.3,.6,2,2.4,x),hump(.3,.6,2.2,2.6,f)),50,...gold);word(A,'真的嗎？嘿嘿',1060,270,Math.max(hump(.5,.8,2,2.4,c),hump(2.8,3.1,4.8,5.3,f)),42,...blue);}},
// 7 好大的翅膀
{bg:'bg.7',FT:5.8,sk:sk(690,1000),
 st:{crow:cq('cr.hold',{go:()=>{lst([.3,.8,1.3],'puff');}}),
  fox:{img:'fx.stand',x:815,y:986,s:.93,T:2.6,go:()=>{lst([.3],'hey',580);lst([.9,1.3,1.7],'wood',520);}},
  sparrow:{img:'s.sit',x:1222,y:965,s:.82,ts:1.2,T:2.4,go:()=>{lst([.3,.7],'tweet');}},
  cloud:{img:'cl',x:770,y:310,s:.95,T:2.4,go:()=>{lst([.4],'blow');}}},
 fgo:()=>{lst([.4,.9,1.4,1.9],'puff');lst([2.6,2.9,3.2,3.5],'wood',540);lst([3],'hey',640);lst([5],'win');},
 draw(A){const c=A.e('crow'),x=A.e('fox'),p=A.e('sparrow'),l=A.e('cloud'),f=A.f;
  sun(A,'su',1250,150);bird(A,'bd',760,480,.55);A.seek();
  A.item('cloud',{id:m(l,.3,2)||m(f,.4,3)?'cl.b':0,dx:wig(l,.3,2,14,5),k:1+.08*hump(.4,.9,1.6,2.1,l)});
  A.item('crow',{id:m(c,.3,2.1)?flap(c,4,'cr.holdW','cr.holdD'):m(f,.3,2.6)?flap(f,4,'cr.holdU','cr.holdD'):f>=2.6?'cr.holdW':0,dy:-hopA(c,.3,1.9,3,22)-hopA(f,.3,2.6,4,36)});
  A.item('sparrow',{id:m(p,.3,1.8)?flap(p,6,'s.flap','s.chirp'):m(f,3,5)?'s.chirp':0,r:wig(p,.3,1.8,8,8),dy:-hopA(p,.3,1.2,2,30)});
  A.item('fox',{id:m(x,.3,.9)?'fx.cheer':m(x,.9,2.2)?flap(x,5,'fx.clap','fx.clap2'):m(f,.4,2.6)?'fx.cheer':m(f,2.6,4.6)?flap(f,5,'fx.clap','fx.clap2'):f>=4.6?'fx.cheer':0,dy:-hopA(x,.3,.9,1,30)-hopA(f,.6,2.4,3,26)});
  if(A.on('crow'))lines(A,c,f);
  word(A,'好大的翅膀！',850,640,Math.max(hump(.3,.6,1.9,2.3,x),hump(.4,.7,2.4,2.8,f)),50,...gold);word(A,'看我的！',1090,280,Math.max(hump(.3,.6,1.8,2.2,c),hump(2.9,3.2,5,5.5,f)),46,...blue);}},
// 8 唱首歌吧
{bg:'bg.8',FT:5.8,sk:sk(690,1000),
 st:{fox:{img:'fx.ask',x:805,y:986,s:.93,T:2.6,go:()=>{lst([.3],'hey',520);lst([1.3],'hey',600);}},
  crow:cq('cr.hold',{go:()=>{lst([.5],'hey',300);}}),
  squirrel:{img:'q.sit',x:1232,y:990,s:.85,T:2.4,go:()=>{lst([.3],'squeak');lst([.9],'hop');}},
  stump:{img:'stump',x:1035,y:992,s:.82,T:2.4,go:()=>{lst([.3],'wood',260);lst([.8],'bell');}}},
 fgo:()=>{lst([.4],'hey',520);tune(1.4,[523,659,784]);lst([3],'hey',320);lst([4.8],'win');},
 draw(A){const x=A.e('fox'),c=A.e('crow'),q=A.e('squirrel'),s=A.e('stump'),f=A.f;
  cloud(A,'c1',760,230,.55);ffly(A,'f1',700,640);ffly(A,'f2',1180,760);A.seek();
  A.item('stump',{id:m(s,.3,2)||m(f,2,9)?'stump.f':0,r:wig(s,.3,1,3,24)});
  A.item('squirrel',{id:m(q,.3,1.9)||m(f,4.2,9)?'q.cheer':0,dy:-hopA(q,.3,1.7,2,44)-hopA(f,4.2,5,2,30)});
  A.item('crow',{id:m(c,.3,2)?'cr.holdC':m(f,1,2.6)?'cr.holdQ':f>=2.6?'cr.holdC':0,dy:-hopA(c,.3,.9,1,14)});
  A.item('fox',{id:m(x,.3,1.3)?'fx.bow':m(x,1.3,2.3)?'fx.ask':m(f,.3,1.4)?'fx.bow':m(f,1.4,3)?'fx.ask':f>=3?'fx.listen':0,dy:-hopA(x,1.3,1.8,1,16)});
  if(A.on('fox'))notes(A,800,700,f,3,5.6);if(A.on('crow'))notes(A,940,400,f,2.6,5);
  word(A,'唱歌給我聽嘛！',870,650,Math.max(hump(.3,.6,1.9,2.3,x),hump(.3,.6,2.6,3,f)),46,...gold);word(A,'要唱嗎？',1080,270,Math.max(hump(.3,.6,1.8,2.2,c),hump(3.2,3.5,5,5.6,f)),46,...blue);}},
// 9 啊——掉下來了
{bg:'bg.9',FT:5.6,sk:sk(690,1000),
 st:{crow:cq('cr.hold',{go:()=>{lst([.4,.9],'hey',300);}}),
  fox:{img:'fx.up',x:868,y:986,s:.93,T:2.4,go:()=>{lst([.3],'hey',600);}},
  note:{img:'tune',x:728,y:540,s:1.05,ts:1.2,T:2.4,go:()=>{tune(.3,[523,659,784,659]);}},
  squirrel:{img:'q.sit',x:1232,y:990,s:.85,T:2.4,go:()=>{lst([.3],'squeak');}}},
 fgo:()=>{tune(.5,[392,523]);tune(1.4,[659,784,880]);lst([1.7],'dip');lst([2.5],'pop');lst([3],'laugh');lst([3.6],'hey',300);lst([4.8],'win');},
 draw(A){const c=A.e('crow'),x=A.e('fox'),n=A.e('note'),q=A.e('squirrel'),f=A.f;
  cloud(A,'c1',1180,250,.5);ffly(A,'f1',676,720);ffly(A,'f2',1150,720);A.seek();
  A.item('note',{r:wig(n,.3,2,18,8),dy:-hopA(n,.3,2,3,34)+(A.on('note')?Math.sin(A.t*2)*6:0)});
  A.item('squirrel',{id:m(q,.3,1.9)||m(f,2,9)?'q.cheer':0,dy:-hopA(q,.3,1.5,2,40)-hopA(f,2.4,3.4,2,40)});
  A.item('crow',{id:m(c,.3,1)?'cr.holdC':m(c,1,1.9)?'cr.holdH':m(f,.3,1)?'cr.holdC':m(f,1,1.6)?'cr.holdH':m(f,1.6,3.4)?'cr.sing2':m(f,3.4,4)?'cr.oh':f>=4?'cr.wow':0,dy:-hopA(f,1.6,2.2,1,20)});
  A.item('fox',{id:m(x,.3,2)?'fx.catch':m(f,.3,1.6)?'fx.listen':m(f,1.6,2.6)?'fx.catch':f>=2.6?'fx.got':0,dy:-hopA(x,.3,1.2,1,20)-hopA(f,2.6,3.4,2,30)});
  if(A.on('crow')&&m(f,1.6,2.6)){const k=(f-1.6);const t=clamp(k);A.put('cheese',lerp(980,952,t),lerp(470,842,t*t),1,t*250);}
  if(A.on('crow'))notes(A,930,380,f,1.6,3.2);
  word(A,'啊——',800,420,hump(1.6,1.8,2.8,3.2,f),76,...gold);word(A,'清清喉嚨',1090,270,hump(.3,.6,1.5,1.9,c),40,...blue);
  word(A,'我的起司！',1090,270,hump(3.7,4,5.4,6,f),48,...blue);}},
// 10 啊嗚一口
{bg:'bg.10',FT:6,sk:sk(690,1000),
 st:{fox:{img:'fx.got',x:840,y:986,s:.95,T:2.6,go:()=>{lst([.3],'yum');lst([1.3],'yum');}},
  crow:cq('cr.wow',{go:()=>{lst([.3,.7],'quack');lst([1],'puff');}}),
  frog:{img:'f.sit',x:1225,y:962,s:.64,ts:1.2,T:2.4,go:()=>{lst([.3],'quack');lst([.8],'hop');}},
  lantern:{img:'lt',x:718,y:404,s:1,ts:1.3,T:2.4,go:()=>{lst([.3],'bell');}}},
 fgo:()=>{lst([.8,1.4],'yum');lst([2.2],'gulu');lst([3.2],'hey',480);lst([4],'hey',300);lst([5.2],'win');},
 draw(A){const x=A.e('fox'),c=A.e('crow'),g=A.e('frog'),l=A.e('lantern'),f=A.f;
  star(A,'s1',860,250);star(A,'s2',760,200,.8);A.sc('sh','shroom',1040,996,.62,{id2:'shroom.b',hop:20,fx:['pop']});ffly(A,'f1',1140,780);A.seek();
  A.item('lantern',{id:m(l,.3,2)||m(f,1,9)?'lt.on':0,r:wig(l,.3,2,11,5)});
  A.item('crow',{id:m(c,.3,1.8)?flap(c,6,'cr.wow','cr.oh'):m(f,.3,2.4)?'cr.oh':f>=2.4?'cr.sad':0,dy:-hopA(c,.3,1.2,2,30)});
  A.item('frog',{id:m(g,.3,1.9)||m(f,1.8,3)?'f.jump':0,dy:-hopA(g,.3,1.9,2,90)-hopA(f,1.8,3,1,80)});
  const[fx]=path(f,[[3.6,0,0],[5,-46,0]]);
  A.item('fox',{id:m(x,.3,1.1)?'fx.eat':m(x,1.1,2.2)?'fx.eat2':m(f,.6,1.2)?'fx.eat':m(f,1.2,2)?'fx.eat2':m(f,2,3)?'fx.yum':m(f,3,5.2)?flap(f,3,'fx.wave','fx.wave2'):f>=5.2?'fx.glad':0,dx:f<0?0:fx,dy:-hopA(x,.4,2,3,12)});
  if(A.on('fox'))hearts(A,860,760,f,2,3.6);
  word(A,'啊嗚！',1030,690,Math.max(hump(.3,.5,1.2,1.5,x),hump(.6,.8,1.7,2,f)),60,...gold);word(A,'哎呀！',1090,270,hump(.3,.6,1.6,2,c),52,...blue);
  word(A,'要先想一想喔！',870,640,hump(3,3.3,5.6,6.2,f),48,...gold);}},
// 11 烏鴉難過了
{bg:'bg.11',FT:6,dark:1,sk:sk(690,1000),
 st:{crow:cq('cr.sad',{go:()=>{lst([.4],'blow');}}),
  sparrow:{img:'s.sit',x:730,y:474,s:.8,ts:1.2,T:2.4,go:()=>{lst([.3,.7],'tweet');}},
  squirrel:{img:'q.sit',x:1222,y:990,s:.9,T:2.4,go:()=>{lst([.3],'squeak');lst([.9],'pop');}},
  moon:{img:'mm',x:780,y:250,s:.9,T:2.4,go:()=>{tune(.3,[784,659,523]);}}},
 fgo:()=>{lst([.5],'tweet');lst([1.2],'squeak');lst([2.2],'dip');lst([3.2],'bell');lst([4],'laugh');lst([5.2],'win');},
 draw(A){const c=A.e('crow'),p=A.e('sparrow'),q=A.e('squirrel'),n=A.e('moon'),f=A.f;
  star(A,'s1',920,180);star(A,'s2',1020,270,.8);ffly(A,'f1',880,760);ffly(A,'f2',1060,850);A.seek();
  A.item('moon',{id:m(n,.3,2)||m(f,3.6,9)?'mm.w':0,r:wig(n,.3,2,8,5)});
  A.item('sparrow',{id:m(p,.3,1.8)?flap(p,7,'s.flap','s.sit'):m(f,.4,1.6)?flap(f,7,'s.flap','s.sit'):m(f,1.6,9)?'s.chirp':0,dy:-hopA(p,.3,1.8,1,70)-hopA(f,.4,1.6,2,40)});
  A.item('squirrel',{id:m(q,.3,2.1)||m(f,1,2.4)?'q.cheer':0,dy:-hopA(q,.3,1.4,2,30)-hopA(f,1,2,2,40)});
  A.item('crow',{id:m(c,.3,2)?'cr.sigh':m(f,1,3)?'cr.peek':m(f,3,4)?'cr.berry':f>=4?'cr.glad':0,dy:-hopA(f,4,5,2,24)});
  if(A.on('squirrel')&&m(q,.5,2.1))A.put('berry',1222,790-hopA(q,.3,1.4,2,30),.95);
  if(A.on('squirrel')&&m(f,1.2,3)){const t=ss(2,3,f);A.put('berry',lerp(1222,988,t),lerp(790,488,t)-Math.sin(t*Math.PI)*90,.95,t*-20);}
  word(A,'唉……',1000,300,hump(.4,.7,1.8,2.2,c),46,...blue);word(A,'沒關係！',890,385,Math.max(hump(.3,.6,1.8,2.2,p),hump(.5,.8,1.8,2.2,f)),42,...sage);
  word(A,'分你吃！',1180,720,Math.max(hump(.5,.8,1.8,2.2,q),hump(1.3,1.6,2.8,3.2,f)),44,...gold);word(A,'謝謝你。',1080,290,hump(4.2,4.5,5.8,6.3,f),48,...blue);
  if(A.on('crow'))hearts(A,1040,450,f,3.6,6);}},
// 12 先放好再唱
{bg:'bg.12',FT:6.4,sk:sk(1035,1000),
 st:{nest:{img:'nest',x:948,y:602,s:.9,T:2.4,go:()=>{lst([.3],'wood',320);lst([1],'bell');}},
  crow:{img:'cr.berry',x:1168,y:CY,s:1,T:2.6,go:()=>{lst([.5],'quack');}},
  fox:{img:'fx.praise',x:805,y:986,s:.93,T:2.6,go:()=>{lst([.3],'hey',620);lst([1,1.4,1.8],'wood',520);}},
  flower:{img:'sf',x:1222,y:996,s:.62,ts:1.2,T:2.4,go:()=>{lst([.3],'bell');}}},
 fgo:()=>{lst([.4],'hey',620);lst([1.6],'pop');tune(2.4,[523,659,784,880,784,1047]);lst([4.4],'laugh');lst([5.6],'win');},
 draw(A){const n=A.e('nest'),c=A.e('crow'),x=A.e('fox'),w=A.e('flower'),f=A.f;
  sun(A,'su',680,188);bfly(A,'bf',760,450,.55);bird(A,'bd',1000,160,.55);A.seek();
  const done=A.on('nest')&&f>=1.6;
  A.item('nest',{id:done?'nest.b':0,r:wig(n,.3,1.6,7,10),dy:-hopA(n,.3,1,1,14)});
  A.item('flower',{id:m(w,.3,2)||m(f,2.4,9)?'sf.happy':0,r:wig(w,.3,2,9,7)+wig(f,2.6,5,7,5)});
  A.item('crow',{id:m(c,.3,1.9)?'cr.put':m(f,.6,1.6)?'cr.put':m(f,1.6,2.2)?'cr.glad':m(f,2.2,5)?flap(f,2.4,'cr.sing','cr.sing2'):f>=5?'cr.happy':0,dx:f<0?0:path(f,[[.6,0,0],[1.2,-76,0],[1.7,-76,0],[2.3,0,0]])[0],dy:-hopA(f,2.4,5,4,16)});
  A.item('fox',{id:m(x,.3,2.3)?flap(x,4,'fx.clap','fx.clap2'):m(f,.3,2.2)?'fx.praise':m(f,2.2,3.4)?'fx.wow':m(f,3.4,5.4)?flap(f,5,'fx.clap','fx.clap2'):f>=5.4?'fx.glad':0,dy:-hopA(f,3.6,5.2,3,30)});
  if(A.on('crow')){notes(A,940,400,f,2.4,5.6);notes(A,1180,320,f,2.9,5.8);}
  if(done)sparks(A,948,540,f,1.6,3,70);if(A.on('fox')&&A.on('crow'))hearts(A,900,720,f,4.4,6.4);
  word(A,'先放好！',950,440,hump(.5,.8,1.8,2.2,f),50,...blue);word(A,'啦啦啦！',1000,270,hump(2.5,2.8,5,5.4,f),56,...blue);
  word(A,'哈哈，你好棒！',860,650,hump(4.6,4.9,6.8,7.6,f),46,...gold);}},
]});}

START();
