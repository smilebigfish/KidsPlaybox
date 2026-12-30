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
const girl=(img,x,o)=>Q(img,x,{ts:1.1,...o});
const cow=(x,o)=>Q('cw.cow',x,{s:.72,ts:1,a:{p:['cw.cow.moo','cw.cow'],sp:2,hop:[1,14]},f:{p:['cw.cow.eat','cw.cow','cw.cow.moo'],sp:1.4,w:[.4,4.8]},snd:[['wood',[.3],130],['note',[.6],196]],...o});
const bird=(x,y,o)=>Q('bird',x,{y,s:.72,ts:1.3,a:{p:['bird.f','bird'],sp:5,hop:[3,30,.2,1.7]},f:{p:['bird.f','bird'],sp:5,w:[.3,5],hop:[5,26,.3,5]},snd:[['tweet',[.3,.9]]],...o});
const bfly=(x,y,o)=>Q('bfly',x,{y,s:.72,ts:1.3,a:{p:['bfly.b','bfly'],sp:6,kf:[[0,0,0],[.7,60,-60],[1.4,-60,-40],[2.2,0,0]]},f:{p:['bfly.b','bfly'],sp:6,w:[.3,5],kf:[[0,0,0],[1.2,110,-70],[2.6,-60,-110],[4,50,-50],[5.2,0,0]]},snd:[['note',[.3,1],520]],...o});
const flow=(x,o)=>Q('wl.flower',x,{s:.72,ts:1.3,a:{p:['wl.flower.b','wl.flower'],hop:[1,12]},f:{p:['wl.flower.b','wl.flower'],w:[.6,4.6]},snd:[['note',[.3],659]],...o});
const hen=(x,o)=>Q('hen',x,{s:.82,ts:1.2,a:{p:['hen.f','hen'],hop:[2,24]},f:{p:['hen.f','hen'],sp:3,w:[.5,4.8],hop:[3,18,.5,4]},snd:[['blip',[.3,.6]]],...o});
const chk=(x,o)=>Q('chk',x,{s:.85,ts:1.5,a:{p:['chk.f','chk'],sp:5,hop:[3,30,.2,1.8]},f:{p:['chk.p','chk'],sp:2.5,w:[.4,4.8],hop:[4,16,3,4.8]},snd:[['tweet',[.3,.7],1400]],...o});
const roo=(x,o)=>Q('roo',x,{s:.82,ts:1.2,a:{p:['roo.f'],w:[.2,1.6],hop:[1,18]},f:{p:['roo.f','roo'],sp:1.6,w:[.8,4.8]},snd:[['hey',[.3],700],['hey',[.8],900]],...o});
const butter=(x,o)=>Q('butter',x,{s:.8,ts:1.3,a:{p:['butter.f'],hop:[2,30]},f:{p:['butter.f','butter'],sp:2,w:[.4,4.8],hop:[3,22,.4,4]},snd:[['blip',[.3]]],...o});
const mom=(x,o)=>Q('m.stand',x,{s:.62,a:{p:['m.wave','m.wave2'],sp:3},f:{p:['m.clap','m.clap2'],sp:4,w:[.5,4.8]},snd:[['note',[.3],523]],...o});
KIT({side:'#8aa58a',tray:'#a8c8b8',seek:['bug','bug.w',.62],pages:[
// 1 擠牛奶
{bg:'bg.1',sk:[1306],FT:5.6,air:[['cloud',850,180],['cloud',1090,320,.55]],
 st:{girl:girl('g.stand',960,{a:{p:['g.clap','g.stand'],sp:4,hop:[2,26]},f:{p:['g.clap','g.stand'],sp:3,w:[.4,4.6],hop:[4,20,.4,4.4]},snd:[['note',[.3],659]]}),
  cow:cow(1200),pail:Q('pail',850,{y:1000,s:.95,ts:1.4,a:{hop:[2,34],wig:[8]},f:{hop:[5,22,1,4.4],wig:[6,.5,4]},snd:[['blip',[.3,.7]]]}),mom:mom(750,{y:990,s:.6})},
 snd:[['blip',[.4,.8,1.2,1.6,2,2.4]]],fx:[['drops',850,920,.4,3],['word','嘩啦啦',900,560,.6,3.6,'blue']]},
// 2 頂著走
{bg:'bg.2',sk:[694],FT:6,air:[['cloud',880,170],['cloud',1160,330,.55]],
 st:{girl:girl('g.carry',980,{a:{p:['g.walk','g.walk2'],sp:4,hop:[4,8]},f:{p:['g.walk','g.walk2'],sp:4,w:[.3,4.6],kf:[[0,0,0],[1.4,-90,0],[3.2,90,0],[4.8,0,0]],hop:[9,9,.3,4.6]},snd:[['wood',[.3,.8,1.3],240]]}),
  bird:bird(1250,996),bfly:bfly(790,540),flower:flow(745)},
 snd:[['wood',[.5,1,1.5,2,2.5,3,3.5],300]],fx:[['word','一步一步',1020,500,.6,4,'gold']]},
// 3 做奶油
{bg:'bg.3',sk:[1306],FT:5.8,air:[['cloud',900,190,.7],['cloud',1140,330,.5]],
 st:{girl:girl('g.dream',990,{a:{p:['g.dream2','g.dream'],sp:2},f:{p:['g.dream2','g.dream','g.carryHappy'],sp:1.4,w:[.4,5],hop:[3,18,.4,4.6]},snd:[['note',[.3],784]]}),
  churn:Q('churn',1220,{s:.75,ts:1.2,a:{p:['churn.f','churn.d'],sp:4},f:{p:['churn.f','churn.d'],sp:4,w:[.3,4.6],wig:[4,.3,4.6]},snd:[['wood',[.3,.8,1.3],180]]}),
  butter:butter(770),bird:bird(780,520)},
 snd:[['wood',[.3,.8,1.3,1.8,2.3],180],['note',[3],1046]],fx:[['spark',1000,600,1,5,240],['word','奶油',990,430,1.2,4.6,'gold']]},
// 4 換雞蛋
{bg:'bg.4',sk:[1306],FT:6,air:[['cloud',880,190,.6]],
 st:{girl:girl('g.basket',990,{a:{p:['g.basket2','g.basket'],sp:2,hop:[2,34]},f:{p:['g.basket2','g.basket'],sp:2,w:[.3,5],hop:[4,26,.3,4.6]},snd:[['note',[.3],659]]}),
  eggs:Q('eggs',770,{s:.85,ts:1.2,a:{p:['eggs.f','eggs'],sp:4,wig:[7]},f:{p:['eggs.f','eggs'],sp:3,w:[.6,4.6],hop:[4,16,.6,4.4]},snd:[['blip',[.3,.6]]]}),
  hen:hen(1220),butter:butter(1290,{y:706,s:.62})},
 snd:[['note',[.6],523],['note',[1],659],['note',[1.4],784]],fx:[['word','好多蛋',990,470,.8,4,'red'],['spark',770,870,1,4,110]]},
// 5 小雞出來
{bg:'bg.5',sk:[694],FT:6,air:[['cloud',900,200,.6]],
 st:{hatch:Q('hat',990,{s:1,ts:1.2,a:{p:['hat.f'],w:[.4,1.8],hop:[1,20],wig:[10,.1,.5]},f:{p:['hat.f','hat'],sp:2.4,w:[.4,5],hop:[5,24,.6,4.8]},snd:[['blip',[.3]],['tweet',[.7],1400]]}),
  hen:hen(1220),chick:chk(850),girl:girl('g.stand',765,{y:900,s:.55,a:{p:['g.clap','g.stand'],sp:4},f:{p:['g.clap','g.stand'],sp:4,w:[.4,4.8]},snd:[['note',[.3],659]]})},
 snd:[['tweet',[.4,1,1.6,2.2,2.8,3.4],1500]],fx:[['word','啾啾',1000,640,.6,4,'gold'],['notes',1000,800,.5,4.5]]},
// 6 好多雞
{bg:'bg.6',sk:[694],FT:6,air:[['cloud',860,180,.65],['cloud',1150,300,.5]],
 st:{girl:girl('g.feed2',930,{a:{p:['g.feed','g.feed2'],sp:2.5},f:{p:['g.feed','g.feed2'],sp:2,w:[.3,5]},snd:[['wood',[.3,.8],500]]}),
  hen:hen(1140),chick:chk(770),rooster:roo(1230,{y:860})},
 snd:[['tweet',[.5,1.1,1.7],1500],['blip',[2.2,2.8]],['hey',[3.4],800]],fx:[['word','咕咕啾啾',1000,520,.6,4,'green'],['notes',1150,760,1,4.6]]},
// 7 新洋裝
{bg:'bg.7',sk:[1306,1000],FT:5.8,air:[['cloud',900,180,.6]],
 st:{dress:Q('dress',1185,{s:.85,ts:1,a:{p:['dress.f','dress'],sp:3,wig:[5]},f:{p:['dress.f','dress'],sp:2,w:[.4,5]},snd:[['note',[.3,.6],988]]}),
  girl:girl('g.stand',960,{a:{p:['g.look'],w:[.2,2.1],hop:[2,24]},f:{p:['g.look','g.clap'],sp:2,w:[.3,5],hop:[3,26,.3,4]},snd:[['hey',[.3],600]]}),
  bfly:bfly(780,520),rooster:roo(755)},
 snd:[['note',[.6],784],['note',[1.2],988],['note',[1.8],1175]],fx:[['spark',1185,840,.4,5,150],['hearts',960,640,1,4.8]]},
// 8 去市集跳舞
{bg:'bg.8',sk:[694],FT:6.2,air:[['cloud',900,170,.6],['cloud',1140,340,.45]],
 st:{dance:girl('g.dance',1000,{s:.66,a:{p:['g.dance2','g.dance'],sp:3,hop:[3,30]},f:{p:['g.dance2','g.dance'],sp:2.4,w:[.3,5.2],kf:[[0,0,0],[1.3,-90,0],[2.6,0,0],[3.9,90,0],[5.2,0,0]],hop:[8,24,.3,5.2]},snd:[['note',[.3],523],['note',[.7],659]]}),
  bird:bird(780,520),flower:flow(760),chick:chk(1230,{f:{p:['chk.f','chk'],sp:5,w:[.3,5],hop:[7,34,.3,5]}})},
 snd:[['note',[.4],523],['note',[.8],659],['note',[1.2],784],['note',[1.6],659],['note',[2],784],['note',[2.4],1046],['note',[3],784]],fx:[['confetti',.3,5.8],['notes',1000,620,.5,5]]},
// 9 頭一甩
{bg:'bg.9',sk:[1306],FT:5.6,air:[['cloud',870,180],['cloud',1150,320,.55]],
 st:{toss:girl('g.carryHappy',990,{a:{seq:[[0,'g.carryHappy'],[.4,'g.toss'],[1.2,'g.carry'],[1.6,'g.toss'],[2.1,'g.carryHappy']],end:2.2},f:{seq:[[0,'g.toss'],[1,'g.toss2'],[2,'g.toss'],[3,'g.toss2'],[4.2,'g.toss']],end:5.4,wig:[3,.4,4.8]},snd:[['note',[.4],659],['note',[1.6],784]]}),
  bird:bird(1250,996,{f:{p:['bird.f','bird'],sp:7,w:[.3,5],hop:[9,40,.3,5]}}),bfly:bfly(790,520),frog:Q('frog',745,{s:.8,ts:1.3,a:{p:['frog.p','frog'],hop:[2,34]},f:{p:['frog.p','frog'],w:[.4,4.8],hop:[4,34,.4,4.4]},snd:[['wood',[.3,.9],220]]})},
 snd:[['note',[1],880],['note',[2],440],['wood',[3,3.3],200]],fx:[['word','啦啦啦',850,600,.3,2.4,'gold'],['word','哎呀',1100,470,2.6,5,'red']]},
// 10 牛奶灑了
{bg:'bg.10',sk:[694],FT:6,air:[['cloud',920,170,.8],['cloud',1180,240,.7]],
 st:{girl:girl('g.shock',1000,{y:985,a:{p:['g.shock2','g.shock'],sp:3,hop:[1,34]},f:{seq:[[0,'g.shock2'],[1.4,'g.shock'],[2.8,'g.sad'],[4.2,'g.sad2']],end:5.4},snd:[['hey',[.3],400]]}),
  puddle:Q('pud',825,{y:975,s:.85,ts:1.1,a:{p:['pud.f'],w:[.2,1.4]},f:{p:['pud.f','pud'],sp:2,w:[.3,4]},snd:[['blip',[.3,.5,.7]]]}),
  pail:Q('pail.e',1160,{y:998,s:1,ts:1.3,a:{p:['pail.e2','pail.e'],sp:3,kf:[[0,0,0],[.6,50,-30],[1.2,60,0],[2.2,0,0]]},f:{p:['pail.e2','pail.e'],sp:2,w:[.5,4],kf:[[0,0,0],[1.6,90,0],[3,30,0],[4.4,0,0]]},snd:[['wood',[.3,.8],160]]}),
  chick:chk(1265,{f:{p:['chk.p','chk'],sp:2.5,w:[.6,5],kf:[[0,0,0],[1.6,-70,0],[3.8,-70,0],[5.2,0,0]]}})},
 snd:[['blip',[.3,.6,.9]],['note',[2.2],392],['note',[3],330],['note',[3.8],262]],fx:[['drops',825,940,.2,2.4],['word','嘩啦！',930,520,.2,2.8,'blue']]},
// 11 媽媽抱抱
{bg:'bg.11',sk:[694],FT:6,air:[['cloud',900,200,.6]],
 st:{mom:mom(850,{y:992,a:{p:['m.open'],w:[.2,2.1]},f:{seq:[[0,'m.open'],[3.6,'m.clap2']],end:5.4,kf:[[0,0,0],[1.4,50,0],[3.8,50,0],[5.2,0,0]]},snd:[['note',[.3],392]]}),
  girl:girl('g.sad',1005,{a:{p:['g.sad2','g.sad'],sp:2},f:{seq:[[0,'g.sad'],[1.4,'g.sad2'],[2.8,'g.look'],[3.8,'g.stand']],end:5.4},snd:[['note',[.3],330]]}),
  cow:cow(1205),bird:bird(760,520)},
 snd:[['note',[1],523],['note',[1.8],659],['note',[2.6],784]],fx:[['hearts',930,650,1.4,5.2],['word','沒關係',850,440,1.2,4.6,'green']]},
// 12 再走一次
{bg:'bg.12',sk:[1306,1000],FT:6.2,air:[['cloud',880,180],['cloud',1150,300,.55]],
 st:{girl:girl('g.carry',965,{a:{p:['g.walk','g.walk2'],sp:4,hop:[4,8]},f:{seq:[[0,'g.walk'],[.6,'g.walk2'],[1.2,'g.walk'],[1.8,'g.walk2'],[2.4,'g.carryHappy'],[3,'g.stand'],[3.8,'g.clap'],[4.4,'g.stand']],end:5.4,hop:[4,24,3,5]},snd:[['wood',[.3,.8,1.3],240]]}),
  mom:mom(755,{y:988,s:.6}),cow:cow(1195),butter:butter(1105,{y:1002,s:.7})},
 snd:[['note',[.5],523],['note',[1],659],['note',[1.5],784],['note',[2],659],['note',[2.5],784],['note',[3],1046]],fx:[['confetti',1,5.8],['word','做到了！',1000,460,2.4,5,'red']]}]});
}

START();
