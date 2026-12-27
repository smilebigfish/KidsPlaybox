// 《猴子撈月》每一頁怎麼擺、怎麼演。文字在 story.json，圖在 people.js、props.js、bg.js
{const m=(e,a,b)=>e>=a&&e<b,hopA=(e,a,b,n,h)=>e>a&&e<b?Math.abs(Math.sin((e-a)/(b-a)*Math.PI*n))*h:0,wig=(e,a,b,h,sp=22)=>m(e,a,b)?Math.sin((e-a)*sp)*h*hump(a,a+.15,b-.2,b,e):0,alt=(e,sp,x,y)=>Math.floor(e*sp)%2?y:x,path=(e,k)=>{if(e<k[0][0])return[k[0][1],k[0][2]];for(let i=1;i<k.length;i++)if(e<k[i][0]){const t=ss(0,1,(e-k[i-1][0])/(k[i][0]-k[i-1][0]));return[lerp(k[i-1][1],k[i][1],t),lerp(k[i-1][2],k[i][2],t)];}const z=k[k.length-1];return[z[1],z[2]];};
const word=(A,t,x,y,k,sz=46,bg='#a8485a',col='#fffaf0')=>{if(k<=0||thumb)return;const c=A.c;c.save();c.globalAlpha*=clamp(k*2);c.translate(x,y);const z=.6+.4*ss(0,1,k);c.scale(z,z);c.font=`${sz}px "PingFang TC","Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+sz*.9,h=sz*1.55;c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(-w/2,-h/2,w,h,h/2):c.rect(-w/2,-h/2,w,h);c.fill();c.fillStyle=col;c.fillText(t,0,sz*.05);c.restore();};
const blue='#3a4a8c',leafc='#3f6f4c',gold='#a8761c';
const fade=(A,a,f)=>{if(a<=0||thumb)return;A.c.save();A.c.globalAlpha*=clamp(a);f();A.c.restore();};
const glow=(A,x,y,r,a)=>{if(a<=0)return;const c=A.c;c.save();c.fillStyle='#ffe9a8';for(const k of[1,.74]){c.globalAlpha=a*.5;c.beginPath();c.arc(x,y,r*k,0,6.2832);c.fill();}c.restore();};
const notes=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.8+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('note',x+Math.sin(k*5+i*2)*26+(i-1)*42,y-k*110,1,Math.sin(k*6+i)*14));}};
const sparks=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.2+i/6)%1,g=i*1.05;fade(A,Math.sin(k*Math.PI)*hump(a,a+.15,b-.2,b,t),()=>A.put('spark',x+Math.cos(g)*r*(.6+k*.5),y+Math.sin(g)*r*(.5+k*.4),.6+k*.7,k*90));}};
const hearts=(A,x,y,t,a,b)=>{if(!m(t,a,b))return;for(let i=0;i<3;i++){const k=((t-a)*.7+i/3)%1;fade(A,Math.sin(k*Math.PI)*hump(a,a+.2,b-.3,b,t),()=>A.put('heart',x+(i-1)*60+Math.sin(k*6+i)*14,y-k*110,.7+k*.4));}};
const drops=(A,x,y,t,a,b,r=80)=>{if(!m(t,a,b))return;for(let i=0;i<6;i++){const k=((t-a)*1.4+i/6)%1,d=i<3?-1:1,j=i%3;fade(A,hump(a,a+.1,b-.2,b,t)*(1-k*k),()=>A.put('drop',x+d*(20+k*r*(.6+j*.3)),y-Math.sin(k*Math.PI)*(40+j*24)+k*30,.9,d*k*60));}};
const splash=(A,x,y,t,a,s=1)=>{if(!m(t,a,a+.8))return;const k=(t-a)/.8;fade(A,1-k,()=>A.put('splash',x,y,s*(.6+k*.6)));};
const lst=(t,n,...a)=>t.forEach(x=>later(x,()=>play(n,...a)));
const tune=(t,list)=>list.forEach((n,i)=>lst([t+i*.22],'note',n));
// ---------- 倒掛的一串猴子：每隻的腳正好接在上面那隻的手上
const CS=.62,LK=262*CS,CX=1080,CY=176;
// list: [{id(貼紙),img,r(角度)}]；沒有 id 的是已經掛好的。回傳每隻腳的位置
const chain=(A,list)=>{const pos=[];let x=CX,y=CY;for(const l of list){pos.push([x,y]);const t=(l.r||0)*Math.PI/180;x-=Math.sin(t)*LK;y+=Math.cos(t)*LK;}
 for(let i=list.length-1;i>=0;i--){const l=list[i],[px,py]=pos[i];if(l.id&&!A.on(l.id))A.item(l.id);else A.put(l.img,px,py,CS,l.r||0);}return pos;};
const wellB=A=>A.put('well.b',CX,1000,1.1,0,1.1,1.5),wellF=A=>A.put('well.f',CX,1000,1.1,0,1.1,1.5);
const sway=(A,e,k)=>Math.sin(A.t*1.4)*k+wig(e,.2,2.2,5,6);
const B=(x,y,s=.8)=>({img:'bn',hap:'bn.h',x,y,s});
BOOK({side:'#d8d4f0',tray:'#46508a',pages:[
// 1 月亮出來了
{bg:'bg.1',FT:5.8,sk:B(1312,862,.85),
 st:{moon:{img:'moon',x:1195,y:240,s:1,T:2.4,go:()=>{tune(.3,[659,784,1047]);}},
  xh:{img:'xh.sit',x:898,y:556,s:.74,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'squeak');}},
  dh:{img:'dh.stand',x:808,y:988,s:.76,T:2.4,go:()=>{lst([.3],'hey',260);lst([.5,1.3],'hop');}},
  mm:{img:'mm.stand',x:1196,y:988,s:.74,T:2.2,go:()=>{lst([.3,.6,.9],'wood',600);}}},
 fgo:()=>{lst([.4],'bell');tune(.8,[523,659,784]);lst([2,2.6,3.2],'hop');lst([3.6],'laugh');lst([5],'win');},
 draw(A){const o=A.e('moon'),x=A.e('xh'),d=A.e('dh'),a=A.e('mm'),f=A.f;
  A.sc('fy','fly',1040,690+Math.sin(A.t*2)*10,.8,{id2:'fly2',hop:50,fx:['blip']});A.sc('mu','mush',1010,996,.95,{id2:'mush2',hop:22,fx:['pop']});A.seek();
  if(A.on('moon'))glow(A,1195,240,118,.22+hump(0,.5,4.5,5.6,f)*.3);
  A.item('moon',{id:m(o,.3,2)||m(f,.3,9)?'moon.b':0,k:1+.12*hump(.3,.8,1.6,2.1,o)+.1*hump(.3,.9,4,5,f),r:wig(o,.3,2,8,4)});if(A.on('moon'))sparks(A,1195,240,o,.3,2,110);
  A.item('xh',{id:m(x,.3,2)?alt(x,3,'xh.sit2','xh.sit3'):m(f,.6,4.6)?alt(f,2.5,'xh.sit2','xh.sit3'):0});
  A.item('dh',{id:m(d,.3,2)?'dh.up':m(f,1.4,4.6)?alt(f,2,'dh.up','dh.clap'):0,dy:-hopA(d,.4,1.8,2,46)-hopA(f,1.6,4.4,4,40)});
  A.item('mm',{id:m(a,.3,2)?alt(a,4,'mm.clap','mm.wave'):m(f,1.2,4.6)?'mm.clap':0,dy:-hopA(f,2,4.4,3,26)});
  word(A,'吱吱！',900,330,hump(.4,.6,1.8,2.1,x),44,gold);word(A,'月亮出來了！',1000,460,hump(.6,.9,4.6,5.2,f),50,blue);}},
// 2 跑到老井邊
{bg:'bg.2',FT:5.8,sk:B(1352,1000,.8),
 st:{rabbit:{img:'rabbit',x:728,y:982,s:.82,ts:1.15,T:2.2,go:()=>{lst([.3],'hop');lst([1.1],'squeak');}},
  xh:{img:'xh.stand',x:905,y:988,s:.74,T:2.2,go:()=>{lst([.3,.9],'hop');}},
  well:{img:'well',x:1188,y:972,s:.9,T:2.4,go:()=>{lst([.3],'creak');lst([1],'water');}}},
 fgo:()=>{lst([.5,1.2,1.9],'hop');lst([2.8],'hey',600);lst([3.6],'creak');lst([5],'win');},
 draw(A){const r=A.e('rabbit'),x=A.e('xh'),w=A.e('well'),f=A.f;
  A.sc('fy','fly',772,640+Math.sin(A.t*2)*10,.8,{id2:'fly2',hop:50,fx:['blip']});A.sc('sn','snail',1000,758,.72,{id2:'snail2',hop:16,fx:['wood']});A.seek();
  A.item('well',{id:m(w,.3,2)||m(f,3.4,5)?alt(Math.max(w,f),3,'well.sw','well.sw2'):0});
  A.item('rabbit',{id:m(r,.3,1)?'rabbit.ear':m(r,1,1.9)?'rabbit.hop':m(f,2.4,5)?'rabbit.ear':0,dy:-hopA(r,.9,1.9,2,56)});
  const[px]=path(f,[[.4,0,0],[2.2,96,0],[4.2,96,0],[5.2,0,0]]);
  A.item('xh',{id:m(x,.3,2)?alt(x,3,'xh.happy','xh.run'):m(f,.4,2.2)?alt(f,4,'xh.run','xh.happy'):m(f,2.2,4.2)?'xh.wow':0,dx:f<0?0:px,dy:-hopA(x,.3,1.7,3,46)-hopA(f,.4,2.2,4,40)});
  word(A,'追呀追！',880,600,hump(.4,.7,1.9,2.2,f),46,leafc);word(A,'咦？有一口井',1000,540,hump(2.6,2.9,5,5.5,f),46,blue);}},
// 3 井裡有月亮
{bg:'bg.3',FT:6,sk:B(1332,1000,.8),
 st:{xh:{img:'xh.peek',x:846,y:744,s:.86,T:2.4,go:()=>{lst([.3],'hey',600);}},
  wm:{img:'wm',x:1000,y:826,s:1.3,T:2.4,go:()=>{lst([.3],'water');lst([1],'bell');}},
  pail:{img:'pail',x:1238,y:772,s:.92,ts:1.2,T:2.2,go:()=>{lst([.3],'clank');}}},
 fgo:()=>{lst([.3],'bell');lst([1.4,2],'hey',660);lst([2.8],'water');lst([5.2],'win');},
 draw(A){const x=A.e('xh'),w=A.e('wm'),p=A.e('pail'),f=A.f;
  A.sc('fy','fly',1110,540+Math.sin(A.t*2)*10,.85,{id2:'fly2',hop:50,fx:['blip']});A.seek();
  A.put('bigw.b',1000,1000);
  A.item('xh',{id:m(x,.3,2)?alt(x,2.5,'xh.peek2','xh.peek'):m(f,.3,1.4)?'xh.peek2':m(f,1.4,4.8)?alt(f,2,'xh.peekw','xh.peek2'):0,dy:-hopA(f,1.4,2.6,3,22)});
  A.item('pail',{id:m(p,.3,1.9)?alt(p,4,'pail.l','pail.r'):0,dy:-hopA(p,.3,1.3,2,26)});
  A.item('wm',{id:m(w,.3,2)||m(f,.3,9)?'wm.b':0,dx:wig(w,.3,2,14,7)+wig(f,2.6,4.4,16,9),k:1+.08*hump(.3,.8,1.6,2.1,w)});
  A.put('bigw.f',1000,1000);
  A.sc('fr','frog',690,1000,.72,{id2:'frog.puff',hop:40,fx:['quack']});
  if(A.on('wm'))sparks(A,1000,826,w,.3,2,120);
  word(A,'不好了！',870,500,hump(.5,.8,2.2,2.5,f),56);word(A,'月亮掉下去了！',1010,420,hump(2.4,2.7,5.2,5.8,f),52,blue);}},
// 4 大家跑來看
{bg:'bg.4',FT:6,sk:B(1322,1002,.75),
 st:{dh:{img:'dh.stand',x:796,y:998,s:.72,T:2.4,go:()=>{lst([.3],'hey',260);lst([.5],'hop');}},
  ph:{img:'ph.stand',x:1006,y:1000,s:.72,T:2.4,go:()=>{lst([.3,.7],'wood',200);lst([1.2],'puff');}},
  mm:{img:'mm.stand',x:1232,y:998,s:.7,T:2.2,go:()=>{lst([.3],'hey',660);}}},
 fgo:()=>{lst([.5,.9,1.3],'hop');lst([2.2],'water');lst([3],'hey',300);lst([3.4],'hey',660);lst([5.2],'win');},
 draw(A){const d=A.e('dh'),p=A.e('ph'),a=A.e('mm'),f=A.f;
  A.sc('mu','mush',1334,842,.9,{id2:'mush2',hop:22,fx:['pop']});A.sc('sn','snail',678,1004,.66,{id2:'snail2',hop:16,fx:['wood']});A.seek();
  A.put('well.b',1130,792,.72,0,.72,.96);A.put('well.f',1130,792,.72,0,.72,.96);
  A.sc('xm',m(f,.3,5)?'xh.wave':'xh.point',914,798,.55,{hop:26,fx:['squeak']});
  A.item('dh',{id:m(d,.3,2)?'dh.run':m(f,2.6,5.4)?'dh.wow':0,dy:-hopA(d,.3,1.6,2,50)-hopA(f,.4,1.8,3,40)});
  A.item('ph',{id:m(p,.3,1.1)?'ph.run':m(p,1.1,2.2)?'ph.pat':m(f,3,5.4)?'ph.wow':0,dy:-hopA(p,.3,1.1,2,24)-hopA(f,.6,2,3,30),sy:1+.04*wig(p,1.1,2.2,1,14)});
  A.item('mm',{id:m(a,.3,2)?'mm.gasp':m(f,2.6,5.4)?'mm.gasp':0,dy:-hopA(a,.3,.9,1,30)-hopA(f,.8,2.2,3,34)});
  word(A,'快來看呀！',950,590,hump(.3,.6,1.8,2.1,f),44,gold);word(A,'哎呀！',1000,520,hump(2.7,3,5.2,5.8,f),56);}},
// 5 老猴子有辦法
{bg:'bg.5',FT:6,sk:B(894,1004,.75),
 st:{xh:{img:'xh.sad',x:786,y:992,s:.7,T:2.4,go:()=>{lst([.3],'hey',560);}},
  lh:{img:'lh.stand',x:986,y:992,s:.76,T:2.4,go:()=>{lst([.3],'hey',220);}},
  dh:{img:'dh.stand',x:1236,y:992,s:.72,T:2.2,go:()=>{lst([.3,.8],'hey',300);}}},
 fgo:()=>{lst([.5],'hey',220);lst([2],'bell');lst([3.4,3.9],'hop');lst([3.6],'laugh');lst([5.2],'win');},
 draw(A){const x=A.e('xh'),l=A.e('lh'),d=A.e('dh'),f=A.f;
  A.sc('ow','owl',830,160,.8,{id2:'owl.up',hop:30,fx:['owl']});A.sc('fy','fly',1150,560+Math.sin(A.t*2)*10,.8,{id2:'fly2',hop:50,fx:['blip']});A.seek();
  A.item('xh',{id:m(x,.3,2)?alt(x,1.6,'xh.think','xh.sad'):m(f,3.2,5.6)?'xh.happy':0,dy:-hopA(f,3.3,5,3,40)});
  A.item('lh',{id:m(l,.3,2.2)?'lh.stroke':m(f,.3,1.8)?'lh.talk':m(f,1.8,4.6)?'lh.pt':m(f,4.6,5.6)?'lh.nod':0});
  A.item('dh',{id:m(d,.3,2)?'dh.fist':m(f,3.2,5.6)?'dh.up':0,dy:-hopA(d,.3,1.3,2,22)-hopA(f,3.4,5.2,3,34)});
  if(m(f,2,4.4))sparks(A,1000,190,f,2,4.4,100);
  word(A,'有辦法了！',1010,590,hump(.6,.9,1.9,2.2,f),46,gold);word(A,'爬到樹上去！',980,400,hump(2.3,2.6,5,5.5,f),50,blue);}},
// 6 一隻掛上去
{bg:'bg.6',FT:5.8,dark:1,sk:B(866,1004,.7),
 st:{lh:{img:'lh.top',x:CX,y:CY,s:CS,ts:1.15,T:2.4,go:()=>{lst([.3],'creak');}},
  dh:{img:'dh.stand',x:778,y:992,s:.72,T:2.2,go:()=>{lst([.3,.6,.9],'wood',500);}},
  xh:{img:'xh.stand',x:1292,y:994,s:.66,ts:1.15,T:2.2,go:()=>{lst([.3,.9],'hop');}}},
 fgo:()=>{lst([.4,1.8],'creak');lst([.6],'note',523);lst([2.6],'laugh');lst([5],'win');},
 draw(A){const l=A.e('lh'),d=A.e('dh'),x=A.e('xh'),f=A.f;
  A.sc('ow','owl',1262,158,.72,{id2:'owl.up',hop:30,fx:['owl']});A.sc('sn','snail',714,652,.7,{id2:'snail2',hop:16,fx:['wood']});A.seek();
  wellB(A);A.sc('wm','wm',CX,848,.95,{id2:'wm.b',hop:8,fx:['water']});
  chain(A,[{id:'lh',img:m(l,.3,2.2)||m(f,.3,5)?'lh.top2':'lh.top',r:A.on('lh')?sway(A,l,1.5)+hump(.2,1,4,5,f)*Math.sin(f*3)*9:0}]);wellF(A);
  A.item('dh',{id:m(d,.3,2)?alt(d,4,'dh.clap','dh.clap2'):m(f,.6,5)?'dh.up':0,dy:-hopA(f,1,3,3,26)});
  A.item('xh',{id:m(x,.3,2)?alt(x,3,'xh.happy','xh.wave'):m(f,.6,5)?'xh.happy':0,dy:-hopA(x,.3,1.7,3,46)-hopA(f,.8,3.6,5,34)});
  word(A,'一隻！',900,460,hump(.5,.8,4,4.6,f),70,gold);}},
// 7 兩隻掛上去
{bg:'bg.7',FT:5.8,dark:1,sk:B(866,1004,.7),
 st:{dh:{img:'dh.hang',x:CX,y:CY+LK,s:CS,ts:1.15,T:2.4,go:()=>{lst([.3],'creak');lst([.5],'hey',260);}},
  ph:{img:'ph.stand',x:786,y:992,s:.7,T:2.4,go:()=>{lst([.3],'hey',300);}},
  xh:{img:'xh.stand',x:1292,y:994,s:.66,ts:1.15,T:2.2,go:()=>{lst([.3],'hey',660);}}},
 fgo:()=>{lst([.4,1.8],'creak');lst([.6],'note',523);lst([1.2],'note',659);lst([2.6],'laugh');lst([5],'win');},
 draw(A){const d=A.e('dh'),p=A.e('ph'),x=A.e('xh'),f=A.f;
  A.sc('st','star',874,340,.85,{id2:'star2',hop:26,fx:['bell']});A.sc('mu','mush',714,736,.75,{id2:'mush2',hop:16,fx:['pop']});A.seek();
  wellB(A);A.sc('wm','wm',CX,848,.95,{id2:'wm.b',hop:8,fx:['water']});
  const s=hump(.2,1,4,5,f)*Math.sin(f*3)*8;
  chain(A,[{img:m(f,.3,5)?'lh.top2':'lh.top',r:Math.sin(A.t*1.4)*1.2+s},{id:'dh',img:m(d,.3,2.2)||m(f,.3,5)?'dh.hang2':'dh.hang',r:A.on('dh')?Math.sin(A.t*1.4)*1.6+s*1.1+wig(d,.3,2.2,9,6):0}]);wellF(A);
  A.item('ph',{id:m(p,.3,2)?'ph.hide':m(f,.6,5)?'ph.pat':0,dy:-hopA(f,1,3,3,22)});
  A.item('xh',{id:m(x,.3,2)?'xh.point':m(f,.6,5)?alt(f,3,'xh.happy','xh.wave'):0,dy:-hopA(x,.3,1.3,2,30)-hopA(f,.8,3.6,5,34)});
  word(A,'一隻！',870,470,hump(.4,.7,1.6,1.9,f),58,gold);word(A,'兩隻！',880,520,hump(2,2.3,4.6,5.2,f),70,gold);}},
// 8 三隻掛上去
{bg:'bg.8',FT:6,dark:1,sk:B(866,1004,.7),
 st:{ph:{img:'ph.hang',x:CX,y:CY+2*LK,s:CS,ts:1.15,T:2.4,go:()=>{lst([.3],'creak');lst([.6],'puff');}},
  mm:{img:'mm.stand',x:786,y:992,s:.7,T:2.2,go:()=>{lst([.3],'hey',600);}},
  xh:{img:'xh.stand',x:1292,y:994,s:.66,ts:1.15,T:2.2,go:()=>{lst([.3,.9],'hop');}},
  owl:{img:'owl',x:1268,y:160,s:.82,ts:1.2,T:2.4,go:()=>{lst([.3,1.1],'owl');}}},
 fgo:()=>{lst([.4,1.4,2.4],'creak');lst([.6],'note',523);lst([1.2],'note',659);lst([1.8],'note',784);lst([5.2],'win');},
 draw(A){const p=A.e('ph'),a=A.e('mm'),x=A.e('xh'),o=A.e('owl'),f=A.f;
  A.sc('st','star',874,340,.85,{id2:'star2',hop:26,fx:['bell']});A.sc('fy','fly',1262,560+Math.sin(A.t*2)*10,.8,{id2:'fly2',hop:50,fx:['blip']});A.seek();
  A.item('owl',{id:m(o,.3,2.2)?alt(o,2.2,'owl.l','owl.r'):m(f,.4,5)?'owl.up':0,dy:-hopA(o,.3,1,1,14)});
  wellB(A);A.sc('wm','wm',CX,848,.95,{id2:'wm.b',hop:8,fx:['water']});
  const s=hump(.2,1,4.2,5.4,f)*Math.sin(f*3)*5;
  chain(A,[{img:'lh.top',r:Math.sin(A.t*1.4)*.8+s},{img:m(f,.3,5)?'dh.hang2':'dh.hang',r:Math.sin(A.t*1.4)*1.1+s*1.1},{id:'ph',img:m(p,.3,2.2)||m(f,3,5.4)?'ph.hang2':'ph.hang',r:A.on('ph')?Math.sin(A.t*1.4)*1.5+s*1.25+wig(p,.3,2.2,8,6):0}]);wellF(A);
  A.item('mm',{id:m(a,.3,2)?'mm.wave':m(f,.6,5)?'mm.clap':0,dy:-hopA(f,1,3,3,20)});
  A.item('xh',{id:m(x,.3,2)?'xh.wave':m(f,.6,5)?'xh.happy':0,dy:-hopA(x,.3,1.7,2,40)-hopA(f,.8,3.6,5,30)});
  word(A,'一、二、三！',890,520,hump(.5,.8,2.8,3.1,f),50,gold);word(A,'樹枝彎彎的……',900,460,hump(3.4,3.7,5.4,6,f),46,blue);}},
// 9 撈呀撈月亮
{bg:'bg.9',FT:6.2,dark:1,sk:B(866,1004,.7),
 st:{xh:{img:'xh.hang',x:CX,y:CY+3*LK,s:CS,ts:1.15,T:2.4,go:()=>{lst([.3],'hey',660);lst([1],'water');}},
  wm:{img:'wm',x:CX,y:848,s:1,T:2.4,go:()=>{lst([.3],'water');lst([.9],'bell');}},
  mm:{img:'mm.stand',x:786,y:992,s:.7,T:2.2,go:()=>{lst([.3,.7],'wood',300);}},
  frog:{img:'frog',x:1262,y:856,s:.8,ts:1.3,T:2.2,go:()=>{lst([.3,.9],'quack');}}},
 fgo:()=>{lst([.8],'hey',700);lst([1.4],'dip');lst([1.5],'water');lst([3.6],'bell');tune(3.7,[523,659,784]);lst([5.4],'win');},
 draw(A){const x=A.e('xh'),w=A.e('wm'),a=A.e('mm'),g=A.e('frog'),f=A.f;
  A.sc('sn','snail',714,652,.7,{id2:'snail2',hop:16,fx:['wood']});A.sc('fy','fly',890,560+Math.sin(A.t*2)*10,.8,{id2:'fly2',hop:50,fx:['blip']});A.seek();
  wellB(A);
  const broke=m(f,1.4,3.4);
  A.item('wm',{id:broke?'wm.broken':m(w,.3,2)||m(f,3.4,9)?'wm.b':0,dx:wig(w,.3,2,12,7),k:broke?1+.12*ss(1.4,3.4,f):1});
  // 撈的動作：小猴子繞著自己的腳前後盪，上面的猴子手和腳一直接著
  const dip=A.on('xh')?wig(x,.3,2.2,13,6)+hump(.6,1.2,2.4,3,f)*Math.sin(f*7)*11:0;
  chain(A,[{img:'lh.top',r:Math.sin(A.t*1.4)*.5},{img:'dh.hang',r:Math.sin(A.t*1.4)*.7},{img:m(f,3.6,6)?'ph.hang2':'ph.hang',r:Math.sin(A.t*1.4)*.9},{id:'xh',img:m(x,.3,2.2)||m(f,.4,1.6)?'xh.hang2':m(f,3.6,6)?'xh.hang3':'xh.hang',r:dip}]);
  wellF(A);
  A.item('mm',{id:m(a,.3,2)?'mm.pat':m(f,1.6,4)?'mm.gasp':m(f,4,6)?'mm.clap':0});
  A.item('frog',{id:m(g,.3,.9)||m(g,1.2,1.8)?'frog.puff':m(f,1.4,2.6)?'frog.puff':0,dy:-hopA(g,.9,1.8,1,70)});
  splash(A,CX,852,f,1.4,1.1);drops(A,CX,830,f,1.4,3,100);if(A.on('wm'))sparks(A,CX,848,f,3.5,5.4,110);
  word(A,'撈呀撈！',880,450,hump(.3,.6,1.2,1.5,f),52,gold);word(A,'月亮碎了！',880,520,hump(1.8,2.1,3,3.3,f),52);word(A,'又圓了！',880,520,hump(3.8,4.1,5.8,6.2,f),56,blue);}},
// 10 撲通
{bg:'bg.10',FT:6,sk:B(724,1006,.7),
 st:{lh:{img:'lh.wet',x:752,y:880,s:.68,ts:1.15,T:2.4,go:()=>{lst([.3,.7],'puff');}},
  dh:{img:'dh.wet',x:920,y:902,s:.7,ts:1.15,T:2.4,go:()=>{lst([.3,.8],'water');lst([1],'laugh');}},
  xh:{img:'xh.wet',x:1080,y:878,s:.7,ts:1.15,T:2.4,go:()=>{lst([.3],'water');lst([.9],'squeak');}},
  ph:{img:'ph.wet',x:1256,y:900,s:.66,ts:1.15,T:2.4,go:()=>{lst([.3],'gulu');}}},
 fgo:()=>{lst([.4],'dip');lst([.5],'water');lst([1.8,2.6],'laugh');lst([3.4],'water');lst([5.2],'win');},
 draw(A){const l=A.e('lh'),d=A.e('dh'),x=A.e('xh'),p=A.e('ph'),f=A.f,bob=i=>Math.sin(A.t*2+i*1.7)*3;
  A.sc('fr','frog',700,566,.66,{id2:'frog.puff',hop:36,fx:['quack']});A.sc('pd','pad',1324,998,.78,{id2:'pad2',hop:14,fx:['water']});A.seek();
  A.put('mm.peek'+(f>=2.6?'2':''),1010,372,.62);
  A.put('twig',1010,976,.9,Math.sin(A.t*1.3)*2);
  A.item('lh',{id:m(l,.3,2)?'lh.wet2':m(f,1.4,5)?'lh.wet2':0,r:wig(l,.3,1.5,10,16),dy:bob(0)-hopA(f,.3,1.3,2,30)});
  A.item('dh',{id:m(d,.3,2)?alt(d,4,'dh.wet2','dh.wet'):m(f,.5,5)?alt(f,3,'dh.wet2','dh.wet'):0,dy:bob(1)-hopA(f,.4,1.5,2,34)});
  A.item('xh',{id:m(x,.3,2)?'xh.wet2':m(f,.4,5)?'xh.wet2':0,dy:bob(2)-hopA(x,.3,1.5,2,40)-hopA(f,.5,4.5,6,30)});
  A.item('ph',{id:m(p,.3,2)?'ph.wet2':m(f,1,5)?'ph.wet2':0,dy:bob(3)+wig(p,.3,2,12,7)-hopA(f,.3,1.8,2,26)});
  if(A.on('dh'))drops(A,920,840,d,.3,2,80);if(A.on('xh'))drops(A,1080,840,x,.3,1.6,70);
  [752,920,1080,1256].forEach((px,i)=>splash(A,px,900,f,.3+i*.16,.9));
  word(A,'撲通！',1000,480,hump(.3,.6,1.8,2.1,f),70,blue);word(A,'哈哈哈！',1000,560,hump(2.2,2.5,5,5.6,f),56,gold);}},
// 11 抬頭一看
{bg:'bg.11',FT:6,dark:1,sk:B(866,1002,.7),
 st:{moon:{img:'moon',x:1178,y:236,s:1,T:2.4,go:()=>{tune(.3,[659,784,1047]);}},
  lh:{img:'lh.ptr',x:800,y:992,s:.74,T:2.4,go:()=>{lst([.3],'hey',220);}},
  xh:{img:'xh.look',x:1040,y:994,s:.7,ts:1.15,T:2.4,go:()=>{lst([.3,.9],'hop');lst([1.2],'laugh');}},
  mm:{img:'mm.towel',x:1236,y:992,s:.72,T:2.4,go:()=>{lst([.3],'blow');}}},
 fgo:()=>{lst([.4],'bell');lst([1],'hey',300);tune(2,[523,659,784,1047]);lst([3.4,4],'hop');lst([5.2],'win');},
 draw(A){const o=A.e('moon'),l=A.e('lh'),x=A.e('xh'),a=A.e('mm'),f=A.f;
  A.sc('ow','owl',690,698,.66,{id2:'owl.up',hop:26,fx:['owl']});A.sc('mu','mush',930,1004,.7,{id2:'mush2',hop:18,fx:['pop']});A.seek();
  if(A.on('moon'))glow(A,1178,236,122,.24+hump(0,.6,4.8,5.8,f)*.3);
  A.item('moon',{id:m(o,.3,2)||m(f,.3,9)?'moon.b':0,k:1+.12*hump(.3,.8,1.6,2.1,o)+.14*hump(.4,1,4.4,5.6,f),r:wig(o,.3,2,8,4)});if(A.on('moon'))sparks(A,1178,236,o,.3,2,115);
  const go=A.on('moon')?ss(0,1.4,A.since('moon')):0;
  A.put('bigcloud',1040-go*270,268+go*30,.95);
  A.item('lh',{id:m(l,.3,2)?'lh.wow':m(f,2.4,5)?'lh.wow':0,dy:-hopA(l,.3,1,1,16)-hopA(f,2.6,4.6,3,20)});
  A.item('xh',{id:m(x,.3,2)?alt(x,3,'xh.happy','xh.wave'):m(f,.6,5)?alt(f,2.4,'xh.happy','xh.wave'):0,dy:-hopA(x,.3,1.7,3,56)-hopA(f,1,4.4,5,46)});
  A.item('mm',{id:m(a,.3,2)?alt(a,3,'mm.towel2','mm.towel'):m(f,2.6,5)?'mm.towel2':0,dy:-hopA(f,3,4.6,2,18)});
  word(A,'還在天上！',990,470,hump(.6,.9,4.8,5.4,f),60,gold);}},
// 12 一起看月亮
{bg:'bg.12',FT:6.2,dark:1,sk:B(1322,1004,.7),
 st:{moon:{img:'moon',x:1000,y:246,s:1.12,T:2.4,go:()=>{tune(.3,[784,659,784,1047]);}},
  lh:{img:'lh.sit',x:736,y:976,s:.7,T:2.4,go:()=>{lst([.3],'hey',220);}},
  mx:{img:'mx.sit',x:905,y:990,s:.76,T:2.4,go:()=>{lst([.3],'bell');lst([1],'laugh');}},
  dh:{img:'dh.sit',x:1076,y:972,s:.68,T:2.4,go:()=>{lst([.3],'hey',300);}},
  ph:{img:'ph.eat',x:1244,y:984,s:.66,T:2.4,go:()=>{lst([.3,.9],'yum');}}},
 fgo:()=>{lst([.5],'bell');tune(1,[523,587,659,784,659,784,1047]);lst([3.4],'laugh');lst([5.4],'win');},
 draw(A){const o=A.e('moon'),l=A.e('lh'),x=A.e('mx'),d=A.e('dh'),p=A.e('ph'),f=A.f;
  A.sc('fy','fly',760,590+Math.sin(A.t*2)*10,.8,{id2:'fly2',hop:50,fx:['blip']});A.sc('st','star',1280,450,.8,{id2:'star2',hop:26,fx:['bell']});A.seek();
  A.put('stone',736,996);
  if(A.on('moon'))glow(A,1000,246,136,.22+hump(0,.6,5,6,f)*.3);
  A.item('moon',{id:m(o,.3,2)||m(f,1.2,2.2)||m(f,3.2,9)?'moon.b':0,k:1+.12*hump(.3,.8,1.6,2.1,o)+.1*hump(.3,1,5,6,f)});if(A.on('moon'))sparks(A,1000,246,o,.3,2,125);
  A.item('lh',{id:m(l,.3,2)?alt(l,2.4,'lh.sit2','lh.sit'):m(f,.6,5)?'lh.sit3':0,r:wig(l,.3,2,3,7)});
  A.item('mx',{id:m(x,.3,2)||m(f,.6,5)?'mx.hug':0,r:wig(x,.3,2.2,5,5)+wig(f,.8,4.8,4,4)});if(A.on('mx'))hearts(A,902,800,x,.3,2.2);
  A.item('dh',{id:m(d,.3,2)||m(f,.8,5)?'dh.sit2':0,dy:-hopA(f,1,3,3,18)});
  A.item('ph',{id:m(p,.3,2)?alt(p,3,'ph.bite','ph.eat'):m(f,.8,5)?alt(f,2,'ph.bite','ph.eat'):0});
  if(m(f,1,5.6))notes(A,1000,520,f,1,5.6);
  word(A,'好圓的月亮！',1000,440,hump(1.2,1.5,5.2,5.8,f),52,gold);}},
]});}

START();
