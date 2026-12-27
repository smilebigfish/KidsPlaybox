// 《北風和太陽》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0;
const wig=(e,a,b,n,h)=>e>a&&e<b?Math.sin((e-a)/(b-a)*Math.PI*n)*h:0;
const flip=(e,n,a,b,r=9)=>m(e,a,b)?(Math.sin((e-a)*r)>=0?n[0]:n[1]):0;
const fade=(A,a,f)=>{if(a<=.01)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const seq=(...l)=>()=>l.forEach(([t,...a])=>later(t,()=>play(...a)));
const S=(img,x,y,s,go,o={})=>({img,x,y,s,go,T:2.6,...o});
const SN=(x,y,s=.7)=>({img:'snail',hap:'snail.h',x,y,s,keep:1});
const tap=(A,n,id,x,y,s,say,fx,o={})=>A.sc(n,id,x,y,s,{say,fx,...o});
const sway=(A,k=1.4,a=1)=>Math.sin(A.t*k)*a;
const clouds=(A,list)=>list.forEach(([n,x,y,s,id='cloud'])=>A.sc(n,id,x+Math.sin(A.t*.1+y)*18,y,s,{hop:10,fx:'puff',say:'雲慢慢飄過去。'}));
const hide=(A,x,y,s=.8)=>A.sc('peek','sun.peek',x,y,s,{say:'太陽躲在雲後面，等著呢。',fx:'bell',hop:12});
// 北風：吸一口氣、吹出去。finId 是沒在演時的樣子；fb 是全部貼好時正在吹哪一張
const wind=(A,finId,fb,o={})=>{const q=A.q('wind'),e=A.e('wind'),f=A.f;if(!A.on('wind')){A.item('wind');return;}
 const ei=m(e,.25,.75),eb=m(e,.75,2.2),id=ei?'nw.in':eb?(o.egg||'nw.blow'):fb||finId,blowing=eb||(fb&&/blow|soft/.test(fb)),dy=sway(A,1.5,6),dir=o.dir||1;
 if(blowing){const t=eb?(e-.75):f,a=eb?hump(.75,.95,1.9,2.2,e):1,k=(t*1.3)%1;
  fade(A,a,()=>A.put(Math.sin(t*9)>0?'gust':'gust.a',q.x+dir*(20+k*44)*q.s,q.y+(48+k*16)*q.s+dy,q.s,0,q.s,dir*q.s*(.85+k*.3)));}
 A.item('wind',{id,dx:blowing?Math.sin((eb?e:f)*26)*3:0,dy,k:1+(ei?ss(.25,.75,e)*.08:0)+(eb?.08*(1-ss(1.8,2.2,e)):0)});};
// 太陽：只有光芒轉，臉不轉
const sun=(A,finFace,o={})=>{const q=A.q('sun'),e=A.e('sun'),f=A.f;if(!A.on('sun')){A.item('sun');return;}
 const rot=(e>=0&&e<2.5?ss(0,2.5,e)*60:0)+(f>=0?Math.min(f,A.p.FT)*(o.spin??10):0),grow=1+arc(.2,2.4,e)*.12+(o.grow||0),y=q.y-hopY(q);
 if(o.glow>0)fade(A,o.glow,()=>A.put('glow',q.x,q.y,q.s*(1.5+o.glow*.5)));
 A.put('su.r',q.x,y,q.s*grow,rot);A.item('sun',{id:flip(e,['su.wink','su.happy'],.3,2.3,4)||finFace||'su.smile'});};
// 貼紙從原位走到別處，之後點它在新地方演
const move=(A,id,t0,t1,to,o={})=>{const q=A.q(id),f=A.f;q.after=null;
 if(f<t0||!A.on(id)){A.item(id,{id:o.id||0,dx:o.dx0||0,dy:o.dy0||0});return false;}
 const k=ss(t0,t1,f),x=lerp(q.x,to.x,k),y=lerp(q.y,to.y,k),s=lerp(q.s,to.s,k),going=f<t1;
 const img=going&&o.walk?(Math.sin(f*11)>0?o.walk[0]:o.walk[1]):(o.egg||o.end);
 A.put(img,x,y-(going&&o.walk?Math.abs(Math.sin(f*11))*10:0),s);q.after=()=>({img:o.end,x:to.x,y:to.y,s:to.s});return true;};
// 飛起來的葉子：從左往右飄過
const leaves=(A,a,y0,h,n=14)=>{if(a<=0)return;fade(A,a,()=>{for(let i=0;i<n;i++){const t=A.f*(170+(i%4)*46)+i*131,x=620+t%800,y=y0+(i*97)%h+Math.sin(A.f*4+i)*26;A.put(i%2?'leaf.a':'leaf.b',x,y,.9+(i%3)*.2,t*.9+i*40);}});};
const blowF=(f,a,b)=>m(f,a,a+.5)?'nw.in':m(f,a+.5,b)?(Math.sin(f*5)>0?'nw.blow':'nw.blow2'):0;
const BK_={side:'#ead7b6',tray:'#b5cdc8',pages:[
// 1 天上的鄰居
{bg:'bg.1',FT:6.6,sk:SN(1000,1001),
 st:{wind:S('nw.smile',776,330,.62,seq([.25,'puff'],[.75,'blow'],[1.4,'blow']),{ts:1}),sun:S('su.full',1228,306,.62,seq([.3,'bell'],[1.2,'note',880]),{ts:1}),mill:S('mill.full',762,984,.8,seq([.3,'creak'],[1.1,'wood',300]),{ts:1}),sunf:S('sf.a',1236,990,.94,seq([.3,'note',660],[.9,'note',880]),{ts:1})},
 fgo:()=>{play('puff');later(.6,()=>play('blow'));later(1.4,()=>play('creak'));later(2.2,()=>play('blow'));later(3.3,()=>play('bell'));later(4.2,()=>play('note',880));later(5.6,()=>play('win'));},
 draw(A){const mi=A.e('mill'),sf=A.e('sunf'),f=A.f,q=A.q('mill');
  clouds(A,[['c1',690,170,.4],['c2',1070,180,.45]]);
  tap(A,'fly',sway(A,8)>0?'fly':'fly.a',1000+sway(A,.7,50),470+sway(A,1.6,12),.9,'小鳥飛過天空。',['tweet'],{hop:22});
  wind(A,'nw.happy',blowF(f,.2,3.4));sun(A,f>=3.2?'su.happy':0,{glow:f>=0?ss(3,3.8,f)*.8:0});
  if(A.on('mill')){const y=q.y-hopY(q),rot=(mi>=0?ss(.2,2.4,mi)*360:0)+(f>=0?ss(.9,4,f)*720:0);A.put('mill.t',q.x,y,q.s);A.put('mill.b',q.x,y-200*q.s,q.s,rot);}else A.item('mill');
  A.seek();
  A.item('sunf',{id:flip(sf,['sf.b','sf.b'],.3,2.3)||(f>=3.6?'sf.b':0),r:wig(sf,.5,2.2,4,4)+wig(f,.9,2.8,6,5),dy:-hopA(f,3.6,4.4,1,22)});}},
// 2 誰最厲害
{bg:'bg.2',FT:6.6,sk:SN(1000,1003),
 st:{wind:S('nw.smile',790,300,.62,seq([.25,'puff'],[.75,'hey',200],[1.5,'blow']),{ts:1}),sun:S('su.full',1222,292,.62,seq([.3,'bell'],[1.2,'note',784]),{ts:1}),tree:S('tree',772,984,.72,seq([.3,'blow'],[1,'creak']),{ts:1}),line:S('ln',1216,988,.7,seq([.3,'puff'],[1,'puff'],[1.7,'puff']),{ts:1})},
 fgo:()=>{play('hey',220);later(.8,()=>play('blow'));later(1.6,()=>play('blow'));later(2.6,()=>play('creak'));later(3.6,()=>play('laugh'));later(4.6,()=>play('bell'));later(5.6,()=>play('win'));},
 draw(A){const t=A.e('tree'),l=A.e('line'),f=A.f;
  clouds(A,[['c1',1010,180,.5],['c2',1000,520,.36]]);
  tap(A,'chick',sway(A,5)>0?'chick':'chick.a',1004+sway(A,.6,20),940,.9,'小雞啾啾叫。',['tweet'],{hop:20});
  const fb=blowF(f,.3,3.4);
  wind(A,f>=3.4?'nw.proud':'nw.smile',fb);sun(A,m(f,3.6,4.6)?'su.wink':f>=4.6?'su.happy':0);
  A.item('tree',{id:flip(t,['tree.b','tree'],.3,2.3,6)||(m(f,.9,3.4)&&Math.sin(f*6)>-.3?'tree.b':0)});A.seek();
  A.item('line',{id:flip(l,['ln.a','ln.b'],.3,2.3,11)||flip(f,['ln.b','ln.a'],.9,3.4,11)});
  if(m(f,.9,3.6))leaves(A,hump(.9,1.3,3,3.6,f),520,340,9);}},
// 3 路上的旅人
{bg:'bg.3',FT:6,sk:SN(1332,1000),
 st:{man:S('tr.stand',748,980,.68,seq([.3,'wood',220],[.8,'wood',240],[1.3,'wood',220],[1.8,'hey',320]),{ts:1}),sign:S('sign',906,984,.94,seq([.3,'wood',300],[.8,'wood',340]),{ts:1}),squi:S('sq',1086,934,.86,seq([.3,'squeak'],[1.2,'squeak']),{ts:1.05}),bfly:S('bf',1244,610,.82,seq([.3,'tweet'],[1.2,'blip']),{ts:1.15})},
 fgo:()=>{[.2,.6,1,1.4,1.8].forEach(t=>later(t,()=>play('wood',220)));later(2.6,()=>play('tweet'));later(3.4,()=>play('squeak'));later(4.2,()=>play('hey',330));later(5.2,()=>play('win'));},
 draw(A){const d=A.e('man'),sg=A.e('sign'),sq=A.e('squi'),bf=A.e('bfly'),f=A.f;
  clouds(A,[['c1',770,330,.45],['c2',1000,220,.5]]);
  tap(A,'mouse',sway(A,3)>.6?'mouse.a':'mouse',1190+sway(A,.5,20),1000,.62,'小老鼠吱吱叫。',['squeak'],{hop:18});
  A.item('man',{id:flip(d,['tr.walk','tr.walk2'],.3,2.3,9)||flip(f,['tr.walk','tr.walk2'],.1,2.2,9)||(m(f,2.2,3)?'tr.stand':f>=3?'tr.wave':0),dy:-hopA(d,.3,2.3,5,14)-hopA(f,.1,2.2,5,14)});
  A.item('sign',{r:wig(sg,.3,2.2,6,7)+wig(f,2.2,3,4,5)});A.seek();
  A.item('squi',{id:m(sq,.3,2.3)?'sq.a':f>=3.2?'sq.a':0,dy:-hopA(sq,.3,1.2,2,22)-hopA(f,3.2,4.4,2,30)});
  // 蝴蝶：拍翅繞一圈
  const k=m(bf,.2,2.4)?ss(.2,2.4,bf):m(f,1.8,4.6)?ss(1.8,4.6,f):0,an=k*6.2832,on=k>0&&k<1;
  A.item('bfly',{id:on&&Math.sin((bf>=0?bf:f)*22)>0?'bf.a':0,dx:-Math.sin(an)*(bf>=0?70:170),dy:(Math.cos(an)-1)*(bf>=0?50:80)+sway(A,2.4,6),r:on?Math.sin(an*2)*12:0});}},
// 4 來比一比
{bg:'bg.4',FT:6.4,sk:SN(776,1002),
 st:{wind:S('nw.smile',786,330,.6,seq([.25,'puff'],[.75,'hey',200],[1.5,'blow']),{ts:1}),sun:S('su.full',1216,300,.6,seq([.3,'bell'],[1.2,'note',784]),{ts:1}),man:S('tr.stand',934,976,.66,seq([.3,'hey',300],[1.3,'hey',380]),{ts:1}),owl:S('owl',1216,920,.88,seq([.3,'owl'],[1.3,'owl']),{ts:1.25})},
 fgo:()=>{play('hey',200);later(1,()=>play('bell'));later(2,()=>play('hey',320));later(3.4,()=>play('owl'));later(4.4,()=>play('dong'));later(5.6,()=>play('win'));},
 draw(A){const d=A.e('man'),o=A.e('owl'),f=A.f;
  clouds(A,[['c1',690,180,.38],['c2',1050,170,.48]]);
  tap(A,'fish','fish',800+sway(A,.7,18),822,.7,'小魚從橋下游過。',['dip'],{hop:36});
  wind(A,m(f,.2,2)?'nw.proud':f>=4.6?'nw.happy':'nw.smile',0);sun(A,m(f,1,2.6)?'su.wink':f>=2.6?'su.happy':0);
  A.item('man',{id:flip(d,['tr.look','tr.look2'],.3,2.3,3)||(m(f,2,4.6)?'tr.look':f>=4.6?'tr.look':0),dy:-hopA(d,.3,1,1,18)});A.seek();
  A.item('owl',{id:flip(o,['owl.a','owl.a'],.3,2.3)||(f>=3.4?'owl.a':0),dy:-hopA(o,.3,1.3,2,26)-hopA(f,3.4,4.4,2,30)});
  if(f>=4){const k=ss(4,5,f);for(let i=0;i<22;i++){const x=650+(i*173)%720,v=70+(i%5)*16,y=((f*v+i*137)%720)+200;fade(A,k*(f>8?Math.max(0,1-(f-8)):1),()=>A.put(i%2?'petal':'leaf.b',x+Math.sin(f*2+i)*16,y,1,f*60+i*30));}}}},
// 5 北風先吹
{bg:'bg.5',FT:6.4,sk:SN(1104,1003),
 st:{wind:S('nw.smile',782,336,.62,seq([.25,'puff'],[.75,'blow'],[1.4,'blow']),{ts:1}),man:S('tr.stand',970,980,.68,seq([.3,'hey',300],[1.2,'hey',260]),{ts:1}),leaf:S('lv',762,990,.86,seq([.3,'puff'],[1,'puff']),{ts:1}),crow:S('crow',1244,992,.8,seq([.3,'wood',260],[.9,'wood',300],[1.5,'wood',260]),{ts:1})},
 fgo:()=>{play('puff');later(.6,()=>play('blow'));later(1.6,()=>play('blow'));later(2.2,()=>play('hey',300));later(3,()=>play('blow'));later(5.4,()=>play('win'));},
 draw(A){const d=A.e('man'),lf=A.e('leaf'),cr=A.e('crow'),f=A.f;
  hide(A,1262,340,.85);
  tap(A,'fly',sway(A,8)>0?'fly':'fly.a',1100+sway(A,.7,40),450+sway(A,1.6,12),.9,'小鳥被風吹得飛好快。',['tweet'],{hop:22});
  wind(A,f>=5?'nw.oh':'nw.smile',blowF(f,.2,5));
  A.item('leaf',{id:flip(lf,['lv.a','lv'],.3,2.3,4)||(m(f,.8,4.6)?'lv.a':0)});
  A.item('crow',{id:flip(cr,['crow.a','crow.b'],.3,2.3,8)||flip(f,['crow.a','crow.b'],.8,5,8),r:wig(cr,.3,2.3,4,7)+wig(f,.8,5,9,7)});A.seek();
  A.item('man',{id:flip(d,['tr.hold','tr.hold2'],.3,2.3,4)||flip(f,['tr.hold','tr.hold2'],.9,5,3)||(f>=5?'tr.hold':0),dx:wig(d,.3,2.3,9,5)+wig(f,.9,5,20,6)});
  if(m(lf,.3,2.3)){const k=(lf-.3)/2;fade(A,1-k,()=>{for(let i=0;i<8;i++)A.put(i%2?'leaf.a':'leaf.b',762+k*(120+i*30),930-Math.sin(k*3.1416)*(90+i*26)+k*40,1,lf*260+i*50);});}
  leaves(A,f>=0?hump(.8,1.2,4.4,5.2,f):0,420,520);}},
// 6 吹大力一點
{bg:'bg.6',FT:6.6,sk:SN(1102,1004),
 st:{wind:S('nw.smile',782,328,.64,seq([.25,'puff'],[.75,'blow'],[1.4,'blow']),{ts:1}),man:S('tr.hold',968,980,.68,seq([.3,'rattle'],[1.1,'hey',260]),{ts:1}),rabb:S('bn',1232,992,.9,seq([.3,'squeak'],[1.3,'blip']),{ts:1.1}),pine:S('pn',754,990,.86,seq([.3,'creak'],[1.2,'puff']),{ts:1})},
 fgo:()=>{play('puff');later(.6,()=>play('blow'));later(1.5,()=>play('blow'));later(2.2,()=>play('hey',260));later(2.8,()=>play('rattle'));later(3.6,()=>play('blow'));later(5.8,()=>play('win'));},
 draw(A){const d=A.e('man'),rb=A.e('rabb'),pn=A.e('pine'),f=A.f;
  hide(A,1250,300,.85);
  tap(A,'peck',sway(A,11)>.4?'peck.a':'peck',1040,500,.9,'啄木鳥叩叩叩。',['wood',300],{hop:10});
  wind(A,f>=5.2?'nw.oh':'nw.smile',blowF(f,.2,5.2),{egg:'nw.blow2'});
  A.item('pine',{id:flip(pn,['pn.b','pn'],.3,2.3,6)||(m(f,.8,5.2)&&Math.sin(f*6)>-.4?'pn.b':0)});
  A.item('rabb',{id:m(rb,.3,2.3)?'bn.a':f>=1.4?'bn.a':0,dx:wig(f,1.4,5.2,30,3)});A.seek();
  A.item('man',{id:flip(d,['tr.tight','tr.tight2'],.3,2.3,4)||(m(f,.7,2)?'tr.hold2':f>=2?(f<5.2&&Math.sin(f*4)>0?'tr.tight2':'tr.tight'):0),dx:wig(d,.3,2.3,16,4)+wig(f,.9,5.2,34,5)});
  leaves(A,f>=0?hump(.8,1.2,4.8,5.4,f):0,380,560,18);}},
// 7 最大的風
{bg:'bg.7',FT:7,sk:SN(778,1003),
 st:{wind:S('nw.smile',786,356,.68,seq([.25,'puff'],[.75,'blow'],[1.3,'blow'],[1.9,'blow']),{ts:1}),man:S('tr.crouch',972,982,.76,seq([.3,'rattle'],[1.2,'hey',240]),{ts:1}),sheep:S('sp',1240,988,.92,seq([.3,'hey',640],[1.3,'hey',600]),{ts:1}),kite:S('kt',1226,330,.78,seq([.3,'blow'],[1.2,'tweet']),{ts:.9})},
 fgo:()=>{play('puff');[.5,1.3,2.1,2.9,3.7].forEach(t=>later(t,()=>play('blow')));later(1.6,()=>play('rattle'));later(3,()=>play('hey',640));later(5.6,()=>play('dong'));later(6.2,()=>play('win'));},
 draw(A){const d=A.e('man'),sh=A.e('sheep'),kt=A.e('kite'),f=A.f;
  hide(A,1000,200,.8);
  const roll=f>=0?f*240:0,wx=(1110+roll+sway(A,.8,30))%760;
  tap(A,'weed','weed',640+(wx+760-640)%760,850-Math.abs(Math.sin(A.t*2+f*4))*30,1,'草球滾呀滾。',['wood',260],{r:(A.t*60+roll)%360,hop:30});
  wind(A,f>=5.4?'nw.tired':'nw.smile',blowF(f,.2,5.4),{egg:'nw.blow2'});
  const k=m(kt,.2,2.4)?ss(.2,2.4,kt):0,an=k*6.2832,fk=m(f,.9,5.4);
  A.item('kite',{id:flip(kt,['kt.a','kt.b'],.3,2.3,9)||flip(f,['kt.a','kt.b'],.9,5.4,9),r:k?Math.sin(an*2)*40:fk?Math.sin(f*5)*26:sway(A,1.6,5),dx:k?-Math.sin(k*3.1416)*120:fk?Math.sin(f*3.1)*50:0,dy:k?Math.sin(an)*50:fk?Math.sin(f*4.3)*40:sway(A,2,6)});
  A.item('sheep',{id:m(sh,.3,2.3)?'sp.a':f>=1&&f<5.6?'sp.a':0,dx:wig(sh,.3,2.3,18,3)+wig(f,1,5.4,44,3)});A.seek();
  A.item('man',{id:flip(d,['tr.crouch2','tr.crouch'],.3,2.3,5)||flip(f,['tr.crouch','tr.crouch2'],1,5.4,2),r:wig(d,.3,2.3,4,3)+wig(f,.9,5.4,11,3)});
  leaves(A,f>=0?hump(.6,1,5,5.8,f):0,300,660,24);}},
// 8 北風累了
{bg:'bg.8',FT:6.4,sk:SN(778,996),
 st:{wind:S('nw.tired',1204,330,.6,seq([.25,'puff'],[.75,'puff'],[1.6,'hey',150]),{ts:1}),man:S('tr.peek',972,980,.68,seq([.3,'hey',300],[1.3,'hey',360]),{ts:1}),bird:S('bd',770,698,.86,seq([.3,'tweet'],[1.2,'tweet']),{ts:1.1}),frog:S('fr',1244,962,.82,seq([.3,'hop'],[.9,'dip']),{ts:1.1})},
 fgo:()=>{play('puff');later(1.2,()=>play('hey',150));later(2.4,()=>play('tweet'));later(3.2,()=>play('hop'));later(3.8,()=>play('dip'));later(4.6,()=>play('hey',360));later(5.6,()=>play('win'));},
 draw(A){const d=A.e('man'),b=A.e('bird'),fr=A.e('frog'),f=A.f,w=A.e('wind');
  clouds(A,[['c1',900,200,.45]]);hide(A,1040,430,.62);
  tap(A,'fish','fish',1110+sway(A,.7,26),900,.66,'小魚出來游一游。',['dip'],{hop:38});
  wind(A,f>=0?flip(f,['nw.tired2','nw.tired'],0,40,3)||'nw.tired':'nw.tired',0,{egg:'nw.soft',dir:-1});
  A.item('bird',{id:flip(b,['bd.a','bd'],.3,2.3,11)||flip(f,['bd.a','bd'],2.2,4,11),dy:-hopA(b,.3,2.3,2,26)-hopA(f,2.2,4,2,30)});A.seek();
  A.item('man',{id:flip(d,['tr.peek2','tr.peek'],.3,2.3,3)||(m(f,.6,1.8)?'tr.peek2':m(f,1.8,3)?'tr.peek':f>=3?'tr.phew':0),dy:-hopA(f,3,3.6,1,22)});
  const k=m(fr,.3,1.3)?(fr-.3):m(f,3.1,4.1)?(f-3.1):0;
  A.item('frog',{id:k>0?'fr.a':0,dy:-Math.sin(k*3.1416)*130});
  const rp=m(fr,1.3,2.3)?fr-1.3:m(f,4.1,5.1)?f-4.1:0;if(rp>0)fade(A,1-rp,()=>{A.put('ripple',1190-rp*30,978,.8);A.put('ripple',1300+rp*30,978,.8);});}},
// 9 換太陽了
{bg:'bg.9',FT:6.6,sk:SN(1112,1003),
 st:{sun:S('su.full',1214,292,.68,seq([.3,'bell'],[1.2,'note',880]),{ts:1}),man:S('tr.stand',982,980,.68,seq([.3,'hey',320],[1.3,'hey',380]),{ts:1}),bud:S('bud',766,992,.96,seq([.3,'note',660],[.8,'note',784],[1.3,'note',988]),{ts:1}),cat:S('cat',1242,937,.86,seq([.3,'hey',520],[1.3,'hey',460]),{ts:1})},
 fgo:()=>{play('bell');later(1,()=>play('note',660));later(1.8,()=>play('note',784));later(2.6,()=>play('note',988));later(3.6,()=>play('hey',520));later(4.6,()=>play('hey',360));later(5.6,()=>play('win'));},
 draw(A){const d=A.e('man'),bd=A.e('bud'),ct=A.e('cat'),f=A.f;
  clouds(A,[['c1',760,330,.5],['c2',1000,190,.42]]);
  tap(A,'bee',sway(A,16)>0?'bee':'bee.a',880+sway(A,.9,34),600+sway(A,2.3,18),.9,'蜜蜂嗡嗡嗡。',['squeak'],{hop:28});
  sun(A,m(f,.3,5)?'su.warm':f>=5?'su.happy':0,{glow:f>=0?ss(.2,1.4,f):0,grow:f>=0?ss(.2,2,f)*.08:0,spin:14});
  A.item('bud',{id:flip(bd,['bud.o','bud.o'],.3,2.3)||(f>=1.6?'bud.o':0),r:wig(bd,.3,2.3,6,5),dy:-hopA(f,1.6,2.4,1,18)});
  A.item('cat',{id:m(ct,.3,2.3)?'cat.a':f>=3.4?(f<5.6?'cat.a':0):0});A.seek();
  A.item('man',{id:flip(d,['tr.look','tr.look2'],.3,2.3,2.5)||(m(f,1,3)?'tr.look':f>=3?'tr.look2':0),dy:-hopA(f,3,3.8,1,20)});}},
// 10 好熱呀
{bg:'bg.10',FT:6.8,sk:SN(1100,1004),
 st:{sun:S('su.full',1214,288,.68,seq([.3,'bell'],[1.2,'note',880]),{ts:1}),man:S('tr.hot',970,980,.68,seq([.3,'puff'],[1.1,'hey',280]),{ts:1}),pup:S('pup',1230,990,.88,seq([.3,'hey',300],[.9,'hey',300],[1.5,'hey',300]),{ts:1.1}),apple:S('at',766,988,.8,seq([.3,'wood',300],[.8,'wood',340],[1.3,'wood',300]),{ts:1})},
 fgo:()=>{play('bell');later(1,()=>play('puff'));later(2.2,()=>play('hey',260));later(3.4,()=>play('hey',300));later(4.6,()=>play('pop'));later(5.8,()=>play('win'));},
 draw(A){const d=A.e('man'),p=A.e('pup'),ap=A.e('apple'),f=A.f;
  clouds(A,[['c1',1010,160,.36],['c2',790,400,.32]]);
  tap(A,'bee',sway(A,16)>0?'bee':'bee.a',850+sway(A,.9,30),520+sway(A,2.3,18),.9,'蜜蜂嗡嗡嗡。',['squeak'],{hop:28});
  tap(A,'fly',sway(A,8)>0?'fly':'fly.a',1060+sway(A,.7,30),470+sway(A,1.6,12),.85,'小鳥飛過果園。',['tweet'],{hop:22});
  sun(A,m(f,.3,5)?'su.warm':f>=5?'su.happy':0,{glow:f>=0?ss(.2,1.6,f):0,grow:f>=0?ss(.2,2.4,f)*.14:0,spin:18});
  A.item('apple',{id:flip(ap,['at.a','at.b'],.3,2.3,10)||flip(f,['at.a','at.b'],.3,1.2,10)});
  A.item('pup',{id:flip(p,['pup.a','pup'],.3,2.3,8)||flip(f,['pup.a','pup.a'],1,30),dy:-hopA(p,.3,2.3,4,10)});A.seek();
  A.item('man',{id:flip(d,['tr.sweat','tr.sweat2'],.3,2.3,3)||(m(f,.8,2.2)?'tr.sweat':m(f,2.2,3.6)?'tr.sweat2':m(f,3.6,4.6)?'tr.hot':f>=4.6?'tr.open':0),dy:-hopA(f,4.6,5.4,1,18)});}},
// 11 脫下來了
{bg:'bg.11',FT:8,sk:SN(1122,1003),
 st:{sun:S('su.full',1232,276,.58,seq([.3,'bell'],[1.2,'note',880]),{ts:1}),man:S('tr.open',1004,982,.68,seq([.3,'puff'],[1.4,'hey',320]),{ts:1}),shade:S('sh',786,990,.72,seq([.3,'puff'],[1,'tweet']),{ts:1}),flask:S('fk',1248,946,.9,seq([.3,'gulu'],[1.2,'water']),{ts:1.05})},
 fgo:()=>{play('hey',320);later(1,()=>play('puff'));later(2.2,()=>play('note',988));[3,3.4,3.8,4.2,4.6].forEach(t=>later(t,()=>play('wood',220)));later(5.2,()=>play('hop'));later(6,()=>play('gulu'));later(7.2,()=>play('win'));},
 draw(A){const d=A.e('man'),sh=A.e('shade'),fk=A.e('flask'),f=A.f;
  clouds(A,[['c1',930,150,.4]]);
  tap(A,'fish','fish',1134+sway(A,.7,22),792,.66,'小魚游呀游。',['dip'],{hop:34});
  tap(A,'bfly',sway(A,6)>0?'bf':'bf.a',1110+sway(A,.9,24),560+sway(A,1.7,14),.55,'蝴蝶停在花上面。',['tweet'],{hop:24});
  sun(A,m(f,1,5)?'su.wink':f>=5?'su.happy':0,{glow:f>=0?ss(.2,1,f)*.7:0});
  A.item('shade',{id:flip(sh,['sh.a','sh.b'],.3,2.3,5)||flip(f,['sh.a','sh.b'],5,6.4,5)});A.seek();
  A.item('flask',{id:m(fk,.3,2.3)?'fk.a':m(f,6,7.2)?'fk.a':0,dy:-hopA(fk,.3,.9,1,20)});
  const q=A.q('man');q.after=null;const on=A.on('man');
  if(on&&f>=3){const to={x:868,y:992,s:.66};
   if(f<4.8){const k=ss(3,4.8,f);A.put(Math.sin(f*11)>0?'tr.off':'tr.off2',lerp(q.x,to.x,k),lerp(q.y,to.y,k)-Math.abs(Math.sin(f*11))*10,lerp(q.s,to.s,k));}
   else A.put(f<6.4?'tr.sit':'tr.sit2',to.x,to.y-hopA(f,4.8,5.3,1,18),to.s);
   q.after=()=>({img:'tr.sit',x:to.x,y:to.y,s:to.s});
   if(d>=0&&f>=A.p.FT)A.put('heart',to.x+80,to.y-270-arc(0,2.6,d)*50,.5);}
  else A.item('man',{id:flip(d,['tr.lift','tr.open2'],.3,2.3,3)||(m(f,.5,1.2)?'tr.open2':m(f,1.2,2.3)?'tr.lift':f>=2.3?'tr.off2':0),dy:-hopA(f,1.2,2,1,26)});}},
// 12 溫暖贏了
{bg:'bg.12',FT:6.8,sk:SN(1070,1003),
 st:{wind:S('nw.happy',782,332,.6,seq([.25,'puff'],[.75,'blow']),{ts:1}),sun:S('su.full',1216,292,.6,seq([.3,'bell'],[1.2,'note',880]),{ts:1}),man:S('tr.off',910,980,.68,seq([.3,'hey',330],[1.2,'hey',390]),{ts:1}),bunny:S('bn',1220,992,.9,seq([.3,'hop'],[.9,'hop'],[1.5,'hop']),{ts:1.1})},
 fgo:()=>{play('blow');later(1.4,()=>play('laugh'));later(2.4,()=>play('hop'));later(3.2,()=>play('note',784));later(3.8,()=>play('note',988));later(4.4,()=>play('bell'));later(6,()=>play('win'));},
 draw(A){const d=A.e('man'),bn=A.e('bunny'),f=A.f;
  clouds(A,[['c1',1005,190,.42]]);
  tap(A,'fly',sway(A,8)>0?'fly':'fly.a',1010+sway(A,.7,40),470+sway(A,1.6,12),.9,'小鳥要回家了。',['tweet'],{hop:22});
  wind(A,'nw.happy',m(f,.3,4)?'nw.soft':0,{egg:'nw.soft'});sun(A,m(f,1,3)?'su.wink':f>=3?'su.happy':0,{glow:f>=0?ss(1,2.2,f)*.6:0});
  A.item('bunny',{id:flip(bn,['bn.j','bn'],.3,2.3,6)||(f>=2.2?'bn.j':0),dy:-hopA(bn,.3,2.3,3,46)-hopA(f,2.2,5.2,5,46)});A.seek();
  A.item('man',{id:flip(d,['tr.offw','tr.off2'],.3,2.3,4)||(m(f,.4,1.6)?'tr.off2':f>=1.6?(f<6&&Math.sin(f*7)>0?'tr.off2':'tr.offw'):0),dy:-hopA(f,4.4,5.4,2,22)});
  if(f>=3){const k=ss(3,4,f);for(let i=0;i<26;i++){const x=650+(i*173)%720,v=70+(i%5)*16,y=((f*v+i*137)%740)+180;fade(A,k*(f>9?Math.max(0,1-(f-9)):1),()=>A.put(i%2?'petal':'leaf.b',x+Math.sin(f*2+i)*16,y,1,f*60+i*30));}}}}
]};BOOK(BK_);}

START();
