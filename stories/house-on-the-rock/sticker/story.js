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
const man=(w,k,b,x,o={})=>Q(w+'.'+k,x,{y:945,s:.53,a:{p:[w+'.'+b,w+'.'+k],sp:2.2},f:{p:[w+'.'+b,w+'.'+k],sp:2.4,w:[.4,4.8]},snd:[['note',[.3],{js:392,wm:494,fm:330}[w]]],...o});
const js=(k,b,x,o={})=>man('js',k,b,x,{s:.56,...o}),wm=(k,b,x,o={})=>man('wm',k,b,x,o),fm=(k,b,x,o={})=>man('fm',k,b,x,o);
const jump=(w,x,o={})=>man(w,'joy','joy2',x,{a:{p:[w+'.joy2',w+'.joy'],sp:4,hop:[2,40]},f:{p:[w+'.joy2',w+'.joy'],sp:4,w:[.3,5],hop:[5,26,.3,4.8]},snd:[['laugh',[.3]]],...o});
const sheep=(x,o={})=>Q('wf.sh.stand',x,{y:975,s:.5,ts:1.3,a:{p:['wf.sh.happy','wf.sh.stand'],sp:2,hop:[1,40]},f:{p:['wf.sh.happy','wf.sh.stand'],sp:2.4,w:[.3,5],hop:[4,24,.3,4.6]},snd:[['hey',[.3],330],['hey',[.7],360]],...o});
const dog=(x,o={})=>Q('wf.dog',x,{y:975,s:.48,ts:1.3,a:{hop:[2,40],wig:[9]},f:{hop:[6,24,.3,4.6],wig:[6,.3,4.8]},snd:[['hey',[.3],420],['hey',[.6],460]],...o});
const cat=(x,o={})=>Q('wf.cat',x,{y:988,s:.44,ts:1.4,a:{hop:[1,60],wig:[8]},f:{hop:[3,30,.6,4],wig:[10,.3,4.8]},snd:[['blip',[.3]],['tweet',[.6],600]],...o});
const bird=(x,y,o={})=>Q('bird',x,{y,s:.66,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:6,w:[.3,5],kf:[[0,0,0],[1.3,120,-50],[2.8,-40,-80],[4,-100,-30],[5.2,0,0]]},snd:[['tweet',[.3,.9]]],...o});
const sun=(x,o={})=>Q('sun',x,{y:320,s:.75,ts:1.2,a:{p:['sun.o','sun'],wig:[10]},f:{p:['sun.o','sun'],sp:1.5,w:[.5,4.8],hop:[3,14,.5,4]},snd:[['note',[.3],880]],...o});
const frog=(x,o={})=>Q('frog',x,{y:992,s:.46,ts:1.5,a:{p:['frog.p','frog'],hop:[2,30]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,26,.4,4.4]},snd:[['wood',[.3,.9],220]],...o});
const thing=(k,x,o={})=>Q(k,x,{y:968,s:.66,ts:1.15,a:{p:[k+'.b',k],sp:2.4},f:{p:[k+'.b',k],sp:3,w:[.3,5],hop:[2,18,.3,2]},snd:[['wood',[.3,.7],420]],...o});
const rh=(x,o={})=>thing('rh',x,{snd:[['note',[.3,.7],784]],...o});
const sh=(x,o={})=>thing('sh',x,{a:{p:['sh.b','sh'],sp:2,wig:[2]},f:{p:['sh.b','sh'],sp:5,w:[.3,5],wig:[5,.3,4.8]},...o});
const flood=(x,o={})=>thing('flood',x,{s:.68,y:992,a:{p:['flood.b','flood'],sp:2},f:{p:['flood.b','flood'],sp:5,w:[.3,5],kf:[[0,0,0],[1,30,-8],[2,-30,0],[3,26,-6],[4.4,0,0]]},snd:[['blip',[.3,.9,1.5,2.1]]],...o});
const END=[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]];
const WET=[['blip',[.4,.6,.9,1.2,1.5,1.9,2.3]],['wood',[.3],90]];
KIT({side:'#b8905a',tray:'#f4e2c0',seek:['key','key.w',.66],pages:[
// 1
{bg:'bg.1',sk:[1315,985],FT:5.6,air:[['cloud',900,170,.55]],
 st:{jesus:js('point','wave',1000,{a:{p:['js.stand','js.wave'],sp:1.4},f:{p:['js.wave','js.point'],sp:1.4,w:[.4,4.8]}}),sheep:sheep(780),bird:bird(1210,440),cat:cat(1225)},
 snd:END.slice(0,3),fx:[['word','聽我說個故事',1000,480,.4,4,'gold']]},
// 2
{bg:'bg.2',sk:[1315,985],FT:5.8,
 st:{wise:wm('wave','stand',800),foolish:jump('fm',1195),dog:dog(1000),sun:sun(790)},
 snd:[['note',[.5],494],['note',[1.2],330]],fx:[['word','蓋房子囉！',1000,500,.5,4,'gold']]},
// 3
{bg:'bg.3',sk:[700,985],FT:6,
 st:{wise:wm('sad','hold',950,{a:{p:['wm.hold','wm.sad'],sp:2},f:{p:['wm.sad','wm.hold'],sp:5,w:[.3,4.4]},snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],200]]}),stones:thing('stones',775,{s:.7}),cat:cat(1220,{y:975,s:.5}),bird:bird(790,440)},
 snd:[['wood',[.3,.7,1.1,1.5,1.9,2.3],200],['note',[3.6],784]],fx:[['dust',950,940,.3,3.4],['word','挖到大石頭！',950,520,3.2,5.4,'red'],['spark',950,920,3.2,5.2,100]]},
// 4
{bg:'bg.4',sk:[1315,985],FT:6,
 st:{foolish:fm('clap','stand',955),sandh:thing('sandh',775,{s:.72}),crab:Q('crab',1220,{y:978,s:.5,ts:1.4,a:{p:['crab.w','crab'],sp:4,wig:[8]},f:{p:['crab.w','crab'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,-60,0],[3.2,30,0],[4.6,0,0]]},snd:[['wood',[.3,.6,.9],520]]}),frog:frog(725,{y:985,s:.46})},
 snd:[['note',[.5],330],['note',[1],392],['note',[1.5],330]],fx:[['word','省力氣！',955,500,.4,3.4,'gold'],['dust',775,940,.4,3]]},
// 5
{bg:'bg.5',sk:[700,985],FT:6,
 st:{wise:wm('hold2','hold',1185,{a:{p:['wm.hold','wm.hold2'],sp:2,hop:[2,20]},snd:[['wood',[.3,.8,1.3],300]]}),rhalf:thing('rh1',930,{a:{wig:[2]},f:{w:[.3,3],hop:[5,14,.3,3.4]},s:.72}),dog:dog(755),bird:bird(790,440)},
 snd:[['wood',[.3,.8,1.3,1.8,2.3,2.8],300]],fx:[['word','一塊、兩塊…',1100,500,.4,4.4,'gold'],['dust',930,940,.4,3]]},
// 6
{bg:'bg.6',sk:[700,985],FT:6,
 st:{foolish:jump('fm',1190),shouse:sh(920),bfly:Q('bfly',800,{y:420,s:.66,ts:1.3,a:{p:['bfly.b','bfly'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.4,110,-70],[3,200,20],[4.2,90,-30],[5.2,0,0]]},snd:[['tweet',[.4],900]]}),cat:cat(745)},
 snd:[['win',[.6]]],fx:[['word','蓋好啦！',1190,490,.4,3.6,'red'],['confetti',.6,3.6]]},
// 7
{bg:'bg.7',sk:[700,985],FT:6,
 st:{rain:thing('rain',1000,{y:560,s:.75,a:{p:['rain.b','rain'],sp:5},f:{p:['rain.b','rain'],sp:8,w:[.3,5],kf:[[0,0,0],[1.6,60,0],[3.4,-60,0],[5,0,0]]},snd:WET}),wise:wm('wave','stand',785),foolish:fm('oh','sad',1200,{a:{p:['fm.sad','fm.oh'],sp:3,wig:[4]}}),frog:frog(995,{y:980,s:.55})},
 snd:WET,fx:[['drops',1000,640,.3,5.4],['drops',850,700,.8,5.4],['drops',1180,700,1.2,5.4],['word','嘩啦啦！',1000,330,.3,3.4,'blue']]},
// 8
{bg:'bg.8',sk:[1000,985],FT:6,
 st:{flood:flood(1000),rhouse:rh(790,{y:935,s:.58}),shouse:sh(1205,{y:935,s:.58}),duck:Q('duck',740,{y:988,s:.46,ts:1.5,a:{p:['duck.f','duck'],hop:[2,20]},f:{p:['duck.f','duck'],w:[.5,4.6],kf:[[0,0,0],[1.6,60,-6],[3.2,-10,4],[4.8,0,0]]},snd:[['blip',[.3,.7]]]})},
 snd:WET,fx:[['word','大水來了！',1000,480,.4,4,'blue'],['drops',1000,800,.5,4.8]]},
// 9
{bg:'bg.9',sk:[1315,985],FT:6,
 st:{wind:thing('wind',1000,{y:540,s:.75,a:{p:['wind.b','wind'],sp:4},f:{p:['wind.b','wind'],sp:8,w:[.3,5],kf:[[0,0,0],[1.2,80,0],[2.4,-60,0],[3.6,60,0],[5,0,0]]},snd:[['note',[.3,1,1.7,2.4],196]]}),rhouse:rh(830,{s:.62}),shouse:sh(1175,{s:.62,a:{p:['sh.b','sh'],sp:5,wig:[6]},f:{p:['sh.b','sh'],sp:9,w:[.3,5],wig:[12,.3,4.8]}}),bird:bird(770,400)},
 snd:[['note',[.3,1,1.7,2.4,3.1],196],['wood',[1.2,2.2,3.2],120]],fx:[['word','呼呼呼！',1000,400,.3,3.4,'blue'],['dust',1175,940,1,4.8]]},
// 10
{bg:'bg.10',sk:[700,985],FT:6,
 st:{fall:thing('fall',1190,{s:.62,a:{p:['fall.b','fall'],sp:1.2},f:{seq:[[0,'sh'],[1,'sh.b'],[1.4,'sh'],[1.8,'sh.b'],[2.2,'fall.b'],[2.8,'fall']],end:5.4},snd:[['wood',[2.2,2.4,2.7],90]]}),
  foolish:fm('sad','sad2',950,{a:{p:['fm.sad2','fm.sad'],sp:1},f:{p:['fm.oh','fm.sad','fm.sad2'],sp:1,w:[2.4,5.2]},snd:[['note',[3],262]]}),flood:flood(765,{s:.5}),cat:cat(740,{y:985,s:.44})},
 snd:[['wood',[2.2,2.4,2.7],90],['note',[3.2],330],['note',[3.8],262]],fx:[['word','轟隆！',1180,520,2.2,4.6,'red'],['dust',1190,920,2.2,4.4]]},
// 11
{bg:'bg.11',sk:[1315,985],FT:6,
 st:{rhouse:rh(810,{s:.7}),wise:jump('wm',1030),dog:dog(1225),sun:sun(1190)},
 snd:[['win',[.5]]],fx:[['word','穩穩的！',810,480,.4,3.6,'red'],['spark',810,760,.5,5,110],['confetti',.6,4]]},
// 12
{bg:'bg.12',sk:[1315,985],FT:6.2,
 st:{jesus:js('wave','point',1000,{a:{p:['js.point','js.wave'],sp:1.4}}),wise:wm('clap','wave',795),foolish:fm('joy','clap',1200,{a:{p:['fm.clap','fm.joy'],sp:2}}),sheep:sheep(720,{y:1000,s:.38})},
 snd:END,fx:[['confetti',.3,5.8],['word','聽了就去做',1000,470,.6,4.8,'red'],['hearts',1000,620,1,5]]}]});
}

START();
