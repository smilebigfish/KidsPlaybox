// 《披著羊皮的狼》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 wolf.js、sheep.js、dog.js、shep.js、things.js、bg.js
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
const SN=(x,y=1008,s=.52)=>({img:'snail',hap:'snail.w',x,y,s});
const Q=(img,x,y,s,go,o={})=>({img,x,y,s,T:2.4,go,...o});
const mee=(f=520)=>()=>{lst([.3,.9],'hey',f);};
const baa=(t,f)=>later_(t,'hey',f);
BOOK({side:'#8aa58a',tray:'#8fbfd4',pages:[
// 1 山上的羊群
{bg:'bg.1',FT:5.6,sk:SN(930),
 st:{lamb:Q('lamb.std',1066,996,.95,mee(620)),mom:Q('mom.std',866,872,.86,mee(380)),shep:Q('lily.stand',1272,988,.52,()=>{lst([.3,.9],'note',600);}),dog:Q('dog.sit',748,996,.8,()=>{lst([.3,.8],'hey',230);})},
 fgo:()=>{baa(.5,560);baa(1.3,380);baa(2.1,620);later_(3,'yum');later_(5,'win');},
 draw(A){const l=A.e('lamb'),m_=A.e('mom'),s=A.e('shep'),g=A.e('dog'),f=A.f;
  cloud(A,'c1',880,170);cloud(A,'c2',1140,310,.55);bfly(A,'bf',850,520);A.seek();
  A.item('mom',{id:m(m_,.2,2.1)?alt(m_,2.2,'mom.nod','mom.eat'):m(f,.3,3.8)?alt(f,2,'mom.eat','mom.eat2'):m(f,3.8,5.6)?'mom.happy':0});
  A.item('shep',{id:m(s,.2,2.1)?alt(s,3,'lily.wave','lily.wave2'):m(f,.3,5.4)?alt(f,2,'lily.wave','lily.wave2'):0,dy:-hopA(s,.2,1.2,2,18)});
  A.item('dog',{id:m(g,.2,2.1)?alt(g,3.4,'dog.bark','dog.wag'):m(f,.3,5.4)?alt(f,3,'dog.wag','dog.sit'):0,dy:-hopA(g,.2,1.2,2,24)});
  A.item('lamb',{id:m(l,.2,2.1)?'lamb.happy':m(f,.3,3.4)?alt(f,2,'lamb.eat','lamb.eat2'):m(f,3.4,5.6)?'lamb.happy':0,dy:-hopA(l,.2,1.4,2,56)-hopA(f,3.4,5,3,44)});
  notes(A,1000,720,f,3.4,5.6);word(A,'早安！',1000,470,hump(3.4,3.7,5,5.5,f),58,...gold);}},
// 2 誰在偷看
{bg:'bg.2',FT:6,sk:SN(950),
 st:{peek:Q('peek.a',772,1000,.72,()=>{later_(.3,'wood',200);later_(1.2,'wood',240);},{T:2.6}),think:Q('think',884,652,.9,()=>{later_(.3,'tummy');}),
  dog:Q('dog.sitL',1178,996,.85,()=>{lst([.4,.9],'hey',230);}),bird:Q('bird',1296,890,.76,()=>{lst([.3,.8],'tweet');},{ts:1.2})},
 fgo:()=>{later_(.5,'tummy');later_(2,'hey',230);later_(2.5,'hey',230);later_(3.2,'dip');},
 draw(A){const p=A.e('peek'),t=A.e('think'),g=A.e('dog'),r=A.e('bird'),f=A.f;
  cloud(A,'c1',760,170,.6);cloud(A,'c2',1120,300,.5);bfly(A,'bf',1040,500,.5);A.seek();
  A.item('peek',{id:m(p,.2,1.1)?'peek.b':m(p,1.1,2)?'peek.c':m(f,.3,1.8)?'peek.c':m(f,2,5.2)?'peek.d':0,r:wig(p,.2,2,2,18)});
  A.item('think',{id:m(t,.2,2)||m(f,.3,1.8)?alt(Math.max(t,f),2.4,'think.b','think'):0,dy:-hopA(t,.2,2,3,26)-hopA(f,.3,1.8,2,18),k:1+.06*hump(.2,.6,1.6,2,t)});
  A.item('dog',{id:m(g,.2,2.1)?alt(g,3.4,'dog.barkL','dog.bark2L'):m(f,1.8,3.8)?alt(f,4,'dog.barkL','dog.bark2L'):m(f,3.8,6)?'dog.wagL':0,dy:-hopA(g,.2,1.2,2,30)-hopA(f,1.8,3,2,36)});
  A.item('bird',{id:m(r,.2,2)||m(f,1.8,4)?alt(Math.max(r,f),5,'bird.f','bird'):0,dy:-hopA(r,.2,1.6,3,34)});
  word(A,'咕嚕咕嚕',830,520,hump(.6,.9,1.7,2,f),46,...gold);word(A,'汪汪！',1120,740,hump(2,2.2,3.6,4,f),52,...red);}},
// 3 一件羊毛披風
{bg:'bg.3',FT:6,sk:SN(960),
 st:{wolf:Q('wolf.std',800,996,.62,()=>{lst([.3,.7,1.1,1.5],'wood',240);}),fleece:Q('fleece.hang',1102,884,.9,()=>{later_(.3,'blow');}),
  yarn:Q('yarn',1086,1000,.8,()=>{later_(.4,'pop');},{ts:1.2}),squirrel:Q('squirrel',1288,996,.9,()=>{lst([.3,.9],'tweet');},{ts:1.2})},
 fgo:()=>{later_(.4,'blow');later_(1.6,'note',660);later_(2.4,'note',880);later_(3,'bell');},
 draw(A){const w=A.e('wolf'),c_=A.e('fleece'),y=A.e('yarn'),s=A.e('squirrel'),f=A.f;
  cloud(A,'c1',760,190,.6);cloud(A,'c2',1140,290,.5);bfly(A,'bf',880,560,.5);A.seek();
  A.item('fleece',{id:m(c_,.2,2.1)||m(f,.3,2.2)?alt(Math.max(c_,f),3,'fleece.sw','fleece.sw2'):0});
  A.item('yarn',{id:m(y,.2,1.6)?'yarn.up':0,dy:-hopA(y,.2,1.6,2,20),r:wig(y,.2,1.8,4,9)});
  A.item('squirrel',{id:m(s,.2,2)||m(f,3,5)?alt(Math.max(s,f),4,'squirrel.w','squirrel'):0,dy:-hopA(s,.2,1.4,2,34)-hopA(f,3,4.4,3,26)});
  const walk=e=>alt(e,3.2,'wolf.walkA','wolf.walkB');
  A.item('wolf',{id:m(w,.2,2)?walk(w):m(f,.3,1.8)?walk(f):m(f,1.8,6)?'wolf.wow':0,dx:(m(w,.2,2)?Math.sin((w-.2)/1.8*3.14)*26:0)+(f>0?ss(.3,1.8,f)*24-ss(5.2,5.9,f)*24:0),dy:-hopA(f,2.4,3.6,2,34)});
  if(!thumb&&m(f,2,5.6))for(let i=0;i<4;i++)fade(A,hump(2,2.4,5,5.6,f)*(.5+.5*Math.sin(f*7+i*2)),()=>A.put('heart',990+i*72,650+(i%2)*40,.5));
  word(A,'有了！',860,620,hump(2.4,2.7,4.8,5.4,f),56,...gold);}},
// 4 照一照水面
{bg:'bg.4',FT:6,sk:SN(700,860),
 st:{fake:Q('fake.std',812,860,.68,()=>{baa(.3,330);baa(1.1,300);}),reflect:Q('reflect',910,934,.95,()=>{later_(.3,'water');}),
  frog:Q('frog',1114,892,.9,()=>{lst([.3,1],'hey',180);},{ts:1.1}),duck:Q('duck',1262,968,.82,()=>{later_(.3,'quack');})},
 fgo:()=>{baa(.6,330);later_(1.4,'water');baa(2.6,330);later_(3.6,'quack');later_(5,'win');},
 draw(A){const k=A.e('fake'),r=A.e('reflect'),g=A.e('frog'),d_=A.e('duck'),f=A.f;
  cloud(A,'c1',760,190,.6);cloud(A,'c2',1100,310,.5);bird(A,'b1',980,400);A.seek();
  A.item('reflect',{id:m(r,.2,2.1)||m(f,.3,5.2)?['reflect','reflect.b','reflect','reflect.c'][Math.floor(Math.max(r,f)*3)%4]:0});
  A.item('fake',{id:m(k,.2,2.1)?'fake.happy':m(f,.3,5.4)?alt(f,1.4,'fake.happy','fake.std'):0,r:wig(k,.2,2,4,9),dy:-hopA(f,2.4,3.6,2,24)});
  A.item('frog',{id:m(g,.2,2)||m(f,3,5)?alt(Math.max(g,f),3,'frog.p','frog'):0,dy:-hopA(g,.2,1.4,2,40)});
  A.item('duck',{id:m(d_,.2,2.2)||m(f,3.4,5.4)?alt(Math.max(d_,f),5,'duck.f','duck'):0,dx:m(d_,.2,2.2)?-Math.sin((d_-.2)/2*3.14)*46:0,dy:-hopA(d_,.2,2.2,3,14)-hopA(f,3.4,5.2,3,20)});
  drops(A,1262,940,d_,.3,2,6,80,70,1.2);word(A,'咩～',900,640,hump(.6,.9,2,2.5,f),56,...blue);word(A,'我是小羊！',930,620,hump(2.8,3.1,5,5.6,f),52,...green);}},
// 5 混進羊群
{bg:'bg.5',FT:6,sk:SN(910),
 st:{papa:Q('papa.std',752,992,.86,mee(260)),lamb:Q('lamb.look',930,858,.86,mee(640)),fake:Q('fake.std',1062,998,.62,()=>{lst([.3,.7,1.1,1.5],'wood',260);baa(1.6,330);}),mom:Q('mom.stdL',1250,868,.82,mee(400))},
 fgo:()=>{baa(.6,400);baa(1.4,260);baa(2.2,640);later_(3.4,'note',523);later_(3.9,'note',659);later_(5,'win');},
 draw(A){const p=A.e('papa'),l=A.e('lamb'),k=A.e('fake'),m_=A.e('mom'),f=A.f;
  cloud(A,'c1',870,150,.6);cloud(A,'c2',1150,300,.5);bird(A,'b1',900,380);A.seek();
  A.item('lamb',{id:m(l,.2,2.1)?alt(l,2,'lamb.look','lamb.wow'):m(f,.3,4)?alt(f,1.6,'lamb.look','lamb.std'):m(f,4,6)?'lamb.happy':0,dy:-hopA(l,.2,1.2,2,28)-hopA(f,4,5.4,3,30)});
  A.item('mom',{id:m(m_,.2,2.1)?alt(m_,2.2,'mom.nodL','mom.talkL'):m(f,.3,5.4)?alt(f,2,'mom.nodL','mom.happyL'):0,dy:-hopA(m_,.2,1.2,2,18)});
  A.item('papa',{id:m(p,.2,2.1)?alt(p,2,'papa.look','papa.talk'):m(f,.3,5.4)?alt(f,1.8,'papa.nod','papa.std'):0,r:wig(p,.2,1.4,2,12)});
  const walk=e=>alt(e,3.2,'fake.walkA','fake.walkB');
  A.item('fake',{id:m(k,.2,2)?walk(k):m(f,.3,2.2)?walk(f):m(f,2.2,5.4)?'fake.happy':0,dx:(m(k,.2,2)?-Math.sin((k-.2)/1.8*3.14)*34:0)-(f>0?ss(.3,2.2,f)*30-ss(4.8,5.8,f)*30:0)});
  word(A,'歡迎你！',1010,520,hump(2,2.3,4.4,5,f),54,...gold);}},
// 6 一起吃草
{bg:'bg.6',FT:6,sk:SN(916),
 st:{fake:Q('fake.eat',772,996,.66,()=>{later_(.3,'yum');later_(1.1,'blow');}),lamb:Q('lamb.eatL',1240,996,.95,()=>{later_(.3,'yum');}),
  grass:Q('grass',1042,1000,1,()=>{later_(.3,'wood',480);}),bfly:Q('bfly',1012,640,.85,()=>{lst([.3,1],'note',720);},{ts:1.2})},
 fgo:()=>{later_(.3,'yum');later_(1.8,'blow');later_(2.2,'blow');later_(3.4,'yum');later_(4.4,'laugh');},
 draw(A){const k=A.e('fake'),l=A.e('lamb'),g=A.e('grass'),y=A.e('bfly'),f=A.f;
  cloud(A,'c1',760,180,.6);cloud(A,'c2',1150,300,.5);bird(A,'b1',900,360);A.seek();
  A.item('grass',{id:m(g,.2,2)||m(f,.3,1.6)?alt(Math.max(g,f),4,'grass.w','grass'):0,r:wig(g,.2,1.6,3,10)});
  A.item('fake',{id:m(k,.2,.9)?'fake.eat2':m(k,.9,2.2)?alt(k,4,'fake.yuck','fake.yuck2'):m(f,.3,1.6)?'fake.eat2':m(f,1.6,5.6)?alt(f,2.6,'fake.yuck','fake.yuck2'):0,r:wig(k,.9,2.1,3,20)});
  A.item('lamb',{id:m(l,.2,2.1)?alt(l,3,'lamb.eat2L','lamb.eatL'):m(f,.3,3.6)?alt(f,2.6,'lamb.eat2L','lamb.eatL'):m(f,3.6,6)?'lamb.happyL':0,dy:-hopA(f,3.6,5,3,34)});
  A.item('bfly',{id:m(y,.2,2.1)||m(f,.3,5)?alt(Math.max(y,f),6,'bfly.b','bfly'):0,dx:(m(y,.2,2.2)?Math.sin((y-.2)*3.14)*90:0)-(m(f,.3,4.3)?Math.sin((f-.3)*1.57)*140:0),dy:(m(y,.2,2.2)?-Math.abs(Math.sin((y-.2)*3.14))*50:0)-(m(f,.3,4.3)?Math.abs(Math.sin((f-.3)*3.14))*50:0)});
  drops(A,900,870,k,.95,2,5,70,60,1);word(A,'呸呸呸！',850,640,hump(1.8,2.1,3.6,4,f),52,...red);word(A,'好好吃！',1200,720,hump(3.8,4.1,5.4,5.9,f),46,...green);}},
// 7 大家來唱歌
{bg:'bg.7',FT:6.4,sk:SN(872),
 st:{lamb:Q('lamb.std',752,996,.95,()=>{baa(.3,640);baa(1,640);}),papa:Q('papa.stdL',1256,988,.84,()=>{baa(.3,260);baa(1,280);}),
  fake:Q('fake.std',986,998,.62,()=>{later_(.3,'owl');}),bird:Q('bird',1108,566,.75,()=>{lst([.3,.8],'tweet');},{ts:1.2})},
 fgo:()=>{baa(.4,640);baa(1,260);baa(1.6,640);baa(2.2,260);later_(3,'owl');later_(3.4,'owl');later_(4.6,'dip');},
 draw(A){const l=A.e('lamb'),p=A.e('papa'),k=A.e('fake'),r=A.e('bird'),f=A.f;
  cloud(A,'c1',760,170,.6);cloud(A,'c2',960,330,.45);bfly(A,'bf',860,560,.5);A.seek();
  A.item('bird',{id:m(r,.2,2)||m(f,3.6,5.8)?alt(Math.max(r,f),5,'bird.f','bird'):0,dy:-hopA(r,.2,1.6,3,30)-hopA(f,3.4,4.6,2,30)});
  A.item('lamb',{id:m(l,.2,2.1)?alt(l,2.4,'lamb.sing','lamb.sing2'):m(f,.3,2.8)?alt(f,2.4,'lamb.sing','lamb.sing2'):m(f,4,6.4)?'lamb.wow':0,dy:-hopA(l,.2,1.6,3,20)-hopA(f,.3,2.8,4,20)});
  A.item('papa',{id:m(p,.2,2.1)?alt(p,2.4,'papa.singL','papa.sing2L'):m(f,.3,2.8)?alt(f,2.4,'papa.sing2L','papa.singL'):m(f,4,6.4)?'papa.wowL':0,dy:-hopA(p,.2,1.6,3,16)-hopA(f,.3,2.8,4,16)});
  A.item('fake',{id:m(k,.2,2.2)?alt(k,2,'fake.howl','fake.howl2'):m(f,2.8,4.6)?alt(f,2,'fake.howl','fake.howl2'):m(f,4.6,6.4)?'fake.oops':0});
  notes(A,780,740,f,.3,2.8);notes(A,1220,730,f,.5,2.8);notes(A,780,740,l,.3,2);notes(A,1220,730,p,.3,2);
  word(A,'咩～咩～',1000,480,hump(.6,.9,2.4,2.8,f),52,...blue);word(A,'嗷嗚～',1020,660,Math.max(hump(2.9,3.2,4.2,4.6,f),hump(.4,.6,1.7,2,k)),56,...red);word(A,'咦？',1180,640,hump(4.6,4.9,5.9,6.3,f),56,...gold);}},
// 8 風吹起來了
{bg:'bg.8',FT:6,sk:SN(690,862),endAt:0,
 st:{fake:Q('fake.stdL',974,992,.62,()=>{later_(.3,'blow');later_(.9,'blip');}),lamb:Q('lamb.pointL',1262,996,.9,mee(640)),
  wind:Q('wind',762,640,.95,()=>{later_(.3,'blow');}),dog:Q('dog.sniff',746,996,.75,()=>{lst([.3,.9],'wood',220);})},
 fgo:()=>{later_(.3,'blow');later_(1.2,'blow');later_(2.2,'pop');baa(3,640);later_(4,'hey',230);},
 draw(A){const k=A.e('fake'),l=A.e('lamb'),w=A.e('wind'),g=A.e('dog'),f=A.f;
  cloud(A,'c1',950,150,.6);cloud(A,'c2',1180,260,.5);bird(A,'b1',1000,370);A.seek();
  A.item('wind',{id:m(w,.2,2)||m(f,.3,2.6)?'wind.blow':0,dx:(m(w,.2,2)?Math.sin((w-.2)/1.8*3.14)*46:0)+(m(f,.3,2.6)?Math.sin((f-.3)/2.3*3.14)*56:0),dy:-hopA(w,.2,2,2,16)});
  A.item('dog',{id:m(g,.2,2.1)?alt(g,3,'dog.sniff2','dog.sniff'):m(f,2.6,5.6)?alt(f,3,'dog.sniff2','dog.sniff'):0});
  A.item('fake',{id:m(k,.2,2.2)?alt(k,3,'fake.tailL','fake.tail2L'):m(f,1.8,4)?alt(f,3,'fake.tailL','fake.tail2L'):m(f,4,6)?'fake.tail3L':f>=6?'fake.tailL':0,r:wig(k,.2,1.4,2,12)+wig(f,.3,1.8,2,12)});
  A.item('lamb',{id:m(l,.2,2.1)?alt(l,2.6,'lamb.point2L','lamb.pointL'):m(f,2.4,5.6)?alt(f,2.4,'lamb.point2L','lamb.pointL'):0,dy:-hopA(l,.2,1.2,2,30)-hopA(f,2.4,3.6,2,34)});
  leaves(A,f,.3,3.4,'#b9803a');A.lines(850,640,Math.max(hump(.3,.6,1.6,2,w),hump(.4,.8,2.2,2.6,f)));
  word(A,'呼呼～',960,520,hump(.4,.7,1.6,2,f),52,...blue);word(A,'大尾巴！',1110,700,hump(2.6,2.9,5,5.6,f),52,...red);}},
// 9 仔細看一看
{bg:'bg.9',FT:6.4,sk:SN(1146),
 st:{fake:Q('fake.ears',814,996,.62,()=>{later_(.3,'blip');}),dog:Q('dog.tilt',1040,998,.72,()=>{lst([.3,.8],'hey',230);}),
  lamb:Q('lamb.look',968,846,.8,mee(640)),shep:Q('lily.lookL',1256,988,.5,()=>{lst([.3,1],'note',660);})},
 fgo:()=>{later_(.8,'note',523);later_(2.2,'note',659);later_(3.6,'note',784);later_(5,'bell');},
 draw(A){const k=A.e('fake'),g=A.e('dog'),l=A.e('lamb'),s=A.e('shep'),f=A.f;
  cloud(A,'c1',870,170,.6);cloud(A,'c2',1130,310,.5);bfly(A,'bf',900,520,.5);A.seek();
  A.item('lamb',{id:m(l,.2,2.1)?alt(l,2,'lamb.point','lamb.point2'):m(f,3.4,6)?alt(f,2,'lamb.point','lamb.point2'):0,dy:-hopA(l,.2,1.2,2,22)});
  A.item('fake',{id:m(k,.2,2.1)?alt(k,3,'fake.ears2','fake.ears'):m(f,.3,5.8)?alt(f,1.4,'fake.ears','fake.ears2'):0,r:wig(k,.2,1.2,3,22)+wig(f,.5,1.3,2,22)});
  A.item('dog',{id:m(g,.2,2.1)?alt(g,3,'dog.tilt2','dog.tilt'):m(f,.3,5.6)?alt(f,1.8,'dog.tilt2','dog.bark'):0,dy:-hopA(g,.2,1.2,2,22)});
  A.item('shep',{id:m(s,.2,2.1)?alt(s,2,'lily.look2L','lily.lookL'):m(f,.3,3.4)?alt(f,1.2,'lily.look2L','lily.lookL'):m(f,3.4,6.4)?'lily.foundL':0,dy:-hopA(f,4.6,5.4,1,22)});
  word(A,'尖耳朵！',800,640,hump(.7,1,5.8,6.3,f),48,...gold);word(A,'大尾巴！',960,540,hump(2.1,2.4,5.8,6.3,f),48,...blue);word(A,'有爪子！',1130,640,hump(3.5,3.8,5.8,6.3,f),48,...red);}},
// 10 羊毛掉下來
{bg:'bg.10',FT:6,sk:SN(690,862),
 st:{wolf:Q('wolf.shy',1012,996,.64,()=>{later_(.3,'dip');}),fleece:Q('fleece.down',762,990,.78,()=>{later_(.3,'puff');}),
  mom:Q('mom.stdL',1248,868,.8,mee(380)),lamb:Q('lamb.peekL',1234,998,.85,mee(600))},
 fgo:()=>{later_(.4,'puff');baa(1.2,380);later_(2.6,'dip');later_(4,'note',392);},
 draw(A){const w=A.e('wolf'),c_=A.e('fleece'),m_=A.e('mom'),l=A.e('lamb'),f=A.f;
  cloud(A,'c1',780,180,.6);cloud(A,'c2',1100,300,.5);bird(A,'b1',920,380);A.seek();
  A.item('fleece',{id:m(c_,.2,.8)||m(c_,1.2,1.8)||m(f,.3,1)?'fleece.puff':0,sy:1+wig(c_,.2,1.8,.05,9)});
  A.item('mom',{id:m(m_,.2,2.1)?alt(m_,2.4,'mom.talkL','mom.stdL'):m(f,.3,3)?alt(f,2,'mom.talkL','mom.stdL'):0,dx:-hump(.2,.6,1.6,2.1,m_)*26});
  A.item('lamb',{id:m(l,.2,2.1)?alt(l,2,'lamb.wowL','lamb.peekL'):m(f,.3,3.4)?alt(f,1.4,'lamb.wowL','lamb.peekL'):m(f,3.4,6)?'lamb.lookL':0,dy:-hopA(l,.2,1,1,30)});
  A.item('wolf',{id:m(w,.2,2.1)?alt(w,1.6,'wolf.shy2','wolf.shy'):m(f,.3,2.6)?alt(f,1.4,'wolf.shy','wolf.peekup'):m(f,2.6,6)?'wolf.shy2':0});
  word(A,'是大野狼！',990,520,hump(.6,.9,2.6,3,f),52,...red);word(A,'被發現了……',1000,620,hump(3.2,3.5,5.3,5.8,f),46,...blue);}},
// 11 對不起
{bg:'bg.11',FT:6.4,sk:SN(1158),
 st:{wolf:Q('wolf.peekup',778,996,.64,()=>{later_(.3,'note',392);later_(1,'note',330);}),shep:Q('lily.hold',1264,990,.52,()=>{lst([.4,1],'note',600);}),
  bread:Q('bread',1050,1000,.9,()=>{later_(.3,'wood',320);}),lamb:Q('lamb.stdL',962,862,.82,mee(640))},
 fgo:()=>{later_(.4,'note',330);later_(2,'note',523);later_(3,'bell');later_(3.6,'yum');later_(5.2,'win');},
 draw(A){const w=A.e('wolf'),s=A.e('shep'),b=A.e('bread'),l=A.e('lamb'),f=A.f;
  cloud(A,'c1',790,170,.6);cloud(A,'c2',1120,290,.5);bird(A,'b1',960,360);A.seek();
  A.item('lamb',{id:m(l,.2,2.1)?'lamb.happyL':m(f,2.8,6.4)?'lamb.happyL':0,dy:-hopA(l,.2,1.4,2,46)-hopA(f,3,5,4,38)});
  A.item('bread',{dy:-hopA(b,.2,1.4,2,40),r:wig(b,.2,1.6,5,9)});
  A.item('wolf',{id:m(w,.2,2.1)?alt(w,1.3,'wolf.bow','wolf.shy'):m(f,.3,2.4)?'wolf.bow':m(f,2.4,3.6)?'wolf.peekup':m(f,3.6,5)?alt(f,2,'wolf.lick','wolf.glad'):m(f,5,6.4)?'wolf.glad':f>=6.4?'wolf.glad':0});
  A.item('shep',{id:m(s,.2,2.1)?alt(s,1.6,'lily.give','lily.give2'):m(f,2.2,6.4)?'lily.give2':0,dx:-(f>0?ss(2.2,3,f)*26-ss(5.6,6.3,f)*26:0)});
  hearts(A,930,720,f,3.2,6);word(A,'對不起。',830,600,hump(.5,.8,2.2,2.6,f),50,...blue);word(A,'餓了要好好說。',1100,520,hump(2.6,2.9,4.6,5,f),46,...gold);}},
// 12 新朋友
{bg:'bg.12',FT:7,dark:1,sk:SN(1176),
 st:{wolf:Q('wolf.soup0',772,996,.62,()=>{later_(.3,'yum');}),lamb:Q('lamb.std',978,860,.86,mee(640)),
  shep:Q('lily.rest',1262,990,.52,()=>{lst([.3,.6,.9,1.2],'wood',420);}),pot:Q('pot',1046,1000,.9,()=>{later_(.3,'gulu');})},
 fgo:()=>{later_(.4,'gulu');later_(1.4,'yum');later_(2.6,'laugh');[3.4,3.8,4.2].forEach((t,i)=>later_(t,'note',523+i*131));later_(5.6,'win');},
 draw(A){const w=A.e('wolf'),l=A.e('lamb'),s=A.e('shep'),p=A.e('pot'),f=A.f;
  cloud(A,'c1',780,170,.5);cloud(A,'c2',1120,330,.45);bfly(A,'bf',880,560,.45);A.seek();
  A.item('lamb',{id:m(l,.2,2.1)||m(f,.3,6.6)?'lamb.happy':0,dy:-hopA(l,.2,1.4,2,46)-hopA(f,2.4,5.6,6,34)});
  A.item('pot',{id:m(p,.2,2)||m(f,.3,1.6)?'pot.up':0,r:wig(p,.2,1.6,3,11)});
  A.item('wolf',{id:m(w,.2,1.3)?'wolf.soup':m(w,1.3,2.2)?'wolf.soup2':m(f,.3,1.8)?'wolf.soup':m(f,1.8,3)?'wolf.soup2':m(f,3,7)?'wolf.soup0':0,dy:-hopA(f,4,5.4,2,22)});
  A.item('shep',{id:m(s,.2,2.1)?alt(s,4,'lily.clap','lily.clap2'):m(f,.3,6.6)?alt(f,3,'lily.clap','lily.clap2'):0,dy:-hopA(s,.2,1.2,2,18)});
  hearts(A,900,740,f,2,6.4);confetti(A,f,3,6.8);word(A,'不要只看外表喔。',1000,520,hump(1,1.3,4,4.5,f),50,...blue);word(A,'好朋友！',1000,480,hump(4.6,4.9,6.4,6.9,f),58,...red);}},
]});}

START();
