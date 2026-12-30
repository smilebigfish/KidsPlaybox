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
const pc=(x,o)=>Q('pc.stand',x,o), flow=(x,o)=>Q('wl.flower',x,{s:.72,ts:1.3,a:{p:['wl.flower.b','wl.flower'],hop:[1,12]},f:{p:['wl.flower.b','wl.flower'],w:[.6,4.6]},snd:[['note',[.3],659]],...o});
const frog=(x,o)=>Q('frog',x,{s:.8,ts:1.3,a:{p:['frog.p','frog'],hop:[2,34]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,30,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const bird=(x,y,o)=>Q('bird',x,{y,s:.72,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:5,w:[.3,5],hop:[5,26,.3,5]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o)=>Q('bfly',x,{y,s:.72,ts:1.3,a:{p:['bfly.b','bfly'],sp:6,kf:[[0,0,0],[.7,70,-60],[1.4,-60,-40],[2.2,0,0]]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.2,-110,-70],[2.6,90,-110],[4,-60,-50],[5.2,0,0]]},snd:[['note',[.3,1],520]],...o});
const duck=(x,o)=>Q('duck',x,{s:.78,ts:1.3,a:{p:['duck.f','duck'],hop:[2,26]},f:{p:['duck.f','duck'],w:[.5,4.6],hop:[4,22,.5,4.4]},snd:[['blip',[.3,.7]]],...o});
const turtle=(x,o)=>Q('turtle',x,{s:1,ts:1.3,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,14]},f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8]},snd:[['wood',[.3],300]],...o});
const show={p:['pc.open','pc.half','pc.open'],sp:3};
KIT({side:'#8aa58a',tray:'#9cc8d8',seek:['bug','bug.w',.62],pages:[
// 1 花園裡
{bg:'bg.1',sk:[694],FT:5.6,air:[['cloud',880,170],['cloud',1130,310,.55]],
 st:{pc:pc(1000,{a:{p:['pc.look','pc.happy'],sp:2,hop:[2,30]},f:{p:['pc.walk','pc.walk2'],w:[.4,4.2],kf:[[0,0,0],[1.4,-70,0],[3,70,0],[4.4,0,0]],hop:[8,12,.4,4.2]},snd:[['note',[.3],523]]}),
  flower:flow(740),bfly:bfly(1220,560),bird:bird(1270,996)},
 snd:[['wood',[.5,1,1.5,2,2.5,3,3.5],300]],fx:[['word','早安！',1000,520,.6,4,'gold']]},
// 2 開屏
{bg:'bg.2',sk:[1308],FT:6,air:[['cloud',850,180],['cloud',1160,300,.55]],
 st:{pc:Q('pc.open',1000,{y:998,a:{seq:[[.3,'pc.stand'],[.8,'pc.half'],[1.2,'pc.open']],end:2.2},f:{p:['pc.open','pc.open2'],sp:1.6,w:[.3,5.2]},snd:[['note',[.5],523],['note',[.9],784]]}),
  frog:frog(728),bird:bird(1280,996),bfly:bfly(760,480)},
 snd:[['note',[.6],523],['note',[1],659],['note',[1.4],784],['note',[1.8],1046]],fx:[['spark',1000,760,.4,5,200],['word','唰——',1000,470,.5,3.6,'gold']]},
// 3 照水面
{bg:'bg.3',sk:[694,860],FT:5.8,air:[['cloud',900,180],['cloud',1140,320,.5]],
 st:{pc:Q('pc.stand',990,{y:866,s:.6,a:{p:['pc.look','pc.look','pc.happy'],sp:1.6},f:{seq:[[0,'pc.look'],[1.4,'pc.happy'],[2.6,'pc.look'],[3.8,'pc.proud']]},snd:[['note',[.4],440]]}),
  duck:duck(760,{y:972,f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,90,14],[3.2,-20,22],[4.8,0,0]]}}),
  fish:Q('fish',1180,{y:962,s:.8,ts:1.4,a:{p:['fish.j'],w:[.2,1.6],kf:[[0,0,0],[.7,-30,-130,1,-20],[1.4,-60,-10,1,20],[2,0,0]]},f:{p:['fish.j','fish'],sp:2,w:[1,4.4],hop:[3,120,1,4.2]},snd:[['blip',[.3,1.3]]]}),
  lily:Q('wl.lily',1245,{y:920,s:.8,ts:1.4,a:{p:['wl.lily.f'],hop:[1,10],wig:[6]},f:{p:['wl.lily.f','wl.lily'],sp:1.5,w:[.8,4.8],kf:[[0,0,0],[2.4,-50,8],[5,0,0]]},snd:[['note',[.3],880]]})},
 snd:[['blip',[1.4,2.6,3.8]]],fx:[['hearts',990,600,1.4,4.8],['word','好美呀',990,420,1.4,4.6,'blue']]},
// 4 好漂亮呀
{bg:'bg.4',sk:[1306],FT:6,air:[['cloud',900,170],['bird',760,330]],
 st:{pc:pc(1000,{y:930,s:.66,a:{p:['pc.proud'],w:[.2,2.1],hop:[2,36]},f:{p:['pc.proud','pc.proud2'],sp:1.8,w:[.3,5.3],hop:[3,30,2,4.4]},snd:[['laugh',[.3]]]}),
  duck:duck(742),turtle:turtle(1262),frog:frog(848,{y:990,s:.68})},
 snd:[['wood',[.6,1,1.4,1.8,2.2,2.6,3,3.4],600]],fx:[['word','好漂亮！',1000,470,.6,3.8,'red'],['spark',1000,720,1,5,210]]},
// 5 鶴來了
{bg:'bg.5',sk:[694],FT:6,air:[['cloud',870,160],['cloud',1180,330,.55]],
 st:{cr:Q('cr.stand',1190,{s:.6,a:{p:['cr.walk','cr.walk2'],w:[.2,1.8],kf:[[0,0,0],[.9,-40,0],[1.9,0,0]]},f:{seq:[[0,'cr.walk'],[.6,'cr.walk2'],[1.2,'cr.walk'],[1.8,'cr.walk2'],[2.4,'cr.bow'],[3.6,'cr.wave']],kf:[[0,0,0],[2.2,-70,0],[4.6,-70,0],[5.4,0,0]]},snd:[['wood',[.3,.8,1.3],240]]}),
  pc:pc(840,{a:{p:['pc.look','pc.wow'],sp:1.5},f:{seq:[[0,'pc.stand'],[1.8,'pc.wow'],[3.6,'pc.look']]},snd:[['hey',[.3],500]]}),
  frog:frog(1004,{y:990,s:.66}),bird:bird(760,520)},
 snd:[['wood',[.4,1,1.6,2.2],240],['note',[2.6],523]],fx:[['word','你好',1140,520,2.4,4.8,'blue']]},
// 6 孔雀笑鶴
{bg:'bg.6',sk:[1308],FT:6,air:[['cloud',880,180],['cloud',1150,310,.55]],
 st:{pc:pc(800,{a:{p:['pc.hmph','pc.proud'],sp:1.6},f:{p:['pc.proud','pc.hmph'],sp:1.2,w:[.3,4.8]},snd:[['hey',[.3],380]]}),
  cr:Q('cr.stand',1180,{s:.6,a:{p:['cr.look','cr.look2'],sp:1.6},f:{seq:[[0,'cr.stand'],[1.6,'cr.look'],[2.6,'cr.look2'],[3.6,'cr.sad']]},snd:[['note',[.3],330]]}),
  duck:duck(980,{y:990,s:.66}),turtle:turtle(1010,{y:880,s:.9,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,10]}})},
 snd:[['hey',[.6],400],['note',[2.4],349],['note',[3],294]],fx:[['word','哼！',800,520,.6,3,'red']]},
// 7 鶴想一想
{bg:'bg.7',sk:[694],FT:6,air:[['cloud',920,180],['cloud',1180,320,.5]],
 st:{cr:Q('cr.stand',1070,{s:.64,a:{p:['cr.think','cr.idea'],sp:1.2},f:{seq:[[0,'cr.think'],[1.8,'cr.idea'],[3,'cr.happy'],[4.2,'cr.dance']],hop:[2,30,4,5.2]},snd:[['note',[.4],523],['note',[1.2],659]]}),
  pc:Q('pc.open',800,{y:998,s:.58,a:show,f:{p:['pc.open','pc.open2'],sp:1,w:[.4,5]},snd:[['note',[.3],440]]}),
  frog:frog(1290),bird:bird(1256,470)},
 snd:[['note',[1.8],784],['win',[3]]],fx:[['spark',1090,620,1.8,4,90],['word','我也有本事',1070,460,2.6,5,'green']]},
// 8 飛起來
{bg:'bg.8',sk:[1308],FT:6,air:[['cloud',800,170],['cloud',1270,270,.55]],
 st:{crf:Q('crf',1030,{y:560,s:.72,a:{p:['crf.d','crf'],sp:5,w:[.2,2.2],hop:[3,40,.2,2]},f:{p:['crf.hd','crf.h'],sp:4,w:[.2,5.4],kf:[[0,0,0],[1.4,150,-190,.95],[2.8,-20,-290,.85],[4.2,-190,-150,.92],[5.4,0,0]]},snd:[['wood',[.3,.8,1.3],160]]}),
  pc:pc(790,{a:{p:['pc.wow','pc.look'],sp:1.5},f:{p:['pc.wow'],w:[.4,5.2]},snd:[['hey',[.3],560]]}),
  frog:frog(1240),bird:bird(1280,560,{f:{p:['bird.f','bird'],sp:5,w:[.3,5],kf:[[0,0,0],[1.5,-40,-200],[3.5,-160,-150],[5.2,0,0]]}})},
 snd:[['wood',[.4,.9,1.4,1.9,2.4,2.9],160],['note',[1.6],784]],fx:[['word','呼啦呼啦',950,720,.8,3.8,'blue']]},
// 9 雲上面
{bg:'bg.9',sk:[1320,930],FT:6,
 st:{crf:Q('crf',960,{y:700,s:.66,a:{p:['crf.d','crf'],sp:3,w:[.2,2.1],kf:[[0,0,0],[.8,-50,-60,1,-10],[1.6,50,-30,1,8],[2.4,0,0]]},f:{p:['crf.hd','crf.h'],sp:3,w:[.2,5.4],kf:[[0,0,0],[1.2,190,-120,.9],[2.6,0,-230,.82],[4,-190,-90,.9],[5.4,0,0]]},snd:[['note',[.3],659],['note',[.9],784]]}),
  sun:Q('sun',1245,{y:300,s:1,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,20,.5,4]},snd:[['note',[.3],880]]}),
  cloud:Q('cloud',760,{y:640,s:1.25,a:{hop:[3,30]},f:{kf:[[0,0,0],[1.6,50,-20,1.08],[3.4,-40,0],[5,0,0]]},snd:[['blip',[.3]]]}),
  bird:bird(1190,880,{f:{p:['bird.f','bird'],sp:5,w:[.3,5],kf:[[0,0,0],[1.6,-120,-180],[3.2,-300,-220],[5.2,0,0]]}})},
 snd:[['note',[1],523],['note',[1.6],659],['note',[2.2],784],['note',[2.8],1046]],fx:[['spark',1000,480,1,5,260]]},
// 10 星星旁邊
{bg:'bg.10',sk:[694],FT:6.2,
 st:{crf:Q('crf',990,{y:620,s:.62,a:{p:['crf.d','crf'],sp:3,w:[.2,2.2],hop:[2,40,.2,2]},f:{p:['crf.hd','crf.h'],sp:3,w:[.2,5.4],kf:[[0,0,0],[1.4,-170,-190,.9],[2.8,80,-260,.85],[4.2,190,-90,.92],[5.4,0,0]]},snd:[['note',[.3],988]]}),
  moon:Q('ln.moon',1250,{y:320,s:.9,a:{p:['ln.moon.o','ln.moon'],wig:[12]},f:{p:['ln.moon.o','ln.moon'],sp:1.2,w:[.6,5]},snd:[['note',[.3],523]]}),
  star:Q('wl.star',760,{y:330,s:1.5,ts:1.4,a:{p:['wl.star2','wl.star'],sp:4,wig:[25]},f:{p:['wl.star2','wl.star'],sp:4,w:[.5,5],hop:[4,26,.5,4.6]},snd:[['note',[.3,.7],1318]]}),
  pc:pc(800,{a:{p:['pc.wow'],w:[.2,2.1],hop:[1,16]},f:{p:['pc.wow'],w:[.3,5.6]},snd:[['hey',[.3],560]]})},
 snd:[['note',[1],988],['note',[2],1175],['note',[3],1318]],fx:[['spark',1000,330,.6,5.4,300],['word','晚安',1010,520,2.6,5,'blue']]},
// 11 孔雀也想飛
{bg:'bg.11',sk:[1308],FT:6,air:[['cloud',900,220,.6]],
 st:{pc:pc(940,{a:{p:['pc.flap','pc.flap2'],sp:5,w:[.2,1.9],hop:[1,120,.5,1.6]},f:{p:['pc.flap','pc.flap2'],sp:5,w:[.3,4.4],hop:[3,100,.6,4.2]},snd:[['wood',[.3,.6,.9],200],['blip',[1.6]]]}),
  crf:Q('crf',1180,{y:560,s:.56,a:{p:['crf.d','crf'],sp:4,w:[.2,2.2],hop:[2,30,.2,2]},f:{p:['crf.hd','crf.h'],sp:3,w:[.2,5.4],kf:[[0,0,0],[1.4,-240,-100],[2.8,-380,-20],[4.2,-180,-130],[5.4,0,0]]},snd:[['note',[.3],659]]}),
  frog:frog(730),turtle:turtle(1220)},
 snd:[['wood',[.5,.8,1.1,2.4,2.7,3],200],['blip',[1.9,4.3]]],fx:[['dust',940,990,1.3,2.6],['dust',940,990,3.9,5.2],['word','嘿咻！',940,640,.6,3.6,'gold']]},
// 12 各有各的好
{bg:'bg.12',sk:[694],FT:6.2,air:[['cloud',880,180],['cloud',1150,300,.55]],
 st:{cr:Q('cr.stand',1180,{s:.6,a:{p:['cr.bow','cr.happy'],sp:1.4},f:{p:['cr.dance','cr.happy'],sp:2,w:[.3,5.2],hop:[5,30,.3,5]},snd:[['note',[.4],659]]}),
  pc:Q('pc.open',820,{y:998,s:.6,a:{p:['pc.sorry','pc.open'],sp:1.2},f:{p:['pc.open','pc.open2'],sp:2,w:[.3,5.2],hop:[5,24,.3,5]},snd:[['note',[.3],523]]}),
  duck:duck(1000,{y:988,s:.66}),bfly:bfly(1000,540)},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.8,5.8],['hearts',1000,620,1,5.4]]}]});
}

START();
