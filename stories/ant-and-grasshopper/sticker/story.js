// 《螞蟻和蚱蜢》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 bg.js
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
const SONG=[523,659,784,659,880,784];
const spin=(r,h)=>({dx:-Math.sin(r*D2)*h,dy:(Math.cos(r*D2)-1)*h});
const M={img:'lady',hap:'lady.h'};
BOOK({side:'#e8dcc8',tray:'#7d9cc0',pages:[
// 1 夏天的歌
{bg:'bg.1',FT:5.4,sk:{...M,x:676,y:1000,s:1},
 st:{hopper:{img:'h.fid1',x:935,y:930,s:.84,T:2.6,go:()=>{tune(.2,SONG);}},
  sun:{img:'sun',x:1248,y:250,s:.95,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  flower:{img:'flw',x:1256,y:1002,s:1.05,T:2.2,go:()=>{lst([.3,.8,1.3],'blip');}},
  bfly:{img:'bf',x:744,y:520,s:1.05,T:2.6,go:()=>{lst([.3,.9,1.5],'note',990);}}},
 fgo:()=>{tune(.3,[...SONG,...SONG]);lst([4.6],'win');},
 draw(A){const h=A.e('hopper'),s=A.e('sun'),w=A.e('flower'),b=A.e('bfly'),f=A.f;
  A.sc('bee','bee',1110,420+Math.sin(A.t*2.1)*12,.9,{id2:'bee2',hop:50,fx:['blip']});A.sc('fish','fish',1320,772,.8,{id2:'fish2',hop:60,fx:['dip']});A.seek();
  const play_=m(h,.1,2.3)?h:m(f,.2,4.8)?f:-1;
  A.item('hopper',{id:play_>=0?alt(play_,3,'h.fid2','h.fid1'):0,r:play_>=0?Math.sin(play_*5)*2:0});
  if(A.on('hopper'))notes(A,1010,640,play_,.1,play_===f?4.8:2.3);
  const k=m(s,.2,2.2)?ss(.2,2.2,s):0;A.item('sun',{id:m(s,.3,2)||m(f,.4,4.6)?'sun.b':0,k:1+.08*arc(.3,1.3,s)});if(k)sparks(A,1248,250,s,.3,2.2,130);
  const sw=m(w,.2,2)?w:m(f,.4,4.6)?f:-1;A.item('flower',{id:sw>=0?alt(sw,2.4,'flw.l','flw.r'):0});
  const q=m(b,.2,2.4)?(b-.2)/2.2*Math.PI*2:m(f,.3,4.6)?(f-.3)/4.3*Math.PI*4:0;
  A.item('bfly',{id:q&&Math.floor(Math.max(b,f)*9)%2?'bf2':0,dx:Math.sin(q)*85,dy:-(1-Math.cos(q))*60});
  word(A,'啦啦啦！',960,300,hump(1,1.3,4,4.8,f),58,...gold);}},
// 2 嘿咻嘿咻
{bg:'bg.2',FT:5.4,sk:{...M,x:690,y:1002,s:.9},
 st:{bro:{img:'b.wA',x:778,y:972,s:.92,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'hop');}},
  sis:{img:'s.bA',x:966,y:984,s:.86,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}},
  mom:{img:'m.wave',x:1140,y:976,s:1,T:2.4,go:()=>{ahey(.3,700);ahey(.9,760);}},
  wheat:{img:'wheat',x:1290,y:975,s:1.1,T:2.2,go:()=>{lst([.3],'blow');lst([1.4],'hop');}}},
 fgo:()=>{lst([.3,.75,1.2,1.65,2.1,2.55,3,3.45],'wood',300);ahey(3.8,760);lst([4.6],'win');},
 draw(A){const b=A.e('bro'),s=A.e('sis'),o=A.e('mom'),w=A.e('wheat'),f=A.f;
  A.sc('sp','sparrow',672,765,.85,{id2:'sparrow.b',hop:34,fx:['tweet']});A.sc('sc','scare',1205,742,.68,{id2:'scare.b',hop:14,fx:['wood']});A.seek();
  const wk=(e)=>m(e,.2,2.1)?e:m(f,.2,4)?f:-1,kb=wk(b),ks=wk(s);
  A.item('wheat',{id:m(w,.2,1.3)?alt(w,3,'wheat.l','wheat.r'):m(f,.4,4)?alt(f,2,'wheat.l','wheat.r'):0});
  A.item('mom',{id:m(o,.2,2)?alt(o,3,'m.wave2','m.wave'):kb>=0&&f>0?alt(f,3,'m.wave2','m.wave'):0,dy:-hopA(f,.3,4,8,14)});
  A.item('sis',{id:ks>=0?alt(ks,4,'s.bA','s.bB'):0,dy:-hopA(s,.2,2.1,4,20)-hopA(f,.3,4,8,20)});
  A.item('bro',{id:kb>=0?alt(kb,4,'b.wB','b.wA'):0,dy:-hopA(b,.2,2.1,4,18)-hopA(f,.3,4,8,18)});
  if(kb>=0&&A.on('bro'))puffs(A,778,970,kb,.3,kb===f?4:2.1,'dust',.6);
  word(A,'一二！一二！',980,330,hump(1,1.3,4,4.8,f),52,...gold);}},
// 3 一起來玩嘛
{bg:'bg.3',FT:5.6,sk:{...M,x:1200,y:1005,s:.82},
 st:{hopper:{img:'h.wave',x:790,y:986,s:.84,T:2.4,go:()=>{chirp(.3);lst([.9],'hop');}},
  bro:{img:'b.stand',x:1090,y:990,s:.95,T:2.4,go:()=>{ahey(.3,520);ahey(1.3,480);}},
  bottle:{img:'bot',x:945,y:1000,s:.92,ts:1.1,T:2.2,go:()=>{lst([.3],'pop');lst([.8],'water');}},
  shroom:{img:'mush',x:1260,y:996,s:1,T:2.2,go:()=>{lst([.3],'dip');lst([.9],'pop');}}},
 fgo:()=>{tune(.3,SONG);chirp(.6);ahey(2.6,480);ahey(3.3,520);lst([4.8],'win');},
 draw(A){const h=A.e('hopper'),b=A.e('bro'),o=A.e('bottle'),u=A.e('shroom'),f=A.f;
  A.sc('bd','sparrow',905,362,.9,{id2:'sparrow.b',hop:30,fx:['tweet']});A.sc('sn','snail',640,615,.8,{id2:'snail.b',hop:14,fx:['note']});A.seek();
  A.item('shroom',{id:m(u,.3,.9)||m(f,1,1.5)?'mush.b':0,dy:-hopA(u,.9,1.6,1,30)});
  const dance=m(f,.3,2.4);
  A.item('hopper',{id:m(h,.2,2)?alt(h,2.6,'h.wave','h.sing'):dance?alt(f,2.4,'h.dance1','h.dance2'):m(f,2.4,4.6)?'h.sing':0,dy:-hopA(h,.9,1.6,1,40)-hopA(f,.3,2.4,4,30)});
  if(A.on('hopper'))notes(A,800,620,f,.3,2.4);
  A.item('bro',{id:m(b,.2,1.2)?alt(b,3,'b.no','b.no2'):m(b,1.2,2.2)?'b.point':m(f,2.2,3.6)?alt(f,3,'b.no','b.no2'):m(f,3.6,5)?'b.point':0});
  A.item('bottle',{id:m(o,.3,1.8)?'bot.o':0,dy:-hopA(o,.3,.8,1,26)});
  word(A,'來玩嘛！',820,470,hump(.5,.8,2.2,2.6,f),52,...leafc);word(A,'要先存糧食！',1080,400,hump(2.8,3.1,4.8,5.4,f),48,...gold);}},
// 4 地下的家
{bg:'bg.4',FT:5.4,sk:{...M,x:712,y:998,s:.75},
 st:{sack:{img:'sack',x:780,y:870,s:1,T:2.2,go:()=>{lst([.3],'hop');lst([.7,.85,1],'wood',700);}},
  berry:{img:'basket',x:1244,y:870,s:1.08,T:2.2,go:()=>{lst([.3],'pop');lst([1.1],'wood',420);}},
  sis:{img:'s.grain',x:1000,y:978,s:.95,T:2.4,go:()=>{lst([.3],'blip');lst([1.4],'wood',500);}},
  lamp:{img:'lamp',x:1000,y:392,s:.92,T:2.4,go:()=>{lst([.3],'bell');lst([1.1],'wood',600);}}},
 fgo:()=>{lst([.3],'note',523);lst([.9],'note',659);lst([1.5],'note',784);ahey(2.2,1000);lst([4.6],'win');},
 draw(A){const k=A.e('sack'),b=A.e('berry'),s=A.e('sis'),l=A.e('lamp'),f=A.f;
  A.sc('wm','worm',700,235,1,{id2:'worm.b',hop:14,fx:['blip']});A.sc('bt','beetle',1318,262,1,{id2:'beetle.b',hop:22,fx:['clank']});A.seek();
  const lit=m(l,.2,2.1)||f>.2;
  if(A.on('lamp')){fade(A,lit?hump(.2,.6,1.8,2.2,l):0,()=>A.put('glow',1000,398,2.6));fade(A,ss(.2,1.2,f),()=>A.put('glow',1000,398,3.4));}
  const sw=wig(l,.2,2.2,13,7)+wig(f,.3,3,7,5),o=spin(sw,86);
  A.item('lamp',{id:lit?'lamp.b':0,r:sw,dx:o.dx,dy:o.dy});
  A.item('sack',{id:m(k,.3,.7)||m(k,.9,1.2)||m(f,1,1.4)||m(f,1.8,2.2)?'sack.b':0,dy:-hopA(k,.3,1.5,2,30)});
  A.item('berry',{id:m(b,.3,1)||m(f,1.4,2)||m(f,2.4,3)?'basket.b':0,k:1+.07*arc(.25,.55,b)});
  A.item('sis',{id:m(s,.3,1.8)?'s.grainup':m(f,1.6,4.4)?alt(f,2,'s.grainup','s.grain'):0,dy:-hopA(s,.3,1.8,2,26)-hopA(f,1.6,4.4,5,30)});
  if(A.on('sis')&&A.on('sack'))sparks(A,780,720,f,1,3,90);
  word(A,'裝得滿滿的！',1000,180,hump(1.6,1.9,4.4,5,f),52,...gold);}},
// 5 月光舞會
{bg:'bg.5',FT:5.6,sk:{...M,x:700,y:1004,s:.82},
 st:{hopper:{img:'h.dance1',x:985,y:976,s:.84,T:2.6,go:()=>{tune(.2,SONG);lst([.4,1.2],'hop');}},
  moon:{img:'moon',x:1220,y:252,s:1,T:2.6,go:()=>{lst([.4],'puff');lst([1.4],'bell');}},
  fly:{img:'ffly',x:744,y:580,s:1.15,T:2.6,go:()=>{lst([.3,.8,1.3],'note',1320);}},
  bell:{img:'bell',x:1262,y:1002,s:1,T:2.4,go:()=>{lst([.3],'bell');lst([.8],'note',880);lst([1.3],'note',1047);}}},
 fgo:()=>{tune(.3,[...SONG,...SONG]);chirp(3.4);lst([4.8],'win');},
 draw(A){const h=A.e('hopper'),o=A.e('moon'),y=A.e('fly'),l=A.e('bell'),f=A.f;
  A.sc('fr','frog',1160,858,.82,{id2:'frog.b',hop:30,fx:['quack']});A.sc('s1','star',822,200,1,{id2:'star.b',hop:14,fx:['bell']});A.sc('s2','star',1066,118,.8,{id2:'star.b',hop:14,fx:['bell']});A.seek();
  const d=m(h,.2,2.3)?h:m(f,.3,4.8)?f:-1;
  A.item('bell',{id:m(l,.2,2)?['bell.a','bell.b','bell.c'][Math.floor(l*4)%3]:m(f,.4,4.6)?['bell.a','bell.b','bell.c'][Math.floor(f*3)%3]:0});
  A.item('hopper',{id:d>=0?alt(d,2.6,'h.dance1','h.dance2'):0,dy:-(d>=0?Math.abs(Math.sin(d*7))*36*hump(.2,.5,d===f?4.5:2,d===f?4.8:2.3,d):0),dx:d>=0?Math.sin(d*2.6)*30*hump(.2,.5,d===f?4.5:2,d===f?4.8:2.3,d):0});
  if(A.on('hopper'))notes(A,985,640,d,.2,d===f?4.8:2.3);
  A.item('moon',{id:m(o,.3,1.7)||m(f,3.4,4.8)?'moon.b':0,r:wig(o,.2,2.2,9,5)});
  if(A.on('moon')&&m(o,.8,2.4))fade(A,hump(.8,1,2,2.4,o),()=>A.put('zz',1340-0,200-(o-.8)*30,1));
  const q=m(y,.2,2.4)?(y-.2)/2.2*Math.PI*2:m(f,.3,4.8)?(f-.3)/4.5*Math.PI*4:0;
  A.item('fly',{id:m(y,.2,2.4)?alt(y,6,'ffly.b','ffly'):m(f,.3,4.8)?alt(f,6,'ffly.b','ffly'):0,dx:Math.sin(q)*100,dy:-(1-Math.cos(q))*50});
  if(f>0)for(let i=0;i<5;i++){const k=((f*.5)+i*.2)%1;fade(A,Math.sin(k*Math.PI)*hump(.3,.8,4.6,5.4,f),()=>A.put('fly',700+i*150+Math.sin(f*2+i)*30,700-k*180,1.6));}
  word(A,'明天再說吧！',980,420,hump(3.2,3.5,4.9,5.5,f),50,...blue);}},
// 6 秋天到了
{bg:'bg.6',FT:5.4,sk:{...M,x:1345,y:1002,s:.82},
 st:{mom:{img:'m.aA',x:756,y:984,s:.93,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'hop');}},
  cart:{img:'cart',x:944,y:996,s:.9,T:2.2,go:()=>{lst([.3,.6,.9],'creak');lst([1.1],'wood',500);}},
  hopper:{img:'h.sleep',x:1186,y:840,s:.86,T:2.8,go:()=>{lst([.4,1.5],'puff');}},
  leaf:{img:'leaf',x:866,y:420,s:.9,T:2.8,go:()=>{lst([.3],'blow');lst([2.2],'blip');}}},
 fgo:()=>{lst([.3,.7,1.1,1.5,1.9],'hop');lst([.5,1.4],'creak');lst([3],'puff');lst([4.6],'win');},
 draw(A){const o=A.e('mom'),r=A.e('cart'),h=A.e('hopper'),l=A.e('leaf'),f=A.f;
  A.sc('sq','squirrel',716,338,.78,{id2:'squirrel.b',hop:20,fx:['squeak']});A.sc('fl','fall',1070,590+Math.sin(A.t*1.3)*8,1.2,{id2:'fall2',hop:70,fx:['blow']});A.seek();
  const wk=m(o,.2,2.1)?o:m(f,.3,3.4)?f:-1;
  A.item('cart',{id:m(r,.3,1.6)?alt(r,6,'cart.b','cart'):m(f,.4,3)?alt(f,6,'cart.b','cart'):0,dx:wig(r,.2,1.8,14,7)+wig(f,.4,3.2,12,6)});
  A.item('mom',{id:wk>=0?alt(wk,4,'m.aB','m.aA'):0,dy:-hopA(o,.2,2.1,4,20)-hopA(f,.3,3.4,7,20)-hopA(f,3.5,4.6,2,36)});
  const br=m(h,.2,2.6)?h:m(f,.3,5)?f:-1,puff=br>=0?.5-.5*Math.cos(br*4.6):0;
  A.item('hopper',{id:br>=0&&puff>.55?'h.sleep2':0,r:m(f,2.6,3.6)?Math.sin((f-2.6)*Math.PI*2)*-5:0,k:1+puff*.02});
  if(A.on('hopper')&&br>=0){const a=hump(.2,.4,br===f?4.6:2.2,br===f?5:2.6,br);fade(A,a,()=>A.put('snore',1294,802,.6+puff*.8));fade(A,a,()=>A.put('zz',1254+Math.sin(br*3)*10,680-((br*40)%80),1.1));}
  const fall=m(l,.2,2.4)?l-.2:-1,u=fall>=0?ss(0,1,fall)*(1-ss(1.3,2.2,fall)):0;
  A.item('leaf',{id:m(f,.5,4.4)?alt(f,1.2,'leaf.b','leaf'):m(l,.3,2)?alt(l,3,'leaf.b','leaf'):0,dy:u*260,dx:Math.sin(fall*5)*70*u,r:fall>=0?360*ss(.1,2.1,fall):wig(f,.5,4,14,4)});
  word(A,'快快快！',840,620,hump(.8,1.1,2.4,2.8,f),48,...gold);word(A,'呼嚕……',1200,600,hump(3,3.3,4.6,5.2,f),50,...blue);}},
// 7 下雪了
{bg:'bg.7',FT:5.6,sk:{...M,x:1035,y:1003,s:.8},dark:1,
 st:{cloud:{img:'cloud',x:778,y:240,s:.95,T:2.6,go:()=>{lst([.3],'blow');lst([1],'blow');lst([1.8],'bell');}},
  hopper:{img:'h.cold',x:860,y:986,s:.84,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',800);ahey(1.6,420);}},
  door:{img:'door',x:1216,y:984,s:.74,ts:1.1,T:2.6,go:()=>{lst([.3],'creak');lst([1.8],'wood',200);}},
  bird:{img:'bird',x:1140,y:624,s:.82,ts:1.1,T:2.4,go:()=>{lst([.3,.7],'tweet');}}},
 fgo:()=>{lst([.3],'blow');lst([1.3],'blow');lst([2.3],'blow');lst([1.8,2.2,2.6,3],'wood',800);lst([4.8],'win');},
 draw(A){const d=A.e('cloud'),h=A.e('hopper'),o=A.e('door'),b=A.e('bird'),f=A.f;
  A.sc('sm','snowman',678,884,.8,{id2:'snowman.b',hop:14,fx:['bell']});A.sc('mk','smoke',1292,688+Math.sin(A.t*1.2)*5,.85,{id2:'smoke.b',hop:30,fx:['puff']});A.seek();
  const open=m(o,.3,1.9);
  if(A.on('door'))fade(A,open?hump(.3,.6,1.6,1.9,o):0,()=>A.put('glow',1216,930,2.1));
  A.item('door',{id:open?'door.o':0});
  A.item('bird',{id:m(b,.3,1.9)?'bird.p':m(f,1.6,4.6)?alt(f,1.6,'bird.p','bird'):0,dy:-hopA(b,.3,.9,1,30)});
  const sh=m(h,.2,2.1)?h:m(f,1,4.8)?f:-1;
  A.item('hopper',{id:sh>=0?alt(sh,2,'h.cold2','h.cold'):0,dx:sh>=0?Math.sin(sh*38)*5*hump(.2,.4,sh===f?4.4:1.8,sh===f?4.8:2.1,sh):0});
  if(A.on('hopper')&&sh>=0){const a=hump(.3,.6,sh===f?4.4:1.8,sh===f?4.8:2.1,sh)*(.6+.4*Math.sin(sh*9));fade(A,a,()=>A.put('shiver',728,830,1.2));fade(A,a,()=>A.put('shiver',994,830,1.2,180));}
  A.item('cloud',{id:m(d,.3,2)?'cloud.b':m(f,.3,4.6)?alt(f,1.2,'cloud.b','cloud'):0,k:1+.08*arc(.3,1,d)+.08*arc(1,1.8,d)});
  if(A.on('cloud'))snowfall(A,778,310,280,420,d,.4,2.5);
  if(f>0)snowfall(A,1000,180,700,720,f,.2,5.6);
  word(A,'好冷呀！',900,520,hump(2,2.3,4.6,5.2,f),56,...blue);}},
// 8 肚子咕嚕嚕
{bg:'bg.8',FT:5.4,sk:{...M,x:1346,y:1002,s:.82},dark:1,
 st:{hopper:{img:'h.hungry',x:930,y:986,s:.84,T:2.6,go:()=>{lst([.3],'tummy');lst([1.6],'puff');}},
  violin:{img:'violin',x:770,y:984,s:.85,T:2.2,go:()=>{lst([.3],'note',392);lst([.8],'note',330);}},
  shell:{img:'shell',x:1124,y:996,s:1.08,T:2.4,go:()=>{lst([.4],'wood',300);lst([1.6],'wood',260);}},
  dry:{img:'dry',x:1282,y:1000,s:1.1,T:2.8,go:()=>{lst([.3],'blow');lst([2.2],'blip');}}},
 fgo:()=>{lst([.4],'tummy');lst([2],'puff');lst([2.6],'tummy');lst([4.6],'win');},
 draw(A){const h=A.e('hopper'),v=A.e('violin'),s=A.e('shell'),d=A.e('dry'),f=A.f;
  A.sc('cr','crow',806,346,.9,{id2:'crow.b',hop:26,fx:['quack']});A.sc('ho','hole',646,650,.85,{id2:'hole.b',hop:10,fx:['squeak']});A.seek();
  A.item('violin',{id:m(v,.3,.55)||m(v,.8,1.05)?'violin.b':0,r:wig(v,.3,1.7,3,20)});
  if(A.on('violin'))notes(A,770,900,v,.4,1.9);
  A.item('hopper',{id:m(h,.2,1.4)?'h.hungry':m(h,1.4,2.4)?'h.sigh':m(f,1.8,3)?'h.sigh':0,r:wig(h,.2,1.3,2.4,12)+wig(f,.4,1.6,2.4,12)+wig(f,2.6,4.4,2.4,12)});
  if(A.on('hopper')){const g=m(h,.2,1.4)?hump(.2,.4,1.1,1.4,h):m(f,.3,1.7)?hump(.3,.5,1.4,1.7,f):hump(2.6,2.8,4.2,4.6,f);fade(A,g,()=>A.put('tummy',864+Math.sin(A.t*20)*4,905,1.2));fade(A,g,()=>A.put('tummy',1000-Math.sin(A.t*20)*4,880,1));puffs(A,964,800,h,1.5,2.5,'dust',.5);}
  const fl=m(s,.3,1.9),up=fl?ss(.3,.7,s)-ss(1.5,1.9,s):0;
  A.item('shell',{id:fl&&s>.5&&s<1.7?'shell.b':0,dy:-hopA(s,.3,.7,1,70)-hopA(s,1.5,1.9,1,70)-hopA(f,3,3.5,1,30)});
  if(A.on('shell')&&m(s,.7,1.6))fade(A,hump(.7,.9,1.3,1.6,s),()=>A.put('q',1126,860,1.4));
  const gone=m(d,.3,2.4);A.item('dry',{id:gone?'dry.n':0,r:wig(d,.1,.8,5,12)+wig(f,.4,3,4,6)});
  if(A.on('dry')&&gone){const e=d-.3,dn=ss(0,.9,e),back=ss(1.2,2.05,e);A.put('petal',lerp(1247,1200,dn*(1-back))+Math.sin(e*7)*14*(1-back),lerp(890,985,dn*(1-back)),1.1,lerp(-22,100,dn*(1-back)));}
  word(A,'咕嚕咕嚕',900,520,hump(.5,.8,2,2.4,f),52,...gold);word(A,'好餓呀……',900,520,hump(3,3.3,4.6,5.2,f),52,...blue);}},
// 9 曬麥子
{bg:'bg.9',FT:5.4,sk:{...M,x:1348,y:1000,s:.72},
 st:{mom:{img:'m.rake1',x:742,y:962,s:.98,T:2.4,go:()=>{lst([.3,.9,1.5],'heave');}},
  mat:{img:'mat',x:1000,y:980,s:1,T:2.2,go:()=>{lst([.3],'hop');lst([.5,.65,.8],'wood',700);}},
  bro:{img:'b.pour',x:1232,y:976,s:.92,T:2.4,go:()=>{lst([.4,.7,1,1.3],'wood',650);}},
  sun:{img:'wsun',x:1236,y:234,s:.88,T:2.4,go:()=>{lst([.3,.6,.9],'bell');}}},
 fgo:()=>{lst([.3,1.1,1.9],'heave');lst([2.4],'bell');ahey(3.2,720);lst([4.6],'win');},
 draw(A){const o=A.e('mom'),t=A.e('mat'),b=A.e('bro'),s=A.e('sun'),f=A.f;
  A.sc('ic','ice',742,566,.8,{id2:'ice.b',hop:8,fx:['bell']});A.sc('cl','clump',1312,554,.8,{id2:'clump.b',hop:10,fx:['puff']});A.seek();
  const up=m(t,.3,1.5)||m(f,1.4,4.6);
  A.item('mat',{id:up&&Math.floor(Math.max(t,f)*3)%2===0?'mat.b':0});
  if(A.on('mat')){puffs(A,1000,920,t,.5,2.2,'steamw',.8);if(f>0)for(const[x,a]of[[920,.4],[1080,.9],[1000,1.5]])puffs(A,x,900-ss(a,a+3,f)*180,f,a,a+3.4,'steamw',1);}
  const rk=m(o,.2,2.1)?o:m(f,.3,3.6)?f:-1;A.item('mom',{id:rk>=0?alt(rk,2.4,'m.rake1','m.rake2'):0});
  A.item('bro',{id:m(b,.2,2)?alt(b,3,'b.pour2','b.pour'):m(f,.3,3)?alt(f,2,'b.pour2','b.pour'):0,r:wig(b,.3,2,4,16),dy:-hopA(f,3,4.6,3,30)});
  A.item('sun',{id:m(s,.3,2)||m(f,.4,4.8)?'wsun.b':0,k:1+.07*arc(.3,1.3,s),r:wig(s,.2,2,5,6)});
  if(A.on('sun'))sparks(A,1236,234,s,.3,2.2,135);
  word(A,'嗯，好香呀！',960,400,hump(2.2,2.5,4.6,5.2,f),56,...gold);}},
// 10 可以分我嗎
{bg:'bg.10',FT:5.6,sk:{...M,x:1350,y:1002,s:.75},
 st:{hopper:{img:'h.shy',x:790,y:988,s:.84,T:2.4,go:()=>{ahey(.3,460);ahey(1,400);}},
  mom:{img:'m.ask',x:1028,y:988,s:1,T:2.4,go:()=>{ahey(.3,640);ahey(.7,780);}},
  sis:{img:'s.peek',x:1232,y:990,s:.88,T:2.2,go:()=>{lst([.3],'blip');ahey(.8,1000);}},
  memory:{img:'mem',x:858,y:448,s:1.05,T:2.8,go:()=>{lst([.2],'puff');tune(.5,SONG);}}},
 fgo:()=>{tune(.3,[523,659,784]);ahey(2.2,440);ahey(2.8,380);lst([4.8],'win');},
 draw(A){const h=A.e('hopper'),o=A.e('mom'),s=A.e('sis'),r=A.e('memory'),f=A.f;
  A.sc('pk','peek',1192,516,.9,{id2:'peek.b',hop:14,fx:['squeak']});A.sc('pl','pile',660,940,.75,{id2:'pile.b',hop:26,fx:['pop']});A.seek();
  A.item('memory',{id:m(r,.2,2.6)?alt(r,3,'mem.b','mem'):m(f,.2,2)?alt(f,3,'mem.b','mem'):0,dy:(A.on('memory')?Math.sin(A.t*1.3)*5:0)-12*arc(.1,.7,r),k:1+.06*arc(.1,.6,r)});
  if(A.on('memory'))notes(A,880,320,r,.4,2.6);
  A.item('hopper',{id:m(h,.2,1.2)?alt(h,4,'h.shy','h.sigh'):m(h,1.2,2.2)?'h.shy2':m(f,2,4.8)?'h.shy2':0});
  A.item('mom',{id:m(o,.3,1.9)?alt(o,1.6,'m.ask','m.stand'):m(f,.3,1.8)?'m.stand':0});
  if(A.on('mom'))fade(A,m(o,.4,2)?hump(.4,.6,1.7,2,o):0,()=>A.put('q',1130,722-Math.sin(o*6)*8,1.6));
  A.item('sis',{id:m(s,.3,1.8)?alt(s,2.4,'s.peek','s.stand'):m(f,2.4,4.8)?'s.peek':0,dy:-hopA(s,.3,1.8,3,24)});
  word(A,'我忘了存糧食……',950,620,hump(2.4,2.7,4.8,5.4,f),48,...blue);}},
// 11 分給你吃
{bg:'bg.11',FT:6,sk:{...M,x:1346,y:1002,s:.75},
 st:{mom:{img:'m.offer',x:1152,y:976,s:1.02,T:2.4,go:()=>{ahey(.3,700);ahey(.8,860);}},
  hopper:{img:'h.eat',x:778,y:978,s:.84,T:2.8,go:()=>{lst([.6,1,1.4],'gulu',2);lst([2],'hey',600);}},
  pot:{img:'potS',x:970,y:846,s:1,T:2.4,go:()=>{lst([.3,.6,.9],'clank');lst([1.2],'water');}},
  bread:{img:'bread',x:1298,y:866,s:.82,ts:1.1,T:2.2,go:()=>{lst([.3],'pop');lst([1],'wood',300);}}},
 fgo:()=>{tune(.3,[523,659,784,1047]);lst([1.8],'gulu',3);ahey(3,800);lst([5],'win');},
 draw(A){const o=A.e('mom'),h=A.e('hopper'),p=A.e('pot'),b=A.e('bread'),f=A.f;
  A.sc('ck','clock',886,575,.85,{id2:'clock.b',hop:12,fx:['bell']});A.sc('jr','jar',1240,640,.85,{id2:'jar.b',hop:26,fx:['clank']});A.seek();
  const boil=m(p,.2,2.1)||m(f,.3,4.8);
  A.item('pot',{id:boil&&Math.floor(Math.max(p,f)*5)%2===0?'pot.l':0,dx:wig(p,.2,1.8,3,30)});
  if(A.on('pot')){if(boil&&Math.floor(Math.max(p,f)*5)%2===0)A.put('lid',970,780-Math.abs(Math.sin(Math.max(p,f)*16))*26,.96,Math.sin(Math.max(p,f)*11)*8);puffs(A,970,740,p,.3,2.4,'steam',1);if(f>0){puffs(A,940,740,f,.3,3,'steam',1);puffs(A,1000,720,f,2.2,5,'steam',1);}}
  A.item('mom',{id:m(o,.3,1.9)?'m.offer2':m(f,.4,2.6)?alt(f,1.6,'m.offer2','m.offer'):0,dx:-28*hump(.2,.6,1.5,2,o),dy:-hopA(o,.3,1,1,14)});
  const eat=m(h,.3,2.5)?h:m(f,1.4,4.2)?f-1.4:-1;
  A.item('hopper',{id:eat>=0&&eat>.4&&eat<1.7?'h.sip':0,dy:-hopA(f,4.2,5.4,2,26)});
  if(A.on('hopper')){hearts(A,790,640,f,3,5.8);puffs(A,780,800,h,1.9,2.8,'steam',.6);}
  A.item('bread',{id:m(b,.3,1.4)?'bread.b':0,dy:-hopA(b,.3,1.4,2,36)-hopA(f,3,3.8,1,30)});
  word(A,'快進來！',1100,420,hump(.4,.7,2,2.4,f),52,...gold);word(A,'謝謝你們！',860,420,hump(3,3.3,5.2,5.8,f),52,...leafc);}},
// 12 明年一起搬
{bg:'bg.12',FT:6,sk:{...M,x:1122,y:1005,s:.68},
 st:{hopper:{img:'h.carry1',x:786,y:986,s:.84,T:2.6,go:()=>{lst([.3,.75,1.2,1.65],'hop');tune(.4,[523,659,784,880]);}},
  sis:{img:'s.clap',x:1036,y:990,s:.84,T:2.2,go:()=>{lst([.2,.5,.8,1.1],'wood',900);ahey(1.4,1000);}},
  bro:{img:'b.bA',x:1228,y:986,s:.9,T:2.4,go:()=>{lst([.3,.7,1.1,1.5],'blip');}},
  rainbow:{img:'rainbow',x:1000,y:452,s:1.5,T:2.4,go:()=>{[523,587,659,698,784,880,988].forEach((n,i)=>lst([.2+i*.18],'note',n));}}},
 fgo:()=>{tune(.3,[...SONG,...SONG]);lst([.3,.75,1.2,1.65,2.1,2.55,3,3.45],'wood',300);lst([5],'win');},
 draw(A){const h=A.e('hopper'),s=A.e('sis'),b=A.e('bro'),r=A.e('rainbow'),f=A.f;
  A.sc('bf','bf',706,556+Math.sin(A.t*2)*9,.7,{id2:'bf2',hop:60,fx:['note']});A.sc('be','bee',1290,590+Math.cos(A.t*2.4)*9,.8,{id2:'bee2',hop:60,fx:['blip']});A.seek();
  A.item('rainbow',{k:1+.06*arc(.3,1,r)+.06*arc(1,1.8,r)});if(A.on('rainbow')){sparks(A,1000,330,r,.3,2.2,250);sparks(A,1000,330,f,2,5.6,270);}
  const wk=(e,T)=>m(e,.2,T)?e:m(f,.3,4.6)?f:-1,kh=wk(h,2.3),kb=wk(b,2.1);
  A.item('hopper',{id:kh>=0?alt(kh,3,'h.carry2','h.carry1'):0,dy:-hopA(h,.2,2.3,4,26)-hopA(f,.3,4.6,8,24)});
  if(A.on('hopper'))notes(A,800,640,kh,.2,kh===f?4.6:2.3);
  A.item('sis',{id:m(s,.2,1.8)?alt(s,4,'s.clap2','s.clap'):m(f,.3,4.6)?alt(f,3,'s.clap2','s.clap'):0,dy:-hopA(s,.4,1.8,3,40)-hopA(f,.6,4.6,7,34)});
  A.item('bro',{id:kb>=0?alt(kb,4,'b.bB','b.bA'):0,dy:-hopA(b,.2,2.1,4,18)-hopA(f,.3,4.6,8,18)});
  word(A,'一起搬！',1000,560,hump(.8,1.1,2.6,3,f),52,...gold);word(A,'啦啦啦！',820,520,hump(3.4,3.7,5.2,5.8,f),52,...leafc);}}
]});}

START();
