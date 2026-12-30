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
// 一頭牛：n('na'|'nar'...)；停著是 img，點了演 a，結尾演 f
const bull=(id,x,o={})=>{const t=id.split('.')[0];return Q(id,x,{s:.52,ts:1.15,a:{p:[t+'.happy2',t+'.happy'],sp:3,hop:[2,28]},f:{p:[t+'.happy',t+'.happy2'],sp:2.4,w:[.4,4.8],hop:[4,18,.4,4.4]},snd:[['note',[.3],196],['note',[.7],165]],...o});};
const graze=(t,x,o={})=>bull(t+'.stand',x,{a:{p:[t+'.eat',t+'.eat2'],sp:3},f:{p:[t+'.eat',t+'.eat2',t+'.blink'],sp:2,w:[.4,5]},snd:[['wood',[.3,.7,1.1],260]],...o});
const lion=(img,x,o={})=>Q('ln.'+img,x,{s:.46,ts:1.1,a:{p:['ln.look','ln.'+img],sp:2,hop:[1,16]},f:{p:['ln.'+img,'ln.look'],sp:1.4,w:[.4,4.8]},snd:[['hey',[.3],200]],...o});
const prowl=(x,d,o={})=>Q('ln.walkS',x,{s:.46,ts:1.1,a:{p:['ln.walkA','ln.walkB'],sp:4,kf:[[0,0,0],[.9,-50,0],[2.2,0,0]]},f:{p:['ln.walkA','ln.walkB'],sp:4,w:[.3,4.6],kf:[[0,0,0],[2,-d,0],[3.6,-d,0],[5.2,0,0]]},snd:[['wood',[.3,.8,1.3],130]],...o});
const bird=(x,y,o)=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:5,w:[.3,5],hop:[5,26,.3,5]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o)=>Q('bfly',x,{y,s:.72,ts:1.3,a:{p:['bfly.b','bfly'],sp:6,kf:[[0,0,0],[.7,60,-60],[1.4,-60,-40],[2.2,0,0]]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.2,110,-70],[2.6,-60,-110],[4,50,-50],[5.2,0,0]]},snd:[['note',[.3,1],520]],...o});
const frog=(x,o)=>Q('frog',x,{y:1004,s:.62,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const sun=(x,y,o)=>Q('sun',x,{y,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const flow=(x,o)=>Q('wl.flower',x,{s:.6,ts:1.4,a:{p:['wl.flower.b','wl.flower'],hop:[1,12]},f:{p:['wl.flower.b','wl.flower'],w:[.6,4.6]},snd:[['note',[.3],659]],...o});
const BACK={y:892,s:.42};
KIT({side:'#8aa58a',tray:'#b4cc9c',seek:['bug','bug.w',.6],pages:[
// 1 一起吃草
{bg:'bg.1',sk:[1306],FT:5.6,air:[['cloud',900,170,.55]],
 st:{na:graze('na',775),nb:graze('nb',990,{y:930,s:.46}),nc:graze('nc',1205),sun:sun(1220,320)},
 snd:[['wood',[.5,1,1.5,2,2.5,3],260]],fx:[['word','好香喔',990,620,.6,4,'green'],['hearts',990,760,1.4,5]]},
// 2 偷看
{bg:'bg.2',sk:[1306,800],FT:5.6,air:[['cloud',900,180,.55]],
 st:{lion:lion('peek',1205,{y:990,a:{p:['ln.smile','ln.look'],sp:2},f:{p:['ln.look','ln.peek','ln.smile'],sp:1.2,w:[.4,5]},snd:[['hey',[.3],170]]}),
  na:bull('nar.stand',760,{a:{p:['nar.blink','nar.scare'],sp:2},f:{p:['nar.scare','nar.stand','nar.blink'],sp:1.6,w:[.4,4.8]}}),
  nb:bull('nbr.stand',880,{...BACK,a:{p:['nbr.walk','nbr.walk2'],sp:4,hop:[2,10]},f:{p:['nbr.walk','nbr.walk2'],sp:4,w:[.3,3],kf:[[0,0,0],[1.6,40,0],[3.2,0,0]]}}),
  nc:bull('ncr.stand',960,{y:1000,a:{p:['ncr.blink','ncr.happy'],sp:3,hop:[2,20]}})},
 snd:[['note',[.6],330],['note',[1.4],294]],fx:[['word','嗯？',780,640,.6,3,'gold'],['word','嘿嘿',1200,600,2,4.8,'red']]},
// 3 牛角排排站
{bg:'bg.3',sk:[694,790],FT:6,
 st:{lion:prowl(1200,70),
  na:bull('nar.stand',760,{a:{p:['nar.brave','nar.brave2'],sp:3,hop:[2,16]},f:{p:['nar.brave','nar.brave2'],sp:2.4,w:[.4,5],kf:[[0,0,0],[2.2,60,0],[3.4,60,0],[5,0,0]]},snd:[['wood',[.3,.7],150]]}),
  nb:bull('nbr.stand',890,{...BACK,a:{p:['nbr.mad','nbr.mad2'],sp:3},f:{p:['nbr.mad','nbr.mad2'],sp:3,w:[.4,4.8]},snd:[['hey',[.3],150]]}),
  nc:bull('ncr.stand',955,{y:1002,a:{p:['ncr.brave2','ncr.brave'],sp:3,hop:[2,16]},f:{p:['ncr.brave','ncr.brave2'],sp:2.4,w:[.4,5],kf:[[0,0,0],[2.2,60,0],[3.4,60,0],[5,0,0]]}})},
 snd:[['hey',[.5],180],['wood',[2,2.3,2.6],150]],fx:[['word','吼！',1180,600,.3,2.4,'red'],['word','不怕你',850,560,2,4.8,'blue'],['dust',900,990,2,4]]},
// 4 獅子跑走
{bg:'bg.4',sk:[1306],FT:6,
 st:{lion:lion('lie',1200,{a:{p:['ln.sneeze1','ln.lie'],sp:1.4},f:{p:['ln.lie','ln.sleep'],sp:1,w:[.4,5]},snd:[['note',[.3],147]]}),
  na:bull('na.stand',765,{a:{p:['na.happy2','na.happy'],sp:3,hop:[2,50]},f:{p:['na.happy','na.happy2'],sp:3,w:[.3,5],hop:[6,30,.3,5]}}),
  nb:bull('nb.stand',945,{y:940,s:.48,a:{p:['nb.happy','nb.happy2'],sp:4,hop:[3,30]},f:{p:['nb.happy','nb.happy2'],sp:4,w:[.3,5],hop:[7,24,.3,5]},snd:[['note',[.3,.6,.9],1318]]}),
  bird:bird(1000,480,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,200,-60],[2.8,0,-120],[4,-200,-40],[5.2,0,0]]}})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],1046]],fx:[['word','贏了！',870,600,.5,4,'gold'],['notes',850,780,.5,4.8]]},
// 5 壞主意
{bg:'bg.5',sk:[1306],FT:5.6,air:[['cloud',900,200,.55]],
 st:{lion:lion('chin',1010,{s:.56,a:{p:['ln.chin2','ln.chin'],sp:2},f:{seq:[[0,'ln.chin'],[1.6,'ln.chin2'],[3,'ln.smile']],end:5.4,hop:[1,20,3,3.8]},snd:[['note',[.3],220],['note',[1],207]]}),
  frog:frog(760,{y:990}),bird:bird(1250,996),bfly:bfly(780,500)},
 snd:[['note',[1],220],['note',[1.8],208],['note',[2.6],196],['note',[3.4],440]],fx:[['word','嗯…',1100,520,.5,2.8,'blue'],['word','嘿嘿嘿',1010,520,3,5.2,'red']]},
// 6 悄悄話
{bg:'bg.6',sk:[1306,800],FT:6,
 st:{lion:lion('smile',1180,{a:{p:['ln.laugh','ln.smile'],sp:3},f:{p:['ln.smile','ln.look','ln.laugh'],sp:1.6,w:[.4,4.8]},snd:[['note',[.3],233]]}),
  na:bull('nar.stand',900,{a:{p:['na.think','nar.blink'],sp:2},f:{seq:[[0,'na.think'],[2,'na.scare'],[3.2,'na.mad']],end:5.4},snd:[['note',[.3],294]]}),
  nb:graze('nb',765,{...BACK}),bfly:bfly(780,480)},
 snd:[['wood',[.6,1,1.4],500],['hey',[3.2],160]],fx:[['word','偷偷說…',1110,560,.5,3,'blue'],['word','什麼！',890,620,3.2,5.4,'red']]},
// 7 吵架
{bg:'bg.7',sk:[694],FT:6,
 st:{na:bull('nar.mad',775,{a:{p:['nar.mad2','nar.mad'],sp:4,hop:[2,20]},f:{p:['nar.mad','nar.mad2'],sp:4,w:[.3,5],wig:[3,.3,4.8]},snd:[['hey',[.3],230]]}),
  nb:bull('nb.mad',1000,{y:920,s:.48,a:{p:['nb.mad2','nb.mad'],sp:4,hop:[3,16]},f:{p:['nb.mad2','nb.mad'],sp:4,w:[.3,5],wig:[3,.3,4.8]},snd:[['hey',[.3],180]]}),
  nc:bull('nc.mad',1210,{a:{p:['nc.mad2','nc.mad'],sp:4,hop:[2,20]},f:{p:['nc.mad','nc.mad2'],sp:4,w:[.3,5],wig:[3,.3,4.8]},snd:[['hey',[.3],260]]}),
  frog:frog(995,{s:.55})},
 snd:[['hey',[.4],220],['hey',[1],180],['hey',[1.6],260],['wood',[2.4,2.8],120]],fx:[['word','哼！',775,610,.4,3,'red'],['word','哼！',1205,610,1,3.6,'red'],['dust',1000,990,.5,4]]},
// 8 各走各的
{bg:'bg.8',sk:[694],FT:6.2,
 st:{na:bull('na.sad',765,{a:{p:['na.huff','na.sad'],sp:1.4},f:{seq:[[0,'na.walk'],[.5,'na.walk2'],[1,'na.walk'],[1.5,'na.sad']],end:5.4,kf:[[0,0,0],[1.5,-50,0],[4,-50,0],[5.4,0,0]]},snd:[['note',[.3],262]]}),
  nb:bull('nbr.sad',1225,{a:{p:['nbr.walk','nbr.walk2'],sp:4,kf:[[0,0,0],[1,30,0],[2.2,0,0]]},f:{seq:[[0,'nbr.walk'],[.5,'nbr.walk2'],[1,'nbr.walk'],[1.5,'nbr.sad']],end:5.4,kf:[[0,0,0],[1.5,50,0],[4,50,0],[5.4,0,0]]},snd:[['note',[.3],220]]}),
  nc:bull('nc.sad',1000,{y:890,s:.42,a:{p:['nc.sad','nc.think'],sp:1.4},f:{p:['nc.sad','nc.blink'],sp:1,w:[.4,5]},snd:[['note',[.3],196]]}),
  bird:bird(1000,560)},
 snd:[['note',[.6],392],['note',[1.4],330],['note',[2.2],262]],fx:[['word','呼～',1000,450,.8,4,'blue']]},
// 9 獅子來了
{bg:'bg.9',sk:[694,790],FT:6,
 st:{lion:prowl(1195,110),
  na:bull('nar.scare',815,{a:{p:['nar.stand','nar.scare'],sp:5,wig:[4]},f:{p:['nar.scare','nar.blink'],sp:2,w:[.4,4.8],wig:[4,.3,4.6],kf:[[0,0,0],[2,-60,0],[4,-60,0],[5.2,0,0]]},snd:[['note',[.3],330]]}),
  frog:frog(730,{s:.55}),bird:bird(960,500,{f:{p:['bird.f','bird'],sp:7,w:[.3,5],kf:[[0,0,0],[1,160,-70],[2,-120,-40],[3,140,30],[4,-90,-60],[5.2,0,0]]}})},
 snd:[['wood',[.5,1.2,1.9,2.6,3.3],110]],fx:[['word','危險！',960,620,.8,3.6,'red']]},
// 10 大聲喊
{bg:'bg.10',sk:[1306,800],FT:6,
 st:{na:bull('nar.stand',790,{a:{p:['nar.call','nar.stand'],sp:3},f:{p:['nar.call','nar.scare','nar.call'],sp:1.8,w:[.3,5],hop:[3,20,.3,4]},snd:[['hey',[.3],170],['hey',[.9],170]]}),
  bird:bird(930,520,{f:{p:['bird.f','bird'],sp:7,w:[.3,5],kf:[[0,0,0],[1.6,-190,-120],[2.6,-330,-170],[4.2,-190,-120],[5.2,0,0]]}}),
  lion:prowl(1200,50),flower:flow(995,{y:1006,s:.5})},
 snd:[['hey',[.4],160],['hey',[1.4],180],['hey',[2.4],200],['tweet',[1.8,2.2]]],fx:[['word','哞——！',820,620,.3,3.8,'gold'],['notes',900,700,.3,4]]},
// 11 朋友回來
{bg:'bg.11',sk:[694,790],FT:6,
 st:{nb:bull('nbr.run',745,{y:1002,s:.48,a:{p:['nbr.run','nbr.run2'],sp:5,hop:[3,14]},f:{p:['nbr.run','nbr.run2'],sp:5,w:[.2,2.4],kf:[[0,0,0],[.2,-220,0],[2.4,0,0]]},snd:[['wood',[.3,.5,.7,.9],130]]}),
  nc:bull('ncr.run',965,{y:1002,s:.48,a:{p:['ncr.run','ncr.run2'],sp:5,hop:[3,14]},f:{p:['ncr.run','ncr.run2'],sp:5,w:[.2,2.4],kf:[[0,0,0],[.2,-260,0],[2.4,0,0]]},snd:[['wood',[.4,.6,.8,1],120]]}),
  na:bull('nar.brave',870,{y:890,s:.44,a:{p:['nar.brave2','nar.brave'],sp:3},f:{p:['nar.brave2','nar.brave'],sp:3,w:[2,5]},snd:[['hey',[.3],190]]}),
  lion:lion('sit',1220,{s:.44,a:{p:['ln.sneeze2','ln.sneeze1'],sp:3,hop:[1,40]},f:{seq:[[0,'ln.sit'],[2.2,'ln.sneeze2'],[3.2,'ln.walkA'],[3.45,'ln.walkB'],[3.7,'ln.walkA'],[3.95,'ln.walkB'],[4.2,'ln.sit']],end:5.4,hop:[1,70,2.2,3],kf:[[0,0,0],[3.1,0,0],[3.9,60,0],[4.6,60,0],[5.4,0,0]]},snd:[['hey',[.3],420]]})},
 snd:[['wood',[.3,.5,.7,.9,1.1,1.3],120],['hey',[2.3],420],['note',[3.6],784]],fx:[['dust',800,990,.3,2.8],['word','我們來了！',850,540,.6,3.2,'gold'],['word','哇！',1220,580,2.3,4.6,'red']]},
// 12 和好
{bg:'bg.12',sk:[694],FT:6.2,air:[['cloud',900,170,.55]],
 dec:[{img:'lnr.walkA',x:1285,y:780,s:.2,f:{p:['lnr.walkB','lnr.walkA'],sp:3,w:[.3,4.4],kf:[[0,0,0],[3,60,-6],[4.4,60,-6],[5.4,0,0]]}}],
 st:{na:graze('na',770),nb:bull('nb.stand',990,{y:935,s:.48,a:{p:['nb.happy','nb.happy2'],sp:4,hop:[3,30]},snd:[['note',[.3,.6,.9],1318]]}),nc:bull('nc.stand',1200),bird:bird(990,520,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,-200,-60],[2.8,0,-120],[4,200,-40],[5.2,0,0]]}})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.5,5.8],['hearts',990,760,1,5],['word','和好了',990,440,1.4,4.8,'green']]}]});
}

START();
