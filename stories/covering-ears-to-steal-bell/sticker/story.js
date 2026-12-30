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
const dai=(img,x,o={})=>Q('dm.'+img,x,{s:.54,a:{p:['dm.joy','dm.'+img],sp:3,hop:[2,30]},f:{p:['dm.joy','dm.joy2'],sp:2.4,w:[.4,4.8],hop:[4,18,.4,4.4]},snd:[['note',[.3],523]],...o});
const uncle=(img,x,o={})=>Q('ms.d.'+img,x,{s:.53,a:{p:['ms.d.wave','ms.d.std'],sp:3},f:{p:['ms.d.wave','ms.d.nod'],sp:2,w:[.4,4.8]},snd:[['note',[.3],392]],...o});
const kid=(img,x,o={})=>Q('ms.k.'+img,x,{s:.45,ts:1.2,a:{p:['ms.k.joy','ms.k.joy2'],sp:4,hop:[2,44]},f:{p:['ms.k.joy','ms.k.ask'],sp:2.4,w:[.3,4.8],hop:[4,24,.3,4.6]},snd:[['note',[.3],784]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{s:.52,ts:1.3,y:972,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{s:.52,ts:1.3,y:972,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o)=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-70],[2.8,-40,-110],[4,-100,-40],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o)=>Q('bfly',x,{y,s:.72,ts:1.3,a:{p:['bfly.b','bfly'],sp:6,kf:[[0,0,0],[.7,60,-60],[1.4,-60,-40],[2.2,0,0]]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.2,110,-70],[2.6,-60,-110],[4,50,-50],[5.2,0,0]]},snd:[['note',[.3,1],520]],...o});
const frog=(x,o)=>Q('frog',x,{y:968,s:.6,ts:1.4,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
// 鈴鐺掛在門口：loud 越大搖得越久
const bell=(o={})=>Q('bell',1232,{y:812,s:.55,ts:1.2,a:{p:['bell.l','bell','bell.r','bell'],sp:7,w:[.1,2]},f:{p:['bell.l','bell','bell.r','bell'],sp:7,w:[.2,4.8]},snd:[['note',[.2,.5,.8,1.1],1318]],...o});
const RING=[['note',[.3,.7,1.1,1.5,1.9,2.3],1318],['note',[.5,.9,1.3,1.7,2.1],1567]];
const walkers=(x)=>Q('dm.walk',x,{s:.54,a:{p:['dm.walk','dm.walk2'],sp:4,hop:[4,8],kf:[[0,0,0],[.9,-50,0],[2.2,0,0]]},f:{p:['dm.walk','dm.walk2'],sp:4,w:[.3,4.8],kf:[[0,0,0],[1.4,-100,0],[3.4,90,0],[5,0,0]]},snd:[['wood',[.3,.8,1.3],240]]});
KIT({side:'#8aa868',tray:'#e8d4a4',seek:['ling','ling.w',.66],pages:[
// 1 熱鬧小鎮
{bg:'bg.1',sk:[694,800],FT:5.6,air:[['cloud',900,170,.55]],
 st:{dai:walkers(975),uncle:uncle('std',1210),kid:kid('std',830),dog:dog(750,{y:975,s:.46})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784]],fx:[['word','早安！',1000,500,.6,4,'gold']]},
// 2 亮亮的鈴鐺
{bg:'bg.2',sk:[694],FT:6,
 st:{bell:bell(),dai:dai('point',960,{a:{p:['dm.point2','dm.point'],sp:2},f:{p:['dm.point','dm.point2','dm.joy'],sp:1.6,w:[.4,5]}}),bird:bird(770,470),cat:cat(760)},
 snd:[['note',[.6],1046],['note',[1.2],1318],['note',[1.8],1567]],fx:[['spark',1232,720,.3,5,110],['word','亮晶晶',1150,490,.6,4,'gold']]},
// 3 好想要
{bg:'bg.3',sk:[694],FT:5.6,
 st:{dai:dai('think',965,{a:{p:['dm.think','dm.stand'],sp:1.4},f:{seq:[[0,'dm.think'],[1.6,'dm.stand'],[2.4,'dm.think'],[3.6,'dm.point']],end:5.4},snd:[['note',[.3],330]]}),
  bell:bell({a:{p:['bell.l','bell','bell.r','bell'],sp:2,w:[.2,2]},snd:[['note',[.3],988]]}),dog:dog(780,{a:{wig:[14,.2,1.8]},f:{wig:[10,.4,4.6]},snd:[['hey',[.3],380]]}),bfly:bfly(780,500)},
 snd:[['note',[1],330],['note',[2],294],['note',[3],330]],fx:[['word','好想要…',965,520,.6,4.6,'blue']]},
// 4 叮噹響
{bg:'bg.4',sk:[694,800],FT:6,
 st:{dai:dai('pull',1060,{a:{p:['dm.pull2','dm.pull'],sp:3},f:{seq:[[0,'dm.pull'],[.8,'dm.pull2'],[1.6,'dm.pull'],[2.4,'dm.oh']],end:5.4,hop:[1,40,2.4,3.2]},snd:[['wood',[.3,.9],260]]}),
  bell:bell({snd:RING}),bird:bird(780,520),cat:cat(790)},
 snd:RING.concat([['hey',[2.6],600]]),fx:[['word','叮噹叮噹！',1100,520,.5,4.8,'red'],['spark',1232,720,.3,5,150],['notes',1180,640,.3,5]]},
// 5 好主意
{bg:'bg.5',sk:[694],FT:5.8,
 st:{dai:dai('ears2',960,{a:{p:['dm.ears','dm.ears2'],sp:2,wig:[5]},f:{seq:[[0,'dm.think'],[1,'dm.joy'],[2,'dm.ears'],[3.4,'dm.ears2']],end:5.4},snd:[['note',[.3],784]]}),
  bell:bell(),dog:dog(755),frog:frog(1150,{y:970})},
 snd:RING,fx:[['word','好主意！',960,500,1,3.4,'gold'],['notes',1180,640,.3,5]]},
// 6 聽不到了
{bg:'bg.6',sk:[694,800],FT:6,
 st:{dai:dai('ears2',965,{a:{p:['dm.ears','dm.ears2'],sp:3,wig:[6]},f:{p:['dm.ears','dm.ears2'],sp:2,w:[.3,5],wig:[5,.3,5]},snd:[['note',[.3],659]]}),
  bell:bell({f:{p:['bell.l','bell','bell.r','bell'],sp:11,w:[.2,5.2]}}),bird:bird(780,500),cat:cat(775,{a:{wig:[16,.2,1.8],hop:[2,26]}})},
 snd:RING.concat([['note',[2.8,3.2,3.6,4],1760]]),fx:[['word','叮噹！',1150,480,.3,5,'red'],['word','叮噹！',830,400,1.6,5,'red'],['notes',1180,640,.3,5.4],['notes',830,640,1.4,5.4]]},
// 7 誰在響
{bg:'bg.7',sk:[1306,800],FT:6,air:[['cloud',880,180,.55]],
 st:{uncle:Q('ms.d.std',1215,{s:.53,a:{p:['ms.d.stomp','ms.d.stomp2'],sp:4,hop:[3,14],kf:[[0,0,0],[.9,-40,0],[2.2,0,0]]},f:{p:['ms.d.stomp','ms.d.stomp2'],sp:4,w:[.2,3],kf:[[0,0,0],[.2,110,0],[3,0,0]]},snd:[['wood',[.3,.6,.9,1.2],160]]}),
  kid:kid('std',755,{a:{p:['ms.k.wow','ms.k.std'],sp:2,hop:[2,44]},f:{p:['ms.k.wow','ms.k.ask'],sp:2,w:[.3,4.8]}}),
  dog:dog(862,{y:978,s:.45,f:{kf:[[0,0,0],[1.4,60,0],[3,-30,0],[4.4,0,0]],hop:[8,22,.3,4.6]}}),
  dai:dai('ears',1045,{y:985,a:{p:['dm.ears2','dm.ears'],sp:2},f:{p:['dm.ears','dm.ears2'],sp:2,w:[.4,5]},snd:[['note',[.3],523]]})},
 snd:[['note',[.3,.7,1.1,1.5],1318],['hey',[1.8],420],['hey',[2.2],520]],fx:[['word','在這裡！',830,620,.6,3.4,'gold'],['notes',1000,600,.3,5],['dust',1215,990,.3,2.6]]},
// 8 拍拍肩
{bg:'bg.8',sk:[694],FT:6,
 st:{dai:dai('oh',935,{a:{p:['dm.oh','dm.stand'],sp:3,hop:[1,50]},f:{seq:[[0,'dm.oh'],[1.6,'dm.sad'],[3.4,'dm.sad2']],end:5.4,hop:[1,40,.2,1]},snd:[['hey',[.3],700]]}),
  uncle:uncle('think',1075,{y:992,s:.5,a:{p:['ms.d.think2','ms.d.think'],sp:2},f:{p:['ms.d.think','ms.d.think2'],sp:1.6,w:[.4,4.8]},snd:[['note',[.3],262]]}),
  kid:kid('ask',760,{a:{p:['ms.k.wow','ms.k.ask'],sp:3,hop:[2,30]},snd:[['note',[.3],880]]}),
  bell:bell({y:790,a:{p:['bell.l','bell','bell.r','bell'],sp:3,w:[.2,1.6]},snd:[['note',[.3],988]]})},
 snd:[['hey',[.3],500],['note',[1.8],330],['note',[2.6],294]],fx:[['word','咦！',935,520,.3,2.4,'red'],['word','都聽到囉',940,460,2.6,5.2,'blue']]},
// 9 試試看
{bg:'bg.9',sk:[1306,800],FT:6.2,air:[['cloud',850,160,.55]],
 st:{kid:Q('ms.k.std',760,{s:.46,ts:1.2,a:{p:['ms.k.sad','ms.k.ask'],sp:2,wig:[5]},f:{seq:[[0,'ms.k.ask'],[1.2,'ms.k.sad'],[3.4,'ms.k.joy']],end:5.4},snd:[['note',[.3],523]]}),
  uncle:uncle('wave',1220),bell:bell({x:1050,y:700,s:.52,f:{p:['bell.l','bell','bell.r','bell'],sp:7,w:[.2,4.8]}}),
  dai:dai('think',955,{a:{p:['dm.think','dm.oh'],sp:2},f:{seq:[[0,'dm.ears'],[2,'dm.think'],[3.2,'dm.joy']],end:5.4,hop:[2,30,3.2,4.6]}})},
 snd:RING.concat([['note',[3.4],1046]]),fx:[['notes',1050,560,.3,4],['word','原來如此！',955,470,3,5.4,'gold']]},
// 10 對不起
{bg:'bg.10',sk:[694],FT:6,
 st:{dai:dai('bow',820,{a:{p:['dm.sad','dm.bow'],sp:2},f:{seq:[[0,'dm.stand'],[.8,'dm.bow'],[2.6,'dm.stand'],[3.4,'dm.joy']],end:5.4},snd:[['note',[.3],392]]}),
  uncle:uncle('nod',1045,{a:{p:['ms.d.wave','ms.d.nod'],sp:3},f:{seq:[[0,'ms.d.nod'],[1.8,'ms.d.clap'],[2.1,'ms.d.clap2'],[2.4,'ms.d.clap'],[2.7,'ms.d.clap2'],[3,'ms.d.wave']],end:5.4}}),
  bell:bell({a:{p:['bell.l','bell','bell.r','bell'],sp:4,w:[.2,2]},snd:[['note',[.3,.8],1318]]}),cat:cat(945,{y:978,s:.44})},
 snd:[['note',[.8],523],['note',[1.6],659],['note',[2.4],784]],fx:[['word','對不起',820,520,.8,3,'blue'],['hearts',930,660,2,5.2]]},
// 11 一起搖鈴
{bg:'bg.11',sk:[694],FT:6.2,
 st:{dai:dai('joy',1090,{y:990,s:.5,a:{p:['dm.joy2','dm.joy'],sp:4,hop:[3,30]},f:{p:['dm.joy2','dm.joy'],sp:4,w:[.3,5],hop:[7,24,.3,5]}}),
  uncle:uncle('clap',930,{a:{p:['ms.d.clap','ms.d.clap2'],sp:5},f:{p:['ms.d.clap','ms.d.clap2'],sp:5,w:[.3,5]}}),
  bell:bell({snd:RING}),kid:kid('joy',775)},
 snd:RING,fx:[['confetti',.3,5.8],['notes',1180,640,.3,5],['word','叮噹～',1180,500,.6,4.8,'gold']]},
// 12 晚安
{bg:'bg.12',sk:[694],FT:6,
 st:{dai:dai('wave',975,{a:{p:['dm.wave2','dm.wave'],sp:3},f:{p:['dm.wave2','dm.wave'],sp:2,w:[.4,4.8]},snd:[['note',[.3],523]]}),
  dog:dog(790,{a:{wig:[10,.2,1.8]},f:{wig:[7,.4,4.6]},snd:[['hey',[.3],380]]}),
  moon:Q('ln.moon',800,{y:330,s:.8,ts:1.2,a:{p:['ln.moon.o','ln.moon'],wig:[12]},f:{p:['ln.moon.o','ln.moon'],sp:1.2,w:[.6,5]},snd:[['note',[.3],523]]}),
  uncle:uncle('wave',1195)},
 snd:[['note',[.6],784],['note',[1.4],659],['note',[2.2],523],['note',[3],392]],fx:[['word','晚安',1000,520,.6,4.8,'blue'],['spark',1000,420,.5,5,300]]}]});
}

START();
