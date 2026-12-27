// 《甜粥》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b, hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const fr=A=>A.f>=0; // 結尾開始演了
// 鍋子冒泡泡：從鍋口往上，越來越大，啵
const bubble=(A,x,y,e,a,b,s)=>{if(!m(e,a,b))return;const k=(e-a)/(b-a),g=k<.86?ss(0,.8,k):1+(k-.86)*2;A.c.save();A.c.globalAlpha*=k<.86?1:clamp(1-(k-.86)/.14);A.put('bub',x+Math.sin(k*9)*5,y-k*92*s,(.4+g*1.25)*s);A.c.restore();};
const steam=(A,x,y,s,tilt=0,a=1)=>{for(const i of[-1,0,1]){const k=(A.t*.35+i*.33+1)%1;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*.8*a;A.put('steam',x+i*20*s+tilt*k*46,y-k*26*s,s*.62,tilt*34+Math.sin(A.t*1.4+i)*4);A.c.restore();}};
const word=(A,t,x,y,k,sz=46,col='#fffaf0',bg='#28587a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gurgle=(n=5)=>()=>play('gulu',n);
BOOK({side:'#ead7b6',tray:'#ead7b6',pages:[
// 1 空空的碗
{bg:'bg.1',FT:4.6,sk:{img:'sq.a',hap:'sq.ah',x:905,y:652,s:.62},
 st:{mom:{img:'mom.spoon',x:775,y:930,s:.66,T:2.6,go:()=>play('tummy')},lily:{img:'lily.stand',x:1235,y:946,s:.8,T:2.6,go:()=>play('tummy',1)},bowl:{img:'bowl.e',x:985,y:776,s:1,ts:1.45,T:2.6,go:()=>{later(.55,()=>play('wood',620));later(1.9,()=>play('clank'));}},basket:{img:'basket',x:1098,y:921,s:.82,ts:1.5,T:2.4,go:()=>{play('hop');later(1.6,()=>play('wood'));}}},
 then:(A,q)=>{if(q.id==='lily'&&A.on('mom'))later(1.5,()=>egg(A.q('mom'),1));},
 fgo:()=>{play('tummy');later(.8,()=>play('tummy',1));later(1.6,()=>play('tummy'));later(2.4,()=>play('hey',560));},
 draw(A){const e=A.e('mom'),l=A.e('lily'),b=A.e('bowl'),k=A.e('basket'),f=A.f;A.put('cloud',380+Math.sin(A.t*.12)*40,120,.9);A.put('cloud',1130+Math.sin(A.t*.1+2)*40,170,.7);A.put('cloud',1760,90,1);A.seek();A.put('fence',0,0,1);
  A.sc('scare','scare',1128,722,.82,{swing:7,fx:['rattle']});for(const x of[1052,1330,1440,1560])A.sc('l'+x,'leaf1',x,718,.95,{swing:14,fx:['note',560+x%200]});
  A.put('table.o',985,905,.9);const mt=m(e,.15,2.2)||m(f,.1,.9)||m(f,1.6,2.4),lt=m(l,.15,2.2)||m(f,.8,1.6),shm=mt?Math.sin(A.t*38)*2:0,shl=lt?Math.sin(A.t*38)*2:0;
  A.item('mom',{id:mt?'mom.tum':0,dx:shm});A.lines(775-28,930-200,mt?(e>=0?A.hump(.2,.9,1.6,2.2,e):.8):0,'#fffaf0',2.5,3.8);
  A.put('stool',1098,985,.82);A.item('bowl',b>=0?{dy:-A.arc(.15,2.1,b)*96,r:360*A.ss(.35,1.9,b)}:{});
  A.item('basket',{id:m(k,.35,1.7)?'basket.o':0,dy:-hopA(k,.1,.8,2,20)});A.item('lily',{id:f>=2.4?'lily.point':lt?'lily.tum':0,dx:shl,dy:-hopA(f,2.4,3.4,2,26)});A.lines(1235+34,946-160,lt?(l>=0?A.hump(.2,.9,1.6,2.2,l):.8):0,'#fffaf0',-.7,.7);}},
// 2 會煮粥的鍋子
{bg:'bg.2',FT:5.6,sk:{img:'sq.a',hap:'sq.ah',x:1170,y:252,s:.62},
 st:{granny:{img:'granny.sit',x:1212,y:948,s:.76,T:2.6,go:()=>play('hey',330)},pot:{img:'pot.lid',x:985,y:822,s:.84,T:2.8,go:()=>{play('rattle');later(1,()=>play('gulu',3));later(2.1,()=>play('blip'));}},lily:{img:'lily.bask',x:776,y:952,s:.8,T:2.2,go:()=>later(1.1,()=>play('hop'))},owl:{img:'owl.a',x:745,y:470,s:.8,T:2.8,go:()=>{later(.3,()=>play('owl'));later(1.4,()=>play('owl'));}}},
 fgo:()=>{play('hey',360);later(.8,()=>play('gulu',9));later(3.05,()=>play('hey',300));later(3.5,()=>play('clank'));later(4,()=>play('laugh'));},
 draw(A){const g=A.e('granny'),p=A.e('pot'),l=A.e('lily'),o=A.e('owl'),f=A.f;A.seek();A.sc('bush','bush',1010,768,.75,{hop:10,fx:['tweet']});
  {const r=o>=0?-15*A.hump(.2,.5,.9,1.3,o)+15*A.hump(1.1,1.6,2,2.6,o):0;A.clip(c=>c.ellipse(745,392,80,90,0,0,7),()=>A.item('owl',{id:m(o,1.15,1.35)||m(o,2.2,2.4)?'owl.b':0,r,dx:-r*1.1}));}A.put('log',1212,940,1.02);A.put('stump',985,900,1);
  const boil=m(f,.8,3.4);bubble(A,985,680,p,1,2.2,.95);if(boil){bubble(A,960,650,f,1,2,.9);bubble(A,1015,650,f,1.6,2.6,.8);bubble(A,975,650,f,2.2,3.2,.7);}
  A.item('pot',{id:boil?(f<1?'pot.lid':'pot.shut'):m(p,.9,1.4)||m(f,3.5,5.4)?'pot.lids':0,r:boil?Math.sin(A.t*40)*1.4:p>=0&&p<.9?Math.sin(p*28)*3*(1-p/.9):0,dy:-hopA(p,.05,.9,3,12)});
  word(A,'煮吧',1090,560,A.hump(.4,.7,1.9,2.2,f));word(A,'停',1090,560,A.hump(2.9,3.1,4.6,5,f),46,'#fffaf0','#cf5f43');
  A.item('granny',{id:m(f,2.8,4.4)?'granny.shh':m(g,.3,2.1)||m(f,.2,2)?'granny.tell':0,r:g>=0?Math.sin(g*9)*1.6*A.hump(0,.3,2,2.6,g):0});A.item('lily',{id:f>=3.7&&f<5.3?'lily.bjoy':m(l,.2,1.1)?'lily.look':0,dy:-hopA(l,1.1,1.9,1,30)-hopA(f,3.8,5.2,3,30)});A.sc('mush','mush',1096,985,.9,{fx:['blip']});A.sc('mush2','mush',648,970,.8,{fx:['blip']});}},
// 3 第一碗甜粥
{bg:'bg.3',FT:5.4,sk:{img:'sq.a',hap:'sq.ah',x:1088,y:404,s:.62},
 st:{pot:{img:'pot.half',x:898,y:642,s:.72,T:2.6,go:gurgle(6)},bowl:{img:'bowl.rf',x:1056,y:643,s:.92,ts:1.5,T:3,go:()=>[.2,1,1.8].forEach(t=>later(t,()=>play('blow')))},lily:{img:'lily.t0',x:1166,y:650,s:.98,T:3,go:()=>later(.5,()=>play('yum'))},mom:{img:'mom.back',x:738,y:884,s:.68,T:2.8,go:()=>play('water')}},
 fgo:()=>{play('hey',560);play('water');later(1.7,()=>play('clank'));later(2.2,()=>play('water'));later(3.4,()=>play('water'));},
 draw(A){const p=A.e('pot'),b=A.e('bowl'),l=A.e('lily'),w=A.e('mom'),f=A.f,done=f>=1.7;A.seek();A.put('rack',748,86,1);A.sc('pan','pan',678,100,.86,{swing:16,fx:['note',392]});A.sc('pan2','pan',748,100,.7,{swing:16,fx:['note',523]});A.sc('ladle','ladle',818,100,.8,{swing:16,fx:['note',659]});
  for(const[i,x]of[['jar',612],['jar2',690],['jar',760]])A.sc(i+x,i,x,316,.8,{fx:['wood',500]});
  const wash=w>=0||fr(A);A.item('mom',{r:wash?Math.sin((w>=0?w:f)*8)*1.8:0});if(A.on('mom')){const n=wash?6:2;for(let i=0;i<n;i++){const k=(A.t*.3+i/n)%1;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI);A.put('suds1',800+Math.sin(i*2.4)*46+Math.sin(A.t+i)*8,548-k*(150+i*18),.55+i%3*.22);A.c.restore();}A.put('suds',812,562,.8);}
  A.item('lily',{id:m(f,.3,2.8)?'lily.ts':m(l,.4,2.2)?'lily.t1':0,dy:l>.4&&l<2.2?Math.sin(l*16)*2:0});A.put('table.k',1010,666,1);
  if(!done)bubble(A,898,520,p,.9,2.1,.7);A.item('pot',{id:done?(m(f,1.7,3.6)?'pot.lids':'pot.lid'):m(p,.3,2)||m(f,0,1.2)?'pot.full':0,k:p>=0?1+Math.sin(p*18)*.02*A.hump(0,.2,2,2.6,p):1,dy:-hopA(f,1.7,2.3,1,12)});
  A.item('bowl');if(A.on('bowl'))steam(A,1056,572,.8,b>=0?A.hump(.15,.35,.6,.95,b)+A.hump(.95,1.15,1.4,1.75,b)+A.hump(1.75,1.95,2.2,2.6,b):0);word(A,'停！',968,300,A.hump(.4,.7,2.2,2.6,f),50,'#fffaf0','#cf5f43');word(A,'嘩啦啦',760,420,A.hump(2.4,2.7,4.6,5.1,f),38);}},
// 4 莉莉出門了
{bg:'bg.4',FT:5.6,sk:{img:'sq.a',hap:'sq.ah',x:1000,y:172,s:.62},
 st:{mom:{img:'mom.wave',x:770,y:806,s:.62,T:2.4,go:()=>play('hey',470)},pot:{img:'pot.lid',x:970,y:546,s:.5,ts:1.6,T:2.2,go:()=>{later(.3,()=>play('rattle'));later(1.2,()=>play('blip'));}},lily:{img:'lily.go',x:960,y:886,s:.72,T:4.2,go:()=>[.3,1,2.6,3.3].forEach((t,i)=>later(t,()=>play('note',[523,659,523,440][i])))},fly:{img:'fly.a',x:1318,y:566,s:.95,ts:1.5,T:3.6,go:()=>play('tweet')}},
 fgo:()=>{[.3,1,1.7].forEach((t,i)=>later(t,()=>play('note',[523,659,784][i])));later(2.6,()=>play('hey',560));later(3.6,()=>play('blip'));},
 draw(A){const w=A.e('mom'),p=A.e('pot'),l=A.e('lily'),b=A.e('fly'),f=A.f;A.put('cloud',1250+Math.sin(A.t*.1)*40,130,.9);A.put('cloud',1700,220,.7);A.put('cloud',230,90,.8);A.seek();
  A.item('pot',{id:m(p,.4,1)||m(p,1.5,1.7)?'pot.lids':0,dy:-hopA(p,1.1,1.6,1,16),r:p>=0?Math.sin(p*20)*3*A.hump(0,.2,.7,1.1,p):0});const wv=w>=0?w:f>=2.2&&f<5?f:-1;A.item('mom',{id:wv>=0&&Math.sin(wv*13)>0?'mom.wave2':0});
  A.sc('mail','mail',604,900,1,{fx:['clank'],hop:14});for(const[x,y,s]of[[1318,734,1],[1432,800,.8]])A.sc('bf'+x,'bigf',x,y,s,{swing:9,fx:['note',x<1400?587:698]});
  const at=[[960,886],[1095,852],[1225,892]],J=(e,T)=>{for(const[a,i,j]of T){if(e<a)return[...at[i],0];if(e<a+.6){const k=(e-a)/.6,q=ss(0,1,k);return[lerp(at[i][0],at[j][0],q),lerp(at[i][1],at[j][1],q),Math.sin(k*Math.PI)*78];}}return[...at[T[T.length-1][2]],0];};
  const g=l>=0?J(l,[[.3,0,1],[1,1,2],[2.6,2,1],[3.3,1,0]]):f>=0?J(f,[[.3,0,1],[1,1,2]]):[960,886,0];A.item('lily',{id:g[2]>4?'lily.hop':f>=2||m(l,1.7,2.5)?'lily.wave':0,dx:g[0]-960,dy:g[1]-886-g[2]});
  let bx=0,by=0,br=0;if(b>=0){const k=ss(0,1,b/3.6),a=k*Math.PI*2;bx=-Math.sin(a)*120+Math.sin(a*2)*30;by=-(1-Math.cos(a))*90;br=Math.sin(a*2)*18;}A.item('fly',{id:(b>=0?Math.sin(b*26)>0:Math.sin(A.t*2.4)>.75)?'fly.b':0,dx:bx,dy:by,r:br});
  if(f>3.4){const k=thumb?1:ss(3.4,3.9,f);A.put('ask',918,384+Math.sin(A.t*2)*4,k*1.1);}}},
// 5 停不下來
{bg:'bg.5',FT:5.6,rate:.3,sk:{img:'sq.a',hap:'sq.ah',x:712,y:316,s:.62},
 level:A=>A.f>=0?1:0,
 st:{pot:{img:'pot.half',x:985,y:642,s:.8,T:2.6,go:gurgle(6)},mom:{img:'mom.cook',x:1254,y:904,s:.67,T:3.4,go:A=>{play('hey',430);if(A.on('pot'))later(.6,gurgle(8));}},lid:{img:'lid',x:872,y:638,s:.64,ts:1.3,T:3.2,go:A=>{if(A.on('pot')){later(.7,()=>play('clank'));later(1.1,()=>play('rattle'));later(1.9,()=>play('pop'));later(3,()=>play('clank'));}else play('clank');}},bowl:{img:'bowl.e',x:1112,y:643,s:.9,ts:1.45,T:2.6,go:()=>{play('dip');later(1,()=>play('yum'));}}},
 then:(A,q)=>{if(q.id==='pot'&&A.on('lid'))later(q.T,()=>egg(A.q('lid'),1));},
 fgo:()=>{play('gulu',12);later(.4,()=>play('hey',560));later(1.2,()=>play('pop'));later(2.4,()=>play('gulu',10));later(4.1,()=>play('clank'));},
 draw(A){const p=A.e('pot'),w=A.e('mom'),le=A.e('lid'),b=A.e('bowl'),f=A.f,on=A.on('pot'),L=A.lev;A.put('rack',748,86,1);A.sc('pan','pan',678,100,.86,{swing:16,fx:['note',392]});A.sc('pan2','pan',748,100,.7,{swing:16,fx:['note',523]});A.sc('ladle','ladle',818,100,.8,{swing:16,fx:['note',659]});
  A.sc('jar','jar',612,316,.8,{fx:['wood',500]});A.sc('jar2','jar2',776,316,.8,{fx:['wood',560]});A.seek();A.wave('wave1',-150,1010-L*165);A.put('table.k',1010,666,1);if(L>.12)A.clip(c=>c.rect(700,600,640,40+260*ss(.1,.9,L)),()=>A.put('spill',1010,668,1.06));
  const up=on?Math.max(w>=0?A.hump(.6,1.3,2.3,3.1,w)*.8:0,f>=0?A.hump(.5,1.4,3.2,4.2,f):0):0,fy=642-.8*128,top=fy-up*190,cov=on&&(m(le,.75,1.9)),wild=on&&(p>=.6||w>.5||L>.2||fr(A));
  if(up>.02&&!cov)A.clip(c=>c.rect(700,-200,640,200+fy+14),()=>A.put('col',985+Math.sin(A.t*3)*4,fy+(1-up)*225,.72,0,.62));
  A.item('pot',{id:cov?'pot.shut':up>.05?'pot.up':wild?'pot.full':0,r:(cov&&le>1.1)||(fr(A)&&f<4)?Math.sin(A.t*46)*1.2:0,k:p>=0?1+Math.sin(p*18)*.02*A.hump(0,.2,2,2.6,p):1});
  let dx=0,dy=0,r=0;const tx=985-872,ty=(642-.8*150)-638;if(le>=0&&on){const a=ss(.15,.75,le),z=ss(1.9,3,le);dx=tx*(a-z);dy=lerp(ty*a,0,z)-Math.sin(a*Math.PI)*110*(le<.8?1:0)-(le>1.9?Math.sin(clamp((le-1.9)/1.1)*Math.PI)*230:0);r=le>1.9?-360*z:cov&&le>1.1?Math.sin(A.t*56)*3:0;}else if(le>=0)r=Math.sin(le*9)*12*(1-clamp(le/1.4));
  else if(fr(A)&&f<4.4){const a=ss(0,.5,f),z=ss(3.4,4.3,f);dx=tx*(a-z);dy=lerp(lerp(0,top-638-6-Math.sin(a*Math.PI)*60*(f<.5?1:0),a),0,z)-Math.sin(z*Math.PI)*90;r=(f>.6&&f<3.4?Math.sin(A.t*20)*5:0)-360*z;}
  A.item('bowl',{id:m(b,.5,2.1)?'bowl.f':0,dy:-hopA(b,.1,.6,1,22)});A.item('lid',{dx,dy,r});
  A.item('mom',{id:m(w,.3,2.7)||m(f,.4,5)?'mom.yay':on&&m(le,.6,2.8)?'mom.lidp':0,dy:-hopA(w,.3,1.1,2,16)-hopA(f,.4,2,3,16)});word(A,'夠了！',1190,428,A.hump(1.6,1.9,3.4,3.8,f),44,'#fffaf0','#cf5f43');A.wave('wave2',-90,1030-L*135);A.wave('wave3',-120,1050-L*95);}},
// 6 甜粥上街了
{bg:'bg.6',FT:5.8,rate:.2,level:A=>A.f>=0?1:0,sk:{img:'sq.b',hap:'sq.h',x:1096,y:404,s:.6},
 st:{pot:{img:'pot.full',x:800,y:790,s:.84,T:2.6,go:gurgle(7)},baker:{img:'baker.a',x:1162,y:726,s:.7,T:3.2,go:()=>{play('hey',300);later(.7,()=>play('creak'));}},duck:{img:'duck.a',x:1040,y:934,s:.86,T:3.8,go:()=>{play('quack');later(1.8,()=>play('quack'));}},sign:{img:'sign',x:1311,y:430,s:.84,ts:1.3,T:2.8,go:()=>{play('bell');later(.9,()=>play('bell'));}}},
 fgo:()=>{play('hey',300);later(1.1,()=>play('creak'));later(3.2,()=>play('pop'));later(3.4,()=>play('gulu',10));},
 draw(A){const p=A.e('pot'),k=A.e('baker'),q=A.e('duck'),s=A.e('sign'),f=A.f,L=A.lev,both=A.on('pot')&&A.on('baker');A.put('cloud',380+Math.sin(A.t*.12)*40,110,.9);A.put('cloud',960,90,.6);A.put('cloud',1700,140,.8);
  A.item('baker',{id:m(k,.6,2.6)||m(f,.9,3.1)?'baker.sleep':m(k,.1,.6)||m(f,.1,.9)||m(f,3.3,5.4)?'baker.shout':0,r:m(k,.6,2.6)?Math.sin(k*4)*2:0});A.put('sill.b',1162,722,1);A.seek();A.sc('awn','awn',1162,398,.76,{hop:8,fx:['puff']});
  A.item('sign',{r:s>=0?Math.sin(s*7)*16*(1-ss(0,2.8,s)):Math.sin(A.t*1.1)*1.4});A.sc('lamp','lamp',985,910,.92,{hop:0,swing:3,fx:['note',740]});A.put('tongue',793,848-L*10,1.02);A.wave('wave1',-140,834-L*30);
  const slp=both&&(m(k,1.1,2.3)||m(f,1.5,3.2));A.item('pot',{id:slp?'pot.sleep':m(f,3.2,5.4)?'pot.big':p>=.3&&p<2?'pot.up':0,dy:Math.sin(A.t*1.4)*4-L*26-hopA(f,3.2,4.2,2,26),r:p>=0?Math.sin(p*10)*4*A.hump(0,.2,2,2.6,p):Math.sin(A.t*.9)*1.6});if(slp)word(A,'呼嚕',905,610,.9,34);
  A.wave('wave2',-100,880-L*34);let dx=0;if(q>=0)dx=-Math.sin(ss(0,1,q/3.8)*Math.PI*2)*46+Math.sin(q*3)*4*A.hump(0,.4,3.2,3.8,q);A.item('duck',{id:m(q,.1,.7)||m(q,1.8,2.4)?'duck.b':0,dx,dy:Math.sin(A.t*1.6)*5-L*30,r:q>=0?Math.sin(q*5)*7*A.hump(0,.4,3,3.8,q):Math.sin(A.t*1.6+1)*2.2});A.wave('wave3',-130,944-L*34);}},
// 7 整條街都是粥
{bg:'bg.7',FT:5.2,rate:.2,level:A=>A.f>=0?1:0,sk:{img:'sq.b',hap:'sq.h',x:872,y:752,s:.58},
 st:{boy:{img:'boy.w0',x:882,y:552,s:.62,ts:1.2,T:1.8,go:()=>play('hey',520)},girl:{img:'girl.w0',x:1010,y:552,s:.62,ts:1.2,T:1.8,go:()=>play('hey',640)},bucket:{img:'bucket.e',x:945,y:668,s:.74,ts:1.4,T:7.2,go:A=>{later(.9,()=>play('dip'));later(1.9,()=>play('heave'));later(3.3,()=>A.on('boy')&&A.on('girl')&&play('yum'));}},post:{img:'post.a',x:1160,y:784,s:.54,T:2.6,go:()=>{play('hey',470);later(.6,()=>play('rattle'));}}},
 fgo:()=>{play('hey',470);later(1.2,()=>play('gulu',9));later(2.4,()=>play('yum'));later(3.2,()=>play('laugh'));},
 draw(A){const b=A.e('boy'),g=A.e('girl'),e=A.e('bucket'),pe=A.e('post'),f=A.f,L=A.lev;A.put('cloud',1180+Math.sin(A.t*.16)*30,96,.8);A.put('cloud',260,100,.9);A.put('cloud',1640,130,.8);A.put('bird',700+Math.sin(A.t*.3)*60,80,.9);
  for(const x of[486,634,1256,1404])A.sc('fb'+x,'box',x,552,.74,{hop:9,fx:['note',500+x%300]});A.seek();const both=A.on('boy')&&A.on('girl');A.wave('wave1',-140,758-L*20);
  let by=0,br=0,full=0,eat=0;if(e>=0){const dn=ss(.1,.9,e),u=ss(1.9,3.1,e),bk=ss(5.6,6.9,e),top=both?-122:0;by=lerp(lerp(150*dn,top,u),0,bk);br=26*A.hump(.85,1.1,1.5,1.9,e);full=e>1.35&&e<(both?4.7:6.2);eat=both&&m(e,3.2,5.4);}
  const kid=(id,z)=>A.item(id,{id:eat&&e<4.8||m(f,2.2,3.4)?id+'.eat':eat||m(z,.1,1.5)||m(f,3.4,5)?id+'.w1':0});kid('boy',b);kid('girl',g);A.put('sill.7',945,552,.98);
  if(A.on('bucket')){const hy=both||A.on('boy')||A.on('girl')?516:566,ay=668+by-60;if(ay>hy+6){A.c.strokeStyle='#4a2a24';A.c.lineWidth=5;A.c.lineCap='round';A.c.beginPath();A.c.moveTo(945,hy);A.c.lineTo(945+br*.9,ay);A.c.stroke();}}A.item('bucket',{id:full?'bucket.f':0,dy:by,r:br});
  const cy=Math.sin(A.t)*3-L*22;A.sc('cart','cart',1226,790+cy,.5,{hop:8,fx:['creak']});A.sc('mom','mom.oar',1274,784+cy,.52,{hop:12,r:Math.sin(A.t*1.1)*1.4,id2:'mom.oar2',fx:['hey',430]});A.item('post',{id:m(pe,.2,2)||m(f,.1,1.6)?'post.b':0,dy:cy});
  const sh=m(pe,.7,1.9)||m(f,.9,2.6);A.wave('wave2',-100,812-L*24);A.sc('pot','pot.full',766,884+Math.sin(A.t*1.2)*5-L*26,.74,{id2:'pot.up',r:sh?Math.sin(A.t*36)*2.4:Math.sin(A.t*.9)*2,fx:['gulu',6]});if(sh)A.put('pot.ear',766,884+Math.sin(A.t*1.2)*5-L*26,.74,Math.sin(A.t*36)*2.4);
  A.put('duck.a',560+Math.sin(A.t*.4)*20,930-L*20,.7);A.wave('wave3',-130,914-L*26);word(A,'回家！',1196,424,A.hump(.2,.5,1.6,2,f),42,'#fffaf0','#cf5f43');word(A,'咕嚕？',700,712,A.hump(1.4,1.7,2.8,3.2,f),36);}},
// 8 不要煮！
{bg:'bg.8',FT:5.8,rate:.22,level:A=>A.f>=0?1:0,sk:{img:'sq.b',hap:'sq.h',x:972,y:600,s:.5},
 st:{bell:{img:'bell',x:972,y:172,s:.86,ts:1.3,T:3.2,go:()=>[.1,1,1.9].forEach(t=>later(t,()=>play('dong')))},mayor:{img:'mayor.a',x:1215,y:618,s:.68,T:2.8,go:()=>{play('hey',300);later(.5,()=>play('hop'));}},angel:{img:'angel.s',x:768,y:868,s:.98,T:3,go:()=>{later(.3,()=>play('puff'));later(1.9,()=>play('pop'));}},pot:{img:'pot.full',x:985,y:894,s:.88,T:2.8,go:()=>{later(.5,()=>play('blip'));later(1.1,gurgle(7));}}},
 fgo:()=>{play('hey',300);later(1.6,()=>play('blip'));later(2.4,()=>play('pop'));later(2.5,()=>play('gulu',12));later(3.6,()=>play('dong'));},
 draw(A){const b=A.e('bell'),y=A.e('mayor'),g=A.e('angel'),p=A.e('pot'),f=A.f,L=A.lev;const J=b>=0?(A.arc(.1,.7,b)+A.arc(1,1.6,b)+A.arc(1.9,2.5,b))*16:hopA(f,2.4,4.4,4,24);A.put('cloud',560+Math.sin(A.t*.12)*30,90,.8);A.put('cloud',1600,110,.9);A.sc('flag','flag',1330,160,.95,{swing:9,fx:['puff']});A.sc('dove','dove',1072,64,.8,{hop:34,fx:['tweet']});A.sc('dove2','dove',1500,152,.8,{hop:34,fx:['tweet']});
  A.item('bell',{r:b>=0?Math.sin(b*7)*15*(1-ss(1.8,3.2,b)):m(f,3.6,5.6)?Math.sin((f-3.6)*8)*13*(1-ss(4.6,5.6,f)):0});A.put('bell.b',972,172,1);A.seek();
  A.item('mayor',{id:m(y,.2,2.2)||m(f,.1,2)?'mayor.b':0,dy:-hopA(y,.3,1.2,2,10)-J*.4});A.put('rail',1215,606,.98);A.wave('wave1',-140,800-L*24-J*.4);
  const ay=868-L*10;if(g>=0){A.item('angel',{id:'angel'});const dr=A.hump(.3,.7,1.6,2,g),pp=A.arc(1.9,2.7,g);A.put('phat',768,ay+L*10-262*.98+dr*34-pp*40,.98,Math.sin(g*22)*4*A.hump(2.5,2.6,2.7,3,g));}else A.item('angel',{});A.wave('wave2',-100,850-L*28-J*.7);
  A.item('pot',{id:m(p,.4,1.1)||m(f,1.2,2.4)?'pot.ear':m(p,1.1,2.4)||m(f,2.4,5)?'pot.big':0,dy:Math.sin(A.t*1.2)*4-L*26-J*1.3,r:m(p,.4,1.1)?-7*A.arc(.4,1.1,p):m(f,1.2,2.4)?9*A.arc(1.2,2.4,f):Math.sin(A.t*.9)*1.6});
  if(m(f,2.4,5)||m(p,1.1,2.4)){const q=f>=2.4?f-2.4:p-1.1;bubble(A,950,690-L*20,q,.1,1,.8);bubble(A,1020,690-L*20,q,.6,1.5,.7);}A.wave('wave3',-130,930-L*30-J);word(A,'不要煮！',1200,310,A.hump(.2,.5,1.8,2.2,f),42,'#fffaf0','#cf5f43');word(A,'煮？',1110,700,A.hump(1.3,1.5,2.3,2.6,f),40);}},
// 9 最後一間房子
{bg:'bg.9',FT:6.4,endAt:3.1,sk:{img:'sq.b',hap:'sq.h',x:1322,y:744,s:.6},
 st:{house:{img:'house.a',x:1000,y:612,s:.98,T:3,go:()=>{play('blip');later(.6,()=>play('puff'));}},mom:{img:'mom.shrug',x:782,y:838,s:.62,T:2.6,go:()=>play('hey',400)},pot:{img:'pot.full',x:985,y:944,s:.96,T:2.6,go:gurgle(7)},lily:{img:'lily.flow',x:1204,y:858,s:.78,T:2.4,go:()=>{play('hop');later(.4,()=>play('note',660));}}},
 fgo:()=>{play('gulu',6);later(1,()=>play('hey',620));[1.5,1.9,2.4].forEach((t,i)=>later(t,()=>play('gulu',3-i)));later(3.1,()=>play('clank'));later(4,()=>play('laugh'));later(4.1,()=>play('bell'));},
 draw(A){const h=A.e('house'),w=A.e('mom'),p=A.e('pot'),l=A.e('lily'),f=A.f,stop=f>=3.1;A.put('cloud.p',560+Math.sin(A.t*.12)*30,130,.9);A.sc('cl','cloud.p',860,230,.8,{hop:14,fx:['puff']});A.put('cloud.p',1620,190,.9);A.seek();A.sc('tree','tree9',1356,752,.92,{swing:4,fx:['tweet']});
  const lit=m(h,.3,2.4)||f>=3.4;if(lit)for(let i=0;i<3;i++){const k=((h>=0?h:A.t)*.5+i*.33)%1;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*.85;A.put('cloud',1057+k*30,340-k*70,.12+k*.16);A.c.restore();}A.item('house',{id:lit?'house.b':0});
  A.item('mom',{id:stop&&f>3.9?'mom.joy':m(w,.2,1.8)?'mom.call':0,dy:stop?-hopA(f,3.9,5.7,4,22):0});A.item('lily',{id:m(f,.7,3.8)?'lily.stop':f>=3.8?'lily.joy':0,dy:-hopA(l,.2,1,2,20)-hopA(f,3.8,5.6,4,30)});
  A.wave('wave2',-100,886);const lx0=1150,ly0=922;let hid=false;if(A.on('pot')||1){if(f>=2.5&&f<3.1){const k=ss(2.5,3.1,f);A.q('pot').on&&(hid=true);A.item('pot',{id:'pot.calm'});A.put('lid',lerp(lx0,985,k),lerp(ly0,944-.96*146,k)-Math.sin(k*Math.PI)*110,lerp(.86,.96,k),-352*k+8);}else{A.item('pot',{id:stop?(f<5.6?'pot.lids':'pot.lid'):m(f,1.9,2.5)?'pot.half':m(f,1.2,1.9)?'pot.ear':m(p,.3,2)?'pot.up':0,dy:stop?-hopA(f,3.1,3.6,1,10):Math.sin(A.t*1.3)*4,r:stop?0:Math.sin(A.t*(f>1.2?.1:14))*(p>=0?2.4:1)});}}
  if(!stop&&!hid)A.put('lid',lx0,ly0+Math.sin(A.t*1.5)*4,.86,8+Math.sin(A.t*1.1)*3);if(!stop&&A.on('pot')&&f<0){const q=(A.t*.6)%2.2;bubble(A,960,760,q,.1,1,.8);bubble(A,1020,770,q,1,1.9,.6);}if(m(f,.1,2.5)){bubble(A,985,770,f,.2,1.1,1);bubble(A,1000,780,f,1.1,1.8,.6);bubble(A,975,790,f,1.8,2.4,.3);}
  A.wave('wave3',-130,948);word(A,'小鍋子，停！',1000,250,A.hump(.7,1.1,2.9,3.2,f),52,'#fffaf0','#cf5f43');word(A,'叮',1100,780,A.hump(3.1,3.3,3.9,4.2,f),40);}},
// 10 吃出一條路
{bg:'bg.10',FT:5.6,sk:{img:'sq.b',hap:'sq.h',x:1084,y:530,s:.58},rate:.5,
 level:A=>A.f>=.9?1:.21*['mom','lily','post','boy'].filter(i=>A.on(i)&&!(A.e(i)>=0&&A.e(i)<.8&&A.since(i)<2)).length,
 st:{mom:{img:'mom.e0',x:738,y:930,s:.64,T:2.8,go:()=>{later(.4,()=>play('dip'));later(1.2,()=>play('yum'));}},lily:{img:'lily.e0',x:868,y:974,s:.7,T:2.8,go:()=>{later(.4,()=>play('dip'));later(1.2,()=>play('yum'));}},post:{img:'post.e0',x:1282,y:930,s:.64,T:2.8,go:()=>{later(.4,()=>play('dip'));later(1.2,()=>play('yum'));}},boy:{img:'boy.e0',x:1130,y:974,s:.7,T:2.8,go:()=>{later(.4,()=>play('dip'));later(1.2,()=>play('yum'));}}},
 fgo:()=>{later(.5,()=>play('yum'));later(1.6,()=>play('creak'));later(2.6,()=>play('quack'));later(3.4,()=>play('laugh'));},
 draw(A){const f=A.f,L=A.lev,c=A.c;A.put('cloud.p',420+Math.sin(A.t*.12)*30,90,.9);A.put('cloud.p',1180,70,.7);A.seek();A.put('door.f',1000,858,1.06);const op=f>=0?ss(1.6,2.6,f):0;A.put('door.d',1000-66*1.06,852,1.06,0,1.06,1.06*(1-op*.8));
  if(f>1.9)A.clip(q=>q.rect(700,600,640,258+140*ss(2,3,f)),()=>A.put(m(f,2.5,3.2)||m(f,3.6,4.2)?'duck.h':'duck.s',lerp(985,1000,ss(1.9,3,f)),lerp(850,934,ss(2,3,f))-hopA(f,2,3,3,14),lerp(.6,.68,ss(2,3,f))));
  for(const[x,s]of[[606,.9],[1412,.9]])A.sc('lamp'+x,'lamp',x,870,s,{swing:3,hop:0,fx:['note',x<900?587:698]});
  // 粥牆：上緣一坨一坨，中間的洞越吃越大
  const wb=A.wob('wall')*8,hw=14+L*108,hh=20+L*286,cx=1000,by=866;c.save();c.beginPath();c.moveTo(-60,by);c.lineTo(-60,630);const R=[0,18,-10,26,4,-14,20,-4,14,-18,8,22,-8,12,0,18,-12,10];for(let i=0;i<18;i++){const x=-60+i*122,y=618+R[i]-wb*(i%2?1:-1);c.bezierCurveTo(x+6,y-52,x+116,y-52,x+122,618+R[(i+1)%18]);}c.lineTo(2140,by);c.closePath();
  if(L>.03){const n=9,pt=i=>{const a=Math.PI*(i/n);return[cx-Math.cos(a)*hw,by-Math.pow(Math.sin(a),.62)*hh];};c.moveTo(cx-hw,by);for(let i=0;i<n;i++){const a=pt(i),b=pt(i+1),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=mx-cx,dy=my-(by-hh*.4),q=Math.hypot(dx,dy)||1;c.quadraticCurveTo(mx+dx/q*30*Math.min(1,L*2),my+dy/q*30*Math.min(1,L*2),b[0],b[1]);}c.closePath();}
  c.fillStyle='#e5a52e';c.fill('evenodd');c.restore();c.save();c.fillStyle='#f0c566';for(const[x,y,r]of[[80,700,20],[210,770,13],[360,690,16],[520,780,20],[640,700,12],[700,800,10],[1330,700,16],[1430,790,20],[1560,700,13],[1700,780,18],[1860,710,14],[860,650,11],[1150,640,13]]){if(Math.abs(x-cx)<hw+34&&y>by-hh-20)continue;c.beginPath();c.ellipse(x,y,r,r*.75,0,0,7);c.fill();}c.restore();if(!thumb)A.hit('wall',500,640,1000,210,['puff']);
  const eat=(id,n,dir)=>{const e=A.e(id),q=m(f,.1,1.6)?f:-1,z=e>=0?e:q>=0?q+.2:-1;A.item(id,{id:m(z,.25,1.1)?n+'.e1':m(z,1.1,2.4)?n+'.e2':0,dx:dir*18*A.hump(.1,.4,.6,1,z),dy:m(z,1.1,2.4)?Math.sin(z*16)*2:-hopA(f,3.2,4.8,3,20)});};eat('mom','mom',1);eat('post','post',-1);eat('lily','lily',1);eat('boy','boy',-1);}},
// 11 請你教媽媽
{bg:'bg.11',dark:1,FT:7,endAt:3.7,sk:{img:'sq.z',hap:'sq.h',x:1176,y:968,s:.8},
 st:{mom:{img:'mom.ear',x:808,y:694,s:.76,T:2.6,go:()=>play('hey',400)},pot:{img:'pot.lid',x:978,y:690,s:.7,ts:1.2,T:2.2,go:()=>{later(.3,()=>play('blip'));later(.8,()=>play('clank'));}},lily:{img:'lily.h',x:1124,y:694,s:.96,T:2.4,go:()=>play('note',620)},granny:{img:'granny.h',x:1258,y:694,s:.8,T:2.6,go:()=>{later(.3,()=>play('hey',330));later(1,()=>play('yum'));}}},
 fgo:()=>{play('hey',400);later(1.9,()=>play('hey',470));later(2.2,()=>play('gulu',8));later(3.3,()=>play('hey',560));later(3.8,()=>play('clank'));later(4.4,()=>play('laugh'));later(4.5,()=>play('bell'));later(5.2,()=>play('laugh'));},
 draw(A){const w=A.e('mom'),p=A.e('pot'),l=A.e('lily'),g=A.e('granny'),f=A.f,joy=m(f,4.3,6.7),J=i=>joy?Math.abs(Math.sin((f-4.3)*5+i))*14*(1-ss(6.2,6.7,f)):0;A.put('string',0,120,1);for(let i=0;i<13;i++){const x=60+i*156,k=(x%500)/500,y=180+2*k*(1-k)*90;A.sc('b'+i,'bulb',x,y+8,1,{swing:18,fx:['note',523+i%5*88]});}
  A.sc('baker',joy?'baker.yay':'baker.eat',892,604-J(1),.6,{hop:12,fx:['yum']});A.put('mayor.eat',1024,604-J(2),.6);A.sc('post',joy?'post.hjoy':'post.h',1190,600-J(3),.6,{hop:12,fx:['hey',470]});
  A.put(joy?'boy.hjoy':'boy.h',610,694-J(4),.94);A.put(joy?'girl.hjoy':'girl.h',1406,694-J(5),.94);A.item('mom',{id:joy?'mom.hjoy':m(f,1.7,4.3)?'mom.say':m(w,.2,2)||m(f,0,1.7)?'mom.lean':0,dy:-J(0)});A.item('granny',{id:m(g,.3,2.1)||joy?'granny.up':0,dy:-J(6)*.6});A.item('lily',{id:joy?'lily.hjoy':m(l,.2,1.9)||m(f,.4,1.7)?'lily.shh':0,dy:-J(2)});
  A.put('table.n',1000,700,1);A.put('duck.s',1580,684,.8);for(const[x,i]of[[690,0],[880,1],[1050,0],[1188,1],[1336,0],[1480,1],[540,1]])A.put(i?'bowl.rf':'bowl.f',x,706,.56);
  const cook=m(f,2.1,3.7);if(cook){bubble(A,962,570,f,2.2,3,.7);bubble(A,998,570,f,2.7,3.5,.6);}A.item('pot',{id:cook?'pot.shut':m(p,.3,1.6)||m(f,3.7,6.5)?'pot.lids':0,dy:-hopA(p,.3,.8,1,16)-hopA(f,3.7,4.2,1,12),r:cook?Math.sin(A.t*42)*1.6:0});
  A.seek();if(A.p.found===false||1){const k=(A.t*.4)%1;if(!thumb&&!((now-(fix.__sk??-9))<1.5)){A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI);A.c.fillStyle='#f6ead6';A.c.font='34px Hun,sans-serif';A.c.fillText('呼',1226+k*20,890-k*46);A.c.restore();}}
  word(A,'要怎麼停呢？',860,352,A.hump(.1,.4,1.7,2,f),44,'#4a2a24','#f0c566');word(A,'煮吧',840,352,A.hump(2,2.2,3,3.2,f),44,'#4a2a24','#f0c566');word(A,'停！',840,352,A.hump(3.3,3.5,5.4,5.9,f),52,'#fffaf0','#cf5f43');}}
]});}

START();
