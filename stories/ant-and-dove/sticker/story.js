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
// 人物：C(前綴,姿勢,另一個姿勢,x)
const C=(p,k,b,x,o={})=>Q(p+'.'+k,x,{y:945,s:.55,a:{p:[p+'.'+b,p+'.'+k],sp:2.2},f:{p:[p+'.'+b,p+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3,.9],440]],...o});
const WK=(p,x,o={})=>C(p,'walk','walk2',x,{a:{p:[p+'.walk2',p+'.walk'],sp:3,hop:[2,20]},f:{p:[p+'.walk2',p+'.walk'],sp:5,w:[.3,4.8],kf:[[0,0,0],[1.6,80,0],[3.4,-60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3],220]],...o});
const JP=(p,x,o={})=>C(p,'joy','joy2',x,{a:{p:[p+'.joy2',p+'.joy'],sp:4,hop:[2,40]},f:{p:[p+'.joy2',p+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
// 東西：T(名字,x)，名字和名字.b 兩格
const T=(k,x,o={})=>Q(k,x,{y:968,s:.7,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,3]},snd:[['wood',[.3,.7],420]],...o});
// 指定兩格的動物或角色：A(圖1,圖2,x)
const A=(i,j,x,o={})=>Q(i,x,{y:968,s:.7,ts:1.2,a:{p:[j,i],sp:1.8,hop:[1,24]},f:{p:[j,i],sp:3,w:[.3,5],hop:[3,24,.3,3.6]},snd:[['note',[.3,.8],520]],...o});
// 天上飛的
const F=(i,j,x,y,o={})=>Q(i,x,{y,s:.7,ts:1.25,a:{p:[j,i],sp:5,hop:[3,30,.2,1.7]},f:{p:[j,i],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,110,-50],[2.8,-40,-70],[4,-90,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bird=(x=790,y=440,o={})=>F('bird','bird.f',x,y,{s:.66,...o});
const bfly=(x=1200,y=430,o={})=>F('bfly','bfly.b',x,y,{s:.66,f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-110,-70],[3,-190,20],[4.2,-90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]],...o});
const frog=(x,o={})=>A('frog','frog.p',x,{y:988,s:.46,ts:1.5,snd:[['wood',[.3,.9],220]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.46,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.42,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const sheep=(x,o={})=>A('wf.sh.stand','wf.sh.happy',x,{y:988,s:.42,snd:[['note',[.3,.9],392]],...o});
const sun=(x,y,o={})=>Q('sun',x,{y,s:.9,ts:1.15,a:{p:['sun.o','sun'],sp:2},f:{p:['sun.o','sun'],sp:3,w:[.3,5],wig:[8,.3,4.8]},snd:[['note',[.3,1],880]],...o});
const W=(t,x,y=500,a=.4,b=4,c='gold')=>['word',t,x,y,a,b,c];
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
// 一頁：P(背景, 聲音點x, 貼紙, 特效, 結尾聲音)
let PN=0;const P=(sk,st,fx=[],snd=[['note',[.5],523],['note',[1.2],659],['note',[1.9],784]])=>({bg:'bg.'+(++PN),sk:[sk,985],FT:6,st,fx,snd});
//h
const an=(k,b,x,o={})=>Q('ans.'+k,x,{y:962,s:.56,ts:1.25,a:{p:['ans.'+b,'ans.'+k],sp:2.4,hop:[1,18]},f:{p:['ans.'+b,'ans.'+k],sp:4,w:[.3,5],hop:[3,30,.3,3.6]},snd:[['tweet',[.3,.8],900]],...o});
const hu=(k,b,x,o)=>C('hu',k,b,x,o);
const dv=(i,x,y,o={})=>Q(i,x,{y,s:.68,ts:1.2,a:{p:[i+'.u',i],sp:1.6,hop:[1,22]},f:{p:[i+'.u',i+'.d'],sp:6,w:[.3,3.4],hop:[3,30,.3,3]},snd:[['note',[.3],392],['note',[.6],330],['note',[1.8],392],['note',[2.1],330]],...o});
const fly=(i,x,y,dx,dy,o={})=>Q(i,x,{y,s:.68,ts:1.2,a:{p:[i+'.u',i+'.d'],sp:3,hop:[1.5,26]},f:{p:[i+'.u',i+'.d'],sp:7,w:[.3,5],kf:[[0,0,0],[1.8,dx,dy],[3.4,dx,dy],[5.2,0,0]]},snd:[['wood',[.3,.6,.9,1.2],420],['note',[2],660]],...o});
const water=(x,o={})=>T('water',x,{y:985,s:.72,a:{p:['water.b','water'],sp:2},f:{p:['water.b','water'],sp:6,w:[.3,5]},snd:[['blip',[.3,.7,1.1,1.5]]],...o});
const leaf=(x,o={})=>T('leaf',x,{y:988,s:.8,a:{p:['leaf.b','leaf'],sp:1.4,hop:[1,10]},f:{p:['leaf.b','leaf'],sp:2,w:[.3,5],kf:[[0,0,0],[2.4,50,-6],[4.8,0,0]]},snd:[['blip',[.4,1.4,2.4]]],...o});
const net=(x,o={})=>T('net',x,{y:975,s:.8,a:{p:['net.b','net'],sp:2,wig:[4]},f:{p:['net.b','net'],sp:4,w:[.3,5],wig:[10,.3,3]},snd:[['wood',[.3,.9],200]],...o});
const fsh=(x,o={})=>A('fish','fish.j',x,{y:975,s:.66,ts:1.4,a:{p:['fish.j','fish'],sp:1.5,hop:[1,40]},f:{p:['fish.j','fish'],sp:3,w:[.3,5],kf:[[0,0,0],[.8,-40,-150],[1.6,-80,0],[2.6,-40,-120],[3.4,0,0]]},snd:[['blip',[.3,1.8]]],...o});
KIT({side:'#4a7a5a',tray:'#e4efd8',seek:['acorn','acorn.w',.66],pages:[
P(700,{ant:an('walkA','walkB',975,{f:{p:['ans.walkB','ans.walkA'],sp:5,w:[.3,4.8],kf:[[0,0,0],[2.4,60,0],[4.8,0,0]]},snd:[['wood',[.3,.8,1.3,1.8],500]]}),dove:dv('dove',1180,620),water:water(770),bfly:bfly(1260,420)},[W('早安！',975,560,.4,3.6),['notes',975,720,1,4.5]]),
P(700,{ant:an('stand','clap',975,{f:{p:['ans.stand','ans.clap'],sp:1.4,w:[.3,5]}}),water:water(765),frog:frog(1270,{y:985}),dove:dv('rdove',800,560)},[W('好渴',975,600,.4,3.6,'blue')]),
P(1315,{ant:an('happy','stand',975,{y:985,s:.5,f:{p:['ans.happy','ans.stand'],sp:6,w:[.3,5],hop:[5,20,.3,4.8],wig:[10,.3,4.8]},snd:[['tweet',[.3,.6,.9,1.2],1100]]}),water:water(765,{s:.8}),fish:fsh(1225),frog:frog(1285,{y:988,s:.46})},[W('救命！',975,640,.4,4,'red'),['drops',975,860,.3,4.6],['drops',800,880,.3,2.4]],[['blip',[.3,.5,.7]],['note',[2],262]]),
P(700,{dove:dv('dove',1190,640,{s:.74}),ant:an('happy','stand',965,{y:985,s:.5}),water:water(765),bird:bird()},[W('在這裡！',965,720,.4,3,'red'),W('我來幫你',1180,480,2.4,5.2,'blue')]),
P(700,{dove:fly('dove.l',1180,600,-170,60,{a:{p:['dove.l','dove.u'],sp:1.5,hop:[1.5,22]},f:{p:['dove.u','dove.d'],sp:6,w:[.3,4],kf:[[0,0,0],[1.6,-190,70],[2.6,-190,70],[4.4,0,0]]}}),ant:an('happy','stand',955,{y:985,s:.5}),water:water(765),fish:fsh(1235)},[W('接好喔！',985,450,.4,3.2,'gold'),['dust',985,940,1.8,3.6]]),
P(1315,{leaf:leaf(965,{s:.95}),ant:an('happy','stand',975,{y:952,s:.5,f:{p:['ans.happy','ans.clap'],sp:3,w:[.3,5],kf:[[0,0,0],[2.4,50,-6],[4.8,0,0]]}}),dove:dv('dove',1205,600),frog:frog(775,{y:990})},[W('抓住了！',975,620,.6,4.2,'red'),['spark',975,880,.5,4,100]],[['win',[.5]],['note',[2],784]]),
P(700,{ant:an('clap','clap2',940),dove:dv('dove',1170,962,{y:962,f:{p:['dove.s','dove'],sp:2,w:[.3,5],hop:[3,20,.3,3]}}),leaf:leaf(775,{y:975,s:.62,f:{p:['leaf.b','leaf'],sp:3,w:[.3,5],wig:[8,.3,4.8]}}),bfly:bfly()},[W('謝謝你',940,620,.4,3.6,'gold'),W('不客氣',1170,620,2.4,5.2,'blue'),['hearts',1060,760,1,5]]),
P(700,{hunter:hu('think','stand',790,{f:{p:['hu.walk2','hu.walk'],sp:3,w:[.3,3.6],kf:[[0,-50,0],[3.6,30,0],[5,0,0]]},snd:[['wood',[.4,1,1.6,2.2],180]]}),net:net(975),dove:dv('dove',1205,640,{a:{p:['dove.s','dove'],sp:.5,hop:[1,8]},f:{p:['dove.s','dove'],sp:1,w:[.3,5]},snd:[['note',[.5],196],['note',[1.6],175]]}),ant:an('stand','happy',1260,{y:985,s:.4})},[W('噓…',790,480,.4,3.4,'blue'),['notes',1205,500,.6,4]],[['note',[.5],294],['note',[1.3],262]]),
P(700,{hunter:hu('wave','point',975,{f:{p:['hu.point','hu.wave2'],sp:2,w:[.3,5],hop:[2,18,1,2.6]}}),dove:dv('dove',1215,650),ant:an('walkA','walkB',780,{y:985,s:.46,f:{p:['ans.walkB','ans.walkA'],sp:8,w:[.3,3.4],kf:[[0,0,0],[3.2,110,0],[5,0,0]]}}),bird:bird()},[W('一、二、三',975,450,.4,3.6,'red'),['dust',850,970,.5,3.4]],[['wood',[.4,1.2,2],240],['note',[2.8],294]]),
P(700,{ant:an('happy','stand',870,{y:978,s:.46,f:{p:['ans.happy','ans.stand'],sp:5,w:[.3,5],kf:[[0,0,0],[.9,56,-10],[2,56,-10],[3,0,0]]}}),hunter:hu('oh','joy',990,{y:945,f:{seq:[[0,'hu.stand'],[1,'hu.oh'],[1.8,'hu.joy'],[2.3,'hu.joy2'],[2.8,'hu.joy'],[3.3,'hu.joy2'],[4.4,'hu.sad']],end:5.4,hop:[3,40,1.6,3.8]},snd:[['hey',[1,1.8],380],['wood',[2.4,2.9,3.4],160]]}),net:net(1235,{f:{p:['net.b','net'],sp:3,w:[.3,5],wig:[24,1,3]}}),frog:frog(765)},[W('哎喲！',990,460,1,4.4,'red'),['spark',930,940,.9,2.6,70]],[['wood',[.3,.5],500],['hey',[1],380],['note',[2.2],294]]),
P(700,{dove:fly('dove',1100,600,-130,-180),hunter:hu('sad','think',975),ant:an('happy','clap',1240,{y:985,s:.4}),bird:bird()},[W('飛走嘍',1000,360,.6,4,'blue'),W('唉呀',975,520,2.4,5,'gold'),['dust',1100,600,.3,1.8]],[['win',[.6]],['note',[2],784]]),
P(700,{ant:an('happy','clap2',950),dove:dv('dove',1180,955,{y:955}),leaf:leaf(775,{y:975,s:.62}),bfly:bfly()},[['confetti',.3,5.8],W('互相幫忙',985,460,.8,5,'red'),['hearts',1070,720,1,5]],END)]});
}

START();
