// 《嬰孩摩西》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const flip=(e,n,a,b,r=9)=>m(e,a,b)?(Math.sin((e-a)*r)>=0?n[0]:n[1]):0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SP=(x,y,s=1)=>({img:'frog',hap:'frog.h',x,y,s,keep:1});
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
const clouds=(A,list)=>list.forEach(([n,id,x,y,s])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*24,y,s,{hop:10,fx:['puff'],say:'雲慢慢飄過去。'}));
// 愛心往上飄、亮點閃一下
const heart=(A,f,t,x,y0,y1,s=1)=>{if(f<t)return;const k=ss(t,t+1,f);A.put('heart',x+sway(A,1.6,6),lerp(y0,y1,k),s*(.3+.7*k));};
// 走過去、停在新地方，之後點它在新地方演
const move=(A,id,t0,t1,to,o={})=>{const q=A.q(id),f=A.f;q.after=null;
 if(f<t0||!A.on(id)){A.item(id,{id:o.id||0,dx:o.dx||0,dy:o.dy||0});return false;}
 const k=ss(t0,t1,f),x=lerp(q.x,to.x,k),y=lerp(q.y,to.y,k),s=lerp(q.s,to.s,k),going=f<t1;
 const img=going&&o.walk?(Math.sin(f*10)>0?o.walk[0]:o.walk[1]):(o.id||o.end);
 A.put(img,x,y-(going&&o.walk?Math.abs(Math.sin(f*10))*10:0)-(o.hop||0),s*(o.mirror&&going?1:1),0,s,o.mirror&&going?-s:s);q.after=()=>({img:o.end,x:to.x,y:to.y,s:to.s});return true;};
const BK_={side:'#ead7b6',tray:'#a9c4be',pages:[
// 1 寶寶出生了
{bg:'bg.1',FT:6.4,sk:SP(966,531,.7),
 st:{dad:S('da.stand',730,975,.6,seq([.3,'hey',260],[1.1,'laugh'])),mom:S('mo.stand',890,978,.6,seq([.3,'note',660],[1.1,'note',784])),baby:S('by.sleep',1088,902,.78,seq([.3,'hey',620],[1.1,'blip'],[1.7,'blip']),{ts:1.2}),sis:S('si.stand',1252,982,.62,seq([.3,'hop'],[.9,'hop'],[1.5,'laugh']))},
 fgo:()=>{play('hey',600);later(.9,()=>play('laugh'));later(1.8,()=>play('hop'));later(2.4,()=>play('hop'));later(3.4,()=>play('bell'));later(5,()=>play('win'));},
 draw(A){const d=A.e('dad'),mn=A.e('mom'),b=A.e('baby'),s=A.e('sis'),f=A.f;
  tap(A,'bird',flip(A.t%4,['bird.a','bird'],0,.6,9)||'bird',826,531,.55,'窗邊的小鳥在唱歌。',['tweet'],{hop:22});
  A.seek();
  A.item('dad',{id:flip(d,['da.joy','da.joy2'],.3,2.3,5)||(f>=.4?(f<5&&Math.sin(f*5)>0?'da.joy2':'da.joy'):0),dy:-hopA(d,.3,1.5,2,16)});
  A.item('mom',{id:m(mn,.3,2.3)?'mo.heart':f>=1.2?'mo.heart':0});
  A.item('baby',{id:flip(b,['by.smile','by.smile2'],.3,2.3,7)||flip(f,['by.smile','by.smile2'],.2,3,7)||(f>=3?'by.smile':0),r:wig(b,.4,2.2,6,3)});
  tap(A,'cat',Math.sin(A.t*.9)>.93?'cat.a':'cat',992,1006,.55,'小貓咪喵喵叫。',['squeak'],{hop:16});
  A.item('sis',{id:m(s,.3,2.1)?'si.jump':m(f,1.6,3.2)?'si.jump':f>=3.2?'si.wave':0,dy:-hopA(s,.3,1.9,3,44)-hopA(f,1.6,3.2,3,44)});
  heart(A,f,3.3,1090,840,620,1.3);}},
// 2 偷偷藏起來
{bg:'bg.2',FT:7.4,sk:SP(690,335,.75),
 st:{lamp:S('lamp',722,900,.85,seq([.3,'blip'],[1,'puff']),{ts:1.2}),mom:S('mo.hug',882,980,.6,seq([.3,'note',523],[1,'note',440],[1.7,'note',523])),sis:S('si.stand',1050,982,.62,seq([.3,'blow'],[1.1,'blow'])),curtain:S('ct.side',1200,282,1,seq([.3,'puff'],[2,'puff']))},
 fgo:()=>{play('puff');later(1,()=>play('blow'));[2.2,3.2,4.2].forEach((d,i)=>later(d,()=>play('note',523+i*131)));later(5.4,()=>play('win'));},
 draw(A){const l=A.e('lamp'),mn=A.e('mom'),s=A.e('sis'),c=A.e('curtain'),f=A.f;
  A.item('curtain',{id:(m(c,.3,.6)||m(c,2,2.3))&&f<0?'ct.half':m(c,.6,2)&&f<0?'ct.closed':m(f,.3,.7)?'ct.half':f>=.7?'ct.closed':0,dx:wig(c,.3,2.3,4,3)});
  tap(A,'pots','pots',752,335,.75,'架上的小陶罐。',['clank'],{swing:8});
  A.seek();
  A.item('lamp',{id:m(l,.3,1.8)?'lamp.a':0,k:m(l,.3,1.8)?1+.04*Math.sin(l*14):1});
  A.item('mom',{id:flip(mn,['mo.hug','mo.hug2'],.3,2.3,4)||(m(f,.6,2)?'mo.hug.hush':f>=2?'mo.hug2':0),r:wig(mn,.3,2.3,4,3)+wig(f,2,5,6,2)});
  tap(A,'cat',Math.sin(A.t*.7)>.9?'cat':'cat.a',1180,1004,.55,'小貓咪瞇著眼睛。',['squeak'],{hop:12});
  A.item('sis',{id:m(s,.3,2.3)?'si.hush':f>=.8?'si.hush':0});
  [[780,440],[880,408],[980,440]].forEach(([x,y],i)=>{const t=2.2+i;if(f<t)return;const k=ss(t,t+.5,f);A.put('glow',x,y,.34*k);A.put('moon.s',x,y,1.25*k+.01,wig(f,t,t+1,2,12));});}},
// 3 藏不住了
{bg:'bg.3',FT:7,sk:SP(1296,548,.75),
 st:{baby:S('by.sad',754,974,.7,seq([.3,'hey',720],[.9,'hey',680],[1.5,'hey',740]),{ts:1.2}),mom:S('mo.worry',906,980,.6,seq([.3,'hey',300],[1.2,'hey',260])),basket:S('bk.c',1086,978,.66,seq([.4,'wood',300],[2,'wood',240])),sis:S('si.drum',1244,982,.62,seq([.3,'wood',420],[.6,'wood',300],[.9,'wood',420],[1.2,'wood',300],[1.5,'wood',420]))},
 fgo:()=>{play('hey',720);later(.8,()=>play('hey',680));later(1.6,()=>play('hey',260));later(3.2,()=>play('creak'));later(3.8,()=>play('bell'));later(5.2,()=>play('win'));},
 draw(A){const b=A.e('baby'),mn=A.e('mom'),k=A.e('basket'),s=A.e('sis'),f=A.f;
  clouds(A,[['c1','cloud',860,230,.45],['c2','cloud',1190,330,.34]]);
  tap(A,'dates','dates',682,368,.9,'紅紅的椰棗，好多喔。',['blip'],{swing:12});
  tap(A,'bird',Math.sin(A.t*1.3)>.9?'bird.a':'bird',1150,546,.55,'小鳥停在牆上。',['tweet'],{hop:22});
  A.seek();
  const cry=m(f,.2,2.6);
  A.item('baby',{id:flip(b,['by.cry','by.cry2'],.3,2.3,8)||flip(f,['by.cry','by.cry2'],.2,2.6,8)||(f>=4?'by.look':0),dx:wig(b,.3,2.3,8,4)});
  for(const[e,t0]of[[b,.3],[f,.3]])if(e>t0&&e<t0+2){const k2=(e-t0)%.66/.66;fade(A,1-k2,()=>A.put('wah',822+k2*50,872-k2*50,.7+k2*.5,-35));}
  A.item('mom',{id:m(mn,.3,2.3)?'mo.think':m(f,1,2.6)?'mo.think':m(f,2.6,4.2)?'mo.open':f>=4.2?'mo.stand':0});
  const open=f>=3.2;if(open&&A.on('basket'))fade(A,ss(3.2,4,f),()=>A.put('glow',1086,880,.7));
  A.item('basket',{id:open?'bk.o':m(k,.4,2)?'bk.c.up':0,dy:-hopA(k,.4,.9,1,10)});
  if(open)A.put('sparks',1086,812+sway(A,2,4),ss(3.6,4.4,f)*.9+.01);
  A.item('sis',{id:flip(s,['si.drum2','si.drum3'],.3,2.3,10)||(cry?'si.drum2':0),r:wig(s,.3,2.3,6,2)});}},
// 4 箱子塗一塗
{bg:'bg.4',FT:7.4,sk:SP(1292,578,.75),
 st:{pitch:S('pitch',722,986,.8,seq([.3,'gulu'],[1.3,'gulu']),{ts:1.15}),mom:S('mo.tar',886,980,.62,seq([.3,'heave'],[1,'heave'],[1.7,'heave'])),basket:S('bk.c',1066,978,.66,seq([.3,'wood',260],[.7,'wood',300])),blanket:S('bl',1240,920,.82,seq([.3,'puff'],[1,'puff']),{ts:1.15})},
 fgo:()=>{[.3,.9,1.5,2.1].forEach(d=>later(d,()=>play('heave')));later(1.8,()=>play('bell'));[3,3.4,3.8].forEach(d=>later(d,()=>play('dip')));later(5,()=>play('puff'));later(6,()=>play('win'));},
 draw(A){const p=A.e('pitch'),mn=A.e('mom'),k=A.e('basket'),bl=A.e('blanket'),f=A.f;
  clouds(A,[['c1','cloud.p',930,250,.46]]);
  tap(A,'gecko',Math.sin(A.t*2.1)>.7?'gecko.a':'gecko',1212,668,.7,'小壁虎趴在牆上。',['squeak'],{hop:12});
  A.seek();
  A.item('pitch',{id:flip(p,['pitch.a','pitch'],.3,2.3,8)||0,r:wig(p,.3,1.8,4,3)});
  const in_=f>=5.2&&A.on('blanket');
  A.item('basket',{id:in_?'bk.t.blanket':f>=1.8?'bk.t':0,r:wig(k,.3,1.8,4,5),k:1+.1*arc(1.6,2.2,f)});
  A.item('mom',{id:flip(mn,['mo.tar','mo.tar2'],.3,2.3,8)||flip(f,['mo.tar','mo.tar2'],.2,2.8,9)||0});
  if(m(f,2.9,4.6))for(let i=0;i<3;i++){const t=(f-2.9-i*.35)/.9;if(t>0&&t<1){const x0=1020+i*46;if(t<.5)A.put('drop',x0,lerp(620,862,t*t*4),1);else{const u=(t-.5)*2;fade(A,1-u,()=>A.put('drop',x0+(i-1)*70*u,862-Math.sin(u*2.4)*80,.8,(i-1)*40*u));}}}
  const q=A.q('blanket');q.after=null;
  if(f>=4.4&&A.on('blanket')){const t=ss(4.4,5.2,f);if(t<1)A.put('bl.a',lerp(1240,1066,t),lerp(920,900,t)-Math.sin(t*Math.PI)*150,lerp(.82,.6,t),-10*Math.sin(t*Math.PI));q.after=()=>({img:'bl',x:1066,y:860,s:.4});}
  else A.item('blanket',{id:m(bl,.3,1.9)?'bl.a':0,dy:-hopA(bl,.3,1.5,2,24)});
  if(f>=5.6)A.put('sparks',1066,808+sway(A,2,4),ss(5.6,6.4,f)*.8+.01);}},
// 5 放進蘆葦裡
{bg:'bg.5',FT:8.4,sk:SP(1002,798,.7),
 st:{mom:S('mo.kneel',746,986,.6,seq([.3,'note',660],[1.2,'note',587])),baby:S('by.look',902,980,.64,seq([.3,'hey',560],[1.3,'hey',430]),{ts:1.3}),basket:S('bk.t.blanket',1076,968,.66,seq([.3,'wood',280],[1,'water'])),reeds:S('reeds',1244,992,.78,seq([.3,'blow'],[1.3,'blow']),{ts:1.05})},
 fgo:()=>{play('note',523);later(.6,()=>play('note',440));later(1.8,()=>play('puff'));later(3,()=>play('wood',220));later(3.8,()=>play('water'));later(5.6,()=>play('blow'));later(6.6,()=>play('win'));},
 draw(A){const mn=A.e('mom'),b=A.e('baby'),k=A.e('basket'),r=A.e('reeds'),f=A.f;
  clouds(A,[['c1','cloud',770,240,.4],['c2','cloud',1180,330,.34]]);
  tap(A,'boat','boat',872+sway(A,.25,30),744,.8,'遠遠的帆船。',['blow'],{swing:8});
  tap(A,'fish','fish',1130,724+sway(A,2,3),.75,'小魚跳出水面。',['water'],{hop:50});
  A.seek();
  A.item('mom',{id:flip(mn,['mo.kneel.up','mo.kneel'],.3,2.3,4)||(m(f,.2,3.2)?'mo.kneel.look':m(f,3.2,6)?'mo.kneel.up':f>=6?'mo.kneel.look':0)});
  // 寶寶放進箱子 → 蓋上 → 箱子擱到蘆葦裡
  const q=A.q('baby');q.after=null;const inb=f>=1.9&&A.on('baby');
  const slide=f>=0?ss(3.8,5.4,f):0,bx=lerp(1076,1190,slide),by=lerp(968,956,slide);
  const qk=A.q('basket');qk.after=null;
  const bimg=f>=3?'bk.t':inb?'bk.t.sleep':0;
  if(slide>0&&A.on('basket')){A.put('bk.t',bx,by-Math.sin(slide*Math.PI)*16,.66,wig(f,5.4,8,6,3)+wig(k,.3,2,4,5));qk.after=()=>({img:'bk.t',x:1190,y:956,s:.66});}
  else A.item('basket',{id:bimg,r:wig(k,.3,1.8,4,5),k:1+.08*arc(2.8,3.4,f)});
  if(A.on('basket'))A.put('reeds.front',bx,by+6,.62);
  if(f>=.8&&A.on('baby')){const t=ss(.8,1.9,f);if(t<1)A.put('by.sleep',lerp(902,1064,t),lerp(980,930,t)-Math.sin(t*Math.PI)*170,lerp(.64,.6,t),-8*Math.sin(t*Math.PI));q.after=()=>({img:'by.sleep',x:bx-10,y:by-44,s:.3});}
  else A.item('baby',{id:m(b,.3,1.6)?'by.yawn':m(b,1.6,2.4)?'by.sleep':0});
  A.item('reeds',{id:flip(r,['reeds.a','reeds.b'],.3,2.3,4)||flip(f,['reeds.a','reeds.b'],5.4,7.2,3)||0});
  heart(A,f,6,830,720,600,1);}},
// 6 姐姐看著他
{bg:'bg.6',FT:7.4,sk:SP(1300,801,.7),
 st:{sis:S('si.look',752,984,.62,seq([.3,'hey',520],[1.2,'hey',620])),basket:S('bk.t',970,936,.66,seq([.3,'water'],[1.3,'wood',240])),heron:S('he.stand',1150,988,.8,seq([.3,'quack'],[1.2,'hey',220]),{ts:1.05}),duck:S('dk',1294,988,.75,seq([.3,'quack'],[1.3,'quack']),{ts:1.2})},
 fgo:()=>{play('blow');later(1,()=>play('water'));later(2,()=>play('blow'));later(3,()=>play('quack'));later(4.6,()=>play('hey',560));later(5.8,()=>play('win'));},
 draw(A){const s=A.e('sis'),k=A.e('basket'),h=A.e('heron'),d=A.e('duck'),f=A.f;
  clouds(A,[['c1','cloud',860,230,.45]]);
  tap(A,'dfly',Math.sin(A.t*14)>0?'dfly':'dfly.a',882+sway(A,.7,30),680+sway(A,1.9,12),.9,'蜻蜓飛呀飛。',['squeak'],{hop:30});
  A.seek();
  const wind=flip(f,['reeds.a','reeds.b'],.2,4.4,3)||'reeds';
  A.put(wind,1062,956,.6);
  A.item('basket',{r:wig(k,.3,2.3,4,6)+wig(f,.4,4.4,8,7),dy:-hopA(k,.3,1.8,3,10)-hopA(f,.4,4.4,6,9)});
  if(A.on('basket'))A.put('reeds.front',970,942,.62);
  A.item('sis',{id:flip(s,['si.wave','si.wave2'],.3,2.3,7)||(m(f,4.4,6.6)?(Math.sin(f*7)>0?'si.wave':'si.wave2'):f>=6.6?'si.wave':0),dy:-hopA(s,.3,1.3,2,18)});
  A.put(wind,816,1036,.72);
  A.item('heron',{id:m(h,.3,2.2)?'he.look':m(f,2,4.6)?'he.look':0,r:wig(h,.3,1.8,3,3)});
  A.item('duck',{id:flip(d,['dk.a','dk'],.3,2.3,7)||flip(f,['dk.a','dk'],3,4.2,7)||0,dx:wig(d,.3,2.3,2,26),dy:wig(d,.3,2.3,4,6)+wig(f,.4,4.4,8,4)});
  tap(A,'lily','lily',1040,1004,1,'水上的睡蓮。',['water'],{hop:12});
  if(f>=5)A.put('sparks',970,790+sway(A,2,4),ss(5,5.8,f)*.8+.01);}},
// 7 公主來了
{bg:'bg.7',FT:7,sk:SP(1148,804,.7),
 st:{maid1:S('m1.stand',712,978,.6,seq([.3,'blow'],[1,'blow'],[1.7,'blow'])),princess:S('pr.stand',884,986,.62,seq([.3,'note',660],[1.1,'note',880])),maid2:S('m2.towel',1040,980,.6,seq([.3,'hey',420],[1.2,'hey',500])),lotus:S('lt',1224,990,.9,seq([.4,'bell'],[1.2,'note',988]),{ts:1.1})},
 fgo:()=>{play('wood',300);later(.5,()=>play('wood',330));later(1,()=>play('wood',300));later(2.2,()=>play('water'));later(3.4,()=>play('bell'));later(5.4,()=>play('win'));},
 draw(A){const a=A.e('maid1'),p=A.e('princess'),c=A.e('maid2'),l=A.e('lotus'),f=A.f;
  clouds(A,[['c1','cloud',960,250,.4]]);
  tap(A,'ibis',Math.sin(A.t*1.1)>.8?'ibis.a':'ibis',1232+sway(A,.3,16),730,.8,'彎嘴的水鳥在找東西吃。',['quack'],{hop:14});
  tap(A,'bfly',Math.sin(A.t*9)>0?'bfly':'bfly.a',1150+sway(A,.8,26),630+sway(A,1.7,14),.9,'蝴蝶拍拍翅膀。',['squeak'],{hop:30});
  A.seek();
  A.item('maid2',{id:m(c,.3,2.2)?'m2.towel2':m(f,1.6,3)?'m2.towel2':0,dx:f>=0?ss(.4,2.2,f)*18:0,dy:-hopA(c,.3,1.3,2,14)-hopA(f,.3,2.2,4,9)});
  move(A,'princess',1,3,{x:916,y:998,s:.63},{end:f>=3.4?'pr.smile':'pr.stand',id:flip(p,['pr.look','pr.stand'],.3,2.3,2.4)||0,hop:hopA(f,1,3,4,8)});
  A.item('maid1',{id:flip(a,['m1.fan','m1.fan2'],.3,2.3,7)||flip(f,['m1.fan','m1.fan2'],.2,3.4,5)||0,dx:f>=0?ss(.2,2,f)*8:0});
  A.item('lotus',{id:m(l,.4,2)||f>=3.2?'lt.open':0,k:1+.05*arc(3.2,3.8,f)});
  if(f>=3.6)A.put('sparks',1224,884+sway(A,2,4),ss(3.6,4.4,f)*.8+.01);}},
// 8 看見箱子
{bg:'bg.8',FT:8.6,sk:SP(1052,1004,.7),
 st:{princess:S('pr.stand',722,976,.6,seq([.3,'hey',640],[1.2,'hey',560])),maid2:S('m2.stand',886,986,.6,seq([.3,'hey',420],[1,'hop'])),basket:S('bk.t',1096,956,.66,seq([.3,'wood',280],[1.1,'water'])),king:S('kf',1254,640,.85,seq([.3,'tweet'],[1.1,'tweet']),{ts:1.15})},
 fgo:()=>{play('hey',640);[1.3,1.6,1.9,2.2,2.5].forEach(d=>later(d,()=>play('water')));later(3,()=>play('wood',300));[3.9,4.4,4.9,5.4].forEach(d=>later(d,()=>play('wood',280)));later(6,()=>play('bell'));later(6.8,()=>play('win'));},
 draw(A){const p=A.e('princess'),a=A.e('maid2'),k=A.e('basket'),b=A.e('king'),f=A.f;
  clouds(A,[['c1','cloud',900,240,.4]]);
  tap(A,'dfly',Math.sin(A.t*14)>0?'dfly':'dfly.a',972+sway(A,.7,24),600+sway(A,1.9,12),.8,'蜻蜓停在半空中。',['squeak'],{hop:30});
  tap(A,'fish','fish',1196,788+sway(A,2,3),.7,'小魚跳起來了。',['water'],{hop:50});
  A.seek();
  A.item('king',{id:flip(b,['kf.a','kf'],.3,2.1,10)||flip(f,['kf.a','kf'],.6,2,10)||0,dy:-hopA(b,.3,1.8,3,22)});
  A.item('princess',{id:m(p,.3,2.3)?'pr.point':m(f,.2,3.6)?'pr.point':f>=6?'pr.open':0});
  const qm=A.q('maid2'),qk=A.q('basket');qm.after=qk.after=null;
  if(f<1.2||!A.on('maid2')||!A.on('basket')){
   A.item('basket',{r:wig(k,.3,1.8,4,6),dy:-hopA(k,.3,1.8,3,10)});if(A.on('basket'))A.put('reeds.front',1096,962,.62);
   A.item('maid2',{id:m(a,.3,2.2)?'m2.nod':m(f,.5,1.2)?'m2.nod':0});return;}
  // 走進蘆葦 → 抱起箱子 → 走回公主面前
  const go=ss(1.2,2.8,f),back=ss(3.6,5.8,f),x=lerp(lerp(886,1096,go),904,back),y=986,wk=f<2.8||m(f,3.6,5.8);
  const lift=ss(2.9,3.6,f),bx=back>0?x:1096,by=lerp(956,y-150,lift)+(wk&&f>3.6?-Math.abs(Math.sin(f*9))*8:0);
  const yy=y-(wk?Math.abs(Math.sin(f*9))*8:0),img=f<2.8?(Math.sin(f*9)>0?'m2.walk1':'m2.walk2'):wk?(Math.sin(f*9)>0?'m2.carry1':'m2.carry2'):(f<5.8?'m2.carry':flip(a,['m2.carry','m2.carry1'],.3,.3,1)||'m2.carry');
  A.put(img,x,yy,.6);
  if(lift<=0){A.put('bk.t',1096,956,.66);A.put('reeds.front',1096,962,.62);}
  else{A.put('bk.t',bx,by+(lift>=1?wig(k,.3,1.8,4,5):0),.62,wig(k,.3,1.8,4,6));A.put('m2.hands',x,yy+(by-(y-150)),.6);}
  qm.after=()=>({img:'m2.carry',x:904,y:986,s:.6});qk.after=()=>({img:'bk.t',x:904,y:836,s:.62});}},
// 9 打開箱子
{bg:'bg.9',FT:7.4,sk:SP(1052,794,.7),
 st:{princess:S('pr.kneel',776,986,.62,seq([.3,'hey',600],[1.2,'note',880])),basket:S('bk.t.sad',986,976,.72,seq([.3,'hey',720],[.9,'hey',660],[1.5,'hey',720])),lid:S('lid',1162,982,.56,seq([.3,'wood',300],[1,'wood',240]),{ts:1.3}),maid1:S('m1.plain',1292,976,.56,seq([.3,'hey',480],[1.1,'blip']))},
 fgo:()=>{play('hey',720);later(.7,()=>play('hey',660));later(1.4,()=>play('hey',720));later(2.4,()=>play('note',523));later(3,()=>play('note',659));later(4.2,()=>play('laugh'));later(5,()=>play('bell'));later(5.8,()=>play('win'));},
 draw(A){const p=A.e('princess'),k=A.e('basket'),l=A.e('lid'),a=A.e('maid1'),f=A.f;
  clouds(A,[['c1','cloud',860,330,.36]]);
  tap(A,'bird',Math.sin(A.t*1.3)>.9?'bird.a':'bird',700,702,.55,'小鳥飛來看一看。',['tweet'],{hop:22});
  tap(A,'bfly',Math.sin(A.t*9)>0?'bfly':'bfly.a',1140+sway(A,.8,26),640+sway(A,1.7,14),.9,'黃色的蝴蝶飛呀飛。',['squeak'],{hop:30});
  A.seek();
  A.item('lid',{id:m(l,.3,1.6)?'lid.a':0,dy:-hopA(l,.3,1.6,2,20)});
  A.item('basket',{id:flip(k,['bk.t.cry','bk.t.sad'],.3,2.3,5)||flip(f,['bk.t.cry','bk.t.sad'],.1,2.5,5)||(f>=4.2?'bk.t.smile':f>=3?'bk.t.look':0),r:wig(k,.3,2.3,8,2)+wig(f,3,6,5,3)});
  A.item('princess',{id:m(p,.3,2.3)?'pr.kneel.reach':m(f,1.6,4)?'pr.kneel.reach':f>=4?'pr.kneel.smile':0});
  A.item('maid1',{id:m(a,.3,2.3)?'m1.gasp':m(f,.3,3)?'m1.gasp':0,dy:-hopA(a,.3,1.2,2,14)});
  heart(A,f,4.6,900,780,620,.9);heart(A,f,5,1060,800,660,.65);}},
// 10 姐姐跑出來
{bg:'bg.10',FT:8,sk:SP(1272,790,.7),
 st:{sis:S('si.stand',720,986,.62,seq([.3,'hey',520],[1.1,'hey',620])),princess:S('pr.hug.hungry',898,980,.6,seq([.3,'hey',420],[1.2,'note',523])),maid2:S('m2.stand',1068,980,.58,seq([.3,'hey',460],[1.1,'hop'])),basket:S('bk.t.empty',1226,976,.62,seq([.3,'wood',260],[1.1,'wood',220]),{ts:1.1})},
 fgo:()=>{play('hey',520);later(.9,()=>play('hey',620));later(2.4,()=>play('note',784));later(3.4,()=>play('hop'));later(4,()=>play('hop'));[4.6,4.9,5.2,5.5,5.8,6.1].forEach((d,i)=>later(d,()=>play('wood',300+i%2*30)));later(6.6,()=>play('win'));},
 draw(A){const s=A.e('sis'),p=A.e('princess'),a=A.e('maid2'),k=A.e('basket'),f=A.f;
  clouds(A,[['c1','cloud.p',1040,240,.42]]);
  tap(A,'dates','dates',672,338,.9,'高高的椰棗樹。',['blip'],{swing:12});
  tap(A,'camel',Math.sin(A.t*1.4)>.85?'camel.a':'camel',1170+sway(A,.2,24),698,.6,'遠遠的小駱駝。',['hey',200],{hop:12});
  A.seek();
  A.item('basket',{r:wig(k,.3,1.8,4,6),dy:-hopA(k,.3,1.8,3,14)});
  A.item('maid2',{id:flip(a,['m2.wave','m2.wave2'],.3,2.3,7)||(m(f,4.6,7)?(Math.sin(f*7)>0?'m2.wave':'m2.wave2'):f>=7?'m2.wave':0)});
  A.item('princess',{id:flip(p,['pr.hug','pr.hug2'],.3,2.3,4)||(m(f,2,3)?'pr.hug2':f>=3?'pr.hug':0),r:wig(p,.3,2.3,4,2),dy:-hopA(f,2.2,3,2,10)});
  // 姐姐：問公主 → 開心跳 → 往左邊跑回家找媽媽
  const q=A.q('sis');q.after=null;
  if(f>=4.4&&A.on('sis')){const t=ss(4.4,6.4,f),x=lerp(720,680,t),y=lerp(986,904,t),sc=lerp(.62,.46,t);
   if(f<6.4)A.put(Math.sin(f*11)>0?'si.run1':'si.run2',x,y-Math.abs(Math.sin(f*11))*12,sc,0,sc,-sc);
   else A.put(flip(s,['si.wave','si.wave2'],.3,2.3,7)||'si.wave',x,y,sc);q.after=()=>({img:'si.wave',x:680,y:904,s:.46});}
  else A.item('sis',{id:m(s,.3,2.3)?'si.ask':m(f,.2,3.2)?'si.ask':m(f,3.2,4.4)?'si.jump':0,dy:-hopA(s,.3,1.2,2,16)-hopA(f,3.2,4.4,2,40)});}},
// 11 媽媽抱回家
{bg:'bg.11',FT:8.6,sk:SP(1052,1004,.7),
 st:{mom:S('mo.stand',750,982,.6,seq([.3,'hey',420],[1,'hey',520])),princess:S('pr.hug',946,980,.6,seq([.3,'note',523],[1.2,'note',659])),wage:S('wage',1112,906,.75,seq([.3,'clank'],[.8,'clank'],[1.3,'bell']),{ts:1.2}),sis:S('si.stand',1256,988,.6,seq([.3,'laugh'],[1.2,'hop']))},
 fgo:()=>{play('hey',520);[.4,.7,1].forEach(d=>later(d,()=>play('wood',300)));later(2,()=>play('note',659));later(2.6,()=>play('laugh'));later(3.4,()=>play('bell'));[4.6,5.1,5.6,6.1].forEach(d=>later(d,()=>play('wood',270)));later(6.8,()=>play('win'));},
 draw(A){const mn=A.e('mom'),p=A.e('princess'),w=A.e('wage'),s=A.e('sis'),f=A.f;
  tap(A,'goat',Math.sin(A.t*1.7)>.8?'goat.a':'goat',1206,736,.6,'小羊咩咩叫。',['hey',600],{hop:14});
  tap(A,'bird',Math.sin(A.t*1.3)>.9?'bird.a':'bird',806,492,.5,'小鳥回到屋頂上了。',['tweet'],{hop:22});
  tap(A,'s1','star',1244,300,.7+sway(A,2.4,.05),'天上第一顆星星。',['note',1047],{hop:12});
  A.seek();
  A.item('wage',{id:flip(w,['wage.a','wage'],.3,2,5)||0,dy:-hopA(w,.3,1.5,2,26)});
  const give=f>=2&&A.on('mom')&&A.on('princess');
  A.item('princess',{id:give?flip(p,['pr.smile','pr.stand'],.3,2.3,3)||'pr.give':flip(p,['pr.hug','pr.hug2'],.3,2.3,4)||(m(f,0,2)?'pr.hug2':0),r:wig(p,.3,2.3,4,2)});
  const qm=A.q('mom');qm.after=null;
  if(f>=.3&&A.on('mom')){
   const come=ss(.3,1.8,f),home=ss(4.4,6.6,f),x=lerp(lerp(750,810,come),772,home),y=lerp(982,884,home),sc=lerp(.6,.48,home);
   let img;if(f<1.8)img=Math.sin(f*11)>0?'mo.run1':'mo.run2';else if(f<2)img='mo.open';else img=flip(mn,['mo.hug.joy','mo.hug.joy2'],.3,2.3,4)||(m(f,2,4.4)?'mo.hug.joy':'mo.hug.joy2');
   A.put(img,x,y-(m(f,.3,1.8)||m(f,4.4,6.6)?Math.abs(Math.sin(f*9))*9:0),sc);qm.after=()=>({img:'mo.hug.joy2',x:772,y:884,s:.48});}
  else A.item('mom',{id:m(mn,.3,2.3)?'mo.open':0,dy:-hopA(mn,.3,1.2,2,14)});
  A.item('sis',{id:flip(s,['si.clap','si.clap2'],.3,2.3,9)||flip(f,['si.clap','si.clap2'],2.4,4.6,8)||(f>=4.6?'si.wave':0),dy:-hopA(s,.3,1.5,2,20)-hopA(f,2.4,4.4,3,26)});
  heart(A,f,3,880,700,520,1.1);}},
// 12 取名叫摩西
{bg:'bg.12',FT:8,sk:SP(1166,1004,.7),
 st:{mom:S('mo.stand',714,980,.6,seq([.3,'hey',380],[1.2,'hey',460])),boy:S('bo.stand',872,986,.64,seq([.3,'hop'],[.9,'hop'],[1.5,'laugh'])),princess:S('pr.stand',1062,980,.62,seq([.3,'note',660],[1.1,'note',880])),jar:S('jar',1262,906,.8,seq([.4,'water'],[1.2,'gulu']),{ts:1.2})},
 fgo:()=>{[.5,.9,1.3,1.7].forEach(d=>later(d,()=>play('wood',320)));later(2.4,()=>play('laugh'));later(3.6,()=>play('water'));later(5,()=>play('bell'));later(5.8,()=>play('win'));},
 draw(A){const mn=A.e('mom'),b=A.e('boy'),p=A.e('princess'),j=A.e('jar'),f=A.f;
  clouds(A,[['c1','cloud',880,250,.42],['c2','cloud',1200,330,.32]]);
  tap(A,'bird',Math.sin(A.t*1.3)>.9?'bird.a':'bird',1150,622,.55,'小鳥停在牆上。',['tweet'],{hop:22});
  tap(A,'bfly',Math.sin(A.t*9)>0?'bfly':'bfly.a',830+sway(A,.8,26),500+sway(A,1.7,14),.9,'蝴蝶飛到院子裡。',['squeak'],{hop:30});
  A.seek();
  A.item('jar',{id:m(j,.3,2)||f>=3.6?'jar.a':0,dy:-hopA(j,.3,.8,1,8)});
  if(f>=3.6)for(let i=0;i<3;i++){const t=((f*1.1+i/3)%1);if(f<6.4)fade(A,1-t*.6,()=>A.put('drop',1150-i*8-t*20,lerp(850,968,t),.7));}
  A.item('mom',{id:flip(mn,['mo.wave','mo.wave2'],.3,2.3,7)||(m(f,.2,2.6)?(Math.sin(f*7)>0?'mo.wave':'mo.wave2'):f>=4?'mo.heart':0)});
  A.item('princess',{id:m(p,.3,2.3)?'pr.open':f>=1.2?'pr.open':0,dy:-hopA(p,.3,1.2,1,12)});
  move(A,'boy',.5,2.2,{x:964,y:994,s:.64},{walk:['bo.walk1','bo.walk2'],end:f>=2.4?'bo.hug':'bo.stand',id:m(b,.3,2.2)?'bo.jump':0,hop:hopA(b,.3,1.9,3,44),dy:-hopA(b,.3,1.9,3,44)});
  heart(A,f,3,1040,640,470,1.2);
  if(f>=5)A.put('sparks',1030,540+sway(A,2,4),ss(5,5.8,f)+.01);}}
]};BOOK(BK_);}

START();
