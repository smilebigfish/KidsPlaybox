// 《熊和兩個朋友》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 humans.js、bear.js、things.js、bg.js
// 規矩：角色不轉手腳，換整張姿勢；演完回到演之前的樣子
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(Math.max(0,e)*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c8502e')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const drops=(A,x,y,t,a,b,n=7,sx=100,sy=130,sz=1.6)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.4+i/n)%1,g=(i/(n-1))*2-1;fade(A,(1-k*k)*hump(a,a+.1,b-.2,b,t),()=>A.put('drop',x+g*k*sx,y-Math.sin(k*Math.PI)*sy*(1-Math.abs(g)*.4),sz,g*60*k));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*50,y-k*150,.8+k*.4));}};
const dust=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*1.1+i/4)%1,g=i%2?1:-1;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put('dust',x+g*(30+k*110),y-k*30-(i>1?14:0),.6+k*.4));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+i*50-50+Math.sin(k*6)*14,y-k*130,.6,Math.sin(k*5)*14));}};
const confetti=(A,t,a,b)=>{if(!m(t,a,b)||thumb)return;const c=A.c,cols=['#d8382a','#ffd04a','#3a8ac4','#4a9a4a','#f2607a'];c.save();c.globalAlpha*=hump(a,a+.3,b-.6,b,t);for(let i=0;i<46;i++){const x=640+(i*173.3)%720+Math.sin(t*3+i)*14,y=200+((i*89+(t-a)*230)%640);c.save();c.translate(x,y);c.rotate(t*3+i);c.fillStyle=cols[i%5];c.fillRect(-9,-5,18,10);c.restore();}c.restore();};
const leaves=(A,t,a,b,col)=>{if(!m(t,a,b)||thumb)return;const c=A.c;c.save();c.fillStyle=col;c.globalAlpha*=hump(a,a+.3,b-.5,b,t);for(let i=0;i<12;i++){const k=((t-a)*.5+i*.137)%1,x=660+(i*131)%680+Math.sin(k*7+i)*24,y=200+k*520;c.save();c.translate(x,y);c.rotate(.7+Math.sin(k*6+i)*.6);c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(0,-12,13,0);c.quadraticCurveTo(0,12,-13,0);c.fill();c.fillRect(-19,-1.5,7,3);c.restore();}c.restore();};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const gold=['#4a2a24','#ffe39a'],blue=['#fffaf0','#2a7ab8'],red=['#fffaf0','#c8502e'],green=['#fffaf0','#4f7a52'];
const cloud=(A,n,x,y,s=.7)=>A.sc(n,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{hop:20,fx:['puff']});
const bfly=(A,n,x,y,s=.55)=>A.sc(n,'bfly',x+Math.sin(A.t*.8+x)*16,y+Math.sin(A.t*1.9+x)*12,s,{id2:'bfly.b',hop:50,fx:['note']});
const bird=(A,n,x,y,s=.55)=>A.sc(n,'bird',x,y,s,{id2:'bird.f',hop:34,fx:['tweet']});
const HH=(x,y=1006,s=.55)=>({img:'hh',hap:'hh.w',x,y,s});
const S=.64,BS=.72;
const Q=(x,o={})=>({x,y:996,s:S,T:2.4,...o});
// 掉在樹下的帽子（第 6 到 9 頁還躺著）
const lostCap=A=>A.put('cap',1322,992,.66,8);
const up5=f=>ss(.4,4.6,f)*130,go9=f=>ss(.5,5,f);
BOOK({side:'#8aa58a',tray:'#9cc8d8',pages:[
// 1 去野餐
{bg:'bg.1',FT:5.6,sk:HH(668),
 st:{qi:Q(892,{img:'q.stand',go:()=>{lst([.3,.9],'note',600);}}),
  bao:Q(1070,{img:'b.stand',go:()=>{lst([.3,.9],'note',520);}}),
  basket:{img:'basket',x:722,y:990,s:.66,ts:1.2,T:2.4,go:()=>{later_(.3,'wood',320);}},
  bird:{img:'bird',x:1298,y:910,s:.62,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.4,.9,1.4,1.9,2.4,2.9,3.4],'wood',300);[3.8,4.2,4.6].forEach((t,i)=>later_(t,'note',523+i*110));later_(5,'win');},
 draw(A){const q=A.e('qi'),b=A.e('bao'),k=A.e('basket'),r=A.e('bird'),f=A.f;
  cloud(A,'c1',880,160);cloud(A,'c2',1130,300,.55);bfly(A,'bf',850,520);A.seek();
  A.item('basket',{dy:-hopA(k,.2,1.4,2,36),r:wig(k,.2,1.6,5,9)});
  A.item('bird',{id:m(r,.2,2)||m(f,.3,5)?alt(Math.max(r,f),5,'bird.f','bird'):0,dy:-hopA(r,.2,1.6,3,30)});
  A.item('qi',{id:m(q,.2,2.1)?alt(q,3,'q.wave','q.wave2'):m(f,.3,3.8)?alt(f,3,'q.walkA','q.walkB'):m(f,3.8,5.6)?alt(f,3,'q.wave','q.wave2'):0,dy:-hopA(q,.2,1.4,2,30)-hopA(f,.3,3.8,7,16)});
  A.item('bao',{id:m(b,.2,2.1)?alt(b,3,'b.wave','b.wave2'):m(f,.3,3.8)?alt(f,3,'b.walkB','b.walkA'):m(f,3.8,5.6)?alt(f,3,'b.wave2','b.wave'):0,dy:-hopA(b,.2,1.4,2,30)-hopA(f,.3,3.8,7,16)});
  dust(A,980,992,f,.5,3.8);word(A,'出發囉！',980,480,hump(.5,.8,3.4,4,f),58,...gold);}},
// 2 說好不分開
{bg:'bg.2',FT:6,sk:HH(1352,1008,.5),
 st:{qi:Q(892,{img:'q.chest',go:()=>{lst([.3,.8,1.3],'wood',260);}}),
  bao:Q(1074,{img:'b.clap2',go:()=>{lst([.3,.7,1.1,1.5],'wood',420);}}),
  squirrel:{img:'squirrel',x:718,y:996,s:.66,ts:1.25,T:2.4,go:()=>{lst([.3,.9],'tweet');}},
  flower:{img:'flowers',x:1268,y:996,s:.82,ts:1.15,T:2.4,go:()=>{later_(.3,'note',659);}}},
 fgo:()=>{later_(.6,'blip');later_(1.4,'note',523);later_(2,'note',659);later_(2.6,'note',784);later_(5,'win');},
 draw(A){const q=A.e('qi'),b=A.e('bao'),s=A.e('squirrel'),w=A.e('flower'),f=A.f;
  cloud(A,'c1',960,190,.6);bird(A,'b1',960,360);A.seek();
  A.item('squirrel',{id:m(s,.2,2)||m(f,3,5)?alt(Math.max(s,f),4,'squirrel.w','squirrel'):0,dy:-hopA(s,.2,1.4,2,34)-hopA(f,3,4.4,3,26)});
  A.item('flower',{id:m(w,.2,2)||m(f,.6,4.6)?alt(Math.max(w,f),3,'flowers.w','flowers'):0,dy:-hopA(w,.2,1,1,10)});
  A.item('qi',{id:m(q,.2,2.1)?alt(q,2.4,'q.chest2','q.chest'):m(f,.5,4.6)?'q.reachR':m(f,4.6,5.8)?'q.joy':0,dx:m(f,.5,4.6)?5:0,dy:-hopA(f,1.4,4.4,6,8)-hopA(f,4.6,5.6,2,28)});
  A.item('bao',{id:m(b,.2,2.1)?alt(b,3.4,'b.clap','b.clap2'):m(f,.5,4.6)?'b.reachL':m(f,4.6,5.8)?'b.joy':0,dx:m(f,.5,4.6)?-5:0,dy:-hopA(b,.2,1.4,2,26)-hopA(f,1.4,4.4,6,8)-hopA(f,4.6,5.6,2,28)});
  hearts(A,984,720,f,1.2,4.8);word(A,'打勾勾！',984,500,hump(1,1.3,4,4.5,f),56,...red);}},
// 3 野餐時間
{bg:'bg.3',FT:6,sk:HH(672,1008,.5),
 st:{qi:Q(848,{img:'q.eat',y:990,go:()=>{lst([.5,1.3],'blip');}}),
  bao:Q(1148,{img:'b.eat',y:990,go:()=>{lst([.5,1.3],'blip');}}),
  basket:{img:'basket',x:998,y:982,s:.62,ts:1.2,T:2.4,go:()=>{later_(.3,'wood',320);}},
  bfly:{img:'bfly',x:1000,y:612,s:.7,ts:1.3,T:2.4,go:()=>{lst([.3,1],'note',520);}}},
 fgo:()=>{lst([.5,1.3,2.1,2.9],'blip');later_(3.4,'laugh');later_(5,'win');},
 draw(A){const q=A.e('qi'),b=A.e('bao'),k=A.e('basket'),y=A.e('bfly'),f=A.f;
  cloud(A,'c1',760,170);cloud(A,'c2',1100,310,.55);bird(A,'b1',900,330);A.seek();
  const chew=(e,n)=>e%.9<.45?n+'.eat2':n+'.eat';
  A.item('basket',{dy:-hopA(k,.2,1.4,2,30),r:wig(k,.2,1.6,5,9)});
  A.item('qi',{id:m(q,.2,2.1)?chew(q,'q'):m(f,.3,3.4)?chew(f,'q'):m(f,3.4,5.6)?'q.eat3':0});
  A.item('bao',{id:m(b,.2,2.1)?chew(b,'b'):m(f,.3,3.4)?chew(f+.45,'b'):m(f,3.4,5.6)?'b.eat3':0});
  A.item('bfly',{id:m(y,.2,2.1)||m(f,.3,4.6)?alt(Math.max(y,f),6,'bfly.b','bfly'):0,dx:(m(y,.2,2.2)?Math.sin((y-.2)*3.14)*90:0)+(m(f,.3,4.3)?Math.sin((f-.3)*1.57)*110:0),dy:(m(y,.2,2.2)?-Math.abs(Math.sin((y-.2)*3.14))*50:0)-(m(f,.3,4.3)?Math.abs(Math.sin((f-.3)*3.14))*60:0)});
  hearts(A,998,760,f,3.4,5.6);word(A,'好好吃！',998,470,hump(2,2.3,4.6,5.1,f),54,...gold);}},
// 4 沙沙沙
{bg:'bg.4',FT:6,sk:HH(1062,1008,.45),
 st:{peek:{img:'peek.a',x:774,y:996,s:.66,T:2.6,go:()=>{lst([.3,1.2],'hey',150);}},
  qi:Q(976,{img:'q.up',go:()=>{later_(.3,'hey',620);}}),
  bao:Q(1150,{img:'b.up',go:()=>{later_(.3,'hey',520);}}),
  bird:{img:'bird.w',x:1262,y:566,s:.66,ts:1.3,T:2.6,go:()=>{lst([.3,.8],'tweet');}}},
 fgo:()=>{lst([.3,.7,1.1],'wood',180);later_(1.6,'hey',140);later_(2.4,'hey',600);later_(4,'blip');later_(5.2,'note',392);},
 draw(A){const p=A.e('peek'),q=A.e('qi'),b=A.e('bao'),r=A.e('bird'),f=A.f;
  cloud(A,'c1',880,160);cloud(A,'c2',1120,330,.55);A.seek();
  A.item('peek',{id:m(p,.2,1.1)?'peek.b':m(p,1.1,2)?'peek.c':m(f,1.4,2.8)?'peek.b':m(f,2.8,4.2)?'peek.c':m(f,4.2,5.4)?'peek.b':0,r:wig(p,.2,2,2,18)+wig(f,.3,1.4,3,22)});
  A.item('qi',{id:m(q,.2,2.1)?alt(q,3,'q.up2','q.up'):m(f,1.6,5.6)?alt(f,2.4,'q.up2','q.up'):0,dy:-hopA(q,.2,.9,1,40)-hopA(f,1.6,2.4,1,44)});
  A.item('bao',{id:m(b,.2,2.1)?alt(b,3,'b.up2','b.up'):m(f,1.6,5.6)?alt(f,2.4,'b.up','b.up2'):0,dy:-hopA(b,.2,.9,1,40)-hopA(f,1.7,2.5,1,44)});
  A.item('bird',{id:m(r,.2,2.2)||m(f,.3,4.6)?alt(Math.max(r,f),6,'bird.f','bird.w'):0,dx:(m(r,.2,2.2)?-Math.sin((r-.2)*1.57)*60:0)-(m(f,.3,4.3)?Math.sin((f-.3)*.785)*200:0),dy:(m(r,.2,2.2)?-Math.abs(Math.sin((r-.2)*3.14))*70:0)-(m(f,.3,4.3)?Math.abs(Math.sin((f-.3)*1.57))*80:0)});
  leaves(A,f,.2,4.4,'#6f9a52');word(A,'沙沙沙…',800,620,hump(.3,.6,1.6,2,f),50,...green);word(A,'哇！是大熊！',1060,480,hump(2,2.3,4.4,5,f),50,...red);}},
// 5 阿奇爬上樹
{bg:'bg.5',FT:6,sk:HH(820,1008,.45),
 st:{climb:{img:'q.climbC',x:1226,y:872,s:S,T:2.4,after:()=>({y:872-130}),go:()=>{lst([.3,.8,1.3],'wood',380);}},
  bao:Q(925,{img:'b.call',go:()=>{later_(.3,'hey',520);}}),
  hat:{img:'cap',x:1080,y:992,s:.7,ts:1.3,T:2.4,go:()=>{later_(.3,'wood',300);}},
  squirrel:{img:'squirrel',x:708,y:996,s:.66,ts:1.25,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.5,1,1.5,2,2.5,3,3.5,4],'wood',420);later_(2,'hey',520);later_(5.2,'blip');},
 draw(A){const q=A.e('climb'),b=A.e('bao'),h=A.e('hat'),s=A.e('squirrel'),f=A.f;
  cloud(A,'c1',760,190,.6);bird(A,'b1',820,350);A.seek();
  const cl=e=>alt(e,2.6,'q.climbA','q.climbB');
  A.item('climb',{id:m(q,.2,2)?cl(q):m(f,.3,4.6)?cl(f):0,dy:-hopA(q,.2,2,4,20)-(f>0?up5(f):0)});
  A.item('bao',{id:m(b,.2,2.1)?alt(b,2.6,'b.call2','b.call'):m(f,1.4,5.4)?alt(f,2.2,'b.call2','b.call'):0,dy:-hopA(b,.2,1.4,2,20)-hopA(f,1.6,3,2,26)});
  A.item('hat',{dy:-hopA(h,.2,1.6,3,56),r:wig(h,.2,1.8,10,8)});
  A.item('squirrel',{id:m(s,.2,2)||m(f,.5,3)?alt(Math.max(s,f),4,'squirrel.w','squirrel'):0,dy:-hopA(s,.2,1.4,2,34)});
  word(A,'我先上去！',1010,470,hump(.8,1.1,3,3.4,f),50,...blue);word(A,'等等我呀！',850,610,hump(3.2,3.5,5.2,5.8,f),50,...red);}},
// 6 阿寶怎麼辦
{bg:'bg.6',FT:6,sk:HH(664,1008,.45),
 st:{sit:{img:'q.sit',x:1092,y:598,s:S,T:2.4,go:()=>{later_(.3,'blip');later_(1,'blip');}},
  bao:Q(1070,{img:'b.think',go:()=>{later_(.3,'note',440);later_(1.2,'note',660);}}),
  bear:{img:'bear.std',x:807,y:996,s:BS,T:2.6,after:()=>({x:819}),go:()=>{lst([.3,.8,1.3,1.8],'wood',170);}},
  squirrel:{img:'squirrel',x:1196,y:996,s:.6,ts:1.35,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.3,.8,1.3,1.8,2.3,2.8],'wood',150);later_(3.4,'note',660);later_(4.4,'dip');},
 draw(A){const q=A.e('sit'),b=A.e('bao'),p=A.e('bear'),s=A.e('squirrel'),f=A.f;
  cloud(A,'c1',760,190,.6);bird(A,'b1',800,340);A.seek();lostCap(A);
  const w=e=>alt(e,2.6,'bear.wa','bear.wb');
  A.item('sit',{id:m(q,.2,2.2)?alt(q,2,'q.sit2','q.sit'):m(f,.3,5.6)?alt(f,1.6,'q.sitwide','q.sit2'):0});
  A.item('squirrel',{id:m(s,.2,2)||m(f,.5,3)?alt(Math.max(s,f),4,'squirrel.w','squirrel'):0,dy:-hopA(s,.2,1.4,2,30)});
  A.item('bear',{id:m(p,.2,2.2)?w(p):m(f,.3,3)?w(f):m(f,3,4.6)?'bear.look':0,dx:(f>0?ss(.3,3,f)*12:0)});
  A.item('bao',{id:m(b,.2,1.4)?'b.think':m(b,1.4,2.15)?'b.idea':m(f,.3,2.6)?alt(f,2,'b.call','b.call2'):m(f,2.6,4.2)?'b.think':m(f,4.2,6)?'b.idea':0,dy:-hopA(b,1.4,2.2,1,30)-hopA(f,4.2,5,1,30)});
  word(A,'躺好不要動！',950,640,hump(4.3,4.6,5.6,6,f),48,...gold);}},
// 7 一動也不動
{bg:'bg.7',FT:6,sk:HH(1262,1008,.45),
 st:{lie:{img:'b.lie',x:912,y:996,s:S,T:2.6,go:()=>{later_(.4,'note',330);}},
  sit:{img:'q.sit',x:1092,y:598,s:S,T:2.4,go:()=>{later_(.3,'blip');}},
  bug:{img:'bug',x:1158,y:992,s:.62,ts:1.8,T:2.6,go:()=>{lst([.3,.9,1.5],'wood',520);}},
  frog:{img:'frog',x:704,y:996,s:.66,ts:1.25,T:2.4,go:()=>{lst([.3,1],'hey',200);}}},
 fgo:()=>{later_(1,'note',330);later_(2.6,'note',262);later_(4.4,'hey',200);later_(5.2,'note',523);},
 draw(A){const l=A.e('lie'),q=A.e('sit'),g=A.e('bug'),r=A.e('frog'),f=A.f;
  cloud(A,'c1',750,180,.6);bird(A,'b1',820,360);bfly(A,'bf',760,560,.5);A.seek();lostCap(A);
  A.item('sit',{id:m(q,.2,2.2)?alt(q,1.4,'q.sitwide','q.sit'):m(f,.3,5.6)?alt(f,.9,'q.sit','q.sitwide'):0});
  A.item('lie',{id:m(l,.2,2.4)?alt(l,1.3,'b.lie2','b.lie'):m(f,.3,5.6)?alt(f,.8,'b.lie2','b.lie'):0});
  A.item('bug',{id:m(g,.2,2.4)||m(f,.3,5)?alt(Math.max(g,f),6,'bug.w','bug'):0,dx:-Math.sin(Math.PI*clamp((g-.2)/2.2))*(g>0?70:0)-Math.sin(Math.PI*clamp((f-.3)/4.7))*(f>0?90:0)});
  A.item('frog',{id:m(r,.2,.8)||m(r,1,1.6)?'frog.p':m(f,4.2,4.8)?'frog.p':0,dy:-hopA(r,1.6,2.4,1,40)});
  leaves(A,f,.3,5.6,'#c8902a');word(A,'一動也不動…',900,780,hump(1,1.3,4.6,5.2,f),50,...green);}},
// 8 熊聞一聞
{bg:'bg.8',FT:6.6,sk:HH(668,1008,.45),
 st:{bear:{img:'bear.sniff',x:812,y:996,s:BS,T:2.6,go:()=>{lst([.3,.8,1.4],'puff');}},
  lie:{img:'b.lie',x:1114,y:996,s:S,T:2.6,go:()=>{later_(.4,'note',660);}},
  sit:{img:'q.hush',x:1092,y:598,s:S,T:2.4,go:()=>{later_(.3,'blip');}},
  bfly:{img:'bfly',x:1288,y:772,s:.66,ts:1.3,T:2.4,go:()=>{lst([.3,1],'note',520);}}},
 fgo:()=>{lst([.5,1.1,1.7,2.3],'puff');later_(3.4,'hey',150);lst([4.4,4.9],'puff');later_(5.8,'blip');},
 draw(A){const p=A.e('bear'),l=A.e('lie'),q=A.e('sit'),y=A.e('bfly'),f=A.f;
  cloud(A,'c1',750,210,.6);bird(A,'b1',800,370);A.seek();lostCap(A);
  const sn=e=>alt(e,3,'bear.sniff2','bear.sniff');
  A.item('sit',{id:m(q,.2,2.2)?alt(q,1.6,'q.hush2','q.hush'):m(f,.3,6)?alt(f,1.2,'q.hush2','q.hush'):0});
  A.item('lie',{id:m(l,.2,2.4)?'b.liehold':m(f,.3,6)?'b.liehold':0,r:wig(l,.4,1.6,.8,30)});
  A.item('bear',{id:m(p,.2,2.2)?sn(p):m(f,.3,3)?sn(f):m(f,3,4.2)?'bear.look':m(f,4.2,5.6)?sn(f):0});
  A.item('bfly',{id:m(y,.2,2.1)||m(f,.3,4.6)?alt(Math.max(y,f),6,'bfly.b','bfly'):0,dx:(m(y,.2,2.2)?-Math.sin((y-.2)*1.57)*30:0),dy:(m(y,.2,2.2)?-Math.abs(Math.sin((y-.2)*3.14))*90:0)-(m(f,.3,4.3)?Math.abs(Math.sin((f-.3)*1.57))*70:0)});
  word(A,'嗅嗅…',900,790,hump(.7,1,2.6,3,f),50,...gold);}},
// 9 熊走了
{bg:'bg.9',FT:6.4,sk:HH(668,1008,.45),
 st:{bear:{img:'bearL.std',x:846,y:996,s:BS,T:2.6,after:()=>({x:846-56,y:996-92,s:BS*.8}),go:()=>{lst([.3,.8,1.3,1.8],'wood',170);}},
  lie:{img:'b.lie',x:1162,y:996,s:S,T:2.6,go:()=>{later_(.4,'blip');}},
  sit:{img:'q.point',x:1092,y:598,s:S,T:2.4,go:()=>{later_(.3,'note',660);}},
  bird:{img:'bird',x:1308,y:492,s:.56,ts:1.4,T:2.4,go:()=>{lst([.3,.9],'tweet');}}},
 fgo:()=>{lst([.6,1.1,1.6,2.1,2.6,3.1,3.6,4.1,4.6],'wood',160);later_(5,'note',659);later_(5.6,'win');},
 draw(A){const p=A.e('bear'),l=A.e('lie'),q=A.e('sit'),r=A.e('bird'),f=A.f,g=f>0?go9(f):0;
  cloud(A,'c1',760,190,.6);cloud(A,'c2',840,360,.45);A.seek();lostCap(A);
  const w=e=>alt(e,2.6,'bearL.wa','bearL.wb');
  A.item('bear',{id:m(p,.2,2.4)?w(p):m(f,.5,5)?w(f):0,dx:-56*g,dy:-92*g-hopA(p,.2,2.4,4,7),k:1-.2*g});
  A.item('sit',{id:m(q,.2,2.2)?alt(q,2,'q.point2','q.point'):m(f,.3,5.6)?alt(f,1.6,'q.point2','q.point'):0});
  A.item('lie',{id:m(l,.2,2.4)?'b.lieopen':m(f,1.6,4)?'b.lieopen':m(f,4,6.4)?'b.liesmile':0});
  A.item('bird',{id:m(r,.2,2)||m(f,4,6)?alt(Math.max(r,f),5,'bird.f','bird'):0,dy:-hopA(r,.2,1.6,3,30)});
  word(A,'熊走遠了！',960,400,hump(4.2,4.5,5.8,6.3,f),50,...blue);}},
// 10 熊說什麼
{bg:'bg.10',FT:6,sk:HH(1012,1008,.45),
 st:{qi:Q(1126,{img:'q.earL',go:()=>{later_(.3,'note',587);later_(1,'note',740);}}),
  bao:Q(884,{img:'b.sit',y:992,go:()=>{lst([.3,.7,1.1],'wood',420);}}),
  hat:{img:'cap',x:1296,y:992,s:.68,ts:1.3,T:2.4,go:()=>{later_(.3,'wood',300);}},
  frog:{img:'frog',x:708,y:996,s:.66,ts:1.25,T:2.4,go:()=>{lst([.3,1],'hey',200);}}},
 fgo:()=>{later_(.4,'note',587);later_(1.4,'note',587);later_(2.4,'note',740);later_(3.6,'laugh');later_(5,'blip');},
 draw(A){const q=A.e('qi'),b=A.e('bao'),h=A.e('hat'),r=A.e('frog'),f=A.f;
  cloud(A,'c1',760,190,.6);bird(A,'b1',760,350);bfly(A,'bf',900,480,.5);A.seek();
  A.item('qi',{id:m(q,.2,2.2)?alt(q,2,'q.ear2L','q.earL'):m(f,.3,5.6)?alt(f,2,'q.ear2L','q.earL'):0,dx:-hopA(f,.6,3.6,3,18)});
  A.item('bao',{id:m(b,.2,2.2)?alt(b,3,'b.sit3','b.sit2'):m(f,.3,3.4)?alt(f,2.2,'b.sit3','b.sit2'):m(f,3.4,6)?'b.sit2':0});
  A.item('hat',{dy:-hopA(h,.2,1.6,3,56),r:wig(h,.2,1.8,10,8)});
  A.item('frog',{id:m(r,.2,.8)||m(r,1,1.6)||m(f,4,4.6)?'frog.p':0,dy:-hopA(r,1.6,2.4,1,40)});
  word(A,'說什麼呀？',1120,500,hump(.6,.9,2.6,3,f),50,...blue);word(A,'快告訴我嘛！',1110,500,hump(3.2,3.5,5.4,5.9,f),46,...blue);}},
// 11 阿寶的回答
{bg:'bg.11',FT:7,sk:HH(1010,1008,.45),
 st:{bao:Q(866,{img:'b.idea',go:()=>{later_(.3,'note',523);later_(1,'note',659);}}),
  qi:Q(1116,{img:'q.sorry',go:()=>{later_(.3,'dip');}}),
  bubble:{img:'bubble',x:966,y:650,s:1,T:2.4,go:()=>{lst([.3,.9],'puff');}},
  flower:{img:'flowers',x:1282,y:996,s:.8,ts:1.2,T:2.4,go:()=>{later_(.3,'note',659);}}},
 fgo:()=>{[.4,1.1,1.8,2.5,3.2].forEach((t,i)=>later_(t,'note',[523,587,523,659,523][i]));later_(4.4,'dip');later_(5.8,'blip');},
 draw(A){const b=A.e('bao'),q=A.e('qi'),u=A.e('bubble'),w=A.e('flower'),f=A.f;
  cloud(A,'c1',760,190,.6);cloud(A,'c2',1140,330,.5);bird(A,'b1',800,370);A.seek();
  A.item('bubble',{dy:-hopA(u,.2,2,3,24)-hopA(f,.4,3.6,4,16),k:1+.04*hump(.4,.8,3.4,3.8,f)});
  A.item('bao',{id:m(b,.2,2.2)?alt(b,2.4,'b.talk','b.idea'):m(f,.3,4)?alt(f,2.4,'b.talk','b.idea2'):m(f,4,6.6)?'b.idea':0});
  A.item('qi',{id:m(q,.2,2.2)?alt(q,1.2,'q.sorry2','q.sorry'):m(f,3.6,7)?'q.sorry2':0});
  A.item('flower',{id:m(w,.2,2)||m(f,.6,4.6)?alt(Math.max(w,f),3,'flowers.w','flowers'):0,dy:-hopA(w,.2,1,1,10)});
  word(A,'不可以丟下朋友',966,420,hump(1,1.3,4,4.5,f),48,...red);}},
// 12 對不起
{bg:'bg.12',FT:7,sk:HH(1352,1008,.5),
 st:{qi:Q(1100,{img:'q.give',go:()=>{later_(.4,'note',587);}}),
  bao:Q(906,{img:'b.stand',go:()=>{lst([.3,.7,1.1],'wood',420);}}),
  basket:{img:'basket',x:724,y:990,s:.66,ts:1.2,T:2.4,go:()=>{later_(.3,'wood',320);}},
  sun:{img:'sun',x:1228,y:318,s:.9,ts:1.1,T:2.6,go:()=>{lst([.3,1],'note',784);}}},
 fgo:()=>{later_(.4,'note',523);later_(1.6,'laugh');[2.4,2.8,3.2].forEach((t,i)=>later_(t,'note',523+i*131));later_(4.6,'win');},
 draw(A){const q=A.e('qi'),b=A.e('bao'),k=A.e('basket'),n=A.e('sun'),f=A.f;
  cloud(A,'c1',780,170,.6);bird(A,'b1',960,340);bfly(A,'bf',830,520,.5);A.seek();
  if(A.on('sun'))A.put('sunr',1228,318-(n>0?hopA(n,.2,2,2,20):0),.9,(n>0?ss(.2,2.4,n)*360:0)+(f>0?ss(.4,5,f)*360:0));
  A.item('sun',{dy:-hopA(n,.2,2,2,20)});
  A.item('basket',{dy:-hopA(k,.2,1.4,2,36),r:wig(k,.2,1.6,5,9)});
  A.item('qi',{id:m(q,.2,2.15)?'q.give2':m(f,.3,2.2)?'q.give2':m(f,2.2,3.4)?'q.hug':m(f,3.4,6.6)?alt(f,3,'q.walkA','q.walkB'):f>=6.6?'q.joy':0,dx:-(m(f,2,3.4)?ss(2,2.6,f)*30:m(f,3.4,6.6)?30*(1-ss(3.4,4,f)):0),dy:-hopA(f,3.6,6.4,6,14)});
  A.item('bao',{id:m(b,.2,2.2)?alt(b,3.4,'b.clap','b.clap2'):m(f,1.2,2.2)?alt(f,4,'b.clap','b.clap2'):m(f,2.2,3.4)?'b.got':m(f,3.4,6.6)?alt(f,3,'b.gotB','b.gotA'):f>=6.6?'b.got':0,dx:(m(f,2,3.4)?ss(2,2.6,f)*30:m(f,3.4,6.6)?30*(1-ss(3.4,4,f)):0),dy:-hopA(b,.2,1.4,2,26)-hopA(f,3.6,6.4,6,14)});
  hearts(A,1000,700,f,2.2,5.6);confetti(A,f,2.4,6.6);word(A,'對不起！',1090,500,hump(.4,.7,1.8,2.2,f),52,...blue);word(A,'好朋友！',990,470,hump(3.6,3.9,6,6.6,f),58,...red);}},
]});}

START();
