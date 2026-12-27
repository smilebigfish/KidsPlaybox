// 《青蛙王子》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x,path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const word=(A,t,x,y,k,sz=46,bg='#b9503a',col='#fffaf0')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const blue='#3a5a8c',leafc='#3f6f3c';
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.7,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('heart',x+(i-1)*60+Math.sin(k*6+i)*14,y-k*130,.7+k*.4));}};
const drops=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.4+i/6)%1,d=i<3?-1:1,j=i%3;fade(A,hump(a,a+.1,b-.2,b,t)*(1-k*k),()=>A.put('drop',x+d*(20+k*r*(.6+j*.3)),y-Math.sin(k*Math.PI)*(40+j*24)+k*30,.7,d*k*60));}};
const puffs=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('dust',x+(i-1)*46+k*10,y-k*60,.6+k*.7));}};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
const croak=(...t)=>t.forEach(x=>{lst([x],'quack');lst([x+.2],'hop');});
const B=(x,y,s=.8)=>({img:'bug',hap:'bug.h',x,y,s});
const away=()=>({x:-999});
BOOK({side:'#e4e0f0',tray:'#5b5890',pages:[
// 1 金色的球
{bg:'bg.1',FT:5.6,sk:B(1318,736),
 st:{king:{img:'kg.stand',x:762,y:965,s:.66,T:2.4,go:()=>{lst([.3],'hey',260);}},
  pr:{img:'pr.stand',x:1000,y:976,s:.82,T:2.4,go:()=>{lst([.3],'laugh');}},
  ball:{img:'ball',x:1215,y:968,s:1,ts:1.75,T:2.2,go:()=>{lst([.35,.95],'hop');lst([1.5],'bell');}}},
 fgo:()=>{lst([.5],'bell');lst([1.1,2.9],'blow');lst([2.3,4.1],'pop');lst([1.6],'laugh');lst([5],'win');},
 draw(A){const g=A.e('king'),p=A.e('pr'),b=A.e('ball'),f=A.f;
  A.sc('bf','bf',884,560+Math.sin(A.t*2)*10,.8,{id2:'bf2',hop:70,fx:['note']});A.sc('bd','bird',1300,678,.82,{id2:'bird.sing',hop:30,fx:['tweet']});A.seek();
  A.item('king',{id:m(g,.3,2)?alt(g,3,'kg.wave','kg.wave2'):m(f,.6,4.6)?'kg.ok':0,dy:-hopA(f,2.2,2.8,1,14)-hopA(f,4,4.6,1,14)});
  A.item('pr',{id:m(p,.3,2)?'pr.up':m(f,.4,4.7)?'pr.up':0,r:wig(p,.3,2,5,7),dy:-hopA(p,.4,1.6,2,30)});
  const[bx,by]=path(f,[[.4,0,0],[.75,-70,-360],[1.1,-215,-362],[1.7,-215,-540],[2.3,-215,-362],[2.9,-215,-362],[3.5,-215,-540],[4.1,-215,-362],[4.5,-70,-360],[5.1,0,0]]);
  A.item('ball',{dx:f<0?0:bx,dy:(f<0?0:by)-hopA(b,.3,1.5,2,110),r:m(f,.4,5.1)?f*120:m(b,.3,1.5)?wig(b,.3,1.5,14,9):0});
  if(A.on('ball'))sparks(A,1215,920,b,.3,1.8,70);
  word(A,'丟高高！',990,420,hump(1.1,1.4,2,2.3,f),54);word(A,'接住！',990,420,hump(4,4.2,4.8,5.3,f),54,blue);}},
// 2 掉進井裡
{bg:'bg.2',FT:6,sk:B(694,700),
 st:{pr:{img:'pr.stand',x:848,y:976,s:.82,T:2.2,go:()=>{lst([.3,.6,.9],'wood',600);}},
  ball:{img:'ball',x:994,y:786,s:.9,after:()=>({x:1110,y:856}),ts:1.9,T:2.2,go:()=>{lst([.3],'rattle');}},
  bird:{img:'bird',x:1240,y:508,s:.86,T:2.6,go:()=>{lst([.3],'tweet');tune(.8,[784,988,880]);}}},
 fgo:()=>{lst([.4],'tweet');lst([1.2],'rattle');lst([2.3],'blow');lst([3],'water');lst([3],'dip');lst([3.6],'hey',260);},
 draw(A){const p=A.e('pr'),b=A.e('ball'),d=A.e('bird'),f=A.f;
  A.sc('pl','pail',720,988,1,{id2:'pail2',swing:12,fx:['clank']});A.sc('mu','mush',1318,988,1,{id2:'mush2',hop:22,fx:['pop']});A.seek();
  A.put('well.b',1110,930);A.put('well.f',1110,930);
  A.item('pr',{id:m(p,.3,1.8)?alt(p,3,'pr.clap','pr.happy'):m(f,1.6,3)?'pr.wow':m(f,3,3.8)?'pr.sad':f>=3.8?'pr.cry':0,dy:-hopA(f,1.7,2.1,1,26)});
  const[bx,by]=path(f,[[1.6,0,0],[2.3,70,-74],[2.7,116,-20],[3.1,116,72]]);
  A.item('ball',{dx:(f<0?0:bx)+Math.sin(b>0?(b-.3)*5:0)*20*hump(.3,.5,1.6,1.9,b)+wig(f,.9,1.6,16,14),dy:f<0?0:by,r:wig(b,.3,1.9,60,5)});
  if(f>2.6)A.put('well.f',1110,930);
  if(m(f,3,3.9)){const k=(f-3)/.9;fade(A,1-k,()=>A.put('splash',1110,790,.7+k*.4));drops(A,1110,770,f,3,3.9,110);}
  A.item('bird',{id:m(d,.3,.9)?'bird.up':m(d,.9,2.3)?alt(d,4,'bird.sing','bird'):m(f,.3,1.6)?alt(f,6,'bird.up','bird'):m(f,3,5)?'bird.sing':0,dy:-hopA(d,.3,.9,1,30)-hopA(f,.3,1.6,3,20)});
  if(A.on('bird'))notes(A,1210,420,d,.8,2.5);
  word(A,'咚！',1110,680,hump(3,3.2,4.2,4.6,f),66,blue);word(A,'我的金球！',990,580,hump(4.4,4.7,6.4,6.9,f),48);},
},
// 3 青蛙的約定
{bg:'bg.3',FT:5.8,sk:B(1322,806),
 st:{frog:{img:'fr.sit',x:1090,y:858,s:.95,T:2.4,go:()=>{croak(.3,1.1);}},
  plate:{img:'plate',x:762,y:338,s:.95,T:2,go:()=>{lst([.3],'clank');}},
  cup:{img:'cup',x:1000,y:290,s:1,T:2,go:()=>{lst([.3],'bell');}},
  pillow:{img:'pillow',x:1238,y:345,s:.9,T:2,go:()=>{lst([.3,.9],'puff');}}},
 fgo:()=>{lst([.4],'bell');lst([1],'clank');lst([1.6],'puff');lst([2.4],'hey',520);croak(3.1,3.8);lst([5],'win');},
 draw(A){const g=A.e('frog'),p=A.e('plate'),c=A.e('cup'),w=A.e('pillow'),f=A.f;
  A.sc('df','dfly',884,540+Math.sin(A.t*2.3)*10,.85,{id2:'dfly2',hop:60,fx:['blip']});A.sc('mu','mush',1312,990,1,{id2:'mush2',hop:22,fx:['pop']});A.seek();
  A.put('well.b',1090,975,1.1);A.put('well.f',1090,975,1.1);
  A.put(f>=2.4&&f<3?'pr.talk':f>=3?'pr.stand':A.on('frog')?'pr.think':'pr.sad',762,985-hopA(f,2.4,3,2,14),.72);
  A.item('frog',{id:m(g,.3,1)?'fr.puff':m(g,1,1.8)?'fr.talk':m(f,3,4.8)?'fr.jump':f>=4.8?'fr.hi':0,dy:-hopA(g,1,1.8,1,70)-hopA(f,3,4.8,3,80)});
  A.item('plate',{id:m(p,.2,1.8)||m(f,.4,1.4)?'plate.s':0,r:wig(p,.3,1.6,12,10),dy:-hopA(p,.3,1.3,2,30)-hopA(f,.4,1.4,2,30)});
  A.item('cup',{r:wig(c,.3,1.8,18,9),dy:-hopA(f,1,2,2,30)});
  A.item('pillow',{id:m(w,.3,.7)||m(w,.9,1.3)||m(f,1.6,2.2)?'pillow.b':0,dy:-hopA(f,1.6,2.6,2,30)});
  if(A.on('cup'))sparks(A,1000,215,c,.3,1.8,80);if(A.on('frog'))hearts(A,990,700,f,3,5.6);
  word(A,'好。',762,600,hump(2.4,2.6,3.6,4,f),50,blue);word(A,'呱呱，說好了喔！',1050,610,hump(3.8,4.1,6.6,7.2,f),46,leafc);}},
// 4 金球回來了
{bg:'bg.4',FT:6,sk:B(890,994),
 st:{frog:{img:'fr.sit',after:()=>({x:966,y:973}),x:816,y:855,s:.8,T:2.4,go:()=>{lst([.3],'water');croak(1.2);}},
  ball:{img:'ball',x:1038,y:975,s:1,ts:1.75,T:2.2,after:()=>({x:-999}),go:()=>{lst([.35,.9],'hop');lst([.4],'water');}},
  pr:{img:'pr.reachL',after:()=>({x:1598}),x:1238,y:976,s:.78,T:2.2,go:()=>{lst([.3],'laugh');}}},
 fgo:()=>{lst([.5],'pop');lst([1.1],'laugh');lst([1.6,2.2,2.8],'hop');croak(3,3.9);lst([3],'hey',600);},
 draw(A){const g=A.e('frog'),b=A.e('ball'),p=A.e('pr'),f=A.f;
  A.sc('bf','bf',970,560+Math.sin(A.t*2)*10,.8,{id2:'bf2',hop:70,fx:['note']});A.sc('pl','pail',694,992,.9,{id2:'pail2',swing:12,fx:['clank']});A.seek();
  A.put('well.b',816,950,.9);A.put('well.f',816,950,.9);
  const[fx,fy]=path(f,[[2.2,0,0],[2.8,70,115],[3.6,150,118]]);
  A.item('frog',{id:m(g,.3,1.2)?alt(g,9,'fr.sit','fr.puff'):m(g,1.2,2.1)?'fr.hi':m(f,1.4,2.2)?'fr.up':m(f,2.2,3.6)?'fr.jump':f>=3.6?'fr.sad':0,dx:(f<0?0:fx)+wig(g,.3,1.2,9,30),dy:(f<0?0:fy)-hopA(f,2.2,3.6,3,70)-hopA(g,1.3,2,1,40)});
  if(A.on('frog'))drops(A,816,790,g,.3,1.5,90);
  const[bx,by]=path(f,[[.4,0,0],[1.1,200,-108]]);
  A.item('ball',{dx:f<0?0:bx,dy:(f<0?0:by)-hopA(b,.3,1.4,2,90),k:f>=1.1?.001:1});
  if(A.on('ball'))drops(A,1038,920,b,.3,1.4,70);
  const[px]=path(f,[[1.6,0,0],[3.8,360,0]]);
  A.item('pr',{id:m(p,.3,1.8)?'pr.reachL':f>=1.1?'pr.ball':0,dx:f<0?0:px,dy:-hopA(p,.3,1.4,2,22)-hopA(f,1.6,3.8,6,34)});
  word(A,'謝謝你！',1150,590,hump(.6,.9,1.8,2.1,f),46,blue);word(A,'等等我！',960,700,hump(3.2,3.5,6.8,7.4,f),50,leafc);}},
// 5 叩叩叩
{bg:'bg.5',FT:5.8,sk:B(700,918),
 st:{frog:{img:'fr.sit',x:905,y:932,s:.85,T:2.2,go:()=>{lst([.3,1],'hop');croak(1.5);}},
  knock:{img:'knock',x:1040,y:702,s:1,ts:1.45,T:2,go:()=>{lst([.3,.7,1.1],'wood',260);}},
  lamp:{img:'lamp',x:818,y:624,s:.9,T:2.4,go:()=>{lst([.3],'bell');lst([1],'creak');}}},
 fgo:()=>{lst([.5,1.1],'hop');lst([1.5,1.9,2.3],'wood',240);lst([3],'creak');lst([3.4],'hey',660);lst([5.2],'win');},
 draw(A){const g=A.e('frog'),k=A.e('knock'),l=A.e('lamp'),f=A.f;
  A.sc('ct','cat',1300,950,.95,{id2:'cat2',hop:24,fx:['squeak']});A.sc('fg','flag',666,780,.95,{id2:'flag2',swing:9,fx:['blow']});A.seek();
  const up=ss(2.8,3.5,f);if(f>2.8)A.clip(c=>c.rect(1219,480,126,212),()=>A.put(f>4.2?'pr.peek2':'pr.peek',1282,694+(1-up)*200,.66));
  A.item('lamp',{id:m(l,.3,2.1)?alt(l,3,'lamp.l','lamp.r'):0});
  const hit=m(k,.3,1.4)&&Math.floor((k-.3)/.2)%2===0||m(f,1.4,2.7)&&Math.floor((f-1.5)/.2)%2===0;
  A.item('knock',{id:hit?'knock.u':0});
  const[fx,fy]=path(f,[[.3,0,0],[1.3,135,-40],[2.7,135,-40],[4,0,0]]);
  A.item('frog',{id:m(g,.3,1.4)?'fr.jump':m(g,1.4,2)?'fr.talk':m(f,.4,2.7)?'fr.jump':f>=3.5?'fr.wave':0,dx:f<0?0:fx,dy:(f<0?0:fy)-hopA(g,.3,1.4,2,60)-hopA(f,.3,1.3,2,90)-hopA(f,1.4,2.7,3,26)});
  if(A.on('knock'))word(A,'叩叩叩',1040,520,hump(.3,.5,1.4,1.7,k),46,blue);
  word(A,'叩！叩！叩！',1040,520,hump(1.5,1.7,2.8,3.1,f),52,blue);word(A,'是那隻青蛙！',1180,400,hump(3.5,3.8,6.4,7,f),44);},
},
// 6 說到要做到
{bg:'bg.6',FT:5.8,sk:B(890,716),
 st:{king:{img:'kg.stand',x:764,y:968,s:.64,T:2.4,go:()=>{lst([.3],'hey',250);}},
  pr:{img:'pr.stand',x:1000,y:976,s:.8,T:2.4,go:()=>{lst([.4],'hey',560);}},
  frog:{img:'fr.sit',after:()=>({x:1156}),x:1228,y:970,s:.8,T:2.2,go:()=>{croak(.4);lst([1.2],'hop');}}},
 fgo:()=>{lst([.4],'hey',240);lst([2.2],'hey',520);lst([3,3.6],'hop');croak(4.2);lst([5.1],'win');},
 draw(A){const g=A.e('king'),p=A.e('pr'),o=A.e('frog'),f=A.f;
  A.sc('ch','chand',1000,372,1,{swing:7,fx:['bell']});A.sc('cd','candle',1152,640,1,{id2:'candle.b',hop:14,fx:['bell']});A.seek();
  A.item('king',{id:m(g,.3,2)?'kg.point':m(f,.3,2.2)?'kg.say':f>=2.2?'kg.ok':0,dy:-hopA(f,.4,1,1,12)});
  A.item('pr',{id:m(p,.3,1.1)?'pr.sad':m(p,1.1,2.1)?'pr.think':m(f,.4,1.4)?'pr.sad':m(f,1.4,2.2)?'pr.think':m(f,2.2,3)?'pr.talk':0,dy:hopA(f,2.2,3,2,12)});
  const[fx]=path(f,[[3,0,0],[4.3,-72,0]]);
  A.item('frog',{id:m(o,.3,1.1)?'fr.talk':m(o,1.1,2)?'fr.jump':m(f,3,4.3)?'fr.jump':f>=4.3?'fr.hi':0,dx:f<0?0:fx,dy:-hopA(o,1.1,2,1,90)-hopA(f,3,4.3,2,80)});
  word(A,'說到，就要做到。',890,480,hump(.5,.8,2.2,2.5,f),40,blue);word(A,'好吧。',1000,560,hump(2.3,2.6,3.6,4,f),50);if(A.on('frog'))hearts(A,1150,780,f,4.3,6.2);}},
// 7 一起吃晚餐
{bg:'bg.7',FT:5.8,sk:B(906,640),
 st:{pr:{img:'pr.sit',x:776,y:784,s:1,T:2.4,go:()=>{lst([.3],'laugh');}},
  plate:{img:'plate',x:975,y:830,s:.95,T:2.2,go:()=>{lst([.3],'clank');}},
  frog:{img:'fr.sit',x:1142,y:836,s:.64,ts:1.2,T:2.4,go:()=>{lst([.5],'yum');}},
  cup:{img:'cup',x:1288,y:830,s:.86,ts:1.15,T:2.2,go:()=>{lst([.4],'gulu');lst([1.3],'bell');}}},
 fgo:()=>{lst([.5],'clank');lst([1.6,2.8],'yum');lst([3.9],'gulu');lst([4.6],'laugh');lst([5.2],'win');},
 draw(A){const p=A.e('pr'),a=A.e('plate'),o=A.e('frog'),c=A.e('cup'),f=A.f;
  A.sc('cu','curt',1000,170,.95,{swing:8,fx:['blow']});A.sc('ck','cake',1270,520,.8,{id2:'cake2',hop:18,fx:['bell']});A.seek();
  A.item('pr',{id:m(p,.3,2)?alt(p,3,'pr.sit2','pr.sit'):m(f,4.4,6.5)?'pr.sit2':0,dy:-hopA(p,.3,1.3,2,16)});
  const[ax]=path(f,[[.4,0,0],[1.4,46,0],[4,46,0],[4.8,0,0]]);
  A.item('plate',{id:m(a,.2,2)?'plate.s':0,dx:f<0?0:ax,dy:-hopA(a,.3,1,1,20)});
  const eat=m(o,.3,2)||m(f,1.4,3.8);
  A.item('frog',{id:eat?alt(m(o,.3,2)?o:f,3.4,'fr.eat','fr.yum'):m(f,3.8,6.5)?'fr.hi':0,dy:-hopA(f,4,4.8,2,26),k:1+.14*ss(1.6,3.6,f)*(1-ss(5,5.6,f))});
  A.item('cup',{r:-wig(c,.3,1.6,4,6)-22*hump(.3,.7,1.2,1.6,c),dy:-hopA(c,.3,1.6,1,36)-hopA(f,3.8,4.6,1,44)});
  if(A.on('frog')&&A.on('plate')){puffs(A,1090,790,f,1.6,3.8);}
  word(A,'啊呣！',1130,640,hump(1.7,1.9,3.2,3.6,f),48,leafc);word(A,'好好吃喔！',990,560,hump(3.9,4.2,6.4,7,f),46);}},
// 8 上樓睡覺
{bg:'bg.8',FT:5.8,dark:1,sk:B(1322,724),
 st:{pr:{img:'pr.hands',after:()=>({x:1040,y:884}),x:850,y:964,s:.76,T:2.2,go:()=>{lst([.3],'hey',600);}},
  frog:{img:'fr.sit',after:away,x:1028,y:884,s:.7,ts:1.1,T:2.2,go:()=>{lst([.3],'hop');croak(1.2);}},
  candle:{img:'candle',x:1226,y:806,s:1.2,ts:1.2,T:2.4,go:()=>{lst([.3],'blow');lst([1.2],'bell');}},
  moon:{img:'m3',x:1202,y:342,s:.85,T:2.2,go:()=>{tune(.3,[659,784,1047]);}}},
 fgo:()=>{lst([1.2],'pop');lst([2.4,3.2,4],'wood',300);tune(4.2,[523,659,784]);lst([5.2],'win');},
 draw(A){const p=A.e('pr'),o=A.e('frog'),c=A.e('candle'),n=A.e('moon'),f=A.f;
  A.sc('ms','mouse',718,962,.9,{id2:'mouse2',hop:30,fx:['squeak']});A.sc('st','star',886,470,.95,{id2:'star2',hop:26,fx:['bell']});A.seek();
  A.item('moon',{id:m(n,.2,1.9)||m(f,4.2,9)?'m3.b':0,r:wig(n,.3,1.8,8,5)});if(A.on('moon'))sparks(A,1202,282,n,.3,1.9,100);
  A.item('candle',{id:m(c,.3,1.9)?alt(c,5,'candle.b','candle.c'):m(f,1,5.6)?alt(f,3,'candle','candle.b'):0});
  const[fx,fy]=path(f,[[.5,0,0],[1.4,-178,-22]]);
  A.item('frog',{id:m(o,.3,1.3)?'fr.jump':m(o,1.3,2)?'fr.sad':0,dx:f<0?0:fx,dy:(f<0?0:fy)-hopA(o,.3,1.3,1,80),k:f>=1.4?.001:1-.2*ss(.5,1.4,f)});
  const[px,py]=path(f,[[2,0,0],[2.6,60,-70],[3.3,120,-80],[4,190,-80]]);
  A.item('pr',{id:m(p,.3,1.9)?alt(p,3,'pr.wave','pr.wave2'):f>=1.4?'pr.frog':0,dx:f<0?0:px,dy:(f<0?0:py)-hopA(f,2,4,3,22)});
  word(A,'一步、一步。',900,560,hump(2.2,2.5,4.4,4.8,f),44,blue);}},
// 9 三個晚上
{bg:'bg.9',FT:6.2,dark:1,sk:B(1284,612),
 st:{frog:{img:'fr.sleep',x:1150,y:774,s:.8,T:2.6,go:()=>{lst([.4,1.4],'owl');}},
  m1:{img:'m1',x:780,y:356,s:.95,T:2,go:()=>{lst([.3],'note',523);}},
  m2:{img:'m2',x:1000,y:356,s:.95,T:2,go:()=>{lst([.3],'note',659);}},
  m3:{img:'m3',x:1220,y:356,s:.95,T:2,go:()=>{lst([.3],'note',784);}}},
 fgo:()=>{lst([.5],'note',523);lst([1.7],'note',659);lst([2.9],'note',784);tune(4.2,[784,659,523]);lst([5.4],'win');},
 draw(A){const o=A.e('frog'),f=A.f;
  A.sc('td','teddy',1000,762,.8,{id2:'teddy2',hop:18,fx:['squeak']});A.sc('st','star',700,540+Math.sin(A.t*1.5)*6,.85,{id2:'star2',hop:26,fx:['bell']});A.seek();
  const br=Math.sin(A.t*2.2)*.012;A.put(m(f,.3,4.4)?'pr.head2':'pr.head',834,702,.8,-6);A.put('quilt',852,800,1,0,1+br);
  ['m1','m2','m3'].forEach((id,i)=>{const e=A.e(id),a=.5+i*1.2,x=780+i*220;A.item(id,{id:m(e,.2,1.7)||f>=a?id+'.b':0,r:wig(e,.3,1.6,12,6),dy:-hopA(f,a,a+.6,1,20)});if(f>=0)word(A,['一','二','三'][i],x,464,ss(a,a+.35,f),50,'#f2b92c','#3a2a5a');});
  A.item('frog',{id:m(o,.2,2.4)?alt(o,1.6,'fr.snore','fr.sleep'):f>=4.6?alt(f,1,'fr.sleep','fr.snore'):0,sy:1+Math.sin(A.t*2.4)*.015+.05*hump(0,.5,1.8,2.4,o)*Math.sin(o*5)});
  if(A.on('frog')){word(A,'呼嚕……',1140,560,hump(.3,.6,1.8,2.3,o),38,'#8a7ab8');}
  word(A,'晚安。',1000,570,hump(4.4,4.8,7,7.6,f),52,blue);}},
// 10 變成王子了
{bg:'bg.10',FT:5.8,sk:B(690,594),
 st:{sun:{img:'sun',x:782,y:322,s:.72,T:2.4,go:()=>{tune(.3,[523,659,784]);}},
  pc:{img:'pc.stand',x:1234,y:984,s:.8,T:2.4,go:()=>{lst([.2],'bell');lst([1],'hey',330);}},
  pr:{img:'pr.stand',x:776,y:984,s:.8,T:2.4,go:()=>{lst([.3],'laugh');}}},
 fgo:()=>{lst([.4],'bell');lst([1,1.8],'hop');tune(2.4,[523,659,784,1047]);lst([3.6],'laugh');lst([5.2],'win');},
 draw(A){const s=A.e('sun'),p=A.e('pc'),g=A.e('pr'),f=A.f;
  A.sc('vs','vase',1000,462,.82,{id2:'vase2',swing:6,fx:['bell']});A.sc('td','teddy',1134,762,.72,{id2:'teddy2',hop:18,fx:['squeak']});A.seek();
  A.item('sun',{id:m(s,.3,2)||m(f,.4,9)?'sun.b':0,k:1+.1*hump(.3,.8,1.6,2.1,s),r:wig(s,.3,2,10,4)});if(A.on('sun'))sparks(A,782,322,s,.3,2,110);
  const gone=A.on('pc')?ss(0,.5,A.since('pc')):0;if(gone<1)A.put('fr.sit',1004,774,.7*(1-gone)+.001,gone*360);
  if(A.on('pc')&&p>=0)sparks(A,1004,720,p,.05,1.3,90);
  A.item('pc',{id:m(p,.6,2)?'pc.bow':m(f,.3,2.4)?'pc.happy':m(f,2.4,3.4)?'pc.bow':f>=3.4?'pc.wave':0,dy:-hopA(f,.4,2.4,3,44)});
  A.item('pr',{id:m(g,.3,1.9)?'pr.up':m(f,.6,3)?'pr.clap':f>=3?'pr.happy':0,dy:-hopA(g,.4,1.5,2,36)-hopA(f,.8,2.6,3,30)});
  if(A.on('pc'))sparks(A,1234,720,f,.2,3,150);if(A.on('pc')&&A.on('pr'))hearts(A,1000,640,f,2.6,5.8);
  word(A,'哇，是王子！',870,540,hump(.5,.8,2,2.4,f),44);word(A,'魔法解開了！',1010,450,hump(2.6,2.9,6.4,7,f),50,blue);}},
// 11 亨利和馬車
{bg:'bg.11',FT:6,sk:B(1344,776),
 st:{horse:{img:'hs.stand',x:792,y:968,s:.9,T:2.4,go:()=>{lst([.3],'hey',700);lst([.9,1.2,1.5],'wood',500);}},
  coach:{img:'coach',x:1052,y:968,s:.95,T:2.2,go:()=>{lst([.3],'rattle');lst([1.2],'bell');}},
  henry:{img:'hn.stand',x:1266,y:978,s:.68,T:2.4,go:()=>{lst([.4],'hey',300);lst([1.2],'bell');}}},
 fgo:()=>{lst([1,1.9,2.8],'pop');lst([1,1.9,2.8],'clank');lst([3.6],'laugh');lst([4.2],'hey',720);lst([5.4],'win');},
 draw(A){const h=A.e('horse'),c=A.e('coach'),n=A.e('henry'),f=A.f;
  A.sc('bd','bird.up',912,430+Math.sin(A.t*1.6)*8,.85,{id2:'bird.sing',hop:30,fx:['tweet']});A.sc('wm','blades',1130,470,1.05,{r:A.t*24,fx:['blow'],hop:0});A.seek();
  A.item('horse',{id:m(h,.3,1.1)?'hs.neigh':m(h,1.1,2.1)?alt(h,4,'hs.up','hs.stand'):m(f,4,5)?'hs.neigh':m(f,5,5.8)?alt(f,4,'hs.up','hs.stand'):0,dy:-hopA(h,1.1,2.1,3,8)});
  A.item('coach',{id:m(c,.3,1.9)||m(f,3.6,9)?'coach.w':0,dy:-hopA(c,.3,1.5,3,22)-hopA(f,4,5.6,4,14),r:wig(c,.3,1.6,2.4,14)});
  A.item('henry',{id:m(n,.3,2)?'hn.hand':m(f,.5,1)?'hn.stand':m(f,1,1.9)?'hn.b2':m(f,1.9,2.8)?'hn.b1':m(f,2.8,3.6)?'hn.pop':m(f,3.6,5)?'hn.free':f>=5?'hn.ok':0,dy:-hopA(f,1,1.3,1,18)-hopA(f,1.9,2.2,1,18)-hopA(f,2.8,3.2,1,24)-hopA(f,3.6,4.6,2,30)});
  [1,1.9,2.8].forEach((a,i)=>{if(!m(f,a,a+1))return;const k=f-a,d=i%2?1:-1;fade(A,1-ss(.6,1,k),()=>A.put('band',1266+d*k*150,720+i*14-Math.sin(k*Math.PI)*120+k*60,.7,d*k*260));sparks(A,1266,724,k,0,.5,60);word(A,'啪！',1150+i*70,600-i*60,hump(0,.15,.7,.95,k),56,'#5a6478');});
  word(A,'太好了！',1180,520,hump(3.8,4.1,6.6,7.2,f),48);}},
// 12 快樂的好朋友
{bg:'bg.12',FT:6.2,sk:B(1190,702),
 st:{king:{img:'kg.stand',x:752,y:968,s:.62,T:2.4,go:()=>{lst([.3],'hey',260);}},
  pr:{img:'pr.stand',x:934,y:978,s:.74,T:2.2,go:()=>{lst([.3],'hey',640);}},
  pc:{img:'pc.stand',x:1098,y:978,s:.74,T:2.4,go:()=>{croak(.5,1.3);}},
  ball:{img:'ball',x:1256,y:974,s:1,ts:1.75,T:2,go:()=>{lst([.35,.95],'hop');}}},
 fgo:()=>{lst([.6,1.6,2.6,3.6],'hop');lst([4.6],'laugh');croak(5);tune(5.2,[523,659,784,1047]);lst([6],'win');},
 draw(A){const g=A.e('king'),p=A.e('pr'),c=A.e('pc'),b=A.e('ball'),f=A.f;
  A.sc('bf','bf',862,540+Math.sin(A.t*2)*10,.8,{id2:'bf2',hop:70,fx:['note']});A.sc('lf','lfrog',1296,872,.46,{id2:'lfrog2',hop:60,fx:['quack']});A.seek();
  A.item('king',{id:m(g,.3,2)||m(f,.3,9)?alt(Math.max(g,f),2.4,'kg.wave','kg.wave2'):0});
  A.item('pr',{id:m(p,.3,1.9)?alt(p,3,'pr.wave','pr.wave2'):m(f,.4,4.4)?'pr.up':f>=4.4?'pr.happy':0,dy:-hopA(p,.3,1.3,2,18)});
  A.item('pc',{id:m(c,.3,2)?'pc.puff':m(f,.4,4.4)?'pc.up':f>=4.4?'pc.puff':0,dy:-hopA(c,1.2,2,1,30)});
  const[bx,by]=path(f,[[.3,0,0],[.65,-60,-372],[.9,-322,-372],[1.9,-158,-372],[2.9,-322,-372],[3.9,-158,-372],[4.35,-60,-372],[4.8,0,0]]);
  const arcY=m(f,.9,3.9)?Math.sin(((f-.9)%1)*Math.PI)*170:0;
  A.item('ball',{dx:f<0?0:bx,dy:(f<0?0:by-arcY)-hopA(b,.3,1.5,2,100),r:m(f,.3,4.8)?f*140:0});
  if(A.on('pc'))word(A,'呱呱！',1100,620,hump(.4,.7,1.6,1.9,c),46,leafc);
  if(A.on('pr')&&A.on('pc'))hearts(A,1015,640,f,4.2,6.6);word(A,'呱呱，說好了喔！',1000,460,hump(4.9,5.2,7.6,8.4,f),50,leafc);}},
]});}

START();
