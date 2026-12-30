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
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:.53,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],{zh:494,bs:330,wf:659}[w]]],...o});
const zh=(k,b,x,o={})=>man('zh',k,b,x,o),bs=(k,b,x,o={})=>man('bs',k,b,x,o),wife=(k,b,x,o={})=>man('wf',k,b,x,{s:.5,...o});
const run=(x,o={})=>zh('walk','walk2',x,{a:{p:['zh.walk2','zh.walk'],sp:5,hop:[2,26]},f:{p:['zh.walk2','zh.walk'],sp:8,w:[.3,4.8],kf:[[0,0,0],[1.4,100,0],[3,-90,0],[4.6,0,0]]},snd:[['wood',[.3,.55,.8,1.05,1.3,1.55],220]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:968,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.42,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const frog=(x,o={})=>Q('frog',x,{y:990,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.6,ts:1.2,a:{p:[k+'.w',k],sp:2.4},f:{p:[k+'.w',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const tape=(x,o={})=>thing('tape',x,o),stall=(x,o={})=>thing('stall',x,{y:955,snd:[['blip',[.3,.7]]],...o}),shoes=(x,o={})=>thing('shoes',x,{s:.7,snd:[['note',[.3,.7],1318]],...o}),shut=(x,o={})=>thing('shut',x,{y:955,s:.62,f:{p:['shut.w','shut'],sp:5,w:[.3,3]},snd:[['wood',[.3,.6,.9],180]],...o});
KIT({side:'#a8884a',tray:'#f2e4c4',seek:['coin','coin.w',.66],pages:[
// 1
{bg:'bg.1',sk:[700,985],FT:5.6,
 st:{zheng:zh('think','stand',955,{a:{p:['zh.stand','zh.think'],sp:1.4,hop:[1,20]}}),wife:wife('wave','stand',1185),dog:dog(780),cat:cat(1270)},
 snd:[['note',[.5],523],['note',[1],494]],fx:[['word','鞋子破了',955,500,.5,3.4,'blue'],['word','去買新的',1185,520,2.4,5,'gold']]},
// 2
{bg:'bg.2',sk:[1315,985],FT:5.8,
 st:{zheng:zh('hold_c','hold_c2',955),tape:tape(775),wife:wife('clap','stand',1185),cat:cat(1265,{f:{hop:[5,40,.3,4.6],wig:[12,.3,4.8],kf:[[0,0,0],[1.4,-60,0],[3,-20,0],[4.4,0,0]]}})},
 snd:[['note',[.5],587],['note',[1],659],['note',[1.5],698]],fx:[['word','量好了！',955,500,.5,3.6,'gold'],['spark',955,800,.6,4,80]]},
// 3
{bg:'bg.3',sk:[700,985],FT:6,air:[['cloud',900,160,.55]],
 st:{zheng:run(1000),tape:tape(775,{a:{p:['tape.w','tape'],sp:5,hop:[2,30]}}),bird:bird(790,450),dog:dog(1220)},
 snd:[['wood',[.3,.8,1.3,1.8],220],['hey',[2.5,2.9],420]],fx:[['word','走囉！',1000,500,.3,2.8,'gold'],['word','繩子呢？！',790,620,2.6,5.4,'red'],['dust',1000,940,.3,4]]},
// 4
{bg:'bg.4',sk:[1315,985],FT:6,
 st:{zheng:zh('oh','stand',960,{a:{p:['zh.stand','zh.oh'],sp:2,hop:[1,30]}}),boss:bs('wave','stand',1185),stall:stall(772),frog:frog(720,{y:998,s:.38})},
 snd:[['hey',[.4],600],['hey',[1.2],420],['wood',[2.6,3],300]],fx:[['word','好多鞋子！',960,500,.4,3.2,'gold'],['word','來看看喔',1185,520,2.2,5,'blue']]},
// 5
{bg:'bg.5',sk:[700,985],FT:6,
 st:{zheng:zh('think','sad',960,{f:{seq:[[0,'zh.stand'],[1,'zh.think'],[2.2,'zh.oh'],[3.4,'zh.sad'],[4.2,'zh.oh']],end:5.4,wig:[3,1,4]},snd:[['hey',[2.2],520]]}),boss:bs('think','stand',1185),shoes:shoes(775),bird:bird(790,450)},
 snd:[['note',[1],392],['hey',[2.3],600],['note',[3.4],262]],fx:[['word','尺碼呢？！',960,490,2,5,'red'],['drops',960,640,2.2,4.6]]},
// 6
{bg:'bg.6',sk:[1315,985],FT:6,
 st:{zheng:zh('point','point2',955,{a:{p:['zh.wave','zh.point'],sp:3,hop:[2,26]},f:{p:['zh.point','zh.point2'],sp:3,w:[.3,5],hop:[5,20,.3,4.6]},snd:[['hey',[.3],560]]}),boss:bs('oh','point',1185,{f:{p:['bs.oh','bs.point'],sp:1.6,w:[1.4,5]}}),shoes:shoes(775),cat:cat(720,{y:998,s:.36})},
 snd:[['hey',[.4],560],['hey',[2],330]],fx:[['word','我回去拿！',955,490,.3,2.8,'red'],['word','用腳試呀！',1185,520,2.2,5.2,'gold']]},
// 7
{bg:'bg.7',sk:[1315,985],FT:6,
 st:{zheng:run(975),dog:dog(1215,{f:{hop:[8,30,.3,4.8],wig:[8,.3,4.8]}}),bfly:Q('bfly',800,{y:450,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]]}),frog:frog(750)},
 snd:[['wood',[.3,.55,.8,1.05,1.3,1.55,1.8,2.05],220]],fx:[['word','呼！呼！',975,500,.4,4.4,'blue'],['drops',975,640,.5,4.4],['dust',975,940,.3,4.4]]},
// 8
{bg:'bg.8',sk:[1315,985],FT:5.8,
 st:{zheng:zh('joy','joy2',955,{a:{p:['zh.joy2','zh.joy'],sp:4,hop:[2,40]},f:{p:['zh.joy2','zh.joy'],sp:4,w:[.3,3],hop:[4,26,.3,3]},snd:[['win',[.4]]]}),tape:tape(775),wife:wife('sad2','stand',1185),cat:cat(1265)},
 snd:[['win',[.4]],['note',[3],330]],fx:[['word','找到了！',955,490,.3,3,'gold'],['word','真糊塗',1185,520,2.6,5.2,'blue'],['spark',775,880,.4,3,90]]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{zheng:run(975),sun:Q('sun',1190,{y:380,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],kf:[[0,0,0],[2.5,0,60],[4.6,0,120],[5.4,0,0]]},snd:[['note',[.5,1.5,2.5],392]]}),bird:bird(790,450),dog:dog(760)},
 snd:[['wood',[.3,.55,.8,1.05,1.3,1.55],220]],fx:[['word','等等我呀！',975,500,.4,4,'red'],['dust',975,940,.3,4.4]]},
// 10
{bg:'bg.10',sk:[1315,985],FT:6,
 st:{shut:shut(1185),zheng:zh('sad','sad2',950,{a:{p:['zh.sad2','zh.sad'],sp:1},f:{p:['zh.oh','zh.sad','zh.sad2'],sp:1,w:[.4,5]},snd:[['note',[.4],294],['note',[1.4],262]]}),cat:cat(775,{y:965,s:.48}),frog:frog(1275,{y:998,s:.44})},
 snd:[['wood',[.3,.6],180],['note',[1.2],330],['note',[2],294],['note',[2.8],262]],fx:[['word','打烊了…',1185,520,.4,3.4,'blue'],['word','啊！',950,500,.8,3.6,'red']]},
// 11
{bg:'bg.11',sk:[700,985],FT:6,
 st:{zheng:zh('think','stand',965,{f:{seq:[[0,'zh.think'],[2.6,'zh.oh'],[4,'zh.joy']],end:5.4,hop:[2,24,4,5.2]}}),wife:wife('point','point2',1190,{y:948}),shut:shut(770,{s:.55}),bird:bird(790,400)},
 snd:[['note',[.4],494],['hey',[2],660],['note',[4],784]],fx:[['word','我只信尺碼…',965,500,.3,2.2,'blue'],['word','用腳試呀！',1185,470,2,5,'gold']]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{zheng:zh('joy','clap',955,{a:{p:['zh.clap','zh.joy'],sp:4,hop:[2,40]},f:{p:['zh.walk','zh.walk2'],sp:4,w:[.3,5],hop:[6,20,.3,4.6]}}),boss:bs('clap','wave',1185),shoes:shoes(785),dog:dog(725,{y:1000,s:.38})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',.3,5.8],['word','剛剛好！',955,490,.6,4.8,'red'],['spark',785,900,.6,5,90]]}]});
}

START();
