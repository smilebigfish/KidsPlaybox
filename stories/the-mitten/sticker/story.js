// 《手套》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b, hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0, TAU=Math.PI*2;
const MT=318, HS={mouse:.7,frog:.8,rabbit:.78,fox:.8,wolf:.82,pig:.82,bear:1.0}, ORDER=['rabbit','bear','pig','wolf','fox','frog','mouse'];
const NAME={mouse:'吱吱鼠',frog:'呱呱蛙',rabbit:'蹦蹦兔',fox:'狐狸姊姊',wolf:'灰狼哥哥',pig:'呼嚕豬',bear:'胖胖熊'},VOICE={mouse:['squeak'],frog:['quack'],rabbit:['hop'],fox:['hey',620],wolf:['hey',230],pig:['hey',300],bear:['hey',190]};
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#28587a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
// 飄雪：n 片，a 是濃度
const snow=(A,n,a=1,sp=46)=>{for(let i=0;i<n;i++){const k=((A.t*sp+i*197)%1040)-30,x=690+((i*137.5)%620)+Math.sin(A.t*.8+i)*14;A.c.save();A.c.globalAlpha*=a*.9;A.put('flake',x,k,.55+i%3*.22,(A.t*30+i*40)%360);A.c.restore();}};
const puff=(A,x,y,k,s=1)=>{if(k<=0||k>=1)return;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*.95;for(const d of[-1,1])A.put('flake',x+d*(30+k*70)*s,y-Math.sin(k*Math.PI)*50*s,s*1.3,k*200*d);A.put('puff',x,y-k*14,(.4+k*.6)*s);A.c.restore();};
const breath=(A,x,y,k,dir=-1)=>{if(k<=0||k>=1)return;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*.85;A.put('puff',x+dir*k*56,y-k*26,.22+k*.3);A.c.restore();};
const blink=(t,i)=>((t+i*1.7)%4.3)<.16;
// 樹上抖雪之類的背景物件
const tree=(A,n,id,x,y,s)=>A.sc(n,id,x,y,s,{swing:4,hop:0,fx:['puff']});
// ---------- 手套屋
// 每頁手套的大小和每隻動物的位置。w 是袖口撐多寬；後排 off 是 -10，前排 52
const LAY={3:{mx:1000,my:905,ms:1,m1:1,w:1.08,mouse:[-48,36],frog:[48,36]},
 4:{mx:1000,my:905,ms:1.18,m1:1.32,w:1.12,mouse:[-56,40],frog:[56,40],rabbit:[-46,-22],fox:[48,-18]},
 5:{mx:1000,my:930,ms:1.36,m1:1.5,w:1.14,mouse:[-72,40],frog:[0,44],fox:[72,36],rabbit:[-72,-24],wolf:[0,-26],pig:[72,-22]},
 6:{mx:990,my:950,ms:1.56,m1:1.66,w:1.14,wolf:[-74,38],frog:[0,42],fox:[74,36],rabbit:[-78,-22],pig:[78,-20],mouse:[0,-22],bear:[0,-24],top:[0,-104]},
 8:{mx:990,my:950,ms:1.55,m1:.9,w:1.14}};
for(const k of['wolf','frog','fox','rabbit','pig','mouse','bear','top'])LAY[8][k]=LAY[6][k];
const spot=(n,ms,k)=>{const L=LAY[n],[dx,off]=L[k];return{x:L.mx+dx*ms*L.w,y:L.my+(-MT+off)*ms};};
// list: [{k, dx, off, id(貼紙), who(換表情), dy, r}]，從後排畫到前排
function house(A,n,ms,list,o={}){const{mx,my,w}=LAY[n],sq=o.sq||0,sx=ms*w*(1+sq*.05),sy=ms*(1-sq*.05);A.put('mit.back',mx,my,sx,o.r||0,sy,sx);
 const L2=[...list].sort((a,b)=>LAY[n][a.at||a.k][1]-LAY[n][b.at||b.k][1]);for(const z of L2){const P=spot(n,ms,z.at||z.k),hs=HS[z.k],i=ORDER.indexOf(z.k);const mood=z.mood||(blink(A.t,i)?'hz':'h');
  if(z.sticker){const q=A.q(z.sticker),e=A.e(z.sticker);if(!q.on){A.item(z.sticker);continue;}A.item(z.sticker,{id:e>=0&&e<1.7?z.k+'.hj':z.k+'.'+mood,dx:P.x-q.x,dy:P.y-q.y+(z.dy||0),k:hs/q.s,r:(z.r||0)+(e>=0?Math.sin(e*9)*9*A.hump(0,.2,1.4,1.9,e):0)});}
  else{A.put(z.k+'.'+mood,P.x,P.y+(z.dy||0),hs,(z.r||0)+A.wob('h_'+z.k)*10);if(!thumb&&!o.nohit)A.hit('h_'+z.k,P.x-60*hs,P.y-150*hs,120*hs,140*hs,VOICE[z.k],`${NAME[z.k]}住在手套裡。`);}}
 A.put('mit.lip',mx,my,sx,o.r||0,sy,sx);
 for(const z of L2){if(LAY[n][z.at||z.k][1]<20)continue;const P=spot(n,ms,z.at||z.k);if(!z.sticker||A.on(z.sticker))A.put('paw.'+z.k,P.x,my+(-MT+52)*ms,HS[z.k]*(z.k==='mouse'?.8:1));}}
// 一隻動物從站的地方跳進手套：回傳 false 表示還沒開始或已經跳完
function hopIn(A,k,from,fs,to,t,h=230){if(t<=0||t>=1)return false;const q=ss(0,1,t),x=lerp(from[0],to.x,q),y=lerp(from[1],to.y,q)-Math.sin(t*Math.PI)*h,s=lerp(fs,HS[k]*.7,ss(.45,1,t));A.put(k+'.b',x,y,s,Math.sin(t*Math.PI)*(to.x>from[0]?10:-10));return true;}
const squeeze=(f,a)=>f>=a&&f<a+.7?Math.sin((f-a)/.7*TAU*1.5)*(1-(f-a)/.7):0;
const at=(P,k)=>({x:P.x,y:P.y,s:HS[k],img:k+'.h'});
// ---------- 貼紙的定義小工具
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.4,...o});
const snd=(...a)=>()=>play(...a), seq=(list)=>()=>list.forEach(([t,...a])=>later(t,()=>play(...a)));
const gpo={ts:1.5};
// 爺爺身上的東西和爺爺用同一個位置和大小
const on=(img,x,y,s,go,o={})=>S(img,x,y,s,go,{ts:o.ts||1.7,...o});

// 第 3 頁的位置
const P3=LAY[3];
BOOK({side:'#dbe5e6',tray:'#eef1ee',pages:[
// 1 下雪了
{bg:'bg.1',FT:4.6,sk:{img:'tit',hap:'tit.h',x:884,y:450,s:.85},
 st:{hat:on('hat.on',985,935,.68,snd('hop'),{T:2.2}),scarf:on('scarf.on',985,935,.68,seq([[.2,'blow'],[1,'blow']])),glove:on('glove.on',985,935,.68,seq([[.3,'wood',300],[.8,'wood',360]]),{ts:2.3}),dog:S('dog.sit',1205,952,.8,seq([[.2,'hey',520],[.7,'hey',600]]),{ts:1.2,T:2.6})},
 fgo:seq([[.4,'wood',300],[.9,'wood',300],[1.2,'hey',560],[1.4,'wood',300],[2,'laugh'],[3,'hey',600]]),
 draw(A){const h=A.e('hat'),sc=A.e('scarf'),g=A.e('glove'),d=A.e('dog'),f=A.f;A.sc('win','win.a',792,606,1,{id2:'win.b',hop:0,fx:['dong'],say:'窗戶裡暖暖的。'});A.seek();tree(A,'t1','pine',694,912,.66);tree(A,'t2','pine',1300,742,.95);
  const full=f>=.25&&f<3.7;if(full){const pose=f<1.9?(Math.sin(f*12)>0?'gp.clap':'gp.open'):'gp.open';A.put(pose,985,935-hopA(f,2,3.4,3,22),.68);}
  else{A.put('gp.bare',985,935,.68);A.item('hat',{dy:-A.arc(.1,.7,h)*40+A.arc(.7,1.2,h)*10,dx:h>0?Math.sin(h*14)*5*A.hump(.7,.9,1.6,2.2,h):0});A.item('scarf',{dx:sc>=0?Math.sin(sc*9)*9*A.hump(0,.3,1.8,2.4,sc):0});A.item('glove',{dy:-A.arc(.2,.8,g)*34-A.arc(.8,1.3,g)*20});puff(A,895,748,g>=0?(g-.5)/1:0,.7);}
  const jump=m(d,.2,1.4)||m(f,.5,3.2);A.item('dog',{id:jump?'dog.jump':(d>=1.4||f>=3.2||Math.sin(A.t*1.3)>.8)?'dog.wag':0,dy:-hopA(d,.2,1.4,2,44)-hopA(f,.5,3.2,4,54)});
  snow(A,22,1);if(f>=0)snow(A,26,A.hump(0,.8,3.6,4.6,f),90);word(A,'走囉！',985,430,A.hump(2,2.4,3.6,4.2,f),44);}},
// 2 手套掉了
{bg:'bg.2',FT:5.4,sk:{img:'tit',hap:'tit.h',x:724,y:560,s:.82},
 st:{grandpa:S('gp.cookie',1022,915,.66,seq([[.3,'hey',300],[1.1,'blip']]),{ts:1.5,T:2.6}),dog:S('dog.sit',812,950,.72,seq([[.3,'hey',520],[.9,'blip']]),{ts:1.2}),glove:S('glove.ground',1236,946,.8,seq([[.1,'puff'],[.55,'wood',220]]),{ts:1.3,T:2.2})},
 fgo:seq([[.9,'yum'],[1.3,'hey',580],[2.3,'creak'],[2.7,'creak'],[3.1,'creak'],[3.5,'creak'],[4,'hey',300]]),
 draw(A){const g=A.e('grandpa'),d=A.e('dog'),gl=A.e('glove'),f=A.f,walk=f>=2.2?ss(2.2,4.2,f):0,dx=-50*walk;A.seek();tree(A,'t1','pine',702,770,.86);A.sc('bush','bush',1290,790,.75,{hop:10,fx:['tweet']});
  if(walk>0){for(let i=0;i<4;i++){const k=ss(i*.24,i*.24+.2,walk);if(k>0){A.c.save();A.c.globalAlpha*=k*.8;A.c.fillStyle='#9fbcc0';A.c.beginPath();A.c.ellipse(1165-i*38,942+(i%2)*14,17,8,0,0,TAU);A.c.fill();A.c.restore();}}}
  A.item('glove',{dy:-A.arc(0,.6,gl)*66-A.arc(.6,1,gl)*24,r:gl>=0?A.arc(0,.6,gl)*-18:0});puff(A,1236,930,gl>=0?(gl-.55)/1:-1,.9);
  const step=walk>0&&walk<1?Math.abs(Math.sin(f*9))*12:0;const pose=f<0?(m(g,.3,2)?'gp.cookie2':0):f<.7?'gp.cookie':f<2.2?'gp.give':walk<1?'gp.walk':'gp.give';
  A.item('grandpa',{id:pose||0,dx,dy:-step});const chew=m(f,1,2.2);A.item('dog',{id:m(d,.2,1.9)||chew||(walk>0&&walk<1)||walk>=1?'dog.wag':0,dx,dy:-hopA(d,.3,1.1,1,26)-hopA(f,1.2,2,2,22)-step*.8});
  if(f>=.2&&f<1){const k=ss(.2,1,f);A.put('biscuit',lerp(931,816,k),lerp(714,842,k)-Math.sin(k*Math.PI)*110,.8,k*300);}
  snow(A,14,.9);word(A,'好吃！',800,690,A.hump(1.2,1.5,2.2,2.6,f),40,'#4a2a24','#f0c566');}},
// 3 誰住進來
{bg:'bg.3',FT:6.6,endAt:4.6,sk:{img:'tit',hap:'tit.h',x:1276,y:690,s:.82},
 st:{mitten:S('mit.all',P3.mx,P3.my,P3.ms,seq([[.3,'puff'],[1.2,'puff']]),{ts:1.1,T:2.4}),mouse:S('mouse.a',766,952,.92,seq([[.2,'squeak'],[.9,'squeak']]),{ts:1.1,after:null}),frog:S('frog.a',1232,958,.86,seq([[.2,'quack'],[1.1,'quack']]),{ts:1.1})},
 fgo:seq([[.3,'hop'],[1.3,'wood',520],[1.7,'quack'],[2.8,'squeak'],[3.1,'squeak'],[4,'hop'],[5,'wood',420]]),
 draw(A){const mi=A.e('mitten'),mo=A.e('mouse'),fr=A.e('frog'),f=A.f,{mx,my,ms}=P3;A.put('mound',1000,930,1.05);A.seek();A.sc('bush','bush',1282,752,.7,{hop:8,fx:['tweet']});tree(A,'t1','pine',712,720,.8);A.sc('man','snowman',1262,628,.62,{swing:6,fx:['puff'],say:'雪人也在看。'});
  const mT=f>=0?(f-.3)/1:0,fT=f>=0?(f-4)/1:0,mIn=f>=1.3,fIn=f>=5,sq=squeeze(f,1.3)+squeeze(f,5);
  if(mIn){house(A,3,ms,[{k:'mouse',sticker:'mouse',mood:m(f,2.8,3.9)?'hj':0},...(fIn?[{k:'frog',sticker:'frog'}]:[])],{sq});}
  else{const q=A.q('mitten');if(q.on)A.item('mitten',{sy:mi>=0?1+Math.sin(mi*6)*.05*A.hump(0,.2,1.8,2.4,mi):1});else A.item('mitten');A.lines(1150,600,mi>=0?A.hump(.2,.6,1.4,2,mi):0);}
  if(!mIn&&!hopIn(A,'mouse',[766,952],.92,spot(3,1,'mouse'),mT))A.item('mouse',{id:m(mo,.2,1.8)?'mouse.b':0,dx:mo>=0?Math.sin(mo*34)*5*A.hump(.3,.5,1.3,1.6,mo):0});
  if(!fIn&&!hopIn(A,'frog',[1232,958],.86,spot(3,1,'frog'),fT,280))A.item('frog',{id:m(fr,.2,1.8)||m(f,1.6,2.7)?'frog.b':0,dy:-hopA(fr,.2,1.6,2,24)-hopA(f,1.6,2.2,1,20)});
  word(A,'誰住在手套裡呀？',1085,430,A.hump(1.6,1.9,2.6,2.8,f),40);word(A,'我是吱吱鼠！',930,430,A.hump(2.8,3.1,3.8,4,f),40,'#4a2a24','#f0c566');word(A,'快進來！',950,430,A.hump(4,4.2,5,5.4,f),40,'#4a2a24','#f0c566');snow(A,10,.9);}},
// 4 擠一擠
{bg:'bg.4',FT:5.6,endAt:4.2,sk:{img:'tit',hap:'tit.h',x:756,y:420,s:.82},
 st:{mouse:S('mouse.h',spot(4,1.18,'mouse').x,spot(4,1.18,'mouse').y,.7,seq([[.2,'squeak'],[.5,'squeak']]),{ts:1.4}),frog:S('frog.h',spot(4,1.18,'frog').x,spot(4,1.18,'frog').y,.8,snd('quack'),{ts:1.3}),rabbit:S('rabbit.a',760,962,.9,seq([[.2,'hop'],[.8,'hop']]),{ts:1.1}),fox:S('fox.a',1214,968,.86,snd('hey',620),{ts:1.1})},
 fgo:seq([[.3,'hop'],[1.3,'wood',500],[1.9,'hop'],[2.9,'wood',420],[3.1,'creak'],[3.6,'laugh']]),
 draw(A){const r=A.e('rabbit'),x=A.e('fox'),f=A.f,mx=1000,my=905,ms=f>=0?1.18+.06*ss(1.3,1.8,f)+.08*ss(2.9,3.4,f):1.18;A.put('mound',1000,932,1.2);A.seek();tree(A,'bi','birch',704,742,.82);A.sc('bush','bush',1292,716,.72,{hop:8,fx:['tweet']});
  const rIn=f>=1.3,xIn=f>=2.9,sq=squeeze(f,1.3)+squeeze(f,2.9);
  house(A,4,ms,[{k:'mouse',sticker:'mouse'},{k:'frog',sticker:'frog'},...(rIn?[{k:'rabbit',sticker:'rabbit'}]:[]),...(xIn?[{k:'fox',sticker:'fox'}]:[])],{sq});
  if(!rIn&&!hopIn(A,'rabbit',[760,962],.9,spot(4,ms,'rabbit'),f>=0?(f-.3)/1:0,250))A.item('rabbit',{id:m(r,.2,1.7)?'rabbit.b':0,dy:-hopA(r,.2,1.5,2,50)});
  if(!xIn&&!hopIn(A,'fox',[1214,968],.86,spot(4,ms,'fox'),f>=0?(f-1.9)/1:0,240))A.item('fox',{id:m(x,.4,1.8)?'fox.b':0,r:x>=0?Math.sin(x*7)*6*A.hump(0,.3,1.7,2.3,x):0});
  word(A,'擠一擠，進來吧！',1000,240,A.hump(3.2,3.5,4.6,5.2,f),46);snow(A,10,.9);}},
// 5 好擠喔
{bg:'bg.5',FT:5.6,endAt:4.2,sk:{img:'tit',hap:'tit.h',x:1270,y:668,s:.82},
 st:{rabbit:S('rabbit.h',spot(5,1.36,'rabbit').x,spot(5,1.36,'rabbit').y,.78,seq([[.2,'hop'],[.6,'hop']]),{ts:1.3}),fox:S('fox.h',spot(5,1.36,'fox').x,spot(5,1.36,'fox').y,.8,snd('hey',620),{ts:1.3}),wolf:S('wolf.a',762,978,.8,seq([[.3,'hey',230],[.8,'hey',260]]),{ts:1.1}),pig:S('pig.a',1228,980,.78,seq([[.2,'hey',300],[.6,'hey',300]]),{ts:1.1})},
 fgo:seq([[.3,'hop'],[1.3,'wood',380],[1.9,'hop'],[2.9,'wood',300],[3.1,'creak'],[3.6,'laugh']]),
 draw(A){const w=A.e('wolf'),p=A.e('pig'),f=A.f,mx=1000,my=930,ms=f>=0?1.36+.06*ss(1.3,1.8,f)+.08*ss(2.9,3.4,f):1.36;A.put('mound',1000,958,1.4);A.seek();tree(A,'ba','bare',718,724,.86);A.sc('mound','mound',1276,738,.56,{hop:8,fx:['puff']});
  const wIn=f>=1.3,pIn=f>=2.9,sq=squeeze(f,1.3)+squeeze(f,2.9);
  house(A,5,ms,[{k:'mouse'},{k:'frog'},{k:'rabbit',sticker:'rabbit'},{k:'fox',sticker:'fox'},...(wIn?[{k:'wolf',sticker:'wolf'}]:[]),...(pIn?[{k:'pig',sticker:'pig'}]:[])],{sq});
  if(!wIn&&!hopIn(A,'wolf',[762,978],.8,spot(5,ms,'wolf'),f>=0?(f-.3)/1:0,270))A.item('wolf',{id:m(w,.3,1.8)?'wolf.b':0,r:w>=0?-6*A.hump(.2,.5,1.5,2,w):0});
  if(!pIn&&!hopIn(A,'pig',[1228,980],.78,spot(5,ms,'pig'),f>=0?(f-1.9)/1:0,270))A.item('pig',{id:m(p,.2,1.8)?'pig.b':0,r:p>=0?Math.sin(p*11)*6*A.hump(0,.2,1.6,2.2,p):0,dy:-hopA(p,.3,1.3,2,14)});
  word(A,'好擠喔！',870,200,A.hump(3,3.3,4,4.3,f),44);word(A,'擠一擠嘛！',1140,200,A.hump(4,4.3,5.1,5.5,f),44,'#4a2a24','#fffaf0');snow(A,10,.9);}},
// 6 胖胖熊
{bg:'bg.6',FT:6.8,endAt:5.6,dark:1,sk:{img:'tit',hap:'tit.h',x:708,y:506,s:.82},
 st:{bear:S('bear.a',1222,1000,.82,seq([[.3,'hey',190],[.9,'wood',200]]),{ts:1.1}),wolf:S('wolf.h',spot(6,1.56,'wolf').x,spot(6,1.56,'wolf').y,.82,snd('hey',230),{ts:1.3}),pig:S('pig.h',spot(6,1.56,'pig').x,spot(6,1.56,'pig').y,.82,seq([[.2,'puff'],[.8,'puff']]),{ts:1.3})},
 fgo:seq([[.3,'hop'],[1.4,'creak'],[1.6,'wood',180],[2,'squeak'],...[0,1,2,3,4,5,6].map(i=>[2.5+i*.42,'note',523+i*66])]),
 draw(A){const b=A.e('bear'),p=A.e('pig'),f=A.f,mx=990,my=950,ms=f>=0?1.56+.1*ss(1.3,1.9,f):1.56;A.put('mound',990,978,1.6);A.seek();tree(A,'pi','pine',710,742,.8);A.sc('mound','mound',1296,752,.5,{hop:8,fx:['puff']});
  const bIn=f>=1.4,sq=squeeze(f,1.4)*1.6,cnt=['mouse','frog','rabbit','fox','wolf','pig','bear'],ci=f>=2.5?Math.floor((f-2.5)/.42):-1,cur=ci>=0&&ci<7?cnt[ci]:0;
  const up=f>=1.6?ss(1.6,2.2,f):0,A0=spot(6,ms,'mouse'),A1=spot(6,ms,'top'),mz={k:'mouse',at:up>.5?'top':'mouse',dy:(up>.5?(A0.y-A1.y)*(1-up):-(A0.y-A1.y)*up)-Math.sin(up*Math.PI)*60};
  const L=[{k:'rabbit'},{k:'fox'},{k:'frog'},{k:'wolf',sticker:'wolf'},{k:'pig',sticker:'pig'},mz,...(bIn?[{k:'bear',sticker:'bear'}]:[])];
  for(const z of L)if(z.k===cur)z.mood='hj';house(A,6,ms,L,{sq});
  if(p>=0){const P=spot(6,ms,'pig');breath(A,P.x-14,P.y-40,(p-.2)/.8,-1);breath(A,P.x+14,P.y-40,(p-.8)/.8,1);}
  if(!bIn&&!hopIn(A,'bear',[1222,1000],.82,spot(6,ms,'bear'),f>=0?(f-.3)/1.1:0,330))A.item('bear',{id:m(b,.3,1.9)?'bear.b':0,r:b>=0?Math.sin(b*8)*6*A.hump(0,.3,1.6,2.2,b):0});
  if(cur){const z=L.find(z=>z.k===cur),P=spot(6,ms,z.at||z.k);word(A,String(ci+1),P.x,P.y-(z.k==='mouse'?104:z.k==='rabbit'?170:z.k==='bear'?190:128),ss(0,.2,(f-2.5)%.42+.02),56,'#4a2a24','#f0c566');}
  word(A,'七位！',990,150,A.hump(5.5,5.8,6.4,6.8,f),50);snow(A,10,.8);}},
// 7 手好冷
{bg:'bg.7',FT:5.4,endAt:3.4,dark:1,sk:{img:'tit',hap:'tit.h',x:1280,y:590,s:.82},
 st:{grandpa:S('gp.blow',1200,925,.64,seq([[.2,'blow'],[1.2,'blow']]),{ts:1.4,T:2.6}),dog:S('dog.sniff',1008,966,.86,seq([[.2,'blip'],[.6,'blip'],[1,'blip'],[1.5,'hey',560]]),{ts:1.2}),prints:S('prints',898,975,.82,seq([0,1,2,3,4,5].map(i=>[.1+i*.22,'note',520+i*60])),{ts:1.2}),moon:S('moon',770,196,.92,snd('bell'),{ts:1.1,T:2.8})},
 fgo:seq([[.2,'hey',300],...[0,1,2,3,4,5].map(i=>[.5+i*.3,'note',520+i*60]),[2.6,'hey',560],[2.9,'hey',600],[3.2,'creak']]),
 draw(A){const g=A.e('grandpa'),d=A.e('dog'),pr=A.e('prints'),mo=A.e('moon'),f=A.f,go=f>=2.4?ss(2.4,3.8,f):0;tree(A,'pi','pine',694,706,.8);A.sc('star1','star',1085,170,1.1,{hop:14,fx:['tweet']});A.sc('star2','star',960,96,.8,{hop:14,fx:['bell']});A.seek();A.sc('owl','owl.a',1292,438,.5,{id2:'owl.b',hop:6,fx:['owl'],say:'貓頭鷹還沒睡。'});
  if(A.on('moon')){A.c.save();A.c.globalAlpha*=.18+(mo>=0?A.hump(0,.5,1.8,2.8,mo)*.2:0);A.c.fillStyle='#f6e3a8';A.c.beginPath();A.c.arc(770,196,118+(mo>=0?A.arc(0,2.8,mo)*30:0),0,TAU);A.c.fill();A.c.restore();}
  A.item('moon',{r:mo>=0?Math.sin(mo*5)*12*(1-mo/2.8):0});
  A.item('prints');if(A.on('prints'))for(let i=0;i<6;i++){const k=pr>=0?A.hump(i*.22,i*.22+.2,i*.22+.7,i*.22+1,pr):f>=0?ss(.5+i*.3,.7+i*.3,f):0;if(k>0){A.c.save();A.c.globalAlpha*=k;A.put('pr'+i,898,975,.82);A.c.restore();}}
  const run=go>0&&go<1,snif=(d>=0&&d<1.9&&Math.sin(d*11)>0)||(run&&Math.sin(f*14)>0);A.item('dog',{id:snif?'dog.sniff2':0,dx:-90*go,dy:-(run?Math.abs(Math.sin(f*9))*18:0)});
  A.item('grandpa',{id:f>=0?(f<3.6?'gp.look':'gp.look'):m(g,.2,2.2)&&Math.sin(g*8)>0?'gp.blow2':0,dx:-52*go,dy:-(run?Math.abs(Math.sin(f*8))*10:0)});
  if(A.on('grandpa')&&f<0&&g>=0){breath(A,1162,646,(g-.2)/.9,-1);breath(A,1162,646,(g-1.2)/.9,-1);}
  word(A,'我的手套呢？',1070,480,A.hump(.2,.6,2,2.4,f),44);snow(A,12,.8);}},
// 8 汪汪汪
{bg:'bg.8',FT:7,endAt:5.4,dark:1,sk:{img:'tit',hap:'tit.h',x:708,y:494,s:.82},
 st:{dog:S('dog.sit',772,988,.86,seq([[.3,'hey',520],[.9,'hey',520]]),{ts:1.1}),grandpa:S('gp.lamp',1262,975,.6,seq([[.2,'hey',300],[.8,'bell']]),{ts:1.5,T:2.6}),owl:S('owl.a',1262,318,.78,seq([[.3,'owl']]),{ts:1.3,T:2.6})},
 fgo:seq([[.2,'hey',500],[.6,'hey',520],[1,'hey',540],...[0,1,2,3,4,5,6].map(i=>[1.5+i*.4,'hop']),[4.7,'puff'],[5.2,'wood',300]]),
 draw(A){const d=A.e('dog'),g=A.e('grandpa'),o=A.e('owl'),f=A.f,mx=990,my=950,out=['mouse','frog','rabbit','fox','wolf','pig','bear'];const ms=f>=0?lerp(1.55,.9,ss(4.5,5.4,f)):1.55;A.put('mound.d',990,978,f>=0?lerp(1.6,1.1,ss(4.5,5.4,f)):1.6);A.seek();tree(A,'pi','pine.d',710,742,.84);A.sc('bush','bush.d',1300,800,.55,{hop:8,fx:['puff']});
  const t0=i=>1.5+i*.4,left=k=>['mouse','rabbit','wolf','frog'].includes(k),gone=k=>f>=t0(out.indexOf(k));
  const L=out.filter(k=>!gone(k)).map(k=>({k,at:k==='mouse'?'top':k,mood:f>=.6?'ho':0}));house(A,8,ms,L,{nohit:f>=0,sq:f>=0?squeeze(f,4.7):0,r:f>=0&&f<1.4?Math.sin(f*36)*1.2*A.hump(.3,.5,1.1,1.4,f):0});
  // 跳出來，跳兩三下跑回家
  if(f>=0)out.forEach((k,i)=>{const t=f-t0(i);if(t<0||t>1.7)return;const P=spot(8,1.55,k==='mouse'?'top':k),dir=left(k)?-1:1,gx=990+dir*250,gy=990;let x,y,s;if(t<.6){const q=t/.6;x=lerp(P.x,gx,q);y=lerp(P.y,gy,q)-Math.sin(q*Math.PI)*170;s=lerp(HS[k]*.8,k==='bear'?.7:.66,q);}else{const q=(t-.6)/1.1;x=gx+dir*q*430;y=gy-Math.abs(Math.sin(q*Math.PI*3))*60;s=k==='bear'?.7:.66;}A.put(k+'.b',x,y,s,dir*8*Math.sin(t*9));});
  const bark=m(d,.2,1.8)||m(f,.1,1.6);A.item('dog',{id:bark?(Math.sin((d>=0?d:f)*13)>0?'dog.bark':0):f>=4.5?'dog.wag':0,dy:-hopA(d,.3,1.5,2,30)-hopA(f,.2,1.4,3,30)});
  A.item('grandpa',{id:m(g,.2,2.2)||m(f,4.8,6.8)?'gp.lamp2':0});if(A.on('grandpa')){A.c.save();A.c.globalAlpha*=.16+(g>=0?A.hump(0,.6,1.6,2.6,g)*.22:0);A.c.fillStyle='#f6e3a8';A.c.beginPath();A.c.arc(1262+138*.6,975-458*.6,70+(g>=0?A.arc(.2,2.2,g)*40:0),0,TAU);A.c.fill();A.c.restore();}
  A.item('owl',{id:m(o,.3,1.9)?'owl.b':0,dy:-hopA(o,.3,1.5,2,22)});word(A,'汪！汪！汪！',830,790,A.hump(.2,.5,1.3,1.6,f),46,'#4a2a24','#f0c566');word(A,'汪！',800,800,d>=0?A.hump(.3,.5,1.2,1.5,d):0,42,'#4a2a24','#f0c566');snow(A,12,.8);}},
// 9 暖呼呼
{bg:'bg.9',FT:5.6,dark:1,sk:{img:'tit',hap:'tit.h',x:712,y:386,s:.78},
 st:{glove:on('glove.on',990,935,.66,seq([[.3,'wood',300],[.8,'wood',360],[1.3,'bell']]),{ts:2.4}),mouse:S('mouse.h',752,738,.7,seq([[.3,'squeak'],[.9,'squeak']]),{ts:1.4}),rabbit:S('rabbit.h',1240,668,.74,seq([[.2,'hop'],[.8,'hop']]),{ts:1.3}),bear:S('bear.h',1228,926,.86,seq([[.3,'hey',170],[1,'blow']]),{ts:1.1,T:2.8})},
 fgo:seq([[.4,'hey',560],[.9,'squeak'],[1.3,'quack'],[1.7,'hop'],[2.1,'hey',620],[2.5,'bell'],[3.2,'laugh']]),
 draw(A){const g=A.e('glove'),mo=A.e('mouse'),r=A.e('rabbit'),b=A.e('bear'),f=A.f,wave=f>=0&&f<4.6,D={mouse:[752,742],rabbit:[1240,672],bear:[1228,930],frog:[760,556],fox:[936,498],wolf:[1114,512],pig:[1300,512]};
  tree(A,'pi','pine',704,470,.5);A.seek();A.sc('lan','lantern.g',1088,952,1,{swing:10,hop:0,fx:['dong'],say:'燈籠亮亮的。'});
  const bob=(i)=>wave?Math.sin(f*7+i)*12:0,hi=(k,i,s)=>{A.put(k+(wave?'.hj':blink(A.t,i)?'.hz':'.h'),D[k][0],D[k][1]-4+A.wob('d_'+k)*14,s,bob(i));if(!thumb)A.hit('d_'+k,D[k][0]-52,D[k][1]-100,104,104,VOICE[k],`${NAME[k]}回到家了。`);};hi('frog',1,.62);hi('fox',3,.62);hi('wolf',4,.62);hi('pig',5,.58);
  A.item('mouse',{id:wave||m(mo,.2,1.8)?'mouse.hj':0,r:(mo>=0?Math.sin(mo*9)*14*A.hump(0,.2,1.5,2,mo):0)+bob(0),dy:-hopA(mo,.2,1,1,20)});
  A.item('rabbit',{id:wave||m(r,.4,1.9)?'rabbit.hj':0,r:(r>=0?Math.sin(r*8)*10*A.hump(.3,.5,1.6,2,r):0)+bob(2),dy:r>=0?A.arc(0,.5,r)*30-A.arc(.5,1.2,r)*24:0});
  A.item('bear',{id:m(b,.3,1.9)?'bear.ho':wave?'bear.hj':m(b,1.9,2.6)?'bear.hz':0,r:bob(6)*.4,sy:b>=0?1+A.hump(.3,.9,1.4,1.9,b)*.08:1});
  if(f>=.2&&f<4.6){A.put(Math.sin(f*8)>0?'gp.wave':'gp.wave2',990,935,.66);}else{A.put('gp.bare9',990,935,.66);A.item('glove',{dy:-A.arc(.2,.8,g)*34-A.arc(.8,1.3,g)*20});}
  if(g>=0||f>=0)for(let i=0;i<4;i++){const k=g>=0?(g-.6-i*.2)/1.4:(f-1-i*.5)/2;if(k>0&&k<1){A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI);A.put('heart',(f>=0?990:903)+Math.sin(i*2.4)*70+Math.sin(k*6)*10,(f>=0?520:750)-k*120,.9);A.c.restore();}}
  snow(A,14,.8,34);word(A,'晚安！',990,300,A.hump(3,3.4,4.6,5.2,f),46);}},
// 10 晚安
{bg:'bg.10',FT:5.6,endAt:1.6,dark:1,sk:{img:'tit',hap:'tit.h',x:1238,y:440,s:.72},
 st:{gloves:S('gloves.line',806,600,1,seq([[.1,'wood',420],[.8,'wood',360]]),{ts:1.1}),cocoa:S('cocoa',998,799,.8,seq([[.3,'blow'],[1.3,'blow']]),{ts:2.3}),dog:S('dog.curl',872,975,.96,seq([[.4,'blow'],[1.6,'blow']]),{ts:1.1,T:2.8}),blanket:S('blanket',1176,948,.82,seq([[.2,'puff'],[.8,'creak'],[1.7,'creak']]),{ts:1.1})},
 fgo:seq([[.4,'creak'],[1.4,'creak'],[2.4,'creak'],[1,'note',659],[1.6,'note',523],[2.2,'note',440],[3,'note',392],[3.8,'blow']]),
 draw(A){const g=A.e('gloves'),c=A.e('cocoa'),d=A.e('dog'),b=A.e('blanket'),f=A.f,dim=f>=0?ss(1,3.4,f):0;
  A.put(Math.sin(A.t*9)>0?'fire.a':'fire.b',805,840,1.05+Math.sin(A.t*6)*.03);if(!thumb)A.hit('fire',700,660,210,180,['puff'],'火爐劈啪響。');if(A.wob('fire'))A.put('fire.a',805,840,1.25);
  if(!thumb)A.hit('winp',1060,170,210,250,['tweet'],'外面還在下雪。');for(let i=0;i<10;i++){const k=(A.t*30+i*47)%240;A.clip(q=>q.rect(1060,170,220,250),()=>A.put('flake',1076+(i*67)%190+A.wob('winp')*16,160+k,.45));}
  A.seek();if(f>=3&&!thumb){A.put('tit.h',1238,440,.72);}
  const rock=(b>=0?Math.sin(b*3.6)*3*A.hump(0,.3,1.8,2.4,b):0)+(f>=0?Math.sin(f*2.8)*3.2*A.hump(0,.5,4.4,5.6,f):0);A.put('gp.'+(f>=2.2?'sleepy':'sit'),1176,948,.82,rock);
  A.item('blanket',{r:rock,dy:-A.arc(0,.6,b)*26});A.put('sidetable',998,948,1);A.item('cocoa',{dy:-A.arc(.1,.6,c)*18});if(A.on('cocoa'))for(const i of[0,1]){const k=c>=0?(c-.2-i*.9)/1.1:(A.t*.35+i*.5)%1;if(k>0&&k<1){A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*(c>=0?1:.5);A.put('steam',998-12+i*24,728-k*46,c>=0?.9:.64,Math.sin(k*5)*8);A.c.restore();}}
  A.item('gloves',{r:g>=0?Math.sin(g*6)*7*(1-g/2.4):0});A.item('dog',{id:m(d,.4,1.9)&&Math.sin(d*12)>0?'dog.curl2':0,sy:1+Math.sin(A.t*1.6)*.012*(d<0?1:0)});if(A.on('dog')&&(f>=2.2||d>=0)){const k=(A.t*.5)%1;word(A,'呼',800+k*26,890-k*60,Math.sin(k*Math.PI),30,'#4a2a24','#f6ead6');}
  if(dim>0){A.c.save();A.c.globalAlpha*=dim*.34;A.c.fillStyle='#14263a';A.c.fillRect(-60,-20,2120,1050);A.c.restore();A.c.save();A.c.globalAlpha*=dim*.2;A.c.fillStyle='#f0c566';A.c.beginPath();A.c.arc(805,760,190+Math.sin(A.t*5)*8,0,TAU);A.c.fill();A.c.restore();}
  word(A,'晚安！',1000,250,A.hump(3.4,3.9,5.4,5.6,f),52);}}
]});
// 演完以後，點擊要算在動物現在的位置
{const moved=(i,n,ms,...ids)=>{for(const id of ids){const q=PG[i].st.find(s=>s.id===id);q.after=()=>at(spot(n,ms,id==='mouse'&&n===6?'top':id),id);}};
moved(2,3,1,'mouse','frog');moved(3,4,1.32,'mouse','frog','rabbit','fox');moved(4,5,1.5,'rabbit','fox','wolf','pig');moved(5,6,1.66,'bear','wolf','pig');
const shift=(i,id,dx)=>{const q=PG[i].st.find(s=>s.id===id);q.after=()=>({x:q.x+dx});};shift(1,'grandpa',-50);shift(1,'dog',-50);shift(6,'grandpa',-52);shift(6,'dog',-90);}}

START();
