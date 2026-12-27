// 《布萊梅樂隊》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js 和 bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=26)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x;
const word=(A,t,x,y,k,sz=44,col='#fffaf0',bg='#a9482f')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const gold=['#4a2a24','#fbe3a0'],blue=['#fffaf0','#28587a'],sage=['#fffaf0','#4f7f5c'];
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const rect=(A,col,a)=>{if(a<=0)return;fade(A,a,()=>{A.c.fillStyle=col;A.c.fillRect(-2000,0,6000,1010);});};
const notes=(A,x,y,t,a,b,id='note')=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put(i===1&&id==='note'?'note.b':id,x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*130,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=70)=>{if(!m(t,a,b))return;for(let i=0;i<5;i++){const k=((t-a)*1.3+i/5)%1,g=i*1.26;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.5+k*.5,k*90));}};
const zzz=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.55+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.3,b-.4,b,t),()=>A.put('zz',x+k*56+Math.sin(k*6)*8,y-k*120,.55+k*.6));}};
const bits=(A,x,y,t,a,b,id='drop')=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.5+i/6)%1,g=-2.6+i*.42;fade(A,(1-k)*hump(a,a+.1,b-.2,b,t),()=>A.put(id,x+Math.cos(g)*k*90,y+Math.sin(g)*k*110+k*k*80,.9,i*60*k));}};
const rumble=(A,x,y,t,a,b)=>word(A,'咕嚕',x,y,Math.max(hump(a,a+.2,b-.3,b,t)),38,...gold);
// 背景裡點了會動的
const cloud=(A,n,x,y,s,id='cloud')=>A.sc(n,id,x+Math.sin(A.t*.12+x)*24,y,s,{hop:22,fx:['puff']});
const M={img:'hog',hap:'hog.h'};
const later_=(t,n,...a)=>later(t,()=>play(n,...a));
const lst=(t,n,...a)=>t.forEach(x=>later_(x,n,...a));
// 四種聲音
const hee=t=>{later_(t,'hey',210);later_(t+.2,'hey',160);},woof=t=>{later_(t,'quack');},meow=t=>{later_(t,'hey',760);later_(t+.18,'hey',600);},crow=t=>{later_(t,'hey',880);later_(t+.16,'hey',990);later_(t+.34,'hey',760);};
// 樂器
const strum=t=>[0,.14,.28,.56].forEach((d,i)=>later_(t+d,'note',[392,494,587,659][i])),beat=t=>[0,.25,.5,.62].forEach(d=>later_(t+d,'wood',140)),bow=t=>[0,.34,.68].forEach((d,i)=>later_(t+d,'note',[660,784,880][i]));
// 疊羅漢：下面少了誰，就往下站在已經貼好的身上
const HT=[179,87,136],ST_=['donkey','dog','cat','rooster'],fall=(A,id)=>{const k=ST_.indexOf(id);if(!A.on(id))return 0;let d=0;for(let j=0;j<k;j++){const b=ST_[j];d+=HT[j]*(1-(A.on(b)?ss(.05,.45,A.since(b)):0));}return d*ss(.15,.55,A.since(id));};
const stackAfter=(k,x,y)=>function(){const p=PG[6];let d=0;for(let j=0;j<k;j++)if(!p.st[j].on)d+=HT[j];return{x,y:y+d};};
// 強盜被嚇到
const startle=(A,ids)=>ids.some(i=>m(A.e(i),.25,1.3));
BOOK({side:'#e6dcc4',tray:'#8fb4c9',pages:[
// 1 老驢子
{bg:'bg.1',FT:5.4,sk:{...M,x:850,y:996,s:.7},
 st:{donkey:{img:'d.stand',x:1000,y:976,s:.88,T:2.6,go:()=>{later_(.3,'hey',200);later_(1.1,'blow');}},
  sack:{img:'sack',x:750,y:986,s:.95,T:2.4,go:()=>{play('heave');later_(.6,'puff');}},
  lute:{img:'lute',x:1270,y:826,s:.72,ts:1.1,T:2.4,go:()=>{strum(.3);},after:()=>({x:1024,y:802})},
  sign:{img:'sign',x:1280,y:996,s:.9,T:2.2,go:()=>{lst([.3,.6,.9],'wood',300);}}},
 fgo:()=>{strum(.2);lst([.6,1.1,1.6,2.1],'wood',180);strum(2.4);hee(3.4);later_(4.8,'win');},
 draw(A){const d=A.e('donkey'),k=A.e('sack'),l=A.e('lute'),g=A.e('sign'),f=A.f;cloud(A,'c1',1030,230,.55);cloud(A,'c2',800,130,.4);
  A.sc('mill','blades',712,468,1,{swing:40,fx:['creak']});A.seek();
  const walk=f>0?ss(.5,2.4,f):0,wx=70*walk;
  A.item('donkey',{id:m(d,.2,1.2)?'d.sad':m(d,1.2,2.1)?'d.sigh':m(f,.5,2.4)?alt(f,4,'d.walkA','d.walkB'):f>=2.4?(m(f,3.4,4.6)?'d.sing':'d.happy'):0,dx:wx,dy:-hopA(f,.5,2.4,4,14)});
  A.item('sack',{r:wig(k,.2,1.8,9,9),sy:1-.07*arc(.5,1,k)});bits(A,750,856,k,.6,1.8,'dust');if(m(k,.6,2))fade(A,hump(.6,.8,1.4,2,k),()=>A.put('flour',750,830-(k-.6)*40,.8+(k-.6)*.7));
  const u=f>0?ss(.1,1,f):0;
  A.item('lute',{dx:(954+wx-1270)*u,dy:(802-826)*u-Math.sin(u*Math.PI)*170-hopA(l,.2,1.4,2,40)-hopA(f,1,2.4,4,14),k:1-.18*u,r:wig(l,.2,2,10,8)-28*u});
  notes(A,1262,640,l,.3,2.2);notes(A,954+wx,600,f,2.4,5);
  A.item('sign',{r:wig(g,.2,1.9,8,9)});sparks(A,1310,860,g,.4,1.8,80);
  word(A,'唉……',1110,470,hump(1.1,1.3,2,2.4,d),42,...blue);word(A,'去布萊梅！',1010,430,hump(2.6,2.9,4.6,5.2,f),50);}},
// 2 喘氣的老狗
{bg:'bg.2',FT:5.6,sk:{...M,x:1010,y:752,s:.6},
 st:{dog:{img:'g.lie',x:862,y:982,s:.95,T:2.6,go:()=>{lst([.3,.7,1.3,1.7],'blow');},after:()=>({x:884,y:990})},
  bowl:{img:'bowl',x:1030,y:993,s:.8,ts:1.25,T:2.2,go:()=>{play('water');}},
  drum:{img:'drum',x:745,y:778,s:.8,T:2.4,go:()=>{beat(.3);},after:()=>({x:762,y:1000})},
  donkey:{img:'dl.stand',x:1198,y:972,s:.84,T:2.4,go:()=>{hee(.4);}}},
 fgo:()=>{later_(.2,'gulu');later_(1.6,'hop');beat(2.2);beat(3.2);woof(2.6);woof(3.8);later_(5,'win');},
 draw(A){const d=A.e('dog'),b=A.e('bowl'),r=A.e('drum'),q=A.e('donkey'),f=A.f;cloud(A,'c1',1000,210,.5);
  A.sc('bd','bird',760,330,.8,{id2:'bird.b',hop:40,fx:['tweet']});A.sc('bf','bfly',700,590+Math.sin(A.t*2)*9,.7,{id2:'bfly.b',hop:46,fx:['note']});A.seek();
  A.item('donkey',{id:m(q,.2,2)?alt(q,2.2,'dl.talk','dl.nod'):f>=1.6?alt(f,2,'dl.nod','dl.stand'):0,dy:-hopA(q,.2,1.6,3,10)});
  A.item('dog',{id:m(d,.2,2.2)?alt(d,2.4,'g.lie2','g.lie'):m(f,.1,1.5)?'g.drink':f>=1.5?alt(f,3,'g.happy','g.happy2'):0,dx:f>0?150*ss(0,.3,f)-128*ss(1.5,2,f):0,dy:f>0?8*ss(1.5,2,f)-hopA(f,1.5,2.1,1,40):-hopA(d,.3,1.9,4,5)});
  const u=f>0?ss(1.5,2.2,f):0;
  A.item('bowl',{r:wig(b,.2,1.8,7,16)});bits(A,1052,956,b,.3,1.8);
  A.item('drum',{dx:17*u,dy:222*u-Math.sin(u*Math.PI)*120-hopA(r,.2,1.4,3,30)-hopA(f,2.3,5,8,12),sy:1-.08*(arc(.3,.6,r)+arc(.8,1.1,r))});
  notes(A,750,660,r,.3,2.2);notes(A,800,760,f,2.3,5.4);
  word(A,'呼……呼……',880,700,hump(.4,.7,1.8,2.3,d),40,...blue);word(A,'咚咚咚！',880,620,hump(2.5,2.8,4.6,5.2,f),50);}},
// 3 愁眉苦臉的貓
{bg:'bg.3',FT:5.2,sk:{...M,x:672,y:720,s:.55},
 st:{cat:{img:'c.sit',x:962,y:902,s:.95,T:2.6,go:()=>{later_(.3,'hey',520);later_(.9,'hey',430);}},
  umbrella:{img:'umbrella',x:984,y:762,s:.92,T:2.4,go:()=>{lst([.3,.5,.7,.9,1.1],'blip');}},
  violin:{img:'violin',x:752,y:904,s:.82,T:2.4,go:()=>{bow(.3);},after:()=>({x:840,y:908})},
  dog:{img:'g.sit',x:1190,y:904,s:.86,T:2.4,go:()=>{woof(.3);woof(.8);}}},
 fgo:()=>{later_(.3,'hop');bow(.9);bow(2.1);meow(3.2);woof(3.6);later_(4.6,'win');},
 draw(A){const c=A.e('cat'),u_=A.e('umbrella'),v=A.e('violin'),d=A.e('dog'),f=A.f;cloud(A,'c1',830,190,.65,'cloud.n');cloud(A,'c2',1180,300,.55,'cloud.n');
  A.sc('fg','frog',700,972,.85,{id2:'frog.b',hop:40,fx:['hop']});A.seek();
  // 雨絲只在貼了傘之後下，打在傘上彈開
  if(A.on('umbrella')&&m(u_,.2,2.3)){fade(A,hump(.2,.4,1.9,2.3,u_),()=>{for(let i=0;i<9;i++){const k=(u_*1.6+i*.137)%1;A.put('drop',884+i*25,430+k*(190+Math.abs(i-4)*16),1.1);}});}
  A.item('umbrella',{r:wig(u_,.2,2,9,7),dy:-hopA(u_,.2,1,1,30)});
  A.item('cat',{id:m(c,.2,1.2)?'c.sad':m(c,1.2,2.2)?'c.sigh':m(f,.3,.9)?'c.open':f>=.9?(m(f,3.1,4.4)?'c.meow':'c.happy'):0,r:wig(c,1.2,2.2,3,8)});
  const u=f>0?ss(.3,1,f):0;
  A.item('violin',{dx:88*u,dy:4*u-Math.sin(u*Math.PI)*120-hopA(v,.2,1.4,2,30),r:-17*u+wig(v,.2,2,8,7)+wig(f,1,4.4,6,8)});
  A.item('dog',{id:m(d,.2,2)?alt(d,4,'g.happy','g.happy2'):f>=1?alt(Math.min(f,4.4),3,'g.happy','g.happy2'):0,dy:-hopA(d,.2,1.6,3,36)-hopA(f,1.2,4.2,6,16)});
  notes(A,760,740,v,.3,2.2);notes(A,880,640,f,1,5);
  word(A,'喵嗚……',800,620,hump(.5,.8,1.9,2.4,c),42,...blue);word(A,'嘿嘿，笑了！',1000,470,hump(3,3.3,4.6,5.1,f),48);}},
// 4 大嗓門公雞
{bg:'bg.4',FT:5.6,endAt:3,sk:{...M,x:718,y:996,s:.62},
 st:{rooster:{img:'r.stand',x:1232,y:638,s:.86,T:2.6,go:()=>{crow(.6);crow(1.4);},after:()=>({x:1208,y:990})},
  sun:{img:'sun',x:752,y:216,s:.95,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  bundle:{img:'bundle',x:1296,y:988,s:.78,T:2.2,go:()=>{play('hop');later_(1,'pop');}},
  cat:{img:'c.stand',x:1006,y:986,s:.95,T:2.2,go:()=>{meow(.4);}}},
 fgo:()=>{later_(.2,'blow');later_(1.3,'hop');hee(1.8);woof(2.3);meow(2.8);crow(3.3);lst([1.8,2.3,2.8,3.3,3.8,4.3],'wood',200);later_(5,'win');},
 draw(A){const r=A.e('rooster'),s=A.e('sun'),b=A.e('bundle'),c=A.e('cat'),f=A.f;cloud(A,'c1',1120,200,.5);
  A.sc('coop','glow',672,656,.5,{swing:20,fx:['creak']});A.sc('sf','posy',1372,996,1.2,{swing:18,fx:['bell']});A.seek();
  const walk=f>=1.6,bob=(p)=>walk?-hopA(f,1.6,4.8,6,16)*p:0;
  A.put(walk&&f<4.8?alt(f,4,'d.walkA','d.walkB'):walk?'d.happy':'d.stand',736,960,.6,0);
  A.put(walk?alt(f,3,'g.happy','g.happy2'):'g.sit',856,988+bob(.8),.66);
  A.item('cat',{id:m(c,.2,1.9)?(c<1.2?'c.jump':'c.standmeow'):walk?alt(f,3,'c.stand','c.standmeow'):0,dy:-hopA(c,.2,1.2,1,90)+bob(1)});
  if(A.on('sun')&&m(s,.2,2.2)){const k=ss(.2,2.2,s);fade(A,hump(.2,.5,1.8,2.2,s),()=>A.put('sunb',752,216,.95,k*120));}
  A.item('sun',{k:1+.1*arc(.3,1.3,s)});
  A.item('bundle',{r:ss(.3,1.4,b)*360*(m(b,.3,1.4)?1:0),dy:-hopA(b,.3,1.4,1,150)});
  const u=f>0?ss(.3,1.4,f):0;
  A.item('rooster',{id:m(r,.2,1)?alt(r,7,'r.flap','r.flap2'):m(r,1,2.3)?alt(r,3,'r.crow','r.crow2'):m(f,.3,1.4)?alt(f,8,'r.flap','r.flap2'):f>=3.2&&f<4.6?'r.crow':0,dx:-24*u,dy:352*u-Math.sin(u*Math.PI)*130+bob(.7),sy:1+.06*arc(.9,1.4,r)});
  notes(A,1290,440,r,1,2.6);
  word(A,'喔喔喔！',1090,400,hump(1,1.3,2.2,2.6,r),52);word(A,'出發！',1000,520,hump(1.6,1.9,3.6,4.2,f),56);word(A,'去當樂隊！',1010,520,hump(4,4.3,5.2,5.6,f),48,...gold);}},
// 5 天黑了
{bg:'bg.5',FT:5.6,endAt:3,dark:1,sk:{...M,x:1022,y:926,s:.6},
 st:{donkey:{img:'d.lie',x:826,y:984,s:.78,T:2.6,go:()=>{later_(.4,'blow');}},
  dog:{img:'gl.lie',x:1196,y:988,s:.86,T:2.4,go:()=>{lst([.4,1.4],'blow');}},
  cat:{img:'c.lie',x:1204,y:626,s:.82,T:2.4,go:()=>{meow(.5);}},
  rooster:{img:'r.sit',x:982,y:376,s:.72,ts:1.15,T:2.4,go:()=>{lst([.2,.5,.8],'puff');later_(1.3,'hey',720);}}},
 fgo:()=>{later_(.3,'bell');crow(1);crow(1.8);later_(3,'hey',300);later_(5,'win');},
 draw(A){const d=A.e('donkey'),g=A.e('dog'),c=A.e('cat'),r=A.e('rooster'),f=A.f;cloud(A,'c1',1130,220,.4,'cloud.n');
  A.sc('owl','owl',1330,372,.75,{id2:'owl.b',hop:16,fx:['owl']});A.sc('sh','shroom',668,896,.9,{hop:24,fx:['pop']});A.seek();
  // 遠方的燈
  const lit=f>0?ss(.2,1,f):0;A.put('glow',868,566,.25+lit*(.55+.08*Math.sin(A.t*4)));A.put('winlamp',868,566,.6+lit*.6);
  const wake=f>=1.6;
  A.item('donkey',{id:m(d,.2,1.4)?'d.yawn':m(d,1.4,2.3)?'d.sleep':wake?'d.lie':f>0?'d.sleep':0,sy:1+.03*arc(.3,1.4,d)});zzz(A,900,740,d,1.3,2.5);
  A.item('dog',{id:m(g,.2,2.2)?alt(g,1.8,'gl.lie2','gl.lie'):f>0&&!wake?'gl.lie2':0,sy:1-.04*arc(.2,.8,g)});zzz(A,1150,860,g,.8,2.4);
  A.item('cat',{id:m(c,.2,2.2)?alt(c,1.6,'c.sleep','c.sleep2'):f>0&&!wake?'c.sleep':0,r:wig(c,.2,2,3,7)});zzz(A,1230,500,c,.8,2.4);
  A.item('rooster',{id:m(r,.2,1.1)?alt(r,7,'r.flap','r.flap2'):m(r,1.1,2.2)?alt(r,2.4,'rl.stand','r.look'):m(f,.3,3.4)?(f<1?'rl.stand':alt(f,3,'rl.crow','rl.stand')):f>=3.4?'rl.stand':0,dy:-hopA(r,.2,1,2,26)-hopA(f,1,2.6,3,20)});
  sparks(A,868,566,f,.8,4.6,66);word(A,'喔喔！有亮光！',1080,480,hump(1,1.3,3.4,4,f),48,...gold);}},
// 6 亮亮的窗戶
{bg:'bg.6',FT:5,sk:{...M,x:796,y:898,s:.55},
 st:{thief:{img:'a.sit',x:838,y:722,s:.96,T:2.4,go:()=>{lst([.4,.9],'clank');later_(1.4,'laugh');}},
  fatty:{img:'b.sit',x:1178,y:722,s:.96,T:2.4,go:()=>{lst([.5,1],'gulu');}},
  bread:{img:'bread',x:950,y:688,s:.78,ts:1.15,T:2.4,go:()=>{play('puff');later_(.6,'yum');}},
  cheese:{img:'cheese',x:1078,y:688,s:.72,ts:1.2,T:2.2,go:()=>{play('bell');}}},
 fgo:()=>{later_(.3,'tummy');later_(1.6,'tummy',1);later_(2.8,'tummy');meow(3.6);later_(4.6,'win');},
 draw(A){const a=A.e('thief'),b=A.e('fatty'),n=A.e('bread'),h=A.e('cheese'),f=A.f;
  A.sc('ch','smoke',1224,44,.7,{hop:26,fx:['puff']});A.sc('fl','posy',662,880,.8,{swing:20,fx:['bell']});
  A.item('thief',{id:m(a,.2,2)?alt(a,2.2,'a.eat','a.sit'):0,dy:-hopA(a,.4,1.6,2,10)});
  A.item('fatty',{id:m(b,.2,2)?alt(b,1.3,'b.drink','b.sit'):0,dy:-hopA(b,.3,1.8,2,8)});
  A.put('wintable',1000,684);
  A.item('bread',{sy:1+.08*arc(.2,.7,n),dy:-hopA(n,.2,1,2,20)});if(m(n,.3,2.3))fade(A,hump(.3,.7,1.8,2.3,n),()=>A.put('steam',944,612-(n-.3)*16,.8));
  A.item('cheese',{r:wig(h,.2,1.6,10,10)});sparks(A,1078,646,h,.3,2,66);
  const up=f>0?ss(.2,1,f):0;A.seek();
  A.put(f>1.4?'d.happy':'d.stand',716,1006,.56,0);A.put(f>2?'g.happy':'g.sit',884,1006-22*up,.56);
  A.put(f>2.6?'c.open':'c.sit',1122,1006-22*up,.6);A.put('rl.stand',1282,1004-hopA(f,1,3.6,4,14),.56);
  rumble(A,766,740,f,.4,1.8);rumble(A,1000,800,f,1.6,3);rumble(A,1200,760,f,2.8,4.4);}},
// 7 疊高高
{bg:'bg.7',FT:4.8,sk:{...M,x:706,y:996,s:.6},
 st:{donkey:{img:'d.brace',x:992,y:986,s:.9,T:2.2,go:()=>{play('heave');hee(.7);},live:true,after:stackAfter(0,992,986)},
  dog:{img:'g.stand',x:966,y:807,s:.84,T:2.2,go:()=>{play('hop');woof(.6);},live:true,after:stackAfter(1,966,807)},
  cat:{img:'c.sit',x:918,y:720,s:.82,ts:1.1,T:2.2,go:()=>{play('hop');meow(.5);},live:true,after:stackAfter(2,918,720)},
  rooster:{img:'r.stand',x:940,y:584,s:.74,ts:1.15,T:2.2,go:()=>{lst([.2,.45,.7],'puff');crow(1);},live:true,after:stackAfter(3,940,584)}},
 fgo:()=>{lst([.3,1,1.7],'creak');later_(2.6,'blow');lst([3.2],'bell');later_(4.3,'win');},
 draw(A){const d=A.e('donkey'),g=A.e('dog'),c=A.e('cat'),r=A.e('rooster'),f=A.f;cloud(A,'c1',1120,160,.45,'cloud.n');
  A.sc('mn','moonf',760,120,1,{hop:20,fx:['bell']});A.sc('lp','glow',772,440,.8,{swing:30,fx:['wood',500]});A.seek();
  const sway=m(f,.2,2.4)?Math.sin((f-.2)*5.4)*hump(.2,.6,1.9,2.4,f):0,inh=1+.05*arc(2.5,3.6,f);
  A.item('donkey',{id:m(d,.2,1)?'d.brace':m(d,1,1.9)?'d.sing':m(f,2.5,4)?'d.happy':0,sy:(1-.05*arc(.3,.9,d))*inh,dx:sway*4});
  A.item('dog',{id:m(g,.5,1.8)?alt(g,3,'g.standbark','g.standb'):m(f,.2,2.4)?'g.standb':0,dy:fall(A,'dog'),dx:sway*13,r:wig(g,.2,1.8,6,9)+sway*2,sy:inh});
  A.item('cat',{id:m(c,.2,1)?'c.open':m(c,1,1.9)?'c.meow':0,dy:fall(A,'cat')-hopA(c,.2,1,1,70),dx:sway*22,r:sway*3,sy:inh});
  A.item('rooster',{id:m(r,.2,1)?alt(r,7,'r.flap','r.flap2'):m(r,1,2)?'r.crow':m(f,.2,2.4)?alt(f,6,'r.flap','r.flap2'):m(f,2.5,4)?'r.look':0,dy:fall(A,'rooster')-hopA(r,.2,1,2,30),dx:sway*32,r:sway*4,sy:inh});
  word(A,'搖啊搖……',820,420,hump(.4,.7,1.9,2.4,f),42,...blue);word(A,'吸～氣！',820,420,hump(2.6,2.9,4.2,4.7,f),50,...gold);}},
// 8 大合唱
{bg:'bg.8',FT:6,endAt:3,sk:{...M,x:1330,y:998,s:.55},
 st:{lute:{img:'lute',x:1172,y:734,s:.66,ts:1.15,T:2.4,go:()=>{strum(.2);hee(1.1);}},
  drum:{img:'drum',x:822,y:640,s:.62,ts:1.3,T:2.4,go:()=>{beat(.2);woof(1.1);woof(1.6);}},
  violin:{img:'violin',x:1150,y:510,s:.66,ts:1.2,T:2.4,go:()=>{bow(.2);meow(1.4);}},
  note:{img:'bignote',x:830,y:306,s:.8,ts:1.2,T:2.4,go:()=>{crow(.3);crow(1.2);}}},
 fgo:()=>{strum(.2);beat(.2);bow(.3);hee(.5);woof(.8);meow(1.1);crow(1.4);later_(2,'dong');later_(2.1,'clank');lst([2.6,2.9,3.2,3.5,3.8],'wood',240);later_(2.6,'hey',520);later_(3,'hey',240);later_(5.4,'win');},
 draw(A){const l=A.e('lute'),d=A.e('drum'),v=A.e('violin'),n=A.e('note'),f=A.f,all=m(f,.2,5);
  A.hit('pc',1284,238,86,126,'wood');A.sc('cp','cups',668,330,1,{swing:8,fx:['clank']});A.seek();
  A.put(m(l,.2,2.2)||all?alt(Math.max(l,f),2.4,'d.sing','d.sing2'):f>=5?'d.happy':'d.stand',1000,738-hopA(f,.3,4.6,8,8),.86);
  A.put(m(d,.2,2.2)||all?alt(Math.max(d,f),3,'g.standbark','g.stand'):'g.stand',978,562-hopA(f,.3,4.6,8,10),.82);
  A.put(m(v,.2,2.2)||all?alt(Math.max(v,f),2.6,'c.meow','c.sit'):'c.sit',938,474-hopA(f,.3,4.6,8,12),.76);
  A.put(m(n,.2,2.2)||all?alt(Math.max(n,f),3,'r.crow','r.crow2'):'r.stand',958,344-hopA(f,.3,4.6,8,14),.68);
  A.item('lute',{r:wig(l,.2,2,9,10)+wig(f,.2,4.8,8,9),dy:-hopA(l,.2,1.4,2,24)});A.item('drum',{sy:1-.07*(arc(.2,.5,d)+arc(.7,1,d))-.05*Math.abs(wig(f,.2,4.8,1,12)),dy:-hopA(d,.2,1.4,3,16)});
  A.item('violin',{r:wig(v,.2,2,8,7)+wig(f,.2,4.8,7,7)});A.item('note',{k:1+.16*(arc(.3,.9,n)+arc(1.2,1.8,n))+.1*Math.abs(wig(f,.2,4.8,1,8)),r:wig(n,.2,2,8,9)});
  notes(A,1180,640,l,.3,2.2);notes(A,800,520,d,.3,2.2);notes(A,1150,420,v,.3,2.2);notes(A,860,240,n,.3,2.2);notes(A,830,420,f,.3,5);notes(A,1190,470,f,.6,5);
  // 兩個強盜：原本在吃飯，嚇一跳，往右邊的門跑出去
  const run=(x0,x1,t0,img1,img2,sit)=>{if(f<=0||f<2){A.put(f>0&&f>=1?sit[1]:sit[0],x0,1036-hopA(f,1,1.8,1,70),.74);return;}const u=ss(2.3,4,f+t0);if(f<2.4){A.put(sit[1],x0,1000-hopA(f,2,2.4,1,60),.6);return;}if(u<1)fade(A,1-ss(.86,1,u),()=>A.put(alt(f,6,img1,img2),lerp(x0,x1,u),1000-hopA(u,0,1,6,26),.6-.2*ss(.7,1,u)));};
  run(1262,1356,.3,'b.run','b.run2',['b.sit','b.scared']);run(742,1356,0,'a.run','a.run2',['a.sit','a.scared']);
  if(f<2){A.put('smalltable',742,962,.92);A.put('smalltable',1262,962,.92);}else{A.put('smalltable',742,962,.92,-12*ss(2,2.3,f));A.put('smalltable',1262,962,.92,10*ss(2,2.3,f));}
  word(A,'嘶！汪！喵！喔！',1000,140,hump(.4,.8,2.2,2.7,f),54,...gold);word(A,'有怪物啊！',1010,690,hump(2.2,2.5,3.8,4.4,f),50,...blue);}},
// 9 吃飽飽
{bg:'bg.9',FT:5,sk:{...M,x:688,y:792,s:.55},
 st:{carrot:{img:'carrot',x:930,y:842,s:.68,ts:1.2,T:2.4,go:()=>{lst([.4,1,1.6],'yum');}},
  bone:{img:'bone',x:1180,y:1000,s:.72,ts:1.2,T:2.4,go:()=>{lst([.4,1.2],'wood',420);later_(1.8,'quack');}},
  milk:{img:'milk',x:1022,y:842,s:.68,ts:1.5,T:2.4,go:()=>{lst([.4,.8,1.2],'water');}},
  corn:{img:'corn',x:1076,y:996,s:.7,ts:1.2,T:2.4,go:()=>{lst([.4,.9,1.4],'wood',800);}}},
 fgo:()=>{later_(.3,'yum');later_(1,'yum');hee(2);later_(2.6,'blow');meow(2.8);crow(3.4);later_(4.4,'win');},
 draw(A){const k=A.e('carrot'),b=A.e('bone'),k2=A.e('milk'),c=A.e('corn'),f=A.f;
  A.hit('fire',906,640,190,150,'puff');{const w=Math.abs(A.wob('fire'));A.put('flame',1000,776,1.6+.2*Math.sin(A.t*7)+w*1.4,Math.sin(A.t*5)*4);}
  A.sc('on','onion',1236,120,1,{swing:14,fx:['wood',300]});A.seek();
  const yawn=m(f,2.4,4);
  A.put(m(k,.2,2.2)?alt(k,3,'d.eat','d.eat2'):m(f,.3,1.8)?alt(f,3,'d.eat','d.eat2'):yawn?'d.sing2':f>=4?'d.happy':'d.stand',766,990,.8);
  A.put('longtable',998,852);
  A.put(m(k2,.2,2.2)?alt(k2,3,'c.lick','c.lick2'):m(f,.3,1.8)?alt(f,3,'c.lick','c.lick2'):yawn?'c.sigh':f>=4?'c.happy':'c.sit',1112,850,.74);
  A.put(m(b,.2,2.2)?alt(b,2.6,'g.drink','g.happy'):m(f,.3,1.8)?alt(f,2.6,'g.drink','g.happy'):yawn?'g.sad':f>=4?'g.happy':'g.sit',1284,996,.8);
  A.put(m(c,.2,2.2)?alt(c,4,'r.peck','r.peck2'):m(f,.3,1.8)?alt(f,4,'r.peck','r.peck2'):yawn?'r.sad':f>=4?'r.look':'r.stand',936,1000,.62);
  A.item('carrot',{r:wig(k,.3,1.8,9,14),dy:-hopA(k,.3,1.6,3,14)});bits(A,900,820,k,.5,1.9,'dust');
  A.item('bone',{r:wig(b,.3,1.8,12,12),dy:-hopA(b,.3,1.6,3,16)});sparks(A,1180,960,b,.6,2,60);
  A.item('milk',{sy:1-.08*arc(.3,.8,k2),r:wig(k2,.3,1.6,5,12)});bits(A,1022,786,k2,.5,1.8);
  A.item('corn',{r:wig(c,.3,1.8,7,18),dy:-hopA(c,.3,1.6,3,12)});bits(A,1060,970,c,.5,1.8,'dust');
  word(A,'好好吃！',1000,470,hump(.5,.8,2,2.4,f),50,...gold);word(A,'哈～欠',900,560,hump(2.5,2.8,4,4.6,f),48,...blue);}},
// 10 睡覺覺
{bg:'bg.10',FT:5.4,endAt:2.6,sk:{...M,x:668,y:996,s:.55},
 st:{donkey:{img:'d.lie',x:772,y:962,s:.76,T:2.6,go:()=>{lst([.5,1.5],'blow');}},
  dog:{img:'gl.lie',x:1220,y:968,s:.82,T:2.4,go:()=>{woof(.3);later_(1.3,'blow');}},
  cat:{img:'c.lie',x:1046,y:890,s:.84,T:2.4,go:()=>{meow(.4);later_(1.2,'blow');}},
  rooster:{img:'r.sit',x:898,y:424,s:.72,ts:1.15,T:2.4,go:()=>{play('puff');later_(.6,'puff');}}},
 fgo:()=>{later_(.6,'puff');[523,440,392,330].forEach((n,i)=>later_(1+i*.6,'note',n));later_(3.6,'blow');later_(5,'win');},
 draw(A){const d=A.e('donkey'),g=A.e('dog'),c=A.e('cat'),r=A.e('rooster'),f=A.f,dark=f>0?ss(.6,1.6,f):0;
  A.sc('mn','moonf',1030,220,.82,{hop:14,fx:['bell']});A.seek();
  const sleep=f>.8;
  A.item('donkey',{id:m(d,.2,2.3)?alt(d,1.5,'d.sleep','d.sleep2'):sleep?alt(f,.9,'d.sleep','d.sleep2'):0});
  A.item('dog',{id:m(g,.2,2.1)?(g<.9?'gl.lie2':'gl.lie'):sleep?'gl.lie2':0,r:wig(g,.2,1,3,14),sy:sleep?1+.02*Math.sin(f*3):1});
  A.item('cat',{id:m(c,.2,2.1)?alt(c,1.5,'c.sleep','c.sleep2'):sleep?alt(f,.8,'c.sleep','c.sleep2'):0,r:wig(c,.2,1.4,5,8)});
  A.item('rooster',{id:m(r,.2,.9)?alt(r,8,'r.flap','r.flap2'):m(r,.9,2.2)?'r.sleep':sleep?alt(f,.9,'r.sleep','r.sleep2'):0});
  // 蠟燭：點一下火苗會跳；結尾熄掉
  A.hit('cd',890,520,60,70,'blip');const w=Math.abs(A.wob('cd'));A.put('flame',920,534,(1-dark)*(.9+w*.7+.08*Math.sin(A.t*8)));
  rect(A,'#1c2244',dark*.34);if(dark>0){fade(A,dark,()=>{A.put('glow',1030,220,1.7);A.put('moonf',1030,220,.82);});}
  zzz(A,850,720,d,.9,2.5);zzz(A,1180,860,g,1,2.3);zzz(A,1076,780,c,1,2.3);zzz(A,940,300,r,1,2.3);
  zzz(A,850,720,f,1.4,9);zzz(A,1180,860,f,1.8,9);zzz(A,1076,780,f,2.2,9);zzz(A,940,300,f,2.6,9);
  word(A,'晚安',1010,540,hump(2.6,3,4.6,5.2,f),52,...blue);}},
// 11 偷偷回來
{bg:'bg.11',FT:6,endAt:3,dark:1,sk:{...M,x:1356,y:998,s:.55},
 st:{thief:{img:'a.tip',x:762,y:990,s:.8,T:2.4,go:()=>{lst([.3,.8,1.3],'wood',130);}},
  cat:{img:'c.sit',x:1262,y:764,s:.8,T:2.4,go:()=>{meow(.3);meow(1);}},
  dog:{img:'gl.stand',x:1028,y:996,s:.88,T:2.4,go:()=>{woof(.3);woof(.8);}},
  rooster:{img:'rl.stand',x:988,y:376,s:.74,ts:1.15,T:2.4,go:()=>{crow(.4);crow(1.3);}}},
 fgo:()=>{meow(.2);woof(.4);hee(.6);crow(.8);later_(1.3,'hey',700);later_(1.8,'clank');lst([2.2,2.5,2.8,3.1],'wood',240);later_(3.4,'creak');later_(4,'laugh');later_(5.4,'win');},
 draw(A){const a=A.e('thief'),c=A.e('cat'),d=A.e('dog'),r=A.e('rooster'),f=A.f;
  A.sc('bk','bucket',886,806,.7,{swing:20,fx:['clank']});A.sc('pn','pan',1366,412,.82,{swing:24,fx:['clank']});
  // 院子裡的驢子從窗戶探頭
  A.clip(x=>x.rect(938,488,214,176),()=>A.put(f>0?alt(f,2.4,'dhead.sing','dhead'):'dhead',1048,610-(f>0?16*ss(.2,.8,f):0)+(f>0?0:22),.7));
  A.put('winbars',1045,575);A.seek();
  A.item('cat',{id:m(c,.2,2)?(c<.5?'c.open':'c.arch'):m(f,.2,3)?'c.arch':0,dy:-hopA(c,.4,1.6,2,26)});
  if(A.on('cat')&&(m(c,.3,2)||m(f,.2,3)))sparks(A,1262,682,Math.max(c,f),.2,3,60);
  A.item('dog',{id:m(d,.2,2)?alt(d,3.6,'gl.bark','gl.stand'):m(f,.3,3.2)?alt(f,3.6,'gl.bark','gl.stand'):0,dx:-34*arc(.2,.8,d)-34*arc(.9,1.5,d)-70*arc(.4,3,f),dy:-hopA(d,.2,1.6,2,24)});
  A.item('rooster',{id:m(r,.2,2.2)?alt(r,3,'rl.crow','rl.stand'):m(f,.3,3.4)?alt(f,3,'rl.crow','rl.stand'):0,dy:-hopA(r,.2,1.6,3,22)-hopA(f,.6,3,4,26)});
  // 強盜：踮腳走；被嚇到；結尾蠟燭掉了、帽子飛起來、從門口跑掉
  const scared=A.on('thief')&&startle(A,['cat','dog','rooster']);
  if(f<1.2)A.item('thief',{id:scared||f>.5?'a.jump':m(a,.2,2.2)?alt(a,2.2,'a.tip2','a.tip'):0,dy:-hopA(a,.2,2,4,18)-(f>.5?arc(.5,1.2,f)*90:0),dx:m(a,.2,2.2)?Math.sin((a-.2)/2*Math.PI)*26:0});
  else{const u=ss(2,3.6,f);if(u<1)fade(A,1-ss(.84,1,u),()=>A.put(f<2?'a.jump':alt(f,6,'a.flee','a.flee2'),lerp(762,676,u),lerp(990,872,u)-hopA(u,0,1,5,24),.8-.3*u));
   const k=ss(1.2,2.1,f);A.put('candle',lerp(826,880,k),lerp(830,992,k)-Math.sin(k*Math.PI)*90,.8,k*80);
   const h=ss(1.2,2.6,f);A.put('ahat',lerp(762,830,h),lerp(640,962,h*h)-Math.sin(h*Math.PI)*260,.74,h*330);}
  word(A,'喵！汪！嘶！喔！',1000,470,hump(.3,.6,1.6,2,f),52,...gold);word(A,'有大怪物！',900,560,hump(2,2.3,3.8,4.4,f),54,...blue);word(A,'嘻嘻，跑掉了',1010,520,hump(4.2,4.5,5.6,6,f),46,...sage);}},
// 12 布萊梅樂隊
{bg:'bg.12',FT:6,endAt:3,sk:{...M,x:676,y:998,s:.55},
 st:{board:{img:'board',x:1000,y:620,s:.72,T:2.4,go:()=>{lst([.3,.8],'wood',260);later_(1.2,'bell');}},
  sun:{img:'sun',x:752,y:212,s:.95,T:2.4,go:()=>{lst([.3,.55,.8],'bell');}},
  rabbit:{img:'rabbit',x:1274,y:990,s:.9,T:2.2,go:()=>{lst([.3,.8,1.3],'hop');}},
  flowers:{img:'flowers',x:990,y:996,s:.7,ts:1.2,T:2.2,go:()=>{lst([.2,.45,.7,.95,1.2],'blip');}}},
 fgo:()=>{strum(.2);beat(.4);bow(.8);crow(1.2);hee(1.8);woof(2.2);meow(2.6);strum(3);beat(3.4);bow(3.8);later_(5.2,'win');},
 draw(A){const b=A.e('board'),s=A.e('sun'),r=A.e('rabbit'),w=A.e('flowers'),f=A.f,play_=m(f,.2,5.2);cloud(A,'c1',1220,160,.55);
  A.sc('bd','bird',1100,390,.75,{id2:'bird.b',hop:36,fx:['tweet']});A.sc('bf','bfly',880,330+Math.sin(A.t*2)*10,.7,{id2:'bfly.b',hop:46,fx:['note']});A.seek();
  A.put(play_?alt(f,2.4,'d.sing','d.sing2'):'d.happy',748,892-hopA(f,.3,5,9,12),.58);A.put('lute',858,912-hopA(f,.3,5,9,16),.42,play_?Math.sin(f*11)*10:0);
  A.put(play_?alt(f,3,'g.happy','g.happy2'):'g.sit',904,878-hopA(f,.4,5,9,12),.56);A.put('drum',916,908,.5,0,.5*(1-(play_?Math.abs(Math.sin(f*12))*.1:0)));
  A.put(play_?alt(f,2.6,'c.meow','c.happy'):'c.happy',1108,880-hopA(f,.5,5,9,12),.6);A.put('violin',1160,898,.46,play_?Math.sin(f*8)*9:0);
  A.put(play_?alt(f,3,'r.crow','r.crow2'):'r.stand',1262,758-hopA(f,.6,5,9,14),.58);
  if(A.on('sun')&&m(s,.2,2.2)){fade(A,hump(.2,.5,1.8,2.2,s),()=>A.put('sunb',752,212,.95,ss(.2,2.2,s)*120));}A.item('sun',{k:1+.1*arc(.3,1.3,s)});
  A.item('board',{r:wig(b,.2,1.9,6,7)+wig(f,.3,5,3,5)});sparks(A,1000,548,b,.6,2.2,170);
  A.item('rabbit',{id:m(r,.2,2)?alt(r,3,'rabbit.j','rabbit.k'):play_?alt(f,3,'rabbit.j','rabbit.k'):f>=5.2?'rabbit.k':0,dy:-hopA(r,.2,1.8,3,50)-hopA(f,.4,5,8,40)});
  A.item('flowers',{id:m(w,.2,2)?alt(w,3,'flowers.a','flowers.b'):play_?alt(f,2,'flowers.a','flowers.b'):0});
  notes(A,840,730,f,.3,5.4);notes(A,1150,720,f,.8,5.4);notes(A,1290,600,f,1.2,5.4);sparks(A,1000,300,f,2.8,5.6,240);
  word(A,'布萊梅樂隊！',1000,160,hump(3,3.4,5.6,6.2,f),58,...gold);}}
]});}

START();
