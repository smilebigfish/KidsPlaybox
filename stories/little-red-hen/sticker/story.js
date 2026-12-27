// 《小紅母雞》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#f0c566'];
const bfly=(A,x,y)=>A.sc('bf','bfly.a',x+Math.sin(A.t*.7)*26,y+Math.sin(A.t*1.6)*16,1,{id2:'bfly.b',hop:44,fx:['note',880]});
const bird=(A,x,y,id='bird',n='b')=>A.sc(n+x,id,x+Math.sin(A.t*.6)*14,y+Math.sin(A.t*1.3)*6,1,{hop:30,fx:['tweet']});
// 往外飛再落下的小東西（泥點、麥粒、麵粉）：只在那一小段時間出現
const burst=(A,id,e,a,x,y,n,sp=90,s=1,dur=.9)=>{if(!m(e,a,a+dur)||thumb)return;const k=(e-a)/dur;for(let i=0;i<n;i++){const vx=((i*97)%(2*sp))-sp,vy=sp*1.2+(i*61)%sp;A.put(id,x+vx*k,y-vy*k*1.6+vy*1.6*k*k,s*(1-ss(.7,1,k)),vx*k*3);}};
const hearts=(A,x,y,f,a)=>{if(f<a||thumb)return;for(let i=0;i<3;i++){const k=((f-a)*.45+i/3)%1,o=1-ss(a+3,a+4,f);if(o<=0)return;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*o;A.put('heart',x+(i-1)*60+Math.sin(k*6+i)*14,y-k*140,.8);A.c.restore();}};
const aroma=(A,x,y,a,s=1)=>{if(a<=0)return;for(const i of[-1,0,1]){const k=(A.t*.35+i*.33+1)%1;A.c.save();A.c.globalAlpha*=Math.sin(k*Math.PI)*a;A.put('steam',x+i*40*s,y-k*44*s,s*.8,Math.sin(A.t*1.4+i)*4);A.c.restore();}};
const M={img:'mouse.a',hap:'mouse.h'};
BOOK({side:'#ead7b6',tray:'#b9d4e3',pages:[
// 1 一顆麥子
{bg:'bg.1',FT:4.6,sk:{...M,x:996,y:746,s:.85},
 st:{hen:{img:'h.stand',x:778,y:945,s:.72,T:2.4,go:()=>{later(.4,()=>play('wood',500));later(1.2,()=>play('wood',500));}},grain:{img:'grain',x:944,y:968,s:.68,ts:1.5,T:2,go:()=>{play('hop');later(.5,()=>play('bell'));}},chicks:{img:'chk.a',x:1102,y:978,s:.9,ts:1.1,T:2.4,go:()=>[.2,.6,1,1.5].forEach(t=>later(t,()=>play('tweet')))},basket:{img:'basket',x:1272,y:866,s:.74,ts:1.2,T:2,go:()=>[.2,.8].forEach(t=>later(t,()=>play('wood',300)))}},
 fgo:()=>{play('hop');later(.6,()=>play('win'));later(1.2,()=>play('tweet'));later(1.8,()=>play('tweet'));later(3.3,()=>play('dip'));},
 draw(A){const h=A.e('hen'),g=A.e('grain'),c=A.e('chicks'),b=A.e('basket'),f=A.f;A.put('cloud',760+Math.sin(A.t*.12)*30,150,.55);A.put('cloud',1220+Math.sin(A.t*.1+2)*30,200,.6);
  A.sc('vane','vane',790,464,1,{swing:14,fx:['creak']});bfly(A,1130,420);A.seek();
  const up=m(f,.7,3.2),fly=f>=.2&&f<.7?ss(.2,.7,f):f>=3.2&&f<3.7?1-ss(3.2,3.7,f):0,hasHen=A.on('hen');
  A.item('hen',{id:up?'h.up':m(h,.3,.75)||m(h,1.1,1.6)?'h.peck':0,dy:-hopA(f,.8,2.8,3,16)});
  if(fly>0&&hasHen)A.put('grain',lerp(944,862,fly),lerp(968,812,fly)-Math.sin(fly*Math.PI)*110,lerp(.68,.42,fly));
  else if(!(up&&hasHen))A.item('grain',{dy:-hopA(g,.2,1.1,2,40),r:wig(g,.2,1.4,9,11)});
  if(m(g,.4,1.6))A.put('spark',990,860,1*hump(.4,.6,1.3,1.6,g),g*90);
  A.item('chicks',{id:m(c,.2,.6)||m(c,1,1.4)||m(f%.7,.2,.5)&&m(f,.7,3.2)?'chk.b':0,dy:-hopA(c,.15,2,3,30)-hopA(f,.8,3,4,34)});
  A.item('basket',{r:wig(b,.15,1.7,8,8)});
  word(A,'咕咕！',850,620,hump(.8,1.1,2.6,3,f),46,'#fffaf0','#a9482f');}},
// 2 誰要幫我種？
{bg:'bg.2',FT:5,endAt:2.8,sk:{...M,x:806,y:628,s:.9},
 st:{dog:{img:'d.lie',x:760,y:806,s:.68,T:2.4,go:()=>{later(.3,()=>play('hey',220));later(1.4,()=>play('blow'));}},cat:{img:'c.lie',x:1226,y:728,s:.62,T:2.6,go:()=>{later(.3,()=>play('hey',520));later(1.5,()=>play('blow'));}},pig:{img:'p.mud',x:1206,y:974,s:.66,T:2.2,go:()=>{play('dip');later(.8,()=>play('dip'));}},hen:{img:'h.ask',x:920,y:976,s:.72,T:2.4,go:()=>{later(.3,()=>play('hey',660));}}},
 fgo:()=>{later(.2,()=>play('hey',220));later(1,()=>play('hey',520));later(1.8,()=>play('hey',330));later(3,()=>play('wood',220));},
 draw(A){const d=A.e('dog'),c=A.e('cat'),p=A.e('pig'),h=A.e('hen'),f=A.f;bfly(A,900,400);A.sc('win','spark',986,600,.001,{fx:['note',700]});
  if(!thumb){A.hit('window',950,548,76,64,['note',700],'窗戶裡亮亮的。');A.hit('window2',1056,548,60,64,['note',800],'叩叩，窗戶！');}
  A.seek();
  A.item('dog',{id:m(d,.3,1.7)||m(f,.2,3.4)?'d.lie2':0,r:wig(d,.3,1.5,7,10)+wig(f,.2,1.2,7,10)});
  A.item('cat',{id:m(c,.3,1.8)?'c.lie2':m(f,1,3.4)?'c.lie2':0,sy:1+.08*hump(.2,.6,1.4,2,c)});
  A.item('pig',{id:m(p,.2,1.7)?'p.mud2':m(f,1.8,3.6)?'p.mudno':0,dy:-hopA(p,.2,1.4,2,16),r:wig(f,1.8,2.9,4,10)});if(A.on('pig'))burst(A,'mudblob',p,.4,1206,930,10,90,1);
  A.item('hen',{id:m(h,.3,1.8)?'h.ask2':m(f,2.8,4.4)?'h.hips':0,dy:-hopA(h,.3,.9,1,20)});
  word(A,'不要！',800,620,hump(.2,.45,3,3.4,f),42);word(A,'不要！',1210,540,hump(1,1.25,3,3.4,f),42);word(A,'不要！',1185,740,hump(1.8,2.05,3.2,3.6,f),42);word(A,'那我自己來！',955,520,hump(3,3.3,4.6,5,f),42,...gold);}},
// 3 種麥子
{bg:'bg.3',FT:5.4,endAt:2.8,sk:{...M,x:1346,y:736,s:.75},
 st:{hen:{img:'h.hoe',x:782,y:955,s:.72,T:2.4,go:()=>{[.45,1.35].forEach(t=>later(t,()=>play('wood',200)));}},mound:{img:'mound',x:1004,y:950,s:.9,ts:1.1,T:2.2,go:()=>{play('dip');later(.9,()=>play('hop'));}},sun:{img:'sunf',x:780,y:236,s:.78,T:2.4,go:()=>{play('bell');}},can:{img:'can.a',x:1222,y:958,s:.78,T:2.6,go:()=>{later(.3,()=>play('tweet'));later(.6,()=>play('water'));}}},
 fgo:()=>{play('bell');later(.6,()=>play('water'));later(1.7,()=>play('pop'));later(2.8,()=>play('pop'));later(3.4,()=>play('win'));},
 draw(A){const h=A.e('hen'),d=A.e('mound'),s=A.e('sun'),c=A.e('can'),f=A.f;A.put('cloud',990+Math.sin(A.t*.12)*30,170,.6);A.put('cloud',1290+Math.sin(A.t*.1+2)*30,300,.5);
  A.sc('sc','scarefar',690,722,1,{swing:10,fx:['rattle']});A.sc('snail','snail',880+((A.t*3)%30),1002,.9,{hop:8,fx:['squeak']});A.seek();
  A.item('sun',{id:(m(s,.2,2.2)&&Math.floor(s*4)%2)||(m(f,.2,3)&&Math.floor(f*4)%2)?'sunf.b':0,k:1+.1*(arc(.2,1.2,s)+arc(1.2,2.2,s)+arc(.3,1.4,f)+arc(1.4,2.5,f))});
  A.item('hen',{id:m(h,.2,.55)||m(h,1,1.4)?'h.hoe2':f>=3.2&&f<4.8?'h.hoe2':0,dy:-hopA(f,3.2,4.6,2,26)});
  A.item('mound',{id:f>=2.8?'mound.t':f>=1.7?'mound.s':m(d,.4,1.6)&&f<0?'mound.peek':0,sy:1+.14*(arc(.15,.5,d)+arc(1.6,2,d))+.16*(arc(1.6,2,f)+arc(2.7,3.1,f))});
  A.item('can',{id:m(c,.3,2)||m(f,.4,3)?'can.b':0,dy:-hopA(c,.3,.7,1,10)});
  word(A,'啵！',1004,740,hump(1.7,1.9,2.5,2.9,f),56,...gold);word(A,'發芽了！',1004,690,hump(2.9,3.1,4.6,5,f),48,...gold);}},
// 4 麥子長高了
{bg:'bg.4',FT:5.6,endAt:3,sk:{...M,x:674,y:796,s:.75},
 st:{rain:{img:'rain',x:806,y:280,s:.84,T:2.4,go:()=>{later(.2,()=>play('water'));}},wheat:{img:'wheat.g',x:1006,y:910,s:1.05,T:2,go:()=>{play('blow');}},scare:{img:'scare.a',x:1236,y:914,s:.84,T:2.4,go:()=>{[.3,1.2].forEach(t=>later(t,()=>play('rattle')));}},hen:{img:'h.stand',x:780,y:958,s:.72,T:2.2,go:()=>{later(.2,()=>play('hop'));later(.9,()=>play('hop'));}}},
 fgo:()=>{later(.1,()=>play('water'));later(1.4,()=>play('bell'));later(1.8,()=>play('pop'));later(2.8,()=>play('pop'));later(3.6,()=>play('win'));},
 draw(A){const r=A.e('rain'),w=A.e('wheat'),s=A.e('scare'),h=A.e('hen'),f=A.f;bird(A,1000,250,'sparrow');bfly(A,930,450);A.seek();
  A.item('rain',{id:m(r,.2,2)||m(f,.1,1.6)&&Math.floor(f*6)%3!==2?'rain.b':0,dx:wig(r,.2,2.1,12,5),dy:m(f,.1,1.6)?Math.sin(f*9)*5*hump(.1,.3,1.3,1.6,f):0});
  A.item('wheat',{id:f>=2.8?'wheat.y':f>=1.8?'wheat.m':0,r:wig(w,.2,1.7,6,7)+wig(f,3.4,4.8,4,6),sy:1+.1*(arc(1.8,2.3,f)+arc(2.8,3.3,f))});
  A.item('scare',{id:m(s,.3,.8)||m(s,1.2,1.7)||m(f,3.4,4.6)?'scare.b':0,r:wig(s,.15,2,5,9)});
  A.item('hen',{id:m(h,.2,1.6)||m(f,3,4.6)?'h.happy':0,dy:-hopA(h,.2,1.6,2,40)-hopA(f,3,4.6,3,30)});
  word(A,'滴答滴答',930,330,hump(.3,.55,1.4,1.7,f),40,'#fffaf0','#28587a');word(A,'變黃了！',1006,520,hump(2.9,3.2,4.8,5.3,f),48,...gold);}},
// 5 誰幫我割麥？
{bg:'bg.5',FT:5.6,endAt:3,sk:{...M,x:722,y:664,s:.85},
 st:{hen:{img:'h.cut',x:972,y:978,s:.72,T:2.2,go:()=>{[.3,1.1].forEach(t=>later(t,()=>play('blow')));}},dog:{img:'d.ball',x:764,y:958,s:.64,T:2.4,go:()=>{play('hop');later(1.3,()=>play('wood',420));}},cat:{img:'c.lie',x:1228,y:728,s:.62,T:2.4,go:()=>{later(.3,()=>play('blow'));later(1.2,()=>play('hey',400));}},sheaf:{img:'sheaf',x:1234,y:978,s:.72,T:2,go:()=>{play('rattle');}}},
 fgo:()=>{later(.2,()=>play('hey',220));later(1,()=>play('hey',520));later(2,()=>play('blow'));later(2.6,()=>play('blow'));later(3.2,()=>play('rattle'));later(3.8,()=>play('heave'));},
 draw(A){const h=A.e('hen'),d=A.e('dog'),c=A.e('cat'),s=A.e('sheaf'),f=A.f;bird(A,1000,300,'sparrow');bird(A,940,520,'sparrow','s');A.seek();if(!thumb)A.hit('hay',650,680,150,110,['puff'],'稻草堆，軟軟的。');
  A.item('cat',{id:m(c,.3,1.8)||m(f,1,2.8)?'c.yawn':0,sy:1+.07*hump(.3,.8,1.3,2,c)});
  A.item('dog',{id:m(d,.25,1.25)||m(f,.2,1.8)?'d.ball2':0,dy:-hopA(d,.25,1.25,1,30)});
  A.item('hen',{id:m(h,.2,.6)||m(h,1,1.4)||m(f,1.9,2.3)||m(f,2.6,3)||m(f,3.4,3.8)?'h.cut2':0});
  A.item('sheaf',{r:wig(s,.15,1.7,9,9)+wig(f,3.2,4.4,8,10),dy:-hopA(f,3.2,4,2,30)});if(A.on('sheaf')){burst(A,'grainf',s,.3,1234,850,8,80,1);burst(A,'grainf',f,3.4,1234,850,12,100,1.1);}
  word(A,'不要！',790,690,hump(.2,.45,2.4,2.8,f),42);word(A,'不要！',1200,550,hump(1,1.25,2.6,3,f),42);word(A,'沙沙沙',1080,740,hump(2,2.2,3.6,4,f),44,...gold);}},
// 6 打麥子
{bg:'bg.6',FT:5,endAt:3,sk:{...M,x:880,y:108,s:.9},
 st:{hen:{img:'h.flail',x:988,y:918,s:.74,T:2.4,go:()=>{[.45,1.35].forEach(t=>later(t,()=>{play('wood',240);play('rattle');}));}},grains:{img:'gbask.a',x:1228,y:954,s:.8,ts:1.1,T:2,go:()=>{play('rattle');later(1,()=>play('wood',400));}},straw:{img:'straw.a',x:764,y:922,s:.7,ts:1.1,T:2,go:()=>{play('puff');}},chicks:{img:'chk.a',x:904,y:990,s:.72,ts:1.2,T:2.4,go:()=>[.3,.9,1.5].forEach(t=>later(t,()=>play('tweet')))}},
 fgo:()=>{[.2,.9,1.6,2.3].forEach(t=>later(t,()=>{play('wood',240);play('rattle');}));later(3.2,()=>play('win'));},
 draw(A){const h=A.e('hen'),g=A.e('grains'),s=A.e('straw'),c=A.e('chicks'),f=A.f;
  A.sc('lan','lantern',916,150,1,{swing:9,fx:['bell']});A.sc('owl','owl.a',1220,108,.8,{id2:'owl.b',hop:12,fx:['owl']});A.seek();
  A.item('straw',{id:m(s,.15,.7)||m(s,1,1.4)?'straw.b':0,sy:1+.12*(arc(.15,.8,s)+arc(1,1.5,s))});
  const hit=m(h,.4,.75)||m(h,1.3,1.65)||m(f,.2,2.8)&&m((f-.2)%.7,.2,.55);A.item('hen',{id:hit?'h.flail2':f>=3.2&&f<4.4?'h.flail3':0,dy:-hopA(f,3.2,4.4,2,22)});
  A.item('grains',{id:m(g,.2,.6)||m(g,.9,1.3)?'gbask.b':0,r:wig(g,.15,1.6,4,12)});if(A.on('hen')){for(const a of[.5,1.4])burst(A,'grainf',h,a,1090,860,9,90,1);for(const a of[.4,1.1,1.8,2.5])burst(A,'grainf',f,a,1120,840,10,100,1);}
  A.item('chicks',{id:m(c,.3,.7)||m(c,1.1,1.5)?'chk.b':0,dy:-hopA(c,.2,1.9,3,26)-hopA(f,3.1,4.6,3,30)});
  word(A,'敲！敲！敲！',990,560,hump(.2,.45,2.6,3,f),46,...gold);}},
// 7 去磨坊
{bg:'bg.7',FT:5.4,endAt:3,sk:{...M,x:1214,y:592,s:.62},
 st:{sails:{img:'sails',x:1150,y:334,s:.9,T:2.6,go:()=>{play('creak');later(1,()=>play('creak'));}},cart:{img:'hcart.a',x:808,y:934,s:.66,T:2.4,go:()=>{play('rattle');later(1.1,()=>play('rattle'));}},flour:{img:'flour',x:1122,y:884,s:.68,ts:1.3,T:2,go:()=>{play('puff');later(.8,()=>play('puff'));}},pig:{img:'p.mud',x:1248,y:988,s:.54,ts:1.2,T:2.2,go:()=>{play('dip');later(.7,()=>play('hey',260));}}},
 fgo:()=>{[0,.7,1.4,2.1].forEach(t=>later(t+.2,()=>play('creak')));later(2,()=>play('gulu',5));later(3,()=>play('puff'));later(3.6,()=>play('win'));},
 draw(A){const s=A.e('sails'),c=A.e('cart'),q=A.e('flour'),p=A.e('pig'),f=A.f;A.sc('cl1','cloud',760+Math.sin(A.t*.12)*30,200,.6,{hop:24,fx:['puff']});bird(A,900,450);A.seek();
  A.item('sails',{r:(s>=0?ss(.2,2.4,s)*360:0)+(f>=0?ss(.1,4.4,f)*1440:0)});
  A.item('cart',{id:m(c,.3,1.9)||m(f,3.2,4.6)?'hcart.b':0,dx:46*hump(.2,.7,1.4,2.1,c),r:wig(c,.3,1.9,1.4,16),dy:-hopA(f,3.2,4.4,2,14)});
  A.item('flour',{id:m(q,.2,.8)||m(q,1,1.5)||m(f,2.2,2.8)||m(f,3,3.5)?'flour.b':0,k:1+.16*(f>=0?ss(2,3.2,f):0),dy:-hopA(q,.15,1.4,2,24)});
  A.item('pig',{id:m(p,.2,1.6)?'p.mudno':0,r:wig(p,.2,1.6,5,9),dy:-hopA(p,.2,.8,1,12)});if(A.on('pig'))burst(A,'mudblob',p,.3,1248,950,8,70,.9);
  word(A,'不要！',1250,760,hump(.4,.6,1.6,2,p),38);word(A,'轉呀轉！',950,200,hump(.6,.9,3,3.4,f),46,...gold);word(A,'麵粉好了！',960,620,hump(3.2,3.5,4.8,5.2,f),46,...gold);}},
// 8 揉麵團
{bg:'bg.8',FT:5.6,endAt:3,sk:{...M,x:1270,y:286,s:.6},
 st:{hen:{img:'h.knead',x:986,y:830,s:.8,T:2.4,go:()=>{[.4,1.3].forEach(t=>later(t,()=>play('wood',260)));}},flour:{img:'flour',x:764,y:800,s:.6,ts:1.3,T:2,go:()=>{play('puff');later(.8,()=>play('puff'));}},bowl:{img:'bowl.a',x:1218,y:798,s:.66,ts:1.3,T:2.2,go:()=>{play('hop');later(.9,()=>play('dip'));}},chicks:{img:'chk.a',x:1180,y:992,s:.82,ts:1.1,T:2.4,go:()=>[.3,.9,1.5].forEach(t=>later(t,()=>play('tweet')))}},
 fgo:()=>{later(.2,()=>play('hey',220));later(.8,()=>play('hey',520));later(1.4,()=>play('hey',330));later(2.2,()=>play('hop'));later(3,()=>play('hop'));later(3.8,()=>play('win'));},
 draw(A){const h=A.e('hen'),q=A.e('flour'),b=A.e('bowl'),c=A.e('chicks'),f=A.f;
  A.sc('wc','wclock',1056,540,.82,{swing:12,fx:['dong']});A.sc('potk','potk',776,998,.9,{hop:18,fx:['clank']});
  A.item('hen',{id:m(h,.3,.7)||m(h,1.2,1.6)||m(f,1.6,3.6)&&m((f-1.6)%.7,.2,.55)||f>=3.8&&f<5?'h.knead2':0});
  A.put('table.k',1000,798,1);A.seek();
  A.item('flour',{id:m(q,.2,.8)||m(q,1,1.5)?'flour.b':0,r:14*hump(.2,.6,1.3,1.8,q),dy:-hopA(q,.15,1.6,2,18)});
  A.item('bowl',{id:f>=3?'bowl.c':f>=2.2?'bowl.b':m(b,.3,1.4)?'bowl.b':0,sy:1+.1*(arc(.15,.4,b)+arc(1.4,1.8,b))+.1*(arc(2.1,2.5,f)+arc(2.9,3.3,f))});
  A.item('chicks',{id:m(c,.3,.7)||m(c,1.1,1.5)||m(f,3.6,4.4)?'chk.b':0,dy:-hopA(c,.2,1.9,3,26)-hopA(f,3.6,5,3,30)});
  word(A,'不要不要，我才不要！',900,470,hump(.2,.5,2.6,3,f),34);word(A,'鼓起來了！',1190,640,hump(3.1,3.4,4.8,5.2,f),44,...gold);}},
// 9 烤麵包
{bg:'bg.9',FT:5.6,endAt:2.8,sk:{...M,x:1320,y:874,s:.75},
 st:{fire:{img:'fire.a',x:1115,y:908,s:.64,ts:1.3,T:2,go:()=>{play('puff');later(.9,()=>play('puff'));}},hen:{img:'h.peel0',x:790,y:958,s:.74,T:2.4,go:()=>{later(.3,()=>play('heave'));later(1.3,()=>play('wood',300));}},bread:{img:'bread.d',x:1115,y:644,s:.9,T:2,go:()=>{play('hop');}},clock:{img:'clock.a',x:760,y:296,s:.8,T:2.4,go:()=>{[.3,.9,1.5].forEach(t=>later(t,()=>play('wood',700)));later(2,()=>play('dong'));}}},
 fgo:()=>{play('puff');[.4,1,1.6,2.2].forEach(t=>later(t,()=>play('wood',700)));later(2.6,()=>play('bell'));later(3.2,()=>play('win'));},
 draw(A){const q=A.e('fire'),h=A.e('hen'),b=A.e('bread'),c=A.e('clock'),f=A.f;
  A.sc('on','onion',880,96,1,{swing:9,fx:['rattle']});A.sc('pan','fpan',768,640,.82,{swing:12,fx:['clank']});A.seek();
  const big=m(q,.2,.7)||m(q,1,1.5)||f>=0&&f<2.6&&Math.floor(f*5)%2===0;A.item('fire',{id:big?'fire.b':A.on('fire')&&!thumb&&Math.floor(A.t*3)%2?'fire.a':0,sy:1+.18*(arc(.2,1,q)+arc(1,1.8,q))});
  A.item('hen',{id:m(h,.3,1.6)?'h.peel2':f>=3.2&&f<4.8?'h.peel2':0,dx:44*hump(.3,.8,1.3,2,h),dy:-hopA(f,3.2,4.8,3,26)});
  A.item('bread',{id:f>=1.8?'bread.b':0,sy:1+.14*(arc(.2,.7,b)+arc(.8,1.3,b))+.18*arc(1.7,2.3,f),k:1});
  if(f>=2.2&&A.on('bread'))aroma(A,1115,520,ss(2.2,3,f),1.2);
  A.item('clock',{id:m(c,.2,.6)||m(c,1,1.4)?'clock.b':m(c,.6,1)||m(c,1.4,1.8)?'clock.c':m(f,.3,2.6)?(Math.floor(f*3)%2?'clock.b':'clock.c'):0,r:wig(c,2,2.35,8,30)+wig(f,2.6,3.2,10,30)});
  word(A,'叮！',900,330,hump(2.6,2.75,3.4,3.8,f),60,...gold);word(A,'好香！',950,500,hump(3.4,3.7,5,5.4,f),48,...gold);}},
// 10 好香喔
{bg:'bg.10',FT:5.4,endAt:3,sk:{...M,x:752,y:506,s:.75},
 st:{bread:{img:'loaf',x:1000,y:662,s:.86,T:2.4,go:()=>{play('bell');}},dog:{img:'d.stand',x:772,y:958,s:.68,T:2.4,go:()=>{play('hey',220);later(.9,()=>play('hop'));}},cat:{img:'c.stand',x:1000,y:978,s:.68,T:2.4,go:()=>{play('hey',520);later(.9,()=>play('hop'));}},pig:{img:'p.stand',x:1226,y:958,s:.66,T:2.4,go:()=>{play('hey',330);later(.9,()=>play('hop'));later(1.4,()=>play('hop'));}}},
 fgo:()=>{later(.2,()=>play('hey',220));later(.8,()=>play('hey',520));later(1.4,()=>play('hey',330));later(3,()=>play('wood',300));},
 draw(A){const b=A.e('bread'),d=A.e('dog'),c=A.e('cat'),p=A.e('pig'),f=A.f;
  A.sc('lamp','hlamp',962,96,1,{swing:8,fx:['bell']});A.sc('tie1','tie',666,470,1,{swing:16,fx:['puff']});A.sc('tie2','tie',838,470,1,{swing:16,fx:['puff']});
  A.put(m(f,3,5.2)?'h.think':'h.stand',862,700,.55);A.put('table.d',1000,668,1);A.seek();
  A.item('bread',{dy:-hopA(b,.2,1,2,14)});if(A.on('bread'))aroma(A,1000,548,.55+.45*hump(.15,.4,1.9,2.3,b));
  A.item('dog',{id:m(d,.2,1.9)?'d.yum':m(f,.2,2.8)?'d.want':0,r:wig(d,.2,1.2,5,11),dy:-hopA(d,.8,1.8,1,34)-hopA(f,.3,2.6,4,30)});
  A.item('cat',{id:m(c,.2,1.9)?'c.yum':m(f,.8,2.8)?'c.want':0,dy:-hopA(c,.8,1.8,1,34)-hopA(f,.9,2.8,4,26)});
  A.item('pig',{id:m(p,.2,1.9)?'p.yum':m(f,1.4,2.8)?'p.want':0,dy:-hopA(p,.6,1.9,2,28)-hopA(f,1.5,2.8,3,28)});
  word(A,'我要吃！',740,660,hump(.2,.45,2.6,3,f),38);word(A,'我要吃！',1000,720,hump(.8,1.05,2.6,3,f),38);word(A,'我要吃！',1240,660,hump(1.4,1.65,2.8,3.1,f),38);word(A,'誰有幫忙呢？',890,450,hump(3.2,3.5,5,5.4,f),40,...gold);}},
// 11 對不起
{bg:'bg.11',FT:5.6,endAt:2.8,sk:{...M,x:668,y:790,s:.8},
 st:{dog:{img:'d.plates',x:746,y:952,s:.66,T:2.2,go:()=>{play('hey',220);later(.6,()=>play('clank'));}},cat:{img:'c.jam',x:916,y:978,s:.66,T:2.2,go:()=>{play('hey',520);later(.7,()=>play('wood',420));}},pig:{img:'p.milk',x:1086,y:952,s:.62,T:2.2,go:()=>{play('hey',330);later(.7,()=>play('water'));}},hen:{img:'h.think',x:1266,y:884,s:.68,T:2.2,go:()=>{play('hop');later(.8,()=>play('hop'));}}},
 fgo:()=>{later(.3,()=>play('hey',300));later(1.4,()=>play('bell'));later(2.2,()=>play('win'));later(3,()=>play('laugh'));},
 draw(A){const d=A.e('dog'),c=A.e('cat'),p=A.e('pig'),h=A.e('hen'),f=A.f,ok=f>=1.4;
  A.sc('l1','lantern',1138,426,.8,{swing:9,fx:['bell']});A.sc('potf','potf',668,856,.95,{swing:8,fx:['blip']});A.seek();
  A.item('dog',{id:ok||m(d,.3,1.7)?'d.plates2':0,dy:-hopA(d,.3,1.2,1,18)-hopA(f,2,3.8,3,26)});
  A.item('cat',{id:ok||m(c,.3,1.7)?'c.jam2':0,r:wig(c,.3,1.7,6,10),dy:-hopA(f,2.2,4,3,26)});
  A.item('pig',{id:ok||m(p,.3,1.7)?'p.milk2':0,dy:-hopA(p,.3,1.2,1,18)-hopA(f,2.4,4.2,3,26)});
  A.item('hen',{id:ok?'h.love':m(h,.3,1.6)?'h.happy':0,dy:-hopA(h,.3,1.6,2,18)-hopA(f,1.8,3.4,3,20)});
  hearts(A,1000,640,f,1.6);word(A,'對不起！',900,560,hump(.2,.45,1.6,1.9,f),46,'#fffaf0','#28587a');word(A,'好呀！',1230,560,hump(1.8,2.1,4,4.4,f),48,...gold);}},
// 12 一起吃
{bg:'bg.12',FT:5.4,endAt:1.2,sk:{...M,x:742,y:548,s:.8},
 st:{hen:{img:'h.sit',x:916,y:798,s:.78,T:2.2,go:()=>{play('hop');later(.8,()=>play('oink'));}},dog:{img:'d.sit',x:746,y:798,s:.66,T:2.2,go:()=>[.3,.6,.9].forEach(t=>later(t,()=>play('wood',500)))},cat:{img:'c.sit',x:1090,y:798,s:.66,T:2.2,go:()=>{later(.3,()=>play('yum'));}},pig:{img:'p.sit',x:1262,y:798,s:.64,T:2.2,go:()=>{later(.3,()=>play('hey',330));}},slices:{img:'slices',x:1000,y:808,s:.74,ts:1.3,T:2,go:()=>{play('hop');later(.8,()=>play('hop'));}}},
 fgo:()=>{play('win');later(.8,()=>play('yum'));later(1.6,()=>play('tweet'));later(2.4,()=>play('laugh'));later(3.2,()=>play('yum'));},
 draw(A){const h=A.e('hen'),d=A.e('dog'),c=A.e('cat'),p=A.e('pig'),s=A.e('slices'),f=A.f,fin=m(f,.2,4.2);
  A.sc('moon','moonf',1170,232,1,{hop:14,fx:['bell']});for(const[x,y]of[[838,240],[990,246],[1068,226]])A.sc('fl'+x,'flag',x,y,.8,{swing:14,fx:['note',600+x%300]});
  A.item('dog',{id:m(d,.2,1.8)||fin?'d.clap':f>=4.2?'d.lick':0,dy:-hopA(d,.2,1.4,3,12)-hopA(f,.3,2.7,3,22)});
  A.item('hen',{id:m(h,.3,1.7)?'h.sit3':fin?'h.sit3':0,dy:-hopA(h,.3,1,1,20)-hopA(f,.5,2.9,3,22)});
  A.item('cat',{id:m(c,.2,1.8)?'c.lick':fin?'c.clap':f>=4.2?'c.lick':0,dy:-hopA(f,.7,3.1,3,22)});
  A.item('pig',{id:m(p,.2,1.8)?'p.clap':fin?'p.clap':f>=4.2?'p.lick':0,r:wig(p,.2,1.8,4,9),dy:-hopA(f,.9,3.3,3,22)});
  A.put('table.long',1000,802,1);A.seek();
  A.item('slices',{id:m(s,.2,.7)||m(s,1,1.5)||m(f,1.2,1.8)||m(f,2.4,3)?'slices.b':0});
  for(const[x,i]of[[790,0],[1000,1],[1212,2]]){const hop=hopA(f,.4+i*.3,3.4+i*.3,4,30);A.sc('ck'+x,f>=.4&&f<4.4&&Math.floor(f*4+i)%2?'ck2':'ck1',x,1002-hop,.62,{hop:30,fx:['tweet']});}
  hearts(A,1000,560,f,2);word(A,'最好吃！',1000,430,hump(2,2.3,4.6,5,f),52,...gold);}}
]});}

START();
