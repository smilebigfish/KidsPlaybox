// 《三隻小豬》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0;
FX.cock=t=>{[[0,620],[.16,760],[.32,900],[.5,700]].forEach(([d,f],i)=>tone(f,t+d,i>2?.5:.13,.2,'sawtooth',i>2?f*.72:f*1.1,.02));};
FX.oink=t=>{[0,.17].forEach(d=>tone(210,t+d,.1,.3,'sawtooth',150,.012));};
const word=(A,t,x,y,k,sz=46,col='#fffaf0',bg='#28587a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px Hun,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const at=(A,id,x,y,s,a=1,r=0)=>{A.c.save();A.c.globalAlpha*=a;A.put(id,x,y,s,r);A.c.restore();};
const notes=(A,x,y,k)=>{if(k<=0||k>=1||thumb)return;const c=A.c;c.save();c.fillStyle=c.strokeStyle='#28587a';c.lineWidth=5;for(let i=0;i<3;i++){const z=clamp(k*1.8-i*.35);if(z<=0||z>=1)continue;c.globalAlpha=Math.sin(z*Math.PI);const a=x+(i-1)*44+Math.sin(z*6+i)*10,b=y-z*86;c.beginPath();c.ellipse(a,b,11,8,-.4,0,7);c.fill();c.beginPath();c.moveTo(a+9,b-2);c.lineTo(a+9,b-36);c.quadraticCurveTo(a+24,b-30,a+22,b-18);c.stroke();}c.restore();};
const smoke=(A,x,y,s=1,a=1,sp=.3)=>{for(let i=0;i<3;i++){const k=(A.t*sp+i/3)%1;at(A,'smoke',x+k*34*s,y-k*96*s,(.35+k*.7)*s,Math.sin(k*Math.PI)*.85*a);}};
const steam=(A,x,y,s,a=1)=>{for(const i of[-1,0,1]){const k=(A.t*.35+i*.33+1)%1;at(A,'steam',x+i*24*s,y-k*30*s,s*.7,Math.sin(k*Math.PI)*.8*a,Math.sin(A.t*1.4+i)*4);}};
const wind=(A,x,y,k)=>{if(k<=0||thumb)return;const c=A.c;c.save();c.strokeStyle='#fffaf0';c.lineCap='round';c.lineWidth=9;for(let i=0;i<5;i++){const p=(A.t*1.6+i*.21)%1,a=x+p*210,b=y+(i-2)*46+Math.sin(p*9+i)*12;c.globalAlpha=k*Math.sin(p*Math.PI);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+50,b-18,a+100,b);c.stroke();}c.restore();};
// 被吹走的稻草或樹枝：只在演的那兩秒出現，飛出畫面
const debris=(A,id,f,a,x,y,n=14)=>{if(!m(f,a,a+2.2)||thumb)return;const k=(f-a)/2.2;for(let i=0;i<n;i++){const vx=260+(i*97)%520,vy=240+(i*61)%300;at(A,id,x-150+(i*43)%300+vx*k,y-40-(i*31)%220-vy*k+360*k*k,1+(i%3)*.25,1-ss(.75,1,k),k*(i%2?500:-420)+i*40);}};
const sky=(A,y=110)=>{A.put('cloud',520+Math.sin(A.t*.12)*30,y,.7);A.put('cloud',1210+Math.sin(A.t*.1+2)*34,y+60,.62);A.put('cloud',1750,y-20,.9);};
const bird=(A,x,y,id='bird')=>A.sc('b'+id+x,id,x+Math.sin(A.t*.6)*16,y+Math.sin(A.t*1.3)*6,1,{hop:30,fx:['tweet']});
BOOK({side:'#ead7b6',tray:'#b9d4e3',pages:[
// 1 蓋房子去
{bg:'bg.1',FT:4.6,sk:{img:'sq.a',hap:'sq.h',x:850,y:500,s:1},
 st:{mom:{img:'mom.a',x:736,y:742,s:.55,T:2.4,go:()=>{play('oink');later(.9,()=>play('hop'));}},p1:{img:'p1.pack',x:896,y:974,s:.64,T:2.6,go:()=>{later(.3,()=>play('blow'));}},p2:{img:'p2.uke',x:1072,y:966,s:.64,T:2.8,go:()=>[.2,.7,1.2,1.7].forEach((t,i)=>later(t,()=>play('note',[523,659,587,784][i])))},p3:{img:'p3.plan',x:1250,y:966,s:.64,T:2.4,go:()=>{play('hop');later(1,()=>play('blip'));}}},
 fgo:()=>{play('oink');later(.6,()=>play('hop'));later(1.4,()=>play('hop'));later(2.2,()=>play('laugh'));},
 draw(A){const w=A.e('mom'),a=A.e('p1'),b=A.e('p2'),d=A.e('p3'),f=A.f,fin=m(f,.2,3.4);A.put('sun',1310,170,.8);sky(A,100);smoke(A,842,388,.9);A.sc('cs','smoke',842,370,.8,{hop:26,fx:['puff']});A.seek();A.sc('sign','sign',1352,800,.9,{swing:10,fx:['wood',520]});bird(A,1030,300);
  A.item('mom',{id:(w>=0&&w<2.1&&m(w%.7,.2,.55))||(fin&&m(f%.8,.3,.65))?'mom.b':0});
  A.item('p1',{id:m(a,.3,2)?'p1.yawn':fin?'p1.hi':0,r:a>=0?wig(a,.3,2,1.5,6):0,dy:-hopA(f,.3,2.7,3,34)});
  A.item('p2',{id:m(b,.2,2.3)||fin?'p2.sing':0,r:wig(b,.2,2.3,4,6),dy:-hopA(f,.4,2.8,3,34)});if(b>=0)notes(A,1072,690,(b-.2)/2.2);
  A.item('p3',{id:m(d,.4,1.9)||fin?'p3.plan2':0,dy:-hopA(d,.1,.6,1,36)-hopA(f,.5,2.9,3,34)});}},
// 2 稻草房子
{bg:'bg.2',FT:4.8,sk:{img:'sq.a',hap:'sq.h',x:690,y:604,s:1},
 st:{man:{img:'man.a',x:760,y:950,s:.55,T:2.4,go:()=>{play('hey',300);later(.5,()=>play('puff'));}},house:{img:'h.straw',x:1000,y:815,s:.95,T:2.4,go:()=>{later(.2,()=>play('puff'));later(1.1,()=>play('puff'));}},p1:{img:'p1.stand',x:1232,y:968,s:.62,T:3,go:()=>{later(.3,()=>play('blow'));later(1.5,()=>play('blow'));}},cart:{img:'cart.a',x:1255,y:700,s:.6,ts:1.3,T:2.2,go:()=>{play('hop');later(.9,()=>play('hop'));}}},
 fgo:()=>{play('win');later(.6,()=>play('oink'));later(1,()=>play('puff'));later(2,()=>play('puff'));},
 draw(A){const u=A.e('man'),h=A.e('house'),a=A.e('p1'),ct=A.e('cart'),f=A.f,fin=m(f,.2,3.4);A.put('sun',650,190,.8);sky(A,110);bird(A,1020,230);bird(A,1300,330);
  A.sc('st1','stack',690,680,.55,{hop:14,fx:['puff']});A.sc('st2','stack',1400,640,.45,{hop:14,fx:['puff']});A.seek();
  A.item('house',{id:m(h,.2,.7)||m(h,1.1,1.6)||m(f,1,1.5)||m(f,2,2.5)?'h.straw.b':0});
  A.item('man',{id:m(u,.3,1.8)||fin?'man.b':0,dy:-hopA(u,.3,.9,1,14)});
  A.item('cart',{id:m(ct,.15,.55)||m(ct,.95,1.35)?'cart.b':0,dy:-hopA(ct,.1,.6,1,14)-hopA(ct,.9,1.4,1,14)});
  A.item('p1',{id:m(a,.3,2.7)?'p1.sleep':fin?'p1.yay':0,dy:-hopA(f,.3,2.9,3,44),r:wig(a,.3,2.7,3,3)});if(m(a,.7,2.6))word(A,'呼嚕',1262,690-(a-.7)*20,hump(.7,1,2.2,2.6,a),34);
  word(A,'好快！',1000,330,hump(.6,.9,2.8,3.3,f),46,'#4a2a24','#f0c566');}},
// 3 樹枝房子
{bg:'bg.3',FT:4.8,sk:{img:'sq.a',hap:'sq.h',x:1338,y:604,s:1},
 st:{man:{img:'uncle.a',x:765,y:950,s:.55,T:2.4,go:()=>{play('hey',250);later(.4,()=>play('creak'));later(1.4,()=>play('creak'));}},house:{img:'h.stick',x:1000,y:815,s:.95,T:2.4,go:()=>{play('rattle');later(.9,()=>play('creak'));}},p2:{img:'p2.ham',x:1228,y:966,s:.64,T:2.4,go:()=>[.35,.95,1.55].forEach(t=>later(t,()=>play('wood',360)))},nest:{img:'nest.a',x:778,y:440,s:.66,ts:1.4,T:2.4,go:()=>[.3,1.2].forEach(t=>later(t,()=>play('tweet')))}},
 fgo:()=>{[.2,.8,1.4,2,2.6].forEach((t,i)=>later(t,()=>{play('wood',360);play('note',[523,587,659,587,784][i]);}));later(1.1,()=>play('tweet'));later(2.6,()=>play('tweet'));},
 draw(A){const u=A.e('man'),h=A.e('house'),p=A.e('p2'),n=A.e('nest'),f=A.f,fin=m(f,.2,3.4);sky(A,90);A.seek0=0;A.sc('bush','bush',1340,862,.9,{hop:12,fx:['tweet']});A.seek();A.sc('mu','mush',690,985,.9,{fx:['blip']});A.sc('mu2','mush',1352,990,.75,{fx:['blip']});
  A.sc('br','branch',785,452,1,{swing:3,hop:0,fx:['creak']});A.item('nest',{id:m(n,.3,.9)||m(n,1.2,1.9)||m(f,1,1.7)||m(f,2.5,3.2)?'nest.b':0});
  A.item('house',{id:m(h,.9,1.8)?'h.stick.b':0,r:wig(h,.1,.9,2.4,22)});
  A.item('man',{id:m(u,.35,.95)||m(u,1.35,1.95)?'uncle.b':0});
  const hit=p>=0?m(p,.2,.45)||m(p,.8,1.05)||m(p,1.4,1.65):fin&&m(f%.6,.3,.6);A.item('p2',{id:hit?0:(m(p,.15,2.1)||fin)?'p2.ham2':0});if(fin)notes(A,1228,690,(f%1.2)/1.2);}},
// 4 紅磚房子
{bg:'bg.4',FT:5,sk:{img:'sq.a',hap:'sq.h',x:1336,y:662,s:1},
 st:{man:{img:'aunt.a',x:778,y:958,s:.52,T:2.2,go:()=>{play('hey',430);later(.3,()=>play('clank'));later(1.1,()=>play('clank'));}},house:{img:'h.brick',x:1010,y:815,s:.98,T:2.8,go:()=>{[.2,.7,1.2].forEach(t=>later(t,()=>play('wood',300)));later(1.8,()=>play('puff'));}},p3:{img:'p3.trowel',x:1170,y:966,s:.6,T:2.6,go:()=>{later(.3,()=>play('wood',500));later(1.3,()=>play('blow'));}},pot:{img:'pot.a',x:1298,y:984,s:.52,ts:1.5,T:2.2,go:()=>{play('rattle');later(1.2,()=>play('dong'));}}},
 fgo:()=>{[.4,1,1.6].forEach(t=>later(t,()=>play('wood',220)));later(2.4,()=>play('win'));},
 draw(A){const u=A.e('man'),h=A.e('house'),p=A.e('p3'),q=A.e('pot'),f=A.f,fin=m(f,.2,3.6);sky(A,100);A.put('sun',700,210,.7);
  for(const[x,y]of[[1420,630],[700,610]]){const k=(A.t*.25+x*.01)%1;A.sc('fish'+x,'fish',x+Math.sin(A.t*.5)*30,y,.8,{hop:56,fx:['dip']});}
  A.sc('bf','bfly.a',640+Math.sin(A.t*.7)*30+80,420+Math.sin(A.t*1.6)*18,1,{id2:'bfly.b',hop:44,fx:['note',880]});A.sc('rock','rock',1336,722,.9,{hop:0,fx:['wood',200]});A.seek();
  A.item('house',{id:m(h,.2,.7)?'h.brick.0':m(h,.7,1.2)?'h.brick.1':m(h,1.2,1.7)?'h.brick.2':0});
  if(A.on('house')){if(h>1.6&&h<2.8||f>=0)smoke(A,1096,398,1,f>=0?1:hump(1.6,1.9,2.4,2.8,h),.5);}
  A.item('man',{id:m(u,.2,.7)||m(u,1,1.5)||m(f,.3,1.6)?'aunt.b':0});
  A.item('p3',{id:m(p,.3,.8)||m(p,.95,1.15)?'p3.trowel2':m(p,1.3,2.4)?'p3.trowel2':fin?'p3.point':0,dx:wig(p,.2,1.2,8,14),dy:-hopA(f,.4,2.2,2,24)});
  A.item('pot',{id:m(q,.15,1.2)?'pot.b':0,dy:-hopA(q,.15,1.2,2,12)});word(A,'好堅固！',1010,330,hump(1.4,1.7,3.2,3.7,f),46,'#fffaf0','#cf5f43');}},
// 5 呼！稻草飛了
{bg:'bg.5',FT:6,endAt:3.9,sk:{img:'sq.a',hap:'sq.h',x:702,y:546,s:1},
 st:{house:{img:'h.straw',x:1000,y:822,s:.95,T:1.8,go:()=>play('rattle')},wolf:{img:'wf.stand',x:756,y:958,s:.6,T:2.4,go:()=>{later(.3,()=>play('wood',170));later(.8,()=>play('wood',170));}},p1:{img:'p1.stand',x:1232,y:968,s:.62,T:2.4,go:()=>{play('oink');later(.8,()=>play('oink'));},after:()=>({x:1282,y:968})}},
 fgo:()=>{later(.1,()=>play('blow'));later(1,()=>{play('blow');play('heave');});later(1.5,()=>play('blow'));later(1.9,()=>{play('puff');play('pop');});later(2.6,()=>play('oink'));later(3,()=>play('hop'));},
 draw(A){const h=A.e('house'),w=A.e('wolf'),a=A.e('p1'),f=A.f,gone=f>=1.9;A.put('sun',1330,250,.75);sky(A,110);A.sc('crow','crow',1010+Math.sin(A.t*.5)*26,270,1,{hop:40,fx:['quack']});A.sc('st1','stack',1400,640,.45,{hop:14,fx:['puff']});A.sc('fence','fence',700,640,1,{hop:8,fx:['wood',420]});A.seek();
  if(gone){A.put('h.straw.fall',1000,822+4,.95,0,.95*(1+Math.abs(wig(h,0,1.4,.1,18))));if(!thumb){const s=A.q('house');A.hit('pile',830,720,340,110,['puff']);}}
  else A.item('house',{r:wig(h,.15,1.5,2.6,24)+(m(f,1,1.9)?Math.sin(f*40)*3.4*ss(1,1.9,f):0)});
  debris(A,'wisp',f,1.9,1000,780,22);
  A.item('wolf',{id:m(w,.2,.5)||m(w,.75,1.05)?'wf.knock':m(w,.05,1.9)?'wf.knock2':m(f,.1,1)?'wf.in':m(f,1,2.8)?'wf.blow':f>=2.8?'wf.stand':0,k:m(f,.1,1)?1+.07*ss(.1,.9,f):1,dx:wig(w,.2,1,7,20)});
  wind(A,840,720,hump(1,1.3,2.5,2.9,f));
  const r=ss(2.4,3.6,f);A.item('p1',{id:m(a,.2,2)?'p1.no':m(f,.3,1.9)?'p1.sad':f>=1.9?'p1.run':0,dx:(f>=0?lerp(0,50,r):0)+wig(a,.2,2,10,16),dy:-hopA(f,2.4,3.8,4,26)});
  word(A,'叩叩！',848,560,hump(.3,.5,1.3,1.7,w),40);word(A,'呼！',900,540,hump(1,1.3,2.4,2.8,f),62,'#fffaf0','#cf5f43');}},
// 6 呼呼！樹枝倒了
{bg:'bg.6',FT:6.2,endAt:4.1,sk:{img:'sq.a',hap:'sq.h',x:1345,y:590,s:1},
 st:{house:{img:'h.stick',x:985,y:822,s:.95,T:2,go:()=>{play('rattle');later(.6,()=>play('creak'));}},p1:{img:'p1.sad',x:1122,y:966,s:.54,T:2.4,go:()=>{play('blow');later(.7,()=>play('oink'));},after:()=>({x:1154,y:966})},p2:{img:'p2.ham',x:1266,y:966,s:.54,T:2.4,go:()=>{play('oink');later(.5,()=>play('wood',420));},after:()=>({x:1284,y:966})},wolf:{img:'wf.stand',x:744,y:958,s:.6,T:2.4,go:()=>{later(.3,()=>play('wood',170));later(.8,()=>play('wood',170));}}},
 fgo:()=>{later(.1,()=>play('blow'));later(.8,()=>play('blow'));later(1.6,()=>{play('blow');play('heave');});later(2.3,()=>{play('rattle');play('clank');});later(3,()=>play('oink'));later(3.5,()=>play('hop'));},
 draw(A){const h=A.e('house'),a=A.e('p1'),b=A.e('p2'),w=A.e('wolf'),f=A.f,gone=f>=2.3;A.put('cloud.p',600+Math.sin(A.t*.12)*30,110,.7);A.put('cloud.p',1240,200,.6);
  A.sc('br','branch',742,452,1,{swing:3,hop:0,fx:['creak']});A.sc('owl','owl.a',725,452,.9,{id2:'owl.b',hop:16,fx:['owl']});A.sc('bush','bush',672,872,.8,{hop:12,fx:['tweet']});A.seek();
  if(gone){A.put('h.stick.fall',985,826,.95,0,.95*(1+Math.abs(wig(h,0,1.4,.1,18))));if(!thumb)A.hit('pile',820,750,330,80,['rattle']);}
  else A.item('house',{r:wig(h,.15,1.7,3,22)+(m(f,1.4,2.3)?Math.sin(f*40)*3.4*ss(1.4,2.3,f):0)});
  debris(A,'twig',f,2.3,985,780,20);
  A.item('wolf',{id:m(w,.2,.5)||m(w,.75,1.05)?'wf.knock':m(w,.05,1.9)?'wf.knock2':m(f,.1,1.5)?'wf.in':m(f,1.5,3.2)?'wf.blow':0,k:m(f,.1,1.5)?1+.09*ss(.1,1.4,f):1,dx:wig(w,.2,1,7,20)});
  wind(A,828,720,hump(1.5,1.8,3,3.4,f));const r=ss(2.8,4,f);
  A.item('p1',{id:f>=2.3?'p1.run':0,dx:f>=0?lerp(0,32,r):0,dy:-hopA(a,.1,1.8,4,9)-hopA(f,2.8,4.2,4,24),k:a>=0?1+.03*Math.abs(Math.sin(a*9))*hump(0,.2,1.8,2.2,a):1});
  A.item('p2',{id:m(b,.2,.6)||m(b,.9,1.3)||m(b,1.6,1.9)?'p2.hide':f>=2.3?'p2.run':m(f,.2,2.3)?'p2.hide':0,dx:(f>=0?lerp(0,6,r):0)+wig(b,.2,1.9,6,14),dy:-hopA(f,2.9,4.3,4,24)});
  word(A,'呼呼！',900,520,hump(1.5,1.8,3,3.4,f),64,'#fffaf0','#cf5f43');word(A,'叩叩！',836,560,hump(.3,.5,1.3,1.7,w),40);}},
// 7 吹不倒
{bg:'bg.7',dark:1,FT:7,endAt:4.9,sk:{img:'sq.a',hap:'sq.h',x:1352,y:842,s:.85},
 st:{p1:{img:'p1.win',x:955,y:838,s:.56,T:2.6,go:()=>{later(.2,()=>play('oink'));later(1.5,()=>play('hop'));}},p2:{img:'p2.win',x:1215,y:838,s:.56,T:2.6,go:()=>{later(.2,()=>play('oink'));later(1.5,()=>play('hop'));}},p3:{img:'p3.win',x:1085,y:572,s:.48,ts:1.5,T:2.4,go:()=>{play('note',660);later(.8,()=>play('note',784));}},wolf:{img:'wf.stand',x:748,y:958,s:.6,T:2.8,go:()=>{later(.3,()=>play('wood',140));later(.9,()=>play('wood',140));later(1.5,()=>play('squeak'));},after:()=>({x:748,y:958})}},
 fgo:()=>{[.3,1.6,2.9].forEach(t=>later(t,()=>play('blow')));later(4.2,()=>play('wood',110));later(4.9,()=>play('laugh'));},
 draw(A){const a=A.e('p1'),b=A.e('p2'),d=A.e('p3'),w=A.e('wolf'),f=A.f,done=f>=4.6;A.put('moon',720,170,1);for(const[x,y]of[[900,110],[1290,210],[640,330],[1420,90]])A.sc('s'+x,'star',x,y,1+.12*Math.sin(A.t*2+x),{hop:18,fx:['note',880]});A.sc('moonhit','moon',720,170,1,{hop:12,fx:['bell']});
  smoke(A,1230,282,1.1,1,.3);A.sc('sm','smoke',1232,262,.9,{hop:24,fx:['puff']});A.sc('flower','pot.f',1352,930,1,{swing:8,fx:['blip']});
  const peek=e=>e>=0?110*(hump(.35,.7,1,1.35,e)):0,win=(x,id,e)=>A.clip(c=>c.rect(x-68,681,136,150),()=>A.item(id,{id:m(e,1.35,2.4)||done?id+'.win2':0,dy:peek(e)}));win(955,'p1',a);win(1215,'p2',b);A.put('sill',955,832,1);A.put('sill',1215,832,1);
  A.clip(c=>c.ellipse(1085,507,72,72,0,0,7),()=>A.item('p3',{id:(m(d,.2,2.1)&&m(d%.8,.2,.7))||done?'p3.win2':0,r:wig(d,.2,2,6,8)}));A.put('rsill',1085,558,1);
  const puff=m(f,.3,1)||m(f,1.6,2.3)||m(f,2.9,3.6),inh=m(f,0,.3)||m(f,1,1.6)||m(f,2.3,2.9);
  A.item('wolf',{id:m(w,.2,.5)||m(w,.8,1.1)?'wf.knock':m(w,1.4,2.5)?'wf.shake':inh?'wf.in':puff?'wf.blow':m(f,3.6,4.2)?'wf.ouch':f>=4.2?'wf.sit':0,k:inh?1.05:1,dx:wig(w,.2,1.2,8,20),dy:-hopA(f,4.2,4.6,1,30)});
  for(const t of[.3,1.6,2.9])wind(A,828,690,hump(t,t+.15,t+.55,t+.8,f));
  A.seek();word(A,'呼！',830,560,hump(.3,.45,.9,1.1,f),46);word(A,'呼！呼！',860,520,hump(1.6,1.75,2.2,2.4,f),52);word(A,'呼——',890,480,hump(2.9,3.05,3.6,3.8,f),60,'#fffaf0','#cf5f43');word(A,'好累……',760,620,hump(4.4,4.7,6.2,6.7,f),40,'#4a2a24','#f0c566');}},
// 8 拔蘿蔔
{bg:'bg.8',FT:6,endAt:2.6,sk:{img:'sq.a',hap:'sq.h',x:1322,y:584,s:.85},
 st:{rooster:{img:'roo.a',x:722,y:798,s:.82,ts:1.3,T:2.4,go:()=>later(.3,()=>play('cock'))},p3:{img:'p3.basket',x:975,y:952,s:.62,T:2.6,go:()=>{later(.4,()=>play('heave'));later(1.4,()=>play('heave'));},after:()=>({x:1268,y:952})},turnip:{img:'turnip.a',x:1165,y:976,s:.66,T:2.4,go:()=>{play('squeak');later(.6,()=>play('hop'));later(1.5,()=>play('dip'));}},wolf:{img:'wf.stand',x:842,y:752,s:.44,ts:1.2,T:3,go:()=>{later(.3,()=>play('blow'));later(1.9,()=>play('hey',180));}}},
 fgo:()=>{later(.3,()=>play('heave'));later(.9,()=>play('heave'));later(1.4,()=>play('pop'));later(2,()=>play('hop'));later(2.6,()=>play('hop'));later(3.6,()=>play('hey',180));},
 draw(A){const r=A.e('rooster'),p=A.e('p3'),t=A.e('turnip'),w=A.e('wolf'),f=A.f,out=f>=1.4;A.put('sun',640,430-(f>=0?ss(0,4,f)*60:0),.9);sky(A,100);bird(A,1100,300);A.sc('scare','scare',1322,800,.8,{swing:7,fx:['rattle']});
  for(const x of[610,720,1400,1500])A.sc('lf'+x,'leafs',x,806,.9,{swing:14,fx:['note',500+x%300]});A.seek();A.sc('post','post',722,906,1,{hop:0,fx:['wood',300]});
  A.item('rooster',{id:m(r,.3,1.8)?'roo.b':0,dy:-hopA(r,.3,.9,1,16)});
  A.item('wolf',{id:m(w,.3,1.8)?'wf.yawn':m(w,1.8,2.7)?'wf.rub':m(f,2.2,3.4)?'wf.up':f>=3.4?'wf.scratch':0});
  if(out){A.put('bkt1',918,936,.62);A.put('soil',1165,976,.66);if(!thumb)A.hit('soil',1110,950,110,30,['dip']);}else A.item('turnip',{id:m(t,.6,1.5)?'turnip.b':0,r:wig(t,.05,1.8,7,14)+(m(f,.2,1.4)?Math.sin(f*30)*6:0)});
  const go=ss(1.9,3.4,f),dx=f<0?0:lerp(0,70,ss(0,.3,f))+lerp(0,223,go);
  A.item('p3',{id:out?'p3.carry':m(p,.4,1)||m(p,1.4,2)||m(f,.3,.8)||m(f,.95,1.4)?'p3.pull':0,dx:f<0?0:dx,dy:-hopA(f,1.9,3.4,4,30)});
  word(A,'咕咕咕！五點！',835,560,hump(.3,.6,1.8,2.2,r),36,'#4a2a24','#f0c566');word(A,'啵！',1150,690,hump(1.4,1.55,2.2,2.6,f),60,'#fffaf0','#cf5f43');word(A,'咦？',850,480,hump(3.6,3.9,5,5.5,f),40);}},
// 9 蘋果樹上
{bg:'bg.9',FT:6,endAt:2.8,sk:{img:'sq.a',hap:'sq.h',x:982,y:770,s:.85},
 st:{p3:{img:'p3.sit',x:1076,y:632,s:.58,T:2.4,go:()=>{play('hop');later(.8,()=>play('oink'));},after:()=>({x:1100,y:962})},apple:{img:'apple',x:1234,y:576,s:.62,ts:1.4,T:2.6,go:()=>[.3,1.1].forEach(t=>later(t,()=>play('note',700)))},basket:{img:'abasket',x:1262,y:964,s:.62,ts:1.3,T:2,go:()=>{play('hop');later(.7,()=>play('wood',420));}},wolf:{img:'wf.stand',x:772,y:962,s:.6,T:2.4,go:()=>{play('hey',180);later(.5,()=>play('hop'));later(1.2,()=>play('hop'));},after:()=>({x:200,y:962})}},
 fgo:()=>{later(.3,()=>play('hop'));later(.7,()=>play('blow'));later(1.5,()=>play('hey',180));later(2.6,()=>play('dip'));later(3.2,()=>play('hop'));later(3.8,()=>play('oink'));},
 draw(A){const p=A.e('p3'),a=A.e('apple'),b=A.e('basket'),w=A.e('wolf'),f=A.f;A.put('cloud',520+Math.sin(A.t*.12)*30,120,.6);bird(A,1330,200);
  for(const[x,y]of[[790,250],[900,120],[1180,140],[1320,330]])A.sc('ap'+x,'applet',x,y,1.2,{swing:14,fx:['note',600+x%300]});A.sc('snail','snail',690+((A.t*4)%40),990,1,{hop:10,fx:['squeak']});A.seek();
  A.item('apple',{r:a>=0?Math.sin(a*5)*24*(1-ss(.2,2.5,a)):Math.sin(A.t*1.2)*3});
  const down=ss(2.3,2.9,f),run=ss(3.2,4.4,f);A.item('p3',{id:m(p,.3,2)?'p3.sit2':m(f,.1,.9)?'p3.throw':m(f,.9,2.3)?'p3.sit2':f>=2.9?'p3.run':f>=2.3?'p3.run':0,dx:(f>=0?lerp(0,-26,down)+lerp(0,50,run):0)+wig(p,.2,2,9,9),dy:(f>=0?lerp(0,330,down*down):0)-hopA(f,3.2,4.6,4,24)-hopA(p,.1,.7,1,14)});
  if(m(f,.6,1.8)&&!thumb){const k=(f-.6)/1.2;A.put('apple1',lerp(1136,420,k),lerp(470,900,k*k)-Math.sin(k*Math.PI)*120,.6,-k*500);}
  A.item('basket',{id:m(b,.15,.6)||m(b,.8,1.2)?'abasket.b':0,dy:-hopA(b,.1,1.3,2,14)});
  A.item('wolf',{id:m(w,.2,2.1)?'wf.up':m(f,.1,1.3)?'wf.up':f>=1.3?'wf.run':0,dy:-hopA(w,.4,1.9,3,26)-hopA(f,1.4,3,5,24),dx:f>=0?-ss(1.4,3.2,f)*572:0});
  word(A,'看招！',1100,330,hump(.2,.45,1.3,1.6,f),42,'#4a2a24','#f0c566');word(A,'我的蘋果！',800,560,hump(1.3,1.6,2.4,2.7,f),38);}},
// 10 滾下山
{bg:'bg.10',FT:6.4,endAt:3.4,sk:{img:'sq.a',hap:'sq.h',x:1301,y:344,s:.85},
 st:{tub:{img:'tub',x:1112,y:792,s:.7,ts:1.2,T:2.2,go:()=>[.2,.8,1.4].forEach(t=>later(t,()=>play('wood',240))),after:()=>({x:902,y:866})},p3:{img:'p3.stand',x:1272,y:732,s:.56,T:2.6,go:()=>{play('blip');later(.5,()=>play('bell'));},after:()=>({x:902,y:760})},wolf:{img:'wf.stand',x:754,y:920,s:.56,T:2.4,go:()=>{play('hey',180);later(.6,()=>play('yum'));},after:()=>({x:200,y:920})}},
 fgo:()=>{later(.1,()=>play('hop'));later(.9,()=>play('wood',200));[1.4,1.7,2,2.3,2.6,2.9].forEach((t,i)=>later(t,()=>play('gulu',3)));later(2,()=>play('hey',240));later(3.3,()=>play('pop'));later(3.8,()=>play('laugh'));},
 draw(A){const t=A.e('tub'),p=A.e('p3'),w=A.e('wolf'),f=A.f;sky(A,110);A.put('sun',660,220,.75);bird(A,900,330);for(const[x,y]of[[1180,560],[1420,480]])A.sc('fg'+x,'flag',x,y,.8,{swing:10,fx:['puff']});A.sc('bal','balloon',1180,458,.72,{swing:9,fx:['squeak']});A.seek();
  const roll=ss(1.3,3.2,f),bx=lerp(1112,902,roll),by=lerp(792,866,roll),inn=f>=.95;
  A.item('wolf',{id:m(w,.2,2)?'wf.lick':m(f,1.5,2.2)?'wf.jump':f>=2.2?'wf.run':0,dy:-hopA(w,.3,1.5,2,22)-hopA(f,1.5,2.3,1,80)-hopA(f,2.3,3.6,4,26),dx:wig(w,.3,1.8,12,6)-(f>=0?ss(2.2,3.4,f)*560:0)});
  if(m(f,1.3,3.2)){A.put('tub.roll',bx,by-60-hopA(f,1.3,3.2,4,26),.7,-roll*720);}
  else if(f>=3.2){A.put('tub.pig',902,866,.7,wig(t,0,1.8,6,14)+wig(p,0,1.8,6,14));if(!thumb)A.hit('tubpig',830,690,144,180,['oink']);}
  else{A.item('tub',{id:inn?'tub.open':0,r:wig(t,.1,1.8,9,11)});}
  if(!inn){const k=ss(.2,.95,f);A.item('p3',{id:m(p,.3,2.2)?'p3.idea':m(f,0,.95)?'p3.run':0,dx:f>=0?-k*160:0,dy:-hopA(p,.2,.8,1,18)-(f>=0?Math.sin(k*Math.PI)*130+k*(-60):0)});}
  word(A,'咕嚕咕嚕！',1010,600,hump(1.5,1.8,2.9,3.2,f),46,'#4a2a24','#f0c566');word(A,'怪物啊！',760,540,hump(1.9,2.1,2.9,3.2,f),40,'#fffaf0','#cf5f43');}},
// 11 煙囪下的熱鍋
{bg:'bg.11',FT:6.6,endAt:3.4,sk:{img:'sq.a',hap:'sq.h',x:1168,y:590,s:.85},
 st:{pot:{img:'pot.w',x:1000,y:842,s:.74,T:2.6,go:()=>{play('gulu',7);later(1.2,()=>play('gulu',5));}},p3:{img:'p3.lid',x:1232,y:968,s:.6,T:2.4,go:()=>{play('oink');later(.5,()=>play('clank'));}},p1:{img:'p1.log',x:764,y:968,s:.6,T:2.6,go:()=>{later(.5,()=>play('hop'));later(1.2,()=>play('wood',240));later(1.3,()=>play('puff'));}},wolf:{img:'wf.flue',x:1000,y:545,s:.72,T:2.4,go:()=>{play('creak');later(.9,()=>play('squeak'));},after:()=>({x:1000,y:-300})}},
 fgo:()=>{later(.1,()=>play('creak'));later(.85,()=>{play('water');play('dip');});later(1.8,()=>play('hey',520));later(2.2,()=>play('pop'));later(3.1,()=>play('clank'));later(3.8,()=>play('laugh'));},
 draw(A){const p=A.e('pot'),d=A.e('p3'),a=A.e('p1'),w=A.e('wolf'),f=A.f,shut=f>=3.1;
  A.sc('clock','clock',690,270,1,{swing:14,fx:['dong']});A.sc('cat','cat.a',1322,420,.8,{id2:'cat.b',hop:10,fx:['squeak']});A.seek();
  const flare=m(a,1.2,2.3);A.put((Math.floor(A.t*5)%2)||flare?'fire.b':'fire.a',1000,866,flare?1.35:1.2);
  if(f<0)A.item('wolf',{id:m(w,.4,1)||m(w,1.4,1.9)?'wf.flue2':0,dy:w>=0?hump(.1,.7,1.3,2.1,w)*62:0});
  else if(f<3){const y=f<.85?lerp(545,880,ss(.1,.85,f)):f<1.8?880+Math.sin(f*30)*5:lerp(880,-240,ss(1.8,2.7,f));A.clip(c=>c.rect(700,-400,600,f<1.8?1152:1262),()=>A.item('wolf',{id:'wf.jump',dy:y-545}));}
  else if(!thumb){}
  A.item('pot',{id:shut?'pot.a':m(p,.2,2.3)||m(f,.85,2.4)?(Math.floor(A.t*6)%2?'pot.w2':'pot.w'):0,r:wig(p,.2,2,2,30)+wig(f,.85,1.9,4,34)});
  if(A.on('pot'))steam(A,1000,736,.8,p>=0?.35+.65*hump(.05,.35,2,2.4,p):m(f,.8,3.1)?1:.35);
  if(m(f,.85,1.6))for(let i=0;i<8;i++){const k=(f-.85)/.75;at(A,'smoke',1000+(i-3.5)*46*(.4+k),735-Math.sin(k*Math.PI)*(60+i%3*30),.45,1-k);}
  A.item('p1',{id:m(a,.4,1.9)?(a<.8?'p1.log2':'p1.stand'):f>=2.6?'p1.yay':0,dy:-hopA(f,3.6,5.4,4,28)});
  if(m(a,.8,1.25)&&!thumb){const k=(a-.8)/.45;A.put('log1',lerp(790,975,k),lerp(848,850,k)-Math.sin(k*Math.PI)*90,.62,k*300);}
  A.item('p3',{id:shut?'p3.point':m(d,.3,1.8)||m(f,1.9,3.1)?'p3.lid2':0,dy:-hopA(d,.2,.7,1,18)-hopA(f,3.6,5.4,4,28)});
  word(A,'咚！',850,640,hump(.85,1,1.6,1.9,f),56,'#fffaf0','#28587a');word(A,'燙燙燙！',1010,420,hump(1.8,2,2.8,3.2,f),52,'#fffaf0','#cf5f43');}},
// 12 熱熱的晚餐
{bg:'bg.12',FT:5.6,sk:{img:'sq.a',hap:'sq.h',x:1122,y:464,s:.85},
 st:{mom:{img:'mom.sit',x:738,y:816,s:.6,T:2.4,go:()=>{play('oink');later(.5,()=>play('note',660));}},p1:{img:'p1.table',x:884,y:816,s:.56,T:2.4,go:()=>later(.5,()=>play('yum'))},p2:{img:'p2.table',x:1116,y:816,s:.56,T:2.4,go:()=>later(.5,()=>play('yum'))},p3:{img:'p3.table',x:1262,y:816,s:.56,T:2.4,go:()=>{play('oink');later(.6,()=>play('wood',300));}},soup:{img:'soup',x:1000,y:832,s:.76,ts:1.3,T:2.6,go:()=>{[.3,.8,1.3].forEach(t=>later(t,()=>play('gulu',2)));}}},
 fgo:()=>{play('win');later(.8,()=>play('yum'));later(1.6,()=>play('squeak'));later(2.6,()=>play('laugh'));later(3.6,()=>play('oink'));},
 draw(A){const w=A.e('mom'),a=A.e('p1'),b=A.e('p2'),d=A.e('p3'),s=A.e('soup'),f=A.f,fin=m(f,.2,4.4);
  for(const[x,y]of[[890,230],[952,290],[1090,220],[1060,380],[900,390]])A.sc('s'+x,'star',x,y,.7+.1*Math.sin(A.t*2+x),{hop:14,fx:['note',880]});
  if(m(f,1.4,4))A.clip(c=>c.rect(854,186,292,260),()=>A.put('runwolf',lerp(1260,730,(f-1.4)/2.6),430-hopA(f,1.4,4,8,22),1));A.put('winbar',0,0,1);A.put('curtain',1000,336,1);A.seek();A.sc('lamp','lamp',1000,146,1,{swing:8,fx:['bell']});
  A.item('mom',{id:m(w,.3,1.9)||fin?'mom.sit2':0,dy:-hopA(f,.4,2,2,12)});
  const sip=(e,id)=>m(e,.4,2)?id+'.eat':fin&&m(f%1.2,.4,1)?id+'.eat':0;A.item('p1',{id:sip(a,'p1'),dy:-hopA(f,.6,2.4,2,12)});A.item('p2',{id:sip(b,'p2'),dy:-hopA(f,.8,2.6,2,12)});
  A.item('p3',{id:m(d,.3,2)?'p3.pat':fin?'p3.win2':0,dy:wig(d,.3,2,7,12)-hopA(f,1,2.8,2,12)});
  A.put('table',1000,806,1);for(const x of[738,884,1116,1262])A.put('bowlp',x,850,.9);
  A.item('soup',{id:m(s,.3,.75)||m(s,1.2,1.65)?'soup.b':0});if(A.on('soup'))steam(A,1000,736,.9,fin?1:s>=0?.6+.4*hump(.05,.35,2,2.4,s):.6);
  word(A,'好好喝！',1000,540,hump(2.2,2.5,4.4,4.9,f),44,'#4a2a24','#f0c566');}}
]});}

START();
