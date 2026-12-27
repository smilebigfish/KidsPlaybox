// 《狼來了》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 scenes.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#c0453a')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#ffd86a'],blue=['#fffaf0','#47759f'],gray=['#fffaf0','#5f6786'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const hearts=(A,x,y,f,a,b)=>{if(!m(f,a,b))return;for(let i=0;i<3;i++){const k=((f-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,f),()=>A.put('heart',x+(i-1)*56+Math.sin(k*6+i)*12,y-k*120,.8));}};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<2;i++){const k=((t-a)*.9+i*.5)%1;fade(A,Math.sin(k*Math.PI),()=>A.put('note',x+Math.sin(k*5+i)*16+i*30,y-k*90,1));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.4+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.5+k*.6),y+Math.sin(g)*r*(.4+k*.5),.5+k*.5,k*90));}};
// 喊聲一圈一圈往 (x2,y2) 傳
const waves=(A,x,y,x2,y2,t,a,b)=>{if(!m(t,a,b))return;const g=Math.atan2(y2-y,x2-x)*180/Math.PI;for(let i=0;i<3;i++){const k=((t-a)*.9+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('wave.a',lerp(x,x2,k*.8),lerp(y,y2,k*.8),.55+k*.55,g));}};
// 跑起來腳邊的小灰塵
const dust=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*2+i/3)%1;fade(A,(1-k)*.9,()=>A.put('dust',x-20-k*70,y-12-k*26-i*6,.7+k));}};
const cloud=(A,n,x,y,s,id='cloud')=>A.sc(n,id,x+Math.sin(A.t*.12+x)*26,y,s,{hop:22,fx:['puff']});
const flower=(A,n,x,y,s=.9)=>A.sc(n,'flower',x,y,s,{swing:16,fx:['bell']});
// 背景裡的月亮：點了閃星星
const moonHit=(A,x,y)=>{A.hit('mn',x-62,y-62,124,124,'bell');const w=Math.abs(A.wob('mn'));if(w>.02)for(let i=0;i<5;i++)fade(A,w,()=>A.put('spark',x+Math.cos(i*1.26)*92,y+Math.sin(i*1.26)*92,.5+w*.6));};
const M={img:'frog',hap:'frog.h'};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
const baa=(t,f=330)=>{later_(t,'hey',f);later_(t+.22,'hey',f*.94);};
const bark=t=>{later_(t,'hop');later_(t+.2,'quack');};
BOOK({side:'#e6dcc4',tray:'#7ba3bf',pages:[
// 1 看羊的小牧童
{bg:'bg.1',FT:5,sk:{...M,x:694,y:764,s:.55},
 st:{boy:{img:'boy.stand',x:1222,y:988,s:.56,T:2.4,go:()=>{later_(.3,'hey',560);}},big:{img:'big.stand',x:905,y:778,s:.66,T:2.6,go:()=>{lst([.5,1.3],'yum');}},lamb:{img:'lamb.stand',x:772,y:988,s:.6,ts:1.2,T:2.2,go:()=>{lst([.2,.9],'hop');baa(1.4,620);}},dog:{img:'dog',x:1004,y:992,s:.82,ts:1.15,T:2.2,go:()=>{bark(.3);bark(1.1);}}},
 fgo:()=>{bark(.3);baa(.9,300);baa(1.4,560);later_(2.6,'blow');later_(4.2,'win');},
 draw(A){const b=A.e('boy'),g=A.e('big'),l=A.e('lamb'),d=A.e('dog'),f=A.f;cloud(A,'c1',1000,230,.5);cloud(A,'c2',760,330,.34);
  A.sc('bd','bg.bird',1358,757,.5,{id2:'bg.bird2',hop:34,fx:['tweet']});flower(A,'fl',1110,830,.8);A.seek();
  A.item('big',{id:m(g,.3,2)?alt(g,1.7,'big.eat','big.happy'):m(f,.6,2.4)?'big.happy':0,dy:-hopA(f,.8,2.2,2,28)});
  A.item('lamb',{id:m(l,.2,1.9)?'lamb.jump':m(f,1.2,2.6)?'lamb.jump':0,dy:-hopA(l,.2,1.7,2,90)-hopA(f,1.2,2.6,2,70)});
  A.item('dog',{id:m(d,.2,1.9)?alt(d,5,'dog.bark','dog.bark2'):m(f,.2,2.4)?alt(f,5,'dog.bark','dog.bark2'):0,dy:-hopA(d,.2,1.6,3,26)});
  A.item('boy',{id:m(b,.2,1.9)?alt(b,3,'boy.wave','boy.wave2'):m(f,2.4,3.9)?'boy.yawn':f>=3.9?'boy.bored':0,dy:-hopA(b,.3,1.5,2,24),sy:1+.05*arc(2.5,3.8,f)});
  word(A,'汪！',1000,790,hump(.3,.45,1.5,1.9,f),40,...gold);word(A,'咩～',885,590,hump(.9,1.05,2,2.4,f),40,...blue);word(A,'哈～欠',1190,660,hump(2.6,2.9,4.2,4.8,f),46,...gray);}},
// 2 狼來了！
{bg:'bg.2',FT:5,endAt:2.8,sk:{...M,x:962,y:996,s:.55},
 st:{boy:{img:'boy.bored',x:872,y:768,s:.56,T:2.4,go:()=>{later_(.3,'hey',520);later_(1.1,'hey',600);}},sheep:{img:'sh.stand',x:1186,y:990,s:.7,T:2.2,go:()=>{play('hop');baa(.7,380);}},bird:{img:'bird',x:1236,y:614,s:.95,ts:1.3,T:2.4,go:()=>{lst([.2,.6,1],'tweet');}},dog:{img:'dog',x:768,y:992,s:.78,ts:1.15,T:2.2,go:()=>{bark(.4);}}},
 fgo:()=>{[.4,1.4,2.4].forEach(t=>{later_(t,'hey',640);later_(t+.25,'hey',520);});later_(3.6,'dong');later_(4.3,'win');},
 draw(A){const b=A.e('boy'),q=A.e('sheep'),r=A.e('bird'),d=A.e('dog'),f=A.f;cloud(A,'c1',920,250,.46);cloud(A,'c2',1270,330,.4);
  A.sc('mw','sign',1330,900,.9,{swing:14,fx:['creak']});flower(A,'fl',1036,996,.85);A.seek();
  waves(A,900,560,1150,540,f,.3,3.6);
  A.item('dog',{id:m(d,.2,2)?alt(d,2.2,'dog.c','dog.b'):m(f,.4,3.6)?alt(f,4,'dog.bark','dog.c'):0,r:wig(d,.2,1.9,6,7)});
  A.item('sheep',{id:m(q,.2,1.9)?alt(q,2.4,'sh.scared','sh.stand'):m(f,.4,3.6)?'sh.scared':0,dy:-hopA(q,.2,.9,1,70)-hopA(f,.5,1.3,1,50)});
  const u=m(r,.2,2.2)?ss(.2,2.2,r):0;
  A.item('bird',{id:m(r,.2,2.1)?alt(r,8,'bird.up','bird.sing'):m(f,.5,2.6)?alt(f,8,'bird.up','bird.sing'):0,dx:-Math.sin(u*Math.PI)*60,dy:-Math.sin(u*Math.PI)*110-hopA(f,.5,2.6,3,30)});
  A.item('boy',{id:m(b,.2,2.1)?alt(b,2.2,'boy.shout','boy.shout2'):m(f,.3,3.4)?alt(f,2,'boy.shout','boy.shout2'):f>=3.4?'boy.laugh':0,dy:-hopA(f,.3,3.3,3,26)});
  word(A,'狼來了！',1110,450,Math.max(hump(.4,.6,1.2,1.5,f),hump(1.5,1.7,2.3,2.6,f)),58);word(A,'狼來了！',1110,450,hump(2.6,2.8,3.8,4.3,f),66);word(A,'嘻嘻……',830,470,hump(3.6,3.9,4.6,5,f),40,...gold);}},
// 3 大家跑上山
{bg:'bg.3',FT:5.6,endAt:3,sk:{...M,x:884,y:996,s:.55},
 st:{farmer:{img:'f.run',x:764,y:986,s:.47,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',200);later_(.4,'hey',260);}},baker:{img:'m.run',x:1120,y:786,s:.42,T:2.4,go:()=>{lst([.3,.6,.9],'wood',320);later_(.4,'hey',480);}},granny:{img:'g.run',x:998,y:992,s:.48,T:2.6,go:()=>{lst([.3,.8,1.3],'clank');}},boy:{img:'boy.laugh',x:1236,y:988,s:.55,T:2.4,go:()=>{play('laugh');later_(.9,'laugh');}}},
 fgo:()=>{lst([.2,.5,.8,1.1],'wood',260);later_(1.4,'hey',300);later_(2.2,'blow');later_(3.1,'laugh');later_(3.8,'laugh');later_(5,'win');},
 draw(A){const a=A.e('farmer'),b=A.e('baker'),c=A.e('granny'),d=A.e('boy'),f=A.f;cloud(A,'c1',830,250,.48);cloud(A,'c2',1120,160,.4);
  A.sc('bf','bfly',820,640+Math.sin(A.t*2)*8,.55,{id2:'bfly.b',hop:44,fx:['note']});flower(A,'fl',1120,996,.85);A.seek();
  A.item('baker',{id:m(b,.2,2.1)?alt(b,5,'m.run2','m.run'):m(f,.2,1.2)?alt(f,5,'m.run2','m.run'):m(f,1.2,5)?alt(f,1.6,'m.look','m.look2'):f>=5?'m.look':0,dx:wig(b,.2,2,26,8),dy:-hopA(b,.2,2,4,26)-hopA(f,.2,1.2,3,24)});
  A.item('farmer',{id:m(a,.2,2.1)?alt(a,5,'f.run2','f.run'):m(f,.2,1.2)?alt(f,5,'f.run2','f.run'):m(f,1.2,5)?alt(f,1.4,'f.look','f.look2'):f>=5?'f.look':0,dy:-hopA(a,.2,2,4,30)-hopA(f,.2,1.2,3,26)});
  dust(A,720,992,a,.2,2);dust(A,960,996,c,.2,2.2);
  A.item('granny',{id:m(c,.2,2.3)?alt(c,4,'g.run2','g.run'):m(f,.2,1.2)?alt(f,4,'g.run2','g.run'):m(f,1.2,5.6)?'g.look':0,r:wig(c,.2,2.2,6,9),dy:-hopA(c,.2,2.2,4,16)-hopA(f,.2,1.2,3,18)});
  A.item('boy',{id:m(d,.2,2.1)?alt(d,3,'boy.laugh2','boy.laugh'):f>=3?alt(Math.min(f,5.4),3,'boy.laugh','boy.laugh2'):0,dy:-hopA(d,.2,1.8,4,22)-hopA(f,3,5.2,5,26)});
  word(A,'呼……呼……',880,420,hump(.6,.9,2,2.4,f),44,...blue);word(A,'狼呢？',930,450,hump(2.3,2.5,3.4,3.9,f),56,...gold);word(A,'哈哈哈！',1190,620,hump(3.2,3.4,5,5.6,f),58,...gold);}},
// 4 又騙了一次
{bg:'bg.4',FT:5.6,endAt:2.8,sk:{...M,x:676,y:994,s:.5},
 st:{boy:{img:'boy.shout',x:1232,y:990,s:.55,T:2.4,go:()=>{later_(.3,'hey',640);later_(1.1,'hey',560);}},farmer:{img:'f.pant',x:768,y:988,s:.47,T:2.4,go:()=>{lst([.3,1.3],'blow');}},baker:{img:'m.bread',x:896,y:778,s:.42,T:2.4,go:()=>{play('hop');later_(.5,'hey',520);}},granny:{img:'g.yarn',x:1052,y:994,s:.48,T:2.6,go:()=>{play('puff');later_(1.4,'blip');}}},
 fgo:()=>{later_(.4,'hey',260);later_(1.4,'hey',420);later_(2.4,'heave');later_(3.4,'laugh');later_(4.9,'win');},
 draw(A){const b=A.e('boy'),a=A.e('farmer'),k=A.e('baker'),g=A.e('granny'),f=A.f;cloud(A,'c1',900,300,.42);
  A.sc('p1','pumpkin',1335,975,.85,{hop:30,fx:['pop']});A.sc('bd','bg.bird',702,650,.6,{id2:'bg.bird2',hop:34,fx:['tweet']});flower(A,'fl',935,996,.8);A.seek();
  A.item('baker',{id:m(k,.2,2.1)?alt(k,3,'m.bread2','m.bread'):f>=.5?'m.angry':0,r:wig(k,.2,2,5,9),dx:0});
  A.item('farmer',{id:m(a,.2,2.1)?alt(a,1.8,'f.pant2','f.pant'):f>=.5?'f.angry':0,dy:-arc(.6,1,f)*18});
  A.item('granny',{id:m(g,.2,2.3)?'g.yarn2':f>=.5?'g.no':0,r:f>0?wig(f,.6,3,5,9):0});
  // 毛線球滾出去又拉回來
  if(A.on('granny')&&m(g,.2,2.3)){const u=hump(.2,1,1.4,2.2,g);A.put('yarn',1052+u*150,994,.55,u*400);}
  A.item('boy',{id:m(b,.2,2.1)?alt(b,2.4,'boy.shout','boy.shout2'):m(f,.1,.9)?'boy.shout2':f>=3.2?alt(Math.min(f,5.4),2.6,'boy.laugh','boy.laugh2'):f>=.9?'boy.laugh':0,dy:-hopA(b,.2,1.8,3,44)-hopA(f,3.2,5.2,4,22)});
  if(m(f,.6,3.4)){fade(A,hump(.6,.8,3,3.4,f),()=>{A.put('sweat',706,720+((f*60)%30),1);A.put('sweat',836,700+((f*60+15)%30),.9);});}
  word(A,'又沒有狼！',930,420,hump(.9,1.2,2.6,3,f),54);word(A,'下次不信你了！',920,620,hump(2.6,2.9,4.6,5.2,f),48,...gray);}},
// 5 狼真的來了
{bg:'bg.5',FT:5,sk:{...M,x:1328,y:996,s:.48},
 st:{wolf:{img:'w.stand',x:790,y:988,s:.52,after:()=>({x:846,y:988}),T:2.6,go:()=>{later_(.4,'hey',200);later_(1.2,'hey',180);}},boy:{img:'boy.scared',x:1232,y:990,s:.55,T:2.4,go:()=>{later_(.3,'hey',720);}},sheep:{img:'sh.scared',x:1082,y:784,s:.6,T:2.2,go:()=>{play('hop');baa(.3,520);baa(1,500);}},dog:{img:'dog',x:1010,y:994,s:.8,ts:1.15,T:2.4,go:()=>{bark(.2);bark(.8);bark(1.4);}}},
 fgo:()=>{later_(.3,'wood',150);later_(.8,'wood',150);later_(1.3,'hey',170);bark(2);bark(2.6);later_(3.2,'hey',760);later_(4.4,'win');},
 draw(A){const w=A.e('wolf'),b=A.e('boy'),q=A.e('sheep'),d=A.e('dog'),f=A.f;cloud(A,'c1',950,250,.45,'cloud.pink');
  A.sc('ow','owl',680,608,.62,{id2:'owl.b',hop:14,fx:['owl']});A.sc('t1','toad',1142,884,.66,{hop:28,fx:['wood',300]});A.seek();
  A.item('sheep',{id:m(q,.2,2)?alt(q,3,'sh.fly','sh.scared'):m(f,1.2,3)?alt(f,5,'sh.scared','sh.stand'):0,dy:-hopA(q,.2,1.8,2,80)-hopA(f,1.2,2.2,2,40)});
  const step=f>0?ss(.3,1.5,f):0;
  A.item('wolf',{id:m(w,.2,2.3)?alt(w,3,'w.lick','w.lick2'):m(f,.3,1.5)?alt(f,4,'w.walk','w.walk2'):f>=1.5?'w.lick':0,dx:56*step,dy:-hopA(f,.3,1.5,3,16)});
  A.item('dog',{id:m(d,.2,2.1)?alt(d,4,'dog.bark','dog.bark2'):f>=1.8?alt(Math.min(f,4.8),4,'dog.bark','dog.bark2'):0,dx:-32*arc(.2,.8,d)-32*arc(1,1.6,d)-(f>0?26*ss(1.8,2.4,f):0),dy:-hopA(d,.2,1.6,2,22)});
  A.item('boy',{id:m(b,.2,2.1)?alt(b,6,'boy.scared2','boy.scared'):f>=.3?alt(Math.min(f,4.8),5,'boy.scared','boy.scared2'):0,dx:wig(b,.2,2,6,40)+wig(f,1,4,5,40)+(f>0?22*ss(.5,1.2,f):0)});
  word(A,'嘿嘿嘿……',850,620,hump(1.4,1.7,3.2,3.7,f),44,...gray);word(A,'汪汪！',1000,780,hump(2,2.2,3.2,3.6,f),44,...gold);word(A,'是真的！',1170,620,hump(3.2,3.4,4.4,5,f),50);}},
// 6 沒有人相信
{bg:'bg.6',FT:5.6,endAt:2.8,sk:{...M,x:668,y:808,s:.48},
 st:{boy:{img:'boy.run',x:988,y:992,s:.56,T:2.4,go:()=>{later_(.3,'hey',700);later_(1.1,'hey',640);}},farmer:{img:'f.fork',x:766,y:990,s:.46,T:2.4,go:()=>{play('heave');later_(1.3,'puff');}},baker:{img:'m.knead',x:1146,y:806,s:.43,T:2.4,go:()=>{lst([.4,.9,1.4],'dip');}},granny:{img:'g.knit',x:1246,y:992,s:.47,T:2.4,go:()=>{lst([.3,.6,.9,1.2],'wood',700);}}},
 fgo:()=>{later_(.3,'hey',720);later_(.8,'hey',660);later_(1.8,'hey',260);later_(2.6,'hey',420);later_(3.4,'hey',360);later_(5,'dong');},
 draw(A){const b=A.e('boy'),a=A.e('farmer'),k=A.e('baker'),g=A.e('granny'),f=A.f;cloud(A,'c1',930,290,.4,'cloud.pink');
  A.sc('bk','bucket',660,744,.8,{swing:22,fx:['wood',300]});A.sc('ct','cat',804,598,.4,{id2:'cat.b',hop:20,fx:['squeak']});flower(A,'fl',870,998,.8);A.seek();
  A.item('baker',{id:m(k,.2,2.1)?alt(k,2.4,'m.knead2','m.knead'):f>=1.8?'m.no':0});
  A.put('table',1146,812,1.05);A.put(m(k,.2,2.1)&&Math.floor(k*2.4)%2?'dough.b':'dough',1150,700,1);
  A.item('farmer',{id:m(a,.2,2.1)?alt(a,1.3,'f.fork2','f.fork'):f>=2.6?'f.no':0,dy:-arc(.2,.6,a)*12});
  A.item('granny',{id:m(g,.2,2.1)?alt(g,4,'g.knit2','g.knit'):f>=3.4?alt(Math.min(f,5),2,'g.knitno','g.knit'):0});
  waves(A,1010,720,830,640,f,.3,1.7);
  A.item('boy',{id:m(b,.2,2.1)?alt(b,4,'boy.run2','boy.run'):m(f,.2,4.2)?alt(f,4,'boy.run2','boy.run'):f>=4.2?'boy.cry':0,dx:wig(b,.2,2.1,40,5)+(f>0?46*Math.sin(clamp((f-.2)/3.8)*Math.PI*3):0),dy:-hopA(b,.2,2,5,22)-hopA(f,.2,4.2,9,18)});
  word(A,'是真的！',940,480,hump(.3,.5,1.5,1.9,f),56);word(A,'又來了。',800,640,hump(2.4,2.6,3.6,4,f),42,...gray);word(A,'不去不去。',1140,500,hump(1.8,2,3,3.4,f),42,...gray);word(A,'又想騙人。',1180,690,hump(3.4,3.6,5,5.6,f),42,...gray);}},
// 7 羊跑散了
{bg:'bg.7',FT:5.6,sk:{...M,x:890,y:952,s:.5},
 st:{wolf:{img:'w.play',x:950,y:990,s:.5,T:2.4,go:()=>{lst([.3,.7,1.1],'hop');later_(1.4,'puff');}},big:{img:'big.stand',x:774,y:814,s:.62,T:2.2,go:()=>{play('hop');baa(.6,280);}},sheep:{img:'sh.jump',x:1258,y:900,s:.6,T:2.2,go:()=>{play('hop');baa(.5,440);}},lamb:{img:'lamb.stand',x:1130,y:792,s:.62,ts:1.15,T:2.4,go:()=>{play('dip');baa(1.3,640);}}},
 fgo:()=>{lst([.3,.7,1.1,1.5,1.9,2.3,2.7,3.1,3.5],'wood',220);baa(.8,300);baa(1.8,460);baa(2.8,620);later_(4.2,'blow');later_(5,'win');},
 draw(A){const w=A.e('wolf'),a=A.e('big'),b=A.e('sheep'),c=A.e('lamb'),f=A.f;cloud(A,'c1',850,200,.46,'cloud.pink');cloud(A,'c2',1180,380,.36,'cloud.pink');
  A.sc('bf','bfly',690,620+Math.sin(A.t*2)*8,.5,{id2:'bfly.b',hop:44,fx:['note']});flower(A,'fl',1130,996,.85);A.seek();
  A.item('big',{id:m(a,.2,1.9)?'big.fly':m(f,.3,1.6)?'big.fly':0,dy:-hopA(a,.2,1.7,2,66)-hopA(f,.3,1.5,2,60)});
  A.item('lamb',{id:m(c,.2,2.2)?(c<1.3?'lamb.shut':'lamb.happy'):m(f,1.8,3.2)?'lamb.scared':0,dy:22*hump(.2,.6,1.2,1.7,c)-hopA(f,2.8,3.6,1,40),k:1-.3*hump(.2,.6,1.2,1.7,c)});
  A.put('hayfront',1128,820,1.08);
  A.item('sheep',{id:m(b,.2,1.9)?'sh.fly':m(f,1.4,2.8)?'sh.fly':0,dy:-hopA(b,.2,1.7,2,100)-hopA(f,1.4,2.8,2,90),r:wig(b,.2,1.7,6,8)});
  // 大野狼往左撲、往右撲，都撲空
  const run=f>0&&f<4?Math.sin(clamp((f-.3)/3.4)*Math.PI*2):0,going=m(f,.3,3.9)||m(w,.2,2.1),t=f>0?f:w;
  dust(A,950-110*run,994,f,.3,3.6);
  A.item('wolf',{id:going?alt(t,5,'w.play2','w.play'):f>=3.9?'w.lick':0,dx:-110*run+wig(w,.2,2.1,46,4.6),dy:-hopA(f,.3,3.7,8,26)-hopA(w,.2,2,3,30)});
  word(A,'咩！咩！',900,450,hump(.8,1,2.2,2.6,f),50,...blue);word(A,'追不到！',1000,620,hump(3.6,3.9,5,5.5,f),46,...gray);}},
// 8 對不起
{bg:'bg.8',FT:5.6,endAt:3,sk:{...M,x:1318,y:996,s:.5},
 st:{boy:{img:'boy.sorry',x:1190,y:992,s:.56,T:2.4,go:()=>{later_(.4,'hey',420);}},granny:{img:'g.hug',x:1040,y:986,s:.48,T:2.6,go:()=>{later_(.5,'hey',380);later_(1.4,'bell');}},farmer:{img:'f.lamp',x:764,y:988,s:.46,T:2.4,go:()=>{lst([.3,.9],'bell');}},baker:{img:'m.pot',x:858,y:800,s:.43,T:2.2,go:()=>{lst([.4,.9],'clank');}}},
 fgo:()=>{later_(.3,'hey',400);later_(1.5,'hey',520);later_(3,'bell');later_(3.4,'clank');later_(3.8,'wood',240);later_(4.6,'win');},
 draw(A){const b=A.e('boy'),g=A.e('granny'),a=A.e('farmer'),k=A.e('baker'),f=A.f;cloud(A,'c1',880,300,.38,'cloud.pink');
  A.sc('wn','winlight',955,572,.82,{id2:'winlight.b',hop:8,fx:['bell']});A.sc('lp','lampglow',1330,622,1,{hop:6,fx:['bell']});flower(A,'fl',894,998,.8);A.seek();
  A.item('baker',{id:m(k,.2,2)?alt(k,3,'m.pot2','m.pot'):f>=3.2?alt(Math.min(f,5),3,'m.pot2','m.pot3'):0,dy:-hopA(k,.2,1.6,2,16)});
  A.item('farmer',{id:m(a,.2,2.1)?alt(a,1.8,'f.lamp2','f.lamp'):f>=3?'f.lamp3':0});
  A.item('granny',{id:m(g,.3,2.3)?alt(g,1.6,'g.hug','g.hug2'):f>=1.2?alt(Math.min(f,5),1.4,'g.hug2','g.hug'):0,dx:f>0?26*ss(1,1.8,f):0});
  A.item('boy',{id:m(b,.2,2.1)?alt(b,1.6,'boy.sorry','boy.cry'):m(f,.2,2.4)?alt(f,2.6,'boy.cry','boy.cry2'):f>=2.4?'boy.stand':0,dy:-hopA(f,3.4,4.8,2,22)});
  hearts(A,1110,640,f,1.6,4.4);word(A,'對不起……',1150,620,hump(.3,.6,1.8,2.2,f),48,...blue);word(A,'好，走吧！',920,440,hump(3,3.3,4.8,5.4,f),56,...gold);}},
// 9 趕走大野狼
{bg:'bg.9',dark:1,FT:5.8,endAt:3,sk:{...M,x:882,y:998,s:.52},
 st:{baker:{img:'m.pot',x:988,y:992,s:.47,T:2.2,go:()=>{lst([.3,.6,.9,1.2],'clank');}},farmer:{img:'f.lamp',x:766,y:988,s:.46,T:2.4,go:()=>{play('bell');later_(.8,'bell');}},granny:{img:'g.lid',x:1096,y:790,s:.43,T:2.2,go:()=>{lst([.3,.55,.8,1.05],'bell');}},wolf:{img:'w.ears',x:1240,y:990,s:.5,after:()=>({x:-900,y:0}),T:2.4,go:()=>{later_(.3,'hey',760);later_(1,'hey',700);}}},
 fgo:()=>{[.3,.7,1.1,1.5,1.9,2.3].forEach(t=>{later_(t,'clank');later_(t+.2,'bell');});later_(1.4,'hey',760);lst([2.8,3.1,3.4,3.7],'wood',320);later_(5.2,'win');},
 draw(A){const k=A.e('baker'),a=A.e('farmer'),g=A.e('granny'),w=A.e('wolf'),f=A.f;cloud(A,'c1',960,300,.4);
  moonHit(A,1220,170);A.sc('ow','owl',728,546,.64,{id2:'owl.b',hop:14,fx:['owl']});flower(A,'fl',1100,996,.8);A.seek();
  A.item('granny',{id:m(g,.2,2)?alt(g,5,'g.lid2','g.lid'):m(f,.2,3.4)?alt(f,5,'g.lid2','g.lid3'):f>=3.4?'g.lid3':0,dy:-hopA(f,.3,3,7,14)});
  A.item('farmer',{id:m(a,.2,2.2)?alt(a,1.6,'f.lamp2','f.lamp'):m(f,.2,3.4)?alt(f,3,'f.lamp2','f.lamp3'):f>=3.4?'f.lamp3':0,dx:f>0?40*ss(2.8,3.8,f):0});
  A.item('baker',{id:m(k,.2,2)?alt(k,5,'m.pot2','m.pot'):m(f,.2,3.4)?alt(f,5,'m.pot2','m.pot3'):f>=3.4?'m.pot3':0,dy:-hopA(f,.3,3,7,16),dx:f>0?36*ss(2.8,3.8,f):0});
  // 大野狼摀耳朵，轉身跑回右邊的樹林，越跑越小
  const u=f>0?ss(2.4,4.6,f):0;
  if(u<1){const q=A.q('wolf');A.item('wolf',{id:m(w,.2,2.2)?alt(w,5,'w.ears2','w.ears'):m(f,.3,2.4)?alt(f,6,'w.ears2','w.ears'):f>=2.4?alt(f,6,'w.flee','w.flee2'):0,dx:wig(w,.2,2,8,40)+wig(f,.4,2.4,10,40)+u*(1490-q.x),dy:-90*u-hopA(f,2.4,4.6,6,26),k:1-.55*u});}
  dust(A,1240+u*200,986-u*80,f,2.4,4.4);
  word(A,'鏘鏘鏘！',870,430,Math.max(hump(.3,.5,1.4,1.7,f),hump(1.9,2.1,3,3.3,f)),56,...gold);word(A,'噹噹噹！',1160,480,hump(.8,1,2.4,2.8,f),52,...blue);word(A,'快跑呀！',1230,700,hump(2.3,2.5,3.4,3.8,f),44,...gray);word(A,'跑回樹林了！',1000,420,hump(4,4.3,5.3,5.8,f),48,...gold);}},
// 10 羊回家了
{bg:'bg.10',dark:1,FT:5.8,endAt:3,sk:{...M,x:700,y:786,s:.5},
 st:{big:{img:'big.stand',x:786,y:988,s:.66,T:2.2,go:()=>{play('hop');baa(.5,280);}},sheep:{img:'sh.stand',x:996,y:994,s:.64,T:2.2,go:()=>{baa(.4,440);later_(.6,'puff');}},lamb:{img:'lamb.stand',x:1140,y:806,s:.62,ts:1.15,T:2.2,go:()=>{lst([.2,.9],'bell');baa(.6,640);}},boy:{img:'boy.vow',x:1248,y:992,s:.55,T:2.4,go:()=>{later_(.4,'hey',520);later_(1.2,'bell');}}},
 fgo:()=>{later_(.4,'note',523);later_(1.3,'note',659);later_(2.2,'note',784);baa(.4,280);baa(1.3,440);baa(2.2,640);later_(3.2,'hey',560);later_(4.6,'win');},
 draw(A){const a=A.e('big'),b=A.e('sheep'),c=A.e('lamb'),d=A.e('boy'),f=A.f;cloud(A,'c1',1000,230,.4);
  moonHit(A,760,160);A.sc('wn','winlight',895,589,.92,{id2:'winlight.b',hop:8,fx:['bell']});flower(A,'fl',884,998,.8);A.seek();
  A.item('lamb',{id:m(c,.2,1.9)?alt(c,2.6,'lamb.jump','lamb.happy'):m(f,2.1,3.1)?'lamb.jump':f>=3.1?'lamb.happy':0,dy:-hopA(c,.2,1.7,2,70)-hopA(f,2.1,3,1,110)-hopA(f,3.6,5,2,50)});
  A.item('big',{id:m(a,.2,1.9)?alt(a,2,'big.happy','big.jump'):m(f,.3,1.2)?'big.jump':f>=1.2?'big.happy':0,dy:-hopA(a,.2,1.7,2,50)-hopA(f,.3,1.2,1,110)-hopA(f,3.6,5,2,40)});
  A.item('sheep',{id:m(b,.2,1.9)?'sh.happy':m(f,1.2,2.1)?'sh.jump':f>=2.1?'sh.happy':0,r:wig(b,.2,1.7,9,20),dy:-hopA(f,1.2,2.1,1,110)-hopA(f,3.6,5,2,40)});
  A.item('boy',{id:m(d,.2,2.1)?alt(d,1.8,'boy.vow2','boy.vow'):m(f,3,5.2)?alt(f,2.2,'boy.jump','boy.vow2'):f>=5.2?'boy.vow2':0,dy:-hopA(f,3,5,3,44)});
  word(A,'一！',780,720,hump(.4,.6,5.2,5.8,f),62,...gold);word(A,'二！',990,720,hump(1.3,1.5,5.2,5.8,f),62,...gold);word(A,'三！',1140,590,hump(2.2,2.4,5.2,5.8,f),62,...gold);
  hearts(A,1000,500,f,3.4,5.6);sparks(A,1000,460,f,3,4.6,130);}},
]});
}

START();
