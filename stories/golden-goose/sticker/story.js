// 《金鵝》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、pr.js、bg.js
// 規矩：角色不轉零件，換整張姿勢
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70,id='spark')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<4;i++){const k=((t-a)*.6+i/4)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.3,b,t),()=>A.put('heart',x+Math.sin(k*5+i*2)*30+(i-1.5)*46,y-k*180,.7+k*.4));}};
const fallP=(A,t,a,b,id,xs,y0,y1)=>{if(!m(t,a,b))return;xs.forEach((x,i)=>{const k=clamp((t-a-(i%5)*.3)/(b-a-1.3));if(k<=0||k>=1)return;fade(A,hump(0,.1,.8,1,k),()=>A.put(id,x+Math.sin(k*8+i)*36,lerp(y0,y1,k),1.3,Math.sin(k*7+i*2)*60));});};
const pow=(A,x,y,f,a,t='啵！')=>{sparks(A,x,y,f,a,a+.8,56,'spark.y');word(A,t,x,y-34,hump(a,a+.15,a+.6,a+.9,f),44,...gold);};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const hi=(t,f)=>lst([t,t+.2],'hey',f);
const cloud=(A,n,x,y,s=.5)=>A.sc(n,'cl',x+Math.sin(A.t*.1+x)*16,y,s,{id2:'cl.b',hop:20,fx:'puff'});
const bird=(A,n,x,y,s=.7)=>A.sc(n,'bird',x,y,s,{hop:40,fx:'tweet',id2:'bird.b'});
const bfly=(A,n,x,y,s=.9)=>A.sc(n,'bf',x,y+Math.sin(A.t*2+x)*6,s,{id2:'bf2',hop:40,fx:'blip'});
const sk=(x,y,s=.9)=>({img:'ms',hap:'ms.h',x,y,s});
// 貼紙的小演出裡換姿勢
const flip2=(e,a,b,sp,x,y,base=0)=>m(e,a,b)?alt(e-a,sp,x,y):base;
BOOK({side:'#e6dcc4',tray:'#6f9bb0',pages:[
// 1 哥哥不分享
{bg:'bg.1',FT:6.4,sk:sk(1125,706,.8),
 st:{b1:{img:'b1.stand',x:748,y:990,s:.6,T:2.4,go:()=>{hi(.3,300);lst([.9],'wood',240);}},
  b2:{img:'b2.stand',x:1256,y:990,s:.6,T:2.4,go:()=>{hi(.3,340);lst([.9],'wood',260);}},
  gm:{img:'gm.stand',x:1000,y:906,s:.66,T:2.4,go:()=>{hi(.3,230);lst([1.2],'tummy');}},
  bk:{img:'bk',x:1000,y:996,s:.7,ts:1.2,T:2.2,go:()=>{lst([.3],'pop');lst([1.6],'wood',300);}}},
 fgo:()=>{hi(.4,230);lst([1.6,1.9],'hey',300);lst([2.9,3.5,4.1],'wood',180);lst([2.9,3.5,4.1],'clank');lst([4.8],'hey',200);lst([5.9],'win');},
 draw(A){const x=A.e('b1'),h=A.e('b2'),g=A.e('gm'),q=A.e('bk'),f=A.f,chop=m(f,2.6,4.6);
  cloud(A,'c1',800,205,.6);cloud(A,'c2',1160,400,.45);bird(A,'bd',980,330,.7);
  A.put('sap',866,952,.82,wig(f,3,4.5,4,30));A.put('sap',1138,952,.82,-wig(f,3,4.5,4,30));A.seek();
  const pose=(e,n)=>m(e,.3,1.7)?alt(e,2.6,n+'.up',n+'.stand'):m(f,1.3,2.6)?n+'.no':chop?alt(f,3.4,n+'.up',n+'.hit'):f>=4.6?n+'.ouch':0;
  A.item('gm',{id:m(g,.2,2)?alt(g,3,'gm.ask','gm.ask2'):m(f,.2,2.6)?'gm.ask':f>=2.6?'gm.tum':0});
  A.item('b1',{id:pose(x,'b1'),dy:-hopA(f,4.8,6,2,12)});
  const b=pose(h,'b2');A.item('b2',{id:b==='b2.up'||b==='b2.hit'?b+'.m':b,dy:-hopA(f,4.8,6,2,12)});
  A.item('bk',{id:m(q,.3,1.7)?'bk.o':0,dy:-hopA(q,.2,.9,1,14)});
  word(A,'分我一點好嗎？',1000,590,hump(.3,.6,1.3,1.6,f),44,...gold);
  word(A,'不要！',800,640,hump(1.5,1.7,2.4,2.7,f),48,...blue);word(A,'不要！',1200,640,hump(1.7,1.9,2.4,2.7,f),48,...blue);
  if(chop){const k=(f*1.7)%1;word(A,'叩！',870,640,k<.6?.9:0,40,...gold);word(A,'叩！',1130,640,k>.4?.9:0,40,...gold);}
  word(A,'手好痠！回家了。',1000,590,hump(4.8,5.1,6,6.4,f),46,...sage);
  word(A,'分我一點好嗎？',1000,590,hump(.3,.5,1.6,2,g),40,...gold);}},
// 2 小弟也想去
{bg:'bg.2',FT:5.8,sk:sk(1296,826,.8),
 st:{bo:{img:'bo.stand',x:985,y:990,s:.72,T:2.2,go:()=>{hi(.3,520);lst([.4,.9],'hop');}},
  mom:{img:'mom.stand',x:1190,y:990,s:.64,T:2.4,go:()=>{hi(.3,430);}},
  hb:{img:'hb',x:716,y:903,s:.82,ts:1.2,T:2,go:()=>{lst([.3,.7],'wood',520);}},
  sj:{img:'sj',x:826,y:903,s:.72,ts:1.2,T:2.2,go:()=>{lst([.3,.6,.9],'gulu',2);}}},
 fgo:()=>{hi(.3,430);lst([1.3,1.9],'hop');lst([2.6],'pop');hi(3.4,520);lst([5.2],'win');},
 draw(A){const x=A.e('bo'),o=A.e('mom'),h=A.e('hb'),s=A.e('sj'),f=A.f;
  A.sc('fl','flame',655,810,.9,{id2:'flame.b',hop:8,fx:'puff'});bird(A,'bd',1062,438,.55);A.seek();
  A.item('mom',{id:m(o,.2,2.2)?alt(o,3,'mom.wave','mom.wave2'):m(f,.2,2.6)?'mom.give':f>=3?alt(f,2.4,'mom.wave','mom.wave2'):0});
  A.item('bo',{id:m(x,.2,1.9)?alt(x,3,'bo.wave','bo.wave2'):f>=2.6?alt(f,2.4,'bo.bag','bo.bag'):m(f,.2,2.6)?'bo.share':0,dy:-hopA(x,.2,1.6,3,26)-hopA(f,3.2,5,4,30)});
  // 餅和水飛到小弟手上的布包裡
  const go=(a,tx,ty,q)=>{const k=ss(a,a+1,f);return{dx:(tx-q.x)*k,dy:(ty-q.y)*k-Math.sin(k*Math.PI)*140,k:Math.max(.001,1-ss(a+.75,a+1.1,f))};};
  if(f>=1){A.item('hb',go(1.1,915,872,A.q('hb')));A.item('sj',go(1.6,915,872,A.q('sj')));}else{A.item('hb',{id:m(h,.3,.6)||m(h,.8,1.1)?'hb.knock':0});A.item('sj',{id:m(s,.3,1.7)?'sj.b':0,r:wig(s,.2,1.8,8,13)});}
  word(A,'我也要去！',985,600,Math.max(hump(.3,.5,1.6,1.9,x),0),44,...blue);word(A,'路上要小心喔！',1150,570,hump(.3,.6,1.8,2.2,f),44,...gold);word(A,'我出門囉！',985,590,hump(3.3,3.6,5.2,5.8,f),48,...blue);notes(A,985,580,f,3.4,5.6);
  word(A,'叩叩！',720,790,hump(.3,.5,1.3,1.6,h),38,...sage);}},
// 3 分給老爺爺
{bg:'bg.3',FT:5.8,sk:sk(664,800,.8),
 st:{bo:{img:'bo.stand',x:766,y:962,s:.68,T:2.2,go:()=>{hi(.3,520);}},
  gm:{img:'gm.stand',x:1236,y:962,s:.72,T:2.4,go:()=>{hi(.3,230);lst([1],'tummy');}},
  cloth:{img:'cloth',x:1000,y:998,s:.76,ts:1.1,T:2,go:()=>{lst([.2,.8],'blow');}},
  hb:{img:'hb',x:938,y:964,s:.76,ts:1.3,T:2,go:()=>{lst([.3,.7],'wood',520);}},
  sj:{img:'sj',x:1070,y:966,s:.64,ts:1.3,T:2.2,go:()=>{lst([.3,.6],'gulu',2);}}},
 fgo:()=>{hi(.3,520);lst([1.7,2.7],'pop');lst([1.8,2.8],'bell');lst([3.4,3.9],'yum');hi(4.4,520);lst([5.2],'win');},
 draw(A){const x=A.e('bo'),g=A.e('gm'),cl=A.e('cloth'),h=A.e('hb'),s=A.e('sj'),f=A.f;
  bfly(A,'bf1',880,520,.9);A.sc('sh','shroom',1330,706,.9,{id2:'shroom.b',hop:14,fx:'blip'});bird(A,'bd',1100,420,.6);A.seek();
  A.item('bo',{id:m(x,.2,1.9)?alt(x,3,'bo.wave','bo.wave2'):m(f,.2,3.2)?'bo.share':m(f,3.2,4.4)?'bo.stand':f>=4.4?'bo.joy':0,dy:-hopA(f,4.4,5.6,3,18)});
  A.item('gm',{id:m(g,.2,2)?alt(g,2.6,'gm.tum','gm.ask'):m(f,.2,3.2)?'gm.ask':f>=3.2?'gm.joy':0,dy:-hopA(f,4.4,5.6,3,14)});
  A.item('cloth',{id:m(cl,.2,1.6)?alt(cl,5,'cloth.f','cloth'):0});
  A.item('hb',{id:f>=1.9?'cake':m(h,.3,.6)||m(h,.8,1.1)?'hb.knock':0,dy:-hopA(f,1.8,2.5,1,30)});
  A.item('sj',{id:f>=2.9?'juice':m(s,.3,1.7)?'sj.b':0,r:wig(s,.2,1.8,8,13),dy:-hopA(f,2.8,3.5,1,30)});
  if(!A.on('hb')||!A.on('sj')){}
  pow(A,938,900,f,1.8);pow(A,1070,860,f,2.8);
  word(A,'一起吃吧！',800,600,Math.max(hump(.3,.6,1.4,1.7,f),hump(.3,.5,1.6,2,x)),44,...blue);word(A,'好甜的蛋糕！',1200,600,hump(3.4,3.7,4.8,5.3,f),44,...gold);hearts(A,1000,720,f,3.6,5.6);}},
// 4 樹根裡的寶貝
{bg:'bg.4',FT:6.6,dark:1,sk:sk(908,1002,.8),
 st:{tree:{img:'tree',x:1214,y:968,s:.86,T:2.4,go:()=>{lst([.2,.7,1.2],'blow');}},
  bo:{img:'bo.axe',x:1016,y:984,s:.66,T:2.2,go:()=>{hi(.3,520);lst([1],'wood',240);}},
  gm:{img:'gm.stand',x:792,y:984,s:.68,T:2.4,go:()=>{hi(.3,230);}},
  sq:{img:'sq',x:690,y:842,s:.86,ts:1.25,T:2.4,go:()=>{lst([.3,.8],'squeak');lst([.3,1.1],'hop');}}},
 fgo:()=>{hi(.3,230);lst([1,1.6,2.2],'wood',200);lst([2.8],'creak');lst([3.6],'dong');lst([4.2],'quack');lst([4.4],'bell');lst([6],'win');},
 draw(A){const t=A.e('tree'),x=A.e('bo'),g=A.e('gm'),q=A.e('sq'),f=A.f;
  A.sc('ow','owl',700,560,.85,{id2:'owl.b',hop:12,fx:'owl'});bird(A,'bd',1000,450,.7);A.seek();
  const fell=f>=3.5,w=wig(f,1.1,2.8,4,26);
  A.item('tree',{id:fell?'tree.down':m(t,.2,2)?alt(t,6,'tree.sh','tree'):0,r:w,sy:1-.62*ss(2.8,3.5,f)*(fell?0:1),dy:0});
  // 金鵝從樹根裡升上來
  if(f>=3.7){const k=ss(3.7,4.5,f);A.clip(c=>c.rect(1060,600,330,905-600),()=>A.put(m(f,4.5,6)?alt(f,4,'gs.up','gs.mid'):'gs',1216,lerp(1010,905,k),.66,0));sparks(A,1220,830,f,3.9,6.4,120,'spark.y');}
  A.item('gm',{id:m(g,.2,2)||m(f,.2,3)?'gm.point':f>=4.5?'gm.joy':0});
  A.item('sq',{id:m(q,.2,1.8)||m(f,4.2,6)?alt(Math.max(q,f),4,'sq.j','sq'):0,dy:-hopA(q,.2,1.6,2,34)-hopA(f,4.4,6,3,30)});
  A.item('bo',{id:m(x,.2,1.6)?alt(x,2.6,'bo.axe.up','bo.axe'):m(f,.8,2.8)?alt(f,3.3,'bo.axe.up','bo.axe.hit'):f>=4.5?'bo.joy':0,dy:-hopA(f,4.6,6,3,22)});
  word(A,'就是這棵喔！',800,640,Math.max(hump(.3,.5,1.4,1.7,f),hump(.3,.5,1.6,2,g)),42,...gold);if(m(f,1,2.8)){word(A,'叩！',1140,660,(f*1.65)%1<.55?.9:0,42,...gold);}
  word(A,'哇！金色的鵝！',1000,520,hump(4.4,4.7,6,6.6,f),50,...gold);}},
// 5 黏住了
{bg:'bg.5',FT:6.6,dark:1,sk:sk(690,992,.8),
 st:{goose:{img:'gs',x:1206,y:902,s:.74,T:2.4,go:()=>{lst([.3,1],'quack');}},
  s1:{img:'s1.look',x:1032,y:962,s:.56,T:2.2,go:()=>{hi(.3,560);}},
  s2:{img:'s2.look',x:928,y:966,s:.56,T:2.2,go:()=>{hi(.3,610);}},
  s3:{img:'s3.look',x:822,y:970,s:.56,T:2.2,go:()=>{hi(.3,680);lst([.5,1],'hop');}}},
 fgo:()=>{hi(.3,560);lst([1.2,2.6,4],'pop');lst([1.9],'hey',610);lst([3.3],'hey',680);lst([1.4],'quack');lst([4.6,5.2],'hey',400);lst([6.1],'win');},
 draw(A){const q=A.e('goose'),x=A.e('s1'),h=A.e('s2'),g=A.e('s3'),f=A.f;
  A.sc('l1','lant',870,150,.9,{id2:'lant.b',swing:12,fx:'bell'});A.sc('l2','lant',1130,208,.9,{id2:'lant.b',swing:12,fx:'bell'});A.sc('mo','spark',915,262,.8,{hop:16,fx:'note'});A.seek();
  A.put('stool',1206,990,1);
  A.item('goose',{id:m(q,.2,1.9)?alt(q,4,'gs.up','gs.o'):m(f,1.3,1.9)||m(f,4.6,6)?alt(f,4,'gs.up','gs.mid'):0,dy:-hopA(q,.2,1.6,2,20)});
  const pose=(n,e,a,look)=>m(e,.2,1.9)?look:f>=a+.9?m(f,4.4,6.2)?alt(f,2.6,n+'.st2',n+'.st'):n+'.st':f>=a?n+'.reach':0;
  A.item('s1',{id:pose('s1',x,.3,'s1.look2'),dy:-hopA(f,4.4,6,4,14)});
  A.item('s2',{id:pose('s2',h,1.7,alt(h,3,'s2.toe','s2.look')),dy:-hopA(f,4.55,6.1,4,14)});
  A.item('s3',{id:pose('s3',g,3.1,'s3.wave'),dy:-hopA(g,.2,1.6,3,24)-hopA(f,4.7,6.2,4,14)});
  pow(A,1112,800,f,1.2);pow(A,982,816,f,2.6);pow(A,878,822,f,4);
  word(A,'好漂亮！',1030,640,hump(.3,.5,1.6,2,x),42,...gold);word(A,'黏住了！',950,600,hump(4.6,4.9,6,6.6,f),54,...gold);}},
// 6 牧師也黏住
{bg:'bg.6',FT:6.4,sk:sk(768,742,.75),
 st:{bo:{img:'bo.goose',x:1250,y:968,s:.5,ts:1.25,T:2.2,go:()=>{lst([.4],'quack');lst([.3,.7],'hop');}},
  girls:{img:'girls',x:1006,y:986,s:.5,ts:1.1,T:2.4,go:()=>{hi(.3,600);hi(1,700);}},
  pa:{img:'pa.stand',x:820,y:988,s:.5,ts:1.25,T:2.4,go:()=>{hi(.3,240);}},
  sx:{img:'sx.stand',x:728,y:990,s:.5,ts:1.25,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'bell');}}},
 fgo:()=>{hi(.3,240);lst([1.6,3],'pop');hi(2.3,300);lst([3.6,4,4.4,4.8,5.2],'wood',220);lst([3.8],'quack');lst([4.4],'dong');lst([5.9],'win');},
 draw(A){const x=A.e('bo'),g=A.e('girls'),p=A.e('pa'),s=A.e('sx'),f=A.f,walk=m(f,3.4,5.8),step=d=>-hopA(f+d,3.4,5.8,5,16);
  cloud(A,'c1',900,205,.55);A.sc('bl','bell',1200,492,.5,{swing:30,fx:'dong'});bird(A,'bd',1010,330,.6);A.seek();
  A.item('bo',{id:m(x,.2,1.8)||walk?alt(Math.max(x,f),3,'bo.goose2','bo.goose'):0,dy:step(0)-hopA(x,.2,1.6,3,18)});
  A.item('girls',{id:m(g,.2,2)||walk?alt(Math.max(g,f),2.8,'girls.2','girls'):0,dy:step(.12),r:wig(g,.2,2,2.4,9)});
  A.item('pa',{id:m(p,.2,2)?alt(p,2.6,'pa.scold','pa.scold2'):m(f,.2,1.2)?alt(f,3,'pa.scold','pa.scold2'):m(f,1.2,1.8)?'pa.reach':f>=1.8?walk?alt(f,2.8,'pa.st2','pa.st'):'pa.st':0,dy:step(.24)});
  A.item('sx',{id:m(s,.2,2)?alt(s,3,'sx.ring','sx.stand'):m(f,2.2,2.9)?'sx.reach':f>=2.9?walk?alt(f,2.8,'sx.st2','sx.st'):'sx.st':0,dy:step(.36)});
  pow(A,902,840,f,1.8);pow(A,812,836,f,2.9);
  word(A,'快放手！',850,650,hump(.3,.6,1.2,1.6,f),46,...blue);word(A,'走呀走！',1100,620,hump(3.8,4.1,5.6,6.2,f),50,...gold);word(A,'哎呀呀！',1000,660,hump(.3,.5,1.6,2,g),42,...sage);}},
// 7 數一數
{bg:'bg.7',FT:7.2,sk:sk(692,716,.75),
 st:{bo:{img:'bo.goose',x:1295,y:972,s:.42,ts:1.35,T:2.2,go:()=>{lst([.4],'quack');}},
  girls:{img:'girls',x:1092,y:988,s:.42,ts:1.15,T:2.4,go:()=>{hi(.3,600);}},
  pair:{img:'pair',x:904,y:990,s:.42,ts:1.25,T:2.4,go:()=>{hi(.3,260);lst([.9],'bell');}},
  f1:{img:'f1.stand',x:774,y:992,s:.42,ts:1.35,T:2.4,go:()=>{hi(.3,330);}},
  f2:{img:'f2.stand',x:706,y:996,s:.42,ts:1.35,T:2.4,go:()=>{hi(.3,280);}}},
 fgo:()=>{lst([.9,1.9],'pop');[0,1,2,3,4,5,6].forEach(i=>later(2.6+i*.42,()=>play('note',520+i*60)));lst([5.7],'bell');lst([6.7],'win');},
 draw(A){const x=A.e('bo'),g=A.e('girls'),p=A.e('pair'),a=A.e('f1'),b=A.e('f2'),f=A.f,walk=m(f,5.8,7);
  A.sc('sun','spark',862,330,1,{hop:20,fx:'bell'});bird(A,'bd1',1010,420,.65);bird(A,'bd2',1180,300,.55);cloud(A,'c1',720,220,.5);A.seek();
  const no=i=>-hopA(f,2.6+i*.42,3+i*.42,1,30);
  A.item('bo',{id:m(x,.2,1.8)||walk?alt(Math.max(x,f),3,'bo.goose2','bo.goose'):0,dy:-hopA(x,.2,1.6,3,16)-hopA(f,5.8,7,3,14)});
  A.item('girls',{id:m(g,.2,2)||walk?alt(Math.max(g,f),2.8,'girls.2','girls'):0,dy:no(1)*.6,r:wig(g,.2,2,2.4,9)});
  A.item('pair',{id:m(p,.2,2)||walk?alt(Math.max(p,f),2.8,'pair.2','pair'):0,dy:no(3)*.6,r:wig(p,.2,2,3,9)});
  A.item('f1',{id:m(a,.2,2)?alt(a,3,'f1.wave','f1.stand'):m(f,.2,.9)?'f1.reach':f>=.9?walk?alt(f,2.8,'f1.st2','f1.st'):'f1.st':0,dy:no(5)});
  A.item('f2',{id:m(b,.2,2)?alt(b,3,'f2.wave','f2.stand'):m(f,1.2,1.9)?'f2.reach':f>=1.9?walk?alt(f,2.8,'f2.st2','f2.st'):'f2.st':0,dy:no(6)});
  pow(A,834,880,f,.9);pow(A,764,884,f,1.9);
  // 一到七：數跟著鵝的人
  [1169,1092,1015,943,865,774,706].forEach((X,i)=>word(A,String(i+1),X,742-(i%2)*0,f>2.6+i*.42?ss(2.6+i*.42,2.9+i*.42,f)*(1-ss(6.6,7.2,f)):0,44,...gold));
  word(A,'七個人！',1000,620,hump(5.6,5.9,6.8,7.2,f),60,...blue);word(A,'我來拉！',740,740,hump(.3,.5,1.6,2,a),38,...sage);}},
// 8 公主笑了
{bg:'bg.8',FT:7,sk:sk(1304,744,.75),
 st:{pr:{img:'pr.bored',x:702,y:814,s:.54,T:2.4,go:()=>{hi(.3,300);lst([.9],'blow');}},
  kg:{img:'kg.stand',x:848,y:832,s:.5,ts:1.15,T:2.4,go:()=>{hi(.3,200);lst([.8],'note',392);}},
  bo:{img:'bo.goose',x:1276,y:972,s:.5,ts:1.25,T:2.2,go:()=>{lst([.4],'quack');}},
  line:{img:'line',x:1030,y:988,s:.42,ts:1.1,T:2.4,go:()=>{hi(.3,600);hi(.8,300);}}},
 fgo:()=>{lst([.3,.7,1.1,1.5],'wood',220);lst([.9],'quack');hi(1.8,500);lst([2.4,3,3.6],'laugh');lst([4.2],'pop');lst([4.3],'bell');hi(4.8,600);lst([6.4],'win');},
 draw(A){const p=A.e('pr'),k=A.e('kg'),x=A.e('bo'),l=A.e('line'),f=A.f,tumble=m(f,.2,4.2);
  cloud(A,'c1',800,170,.5);bird(A,'bd',1130,230,.65);A.sc('ft','drop',1200,600,1.6,{hop:60,fx:'water'});A.seek();
  A.item('pr',{id:m(p,.2,2)?alt(p,1.8,'pr.sigh','pr.bored'):m(f,1.4,2.3)?'pr.look':m(f,2.3,5.6)?alt(f,3.4,'pr.laugh','pr.laugh2'):f>=5.6?'pr.laugh2':0,dy:-hopA(f,2.4,5.6,6,16)});
  A.item('kg',{id:m(k,.2,2)?alt(k,2.4,'kg.say','kg.stand'):m(f,3,5)?'kg.wow':f>=5?'kg.nod':0});
  A.item('line',{id:f>=4.2?'line.f':m(l,.2,2)||tumble?alt(Math.max(l,f),2.8,'line.2','line'):0,r:wig(l,.2,2,2,9)+wig(f,.3,4,3.2,7),dy:-hopA(f,.3,4,6,12)-hopA(f,4.4,5.8,3,26)});
  A.item('bo',{id:m(x,.2,1.8)||tumble?alt(Math.max(x,f),3,'bo.goose2','bo.goose'):f>=4.2?'bo.goose.hi':0,dy:-hopA(x,.2,1.6,3,18)-hopA(f,.3,4,6,14)});
  word(A,'唉，好無聊。',815,490,hump(.3,.5,1.6,2,p),40,...blue);word(A,'哎呀呀！',1120,620,hump(.4,.7,1.9,2.3,f),46,...sage);
  word(A,'哈哈哈哈！',836,490,hump(2.3,2.6,4.6,5,f),54,...gold);pow(A,1060,720,f,4.2,'啵！');word(A,'鬆開了！',1060,600,hump(4.6,4.9,6,6.6,f),52,...gold);hearts(A,760,620,f,4.8,6.9);}},
// 9 喝光果汁
{bg:'bg.9',FT:7,dark:1,sk:sk(1308,748,.75),
 st:{kg:{img:'kg.stand',x:744,y:986,s:.56,T:2.4,go:()=>{hi(.3,200);}},
  th:{img:'th.stand',x:932,y:986,s:.62,T:2.2,go:()=>{hi(.3,260);}},
  brl:{img:'brl',x:1252,y:992,s:.82,T:2.4,go:()=>{lst([.3,.8],'wood',180);lst([.4],'water');}},
  mug:{img:'mug',x:1070,y:992,s:.9,ts:1.15,T:2.2,go:()=>{lst([.3,.6],'gulu',2);}}},
 fgo:()=>{hi(.3,200);lst([1,1.9,2.8,3.7],'gulu',4);lst([4.3],'wood',160);lst([4.9],'hey',240);lst([5.4],'bell');lst([6.4],'win');},
 draw(A){const k=A.e('kg'),t=A.e('th'),b=A.e('brl'),u=A.e('mug'),f=A.f,drink=m(f,1,4.6);
  A.sc('lp1','spark',740,330,1.3,{hop:14,fx:'bell'});A.sc('sb','brl.s',1088,824,.8,{id2:'brl.s',hop:24,fx:'wood'});A.seek();
  A.item('kg',{id:m(k,.2,2)||m(f,.2,1)?'kg.point':m(f,4.6,5.6)?'kg.wow':f>=5.6?'kg.nod':0});
  A.item('brl',{id:f>=4.3?'brl.side':f>=3.6?'brl.e':0,r:wig(b,.2,1.9,4,14)+wig(f,1.2,3.6,2.4,10)});
  A.item('mug',{id:drink?'table.e':f>=4.6?'mug.e':m(u,.2,1.6)?alt(u,4,'mug.s','mug'):0,dy:0});
  A.item('th',{id:m(t,.2,1.9)?'th.sad':drink?alt(f,2.2,'th.drink','th.cup'):f>=4.6?'th.full':0,dy:-hopA(f,5,6.4,3,22)});
  word(A,'喝得光嗎？',780,620,hump(.3,.5,1,1.3,f),42,...blue);if(drink)word(A,'咕嘟咕嘟！',990,640,.7+.3*Math.sin(f*7),46,...gold);
  word(A,'喝光光！',1000,600,hump(4.9,5.2,6.4,7,f),56,...gold);word(A,'好渴喔。',930,660,hump(.3,.5,1.5,1.9,t),40,...sage);}},
// 10 麵包山
{bg:'bg.10',FT:7,sk:sk(662,748,.75),
 st:{kg:{img:'kg.stand',x:738,y:984,s:.54,T:2.4,go:()=>{hi(.3,200);}},
  hu:{img:'hu.stand',x:896,y:990,s:.66,T:2.2,go:()=>{lst([.3],'tummy');}},
  bm:{img:'bm',x:1114,y:990,s:.7,T:2,go:()=>{lst([.3,.9],'pop');}},
  bo:{img:'bo.stand',x:1296,y:988,s:.54,ts:1.2,T:2.2,go:()=>{hi(.3,520);}}},
 fgo:()=>{lst([.8,1.5,2.2,2.9,3.6,4.3],'yum');lst([1.4,3,4.3],'pop');lst([5],'tummy');lst([5.4],'hey',200);lst([6.4],'win');},
 draw(A){const k=A.e('kg'),h=A.e('hu'),b=A.e('bm'),x=A.e('bo'),f=A.f;
  A.sc('ov','flame',1000,752,.7,{id2:'flame.b',hop:8,fx:'puff'});bird(A,'bd',1090,300,.6);A.seek();
  A.item('kg',{id:m(k,.2,2)||m(f,.2,.8)?'kg.point':m(f,4.6,5.8)?'kg.wow':f>=5.8?'kg.nod':0});
  A.item('bm',{id:f>=4.4?'bm.0':f>=3?'bm.1':f>=1.6?'bm.3':m(b,.2,.8)||m(b,1,1.6)?'bm.hop':0});
  const eat=(a,c)=>alt(f,2.8,a,c);
  A.item('hu',{id:m(h,.2,1.9)?'hu.sad':m(f,.6,2.6)?eat('hu.hold','hu.eat'):m(f,2.6,4.6)?eat('hu.mid2','hu.mid'):f>=4.6?'hu.full':0,k:1,dy:-hopA(f,5.2,6.4,2,14)});
  A.item('bo',{id:m(x,.2,1.9)||m(f,.2,1.6)?alt(Math.max(x,f),3,'bo.wave','bo.wave2'):f>=4.6?'bo.joy':0,dy:-hopA(f,5,6.6,3,22)});
  if(m(f,.5,4.4))for(let i=0;i<3;i++){const q=((f-.5)*.9+i/3)%1;fade(A,hump(0,.1,.8,1,q),()=>A.put('brd',lerp(1090,915,q),lerp(850,810,q)-Math.sin(q*Math.PI)*130,.7*(1-q*.4),q*300));}
  if(m(f,.8,4.6))word(A,'啊嗚啊嗚！',900,620,.7+.3*Math.sin(f*7),46,...gold);
  word(A,'好飽喔！',900,620,hump(5,5.3,6.4,7,f),54,...gold);word(A,'好餓喔。',896,640,hump(.3,.5,1.5,1.9,h),40,...sage);word(A,'請慢慢吃。',1250,700,hump(.3,.5,1.6,2,x),38,...blue);}},
// 11 會跑的船
{bg:'bg.11',FT:8,sk:sk(822,806,.75),
 st:{hull:{img:'hull',x:1010,y:950,s:.82,T:2.2,go:()=>{lst([.3,.9],'creak');}},
  sail:{img:'sail',x:1010,y:862,s:.82,T:2.2,go:()=>{lst([.3],'blow');}},
  wheel:{img:'wheel',x:1010,y:996,s:.82,ts:1.1,T:2.2,go:()=>{lst([.3,.5,.7,.9],'wood',420);}},
  gm:{img:'gm.stand',x:724,y:990,s:.66,T:2.4,go:()=>{hi(.3,230);}}},
 fgo:()=>{hi(.3,230);[1.2,1.5,1.8,2.1,2.4].forEach(t=>later(t,()=>play('wood',300)));lst([2.9],'water');lst([3.4],'blow');lst([4.2],'water');[5.4,5.7,6,6.3].forEach(t=>later(t,()=>play('wood',300)));lst([7.3],'win');},
 draw(A){const h=A.e('hull'),s=A.e('sail'),w=A.e('wheel'),g=A.e('gm'),f=A.f;
  A.sc('gu1','gull',900,420,.9,{id2:'gull.b',hop:30,fx:'tweet'});A.sc('gu2','gull',1140,300,.7,{id2:'gull.b',hop:30,fx:'tweet'});A.sc('bt','boat.far',1190+Math.sin(A.t*.6)*14,700,.9,{swing:14,fx:'bell'});A.sc('lh','spark',1300,316,1,{hop:12,fx:'bell'});A.seek();
  const dx=f>0?170*(ss(1.2,3.2,f)-ss(5.2,6.8,f)):0,bob=m(f,3.2,5.2)?Math.sin((f-3.2)*6.2832)*9:0,roll=m(f,1.2,3.2)||m(f,5.2,6.8),fr=['wheel','wheel.b','wheel.c'][Math.floor((roll?f:m(w,.2,1.8)?w:0)*9)%3];
  A.item('sail',{id:m(s,.2,1.9)||m(f,.6,7)?'sail.p':0,dx,dy:bob,r:wig(s,.2,1.9,3,7)});
  A.item('wheel',{id:fr==='wheel'?0:fr,dx,dy:bob});
  A.item('hull',{id:m(h,.2,1.9)?alt(h,3,'hull.r','hull.l'):0,dx,dy:bob});
  if(dx>40)fade(A,ss(50,140,dx),()=>A.put('wf',1196+Math.sin(A.t*2)*8,972,1.38));
  A.item('gm',{id:m(g,.2,2)||m(f,.2,1.4)?'gm.wave':f>=6.8?'gm.joy':0});
  word(A,'我來幫你！',760,660,hump(.3,.6,1.3,1.6,f),42,...gold);word(A,'滾呀滾！',1000,540,hump(1.4,1.7,2.8,3.1,f),50,...blue);word(A,'浮起來了！',1140,520,hump(3.4,3.7,5,5.4,f),50,...gold);sparks(A,1170,760,f,3.4,5,150);}},
// 12 婚禮
{bg:'bg.12',FT:7.2,sk:sk(690,994,.75),
 st:{bo:{img:'bo.wed',x:874,y:988,s:.66,T:2.4,go:()=>{hi(.3,520);}},
  pr:{img:'pw.stand',x:1122,y:988,s:.58,T:2.4,go:()=>{hi(.3,430);lst([.5],'bell');}},
  goose:{img:'gs',x:998,y:1000,s:.56,ts:1.2,T:2.4,go:()=>{lst([.3,.9],'quack');}},
  wc:{img:'wc',x:1280,y:806,s:.6,ts:1.1,T:2.2,go:()=>{lst([.3,.8],'bell');}}},
 fgo:()=>{lst([.3,1,1.7,2.4],'dong');hi(1,520);lst([2],'quack');[3,3.3,3.6,3.9,4.2,4.5].forEach((t,i)=>later(t,()=>play('note',523+[0,131,262,131,262,524][i])));lst([6.4],'win');},
 draw(A){const x=A.e('bo'),p=A.e('pr'),g=A.e('goose'),w=A.e('wc'),f=A.f,dance=m(f,.6,6.6);
  A.put('guests',772,716,.21);A.put('girls.f',1232,716,.25);
  A.sc('b1','bell',1000,336,.72,{swing:30,fx:'dong'});A.sc('lt1','lant',700,420,.6,{id2:'lant.b',swing:14,fx:'bell'});A.sc('lt2','lant',1300,420,.6,{id2:'lant.b',swing:14,fx:'bell'});A.seek();
  A.item('wc',{id:m(w,.2,1.9)?alt(w,4,'wc.lit','wc'):f>=1?'wc.lit':0,dy:0});
  A.item('bo',{id:m(x,.2,2)?'bo.wed.bow':dance?alt(f,1.8,'bo.wed2','bo.wed.bow'):f>=6.6?'bo.wed2':0,dy:-hopA(f,.8,6.4,9,20),dx:Math.sin(f*2.2)*14*hump(.6,1.2,6,6.6,f)});
  A.item('pr',{id:m(p,.2,2)?alt(p,2.4,'pw.spin','pw.stand'):dance?alt(f,1.8,'pw.spin','pw.joy'):f>=6.6?'pw.joy':0,dy:-hopA(f,1,6.4,9,18),dx:-Math.sin(f*2.2)*14*hump(.6,1.2,6,6.6,f)});
  A.item('goose',{id:m(g,.2,1.9)||dance?alt(Math.max(g,f),4,'gs.up','gs.mid'):0,dy:-hopA(g,.2,1.6,2,26)-hopA(f,1.2,6.4,8,30)});
  fallP(A,f,.3,6.8,'petal',[660,760,860,960,1060,1160,1260,1340],250,960);fallP(A,f,.8,7,'petal.w',[710,810,910,1010,1110,1210,1300],240,950);
  hearts(A,1000,760,f,2,6.6);word(A,'恭喜恭喜！',1000,520,hump(1.4,1.7,3.6,4,f),54,...gold);word(A,'好心的小弟真棒！',1000,520,hump(4.6,4.9,6.6,7.2,f),48,...blue);word(A,'嘎嘎！',1000,840,hump(.3,.5,1.5,1.9,g),38,...sage);}},
]});}

START();
