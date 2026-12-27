{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const confetti=(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],red=['#fffaf0','#c8502e'];
const run=(f,a,b,c,d)=>f>0?hump(a,b,c,d,f):0;
const CR={rest:[-50,300],a:[-53,432],ab:[-48.5,460],b:[-44.6,491],bc:[-41,525],c:[-37.9,561]},crTip=p=>{const[a,l]=CR[p];return[-60+Math.cos(a*D2)*l,-150+Math.sin(a*D2)*l];};
// 背景裡點了會動的東西
const cloud=(A,n,x,y,s=.8)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const bfly=(A,n,x,y,s=.6)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*16,y+Math.sin(A.t*1.9+x)*12,s,{id2:'bfly.b',hop:50,fx:['note']});
const flw=(A,n,x,y,s=.8)=>A.sc(n,'flower',x,y,s,{id2:'flower.b',swing:14,fx:['blip']});
// 太陽只轉光芒
const sun=(A,n,x,y,s=.6)=>A.sc(n,'sun',x,y,s,{hop:22,fx:['bell']});
const BUG=(x,y,s=.62)=>({img:'bug',hap:'bug.w',x,y,s});
const cyc=(e,sp,l)=>l[Math.floor(e*sp)%l.length];
const horn=t=>{lst([t,t+.28],'hey',330);};
const poly_=(c,pts,col,op=1)=>{c.save();c.globalAlpha*=op;c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.restore();};
const oval_=(c,x,y,a,b,col,op=1)=>{if(a<=0)return;c.save();c.globalAlpha*=op;c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill();c.restore();};
const rain=(A,x,y,w,h,n=26)=>{const t=A.t;A.clip(c=>c.rect(x,y,w,h),()=>{const c=A.c;c.save();c.strokeStyle='#eaf6ff';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<n;i++){const px=x+(i*97.3)%w,py=y+((i*61+t*420)%(h+40))-30;c.moveTo(px,py);c.lineTo(px-6,py+24);}c.stroke();c.restore();});};
// 從吊臂前端垂下來的繩子和鉤子
const cable=(A,tx,ty,hx,hy)=>{const c=A.c;c.save();c.strokeStyle='#3a3a42';c.lineWidth=7;c.beginPath();c.moveTo(tx,ty);c.lineTo(hx,hy-30);c.stroke();c.restore();A.put('hook',hx,hy-28,.8);};
// 飛過去的東西：a 秒出發，1 秒落地
const fly=(A,f,a,img,x0,y0,x1,y1,s,h=160)=>{const k=(f-a);if(k<=0||k>=1)return;A.put(img,lerp(x0,x1,k),lerp(y0,y1,k)-Math.sin(k*Math.PI)*h,s,Math.sin(k*Math.PI*2)*8);};
BOOK({side:'#3f6f8a',tray:'#c8873c',pages:[
// 1 屋頂漏水了
{bg:'bg.1',FT:6,sk:BUG(668,1000),
 st:{bucket:{img:'bk',x:902,y:988,s:.9,ts:1.2,T:2.4,go:()=>{lst([.2,1],'gulu',2);}},
  bunny:{img:'b.stand',x:1058,y:990,s:.7,T:2.4,go:()=>{later_(.3,'hey',520);}},
  mom:{img:'m.stand',x:1236,y:992,s:.66,T:2.4,go:()=>{lst([.3,1,1.6],'puff');}},
  toy:{img:'toy',x:738,y:990,s:.72,ts:1.2,T:2.4,go:()=>{lst([.3,1.1],'creak');}}},
 fgo:()=>{lst([.3,1.3,2.3],'gulu',2);later_(2.8,'hey',260);later_(3.8,'bell');later_(5,'win');},
 draw(A){const b=A.e('bucket'),h=A.e('bunny'),m_=A.e('mom'),t=A.e('toy'),f=A.f;
  rain(A,670,300,200,170);
  cloud(A,'c1',1270,200,.55);A.hit('pic',1026,436,128,120,'bell','牆上掛著一幅畫。');A.hit('jars',1100,270,240,66,'clank','架子上的罐子叮叮響。');A.seek();
  const has=A.on('bucket'),end=has?900:984;for(let i=0;i<3;i++){const k=(A.t*.8+i/3)%1,y=178+k*k*(end-178);A.put('drop',902+i*5-5,y,1.1);if(k>.93&&!has)oval_(A.c,902,985,30*(k-.9)*10,7,'#dff4ff',.7);}
  A.item('bucket',{id:m(b,.2,2)?alt(b,3,'bk.s','bk.w'):A.on('bucket')&&f>1?'bk.w':0,sy:1-run(b,.2,.35,.45,.7)*.06});
  A.item('toy',{id:m(t,.2,2)?alt(t,2,'toy.b','toy'):0,dx:run(t,.2,.8,1.6,2.2)*14});
  A.item('bunny',{id:m(h,.2,2)?alt(h,2,'b.look2','b.look'):m(f,.2,3.2)?'b.look2':m(f,3.2,6)?'b.joy':f>=6?'b.joy':0,dy:-hopA(f,3.3,4.9,3,34)});
  A.item('mom',{id:m(m_,.2,2.1)?alt(m_,2.6,'m.mop','m.mop2'):m(f,.3,3.2)?'m.worry':m(f,3.2,5.4)?alt(f,2,'m.wave','m.wave2'):f>=5.4?'m.joy':0});
  if(f>=2.6)word(A,'蓋一個新家吧！',1000,330,hump(3,3.3,5.4,6,f),56,...red);}},
// 2 推土機來了
{bg:'bg.2',FT:6,sk:BUG(668,1004),
 st:{dozer:{img:'dz.a',x:920,y:960,s:.86,T:2.4,go:()=>{lst([.2,.7,1.2],'gulu',3);horn(1.5);}},
  mound:{img:'mound',x:1170,y:990,s:.72,ts:1.15,T:2.2,go:()=>{lst([.2,.8],'puff');}},
  rock:{img:'rock',x:1302,y:992,s:.68,ts:1.3,T:2.4,go:()=>{lst([.3,1.3],'wood',200);}},
  bunny:{img:'b.stand',x:738,y:992,s:.6,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',520);}}},
 fgo:()=>{lst([.4,1,1.6,2.2,2.8],'gulu',3);later_(1.6,'puff');later_(2.6,'puff');horn(3.8);later_(5,'win');},
 draw(A){const d=A.e('dozer'),mo=A.e('mound'),r=A.e('rock'),h=A.e('bunny'),f=A.f;
  cloud(A,'c1',720,180);cloud(A,'c2',1290,150,.65);bird(A,'b1',1000,230,.55);bfly(A,'bf',860,470,.55);A.seek();
  const go=f>=0?ss(.5,3.4,f):0,flat=1-go*.96;
  [[790,880],[1010,902],[1270,884],[880,940]].forEach(([x,y],i)=>A.put('bump',x,y,1,0,(.7+i%2*.3)*(f>=0?1-ss(.6+i*.5,1.4+i*.5,f)*.97:1)));
  A.item('dozer',{id:m(d,.2,1.8)?alt(d,4,'dz.up','dz.b'):m(f,.4,3.4)?alt(f,5,'dz.a','dz.b'):0,dx:run(d,.2,.8,1.5,2.2)*36+go*110});
  A.item('mound',{dx:go*84,sy:flat<.22?.22:flat,r:Math.sin(mo*18)*(m(mo,.2,1.2)?3:0)});
  A.item('rock',{dx:go*30-run(r,.2,.8,1.4,2.2)*44,r:-run(r,.2,.8,1.4,2.2)*18,dy:-run(r,.2,.8,1.4,2.2)*20});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,3,'b.wave','b.wave2'):m(f,3.4,6)?alt(f,3,'b.clap','b.clap2'):f>=6?'b.joy':0,dy:-hopA(f,3.6,5.6,3,28)});
  if(f>=.4&&f<3.4)for(let i=0;i<4;i++){const k=(f*1.4+i/4)%1;fade(A,(1-k)*.9,()=>A.put('dust',760+go*110-k*80,950-k*46,.7+k));}
  word(A,'平平的！',1000,360,hump(3.6,3.9,5.2,5.8,f),60,...gold);}},
// 3 挖土機挖挖挖
{bg:'bg.3',FT:6.6,sk:BUG(674,1006),
 st:{digger:{img:'ex.a',x:846,y:962,s:.82,T:2.6,go:()=>{lst([.3,1.2],'creak');horn(1.8);}},
  cone:{img:'cone',x:738,y:992,s:.8,ts:1.4,T:2,go:()=>{lst([.2,.7],'hop');}},
  mound:{img:'mound',x:1196,y:988,s:.66,ts:1.2,T:2.2,go:()=>{lst([.2,.6,1],'wood',240);}},
  bunny:{img:'b.stand',x:1300,y:992,s:.56,ts:1.15,T:2.4,go:()=>{lst([.3,.6,.9],'wood',600);}}},
 fgo:()=>{[0,1.8,3.6].forEach(t=>{later_(t+.3,'creak');later_(t+.5,'puff');later_(t+1.4,'wood',200);});horn(5.4);later_(6,'win');},
 draw(A){const d=A.e('digger'),co=A.e('cone'),mo=A.e('mound'),h=A.e('bunny'),f=A.f,c=A.c;
  cloud(A,'c1',720,180);cloud(A,'c2',1290,150,.65);bird(A,'b1',1010,240,.55);bfly(A,'bf',1260,470,.55);A.seek();
  const dug=f>=0?clamp((ss(.5,.9,f)+ss(2.3,2.7,f)+ss(4.1,4.5,f))/3):0;
  if(dug>0){oval_(c,1072,978,44+dug*70,12+dug*18,'#c89050');oval_(c,1072,980,36+dug*60,8+dug*14,'#7a4a28');}
  const ph=f>=0&&f<5.4?(f%1.8):-1,pose=ph<0?0:ph<.6?'ex.dig':ph<1.1?'ex.lift':ph<1.6?'ex.dump':0;
  A.item('mound',{k:1+dug*.34,r:m(mo,.2,1.4)?Math.sin(mo*20)*3:0});
  A.item('digger',{id:m(d,.2,.8)?'ex.lift':m(d,.8,1.4)?'ex.dump':m(d,1.4,2)?'ex.lift':pose||0});
  if(ph>=1.2&&ph<1.6&&A.on('digger'))for(let i=0;i<5;i++){const k=clamp((ph-1.2)*2.6-i*.1);if(k>0&&k<1)A.put('clod',1128+i*14,810+k*k*130,1,k*90);}
  if(m(mo,.2,1.6))for(let i=0;i<4;i++){const k=((mo-.2)*1.1+i*.23)%1;A.put('clod',1150+i*30,900+k*70,.9,k*140);}
  A.item('cone',{dy:-hopA(co,.2,1.6,3,30)});
  A.item('bunny',{id:m(h,.2,2)?alt(h,3,'b.clap','b.clap2'):m(f,.3,5.4)?alt(f,2,'b.clap','b.clap2'):f>=5.4?'b.joy':0});
  word(A,'挖呀挖！',1000,360,hump(.4,.7,4.6,5.2,f),56,...gold);}},
// 4 砂石車載土
{bg:'bg.4',FT:6.8,sk:BUG(668,1006),
 st:{digger:{img:'ex.a',x:792,y:942,s:.72,T:2.4,go:()=>{lst([.3,1.2],'creak');}},
  truck:{img:'tp.0',x:1120,y:966,s:.8,T:2.6,go:()=>{lst([.3],'creak');horn(1.8);}},
  mound:{img:'mound',x:966,y:992,s:.56,ts:1.25,T:2.2,go:()=>{lst([.2,.7],'wood',240);}},
  bunny:{img:'b.stand',x:1292,y:992,s:.56,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',520);}}},
 fgo:()=>{[0,1.8].forEach(t=>{later_(t+.3,'creak');later_(t+1.3,'wood',180);later_(t+1.4,'puff');});horn(4);lst([4.6,5.1],'gulu',3);later_(6,'win');},
 draw(A){const d=A.e('digger'),t=A.e('truck'),mo=A.e('mound'),h=A.e('bunny'),f=A.f;
  cloud(A,'c1',830,170,.6);cloud(A,'c2',1020,300,.55);sun(A,'s1',1300,200,.6);bird(A,'b1',1140,420,.45);A.seek();
  const n=f>=1.4?(f>=3.2?2:1):0,ph=f>=0&&f<3.6?(f%1.8):-1,pose=ph<0?0:ph<.6?'ex.dig':ph<1?'ex.lift':ph<1.6?'ex.dump':0,drive=f>=0?ss(4.6,6,f)*74:0;
  const moving=f>=4.6&&f<6;
  A.item('truck',{id:m(t,.3,.7)?'tp.0b':m(t,.7,1.1)?'tp.0':n===2?(moving&&Math.floor(f*6)%2?'tp.2b':'tp.2'):n===1?'tp.1':0,dx:drive+(m(t,.3,1.6)?Math.sin(t*34)*3:0),dy:-run(t,.3,.6,.9,1.4)*5});
  A.item('mound',{k:1-(f>=0?(ss(.4,.8,f)+ss(2.2,2.6,f))*.26:0),dy:-hopA(mo,.2,1.4,2,26)});
  A.item('digger',{id:m(d,.2,.8)?'ex.lift':m(d,.8,1.4)?'ex.dig':m(d,1.4,2)?'ex.a2':pose||0});
  if(ph>=1.1&&ph<1.6&&A.on('digger'))for(let i=0;i<5;i++){const k=clamp((ph-1.1)*2.6-i*.1);if(k>0&&k<1)A.put('clod',1036+i*14,800+k*k*60,1,k*90);}
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,3,'b.wave','b.wave2'):m(f,4,6.8)?alt(f,3,'b.wave','b.wave2'):f>=6.8?'b.joy':0});
  word(A,'叭叭！',1100,520,hump(4,4.2,5.4,6,f),58,...red);}},
// 5 水泥車轉呀轉
{bg:'bg.5',FT:6.4,sk:BUG(668,1006),
 st:{mixer:{img:'mx.a',x:1052,y:930,s:.9,T:2.6,go:()=>{lst([.3,.8,1.3,1.8],'gulu',2);}},
  bear:{img:'u.stand',x:722,y:992,s:.6,T:2.4,go:()=>{lst([.3,1],'puff');}},
  cone:{img:'cone',x:1154,y:992,s:.76,ts:1.4,T:2,go:()=>{lst([.2,.7],'hop');}},
  bunny:{img:'b.stand',x:1292,y:992,s:.6,ts:1.1,T:2.4,go:()=>{later_(.3,'hey',520);}}},
 fgo:()=>{lst([.4,1,1.6,2.2,2.8,3.4],'gulu',3);later_(1,'water');later_(2.6,'water');later_(5.4,'win');},
 draw(A){const mx=A.e('mixer'),u=A.e('bear'),co=A.e('cone'),h=A.e('bunny'),f=A.f,c=A.c;
  cloud(A,'c1',720,160);cloud(A,'c2',1300,170,.65);bird(A,'b1',980,230,.55);bfly(A,'bf',1280,460,.55);A.seek();
  const fill=f>=0?ss(.8,4,f):0;
  if(fill>0){poly_(c,[[706,966],[706+318*fill,966],[706+318*fill,994],[706,994]],'#b8bcc4');for(let i=0;i<6;i++)if(i/6<fill)oval_(c,730+i*52,970,28,6,'#c8ccd4');}
  A.item('mixer',{id:m(mx,.2,2.2)?cyc(mx,8,['mx.a','mx.b','mx.c']):m(f,.2,4.4)?cyc(f,8,['mx.a','mx.b','mx.c']):0,dy:(m(mx,.2,2.2)||m(f,.2,4.4))?Math.sin(A.t*30)*1.5:0});
  if(f>.6&&f<4.2&&A.on('mixer')){c.save();c.strokeStyle='#b8bcc4';c.lineCap='round';c.lineWidth=20;c.beginPath();c.moveTo(832,884);c.quadraticCurveTo(812,916,814,972);c.stroke();c.strokeStyle='#d8dce4';c.lineWidth=6;c.setLineDash([14,18]);c.lineDashOffset=-f*90;c.stroke();c.restore();}
  A.item('bear',{id:m(u,.2,2.1)?alt(u,2.4,'u.smooth','u.smooth2'):m(f,.6,5)?alt(f,1.8,'u.smooth','u.smooth2'):f>=5?'u.joy':0});
  A.item('cone',{dy:-hopA(co,.2,1.6,3,30)});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,3,'b.wave','b.wave2'):m(f,.6,5)?alt(f,1.4,'b.look','b.clap'):f>=5?'b.joy':0});
  word(A,'咕嚕咕嚕！',1000,330,hump(.8,1.1,3.8,4.4,f),56,...gold);}},
// 6 等一等，吃點心
{bg:'bg.6',FT:6.6,sk:BUG(668,1004),
 st:{mom:{img:'m.stand',x:752,y:984,s:.6,T:2.4,go:()=>{lst([.3,.9],'yum');}},
  bunny:{img:'b.stand',x:902,y:992,s:.62,T:2.4,go:()=>{later_(.2,'tummy');later_(1,'yum');}},
  basket:{img:'basket',x:1050,y:992,s:.86,ts:1.15,T:2.4,go:()=>{later_(.4,'pop');}},
  bear:{img:'u.stand',x:1240,y:988,s:.64,T:2.4,go:()=>{lst([.3,.9,1.5],'yum');}},
  bird:{img:'bird',x:1118,y:726,s:.74,ts:1.3,T:2.8,go:()=>{lst([.2,1.3,2.2],'tweet');}}},
 fgo:()=>{lst([.5,1.7,2.9],'yum');later_(1,'tweet');later_(3.6,'laugh');later_(5.6,'win');},
 draw(A){const mm=A.e('mom'),h=A.e('bunny'),k=A.e('basket'),u=A.e('bear'),b=A.e('bird'),f=A.f,c=A.c;
  c.save();c.strokeStyle='#8a5a30';c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(560,690);c.quadraticCurveTo(900,770,1150,740);c.stroke();c.restore();
  cloud(A,'c1',830,170,.65);cloud(A,'c2',1290,130,.6);bfly(A,'bf',1010,420,.55);flw(A,'fw',1352,860,.8);A.seek();
  A.item('mom',{id:m(mm,.2,2.1)?'m.eat':m(f,.3,4.8)?alt(f,1.4,'m.eat','m.stand'):f>=4.8?'m.joy':0,sy:m(mm,.3,1.8)?1-Math.abs(Math.sin(mm*9))*.02:1});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,2,'b.eat','b.eat2'):m(f,.3,4.8)?alt(f,2,'b.eat','b.eat2'):f>=4.8?'b.joy':0});
  A.item('basket',{id:m(k,.3,1.9)||f>=.3?'basket.o':0,dy:-hopA(k,.2,.8,1,26)});
  A.item('bear',{id:m(u,.2,2.1)?alt(u,2,'u.eat','u.eat2'):m(f,.3,4.8)?alt(f,1.6,'u.eat2','u.eat'):f>=4.8?'u.joy':0});
  const go=b>=0?clamp(b/2.6):f>0?clamp((f-1)/3):0,fl=go>0&&go<1;
  A.item('bird',{id:fl&&Math.floor(go*24)%2?'bird.f':0,dx:fl?-Math.sin(go*Math.PI)*150:0,dy:fl?-Math.sin(go*Math.PI)*190+Math.sin(go*12.566)*16:0});
  if(f>=3.6)hearts(A,960,700,f,3.6,6);
  word(A,'好好吃！',1000,320,hump(3.6,3.9,5.6,6.2,f),56,...gold);}},
// 7 材料到了
{bg:'bg.7',FT:6.6,sk:BUG(668,1006),
 st:{truck:{img:'tk.1',x:998,y:884,s:.86,T:2.4,go:()=>{horn(.3);horn(1.3);}},
  bricks:{img:'bricks2',x:756,y:992,s:.76,ts:1.2,T:2.2,go:()=>{lst([.2,.8],'wood',380);}},
  wood:{img:'wood',x:1248,y:992,s:.74,ts:1.2,T:2.4,go:()=>{lst([.3,.6,.9,1.5],'wood',220);}},
  bunny:{img:'b.stand',x:1024,y:990,s:.55,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',520);}}},
 fgo:()=>{horn(.3);lst([1.2,1.8,2.4],'wood',380);lst([3,3.6,4.2],'wood',220);later_(5,'laugh');later_(5.8,'win');},
 draw(A){const t=A.e('truck'),br=A.e('bricks'),w=A.e('wood'),h=A.e('bunny'),f=A.f;
  cloud(A,'c1',830,160,.65);cloud(A,'c2',1270,240,.6);bird(A,'b1',1000,300,.55);bfly(A,'bf',760,480,.55);A.seek();
  const got=f>=0&&A.on('truck');
  A.item('truck',{id:got&&f>=3.4?'tk.0':m(t,.3,2)&&Math.floor(t*8)%2?'tk.1b':0,dy:-hopA(t,.2,.7,1,16)-hopA(t,1.2,1.7,1,16)-hopA(f,.3,.9,1,14)});
  A.item('bricks',{id:f>=2.6?'bricks':0,dy:-hopA(br,.2,1.4,2,30)});
  A.item('wood',{r:m(w,.3,2)?Math.sin((w-.3)*11)*5*(1-(w-.3)/1.7):0,dy:-hopA(w,.3,1.5,3,14)});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,3,'b.wave','b.wave2'):m(f,.6,5)?alt(f,1.6,'b.look','b.look2'):f>=5?'b.joy':0});
  if(got)[1,1.6,2.2].forEach(a=>fly(A,f,a,'pallet',910,790,756,960,.62,150));
  if(got)[2.8,3.4,4].forEach(a=>fly(A,f,a-.4,'wood',930,780,1248,940,.5,130));
  word(A,'叭叭！',1000,330,hump(.3,.5,2,2.6,f),62,...red);}},
// 8 一塊一塊砌牆
{bg:'bg.8',FT:6.8,sk:BUG(668,1006),
 st:{forklift:{img:'fk.a',x:796,y:948,s:.76,T:2.6,go:()=>{lst([.3,1.2],'creak');horn(2);}},
  mortar:{img:'mortar',x:940,y:992,s:.7,ts:1.35,T:2.4,go:()=>{lst([.3,.9,1.5],'puff');}},
  bunny:{img:'b.trowel',x:1092,y:992,s:.6,ts:1.1,T:2.4,go:()=>{lst([.3,.8,1.3],'wood',600);}},
  bear:{img:'u.stand',x:1284,y:992,s:.62,T:2.4,go:()=>{later_(.3,'hey',200);}}},
 fgo:()=>{lst([.4,1.9,3.4],'creak');[1.2,2.7,4.2].forEach(t=>{later_(t,'wood',380);later_(t+.15,'wood',420);});later_(4.8,'laugh');later_(5.8,'win');},
 draw(A){const fk=A.e('forklift'),mt=A.e('mortar'),h=A.e('bunny'),u=A.e('bear'),f=A.f;
  cloud(A,'c1',720,170);cloud(A,'c2',1280,160,.65);bird(A,'b1',980,240,.55);bfly(A,'bf',900,480,.55);A.seek();
  const lv=f<1.2?0:f<2.7?1:f<4.2?2:3;A.put(['wall.0','wall.1','wall.2','shell'][lv],1124,930,.8);
  if(f>=1.2&&f<5)sparks(A,1124,830,(f-1.2)%1.5,0,.8,120);
  const ph=f>=0&&f<4.5?(f%1.5):-1;
  A.item('forklift',{id:m(fk,.3,.8)?'fk.up':m(fk,.8,1.6)?'fk.up2':m(fk,1.6,2.1)?'fk.up':ph>=0?(ph<.4?'fk.a':ph<.8?'fk.up':ph<1.2?'fk.up2':'fk.e'):f>=4.5?'fk.a':0});
  A.item('mortar',{id:m(mt,.2,2)?alt(mt,3,'mortar.b','mortar'):0});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,2.6,'b.trowel2','b.trowel'):m(f,.4,4.6)?alt(f,2.6,'b.trowel2','b.trowel'):f>=4.6?'b.joy':0});
  A.item('bear',{id:m(u,.2,2.1)?alt(u,3,'u.joy','u.stand'):m(f,.6,4.6)?alt(f,1.4,'u.wave','u.wave2'):f>=4.6?'u.joy':0});
  word(A,'牆蓋好了！',1010,350,hump(4.6,4.9,6,6.6,f),58,...gold);}},
// 9 把屋頂吊上去
{bg:'bg.9',FT:7,sk:BUG(668,1006),
 st:{crane:{img:'cr.0',x:860,y:958,s:.82,T:2.6,go:()=>{lst([.3,1.1],'creak');horn(2);}},
  roof:{img:'roof',x:1000,y:992,s:.55,T:2.4,go:()=>{lst([.3,.8],'wood',240);}},
  bunny:{img:'b.stand',x:1158,y:988,s:.55,ts:1.15,T:2.4,go:()=>{later_(.3,'hey',520);}},
  bear:{img:'u.stand',x:1284,y:992,s:.6,T:2.4,go:()=>{lst([.3,.8],'hey',220);}}},
 fgo:()=>{lst([.4,1.4,2.4,3.4],'creak');later_(5,'dong');later_(5.3,'laugh');later_(6.2,'win');},
 draw(A){const cr=A.e('crane'),r=A.e('roof'),h=A.e('bunny'),u=A.e('bear'),f=A.f;
  cloud(A,'c1',720,150,.7);cloud(A,'c2',1300,200,.7);bird(A,'b1',990,230,.55);A.hit('wind',1150,340,170,80,'blow','風呼呼吹。');A.seek();
  const wk=A.wob('wind');if(wk)A.lines(1240,380,Math.abs(wk),'#ffffff');
  A.put('shell',1150,930,.8);
  const has=A.on('crane')&&A.on('roof'),up=has&&f>=0?ss(1.1,2.2,f):0,mv=has&&f>=0?ss(2.4,4.2,f):0,dn=has&&f>=0?ss(4.3,5,f):0;
  const rx=lerp(1000,1150,mv),rb=lerp(lerp(1006,720,up),750,dn),rs=lerp(.55,.8,up);
  const pose=m(cr,.2,.8)?'b':m(cr,.8,1.5)?'c':m(cr,1.5,2.1)?'b':f>=0?(f<2.6?'a':f<3?'ab':f<3.5?'b':f<3.9?'bc':'c'):'rest';
  A.item('crane',{id:pose==='rest'?0:'cr.'+pose});
  A.item('roof',{dx:rx-1000,dy:rb-1006,k:rs/.55,r:m(r,.2,1.8)?Math.sin((r-.2)*10)*4*(1-(r-.2)/1.6):0});
  if(A.on('crane')){const P=crTip(pose),tx=836+P[0]*.82,ty=958+P[1]*.82,peak=rb-134*rs-8;
   let hx=tx,hy=ty+78;if(has&&f>=0){const down=ss(.2,1,f),back=ss(5.2,6,f);hx=lerp(tx,rx,down*(1-back));hy=lerp(ty+78,peak,down*(1-back));}
   cable(A,tx,ty,hx,hy);}
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,2,'b.look2','b.look'):m(f,.4,4.8)?'b.look2':f>=4.8?'b.joy':0,dy:-hopA(f,5,6.4,3,34)});
  A.item('bear',{id:m(u,.2,2.1)?alt(u,2.4,'u.up','u.up2'):m(f,.3,4.8)?alt(f,2,'u.up','u.up2'):f>=4.8?'u.joy':0});
  if(f>=5)sparks(A,1150,660,f,5,6.6,170);
  word(A,'往右一點！',1000,330,hump(2.3,2.6,3.6,4.2,f),50,...red);word(A,'好了！',1000,330,hump(5.1,5.4,6.4,7,f),66,...gold);}},
// 10 漂亮的新家
{bg:'bg.10',FT:6.6,sk:BUG(668,1006),
 st:{door:{img:'door',x:967,y:960,s:1,ts:1,T:2.4,go:()=>{later_(.3,'creak');later_(1.6,'wood',200);}},
  window:{img:'window',x:1132,y:888,s:1,ts:1,T:2.4,go:()=>{later_(.3,'bell');}},
  paint:{img:'paint',x:1300,y:992,s:.82,ts:1.3,T:2.2,go:()=>{later_(.3,'water');}},
  bunny:{img:'b.brush',x:790,y:988,s:.6,ts:1.1,T:2.4,go:()=>{lst([.3,.8,1.3],'puff');}}},
 fgo:()=>{lst([.5,1.1,1.7,2.3,2.9],'puff');later_(3.8,'creak');later_(4.4,'bell');later_(5.6,'win');},
 draw(A){const d=A.e('door'),w=A.e('window'),p=A.e('paint'),h=A.e('bunny'),f=A.f;
  cloud(A,'c1',870,170,.65);cloud(A,'c2',1330,150,.55);bird(A,'b1',1230,300,.55);bfly(A,'bf',760,480,.55);A.seek();
  A.put('shell',1050,960,1);
  const pt=f>=0?ss(.4,3.4,f):0;if(pt>0)A.clip(c=>c.rect(840,968-pt*248,420,pt*248+20),()=>A.put('painted',1050,960,1));
  A.put('roof',1050,736,.97);
  if(pt>0&&pt<1)for(let i=0;i<8;i++)oval_(A.c,890+i*46,968-pt*236+Math.sin(i*2.4)*8,26,10,'#ffe39a');
  A.item('door',{id:m(d,.3,1.7)||m(f,3.8,5.2)?'door.open':0});
  A.item('window',{id:m(w,.2,1.8)||f>=3.5?'window.b':0,dy:0});
  A.item('paint',{id:m(p,.2,1.6)?alt(p,4,'paint.b','paint'):0,dy:-hopA(p,.2,1,1,30)});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,2.6,'b.brush2','b.brush'):m(f,.3,3.6)?alt(f,2.6,'b.brush2','b.brush'):f>=3.6?'b.joy':0,dy:-hopA(f,3.8,5.6,3,30)});
  if(f>=3.6)sparks(A,1050,800,f,3.6,5.8,200);
  word(A,'好漂亮！',1000,330,hump(3.8,4.1,5.6,6.2,f),60,...red);}},
// 11 一滴都不漏
{bg:'bg.11',FT:6,sk:BUG(668,1006),
 st:{bucket:{img:'bk.over',x:736,y:992,s:.78,ts:1.3,T:2.2,go:()=>{later_(.3,'wood',260);later_(.8,'wood',300);}},
  bunny:{img:'b.cocoa',x:884,y:992,s:.66,T:2.4,go:()=>{later_(.5,'yum');}},
  mom:{img:'m.cocoa',x:1064,y:992,s:.62,T:2.4,go:()=>{later_(.5,'yum');}},
  toy:{img:'toy',x:1214,y:992,s:.7,ts:1.2,T:2.4,go:()=>{lst([.3,1.1],'creak');}}},
 fgo:()=>{lst([.3,1.6,2.9],'water');later_(2,'laugh');later_(3.4,'bell');later_(5,'win');},
 draw(A){const b=A.e('bucket'),h=A.e('bunny'),mm=A.e('mom'),t=A.e('toy'),f=A.f;
  rain(A,850,330,300,230,40);
  A.hit('jars',1200,390,150,62,'clank','架子上的罐子叮叮響。');A.hit('pic',652,364,116,112,'bell','挖土機的照片。');A.hit('bunt',740,150,520,90,'rattle','彩旗飄呀飄。');A.seek();
  const k=A.wob('bunt');if(k)sparks(A,1000,200,A.t%3,0,3,190);
  A.item('bucket',{r:m(b,.2,1.6)?Math.sin((b-.2)*12)*6*(1-(b-.2)/1.4):0,dy:-hopA(b,.2,.9,1,20)});
  A.item('bunny',{id:m(h,.3,1.9)?'b.cocoa2':m(f,.8,2.6)?'b.cocoa2':m(f,2.6,4.8)?'b.plain.joy':0,dy:-hopA(f,2.8,4.6,3,30)});
  A.item('mom',{id:m(mm,.3,1.9)?'m.stand':m(f,.6,4.8)?alt(f,1.2,'m.cocoa','m.stand'):0,sy:m(mm,.3,1.9)?1+Math.sin(mm*8)*.015:1});
  A.item('toy',{id:m(t,.2,2)?alt(t,2,'toy.b','toy'):m(f,1,4)?alt(f,1.6,'toy.b','toy'):0});
  if(f>=1.6)hearts(A,980,700,f,1.6,4.4);
  word(A,'一滴都沒漏！',1000,260,hump(2.4,2.7,5,5.6,f),60,...red);}},
// 12 晚安，工程車
{bg:'bg.12',FT:7,sk:BUG(668,1010),endAt:4.6,
 st:{dozer:{img:'dz.a',x:750,y:948,s:.5,ts:1.2,T:2.4,go:()=>{lst([.3,.9],'gulu',3);}},
  digger:{img:'ex.a',x:894,y:990,s:.48,ts:1.2,T:2.4,go:()=>{lst([.3,1.2],'creak');}},
  mixer:{img:'mx.a',x:1240,y:946,s:.5,ts:1.2,T:2.4,go:()=>{lst([.3,.8,1.3],'gulu',2);}},
  bunny:{img:'b.hose.l',x:1098,y:984,s:.56,ts:1.1,T:2.4,go:()=>{later_(.3,'water');}}},
 fgo:()=>{lst([.3,1.5],'water');lst([3.2,3.7,4.2],'gulu',2);later_(4.8,'owl');later_(5.4,'note',523);later_(5.8,'note',440);later_(6.2,'note',330);},
 draw(A){const d=A.e('dozer'),x=A.e('digger'),mx=A.e('mixer'),h=A.e('bunny'),f=A.f,c=A.c;
  A.sc('moon','moon',850,200,.8,{hop:16,fx:['bell']});A.hit('star',1180,150,120,90,'tweet','星星眨眨眼。');A.hit('lamp',965,556,70,56,'dong','車庫的燈亮晶晶。');A.seek();
  const sk=A.wob('star');if(sk)sparks(A,1240,200,A.t%3,0,3,60);const lk=A.wob('lamp');if(lk)oval_(c,1000,584,44,44,'#ffe36a',Math.min(1,Math.abs(lk)*2)*.6);
  const go=f>=0?ss(3.2,4.6,f):0,wash=f>0&&f<3;
  A.item('dozer',{id:m(d,.2,1.8)?alt(d,4,'dz.up','dz.b'):m(f,3.2,4.6)?alt(f,6,'dz.a','dz.b'):0,dx:go*6+run(d,.2,.8,1.4,2)*20,dy:-go*56,k:1-go*.12});
  A.item('mixer',{id:m(mx,.2,2.2)?cyc(mx,8,['mx.a','mx.b','mx.c']):m(f,3.2,4.6)?cyc(f,8,['mx.a','mx.b','mx.c']):0,dx:-go*4,dy:-go*54,k:1-go*.12});
  A.item('digger',{id:m(x,.2,.9)?'ex.lift':m(x,.9,1.6)?'ex.dump':m(x,1.6,2)?'ex.lift':m(f,3.2,4.6)?'ex.a2':0,dx:go*50,dy:-go*106,k:1-go*.16});
  A.item('bunny',{id:m(h,.2,2.1)?alt(h,3,'b.hose.l2','b.hose.l'):m(f,0,3)?alt(f,3,'b.hose.l2','b.hose.l'):f>=3?'b.wave':0});
  const spray=(t,a,b)=>{if(!m(t,a,b)||!A.on('bunny'))return;for(let i=0;i<16;i++){const k=(t*1.6+i/16)%1;A.put('drop',lerp(1042,840,k)+(i%3)*8,940-Math.sin(k*Math.PI)*110+(i%4)*9,.9,70);}};
  spray(h,.3,2.1);spray(f,.2,3);
  if(wash)for(let i=0;i<22;i++){const k=(f*.7+i/22)%1;fade(A,hump(0,.4,2.4,3,f)*(1-k*.6),()=>A.put('bubble',690+(i*131)%600,970-k*170-(i%3)*12,.6+(i%4)*.2));}
  if(f>=2.8&&f<3.6)[[790,860],[1000,880],[1240,860]].forEach(([a,b])=>sparks(A,a,b,f,2.8,3.6,60));
  if(f>=4.8)[0,1,2].forEach(i=>{const k=((A.t*.35+i/3)%1);fade(A,Math.sin(k*Math.PI),()=>word(A,'Z',810+i*200+k*30,640-k*80,1,30+k*20,'#fff4c0','#344e84'));});
  word(A,'晚安！',1000,300,hump(5.2,5.6,30,31,f),66,...blue);}}
]});}

START();
