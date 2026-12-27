// 《醜小鴨》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#b9503a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fce29a'],blue=['#fffaf0','#3a5a8c'],leafc=['#fffaf0','#4f7f4a'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const puffs=(A,x,y,t,a,b,id='dust',s=1)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(id,x+(i-1)*40*s+k*12,y-k*60,s*(.6+k*.7)));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('heart',x+(i-1)*56+Math.sin(k*6+i)*14,y-k*130,.7+k*.4));}};
const snowfall=(A,x,y,w,h,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<9;i++){const k=((t-a)*.55+i*.137)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('flake',x+((i*97)%w)-w/2+Math.sin(k*7+i)*16,y+k*h,.7+(i%3)*.2,k*180));}};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const chirp=(t=0)=>{lst([t],'hey',640);lst([t+.18],'hey',820);},ahey=(t=0,f=900)=>{lst([t],'hey',f);},tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
const SONG=[523,587,659,784,659,587,523];
const spin=(r,h)=>({dx:-Math.sin(r*D2)*h,dy:(Math.cos(r*D2)-1)*h});
const M={img:'mouse',hap:'mouse.h'};
const quack=(...t)=>lst(t,'quack'),peep=(...t)=>lst(t,'squeak'),hon=(t)=>{lst([t],'hey',330);lst([t+.2],'hey',300);};
const bob=(A,v,h=4)=>Math.sin(A.t*1.7+v)*h;
BOOK({side:'#dfe8e4',tray:'#3f7480',pages:[
// 1 大大的蛋
{bg:'bg.1',FT:5.4,sk:{...M,x:1306,y:1002,s:.72},
 st:{mom:{img:'md.stand',x:772,y:990,s:.68,T:2.6,go:()=>{quack(.4,1.1);}},
  bigegg:{img:'bigegg',x:990,y:978,s:1,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',380);}},
  yel:{img:'yel.cap',x:1198,y:992,s:.8,T:2.4,go:()=>{lst([.3],'pop');lst([1.1],'wood',600);peep(1.4);}},
  sun:{img:'sun',x:1250,y:240,s:.9,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}}},
 fgo:()=>{lst([.4,.8,1.2,1.8,2.2,2.6],'wood',380);quack(.8);peep(2,3);lst([4.6],'win');},
 draw(A){const o=A.e('mom'),g=A.e('bigegg'),y=A.e('yel'),s=A.e('sun'),f=A.f;
  A.sc('df','dfly',1140,520+Math.sin(A.t*2.3)*10,.8,{id2:'dfly.b',hop:50,fx:['blip']});A.sc('fs','fish',690,720,.6,{id2:'fish2',hop:60,fx:['dip']});A.seek();
  A.item('mom',{id:m(o,.3,1.9)?alt(o,1.8,'md.look','md.flap2'):m(f,.4,1.2)?'md.flap2':m(f,1.2,4.6)?'md.look':0,dy:-hopA(f,.4,1.2,2,18)});
  const sh=wig(g,.2,2,9,14)+wig(f,.3,3,11,13)+wig(f,3.4,4.6,7,18);
  A.item('bigegg',{id:m(g,.5,1.8)?'bigegg.c':m(f,3,4.8)?'bigegg.b':m(f,.8,3)?'bigegg.c':0,r:sh});
  A.put('nest.f',990,990,1.02);
  A.item('yel',{id:m(y,.3,1)?'yel.capup':m(y,1,1.8)?'yel.cap2':m(f,.6,4.4)?alt(f,2,'yel.cap2','yel.cap'):0,dy:-hopA(y,.2,1.6,2,34)-hopA(f,.6,4.4,6,26)});
  const k=1+.08*arc(.3,1.3,s);A.item('sun',{id:m(s,.3,2)||m(f,.4,4.6)?'sun.b':0,k});if(m(s,.2,2.2))sparks(A,1250,240,s,.3,2.2,125);
  if(A.on('yel'))notes(A,1190,780,f,.8,4.4);
  word(A,'咚咚！',990,690,hump(.6,.9,2.6,3,f),56,...gold);word(A,'裡面是誰？',990,690,hump(3.2,3.5,4.8,5.3,f),50,...blue);}},
// 2 好大的寶寶
{bg:'bg.2',FT:5.6,sk:{...M,x:690,y:1004,s:.7},
 st:{baby:{img:'dk.stand',x:988,y:965,s:.8,T:2.4,go:()=>{peep(.4,1.2);}},
  mom:{img:'md.stand',x:752,y:990,s:.66,T:2.4,go:()=>{quack(.4);}},
  granny:{img:'g.stand',x:1230,y:990,s:.68,T:2.4,go:()=>{quack(1.2);lst([.3],'wood',700);}},
  shell:{img:'bits',x:1276,y:537,s:.95,ts:1.1,T:2.2,go:()=>{lst([.3],'wood',500);lst([1.2],'wood',420);}}},
 fgo:()=>{peep(.3,1,1.7);quack(2.4,3.2);lst([4.8],'win');},
 draw(A){const b=A.e('baby'),o=A.e('mom'),g=A.e('granny'),s=A.e('shell'),f=A.f;
  A.sc('bf','bf',720,520+Math.sin(A.t*2)*10,.72,{id2:'bf2',hop:60,fx:['note']});A.sc('sn','snail',1000,720,.6,{id2:'snail.b',hop:12,fx:['note']});A.put('lily.s',1286,552,1.5);A.seek();
  A.item('mom',{id:m(o,.3,1.8)?alt(o,1.6,'md.flap','md.stand'):m(f,1,4.6)?alt(f,1.4,'md.flap','md.flap2'):0,dy:-hopA(o,.3,1.4,2,14)});
  A.item('granny',{id:m(g,.3,1)?'g.push':m(g,1,2.1)?'g.tilt':m(f,1.6,4.6)?alt(f,.9,'g.talk','g.tilt'):0});
  A.item('baby',{id:m(b,.3,1.2)?'dk.look':m(b,1.2,2.1)?alt(b,5,'dk.flapA','dk.flapB'):m(f,.4,4.4)?alt(f,3,'dk.flapA','dk.flapB'):0,dy:-hopA(b,.3,1.2,1,30)-hopA(f,.4,4.4,5,38)});
  A.put('shell.cup',990,996,1);
  A.item('shell',{id:m(s,.3,1.7)||m(f,3,4)?'bits.b':0,dy:-hopA(s,.3,1,1,70)-hopA(s,1.2,1.7,1,30),r:wig(s,.3,1.7,10,9)});
  if(A.on('mom')&&A.on('baby'))hearts(A,870,700,f,2.2,5);
  word(A,'嘎！大家好！',990,640,hump(.6,.9,2.4,2.8,f),52,...gold);word(A,'好大的寶寶！',990,640,hump(3,3.3,5,5.6,f),52,...leafc);}},
// 3 下水游泳
{bg:'bg.3',FT:5.6,sk:{...M,x:1306,y:848,s:.6},
 st:{mom:{img:'md.swim',x:765,y:790,s:.66,T:2.6,go:()=>{lst([.3],'water');quack(1);}},
  baby:{img:'dk.swim',x:1002,y:920,s:.86,T:2.6,go:()=>{lst([.3],'water');peep(1.2);}},
  yel:{img:'y.swim',x:1238,y:790,s:.82,T:2.4,go:()=>{lst([.4],'dip');lst([1.6],'pop');}},
  frog:{img:'frogL',x:750,y:968,s:.92,T:2.2,go:()=>{lst([.3],'quack');lst([1.2],'dip');}}},
 fgo:()=>{lst([.3,1.7,3.1],'water');quack(.5,2);peep(1,2.6);lst([4.8],'win');},
 draw(A){const o=A.e('mom'),b=A.e('baby'),y=A.e('yel'),g=A.e('frog'),f=A.f;
  A.sc('fs','fish',884,556,.55,{id2:'fish2',hop:50,fx:['dip']});A.sc('lt','lotus',1128,588,.55,{id2:'lotus.b',hop:12,fx:['bell']});A.seek();
  const swim=m(f,.3,4.8)?Math.sin((f-.3)/4.5*Math.PI)*1:0;
  A.item('mom',{id:m(o,.3,2)?'md.swim2':m(f,.6,4.4)?'md.swim2':0,dx:Math.sin(clamp((o-.3)/1.9)*Math.PI)*(m(o,.3,2.2)?55:0)+swim*50,dy:bob(A,0)});
  if(A.on('mom')&&m(o,.4,2))A.put('wlines',765-60,800,.6);
  A.item('yel',{id:m(y,.3,1.6)?'y.dive':m(f,2.6,3.4)?'y.dive':m(f,.6,4.6)?'y.swim2':0,dy:bob(A,2),dx:-swim*40});
  if(A.on('yel')&&m(y,.3,.9))A.put('drop',1200-(y-.3)*60,730-arc(.3,.9,y)*60,1);
  const bx=Math.sin(clamp((b-.3)/2.1)*Math.PI*2)*(m(b,.3,2.4)?60:0);
  A.item('baby',{id:m(b,.3,2.3)?alt(b,3,'dk.swimf','dk.swim2'):m(f,.4,4.6)?alt(f,2,'dk.swim2','dk.swim'):0,dx:bx+Math.sin(f*2.4)*30*swim,dy:bob(A,1)});
  if(A.on('baby')&&(m(b,.3,2.3)||m(f,.5,4.4))){const t=m(b,.3,2.3)?b:f;for(const[dx,d]of[[-110,0],[110,.35]]){const k=((t+d)*1.4)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('drop',1002+bx+dx+(dx<0?-k*30:k*30),880-Math.sin(k*Math.PI)*70,.9));}}
  A.item('frog',{id:m(g,.3,1.6)||m(f,1,1.6)||m(f,3,3.6)?'frogL.b':0,dy:-hopA(g,.3,1.6,1,90)-hopA(f,1,1.6,1,60)-hopA(f,3,3.6,1,60)});
  word(A,'一二！划划！',1000,500,hump(.7,1,2.8,3.2,f),54,...gold);word(A,'好孩子！',830,520,hump(3.4,3.7,5,5.5,f),54,...leafc);}},
// 4 熱鬧的院子
{bg:'bg.4',FT:5.8,sk:{...M,x:690,y:1003,s:.62},
 st:{turkey:{img:'tk.stand',x:760,y:990,s:.68,T:2.6,go:()=>{lst([.3],'blow');lst([.9,1.1,1.3,1.5],'hop');}},
  mom:{img:'md.hugL',x:1138,y:938,s:.6,T:2.4,go:()=>{quack(.4,1);}},
  baby:{img:'dk.sad',x:952,y:997,s:.68,T:2.8,go:()=>{lst([.4],'note',330);lst([.9],'note',294);peep(2);}},
  yel:{img:'y.stand',x:1282,y:996,s:.7,T:2.4,go:()=>{lst([.3],'hop');peep(1,1.3);}}},
 fgo:()=>{lst([.3,.8],'hop');hon(.4);quack(1.2,1.6);peep(2);quack(3,3.6);lst([5],'win');},
 draw(A){const t=A.e('turkey'),o=A.e('mom'),b=A.e('baby'),y=A.e('yel'),f=A.f;
  A.sc('rs','rooster',930,736,.62,{id2:'rooster.b',hop:30,fx:['tweet']});A.sc('pg','pig',1244,766,.55,{id2:'pig.b',hop:22,fx:['squeak']});A.seek();
  const pf=m(t,.3,2.2)?t:m(f,.3,3)?f:-1;
  A.item('turkey',{id:pf>=0?alt(pf,3,'tk.puff','tk.puff2'):0,k:1+.06*arc(.2,.8,t),r:wig(t,.8,2.2,2.5,14)});
  A.item('mom',{id:m(o,.3,1.9)?alt(o,1.6,'md.hugL2','md.hugL'):m(f,2.4,4.8)?'md.hugL2':0,dx:-14*hump(.2,.6,1.5,2,o)-22*hump(2.4,3,4.4,5,f)});
  A.item('baby',{id:m(b,.4,1.6)?'dk.hide':m(b,1.6,2.5)?'dk.sadup':m(f,.6,2.6)?'dk.hide':m(f,2.6,4.6)?'dk.peek':0,r:wig(b,.4,1.4,2.5,9)});
  A.item('yel',{id:m(y,.3,1.8)?'y.tip':m(f,.6,4)?alt(f,1.8,'y.laugh','y.tip'):0,dy:-hopA(y,.3,1.8,3,26)-hopA(f,.6,4,6,22)});
  if(A.on('turkey'))word(A,'咕嚕嚕！',780,640,hump(.6,.9,2,2.4,f),48,...gold);
  word(A,'好奇怪呀！',1010,560,hump(1.6,1.9,2.9,3.2,f),48,...blue);word(A,'不要笑他！',1100,620,hump(3.3,3.6,5,5.6,f),52,...leafc);}},
// 5 蘆葦大沼澤
{bg:'bg.5',FT:5.6,sk:{...M,x:1306,y:1002,s:.68},
 st:{baby:{img:'dk.pack',x:768,y:992,s:.74,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'hop');}},
  goose:{img:'gs.a',x:1022,y:984,s:.68,T:2.6,go:()=>{hon(.4);hon(1.4);}},
  duck:{img:'au.swim',x:1232,y:852,s:.6,T:2.4,go:()=>{quack(.4,1.3);}},
  dfly:{img:'dfly',x:1286,y:560,s:.95,T:2.6,go:()=>{lst([.3,.9,1.5],'note',1180);}}},
 fgo:()=>{hon(.3);hon(1.1);peep(1.8);hon(2.6);lst([.5,1,1.5,2,2.5],'blow');lst([4.8],'win');},
 draw(A){const b=A.e('baby'),g=A.e('goose'),d=A.e('duck'),y=A.e('dfly'),f=A.f;
  A.sc('fj','fish',884,724,.6,{id2:'fish2',hop:90,fx:['dip']});A.sc('sp','sparrow',690,650,.75,{id2:'sparrow.b',hop:28,fx:['tweet']});A.put('reed.dfly',1288,800,.95);A.seek();
  A.item('duck',{id:m(d,.3,1.9)?alt(d,1.6,'au.talk','au.nod'):m(f,.4,4.4)?alt(f,1.2,'au.talk','au.nod'):0,dy:bob(A,1,3)});
  const gk=m(g,.2,2.4)?g:m(f,.2,4.2)?f:-1;
  A.item('goose',{id:gk>=0?['gs.b','gs.c','gs.d'][Math.floor(gk*3)%3]:0,dy:-hopA(g,.2,2.2,3,30)-hopA(f,.2,4.2,6,44)});
  const wk=m(b,.2,2.1)?b:m(f,.8,2.4)?f:-1;
  A.item('baby',{id:wk>=0?alt(wk,4,'dk.walkP1','dk.walkP2'):m(f,2.6,4.6)?alt(f,3,'dk.packsmile','dk.pack'):0,dy:-hopA(b,.2,2.1,4,14)-hopA(f,2.6,4.6,4,34)});
  const q=m(y,.2,2.4)?(y-.2)/2.2*Math.PI*2:m(f,.3,4.8)?(f-.3)/4.5*Math.PI*4:0;
  A.item('dfly',{id:(m(y,.2,2.4)||m(f,.3,4.8))&&Math.floor(Math.max(y,f)*14)%2?'dfly.b':0,dx:-Math.sin(q)*70,dy:-(1-Math.cos(q))*44});
  word(A,'一起飛吧！',1022,720,hump(.6,.9,2.6,3,f),52,...gold);word(A,'走吧走吧！',860,620,hump(3.2,3.5,5,5.5,f),50,...leafc);}},
// 6 砰！好大聲
{bg:'bg.6',FT:5.8,dark:1,sk:{...M,x:1306,y:1004,s:.66},
 st:{baby:{img:'dk.peek',x:912,y:988,s:.76,T:2.6,go:()=>{peep(1.8);}},
  dog:{img:'dog.stand',x:1190,y:992,s:.66,T:2.6,go:()=>{lst([.4,.7,1.3,1.6],'puff');}},
  geese:{img:'gf.a',x:850,y:390,s:.72,T:2.6,go:()=>{hon(.3);lst([.6,1,1.4],'blow');}},
  cloud:{img:'storm',x:1198,y:184,s:.95,T:2.4,go:()=>{lst([.3],'dong');lst([.9],'water');}}},
 fgo:()=>{lst([.2],'dong');lst([.25],'pop');hon(.7);lst([1.8,2.1,3,3.3],'puff');lst([5],'win');},
 draw(A){const b=A.e('baby'),d=A.e('dog'),g=A.e('geese'),o=A.e('cloud'),f=A.f;
  A.sc('fr','frog',1064,850,.6,{id2:'frog.b',hop:40,fx:['quack']});A.sc('hh','hhat',726,890,.78,{id2:'hhat.b',hop:0,fx:['wood']});A.seek();
  const q=m(g,.2,2.4)?(g-.2)/2.2*Math.PI*2:m(f,.6,4.6)?(f-.6)/4*Math.PI*2:0;
  A.item('geese',{id:(m(g,.2,2.4)||m(f,.6,4.6))&&Math.floor(Math.max(g,f)*7)%2?'gf.b':0,dx:Math.sin(q)*90,dy:-(1-Math.cos(q))*46});
  A.item('cloud',{id:m(o,.3,1.9)||m(f,3.6,5)?'storm.b':0,k:1+.06*arc(.2,.9,o)});
  if(A.on('cloud')&&(m(o,.4,2.2)||m(f,3.6,5.2))){const t=m(o,.4,2.2)?o:f;for(let i=0;i<6;i++){const k=(t*.9+i*.17)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('drop',1100+i*34,270+k*230,.8));}if(m(o,.5,.9))A.put('bolt',1120,310,1.6);}
  const hid=m(b,.3,1.6)||m(f,.3,3.2);
  A.item('baby',{id:hid?'dk.hide':m(b,1.6,2.4)||m(f,3.2,3.8)?'dk.look':m(f,3.8,5)?'dk.happy':0,dx:wig(b,.3,1.5,6,40)+wig(f,.4,1.6,7,40),dy:hid?14:0});
  A.put('reed.f',912,1002,.66);
  const sn=m(d,.3,2.2)?d:m(f,1.6,3.4)?f:-1;
  A.item('dog',{id:sn>=0?alt(sn,2.4,'dog.sniff','dog.sniff2'):m(f,3.4,5.2)?alt(f,3.4,'dog.wag','dog.stand'):0,dx:-30*hump(1.6,2.4,3,3.6,f)+80*hump(3.6,4.4,4.8,5.6,f)});
  const bk=hump(0,.15,.7,1,f);if(f>0&&bk>0)fade(A,bk,()=>A.put('bang',800,620,.8+bk*.3));
  word(A,'砰！',800,620,hump(.05,.2,.8,1.1,f),84,...gold);word(A,'嘘，不要出聲',912,640,hump(1.3,1.6,3,3.3,f),48,...blue);word(A,'沒事啦！',1180,620,hump(3.8,4.1,5.2,5.7,f),52,...leafc);}},
// 7 奶奶的小屋
{bg:'bg.7',FT:5.6,sk:{...M,x:692,y:1006,s:.56},
 st:{granma:{img:'gm.sit',x:866,y:952,s:.66,T:2.4,go:()=>{ahey(.3,520);ahey(.8,620);}},
  cat:{img:'cat.sit',x:1008,y:966,s:.58,T:2.6,go:()=>{lst([.3],'puff');lst([1],'hey',760);lst([1.3],'hey',640);}},
  hen:{img:'hen.sit',x:1147,y:966,s:.55,T:2.6,go:()=>{lst([.3,.5,.7],'hop');lst([1.2],'pop');}},
  baby:{img:'dk.stand',x:1290,y:934,s:.54,T:2.4,go:()=>{peep(.4,1.4);}}},
 fgo:()=>{lst([.3,.9,1.5],'puff');lst([1,1.15,1.3],'hop');lst([2],'pop');peep(3,3.6);lst([4.8],'win');},
 draw(A){const g=A.e('granma'),k=A.e('cat'),h=A.e('hen'),b=A.e('baby'),f=A.f;
  A.sc('fi','fire',760,836,.9,{id2:'fire.b',hop:0,fx:['puff']});A.sc('cu','cuckoo',894,330,.9,{id2:'cuckoo.b',hop:8,fx:['tweet']});
  A.seek();
  A.item('granma',{id:m(g,.2,2)?alt(g,2.6,'gm.wave','gm.wave2'):m(f,.3,1.8)?alt(f,2.6,'gm.wave','gm.wave2'):0});
  A.item('cat',{id:m(k,.3,1.6)||m(f,.5,1.8)?'cat.arch':m(k,1.6,2.5)||m(f,1.8,4.4)?alt(Math.max(k,f),3,'cat.tail','cat.sit'):0});
  const up=m(h,.4,2.2)||m(f,1.6,4.4);
  if(A.on('hen')&&up)A.put('hegg',1147,972,.9);
  A.item('hen',{id:up?'hen.up':0,dy:-hopA(h,.4,1,1,30)-hopA(f,1.6,2.2,1,30)});
  A.item('baby',{id:m(b,.3,1.6)?'dk.look':m(b,1.6,2.2)?'dk.happy':m(f,2.8,4)?'dk.look':m(f,4,5.2)?alt(f,3,'dk.walkA','dk.walkB'):0,dy:-hopA(f,4,5.2,3,18)});
  if(A.on('cat'))word(A,'呼嚕呼嚕',1008,620,hump(.6,.9,2,2.4,f),46,...gold);
  if(A.on('hen'))word(A,'咕咕咕',1147,560,hump(1.8,2.1,3,3.3,f),48,...leafc);
  word(A,'我想游泳！',1150,640,hump(3.2,3.5,5,5.5,f),50,...blue);}},
// 8 天上的大白鳥
{bg:'bg.8',FT:5.8,sk:{...M,x:690,y:1004,s:.62},
 st:{swans:{img:'swf.a',x:962,y:400,s:.86,T:2.8,go:()=>{lst([.3],'note',784);lst([.9],'note',988);lst([1.5],'note',880);lst([.4,1.2,2],'blow');}},
  teen:{img:'t.stand',x:988,y:990,s:.74,T:2.6,go:()=>{peep(.5);ahey(1.4,700);}},
  squirrel:{img:'sq.stand',x:1246,y:992,s:.66,T:2.2,go:()=>{lst([.3,.9],'hop');}},
  leaves:{img:'leaves',x:764,y:988,s:.88,T:2.4,go:()=>{lst([.3],'blow');lst([.6,.9,1.2],'wood',900);}}},
 fgo:()=>{tune(.3,[784,988,880,1047,988]);lst([.5,1.5,2.5,3.5],'blow');ahey(2.2,640);lst([5],'win');},
 draw(A){const s=A.e('swans'),t=A.e('teen'),q=A.e('squirrel'),l=A.e('leaves'),f=A.f;
  A.sc('ow','owl',1310,560,.72,{id2:'owl.b',hop:12,fx:['owl']});A.sc('lf','fall',1090,520+Math.sin(A.t*1.3)*10,1.1,{id2:'fall2',hop:60,fx:['blow']});A.seek();
  const fl=m(s,.2,2.6)?(s-.2)/2.4*Math.PI*2:m(f,.3,5)?(f-.3)/4.7*Math.PI*2:0;
  A.item('swans',{id:(m(s,.2,2.6)||m(f,.3,5))&&Math.floor(Math.max(s,f)*3.4)%2?'swf.b':0,dx:-Math.sin(fl)*84,dy:-(1-Math.cos(fl))*34});
  A.item('teen',{id:m(t,.3,1)?'t.look':m(t,1,2.2)?alt(t,4,'t.lookB','t.lookC'):m(f,.4,1.6)?'t.look':m(f,1.6,4.2)?alt(f,2.6,'t.lookB','t.lookC'):m(f,4.2,5.2)?'t.look':0,dy:-hopA(t,1,2.2,2,22)-hopA(f,1.6,4.2,4,30)});
  A.item('squirrel',{id:m(q,.3,1.7)||m(f,1,4)?'sq.hop':0,dy:-hopA(q,.3,1.7,2,44)-hopA(f,1,4,5,30)});
  const up=m(l,.2,2)?l:m(f,2,4)?f-2:-1;A.item('leaves',{id:up>=0&&up>.35&&up<1.5?'leaves.b':0,dy:-hopA(l,.2,.7,1,16)});
  if(A.on('leaves')&&m(l,.2,2.2))for(let i=0;i<4;i++){const k=clamp((l-.2-i*.1)/1.7);if(k>0&&k<1)fade(A,Math.sin(k*Math.PI),()=>A.put(i%2?'mapleR':'mapleY',690+i*52+Math.sin(k*7+i)*30,930-Math.sin(k*Math.PI)*190,.8,k*300));}
  word(A,'好美呀！',990,560,hump(1,1.3,3,3.4,f),56,...gold);word(A,'等等我呀！',990,560,hump(3.6,3.9,5.2,5.7,f),52,...blue);}},
// 9 結冰的池塘
{bg:'bg.9',FT:6,dark:1,sk:{...M,x:1306,y:1004,s:.62},
 st:{teen:{img:'t.cold',x:940,y:950,s:.72,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',800);lst([1.7],'puff');}},
  farmer:{img:'fm.stand',x:1210,y:972,s:.68,T:2.6,go:()=>{lst([.6,1.2,1.8],'clank');ahey(.2,300);}},
  scarf:{img:'scarfR',x:738,y:752,s:1,ts:1.1,T:2.4,go:()=>{lst([.3],'blow');lst([1.2],'blip');}},
  snowc:{img:'cloud',x:824,y:250,s:.92,T:2.6,go:()=>{lst([.3],'blow');lst([1],'blow');lst([1.8],'bell');}}},
 fgo:()=>{ahey(.2,300);lst([.8,1.5,2.2],'clank');lst([2.3],'pop');peep(3,3.5);lst([5.2],'win');},
 draw(A){const t=A.e('teen'),o=A.e('farmer'),r=A.e('scarf'),s=A.e('snowc'),f=A.f;
  A.sc('sm','snowman',690,880,.66,{id2:'snowman.b',hop:14,fx:['bell']});A.sc('mk','smoke',1294,502+Math.sin(A.t*1.2)*5,.8,{id2:'smoke.b',hop:30,fx:['puff']});A.put('branch',660,640,1);A.seek();
  A.item('scarf',{id:m(r,.3,1.8)||m(f,3.4,4.8)?'scarfR.b':0,r:wig(r,.2,2,7,6)});
  if(A.on('teen')&&!(f>=2.3||f<0&&0))A.put('icecake',940,952,.9);
  if(A.f>=2.3)A.put('clog.ice',940,948,1.5);
  const sh=m(t,.2,1.8)?t:m(f,.2,2.3)?f:-1;
  A.item('teen',{id:m(t,.2,1.8)?alt(t,2,'t.cold2','t.cold'):f>=2.4?'t.lookC':sh>=0?alt(sh,2,'t.cold2','t.cold'):0,dx:(sh>=0?Math.sin(sh*38)*5*hump(.2,.4,1.5,1.8,sh):0)+40*ss(2.6,3.6,f)*(1-ss(4.6,5.6,f)),dy:-hopA(f,2.4,3.2,1,80)-hopA(f,3.6,4.8,3,20)});
  if(A.on('teen'))puffs(A,1000,760,t,.6,2.2,'puffW',.7);
  const tp=m(o,.3,2.2)?o:m(f,.6,2.6)?f:-1;
  A.item('farmer',{id:tp>=0?alt(tp,1.7,'fm.tap2','fm.tap'):0});
  if(f>=2.3)for(const[x,y,d]of[[830,962,-1],[1054,968,1],[1000,990,1]]){const k=ss(2.3,3,f);A.put('icebit',x+d*k*26,y+Math.sin(A.t*1.5+x)*2,1,d*k*24);}
  if(A.on('snowc')){const bl=m(s,.3,2)||m(f,3.6,5.4);A.item('snowc',{id:bl?'cloud.b':0,k:1+.08*arc(.3,1,s)});snowfall(A,824,320,280,400,s,.4,2.5);}else A.item('snowc');
  if(f>0)snowfall(A,1000,180,700,720,f,3,6);
  if(A.on('farmer'))hearts(A,1080,640,f,3.4,5.8);
  word(A,'喀啦！',940,640,hump(2.3,2.5,3.2,3.6,f),62,...gold);word(A,'跟我回家吧！',1120,520,hump(3.6,3.9,5.3,5.9,f),50,...leafc);}},
// 10 打翻牛奶
{bg:'bg.10',FT:5.8,sk:{...M,x:690,y:1003,s:.62},
 st:{girl:{img:'gl.reach',x:744,y:990,s:.72,T:2.4,go:()=>{ahey(.3,900);lst([.5,.9,1.3],'wood',900);}},
  boy:{img:'by.hold',x:1262,y:988,s:.72,T:2.4,go:()=>{lst([.3],'hop');lst([1.4],'wood',300);}},
  teen:{img:'t.worry',x:1058,y:994,s:.66,T:2.4,go:()=>{peep(.3,.6);lst([.4,.7,1,1.3],'blow');}},
  milk:{img:'jug',x:882,y:738,s:.86,ts:1.15,T:2.4,go:()=>{lst([.3],'creak');lst([.6],'water');lst([1.8],'wood',300);}}},
 fgo:()=>{ahey(.3,900);ahey(.6,520);peep(1,1.3);lst([1.2,1.5,1.8],'blow');lst([2],'water');lst([2.6,2.9,3.2],'hop');lst([5],'win');},
 draw(A){const g=A.e('girl'),b=A.e('boy'),t=A.e('teen'),k=A.e('milk'),f=A.f;
  A.sc('pt','spot',1284,618,.72,{id2:'spot.b',hop:12,fx:['clank']});A.sc('wb','sparrow',806,450,.6,{id2:'sparrow.b',hop:22,fx:['tweet']});A.seek();
  A.item('girl',{id:m(g,.3,1.9)?alt(g,3,'gl.clap','gl.clap2'):m(f,.2,1.4)?alt(f,3,'gl.clap','gl.clap2'):m(f,2.2,4.6)?'gl.clap2':0,dy:-hopA(g,.4,1.6,2,34)});
  A.item('boy',{id:m(b,.3,1.2)?'by.toss':m(b,1.2,1.9)?'by.catch':m(f,.4,1.2)?'by.toss':m(f,1.2,2)?'by.catch':0,dy:-hopA(b,.3,.9,1,20)});
  const spill=m(k,.4,1.8)||m(f,1.9,4.2);
  A.item('milk',{id:spill?'jug.b':0,r:wig(k,.1,.4,9,30)+wig(f,1.5,1.9,11,34)});
  const fp=m(t,.2,2)?t:m(f,.8,4)?f:-1;
  const away=ss(2.6,3.8,f)*(1-ss(4.8,5.6,f));
  if(A.on('milk')){const sp=m(k,.6,1.9)?hump(.6,.9,1.6,1.9,k):hump(2.2,2.6,4.3,4.8,f);fade(A,sp,()=>A.put('puddle',962,968,.9));if(m(k,.5,1.5)||m(f,2,3.4)){const t0=m(k,.5,1.5)?k:f;for(let i=0;i<3;i++){const q=(t0*1.6+i/3)%1;A.put('mdrop',958+i*9,740+q*220,1);}}}
  A.item('teen',{id:fp>=0?alt(fp,4,'t.flapA','t.flapB'):f>=4&&f<5.4?alt(f,4,'t.flapA','t.flapB'):0,dy:-hopA(t,.2,2,2,90)-hopA(f,.8,2.6,2,120)-away*390,dx:wig(t,.2,2,20,6)-away*236});
  if(A.on('teen'))puffs(A,1058,960,fp,.3,fp===t?2:3.6,'dust',.7);
  word(A,'小鴨鴨！',760,560,hump(.3,.6,1.6,2,f),52,...gold);word(A,'哇！',1060,620,hump(1,1.2,2,2.4,f),62,...blue);word(A,'哎呀，牛奶！',1110,520,hump(2.4,2.7,4.4,5,f),52,...leafc);}},
// 11 水裡是誰
{bg:'bg.11',FT:6,sk:{...M,x:1306,y:952,s:.6},
 st:{mirror:{img:'mir',x:996,y:816,s:.8,T:2.6,go:()=>{lst([.3],'water');lst([1.2],'bell');}},
  swan:{img:'me.bow',x:996,y:806,s:.8,T:2.6,go:()=>{lst([.4],'note',659);lst([1.4],'note',988);}},
  friendA:{img:'sw.wings',x:752,y:722,s:.56,T:2.4,go:()=>{lst([.3,.7],'blow');ahey(1.3,520);}},
  apple:{img:'apple',x:1236,y:420,s:1,T:2.4,go:()=>{lst([.3],'blow');lst([1],'bell');}}},
 fgo:()=>{tune(.4,[523,659,784,1047,784,1047]);lst([.5,1.5],'water');lst([5.2],'win');},
 draw(A){const s=A.e('swan'),o=A.e('mirror'),a=A.e('friendA'),p=A.e('apple'),f=A.f;
  A.sc('dk','ducklet',712,906,.9,{id2:'ducklet.b',hop:10,fx:['squeak']});A.sc('be','bee',1262,640+Math.cos(A.t*2.4)*9,.8,{id2:'bee2',hop:60,fx:['blip']});A.seek();
  const up=m(s,.4,1.9)||m(f,1.4,4.8);
  A.item('mirror',{id:up?'mir.u':m(o,.6,1.8)?'mir.b':0,dx:wig(o,.2,2.2,7,8),dy:bob(A,0,2)});
  if(A.on('mirror')||A.on('swan'))A.put('wlines',996,880+Math.sin(A.t*1.4)*3,1);
  A.item('friendA',{id:m(a,.3,1.3)?alt(a,4,'sw.wings','sw.wingsB'):m(a,1.3,2.1)?'sw.nod':m(f,.6,2.6)?'sw.nod':m(f,2.6,4.6)?alt(f,2.4,'sw.wings','sw.wingsB'):0,dy:bob(A,1,3),dx:24*hump(1,1.8,4.2,5,f)});
  A.item('swan',{id:up?(m(s,1.2,1.9)||m(f,3,4.8)?'me.happy':'me.up'):0,dy:bob(A,0,2)});
  if(A.on('swan'))sparks(A,996,560,f,1.4,5,190);
  A.item('apple',{id:m(p,.3,1.9)||m(f,2,5)?'apple.b':0,r:wig(p,.2,2,4,9)});
  if(A.on('apple')){for(let i=0;i<5;i++){const t=m(p,.3,2.3)?p:f>1?f:-1;if(t<0)break;const k=((t*.55)+i*.2)%1;fade(A,Math.sin(k*Math.PI)*(t===p?hump(.3,.5,2,2.3,p):hump(1,1.5,5,5.8,f)),()=>A.put(i%2?'petal.p':'petal.w',1150+i*56+Math.sin(k*6+i)*22,420+k*360,1,k*240));}}
  word(A,'是天鵝！',996,400,hump(1.6,1.9,3.2,3.6,f),58,...gold);word(A,'原來是我！',996,400,hump(3.8,4.1,5.4,5.9,f),56,...blue);}},
// 12 最美的天鵝
{bg:'bg.12',FT:6,sk:{...M,x:1000,y:1006,s:.6},
 st:{rainbow:{img:'rainbow',x:1104,y:392,s:1.15,T:2.4,go:()=>{[523,587,659,698,784,880,988].forEach((n,i)=>lst([.2+i*.18],'note',n));}},
  swan:{img:'me.wings',x:1000,y:808,s:.74,T:2.4,go:()=>{lst([.3,.7,1.1],'blow');ahey(1.4,760);}},
  girl:{img:'gl.hold',x:742,y:990,s:.7,T:2.4,go:()=>{ahey(.3,900);lst([.9],'dip');}},
  boy:{img:'by.wave',x:1256,y:988,s:.7,T:2.4,go:()=>{ahey(.3,520);ahey(.8,620);}},
  crown:{img:'crownF',x:768,y:470,s:.82,ts:1.1,T:2.4,go:()=>{lst([.3,.7,1.1],'bell');}}},
 fgo:()=>{tune(.3,[...SONG,...SONG]);lst([.4,1,1.6,2.2,2.8],'wood',900);ahey(3.4,900);ahey(3.7,520);lst([5.2],'win');},
 draw(A){const r=A.e('rainbow'),s=A.e('swan'),g=A.e('girl'),b=A.e('boy'),c=A.e('crown'),f=A.f;
  A.sc('bf','bf',1200,600+Math.sin(A.t*2)*9,.6,{id2:'bf2',hop:60,fx:['note']});A.sc('fj','fish',850,856,.55,{id2:'fish2',hop:80,fx:['dip']});A.seek();
  A.item('rainbow',{k:1+.06*arc(.3,1,r)+.06*arc(1,1.8,r)});if(A.on('rainbow')){sparks(A,1104,300,r,.3,2.2,210);sparks(A,1104,300,f,2,5.6,230);}
  if(A.on('crown'))A.put('hang',768,398,1);
  A.item('crown',{id:m(c,.3,1.9)||m(f,1,4.6)?'crownF.b':0,r:wig(c,.2,2.1,6,12)});
  const w=m(s,.2,2)?s:m(f,.3,5)?f:-1;
  A.item('swan',{id:w>=0?alt(w,2.4,'me.wingsB','me.wings'):0,dy:bob(A,0,3)-hopA(f,.6,4.6,4,28)});
  A.item('girl',{id:m(g,.2,1.1)?'gl.toss':m(g,1.1,1.9)?'gl.hold':m(f,.4,4.8)?alt(f,2.6,'gl.clap','gl.clap2'):0,dy:-hopA(f,.4,4.8,7,22)});
  if(A.on('girl')&&m(g,.5,1.8)){const k=clamp((g-.5)/1.1);if(k<1)for(const[i,d]of[[0,0],[1,40],[2,-30]])A.put('crumb',lerp(830,930+d,k),lerp(830,852,k)-Math.sin(k*Math.PI)*(120+i*20),1);}
  A.item('boy',{id:m(b,.2,2)?alt(b,3,'by.wave2','by.wave'):m(f,.4,4.8)?alt(f,2.6,'by.wave2','by.wave'):0,dy:-hopA(f,.4,4.8,6,26)});
  if(A.on('swan'))hearts(A,1000,500,f,2.4,5.8);
  word(A,'哇！好漂亮！',1000,240,hump(.8,1.1,3,3.4,f),56,...gold);word(A,'我好開心！',1000,240,hump(3.6,3.9,5.4,5.9,f),56,...leafc);}}
]});}

START();
