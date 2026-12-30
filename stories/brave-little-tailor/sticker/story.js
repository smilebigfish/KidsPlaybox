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
const tl=(a,b,x,o={})=>Q('c_bo.'+a,x,{y:975,s:.62,ts:1.1,a:{p:['c_bo.'+b,'c_bo.'+a],sp:.8,hop:[1,8]},f:{p:['c_bo.'+b,'c_bo.'+a],sp:3,w:[.3,4.8],hop:[4,30,.3,3.6]},snd:[['tweet',[.3,.8],760]],...o});
const gi=(a,b,x,o={})=>Q('j_g.'+a,x,{y:975,s:.95,ts:1.05,a:{p:['j_g.'+b,'j_g.'+a],sp:.7},f:{p:['j_g.'+b,'j_g.'+a],sp:2,w:[.4,4.8],hop:[2,14,.4,3]},snd:[['hey',[.5],110],['hey',[1.4],98]],...o});
const kg=(a,b,x,o={})=>Q('c_kg.'+a,x,{y:975,s:.62,ts:1.1,a:{p:['c_kg.'+b,'c_kg.'+a],sp:.6},f:{p:['c_kg.'+b,'c_kg.'+a],sp:2,w:[.3,4.8]},snd:[['note',[.4],392],['note',[.9],523]],...o});
const th=(n,x,o={})=>T(n,x,{y:975,s:.72,ts:1.2,a:{p:[n+'.b',n],sp:1},f:{p:[n+'.b',n],sp:4,w:[.3,4.8]},snd:[['note',[.3,.8,1.3],523]],...o});
const fl=(x,y,o={})=>th('flies',x,{y,s:.8,a:{p:['flies.b','flies'],sp:6,hop:[2,16]},f:{p:['flies.b','flies'],sp:12,w:[.3,5],kf:[[0,0,0],[1,60,-30],[2,-40,20],[3,50,30],[4,-20,-20],[5,0,0]]},snd:[['note',[.3,.45,.6,.75],988],['note',[1.8,1.95],1047]],...o});
const bt=(x,y,o={})=>th('belt',x,{y,s:.66,f:{p:['belt.b','belt'],sp:3,w:[.3,5],hop:[3,20,.3,3]},snd:[['win',[.4]]],...o});
const bo=(x,o={})=>th('boar',x,{s:.78,a:{p:['boar.b','boar'],sp:2},f:{p:['boar.b','boar'],sp:7,w:[.3,4.8],kf:[[0,0,0],[1.6,-110,0],[3.2,-110,0],[5,0,0]]},snd:[['wood',[.3,.5,.7,.9,1.1,1.3],180],['hey',[1.8],120]],...o});
const ht=(x,o={})=>Q('hut',x,{y:975,s:.6,a:{p:['hut'],sp:1},f:{p:['hut','hut.b'],sp:2,w:[.3,4]},snd:[['wood',[.3,1.3],120]],...o});
KIT({side:'#8a5a3a',tray:'#f8ecd8',seek:['button','button.w',.66],pages:[
P(1315,{tailor:tl('stand','joy',785),sew:th('sew',1070,{s:.68}),bird:bird(785,420),bfly:bfly()},[W('縫呀縫',990,500,.4,4,'blue'),['notes',800,560,.4,4]]),
P(700,{bread:th('bread',980,{f:{p:['bread.b','bread'],sp:2,w:[.3,4.8]},snd:[['note',[.4],784],['note',[1.2],880]]}),tailor:tl('think','stand',800),flies:fl(1120,600),frog:frog(1270,{y:992,s:.46})},[W('好香喔',980,480,.4,2.8,'red'),W('嗡嗡嗡',1140,460,2,5,'blue')]),
P(1315,{tailor:tl('point','think',815,{f:{p:['c_bo.point','c_bo.joy'],sp:4,w:[.3,3.6],hop:[4,30,.3,3]},snd:[['wood',[.6],90],['win',[1.4]]]}),flies:fl(1060,620,{f:{p:['flies.b','flies'],sp:14,w:[.3,4],kf:[[0,0,0],[.6,0,0],[1.4,150,-190],[3.2,150,-190],[5,0,0]]}}),bread:th('bread',980),bird:bird(1210,430)},[W('啪！',960,640,.6,2.8,'red'),['spark',990,660,.6,2.6,150],W('七個！',820,450,2.4,5,'gold')]),
P(700,{belt:bt(990,620,{s:.9}),tailor:tl('joy','stand',800),sew:th('sew',990),bfly:bfly()},[W('一下七個！',990,430,.4,4.4,'red'),['confetti',.5,4]]),
P(700,{giant:gi('sniff','std',1170),tailor:tl('stand','joy',815),belt:bt(975,975,{s:.46}),bird:bird()},[W('一下七個？',1150,450,.4,3,'blue'),W('就是我！',830,500,2.4,5,'red')]),
P(1315,{giant:gi('std','sniff',1180),rock:th('rock',975,{s:.66,f:{p:['rock.b','rock'],sp:6,w:[.3,3],wig:[6,.3,2.8]},snd:[['wood',[.3,.9,1.5],90]]}),tailor:tl('joy','point',800),cheese:th('cheese',950,{y:620,s:.8,f:{p:['cheese.b','cheese'],sp:2,w:[.4,4.8]},snd:[['blip',[1,1.5,2,2.5]]]})},[W('嘿呀！',1150,460,.3,2.4,'blue'),W('滴答',950,720,2,5,'gold'),['drops',950,640,2,4.8]]),
P(700,{giant:gi('wave','std',1140,{s:.9}),rock:th('rock',980,{s:.6,f:{p:['rock','rock.b'],sp:3,w:[.3,4.6],kf:[[0,0,0],[.8,-90,-170],[1.6,-180,0],[3.4,-180,0],[5,0,0]]},snd:[['wood',[1.6],80]]}),tailor:tl('point','think',800),bird:Q('bird',965,{y:560,s:1,a:{p:['bird','bird.f'],sp:3,hop:[2,16]},f:{p:['bird.f','bird'],sp:8,w:[.3,5],kf:[[0,0,0],[2,220,-240],[4,220,-240],[5.2,0,0]]},snd:[['tweet',[.3,.8,1.3],1100]]})},[W('飛走了！',990,430,1.6,4.6,'red')]),
P(700,{king:kg('ask','stand',1150),tailor:tl('think','stand',815),belt:bt(975,975,{s:.46}),bfly:bfly(800,430)},[W('請幫忙',1140,450,.4,3.2,'gold'),W('好的！',830,520,2.6,5,'blue')]),
P(1315,{boar:bo(1180),tailor:tl('joy','shrug',815,{f:{p:['c_bo.joy','c_bo.shrug'],sp:6,w:[.3,4.8],hop:[6,40,.3,4.8]}}),hut:ht(975,{y:890,s:.48}),bird:bird()},[W('快跑！',830,480,.3,3,'red'),['dust',1190,960,.3,4.4]],[['wood',[.3,.6,.9,1.2],180]]),
P(700,{hut:ht(1010,{s:.74,f:{p:['hut.b','hut'],sp:.4,w:[.3,5],wig:[4,.6,3]},snd:[['wood',[.3],60],['wood',[1,1.6,2.2],120]]}),tailor:tl('joy','stand',790),bfly:bfly(),frog:frog(1265,{y:992,s:.46})},[W('砰！',1010,480,.3,2.4,'red'),['dust',1010,950,.3,3],W('抓到囉',800,480,2.4,5,'gold')]),
P(1315,{king:kg('stand','ask',1150,{f:{p:['c_kg.ask','c_kg.stand'],sp:3,w:[.3,4.8]}}),tailor:tl('joy','stand',815),belt:bt(975,975,{s:.46}),bird:bird()},[W('了不起！',1130,450,.4,3.6,'red'),['confetti',.4,5]],[['win',[.4]],['note',[1.6],1047]]),
P(700,{tailor:tl('point','stand',800),giant:gi('wave','std',1150,{s:.85}),sew:th('sew',985,{s:.66}),bfly:bfly(985,420)},[['confetti',.3,5.8],W('真聰明',975,500,.8,5,'red'),['hearts',975,700,1.4,5]],END)]});
}

START();
