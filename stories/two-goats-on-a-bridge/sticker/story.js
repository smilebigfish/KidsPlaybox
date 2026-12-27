// 《兩隻山羊過橋》的動作
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('note',x+(i-1)*36+Math.sin(k*6+i)*12,y-k*90,.8));}};
const confetti=(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();};
const later_=(t,n,...a)=>later(t,()=>play(n,...a)),lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
// 咩咩叫
FX.baa=(t,f=520)=>{for(let i=0;i<5;i++)tone(f+(i%2)*40,t+i*.07,.08,.14,'sawtooth',f*.94+(i%2)*40,.012);};
const baa=(t,f)=>later_(t,'baa',f),WB=600,KB=430;
const red=['#fffaf0','#c8502e'],gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a6a98'],dark=['#fffaf0','#4a3f55'];
const oval_=(c,x,y,a,b,col,op=1)=>{if(a<=0||b<=0)return;c.save();c.globalAlpha*=op;c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill();c.restore();};
const ripple=(A,x,y,r=60,col='#e8f8ff')=>{const c=A.c,k=(A.t*.5+x*.013)%1;c.save();c.strokeStyle=col;c.lineWidth=4;c.globalAlpha*=1-k;c.beginPath();c.ellipse(x,y,r*(.6+k*.6),12*(.6+k*.6),0,0,7);c.stroke();c.restore();};
const cloud=(A,n,x,y,s=.8)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*8,y,s,{hop:20,fx:['puff']});
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const bfly=(A,n,x,y,s=.6)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*14,y+Math.sin(A.t*1.9+x)*10,s,{id2:'bfly.b',hop:50,fx:['note']});
const flw=(A,n,x,y,s=.8)=>A.sc(n,'flower',x,y,s,{id2:'flower.b',swing:14,fx:['blip']});
const sun=(A,n,x,y,s=.45)=>{const k=(now-(fix[n]??-9))/1.4;A.put('sunray',x,y,s,k<1?ss(0,1,k)*360:0);A.put('sunface'+(k<1?'.b':''),x,y,s);A.hit(n,x-120*s,y-120*s,240*s,240*s,'bell','太陽公公笑咪咪。');};
const BUG=(x,y,s=.62)=>({img:'snail',hap:'snail.w',x,y,s});
// 走路：兩張腳步圖輪流
const gait=(p,t,sp=5)=>alt(t,sp,p+'.walk',p+'.walk2');
// 畫面上的橋
const bridge=(A,dy=0)=>A.put('log',1000,798+dy,1);
BOOK({side:'#4a86a0',tray:'#3f88b4',pages:[
// 1 小白想吃蘋果
{bg:'bg.1',FT:6.2,sk:BUG(650,1004),
 st:{white:{img:'w.stand',x:740,y:952,s:.7,T:2.4,go:()=>{baa(.3,WB);later_(1.4,'yum');}},
  tree:{img:'tree',x:1262,y:830,s:.72,T:2.6,go:()=>{lst([.2,.6,1],'puff');later_(1.85,'wood',180);}},
  bfly:{img:'bfly',x:884,y:478,s:.9,ts:1.4,T:2.6,go:()=>{lst([.3,1.3],'note',880);}},
  frog:{img:'frog',x:1018,y:962,s:.7,ts:1.3,T:2.2,go:()=>{later_(.2,'hop');later_(1.1,'dip');later_(1.4,'gulu',2);}}},
 fgo:()=>{lst([.4,1,1.6],'hop');baa(.4,WB);baa(2.6,WB);lst([1.2,3.2],'puff');later_(5,'win');},
 draw(A){const w=A.e('white'),t=A.e('tree'),b=A.e('bfly'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',1150,150,.7);cloud(A,'c2',740,190,.55);bird(A,'b1',960,250,.55);flw(A,'fl',1340,1002,.75);A.seek();
  A.put('pad',1018,968,.8);ripple(A,1018,985,80);
  const sh=m(t,.2,1.4)||m(f,1,4.4);A.item('tree',{id:sh?alt(A.on('tree')&&m(t,.2,1.4)?t:f,7,'tree.l','tree.r'):0});
  if(m(t,.8,2.5)){const k=ss(1.2,1.85,t);A.put('apple',1196-k*14,682+k*k*140-hopA(t,1.85,2.2,1,22),ss(.8,1.2,t)*(1-ss(2.15,2.5,t)),k*200);}
  A.item('white',{id:m(w,.2,1.2)?'w.jump':m(w,1.2,2.2)?alt(w,3,'w.lick','w.stand'):m(f,.2,1.8)?'w.up':m(f,1.8,4.6)?'w.jump':f>=4.6?'w.blink':0,dy:-hopA(w,.2,1.2,1,60)-hopA(f,1.8,4.6,3,56)});
  A.item('frog',{id:m(g,.2,1.2)?'frog.jump':m(g,1.3,2)?'frog.puff':0,dy:-hopA(g,.2,1.2,1,110)});
  A.item('bfly',{id:alt(A.t,4,'bfly','bfly.b'),dx:m(b,.2,2.4)?Math.sin((b-.2)/2.2*Math.PI*2)*80:0,dy:m(b,.2,2.4)?(Math.cos((b-.2)/2.2*Math.PI*2)-1)*40:Math.sin(A.t*2)*6});
  sparks(A,1262,640,f,1.4,4.6,120);word(A,'我要過去吃蘋果！',930,330,hump(2,2.4,5.2,5.8,f),52,...red);}},
// 2 小黑想聞花香
{bg:'bg.2',FT:6.2,sk:BUG(1345,1004),
 st:{black:{img:'k.stand',x:1262,y:956,s:.7,T:2.4,go:()=>{baa(1.3,KB);}},
  bush:{img:'bush',x:746,y:848,s:.82,T:2.2,go:()=>{lst([.2,.7],'puff');later_(1,'bell');}},
  bee:{img:'bee',x:902,y:582,s:.85,ts:1.45,T:2.6,go:()=>{lst([.2,.5,.8,1.1,1.4],'blip');}},
  bird:{img:'bird',x:1312,y:548,s:.72,ts:1.3,T:2.4,go:()=>{lst([.3,1.2],'tweet');}}},
 fgo:()=>{lst([.3,1],'blip');later_(1.6,'hop');later_(2.2,'hop');baa(1.6,KB);baa(3.2,KB);later_(5,'win');},
 draw(A){const k=A.e('black'),u=A.e('bush'),e=A.e('bee'),r=A.e('bird'),f=A.f,c=A.c;
  cloud(A,'c1',760,200,.65);cloud(A,'c2',1140,160,.55);sun(A,'sun',960,190,.5);
  A.put('spark',1300,560,0);A.hit('mill',1088,500,124,190,'creak','風車轉呀轉。');A.seek();
  const mk=A.wob('mill');if(mk)sparks(A,1150,540,A.t%3,0,3,80);
  A.item('bush',{id:m(u,.2,1.6)||m(f,1.6,4)?alt(m(u,.2,1.6)?u:f,7,'bush.l','bush.r'):0});sparks(A,746,740,u,.4,2,100);sparks(A,746,740,f,1.6,4.4,100);
  A.item('black',{id:m(k,.2,1.3)?'k.sniff':m(k,1.3,2.2)?'k.lick':m(f,.3,1.6)?'k.sniff':m(f,1.6,4.4)?'k.jump':f>=4.4?'k.blink':0,dy:-hopA(k,1.3,2.2,1,26)-hopA(f,1.6,4.4,3,56)});
  A.item('bird',{id:m(r,.2,2.1)?alt(r,4,'bird.s','bird'):0,dy:-hopA(r,.2,1.4,2,20)});notes(A,1270,470,r,.3,2.3);
  const fk=m(e,.2,2.4)?(e-.2)/2.2:m(f,.6,3.4)?(f-.6)/2.8:0;A.item('bee',{id:alt(A.t,9,'bee','bee.b'),dx:fk?Math.sin(fk*Math.PI*2)*90:Math.sin(A.t*1.7)*8,dy:fk?(Math.cos(fk*Math.PI*2)-1)*55:Math.sin(A.t*3)*7});
  hearts(A,1180,760,f,2,4.8);word(A,'我要過去看花花！',1060,330,hump(2,2.4,5.2,5.8,f),52,...dark);}},
// 3 一座獨木橋
{bg:'bg.3',FT:6,sk:BUG(652,1004),
 st:{log:{img:'log.s',x:1000,y:798,s:1,ts:1,T:2.4,go:()=>{later_(.2,'wood',150);later_(.5,'wood',130);}},
  fish:{img:'fish',x:846,y:948,s:.9,ts:1.4,T:2.2,go:()=>{later_(.2,'dip');later_(1.2,'water');}},
  duck:{img:'duck',x:1168,y:968,s:.72,ts:1.2,T:2.4,go:()=>{later_(.3,'quack');later_(1.4,'quack');}},
  frog:{img:'frog',x:1006,y:978,s:.66,ts:1.3,T:2.2,go:()=>{later_(.3,'gulu',2);later_(1.2,'gulu',2);}}},
 fgo:()=>{later_(.4,'dip');later_(1.6,'water');later_(2.4,'quack');later_(3.6,'dip');later_(5,'win');},
 draw(A){const l=A.e('log'),h=A.e('fish'),d=A.e('duck'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',760,160,.7);cloud(A,'c2',1240,130,.6);bfly(A,'bf',760,560,.6);flw(A,'fl',1352,1000,.7);A.hit('falls',950,600,100,150,'water','瀑布嘩啦啦。');A.seek();
  if(A.wob('falls'))drops(A,1000,760,A.t%2,0,2,8,110,120,1.4);
  A.put('pad',1006,984,.75);ripple(A,1168,972,80);ripple(A,846,975,60);
  A.item('log',{dy:-hopA(l,.2,1,2,16)-hopA(f,.3,1.1,2,12)});
  if(m(l,.4,2.4))[[742,760],[1258,760]].forEach(([x,y],i)=>{const k=ss(.4,2.1,l);A.put('leaf',x+Math.sin(k*9+i*2)*26,y+k*190,ss(.4,.6,l)*(1-ss(2.1,2.4,l))*1.2,Math.sin(k*8)*50);});
  const jf=m(h,.2,1.4)?(h-.2)/1.2:m(f,.4,1.6)?(f-.4)/1.2:m(f,3.6,4.8)?(f-3.6)/1.2:0;
  A.item('fish',{id:jf?'fish.b':0,dy:-Math.sin(jf*Math.PI)*170,r:jf?lerp(-50,50,jf):0});drops(A,846,955,h,.9,1.9,6,70,60,1.2);drops(A,846,955,f,1.3,2.3,6,70,60,1.2);
  A.item('frog',{id:m(g,.2,2)?alt(g,2.5,'frog.puff','frog'):m(f,2,4.6)?'frog.wave':0});
  A.item('duck',{id:m(d,.2,2.2)?alt(d,4,'duck.b','duck.q'):m(f,2,4.4)?alt(f,3,'duck.s','duck'):0,dx:m(f,2,4.6)?-Math.sin((f-2)/2.6*Math.PI)*70:0,dy:-hopA(d,.2,1.4,2,18)});
  word(A,'一次只能走一個喔！',1000,330,hump(2,2.4,5,5.6,f),52,...blue);}},
// 4 兩邊一起上橋
{bg:'bg.4',FT:6,sk:BUG(652,1004),
 st:{white:{img:'w.stand',x:800,y:806,s:.68,T:2.2,go:()=>{lst([.3,.7,1.1,1.5],'wood',320);baa(1.8,WB);}},
  black:{img:'k.stand',x:1200,y:806,s:.68,T:2.2,go:()=>{lst([.3,.7,1.1,1.5],'wood',260);baa(1.8,KB);}},
  squirrel:{img:'squirrel',x:1310,y:548,s:.74,ts:1.25,T:2.2,go:()=>{later_(.3,'squeak');later_(1.1,'squeak');}},
  turtle:{img:'turtle',x:1000,y:976,s:.78,ts:1.25,T:2.6,go:()=>{later_(.3,'dip');later_(1.6,'blip');}}},
 fgo:()=>{lst([.5,.9,1.3,1.7,2.1,2.5],'wood',300);baa(3,WB);baa(3.5,KB);later_(5,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),q=A.e('squirrel'),u=A.e('turtle'),f=A.f;
  cloud(A,'c1',740,150,.65);cloud(A,'c2',1270,190,.55);bird(A,'b1',1010,230,.55);bfly(A,'bf',880,440,.55);A.seek();
  bridge(A);A.put('rockw',1000,992,1);ripple(A,1000,1000,120);
  const go=f>=0?ss(.4,2.8,f):0,walk=m(f,.4,2.8);
  A.item('white',{id:m(w,.2,1.7)?alt(w,5,'w.walk','w.stand'):walk?gait('w',f):m(f,2.8,4.6)?'w.mad':0,dx:go*90,dy:-hopA(w,.2,1.7,4,10)-hopA(f,.4,2.8,6,8)});
  A.item('black',{id:m(k,.2,1.7)?alt(k,5,'k.walk','k.stand'):walk?gait('k',f):m(f,2.8,4.6)?'k.mad':0,dx:-go*90,dy:-hopA(k,.2,1.7,4,10)-hopA(f,.4,2.8,6,8)});
  A.item('squirrel',{id:m(q,.2,1.9)?alt(q,3,'squirrel.b','squirrel'):m(f,1,4)?alt(f,2,'squirrel.b','squirrel'):0,dy:-hopA(q,.2,1,1,26)});
  A.item('turtle',{id:m(u,.2,1.3)?'turtle.in':m(u,1.3,2.4)?'turtle.up':m(f,3,4.6)?'turtle.up':0});
  word(A,'叩叩叩',1000,340,hump(.6,.9,2.4,2.8,f),60,...gold);word(A,'咦？',1000,340,hump(3.2,3.5,5,5.6,f),60,...red);}},
// 5 橋中間碰面了
{bg:'bg.5',FT:6.6,sk:BUG(1348,1004),
 st:{white:{img:'w.stand',x:890,y:806,s:.68,T:2.4,go:()=>{baa(.3,WB);later_(1,'hey',520);}},
  black:{img:'k.stand',x:1110,y:806,s:.68,T:2.4,go:()=>{baa(.3,KB);later_(1,'hey',320);}},
  frog:{img:'frog',x:800,y:964,s:.7,ts:1.3,T:2.2,go:()=>{later_(.2,'hop');later_(1.1,'dip');}},
  bird:{img:'bird',x:768,y:510,s:.72,ts:1.3,T:2.2,go:()=>{lst([.3,1],'tweet');}}},
 fgo:()=>{lst([.4,1.2,2,2.8,3.6,4.4],'wood',180);later_(.4,'hey',520);later_(1.2,'hey',320);later_(2,'hey',540);later_(2.8,'hey',340);later_(5,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),g=A.e('frog'),r=A.e('bird'),f=A.f;
  cloud(A,'c1',1250,150,.65);cloud(A,'c2',800,180,.5);sun(A,'sun',1150,270,.42);A.hit('pine',632,556,90,120,'puff','松樹搖一搖。');A.seek();
  if(A.wob('pine'))sparks(A,640,600,A.t%3,0,3,70);
  bridge(A);A.put('pad',800,970,.8);ripple(A,800,988,80);
  const ws=m(f,.4,1.2)||m(f,2,2.8)||m(f,3.6,4.4),ks=m(f,1.2,2)||m(f,2.8,3.6)||m(f,4.4,5.2);
  A.item('white',{id:m(w,.2,2.1)?'w.proud':ws?'w.stomp':f>=.4&&f<5.4?'w.mad':0,dy:-hopA(w,.2,.9,1,16)});
  A.item('black',{id:m(k,.2,2.1)?'k.proud':ks?'k.stomp':f>=.4&&f<5.4?'k.mad':0,dy:-hopA(k,.2,.9,1,16)});
  A.item('frog',{id:m(g,.2,1.2)?'frog.jump':m(g,1.2,2)?'frog.puff':m(f,1,5)?alt(f,2,'frog','frog.puff'):0,dy:-hopA(g,.2,1.2,1,90)});
  A.item('bird',{id:m(r,.2,1.9)||m(f,2,5)?alt(A.t,7,'bird.f','bird.s'):0,dy:-hopA(r,.2,1.6,2,24)});
  if(ws)word(A,'我先！',860,470,1,54,...red);if(ks)word(A,'我先！',1140,470,1,54,...dark);}},
// 6 誰也不讓誰
{bg:'bg.6',FT:6.6,sk:BUG(652,1004),
 st:{white:{img:'w.push',x:868,y:806,s:.68,T:2.2,go:()=>{baa(.3,WB);lst([.4,1.2],'heave');}},
  black:{img:'k.push',x:1132,y:806,s:.68,T:2.2,go:()=>{baa(.3,KB);lst([.4,1.2],'heave');}},
  duck:{img:'duck',x:862,y:976,s:.66,ts:1.25,T:2.2,go:()=>{lst([.2,.8,1.4],'quack');}},
  turtle:{img:'turtle',x:1136,y:980,s:.74,ts:1.25,T:2.4,go:()=>{later_(.3,'dip');later_(1.6,'blip');}}},
 fgo:()=>{lst([.4,1.4,2.4,3.4],'heave');lst([.6,2.6],'creak');lst([1.6,3.6],'creak');baa(.9,WB);baa(2.1,KB);later_(4.6,'hey',700);later_(5.4,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),d=A.e('duck'),u=A.e('turtle'),f=A.f;
  cloud(A,'c1',760,150,.6);cloud(A,'c2',1260,150,.6);bird(A,'b1',990,230,.55);bfly(A,'bf',1330,330,.55);A.seek();
  const sway=m(f,.4,4.6)?Math.sin((f-.4)*4.5)*26*hump(.4,.8,4.2,4.6,f):0;
  bridge(A,Math.abs(sway)*.12);ripple(A,862,982,70);A.put('rockw',1136,994,.9);ripple(A,1136,1000,100);
  const push=(e)=>m(e,.3,.9)||m(e,1.2,1.8);
  A.item('white',{id:push(w)?'w.push2':m(f,.4,4.6)?alt(f,3,'w.push','w.push2'):f>=4.6&&f<6.2?'w.scare':0,dx:(push(w)?14:0)+sway,dy:Math.abs(sway)*.12});
  A.item('black',{id:push(k)?'k.push2':m(f,.4,4.6)?alt(f,3,'k.push2','k.push'):f>=4.6&&f<6.2?'k.scare':0,dx:(push(k)?-14:0)+sway,dy:Math.abs(sway)*.12});
  if(A.on('white')&&A.on('black')&&(push(w)||push(k)||m(f,.4,4.6))){sparks(A,1000,640,f>=0?f:Math.max(w,k),f>=0?.4:.2,f>=0?4.6:2,44);}
  A.item('duck',{id:m(d,.2,2)?alt(d,4,'duck.b','duck.q'):m(f,.6,6)?alt(f,4,'duck.b','duck.q'):0,dy:-hopA(d,.2,1.4,2,20)});
  A.item('turtle',{id:m(u,.2,1.5)?'turtle.in':m(u,1.5,2.2)?'turtle.up':m(f,3,6)?'turtle.in':0});
  if(m(f,1,4.6)){A.lines(1262,800,.8,'#8a4a2a',-.5,.5);A.lines(738,800,.8,'#8a4a2a',2.6,3.7);}
  word(A,'我不讓！',850,450,hump(.6,.9,2,2.3,f),52,...red);word(A,'我也不讓！',1150,450,hump(1.8,2.1,3.4,3.8,f),52,...dark);word(A,'哎呀呀！',1000,330,hump(4.4,4.6,6,6.5,f),66,...gold);}},
// 7 撲通！
{bg:'bg.7',FT:6.6,sk:BUG(1345,1006),
 st:{white:{img:'w.water',x:852,y:930,s:.82,T:2.4,go:()=>{later_(.2,'dip');later_(.9,'water');}},
  black:{img:'k.water',x:1150,y:930,s:.82,T:2.4,go:()=>{later_(.2,'dip');later_(.9,'water');}},
  hat:{img:'hat',x:1000,y:966,s:.8,ts:1.3,T:2.4,go:()=>{later_(.2,'blip');later_(1.2,'blip');}},
  duck:{img:'duck',x:1294,y:842,s:.62,ts:1.3,T:2.2,go:()=>{lst([.3,1.2],'quack');}}},
 fgo:()=>{later_(.3,'dip');later_(.5,'water');later_(1.6,'dip');baa(2.4,WB);baa(2.8,KB);later_(3.4,'laugh');later_(5.4,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),h=A.e('hat'),d=A.e('duck'),f=A.f;
  cloud(A,'c1',760,160,.65);cloud(A,'c2',1240,170,.6);A.hit('falls',955,430,90,140,'water','瀑布嘩啦啦。');A.hit('pad',624,930,90,70,'dip','荷葉在水上晃。');A.seek();
  if(A.wob('falls'))drops(A,1000,600,A.t%2,0,2,8,110,120,1.4);
  A.put('pad',668,968+A.wob('pad')*10,.7);A.put('pad',1290,985,.6);ripple(A,852,940,150);ripple(A,1150,940,150);ripple(A,1294,850,60);
  const sp=(t,x)=>{if(m(t,0,1.2))A.put('splash',x,952,Math.sin(clamp(t/1.2)*Math.PI)*1.1);};
  const st=(e,p,f0)=>m(e,.2,.9)?p+'.water2':m(e,.9,2)?p+'.water3':m(f,0,2.2)?p+'.water2':f>=2.2?p+'.water3':0;
  A.item('white',{id:st(w,'w'),dy:hopA(w,.2,.9,1,26)+Math.sin(A.t*2)*3});drops(A,852,800,w,.5,1.8,8,150,130,1.5);
  A.item('black',{id:st(k,'k'),dy:hopA(k,.2,.9,1,26)+Math.sin(A.t*2+2)*3});drops(A,1150,800,k,.5,1.8,8,150,130,1.5);
  const sw=m(h,.2,2.2)?(h-.2)/2:0;A.item('hat',{r:sw?ss(0,1,sw)*360:Math.sin(A.t*1.6)*4,dx:Math.sin(sw*Math.PI*2)*30,dy:-Math.sin(sw*Math.PI)*60});
  A.item('duck',{id:m(d,.2,2)?alt(d,4,'duck.b','duck.q'):m(f,2.4,5)?alt(f,3,'duck.b','duck'):0,dy:-hopA(d,.2,1.2,2,16)});A.put('wave',1294,846,.42);
  sp(f-.3,852);sp(f-.5,1150);
  const jf=m(f,1.6,3)?(f-1.6)/1.4:0;if(jf)A.put('fish.b',lerp(720,1010,jf),960-Math.sin(jf*Math.PI)*420,.8,lerp(-55,55,jf));
  word(A,'撲通！',1000,300,hump(.3,.5,2,2.4,f),76,...blue);word(A,'沒有受傷，只是濕濕的！',1000,330,hump(2.8,3.2,5.6,6.2,f),46,...gold);}},
// 8 濕答答上岸
{bg:'bg.8',FT:6.8,sk:BUG(652,1004),
 st:{white:{img:'w.wet',x:802,y:948,s:.74,T:2.2,go:()=>{lst([.2,.5,.8,1.1],'water');}},
  black:{img:'k.wet',x:1198,y:948,s:.74,T:2.2,go:()=>{later_(.3,'puff');later_(.95,'hey',720);later_(1,'puff');}},
  sun:{img:'sunsticker',x:1000,y:330,s:.7,ts:1,T:2.6,go:()=>{lst([.3,1.3],'bell');}},
  turtle:{img:'turtle',x:998,y:990,s:.66,ts:1.35,T:2.4,go:()=>{lst([.4,1.4],'blip');}}},
 fgo:()=>{lst([.3,.6,.9],'water');later_(1.9,'hey',700);later_(2,'puff');later_(3,'laugh');baa(3.2,WB);baa(3.7,KB);later_(5.4,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),s=A.e('sun'),u=A.e('turtle'),f=A.f;
  cloud(A,'c1',700,170,.6);cloud(A,'c2',1300,180,.6);bird(A,'b1',800,330,.5);flw(A,'fl',1354,1002,.7);A.seek();
  const shake=(t,p)=>alt(t,7,p+'.shake1',p+'.shake2');
  A.item('white',{id:m(w,.2,1.6)?shake(w,'w'):m(f,.3,1.4)?shake(f,'w'):m(f,1.4,2)?'w.wet':m(f,2,2.7)?'w.sneeze':f>=2.7?'w.wetjoy':0,dx:wig(w,.2,1.6,8),dy:-hopA(f,3,5,3,26)});
  drops(A,802,760,w,.2,1.8,9,190,120,1.4);drops(A,802,760,f,.3,1.6,9,190,120,1.4);
  A.item('black',{id:m(k,.2,.9)?'k.wet':m(k,.9,1.8)?'k.sneeze':m(f,.3,1.4)?shake(f,'k'):m(f,1.4,2)?'k.wet':m(f,2,2.7)?'k.sneeze':f>=2.7?'k.wetjoy':0,dy:-hopA(k,.2,.9,1,14)-hopA(f,3,5,3,26)});
  drops(A,1198,760,f,.3,1.6,9,190,120,1.4);drops(A,1150,780,k,.95,1.8,5,90,60,1.2);
  word(A,'哈啾！',1160,520,hump(.95,1.1,1.8,2.2,k),50,...blue);
  if(A.on('sun')){const rk=m(s,.2,2.4)?ss(.2,2.4,s)*360:f>=0?ss(.3,3,f)*360:0;const son=A.q('sun'),pk=1-ss(0,.45,A.since('sun'));A.put('sunray',1000,330,.7*(1+Math.sin(clamp(A.since('sun')/.45)*Math.PI)*.12),rk);A.put(m(s,.2,2.2)||m(f,2.8,6.8)?'sunface.b':'sunface',1000,330,.7);}else A.item('sun');
  sparks(A,802,700,f,4,6.4,110);sparks(A,1198,700,f,4,6.4,110);
  A.item('turtle',{id:m(u,.2,2.1)?alt(u,2,'turtle.up','turtle'):m(f,3.4,6)?alt(f,2,'turtle.up','turtle'):0});
  word(A,'哈啾！哈啾！',1000,560,hump(2,2.2,2.8,3.1,f),50,...blue);word(A,'哈哈哈！',1000,560,hump(3.2,3.5,5.6,6.2,f),66,...red);}},
// 9 鴨子怎麼過橋
{bg:'bg.9',FT:7.6,sk:BUG(1352,1006),
 st:{white:{img:'w.sit',x:732,y:990,s:.62,ts:1.05,T:2.2,go:()=>{baa(.4,WB);}},
  black:{img:'k.sit',x:1268,y:990,s:.62,ts:1.05,T:2.2,go:()=>{baa(.4,KB);}},
  duck:{img:'duck',x:1052,y:804,s:.66,ts:1.25,T:2.2,go:()=>{lst([.3,1.1],'quack');}},
  ducklings:{img:'ducklings',x:884,y:804,s:.7,ts:1.1,T:2.4,go:()=>{lst([.3,.9,1.5],'squeak');}},
  frog:{img:'frog',x:1108,y:930,s:.66,ts:1.3,T:2.2,go:()=>{later_(.4,'gulu',2);}}},
 fgo:()=>{lst([.5,1.3,2.1,2.9,3.7],'quack');lst([1,2.4],'squeak');later_(4.6,'hop');later_(5.4,'hop');later_(6.4,'bell');later_(6.6,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),d=A.e('duck'),l=A.e('ducklings'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',1010,150,.65);cloud(A,'c2',730,200,.5);bfly(A,'bf',900,460,.55);sun(A,'sun',1200,200,.42);A.seek();
  bridge(A);A.put('pad',1108,936,.7);ripple(A,1108,948,80);
  const go=f>=0?ss(.5,4.4,f):0,wk=m(f,.5,4.4);
  A.item('duck',{id:m(d,.2,1.9)?alt(d,4,'duck.s','duck.q'):wk?alt(f,5,'duck.s','duck'):0,dx:go*196,r:wig(d,.2,1.9,9,13)+(wk?Math.sin(f*11)*5:0)});
  const who=t=>['ducklings.1','ducklings.2','ducklings.3'][Math.floor(t*3.6)%3];
  A.item('ducklings',{id:m(l,.2,2.2)?who(l-.2):wk?who(f):0,dx:go*200,dy:-hopA(l,.2,2.2,6,8)});
  A.item('white',{id:m(w,.2,1.9)?alt(w,1.6,'w.sit2','w.sit'):m(f,.5,4.4)?(f<2.4?'w.sit':'w.sit2'):f>=4.4?'w.sitjoy':0});
  A.item('black',{id:m(k,.2,1.9)?alt(k,1.6,'k.sit2','k.sit'):m(f,.5,4.4)?(f<2.4?'k.sit':'k.sit2'):f>=4.4?'k.sitjoy':0});
  const jf=f>=0?ss(4.5,6.2,f):0;A.item('frog',{id:m(g,.2,1.9)||m(f,1,4)?'frog.wave':jf>0&&jf<1?'frog.jump':0,dx:-jf*320,dy:-jf*128-Math.sin(jf*Math.PI)*260});
  word(A,'一個接一個',1000,330,hump(1.2,1.6,3.8,4.2,f),56,...gold);word(A,'原來可以輪流呀！',1000,330,hump(5,5.4,7,7.5,f),52,...red);}},
// 10 又在橋頭碰面
{bg:'bg.10',FT:7.4,sk:BUG(652,1006),
 st:{white:{img:'w.stand',x:822,y:806,s:.68,T:2.2,go:()=>{baa(1.2,WB);}},
  black:{img:'k.stand',x:1180,y:806,s:.68,T:2.2,go:()=>{baa(.6,KB);}},
  bird:{img:'bird',x:694,y:509,s:.72,ts:1.3,T:2.2,go:()=>{lst([.3,1],'tweet');}},
  squirrel:{img:'squirrel',x:1310,y:548,s:.74,ts:1.25,T:2.2,go:()=>{later_(.3,'squeak');}}},
 fgo:()=>{lst([.6,1,1.4],'wood',320);baa(2,WB);lst([2.6,3,3.4,3.8],'wood',260);baa(4.5,KB);later_(5,'bell');later_(6.2,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),r=A.e('bird'),q=A.e('squirrel'),f=A.f;
  cloud(A,'c1',800,170,.6);cloud(A,'c2',1060,210,.5);bfly(A,'bf',920,420,.5);A.hit('sunset',1160,318,110,110,'bell','太陽要下山了。');A.seek();
  if(A.wob('sunset'))sparks(A,1215,372,A.t%3,0,3,90);
  bridge(A);
  const b=f>=0?ss(.5,1.8,f):0,g=f>=0?ss(2.5,4.4,f):0;
  A.item('white',{id:m(w,.2,1)?'w.up':m(w,1,2)?'w.blink':m(f,.5,1.8)?gait('w',f,4):m(f,1.8,5)?'w.bow':f>=5?'w.blink':0,dx:-b*96,dy:-hopA(w,1,1.8,1,18)});
  A.item('black',{id:m(k,.2,1.4)?alt(k,4,'k.blink','k.stand'):m(f,2.5,4.4)?gait('k',f):m(f,4.4,6)?'k.blink':0,dx:-g*228,dy:-hopA(k,.2,1,1,14)-hopA(f,2.5,4.4,4,8)});
  A.item('bird',{id:m(r,.2,1.9)?alt(A.t,7,'bird.f','bird.s'):m(f,4.5,7)?'bird.s':0,dy:-hopA(r,.2,1.4,2,22)});notes(A,694,440,f,4.6,7);
  A.item('squirrel',{id:m(q,.2,1.9)||m(f,4.5,7)?alt(A.t,3,'squirrel.b','squirrel'):0,dy:-hopA(q,.2,1,1,26)});
  hearts(A,830,620,f,5,7.3);word(A,'你先請！',850,400,hump(1.9,2.2,3.8,4.2,f),58,...red);word(A,'謝謝你！',1100,400,hump(4.3,4.6,6.4,7,f),58,...dark);}},
// 11 換小白過橋
{bg:'bg.11',FT:7.2,sk:BUG(1348,1006),
 st:{black:{img:'kr.stand',x:740,y:806,s:.68,T:2.2,go:()=>{baa(.4,KB);}},
  white:{img:'w.walk',x:962,y:806,s:.68,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'wood',320);baa(1.8,WB);}},
  fish:{img:'fish',x:868,y:956,s:.85,ts:1.4,T:2.2,go:()=>{later_(.2,'dip');later_(1.2,'water');}},
  frog:{img:'frog',x:1140,y:970,s:.7,ts:1.3,T:2.2,go:()=>{later_(.2,'hop');later_(1.1,'dip');}}},
 fgo:()=>{lst([.5,.9,1.3,1.7,2.1,2.5,2.9],'wood',320);baa(3.8,WB);baa(4.8,KB);later_(2,'water');later_(5.4,'bell');later_(6,'win');},
 draw(A){const k=A.e('black'),w=A.e('white'),h=A.e('fish'),g=A.e('frog'),f=A.f;
  cloud(A,'c1',760,170,.6);cloud(A,'c2',1250,170,.55);A.hit('rainbow',900,330,200,100,'note','彩虹有好多顏色。');flw(A,'fl',650,1006,.7);A.seek();
  if(A.wob('rainbow'))sparks(A,1000,380,A.t%3,0,3,220);
  bridge(A);A.put('pad',1140,976,.8);ripple(A,1140,992,85);ripple(A,868,978,55);
  const go=f>=0?ss(.5,3.4,f):0;
  A.item('black',{id:m(k,.2,1.9)?alt(k,3,'kr.wave','kr.stand'):m(f,.4,3.6)?'kr.blink':m(f,4.6,6.4)?alt(f,3,'kr.wave','kr.stand'):0});
  A.item('white',{id:m(w,.2,1.8)?gait('w',w):m(f,.5,3.4)?gait('w',f):m(f,3.6,7)?'wl.blink':0,dx:go*292,dy:-hopA(w,.2,1.8,4,9)-hopA(f,.5,3.4,6,8)});
  const jf=m(h,.2,1.4)?(h-.2)/1.2:m(f,1.6,2.8)?(f-1.6)/1.2:0;A.item('fish',{id:jf?'fish.b':0,dy:-Math.sin(jf*Math.PI)*130,r:jf?lerp(-50,50,jf):0});drops(A,868,965,h,.9,1.9,6,70,60,1.2);
  A.item('frog',{id:m(g,.2,1.2)?'frog.jump':m(f,2.4,4)?'frog.jump':m(f,4,6)?'frog.wave':0,dy:-hopA(g,.2,1.2,1,90)-hopA(f,2.4,4,2,70)});
  word(A,'謝謝你！',1220,430,hump(3.6,3.9,5.2,5.6,f),56,...red);word(A,'不客氣！',800,430,hump(4.6,4.9,6.4,6.9,f),56,...dark);}},
// 12 一起分享
{bg:'bg.12',FT:7.4,sk:BUG(652,1006),
 st:{white:{img:'w.sit',x:742,y:990,s:.66,T:2.2,go:()=>{baa(.3,WB);later_(.5,'hop');}},
  black:{img:'k.sit',x:1262,y:990,s:.66,T:2.2,go:()=>{baa(.3,KB);later_(.5,'hop');}},
  basket:{img:'basket',x:930,y:992,s:.74,ts:1.2,T:2.2,go:()=>{lst([.3,.9],'pop');}},
  bouquet:{img:'bouquet',x:1096,y:992,s:.7,ts:1.25,T:2.2,go:()=>{later_(.3,'bell');}}},
 fgo:()=>{later_(.4,'pop');later_(1.4,'yum');later_(2,'bell');later_(3,'yum');baa(3.6,WB);baa(4,KB);later_(5,'laugh');later_(6.2,'win');},
 draw(A){const w=A.e('white'),k=A.e('black'),b=A.e('basket'),u=A.e('bouquet'),f=A.f;
  cloud(A,'c1',830,190,.55);cloud(A,'c2',1180,170,.5);A.hit('star',965,230,90,90,'tweet','星星眨眨眼。');
  const lx=[[840,440],[1160,440]];lx.forEach(([x,y],i)=>A.sc('lan'+i,'lantern',x,y,.75,{id2:'lantern.b',swing:12,fx:['dong']}));
  const sk=A.wob('star');A.put(sk?'star.b':'star',1010,275,.8,sk*40);A.seek();
  [0,1,2].forEach(i=>{if(!A.on('basket'))return;const e=m(b,.2,2)?b-.2-i*.18:0,h=e>0&&e<.9?Math.sin(e/.9*Math.PI)*120:0;A.put('apple',894+i*36,934-h,h?1.1:0);});
  A.item('basket',{dy:-hopA(b,.2,.8,1,12)});
  A.item('bouquet',{id:m(u,.2,1.9)||m(f,2,4.5)?alt(m(u,.2,1.9)?u:f,4,'bouquet.l','bouquet.r'):0});sparks(A,1096,890,u,.3,2,60);
  A.item('white',{id:m(w,.2,1.9)?'w.sitjoy':m(f,.6,2)?'w.sit2':m(f,2,7.4)?alt(f,2,'w.sitjoy','w.sit'):0,dy:-hopA(w,.2,1.4,2,26)-hopA(f,5,6.6,3,24)});
  A.item('black',{id:m(k,.2,1.9)?'k.sitjoy':m(f,2,7.4)?alt(f+.5,2,'k.sitjoy','k.sit'):0,dy:-hopA(k,.2,1.4,2,26)-hopA(f,5,6.6,3,24)});
  if(m(f,.4,1.5)){const q=ss(.4,1.5,f);A.put('apple',lerp(930,790,q),lerp(920,870,q)-Math.sin(q*Math.PI)*240,1.3*(1-ss(.9,1,q)),q*360);}
  if(m(f,1.6,2.7)){const q=ss(1.6,2.7,f);A.put('flower',lerp(1096,1210,q),lerp(900,860,q)-Math.sin(q*Math.PI)*220,.75*(1-ss(.9,1,q)),q*200);}
  hearts(A,1000,800,f,2.6,6);confetti(A,f,4.2,7.3);
  word(A,'分你吃！',820,560,hump(.6,.9,2,2.4,f),48,...red);word(A,'送你花！',1180,560,hump(1.9,2.2,3.4,3.8,f),48,...dark);word(A,'好朋友！',1000,330,hump(4.2,4.6,6.6,7.2,f),66,...gold);}}
]});}

START();
