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
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:988,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.62,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const fish=(x,o={})=>Q('fish',x,{y:975,s:.6,ts:1.4,a:{p:['fish.j','fish'],sp:1.5,hop:[1,40]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,-40,-150],[1.6,-80,0],[2.6,-40,-120],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
const mk=(k,x,o={})=>Q('mk.'+k,x,{y:955,s:.82,ts:1.2,a:{p:['mk.'+k+'.b','mk.'+k],sp:1.4,hop:[1,28]},f:{p:['mk.'+k+'.b','mk.'+k],sp:3,w:[.4,4.8],hop:[3,30,.4,4]},snd:[['tweet',[.3,.6],620],['laugh',[1.4]]],...o});
const cr=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:975,s:.64,ts:1.15,a:{p:[w+'.'+b,w+'.'+k],sp:1.4},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8],wig:[4,.4,4.8]},snd:[['wood',[.3,.7],160],['note',[1.4],262]],...o});
const ride=(k,o={},x=985)=>Q('ride'+k,x,{y:960,s:.8,a:{p:['ride'+k+'.b','ride'+k],sp:2,hop:[1,16]},f:{p:['ride'+k+'.b','ride'+k],sp:3,w:[.3,5],kf:[[0,0,0],[1.6,-60,6],[3.2,40,-6],[5,0,0]]},snd:[['blip',[.3,.9,1.5,2.1,2.7]],['wood',[3.4],200]],...o});
const bub=(k,x,y,o={})=>thing(k,x,{y,s:.85,a:{p:[k+'.b',k],sp:1.6,hop:[1,18]},f:{p:[k+'.b',k],sp:3,w:[.3,5]},snd:[['note',[.4],523],['note',[.8],392],['note',[1.9],523],['note',[2.3],392]],...o});
const figs=(x,o={})=>thing('figs',x,{y:975,s:.66,snd:[['note',[.3,.7],784]],...o}),splash=(x,o={})=>thing('splash',x,{y:975,s:.72,a:{p:['splash.b','splash'],sp:2.4},f:{p:['splash.b','splash'],sp:6,w:[.3,5],hop:[3,18,.3,3]},snd:[['blip',[.3,.45,.6,.9,1.2]]],...o});
const fsh=(x,o={})=>fish(x,{s:.68,y:980,...o});
const TRI=[['note',[.5],523],['note',[1.1],659],['note',[1.7],784]];
KIT({side:'#4a7a48',tray:'#e4f0d0',seek:['shell','shell.w',.66],pages:[
{bg:'bg.1',sk:[1315,975],FT:5.6,st:{monkey:mk('wave',985),figs:figs(770),bird:bird(790,440),bfly:bfly(1200,430)},
 snd:END.slice(0,3),fx:[['word','早安！',985,520,.4,3.6,'gold'],['notes',985,660,1,4.5]]},
{bg:'bg.2',sk:[700,985],FT:5.8,st:{monkey:mk('eat',790),croc:cr('cr','open','smile',1190),figs:figs(975,{s:.55,f:{p:['figs.b','figs'],sp:4,w:[.3,5],kf:[[0,0,0],[.8,0,0],[1.6,60,-240],[2.4,130,-40],[3.6,130,-40],[5,0,0]]}}),bird:bird(790,440)},
 snd:TRI,fx:[['word','請你吃！',790,620,.4,3,'gold'],['hearts',985,700,2.6,5.2]]},
{bg:'bg.3',sk:[1315,915],FT:6,st:{wife:cr('cw','open','smile',1185,{s:.6}),croc:cr('crr','sad','smile',800,{s:.6}),wish:bub('wish',985,740),frog:frog(985,{y:988})},
 snd:[['wood',[.3,.6,.9],200],['note',[2],294],['note',[2.6],262]],fx:[['word','我想要！',1180,620,.4,3,'red'],['word','可是…',800,620,2.6,5.4,'blue']]},
{bg:'bg.4',sk:[1315,915],FT:5.8,st:{croc:cr('cr','smile','happy',985,{s:.74,f:{seq:[[0,'cr.smile'],[1,'cr.sad'],[2.4,'cr.smile'],[3.2,'cr.happy']],end:5.4,hop:[1,24,3.2,3.9]}}),figs:figs(755),fish:fsh(1265),bird:bird(790,440)},
 snd:[['wood',[1],180],['wood',[1.7],200],['win',[3.2]]],fx:[['word','嗯…',985,640,.6,2.8,'blue'],['word','有了！',985,620,3.2,5.4,'gold']]},
{bg:'bg.5',sk:[700,985],FT:6,st:{croc:cr('cr','happy','open',1180),monkey:mk('joy',790),figs:figs(975,{s:.55}),bfly:bfly(1200,430)},
 snd:TRI,fx:[['word','我載你去',1170,620,.4,3.2,'blue'],['word','好呀！',790,560,2.6,5.2,'red'],['spark',790,800,2.6,5,120]]},
{bg:'bg.6',sk:[1315,915],FT:6,st:{ride:ride('',{snd:[['blip',[.3,.9,1.5,2.1,2.7]],['laugh',[3.4]]]}),fish:fsh(1270),bird:bird(790,440),frog:frog(690,{y:900})},
 snd:[['blip',[.3,.9,1.5,2.1,2.7,3.3]]],fx:[['word','出發！',985,520,.3,3,'gold'],['drops',1150,900,.6,4.4]]},
{bg:'bg.7',sk:[1315,915],FT:5.8,st:{ride:ride('.oh',{f:{p:['ride.oh.b','ride.oh'],sp:5,w:[.3,5],kf:[[0,0,0],[1,0,34],[1.6,0,6],[2.6,0,40],[3.4,0,12],[5,0,0]]},snd:[['hey',[.5,.9],520],['blip',[1,1.2,2.6,2.8]]]},1000),splash:splash(735),fish:fsh(1275),bird:bird(790,440)},
 snd:[['blip',[1,1.2,2.6,2.8]]],fx:[['word','噗通！',985,520,.6,3.2,'blue'],['drops',880,860,1,4.4],['drops',1150,860,2.4,5]]},
{bg:'bg.8',sk:[1315,915],FT:6,st:{ride:ride('.tell',{f:{p:['ride.tell.b','ride.tell'],sp:2.4,w:[.3,5]},snd:[['wood',[.3,.6,.9],170],['note',[2],784]]},970),wish:bub('wish',1205,590,{s:.8}),fish:fsh(1280,{s:.55}),bird:bird(790,440)},
 snd:[['note',[.5],294],['note',[1.3],262],['note',[2.2],247]],fx:[['word','要你的心',1050,470,.6,3.4,'red'],['word','什麼！',900,640,2.6,5.4,'blue']]},
{bg:'bg.9',sk:[1315,915],FT:6,st:{ride:ride('.idea',{f:{p:['ride.idea.b','ride.idea'],sp:1.6,w:[.3,5],hop:[1,30,3,3.7]},snd:[['note',[1],523],['note',[2],659],['win',[3]]]},1000),htree:bub('htree',800,610),fish:fsh(1275),frog:frog(690,{y:900})},
 snd:[['win',[3]]],fx:[['word','叮！',1000,520,2.8,5.4,'gold'],['spark',1000,780,3,5.4,150]]},
{bg:'bg.10',sk:[700,985],FT:6,st:{ride:ride('.back',{f:{p:['ride.back.b','ride.back'],sp:3,w:[.3,5],kf:[[0,0,0],[2.4,110,0],[3.8,110,0],[5.2,0,0]]}},960),fish:fsh(1275),bird:bird(790,440),splash:splash(735)},
 snd:[['blip',[.3,.9,1.5,2.1,2.7]],['laugh',[3.4]]],fx:[['word','快回去！',960,520,.3,3.4,'gold'],['drops',800,880,.6,4]]},
{bg:'bg.11',sk:[1315,915],FT:6,st:{monkey:mk('joy',945,{y:690,s:.78,snd:[['win',[.6]],['laugh',[2]]],f:{p:['mk.joy.b','mk.joy'],sp:3,w:[.3,5],kf:[[0,0,0],[.3,0,240],[.8,0,-60],[1.2,0,0],[5.4,0,0]],end:5.6}}),croc:cr('cr','oh','sad',1180,{y:988,s:.6}),figs:figs(755),bird:bird(790,440)},
 snd:[['win',[1]],['wood',[2.4,2.8],150]],fx:[['word','心在我身上',945,450,1,4.6,'gold'],['confetti',1,4]]},
{bg:'bg.12',sk:[1315,915],FT:6.2,st:{monkey:mk('wave',795),croc:cr('cr','sad','smile',1180),bfly:bfly(1200,430),frog:frog(985,{y:988})},
 snd:END,fx:[['confetti',.3,5.8],['word','冷靜想一想',985,520,.8,5,'red'],['hearts',985,680,1.6,5.4]]}]});
}

START();
