// 《拔蘿蔔》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0;
FX.tug=t=>{noise(t,.2,.1,'bandpass',420,760,2,.04);tone(200,t,.2,.2,'triangle',320,.03);};
FX.woof=t=>[0,.18].forEach(d=>tone(360,t+d,.09,.24,'sawtooth',210,.01));
FX.meow=t=>{tone(620,t,.18,.16,'triangle',900,.03);tone(880,t+.17,.26,.14,'triangle',520,.02);};
const word=(A,t,x,y,k,sz=46,col='#fffaf0',bg='#28587a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const at=(A,id,x,y,s,a=1,r=0)=>{if(a<=0)return;A.c.save();A.c.globalAlpha*=a;A.put(id,x,y,s,r);A.c.restore();};
const notes=(A,x,y,k)=>{if(k<=0||k>=1||thumb)return;const c=A.c;c.save();c.fillStyle=c.strokeStyle='#1c4a75';c.lineWidth=5;for(let i=0;i<3;i++){const z=clamp(k*1.8-i*.35);if(z<=0||z>=1)continue;c.globalAlpha=Math.sin(z*Math.PI);const a=x+(i-1)*42+Math.sin(z*6+i)*10,b=y-z*86;c.beginPath();c.ellipse(a,b,11,8,-.4,0,7);c.fill();c.beginPath();c.moveTo(a+9,b-2);c.lineTo(a+9,b-36);c.quadraticCurveTo(a+24,b-30,a+22,b-18);c.stroke();}c.restore();};
const smoke=(A,x,y,s=1,a=1,sp=.3)=>{for(let i=0;i<3;i++){const k=(A.t*sp+i/3)%1;at(A,'smoke',x+k*34*s,y-k*96*s,(.35+k*.7)*s,Math.sin(k*Math.PI)*.85*a);}};
const steam=(A,x,y,s,a=1)=>{for(const i of[-1,0,1]){const k=(A.t*.35+i*.33+1)%1;at(A,'steam',x+i*30*s,y-k*30*s,s*.7,Math.sin(k*Math.PI)*.85*a,Math.sin(A.t*1.4+i)*4);}};
const dust=(A,f,t0,x,y,s=1)=>{if(!m(f,t0,t0+.8)||thumb)return;const k=(f-t0)/.8;at(A,'dust',x-60*k*s,y-24*k,s*(.6+k),1-k);at(A,'dust',x+60*k*s,y-24*k,s*(.6+k),1-k);};
const sweat=(A,x,y,on)=>{if(!on||thumb)return;const k=(A.t*1.4)%1;at(A,'sweat',x+k*16,y+k*28,.9,Math.sin(k*Math.PI));};
const sky=(A,y=120,id='cloud')=>{A.sc('c1',id,520+Math.sin(A.t*.12)*26,y+150,.7,{hop:20,fx:['puff']});A.sc('c2',id,1270+Math.sin(A.t*.1+2)*24,y+20,.62,{hop:20,fx:['puff']});A.put(id,1760,y+90,.9);};
const bird=(A,n,x,y,s=1)=>A.sc(n,'bird.a',x+Math.sin(A.t*.6)*14,y+Math.sin(A.t*1.3)*7,s,{id2:'bird.b',hop:34,fx:['tweet']});
const tuft=(A,x,y,s=1)=>A.sc('g'+x,'tuft',x,y,s,{swing:11,hop:0,fx:['blip']});
// ---------- 拔蘿蔔的隊伍：位置每頁一樣
const TX=770,TY0=945,CH={gp:{img:'gp.pull',x:925,y:950,s:.56},gm:{img:'gm.pull',x:1016,y:952,s:.56},girl:{img:'girl.pull',x:1098,y:954,s:.56},dog:{img:'dog.pull',x:1166,y:954,s:.56},cat:{img:'cat.pull',x:1224,y:958,s:.52},mouse:{img:'mouse.pull',x:1274,y:962,s:.48}},ALT={gp:'gp.pull2',gm:'gm.pull2',girl:'girl.pull2',dog:'dog.pull2',cat:'cat.pull2',mouse:'mouse.pull2'};
const SND={gp:['hey',200],gm:['hey',330],girl:['hey',520],dog:['woof'],cat:['meow'],mouse:['squeak']};
// 結尾一下一下用力：f 在 .3 到 2.4 秒之間拉三次
const tugging=f=>m(f,.3,2.4)&&((f-.3)%.7)<.42;
const member=(who,T=2.4,extra={})=>({...CH[who],T,go:()=>{play(...SND[who]);later(.3,()=>play('tug'));later(1.2,()=>play('tug'));},...extra});
// 一位拉的人：st 是這頁要貼的人，其他是已經排好的
function puller(A,who,f,o={}){const c=CH[who],stick=A.p.st.some(q=>q.id===who),e=stick?A.e(who):-1,on=m(e,.25,.75)||m(e,1.2,1.7)||tugging(f),id=o.id||(on?ALT[who]:0),dx=(on?9:0)+(o.dx||0),dy=o.dy||0,r=o.r||0;
 if(stick)A.item(who,{id:id||0,dx,dy,r});else{A.put(id||c.img,c.x+dx,c.y+dy,c.s,r);if(!thumb){const s=SPR[c.img];A.hit('k'+who,c.x+s.x*c.s+10,c.y+s.y*c.s+10,s.w*c.s-20,s.h*c.s-20,SND[who]);}}}
const turnip=(A,f,id=0,e=-1)=>{A.put(id||'tp.g',TX,TY0,.9,tugging(f)?Math.sin(A.t*30)*2.6:0);if(!thumb)A.hit('tp',665,690,210,240,['dip']);};
const heyWord=(A,f)=>{word(A,'嘿喲！',1070,520,hump(.3,.45,1,1.2,f),50,'#4a2a24','#ffd23f');word(A,'嘿喲！',960,460,hump(1.3,1.45,2.2,2.4,f),58,'#fffaf0','#e2533d');};
const fsnd=()=>[.3,1,1.7].forEach((t,i)=>later(t,()=>{play('tug');play('hey',220+i*60);}));
BOOK({side:'#ead7b6',tray:'#86c3e6',pages:[
// 1 小小種子
{bg:'bg.1',FT:5,endAt:2.6,sk:{img:'snail.a',hap:'snail.b',x:668,y:988,s:.9},
 st:{gp:{img:'gp.seed',x:850,y:958,s:.56,T:2.4,go:()=>{play('hey',200);later(.6,()=>play('blip'));},after:()=>({x:890,y:958})},bag:{img:'bag.a',x:1110,y:964,s:.78,ts:1.2,T:2.4,go:()=>[.2,.7,1.2].forEach(t=>later(t,()=>play('note',700)))},sun:{img:'sun.a',x:1240,y:215,s:.7,T:2.6,go:()=>later(.2,()=>play('bell'))},bird:{img:'bird.a',x:1246,y:752,s:1.15,ts:1.3,T:2.2,go:()=>[.2,1.1].forEach(t=>later(t,()=>play('tweet')))}},
 fgo:()=>{later(.5,()=>play('blip'));later(1.6,()=>play('wood',220));later(1.9,()=>play('wood',220));later(2.4,()=>play('pop'));later(3.2,()=>play('tweet'));},
 draw(A){const g=A.e('gp'),b=A.e('bag'),s=A.e('sun'),d=A.e('bird'),f=A.f;sky(A,110);A.put('house',760,772,1);if(!thumb)A.hit('door',700,640,120,130,['wood',300]);smoke(A,848,368,.9);A.sc('cs','smoke',848,350,.8,{hop:26,fx:['puff']});
  A.put('fence',1246,884,.8);A.sc('fw','flower',700,940,1,{swing:13,hop:0,fx:['note',660]});A.seek();
  A.put('mound',990,962,1);
  if(f>=2.2){const k=ss(2.2,3.2,f);A.put('sprout',990,918,.3+k*.9);}
  A.item('sun',{id:m(s,.25,.7)||m(s,1.15,1.6)?'sun.b':0,k:1+.06*hump(.1,.5,2,2.5,s)});
  A.item('bag',{id:m(b,.15,.5)||m(b,.85,1.2)?'bag.b':0,dy:-hopA(b,.1,1.6,3,10)});
  if(m(b,.3,1.8)&&!thumb)for(let i=0;i<3;i++){const k=(b-.3-i*.2)/1;if(k>0&&k<1)A.put('seed',1110+(i-1)*56*Math.sin(k*Math.PI),850-Math.sin(k*Math.PI)*(120+i*24),1);}
  const bend=f>=0?ss(.2,.7,f):0;A.item('gp',{id:m(g,.3,1.8)?'gp.seed2':m(f,.3,3)?'gp.pat':f>=3?'gp.stand':0,dx:40*bend,r:m(f,1.5,2.4)?Math.abs(Math.sin((f-1.5)*9))*4:0});
  if(m(f,.6,1.4)&&!thumb){const k=(f-.6)/.8;A.put('seed',lerp(935,990,k),lerp(800,925,k*k)-Math.sin(k*Math.PI)*70,1,k*300);}
  dust(A,f,1.7,990,925,.9);
  A.item('bird',{id:m(d,.15,.55)||m(d,.95,1.35)||m(f,3.1,3.5)||m(f,3.9,4.3)?'bird.b':0,dy:-hopA(d,.1,1.6,2,50)-hopA(f,3,4.6,2,40)});if(d>=0)notes(A,1246,690,(d-.2)/1.8);}},
// 2 快快長大
{bg:'bg.2',FT:5.4,endAt:3,sk:{img:'snail.a',hap:'snail.b',x:1322,y:990,s:.9},
 st:{girl:{img:'girl.can',x:1140,y:958,s:.56,T:2.6,go:()=>later(.4,()=>play('water')),after:()=>({x:1210,y:958})},cloud:{img:'rain.a',x:990,y:400,s:.9,T:2.6,go:()=>later(.3,()=>play('water'))},gm:{img:'gm.basket',x:760,y:958,s:.56,T:2.4,go:()=>{play('hey',330);later(.8,()=>play('blip'));},after:()=>({x:720,y:958})},leaf:{img:'greens',x:965,y:945,s:1,T:2.4,go:()=>{play('pop');later(.8,()=>play('blip'));}}},
 fgo:()=>{later(.2,()=>play('water'));later(1.2,()=>play('creak'));later(1.8,()=>play('creak'));later(2.6,()=>play('pop'));later(3,()=>play('win'));},
 draw(A){const g=A.e('girl'),r=A.e('cloud'),n=A.e('gm'),l=A.e('leaf'),f=A.f;A.put('sun.a',745,210,.6);sky(A,90);for(const[x,c]of[[1310,0],[1380,1],[640,2]])A.sc('fw'+x,'flower',x,900+c*6,.85,{swing:13,hop:0,fx:['note',600+c*90]});
  A.sc('bf','bfly.a',650+Math.sin(A.t*.7)*30,560+Math.sin(A.t*1.6)*20,1,{id2:'bfly.b',hop:44,fx:['note',880]});A.seek();A.put('mound',965,975,1);
  const k=f>=0?ss(.8,2.8,f):0,aside=f>=0?ss(.3,1.1,f):0;
  if(k>0){const s=.35+.65*k;A.clip(c=>c.rect(400,0,1200,978),()=>A.put('tp.g',965,948+(1-k)*150,s,m(f,.9,2.8)?Math.sin(f*24)*2:0));if(!thumb)A.hit('tpg',860,700,200,240,['dip']);}
  A.item('leaf',{sy:1+.14*hump(.2,.7,1.6,2.2,l)+.3*hump(0,.3,.8,1.1,f),r:wig(l,.1,2,9,9),k:1-ss(.8,1.4,f)*.999});
  A.item('gm',{id:m(n,.3,1.8)||m(f,3,5)?'gm.hi':0,dx:-40*aside,dy:-hopA(n,.3,.9,1,14)-hopA(f,3,4.6,3,24)});
  A.item('girl',{id:m(g,.3,2)||m(f,.2,1.2)?'girl.pour':m(f,3,5.4)?'girl.jump':0,dx:70*aside,dy:-hopA(f,3,4.6,3,30)});
  const pour=m(g,.6,1.9)?g:m(f,.4,1.1)?f:-1;if(pour>=0&&!thumb){const x0=(f>=0?1140+70*aside:1140)-64,x1=f>=0?1000:975;for(let i=0;i<4;i++){const q=(pour*2.2+i*.25)%1;A.put('drop',lerp(x0,x1,q),lerp(872,935,q*q)-Math.sin(q*Math.PI)*22,.7);}}
  A.item('cloud',{id:m(r,.3,2.1)||m(f,.2,1.6)?'rain.b':0,dx:wig(r,.1,2.3,16,6),k:1+.04*hump(.1,.5,2,2.4,r)});
  const rain=m(r,.3,2.1)?r:m(f,.2,1.6)?f:-1;if(rain>=0&&!thumb)for(let i=0;i<9;i++){const q=(rain*1.5+i*.11)%1;at(A,'drop',915+(i*37)%160,460+q*400,.8,Math.sin(q*Math.PI));}
  word(A,'長大啦！',965,620,hump(2.6,2.9,4.6,5,f),52,'#4a2a24','#ffd23f');}},
// 3 爺爺拔蘿蔔
{bg:'bg.3',FT:6.4,endAt:3.4,sk:{img:'snail.a',hap:'snail.b',x:662,y:992,s:.85},
 st:{gp:member('gp'),dog:{img:'dog.sleep',x:1228,y:980,s:.55,T:2.6,go:()=>later(.4,()=>play('woof'))},bird:{img:'bird.a',x:1085,y:760,s:1.15,ts:1.3,T:2.2,go:()=>[.2,1.1].forEach(t=>later(t,()=>play('tweet')))}},
 fgo:()=>{fsnd();later(2.6,()=>{play('puff');play('wood',140);});later(3.2,()=>play('hey',180));later(4.6,()=>play('hop'));},
 draw(A){const d=A.e('dog'),b=A.e('bird'),f=A.f;A.put('sun.a',745,215,.6);sky(A,100);bird(A,'bd2',1010,300,.9);A.put('doghouse',1292,884,.9);A.put('post',1085,892,.8);tuft(A,1335,900,1);A.seek();
  turnip(A,f);const fall=m(f,2.6,4.4);
  puller(A,'gp',fall?-1:f,fall?{id:'gp.sit',dx:55,dy:14-hopA(f,2.6,3.1,1,30)}:{dy:-hopA(f,4.4,5,1,26)});dust(A,f,2.6,980,950,1.1);sweat(A,985,640,tugging(f)||fall);
  A.item('dog',{id:m(d,.3,1.9)||m(f,2.9,4.6)?'dog.yawn':0});if(d<0&&A.on('dog'))word(A,'呼嚕',1250,790+Math.sin(A.t*2)*5,.55*hump(0,.2,.8,1,(A.t*.35)%1),30);
  A.item('bird',{id:m(b,.15,.55)||m(b,.95,1.35)||m(f,2.6,3)?'bird.b':0,dy:-hopA(b,.1,1.6,2,52)-hopA(f,2.6,3.4,1,70)});if(b>=0)notes(A,1085,700,(b-.2)/1.8);
  heyWord(A,f);word(A,'哎呀！',1000,560,hump(2.6,2.8,3.8,4.2,f),48,'#fffaf0','#e2533d');}},
// 4 奶奶來幫忙
{bg:'bg.4',FT:5.8,endAt:3.2,sk:{img:'snail.a',hap:'snail.b',x:1332,y:988,s:.9},
 st:{gp:member('gp'),gm:member('gm'),cat:{img:'cat.sit',x:1242,y:728,s:.54,ts:1.2,T:2.4,go:()=>later(.4,()=>play('meow'))},bfly:{img:'bfly.a',x:800,y:420,s:1.5,ts:1.2,T:2.6,go:()=>later(.3,()=>play('note',880))}},
 fgo:()=>{fsnd();later(2.7,()=>play('puff'));later(3.4,()=>play('meow'));},
 draw(A){const c=A.e('cat'),b=A.e('bfly'),f=A.f;sky(A,80);A.put('sun.a',1010,170,.6);A.put('fence',1246,866,.82);A.sc('ff1','flower',1150,850,.55,{swing:14,hop:0,fx:['note',700]});A.sc('ff2','flower',1345,850,.55,{swing:14,hop:0,fx:['note',780]});A.seek();
  turnip(A,f);const back=hump(2.6,3,3.6,4.1,f);
  puller(A,'gp',f,{r:13*back,dx:18*back});puller(A,'gm',f,{r:13*back,dx:26*back});dust(A,f,2.9,1060,955,1);sweat(A,985,640,tugging(f));
  A.item('cat',{id:m(c,.3,1.8)?'cat.stretch':m(f,2.8,4.4)?'cat.happy':0});
  A.item('bfly',{id:Math.floor(A.t*7)%2&&(b>=0||m(f,.2,4))?'bfly.b':0,dx:b>=0?Math.sin(b/2.6*Math.PI*2)*150*hump(0,.3,2.3,2.6,b):0,dy:b>=0?-Math.sin(b/2.6*Math.PI)*110*hump(0,.3,2.3,2.6,b):Math.sin(A.t*2)*8});
  heyWord(A,f);}},
// 5 小妹來幫忙
{bg:'bg.5',FT:5.8,endAt:3.2,sk:{img:'snail.a',hap:'snail.b',x:662,y:992,s:.85},
 st:{gm:member('gm'),girl:member('girl'),mouse:{img:'mouse.peek',x:1248,y:996,s:.62,ts:1.3,T:2.2,go:()=>[.3,1.3].forEach(t=>later(t,()=>play('squeak')))},sunf:{img:'sunf.a',x:1266,y:846,s:.9,T:2.4,go:()=>later(.3,()=>play('note',520))}},
 fgo:()=>{fsnd();later(2.6,()=>play('hop'));later(3.2,()=>play('dip'));},
 draw(A){const u=A.e('mouse'),s=A.e('sunf'),f=A.f;sky(A,80,'cloud.p');A.put('sun.a',745,235,.62);bird(A,'bd',1090,330,.95);A.seek();
  const up=hump(2.4,2.8,3.3,3.8,f);turnip(A,f,up>.5?'tp.low':0);
  puller(A,'gp',f,{dx:12*up});puller(A,'gm',f,{dx:14*up});puller(A,'girl',f,{dx:16*up,dy:-hopA(f,2.4,3.4,1,16)});sweat(A,1085,640,tugging(f));
  A.item('sunf',{id:m(s,.2,.6)||m(s,1,1.4)||m(f,.4,3)&&Math.floor(f*3)%2?'sunf.b':0,r:wig(s,.1,2.2,9,7)});
  A.put('hole',1248,978,1);const dive=hump(.2,.55,.8,1.15,u);A.clip(c=>c.rect(1100,640,300,348),()=>A.item('mouse',{dy:dive*100+(f>=0?0:0)}));A.put('holefront',1248,978,1);
  heyWord(A,f);}},
// 6 小狗來幫忙
{bg:'bg.6',FT:5.8,endAt:3.2,sk:{img:'snail.a',hap:'snail.b',x:662,y:992,s:.85},
 st:{girl:member('girl'),dog:member('dog'),bone:{img:'bone',x:1290,y:990,s:.78,ts:1.2,T:2,go:()=>{play('wood',500);later(.7,()=>play('wood',420));}},bird:{img:'bird.a',x:1262,y:735,s:1.15,ts:1.3,T:2.2,go:()=>[.2,.9,1.5].forEach((t,i)=>later(t,()=>play('note',[659,784,880][i])))}},
 fgo:()=>{fsnd();later(2.5,()=>play('pop'));later(3.2,()=>play('dip'));later(3.6,()=>play('woof'));},
 draw(A){const bn=A.e('bone'),b=A.e('bird'),f=A.f;sky(A,80);A.put('sun.a',745,225,.6);A.put('apltree',1262,806,.82);for(const[x,y]of[[1200,590],[1300,540],[1330,640]])A.sc('ap'+x,'applet',x,y,1.1,{swing:14,fx:['note',600+x%300]});A.put('post',1262,872,.82);A.seek();
  const up=hump(2.4,2.75,3.2,3.7,f);turnip(A,f,up>.5?'tp.low':0);
  puller(A,'gp',f,{dx:14*up});puller(A,'gm',f,{dx:16*up});puller(A,'girl',f,{dx:18*up});puller(A,'dog',f,{dx:20*up});
  A.item('bone',{r:bn>=0?360*ss(.15,1,bn):0,dy:-hopA(bn,.1,1.1,1,120)-hopA(bn,1.1,1.6,1,24)});
  A.item('bird',{id:m(b,.15,.55)||m(b,.95,1.35)||m(f,3.4,3.8)?'bird.b':0,dy:-hopA(b,.1,1.8,3,30)-hopA(f,3.3,4.5,2,30)});if(b>=0)notes(A,1262,690,(b-.2)/1.8);
  heyWord(A,f);word(A,'動了！',750,500,hump(2.5,2.7,3.6,4,f),48,'#4a2a24','#ffd23f');}},
// 7 小花貓來幫忙
{bg:'bg.7',FT:6,endAt:3.4,sk:{img:'snail.a',hap:'snail.b',x:662,y:992,s:.85},
 st:{dog:member('dog'),cat:member('cat'),yarn:{img:'yarn',x:1070,y:994,s:.72,ts:1.4,T:2.4,go:()=>{play('blow');later(1.2,()=>play('blow'));}}},
 fgo:()=>{fsnd();later(2.5,()=>play('pop'));later(3.4,()=>{play('puff');play('dip');});later(3.8,()=>play('meow'));},
 draw(A){const y=A.e('yarn'),f=A.f;sky(A,80,'cloud.p');A.put('sun.a',745,300,.6);bird(A,'bd',1190,380,.8);tuft(A,1345,905,.9);A.seek();
  const up=hump(2.4,2.75,3.2,3.6,f);turnip(A,f,up>.5?'tp.up':0);
  for(const w of['gp','gm','girl','dog','cat'])puller(A,w,f,{dx:24*up,dy:-hopA(f,3.4,3.9,1,14)});
  const roll=hump(.2,1,1.3,2.2,y);A.item('yarn',{dx:roll*120,r:roll*220});
  heyWord(A,f);word(A,'快出來了！',760,470,hump(2.5,2.7,3.3,3.6,f),46,'#4a2a24','#ffd23f');word(A,'哎呀！',780,540,hump(3.5,3.7,4.6,5,f),44,'#fffaf0','#e2533d');}},
// 8 小老鼠來幫忙：拔起來了
{bg:'bg.8',FT:6.4,endAt:3.4,sk:{img:'snail.a',hap:'snail.b',x:648,y:998,s:.85},
 st:{cat:member('cat'),mouse:member('mouse',2.4,{ts:1.3}),cheese:{img:'cheese',x:1095,y:994,s:.66,ts:1.4,T:2,go:()=>{play('hop');later(.6,()=>play('yum'));}}},
 fgo:()=>{[.3,1,1.7].forEach((t,i)=>later(t,()=>{play('tug');play('hey',240+i*80);}));later(2.5,()=>play('pop'));later(3.1,()=>{play('puff');play('wood',120);});later(3.6,()=>play('win'));later(4.4,()=>play('laugh'));},
 draw(A){const h=A.e('cheese'),f=A.f,out=f>=2.5;sky(A,80,'cloud.p');A.put('sun.a',1300,330,.55);bird(A,'bd',1040,300,.9);A.seek();
  if(out){const k=ss(2.5,3.2,f);A.put('mound',TX,962,1.1);if(!thumb)A.hit('tphole',660,900,170,60,['dip']);A.put('tp.out',lerp(TX,766,k),lerp(945,968,k)-Math.sin(k*Math.PI)*290,.9-.2*k,-9*k);if(!thumb&&k>=1)A.hit('tpout',660,580,200,370,['dip']);}else turnip(A,f);
  const SIT={gp:['gp.sit',30,8],gm:['gm.sit',26,8],girl:['girl.sit',20,6],dog:['dog.happy',12,0],cat:['cat.happy',6,0],mouse:['mouse.happy',0,0]};
  Object.keys(SIT).forEach((w,i)=>{const[id,dx,dy]=SIT[w];puller(A,w,f,f>=2.7?{id,dx,dy:dy-hopA(f,2.7+i*.06,3.2+i*.06,1,34)-hopA(f,4.2+i*.08,5.4+i*.08,2,22)}:f>=2.5?{r:16,dx:14}:{});});
  A.item('cheese',{dy:-hopA(h,.1,1.3,2,70),r:wig(h,.1,1.5,9,12)});
  dust(A,f,2.5,TX,940,1.6);dust(A,f,2.95,1060,955,1.3);
  word(A,'一、二、三！',1020,480,hump(.3,.5,1.6,1.9,f),50,'#4a2a24','#ffd23f');word(A,'啵！',820,450,hump(2.5,2.65,3.6,4,f),80,'#fffaf0','#e2533d');word(A,'拔起來啦！',1080,450,hump(3.6,3.9,5.8,6.2,f),52,'#4a2a24','#ffd23f');}},
// 9 好大的蘿蔔
{bg:'bg.9',FT:5.6,endAt:2.2,sk:{img:'snail.a',hap:'snail.b',x:1345,y:998,s:.82},
 st:{gp:{img:'gp.stand',x:722,y:982,s:.56,T:2.4,go:()=>{play('hey',200);later(.7,()=>play('laugh'));}},girl:{img:'girl.stand',x:1288,y:970,s:.56,T:2.2,go:()=>{play('hop');later(.7,()=>play('hop'));}},mouse:{img:'mouse.stand',x:978,y:756,s:.52,ts:1.3,T:2.2,go:()=>{play('squeak');later(.8,()=>play('hop'));}},dog:{img:'dog.sit',x:1130,y:990,s:.5,T:2.4,go:()=>{play('woof');later(.8,()=>play('woof'));}}},
 fgo:()=>{play('win');[.6,1.4,2.2,3].forEach(t=>later(t,()=>play('hop')));later(1,()=>play('laugh'));later(2.4,()=>play('woof'));later(3,()=>play('meow'));},
 draw(A){const g=A.e('gp'),n=A.e('girl'),u=A.e('mouse'),d=A.e('dog'),f=A.f,p=m(f,.2,4.6);A.put('sun.a',745,240,.62);sky(A,80);bird(A,'bd',1250,380,.85);
  A.sc('gm','gm.yay',1105,838-(p?hopA(f,.4,4.4,6,26):0),.52,{hop:30,fx:['hey',330]});A.put('cat.happy',862,778-(p?hopA(f,.6,4.6,6,22):0),.5);A.seek();
  A.put('tp.lie',1000,940,.82,wig(f,.4,4.4,1.4,9));if(!thumb)A.hit('tpl',800,760,400,170,['dip']);
  A.item('mouse',{id:m(u,.2,1.6)||p?'mouse.happy':0,dy:-hopA(u,.2,1.5,3,50)-(p?hopA(f,.5,4.5,6,30):0)});
  A.item('gp',{id:m(g,.3,1.9)||p?'gp.big':0,dy:-(p?hopA(f,.4,4.4,5,30):0)});
  A.item('girl',{id:m(n,.2,1.7)||p?'girl.jump':0,dy:-hopA(n,.2,1.4,2,60)-(p?hopA(f,.6,4.6,5,46):0)});
  A.item('dog',{id:m(d,.2,1.9)||p?'dog.happy':0,r:wig(d,.2,1.9,6,14),dy:-hopA(d,.4,1.2,1,30)-(p?hopA(f,.5,4.5,6,24):0)});
  word(A,'好大呀！',1000,520,hump(.4,.7,3.6,4,f),56,'#4a2a24','#ffd23f');}},
// 10 推回家
{bg:'bg.10',FT:5.8,endAt:2.6,sk:{img:'snail.a',hap:'snail.b',x:662,y:996,s:.85},
 st:{gp:{img:'gp.push',x:706,y:956,s:.56,T:2.4,go:()=>{play('hey',200);later(.4,()=>play('tug'));later(1.2,()=>play('tug'));}},dog:{img:'dog.tow',x:1204,y:986,s:.52,T:2.4,go:()=>{play('woof');later(1,()=>play('tug'));}},cat:{img:'cat.sit',x:956,y:694,s:.46,ts:1.2,T:2.4,go:()=>later(.3,()=>play('meow'))},girl:{img:'girl.lead',x:1259,y:904,s:.54,T:2.2,go:()=>later(.3,()=>play('hey',520))}},
 fgo:()=>{[.2,.8,1.4,2,2.6,3.2].forEach((t,i)=>later(t,()=>{play('wood',i%2?240:300);play('tug');}));later(3.8,()=>play('laugh'));},
 draw(A){const g=A.e('gp'),d=A.e('dog'),c=A.e('cat'),n=A.e('girl'),f=A.f,go=m(f,.2,3.8),bob=go?Math.abs(Math.sin(f*8))*9:0,fw=go?Math.sin((f-.2)/3.6*Math.PI)*34:0;sky(A,70,'cloud.p');A.put('sun.a',745,330,.6);bird(A,'bd',1100,330,.85);
  A.put('house',1345,748,.82);smoke(A,1415,416,.8);A.sc('cs','smoke',1400,440,.7,{hop:26,fx:['puff']});A.put('gm.yay',1232,776,.3);A.seek();
  const push=m(g,.3,.8)||m(g,1.2,1.7)||go&&((f%.8)<.45);
  A.put('rope',1168+fw,838-bob,1.05,0);
  A.put((go&&Math.floor(f*6)%2)?'cart.b':'cart.a',1000+fw,962-bob*.3,.85);if(!thumb)A.hit('cart',830,820,340,150,['wood',260]);
  A.put('tp.lie',1058+fw,822-bob,.6,go?Math.sin(f*8)*2:0);if(!thumb)A.hit('tpc',880,690,280,120,['dip']);
  A.put('mouse.happy',1100+fw,700-bob*1.3,.36);
  A.item('cat',{id:m(c,.3,1.9)?'cat.lick':go?'cat.happy':0,dx:fw,dy:-bob*1.4,r:wig(c,.2,2,5,9)});
  A.item('gp',{id:push?'gp.push2':0,dx:fw+(push?8:0),dy:-bob*.4});dust(A,f,.4,700,955,.8);dust(A,f,1.6,720,955,.8);dust(A,f,2.8,740,955,.8);
  A.item('girl',{id:m(n,.3,.8)||m(n,1.2,1.7)||go&&((f%.7)<.35)?'girl.lead2':0,dy:-hopA(n,.2,1.8,3,18)-(go?hopA(f,.2,3.8,6,18):0),dx:fw*.4});
  const tow=m(d,.3,.8)||m(d,1.1,1.6)||go&&((f%.8)<.45);A.item('dog',{id:tow?'dog.tow2':0,dx:fw*.8+(tow?12:0),dy:-bob*.5});
  word(A,'嘿咻！',800,560,hump(.3,.5,1.4,1.7,f),50,'#4a2a24','#ffd23f');word(A,'嘿咻！',1100,520,hump(1.8,2,3.2,3.5,f),50,'#fffaf0','#e2533d');}},
// 11 煮蘿蔔湯
{bg:'bg.11',FT:6.2,endAt:3.4,sk:{img:'snail.a',hap:'snail.b',x:672,y:992,s:.9},
 st:{gm:{img:'gm.ladle',x:792,y:962,s:.56,T:2.4,go:()=>{play('hey',330);later(.5,()=>play('wood',420));}},pot:{img:'pot.a',x:1000,y:762,s:.9,T:2.2,go:()=>{play('clank');later(.8,()=>play('clank'));}},chop:{img:'chunks',x:1256,y:852,s:.92,ts:1.2,T:2,go:()=>[.2,.6,1].forEach(t=>later(t,()=>play('wood',500)))},girl:{img:'girl.bowls',x:1128,y:978,s:.56,T:2.2,go:()=>{play('hey',520);later(.7,()=>play('blip'));}}},
 fgo:()=>{[.5,.8,1.1,1.4,1.7].forEach(t=>later(t,()=>play('dip')));later(2.1,()=>play('gulu',6));later(3.2,()=>play('gulu',5));later(4,()=>play('win'));},
 draw(A){const g=A.e('gm'),p=A.e('pot'),h=A.e('chop'),n=A.e('girl'),f=A.f;A.sc('win','window',800,440,1,{hop:0,fx:['puff']});bird(A,'bd',808,462,.7);A.sc('clock','clock',1180,450,1,{swing:14,fx:['dong']});A.seek();
  A.put('stove',1000,958,1);if(!thumb)A.hit('stove',870,800,260,150,['clank']);A.put('stool',1256,958,.96);A.put('board',1256,872,1.05);
  const lid=f>=0?ss(0,.45,f):0;
  if(f>=0){A.put('pot.f',1000,762,.9);A.put('lid',lerp(1000,912,lid),lerp(647,962,lid)-Math.sin(lid*Math.PI)*120,.55+.35*(1-lid),-lid*360);}
  else A.item('pot',{id:m(p,.2,.55)||m(p,.95,1.3)?'pot.b':0,r:wig(p,.1,1.8,3,22)});
  if(f>=0||A.on('pot'))steam(A,1000,628,1,f>=0?.4+.6*ss(1.8,2.6,f):p>=0?.3+.7*hump(.05,.35,1.6,2,p):.25);
  if(f<.45)A.item('chop',{dy:-hopA(h,.1,1.4,3,46),r:wig(h,.1,1.4,3,18)});
  else if(!thumb){const P=[[-52,0],[4,0],[58,0],[-24,-42],[32,-42]];P.forEach(([a,b],i)=>{const k=clamp((f-.45-i*.3)/.55);if(k>=1)return;A.put('chunk',lerp(1256+a*.92,1000+a*.3,k),lerp(852+b*.92,660,k)-Math.sin(k*Math.PI)*170,1,k*260);});}
  const stir=m(f,2.1,4.4);A.item('gm',{id:m(g,.3,1.8)?'gm.ladle2':stir?'gm.stir':f>=4.4?'gm.ladle2':0,dx:stir?Math.sin((f-2.1)*7)*12:0,r:wig(g,.2,2,3,8)});
  if(f>=0)A.put('potfront',1000,762,.9);
  A.item('girl',{id:m(n,.3,1.8)||m(f,3.8,6)?'girl.bowls2':0,dy:-hopA(n,.2,.9,1,18)-hopA(f,4,5.4,3,22)});
  word(A,'噗通！',900,540,hump(.7,.9,1.8,2,f),46,'#fffaf0','#1c6fa8');word(A,'咕嘟咕嘟！',1010,450,hump(2.3,2.6,4.6,5,f),52,'#4a2a24','#ffd23f');}},
// 12 大家喝湯
{bg:'bg.12',FT:5.8,endAt:2,sk:{img:'snail.a',hap:'snail.b',x:1122,y:466,s:.8},
 st:{gp:{img:'gp.table',x:764,y:866,s:.56,T:2.4,go:()=>later(.4,()=>play('yum'))},gm:{img:'gm.table',x:890,y:866,s:.56,T:2.4,go:()=>{play('blow');later(.9,()=>play('yum'));}},girl:{img:'girl.table',x:1018,y:866,s:.6,T:2.2,go:()=>later(.4,()=>play('hey',520))},cat:{img:'cat.sit',x:1262,y:866,s:.52,T:2.4,go:()=>later(.4,()=>play('meow'))},mouse:{img:'mouse.hold',x:1148,y:866,s:.5,ts:1.3,T:2.4,go:()=>later(.4,()=>play('squeak'))}},
 fgo:()=>{play('win');later(.9,()=>play('yum'));later(2.2,()=>play('woof'));later(3,()=>play('yum'));later(4,()=>play('laugh'));},
 draw(A){const g=A.e('gp'),n=A.e('gm'),k=A.e('girl'),c=A.e('cat'),u=A.e('mouse'),f=A.f,up=m(f,.2,2.2),drink=m(f,2.6,4.6);
  for(const[x,y]of[[884,232],[940,292],[1100,224],[1066,384],[894,396]])A.sc('s'+x,'star',x,y,.9+.12*Math.sin(A.t*2+x),{hop:14,fx:['note',880]});A.sc('moon','moon',960,240,.7,{hop:12,fx:['bell']});A.put('winbar',0,0,1);A.sc('lamp','lamp',1000,124,1,{swing:8,fx:['bell']});A.seek();
  const sipg=m(g,.35,1.9)||drink,sipn=m(n,.35,1.9)||drink,sipk=drink;
  A.item('gp',{id:sipg?'gp.sip':up?'gp.up':0,dy:-hopA(f,.4,1.8,2,14)});A.item('gm',{id:sipn?'gm.sip':up?'gm.up':0,dy:-hopA(f,.5,1.9,2,14),r:wig(n,.35,1.9,2,7)});
  A.item('girl',{id:m(k,.2,1.8)?'girl.spoon':sipk?'girl.sip':up?'girl.up':0,dy:-hopA(k,.2,.9,1,18)-hopA(f,.6,2,2,18)});
  A.put('table',1000,866,.92);if(!thumb)A.hit('tbl',660,880,680,110,['wood',300]);
  if(!sipg&&!up)A.put('bowl',764,892,.9);if(!sipn&&!up)A.put('bowl',890,892,.9);if(!drink&&!up)A.put('bowl',1018,892,.9);
  for(const x of[764,890,1018])steam(A,x,drink?700:830,.45,drink||up?.5:.8);
  A.item('cat',{id:m(c,.3,1.9)?'cat.lick':up||drink?'cat.happy':0,r:wig(c,.3,2,5,9),dy:-hopA(f,.8,2,2,16)});
  A.item('mouse',{id:m(u,.3,1.2)||drink?'mouse.drink':m(u,1.2,2.1)?'mouse.pat':up?'mouse.happy':0,dy:-hopA(f,1,2.2,2,18)});
  A.sc('dog','dog.happy',1302,1006-(m(f,2,4)?hopA(f,2,4,3,26):0),.42,{hop:26,fx:['woof']});
  word(A,'汪！',1280,790,hump(2.2,2.4,3.2,3.5,f),38);word(A,'好甜好好喝！',1000,560,hump(3,3.3,5,5.5,f),48,'#4a2a24','#ffd23f');}}
]});}

START();
