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
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:w==='kg'||w==='nk'?.56:.52,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],{ng:392,kg:262,nk:294,ya:523}[w]]],...o});
const ng=(k,b,x,o={})=>man('ng',k,b,x,o),kg=(k,b,x,o={})=>man('kg',k,b,x,o),nk=(k,b,x,o={})=>man('nk',k,b,x,o),ya=(k,b,x,o={})=>man('ya',k,b,x,o);
const TUNE=[['tweet',[.3],523],['note',[.3,.9,1.5,2.1],392],['note',[.6,1.2,1.8,2.4],523],['note',[3,3.6],659]];
const playing=(x,o={})=>ya('play','play2',x,{a:{p:['ya.play2','ya.play'],sp:2},f:{p:['ya.play2','ya.play'],sp:4,w:[.3,5]},snd:TUNE,...o});
const band=(x,o={})=>Q('band',x,{y:958,s:.78,ts:1,a:{p:['band.b','band'],sp:2},f:{p:['band.b','band'],sp:4,w:[.3,5],hop:[2,12,.3,4.6]},snd:TUNE,...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.42,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o={})=>Q('bfly',x,{y,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-200,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>Q('frog',x,{y:992,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.6,ts:1.2,a:{p:[k+'.w',k],sp:2.4},f:{p:[k+'.w',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const yu=(x,o={})=>thing('yu',x,{s:.7,snd:[['note',[.3,.7],587]],...o}),bag=(x,o={})=>thing('bag',x,{s:.7,snd:[['note',[.3,.5,.7],1318]],...o}),pack=(x,o={})=>thing('pack',x,{s:.62,...o});
const CLAP=[['wood',[.3,.55,.8,1.05],500]];
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
KIT({side:'#a86a48',tray:'#f4dcc0',seek:['jade','jade.w',.66],pages:[
// 1
{bg:'bg.1',sk:[1315,985],FT:5.8,
 st:{king:kg('clap','stand',1190,{f:{p:['kg.clap','kg.joy'],sp:2,w:[.4,4.8]}}),band:band(945),yu:yu(725,{y:990,s:.55}),bird:bird(790,440)},
 snd:TUNE,fx:[['word','嗚嘟嘟～',945,620,.4,4.4,'gold'],['notes',945,700,.3,4.8],['word','好聽！',1190,500,2.4,5,'red']]},
// 2
{bg:'bg.2',sk:[1315,985],FT:5.8,air:[['cloud',900,160,.55]],
 st:{nan:ng('think','stand',980),bag:bag(775),frog:frog(1265),bfly:bfly(1200,460)},
 snd:[['note',[1],392],['note',[1.6],440]],fx:[['word','好想要錢',980,500,.6,4,'blue'],['spark',775,880,.5,4,80]]},
// 3
{bg:'bg.3',sk:[700,985],FT:5.8,
 st:{nan:ng('bow','joy',950,{f:{seq:[[0,'ng.stand'],[1,'ng.joy'],[2.4,'ng.bow'],[4,'ng.joy']],end:5.4},a:{p:['ng.stand','ng.bow'],sp:1.4}}),king:kg('wave','stand',1190),yu:yu(775),cat:cat(725,{y:998,s:.36})},
 snd:[['note',[1],523],['note',[3],262]],fx:[['word','我很會吹！',950,500,.6,2.8,'red'],['word','好，加入！',1190,480,2.8,5.4,'gold']]},
// 4
{bg:'bg.4',sk:[1315,985],FT:6,
 st:{nan:ng('fake','play2',1200,{a:{p:['ng.play2','ng.fake'],sp:2},f:{p:['ng.play2','ng.fake'],sp:4,w:[.3,5]},snd:[['wood',[.8],140]]}),band:band(945),bird:bird(790,440),cat:cat(725)},
 snd:TUNE,fx:[['notes',945,700,.3,4.8],['word','（沒聲音）',1195,500,1.6,5,'blue']]},
// 5
{bg:'bg.5',sk:[1315,985],FT:5.8,
 st:{nan:ng('hold2','hold',950,{a:{p:['ng.hold','ng.hold2'],sp:2,hop:[2,20]}}),king:kg('wave','wave2',1190),bag:bag(770),frog:frog(725,{y:988,s:.46})},
 snd:[['note',[.5,.7,.9],1318],['note',[2,2.2,2.4],1568]],fx:[['word','大家都有賞',1190,480,.4,3.4,'gold'],['word','嘻嘻',950,520,2.2,5,'blue'],['spark',770,860,.5,4.8,90]]},
// 6
{bg:'bg.6',sk:[1315,985],FT:5.8,
 st:{nan:ng('joy','joy2',945,{a:{p:['ng.joy2','ng.joy'],sp:3,hop:[2,30]},f:{p:['ng.joy2','ng.joy'],sp:4,w:[.3,5],hop:[5,22,.3,4.8]},snd:[['laugh',[.3]]]}),player:ya('think','stand',1185),yu:yu(770,{a:{p:['yu.w','yu'],sp:1,wig:[6]}}),bird:bird(790,440)},
 snd:[['laugh',[.4,2]],['note',[3.4],294]],fx:[['word','哈哈！',945,500,.4,3,'red'],['word','不練習嗎？',1185,500,2.4,5.2,'blue']]},
// 7
{bg:'bg.7',sk:[1315,985],FT:6,
 st:{newking:nk('point','stand',1190),nan:ng('oh','stand',960,{a:{p:['ng.stand','ng.oh'],sp:2,hop:[1,30]},f:{p:['ng.oh','ng.sad'],sp:1.4,w:[1.2,5],hop:[1,60,1.2,1.9]},snd:[['hey',[1.2],600]]}),band:band(800,{s:.6,y:975,f:{p:['band.b','band'],sp:2,w:[.3,3]},snd:[['wood',[.4,.8,1.2],300]]}),cat:cat(1285,{y:998,s:.4})},
 snd:[['note',[.3],392],['note',[.6],523],['hey',[1.3],600]],fx:[['word','一個一個吹！',1190,480,.3,3.4,'gold'],['word','什麼？！',960,500,1.3,4.6,'red']]},
// 8
{bg:'bg.8',sk:[1315,985],FT:6,
 st:{player:playing(960),newking:nk('clap','joy',1190,{f:{p:['nk.clap','nk.joy'],sp:2,w:[2.4,5]},snd:CLAP}),nan:ng('ears','sad',770,{a:{p:['ng.sad','ng.ears'],sp:1.2},f:{p:['ng.ears','ng.sad'],sp:6,w:[.3,5],wig:[4,.3,5]}}),bird:bird(790,440)},
 snd:TUNE.concat([['wood',[4.2,4.4,4.6,4.8],500]]),fx:[['notes',960,640,.3,4],['word','好聽！',1190,480,2.6,5.2,'gold'],['drops',770,640,.6,4.6]]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{nan:ng('fake','play2',955,{a:{p:['ng.fake','ng.play2'],sp:1.2},f:{p:['ng.play2','ng.fake'],sp:6,w:[.3,3.6],wig:[5,.3,3.6]},snd:[['wood',[.5,1.3,2.1],120]]}),newking:nk('think','stand',1190),player:ya('oh','stand',765,{a:{p:['ya.stand','ya.oh'],sp:1.4}}),frog:frog(1265,{s:.46,y:985})},
 snd:[['wood',[.5,1.3,2.1],120],['hey',[3.6],500]],fx:[['word','噗…噗…',955,520,.4,3,'blue'],['word','你不會吹！',765,500,3,5.6,'red'],['dust',955,700,.5,3]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{nan:ng('walk','walk2',1000,{a:{p:['ng.walk2','ng.walk'],sp:5,hop:[2,26]},f:{p:['ng.walk2','ng.walk'],sp:8,w:[.3,4.8],kf:[[0,0,0],[2,200,0],[2.1,-200,0],[4.6,0,0]]},snd:[['wood',[.3,.55,.8,1.05,1.3,1.55],220]]}),pack:pack(775),cat:cat(1225,{y:980,s:.46}),bfly:bfly(800,440,{f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]}})},
 snd:[['wood',[.3,.55,.8,1.05,1.3,1.55,2.4,2.65,2.9],220]],fx:[['word','快溜！',1000,500,.3,3.4,'red'],['dust',1000,940,.3,4.4]]},
// 11
{bg:'bg.11',sk:[700,985],FT:6,
 st:{player:ya('wave','stand',1185),nan:ng('think','sad',960,{f:{seq:[[0,'ng.sad'],[1.6,'ng.think'],[3.2,'ng.oh'],[4,'ng.joy']],end:5.4}}),yu:yu(775),bird:bird(790,440)},
 snd:[['note',[.4],523],['note',[2],659],['note',[4],784]],fx:[['word','可以學呀',1185,490,.4,3,'gold'],['word','好！我學！',960,500,3.6,5.6,'red']]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{nan:ng('play','play2',955,{a:{p:['ng.play2','ng.play'],sp:2},f:{p:['ng.play2','ng.play'],sp:4,w:[.3,5],hop:[5,14,.3,5]},snd:TUNE}),player:ya('clap','joy',1190),frog:frog(720),cat:cat(810,{y:990,s:.4})},
 snd:END.concat([['wood',[4,4.2,4.4],500]]),fx:[['confetti',.3,5.8],['word','我會吹了！',955,490,.6,4.8,'red'],['notes',955,620,.4,5]]}]});
}

START();
