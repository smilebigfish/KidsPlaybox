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
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:w==='dad'?.56:.52,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],{dad:330,son:523,big:392,sv:659,pr:440,rb:587}[w]]],...o});
const dad=(k,b,x,o={})=>man('dad',k,b,x,o),son=(k,b,x,o={})=>man('son',k,b,x,o),big=(k,b,x,o={})=>man('big',k,b,x,o),pr=(k,b,x,o={})=>man('pr',k,b,x,o),rb=(k,b,x,o={})=>man('rb',k,b,x,o);
const walk=(w,x,o={})=>man(w,'walk','walk2',x,{a:{p:[w+'.walk2',w+'.walk'],sp:3,hop:[2,20]},f:{p:[w+'.walk2',w+'.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[1.6,90,0],[3.4,-60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],...o});
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.44,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:988,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.62,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const bag=(x,o={})=>thing('bag',x,{snd:[['note',[.3,.5,.7],1318]],...o}),feast=(x,o={})=>thing('feast',x,{s:.66,...o}),gift=(x,o={})=>thing('gift',x,{snd:[['note',[.3,.6,.9],1568]],...o});
const pig=(x,o={})=>thing('pig',x,{s:.78,snd:[['wood',[.3,.6],130],['wood',[1.2],160]],...o}),pods=(x,o={})=>thing('pods',x,{s:.66,...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const PARTY=[['note',[.3,.9,1.5,2.1,2.7],523],['note',[.6,1.2,1.8,2.4],659],['wood',[.3,.9,1.5,2.1],200]];
KIT({side:'#a86a48',tray:'#f4e0c4',seek:['ring','ring.w',.66],pages:[
// 1
{bg:'bg.1',sk:[1315,985],FT:5.6,
 st:{dad:dad('clap','stand',990),son:son('wave','stand',1190),big:big('stand','clap',795),dog:dog(720,{y:1000,s:.38})},
 snd:END.slice(0,3),fx:[['word','我的孩子',990,480,.4,3.6,'gold'],['hearts',990,620,1,4.8]]},
// 2
{bg:'bg.2',sk:[1315,985],FT:5.8,
 st:{son:son('point','point2',1180),dad:dad('sad','think',975,{f:{p:['dad.think','dad.sad2'],sp:1.4,w:[.4,4.8]}}),bag:bag(765),bird:bird(790,440)},
 snd:[['note',[.4],523],['note',[2],330]],fx:[['word','分給我吧',1180,480,.4,2.8,'blue'],['word','好吧…',975,500,2.4,5.2,'gold']]},
// 3
{bg:'bg.3',sk:[700,985],FT:6,air:[['cloud',900,170,.55]],
 st:{son:walk('son',1040),dad:dad('wave','wave2',785),dog:dog(1225),bfly:bfly(1200,430)},
 snd:[['wood',[.3,.8,1.3,1.8,2.3],220],['hey',[3],420]],fx:[['word','我走囉！',1040,500,.3,2.8,'red'],['word','早點回來',785,480,2.4,5.2,'blue'],['dust',1040,940,.4,4]]},
// 4
{bg:'bg.4',sk:[1315,985],FT:6,
 st:{son:jump('son',985),feast:feast(775,{y:985,s:.52}),bag:bag(1205,{s:.52,f:{p:['bag.b','bag'],sp:6,w:[.3,5],wig:[10,.3,4.8]}}),cat:cat(1285,{y:1000,s:.36})},
 snd:PARTY,fx:[['word','都買！',985,480,.4,3.4,'red'],['confetti',.3,5],['notes',985,640,.5,4.6]]},
// 5
{bg:'bg.5',sk:[700,985],FT:6,
 st:{poor:pr('sad','sad2',985,{a:{p:['pr.sad2','pr.sad'],sp:1}}),empty:thing('empty',775,{s:.7,a:{p:['empty.b','empty'],sp:1.2}}),bird:bird(790,440),cat:cat(1225)},
 snd:[['wood',[.5,.8],90],['wood',[2.4,2.7],90],['note',[4],262]],fx:[['word','咕嚕咕嚕',985,500,.4,4.4,'blue'],['dust',775,940,.4,2.4]]},
// 6
{bg:'bg.6',sk:[1315,985],FT:6,
 st:{poor:pr('bow','stand',800,{a:{p:['pr.stand','pr.bow'],sp:1.2},f:{p:['pr.stand','pr.bow'],sp:1.6,w:[.3,5]}}),pig:pig(1180),pods:pods(985,{y:990,s:.56}),frog:frog(1285,{y:988,s:.45})},
 snd:[['wood',[.4,.7],130],['wood',[1.6,1.9],150],['wood',[3,3.3],130]],fx:[['word','齁齁！',1180,620,.4,3.4,'gold'],['word','肚子好餓…',800,500,2.4,5.2,'blue']]},
// 7
{bg:'bg.7',sk:[1315,985],FT:6,
 st:{poor:pr('think','sad',950,{f:{seq:[[0,'pr.sad'],[1.4,'pr.think'],[3,'pr.oh'],[3.8,'pr.stand']],end:5.4,hop:[1,50,3,3.7]}}),pig:pig(1190,{s:.72}),pods:pods(770),bird:bird(790,440)},
 snd:[['note',[1.4],494],['note',[3],659],['note',[3.8],784]],fx:[['word','爸爸家有飯吃',950,500,1,3.2,'gold'],['word','我要回去！',950,500,3.4,5.6,'red']]},
// 8
{bg:'bg.8',sk:[700,985],FT:6,
 st:{poor:walk('pr',1000),bird:bird(790,450,{f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.5,220,30],[3,320,-20],[5.2,0,0]]}}),bfly:bfly(1200,440),frog:frog(750)},
 snd:[['wood',[.3,.8,1.3,1.8,2.3],180]],fx:[['word','爸爸，我錯了',1000,500,.6,4.8,'blue'],['dust',1000,940,.4,4]]},
// 9
{bg:'bg.9',sk:[700,985],FT:6,
 st:{dad:dad('joy','walk',1180,{a:{p:['dad.walk2','dad.walk'],sp:4},f:{seq:[[0,'dad.walk'],[.35,'dad.walk2'],[.7,'dad.walk'],[1.05,'dad.walk2'],[1.4,'dad.walk'],[1.75,'dad.walk2'],[2.1,'dad.joy']],end:5.4,kf:[[0,60,0],[2.1,-128,0],[4.4,-128,0],[5.4,0,0]]},snd:[['wood',[.3,.65,1,1.35,1.7],220],['win',[2.4]]]}),poor:pr('sad','sad2',978),dog:dog(775),bird:bird(790,440)},
 snd:[['wood',[.3,.65,1,1.35,1.7],220],['win',[2.3]]],fx:[['word','我的孩子！',1100,480,.4,4,'red'],['dust',1180,940,.3,2.2],['hearts',1000,620,2.4,5.4]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{robe:jump('rb',955),dad:dad('point','point2',1190),gift:gift(775),servant:man('sv','clap','wave',1085,{y:905,s:.4,f:{p:['sv.wave','sv.clap'],sp:3,w:[.5,4.8]}})},
 snd:[['win',[.6]],['note',[2,2.3,2.6],1568]],fx:[['word','快拿好袍子！',1190,480,.4,3.4,'gold'],['spark',955,720,.6,5,130],['spark',775,860,1,5,100]]},
// 11
{bg:'bg.11',sk:[700,985],FT:6,
 st:{big:big('sad2','sad',1200,{a:{p:['big.sad','big.sad2'],sp:1}}),dad:dad('point','clap',975,{f:{p:['dad.point','dad.clap'],sp:1.4,w:[.4,5]}}),feast:feast(765,{y:985,s:.52}),cat:cat(1285,{y:1000,s:.36,f:{hop:[3,30,.6,4],wig:[10,.3,4.8],kf:[[0,0,0],[1.6,-40,0],[4,-40,0],[5.2,0,0]]}})},
 snd:PARTY.concat([['note',[3.4],294]]),fx:[['notes',765,780,.3,4],['word','哼！',1200,500,.6,3,'red'],['word','你常和我在一起',975,450,2.8,5.6,'gold']]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{dad:dad('clap','wave',985,{y:935}),robe:rb('joy','wave',1175,{a:{p:['rb.wave','rb.joy'],sp:3,hop:[2,30]}}),big:big('clap','wave',795),dog:dog(720,{y:1002,s:.36})},
 snd:END,fx:[['confetti',.3,5.8],['word','回家真好！',985,450,.6,4.8,'red'],['hearts',985,620,1,5]]}]});
}

START();
