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
const rs=(a,b,x,o={})=>Q(a,x,{y:975,s:.86,ts:1.1,a:{p:[b,a],sp:.9,hop:[1,10]},f:{p:[b,a],sp:3,w:[.3,4.8],hop:[3,30,.3,3.4]},snd:[['hey',[.4],520],['hey',[1.2],480]],...o});
const hen=(a,b,x,o={})=>rs(a,b,x,{s:.7,snd:[['hey',[.4],600],['hey',[.9],640]],...o});
const chk=(x,o={})=>T('chicks',x,{y:988,s:.72,ts:1.3,a:{p:['chicks.b','chicks'],sp:2},f:{p:['chicks.b','chicks'],sp:6,w:[.3,5],hop:[5,18,.3,4]},snd:[['tweet',[.3,.7,1.1,1.5],1400]],...o});
const gem=(x,o={})=>T('gem',x,{y:965,s:.8,ts:1.4,a:{p:['gem.b','gem'],sp:1.2},f:{p:['gem.b','gem'],sp:5,w:[.3,5],hop:[2,26,.3,2.4]},snd:[['note',[.3,.6,.9],1319],['note',[1.6],1568]],...o});
const grn=(x,o={})=>T('grain',x,{y:975,s:.8,ts:1.2,a:{p:['grain.b','grain'],sp:1},f:{p:['grain.b','grain'],sp:6,w:[.3,4]},snd:[['wood',[.3,.5,.7,.9],900]],...o});
const str=(x,o={})=>T('straw',x,{y:975,s:.85,a:{p:['straw.b','straw'],sp:1},f:{p:['straw.b','straw'],sp:8,w:[.3,4],wig:[5,.3,3]},snd:[['wood',[.3,.6,.9,1.2,1.5],320]],...o});
const peck=(a,x,o={})=>rs(a+'.peck',a==='rs'?'rs':'hen',x,{f:{p:[a+'.peck',a==='rs'?'rs':'hen'],sp:4,w:[.3,4.8]},snd:[['wood',[.3,.55,.8,1.05,1.3],640]],...o});
KIT({side:'#9a6a3a',tray:'#f8ecd4',seek:['egg','egg.w',.66],pages:[
P(1315,{rooster:rs('rs.crow','rs',975,{a:{p:['rs.crow','rs'],sp:.5},f:{p:['rs.crow','rs.flap'],sp:3,w:[.3,4.8],hop:[3,30,.3,3.4]},snd:[['hey',[.3],392],['hey',[.6],523],['note',[.9],784]]}),hen:hen('hen.happy','hen',1215),chicks:chk(760),bird:bird()},[W('喔喔喔！',975,450,.3,4,'red'),['notes',950,640,.5,4]],[['hey',[.3],392],['hey',[.7],523],['note',[1.1],784]]),
P(700,{rooster:rs('rs.sad','rs',975),chicks:chk(755),hen:hen('hen','hen.wow',1215),bfly:bfly()},[W('咕嚕嚕',975,500,.4,3.4,'blue'),W('肚子餓',760,720,2,5,'gold')],[['note',[.3],131],['note',[.7],117]]),
P(700,{rooster:rs('rs.walk','rs',975,{a:{p:['rs.walk','rs'],sp:2.4},f:{p:['rs.walk','rs'],sp:6,w:[.3,4.8],kf:[[0,0,0],[1.4,-90,0],[3.4,80,0],[5,0,0]]},snd:[['wood',[.3,.8,1.3,1.8,2.3,2.8],460]]}),frog:frog(1260,{y:992,s:.46}),cat:cat(730,{y:992,s:.46}),bird:bird()},[W('找一找',975,480,.4,3.6,'blue'),['dust',975,970,.4,4]]),
P(1315,{rooster:peck('rs',1140),straw:str(790),dog:dog(975,{y:995,s:.4}),bfly:bfly()},[W('扒呀扒',975,520,.3,3.6,'gold'),['dust',800,900,.3,4],['confetti',.6,3.4]]),
P(700,{gem:gem(800,{s:.95}),rooster:rs('rs.wow','rs',1140,{a:{p:['rs','rs.wow'],sp:.7},f:{p:['rs.wow','rs.flap'],sp:5,w:[.3,3.4],hop:[2,70,.3,2.2]},snd:[['hey',[.3],800]]}),bird:bird(),frog:frog(985,{y:992,s:.46})},[W('亮晶晶！',800,620,.6,4.4,'gold'),['spark',800,880,.4,4.8,140]],[['note',[.3],1047],['note',[.6],1319],['note',[.9],1568]]),
P(1315,{rooster:peck('rs',1140),gem:gem(850),chicks:chk(960,{s:.56,y:995}),bfly:bfly()},[W('叩叩！',980,520,.4,3,'red'),W('好硬',1100,620,2.4,5,'blue'),['spark',900,900,.4,3,70]],[['wood',[.3,.8,1.3],800]]),
P(700,{hen:hen('hen.wow','hen.happy',1185,{f:{p:['hen.wow','hen.happy'],sp:3,w:[.3,4.8],hop:[4,34,.3,3.6]}}),rooster:rs('rs','rs.sad',820,{f:{p:['rs.sad','rs'],sp:2.4,w:[2,4.8]},snd:[['hey',[2.2],330]]}),gem:gem(1000,{s:.66}),bird:bird()},[W('好漂亮！',1180,500,.4,2.8,'gold'),W('不能吃',820,480,2.4,5,'blue'),['hearts',1160,760,.6,3]]),
P(700,{rooster:rs('rs.sad','rs',975,{a:{p:['rs.sad','rs'],sp:.5},f:{p:['rs.sad','rs.happy'],sp:.5,w:[.4,4.8]},snd:[['note',[.5],392],['note',[2.4],784]]}),gem:gem(1225,{s:.7}),grain:grn(750,{s:.64}),bfly:bfly()},[W('寶石？',1215,620,.6,2.6,'blue'),W('麥子！',760,640,2.6,5.2,'gold'),['spark',750,930,2.6,5,100]]),
P(1315,{grain:grn(800,{s:.95}),rooster:rs('rs.flap','rs.happy',1140,{f:{p:['rs.flap','rs.happy'],sp:5,w:[.3,4.8],hop:[5,40,.3,4.8]},snd:[['win',[.4]]]}),frog:frog(985,{y:992,s:.46}),bird:bird()},[W('找到了！',975,460,.4,4,'red'),['confetti',.4,4.6]]),
P(700,{grain:grn(985,{s:.7,y:990}),chicks:chk(760,{f:{p:['chicks.b','chicks'],sp:6,w:[.3,5],kf:[[0,0,0],[1.6,60,0],[3.8,60,0],[5,0,0]]}}),hen:peck('hen',1190,{s:.7}),rooster:rs('rs.crow','rs',860,{y:822,s:.66,f:{p:['rs.crow','rs.flap'],sp:3,w:[.3,4.8]}})},[W('開飯囉！',870,450,.3,3.6,'red'),['hearts',1000,760,1.6,5]],[['hey',[.3],392],['hey',[.7],523]]),
P(700,{gem:gem(960,{s:.62,y:985,f:{p:['gem.b','gem'],sp:5,w:[.3,5],kf:[[0,0,0],[2,-130,0],[3.6,-130,0],[5,0,0]]}}),rooster:rs('rs.walk','rs.happy',1140,{f:{p:['rs.walk','rs.happy'],sp:6,w:[.3,4.8],kf:[[0,0,0],[2,-70,0],[3.6,-70,0],[5,0,0]]},snd:[['wood',[.3,.8,1.3,1.8],460]]}),cat:cat(1275,{y:995,s:.46}),dog:dog(735,{y:990,s:.46})},[W('物歸原主',975,520,.6,4.6,'blue'),['hearts',900,820,2,5]]),
P(1315,{rooster:rs('rs.happy','rs',960,{a:{p:['rs.happy','rs'],sp:.6}}),hen:hen('rhen.happy','rhen',1210),chicks:chk(755),bfly:bfly(1230,400)},[['confetti',.3,5.8],W('吃飽飽',975,460,.8,5,'red'),['hearts',975,700,1.4,5]],END)]});
}

START();
