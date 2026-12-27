// 《烏鴉喝水》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1?'note.b':'note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.6,k*90));}};
const puffs=(A,x,y,t,a,b,id='dust')=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(id,x+(i-1)*40+k*12,y-k*60,.6+k*.7));}};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const caw=(t=0)=>{lst([t],'hey',520);lst([t+.2],'hey',430);},plunk=t=>{lst([t],'dip');lst([t+.08],'note',880);};
const spin=(r,h)=>({dx:-Math.sin(r*D2)*h,dy:(Math.cos(r*D2)-1)*h});
const M={img:'snail',hap:'snail.h'};
// 玻璃水瓶：後面、水、裡面的東西、前面的反光。lev 是水位（瓶高的幾成）
const pitPath=(c,x,y,s)=>{const P=(a,b)=>[x+a*s,y+b*s],B=(...v)=>c.bezierCurveTo(...P(v[0],v[1]),...P(v[2],v[3]),...P(v[4],v[5]));c.moveTo(...P(-66,0));B(-100,-14,-108,-66,-96,-102);B(-84,-138,-52,-148,-48,-178);B(-46,-200,-56,-218,-66,-230);c.lineTo(...P(66,-230));B(56,-218,46,-200,48,-178);B(52,-148,84,-138,96,-102);B(108,-66,100,-14,66,0);c.closePath();};
const glass=(A,x,y,s,lev,inside,wob=0)=>{A.put('pit.back',x,y,s);A.put('pit.rimback',x,y,s);A.clip(c=>pitPath(c,x,y,s),()=>{A.put('water',x+Math.sin(A.t*1.4)*8+wob,y-230*s*lev+Math.sin(A.t*2)*1.5,s);});inside&&inside();A.put('pit.front',x,y,s);};
// 嘴伸進瓶口：只有瓶口附近的玻璃蓋在嘴上，身體還是在瓶子前面
const lips=(A,x,y,s,r)=>A.clip(c=>c.rect(x-110*s,y-262*s,220*s,120*s),()=>{A.c.save();A.c.globalAlpha*=.34;A.clip(c=>pitPath(c,x,y,s),()=>A.put('pit.back',x,y,s));A.c.restore();A.put('pit.front',x,y,s,r);});
// 瓶裡六顆石頭休息的位置（相對瓶底中心）
const REST={round:[-44,0],flat:[10,4],tri:[50,-2],heart:[-24,-34],stripe:[30,-36],hole:[2,-66]},PIMG={round:'p.round',flat:'p.flat',tri:'p.tri',heart:'p.heart',stripe:'p.stripe',hole:'p.hole'},PS=1.25;
const inside=(A,ids,x,y,s)=>ids.forEach(k=>A.put(PIMG[k],x+REST[k][0]*s,y+REST[k][1]*s,PS*s/1.35));
// 丟石頭的貼紙：第一次從瓶口掉進去，之後再點是在瓶底跳一下
const drop=(A,id,x,y,s,turn)=>{const q=A.q(id),e=A.e(id);if(!q.on){q.landed=false;A.item(id);return;}const rx=x+REST[id][0]*s,ry=y+REST[id][1]*s,k1=PS*s/1.35/q.s;
 let u=1,v=1;if(!q.landed){if(e>=0){u=ss(.15,.7,e);v=clamp((e-.7)/.55);v*=v;if(e>1.3)q.landed=true;}else if(A.since(id)<.4){u=0;v=0;}else q.landed=true;}
 const mx=x+(id==='round'||id==='heart'?-16:id==='tri'||id==='hole'?18:0)*s,my=y-270*s,px=lerp(lerp(q.x,mx,u),rx,v),py=lerp(lerp(q.y,my,u)-Math.sin(u*Math.PI)*50,ry,v);
 const r=q.landed?wig(e,.2,1.4,10,9):turn*ss(.15,1.25,e<0?0:e),o=spin(r,29*q.s*lerp(1,k1,u));
 A.item(id,{dx:px-q.x+o.dx,dy:py-q.y+o.dy-(q.landed&&e>=0?hopA(e,.2,1.4,2,30*s):0),k:lerp(1,k1,u),r});};
const afterRest=(id,x,y,s)=>()=>({x:x+REST[id][0]*s,y:y+REST[id][1]*s,s:PS*s/1.35});
const splash=(A,x,y,e,s,lev)=>{if(e<0)return;const sy=y-230*s*lev;if(m(e,.95,1.6))fade(A,hump(.95,1.05,1.3,1.6,e),()=>{A.put('splash',x,sy-10-(e-.95)*50,s*.8);A.put('ring',x,sy,s*(.5+(e-.95)));});};
const landed=(A,ids)=>ids.filter(id=>A.on(id)&&(A.q(id).landed||A.e(id)>.95||(A.e(id)<0&&A.since(id)>.4))).length;
BOOK({side:'#e6dcc4',tray:'#8fb4c9',pages:[
// 1 好熱的一天
{bg:'bg.1',FT:5.2,sk:{...M,x:742,y:996,s:.9},
 st:{crow:{img:'c.stand',x:862,y:650,s:.92,T:2.6,go:()=>{caw(.3);lst([1.2,1.7],'puff');}},
  sun:{img:'sun',x:1250,y:232,s:.95,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  flower:{img:'sf',x:1052,y:978,s:1.1,T:2.6,go:()=>{lst([.3],'creak');lst([1.9],'hop');}},
  lizard:{img:'z.a',x:1232,y:912,s:.92,T:2.4,go:()=>{lst([.3,.55,.8,1.05,1.3,1.55],'wood',500);}}},
 fgo:()=>{lst([.3,.6,.9],'bell');caw(1.2);lst([2,2.6],'puff');lst([4.6],'win');},
 draw(A){const c=A.e('crow'),s=A.e('sun'),w=A.e('flower'),z=A.e('lizard'),f=A.f;
  A.sc('c1','cl',792,300,.46,{id2:'cl.b',hop:20,fx:['puff']});A.sc('ml','blades',1190,531,.6,{swing:40,fx:['creak']});A.seek();
  const hot=f>0?hump(.2,1,4.2,5,f):0;
  if(A.on('sun')){const k=m(s,.2,2.2)?ss(.2,2.2,s):0;fade(A,Math.max(k>0?hump(.2,.5,1.8,2.2,s):0,hot),()=>A.put('sunb',1250,232,.95*(1.08+.1*Math.sin(Math.max(s,f)*5)),(k*120)||f*30));}
  puffs(A,1250,160,s,.5,2.2,'steam');
  A.item('crow',{id:m(c,.2,2.3)?alt(c,3,'c.pant','c.fan'):m(f,.4,4.4)?alt(f,3,'c.pant','c.fan'):0});
  A.item('sun',{k:1+.1*arc(.3,1.3,s)+hot*.1});
  A.item('flower',{id:m(w,.5,1.8)||m(f,1,4.2)?'sf.droop':0,r:wig(w,.2,.6,4,14)});
  A.item('lizard',{id:m(z,.2,2)?alt(z,4,'z.b','z.c'):m(f,.4,4)?alt(f,4,'z.b','z.c'):0,dy:-hopA(z,.2,2,6,10)});
  if(A.on('lizard'))puffs(A,1232,800,z,.4,2,'steam');
  word(A,'好熱呀！',1010,320,hump(1.2,1.5,3.6,4.2,f),56);}},
// 2 飛去找水
{bg:'bg.2',FT:5.4,sk:{...M,x:1228,y:998,s:.8},
 st:{crow:{img:'c.flyM',x:935,y:585,s:1.05,T:2.6,go:()=>{lst([.3,.65,1,1.35,1.7],'puff');caw(.2);}},
  cloud:{img:'cl',x:768,y:250,s:.95,T:2.4,go:()=>{lst([.4,1.2],'puff');lst([1.3],'blip');}},
  scarecrow:{img:'scare',x:1062,y:982,s:1.05,T:2.4,go:()=>{lst([.3,.8,1.3],'wood',300);}},
  sparrow:{img:'s.sit',x:1262,y:830,s:1,T:2.2,go:()=>{lst([.3,.6,1.1],'tweet');}}},
 fgo:()=>{lst([.3,.7,1.1,1.5,1.9,2.3,2.7,3.1,3.5],'puff');caw(.6);caw(3);lst([2],'tweet');lst([4.8],'win');},
 draw(A){const c=A.e('crow'),d=A.e('cloud'),w=A.e('scarecrow'),p=A.e('sparrow'),f=A.f;
  A.sc('ml','blades',1236,541,.72,{swing:40,fx:['creak']});A.sc('bd','bird',1215,400,.7,{id2:'bird.b',hop:34,fx:['tweet']});A.seek();
  const flyF=m(f,.2,4.6),loop=flyF?ss(.2,4.6,f)*Math.PI*2:0;
  A.item('cloud',{id:m(d,.3,1.9)?'cl.b':0,k:1+.14*arc(.3,1,d)+.14*arc(1.1,1.9,d)});
  A.item('scarecrow',{id:m(w,.2,2)?alt(w,3,'scare.l','scare.r'):m(f,.4,4.2)?alt(f,2,'scare.l','scare.r'):0});
  A.item('crow',{id:m(c,.2,2.2)?alt(c,6,'c.flyU','c.flyD'):flyF?alt(f,6,'c.flyU','c.flyD'):0,dy:-(m(c,.2,2.3)?Math.sin((c-.2)/2.1*Math.PI)*110:0)-Math.sin(loop/2)*120,dx:Math.sin(loop)*150});
  A.item('sparrow',{id:m(p,.2,1.8)?alt(p,5,'s.chirp','s.flap'):m(f,1.8,4)?alt(f,4,'s.chirp','s.sit'):0,dy:-hopA(p,.3,1.6,2,30)});
  if(A.on('sparrow'))notes(A,1262,700,p,.3,2.2);
  word(A,'水呢？水在哪裡？',1000,150,hump(1,1.3,4,4.8,f),52,...blue);}},
// 3 水窪乾了
{bg:'bg.3',FT:5,sk:{...M,x:800,y:1003,s:.85},
 st:{crow:{img:'c.stand',x:905,y:930,s:1,T:2.6,go:()=>{lst([.4],'blip');caw(1.5);}},
  frog:{img:'f.sit',x:1232,y:866,s:.84,T:2.4,go:()=>{lst([.3],'quack');lst([1.2],'hop');}},
  lily:{img:'pad',x:1068,y:986,s:.95,T:2.4,go:()=>{lst([.3],'creak');lst([1.5],'puff');}},
  reeds:{img:'rd',x:724,y:930,s:1.1,T:2.4,go:()=>{lst([.3,.8,1.3],'blow');}}},
 fgo:()=>{lst([.3],'blow');caw(1.2);lst([2.4],'quack');lst([4.4],'win');},
 draw(A){const c=A.e('crow'),g=A.e('frog'),l=A.e('lily'),r=A.e('reeds'),f=A.f;
  A.sc('df','dfly',760,500+Math.sin(A.t*2.3)*10,.8,{id2:'dfly2',hop:50,fx:['note']});A.sc('wb','bird',1288,420,.62,{id2:'bird.b',hop:30,fx:['tweet']});A.seek();
  A.item('reeds',{id:m(r,.2,2)?alt(r,2.4,'rd.l','rd.r'):m(f,.3,3.6)?alt(f,1.6,'rd.l','rd.r'):0});
  A.item('lily',{id:m(l,.3,1.6)?'pad.c':0,dy:-hopA(l,.3,1.6,1,16)});puffs(A,1068,970,l,.3,1.8);
  A.item('crow',{id:m(c,.2,.9)?'c.down':m(c,.9,2.2)?'c.turn':m(f,.3,1.4)?'c.down':m(f,1.4,4)?'c.sad':0,r:wig(c,1,2.1,5,11)+wig(f,2,3.6,4,9)});
  A.item('frog',{id:m(g,.2,1.1)?alt(g,5,'f.croak','f.sit'):m(g,1.1,2)?'f.jump':m(f,2.2,3.6)?alt(f,4,'f.croak','f.sit'):0,dy:-hopA(g,1.1,2,1,90),sy:1+.08*arc(.2,.6,g)});
  puffs(A,1000,900,f,.3,2.4);
  word(A,'唉，沒有水。',1000,600,hump(1.5,1.8,3.8,4.4,f),52,...blue);}},
// 4 空空的水盆
{bg:'bg.4',FT:5.4,sk:{...M,x:1312,y:794,s:.72},
 st:{crow:{img:'c.stand',x:915,y:704,s:.86,T:2.6,go:()=>{lst([.3],'creak');caw(1.6);}},
  lamb:{img:'l.stand',x:1196,y:984,s:.95,T:2.4,go:()=>{lst([.3,.55],'hey',330);lst([1.1,1.6],'hop');}},
  trough:{img:'trough',x:980,y:978,s:1,T:2.2,go:()=>{lst([.3],'dong');lst([.9],'clank');}},
  pump:{img:'pump.up',x:752,y:978,s:1.08,T:2.6,go:()=>{lst([.3,.9],'creak');lst([1.95],'dip');}}},
 fgo:()=>{lst([.4,1.1],'creak');lst([2.1],'dip');caw(2.9);lst([4.6],'win');},
 draw(A){const c=A.e('crow'),l=A.e('lamb'),t=A.e('trough'),p=A.e('pump'),f=A.f;
  A.sc('ow','owl',1232,298,.56,{id2:'owl.b',hop:14,fx:['owl']});A.sc('bf','bf',1352,790+Math.sin(A.t*2)*6,.55,{id2:'bf2',hop:50,fx:['note']});A.seek();
  A.item('crow',{id:m(c,.3,1.9)?(c<.6||c>1.6?'c.down':'c.pick'):m(f,2.4,4.4)?'c.sad':m(f,.3,2.4)?'c.down':0});
  A.item('trough',{r:wig(t,.2,1.8,7,14),dy:-hopA(t,.3,1.2,2,18)});puffs(A,980,920,t,.3,1.8);
  A.item('lamb',{id:m(l,.2,1)?'l.baa':m(l,1,2)?'l.jump':m(f,2.6,4)?'l.baa':0,dy:-hopA(l,1,2,2,26)});
  const dn=(e)=>m(e,.3,.7)||m(e,.9,1.3);
  A.item('pump',{id:dn(p)||m(f,.4,.9)||m(f,1.1,1.6)?'pump.dn':0});
  // 只滴出一滴
  const dr=(e,a)=>{if(!m(e,a,a+1))return;const k=clamp((e-a)/.55);if(k<1)A.put('drop',826,884+k*k*86,1.5);else fade(A,1-ss(.55,1,e-a),()=>{A.put('splash',826,968,.7);});};
  if(A.on('pump')){dr(p,1.35);dr(f,1.7);}
  word(A,'只有一滴！',990,430,hump(2.4,2.7,4.4,5,f),54);}},
// 5 亮晶晶的瓶子
{bg:'bg.5',FT:5,sk:{...M,x:764,y:998,s:.85},
 st:{pitcher:{img:'pit',x:1030,y:830,s:1.12,T:2.2,go:()=>{lst([.3,.6,.9],'bell');lst([1],'water');}},
  crow:{img:'c.stand',x:816,y:830,s:.95,T:2.4,go:()=>{caw(.3);lst([.5,1.3],'hop');}},
  basket:{img:'basket',x:1262,y:832,s:.74,ts:1.15,T:2.4,go:()=>{lst([.3],'pop');lst([1.8],'wood',200);}},
  butterfly:{img:'bf',x:712,y:560,s:.92,ts:1.1,T:2.6,go:()=>{lst([.3,.9,1.5],'note',990);}}},
 fgo:()=>{lst([.3,.9,1.5],'hop');caw(.5);caw(2);lst([1,2.2],'bell');lst([4.4],'win');},
 draw(A){const p=A.e('pitcher'),c=A.e('crow'),b=A.e('basket'),u=A.e('butterfly'),f=A.f;
  A.sc('rs','rose',704,388,1.15,{id2:'rose.b',hop:12,fx:['bell']});A.sc('wb','bird',1276,500,.66,{id2:'bird.b',hop:30,fx:['tweet']});A.seek();
  A.item('pitcher',{r:wig(p,.3,1.6,2.4,10)});if(A.on('pitcher')){sparks(A,1030,690,p,.2,2,110);sparks(A,1030,690,f,.6,4,140);}
  A.item('crow',{id:m(c,.2,1.2)?'c.wow':m(c,1.2,2.1)?'c.cheer':m(f,.3,4)?alt(f,3,'c.happy','c.cheer'):0,dy:-hopA(c,.3,1.8,2,50)-hopA(f,.3,3.9,5,60)});
  A.item('basket',{id:m(b,.3,1.8)?'basket.o':0,dy:-hopA(b,.3,.8,1,22)});puffs(A,1262,740,b,.5,2,'steam');
  const k=m(u,.2,2.4)?(u-.2)/2.2*Math.PI*2:m(f,.3,4)?(f-.3)/3.7*Math.PI*4:0;
  A.item('butterfly',{id:k&&Math.floor(Math.max(u,f)*8)%2?'bf2':0,dx:Math.sin(k)*90,dy:-(1-Math.cos(k))*55});
  word(A,'找到水了！',1000,330,hump(1.2,1.5,3.8,4.4,f),56,...gold);}},
// 6 喝不到
{bg:'bg.6',FT:5,sk:{...M,x:742,y:998,s:.85},
 st:{pitcher:{img:'pit',x:1048,y:866,s:1.2,T:2.2,go:()=>{lst([.3,.8],'water');}},
  crow:{img:'c.peek',x:892,y:866,s:1.2,T:2.6,go:()=>{lst([.4,1.4],'creak');caw(2);}},
  squirrel:{img:'q.sit',x:1252,y:866,s:.86,T:2.4,go:()=>{lst([.4],'squeak');lst([1.3],'blip');}},
  vase:{img:'vase',x:710,y:868,s:.95,T:2,go:()=>{lst([.3,.6,.9],'blip');}}},
 fgo:()=>{lst([.3,1.2],'creak');caw(2.4);lst([3],'squeak');lst([4.4],'win');},
 draw(A){const p=A.e('pitcher'),c=A.e('crow'),q=A.e('squirrel'),v=A.e('vase'),f=A.f;
  A.sc('wb','bird',1190,478,.66,{id2:'bird.b',hop:26,fx:['tweet']});A.sc('rs','rose',664,330,1.1,{id2:'rose.b',hop:14,fx:['bell']});A.seek();
  const tilt=wig(p,.3,1.8,3,8);A.item('pitcher',{r:tilt});
  A.item('crow',{id:m(c,.4,1)||m(c,1.4,2)||m(f,.3,.9)||m(f,1.2,1.9)?'c.peek2':0,dy:-hopA(f,2,2.6,1,20)});
  if(A.on('pitcher')&&A.on('crow')){lips(A,1048,866,1.2,tilt);}
  A.item('vase',{id:m(v,.2,1.6)?alt(v,3,'vase.n','vase'):m(f,.3,3)?alt(f,2,'vase.n','vase'):0});
  A.item('squirrel',{id:m(q,.3,1.9)||m(f,2.6,4.2)?'q.tilt':0,r:wig(q,1,2,3,9)});
  word(A,'嗯……碰不到！',960,300,hump(1.9,2.2,4,4.6,f),54,...blue);
  if(A.on('crow'))word(A,'？',1150,520,Math.max(hump(2,2.2,2.3,2.6,c),hump(2,2.3,4,4.5,f)),60,...gold);}},
// 7 推也推不動
{bg:'bg.7',FT:5.2,sk:{...M,x:700,y:998,s:.85},
 st:{crow:{img:'c.push',x:820,y:880,s:1.05,T:2.4,go:()=>{lst([.3,1.2],'heave');lst([1.9],'puff');}},
  pitcher:{img:'pit',x:1092,y:880,s:1.12,T:2.2,go:()=>{lst([.3],'creak');lst([.7],'water');}},
  squirrel:{img:'q.sit',x:1254,y:992,s:.84,T:2.4,go:()=>{lst([.3,.7],'squeak');}},
  bee:{img:'bee',x:1150,y:470,s:.9,ts:1.15,T:2.6,go:()=>{lst([.3,.6,.9,1.2,1.5],'blip');}}},
 fgo:()=>{lst([.3,1.1,1.9],'heave');lst([2.7],'puff');lst([3],'squeak');lst([4.6],'win');},
 draw(A){const c=A.e('crow'),p=A.e('pitcher'),q=A.e('squirrel'),b=A.e('bee'),f=A.f;
  A.sc('g1','grape',742,200,1.1,{swing:30,fx:['pop']});A.sc('g2','grape',1262,206,1,{swing:30,fx:['pop']});A.sc('rs','rose',1262,712,.9,{id2:'rose.b',hop:12,fx:['bell']});A.seek();
  const push=m(c,.2,2)?c:m(f,.3,2.7)?f:-1,on=push>=0&&Math.floor(push*2.6)%2===0;
  A.item('pitcher',{r:(push>=0&&on&&A.on('crow')?1.4:0)+wig(p,.3,1.6,2.2,9)});
  A.item('crow',{id:m(f,2.7,4.4)?'c.sad':push>=0?(on?'c.push':'c.push2'):0,dx:push>=0&&on?10:0});
  if(push>=0&&on&&A.on('crow'))for(let i=0;i<2;i++)A.put('drop',760-i*34,650+i*36,1.1,-30);
  A.item('squirrel',{id:m(q,.2,2)?alt(q,3,'q.wave','q.sit'):m(f,2.8,4.4)?'q.wave':0,dy:-hopA(q,.2,1,1,20)});
  const k=m(b,.2,2.4)?(b-.2)/2.2*Math.PI*2:m(f,.3,4.2)?(f-.3)/3.9*Math.PI*4:0;
  A.item('bee',{id:k&&Math.floor(Math.max(b,f)*12)%2?'bee2':0,dx:-Math.sin(k)*110,dy:-(1-Math.cos(k))*50});
  word(A,'嘿咻！',820,520,hump(.6,.9,2.1,2.5,f),52,...gold);word(A,'推不動！',960,360,hump(2.8,3.1,4.4,5,f),56,...blue);}},
// 8 想一想
{bg:'bg.8',FT:5.4,sk:{...M,x:1052,y:998,s:.8},
 st:{crow:{img:'c.think',x:890,y:838,s:1.02,T:2.4,go:()=>{lst([.4,1.2],'wood',600);}},
  bubble:{img:'bubble',x:1122,y:545,s:1.35,T:2.8,go:()=>{lst([.3],'puff');plunk(1.1);lst([1.6],'bell');}},
  pile:{img:'pile',x:1238,y:986,s:1.15,T:2.4,go:()=>{lst([.5,.9,1.2],'wood',300);}},
  dandelion:{img:'dand',x:722,y:992,s:1.12,T:2.8,go:()=>{lst([.3],'blow');lst([2.2],'blip');}}},
 fgo:()=>{lst([.3],'wood',600);lst([1.6,1.75,1.9],'bell');caw(2);lst([4.6],'win');},
 draw(A){const c=A.e('crow'),b=A.e('bubble'),p=A.e('pile'),d=A.e('dandelion'),f=A.f;
  A.sc('ow','owl',790,428,.8,{id2:'owl.b',hop:16,fx:['owl']});A.sc('sh','shroom',1336,860,.8,{id2:'shroom.b',hop:26,fx:['pop']});A.seek();
  A.item('crow',{id:m(c,.3,.8)?'c.down':m(c,.8,1.8)?'c.think':m(c,1.8,2.2)?'c.smile':m(f,1.5,4.6)?alt(f,2.4,'c.idea','c.wow'):0,r:wig(c,.8,1.8,3,6),dy:-hopA(f,1.5,3,3,30)});
  A.item('bubble',{id:m(b,.3,.9)?'bubble':m(b,.9,1.3)?'bubble.1':m(b,1.3,2.4)||m(f,1.5,4.4)?'bubble.2':0,k:1+.06*arc(.1,.6,b)+.05*arc(1.2,1.7,b)});
  if(A.on('bubble')){sparks(A,1122,440,f,1.6,4.4,150);}
  // 最上面那顆滾下來再跳回去
  const roll=m(p,.3,2.1);A.item('pile',{id:roll?'pile.b':0});if(roll){const u=ss(.3,1.1,p),v=ss(1.4,2.1,p);const ro=-360*u*(1-v),oh=spin(ro,30*.94);A.put('p.heart',1240-120*u*(1-v)+oh.dx,912+(74*u*u)*(1-v)-Math.sin(v*Math.PI)*70+oh.dy,.94,ro);}
  const blown=m(d,.3,2.3)||m(f,1,4.4);A.item('dandelion',{id:blown?'dand.b':0,r:wig(d,.1,.7,5,12)});
  if(A.on('dandelion')&&blown){const e=m(d,.3,2.3)?d-.3:(f-1)*.6;for(let i=0;i<9;i++){const k=clamp(e/2),a=i*.7;fade(A,hump(0,.1,1.5,2,e),()=>A.put('seed',726+Math.cos(a)*(30+k*110)+k*50,860+Math.sin(a)*(30+k*50)-k*(190+i*12),1.3,Math.sin(a+e*3)*26));}}
  word(A,'有辦法了！',960,300,hump(1.8,2.1,4.6,5.2,f),60,...gold);}},
// 9 撿石頭
{bg:'bg.9',FT:5.6,sk:{...M,x:1286,y:1000,s:.8},
 st:{crow:{img:'c.stand',x:934,y:926,s:1,T:2.8,go:()=>{lst([.5],'wood',700);lst([1.3],'hop');}},
  round:{img:'p.round',x:744,y:982,s:1.85,T:2.2,go:()=>{lst([.3,.6,.9],'wood',260);}},
  flat:{img:'p.flat',x:1262,y:890,s:1.75,T:2.2,go:()=>{lst([.3],'hop');lst([1],'wood',420);}},
  tri:{img:'p.tri',x:1184,y:984,s:1.75,T:2.2,go:()=>{lst([.3,.7,1.1],'wood',520);}}},
 fgo:()=>{lst([.3],'note',523);lst([1.2],'note',659);lst([2.1],'note',784);caw(3.2);lst([5],'win');},
 draw(A){const c=A.e('crow'),r=A.e('round'),l=A.e('flat'),t=A.e('tri'),f=A.f;
  A.sc('cb','crab',1236,772,.85,{id2:'crab.b',hop:24,fx:['clank']});A.sc('fw','sf',1316,776,.5,{id2:'sf.happy',hop:14,fx:['bell']});A.seek();
  const roll=m(r,.2,1.9)?ss(.2,1,r)-ss(1,1.9,r):0;
  const o1=spin(roll*360,30*1.85),r2=m(l,.3,1.2)?360*ss(.3,1.2,l):0,o2=spin(r2,19*1.75);
  A.item('round',{dx:roll*90+o1.dx,dy:-hopA(f,.3,1,1,120)+o1.dy,r:roll*360});
  A.item('flat',{r:r2,dx:o2.dx,dy:o2.dy-hopA(l,.3,1.2,1,110)-hopA(l,1.2,1.7,1,20)-hopA(f,1.2,1.9,1,120)});
  A.item('tri',{r:wig(t,.2,1.8,16,9),dy:-hopA(t,.2,1.8,3,18)-hopA(f,2.1,2.8,1,120)});
  A.item('crow',{id:m(c,.3,1.1)?'c.pickup':m(c,1.1,2.3)?'c.carry':m(f,.3,3)?alt(f,2.2,'c.carry','c.liftf'):m(f,3,4.8)?'c.cheer':0,dy:-hopA(c,1.2,2,2,20)-hopA(f,3,4.6,4,30)});
  if(A.on('round'))sparks(A,744,930,f,.3,1.3,60);if(A.on('flat'))sparks(A,1262,860,f,1.2,2.2,70);if(A.on('tri'))sparks(A,1184,940,f,2.1,3.1,60);
  word(A,'一顆',820,520,hump(.4,.6,3.4,3.9,f),50,...gold);word(A,'兩顆',1000,450,hump(1.3,1.5,3.4,3.9,f),50,...gold);word(A,'三顆',1180,520,hump(2.2,2.4,3.4,3.9,f),50,...gold);}},
// 10 叮咚叮咚
{bg:'bg.10',FT:5,sk:{...M,x:1262,y:1000,s:.8},level:A=>.16+.09*landed(A,['round','flat','tri']),rate:.3,
 st:{round:{img:'p.round',x:910,y:430,s:1.85,T:2.2,go:()=>{lst([.2],'hop');plunk(1.02);},after:afterRest('round',1060,880,1.35)},
  flat:{img:'p.flat',x:1065,y:352,s:1.75,T:2.2,go:()=>{lst([.2],'hop');plunk(1.02);},after:afterRest('flat',1060,880,1.35)},
  tri:{img:'p.tri',x:1228,y:446,s:1.75,T:2.2,go:()=>{lst([.2],'hop');plunk(1.02);},after:afterRest('tri',1060,880,1.35)},
  crow:{img:'c.stand',x:798,y:884,s:.86,T:2.2,go:()=>{caw(.3);lst([.6,1.1,1.6],'puff');}}},
 fgo:()=>{lst([.4],'note',523);lst([1],'note',659);lst([1.6],'note',784);caw(2.4);lst([4.4],'win');},
 draw(A){const c=A.e('crow'),f=A.f,x=1060,y=880,s=1.35;
  A.sc('bd','bird',760,128,.7,{id2:'bird.b',hop:28,fx:['tweet']});A.sc('rs','rose',1340,862,.95,{id2:'rose.b',hop:12,fx:['bell']});A.seek();
  glass(A,x,y,s,A.lev,()=>{drop(A,'round',x,y,s,200);drop(A,'flat',x,y,s,-180);drop(A,'tri',x,y,s,360);},m(f,.3,3)?Math.sin(f*7)*14:0);
  for(const id of['round','flat','tri'])splash(A,x,y,A.e(id),s,A.lev);
  A.item('crow',{id:m(c,.2,2)?alt(c,4,'c.cheer','c.happy'):m(f,.3,2.2)?'c.down':m(f,2.2,4.4)?alt(f,3,'c.happy','c.cheer'):0,dy:-hopA(c,.3,1.9,3,26)-hopA(f,2.2,4.4,4,34)});
  // 掉一顆數一個
  const n=landed(A,['round','flat','tri']);['round','flat','tri'].forEach(id=>{const e=A.e(id);if(e>=0&&n)word(A,['一','二','三'][n-1],1235,620,hump(1.05,1.25,1.8,2.2,e),62,...gold);});
  word(A,'水變高了！',1000,300,hump(1,1.3,4.2,4.8,f),58,...blue);}},
// 11 一直放一直放
{bg:'bg.11',FT:5.6,sk:{...M,x:712,y:1000,s:.85},level:A=>.43+.09*landed(A,['heart','stripe','hole'])+(A.f>.3?.02:0),rate:.28,
 st:{heart:{img:'p.heart',x:910,y:432,s:1.8,T:2.2,go:()=>{lst([.2],'hop');plunk(1.02);},after:afterRest('heart',1060,880,1.35)},
  stripe:{img:'p.stripe',x:1065,y:356,s:1.8,T:2.2,go:()=>{lst([.2],'hop');plunk(1.02);},after:afterRest('stripe',1060,880,1.35)},
  hole:{img:'p.hole',x:1228,y:446,s:1.8,T:2.2,go:()=>{lst([.2],'hop');plunk(1.02);},after:afterRest('hole',1060,880,1.35)},
  frog:{img:'f.sit',x:1266,y:990,s:.82,T:2.2,go:()=>{lst([.3,.8],'quack');lst([1.3],'hop');}}},
 fgo:()=>{lst([.4],'note',659);lst([1.2],'note',784);lst([2],'note',880);lst([2.8],'quack');lst([5],'win');},
 draw(A){const g=A.e('frog'),f=A.f,x=1060,y=880,s=1.35;
  A.hit('lt',662,488,80,90,'bell');A.put('glow',700,536,.7+Math.abs(A.wob('lt'))*.8+.05*Math.sin(A.t*3));
  for(const[n,a,b]of[['f1',760,620],['f2',1330,560],['f3',800,330]])A.sc(n,'fly',a+Math.sin(A.t*.9+b)*22,b+Math.cos(A.t*1.3+a)*16,1.5,{hop:50,fx:['blip']});A.seek();
  A.put(m(f,.2,3.6)?alt(f,2.4,'c.happy','c.down'):m(f,3.6,5)?'c.wow':'c.down',798,884-hopA(f,.4,3.4,4,22),.86);
  glass(A,x,y,s,A.lev,()=>{inside(A,['round','flat','tri'],x,y,s);drop(A,'heart',x,y,s,360);drop(A,'stripe',x,y,s,-360);drop(A,'hole',x,y,s,300);},m(f,.3,3)?Math.sin(f*7)*14:0);
  for(const id of['heart','stripe','hole'])splash(A,x,y,A.e(id),s,A.lev);
  A.item('frog',{id:m(g,.2,1.1)?alt(g,5,'f.croak','f.sit'):m(g,1.1,2)?'f.happy':m(f,3,5)?alt(f,3,'f.jump','f.happy'):0,dy:-hopA(g,1.1,2,1,60)-hopA(f,3,5,3,50)});
  const n=landed(A,['heart','stripe','hole']);['heart','stripe','hole'].forEach(id=>{const e=A.e(id);if(e>=0&&n)word(A,['四','五','六'][n-1],1235,620,hump(1.05,1.25,1.8,2.2,e),62,...gold);});
  if(f>0)sparks(A,1060,590,f,.6,4.4,130);
  word(A,'到瓶口了！',1000,300,hump(1.6,1.9,4.6,5.2,f),58,...gold);}},
// 12 喝到了
{bg:'bg.12',FT:6,sk:{...M,x:1142,y:1001,s:.75},level:A=>.73-(A.e('crow')>.5||A.f>1?.07:0),rate:.09,
 st:{crow:{img:'c.drink',x:897,y:882,s:1.2,T:2.8,go:()=>{lst([.4,.8,1.2],'water');lst([1.8],'hey',600);}},
  frog:{img:'f.sit',x:738,y:996,s:.74,ts:1.1,T:2.2,go:()=>{lst([.3],'quack');lst([.9],'hop');}},
  squirrel:{img:'q.sit',x:1264,y:994,s:.82,T:2.4,go:()=>{lst([.3,.7,1.1],'squeak');}},
  flower:{img:'sf',x:734,y:860,s:.95,T:2.4,go:()=>{lst([.3,.7],'blip');lst([1.2],'bell');}},
  rainbow:{img:'rainbow',x:1000,y:372,s:1.25,T:2.4,go:()=>{[523,587,659,698,784,880].forEach((n,i)=>lst([.2+i*.2],'note',n));}}},
 fgo:()=>{lst([.3,.8],'water');caw(2);lst([2.2,2.6,3,3.4],'puff');lst([2.4],'quack');lst([2.8],'squeak');lst([5.4],'win');},
 draw(A){const c=A.e('crow'),g=A.e('frog'),q=A.e('squirrel'),w=A.e('flower'),r=A.e('rainbow'),f=A.f;
  A.sc('b1','bf',790,480+Math.sin(A.t*2)*10,.68,{id2:'bf2',hop:50,fx:['note']});A.sc('b2','bf',1248,520+Math.cos(A.t*1.7)*10,.6,{id2:'bf2',hop:50,fx:['note']});A.seek();
  A.item('rainbow',{k:1+.07*arc(.3,1,r)+.07*arc(1,1.8,r)});if(A.on('rainbow')){sparks(A,1000,200,r,.3,2.2,260);sparks(A,1000,200,f,2,5.6,280);}
  glass(A,1055,882,1.2,A.lev,()=>inside(A,['round','flat','tri','heart','stripe','hole'],1055,882,1.2));
  A.item('flower',{id:m(w,.2,2)?alt(w,2.4,'sf.happy','sf'):m(f,2,5)?'sf.happy':0,r:wig(w,.2,2,10,6)+wig(f,2,5,7,5)});
  const fly=m(f,2,4.8),u=fly?ss(2,4.8,f)*Math.PI:0;
  A.item('crow',{id:m(c,.3,1.7)?alt(c,2.6,'c.drink','c.peek'):m(c,1.7,2.4)?'c.happy':m(f,.3,2)?alt(f,2.4,'c.peek','c.drink'):fly?alt(f,6,'c.flyU','c.flyD'):f>=4.8&&f<5.6?'c.happy':0,dy:-Math.sin(u)*300-hopA(c,1.8,2.3,1,24),dx:Math.sin(u*2)*90});
  if(A.on('crow')&&(!fly)&&(c<0||c<1.7)&&(f<0||f<2||f>5.6)){lips(A,1055,882,1.2,0);}
  A.item('frog',{id:m(g,.2,.9)?'f.croak':m(g,.9,1.9)?alt(g,4,'f.jump','f.happy'):m(f,2,5.2)?alt(f,3,'f.jump','f.happy'):0,dy:-hopA(g,.9,1.9,2,40)-hopA(f,2,5.2,5,50)});
  A.item('squirrel',{id:m(q,.2,2)?alt(q,3,'q.cheer','q.wave'):m(f,2,5.2)?'q.cheer':0,dy:-hopA(q,.2,1.6,3,26)-hopA(f,2.2,5.2,5,40)});
  if(A.on('crow'))notes(A,1150,560,c,1.7,2.8);
  word(A,'喝到了！',1000,440,hump(.8,1.1,2,2.4,f),62,...gold);word(A,'做到了！',1000,200,hump(3.4,3.7,5.6,6.2,f),62);}}
]});
for(const[i,v]of[[9,.16],[10,.43],[11,.73]])PG[i].lev=v;}

START();
