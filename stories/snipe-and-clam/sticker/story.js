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
const man=(k,b,x,o={})=>Q('ms.d.'+k,x,{y:945,s:.5,a:{p:['ms.d.'+b,'ms.d.'+k],sp:2},f:{p:['ms.d.'+b,'ms.d.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],392]],...o});
const clam=(x,o={})=>Q('cl',x,{y:970,s:.7,ts:1.2,a:{p:['cl.o','cl'],sp:2,hop:[1,20]},f:{p:['cl.happy','cl.o','cl'],sp:2,w:[.3,5],hop:[3,26,.3,3]},snd:[['blip',[.3],440],['note',[.8],659]],...o});
const sp=(k,b,x,o={})=>Q('sp'+(k?'.'+k:''),x,{y:968,s:.64,ts:1.2,a:{p:['sp'+(b?'.'+b:''),'sp'+(k?'.'+k:'')],sp:3,hop:[1,30]},f:{p:['sp.fly','sp'+(k?'.'+k:'')],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['tweet',[.3,.7]]],...o});
const duo=(x,o={})=>Q('duo',x,{y:972,s:.62,ts:1.15,a:{p:['duo.w','duo'],sp:3,wig:[5]},f:{p:['duo.w','duo'],sp:5,w:[.3,5],wig:[6,.3,4.8]},snd:[['hey',[.3],480],['hey',[.8],300]],...o});
const crab=(x,o={})=>Q('crab',x,{y:975,s:.55,ts:1.4,a:{p:['crab.w','crab'],sp:4,wig:[8]},f:{p:['crab.w','crab'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,60,0],[3.2,-30,0],[4.6,0,0]]},snd:[['wood',[.3,.6,.9],520]],...o});
const fish=(x,o={})=>Q('fish',x,{y:870,s:.6,ts:1.4,a:{p:['fish.j'],w:[.2,1.6],kf:[[0,0,0],[.7,20,-120,1,-20],[1.4,40,-10,1,20],[2,0,0]]},f:{p:['fish.j','fish'],sp:2,w:[1,4.4],hop:[3,90,1,4.2]},snd:[['blip',[.3,1.3]]],...o});
const duck=(x,o={})=>Q('duck',x,{y:862,s:.62,ts:1.3,a:{p:['duck.f','duck'],hop:[2,20]},f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,60,-6],[3.2,-10,4],[4.8,0,0]]},snd:[['blip',[.3,.7]]],...o});
const turtle=(x,o={})=>Q('turtle',x,{y:972,s:.8,ts:1.3,a:{p:['turtle.w','turtle'],sp:2.4,hop:[2,14]},f:{p:['turtle.w','turtle'],sp:2,w:[.6,4.8]},snd:[['wood',[.3],300]],...o});
const frog=(x,o={})=>Q('frog',x,{y:966,s:.56,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const creel=(x,o={})=>Q('creel',x,{y:970,s:.6,ts:1.2,a:{p:['creel.w','creel'],sp:2,wig:[4]},f:{p:['creel.w','creel'],sp:3,w:[.3,5],wig:[7,.3,4.5]},snd:[['wood',[.3,.8],240]],...o});
const TUG=[['hey',[.4,1.6,2.8],460],['hey',[1,2.2,3.4],300]];
KIT({side:'#c8a060',tray:'#f4e4c0',seek:['shell','shell.w',.62],pages:[
// 1
{bg:'bg.1',sk:[1310,985],FT:5.6,air:[['cloud',900,170,.55]],
 st:{clam:clam(1000),crab:crab(760),fish:fish(1215),sun:sun(790,320)},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784]],fx:[['word','好舒服～',1000,520,.6,4,'gold'],['notes',1000,760,.5,4]]},
// 2
{bg:'bg.2',sk:[1310,985],FT:5.8,
 st:{snipe:sp('','happy',810),clam:clam(1140),bird:bird(1210,490),frog:frog(1290,{y:985,s:.46})},
 snd:[['tweet',[.4,1]]],fx:[['word','咕嚕咕嚕～',820,520,.5,3.4,'blue'],['dust',810,950,.3,3]]},
// 3
{bg:'bg.3',sk:[1310,985],FT:5.8,
 st:{snipe:sp('peck','peck2',915,{a:{p:['sp.peck2','sp.peck'],sp:3},f:{p:['sp.peck2','sp.peck'],sp:4,w:[.3,4.6],kf:[[0,0,0],[.5,20,0],[1,0,0],[1.5,20,0],[2,0,0]]},snd:[['wood',[.4,.9,1.4],500]]}),
  clam:clam(1180,{a:{p:['cl.o','cl'],sp:3}}),turtle:turtle(745),fish:fish(1255)},
 snd:[['wood',[.4,.9,1.4],500],['hey',[1.6],520]],fx:[['word','啄！',1040,560,.3,2.6,'red'],['word','哎呀！',1180,500,1.6,4.8,'blue']]},
// 4
{bg:'bg.4',sk:[1310,985],FT:6,
 st:{duo:duo(995),crab:crab(735,{s:.46}),bird:bird(790,490),fish:fish(1250)},
 snd:TUG,fx:[['word','喀！',1060,600,.3,2.4,'red'],['spark',1070,900,.3,2.6,90],['dust',990,960,.4,4.6],['word','夾住了！',990,480,2.4,5.2,'blue']]},
// 5
{bg:'bg.5',sk:[700,985],FT:6,
 st:{duo:duo(1005),sun:sun(1200,320,{s:.85}),frog:frog(745),duck:duck(1245)},
 snd:TUG,fx:[['word','不下雨你就乾啦！',1000,500,.4,4.6,'gold'],['dust',960,960,.4,4]]},
// 6
{bg:'bg.6',sk:[1310,985],FT:6,
 st:{duo:duo(995,{a:{p:['duo.big','duo'],sp:2}}),turtle:turtle(735,{s:.66}),crab:crab(1250,{s:.46}),bird:bird(790,490)},
 snd:TUG,fx:[['word','不放你你就餓！',1000,500,.4,4.6,'red'],['dust',1020,960,.4,4]]},
// 7
{bg:'bg.7',sk:[1310,985],FT:6,
 st:{duo:duo(990,{a:{p:['duo.sad','duo'],sp:1.2,wig:[3]},f:{p:['duo.w','duo.sad','duo'],sp:3,w:[.3,5],wig:[6,.3,4.8]}}),duck:duck(750),frog:frog(1255),fish:fish(1210,{y:850})},
 snd:[['hey',[.4],440],['hey',[1.4],300],['note',[3],330],['note',[3.6],262]],fx:[['word','呼…呼…',990,500,.5,4.8,'blue'],['drops',990,880,.5,4]]},
// 8
{bg:'bg.8',sk:[700,985],FT:6,
 st:{man:man('look','look2',1215,{y:930,f:{p:['ms.d.look2','ms.d.look'],sp:1.6,w:[.3,5],kf:[[0,60,0],[1,40,0],[2,20,0],[3,0,0],[4.6,0,0],[5.4,0,0]]},snd:[['wood',[.3,1,1.7,2.4],160]]}),
  duo:duo(945,{s:.56}),fish:fish(765),bird:bird(790,490)},
 snd:[['wood',[.3,1,1.7,2.4],160],['hey',[3],500]],fx:[['word','咦？',1210,480,.6,3.4,'gold'],['word','快逃呀！',765,640,2.6,5.4,'red']]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{man:man('aha','aha2',1210),duo:duo(985,{s:.54,a:{p:['duo.w','duo.big'],sp:6,wig:[4]}}),creel:creel(760,{s:.5,y:965}),crab:crab(860,{y:995,s:.4})},
 snd:[['win',[.6]],['hey',[2,2.4],500]],fx:[['word','兩個一起抓！',1180,480,.5,4,'gold'],['spark',985,880,.6,4,110]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{man:man('proud','proud2',1190),creel:creel(975),duck:duck(750),frog:frog(760,{y:988,s:.46})},
 snd:[['win',[.5]],['laugh',[2.4]]],fx:[['word','漁翁得利',990,480,.5,4.8,'red'],['confetti',.5,4]]},
// 11
{bg:'bg.11',sk:[700,985],FT:6,
 st:{creel:creel(975,{a:{p:['creel.w','creel'],sp:1}}),man:man('think','think2',1195),turtle:turtle(755,{s:.68}),fish:fish(765,{y:855})},
 snd:[['note',[.6],392],['note',[1.4],330],['note',[2.6],523],['note',[3.2],659]],fx:[['word','對不起…',975,520,.6,3.4,'blue'],['hearts',975,760,3,5.4]]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{clam:clam(1010,{y:985,s:.62}),snipe:sp('happy','fly',800,{a:{p:['sp.fly','sp.happy'],sp:4,hop:[2,40]}}),man:man('wave','clap',1215),crab:crab(905,{y:982,s:.38})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','讓一讓！',1000,490,.6,4.8,'red'],['hearts',900,720,1,5]]}]});
}

START();
