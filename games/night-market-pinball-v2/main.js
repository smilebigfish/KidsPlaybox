'use strict';
(()=>{
// The cabinet is 900 design units wide. Extra space on tall phones adds rows of pins.
const $=s=>document.getElementById(s),canvas=$('board'),screenCtx=canvas.getContext('2d',{desynchronized:true,willReadFrequently:true}),scene=$('scene'),machine=$('machine');
let c=screenCtx;
const PI=Math.PI,TAU=2*PI,{cos,sin,abs,min,max,sqrt,hypot,round,pow,floor}=Math;
const clamp=(n,l=0,h=1)=>min(h,max(l,n)),mix=(a,b,t)=>a+(b-a)*t,rand=(a=0,b=1)=>mix(a,b,Math.random());
function randomSource(seed){return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}}
function surface(w,h){const e=document.createElement('canvas');e.width=Math.ceil(w);e.height=Math.ceil(h);return e}
function withCtx(ctx,fn){const old=c;c=ctx;try{fn()}finally{c=old}}
function local(x,y,fn,a=0,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore()}
function alpha(k,fn){c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
function grad(g,colors){colors.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(colors.length-1),v));return g}
const V=(a,b,...q)=>grad(c.createLinearGradient(0,a,0,b),q),X=(a,b,...q)=>grad(c.createLinearGradient(a,0,b,0),q),R=(x,y,r,...q)=>grad(c.createRadialGradient(x,y,0,x,y,r),q);
function path(p){return typeof p==='string'?new Path2D(p):p}
function paint(p,f,s,w=1){p=path(p);if(f){c.fillStyle=f;c.fill(p)}if(s&&w>0){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function clip(p,fn){c.save();c.clip(path(p));fn();c.restore()}
function rr(x,y,w,h,r=0){const p=new Path2D();if(r&&p.roundRect)p.roundRect(x,y,w,h,r);else if(r){r=min(r,w/2,h/2);p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()}else p.rect(x,y,w,h);return p}
function box(x,y,w,h,r,f,s,d){paint(rr(x,y,w,h,r),f,s,d)}
function oval(x,y,rx,ry=rx,a=0){const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);return p}
function el(x,y,rx,ry,f,s,w,a=0){paint(oval(x,y,rx,ry,a),f,s,w)}
function dot(x,y,r,f,s,w){el(x,y,r,r,f,s,w)}
function line(q,s,w=1){const p=new Path2D();p.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)p.lineTo(q[i],q[i+1]);paint(p,null,s,w)}
function arc(x,y,r,a,b,s,w=1){const p=new Path2D();p.arc(x,y,r,a,b);paint(p,null,s,w)}
function star(x,y,r,k=.54,n=5,a=-PI/2){let p=new Path2D();for(let i=0;i<n*2;i++){let u=a+i*PI/n,t=i%2?r*k:r;p[i?'lineTo':'moveTo'](x+t*cos(u),y+t*sin(u))}p.closePath();return p}
function shadow(dx,dy,blur,color,fn){c.save();const t=c.getTransform(),z=hypot(t.a,t.b);c.shadowColor=color;c.shadowOffsetX=dx*z;c.shadowOffsetY=dy*z;c.shadowBlur=blur*z;fn();c.restore()}
function soft(x,y,rx,ry,k=.65){local(x,y,()=>dot(0,0,1,R(0,0,1,'rgba(31,9,0,'+k+')','#26090000')),0,rx,ry)}
function glow(x,y,r,v=1,col='255,162,38'){
 if(v<.008||r<=0)return;
 alpha(v,()=>{
  c.globalCompositeOperation='lighter';
  if(c===screenCtx&&col==='255,162,38'&&cache.halo){c.drawImage(cache.halo.a,x-r,y-r,r*2,r*2);return}
  dot(x,y,r,R(x,y,r,'rgba('+col+',.72)','rgba('+col+',.21)','rgba('+col+',0)'))
 })
}
function glint(x,y,r,k=1){alpha(k,()=>{glow(x,y,r*1.6,.43);paint(star(x,y,r,.15,4),'#fffde0');dot(x,y,r*.12,'#fff')})}
const tc='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","Heiti TC","Noto Sans TC",sans-serif';
const sans='Arial,"Helvetica Neue",sans-serif';
function type(s,x,y,sz,ink,wt=900,font=tc,outline=null,sw=1,mw=2000){
 c.save();c.font=wt+' '+sz+'px '+font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 if(outline){c.strokeStyle=outline;c.lineWidth=sw;c.strokeText(s,x,y,mw)}
 c.fillStyle=ink;c.fillText(s,x,y,mw);c.restore()
}
function num(s,x,y,sz,col,mw=1000,wt=900){type(String(s),x,y,sz,col,wt,sans,col,sz*.018,mw)}
const brass=['#6e340e','#d59040','#ffe5a0','#b26a24','#8e4716','#f4bd6a','#68300d'];
const rim=(y,h)=>V(y,y+h,'#fff0b4','#e3a454','#94551f','#683110','#ce8a3f','#ffe39a');
const gold=(x,w)=>X(x,x+w,...brass);
function brassBall(x,y,r){
 dot(x,y+1,r+.6,'#48200c');
 dot(x,y,r,R(x-r*.32,y-r*.45,r*1.52,'#fffadd','#ffdf8d','#b8762c','#583112','#88501c','#ffdda0'));
 el(x-r*.25,y-r*.5,r*.32,r*.17,'#fff6cd',null,0,-.39);arc(x,y,r*.83,.33,1.39,'#ffcd76',max(.65,.1*r))
}
function screw(x,y,r=6,a=-.6){
 dot(x,y+1,r+1.8,'#380e05','#f9bf7755',1);brassBall(x,y,r);
 local(x,y,()=>{box(-.7*r,0,1.4*r,.28*r,1,'#ffe08b99');box(-.7*r,-.17*r,1.4*r,.29*r,1,'#593115')},a)
}
// Multi-scale, warped grain, pores and fine latewood streaks. Cached once per material.
const woods={};
function makeWood(name,base,sideways=false){
 const w=sideways?920:520,h=sideways?512:980,img=surface(w,h),ctx=img.getContext('2d',{willReadFrequently:true}),id=ctx.createImageData(w,h),d=id.data;
 const rng=randomSource(22713+base[0]),n=new Float32Array(65536);for(let i=0;i<n.length;i++)n[i]=rng()-.5;
 function noise(x,y){let i=x|0,j=y|0;let u=x-i,v=y-j;u*=u*(3-2*(x-i));v*=v*(3-2*(y-j));let m=(i+j*367)&65535;return mix(mix(n[m],n[(m+1)&65535],u),mix(n[(m+367)&65535],n[(m+368)&65535],u),v)}
 for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++){
  const x=sideways?j:i,y=sideways?i:j;
  const u=100+x+13*noise(x*.017+4,y*.004)+3.2*noise(x*.046+51,y*.009)+.55*noise(x*.19,y*.085);
  const f=noise(u*.035,y*.0033)*.23+noise(u*.115,y*.012)*.125+noise(u*.415,y*.025)*.10+noise(u*.92,y*.066)*.082+(rng()-.5)*.092;
  const vein=sin(.62*u+8*noise(u*.027,y*.00165)+.5*noise(x*.17,y*.03));
  const t=1+f*(sideways?1.42:1.13)-.103*pow(.5+.5*vein,12)-.9*max(0,noise(u*1.25,y*.16)-.345);
  d[p++]=base[0]*t;d[p++]=base[1]*t*t**.24;d[p++]=base[2]*t*t**.4;d[p++]=255
 }
 ctx.putImageData(id,0,0);
 const ctx2=surface(w*2,h*2),g=ctx2.getContext('2d',{willReadFrequently:true});for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.setTransform(x?-1:1,0,0,y?-1:1,x?2*w:0,y?2*h:0);g.drawImage(img,0,0)}
 woods[name]=ctx2
}
function wood(id){return c.createPattern(woods[id],'repeat')}
function buildWoods(){makeWood('oak',[218,161,94]);makeWood('walnut',[126,61,29]);makeWood('rail',[141,71,34],true);makeWood('table',[105,56,32],true)}
function plank(x,y,w,h,vert=false,rad=5){
 const r=rr(x,y,w,h,rad);
 paint(r,'#4b200e','#30100b',2);clip(r,()=>{
 box(x,y,w,h,0,wood(vert?'walnut':'rail'));const p=vert?x:y,z=vert?w:h;
 const g=vert?X(p,p+z,[0,'#260804cc'],[.07,'#ffc17d8c'],[.18,'#ffbf7855'],[.25,'#662c14aa'],[.32,'#ffb96755'],[.78,'#43160622'],[.9,'#f9ae5933'],[1,'#280b06de']):V(p,p+z,[0,'#ffdc9cbf'],[.07,'#e4905288'],[.18,'#73311588'],[.27,'#ffc38333'],[.7,'#5c280b22'],[.83,'#2d0c0877'],[.87,'#ffb36c77'],[1,'#280806bf']);
 paint(r,g);paint(r,null,'#ffcd884d',3)
 })
}
function chromeBall(x,y,r,ang=0){
 local(x,y,()=>{
 const p=oval(0,0,1);
 paint(p,V(-1,1,'#dcecee','#fffce4','#91a7b2','#50666e','#283231','#473a2b','#bd9670','#494038','#e8debf'),'#472f20',.065);
 clip(p,()=>{
  paint('M-1 -.27 Q-.65 -.06 -.47 -.24 Q.12 .12 .87 -.3 L1 .33 Q.3 .85 -1 .25Z',X(-1,1,'#241e1c','#6e634c','#151f24','#141d1d','#92856e','#322925'));
  paint('M-1 .12 Q-.28 .79 1 .13 Q.84 .9 0 1 Q-.86 .81 -1 .12',V(.13,1,'#917552','#cab394','#52493c','#1a1a18'));
  paint(p,R(-.08,-.2,1.24,'#07121c00','#101d2233','#0a11239a','#fbfdeea8'));
  local(0,0,()=>{el(-.29,-.54,.34,.18,'#ffffffde',null,0,-.36);el(-.38,-.51,.14,.15,'#fff');el(.49,-.35,.087,.22,'#fefddd',null,0,-.54);dot(.17,-.61,.068,'#fff');el(-.79,-.04,.07,.24,'#edfaffce');el(.73,.21,.048,.115,'#ffebaa');dot(-.32,.55,.061,'#ffdda7')},.3*sin(ang));
  arc(0,0,.925,3.72,5.62,'#fffadc',.045);arc(0,0,.89,.4,1.66,'#ffeac592',.054)
 });
 },0,r)
}
function ballAt(x,y,r,a=0){soft(x+3,y+r*.76,r*1.48,r*.8,.94);chromeBall(x,y,r,a)}


// Night stall beyond the table. Everything, including the lens blur, is local.
function lantern(x,y,z,angle){
 local(x,y,()=>{
  glow(0,0,174,.5,'251,64,7');
  line([0,-360,0,-90],'#2c1710',4);
  box(-32,-91,64,27,6,gold(-32,64));box(-29,-95,58,12,4,'#241619');
  box(-30,67,60,22,5,gold(-30,60));box(-28,81,56,10,3,'#4a1510');
  for(let j=-9;j<10;j++)line([.7*j,87,j*1.25,166-abs(j)*.3],j%3?'#b8380d':'#ff9c1d',1.6);
  brassBall(0,103,10);
  const p=oval(0,0,63,81);
  paint(p,R(-8,1,82,'#ffeba2','#ffad3b','#f24a16','#a1170a','#4a050a'));
  clip(p,()=>{
   for(let i=-80;i<81;i+=8){
    paint('M-68 '+(i-4)+' q69 11 136 0',null,'#7d100793',2.2);
    paint('M-68 '+(i-2)+' q69 11 136 0',null,'#ffcc638c',1.2)
   }
   for(let i=-.8;i<=.9;i+=.4)paint('M'+(i*32)+' -83 Q'+(i*94)+' 0 '+(i*32)+' 83',null,'#fc643150',2)
  });
  glow(0,3,106,.32)
 },angle,z)
}
function candy(x,y,size,angle,color,light){
 local(x,y,()=>{
  soft(1,12,54,16,.68);
  for(let s of [-1,1])local(0,0,()=>{
   paint('M14 -4 L37 -15 L35 -9 L39 -6 L37 -1 L40 4 L37 7 L39 14 L16 6Z',V(-15,14,light,color,'#ffebb9',color,light,color),'#833d2277',1);
   line([19,1,36,-8],'#fff3d5a6',2);line([17,3,37,7],'#ffefdf8a',1.5);box(17,-6,5,13,2,gold(17,5))
  },0,s,1);
  el(0,1,20,16,V(-14,17,light,color,color,'#531d14'),'#6c2d15',1);
  clip(oval(0,0,19,15),()=>{for(let i=-35;i<36;i+=11)paint('M'+i+' -18q10 18 -7 39',null,'#fff3ca',5);
   el(0,0,20,16,V(-15,16,'#fffbcd85','#fffcff04','#28080d66'))});
  el(-5,-8,9,2.5,'#fffaf0cb',null,0,-.18);dot(10,-6,2,'#fff9e6')
 },angle,size)
}
function token(x,y,r,rot=0,tone=0){
 local(x,y,()=>{
  const top=tone?'#ffba75':'#ffe67c',lo=tone?'#803021':'#a35912';
  soft(1,5,29,21,.85);el(0,4,21,16,gold(-21,42),'#47200a',1);
  for(let i=-19;i<=19;i+=2)line([i,1,i,3+sqrt(441-i*i)*.76],'#6433079e',.8);
  el(0,0,21,16,V(-16,17,top,'#efa938',lo,top),lo,1);el(0,0,17,13,V(-13,13,lo,top,lo),top,1.1);
  local(0,0,()=>{paint(star(0,0,13,.58),top,lo,1.6)},-.19,1,.8);
  arc(0,2,15,4.25,5.3,'#fff2ab',1)
 },rot,r/21)
}
function bowl(x,y,s){
 local(x,y,()=>{
  soft(14,43,194,119,.9);soft(9,44,144,90,.95);
  el(0,19,127,92,V(0,110,'#40190a','#a85120','#6b2f13','#44200e','#2c1208'));
  el(0,0,132,92,wood('rail'),'#3c1b09',4);el(0,0,129,90,V(-90,90,'#f2964d77','#c5792733','#ffbf7d66'),'#edaa64',3);
  el(0,-1,114,79,V(-77,80,'#3f190e','#1c0e08','#743315'),'#6b330f',4);
  // A shallow tray of 30 marbles with a second layer for extra returns.
  const pile=[];
  for(let [j,n] of [4,6,6,6,5,3].entries()){
   for(let k=0;k<n;k++)pile.push([(k-(n-1)*.5)*31+2.3*sin(6*j+k),-55+j*22+sin(3*k+j)*2])
  }
  const count=roundData.bank;
  const order=pile.map((_,i)=>(7*i+3)%30);
  for(let j=0;j<min(3,Math.ceil(count/30));j++){
   for(let i=0;i<pile.length;i++){
    if(order[i]+j*30>=count)continue;
    const [u,v]=pile[i];
    ballAt(u+sin(i+.5)*j*5,v-j*5,15.8+sin(i)*.45,v+i)
   }
  }
  el(0,0,114,79,R(0,-5,127,'#7f440900','#50280003','#320c006b'));
  if(count>0)glint(pile[21][0]-6,pile[21][1]-9,9);
  if(count>21)glint(40,-18,7,.79)
 },-.22,s)
}
let tray=null;
function refreshBowl(){
 if(!tray)return;
 const {z,x,y,sc,left,top,base}=tray;
 withCtx(scene.getContext('2d'),()=>{
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(base,left,top);c.scale(z,z);
  bowl(x,y,sc);c.restore()
 })
}
function drawScene(w,h,bw,bh){
 tray=null;
 const z=min(2,devicePixelRatio||1,2450/w),side=(w-bw)/2,T=h*.315;
 scene.width=round(w*z);scene.height=round(h*z);
 if(side<4&&h-bh<3){return}
 const r=randomSource(8394),u=min(h/870,w/1080),bg=surface(w,h);
 withCtx(bg.getContext('2d',{willReadFrequently:true}),()=>{
  c.lineCap='round';c.lineJoin='round';
  box(0,0,w,h,0,V(0,T,'#0e161f','#201d29','#493023','#221311'));
  for(let i=0;i<150;i++){
   const x=r()*w,y=r()*T,rad=(3+r()*16)*u;
   if(i%3===0)box(x,y,w*.018,T,4,'#110e1670');
   if(y>T*.19)alpha(.16+.38*r(),()=>dot(x,y,rad,['#f86428','#fcdc88','#dda144','#d68742','#71a6b4','#f2d695'][i%6]))
  }
  for(let s of [-1,1])local(s<0?0:w,0,()=>{
   const aw=T*(s<0?.56:.48);
   paint('M-10 '+aw+'L'+w*.35+' '+(aw-T*.25)+'v'+T+'H-10Z','#251716');
   for(let i=0;i<18;i++){
    const q=w*.025,a=i*q,b=aw-i*T*.012;
    const p=new Path2D();p.moveTo(a-q*.65,b);p.lineTo(a,b-T*.21);p.lineTo(a+q,b-T*.224);p.lineTo(a+.35*q,b-T*.013);p.quadraticCurveTo(a-.14*q,b+.037*T,a-q*.65,b);
    paint(p,i%2?'#913421':'#e0a666')
   }
   for(let i=0;i<12;i++){
    const x=i*55*u,y=aw+18*u-i*3;
    glow(x,y,u*35,.7);dot(x,y,u*6,'#ffe69c');
    if(i%3===0)box(x,y+8*u,13*u,T,0,'#351b0b')
   }
   for(let i=0;i<60;i++){
    const x=r()*w*.34,y=aw+r()*.42*T,rad=(3+r()*14)*u;
    alpha(.23+r()*.5,()=>{glow(x,y,rad*1.9,.65);dot(x,y,rad,['#ffbc56','#f65217','#ffe390','#f79610'][i%4])})
   }
   const span=max(260*u,side+120*u);
   const at=t=>T*(.055+.245*sin(t*PI)-.17*t)+(s>0?22:0)*u;
   const wire=new Path2D();
   for(let i=0;i<=40;i++){let t=i/40;wire.lineTo(t*span,at(t))}paint(wire,null,'#160e0b',3*u);
   for(let i=0;i<=10;i++){let t=(i+.4)/11,x=t*span,y=at(t);box(x-4*u,y,8*u,11*u,1,'#473318');glow(x,y+14*u,35*u,.7);dot(x,y+14*u,u*6,'#fff7bd')}
   if(side>100*u){
    lantern(side*.19,(s>0?69:87)*u,.91*u,.09*s);
    lantern(side*.69,(s>0?24:0)*u,.52*u,-.045*s)
   }
  },0,-s,1)
 });
 withCtx(scene.getContext('2d',{willReadFrequently:true}),()=>{
  c.setTransform(z,0,0,z,0,0);c.lineCap='round';c.lineJoin='round';
  c.save();c.filter='blur('+max(1.3,2.5*u*z)+'px)';c.drawImage(bg,-8,-8,w+16,h+16);c.restore();
  const row=h*.138;
  for(let y=T,i=0;y<h;y+=row,i++){
   local(0,y,()=>{
    const p=rr(-1,0,w+2,row-2,3);
    clip(p,()=>{c.translate(-r()*650,-r()*280);box(0,0,w+660,row+290,0,wood('table'))});
    paint(p,V(0,row,[0,'#ffbf8288'],[.035,'#3d150554'],[.1,'#ffca8221'],[.8,'#3c1b0922'],[.98,'#29090788'],[1,'#1c0b03']));
    line([0,row-1,w,row-1],'#180b06',2);
    for(let j=0;j<140;j++){let x=r()*w,v=r()*row;line([x,v,x+r()*60,v+r()*.8],j%3?'#2b110826':'#ffc88433',r()*1.2)}
    for(let j=0;j<3;j++){let x=r()*w,v=r()*row*.6+.2*row;for(let f=0;f<5;f++)el(x,v,8*u*(f+1),1.5*u*(f+1),f?null:'#25100938','#39170651',.8)}
   })
  }
  box(0,T,w,h-T,0,V(T,h,'#ffb46222','#ffae5311','#18080344'));
  for(let s of [-1,1])local(s<0?0:w,0,()=>{
   let sc=min(u,side/295);
   if(side>68){
    if(s===-1){

     ballAt(side*.57,h*.865,19*sc,.38);ballAt(side*.45,h*.896,19*sc,-.56);
     ballAt(side*.22,h*.907,18*sc,1.5);
     glint(side*.57-8*sc,h*.865-10*sc,9*sc,.85)
    }else{
     local(side*.32,h*.647,()=>{
      token(-29,21,33,-.09,1);token(50,26,31,.24);for(let i=0;i<4;i++)token(6,-17-i*7,31,-.05*i);
      token(88,-50,32,-.19,1);glint(-13,-55,7)
     },0,sc);
     candy(side*.43,h*.85,1.46*sc,.39,'#c73828','#ff885e');
     candy(side*.25,h*.918,1.35*sc,-.29,'#1e8c81','#9bf2da')
    }
   }
  },0,-s,1);
  box(0,0,w,h,0,R(w/2,h*.44,hypot(w/2,h*.56),'#0f040000','#1205000e','#17050550','#100505b8'));
  const x=(w-bw)/2,y=(h-bh)/2;
  shadow(2,u*24,u*48,'#0e0503ef',()=>box(x+9,y+5,bw-18,bh-7,20*u,'#170806'));
  shadow(3,u*7,u*12,'#1b0904f0',()=>box(x+10,y+u*115,bw-20,bh-u*121,16*u,'#160703'))
 });
 if(side>68){
  const sc=min(u,side/326),x=side*.475,y=h*.682;
  const left=0,top=floor((y-141*sc)*z),base=surface(Math.ceil(side*z),Math.ceil(307*sc*z));
  base.getContext('2d').drawImage(scene,-left,-top);
  tray={x,y,z,sc,left,top,base};refreshBowl()
 }
 bg.width=1
}


const ink='#412013',cream='#fff1c9';
function gem(x,y,r,col,lo,hi='#fff9e0'){
 el(x,y,r,r*1.06,R(x-r*.24,y-r*.4,r*1.5,col,lo,'#150d09'));
 dot(x-r*.25,y-r*.38,r*.26,hi);dot(x+r*.39,y+r*.38,r*.1,'#ffebba')
}
function plush(kind=0){
 const panda=kind===1,cat=kind===2,b=cat||panda,
 light=b?'#fffcde':'#ffc15e',mid=b?'#fff1d5':'#d98731',low=b?'#c99b6c':'#9b4819',
 dark=panda?'#2b2525':cat?'#ca6530':'#9c4a1b',paw=panda?'#433939':light,
 fur=(x,y,r)=>R(x,y,r,light,mid,low),
 wool=(x,y,r)=>R(x,y,r,'#fffef3','#fff1d5','#c49a72');
 el(27,27,21,14,fur(34,21,22),dark,1,-.52);
 el(30,24,9,7,wool(30,20,12));
 el(0,21,29,31,fur(-7,11,42),dark,1);el(0,27,18,23,wool(0,24,26));
 for(let s of [-1,1]){
  el(s*21,40,13,11,R(s*21-2,35,18,paw,panda?'#17151a':'#b15a2a'),dark,1);
  if(!panda)el(s*20,44,10,8,wool(s*20,40,12));
  if(cat&&s<0){
   el(-33,9,10,23,wool(-35,8,24),'#ad774c',1,-.16);dot(-35,-7,10,wool(-35,-10,16));line([-39,-9,-39,-4],'#8b462f',1.4);line([-34,-9,-34,-4],'#8b462f',1.4)
  }else el(24*s,22,8,14,panda?V(8,33,'#211c20','#554239','#181413'):fur(23*s,18,19),dark,1,s*.35)
 }
 el(0,12,24,7,V(5,20,'#9e200e','#ee3523','#801408'));
 brassBall(0,20,6);line([-4,21,4,21],'#793c16',1);dot(0,23,1.5,ink);
 local(0,-14,()=>{
  for(let s of [-1,1])local(0,0,()=>{
   if(panda)dot(29,-25,14,R(28,-28,19,'#5c4b45','#282125','#100f0e'));
   else{
    paint('M12 -22 Q22 -45 32 -39 Q41 -37 38 -8Z',V(-38,-10,light,mid,low),dark,1.6);
    paint('M20 -22 Q28 -35 32 -32 Q35 -31 34 -15Z',cat?'#ee8b78':'#ffdeab')
   }
  },0,s,1);
  const head='M-40 0C-40 -23 -23 -34 0 -34 C22 -34 40 -23 40 0 C41 18 23 29 0 29C-24 29 -42 19 -40 0Z';
  paint(head,fur(-8,-20,52),dark,1);
  if(!b)paint('M-38 4 Q-30 -4 -12 4 Q0 -7 12 4 Q30 -4 38 4 C40 30 -38 39 -38 4Z',wool(-4,2,31));
  if(cat){clip(head,()=>{dot(-17,-23,15,'#e29946');dot(-28,-15,12,ink)});for(let i=-1;i<2;i++)line([20,5+i*3,34,6+i*5],ink,1.2)}
  for(let s of [-1,1]){
   if(!b)el(s*16,-12,5,3.3,'#fff0ca',null,0,s*.32);
   if(panda)el(s*16,-1,12,14,R(s*14,-3,16,'#53403a','#181315'),null,0,-s*.46);
   if(cat)arc(s*16,-2,6,3.45,6,ink,3);else gem(s*14,-2,5.1,'#574544','#1b1413');
   el(s*26,7,5,2.7,'#e97f5c83')
  }
  paint('M-6 6 C-6 1 6 1 6 6 Q0 15 -6 6',V(2,10,'#614234','#170e0c'));
  paint('M0 9v4q-6 6 -10 0M0 13q6 6 10 0',null,'#402019',1.8);
  el(-1,4,2,.9,'#ffffff9e');
 },cat?.05:-.08);
 if(cat){el(5,33,10,15,gold(-6,21),'#ae6628',1,.43);paint(star(5,33,8),'#995519')}
}
function dino(){
 const dark='#24492e',green=(x,y,r)=>R(x,y,r,'#b1df83','#77b75d','#418849','#214d33');
 paint('M5 15 C32 26 45 13 61 -8 Q63 34 16 39Z',V(0,40,'#99ce62','#478747','#205e38'),dark,1);
 for(let i=0;i<6;i++)local(21+i*6,6+7*sin(i*.7),()=>paint('M-5 2Q-2 -13 1 -11Q5 -11 6 1Z',V(-10,2,'#ffca56','#dd6a26'),'#a85518',.8),.8-i*.32);
 el(-7,35,14,13,green(-12,30,23),dark,1);
 el(3,13,29,31,green(-8,-1,50),dark,1,-.52);el(-8,22,14,20,V(2,42,'#fff3ab','#cfb35f'),'#5e7536',1,-.63);
 for(let i=0;i<3;i++)arc(-14+i*4,11+i*7,12,.62,2.5,'#96763a8a',1.7);
 for(let i=0;i<6;i++)local(-23+9*i,-48+2*i*i,()=>paint('M-7 5 Q0 -15 7 5Z',V(-7,4,'#ffce6a','#ee8834'),'#944d25',1),i*.23);
 el(15,32,14,19,green(8,26,26),dark,1,.2);el(13,44,16,7,green(9,40,18),dark,1);
 for(let i=0;i<3;i++)el(2+i*6,47,2.6,3.2,'#f6e4bf');
 el(-30,14,6,11,green(-32,9,17),dark,1,.83);
 const jaw='M-53 -16 Q-53 1 -36 5 Q-9 8 2 -8 L-19 -22Z';
 paint(jaw,V(-17,7,'#854535','#4f1820','#dd7260'),dark,1.4);
 paint('M-52 -10 L-48 -2 L-44 -8 L-39 0 L-34 -6 L-29 1 L-23 -7 L-18 -1 L-11 -10 L-6 -6 L-3 -12Z','#fff6d9');
 const head='M-57 -19 Q-56 -29 -43 -31 Q-40 -53 -15 -50 Q10 -48 10 -24 Q13 -7 -7 -8 Q-23 -4 -45 -7 Q-58 -7 -57 -19Z';
 paint(head,green(-25,-38,49),dark,1.2);
 el(-39,-19,16,8,'#c2dc783e');
 dot(-48,-20,2.25,dark);dot(-39,-21,1.8,dark);el(-10,-15,6,2.7,'#f0a065ad');
 gem(-17,-31,6.3,'#667352','#111b10');
 el(-3,13,6,12,green(-9,10,16),dark,1,.91);
 for(let [x,y] of [[-31,-37],[-25,-43],[1,-24],[13,3],[20,8],[38,22],[48,15]])dot(x,y,2.8,'#3164387a')
}
function car(plane=false){
 const red=V(-16,28,'#ffad66','#f64831','#ca2115','#750c0b'),blue=V(-24,0,'#f4ffff','#68acba','#23435c','#141c29');
 if(plane){
  paint('M26 0 L44 -28Q53 -30 51 -16L48 9Z',red,'#662520',1);
  el(-7,-9,21,20,blue,'#652717',2);el(0,3,53,19,red,'#722413',1.8);
  el(-46,4,10,17,gold(-55,20));el(-56,2,5,36,V(-31,35,'#763c1a','#edbd70','#783415'),ink,1,-.41);brassBall(-58,3,6);
  paint('M-26 6 L13 6 L33 36 Q16 48 -4 35Z',V(6,40,'#ffa848','#ffcb53','#ba6514'),ink,1);
  dot(19,-2,10,cream);paint(star(19,-2,8),'#cd3723');return
 }
 box(41,-7,7,25,1,gold(41,7));box(28,-9,30,7,2,red,'#7c3116',1);
 paint('M-57 17L-52 6 Q-47 3 -32 2 L-15 -18Q-12 -22 11 -21Q25 -20 36 1L53 7L55 24H-57Z',red,'#5b180a',1.4);
 paint('M-25 2L-13 -15Q-9 -18 1 -17L-1 1Z M5 -17Q17 -18 29 1H5Z',blue,'#fcc276',1.5);
 line([-19,-3,-9,-14],'#fffbf8bb',1.6);line([12,-14,20,-5],'#d6f5ff7a',2);
 box(-54,10,108,7,2,'#ffdb75');box(-58,19,115,6,2,gold(-58,115));box(-56,11,13,6,3,'#ffef9b');
 dot(1,14,12,'#fff1c8','#a43c18',1.3);num(7,1,15,19,'#7d2213');
 for(let x of [-34,34]){
  dot(x,25,15,'#251914','#461c0e',2);dot(x,25,12,V(12,37,'#41434b','#150e0c'));dot(x,25,8.5,V(16,34,'#fff1bb','#a3773f','#eec498'));dot(x,25,6,'#49312a');
  for(let i=0;i<5;i++)line([x,25,x+cos(i*1.257)*6,25+sin(i*1.257)*6],'#ffe0a0',2);
  brassBall(x,25,3)
 }
}
function drawToy(i,alt){
 if(i===0)plush(alt?1:0);else if(i===1){if(alt)plush(2);else dino()}else car(alt)
}
function shelf(){
 const b=125+S;
 box(21,-16,858,b+20,6,wood('walnut'),'#39170b',3);
 box(21,-4,858,b+5,0,V(0,b,'#260c06d8','#37150977','#d46a1514','#180705bb'));
 for(let i=0;i<11;i++){let x=38+79*i;line([x,-2,x,b],'#2007028a',2.4);line([x+2,-2,x+2,b],'#ffb87925',1)}
 for(let x of [186,438,692])glow(x,74,176,.26);
 box(24,b-41,852,51,4,wood('rail'),'#280c04',3);
 box(24,b-41,852,51,4,V(b-41,b+10,'#260e04a9','#ffad5438','#feaf5344','#f9af6288'));
 plank(15,-6,28,b+9,true);plank(857,-6,28,b+9,true);
 for(let x of [68,832]){
  const y=59+.5*S;
  soft(x+2,y+7,41,40);
  dot(x,y+2,30,'#240e06','#572d13',3);dot(x,y,29,rim(y-29,58),'#582810',1);
  dot(x,y,25,V(y-25,y+24,'#11575c','#163d3c','#0a2e30'),'#341707',2.3);
  arc(x,y+1,22,3.54,5.93,'#aef1d047',2);
 }
 const yy=b-16;
 candy(149,yy-10,.94,-.28,'#ca3727','#fb9783');candy(135,yy, .73,.12,'#1f9e97','#aeefde');
 token(309,yy-3,18,.1);token(340,yy-4,16,-.2,1);token(320,yy-10,17,-.12);
 candy(525,yy-14,.85,.12,'#228f8b','#82ffdf');candy(526,yy+1,.83,-.13,'#d9532e','#ffd278');
 for(let i=0;i<4;i++)token(730,yy-4*i-5,21,.07);
 token(762,yy-7,20,.12,1);token(748,yy-1,17,-.14);
 for(let i=0;i<3;i++){let [x,y]=toyPos(i);soft(x,y+43,i===2?81:67,17,.95)}
 plank(11,b-7,878,31,false,5);line([32,b-4,868,b-4],'#ffcf938f',2)
}
function toyPos(i){return [[232,65+S],[428,64+S],[636,72+S]][i]}


// The renderer and collision solver use the same playfield layout.
// H is total height. S, F and D add height to the shelf, pin field and controls.
let H=1120,S=0,F=0,D=0,Y=0,cy=452,ry=264,slotY=824,gateY=764,bottom=894,scale=1,px=1;
const left=36,right=804,lane=837,BR=16,slots=[0,0,1,0,0,5,0,1,0,0,2,0];
const START=30,values=[0,1,2,5];
function reward(mult){
 const points=10*mult;
 return {back:mult,points,tickets:floor(points/20)}
}
const centers=i=>68+64*i;
let pins=[],fixtures=[],bumpRails=[],gateRails=[],lights=[],parts={},table,cache={};
function distLine(x,y,a){
 const dx=a.x2-a.x,dy=a.y2-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1));
 return hypot(x-a.x-dx*t,y-a.y-dy*t)
}
function rail(x,y,x2,y2,r,material='wood'){return{x,y,x2,y2,r,material}}
function layout(){
 const e=H-1120;
 S=e*.04;D=e*.23;F=e-S-D;Y=F+S;cy=452+S+F*.10;ry=cy-(187+S);slotY=824+Y;gateY=765+Y;bottom=894+Y;
 fixtures=[];pins=[];bumpRails=[];gateRails=[];lights=[];
 function add(x,y,k,r,part,ang=0){fixtures.push({x,y:y+S+k*F,r,part,ang,age:99})}
 add(190,377,.10,47,'cog',.18);add(261,420,.10,32,'wheel',.13);
 add(426,379,.10,39,'star');
 add(581,395,.10,42,'squirrel',-.10);add(702,370,.10,35,'bell',.10);
 add(188,511,.33,41,'owl',-.075);add(652,511,.33,42,'rabbit',-.07);
 add(228,645,.70,40,'star');add(612,645,.70,40,'star');
 for(let s of [-1,1]){
  const xx=x=>420+s*(420-x);
  const y=445+S+.22*F;
  bumpRails.push(rail(xx(96),y-33,xx(86),y,13,'red'),rail(xx(86),y,xx(96),y+42,13,'red'));
  bumpRails.push(rail(xx(273),571+S+.46*F,xx(312),551+S+.46*F,12,'red'));
  for(let i=0;i<2;i++){
   let m=547+S+.39*F+i*(151+.37*F);
   bumpRails.push(rail(xx(27),m-59,xx(66),m,12,'wing'),rail(xx(66),m,xx(27),m+61,12,'wing'))
  }
 }
 // The short feeds join each guide to the rear of its adjacent curved wall.
 for(let a of [bumpRails[0],bumpRails[7]]){
  bumpRails.push(rail(a.x<420?35:805,a.y-45,a.x,a.y,12,'feed'))
 }
 for(let i=0;i<11;i++)gateRails.push(rail(100+64*i,gateY,100+64*i,slotY+24,7.3,'gate'));
 const rows=8+floor(.90*F/56),first=456+S+.10*F,last=723+Y;
 for(let j=0;j<rows;j++){
  let y=mix(first,last,j/(rows-1));
  for(let x=(rows-j)%2?96:123;x<756;x+=54){
   if(j===0&&(x<275||x>565))continue;
   if(fixtures.some(b=>hypot(b.x-x,b.y-y)<b.r+40.8))continue;
   if(bumpRails.some(a=>distLine(x,y,a)<a.r+41))continue;
   pins.push({x,y,r:6,part:'pin',age:99})
  }
 }
 
 parts={fire:[437,bottom+139+D*.59],gift:[686,bottom+139+D*.59],knob:[lane,H-68],deckH:79+D*.28,info:[169,bottom+139+D*.59],plungerTop:665+Y-.14*F};
}
function frame(){
 const top=142+S;
 box(5,top-7,890,H-top+1,24,V(top,H,'#702d10','#4e1d0a','#361407','#1f0a05'),'#251008',3);
 box(13,top,874,H-top-18,14,wood('walnut'));
 plank(10,H-38,880,29,false,5);
 box(29,top,842,H-top-28,10,'#411b0b','#341608',4);
 let p=rr(33,top+1,834,bottom-top+5,8);
 paint(p,wood('oak'));
 clip(p,()=>{
  paint(p,X(30,870,[0,'#371408b8'],[.035,'#c5681b33'],[.10,'#ffe28b22'],[.51,'#ffecb149'],[.91,'#fbcc7033'],[.99,'#4f1b07a8']));
  paint(p,V(top,bottom,[0,'#79340c70'],[.27,'#fff0a428'],[.75,'#ffa54514'],[1,'#73330b55']));
  paint(p,null,'#4518067a',11);
  for(let i=0;i<8;i++)paint(p,null,'rgba(61,18,4,'+(.025+i*.005)+')',43-i*5)
 });
 const boxY=bottom-2;
 plank(29,boxY,780,H-boxY-29,false,4);
 box(30,boxY,780,H-boxY-30,2,V(boxY,H-30,'#1d0a06bb','#f6a65118','#39120430','#3f16072a'));
 for(let x of [5,864]){
  plank(x,125+S,31,H-138-S,true,9);
  const sx=x+(x===5?24:6);
  box(sx,158+S,2.6,H-208-S,1,gold(sx,3));
  for(let y of [143+S,H-29])screw(x+15,y,7.3,x===5?.48:-.57)
 }
 plank(30,H-36,784,24,false,4);screw(50,H-23,4.5);screw(795,H-23,4.5,.41)
}
function arch(){
 const top=146+S;
 function archLine(a,b,off=0){
  const p=new Path2D();p.ellipse(450,cy,407+off,ry+22+off,0,a,b);return p
 }
 const cut=archLine(PI,2*PI);cut.lineTo(871,top-4);cut.lineTo(28,top-4);cut.closePath();
 clip(rr(35,top,830,cy-top+8,2),()=>{
  paint(cut,'#b04225');
  const teal=archLine(PI,2*PI,13);teal.lineTo(853,top+14);teal.lineTo(47,top+14);teal.closePath();
  paint(teal,V(top,cy,'#135056','#238080','#144c51'),'#e9b353',4);
  alpha(.17,()=>{c.globalCompositeOperation='multiply';paint(cut,wood('oak'))});
  paint(cut,null,'#fac773',4);
  for(let s of [-1,1])local(s<0?0:900,top,()=>{
   const x=113,y=72;
   line([59,89,59,38,73,25,155,25],'#efbb64',2);
   dot(61,29,5.5,'#ebb355');dot(x,y,43,'#e8b85f','#783715',2);dot(x,y,38,'#ac3f25','#733420',1.5);
   dot(x,y,32,'#be512c','#f4af51',1.6);
   local(x,y,()=>{paint(star(1,2,29,.5),'#732916');paint(star(0,0,28,.5),V(-25,32,'#ffe399','#e4a036'),'#f6c663',1)},-.15);
   const f='#efc673';
   for(let i=0;i<3;i++){
    local(166,65,()=>paint('M0 0 Q35 -13 36 -6 Q37 1 0 0Z',f),-.62+.27*i,1-i*.15);
    local(98,124,()=>paint('M0 0 Q40 -10 40 -3Q40 2 0 0Z',f),1.85+i*.27,1-i*.14)
   }
   paint(star(221,39,10,.48),f);paint(star(70,183,10,.47),f);
   paint(star(73,116,6,.25,4),f);paint(star(167,34,5,.3,4),f);
   screw(61,28,4.8,.58)
  },0,-s,1);
  shadow(0,7,12,'#521800d1',()=>paint(archLine(PI,TAU),null,'#5d270e',23));
  paint(archLine(PI,TAU),null,wood('rail'),18);
  paint(archLine(PI,TAU,7),null,'#edaa5f',2.5);paint(archLine(PI,TAU,1),null,'#ffb55844',5);
  paint(archLine(PI,TAU,-6),null,'#65230b',3);
  paint(archLine(PI,TAU,-25),null,'#96410433',24);
  paint(archLine(PI,TAU,-38),null,'#74290749',2);
  for(let i=0;i<=20;i++){
   const t=3.23+i*(PI-.176)/20,dx=cos(t),dy=sin(t),x=450+383*dx,y=cy+(ry-3)*dy;
   local(x,y,()=>{
    box(-8,-20,16,17,3,gold(-8,16),'#492008',1);
    for(let j=0;j<3;j++)box(-8,-18+j*4,16,1.7,.7,'#4f220d');
    el(0,0,11.5,12.2,'#c47226','#874312',2)
   },t+PI/2);
   lights.push({x,y,r:9.3,i})
  }
 });
 // Bent enamel and gilded ribbon. Text follows the arch one glyph at a time.
 local(450,260+S+.043*F,()=>{
  const rise=.00092;
  const sign=(w,h,k=0)=>{
   let p=new Path2D(),e=rise*w*w;
   p.moveTo(-w,-h+e+k);p.quadraticCurveTo(0,-h-e+k,w,-h+e+k);p.lineTo(w-25,h+rise*(w-25)**2+k);p.quadraticCurveTo(0,h-rise*(w-25)**2+k,25-w,h+rise*(w-25)**2+k);p.closePath();return p
  };
  for(let s of [-1,1])local(0,0,()=>{
   shadow(2,5,4,'#52190088',()=>paint('M216 22L287 46L266 67L273 94L204 68Z',V(22,90,'#ffac5d','#ae321c','#d85928','#8f2c18'),'#762c0c',3));
   paint('M241 52L277 59L267 67L267 72L239 64Z','#efb150');paint('M212 55L221 92L245 70Z','#672617')
  },0,s,1);
  shadow(1,8,10,'#501902bc',()=>paint(sign(237,49,6),'#723513','#82301a',11));
  paint(sign(237,50),'#a33c25','#ecae57',6);
  paint(sign(231,45),V(-45,100,'#1e5853','#23605c','#124446'),'#71240e',2.5);
  paint(sign(218,31),V(-25,80,'#fff0ba','#ffe9b5','#f0bc73'),'#ba763b',3.6);
  paint(sign(215,29),null,'#fff5d5',2.1);
  for(let l of [-1,1])for(let i=-9;i<=9;i++){
   const x=i*(l>0?21.8:24.4),y=rise*x*x+l*39.5;
   dot(x,y,5.8,'#50220e');lights.push({x:x+450,y:y+260+S+.043*F,r:4.7,i:i+11+l})
  }
  for(let s of [-1,1])for(let j=-1;j<=1;j++){
   let x=s*(218-j*6),y=rise*x*x+19*j;
   lights.push({x:450+x,y:260+S+.043*F+y,r:4.5,i:j+4})
  }
  const title='歡樂夜市彈珠台';
  for(let i=0;i<7;i++){
   const x=(i-3)*54.5;
   local(x,rise*x*x-1,()=>{
    type(title[i],0,2.7,49,'#fff8cd',900,tc,'#fff1b3',2);
    type(title[i],0,.4,49,V(-24,24,'#b33821','#922410','#7f200f'),900,tc,'#912715',1.2)
   },Math.atan(2*x*rise))
  }
 })
}
function floorPaint(){
 const teal='#1b7273',golden='#f7bb43',red='#bc4330';
 alpha(.63,()=>{
  for(let s of [-1,1])local(s>0?0:840,0,()=>{
   let a=387+S+.1*F;
   const y=651+S+.7*F;
   let p=new Path2D();p.moveTo(141,a);p.bezierCurveTo(42,a+90,177,y-106,124,y-43);p.bezierCurveTo(75,y+20,118,y+42,68,slotY-23);
   paint(p,null,s===1?teal:red,7);
   for(let i=1;i<6;i++){
    if(i===2||(i===5&&s===1))continue;
    let x=centers(i),off=i===1?32:i===3?54:i===4?32:18;
    let q=new Path2D();q.moveTo(x,slotY-24);q.bezierCurveTo(x,gateY-65,x+off,gateY-25,x+off,gateY-89);
    paint(q,null,[teal,red,teal,s===1?red:teal,golden,teal][i],7)
   }
  },0,s,1);
  for(let i=0;i<slots.length;i++)if(slots[i]>=2){
   let x=centers(i);box(x-4,gateY-45,8,82,4,'#ffdf70');paint('M'+(x-12)+' '+(gateY+27)+'h24l-12 16Z','#fff1a3')
  }
  local(426,379+S+.1*F,()=>{
   for(let i=0;i<5;i++)local(0,0,()=>paint(i%2?'M-3 -50L-9 -74L7 -69L3 -52Z':'M-2 -50L-12 -63L-6 -64L-10 -78L7 -61H1L4 -51Z',[teal,golden,red,golden,red][i]),(i-2)*.55);
   for(let s of [-1,1])local(0,0,()=>paint('M-53 7Q-62 43 0 66',null,s>0?teal:red,6),0,s,1)
  })
 });
 for(let i=0;i<12;i++){
  const x=centers(i);
  box(x-30,gateY-9,60,slotY-gateY+27,3,V(gateY-9,slotY+21,'#49160000','#4f160025','#4c160074','#2f0c06b8'));
  if(!slots[i])continue;
  for(let j=0;j<2;j++)paint('M'+(x-9)+' '+(gateY+5+j*11)+'l9 7l9 -7',null,slots[i]>=2?'#fff1ad':'#fff3b997',3.4)
 }
}
function railArt(){
 for(let j=0;j<14;j+=7){
  const a=bumpRails[j],b=bumpRails[j+1];
  const feed=bumpRails[14+j/7];
  const lead='M'+feed.x+' '+feed.y+' Q'+a.x+' '+(a.y-12)+' '+a.x+' '+a.y;
  paint(lead,null,'#713412',6);paint(lead,null,'#ffd28a',3.3);
  const p='M'+a.x+' '+a.y+' Q'+(a.x2+(a.x<420?-11:11))+' '+a.y2+' '+b.x2+' '+b.y2;
  shadow(2,9,8,'#4a1c06bc',()=>paint(p,null,'#531e08',32));
  local(0,-4,()=>{paint(p,null,'#9a4e1d',31);paint(p,null,'#ffe096',28);paint(p,null,'#b84a2a',23);paint(p,null,'#e57e4f',19);paint(p,null,'#bb4727',16)});
  for(let [x,y] of [[a.x,a.y],[a.x2,a.y2],[b.x2,b.y2]])brassBall(x,y-5,6.2);
  const x=bumpRails[j+2],q='M'+x.x+' '+x.y+' L'+x.x2+' '+x.y2;
  shadow(3,9,7,'#4a160ac9',()=>paint(q,null,'#51210c',30));
  local(0,-5,()=>{paint(q,null,'#a35c24',30);paint(q,null,'#ffda85',26);paint(q,null,'#a73922',21);paint(q,null,'#d75d36',17)});
  brassBall(x.x2,x.y2-5,7);
  for(let i=3;i<=5;i+=2){
   const w=bumpRails[j+i];
   local(w.x<420?36:804,w.y2,()=>{
    const p='M-2 -68 Q5 -36 35 -10 Q44 0 35 10 Q7 33 -2 68Z';
    shadow(2,7,8,'#311305c7',()=>paint(p,'#5a260e','#723515',5));
    local(0,-6,()=>{paint(p,'#156063','#ffc871',4);paint(p,null,'#7e431b',1.3);brassBall(18,0,7)})
   },0,w.x<420?1:-1,1)
  }

 }
 for(let a of gateRails){
  const g=a.y,h=a.y2-a.y;
  shadow(4,5,6,'#2b0a04a6',()=>box(a.x-8,g-6,16,h+7,7,'#4c1d0a','#4d1c0b',1));
  box(a.x-7,g-8,14,h+7,7,X(a.x-7,a.x+7,'#623011','#c5793a','#a45724','#723613','#4a1808'),'#542108',1);
  line([a.x-4,g+2,a.x-4,a.y2-6],'#ffd78980',1.8);brassBall(a.x,g-1,4.3)
 }
 for(let p of pins){
  const {x,y}=p;
  soft(x+3.6,y+7,12,8,.68);
  box(x-3.6,y-4,7.2,13,3,gold(x-4,8),'#774014',.75);
  shadow(.2,2,2.5,'#441609bc',()=>brassBall(x,y-3,7.6))
 }
}


// Carved toys and machined hardware. The relief is baked into transparent sprites.
function carved(p,fill){
 shadow(2,10,9,'#461603b3',()=>paint(p,'#60270b','#4b1d07',6));
 for(let j=7;j>0;j-=2)local(0,j,()=>paint(p,wood('walnut'),'#753610',5));
 paint(p,wood('oak'),'#743711',5);
 paint(p,fill,'#ffce81',2.5);
 alpha(.26,()=>{c.globalCompositeOperation='multiply';paint(p,wood('oak'))});
 paint(p,null,'#7e401a',1.6)
}
function owl(){
 const p='M-36 -11 Q-43 -27 -37 -45 Q-23 -43 -17 -37 Q0 -42 18 -37 Q33 -44 38 -45 Q42 -25 36 -11 Q40 -4 39 4 Q52 36 26 39 Q18 52 8 43 Q0 47 -9 43 Q-21 52 -27 39 Q-50 35 -39 3 Q-40 -5 -36 -11Z';
 carved(p,V(-45,41,'#b66d34','#84461f','#b06b2e'));
 el(0,16,28,25,V(-5,42,'#ffe9b7','#e4a961'),'#673514',2);
 for(let s of [-1,1])local(0,0,()=>{
  paint('M25 4Q41 6 38 29 Q34 37 27 37 Q32 20 25 4Z','#9d521f','#643012',1.5);
  line([33,16,34,24],'#edb267',2);
  el(15,41,9,5,'#e99b42','#6b320f',2);
  line([14,41,14,45],'#6a3414',1.5);line([19,41,19,45],'#6a3414',1.5);
  paint('M23 -32L34 -39L32 -26Z','#643215');
  el(15,-12,18,18,V(-31,6,'#ffeac0','#f4ca87'),'#643216',2);
  dot(15,-11,10.5,'#6a3819','#fff6cf',2);gem(14,-12,7.5,'#543924','#211408');
  el(25,1,5,2,'#d46d37')
 },0,s,1);
 paint('M-6 -2Q0 -7 6 -2L0 7Z','#f6a929','#743610',1.7);
 for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)arc((i-1+j*.5)*12,12+j*8,4.2,.3,PI-.3,'#884b22',1.7)
}
function squirrel(){
 const p='M-33 -4 Q-50 -9 -43 -19 L-32 -27 Q-35 -48 -24 -45 L-17 -38 Q-5 -52 -3 -30 Q6 -22 3 -10 L12 -4 C0 -34 27 -48 44 -35 C65 -19 48 9 36 3 Q45 22 31 35 Q23 43 -23 41 Q-39 40 -30 30 L-20 27 Q-30 18 -27 10 Q-44 9 -40 2Z';
 carved(p,V(-40,37,'#f6b862','#ca7432','#b45a20'));
 paint('M14 -3 C4 -38 47 -43 47 -21 C47 -5 29 -6 36 -18 Q25 -15 31 -3 C49 31 20 43 4 38',V(-35,32,'#ffe2a0','#e79948','#ffca74'),'#773711',2.1);
 paint('M-25 -4 Q14 -1 15 29 Q10 38 -20 34 Q-29 16 -25 -4Z','#ffe1a5','#89461b',2);
 paint('M-43 -15 Q-26 -24 -10 -12 Q-13 -2 -33 -6Z','#ffdf9f');
 paint('M-28 -28 Q-31 -47 -21 -35Z M-15 -31 Q-7 -46 -7 -29Z','#85421d');
 gem(-26,-21,4.7,'#4c301b','#211508');dot(-43,-16,3.5,ink);el(-16,-12,4.7,2.4,'#e2793b');
 paint('M-35 -11q5 3 7 -1M-27 -4q11 4 21 -4',null,'#753513',1.5);
 paint('M-6 9 C17 -12 34 23 18 34 Q11 39 -26 37 Q-31 32 -13 30 L-6 30 Q-17 19 -6 9',V(3,38,'#ed9c45','#d6803d'),'#693016',2);
 el(-32,5,9,11,'#a74e1e','#753111',1.6,-.25);
 el(-33,0,11,5,'#613516','#9c601d',1,-.2);
 paint('M-10 0 Q-18 6 -28 5 C-36 7 -30 14 -22 14 Q-6 13 -3 7','#e8984d','#693015',2)
}
function rabbit(){
 const p='M-48 1 Q-45 -11 -30 -14 Q-18 -46 -1 -47 Q7 -47 2 -33 Q20 -47 19 -33 Q15 -21 -8 -12 L-3 -5 Q17 -12 30 -2 C39 -15 54 1 45 10 Q41 12 39 11 Q44 19 52 28 C57 39 43 43 37 34 L26 26 Q15 30 4 25 L-16 21 Q-37 33 -45 26 Q-49 22 -39 15 Q-50 11 -48 1Z';
 carved(p,V(-39,38,'#ffefca','#ffe5b0','#ecc282'));
 paint('M-24 -14 Q-9 -43 -3 -40 Q3 -36 -19 -13Z M-10 -15Q13 -37 15 -34 Q16 -22 -10 -15Z','#ed9c78','#b76c38',1.2);
 gem(-31,-2,3.9,'#523325','#271509');el(-24,6,4,2.2,'#dc8d62');dot(-47,4,2.7,ink);
 paint('M-46 8 Q-43 10 -40 6 M-39 15 Q-30 16 -25 12 M-12 8 Q-11 17 -29 22 M29 26Q22 16 14 17 Q13 7 22 4 M32 -2Q39 1 37 10',null,'#8d4a1e',1.9);
 paint('M-16 11Q-7 0 -8 -6',null,'#b27445',1.4)
}
function cog(small=false){
 const radius=small?32:47,n=small?15:21,h=small?4.6:6,holes=small?6:5,ring=new Path2D();
 for(let j=0;j<n;j++)for(let [f,r] of [[0,radius-h],[.18,radius],[.55,radius],[.73,radius-h]]){
  const a=(j+f)*TAU/n;ring.lineTo(cos(a)*r,sin(a)*r)
 }
 ring.closePath();
 for(let i=0;i<holes;i++){
  const a=TAU*i/holes,b=a+.16,z=a+TAU/holes-.16;
  ring.moveTo((radius*.28)*cos(z-.15),(radius*.28)*sin(z-.15));ring.arc(0,0,radius*.69,z,b,true);ring.arc(0,0,radius*.28,b+.15,z-.15);ring.closePath()
 }
 local(0,6,()=>paint(ring,'#5d270a','#422107',2));
 local(0,3,()=>paint(ring,'#b06a21','#57330d',2));
 paint(ring,small?V(-32,32,'#fff3b6','#ffd582','#a26220'):V(-47,47,'#f6c579','#cb8741','#ebbe72','#a1682a'),'#603410',2.3);
 alpha(.27,()=>{c.globalCompositeOperation='multiply';paint(ring,wood('oak'))});
 paint(ring,null,'#ffe6a5',1.1);
 arc(0,0,radius*.79,0,TAU,'#83491b95',1.1);arc(0,0,radius*.76,.08,3.2,'#fff3ca96',1.2);
 dot(0,0,radius*.29,rim(-10,20),'#663b16',1.6);screw(0,0,radius*.17,.7)
}
function bell(){
 el(0,27,36,12,'#673813','#512505',2);el(0,23,36,13,rim(9,27),'#562e0b',1);
 el(0,19,32,12,'#45230e');brassBall(0,28,9);
 const p='M-35 18 C-19 6 -32 -22 -6 -26 L6 -26 C31 -22 20 6 35 18 Q0 35 -35 18Z';
 paint(p,X(-34,34,'#733311','#b77213','#ffe585','#ffedb0','#b36214','#7d3a0a','#a66422','#f2b741','#66300c'),'#663109',1.7);
 clip(p,()=>{paint(p,V(-26,26,'#74340bd9','#ffe9b08a','#c0802500','#481d055e','#ffbd4666'));
  el(-10,-10,5,11,'#fff9cb9c',null,0,.46);dot(-6,-16,3,'#fff9d3');
  paint('M-36 13Q0 27 36 13',null,'#633111',2);paint('M-36 15Q0 29 36 15',null,'#ffe790',2.6)});
 box(-8,-32,16,9,3,gold(-8,16),'#542307',1.2);dot(0,-39,7,null,'#662905',6);dot(0,-39,7,null,rim(-48,16),4);
 glint(-11,-14,5,.7)
}
function bumper(){
 dot(0,7,41,'#742809','#6f3309',2);
 dot(0,5,41,V(-30,46,'#dd7a17','#d45511','#ffa51c','#fff381'));
 dot(0,0,40,V(-40,40,'#fffbd1','#ffc74c','#fff181'),'#ffd67c',1);
 dot(0,-2,36,V(-38,32,'#ff8654','#e34124','#aa1e13'),'#b24318',1.4);
 dot(0,-4,29,V(-35,25,'#ffffdd','#ffe6a2','#ffd570'),'#982819',1.7);
 dot(0,-5,26,V(-27,22,'#fffef5','#ffeba6'));
 paint(star(0,-4,22,.55),'#ec9e25','#9b4a11',3.4);
 paint(star(0,-5,21.5,.55),V(-24,14,'#ffec71','#ffb728'),'#ffc947',1.4);
 dot(-6,-6,1.9,ink);dot(6,-6,1.9,ink);arc(0,-4,3.6,.35,2.79,ink,1.6);
 arc(0,-2,33,3.59,5.57,'#ffdb9cbd',2);el(-14,-26,8,2,'#fffbe6aa',null,0,-.39);
}
function sprite(key,w,h,fn){
 const a=surface(w*px,h*px);
 withCtx(a.getContext('2d',{willReadFrequently:true}),()=>{c.scale(a.width/w,a.height/h);c.translate(w*.5,h*.5);c.lineCap='round';c.lineJoin='round';fn()});
 cache[key]={a,w,h}
}
function stamp(key,x=0,y=0){let {a,w,h}=cache[key];c.drawImage(a,x-w*.5,y-h*.5,w,h)}
function buildSprites(){
 cache={};
 sprite('halo',144,144,()=>glow(0,0,72));
 for(let [name,fn] of Object.entries({owl,squirrel,rabbit,bell,cog,wheel:()=>cog(true),star:bumper}))sprite(name,146,158,()=>{if(name==='bell'||name==='cog'||name==='wheel')shadow(1,4,5,'#401504a8',fn);else fn()});
 for(let alt of [0,1])for(let i=0;i<3;i++)sprite('toy'+i+alt,159,125,()=>drawToy(i,alt));
 sprite('light',108,108,()=>{
  glow(0,0,54,.54);glow(0,0,27,.89);
  dot(0,0,10.6,R(-1,-2,13,'#fffff4','#fffbd0','#ffce62','#e09942'),'#fff3b6',.9);
  el(-3,-5,4,2.4,'#fff',null,0,-.32);el(6,1,1.3,3.6,'#fff9eb');
  line([-4,6,-2,1,0,5,2,1,4,6],'#ffffeb',1.8)
 });
 sprite('bolt',64,64,()=>{glow(0,0,32,.72);glow(0,0,13,.96);dot(0,0,4.8,'#fffbc4');dot(0,0,3.1,'#ffffef')});
 sprite('steel',58,58,()=>ballAt(0,-1,BR,.2));
 for(let i=0;i<12;i++)sprite('tile'+i,64,62,()=>slotTile(i));
}


function slotTile(i){
 const v=slots[i];
 const col=v===5?['#ffec9b','#ff9247','#ef421b']:v===2?['#fffbd5','#ffda60','#efa13b']:v===1?['#c1ffea','#68d8ba','#339d89']:['#9a7859','#dfc29a','#987655'];
 box(-30,-26,60,54,9,'#351708','#f1b46f66',1.7);
 if(v)shadow(0,0,10,v===1?'#4adde7b5':'#ffb11dce',()=>box(-26,-22,52,46,7,col[1]));
 box(-27,-23,54,47,7,V(-24,25,...col),v===5?'#ff9b45':v===1?'#91fbdc':v?'#ffda74':'#86654a',1.5);
 box(-24,-21,48,42,6,R(0,-4,33,v?'#fffce281':'#ffedcc2d','#ffcf8200'),v?'#fff4b99e':'#66483783',1);
 num(v+'×',0,2,v?31:28,v===5?'#6c1909':v===1?'#063c36':v?'#5d3104':'#51341e',49)
}
function slotPanel(){
 plank(34,slotY+13,771,60,false,2);
 box(36,slotY+15,767,56,1,V(slotY+15,slotY+72,'#ffac5350','#a7471a37','#310f0577'));
 for(let i=0;i<12;i++)stamp('tile'+i,centers(i),slotY+42);
}
function laneArt(){
 const top=cy-1;
 const p=rr(807,top,58,H-top-20,10);
 paint(p,X(807,866,'#351200d4','#7338137a','#eea24b3b','#7742207f','#241007c7'));
 box(806,parts.plungerTop-58,58,H-parts.plungerTop+44,4,V(parts.plungerTop-58,parts.plungerTop+38,'#27080000','#371507aa','#261005ef'));
 shadow(-3,3,7,'#421701aa',()=>box(799,top-13,11,H-top-23,6,gold(799,11),'#501f08',2));
 box(861,top-9,6,H-top-23,4,gold(861,6),'#4a1e07',1);
 for(let y of [top+1,top+137,H-150])screw(804,y,4);
 for(let j=0;j<3;j++){let y=top+25+j*23;line([823,y+10,836,y,849,y+10],'#923c15',5);line([823,y+9,836,y-1,849,y+9],'#ffe498',3)}
 box(812,H-151,49,28,5,gold(812,49),'#401805',2);box(812,H-144,49,5,2,'#673109');
 box(810,H-38,53,26,3,wood('rail'),'#341906',2);
}
function paintSpring(pull){

 let y=parts.plungerTop+pull,base=H-152,kx=lane,ky=parts.knob[1]+pull*.56;
 box(kx-9,y,18,ky-y,4,gold(kx-9,18),'#402306',1.6);
 const n=15+round(F/28),len=(base-y-19)/n;
 for(let i=0;i<n;i++){
  const a=y+18+i*len;
  const p='M'+(kx-18)+' '+(a+len*.46)+' Q'+(kx-18)+' '+(a-2)+' '+kx+' '+a+' T'+(kx+18)+' '+(a-len*.45);
  paint(p,null,'#1a0e09',9);paint(p,null,X(kx-19,kx+19,'#46220b','#eac58b','#ffefbc','#a36e3b','#85552a','#f3bf77','#3c220e'),5.8);
  local(0,-1.5,()=>paint(p,null,'#ffffd675',1.5))
 }
 box(kx-22,y+1,44,21,5,gold(kx-22,44),'#4c2009',2);box(kx-24,y-3,48,10,4,V(y-3,y+8,'#ffedb9','#bb7722','#6b3409'),'#49200a',1);
 box(kx-18,y+11,36,5,2,'#70371165');

 box(kx-14,ky-34,28,18,3,gold(kx-14,28),'#381407',2);

 shadow(1,5,5,'#100300',()=>dot(kx,ky,27,wood('walnut'),'#2d1107',2));
 dot(kx,ky,27,R(kx-8,ky-11,42,'#ffda9699','#ad3d0a6b','#451002ca','#d78045ba'),'#ea9c59a6',1.4);
 el(kx-7,ky-11,7,4,'#ffe6b672',null,0,-.6);
}
function plunger(t){
 const pull=charge*55-releaseKick*10;
 const cy0=(parts.plungerTop+H)/2;
 if(abs(pull)<.01)stamp('spring',lane,cy0);
 else paintSpring(pull);
 if(charge)glow(lane,parts.plungerTop+pull,50,.6*charge);
 glow(lane,parts.knob[1]+pull*.56,39,.12+charge*.29+.075*sin(t*3));
 if(roundData.bank>0&&!flight()){
  const feed=balls.length?clamp((balls[0].rest-.20)/.365):1;
  if(feed>0)alpha(clamp(feed*3),()=>stamp('steel',lane,parts.plungerTop+pull-18-61*(1-feed)**2))
 }
}
function displayRect(x,y,w,h){
 shadow(0,2,4,'#321100cd',()=>box(x-3,y-3,w+6,h+6,12,'#321005'));
 box(x,y,w,h,11,rim(y,h),'#45200b',1.5);box(x+5,y+5,w-10,h-10,7,V(y,y+h,'#090e0e','#212420','#181b18'),'#46290e',2);
 box(x+8,y+8,w-16,h*.40,6,V(y+6,y+h*.5,'#ffffff0b','#ffffff04'))
}
function ticketIcon(x,y,z=1,ang=-.14){
 local(x,y,()=>{
  const p='M-21 -13H21V-5Q12 0 21 5V13H-21V5Q-12 0 -21 -5Z';
  shadow(1,3,3,'#1a0805ba',()=>paint(p,V(-13,14,'#fff0af','#ffbd59','#ec8033'),'#793109',1.6));
  paint(p,null,'#fff2bc',1.2);
  for(let j=-9;j<=9;j+=6)line([8,j,8,j+3],'#b65725',1.5);
  paint(star(-4,0,9,.55),'#b2351f','#fff4bf',.9)
 },ang,z)
}
function deck(){
 const y=bottom+10,h=parts.deckH-17,mid=y+h/2;
 for(let [x,w,txt] of [[47,228,'彈珠'],[287,250,'積分'],[549,241,'票券']]){
  displayRect(x,y,w,h);
  type(txt,x+81,mid,27,'#ffe4ab',850,tc,null,0,61);
  line([x+121,y+13,x+121,y+h-13],'#edbb7055',1.5)
 }
 ballAt(78,mid,17,.65);
 local(318,mid,()=>token(0,0,18,0),0,1,1.18);
 ticketIcon(581,mid,.87);
 const by=parts.info[1],rh=min(108,84+D*.15);
 displayRect(49,by-rh/2,239,rh);
 local(251,by,()=>{
  dot(0,1,23,'#57270b');dot(0,0,22,rim(-22,44),'#402308',1.3);
  dot(0,0,18,V(-16,16,'#2b8b80','#0a4643'),'#633414',1.6);
  num('?',0,1.6,27,'#fff3ba')
 });
 for(let x of [48,788])screw(x,H-53,4.3,x===48?.8:-.65)
}
function drawDisplays(t){
 const key=[roundData.bank,roundData.last,wallet,!!flight(),roundData.hits.join('.')].join('/');
 if(cache.display?.key!==key){
  sprite('display',762,210+D,()=>local(-420,-(bottom+105+D/2),drawReadouts));
  cache.display.key=key
 }
 const y=bottom+10+(parts.deckH-17)/2,by=parts.info[1];
 glow(220,y,50,.10+coinPulse*.46);
 if(winWave){glow(474,y,50,.29*winWave);glow(731,y,51,.3*winWave)}
 stamp('display',420,bottom+105+D/2);
 if(flight()){
  for(let i=0;i<3;i++){
   let k=.5+.5*sin(8*t-i*1.5);
   glow(114+29*i,by+18,18,k*.84);
   dot(114+29*i,by+18,5.4,k>.5?'#fff6bf':'#a87533')
  }
 }else if(roundData.last>=0){
  const x=centers(roundData.last),r=slots[roundData.last];
  alpha(.63+.23*sin(3.2*t),()=>{
   box(x-27.5,slotY+18,55,48,7,null,r===0?'#ffe8b0':'#fffad3',2.8);
   paint('M'+(x-8)+' '+(slotY+6)+'h16l-8 9Z','#fff7be','#924310',1.4)
  })
 }
}
function drawReadouts(){
 const y=bottom+10+(parts.deckH-17)/2,by=parts.info[1],sz=min(44,38+D*.05);
 const t=totals();
 for(let [n,x,w,col] of [[roundData.bank,221,89,'#ffe48a'],[t.points,473,107,'#ffdfa0'],[wallet,730,98,'#ffe18c']]){
  shadow(0,0,7,'#fdb03398',()=>num(n,x,y+2,sz,col,w))
 }
 if(flight())type('落點',143,by-13,26,'#ffe2a3');
 else if(roundData.last<0)type('倍率表',141,by,35,'#ffe7a7',900,tc,null,0,139);
 else{
  const m=slots[roundData.last];
  const color=m===5?'#ffac5f':m===1?'#93f7d9':'#ffe19c';
  shadow(0,0,8,'#e8943377',()=>num(m+'×',101,by+2,39,color,67));
  type('回'+m+'顆',183,by,25,'#ffefc4',850,tc,null,0,80)
 }
}
function giftIcon(x,y,size){
 local(x,y,()=>{
  const f='#fff6cd';
  box(-18,1,36,20,2,f);box(-21,-7,42,8,2,f);
  paint('M0 -7 C-22 -9 -13 -28 -5 -17 L0 -7C22 -9 13 -28 5 -17Z',null,f,4);
  box(-2.6,-7,5.2,28,0,'#19736b');box(-19,1,38,2,0,'#19736b')
 },0,size)
}
function makeButton(id){
 const rest=id==='busy',isFire=id==='fire'||rest,w=isFire?235:194,h=min(113,94+.15*D);
 sprite('btn'+id,w+44,h+52,()=>{
  const a=-w/2,b=-h/2,r=h/2;
  shadow(1,6,7,'#220b04da',()=>box(a-5,b-2,w+10,h+12,r+4,'#2b1007','#210e07',2));
  box(a-4,b-4,w+8,h+9,r+4,rim(b-4,h+8),'#69330f',1.8);
  box(a+1,b+1,w-2,h-2,r-1,'#351807','#fff0b889',1);
  box(a+5,b+5,w-10,h-10,r-5,isFire?'#881908':'#043636');
  const p=rr(a+6,b+4,w-12,h-17,r-9);
  if(rest){
   paint(p,V(b+4,-b-12,'#a96b46','#884630','#642f20'),'#d9975c',2.2);
   type('落球中',0,-4,35,'#ffe5af',900);
  }else{
   paint(p,isFire?V(b+4,-b-12,'#ffad49','#ff6822','#ee3515','#cb220d','#ad1709'):V(b+4,-b-12,'#65c4ac','#218f83','#13716d','#075353'),'#240e08',2);
   paint(p,null,isFire?'#ffbc4d':'#7fd5bc',2.8);
   const ins=rr(a+12,b+10,w-24,h-30,r-14);
   paint(ins,isFire?R(0,-18,99,'#ffa23f60','#e627061c','#fb27041a'):'#048d910f',isFire?'#ffdb877a':'#baffda49',2);
   clip(p,()=>{el(0,b+11,w*.42,h*.145,V(b+3,b+25,'#fff7d475','#ffffef00'))});
   shadow(0,3,2,isFire?'#941502':'#063932',()=>{
    if(isFire){
     type('發射',0,-4,45,'#fff9d8',900,tc,'#fff5c2',.95);
     for(let s of [-1,1])local(70*s,-4,()=>{for(let j of [0,12])line([-11,j,0,j-10,11,j],'#ffeca0',4.5)})
    }else{
     giftIcon(-45,-3,.91);type('獎品',25,-4,35,'#fff5d4',900,tc,'#fff5d4',.5)
    }
   })
  }
 })
}
function drawControl(id,t){
 const [x,y]=parts[id],down=pressed===id||((id==='fire')&&holding)||keyFlash[id]>t;
 if(id==='fire'&&(balls.length||finishDelay||finished)){stamp('btnbusy',x,y);return}
 if(id==='fire'||id==='gift'&&canBuy()){
  const fire=id==='fire';
  local(x,y,()=>glow(0,0,100,.40+.15*sin(t*3.1)+.28*charge,fire?'255,109,14':'87,244,173'),0,1.62,.81);
  if(!fire)glint(x+69,y-29,12,.65+.34*sin(t*4))
 }
 local(x,y+(down?5:0),()=>stamp('btn'+id),0,down?.97:1,down?.95:1);
 if(id==='fire'&&!down)alpha(.115+.08*sin(t*3.1),()=>{c.globalCompositeOperation='lighter';box(x-110,y-43,220,77,38,'#ff801d')})
}
function bake(){
 buildSprites();
 sprite('spring',76,H-parts.plungerTop+28,()=>local(-lane,-(parts.plungerTop+H)/2,()=>paintSpring(0)));
 for(let id of ['gift','fire','busy'])makeButton(id);
 table=surface(900*px,H*px);
 withCtx(table.getContext('2d',{willReadFrequently:true}),()=>{
  c.scale(table.width/900,table.height/H);c.lineJoin='round';c.lineCap='round';
  frame();floorPaint();clip(rr(36,cy-134,768,slotY-cy+174,1),railArt);slotPanel();laneArt();arch();shelf();deck();
  // Resolve the cached wood and hardware once before using this layer in every frame.
  c.getImageData(0,0,1,1)
 })
}


// All audio is synthesized on the first user gesture. No samples or remote resources.
let ac=null,mixBus,noiseBuffer,muted=false,nextPin=0,nextThunk=0,lastPayout=-1,melody=0;
const scaleNotes=[523.25,659.25,783.99,880,1046.50,1318.51,1567.98];
function audioOn(){
 try{
  if(!ac){
   let Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   ac=new Context();mixBus=ac.createGain();mixBus.gain.value=muted?0:.38;
   const comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.22;mixBus.connect(comp).connect(ac.destination);
   noiseBuffer=ac.createBuffer(1,ac.sampleRate*.52,ac.sampleRate);const d=noiseBuffer.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=rand(-1,1)
  }
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
 }catch{}
}
function tone(f,len,vol=.08,delay=0,to=f,kind='sine'){
 if(!ac||!mixBus||muted)return;
 const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+delay;
 o.type=kind;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(max(24,to),a+len*.78);
 g.gain.setValueAtTime(.00001,a);g.gain.exponentialRampToValueAtTime(vol,a+min(len*.18,.005));g.gain.exponentialRampToValueAtTime(.00001,a+len);
 o.connect(g).connect(mixBus);o.start(a);o.stop(a+len+.02)
}
function noise(f,len,vol,delay=0,q=1){
 if(!ac||muted||!noiseBuffer)return;
 let o=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),a=ac.currentTime+delay;
 o.buffer=noiseBuffer;b.type='bandpass';b.frequency.value=f;b.Q.value=q;
 g.gain.setValueAtTime(vol,a);g.gain.exponentialRampToValueAtTime(.0002,a+len);o.connect(b).connect(g).connect(mixBus);o.start(a);o.stop(a+len)
}
function clink(f=1300,vol=.06,d=0){
 tone(f,.15,vol,d);tone(f*1.67,.12,vol*.37,d);tone(f*2.75,.05,vol*.22,d);noise(f*2,.035,vol*.7,d)
}
function thud(q=1){
 tone(197,.135,.14*q,0,92,'triangle');tone(360,.06,.048*q,0,225);noise(810,.065,.18*q)
}
function roll(n=4,delay=0){
 noise(490,.31,.082,delay);for(let i=0;i<n;i++)clink(rand(920,1620),.046,delay+i*.046+rand(0,.017))
}
function music(f,d=0,v=.11){tone(f,.48,v,d);tone(f*2,.17,v*.29,d);tone(f*3.97,.12,v*.14,d)}
function chime(){
 for(let [k,v,l] of [[1,.11,1.3],[2.06,.058,1],[2.67,.027,.7],[3.81,.018,.48]])tone(935*k,l,v);
 clink(1850,.038,.12)
}
function jackpot(n){
 const start=gameTime-lastPayout<.12?.09:0;lastPayout=gameTime;
 const count=n===5?8:n===2?5:3;
 for(let i=0;i<count;i++){let d=start+i*.065;clink(rand(820,1260)+i*67,.042,d);tone(288,.047,.05,d,150)}
 music(n===5?784:659,start,.08);if(n>=2)music(n===5?1046:784,start+.09,.08);
 if(n===5)music(1318,start+.22,.07)
}
function tension(n){noise(1840,.04,.08);tone(210+n*21,.082,.054,0,310+21*n,'triangle');tone(635+37*n,.13,.021)}
function toggleSound(){
 muted=!muted;
 if(ac&&mixBus)mixBus.gain.setTargetAtTime(muted?0:.38,ac.currentTime,.015);
 $('mute').setAttribute('aria-pressed',muted);$('mute').setAttribute('aria-label',muted?'開啟音效':'靜音');
 if(!muted)music(784)
}
// Every ball costs exactly one marble. Only the physical slot determines the return.
let gameTime=0,charge=0,releaseKick=0,coinPulse=0,winWave=0,marqueeRun=0;
let balls=[],particles=[],payouts=[],slotGlow=slots.map(()=>0);
let holding=null,pressed=null,keyFlash={},gearAngle=0,gearSpeed=0,toyAge=[99,99,99];
let drawer=0,drawerOpen=false,infoOpen=false,prizeFlash=[0,0,0],noteAge=0;
let finished=false,finishDelay=0,missing=0;
const costs=[3,6,10],prizeNames=['熊貓','招財貓','小飛機'],toyNames=['柴犬','小恐龍','賽車'];
let owned=[false,false,false],showAlt=[false,false,false],wallet=0;
const stateKey='wan.pinball.return30.v1';
function fresh(){return {bank:START,hits:slots.map(()=>0),last:-1}}
let roundData=fresh();
function totals(){
 const t={played:0,returned:0,points:0,won:0,counts:[0,0,0,0]};
 roundData.hits.forEach((n,i)=>{
  const m=slots[i],a=reward(m);
  t.played+=n;t.returned+=a.back*n;t.points+=a.points*n;t.won+=a.tickets*n;
  t.counts[values.indexOf(m)]+=n
 });
 return t
}
const flight=()=>balls.find(b=>b.mode!=='rest');
const ready=()=>roundData.bank>0&&!balls.length&&!drawerOpen&&!infoOpen&&!finished&&!finishDelay;
function save(){
 try{
  const b=flight();
  const flying=b?{height:H,ball:{...b,trail:[]}}:null;
  KPBStorage('night-market-pinball-v2').set(stateKey,JSON.stringify({wallet,owned,showAlt,roundData,flying}))
 }catch{}
}
function load(){
 try{
  const data=JSON.parse(KPBStorage('night-market-pinball-v2').get(stateKey)||'null');
  const pair=data?[data.owned,data.showAlt]:JSON.parse(KPBStorage('night-market-pinball-v2').get('wan.pinball.prizes.v1')||'null');
  if(pair?.[0]?.length===3&&pair?.[1]?.length===3){
   owned=owned.map((_,i)=>!!pair[0][i]);showAlt=showAlt.map((_,i)=>owned[i]&&!!pair[1][i])
  }
  if(!data)return;
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  if(valid(data.wallet))wallet=data.wallet;
  const q=data.roundData;
  if(!q||!valid(q.bank)||!Array.isArray(q.hits)||q.hits.length!==12||!q.hits.every(valid))return;
  if(!Number.isInteger(q.last)||q.last< -1||q.last>11)return;
  const delta=q.hits.reduce((a,n,i)=>a+n*(slots[i]-1),START);
  if(q.bank!==delta-Number(!!data.flying))return;
  if(data.flying){
   const {height,ball:b}=data.flying;
   if(!valid(height)||height<1120||height>1820||!['rail','arch','free'].includes(b.mode))return;
   if(!['x','y','vx','vy','angle','end','power','life','stall','mark','speed','nudges'].every(k=>Number.isFinite(b[k])))return;
   if(b.x<0||b.x>900||b.y<0||b.y>height||b.speed<1||b.end<=0)return;
   H=height;layout();balls=[{...b,trail:[]}]
  }
  roundData=q;finished=q.bank===0&&!balls.length
 }catch{}
}
function say(s){$('live').textContent=s}
function canBuy(){return costs.some((v,i)=>!owned[i]&&wallet>=v)}
function readout(){
 const t=totals();
 $('status').textContent='剩餘 '+roundData.bank+' 顆彈珠，本局 '+t.points+' 分，可用票券 '+wallet+' 張。'+(roundData.last<0?'':'上次落點 '+slots[roundData.last]+' 倍。')
}
function bits(x,y,n=6,kind='spark',speed=120){
 const colors=['#ffd764','#fc5538','#69cbb9','#ff9f4e','#fff3be','#dc4360'];
 for(let i=0;i<n;i++){
  let a=rand(0,TAU),v=rand(speed*.5,speed),conf=kind==='confetti',note=kind==='note';
  let life=conf?rand(.85,1.65):note?.95:rand(.18,.43);
  particles.push({x,y,kind,age:0,life,vx:cos(a)*v,vy:sin(a)*v-(conf?166:note?120:40),g:conf?540:note?4:215,rot:a,size:rand(4,9),col:colors[i%6]})
 }
 if(particles.length>460)particles.splice(0,particles.length-460)
}
function activate(o,tap=false,dir=1){
 if(!tap&&o.age<.22)return;
 o.age=0;
 switch(o.part){
  case 'cog':case 'wheel':
   gearSpeed=clamp(gearSpeed+dir*7*(o.part==='wheel'?-1:1),-13,13);
   for(let i=0;i<5;i++){tone(290-i*18,.045,.07,i*.068,155,'triangle');noise(780,.036,.08,i*.068)}break;
  case 'star':
   music(scaleNotes[melody++%scaleNotes.length]);bits(o.x,o.y,12,'spark',195);break;
  case 'bell':chime();bits(o.x,o.y-4,4,'note',84);break;
  case 'squirrel':case 'rabbit':case 'owl':{
   const f=o.part==='owl'?458:o.part==='rabbit'?800:623;
   tone(f,.18,.096,0,1.65*f);tone(f*1.46,.21,.083,.09,.93*f);
   bits(o.x,o.y-21,5);break
  }
 }
}
function touchToy(i){
 if(owned[i]){showAlt[i]=!showAlt[i];save();buttonMode()}
 toyAge[i]=0;let [x,y]=toyPos(i);bits(x,y,11,'spark',135);
 music(scaleNotes[i]);music(scaleNotes[i+2],.09)
}
function selectPrize(i){
 if(!drawerOpen||i<0||i>2)return;
 if(owned[i]){touchToy(i);setDrawer(false);return}
 if(wallet<costs[i]){prizeFlash[i]=1;noteAge=1;missing=costs[i]-wallet;music(523,0,.06);music(659,.08,.06);return}
 wallet-=costs[i];owned[i]=showAlt[i]=true;
 save();toyAge[i]=0;coinPulse=1;
 let [x,y]=toyPos(i);bits(x,y+15,65,'confetti',255);bits(450,cy+100,68,'confetti',305);
 [523,659,784,1046,1318].forEach((f,j)=>music(f,j*.085));setDrawer(false);
 say('換到了'+prizeNames[i]+'！還有 '+wallet+' 張票券。')
}
function launch(power){
 if(!ready())return false;
 const p=clamp(power+rand(-.075,.075));
 const end=1.12+p*1.29+rand(-.22,.22),startY=parts.plungerTop-18;
 const b={power:p,x:lane,y:startY,vx:0,vy:0,startY,mode:'rail',progress:0,angle:0,end,life:0,stall:0,mark:startY,nudges:0,trail:[],speed:1030+470*p};
 roundData.bank--;balls.push(b);releaseKick=.88;marqueeRun=.95;coinPulse=.48;
 save();buttonMode();refreshBowl();
 thud();tone(140,.24,.15,0,690,'triangle');tone(520,.33,.058,0,149);noise(910,.27,.14);
 roll(3);tone(460,.22,.062,0,960);
 say('已發射 1 顆，剩下 '+roundData.bank+' 顆。');return true
}
function score(b){
 if(b.mode!=='free'||b!==balls[0])return;
 const i=clamp(floor((b.x-left)/64),0,slots.length-1),m=slots[i],a=reward(m);
 b.mode='rest';b.y=slotY-1;b.x=centers(i);b.rest=0;
 roundData.hits[i]++;roundData.last=i;roundData.bank+=a.back;wallet+=a.tickets;
 slotGlow[i]=1;coinPulse=m?1:.25;
 payouts.push({x:b.x,y:b.y-27,age:0,m,...a});
 if(m){
  winWave=m===5?1:.43;jackpot(m);
  bits(b.x,b.y-8,m===5?22:10,'spark',152);
  if(m===5){
   marqueeRun=1.7;
   activate(fixtures.find(o=>o.part==='bell'),true);
   bits(b.x,b.y-34,42,'confetti',250)
  }
 }else{thud(.55);bits(b.x,b.y-8,4,'spark',57)}
 // Zero while the last marble is travelling is still a live round.
 if(!roundData.bank)finishDelay=1.05;
 save();buttonMode();refreshBowl();
 say('落入 '+m+' 倍，回 '+a.back+' 顆，得 '+a.points+' 分、'+a.tickets+' 張票。剩下 '+roundData.bank+' 顆。')
}
function finish(){
 finishDelay=0;finished=true;cancelHold();infoOpen=false;payouts=[];
 const t=totals();buttonMode();bits(450,drawerY()-150,56,'confetti',250);
 [523,659,784,1046].forEach((f,i)=>music(f,.105*i));
 say('這桶打完囉！共發射 '+t.played+' 顆，累積 '+t.points+' 分，獲得 '+t.won+' 張票券。')
}
function again(){
 if(!finished||drawerOpen)return;
 roundData=fresh();finished=false;finishDelay=0;balls=[];payouts=[];slotGlow.fill(0);
 particles=[];coinPulse=1;winWave=.6;marqueeRun=1;cancelHold();
 save();buttonMode();refreshBowl();roll(7);
 say('新的一桶，共 '+START+' 顆。票券和玩具都保留了。')
}

// Fixed 60 Hz clock, eight collision steps per tick (480 Hz). The guided launch
// occupies its own channel until the ball leaves the upper return arch.
const tick=1/60,sub=tick/8;
function guide(b,dt){
 if(b.mode==='rail'){
  b.y-=b.speed*dt;
  if(b.y<=cy){b.mode='arch';b.y=cy;b.angle=0}
 }else{
  const q=b.angle,dx=387*sin(q),dy=ry*cos(q);
  b.angle+=b.speed*(1-.54*b.angle/b.end)*dt/hypot(dx,dy);
  b.x=450+387*cos(b.angle);b.y=cy-ry*sin(b.angle);
  if(b.angle>=b.end){
   b.mode='free';b.vx=-(93+210*b.power)*sin(b.end)+rand(-55,55);b.vy=-100*cos(b.end)+106;
   b.mark=b.y;b.life=0;clink(1230,.038)
  }
 }
}
function reflect(b,nx,ny,depth,bounce,target,mat){
 b.x+=nx*(depth+.012);b.y+=ny*(depth+.012);
 const vn=b.vx*nx+b.vy*ny;
 if(vn>=0)return;
 const hit=-vn;
 let impulse=hit*(1+bounce);
 if(mat==='star'&&target.age>.23)impulse=min(impulse+134,hit+430);
 b.vx+=impulse*nx;b.vy+=impulse*ny;
 if(mat!=='wall'&&mat!=='gate'){
  let n=(b.vy*nx-b.vx*ny)*.036+rand(-1,1)*min(16,hit*.075);
  b.vx+=n*ny;b.vy-=n*nx;
  if(hit<24&&ny<-.76)b.vx+=(nx>0?1:-1)*3.3
 }
 if(hit<39)return;
 if(mat==='pin'){
  if(target.age>.062){
   target.age=0;
   if(gameTime>nextPin){clink(965+(target.x%363)+min(435,hit),clamp(hit/390,.26,1)*.061);nextPin=gameTime+.033}
   if(hit>134)bits(target.x,target.y-3,3,'spark',77)
  }
 }else if(target&&target.part){
  activate(target,false,nx>=0?1:-1)
 }else if(gameTime>nextThunk&&hit>73){thud(min(.8,hit/445));nextThunk=gameTime+.067}
}
function bump(b,o){
 const limit=BR+o.r,dx=b.x-o.x,dy=b.y-o.y;
 if(abs(dx)>limit||abs(dy)>limit)return;
 const d2=dx*dx+dy*dy;if(d2>=limit*limit)return;
 const l=sqrt(d2)||.001;
 reflect(b,dx/l,dy/l,limit-l,o.part==='pin'?.46:o.part==='star'?.78:.51,o,o.part)
}
function collideRail(b,a){
 const r=BR+a.r;
 if(b.y<min(a.y,a.y2)-r||b.y>max(a.y,a.y2)+r||b.x<min(a.x,a.x2)-r||b.x>max(a.x,a.x2)+r)return;
 const ux=a.x2-a.x,uy=a.y2-a.y,q=clamp(((b.x-a.x)*ux+(b.y-a.y)*uy)/(ux*ux+uy*uy));
 const dx=b.x-(a.x+ux*q),dy=b.y-(a.y+uy*q),d2=dx*dx+dy*dy;
 if(d2>=r*r)return;
 const d=sqrt(d2)||.001;
 reflect(b,dx/d,dy/d,r-d,a.material==='gate'?.32:.49,null,a.material)
}
function collidePair(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(abs(dx)>32||abs(dy)>32)return;
 let d=hypot(dx,dy);if(d>=2*BR)return;
 const x=d?dx/d:1,y=d?dy/d:0,move=(2*BR-d)*.5;
 b.x+=x*move;b.y+=y*move;a.x-=x*move;a.y-=y*move;
 const v=(a.vx-b.vx)*x+(a.vy-b.vy)*y;
 if(v>0){
  const p=.84*v;
  b.vx+=p*x;b.vy+=p*y;a.vx-=p*x;a.vy-=p*y;
  if(v>88&&nextPin<gameTime){clink(1650,.064);nextPin=gameTime+.035}
 }
}
function nudge(b){
 b.stall=0;b.nudges++;
 let dir=b.x>715?-1:b.x<130?1:Math.random()<.5?-1:1;
 b.vx=dir*(153+rand(0,60));b.vy=-192-min(90,28*b.nudges);bits(b.x,b.y,5,'spark',115);thud(.4);
 // After two unsuccessful nudges, free a wedged ball in the next open gap.
 if(b.nudges>=3){
  for(let yy=b.y+25;yy<slotY;yy+=6){
   for(let i=0;i<=10;i++){
    const xx=b.x+(i%2?1:-1)*Math.ceil(i/2)*9;
    if(xx<left+BR||xx>right-BR)continue;
    if(pins.some(o=>hypot(o.x-xx,o.y-yy)<o.r+BR+2)||fixtures.some(o=>hypot(o.x-xx,o.y-yy)<o.r+BR+2))continue;
    if(bumpRails.some(a=>distLine(xx,yy,a)<a.r+BR+2)||gateRails.some(a=>distLine(xx,yy,a)<a.r+BR+2))continue;
    b.x=xx;b.y=yy;b.vy=64;b.vx=dir*19;b.nudges=0;b.mark=yy;bits(xx,yy,6);return
   }
  }
 }
}
function freeBall(b,dt){
 b.life+=dt;
 b.vy=min(965,b.vy+(1280+F)*dt);
 b.vx=clamp(b.vx*(1-.09*dt),-840,840);
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(b.y<cy){
  const u=(b.x-450)/387,v=(b.y-cy)/ry,k=u*u+v*v;
  if(k>1){
   const mag=hypot(u/387,v/ry),dep=(sqrt(k)-1)*sqrt(k)/mag;
   reflect(b,-u/387/mag,-v/ry/mag,dep,.39,null,'wall')
  }
 }
 if(b.x<left+BR)reflect(b,1,0,left+BR-b.x,.54,null,'wall');
 if(b.x>right-BR)reflect(b,-1,0,b.x-right+BR,.54,null,'wall');
 for(let o of fixtures)bump(b,o);
 for(let p of pins)if(abs(b.y-p.y)<23)bump(b,p);
 for(let a of bumpRails)collideRail(b,a);
 if(b.y>=gateY-26)for(let g of gateRails)collideRail(b,g);
 if(b.y>=slotY){score(b);return}
 if(b.y>b.mark+23){b.stall=0;b.mark=b.y;b.nudges=0}
 else if((b.stall+=dt)>2)nudge(b)
}
function physics(){
 for(let s=0;s<8;s++){
  for(let i=0;i<balls.length;i++){
   const b=balls[i];
   if(b.mode==='rest'){b.rest+=sub;continue}
   if(b.mode!=='free'){guide(b,sub);continue}
   for(let j=0;j<i;j++)if(balls[j].mode==='free')collidePair(b,balls[j]);
   freeBall(b,sub)
  }
 }
 balls=balls.filter(b=>b.mode!=='rest'||b.rest<.59);
 for(let b of balls){
  if(b.mode!=='rest')b.trail.push([b.x,b.y]);
  if(b.trail.length>7||b.mode==='rest')b.trail.shift()
 }
}
function step(){
 gameTime+=tick;
 if(holding){
  const before=floor(charge*12);
  holding.holdTime+=tick;
  charge=clamp(max(holding.drag,holding.holdTime*.86));
  if(before<floor(charge*12))tension(before)
 }
 const hadBall=balls.length>0;
 if(!drawerOpen&&!infoOpen&&!finished){
  physics();
  if(hadBall&&!balls.length){buttonMode();if(roundData.bank)clink(910,.035)}
  if(finishDelay>0){finishDelay-=tick;if(finishDelay<=0)finish()}
  if(flight()&&floor(gameTime*2)!==floor((gameTime-tick)*2))save()
 }
 releaseKick=max(0,releaseKick-.095);coinPulse=max(0,coinPulse-.046);winWave=max(0,winWave-.019);marqueeRun=max(0,marqueeRun-tick);
 gearAngle+=gearSpeed*tick;gearSpeed*=.958;
 for(let o of fixtures)o.age+=tick;
 for(let p of pins)p.age+=tick;
 for(let i=0;i<3;i++){toyAge[i]+=tick;prizeFlash[i]=max(0,prizeFlash[i]-.029)}
 for(let i=0;i<12;i++)slotGlow[i]=max(0,slotGlow[i]-.019);
 for(let p of payouts)p.age+=tick;
 payouts=payouts.filter(p=>p.age<1.19);
 for(let p of particles){p.age+=tick;p.vy+=p.g*tick;p.x+=p.vx*tick;p.y+=p.vy*tick;p.rot+=tick*4}
 particles=particles.filter(p=>p.age<p.life);
 drawer=clamp(drawer+(drawerOpen?1:-1)*tick*5.4);
 noteAge=max(0,noteAge-.011)
}


// Lighting, motion and feedback
function drawObjects(t){
 for(let i=0;i<3;i++){
  let [x,y]=toyPos(i),a=toyAge[i],bob=a<1?sin(a*17)*Math.exp(-3.6*a):0;
  local(x,y-abs(bob)*14,()=>stamp('toy'+i+Number(showAlt[i])),bob*.18,i===2?1.09:1.04)
 }
 for(let {x,y,r,i} of lights){
  const a=.5+.5*cos(t*(marqueeRun>0?10:4.4)-i*1.12);
  const level=clamp((r>6?.63:.68)+.37*a+.15*winWave);
  alpha(level,()=>stamp(r>6?'light':'bolt',x,y));
  if(a>.62)glow(x,y,r*5,.42*(a-.62)/.38)
 }
 for(let o of fixtures){
  let {part,x,y,age,ang}=o;
  const f=age<1.6?Math.exp(-3.8*age):0;
  let sy=1,sx=1,bob=0;
  if(part!=='star'){const intensity=.11+.09*sin(t*2.1+x)+f*.52;glow(x,y-6,o.r*1.64,intensity)}
  if(part==='cog'||part==='wheel'){
   ang+=part==='cog'?gearAngle:-1.4*gearAngle;soft(x+2,y+12,o.r*1.3,o.r*1.25,.84);
   local(x,y,()=>stamp(part),ang);continue
  }else if(part==='bell'){
   ang+=sin(age*22)*.55*f;soft(x+3,y+28,43,27,.8);
   local(x,y-38,()=>stamp(part,0,38),ang);
   if(sin(t*1.85+.4)>.93)glint(x-11,y-15,9,(sin(t*1.85+.4)-.93)/.07);
   continue
  }else if(part==='star'){
   soft(x+2,y+12,58,48,.84);glow(x,y+9,82,.68+sin(t*2.85+x)*.14+f*.46);
   if(age<.42){const u=age/.42;alpha(1-u,()=>{dot(x,y,41+33*u,null,'#fff5a1',6-5*u);glow(x,y,69,.8)})}
   sy=1-.31*sin(age*31)*f;sx=1+.21*sin(age*31)*f
  }else{ang+=sin(age*26)*f*.33;bob=abs(sin(age*14))*f*24}
  local(x,y-bob,()=>stamp(part),ang,sx,sy);
  if(part==='star')glint(x+24,y-26,8+f*4,.45+.35*cos(t*2.1+x)+f*.5);
  else if(f>.02)glow(x,y,54,f*.19)
 }
 for(let p of pins){
  if(p.age<.19)glint(p.x-2,p.y-6,13,1-p.age/.19)
 }
 if(pins.length){let p=pins[(floor(t*.75)*17)%pins.length];glint(p.x-2,p.y-6,7,.9*pow(sin(t*PI*.75),10))}
 for(let i=0;i<12;i++){
  let x=centers(i),v=slots[i],g=slotGlow[i];
  if(!v){if(g)glow(x,slotY+41,50,.47*g);continue}
  let k=(v===5?.29:v===2?.145:.07)+.065*sin(t*2+i)+winWave*.2*(.5+.5*sin(t*13-i))+.44*g;
  glow(x,slotY+41,44,k);
  if(v>=2){
   glow(x,slotY-15,40,.43+.13*sin(t*2.6));
   paint(star(x,slotY-13,16,.58),V(slotY-29,slotY+1,'#fffee6','#ffda56'),'#aa5810',2);
   paint(star(x,slotY-13,13.5,.56),null,'#fff3aa',2);
   glint(x-7,slotY-23,6,.5+.5*sin(t*4))
  }
  if(g>0){
   alpha(g,()=>{box(x-28,slotY+17,56,50,9,null,'#ffffc6',3);glow(x,slotY-16,71,.7);
    box(x-24,gateY-56,48,slotY-gateY+62,5,V(gateY-56,slotY,'#fff79300','#ffd95a44','#fff38cd7'))})
  }
 }
}
function drawBalls(){
 for(let b of balls){
  const pts=b.trail;
  for(let i=1;i<pts.length;i++){
   let u=i/pts.length;
   if(hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])>32)continue;
   alpha(.59*u,()=>line([...pts[i-1],...pts[i]],'#fff1a8',1+6*u))
  }
  const k=b.mode==='rest'?clamp((.59-b.rest)/.22):1;
  alpha(k,()=>{
   stamp('steel',b.x,b.y);glint(b.x-7,b.y-10,6+.8*sin(gameTime*10),.8)
  })
 }
}
function floating(){
 for(let p of payouts){
  const g=clamp(p.age*7)*clamp((1.19-p.age)*3),x=clamp(p.x,107,726),y=p.y-88*p.age;
  alpha(g,()=>local(x,y,()=>{
   if(p.back){
    glow(0,0,64,.36);
    type('+'+p.back+' 顆',0,-6,34,'#fff8c8',900,tc,'#70310b',6,130);
    if(p.tickets){ticketIcon(-19,24,.64);type('+'+p.tickets,16,25,24,'#ffed9a',900,sans,'#6b290a',4)}
   }else type('0×',0,0,34,'#ffefcc',900,sans,'#743f1e',5)
  },0,.85+.2*g));
  for(let j=0;j<p.back;j++){
   const u=(p.age-.06-j*.069)/.73;
   if(u<0||u>1)continue;
   const dx=mix(p.x,221,u),dy=mix(slotY-3,bottom+41+D*.14,u)-sin(PI*u)*(82+j*16);
   local(dx,dy,()=>{glow(0,0,32,.56);stamp('steel')},0,.67+.18*sin(PI*u))
  }
 }
 for(let p of particles){
  const k=clamp((1-p.age/p.life)*2);
  if(p.kind==='spark')glint(p.x,p.y,p.size*k,k);
  else if(p.kind==='confetti')alpha(k,()=>local(p.x,p.y,()=>box(-5,-3,12,7,1,p.col),p.rot,pow(cos(p.rot),2)*.81+.2,1));
  else alpha(k,()=>local(p.x,p.y,()=>{
   const f='#6b340f';el(-4,6,7,5,f,'#ffe991',1.4,-.38);paint('M1 5V-14L11 -8',null,'#ffeba1',6);paint('M1 5V-14L11 -8',null,f,3.1)
  },.14+.21*cos(p.rot),1.35))
 }
}
const prizeX=i=>234+216*i;
function drawerY(){return H*.495}
function drawPrizeDrawer(){
 const inMotion=drawer<1||prizeFlash.some(x=>x>0);
 if(inMotion){prizeDrawer();return}
 const key=wallet+'/'+showAlt.join('')+'/'+owned.join('')+'/'+(noteAge>0?missing:0);
 if(cache.drawer?.key!==key){
  sprite('drawer',834,576,()=>local(-450,-drawerY(),()=>prizeDrawer(true)));
  cache.drawer.key=key
 }
 box(8,134+S,884,H-149-S,17,'#1008079e');
 stamp('drawer',450,drawerY())
}
function prizeDrawer(skipShade=false){
 const y=drawerY(),u=1-pow(1-drawer,3);
 alpha(u,()=>{
  if(!skipShade)box(8,134+S,884,H-149-S,17,'#1008079e');
  local(450,y+(1-u)*224,()=>{
   shadow(0,18,37,'#150700ed',()=>box(-368,-213,736,435,22,wood('rail'),'#301309',6));
   box(-362,-207,724,416,18,V(-209,209,'#ffb75a3b','#33100463','#6d280846'),'#ffc677',2.3);
   box(-337,-188,674,74,12,'#134b49','#dfa65c',3);
   type('獎品抽屜',-121,-152,39,'#ffe8ae',900);
   ticketIcon(52,-151,1.02);
   num(wallet,137,-148,38,'#ffe28e',116);
   dot(293,-151,31,rim(-180,60),'#351b08',2);dot(293,-151,26,'#a5341d','#ffe2ac',1.5);
   line([283,-161,303,-141],'#fff3cf',6);line([283,-141,303,-161],'#fff3cf',6);
   for(let i=0;i<3;i++){
    let a=prizeFlash[i],x=prizeX(i)-450;
    local(x+sin(a*22)*a*5,1,()=>{
     const ready=wallet>=costs[i]||owned[i];
     shadow(1,6,5,'#2c0d05ad',()=>box(-100,-96,200,234,13,wood('oak'),'#6b300d',3));
     box(-98,-94,196,230,12,V(-95,136,'#ffda9242','#fff6b893','#ffc26670'),ready?'#fff0a2':'#ffc372',3);
     const other=Number(!owned[i]||!showAlt[i]);
     soft(0,35,80,16,.54);
     local(0,-23,()=>stamp('toy'+i+other),0,1.12);
     type(other?prizeNames[i]:toyNames[i],0,58,26,'#562610');
     box(-85,80,170,47,19,ready?V(80,128,'#2a9181','#115852'):V(80,128,'#884822','#5a2a12'),'#ffe1a1',2);
     if(owned[i])type('換上',0,103,25,'#fff6cf');
     else{ticketIcon(-28,103,.78);num(costs[i],18,106,29,'#fff3ca')}
    })
   }
   type(noteAge>0?'再集 '+missing+' 張票就能換囉！':'用票券換玩具，輕觸架上的玩具可切換',0,173,27,'#ffedb9',800)
  },0,.95+u*.05)
 })
}
function resultPanel(){
 const t=totals(),y=drawerY(),key=[finished,t.played,t.points,t.won,wallet,...t.counts].join('/');
 if(cache.summary?.key!==key){
  sprite('summary',850,756,()=>{
   shadow(0,12,28,'#1a0804dc',()=>box(-371,-324,742,659,24,wood('rail'),'#361305',6));
   box(-363,-316,726,636,19,V(-310,321,'#ffe09925','#24060159','#ffb6442e'),rim(-315,632),4);
   box(-340,-293,680,82,13,V(-294,-212,'#206462','#103e40'),'#e2a252',3);
   type(finished?'這桶打完囉！':'落點倍率表',0,-253,42,'#fff0b6',900);
   if(finished){
    for(let x of [-247,247])paint(star(x,-253,26,.54),rim(-275,49),'#ffe5a0',2)
   }else{
    dot(291,-253,31,rim(-284,62),'#381b09',2);
    dot(291,-253,26,'#a5341d','#ffe2ac',1.5);
    line([281,-263,301,-243],'#fff3cf',6);line([281,-243,301,-263],'#fff3cf',6);
    paint(star(-290,-253,22,.55),'#ffcb65','#ffe483',1.7)
   }
   if(finished){
    for(let [x,title,n] of [[-221,'發射次數',t.played],[0,'本局積分',t.points],[221,'獲得票券',t.won]]){
     displayRect(x-100,-192,200,94);
     type(title,x,-167,25,'#ffe3b2',800);
     num(n,x,-123,38,'#ffdb7f',173)
    }
   }else{
    type('每次發射用 1 顆，落入幾倍就回幾顆',0,-164,32,'#fff2cd',850,tc,'#602611',2,653);
    type('每球滿 20 分送 1 票，零頭不累計',0,-119,27,'#ffe0a3',750)
   }
   box(-332,-80,664,268,14,wood('oak'),'#572809',4);
   box(-330,-78,660,264,13,V(-78,188,'#fff2c48c','#ffeabaad'),'#ffdb98',2);
   const xs=[-262,-136,0,134,266];
   for(let i=0;i<5;i++)type(['落點','回珠','積分','票券','命中'][i],xs[i],-51,27,'#603117',900);
   values.forEach((m,j)=>{
    const a=reward(m),v=-2+j*52;
    if(j%2)box(-322,v-24,644,48,6,'#ffedbb77');
    line([-309,v-26,309,v-26],'#7a3b133e',1.7);
    box(-310,v-20,96,40,9,[ '#634a37','#196a62','#964512','#aa301c'][j],'#784219',1.8);
    num(m+'×',xs[0],v+1,30,'#fff2c6');
    const cells=[a.back+' 顆',a.points+' 分',a.tickets+' 票',t.counts[j]+' 次'];
    cells.forEach((s,k)=>type(s,xs[k+1],v,27,'#54260e',850,tc,null,0,115))
   });
   const keycap=(x,w,label,orange)=>{
    shadow(1,5,4,'#2e0f06c9',()=>box(x-w*.5-5,211,w+10,86,42,rim(211,86),'#562712',2));
    box(x-w*.5,215,w,75,38,orange?V(215,290,'#ff9f47','#e43513','#ad1c0b'):V(215,290,'#4dbba3','#157069','#0c4445'),'#542309',2.6);
    box(x-w*.5+4,218,w-8,67,34,null,'#ffe7b989',1.8);
    shadow(0,2,2,'#402008ac',()=>type(label,x,250,34,'#fff4cf',900))
   };
   if(finished){keycap(-166,293,'兌換獎品',false);keycap(166,293,'再玩一桶',true)}
   else keycap(0,339,'繼續遊戲',false)
  });
  cache.summary.key=key
 }
 box(8,134+S,884,H-149-S,17,'#1309069c');
 stamp('summary',450,y)
}
function render(){
 const t=gameTime;
 c.setTransform(canvas.width/900,0,0,canvas.height/H,0,0);
 c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='copy';c.drawImage(table,0,0,900,H);c.globalCompositeOperation='source-over';
 drawObjects(t);plunger(t);drawBalls();drawDisplays(t);
 for(let i of ['fire','gift'])drawControl(i,t);
 if(infoOpen||finished&&!drawerOpen)resultPanel();
 if(drawer>0)drawPrizeDrawer();
 if(!drawerOpen&&!infoOpen&&drawer===0)floating()
}


// Transparent semantic controls keep the painted buttons keyboard and screen-reader usable.
const actions=$('actions'),hitButtons=new Map();
function hit(id,x,y,w,h,label){
 let el=hitButtons.get(id)||$(id);
 if(!el){el=document.createElement('button');el.id=id;el.setAttribute('aria-label',label);actions.appendChild(el)}
 hitButtons.set(id,el);el.dataset.action=id;
 Object.assign(el.style,{left:((x-w/2)/9)+'%',top:(100*(y-h/2)/H)+'%',width:w/9+'%',height:100*h/H+'%'});
}
function buttons(){
 for(let [id,x] of [['mute',68],['wide',832]])hit(id,x,59+S*.5,87,87);
 for(let i=0;i<3;i++)hit('toy'+i,...toyPos(i),144,120,toyNames[i]);
 const names={bell:'銅鈴',cog:'大齒輪',wheel:'小齒輪',owl:'貓頭鷹',squirrel:'松鼠',star:'星星',rabbit:'兔子'};
 fixtures.forEach((o,i)=>hit('obj'+i,o.x,o.y,o.r*2+22,o.r*2+22,names[o.part]));
 const ht=max(119,min(170,46/scale));
 hit('info',...parts.info,250,ht,'倍率表與本局紀錄');
 hit('fire',...parts.fire,243,ht,'發射彈珠，按住蓄力');
 hit('gift',...parts.gift,207,ht,'打開獎品抽屜');
 hit('pull',837,(cy+H-6)/2,93,H-cy,'拉下彈簧，放開發射');
 for(let i=0;i<3;i++)hit('prize'+i,prizeX(i),drawerY()+19,210,247,prizeNames[i]+' '+costs[i]+' 票');
 hit('close',743,drawerY()-151,98,100,'關閉獎品抽屜');
 hit('done',450,drawerY()+253,358,107,'繼續遊戲');
 hit('exitInfo',741,drawerY()-253,98,106,'關閉倍率表');
 hit('resultGift',284,drawerY()+253,310,110,'兌換獎品');
 hit('again',616,drawerY()+253,310,110,'再玩一桶，30 顆');
 buttonMode()
}
function buttonMode(){
 readout();
 for(let [id,el] of hitButtons){
  if(id.startsWith('toy')){const i=Number(id.slice(-1));el.setAttribute('aria-label',(showAlt[i]?prizeNames[i]:toyNames[i])+(owned[i]?'，輕觸換玩具':''))}
  if(id==='wide'||id==='mute')continue;
  const prize=id.startsWith('prize'),inShop=prize||id==='close';
  const inInfo=id==='done'||id==='exitInfo',atEnd=id==='again'||id==='resultGift';
  el.hidden=drawerOpen?!inShop:infoOpen?!inInfo:finished?!atEnd:inShop||inInfo||atEnd;
  if(prize){
   let i=Number(id.slice(-1));
   el.setAttribute('aria-label',owned[i]?'換上'+(showAlt[i]?toyNames[i]:prizeNames[i]):prizeNames[i]+' '+costs[i]+' 票')
  }
  if(id==='fire'||id==='pull')el.setAttribute('aria-disabled',String(!ready()));
  if(id==='info')el.setAttribute('aria-label','倍率表與本局紀錄'+(roundData.last>=0?'，上次落點 '+slots[roundData.last]+' 倍':''))
 }
}
function setDrawer(open){
 if(holding)cancelHold();
 drawerOpen=open;noteAge=0;buttonMode();thud(.85);noise(406,.33,.16);
 if(open){music(659,.04);music(784,.13);say('可兌換獎品的票券有 '+wallet+' 張')}
 else say('還有 '+roundData.bank+' 顆彈珠，'+wallet+' 張票券。')
}
function setInfo(open){
 if(holding)cancelHold();
 infoOpen=open;buttonMode();thud(.6);
 say(open?'發射一次用一顆，落入幾倍就回幾顆。每球滿 20 分送一張票，零頭不累計。':'繼續遊戲')
}
let focusMode=false;
function fullState(){
 const on=!!document.fullscreenElement||focusMode;
 $('wide').setAttribute('aria-pressed',on);$('wide').setAttribute('aria-label',on?'退出全螢幕':'全螢幕')
}
async function toggleFull(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else focusMode=!focusMode
 }catch{focusMode=!focusMode}
 fullState();resize()
}
function cancelHold(){holding=null;charge=0;pressed=null}
function release(){
 if(!holding)return;
 let p=charge<.155?rand(.24,.82):charge;
 cancelHold();launch(p)
}
function action(id,hold=false,pointer=-1,y=0){
 if(!id)return;
 if(id==='mute'){toggleSound();return}
 if(id==='wide'){toggleFull();return}
 if(drawerOpen){
  if(id.startsWith('prize'))selectPrize(Number(id.slice(-1)));
  else if(id==='close'||id==='gift'||id==='outside')setDrawer(false);
  return
 }
 if(infoOpen){
  if(['outside','done','exitInfo','info','close'].includes(id))setInfo(false);
  return
 }
 if(finished){
  if(id==='again')again();
  else if(id==='resultGift'||id==='gift')setDrawer(true);
  return
 }
 if(finishDelay>0)return;
 if(id==='fire'||id==='pull'){
  if(holding||!ready())return;
  if(hold){holding={pointer,y,holdTime:0,drag:0,reach:clamp(H-y-8,36,96)};charge=0;tension(0)}
  else{launch(rand(.26,.8));keyFlash.fire=gameTime+.13}
 }else if(id==='info')setInfo(true);
 else if(id==='gift')setDrawer(true);
 else if(id.startsWith('obj'))activate(fixtures[Number(id.slice(3))],true);
 else if(id.startsWith('toy'))touchToy(Number(id.slice(3)))
}
function boardPoint(e){
 const r=canvas.getBoundingClientRect();
 return [(e.clientX-r.left)*900/r.width,(e.clientY-r.top)*H/r.height]
}
let activePointer=null;
machine.addEventListener('pointerdown',e=>{
 if(e.button!==0||activePointer!==null)return;
 e.preventDefault();audioOn();
 const [x,y]=boardPoint(e);
 let id=e.target.closest('button')?.dataset.action;
 if(!id){
  if(drawerOpen){if(abs(x-450)>364||abs(y-drawerY())>210)id='outside'}
  else if(infoOpen){if(abs(x-450)>370||abs(y-drawerY())>323)id='outside'}
  else if(finished||finishDelay>0)return;
  else if(x>790&&y>cy-30)id='pull';
  else if(y<bottom&&y>145+S){
   const nearest=fixtures.findIndex(o=>hypot(o.x-x,o.y-y)<o.r+23);
   if(nearest!==-1)id='obj'+nearest;
   else{let pin=pins.find(o=>hypot(o.x-x,o.y-y)<31);
    if(pin){pin.age=0;clink(860+pin.x);bits(pin.x,pin.y,4)}else{thud(.45);bits(x,y,3,'spark',40)}}
  }
 }
 if(!id)return;
 activePointer=e.pointerId;pressed=id;
 try{machine.setPointerCapture(e.pointerId)}catch{}
 action(id,true,e.pointerId,y)
});
machine.addEventListener('pointermove',e=>{
 if(holding&&e.pointerId===holding.pointer){holding.drag=clamp((boardPoint(e)[1]-holding.y)/holding.reach);charge=clamp(max(holding.drag,holding.holdTime*.86))}
});
function endPoint(e){
 if(e.pointerId!==activePointer)return;
 activePointer=null;
 if(e.type==='pointerup'&&holding?.pointer===e.pointerId)release();else cancelHold();
 pressed=null
}
for(let e of ['pointerup','pointercancel','lostpointercapture'])machine.addEventListener(e,endPoint);
actions.addEventListener('click',e=>{
 if(e.detail!==0)return;
 let id=e.target.closest('button')?.dataset.action;if(!id)return;
 audioOn();action(id)
});
machine.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!['fire','pull'].includes(e.target.id))return;
 const id=({Space:'fire',KeyI:'info',KeyM:'mute',KeyP:'gift',KeyF:'wide',Escape:'close'})[e.code];
 if(!id)return;e.preventDefault();if(e.repeat)return;
 audioOn();action(id,id==='fire',-1)
});
window.addEventListener('keyup',e=>{if(e.code==='Space'&&holding?.pointer===-1){e.preventDefault();release()}});
window.addEventListener('blur',()=>{activePointer=null;cancelHold()});
document.addEventListener('fullscreenchange',()=>{fullState();requestResize()});
let lastTime=0,acc=0,pendingResize=0;
function frameLoop(stampTime){
 const delta=lastTime?clamp((stampTime-lastTime)/1000,0,.25):0;lastTime=stampTime;
 acc+=delta;
 const update=acc>=tick;
 while(acc+1e-9>=tick){step();acc-=tick}
 if(update)render();
 requestAnimationFrame(frameLoop)
}
function resize(){
 const w=max(16,window.innerWidth),h=max(16,window.innerHeight),oldTop=187+S,oldBottom=slotY;
 const pad=w/h>.84?min(10,h*.009):2;
 H=clamp(round((h-2*pad)/(w-2*pad)*900),1120,1820);
 scale=min((w-2*pad)/900,(h-2*pad)/H);
 const bw=900*scale,bh=H*scale;
 px=clamp(scale*(devicePixelRatio||1)*1.14,.90,min(2.4,4070/H));
 Object.assign(machine.style,{width:bw+'px',height:bh+'px',left:(w-bw)*.5+'px',top:(h-bh)*.5+'px'});
 canvas.width=round(900*px);canvas.height=round(H*px);
 layout();
 for(let b of balls){
  let ry0=(slotY-187-S)/(oldBottom-oldTop);
  b.y=(b.y-oldTop)*ry0+187+S;b.trail=[];b.mark=b.y;
  if(b.mode==='rest')b.y=slotY-1
 }
 drawScene(w,h,bw,bh);bake();buttons();render();
 if(focusMode)scene.style.visibility='hidden';else scene.style.visibility='';
 lastTime=0
}
function requestResize(){clearTimeout(pendingResize);pendingResize=setTimeout(resize,85)}
window.addEventListener('resize',requestResize);
document.addEventListener('visibilitychange',()=>{lastTime=0;acc=0;if(document.hidden){activePointer=null;cancelHold();save()}});
window.addEventListener('pagehide',save);
buildWoods();load();resize();requestAnimationFrame(frameLoop);
})();
