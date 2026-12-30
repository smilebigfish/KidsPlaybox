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
const fox=(img,x,p,o={})=>Q(img,x,{s:.55,ts:1.1,...o});
const bird=(x,y,o)=>Q('bird',x,{y,s:.68,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:5,w:[.3,5],hop:[5,26,.3,5]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o)=>Q('bfly',x,{y,s:.72,ts:1.3,a:{p:['bfly.b','bfly'],sp:6,kf:[[0,0,0],[.7,60,-60],[1.4,-60,-40],[2.2,0,0]]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.2,110,-70],[2.6,-60,-110],[4,50,-50],[5.2,0,0]]},snd:[['note',[.3,1],520]],...o});
const frog=(x,y,o)=>Q('frog',x,{y,s:.72,ts:1.3,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const flow=(x,o)=>Q('wl.flower',x,{s:.7,ts:1.3,a:{p:['wl.flower.b','wl.flower'],hop:[1,12]},f:{p:['wl.flower.b','wl.flower'],w:[.6,4.6]},snd:[['note',[.3],659]],...o});
const sun=(x,y,o)=>Q('sun',x,{y,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const pail=(x,y,o)=>Q('wl.pail',x,{y,s:1.5,ts:1.4,a:{wig:[18,.1,2.2]},f:{wig:[12,.3,4.6]},snd:[['wood',[.3,.8],420]],...o});
const goat=(img,x,o={})=>Q(img,x,{s:.66,ts:1.1,a:{p:['gt.jump','gt.stand'],sp:2,hop:[2,34]},f:{p:['gt.wave','gt.stand2'],sp:2,w:[.4,5],hop:[3,26,.4,4]},snd:[['hey',[.3],620]],...o});
const wgoat=(img,x,o={})=>Q(img,x,{s:.68,ts:1.1,a:{p:['gt.water2','gt.water'],sp:3,hop:[2,26]},f:{p:['gt.water2','gt.water'],sp:2,w:[.4,4.8],hop:[3,18,.4,4]},snd:[['hey',[.3],620]],...o});
const wfox=(img,x,alt,o={})=>Q(img,x,{s:.55,ts:1.1,a:{p:[alt,img],sp:3,hop:[2,30]},f:{p:[alt,img],sp:2,w:[.4,4.8],hop:[3,22,.4,4]},snd:[['blip',[.3,.7]]],...o});
const igoat=(x,o={})=>Q('ig.stand',x,{y:966,s:.72,ts:1,a:{p:['ig.stand2','ig.stand'],sp:2,hop:[1,14]},f:{p:['ig.stand2','ig.sitjoy','ig.blink'],sp:1.6,w:[.4,4.8]},snd:[['hey',[.3],620]],...o});
KIT({side:'#8aa58a',tray:'#b8c8a0',seek:['bug','bug.w',.6],pages:[
// 1 好熱好渴
{bg:'bg.1',sk:[1306],FT:6,air:[['cloud',900,170,.6]],
 st:{fox:Q('fx.hot',960,{s:.55,ts:1.1,a:{p:['fx.hot2','fx.hot'],sp:4},f:{seq:[[0,'fx.hot'],[1.2,'fx.run'],[1.6,'fx.run2'],[2,'fx.run'],[2.4,'fx.run2'],[2.8,'fx.run'],[3.2,'fx.up2']],end:5.4,kf:[[0,0,0],[1.2,0,0],[3.2,100,0],[4.4,100,0],[5.4,0,0]]},snd:[['blip',[.3,.7]]]}),
  well:Q('wl.well',1205,{y:965,s:.8,ts:1,a:{wig:[4],hop:[1,10]},f:{wig:[3,.5,4]},snd:[['blip',[.3,.6,.9]]]}),
  sun:sun(800,330,{s:.95}),bird:bird(760,996)},
 snd:[['wood',[1.3,1.7,2.1,2.5,2.9],260]],fx:[['word','好渴呀',960,560,.3,3.2,'red'],['drops',1205,800,3,5]]},
// 2 撲通
{bg:'bg.2',sk:[1270,620],FT:5.8,
 st:{fox:wfox('fw.jump',920,'fw.miss',{y:975,f:{seq:[[0,'fw.miss'],[1,'fw.jump'],[2.2,'fw.shy'],[3.4,'fw.up']],end:5.4,kf:[[0,0,0],[.4,0,-190,1,-20],[1,0,26],[1.6,0,0]]},snd:[['blip',[.4,.5,.6]],['hey',[.9],500]]}),
  pail:pail(1248,640),frog:frog(752,752),bird:bird(770,272)},
 snd:[['blip',[.5,.7,.9]]],fx:[['drops',920,900,.5,3],['word','撲通！',930,520,.4,3.4,'blue']]},
// 3 跳不出去
{bg:'bg.3',sk:[1270,620],FT:6,
 st:{fox:wfox('fw.up',990,'fw.jump',{y:978,a:{p:['fw.jump','fw.up'],sp:2,hop:[3,150,.2,2.1]},f:{p:['fw.jump','fw.miss'],sp:1.6,w:[.3,4.8],hop:[4,190,.3,4.6]},snd:[['blip',[.3,1,1.7]]]}),
  frog:frog(752,752),sun:sun(850,190),pail:pail(1248,640)},
 snd:[['blip',[.4,1.4,2.4,3.4]],['note',[4.4],294]],fx:[['word','嘿咻！',990,450,.3,3.8,'gold'],['drops',990,930,.3,4.6]]},
// 4 山羊來了
{bg:'bg.4',sk:[1306],FT:6,air:[['cloud',850,190,.6]],
 st:{goat:goat('gt.stand',790,{a:{p:['gt.walk','gt.walk2'],sp:4,hop:[2,16]},f:{p:['gt.walk','gt.walk2'],sp:4,w:[.3,3.4],kf:[[0,0,0],[.3,-60,0],[3.4,70,0],[4,70,-50],[4.6,70,0],[5.4,0,0]]},snd:[['wood',[.3,.7,1.1],400],['hey',[1.5],620]]}),
  well:Q('wl.well',1075,{y:965,s:.82,ts:1,a:{wig:[4]},f:{wig:[3,.5,4]},snd:[['blip',[.3,.7]]]}),bfly:bfly(900,520),flower:flow(1270)},
 snd:[['wood',[.4,.8,1.2,1.6,2,2.4],400],['hey',[3.6],660]],fx:[['word','咩～',870,600,.8,3.6,'green'],['notes',790,760,.4,3.4]]},
// 5 水好甜
{bg:'bg.5',sk:[1306],FT:6,air:[['cloud',1150,200,.55]],
 st:{infox:Q('iw.wave',1045,{y:965,s:.82,ts:1,a:{p:['iw.wave2','iw.wave'],sp:4},f:{p:['iw.yay','iw.wave','iw.wave2'],sp:2.4,w:[.3,5],},snd:[['note',[.3],659],['note',[.7],784]]}),
  goat:goat('gt.stand',775,{y:990,a:{p:['gt.sniff','gt.stand'],sp:1.4},f:{p:['gt.up','gt.sniff','gt.lick'],sp:1.4,w:[.4,5]},snd:[['hey',[.3],620]]}),
  bird:bird(1255,996),frog:frog(905,1004,{s:.58})},
 snd:[['note',[.5],659],['note',[1],784],['note',[1.5],880]],fx:[['word','好甜喔',1045,540,.4,3.8,'gold'],['notes',1045,720,.4,4.8]]},
// 6 跳下去
{bg:'bg.6',sk:[1270,620],FT:6,
 st:{goat:wgoat('gt.water3',1140,{y:975,f:{p:['gt.water3','gt.water'],sp:2,w:[2,5],kf:[[0,0,0],[.2,0,-420,1,-14],[1.1,0,30],[1.8,0,0]]},snd:[['hey',[.2],700],['blip',[1,1.1,1.2]]]}),
  fox:wfox('fw.yay',850,'fw.up',{y:978}),pail:pail(1248,520),frog:frog(752,752)},
 snd:[['blip',[1.2,1.4]],['note',[2.6],523]],fx:[['drops',1140,900,1,3.6],['word','撲通！',1100,470,1,3.6,'blue']]},
// 7 怎麼上去
{bg:'bg.7',sk:[1270,620],FT:6,
 st:{goat:wgoat('gt.water',1140,{y:975,a:{p:['gt.water2','gt.water'],sp:1.6},f:{p:['gt.water2','gt.water'],sp:1,w:[.4,5]}}),
  fox:wfox('fw.think',850,'fw.ask',{y:978,a:{p:['fw.think','fw.ask'],sp:1.4},f:{seq:[[0,'fw.think'],[2,'fw.ask'],[3.2,'fw.yay']],end:5.4,hop:[2,26,3.2,4.6]},snd:[['note',[.3],440]]}),
  frog:frog(752,752),sun:sun(1150,190)},
 snd:[['wood',[.6,1.2],200],['note',[3.2],1046]],fx:[['word','好高呀',1000,470,.5,2.8,'blue'],['spark',850,720,3.2,5.2,110]]},
// 8 借你的背
{bg:'bg.8',sk:[1270,620],FT:6.2,
 st:{ride:Q('ride',970,{y:980,s:.68,ts:1,a:{p:['ride.f','ride'],sp:2,hop:[1,20]},f:{seq:[[0,'ride'],[1,'ride.f'],[2.6,'ride.j'],[4.2,'ride.f']],end:5.4,hop:[2,30,1,2.6]},snd:[['wood',[.3,.7],240],['note',[1.2],784]]}),
  pail:pail(1248,560),frog:frog(752,752),bird:bird(770,272)},
 snd:[['note',[1.1],523],['note',[1.7],659],['note',[2.3],784],['note',[2.9],1046]],fx:[['word','嘿！',970,400,1,3.6,'gold'],['spark',970,520,2.4,5.4,150]]},
// 9 跑掉了
{bg:'bg.9',sk:[1306],FT:6,air:[['cloud',850,170,.6]],
 st:{fox:Q('fx.wave',790,{s:.55,ts:1.1,a:{p:['fx.wave2','fx.wave'],sp:4,hop:[2,34]},f:{seq:[[0,'fx.wave'],[1,'fx.wave2'],[1.6,'fx.run'],[2,'fx.run2'],[2.4,'fx.run'],[2.8,'fx.run2'],[3.2,'fx.back'],[4.4,'fx.run']],end:5.4,kf:[[0,0,0],[1.6,0,0],[3.4,-60,0],[4.6,-60,0],[5.4,0,0]]},snd:[['laugh',[.3]]]}),
  ingoat:igoat(1180),bird:bird(975,996),bfly:bfly(980,500)},
 snd:[['wood',[1.6,2,2.4,2.8],260],['hey',[3.4],560]],fx:[['word','再見～',790,540,.4,2.8,'gold'],['word','咩？',1180,620,3,5.4,'blue']]},
// 10 先看清楚
{bg:'bg.10',sk:[1270,620],FT:6.2,
 st:{goat:wgoat('gt.water',1010,{y:978,a:{p:['gt.water2','gt.water'],sp:1},f:{seq:[[0,'gt.water'],[1,'gt.water2'],[3,'gt.water'],[3.8,'gt.water3']],end:5.4,hop:[2,26,3.8,5]},snd:[['note',[.3],330]]}),
  frog:frog(752,752),infox:Q('top.shy',850,{y:312,s:.6,ts:1.1,a:{p:['top.ask','top.shy'],sp:2},f:{seq:[[0,'top.peek'],[2,'top.shy'],[3,'top.wave'],[3.4,'top.wave2'],[3.8,'top.wave'],[4.2,'top.wave2']],end:5.4},snd:[['hey',[.3],500]]}),
  pail:pail(1248,640)},
 snd:[['note',[1],392],['note',[2],440],['note',[3],523],['note',[3.6],659]],fx:[['word','我回來了',890,430,2.6,5.4,'green']]},
// 11 找人幫忙
{bg:'bg.11',sk:[1306,1002],FT:6,air:[['cloud',900,180,.55]],
 st:{farmer:Q('fm.stand',755,{s:.55,a:{p:['fm.wave','fm.wave2'],sp:3},f:{p:['fm.wave','fm.stand'],sp:1.6,w:[.4,4.8]},snd:[['note',[.3],392]]}),
  fox:Q('fx.shy',925,{y:1000,s:.46,ts:1.2,a:{p:['fx.ask','fx.shy'],sp:2},f:{p:['fx.shy','fx.ask','fx.up'],sp:1.4,w:[.4,5]},snd:[['blip',[.3]]]}),
  rope:Q('rope',1040,{y:1004,s:.72,ts:1.4,a:{p:['rope.f','rope'],sp:4,hop:[2,44]},f:{p:['rope.f','rope'],sp:3,w:[.5,4.4],hop:[4,30,.5,4.4]},snd:[['wood',[.3,.7],320]]}),
  ingoat:igoat(1215,{s:.68})},
 snd:[['note',[.6],523],['note',[1.2],659],['note',[1.8],784],['hey',[2.8],660]],fx:[['hearts',1000,700,1.4,5],['word','拜託拜託',930,520,.6,3.4,'gold']]},
// 12 上來了
{bg:'bg.12',sk:[1306,1002],FT:6.2,air:[['cloud',880,160],['cloud',1150,280,.5]],
 dec:[{img:'wl.well',x:1045,y:940,s:.66}],
 st:{farmer:Q('fm.pull',760,{s:.55,a:{p:['fm.pull2','fm.pull'],sp:3},f:{seq:[[0,'fm.pull'],[.6,'fm.pull2'],[1.2,'fm.pull'],[1.8,'fm.pull2'],[2.4,'fm.wave'],[3,'fm.wave2'],[3.6,'fm.wave']],end:5.4},snd:[['wood',[.3,.9],200]]}),
  goat:goat('gt.stand',1225,{s:.64}),
  fox:Q('fx.yay',980,{y:1002,s:.48,ts:1.1,a:{p:['fx.up2','fx.yay'],sp:3,hop:[2,34]},f:{p:['fx.wave','fx.yay','fx.wave2'],sp:2,w:[.3,5],hop:[5,30,.3,5]},snd:[['laugh',[.3]]]}),
  bird:bird(1000,520)},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.8,5.8],['word','上來了！',1010,450,1.2,4.8,'red']]}]});
}

START();
