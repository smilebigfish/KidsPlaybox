// 《井底之蛙》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、cast.js、props.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x,path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const word=(A,t,x,y,k,sz=46,bg='#3f7a52',col='#fffaf0')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const say2=(A,t,x,y,f,a,b,sz=46,bg)=>word(A,t,x,y,hump(a,a+.3,b-.4,b,f),sz,bg);
const blue='#3a5a8c',red='#b9503a';
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*120,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.7,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('heart',x+(i-1)*60+Math.sin(k*6+i)*14,y-k*130,.7+k*.4));}};
const splash=(A,x,y,t,a,b,s=1)=>{if(!m(t,a,b))return;const k=(t-a)/(b-a);fade(A,1-k,()=>A.put('splash',x,y,s*(.6+k*.5)));for(let i=0;i<6;i++){const d=i<3?-1:1,j=i%3;fade(A,1-k*k,()=>A.put('drop',x+d*(30+k*(70+j*30))*s,y-Math.sin(k*Math.PI)*(70+j*30)*s,.7*s,d*k*60));}};
const ring=(A,x,y,t,a,b,r=90)=>{if(!m(t,a,b)||thumb)return;const c=A.c,k=(t-a)/(b-a);c.save();c.strokeStyle='#eefaff';c.lineWidth=6;c.globalAlpha*=1-k;c.beginPath();c.ellipse(x,y,r*(.3+k),r*(.3+k)*.24,0,0,6.3);c.stroke();c.restore();};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
const croak=(...t)=>t.forEach(x=>{lst([x],'quack');lst([x+.2],'hop');});
const B=(x,y,s=.8)=>({img:'bug',hap:'bug.h',x,y,s});
// 兩張圖輪流；沒在演（e<0）不換
const two=(e,sp,a,b)=>alt(Math.max(e,0),sp,a,b);
// 小青蛙跳一段：路線 k=[[時間,dx,dy]]，每一段中間拱起來
const leap=(e,k,h=90)=>{const[x,y]=path(e,k);let up=0;for(let i=1;i<k.length;i++)if(e>=k[i-1][0]&&e<k[i][0]&&(k[i][1]!==k[i-1][1]||k[i][2]!==k[i-1][2])){up=Math.sin((e-k[i-1][0])/(k[i][0]-k[i-1][0])*Math.PI)*h;}return[x,y-up,up];};
// 背景裡點了會動的小東西
const sn=(A,x,y,s=.9)=>A.sc('sn'+x,'snail',x+Math.sin((fix['sn'+x]||0)),y,s,{id2:'snail.o',hop:12,fx:['squeak']});
const rp=(A,x,y,s=.7)=>A.sc('rp'+x,'ripple',x,y,s,{id2:'ripple.o',hop:0,fx:['water']});
const lf=(A,x,y,s=.9)=>A.sc('lf'+x,'leaf',x,y+Math.sin(A.t*1.4+x)*3,s,{id2:'leaf.o',swing:26,r:Math.sin(A.t+x)*5,fx:['puff']});
const fl=(A,x,y,s=1)=>A.sc('ff'+x,'ffly',x+Math.sin(A.t*.9+x)*16,y+Math.sin(A.t*1.6+x)*12,s,{id2:'ffly.o',hop:40,fx:['bell']});
const bd=(A,x,y,s=.9)=>A.sc('bu'+x,'bud',x,y,s,{id2:'bud.o',swing:20,fx:['pop']});
const cd=(A,x,y,s=.6)=>A.sc('cd'+x,'cloud',x+Math.sin(A.t*.12+x)*10,y,s,{id2:'cloud.b',hop:20,fx:['puff']});
const lilyBg=(A,x,y,s)=>A.put('lily',x,y,s);
BOOK({side:'#dbe8ee',tray:'#2f4a6a',pages:[
// 1 深深的井
{bg:'bg.1',FT:5.4,dark:1,sk:B(1290,700),
 st:{fg:{img:'fr.sit',x:1000,y:902,s:.82,T:2.6,go:()=>{croak(.4,1.4);}},
  lily:{img:'lily',x:764,y:978,s:.8,T:2.4,go:()=>{lst([.3],'water');lst([1],'pop');}},
  tad:{img:'tad',x:1240,y:990,s:.85,T:2.6,go:()=>{lst([.3,1.3],'water');}}},
 fgo:()=>{lst([.3],'quack');croak(1,2.2,3.4);lst([1.5,2.7],'water');lst([4.6],'win');},
 draw(A){const g=A.e('fg'),l=A.e('lily'),t=A.e('tad'),f=A.f;
  sn(A,716,690);rp(A,884,992,.6);rp(A,1116,975,.6);A.seek();
  A.item('lily',{id:m(l,.3,2)||m(f,.6,4.6)?'lily.f':0,r:wig(l,.3,2,9,5),dy:-hopA(l,.3,1.6,2,16)-hopA(f,1.4,3.8,4,10)});
  const k=m(t,.3,2.3)?(t-.3)/2:m(f,.6,4.6)?((f-.6)/2)%1:0,a=k*6.2832;
  A.item('tad',{id:m(t,.3,2.3)?two(t,4,'tad2','tad'):m(f,.6,4.6)?two(f,4,'tad2','tad'):0,dx:-Math.sin(a)*90,dy:(Math.cos(a)-1)*30});
  if(m(t,.3,2.3))ring(A,1200,975,t,.3,2.3,70);
  A.item('fg',{id:m(g,.3,.9)?'fr.puff':m(g,.9,2.2)?two(g,3,'fr.talk','fr.wave'):m(f,.3,4.8)?two(f,1.7,'fr.jump','fr.hi'):f>=4.8?'fr.hi':0,dy:-hopA(g,1,2,1,80)-hopA(f,1,4.4,3,110)});
  if(A.on('fg')){notes(A,1000,690,g,.4,2.4);word(A,'呱呱！',1000,620,hump(.5,.8,1.8,2.2,g),46);}
  say2(A,'呱呱！我的家！',1000,560,f,2,5.2);}},
// 2 圓圓的天
{bg:'bg.2',FT:5.8,dark:1,sk:B(1292,820),
 st:{sun:{img:'sun',x:872,y:262,s:.62,ts:1.3,T:2.4,go:()=>{lst([.3],'note',784);}},
  cloud:{img:'cloud',x:1112,y:300,s:.72,T:2.4,go:()=>{lst([.3],'puff');}},
  bird:{img:'bird',x:980,y:466,s:.82,ts:1.4,T:2.6,go:()=>{lst([.3],'tweet');tune(1,[880,988]);}},
  fg:{img:'fr.up',x:1000,y:902,s:.8,T:2.4,go:()=>{lst([.4],'hey',520);}}},
 fgo:()=>{lst([.5],'puff');lst([1.2,3],'tweet');lst([2.2],'quack');tune(3.6,[523,659,784]);lst([5],'win');},
 draw(A){const s=A.e('sun'),c=A.e('cloud'),b=A.e('bird'),g=A.e('fg'),f=A.f;
  sn(A,716,720);lf(A,1244,978);A.seek();
  A.item('sun',{id:m(s,.3,2)||m(f,.3,5)?'sun.b':0,r:ss(.3,2,Math.max(s,0))*360+ss(.3,4.6,Math.max(f,0))*360});
  A.item('cloud',{id:m(c,.3,2)||m(f,.5,4.6)?'cloud.b':0,dx:Math.sin(clamp((c-.3)/1.8)*Math.PI*2)*40*(c>0?1:0)+Math.sin(clamp((f-.5)/4)*Math.PI*2)*46*(f>0?1:0),dy:-hopA(c,.3,1.6,2,14)});
  // 小鳥在圓圓的天裡繞一圈
  const ang=m(b,.3,2.3)?ss(.3,2.3,b)*6.2832:m(f,.6,4.6)?ss(.6,4.6,f)*12.5664:0;
  A.item('bird',{id:ang?two(Math.max(b,f),6,'bird.up','bird.sing'):0,dx:-Math.sin(ang)*130,dy:(Math.cos(ang)-1)*70});
  A.item('fg',{id:m(g,.3,2)?two(g,2,'fr.wow','fr.up'):m(f,.6,4.4)?two(f,2,'fr.wow','fr.up'):f>=4.4?'fr.think':0,dy:-hopA(g,.4,1.4,1,44)});
  say2(A,'天就這麼圓！',1000,640,f,2.4,5.6);}},
// 3 井裡真好玩
{bg:'bg.3',FT:6.2,dark:1,sk:B(700,640),
 st:{nook:{img:'nook',x:1236,y:706,s:.8,T:2.2,go:()=>{lst([.3],'bell');}},
  fg:{img:'fr.sit',x:988,y:886,s:.74,T:2.4,go:()=>{croak(.4);}},
  crab:{img:'crab',x:756,y:926,s:.82,T:2.4,go:()=>{lst([.3,.7,1.1],'wood',700);}},
  mud:{img:'mud',x:1228,y:950,s:.74,T:2.2,go:()=>{lst([.3],'dip');lst([1.1],'dip');}}},
 fgo:()=>{lst([.4],'hop');lst([1.2],'bell');lst([1.8],'blow');lst([3.4],'hop');lst([4.2],'water');croak(4.6);lst([5.4],'win');},
 draw(A){const n=A.e('nook'),g=A.e('fg'),r=A.e('crab'),u=A.e('mud'),f=A.f;
  sn(A,1296,455,.8);rp(A,900,975);rp(A,1064,990);A.seek();
  A.item('nook',{id:m(n,.3,1.9)||m(f,1.2,3.4)?'nook.b':0,dy:-hopA(n,.3,1,1,14)});
  A.item('crab',{id:m(r,.3,1.9)?two(r,4,'crab.w','crab'):m(f,3.4,5.6)?two(f,3,'crab.w','crab'):0,dy:-hopA(r,.3,1.9,3,24),dx:wig(f,1,3,14,9)});
  A.item('mud',{id:m(u,.3,.7)||m(u,1.1,1.5)||m(f,4.2,4.8)?'mud.b':0,dy:-hopA(u,.3,.9,1,10)});
  // 跳進磚頭小床睡一下，再跳下來踩泥巴旁邊的水
  const[x,y]=leap(f,[[.4,0,0],[1.2,248,-196],[3.3,248,-196],[4.1,0,0]],120);
  A.item('fg',{id:m(g,.3,1.7)?alt(g,2.5,'fr.jump','fr.hi'):m(f,.4,1.2)||m(f,3.3,4.1)?'fr.jump':m(f,1.2,3.3)?'fr.sleep':f>=4.1&&f<5.4?'fr.hi':f>=5.4?'fr.talk':0,dx:x,dy:y-hopA(g,.4,1.6,1,190),k:f>0?1-.34*ss(.4,1.2,f)*(1-ss(3.3,4.1,f)):1});
  if(m(f,1.6,3.2))word(A,'呼……',1190,480,hump(1.6,1.9,2.8,3.2,f),40,blue);
  say2(A,'井裡真好玩！',1000,560,f,3.8,6);}},
// 4 我的井最大
{bg:'bg.4',FT:5.8,dark:1,sk:B(702,800),
 st:{moon:{img:'m1',x:1000,y:392,s:.95,ts:1.2,T:2.2,go:()=>{lst([.3],'note',523);lst([1],'note',659);}},
  fg:{img:'fr.sit',x:1000,y:902,s:.92,T:2.4,go:()=>{lst([.3],'blow');croak(1.3);}},
  tad:{img:'tad',x:752,y:990,s:.82,T:2.4,go:()=>{lst([.3],'water');lst([1.3],'dip');}},
  crab:{img:'crab',x:1260,y:936,s:.76,T:2.2,go:()=>{lst([.3,.8],'wood',700);}}},
 fgo:()=>{lst([.3],'blow');lst([1.6],'quack');lst([2.4,2.8,3.2],'wood',700);lst([4.2],'quack');lst([5],'win');},
 draw(A){const o=A.e('moon'),g=A.e('fg'),t=A.e('tad'),r=A.e('crab'),f=A.f;
  fl(A,744,590);fl(A,1270,640,.9);sn(A,1296,742,.8);A.seek();
  A.item('moon',{id:m(o,.2,1.9)||m(f,.6,4.8)?'m1.b':0,r:wig(o,.3,1.7,14,6),dy:-hopA(f,1.6,2.4,1,20)});
  const[tx,ty,up]=leap(t,[[.3,0,0],[.9,40,-40],[1.5,0,0]],90);const jt=hopA(f,2.2,4,2,90);
  A.item('tad',{id:m(t,.3,1.5)||jt?'tad2':0,dx:t>0?tx:0,dy:(t>0?ty:0)-jt,r:t>0?up*.2:0});splash(A,760,975,t,1.4,2.1,.7);
  A.item('crab',{id:m(r,.2,1.8)?two(r,3,'crab.w','crab'):m(f,2.2,4.8)?two(f,3,'crab.w','crab'):f>=4.8?'crab.w':0,dy:-hopA(r,.3,1.5,2,20)});
  A.item('fg',{id:m(g,.3,1.4)?'fr.puff':m(g,1.4,2.2)?'fr.talk':m(f,.3,1.7)?'fr.puff':m(f,1.7,4.4)?two(f,2,'fr.hi','fr.talk'):f>=4.4?'fr.puff':0,k:1+.16*hump(.2,.8,1.2,1.5,g)+.2*hump(.3,.9,1.4,1.8,f),dy:-hopA(f,2.6,3.8,2,30)});
  say2(A,'這口井都是我的！',1000,640,f,1.7,5.6,48);
  if(A.on('fg'))word(A,'呱！',1150,700,hump(1.4,1.6,2.1,2.4,g),46);}},
// 5 誰來了
{bg:'bg.5',FT:6,sk:B(694,602),
 st:{tt:{img:'tt.stand',x:1184,y:976,s:.74,T:2.4,go:()=>{lst([.3],'hey',200);}},
  fg:{img:'fr.sit',x:846,y:860,s:.66,ts:1.2,T:2.4,go:()=>{croak(.4,1.2);}},
  bfly:{img:'bf',x:1004,y:470,s:1.15,ts:1.7,T:2.6,go:()=>{tune(.3,[784,988,880]);}}},
 fgo:()=>{lst([.4],'hey',200);croak(1.4);lst([2.4],'hop');lst([3.2],'quack');tune(3.8,[523,659,784]);lst([5],'win');},
 draw(A){const h=A.e('tt'),g=A.e('fg'),b=A.e('bfly'),f=A.f;
  cd(A,724,150,.55);cd(A,1284,130,.5);bd(A,682,990);bd(A,1012,752,.8);A.seek();
  A.put('well.b',846,968);A.put('well.f',846,968);
  A.item('fg',{id:m(g,.3,2)?two(g,2.5,'fr.jump','fr.hi'):m(f,1.2,4.6)?two(f,2,'fr.wave','fr.talk'):f>=4.6?'fr.wave':f>=0?'fr.lookr':0,dy:-hopA(g,.3,1.5,2,80)-hopA(f,2.4,3.6,2,60)});
  A.item('tt',{id:m(h,.3,2)?two(h,3,'tt.wave','tt.wave2'):m(f,.3,1.4)?two(f,3,'tt.wave','tt.wave2'):m(f,1.4,6)?'tt.happy':0});
  const a=m(b,.3,2.3)?ss(.3,2.3,b)*6.2832:m(f,.5,4.5)?ss(.5,4.5,f)*12.5664:0;
  A.item('bfly',{id:two(Math.max(b,a?f:0),7,'bf','bf2'),dx:Math.sin(a)*110,dy:(1-Math.cos(a))*55});
  say2(A,'快進來玩呀！',880,640,f,1.4,3.8,46);say2(A,'好呀！',1170,700,f,3.4,5.6,46,blue);}},
// 6 進不去
{bg:'bg.6',FT:6,dark:1,sk:B(704,620),
 st:{tt:{img:'tt.look',x:1000,y:630,s:.95,T:2.6,go:()=>{lst([.3,1],'squeak');lst([1.7],'pop');}},
  fg:{img:'fr.up',x:1000,y:904,s:.74,T:2.2,go:()=>{lst([.3],'hey',560);}},
  tad:{img:'tad',x:752,y:990,s:.82,T:2.4,go:()=>{lst([.3],'water');lst([1.3],'dip');}},
  crab:{img:'crab',x:1260,y:936,s:.76,T:2.2,go:()=>{lst([.3,.8],'wood',700);}}},
 fgo:()=>{lst([.5,1.1],'squeak');lst([1.8,2.4],'wood',200);lst([3.4],'pop');lst([4],'laugh');lst([5.2],'win');},
 draw(A){const h=A.e('tt'),g=A.e('fg'),t=A.e('tad'),r=A.e('crab'),f=A.f;
  sn(A,1290,720,.8);lf(A,892,985);A.seek();
  // 停著：兩隻腳扶著井口。小演出和結尾：一隻腳伸進來卡住，扭一扭再收回去
  A.item('tt',{id:m(h,.3,1.7)?two(h,3,'tt.stuck','tt.stuck2'):m(f,.4,1.5)?'tt.stuck':m(f,1.5,3.4)?two(f,3,'tt.stuck2','tt.stuck'):m(f,4,6)?'tt.look2':0,dx:wig(h,.5,1.7,12,16)+wig(f,1.5,3.4,16,15),dy:hopA(f,.6,1.4,1,26)-hopA(f,3.4,4,1,30)});
  A.item('tad',{id:m(t,.3,1.5)?'tad2':m(f,4,5.4)?'tad2':0,dy:-hopA(t,.3,1.4,1,110)});splash(A,752,975,t,1.3,2,.7);
  A.item('crab',{id:m(r,.2,1.8)?two(r,3,'crab.w','crab'):m(f,.6,3.4)?'crab.w':0,dx:hopA(r,.3,1.8,1,30),dy:-hopA(f,3.4,4.4,2,20)});
  A.item('fg',{id:m(g,.3,1.8)?'fr.wow':m(f,.4,3.4)?two(f,1.5,'fr.wow','fr.up'):m(f,3.4,6)?'fr.talk':0,dy:-hopA(g,.3,1.1,1,70)-hopA(f,.5,1.2,1,50)});
  if(m(f,1.6,3.4))word(A,'卡住了！',838,716,hump(1.6,1.9,3,3.4,f),50,red);
  say2(A,'井太小啦！',852,716,f,4.1,5.9,50,blue);
  if(A.on('tt'))word(A,'哎呀！',1190,400,hump(.4,.7,1.4,1.8,h),44,red);}},
// 7 大海有多大
{bg:'bg.7',FT:6.2,sk:B(1322,560),
 st:{whale:{img:'whale',x:808,y:370,s:.66,T:2.4,go:()=>{lst([.3],'water');lst([.5],'blow');}},
  boat:{img:'boat',x:1182,y:390,s:.76,T:2.4,go:()=>{lst([.3,1.2],'water');}},
  tt:{img:'tt.stand',x:1170,y:978,s:.72,T:2.6,go:()=>{lst([.3],'hey',180);lst([1],'hey',220);}},
  fg:{img:'fr.sit',x:796,y:886,s:.6,ts:1.25,T:2.2,go:()=>{lst([.3],'quack');}}},
 fgo:()=>{lst([.4],'hey',200);lst([1.4],'blow');lst([2],'water');lst([3],'water');lst([4],'quack');lst([5.4],'win');},
 draw(A){const w=A.e('whale'),b=A.e('boat'),h=A.e('tt'),g=A.e('fg'),f=A.f;
  cd(A,1000,122,.6);bd(A,980,992);bd(A,672,996,.8);A.seek();
  A.put('well.b',796,968,.8);A.put('well.f',796,968,.8);
  A.item('whale',{id:m(w,.3,1.9)||m(f,1.4,4.2)?'whale.b':0,dy:-hopA(w,.3,1.9,2,18)-hopA(f,1.4,4.4,3,18),r:wig(w,.3,1.9,4,4)});
  A.item('boat',{id:m(b,.3,1.9)||m(f,2,4.8)?'boat.b':0,r:wig(b,.3,2.2,9,4.5)+wig(f,2,5,9,3.5),dx:wig(f,2,5,26,2)});
  A.item('tt',{id:m(h,.3,2)?two(h,4,'tt.talk','tt.stand'):m(f,.3,4)?two(f,3,'tt.talk','tt.happy'):f>=4?'tt.happy':0,dy:-hopA(h,.3,1.5,2,12)});
  A.item('fg',{id:m(g,.3,2)?two(g,1.3,'fr.think','fr.look'):m(f,.3,3.8)?'fr.lookr':f>=3.8?'fr.wow':0,r:wig(g,.3,2,8,3),dy:-hopA(f,3.8,4.6,1,50)});
  say2(A,'大海好大好大！',1140,640,f,.6,3.6,44,blue);say2(A,'哇！有多大？',840,660,f,3.8,6,44);}},
// 8 大海滿不滿
{bg:'bg.8',FT:6.4,sk:B(686,478),
 st:{rain:{img:'rain',x:826,y:300,s:.82,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'dip');}},
  sun:{img:'sun',x:1196,y:262,s:.66,ts:1.3,T:2.4,go:()=>{lst([.3],'note',784);}},
  tt:{img:'tt.swim',x:920,y:760,s:.76,T:2.6,go:()=>{lst([.3,1.1,1.9],'water');}},
  fish:{img:'fish3',x:1208,y:966,s:.86,T:2.4,go:()=>{lst([.3,1],'pop');}}},
 fgo:()=>{lst([.3,.7,1.1,1.5,1.9],'dip');lst([2.8],'note',784);lst([3.4],'water');tune(4.4,[523,659,784]);lst([5.6],'win');},
 draw(A){const r=A.e('rain'),s=A.e('sun'),h=A.e('tt'),i=A.e('fish'),f=A.f;
  A.sc('st','stone',1260,458,.62,{id2:'stone.o',hop:18,fx:['wood']});A.sc('w1','wv',694,900,.9,{id2:'wv.o',hop:26,fx:['water']});A.sc('w2','wv',1310,740,.8,{id2:'wv.o',hop:26,fx:['water']});A.seek();
  const pour=(k,a,b)=>{if(!m(k,a,b)||thumb)return;const c=A.c;c.save();c.strokeStyle='#d8eefa';c.lineWidth=6;c.lineCap='round';c.globalAlpha*=hump(a,a+.3,b-.4,b,k);for(let j=0;j<18;j++){const x=730+(j*47)%210,y=300+((j*83+k*420)%250);c.beginPath();c.moveTo(x,y);c.lineTo(x-7,y+26);c.stroke();}c.restore();};
  pour(r,.3,2.2);pour(f,.3,2.8);
  A.item('rain',{id:m(r,.3,2)||m(f,.3,2.8)?'rain.b':0,dx:wig(r,.3,2,14,7)+wig(f,.3,2.8,18,5)});
  A.item('sun',{id:m(s,.3,2)||m(f,2.8,5)?'sun.b':0,r:ss(.3,2,Math.max(s,0))*360+ss(2.8,5,Math.max(f,0))*360,k:1+.12*hump(2.8,3.4,4.4,5,f)});
  const sw=m(h,.3,2.3)?h:m(f,1,5.6)?f:-1,kx=sw<0?0:m(h,.3,2.3)?Math.sin(ss(.3,2.3,h)*6.2832)*60:Math.sin(ss(1,5.6,f)*6.2832)*90;
  A.item('tt',{id:sw>0?two(sw,3,'tt.swim2','tt.swim'):0,dx:kx,dy:Math.sin(A.t*1.6)*6});
  if(A.on('tt')&&!thumb){const c=A.c;c.save();c.strokeStyle='#d8f0f6';c.lineWidth=6;c.globalAlpha*=.85;for(const d of[-150,0,150]){c.beginPath();c.moveTo(920+kx+d-52,778+Math.sin(A.t*2+d)*4);c.quadraticCurveTo(920+kx+d,762,920+kx+d+52,778);c.stroke();}c.restore();}
  const a=m(i,.3,2.1)?ss(.3,2.1,i)*6.2832:m(f,3,5.4)?ss(3,5.4,f)*6.2832:0;
  A.item('fish',{id:a?'fish3.b':0,dx:-Math.sin(a)*80,dy:(Math.cos(a)-1)*34});
  say2(A,'不會滿出來！',1000,470,f,3.2,6.2,48,blue);}},
// 9 爬出去看看
{bg:'bg.9',FT:6.4,dark:1,sk:B(1326,660),
 st:{vine:{img:'vine',x:742,y:296,s:.92,ts:1.15,T:2.4,go:()=>{lst([.3,1],'puff');}},
  fg:{img:'fr.sit',x:972,y:904,s:.66,ts:1.15,T:2.4,after:()=>({x:1004,y:478}),go:()=>{lst([.3,1.1],'hop');}},
  tad:{img:'tad',x:752,y:990,s:.82,T:2.4,go:()=>{lst([.3],'water');lst([1.3],'dip');}},
  crab:{img:'crab',x:1262,y:942,s:.76,T:2.2,go:()=>{lst([.3,.8],'wood',700);}}},
 fgo:()=>{lst([.5,1.6,2.7,3.8],'hop');croak(4.6);tune(4.8,[523,659,784,1047]);lst([5.6],'win');},
 draw(A){const v=A.e('vine'),g=A.e('fg'),t=A.e('tad'),r=A.e('crab'),f=A.f;
  lf(A,1240,995,.8);sn(A,688,840,.8);A.seek();
  A.item('vine',{id:m(v,.3,2)||f>=4.6?'vine.f':0,r:wig(v,.3,2,7,5)+wig(f,.8,4.4,3,5)});
  A.item('tad',{id:m(t,.3,1.5)||m(f,4.4,6.4)?'tad2':0,dy:-hopA(t,.3,1.4,1,110)-hopA(f,4.6,6,2,80)});splash(A,752,975,t,1.3,2,.7);
  A.item('crab',{id:m(r,.2,1.8)?two(r,3,'crab.w','crab'):m(f,.3,6.4)?two(f,3,'crab.w','crab'):f>=6.4?'crab.w':0,dy:-hopA(f,4.6,6,3,18)});
  // 踩著磚頭一層一層跳上井口，停在上面
  const k=[[.5,0,0],[1.2,188,-126],[1.6,188,-126],[2.3,-110,-248],[2.7,-110,-248],[3.4,168,-366],[3.8,168,-366],[4.5,32,-426]],[x,y]=f>0?leap(f,k,110):[0,0];
  const air=f>0&&k.some((p,i)=>i&&i%2&&f>=k[i-1][0]&&f<p[0]);
  A.item('fg',{id:m(g,.3,1.9)?two(g,2,'fr.wow','fr.up'):air?'fr.jump':m(f,4.5,6.4)?'fr.hi':f>=6.4?'fr.wave':m(f,0,4.5)?'fr.up':0,dx:x,dy:y-hopA(g,.4,1.8,2,70)});
  say2(A,'我要去看看！',1000,300,f,.1,2.6,46);say2(A,'爬上來了！',1000,270,f,4.6,6.3,50,red);
  if(A.on('tad'))word(A,'加油！',800,870,hump(.4,.7,1.6,2,t),40,blue);}},
// 10 哇！天好大
{bg:'bg.10',FT:6.4,sk:B(694,760),
 st:{rainbow:{img:'rainbow',x:1000,y:632,s:1,T:2.4,go:()=>{tune(.3,[523,659,784,1047]);}},
  sun:{img:'sun',x:790,y:184,s:.62,ts:1.3,T:2.4,go:()=>{lst([.3],'note',784);}},
  flock:{img:'flock',x:1208,y:240,s:.85,T:2.6,go:()=>{lst([.3,.9,1.5],'tweet');}},
  fg:{img:'fr.sit',x:886,y:944,s:.8,T:2.4,go:()=>{lst([.3],'hey',620);croak(1.2);}},
  tt:{img:'tt.stand',x:1192,y:982,s:.68,T:2.4,go:()=>{lst([.3],'hey',200);}}},
 fgo:()=>{tune(.3,[523,659,784,988,1047]);lst([1.6],'hey',620);lst([2.4,3.2],'hop');lst([3],'tweet');lst([4.4],'laugh');lst([5.6],'win');},
 draw(A){const w=A.e('rainbow'),s=A.e('sun'),k=A.e('flock'),g=A.e('fg'),h=A.e('tt'),f=A.f;
  A.sc('pn','pin',1284,790,.75,{id2:'pin.o',swing:20,fx:['puff']});bd(A,678,1000,.8);bd(A,1040,766,.8);A.seek();
  A.put('well.b',722,816,.48);A.put('well.f',722,816,.48);
  A.item('rainbow',{id:m(w,.3,2)||m(f,.3,5.6)?two(Math.max(w,f),3,'rainbow.b','rainbow'):0,k:1+.04*hump(.3,1,1.7,2.1,w)});
  A.item('sun',{id:m(s,.3,2)||m(f,.3,5)?'sun.b':0,r:ss(.3,2,Math.max(s,0))*360+ss(.3,5,Math.max(f,0))*360});
  const a=m(k,.3,2.3)?ss(.3,2.3,k)*6.2832:m(f,.8,5)?ss(.8,5,f)*6.2832:0;
  A.item('flock',{id:a?two(Math.max(k,f),5,'flock.b','flock'):0,dx:-Math.sin(a)*110,dy:(1-Math.cos(a))*46});
  A.item('fg',{id:m(g,.3,2)?two(g,2,'fr.wow','fr.jump'):m(f,.3,1.6)?'fr.wow':m(f,1.6,5.2)?two(f,1.6,'fr.jump','fr.hi'):f>=5.2?'fr.hi':0,dy:-hopA(g,.3,1.7,2,90)-hopA(f,1.8,5,3,150)});
  A.item('tt',{id:m(h,.3,2)?two(h,3,'tt.wave','tt.wave2'):m(f,2,4.6)?two(f,2.5,'tt.wave','tt.wave2'):f>=4.6?'tt.happy':0});
  say2(A,'哇！天好大！',1000,520,f,1,4.2,54,red);say2(A,'比井口大好多！',1000,720,f,3.8,6.3,44,blue);}},
// 11 一起去大海
{bg:'bg.11',FT:6.2,sk:B(1322,700),
 st:{flower:{img:'flower',x:724,y:982,s:.82,T:2.4,go:()=>{lst([.3],'pop');lst([.8],'bell');}},
  tt:{img:'tt.stand',x:1180,y:978,s:.7,T:2.6,go:()=>{lst([.3,.8,1.3,1.8],'wood',220);}},
  fg:{img:'fr.sit',x:916,y:962,s:.66,ts:1.15,T:2.4,go:()=>{croak(.4,1.1,1.8);}},
  bfly:{img:'bf',x:930,y:452,s:1.15,ts:1.7,T:2.6,go:()=>{tune(.3,[784,988,880]);}}},
 fgo:()=>{lst([.4,1.2,2,2.8,3.6],'hop');lst([.6,1.4,2.2,3],'wood',220);tune(3.6,[523,659,784]);lst([5.4],'win');},
 draw(A){const l=A.e('flower'),h=A.e('tt'),g=A.e('fg'),b=A.e('bfly'),f=A.f;
  A.sc('lm','lamb',772,706,.85,{id2:'lamb.o',hop:24,fx:['squeak']});bd(A,1052,724,.7);cd(A,1000,140,.55);A.seek();
  A.item('flower',{id:m(l,.3,2)||m(f,1,5.6)?'flower.b':0,r:wig(l,.3,2,5,6)+wig(f,1,4.4,4,4)});
  const wk=m(h,.3,2.3)?h:m(f,.4,4.8)?f:-1;
  A.item('tt',{id:wk>0?two(wk,3,'tt.walk','tt.walk2'):f>=4.8?'tt.happy':0,dx:-hopA(h,.3,2.3,1,44)-hopA(f,.4,4.8,1,60),dy:-(wk>0?Math.abs(Math.sin(wk*9))*6:0)});
  const[x,y,up]=f>0?leap(f,[[.3,0,0],[1.1,22,-24],[1.9,44,-44],[2.7,22,-24],[3.5,0,0]],120):g>0?leap(g,[[.3,0,0],[.9,22,0],[1.5,44,0],[2.1,0,0]],100):[0,0,0];
  A.item('fg',{id:up>8?'fr.jump':m(g,.3,2.1)?'fr.hi':f>=4?'fr.hi':m(f,0,4)?'fr.talk':0,dx:x,dy:y});
  const a=m(b,.3,2.3)?ss(.3,2.3,b)*6.2832:m(f,.5,5)?ss(.5,5,f)*12.5664:0;
  A.item('bfly',{id:two(Math.max(b,a?f:0),7,'bf','bf2'),dx:Math.sin(a)*120,dy:(1-Math.cos(a))*60});
  say2(A,'一起去大海！',1040,600,f,2,5.8,48);}},
// 12 大海好大呀
{bg:'bg.12',FT:6.4,sk:B(696,884),
 st:{boat:{img:'boat',x:790,y:628,s:.64,T:2.4,go:()=>{lst([.3,1.2],'water');}},
  whale:{img:'whale',x:1180,y:688,s:.68,T:2.4,go:()=>{lst([.3],'water');lst([.5],'blow');}},
  fg:{img:'fr.sit',x:786,y:946,s:.68,ts:1.15,T:2.4,go:()=>{lst([.3],'hey',620);croak(1);}},
  tt:{img:'tt.stand',x:1016,y:976,s:.64,T:2.4,go:()=>{lst([.3],'hey',200);}},
  crab:{img:'crab',x:1262,y:978,s:.7,ts:1.15,T:2.2,go:()=>{lst([.3,.8],'wood',700);}}},
 fgo:()=>{lst([.5],'blow');lst([1],'water');lst([1.4,2.4,3.4],'hop');croak(1.8,4.4);lst([3],'laugh');tune(4.6,[523,659,784,988,1047]);lst([6],'win');},
 draw(A){const b=A.e('boat'),w=A.e('whale'),g=A.e('fg'),h=A.e('tt'),r=A.e('crab'),f=A.f;
  A.sc('sh','shell',900,792,.8,{id2:'shell.o',hop:22,fx:['bell']});A.sc('s2','shell',1214,856,.75,{id2:'shell.o',hop:22,fx:['bell']});cd(A,1000,120,.6);cd(A,690,240,.45);A.seek();
  A.item('boat',{id:m(b,.3,1.9)||m(f,.3,5)?'boat.b':0,r:wig(b,.3,2.2,9,4.5)+wig(f,.3,5,7,3),dx:hopA(b,.3,2.2,1,40)+hopA(f,.3,5.8,1,60)});ring(A,790,626,b,.3,2.3,110);
  A.item('whale',{id:m(w,.3,1.9)||m(f,.5,5)?'whale.b':0,dy:-hopA(w,.3,1.7,1,50)-hopA(f,.6,4.8,3,46)});ring(A,1180,682,w,.3,2.3,140);
  A.item('crab',{id:m(r,.2,1.8)?two(r,3,'crab.w','crab'):m(f,.6,6)?two(f,3,'crab.w','crab'):f>=6?'crab.w':0,dx:wig(r,.3,1.8,20,8)});
  A.item('tt',{id:m(h,.3,2)?two(h,3,'tt.wave','tt.wave2'):m(f,.6,4.6)?two(f,2.5,'tt.wave','tt.wave2'):f>=4.6?'tt.happy':0});
  A.item('fg',{id:m(g,.3,2)?two(g,2,'fr.wow','fr.jump'):m(f,.6,5)?two(f,1.5,'fr.jump','fr.hi'):f>=5?'fr.hi':0,dy:-hopA(g,.3,1.7,2,90)-hopA(f,1.2,4.8,3,170)});
  if(f>=2)hearts(A,900,760,f,2,6.2);
  say2(A,'世界好大好大！',1000,420,f,1.8,6.3,54,red);}},
]});}

START();
