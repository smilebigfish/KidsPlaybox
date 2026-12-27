// 《大衛和歌利亞》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const flip=(e,n,a,b,r=9)=>m(e,a,b)?(Math.sin((e-a)*r)>=0?n[0]:n[1]):0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SP=(x,y,s=.8)=>({img:'bug',hap:'bug.h',x,y,s,keep:1});
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
const clouds=(A,list)=>list.forEach(([n,x,y,s])=>A.sc(n,'cloud',x+Math.sin(A.t*.1+y)*24,y,s,{hop:10,fx:'puff',say:'雲慢慢飄過去。'}));
const sunT=(A,x,y,s=1)=>{A.sc('sun','sun.c',x,y,s,{say:'太陽亮亮的。',fx:'bell',hop:10});};
// 貼紙從原位飛或走到別處，之後點它在新地方演
const move=(A,id,t0,t1,to,o={})=>{const q=A.q(id),f=A.f;q.after=null;
 if(f<t0||!A.on(id)){A.item(id,{id:o.id||0,dx:o.dx0||0,dy:o.dy0||0});return false;}
 const k=ss(t0,t1,f),x=lerp(q.x,to.x,k),y=lerp(q.y,to.y,k),s=lerp(q.s,to.s,k),going=f<t1;
 const img=going&&o.walk?(Math.sin(f*11)>0?o.walk[0]:o.walk[1]):(o.egg||o.end);
 A.put(img,x,y-(going&&o.walk?Math.abs(Math.sin(f*11))*10:0)-(o.arc?Math.sin(k*Math.PI)*o.arc:0),s,0,s,o.sx?o.sx*s:s);q.after=()=>({img:o.end,x:to.x,y:to.y,s:to.s});return true;};
const BK_={side:'#ead7b6',tray:'#a9c4be',pages:[
// 1 兩座山
{bg:'bg.1',FT:6,sk:SP(668,1002,.7),
 st:{isr:S('is.standL',722,972,.56,seq([.3,'hey',300],[1.2,'hey',360])),tent:S('tent',904,836,.66,seq([.3,'puff'],[1.6,'puff']),{ts:1.1}),brook:S('brook',1050,978,.7,seq([.3,'water'],[1.2,'blip']),{ts:1.1}),phil:S('ph.stand',1260,974,.56,seq([.3,'hey',220],[1.2,'hey',190]))},
 fgo:()=>{play('hey',340);later(.8,()=>play('hey',200));later(1.8,()=>play('hey',380));later(2.6,()=>play('hey',180));later(3.6,()=>play('water'));later(5,()=>play('win'));},
 draw(A){const i=A.e('isr'),t=A.e('tent'),b=A.e('brook'),p=A.e('phil'),f=A.f;
  clouds(A,[['c1',860,215,.5],['c2',1210,290,.36]]);sunT(A,1280,150,.9);
  A.item('tent',{id:m(t,.3,2.2)?'tent.a':m(f,2.4,4.6)?'tent.a':0});
  A.item('brook',{id:flip(b,['brook.a',0],.3,2.3,7)||flip(f,['brook.a',0],3.4,5.4,7)});A.seek();
  A.item('isr',{id:flip(i,['is.wave','is.stand'],.3,2.3,6)||(m(f,.2,1.6)?'is.wave':m(f,1.6,3)?'is.look':f>=3?'is.standL':0),dy:-hopA(f,.2,1.6,2,22)});
  A.item('phil',{id:flip(p,['ph.shout','ph.stand'],.3,2.3,6)||(m(f,.9,2.4)?'ph.shout':m(f,2.4,3.6)?'ph.standL':0),dy:-hopA(f,.9,2.4,2,22)});}},
// 2 巨人出來了
{bg:'bg.2',FT:7,sk:SP(664,1003,.6),
 st:{saul:S('sa.stand',724,974,.54,seq([.3,'hey',260],[1.2,'hey',220])),scared:S('duo.stand',884,968,.46,seq([.3,'hey',600],[1,'hey',560])),bearer:S('br.stand',1052,984,.52,seq([.3,'clank'],[1.2,'wood',200])),gol:S('gol.stand',1228,974,.68,seq([.3,'dong'],[1,'hey',120]))},
 fgo:()=>{play('dong');later(1.2,()=>play('hey',110));later(2,()=>play('dong'));later(2.9,()=>play('dong'));later(3.6,()=>play('hey',600));later(5.6,()=>play('win'));},
 draw(A){const s=A.e('saul'),sc=A.e('scared'),br=A.e('bearer'),g=A.e('gol'),f=A.f;
  clouds(A,[['c1',830,250,.42]]);sunT(A,1000,130,1.05);
  tap(A,'eagle',sway(A,4)>0?'eagle':'eagle.a',720+sway(A,.7,20),340,.6,'老鷹飛得好高。',['tweet'],{hop:20});
  const stomp=hopA(f,.3,.9,1,34)+hopA(f,1.9,2.5,1,30)+hopA(f,2.8,3.4,1,30),shake=wig(f,.9,1.3,6,6)+wig(f,2.5,2.9,6,6)+wig(f,3.4,3.8,6,6);
  A.item('saul',{id:m(s,.3,2.3)?'sa.worry':m(f,1,3.6)?'sa.look':f>=3.6?'sa.worry':0,dx:shake*.6});
  A.item('scared',{id:flip(sc,['duo.scare','duo.scare2'],.3,2.3,8)||flip(f,['duo.scare','duo.scare2'],.9,5,6)||(f>=5?'duo.scare':0),dx:wig(sc,.3,2.2,14,6)+shake});A.seek();
  A.item('bearer',{id:flip(br,['br.up','br.stand'],.3,2.3,5)||(m(f,1.2,4)?'br.up':0)});
  if(f>=.9&&f<4.6){fade(A,1-Math.abs(f-2.4)/2.2,()=>A.put('dust',1228,968,.42));}
  A.item('gol',{id:m(g,.3,2.3)?'gol.shout':m(f,.2,1.8)?'gol.shake':m(f,1.8,4.8)?'gol.shout':f>=4.8?'gol.point':0,dy:-stomp-hopA(g,.3,.9,1,30)});}},
// 3 放羊的大衛
{bg:'bg.3',FT:6.6,sk:SP(664,1000,.7),
 st:{david:S('d.stand',738,976,.68,seq([.3,'note',660],[1.1,'note',784]),{ts:1.05}),lamb:S('lamb',904,980,.74,seq([.3,'hey',640],[1.3,'hey',600]),{ts:1.1}),jesse:S('je.stand',1074,974,.54,seq([.3,'hey',210],[1.2,'hey',240])),food:S('food',1250,988,.82,seq([.3,'hop'],[1,'hop']),{ts:1.1})},
 fgo:()=>{play('hey',230);later(1,()=>play('hop'));later(1.8,()=>play('pop'));later(2.6,()=>play('hey',640));later(3.6,()=>play('note',784));later(5.2,()=>play('win'));},
 draw(A){const d=A.e('david'),l=A.e('lamb'),j=A.e('jesse'),fd=A.e('food'),f=A.f;
  clouds(A,[['c1',920,230,.46],['c2',1220,330,.34]]);sunT(A,720,140,.9);
  tap(A,'bfly',sway(A,6)>0?'bfly':'bfly.a',990+sway(A,.9,26),470+sway(A,1.7,14),.9,'蝴蝶飛呀飛。',['tweet'],{hop:24});
  tap(A,'olive','olives',690,640,.8,'橄欖樹上有小果子。',['blip'],{swing:14});
  const got=f>=1.9&&A.on('food');
  A.item('david',{id:flip(d,[got?'d.basket2':'d.wave',got?'d.basket':'d.wave2'],.3,2.3,6)||(got?(m(f,2.4,5.6)?'d.basket2':'d.basket'):0),dy:-hopA(f,2.4,3.4,2,20)});A.seek();
  A.item('lamb',{id:m(l,.3,2.2)?'lamb.jump':m(f,2.4,5)?(Math.sin(f*7)>0?'lamb.jump':'lamb.happy'):f>=5?'lamb.happy':0,dy:-hopA(l,.3,2.2,3,44)-hopA(f,2.4,5,4,40)});
  A.item('jesse',{id:flip(j,['je.call','je.call2'],.3,2.3,6)||flip(f,['je.call','je.call2'],.2,1.8,5)||(m(f,1.8,3.4)?'je.nod':f>=3.4?'je.call':0)});
  const q=A.q('food');q.after=null;
  if(f>=.9&&A.on('food')&&A.on('david')){const k=ss(.9,1.9,f);if(f<1.9)A.put('food',lerp(1250,792,k),lerp(988,902,k)-Math.sin(k*Math.PI)*260,lerp(.82,.56,k));q.after=()=>({img:'food',x:792,y:902,s:.56});}
  else A.item('food',{id:flip(fd,['food.a',0],.3,2,8),dy:-hopA(fd,.3,1.6,2,22)});}},
// 4 來到軍營
{bg:'bg.4',FT:6.6,sk:SP(1340,1000,.7),
 st:{david:S('d.basket',738,976,.66,seq([.3,'note',660],[1.1,'note',880]),{ts:1.05}),keeper:S('kp.stand',890,970,.53,seq([.3,'hey',260],[1.2,'hey',300])),eliab:S('el.stand',1064,976,.54,seq([.3,'hey',330],[1.2,'hey',280])),runners:S('duo.run',1246,970,.45,seq([.3,'wood',200],[.6,'wood',240],[.9,'wood',200]))},
 fgo:()=>{play('hey',300);later(1.2,()=>play('hop'));later(2.2,()=>play('dong'));[2.8,3.1,3.4,3.7,4].forEach(t=>later(t,()=>play('wood',220)));later(5.4,()=>play('win'));},
 draw(A){const d=A.e('david'),k=A.e('keeper'),el=A.e('eliab'),r=A.e('runners'),f=A.f;
  clouds(A,[['c1',1010,120,.4]]);
  tap(A,'fire',sway(A,9)>0?'fire':'fire.a',975,806,.72,'營火暖暖的。',['puff'],{hop:8});
  tap(A,'flag',sway(A,4)>0?'flag':'flag.a',1180,470,.9,'旗子飄啊飄。',['puff'],{hop:14});
  A.put('baggage',962,902,.62);
  const put_=f>=1&&A.on('david');
  A.item('keeper',{id:flip(k,['kp.wave','kp.wave2'],.3,2.3,6)||(m(f,.6,2.2)?'kp.take':f>=2.2?'kp.stand':0)});
  A.item('david',{id:m(d,.3,2.3)?(put_?'d.wave':'d.basket2'):put_?(f<2.6?'d.ask2':'d.stand'):0,dy:-hopA(d,.3,1.4,2,20)});
  if(put_){const x=lerp(786,828,ss(1,1.8,f)),y=lerp(904,968,ss(1,1.8,f));A.put('food',x,y-Math.sin(ss(1,1.8,f)*Math.PI)*90,.54);}
  A.item('eliab',{id:m(el,.3,2.3)?'el.wow':m(f,.4,2.4)?'el.wow':f>=2.4?'el.stand':0,dy:-hopA(el,.3,1,1,20)});A.seek();
  if(m(f,2.2,5.6))fade(A,1-Math.abs(f-3.6)/1.9,()=>A.put('dust',1270,968,.4));
  move(A,'runners',2.6,4.8,{x:1300,y:700,s:.24},{walk:['duo.run1','duo.run2'],end:'duo.run',egg:flip(r,['duo.run1','duo.run2'],.3,2.2,9),id:flip(r,['duo.run1','duo.run2'],.3,2.2,9),dx0:wig(r,.3,2.2,2,46)});}},
// 5 哥哥生氣了
{bg:'bg.5',FT:6.4,sk:SP(664,1000,.7),
 st:{david:S('d.stand',736,976,.68,seq([.3,'note',660],[1.1,'note',880]),{ts:1.05}),eliab:S('el.hips',904,976,.56,seq([.3,'hey',200],[1.2,'hey',180])),talk:S('talk.a',1118,972,.47,seq([.3,'hey',420],[.8,'hey',460],[1.3,'hey',400])),flock:S('flock',1150,420,.8,seq([.3,'hey',640],[1.2,'hey',600]),{ts:.95})},
 fgo:()=>{play('hey',520);later(1.1,()=>play('hey',200));later(2.2,()=>play('hey',640));later(3,()=>play('hop'));later(3.8,()=>play('hey',600));later(5.2,()=>play('win'));},
 draw(A){const d=A.e('david'),el=A.e('eliab'),t=A.e('talk'),fl=A.e('flock'),f=A.f;
  clouds(A,[['c1',800,200,.4]]);sunT(A,1300,150,.85);
  tap(A,'pot','pot',1304,992,.6,'大鍋子咕嚕咕嚕。',['gulu'],{swing:6});
  tap(A,'flag',sway(A,4)>0?'flag':'flag.a',690,566,.8,'旗子飄啊飄。',['puff'],{hop:14});
  if(A.on('flock'))[[792,656,9],[858,598,14],[944,540,20]].forEach(([x,y,r])=>A.put('dot.w',x,y,r/20));
  A.item('flock',{id:flip(fl,['flock.a','flock.b'],.3,2.3,6)||flip(f,['flock.a','flock.b'],2.2,5,5),dy:(f>=0?sway(A,1.8,5):0)-hopA(fl,.3,1.4,2,14)});
  A.item('david',{id:m(d,.3,2.3)?'d.ask':m(f,.2,1.8)?'d.ask':m(f,1.8,3)?'d.ask2':f>=3?'d.ask2':0});
  A.item('eliab',{id:flip(el,['el.point','el.hips'],.3,2.3,4)||(m(f,.9,2.4)?'el.point':m(f,2.4,5)?'el.huff':f>=5?'el.hips':0),dx:wig(f,.9,1.6,6,5)});A.seek();
  A.item('talk',{id:flip(t,['talk.b','talk.a'],.3,2.3,5)||flip(f,['talk.c','talk.b'],.6,4,3)||(f>=4?'talk.c':0)});}},
// 6 大衛說我去
{bg:'bg.6',FT:6.2,sk:SP(1340,1000,.7),
 st:{spears:S('sr',726,972,.68,seq([.3,'wood',300],[.9,'wood',340]),{ts:1.05}),saul:S('sa.stand',886,974,.54,seq([.3,'hey',220],[1.2,'hey',200])),david:S('d.stand',1060,976,.68,seq([.3,'note',660],[1.1,'note',880]),{ts:1.05}),stand:S('rk',1244,974,.82,seq([.3,'clank'],[1.2,'bell']),{ts:1.05})},
 fgo:()=>{play('note',660);later(1,()=>play('note',880));later(2,()=>play('clank'));later(3,()=>play('hey',220));later(4,()=>play('hey',190));later(5,()=>play('win'));},
 draw(A){const sp=A.e('spears'),s=A.e('saul'),d=A.e('david'),k=A.e('stand'),f=A.f;
  tap(A,'lamp1',sway(A,7)>0?'lamp':'lamp.a',800,452,.6,'小油燈亮亮的。',['bell'],{hop:10});
  tap(A,'bird','dove',1060,618,.55,'小鳥在帳篷外面。',['tweet'],{hop:16});
  A.item('spears',{id:flip(sp,['sr.a',0],.3,2,7),r:wig(sp,.3,1.8,6,3)});
  A.item('stand',{id:flip(k,['rk.a',0],.3,2.3,5)||(m(f,2,4)?'rk.a':0),r:wig(k,.3,2,4,3)});A.seek();
  A.item('saul',{id:flip(s,['sa.no','sa.no2'],.3,2.3,6)||flip(f,['sa.no','sa.no2'],3,4.8,5)||(m(f,1,3)?'sa.look':f>=4.8?'sa.no':0)});
  A.item('david',{id:m(d,.3,2.3)?'d.chest':m(f,.2,2.2)?'d.brave2':m(f,2.2,4)?'d.chest':f>=4?'d.brave2':0,dy:-hopA(f,.2,.9,1,24)});}},
// 7 獅子和熊
{bg:'bg.7',FT:6.8,sk:SP(662,1002,.7),
 st:{lion:S('lion',770,972,.62,seq([.3,'hey',130],[1,'hey',110]),{ts:1}),david:S('d.brave',944,976,.68,seq([.3,'note',660],[1.1,'note',880]),{ts:1.05}),lamb:S('lamb.sad',1088,982,.68,seq([.3,'hey',680],[1.2,'hey',720]),{ts:1.15}),bear:S('bear',1254,976,.6,seq([.3,'hey',100],[1.1,'hey',90]),{ts:1})},
 fgo:()=>{play('note',660);later(1,()=>play('hey',130));later(1.6,()=>play('hey',95));later(2.6,()=>{play('wood',220);});[2.9,3.2,3.5,3.8].forEach(t=>later(t,()=>play('wood',240)));later(4.4,()=>play('hey',720));later(5.6,()=>play('win'));},
 draw(A){const l=A.e('lion'),d=A.e('david'),lm=A.e('lamb'),b=A.e('bear'),f=A.f;
  tap(A,'s1','star',1000,200,.6+sway(A,2.4,.05),'星星眨眨眼。',['note',1047],{hop:12});
  tap(A,'s2','star',760,330,.46+sway(A,3,.05),'天上一顆小星星。',['note',880],{hop:12});
  tap(A,'dove','dove',830,676,.6,'小鳥停在石頭上。',['tweet'],{hop:20});
  A.item('david',{id:m(d,.3,2.3)?'d.brave2':m(f,.2,4.6)?'d.brave2':f>=4.6?'d.stand':0,dy:-hopA(f,1.8,2.6,1,22)});
  A.item('lamb',{id:m(lm,.3,2.2)?'lamb.jump':f>=4.4?(f<6.4&&Math.sin(f*7)>0?'lamb.jump':'lamb.happy'):0,dy:-hopA(lm,.3,2.2,3,40)-hopA(f,4.4,6.4,4,40)});A.seek();
  move(A,'lion',2.6,4.4,{x:700,y:716,s:.24},{walk:['lion.run','lion.run'],end:'lion.run',sx:-1,egg:m(l,.3,2.2)?'lion.roar':0,id:flip(l,['lion.roar',0],.3,2.3,4)||(m(f,.8,2.6)?'lion.roar':0),dy0:-hopA(l,.3,1,1,16)});
  move(A,'bear',2.9,4.7,{x:1306,y:722,s:.22},{walk:['bear.run','bear.run'],end:'bear.run',id:flip(b,['bear.roar',0],.3,2.3,4)||(m(f,1.4,2.9)?'bear.roar':0)});}},
// 8 盔甲太重了
{bg:'bg.8',FT:7.2,sk:SP(664,1000,.7),
 st:{saul:S('sa.stand',728,974,.54,seq([.3,'hey',220],[1.2,'hey',240])),david:S('d.stand',888,976,.68,seq([.3,'note',660],[1.1,'note',784]),{ts:1.05}),helmet:S('hm',1040,988,.8,seq([.3,'clank'],[1.4,'wood',200]),{ts:1.1}),armor:S('am',1170,974,.76,seq([.3,'rattle'],[1.3,'clank']),{ts:1.05}),sword:S('swd',1296,972,.8,seq([.3,'wood',260],[1,'wood',300]),{ts:1.05})},
 fgo:()=>{play('hey',240);later(.8,()=>play('puff'));later(1.5,()=>play('clank'));[2.2,2.9,3.6].forEach(t=>later(t,()=>play('dong')));later(4.4,()=>play('puff'));later(5.2,()=>play('clank'));later(6,()=>play('win'));},
 draw(A){const s=A.e('saul'),d=A.e('david'),h=A.e('helmet'),am=A.e('armor'),sw=A.e('sword'),f=A.f;
  tap(A,'lamp1',sway(A,7)>0?'lamp':'lamp.a',760,520,.55,'小油燈亮亮的。',['bell'],{hop:10});
  tap(A,'bird','dove',1096,388,.5,'小鳥飛過帳篷口。',['tweet'],{hop:18});
  A.item('saul',{id:m(s,.3,2.3)?'sa.give':m(f,.2,1.6)?'sa.give':m(f,1.6,4)?'sa.look':f>=4?'sa.go':0});
  const on=m(f,1.5,4.4)&&A.on('david'),gone=m(f,.7,5.3);
  const fly=(img,x0,y0,s0,x1,y1,s1,a,b,arc)=>{const k=ss(a,b,f);A.put(img,lerp(x0,x1,k),lerp(y0,y1,k)-Math.sin(k*Math.PI)*arc,lerp(s0,s1,k));};
  A.item('helmet',{id:gone?'hm.bare':flip(h,['hm.a',0],.3,2.3,3)});
  A.item('armor',{id:gone?'am.bare':flip(am,['am.a',0],.3,2.3,7),r:gone?0:wig(am,.3,2,6,3)});
  A.seek();
  A.item('sword',{id:flip(sw,['swd.a',0],.3,2,6)});
  const q=A.q('david');q.after=null;
  if(on){const w=Math.sin((f-1.5)*4.4);A.put(w>0?'d.armor':'d.armor2',888+Math.sin((f-1.5)*2.2)*34,976,.68,w*5);}
  else A.item('david',{id:m(d,.3,2.3)?'d.ask':m(f,.2,1.5)?'d.ready':m(f,4.4,5.6)?'d.ask2':f>=5.6?'d.stand':0});
  // 銅盔和鎧甲飛過去穿上，走兩步再脫下放回去
  if(m(f,.7,1.5)){fly('helmet.fly',1040,840,.8,888,700,.64,.7,1.5,150);fly('armor.fly',1170,870,.76,888,858,.66,.7,1.5,120);}
  if(m(f,4.4,5.3)){fly('helmet.fly',888,700,.64,1040,840,.8,4.4,5.3,150);fly('armor.fly',888,858,.66,1170,870,.76,4.4,5.3,120);}}},
// 9 五顆石子
{bg:'bg.9',FT:6.8,sk:SP(1190,800,.58),
 st:{david:S('d.kneel',732,978,.68,seq([.3,'dip'],[1.1,'note',784]),{ts:1}),stones:S('sts',884,992,.68,seq([.3,'wood',500],[.6,'wood',560],[.9,'wood',620],[1.2,'wood',680],[1.5,'wood',740]),{ts:1.1}),bag:S('pbag',1028,988,.82,seq([.3,'hop'],[1,'blip']),{ts:1.05}),sling:S('sling',1160,986,.82,seq([.3,'blow'],[1,'blow']),{ts:1.05}),staff:S('staff',1300,988,.82,seq([.3,'wood',260],[.9,'wood',300]),{ts:1.05})},
 fgo:()=>{[0,1,2,3,4].forEach(i=>later(.5+i*.75,()=>play('note',523+i*88)));later(5,()=>play('hop'));later(5.8,()=>play('win'));},
 draw(A){const d=A.e('david'),st=A.e('stones'),b=A.e('bag'),sl=A.e('sling'),sf=A.e('staff'),f=A.f;
  clouds(A,[['c1',1080,212,.44]]);sunT(A,1290,140,.85);
  tap(A,'fish','fish',840+sway(A,.7,34),800,.7,'小魚游呀游。',['dip'],{hop:40});
  tap(A,'dfly','dfly',1050+sway(A,1.3,30),500+sway(A,2.1,14),.9,'蜻蜓停在半空中。',['squeak'],{hop:30});
  const T=i=>.5+i*.75,out=f<0?0:[0,1,2,3,4].filter(i=>f>=T(i)).length,inn=f<0?0:[0,1,2,3,4].filter(i=>f>=T(i)+.6).length;
  A.item('david',{id:m(d,.3,2.3)?'d.kneel2':f>=0?(f<4.6&&Math.sin(f*8.4)>0?'d.kneel2':f>=5.2?'d.kneel2':'d.kneel'):0});
  A.item('stones',{id:f>=0&&out?'sts.'+(5-out):flip(st,['sts.a','sts.b'],.3,.9,9)||flip(st,['sts.c','sts'],.9,1.6,6)});
  A.item('bag',{id:inn?'pbag.'+inn:m(b,.3,2)?'pbag.a':0,dy:-hopA(b,.3,1.4,2,22)-hopA(f,4.6,5.6,2,22)});A.seek();
  A.item('sling',{id:flip(sl,['sling.a','sling.b'],.3,2.3,9)});
  A.item('staff',{id:flip(sf,['staff.a','staff.b'],.3,2,6)});
  if(f>=0)for(let i=0;i<5;i++){const k=(f-T(i))/.6;if(k>0&&k<1)A.put('pebble',lerp(821+i*32,1028,k),lerp(968,902,k)-Math.sin(k*Math.PI)*170,.46);}}},
// 10 面對巨人
{bg:'bg.10',FT:7,sk:SP(664,1000,.7),
 st:{david:S('d.brave',734,980,.68,seq([.3,'note',660],[1.1,'note',880]),{ts:1.05}),watch:S('is.standL',872,912,.45,seq([.3,'hey',360],[1.1,'hey',420])),bearer:S('br.stand',1046,984,.53,seq([.3,'wood',200],[1.2,'clank'])),gol:S('gol.stand',1226,976,.68,seq([.3,'hey',130],[.7,'hey',120],[1.1,'hey',110]))},
 fgo:()=>{play('hey',120);later(.8,()=>play('hey',100));later(2,()=>play('note',659));later(2.6,()=>play('note',784));later(3.2,()=>play('note',988));later(3.8,()=>play('bell'));later(5.8,()=>play('win'));},
 draw(A){const d=A.e('david'),w=A.e('watch'),br=A.e('bearer'),g=A.e('gol'),f=A.f;
  clouds(A,[['c1',760,330,.4]]);sunT(A,1000,150,.95);
  tap(A,'eagle',sway(A,4)>0?'eagle':'eagle.a',1120+sway(A,.7,24),320,.6,'老鷹飛過山谷。',['tweet'],{hop:20});
  if(f>=1.8){const k=ss(1.8,3,f);fade(A,k,()=>{A.put('glow',734,720,1.3);A.put('glow',734,500,.7);});[[668,560],[810,520],[742,430]].forEach(([x,y],i)=>fade(A,ss(2.2+i*.4,2.8+i*.4,f),()=>A.put('star',x,y+sway(A,2+i,6),.6)));}
  A.item('watch',{id:flip(w,['is.cheer','is.stand'],.3,2.3,6)||(m(f,3,5)?'is.look':f>=5?'is.cheer':0),dy:-hopA(f,5,6.4,3,20)});
  A.item('david',{id:m(d,.3,2.3)?'d.sky':m(f,.2,1.8)?'d.brave':m(f,1.8,5)?'d.sky':f>=5?'d.brave2':0});A.seek();
  A.item('bearer',{id:flip(br,['br.peek','br.peek2'],.3,2.3,4)||(m(f,.2,2)?'br.up':m(f,2,6)?'br.peek':0)});
  A.item('gol',{id:flip(g,['gol.laugh','gol.shake'],.3,2.3,4)||flip(f,['gol.laugh','gol.shake'],.1,1.8,4)||(m(f,1.8,3.4)?'gol.point':f>=3.4?'gol.huh':0),dy:-hopA(g,.3,1.5,3,12)-hopA(f,.1,1.8,3,12)});}},
// 11 石子飛出去
{bg:'bg.11',FT:7,sk:SP(664,1000,.7),
 st:{david:S('d.sling',736,980,.68,seq([.3,'blow'],[.8,'blow'],[1.3,'blow']),{ts:1.05}),stone:S('fly',886,640,.8,seq([.3,'blow'],[1.2,'blip']),{ts:1}),bearer:S('br.stand',1030,984,.5,seq([.3,'hey',260],[1.2,'hey',300])),gol:S('gol.stand',1212,976,.68,seq([.3,'hey',130],[1.1,'dong']))},
 fgo:()=>{[.1,.6,1.1,1.5].forEach(t=>later(t,()=>play('blow')));later(2,()=>play('pop'));later(2.7,()=>play('dong'));later(3.5,()=>play('creak'));later(4.4,()=>{play('dong');play('puff');});later(5.8,()=>play('win'));},
 draw(A){const d=A.e('david'),st=A.e('stone'),br=A.e('bearer'),g=A.e('gol'),f=A.f;
  clouds(A,[['c1',830,260,.42]]);sunT(A,1000,200,1);
  tap(A,'liz',sway(A,2.2)>.7?'liz.a':'liz',668,862,.55,'小蜥蜴探頭看。',['squeak'],{hop:12});
  A.item('david',{id:flip(d,['d.spin1','d.spin2'],.3,2.3,12)||(f>=0?(f<2?['d.spin1','d.spin2','d.spin3'][Math.floor(f*9)%3]:f<3.6?'d.throw':f<5.2?'d.ready':'d.wave'):0)});
  A.item('bearer',{id:flip(br,['br.peek','br.peek2'],.3,2.3,4)||(m(f,2.6,4.4)?'br.peek2':f>=4.4?'br.peek':0),dy:-hopA(f,4.4,5,1,28)});
  // 小石子：從原位飛到巨人的銅盔上，再掉到地上
  const q=A.q('stone');q.after=null;
  if(f>=2&&A.on('stone')){const a=ss(2,2.7,f),b=ss(2.7,3.4,f);const x=f<2.7?lerp(886,1184,a):lerp(1184,930,b),y=f<2.7?lerp(640,492,a)-Math.sin(a*Math.PI)*90:lerp(492,968,b)-Math.sin(b*Math.PI)*80;A.put(f<2.7?'fly':'pebble',x,y,f<2.7?.8:.62);q.after=()=>({img:'pebble',x:930,y:968,s:.62});}
  else A.item('stone',{id:flip(st,['fly.a',0],.3,2.3,9),dx:wig(st,.3,2,2,40),dy:wig(st,.3,2,4,30)+(f>=0?0:sway(A,2,4))});
  // 巨人：往旁邊倒到石壁後面，只看得到腳
  const qg=A.q('gol');qg.after=null;const k=f<3.5?0:Math.pow(clamp((f-3.5)/.9),2);
  if(f>=2.7&&A.on('gol')){const x=lerp(1212,1190,k),y=lerp(976,908,k),r=90*k;
   if(k<.55)A.put(f<3.5?'gol.huh':'gol.huh',x+wig(f,2.7,3.5,5,10),y,.68,r);else A.put('gol.legs',x,y-hopA(f,4.4,4.8,1,14),.68,r);
   qg.after=()=>({img:'gol.legs',x:1190,y:960,s:.68});}
  else A.item('gol',{id:flip(g,['gol.shake','gol.stand'],.3,2.3,6),dy:-hopA(g,.3,1.4,2,16)});
  A.put('cliff',1384,1012);A.seek();
  if(m(f,2.65,3.2))fade(A,1-(f-2.65)/.55,()=>A.put('boom',1184,492,.8));
  if(m(f,4.35,6.4))fade(A,1-(f-4.35)/2,()=>A.put('dust',1270,976,.7+(f-4.35)*.14));
  if(f>=7&&g>0)fade(A,1-g/2.4,()=>A.put('dust',1210,976,.4+g*.1));}},
// 12 大家歡呼
{bg:'bg.12',FT:7,sk:SP(664,1000,.7),
 st:{saul:S('sa.stand',728,974,.54,seq([.3,'hey',260],[1.2,'hey',300])),david:S('d.win',896,978,.68,seq([.3,'note',784],[1.1,'note',1047]),{ts:1.05}),cheer:S('duo.cheer',1070,972,.45,seq([.3,'hey',420],[.9,'hey',480])),flee:S('flee.stand',1256,968,.44,seq([.3,'wood',220],[.6,'wood',260],[.9,'wood',220]))},
 fgo:()=>{play('hey',440);later(.8,()=>play('hey',520));[1.2,1.5,1.8,2.1,2.4].forEach(t=>later(t,()=>play('wood',230)));later(3,()=>play('laugh'));later(3.8,()=>play('bell'));later(4.6,()=>play('note',1047));later(5.6,()=>play('win'));},
 draw(A){const s=A.e('saul'),d=A.e('david'),c=A.e('cheer'),fl=A.e('flee'),f=A.f;
  tap(A,'s1','star',1000,300,.55+sway(A,2.4,.05),'天上有顆亮星星。',['note',1047],{hop:12});
  tap(A,'dove','dove',760,500,.6,'小鳥也來看熱鬧。',['tweet'],{hop:22});
  A.item('saul',{id:flip(s,['sa.clap','sa.stand'],.3,2.3,9)||flip(f,['sa.clap','sa.joy'],2.4,6.4,7)||(f>=6.4?'sa.joy':0),dy:-hopA(f,3,6.2,4,18)});
  A.item('david',{id:flip(d,['d.win2','d.win'],.3,2.3,4)||(m(f,1,6)?'d.win2':f>=6?'d.win2':0),dy:-hopA(f,2,6,5,26)});A.seek();
  A.item('cheer',{id:flip(c,['duo.cheer','duo.cheer2'],.3,2.3,7)||flip(f,['duo.cheer2','duo.cheer'],.2,6,6),dy:-hopA(c,.3,2,3,32)-hopA(f,.2,6,8,32)});
  move(A,'flee',1,3.4,{x:1296,y:640,s:.2},{walk:['flee.run1','flee.run2'],end:'flee.run1',id:flip(fl,['flee.run1','flee.run2'],.3,2.3,9)||(m(f,.2,1)?'flee.look':0),dx0:wig(fl,.3,2.3,2,36)});
  if(f>=3){const k=ss(3,4,f);for(let i=0;i<26;i++){const x=650+(i*173)%720,v=70+(i%5)*16,y=((f*v+i*137)%760)+180;fade(A,k*(f>9?Math.max(0,1-(f-9)):1),()=>A.put(i%2?'petal':'petal.y',x+Math.sin(f*2+i)*16,y,1,f*60+i*30));}}}}
]};BOOK(BK_);}

START();
