// 《豌豆公主》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x,path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const word=(A,t,x,y,k,sz=46,bg='#a8382c',col='#fffaf0')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const blue='#2c4a7c',green='#34643a';
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.7,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('heart',x+(i-1)*60+Math.sin(k*6+i)*14,y-k*130,.7+k*.4));}};
const rainFall=(A,x,y,w,h,t,a,b,n=14)=>{if(!m(t,a,b))return;for(let i=0;i<n;i++){const k=((t-a)*1.3+i*.37)%1;fade(A,Math.min(1,Math.sin(k*Math.PI)*2)*hump(a,a+.3,b-.3,b,t),()=>A.put('drop',x+((i*73)%n)/n*w-w/2-k*20,y+k*h,.8));}};
const drips=(A,x,y,t,a,b,w=60,h=130)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.5+i/6)%1;fade(A,hump(a,a+.1,b-.2,b,t)*(1-k*k*.6),()=>A.put('drop',x+(i%2?1:-1)*(w*.4+(i%3)*w*.25),y+k*h,.62));}};
const puffs=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('dust',x+(i-1)*46+k*10,y-k*60,.6+k*.7));}};
const feathers=(A,x,y,t,a,b,w=120)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*.7+i/5)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('feather',x+(i-2)*w/4+Math.sin(k*7+i)*22,y-Math.sin(k*2.6)*90+k*40,.75,Math.sin(k*6+i)*40));}};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
const B=(x,y,s=.7)=>({img:'mouse',hap:'mouse2',x,y,s});
// ---- 床墊和羽絨被疊起來：n 是已經放好的層數。床板面 y 900，藍床墊佔 73，之後每層 16，被子每層 11
const MT=827,MS=16,QS=11,matTop=n=>MT-n*MS,FULL=matTop(19),QFULL=FULL-20*QS;
const mats=(A,x,n,lift=0,s=1)=>{for(let i=0;i<n;i++)A.put('ly'+[1,2,3,0][i%4],x,900+(matTop(i)-900)*s-lift,s);};
const quilts=(A,x,n,lift=0,s=1)=>{for(let i=0;i<n;i++)A.put('qy'+[1,2,3,0][i%4],x,900+(FULL-i*QS-900)*s-lift,s*.96);};
const stack=(A,x,nm,nq,s=1,lift=0)=>{A.put('mat1',x,900-lift,s);mats(A,x,nm,lift,s);quilts(A,x,nq,lift,s);};
// 一層一層丟上去：from 是丟出來的地方，回傳已經到位的層數
const toss=(A,f,n,t0,gap,dur,from,to,id,s=1)=>{let done=0;for(let i=0;i<n;i++){const a=t0+i*gap,k=(f-a)/dur;if(k>=1){A.put(id(i),to(i)[0],to(i)[1],s);done=i+1;}else if(k>0){const[x,y]=to(i),q=ss(0,1,k);A.put(id(i),lerp(from[0],x,q),lerp(from[1],y,q)-Math.sin(k*Math.PI)*130,s,(1-q)*(i%2?14:-14),s*(3-2*q),s*(.55+.45*q));}}return done;};
BOOK({side:'#e6e2d4',tray:'#3c5a80',pages:[
// 1 想找真公主
{bg:'bg.1',FT:5.6,sk:B(1316,646,.62),
 st:{pc:{img:'pc.stand',x:790,y:976,s:.78,T:2.4,go:()=>{lst([.3],'hey',480);lst([1.2],'bell');}},
  map:{img:'map',x:1010,y:965,s:1,T:2.4,go:()=>{lst([.2],'page');tune(.6,[659,784,988]);}},
  horse:{img:'hs.stand',x:1240,y:976,s:.66,T:2.4,go:()=>{lst([.3],'hey',720);lst([1,1.3,1.6],'wood',500);}}},
 fgo:()=>{lst([.5],'hey',520);lst([1.6],'hey',720);lst([2.2,2.6,3,3.4],'wood',500);tune(3.8,[523,659,784]);},
 draw(A){const p=A.e('pc'),g=A.e('map'),h=A.e('horse'),f=A.f;
  A.sc('bf','bf',890,590+Math.sin(A.t*2)*10,.75,{id2:'bf2',hop:60,fx:['note']});A.sc('bd','bird.up',1150,400+Math.sin(A.t*1.6)*8,.8,{id2:'bird.sing',hop:30,fx:['tweet']});A.seek();
  A.item('pc',{id:m(p,.3,1.3)?'pc.think':m(p,1.3,2.2)?'pc.think2':m(f,.3,3.8)?'pc.point':f>=3.8?'pc.wave':0,dy:-hopA(f,3.8,4.8,2,30)});
  A.item('map',{id:m(g,.5,1)?'map1':m(g,1,1.5)?'map2':m(g,1.5,2.2)?'map3':m(f,1,9)?'map3':0,dy:-hopA(g,.1,.5,1,24)-hopA(f,1,1.5,1,20),r:wig(g,.1,.6,4,16)});
  A.item('horse',{id:m(h,.3,1)?'hs.neigh':m(h,1,2.1)?alt(h,3.4,'hs.up','hs.stand'):m(f,1.6,2.2)?'hs.neigh':m(f,2.2,3.8)?alt(f,3,'hs.up','hs.stand'):0,dy:-hopA(h,1,2.1,3,12)-hopA(f,2.2,3.8,4,18)});
  if(A.on('horse')){puffs(A,1240,975,h,1,2.3);puffs(A,1240,975,f,2.2,3.9);}
  word(A,'出發囉！',990,500,hump(3.9,4.2,5.2,5.8,f),52,green);}},
// 2 好多位公主
{bg:'bg.2',FT:5.8,sk:B(1330,724,.5),
 st:{pc:{img:'pc.stand',x:736,y:976,s:.68,T:2.2,go:()=>{lst([.3],'hey',460);}},
  pa:{img:'pa.stand',x:894,y:976,s:.66,T:2.4,go:()=>{lst([.3,.8],'hop');}},
  pb:{img:'pb.stand',x:1064,y:976,s:.68,T:2.6,go:()=>{tune(.3,[523,659,784,659,880]);}},
  pc2:{img:'pd.stand',x:1236,y:976,s:.68,T:2.6,go:()=>{tune(.3,[784,880,988]);lst([1.6],'blow');}}},
 fgo:()=>{lst([.5],'bell');lst([1.8],'hey',300);lst([3],'blip');lst([4],'blip');},
 draw(A){const p=A.e('pc'),a=A.e('pa'),b=A.e('pb'),d=A.e('pc2'),f=A.f;
  A.sc('fl','flag',1010,336,.85,{id2:'flag2',swing:9,fx:['blow']});A.sc('pw','pinwheel',1150,662,1,{r:A.t*40+A.wob('pw')*120,fx:['blow'],hop:0});A.seek();
  A.item('pc',{id:m(p,.3,1.9)?'pc.bow':m(f,.4,1.8)?'pc.bow':f>=1.8?'pc.scratch':0});
  A.item('pa',{id:m(a,.3,.9)?'pa.a':m(a,.9,1.7)?'pa.b':m(f,.3,1.8)?'pa.bow':0,dy:-hopA(a,.3,1.7,2,14)});
  A.item('pb',{id:m(b,.3,2.1)?alt(b,2.6,'pb.a','pb.b'):m(f,.6,2)?'pb.bow':0,r:wig(b,.3,2.1,3,6)});
  if(A.on('pb'))notes(A,1064,640,b,.3,2.4);
  A.item('pc2',{id:m(d,.3,.8)?'pd.a':m(d,.8,1.4)?'pd.b':m(d,1.4,2)?'pd.c':m(d,2,2.4)?'pd.a':m(f,.9,2.2)?'pd.bow':0,dy:-hopA(d,.3,2.2,4,26)});
  if(f>=1.8)fade(A,ss(1.8,2.2,f)*(1-ss(5,5.6,f)),()=>A.put('qm',736,668-hopA(f,2,3.2,2,18),1.25,Math.sin(f*4)*8));
  word(A,'誰是真的呢？',1000,520,hump(3,3.3,5.4,5.9,f),46,blue);}},
// 3 難過地回家
{bg:'bg.3',FT:5.8,sk:B(1100,1004,.6),
 st:{qn:{img:'qn.stand',x:766,y:976,s:.57,T:2.4,go:()=>{lst([.3],'hey',560);}},
  pc:{img:'pc.sad',x:990,y:986,s:.76,T:2.4,go:()=>{lst([.5],'blow');}},
  kg:{img:'kg.cup',x:1222,y:976,s:.55,T:2.6,go:()=>{lst([.4],'clank');lst([1.2],'gulu',3);}}},
 fgo:()=>{lst([.4],'hop');lst([1.6],'bell');lst([2.8],'laugh');tune(3.4,[523,659,784]);},
 draw(A){const q=A.e('qn'),p=A.e('pc'),k=A.e('kg'),f=A.f;
  A.sc('ch','chand',770,338,.82,{swing:7,fx:['bell']});A.sc('cd','candle',1242,522,.9,{id2:'candle.b',hop:14,fx:['bell']});A.seek();
  const near=ss(.3,1.4,f)*(1-ss(4.8,5.6,f));
  A.item('pc',{id:m(p,.3,2)?'pc.sigh':m(f,1.6,2.8)?'pc.stand':f>=2.8?'pc.happy':0});
  A.item('qn',{id:m(q,.3,1.1)?'qn.hug':m(q,1.1,2.1)?'qn.hug2':m(f,.3,1.4)?'qn.hug':m(f,1.4,4.8)?'qn.hug2':0,dx:f<0?0:near*104,dy:-hopA(f,.3,1.4,3,10)});
  A.item('kg',{id:m(k,.4,2.1)?'kg.cup2':m(f,1.4,4.8)?'kg.cup2':0,dx:f<0?0:-near*92,dy:-hopA(f,.3,1.4,3,10)});
  if(A.on('pc'))hearts(A,990,640,f,2.4,5.4);
  word(A,'沒關係，慢慢來。',990,560,hump(1.5,1.8,4.4,4.9,f),44,blue);}},
// 4 大風大雨
{bg:'bg.4',FT:6,dark:1,sk:B(700,1000,.7),
 st:{cloud:{img:'cloud',x:800,y:356,s:.86,T:2.6,go:()=>{lst([.3],'puff');lst([.7],'water');}},
  bolt:{img:'bolt',x:1070,y:420,s:1.05,ts:1.2,T:2,go:()=>{lst([.3],'blip');lst([.6],'dong');}},
  tree:{img:'tree',x:1252,y:986,s:.6,T:2.6,go:()=>{lst([.3,1.3],'blow');}}},
 fgo:()=>{lst([.3],'blow');lst([.6],'water');lst([1.4],'dong');lst([2],'water');lst([3],'blow');lst([3.4],'dong');},
 draw(A){const c=A.e('cloud'),b=A.e('bolt'),t=A.e('tree'),f=A.f;
  A.sc('fl','flag',680,604,.8,{id2:'flag2',swing:9,fx:['blow']});A.sc('lp','lamp',1046,786,.9,{swing:9,fx:['bell']});A.seek();
  const flash=hump(.45,.55,.7,1,b)+hump(1.4,1.5,1.65,2,f)+hump(3.4,3.5,3.65,4,f);
  if(flash>0&&!thumb){A.c.save();A.c.globalAlpha=clamp(flash)*.2;A.c.fillStyle='#fff6c8';A.c.fillRect(1000-W/2,0,W,TY);A.c.restore();}
  A.item('cloud',{id:m(c,.3,2.3)||m(f,.5,4.8)?'cloud.b':0,dx:wig(f,.5,4.8,14,5),dy:-hopA(c,.3,1,1,20)});
  if(A.on('cloud')){rainFall(A,800,370,240,500,c,.5,2.6,14);rainFall(A,800,370,240,560,f,.6,5.2,18);}
  A.item('bolt',{id:m(b,.3,1.7)||m(f,1.4,2.2)||m(f,3.4,4.2)?'bolt.b':0,r:wig(b,.3,1.4,13,16)+wig(f,1.4,2.2,13,16)+wig(f,3.4,4.2,13,16)});
  const sw=m(t,.3,2.4)?Math.sin((t-.3)*5.2):m(f,.3,5)?Math.sin((f-.3)*5.2):0;
  A.item('tree',{id:sw>.35?'tree.r':sw<-.35?'tree.l':0,r:sw*2.5});
  if(A.on('cloud'))word(A,'嘩啦嘩啦！',860,500,hump(2,2.3,3.2,3.6,f),48,blue);
  if(A.on('bolt'))word(A,'轟隆隆！',1090,560,hump(3.5,3.8,5.4,5.9,f),52,'#5a4a8a');}},
// 5 叩叩叩
{bg:'bg.5',FT:5.6,dark:1,sk:B(1316,990,.7),
 st:{ps:{img:'ps.wet',x:832,y:986,s:.74,T:2.6,go:()=>{lst([.4],'blow');lst([1.2],'water');}},
  knock:{img:'knock',x:1050,y:704,s:1,ts:1.45,T:2,go:()=>{lst([.3,.7,1.1],'wood',260);}},
  lamp:{img:'lamp',x:1264,y:668,s:.95,T:2.4,go:()=>{lst([.3],'bell');lst([1],'creak');}}},
 fgo:()=>{lst([.6,1,1.4],'wood',240);lst([2.2,2.6,3],'wood',240);lst([3.8],'creak');lst([4.2],'hey',600);},
 draw(A){const p=A.e('ps'),k=A.e('knock'),l=A.e('lamp'),f=A.f;
  A.sc('ct','cat',700,988,.85,{id2:'cat2',hop:24,fx:['squeak']});A.sc('fl','flag',884,212,.8,{id2:'flag2',swing:9,fx:['blow']});A.seek();
  A.item('lamp',{id:m(l,.3,2.1)||m(f,3.6,9)?alt(Math.max(l,f),3,'lamp.l','lamp.r'):0});
  const hit=m(k,.3,1.5)&&Math.floor((k-.3)/.2)%2===0||(m(f,.6,1.8)||m(f,2.2,3.4))&&Math.floor((f-.6)/.2)%2===0;
  A.item('knock',{id:hit?'knock.u':0});
  A.item('ps',{id:m(p,.3,2)?alt(p,4,'ps.wet2','ps.wet3'):m(f,3.8,4.8)?'ps.wet3':0,dx:wig(p,.3,2,5,34)});
  if(A.on('ps'))drips(A,832,800,p,.3,2.4,70,150);
  if(A.on('knock'))word(A,'叩叩叩',1050,540,hump(.3,.5,1.4,1.8,k),48,blue);
  word(A,'叩！叩！叩！',1050,540,hump(.6,.9,3.4,3.8,f),54,blue);word(A,'有人在嗎？',900,620,hump(4,4.3,5.6,6.2,f),46,'#6a3a6a');}},
// 6 老國王開門
{bg:'bg.6',FT:5.8,dark:1,sk:B(696,996,.6),
 st:{kg:{img:'kg.stand',x:786,y:972,s:.55,T:2.4,go:()=>{lst([.3],'hey',250);}},
  ps:{img:'ps.wet',x:1012,y:976,s:.74,T:2.8,go:()=>{lst([.5],'water');lst([1.6],'dip');}},
  cat:{img:'cat',x:1262,y:978,s:1.05,T:2.4,go:()=>{lst([.3],'squeak');lst([1],'rattle');}}},
 fgo:()=>{lst([.4],'water');lst([1.4],'dip');lst([2.2],'dip');lst([3],'hey',260);lst([4],'bell');},
 draw(A){const g=A.e('kg'),p=A.e('ps'),c=A.e('cat'),f=A.f;
  A.sc('lp','lamp',716,640,.78,{swing:9,fx:['bell']});A.sc('vs','vase',1286,518,.8,{id2:'vase2',swing:6,fx:['bell']});A.seek();
  A.item('kg',{id:m(g,.3,1.2)?'kg.in':m(g,1.2,2.1)?'kg.in2':m(f,2.8,4.4)?'kg.in':f>=4.4?'kg.in2':0});
  A.item('ps',{id:m(p,.3,2.4)?'ps.wetsay':m(f,.3,3.6)?'ps.wetsay':f>=3.6?'ps.wetsmile':0});
  if(A.on('ps')){drips(A,1012,790,p,.3,2.7,44,170);drips(A,1012,790,f,.3,3.2,44,170);const k=ss(.6,1.6,p>=0?p:f>=0?Math.min(f,3.4):0)*(1-ss(2.2,2.7,p>=0?p:0))*(1-ss(3,3.6,f));if(k>0)fade(A,k,()=>{A.put('splash',960,972,.3+k*.12);A.put('splash',1064,972,.3+k*.12);});}
  A.item('cat',{id:m(c,.3,1.9)?alt(c,4,'cat2','cat'):m(f,3.6,9)?'cat2':0,dx:wig(c,.8,1.9,8,40),dy:-hopA(c,.3,.8,1,30)});
  if(A.on('cat'))drips(A,1262,930,c,.8,2,70,40);
  word(A,'滴滴答答',1130,660,hump(.8,1.1,2.4,2.8,f),44,blue);word(A,'快請進！',830,520,hump(3.1,3.4,5.4,6,f),48,green);}},
// 7 皇后的小豌豆
{bg:'bg.7',FT:5.6,sk:B(902,992,.62),
 st:{qn:{img:'qn.stand',x:722,y:988,s:.55,T:2.4,go:()=>{lst([.4],'blow');lst([1.3],'blip');}},
  candle:{img:'candle',x:800,y:620,s:1,ts:1.3,T:2.4,go:()=>{lst([.3],'blow');lst([1.2],'bell');}},
  pod:{img:'pod',x:1278,y:874,s:.78,T:2.6,go:()=>{lst([.3],'pop');lst([.9],'blip');lst([1.2],'blip');}},
  pea:{img:'pea',x:985,y:891,s:1.05,ts:1.6,T:2.4,go:()=>{lst([.3,.9],'hop');lst([1.6],'bell');}}},
 fgo:()=>{lst([.5],'hop');lst([1.6],'hop');lst([2.6],'blow');tune(3.2,[784,659]);},
 draw(A){const q=A.e('qn'),c=A.e('candle'),d=A.e('pod'),p=A.e('pea'),f=A.f;
  A.sc('cu','curt',770,156,1.15,{swing:6,fx:['blow']});A.sc('td','teddy',1262,500,.62,{id2:'teddy2',hop:18,fx:['squeak']});A.seek();
  A.item('candle',{id:m(c,.3,1.9)?alt(c,5,'candle.b','candle.c'):m(f,.3,5)?alt(f,3,'candle','candle.b'):0});
  A.item('qn',{id:m(q,.3,1.2)?'qn.shh':m(q,1.2,2.1)?'qn.wink':m(f,.3,2.4)?'qn.point':f>=2.4?'qn.shh':0});
  A.item('pod',{id:m(d,.3,2.2)||m(f,1.4,3.4)?'pod.o':0,dy:-hopA(d,.3,.9,1,22)});
  const roll=p>=.9&&p<1.9?360*ss(.9,1.9,p):0,rr=roll*Math.PI/180,ph=36;  // 繞著豆子中心轉，不是繞底部
  A.item('pea',{id:m(p,.3,2)||m(f,.4,4.6)?'pea.h':0,dx:-ph*Math.sin(rr),dy:ph*(Math.cos(rr)-1)-hopA(p,.3,1.8,2,70)-hopA(f,.4,2.4,3,80),r:roll});
  if(A.on('pea'))sparks(A,985,860,f,2.4,4.8,75);
  word(A,'噓……',860,720,hump(2.6,2.9,5,5.6,f),48,'#6a3a6a');}},
// 8 二十張床墊
{bg:'bg.8',FT:7.4,endAt:6.2,sk:B(1096,994,.6),
 st:{page:{img:'page.hold',x:730,y:988,s:.66,T:2.4,go:()=>{lst([.3,1],'heave');}},
  m1:{img:'mat1',x:985,y:900,s:1,T:2,go:()=>{lst([.3,.8],'puff');}},
  pile:{img:'pile',x:1290,y:990,s:.92,T:2,go:()=>{lst([.3],'rattle');}},
  ladder:{img:'ladder',x:1188,y:990,s:1,ts:1,T:2,go:()=>{lst([.3,.6,.9],'wood',380);}}},
 fgo:()=>{for(let i=0;i<19;i++){lst([.5+i*.24],'note',392*Math.pow(2,i/19));}lst([5.4],'bell');lst([5.6],'laugh');},
 draw(A){const g=A.e('page'),a=A.e('m1'),b=A.e('pile'),c=A.e('ladder'),f=A.f;
  A.sc('td','teddy',712,456,.55,{id2:'teddy2',hop:16,fx:['squeak']});A.sc('cd','candle',1262,500,.9,{id2:'candle.b',hop:14,fx:['bell']});A.seek();
  if(!A.on('m1'))A.put('pea',985,891,1.05);
  A.item('m1',{dy:-hopA(a,.3,1.4,2,30),sy:1+wig(a,.3,1.5,.08,14)});
  const n=f<0?0:toss(A,f,19,.5,.24,.45,[760,690],i=>[985,matTop(i)],i=>'ly'+[1,2,3,0][i%4]);
  A.item('page',{id:m(g,.3,2)?alt(g,3,'page.hold2','page.hold'):m(f,.3,5)?alt(f,4.2,'page.throw','page.hold2'):m(f,5,9)?'page.wave':0,dy:-hopA(g,.3,1.9,3,14)});
  A.item('pile',{id:m(b,.3,1.6)||m(f,.5,5)?'pile.j':0,r:wig(b,.3,1.6,5,13)});
  A.item('ladder',{r:wig(c,.3,1.7,3.4,11)});
  if(f>=.5&&f<6.6){const k=Math.min(20,n+1);word(A,String(k),860,520,hump(.5,.7,6,6.6,f),90,k===20?'#d9462e':blue);}
  if(f>=0)sparks(A,985,matTop(18)-30,f,5.2,7,130);
  word(A,'二十張！',985,400,hump(5.3,5.6,7.6,8.4,f),56,'#a8382c');}},
// 9 還有羽絨被
{bg:'bg.9',FT:7,sk:B(902,992,.6),
 st:{q1:{img:'q1',x:1062,y:FULL+3,s:.86,after:()=>({x:1062,y:QFULL+3}),T:2.4,go:()=>{lst([.3],'puff');}},
  pillow:{img:'pil',x:884,y:FULL+2,s:.8,ts:1.1,after:()=>({x:884,y:QFULL+2}),T:2,go:()=>{lst([.3,.8],'puff');}},
  ps:{img:'ps.night',x:722,y:990,s:.7,after:()=>({x:1006,y:QFULL+4}),T:2.4,go:()=>{lst([.3],'hey',600);lst([1.1],'laugh');}},
  basket:{img:'basket',x:1288,y:990,s:.82,T:2,go:()=>{lst([.3,.7],'puff');}}},
 fgo:()=>{for(let i=0;i<10;i++)lst([.4+i*.3],'puff');lst([2,2.5,3,3.5],'wood',420);lst([4.4],'hop');lst([5.2],'laugh');tune(5.4,[523,659,784,1047]);},
 draw(A){const a=A.e('q1'),b=A.e('pillow'),p=A.e('ps'),d=A.e('basket'),f=A.f;
  A.sc('cu','curt',770,156,1.15,{swing:6,fx:['blow']});A.sc('st','star',716,360+Math.sin(A.t*1.5)*5,.72,{id2:'star2',hop:22,fx:['bell']});A.seek();
  stack(A,985,19,0);
  const n=f<0?0:toss(A,f,20,.4,.15,.5,[1280,880],i=>[985,FULL-i*QS],i=>'qy'+[1,2,3,0][i%4],.96),up=-n*QS;
  A.item('basket',{id:m(d,.3,1.6)||m(f,.4,3.6)?'basket.j':0,r:wig(d,.3,1.4,4,14)});
  const top=A.on('ps')&&f>=4.6;
  A.item('q1',{id:m(a,.3,1.6)?'q1.b':0,dy:up-hopA(a,.3,1.3,2,26)});if(A.on('q1'))feathers(A,1062,FULL+up-60,a,.3,2.4);
  A.item('pillow',{id:m(b,.3,.7)||m(b,.9,1.3)?'pil.b':0,dy:up-hopA(b,.3,1.4,2,30)});
  // 公主：走到梯子邊，爬上去，坐到最上面
  let id=0,dx=0,dy=0;
  if(f>=.2){const[x,y]=path(f,[[.3,722,990],[1.7,1188,990],[4,1188,QFULL+70],[4.7,1006,QFULL+4]]);dx=x-722;dy=y-990-(f<1.7?hopA(f,.3,1.7,4,26):0)-hopA(f,4,4.7,1,50)-(f>=4.7?hopA(p,.3,1.6,2,28):0);id=f<1.7?'ps.night':f<4.3?alt(f,3.4,'ps.climbA','ps.climbB'):'ps.situp';}  // 爬上去以後再點，也留在上面
  else if(m(p,.3,2)){id=p<1?'ps.look':'ps.clap';dy=-hopA(p,1,2,2,26);}
  A.item('ps',{id,dx,dy});
  if(top)sparks(A,1006,QFULL-90,f,4.8,6.8,110);
  word(A,'好高喔！',820,200,hump(5,5.3,6.9,7.5,f),48,blue);}},
// 10 翻來又翻去
{bg:'bg.10',FT:6.4,dark:1,sk:B(1100,994,.6),
 st:{ps:{img:'bed.a',x:985,y:QFULL+6,s:1,T:2.6,go:()=>{lst([.4,1.2],'puff');lst([1.9],'hey',300);}},
  moon:{img:'m3',x:744,y:396,s:.66,ts:1.3,T:2.2,go:()=>{tune(.3,[659,784,1047]);}},
  sheep:{img:'sheep',x:1258,y:990,s:.9,T:2.4,go:()=>{lst([.3],'hey',330);lst([.9,1.5],'hop');}},
  teddy:{img:'teddy',x:722,y:990,s:.86,ts:1.35,T:2.2,go:()=>{lst([.3],'squeak');}}},
 fgo:()=>{lst([.5,1.6,2.7,3.8],'puff');lst([1],'note',523);lst([2.4],'note',659);lst([3.8],'note',784);lst([4.8],'owl');},
 draw(A){const p=A.e('ps'),n=A.e('moon'),s=A.e('sheep'),t=A.e('teddy'),f=A.f;
  A.sc('cd','candle',1262,500,.9,{id2:'candle.b',hop:14,fx:['bell']});A.sc('st','star',700,268+Math.sin(A.t*1.5)*4,.55,{id2:'star2',hop:20,fx:['bell']});A.seek();
  stack(A,985,19,20);
  A.item('moon',{id:m(n,.2,1.9)||m(f,4.6,9)?'m3.b':0,r:wig(n,.3,1.8,8,5)});if(A.on('moon'))sparks(A,744,350,n,.3,1.9,70);
  const toss_=m(p,.3,2.3)?(p<.9?'bed.b':p<1.6?'bed.c':'bed.d'):m(f,.4,4.6)?['bed.b','bed.c','bed.b','bed.c'][Math.floor((f-.4)/1.05)]:m(f,4.6,9)?'bed.d':0;
  A.item('ps',{id:toss_,dy:-hopA(p,.3,.9,1,16)-hopA(p,.9,1.6,1,16)-(m(f,.4,4.6)?Math.abs(Math.sin((f-.4)/1.05*Math.PI))*18:0)});
  // 小綿羊跳三下，每下數一聲
  A.item('sheep',{id:m(s,.3,2)||m(f,.4,4.4)?'sheep.j':0,dx:0,dy:-hopA(s,.3,1.7,2,80)-hopA(f,.5,1.5,1,130)-hopA(f,1.9,2.9,1,130)-hopA(f,3.3,4.3,1,130)});
  A.item('teddy',{id:m(t,.3,1.8)?alt(t,3,'teddy2','teddy'):0,r:wig(t,.3,1.8,9,8)});
  if(A.on('sheep'))['一','二','三'].forEach((w,i)=>{const a=1+i*1.4;word(A,w,1250,700,hump(a-.4,a-.1,a+.5,a+.8,f),60,blue);});
  word(A,'睡不著……',800,540,hump(4.8,5.1,6.6,7.2,f),46,'#5a4a8a');}},
// 11 睡得好嗎
{bg:'bg.11',FT:6.2,sk:B(846,456,.55),
 st:{sun:{img:'sun',x:776,y:318,s:.6,ts:1.2,T:2.4,go:()=>{tune(.3,[523,659,784]);}},
  qn:{img:'qn.stand',x:720,y:990,s:.55,T:2.4,go:()=>{lst([.3],'hey',560);}},
  ps:{img:'ps.tired',x:878,y:992,s:.73,T:2.6,go:()=>{lst([.3],'hey',380);lst([1.3],'blow');}},
  kg:{img:'kg.stand',x:1036,y:990,s:.54,T:2.4,go:()=>{lst([.3],'hey',220);}}},
 fgo:()=>{lst([.4],'hey',380);lst([1.6],'creak');lst([2.4],'bell');tune(2.6,[784,988,1175]);lst([4.6],'laugh');},
 draw(A){const s=A.e('sun'),q=A.e('qn'),p=A.e('ps'),k=A.e('kg'),f=A.f;
  A.sc('bd','bird',694,456,.62,{id2:'bird.sing',hop:20,fx:['tweet']});A.sc('vs','vase',958,498,.78,{id2:'vase2',swing:6,fx:['bell']});A.seek();
  // 國王抬起最下面那張床墊以上的整疊，露出豌豆
  const lift=f<0?0:ss(1.6,2.4,f)*(1-ss(4.4,5.2,f))*88;
  if(lift>0){A.put('pea.h',1230,892,1.25);sparks(A,1230,850,f,2.2,4.6,90);}
  stack(A,1230,19,20,.75,lift);
  A.item('sun',{id:m(s,.3,2)||m(f,2,9)?'sun.b':0,k:1+.1*hump(.3,.8,1.6,2.1,s),r:wig(s,.3,2,10,4)});if(A.on('sun'))sparks(A,776,318,s,.3,2,90);
  A.item('qn',{id:m(q,.3,2.1)?'qn.ask':m(f,2.4,4.6)?'qn.wow':f>=4.6?'qn.hug':0});
  A.item('ps',{id:m(p,.3,1.2)?'ps.rub':m(p,1.2,2.4)?'ps.yawn':m(f,.3,2.4)?'ps.tell':f>=2.4?'ps.clap':0});
  A.item('kg',{id:m(k,.3,2)?'kg.wow':m(f,1.2,4.8)?'kg.in':f>=4.8?'kg.wow':0,dx:f<0?0:28*ss(.8,1.4,f)*(1-ss(4.8,5.4,f)),dy:-hopA(k,.3,.9,1,26)});
  word(A,'床上有硬硬的東西！',900,560,hump(.4,.7,2.2,2.6,f),40,'#6a3a6a');word(A,'是真公主！',940,470,hump(3,3.3,5.8,6.4,f),54,'#a8382c');}},
// 12 真公主找到了
{bg:'bg.12',FT:6.2,sk:B(1006,994,.6),
 st:{pc:{img:'pc.stand',x:752,y:988,s:.72,T:2.4,go:()=>{lst([.3],'laugh');}},
  ps:{img:'ps.wed',x:908,y:990,s:.72,T:2.4,go:()=>{tune(.3,[659,784,988]);}},
  case:{img:'case',x:1100,y:832,s:.9,T:2.4,go:()=>{lst([.3],'bell');lst([1],'bell');}},
  cake:{img:'cake',x:1274,y:874,s:1.2,T:2.4,go:()=>{lst([.3],'pop');}}},
 fgo:()=>{lst([.3],'bell');lst([.8,1.6,2.4],'pop');tune(2.6,[523,659,784,1047,784,1047]);lst([4.6],'laugh');},
 draw(A){const p=A.e('pc'),w=A.e('ps'),c=A.e('case'),k=A.e('cake'),f=A.f;
  A.sc('bf','bf',870,500+Math.sin(A.t*2)*10,.72,{id2:'bf2',hop:60,fx:['note']});A.sc('fl','flag',985,226,.8,{id2:'flag2',swing:9,fx:['blow']});A.seek();
  A.item('pc',{id:m(p,.3,2)?'pc.up':m(f,.4,3)?'pc.up':m(f,3,6.4)?'pc.wave':0,dy:-hopA(p,.3,1.5,2,40)-hopA(f,.4,3,4,34)});
  A.item('ps',{id:m(w,.3,2)?alt(w,3,'ps.wed2','ps.wed'):m(f,.6,6.4)?'ps.wedw':0,dy:-hopA(w,.3,1.7,2,14)});
  A.item('case',{id:m(c,.3,2)||m(f,1.6,9)?'case.b':0,dy:-hopA(c,.3,1,1,14)});if(A.on('case'))sparks(A,1100,752,c,.3,2,90);
  A.item('cake',{id:m(k,.3,2)||m(f,.5,9)?'cake2':0,dy:-hopA(k,.3,1.2,2,18)});
  if(f>=0&&f<6.4&&!thumb)for(let i=0;i<34;i++){const t=(f-.2-(i%7)*.22)/2.4;if(t<=0||t>=1)continue;fade(A,hump(0,.1,.75,1,t),()=>A.put('cf'+i%5,680+(i*137)%620+Math.sin(t*9+i)*24,80+t*860,1.1,t*500+i*40));}
  if(A.on('pc')&&A.on('ps'))hearts(A,830,660,f,2.6,6);
  word(A,'恭喜恭喜！',990,420,hump(2.6,2.9,5.6,6.2,f),52,'#a8382c');}},
]});}

START();
