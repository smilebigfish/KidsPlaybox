{
// 共用的翻頁演法：每本的 book.js 只寫「放哪裡、演什麼」。所有動作演完一定回到停著的樣子
const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0;
const word=(A,t,x,y,k,sz=52,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const COL={gold:['#4a2a24','#ffe39a'],blue:['#fffaf0','#2a7ab8'],red:['#fffaf0','#c8502e'],green:['#fffaf0','#4f7a52']};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const FX={
 word:(A,f,t,x,y,a,b,col='red')=>word(A,t,x,y,hump(a,a+.3,b-.5,b,f),52,...COL[col]),
 hearts:(A,t,x,y,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}},
 drops:(A,t,x,y,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<7;i++){const k=((t-a)*1.4+i/7)%1,g=i/3-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*100,y-Math.sin(k*Math.PI)*130*(1-Math.abs(g)*.4),1.6,g*60*k));}},
 dust:(A,t,x,y,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*1.1+i/4)%1,g=i%2?1:-1;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put('dust',x+g*(30+k*110),y-k*30-(i>1?14:0),.6+k*.4));}},
 notes:(A,t,x,y,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+i*50-50+Math.sin(k*6)*14,y-k*130,.6,Math.sin(k*5)*14));}},
 spark:(A,t,x,y,a,b,r=120)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*.9+i/6)%1,g=i*1.047;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.5+k*.5),y+Math.sin(g)*r*.6*(.5+k*.5),.7+k*.5));}},
 confetti:(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();}};
const PROP={cloud:[{hop:20,fx:['puff']},.7],bfly:[{id2:'bfly.b',hop:50,fx:['note']},.55],bird:[{id2:'bird.f',hop:34,fx:['tweet']},.55],sun:[{id2:'sun.o',hop:18,fx:['note']},.8]};
const frame=(o,t)=>{if(!o||t<0)return 0;if(o.seq){let r=0;for(const[s,img]of o.seq)if(t>=s)r=img;return t<(o.end??5.4)?r:0;}if(!o.p)return 0;const[a,b]=o.w||[.2,2.1];return m(t,a,b)?o.p[Math.floor((t-a)*(o.sp||3))%o.p.length]:0;};
const key=(k,t)=>{if(!k||t<=k[0][0]||t>=k[k.length-1][0])return[0,0,1,0];let i=1;while(k[i][0]<t)i++;const A=k[i-1],B=k[i],u=ss(A[0],B[0],t),v=j=>{const d=j==3?1:0;return(A[j]??d)+((B[j]??d)-(A[j]??d))*u;};return[v(1),v(2),v(3),v(4)];};
const move=(o,t)=>{if(!o||t<0)return[0,0,1,0];const[dx,dy,k,r]=key(o.kf,t);let y=dy,q=r;if(o.hop){const[n,h,a=.2,b=1.4]=o.hop;y-=hopA(t,a,b,n,h);}if(o.wig){const[d,a=.2,b=1.8]=o.wig;q+=wig(t,a,b,d,10);}return[dx,y,k,q];};
const playAll=s=>{for(const[n,ts,f]of s||[])for(const t of ts)later(t,()=>play(n,f));};
function KIT(S){const sk=S.seek;BOOK({side:S.side,tray:S.tray,pages:S.pages.map(P=>{
 const st={};for(const[id,o]of Object.entries(P.st))st[id]={img:o.img,x:o.x,y:o.y??996,s:(o.s??.62)*1.14,ts:o.ts||1,T:o.T||2.4,go:()=>playAll(o.snd||[['blip',[.3]]])};
 const one=(A,d,f)=>{const e=A.f;const fr=frame(d.f,f),[dx,dy,k,r]=move(d.f,f);A.put(fr||d.img,d.x+dx,(d.y??996)+dy,(d.s??.62)*1.14*k,r);};
 return{bg:P.bg,FT:P.FT||6,sk:{img:sk[0],hap:sk[1],x:P.sk[0],y:P.sk[1]??1004,s:sk[2]},st,
  fgo:()=>playAll((P.snd||[]).concat([['win',[5]]])),
  draw(A){const f=A.f;
   for(const[n,i,x,y,s]of(P.air||[]).map((a,i)=>[a[0],a[0]+i,a[1],a[2],a[3]])){const[o,d]=PROP[n],mv=n==='cloud'?[Math.sin(A.t*.12+x)*10,0]:n==='bfly'?[Math.sin(A.t*.8+x)*16,Math.sin(A.t*1.9+x)*12]:[0,0];if(n==='sun')A.put('sunr',x,y,s||d,thumb?0:Math.sin(A.t*.3)*8);A.sc(i,n,x+mv[0],y+mv[1],s||d,o);}
   for(const d of P.dec||[])if(!d.front)one(A,d,f);
   A.seek();
   for(const[id,o]of Object.entries(P.st)){const e=A.e(id);const fr=frame(o.a,e)||frame(o.f,f);const a=move(o.a,e),b=move(o.f,f);A.item(id,{id:fr,dx:a[0]+b[0],dy:a[1]+b[1],k:a[2]*b[2],r:a[3]+b[3]});}
   for(const d of P.dec||[])if(d.front)one(A,d,f);
   for(const[n,...a]of P.fx||[])n==='confetti'?FX.confetti(A,f,...a):n==='word'?FX.word(A,f,...a):FX[n](A,f,...a);}};})});}
const Q=(img,x,o={})=>({img,x,...o});
const kid=(img,x,o={})=>Q('cr.'+img,x,{s:.52,ts:1.15,a:{p:['cr.up','cr.'+img],sp:3,hop:[2,34]},f:{p:['cr.walk','cr.walk2'],sp:4,w:[.4,4.6],hop:[4,18,.4,4.4]},snd:[['blip',[.3,.7]]],...o});
const mom=(img,x,o={})=>Q('mm.'+img,x,{s:.5,ts:1.1,a:{p:['mm.wave','mm.wave2'],sp:3},f:{p:['mm.clap','mm.laugh'],sp:2.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],392]],...o});
const star=(x,o)=>Q('star',x,{s:.62,ts:1.4,y:1000,a:{p:['star.f','star'],sp:4,wig:[14]},f:{p:['star.f','star'],sp:3,w:[.4,4.8],hop:[4,22,.4,4.4]},snd:[['note',[.3],784]],...o});
const conch=(x,o)=>Q('conch',x,{s:.66,ts:1.3,y:1000,a:{p:['conch.f','conch'],sp:2,wig:[9]},f:{p:['conch.f','conch'],sp:1.4,w:[.4,4.6],wig:[6,.4,4.4]},snd:[['note',[.3],196],['note',[.8],247]],...o});
const turtle=(x,o)=>Q('turtle',x,{s:.9,ts:1.3,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,14]},f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8],kf:[[0,0,0],[2.6,50,0],[5.2,0,0]]},snd:[['wood',[.3],300]],...o});
const fish=(x,o)=>Q('fish',x,{s:.7,ts:1.4,a:{p:['fish.j'],w:[.2,1.6],kf:[[0,0,0],[.7,-30,-140,1,-20],[1.4,-50,-10,1,20],[2,0,0]]},f:{p:['fish.j','fish'],sp:2,w:[1,4.4],hop:[3,120,1,4.2]},snd:[['blip',[.3,1.3]]],...o});
const bird=(x,y,o)=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:5,w:[.3,5],hop:[5,26,.3,5]},snd:[['tweet',[.3,.9]]],...o});
const sun=(x,y,o)=>Q('sun',x,{y,s:.72,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const sideways=(d=110)=>[[0,0,0],[1.3,-d,0],[3.2,d,0],[4.8,0,0]];
const steps=[['wood',[.3,.55,.8,1.05,1.3],420]];
KIT({side:'#6fa8b8',tray:'#a8d4dc',seek:['pearl','pearl.w',.62],pages:[
// 1 沙灘早晨
{bg:'bg.1',sk:[694],FT:5.6,
 st:{kid:kid('stand',930),mom:mom('stand',1180),sun:sun(800,330),conch:conch(785)},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784]],fx:[['word','早安！',1000,520,.6,4,'gold']]},
// 2 橫著走
{bg:'bg.2',sk:[694,790],FT:6,air:[['cloud',900,180,.55]],
 st:{kid:kid('walk',975,{a:{p:['cr.walk','cr.walk2'],sp:5,kf:[[0,0,0],[.7,-60,0],[1.6,60,0],[2.2,0,0]]},f:{p:['cr.walk','cr.walk2'],sp:5,w:[.3,4.8],kf:sideways(130)},snd:steps}),
  star:star(1255),turtle:turtle(730),bird:bird(1230,520)},
 snd:steps,fx:[['word','喀喀喀',975,700,.5,4,'red'],['dust',975,990,.5,4.6]]},
// 3 直直走呀
{bg:'bg.3',sk:[1306],FT:5.6,
 st:{mom:mom('point',805,{a:{p:['mm.point2','mm.point'],sp:3},f:{p:['mm.point','mm.point2','mm.stand'],sp:1.6,w:[.4,4.8]},snd:[['hey',[.3],500]]}),
  kid:kid('ask',1190,{a:{p:['cr.stand','cr.ask'],sp:2},f:{seq:[[0,'cr.ask'],[1.4,'cr.blink'],[2.4,'cr.ask'],[3.4,'cr.up']],end:5.4,hop:[2,26,3.4,4.8]},snd:[['note',[.3],440]]}),
  conch:conch(995),bird:bird(770,520)},
 snd:[['note',[1],523],['note',[2],659]],fx:[['word','直直走',850,560,.5,3.6,'blue'],['word','嗯？',1190,620,1.6,4,'gold']]},
// 4 試試看
{bg:'bg.4',sk:[694,800],FT:6,
 st:{kid:kid('try',1000,{a:{p:['cr.try2','cr.try'],sp:4,hop:[3,20]},f:{seq:[[0,'cr.try'],[.6,'cr.try2'],[1.2,'cr.try'],[1.8,'cr.try2'],[2.4,'cr.walk'],[2.8,'cr.walk2'],[3.2,'cr.walk'],[3.6,'cr.walk2'],[4,'cr.sad']],end:5.4,kf:[[0,0,0],[2.2,0,0],[3.8,90,0],[4.8,90,0],[5.4,0,0]]},snd:[['wood',[.3,.9,1.5],200]]}),
  turtle:turtle(750),star:star(1235),sun:sun(1240,320)},
 snd:[['wood',[.5,1,1.5,2],200],['note',[3],330]],fx:[['word','嘿咻！',1000,640,.4,3,'gold'],['dust',1000,990,.4,3]]},
// 5 再一次
{bg:'bg.5',sk:[1306,1002],FT:6,air:[['cloud',900,180,.55]],
 st:{kid:kid('trip',985,{a:{p:['cr.trip2','cr.trip'],sp:4},f:{seq:[[0,'cr.walk'],[.8,'cr.trip'],[1.8,'cr.trip2'],[2.8,'cr.trip'],[3.8,'cr.sad']],end:5.4,hop:[1,60,.6,1.4]},snd:[['wood',[.8],120],['hey',[1],400]]}),
  fish:fish(755,{y:935}),star:star(1225),bird:bird(775,520)},
 snd:[['wood',[.9],120],['note',[2],294]],fx:[['word','咕咚',985,620,.8,3.6,'blue'],['dust',985,990,.8,2.6]]},
// 6 翻肚肚
{bg:'bg.6',sk:[1306,800],FT:6,
 st:{kid:kid('flip',990,{a:{p:['cr.flip2','cr.flip'],sp:5},f:{seq:[[0,'cr.flip2'],[.5,'cr.flip'],[1,'cr.flip2'],[1.5,'cr.flip'],[2,'cr.flip2'],[2.6,'cr.trip'],[3.2,'cr.up']],end:5.4,hop:[1,150,2.4,3.4]},snd:[['blip',[.3,.6,.9,1.2]]]}),
  turtle:turtle(755,{f:{p:['turtle.w','turtle'],sp:3,w:[.4,3],kf:[[0,0,0],[2.2,70,0],[3.4,0,0],[5.4,0,0]]}}),conch:conch(1185),fish:fish(1275,{y:905,s:.6})},
 snd:[['blip',[.5,1,1.5]],['note',[3.2],784],['note',[3.6],1046]],fx:[['word','哇！',990,620,.3,2.4,'red'],['spark',990,840,3.2,5.4,130]]},
// 7 媽媽示範
{bg:'bg.7',sk:[694],FT:5.6,
 st:{kid:kid('ask',800,{a:{p:['cr.blink','cr.ask'],sp:3,hop:[2,24]},f:{p:['cr.ask','cr.blink','cr.clap'],sp:1.8,w:[.4,4.8]},snd:[['note',[.3],659]]}),
  mom:mom('stand',1185,{a:{p:['mm.laugh','mm.stand'],sp:3},f:{p:['mm.wave','mm.wave2'],sp:3,w:[.4,4.8]},snd:[['note',[.3],392]]}),
  star:star(995,{y:1004,s:.55}),bird:bird(1240,500,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,-240,-70],[2.8,-440,0],[4,-200,60],[5.2,0,0]]}})},
 snd:[['note',[.6],523],['note',[1.2],659],['note',[1.8],784]],fx:[['word','看好囉',1150,560,.6,4,'green']]},
// 8 咦
{bg:'bg.8',sk:[1306],FT:6.2,air:[['cloud',920,200,.55]],
 st:{mom:mom('walk',1020,{a:{p:['mm.walk','mm.walk2'],sp:4,kf:[[0,0,0],[.7,-50,0],[1.6,50,0],[2.2,0,0]]},f:{p:['mm.walk','mm.walk2'],sp:4,w:[.3,5],kf:[[0,0,0],[1.6,-100,0],[3.6,130,0],[5.2,0,0]]},snd:steps}),
  kid:kid('point',760,{a:{p:['cr.point2','cr.point'],sp:3},f:{p:['cr.point','cr.point2','cr.ask'],sp:1.6,w:[1.6,5]},snd:[['hey',[.3],640]]}),
  turtle:turtle(1260,{f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8]}}),sun:sun(800,330)},
 snd:[['wood',[.3,.6,.9,1.2,1.5,1.8,2.1,2.4],420],['hey',[3],700]],fx:[['word','咦？',760,620,2.4,5,'gold'],['dust',1020,990,.5,4.8]]},
// 9 媽媽也跌
{bg:'bg.9',sk:[694],FT:6,
 st:{mom:mom('trip',1000,{a:{p:['mm.trip2','mm.trip'],sp:4},f:{seq:[[0,'mm.try'],[.7,'mm.try2'],[1.4,'mm.trip'],[2.4,'mm.trip2'],[3.4,'mm.trip'],[4.2,'mm.stand']],end:5.4,hop:[1,50,1.2,2]},snd:[['wood',[1.4],110],['hey',[1.6],360]]}),
  kid:kid('up',765,{a:{p:['cr.up','cr.ask'],sp:4,hop:[2,60]},f:{p:['cr.ask','cr.up'],sp:2,w:[1.4,4.8],hop:[2,40,1.4,2.8]},snd:[['hey',[.3],700]]}),
  fish:fish(1260,{y:935}),conch:conch(1185,{y:1004,s:.55})},
 snd:[['wood',[1],110],['note',[2.4],262]],fx:[['word','哎呀！',1000,570,1.2,4,'red'],['dust',1000,990,1.3,3.2],['drops',1000,940,1.3,3]]},
// 10 笑哈哈
{bg:'bg.10',sk:[1306,800],FT:6,
 st:{mom:mom('laugh',1185,{a:{p:['mm.laugh2','mm.laugh'],sp:4,hop:[3,20]},f:{p:['mm.laugh2','mm.laugh'],sp:4,w:[.3,5],hop:[6,20,.3,5]},snd:[['laugh',[.3]]]}),
  kid:kid('laugh',800,{a:{p:['cr.laugh2','cr.laugh'],sp:4,hop:[3,30]},f:{p:['cr.laugh2','cr.laugh'],sp:4,w:[.3,5],hop:[6,30,.3,5]},snd:[['laugh',[.3]]]}),
  star:star(995,{y:1004,s:.55}),bird:bird(780,500)},
 snd:[['laugh',[.4,1.6,2.8]]],fx:[['word','哈哈哈',1000,640,.4,4.6,'gold'],['hearts',1000,800,1.4,5.2]]},
// 11 各走各的
{bg:'bg.11',sk:[1306],FT:6,air:[['cloud',880,190,.55]],
 st:{kid:kid('walk',990,{a:{p:['cr.walk','cr.walk2'],sp:5,kf:[[0,0,0],[.7,-50,0],[1.6,50,0],[2.2,0,0]]},f:{p:['cr.walk','cr.walk2'],sp:5,w:[.3,4.8],kf:sideways(100)},snd:steps}),
  turtle:turtle(750),fish:fish(1240,{y:940,f:{p:['fish.j','fish'],sp:2,w:[.4,4.8],kf:[[0,0,0],[1.2,-100,-30],[2.6,0,-10],[4,60,-40],[5.2,0,0]]}}),
  bird:bird(1230,520,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,-220,-90],[2.8,-440,0],[4,-200,70],[5.2,0,0]]}})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],1046]],fx:[['word','都很棒',1000,520,1,4.8,'green'],['spark',1000,700,1,5,260]]},
// 12 橫著跳舞
{bg:'bg.12',sk:[694,800],FT:6.2,
 st:{mom:mom('up',1175,{a:{p:['mm.wave','mm.up'],sp:3,kf:[[0,0,0],[.7,-40,0],[1.6,40,0],[2.2,0,0]]},f:{p:['mm.walk','mm.up','mm.walk2','mm.clap'],sp:3,w:[.3,5.2],kf:sideways(-80),hop:[8,24,.3,5.2]},snd:[['note',[.3],523]]}),
  kid:kid('up',815,{a:{p:['cr.wave','cr.up'],sp:3,hop:[2,30]},f:{p:['cr.walk','cr.up','cr.walk2','cr.clap'],sp:3,w:[.3,5.2],kf:sideways(-80),hop:[8,30,.3,5.2]},snd:[['note',[.3],659]]}),
  star:star(995,{y:1006,s:.55,f:{p:['star.f','star'],sp:3,w:[.4,4.8],kf:[[0,0,0,1,0],[1.6,0,-60,1.1,180],[3.2,0,0,1,360],[5.2,0,0,1,360]]}}),
  sun:sun(1230,330)},
 snd:[['note',[.4],523],['note',[.8],659],['note',[1.2],784],['note',[1.6],659],['note',[2],784],['note',[2.4],1046],['note',[3],784]],fx:[['confetti',.3,5.8],['notes',1000,620,.5,5]]}]});
}

START();
