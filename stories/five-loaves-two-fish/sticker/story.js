// 《五餅二魚》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b, hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0, fr=A=>A.f>=0;
const NUM=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#28587a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=Math.max(c.measureText(t).width+sz*.8,sz*1.55),h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
// 小羊的叫聲
FX.squeak=t=>{for(let i=0;i<7;i++)tone(430-i*9,t+i*.055,.055,.13,'sawtooth',400-i*9,.008);};
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o}), seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const fl=(A,x,y,s=.9)=>A.sc('fl'+x,'anem',x,y,s,{swing:12,hop:0,fx:['note',560+x%240]});
// 一個一個跳起來數數：P 是每個的位置
const count=(A,img,P,x,y,s,e,t0,dt,n0,o={})=>P.forEach(([a,b,r=0],i)=>{const k=(e-t0-i*dt)/dt,h=k>0&&k<1?Math.sin(k*Math.PI)*(o.h||34):0;A.put(img,x+a*s,y+b*s-h,s*(o.k||1),r);if(k>0&&k<1.05)word(A,NUM[n0+i],x+a*s,y+b*s-(o.up||78)*s-h,Math.sin(clamp(k)*Math.PI)*1.6,o.sz||40,'#fffaf0','#cf5f43');});
const snd=(n,t0,dt,b=420)=>()=>{for(let i=0;i<n;i++)later(t0+i*dt,()=>play('note',b+i*46));};
// 第 8 頁：吃東西的樣子
const EAT=(A,q,who)=>{const e=A.e(q),f=A.f;return m(e,.5,1.6)||m(f,1,2.2)?who+'.eat':m(e,1.6,2.8)||m(f,2.2,3.3)?who+'.chew':m(e,2.8,3.4)||f>=0?who+'.joy':A.on(q)?who+'.joy':who+'.ask';};
const eaten=(A,q)=>m(A.e(q),.5,2.1)||m(A.f,1,2.7);
const B4=[[-62,-74],[86,-70],[-82,0],[72,4]],B3=[[0,-78],[-78,0],[78,2]],B5=[[-74,-76],[78,-74],[-156,0],[0,6],[156,0]];
BOOK({side:'#ead7b6',tray:'#f3e4c4',pages:[
// 1 坐船去休息
{bg:'bg.1',FT:4.8,sk:{img:'lamb',hap:'lamb.h',x:1282,y:492,s:.48},
 st:{sail:S('sail',1000,790,.92,seq([.1,'blow'],[.9,'blow'])),jesus:S('j.boat',1142,768,.76,()=>play('hey',330)),andrew:S('an.oar',864,766,.76,seq([.3,'dip'],[1.4,'dip']),{T:2.8}),bird:S('bird',1252,642,.95,seq([.1,'tweet'],[1.6,'tweet']),{ts:1.4,T:3})},
 fgo:()=>{play('blow');later(.8,()=>play('water'));later(1.8,()=>play('dip'));later(2.8,()=>play('dip'));},
 draw(A){const s=A.e('sail'),j=A.e('jesus'),n=A.e('andrew'),b=A.e('bird'),f=A.f,k=ss(0,4.6,f);const go=fr(A);
  A.sc('cl','cloud',900+Math.sin(A.t*.1)*30-k*30,120,.8,{hop:10,fx:['puff']});A.put('cloud',1290-k*40,210,.55);A.put('cloud',420,170,.9);A.put('far',-k*60,0,1);A.p.sk.x=1282-k*60;A.seek();
  const bob=Math.sin(A.t*1.1)*3+(n>=0?Math.sin(n*4.4)*4*A.hump(0,.3,2.2,2.8,n):0)+(go?Math.sin(f*3)*4*A.hump(0,.5,4,4.8,f):0);
  A.put('hull.b',1000,806+bob,.93);A.put('mast',1000,790+bob,.92);A.item('sail',{id:m(s,.3,2.1)||go?'sail2':0,dy:bob});
  A.put('my.boat',932,746+bob,.62);A.put('mt.boat',1056,744+bob,.62);A.sc('ph','ph.boat',996,768+bob,.68,{id2:'ph.boat2',hop:10,fx:['hey',360]});
  A.item('jesus',{id:m(j,.3,2.2)||m(f,.2,3)?'j.boat2':0,dy:bob});const row=(n>=.3&&n<2.4&&Math.sin((n-.3)*6)>-.2)||(go&&f<4.4&&Math.sin(f*4.2)>0),ar=row?-5:0;A.item('andrew',{id:row?'an.oar2':0,dy:bob,r:ar});
  A.put('hull',1000,806+bob,.93);if(A.on('andrew')&&A.since('andrew')>.25)A.put(row?'an.oar2o':'an.oaro',864,766+bob,.76,ar);
  let bx=0,by=0;if(b>=0){const z=ss(0,1,b/3)*Math.PI*2;bx=-Math.sin(z)*150;by=-(1-Math.cos(z))*80;}A.item('bird',{id:(b>.05&&b<2.95&&Math.sin(b*24)>-.3)?'bird.f':0,dx:bx,dy:by+bob});
  A.wave('wv1',-150,806,16);A.sc('sp','splash',1180,880,1.1,{hop:26,fx:['dip']});A.wave('wv2',-130,862,20);A.sc('sp2','splash',800,950,1,{hop:26,fx:['dip']});}},
// 2 好多人跑來
{bg:'bg.2',FT:4.6,sk:{img:'lamb',hap:'lamb.h',x:712,y:716,s:.55},
 st:{girl:S('gl.run',1236,900,.84,seq([.2,'hop'],[.8,'hop'],[1.4,'hop'])),boy:S('by.run',1070,936,.84,seq([.2,'hop'],[.8,'hop'],[1.8,'creak'])),mama:S('mm.stand',922,846,.62,seq([.3,'hey',470],[1.2,'laugh'])),grandpa:S('gf.walk',790,936,.68,seq([.3,'wood',300],[1,'wood',300],[1.7,'hey',250]),{T:2.8})},
 fgo:seq([0,'hop'],[.4,'hop'],[.8,'hop'],[1.2,'hop'],[1.6,'hop'],[2,'hop'],[2.6,'laugh']),
 draw(A){const g=A.e('girl'),b=A.e('boy'),w=A.e('mama'),o=A.e('grandpa'),f=A.f,run=m(f,0,3.6),st=(p,a,h)=>run?Math.abs(Math.sin(f*9+p))*h:0,dx=0;
  A.put('cloud',820+Math.sin(A.t*.1)*30,110,.8);A.put('cloud',1500,150,.9);A.sc('boat','boat.s',1130+Math.sin(A.t*.2)*8+ss(0,4.6,f)*26,470+Math.sin(A.t*1.1)*2,.95,{hop:8,fx:['water']});A.seek();fl(A,1290,700,.8);
  if(f>=0)A.put('runs',lerp(-20,668,ss(.1,3,f)),744-(m(f,.1,3)?Math.abs(Math.sin(f*10))*9:0),1);
  A.item('mama',{id:m(w,.9,2.3)||f>=0?'mm.happy':0,r:w>=0?Math.sin(w*5)*3*A.hump(0,.2,2,2.6,w):0,dy:-st(1,0,14)});
  A.item('grandpa',{id:m(o,1.4,2.6)||f>=2.6?'gf.wave':0,dx:m(o,.1,2.8)?18*A.hump(.1,.9,1.8,2.7,o):0,dy:-hopA(o,.1,1.3,2,10)-st(2,0,9)});
  A.item('boy',{id:m(b,1.5,2.5)?'by.look':(m(b,0,1.5)&&Math.sin(b*10)>0)||(run&&Math.sin(f*9)>0)||f>=3.6?'by.run2':0,dy:-hopA(b,.1,1.4,3,24)-st(0,0,26)});
  A.item('girl',{id:(m(g,.1,2.4)&&Math.sin(g*9)>0)||(run&&Math.sin(f*9+1)>0)||f>=3.6?'gl.run2':0,dy:-hopA(g,.1,1.9,3,34)-st(1.4,0,30)});
  if(run)for(const[x,i]of[[760,0],[1010,1],[1180,2]]){const k=(f*1.3+i*.33)%1;fade(A,(1-k)*.9,()=>A.put('dust',x-k*30,944-k*16,.5+k*.7));}}},
// 3 耶穌看見大家
{bg:'bg.3',FT:6,endAt:0,sk:{img:'lamb',hap:'lamb.h',x:1278,y:786,s:.6},
 st:{jesus:S('j.open',1000,846,.76,()=>play('hey',320),{T:2.8}),grandpa:S('gf.ache',772,900,.72,()=>play('hey',230)),uncle:S('un.lie',985,988,.76,()=>play('hey',210)),girl:S('gl.sit',1200,930,.9,seq([.4,'wood',620],[.8,'wood',620],[1.2,'wood',620]))},
 fgo:()=>{play('bell');later(1.4,()=>play('hop'));later(1.8,()=>play('laugh'));later(3,()=>play('hop'));later(3.4,()=>play('laugh'));},
 draw(A){const j=A.e('jesus'),o=A.e('grandpa'),u=A.e('uncle'),g=A.e('girl'),f=A.f;A.put('cloud',780+Math.sin(A.t*.1)*30,110,.8);A.put('cloud',1250,170,.6);
  A.sc('boat','boat.p',1185,572,.44,{hop:6,fx:['creak']});A.put('runs',664,664,.98);A.seek();A.put('rock',1290,806,.42);fl(A,1105,740,.75);
  A.item('jesus',{id:m(j,.2,1.5)?'j.heart':m(f,.3,4.4)?'j.heal':0});
  A.item('grandpa',{id:m(f,.9,1.7)?'gf.up2':f>=1.7?'gf.up':m(o,1.3,2.5)?'gf.sad':0,r:m(o,.1,1.3)?Math.sin(o*5)*2:0,dy:-hopA(f,1.7,3.1,2,28)});
  const sit=f>=3.2;A.item('girl',{id:(m(g,.3,1.5)||m(f,3.4,5.8))&&Math.sin((g>=0?g:f)*15)>0?'gl.clap':m(g,.3,1.7)||f>=3.4?'gl.clap2':0});
  A.item('uncle',{id:f>=3.2?'un.sit':m(f,2.3,3.2)?'un.sit1':m(u,.4,2.1)||m(f,1.2,2.3)?'un.lie2':0,dy:-hopA(f,3.2,4,1,16)});}},
// 4 天快黑了
{bg:'bg.4',FT:6,sk:{img:'lamb',hap:'lamb.h',x:712,y:772,s:.55},
 st:{sun:S('sun',826,318,.98,()=>play('dong'),{T:3}),mt:S('mt.point',782,924,.7,()=>play('hey',300)),jesus:S('j.stand',1018,902,.73,()=>play('hey',330)),philip:S('ph.count',1214,926,.68,seq([.3,'wood',480],[.8,'wood',520],[1.3,'wood',560],[2,'hey',240]))},
 fgo:()=>{play('blip');later(1.6,()=>play('pop'));later(2.4,()=>play('rattle'));later(3.4,()=>play('hey',220));},
 draw(A){const s=A.e('sun'),t=A.e('mt'),j=A.e('jesus'),p=A.e('philip'),f=A.f,sd=(s>=0?A.hump(0,1.2,1.7,3,s)*46:0)+ss(0,5,f)*44;
  A.put('cloud.p',1180+Math.sin(A.t*.1)*30,130,.8);A.clip(c=>c.rect(0,0,2000,462),()=>{if(A.on('sun'))A.put('sglow',826,318+sd,.98+.03*Math.sin(A.t*1.6));A.item('sun',{dy:sd});A.put('hill4',0,0,1);});A.sc('town','town.e',1106,452,.64,{hop:8,fx:['bell']});A.put('row1',300,566,1);A.put('row2',290,628,1);
  A.sc('tree','olive.e',700,640,.8,{swing:4,hop:0,fx:['puff']});A.seek();A.put('rock.e',712,812,.5);
  A.item('mt',{id:m(t,.3,1)||m(t,1.4,2.1)?'mt.point2':0});A.item('jesus',{id:m(j,.3,1.2)?'j.talk':m(j,1.2,2.3)||m(f,.1,1.4)?'j.talk2':0});
  A.item('philip',{id:m(f,2.4,6.4)||f>=6?'ph.shrug':m(p,.3,2)?(Math.floor(p*2.2)%2?'ph.count2':0):m(p,2,2.5)?'ph.shrug':0});
  const k=A.hump(.2,.7,5.4,5.9,f);if(k>0&&!thumb){A.c.save();A.c.globalAlpha*=clamp(k*1.4);A.put('think',1196,384+Math.sin(A.t*2)*3,.6+.5*k);A.c.restore();
   if(f<2)A.put('loaf',1196,382,.95*ss(.5,.9,f)*(1+(f>1.5?Math.sin((f-1.5)*30)*.05:0)));else if(f<5.6)for(let i=0;i<7;i++){const z=ss(2,2.6,f);A.put('crumb',1196+Math.cos(i*2.4)*(12+i*8)*z,366+Math.sin(i*2.4)*(8+i*3.4)*z,.95,i*40);}}}},
// 5 五個餅兩條魚
{bg:'bg.5',FT:7,endAt:5,say:'數數看：一、二、三、四、五個餅，一、二，兩條魚。',sk:{img:'lamb',hap:'lamb.h',x:1262,y:830,s:.8},
 st:{three:S('three',884,906,.98,snd(3,.4,.55),{T:2.4}),two:S('two',1116,902,.98,snd(2,.4,.55,560),{T:2}),fish:S('fishes',1004,954,.98,snd(2,.4,.55,700),{T:2.2}),andrew:S('an.point',806,800,.8,()=>play('hey',260))},
 fgo:()=>{snd(5,.2,.6)();later(3.4,()=>play('note',700));later(4,()=>play('note',760));later(5,()=>play('hey',220));},
 draw(A){const a=A.e('three'),b=A.e('two'),c=A.e('fish'),n=A.e('andrew'),f=A.f;A.put('cloud.p',1180+Math.sin(A.t*.1)*30,130,.8);A.put('cloud.p',760,210,.6);A.put('row1',310,440,1);A.put('row2',290,500,1);A.seek();
  A.sc('boy','by.show',1070,852,1.02,{id2:'by.show2',hop:14,fx:['laugh']});A.item('andrew',{id:f>=5?'an.hmm':m(n,.5,1.5)?'an.wave':0});
  A.put('tray.b',1000,946,1.02);
  const one=(id,e,t0,n,cnt,img,P,k)=>{const q=A.q(id),act=m(e,.4,.4+cnt*.55),fi=m(f,t0,t0+cnt*.6+.05);if(A.on(id)&&(act||fi)&&!thumb)count(A,img,P,q.x,q.y,q.s,act?e:f,act?.4:t0,act?.55:.6,n,k);else A.item(id);};
  one('three',a,.2,0,3,'loaf',[[-46,0],[2,-34],[50,0]],{});one('two',b,2,3,2,'loaf',[[-46,-10],[44,0]],{});A.put('tray.f',1000,946,1.02);one('fish',c,3.4,0,2,'fish1',[[-14,-32,-7],[16,4,5]],{up:86});
  fl(A,722,960,1);fl(A,1296,960,.9);}},
// 6 坐在草地上
{bg:'bg.6',FT:6.4,endAt:3.4,sk:{img:'lamb',hap:'lamb.h',x:1236,y:398,s:.5},
 st:{fam:S('fam',880,768,.62,()=>play('laugh')),mama:S('mm.sit',1176,752,.74,seq([.2,'hey',470],[1,'laugh'])),grandpa:S('gf.sit',778,990,.74,()=>play('hey',240)),girl:S('gl.sit',1214,990,.94,seq([.4,'wood',620],[.8,'wood',620],[1.4,'hop']))},
 fgo:()=>{play('hey',330);[.5,1.2,1.9,2.6].forEach((t,i)=>later(t,()=>play('hop')));later(3.4,()=>play('laugh'));},
 draw(A){const a=A.e('fam'),w=A.e('mama'),o=A.e('grandpa'),g=A.e('girl'),f=A.f;A.put('cloud.p',860+Math.sin(A.t*.1)*30,110,.7);A.sc('tree','olive.e',1290,392,.72,{swing:4,hop:0,fx:['puff']});A.seek();
  A.put('mt.stand',868,372,.42);A.put('my.stand',930,360,.42);A.put('ph.stand',1106,366,.42);A.put('an.stand',1168,376,.42);A.sc('jesus',m(f,.1,2.6)?'j.call':'j.open',1016,384,.48,{hop:8,id2:'j.call',fx:['hey',330]});
  if(f>=0)for(const[i,y,t]of[[1,462,.5],[2,532,1.2],[3,612,1.9],[4,704,2.6]]){const k=ss(t,t+.5,f);fade(A,k,()=>A.put('row'+i,300+(i%2)*18,y-Math.sin(k*Math.PI)*26-hopA(f,3.4+i*.28,3.9+i*.28,1,18),1));}
  A.item('fam',{id:m(a,.3,2.3)||f>=2.6?'fam2':0,r:a>=0?Math.sin(a*5)*3*A.hump(0,.3,2,2.6,a):0});A.item('mama',{id:m(w,.7,2.3)||f>=2.8?'mm.sit2':0,r:w>=0?Math.sin(w*5)*3*A.hump(0,.2,2,2.6,w):0});
  fl(A,1000,850,.85);A.put('cane.l',950,990,.62);
  A.item('grandpa',{id:m(o,.3,2.2)||m(f,3,6)?(Math.sin((o>=0?o:f)*12)>0?'gf.sitw':'gf.sitw2'):0});A.item('girl',{id:m(g,.3,1.3)||m(f,3,6)?(Math.sin((g>=0?g:f)*15)>0?'gl.clap':'gl.clap2'):f>=6?'gl.clap2':0,dy:-hopA(g,1.4,2,1,26)});}},
// 7 謝謝神
{bg:'bg.7',FT:9.6,endAt:3.6,sk:{img:'lamb',hap:'lamb.h',x:732,y:988,s:.62},
 st:{jesus:S('j.bread',1000,872,.94,()=>play('bell'),{T:3}),fish:S('fishes',1072,846,.58,seq([.2,'dip'],[.8,'dip']),{ts:1.7,T:2}),andrew:S('an.be',784,906,.74,seq([.3,'creak'],[1.2,'wood',300])),philip:S('ph.be',1220,910,.7,seq([.3,'creak'],[1.4,'hey',330]))},
 fgo:()=>{play('bell');later(1,()=>play('dong'));later(2.6,()=>play('wood',380));for(let i=0;i<8;i++)later(4.2+i*.6,()=>play('hop'));later(9,()=>play('laugh'));},
 draw(A){const j=A.e('jesus'),i=A.e('fish'),n=A.e('andrew'),p=A.e('philip'),f=A.f,up=m(j,.4,2.2)||m(f,0,2.6);
  A.put('cloud.p',780+Math.sin(A.t*.1)*30,130,.7);A.put('cloud.p',1260,90,.6);const ra=(j>=0?A.hump(.4,1,1.8,2.6,j)*.7:0)+(f>=0?A.hump(0,.8,2.4,3.4,f):0);if(ra>0)for(const r of[-16,0,16])fade(A,ra*(.8+.2*Math.sin(A.t*2+r)),()=>A.put('ray',1000+r*4,-60,1,-r));
  A.sc('tree','olive.e',706,660,.85,{swing:4,hop:0,fx:['puff']});A.seek();
  const cnt=f<3.8?-1:(f-3.8)/.6,fill=s=>{if(f<0)return'e';const c=Math.floor((cnt-1-s)/2)+1;return c>=3?'f':c>=1?'h':'e';};
  A.item('jesus',{id:up?'j.pray0':m(f,2.6,3.6)?'j.brk':f>=3.6?'j.give':0,dy:up?-3:0});
  A.item('andrew',{id:f>=0?'an.b'+(m(f,0,2.6)?'l':fill(0)):m(n,.4,1.8)?'an.bl':0,r:m(n,.3,1.9)?Math.sin(n*7)*5*A.hump(.3,.6,1.5,1.9,n):0});A.item('philip',{id:f>=0?'ph.b'+(m(f,0,2.6)?'l':fill(1)):m(p,.3,1.5)?'ph.bl':0});
  A.put('stone',1000,928,.84);const L=[[916,824],[972,820],[892,846],[950,848],[1006,842]];for(let k=0;k<(A.on('jesus')?4:5);k++)A.put('loaf',...L[k],.56);
  {const a=i>=0?Math.sin(i*16)*6*A.hump(0,.2,1.6,2,i):0;A.item('fish',{r:a});}
  // 一塊一塊放進籃子
  if(f>=3.8&&!thumb)for(let k=0;k<8;k++){const z=(f-3.8-k*.6)/.75;if(z<=0||z>=1)continue;const l=k%2===0,x0=l?874:1126,x1=l?784:1220,y1=l?706:652;A.put(k%3===2?'chunk':'half',lerp(x0,x1,z),lerp(572,y1,z)-Math.sin(z*Math.PI)*90,.8,(l?-1:1)*z*160);}
  fl(A,1290,976,.95);}},
// 8 分給大家
{bg:'bg.8',FT:5.4,sk:{img:'lamb',hap:'lamb.h',x:1262,y:984,s:.62},
 st:{half:S('half',862,694,.84,seq([.6,'yum'],[2.1,'blip']),{ts:2.7,T:3.4}),loaf:S('loaf',1288,694,.8,seq([.6,'yum'],[2.1,'blip']),{ts:1.7,T:3.4}),fish:S('fish1',958,908,.8,seq([.6,'yum'],[2.1,'blip']),{ts:1.3,T:3.4}),chunk:S('chunk',1196,898,.84,seq([.6,'yum'],[2.1,'blip']),{ts:2.1,T:3.4}),my:S('my.bf',1000,734,.76,()=>play('hey',360))},
 fgo:()=>{play('laugh');later(1,()=>play('yum'));later(1.4,()=>play('yum'));later(3.4,()=>play('laugh'));},
 draw(A){const y=A.e('my'),f=A.f,b=f>=.6?'rowb':'row';A.put('cloud.p',1160+Math.sin(A.t*.1)*30,110,.8);A.put('cloud.p',770,190,.6);
  const jp=i=>-hopA(f,.6+i*.3,1.4+i*.3,1,18);A.put(b+'1',310,470+jp(0),1);A.sc('crowd',b+'2',292,540+jp(1),1,{hop:10,fx:['laugh']});A.put(b+'3',306,622+jp(2),1);
  A.item('my',{id:m(y,.3,2.2)||f>=0?'my.bg':0,dy:m(y,.3,2.2)?Math.abs(Math.sin(y*4))*8:0,r:m(y,.3,2.2)?Math.sin(y*4)*3:0});fl(A,706,880,.85);
  A.put(EAT(A,'half','gf'),768,786,.8);A.put(EAT(A,'loaf','mm'),1206,786,.78);if(!eaten(A,'half'))A.item('half');if(!eaten(A,'loaf'))A.item('loaf');
  A.seek();A.put(EAT(A,'fish','gl'),888,992,1);A.put(EAT(A,'chunk','by'),1120,992,.96);if(!eaten(A,'fish'))A.item('fish');if(!eaten(A,'chunk'))A.item('chunk');}},
// 9 十二個籃子
{bg:'bg.9',FT:7.4,endAt:0,sk:{img:'lamb',hap:'lamb.h',x:708,y:716,s:.62},
 st:{b4:S('b4',822,858,.74,snd(4,.3,.45),{T:2.4}),b3:S('b3',1180,858,.74,snd(3,.3,.45,560),{T:2.2}),b5:S('b5',1000,992,.8,snd(5,.3,.45),{T:2.9}),jesus:S('j.open',1000,808,.76,()=>play('hey',330))},
 fgo:()=>{snd(12,.3,.5,400)();later(6.4,()=>play('laugh'));},
 draw(A){const j=A.e('jesus'),f=A.f;A.put('cloud.p',830+Math.sin(A.t*.1)*30,120,.7);A.put('row1',310,452,1);A.put('row2',292,520,1);A.seek();
  const jo=f>=6.2,jy=-hopA(f,6.2,7.2,2,20);A.sc('an',jo?'an.joy':'an.stand',800,712+jy,.6,{id2:'an.joy',hop:14,fx:['hey',260]});A.sc('ph',jo?'ph.joy':'ph.stand',1204,716+jy,.56,{id2:'ph.joy',hop:14,fx:['hey',360]});
  A.item('jesus',{id:m(j,.3,2.2)?'j.point':f>=6.2?'j.joy':0});
  // 掉在草地上的碎餅：貼好一組籃子，那邊的就撿起來了
  const cr=(id,P)=>{const k=A.on(id)?1-ss(.1,.7,A.since(id)):1;if(k>0)P.forEach(([x,y,i,r])=>A.put(i,x,y-(1-k)*60,k*.62,r));};cr('b4',[[738,884,'chunk',8],[908,880,'crumb',0]]);cr('b3',[[1262,886,'half',-12],[1094,884,'crumb',20]]);cr('b5',[[1010,890,'chunk',-10],[850,990,'half',14],[1160,986,'crumb',0]]);
  const grp=(id,P,t0,n)=>{const q=A.q(id),e=A.e(id),act=m(e,.3,.3+P.length*.45),fi=m(f,t0,t0+P.length*.5+.05);if(A.on(id)&&(act||fi)&&!thumb)count(A,'bigb',P,q.x,q.y,q.s,act?e:f,act?.3:t0,act?.45:.5,act?0:n,{up:150,h:30,sz:42});else A.item(id);};
  grp('b4',B4,.3,0);grp('b3',B3,2.3,4);grp('b5',B5,3.8,7);}},
// 10 天黑了
{bg:'bg.10',dark:true,FT:6.4,sk:{img:'lamb',hap:'lamb.h',x:1268,y:616,s:.6},
 st:{boat:S('boat.n',842,628,.48,seq([.2,'dip'],[1.2,'dip'])),boy:S('by.home',958,962,.8,()=>play('hey',520)),jesus:S('j.pray2',1160,606,.72,()=>play('bell'),{T:3.2}),moon:S('moon',832,180,.95,()=>play('dong'),{T:3})},
 fgo:()=>{play('dong');[.6,1.1,1.6,2.1,2.6].forEach((t,i)=>later(t,()=>play('note',[784,880,988,1047,1175][i])));later(1.2,()=>play('dip'));later(4,()=>play('dong'));},
 draw(A){const b=A.e('boat'),k=A.e('boy'),j=A.e('jesus'),o=A.e('moon'),f=A.f;const g=1+.05*Math.sin(A.t*1.3)+(o>=0?A.hump(0,.8,1.8,3,o)*.3:0)+(f>=0?A.hump(0,1,5,6.4,f)*.14:0);
  if(A.on('moon')){A.put('glow',832,180,.95*g);fade(A,.8,()=>A.put('refl',800,482,1+.06*Math.sin(A.t*1.6)));}A.item('moon');
  const ST=[[960,96],[1080,170],[1230,80],[1290,210],[1010,266]];ST.forEach(([x,y],i)=>{const z=f>=0?ss(.5+i*.5,.9+i*.5,f):0,w=1+.12*Math.sin(A.t*2+i*2);if(i===1)A.sc('star','star',x,y,(.8+.4*z)*w,{hop:12,fx:['note',988]});else A.put('star',x,y,(.42+.7*z)*w);});
  const dr=f>=0?ss(.4,6,f):0,bd=b>=0?A.hump(0,1,1.7,2.6,b)*-16:0;A.item('boat',{dx:bd-dr*26,dy:Math.sin(A.t*1.1)*3-dr*26,k:1-dr*.14,r:Math.sin(A.t*.9)*1.4});
  A.put('mount',1190,598,.84);A.put('olive.n',1330,650,.7);A.seek();
  A.item('jesus',{id:m(j,1.7,3.1)||m(f,.4,99)?'j.pray':0});
  A.put('lglow',724,930,1+.05*Math.sin(A.t*3));A.sc('lamp','lamp',724,930,1,{hop:0,swing:3,fx:['note',740]});
  A.item('boy',{id:m(k,.4,2.2)?(Math.sin(k*11)>0?'by.bye':'by.bye2'):m(f,1,4)?(Math.sin(f*8)>0?'by.bye':'by.bye2'):0});}}
]});}

START();
