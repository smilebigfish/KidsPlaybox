// 《平靜風浪》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、things.js、critters.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子（結尾留下的改變除外，重貼才還原）
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const zzz=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('note',x+Math.sin(k*5+i*2)*22+(i-1)*34,y-k*110,.8,Math.sin(k*6+i)*14));}};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],red=['#fffaf0','#c8502e'];
const BY=852,CY=BY-6;                       // 船舷的高度、船上人的腳下緣
const CR=(x,y,s=.46)=>({img:'crab',hap:'crab.w',x,y,s});
// 船：back 在人後面，front 在人前面
const back=(A,by=BY,furl=0)=>{A.put('boat.b',1000,by,1);A.put('mast',1000,by,1);if(furl)A.put('sail.up',1000,by,1);};
const hang=(A,by=BY)=>A.put('sail',1000,by-440,1);
const front=(A,by=BY,sea='sea.n',sway=1)=>{A.put('boat.f',1000,by,1);A.put(sea,1000+(sway?Math.sin(A.t*.9)*24:0),by+96+(sway?Math.sin(A.t*1.7)*4:0),1);};
// 整艘船和船上的人一起搖
const rock=(A,deg,dy,g)=>{const c=A.c;c.save();c.translate(1000,930);c.rotate(deg*D2);c.translate(-1000,-930+dy);g();c.restore();};
const gull=(A,n,x,y,s=.45)=>A.sc(n,'gull',x+Math.sin(A.t*.6+x)*10,y+Math.sin(A.t*1.4+x)*6,s,{id2:'gull.f',hop:30,fx:['tweet']});
const fsh=(A,n,x,y,s=.5)=>A.sc(n,'fish',x,y+Math.sin(A.t*1.3+x)*5,s,{id2:'fish.j',hop:46,fx:['water']});
const cloud=(A,n,x,y,s=.8)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const star=(A,n,x,y,s=.6)=>A.sc(n,'star',x,y,s*(1+.06*Math.sin(A.t*2+x)),{id2:'star.b',hop:18,fx:['bell']});
const rain=(A,a,n=60)=>{if(a<=0||thumb)return;const c=A.c;c.save();c.strokeStyle='#eaf6ff';c.lineWidth=5;c.lineCap='round';c.globalAlpha=.45*a;c.beginPath();for(let i=0;i<n;i++){const x=((i*137.5+A.t*520)%1400)+300,y=(i*71+A.t*90)%560+30;c.moveTo(x,y);c.lineTo(x+46,y+9);}c.stroke();c.restore();};
// 睡覺的耶穌：原點在腳，頭在右邊
const LIE={x:1036,y:794,s:.75},PIL={x:1266,y:778,s:.72};
const still=(A,id,x,s=.84,dy=0)=>A.put(id,x,CY+dy,s);
const sleepStill=(A,id='j.lie')=>{A.put('pillow',PIL.x,PIL.y,PIL.s);A.put(id,LIE.x,LIE.y,LIE.s);};
const run=(f,a,b,c,d)=>f>0?hump(a,b,c,d,f):0;
BOOK({side:'#24406c',tray:'#8fbcd8',pages:[
// 1 海邊聽故事
{bg:'bg.1',FT:5.4,sk:CR(1322,704,.42),
 st:{ye:{img:'j.talk',x:1000,y:774,s:.82,T:2.4,go:()=>{lst([.3,.8,1.3],'blip');}},
  mom:{img:'mom.std',x:766,y:988,s:.66,T:2.4,go:()=>{later_(.4,'hey',420);later_(1.2,'laugh');}},
  gramps:{img:'gramps.std',x:1234,y:988,s:.66,T:2.4,go:()=>{later_(.4,'hey',180);}},
  gull:{img:'gull',x:718,y:668,s:.66,ts:1.15,T:2.2,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{later_(.5,'blip');later_(1.6,'laugh');later_(2.6,'tweet');later_(4.4,'win');},
 draw(A){const y=A.e('ye'),mo=A.e('mom'),g=A.e('gramps'),b=A.e('gull'),f=A.f;
  cloud(A,'c1',760,250);cloud(A,'c2',1240,190,.65);fsh(A,'f1',1316,610,.42);A.seek();
  back(A,780,1);
  A.item('ye',{id:m(y,.2,1.9)?alt(y,1.8,'j.talk2','j.talk'):m(f,.3,3.6)?alt(f,1.2,'j.talk2','j.open'):f>=3.6?'j.nod':0});
  A.put('boat.f',1000,780,1);
  A.put('beach',1000,884,1);
  A.item('gull',{id:m(b,.2,1.9)?alt(b,5,'gull.f','gull'):m(f,1.6,4)?alt(f,5,'gull.f','gull'):0,dy:-hopA(b,.3,1.5,2,22)-hopA(f,1.6,4,3,18)});
  A.item('mom',{id:m(mo,.2,1.9)?'mom.nod':m(f,.8,4.6)?alt(f,1.4,'mom.nod','mom.joy'):f>=4.6?'mom.joy':0});
  A.item('gramps',{id:m(g,.2,1.9)?'gramps.ear':m(f,.3,2.4)?'gramps.ear':f>=2.4?'gramps.joy':0});
  if(m(f,2.4,5))hearts(A,1000,560,f,2.4,5);}},
// 2 到那邊去
{bg:'bg.2',FT:5.6,sk:CR(1326,708,.42),
 st:{ye:{img:'j.point',x:990,y:CY,s:.86,T:2.4,go:()=>{later_(.3,'hey',260);later_(1.2,'note',520);}},
  peter:{img:'p.std',x:786,y:CY,s:.84,T:2.4,go:()=>{later_(.3,'hey',200);}},
  john:{img:'h.std',x:1208,y:CY,s:.84,T:2.4,go:()=>{later_(.3,'hey',420);}},
  sun:{img:'sun',x:1246,y:330,s:.95,T:2.4,go:()=>{lst([.3,.9],'note',660);}}},
 fgo:()=>{later_(.4,'note',520);later_(.9,'note',660);later_(1.4,'note',784);later_(4.4,'win');},
 draw(A){const y=A.e('ye'),p=A.e('peter'),j=A.e('john'),s=A.e('sun'),f=A.f;
  gull(A,'g1',790,300);fsh(A,'f1',690,600,.4);A.seek();
  A.item('sun',{id:m(s,.2,1.9)?'sun.o':0,dy:44*arc(.2,2.2,s)+(f>0?70*ss(.5,4,f):0),r:wig(s,.2,1.6,8,8)});
  back(A,BY,1);
  A.item('ye',{id:m(y,.2,1.9)?alt(y,1.6,'j.point2','j.point'):m(f,.3,3.8)?alt(f,1.2,'j.point2','j.point'):f>=3.8?'j.std':0});
  A.item('peter',{id:m(p,.2,1.9)?alt(p,3,'p.wave','p.wave2'):m(f,1,3.4)?'p.nod':f>=3.4?'p.point':0});
  A.item('john',{id:m(j,.2,1.9)?alt(j,1.6,'h.point2','h.point'):m(f,1.2,5)?'h.point':0,dy:-hopA(f,4,4.8,1,26)});
  front(A,BY,'sea.e');
  word(A,'到那邊去！',1000,500,hump(.6,.9,2.8,3.4,f),54,...gold);}},
// 3 開船囉
{bg:'bg.3',FT:6,sk:CR(1328,704,.42),
 st:{sail:{img:'sail',x:1000,y:412,s:1,T:2.4,go:()=>{lst([.3,.9],'puff');}},
  andrew:{img:'a.row',x:796,y:CY,s:.84,T:2.4,go:()=>{lst([.3,.9,1.5],'water');}},
  james:{img:'m.pull',x:998,y:CY,s:.84,T:2.4,go:()=>{lst([.3,.9,1.5],'creak');}},
  ye:{img:'j.wave',x:1214,y:CY,s:.84,T:2.4,go:()=>{later_(.3,'hey',300);}}},
 fgo:()=>{later_(.3,'blow');lst([.8,1.6,2.4,3.2],'water');later_(2,'laugh');later_(4.8,'win');},
 draw(A){const s=A.e('sail'),a=A.e('andrew'),j=A.e('james'),y=A.e('ye'),f=A.f;
  gull(A,'g1',1250,300,.42);fsh(A,'f1',1316,600,.4);A.seek();
  const go=run(f,.3,1.6,4.2,5.6);
  rock(A,Math.sin(Math.max(f,0)*3)*1.2*go,-Math.abs(Math.sin(Math.max(f,0)*2.4))*10*go,()=>{
   back(A,BY,!A.on('sail'));
   A.item('sail',{id:m(s,.2,1.9)?alt(s,3,'sail.b','sail'):m(f,.3,5)?alt(f,1.6,'sail.b','sail'):0});
   A.item('james',{id:m(j,.2,1.9)?alt(j,2.4,'m.pull2','m.pull'):m(f,.3,4.6)?alt(f,2,'m.pull2','m.pull'):0});
   A.item('andrew',{id:m(a,.2,1.9)?alt(a,2.4,'a.row2','a.row'):m(f,.5,4.8)?alt(f,2.4,'a.row2','a.row'):0});
   A.item('ye',{id:m(y,.2,1.9)?alt(y,3,'j.wave2','j.wave'):m(f,.6,4.4)?alt(f,2.4,'j.wave2','j.wave'):0});
   front(A,BY,'sea.e');});
  word(A,'開船囉！',1000,300,hump(.8,1.1,3,3.6,f),54,...red);}},
// 4 還有別的船
{bg:'bg.4',FT:6,sk:CR(1328,704,.42),
 st:{boatr:{img:'bt.r',x:776,y:642,s:.78,T:2.4,go:()=>{lst([.3,.9],'creak');later_(1.4,'hey',420);}},
  boaty:{img:'bt.y',x:1224,y:622,s:.74,T:2.4,go:()=>{lst([.3,.9],'creak');later_(1.4,'hey',360);}},
  gull:{img:'gull',x:884,y:256,s:.85,T:2.6,go:()=>{lst([.3,.9,1.5],'tweet');}},
  fish:{img:'fish',x:1262,y:980,s:.86,T:2.2,go:()=>{later_(.2,'water');later_(1.5,'water');}}},
 fgo:()=>{later_(.5,'hey',300);later_(1.4,'hey',420);later_(2.4,'water');later_(4.8,'win');},
 draw(A){const r=A.e('boatr'),ye=A.e('boaty'),g=A.e('gull'),s=A.e('fish'),f=A.f;
  star(A,'s1',1110,190,.5);cloud(A,'c1',716,420,.55);A.seek();
  const go=run(f,.4,1.6,4,5.6),bob=Math.sin(Math.max(f,0)*3)*6*go;
  A.item('boatr',{r:wig(r,.2,2,7,6),dx:40*go,dy:bob});
  A.item('boaty',{r:wig(ye,.2,2,7,6),dx:-30*go,dy:-bob});
  const fly=m(g,.2,2.4)?g:m(f,.5,3.5)?f:0,k=m(g,.2,2.4)?ss(.2,2.4,g):m(f,.5,3.5)?ss(.5,3.5,f):0,an=k*Math.PI*2;
  A.item('gull',{id:fly&&Math.floor(fly*5)%2?'gull.f':0,dx:Math.sin(an)*110,dy:-(1-Math.cos(an))*40});
  back(A);hang(A);
  const mood=m(f,1,5);
  still(A,mood?alt(f,2,'p.wave','p.wave2'):'p.std',784);still(A,mood?alt(f,2,'h.wave','h.std'):'h.std',930,.82);still(A,'j.std',1080,.86);still(A,mood?alt(f,2,'m.wave','m.std'):'m.std',1228);
  front(A,BY,'sea.n');
  A.item('fish',{id:m(s,.3,1.6)||m(f,2.4,3.6)?'fish.j':0,dy:-150*arc(.3,1.6,s)-130*arc(2.4,3.6,f),r:wig(s,1.6,2,6)});
  drops(A,1262,945,s,1.4,2.1,6,70,60);drops(A,1262,945,f,3.5,4.2,6,70,60);}},
// 5 耶穌睡著了
{bg:'bg.5',FT:6,dark:1,sk:CR(668,712,.42),
 st:{pillow:{img:'pillow',x:PIL.x,y:PIL.y,s:PIL.s,ts:1.3,T:2.2,go:()=>{later_(.3,'puff');}},
  sleep:{img:'j.lie',x:LIE.x,y:LIE.y,s:LIE.s,T:2.6,go:()=>{later_(.5,'blow');later_(1.6,'blow');}},
  moon:{img:'moon',x:780,y:300,s:1,T:2.4,go:()=>{lst([.3,.9],'note',990);}},
  john:{img:'h.hush',x:802,y:CY,s:.84,T:2.4,go:()=>{later_(.4,'blow');}}},
 fgo:()=>{later_(.6,'note',660);later_(1.6,'note',523);later_(2.8,'note',440);later_(5,'win');},
 draw(A){const p=A.e('pillow'),z=A.e('sleep'),mn=A.e('moon'),j=A.e('john'),f=A.f;
  star(A,'s1',1000,190,.55);star(A,'s2',1220,300,.6);fsh(A,'f1',690,600,.38);A.seek();
  A.item('moon',{id:m(mn,.2,1.9)||m(f,.3,5)?'moon.b':0,r:wig(mn,.2,1.8,10,6)+(m(f,.3,5)?Math.sin(f*2)*8*hump(.3,.8,4.4,5,f):0)});
  const sway=run(f,.3,1,4.6,5.4);
  rock(A,Math.sin(Math.max(f,0)*1.8)*1*sway,0,()=>{
   back(A);hang(A);
   still(A,'a.std',952);
   A.item('pillow',{id:m(p,.3,.8)||m(p,1.1,1.5)?'pillow.b':0});
   A.item('sleep',{id:m(z,.8,1.3)||m(z,1.8,2.3)||(m(f,.4,5)&&Math.floor(f*.9)%2)?'j.lie2':0,dy:-6*arc(.2,1.4,z)-6*arc(1.4,2.5,z)});
   A.item('john',{dx:-12*arc(.2,1.8,j)});
   front(A);});
  zzz(A,1250,720,z,.4,2.4);zzz(A,1250,720,f,.5,5.4);
  word(A,'噓──',950,500,hump(1,1.3,2.8,3.4,f),56,...blue);}},
// 6 起大風了
{bg:'bg.6',FT:6,dark:1,sk:CR(1330,720,.42),
 st:{wind:{img:'wind',x:772,y:262,s:.92,T:2.4,go:()=>{lst([.3,1.2],'blow');}},
  sail:{img:'sail.b',x:1000,y:412,s:1,T:2.4,go:()=>{lst([.3,.7,1.1],'puff');}},
  wave:{img:'wv',x:752,y:980,s:.8,T:2.2,go:()=>{later_(.4,'water');}},
  peter:{img:'p.pull',x:778,y:CY,s:.84,T:2.4,go:()=>{lst([.3,1],'heave');}}},
 fgo:()=>{lst([.3,1.6,2.9],'blow');lst([1,2.3,3.6],'water');later_(5,'win');},
 draw(A){const w=A.e('wind'),s=A.e('sail'),v=A.e('wave'),p=A.e('peter'),f=A.f;
  gull(A,'g1',1270,330,.4);fsh(A,'f1',1318,600,.4);A.seek();
  const go=run(f,.3,1.2,4.4,5.6);
  rain(A,.3+.6*go);
  A.item('wind',{id:m(w,.2,1.9)?'wind.blow':m(f,.2,5)?alt(f,1.6,'wind.big','wind.blow'):f>=5?'wind.blow':0,dx:18*arc(.3,1.8,w),k:1+.1*arc(.2,1.9,w)+.08*go});
  rock(A,Math.sin(Math.max(f,0)*3.2)*3.4*go,Math.sin(Math.max(f,0)*4.4)*8*go,()=>{
   back(A,BY,!A.on('sail'));
   A.item('sail',{id:m(s,.2,1.9)?alt(s,5,'sail.b','sail.c'):m(f,.3,5)?alt(f,4,'sail.b','sail.c'):0,r:wig(s,.2,1.8,3,14)});
   still(A,m(f,.6,5)?'m.scared':'m.std',955);
   sleepStill(A);
   A.item('peter',{id:m(p,.2,1.9)?alt(p,2.4,'p.pull2','p.pull'):m(f,.3,5)?alt(f,2,'p.pull2','p.pull'):0,dx:-14*arc(.2,1.9,p)});
   front(A,BY,'sea.s');});
  A.item('wave',{id:m(v,.3,1.5)?'wv.b':m(f,.3,5)&&Math.floor(f*1.6)%2?'wv.b':0,dy:-40*arc(.2,1.8,v),r:wig(v,.2,1.8,5,7)});
  drops(A,752,830,v,.6,1.9,7,90,90);
  word(A,'呼──呼──！',1040,240,hump(.6,.9,3,3.6,f),56,...blue);}},
// 7 水進船裡了
{bg:'bg.7',FT:6,dark:1,sk:CR(1328,700,.42),
 st:{wave:{img:'wv',x:752,y:980,s:.8,T:2.2,go:()=>{later_(.4,'water');}},
  wave2:{img:'wv2',x:1248,y:980,s:.8,T:2.2,go:()=>{later_(.4,'water');}},
  andrew:{img:'a.bail',x:830,y:CY,s:.84,T:2.6,go:()=>{later_(.7,'water');later_(1.8,'water');}},
  john:{img:'h.hold',x:972,y:CY,s:.84,T:2.4,go:()=>{lst([.3,1.1],'creak');}}},
 fgo:()=>{lst([.3,1.4,2.5,3.6],'water');later_(.8,'blow');later_(3,'blow');later_(5,'win');},
 draw(A){const v=A.e('wave'),v2=A.e('wave2'),a=A.e('andrew'),j=A.e('john'),f=A.f;
  gull(A,'g1',800,300,.42);gull(A,'g2',1220,250,.36);A.seek();
  const go=run(f,.3,1.2,4.4,5.6);
  rain(A,.3+.6*go);
  rock(A,Math.sin(Math.max(f,0)*3)*3.6*go,Math.sin(Math.max(f,0)*4.2)*9*go,()=>{
   back(A);hang(A);
   sleepStill(A);
   A.item('john',{id:m(j,.2,1.9)?alt(j,1.8,'h.hold2','h.hold'):m(f,.3,5)?alt(f,1.5,'h.hold2','h.hold'):0});
   A.item('andrew',{id:m(a,.3,2.3)?alt(a-.3,1.8,'a.bail2','a.bail'):m(f,.3,5)?alt(f-.3,1.6,'a.bail2','a.bail'):0});
   // 打進船裡的水越積越高
   const lv=f>0?ss(.6,2.4,f)*(1-ss(5,5.9,f)):0;if(lv>0){const c=A.c,top=BY-14-40*lv;c.save();c.globalAlpha*=Math.min(1,lv*3)*.9;const path=()=>{c.beginPath();c.moveTo(690,top);for(let x=690,i=0;x<1310;x+=62,i++)c.quadraticCurveTo(x+31,top+(i%2?14:-14)+Math.sin(A.t*4+i)*4,x+62,top);};path();c.lineTo(1320,BY+20);c.lineTo(680,BY+20);c.closePath();c.fillStyle='#7cc8ee';c.fill();path();c.strokeStyle='#f4fbff';c.lineWidth=8;c.lineCap='round';c.stroke();c.restore();}
   front(A,BY,'sea.s');});
  A.item('wave',{id:m(v,.3,1.5)?'wv.b':m(f,.3,5)&&Math.floor(f*1.6)%2?'wv.b':0,dy:-48*arc(.2,1.8,v),r:wig(v,.2,1.8,5,7)});
  A.item('wave2',{id:m(v2,.3,1.5)?'wv2.b':m(f,.3,5)&&Math.floor(f*1.6+1)%2?'wv2.b':0,dy:-48*arc(.2,1.8,v2),r:wig(v2,.2,1.8,5,7)});
  drops(A,800,800,v,.6,1.9,7,150,150);drops(A,1180,830,v2,.6,1.9,7,140,120);
  drops(A,760,800,f,.6,2.4,8,180,170,2);drops(A,1210,820,f,2,4,8,170,150,2);
  word(A,'嘩啦！嘩啦！',1000,240,hump(.6,.9,3,3.6,f),56,...blue);}},
// 8 快叫醒耶穌
{bg:'bg.8',FT:6.6,dark:1,sk:CR(668,668,.42),
 st:{sleep:{img:'j.lie',x:LIE.x,y:LIE.y,s:LIE.s,T:2.4,go:()=>{later_(.5,'blow');},after:()=>({x:965,y:CY})},
  peter:{img:'p.call',x:784,y:CY,s:.84,T:2.4,go:()=>{lst([.3,1],'hey',220);}},
  john:{img:'h.reach',x:946,y:CY,s:.84,T:2.4,go:()=>{lst([.4,.8,1.2],'wood',300);}},
  wind:{img:'wind',x:776,y:276,s:.86,T:2.4,go:()=>{lst([.3,1.2],'blow');}}},
 fgo:()=>{later_(.4,'hey',220);later_(1,'hey',420);later_(1.8,'hey',240);later_(2.4,'blow');later_(3.8,'bell');later_(5.6,'win');},
 draw(A){const z=A.e('sleep'),p=A.e('peter'),j=A.e('john'),w=A.e('wind'),f=A.f;
  gull(A,'g1',1080,320,.4);fsh(A,'f1',1322,600,.36);A.seek();
  rain(A,.5);
  A.item('wind',{id:m(w,.2,1.9)?'wind.blow':m(f,.2,6)?alt(f,1.4,'wind.blow','wind.big'):0,dx:18*arc(.3,1.8,w),k:1+.1*arc(.2,1.9,w)});
  const go=run(f,.3,1,3.6,4.6);
  rock(A,Math.sin(Math.max(f,0)*3)*2.4*go,0,()=>{
   back(A,BY,1);
   A.put('pillow',PIL.x,PIL.y,PIL.s);
   if(f>=3.8)A.put(m(z,.2,2)?'j.std':'j.nod',1186,CY-12*arc(3.8,4.5,f)-18*arc(.2,1,z),.86);
   else A.item('sleep',{id:m(z,.4,1.8)?'j.lie2':f>=3.4?'j.lie.w':0,dy:-10*arc(.4,1.8,z),r:wig(z,.4,1.8,2,5)+(m(f,1.8,3.4)?Math.sin(f*14)*2:0)});
   A.item('peter',{id:m(p,.2,1.9)?alt(p,2,'p.call2','p.call'):m(f,.2,3.8)?alt(f,2.4,'p.call2','p.call'):f>=3.8?'p.std':0,dy:-hopA(f,.4,3.2,5,10)});
   A.item('john',{id:m(j,.2,1.9)?alt(j,2.6,'h.reach2','h.reach'):m(f,1,3.8)?alt(f,2.6,'h.reach2','h.reach'):f>=3.8?'h.std':0,dx:hump(.3,.6,1.4,1.8,j)*16+hump(1,1.3,3.4,3.8,Math.max(f,0))*16});
   front(A,BY,'sea.s');});
  if(f>=3.8)sparks(A,1270,750,f,3.8,5.6,90);
  word(A,'老師！快醒醒！',900,520,hump(.5,.8,3,3.5,f),50,...red);word(A,'耶穌醒了！',1100,520,hump(4,4.3,5.8,6.4,f),52,...gold);}},
// 9 住了吧靜了吧
{bg:'bg.9',FT:7,sk:CR(1330,690,.42),
 st:{ye:{img:'j.up',x:1104,y:948,s:.86,T:2.4,go:()=>{later_(.4,'bell');}},
  wind:{img:'wind',x:776,y:272,s:.92,T:2.4,go:()=>{lst([.3,1.2],'blow');}},
  wave:{img:'wv',x:752,y:980,s:.8,T:2.2,go:()=>{later_(.4,'water');}},
  wave2:{img:'wv2',x:1248,y:980,s:.8,T:2.2,go:()=>{later_(.4,'water');}}},
 fgo:()=>{later_(.4,'blow');later_(1.5,'bell');later_(1.8,'bell');later_(2.8,'puff');later_(3.8,'note',660);later_(4.3,'note',520);later_(5,'note',440);later_(6,'win');},
 draw(A){const y=A.e('ye'),w=A.e('wind'),v=A.e('wave'),v2=A.e('wave2'),f=A.f;
  const calm=f>0?ss(2.4,4.8,f):0;
  if(calm>0){A.c.save();A.c.globalAlpha*=calm;A.put('bg.9c',0,0,1);A.c.restore();}
  gull(A,'g1',960,230,.4);fsh(A,'f1',1316,600,.38);A.seek();
  rain(A,.45*(1-calm));
  A.item('wind',{id:f>=3.4?'wind.z':f>=2.2?'wind.hush':m(w,.2,1.9)?'wind.big':m(f,0,2.2)&&f>0?alt(f,3,'wind.big','wind.blow'):0,dx:18*arc(.3,1.8,w),k:1+.12*arc(.2,1.9,w)-.22*calm,dy:-20*calm});
  const go=run(f,0,.2,2.2,3.6);
  rock(A,Math.sin(Math.max(f,0)*3.4)*2.6*go,0,()=>{
   back(A,BY,1);
   still(A,calm>.6?'p.wow':'p.scared',790);still(A,calm>.6?'h.wow':'h.scared',940,.82);
   A.item('ye',{id:m(y,.3,1.9)||m(f,1,3.6)?'j.up2':0,dy:-10*arc(.2,1,y)});
   front(A,BY,calm>.5?'sea.n':'sea.s',calm<.5);});
  A.item('wave',{id:m(v,.3,1.5)||(m(f,0,2)&&Math.floor(f*2)%2)?'wv.b':0,dy:-48*arc(.2,1.8,v)+130*calm,k:1-.35*calm,r:wig(v,.2,1.8,5,7)});
  A.item('wave2',{id:m(v2,.3,1.5)||(m(f,0,2)&&Math.floor(f*2+1)%2)?'wv2.b':0,dy:-48*arc(.2,1.8,v2)+130*calm,k:1-.35*calm,r:wig(v2,.2,1.8,5,7)});
  drops(A,752,830,v,.6,1.9,7,90,90);drops(A,1248,830,v2,.6,1.9,7,80,80);
  if(f>=4.4)sparks(A,1000,300,f,4.4,6.8,260);
  word(A,'住了吧！靜了吧！',1000,470,hump(1.2,1.5,3.6,4.2,f),60,...gold);word(A,'風停了',1000,470,hump(5,5.3,6.4,6.9,f),54,...blue);}},
// 10 大大地平靜了
{bg:'bg.10',FT:6,dark:1,sk:CR(668,716,.42),
 st:{moon:{img:'moon',x:776,y:292,s:1,T:2.4,go:()=>{lst([.3,.9],'note',990);}},
  boatr:{img:'bt.r',x:1234,y:636,s:.74,T:2.4,go:()=>{lst([.3,.9],'creak');}},
  fish:{img:'fish',x:728,y:980,s:.86,T:2.2,go:()=>{later_(.2,'water');later_(1.5,'water');}},
  peter:{img:'p.std',x:824,y:CY,s:.84,T:2.4,go:()=>{later_(.3,'blow');}}},
 fgo:()=>{later_(.4,'note',523);later_(1,'note',659);later_(1.6,'note',784);later_(2.6,'water');later_(4.8,'win');},
 draw(A){const mn=A.e('moon'),r=A.e('boatr'),s=A.e('fish'),p=A.e('peter'),f=A.f;
  star(A,'s1',1090,190,.55);star(A,'s2',1270,330,.6);cloud(A,'c1',920,400,.55);A.seek();
  A.item('moon',{id:m(mn,.2,1.9)||f>0?'moon.b':0,r:wig(mn,.2,1.8,10,6),k:1+.1*arc(.5,3,f)});
  A.item('boatr',{r:wig(r,.2,2,6,6)+(m(f,.5,4)?Math.sin(f*2.4)*4*hump(.5,1,3.4,4,f):0)});
  back(A);hang(A);
  still(A,f>1.4?'h.joy':'h.std',962,.82);still(A,'j.std',1096,.86);still(A,f>2?'a.nod':'a.std',1238);
  A.item('peter',{id:m(p,.2,1.9)||m(f,.3,2.4)?'p.wipe':f>=2.4?'p.nod':0});
  front(A);
  A.item('fish',{id:m(s,.3,1.6)||m(f,2.4,3.8)?'fish.j':0,dy:-150*arc(.3,1.6,s)-150*arc(2.4,3.8,f),r:wig(s,1.6,2,6)});
  drops(A,728,945,s,1.4,2.1,6,70,60);drops(A,728,945,f,3.6,4.4,6,70,60);
  if(f>=1)sparks(A,1000,960,f,1,4.6,220);
  word(A,'好安靜……',1000,500,hump(1,1.3,3.4,4,f),52,...blue);}},
// 11 為什麼害怕
{bg:'bg.11',FT:6.4,dark:1,sk:CR(1330,704,.42),
 st:{peter:{img:'p.std',x:776,y:CY,s:.84,T:2.4,go:()=>{later_(.4,'note',330);}},
  john:{img:'h.std',x:926,y:CY,s:.82,T:2.4,go:()=>{later_(.4,'note',520);}},
  ye:{img:'j.open',x:1090,y:CY,s:.9,T:2.4,go:()=>{later_(.4,'note',660);later_(1.2,'note',523);}},
  andrew:{img:'a.std',x:1244,y:CY,s:.84,T:2.4,go:()=>{lst([.4,.8,1.2],'wood',500);}}},
 fgo:()=>{later_(.5,'note',440);later_(1.8,'note',523);later_(3,'note',659);later_(5,'win');},
 draw(A){const p=A.e('peter'),j=A.e('john'),y=A.e('ye'),a=A.e('andrew'),f=A.f;
  star(A,'s1',760,230,.6);star(A,'s2',1220,250,.55);star(A,'s3',1000,150,.45);fsh(A,'f1',690,600,.4);A.seek();
  back(A,BY,1);
  A.item('peter',{id:m(p,.2,1.9)||m(f,1,3.6)?'p.bow':f>=3.6?'p.nod':0});
  A.item('john',{id:m(j,.2,1.9)||m(f,1.4,3.8)?'h.heart':f>=3.8?'h.nod':0});
  A.item('andrew',{id:m(a,.2,1.9)?alt(a,3,'a.scratch','a.scratch2'):m(f,1.2,3.4)?alt(f,2,'a.scratch','a.scratch2'):f>=3.4?'a.nod':0});
  A.item('ye',{id:m(y,.2,1.9)?alt(y,1.4,'j.open2','j.open'):m(f,.2,3.4)?alt(f,1,'j.open2','j.open'):f>=3.4?'j.nod':0});
  front(A);
  if(f>=3.6)hearts(A,1000,600,f,3.6,6);
  word(A,'為甚麼膽怯？',1000,480,hump(.4,.7,3,3.6,f),54,...gold);}},
// 12 這到底是誰
{bg:'bg.12',FT:6.6,sk:CR(668,716,.42),
 st:{peter:{img:'p.std',x:774,y:CY,s:.84,T:2.4,go:()=>{later_(.3,'hey',220);}},
  john:{img:'h.std',x:924,y:CY,s:.82,T:2.4,go:()=>{later_(.3,'hey',420);}},
  ye:{img:'j.std',x:1074,y:CY,s:.88,T:2.4,go:()=>{later_(.4,'note',660);}},
  james:{img:'m.std',x:1224,y:CY,s:.84,T:2.4,go:()=>{later_(.3,'hey',300);}},
  wind:{img:'wind.z',x:786,y:270,s:.86,T:2.4,go:()=>{later_(.5,'owl');}}},
 fgo:()=>{later_(.4,'hey',260);later_(1.2,'hey',420);later_(2,'hey',320);later_(3.4,'bell');later_(3.8,'bell');later_(5.4,'win');},
 draw(A){const p=A.e('peter'),j=A.e('john'),y=A.e('ye'),mm=A.e('james'),w=A.e('wind'),f=A.f;
  star(A,'s1',1070,180,.5);gull(A,'g1',1240,300,.4);fsh(A,'f1',1322,600,.38);A.seek();
  A.item('wind',{id:m(w,.4,1.6)?'wind.hush':0,dy:-14*arc(.2,1.8,w)});
  back(A);hang(A);
  A.item('peter',{id:m(p,.2,1.9)?alt(p,2,'p.wow','p.wow2'):m(f,.4,2.6)?alt(f,2,'p.wow','p.wow2'):f>=2.6?'p.wow':0});
  A.item('john',{id:m(j,.2,1.9)||m(f,1.2,3.4)?'h.pointL':f>=3.4?'h.talk':0});
  A.item('james',{id:m(mm,.2,1.9)?alt(mm,2,'m.talk','m.talk2'):m(f,2,4)?alt(f,2,'m.talk','m.talk2'):f>=4?'m.wow':0});
  A.item('ye',{id:m(y,.2,1.9)||m(f,3.4,6)?'j.nod':0});
  front(A);
  zzz(A,860,232,w,1.4,2.4);
  if(f>=3.4)sparks(A,1074,620,f,3.4,6.4,160);
  word(A,'這到底是誰？',1000,480,hump(.6,.9,3,3.6,f),54,...red);word(A,'風和海都聽他！',1000,480,hump(3.8,4.1,5.8,6.4,f),52,...gold);}}
]});}

START();
