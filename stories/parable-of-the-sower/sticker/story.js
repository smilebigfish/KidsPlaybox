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
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:.55,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],440]],...o});
const walk=(w,x,o={})=>man(w,'walk','walk2',x,{a:{p:[w+'.walk2',w+'.walk'],sp:3,hop:[2,20]},f:{p:[w+'.walk2',w+'.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[1.6,90,0],[3.4,-60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],...o});
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.44,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:988,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.62,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const sw=(k,b,o={},x=985)=>man('sw',k,b,x,o);
const toss=(x,o={})=>man('sw','point','point2',x,{f:{p:['sw.point2','sw.point'],sp:3,w:[.3,4.8]},snd:[['wood',[.3,.9,1.5,2.1],520]],...o});
const bag=(x,o={})=>thing('bag',x,{s:.7,...o}),seeds=(x,o={})=>thing('seeds',x,{s:.7,a:{p:['seeds.b','seeds'],sp:3},f:{p:['seeds.b','seeds'],sp:5,w:[.3,5],hop:[3,20,.3,3]},snd:[['blip',[.3,.6,.9,1.2]]],...o});
const rock=(x,o={})=>thing('rock',x,{s:.8,snd:[['wood',[.3,.8],130]],...o}),thorn=(x,o={})=>thing('thorn',x,{s:.82,a:{p:['thorn.b','thorn'],sp:2,wig:[4]},f:{p:['thorn.b','thorn'],sp:4,w:[.3,5],wig:[8,.3,4.8]},snd:[['wood',[.3,.6,.9],260]],...o});
const sprout=(x,o={})=>thing('sprout',x,{s:.85,snd:[['note',[.3],523],['note',[.7],659],['note',[1.1],784]],...o});
const worm=(x,o={})=>thing('worm',x,{y:985,s:.6,ts:1.25,a:{p:['worm.b','worm'],sp:2.4,wig:[6]},f:{p:['worm.b','worm'],sp:5,w:[.3,5],hop:[3,22,.3,4]},snd:[['blip',[.3]],['tweet',[1],500]],...o});
const wh=(k,x,o={})=>thing(k,x,{s:.78,y:975,a:{p:[k+'.b',k],sp:2,wig:[5]},f:{p:[k+'.b',k],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,.6,.9],{w3:523,w6:659,w10:784}[k]]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.9,ts:1.15,a:{p:['sun.o','sun'],sp:2},f:{p:['sun.o','sun'],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,1],880]],...o});
const fly=(x,y,o={})=>bird(x,y,{s:.85,f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,30,420],[2,30,440],[2.6,30,420],[3.2,30,440],[4.4,0,0]]},snd:[['tweet',[.3,1.5,2.1,2.7]]],...o});
KIT({side:'#8a8a48',tray:'#f4e8c4',seek:['snail','snail.w',.66],pages:[
{bg:'bg.1',sk:[1315,985],FT:5.6,st:{sower:walk('sw',985),bag:bag(775),bird:bird(790,440),dog:dog(1225)},
 snd:END.slice(0,3),fx:[['word','撒種去！',985,500,.4,3.6,'gold'],['dust',985,940,.4,4]]},
{bg:'bg.2',sk:[1315,975],FT:5.8,st:{sower:toss(1040),seeds:seeds(780,{y:978}),cat:cat(1275,{y:1000,s:.36}),bfly:bfly(1200,430)},
 snd:[['wood',[.3,.9,1.5,2.1],520]],fx:[['word','撒！',1000,500,.3,2.6,'gold'],['dust',780,940,1,4]]},
{bg:'bg.3',sk:[1315,975],FT:5.8,st:{bird:fly(800,460),seeds:seeds(830,{y:978}),frog:frog(1275,{y:988}),sower:sw('sad','sad2',{a:{p:['sw.sad2','sw.sad'],sp:1.4}},1060)},
 snd:[['tweet',[.3,1.5,2.1]],['wood',[1.6,2.2,2.8],700]],fx:[['word','啄啄啄',830,520,1,3.8,'red'],['word','啊！種子',1060,500,2.6,5.4,'blue']]},
{bg:'bg.4',sk:[700,985],FT:5.6,st:{sower:toss(985),rock:rock(1200),seeds:seeds(775),frog:frog(1285,{y:988,s:.46})},
 snd:[['wood',[.3,.9,1.5],520],['wood',[2,2.6],130]],fx:[['word','叩叩',1200,700,1.6,4.4,'blue'],['dust',775,930,.6,3.4]]},
{bg:'bg.5',sk:[700,985],FT:6,st:{sprout:sprout(770,{a:{p:['sprout.b','sprout'],sp:2.4,hop:[1,20]},f:{p:['sprout.b','sprout'],sp:4,w:[.3,5],hop:[2,34,.3,2.4]}}),rock:rock(1225),worm:worm(1100),sower:jump('sw',945)},
 snd:[['note',[.3],523],['note',[.7],659],['note',[1.1],784],['win',[2]]],fx:[['word','啵！啵！',770,720,.3,3,'gold'],['spark',770,880,.4,4,110]]},
{bg:'bg.6',sk:[1315,975],FT:6,st:{sun:sun(800,430),dry:thing('dry',775,{s:.85,a:{p:['dry.b','dry'],sp:1.4},f:{p:['dry.b','dry'],sp:2,w:[.3,5]},snd:[['note',[.4],392],['note',[1],330],['note',[1.6],262]]}),rock:rock(1225),sower:sw('think','sad',{},1010)},
 snd:[['note',[.5],392],['note',[1.2],330],['note',[1.9],262]],fx:[['word','好曬！',1010,500,.6,3.4,'red'],['drops',1010,730,1,4.6],['dust',775,930,1,3]]},
{bg:'bg.7',sk:[700,985],FT:5.6,st:{sower:toss(985),thorn:thorn(1215),seeds:seeds(775),cat:cat(1300,{y:1000,s:.36,f:{hop:[3,44,.6,3],wig:[10,.3,4.8],kf:[[0,0,0],[1,26,0],[4,26,0],[5,0,0]]}})},
 snd:[['wood',[.3,.9,1.5],520],['wood',[2,2.4],260]],fx:[['word','刺刺的！',1200,700,1,4,'red'],['dust',775,930,.6,3.4]]},
{bg:'bg.8',sk:[1315,975],FT:6,st:{choke:thing('choke',815,{s:.82,y:975,a:{p:['choke.b','choke'],sp:2,wig:[5]},f:{p:['choke.b','choke'],sp:4,w:[.3,5],wig:[9,.3,4.8]},snd:[['note',[.4],440],['note',[1.2],392]]}),thorn:thorn(1190,{s:.95,f:{p:['thorn.b','thorn'],sp:3,w:[.3,5],hop:[2,22,.3,3]}}),bird:bird(790,440),sower:sw('sad2','think',{a:{p:['sw.think','sw.sad2'],sp:1}},1000)},
 snd:[['wood',[.4,.9,1.4],240],['note',[2.6],294]],fx:[['word','好擠！',790,560,.6,4,'blue'],['drops',790,780,1,4]]},
{bg:'bg.9',sk:[1315,985],FT:5.8,st:{sower:toss(990),soil:thing('soil',775,{s:.85,snd:[['note',[.3,.8],659]]}),worm:worm(1225),bfly:bfly(1200,430)},
 snd:[['wood',[.3,.9,1.5,2.1],520],['win',[2.6]]],fx:[['word','好土！',775,700,1,4,'gold'],['spark',775,900,1,5,110]]},
{bg:'bg.10',sk:[700,985],FT:6,st:{sprout:sprout(775,{f:{p:['sprout.b','sprout'],sp:3,w:[.3,5],hop:[2,40,.3,2.4]}}),rain:thing('rain',1195,{y:900,s:.9,a:{p:['rain.b','rain'],sp:3},f:{p:['rain.b','rain'],sp:6,w:[.3,5],kf:[[0,0,0],[2,-260,0],[3.6,-260,0],[5.2,0,0]]},snd:[['blip',[.3,.6,.9,1.2,1.5,1.8]]]}),worm:worm(1000,{y:990,s:.55}),bird:bird(790,440)},
 snd:[['blip',[.3,.6,.9,1.2,1.5]],['note',[2.4],523],['note',[2.9],784]],fx:[['word','滴答滴答',985,520,.4,3.6,'blue'],['notes',775,800,2,5]]},
{bg:'bg.11',sk:[1315,985],FT:6.2,st:{sower:man('sw','joy','joy2',1085,{y:890,s:.46,a:{p:['sw.joy2','sw.joy'],sp:3,hop:[2,34]},f:{p:['sw.joy2','sw.joy'],sp:4,w:[.3,5],hop:[5,24,.3,4.8]},snd:[['laugh',[.3]]]}),w30:wh('w3',775),w60:wh('w6',965),w100:wh('w10',1185,{s:.82})},
 snd:[['note',[.5],523],['note',[1.3],659],['note',[2.1],784],['win',[3]]],fx:[['word','三十倍',775,720,.5,5.6,'blue'],['word','六十倍',965,660,1.3,5.6,'red'],['word','一百倍！',1185,600,2.1,5.8,'gold'],['confetti',3,6]]},
{bg:'bg.12',sk:[1315,985],FT:6.2,st:{sower:sw('wave','stand',{a:{p:['sw.wave2','sw.wave'],sp:3}}),w100:wh('w10',1195,{s:.82}),dog:dog(745,{y:980,s:.42}),bird:bird(790,440)},
 snd:END,fx:[['confetti',.3,5.8],['word','用心聽',985,450,.6,4.8,'red'],['hearts',985,620,1,5]]}]});
}

START();
