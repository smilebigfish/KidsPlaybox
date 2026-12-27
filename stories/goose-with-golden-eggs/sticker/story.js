// 《下金蛋的鵝》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 goose.js、folk.js、things.js、bg.js
// 規矩：角色不轉零件，換整張姿勢
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*46,y-k*180,.7+k*.4));}};
const steam=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('steam',x+(i-1)*34+Math.sin(k*6+i)*8,y-k*60,.55+k*.4));}};
const fallP=(A,t,a,b,id,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-i*.14)/(b-a-1));if(k<=0||k>=1)return;fade(A,hump(0,.1,.8,1,k),()=>A.put(id,x+Math.sin(k*8+i)*36,lerp(y0,y1,k),1.1,Math.sin(k*7+i*2)*60));});};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const drops=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.4+i/6)%1,d=i<3?-1:1,j=i%3;fade(A,hump(a,a+.1,b-.2,b,t)*(1-k*k),()=>A.put('drop',x+d*(20+k*r*(.6+j*.3)),y-Math.sin(k*Math.PI)*(40+j*24)+k*30,.7,d*k*60));}};
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
const M={img:'snail',hap:'snail.h'},sk=(x,y,s=.6)=>({...M,x,y,s});
const cloud=(A,n,x,y,s=.5)=>A.sc(n,'cl',x+Math.sin(A.t*.1+x)*14,y,s,{id2:'cl.b',hop:20,fx:['puff']});
const bird=(A,n,x,y,s=.6)=>A.sc(n,'bird',x,y,s,{hop:40,fx:['tweet'],id2:'bird.b'});
const bfly=(A,n,x,y,s=.6)=>A.sc(n,'bf',x,y+Math.sin(A.t*2+x)*6,s,{id2:'bf2',hop:40,fx:['blip']});
const sun=(A,n,x,y,s=.55)=>A.sc(n,'sun',x,y,s,{swing:12,fx:['bell']});
const ffly=(A,n,x,y,s=.6)=>A.sc(n,'ff',x+Math.sin(A.t*.8+x)*10,y+Math.sin(A.t*1.3+y)*8,s,{id2:'ff.2',hop:30,fx:['bell']});
const star=(A,n,x,y,s=1)=>A.sc(n,'spark',x,y,s,{hop:20,fx:['bell']});
const flap=(e,sp,u,d)=>Math.floor(e*sp)%2?d:u;
const path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const grain=(A,t,a,b,x0,y0,x1,y1)=>{if(!m(t,a,b))return;for(let i=0;i<10;i++){const k=((t-a)*1.5+i/10)%1;fade(A,hump(a,a+.2,b-.3,b,t),()=>A.put('gg.grain',lerp(x0,x1,k)+Math.sin(i*2.6)*16,lerp(y0,y1,k)-Math.sin(k*Math.PI)*70,1,k*140+i*40));}};
const plume=(A,t,a,b,x,y,n=4,fall=170)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=clamp((t-a-i*.18)/(b-a-.8));if(k<=0||k>=1)continue;fade(A,hump(0,.1,.75,1,k),()=>A.put('gg.feather',x+(i-(n-1)/2)*80+Math.sin(k*7+i)*30,y+k*fall,.5,Math.sin(k*6+i*2)*46));}};
BOOK({side:'#dcead8',tray:'#5f86ac',pages:[
// 1 小小的農舍
{bg:'bg.1',FT:5.2,sk:sk(1325,1000),
 st:{man:{img:'fm.stand',x:745,y:978,s:.86,T:2.4,go:()=>{lst([.3],'hey',300);lst([1],'hey',340);}},
  wife:{img:'wi.stand',x:915,y:960,s:.86,T:2.4,go:()=>{lst([.3],'hey',520);lst([1],'laugh');}},
  goose:{img:'go.stand',x:1115,y:990,s:.95,T:2.4,go:()=>{lst([.3,1],'quack');}},
  flower:{img:'sf',x:1285,y:925,s:.95,ts:1.1,T:2.4,go:()=>{lst([.3],'pop');lst([.8],'bell');}}},
 fgo:()=>{lst([.5,1.4],'quack');lst([2],'hey',320);lst([2.4],'hey',520);lst([4.3],'win');},
 draw(A){const a=A.e('man'),w=A.e('wife'),g=A.e('goose'),h=A.e('flower'),f=A.f;
  sun(A,'su',745,170);cloud(A,'c1',1150,220,.55);bird(A,'bd',1240,370,.5);bfly(A,'bf',660,560,.5);A.seek();
  A.item('flower',{id:m(h,.3,2)||m(f,1,9)?'sf.happy':0,r:wig(h,.3,2,9,7)+wig(f,1,4,6,5)});
  A.item('man',{id:m(a,.3,1.9)?flap(a,3,'fm.wave','fm.wave2'):m(f,.3,3.6)?flap(f,3,'fm.wave','fm.wave2'):f>=3.6?'fm.happy':0,dy:-hopA(a,.3,.8,1,16)});
  A.item('wife',{id:m(w,.3,1.9)?'wi.joy':m(f,.8,3.8)?flap(f,2.4,'wi.joy','wi.wave'):f>=3.8?'wi.happy':0,dy:-hopA(w,.3,1.7,2,34)-hopA(f,.8,3.4,3,30)});
  A.item('goose',{id:m(g,.3,1.9)?flap(g,5,'go.flap','go.honk'):m(f,.3,3.4)?flap(f,5,'go.flap','go.flapd'):f>=3.4?'go.happy':0,dy:-hopA(g,.3,1.7,2,40)-hopA(f,.3,3.4,3,46)});
  if(A.on('man'))word(A,'早安！',760,480,hump(2.2,2.5,4.4,5,f),52,...gold);if(A.on('goose'))word(A,'嘎嘎！',1120,680,hump(.3,.6,1.7,2.2,g),48,...blue);}},
// 2 金色的蛋
{bg:'bg.2',FT:5.4,sk:sk(1322,1002),
 st:{goose:{img:'gr.sit',x:935,y:952,s:.95,T:2.4,go:()=>{lst([.3],'quack');lst([1.2],'quack');}},
  egg:{img:'gg.egg',x:1085,y:990,s:1,ts:1.45,T:2.4,go:()=>{lst([.3],'hop');lst([.8,1.2],'bell');}},
  man:{img:'fm.stand',x:1248,y:975,s:.82,T:2.6,go:()=>{lst([.3],'hey',300);lst([1.2],'hey',460);}},
  sparrow:{img:'s.sit',x:732,y:884,s:.85,ts:1.15,T:2.4,go:()=>{lst([.3,.6,1.1],'tweet');}}},
 fgo:()=>{lst([.4],'hey',460);lst([1.2,1.6],'bell');lst([2.2],'quack');lst([4.4],'win');},
 draw(A){const g=A.e('goose'),h=A.e('egg'),a=A.e('man'),p=A.e('sparrow'),f=A.f;
  A.sc('lt','lt',760,230,.75,{id2:'lt.on',swing:12,fx:['bell']});A.seek();
  A.put('gg.nest',935,958,1);
  A.item('goose',{id:m(g,.3,1.9)?flap(g,3,'gr.sitlay','gr.sit'):m(f,.3,1.6)?'gr.sit':f>=1.6?'gr.sithappy':0,dy:-hopA(g,.3,1,1,22)-hopA(f,2,3.4,2,20)});
  if(A.on('goose'))A.put('gg.nestf',935,958,1);
  A.item('sparrow',{id:m(p,.3,1.8)||m(f,1.4,3.6)?flap(Math.max(p,f),6,'s.flap','s.chirp'):f>=3.6?'s.chirp':0,dy:-hopA(p,.3,1.5,2,40)-hopA(f,1.4,3.4,3,36)});
  A.item('egg',{id:m(h,.3,2)||m(f,.3,9)?'gg.egg.b':0,dy:-hopA(h,.3,1.6,3,56)-hopA(f,.4,2,3,46),k:1+.06*hump(.3,.7,1.6,2,h)});
  A.item('man',{id:m(a,.3,2.2)?'fm.wow':m(f,.3,1.2)?'fm.wow':m(f,1.2,9)?'fm.joy':0,dy:-hopA(a,.3,.9,1,24)-hopA(f,1.3,3.6,3,34)});
  if(A.on('egg'))sparks(A,1085,945,h,.3,2.2,75);
  if(A.on('egg'))sparks(A,1085,945,f,.6,3.4,100);
  if(A.on('man'))word(A,'好重喔！',1230,480,hump(.6,.9,1.9,2.4,a),44,...sage);
  word(A,'金蛋！',1000,590,hump(1.2,1.5,4.6,5.2,f),66,...gold);}},
// 3 一天一顆
{bg:'bg.3',FT:5.8,sk:sk(1325,1000),
 st:{goose:{img:'gr.stand',x:766,y:978,s:.93,T:2.6,go:()=>{lst([.3],'quack');lst([1.4],'pop');}},
  basket:{img:'gg.basket',x:940,y:992,s:1,ts:1.1,T:2.4,go:()=>{lst([.3],'wood',300);lst([.7,1,1.3],'note',760);}},
  wife:{img:'wi.stand',x:1105,y:975,s:.86,T:2.4,go:()=>{lst([.4],'hey',480);lst([1.2],'hey',420);}},
  butterfly:{img:'bf',x:1268,y:790,s:.9,ts:1.15,T:2.8,go:()=>{lst([.3,.9,1.5],'blip');}}},
 fgo:()=>{lst([.5],'note',660);lst([1.3],'note',740);lst([2.1],'note',880);lst([3],'quack');lst([4.8],'win');},
 draw(A){const g=A.e('goose'),b=A.e('basket'),w=A.e('wife'),u=A.e('butterfly'),f=A.f;
  sun(A,'su',1270,140);cloud(A,'c1',840,190,.55);bird(A,'bd',720,430,.55);A.seek();
  A.item('goose',{id:m(g,.3,1.3)?flap(g,5,'gr.lay','gr.honk'):m(g,1.3,2.3)?'gr.happy':m(f,.3,2.6)?flap(f,3,'gr.lay','gr.honk'):f>=2.6?'gr.happy':0,dy:-hopA(g,.3,1.3,2,30)-hopA(f,.3,2.6,3,30)});
  A.item('basket',{dy:-hopA(b,.3,1.6,3,30),r:wig(b,.3,1.6,4,18)});
  if(A.on('goose')&&m(g,1.2,2.4)){const k=(g-1.2)/1.2;fade(A,hump(0,.15,.8,1,k),()=>A.put('gg.egg',860,972-Math.sin(k*Math.PI)*60,.62,k*30));}
  A.item('wife',{id:m(w,.3,2.2)?'wi.slow':m(f,2.4,9)?'wi.slow':m(f,.3,2.4)?'wi.clap':0,dy:-hopA(w,.3,.8,1,14)});
  A.item('butterfly',{id:m(u,.2,2.5)||m(f,.3,5)?flap(Math.max(u,f),9,'bf','bf2'):0,dx:(m(u,.3,2.4)?Math.sin((u-.3)*3)*-70:0)+(m(f,.6,4.6)?Math.sin((f-.6)/4*6.283)*-120:0),dy:-hopA(u,.3,2.4,1,140)-hopA(f,.6,4.6,2,150)});
  if(A.on('basket'))[[.5,0],[1.3,1],[2.1,2]].forEach(([t,i])=>{if(m(f,t,9)){const x=[890,942,994][i];sparks(A,x,890-(i===1?16:0),f,t,t+1.4,46);word(A,String(i+1),x,820-(i===1?20:0),hump(t,t+.3,4.8,5.6,f),48,...gold);}});
  word(A,'一天一顆',880,640,hump(2.6,2.9,4.2,4.6,f),50,...blue);word(A,'慢慢來',1100,560,hump(.4,.7,1.9,2.4,w),48,...sage);word(A,'慢慢來',1110,560,hump(3.6,3.9,5.6,6.4,f),48,...sage);}},
// 4 熱鬧的市場
{bg:'bg.4',FT:5.8,sk:sk(668,1002,.55),
 st:{man:{img:'fm.hold',x:745,y:978,s:.86,T:2.4,go:()=>{lst([.3],'hop');lst([1],'bell');}},
  baker:{img:'bk.stand',x:955,y:962,s:.86,T:2.4,go:()=>{lst([.3],'hey',520);lst([1.1],'hey',420);}},
  bread:{img:'gg.loaf',x:1145,y:872,s:.95,ts:1.15,T:2.2,go:()=>{lst([.3],'pop');lst([.8],'puff');}},
  hat:{img:'gg.hat',x:1270,y:982,s:.95,T:2.4,go:()=>{lst([.3],'hop');lst([.9],'bell');}}},
 fgo:()=>{lst([.6],'hop');lst([1.6],'bell');lst([2.4],'pop');lst([3.4],'hop');lst([4.8],'win');},
 draw(A){const a=A.e('man'),k=A.e('baker'),b=A.e('bread'),h=A.e('hat'),f=A.f;
  cloud(A,'c1',760,140,.5);bird(A,'bd',1050,180,.55);sun(A,'su',1250,120,.5);A.seek();
  A.item('baker',{id:m(k,.3,2.1)?'bk.give':m(f,.3,1.4)?'bk.give':m(f,1.4,9)?flap(f,2.4,'bk.wave','bk.wave2'):0,dy:-hopA(k,.3,.9,1,16)});
  A.item('man',{id:m(a,.3,2)?'fm.show':f>=1.8?(f<2.8?'fm.wave':f<3.8?'fm.happy':'fm.joy'):0,dy:-hopA(a,.3,.9,1,20)-hopA(f,3.6,4.8,2,30)});
  const[bx,by]=path(f,[[.6,0,0],[1.7,-290,106]]);
  A.item('bread',{dx:f<0?0:bx,dy:(f<0?0:by)-hopA(b,.3,1.5,2,46)-hopA(f,.6,1.7,1,130)});
  A.item('hat',{id:m(h,.3,2)||m(f,3.4,9)?'gg.hat.b':0,dy:-hopA(h,.3,1.6,2,40)-hopA(f,3.4,4.6,2,40),r:wig(h,.3,1.8,6,10)});
  if(A.on('man')&&f>=1.8){const t=ss(1.8,2.8,f);A.put('gg.egg',lerp(748,1146,t),lerp(820,874,t)-Math.sin(t*Math.PI)*260,.82,t*360);}
  if(A.on('bread'))steam(A,1145,790,b,.3,2.1);if(A.on('man'))sparks(A,745,775,a,.3,2,80);
  if(A.on('man'))word(A,'金蛋換麵包！',890,520,hump(.9,1.2,2.9,3.3,f),46,...gold);word(A,'好香喔！',1140,740,hump(.5,.8,1.8,2.2,b),42,...gold);
  word(A,'謝謝你！',950,520,hump(3.2,3.5,5.4,6.2,f),48,...blue);}},
// 5 好日子來了
{bg:'bg.5',FT:5.4,sk:sk(668,1002),
 st:{man:{img:'fr.stand',x:742,y:976,s:.86,T:2.4,go:()=>{lst([.3],'hey',300);lst([1.1],'laugh');}},
  wife:{img:'wr.stand',x:900,y:952,s:.85,T:2.4,go:()=>{lst([.3],'hey',520);lst([1,1.3],'wood',600);}},
  cake:{img:'gg.cake',x:1055,y:850,s:.82,T:2.4,go:()=>{lst([.3],'pop');lst([1],'bell');}},
  goose:{img:'go.sit',x:1250,y:948,s:.84,T:2.4,go:()=>{lst([.3,1.2],'quack');}}},
 fgo:()=>{lst([.4,1.2],'laugh');lst([2],'quack');lst([2.6],'bell');lst([4.4],'win');},
 draw(A){const a=A.e('man'),w=A.e('wife'),k=A.e('cake'),g=A.e('goose'),f=A.f;
  A.sc('mn','mn',1085,268,.42,{id2:'mn.w',swing:10,fx:['bell']});A.sc('s1','spark',720,330,1.3,{hop:20,fx:['bell']});A.hit('fl',1218,250,134,140,'wood');A.seek();
  A.item('cake',{id:m(k,.3,2)||m(f,.6,9)?'gg.cake.b':0,dy:-hopA(k,.3,1.1,2,20),r:wig(k,.3,1.2,3,16)});
  A.item('man',{id:m(a,.3,2.2)?flap(a,2.2,'fr.joy','fr.wave'):m(f,.3,9)?(f<3.4?'fr.joy':'fr.happy'):0,dy:-hopA(a,.3,1.6,2,26)-hopA(f,.4,3,3,34)});
  A.item('wife',{id:m(w,.3,2.2)?flap(w,5,'wr.clap','wr.clap2'):m(f,.3,3.6)?flap(f,5,'wr.clap','wr.clap2'):f>=3.6?'wr.happy':0,dy:-hopA(w,.3,.9,1,18)});
  A.item('goose',{id:m(g,.3,1.9)?flap(g,3,'go.sitlay','go.siteyes'):m(f,.6,9)?'go.sithappy':0,dy:-hopA(g,.3,1,1,20)-hopA(f,2,3,2,22)});
  if(A.on('cake'))sparks(A,1055,700,k,.3,2,80);if(A.on('man'))hearts(A,960,560,f,1,4.4);notes(A,870,480,f,.6,4);notes(A,1200,520,f,1.2,4.6);
  word(A,'哈哈哈！',890,420,hump(.6,.9,3.6,4.2,f),54,...gold);}},
// 6 越想越多
{bg:'bg.6',FT:5.6,dark:true,sk:sk(905,1002),
 st:{man:{img:'fr.think',x:752,y:978,s:.86,T:2.6,go:()=>{lst([.3],'hey',260);lst([1.3],'hey',300);}},
  think:{img:'gg.think',x:1046,y:520,s:.95,T:2.6,go:()=>{lst([.3],'puff');[.7,1,1.3,1.6].forEach((t,i)=>later(t,()=>play('note',600+i*110)));}},
  candle:{img:'gg.candle',x:1012,y:852,s:.85,ts:1.25,T:2.4,go:()=>{lst([.3],'puff');}},
  egg:{img:'gg.egg',x:1232,y:866,s:1,ts:1.45,T:2.2,go:()=>{lst([.3,.8],'wood',500);}}},
 fgo:()=>{lst([.4],'hey',300);lst([1.6],'hey',420);lst([2],'note',880);lst([2.4],'note',990);lst([2.8],'note',1100);lst([4.6],'win');},
 draw(A){const a=A.e('man'),t=A.e('think'),k=A.e('candle'),h=A.e('egg'),f=A.f;
  A.sc('mn','mn',1262,292,.4,{id2:'mn.w',swing:10,fx:['bell']});star(A,'s1',740,200,1);star(A,'s2',880,150,.8);A.hit('cl',615,235,130,130,'dong');A.seek();
  A.item('candle',{id:m(k,.3,2)||m(f,.4,9)?flap(Math.max(k,f),5,'gg.candle.b','gg.candle'):0});
  A.item('think',{id:m(t,.6,2.3)||m(f,1.4,9)?'gg.think.b':0,k:1+.06*hump(.3,.7,2,2.5,t)+.14*ss(1.4,3,f),dy:A.on('think')?Math.sin(A.t*1.6)*6:0});
  A.item('egg',{r:wig(h,.3,1.8,10,9),dy:-hopA(h,.3,1.1,2,24)});
  A.item('man',{id:m(a,.3,1.3)?'fr.think2':m(a,1.3,2.4)?'fr.think':m(f,.3,1.4)?'fr.think2':m(f,1.4,2.6)?'fr.want':f>=2.6?'fr.want2':0,dy:-hopA(f,2.6,4.4,3,30)});
  word(A,'好慢喔……',790,420,hump(.6,.9,2,2.5,a),44,...blue);word(A,'好多好多！',860,230,hump(2.6,2.9,5.6,6.6,f),60,...gold);}},
// 7 快點生
{bg:'bg.7',FT:5.4,sk:sk(820,1003,.55),
 st:{man:{img:'fr.bang',x:868,y:976,s:.86,T:2.6,go:()=>{[.3,.7,1.1,1.5].forEach(t=>later(t,()=>play('clank')));}},
  goose:{img:'go.stand',x:1122,y:984,s:.9,T:2.4,go:()=>{lst([.3,.9],'quack');lst([.5],'puff');}},
  clock:{img:'gg.clock',x:704,y:800,s:.8,ts:1.05,T:2.4,go:()=>{lst([.3,.9,1.5],'rattle');}},
  mouse:{img:'mu.peek',x:1290,y:990,s:.72,ts:1.25,T:2.4,go:()=>{lst([.3],'squeak');lst([.9],'squeak');}}},
 fgo:()=>{[.3,.7,1.1,1.5,1.9,2.3].forEach(t=>later(t,()=>play('clank')));lst([.8,2],'quack');lst([3],'squeak');lst([4.4],'win');},
 draw(A){const a=A.e('man'),g=A.e('goose'),k=A.e('clock'),u=A.e('mouse'),f=A.f;
  A.sc('lt','lt',700,310,.7,{id2:'lt.on',swing:12,fx:['bell']});A.hit('br',1170,140,190,200,'wood');A.seek();
  A.item('clock',{id:m(k,.3,2.1)||m(f,.3,3)?flap(Math.max(k,f),9,'gg.clock.b','gg.clock'):0,r:wig(k,.3,2.1,9,40)+wig(f,.3,3,9,40),dy:-hopA(k,.3,2,6,14)});
  A.item('man',{id:m(a,.3,2.1)?flap(a,5,'fr.bang2','fr.bang'):m(f,.3,3)?flap(f,5,'fr.bang2','fr.bang'):f>=3?'fr.bang2':0,dy:-hopA(a,.3,2.1,4,12)-hopA(f,.3,3,6,14)});
  A.item('goose',{id:m(g,.3,1.9)?flap(g,4,'go.scare','go.scare2'):m(f,.4,3.4)?flap(f,4,'go.scare','go.scare2'):f>=3.4?'go.scare2':0,dx:wig(g,.3,1.9,8,30),dy:-hopA(g,.3,1.2,1,56)-hopA(f,.4,3,3,44)});
  A.item('mouse',{id:m(u,.3,1.9)||m(f,.5,9)?'mu.hide':0,dy:-hopA(u,.3,1.5,2,34)-hopA(f,2.8,3.6,1,34)});
  if(A.on('goose')){plume(A,g,.4,2.3,1130,700,3,200);plume(A,f,.6,4,1130,660,5,260);}
  word(A,'噹噹噹！',790,560,hump(.3,.5,1.8,2.2,a),52,...gold);word(A,'鈴鈴鈴！',710,620,hump(.3,.6,1.8,2.3,k),40,...blue);
  word(A,'快點生！快點生！',900,470,hump(1.2,1.5,3.8,4.4,f),52,...[ '#fffaf0','#a9482f']);word(A,'嘎！好吵！',1170,660,hump(2,2.3,4.6,5.2,f),44,...blue);}},
// 8 飼料堆成山
{bg:'bg.8',FT:5.6,sk:sk(668,1003,.55),
 st:{man:{img:'fr.pourR',x:808,y:978,s:.86,T:2.6,go:()=>{lst([.3,.6,.9,1.2,1.5],'puff');}},
  mound:{img:'gg.mound',x:1045,y:988,s:.95,T:2.6,go:()=>{lst([.3],'puff');lst([.9],'wood',260);}},
  goose:{img:'go.stand',x:1254,y:978,s:.84,T:2.4,go:()=>{lst([.4],'quack');}},
  sparrow:{img:'s.sit',x:714,y:952,s:.72,ts:1.25,T:2.4,go:()=>{lst([.4,.9,1.4],'wood',800);lst([1.8],'tweet');}}},
 fgo:()=>{lst([.3,.6,.9,1.2,1.5,1.8,2.1],'puff');lst([3],'quack');lst([4.6],'win');},
 draw(A){const a=A.e('man'),h=A.e('mound'),g=A.e('goose'),p=A.e('sparrow'),f=A.f;
  sun(A,'su',690,190,.45);cloud(A,'c1',1150,170,.5);bird(A,'bd',900,330,.5);A.seek();
  A.item('mound',{id:m(f,2,9)?'gg.mound.b':0,k:1+.06*hump(.3,.8,1.8,2.4,h),sy:1+.08*hump(.3,.8,1.8,2.4,h)+.1*ss(.4,2,f)*(1-ss(2,2.01,f))});
  A.item('man',{id:m(a,.3,2.2)?flap(a,3,'fr.pourR','fr.pour2R'):m(f,.3,2.6)?flap(f,3,'fr.pour2R','fr.pourR'):f>=2.6?'fr.pourR':0,dy:-hopA(a,.3,1.2,1,14)});
  A.item('sparrow',{id:m(p,.3,1.8)||m(f,1,3)?flap(Math.max(p,f),5,'s.chirp','s.sit'):f>=3?'s.chirp':0,dy:-hopA(p,.3,1.8,3,26)});
  A.item('goose',{id:m(g,.3,2)?'go.no':m(f,2.6,9)?(f<4.4?flap(f,3,'go.no','go.no2'):'go.no'):0,dx:wig(g,.3,1.3,5,14)});
  if(A.on('man')){grain(A,a,.4,2.3,876,768,1000,850);grain(A,f,.3,2.8,876,768,1020,800);}
  if(A.on('sparrow'))word(A,'好飽！',720,830,hump(1.2,1.5,2.1,2.4,p),40,...gold);
  word(A,'多生幾顆！',850,480,hump(.6,.9,2.4,2.8,f),48,...gold);word(A,'吃不下了',1250,660,hump(3,3.3,5.2,6,f),46,...blue);word(A,'吃不下了',1250,660,hump(.5,.8,1.8,2.2,g),46,...blue);}},
// 9 大白鵝走了
{bg:'bg.9',FT:5.8,sk:sk(668,1003,.55),
 st:{goose:{img:'gr.walk1',x:1140,y:952,s:.86,T:2.4,go:()=>{lst([.3,.7],'quack');lst([.5,.9,1.3],'blow');}},
  gate:{img:'gg.gate',x:962,y:958,s:.82,T:2.4,go:()=>{lst([.3],'creak');lst([1.7],'wood',240);}},
  man:{img:'fm.run',x:772,y:980,s:.84,T:2.4,go:()=>{lst([.3],'hey',420);lst([1],'hey',340);}},
  feather:{img:'gg.feather',x:1285,y:980,s:1,ts:1.35,T:2.6,go:()=>{lst([.3],'blow');}}},
 fgo:()=>{lst([.2],'creak');lst([.6,1,1.4,1.8,2.2],'blow');lst([1.2],'quack');lst([2.2],'hey',300);lst([4.6],'win');},
 draw(A){const g=A.e('goose'),d=A.e('gate'),a=A.e('man'),h=A.e('feather'),f=A.f;
  cloud(A,'c1',760,190,.55);cloud(A,'c2',1140,230,.45);bird(A,'bd',900,150,.5);A.seek();
  A.item('gate',{id:m(d,.3,1.7)||m(f,.1,9)?'gg.gate.o':0,r:wig(d,1.7,2.1,2,30)});
  A.item('man',{id:m(a,.3,2)?flap(a,4,'fm.run','fm.run2'):m(f,.5,3)?flap(f,4,'fm.run','fm.run2'):f>=3?'fm.wave2':0,dx:(m(a,.3,2)?Math.sin((a-.3)/1.7*3.1416)*42:0)+(f<0?0:ss(.5,3,f)*66),dy:-hopA(a,.3,2,4,14)-hopA(f,.5,3,6,14)});
  const[gx,gy]=path(f,[[.6,0,0],[2,-10,-250],[4.4,150,-500]]),k=1-.5*ss(2,4.4,f);
  A.item('goose',{id:m(g,.3,1.9)?flap(g,5,'gr.fly','gr.fly2'):m(f,.5,4.5)?flap(f,5,'gr.fly','gr.fly2'):f>=4.5?'gr.fly':0,dx:f<0?0:gx,dy:(f<0?0:gy)-hopA(g,.3,1.9,1,120),k:f<0?1:k});
  A.item('feather',{dy:-hopA(h,.3,2.4,1,150),dx:m(h,.3,2.4)?Math.sin((h-.3)*5)*34:0,r:wig(h,.3,2.4,24,5)});
  if(A.on('goose'))plume(A,f,.7,3.6,1100,660,4,260);
  word(A,'等一下！',780,520,hump(.5,.8,2.4,2.8,f),52,...gold);word(A,'等一下！',740,520,hump(.3,.6,1.7,2.1,a),48,...gold);word(A,'我要走了',1090,600,hump(.4,.7,1.7,2.2,g),44,...blue);
  word(A,'再見了……',1180,330,hump(3.4,3.8,5.6,6.6,f),46,...blue);}},
// 10 空空的鵝窩
{bg:'bg.10',FT:5.8,dark:true,sk:sk(1325,1002),
 st:{nest:{img:'gg.empty',x:978,y:978,s:1,T:2.4,go:()=>{lst([.3,.8],'rattle');}},
  man:{img:'fm.sad',x:752,y:980,s:.86,T:2.6,go:()=>{lst([.5],'blow');}},
  wife:{img:'wi.worry',x:1208,y:975,s:.86,T:2.4,go:()=>{lst([.4],'hey',360);}},
  moon:{img:'mn',x:1130,y:322,s:.78,ts:1,T:2.4,go:()=>{lst([.3],'bell');lst([1.1],'bell');}}},
 fgo:()=>{lst([.5],'bell');lst([1.2],'puff');lst([3],'hey',420);lst([4.6],'win');},
 draw(A){const n=A.e('nest'),a=A.e('man'),w=A.e('wife'),o=A.e('moon'),f=A.f;
  A.sc('lt','lt',720,230,.6,{id2:'lt.on',swing:12,fx:['bell']});A.hit('herb',820,120,80,110,'rattle');A.hit('frm',650,370,120,140,'wood');A.seek();
  A.item('moon',{id:m(o,.3,2)||m(f,.3,9)?'mn.w':0,r:wig(o,.3,2,9,5),dy:-hopA(o,.3,1.5,2,22)});
  A.item('nest',{r:wig(n,.3,1.4,4,26),dy:-hopA(n,.3,.9,1,14)});
  A.item('man',{id:m(a,.3,2.2)?'fm.sad2':m(f,.3,2.6)?'fm.sad2':m(f,2.6,3.8)?'fm.wow':f>=3.8?'fm.happy':0,dy:-hopA(f,3.8,4.8,2,26)});
  A.item('wife',{id:m(w,.3,2.2)?'wi.sad':m(f,.3,2.4)?'wi.sad':m(f,2.4,3.8)?'wi.worry':f>=3.8?'wi.happy':0});
  if(A.on('nest')&&m(n,.3,2))plume(A,n,.3,2.2,978,860,2,80);
  if(f>=1.2){fade(A,ss(1.2,2,f),()=>A.put('gg.dream',968,590,.75+.2*ss(1.2,2,f),0));sparks(A,1085,400,f,1,3,90);}
  word(A,'唉……',760,480,hump(.6,.9,1.9,2.4,a),46,...blue);word(A,'去找她！',800,470,hump(3.8,4.1,6,7,f),54,...gold);}},
// 11 對不起
{bg:'bg.11',FT:5.8,sk:sk(905,1002,.55),
 st:{goose:{img:'go.swim',x:1232,y:936,s:.88,T:2.4,go:()=>{lst([.3],'water');lst([.9],'quack');}},
  man:{img:'fm.offer',x:984,y:962,s:.82,T:2.6,go:()=>{lst([.4],'hey',260);lst([1.2],'hey',300);}},
  wife:{img:'wi.stand',x:838,y:948,s:.82,T:2.4,go:()=>{lst([.3],'hey',480);lst([1],'hey',520);}},
  frog:{img:'f.sit',x:718,y:976,s:.7,ts:1.25,T:2.4,go:()=>{lst([.3,1.1],'gulu',2);}}},
 fgo:()=>{lst([.5],'hey',260);lst([1.6],'water');lst([2.8],'quack');lst([3.6],'bell');lst([4.8],'win');},
 draw(A){const g=A.e('goose'),a=A.e('man'),w=A.e('wife'),u=A.e('frog'),f=A.f;
  cloud(A,'c1',870,150,.5);A.sc('df','dfly',1130,640+Math.sin(A.t*2.2)*10,.7,{id2:'dfly2',hop:50,fx:['blip']});A.sc('rd','rd',676,778,.36,{swing:10,fx:['blow']});sun(A,'su',720,200,.42);A.seek();
  const gx=f<0?0:-ss(1.4,3,f)*88;
  A.item('goose',{id:m(g,.3,1.9)?'go.swimlook':m(f,.3,2.8)?'go.swimlook':m(f,2.8,4.6)?flap(f,2.4,'go.swimnod','go.swim'):f>=4.6?'go.swimhappy':0,dx:wig(g,.3,1.9,8,7)+gx,dy:Math.sin(A.t*2)*(A.on('goose')?4:0)});
  if(A.on('goose'))A.put('gg.wake',1232+gx,948,.88);
  A.item('wife',{id:m(w,.3,2)?flap(w,3,'wi.wave','wi.wave2'):m(f,2,4.6)?flap(f,3,'wi.wave','wi.wave2'):f>=4.6?'wi.happy':0});
  A.item('man',{id:m(a,.3,2.2)?'fm.sorry':m(f,.3,3)?'fm.sorry':f>=3?'fm.offer':0,dy:-hopA(f,3.6,4.4,1,14)});
  A.item('frog',{id:m(u,.3,1.9)||m(f,4,5)?'f.jump':0,dy:-hopA(u,.3,1.9,2,70)-hopA(f,4,5,1,60)});
  if(A.on('goose'))hearts(A,1060,720,f,3.4,6);if(A.on('goose'))drops(A,1232,920,g,.3,1.6,60);
  word(A,'對不起',930,500,hump(.5,.8,2.4,2.9,f),62,...blue);word(A,'對不起，我太急了',940,480,hump(.4,.7,1.9,2.4,a),42,...blue);word(A,'嘎。好吧。',1150,700,hump(3.2,3.5,5.6,6.6,f),48,...gold);}},
// 12 慢慢來
{bg:'bg.12',FT:5.8,sk:sk(668,1003,.55),
 st:{goose:{img:'go.sit',x:1070,y:954,s:.9,T:2.4,go:()=>{lst([.3,1.2],'quack');}},
  man:{img:'fm.pet',x:764,y:980,s:.84,T:2.6,go:()=>{lst([.4],'hey',300);lst([1.3],'bell');}},
  egg:{img:'gg.egg',x:912,y:998,s:.9,ts:1.5,T:2.2,go:()=>{lst([.3],'hop');lst([.8],'bell');}},
  wife:{img:'wi.stand',x:1258,y:962,s:.84,T:2.4,go:()=>{lst([.3],'hey',520);lst([1,1.3],'wood',600);}}},
 fgo:()=>{lst([.5],'bell');lst([1.4],'quack');lst([2.4,2.7],'tweet');lst([4.8],'win');},
 draw(A){const g=A.e('goose'),a=A.e('man'),h=A.e('egg'),w=A.e('wife'),f=A.f;
  sun(A,'su',742,158);cloud(A,'c1',860,240,.45);bfly(A,'bf',700,560,.55);bfly(A,'bf2',1260,520,.5);A.seek();
  A.put('gg.nest',1070,960,1);
  A.item('goose',{id:m(g,.3,1.9)?flap(g,2,'go.siteyes','go.sitlay'):m(f,.6,9)?'go.siteyes':0,dy:-hopA(g,.3,1,1,14)});
  if(A.on('goose'))A.put('gg.nestf',1070,960,1);
  A.item('wife',{id:m(w,.3,2.2)?flap(w,5,'wi.clap','wi.clap2'):m(f,1,3.4)?flap(f,4,'wi.clap','wi.clap2'):f>=3.4?'wi.happy':0,dy:-hopA(w,.3,.9,1,18)});
  A.item('man',{id:m(a,.3,2.2)?flap(a,2.4,'fm.pet2','fm.pet'):m(f,.6,3.8)?flap(f,2.4,'fm.pet2','fm.pet'):f>=3.8?'fm.happy':0,dx:f<0?0:ss(.2,.9,f)*30*(1-ss(3.6,4.2,f))});
  A.item('egg',{id:m(h,.3,1.9)||m(f,.8,9)?'gg.egg.b':0,dy:-hopA(h,.3,1.3,2,36)});
  if(A.on('egg'))sparks(A,912,955,h,.3,2,60);if(A.on('goose'))hearts(A,980,700,f,1,5);notes(A,1150,520,f,1.6,4.6);
  word(A,'慢慢來',760,500,hump(.4,.7,2,2.4,a),48,...sage);word(A,'一天一顆，慢慢來',1000,420,hump(2,2.4,6,7.4,f),56,...gold);}},
]});}

START();
